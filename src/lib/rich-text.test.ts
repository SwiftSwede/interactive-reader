import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  isLetterClose,
  isLetterOpen,
  parseRichBody,
  richPlainText,
  stripInlineMarkers,
} from "./rich-text";

describe("stripInlineMarkers", () => {
  test("strips underline before bold before italic", () => {
    assert.deepEqual(stripInlineMarkers("__really__"), {
      text: "really",
      styles: ["u"],
    });
    assert.deepEqual(stripInlineMarkers("**really**"), {
      text: "really",
      styles: ["strong"],
    });
    assert.deepEqual(stripInlineMarkers("*really*"), {
      text: "really",
      styles: ["em"],
    });
  });

  test("strips one pair only, including punctuation inside the markers", () => {
    assert.deepEqual(stripInlineMarkers("**Dear,**"), {
      text: "Dear,",
      styles: ["strong"],
    });
    assert.deepEqual(stripInlineMarkers("*Fine!*"), {
      text: "Fine!",
      styles: ["em"],
    });
  });

  test("does not strip a movie-talk scene break", () => {
    assert.deepEqual(stripInlineMarkers("***"), {
      text: "***",
      styles: [],
    });
    assert.deepEqual(stripInlineMarkers("**"), {
      text: "**",
      styles: [],
    });
  });

  test("leaves a token alone when the marker does not wrap the whole token", () => {
    assert.deepEqual(stripInlineMarkers("**really**,"), {
      text: "**really**,",
      styles: [],
    });
    assert.deepEqual(stripInlineMarkers("plain"), {
      text: "plain",
      styles: [],
    });
  });
});

describe("letter fences", () => {
  test("matches the fence lines after trim", () => {
    assert.equal(isLetterOpen("  [[letter]]"), true);
    assert.equal(isLetterClose("[[/letter]]  "), true);
    assert.equal(isLetterOpen("[[letter]] extra"), false);
    assert.equal(isLetterClose("[[letter]]"), false);
  });

  test("parses a letter block and drops plain blank lines", () => {
    const segments = parseRichBody(
      "Hello.\n\n[[letter]]\nDear Santa,\n\nJesse\n[[/letter]]\nBye."
    );
    assert.deepEqual(segments, [
      { kind: "plain", line: "Hello." },
      { kind: "letter", lines: ["Dear Santa,", "Jesse"] },
      { kind: "plain", line: "Bye." },
    ]);
  });

  test("keeps song blank lines when asked", () => {
    const segments = parseRichBody("one\n\ntwo", { preserveBlankLines: true });
    assert.deepEqual(segments, [
      { kind: "plain", line: "one" },
      { kind: "plain", line: "" },
      { kind: "plain", line: "two" },
    ]);
  });
});

describe("richPlainText", () => {
  test("drops fences and strips markers without shifting the other tokens", () => {
    const plain = richPlainText(
      "She said **hello** to *him.*\n[[letter]]\nDear Santa,\n__please__ come.\n[[/letter]]\n***"
    );
    assert.equal(
      plain,
      "She said hello to him.\nDear Santa,\nplease come.\n***"
    );
  });
});
