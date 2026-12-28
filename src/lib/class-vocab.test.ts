import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answersMatch } from "./drills";
import {
  blankWord,
  classVocabIdsToSave,
  classVocabSourceLabel,
  classWriteDecision,
  draftFromImport,
  examFillDrafts,
  examTranslationDrafts,
  parseImportPayload,
  presentationDraft,
  resolveImportSentence,
  sentenceAround,
  classVocabStepVisible,
  showStudentClassVocab,
  showTeacherClassVocab,
  stepsWithClassVocab,
  toggleClassVocabPick,
  translationDraft,
} from "./class-vocab";
import { writingStepList, type WritingStepFields } from "./writing";

describe("class vocab visibility", () => {
  test("students see the step only after class, and only with a card", () => {
    assert.equal(showStudentClassVocab({ phase: "after", cardCount: 0 }), false);
    assert.equal(showStudentClassVocab({ phase: "live", cardCount: 2 }), false);
    assert.equal(showStudentClassVocab({ phase: "after", cardCount: 1 }), true);
  });

  test("the teacher list needs a session and is hidden in student preview", () => {
    assert.equal(showTeacherClassVocab({ sessionId: "s", preview: false }), true);
    assert.equal(showTeacherClassVocab({ sessionId: "s", preview: true }), false);
    assert.equal(showTeacherClassVocab({ sessionId: null, preview: false }), false);
  });

  test("preview hides the step for both roles", () => {
    assert.equal(
      classVocabStepVisible({
        isTeacher: true,
        preview: true,
        sessionId: "s",
        phase: "live",
        cardCount: 0,
      }),
      false,
    );
    assert.equal(
      classVocabStepVisible({
        isTeacher: true,
        preview: false,
        sessionId: "s",
        phase: "live",
        cardCount: 0,
      }),
      true,
    );
  });
});

describe("stepsWithClassVocab", () => {
  const writingFields: WritingStepFields = {
    level: "intermediate",
    structureLesson: null,
    rubricText: null,
    exampleParagraph: null,
  };
  const writingBase = writingStepList(writingFields);
  const conversationBase = [{ id: "talk", label: "Conversación" }];

  test("students get the writing step only after class, and only with a card", () => {
    assert.deepEqual(
      stepsWithClassVocab(writingBase, {
        isTeacher: false,
        preview: false,
        sessionId: "s",
        phase: "after",
        cardCount: 1,
      }).map((step) => step.id),
      ["preguntas", "escribir", "revision", "class_vocab"],
    );
    assert.equal(
      stepsWithClassVocab(writingBase, {
        isTeacher: false,
        preview: false,
        sessionId: "s",
        phase: "live",
        cardCount: 2,
      }).some((step) => step.id === "class_vocab"),
      false,
    );
    assert.equal(
      stepsWithClassVocab(writingBase, {
        isTeacher: false,
        preview: false,
        sessionId: "s",
        phase: "after",
        cardCount: 0,
      }).some((step) => step.id === "class_vocab"),
      false,
    );
  });

  test("the teacher writing step needs a session, including an empty list", () => {
    assert.equal(
      stepsWithClassVocab(writingBase, {
        isTeacher: true,
        preview: false,
        sessionId: "s",
        phase: "live",
        cardCount: 0,
      }).at(-1)?.id,
      "class_vocab",
    );
    assert.equal(
      stepsWithClassVocab(writingBase, {
        isTeacher: true,
        preview: true,
        sessionId: "s",
        phase: "live",
        cardCount: 0,
      }).some((step) => step.id === "class_vocab"),
      false,
    );
  });

  test("conversation uses the same visibility rules", () => {
    assert.deepEqual(
      stepsWithClassVocab(conversationBase, {
        isTeacher: false,
        preview: false,
        sessionId: "s",
        phase: "after",
        cardCount: 1,
      }).map((step) => step.id),
      ["talk", "class_vocab"],
    );
    assert.deepEqual(
      stepsWithClassVocab(conversationBase, {
        isTeacher: false,
        preview: false,
        sessionId: "s",
        phase: "live",
        cardCount: 3,
      }).map((step) => step.id),
      ["talk"],
    );
    assert.equal(
      stepsWithClassVocab(conversationBase, {
        isTeacher: true,
        preview: false,
        sessionId: "s",
        phase: "before",
        cardCount: 0,
      }).at(-1)?.id,
      "class_vocab",
    );
  });
});

