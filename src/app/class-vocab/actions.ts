"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getProfile, requireTeacher } from "@/lib/auth-server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AppError } from "@/lib/errors";
import {
  copyClassCardToCollection,
  blankWord,
  draftFromWord,
  examFillDrafts,
  examTranslationDrafts,
  hideClassItem,
  insertClassDraft,
  insertClassDrafts,
  materializeImportRow,
  parseImportPayload,
  presentationDraft,
  sentenceAround,
  type ClassVocabDraft,
  type ImportRow,
} from "@/lib/class-vocab";
import {
  EXAM_PROMPT_SELECT,
  mapExamPromptRow,
  type ExamPromptRow,
} from "@/lib/exam";
import { parsePresentationSegments } from "@/lib/presentation";

const Uuid = z.string().uuid();

function fail(error: unknown, fallback: string): { ok: false; error: string } {
  if (error instanceof AppError && error.statusCode < 500) {
    return { ok: false, error: error.message };
  }
  console.error("class vocab failed:", error instanceof Error ? error.message : error);
  return { ok: false, error: fallback };
}

async function teacherSession(sessionId: string): Promise<
  | { ok: true }
  | { ok: false; error: string }
> {
  const parsed = Uuid.safeParse(sessionId);
  if (!parsed.success) return { ok: false, error: "No encontré esa clase." };
  const teacher = await requireTeacher("/teacher");
  const supabase = await createClient();
  const { data: session, error } = await supabase
    .from("course_sessions")
    .select("id, courses!inner(teacher_id)")
    .eq("id", parsed.data)
    .maybeSingle();
  if (error || !session) return { ok: false, error: "No encontré esa clase." };
  const course = session.courses as { teacher_id: string } | { teacher_id: string }[];
  const teacherId = Array.isArray(course) ? course[0]?.teacher_id : course.teacher_id;
  if (teacherId !== teacher.id) return { ok: false, error: "Esa clase no es tuya." };
  return { ok: true };
}

function refresh() {
  revalidatePath("/lesson", "layout");
  revalidatePath("/exam");
  revalidatePath("/presentation");
  revalidatePath("/tools/practica");
  revalidatePath("/dashboard");
}

export async function addClassVocabFromWord(input: {
  sessionId: string;
  storyId: string;
  wordId: string;
}): Promise<{ ok: true; status: "added" | "exists" | "hidden" } | { ok: false; error: string }> {
  const sessionId = Uuid.safeParse(input.sessionId);
  const storyId = Uuid.safeParse(input.storyId);
  const wordId = Uuid.safeParse(input.wordId);
  if (!sessionId.success || !storyId.success || !wordId.success) {
    return { ok: false, error: "No pude guardar el vocabulario." };
  }
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  try {
    const supabase = await createClient();
    const draft = await draftFromWord({
      client: supabase,
      wordId: wordId.data,
      storyId: storyId.data,
    });
    const status = await insertClassDraft(createAdminClient(), {
      sessionId: sessionId.data,
      draft,
    });
    refresh();
    return { ok: true, status };
  } catch (error) {
    return fail(error, "No pude guardar el vocabulario.");
  }
}

export async function addClassVocabFromSelection(input: {
  sessionId: string;
  paragraph: string;
  word: string;
  spanish: string;
}): Promise<{ ok: true; status: "added" | "exists" | "hidden" } | { ok: false; error: string }> {
  const sessionId = Uuid.safeParse(input.sessionId);
  if (!sessionId.success) return { ok: false, error: "No encontré esa clase." };
  const word = input.word.replace(/\s+/g, " ").trim().slice(0, 80);
  const spanish = input.spanish.replace(/\s+/g, " ").trim().slice(0, 120);
  const sentence = sentenceAround(input.paragraph, word);
  if (!word || !spanish || !sentence) {
    return { ok: false, error: "Selecciona la palabra y su equivalente en español." };
  }
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  const blank = sentence ? blankWord(sentence, word) : null;
  if (!sentence || !blank) {
    return { ok: false, error: "No encontré esa palabra en la frase." };
  }
  const draft: ClassVocabDraft = {
    surface: blank.answer,
    spanish,
    sentence,
    format: "cloze",
    content: { text: blank.clozeText, answer: blank.answer },
  };
  try {
    const status = await insertClassDraft(createAdminClient(), {
      sessionId: sessionId.data,
      draft,
    });
    refresh();
    return { ok: true, status };
  } catch (error) {
    return fail(error, "No pude guardar el vocabulario.");
  }
}

