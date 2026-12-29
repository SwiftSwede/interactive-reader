---
title: Interactive Reader App — Product Requirements Document
type: concept
created: 2026-08-12
updated: 2026-12-29
tags: [concept, product, web-app, PRD, interactive-reader]
---

# Interactive Reader App — PRD

> Living document. Updated as decisions are made and features are built.
> Owner: Kyle Rascon (Profe Kyle)
> Status: **Phases 1, 1.5, 2a, 2b, 2c, 2.5, 3, and 4 are COMPLETE.** **Phase 5 classroom lesson types are built** (group exam 49a–49f; dialogue 45; Movie Talk 46; music 47 as `Story.kind = "song"`; video summary translation 54; presentation 56a). Presentation 56a is the teachable student page, teacher assign, and Paris seed. **Slice 55 (teacher content editor) is built:** `/teacher/content` edits existing catalog rows of every kind plus writing, exam, presentation, and conversation; Movie Talk scene CRUD; no AI toolbox. **Slice 66 (catalog CRUD) is built:** delete unreferenced rows (session-guarded, `CATALOG_ADMIN_EMAILS`); create writing/exam/presentation/conversation; Nueva clase compose-or-attach for those three (Usar una anterior reuses the catalog row, same as stories; student answers stay on the session). Story-kind create stays the import pipeline. **Slice 67 (Ver como estudiante) is built:** session cookie `pk_student_preview`, rail interstitial, read-only student chrome for teachers; no schema. **Slice 67b (lesson header toggle) is built:** Vista de estudiante / Vista de profe on session-backed lessons, same URL. **Slice 57 (student dashboard shell) is built:** Inicio, Lecciones, Herramientas, Perfil, live-only session types, recording banner. **Slice 58 (teacher dashboard shell) is built:** Este mes, Grupos, Estudiantes, Analíticas, 3-column TeacherShell. **Slice 58b is built:** `courses.zoom_url` plus dual join links (app + Zoom) on the student Inicio card and teacher Este mes / group page. **Slice 59 is built:** manual attendance (class page Estudiantes + group-page right panel) and Zoom-style YouTube recording paste per session. **Slice 60 (Nuevo mes generator) is built:** fafd397 (2026-09-22) 8-row template including `flex`, assign-on-strip, optional `courses.theme`, auto-archive per cohort; **Mover una clase** 46ac511 (2026-11-30); cohort from prior month at same Eastern hour a0423c2 (2026-11-30). December 2026 intermediate roster mismatch corrected with one-off SQL same day (not in repo). **Slice 61 (Conversation class 4-4-4, `/conversation?session=`) is built:** commit 75a10f9 (2026-09-08) — teacher-synced rounds, plan picker (6 rondas / 3×10 / sin rondas), questions composed in Nueva clase. **Slice 62 (dialogue / Movie Talk / song session types + word flagging, ADR 009) is built:** commit 4757073 (2026-09-08) — first-class session types with kind-filtered pickers, teacher word flags (bold/underline), student No entendí requests with Realtime badges. **Slice 63 (Music class full build) is built:** commit 5b5c561 (2026-09-09) — teacher-paced steps, live worksheet, bio, meaning, IPA Truquitos, karaoke degrades without timestamps; see the Slice 63 row. **Slice 64 (Movie Talk class full build) is built:** commit a0b15d1 (2026-09-21) — teacher-paced scene steps, character band, teacher class answers, word-flag notes (ADR 014). **Slice 65 (Pronunciación Class 2) is built:** Nueva clase can create a live-only pronunciation session; Class 1 dictado/coral/pronunciación stay hidden for students until that session's `session_start_time`. **Design overhaul P01–P03, P05–P08 (2026-09-27):** word help is a short sheet; lookups persist until tap-to-clear (`word_lookups.cleared_at`); Inicio resume **Seguir la lección**; ActionButton in-flight verbs; sentence highlight on story audio; logged-out preview only if `stories.is_free`; student `/progress` drops dictation percents. P04 (need-state chips) is rejected. **Slice 69 (word-flag rollup) is built (95fa31a, 2026-09-28):** deleting a `word_flag_requests` row, by session cascade or by the teacher converting a request into a flag, upserts `word_flag_request_rollup` and appends one `learning_events` row (`event_type = word_flag_request`). No UI. Requests stay the live session signal. The cursor prompt called this slice 68; PRD 68 is the design overhaul. **Slice 70 (check-answer error tags) is built (d007dd6, 2026-09-28):** the existing check-answer call also returns controlled `error_tags`. Valid tags are stored as `learning_events` (`check_answer_error`). The student response stays `{ corrections, note }`. No UI, no migration. **Slice 71 (teacher observation) is built (2645e21, 2026-09-28):** `teacher_observation` sets and clears sticky `user_topic_evidence`. After Terminar clase, Notas de clase tags each enrolled student. The same form sits on the student page. The 21 error names are catalog rows in `error_tags`. **Slice 72 (Ficha) is built (9bbdebf, 2026-09-29):** teacher-only read of one student's deficiencies on `/teacher/classes/[id]/students/[studentId]` (active flags, recent check-answer errors, merged No entendí words, weak IPA sounds, observation history). No scores. No student UI. **Slice 73 (Analíticas v1) is built (9351d17, 2026-09-29):** `/teacher/analytics` is the group rollup. Course tabs pick the roster; lookups, errors, and sticky sounds are all-time for those students. Words are `word_lookups` (**Palabras más consultadas**), not the No entendí rollup. Counts only. Phonetic flags with ≥3 students are sound-bank candidates. Slice 39 `/progress` remains the progress drill-down. **Slice 74 (mission picker) is built (86308ff, 2026-09-29):** one active `student_missions` row per student. Ranking is teacher observation, then a grammar tag whose direct prerequisite is not also flagged, then the oldest flag. Vocabulary cannot be a mission. A teacher clear of the active tag graduates it and appends `mission_graduated`. No student UI. **Slice 75 (drill engine) is built (0aa777d, 2026-09-29):** `drill_items` catalog plus `drill_item_state` spacing/graduation. Seeder loads 41 authored items. No student UI. **Slice 76 (mission card + Drill Lab) is built (65ed4cd, 2026-09-30):** Inicio mission card under Seguir la lección (tag `display_name`, Practicar, más tarde to next local midnight), Práctica reciente removed from Inicio, Herramientas Laboratorio de práctica card with tu colección count, `/tools/practica` one-item session, `POST /api/drills/attempt`. No migration. **Slice 77 (sentence reference numbers) is built (2d9a175, 2026-09-30):** every 5th sentence in `kind=story` running text shows a muted 1-based marker (5, 10, 15…) inside `.sentence-unit`; same ID on phone and desktop; song bios opt out; dialogue / Movie Talk / song unmarked. No migration. **Slice 78 (onboarding copy v2) is built (fe35a16, 2026-10-03):** classic `kind=story` steps show a short instruction list plus a one-time vault-sourced why callout from `src/lib/lesson-copy.ts`. Sticky header and dots unchanged. Personal why omitted in classroom-live. **Slice 85** gives the dialogue read step its own copy (`DIALOGUE_READ_COPY`); other dialogue steps still inherit story copy. **Slice 79 (first-run welcome) is built (b79ba68, 2026-10-03):** `/welcome` plus inline WelcomeGate on Inicio and `kind=story` lessons; `localStorage welcome-seen`; teacher preview skipped. **Slice 80 (video summary step instructions) is built (224dacc, 2026-10-03):** Traducción steps render `StepInstructions` from `VIDEO_SUMMARY_COPY` (no orientation strip). **Slice 81 (presentation + video summary why cards) is built (b257b4a, 2026-10-03):** presentation cycle steps and Traducción steps show mode-aware instructions plus first-time `MicroExplanation` why cards. **Slice 82 (step instruction layout) is built (9643ce8, 2026-10-05):** one visible `label-md` line per step, **Cómo** sheet, quieter why cards. **Slice 82b (compact copy wiring) is built (68028b6, 2026-10-04):** `line` and `whyShort` are the visible copy; the sheet is ¿Qué hago? then ¿Por qué?; `lineLive` for Traducción and Respuestas. **Slice 83 (Movie Talk instructions) is built (172a71d, 2026-10-04):** Warm-up, Sinopsis, scene Video, and scene Diálogo use `MOVIE_TALK_COPY`. Fin has none. **Slice 84 (conversation onboarding) is built (44bee57, 2026-10-05):** `CONVERSATION_COPY` one-liner, first-time why card, and Cómo sheet on `/conversation?session=`. **Slice 85 (dialogue read onboarding) is built (58666ab, 2026-10-05):** `DIALOGUE_READ_COPY` on the dialogue read step; other dialogue steps inherit story copy. **Slice 86 (music onboarding) is built (5e8027d, 2026-10-06):** `MUSIC_COPY` on El artista, Primera escucha, Completa la canción, La letra, and Truquitos y karaoke. **Slice 87 (multi-course commerce) is built (2026-10-10):** `courses.format`, beginner level, `course_lessons`, `products` / `product_items` / `purchases`. Each library grants only its own level. Beginner unlock is per course. Inicio card keeps Continuar until the course is finished. No Stripe Checkout. Consumer paid tier, beginner UI, reverse translation, and print (slices 40–44, 50–53) are not built. **Slice 88 (public sound chart) is built (2026-10-11):** `/sounds` plus a public `/tools` door (Guía de sonidos for everyone, Laboratorio de práctica sends logged-out visitors to login). Chart tap plays the keyword. A second tap within 1.2s plays it slower. Video is a separate control. Minimal-pairs drill is a later slice. No schema. **Slice 89 (Spanish lens) is built (2026-10-12):** Info on each sound card, Comparar con español switch on the Guía de sonidos title row (sticky, default off, localStorage), igual cards inverted to a dark fill, parecido terracotta border, unico dashed and Spanish vowel ghosts on the monophthong trapezoid only. Quiet En español block on `/sounds/[id]`. No schema. **Slice 90 (Iplo audio course) is built (2026-10-15):** Day 1 only at `/lesson/iplo-day-1`, kind `audio_course`, unpublished self-paced course Inglés por los Oídos. Paper Light. Pause is `pauseAt`. Course meter stays /23 until 23 lessons exist. **Slice 91 (question capture) is built (2026-10-14):** student `?` button stores a help-request ticket (`question_requests`). No translator. No AI. Teacher session page polls Preguntas (N); student page lists recent 10. Production at `https://learn.profekyle.com`: live Stripe webhook verified (200). Remaining ops: Supabase Auth Site URL + redirect URLs. Classroom placement (`classroom_level`) is separate from Stripe price: teacher move sets the live Zoom group for this month and future courses Slice 92 (Iplo UX round 2, 2026-10-15) adds narration karaoke, a lead-stripped input, Palabras de hoy, and seedVersion. **Slice 94 (teacher polish pass 1, 2026-10-26):** Este mes merges today's class into its group card, lists classes without content, and fills the right panel with the 8-class strip; shared teacher page header and button classes. **Slice 95 (teacher polish pass 2, 2026-10-26):** the group page gets the shared header, a quiet Tema and Zoom line, the today band, and one-line class rows whose actions live in the right panel; roster cards link to the student page, where Mover and Quitar now live. **Slice 96 (teacher polish pass 3, 2026-10-26):** Contenido catalog uses TeacherPageHeader; four create links; Cursos and Productos on the muted line; kind · level before the title; count above the list; hide 0 palabras. **Slice 97a (Evaluación flow skeleton, 2026-10-30):** public `/evaluacion`, no login (ADR 017). Opener, silent adaptive placement (exact-fraction bands), confirmation pass, result with miss map + Circle offer + skippable email, review. Classic scoped skin, not Paper Light. 120 items seeded, all `draft` (production serves `approved` only). Copy, pixel, and MailerLite are stubs. **Slice 97b (minimal pairs, 2026-10-30):** after the grammar verdict, 4 pairs × 3 items (Kyle's 11-pair bank in code), audio through an API route that hides the word, missing audio fails soft, "Tu oído" report rows route to Pronunciación. **Slice 98 (Iplo course list):** `/course/[courseId]` lists the days that exist. Inicio meters ready lessons (`2/5`) and does not say the course is finished until all 23 are in the catalog and done. After Listo, Siguiente or Volver al curso. No schema. **Slice 99 (check-answer error tags, 2026-11-02):** `ERROR_TAG_SEEDS` 35 → 37 with `narrative_tense_drift` and `subjunctive_interference`; check-answer prompt synced. **Slice 100 (gerunds/infinitives merge, 2026-11-24):** `gerund_after_preposition` + `negative_infinitive` → `gerunds_and_infinitives` (37 → 36); survivor id kept. **Rich text in story body (2026-11-30):** `body_text` stores `**bold**`, `*italic*`, `__underline__`, and `[[letter]]` / `[[/letter]]`. `src/lib/rich-text.ts` is the only stripper. Word positions stay on the plain tokens. Letter block is `.story-letter` (italic Palatino, 36px line, 24px indent after the first line). No schema. Santa's list letter is wrapped. **Slice 101 flashcards prototype (2026-12-04):** `flashcard_items` + `flashcard_state`; word-sheet `+` captures word + sentence; repaso appends up to 5 due flashcards; no-level students review captured cards; counts read "Tarjetas dominadas · Aprendiendo"; check-answer error tags auto-add that tag's cards; 17 error cards + 612 unserved `mcw-beginner` rows seeded. **Slice 102 (presentation multiple choice and true/false, 2026-12-08):** questions in `segments` may be `open` (default), `mc`, or `tf`. No migration. History of Christmas is in the presentation seeder. Merge danger: low, JSONB only. **Parallel classroom cohort (2026-11-02, ADR 018):** `courses.cohort` and `profiles.classroom_cohort` are `main` or `extra`. Stripe and Nuevo mes enroll only the matching cohort. New payments stay in `main`. Nuevo mes copies the prior month at the same Eastern hour into the matching cohort. A brand-new hour still starts empty when it is the second group of the month. A roster move keeps the student in that horario next month. Archive and Zoom inherit stay inside the cohort. **Slice 103 (Vocabulario de la clase, 2026-12-08):** `flashcard_items.origin` gains `class_vocab` plus `course_session_id`. Teacher plus writes that session's list. Students see Vocabulario de la clase only after class, and only when a card exists. Presentation and exam convert with one button. Traducción saves from two selections. Import is `scripts/import-class-vocab.ts` and a paste box. **103b:** select, then Agregar a mis tarjetas. Empty sentences come from the lesson. `content_source` text is lesson, conversation, or null. Merge danger: two-way door, additive. **Invite placement + Thrivecart (2026-12-09):** teacher invite writes level and cohort (`main` / `extra`) and enrolls the live group. Null `classroom_level` shows waiting copy instead of a class-link seed. `POST /api/webhooks/thrivecart` enrolls PayPal and Stripe purchases. Stripe webhook unchanged. **Word flags live (2026-12-09):** classroom-live students subscribe to `word_flags` (`REPLICA IDENTITY FULL`, migration `20261210_word_flags_realtime.sql`) and refetch that story's marks on change or when the tab becomes visible. The 3-second poll is gone. ADR 014 amended. Merge danger: one-way door for the publication membership; dropping the table from the publication returns students to a stale list until the tab is reopened. **Month roster after pause (2026-12-28):** the group roster, session attendance list, and Este mes / Grupos student counts keep a paused or cancelled student who attended at least one class that month. Zero-attendance paused or cancelled students stay hidden. Nuevo mes still enrolls `active` only. Estudiantes stays paying-only. No schema. **Slice 105 (class-vocab visibility, 2026-12-28):** teachers on story and dialogue session links resolve `sessionId` and classroom `readerMode`, so Vocabulario de la clase appears. Writing and conversation get that last step. Exam Task 1 / Task 3 student picker stays a later slice. No schema.

---

## 1. Product Overview

### What we're building

A web-based interactive reading platform that hosts Profe Kyle's existing self-learning English courses (stories, dialogues, comprehension questions, pronunciation drills) in an interactive format where learners can hover/click any word to get instant Spanish translation, phonetic transcription, and audio pronunciation.

### The problem it solves

Kyle's courses are high-quality but have always been sold as PDF + audio downloads. The Latin American market has been burned by low-quality self-learning courses, and a PDF is a PDF — customers can't distinguish quality before buying. The interactive reader turns the product from "another PDF course" into "an experience you can try for free and feel the difference."

### The business model

```
Free story (no signup) → $47 lifetime all-access → $7-9/month AI Coach (future)
                                    ↓
                        Some students reach pre-intermediate
                                    ↓
                        Upsell to live group classes (main revenue)
```

### Target audience

Spanish-speaking Latin American adults learning English. Phone-first users. Skeptical of self-learning courses due to past experiences with institutes, Duolingo, and low-quality PDF courses.

---

## 2. Guiding Principles

1. **Reading and listening are the foundation.** The app's primary activity is reading stories. Everything else (SRS, TPRS, pronunciation) is supplementary and must never interrupt the reading experience.
2. **The free story IS the sales page.** No separate landing page with promises. The product demonstrates itself.
3. **Zero download friction.** Web app + PWA. No App Store. Link in, reading in 5 seconds.
4. **Kyle's phonetic system is the differentiator.** The ö/ü/ä/ör/ë symbols, the Práctica Coral, the cultural content — this is what makes it not-Duolingo.
5. **One codebase, all devices.** Next.js + PWA. No separate iOS/Android apps.
6. **Static content is free at runtime.** Audio files generated once, hosted as MP3s. No per-listen API costs.
7. **Attempt before help.** A learner gets a real chance to listen, read, or respond before a transcript, correct answer, or feedback is shown. Help should explain one small problem and create one clear next action.
8. **Reading creates evidence.** The reader remains calm and uncluttered, but relevant interactions can show what a learner needs next: a word they cannot hear, a phrase they cannot separate, a sound they are practicing, or a response they can improve.
9. **AI supports practice, not judgment.** AI feedback is formative, specific, and in Kyle's voice. It does not predict exam scores, diagnose a learner globally, or pretend to replace a teacher.
10. **Dictation is a listening tool, not a spelling test.** Dictation reveals where the ear fails. The Práctica Coral sentences, with their phonetic respelling, serve as both the dictation prompt and the diagnostic scoring matrix. Learners train pronunciation without realizing it, because perception training IS pronunciation training.
11. **Translation is a scaffold, not the enemy.** Reverse translation (L1 to L2) builds active recall through desirable difficulty. The original text is the answer key. No teacher needed. This is not grammar-translation; it is meaning-based reconstruction that the learner eventually graduates from.
12. **Micro-explanations teach the learner why each activity works.** Each classic story step shows a short Spanish instruction list (what to do) plus a one-time "why" paragraph in Kyle's voice. Copy lives in `src/lib/lesson-copy.ts` and is sourced from the methodology vault. The why card dismisses on tap and does not repeat. Never a textbook chapter.
13. **UI Design North Stars: Spotify (mobile) + Netflix (desktop).** The app follows Spotify's mobile-first navigation pattern (bottom tabs, card lists, persistent playback bar) and Netflix's desktop pattern (horizontal rows, grid density, hover interactions). This is not aesthetic mimicry. 500 million LatAm users already know Spotify's mobile UI and Netflix's desktop UI intuitively. When a student opens the app for the first time, they should know where to tap without instructions.
14. **Teacher-first build strategy.** The app is built and tested with Kyle's real students (Confident Speaker Circle / Sistema de 8) before being packaged as a consumer product. The teacher tool comes first (Phase 2), the consumer product comes later (Phase 5). Real student data drives product refinement before spending money on consumer demand testing.
15. **IPA everywhere.** The app uses IPA for all phonetic transcriptions (tooltips, dictation, choral practice, pronunciation explanations). Kyle's custom symbols (ö, ü, ä, etc.) are deprecated in the app. IPA is universally recognized, transfers to dictionaries and other courses, and Kyle's pronunciation videos already teach IPA. One system, not two. **Kyle's dialect:** use ɑ not ɔ for the open vowel in want/walk/thought-type words (`src/lib/ipa-conventions.ts`). R-colored ɔɹ (more, wore) stays separate.
16. **Same reader, different overlay.** Classroom students and consumer students use the identical story reader and activity components. The difference is context: classroom students have answer reveals gated by the teacher, oral personal questions during class, and no dictation/choral practice during class. Consumer students get everything always. Context is determined by account role and session state.
17. **Students keep their data.** When a classroom student's subscription ends, they lose access to new materials but retain access to everything from their active period: stories read, comprehension answers, vocabulary lookups, personal responses. Their study history is permanent.
18. **Lesson types transfer to the consumer tier by default.** Every classroom lesson type is built for the live Zoom class first, but designed so that the same content and components also run teacher-less in the future consumer tier: the post-class review mode is the consumer blueprint. A design decision that makes a lesson classroom-only (teacher live input, group-dependent interaction) must be recorded in this PRD as a deliberate exception. The group exam is individually written; Zoom breakouts stay in Zoom, not in the app. Makeup after class is the teacher-less path. Ratified by Kyle 2026-09-08 during the Music class design brainstorm; exam writer exception dropped 2026-09-23; in-app group picker dropped 2026-09-24.

---

## 3. Tech Stack

| Layer | Tool | Cost | Why |
|---|---|---|---|
| Framework | Next.js 14+ (React) | $0 | Kyle has some React knowledge. Most AI agents are deeply trained on it. |
| Database + Auth | Supabase | $0 (free tier) | PostgreSQL, built-in auth (magic link), generous free tier. |
| Payments | Stripe Billing + ThriveCart | 2.9% + 30¢ per sale | ThriveCart is the checkout. Stripe holds Customer + Subscription objects. Webhook auto-creates classroom users. Students cancel/pause in ThriveCart or Stripe. |
| Audio hosting | Vercel static files / Cloudflare R2 | $0 (free tier) | MP3 files served as static assets. No per-listen cost. |
| Hosting | Vercel | $0 (free tier) | Automatic deploys from Git, perfect for Next.js. |
| SRS algorithm | SM-2 (public domain) | $0 | Anki's algorithm. ~30 lines of code. |
| State management | TanStack Query (React Query) | $0 | Data fetching/caching. Prevents common spaghetti patterns. |
| Audio generation | Edge TTS (free) or OpenAI TTS (~$2 one-time for full library) | $0-2 one-time | Generate MP3s once, host as static files. |
| Print (future) | Paged.js or WeasyPrint | $0 | HTML/CSS → print-ready PDF. Same annotation data feeds both web and print. |

### Architecture overview

```
profekyle.com (WordPress — UNCHANGED)
    ├── Blog articles (SEO content, keeps ranking)
    ├── Marketing pages (Thrive Themes)
    └── Links to app ↓

learn.profekyle.com (new Next.js app)
    ├── /free-story — one free story, no signup (demand test)
    ├── /login — Supabase Auth (magic link, both classroom + consumer)
    ├── /dashboard — role-aware:
    │     ├── classroom student → sees courses + assignments
    │     ├── consumer student → sees library + progress
    │     └── teacher → sees class list
    ├── /lesson/[slug] — the lesson player (stories, dialogues, Movie Talk, music, translation)
    │     └── ?session=abc123 — session context (classroom mode)
    │     └── /story/[slug] redirects here so old Zoom links still work
    ├── /writing — writing class (identical overlay model)
    │     └── ?session=abc123 — live timer + submit; after class, correction view
    ├── /exam — group exam / review class (virtual handout replacing Google Docs)
    │     └── ?session=abc123 — group-based submission; review mode after class
    ├── /teacher — teacher's course list (teachers only)
    ├── /teacher/classes/[id] — course detail: roster, sessions, attendance
    ├── /teacher/classes/[id]/sessions/[sessionId] — session detail: per-student completion
    ├── /teacher/classes/[id]/students/[studentId] — student detail: full interaction data
    ├── /library — all stories (Phase 5, consumer paid tier)
    ├── /review — SRS flashcard review (Phase 5)
    ├── /sounds — pronunciation sound videos library (deferred after Phase 2.5; same SoundVideo rows)
    ├── /pronunciation — production practice with Azure (Phase 3)
    └── /progress — student progress dashboard (Phase 4)
```

---

## 4. Data Structure

> Designed before any UI. Features change; data structure is permanent.
> NOTE: Kyle's custom phonetic symbols (ö, ü, ä, etc.) are deprecated in the app. All phonetic_transcription fields use IPA. The custom symbols remain in source story files and Kyle's teaching materials, but the app displays IPA exclusively.

### Catalog map (stories vs lessons)

There is no `lessons` table. Students open `/lesson/[slug]`. The row still lives in `stories`. Do not rename that table. `story_id` everywhere is a foreign key to `stories`.

| What the student does | Postgres table | How you tell them apart | Public URL |
|---|---|---|---|
| Cuento, diálogo, Movie Talk, canción | `stories` | `kind`: `story` / `dialogue` / `movie_talk` / `song`. Session types are their own values since Slice 62 (`story` / `dialogue` / `movie_talk` / `song`). | `/lesson/[slug]` |
| Traducción (Class 3 video summary) | `stories` | `kind`: `video_summary`. Session type is `video_summary`. Teacher chrome: Traducción. | `/lesson/[slug]` |
| Presentación (Class 3 presentation) | `presentation_prompts` | Session type is `presentation`. Teacher chrome: Presentación. | `/presentation?session=` |
| Conversación (Class 4) | `conversation_prompts` | Session type is `conversation`. Teacher chrome: Conversación. Students never type. | `/conversation?session=` |
| Escritura | `writing_prompts` | Session type `writing`. | `/writing?session=` |
| Examen | `exam_prompts` | Session type `exam`. | `/exam?session=` |

`ContentTag.content_type` is `"story"` for every row in `stories`, including songs and Traducción. Writing and exams use `"writing_prompt"` and `"exam_prompt"`. Legacy `/story/[slug]` redirects to `/lesson/[slug]`.

Loader: `src/lib/stories.ts`. Types: `src/types/index.ts` (`Story`, `StoryKind`). Path helper: `lessonPath()` in `src/lib/activities.ts`.

### Check-answer abuse protection (Audit Fix 1, not a feature slice)

`/api/check-answer` requires a verified Supabase user. Missing/invalid sessions return 401. The answer must be a string of at most 500 characters. Slice 70 asks the same model call for `error_tags`. The HTTP response stays `{ corrections, note }`. Valid tags are stored on `learning_events` and never sent to the student.

`check_answer_rate_limits` is server-only infrastructure:
- `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`.
- `request_times timestamptz[] NOT NULL DEFAULT '{}'`: at most 10 admitted request timestamps. No question, answer, or other student content is stored.
- RLS enabled; no student/anon policies or grants. Only the service role can read/write rows or execute `consume_check_answer_request(uuid)`.
- One atomic RPC locks the user's row, drops timestamps at least one hour old, and appends the current database time only when fewer than 10 remain. This implements a rolling hour across serverless instances, including concurrent requests. Valid requests reserve a slot before OpenRouter; upstream failures still consume that slot. Invalid input consumes no slot. Database failures fail closed with 500; exhausted quota returns 429.
- Apply `supabase/migrations/20260920000000_check_answer_rate_limits.sql` before deploying the route. No new external service or environment variables. See ADR 013.

### Schema migrations (Audit Fix 2, not a feature slice)

`supabase/migrations/20260921035119_baseline_existing_schema.sql` is a schema-only dump of the live database as of 2026-09-21 (43 public tables including `stories`, `courses`, `exam_prompts`, `presentation_prompts`, `word_flags`, `song_lyric_attempts`; RLS enabled on each). It is a baseline capture, not a schema change; mark it applied with `supabase migration repair` rather than `db push`. Loose `supabase/schema-*.sql` files remain as historical documentation and are not migration history. ALL new schema changes go through `supabase/migrations/` with `supabase migration new`. New loose `schema-*.sql` files are a build-discipline violation.

### Teacher lib modules (Audit Fix 3, not a feature slice)

`src/lib/teacher.ts` is a barrel. Implementation lives in `src/lib/teacher/sessions.ts`, `groups-students.ts`, `analytics.ts`, and `attendance.ts`. Existing `@/lib/teacher` imports stay valid. `src/lib/teacher-month.ts` stays its own module. Pure move: no signature or behavior changes.

### Core entities

