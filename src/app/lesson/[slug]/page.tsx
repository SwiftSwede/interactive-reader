import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getStoryBySlug, getStoryPublicMeta } from "@/lib/stories";
import {
  resolveSessionAccess,
  isWithinSessionWindow,
} from "@/lib/sessions";
import { sessionRecordingUrl } from "@/lib/session-phase";
import { loadClassVocabCards } from "@/lib/class-vocab";
import { loadOwnComprehensionResponses } from "@/lib/comprehension";
import { loadOwnPersonalResponses } from "@/lib/personal-responses";
import { getProfile } from "@/lib/auth-server";
import { documentTitle, storyTitleBySlug } from "@/lib/page-title";
import { isTeacherView, lessonSessionNext, lessonViewToggle } from "@/lib/student-preview";
import {
  loadCourseLevel,
  readTeacherStudentPreview,
} from "@/lib/student-preview-server";
import StoryReader from "@/components/StoryReader";
import StoryAccessMessage from "@/components/StoryAccessMessage";
import UnplacedAccessMessage from "@/components/UnplacedAccessMessage";
import {
  loadOwnWordFlagRequests,
  loadSessionWordFlagRequests,
  loadWordFlags,
} from "@/lib/word-flags";
import { loadOwnSongLyricAttempts } from "@/lib/services/songAttempts";
import { loadActiveLookupWordIds } from "@/lib/word-lookups";
import { loadSelfPacedLessonGate } from "@/lib/library-access";
import type { WordFlagging } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const title = await storyTitleBySlug(slug);
  return { title: documentTitle(title ?? "Lección") };
}

