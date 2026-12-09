import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { promoteTeacherIfNeeded, getProfile } from "@/lib/auth-server";
import { safeNextPath } from "@/lib/auth";
import {
  isLessonPathSessionType,
  isSessionType,
  studentSessionPath,
  type SessionType,
} from "@/lib/activities";
import {
  classroomStudentCanAccessSession,
  isActiveClassroomSubscription,
  isWaitingForPlacement,
} from "@/lib/classroom-access";
import {
  cohortAllowsSessionEnroll,
  seedClassroomLevelIfEmpty,
} from "@/lib/classroom-placement";
import {
  isConversationPlan,
  isConversationRoundState,
} from "@/lib/conversation";
import { parseSongClassAnswers } from "@/lib/music";
import { parseMovieTalkClassAnswers } from "@/lib/movietalk";
import {
  parseExamClassAnswers,
  parseExamTimerMinutes,
  parseExamTimerMode,
} from "@/lib/exam";
import { readTeacherStudentPreview } from "@/lib/student-preview-server";
import type {
  ConversationPlan,
  ConversationRoundState,
  CourseLevel,
  CourseSession,
} from "@/types";
import {
  getSessionPhase,
  isWithinSessionWindow,
  type SessionPhase,
} from "@/lib/session-phase";

export { getSessionPhase, isWithinSessionWindow, type SessionPhase };

function sessionHref(input: {
  sessionType: SessionType;
  token: string;
  storySlug?: string | null;
}): string {
  return studentSessionPath(input) ?? "/dashboard";
}

function revalidateTeacherViews() {
  after(() => {
    revalidatePath("/teacher", "layout");
  });
}

function redirectIfConversation(session: CourseSession) {
  if (session.sessionType !== "conversation") return;
  redirect(
    sessionHref({
      sessionType: "conversation",
      token: session.sessionLinkToken,
    })
  );
}

type SessionRow = {
  id: string;
  course_id: string;
  session_type?: string | null;
  story_id: string | null;
  writing_prompt_id?: string | null;
  exam_prompt_id?: string | null;
  presentation_prompt_id?: string | null;
  presentation_step?: string | null;
  lesson_step_current?: string | null;
  lesson_step_locked?: boolean | null;
  conversation_prompt_id?: string | null;
  round_current?: number | null;
  round_state?: string | null;
  round_started_at?: string | null;
  conversation_plan?: string | null;
  recording_youtube_url?: string | null;
  session_date: string;
  session_start_time: string;
  session_end_time: string;
  class_ended_at?: string | null;
  answers_revealed: boolean;
  song_class_answers?: unknown;
  movie_talk_class_answers?: unknown;
  exam_class_answers?: unknown;
  exam_timer_mode?: string | null;
  exam_timer_minutes?: number | null;
  exam_score_published_at?: string | null;
  notes: string | null;
  session_link_token: string;
  timer_started_at?: string | null;
  video_playing?: boolean | null;
  video_seconds?: number | null;
  video_rate?: number | null;
  created_at: string;
};

export type SessionAccess =
  | { kind: "open" }
  | {
      kind: "ok";
      session: CourseSession;
      allowReveal: boolean;
      saveResponses: boolean;
    }
  | { kind: "invalid" }
  | { kind: "refused" }
  | { kind: "expired" }
  | { kind: "wrong-group" }
  | { kind: "unplaced" };

export function mapSession(row: SessionRow): CourseSession {
  const sessionType: SessionType = isSessionType(row.session_type)
    ? row.session_type
    : row.writing_prompt_id
      ? "writing"
      : row.exam_prompt_id
        ? "exam"
        : row.presentation_prompt_id
          ? "presentation"
          : row.conversation_prompt_id
            ? "conversation"
            : "story";

  const roundState: ConversationRoundState = isConversationRoundState(
    row.round_state
  )
    ? row.round_state
    : "idle";
  const conversationPlan: ConversationPlan = isConversationPlan(
    row.conversation_plan
  )
    ? row.conversation_plan
    : "standard";

  return {
    id: row.id,
    courseId: row.course_id,
    sessionType,
    storyId: row.story_id,
    writingPromptId: row.writing_prompt_id ?? null,
    examPromptId: row.exam_prompt_id ?? null,
    presentationPromptId: row.presentation_prompt_id ?? null,
    presentationStep: row.presentation_step ?? null,
    lessonStepCurrent: row.lesson_step_current ?? null,
    lessonStepLocked: row.lesson_step_locked ?? false,
    conversationPromptId: row.conversation_prompt_id ?? null,
    roundCurrent: row.round_current ?? 0,
    roundState,
    roundStartedAt: row.round_started_at ?? null,
    conversationPlan,
    recordingYoutubeUrl: row.recording_youtube_url ?? null,
    sessionDate: row.session_date,
    sessionStartTime: row.session_start_time,
    sessionEndTime: row.session_end_time,
    classEndedAt: row.class_ended_at ?? null,
    answersRevealed: row.answers_revealed,
    songClassAnswers: parseSongClassAnswers(row.song_class_answers),
    movieTalkClassAnswers: parseMovieTalkClassAnswers(
      row.movie_talk_class_answers
    ),
    examClassAnswers: parseExamClassAnswers(row.exam_class_answers),
    examTimerMode: parseExamTimerMode(row.exam_timer_mode),
    examTimerMinutes: parseExamTimerMinutes(row.exam_timer_minutes),
    examScorePublishedAt: row.exam_score_published_at ?? null,
    notes: row.notes,
    sessionLinkToken: row.session_link_token,
    timerStartedAt: row.timer_started_at ?? null,
    videoPlaying: row.video_playing ?? false,
    videoSeconds: row.video_seconds ?? 0,
    videoRate: row.video_rate ?? 1,
    createdAt: row.created_at,
  };
}

