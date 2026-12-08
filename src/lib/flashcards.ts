import type { SupabaseClient } from "@supabase/supabase-js";
import type { CourseLevel } from "@/types";
import { AppError } from "@/lib/errors";
import {
  answersMatch,
  applyResult,
  mapStateRow,
  STATE_COLUMNS,
  type DrillItemState,
  type DrillLevel,
  type StateRow,
} from "@/lib/drills";
import type { SessionItem } from "@/lib/drill-session";
import {
  buildCaptureCard,
  captureKind,
  sentenceKey,
  surfaceKey,
} from "@/lib/flashcard-capture";

// Slice 101. One flashcard collection per student, scheduled by the drill
// engine. The state row is membership.

export const FLASHCARDS_PER_SITTING = 5;

export type FlashcardOrigin = "captured_word" | "deck" | "error_tag" | "class_vocab";

export type FlashcardItem = {
  id: string;
  origin: FlashcardOrigin;
  surface: string;
  sentenceText: string | null;
  spanish: string | null;
  level: DrillLevel | null;
  tagId: string | null;
  deckSlug: string | null;
  content: Record<string, unknown>;
  active: boolean;
  createdAt: string;
};

export type OwnedFlashcard = { item: FlashcardItem; state: DrillItemState };

export type CardCounts = { collectionCount: number; learningCount: number };

export const FLASHCARD_ITEM_COLUMNS =
  "id, origin, surface, sentence_text, spanish, level, tag_id, deck_slug, content, active, created_at";

export type FlashcardItemRow = {
  id: string;
  origin: string;
  surface: string;
  sentence_text: string | null;
  spanish: string | null;
  level: string | null;
  tag_id: string | null;
  deck_slug: string | null;
  content: Record<string, unknown> | null;
  active: boolean;
  created_at: string;
};

const ORIGINS: readonly FlashcardOrigin[] = [
  "captured_word",
  "deck",
  "error_tag",
  "class_vocab",
];

export function mapFlashcardItemRow(row: FlashcardItemRow): FlashcardItem | null {
  const origin = ORIGINS.find((value) => value === row.origin);
  if (!origin) return null;
  return {
    id: row.id,
    origin,
    surface: row.surface,
    sentenceText: row.sentence_text,
    spanish: row.spanish,
    level: row.level === "pre_int" || row.level === "int" ? row.level : null,
    tagId: row.tag_id,
    deckSlug: row.deck_slug,
    content: row.content ?? {},
    active: row.active,
    createdAt: row.created_at,
  };
}

/** Classroom level to flashcard level. Beginner and null get no seeded cards. */
export function flashcardLevelFor(level: CourseLevel | null): DrillLevel | null {
  if (level === "pre-intermediate") return "pre_int";
  if (level === "intermediate") return "int";
  return null;
}

function stringOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function flashcardAnswer(item: FlashcardItem): string | null {
  return stringOf(item.content.answer) || null;
}

/** A card never practiced is due now. */
export function isFlashcardDue(state: DrillItemState, now: Date): boolean {
  if (!state.nextPracticeAt) return true;
  return new Date(state.nextPracticeAt) <= now;
}

/**
 * Due owned cards, oldest first, capped. Deck words are not served yet.
 * With no classroom level only captured cards come due.
 */
export function buildFlashcardDeck(input: {
  owned: readonly OwnedFlashcard[];
  now: Date;
  level: DrillLevel | null;
  cap?: number;
}): OwnedFlashcard[] {
  const cap = input.cap ?? FLASHCARDS_PER_SITTING;
  return input.owned
    .filter(({ item, state }) => {
      if (!item.active || item.origin === "deck" || item.origin === "class_vocab") return false;
      if (input.level === null && item.origin !== "captured_word") return false;
      return isFlashcardDue(state, input.now);
    })
    .sort((a, b) => {
      const aAt = a.state.nextPracticeAt ?? a.state.updatedAt;
      const bAt = b.state.nextPracticeAt ?? b.state.updatedAt;
      const byDue = aAt.localeCompare(bAt);
      if (byDue !== 0) return byDue;
      return a.item.id.localeCompare(b.item.id);
    })
    .slice(0, cap);
}

export function toFlashcardSessionItem(owned: OwnedFlashcard): SessionItem | null {
  if (owned.item.content.format === "translation") {
    const prompt = stringOf(owned.item.content.prompt);
    const answer = stringOf(owned.item.content.answer);
    if (!prompt || !answer) return null;
    return {
      id: owned.item.id,
      format: "translation",
      repaso: owned.state.rounds > 0,
      prompt,
      options: null,
      source: "flashcard",
    };
  }
  const text = stringOf(owned.item.content.text);
  if (!text || !text.includes("___")) return null;
  return {
    id: owned.item.id,
    format: "cloze",
    repaso: owned.state.rounds > 0,
    text,
    options: null,
    source: "flashcard",
    hint:
      owned.item.origin === "captured_word" ? stringOf(owned.item.spanish) || null : null,
    ...(stringOf(owned.item.content.object) ? { object: stringOf(owned.item.content.object) } : {}),
  };
}

