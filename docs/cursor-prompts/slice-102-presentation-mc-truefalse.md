# Slice 102: Presentation multiple choice + true/false questions

If the PRD slice number 102 is already taken, use the next free number and note it here.

## What

Intermediate Class 3 presentations (kind `presentation`, `presentation_prompts` catalog) currently support one question shape per segment: an open comprehension question with a text answer (`{ id, question, answer }` inside `segments` JSONB, parsed by `parseQuestions` in `src/lib/presentation.ts`).

Kyle's December deck "History of Christmas" adds two more question shapes:

1. **Multiple choice** (deck slide "Part 1 (Multiple Choice)"): a question plus options A-D plus the correct option.
2. **True or false** (deck slide "Part 3 (True or False)"): a statement plus a true/false verdict.

This slice extends the question model, parser, seeder, and the `PresentationPlayer` questions/answers steps to render and reveal them. **No migration**: `segments` is JSONB and the new fields are optional per question.

## Data model (JSONB, additive, backward compatible)

A question inside `segment.comprehension_questions` becomes:

```jsonc
{
  "id": 1,
  "question": "In which part of the world was the winter celebration known as Jul?",
  "answer": "Norse regions",          // unchanged meaning: the revealed answer text
  // NEW optional fields:
  "type": "mc",                       // "open" (default/absent) | "mc" | "tf"
  "options": ["Norse regions", "Hispanic regions", "Muslim regions", "Slavic regions"], // mc only
  "correct_option": 0                 // mc only, 0-based index into options
  // tf questions carry no options/correct_option: answer text is "True" or "False"
}
```

Rules:

- `type` absent or `"open"` → existing behavior exactly (open question, typed response).
- `type: "mc"` → `options` (2-6 strings) and `correct_option` (0-based int) required. `answer` stays the readable answer text (for the teacher editor and the reveal), and must equal `options[correct_option]` when both are present; the parser tolerates a missing `answer` by deriving it from `options[correct_option]` rather than dropping the question (do NOT keep the current `!answer → skip` drop for mc/tf rows).
- `type: "tf"` → no options. `answer` is the string `"True"` or `"False"` (the parser normalizes case).
- Mixed question types inside one segment are allowed and expected (Part 1 of the deck has only MC; other parts mix).
- `parseQuestions` returns the new fields on `PresentationQuestion` (`src/types` too). Old rows without the new fields must parse identically to today (regression guard).

## Rendering (PresentationPlayer)

Questions step (student):

- Open questions: unchanged (text input, debounced save into `presentation_responses`).
- MC questions: render the options as large tap targets in order, lettered A) B) C) D) (then E) F) if ever >4). Tapping an option selects it (radio behavior, one active), persists as `response_text` = the option text, and broadcasts through the existing realtime answer channel exactly like a typed answer today. Typing is not offered.
- TF questions: two buttons, `Verdadero` and `Falso` (Spanish UI copy, accents mandatory). Same select/persist/broadcast behavior; `response_text` = `Verdadero` / `Falso`.
- Teacher view: taps broadcast the same way (existing class-answer path).
- Reveal (teacher `answers` step / existing reveal flow): for MC, highlight the correct option (letter + text) and mark the student's selection right/wrong with quiet styling; for TF, show `Verdadero` / `Falso` with the verdict. **No scores, no percentage, no gradebook** (brand pillar: effort and reveal, never grades).
- Review mode / logged-out: same rendering, reveal gated by the existing mechanism.

## Seeder

- `scripts/seed-presentation.ts`: extend `QuestionSeed` with the optional fields and add the new PRESENTATIONS entry from the appendix below, `slug: "history-of-christmas"`, `level: "intermediate"`, `theme: "History of Christmas"`, warmup question from the deck.
- Upsert stays idempotent by title+level. Re-seeding a lesson with responses still requires `--force` (existing guard).
- `src/lib/content-editor.ts` and `/teacher/content` presentation editing must not drop the new fields when a teacher edits other fields (read-modify-write of the whole segments JSON, not a re-projection onto the old shape).

## Copy rules

- Spanish UI copy carries written accents (`Verdadero`, `Falso`, `Respuesta correcta` etc.), NO em dashes, 375px-first.
- Option letters are `A)` style like the deck, not bare `A`.

## Tests

- `src/lib/presentation.test.ts`: parser accepts mc/tf/open rows, derives mc answer from `options[correct_option]`, normalizes tf answers, drops malformed mc (missing options), keeps old rows identical.
- Player: options render lettered, one-selection radio, reveal highlights correct option, no score anywhere.

## Merge danger

