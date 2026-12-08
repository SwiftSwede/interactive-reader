import type { CourseLevel, ExamTask2Type } from "@/types";

export type SessionType =
  | "story"
  | "writing"
  | "exam"
  | "video_summary"
  | "presentation"
  | "conversation"
  | "pronunciation"
  | "dialogue"
  | "movie_talk"
  | "song"
  | "flex";

export function isSessionType(
  value: string | null | undefined
): value is SessionType {
  return (
    value === "story" ||
    value === "writing" ||
    value === "exam" ||
    value === "video_summary" ||
    value === "presentation" ||
    value === "conversation" ||
    value === "pronunciation" ||
    value === "dialogue" ||
    value === "movie_talk" ||
    value === "song" ||
    value === "flex"
  );
}

export function isLiveOnlySessionType(type: SessionType): boolean {
  return type === "pronunciation" || type === "flex";
}

/** Story-row catalog types that reuse /lesson/[slug] (not video_summary). */
export function isStoryBackedSessionType(type: SessionType): boolean {
  return (
    type === "story" ||
    type === "dialogue" ||
    type === "movie_talk" ||
    type === "song"
  );
}

/** Session types whose student URL is /lesson/[slug]. */
export function isLessonPathSessionType(type: SessionType): boolean {
  return isStoryBackedSessionType(type) || type === "video_summary";
}

const LESSON_FILTER_ORDER: SessionType[] = [
  "story",
  "pronunciation",
  "presentation",
  "video_summary",
  "movie_talk",
  "flex",
  "conversation",
  "dialogue",
  "song",
  "writing",
  "exam",
];

/** Chip label. Historias and Exámenes stay plural; the rest match the row label. */
export function lessonFilterLabel(type: SessionType): string {
  if (type === "story") return "Historias";
  if (type === "exam") return "Exámenes";
  return sessionTypeLabel(type);
}

export function withPracticeStep(href: string): string {
  const join = href.includes("?") ? "&" : "?";
  return `${href}${join}step=practice`;
}

/**
 * Pronunciación has no lesson page. That chip shows the story cards, and
 * each link opens the first practice step. If a month has no story, the
 * live-only row stays.
 */
export function lessonsForFilter<
  T extends { sessionType: SessionType; href: string | null },
>(lessons: T[], filter: "todos" | SessionType): T[] {
  if (filter === "todos") return lessons;
  if (filter !== "pronunciation") {
    return lessons.filter((lesson) => lesson.sessionType === filter);
  }
  const stories = lessons.filter(
    (lesson) => lesson.sessionType === "story" && lesson.href
  );
  if (stories.length === 0) {
    return lessons.filter((lesson) => lesson.sessionType === "pronunciation");
  }
  return stories.map((lesson) => ({
    ...lesson,
    href: withPracticeStep(lesson.href as string),
  }));
}

/** Todos, plus one chip for each type actually in this student's list. */
export function lessonFilterChips(
  types: Iterable<SessionType>
): { id: "todos" | SessionType; label: string }[] {
  const present = new Set(types);
  return [
    { id: "todos", label: "Todos" },
    ...LESSON_FILTER_ORDER.filter((type) => present.has(type)).map((id) => ({
      id,
      label: lessonFilterLabel(id),
    })),
  ];
}

export function sessionTypeLabel(type: SessionType): string {
  if (type === "writing") return "Escritura";
  if (type === "exam") return "Examen";
  if (type === "video_summary") return "Traducción";
  if (type === "presentation") return "Presentación";
  if (type === "conversation") return "Conversación";
  if (type === "pronunciation") return "Pronunciación";
  if (type === "dialogue") return "Diálogo";
  if (type === "movie_talk") return "Movie Talk";
  if (type === "song") return "Música";
  if (type === "flex") return "Por elegir";
  return "Historia";
}

export function defaultWritingMinutes(level: CourseLevel): 10 | 20 {
  return level === "pre-intermediate" ? 10 : 20;
}

export function defaultExamTask2Type(level: CourseLevel): ExamTask2Type {
  return level === "intermediate"
    ? "paragraph_restructuring"
    : "sentence_correction";
}

/** Public lesson URL. Slug comes from the `stories` table, not a lessons table. */
export function lessonPath(slug: string, sessionToken?: string): string {
  const base = `/lesson/${encodeURIComponent(slug)}`;
  if (!sessionToken) return base;
  return `${base}?session=${encodeURIComponent(sessionToken)}`;
}

export function studentSessionPath(input: {
  sessionType: SessionType;
  token: string;
  storySlug?: string | null;
}): string | null {
  if (isLiveOnlySessionType(input.sessionType)) return null;
  if (input.sessionType === "writing") {
    return `/writing?session=${encodeURIComponent(input.token)}`;
  }
  if (input.sessionType === "exam") {
    return `/exam?session=${encodeURIComponent(input.token)}`;
  }
  if (input.sessionType === "presentation") {
    return `/presentation?session=${encodeURIComponent(input.token)}`;
  }
  if (input.sessionType === "conversation") {
    return `/conversation?session=${encodeURIComponent(input.token)}`;
  }
  if (!input.storySlug) return null;
  return lessonPath(input.storySlug, input.token);
}

export function teacherJoinAppHref(input: {
  sessionType: SessionType;
  token: string;
  courseId: string;
  sessionId: string;
  conversationPromptId?: string | null;
}): string | null {
  if (isLiveOnlySessionType(input.sessionType)) return null;
  if (input.sessionType === "conversation") {
    if (!input.conversationPromptId) {
      return `/teacher/classes/${input.courseId}/sessions/${input.sessionId}`;
    }
    return `/conversation?session=${encodeURIComponent(input.token)}`;
  }
  return `/teacher/classes/${input.courseId}/sessions/${input.sessionId}`;
}
