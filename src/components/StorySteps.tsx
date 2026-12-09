"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import InteractiveStory, {
  type WordFlagStateControl,
  type WordTimestamp,
} from "./InteractiveStory";
import ComprehensionQuestions, {
  type SavedComprehensionResponse,
} from "./ComprehensionQuestions";
import PersonalQuestions from "./PersonalQuestions";
import DictationPractice from "./DictationPractice";
import ChoralPractice from "./ChoralPractice";
import PronunciationPractice from "./PronunciationPractice";
import MicroExplanation from "./MicroExplanation";
import StoryTextSheet from "./StoryTextSheet";
import LessonHeader from "@/components/lesson/LessonHeader";
import RecordingBanner from "@/components/lesson/RecordingBanner";
import StepInstructions from "@/components/lesson/StepInstructions";
import { StepCrossfade, useKeptStep } from "@/components/lesson/StepCrossfade";
import WelcomeGate from "@/components/WelcomeGate";
import { readStepCopy } from "@/lib/lesson-copy";
import { lessonHeaderWordCount } from "@/lib/lesson-header";
import {
  firstPracticeStepIndex,
  storyStepRecordingUrl,
} from "@/lib/story-practice";
import MusicLessonSteps from "./music/MusicLessonSteps";
import MovieTalkLessonSteps from "./movietalk/MovieTalkLessonSteps";
import { PlaybackRateProvider } from "./PlaybackRateContext";
import AskTeacherButton from "@/components/ask/AskTeacherButton";
import EndClassButton from "@/components/EndClassButton";
import FreePreviewNotice from "@/components/FreePreviewNotice";
import { getSessionPhase } from "@/lib/session-phase";
import { createClient } from "@/lib/supabase/client";
import { recordStoryOpened } from "@/app/lesson/[slug]/actions";
import ClassVocabStep from "@/components/lesson/ClassVocabStep";
import { classVocabStepVisible, type ClassVocabCard } from "@/lib/class-vocab";
import type { LoadedStory } from "@/lib/stories";
import type { SavedPersonalResponse } from "@/lib/personal-responses";
import type { CourseLevel, PronunciationWordNote, WordFlag, WordFlagging, WordFlagRequest } from "@/types";
import type { LessonViewToggle } from "@/lib/student-preview";

type StepId =
  | "story"
  | "comprehension"
  | "personal"
  | "dictation"
  | "choral"
  | "pronunciation"
  | "class_vocab";

type Step = {
  id: StepId;
  label: string;
};

// Audio files follow a slug-based convention:
//   /audio/stories/{slug}.mp3          — full story narration
//   /audio/stories/{slug}-timestamps.json — word-level timing for karaoke
// The server component (StoryReader.tsx) checks if the file exists and
// passes the URL + timestamps down. If no audio exists, the player is
// hidden and karaoke is disabled.

