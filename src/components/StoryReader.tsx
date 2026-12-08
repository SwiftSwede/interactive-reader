import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth-server";
import SoundVideoProvider from "@/components/SoundVideoProvider";
import StorySteps from "@/components/StorySteps";
import VideoSummaryPlayer from "@/components/VideoSummaryPlayer";
import AudioCoursePlayer from "@/components/AudioCoursePlayer";
import { parseAudioScript } from "@/lib/iplo";
import { loadIploSessionState } from "@/lib/iplo-session";
import { loadAudioCourseChrome } from "@/lib/library-access";
import { getSoundVideos } from "@/lib/sound-videos";
import type { LoadedStory } from "@/lib/stories";
import type { SavedComprehensionResponse } from "@/components/ComprehensionQuestions";
import type { SavedPersonalResponse } from "@/lib/personal-responses";
import type { WordTimestamp } from "@/components/InteractiveStory";
import type { CourseLevel, WordFlagging } from "@/types";
import type { ClassVocabCard } from "@/lib/class-vocab";
import type { LessonViewToggle } from "@/lib/student-preview";
import type { SavedSongAttempt } from "@/lib/services/songAttempts";
import {
  loadOwnFreeWrite,
  loadVideoSummaryNotes,
  loadVideoSummaryParagraphs,
} from "@/lib/video-summary";
import { loadVideoSummaryFreeWrites } from "@/lib/teacher";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { sessionRecordingUrl } from "@/lib/session-phase";
import {
  canShowStoryPractice,
  isStoryPracticeGated,
  loadPronunciationSession,
} from "@/lib/story-practice";

function loadWordTimestamps(slug: string): WordTimestamp[] {
  // Per-story timestamp file: public/audio/stories/{slug}-timestamps.json
  // Falls back to empty array if the file doesn't exist (no karaoke).
  const filePath = join(
    process.cwd(),
    "public/audio/stories",
    `${slug}-timestamps.json`
  );
  try {
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as WordTimestamp[];
  } catch {
    return [];
  }
}

function resolveStoryAudioUrl(slug: string): string | null {
  // Per-story audio file: public/audio/stories/{slug}.mp3
  // Returns the public URL path if the file exists, null otherwise.
  const filePath = join(
    process.cwd(),
    "public/audio/stories",
    `${slug}.mp3`
  );
  if (existsSync(filePath)) {
    return `/audio/stories/${slug}.mp3`;
  }
  return null;
}

function resolveCoralAudioUrl(
  slug: string,
  drillCoralAudioUrl: string | null | undefined
): string {
  // 1. Use the database field if it's set
  if (drillCoralAudioUrl) return drillCoralAudioUrl;
  // 2. Check for a slug-based file: public/audio/stories/{slug}-coral.mp3
  const filePath = join(
    process.cwd(),
    "public/audio/stories",
    `${slug}-coral.mp3`
  );
  if (existsSync(filePath)) {
    return `/audio/stories/${slug}-coral.mp3`;
  }
  // 3. No coral audio available — return empty string
  return "";
}