export function flashcardCountsOf(owned: readonly OwnedFlashcard[]): {
  graduated: number;
  learning: number;
} {
  let graduated = 0;
  let learning = 0;
  for (const { state } of owned) {
    if (state.status === "graduated") graduated += 1;
    else learning += 1;
  }
  return { graduated, learning };
}

type OwnedRow = StateRow & { flashcard_items: FlashcardItemRow | FlashcardItemRow[] | null };

export async function loadOwnedFlashcards(
  client: SupabaseClient,
  userId: string,
): Promise<OwnedFlashcard[]> {
  const { data, error } = await client
    .from("flashcard_state")
    .select(`${STATE_COLUMNS}, flashcard_items(${FLASHCARD_ITEM_COLUMNS})`)
    .eq("user_id", userId);

  if (error) {
    console.error("loadOwnedFlashcards failed:", error.message);
    throw new AppError("No pude cargar tus tarjetas.", "FLASHCARD_READ_FAILED", 500);
  }

  const owned: OwnedFlashcard[] = [];
  for (const row of (data ?? []) as OwnedRow[]) {
    const joined = Array.isArray(row.flashcard_items)
      ? row.flashcard_items[0]
      : row.flashcard_items;
    const item = joined ? mapFlashcardItemRow(joined) : null;
    if (!item) continue;
    owned.push({ item, state: mapStateRow(row) });
  }
  return owned;
}

async function headCount(
  query: PromiseLike<{ count: number | null; error: { message: string } | null }>,
  label: string,
): Promise<number> {
  const { count, error } = await query;
  if (error) {
    console.error(`${label} failed:`, error.message);
    return 0;
  }
  return count ?? 0;
}

/**
 * Tarjetas dominadas = graduated drills + graduated flashcards.
 * Aprendiendo = flashcards still learning. In-progress drills stay out.
 * A read failure is logged and reads as zero.
 */
export async function countCards(
  client: SupabaseClient,
  userId: string,
): Promise<CardCounts> {
  const [drillGraduated, flashcardGraduated, flashcardLearning] = await Promise.all([
    headCount(
      client
        .from("drill_item_state")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "graduated"),
      "count graduated drills",
    ),
    headCount(
      client
        .from("flashcard_state")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "graduated"),
      "count graduated flashcards",
    ),
    headCount(
      client
        .from("flashcard_state")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "learning"),
      "count learning flashcards",
    ),
  ]);
  return {
    collectionCount: drillGraduated + flashcardGraduated,
    learningCount: flashcardLearning,
  };
}

// ── Capture ────────────────────────────────────────────────

export type CaptureStatus = "added" | "exists";

type CaptureWordRow = {
  id: string;
  story_id: string;
  position: number;
  spanish_translation: string | null;
  expression_id: string | null;
  source: string | null;
};

async function findCapturedItemId(
  adminClient: SupabaseClient,
  keys: { surfaceKey: string; sentenceKey: string },
): Promise<string | null> {
  const { data, error } = await adminClient
    .from("flashcard_items")
    .select("id")
    .eq("origin", "captured_word")
    .eq("surface_key", keys.surfaceKey)
    .eq("sentence_key", keys.sentenceKey)
    .maybeSingle();
  if (error) {
    console.error("captured item read failed:", error.message);
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_ITEM_READ_FAILED", 500);
  }
  return (data?.id as string | undefined) ?? null;
}

/**
 * Word (or its expression) + the sentence it sits in. Same surface and
 * sentence is a no-op that keeps the schedule. A different sentence is a
 * second card.
 */