export default function StorySteps({
  data,
  timestamps,
  allowReveal = true,
  unlockAt,
  sessionId,
  savedResponses,
  savedPersonalResponses,
  trackLookups = false,
  lookedUpWordIds = [],
  freePreviewNotice = false,
  readerMode = "open",
  showPractice,
  storyAudioUrl,
  coralAudio,
  coralIpa,
  wordNotes,
  coralExplanation,
  choralCompleted,
  isTeacher = false,
  previewLevel = null,
  viewToggle = null,
  saveResponses = true,
  recordingYoutubeUrl = null,
  sessionStartTime = null,
  sessionEndTime = null,
  classEndedAt: initialEndedAt = null,
  flagging,
  savedAttempts = [],
  lessonStepCurrent = null,
  lessonStepLocked = false,
  answersRevealed = false,
  songClassAnswers = {},
  movieTalkClassAnswers = {},
  practiceLockedHint = false,
  practiceRecordingYoutubeUrl = null,
  classVocabCards = [],
  welcomeSeen = false,
  startAtPractice = false,
}: {
  data: LoadedStory;
  timestamps: WordTimestamp[];
  allowReveal?: boolean;
  unlockAt?: string;
  sessionId?: string;
  savedResponses?: SavedComprehensionResponse[];
  savedPersonalResponses?: SavedPersonalResponse[];
  trackLookups?: boolean;
  lookedUpWordIds?: string[];
  freePreviewNotice?: boolean;
  readerMode?: "classroom-live" | "classroom-review" | "open";
  showPractice: boolean;
  storyAudioUrl: string | null;
  coralAudio: string;
  coralIpa: string;
  wordNotes: PronunciationWordNote[];
  coralExplanation: string | null;
  choralCompleted: boolean;
  isTeacher?: boolean;
  previewLevel?: CourseLevel | null;
  viewToggle?: LessonViewToggle | null;
  saveResponses?: boolean;
  recordingYoutubeUrl?: string | null;
  sessionStartTime?: string | null;
  sessionEndTime?: string | null;
  classEndedAt?: string | null;
  flagging?: WordFlagging;
  savedAttempts?: import("@/lib/services/songAttempts").SavedSongAttempt[];
  lessonStepCurrent?: string | null;
  lessonStepLocked?: boolean;
  answersRevealed?: boolean;
  songClassAnswers?: Record<number, string>;
  movieTalkClassAnswers?: Record<number, string>;
  practiceLockedHint?: boolean;
  practiceRecordingYoutubeUrl?: string | null;
  classVocabCards?: ClassVocabCard[];
  welcomeSeen?: boolean;
  startAtPractice?: boolean;
}) {
  if (data.story.kind === "movie_talk") {
    return (
      <MovieTalkLessonSteps
        data={data}
        sessionId={sessionId}
        trackLookups={trackLookups}
        lookedUpWordIds={lookedUpWordIds}
        freePreviewNotice={freePreviewNotice}
        readerMode={readerMode}
        isTeacher={isTeacher}
        previewLevel={previewLevel}
        viewToggle={viewToggle}
        saveResponses={saveResponses}
        recordingYoutubeUrl={recordingYoutubeUrl}
        sessionStartTime={sessionStartTime}
        sessionEndTime={sessionEndTime}
        classEndedAt={initialEndedAt}
        flagging={flagging}
        lessonStepCurrent={lessonStepCurrent}
        lessonStepLocked={lessonStepLocked}
        movieTalkClassAnswers={movieTalkClassAnswers}
        savedResponses={savedResponses}
        classVocabCards={classVocabCards}
      />
    );
  }

  if (data.story.kind === "song") {
    return (
      <MusicLessonSteps
        data={data}
        allowReveal={allowReveal}
        sessionId={sessionId}
        trackLookups={trackLookups}
        lookedUpWordIds={lookedUpWordIds}
        freePreviewNotice={freePreviewNotice}
        readerMode={readerMode}
        isTeacher={isTeacher}
        previewLevel={previewLevel}
        viewToggle={viewToggle}
        saveResponses={saveResponses}
        recordingYoutubeUrl={recordingYoutubeUrl}
        sessionStartTime={sessionStartTime}
        sessionEndTime={sessionEndTime}
        classEndedAt={initialEndedAt}
        flagging={flagging}
        savedAttempts={savedAttempts}
        lessonStepCurrent={lessonStepCurrent}
        lessonStepLocked={lessonStepLocked}
        answersRevealed={answersRevealed}
        songClassAnswers={songClassAnswers}
        classVocabCards={classVocabCards}
      />
    );
  }

  return (
    <ClassicStorySteps
      data={data}
      timestamps={timestamps}
      allowReveal={allowReveal}
      unlockAt={unlockAt}
      sessionId={sessionId}
      savedResponses={savedResponses}
      savedPersonalResponses={savedPersonalResponses}
      trackLookups={trackLookups}
      lookedUpWordIds={lookedUpWordIds}
      freePreviewNotice={freePreviewNotice}
      readerMode={readerMode}
      showPractice={showPractice}
      storyAudioUrl={storyAudioUrl}
      coralAudio={coralAudio}
      coralIpa={coralIpa}
      wordNotes={wordNotes}
      coralExplanation={coralExplanation}
      choralCompleted={choralCompleted}
      isTeacher={isTeacher}
      previewLevel={previewLevel}
      viewToggle={viewToggle}
      saveResponses={saveResponses}
      recordingYoutubeUrl={recordingYoutubeUrl}
      sessionStartTime={sessionStartTime}
      sessionEndTime={sessionEndTime}
      classEndedAt={initialEndedAt}
      flagging={flagging}
      practiceLockedHint={practiceLockedHint}
      practiceRecordingYoutubeUrl={practiceRecordingYoutubeUrl}
      classVocabCards={classVocabCards}
      welcomeSeen={welcomeSeen}
      startAtPractice={startAtPractice}
    />
  );
}