export function areAnswersUnlocked(
  session: Pick<
    CourseSession,
    "answersRevealed" | "sessionStartTime" | "sessionEndTime"
  > & {
    classEndedAt?: string | null;
  },
  now = new Date()
): boolean {
  return session.answersRevealed || getSessionPhase(session, now) === "after";
}

async function persistAnswersRevealedIfEnded(
  session: CourseSession
): Promise<void> {
  if (
    !isLessonPathSessionType(session.sessionType) &&
    session.sessionType !== "presentation"
  )
    return;
  if (session.answersRevealed) return;
  if (!areAnswersUnlocked(session)) return;

  const admin = createAdminClient();
  const { error } = await admin
    .from("course_sessions")
    .update({ answers_revealed: true })
    .eq("id", session.id)
    .eq("answers_revealed", false);

  if (error) {
    console.error("persistAnswersRevealedIfEnded failed:", error);
  }
}

export type LinkClickAttendancePatch =
  | { kind: "insert"; attended: boolean }
  | {
      kind: "update";
      attended: boolean;
      firstOpenedAt: string | null;
    }
  | { kind: "none" };

export function linkClickAttendancePatch(input: {
  existing: { attended: boolean; firstOpenedAt: string | null } | null;
  inWindow: boolean;
  nowIso: string;
}): LinkClickAttendancePatch {
  if (!input.existing) {
    return { kind: "insert", attended: input.inWindow };
  }
  if (!input.inWindow) return { kind: "none" };

  const attended = input.existing.attended || true;
  const firstOpenedAt = input.existing.firstOpenedAt ?? input.nowIso;
  const attendedChanged = attended !== input.existing.attended;
  const openedChanged = firstOpenedAt !== input.existing.firstOpenedAt;
  if (!attendedChanged && !openedChanged) return { kind: "none" };
  return { kind: "update", attended, firstOpenedAt };
}

async function recordSessionAttendance(
  session: CourseSession,
  studentId: string
): Promise<void> {
  const supabase = await createClient();
  const inWindow = isWithinSessionWindow(session);
  const nowIso = new Date().toISOString();

  const { data: existing } = await supabase
    .from("session_attendance")
    .select("id, attended, first_opened_at")
    .eq("course_session_id", session.id)
    .eq("student_id", studentId)
    .maybeSingle();

  const patch = linkClickAttendancePatch({
    existing: existing
      ? {
          attended: existing.attended === true,
          firstOpenedAt: existing.first_opened_at ?? null,
        }
      : null,
    inWindow,
    nowIso,
  });

  if (patch.kind === "insert") {
    const { error } = await supabase.from("session_attendance").insert({
      course_session_id: session.id,
      student_id: studentId,
      attended: patch.attended,
    });

    if (error && error.code !== "23505") {
      console.error("recordSessionAttendance insert failed:", error);
      return;
    }

    if (error?.code === "23505" && inWindow) {
      const { error: updateError } = await supabase
        .from("session_attendance")
        .update({ attended: true, first_opened_at: nowIso })
        .eq("course_session_id", session.id)
        .eq("student_id", studentId)
        .is("first_opened_at", null);
      if (updateError) {
        const { error: attendedError } = await supabase
          .from("session_attendance")
          .update({ attended: true })
          .eq("course_session_id", session.id)
          .eq("student_id", studentId)
          .eq("attended", false);
        if (attendedError) {
          console.error("recordSessionAttendance update failed:", attendedError);
          return;
        }
      }
    }

    revalidateTeacherViews();
    return;
  }

  if (patch.kind === "none" || !existing) return;

  const { error } = await supabase
    .from("session_attendance")
    .update({
      attended: patch.attended,
      first_opened_at: patch.firstOpenedAt,
    })
    .eq("id", existing.id);

  if (error) {
    console.error("recordSessionAttendance update failed:", error);
    return;
  }
  revalidateTeacherViews();
}

