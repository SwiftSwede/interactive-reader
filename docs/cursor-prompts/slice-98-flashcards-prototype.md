# Slice 101: Flashcards prototype (student-facing, unified collection)

PRD 98 (Iplo course list), 99, and 100 are taken. This builds as **PRD Slice 101**. The file keeps its slice-98 name.

**Merge danger:** two-way door but touches the live prod DB. Two new tables (`flashcard_items`, `flashcard_state`), both empty at birth, so blast radius is additive. No new `DrillTagType`, no edit to `drill_items` CHECK constraints, no new `user_topic_evidence` source type (plan review below). Existing drill flows must not change behavior: every existing test must stay green.

## Plan review decisions (Kyle, 2026-12-03 and 2026-12-04, Cursor grill)

These override the Build section where they disagree.

1. **Storage:** new `flashcard_items` + `flashcard_state`. `drill_items`, `DrillTagType`, and `submitDrillAttempt` stay as they are. Shared engine: `applyResult`, `nextPracticeAt`, `answersMatch`. A state row is membership.
2. **Review:** the mission intro on `/tools/practica` stays drill-only. The repaso sitting keeps its drill cards, then appends up to 5 due flashcards. Same page, same typed cloze. No multiple choice on flashcards.
3. **Level:** error-tag auto-add only for classroom pre-intermediate (`pre_int`) or intermediate (`int`), mapped explicitly. Beginner and null get none. The plus still saves for a logged-in student with no classroom level, and those captured cards still come due on `/tools/practica`. Empty stays when nothing is due.
4. **Counts:** **Tarjetas dominadas** = graduated drills + graduated flashcards. **Aprendiendo** = flashcards still learning. In-progress drills stay out (missions show their own progress). One line: "Tarjetas dominadas: N · Aprendiendo: M". Graduation feedback "Ya la dominas." Logged-out card "Entra para ver tus tarjetas."
5. **Error-tag cards:** only the cloze lines in `docs/drill-content/make-vs-do.md` and `age-expression.md`, each with its P/I level. A tag with no card adds nothing. Grader examples and `present_perfect` (grammar) stay out. Auto-add inserts every card for that tag at the student's level. The cap of 5 limits the sitting.
6. **Evidence:** auto-add skips `user_topic_evidence`. The mistake is already a `check_answer_error` learning event. A failed insert is logged and the student still gets corrections and a note.
7. **Auto-add placement:** inside the shared error-tag step of `/api/check-answer`, right after `normalizeErrorTags`, so it fires wherever that grade produces tags. Today that is personal questions only. Comprehension does not grade.
8. **Faces:** captured card = English sentence, Spanish in the blank, type the English. Error-tag card = the drill cloze as written. No deck text face this slice.
9. **Capture identity (overrides Build step 2):** a captured card is a global item keyed by surface + sentence. Surface is the expression when the sheet shows one, otherwise the word, compared case-insensitively. Sentence key: whitespace collapsed, curly quotes straightened, case and final period kept. A **different sentence is a new card** (productive repetition). The same pair is a no-op that keeps the schedule and says "Ya está en tus tarjetas." The sentence lives on the item; the story id lives on the state row (first capture). Accepted answer is the surface form as it appears; stored ` / ` alternates still grade; no invented particle order. Plus hidden with no translation, no sentence, or in teacher preview / logged out.
10. **Most Common Words:** Hermes's `scripts/mcw-beginner-words.json` (612 words, Spanish null) seeds as `origin=deck`, `deck_slug=mcw-beginner`, Spanish empty. Never served this slice. No beginner route; `profiles.classroom_level` stays pre-intermediate / intermediate.
11. **Blank slate:** no pre-made pre-int/int vocab decks. Day-one invitation (under the zero counts and as the empty lab page): "Todavía no tienes tarjetas. En una lección, toca + en una palabra que no sepas. Si aparece un error en tus respuestas, la tarjeta llega sola." Plus callout (one time): "El + guarda esta palabra y la frase donde aparece. Luego la practicas en el laboratorio."
12. **Design references:** one Mobbin pass at build time (Speak / Fable dictionary sheets: quiet save icon in the sheet head, example sentence below; Babbel / Speak cloze: hint in or under the inline blank). Paper Light and existing components only.

