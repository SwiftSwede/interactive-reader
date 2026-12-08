import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "./errors";
import type { DrillItemState } from "./drills";
import {
  addErrorTagFlashcards,
  buildFlashcardDeck,
  captureFlashcard,
  flashcardCountsOf,
  flashcardLevelFor,
  submitFlashcardAttempt,
  toFlashcardSessionItem,
  type FlashcardItem,
  type OwnedFlashcard,
} from "./flashcards";

const NOW = new Date("2026-12-04T12:00:00.000Z");
const STORY_ID = "22222222-2222-4222-8222-222222222222";

type Response = {
  data?: unknown;
  count?: number;
  error: { message: string; code?: string } | null;
};

type Call = {
  table: string;
  op: "select" | "insert" | "update" | "upsert";
  payload?: unknown;
  filters: Array<[string, unknown]>;
};

/** Answers queries in call order; records every write and filter. */
function scripted(responses: Response[]) {
  const calls: Call[] = [];
  let index = 0;
  const client = {
    from(table: string) {
      const call: Call = { table, op: "select", filters: [] };
      calls.push(call);
      const finish = () =>
        Promise.resolve(
          responses[index++] ?? { data: null, error: { message: `no script for ${table}` } },
        );
      const builder = {
        select: () => builder,
        eq(column: string, value: unknown) {
          call.filters.push([column, value]);
          return builder;
        },
        in(column: string, value: unknown) {
          call.filters.push([column, value]);
          return builder;
        },
        insert(payload: unknown) {
          call.op = "insert";
          call.payload = payload;
          return builder;
        },
        update(payload: unknown) {
          call.op = "update";
          call.payload = payload;
          return builder;
        },
        upsert(payload: unknown) {
          call.op = "upsert";
          call.payload = payload;
          return builder;
        },
        maybeSingle: finish,
        single: finish,
        then: (resolve: (value: Response) => unknown, reject?: (reason: unknown) => unknown) =>
          finish().then(resolve, reject),
      };
      return builder;
    },
  };
  return {
    client: client as unknown as SupabaseClient,
    calls,
    writes: () => calls.filter((call) => call.op !== "select"),
  };
}