LOW. JSONB additive fields, no migration, no Stripe/purchases. One-way risk: a teacher-editor save that strips the new fields would silently downgrade MC rows to open questions, hence the content-editor guard above.

## Plan-review decisions (Kyle ratifies here)

1. MC/TF selections persist as `response_text` and reuse the existing reveal flow, no scoring anywhere. (Ratified default per brand pillar.)
2. TF buttons read `Verdadero` / `Falso`.
3. Mixed question types per segment allowed.
4. TF answers store `"True"` / `"False"` in data (English), rendered Spanish.

## Appendix: PRESENTATIONS entry content (deck transcription, answers AI-drafted for Kyle's review)

Vocabulary entries are `English=Spanish` exactly as in the deck (do not alphabetize by hand; the parser sorts). Questions carry `type` fields. Answers marked `// AI-drafted — review in /teacher/content` must be transcribed into the entry verbatim from this appendix; Kyle will correct them in the teacher editor.

Segment 1 (Part 1, https://www.youtube.com/watch?v=4wmp0HPCOxk): vocab Log=leña, Norse=Nordic, feast=banquete, to outlaw=prohibir, good-natured=bondadoso, To settle the matter=arreglar el asunto, Reindeer=reno. MC questions (options A-D in deck order, correct_option per AI draft):

1. "In which part of the world was the winter celebration known as Jul?" → Norse regions (A).
2. "What day is the winter solstice in the north?" → December 21st (C).
3. "Who celebrated Saturnalia?" → The Romans (D).
4. "For Ancient Romans, December 25th was the birthday of…" → Mithra (C).
5. "Saint Nicholas was originally from…" → Turkey (A).
6. "Modern-day Santa Claus was created in…" → The USA (C).

Segment 2 (Part 2, https://www.youtube.com/watch?v=wS1Uck8P-_A): vocab bishop=obispo, altogether=por completo, jolly=alegre, impervious=impermeable, sack=saco. Open questions:

1. "Who was the original Saint Nicholas?" → A 4th-century bishop of Myra, in modern-day Turkey.
2. "Which religious sect didn't like Christmas?" → The Puritans.
3. "Which immigrants brought their Christmas gift-giver to the USA?" → The Dutch (Sinterklaas).
4. "In what century did Santa Claus become adopted by all Americans?" → The 19th century.

Segment 3 (Part 3, https://www.youtube.com/watch?v=rCIK8bG8kv0): vocab sticky=pegajoso, berries=frutos/bayas, branch=rama, affection=afecto, To refuse=negar/rechazar, To come across=encontrarse. TF questions (AI-drafted verdicts, flagged):

1. "Mistletoe is a parasitic plant." → True.
2. "Mistletoe grows on the ground." → False (it grows on trees/branches).
3. "The Norse god Thor used mistletoe to kill another god." → False (in the myth it was Loki, not Thor) — CHECK against the video.
4. "Kissing under the mistletoe was a way to show appreciation to a Norse god." → True (Frigg's decree) — CHECK against the video.
5. "If a woman refused to kiss a man while under the mistletoe, she would receive a marriage proposal in the next year." → False (folklore says bad luck) — CHECK.
6. "People kissed under the mistletoe until all the berries were gone." → True (one kiss per berry).
7. "Mistletoe berries are safe to eat." → False (toxic).

Segment 4 (Part 4, https://www.youtube.com/watch?v=2AbPq08JwHQ): vocab ingenious=ingenioso, crook=cayado, cooling=enfriamiento, to whittle (down)=reducir algo físico gradualmente (desgastar/tallar), to feed=introducir/alimentar. Open questions:

1. "Why did the choir master in Germany invent the candy cane?" → To keep children quiet during the long Christmas nativity service.
2. "What two things did American confectioners add to the traditional European candy cane?" → The red stripes and the peppermint flavor.
3. "What are the two base ingredients of modern candy canes?" → Sugar and corn syrup.
4. "How long does the factory make candy canes for?" → Only a few months before Christmas / the Christmas season — CHECK against the video.

Segment 5 (Part 5, https://www.youtube.com/watch?v=ukB6v94vyKc): vocab custard=lactoso, to thicken=espesar, yolks=yemas, to whip=batir fuerte, to whisk=batir suave, to stir=batir muy suavemente con cuchara o tenedor (agitar), temp=temperature, to coat=cubrir algo con un líquido o un polvo, heaping=colmada, to keep=mantenerse fresco. Open question:

1. "What are the ingredients in traditional eggnog?" → Eggs, milk or cream, sugar, nutmeg, and often rum or whiskey.