describe("class vocab writes", () => {
  test("a hidden card is not inserted again", () => {
    assert.equal(classWriteDecision(null), "insert");
    assert.equal(classWriteDecision({ active: true }), "exists");
    assert.equal(classWriteDecision({ active: false }), "hidden");
  });

  test("the same import twice does not plan a second insert", () => {
    const first = classWriteDecision(null);
    const second = classWriteDecision({ active: true });
    assert.equal(first, "insert");
    assert.equal(second, "exists");
  });
});

describe("presentation and exam drafts", () => {
  test("a presentation row without an example sentence is skipped", () => {
    assert.equal(
      presentationDraft({ english: "swerve", spanish: "dar un volantazo", exampleSentence: null }),
      null,
    );
  });

  test("a presentation row blanks the word inside its example", () => {
    const draft = presentationDraft({
      english: "swerved",
      spanish: "dio un volantazo",
      exampleSentence: "He swerved to avoid the duck.",
    });
    assert.equal(draft?.content.text, "He ___ to avoid the duck.");
    assert.equal(draft?.spanish, "dio un volantazo");
  });

  test("an exam blank without English is skipped, and a sibling stays filled", () => {
    const { drafts, skipped } = examFillDrafts([
      {
        sentence: "He (mejoró) his English by (viendo) movies.",
        slots: [
          {
            spanishWord: "mejoró",
            expectedEnglish: "improved",
            acceptableVariations: ["got better"],
          },
          { spanishWord: "viendo", expectedEnglish: null, acceptableVariations: [] },
        ],
      },
    ]);
    assert.equal(skipped, 1);
    assert.equal(drafts.length, 1);
    assert.equal(drafts[0]?.content.text, "He ___ his English by (viendo) movies.");
    assert.equal(drafts[0]?.content.answer, "improved / got better");
  });

  test("a translation card grades each alternative", () => {
    const draft = translationDraft({
      spanish: "Mejoró su inglés viendo películas.",
      acceptedEnglish: ["He improved his English by watching movies."],
      acceptableVariations: ["He got better at English by watching movies."],
    });
    assert.equal(draft?.format, "translation");
    const answer = String(draft?.content.answer);
    assert.equal(
      answersMatch([answer], "He got better at English by watching movies."),
      true,
    );
    assert.equal(answersMatch([answer], "He improved nothing."), false);
  });

  test("exam translation rows without English are skipped", () => {
    const { drafts, skipped } = examTranslationDrafts([
      { spanish: "Hola.", acceptedEnglish: [] },
      { spanish: "Adiós.", acceptedEnglish: ["Bye."] },
    ]);
    assert.equal(skipped, 1);
    assert.equal(drafts[0]?.sentence, "Bye.");
  });
});

describe("import payload", () => {
  test("a bad row is skipped and a good cloze row becomes a card", () => {
    const parsed = parseImportPayload([
      { word: "duck" },
      {
        word: "duck",
        spanish: "pato",
        sentence: "A duck crossed the road.",
        format: "cloze",
        session: { session_id: "11111111-1111-4111-8111-111111111111" },
      },
    ]);
    assert.equal(parsed.errors.length, 1);
    assert.equal(parsed.rows.length, 1);
    const draft = draftFromImport(parsed.rows[0]!);
    assert.equal(draft?.content.text, "A ___ crossed the road.");
  });

  test("sentence_translation keeps the label, the Spanish, and the English", () => {
    const draft = draftFromImport({
      word: "by + gerund",
      spanish: "Mejoró su inglés viendo películas.",
      sentence: "He improved his English by watching movies.",
      format: "sentence_translation",
      session: { course_id: "c", date: "2026-12-08" },
    });
    assert.equal(draft?.surface, "by + gerund");
    assert.equal(draft?.format, "translation");
    assert.equal(draft?.content.prompt, "Mejoró su inglés viendo películas.");
  });
});

