import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/lib/errors";
import {
  buildCaptureCard,
  captureKind,
  sentenceKey,
  surfaceKey,
} from "@/lib/flashcard-capture";
import {
  endsSpokenSentence,
  spokenTokenLines,
  type SentenceHighlightKind,
} from "@/lib/sentence-highlight";

// Slice 103. A class card is a template on the session. A student save copies
// it into captured_word. Quitar sets active false and a later import leaves
// that row inactive.

export type ClassVocabFormat = "cloze" | "translation";

export type ClassVocabDraft = {
  surface: string;
  spanish: string;
  sentence: string;
  format: ClassVocabFormat;
  content: Record<string, unknown>;
};

export type ClassVocabSource = "lesson" | "conversation";

export type ClassVocabCard = {
  id: string;
  surface: string;
  spanish: string;
  sentence: string;
  format: ClassVocabFormat;
  saved: boolean;
  contentSource: ClassVocabSource | null;
};

export type FillSlotInput = {
  spanishWord: string;
  expectedEnglish: string | null;
  acceptableVariations: string[];
};

export type FillSentenceInput = {
  sentence: string;
  slots: readonly FillSlotInput[];
};

export type TranslationSentenceInput = {
  spanish: string;
  acceptedEnglish: readonly string[];
  acceptableVariations?: readonly string[];
};

export type ImportSession =
  | { session_id: string }
  | { course_id: string; date: string };

export type ImportRow = {
  word: string;
  spanish: string;
  sentence: string;
  format: "cloze" | "sentence_translation";
  session: ImportSession;
  /** Omitted on insert becomes "lesson". Omitted on a re-import leaves the stored flag. */
  source?: ClassVocabSource;
};

const WORD_CHAR = /[\p{L}\p{N}]/u;

export function showStudentClassVocab(input: {
  phase: "before" | "live" | "after";
  cardCount: number;
}): boolean {
  return input.phase === "after" && input.cardCount > 0;
}

export function showTeacherClassVocab(input: {
  sessionId: string | null | undefined;
  preview: boolean;
}): boolean {
  return Boolean(input.sessionId) && !input.preview;
}

export function classVocabStepVisible(input: {
  isTeacher: boolean;
  preview: boolean;
  sessionId?: string | null;
  phase: "before" | "live" | "after";
  cardCount: number;
}): boolean {
  if (input.preview) return false;
  if (input.isTeacher) {
    return showTeacherClassVocab({ sessionId: input.sessionId, preview: false });
  }
  return showStudentClassVocab({ phase: input.phase, cardCount: input.cardCount });
}

export const CLASS_VOCAB_NAV_STEP = {
  id: "class_vocab" as const,
  label: "Vocabulario de la clase",
};

export type ClassVocabNavInput = {
  isTeacher: boolean;
  preview: boolean;
  sessionId?: string | null;
  phase: "before" | "live" | "after";
  cardCount: number;
};

/** Append the class-vocab step when `classVocabStepVisible` is true. */
export function stepsWithClassVocab<T extends { id: string; label: string }>(
  base: readonly T[],
  input: ClassVocabNavInput,
): Array<T | typeof CLASS_VOCAB_NAV_STEP> {
  if (!classVocabStepVisible(input)) return [...base];
  return [...base, CLASS_VOCAB_NAV_STEP];
}

export function classWriteDecision(
  existing: { active: boolean } | null,
): "insert" | "exists" | "hidden" {
  if (!existing) return "insert";
  if (!existing.active) return "hidden";
  return "exists";
}

/** The sentence in `paragraph` that contains `selection`. */
export function sentenceAround(paragraph: string, selection: string): string | null {
  const source = paragraph.replace(/\s+/g, " ").trim();
  const needle = selection.replace(/\s+/g, " ").trim();
  if (!source || !needle) return null;
  const lowerSource = source.toLocaleLowerCase("en");
  const lowerNeedle = needle.toLocaleLowerCase("en");
  if (!lowerSource.includes(lowerNeedle)) return null;
  const parts = source.split(/(?<=[.!?])\s+/);
  const hit = parts.find((part) =>
    part.toLocaleLowerCase("en").includes(lowerNeedle),
  );
  return (hit ?? source).trim() || null;
}

