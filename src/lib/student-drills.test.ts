import assert from "node:assert/strict";
import { test } from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildDeck, DAY_MS, EXERCISES_PER_CATEGORY_PER_DAY } from "./drills";
import type { DrillItem } from "./drills";
import type { SessionItem } from "./drill-session";
import type { OwnedFlashcard } from "./flashcards";
import { flashcardSessionItems, loadStudentPractice, mergePracticeDeck } from "./student-drills";

const NOW = new Date("2026-01-01T00:00:00.000Z");

function item(
  partial: Partial<DrillItem> & Pick<DrillItem, "id" | "tagId" | "format">,
): DrillItem {
  return {
    tagType: "error",
    level: "pre_int",
    content: {},
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

test("a review sitting does not need an intro tag id", () => {
  const items: DrillItem[] = [
    item({ id: "a", tagId: "age", format: "cloze" }),
    item({ id: "b", tagId: "age", format: "cloze" }),
  ];
  const completed = new Date(NOW.getTime() - DAY_MS).toISOString();
  const deck = buildDeck({
    items,
    state: new Map(),
    now: NOW,
    level: "pre_int",
    introTagId: null,
    reviewTagIds: ["age"],
    introCompletedAtByTagId: new Map([["age", completed]]),
  });
  assert.equal(deck.length, 2);
  assert.ok(deck.length <= EXERCISES_PER_CATEGORY_PER_DAY);
});

function cloze(id: string, source?: "flashcard"): SessionItem {
  return { id, format: "cloze", repaso: true, text: "I ___.", options: null, source };
}

test("the intro sitting stays drill-only", () => {
  const drillItems = [cloze("d1"), cloze("d2")];
  const deck = mergePracticeDeck({
    useIntro: true,
    drillItems,
    flashcardItems: [cloze("f1", "flashcard")],
  });
  assert.deepEqual(deck, drillItems);
});

test("review leads with at most 5 due flashcards, then the drills", () => {
  const owned: OwnedFlashcard[] = Array.from({ length: 8 }, (_, n) => ({
    item: {
      id: `f${n}`,
      origin: "captured_word",
      surface: "dog",
      sentenceText: "I saw a dog.",
      spanish: "perro",
      level: null,
      tagId: null,
      deckSlug: null,
      content: { text: "I saw a ___.", answer: "dog" },
      active: true,
      createdAt: "2025-12-01T00:00:00.000Z",
    },
    state: {
      id: `s${n}`,
      userId: "u",
      itemId: `f${n}`,
      rounds: 1,
      cleanRecalls: 1,
      mcqUsed: false,
      lastPracticedAt: null,
      nextPracticeAt: "2025-12-20T00:00:00.000Z",
      status: "learning",
      graduatedAt: null,
      updatedAt: "2025-12-01T00:00:00.000Z",
    },
  }));
  const deck = mergePracticeDeck({
    useIntro: false,
    drillItems: [cloze("d1")],
    flashcardItems: flashcardSessionItems(owned, NOW, "int"),
  });
  assert.equal(deck.length, 6);
  assert.equal(deck[5]!.id, "d1");
  assert.ok(
    deck.slice(0, 5).every((entry) => entry.format === "cloze" && entry.source === "flashcard"),
  );
});

test("no classroom level loads captured cards only, with no mission read", async () => {
  const tables: string[] = [];
  const responses: unknown[] = [
    {
      data: [
        {
          id: "s1",
          user_id: "u",
          item_id: "f1",
          rounds: 0,
          clean_recalls: 0,
          mcq_used: false,
          last_practiced_at: null,
          next_practice_at: null,
          status: "learning",
          graduated_at: null,
          updated_at: "2025-12-01T00:00:00.000Z",
          flashcard_items: {
            id: "f1",
            origin: "captured_word",
            surface: "dog",
            sentence_text: "I saw a dog.",
            spanish: "perro",
            level: null,
            tag_id: null,
            deck_slug: null,
            content: { text: "I saw a ___.", answer: "dog" },
            active: true,
            created_at: "2025-12-01T00:00:00.000Z",
          },
        },
        {
          id: "s2",
          user_id: "u",
          item_id: "f2",
          rounds: 0,
          clean_recalls: 0,
          mcq_used: false,
          last_practiced_at: null,
          next_practice_at: null,
          status: "learning",
          graduated_at: null,
          updated_at: "2025-12-01T00:00:00.000Z",
          flashcard_items: {
            id: "f2",
            origin: "error_tag",
            surface: "do",
            sentence_text: "I do my homework.",
            spanish: null,
            level: "int",
            tag_id: "tag-make",
            deck_slug: null,
            content: { text: "I ___ my homework.", answer: "do" },
            active: true,
            created_at: "2025-12-01T00:00:00.000Z",
          },
        },
      ],
      error: null,
    },
    { count: 2, error: null },
    { count: 0, error: null },
    { count: 2, error: null },
  ];
  let index = 0;
  const client = {
    from(table: string) {
      tables.push(table);
      const builder = {
        select: () => builder,
        eq: () => builder,
        then: (resolve: (value: unknown) => unknown) => Promise.resolve(responses[index++]).then(resolve),
      };
      return builder;
    },
  } as unknown as SupabaseClient;

  const practice = await loadStudentPractice(client, { userId: "u", level: null, now: NOW });

  assert.deepEqual(practice.deck.map((entry) => entry.id), ["f1"]);
  assert.equal(practice.intro, null);
  assert.equal(practice.sessionKind, "review");
  assert.equal(practice.reviewCount, 1);
  assert.equal(practice.collectionCount, 2);
  assert.equal(practice.learningCount, 2);
  assert.ok(!tables.includes("student_missions"));
  assert.ok(!tables.includes("drill_items"));
});