```
Story
  ├── id (uuid)
  ├── title (string)
  ├── slug (string, URL-safe)
  ├── level (enum: "beginner" | "pre-intermediate" | "intermediate")
  ├── kind (enum: "story" | "dialogue" | "movie_talk" | "song" | "video_summary" — default "story"; display only. ContentTag.content_type stays "story" for all five)
  ├── cefr (string, e.g. "A2/B1")
  ├── body_text (text — the full story text, plain text)
  ├── body_html (text — the story with word spans, generated from annotation)
  ├── word_count (integer)
  ├── is_free (boolean — true for the one free demo story)
  ├── youtube_url (string, nullable — songs and video summaries: YouTube clip URL)
  ├── lyric_blanks (jsonb — songs only: array of {id, prompt, answer}. 8-10 fill-in items for listening)
  ├── artist_bio (text, nullable — songs only, Slice 63: 2-3 paragraph artist mini-bio, Step 0 of the music lesson. Annotated with the same Spanish/IPA word tooltips as lyrics and story text; the words table gains a source discriminator ('body' | 'bio') so bio annotation and lyric annotation never wipe each other)
  ├── song_meaning (text, nullable — songs only, Slice 63: Kyle's teacher-authored explanation of what the song means: meaning, poetry, cultural context. NEVER AI-generated. Unlocked after the blanks step; visible in review and consumer modes)
  ├── lyrics_ipa (jsonb, nullable — songs only, Slice 63: array of {line_index, ipa_text}, the Truquitos connected-speech IPA overlay per lyric line. AI-drafted from the CLEAN lyrics (never parsed from Kyle's deck notation — disambiguation is impossible), then corrected/approved by Kyle in the Slice 55 editor)
  ├── line_timestamps (jsonb, nullable — songs only, Slice 63: array of {line_index, start_seconds, end_seconds} against the OFFICIAL VIDEO's clock — the same YouTube embed the class plays. Ratified primary generator (2026-09-09): Hermes-side tap-to-align tool `scripts/tap-align-lyrics.html` (teacher taps each line while the official video plays; timestamps the exact clock the class hears — no MP3, no offset math). Fallback: Whisper line-align on a Kyle-supplied studio MP3 for songs too dense to tap. NO karaoke_offset_seconds column — any offset bakes into the stored JSON at generation time (one timing truth). line_index is the shared 0-based non-empty-line index (`indexedLyricLines()`), same key space as lyrics_ipa. Drives karaoke highlight, auto-scroll, and per-line seek-back. Official music-video YouTube URLs only — live versions desync)
  ├── spanish_summary (text, nullable — video summaries only: Kyle's edited, English-structured Spanish translation of body_text. Displayed paragraph by paragraph during the translation activity)
  ├── free_write_minutes (integer, nullable — video summaries only: timed free writing sprint length, default 5)
  ├── synopsis (text, nullable — movie talk only, Slice 64: 2-4 sentence movie synopsis shown on the Sinopsis step)
  ├── warmup_question (text, nullable — movie talk only, Slice 64: optional; the Warm-up step exists only when this is non-empty)
  ├── learning_path (string, nullable — e.g. "pre_intermediate_stories")
  ├── sequence_order (integer, nullable)
  ├── estimated_minutes (integer, nullable)
  ├── theme (string, nullable)
  ├── language_functions (string[], nullable — e.g. "talking_about_the_past")
  ├── created_at (timestamp)
  └── updated_at (timestamp)

Word
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── position (integer — word order within the story)
  ├── text (string — the English word as it appears)
  ├── lemma (string — base form, e.g. "went" → "go")
  ├── spanish_translation (string — best translation in context)
  ├── phonetic_transcription (string — IPA, e.g. "/ðə/")
  ├── part_of_speech (string)
  ├── audio_url (string — path to MP3, /audio/words/[id].mp3)
  ├── expression_id (uuid, nullable, FK → Expression — if part of multi-word expression)
  ├── is_transparent (boolean — word doesn't need translation, e.g. "pizza")
  └── source (text, default 'body', CHECK ('body','bio') — Slice 63: lyric/story words vs artist bio words so re-annotation of lyrics cannot wipe bios)

Expression (multi-word units)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── text (string — full expression, e.g. "pull the wool over my eyes")
  ├── spanish_translation (string)
  ├── explanation (text — what it means, why it's used)
  └── word_ids (uuid[] — ordered list of Word IDs that form this expression)

StoryAudio
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── audio_url (string — path to full-story MP3)
  ├── voice (string — "kyle" | "edge-tts" | "openai-tts")
  └── duration_seconds (integer)

StoryAudioToken
  ├── id (uuid)
  ├── story_audio_id (uuid, FK → StoryAudio)
  ├── word_id (uuid, FK → Word)
  ├── position (integer — token order within the audio)
  ├── start_ms (integer)
  └── end_ms (integer)

ComprehensionQuestion
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── position (integer — question order)
  ├── question (text)
  ├── answer (text — included for pre-int self-study; null for intermediate; movie talk: the deck answer, or the seed-time AI draft when the deck has none — flagged, teacher-reviewed)
  └── level (enum: "factual" | "inferential")

MovieTalkScene (one row per scene; Slice 64 — the scene's clip + question range. The transcript itself lives in `stories.body_text`, not here: one `Name-Dialogue` line per turn, scenes separated by a `***` line — the exact format Slice 62's reader already renders ("Escena N" dividers) and the annotation/flags/tooltips anchor to. Scene rows add the clip data the reader doesn't have)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story, ON DELETE CASCADE)
  ├── scene_number (integer — 1-based order; must match the order of `***`-separated scenes in body_text)
  ├── youtube_url (text, nullable — the scene clip; null renders the graceful "clip no disponible" state, the rest of the lesson works)
  ├── start_seconds (integer, nullable — the deck's `&t=` offset; the synced embed seeks here on load)
  ├── end_seconds (integer, nullable — auto-pause point at the scene's end; null = play to the end of the clip)
  ├── question_start_position (integer, nullable — first ComprehensionQuestion.position belonging to this scene)
  └── question_end_position (integer, nullable — last ComprehensionQuestion.position belonging to this scene; null range = scene has no questions)
  UNIQUE (story_id, scene_number)

Scene questions: reuse ComprehensionQuestion (FK to the same story). The seed assigns `position` so each scene's questions group contiguously (scene 1's questions first, then scene 2's...). The step builder slices them per scene via the per-scene ranges on the rows. The reader's speaker regex gains the movie-talk format: `Name-` at line start renders as a styled speaker name (terracotta label, same as dialogue), is excluded from word-annotation anchoring, and is the character-band's matching key; `Name:` (dialogue format) continues to work unchanged.

PersonalQuestion
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── position (integer)
  └── question (text)

DictationPrompt
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── position (integer)
  ├── source_type (enum: "practica_coral" | "story_sentence" — practica_coral uses the story's existing Práctica Coral sentence)
  ├── standard_text (text — the sentence in standard spelling, withheld until learner submits attempt)
  ├── phonetic_text (text — the phonetically respelled version, used as the scoring matrix)
  ├── start_ms (integer, nullable — excerpt start in StoryAudio, for audio playback)
  ├── end_ms (integer, nullable — excerpt end in StoryAudio)
  ├── error_taxonomy (jsonb — pre-authored error labels per word/segment: "unknown_word" | "word_boundary" | "reduced_form" | "sound_contrast" | "stress" | "missed_detail")
  ├── explanation (text — one-sentence Spanish explanation in Kyle's voice, pre-authored)
  └── created_at (timestamp)

DictationAttempt
  ├── id (uuid)
  ├── user_id (uuid, FK → User, nullable for anonymous free-story session)
  ├── session_id (string, nullable — anonymous free-story session)
  ├── dictation_prompt_id (uuid, FK → DictationPrompt)
  ├── attempt_number (integer)
  ├── response_text (text — what the learner typed)
  ├── error_analysis (jsonb, nullable — word-by-word comparison against standard_text, cross-referenced against phonetic_text)
  ├── transcript_revealed_at (timestamp, nullable)
  ├── submitted_at (timestamp)
  └── completed_at (timestamp, nullable)

ReverseTranslationPrompt
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── position (integer)
  ├── english_text (text — the original English sentence)
  ├── spanish_reference (text — Kyle's Spanish translation of the sentence)
  ├── prompt_type (enum: "key_sentence" | "practica_coral" | "twist_line")
  └── created_at (timestamp)

ReverseTranslationAttempt
  ├── id (uuid)
  ├── user_id (uuid, FK → User, nullable for anonymous free-story session)
  ├── session_id (string, nullable)
  ├── reverse_translation_prompt_id (uuid, FK → ReverseTranslationPrompt)
  ├── forward_translation (text — learner's L2 to L1 translation, Step 2)
  ├── forward_submitted_at (timestamp)
  ├── reverse_translation (text, nullable — learner's L1 to L2 reconstruction, Step 3, after 24-48h delay)
  ├── reverse_submitted_at (timestamp, nullable)
  ├── comparison_viewed_at (timestamp, nullable — when learner saw the original English text for comparison)
  └── completed_at (timestamp, nullable)

PersonalResponse
  ├── id (uuid)
  ├── user_id (uuid, FK → User, nullable for anonymous free-story session)
  ├── session_id (string, nullable)
  ├── personal_question_id (uuid, FK → PersonalQuestion)
  ├── response_text (text, nullable)
  ├── response_audio_url (string, nullable — Phase 3)
  ├── attempt_number (integer)
  ├── feedback_json (jsonb, nullable — structured formative feedback from AI)
  ├── submitted_at (timestamp)
  └── revised_from_id (uuid, nullable, FK → PersonalResponse — links a revision to the original attempt)

MicroExplanation
  ├── id (uuid)
  ├── activity_type (enum: "dictation" | "reverse_translation" | "story_audio" | "comprehension" | "personal_questions" | "tprs_circling" | "pronunciation" | "video_summary_free_write" | "video_summary_translation")
  ├── text (text — one or two sentences in Spanish, Kyle's voice)
  ├── research_ref (string, nullable — wiki page name for the underlying research, e.g. "dictation-and-dictogloss-research")
  ├── display_count (integer, default 1 — how many times to show before suppressing)
  └── created_at (timestamp)

PronunciationDrill
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── symbol_legend (text — the ö/ü/ä/ör block, or null if using a different focus)
  ├── focus_type (enum: "sounds" | "ed-s-rules" | "emphasized-syllable")
  ├── focus_content (text — the specific drill content for this story)
  ├── practica_coral_standard (text — sentence in standard spelling)
  ├── practica_coral_phonetic (text — Kyle's respelling, for source files and teaching materials)
  ├── practica_coral_ipa (text — student-facing IPA of the Práctica Coral sentence)
  ├── word_notes (jsonb — [{ word, note }] Kyle's word-by-word pronunciation notes, shown after dictation)
  └── coral_audio_url (string — path to the Práctica Coral MP3)

ChoralPracticeCompletion
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── story_id (uuid, FK → Story)
  ├── rounds_completed (integer — 5 = full practice)
  └── completed_at (timestamp)

User
  ├── id (uuid)
  ├── email (string, unique)
  ├── role (enum: "student-classroom" | "student-consumer" | "teacher")
  ├── stripe_customer_id (string, nullable — links to Stripe for subscription management)
  ├── subscription_status (enum: "active" | "cancelled" | "paused" | "none" — "none" for consumer lifetime buyers)
  ├── purchased (boolean — has paid $47 lifetime, consumer only)
  ├── purchased_at (timestamp, nullable)
  ├── classroom_level (enum: "pre-intermediate" | "intermediate" | null — teacher-assigned live Zoom group. Stripe price seeds this only when null. Teacher move always wins. New monthly courses auto-enroll from this field, not from the ThriveCart price.)
  ├── classroom_cohort (enum: "main" | "extra" — which parallel room inside that level. Default main. Stripe never writes it. Teacher move sets it. ADR 018.)
  ├── welcome_seen_at (timestamp, nullable — set when the account dismisses the first-run welcome. Null means unseen. Not written by Stripe.)
  └── created_at (timestamp)

SubscriptionPeriod (tracks active subscription windows for material access)
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── stripe_subscription_id (string)
  ├── started_at (timestamp)
  ├── ended_at (timestamp, nullable — null means currently active)
  └── status (enum: "active" | "cancelled" | "paused")

Course (a group of students in the Confident Speaker Circle / Sistema de 8)
  ├── id (uuid)
  ├── name (string — "Inglés Intermedio" or "Inglés Pre-Intermedio")
  ├── level (enum: "pre-intermediate" | "intermediate")
  ├── cohort (enum: "main" | "extra" — parallel room. main receives Stripe payers. extra starts empty. ADR 018.)
  ├── teacher_id (uuid, FK → User)
  ├── created_at (timestamp)
  ├── archived (boolean — for courses that ended)
  ├── zoom_url (string, nullable — monthly Zoom room for this group. Same URL for all 8 sessions. Students and teacher open it from the class-day join card.)
  └── theme (string, nullable — optional monthly theme shown as one subtitle on teacher cards and student Lecciones headings. Slice 60. Omit the line when empty.)

CourseEnrollment
  ├── id (uuid)
  ├── course_id (uuid, FK → Course)
  ├── student_id (uuid, FK → User)
  ├── enrolled_at (timestamp)
  └── display_name (string — what the teacher calls them: "Sofia G.")

CourseSession (one class meeting, one catalog activity assigned)
  ├── id (uuid)
  ├── course_id (uuid, FK → Course)
  ├── session_type (enum: "story" | "writing" | "exam" | "video_summary" | "presentation" | "conversation" | "pronunciation" | "dialogue" | "movie_talk" | "song" | "flex" — presentation uses presentation_prompt_id; conversation uses conversation_prompt_id (Slice 61); pronunciation remains live-only, no prompt FK, no story_id (Slice 65: Nueva clase can create it); dialogue/movie_talk/song point at story_id with the matching Story.kind since Slice 62, but generated empty rows may have story_id null until assigned (Slice 60); flex is the unresolved Class 3 slot, all FKs null, live-only until resolved)
  ├── story_id (uuid, FK → Story, nullable — set for story / dialogue / movie_talk / song / video_summary once content is assigned; generated empty rows may be null until Elegir contenido)
  ├── writing_prompt_id (uuid, FK → WritingPrompt, nullable — required when session_type is "writing")
  ├── exam_prompt_id (uuid, FK → GroupExamPrompt, nullable — required when session_type is "exam")
  ├── presentation_prompt_id (uuid, FK → PresentationPrompt, nullable — required when session_type is "presentation")
  ├── conversation_prompt_id (uuid, FK → ConversationPrompt, nullable — required when session_type is "conversation"; Slice 61)
  ├── **dialogue** sessions (Slice 62): session_type = "dialogue", story_id set where stories.kind = "dialogue". Reuses the story lesson path (`/lesson/[slug]`), reader session type, and label "Diálogo" — no conversation_prompt_id, no new FK. Mirrors how video_summary reuses story_id.
  ├── round_current (integer, default 0 — conversation sessions only: which 4-4-4 round is active, 0 = before round 1, 7 = all rounds done. Teacher-driven via "Siguiente ronda")
  ├── round_state (text, default 'idle' — conversation sessions only: 'idle' | 'running' | 'stopped'. Teacher starts/stops the round timer)
  ├── round_started_at (timestamptz, nullable — when the teacher started the current round; students compute the countdown from this + round length derived from their course level)
  ├── session_date (date)
  ├── session_start_time (timestamp — when the 90-min class window opens)
  ├── session_end_time (timestamp — session_start_time + 90 min; scheduled end, not the teaching-mode cutoff)
  ├── class_ended_at (timestamp, nullable — teacher taps Terminar clase. Review mode starts then. If still null four hours after session_end_time, teaching mode ends on its own.)
  ├── answers_revealed (boolean, default false — story sessions only; auto-flips to true when class_ended_at is set, or at the overtime cap)
  ├── timer_started_at (timestamp, nullable — writing and exam: set when teacher clicks Iniciar, synced via Supabase Realtime. Lives on the session so the same prompt can be reused.)
  ├── exam_timer_mode (text, default 'until_end_offset' — exam only: 'until_end_offset' countdown to session_end minus exam_timer_minutes; 'from_start' N minutes after Iniciar)
  ├── exam_timer_minutes (integer, default 20 — exam N for the timer mode above)
  ├── exam_class_answers (jsonb, default {} — live teacher accepted answers + revealed flags, keyed t1-0 / t2-1 / t3-9)
  ├── exam_score_published_at (timestamptz, nullable — when the live exam score was published)
  ├── video_playing (boolean, default false — classroom YouTube: teacher is playing. Students follow while teaching mode is on.)
  ├── video_seconds (real, default 0 — classroom YouTube playhead in seconds)
  ├── video_rate (real, default 1 — classroom YouTube playback rate)
  ├── video_updated_at (timestamp, nullable — last teacher play/pause/seek)
  ├── lesson_step_current (text, nullable — teacher-paced lessons, Slice 63: the step the teacher is on; students in live classroom mode are locked to at most this step. Presentation uses its own presentation_step encoding; music uses 'bio' | 'video' | 'blind_listen' | 'blanks' | 'lyrics_meaning' | 'truquitos_karaoke'. The pattern generalizes to every step-based lesson type — PRD Kyle's Rules #17)
  ├── lesson_step_locked (boolean, default false — Slice 63: when true, live-classroom students cannot navigate past lesson_step_current (back-viewing earlier steps stays allowed). Review mode and consumer mode are always free-navigate. Teacher toggles it from the song lesson page, not the session page)
  ├── song_class_answers (jsonb, default {} — Slice 63: live teacher-typed answers for song blanks, keyed by blank id. Student submissions stay in song_lyric_attempts. When the teacher starts typing a blank, student phones replace that blank's on-screen text with the teacher's text.)
  ├── movie_talk_class_answers (jsonb, default {} — Slice 64: live teacher-typed answers for movie talk questions, keyed by question position. Student typed answers stay in comprehension_responses. Realtime-pushed to phones; no Listo button.)
  ├── notes (text, nullable — teacher's instructions to students)
  ├── session_link_token (string — unique token for the Zoom chat link)
  ├── recording_youtube_url (text, nullable — YouTube recording pasted by the teacher after class)
  └── created_at (timestamp)
  CHECK: story sessions have no writing/exam/presentation/conversation prompt FKs (`story_id` may be null until assigned); writing sessions have writing_prompt_id and no story_id/exam_prompt_id/presentation_prompt_id; exam sessions have exam_prompt_id and no story_id/writing_prompt_id/presentation_prompt_id; video_summary sessions have no writing/exam/presentation/conversation prompt FKs; presentation sessions have presentation_prompt_id and no story_id/writing_prompt_id/exam_prompt_id; dialogue/movie_talk/song sessions (Slice 62/60) have no writing/exam/presentation/conversation prompt FKs (`story_id` may be null on generated empty rows); pronunciation and flex have all content FKs null. One session, one activity. (`course_sessions_session_type_check` and `course_sessions_activity_check`; Slice 60 added `flex` and dropped `story_id IS NOT NULL` on dialogue/movie_talk/song.)

WritingPrompt (catalog content, reusable for live class and later self-study)
  ├── id (uuid)
  ├── title (string — short label for the teacher list)
  ├── prompt_text (text — the question students respond to. Intermediate may store up to 6 questions as a numbered list. A single question stays plain text.)
  ├── writing_time_minutes (integer — 20 for intermediate, 10 for pre-intermediate)
  ├── level (enum: "pre-intermediate" | "intermediate")
  ├── structure_lesson (text, nullable — intermediate only, shown on the Ejemplo step above the sample)
  ├── rubric_text (text, nullable — intermediate only, TOEFL/IELTS rubric, display-only, no numeric score)
  ├── example_paragraph (text, nullable — both levels, shown on the Ejemplo step)
  ├── created_by (uuid, FK → User)
  └── created_at (timestamp)

SessionAttendance
  ├── id (uuid)
  ├── course_session_id (uuid, FK → CourseSession)
  ├── student_id (uuid, FK → User)
  ├── attended (boolean — true if the student clicked the session link while teaching mode is on, or if the teacher marked them present)
  └── first_opened_at (timestamp, nullable — when the student first clicked the link. Null if the teacher marked attendance and the student never opened)

ComprehensionResponse
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── comprehension_question_id (uuid, FK → ComprehensionQuestion)
  ├── course_session_id (uuid, nullable, FK → CourseSession — links to the class session if classroom student)
  ├── response_text (text — what the student typed)
  ├── revealed_answer (boolean — did they click "Ver respuesta" / was it auto-revealed in review mode)
  ├── revealed_at (timestamp, nullable)
  └── submitted_at (timestamp)

WordLookup (tracks which words students tap for translation)
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── word_id (uuid, FK → Word)
  ├── story_id (uuid, FK → Story)
  ├── course_session_id (uuid, nullable, FK → CourseSession)
  └── looked_up_at (timestamp — first lookup per word per student per story; subsequent taps on same word by same student are not logged)

WritingSubmission (one student's written response)
  ├── id (uuid)
  ├── writing_prompt_id (uuid, FK → WritingPrompt)
  ├── user_id (uuid, FK → User)
  ├── course_session_id (uuid, nullable, FK → CourseSession — null reserved for future self-study)
  ├── submission_text (text — what the student wrote)
  ├── started_at (timestamp — when the timer started for this student)
  ├── submitted_at (timestamp, nullable — when student clicked submit or auto-submitted at zero)
  ├── elapsed_seconds (integer — actual writing time, for WPM calculation)
  ├── word_count (integer — computed on submit, shown for both levels)
  ├── wpm (float, nullable — word_count / elapsed_seconds * 60, pre-intermediate only)
  ├── status (enum: "draft" | "submitted" | "corrected")
  └── created_at (timestamp)

WritingCorrection (teacher's corrections on a submission)
  ├── id (uuid)
  ├── writing_submission_id (uuid, FK → WritingSubmission)
  ├── corrected_text (text — the plain text corrected version)
  ├── correction_diff (jsonb — auto-computed array of {text, type: "kept"|"added"|"deleted"} segments, using `diff` npm package word-level mode)
  ├── inline_notes (jsonb, nullable — array of {word_index, note} for inline teacher comments)
  ├── good_vocabulary (jsonb, nullable — array of word indices the teacher highlighted as good vocabulary)
  ├── corrected_by (uuid, FK → User — teacher's user id)
  └── corrected_at (timestamp)

GroupExamPrompt (catalog content, reusable for live class — the virtual handout replacing Google Docs)
  ├── id (uuid)
  ├── title (string — short label for the teacher list, e.g. "Examen Noviembre — Intermedio")
  ├── level (enum: "pre-intermediate" | "intermediate")
  ├── theme (string, nullable — the month's topic, for teacher reference)
  ├── vocabulary_list (jsonb — array of {id: int, english: string, spanish: string}. 20-22 items. The base-form English words students pick from for Task 1)
  ├── fill_in_translation (jsonb — array of {number: int, sentence: string, slots: [{spanish_word: string, expected_english: string, acceptable_variations: string[], morphological_note: string, nullable}]}. The numbered story for Task 1. Each sentence contains 1-3 Spanish words in parentheses. expected_english matches a vocabulary_list item. Morphological transformation is validated: tense, plural, etc.)
  ├── task2_type (enum: "paragraph_restructuring" | "sentence_correction" — determined by level: intermediate = paragraph_restructuring, pre-intermediate = sentence_correction. Can be overridden by teacher for edge cases)
  ├── paragraph_restructuring (jsonb, nullable — intermediate Task 2. Array of {number: int, sentence: string, correct_position: string}. 6-9 scrambled sentences. correct_position is the paragraph slot "1".."N". UI labels rows A, B, C in list order. Students type the number in the blank.)
  ├── sentence_correction (jsonb, nullable — pre-intermediate Task 2. Array of {number: int, sentence: string, is_correct: boolean, corrected_version: string, nullable}. 10 sentences (7 incorrect + 3 correct), shuffled. If is_correct = true, corrected_version is null. If incorrect, corrected_version is the target English sentence)
  ├── translation_sentences (jsonb — Task 3. Array of {number: int, spanish: string, accepted_english: string[], acceptable_variations: string[]}. 10 Spanish sentences. Sentences 9-10 are conditionals (9 = 2nd conditional, 10 = 3rd conditional). accepted_english allows multiple valid translations)
  ├── task1_title / task1_instructions / task2_title / task2_instructions / task3_title / task3_instructions (text, nullable — English titles and instructions shown on each task step)
  ├── time_limit_minutes (integer, default 45 — makeup / self-study only. Live class uses the session timer, not this field)
  ├── created_by (uuid, FK → User — teacher's user id)
  └── created_at (timestamp)

ExamGroup (unused for live class. Zoom breakouts stay in Zoom. Table kept for old rows.)
  ├── id (uuid)
  ├── course_session_id (uuid, FK → CourseSession — the exam session)
  ├── group_label (string — teacher-assigned label, e.g. "Grupo A", "Grupo B")
  ├── writer_id (uuid, nullable, unused — kept for old rows)
  ├── member_ids (uuid[] — students in this group)
  └── created_at (timestamp)

GroupExamSubmission (one student's answers)
  ├── id (uuid)
  ├── exam_prompt_id (uuid, FK → GroupExamPrompt)
  ├── exam_group_id (uuid, nullable, FK → ExamGroup — unused for live class; null for new rows)
  ├── course_session_id (uuid, FK → CourseSession)
  ├── user_id (uuid, FK → User — the student who owns this row)
  ├── task1_answers (jsonb — array of {slot_index: int, answer: string}. One entry per Spanish word slot in the fill-in translation story)
  ├── task2_answers (jsonb — intermediate: array of {sentence_number: int, assigned_position: string}. Pre-intermediate: array of {sentence_number: int, is_correct: boolean, corrected_text: string, nullable})
  ├── task3_answers (jsonb — array of {sentence_number: int, english_translation: string})
  ├── started_at (timestamp — when this student first saved)
  ├── submitted_at (timestamp, nullable — live freeze at timer 0, or makeup after all three Entregar)
  ├── task1_submitted_at / task2_submitted_at / task3_submitted_at (timestamptz, nullable — makeup per-task Entregar)
  ├── status (enum: "in_progress" | "submitted")
  ├── review_revealed_at (timestamp, nullable — unused; live reveal is exam_class_answers)
  └── created_at (timestamp)

PresentationPrompt (catalog content, reusable for live class — the virtual handout replacing Google Slides)
  ├── id (uuid)
  ├── title (string — short label for the teacher list, e.g. "Presentación: Paris")
  ├── level (enum: "intermediate" — currently intermediate only; pre-intermediate uses video summary translation)
  ├── theme (string, nullable — the month's topic, for teacher reference)
  ├── warmup_question (text, nullable — optional icebreaker displayed before the first segment)
  ├── segments (jsonb — array of segment objects, 2-3 items. Each segment:
  │     {
  │       id: int (sequential, 1-based),
  │       youtube_url: string (YouTube URL for this segment),
  │       title: string (optional label for the segment, e.g. "Part 1" or the video title),
  │       vocabulary: array of { english: string, spanish: string, example_sentence: string (nullable) }. 8-20 items. English=Spanish translation, same format as Google Slides. Example sentences use student-referenced context (nullable — only for difficult/context-dependent words).
  │       comprehension_questions: array of { id: int, question: string, answer: string }. 3-5 items. Information questions (short answer). Answer is the correct response for self-check.
  │     }
  │   )
  ├── created_by (uuid, FK → User — teacher's user id)
  └── created_at (timestamp)

PresentationResponse (one answer to one comprehension question in one session)
  ├── id (uuid)
  ├── presentation_prompt_id (uuid, FK → PresentationPrompt)
  ├── user_id (uuid, FK → User)
  ├── course_session_id (uuid, nullable, FK → CourseSession — null for future self-study
  ├── segment_id (integer — which segment within the presentation, 1-based, matching the segments array)
  ├── question_id (integer — which question within the segment, matching the comprehension_questions array)
  ├── response_text (text — what was typed)
  ├── revealed_answer (boolean — student: they clicked "Ver respuesta". Teacher row: they tapped Listo)
  ├── revealed_at (timestamp, nullable)
  └── submitted_at (timestamp)

  Teacher rows (`user_id` = the course teacher) are the live class answer. Enrolled students can SELECT those rows. During live class students do not type. After class, students write their own rows and self-check against the catalog answer.

ConversationPrompt (catalog content, Slice 61 — the virtual question sheet replacing the Google Doc for Class 4)
  ├── id (uuid)
  ├── title (string — short label for the teacher list, e.g. "Conversación: Septiembre")
  ├── level (enum: "intermediate" | "pre_intermediate" — both levels run Class 4)
  ├── theme (string, nullable — the month's topic, for teacher reference)
  ├── questions (jsonb — array of { id: int, question: string }. 3-6 questions per the methodology. Same set serves both halves: every student asks all of them (rounds 1-3) and answers all of them (rounds 4-6), so the student page has no role display. Follow-ups are verbal, not listed.)
  ├── created_by (uuid, FK → User — teacher's user id)
  └── created_at (timestamp)

  Note: no responses table. Students never type anything in Class 4 — the page is display-only (round number, countdown, questions). Attendance auto-marks from the session-link click; Slice 59 manual override covers students who never open the app. Round length is NOT stored on the prompt: it derives from the course level (pre-intermediate 4 min, intermediate 5 min).

VideoSummaryParagraph (one paragraph of the Spanish summary, with teacher's live English translation)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story — where kind = "video_summary")
  ├── position (integer — paragraph order within the summary, 0-indexed)
  ├── spanish_text (text — one paragraph of Kyle's edited, English-structured Spanish)
  ├── english_translation (text, nullable — Kyle types this live during class, one paragraph at a time. Null until teacher writes. Synced to all students via Supabase Realtime.)
  ├── translation_started_at (timestamp, nullable — when teacher first typed in this paragraph's translation field)
  └── translation_completed_at (timestamp, nullable — when teacher moved to the next paragraph or clicked "Listo")

VideoSummaryFreeWrite (one student's 5-minute free writing summary of the video)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── user_id (uuid, FK → User)
  ├── course_session_id (uuid, nullable, FK → CourseSession — null for future self-study)
  ├── submission_text (text — what the student wrote describing the video)
  ├── started_at (timestamp — when the timer started for this student)
  ├── submitted_at (timestamp, nullable — when student clicked submit or auto-submitted at zero)
  ├── elapsed_seconds (integer — actual writing time)
  ├── word_count (integer — computed on submit)
  └── created_at (timestamp)

VideoSummaryTeachingNote (teacher's inline word/phrase flags and grammar notes, created live during class)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story)
  ├── course_session_id (uuid, FK → CourseSession)
  ├── paragraph_position (integer — which paragraph the note is attached to)
  ├── selected_text (string — the word or phrase Kyle highlighted in the Spanish or English text)
  ├── note (text — Kyle's quick explanation: grammar point, vocab note, "referenced in group exam", etc.)
  ├── note_type (enum: "vocabulary" | "grammar" | "pronunciation" | "cultural" — quick classification for filtering)
  ├── text_side (enum: "spanish" | "english" — which text the highlight belongs to; Spanish notes never attach to English)
  ├── created_by (uuid, FK → User — teacher's user id)
  └── created_at (timestamp)

WordFlag (teacher's persistent per-content mark — bold/underline — on a word in the lesson text; Slice 62, ADR 009)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story, ON DELETE CASCADE)
  ├── flag_type (enum: "underline" | "bold" — underline = model pronunciation (heard live during the read), bold = explain meaning (prep-time predicted comprehension blocker))
  ├── flag_text (text — the token as it appears in body_text, matching the reader tokenization)
  ├── occurrence_index (integer — 0-based count of this token in the body_text tokenization; NOT a word_id. The words table is wiped on re-annotation, so text+occurrence is the durable anchor)
  ├── note (text, nullable — Slice 64 amends ADR 009's mark-only v1: Kyle's explanation for a flagged word, written like the writing class notes. Students tap a noted flagged word → centered lightbox with the note. The note column serves all text-centric kinds: story, dialogue, movie talk)
  ├── created_at (timestamptz)
  └── UNIQUE(story_id, flag_text, occurrence_index, flag_type) — one flag per anchor per type; the note field was added by Slice 64 (amending ADR 009's mark-only v1); no course_session_id (per-content, not per-class)

WordFlagRequest (student's "No entendí" signal on a word — Slice 62; per-student, session-scoped live classroom signal, never mutating the shared text)
  ├── id (uuid)
  ├── story_id (uuid, FK → Story, ON DELETE CASCADE)
  ├── course_session_id (uuid, FK → CourseSession, ON DELETE CASCADE — session-scoped: the badge count means "N students in THIS class asked")
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── flag_text (text — the token as it appears in body_text, same anchor convention as WordFlag)
  ├── occurrence_index (integer — same anchor convention as WordFlag)
  ├── created_at (timestamptz)
  └── UNIQUE(course_session_id, user_id, flag_text, occurrence_index) — one request per student per anchor per class; students see only their own; teacher sees the aggregated count badge live. Slice 69 does not change this table. A BEFORE DELETE trigger copies the row into WordFlagRequestRollup and LearningEvent before the request disappears.

WordFlagRequestRollup (durable per-student count of "No entendí" taps — Slice 69, ADR 015 Decision 1)
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── story_id (uuid, FK → Story, ON DELETE CASCADE)
  ├── flag_text (text — same anchor token as WordFlagRequest)
  ├── occurrence_index (integer — same anchor as WordFlagRequest)
  ├── times_requested (integer — increments by 1 each time that student's request row for this anchor is deleted)
  ├── last_requested_at (timestamptz — latest request created_at)
  ├── first_requested_at (timestamptz — earliest request created_at)
  └── PRIMARY KEY (user_id, story_id, flag_text, occurrence_index). Written only by the delete trigger. Teacher SELECT via enrollment (`teacher_owns_student`). No student policy.

LearningEvent (append-only diary — Slice 69 starts it; Slice 70 adds check-answer tags; Slice 71 adds teacher observations; Slice 74 adds mission start and graduation; Slice 75 adds drill attempts and item graduation)
  ├── id (uuid)
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── event_type (text — "word_flag_request" from Slice 69; "check_answer_error" from Slice 70; "teacher_observation" from Slice 71; "mission_started" and "mission_graduated" from Slice 74; "drill_attempt" and "drill_item_graduated" from Slice 75)
  ├── occurred_at (timestamptz — for word_flag_request, the request's created_at, when the student tapped; for check_answer_error, teacher_observation, mission, and drill events, insert time)
  ├── course_session_id (uuid, nullable, FK → CourseSession, ON DELETE SET NULL — kept when the teacher deletes the request and the session remains; null after the session row itself is deleted; always null for check_answer_error, mission, and drill events; the class id for an end-of-class observation, null from the student page)
  ├── detail (jsonb — for word_flag_request: story_id, flag_text, occurrence_index. For check_answer_error: error_tags, question truncated to 200, answer and corrected truncated to 500. For teacher_observation: flags, clears, note. For mission_started: tag_type, tag_id, name. For mission_graduated: reason. For drill_attempt: item_id, correct. For drill_item_graduated: item_id)
  └── No UPDATE or DELETE policy. Teacher SELECT via enrollment. No student policy. No backfill. Check-answer, mission, and drill inserts go through the service role.

StudentMission (one active mission per student — Slice 74, ADR 015 Decision 6)
  ├── id (uuid)
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── tag_type (text — grammar, phonetic, or error; vocabulary is rejected by the check)
  ├── tag_id (uuid — no foreign key, same convention as UserTopicEvidence)
  ├── status (text — active or graduated; default active)
  ├── started_at (timestamptz)
  ├── graduated_at (timestamptz, nullable)
  ├── dismissed_until (timestamptz, nullable — hides a future Inicio card until that instant; the mission stays active)
  ├── updated_at (timestamptz)
  └── Partial unique index on user_id WHERE status = active. Student SELECT, INSERT, and UPDATE own. Teacher SELECT via enrollment. No DELETE grant. Ranking lives in `src/lib/missions.ts`, not in a queue table.

DrillItem (authored practice catalog — Slice 75, ADR 015 Decision 6)
  ├── id (uuid)
  ├── tag_type (text — grammar, phonetic, or error; same family rule as StudentMission)
  ├── tag_id (uuid — catalog row, no foreign key)
  ├── format (text — teach, cloze, translation, or order; order ships empty)
  ├── level (text — pre_int or int; teach cards stored as int and skipped by the level filter)
  ├── content (jsonb — teach: hook, optional wordBank {make, do}, sourceUrl; cloze: text, answer, optional mcq, optional note, sourceUrl; translation: prompt, answer, optional note, sourceUrl)
  ├── active (boolean, default true)
  ├── created_at / updated_at (timestamptz)
  └── Index on (tag_id, format). Authenticated SELECT. Writes service-role only. Seeded from docs/drill-content/*.md (41 items: 3 teach + 26 cloze + 12 translation).

DrillItemState (per student per item spacing/graduation — Slice 75)
  ├── id (uuid)
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── item_id (uuid, FK → drill_items, ON DELETE CASCADE)
  ├── rounds (integer — attempts on this item)
  ├── clean_recalls (integer — toward graduation at 3)
  ├── mcq_used (boolean — MCQ is first-round only)
  ├── last_practiced_at / next_practice_at (timestamptz, nullable; null schedule = not yet due)
  ├── status (text — learning or graduated)
  ├── graduated_at (timestamptz, nullable)
  ├── updated_at (timestamptz)
  └── UNIQUE (user_id, item_id). Spacing is 2d → 7d → 14d after 1st/2nd/3rd clean recall. A miss resets clean_recalls and reschedules at 2d but does not un-graduate. Student SELECT, INSERT, and UPDATE own. Teacher SELECT via enrollment. No DELETE grant. Engine lives in `src/lib/drills.ts`.

SongLyricAttempt (student's answer to one lyric blank — the live worksheet record; Slice 63)
  ├── id (uuid)
  ├── course_session_id (uuid, FK → CourseSession, ON DELETE CASCADE — session-scoped: the in-class attempt is the scored record)
  ├── user_id (uuid, FK → auth.users, ON DELETE CASCADE)
  ├── story_id (uuid, FK → Story, ON DELETE CASCADE)
  ├── blank_id (integer — matches the lyric_blanks array item id)
  ├── typed_text (text, nullable — autosaved continuously while unsubmitted; a refresh never loses work)
  ├── is_correct (boolean, nullable — null until submitted; set at submit by case/whitespace-insensitive comparison against the blank answer)
  ├── submitted_at (timestamptz, nullable — null = still typing; set once by "Entregar respuestas", which freezes the row)
  ├── updated_at (timestamptz)
  └── UNIQUE(course_session_id, user_id, blank_id) — one row per blank per student per class; review/consumer fresh passes are NOT persisted in v1 (local state only — the in-class attempt stays the single scored record)

MusicAnalytics (derived, not stored — per-blank difficulty = miss rate grouped by blank_id over submitted attempts; per-student score = count of is_correct per user. Rendered on the teacher session page for music sessions. No new table.)

SRSCard
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── word_id (uuid, FK → Word)
  ├── interval (integer — days until next review)
  ├── ease_factor (float — SM-2 ease, starts at 2.5)
  ├── repetitions (integer — successful reviews)
  ├── next_review_date (date)
  ├── last_reviewed_at (timestamp, nullable)
  └── created_at (timestamp)

UserProgress
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── story_id (uuid, FK → Story)
  ├── status (enum: "not-started" | "in-progress" | "completed")
  ├── comprehension_score (float, nullable — % correct)
  ├── started_at (timestamp, nullable)
  └── completed_at (timestamp, nullable)

UserHighlight
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── story_id (uuid, FK → Story)
  ├── word_start (integer — character position)
  ├── word_end (integer — character position)
  ├── color (string — highlight color)
  ├── note (text, nullable — user's personal note on this highlight)
  └── created_at (timestamp)
```