export async function hideClassVocab(input: {
  sessionId: string;
  itemId: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const sessionId = Uuid.safeParse(input.sessionId);
  const itemId = Uuid.safeParse(input.itemId);
  if (!sessionId.success || !itemId.success) {
    return { ok: false, error: "No encontré esa tarjeta." };
  }
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  try {
    await hideClassItem(createAdminClient(), {
      sessionId: sessionId.data,
      itemId: itemId.data,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "No pude quitar esa tarjeta.");
  }
}

async function currentStudent(): Promise<
  | { supabase: Awaited<ReturnType<typeof createClient>>; userId: string }
  | null
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const profile = await getProfile(user.id);
  if (!profile || profile.role === "teacher") return null;
  return { supabase, userId: user.id };
}

export async function saveClassVocabCards(input: {
  sessionId: string;
  itemIds: string[];
  storyId?: string | null;
}): Promise<
  | { ok: true; added: number; exists: number }
  | { ok: false; error: string }
> {
  const sessionId = Uuid.safeParse(input.sessionId);
  if (!sessionId.success) return { ok: false, error: "No encontré esa clase." };
  const itemIds = input.itemIds.filter((id) => Uuid.safeParse(id).success).slice(0, 80);
  if (itemIds.length === 0) return { ok: true, added: 0, exists: 0 };
  const learner = await currentStudent();
  if (!learner) return { ok: false, error: "Entra con tu email para guardar tarjetas." };
  const { data: session } = await learner.supabase
    .from("course_sessions")
    .select("id")
    .eq("id", sessionId.data)
    .maybeSingle();
  if (!session) return { ok: false, error: "No encontré esa clase." };
  try {
    const admin = createAdminClient();
    let added = 0;
    let exists = 0;
    for (const itemId of itemIds) {
      const status = await copyClassCardToCollection({
        client: learner.supabase,
        admin,
        userId: learner.userId,
        sessionId: sessionId.data,
        itemId,
        storyId: input.storyId ?? null,
      });
      if (status === "added") added += 1;
      else exists += 1;
    }
    refresh();
    return { ok: true, added, exists };
  } catch (error) {
    return fail(error, "No pude guardar la tarjeta.");
  }
}

export type ImportResult = {
  ok: true;
  added: number;
  exists: number;
  hidden: number;
  skipped: number;
  errors: string[];
};

export async function importRowsForSession(
  rows: readonly ImportRow[],
  onlySessionId?: string,
): Promise<ImportResult> {
  const admin = createAdminClient();
  const errors: string[] = [];
  const totals = { added: 0, exists: 0, hidden: 0, skipped: 0 };
  const cache = new Map<string, { bodyText: string; kind: "story" | "dialogue" | "movie_talk" | "song" } | null>();
  for (const [index, row] of rows.entries()) {
    const where = `Fila ${index + 1}`;
    const prepared = await materializeImportRow(admin, row, cache);
    if (!prepared.ok || (onlySessionId && prepared.ok && prepared.sessionId !== onlySessionId)) {
      totals.skipped += 1;
      errors.push(`${where}: ${prepared.ok ? "no encontré esa clase." : prepared.error}`);
      continue;
    }
    const status = await insertClassDraft(admin, {
      sessionId: prepared.sessionId,
      draft: prepared.draft,
      contentSource: row.source,
      stampSource: row.source ?? "lesson",
    });
    totals[status] += 1;
  }
  return { ok: true, ...totals, errors };
}

export async function importClassVocabJson(input: {
  sessionId: string;
  json: string;
}): Promise<ImportResult | { ok: false; error: string }> {
  const sessionId = Uuid.safeParse(input.sessionId);
  if (!sessionId.success) return { ok: false, error: "No encontré esa clase." };
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  let parsed: unknown;
  try {
    parsed = JSON.parse(input.json);
  } catch {
    return { ok: false, error: "Ese texto no es JSON." };
  }
  const payload = parseImportPayload(parsed);
  if (payload.rows.length === 0 && payload.errors.length > 0) {
    return { ok: false, error: payload.errors[0] ?? "No hay filas para importar." };
  }
  try {
    const result = await importRowsForSession(payload.rows, sessionId.data);
    refresh();
    return { ...result, errors: [...payload.errors, ...result.errors] };
  } catch (error) {
    return fail(error, "No pude importar el vocabulario.");
  }
}

export async function convertPresentationVocab(input: {
  sessionId: string;
}): Promise<
  | { ok: true; added: number; exists: number; hidden: number; skipped: number }
  | { ok: false; error: string }
> {
  const sessionId = Uuid.safeParse(input.sessionId);
  if (!sessionId.success) return { ok: false, error: "No encontré esa clase." };
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  const admin = createAdminClient();
  const { data: session, error } = await admin
    .from("course_sessions")
    .select("presentation_prompt_id")
    .eq("id", sessionId.data)
    .maybeSingle();
  if (error || !session?.presentation_prompt_id) {
    return { ok: false, error: "Esta clase no tiene una presentación." };
  }
  const { data: prompt, error: promptError } = await admin
    .from("presentation_prompts")
    .select("segments")
    .eq("id", session.presentation_prompt_id)
    .maybeSingle();
  if (promptError || !prompt) {
    return { ok: false, error: "No encontré la presentación." };
  }
  const drafts: ClassVocabDraft[] = [];
  let skipped = 0;
  for (const segment of parsePresentationSegments(prompt.segments)) {
    for (const item of segment.vocabulary) {
      const draft = presentationDraft(item);
      if (!draft) {
        skipped += 1;
        continue;
      }
      drafts.push(draft);
    }
  }
  try {
    const totals = await insertClassDrafts(admin, { sessionId: sessionId.data, drafts });
    refresh();
    return { ok: true, ...totals, skipped };
  } catch (caught) {
    return fail(caught, "No pude pasar el vocabulario.");
  }
}

export async function convertExamVocab(input: {
  sessionId: string;
}): Promise<
  | { ok: true; added: number; exists: number; hidden: number; skipped: number }
  | { ok: false; error: string }
> {
  const sessionId = Uuid.safeParse(input.sessionId);
  if (!sessionId.success) return { ok: false, error: "No encontré esa clase." };
  const gate = await teacherSession(sessionId.data);
  if (!gate.ok) return gate;
  const admin = createAdminClient();
  const { data: session, error } = await admin
    .from("course_sessions")
    .select("exam_prompt_id")
    .eq("id", sessionId.data)
    .maybeSingle();
  if (error || !session?.exam_prompt_id) {
    return { ok: false, error: "Esta clase no tiene un examen." };
  }
  const { data: prompt, error: promptError } = await admin
    .from("exam_prompts")
    .select(EXAM_PROMPT_SELECT)
    .eq("id", session.exam_prompt_id)
    .maybeSingle();
  if (promptError || !prompt) {
    return { ok: false, error: "No encontré el examen." };
  }
  const mapped = mapExamPromptRow(prompt as ExamPromptRow);
  const fill = examFillDrafts(mapped.fillInTranslation);
  const translation = examTranslationDrafts(mapped.translationSentences);
  try {
    const totals = await insertClassDrafts(admin, {
      sessionId: sessionId.data,
      drafts: [...fill.drafts, ...translation.drafts],
    });
    refresh();
    return { ok: true, ...totals, skipped: fill.skipped + translation.skipped };
  } catch (caught) {
    return fail(caught, "No pude pasar las oraciones.");
  }
}
