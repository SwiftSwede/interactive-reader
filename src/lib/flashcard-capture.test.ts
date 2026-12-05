import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answersMatch } from "./drills";
import {
  buildCaptureCard,
  captureKind,
  sentenceKey,
  surfaceKey,
} from "./flashcard-capture";

function card(bodyText: string, tappedPosition: number, positions = [tappedPosition]) {
  return buildCaptureCard({ bodyText, kind: "story", tappedPosition, positions });
}

describe("buildCaptureCard", () => {
  test("blanks one word inside its own sentence", () => {
    const result = card("I saw a big dog. It ran away.", 4);
    assert.ok(result);
    assert.equal(result.target, "dog");
    assert.equal(result.answer, "dog");
    assert.equal(result.sentence, "I saw a big dog.");
    assert.equal(result.clozeText, "I saw a big ___.");
  });

  test("keeps quotes and commas outside the blank", () => {
    const result = card('"Hello," she said. Then she sat down.', 0);
    assert.ok(result);
    assert.equal(result.target, "Hello");
    assert.equal(result.before, '"');
    assert.equal(result.clozeText, '"___," she said.');
  });

  test("a punctuation-only token has no card", () => {
    assert.equal(card("He waited — then he left.", 2), null);
  });

  test("a position past the text has no card", () => {
    assert.equal(card("Short text.", 9), null);
  });

  test("expression positions in another sentence are ignored", () => {
    const result = card("I saw a dog. The dog ran.", 3, [3, 6]);
    assert.ok(result);
    assert.equal(result.target, "dog");
    assert.equal(result.sentence, "I saw a dog.");
  });

  test("a split phrasal verb with a noun object accepts both orders", () => {
    const result = card("She put the meeting off. Then she left.", 1, [1, 4]);
    assert.ok(result);
    assert.equal(result.target, "put the meeting off");
    assert.equal(result.clozeText, "She ___.");
    assert.equal(result.answer, "put the meeting off / put off the meeting");
    assert.equal(answersMatch([result.answer], "put the meeting off"), true);
    assert.equal(answersMatch([result.answer], "Put off the meeting."), true);
    assert.equal(answersMatch([result.answer], "put off"), false);
    assert.equal(result.object, "the meeting");
  });

  test("a pronoun object accepts only the grammatical order", () => {
    const result = card("Please turn it off now.", 1, [1, 3]);
    assert.ok(result);
    assert.equal(result.answer, "turn it off");
    assert.equal(answersMatch([result.answer], "turn it off"), true);
    assert.equal(answersMatch([result.answer], "turn off it"), false);
    assert.equal(result.object, "it");
  });

  test("a joined phrasal verb blanks only the verb and particle", () => {
    const result = card("She put off the meeting.", 1, [1, 2]);
    assert.ok(result);
    assert.equal(result.target, "put off");
    assert.equal(result.answer, "put off");
    assert.equal(result.clozeText, "She ___ the meeting.");
    assert.equal(result.object, null);
  });
});

describe("keys", () => {
  test("sentence key ignores spacing and curly quotes, keeps case", () => {
    assert.equal(sentenceKey("  It’s  a dog. "), "It's a dog.");
    assert.notEqual(sentenceKey("It's a dog."), sentenceKey("it's a dog."));
  });

  test("surface key is lowercase", () => {
    assert.equal(surfaceKey(" Put  Off "), "put off");
  });

  test("captureKind maps unknown kinds to story", () => {
    assert.equal(captureKind("dialogue"), "dialogue");
    assert.equal(captureKind("video_summary"), "story");
    assert.equal(captureKind(null), "story");
  });
});
