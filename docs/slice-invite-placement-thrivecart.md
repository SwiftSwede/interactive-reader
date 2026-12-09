# Slice: Invite placement + waiting-for-placement + Thrivecart auto-add

Why: Israel paid (Thrivecart, likely PayPal) but was never added to a cohort.
The teacher invite flow creates a profile with `subscription_status: active`
but never sets `classroom_level` or a `course_enrollments` row, so the student
appears on the student list yet every lesson link says "not in the system".
Two students hit this (Israel, ylhlira). This slice closes all three holes.

Reference behavior: `enrollStudentInUnarchivedLevel`, `getClassroomCohort`,
`seedClassroomLevelIfEmpty` in `src/lib/classroom-placement.ts` already do the
enrollment work. Do not reinvent; reuse them.

## 1. Invite flow: teacher picks level + cohort

File: `src/app/dashboard/invite-actions.ts` (+ the invite UI that calls it).

- Add two required fields to the invite student UI: Level
  (`intermediate` / `pre-intermediate`) and Cohort (`main` / `early` / `late`).
- Server action signature: pass `level: "intermediate" | "pre-intermediate"`
  and `cohort: "main" | "early" | "late"` through to the server action.
- In `setClassroomProfile`, also write `classroom_level: level` and
  `classroom_cohort: cohort` on the upsert.
- After the profile upsert succeeds, call
  `enrollStudentInUnarchivedLevel({ studentId, level, displayName, cohort })`
  with the invitee display name. This inserts the `course_enrollments` row for
  the unarchived group course of that level + cohort.
- Failure mode: if the enrollment insert errors, surface the error to the
  teacher (do not leave a half-created student silently). Profile upsert and
  enrollment must both succeed for the action to report ok.
- Keep the existing behavior of `wasRemovedFromClassroom` untouched.

## 2. Safety net: "waiting for placement" instead of "not in the system"

Where the student dashboard / lesson access check currently rejects a student
because no `course_enrollments` row matches the course (see
`classroom-access.ts`), branch on the cause:

- If the profile exists, `role = student-classroom`,
  `subscription_status = active`, but `classroom_level is null`:
  show a "waiting for placement" state, Spanish copy along the lines of
  "Tu cuenta ya esta lista, tu profe esta terminando de colocarte en tu
  grupo. Vuelve a abrir el enlace en unos minutos." (No em dashes in any copy.)
- If `classroom_level` is set but no enrollment row matches the requested
  course, keep the existing behavior but the message may state the group was
  not found rather than the generic not-in-system text.
- Teacher dashboard: on the students list, surface a small badge for
  `student-classroom` profiles with `classroom_level is null` so the teacher
  sees unfinished placements at a glance. The invite flow (item 1) is the fix;
  the badge is just a tripwire.

Tests: extend the existing access-check tests with the null-level case.

## 3. Auto-add path: Thrivecart webhook (decision pending Kyle)

Root cause of Israel: Thrivecart checkout lets students pay with PayPal.
PayPal payments never create a Stripe subscription, so the Stripe webhook
(`src/app/api/webhooks/stripe/route.ts`) never fires. The Stripe path itself
works (last success Dec 3, `r_alarcon_g@hotmail.com`).

Fix: a Thrivecart webhook endpoint, because Thrivecart fires it for BOTH
payment methods (PayPal and Stripe).

- New route: `src/app/api/webhooks/thrivecart/route.ts`.
- Verify the Thrivecart signature header against a
  `THRIVECART_WEBHOOK_SECRET` env var (both production and preview in Vercel).
- Map Thrivecart product/offer ID to level. Needs Kyle to give the two IDs:
  intermediate Circle offer and pre-intermediate Circle offer. Store as env
  vars `THRIVECART_PRODUCT_INTERMEDIATE`, `THRIVECART_PRODUCT_PRE_INTERMEDIATE`
  (comma-separated lists allowed, reuse the `parsePriceIdList` pattern).
- On purchase success: create/ensure the auth user + profile (reuse
  `ensureClassroomUser` shape), set `classroom_level` from the product map,
  `classroom_cohort: "main"` default, and insert the enrollment row via
  `enrollStudentInUnarchivedLevel`.
- Idempotent: replayed webhooks must not duplicate enrollments (unique check
  or upsert on student_id + course_id).
- Kyle must then add the webhook URL in Thrivecart settings
  (Settings > API keys & webhooks), pointing at
  `https://learn.profekyle.com/api/webhooks/thrivecart`.

## Out of scope

- Marking ylhlira cancelled: no longer taking classes, teacher decides.
- Any change to the existing Stripe webhook or checkout links.
