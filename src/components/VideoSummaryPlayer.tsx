"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import LessonHeader from "@/components/lesson/LessonHeader";
import ClassroomYoutubePlayer from "@/components/ClassroomYoutubePlayer";
import RecordingBanner from "@/components/lesson/RecordingBanner";
import { createClient } from "@/lib/supabase/client";
import { youtubeEmbedId, youtubeStartSeconds } from "@/lib/youtube-sync";
import VideoSummaryFreeWrite from "@/components/VideoSummaryFreeWrite";
import VideoSummaryTranslationStep from "@/components/VideoSummaryTranslationStep";
import AskTeacherButton from "@/components/ask/AskTeacherButton";
import EndClassButton from "@/components/EndClassButton";
import { getSessionPhase } from "@/lib/session-phase";
import { classVocabStepVisible, type ClassVocabCard } from "@/lib/class-vocab";
import ClassVocabStep from "@/components/lesson/ClassVocabStep";
import { remainingMs } from "@/lib/writing";
import {
  stepCopyForMode,
  VIDEO_SUMMARY_COPY,
  type VideoSummaryStepId,
} from "@/lib/lesson-copy";
import StepInstructions from "@/components/lesson/StepInstructions";
import MicroExplanation from "@/components/MicroExplanation";
import type {
  CourseLevel,
  VideoSummaryFreeWrite as FreeWrite,
  VideoSummaryParagraph,
  VideoSummaryTeachingNote,
} from "@/types";
import type { LessonViewToggle } from "@/lib/student-preview";

type TeacherWrite = {
  id: string;
  displayName: string;
  submissionText: string;
  wordCount: number;
};

type StepId = VideoSummaryStepId;
type NavStepId = StepId | "class_vocab";

const STEPS: { id: StepId; label: string }[] = (
  Object.keys(VIDEO_SUMMARY_COPY) as StepId[]
).map((id) => ({ id, label: VIDEO_SUMMARY_COPY[id].title }));