### Evaluation bank (Slice 97, public `/evaluacion`)

Guest placement quiz, no login (ADR 017). Spec: `docs/PRD-slice-97-evaluacion.md`. All five tables have RLS on and no anon/authenticated policies. Every read and write goes through `/api/evaluacion/*` with the service role and the `pk_eval` httpOnly cookie. Content tables are seeded by `scripts/seed-evaluacion.ts` (owns content columns only, never touches attempts).

```
EvalStructure (eval_structures)       -- one row per tested structure per track
  ├── id (text slug, PK)
  ├── track (enum: "beginner" | "pre_int" | "int" | "upper")
  ├── kind (enum: "grammar" | "vocabulary")
  ├── display_name_es (text)
  ├── egp_ref (text, nullable: "SuperCategory / SubCategory / Level / Guideword"; vocabulary rows use "EVP: ...")
  ├── egp_level (enum A1..C2: foundational-first sort for confirmation)
  ├── l1_focus (boolean: Spanish-speaker weighting flag)
  ├── class_type (SessionType: the Sistema de 8 class that attacks it)
  └── position (integer: order inside the track)

EvalItem (eval_items)
  ├── id (text slug, PK: "{structure_id}.p1" placement, ".c1" confirmation, ".r1" rotation)
  ├── structure_id (FK → eval_structures)
  ├── role (enum: "placement" | "confirmation" | "rotation")
  ├── format (enum: "translation" | "fill_blank" | "mc")
  ├── prompt (text)
  ├── options (jsonb: exactly 4 [{ id, text }]; "No sé" is appended by code, always last)
  ├── correct_option_id (text, never sent to the client before the quiz ends)
  ├── rule_text (text: one-line rule, review payload only)
  ├── status (enum: "draft" | "approved" | "retired"; production serves approved only)
  └── source (text: "legacy_q12" | "hermes_draft" | "kyle_filler" | "cursor_draft")

EvalAttempt (eval_attempts)
  ├── id (uuid)
  ├── token_hash (text: sha256 of the pk_eval cookie)
  ├── ip_hash (text, nullable: per-IP start rate limit)
  ├── email (text, nullable until capture) / email_captured_at
  ├── opener (enum: "no_se_nada" | "principiante" | "armo_oraciones" | "converso" | "pulir")
  ├── seed (integer: option shuffle seed)
  ├── status (enum: "in_progress" | "finished" | "redirected")
  ├── journey (jsonb: ordered passes [{ kind: placement | confirmation | pairs, track, itemIds }])
  ├── outcome (enum, nullable: "settled" | "top" | "gentle" | "redirected")
  ├── placed_track (track, nullable: the coarse level, the only thing MailerLite may get)
  └── created_at / updated_at / finished_at

EvalAnswer (eval_answers)              -- PK (attempt_id, item_id)
  ├── attempt_id (FK → eval_attempts, cascade)
  ├── item_id (FK → eval_items)
  ├── pass_index (integer)
  ├── selected_option_id (text: option id or "no_se")
  ├── is_correct (boolean)
  └── answered_at (timestamp)

EvalErrorTag (eval_error_tags)         -- app-internal, NEVER sent to MailerLite
  ├── attempt_id (FK → eval_attempts, cascade)
  ├── structure_id (FK → eval_structures)
  ├── status (enum: "candidate" | "confirmed")
  └── created_at
```

Seen-item exclusion for retakes is derived, not stored: every item id in the `journey` of earlier attempts with the same `token_hash` (or, after capture, the same email).

