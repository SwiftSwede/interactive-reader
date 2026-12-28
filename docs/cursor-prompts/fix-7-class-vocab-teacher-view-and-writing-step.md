# Cursor prompt — class-vocab step visibility fixes: teacher view on text lessons + writing page step

> Authored by Hermes 2026-12-16 from the class-vocab visibility investigation (Kyle reported no "Vocabulario de la clase" step in intermediate lessons; verified in code and prod). Use the next free slice number per PRD convention.

## Context

Slice 103 ships the "Vocabulario de la clase" step: cards live in `flashcard_items` with `origin: "class_vocab"`, keyed by `course_session_id`. Import pipeline is validated end to end (December int classes seeded and verified via PostgREST read-back). Students DO get the step on story/dialogue lessons when they open via their session link after class. Two verified gaps make the feature look absent:

**Gap 1 (teacher view):** On text lessons (story, dialogue, pronunciation — anything that is not video_summary/song/movie_talk), the teacher NEVER gets a `sessionId`, so the step is invisible to Kyle even when cards exist.

- Root cause chain: `loadSessionAccess` in `src/lib/sessions.ts` returns `saveResponses: false` for every teacher access. In `src/app/lesson/[slug]/page.tsx`, `sessionId` is only set when `saveResponses || classroomPaced || previewActive`; `classroomPaced` is `isVideo || isSong || isMovieTalk` — false for story/dialogue. So teacher `sessionId = undefined`.
- Downstream, `ClassicStorySteps` computes `phase = sessionId && sessionStartTime && sessionEndTime ? getSessionPhase(...) : "before"` and `showTeacherClassVocab({ sessionId })` requires `Boolean(sessionId)` → step never renders for the teacher.
- Note the asymmetry: on video/song/movie-talk lessons `classroomPaced` is true, so teachers DO see the step there. That inconsistency is the tell.

**Gap 2 (writing page):** The `/writing` route has zero class-vocab code. December 22 int writing sessions carry 11 verified `class_vocab` rows each (`ea454c3c-…`, `69274c14-…`), but no UI consumes them. Exam (`src/app/exam/page.tsx`) and presentation (`src/app/presentation/page.tsx`) already load and render `classVocabCards`; writing is the only authored lesson type without the step.

## Build

### 1. Teacher sessionId on text lessons

In `src/app/lesson/[slug]/page.tsx`, change the `sessionId` resolution so a teacher with session access also resolves the session on text lessons. Minimal shape:

```ts
const isTextLesson = !isVideo && !isSong && !isMovieTalk;
const sessionId =
  access.kind === "ok" &&
  (saveResponses || classroomPaced || previewActive || (isTeacher && isTextLesson))
    ? access.session.id
    : undefined;
```

Keep every other consumer of `sessionId` unchanged in behavior for students. Audit the side effects of a now-set teacher `sessionId` on this page and keep them teacher-safe:

- `loadOwnComprehensionResponses` / `loadOwnPersonalResponses` / `loadOwnSongLyricAttempts` are already gated on `!isVideo && saveResponses` / `isSong` — confirm a teacher sessionId does not start loading or writing student-row data (teacher `saveResponses` stays false; pass `userId: profile?.role !== "teacher" ? user.id : null` to `loadClassVocabCards` as it already does).
- `recordSessionAttendance` is called inside `loadSessionAccess` for student-classroom only; teacher path must not start recording attendance (it does not today; verify the new sessionId does not add a call).
- The `classroom-live`/`classroom-review` readerMode branch uses the same condition; a teacher with the new flag will now get `classroom-review` instead of `open` on text lessons. Check `readerMode` consumers (word tooltips, End Class button, welcome gate) tolerate `classroom-review` for teachers; if any student-only behavior leaks into teacher view, scope it to `!isTeacher`.
- `EndClassButton` renders on `isTeacher && sessionId && live && !next` — with the fix, teachers on text lessons can now end class from the lesson. That is desirable; confirm it works and does not double-fire with the teacher dashboard's end-class control (same `class_ended_at` write, idempotent).

### 2. Writing page class-vocab step

Mirror the exam page's pattern (`src/app/exam/page.tsx` lines around the `loadClassVocabCards` call) into `src/app/writing/page.tsx` and the writing lesson component:

- Load: `loadClassVocabCards(supabase, { sessionId, userId: isTeacher ? null : user.id })` with the same `sessionId` resolution discipline (session token → session id; undefined when no session access).
- Visibility: same rules — students see the step only when `phase === "after"` and `cardCount > 0`; teacher sees it whenever `sessionId` is set. Reuse `classVocabStepVisible` from `src/lib/class-vocab.ts`; do not fork the logic.
- Rendering: reuse `ClassVocabStep` (`src/components/lesson/ClassVocabStep.tsx`) with `mode={isTeacher ? "teacher" : "student"}`. Place it as the final step of the writing flow, after the timer/submit step, matching the exam page's placement.
- The writing flow resolves its session via the `?session=` token already (writing has its own route); make sure the resolved session id is the same one the import rows are keyed to (`course_session_id`).

### 3. Tests

- Extend the existing class-vocab unit tests for `classVocabStepVisible` / `showTeacherClassVocab` if any branch changed shape; the public function signatures should not change.
- Add/adjust a test asserting the writing page (or its step component) renders the class-vocab step when cards exist and phase is after, and not before/without cards.
- Manual check after build (Kyle's flow): open a finished text lesson as teacher via a session link → step appears with cards; open `/writing?session=…` for the Dec 22 session → step appears with 11 cards; student account on the same session → step appears after class, absent before.

## Out of scope

- No changes to `check-answer`, `ERROR_TAG_SEEDS`, or any error tags.
- No changes to the import script or batch JSONs.
- No seeding changes; existing rows stay as-is.

## Plan review decisions (Kyle, 2026-12-28)

- Teacher text lessons: set `sessionId` and flip `readerMode` together (`classroom-live` / `classroom-review`). Terminar clase may appear on the lesson. Scope any student-only leak to `!isTeacher`.
- Text kinds for that fix: `story` and `dialogue` only. Pronunciation has no lesson page. `audio_course` stays out.
- Writing gets the current exam last-step checklist. Do not pace students onto it. No convert button.
- Conversation gets its own second step, not a block under the questions. Step nav only when the vocab step is visible. During live class, students keep today's single page. Teacher may open Vocabulario without stopping rounds. Student `?` uses the same step-nav placement as other lessons when step nav is showing; live conversation with no step nav keeps the quiet bar.
- Teacher empty list stays, including during class, so Importar JSON is reachable.
- Keep convert on presentation and exam. Do not add it on writing or conversation.
- Exam Task 1 / Task 3 student picker is a later slice. Do not change exam in this slice.
- Tests: `classVocabStepVisible` plus any new pure helper. No React component tests. Keep the prompt's manual checks, plus conversation.
- Record as Slice 105. Sync PRD, `.cursorrules` Current Phase, DESIGN.md.

Live-code corrections: lesson access is `resolveSessionAccess`; `readerMode` must flip with `sessionId` because Terminar clase requires `readerMode !== "open"`; conversation had no class-vocab code.