## Goal

Student-facing flashcards (Idea 6, storylearning-app-ideas.md). One unified collection per student. Three sources feed it:

1. Student-captured words: a plus icon in the word tooltip's bottom sheet; deliberate tap saves word + its English sentence.
2. Pre-made decks: a text-only slice of Kyle's beginner Anki deck (Most Common Words, no images/audio faces in this slice).
3. Error-tag cloze cards: built from the already-saved error-tag example sentences (drill content style).

Review = the existing Drill Lab engine (SPACING 2d/7d/14d, 3 clean recalls to graduate). No new scheduler. Level routing is automatic: the student's classroom level selects their deck. No manual deck filters in v1. IMPORTANT: no pre-made pre-int/int vocab decks exist; a new buyer starts as a blank slate and their collection grows ONLY via capture and error-tag auto-add. Seeded content is exactly: the Anki MCW slice (beginner-routed) and the existing error-tag cloze content (make_vs_do, age_expression).

## Ratified decisions (Kyle, 2026-12-03) — do not re-litigate

- ONE collection per student. Deck-by-skill separation is future.
- Capture is deliberate (plus icon + confirm), NOT one-tap on lookup. Lookup alone never creates a card.
- Capture stores the WORD AND ITS SENTENCE from the story it appeared in.
- Review face for captured words: English sentence cloze, the Spanish translation sits in/at the blank, student types the English word. Same interaction as the group exam fill-in-the-translation.
- Separable phrasal verbs: blank spans the WHOLE verb phrase; expected answers use the engine's existing ` / ` split mechanism to accept both valid noun-object orders (put off the meeting / put the meeting off). Pronoun objects accept ONLY the grammatical order (turn it off). Never a particle-only blank.
- Error-tagged students get that tag's flashcards auto-added to their collection.
- No em dashes anywhere in student-facing copy. Written Spanish accents mandatory.

## Code reality (audited 2026-12-03, verified)

- Engine `src/lib/drills.ts` is input-agnostic: applyResult/nextPracticeAt/buildDeck/answersMatch/recordDrillAttempt operate on DrillItem objects + a state Map. mapItemRow (line ~391) is the only drill_items shim. DrillFormat: teach|cloze|translation|order. DrillLevel: pre_int|int only.
- Tooltip: `src/components/WordTooltip.tsx` (WordData: id, text, spanish_translation, audio_url, position). Parent `src/components/InteractiveStory.tsx` handleLookup (~897) calls server action `recordWordLookup` in `src/app/lesson/[slug]/actions.ts` (~170-263). word_lookups has UNIQUE(user_id, word_id) and stores NO sentence; the sentence must be reconstructed from words.position at capture time, not on every lookup.
- Level: `browsingClassroomLevel(profile, preview)` in `src/lib/browsing-auth.ts` (lines 37-41); `toDrillLevel` in drills.ts (82-84); null level silently yields no practice today (keep that behavior for flashcards too).
- One-time callouts: `src/components/MicroExplanation.tsx`, localStorage key `micro-explained:${dismissKey}`.
- Error hook: `src/app/api/check-answer/route.ts` (~394-420) logs learning_events with error tag NAMES only. Name-to-UUID resolution pattern exists in `recordTeacherObservation` (`src/lib/topic-evidence.ts` ~363-440). New source_type must be registered in SOURCE_TAG_TYPES (topic-evidence.ts ~201) if evidence rows are written.
- Mission gate: `submitDrillAttempt` (`src/lib/drill-attempt.ts` ~55-70) 403s items outside the active mission tag. Flashcard attempts need their own acceptance rule; do not weaken the mission gate for drill items.
- Attempt route: `src/app/api/drills/attempt/route.ts` (zod, teacher 403, sanitized union response). UI: `src/components/drills/DrillSession.tsx`; session page `src/app/tools/practica/page.tsx`; pipeline `src/lib/student-drills.ts`.