async function getSessionByToken(token: string): Promise<CourseSession | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_session_by_token", {
    p_token: token,
  });

  if (error || !data) return null;
  const row = (Array.isArray(data) ? data[0] : data) as SessionRow | undefined;
  if (!row) return null;
  return mapSession(row);
}

async function getStorySlug(storyId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("stories")
    .select("slug")
    .eq("id", storyId)
    .maybeSingle();
  return data?.slug ?? null;
}

async function enrollClassroomStudent(
  courseId: string,
  studentId: string,
  displayName: string
): Promise<"ok" | "wrong-group"> {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("course_enrollments")
    .select("id")
    .eq("course_id", courseId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (existing) return "ok";

  // Students can only SELECT courses they are already enrolled in. A first
  // class-link open has no enrollment yet, so this lookup must bypass RLS.
  const { data: course } = await admin
    .from("courses")
    .select("level, cohort")
    .eq("id", courseId)
    .maybeSingle();

  if (!course) return "wrong-group";

  const courseLevel = course.level as CourseLevel;
  const { data: profile } = await admin
    .from("profiles")
    .select("classroom_level, classroom_cohort")
    .eq("id", studentId)
    .maybeSingle();

  if (
    !cohortAllowsSessionEnroll(
      profile?.classroom_cohort,
      course.cohort as string | null
    )
  ) {
    return "wrong-group";
  }

  const home = profile?.classroom_level;
  if (
    (home === "pre-intermediate" || home === "intermediate") &&
    home !== courseLevel
  ) {
    return "wrong-group";
  }

  if (!home) {
    await seedClassroomLevelIfEmpty(studentId, courseLevel);
  }

  const { error } = await admin.from("course_enrollments").insert({
    course_id: courseId,
    student_id: studentId,
    display_name: displayName,
  });

  if (error && error.code !== "23505") {
    console.error("enrollClassroomStudent failed:", error);
  }
  return "ok";
}

export async function loadSessionAccess(
  sessionToken: string | undefined,
  loginNext?: string
): Promise<SessionAccess> {
  if (!sessionToken) return { kind: "open" };

  const token = sessionToken.trim();
  if (!token) return { kind: "open" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const next = safeNextPath(loginNext ?? `/writing?session=${token}`);
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  await promoteTeacherIfNeeded(user.id, user.email);
  const session = await getSessionByToken(token);
  if (!session) return { kind: "invalid" };

  const profile = await getProfile(user.id);
  if (profile?.role === "teacher") {
    const previewLevel = await readTeacherStudentPreview(profile.role);
    if (previewLevel) {
      return {
        kind: "ok",
        session,
        allowReveal: areAnswersUnlocked(session),
        saveResponses: false,
      };
    }
    await persistAnswersRevealedIfEnded(session);
    return { kind: "ok", session, allowReveal: true, saveResponses: false };
  }

  if (profile?.role === "student-classroom") {
    const allowed = await classroomStudentCanAccessSession(profile, session);
    if (!allowed) return { kind: "expired" };
    if (isWaitingForPlacement(profile)) return { kind: "unplaced" };

    const displayName =
      typeof user.user_metadata?.display_name === "string"
        ? user.user_metadata.display_name.trim()
        : "";
    if (isActiveClassroomSubscription(profile.subscriptionStatus)) {
      const enrolled = await enrollClassroomStudent(
        session.courseId,
        user.id,
        displayName
      );
      if (enrolled === "wrong-group") return { kind: "wrong-group" };
    }
    await recordSessionAttendance(session, user.id);
    await persistAnswersRevealedIfEnded(session);
    return {
      kind: "ok",
      session,
      allowReveal: areAnswersUnlocked(session),
      saveResponses: true,
    };
  }

  return { kind: "refused" };
}

export async function resolveSessionAccess(
  slug: string,
  sessionToken: string | undefined
): Promise<SessionAccess> {
  const loginNext = sessionToken
    ? sessionHref({
        sessionType: "story",
        token: sessionToken,
        storySlug: slug,
      })
    : undefined;
  const access = await loadSessionAccess(sessionToken, loginNext);
  if (access.kind !== "ok") return access;

  if (access.session.sessionType === "writing") {
    redirect(
      sessionHref({
        sessionType: "writing",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "exam") {
    redirect(
      sessionHref({
        sessionType: "exam",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "presentation") {
    redirect(
      sessionHref({
        sessionType: "presentation",
        token: access.session.sessionLinkToken,
      })
    );
  }

  redirectIfConversation(access.session);

  if (!access.session.storyId) return { kind: "invalid" };

  const storySlug = await getStorySlug(access.session.storyId);
  if (!storySlug) return { kind: "invalid" };

  if (storySlug !== slug) {
    redirect(
      sessionHref({
        sessionType: access.session.sessionType,
        token: access.session.sessionLinkToken,
        storySlug,
      })
    );
  }

  return access;
}

export async function resolveWritingSessionAccess(
  sessionToken: string | undefined
): Promise<SessionAccess> {
  if (!sessionToken?.trim()) return { kind: "invalid" };

  const loginNext = `/writing?session=${sessionToken.trim()}`;
  const access = await loadSessionAccess(sessionToken, loginNext);
  if (access.kind !== "ok") return access;

  if (
    isLessonPathSessionType(access.session.sessionType)
  ) {
    const storySlug = access.session.storyId
      ? await getStorySlug(access.session.storyId)
      : null;
    if (!storySlug) return { kind: "invalid" };
    redirect(
      sessionHref({
        sessionType: access.session.sessionType,
        token: access.session.sessionLinkToken,
        storySlug,
      })
    );
  }

  if (access.session.sessionType === "exam") {
    redirect(
      sessionHref({
        sessionType: "exam",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "presentation") {
    redirect(
      sessionHref({
        sessionType: "presentation",
        token: access.session.sessionLinkToken,
      })
    );
  }

  redirectIfConversation(access.session);

  return access;
}

export async function resolveExamSessionAccess(
  sessionToken: string | undefined
): Promise<SessionAccess> {
  if (!sessionToken?.trim()) return { kind: "invalid" };

  const loginNext = `/exam?session=${sessionToken.trim()}`;
  const access = await loadSessionAccess(sessionToken, loginNext);
  if (access.kind !== "ok") return access;

  if (access.session.sessionType === "writing") {
    redirect(
      sessionHref({
        sessionType: "writing",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (
    isLessonPathSessionType(access.session.sessionType)
  ) {
    const storySlug = access.session.storyId
      ? await getStorySlug(access.session.storyId)
      : null;
    if (!storySlug) return { kind: "invalid" };
    redirect(
      sessionHref({
        sessionType: access.session.sessionType,
        token: access.session.sessionLinkToken,
        storySlug,
      })
    );
  }

  if (access.session.sessionType === "presentation") {
    redirect(
      sessionHref({
        sessionType: "presentation",
        token: access.session.sessionLinkToken,
      })
    );
  }

  redirectIfConversation(access.session);

  return access;
}

export async function resolvePresentationSessionAccess(
  sessionToken: string | undefined
): Promise<SessionAccess> {
  if (!sessionToken?.trim()) return { kind: "invalid" };

  const loginNext = `/presentation?session=${sessionToken.trim()}`;
  const access = await loadSessionAccess(sessionToken, loginNext);
  if (access.kind !== "ok") return access;

  if (access.session.sessionType === "writing") {
    redirect(
      sessionHref({
        sessionType: "writing",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "exam") {
    redirect(
      sessionHref({
        sessionType: "exam",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (
    isLessonPathSessionType(access.session.sessionType)
  ) {
    const storySlug = access.session.storyId
      ? await getStorySlug(access.session.storyId)
      : null;
    if (!storySlug) return { kind: "invalid" };
    redirect(
      sessionHref({
        sessionType: access.session.sessionType,
        token: access.session.sessionLinkToken,
        storySlug,
      })
    );
  }

  redirectIfConversation(access.session);

  return access;
}

export async function resolveConversationSessionAccess(
  sessionToken: string | undefined
): Promise<SessionAccess> {
  if (!sessionToken?.trim()) return { kind: "invalid" };

  const loginNext = `/conversation?session=${sessionToken.trim()}`;
  const access = await loadSessionAccess(sessionToken, loginNext);
  if (access.kind !== "ok") return access;

  if (access.session.sessionType === "writing") {
    redirect(
      sessionHref({
        sessionType: "writing",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "exam") {
    redirect(
      sessionHref({
        sessionType: "exam",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (access.session.sessionType === "presentation") {
    redirect(
      sessionHref({
        sessionType: "presentation",
        token: access.session.sessionLinkToken,
      })
    );
  }

  if (
    isLessonPathSessionType(access.session.sessionType)
  ) {
    const storySlug = access.session.storyId
      ? await getStorySlug(access.session.storyId)
      : null;
    if (!storySlug) return { kind: "invalid" };
    redirect(
      sessionHref({
        sessionType: access.session.sessionType,
        token: access.session.sessionLinkToken,
        storySlug,
      })
    );
  }

  return access;
}