export function blankWord(
  sentence: string,
  word: string,
): { clozeText: string; answer: string } | null {
  const source = sentence.replace(/\s+/g, " ").trim();
  const needle = word.replace(/\s+/g, " ").trim();
  if (!source || !needle) return null;
  const lowerSource = source.toLocaleLowerCase("en");
  const lowerNeedle = needle.toLocaleLowerCase("en");
  let from = 0;
  while (from <= lowerSource.length) {
    const index = lowerSource.indexOf(lowerNeedle, from);
    if (index < 0) return null;
    const before = index === 0 ? "" : source[index - 1] ?? "";
    const after = source[index + needle.length] ?? "";
    const bounded =
      (index === 0 || !WORD_CHAR.test(before)) &&
      (index + needle.length === source.length || !WORD_CHAR.test(after));
    if (bounded) {
      const answer = source.slice(index, index + needle.length);
      return {
        clozeText: `${source.slice(0, index)}___${source.slice(index + needle.length)}`,
        answer,
      };
    }
    from = index + 1;
  }
  return null;
}

export function toggleClassVocabPick(
  picked: ReadonlySet<string>,
  id: string,
  saved: boolean,
): Set<string> {
  if (saved) return new Set(picked);
  const next = new Set(picked);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/** Checked rows that are not already in the student's collection. */
export function classVocabIdsToSave(
  picked: ReadonlySet<string>,
  cards: readonly { id: string; saved: boolean }[],
): string[] {
  return cards.filter((card) => picked.has(card.id) && !card.saved).map((card) => card.id);
}

export function classVocabSourceLabel(source: ClassVocabSource | null): string | null {
  if (source === "conversation") return "De la conversación";
  if (source === "lesson") return "De la clase";
  return null;
}

export function spokenSentences(
  bodyText: string,
  kind: SentenceHighlightKind,
): string[] {
  const sentences: string[] = [];
  let current: string[] = [];
  for (const line of spokenTokenLines(bodyText, kind)) {
    if (line.perLine) {
      if (line.tokens.length > 0) sentences.push(line.tokens.join(" "));
      continue;
    }
    for (const token of line.tokens) {
      current.push(token);
      if (endsSpokenSentence(token)) {
        sentences.push(current.join(" "));
        current = [];
      }
    }
  }
  if (current.length > 0) sentences.push(current.join(" "));
  return sentences;
}

function tokenCore(token: string): string {
  return token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

function inflectedForm(word: string, token: string): boolean {
  const base = word.toLocaleLowerCase("en");
  const form = tokenCore(token).toLocaleLowerCase("en");
  if (!base || !form || form === base || base.includes(" ")) return false;
  if (!form.startsWith(base)) return false;
  return /^(s|es|ed|ing|d)$/i.test(form.slice(base.length));
}

/** The reader's sentence that contains `word` as its own word. */
export function lessonSentenceForWord(
  bodyText: string,
  word: string,
  kind: SentenceHighlightKind,
): { sentence: string } | { inflection: string } | null {
  const needle = word.replace(/\s+/g, " ").trim();
  if (!needle) return null;
  let inflection = "";
  for (const sentence of spokenSentences(bodyText, kind)) {
    if (blankWord(sentence, needle)) return { sentence };
    if (!inflection) {
      const hit = sentence.split(/\s+/).find((token) => inflectedForm(needle, token));
      if (hit) inflection = tokenCore(hit);
    }
  }
  return inflection ? { inflection } : null;
}

export function resolveImportSentence(input: {
  word: string;
  sentence: string;
  bodyText: string | null;
  kind: SentenceHighlightKind;
}): { sentence: string | null; log: string | null } {
  const supplied = input.sentence.replace(/\s+/g, " ").trim();
  if (supplied) return { sentence: supplied, log: null };
  if (!input.bodyText?.trim()) {
    return { sentence: null, log: "no hay texto de la lección para esa palabra." };
  }
  const found = lessonSentenceForWord(input.bodyText, input.word, input.kind);
  if (found && "sentence" in found) return { sentence: found.sentence, log: null };
  if (found && "inflection" in found) {
    return {
      sentence: null,
      log: `la lección tiene "${found.inflection}", no "${input.word.trim()}".`,
    };
  }
  return { sentence: null, log: "esa palabra no está en la lección." };
}

function uniqueJoined(parts: readonly string[]): string {
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase("en");
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(trimmed);
  }
  return kept.join(" / ");
}

export function presentationDraft(item: {
  english: string;
  spanish: string;
  exampleSentence: string | null;
}): ClassVocabDraft | null {
  const english = item.english.trim();
  const spanish = item.spanish.trim();
  const sentence = item.exampleSentence?.replace(/\s+/g, " ").trim() ?? "";
  if (!english || !spanish || !sentence) return null;
  const blank = blankWord(sentence, english);
  if (!blank) return null;
  return {
    surface: blank.answer,
    spanish,
    sentence,
    format: "cloze",
    content: { text: blank.clozeText, answer: blank.answer },
  };
}

export function examFillDrafts(sentences: readonly FillSentenceInput[]): {
  drafts: ClassVocabDraft[];
  skipped: number;
} {
  const drafts: ClassVocabDraft[] = [];
  let skipped = 0;
  for (const row of sentences) {
    const matches = [...row.sentence.matchAll(/\(([^)]*)\)/g)];
    if (matches.length === 0) {
      skipped += Math.max(row.slots.length, 1);
      continue;
    }
    matches.forEach((match, index) => {
      const slot = row.slots[index];
      const english = slot?.expectedEnglish?.trim() ?? "";
      const spanish = slot?.spanishWord?.trim() ?? "";
      if (!slot || !english || !spanish) {
        skipped += 1;
        return;
      }
      let cloze = "";
      let full = "";
      let cursor = 0;
      matches.forEach((siblingMatch, siblingIndex) => {
        const start = siblingMatch.index ?? 0;
        const lead = row.sentence.slice(cursor, start);
        cloze += lead;
        full += lead;
        const sibling = row.slots[siblingIndex];
        const siblingEnglish = sibling?.expectedEnglish?.trim() ?? "";
        if (siblingIndex === index) {
          cloze += "___";
          full += english;
        } else if (siblingEnglish) {
          cloze += siblingEnglish;
          full += siblingEnglish;
        } else {
          cloze += siblingMatch[0];
          full += siblingMatch[0];
        }
        cursor = start + siblingMatch[0].length;
      });
      const tail = row.sentence.slice(cursor);
      cloze += tail;
      full += tail;
      const answer = uniqueJoined([
        english,
        ...slot.acceptableVariations,
      ]);
      drafts.push({
        surface: english,
        spanish,
        sentence: full.replace(/\s+/g, " ").trim(),
        format: "cloze",
        content: {
          text: cloze.replace(/\s+/g, " ").trim(),
          answer,
        },
      });
    });
  }
  return { drafts, skipped };
}

