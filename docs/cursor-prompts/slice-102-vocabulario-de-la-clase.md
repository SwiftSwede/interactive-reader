# Slice 102: Vocabulario de la clase (class-vocab capture + lesson step + batch import)

If this PRD number is taken, use the next free number and note it in the header.

**Merge danger:** two-way door, additive. New origin value on flashcard_items, one new teacher-side write path, one new lesson step. No changes to existing drill/flashcard grading, capture keying, or attempt acceptance. All existing tests must stay green.

## Goal

Close the biggest gap in the flashcard system (Kyle, 2026-12-08): students learn a lot of vocabulary and grammar in class (especially the translation class), and today there is no way for that class content to become their flashcards. Three pieces:

1. A TEACHER plus button: in any lesson word tooltip, the teacher taps + and the word goes to THAT lesson's class-vocabulary list (not the teacher's personal flashcards). One tap, no typing; the sentence is auto-attached from the lesson text. This is the lightweight live-capture replacement for typing teaching notes mid-class (Kyle: typing notes costs 20-30 min per class; one tap costs seconds).
2. "Vocabulario de la clase": a new post-class step in the lesson that lists that session's cards (teacher-tapped + mined batches). Each row: word or expression, Spanish, the sentence. Plus per row, "add all" on top. Student opt-in; tapping adds the card to the student's collection through the EXISTING capture path (same confirm semantics, same keying, "Ya está en tus tarjetas" on repeats). The step renders ONLY when the session has at least one card: empty class = no step, no ghost step ever.
3. Batch import: Hermes converts approved transcript-mining batches into a JSON keyed to the class session; an import (script or teacher action, plan review decides) inserts them as session-linked flashcard items. This is the bridge from the Obsidian vault candidate pages (invisible to the app) into flashcard_items.

## Ratified decisions (Kyle, 2026-12-08) — do not re-litigate

- Step gating: the step appears only when cards exist for that course session. No empty state, no placeholder step.
- Teacher plus vs student plus: SAME tooltip, different target. Student + adds to the student's personal collection (unchanged, existing behavior). Teacher + adds to the lesson's class-vocab list for all students of that session. Role decides the target; no mode toggle.
- The teacher plus works in any lesson surface that already renders the word tooltip (translation class, stories). If a surface lacks tooltips, it is out of scope here.
- Curation/import format: word + sentence + Spanish + checkbox. Nothing sexier. Use Mobbin as the design reference for making a plain checklist feel polished (Kyle's explicit request); keep it restrained, the app's existing design system wins over Mobbin flourishes.
- Two card formats, both already in the engine: (a) vocabulary items = fill-in-the-blank (English sentence, Spanish in the blank, type the word); (b) grammar points = small sentence-translation cards, ~4 per grammar point, deliberately small sentences with simple surrounding vocabulary so the grammar pattern is the only load (Kyle's by + gerund example: "Mejoró su inglés viendo películas." -> "He improved his English by watching movies."). High-count cloze sets remain for fine-grained usage distinctions (make_vs_do standard); grammar points do NOT need that density.
- Batch import must be idempotent (same JSON re-imported = no duplicates) and fail-soft with logs, mirroring the existing seed conventions.
- Spanish accents mandatory in all student-facing copy. No em dashes anywhere in student-facing copy.

## Code reality (verify against the tree before building)

- Student capture: src/lib/flashcard-capture.ts + src/app/lesson/[slug]/actions.ts (addFlashcardCapture or equivalent server action), keying = surface + sentence (migration 20261204_slice101_flashcards.sql constraints).
- flashcard_items origins today: captured_word, deck, error_tag. This slice adds a class-vocab origin (name it in plan review) with a course_session_id link; reuse the sentence_key uniqueness conventions.
- Word tooltip: src/components/WordTooltip.tsx renders the student + (plus hidden with no translation / no sentence / teacher preview — note: teacher preview currently HIDES the plus; this slice makes the teacher see a DIFFERENT plus instead, adding to the class list).
- Lesson steps: the translation lesson (VideoSummaryTranslationStep) and story lessons have step containers; the new step slots into the lesson's step flow after class end (course session ended), reading session-linked cards. Session model: course_sessions (see browsing-auth / lesson actions for how sessionId flows).
- Engine formats: cloze + translation both grade via answersMatch with " / " split-answers; no engine changes needed.
- Seed/import conventions: scripts/seed-flashcards.ts, scripts/mcw-beginner-words.json (deck rows, not served), 17 error-tag rows.

## Build

1. Schema: new origin + course_session_id link on flashcard_items (or a sibling table if plan review finds the origin column insufficient); RLS: teachers write session-linked class cards for their own courses, students read cards for sessions they attended/are enrolled in, students capture from them through the existing capture path.
2. Teacher + in the tooltip: teacher sees + (replacing the current hidden state), confirm sheet copy states the target plainly ("Añadir al vocabulario de la clase" vs the student's "Añadir a mis tarjetas"), sentence auto-attached, second tap same word same sentence = no-op ("Ya está en el vocabulario de la clase.").
3. Vocabulario de la clase step: post-class step in the lesson flow, gated on non-empty card list; rows with per-item plus and add-all; student taps flow through the existing capture confirm + "Ya está en tus tarjetas" semantics; counts update in Aprendiendo as usual.
4. Batch import: accept a Hermes JSON (schema documented in the prompt PRD: [{word, spanish, sentence, format: "cloze" | "sentence_translation", session: {course_id, date or session_id}}]), idempotent insert as session-linked cards. Plan review decides script vs teacher-side paste.
5. Teacher-side review list: the lesson's teacher view shows the class-vocab list with remove buttons so Kyle can prune a wrongly tapped word before students see the step.
6. MicroExplanation one-time callout for students on first sight of the step ("El vocabulario de esta clase, listo para tus tarjetas.").

## Verify (include in the PR)

- npx tsx --test on every touched test file; npx tsc --noEmit.
- New tests: teacher-plus targets class list not personal collection; student-plus unchanged; step hidden with zero session cards, visible with one; add-all idempotent under double-tap; batch import idempotent; grammar sentence-translation cards grade with " / " alternatives.
- Grep for em dashes in all new student-facing strings.
- Prod-probe: temp script with the REST client (PostgREST, NOT supabase-js realtime: Node 20 lacks native WebSocket), head:true count:"exact" on the new rows, then DELETE the script.

## Out of scope (parked)

- Teaching-note lightbox capture (the dormant note system stays as is).
- Student manual card creation (separate slice, two formats agreed there).
- Comprehension-question grading hookup to error auto-add.
- Beginner routing and the Anki picture-face slice (unchanged parkings).