function item(overrides: Partial<FlashcardItem> = {}): FlashcardItem {
  return {
    id: "item-a",
    origin: "captured_word",
    surface: "dog",
    sentenceText: "I saw a big dog.",
    spanish: "perro",
    level: null,
    tagId: null,
    deckSlug: null,
    content: { text: "I saw a big ___.", answer: "dog" },
    active: true,
    createdAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

function state(overrides: Partial<DrillItemState> = {}): DrillItemState {
  return {
    id: "state-a",
    userId: "student-1",
    itemId: "item-a",
    rounds: 0,
    cleanRecalls: 0,
    mcqUsed: false,
    lastPracticedAt: null,
    nextPracticeAt: null,
    status: "learning",
    graduatedAt: null,
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

function owned(id: string, itemOverrides: Partial<FlashcardItem> = {}, stateOverrides: Partial<DrillItemState> = {}): OwnedFlashcard {
  return {
    item: item({ id, ...itemOverrides }),
    state: state({ id: `state-${id}`, itemId: id, ...stateOverrides }),
  };
}

describe("buildFlashcardDeck", () => {
  test("serves at most 5 due cards, oldest due first", () => {
    const cards = Array.from({ length: 7 }, (_, n) =>
      owned(`item-${n}`, {}, { nextPracticeAt: `2026-11-0${n + 1}T00:00:00.000Z` }),
    );
    const deck = buildFlashcardDeck({ owned: cards.reverse(), now: NOW, level: "int" });
    assert.deepEqual(
      deck.map((card) => card.item.id),
      ["item-0", "item-1", "item-2", "item-3", "item-4"],
    );
  });

  test("skips cards not due, inactive cards, and deck words", () => {
    const deck = buildFlashcardDeck({
      owned: [
        owned("later", {}, { nextPracticeAt: "2026-12-10T00:00:00.000Z" }),
        owned("off", { active: false }),
        owned("deck", { origin: "deck", deckSlug: "mcw-beginner" }),
        owned("due"),
      ],
      now: NOW,
      level: "pre_int",
    });
    assert.deepEqual(deck.map((card) => card.item.id), ["due"]);
  });

  test("no classroom level serves captured cards only", () => {
    const deck = buildFlashcardDeck({
      owned: [
        owned("captured"),
        owned("error", { origin: "error_tag", level: "int", tagId: "tag-1", spanish: null }),
      ],
      now: NOW,
      level: null,
    });
    assert.deepEqual(deck.map((card) => card.item.id), ["captured"]);
  });
});

describe("toFlashcardSessionItem", () => {
  test("a captured card is a typed cloze with its Spanish as the hint", () => {
    const sessionItem = toFlashcardSessionItem(owned("a", {}, { rounds: 2 }));
    assert.deepEqual(sessionItem, {
      id: "a",
      format: "cloze",
      repaso: true,
      text: "I saw a big ___.",
      options: null,
      source: "flashcard",
      hint: "perro",
    });
  });

  test("a split phrasal verb card carries its object", () => {
    const sessionItem = toFlashcardSessionItem(
      owned("p", {
        content: {
          text: "She ___.",
          answer: "put the meeting off / put off the meeting",
          object: "the meeting",
        },
      }),
    );
    assert.equal(sessionItem?.format === "cloze" ? sessionItem.object : null, "the meeting");
  });

  test("a translation card shows the Spanish and grades alternatives", () => {
    const sessionItem = toFlashcardSessionItem(
      owned("g", {
        content: {
          format: "translation",
          prompt: "Mejoró su inglés viendo películas.",
          answer: "He improved his English by watching movies. / He got better at English by watching movies.",
        },
        spanish: "Mejoró su inglés viendo películas.",
      }),
    );
    assert.equal(sessionItem?.format, "translation");
    assert.equal(
      sessionItem?.format === "translation" ? sessionItem.prompt : "",
      "Mejoró su inglés viendo películas.",
    );
  });

  test("an error card has no hint", () => {
    const sessionItem = toFlashcardSessionItem(
      owned("e", { origin: "error_tag", spanish: null, level: "int", tagId: "t" }),
    );
    assert.equal(sessionItem?.format === "cloze" ? sessionItem.hint : "x", null);
  });

  test("text without a blank is not served", () => {
    assert.equal(toFlashcardSessionItem(owned("x", { content: { text: "No blank.", answer: "x" } })), null);
  });
});

test("flashcardCountsOf splits graduated and learning", () => {
  assert.deepEqual(
    flashcardCountsOf([owned("a"), owned("b", {}, { status: "graduated" }), owned("c")]),
    { graduated: 1, learning: 2 },
  );
});

test("flashcardLevelFor maps only the two classroom levels", () => {
  assert.equal(flashcardLevelFor("pre-intermediate"), "pre_int");
  assert.equal(flashcardLevelFor("intermediate"), "int");
  assert.equal(flashcardLevelFor("beginner"), null);
  assert.equal(flashcardLevelFor(null), null);
});

describe("captureFlashcard", () => {
  const BODY = "I like the dog. The dog is big.";

  function wordRow(position: number) {
    return {
      data: {
        id: `word-${position}`,
        story_id: STORY_ID,
        position,
        spanish_translation: "perro",
        expression_id: null,
        source: "body",
      },
      error: null,
    };
  }
  const storyRow = {
    data: { id: STORY_ID, kind: "story", body_text: BODY, artist_bio: null },
    error: null,
  };

  test("a new word and sentence makes one item and one state row", async () => {
    const user = scripted([wordRow(3), storyRow, { data: null, error: null }, { error: null }]);
    const admin = scripted([{ data: null, error: null }, { data: { id: "item-1" }, error: null }]);

    const status = await captureFlashcard({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      wordId: "word-3",
      storyId: STORY_ID,
    });

    assert.equal(status, "added");
    const itemInsert = admin.writes()[0]!;
    assert.equal(itemInsert.table, "flashcard_items");
    assert.deepEqual(itemInsert.payload, {
      origin: "captured_word",
      surface: "dog",
      surface_key: "dog",
      sentence_text: "I like the dog.",
      sentence_key: "I like the dog.",
      spanish: "perro",
      word_id: "word-3",
      content: { text: "I like the ___.", answer: "dog" },
    });
    assert.deepEqual(user.writes()[0]!.payload, {
      user_id: "student-1",
      item_id: "item-1",
      source_story_id: STORY_ID,
    });
  });

  test("the same word in the same sentence is a no-op that keeps the schedule", async () => {
    const user = scripted([wordRow(3), storyRow, { data: { id: "state-1" }, error: null }]);
    const admin = scripted([{ data: { id: "item-1" }, error: null }]);

    const status = await captureFlashcard({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      wordId: "word-3",
      storyId: STORY_ID,
    });

    assert.equal(status, "exists");
    assert.equal(admin.writes().length, 0);
    assert.equal(user.writes().length, 0);
  });

  test("the same word in a different sentence is a second card", async () => {
    const user = scripted([wordRow(5), storyRow, { data: null, error: null }, { error: null }]);
    const admin = scripted([{ data: null, error: null }, { data: { id: "item-2" }, error: null }]);

    const status = await captureFlashcard({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      wordId: "word-5",
      storyId: STORY_ID,
    });

    assert.equal(status, "added");
    const payload = admin.writes()[0]!.payload as Record<string, unknown>;
    assert.equal(payload.surface_key, "dog");
    assert.equal(payload.sentence_key, "The dog is big.");
    assert.notEqual(payload.sentence_key, "I like the dog.");
  });

  test("a race on the shared item re-reads the winner", async () => {
    const user = scripted([wordRow(3), storyRow, { data: null, error: null }, { error: null }]);
    const admin = scripted([
      { data: null, error: null },
      { data: null, error: { message: "duplicate", code: "23505" } },
      { data: { id: "item-1" }, error: null },
    ]);

    const status = await captureFlashcard({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      wordId: "word-3",
      storyId: STORY_ID,
    });

    assert.equal(status, "added");
    assert.equal((user.writes()[0]!.payload as { item_id: string }).item_id, "item-1");
  });

  test("a double tap that loses the state insert reads as already saved", async () => {
    const user = scripted([
      wordRow(3),
      storyRow,
      { data: null, error: null },
      { error: { message: "duplicate", code: "23505" } },
    ]);
    const admin = scripted([{ data: { id: "item-1" }, error: null }]);

    const status = await captureFlashcard({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      wordId: "word-3",
      storyId: STORY_ID,
    });
    assert.equal(status, "exists");
  });

  test("a word with no Spanish is refused before any write", async () => {
    const user = scripted([
      { data: { ...wordRow(3).data, spanish_translation: "" }, error: null },
      storyRow,
    ]);
    const admin = scripted([]);

    await assert.rejects(
      () =>
        captureFlashcard({
          client: user.client,
          adminClient: admin.client,
          userId: "student-1",
          wordId: "word-3",
          storyId: STORY_ID,
        }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.code, "FLASHCARD_NO_TRANSLATION");
        assert.equal(error.statusCode, 422);
        return true;
      },
    );
    assert.equal(admin.calls.length, 0);
  });

  test("a word from another story is not found", async () => {
    const user = scripted([{ data: { ...wordRow(3).data, story_id: "other" }, error: null }]);
    const admin = scripted([]);
    await assert.rejects(
      () =>
        captureFlashcard({
          client: user.client,
          adminClient: admin.client,
          userId: "student-1",
          wordId: "word-3",
          storyId: STORY_ID,
        }),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});

describe("submitFlashcardAttempt", () => {
  const ITEM_ID = "33333333-3333-4333-8333-333333333333";

  function stateRow(overrides: Record<string, unknown> = {}) {
    return {
      id: "state-1",
      user_id: "student-1",
      item_id: ITEM_ID,
      rounds: 0,
      clean_recalls: 0,
      mcq_used: false,
      last_practiced_at: null,
      next_practice_at: null,
      status: "learning",
      graduated_at: null,
      updated_at: "2026-12-01T00:00:00.000Z",
      ...overrides,
    };
  }

  function itemRow(answer: string) {
    return {
      id: ITEM_ID,
      origin: "captured_word",
      surface: "put the meeting off",
      sentence_text: "She put the meeting off.",
      spanish: "posponer",
      level: null,
      tag_id: null,
      deck_slug: null,
      content: { text: "She ___.", answer },
      active: true,
      created_at: "2026-12-01T00:00:00.000Z",
    };
  }

  const counts = [
    { count: 0, error: null },
    { count: 0, error: null },
    { count: 1, error: null },
  ];

  test("the joined noun order is correct for a split phrasal verb", async () => {
    const user = scripted([
      { data: stateRow(), error: null },
      { data: itemRow("put the meeting off / put off the meeting"), error: null },
      ...counts,
    ]);
    const admin = scripted([{ error: null }, { error: null }]);

    const result = await submitFlashcardAttempt({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      itemId: ITEM_ID,
      answer: "Put off the meeting",
      now: NOW,
    });

    assert.deepEqual(result, {
      correct: true,
      graduated: false,
      collectionCount: 0,
      learningCount: 1,
    });
    const update = admin.writes()[0]!;
    assert.equal(update.table, "flashcard_state");
    assert.equal((update.payload as { rounds: number }).rounds, 1);
    assert.deepEqual(update.filters, [
      ["id", "state-1"],
      ["user_id", "student-1"],
    ]);
  });

  test("a miss returns the stored answer", async () => {
    const user = scripted([
      { data: stateRow(), error: null },
      { data: itemRow("turn it off"), error: null },
      ...counts,
    ]);
    const admin = scripted([{ error: null }, { error: null }]);

    const result = await submitFlashcardAttempt({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      itemId: ITEM_ID,
      answer: "turn off it",
      now: NOW,
    });

    assert.equal(result.correct, false);
    assert.equal(result.correct ? "" : result.expected, "turn it off");
  });

  test("the third clean recall graduates and logs it", async () => {
    const user = scripted([
      { data: stateRow({ rounds: 2, clean_recalls: 2 }), error: null },
      { data: itemRow("dog"), error: null },
      { count: 0, error: null },
      { count: 1, error: null },
      { count: 0, error: null },
    ]);
    const admin = scripted([{ error: null }, { error: null }, { error: null }]);

    const result = await submitFlashcardAttempt({
      client: user.client,
      adminClient: admin.client,
      userId: "student-1",
      itemId: ITEM_ID,
      answer: "dog",
      now: NOW,
    });

    assert.equal(result.graduated, true);
    assert.equal(result.collectionCount, 1);
    const events = admin
      .writes()
      .filter((write) => write.table === "learning_events")
      .map((write) => (write.payload as { event_type: string }).event_type);
    assert.deepEqual(events, ["flashcard_attempt", "flashcard_item_graduated"]);
  });

  test("a card outside the collection is refused before any write", async () => {
    const user = scripted([{ data: null, error: null }]);
    const admin = scripted([]);
    await assert.rejects(
      () =>
        submitFlashcardAttempt({
          client: user.client,
          adminClient: admin.client,
          userId: "student-1",
          itemId: ITEM_ID,
          answer: "dog",
          now: NOW,
        }),
      (error: unknown) => error instanceof AppError && error.code === "FLASHCARD_NOT_OWNED",
    );
    assert.equal(admin.calls.length, 0);
  });
});

describe("addErrorTagFlashcards", () => {
  test("adds only cards at the student's level", async () => {
    const admin = scripted([
      { data: [{ id: "tag-make" }], error: null },
      { data: [{ id: "card-1" }, { id: "card-2" }], error: null },
      { error: null },
    ]);

    const result = await addErrorTagFlashcards(admin.client, {
      userId: "student-1",
      tagNames: ["make_vs_do"],
      level: "pre-intermediate",
    });

    assert.deepEqual(result, { added: 2 });
    const itemQuery = admin.calls[1]!;
    assert.ok(itemQuery.filters.some(([column, value]) => column === "level" && value === "pre_int"));
    assert.deepEqual(admin.calls[2]!.payload, [
      { user_id: "student-1", item_id: "card-1" },
      { user_id: "student-1", item_id: "card-2" },
    ]);
  });

  test("no classroom level or a beginner adds nothing and reads nothing", async () => {
    for (const level of [null, "beginner"] as const) {
      const admin = scripted([]);
      const result = await addErrorTagFlashcards(admin.client, {
        userId: "student-1",
        tagNames: ["make_vs_do"],
        level,
      });
      assert.deepEqual(result, { added: 0 });
      assert.equal(admin.calls.length, 0);
    }
  });

  test("a failed insert is logged, not thrown", async (t) => {
    t.mock.method(console, "error", () => {});
    const admin = scripted([
      { data: [{ id: "tag-make" }], error: null },
      { data: [{ id: "card-1" }], error: null },
      { error: { message: "boom" } },
    ]);
    const result = await addErrorTagFlashcards(admin.client, {
      userId: "student-1",
      tagNames: ["make_vs_do"],
      level: "intermediate",
    });
    assert.deepEqual(result, { added: 0 });
  });

  test("a thrown client error is logged, not thrown", async (t) => {
    t.mock.method(console, "error", () => {});
    const broken = {
      from() {
        throw new Error("network down");
      },
    } as unknown as SupabaseClient;
    const result = await addErrorTagFlashcards(broken, {
      userId: "student-1",
      tagNames: ["make_vs_do"],
      level: "intermediate",
    });
    assert.deepEqual(result, { added: 0 });
  });
});
