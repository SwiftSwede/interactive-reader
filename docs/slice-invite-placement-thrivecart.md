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
- Thrivecart POSTs x-www-form-urlencoded form fields (not JSON). Next.js:
  `await request.formData()` and read values from there. Must also respond
  HTTP 2xx to a HEAD request (Thrivecart pings it on setup) and to POST.
- Auth: no per-endpoint secret exists. Every payload carries
  `thrivecart_secret`, which must equal the account "Secret word" under
  Account > Settings > API & Webhooks > ThriveCart order validation. Store
  it in Vercel as `THRIVECART_SECRET_WORD`; reject the request when the
  values do not match.
- Level mapping: read `base_product` (front-end product ID, integer as
  string) and/or entries in `purchase_map` like `product-68`. Confirmed by
  Kyle: product `68` = intermediate Circle, product `69` = pre-intermediate
  Circle. Env vars `THRIVECART_PRODUCT_INTERMEDIATE=68` and
  `THRIVECART_PRODUCT_PRE_INTERMEDIATE=69` (comma-separated lists allowed,
  reuse the `parsePriceIdList` pattern).
- Events to handle (the `event` field): `order.success` and
  `order.subscription_payment` enroll/place the student; `order.refund`,
  `order.subscription_cancelled`, `order.subscription_paused` flip
  `subscription_status` on the profile; ignore everything else (the webhook
  is a catch-all for the whole account, so filter by event + product).
- Payment processor is in `order[processor]` (`stripe` or `paypal`); do not
  care, both mean the student paid. Use `customer[email]` for the account
  email and `customer[first_name]`/`customer[last_name]` for display name.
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

## Build deviations (2026-12-09)

- Cohort values in the database are `main` and `extra` (ADR 018), not `early` / `late`. The invite form says Horario de siempre / Otro horario and writes `main` / `extra`.
- Thrivecart does not send an HMAC signature header. The route checks the body field `thrivecart_secret` (the secret word) against `THRIVECART_WEBHOOK_SECRET`, and also a matching `x-thrivecart-signature` header if one is present. HEAD returns 200 so the URL can be saved.
- A new Thrivecart payment uses cohort `main` only when `classroom_cohort` is null. An existing `extra` cohort is left alone, same as Stripe. Level is seeded only when empty, then `enrollInClassroomHome` enrolls that home level.
- Purchase events that enroll: `order.success` and `order.subscription_payment`. A brand-new auth user also gets the same login code Stripe sends.
- Re-invite writes the chosen level and cohort, enrolls that live group, and drops the other level's live enrollments. It does not remove a same-level enrollment in the other cohort. If that horario has no live month, the action reports the error and does not claim success. The profile row is already written.
