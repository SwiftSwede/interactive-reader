import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  addPresentationVocabItem,
  adjacentPresentationStep,
  classAnswerForQuestion,
  defaultPresentationStep,
  encodePresentationStep,
  mapPresentationPromptRow,
  parsePresentationSegments,
  parsePresentationStep,
  presentationChoiceCorrect,
  presentationOptionLetter,
  presentationStepList,
  presentationTfLabel,
  remotePresentationStep,
  removePresentationVocabItem,
  resolvePresentationStep,
  segmentCycleIndex,
  serializePresentationSegments,
  stripPresentationText,
  upsertClassAnswer,
} from "./presentation";
import { youtubeStartSeconds } from "./youtube-sync";

describe("presentation steps", () => {
  const prompt = mapPresentationPromptRow({
    id: "p1",
    title: "Paris",
    level: "intermediate",
    theme: "Paris, France",
    warmup_question: "Have you ever been to Paris?",
    created_at: "2026-09-05T00:00:00Z",
    segments: [
      {
        id: 1,
        youtube_url: "https://www.youtube.com/watch?v=WoOEWvhj_0M",
        title: "Part 1",
        vocabulary: [
          { english: "Neat", spanish: "ordenado" },
          { english: "Cramped", spanish: "estrecho" },
          { english: "Barred from", spanish: "prohibido de" },
        ],
        comprehension_questions: [
          { id: 1, question: "How tall?", answer: "37 meters" },
        ],
      },
      {
        id: 2,
        youtube_url: "https://www.youtube.com/watch?v=TfI9nEKdGfg&t=417s",
        title: null,
        vocabulary: [
          {
            english: "Quintessential",
            spanish: "por excelencia",
            example_sentence: "The arepa is quintessential Colombian food.",
          },
        ],
        comprehension_questions: [
          { id: 1, question: "Breakfast?", answer: "Local bakery" },
        ],
      },
    ],
  });

  it("parses segments and vocab", () => {
    assert.equal(prompt.segments.length, 2);
    assert.equal(
      prompt.segments[1].vocabulary[0].exampleSentence?.includes("arepa"),
      true
    );
  });

  it("keeps segment array order instead of sorting by id", () => {
    const reversed = parsePresentationSegments([
      {
        id: 2,
        youtube_url: "https://www.youtube.com/watch?v=TfI9nEKdGfg",
        title: "Later id first",
        vocabulary: [{ english: "Hello", spanish: "hola" }],
        comprehension_questions: [{ id: 1, question: "Q", answer: "A" }],
      },
      {
        id: 1,
        youtube_url: "https://www.youtube.com/watch?v=WoOEWvhj_0M",
        title: "Earlier id second",
        vocabulary: [{ english: "Bye", spanish: "adios" }],
        comprehension_questions: [{ id: 1, question: "Q2", answer: "A2" }],
      },
    ]);
    assert.equal(reversed[0].id, 2);
    assert.equal(reversed[1].id, 1);
  });

  it("sorts vocabulary A to Z by English", () => {
    assert.deepEqual(
      prompt.segments[0].vocabulary.map((item) => item.english),
      ["Barred from", "Cramped", "Neat"]
    );
  });

  it("inserts a new vocab item in A to Z order", () => {
    const next = addPresentationVocabItem(prompt.segments[0].vocabulary, {
      english: "Appoint",
      spanish: "nombrar",
      exampleSentence: null,
    });
    assert.deepEqual(
      next?.map((item) => item.english),
      ["Appoint", "Barred from", "Cramped", "Neat"]
    );
  });

  it("refuses a duplicate English word", () => {
    assert.equal(
      addPresentationVocabItem(prompt.segments[0].vocabulary, {
        english: "neat",
        spanish: "ordenado",
        exampleSentence: null,
      }),
      null
    );
  });

  it("removes a vocab item by English", () => {
    const next = removePresentationVocabItem(
      prompt.segments[0].vocabulary,
      "Cramped"
    );
    assert.deepEqual(
      next.map((item) => item.english),
      ["Barred from", "Neat"]
    );
  });

  it("starts at warmup when present", () => {
    const first = defaultPresentationStep(prompt);
    assert.equal(encodePresentationStep(first), "warmup");
  });

  it("walks warmup then each segment cycle then done", () => {
    const steps = presentationStepList(prompt);
    assert.equal(encodePresentationStep(steps[0]), "warmup");
    assert.equal(encodePresentationStep(steps[1]), "1:vocab");
    assert.equal(encodePresentationStep(steps[5]), "2:vocab");
    assert.equal(encodePresentationStep(steps[steps.length - 1]), "done");
    const next = adjacentPresentationStep({ kind: "warmup" }, prompt, 1);
    assert.equal(next && encodePresentationStep(next), "1:vocab");
  });

  it("falls back to a valid step", () => {
    const step = parsePresentationStep("9:video", prompt);
    assert.equal(encodePresentationStep(step), "warmup");
  });

  it("ignores incomplete remote payloads so video ticks cannot reset the step", () => {
    assert.equal(remotePresentationStep(undefined, prompt), null);
    assert.equal(remotePresentationStep(null, prompt), null);
    assert.equal(remotePresentationStep("", prompt), null);
    assert.equal(
      encodePresentationStep(remotePresentationStep("2:vocab", prompt)!),
      "2:vocab"
    );
  });

  it("maps cycle indexes", () => {
    assert.equal(segmentCycleIndex({ kind: "video", segmentId: 1 }), 2);
  });

  it("strips html from input", () => {
    assert.equal(stripPresentationText("<b>37</b> meters"), "37 meters");
  });

  it("upserts a class answer per question without dropping the others", () => {
    const first = upsertClassAnswer([], {
      segmentId: 1,
      questionId: 1,
      text: "Driving",
      ready: false,
    });
    const both = upsertClassAnswer(first, {
      segmentId: 1,
      questionId: 2,
      text: "Magical realism",
      ready: true,
    });
    const updated = upsertClassAnswer(both, {
      segmentId: 1,
      questionId: 1,
      text: "Driving to Acapulco",
      ready: true,
    });
    assert.equal(classAnswerForQuestion(updated, 1, 1)?.text, "Driving to Acapulco");
    assert.equal(classAnswerForQuestion(updated, 1, 1)?.ready, true);
    assert.equal(classAnswerForQuestion(updated, 1, 2)?.ready, true);
    assert.equal(classAnswerForQuestion(updated, 2, 1), null);
  });

  it("keeps an old open question identical aside from the open type", () => {
    const question = prompt.segments[0].comprehensionQuestions[0];
    assert.equal(question.type, "open");
    assert.equal(question.question, "How tall?");
    assert.equal(question.answer, "37 meters");
    assert.equal(question.options, undefined);
    const saved = serializePresentationSegments(prompt.segments) as Array<{
      comprehension_questions: Record<string, unknown>[];
    }>;
    assert.deepEqual(saved[0].comprehension_questions[0], {
      id: 1,
      question: "How tall?",
      answer: "37 meters",
    });
  });
});

