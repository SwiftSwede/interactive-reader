"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import posthog from "posthog-js";
import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from "react";
import ActionButton from "@/components/ActionButton";
import { parseInlineMarks, type SessionItem } from "@/lib/drill-session";
import {
  FLASHCARD_GRADUATED,
  FLASHCARD_INVITATION,
  cardCountLine,
  hasNoCards,
} from "@/lib/flashcard-copy";

type Feedback =
  | { kind: "correct" }
  | { kind: "graduated" }
  | { kind: "wrong"; expected: string };

type AttemptResponse = {
  correct: boolean;
  graduated: boolean;
  collectionCount: number;
  learningCount: number;
  expected?: string;
};

function attemptUrl(item: SessionItem): string {
  const flashcard =
    (item.format === "cloze" || item.format === "translation") &&
    item.source === "flashcard";
  return flashcard ? "/api/flashcards/attempt" : "/api/drills/attempt";
}

const INPUT_CLASS =
  "w-full rounded-card border border-paper-line bg-surface px-3 py-3 text-body-main text-text-primary focus:border-2 focus:border-accent focus:outline-none";

function MarkedText({ text }: { text: string }) {
  return parseInlineMarks(text).map((span, spanIndex) => {
    if (span.kind === "strong") {
      return <strong key={spanIndex}>{span.value}</strong>;
    }
    if (span.kind === "em") {
      return <em key={spanIndex}>{span.value}</em>;
    }
    return <span key={spanIndex}>{span.value}</span>;
  });
}

type BlankMark = "ok" | "bad" | null;

function blankMarkClass(mark: BlankMark): string {
  if (mark === "ok") return " cloze-blank-ok";
  if (mark === "bad") return " cloze-blank-bad";
  return "";
}

/**
 * The blank is the answer field. With choices, the picked option sits in
 * the blank instead of an input.
 */
function ClozeSentence({
  text,
  hint,
  value,
  onChange,
  inputRef,
  readOnly,
  choosing,
  mark,
}: {
  text: string;
  hint?: string | null;
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  readOnly: boolean;
  choosing: boolean;
  mark: BlankMark;
}) {
  const parts = text.split("___");
  const label = hint
    ? `La palabra que falta. En español: ${hint}`
    : "La palabra que falta";
  const sizer = value || hint || "\u00a0".repeat(6);
  const focusBlank = () => {
    if (choosing || readOnly) return;
    inputRef.current?.focus();
  };
  return (
    <p
      lang="en"
      className={`text-story-body text-text-primary${choosing ? "" : " cloze-sentence"}`}
      onClick={focusBlank}
    >
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index === 0 && parts.length > 1 ? (
            <span className="cloze-blank">
              <span className="cloze-blank-sizer" aria-hidden="true">
                {sizer}
              </span>
              {choosing ? (
                <span
                  className={`cloze-blank-choice${blankMarkClass(mark)}`}
                  aria-label={value ? `${label}: ${value}` : label}
                >
                  {value}
                </span>
              ) : (
                <input
                  ref={inputRef}
                  lang="en"
                  value={value}
                  onChange={(event) => onChange(event.target.value)}
                  size={1}
                  readOnly={readOnly}
                  placeholder={hint ?? undefined}
                  aria-label={label}
                  maxLength={500}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  className={`cloze-blank-input${blankMarkClass(mark)}`}
                />
              )}
            </span>
          ) : null}
          {index > 0 && index < parts.length - 1 ? "___" : null}
        </span>
      ))}
    </p>
  );
}

function CardCountLine({
  collectionCount,
  learningCount,
}: {
  collectionCount: number;
  learningCount: number;
}) {
  return (
    <p className="text-label-md text-text-secondary">
      {hasNoCards(collectionCount, learningCount)
        ? FLASHCARD_INVITATION
        : cardCountLine(collectionCount, learningCount)}
    </p>
  );
}