export async function captureFlashcard(input: {
  client: SupabaseClient;
  adminClient: SupabaseClient;
  userId: string;
  wordId: string;
  storyId: string;
}): Promise<CaptureStatus> {
  const { client, adminClient, userId, wordId, storyId } = input;

  const { data: wordRow, error: wordError } = await client
    .from("words")
    .select("id, story_id, position, spanish_translation, expression_id, source")
    .eq("id", wordId)
    .maybeSingle();
  if (wordError) {
    console.error("capture word read failed:", wordError.message);
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_WORD_READ_FAILED", 500);
  }
  const word = wordRow as CaptureWordRow | null;
  if (!word || word.story_id !== storyId) {
    throw new AppError("No encontré esa palabra.", "FLASHCARD_WORD_NOT_FOUND", 404);
  }

  const { data: story, error: storyError } = await client
    .from("stories")
    .select("id, kind, body_text, artist_bio")
    .eq("id", storyId)
    .maybeSingle();
  if (storyError) {
    console.error("capture story read failed:", storyError.message);
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_STORY_READ_FAILED", 500);
  }
  if (!story) {
    throw new AppError("No encontré esa lección.", "FLASHCARD_STORY_NOT_FOUND", 404);
  }

  const source = word.source === "bio" ? "bio" : "body";
  let spanish = stringOf(word.spanish_translation);
  let positions: number[] = [word.position];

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
      console.error(
        "capture expression read failed:",
        expressionResult.error?.message ?? groupResult.error?.message,
      );
      throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_EXPRESSION_READ_FAILED", 500);
    }
    if (expressionResult.data) {
      spanish = stringOf(expressionResult.data.spanish_translation);
      positions = ((groupResult.data ?? []) as { position: number; source: string | null }[])
        .filter((row) => (row.source === "bio" ? "bio" : "body") === source)
        .map((row) => row.position);
    }
  }

  if (!spanish) {
    throw new AppError("Esta palabra no tiene traducción.", "FLASHCARD_NO_TRANSLATION", 422);
  }

  const bodyText =
    source === "bio" ? stringOf(story.artist_bio) : stringOf(story.body_text);
  const card = bodyText
    ? buildCaptureCard({
        bodyText,
        kind: source === "bio" ? "story" : captureKind(story.kind as string | null),
        tappedPosition: word.position,
        positions,
      })
    : null;
  if (!card) {
    throw new AppError("No encontré la frase de esta palabra.", "FLASHCARD_NO_SENTENCE", 422);
  }

  const keys = { surfaceKey: surfaceKey(card.target), sentenceKey: sentenceKey(card.sentence) };
  let itemId = await findCapturedItemId(adminClient, keys);
  if (!itemId) {
    const { data: inserted, error: insertError } = await adminClient
      .from("flashcard_items")
      .insert({
        origin: "captured_word",
        surface: card.target,
        surface_key: keys.surfaceKey,
        sentence_text: card.sentence,
        sentence_key: keys.sentenceKey,
        spanish,
        word_id: word.id,
        content: {
          text: card.clozeText,
          answer: card.answer,
          ...(card.object ? { object: card.object } : {}),
        },
      })
      .select("id")
      .single();
    if (insertError && insertError.code !== "23505") {
      console.error("captured item insert failed:", insertError.message);
      throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_ITEM_WRITE_FAILED", 500);
    }
    itemId = (inserted?.id as string | undefined) ?? (await findCapturedItemId(adminClient, keys));
  }
  if (!itemId) {
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_ITEM_WRITE_FAILED", 500);
  }

  const { data: existing, error: existingError } = await client
    .from("flashcard_state")
    .select("id")
    .eq("user_id", userId)
    .eq("item_id", itemId)
    .maybeSingle();
  if (existingError) {
    console.error("capture state read failed:", existingError.message);
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_STATE_READ_FAILED", 500);
  }
  if (existing) return "exists";

  const { error: stateError } = await client.from("flashcard_state").insert({
    user_id: userId,
    item_id: itemId,
    source_story_id: storyId,
  });
  if (stateError) {
    if (stateError.code === "23505") return "exists";
    console.error("capture state insert failed:", stateError.message);
    throw new AppError("No pude guardar la tarjeta.", "FLASHCARD_STATE_WRITE_FAILED", 500);
  }
  return "added";
}

// ── Attempt ────────────────────────────────────────────────

// Student-facing result. Only these fields leave the server.
export type FlashcardAttemptResult =
  | { correct: true; graduated: boolean; collectionCount: number; learningCount: number }
  | {
      correct: false;
      graduated: false;
      collectionCount: number;
      learningCount: number;
      expected: string;
    };

async function appendFlashcardEvent(
  adminClient: SupabaseClient,
  row: {
    userId: string;
    eventType: "flashcard_attempt" | "flashcard_item_graduated";
    detail: Record<string, unknown>;
  },
): Promise<void> {
  const { error } = await adminClient.from("learning_events").insert({
    user_id: row.userId,
    event_type: row.eventType,
    course_session_id: null,
    detail: row.detail,
  });
  if (error) {
    console.error(`${row.eventType} event failed:`, error.message);
    throw new AppError("No pude registrar la práctica.", "FLASHCARD_EVENT_FAILED", 500);
  }
}