export default function VideoSummaryPlayer({
  storyId,
  title,
  level,
  youtubeUrl,
  freeWriteMinutes,
  bodyText,
  sessionId,
  isTeacher,
  previewLevel = null,
  viewToggle = null,
  saveResponses = true,
  sessionStartTime,
  sessionEndTime,
  timerStartedAt: initialTimer,
  classEndedAt: initialEndedAt = null,
  courseId,
  paragraphs,
  notes,
  freeWrite,
  teacherFreeWrites,
  recordingYoutubeUrl = null,
  classVocabCards = [],
}: {
  storyId: string;
  title: string;
  level: string;
  youtubeUrl: string | null;
  freeWriteMinutes: number;
  bodyText: string;
  sessionId: string;
  isTeacher: boolean;
  previewLevel?: CourseLevel | null;
  viewToggle?: LessonViewToggle | null;
  saveResponses?: boolean;
  sessionStartTime: string | null;
  sessionEndTime: string | null;
  timerStartedAt: string | null;
  classEndedAt?: string | null;
  courseId: string | null;
  paragraphs: VideoSummaryParagraph[];
  notes: VideoSummaryTeachingNote[];
  freeWrite: FreeWrite | null;
  teacherFreeWrites: TeacherWrite[];
  recordingYoutubeUrl?: string | null;
  classVocabCards?: ClassVocabCard[];
}) {
  const [now, setNow] = useState(() => Date.now());
  const [step, setStep] = useState<NavStepId>(() => {
    if (!sessionStartTime || !sessionEndTime) return "video";
    return getSessionPhase({
      sessionStartTime,
      sessionEndTime,
      classEndedAt: initialEndedAt,
    }) === "after"
      ? "translate"
      : "video";
  });
  const [timerStartedAt, setTimerStartedAt] = useState(initialTimer);
  const [classEndedAt, setClassEndedAt] = useState(initialEndedAt);
  const youtubeId = youtubeEmbedId(youtubeUrl);
  const youtubeStart = youtubeStartSeconds(youtubeUrl);
  const englishCheatSheet = bodyText
    .split("\n\n")
    .map((part) => part.trim())
    .filter(Boolean);

  const phase =
    sessionStartTime && sessionEndTime
      ? getSessionPhase(
          {
            sessionStartTime,
            sessionEndTime,
            classEndedAt,
          },
          new Date(now)
        )
      : "after";
  const live = phase === "live";
  const showClassVocab = classVocabStepVisible({
    isTeacher,
    preview: previewLevel != null,
    sessionId,
    phase,
    cardCount: classVocabCards.length,
  });
  const steps = showClassVocab
    ? [
        ...STEPS,
        { id: "class_vocab" as const, label: "Vocabulario de la clase" },
      ]
    : STEPS;
  const translateCopy = stepCopyForMode(VIDEO_SUMMARY_COPY.translate, live);
  const writingDone = Boolean(
    timerStartedAt && remainingMs(timerStartedAt, freeWriteMinutes, now) <= 0
  );
  const canOpenWrite = isTeacher || phase !== "before";
  const canOpenTranslate =
    isTeacher || phase === "after" || (live && writingDone);

  const safeIndex = steps.findIndex((row) => row.id === step);
  const activeIndex = safeIndex < 0 ? 0 : safeIndex;

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (isTeacher) return;
    if (phase === "before" && step !== "video") {
      setStep("video");
      return;
    }
    if (step === "write" && !canOpenWrite) setStep("video");
    if (step === "translate" && !canOpenTranslate) {
      setStep(canOpenWrite ? "write" : "video");
    }
    if (step === "class_vocab" && !showClassVocab) {
      setStep(canOpenTranslate ? "translate" : "video");
    }
  }, [isTeacher, phase, step, canOpenWrite, canOpenTranslate, showClassVocab]);

  useEffect(() => {
    const supabase = createClient();
    const apply = (row: {
      timer_started_at?: string | null;
      class_ended_at?: string | null;
    }) => {
      if (row.timer_started_at) setTimerStartedAt(row.timer_started_at);
      if (row.class_ended_at) setClassEndedAt(row.class_ended_at);
    };
    const channel = supabase
      .channel(`video-summary-session-${sessionId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "course_sessions",
          filter: `id=eq.${sessionId}`,
        },
        (payload) => apply(payload.new as never)
      )
      .subscribe();
    async function pullSession() {
      const { data } = await supabase
        .from("course_sessions")
        .select("timer_started_at, class_ended_at")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) apply(data);
    }
    void pullSession();
    function onVisible() {
      if (document.visibilityState === "visible") void pullSession();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [sessionId]);

  function goTo(id: NavStepId) {
    if (id === "class_vocab") {
      if (!showClassVocab) return;
      setStep(id);
      return;
    }
    if (id === "write" && !canOpenWrite) return;
    if (id === "translate" && !canOpenTranslate) return;
    setStep(id);
  }

  return (
    <main className="story-page min-h-screen">
      <div
        className="story-page-header sticky top-0 z-20 border-b border-paper-line backdrop-blur-sm"
        data-lesson-sticky
      >
        <LessonHeader
          typeLabel="Traducción"
          title={title}
          level={level}
          isTeacher={isTeacher}
          previewLevel={previewLevel}
          viewToggle={viewToggle}
        />
        <nav className="step-progress mx-auto max-w-2xl px-2" aria-label="Pasos">
          {steps.map((item, index) => {
            const locked =
              (item.id === "write" && !canOpenWrite) ||
              (item.id === "translate" && !canOpenTranslate);
            return (
              <div key={item.id} className="contents">
                {index > 0 && (
                  <div
                    className={`step-progress-line${
                      index <= activeIndex ? " step-progress-line-filled" : ""
                    }`}
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  className="step-progress-hit"
                  aria-label={item.label}
                  aria-current={index === activeIndex ? "step" : undefined}
                  aria-disabled={locked}
                  onClick={() => goTo(item.id)}
                >
                  <span
                    className={`step-progress-dot${
                      index < activeIndex
                        ? " step-progress-dot-done"
                        : index === activeIndex
                          ? " step-progress-dot-active"
                          : ""
                    }`}
                  >
                    {index < activeIndex && (
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </nav>
      </div>

      <article className="mx-auto max-w-2xl px-4 py-6">
        {recordingYoutubeUrl ? (
          <RecordingBanner youtubeUrl={recordingYoutubeUrl} />
        ) : null}
        {youtubeId ? (
          <div className={step === "video" ? "mb-4" : "hidden"}>
            <ClassroomYoutubePlayer
              videoId={youtubeId}
              title={title}
              sessionId={sessionId}
              isTeacher={isTeacher}
              live={live}
              startSeconds={youtubeStart}
            />
          </div>
        ) : null}
        {step === "video" && (
          <>
            {youtubeId ? null : (
              <p className="text-body-main text-text-secondary">
                Falta el video. Avísale al Profe Kyle.
              </p>
            )}
            <StepInstructions copy={VIDEO_SUMMARY_COPY.video} />
            {!isTeacher &&
            VIDEO_SUMMARY_COPY.video.line &&
            VIDEO_SUMMARY_COPY.video.whyShort ? (
              <MicroExplanation
                dismissKey="vs-video"
                text={VIDEO_SUMMARY_COPY.video.whyShort}
              />
            ) : null}
            {canOpenWrite ? (
              <button
                type="button"
                onClick={() => setStep("write")}
                className="mt-6 h-12 w-full rounded-card bg-accent text-label-md font-medium text-white"
              >
                Empezar resumen
              </button>
            ) : (
              <p className="mt-6 rounded-card bg-accent-softer px-3 py-3 text-body-main text-text-secondary">
                El resumen se abre cuando empiece la clase.
              </p>
            )}
          </>
        )}

        {step === "write" && canOpenWrite && (
          <>
            <StepInstructions copy={VIDEO_SUMMARY_COPY.write} />
            {!isTeacher &&
            VIDEO_SUMMARY_COPY.write.line &&
            VIDEO_SUMMARY_COPY.write.whyShort ? (
              <MicroExplanation
                dismissKey="vs-resumen"
                text={VIDEO_SUMMARY_COPY.write.whyShort}
              />
            ) : null}
            <VideoSummaryFreeWrite
              sessionId={sessionId}
              storyId={storyId}
              minutes={freeWriteMinutes}
              timerStartedAt={timerStartedAt}
              isTeacher={isTeacher}
              live={live}
              classEnded={phase === "after"}
              courseId={courseId}
              onTimerStarted={setTimerStartedAt}
              initialText={freeWrite?.submissionText ?? ""}
              alreadySubmitted={Boolean(freeWrite?.submittedAt)}
              initialTeacherWrites={teacherFreeWrites}
              saveResponses={saveResponses}
            />
          </>
        )}

        {step === "translate" && canOpenTranslate && (
          <>
            <StepInstructions copy={translateCopy} />
            {!isTeacher && translateCopy.line && translateCopy.whyShort ? (
              <MicroExplanation
                dismissKey="vs-traduccion"
                text={translateCopy.whyShort}
              />
            ) : null}
            <VideoSummaryTranslationStep
              storyId={storyId}
              sessionId={sessionId}
              isTeacher={isTeacher}
              live={live}
              paragraphs={paragraphs}
              englishCheatSheet={englishCheatSheet}
              notes={notes}
            />
            {isTeacher && live ? (
              <EndClassButton
                sessionId={sessionId}
                classEndedAt={classEndedAt}
                onEnded={setClassEndedAt}
              />
            ) : null}
          </>
        )}
        {step === "class_vocab" ? (
          <ClassVocabStep
            sessionId={sessionId}
            storyId={storyId}
            cards={classVocabCards}
            mode={isTeacher ? "teacher" : "student"}
          />
        ) : null}
        {!isTeacher && previewLevel == null ? (
          <AskTeacherButton
            layout="quiet-bar"
            surface="leccion"
            storyId={storyId}
            courseSessionId={sessionId}
          />
        ) : null}
      </article>
    </main>
  );
}
