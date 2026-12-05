import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { MCW_DECK_SLUG, deckSeedRows, errorTagSeedRows } from "./flashcard-seed";
import { parseDrillMarkdown } from "./parse-drill-content";

function parsedFile(name: string) {
  const file = path.join(process.cwd(), "docs/drill-content", name);
  return parseDrillMarkdown(readFileSync(file, "utf8"), name);
}

test("make_vs_do cloze lines become 12 error cards with the shape the CHECK needs", () => {
  const rows = errorTagSeedRows(parsedFile("make-vs-do.md"), "tag-make");
  assert.equal(rows.length, 12);
  for (const row of rows) {
    assert.equal(row.origin, "error_tag");
    assert.equal(row.tag_id, "tag-make");
    assert.ok(row.level === "pre_int" || row.level === "int");
    assert.ok(row.sentence_key.includes("___"));
    assert.ok(!row.sentence_text.includes("___"));
    assert.deepEqual(Object.keys(row.content).sort(), ["answer", "text"]);
  }
  assert.equal(rows[0]!.sentence_text, "I need to make a decision about my job this week.");
});

test("a choose-the-English line with no blank is skipped", () => {
  const rows = errorTagSeedRows(parsedFile("age-expression.md"), "tag-age");
  assert.equal(rows.length, 5);
  assert.ok(rows.every((row) => row.content.text.includes("___")));
});

test("deck rows keep one row per word and leave Spanish out", () => {
  const rows = deckSeedRows(
    [
      { word: "dog", spanish: null, image: "dog.jpg", audio: "dog.mp3" },
      { word: " Dog ", spanish: null, image: "other.jpg", audio: null },
      { word: "cat", spanish: null, image: null, audio: null },
    ],
    MCW_DECK_SLUG,
  );
  assert.deepEqual(rows, [
    {
      origin: "deck",
      surface: "dog",
      surface_key: "dog",
      deck_slug: "mcw-beginner",
      content: { image: "dog.jpg", audio: "dog.mp3" },
      active: true,
    },
    {
      origin: "deck",
      surface: "cat",
      surface_key: "cat",
      deck_slug: "mcw-beginner",
      content: {},
      active: true,
    },
  ]);
  assert.ok(rows.every((row) => !("spanish" in row)));
});
