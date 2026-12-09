# Slice 103b: Class-vocab step fixes (Kyle review of the pilot, 2026-12-08)

If this PRD number is taken, use the next free number and note it in the header. PRD 103 stays the parent. 104 is invite placement, so this stays 103b.

**Plan review:** `content_source` is a nullable text column with a check (`lesson`, `conversation`, or null), not jsonb. Omitted `source` stamps `lesson` on insert and does not overwrite a stored flag. An explicit source updates an active row. Live taps and convert leave the column null. An empty sentence with only an inflected story form is skipped and logged, because there is no supplied sentence to keep. Confirm copy is "Agregar a mis tarjetas".

**Merge danger:** two-way door. One UI behavior change in the class-vocab step, one import-script enhancement, one nullable metadata column on flashcard_items. No changes to capture keying, grading, or RLS. All existing tests stay green.

## Fix 1: select-then-add (replaces instant add)

Kyle's review: tapping a checkbox currently adds the card IMMEDIATELY, so an accidental tap is irreversible from the student's seat. Change to a two-stage flow:

- Checkboxes only SELECT (local state).
- One confirm button at the bottom of the step: "Agregar a mis tarjetas" (exact copy up to plan review; no em dashes, tu voice). Disabled until at least one checkbox is on.
- Tapping it adds every checked card in one go (reuse the existing capture path / insertClassDrafts batch), shows the existing confirmation semantics, then the step reflects owned state ("Ya está en tus tarjetas") for the added rows.
- Already-owned cards render checked and disabled, as today.
- Re-toggle after add must not duplicate (existing keying handles it; test it).

## Fix 2: import auto-sources sentences from the lesson story

The pilot's sentences were Hermes-authored; Kyle wants lesson-authentic sentences by default, both for fidelity and so per-lesson LLM authoring cost never accrues. Change `scripts/import-class-vocab.ts` (and `draftFromImport` if needed):

- If a row's sentence is ABSENT or empty, the importer looks up the session's story (course_sessions.story_id -> stories.body_text), finds the word's occurrence, and extracts the containing sentence (sentence-splitting consistent with the reader; whitespace-normalized).
- A row whose sentence is present is imported verbatim, as today (Hermes supplies transcript-sourced sentences for words born in class conversation, which have no story occurrence).
- The word must appear VERBATIM in the sourced sentence (same guard as today); if the story only has an inflected form ("grabs" for "grab"), fall back to the supplied sentence, and log it. Never auto-inflect.
- Re-sourcing must NOT resurrect rows Kyle quit (Quitar tombstone rule stands).

## Fix 3: provenance flag on batch rows

Kyle flagged that some batch items come from pre-class conversation, not the lesson (example: "slots"). Add provenance to the import schema:

- ImportRow gains optional `source: "lesson" | "conversation"` (default "lesson").
- flashcard_items gains a nullable column `content_source text` (or a jsonb field; plan review decides, keep it out of student-facing surfaces), set from the row.
- The teacher review list (the Quitar view) shows the provenance so Kyle can prune conversation-born items at a glance if he wants the step lesson-strict.
- No student-visible difference in v1.

## Verify (include in the PR)

- npx tsx --test on every touched test file; npx tsc --noEmit.
- New tests: checkbox tap does NOT create state until confirm; confirm adds all checked; double-confirm idempotent; importer sources a story sentence when the word occurs verbatim and skips (with log) on inflection-only; provenance recorded and shown in the teacher list.
- Grep for em dashes in all new student-facing strings.
- Prod-probe with the PostgREST REST client (head:true count:"exact"), then DELETE the probe script.

## Context (verified facts)

- The pilot batch (2026-12-07 Mr Bean pre-int, 17 cards x 2 sessions) is live; 12 rows were already re-sourced by hand to lesson-story sentences (matching, stuffing, still can't, bad timing, fireplace, get the turkey cooking). Fix 2 must not churn those rows on re-import (sentence_text already equals the story sentence; idempotency by key holds).
- Batch JSON archived at scripts/class-vocab-batches/2026-12-07-mrbean-preint.json.
- Kyle has NOT pruned "slots"; provenance display (Fix 3) is what lets him decide.
