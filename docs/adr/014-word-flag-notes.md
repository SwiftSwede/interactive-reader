# ADR 014: Word-flag notes (amends ADR 009)

## Context

ADR 009 shipped mark-only flags: bold = meaning, underline = pronunciation, teacher-only rendering, no note field. Movie Talk (Slice 64) replaces Google Slides, so students need Kyle's in-class explanation on their phones. The same note is useful on story and dialogue, where Kyle already flags words.

ADR 011 is classroom vs consumer product lines. This record is the next number.

## Decision

1. Add nullable `word_flags.note`. The UNIQUE anchor stays `(story_id, flag_text, occurrence_index, flag_type)`. The note is optional metadata on either flag type. Underline still means pronunciation; bold still means meaning.
2. Teacher writes the note from the pinned WordTooltip after a word is flagged.
3. Enrolled classroom students on `story`, `dialogue`, and `movie_talk` (live and review) see flags and tap a noted word to open a centered lightbox. Consumer / open readers stay flag-blind.
4. Do not edit ADR 009. **Amended 2026-12-09:** `word_flags` is in the `supabase_realtime` publication, with `REPLICA IDENTITY FULL` so a delete filtered by `story_id` is delivered. A live-class student (story, dialogue, Movie Talk) loads the story's flags once, refetches them on any insert, update, or delete, and refetches again when the tab becomes visible. The 3-second poll is removed. A delete payload still contains only the primary key while RLS is on, so the client replaces the list from the fetch instead of patching one row.

## Consequences

- Student SELECT RLS on `word_flags` is enrollment-scoped (`course_sessions.story_id` + `is_enrolled_in_course`). Realtime delivers inserts and updates only when that policy allows the row. Deletes are not RLS-checked; the `story_id` filter limits which deletes a subscriber receives.
- Notes work on every text-centric kind without a kind gate in the tooltip.
- Screen-share is no longer required for Movie Talk vocabulary. Story and dialogue students in a classroom session can also read notes on their phones.
