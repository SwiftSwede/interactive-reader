"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import AskTeacherButton from "@/components/ask/AskTeacherButton";
import EndClassButton from "@/components/EndClassButton";
import RecordingBanner from "@/components/lesson/RecordingBanner";
import LessonHeader from "@/components/lesson/LessonHeader";
import StepInstructions from "@/components/lesson/StepInstructions";
import ClassVocabStep from "@/components/lesson/ClassVocabStep";
import MicroExplanation from "@/components/MicroExplanation";
import {
  stepsWithClassVocab,
  type ClassVocabCard,
} from "@/lib/class-vocab";
import { CONVERSATION_COPY } from "@/lib/lesson-copy";
import { createClient } from "@/lib/supabase/client";
import { getSessionPhase } from "@/lib/session-phase";
import {
  CONVERSATION_ROUND_EVENT,
  conversationChannelName,
  conversationPlanLabels,
  formatRoundClock,
  isRoundsComplete,
  parseConversationRoundSync,
  roundLengthSeconds,
  roundTotal,
  secondsLeft,
} from "@/lib/conversation";
import {
  nextConversationRound,
  pauseConversationRound,
  resetConversationRound,
  resumeConversationRound,
  setConversationPlan,
  type ConversationActionResult,
} from "@/app/teacher/conversation-actions";
import type {
  ConversationPlan,
  ConversationPrompt,
  ConversationRoundState,
  CourseLevel,
} from "@/types";
import type { LessonViewToggle } from "@/lib/student-preview";