export function translationDraft(
  input: TranslationSentenceInput & { label?: string },
): ClassVocabDraft | null {
  const spanish = input.spanish.replace(/\s+/g, " ").trim();
  const accepted = input.acceptedEnglish.map((part) => part.trim()).filter(Boolean);
  if (!spanish || accepted.length === 0) return null;
  const sentence = accepted[0]!;
  const answer = uniqueJoined([
    ...accepted,
    ...(input.acceptableVariations ?? []),
  ]);
  const label = input.label?.replace(/\s+/g, " ").trim() ?? "";
  return {
    surface: label || spanish,
    spanish,
    sentence,
    format: "translation",
    content: { format: "translation", prompt: spanish, answer },
  };
}

export function examTranslationDrafts(
  sentences: readonly TranslationSentenceInput[],
): { drafts: ClassVocabDraft[]; skipped: number } {
  const drafts: ClassVocabDraft[] = [];
  let skipped = 0;
  for (const row of sentences) {
    const draft = translationDraft(row);
    if (!draft) {
      skipped += 1;
      continue;
    }
    drafts.push(draft);
  }
  return { drafts, skipped };
}

export function draftFromImport(row: ImportRow): ClassVocabDraft | null {
  if (row.format === "cloze") {
    return presentationDraft({
      english: row.word,
      spanish: row.spanish,
      exampleSentence: row.sentence,
    });
  }
  return translationDraft({
    label: row.word,
    spanish: row.spanish,
    acceptedEnglish: [row.sentence],
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sessionOf(value: unknown): ImportSession | null {
  if (!isRecord(value)) return null;
  if (typeof value.session_id === "string" && value.session_id.trim()) {
    return { session_id: value.session_id.trim() };
  }
  if (
    typeof value.course_id === "string" &&
    value.course_id.trim() &&
    typeof value.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date)
  ) {
    return { course_id: value.course_id.trim(), date: value.date };
  }
  return null;
}

export function parseImportPayload(value: unknown): {
  rows: ImportRow[];
  errors: string[];
} {
  const rows: ImportRow[] = [];
  const errors: string[] = [];
  if (!Array.isArray(value)) {
    return { rows, errors: ["El JSON tiene que ser una lista."] };
  }
  value.forEach((item, index) => {
    const where = `Fila ${index + 1}`;
    if (!isRecord(item)) {
      errors.push(`${where}: no es un objeto.`);
      return;
    }
    const word = typeof item.word === "string" ? item.word.trim() : "";
    const spanish = typeof item.spanish === "string" ? item.spanish.trim() : "";
    const sentence = typeof item.sentence === "string" ? item.sentence.trim() : "";
    const format = item.format;
    const session = sessionOf(item.session);
    const source = item.source;
    if (format !== "cloze" && format !== "sentence_translation") {
      errors.push(`${where}: format tiene que ser cloze o sentence_translation.`);
      return;
    }
    if (source != null && source !== "lesson" && source !== "conversation") {
      errors.push(`${where}: source tiene que ser lesson o conversation.`);
      return;
    }
    if (!word || !spanish || !session) {
      errors.push(`${where}: faltan word, spanish o session.`);
      return;
    }
    rows.push({
      word,
      spanish,
      sentence,
      format,
      session,
      ...(source === "lesson" || source === "conversation" ? { source } : {}),
    });
  });
  return { rows, errors };
}

export function draftKeys(draft: ClassVocabDraft): {
  surfaceKey: string;
  sentenceKey: string;
} {
  return {
    surfaceKey: surfaceKey(draft.surface),
    sentenceKey: sentenceKey(draft.sentence),
  };
}

type ClassRow = {
  id: string;
  origin?: string;
  surface: string;
  spanish: string | null;
  sentence_text: string | null;
  surface_key: string;
  sentence_key: string | null;
  content: Record<string, unknown> | null;
  content_source?: string | null;
  active: boolean;
};

function contentSourceOf(value: string | null | undefined): ClassVocabSource | null {
  if (value === "lesson" || value === "conversation") return value;
  return null;
}

function formatOf(content: Record<string, unknown> | null): ClassVocabFormat {
  return content?.format === "translation" ? "translation" : "cloze";
}

export async function loadClassVocabCards(
  client: SupabaseClient,
  input: { sessionId: string; userId: string | null },
): Promise<ClassVocabCard[]> {
  const { data, error } = await client
    .from("flashcard_items")
    .select("id, surface, spanish, sentence_text, surface_key, sentence_key, content, active")
    .eq("origin", "class_vocab")
    .eq("course_session_id", input.sessionId)
    .eq("active", true)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("class vocab read failed:", error.message);
    return [];
  }
  const rows = (data ?? []) as ClassRow[];
  if (rows.length > 0) {
    const { data: sources, error: sourceError } = await client
      .from("flashcard_items")
      .select("id, content_source")
      .in(
        "id",
        rows.map((row) => row.id),
      );
    if (sourceError) {
      console.error("class vocab source read failed:", sourceError.message);
    } else {
      const byId = new Map(
        ((sources ?? []) as { id: string; content_source: string | null }[]).map((row) => [
          row.id,
          row.content_source,
        ]),
      );
      for (const row of rows) row.content_source = byId.get(row.id) ?? null;
    }
  }
  const saved = new Set<string>();
  if (input.userId) {
    const { data: owned, error: ownedError } = await client
      .from("flashcard_state")
      .select("flashcard_items(origin, surface_key, sentence_key)")
      .eq("user_id", input.userId);
    if (ownedError) {
      console.error("class vocab ownership read failed:", ownedError.message);
    } else {
      for (const row of owned ?? []) {
        const joined = (row as { flashcard_items: ClassRow | ClassRow[] | null })
          .flashcard_items;
        const item = Array.isArray(joined) ? joined[0] : joined;
        if (!item || item.origin !== "captured_word" || !item.sentence_key) continue;
        saved.add(`${item.surface_key}\n${item.sentence_key}`);
      }
    }
  }
  return rows.flatMap((row) => {
    if (!row.sentence_text || !row.sentence_key || !row.spanish) return [];
    return [
      {
        id: row.id,
        surface: row.surface,
        spanish: row.spanish,
        sentence: row.sentence_text,
        format: formatOf(row.content),
        contentSource: contentSourceOf(row.content_source),
        saved: saved.has(`${row.surface_key}\n${row.sentence_key}`),
      },
    ];
  });
}

async function findClassItem(
  admin: SupabaseClient,
  input: { sessionId: string; surfaceKey: string; sentenceKey: string },
): Promise<{ id: string; active: boolean } | null> {
  const { data, error } = await admin
    .from("flashcard_items")
    .select("id, active")
    .eq("origin", "class_vocab")
    .eq("course_session_id", input.sessionId)
    .eq("surface_key", input.surfaceKey)
    .eq("sentence_key", input.sentenceKey)
    .maybeSingle();
  if (error) {
    console.error("class vocab lookup failed:", error.message);
    throw new AppError("No pude guardar el vocabulario.", "CLASS_VOCAB_READ_FAILED", 500);
  }
  if (!data) return null;
  return { id: data.id as string, active: Boolean(data.active) };
}

export async function insertClassDraft(
  admin: SupabaseClient,
  input: {
    sessionId: string;
    draft: ClassVocabDraft;
    /** Set on an existing active row. Omitted leaves the stored flag. */
    contentSource?: ClassVocabSource;
    /** Written on insert. Live taps omit it and stay unlabeled. */
    stampSource?: ClassVocabSource;
  },
): Promise<"added" | "exists" | "hidden"> {
  const keys = draftKeys(input.draft);
  const existing = await findClassItem(admin, { sessionId: input.sessionId, ...keys });
  const decision = classWriteDecision(existing);
  if (decision === "hidden") return "hidden";
  if (decision === "exists") {
    if (input.contentSource && existing) {
      const { error } = await admin
        .from("flashcard_items")
        .update({ content_source: input.contentSource })
        .eq("id", existing.id)
        .eq("active", true);
      if (error) {
        console.error("class vocab source update failed:", error.message);
        throw new AppError("No pude marcar el origen.", "CLASS_VOCAB_SOURCE_FAILED", 500);
      }
    }
    return "exists";
  }
  const { error } = await admin.from("flashcard_items").insert({
    origin: "class_vocab",
    course_session_id: input.sessionId,
    surface: input.draft.surface,
    surface_key: keys.surfaceKey,
    sentence_text: input.draft.sentence,
    sentence_key: keys.sentenceKey,
    spanish: input.draft.spanish,
    content: input.draft.content,
    ...(input.stampSource ? { content_source: input.stampSource } : {}),
    active: true,
  });
  if (error) {
    if (error.code === "23505") return "exists";
    console.error("class vocab insert failed:", error.message);
    throw new AppError("No pude guardar el vocabulario.", "CLASS_VOCAB_WRITE_FAILED", 500);
  }
  return "added";
}

export async function insertClassDrafts(
  admin: SupabaseClient,
  input: { sessionId: string; drafts: readonly ClassVocabDraft[] },
): Promise<{ added: number; exists: number; hidden: number }> {
  const totals = { added: 0, exists: 0, hidden: 0 };
  for (const draft of input.drafts) {
    const status = await insertClassDraft(admin, { sessionId: input.sessionId, draft });
    totals[status] += 1;
  }
  return totals;
}

export async function hideClassItem(
  admin: SupabaseClient,
  input: { sessionId: string; itemId: string },
): Promise<void> {
  const { error } = await admin
    .from("flashcard_items")
    .update({ active: false, updated_at: new Date().toISOString() })
    .eq("id", input.itemId)
    .eq("origin", "class_vocab")
    .eq("course_session_id", input.sessionId);
  if (error) {
    console.error("class vocab hide failed:", error.message);
    throw new AppError("No pude quitar esa tarjeta.", "CLASS_VOCAB_HIDE_FAILED", 500);
  }
}

type OwnedKeyRow = {
  origin?: string;
  surface_key?: string;
  sentence_key?: string | null;
};

async function findCapturedId(
  admin: SupabaseClient,
  keys: { surfaceKey: string; sentenceKey: string },
): Promise<string | null> {
  const { data, error } = await admin
    .from("flashcard_items")
    .select("id")
    .eq("origin", "captured_word")
    .eq("surface_key", keys.surfaceKey)
    .eq("sentence_key", keys.sentenceKey)
    .maybeSingle();
  if (error) {
    console.error("captured lookup failed:", error.message);
    throw new AppError("No pude guardar la tarjeta.", "CLASS_VOCAB_CAPTURE_READ_FAILED", 500);
  }
  return (data?.id as string | undefined) ?? null;
}

export async function copyClassCardToCollection(input: {
  client: SupabaseClient;
  admin: SupabaseClient;
  userId: string;
  sessionId: string;
  itemId: string;
  storyId?: string | null;
}): Promise<"added" | "exists"> {
  const { data, error } = await input.admin
    .from("flashcard_items")
    .select(
      "id, origin, active, course_session_id, surface, surface_key, sentence_text, sentence_key, spanish, content",
    )
    .eq("id", input.itemId)
    .maybeSingle();
  if (error || !data) {
    throw new AppError("No encontré esa tarjeta.", "CLASS_VOCAB_NOT_FOUND", 404);
  }
  const row = data as ClassRow & {
    origin: string;
    course_session_id: string | null;
  };
  if (
    row.origin !== "class_vocab" ||
    !row.active ||
    row.course_session_id !== input.sessionId ||
    !row.sentence_text ||
    !row.sentence_key ||
    !row.spanish
  ) {
    throw new AppError("Esa tarjeta ya no está en la clase.", "CLASS_VOCAB_NOT_FOUND", 404);
  }
  const keys = { surfaceKey: row.surface_key, sentenceKey: row.sentence_key };
  let itemId = await findCapturedId(input.admin, keys);
  if (!itemId) {
    const { data: inserted, error: insertError } = await input.admin
      .from("flashcard_items")
      .insert({
        origin: "captured_word",
        surface: row.surface,
        surface_key: keys.surfaceKey,
        sentence_text: row.sentence_text,
        sentence_key: keys.sentenceKey,
        spanish: row.spanish,
        content: row.content ?? {},
      })
      .select("id")
      .single();
    if (insertError && insertError.code !== "23505") {
      console.error("class vocab copy failed:", insertError.message);
      throw new AppError("No pude guardar la tarjeta.", "CLASS_VOCAB_COPY_FAILED", 500);
    }
    itemId =
      (inserted?.id as string | undefined) ?? (await findCapturedId(input.admin, keys));
  }
  if (!itemId) {
    throw new AppError("No pude guardar la tarjeta.", "CLASS_VOCAB_COPY_FAILED", 500);
  }
  const { data: existing, error: stateError } = await input.client
    .from("flashcard_state")
    .select("id")
    .eq("user_id", input.userId)
    .eq("item_id", itemId)
    .maybeSingle();
  if (stateError) {
    console.error("class vocab state read failed:", stateError.message);
    throw new AppError("No pude guardar la tarjeta.", "CLASS_VOCAB_STATE_READ_FAILED", 500);
  }
  if (existing) return "exists";
  const { error: writeError } = await input.client.from("flashcard_state").insert({
    user_id: input.userId,
    item_id: itemId,
    source_story_id: input.storyId ?? null,
  });
  if (writeError) {
    if (writeError.code === "23505") return "exists";
    console.error("class vocab state write failed:", writeError.message);
    throw new AppError("No pude guardar la tarjeta.", "CLASS_VOCAB_STATE_WRITE_FAILED", 500);
  }
  return "added";
}

export async function resolveImportSession(
  admin: SupabaseClient,
  session: ImportSession,
): Promise<string | null> {
  if ("session_id" in session) return session.session_id;
  const { data, error } = await admin
    .from("course_sessions")
    .select("id")
    .eq("course_id", session.course_id)
    .eq("session_date", session.date);
  if (error) {
    console.error("class vocab session lookup failed:", error.message);
    return null;
  }
  const ids = (data ?? []).map((row) => row.id as string);
  if (ids.length !== 1) return null;
  return ids[0] ?? null;
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Same sentence the student plus would store, as a class-list draft. */
export async function draftFromWord(input: {
  client: SupabaseClient;
  wordId: string;
  storyId: string;
}): Promise<ClassVocabDraft> {
  const { client, wordId, storyId } = input;
  const { data: wordRow, error: wordError } = await client
    .from("words")
    .select("id, story_id, position, spanish_translation, expression_id, source")
    .eq("id", wordId)
    .maybeSingle();
  if (wordError || !wordRow || wordRow.story_id !== storyId) {
    throw new AppError("No encontré esa palabra.", "CLASS_VOCAB_WORD_NOT_FOUND", 404);
  }
  const word = wordRow as {
    id: string;
    position: number;
    spanish_translation: string | null;
    expression_id: string | null;
    source: string | null;
  };
  const source = word.source === "bio" ? "bio" : "body";
  let spanish = textOf(word.spanish_translation);
  let positions = [word.position];
  if (word.expression_id) {
    const [expressionResult, groupResult] = await Promise.all([
      client
        .from("expressions")
        .select("spanish_translation")
        .eq("id", word.expression_id)
        .maybeSingle(),
      client
        .from("words")
        .select("position, source")
        .eq("story_id", storyId)
        .eq("expression_id", word.expression_id),
    ]);
    if (expressionResult.error || groupResult.error) {
      throw new AppError("No pude guardar el vocabulario.", "CLASS_VOCAB_EXPRESSION_READ_FAILED", 500);
    }
    if (expressionResult.data) {
      spanish = textOf(expressionResult.data.spanish_translation);
      positions = ((groupResult.data ?? []) as { position: number; source: string | null }[])
        .filter((row) => (row.source === "bio" ? "bio" : "body") === source)
        .map((row) => row.position);
    }
  }
  if (!spanish) {
    throw new AppError("Esta palabra no tiene traducción.", "CLASS_VOCAB_NO_TRANSLATION", 422);
  }
  const { data: story, error: storyError } = await client
    .from("stories")
    .select("id, kind, body_text, artist_bio")
    .eq("id", storyId)
    .maybeSingle();
  if (storyError || !story) {
    throw new AppError("No encontré esa lección.", "CLASS_VOCAB_STORY_NOT_FOUND", 404);
  }
  const bodyText = source === "bio" ? textOf(story.artist_bio) : textOf(story.body_text);
  const card = bodyText
    ? buildCaptureCard({
        bodyText,
        kind: source === "bio" ? "story" : captureKind(story.kind as string | null),
        tappedPosition: word.position,
        positions,
      })
    : null;
  if (!card) {
    throw new AppError("No encontré la frase de esta palabra.", "CLASS_VOCAB_NO_SENTENCE", 422);
  }
  return {
    surface: card.target,
    spanish,
    sentence: card.sentence,
    format: "cloze",
    content: {
      text: card.clozeText,
      answer: card.answer,
      ...(card.object ? { object: card.object } : {}),
    },
  };
}

export function ownedKey(row: OwnedKeyRow | null | undefined): string | null {
  if (!row || row.origin !== "captured_word" || !row.sentence_key || !row.surface_key) {
    return null;
  }
  return `${row.surface_key}\n${row.sentence_key}`;
}

function storyKind(value: unknown): SentenceHighlightKind {
  if (value === "dialogue" || value === "movie_talk" || value === "song") return value;
  return "story";
}

type LessonText = { bodyText: string; kind: SentenceHighlightKind };

export async function lessonTextForSession(
  admin: SupabaseClient,
  sessionId: string,
  cache: Map<string, LessonText | null>,
): Promise<LessonText | null> {
  const cached = cache.get(sessionId);
  if (cached !== undefined) return cached;
  const { data: session, error } = await admin
    .from("course_sessions")
    .select("story_id")
    .eq("id", sessionId)
    .maybeSingle();
  if (error || !session?.story_id) {
    cache.set(sessionId, null);
    return null;
  }
  const { data: story, error: storyError } = await admin
    .from("stories")
    .select("body_text, kind")
    .eq("id", session.story_id)
    .maybeSingle();
  if (storyError || !story?.body_text) {
    cache.set(sessionId, null);
    return null;
  }
  const lesson = { bodyText: story.body_text as string, kind: storyKind(story.kind) };
  cache.set(sessionId, lesson);
  return lesson;
}

export async function materializeImportRow(
  admin: SupabaseClient,
  row: ImportRow,
  cache: Map<string, LessonText | null>,
): Promise<
  | { ok: true; sessionId: string; draft: ClassVocabDraft; contentSource: ClassVocabSource }
  | { ok: false; error: string }
> {
  const sessionId = await resolveImportSession(admin, row.session);
  if (!sessionId) return { ok: false, error: "no encontré esa clase." };
  let sentence = row.sentence;
  if (!sentence.trim()) {
    const lesson = await lessonTextForSession(admin, sessionId, cache);
    const resolved = resolveImportSentence({
      word: row.word,
      sentence: "",
      bodyText: lesson?.bodyText ?? null,
      kind: lesson?.kind ?? "story",
    });
    if (!resolved.sentence) {
      return { ok: false, error: resolved.log ?? "esa palabra no está en la lección." };
    }
    sentence = resolved.sentence;
  }
  const draft = draftFromImport({ ...row, sentence });
  if (!draft) return { ok: false, error: "la palabra no está en la frase." };
  return { ok: true, sessionId, draft, contentSource: row.source ?? "lesson" };
}
