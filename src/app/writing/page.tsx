import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { resolveWritingSessionAccess } from "@/lib/sessions";
import { sessionRecordingUrl } from "@/lib/session-phase";
import { getProfile } from "@/lib/auth-server";
import { documentTitle, writingSessionTitle } from "@/lib/page-title";
import { isTeacherView, lessonSessionNext, lessonViewToggle } from "@/lib/student-preview";
import {
  loadCourseLevel,
  readTeacherStudentPreview,
} from "@/lib/student-preview-server";
import StoryAccessMessage from "@/components/StoryAccessMessage";
import UnplacedAccessMessage from "@/components/UnplacedAccessMessage";
import WritingSession from "@/components/WritingSession";
import { loadClassVocabCards } from "@/lib/class-vocab";
import type { CourseLevel } from "@/types";
import type { DiffSegment, InlineNote } from "@/lib/writing";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}): Promise<Metadata> {
  const { session } = await searchParams;
  const title = await writingSessionTitle(session);
  return { title: documentTitle(title ?? "Escritura") };
}

type PromptRow = {
  id: string;
  title: string;
  prompt_text: string;
  writing_time_minutes: number;
  level: CourseLevel;
  structure_lesson: string | null;
  rubric_text: string | null;
  example_paragraph: string | null;
};

type SubmissionRow = {
  id: string;
  submission_text: string;
  status: "draft" | "submitted" | "corrected";
  word_count: number;
  wpm: number | null;
  started_at: string | null;
  submitted_at: string | null;
};

type CorrectionRow = {
  corrected_text: string;
  correction_diff: DiffSegment[];
  inline_notes: InlineNote[] | null;
  good_vocabulary: number[] | null;
};

export default async function WritingPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session: sessionToken } = await searchParams;
  const access = await resolveWritingSessionAccess(sessionToken);

  if (access.kind === "invalid") {
    return (
      <StoryAccessMessage
        title="Ese link no sirve"
        body="Pídele el link de clase al Profe Kyle. A veces se copia mal."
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

  if (access.kind !== "ok") {
    return (
      <StoryAccessMessage
        title="Ese link no sirve"
        body="Pídele el link de clase al Profe Kyle."
      />
    );
  }

  const promptId = access.session.writingPromptId;
  if (!promptId) {
    return (
      <StoryAccessMessage
        title="Esta clase no tiene pregunta"
        body="Avísale al Profe Kyle. Falta la pregunta de escritura."
      />
    );
  }

  const supabase = await createClient();
  const { data: prompt } = await supabase
    .from("writing_prompts")
    .select(
      "id, title, prompt_text, writing_time_minutes, level, structure_lesson, rubric_text, example_paragraph"
    )
    .eq("id", promptId)
    .maybeSingle();

  if (!prompt) {
    return (
      <StoryAccessMessage
        title="No encontré la pregunta"
        body="Avísale al Profe Kyle."
      />
    );
  }

  const promptRow = prompt as PromptRow;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user ? await getProfile(user.id) : null;
  const previewLevel = await readTeacherStudentPreview(profile?.role);
  const isTeacher = isTeacherView(profile?.role, previewLevel);
  const courseLevel =
    profile?.role === "teacher"
      ? await loadCourseLevel(supabase, access.session.courseId)
      : null;
  const viewToggle = lessonViewToggle({
    role: profile?.role,
    courseLevel,
    nextPath: lessonSessionNext("/writing", sessionToken),
  });
  const classVocabCardsP = loadClassVocabCards(supabase, {
    sessionId: access.session.id,
    userId: user && profile?.role !== "teacher" ? user.id : null,
  });

  let submission: SubmissionRow | null = null;
  let correction: CorrectionRow | null = null;

  if (user && access.saveResponses) {
    const { data: submissionRow } = await supabase
      .from("writing_submissions")
      .select(
        "id, submission_text, status, word_count, wpm, started_at, submitted_at"
      )
      .eq("course_session_id", access.session.id)
      .eq("user_id", user.id)
      .maybeSingle();
    submission = (submissionRow as SubmissionRow | null) ?? null;

    if (submission?.status === "corrected") {
      const { data: correctionRow } = await supabase
        .from("writing_corrections")
        .select(
          "corrected_text, correction_diff, inline_notes, good_vocabulary"
        )
        .eq("writing_submission_id", submission.id)
        .maybeSingle();
      correction = (correctionRow as CorrectionRow | null) ?? null;
    }
  }

  return (
    <WritingSession
      sessionId={access.session.id}
      prompt={{
        id: promptRow.id,
        title: promptRow.title,
        promptText: promptRow.prompt_text,
        writingTimeMinutes: promptRow.writing_time_minutes,
        level: promptRow.level,
        structureLesson: promptRow.structure_lesson,
        rubricText: promptRow.rubric_text,
        exampleParagraph: promptRow.example_paragraph,
      }}
      notes={access.session.notes}
      timerStartedAt={access.session.timerStartedAt}
      classEndedAt={access.session.classEndedAt}
      sessionStartTime={access.session.sessionStartTime}
      sessionEndTime={access.session.sessionEndTime}
      isTeacher={isTeacher}
      previewLevel={previewLevel}
      viewToggle={viewToggle}
      saveResponses={access.saveResponses}
      recordingYoutubeUrl={sessionRecordingUrl(access.session)}
      submission={
        submission
          ? {
              text: submission.submission_text,
              status: submission.status,
              wordCount: submission.word_count,
              wpm: submission.wpm,
              startedAt: submission.started_at,
            }
          : null
      }
      correction={
        correction
          ? {
              diff: correction.correction_diff ?? [],
              notes: correction.inline_notes,
              goodVocabulary: correction.good_vocabulary,
            }
          : null
      }
      lessonStepCurrent={access.session.lessonStepCurrent}
      lessonStepLocked={access.session.lessonStepLocked}
      classVocabCards={await classVocabCardsP}
    />
  );
}