Slice 97b (minimal pairs): the pair bank is code (`src/lib/evaluacion/pairs.ts`, Kyle's verbatim word pairs), not a table. The drawn items live in the journey as a `pairs` pass (`pairItems: [{ id, pairId, options, word }]`, server-side only) plus `pending: { outcome, placedTrack }` so the grammar verdict is fixed before listening starts. Seen pairs are derived from earlier journeys, like seen items.

```
EvalPairAnswer (eval_pair_answers)     -- PK (attempt_id, item_id)
  ├── attempt_id (FK → eval_attempts, cascade)
  ├── item_id (text: "pair.{pair_id}.{n}")
  ├── pair_id (text: "bv", "LongEvsShorti", ...)
  ├── word_played (text)
  ├── selected_word (text)
  ├── is_correct (boolean)
  └── answered_at (timestamp)
```

### Knowledge graph tags (Phase 4 — content-type-aware, not story-locked)

The tags themselves are about language, not stories. A writing prompt, a song, a Movie Talk, or an exam can all hit "present perfect." The junction is polymorphic so any content type can be tagged without schema change. Stories are the first content type; others plug in later.

```
GrammarTag
  ├── id (uuid)
  ├── name (string, e.g. "past_simple_regular", "present_perfect")
  ├── display_name (string, e.g. "Past Simple (Regular Verbs)")
  └── prerequisites (uuid[] — other GrammarTag IDs)

VocabularyTag
  ├── id (uuid)
  ├── name (string, e.g. "transport", "family")
  └── display_name (string)

PhoneticTag
  ├── id (uuid)
  ├── name (string, e.g. "ed_endings_voiceless", "th_unvoiced")
  └── display_name (string)

ContentTag (polymorphic junction — replaces StoryTag)
  ├── content_type (enum: "story" | "writing_prompt" | "exam_prompt")
  ├── content_id (uuid — polymorphic, no FK; app-layer validates against the right table)
  ├── tag_type (enum: "grammar" | "vocabulary" | "phonetic")
  ├── tag_id (uuid, FK → GrammarTag | VocabularyTag | PhoneticTag)
  ├── coverage_level (enum: "introduced" | "reinforced" | "mastered")
  └── UNIQUE (content_type, content_id, tag_type, tag_id)

UserTopicEvidence (current-state row, one per student per topic)
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── tag_type (enum: "grammar" | "vocabulary" | "phonetic" | "error")
  ├── tag_id (uuid, FK → GrammarTag | VocabularyTag | PhoneticTag | ErrorTag)
  ├── status (enum: "seen" | "practiced" | "needs_more_practice")
  ├── source_type (enum: "reading" | "word_lookup" | "comprehension" | "personal_response" | "dictation" | "pronunciation" | "writing" | "exam" | "teacher_observation")
  ├── source_id (uuid, nullable — points to the specific session/submission/activity that produced the signal)
  ├── evidence_detail (jsonb — error patterns, scores, specifics from the latest source)
  └── updated_at (timestamp)
  UNIQUE (user_id, tag_type, tag_id)

DictationAttempt (keyed to pronunciation_drills, not a separate prompt catalog)
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── story_id (uuid, FK → Story)
  ├── pronunciation_drill_id (uuid, FK → PronunciationDrill, nullable)
  ├── response_text (text)
  ├── accuracy (float, nullable — share of words matched, practice guidance only)
  ├── error_analysis (jsonb, nullable)
  └── submitted_at (timestamp)

PronunciationAttempt (logged-in only; anonymous stays in-session)
  ├── id (uuid)
  ├── user_id (uuid, FK → User)
  ├── story_id (uuid, FK → Story, nullable)
  ├── pronunciation_drill_id (uuid, FK → PronunciationDrill, nullable)
  ├── reference_text (text)
  ├── accuracy_score / fluency_score / completeness_score (float, nullable — Azure practice guidance, never a CEFR or official score)
  ├── weak_sounds (string[] — IPA symbols scored low)
  └── created_at (timestamp)
```

**Evidence grain — current-state, not event log:**
- One row per student per topic. Latest source overwrites. This is the right grain for N+1 routing (you need current status, not history).
- **Status transition rule:** the activity that produced the evidence computes the new status based on its outcome.
  - "seen" → student encountered the topic (read a story containing it, looked up a word).
  - "practiced" → student completed an activity on this topic with a positive signal (comprehension correct, dictation clean, pronunciation scored well).
  - "needs_more_practice" → student struggled (dictation errors on a phonetic tag, comprehension wrong on a grammar tag).
  - **"needs_more_practice" is sticky** — a machine source can only clear it with a later practice win, not by passive "reading." `teacher_observation` (Slice 71) may set or clear it immediately. If a student fails dictation on "ed_endings_voiceless," reading another story doesn't clear it.

**source_type vs content_type — different dimensions:**
- `content_type` (on `ContentTag`) is the **catalog item**: what kind of content is tagged (story, writing_prompt, exam_prompt).
- `source_type` (on `UserTopicEvidence`) is the **activity that produced the signal**: reading, word_lookup, comprehension, personal_response, dictation, pronunciation, writing, exam, teacher_observation.
- These are intentionally different axes. A dictation miss is `source_type = "dictation"`, not `"story"`. The activity tells you *how* you got the signal; the session tells you *which content* it came from.
- "story" does NOT appear in `source_type`. It was removed to avoid confusion with `content_type`. Passive exposure from reading is `source_type = "reading"`. Tapping a word is `source_type = "word_lookup"`.

**Dialogues, Movie Talks, songs, and video summaries: Story rows with a kind field:**
- See **Catalog map** at the start of this section. Same rule: reader-backed content stays in `stories`; writing and exams stay in their own tables.
- Dialogues, Movie Talks, songs, and video summaries share annotation infrastructure (Word, Expression, tooltips, audio) with stories. They are stored as `Story` rows with `kind`: `"story" | "dialogue" | "movie_talk" | "song" | "video_summary"` (default `"story"`).
- `ContentTag.content_type` for all five is `"story"` — the kind field distinguishes display, not tagging.
- Songs add `youtube_url` and `lyric_blanks` on the same Story row (YouTube clip + 8-10 listening blanks). No separate song catalog table.
- Video summaries add `youtube_url`, `spanish_summary`, and `free_write_minutes` on the same Story row. The Spanish summary is split into paragraphs stored in `VideoSummaryParagraph` rows (one row per paragraph, with the teacher's live English translation field). No separate video summary catalog table.
- `WritingPrompt`, `GroupExamPrompt`, `PresentationPrompt`, and `ConversationPrompt` are separate tables (different shape, no annotation). They get `content_type = "writing_prompt"`, `"exam_prompt"`, `"presentation_prompt"`, and `"conversation_prompt"` respectively, with `content_id` pointing to their own tables. The exam catalog table is `exam_prompts`, the presentation catalog table is `presentation_prompts`, the conversation catalog table is `conversation_prompts`.

**What does NOT change:**
- `Word`, `WordLookup`, `ComprehensionQuestion`, `PersonalQuestion`, `PronunciationDrill`, `DictationPrompt` all FK to `Story` — correct. They are the reader schema, shared with dialogues, Movie Talks, songs, and video summaries via `Story.kind`.
- `CourseSession` already polymorphic (`session_type` + nullable FKs). Dialogue, Movie Talk, music, and video summary stay `session_type = "story"` (or `\"video_summary\"` for video summary) plus `story_id`. Exam is `session_type = "exam"`. Presentation is `session_type = "presentation"` plus `presentation_prompt_id`. Conversation is `session_type = "conversation"` plus `conversation_prompt_id` and the round fields (`round_current`, `round_state`, `round_started_at`). Pronunciation remains live-only with no prompt FK (Slice 65: creatable in Nueva clase; Class 1 story dictado/coral/pronunciación unlock for students at the pronunciation session's `session_start_time`). Update 2026-09-08: dialogue, movie_talk, and song became their own session_type values in Slice 62 (they previously rode "story" — see the CourseSession CHECK); Slice 63 adds music pacing fields (lesson_step_current, lesson_step_locked) on song sessions.
- Do not unify writing prompts or exams into the `Story` table. They share tags and evidence, not the reader schema.

---

## 5. Input Material Formats

> Each level has different source material. The annotation pipeline must handle all three.

### Beginner (E4L1-style) — Phase 2

- Sentence-by-sentence structure
- Very short, simple sentences (15-20 words max)
- Present simple, past simple, basic "going to" future
- Mandatory contractions
- Layout: likely carousel/swipe, one sentence at a time (UI TBD in Phase 2)
- Annotation: per-sentence, not per-full-story

### Pre-Intermediate — MVP (Phase 1)

- Full story, 400-900 words
- Present/past simple, continuous, basic "going to" future
- Mandatory contractions even in narration
- 0-1 `***` scene breaks
- Vocabulary: high-frequency, concrete, 500-1000 word families
- Comprehension questions: factual recall, answers included
- 2-3 personal questions
- Extreme Pronunciation block with symbol legend + Práctica Coral
- Ends with `—The End—`

**Current source format (from vault):** Markdown files with YAML frontmatter:
```yaml
---
title: The Soccer Jersey
level: pre-intermediate
cefr: A2/B1
ingested: 2026-08-03
type: story
---
```
Followed by: `# Title`, story body paragraphs, `—The End—`, `Comprehension Questions` (with answers), `Personal Questions`, `Extreme Pronunciation` (symbol legend + Práctica Coral).

**58 pre-intermediate stories currently in vault.**

### Intermediate — Phase 2

- Full story, 700-1,800 words
- All tenses freely
- 3-5 idioms/phrasal verbs per story
- 2-5 `***` scene breaks
- Comprehension questions: inference/synthesis, no answers given
- Sarcasm and dark comedy encouraged
- Ends with `—The End—`
- Layout: same as pre-intermediate (single page, scroll) but with scene break dividers

---

## 6. Annotation Pipeline

> The engine that transforms raw story files into structured data for both the web app and future print output.

### Input

A story markdown file from the vault (format documented in Section 5).

### Process

An LLM (GPT-4o, Claude, or equivalent) processes each story with a carefully constructed prompt that:

1. **Tokenizes** the story into individual words and multi-word expressions
2. **Translates** each word/expression into Spanish (best translation in context, not dictionary default)
3. **Phonetically transcribes** each word using Kyle's symbol system (the rules from the Extreme Pronunciation block)
4. **Identifies** multi-word expressions (idioms, phrasal verbs, fixed collocations)
5. **Marks** transparent words (cognates, words that don't need translation for Spanish speakers)
6. **Extracts** comprehension questions, personal questions, and pronunciation drill data from the existing story file

### Output

A JSON object matching the data structure in Section 4, ready to be inserted into the database.

### Kyle's Phonetic System (prompt rules)

The LLM must use these symbols consistently:

```
ö  = short u (But what luck!)
ü  = angry monkey (book/would/put/look)
ä  = listerine vowel (I do not want a lot.)
ör = dog RRRRRRR (fur/learn/sir)
ë  = schwa (a lot of commas)
i  = short i (bit, lick, ship, bitch)
ee = long e (beat, leak, sheep, beach)
dz = th with vibration (this, that, those, them)
th = th without vibration (thing, nothing, both)
...l = dark L (the girl will fill the world)
'  = glottal stop (tha' bu'on moun'ain in Manha'an)
v  = viper, vixen
z  = English Z (He loves bridges.)
dy = English J (Jill! Jump for the judge.)
```

### Video hosting — Pronunciation sound videos

> Kyle already has Bunny Stream (bunny.net) set up with pronunciation teaching videos.
> The original ~15 videos cover the sounds that are hardest for Spanish speakers. The app catalog is the full General American inventory: every IPA phoneme in a tooltip or dictation line is tappable and opens a video modal. Sounds without a Bunny GUID yet show a placeholder ("Todavia no tengo el video de este sonido"). Add GUIDs in `sound_videos.bunny_video_id` as videos are recorded.

**Cost: already covered by existing Bunny Stream account.** No new infrastructure needed.

Bunny Stream provides adaptive streaming, clean embeddable player, and domain restriction. Videos are already uploaded and in use in the existing pronunciation courses.

### Sound video data model

```
SoundVideo
  ├── symbol (string — Kyle's nickname for teaching materials: "ör", "ö", "ü", etc. Not shown in the app)
  ├── ipa (string — app lookup key, e.g. "ɝ")
  ├── ipa_aliases (string[] — extra IPA forms that open the same video, e.g. ["ɚ", "ər"])
  ├── name (string — "Dog RRRRRRR", "Short U", "Angry Monkey")
  ├── bunny_video_id (string — Bunny Stream video ID; empty until the GUID is added)
  ├── duration_seconds (integer — 120-240 range)
  ├── description (text — short explanation of the sound)
  ├── examples (string[] — example words: "fur", "learn", "sir")
  └── course (string — which pronunciation course this video is from)
```

### UX: two access patterns, same data

1. **Inline popup (Phase 2.5)** — Student taps any IPA sound in a pinned word tooltip or after dictation → modal opens with Bunny Stream video player (or a placeholder if that video is not uploaded yet). Close to return to reading. No page navigation.

2. **Sounds library (deferred)** — `/sounds` page showing all symbols in a grid. Each symbol card has name, examples, and embedded video. For systematic study. Same SoundVideo rows. Not in slices 30–32.

### Build placement

| Phase | Feature | Slice |
|---|---|---|
| Phase 2.5 | Click IPA symbol in tooltip or dictation explanation → video popup | Slice 30 |
| After Phase 2.5 | `/sounds` library page with all videos | Later slice; same SoundVideo data |

### Audio generation

After annotation, each word's text is sent to a TTS engine:
- **Primary: Edge TTS** (free, Python library `edge-tts`, en-US voices)
- **Fallback: OpenAI TTS** (~$0.015 per 1K characters, ~$2 for full library)
- Output: individual MP3 files per word, named by word ID
- Full-story audio: generated from complete story text, one MP3 per story

### Quality assurance

- Kyle reviews the annotation output for 3-5 stories before running the full pipeline
- Phonetic transcriptions checked against Kyle's system (the LLM will make some mistakes; these are corrected in the prompt iteratively)
- Multi-word expression detection is the most error-prone; review focus goes here
- Transparent word marking is reviewed (the LLM may mark too many or too few as transparent)

---

## 7. Feature Build Order (Vertical Slices)

> Each slice is built, verified on a real device, and committed to Git before the next slice begins.
> ROADMAP RESTRUCTURED 2026-08-21: Teacher-first build strategy. Phase 2 is now the full teacher dashboard (not the consumer $47 tier). Consumer features moved to Phase 5. See Section 2, Guiding Principle #14.

**Build progress (2026-08-24):**

| Phase | Status | Slices |
|---|---|---|
| 1 — Free Story MVP | COMPLETE | 1–10 |
| 1.5 — UX Fixes | COMPLETE | 11–12 |
| 2a — Auth + Courses + Stripe | COMPLETE | 13–22, 14–15 |
| 2b — Teacher Dashboard | COMPLETE | 23–29 |
| 2c — Writing Class | COMPLETE | 22a–22e |
| **2.5 — Pronunciation Videos** | **IN PROGRESS** | 30–32 |
| 3 — Azure Pronunciation | Planned | 33–35 |
| 4 — Knowledge Graph + Dashboard | Planned | 36–39 |
| 5 — Consumer Paid Tier | Planned | 40+ |

### Phase 1 — Free Story MVP (demand test) — COMPLETE

| Slice | What works after | Verification |
|---|---|---|
| 1. Project setup | Next.js project, Supabase database, folder structure, Git repo | Tables exist, project runs locally |
| 2. Story display | A story renders on a page, mobile-responsive, plain text | Open on phone, read it |
| 3. Word annotation + data import | One story fully annotated (words, translations, phonetics, expressions) and loaded into database | Query database, verify word data |
| 4. Hover/tap tooltip | Each word is a span. Hover (desktop) / tap (mobile) shows tooltip with Spanish translation | Test on phone and desktop |
| 5. Click-to-pronounce | Click a word → audio plays + phonetic transcription shows in tooltip | Click on phone, hear it |
| 6. Multi-word expressions | Tap any word in an expression → the full expression is highlighted and one tooltip shows for the group | Test with "pull the wool over my eyes" or similar |
| 7. Full story audio | Play button at top of story. Plays full story audio. Highlights current word as it plays (karaoke-style) | Listen on phone |
| 8. Comprehension questions (type + reveal) | Questions display after story. Student types their answer, clicks "Ver respuesta" to reveal the correct answer. Self-check, no AI. | Answer questions on phone |
| 8b. Personal questions + focused AI feedback (demand test for AI Coach) | Personal questions show text input. Student types their answer, clicks "Comprobar." AI (GPT-4o-mini via OpenRouter, server-side) gives inline visual corrections in Kyle's voice: green additions, red strikethrough deletions, amber moves. Feedback identifies at most 2 priorities. L1 interference error catalog (12 patterns) prevents misdiagnosis. 3 attempts, then input locks with soft upsell. After feedback, learner can revise the same answer (revision linked via `revised_from_id`). | Type a personal answer on phone, get AI feedback, revise |
| 8c. Dictation from Práctica Coral (listening diagnostic) | The story's Práctica Coral sentence plays as audio. No text visible. Learner types what they hear. After submitting, the standard spelling is revealed alongside their attempt. A one-sentence Spanish explanation (pre-authored by Kyle) identifies the error category. The phonetic respelling serves as the diagnostic scoring matrix. Optional activity, appears after personal questions. | On a phone, listen to the clip, type what you hear, see the comparison and explanation |
| 8e. Micro-explanations (onboarding callouts) | **BUILT (Slice 78, fe35a16, 2026-10-03; Slice 85 dialogue read).** First-time callouts appear the first time a learner encounters each activity type. Each `kind=story` step shows a short instruction list (what to do) plus a one-time "why" paragraph. Copy is vault-sourced in `src/lib/lesson-copy.ts`. Dialogue read uses `DIALOGUE_READ_COPY`; other dialogue steps inherit story copy. Callouts dismiss on tap and do not repeat. Personal why is omitted in classroom-live. | Open a story lesson as a new user, verify instructions under each step and each callout appears once at the right moment |
| 9. Free story deploy | Story deployed to Vercel, accessible via public URL, no signup required | Send link to yourself, open on phone |
| 10. Analytics | Basic page analytics (Vercel Analytics): visits, unique visitors, bounce rate, referrers. | Verify all events in the analytics dashboard using the free story |

**Phase 1 status: COMPLETE.** All slices built, committed, and deployed. Demand test 1 run (August 2026): 235 visitors, 77% bounce, 0 shares. Product needs differentiation and UX improvements before re-testing. Dictation IS the differentiator (built but not yet tested with fresh eyes).

**NOTE on Extreme Pronunciation block:** Removed from the current page (post-Slice 9). The pronunciation drill (symbol legend, Práctica Coral) is not needed for the first iteration demand test. Data stays in Supabase. The section will return reimagined in Phase 2.5: dictation (listen + type) → IPA pronunciation explanation → Bunny Stream sound video popups. No separate text wall. See Guiding Principle #15 (IPA everywhere).

**NOTE on Slice 8d (Reverse Translation):** Planned but not yet built. Will be built when the consumer tier is developed (Phase 5) or when Kyle decides to add it to the classroom review mode.

---

### Phase 1.5 — UX Fixes (quick, pure frontend, no backend changes) — COMPLETE

| Slice | What works after | Verification |
|---|---|---|
| 11. Sticky audio player | While audio is playing, a sticky bottom bar persists on scroll (Spotify "now playing" pattern). Shows play/pause, thin progress line, current time. Hides when audio is paused or ends. 48px tall on mobile, centered wider bar on desktop. | Play audio, scroll down through story, pause from sticky bar |
| 12. Read/Practice navigation split | Story text scrolls freely (Read Mode). After "—The End—," a transition appears: "Ahora practica lo que leíste" with a button to enter Practice Mode. Practice Mode shows one activity at a time with a segmented control: Comprensión \| Personal \| Dictado. Progress indicator shows which step the learner is on. Kills the infinite scroll problem. | Read the story, reach the end, enter practice mode, navigate between activities using the segmented control |

**Phase 1.5 status: COMPLETE.** Sticky audio player and Read/Practice split shipped.

---

### Phase 2a — Auth + Course Management + Stripe (the "virtual handout" foundation) — COMPLETE

> Goal: Kyle creates a session, assigns a story, pastes a link in Zoom chat. Students click, they're in. Their work is tracked. The "virtual handout" replaces Google Docs.

**Slices 14–15 (Stripe webhooks): shipped 2026-08-24.** ThriveCart already creates real Stripe subscriptions in Kyle's live Stripe account. Existing students should be imported, not asked to re-subscribe. Teacher invite stays for nicknames, scholarships, and PayPal-only students.

Webhook endpoint: `POST /api/webhooks/stripe` on `https://learn.profekyle.com`. Events: `checkout.session.completed`, `customer.subscription.created/updated/deleted`, `invoice.paid`, `invoice.payment_failed`. Price IDs map to courses; unknown legacy ThriveCart prices still create the classroom user; Zoom session link enrolls them.

**Production billing (2026-08-24):** Live webhook on Vercel returns 200. Run `schema-phase2-stripe.sql` on production Supabase if not done. Bulk import of existing subscribers still pending. Map legacy price IDs (`price_1NlZcz…`, `price_1NlNR5…`, etc.) in env or enroll manually.

**Session link forwarding (resolved 2026-08-22):** Only existing classroom subscribers (`role = student-classroom`) can auto-enroll via the Zoom session link. Unknown emails can magic-link in, then see a Spanish message that the link is for the group. They are not enrolled.

**Pay vs group (resolved 2026-08-25):** Stripe/ThriveCart is payment only. Students who move up keep the same subscription. `profiles.classroom_level` is the live Zoom group. First Stripe sync or first Zoom link seeds it when empty. Teacher roster button moves them for this month and every future unarchived course at that level. A Zoom link for the other live group does not enroll them. One live home level: not both groups at once. Archived courses keep old enrollments. Run `schema-classroom-level.sql`.

| Slice | What works after | Verification |
|---|---|---|
| 13. Supabase Auth (magic link) | Student receives magic link via email, clicks, they're in. No password to remember. Session persists. | Enter email, receive magic link, click, access the app |
| 14. Stripe webhook — auto-create user | When a student pays via ThriveCart or a Stripe Payment Link, webhook auto-creates a Supabase Auth user from the payment email, role `student-classroom`. Known price IDs enroll the matching course. | Test-mode checkout, verify user + profile + period |
| 15. Stripe webhook — subscription lifecycle | Cancel/pause: `subscription_status` updates. Cancelled students keep sessions whose start falls in a paid `subscription_periods` window (`ended_at` = paid-through date). New sessions after that are blocked. Failed invoices do not lock them out during Stripe retries. **Quitar (PayPal / invite):** marks cancelled, drops only live courses that have not started yet, keeps months already sat. Alumni open a class if they are still enrolled in that course, even with no Stripe period. Session links do not auto-enroll cancelled students into a new month. | Cancel test sub, old session still opens, new session shows “Esta clase es nueva”. Quitar a PayPal student: Estudiantes list drops them, Lecciones still lists September. |
| 16. User profiles with role | User profile created with role: student-classroom, student-consumer, or teacher. Role determined by context (Stripe payment = student-classroom; manual signup = student-consumer; Kyle = teacher). | Check database, verify roles assigned correctly |
| 17. Course creation (teacher side) | Teacher creates a course (e.g., "Inglés Intermedio"), sets level. Active students whose `classroom_level` matches are enrolled automatically. | Create a course in the dashboard, verify matching students appear on the roster |
| 18. Session creation (teacher side) | Teacher creates a session within a course, assigns a story, sets session start time (for 90-min window). System generates session link token. | Create a session, assign a story, verify link generated |
| 19. Student enrollment via session link | Student clicks session link (pasted in Zoom chat). If logged in and enrolled: straight to story. If logged in but not enrolled: auto-enroll into that course if they have no home level yet, or if the course matches `classroom_level`. A live link for the other group shows a Spanish “otro grupo” message. If not logged in: magic link, then the same rules. | Open session link as a new student, verify enrollment. After a teacher move, the old group’s Zoom link must not enroll them |
| 20. Attendance tracking (auto) | Any student who clicks the session link while teaching mode is on (scheduled class plus overtime until Terminar clase, or the four-hour cap) is marked attended. After teaching mode ends, clicking the link opens review but does not mark attendance. | Click link during class, verify attendance marked. Click after Terminar clase, verify no attendance |
| 21. Reveal answer gating | During teaching mode: comprehension questions show text input but NO reveal button. After the teacher taps Terminar clase (or four hours after the scheduled end, or teacher manually unlocks early): reveal becomes available. answers_revealed auto-flips when class_ended_at is set or at the overtime cap. Teacher dashboard has manual "Desbloquear ahora" button. | Create session, verify no reveal during class, verify reveal appears after Terminar clase or manual unlock |
| 22. Comprehension response persistence | Save student's typed comprehension answers to ComprehensionResponse table, linked to course_session_id. | Type answers during class, verify they appear in database |

**Phase 2a status: COMPLETE.** Slices 13–22 and 14–15 built, committed, and deployed. Magic link auth, course/session management, session links, attendance, reveal gating, comprehension persistence, and Stripe webhook sync are live.

---

### Phase 2b — Teacher Dashboard + Interaction Tracking — COMPLETE

> Goal: Kyle sees everything his students do. Full teacher dashboard, built for the Confident Speaker Circle / Sistema de 8.

| Slice | What works after | Verification |
|---|---|---|
| 23. Teacher course list view | `/teacher` route shows all courses, quick stats per course (student count, current session). | Open teacher dashboard, verify courses and stats |
| 24. Teacher course detail (roster) | `/teacher/classes/[id]` shows roster, session list, per-session attendance. Sortable by name, attendance, last activity. Paying students only. Teacher can move a student to the other live group without changing Stripe. | Click a course, verify roster. Move a student, verify they leave this roster and join the other unarchived course |
| 25. Teacher session detail | `/teacher/classes/[id]/sessions/[sessionId]` shows per-student completion: did they open the story, their comprehension answers, participation. | Click a session, verify per-student data |
| 26. Word lookup tracking | When student taps a word for translation, log first lookup per word per student per story to WordLookup table. | Tap words in story, verify lookups in database |
| 27. Word lookup aggregation | Teacher dashboard shows "Palabras más consultadas" per session: which words most students struggled with, ranked by lookup count. | Check dashboard, verify word lookup aggregation |
| 28. Student detail view | `/teacher/classes/[id]/students/[studentId]` shows that student's work across the course, grouped by session. Links from a session page use `?session=` so Kyle lands on that class. Comprehension answers, word lookups, attendance, timestamps. No diagnoses. | Click a student name, verify full interaction data |
| 29. Personal question context rendering | In classroom mode (while teaching mode is on): personal questions show display-only "Discutir en clase" label, no text input. In review mode (after Terminar clase): text input + AI feedback becomes available. Consumer students always get text input + AI feedback. | Open personal questions during class (no input), open after class (input available), verify context rendering |

**Phase 2b status: COMPLETE.** Teacher course list, roster, session detail, word lookup tracking/aggregation, student detail view, and personal-question context rendering shipped.

---

### Phase 2c — Writing Class (pulled forward from Phase 5) — COMPLETE

> Goal: Replace the Google Doc writing exercise with an interactive writing page. Teacher creates the prompt, students write with a synced timer, teacher corrects with inline visual diff. Students revisit the link to see their corrected text. See [[writing-class-methodology]] (Language-Wiki) for the full pedagogy and [[free-writing-research]] for the academic foundation.
>
> **WPM note:** Pre-intermediate uses true free writing (10 min, write freely, stop at zero), so WPM is a valid metric. Intermediate uses structured writing with editing allowed after the timer, so WPM is not displayed for intermediate — only word count.
>
> **Timer behavior:** During live class both levels lock at zero. Pre-intermediate: 10-min countdown, auto-submit at zero, text input locks. Intermediate: 20-min countdown, input locks at zero (Entregar still works for leftover text). Spec change from the original “intermediate stays open after zero.” Submit is available while the sprint is running, and after zero if they already have text.
>
> **After class (makeup):** Students with no real writing yet (`countWords === 0`, not corrected) can tap Empezar and run their own 10/20-minute sprint from `writing_submissions.started_at`. The personal clock stays in charge after the first letter; leftover class text uses the class timer only when that class clock is still running. No due date. Anyone who already wrote stays in review/correction. Late entregas show as “Entregado · después de clase” on the teacher session list.
>
> **Dropped from scope (may revisit if students request):** Read-aloud button (TTS of corrected text — no value hearing a robot), revision attempt (students don't want homework), rubric score (not an IELTS/TOEFL prep class — Kyle gives oral feedback on dimensions instead of numeric scores).

| Slice | What works after | Verification |
|---|---|---|
| 22a. WritingPrompt creation (teacher) | Teacher creates a writing prompt as catalog content and assigns it to a session: question text, timer duration (20 or 10 min), level-specific content. CourseSession created with `session_type = "writing"`, `writing_prompt_id` set, `story_id` null. `timer_started_at` lives on the session. | Create a writing prompt in the teacher dashboard, verify it saves with correct level-specific fields |
| 22b. Student writing page + timer | Student clicks session link → stepped writing page (Preguntas, optional Ejemplo, Escribir, Revisión) with teacher-paced lock (ADR 010). Ejemplo shows the sample; intermediate also shows structure then TOEFL/IELTS rubric above it. Escribir has instructions (pre-int), questions, timer, box. Iniciar on the teacher session page starts the clock and snaps live phones to Escribir. During live class both levels lock at zero; pre-intermediate auto-submits. After class, empty students tap Empezar for their own 10/20-min sprint. Revisión shows submitted text, then the color correction when Kyle saves it. | Open session link as student, walk Preguntas → Ejemplo → Escribir, write, verify timer, submit, open Revisión. After class, empty student taps Empezar. |
| 22c. Teacher submission list + detail | Teacher dashboard shows all submissions for the session in a list. Each row: student name, word count, WPM (pre-intermediate), status (draft/submitted/corrected). Click a student → full text view. | Open teacher dashboard after students submit, verify list and detail view |
| 22d. Teacher correction editor | Teacher edits student's text in a textarea (like editing a Google Doc). Save → system computes word-level diff between original and corrected version using `diff` npm package. Teacher can also: add inline notes (click a word/phrase, type a short note shown as a comment bubble), highlight good vocabulary (click to mark blue). Color legend shown: `rojo = sobra, verde = falta, azul = buen vocabulario`. No rubric score, no revision attempt. | Edit a submission, add an inline note, highlight good vocab, save, verify diff computes correctly |
| 22e. Student correction view | Student revisits session link after correction → sees original text with corrections overlaid: red strikethrough for deletions, green highlight for additions, blue highlight for good vocabulary, inline teacher notes as small comment bubbles. Color legend at top. Reuses the inline correction rendering component from Slice 8b (same visual format, driven by teacher edits instead of AI). | Open session link after correction, verify diff display with colors, notes, and good-vocab highlights |

**Phase 2c status: COMPLETE.** Writing prompts, synced timer, student submit flow, teacher submission list, inline correction editor with diff, and student correction view shipped (slices 22a–22e).

---

### Phase 2.5 — Pronunciation Videos + Extreme Pronunciation Reimagined

> **COMPLETE.** `/sounds` catalog is deferred (same SoundVideo rows later).

> Goal: Bring pronunciation back, but as an interactive experience, not a text wall. Classroom students still do choral practice live with Kyle on Zoom during class. The in-app choral component is for consumer/free-story and for classroom review after the 90-min window.

| Slice | What works after | Verification |
|---|---|---|
| 30. Bunny Stream inline popups | Student taps any IPA sound in a pinned word tooltip → modal opens with Bunny Stream video player (placeholder if the GUID is still empty). Close to return. No page navigation. Hover peek is not tappable. | Pin a word, tap an IPA sound, verify video or placeholder in modal |
| 31. Dictation → IPA explanation → sound video flow | After dictation, student sees IPA transcription of the Práctica Coral sentence with Kyle's word-by-word pronunciation notes. Every IPA sound is tappable → opens the same sound video popup. Three-step flow: listen (dictation) → understand (IPA explanation) → learn (sound video). Shown in consumer/open and classroom review, not during live class. | Complete dictation, verify IPA explanation appears, tap a sound, verify video popup |
| 32. Choral practice (consumer + classroom review) | Práctica Coral audio plays 10 times per round (with ~1s gaps). 5 rounds = 50 reps. Each button click starts one round. Counter: "Repeticiones: 0/10" → counts up. Round indicator: 5 dots filling. After 5 rounds: "¡Práctica completa!" saved for logged-in users. Does NOT render during live class (students do choral practice live with Kyle). Renders in classroom review and for consumer/free-story. | Press play, verify 10 plays with gaps, verify round counter, complete 5 rounds, verify completion saved. Confirm hidden in classroom-live. |

---

### Phase 3 — Voice Recording + Pronunciation Assessment

> **COMPLETE.** Voice recording and Azure assessment live in the post-story practice block (consumer/open + classroom review). Hidden during classroom-live. In-session only: no PronunciationAttempt table. Anonymous users can assess, rate-limited (10/day per IP, and per user when logged in). Persistence deferred to Phase 4.

> Goal: Students who want pronunciation feedback get it. Uses Kyle's existing PronunciationPro2 codebase (production-grade Azure pipeline). Consumer + classroom review mode. No TPRS circling (that's Phase 5, beginner). No AI Coach dashboard (that's Phase 4).

| Slice | What works after | Verification |
|---|---|---|
| 33. Voice recording | Student records themselves via browser microphone. MediaRecorder pattern proven in PronunciationPro2. | Record a sentence, verify audio captured |
| 34. Pronunciation assessment (Azure) | Student reads a sentence. Azure scores phonemes. After review, the student sees a detailed analysis (word + phoneme breakdown), not a short tip-only card: what Azure heard in words, Kyle IPA, Azure expected IPA, and Azure's best guess of the sounds produced (n-best spoken phonemes). Up to two Kyle coaching notes stay inside that analysis. Numbers are practice guidance, not an official score. IPA is tappable (Phase 2.5 popups). | Record a sentence, verify Azure assessment and detailed feedback display |
| 35. IPA ↔ Azure phoneme mapping | Mapping table converts Azure's IPA phonemes to display format. No Kyle custom symbols in the app. | Verify assessment displays IPA consistently with tooltips |

---

### Phase 4 — Knowledge Graph + Smart Routing + Student Dashboard

> Goal: The system recommends next activities based on student evidence. Student-facing progress dashboard lives here. Built content-type-aware from the start: stories are the first content type, not the only one. Writing prompts, exams, dialogues, Movie Talks, and songs plug in later with zero schema change.

| Slice | What works after | Verification |
|---|---|---|
| 36. Content tagging | All stories tagged with grammar/vocabulary/phonetic topics via `ContentTag` (polymorphic junction: `content_type` + `content_id`). LLM-assisted, Kyle-reviewed. Difficulty scores already evaluated (202 items done). For Phase 4, all rows have `content_type = "story"`. | Verify tags on stories; verify query "which content covers present_perfect?" returns stories |
| 37. Evidence tracking | Student evidence per topic tracked via `UserTopicEvidence` (current-state row, unique on user + tag, one row per student per topic). Sources: reading, word_lookup, comprehension, personal_response, dictation, pronunciation. Status: seen / practiced / needs_more_practice. "needs_more_practice" is sticky — only a practice activity with a positive signal clears it. Writing and exam sources added later without schema change. | Complete activities, verify evidence tracked |
| 38. N+1 activity routing | System recommends next activity reusing familiar language, introducing one or two new elements, optionally targeting a recurring pronunciation issue from dictation data. Recommender returns `{ content_type, content_id }`, not `story_id`. For Phase 4, the only content type in the pool is "story." | Verify recommendation logic with test data |
| 39. Student-facing progress dashboard | Student sees their own practice summary: reading completed, dictation accuracy trends, words saved, pronunciation practice history, one suggested next activity. Described as suggestions, not diagnoses. Later rows (writing sessions, songs) are additive. | Open dashboard as student, verify progress data |

---

### Phase 5 — Multi-Level + Multi-Activity + Consumer Paid Tier

> Goal: Classroom lesson types first (exam, dialogue, Movie Talk, music), then consumer packaging. **Classroom types (45–47, 49a–49e) are built.** Consumer $47, beginner, reverse translation, and print stay later.

| Slice | What works after | Verification |
|---|---|---|
| 40. Consumer $47 lifetime tier | Stripe Checkout for one-time payment. Library page with all stories. Free users see lock icons, paid users open any. SRS (save words, review mode, progress stats). Highlighting + notes. PWA setup. | Make test payment, verify access, test SRS, install PWA |
| 41. Modern product tour (Shepherd.js) | Blur mask + spotlight on elements + text card + "Next" button. Replaces the callout boxes. Polished onboarding for consumer first-time users. | Open as new user, verify tour guides through features |
| 42. Full annotation pipeline | All 58 pre-int stories + all intermediate stories annotated and loaded. Audio generated for all. | Spot-check 5 stories |
| 43. Beginner carousel UI | Sentence-by-sentence reader for E4L1-style content. Swipe/arrow navigation. Different activity components per level. | Open beginner story, verify carousel works |
| 44. TPRS circling for beginners | Pre-authored TPRS circling questions (yes/no, either/or, WH) for beginner stories. Model answers for self-check. | Complete TPRS questions, verify model answer comparison |
| 45. Dialogue interactive reader | Class 5 content. Same annotation infrastructure as stories, different display component (Name-Dialogue format). | Open a dialogue, verify tooltips and audio work |
| 46. Movie Talk interactive player | Class 3 content. Interactive subtitles with tooltips. Role reading. Same annotation infrastructure. | Open a Movie Talk, verify interactive subtitles |
| 47. Music class interactive | Class 6 content. Story rows with `kind = "song"`: interactive lyrics (same word tooltips), fill-in-the-blank listening (`lyric_blanks`), embedded YouTube (`youtube_url`), karaoke via existing audio player. | Open a song, verify lyrics, blanks, and YouTube |
| 48. Writing class interactive | ~~Pulled forward to Phase 2c (slices 22a-22e).~~ Built as Phase 2c with teacher corrections (not AI). See Phase 2c above. | N/A — built in Phase 2c |
| 49a. Group exam prompt creation (teacher) | Teacher creates a GroupExamPrompt as catalog content and assigns it to a session: vocabulary list (20-22 words), fill-in-the-translation story (Task 1, both levels), Task 2 content (paragraph restructuring for intermediate OR sentence correction for pre-intermediate, auto-selected by level but teacher can override), translation sentences (Task 3, 10 Spanish sentences with accepted English translations, sentences 9-10 = conditionals). CourseSession created with `session_type = "exam"`, `exam_prompt_id` set, `story_id` and `writing_prompt_id` null. | Create an exam prompt in the teacher dashboard, verify it saves with correct level-specific Task 2 content |
| 49b. Exam group formation (teacher) | Teacher creates ExamGroups of 2-3 students who have opened the exam (`first_opened_at`). No designated writer. Each grouped student writes their own answers. Live-updating picker. | Create groups from opened students only, verify late openers appear, verify ungrouped live students cannot type | **DROPPED 2026-09-24.** Kyle splits Zoom breakouts by hand. Session page has no group picker. Live students type after Iniciar without an app group. `exam_groups` table remains for old rows. |
| 49c. Student group exam page | Iniciar starts a shared countdown to review time (Realtime, no refresh). Header dots + bottom Atrás/Siguiente. Task 1 music-style blanks with Spanish in the empty slot. Intermediate Order: letters label rows, numbers go in the blank. Inputs freeze at 0. | Teacher taps Iniciar, student countdown and blanks unlock without reload; two students in one group type different answers | **BUILT 2026-09-23.** Deviation: individual submissions; hard freeze at 0; 45-min makeup timer. |
| 49d. Teacher exam type-check | Teacher blank exam on `/exam?session=`: type accepted answers, Añadir otra, per-item check. Catalog peek teacher-only. Last check or Mostrar puntaje publishes percent. | Type + check one Task 1 blank, only that blank marks on student phones; add a variant and a red answer can turn green | **BUILT 2026-09-23.** Deviation: not a session-page dump of group keys. |
| 49e. Post-class review (student) | Attended: full keys (teacher accepted, catalog fallback) + score. Absentee: 45-min makeup, Entregar per task then keys for that task, score after all three. | Terminar clase shows keys for an attended account; a not-attended account must Entregar Tarea 1 before those keys appear | **BUILT 2026-09-23.** Empty catalog answers skip marks and drop out of the score total (smart paste, 2026-09-24). |
| 49f. Smart paste exam + post-class answers | ExamEditor and Nueva clase accept Kyle's natural paste (English-only vocab, `(español)` Task 1 slots, bare Task 2/3 lines). Answers optional at create. Serialize round-trips to bare format until answers exist. Intermediate Order shuffles only when stored positions are 1,2,3…. Contenido: live student preview, collapsible Respuestas, copy live `exam_class_answers` from a session of this prompt. No schema migration. Not PRD slice 50 (that row stays reverse translation). | Paste Supersticiones-style lines, save, reload, see the same bare text. After class, copy type-check answers into the catalog, save, absentee makeup gets green/red. | **BUILT 2026-09-24.** Plan review: full spec; identity-only scramble. |
| 50. Reverse translation | 2-3 key sentences per story. Forward (L2→L1) in one session. Reverse (L1→L2) 24-48h later. Original text is the answer key. No AI. | Complete forward, return later, complete reverse, see comparison |
| 51. Print PDF generation | Paged.js or WeasyPrint template. Same annotation data → print-ready PDF. | Generate PDF, verify formatting |
| 52. Amazon KDP Mexico | Upload print-ready PDFs. Amazon handles printing and shipping in Mexico. | Upload, verify listing |
| 53. IngramSpark (broader LatAm) | Expanded print distribution if Mexico demand is proven. | Upload, verify listing |
| 54. Video summary translation (classroom) | Pre-intermediate Class 3 content. Story row with `kind = "video_summary"`: YouTube embed, 5-min free writing sprint (student text area + timer, same pattern as Writing class), bilingual paragraph display (Spanish paragraphs from `VideoSummaryParagraph` with teacher's live English translation via Supabase Realtime — same one-writer-many-viewers pattern as exam group writer), inline teaching notes (teacher selects word/phrase in Spanish or English text, types quick note, classifies as vocabulary/grammar/pronunciation/cultural). Teacher reference panel with original English summary (collapsible, visible only to teacher). After class (review mode): students see completed translations + teaching notes. Free writing texts saved for teacher review and group exam diagnostic. | Open session link during class: YouTube plays, free writing timer runs, teacher types translations that appear live. After class: open link, see completed translations + notes |
| 55. Teacher content editor (ALL lesson types) | Teacher can edit catalog content of every lesson type directly in the dashboard without running terminal scripts or accessing Supabase. Index route: `/teacher/content` — lists all content by type (stories, dialogues, movie talks, songs, video summaries, writing prompts, exam prompts, presentation prompts), filterable by kind/level; this enables the Contenido rail item disabled in Slice 58. Edit routes per type: `/teacher/content/story/[slug]` (Story rows — fields vary by `kind`: `title`, `youtube_url`, `body_text`; comprehension questions (question + answer, add/delete/reorder); personal questions; pronunciation drill (`practica_coral_standard`, `practica_coral_phonetic`, `practica_coral_ipa`, `symbol_legend`, `focus_type`, `focus_content`, `word_notes` as editable word/note pair list, `coral_explanation`); songs add `lyric_blanks` as editable blank list; video summaries add `free_write_minutes` plus in-place editing of `video_summary_paragraphs` rows (spanish_text / english_translation)); `/teacher/content/writing/[id]` (`title`, `prompt_text`, `writing_time_minutes`, `structure_lesson`, `rubric_text`, `example_paragraph`); `/teacher/content/exam/[id]` (raw pipe-delimited textareas per field, with parse preview + validation via `parseExamForm()` before save — malformed text blocks the save); `/teacher/content/presentation/[id]` (`title`, `theme`, `warmup_question`, segments array: youtube_url, title, vocabulary list (english/spanish/example_sentence, add/delete/reorder), comprehension questions (add/delete/reorder)). All edits save to the same database columns the seed scripts write to. No AI, no re-annotation, no content creation — seed scripts remain the import path; the editor is for fixes. Changes appear on the live site immediately (next page load). Teacher-only (role check). Guards: `body_text` edits warn that karaoke timestamps and word annotations desync when word count changes; deleting a video summary paragraph row warns (rows hold live class translations); presentation edits warn when `presentation_responses` already exist (segment/question ids would desync from student answers). Does NOT edit word annotations (words/expressions are managed by the annotation script, not manually), nor class records (submissions, responses, teaching notes, exam groups). | Open `/teacher/content`, edit a presentation vocab item (e.g. Forefront → a la vanguardia), save, reload the lesson page, verify the change; edit an exam prompt field with malformed pipe text and verify the parse validation blocks the save. **BUILT 2026-09-21.** Deviations vs original prompt: conversation included; song fields (bio/meaning/IPA/timestamps) included as text/JSON, AI toolbox deferred; Movie Talk scene add/delete/reorder included, word-flag notes stay in-class; no blank catalog create; saves use admin client after `requireTeacher()` (teacher JWT cannot UPDATE stories); exam editor reverse-serializes stored JSONB to pipe text; video summary also edits `body_text` and `spanish_summary`; presentation segment parse keeps JSON array order (no sort-by-id). |
| 56. Presentation class (intermediate Class 3 Format A) | Teacher creates a PresentationPrompt as catalog content and assigns it to a session: title, optional warm-up question, 2-3 segments (each with YouTube URL, vocabulary list 8-20 items with English=Spanish + optional example sentences, comprehension questions 3-5 with answers). CourseSession created with `session_type = "presentation"`, `presentation_prompt_id` set. New route: `/presentation?session=`. Student page: step-based flow per segment (warm-up if present → for each segment: vocabulary pre-teach cards → give questions → YouTube embed → answer questions with text areas → self-check with "Ver respuesta" reveal). Classroom mode: YouTube controls teacher-only (same pattern as video summary, `video_playing`/`video_seconds`/`video_rate` on session, students tap picture once to follow). Review/consumer mode: normal YouTube controls, self-check reveal always available. Answers saved to PresentationResponse. See [[presentation-class-methodology]] (Language-Wiki) for the full pedagogy. | Create a presentation prompt in the teacher dashboard with 2 segments, assign to session. Open session link as student: see vocabulary cards, watch YouTube, type answers, self-check. Open as teacher during class: control YouTube playback for students |
| 57. Student dashboard shell (Inicio + Lecciones + tab bar) | Browsing-mode shell: sticky header (Profile icon only) + 3-tab bar (Inicio, Lecciones, Herramientas). `/dashboard` is the student home: greeting, class-day countdown/join/done card, progress card, "Este mes" 8-class stack with placeholder and live-only rows, recent practice. `/lessons` lists all sessions with type chips. `/tools` is a Próximamente empty state. `/profile` is the account stub. Teachers hitting `/dashboard` redirect to `/teacher` (invite form moved there). `recording_youtube_url` on `course_sessions` plus a recording banner on lesson/writing/exam pages after the window closes. Session types `conversation` and `pronunciation` are live-only (Zoom). `/progress` stays the drill-down. | Open `/dashboard` as a student at 375px: tab bar 56px, month stack, no horizontal scroll. Teacher visiting `/dashboard` lands on `/teacher` and can still invite. Placeholder rows are not tappable until a content FK is set. |
| 58. Teacher dashboard shell (3-column desktop layout) | Teacher-only shell on `/teacher/*`: left rail (Este mes, Grupos, Estudiantes, Analíticas, Contenido disabled), center column max 960px, optional right context panel. `/teacher` is Este mes (one card per current-month group, N/8 this month only, Nuevo mes = existing create-course form). A month-group that starts on the last three days of the previous month still counts as this month (e.g. Aug 31 opener for September). `/teacher/groups` lists unarchived then Meses anteriores. `/teacher/students` holds invite + global roster. `/teacher/analytics` is a Próximamente stub. Existing course/session/student detail pages are re-skinned inside the shell. No schema. No student chrome on teacher routes. | Open `/teacher` as Kyle on desktop: rail + group cards, select fills the right panel, chevron opens course detail. `/dashboard` still has the student tab bar only. |
| 58b. Zoom room URL + dual join links | Nullable `courses.zoom_url` (one Zoom room per group/month). Teacher pastes it on the group page. Student Inicio join card (T-10min through session end): **Entrar a la clase** (app session URL, omitted for live-only) and **Entrar a Zoom** (hidden when unset). Teacher Este mes and group page use the same card with **Abrir la clase** → `/teacher/classes/[id]/sessions/[sessionId]`. Countdown card stays countdown. Copiar link (session token for Zoom chat) is unchanged. | Paste a Zoom URL on a group, open Inicio in the join window, both buttons work. Clear the field, Zoom button disappears. Invalid URL is rejected. Teacher app button opens the teacher session page. |
| 59. Attendance + recordings | Manual asistió / no asistió on every session type. Auto from session-link click during the 90-min window (unchanged during live app classes). Teacher override after class and on Zoom-only classes. Checkbox grid: class-page Estudiantes list, and group-page right panel when a class is selected in the 8-class strip (not both at once). Zoom-style YouTube recording paste (`course_sessions.recording_youtube_url`): Guardar, then terracotta link + X. Archived months stay editable for attendance and recordings. Live-only (conversation / pronunciation) `completed` = this student attended. Those types stay cards, not lesson pages. When a recording URL is set the Inicio card says "Grabación disponible", same as the other rows, with no nested YouTube link (2026-09-30). `first_opened_at` nullable. Teachers INSERT/UPDATE attendance on own courses. | Open a class, toggle a student; reload, it stuck. Select a class on the group strip, same grid in the panel. Paste a YouTube URL, the Inicio card says Grabación disponible after the window. Mark a Zoom-only student present, their Inicio progress count goes up. |
| 60. Nuevo mes generator | Wizard on Este mes and Grupos creates a course + dated sessions from a fixed 8-row template (story, pronunciation, flex, conversation, dialogue, song, writing, exam). Same template for both levels. Class 3 is the only `flex` slot. Dates = chosen weekdays × one time, cap 8, from a tapped start day (default is still the first matching weekday in the month). The start can be the previous month's last three days. The eighth class can land in the next month's first two weeks and the course still counts as the chosen month. **Mover una clase** on that calendar shifts one date (holiday) onto another day inside the same window. Classes stay in date order, so the exam stays on the latest day. **Volver al patrón** clears the shifts. Changing the start day or the weekdays clears them too. A tap still sets the first class until move mode is on. Name default `{Level} {YYYY} {MON}`. Optional `courses.theme`. Inherit `zoom_url` from the most recently scheduled same-level, same-cohort course. Cohort follows the previous month at the same Eastern hour. A new hour still uses creation order (`main` first, `extra` second). The same hour twice in one month is refused. Enroll matching active students at that level and cohort (`main` receives Stripe payers, ADR 018). Auto-archive unarchived courses at that level and cohort whose month key is strictly before M (same-month siblings, including the other cohort, stay). Empty typed rows get **Elegir contenido** (Nueva clase pickers update this row). Flex **Por elegir** is level-aware: pre-int video_summary existing only; int presentation (existente or Nueva title) or Movie Talk existing. Unresolved flex is live-only (Zoom card, no lesson href). Student Lecciones keeps archived enrollments newest to oldest. Nueva clase stays bonus classes. | Open Nuevo mes, pick Intermediate + next month + Mar/Jue + time, Generar. Land on the new course page. Strip shows Por elegir on Class 3 and Sin contenido on empty typed rows. Assign a story. Resolve flex to an existing presentation. Student Lecciones still lists last month after archive. **Mover una clase:** shift one holiday date, Volver al patrón restores. **Clock:** 18:30 enrolls the prior extra room, 20:00 the prior main room; duplicate hour in one month is refused. **BUILT fafd397 2026-09-22; 46ac511 2026-11-30; a0423c2 2026-11-30.** Deviations vs original prompt: CHECK relax so dialogue/movie_talk/song can generate empty; assign-on-strip (Nueva clase cannot fill an existing row); optional theme (Slice 58 deferred it here); duplicate same level+month is a warning, not a block; readiness after generate is 1/8 (pronunciation ready, flex not); redirect to the new course page; Este mes includes unarchived current OR future months so early generate does not blank the board; `loadDashboard` keeps archived enrollments. |
| 61. Conversation class (4-4-4) | Teacher creates a ConversationPrompt as catalog content and assigns it to a session: title, level (intermediate or pre_intermediate — both levels run Class 4), optional theme, 3-6 questions (jsonb array). CourseSession created with `session_type = "conversation"`, `conversation_prompt_id` set, plus round fields on the session (`round_current`, `round_state`, `round_started_at`). New route `/conversation?session=` upgrades the Slice 57 live-only card into a real lesson page. Student page is display-only (students never type): round number, countdown timer synced via Supabase Realtime, question list below. No role display — the same question set serves both halves (every student asks rounds 1-3, answers rounds 4-6), so every phone shows the identical page. Teacher-driven sync: teacher session page gets Siguiente ronda (advance + start timer), Reiniciar ronda, Pausar/Reanudar. Round length derives from course level (pre-int 4 min, intermediate 5 min), not stored. Countdown is a pure function of `round_started_at` + round length, resynced on every Realtime event — no client clock drift. Attendance unchanged (link-click auto-mark + Slice 59 manual override). Recording: after class the conversation page shows the shared RecordingBanner (same as exam/writing/lesson pages) via `sessionRecordingUrl()` — added 2026-09-07 (commit 949e7da) after the banner was found missing from the Slice 61 spec. Addendum: Slice 55 content editor + content index gain conversation_prompts (title, level, theme, questions add/delete/reorder; no desync guard needed — nothing references question ids). Pre-int writing prompt creation gains "Copiar preguntas de Clase 4": pick a conversation prompt, its questions copy into prompt_text as a numbered list, one-way snapshot at creation; intermediate writing unaffected (TOEFL-style standalone). See [[conversation-class-methodology]] (Language-Wiki) for the full pedagogy. | Create one conversation prompt per level, assign each to a session. Open as student: Ronda 1 de 6, countdown, questions. Tap Siguiente ronda as teacher: student page advances in Realtime. Timer reaches 0: Tiempo state clamps at zero. Tap through to round 7: Eso es todo. Create a pre-int writing prompt: Copiar preguntas de Clase 4 copies the chosen set into the textarea. Student who never opens the link: class proceeds identically (page is load-bearing for nobody). **BUILT 2026-09-08, commit 75a10f9 — spec deviations (recorded per truth-doc sync):** (1) round-plan picker in Nueva clase — `conversation_plan` on course_sessions ('standard' 6 rounds / 'compact' 3×10 min / 'open' sin rondas), chosen after seeing who showed up; this pulls the wiki's Plan B tiers into v1, which the spec's Don't-Build list had deferred; (2) questions composed inline in Nueva clase (title, theme, questions) rather than a separate prompt-editor route; (3) level CHECK is 'pre-intermediate' — the spec's 'pre_intermediate' was a spec bug, corrected against live code |
| 62. Dialogue session type + word flagging | Two features, one slice. **(a) Dialogue, Movie Talk, and Song session types:** `session_type = "dialogue"` with `story_id` set where `stories.kind = "dialogue"` — reuses the story lesson path (`/lesson/[slug]`), no new route, no new resolver branch. Original spec was dialogue-only; scope expanded during Cursor's plan review and ratified by Kyle (2026-09-08): `movie_talk` and `song` also become real session types (all three previously rode `session_type = "story"`, mislabeled), each with a kind-filtered picker in CreateSessionForm, and the Historia picker excludes all of them plus video_summary. Flagging UI scope is unchanged: songs get a session type but NO flag UI (ADR 009 — lyric flagging is Truquitos territory). Touches: `SessionType` union + `sessionTypeLabel` "Diálogo" (`src/lib/activities.ts`), CreateSessionForm "Diálogo" button (story picker filters `kind = "dialogue"`), `openedLabel` union (noun "el diálogo"), and BOTH CHECK constraints (`course_sessions_session_type_check` AND `course_sessions_activity_check` — the activity matrix needs a dialogue branch with story_id NOT NULL and all prompt ids NULL; verified neither constraint includes "dialogue" as of 2026-09-08). **(b) Word flagging (ADR 009):** persistent per-content bold/underline marks. New table `word_flags` keyed on `{story_id, flag_text, occurrence_index, flag_type}` — text+occurrence anchor, NOT word_id (re-annotation wipes the words table). Mark-only, no note fields. Full CRUD any time (prep/live/after); flags persist across every future class that assigns the text. Teacher-only rendering in v1 (Zoom screen-share carries it; no Realtime for flags): `word-flag-bold` / `word-flag-underline` CSS classes on word spans. Hotkeys first: ⌘B bold / ⌘U underline on text selection (toggle semantics: all-marked → unmark, mixed → mark all; only intercepted when the selection is inside the lesson text container and focus is not in an input/textarea). Mouse fallback: Subrayar / Negrita actions in the pinned word tooltip, single word. UI scope: story, dialogue, movie talk (song lyrics and video summary excluded). **(c) Student word-flag requests:** "No entendí" button in the existing pinned WordTooltip (students only, one tap, no form). New table `word_flag_requests` — session-scoped deliberately (badge = "N students in THIS class asked"), UNIQUE (course_session_id, user_id, flag_text, occurrence_index). Teacher view: live count badges next to his own marks via Realtime on the requests table (same pattern as exam group answers), one tap on a badge converts the request into a real bold flag (student "No entendí" = meaning issue → bold, matching ADR 009's semantic; the anchor's requests are then consumed — deleted — because the signal has become a durable flag; or Kyle flags it his usual way and ignores the badge). Student's own view: subtle personal marker on requested words; students never see each other's requests. Digitizes Kyle's "any words you want me to add to my list?" main-room question — the list builds itself during the breakout phase. | Create a dialogue session, open the lesson. As teacher: select two words with the mouse, ⌘B one and ⌘U the other; reload → marks persist. Select a bolded word again, ⌘B → unmarks. Re-annotate the story (`npx tsx scripts/annotate-story.ts`) → flags survive (anchor is text+occurrence). As student during class: pin a word tooltip, tap "No entendí" → teacher page shows a count badge within seconds (Realtime); student sees only their own marker. Teacher taps the badge → word becomes bold for everyone via screen-share; badge clears (requests consumed). Create a story session → flagging UI works there too (movie talk included; song shows no flag UI). **BUILT 2026-09-08, commit 4757073 — spec deviations:** movie_talk and song added as session types (not dialogue-only); teacher mark via hotkey/tooltip also deletes session requests for that anchor; backfill of old Historia rows by stories.kind |

| 63. Music class (Class 6 full build: teacher-paced steps, live worksheet, review + consumer self-study) | Songs upgrade from bare lyrics + list-style blanks to the full lesson. **Teacher-paced steps (new project-wide principle, Kyle's Rules #17):** `lesson_step_current` + `lesson_step_locked` on CourseSession; in live classroom mode students are locked to the teacher's current step (Realtime-synced; back-viewing earlier steps allowed); review and consumer modes free-navigate. Teacher-paced steps use the same bottom Atrás / Siguiente pills as presentation (not a header bar): those pills write `lesson_step_current` and jump live student phones; progress dots are local peek; **Abrir todas** / **Bloquear pasos** sits in the middle of that row. Implemented for song sessions in this slice; every step-based lesson type follows it going forward. **Student step flow (mirrors class segments 1-5 and the Etapa 1-4 guide; the consumer self-study blueprint per Guiding Principle #18):** bio → video → blind listen → blanks worksheet → lyrics + meaning → Truquitos + karaoke. New Story fields: `artist_bio` (annotated with the same Spanish/IPA tooltips as lyrics; words table gains a source discriminator 'body' | 'bio'), `song_meaning` (teacher-authored, never AI; unlocks after the blanks step), `lyrics_ipa` (per-line connected-speech IPA, AI-drafted from clean lyrics, Kyle-corrected via Slice 55; line-swap toggle, not hover — can't hover while singing), `line_timestamps` (tap-to-align against the official YouTube embed (ratified primary 2026-09-09, Hermes tool `scripts/tap-align-lyrics.html`; Whisper-on-MP3 = fallback for dense songs); drives karaoke highlight + auto-scroll + per-line seek-back; graceful degradation without them; official music-video URLs only). **Blanks worksheet (replaces paper — Kyle's #1 priority, ratified adoption-rule exception):** inline blanks in the scrolling lyrics (all lyrics visible, LyricTraining-style), sticky mini YouTube player, autosaved continuously (refresh-proof), no instant feedback; students finish then tap **Entregar respuestas** (every blank must have text; freezes inputs, scores, saves). Live class: Entregar only, no marks. Review/self-study: that one tap shows marks immediately. Wrong answers: student word, correct word to the right, then X. Teacher live typing in a blank replaces that blank on student phones via `song_class_answers`; student `song_lyric_attempts` stay saved. New table `song_lyric_attempts` (session-scoped; autosave writes unsubmitted rows, submit freezes + scores; review/consumer fresh passes are local-only in v1). **Per-blank seek-back:** review + consumer only, never live. **Analytics (derived, no table):** teacher session page shows per-blank difficulty (group miss rate, like word lookups) + per-student scores. **Slice 55 addendum:** song editor adds artist_bio, song_meaning, lyrics_ipa, line_timestamps editing plus the teacher AI toolbox (paste-box + one-click translate/annotate + IPA conversion, server-side; the timestamps button is deferred — local Whisper cannot run on Vercel; OpenAI Whisper API ~$0.006/min is the port path). Audio = YouTube embeds only, never hosted song audio. See [[music-class-methodology]] → Interactive Potential (17 resolved decisions, rounds 1-3, 2026-09-06/08). | Seed/extend a song (bio + meaning + blanks), assign a song session, open as student at 375px: bio with tooltips, video step, blind listen (audio only), worksheet with inline blanks + sticky mini player; type answers, refresh mid-exercise → answers survive; Entregar respuestas freezes + scores; teacher taps Desbloquear ahora → green checks / red X + strikethrough + green answer; teacher taps the bottom Siguiente pill → student page follows in Realtime and cannot skip ahead while locked; meaning block visible only after blanks; Truquitos toggle swaps lines to IPA; karaoke highlight follows the embed with auto-scroll; review mode after Terminar clase: fresh empty pass, seek-back buttons work; teacher analytics show per-blank miss rates + per-student scores; student who never opens the link → class unaffected. **BUILT 2026-09-08 — spec deviations (plan review, recorded per truth-doc sync):** (1) pacing is on the song lesson page when Kyle is logged in as teacher, not on the teacher session page; (2) snap-forward: the bottom step pills write `lesson_step_current` and jump live student phones to that step (students may then walk back; forward past the teacher stays disabled while locked); (3) lock auto-starts on first live teacher open if `lesson_step_current` is still null (first visible step + locked); Abrir todas survives refresh because we do not re-lock if current is already set; (4) only the bottom pills move the class; teacher dots are local peek; Abrir todas sits in the middle of that row (Kyle, 2026-09-09: drop the extra header bar; match presentation); (5) Completa la canción: one Entregar tap in review/self-study; live students cannot see marks; teacher typing overlays student phones (`song_class_answers`) without touching saved attempts. Analytics stay on the session page. Presentation keeps `presentation_step`. commit 5b5c561. Karaoke line_timestamps: Hermes tap-align tool built + browser-verified 2026-09-09 (`scripts/tap-align-lyrics.html` + SCRIPTS.md entry) — tap-to-align against the official embed is the ratified PRIMARY (timestamps the exact clock the class hears; NO karaoke_offset_seconds column — offsets bake into the stored JSON; Whisper-on-MP3 = fallback for dense songs). Kyle pastes the exported JSON into `stories.line_timestamps` via the Supabase Table Editor. |

| 64. Movie Talk class (Class 3 Format B full build: teacher-paced steps, scene cycle, character band, flag notes) | Movie Talks upgrade from the bare transcript reader to the full lesson. The app replaces Google Slides AND doubles as the post-class review instrument (same dual role as music; intermediate only — pre-int Movietalk is retired). **Steps (Kyle's Rules #17 pacing, bottom pills only):** optional Warm-up (step exists only when `stories.warmup_question` is non-empty) → Sinopsis (`stories.synopsis`) → per scene: **Video + Preguntas** (ONE step: synced ClassroomYoutubePlayer with the scene's 3-7 comprehension questions below it, each with an optional answer input; students may type + submit so Kyle sees what they wrote; typing optional, verbal Q&A still carries the class) → **Diálogo** (the scene transcript, role-read step) → next scene → end. **Teacher answer reveal:** when Kyle types his own answer to a question, it appears below each student's typed answer on their phone (teacher-gated live reveal; the presentation class-answers pattern, realized via `movie_talk_class_answers` jsonb on CourseSession keyed by question position, Realtime-pushed). **Character band (the role-read aid):** horizontal band atop the Diálogo step, characters statically derived from the WHOLE-lesson transcripts (all named characters, including scene-2-only ones); student taps a character → that character's lines highlight within the current scene's transcript; tap another → switches; selected character absent from the current scene → nothing highlights; selection resets per scene (no persistence, no registry); click-outside the dialogue area deselects; multiple students may share a character (independent selections). **Transcript annotation:** the transcript text is annotated like a dialogue (Word/Expression pipeline) EXCEPT character names; tap-to-reveal tooltips only (hover-to-reveal banned app-wide). **Word flags + notes (extends Slice 62 / ADR 009):** Kyle marks with ⌘U/⌘B during the role-read; NEW `word_flags.note` (nullable text): Kyle clicks a flagged word → writes the explanation; students tap a noted word → centered lightbox. Flags render student-side in movie talk (app replaces screen-share) and the note capability serves all text-centric kinds (story, dialogue, movie talk). **Video:** teacher-synced Realtime embed (play/pause/seek mirrored), starts at `start_seconds` (the deck's `&t=` offset), auto-pauses at `end_seconds` when set; dead clip → "clip no disponible" and the rest of the lesson still works. **Diálogo hidden until paced:** students cannot reach a scene's Diálogo step before the teacher does (forward locked while `lesson_step_locked`; back-viewing unlocked steps allowed). New table `movie_talk_scenes`; new Story fields `synopsis`, `warmup_question`; new CourseSession jsonb `movie_talk_class_answers`; `word_flags.note` column. Scene questions reuse ComprehensionQuestion (contiguous positions per scene; per-scene ranges stored on the rows). Missing answers: seed-time AI draft from the transcript, flagged for teacher review (~$0.01; seed: The Holdovers, deck answers provided). Seed script `scripts/seed-movietalk.ts` (canonical shape: typed array, `--slug`, `--force` guard on live responses). Slice 55 addendum: movie talk editor (scenes CRUD, synopsis, warmup, per-question answers, transcripts, flag notes editing). NO separate vocabulary step — flags + notes ARE the vocabulary surface (Kyle teaches in context). See [[movietalk-class-methodology]] → App Build Decisions. | Seed The Holdovers (3 scenes, 10 questions with answers, transcript), assign a movie_talk session, open as student at 375px: Sinopsis card; teacher taps bottom Siguiente → student phone follows in Realtime; Video step shows synced embed with questions below, student types an answer; teacher types his answer → appears below the student's on their phone; teacher advances to Diálogo → student transcript appears with character band; tap Michael → his lines highlight; tap outside → deselects; ⌘U a word as teacher during role-read, click it, write a note → student taps the word → lightbox; dead-clip scene (blank the URL) → "clip no disponible", questions + transcript still render; student who never opens the link → class unaffected; review mode after Terminar clase → free navigation, all questions/answers/transcripts visible. **BUILT 2026-09-21 — commit a0b15d1.** Spec deviations (plan review): ADR is 014 not 011; migration after baseline (`20260921180000`); routing matches songs in `StorySteps.tsx`; teacher answers are song-style JSONB debounce (no Listo); Slice 55 editor not built (addendum only); personal questions dropped; Holdovers office+classroom merged into scene 1; flag notes visible to enrolled classroom students on story/dialogue/movie talk (live+review), not consumer/open; students poll `word_flags` every 3s in live class (no Realtime fan-out); character band is per-scene (not whole-lesson cast); sticky bottom character bar on scroll (not header). |

| 65. Pronunciación Class 2 (calendar only + Class 1 practice gate) | Extreme Pronunciation is not a new catalog type. Nueva clase gains a **Pronunciación** button that creates `session_type = "pronunciation"` with all content FKs null (existing CHECK). Zoom-only: no app page, no `story_id`. Dictado / Coral / Pronunciación stay on the Class 1 story. Classroom students cannot see those three steps until the same course's pronunciation `session_start_time` (not T-10 joinAt, not Terminar clase). Teacher always sees them. If no pronunciation session exists on the course, do not lock. Dialogue, Movie Talk, and song are ungated. Open `/lesson/[slug]` without a session token still gates for enrolled classroom students assigned that story. **Plan review (2026-09-09):** calendar/Zoom only, no story FK; unlock at Class 2 start, not after Class 2 ends. | Nueva clase → Pronunciación → date/time → Crear. Strip shows Pronunciación · Contenido listo, no app Copiar link. Student Inicio in the join window: Zoom card only. After Class 1 ends and before Class 2 start: student story shows El cuento / Comprensión / Personal plus "Dictado, coral y pronunciación se abren el día de Pronunciación." Teacher on the same story sees all steps. At Class 2 start the three steps appear on the story. Course with a story and no pronunciation session: practice still appears after Class 1. **BUILT 2026-09-09.** |
| 66. Catalog CRUD v1 (delete + simple create) | Delete any catalog type from `/teacher/content` when no `course_sessions` row references it (archived months count). Children deleted parent-last. Confirm lists non-zero counts. Consumer/self-study rows warn but do not block. Delete gated to `CATALOG_ADMIN_EMAILS` (no admin role). Create writing/exam/presentation/conversation via `/teacher/content/{type}/new` then the Slice 55 editor. Story kinds are not creatable here. Nueva clase writing/exam/conversation: Nueva lección (existing compose) or Usar una anterior (attach the existing catalog row, same as stories). Presentation still picks existing. No schema migration. **BUILT 937feae 2026-09-21.** Deviations vs original prompt: Nueva clase compose-or-copy added in this slice; delete env-gated rather than any-teacher; no `dictation_prompts` table (drill = dictado). **2026-09-24:** Usar una anterior stopped cloning; it assigns the chosen row. Student data stays on the session. Editing Contenido still changes every class that uses that handout. | Create a throwaway writing/exam/presentation/conversation, land in the editor, see it on the index. Delete unreferenced throwaways. Assigned content is blocked with the Spanish class-count message. |
| 67. Ver como estudiante (read-only preview) | Teacher rail "Ver app como estudiante" opens `/teacher/preview` (Intermedio / Pre-intermedio). Session cookie `pk_student_preview` (httpOnly, lax, secure in production, no maxAge). Cookie is read only in teacher branches. Preview takes the student path: Slice 65 gate, step-lock, reveal-by-phase, no teacher controls. Writes skipped (enroll, attendance, `persistAnswersRevealedIfEnded`, student responses). Banner on BrowsingShell, LessonHeader, and `/progress`. Exam preview shows waiting-for-group. Dashboard preview lists the teacher's unarchived courses at that level (enrollment lookup does not apply). No schema. **Plan review:** keep the cookie; exam waiting-ok; preview is pre-class QA (other browser), not same-window teach+preview. **BUILT f0eca98 2026-09-22.** | Rail → pick Intermedio → `/dashboard` with moss banner. Open a session link: student chrome, inputs disabled. Volver al panel returns to `/teacher`. Zero new rows in attendance/enrollments/lookups/responses for the teacher id. |
| 67b. Lesson header view toggle | On a session-backed lesson, teachers get **Vista de estudiante** left of Inicio. Click sets `pk_student_preview` from the course level and redirects to the same URL. Label becomes **Vista de profe** (clears cookie, stays on the lesson). Inicio stays `/teacher` during preview. Rail whole-app path unchanged. Open `/lesson/slug` without a session: no toggle. No schema. **BUILT c148249 2026-09-22.** | Open a class link as teacher → Vista de estudiante → student chrome, same URL, Inicio → `/teacher`. Vista de profe restores teacher pills. Students never see the control. |
| 68. Design overhaul P01–P08 (skip P04) | Paper Light only. P01 word help is a short bottom sheet (200ms enter/exit). P02 lookups persist as underline until tap-to-clear; `word_lookups.cleared_at` plus student UPDATE RLS; do not delete the row. P03 Inicio **Seguir la lección** under greeting or class card; join hero wins. P04 need-state chips rejected. P05 `ActionButton` in-flight verbs on server-hitting primaries. P06 sentence highlight on story/dialogue/Movie Talk transcript; songs keep Truquitos karaoke. P07 `/lesson/[slug]` only if `stories.is_free`, including a signed-in student who does not own the course (2026-11-11); session links stay login-first; Contenido toggle **Vista previa sin cuenta**. P08 student `/progress` drops dictation percent; keep counts and exam percent. **BUILT 2026-09-27.** | Tap a word at 375px: sheet rises and dismisses smoothly. Refresh keeps underline; tap again clears it. Inicio join window has no resume row. Logged-out paid slug walls without body_text. `/progress` Dictado is attempt counts only. |
| 69. Word-flag rollup before delete | P0 guardrail from ADR 015 Decision 1. `word_flag_requests` stays the session-scoped live signal (ADR 009 anchor unchanged). A BEFORE DELETE trigger upserts `word_flag_request_rollup` (per student, per story, per flag text, per occurrence) and appends one `learning_events` row with `event_type = word_flag_request`. Covers session `ON DELETE CASCADE` and `deleteSessionRequests()` (teacher converts a request into a flag). `endClassSession` is untouched. `occurred_at` is the request's `created_at`. After a session delete, the event remains and `course_session_id` is null. No UI, no backfill. This slice writes only `word_flag_request`. Teacher SELECT only, enrollment-scoped. No student policy. **Plan review:** the cursor prompt numbered this slice 68; PRD 68 is the design overhaul, so the PRD row is 69. Migration file keeps the prompt name `20260928_slice68_word_flag_rollup.sql`. **BUILT 95fa31a 2026-09-28.** | On a disposable database: insert a request, delete its session, see one rollup row and one learning event with a null session id. Delete the same word for the same student on a second session that still exists: `times_requested = 2` and that event keeps `course_session_id`. `anon` and `authenticated` cannot insert, update, or delete either table. |
| 70. Check-answer error tags | ADR 015 Decisions 2 and 3. `TagType` gains `error`. Twenty-one `ERROR_TAG_SEEDS` live in `knowledge-tags.ts`. At build time they were not catalog rows (`tagTableFor("error")` threw). Slice 71 later seeds them into `error_tags`. `/api/check-answer` asks the existing model call for `error_tags`. The route keeps known names, dedupes, caps at 4, and drops tags when the corrected sentence matches the answer. Surviving tags insert one `learning_events` row: `event_type = check_answer_error`, `course_session_id` null, detail holds the tags plus truncated question, answer, and corrected text. A failed insert is logged and the student still gets `{ corrections, note }`. No UI, no migration, no `user_topic_evidence` write. **Plan review:** age display name is `Age: I am 25` (colon). The insert is awaited. **BUILT d007dd6 2026-09-28.** | A review-mode answer such as "I have 25 years" still returns corrections and a note, and a `learning_events` row contains `age_expression`. A correct sentence writes no row. |
| 71. Teacher observation | ADR 015 Decision 4. `error_tags` mirrors the catalog shape (no prerequisites). `user_topic_evidence` accepts `source_type = teacher_observation` and `tag_type = error`. `nextEvidenceStatus` returns the teacher candidate immediately, so judgment can set or clear a sticky flag. Clear stores `practiced`. Unknown names are appended to the note and do not create a tag row. `TAG_TYPES` stays grammar, vocabulary, and phonetic. After `class_ended_at` is set, the session page shows Notas de clase (collapsed roster, Saltar hides it for this view only). The student page has the same form with no session id. Writes use the service role after an ownership check. One `learning_events` row: `event_type = teacher_observation`, detail `{ flags, clears, note }`. A failed evidence write returns a Spanish error and does not insert the event. No student UI. **Plan review:** the live End class button sits under the title and unmounts once the class is over, so the panel occupies that slot. Chips reuse the 8px tag radius. The picker is Errores comunes, Sonidos, and Gramática. **BUILT 2645e21 2026-09-28.** | End a class, open Notas de clase, flag `preposition_partner`. A `user_topic_evidence` row is `teacher_observation` / `needs_more_practice`, and a `learning_events` row carries that flag and the session id. Clear it and the status is `practiced`. A nonsense tag with a note writes no tag row. The note is on the event. |
| 72. Ficha (teacher deficiency view) | ADR 015 Decision 11. Server-rendered Ficha on `/teacher/classes/[id]/students/[studentId]`, below Observación and above the per-session list. Loaders in `src/lib/ficha.ts` (admin client): catalogs, sticky flags, `check_answer_error` events, observation history, `word_flag_request_rollup`, last-20 pronunciation `weak_sounds`. No migration. No AI. No student UI. No Slice 71 form changes. Flags throw on read failure; other loaders fail soft. Unknown tag ids fall back to the raw id. **Plan review:** heading **Palabras que no entendió** (not "Palabras más consultadas"); merge rollup by `flag_text` (sum counts, latest date, then top 10); IPA is `.ipa-text` only, not tappable. Student detail Observación uses three family fields on desktop (Errores comunes / Sonidos / Gramática); Notas de clase keeps one Etiqueta. No scores, percents, or trends. **BUILT 9bbdebf 2026-09-29.** | Open a student with a sticky flag and a check-answer error: all five Ficha blocks render. Open a fresh student: five empty states, no collapsed gaps. Student routes have no Ficha markup. |
| 73. Analíticas v1 (group deficiency rollup) | ADR 015 Decision 9 + Phase 1 Analíticas rollup. Replaces the `/teacher/analytics` stub. Loaders in `src/lib/analytics.ts` (admin client, enrollment-scoped): `word_lookups` grouped by word text, error-family merge of sticky `user_topic_evidence` + `check_answer_error` events, phonetic sticky flags (all tags with ≥1 student). `isSoundBankCandidate` is ≥3 distinct students. Server page, course `?course=` link tabs (default = newest session), three count-only list cards. No migration. No AI. No student UI. No `ficha.ts` edits. **Plan review:** words are lookups not the No entendí rollup (heading **Palabras más consultadas**); course tab is the roster, evidence is all-time; señales are event hits only; list chrome reuses the session ordered-list card. **BUILT 2026-09-29.** | Open Analíticas as Kyle: course chips, Histórico del grupo, three blocks. A roster with lookups, a sticky error, and a check-answer event fills the tables. A phonetic flag on a third student marks that sound **candidato para banco de sonidos**. |
| 74. Mission picker | ADR 015 Phase 2, Decisions 4, 6, and 11. `student_missions` holds one active row per student (`student_missions_one_active`). `tag_type` is grammar, phonetic, or error. `rankMissionCandidates` orders `needs_more_practice` rows: teacher observation, then a grammar tag whose direct seed prerequisite is not also flagged, then oldest `updated_at`, then `tag_id`. Error and phonetic tags have no prerequisites. Vocabulary rows are dropped. `getOrCreateActiveMission` returns the active row, including when `dismissed_until` is still in the future, or inserts the winner. A unique-index race re-reads and does not write a second `mission_started` event. `snoozeMission` stores an instant and does not compute local midnight. `graduateMission` sets `graduated` and appends `mission_graduated` with `{ reason }`. A teacher clear of that tag, from `recordTeacherObservation`, graduates it. A graduation failure is logged and does not fail the observation save. Graduation does not assign the next mission. No student route, no card, no Drill Lab. **Plan review:** prerequisites are the direct seed list, not a transitive walk. A catalog read failure throws. `loadTagDisplayNames` is not used because a read error there becomes an empty index. A failed `mission_started` insert is logged and the mission row is still returned. **BUILT 2026-09-29.** | A student with a teacher-set flag and an older machine-set flag gets the teacher tag. Clearing that tag graduates the row and logs `mission_graduated`. A vocabulary flag does not become a mission. |
| 75. Drill engine | ADR 015 Phase 2, Decision 6. Catalog `drill_items` (teach/cloze/translation/order; tag family grammar/phonetic/error; level pre_int/int) plus per-student `drill_item_state` (rounds, clean_recalls, mcq_used, spacing timestamps, learning/graduated). Seeder parses `docs/drill-content/*.md` into 41 items (3 teach + 26 cloze + 12 translation) and refuses a missing catalog tag. Engine in `src/lib/drills.ts`: spacing 2d → 7d → 14d, 3 clean recalls graduate an item, session-1 focused deck (teach first, mission items at level, cap 6), session-2+ mixes due mission items with due graduated repaso from other tags. `recordDrillAttempt` upserts state and appends `drill_attempt`; `drill_item_graduated` fires only on the transition into graduated. No UI, no student routes, no missions.ts changes. **Plan review:** spacing uses `nextPracticeAt(clean_recalls - 1)` so the first correct is 2 days (prompt off-by-one vs ADR). A miss on a graduated item stays graduated (colección does not shrink) and reschedules at 2 days. Word bank is `{make, do}` only when those bullets exist. **BUILT 2026-09-29.** | Seed prints 3+26+12 and a re-run inserts 0 new rows. `buildDeck` for `make_vs_do` at pre_int is ≤6, teach first, no int-only cloze. Three correct recalls graduate; a miss resets clean_recalls. |
| 76. Mission card + Drill Lab | ADR 015 Phase 2, Decisions 6, 7, 11; design brief `docs/design-overhaul/04-MISSION-CARD.md`. `missionForStudent` (`src/lib/student-mission.ts`) runs the lazy picker and names the mission from the tag catalog `display_name` (no name, no card). Inicio: mission card after Seguir la lección, before the month card (under the join hero during join; Seguir stays hidden then). One framing line "Practícalo cuando quieras.", one **Practicar** → `/tools/practica`, quiet text **más tarde** → server action stores next local midnight in `dismissed_until` (bounded to 36h, own active row). Práctica reciente removed from Inicio (counts stay on `/progress`). Herramientas: Laboratorio de práctica card with mission name or a quiet no-mission line and **Tu colección: N** (graduated `drill_item_state` rows). `/tools/practica`: loads all active `drill_items` + own state, `buildDeck`, one item at a time; client payload has no answer/note/source. `POST /api/drills/attempt` (Zod, session user, no teacher writes) checks `isCorrectAnswer` server-side and calls `recordDrillAttempt`. Response `{ correct, graduated, collectionCount }`, plus `expected` on a miss. No migration, no ranking change, no `docs/drill-content/` change. **Plan review:** `isCorrectAnswer` ignores case, spacing, one trailing `.?!`, and curly apostrophes; translations accept any ` / ` alternate; a different word is wrong. A miss shows "Era: {answer}." and advances (no in-place retry). `graduated` is true only on the attempt that crossed into graduated. Teach cards show only on a mission's first visit: `buildDeck` no longer treats a stateless teach item as due after session 1 (deviation from the Slice 75 engine; teach never writes state). Word bank not rendered. Teacher preview never assigns a mission, snoozes, or writes attempts. Framing line is shared, not the tag hook. **Fix-6 (2026-09-30):** teach `content` is `{ lead, examples, closing?, sourceUrl }`; `parseHookStructure` lifts em-dash italic groups into examples and keeps a quiet closing line. Seeder upserts teach on `(tag_id, format)`. The card renders lead + offset example lines + muted closing. **Intro vs review (2026-09-30):** Inicio intro card only for a brand-new tag (teach + up to 5 unseen). Finishing that sitting graduates the mission with `intro_complete` (flag stays; picker skips that tag). Leftover unseen wait 24h. Review mix across intro-complete flags, cap 5/tag, unseen then due, no padding. A miss is tomorrow (`LAPSE_MS`). Quiet Inicio **Repaso** card + Herramientas line when today's review pile is waiting. Lab loads without an active mission. `graduation_reason` on `student_missions`. **BUILT 65ed4cd 2026-09-30.** | A pre-int student with a `make_vs_do` mission sees the card on Inicio; Practicar opens a deck ≤6 with the teach card first and no int-only cloze. Three correct attempts on one cloze graduate it once and Tu colección grows by 1. más tarde hides the card until tomorrow while the Lab stays reachable. Attempt responses carry no tag, flag, or score fields. |
| 77. Sentence reference numbers | Display-only. Every 5th sentence in `kind=story` running text (`sentenceIdsForBody`, 1-based 5 / 10 / 15…) gets a muted inline marker as the first child of `.sentence-unit` (`label-sm`, `--text-muted`, `tabular-nums`). Not a gutter. No tap. Song bios pass `showSentenceNumbers={false}`. Dialogue, Movie Talk, and song unmarked. No migration, no API. **BUILT 2d9a175 (2026-09-30).** | The same sentence shows the same number on a phone and on desktop; markers appear on 5, 10, 15… and on no other sentence; word tooltip and karaoke behavior unchanged. |
| 79. First-run welcome (classroom) | Canonical `/welcome` plus an inline `WelcomeGate` on Inicio and on `kind=story` lessons. Copy is `WELCOME_COPY` in `src/lib/lesson-copy.ts`. Dismissal is `profiles.welcome_seen_at` (account). A browser that already stored `welcome-seen` copies that onto the account. The card is centered in the open screen. No redirect onto `/welcome`. Teacher preview and teacher chrome skip it. Dialogue and other lesson types are out of scope. **BUILT (b79ba68). Account flag + centering: 2026-12-08.** | Fresh account: Inicio shows the centered card; Entendido, vamos reveals Inicio and does not return on the next login or another device. Same on a story lesson. Preview and teacher see none. |
| 80. Video summary (Traducción) step instructions | Same Slice 78 pattern for `kind=video_summary`: `StepInstructions` in the content column under each step title, copy in `VIDEO_SUMMARY_COPY` (`video` / `write` / `translate`). No orientation strip near the step nav. Titles match the existing dots ("El Video", "Tu Resumen", "Traducción"). Embed stays above the video-step instructions. The old "Toma notas de lo que ves" line is gone. Teacher and students see the same copy. Why cards and live/review Traducción variants landed in Slice 81. **BUILT (224dacc, 2026-10-03).** | Open a Traducción lesson: each step shows title + disc list above the activity; sticky header and dots unchanged; grep finds no "Toma notas de lo que ves". |
| 81. Presentation + video summary why cards | Why cards for first-time students in every mode (live and review). Copy in `PRESENTATION_COPY` and `VIDEO_SUMMARY_COPY`. `instructionsLive` for Respuestas and Traducción during live class; default `instructions` in review/self-learning. Presentation keys `presentation-vocabulario`, `presentation-preguntas`, `presentation-respuestas` (Video has no why). Video summary keys `vs-video`, `vs-resumen`, `vs-traduccion`. Teachers skip why cards. No orientation strip. Exam, music, Movie Talk, dialogue, Drill Lab out of scope. **BUILT (b257b4a, 2026-10-03).** | Presentation live Respuestas shows the oral variant; after class the same session shows write-and-compare. Why dismisses once per key. Traducción live is collaborative; after class is write-and-compare. |
| 82. Step instruction layout | Mobbin-informed compact headers for story, Traducción, and presentation steps. `StepInstructions`: `headline-md` title, one `label-md` line, 44px Info (**Cómo**) opens the Ver-el-texto bottom sheet. `MicroExplanation` why cards: accent-softer, `label-md` typography, X only. No schema. **BUILT (9643ce8, 2026-10-05).** Slice 82b wired the approved copy: this row's "first bullet as the line" behavior is superseded. | Open Lee la historia: one gray instruction line and a Cómo sheet; why card is 14px sans. |
| 82b. Compact copy wiring | Approved `line` and `whyShort` on every story, Traducción, and presentation step in `src/lib/lesson-copy.ts`. Visible line is `line`, not `instructions[0]`. Card shows `whyShort` only when `line` is set. Sheet title stays **Cómo**; sections **¿Qué hago?** (full instructions + note) and **¿Por qué?** (full `why`). Presentation Video has no why section and no card. `lineLive` for Traducción and Respuestas via `stepCopyForMode`. Long `instructions` and `why` stay verbatim. No schema. **BUILT (68028b6, 2026-10-04).** | Lee la historia shows "Léela de corrido. Toca las palabras que no entiendas." The card is two short sentences. Cómo opens both sections. Live Traducción shows the oral line. |
| 83. Movie Talk step instructions | Same Slice 82b pattern on `MovieTalkLessonSteps`. Copy in `MOVIE_TALK_COPY` (`warmup` / `synopsis` / `video` / `dialogo`). Title is the existing step label (`Video 2`, `Diálogo 2`). Warm-up has instructions and no why card. Sinopsis and Diálogo use `whyShort` as both the card and the sheet why. Scene video's sheet why is `PRESENTATION_COPY.preguntas.why`. Dismiss keys `movietalk-synopsis`, `movietalk-video`, `movietalk-dialogo` (shared across scenes). Teachers skip cards. Fin unchanged. No schema, no live variants. **BUILT (172a71d, 2026-10-04).** | Open a Movie Talk: Sinopsis shows the one-liner and a two-sentence card. Cómo has both sections. Fin has neither. A second scene does not repeat the video card after it was closed. |
| 84. Conversation class onboarding | Same Slice 82b pattern on `ConversationStudent` (`/conversation?session=`). Copy in `CONVERSATION_COPY` (line, whyShort, instructions, why). Single page, no step title: one-liner + Cómo beside it, first-time `MicroExplanation` (`dismissKey` `conversation`) for students in live and after class. Teachers skip the card. Theme line, rounds, questions, and recording banner unchanged. Sheet says "seis rondas" for every plan. No schema, no plan-specific copy. **BUILT (44bee57, 2026-10-05).** | Open a conversation class: the one-liner sits under the theme; Cómo has both sections; the why card dismisses once and does not return on another conversation class. |
| 85. Dialogue read step copy | `kind=dialogue` read step in `StorySteps` uses `DIALOGUE_READ_COPY` via `readStepCopy(kind)`. Same Slice 82b one-liner, Cómo sheet, and `MicroExplanation` (`dismissKey` `dialogue`). Title is **El diálogo**. Comprensión, Personal, Dictado, Coral, and Pronunciación stay on story copy. `kind=story` read is unchanged. Song still has its own component. No schema, no live variants. **BUILT (58666ab, 2026-10-05).** | Open a dialogue: El diálogo shows the cold-read one-liner and density why card. Cómo has both sections. Comprensión still shows the story comprehension copy. A story lesson still shows Lee la historia. |
| 86. Music class onboarding | Same Slice 82b pattern on `MusicLessonSteps`. Copy in `MUSIC_COPY` keyed by `bio` / `blind_listen` / `blanks` / `lyrics_meaning` / `truquitos_karaoke`. Titles match `musicStepLabel`. One-liner + Cómo + first-time `MicroExplanation` (`music-{stepId}`, shared across songs). Teachers skip cards. Same copy in live and review. Removes the old Primera escucha line and the blanks live/review instruction variants. Sheet bullets only on Completa la canción and Truquitos (mic muted both karaoke rounds). No schema. **BUILT (5e8027d, 2026-10-06).** | Open a song: Primera escucha shows the new one-liner, not "No importa si no entiendes todo." Cómo on Truquitos mentions both muted-mic rounds. Completa la canción Cómo has the three blanks bullets. A second song does not repeat a dismissed card. |
| 87. Multi-course commerce + self-paced structure | ADR 016, revised 2026-10-10: each library grants only its own level (not cumulative downward). Migration `20261010_slice87_multi_course_commerce.sql`: `courses.format` (`group`/`self_paced`), level `beginner`, `description`, `is_published`; `course_lessons`; `products` / `product_items` / `purchases` (permanent, no `ended_at`). `pronunciation` is a product level only. `library-access.ts`: exact-level grants, next incomplete lesson, beginner linear unlock per course, teacher and valid class-session bypass. Unpublished course memberships do not gate `/lesson/[slug]`. Group placement, Nuevo mes archive, and Inicio group lanes stay on `format=group`. Teacher: `/teacher/content/courses` and `/teacher/products` (library, course, bundle copy, manual grant). Inicio: one card per owned course, `{n}/{total} lecciones`, Continuar to `/lesson/{slug}` while any lesson remains, "Completaste el curso." only when none remain. Enrollments are created at dashboard read time. Seed: four unpublished libraries at 4700 cents, insert-if-missing. No Stripe Checkout, no student course page, no beginner step engine. **BUILT (31f17a1, 2026-10-10).** | Unit tests in `src/lib/library-access.test.ts` (exact-level grants, bundle expansion, next lesson, beginner gap, pre-int not blocked, card copy). `npx tsc --noEmit`. Seeder probe counts `products`, `product_items`, `purchases`, `course_lessons`. |
| 88. Public sound chart (/sounds) | Public chart plus explanation page. No schema. Cells are the sound catalog, joined to the guide by `ipa` then `ipa_aliases`. Process rows stay off the chart: `consonant_t_d_alveolar`, `consonant_ed_endings`, `consonant_stops_aspiration`, `consonant_d_final_devoiced`. Consonants first, Kyle's 2021 groups and one-line definitions. Cards use the catalog informal name, not `nameEs`. Fixed 3-column cards. A tap plays the keyword word. A second tap within 1200ms replays it at playback rate 0.75. Video is a separate 44px control that opens the existing modal. The modal links to `/sounds/[id]` (Bunny frame, no autoplay; coach sections when the guide joins, otherwise the catalog description). Vowels also sit on two geometric trapezoids (`public/sounds/vowel-trapezoid.svg`, `public/sounds/diphthong-trapezoid.svg`). `juː` is in Vocales largas beside `uː`. Catalog `ʊɹ` sits with the other r-colored vowels. `/tools` is public: Guía de sonidos for logged-out and logged-in. Laboratorio de práctica sends logged-out visitors to `/login?next=/tools/practica`. Header link is **Entra**, not a signup pitch. The free-story home stays without tabs. Audio: `scripts/gen-sound-audio.ts` writes `public/audio/sounds/<word>.mp3` (Edge TTS `en-US-AriaNeural`, -10%). **Deviation:** the Gliglish minimal-pairs drill is a later slice (Kyle, 2026-10-11), not this page. Chart press uses the existing `--scale-medium` / `--duration-quick` tokens. That scale exception is recorded in DESIGN.md. **BUILT (2026-10-11).** | `src/lib/sound-guide.test.ts`. `npx tsc --noEmit`. Logged-out `/sounds` at 375px: equal cards, keyword tap, slow second tap, video button does not play chart audio, a vowel chip matches its card. |
| 89. Spanish lens on the sound chart | Info sheet on every `/sounds` card (Kyle's `sound-spanish-notes.v1.json`: relation, noteEs, mnemonic). Chart-wide **Comparar con español** switch on the title row, default off, `localStorage` `sounds-spanish-lens`, sticky under the browsing header. On: igual cards invert to a dark fill with light type, parecido keeps a terracotta border, unico stays dashed, a three-line legend that scrolls away, Spanish `a e i o u` ghosts (accent-soft fill) on the monophthong trapezoid only; a tap plays Mexican Spanish examples (`sí`, `tú`, `mesa`, `casa`, `no`), and a two-line circle key under Monóftongos. The title row has no bar while it is on screen and docks as a capsule once it scrolls away. No diphthong ghosts. Quiet En español block above Por qué on `/sounds/[id]`. **Deviation from the Hermes prompt:** switch plus label instead of an unnamed toggle row; ghosts are monophthong-only; relation is the card border, not a dot on Info (Kyle, 2026-10-12). DESIGN.md records the pill-radius switch and the docked capsule. No schema. **BUILT (2026-10-12).** | `src/lib/sound-guide.test.ts` (47 notes, relation enum, buckets 8/19/20). `npx tsc --noEmit`. 375px: title and switch one row, default off, reload persists, sticky under header, legend not sticky, badges and ghosts when on, diphthong chart unchanged, info sheet links to the sound page. |
| 90. Iplo audio course (Day 1) | One continuous audio lesson on `/lesson/iplo-day-1`. Kind `audio_course` (not a session type). `stories.audio_script`. Pause is `pauseAt`, after the question is spoken. Typed answer, contraction-aware check, "No sé" counts wrong and shows the model. Feedback stays through the confirmation and at least 2.5s. First completion cannot drag past an unanswered question. A later round can. A skip does not move the grammar flag. Under 60% on a full round sets `present_simple`. 60% or above clears it. One `iplo_attempt` per device calendar day, fallback `America/Mexico_City`. Teacher and preview write nothing. Unpublished self-paced membership now denies students. Inicio meter stays /23 until 23 lessons exist. Day 1 does not say the course is finished. **Deviation:** Paper Light, not a dark screen. End copy is Spanish. Pause point is `pauseAt`, not prompt start. **BUILT (2026-10-15).** Merge danger: one-way CHECK on `stories.kind` and `user_topic_evidence.source_type`. | `src/lib/iplo.test.ts`. `npx tsc --noEmit`. Teacher opens `/lesson/iplo-day-1`. |
| 91. Question capture ("No sé cómo decir...") | Help-request ticket, not a translator. Migration `20261014_slice91_question_requests.sql`: `question_requests` with RLS (student insert/select own rows), nullable `story_id` / `course_session_id`, required `surface`. Student 44px accent `?` in the step-nav (`AskTeacherButton` + WordHelpSheet): center between pills mid-lesson, right slot on the last step so Listo stays in the middle. Quiet glass bar on presentation live, conversation, Traducción, and audio course (`surface=leccion`, story id, no session). Browsing: ghost `?` in the header next to Perfil, not in the tab bar, including `/course/[courseId]` (`surface=lecciones`). Hidden for teacher, preview, exam, writing, logged-out browsing, and logged-out free audio preview. Teacher session page: Preguntas (N) polls every 5s, Enseñada stamps `addressed_at`. Student page: Preguntas block, 10 newest. **Deviation:** `surface` column; quiet bar where live code has no student pill row; browsing ask is header (Instagram-plus does not fit a 3-label tab bar); last-step `?` on the right; unscoped browsing asks; 44px not ~40px; Iplo originally shipped without `?` (Slice 90 DESIGN), added 2026-11-01. **BUILT (2026-10-14, audio/course chrome 2026-11-01).** Merge danger: LOW. | `src/lib/question-requests.test.ts`. `npx tsc --noEmit`. Story at 375px: circle, sheet, row with `story_id`. Conversation: quiet bar, `course_session_id`. Teacher badge + Enseñada. Preview/exam/writing: no button. |
| 92. Iplo UX round 2 | Narration segments carry word timings. Spanish narration shows karaoke-style (`body-main`, `--text-muted`) and yields to the English sentence for the 8s hold. A prompt clears both. The input screen strips a leading Otra vez / Ahora di / Ahora dime. After Listo, Palabras de hoy lists up to 12 first-seen words from the expected answers. `audio_script.seedVersion` discards a saved tab when the seed changes. No migration. **BUILT (d826966, 2026-10-15).** Merge danger: low, no schema. | `src/lib/iplo.test.ts`. `npx tsc --noEmit`. Day 1 narration words exist. Input drops the lead. Done shows Palabras de hoy. A mismatched seedVersion starts over. |
| 94. Teacher polish pass 1 (shell + Este mes) | Refinement inside the Paper Light teacher spec, after an Impeccable critique (21/40). Este mes: today's class is a band inside its group card (countdown, Abrir la clase, Entrar a Zoom all day; after class, the missing-recording link). That group sorts first. Each card lists classes without content as links to the group page with `?clase=`. Clicking a card opens the right panel with the 8-class strip, Zoom, and Abrir grupo (still click-to-open). Panel: Escape, focus, close button at every width; closing clears the selection. Shared `TeacherPageHeader` and `teacher-ui` button classes; Nuevo mes is secondary when groups exist. Rail shows the email once. `ClassDayCard` (shared with student Inicio): Lucide Check instead of ✓, tabular figures only on the countdown numbers. Teacher dates stay English (Kyle). No migration. Later passes: group page, sesión, Ficha, Analíticas, Contenido. Spec: `docs/cursor-prompts/slice-94-teacher-polish.md`. **BUILT (2026-10-26).** Merge danger: low, two-way door, UI only. | `npx tsc --noEmit`, `npm test`. Impeccable detect clean on changed files. 1440 and 1180 checked: panel overlay, Escape, deep link opens Clase 8 on the group page. |
| 95. Teacher polish pass 2 (group page) | Critique 20/40. `/teacher/classes/[id]`: `TeacherPageHeader` (name, level · days and time · students, Nueva clase). Tema and Zoom are one quiet line (text + Editar / hyperlink + X). Today is the Slice 94 band (also on Grupos, replacing `ClassDayCard` there). 8-class strip rows: one status line (content, recording after class, Asistieron N de M), compact Copiar link, chevron; today's row highlighted; selection is URL-driven (`?clase=`). Quitar clase, Desbloquear, Cambiar tipo, notes and attendee names move into the right panel. Borrar mes is a muted link at the bottom. Tabs and sort chips: accent border + soft fill, not filled buttons. Roster cards are links (no buttons); Mover and Quitar de clase move to a Grupo section on the student page, which returns to the group page. Copy: "Sin actividad en la app." replaces "Todavía no entra a una clase." Deviation: Desbloquear and Cambiar tipo also moved into the panel (not in the critique decision). Row attendance counts only students still on the roster. No migration. Spec: `docs/cursor-prompts/slice-95-teacher-polish-group.md`. **BUILT (2026-10-26).** Merge danger: low, two-way door, UI only. |
| 96. Teacher polish pass 3 (Contenido catalog) | Critique 22/40. `/teacher/content` list only: TeacherPageHeader (no primary). Four secondary create links. Cursos autoguiados and Productos move to terracotta text links on the muted import line. Kind/level chips stay (`rounded-card`, accent border + soft fill). Count above the list ("51 lecciones" / "6 lecciones" when filtered). Rows: `label-sm` Tipo · Nivel, then title; hide "0 palabras". Editors, create forms, Cursos, Productos pages unchanged. Spec: `docs/cursor-prompts/slice-96-teacher-polish-contenido.md`. **BUILT (2026-10-26).** Merge danger: low, two-way door, UI only. |
| 97a. Evaluación: flow skeleton | Public `/evaluacion`, no login (ADR 017). Spec and every plan-review answer: `docs/PRD-slice-97-evaluacion.md` + `-decisions.md`. Opener (5 options, "No sé nada" redirects to the Superpack URL in `src/lib/evaluacion/config.ts`) routes to a track. Silent placement pass, bands on the exact fraction, confirmation pass in the settled track (max 3 structures, foundational-first, plus promoted-from misses), result (headline, miss map, Circle offer, email under the CTA, skippable), answer review below (wrong expanded, correct collapsed). Gentle page at the bottom, no raw score anywhere. Pure logic in `src/lib/evaluacion/engine.ts`. Tables in Section 4 (Evaluation bank). Classic WordPress-quiz skin scoped to `.evaluacion-classic` (Open Sans, #fafafa, navy, green), not Paper Light. Pixel `track()` and MailerLite are stubs; copy marked [copy]. v1 bank: 60 placement items (57 clean + 3 Kyle fillers) plus 60 draft confirmation items, all `draft` until Kyle's copy pass. Track sizes are 15 / 17 / 14 / 14 on purpose (EGP level, not an even 15; bands stay exact fractions; see the V1 TRACKS note in `docs/PRD-slice-97-evaluacion.md`). Retake: v1 has no rotation rows, so a seen placement item draws that structure's confirmation item, and the placement item repeats only after both were seen. The confirmation pass still skips a structure once that item was seen. **BUILT 2026-10-30 (524b796).** Build deviations: four routes, not six (`GET state`, `POST start`, `POST answer`, `POST email`): "next item", "finish", and "review" ride on the answer/state view, and the result payload (key + rule) only exists once the attempt is finished. Progress bar counts the current pass, not the whole quiz (adaptive length). Bank is cached 60s per server instance, so a Supabase approval goes live within a minute. If a promote/demote target track has no servable item, the attempt finishes at the current track (promote) or gentle at the target (demote) instead of erroring. Header and option card are PROPOSED in DESIGN.md, pending Kyle. Merge danger: two-way door, additive migration (five new tables, no existing table touched) plus a new seed script that owns content columns only. | `src/lib/evaluacion/*.test.ts`. `npx tsc --noEmit`. Click through `/evaluacion` at 375px: settle, promote, demote, gentle, retake. |
| 97b. Evaluación: minimal pairs | 14-pair bank (7 consonant + 7 vowel, Kyle's verbatim words). Per sitting 4 pairs × 3 items (2 consonant + 2 vowel), pairs already seen are excluded. 2+ wrong of 3 = confirmed listening gap, 1 wrong = candidate. Forced choice, no "No sé". Audio at `public/audio/minimal-pairs/{pair_id}/{word}.mp3`; a missing file fails soft to "audio pendiente". Per-pair report line routes to the pronunciation class. **BUILT 2026-10-30 (e4c8cc0).** Build deviations: the bank has 11 pairs (7 consonant + 4 vowel), not 14; that is every pair in Kyle's list, so vowel sampling repeats sooner on retakes. The bank is code (`src/lib/evaluacion/pairs.ts`), not a table; answers go to `eval_pair_answers` (Section 4). The pairs pass runs after every grammar outcome, gentle and top included, and the grammar verdict is frozen before it starts (`pending`). Audio streams through `GET /api/evaluacion/pair-audio?item=` so neither the URL nor the file name gives the word away; a 404 disables Escuchar and shows "Audio pendiente". Report rows show the observable count ("Te confundiste en 1 de 3.") so a one-miss candidate doesn't read like a confirmed gap. Audio button and listening rows are PROPOSED in DESIGN.md. Merge danger: two-way door, one additive table (`eval_pair_answers`, RLS on, service role only). | `src/lib/evaluacion/pairs.test.ts`, `view.test.ts`. API drive of settle, top, and gentle through 12 pair items. 375px: missing audio disables Escuchar, listening rows fit. |
| 97c. Evaluación teacher stats | Owner page `/teacher/evaluacion` in the teacher rail. Service-role read of existing `eval_*` rows (ADR 017). Funnel cards (started, finished, still open, completion rate; Superpack redirects excluded from the rate), placement A1–B2, outcome, opener, and miss lists for grammar items and listening pairs (5 answers minimum, worst first, cap 20). No emails, hashes, IPs, or attempt list. Not part of classroom Analíticas. No schema. **BUILT.** Merge danger: none, read-only. | `src/lib/evaluacion/stats.test.ts`. `npx tsc --noEmit`. |
| 98. Iplo course list | Student browsing page `/course/[courseId]` for a self-paced course. Lists only `course_lessons` that exist, in order: done links back, the first unfinished day links, later days are muted text. Teachers can open every day, including an unpublished course. Students need the course published and a grant. Inicio name links to the page. Meter counts ready lessons (`2/5`), not 23. **Continuar** still opens the next unfinished day. When those ready days are done and the planned 23 are not, the card says **Ver lecciones** and the page says "Las demás lecciones todavía no están en la app." **Completaste el curso.** only when the planned lessons exist and are completed. Audio lesson header is sticky lesson-mode chrome (**Curso**, **Progreso**, **Inicio**) plus a quiet glass `?` bar; no browsing tab bar on `/lesson`. Course list uses browsing chrome (tab bar, header `?` as `lecciones`). After Listo, one button: **Siguiente** if the next day is unlocked, otherwise **Volver al curso**. Day 23 end line unchanged. No schema. **BUILT (2026-11-01).** Merge danger: low, no schema. | `src/lib/library-access.test.ts`. `npx tsc --noEmit` (pre-existing evaluacion errors remain). Course list at 375px: current day filled, later day muted, pending line under five days. |
| 99. Check-answer error tags (November mining) | Vault sync 35 → 37. Two new `ERROR_TAG_SEEDS`: `narrative_tense_drift` (past clause then present inside one sentence; sibling of `past_simple_omission`, not a duplicate) and `subjunctive_interference` (want/need/hope: person + infinitive, not "that" + clause). `/api/check-answer` SYSTEM_PROMPT list + one example each. Re-seed with `scripts/seed-knowledge-tags.ts`. No UI, no migration. Vault tags 15/16 stay `participle_adjectives` / `preposition_partner`. Spec: `docs/cursor-prompts/new-error-tags-2026-11-november-mining.md`. **BUILT (2026-11-02).** Merge danger: low, catalog upsert only. | `npm test` (`knowledge-tags` count 37). `npx tsc --noEmit`. `error_tags` table shows 37 rows after seed. |
| 100. Gerunds and infinitives error-tag merge | Cursor prompt is `slice-97-verb-form-tag-merge.md` (PRD 97 is Evaluación). Merge `gerund_after_preposition` + `negative_infinitive` into `gerunds_and_infinitives` (display "Gerunds and infinitives"). Survivor is the `gerund_after_preposition` row (id kept). `negative_infinitive` UUID refs re-point, then that row is deleted. Name-keyed `learning_events` rewritten. `ERROR_TAG_SEEDS` 37 → 36. Check-answer SYSTEM_PROMPT one family gloss + three EXAMPLES (preposition, after-verb, bare infinitive). Grammar tags `infinitive_clauses` / `gerunds` untouched. Script: `scripts/merge-gerund-infinitive-tags.ts`. No UI. **BUILT (5003278, 2026-11-24).** Merge danger: one-way catalog merge; student tag history on the survivor id stays. | `npm test` (`knowledge-tags` count 36). `npx tsc --noEmit`. `grep` of old names in `src/` is empty. `error_tags` shows 36 rows; no leftover `negative_infinitive`. |
| 101. Flashcards prototype | Cursor prompt is `slice-98-flashcards-prototype.md` (PRD 98–100 were taken). One collection per student. New tables `flashcard_items` (origin `captured_word` / `deck` / `error_tag`; partial uniques: captured by surface + sentence, deck by slug + surface, error by tag + level + sentence; authenticated SELECT, service-role writes) and `flashcard_state` (same scheduling columns as `drill_item_state`; a row is collection membership; student own-row RLS, teacher read via `teacher_owns_student`). Migration `20261204_slice101_flashcards.sql`. **Capture:** word sheet ghost `+` (logged-in student, story-backed lesson, gloss has Spanish, sentence found) opens an in-sheet confirm with the sentence; server action `captureWordFlashcard` rebuilds the sentence from `body_text` (or `artist_bio` for bio words) with `spokenTokenLines`. Same word + same sentence is a no-op ("Ya está en tus tarjetas."); a different sentence is a second card. Expressions blank their whole span; a split phrasal verb with a noun object stores both orders with ` / `, a pronoun object only the grammatical order. One-time MicroExplanation `flashcard-plus`. **Review:** the intro sitting stays drill-only; repaso leads with up to 5 due flashcards, then the drills. After a save the plus leaves and the confirmation stays. (always typed cloze, never MCQ; captured cards show their Spanish in the blank). No classroom level: no mission, no drills, due captured cards only (Inicio Repaso invite included). Attempts go to `POST /api/flashcards/attempt` (drill engine `applyResult`, `answersMatch`; `learning_events` `flashcard_attempt` / `flashcard_item_graduated`). **Counts:** "Tarjetas dominadas: N · Aprendiendo: M" (graduated drills + graduated flashcards; learning flashcards only). Both zero: day-one invitation. Graduation feedback "Ya la dominas." Logged-out card "Entra para ver tus tarjetas." **Auto-add:** `/api/check-answer` after `normalizeErrorTags` adds that tag's cards at the student's level (pre-int / int only), fail-soft, no `user_topic_evidence`. **Seed:** `scripts/seed-flashcards.ts` loaded 17 error cards (make_vs_do 12, age_expression 5; the choose-the-English line has no blank) and 612 `mcw-beginner` deck rows with Spanish empty, not served. Deviations from the prompt: no new `DrillTagType`, no `drill_items` CHECK edit, no new evidence source type; review cap 5 flashcards per sitting; null level reviews captured cards instead of "no cards". **BUILT (2026-12-05, commit 16b2b8a).** Follow-ups before commit: the Drill Lab cloze blank is the input itself (no field under the sentence, left caret, Comprobar/Siguiente centered, Enter then Enter); a split expression stores `content.object` and shows "Incluye: {object}" under the sentence; repaso leads with flashcards; the word-sheet plus leaves after a save; ActionButton press scales to 0.97; drill cards and feedback fade in at 150ms. Merge danger: two-way door. Two new tables, empty of student data at birth; no existing column or constraint changed; the only shared-path edits are the drill attempt result (adds `learningCount`) and the count line copy. | `npm test` (743 pass). `npx tsc --noEmit`. New `flashcard-capture`, `flashcards`, `flashcard-seed` tests; `student-drills` null level + repaso cap; `drill-attempt` counts. Production: both tables RLS on, 17 + 612 items, 0 state rows. |
| 102. Presentation multiple choice and true/false | Cursor prompt `slice-102-presentation-mc-truefalse.md`. PRD 102 was free. Questions inside `presentation_prompts.segments` stay `{ id, question, answer }` when open. Optional `type: "mc"` needs 2 to 6 `options` and `correct_option`. Optional `type: "tf"` stores `True` or `False`. Parser derives a missing MC answer from the correct option, drops a malformed MC row, and normalizes TF case. Old rows re-save without the new keys. Preguntas shows the choices and does not accept taps (live class still answers on Respuestas). Respuestas: `A)` options or True / False. A part whose questions are all multiple choice or true/false skips Preguntas. Teacher Listo reveals the catalog choice: moss border plus "Respuesta correcta", clay border on a wrong tap. No score. Teacher editor keeps the fields (tipo, options, verdict). Seed `history-of-christmas`. Deviation: MC distractors other than question 1 were not in the prompt, so they are AI-drafted and need a pass in Contenido. Warmup was not in the appendix, so it is null. Merge danger: low, one-way only if a save stripped the new fields. **BUILT (2026-12-08).** | `src/lib/presentation.test.ts`. `npx tsc --noEmit`. |
| 103. Vocabulario de la clase | Cursor prompt stays `slice-102-vocabulario-de-la-clase.md` (PRD 102 is presentation MC / true-false). Migration `20261208_slice103_class_vocab.sql`: `flashcard_items.origin` adds `class_vocab`, nullable `course_session_id`, shape check, partial unique `(course_session_id, surface_key, sentence_key)`. Service-role writes, same as capture. A student save copies the row into `captured_word`. Quitar sets `active=false` and a re-import leaves it inactive. Practice deck still skips `class_vocab`. Translation cards (`content.format = "translation"`) play in the existing lab and grade ` / ` alternatives. Teacher plus on story, dialogue, Movie Talk, and song tooltips. Traducción: Vocabulario beside Nota, English selection then Spanish, no typing. Step on story, dialogue, music, Movie Talk, Traducción, presentation, and exam. Students only after class and only with a card. Teachers see the list during class, including empty, so Importar JSON and **Añadir al vocabulario de la clase** have a home. That step is not saved as the class step. Presentation convert: one cloze per vocab row whose example contains the word. Exam convert: Task 1 blanks and Task 3 sentences. Task 2 and the exam word list stay out. Writing and conversation stay out of Slice 103; Slice 105 adds the step there. Vista de estudiante hides the step. **103b (2026-12-09):** checkboxes select, then **Agregar a mis tarjetas**. An empty import sentence comes from the lesson. `content_source` is text (`lesson` | `conversation` | null), not jsonb. Omitted source stamps lesson on insert and does not overwrite a stored flag. Inflection-only rows are skipped and logged. Teachers see De la clase or De la conversación. Students do not. Migration `20261209_slice103b_class_vocab_source.sql`. **Plan review:** both the script and the paste box. Merge danger: two-way door, additive. **BUILT (2026-12-09).** | `src/lib/class-vocab.test.ts`. `npx tsc --noEmit`. After the migration: teacher plus on a story word, student step hidden during class and visible after, exam convert counts skips. |
| 104. Invite placement + Thrivecart auto-add | Spec `docs/slice-invite-placement-thrivecart.md`. Invite requires level and cohort. Cohort values stay `main` / `extra` (ADR 018), not early/late. `setClassroomProfile` writes `classroom_level` and `classroom_cohort`, then `enrollStudentInUnarchivedLevel`. Insert errors throw. Zero live courses is a teacher-facing error, not ok. `wasRemovedFromClassroom` unchanged. Active classroom student with null level: Inicio, Lecciones, and class links show waiting copy. Class link does not seed a level. Level set and no group: "No encontré tu grupo". Estudiantes badge **Sin colocar**. Thrivecart route `POST/HEAD /api/webhooks/thrivecart`. Secret is the body field `thrivecart_secret` (no HMAC header). Env: `THRIVECART_WEBHOOK_SECRET`, `THRIVECART_PRODUCT_INTERMEDIATE`, `THRIVECART_PRODUCT_PRE_INTERMEDIATE` (comma lists). Events `order.success` and `order.subscription_payment`. New user gets the login code. Cohort `main` only when null. Level seeded only when empty, then `enrollInClassroomHome`. Replay uses the enrollment unique key. Stripe webhook untouched. Merge danger: one-way for a bad product map (a PayPal payer could land in the wrong level); two-way for the invite form. **BUILT (2026-12-09).** | `src/lib/classroom-access.test.ts`, `src/lib/thrivecart.test.ts`. `npx tsc --noEmit`. `npm test`. |
| 105. Class-vocab teacher view, writing, conversation | Spec `docs/cursor-prompts/fix-7-class-vocab-teacher-view-and-writing-step.md`. Teachers on `story` and `dialogue` session links get `sessionId` and classroom `readerMode` (`classroom-live` / `classroom-review`), so Vocabulario de la clase and Terminar clase can appear. `audio_course` stays out. Writing loads `class_vocab` for `access.session.id` and appends the exam-style last step; teacher pacing does not save `class_vocab` as `lesson_step_current`; no convert button. Conversation gets its own second step when the vocab step is visible; live students keep the single page; teacher can open Vocabulario without stopping rounds; student `?` uses step-nav placement when step nav is showing. Teacher empty list stays so Importar JSON has a home. Exam Task 1 / Task 3 picker is a later slice. **Plan review (2026-12-28):** story/dialogue only; conversation as a step, not a block under the questions; keep convert on presentation and exam. Merge danger: two-way door, UI only. **BUILT (1bd837a, 2026-12-28).** | `src/lib/class-vocab.test.ts` (`stepsWithClassVocab`). `npx tsc --noEmit`. Teacher session link on a finished story shows the step; `/writing?session=` after class shows cards; conversation teacher step does not stop rounds. |

---

### Classroom vs. Consumer Activity Flow Summary

**Classroom student (during class, teaching mode):**
1. Story (read, tap words, play audio with karaoke)
2. Comprehension questions (type answers, NO reveal)
3. Personal questions (oral discussion, "Discutir en clase" — display only)
4. Choral practice: done live on Zoom with Kyle, NOT in the app
5. YouTube lessons (Traducción, music, Movie Talk with a clip): teacher plays; students tap the picture once ("Toca el video para oír") then follow. Students cannot pause or scrub.

**Classroom student (after class, review mode — teacher taps Terminar clase, or four hours after the scheduled end):**
1. Everything from above
2. Comprehension reveal unlocked
3. Personal questions text input + AI feedback available
4. Dictation available (optional self-study)
5. Choral practice available (optional self-study)
6. YouTube: normal play/pause/scrub on the same lesson URL. Same player, no teacher lock.

**Consumer student (always):**
1. Story (read, tap words, audio with karaoke)
2. Comprehension questions (type + self-check with reveal)
3. Personal questions (text input + AI feedback, 3 attempts)
4. Dictation (listen + type, see where ear fails)
5. Choral practice (10x repeat, 5 rounds, completion tracking)
6. Pronunciation explanation + sound videos (Bunny Stream popups)

**Writing session (separate session type, `session_type = "writing"`):**
1. Student clicks session link → writing page with steps: Preguntas → Ejemplo (hidden if empty) → Escribir → Revisión. Live class is teacher-paced (`lesson_step_current` + lock). Students may walk back. Kyle opens the lesson with **Abrir la escritura** on the session page.
2. Teacher clicks "Iniciar" on the session page → timer starts on all connected students (Supabase Realtime) and phones snap to Escribir.
3. Student writes on Escribir. Both levels lock at zero. Pre-intermediate auto-submits. Intermediate can still tap Entregar if leftover text exists. Students may peek back at Preguntas/Ejemplo without stopping the clock.
4. Student clicks "Entregar" (or auto-submit at zero for pre-intermediate). Word count and WPM (pre-intermediate only) saved.
5. Teacher reviews all submissions in dashboard, corrects with inline diff (red strikethrough deletions, green additions, blue good-vocab highlights, inline notes). No rubric score, no revision attempt.
6. Revisión shows the submitted text, then the color correction underneath when Kyle has saved it. After class, empty students can tap Empezar for a personal makeup sprint. That personal clock stays running after the first letter.

**Exam session (separate session type, `session_type = "exam"`):**
1. Teacher creates GroupExamPrompt and assigns it to the session.
2. Students open the exam link (that marks attendance). Zoom discussion groups stay in Zoom. The app does not assign groups.
3. Teacher taps Iniciar. Shared countdown to review time starts on student phones via Realtime (default: session_end minus 20 minutes). Inputs unlock. Each student autosaves their own row.
4. Task 1 (both levels): Fill in the translation. Music-style underlines, Spanish visible in the empty blank. Task 2 intermediate: Order (letters label scrambled sentences, numbers go in the blank). Task 2 pre-intermediate: Correct. Task 3: Translate. Header dots Parte 1-3 + Puntaje; bottom Atrás/Siguiente. Work period stays unlocked.
5. Timer hits 0: pens down. Teacher types accepted answers on a blank exam, Añadir otra for variants, checks items one by one. Student phones mark that item green or red. Last check or Mostrar puntaje opens Puntaje (correct/total and percent).
6. After Terminar clase: attendees see all keys (teacher list, catalog fallback) and the score. Absentees get a 45-minute makeup, Entregar per task, then keys for that task.

**Video summary session (separate session type, `session_type = "video_summary"`):**
1. Teacher creates a Story row with `kind = "video_summary"`: YouTube URL, English summary (`body_text`), edited Spanish translation (`spanish_summary`), paragraph splits stored in `VideoSummaryParagraph` rows. Assigns to session.
2. Students click session link → video summary page. Before class starts they can watch the video only (normal YouTube controls). Steps 2 and 3 stay closed. During teaching mode, only the teacher has YouTube controls. Students tap the picture once ("Toca el video para oír") then follow. Teacher starts the 5-minute free writing timer from the session page. Entregar stays disabled until the timer hits zero. Texts saved to `VideoSummaryFreeWrite` for teacher review.
3. When the writing timer hits zero, students can open step 3 themselves. No teacher "Continuar" click. Bilingual display: Spanish in Lora (`story-body`), English in Roboto Flex (`story-english`). Teacher types English live (students see it appear via Supabase Realtime). Students do NOT type in translation fields. If a paragraph has no English yet, students see blank space, not a waiting pulse. Listo is teacher-only and stays available while teaching mode is on, including after the scheduled 90 minutes until Terminar clase.
4. Teacher can select any word or phrase in the Spanish or English text during live class → quick note popup (text + type: vocabulary/grammar/pronunciation/cultural). Note saved to `VideoSummaryTeachingNote` for that class session only (not reused on later sessions of the same lesson), with `text_side` so a Spanish highlight cannot attach to English. Teacher can delete a note from the lightbox. Highlighted text gets a visual marker (yellow background) visible to all.
5. Teacher reference panel (collapsible): the original English summary (`body_text`) for quick reference during the translation activity. Students do not see this during class.
6. After Terminar clase (review mode): students see the live class translation with notes, plus a collapsible "Ver inglés original". Free writing text not shown to other students. Teacher sees all free writing submissions in dashboard for group exam diagnostic. Teacher taps Terminar clase on the last lesson step (Traducción, or the last visible step on other lesson types).

**Presentation session (separate session type, `session_type = "presentation"`):**
1. Teacher creates a PresentationPrompt (title, optional warm-up question, 2-3 segments: each with YouTube URL, vocabulary list 8-20 items English=Spanish with optional example sentences, comprehension questions 3-5 with answers) and assigns to session. CourseSession created with `session_type = "presentation"`, `presentation_prompt_id` set.
2. Students click session link → presentation page. Optional warm-up question displayed first. Then step-based flow per segment:
   - Vocabulary cards: English word + Spanish translation. Example sentences shown for difficult/context-dependent words. This is the pre-teaching phase (5-10 min per segment in live class). Teacher can add or remove catalog vocab on the live page (A-Z). Full presentation editor is Slice 55 / 56b.
   - Comprehension questions displayed (students see the questions before the video, so they know what to listen for).
   - YouTube embed. Classroom mode: teacher controls playback (`video_playing`/`video_seconds`/`video_rate` on session, synced via Realtime). Students tap the picture once ("Toca el video para oír") then follow. One pass only.
   - After the video: teacher types each answer and taps Listo (Check). That text is synced to student phones. Students have no input during live class. After class (review): student text areas + "Ver respuesta" self-check against the catalog answer.
3. Repeat for each segment. Segments flow sequentially (segment 1 vocab → questions → video → answers → segment 2 vocab → ...).
4. After Terminar clase (review mode): students revisit link → normal YouTube controls (play/pause/scrub), type their own answers, self-check with "Ver respuesta". Answers saved to PresentationResponse for teacher review in dashboard.
5. Consumer mode (future): same page, normal YouTube controls, self-check always available. Optional AI feedback on written answers for premium AI tier.

---

## 8. UI/UX Design Principles

> **DESIGN.md is the source of truth for all visual decisions.** Read `DESIGN.md` at the project root before building or modifying any UI. The PRD describes WHAT to build. DESIGN.md describes HOW it looks and how it is structured on screen. When the two disagree on visual specifics, DESIGN.md wins.

### Design System

- **Theme: Paper Light.** Warm off-white (#faf6f0) background, earthy terracotta + moss palette, Lora (serif) + Roboto Flex (sans-serif) fonts. Not dark mode. Not pure white. Not Spotify-dark or Netflix-grid.
- **One layout, not two.** The app is a mobile app that breathes on desktop. Single centered column (max-width 672px) on all screen sizes. No sidebars, no multi-column dashboards, no split views. See DESIGN.md "Desktop Adaptations" section.
- **Navigation: two modes.** Browsing mode (bottom tab bar: Inicio, Lecciones, Herramientas) and Lesson mode (header with back button + lesson-specific subheader, no tab bar). See DESIGN.md "Navigation Architecture" section.
- **Step-based lesson flow.** Stories show one activity at a time (El cuento, Comprension, Personal, Dictado, Coral, Pronunciacion) with progress dots at the top and pill-shaped nav arrows at the bottom. Not a single-scroll wall of text.
- **Tokenized.** Colors, typography, border radius, and spacing all use predefined tokens in globals.css. Never hardcode hex values or arbitrary sizes. See DESIGN.md for the full token system.

### General

- **Mobile-first.** Most LatAm users are phone-first. Every feature must work on a phone screen (375px minimum).
- **Minimal friction.** The free story requires zero clicks before reading. No signup wall, no splash screen, no "choose your level." Just the story.
- **Reading is primary.** SRS, TPRS, and other features are accessed from separate pages or from a clear post-story transition. They never interrupt the reading flow.
- **Kyle's voice in the UI.** Error messages, tips, and feedback use Kyle's tone: direct, warm, no jargon. "You said X, but it should be Y. Here's why." Not "Incorrect answer. Please review the material."

### Classroom-specific patterns

- **Session link = virtual handout.** Kyle pastes a link in Zoom chat. Student clicks. If logged in: straight to story. If not: magic link, then story. The link token auto-enrolls and tracks attendance. No codes, no manual enrollment.
- **Reveal gating.** During class: comprehension questions show text input but no reveal button. After Terminar clase (or the four-hour cap) or manual unlock: reveal becomes available. Teacher controls when students can self-check.
- **Context-aware activity rendering.** Same reader component, different active features based on context (classroom during class / classroom review / consumer). Personal questions show "Discutir en clase" in class mode, text input in review/consumer mode. Dictation and choral practice don't render during live class. Both are available in classroom review and for consumers. The step flow respects this: classroom-live shows 3 steps (Story, Comprension, Personal), review and open modes show all 6.
- **Sticky audio player.** While audio is playing, a sticky bottom bar persists on scroll (Spotify pattern). Play/pause, scrubbable progress bar, skip 10s buttons, 0.75x slow speed toggle, current time. Hides when paused or ended. Only appears in Lesson mode (tab bar is hidden, so no conflict). See DESIGN.md "Audio Player Layout Rules" for full spec.

### Interactive reader (the core experience)

- Story text renders as readable prose (Lora, 18px, line-height 32px). Each word is an invisible span — no underlines, no buttons, no visual clutter by default.
- On hover (desktop) or tap (mobile): a lightweight tooltip appears with:
  - Spanish translation
  - Phonetic transcription (IPA)
  - Small audio icon to hear pronunciation
  - Small star/bookmark icon to save to SRS deck (Phase 4)
- Multi-word expressions: tapping any word in the expression highlights the whole expression and shows one tooltip for the group
- Previously translated/seen words get a subtle visual marker (light underline or dot) so the student knows what they've already interacted with
- Full story audio: play button at top. When playing, current word is highlighted (karaoke-style). User can pause and resume. Seek bar is scrubbable. 0.75x speed available.

### Story lesson page (step-based flow)

The story page uses a step-by-step flow (Layout A from DESIGN.md). One activity visible at a time, with progress dots at the top and pill-shaped nav arrows at the bottom.

**Steps (classroom-review and open mode):**
1. El cuento (story text + audio player + karaoke)
2. Comprension (comprehension questions, type + reveal)
3. Personal (personal questions, text input + AI feedback)
4. Dictado (dictation: listen + type + see comparison)
5. Coral (choral practice: 10x repeat, 5 rounds)
6. Pronunciacion (voice recording + Azure assessment)

**Steps (classroom-live mode):**
1. El cuento
2. Comprension (no reveal during class)
3. Personal ("Discutir en clase" label, no text input)
Steps 4-6 hidden. Progress dots show 3 instead of 6.

**"Ver el texto" bottom sheet:** On all practice steps (2-6), a "Ver el texto" button opens a bottom sheet showing the story text. Learner can reference the story without leaving the questions. See DESIGN.md "Bottom Sheet" spec.

### Library page (paid users)

- Stories (and other content types) organized by course and level
- Each card: title, level badge, word count, progress indicator (not-started/in-progress/completed)
- Free story marked as "Free"
- Search and filter by level, topic (Phase 4)
- Accessed via the Lecciones tab (browsing mode), not a separate page

---

## 9. Demand Validation Plan

### What we're testing

Whether the interactive reading experience (not a landing page, not a promise) generates interest and willingness to pay in the Latin American market. We are also testing whether the reader produces a second kind of value: a learner can make an honest listening attempt, understand one specific place they got lost, repair it, and want to try another story. This is a product-behavior hypothesis, not an assumption.

### How

1. Build Phase 1 (slices 1-10) — one free story, deployed, no signup
2. Create 3-5 short demo videos (15-30 seconds) showing the screen interaction:
   - A finger tapping a word, translation appearing
   - The audio playing, phonetic showing
   - A culturally interesting story being read
3. Post on Instagram Reels, YouTube Shorts, Facebook groups, WhatsApp
4. Add a link from 1-2 existing blog articles on profekyle.com: "Prueba una historia interactiva gratis aquí"
5. Track analytics for 3-4 weeks

### Signals and decisions

| Signal | What it means | Action |
|---|---|---|
| People click but bounce in <5 sec | Experience doesn't deliver | Fix the product (reader, story choice, load speed) |
| People stay, read, but don't share | Good but not remarkable | Improve story selection, interactivity, or shareability |
| People share it | Demand validated | Build Phase 2 |
| People ask "where's the rest?" | Strong signal | Build Phase 2 immediately |
| People share AND ask for more | Product-market fit | Build Phase 2 with urgency |
| Learners attempt the dictation but do not finish | The first attempt is interesting, but the comparison or explanation is unclear or too hard | Simplify the clip or explanation before adding more content |
| Learners complete the dictation and start another story | The listening loop creates genuine product pull | Build the paid story path and repeat the pattern |
| Learners submit but do not revise personal answers | Feedback is generic, too long, or not actionable | Reduce to one priority and ask for a smaller revision |
| Learners say "now I understand why I missed it" | The product has delivered the intended listening value | Continue validating the pattern across more stories |
| Learners return for the reverse translation step (24-48h later) | The delayed recall mechanism is creating genuine engagement | Expand to more sentences per story |
| Fresh-eyes users tap multiple words | The interactive tooltip is landing as a "wow" moment | This is the core hook. Build Phase 2 |

### The hooks (marketing angle for demo videos)

1. **The Anti-Promise:** "No te voy a prometer que vas a aprender inglés en 30 días. Toca la palabra. Escúchala. Si te gusta, hay más."
2. **The "I Wish I Had This":** "Cuando estaba aprendiendo español, habría matado por algo así."
3. **The Cultural Bridge Demo:** "Una historia sobre un canadiense perdido en Medellín. Toca cualquier palabra para traducirla."

### Timeline

| Week | Activity |
|---|---|
| 1 | Build the one-story prototype (slices 1-10) |
| 2 | Create demo videos, start posting |
| 3-4 | Post consistently, engage with comments, share free link |
| 4 | Read the data. Go/no-go decision. |

---

## 10. Kyle's Rules (for AI coding agents)

> These rules are injected into every AI coding session to maintain consistency.

1. **No em dashes (—) in UI text.** Use colons, periods, or commas. Em dashes are an AI telltale. The only em dashes in the app are in story content (`—The End—`) which is Kyle's existing format.
2. **Phonetic transcriptions use IPA everywhere.** The app uses IPA for all phonetic displays: tooltips, dictation, choral practice, pronunciation explanations. Kyle's custom symbols (ö, ü, ä, ör, ë, etc.) are deprecated in the app. IPA is universally recognized, transfers to dictionaries and other courses, and Kyle's pronunciation videos already teach IPA. One system, not two. The custom symbols remain in source story files and Kyle's teaching materials.
3. **UI copy is in Spanish for navigation/CTA, English for learning content.** "Quita de la cubierta" not "Remove from deck." The audience is Spanish-speaking.
4. **Mobile-first always.** If a feature doesn't work on a 375px wide screen, it doesn't ship.
5. **Never break a working slice.** When adding a new feature, do not modify code from previous working slices unless absolutely necessary. If you must, explain why.
6. **Commit after every working slice.** Git commit with the slice name and what works.
7. **Follow the data structure.** Do not create new tables or fields without updating this PRD first.
8. **Kyle's voice in all generated text.** Direct, warm, self-deprecating, no jargon, no corporate language. If the AI generates user-facing text (error messages, feedback, tips), it must sound like Kyle wrote it.
9. **Reading is primary.** No feature may interrupt or overlay the reading experience. SRS, TPRS, and other tools live on separate pages.
10. **Contractions everywhere in English content.** The app teaches spoken English. Even UI text in English uses contractions.
11. **Feedback must be small and actionable.** AI feedback identifies no more than two priorities at once, explains them in Kyle's Spanish voice, and offers a next attempt. Never show a giant correction block.
12. **No AI overclaiming.** The app must never claim an official test score, a CEFR level, a diagnosis, or objective pronunciation perfection. Azure and LLM output is practice guidance.
13. **Do not infer what the learner "thought."** Store observable behavior, such as a missing chunk or transcript reveal. If the reason matters, ask the learner in simple language.
14. **Keep the reader calm.** Dictation, reverse translation, and pronunciation practice begin after the story or from an explicit learner choice. They never pop up while somebody is reading.
15. **Group exam: level-differentiated Task 2.** Intermediate = paragraph restructuring (scrambled 6-9 sentence paragraph, letters label the questions, numbers go in the blank). Pre-intermediate = sentence correction (7 incorrect + 3 correct sentences, identify and fix errors). The `task2_type` field on GroupExamPrompt auto-selects based on level but can be teacher-overridden. Task 1 (fill-in-the-translation) and Task 3 (translation with conditionals 9-10) are the same for both levels.
16. **Group exam: individual answers.** Zoom breakouts stay in Zoom. The teacher class page does not split students into app groups. Every student writes their own exam. Live check is the teacher typing accepted answers and tapping check per item. Score is practice math (correct/total), not a CEFR or official grade.
17. **Teacher-paced steps in live classroom mode.** When a lesson has steps, students are locked to the teacher's current step during live class (`lesson_step_current` + `lesson_step_locked` on CourseSession, synced via Realtime; the presentation class's `presentation_step` is the precedent). The class-moving controls are the bottom step pills, same pattern as presentation. Progress dots are local peek for the teacher. Students cannot navigate ahead of the teacher; back-viewing unlocked steps is allowed. Review mode and consumer mode are free-navigate. New step-based lesson types MUST implement this, not just render steps. (Kyle, 2026-09-08, after noticing teacher/student view desync during live classes; 2026-09-09, music header bar dropped in favor of the presentation bottom-pill pattern.)
18. **Hover-to-reveal is banned app-wide; flags + notes are the vocabulary surface.** Word information is tap-to-reveal only, mobile and desktop — no hover-triggered tooltips anywhere. Teacher word flags (ADR 009) carry an optional note (Slice 64): students tap a noted word and a centered lightbox shows the explanation. The note capability serves all text-centric kinds (story, dialogue, movie talk). No separate vocabulary slide/step in Movie Talk — the in-dialogue flags + notes ARE the vocabulary surface; Kyle teaches vocabulary in context. (Kyle, 2026-09-08.)

---

## 11. Cost Summary

### Development (one-time)

| Item | Cost |
|---|---|
| AI coding agent (Cursor or Claude Code) | $20/month during build. Cancel after. |
| Domain (if new subdomain needed) | $0 (subdomain of profekyle.com, free) |
| Kyle's time | The real cost. But this is the work. |

### Runtime (monthly, after launch)

| Item | Cost at launch | Cost at scale (500 users) |
|---|---|---|
| Vercel hosting | $0 (free tier) | $20/month |
| Supabase | $0 (free tier) | $25/month |
| Audio hosting | $0 (static files) | $0-5/month |
| Domain | $1/month (amortized) | $1/month |
| AI Coach API costs (Phase 3 only) | N/A | ~$240/month (500 active users) |
| **Total at launch** | **~$1/month** | **~$291/month (with AI Coach)** |

### Per-sale economics ($47 one-time)

| | Amount |
|---|---|
| Price | $47.00 |
| Stripe fee (2.9% + 30¢) | -$1.66 |
| Net per sale | $45.34 |
| Runtime cost per user | ~$0 (static content) |
| **Margin** | **~$45.34 per sale** |

### Per-subscription economics ($7/month AI Coach)

| | Amount |
|---|---|
| Price | $7.00/month |
| Stripe fee | -$0.50 |
| API cost per active user/month | -$0.48 (average) to -$5.00 (power user) |
| **Margin** | **$1.52-$6.02/month per subscriber** |

---

## 12. Risks and Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Browser microphone access unreliable on older Android phones | Medium | Test on real devices early. Fallback to simpler recording method if needed. Native app for pronunciation only as last resort. |
| LLM phonetic transcriptions have errors | High (expected) | Kyle reviews 3-5 stories. Prompt refined iteratively. Correction tool built for Kyle to fix individual words. |
| Multi-word expression detection misses expressions | Medium | Kyle reviews. Easy to add missed expressions via admin tool. |
| Demand test shows no interest | Low (product is genuinely different) | The free story costs one week to build. If it fails, the loss is minimal. Iterate on story choice or marketing angle. |
| Codebase becomes spaghetti | Medium (this is Kyle's stated concern) | Follow the vertical slice discipline. PRD is the north star. Git commits after every slice. One feature at a time. |
| WordPress site disruption | Very low | WordPress is not touched. App is a separate subdomain. Zero migration. |
| Stripe not available in some LatAm countries | Low | Stripe works in Mexico, Brazil, Colombia, Peru, Chile, Argentina. Covers the primary markets. |
| AI feedback feels generic or overwhelming | Medium | Limit feedback to one or two priorities, show a concrete example, ask for a revision, and measure revision rate in the demand test. |
| Pronunciation score is treated as an objective verdict | Medium | Present practice guidance first. Use Kyle's explanations, reference audio, sound videos, and a next attempt. Avoid language such as "your level" or "your score proves." |
| Dictation disrupts the calm reader experience | Medium | Place it after the story, make it optional, and test one short Práctica Coral sentence only in the free story. |
| Reverse translation 24-48h delay requires return visit | Medium | The delay is the pedagogical mechanism (desirable difficulty). If return rates are low, test shorter delays or notify the learner. |
| More data fields delay the free-story launch | Medium | Add the schema now but annotate and instrument only one story. Do not build the teacher extension in Phase 1. |
| Learners resist dictation as "boring school exercise" | Medium | Reframe with micro-explanations. Market as a "listening X-ray," not a spelling test. Latin American cultural familiarity with dictation reduces friction. |

---

## 13. Resolved Questions

- [x] **Which pre-intermediate story for the free MVP?** → The Soccer Jersey. Recent story, connects with Latin Americans (both men and women), culturally rich (immigrant family, Real Madrid vs Barcelona, mother's English struggle).
- [x] **Exact subdomain:** → `learn.profekyle.com` (corrected: domain is profekyle.com, not profitkyle.com).
- [x] **Does Kyle still have the Azure pronunciation assessment code?** → YES. Located at `/Users/kylote/Desktop/webdev/PronunciationPro2/`. This is a production-grade pipeline, not a prototype. See Section 15 for full inventory.
- [x] **Should the free story include the Extreme Pronunciation block?** → Originally yes, then removed post-Slice 9. Will return reimagined in Phase 2.5: dictation → IPA explanation → sound video popups. No text wall. See Guiding Principle #15 (IPA everywhere).
- [x] **How many intermediate stories?** → ~38 in PDF format, 60+ total (many not yet in PDF). Most not yet in the vault as markdown files.
- [x] **Phonetic transcription system: Kyle's custom symbols or IPA?** → IPA everywhere (resolved 2026-08-21). Kyle decided to use IPA in the interactive reader because his pronunciation videos already teach IPA, and IPA transfers to dictionaries and other courses. Kyle's custom symbols (ö, ü, ä, etc.) are deprecated in the app but remain in source story files and teaching materials. One system for the student, not two.
- [x] **Teacher-first or consumer-first build strategy?** → Teacher-first (resolved 2026-08-21). Phase 2 is the full teacher dashboard, built for Kyle's real Confident Speaker Circle / Sistema de 8 classes. Consumer paid tier moved to Phase 5. Real student data drives product refinement before consumer demand testing.
- [x] **Classroom vs. consumer: same product or different?** → Same reader, different overlay (resolved 2026-08-21). The story reader and activity components are identical. Context determines which features are active: classroom mode (no reveal, oral personal questions, no dictation/choral) vs. review mode (everything unlocked) vs. consumer (everything always). See Guiding Principle #16.
- [x] **Student authentication method?** → Magic link (resolved 2026-08-21). Student enters email, receives magic link, clicks, they're in. No password to remember. Lower friction. Adequate security for the current data sensitivity level.
- [x] **Student account creation flow?** → Auto-create via Stripe webhook (resolved 2026-08-21, verified ThriveCart 2026-08-24). ThriveCart checkout creates a Stripe Customer + Subscription. Webhook auto-creates a Supabase Auth user from the payment email. Teacher invite remains for nicknames and exceptions. Subscription lifecycle (cancellation, pause, renewal) managed via Stripe webhooks.
- [x] **Subscription model?** → Monthly subscription, auto-renews (resolved 2026-08-21). Each month = 8 classes. Students can cancel/pause anytime via ThriveCart or Kyle cancels in Stripe. Students who cancel keep access to materials from their paid subscription period but lose access to new materials.
- [x] **Attendance tracking?** → Automatic via session link click during the 90-min window (resolved 2026-08-21), plus teacher manual override after class and on Zoom-only classes (Slice 59, 2026-09-07). After the window, opening the lesson does not mark attendance. Unchecking during a live app class is not a workflow; a refresh still auto-marks if they opened the lesson in the window.
- [x] **Reveal answer gating in classroom?** → Teacher ends class with Terminar clase (resolved 2026-09-07, updated from 90-min auto-unlock). Session still has a scheduled 90-min window. Teaching mode continues if class runs long, until the teacher taps Terminar clase on the last lesson step (or four hours after the scheduled end). During class: no reveal. After class ends: auto-unlock. Teacher still has manual "Desbloquear ahora" for early unlock.
- [x] **Due dates for assignments?** → No (resolved 2026-08-21). Kyle's methodology: students pay to learn IN class, not outside. Homework = go watch Netflix, read a book, talk to a native speaker. No due dates needed. (Due dates may be added for other teachers if the product is sold as a teacher tool in the future.)
- [x] **Choral practice in the app?** → Consumer/free-story always, plus classroom review after the 90-min window (updated 2026-08-26). Classroom students still do choral practice live with Kyle on Zoom during class; the in-app component is hidden in classroom-live. After class it is optional self-study, same as dictation.
- [x] **Personal questions in classroom?** → Oral discussion, not written (resolved 2026-08-21). During class: personal questions show "Discutir en clase" label, no text input. In review mode: text input + AI feedback becomes available for written practice.
- [x] **Dictation in classroom?** → Consumer only (resolved 2026-08-21). Dictation is for self-learning students. Does not render in classroom mode. Available in review mode (optional self-study) and for consumers.
- [x] **AI Coach dashboard — what is it?** → Student-facing progress summary (resolved 2026-08-21). Moved to Phase 4 alongside knowledge graph + smart routing. The "next recommended story" part IS smart routing, so it belongs together. Phase 3 is just voice recording + pronunciation assessment, no dashboard.
- [x] **TPRS circling questions — when?** → Phase 5, beginner only (resolved 2026-08-21). TPRS circling (yes/no, either/or, WH questions with model answers) is a beginner-level activity. Not needed for pre-intermediate or intermediate stories.
- [x] **UI design inspiration?** → Paper Light theme (resolved 2026-08-28). The app uses a warm off-white (#faf6f0) background with an earthy terracotta + moss palette, Lora + Roboto Flex fonts, and a single-column mobile layout that breathes on desktop. Not Spotify-dark, not Netflix-grid. See DESIGN.md at the project root for the complete design system.
- [x] **Sistema de 8 class overview?** → Wiki page created (resolved 2026-08-21): `Language-Wiki/concepts/sistema-de-8-overview.md`. Documents all 8 intermediate classes. Pre-intermediate structure documented per-class as methodology pages are created.
- [x] **Group exam methodology?** → Wiki page created (resolved 2026-08-25): `Language-Wiki/concepts/group-exam-methodology.md`. Documents Class 8 at both levels (Task 1 fill-in-the-translation, Task 2 paragraph restructuring vs sentence correction, Task 3 translation with conditionals). PRD updated with GroupExamPrompt, ExamGroup, GroupExamSubmission data models and slices 49a-49e.
- [x] **Movie Talk app design?** → Converged (resolved 2026-09-08/09, brainstorm rounds 2-3): the app replaces Google Slides and doubles as the review instrument; per-scene cycle Warm-up (optional) → Sinopsis → [Video + Preguntas (one step, questions below the embed, optional student inputs, teacher's typed answer appears below the student's) → Diálogo] → end; no separate vocab step (flags + notes in the dialogue ARE the vocabulary surface); character band (whole-lesson derived, per-scene reset, click-outside deselects, shareable); bottom-nav pacing only (project-wide); synced embed with `&t=` start offset + scene-end auto-pause; tap-to-reveal only (hover banned); word_flags gains a note column (amends ADR 009, serves story/dialogue/movie talk); missing answers AI-drafted at seed; seed lesson The Holdovers (deck answers provided 2026-09-09). Full decision record: `Language-Wiki/concepts/movietalk-class-methodology.md` → "App Build Decisions". Slice 64 specced; pre-int Movietalk retired and out of scope.

## 14. Open Questions (remaining)

- [ ] Pricing experiment: $47 lifetime vs $47 + $7/month AI Coach vs $5/month subscription only. Test after consumer demand validation.
- [ ] Beginner UI pattern: carousel, accordion, or something else? Decide in Phase 5.
- [ ] Intermediate stories need to be ingested into vault as markdown files (currently ~38 PDFs + others not digitized).
- [ ] Does the Práctica Coral dictation increase second-story intent or reduce it?
- [ ] Which micro-explanation phrasing best reframes dictation from "school exercise" to "listening diagnostic"?
- [ ] Does focused AI feedback produce an actual personal-response revision? (Measure revision rate.)
- [ ] Does the reverse translation 24-48h delay produce return visits? Or do learners forget and not come back?
- [ ] Which key sentences work best for reverse translation: Práctica Coral, twist lines, or grammar-heavy sentences?
- [ ] Should dictation use Kyle's recorded audio or TTS? (Kuo 2019 says TTS works, but Kyle's voice may have pedagogical value.)
- [ ] Which single learner-evidence signal would a teacher find useful enough to assign this tool to a group? Validate only after consumer demand is established.
- [x] **Video summary translation methodology?** → Wiki page created (resolved 2026-08-31): `Language-Wiki/concepts/video-summary-translation-methodology.md`. Documents pre-intermediate Class 3: video selection (dialogue-free YouTube, 3-6 min), English summary writing, Google Translate → "English-structured Spanish" editing technique, class flow (watch → free writing → group reverse translation), vocabulary (pre-teach + emergent), pedagogical links to BDT, free writing research, and group exam Task 2. PRD updated with Slice 54, `VideoSummaryParagraph`, `VideoSummaryFreeWrite`, `VideoSummaryTeachingNote` data models, `Story.kind = "video_summary"`, and `session_type = "video_summary"`.
- [x] **Presentation class methodology?** → Wiki page created (resolved 2026-09-04): `Language-Wiki/concepts/presentation-class-methodology.md`. Documents intermediate Class 3 Format A: 6-step per-video cycle (announce → pre-teach vocab → check → give questions → watch → review), video selection (2-3 videos 4-6 min or 1 long split into 3), vocabulary design (English=Spanish, 8-20 per segment, student-referenced example sentences), comprehension question evolution (information questions only), monthly theme connection, Movie Talk comparison, web app design. PRD updated with Slice 56, `PresentationPrompt`, `PresentationResponse` data models, `session_type = "presentation"`, new `/presentation` route. Google Workspace OAuth set up for pulling Google Slides content.
- [x] **Conversation class methodology + app scope?** → Both resolved 2026-09-06/07. Wiki page created: `Language-Wiki/concepts/conversation-class-methodology.md` — documents Class 4 (the 4-4-4): adapted from Paul Nation's 4/3/2 fluency technique (origin Maurice 1983; citations verified via OpenAlex: Nation 1989 System 17(3):377, Arevart & Nation 1991 RELC 22(1):84). Kept: same-content repetition to a new partner each round, improve-on-what-you-said loop. Rejected: shrinking timer (constant 4 min pre-int / 5 min int). Converted: prepared monologue → prompted Q&A (askers get a productive role). Added: half-class asker/speaker split with half-time role switch (6 rounds), teacher eavesdrop with live public English chat recasts, bilingual checkpoints, monthly-theme question sets (3-6, same set both halves), fluent-speakers-first pairing, Plan B tiers (5+ standard / 3-4 free Q&A rounds / under 3 teacher moderates). App scope (Slice 61, decided with Kyle): v1 is display-only teacher-synced companion — round number + countdown + questions, students never type. NOT built in v1 (deliberate): role assignment display, student-local timers (Kyle requires all pairs start/finish simultaneously — teacher-driven sync is mandatory, not a convenience choice), per-student responses, review mode, AI conversation partner (premium tier). Design rule: page is load-bearing for nobody — class proceeds identically if a student never opens the link (adoption is ~7/10). Teacher sync fields live on CourseSession (round_current/round_state/round_started_at). Pre-int writing prompts gain "Copiar preguntas de Clase 4" one-way copy; intermediate writing unaffected (TOEFL-style).
- [x] **Dialogue class methodology + word flagging?** → Resolved 2026-09-07/08. Wiki page: `Language-Wiki/concepts/dialogue-class-methodology.md` — cold read in breakout pairs/threes, corrections collected never delivered (Zoom chat-box only during questions), vocabulary review is the largest teaching block (underline = pronunciation heard live, bold = prep-predicted comprehension blocker). App design (Slice 62 + ADR 009, decided with Kyle): teacher word flags are persistent per-content marks (same ~99% of words trip every group; flags converge toward "the words this text always needs"), keyed on `{story_id, flag_text, occurrence_index, flag_type}` — text+occurrence anchor, NOT word_id (re-annotation wipes the words table). Mark-only, no notes; full CRUD any time. Teacher-only rendering in v1 (Zoom screen-share; no Realtime for flags). Student "No entendí" requests ride the pinned WordTooltip → session-scoped `word_flag_requests` table (badge = "N students in THIS class asked"; cross-class accumulation would inflate stale counts) → live count badges on the teacher view → one-tap convert to bold (consumes the requests). Hotkeys ⌘B/⌘U (toggle; focus-guarded, lesson-container-guarded), mouse fallback in the pinned tooltip. UI scope: story, dialogue, movie talk; song and video summary excluded. Dialogue session type: reuses the story lesson path (`/lesson/[slug]`), `session_type = "dialogue"` + story_id where kind = "dialogue", label "Diálogo" — both CHECK constraints verified to lack "dialogue" (2026-09-08) and both get the new branch.
- [x] **Music class app design?** → Resolved 2026-09-06 + 09-08 (three brainstorm rounds; source of truth: [[music-class-methodology]] → Interactive Potential, 17 decisions). The app is BOTH the live-class worksheet (students type blanks in-app, replacing paper — Kyle's #1 priority; deliberate Kyle-ratified exception to the adoption-gated display-only rule) AND the review/consumer self-study instrument (step flow mirrors the class segments AND the Etapa 1-4 guide; doubles as the consumer blueprint per Guiding Principle #18). Truquitos: Kyle's bastardized notation stays in-class/deck; the app's IPA overlay is AI-drafted from the CLEAN lyrics (never machine-parsed from his notation — disambiguation is impossible, Kyle's own correct concern) and Kyle-corrected in the Slice 55 editor. Meaning block: teacher-authored, never AI, unlocks after blanks. Per-blank seek-back: review/consumer only. No live teacher dashboard during the blanks segment (Kyle controls playback himself); submit-before-reveal ("Entregar respuestas"); reveal teacher-gated live. Teacher AI toolbox (paste-box + translate/IPA one-click buttons) = Slice 55 scope; music classroom slice ships first. YouTube embeds only, never hosted audio. Line timestamps: tap-to-align against the official YouTube embed — ratified primary 2026-09-09 (Hermes tool `scripts/tap-align-lyrics.html`; timestamps the exact clock the class hears; NO offset column — offsets bake into the stored JSON); Whisper-on-MP3 stays the fallback for dense songs. Also ratified this round: Guiding Principle #18 (lesson types transfer to consumer tier by default; classroom-only designs are recorded exceptions) and Kyle's Rules #17 (teacher-paced steps — students cannot run ahead of the teacher in live classroom mode; requested after Kyle noticed teacher/student view desync in Cursor builds).
- [ ] Pre-intermediate Sistema de 8 structure: partially documented. Class 3 (video summary translation) is now fully documented. Other pre-int class differences still need confirmation from Kyle.
- [x] **RETURN TO SLICES 14–15.** ThriveCart uses standard Stripe objects (Customer + Subscription) in Kyle's Stripe account. Confirmed events: `checkout.session.completed` (email in `customer_details.email`), `customer.subscription.deleted`. Live price IDs: pre-int `price_1TS8vhLUSDWbekSXTBa1D9U4`, intermediate `price_1TS4VvLUSDWbekSXiMziWE1S`. Older ThriveCart prices may differ; unknown prices still create the user. Do not cancel ThriveCart subscriptions to "move" students. Import existing live subs after the webhook is verified in test.
- [ ] Magic link email deliverability: will Supabase auth emails land in spam for LatAm email providers (Gmail, Hotmail, Yahoo LatAm)? Need to test with real student emails.
- [x] **Session link security?** → Subscribers only (resolved 2026-08-22). If a student forwards the Zoom link, the recipient can log in but is not auto-enrolled unless they already have `role = student-classroom`. The unguessable token is not an open enrollment gate.
- [x] **What happens when a student is enrolled in both groups?** → One live home level (resolved 2026-08-25). `classroom_level` is the Zoom group. Not both unarchived courses at once. Stripe price stays as-is (no cancel/resubscribe to move). Archived months keep history. Old materials from paid periods still follow `subscription_periods`.

---

## 14. References

- [[profe-kyle-brand-personality]] — Brand voice and personality
- [[kyle-marketing-voice]] — Email marketing voice analysis
- [[email-structure-sop]] — Email structure formula
- [[group-exam-methodology]] (Language-Wiki) — Class 8 full methodology: task mechanics, vocabulary selection criteria, level differences, execution flow, web app implementation requirements
- [[video-summary-translation-methodology]] (Language-Wiki) — Pre-intermediate Class 3 full methodology: video selection, English-structured Spanish translation technique, class flow, BDT adaptation, free writing diagnostic link to group exam
- [[presentation-class-methodology]] (Language-Wiki) — Intermediate Class 3 Format A full methodology: 6-step per-video cycle, video selection criteria, vocabulary design with student-referenced example sentences, comprehension question evolution, monthly theme connection, Movie Talk comparison, web app design
- [[writing-class-methodology]] (Language-Wiki) — Class 7 full methodology (intermediate Task 2 paragraph restructuring reinforces Class 7 structure)
- [[spanish-l1-interference-error-catalog]] (Language-Wiki) — L1 interference error patterns tested in pre-intermediate Task 2 (sentence correction)
- [[sistema-de-8-overview]] (Language-Wiki) — Full 8-class cycle overview
- Language-Wiki/raw/stories/pre-int stories/ — 58 pre-intermediate story source files
- Kyle's phonetic system (documented in each story's Extreme Pronunciation block)

---

## 15. Existing Code Inventory — PronunciationPro2

> Location: `/Users/kylote/Desktop/webdev/PronunciationPro2/`
> Status: Production-grade pronunciation assessment pipeline. Not a prototype.
> This codebase dramatically accelerates Phase 3 (AI Coach).

### Server (backend) — Node.js + Express + TypeScript

| File | What it does | Reuse in interactive app |
|---|---|---|
| `server/src/lib/azurePronunciation.ts` | Azure Speech SDK integration. Sends audio, receives per-word accuracy, per-phoneme accuracy, error types, fluency/completeness/prosody scores. Normalizes into typed objects. | Direct reuse. This is the pronunciation engine core. |
| `server/src/lib/spanishCoachRules.ts` | 11 rule-based coaching rules for LatAm Spanish speakers. Detects TH, R, V/B, short I, /æ/, /ʌ/, schwa, final consonants, initial clusters, SH, generic fallback. Generates Spanish coaching (why + tip + practice). | Direct reuse. This is Kyle's pedagogy in code. |
| `server/src/lib/connectedSpeechHeuristics.ts` | Detects connected speech patterns across word boundaries: wanna/gonna/gotta/hafta reductions, C-V linking, V-V glide, flap T, "and" reduction, H-deletion. Spanish coaching for each. | Direct reuse. Advanced feature most apps don't have. |
| `server/src/lib/coachRules.ts` | JSON-driven KB system. Loads and matches word/pair rules from a JSON file. Supports template interpolation (${word}, ${leftWord}). Conservative triggering with accuracy thresholds. | Direct reuse. Extensible without code changes. |
| `server/src/lib/coachRules.es-LatAm.en-US.json` | 1,283-line coaching rulebook. Covers every vowel and consonant sound, linking patterns, reductions. Full Spanish coaching text for each. Human-readable rulebook + executable KB. | Direct reuse. This is a complete pronunciation curriculum as data. |
| `server/src/lib/latam-enus-sounds-guide.v1.json` | 846-line sound guide. Every en-US vowel and consonant with: IPA, likely Spanish substitution, Spanish coaching, minimal pairs, examples, detection hints. | Direct reuse. Feeds the auto-rule generator. |
| `server/src/lib/coachingTips.ts` | KB override system. Per-word coaching overrides for specific reason codes. | Direct reuse. |
| `server/src/lib/guideToKb.ts` | Auto-generates word-level rules from the sounds guide JSON. Vowel threshold: 79, consonant threshold: 69. | Direct reuse. |
| `server/src/lib/audioConvert.ts` | Converts browser audio (webm/mp4) to WAV 16kHz mono for Azure. Uses ffmpeg. | Direct reuse. |
| `server/src/routes/assess.ts` | Express route. Receives audio + reference text, converts, assesses with Azure, applies coaching rules, analyzes connected speech, returns structured JSON response. | Direct reuse. This is the API endpoint. |

### Client (frontend) — React + Vite + TypeScript

| File | What it does | Reuse in interactive app |
|---|---|---|
| `client/src/App.tsx` | Full pronunciation practice UI. Sentence selection, MediaRecorder for mic input, audio playback, score cards, clickable word tokens with color-coded scores, word detail with coaching, connected speech panel, top 3 issues. Spanish UI. | Component reference. Will be rebuilt as a component inside the Next.js app, but the logic and UX patterns are proven. |
| `client/src/api.ts` | TypeScript API client. Full type definitions for assessment response. FormData upload of audio blob. | Direct reuse of types. API call pattern adapted for Next.js. |

### What this means for the build timeline

**Phase 3 (AI Coach) was estimated at 6 slices. With this code, it drops to 3-4 slices:**

| Original slice | New status |
|---|---|
| 22. TPRS circling — question generation | Still needed (new code) |
| 23. TPRS circling — voice recording | **Accelerated**: MediaRecorder pattern proven in PronunciationPro2 |
| 24. TPRS circling — AI feedback | Still needed (new code) |
| 25. Pronunciation assessment | **DONE**: azurePronunciation.ts + spanishCoachRules.ts + connectedSpeechHeuristics.ts + assess route. Needs integration into Next.js, not rewriting. |
| 26. AI Coach dashboard | Still needed (new code, but uses existing assessment data) |

The pronunciation assessment pipeline (the hardest part of Phase 3) is already built and working. What remains is:
1. Port the Express API route into Next.js API routes or a separate microservice
2. Integrate the React component into the story reader (student reads a sentence from the story, clicks "practice pronunciation", records, gets feedback)
3. Display Azure's IPA phonemes with the same IPA the reader already uses. Taught sounds link to Phase 2.5 sound-video popups.

### Architecture decision: monolith vs. microservice

The PronunciationPro2 server is a standalone Express app. Two options for integration:

**Option A: Port into Next.js (recommended for MVP)**
- Move the assess route logic into a Next.js API route
- Move the coaching JSON files into the Next.js project
- One codebase, one deployment
- Risk: Next.js API routes have execution time limits on Vercel free tier (10 seconds). Azure assessment typically takes 2-5 seconds. Should be fine.

**Option B: Keep as microservice**
- Deploy PronunciationPro2 server separately (Railway, Render, Fly.io)
- Next.js app calls it via HTTP
- More moving parts, but cleaner separation
- Better for scaling if pronunciation becomes heavily used

**Recommendation: Start with Option A (port into Next.js). Switch to Option B if Vercel time limits become a problem.**

### Azure phoneme → sound video lookup (needed for Phase 3)

The coaching JSON and the interactive reader both use IPA (θ, ð, ɪ, iː, ʌ, ʊ, ə, ɑ, ɝ, ɚ, etc.). Do not convert Azure output into Kyle's old symbols for display. IPA sounds open the Phase 2.5 Bunny Stream popup via `SoundVideo.ipa` / `ipa_aliases`. Kyle nicknames (`ör`, `ö`, `ü`, etc.) stay on the SoundVideo row for teaching materials only.

| Azure IPA | SoundVideo.ipa | Kyle's name (internal) |
|---|---|---|
| ə | ə | schwa |
| ʌ | ʌ | short u |
| ʊ | ʊ | angry monkey |
| ɑ | ɑ | listerine vowel |
| ɝ / ɚ | ɝ | dog RRRRRRR |
| ɪ | ɪ | short i |
| iː | iː | long e |
| θ | θ | th without vibration |
| ð | ð | th with vibration |
| v | v | viper, vixen |
| z | z | English Z |
| dʒ | dʒ | English J |