export default async function StoryReader({
  data,
  allowReveal = true,
  unlockAt,
  sessionId,
  savedResponses,
  savedPersonalResponses,
  trackLookups = false,
  lookedUpWordIds = [],
  freePreviewNotice = false,
  readerMode = "open",
  isTeacher = false,
  previewLevel = null,
  viewToggle = null,
  saveResponses = true,
  sessionStartTime = null,
  sessionEndTime = null,
  timerStartedAt = null,
  classEndedAt = null,
  courseId = null,
  answersRevealed = false,
  recordingYoutubeUrl = null,
  flagging,
  savedAttempts = [],
  lessonStepCurrent = null,
  lessonStepLocked = false,
  songClassAnswers = {},
  movieTalkClassAnswers = {},
  classVocabCards = [],
  startAtPractice = false,
}: {
  data: LoadedStory;
  allowReveal?: boolean;
  unlockAt?: string;
  sessionId?: string;
  savedResponses?: SavedComprehensionResponse[];
  savedPersonalResponses?: SavedPersonalResponse[];
  trackLookups?: boolean;
  lookedUpWordIds?: string[];
  freePreviewNotice?: boolean;
  readerMode?: "classroom-live" | "classroom-review" | "open";
  isTeacher?: boolean;
  previewLevel?: CourseLevel | null;
  viewToggle?: LessonViewToggle | null;
  saveResponses?: boolean;
  sessionStartTime?: string | null;
  sessionEndTime?: string | null;
  timerStartedAt?: string | null;
  classEndedAt?: string | null;
  courseId?: string | null;
  answersRevealed?: boolean;
  recordingYoutubeUrl?: string | null;
  flagging?: WordFlagging;
  savedAttempts?: SavedSongAttempt[];
  lessonStepCurrent?: string | null;
  lessonStepLocked?: boolean;
  songClassAnswers?: Record<number, string>;
  movieTalkClassAnswers?: Record<number, string>;
  classVocabCards?: ClassVocabCard[];
  startAtPractice?: boolean;
}) {
  const { story, pronunciationDrill } = data;

  const supabase = await createClient();

  if (story.kind === "audio_course") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const script = parseAudioScript(story.audio_script);
    const [session, chrome] = await Promise.all([
      user
        ? loadIploSessionState(story.id, user.id)
        : Promise.resolve({
            completedOnce: false,
            closingLine: false,
            dayMarks: [] as string[],
          }),
      loadAudioCourseChrome({
        userId: user?.id ?? null,
        storyId: story.id,
        unlockAll: isTeacher,
      }),
    ]);
    if (!script) {
      return (
        <p className="px-4 pt-16 text-center text-body-md text-text-secondary">
          Esta lección todavía no tiene audio.
        </p>
      );
    }
    return (
      <AudioCoursePlayer
        storyId={story.id}
        title={story.title}
        level={story.level}
        script={script}
        completedOnce={session.completedOnce}
        dayMarks={session.dayMarks}
        closingLine={session.closingLine}
        writes={Boolean(user) && saveResponses && !isTeacher}
        isTeacher={isTeacher}
        previewLevel={previewLevel}
        viewToggle={viewToggle}
        courseHref={chrome.courseHref}
        exit={chrome.exit}
      />
    );
  }

  if (story.kind === "video_summary" && sessionId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const [paragraphs, notes, freeWrite, teacherFreeWrites] = await Promise.all([
      loadVideoSummaryParagraphs(supabase, story.id),
      loadVideoSummaryNotes(supabase, sessionId),
      user && !isTeacher
        ? loadOwnFreeWrite(supabase, sessionId, user.id)
        : Promise.resolve(null),
      isTeacher
        ? loadVideoSummaryFreeWrites(supabase, sessionId)
        : Promise.resolve([]),
    ]);

    return (
      <VideoSummaryPlayer
        storyId={story.id}
        title={story.title}
        level={story.level}
        youtubeUrl={story.youtube_url ?? null}
        freeWriteMinutes={story.free_write_minutes ?? 5}
        bodyText={story.body_text}
        sessionId={sessionId}
        isTeacher={isTeacher}
        previewLevel={previewLevel}
        viewToggle={viewToggle}
        saveResponses={saveResponses}
        sessionStartTime={sessionStartTime}
        sessionEndTime={sessionEndTime}
        timerStartedAt={timerStartedAt}
        classEndedAt={classEndedAt}
        courseId={courseId}
        paragraphs={paragraphs}
        notes={notes}
        freeWrite={freeWrite}
        teacherFreeWrites={teacherFreeWrites}
        recordingYoutubeUrl={recordingYoutubeUrl}
        classVocabCards={classVocabCards}
      />
    );
  }

  const userPromise = supabase.auth.getUser();
  const soundVideosPromise = getSoundVideos(supabase);
  const {
    data: { user },
  } = await userPromise;

  const [soundVideos, pronunciationSession, profile] = await Promise.all([
    soundVideosPromise,
    loadPronunciationSession(supabase, {
      storyId: story.id,
      storyKind: story.kind,
      courseId,
      storySessionStart: sessionStartTime,
      userId: user?.id ?? null,
    }),
    user ? getProfile(user.id) : Promise.resolve(null),
  ]);

  let choralCompleted = false;
  if (readerMode !== "classroom-live" && user) {
    const { data: completion, error: completionError } = await supabase
      .from("choral_practice_completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("story_id", story.id)
      .maybeSingle();
    if (!completionError) {
      choralCompleted = Boolean(completion);
    }
  }

  const pronunciationStartsAt = pronunciationSession?.sessionStartTime ?? null;
  const practiceRecordingYoutubeUrl = pronunciationSession?.sessionEndTime
    ? sessionRecordingUrl({
        sessionStartTime: pronunciationSession.sessionStartTime,
        sessionEndTime: pronunciationSession.sessionEndTime,
        classEndedAt: pronunciationSession.classEndedAt,
        recordingYoutubeUrl: pronunciationSession.recordingYoutubeUrl,
      })
    : null;
  const practiceInput = {
    isTeacher,
    storyKind: story.kind,
    readerMode,
    pronunciationStartsAt,
  };
  const showPractice = canShowStoryPractice(practiceInput);
  const practiceLockedHint = isStoryPracticeGated(practiceInput);
  const storyAudioUrl = resolveStoryAudioUrl(story.slug);
  const coralAudio = resolveCoralAudioUrl(
    story.slug,
    pronunciationDrill?.coral_audio_url
  );
  const coralIpa = pronunciationDrill?.practica_coral_ipa || "";
  const wordNotes =
    pronunciationDrill && pronunciationDrill.word_notes.length > 0
      ? pronunciationDrill.word_notes
      : [];
  const coralExplanation = pronunciationDrill?.coral_explanation || null;

  return (
    <SoundVideoProvider videos={soundVideos}>
      <StorySteps
        data={data}
        timestamps={loadWordTimestamps(story.slug)}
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
        classEndedAt={classEndedAt}
        flagging={flagging}
        savedAttempts={savedAttempts}
        lessonStepCurrent={lessonStepCurrent}
        lessonStepLocked={lessonStepLocked}
        answersRevealed={answersRevealed}
        songClassAnswers={songClassAnswers}
        movieTalkClassAnswers={movieTalkClassAnswers}
        practiceLockedHint={practiceLockedHint}
        practiceRecordingYoutubeUrl={practiceRecordingYoutubeUrl}
        welcomeSeen={Boolean(profile?.welcomeSeenAt)}
        classVocabCards={classVocabCards}
        startAtPractice={startAtPractice}
      />
    </SoundVideoProvider>
  );
}