function BackToTools() {
  return (
    <div className="mt-8 flex justify-center">
      <Link
        href="/tools"
        className="inline-flex min-h-12 items-center justify-center rounded-card border border-paper-line px-5 text-label-md font-medium text-text-primary hover:bg-surface-hover active:bg-surface-hover"
      >
        Volver a Herramientas
      </Link>
    </div>
  );
}

export default function DrillSession({
  missionName,
  sessionKind,
  deck,
  initialCollectionCount,
  initialLearningCount,
}: {
  missionName: string;
  sessionKind: "intro" | "review";
  deck: SessionItem[];
  initialCollectionCount: number;
  initialLearningCount: number;
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collectionCount, setCollectionCount] = useState(initialCollectionCount);
  const [learningCount, setLearningCount] = useState(initialLearningCount);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Mouse and trackpad: land in the blank. Touch waits for a tap so the
  // keyboard never covers the sentence before it's read.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [index]);
  const countLine = (
    <CardCountLine collectionCount={collectionCount} learningCount={learningCount} />
  );

  if (deck.length === 0) {
    return (
      <div className="mt-8">
        <p className="text-body-main text-text-secondary">Hoy no hay más.</p>
        <div className="mt-2">{countLine}</div>
        <BackToTools />
      </div>
    );
  }

  if (index >= deck.length) {
    return (
      <div className="mt-8 drill-card-enter">
        <p className="text-body-main text-text-secondary">
          Eso es todo por hoy.
        </p>
        <div className="mt-2">{countLine}</div>
        <BackToTools />
      </div>
    );
  }

  const item = deck[index]!;
  const header =
    sessionKind === "review" || item.repaso ? "práctica de repaso" : missionName;

  const advance = () => {
    setIndex((current) => current + 1);
    setAnswer("");
    setFeedback(null);
    setError(null);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (feedback) {
      advance();
      return;
    }
    if (item.format === "teach" || pending) return;
    if (!answer.trim()) {
      const choosingNow = Boolean(item.options);
      setError(choosingNow ? "Elige una." : "Escribe tu respuesta primero.");
      if (!choosingNow) inputRef.current?.focus();
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(attemptUrl(item), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, answer }),
      });
      const body = (await response.json().catch(() => null)) as
        | AttemptResponse
        | { error?: string }
        | null;
      if (!response.ok || !body || !("correct" in body)) {
        const message =
          body && "error" in body && body.error
            ? body.error
            : "Algo salió mal. Intenta de nuevo.";
        console.error("drill attempt failed:", response.status, message);
        setError(message);
        return;
      }
      setCollectionCount(body.collectionCount);
      setLearningCount(body.learningCount);
      if (posthog.__loaded) {
        posthog.capture("drill_attempt_completed", {
          session_kind: sessionKind,
          item_format: item.format,
          item_source:
            item.format === "cloze" && item.source === "flashcard" ? "flashcard" : "drill",
          correct: body.correct,
          graduated: body.graduated,
        });
      }
      if (!body.correct) {
        setFeedback({ kind: "wrong", expected: body.expected ?? "" });
      } else {
        setFeedback({ kind: body.graduated ? "graduated" : "correct" });
      }
    } catch (fetchError) {
      console.error("drill attempt failed:", fetchError);
      setError("Algo salió mal. Intenta de nuevo.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div key={index} className="mt-6 drill-card-enter">
      <p className="text-label-sm text-text-muted">{header}</p>

      {item.format === "teach" ? (
        <>
          <div className="mt-4">
            <p lang="es" className="text-story-body text-text-primary">
              <MarkedText text={item.lead} />
            </p>
            {item.examples.length > 0 ? (
              <ul className="mt-6 flex flex-col gap-3">
                {item.examples.map((example) => (
                  <li
                    key={example}
                    lang="en"
                    className="border-l border-paper-line pl-4 text-story-body italic text-text-primary"
                  >
                    {example}
                  </li>
                ))}
              </ul>
            ) : null}
            {item.closing ? (
              <p lang="es" className="mt-6 text-body-main text-text-muted">
                <MarkedText text={item.closing} />
              </p>
            ) : null}
          </div>
          <div className="mt-8 flex justify-center">
            <ActionButton pressable onClick={advance} className="min-h-12 min-w-48">
              Siguiente
            </ActionButton>
          </div>
        </>
      ) : (
        <form onSubmit={onSubmit} className="mt-4" noValidate>
          {item.format === "cloze" ? (
            <ClozeSentence
              text={item.text}
              hint={item.hint}
              value={answer}
              onChange={(next) => {
                setAnswer(next);
                setError(null);
              }}
              inputRef={inputRef}
              readOnly={feedback != null}
              choosing={Boolean(item.options)}
              mark={
                feedback == null
                  ? null
                  : feedback.kind === "wrong"
                    ? "bad"
                    : "ok"
              }
            />
          ) : null}
          {item.format === "cloze" && item.object ? (
            <p className="mt-3 text-label-md text-text-secondary">
              Incluye: <span lang="en" className="font-medium text-text-primary">{item.object}</span>
            </p>
          ) : null}
          {item.format === "cloze" ? null : (
            <p lang="es" className="text-story-body text-text-primary">
              {item.prompt}
            </p>
          )}

          {item.options ? (
            <ul className="mt-6 flex flex-col gap-2" aria-label="Opciones">
              {item.options.map((option) => (
                <li key={option}>
                  <button
                    type="button"
                    lang="en"
                    disabled={feedback != null}
                    onClick={() => {
                      setAnswer(option);
                      setError(null);
                    }}
                    aria-pressed={answer === option}
                    className={`min-h-11 w-full rounded-card border px-3 py-2 text-left text-body-main disabled:opacity-100 ${
                      answer === option
                        ? "border-accent bg-accent-softer text-text-primary"
                        : "border-paper-line bg-surface text-text-primary hover:bg-surface-hover"
                    }`}
                  >
                    {option}
                  </button>
                </li>
              ))}
            </ul>
          ) : item.format === "cloze" ? null : (
            <>
              <label htmlFor={inputId} className="mt-6 mb-1 block text-label-sm text-text-secondary">
                En inglés
              </label>
              <input
                id={inputId}
                ref={inputRef}
                lang="en"
                value={answer}
                onChange={(event) => {
                  setAnswer(event.target.value);
                  setError(null);
                }}
                readOnly={feedback != null}
                maxLength={500}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                className={INPUT_CLASS}
              />
            </>
          )}

          <div className="mt-2 min-h-6 text-center" role="status" aria-live="polite">
            {error ? <p className="drill-feedback-enter text-label-md text-error">{error}</p> : null}
            {feedback?.kind === "correct" ? (
              <p className="drill-feedback-enter inline-flex items-center gap-1 text-label-md text-success">
                <Check className="h-4 w-4" aria-hidden="true" />
                Esa sí.
              </p>
            ) : null}
            {feedback?.kind === "graduated" ? (
              <p className="drill-feedback-enter inline-flex items-center gap-1 text-label-md text-success">
                <Check className="h-4 w-4" aria-hidden="true" />
                {FLASHCARD_GRADUATED}
              </p>
            ) : null}
            {feedback?.kind === "wrong" ? (
              <p className="drill-feedback-enter text-label-md text-text-secondary">
                Era: <span lang="en">{feedback.expected}</span>
                {/[.?!]$/.test(feedback.expected) ? "" : "."}
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex justify-center">
            {feedback ? (
              <ActionButton key="next" pressable type="submit" className="min-h-12 min-w-48">
                Siguiente
              </ActionButton>
            ) : (
              <ActionButton
                key="check"
                pressable
                type="submit"
                state={pending ? "pending" : "idle"}
                pendingLabel="Comprobando…"
                className="min-h-12 min-w-48"
              >
                Comprobar
              </ActionButton>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
