import {
  EXTRA_COHORT,
  MAIN_COHORT,
  normalizeClassroomCohort,
  type ClassroomCohort,
} from "@/lib/classroom-cohort";
import { enrollMatchingStudentsInCourse } from "@/lib/classroom-placement";
import {
  MONTHLY_TEMPLATE,
  TEMPLATE_LENGTH,
  shouldArchiveMonthKey,
} from "@/lib/monthly-template";
import {
  classClockKey,
  courseMonthKey,
  sessionDateFitsGeneratedMonth,
} from "@/lib/teacher-month";
import type { CourseLevel } from "@/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export const GENERATED_SESSION_MINUTES = 90;

export type GenerateOccurrence = {
  sessionDate: string;
  startIso: string;
};

export type GenerateMonthInput = {
  teacherId: string;
  name: string;
  level: CourseLevel;
  cohort: ClassroomCohort;
  theme: string | null;
  yearMonth: string;
  occurrences: GenerateOccurrence[];
};

export function normalizeGeneratedOccurrences(
  rows: GenerateOccurrence[]
): GenerateOccurrence[] | null {
  const sorted = [...rows].sort((a, b) =>
    a.sessionDate.localeCompare(b.sessionDate)
  );
  const seen = new Set<string>();
  for (const row of sorted) {
    if (seen.has(row.sessionDate)) return null;
    seen.add(row.sessionDate);
  }
  return sorted;
}

export type GenerateMonthResult =
  | { ok: true; courseId: string; archivedIds: string[] }
  | { ok: false; error: string };

const LEVELS: CourseLevel[] = ["pre-intermediate", "intermediate"];

export type PriorClockCourse = {
  cohort: string | null;
  clock: string;
  monthKey: string;
  archived: boolean;
};

/**
 * The new month keeps the room that met at this hour last month.
 * A brand-new hour still uses creation order: the first group is main.
 */
export function cohortForGeneratedMonth(input: {
  clock: string;
  requested: string | null | undefined;
  priors: PriorClockCourse[];
  yearMonth: string;
}): { ok: true; cohort: ClassroomCohort } | { ok: false; error: string } {
  const sameMonth = input.priors.filter(
    (row) => row.monthKey === input.yearMonth && !row.archived
  );
  if (input.clock && sameMonth.some((row) => row.clock === input.clock)) {
    return { ok: false, error: "Ya hay un grupo a esa hora este mes." };
  }
  const earlier = input.priors
    .filter((row) => row.clock === input.clock && row.monthKey < input.yearMonth)
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  if (input.clock && earlier[0]) {
    return { ok: true, cohort: normalizeClassroomCohort(earlier[0].cohort) };
  }
  return {
    ok: true,
    cohort: cohortForNewMonth(
      input.requested,
      sameMonth.map((row) => row.cohort)
    ),
  };
}

/**
 * A second group in a month that already has the usual one starts as the
 * other horario, so the existing roster is not copied in.
 */
export function cohortForNewMonth(
  requested: string | null | undefined,
  sameMonthCohorts: Array<string | null | undefined>
): ClassroomCohort {
  const want = normalizeClassroomCohort(requested);
  const taken = sameMonthCohorts.map((value) => normalizeClassroomCohort(value));
  if (want === EXTRA_COHORT) return EXTRA_COHORT;
  if (taken.includes(MAIN_COHORT)) return EXTRA_COHORT;
  return want === MAIN_COHORT ? MAIN_COHORT : want;
}

export function coursesToArchive(
  courses: Array<{ id: string; monthKey: string; cohort?: string | null }>,
  generatedMonth: string,
  newCourseId: string,
  cohort: string
): string[] {
  const target = normalizeClassroomCohort(cohort);
  return courses
    .filter(
      (course) =>
        course.id !== newCourseId &&
        normalizeClassroomCohort(course.cohort) === target &&
        shouldArchiveMonthKey(course.monthKey, generatedMonth)
    )
    .map((course) => course.id);
}

function emptyContentFks() {
  return {
    story_id: null,
    writing_prompt_id: null,
    exam_prompt_id: null,
    presentation_prompt_id: null,
    conversation_prompt_id: null,
  };
}