export default async function LessonSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ session?: string; step?: string }>;
}) {
  const { slug } = await params;
  const { session, step } = await searchParams;
  const access = await resolveSessionAccess(slug, session);

  if (access.kind === "invalid") {
    return (
      <StoryAccessMessage
        title="Ese link no sirve"
        body="Pídele el link de clase al Profe Kyle. A veces se copia mal, o ya no es de esta lección."
      />
    );
  }

  if (access.kind === "refused") {
    return (
      <StoryAccessMessage
        title="Este link es para el grupo"
        body="Si pagaste el curso, pídele al Profe Kyle que te invite con tu email. Después el mismo link te deja entrar."
      />
    );
  }

  if (access.kind === "expired") {
    return (
      <StoryAccessMessage
        title="Esta clase es nueva"
        body="Tu suscripción ya no está activa, así que las clases nuevas no se abren. Las que tomaste cuando pagabas siguen ahí. Si crees que es un error, escríbeme."
      />
    );
  }

  if (access.kind === "wrong-group") {
    return (
      <StoryAccessMessage
        title="Este link es del otro grupo"
        body="Pídele el link de tu clase al Profe Kyle. Este es del otro horario."
      />
    );
  }

  if (access.kind === "unplaced") {
    return <UnplacedAccessMessage />;
  }

  const supabase = await createClient();
  const {
    data: { user: earlyUser },
  } = await supabase.auth.getUser();

  if (!earlyUser && access.kind === "open") {
    const meta = await getStoryPublicMeta(slug);
    if (!meta) {
      return (
        <StoryAccessMessage
          title="No encontré esa lección"
          body="Revisa el link o pídeselo otra vez al Profe Kyle."
        />
      );
    }
    if (!meta.isFree) {
      return (
        <StoryAccessMessage
          title="Esta lección es de clase"
          body="Entra con el email que usas en Zoom, o pídele el link de clase al Profe Kyle."
        />
      );
    }
  }

  const data = await getStoryBySlug(supabase, slug);

  if (!data) {
    return (
      <StoryAccessMessage
        title="No encontré esa lección"
        body="Revisa el link o pídeselo otra vez al Profe Kyle."
      />
    );
  }

  if (data.story.kind === "video_summary" && access.kind === "open") {
    return (
      <StoryAccessMessage
        title="Esta lección es para clase"
        body="Pídele el link de Zoom al Profe Kyle. Esta no se abre sola."
      />
    );
  }

  const allowReveal = access.kind === "open" || access.allowReveal;
  const unlockAt =
    access.kind === "ok" && !access.allowReveal
      ? access.session.sessionEndTime
      : undefined;
  const kind = data.story.kind ?? "story";
  const isVideo = kind === "video_summary";
  const isSong = kind === "song";
  const isMovieTalk = kind === "movie_talk";
  const classroomPaced = isVideo || isSong || isMovieTalk;

  const user = earlyUser;
  const profile = user ? await getProfile(user.id) : null;
  const previewLevel = await readTeacherStudentPreview(profile?.role);
  const isTeacher = isTeacherView(profile?.role, previewLevel);

  if (
    access.kind !== "ok" &&
    user &&
    profile?.role !== "teacher" &&
    !data.story.is_free
  ) {
    let gate: "skip" | "allow" | "denied" | "locked" = "skip";
    try {
      gate = await loadSelfPacedLessonGate({
        userId: user.id,
        storyId: data.story.id,
        isTeacher: false,
        sessionOk: false,
      });
    } catch (error) {
      console.error(
        "self-paced lesson gate:",
        error instanceof Error ? error.message : error
      );
    }
    if (gate === "denied") {
      return (
        <StoryAccessMessage
          title="Esta lección es de un curso"
          body="Esta lección es de un curso que todavía no tienes."
        />
      );
    }
    if (gate === "locked") {
      return (
        <StoryAccessMessage
          title="Completa la lección anterior"
          body="Termina la lección de antes y esta se abre."
        />
      );
    }
  }
  const previewActive = previewLevel != null;
  const trackLookups = profile != null && profile.role !== "teacher";
  const saveResponses = !user
    ? false
    : previewActive
      ? false
      : access.kind === "ok"
        ? access.saveResponses
        : true;
  const courseLevel =
    profile?.role === "teacher" && access.kind === "ok"
      ? await loadCourseLevel(supabase, access.session.courseId)
      : null;
  const viewToggle = lessonViewToggle({
    role: profile?.role,
    courseLevel,
    nextPath: lessonSessionNext(`/lesson/${slug}`, session),
  });

  const isTextLesson = kind === "story" || kind === "dialogue";
  const teacherTextSession = isTeacher && isTextLesson;
  const sessionBound =
    saveResponses || classroomPaced || previewActive || teacherTextSession;
  const sessionId =
    access.kind === "ok" && sessionBound ? access.session.id : undefined;
  const flagSessionId = access.kind === "ok" ? access.session.id : null;

  let readerMode: "classroom-live" | "classroom-review" | "open" = "open";
  if (access.kind === "ok" && sessionBound) {
    readerMode = isWithinSessionWindow(access.session)
      ? "classroom-live"
      : "classroom-review";
  }

  const skipFlags = isVideo || kind === "audio_course";
  const classroomTextKind =
    kind === "story" || kind === "dialogue" || kind === "movie_talk";
  const loadStudentFlags =
    !skipFlags &&
    !isTeacher &&
    classroomTextKind &&
    (readerMode === "classroom-live" || readerMode === "classroom-review");
  const [
    savedResponses,
    savedPersonalResponses,
    flags,
    teacherRequests,
    ownRequests,
    savedAttempts,
    lookedUpWordIds,
    classVocabCards,
  ] = await Promise.all([
    !isVideo && saveResponses
      ? loadOwnComprehensionResponses(
          data.comprehensionQuestions.map((question) => question.id),
          sessionId
        )
      : Promise.resolve(undefined),
    !isVideo && saveResponses
      ? loadOwnPersonalResponses(
          data.personalQuestions.map((question) => question.id)
        )
      : Promise.resolve(undefined),
    !skipFlags && (isTeacher || loadStudentFlags)
      ? loadWordFlags(supabase, data.story.id)
      : Promise.resolve([]),
    !skipFlags && isTeacher && flagSessionId
      ? loadSessionWordFlagRequests(supabase, flagSessionId)
      : Promise.resolve([]),
    !skipFlags &&
      kind !== "song" &&
      saveResponses &&
      user &&
      flagSessionId &&
      readerMode === "classroom-live"
      ? loadOwnWordFlagRequests(supabase, flagSessionId, user.id)
      : Promise.resolve([]),
    isSong &&
      readerMode === "classroom-live" &&
      user &&
      sessionId &&
      saveResponses
      ? loadOwnSongLyricAttempts(supabase, sessionId, user.id)
      : Promise.resolve([]),
    trackLookups && user
      ? loadActiveLookupWordIds(supabase, user.id, data.story.id)
      : Promise.resolve([] as string[]),
    sessionId
      ? loadClassVocabCards(supabase, {
          sessionId,
          userId: user && profile?.role !== "teacher" ? user.id : null,
        })
      : Promise.resolve([]),
  ]);

  const flagging: WordFlagging | undefined = skipFlags
    ? undefined
    : {
        enabled: isTeacher && kind !== "song",
        flags,
        requests: isTeacher ? teacherRequests : ownRequests,
        isTeacher,
        sessionId: flagSessionId,
        storyId: data.story.id,
        readerMode,
        saveResponses,
      };

  return (
    <StoryReader
      data={data}
      allowReveal={allowReveal}
      unlockAt={unlockAt}
      sessionId={sessionId}
      savedResponses={savedResponses}
      savedPersonalResponses={savedPersonalResponses}
      trackLookups={trackLookups}
      lookedUpWordIds={lookedUpWordIds}
      freePreviewNotice={!user && data.story.is_free}
      readerMode={readerMode}
      isTeacher={isTeacher}
      previewLevel={previewLevel}
      viewToggle={viewToggle}
      saveResponses={saveResponses}
      flagging={flagging}
      sessionStartTime={
        access.kind === "ok" ? access.session.sessionStartTime : null
      }
      sessionEndTime={
        access.kind === "ok" ? access.session.sessionEndTime : null
      }
      timerStartedAt={
        access.kind === "ok" ? access.session.timerStartedAt : null
      }
      classEndedAt={
        access.kind === "ok" ? access.session.classEndedAt : null
      }
      courseId={access.kind === "ok" ? access.session.courseId : null}
      answersRevealed={
        access.kind === "ok" ? access.session.answersRevealed : false
      }
      recordingYoutubeUrl={
        access.kind === "ok" ? sessionRecordingUrl(access.session) : null
      }
      savedAttempts={savedAttempts}
      lessonStepCurrent={
        access.kind === "ok" ? access.session.lessonStepCurrent : null
      }
      lessonStepLocked={
        access.kind === "ok" ? access.session.lessonStepLocked : false
      }
      songClassAnswers={
        access.kind === "ok" ? access.session.songClassAnswers : {}
      }
      movieTalkClassAnswers={
        access.kind === "ok" ? access.session.movieTalkClassAnswers : {}
      }
      classVocabCards={classVocabCards}
      startAtPractice={step === "practice"}
    />
  );
}