## Build

1. **Storage** (shape up to plan review, recommend in the file before building):
   - Global content table for flashcard items (word/expression cards): word reference or text, spanish translation, optional source deck, level, content jsonb (sentence, blank, expected answers split by ` / `).
   - Per-student state table reusing the drill_item_state column set (rounds, clean_recalls, next_practice_at, status) plus captured context: source_sentence, source_story_id nullable, capture_origin (captured_word | deck | error_tag).
   - A student "owns" a card when their state row exists (state row = collection membership).
2. **Capture**: plus icon inside the existing WordTooltip bottom sheet, near the translation. Tap opens the confirm state in the same sheet: word, translation, and the sentence it appeared in (reconstructed from the story body via words.position). Confirm creates (find-or-create) the global item for that word + sentence and the student's state row. Second capture of the same word in the same sentence is a no-op; in a different sentence it is a new card (plan review decision 9). Show a quiet confirmation. Add a MicroExplanation one-time callout (new dismissKey) explaining that the plus adds the word AND its sentence to their flashcards. Copy: 1-2 sentences, tu voice, accents, no em dashes.
3. **Seed content**: seeder script(s) that (a) insert a text-only subset of the Anki Most Common Words deck (word + spanish; static JSON is fine for this slice, full .apkg conversion stays parked), (b) insert cloze cards derived from existing error-tag example sentences. Seeds idempotent.
4. **Review**: flashcards surface in the existing unified queue. Recommend and implement the simplest integration: the /tools/practica deck build (or a sibling page, plan review decides) mixes due flashcards with due drill items, flashcards graded as cloze via the same answersMatch path. Captured-word cards use the English-sentence cloze face with Spanish in the blank.
5. **Error-tag auto-add**: when check-answer resolves error tags, resolve name-to-id and insert state rows for that tag's flashcard items for the student (service role, fail-soft). Optionally write user_topic_evidence with a new registered source_type; recommend in plan review.
6. **Attempt acceptance**: extend the attempt path so a student may attempt any item they own state for (their collection), independent of the mission gate; drill mission behavior unchanged.
7. **Counts**: the existing collection count keeps counting GRADUATED items only (current semantics, Cursor Q4 ratified): flashcards join the number when they graduate, capture alone never moves it. Relabel "Tu colección" to "Tarjetas dominadas" (cards, not palabras: multiple cloze cards per tag mean the tally is not words learned) and add a sibling count of non-graduated owned cards as "Aprendiendo: N" on the same line. Both numbers in the sanitized attempt response as today.

## Verify (include in PR)

- `npx tsx --test` on every touched test file; `npx tsc --noEmit`.
- New tests: capture idempotency, phrasal-verb dual-answer grading (both noun orders pass; pronoun wrong-order fails), error-tag auto-add on check-answer, level routing (null level = no cards), deck build mixing flashcards with drill items.
- Grep for em dashes in all new student-facing strings.
- Prod-probe migration: temp script with admin client, head:true count:"exact" on the new tables, then DELETE the script.

## Out of scope (parked)

- Anki media/images/audio faces, R2 upload, .apkg conversion. (Ratified for that future slice: KEEP picture prompts, picture -> type the English word, no Spanish needed for that face; one-time compress-to-WebP pass then R2; Spanish only for the text fallback on abstract words. Do not build here.)
- Student-customizable schedules (SM-2 or interval editing).
- Deck-by-skill splitting, manual deck pickers.
- Phrasal-verb list deck seeding (list exists; separate content slice after Kyle QA).
- Beginner level routing (ratified by Kyle 2026-12-03: beginner classroom_level maps to the Most Common Words deck ONLY, never int drills; teach toDrillLevel 'beginner' in the Anki-deck slice, not here).