export async function generateMonth(
  supabase: SupabaseClient,
  input: GenerateMonthInput
): Promise<GenerateMonthResult> {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Ponle un nombre al curso." };
  if (name.length > 80) {
    return { ok: false, error: "El nombre se pasó de 80 letras." };
  }
  if (!LEVELS.includes(input.level)) {
    return { ok: false, error: "Elige Pre-intermedio o Intermedio." };
  }
  if (!/^\d{4}-\d{2}$/.test(input.yearMonth)) {
    return { ok: false, error: "Elige un mes." };
  }
  if (input.occurrences.length === 0) {
    return { ok: false, error: "Elige al menos un día de la semana." };
  }
  if (input.occurrences.length > TEMPLATE_LENGTH) {
    return { ok: false, error: "Máximo 8 clases por mes." };
  }

  const occurrences = normalizeGeneratedOccurrences(input.occurrences);
  if (!occurrences) {
    return { ok: false, error: "Dos clases no pueden caer el mismo día." };
  }

  for (const row of occurrences) {
    if (!sessionDateFitsGeneratedMonth(row.sessionDate, input.yearMonth)) {
      return { ok: false, error: "Las fechas tienen que ser de ese mes." };
    }
    const start = new Date(row.startIso);
    if (Number.isNaN(start.getTime())) {
      return { ok: false, error: "Pon la hora de las clases." };
    }
  }

  const monthKey = courseMonthKey(
    occurrences.map((row) => ({ sessionDate: row.sessionDate })),
    `${input.yearMonth}-01T00:00:00.000Z`
  );
  if (monthKey !== input.yearMonth) {
    return { ok: false, error: "Esas fechas no caben en ese mes." };
  }

  const theme = input.theme?.trim() || null;
  if (theme && theme.length > 80) {
    return { ok: false, error: "El tema se pasó de 80 letras." };
  }

  const { data: priorRows, error: priorError } = await supabase
    .from("courses")
    .select("id, created_at, archived, zoom_url, cohort")
    .eq("teacher_id", input.teacherId)
    .eq("level", input.level)
    .eq("format", "group")
    .order("created_at", { ascending: false });

  if (priorError) {
    console.error("generateMonth load prior courses failed:", priorError);
    return { ok: false, error: "No pude armar el mes. Inténtalo de nuevo." };
  }

  const prior =
    (priorRows as Array<{
      id: string;
      created_at: string;
      archived: boolean;
      zoom_url: string | null;
      cohort: string | null;
    }> | null) ?? [];
  const priorIds = prior.map((row) => row.id);
  const { data: priorSessions, error: priorSessionError } =
    priorIds.length > 0
      ? await supabase
          .from("course_sessions")
          .select("course_id, session_date, session_start_time")
          .in("course_id", priorIds)
      : { data: [], error: null };

  if (priorSessionError) {
    console.error("generateMonth load prior sessions failed:", priorSessionError);
    return { ok: false, error: "No pude armar el mes. Inténtalo de nuevo." };
  }

  const sessionsByCourse = new Map<
    string,
    Array<{ sessionDate: string; start: string }>
  >();
  for (const row of (priorSessions ?? []) as Array<{
    course_id: string;
    session_date: string;
    session_start_time: string;
  }>) {
    const list = sessionsByCourse.get(row.course_id) ?? [];
    list.push({ sessionDate: row.session_date, start: row.session_start_time });
    sessionsByCourse.set(row.course_id, list);
  }

  const clockPriors: PriorClockCourse[] = prior.map((course) => {
    const sessions = sessionsByCourse.get(course.id) ?? [];
    return {
      cohort: course.cohort,
      clock:
        sessions.map((session) => classClockKey(session.start)).find(Boolean) ??
        "",
      monthKey: courseMonthKey(sessions, course.created_at),
      archived: course.archived,
    };
  });
  const picked = cohortForGeneratedMonth({
    clock: classClockKey(occurrences[0]?.startIso ?? ""),
    requested: input.cohort,
    priors: clockPriors,
    yearMonth: input.yearMonth,
  });
  if (!picked.ok) return picked;
  const cohort = picked.cohort;
  const cohortPrior = prior.filter(
    (course) => normalizeClassroomCohort(course.cohort) === cohort
  );

  let zoomUrl: string | null = null;
  let latestStart = -1;
  let latestCreated = "";
  for (const course of cohortPrior) {
    const sessions = sessionsByCourse.get(course.id) ?? [];
    const maxStart = sessions.reduce((max, session) => {
      const t = new Date(session.start).getTime();
      return Number.isNaN(t) ? max : Math.max(max, t);
    }, -1);
    if (maxStart > latestStart) {
      latestStart = maxStart;
      zoomUrl = course.zoom_url;
    } else if (latestStart < 0 && course.created_at > latestCreated) {
      latestCreated = course.created_at;
      zoomUrl = course.zoom_url;
    }
  }

  const { data: created, error: createError } = await supabase
    .from("courses")
    .insert({
      name,
      level: input.level,
      cohort,
      teacher_id: input.teacherId,
      zoom_url: zoomUrl,
      theme,
    })
    .select("id")
    .single();

  if (createError || !created) {
    console.error("generateMonth create course failed:", createError);
    return { ok: false, error: "No pude crear el curso. Inténtalo de nuevo." };
  }

  const sessionRows = occurrences.map((row, index) => {
    const start = new Date(row.startIso);
    const end = new Date(
      start.getTime() + GENERATED_SESSION_MINUTES * 60 * 1000
    );
    return {
      course_id: created.id,
      session_type: MONTHLY_TEMPLATE[index] ?? "story",
      ...emptyContentFks(),
      session_date: row.sessionDate,
      session_start_time: start.toISOString(),
      session_end_time: end.toISOString(),
    };
  });

  const { error: sessionError } = await supabase
    .from("course_sessions")
    .insert(sessionRows);

  if (sessionError) {
    console.error("generateMonth insert sessions failed:", sessionError);
    await supabase
      .from("courses")
      .delete()
      .eq("id", created.id)
      .eq("teacher_id", input.teacherId);
    return { ok: false, error: "No pude crear las clases. Inténtalo de nuevo." };
  }

  await enrollMatchingStudentsInCourse({
    courseId: created.id,
    level: input.level,
    cohort,
  });

  const archiveCandidates = cohortPrior
    .filter((course) => !course.archived)
    .map((course) => ({
      id: course.id,
      cohort: course.cohort,
      monthKey: courseMonthKey(
        sessionsByCourse.get(course.id) ?? [],
        course.created_at
      ),
    }));
  const archivedIds = coursesToArchive(
    archiveCandidates,
    input.yearMonth,
    created.id,
    cohort
  );

  if (archivedIds.length > 0) {
    const { error: archiveError } = await supabase
      .from("courses")
      .update({ archived: true })
      .in("id", archivedIds)
      .eq("teacher_id", input.teacherId)
      .eq("archived", false);
    if (archiveError) {
      console.error("generateMonth archive failed:", archiveError);
    }
  }

  return { ok: true, courseId: created.id, archivedIds };
}