/** Any card in the student's collection, independent of the mission. */
export async function submitFlashcardAttempt(input: {
  client: SupabaseClient;
  adminClient: SupabaseClient;
  userId: string;
  itemId: string;
  answer: string;
  now?: Date;
}): Promise<FlashcardAttemptResult> {
  const { client, adminClient, userId, itemId } = input;
  const now = input.now ?? new Date();

  const { data: stateRow, error: stateError } = await client
    .from("flashcard_state")
    .select(STATE_COLUMNS)
    .eq("user_id", userId)
    .eq("item_id", itemId)
    .maybeSingle();
  if (stateError) {
    console.error("flashcard state read failed:", stateError.message);
    throw new AppError("No pude leer la tarjeta.", "FLASHCARD_STATE_READ_FAILED", 500);
  }
  if (!stateRow) {
    throw new AppError("Esa tarjeta no está en tu colección.", "FLASHCARD_NOT_OWNED", 403);
  }

  const { data: itemRow, error: itemError } = await client
    .from("flashcard_items")
    .select(FLASHCARD_ITEM_COLUMNS)
    .eq("id", itemId)
    .maybeSingle();
  if (itemError) {
    console.error("flashcard item read failed:", itemError.message);
    throw new AppError("No pude leer la tarjeta.", "FLASHCARD_ITEM_READ_FAILED", 500);
  }
  const item = itemRow ? mapFlashcardItemRow(itemRow as FlashcardItemRow) : null;
  if (!item || !item.active) {
    throw new AppError("No encontré esa tarjeta.", "FLASHCARD_NOT_FOUND", 404);
  }
  const expected = flashcardAnswer(item);
  if (!expected) {
    throw new AppError("Esa tarjeta no lleva respuesta.", "FLASHCARD_NOT_ANSWERABLE", 422);
  }

  const correct = answersMatch([expected], input.answer);
  const previous = mapStateRow(stateRow as StateRow);
  const next = applyResult(previous, { correct }, now);
  const justGraduated = previous.status !== "graduated" && next.status === "graduated";

  const { error: writeError } = await adminClient
    .from("flashcard_state")
    .update({
      rounds: next.rounds,
      clean_recalls: next.cleanRecalls,
      mcq_used: next.mcqUsed,
      last_practiced_at: next.lastPracticedAt,
      next_practice_at: next.nextPracticeAt,
      status: next.status,
      graduated_at: next.graduatedAt,
      updated_at: next.updatedAt,
    })
    .eq("id", previous.id ?? "")
    .eq("user_id", userId);
  if (writeError) {
    console.error("flashcard state write failed:", writeError.message);
    throw new AppError("No pude guardar la práctica.", "FLASHCARD_STATE_WRITE_FAILED", 500);
  }

  await appendFlashcardEvent(adminClient, {
    userId,
    eventType: "flashcard_attempt",
    detail: { item_id: itemId, correct },
  });
  if (justGraduated) {
    await appendFlashcardEvent(adminClient, {
      userId,
      eventType: "flashcard_item_graduated",
      detail: { item_id: itemId },
    });
  }

  const counts = await countCards(client, userId);
  if (!correct) {
    return { correct: false, graduated: false, ...counts, expected };
  }
  return { correct: true, graduated: justGraduated, ...counts };
}

// ── Error-tag auto-add ─────────────────────────────────────

/**
 * Every authored card for these error tags at the student's level joins the
 * collection. Fail-soft: a failure is logged and reads as zero added.
 */
export async function addErrorTagFlashcards(
  adminClient: SupabaseClient,
  input: { userId: string; tagNames: readonly string[]; level: CourseLevel | null },
): Promise<{ added: number }> {
  const level = flashcardLevelFor(input.level);
  if (!level || input.tagNames.length === 0) return { added: 0 };

  try {
    const { data: tags, error: tagError } = await adminClient
      .from("error_tags")
      .select("id")
      .in("name", [...input.tagNames]);
    if (tagError) {
      console.error("error-tag flashcards: tag lookup failed:", tagError.message);
      return { added: 0 };
    }
    const tagIds = ((tags ?? []) as { id: string }[]).map((row) => row.id);
    if (tagIds.length === 0) return { added: 0 };

    const { data: items, error: itemError } = await adminClient
      .from("flashcard_items")
      .select("id")
      .eq("origin", "error_tag")
      .eq("level", level)
      .eq("active", true)
      .in("tag_id", tagIds);
    if (itemError) {
      console.error("error-tag flashcards: item lookup failed:", itemError.message);
      return { added: 0 };
    }
    const rows = ((items ?? []) as { id: string }[]).map((row) => ({
      user_id: input.userId,
      item_id: row.id,
    }));
    if (rows.length === 0) return { added: 0 };

    const { error: writeError } = await adminClient
      .from("flashcard_state")
      .upsert(rows, { onConflict: "user_id,item_id", ignoreDuplicates: true });
    if (writeError) {
      console.error("error-tag flashcards: state insert failed:", writeError.message);
      return { added: 0 };
    }
    return { added: rows.length };
  } catch (error) {
    console.error(
      "error-tag flashcards failed:",
      error instanceof Error ? error.message : error,
    );
    return { added: 0 };
  }
}