export default function ConversationStudent({
  prompt,
  courseLevel,
  sessionId,
  isTeacher,
  previewLevel = null,
  viewToggle = null,
  sessionStartTime,
  sessionEndTime,
  classEndedAt,
  conversationPlan,
  roundCurrent,
  roundState,
  roundStartedAt,
  recordingYoutubeUrl,
  classVocabCards = [],
}: {
  prompt: ConversationPrompt;
  courseLevel: CourseLevel;
  courseId: string;
  sessionId: string;
  isTeacher: boolean;
  previewLevel?: CourseLevel | null;
  viewToggle?: LessonViewToggle | null;
  sessionStartTime: string;
  sessionEndTime: string;
  classEndedAt: string | null;
  conversationPlan: ConversationPlan;
  roundCurrent: number;
  roundState: ConversationRoundState;
  roundStartedAt: string | null;
  recordingYoutubeUrl: string | null;
  classVocabCards?: ClassVocabCard[];
}) {
  const CONVERSATION_NAV_STEPS = [
    { id: "talk" as const, label: "Conversación" },
  ];
  const [plan, setPlan] = useState(conversationPlan);
  const [current, setCurrent] = useState(roundCurrent);
  const [state, setState] = useState(roundState);
  const [startedAt, setStartedAt] = useState(roundStartedAt);
  const [endedAt, setEndedAt] = useState(classEndedAt);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [frozenLeft, setFrozenLeft] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pending, setPending] = useState(false);
  const [pendingKind, setPendingKind] = useState<
    "plan" | "next" | "reset" | "pause" | null
  >(null);
  const [error, setError] = useState("");
  const channelRef = useRef<ReturnType<
    ReturnType<typeof createClient>["channel"]
  > | null>(null);

  const applySync = useCallback((value: unknown) => {
    const next = parseConversationRoundSync(value);
    if (!next) return;
    setPlan(next.conversationPlan);
    setCurrent(next.roundCurrent);
    setState(next.roundState);
    setStartedAt(next.roundStartedAt);
    if (next.classEndedAt !== undefined) {
      setEndedAt(next.classEndedAt);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(conversationChannelName(sessionId), {
        config: { broadcast: { self: false } },
      })
      .on("broadcast", { event: CONVERSATION_ROUND_EVENT }, (message) => {
        applySync(message.payload);
      })
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "course_sessions",
          filter: `id=eq.${sessionId}`,
        },
        (payload) => applySync(payload.new)
      )
      .subscribe();
    channelRef.current = channel;

    function pullRound() {
      void supabase
        .from("course_sessions")
        .select(
          "conversation_plan, round_current, round_state, round_started_at, class_ended_at"
        )
        .eq("id", sessionId)
        .maybeSingle()
        .then(({ data }) => {
          if (data) applySync(data);
        });
    }

    function onVisible() {
      if (document.visibilityState === "visible") pullRound();
    }
    if (!isTeacher) {
      pullRound();
      document.addEventListener("visibilitychange", onVisible);
    }

    return () => {
      channelRef.current = null;
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [sessionId, applySync, isTeacher]);

  const length = roundLengthSeconds(plan, courseLevel);
  const total = roundTotal(plan);
  const afterClass =
    Boolean(endedAt) ||
    getSessionPhase(
      {
        sessionStartTime,
        sessionEndTime,
        classEndedAt: endedAt,
      },
      new Date(nowMs)
    ) === "after";
  const showRounds = plan !== "open" && !afterClass;
  const done = isRoundsComplete(current, plan);
  const waiting = current === 0;
  const running = showRounds && state === "running" && !waiting && !done;
  const phase = getSessionPhase(
    {
      sessionStartTime,
      sessionEndTime,
      classEndedAt: endedAt,
    },
    new Date(nowMs)
  );
  const steps = stepsWithClassVocab(CONVERSATION_NAV_STEPS, {
    isTeacher,
    preview: previewLevel != null,
    sessionId,
    phase,
    cardCount: classVocabCards.length,
  });
  const showStepNav = steps.length > 1;
  const safeIndex = Math.min(activeIndex, Math.max(0, steps.length - 1));
  const active = steps[safeIndex];
  const onVocab = active?.id === "class_vocab";
  const prev = safeIndex > 0 ? steps[safeIndex - 1] : null;
  const next =
    safeIndex < steps.length - 1 ? steps[safeIndex + 1] : null;
  const showAsk = showStepNav && !isTeacher && previewLevel == null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (state === "stopped" && showRounds && !waiting && !done) {
      setFrozenLeft(
        secondsLeft({
          roundLengthSeconds: length,
          roundStartedAt: startedAt,
          now: new Date(),
        })
      );
      return;
    }
    setFrozenLeft(null);
  }, [state, startedAt, length, showRounds, waiting, done]);

  const remaining = useMemo(() => {
    if (frozenLeft !== null) return frozenLeft;
    return secondsLeft({
      roundLengthSeconds: length,
      roundStartedAt: startedAt,
      now: new Date(nowMs),
    });
  }, [frozenLeft, length, startedAt, nowMs]);

  const elapsedSeconds = Math.max(0, length - remaining);
  const lastThirty = remaining > 0 && remaining <= 30;
  const timedOut = running && remaining === 0;
  const canAdvance = isTeacher && showRounds && !done;
  const canPauseReset = isTeacher && showRounds && !waiting && !done;
  const nextLabel = current === total && !waiting ? "Terminar" : "Siguiente";

  async function runAction(
    kind: "plan" | "next" | "reset" | "pause",
    action: () => Promise<ConversationActionResult>
  ) {
    setPending(true);
    setPendingKind(kind);
    setError("");
    const result = await action();
    setPending(false);
    setPendingKind(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    applySync(result);
    void channelRef.current?.send({
      type: "broadcast",
      event: CONVERSATION_ROUND_EVENT,
      payload: result,
    });
  }

  return (
    <main className="story-page min-h-screen">
      <div
        className="story-page-header sticky top-0 z-20 border-b border-paper-line backdrop-blur-sm"
        data-lesson-sticky
      >
        <LessonHeader
          typeLabel="Conversación"
          title={prompt.title}
          level={courseLevel}
          isTeacher={isTeacher}
          previewLevel={previewLevel}
          viewToggle={viewToggle}
        />
        {showStepNav ? (
          <nav className="step-progress mx-auto max-w-2xl px-2" aria-label="Pasos">
            {steps.map((step, index) => (
              <div key={step.id} className="contents">
                {index > 0 && (
                  <div
                    className={`step-progress-line${
                      index <= safeIndex ? " step-progress-line-filled" : ""
                    }`}
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  className="step-progress-hit"
                  aria-label={step.label}
                  aria-current={index === safeIndex ? "step" : undefined}
                  onClick={() => setActiveIndex(index)}
                >
                  <span
                    className={`step-progress-dot${
                      index < safeIndex
                        ? " step-progress-dot-done"
                        : index === safeIndex
                          ? " step-progress-dot-active"
                          : ""
                    }`}
                  >
                    {index < safeIndex ? (
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    ) : null}
                  </span>
                </button>
              </div>
            ))}
          </nav>
        ) : null}
      </div>

      <article className="mx-auto max-w-2xl px-4 py-6">
        <div hidden={onVocab}>
        {prompt.theme ? (
          <p className="mb-4 text-label-sm text-text-secondary">{prompt.theme}</p>
        ) : null}
        <StepInstructions copy={CONVERSATION_COPY} hideTitle />
        {CONVERSATION_COPY.line && CONVERSATION_COPY.whyShort && !isTeacher ? (
          <MicroExplanation
            dismissKey="conversation"
            text={CONVERSATION_COPY.whyShort}
          />
        ) : null}
        {isTeacher && !afterClass && current === 0 ? (
          <fieldset className="mb-6">
            <legend className="mb-2 text-label-md font-medium text-text-secondary">
              Plan de rondas
            </legend>
            <div className="grid gap-2">
              {conversationPlanLabels(courseLevel).map((option) => (
                <label
                  key={option.plan}
                  className={`flex min-h-11 items-center gap-3 rounded-card border px-3 ${
                    plan === option.plan
                      ? "border-accent bg-accent-soft"
                      : "border-paper-line bg-surface"
                  }`}
                >
                  <input
                    type="radio"
                    name="conversation-plan"
                    className="h-5 w-5 accent-[var(--accent)]"
                    checked={plan === option.plan}
                    disabled={pending}
                    onChange={() => {
                      setPlan(option.plan);
                      void runAction("plan", () =>
                        setConversationPlan({
                          sessionId,
                          plan: option.plan,
                        })
                      );
                    }}
                  />
                  <span className="text-label-md text-text-primary">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        {showRounds ? (
          <div className="mb-6 rounded-card border border-paper-line bg-surface p-4">
            {waiting ? (
              <p className="font-heading text-story-body text-text-primary">
                Esperando al profe
              </p>
            ) : done ? (
              <p className="font-heading text-story-body text-text-primary">
                Eso es todo
              </p>
            ) : (
              <>
                <p className="text-label-sm text-text-muted">
                  Ronda {current} de {total}
                </p>
                {state === "stopped" ? (
                  <p className="mt-2 font-heading text-headline-md text-text-primary">
                    Pausado
                  </p>
                ) : timedOut ? (
                  <p className="mt-2 font-heading text-headline-md text-accent">
                    Tiempo
                  </p>
                ) : (
                  <p
                    className={`mt-2 font-heading text-headline-lg tabular-nums ${
                      lastThirty ? "text-accent" : "text-text-primary"
                    }`}
                  >
                    {formatRoundClock(remaining)}
                  </p>
                )}
              </>
            )}

            {isTeacher && showRounds ? (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <ActionButton
                  className="w-full"
                  disabled={pending || !canAdvance}
                  state={pendingKind === "next" ? "pending" : "idle"}
                  pendingLabel="Guardando..."
                  onClick={() =>
                    void runAction("next", () =>
                      nextConversationRound({ sessionId })
                    )
                  }
                >
                  {nextLabel}
                </ActionButton>
                <ActionButton
                  className="w-full"
                  variant="secondary"
                  disabled={pending || !canPauseReset}
                  state={pendingKind === "reset" ? "pending" : "idle"}
                  pendingLabel="Reiniciando..."
                  onClick={() =>
                    void runAction("reset", () =>
                      resetConversationRound({ sessionId })
                    )
                  }
                >
                  Reiniciar
                </ActionButton>
                <ActionButton
                  className="col-span-2 w-full"
                  variant="secondary"
                  disabled={pending || !canPauseReset}
                  state={pendingKind === "pause" ? "pending" : "idle"}
                  pendingLabel={
                    state === "stopped" ? "Reanudando..." : "Pausando..."
                  }
                  onClick={() =>
                    void runAction("pause", () =>
                      state === "stopped"
                        ? resumeConversationRound({
                            sessionId,
                            elapsedSeconds,
                          })
                        : pauseConversationRound({ sessionId })
                    )
                  }
                >
                  {state === "stopped" ? "Reanudar" : "Pausar"}
                </ActionButton>
              </div>
            ) : null}
            {error ? (
              <p className="mt-2 text-label-sm text-error">{error}</p>
            ) : null}
          </div>
        ) : null}

        <ol className="space-y-4">
          {prompt.questions.map((question, index) => (
            <li key={question.id} className="flex gap-3">
              <span className="w-6 shrink-0 font-heading text-story-body text-text-primary">
                {index + 1}.
              </span>
              <p className="font-heading text-story-body text-text-primary">
                {question.question}
              </p>
            </li>
          ))}
        </ol>

        {recordingYoutubeUrl ? (
          <div className="mt-6">
            <RecordingBanner youtubeUrl={recordingYoutubeUrl} />
          </div>
        ) : null}
        </div>

        {onVocab ? (
          <ClassVocabStep
            sessionId={sessionId}
            cards={classVocabCards}
            mode={isTeacher ? "teacher" : "student"}
          />
        ) : null}

        {showStepNav ? (
          <nav
            className={`step-nav${
              showAsk ? (next ? " step-nav-ask" : " step-nav-ask step-nav-ask-done") : ""
            }`}
            aria-label="Navegación de pasos"
          >
            {prev ? (
              <button
                type="button"
                className="step-nav-btn"
                onClick={() => setActiveIndex(safeIndex - 1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                {prev.label}
              </button>
            ) : showAsk ? (
              <span />
            ) : null}
            {showAsk && next ? (
              <AskTeacherButton
                surface="conversacion"
                courseSessionId={sessionId}
              />
            ) : null}
            {next ? (
              <button
                type="button"
                className="step-nav-btn step-nav-btn-next"
                onClick={() => setActiveIndex(safeIndex + 1)}
              >
                {next.label}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <p className="step-nav-done">
                Listo! Has practicado todos los ejercicios.
              </p>
            )}
            {showAsk && !next ? (
              <AskTeacherButton
                surface="conversacion"
                courseSessionId={sessionId}
              />
            ) : null}
          </nav>
        ) : null}

        {isTeacher ? (
          <EndClassButton
            sessionId={sessionId}
            classEndedAt={endedAt}
            onEnded={setEndedAt}
          />
        ) : !showStepNav ? (
          <AskTeacherButton
            hidden={previewLevel != null}
            layout="quiet-bar"
            surface="conversacion"
            courseSessionId={sessionId}
          />
        ) : null}
      </article>
    </main>
  );
}