describe("sentenceAround", () => {
  test("keeps the English sentence that holds the selection", () => {
    const sentence = sentenceAround(
      "He swerved to avoid it. A rock made the trailer jump.",
      "swerved",
    );
    assert.equal(sentence, "He swerved to avoid it.");
  });

  test("blankWord does not match inside a longer word", () => {
    assert.equal(blankWord("The category is clear.", "cat"), null);
  });
});

describe("class vocab selection", () => {
  const cards = [
    { id: "a", saved: false },
    { id: "b", saved: false },
    { id: "owned", saved: true },
  ];

  test("a checkbox tap only changes the selection", () => {
    const picked = toggleClassVocabPick(new Set(), "a", false);
    assert.deepEqual([...picked], ["a"]);
    assert.deepEqual(classVocabIdsToSave(picked, cards), ["a"]);
    assert.equal(toggleClassVocabPick(picked, "owned", true).has("owned"), false);
  });

  test("confirm saves every checked card, and a second confirm adds nothing", () => {
    const picked = toggleClassVocabPick(toggleClassVocabPick(new Set(), "a", false), "b", false);
    assert.deepEqual(classVocabIdsToSave(picked, cards), ["a", "b"]);
    const after = cards.map((card) =>
      card.id === "a" || card.id === "b" ? { ...card, saved: true } : card,
    );
    assert.deepEqual(classVocabIdsToSave(picked, after), []);
  });
});

describe("import sentence and source", () => {
  const story = "Mr Bean grabs the turkey. Then he can grab the box.";

  test("an empty sentence takes the verbatim story sentence", () => {
    const resolved = resolveImportSentence({
      word: "grab",
      sentence: "",
      bodyText: story,
      kind: "story",
    });
    assert.equal(resolved.sentence, "Then he can grab the box.");
    assert.equal(resolved.log, null);
  });

  test("a written sentence stays verbatim", () => {
    const resolved = resolveImportSentence({
      word: "slots",
      sentence: "There weren't any open slots this week.",
      bodyText: story,
      kind: "story",
    });
    assert.equal(resolved.sentence, "There weren't any open slots this week.");
  });

  test("an inflection with no supplied sentence is skipped and logged", () => {
    const resolved = resolveImportSentence({
      word: "grab",
      sentence: "  ",
      bodyText: "Mr Bean grabs the turkey.",
      kind: "story",
    });
    assert.equal(resolved.sentence, null);
    assert.match(resolved.log ?? "", /grabs/);
  });

  test("source is optional, and a bad source is an error", () => {
    const parsed = parseImportPayload([
      {
        word: "duck",
        spanish: "pato",
        format: "cloze",
        session: { session_id: "11111111-1111-4111-8111-111111111111" },
      },
      {
        word: "slots",
        spanish: "cupos",
        sentence: "There weren't any open slots this week.",
        format: "cloze",
        source: "conversation",
        session: { session_id: "11111111-1111-4111-8111-111111111111" },
      },
      {
        word: "nope",
        spanish: "no",
        sentence: "Nope.",
        format: "cloze",
        source: "chat",
        session: { session_id: "11111111-1111-4111-8111-111111111111" },
      },
    ]);
    assert.equal(parsed.rows[0]?.source, undefined);
    assert.equal(parsed.rows[0]?.sentence, "");
    assert.equal(parsed.rows[1]?.source, "conversation");
    assert.equal(parsed.errors.length, 1);
    assert.equal(classVocabSourceLabel("conversation"), "De la conversación");
    assert.equal(classVocabSourceLabel("lesson"), "De la clase");
    assert.equal(classVocabSourceLabel(null), null);
  });
});
