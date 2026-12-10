# Fix: remove redundant live-view polling loops across all lesson components

## Why

Supabase log ingestion spiked (117 MB days, quota warning). 863 of 1,000 requests
in the 24h log window were the student presentation view polling
`presentation_responses` every 2 seconds from one idle browser tab. The same
redundant polling pattern exists in EVERY live lesson component, so whichever
class type runs that day produces the same spike.

The polling is redundant in every case: each component's polling `useEffect`
ALREADY subscribes to `postgres_changes` on the same table with the same filter,
plus (where relevant) a `broadcast` channel. The interval is a belt-and-suspenders
fallback on top of a working push system. Remove all of them.

## The change, applied uniformly

For each component below:

1. **Delete the network `setInterval` poll.** Keep any one-time initial fetch on
   mount (the load-bearing state seed).
2. **Add a `visibilitychange` reconciliation listener** inside the same effect:
   re-run the same fetch once when `document.visibilityState === "visible"`
   returns. Add/remove the listener in the effect setup/cleanup. No timers, no
   intervals, no polling while the tab is hidden.
3. **Do not touch** the existing `postgres_changes` subscriptions, broadcast
   channels, apply/publish callbacks, or any local-only clock-tick intervals
   (timers counting seconds, the YouTube player heartbeat). Those make no
   network calls.

## Components and their polls (verified in code, line numbers approximate)

| Component | File | Poll | Interval |
|---|---|---|---|
| PresentationPlayer | `src/components/PresentationPlayer.tsx` (~L385) | `presentation_responses` for non-teachers | 2000ms |
| ConversationStudent | `src/components/ConversationStudent.tsx` (~L140) | `course_sessions` via `pullRound` for non-teachers | 2000ms |
| StorySteps | `src/components/StorySteps.tsx` (~L447) | `course_sessions` (`class_ended_at`) | 3000ms |
| MusicLessonSteps | `src/components/music/MusicLessonSteps.tsx` (~L226) | `course_sessions` (step + song answers) | 3000ms |
| MovieTalkLessonSteps | `src/components/movietalk/MovieTalkLessonSteps.tsx` (~L248) | `course_sessions` (step + movie talk answers) | 3000ms |
| VideoSummaryPlayer | `src/components/VideoSummaryPlayer.tsx` (~L192) | `course_sessions` (timer + ended) | 3000ms |
| VideoSummaryTranslationStep | `src/components/VideoSummaryTranslationStep.tsx` (~L193) | `video_summary_paragraphs` + `video_summary_teaching_notes` (Promise.all) | 3000ms |
| ExamSession | `src/components/ExamSession.tsx` (~L476) | `course_sessions` (exam fields) | 3000ms |
| WritingSession | `src/components/WritingSession.tsx` (~L331) | `course_sessions` (timer + step) | 3000ms |
| InteractiveStory | `src/components/InteractiveStory.tsx` (~L678) | `word_flags` (classroom-live flag sync, story/dialogue/movie_talk kinds only) | see code |

Notes on edge cases:

- **InteractiveStory**: the poll only runs in classroom-live mode for the teacher's
  word flags. Check whether a `postgres_changes` subscription on `word_flags`
  (INSERT/UPDATE/DELETE, filtered by story) already exists in that effect; if it
  does, remove the poll like the others. If it does NOT, leave the poll for this
  component alone and note it in the completion summary, so it gets its own
  slice (word_flags has a delete-on-teardown lifecycle, ADR 015, and needs a
  deliberate design).
- **ExamSession/WritingSession teacher view**: the poll serves both teacher and
  student viewers. The `postgres_changes` subscription pushes to both, so remove
  the poll for both.
- **ConversationStudent/PresentationPlayer** polls are gated `!isTeacher` already;
  keep that gating for the initial fetch and the visibility listener.

## Correctness dependency (in scope)

`postgres_changes` only fires for tables in the `supabase_realtime` publication.
Verify each polled table is included: `presentation_responses`, `course_sessions`,
`video_summary_paragraphs`, `video_summary_teaching_notes`. Add any missing ones
via a migration:

```sql
alter publication supabase_realtime add table <table_name>;
```

Only add tables that are missing; if all are present, no migration.

## Acceptance

- No network-polling `setInterval` on any of these tables remains in the ten
  components.
- Each component keeps: initial fetch on mount, its `postgres_changes`
  subscription, its broadcast channels, and any local-only tick intervals.
- Each component gains the `visibilitychange` refetch, cleaned up properly.
- Existing tests pass (`npx tsx --test` on touched test files), `npx tsc --noEmit`
  clean.
- Live behavior unchanged in practice: teacher answers, step changes, timers, and
  class-ended state still reach students through the push paths.

## Follow-up (Kyle, 2026-12-09)

`word_flags` is not torn down with the session. That lifecycle belongs to
`word_flag_requests` (ADR 015). `word_flags` stays on the story (ADR 009). ADR 014
is amended: publish `word_flags`, replica identity full, refetch on change.
The 3-second poll is removed.