function ClassicStorySteps({
  data,
  timestamps,
  allowReveal = true,
  unlockAt,
  sessionId,
  savedResponses,
  savedPersonalResponses,
  trackLookups = false,
  lookedUpWordIds = [],
  freePreviewNotice = false,
  readerMode = "open",
  showPractice,
  storyAudioUrl,
  coralAudio,
  coralIpa,
  wordNotes,
  coralExplanation,
  choralCompleted,
  isTeacher = false,
  previewLevel = null,
  viewToggle = null,
  saveResponses = true,
  recordingYoutubeUrl = null,
  sessionStartTime = null,
  sessionEndTime = null,
  classEndedAt: initialEndedAt = null,
  flagging,
  practiceLockedHint = false,
  practiceRecordingYoutubeUrl = null,
  classVocabCards = [],
  welcomeSeen = false,
  startAtPractice = false,
}: {
  data: LoadedStory;
  timestamps: WordTimestamp[];
  allowReveal?: boolean;
  unlockAt?: string;
  sessionId?: string;
  savedResponses?: SavedComprehensionResponse[];
  savedPersonalResponses?: SavedPersonalResponse[];
  trackLookups?: boolean;
  lookedUpWordIds?: string[];
  freePreviewNotice?: boolean;
  readerMode?: "classroom-live" | "classroom-review" | "open";
  showPractice: boolean;
  storyAudioUrl: string | null;
  coralAudio: string;
  coralIpa: string;
  wordNotes: PronunciationWordNote[];
  coralExplanation: string | null;
  choralCompleted: boolean;
  isTeacher?: boolean;
  previewLevel?: CourseLevel | null;
  viewToggle?: LessonViewToggle | null;
  saveResponses?: boolean;
  recordingYoutubeUrl?: string | null;
  sessionStartTime?: string | null;
  sessionEndTime?: string | null;
  classEndedAt?: string | null;
  flagging?: WordFlagging;
  practiceLockedHint?: boolean;
  practiceRecordingYoutubeUrl?: string | null;
  classVocabCards?: ClassVocabCard[];
  welcomeSeen?: boolean;
  startAtPractice?: boolean;
}) {
  const {
    story,
    words,
    expressions,
    comprehensionQuestions,
    personalQuestions,
    pronunciationDrill,
  } = data;

  const storyStepLabel =
    story.kind === "dialogue"
      ? "El diálogo"
      : story.kind === "song"
        ? "La canción"
        : "El cuento";
  const kindLabel =
    story.kind === "dialogue"
      ? "Diálogo"
      : story.kind === "song"
        ? "Música"
        : "Historia";

  const baseSteps = useMemo<Step[]>(() => {
    const list: Step[] = [{ id: "story", label: storyStepLabel }];
    if (comprehensionQuestions.length > 0) {
      list.push({ id: "comprehension", label: "Comprensión" });
    }
    if (personalQuestions.length > 0) {
      list.push({ id: "personal", label: "Personal" });
    }
    if (showPractice && pronunciationDrill?.practica_coral_standard) {
      if (coralAudio) {
        list.push({ id: "dictation", label: "Dictado" });
        list.push({ id: "choral", label: "Coral" });
      }
      list.push({ id: "pronunciation", label: "Pronunciación" });
    }
    return list;
  }, [
    storyStepLabel,
    comprehensionQuestions.length,
    personalQuestions.length,
    showPractice,
    pronunciationDrill?.practica_coral_standard,
    coralAudio,
  ]);

  const [activeIndex, setActiveIndex] = useState(() =>
    startAtPractice
      ? firstPracticeStepIndex(baseSteps.map((step) => step.id))
      : 0
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [classEndedAt, setClassEndedAt] = useState(initialEndedAt);
  const [now, setNow] = useState(() => Date.now());
  const phase =
    sessionId && sessionStartTime && sessionEndTime
      ? getSessionPhase(
          { sessionStartTime, sessionEndTime, classEndedAt },
          new Date(now),
        )
      : "before";
  const showVocab = classVocabStepVisible({
    isTeacher,
    preview: previewLevel != null,
    sessionId,
    phase,
    cardCount: classVocabCards.length,
  });
  const steps = showVocab
    ? [...baseSteps, { id: "class_vocab" as const, label: "Vocabulario de la clase" }]
    : baseSteps;

  const [liveFlags, setLiveFlags] = useState<WordFlag[]>(
    () => flagging?.flags ?? []
  );
  const [liveRequests, setLiveRequests] = useState<WordFlagRequest[]>(
    () => flagging?.requests ?? []
  );
  const wordFlagState: WordFlagStateControl | undefined = flagging
    ? {
        flags: liveFlags,
        requests: liveRequests,
        setFlags: setLiveFlags,
        setRequests: setLiveRequests,
      }
    : undefined;

  const safeIndex = Math.min(activeIndex, steps.length - 1);
  const active = steps[safeIndex];
  const comprehensionStep = useKeptStep(active.id === "comprehension");
  const personalStep = useKeptStep(active.id === "personal");
  const prev = safeIndex > 0 ? steps[safeIndex - 1] : null;
  const next = safeIndex < steps.length - 1 ? steps[safeIndex + 1] : null;
  const isStory = active.id === "story";
  const bannerUrl = storyStepRecordingUrl({
    stepId: active.id,
    storyRecordingUrl: recordingYoutubeUrl,
    practiceRecordingUrl: practiceRecordingYoutubeUrl,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [active.id]);

  // Reading progress and passive topic exposure. One idempotent write per
  // story open; a no-op for anonymous readers.
  useEffect(() => {
    void recordStoryOpened({ storyId: story.id });
  }, [story.id]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!sessionId || readerMode === "open") return;
    const supabase = createClient();
    const apply = (row: { class_ended_at?: string | null }) => {
      if (row.class_ended_at) setClassEndedAt(row.class_ended_at);
    };
    const channel = supabase
      .channel(`story-session-${sessionId}`)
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
    async function pullEnded() {
      const { data } = await supabase
        .from("course_sessions")
        .select("class_ended_at")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) apply(data);
    }
    void pullEnded();
    function onVisible() {
      if (document.visibilityState === "visible") void pullEnded();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [sessionId, readerMode]);

  const live =
    readerMode !== "open" &&
    Boolean(sessionStartTime) &&
    Boolean(sessionEndTime) &&
    getSessionPhase(
      {
        sessionStartTime: sessionStartTime as string,
        sessionEndTime: sessionEndTime as string,
        classEndedAt,
      },
      new Date(now)
    ) === "live";

  const goTo = (index: number) => {
    setSheetOpen(false);
    setActiveIndex(index);
  };

  const storyProps = {
    bodyText: story.body_text,
    words,
    expressions,
    audioUrl: storyAudioUrl ?? "",
    hideAudio: !storyAudioUrl,
    timestamps,
    storyId: story.id,
    sessionId,
    trackLookups,
    lookedUpWordIds,
    kind: (story.kind ?? "story") as
      | "story"
      | "dialogue"
      | "movie_talk"
      | "song",
    flagging: flagging
      ? { ...flagging, flags: liveFlags, requests: liveRequests }
      : undefined,
    wordFlagState,
    classCapture: Boolean(isTeacher && sessionId),
  };

  if (story.kind === "video_summary") {
    return null;
  }

  const skipWelcome =
    story.kind !== "story" || isTeacher || previewLevel != null;
  const readCopy = readStepCopy(story.kind);
  const showAsk = !isTeacher && previewLevel == null;

  return (
    <PlaybackRateProvider>
      <main className="story-page min-h-screen">
        <div
          className="story-page-header border-b border-paper-line sticky top-0 backdrop-blur-sm z-20"
          data-lesson-sticky
        >
          <LessonHeader
            typeLabel={kindLabel}
            title={story.title}
            level={story.level}
            wordCount={lessonHeaderWordCount(story.kind, story.word_count)}
            isTeacher={isTeacher}
            previewLevel={previewLevel}
            viewToggle={viewToggle}
          />
          {freePreviewNotice ? <FreePreviewNotice /> : null}
          <nav className="step-progress max-w-2xl mx-auto px-2" aria-label="Pasos">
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
                  onClick={() => goTo(index)}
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
                    {index < safeIndex && (
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>
            ))}
          </nav>
        </div>

        <article className="step-stage max-w-2xl mx-auto px-4 py-6">
          <WelcomeGate skip={skipWelcome} seen={welcomeSeen} frame="lesson">
          {bannerUrl ? <RecordingBanner youtubeUrl={bannerUrl} /> : null}
          <StepCrossfade stepKey={active.id}>
            {!isStory && (
              <button
                type="button"
                className="story-text-btn"
                onClick={() => setSheetOpen(true)}
              >
                <BookOpen size={16} aria-hidden="true" />
                Ver el texto
              </button>
            )}

            {active.id === "story" && (
              <>
                {story.kind === "story" || story.kind === "dialogue" ? (
                  <>
                    <StepInstructions copy={readCopy} />
                    {readCopy.line && readCopy.whyShort ? (
                      <MicroExplanation
                        dismissKey={
                          story.kind === "dialogue" ? "dialogue" : "story"
                        }
                        text={readCopy.whyShort}
                      />
                    ) : null}
                  </>
                ) : null}
                <InteractiveStory {...storyProps} />
                {story.kind !== "story" && story.kind !== "song" ? null : (
                <p className="text-center text-text-muted mt-8 italic">
                  The End
                </p>
                )}
              </>
            )}

            {active.id === "dictation" && pronunciationDrill && (
              <DictationPractice
                audioUrl={coralAudio}
                standardText={pronunciationDrill.practica_coral_standard}
                phoneticText={pronunciationDrill.practica_coral_phonetic}
                ipaText={coralIpa}
                wordNotes={wordNotes}
                explanation={coralExplanation || undefined}
                storyId={story.id}
                sessionId={sessionId}
                saveResponses={saveResponses}
              />
            )}

            {active.id === "choral" && (
              <ChoralPractice
                audioUrl={coralAudio}
                storyId={story.id}
                alreadyCompleted={choralCompleted}
                saveResponses={saveResponses}
              />
            )}

            {active.id === "pronunciation" && pronunciationDrill && (
              <PronunciationPractice
                referenceText={pronunciationDrill.practica_coral_standard}
                kyleIpa={coralIpa}
                storyId={story.id}
                saveResponses={saveResponses}
              />
            )}

            {active.id === "class_vocab" && sessionId ? (
              <ClassVocabStep
                sessionId={sessionId}
                storyId={story.id}
                cards={classVocabCards}
                mode={isTeacher ? "teacher" : "student"}
              />
            ) : null}

          </StepCrossfade>

          {comprehensionQuestions.length > 0 && (
            <div
              className={
                comprehensionStep === "show"
                  ? "step-panel"
                  : comprehensionStep === "leave"
                    ? "step-panel-exit"
                    : "hidden"
              }
              hidden={comprehensionStep === "hide"}
              aria-hidden={comprehensionStep === "show" ? undefined : true}
            >
              <ComprehensionQuestions
                questions={comprehensionQuestions.map((q) => ({
                  id: q.id,
                  position: q.position,
                  question: q.question,
                  answer: q.answer,
                }))}
                allowReveal={allowReveal}
                unlockAt={unlockAt}
                sessionId={sessionId}
                savedResponses={savedResponses}
                saveResponses={saveResponses}
              />
            </div>
          )}

          {personalQuestions.length > 0 && (
            <div
              className={
                personalStep === "show"
                  ? "step-panel"
                  : personalStep === "leave"
                    ? "step-panel-exit"
                    : "hidden"
              }
              hidden={personalStep === "hide"}
              aria-hidden={personalStep === "show" ? undefined : true}
            >
              <PersonalQuestions
                questions={personalQuestions.map((q) => ({
                  id: q.id,
                  position: q.position,
                  question: q.question,
                }))}
                mode={readerMode === "classroom-live" ? "classroom-live" : "write"}
                sessionId={sessionId}
                savedResponses={savedPersonalResponses}
                saveResponses={saveResponses}
              />
            </div>
          )}

          {practiceLockedHint ? (
            <p className="mt-6 text-body-main text-text-muted">
              Dictado, coral y pronunciación se abren el día de Pronunciación.
            </p>
          ) : null}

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
                onClick={() => goTo(safeIndex - 1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                {prev.label}
              </button>
            ) : showAsk ? (
              <span />
            ) : null}
            {showAsk && next ? (
              <AskTeacherButton
                surface="leccion"
                storyId={story.id}
                courseSessionId={sessionId ?? null}
              />
            ) : null}
            {next ? (
              <button
                type="button"
                className="step-nav-btn step-nav-btn-next"
                onClick={() => goTo(safeIndex + 1)}
              >
                {next.label}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <p className="step-nav-done">
                Listo! Has practicado todos los ejercicios.{" "}
                <Link
                  href="/progress"
                  className="text-text-accent underline-offset-2 hover:underline"
                >
                  Tu progreso
                </Link>
              </p>
            )}
            {showAsk && !next ? (
              <AskTeacherButton
                surface="leccion"
                storyId={story.id}
                courseSessionId={sessionId ?? null}
              />
            ) : null}
          </nav>
          {isTeacher && sessionId && live && !next ? (
            <EndClassButton
              sessionId={sessionId}
              classEndedAt={classEndedAt}
              onEnded={setClassEndedAt}
            />
          ) : null}
          </WelcomeGate>
        </article>

        <StoryTextSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          {...storyProps}
        />
      </main>
    </PlaybackRateProvider>
  );
}