describe("presentation closed questions", () => {
  const prompt = mapPresentationPromptRow({
    id: "p2",
    title: "History of Christmas",
    level: "intermediate",
    theme: "History of Christmas",
    warmup_question: null,
    created_at: "2026-12-08T00:00:00Z",
    segments: [
      {
        id: 1,
        youtube_url: "https://www.youtube.com/watch?v=4wmp0HPCOxk",
        title: "Part 1",
        vocabulary: [{ english: "Log", spanish: "leña" }],
        comprehension_questions: [
          {
            id: 1,
            type: "mc",
            question: "Where was Jul?",
            options: ["Norse regions", "Hispanic regions"],
            correct_option: 0,
          },
          {
            id: 2,
            type: "mc",
            question: "Broken",
            options: ["Only one"],
            correct_option: 0,
            answer: "Only one",
          },
          {
            id: 3,
            type: "tf",
            question: "Mistletoe is a parasitic plant.",
            answer: "true",
          },
          {
            id: 4,
            type: "tf",
            question: "Missing verdict",
            answer: "maybe",
          },
        ],
      },
    ],
  });

  it("derives the mc answer and letters the options", () => {
    const question = prompt.segments[0].comprehensionQuestions[0];
    assert.equal(question.type, "mc");
    assert.equal(question.answer, "Norse regions");
    assert.equal(question.correctOption, 0);
    assert.equal(presentationOptionLetter(0), "A)");
    assert.equal(presentationOptionLetter(2), "C)");
    assert.equal(presentationChoiceCorrect(question, "norse regions"), true);
    assert.equal(presentationChoiceCorrect(question, "Hispanic regions"), false);
  });

  it("drops a malformed mc row and normalizes a tf verdict", () => {
    const questions = prompt.segments[0].comprehensionQuestions;
    assert.deepEqual(
      questions.map((item) => item.id),
      [1, 3]
    );
    assert.equal(questions[1].answer, "True");
    assert.equal(presentationTfLabel("True"), "True");
    assert.equal(presentationTfLabel("False"), "False");
    assert.equal(presentationChoiceCorrect(questions[1], "True"), true);
    assert.equal(presentationChoiceCorrect(questions[1], "False"), false);
  });

  it("writes mc and tf fields back without a score", () => {
    const saved = serializePresentationSegments(prompt.segments) as Array<{
      comprehension_questions: Record<string, unknown>[];
    }>;
    assert.deepEqual(saved[0].comprehension_questions, [
      {
        id: 1,
        question: "Where was Jul?",
        answer: "Norse regions",
        type: "mc",
        options: ["Norse regions", "Hispanic regions"],
        correct_option: 0,
      },
      {
        id: 3,
        question: "Mistletoe is a parasitic plant.",
        answer: "True",
        type: "tf",
      },
    ]);
    const blob = JSON.stringify(saved);
    assert.equal(blob.includes("score"), false);
    assert.equal(blob.includes("%"), false);
  });

  it("skips the question preview when every question is multiple choice or true/false", () => {
    const steps = presentationStepList(prompt).map(encodePresentationStep);
    assert.deepEqual(steps, ["1:vocab", "1:video", "1:answers", "done"]);
    assert.equal(
      encodePresentationStep(
        resolvePresentationStep({ kind: "questions", segmentId: 1 }, prompt)
      ),
      "1:video"
    );
  });
});

describe("youtubeStartSeconds", () => {
  it("reads t= seconds", () => {
    assert.equal(
      youtubeStartSeconds("https://www.youtube.com/watch?v=abc&t=417s"),
      417
    );
  });

  it("reads t= minutes", () => {
    assert.equal(
      youtubeStartSeconds("https://www.youtube.com/watch?v=abc&t=6m57s"),
      417
    );
  });

  it("starts at zero when the URL has no t=", () => {
    assert.equal(
      youtubeStartSeconds("https://www.youtube.com/watch?v=n2S2Neswudw"),
      0
    );
  });
});
