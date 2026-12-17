"use client";

import { useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import {
  saveComprehensionResponse,
} from "@/app/lesson/[slug]/actions";
import { draftKey, readDraft, writeDraft } from "@/lib/answer-drafts";
import MicroExplanation from "./MicroExplanation";
import StepInstructions from "./lesson/StepInstructions";
import { LESSON_COPY } from "@/lib/lesson-copy";
import { examNoFill } from "@/components/exam/no-fill";

// ── Types ──────────────────────────────────────────────────

type Question = {
  id: string;
  position: number;
  question: string;
  answer: string | null;
};

export type SavedComprehensionResponse = {
  questionId: string;
  responseText: string;
  revealedAnswer: boolean;
};

type ComprehensionQuestionsProps = {
  questions: Question[];
  allowReveal?: boolean;
  unlockAt?: string;
  sessionId?: string;
  savedResponses?: SavedComprehensionResponse[];
  saveResponses?: boolean;
};

const MAX_TIMEOUT_MS = 2_147_483_647;
const SAVE_DEBOUNCE_MS = 600;

function hydrateFromSaved(
  questions: Question[],
  savedResponses: SavedComprehensionResponse[] | undefined
) {
  const answers: Record<number, string> = {};
  const revealed = new Set<number>();
  const persisted = new Set<string>();

  if (!savedResponses) {
    return { answers, revealed, persisted };
  }

  const byId = new Map(
    savedResponses.map((row) => [row.questionId, row] as const)
  );

  for (const q of questions) {
    const saved = byId.get(q.id);
    if (!saved) continue;
    persisted.add(q.id);
    answers[q.position] = saved.responseText;
    if (saved.revealedAnswer) {
      revealed.add(q.position);
    }
  }

  return { answers, revealed, persisted };
}

// ── Component ──────────────────────────────────────────────

export default function ComprehensionQuestions({
  questions,
  allowReveal = true,
  unlockAt,
  sessionId,
  savedResponses,
  saveResponses = true,
}: ComprehensionQuestionsProps) {
  const initial = hydrateFromSaved(questions, savedResponses);
  const [revealed, setRevealed] = useState<Set<number>>(
    () => initial.revealed
  );
  const [answers, setAnswers] = useState<Record<number, string>>(
    () => initial.answers
  );
  const [canReveal, setCanReveal] = useState(allowReveal);
  const timersRef = useRef<Record<string, number>>({});
  const persistedRef = useRef<Set<string>>(initial.persisted);

  useEffect(() => {
    if (allowReveal) {
      setCanReveal(true);
      return;
    }

    if (!unlockAt) {
      setCanReveal(false);
      return;
    }

    const remaining = new Date(unlockAt).getTime() - Date.now();
    if (!Number.isFinite(remaining)) {
      setCanReveal(false);
      return;
    }
    if (remaining <= 0) {
      setCanReveal(true);
      return;
    }

    setCanReveal(false);
    if (remaining > MAX_TIMEOUT_MS) return;

    const id = window.setTimeout(() => setCanReveal(true), remaining);
    return () => window.clearTimeout(id);
  }, [allowReveal, unlockAt]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of Object.values(timers)) {
        window.clearTimeout(id);
      }
    };
  }, []);

  useEffect(() => {
    const extraAnswers: Record<number, string> = {};
    const extraRevealed: number[] = [];
    for (const q of questions) {
      if (answers[q.position] || revealed.has(q.position)) continue;
      const draft = readDraft<{
        responseText?: string;
        revealedAnswer?: boolean;
      }>(draftKey("comprehension", q.id));
      if (!draft) continue;
      if (draft.responseText) extraAnswers[q.position] = draft.responseText;
      if (draft.revealedAnswer) extraRevealed.push(q.position);
    }
    if (Object.keys(extraAnswers).length > 0) {
      setAnswers((prev) => ({ ...extraAnswers, ...prev }));
    }
    if (extraRevealed.length > 0) {
      setRevealed((prev) => {
        const next = new Set(prev);
        for (const pos of extraRevealed) next.add(pos);
        return next;
      });
    }
    // Only fill gaps on mount. Server-hydrated answers win.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (
    questionId: string,
    text: string,
    revealedAnswer: boolean
  ) => {
    const already = persistedRef.current.has(questionId);
    if (!text.trim() && !revealedAnswer && !already) return;

    if (!saveResponses) return;

    writeDraft(draftKey("comprehension", questionId), {
      responseText: text,
      revealedAnswer,
    });

    void saveComprehensionResponse({
      sessionId,
      questionId,
      responseText: text,
      revealedAnswer: revealedAnswer || undefined,
    }).then((result) => {
      if (result.ok) {
        persistedRef.current.add(questionId);
      }
    });
  };

  const flushSave = (
    questionId: string,
    text: string,
    revealedAnswer: boolean
  ) => {
    const existing = timersRef.current[questionId];
    if (existing) {
      window.clearTimeout(existing);
      delete timersRef.current[questionId];
    }
    persist(questionId, text, revealedAnswer);
  };

  const scheduleSave = (
    questionId: string,
    text: string,
    revealedAnswer: boolean
  ) => {
    const existing = timersRef.current[questionId];
    if (existing) window.clearTimeout(existing);
    timersRef.current[questionId] = window.setTimeout(() => {
      delete timersRef.current[questionId];
      persist(questionId, text, revealedAnswer);
    }, SAVE_DEBOUNCE_MS);
  };

  const handleReveal = (position: number, questionId: string) => {
    if (!canReveal) return;
    setRevealed((prev) => new Set(prev).add(position));
    if (posthog.__loaded) {
      posthog.capture("comprehension_answer_revealed", {
        question_position: position,
        had_response: Boolean(answers[position]?.trim()),
      });
    }
    flushSave(questionId, answers[position] || "", true);
  };

  const handleAnswerChange = (
    position: number,
    questionId: string,
    value: string
  ) => {
    setAnswers((prev) => ({ ...prev, [position]: value }));
    scheduleSave(questionId, value, revealed.has(position));
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
    position: number,
    questionId: string,
    hasAnswer: boolean
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (hasAnswer && canReveal) {
        handleReveal(position, questionId);
      }
    }
  };

  return (
    <section>
      <StepInstructions copy={LESSON_COPY.comprehension} />
      {!canReveal ? (
        <p className="text-label-md text-text-secondary mb-4">
          El Profe Kyle te dice cuándo puedes verificar.
        </p>
      ) : null}

      <MicroExplanation
        dismissKey="comprehension"
        text={LESSON_COPY.comprehension.whyShort}
      />

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const isRevealed = revealed.has(q.position);
          const studentAnswer = answers[q.position] || "";

          return (
            <div
              key={q.id}
              className="rounded-card border border-paper-line bg-surface p-4"
            >
              <p className="text-body-main font-semibold text-text-primary mb-3">
                {idx + 1}. {q.question}
              </p>

              {/* Text input */}
              <textarea
                {...examNoFill(`comp-${q.id}`)}
                className="w-full rounded-card border border-paper-line bg-surface px-3 py-3 text-body-main text-text-primary placeholder:text-text-muted resize-none focus:outline-none focus:border-2 focus:border-accent"
                placeholder="Escribe tu respuesta en ingles..."
                rows={2}
                value={studentAnswer}
                onChange={(e) =>
                  handleAnswerChange(q.position, q.id, e.target.value)
                }
                onBlur={(e) =>
                  flushSave(q.id, e.currentTarget.value, isRevealed)
                }
                onKeyDown={(e) =>
                  handleKeyDown(e, q.position, q.id, !!q.answer)
                }
                disabled={isRevealed || !saveResponses}
              />

              {/* Reveal button or answer */}
              {isRevealed ? (
                <div className="mt-3 rounded-card bg-surface-hover px-3 py-3">
                  {q.answer ? (
                    <>
                      <p className="text-label-sm text-text-muted mb-1">
                        Respuesta:
                      </p>
                      <p className="text-body-main text-text-primary">
                        {q.answer}
                      </p>
                      {studentAnswer.trim() ? (
                        <p className="text-body-main text-text-secondary mt-2">
                          <span className="text-text-muted">Tu respuesta: </span>
                          {studentAnswer}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-body-main text-text-secondary">
                      Todavia no hay una respuesta modelo. Compara lo que
                      escribiste con el cuento.
                    </p>
                  )}
                </div>
              ) : canReveal && q.answer ? (
                <button
                  onClick={() => handleReveal(q.position, q.id)}
                  disabled={!studentAnswer.trim()}
                  className={`mt-2 min-h-11 text-label-md px-5 py-3 rounded-card transition-colors ${
                    studentAnswer.trim()
                      ? "bg-accent text-white hover:bg-accent-hover"
                      : "bg-surface-hover text-text-muted cursor-not-allowed"
                  }`}
                  type="button"
                >
                  Ver respuesta
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
