# Scripts Reference

> All runnable scripts for the interactive reader app.
> Open this file to see what's available and how to run it.

## How to run

All scripts are TypeScript files run with `npx tsx`:

```bash
cd ~/Desktop/WebDev/interactive-reader
npx tsx scripts/<script-name>.ts [arguments]
```

You need `.env.local` in the project root with Supabase + OpenRouter keys. If you're missing keys, run `npx tsx scripts/check-env.ts` to see what's needed.

---

## Adding New Content

### Seed an Inglés por los Oídos audio lesson

Reads `scripts/iplo/dayN-segments.json` and upserts one `audio_course` story plus the unpublished course. Every write stamps `audio_script.seedVersion` so an open tab drops a stale script. This run is Day 1 only. Later days fail until their grammar tag is mapped.

```bash
npx tsx scripts/iplo-import.ts --only 1
```

**Flags:** `--only` day number, 1 to 23.
**Cost / time / status:** no API cost. Does not publish the course. Prefers `public/audio/iplo/day-N-filled.m4a` when it exists. Never convert the original `day-N.mp3` to "fix" seeking; convert the filled MP3. A fill is approved state.

### Check an Iplo day's clock against Whisper

If a skip leaves captions behind the audio, run this before touching the player. Compare `audioUrl` and `ffprobe` duration to `durationSeconds` first. A lag vs **original** Whisper at a filled insert (Day 1, 3:38 "He speaks") is the fill. Do not delete it.

```bash
python3 scripts/iplo/check_clock.py --day 1
```

**Flags:** `--day` 1 to 23. Needs `scripts/iplo/dayN-segments.json` and `dayN-whisper.json`.
**Cost / time / status:** free, local. Exit 2 when the unfilled clock disagrees. If a filled m4a exists, that disagreement at the insert is expected.

### Seed a story from the Obsidian vault into the database

Parses the vault markdown file (story body, comprehension questions, personal questions, pronunciation drill) and inserts it into Supabase. If comprehension questions have no answers, calls Claude Sonnet to generate them automatically.

```bash
# Explicit file path (relative to vault raw/stories/ folder):
npx tsx scripts/seed-story.ts --slug flustered-and-driving --file "pre-int stories/Pre-Flustered-and-Driving.md"

# Auto-resolve from slug (searches pre-int and int folders):
npx tsx scripts/seed-story.ts --slug flustered-and-driving

# Flags:
#   --slug <slug>         URL-safe slug (default: derived from filename)
#   --file <path>         Path relative to vault raw/stories/, or absolute
#   --free                Mark as free story (default: false)
#   --level <level>       Override level (default: from frontmatter)
#   --no-answers          Skip AI answer generation for answerless questions

# Example: seed an intermediate story
npx tsx scripts/seed-story.ts --slug the-lottery --file "int stories/The-Lottery.md"
```

**Cost:** ~$0.01 if AI answer generation runs (only when questions have no answers).
**Time:** 5-10 seconds.

### Annotate a story (word-by-word translations + IPA + expressions)

Fetches the story from the database, splits into paragraphs, sends each to Claude Sonnet via OpenRouter. Each word gets: Spanish translation, IPA transcription, part of speech, transparent flag, expression grouping.

```bash
npx tsx scripts/annotate-story.ts --slug flustered-and-driving
```

**Cost:** ~$0.01-0.02 per story.
**Time:** 5-12 minutes (depends on paragraph count — dialogue-heavy stories have more chunks).

### Seed Phase 5 sample lessons (dialogue, movie talk, song)

Seeds the stub sample lessons for dialogue, Movie Talk, and music lesson types. These are display stubs, not real content.

```bash
npx tsx scripts/seed-phase5-samples.ts
```

### Seed a Music class song (Class 6)

Inserts (or updates by slug) a real song lesson: `Story.kind = "song"` with clean lyrics in `body_text`, `lyric_blanks` (numbered, deck-convention IDs), and `youtube_url`. Optional Slice 63 fields: `artist_bio`, `song_meaning`, `lyrics_ipa`, `line_timestamps`. No word annotations, no comprehension/personal questions (those steps auto-hide). `annotate-story.ts` only rewrites `words.source = 'body'` so lyric re-annotation cannot wipe bios. `--force` still refuses when `song_lyric_attempts` exist.

```bash
npx tsx scripts/seed-music.ts            # seed all songs in the SONGS array
npx tsx scripts/seed-music.ts --slug summer-of-69
npx tsx scripts/seed-music.ts --slug summer-of-69 --force
```

To add a song: append an entry to `SONGS` in `scripts/seed-music.ts` (lyrics from the current Music deck on Google Drive, blanks with Kyle's numbering where repeated words reuse the same ID). Then annotate:

```bash
npx tsx scripts/annotate-story.ts --slug <slug>   # ~$0.01-0.02, 5-12 min
```

**Cost / time / status:** Free. A few seconds per song. Idempotent by slug. First real song: Summer of '69 (pre-intermediate, September 2026) with Kyle-voice bio + meaning and draft IPA. No line timestamps (karaoke degrades until studio-aligned data exists). **White Is Red (Death from Above 1979, pre-intermediate, September 2026) seeded + annotated 2026-09-16:** 341 words, 12 blank entries (ids 3 and 5 have two entries each — the repeated words appear in two different lines), 58 IPA lines, bio + meaning. Before seeding any new song, run the placement check below.

### Seed a Movie Talk class (intermediate Class 3 Format B)

Inserts (or updates by slug) a Movie Talk lesson: `Story.kind = "movie_talk"` with the full transcript in `body_text` (`***` scene breaks, `Name-Dialogue` lines), `synopsis`, optional `warmup_question`, per-scene YouTube clips in `movie_talk_scenes`, and comprehension questions. Story-level `youtube_url` is always null. `--force` still refuses when `comprehension_responses` exist for this story's questions on a live session.

```bash
npx tsx scripts/seed-movietalk.ts            # seed all lessons in MOVIE_TALKS
npx tsx scripts/seed-movietalk.ts --slug the-holdovers
npx tsx scripts/seed-movietalk.ts --slug the-holdovers --force
```

Then annotate the transcript (speaker names, `***`, and stage directions are skipped):

```bash
npx tsx scripts/annotate-story.ts --slug the-holdovers
```

**Cost / time / status:** Free to seed. Annotate ~$0.01-0.02. First real lesson: The Holdovers (intermediate, 3 scenes, 10 questions).


### Check song blank placement + IPA alignment (run BEFORE seeding)

Runs the real `placeLyricBlanks` + `indexedLyricLines` against the SONGS entry. Catches silent placement failures (wrong prompt encoding, repeated-id lines needing separate entries per line, out-of-range or duplicate IPA indexes) before anything hits the database. Prints every placement plus a lyrics‖IPA side-by-side for eyeball review.

```bash
npx tsx scripts/check-song-placement.ts --slug white-is-red   # one song
npx tsx scripts/check-song-placement.ts                       # all songs
```

**Encoding rules the check enforces (learned on White Is Red, the first song with repeated blanks):**
- A repeated word in two DIFFERENT lines = TWO entries with the same id, one prompt per line (the app shares one typed value per id across placements).
- A blank must replace whole whitespace tokens — the deck's `heart-(1)____` partial-token style cannot be encoded; blank the full word (`heartbreaker`).
- Blank answers keep apostrophes; matching is case/whitespace-insensitive.
- `line_index` counts NON-EMPTY lines only (stanza breaks skipped) — the IPA array must align to that numbering.

**VERBATIM-CONTENT RULE (bios + meanings):** `artist_bio` is PASTED VERBATIM from Kyle's deck. Never rewrite, summarize, compress, or "improve" it — not even to sound more like Kyle. `song_meaning` is ALWAYS ASKED FOR FIRST: when building a music lesson, ask Kyle for his interpretation of the song and paste his text verbatim. Never AI-draft a meaning, even a good one. If the deck has no bio/meaning text and Kyle hasn't provided one, leave the field null and flag it; do not draft one. (Correction 2026-09-16: both songs' bios were originally seeded as AI rewrites of Kyle's deck text — Kyle caught it. Both now carry his exact deck text.)

**TIMESTAMP-OWNERSHIP RULE (tap-align data):** `line_timestamps` is TAP-ALIGN-OWNED. `seed-music.ts` omits the column from its upsert when the song entry defines none — a bare `?? null` in that upsert wiped Kyle's tap-aligned karaoke JSON on 2026-09-16 (re-seeds during the blanks/meaning fixes). The seed now logs "preserving N existing line_timestamps" when the DB carries them, and warns on any DB-vs-SONGS drift (body_text, lyric_blanks, artist_bio, song_meaning, youtube_url, lyrics_ipa) before overwriting — so Supabase Table Editor edits are never silently reverted. Rule 18 in `.cursorrules` generalizes this: every seed script declares which columns it owns, and none of them may write null over teacher-entered or tool-generated data. Recovery note: tap-align sessions auto-save in the tool (localStorage, per video) — reopen `tap-align-lyrics.command` in the same browser to restore, Generar JSON, paste into `line_timestamps`.

### Seed a Video Summary Translation lesson (Pre-Int Class 3)

Inserts (or updates by slug) a video summary lesson: `Story.kind = "video_summary"` with the English summary in `body_text` (teacher-only answer key), the English-structured Spanish summary in `spanish_summary`, and the Spanish paragraphs in `video_summary_paragraphs` (translations start empty — Kyle fills them live in class).

```bash
npx tsx scripts/seed-video-summary.ts                  # seed all lessons
npx tsx scripts/seed-video-summary.ts --slug <slug>    # seed one lesson
```

To add a lesson: append an entry to `LESSONS` in `scripts/seed-video-summary.ts` (YouTube URL, English summary, English-structured Spanish summary — same number of paragraphs in both). No annotation, no IPA, no questions — those steps don't apply.

⚠️ Re-seeding a lesson whose paragraphs already contain live teacher translations (i.e. after the class happened) requires `--force` — it deletes the paragraphs and wipes the class record.

**Cost / time / status:** Free. A few seconds. Idempotent by slug. Seeded: Shaun the Sheep "Cabbage Football", Mr. Bean "Late for the Dentist", Shaun the Sheep "Babysitting Timmy" (September 2026).

### Seed a presentation class (intermediate Class 3 Format A)

Inserts (or updates) an intermediate presentation lesson into `presentation_prompts`. Schema: `supabase/schema-phase5-presentation.sql`.

```bash
npx tsx scripts/seed-presentation.ts                  # seed all lessons
npx tsx scripts/seed-presentation.ts --slug gabo      # seed one lesson
```

To add a lesson: append an entry to `PRESENTATIONS` in `scripts/seed-presentation.ts` (title, theme, warmup question, segments array). Source: Kyle's "2. Presentation: \<Title\>" Google Slides deck on Drive — download with the google-workspace skill (`drive download <id> --export-mime text/plain`), then transcribe each video/part block into a segment: YouTube URL (`&t=` is when THAT part starts; a title like "Part 1 (5:00)" means part 1 ends at 5:00, so Part 1 has no `t=` and Part 2 gets `&t=300s`), vocabulary (English=Spanish, optional example sentence), comprehension questions **with answers**. No annotation, no IPA, no pronunciation — those steps don't apply to this lesson type.

⚠️ Re-seeding a lesson that already has student responses (i.e. after the class happened) requires `--force` — content would be overwritten while students' answers reference the old segment/question ids. Without `--force` the guard refuses and the class data is safe.

**Cost / time / status:** Free. A few seconds. Idempotent by title+level (upserts in place — never deletes the row). Seeded: Paris (May 2026), Gabo / Gabriel García Márquez (September 2026), History of Christmas (December 2026). Multiple choice and true/false questions are optional fields on each question (`type`, `options`, `correct_option`). A title time like "Part 1 (5:00)" is the end of that part, not its YouTube start.

### Seed a conversation class (Class 4, both levels)

Inserts (or updates) example question sets into `conversation_prompts`. Schema: `supabase/schema-phase5-conversation.sql`. These are examples to replace later.

```bash
npx tsx scripts/seed-conversation.ts                 # seed all example sets
npx tsx scripts/seed-conversation.ts --title Gabo    # seed matching title(s)
```

To add a set: append an entry to `CONVERSATIONS` in `scripts/seed-conversation.ts` (title, level `pre-intermediate` or `intermediate`, optional theme, 3-6 spoken questions). No answers, no roles. Upserts by title+level and never deletes the row.

**Cost / time / status:** Free. A few seconds. Idempotent by title+level. Seeded: Gabo (pre-intermediate and intermediate example sets).

### Generate word timestamps for karaoke (Whisper)

Uses OpenAI Whisper to transcribe the story audio and generate word-level timing data for the karaoke highlight feature.

```bash
python3.11 scripts/generate-timestamps.py --audio public/audio/stories/{slug}.mp3 --slug {slug} --model base
```

Models: `tiny` (fastest, least accurate), `base` (good for clear narration), `small` (better accuracy, slower), `turbo` (best, 1.5GB download). `base` is recommended for Kyle's clear narration.

**Cost:** Free (runs locally).
**Time:** 30-60 seconds with `base` model.

**Python setup (one-time):** The project has a venv at `.venv/` with Whisper installed. Run the script with:
```bash
cd ~/Desktop/WebDev/interactive-reader
.venv/bin/python scripts/generate-timestamps.py --audio public/audio/stories/{slug}.mp3 --slug {slug} --model base
```

### Align timestamps to story positions (REQUIRED after Whisper, prevents karaoke desync)

`generate-timestamps.py` numbers words in **Whisper's heard order**, but the karaoke highlights the Nth rendered `.word-span`, which follows **story word positions**. Any drift between the two (Kyle saying "even more late", an annotation LLM normalizing "'em" to "them") accumulates and desyncs the highlight — on Flustered and Driving this compounded to a +234-word jump at the 4-minute mark (2026-09-08).

ALWAYS run this after generate-timestamps.py. It aligns Whisper timing onto story positions, cross-checks the words table against `body_text` (fails loudly on mismatch — fix words first, e.g. re-run annotate-story.ts), enforces monotonic starts, and writes a `.bak` alongside.

```bash
python3 scripts/align-story-timestamps.py --slug {slug}             # write
python3 scripts/align-story-timestamps.py --slug {slug} --dry-run  # report only
```

**Cost / time:** Free, a few seconds. Stdlib Python only (no venv needed).

### Verify karaoke sync (diagnosis + render simulation)

Two diagnosis scripts (stdlib Python, free):

```bash
python3 scripts/karaoke-sync-diagnosis.py [slugs...]         # offset profile: where sync drifts, by how much
python3 scripts/karaoke-render-simulation.py [slugs...]     # replicates the component's render + binary search;
                                                             # reports excluded spans, paragraph jumps, error at sampled times
```

Expected healthy output: `DOM spans == tokens`, `excluded: 0`, `err 0` at every sample. Any `excluded > 0` means the words table diverged from body_text; any nonzero `err` means timestamps need re-alignment.

### Align song lyrics to the YouTube video (karaoke de canciones)

Songs cannot reuse the Whisper story pipeline: the class plays the official YouTube embed (copyright — we never host song audio), so line timestamps must live against the VIDEO's clock, not Kyle's MP3. The tap-align tool records line timings while the official video plays — no MP3, no Whisper, no API cost.

```bash
open scripts/tap-align-lyrics.command      # or double-click the .command file
```

That starts a tiny local server and opens `http://localhost:8765/tap-align-lyrics.html`. Do **not** open the `.html` file directly (YouTube Error 153). Do **not** use `http://127.0.0.1:8765` in the address bar: YouTube shows "Video unavailable" on that host even though the same video plays on `localhost`.

**Workflow:** paste the song's `youtube_url` + `body_text` (with the empty stanza lines) → play the video → tap the big button (or Space) as each line starts → **Generar JSON** → paste into `stories.line_timestamps` in the Supabase Table Editor.

- Line numbering matches the app exactly (non-empty lines, 0-based — same as `indexedLyricLines()`), so it also lines up with `lyrics_ipa`.
- The tap button does not auto-scroll the page. Stay on the button (or Space) and keep tapping.
- To nudge a time, use − / + on that line (1 ms per tap) or type a new `m:ss.mmm`. Clicking a timestamped line does **not** wipe later taps.
- Fumbled a stretch? Use **desde aquí** on that line (asks first, then clears from that point). Undo with the button or U, including that wipe.
- Reaction compensation (-0.25 s default) is adjustable mid-run and only affects new taps.
- Partial export is fine — untapped lines simply don't highlight.
- Sessions auto-save per video; the reopen screen offers to continue.
- **Rules:** official music-video URLs only (live versions desync). Any offset gets baked into the stored JSON — there is no offset column and there must not be one.
- **Before class (1 min):** open the lesson page, play verse 1 + chorus, confirm the highlight follows. Eyes, not JSON.
- **Fallback (Hermes only, not a repo script):** if a song is too dense to tap, Whisper line-align on a Kyle-owned studio MP3 can draft the same `{line_index, start_seconds, end_seconds}` JSON. It must still match the official video clock (any MP3/video drift bakes into that JSON). Do not add a Whisper song script to this repo or a Whisper button on Vercel.

**Cost / time:** Free. ~5 minutes per song.

### Dedupe expressions after annotation (per-chunk duplication)

annotate-story.ts chunks per paragraph, and separate chunks can each claim the same multi-word expression, inserting duplicate `expressions` rows. Run this after every annotation:

```bash
npx tsx scripts/dedupe-expressions.ts --slug {slug} --dry-run  # report
npx tsx scripts/dedupe-expressions.ts --slug {slug}           # repoint words to keeper, delete duplicates
```

**Cost / time:** Free, a few seconds.

### Generate Práctica Coral IPA

Generates the IPA transcription for a story's Práctica Coral sentence and saves it to the pronunciation_drills table. Needed for the dictation step to show IPA.

```bash
npx tsx scripts/generate-coral-ipa.ts --slug flustered-and-driving
```

**Cost:** ~$0.001 (one short LLM call).
**Time:** 3-5 seconds.

### Generate word audio for a story

Generates a per-word MP3 (Edge TTS, free, voice `en-US-AriaNeural`, rate -10%) for every unique word in a story, then sets `words.audio_url` for all its rows.

The MP3 library in `public/audio/words/` is **shared across all stories** (keyed by word text). A word MP3 created for one story is automatically reused by every other story — files are never generated twice. Run both commands per story:

```bash
python3.11 scripts/generate-word-audio.py --slug <slug>   # generate missing MP3s + write audio-mapping.json
npx tsx scripts/update-word-audio.ts --slug <slug>        # set words.audio_url from the mapping
```

**Notes:**
- The generator only creates MP3s that don't exist on disk yet, so re-runs are safe and cheap. Later stories with overlapping vocabulary finish faster.
- `audio_url` shows the speaker button in the word tooltip (translation + IPA render regardless).
- Requires annotation to have run first (words must exist in the DB).
- Verify afterward with `npx tsx scripts/probe-word-audio.ts` (read-only coverage table for every story).
- `update-word-audio.ts` skips rows already pointing at the correct file (idempotent).

**Cost:** $0 (Edge TTS). **Time:** ~1-2 min per 100 unique words.

### Generate sound-chart audio

Writes one MP3 per keyword and example word on the public sound chart (`/sounds`) into `public/audio/sounds/<word>.mp3`. Skips files that already exist. Voice is Edge TTS `en-US-AriaNeural` at -10%, the same voice as story word audio. These files are the v1 voice. Replacing a file with Kyle's recording needs no code change. The chart's second tap plays the same file slower. It does not generate a second clip.

```bash
npx tsx scripts/gen-sound-audio.ts
```

If a matching file already exists in `public/audio/words/`, the script copies it instead of calling TTS again. `cat` is synthesized with `en-US-GuyNeural` instead of copied, because isolated Aria says it too close to "cot". Pass `--force` to rebuild every file, or `npx tsx scripts/gen-sound-audio.ts cat` to rebuild one word. The old Bing speech host started returning 403 in October 2026. This script tries Edge's current read-aloud host first, then the old one.

**Cost:** $0 (Edge TTS). **Time:** about a minute for the full chart. Needs `edge_tts` in Python, the same install as `generate-word-audio.py`.

### Generate Spanish vowel ghost audio

Writes one MP3 per Spanish monophthong ghost on `/sounds` (`casa`, `mesa`, `sí`, `no`, `tú`) into `public/audio/sounds/es/<slug>.mp3`. Skips files that already exist. Voice is Edge TTS `es-MX-DaliaNeural` at -10%. These files are the v1 voice. Replacing a file with Kyle's recording needs no code change. The chart's second tap plays the same file slower.

```bash
npx tsx scripts/gen-spanish-vowel-audio.ts
```

Pass `--force` to rebuild every file, or `npx tsx scripts/gen-spanish-vowel-audio.ts casa` to rebuild one word.

**Cost:** $0 (Edge TTS). **Time:** a few seconds. Needs `edge_tts` in Python.

### Update word audio URLs

Updates the `audio_url` field in Supabase for one story's word rows, based on `scripts/audio-mapping.json` (written by `generate-word-audio.py`). Takes `--slug` (required); the old "free story" auto-detect was removed — it would crash with PGRST116 now that several stories are free.

```bash
npx tsx scripts/update-word-audio.ts --slug flustered-and-driving
```

---

## Content Tagging (Phase 4)

### Propose content tags for all stories

Runs an LLM over every story in the database to propose grammar/vocabulary/phonetic tags. Outputs a JSON file for Kyle to review.

```bash
npx tsx scripts/propose-content-tags.ts
```

### Apply reviewed content tags

Writes the reviewed ContentTag rows into the database after Kyle approves the proposed tags.

```bash
npx tsx scripts/apply-content-tags.ts
```

### Seed the Phase 4 tag catalogs

Seeds the GrammarTag, VocabularyTag, and PhoneticTag catalogs, then the error tags into `error_tags`. Idempotent upsert on `name`. Run once after `supabase/migrations/20260929_slice71_teacher_observation.sql` is applied. Safe to re-run. Does not rename or merge rows: a name change in the seed file would insert a new id. Use the one-off merge/rename scripts first.

```bash
npx tsx scripts/seed-knowledge-tags.ts
```

**Cost / time / status:** One run after the Slice 71 migration. No AI cost.

### Seed drill items from authored markdown

Parses every `docs/drill-content/*.md` file into `drill_items` (teach, cloze, translation). Resolves `tag_id` from the catalogs by name and refuses to invent a missing tag. Idempotent: teach upserts by `(tag_id, format)` (one teach row per tag; a re-run replaces the three teach rows in place, safe because teach never has `drill_item_state`); cloze/translation lookup by stem/prompt. Fails if the parsed totals are not 3 teach + 26 cloze + 12 translation. Run after `supabase/migrations/20260929_slice75_drill_items.sql` is applied. Safe to re-run.

```bash
npx tsx scripts/seed-drill-content.ts
```

**Cost / time / status:** Safe to re-run after Slice 75. Teach content is `{ lead, examples, closing?, sourceUrl }` (closing kept as its own field). No AI cost. Requires the knowledge-tag catalogs (`make_vs_do`, `age_expression`, `present_perfect`).

### Seed flashcard content (Slice 101)

Loads shared `flashcard_items`. (1) Every error-family `docs/drill-content/*.md` cloze line that has a blank becomes an `error_tag` card per tag + level + sentence (today 17: 12 make_vs_do, 5 age_expression). A student gets them automatically when `/api/check-answer` tags that error. (2) `scripts/mcw-beginner-words.json` becomes 612 `deck` rows under `mcw-beginner`, Spanish empty, not served yet. Owns surface, keys, sentence, level, tag, deck slug, and content. Never writes `spanish`, never flips `active` after insert, never touches captured cards or `flashcard_state`, never deletes. Idempotent: a re-run reports everything unchanged.

```bash
npx tsx scripts/seed-flashcards.ts --dry-run
npx tsx scripts/seed-flashcards.ts
```

**Flags:** `--dry-run` (counts only).
**Cost / time / status:** Ran against production 2026-12-04 (17 + 612 inserted). No AI cost. Requires `supabase/migrations/20261204_slice101_flashcards.sql` and the error-tag catalog.

### Import class vocab (Slice 103)

Loads a Hermes JSON list into `flashcard_items` with origin `class_vocab`. Each row needs `word`, `spanish`, `format` (`cloze` or `sentence_translation`), and `session` (`session_id`, or `course_id` plus `date`). `sentence` may be empty: the importer takes the sentence from that session's story, using the same split as the reader. A sentence that is already written stays as written. If the story only has an inflected form, the row is skipped and logged. Optional `source` is `lesson` or `conversation`. A missing source stamps `lesson` on a new row and leaves an existing flag alone. The same word and sentence on that session is a no-op. A card Kyle already quit stays inactive. A row with no Spanish, an unknown session, or a word that is not in the sentence is logged and skipped. The teacher list on that session has the same importer as a paste box.

```bash
npx tsx scripts/import-class-vocab.ts --file batch.json --dry-run
npx tsx scripts/import-class-vocab.ts --file batch.json
```

**Flags:** `--file` (required), `--dry-run` (resolves sessions and prints rows, no writes).
**Cost / time / status:** No AI cost. Requires `supabase/migrations/20261208_slice103_class_vocab.sql` and `supabase/migrations/20261209_slice103b_class_vocab_source.sql`.

### Seed the evaluación bank (/evaluacion)

Loads `scripts/evaluacion-bank-v1.ts` (60 structures, one placement and one draft confirmation item each) into `eval_structures` and `eval_items`. Validates every item rule first and writes nothing if one fails. New items land as `draft`. A re-run never touches `status`, so Kyle's approvals and retirements stay put. An existing item whose content changed is logged and left alone unless you pass `--force`, which is refused once any `eval_attempts` row exists (retire the old item and add a new one instead). Never touches attempts, answers, or error tags.

```bash
npx tsx scripts/seed-evaluacion.ts --dry-run
npx tsx scripts/seed-evaluacion.ts
```

**Flags:** `--dry-run` (validate and show diffs), `--force` (rewrite changed items, only before the first attempt).
**Cost / time / status:** Run 2026-10-30 (120 items, all draft). About 45 seconds on a re-run. Production serves only `approved` items, so approve items in Supabase before launch.

---

## Database & Schema

### Apply Phase 4 schema

Applies `schema-phase4a.sql` then `schema-phase4b.sql` via the Supabase SQL API. Run once when setting up Phase 4.

```bash
npx tsx scripts/apply-phase4-schema.ts
```

### Apply presentation schema (slice 56a)

Creates `presentation_prompts`, `presentation_responses`, and `presentation_vocab_notes`, adds `presentation_prompt_id` and `presentation_step` to `course_sessions`, and updates session_type / activity / content_tags CHECK constraints. Apply in the Supabase SQL Editor, or via the MCP migration, then seed Paris.

The SQL file is `supabase/schema-phase5-presentation.sql`.

### Apply Zoom room URL (slice 58b)

Adds nullable `courses.zoom_url` (one Zoom room per group/month). Apply in the Supabase SQL Editor, or it is already applied via MCP on the live project.

The SQL file is `supabase/schema-slice-58b-zoom-url.sql`.

### Apply attendance override (slice 59)

Makes `session_attendance.first_opened_at` nullable and adds teacher INSERT/UPDATE RLS so Kyle can mark asistió / no asistió. Apply in the Supabase SQL Editor, or via the MCP migration.

The SQL file is `supabase/schema-slice-59-attendance.sql`.

### Seed classroom_level from Stripe

Sets `profiles.classroom_level` from the live Stripe price when the field is empty. Does not overwrite a teacher move. Run once after adding the classroom_level column.

```bash
npx tsx scripts/seed-classroom-level.ts
```

### Seed library products (slice 87)

Inserts the four unpublished $47 libraries (principiante, pre-intermedio, intermedio, pronunciación) if those names are missing. Does not create courses and does not overwrite a product Kyle already edited.

```bash
npx tsx scripts/seed-products.ts
```

**Cost / time / status:** Safe to re-run. Requires `supabase/migrations/20261010_slice87_multi_course_commerce.sql`.

### Restore alumni enrollments after Quitar

Puts cancelled or paused classroom students back on courses they attended. Use this when an old Quitar wiped every enrollment (PayPal / invited students). Does not set them active and does not add them to a new month.

```bash
npx tsx scripts/restore-alumni-enrollments.ts --email student@email.com
npx tsx scripts/restore-alumni-enrollments.ts --all
```

**Flags:** `--email` one student, `--all` anyone cancelled/paused with attendance and zero enrollments.

### Seed Phase 2.5 data

Applies Phase 2.5 seed data (sound videos) after `schema-phase2.5.sql` is run in the Supabase SQL Editor.

```bash
npx tsx scripts/seed-phase2.5.ts
```

### Probe Phase 4 tables

Quick check that the Phase 4 tables exist and have data. Useful for debugging.

```bash
npx tsx scripts/probe-phase4.ts
```

---

## Diagnostics

### Environment variable checks

All env-check tooling lives under `scripts/`:

| Script | When it runs | What it does |
|--------|--------------|--------------|
| `check-env.ts` | Before deploy (manual or CI) | Prints a grouped report; exits non-zero if a **required** var is missing |
| `check-env-startup.ts` | Server boot (via `src/instrumentation.ts`) | Logs missing vars to runtime logs; never crashes the server |
| `env-manifest.ts` | (imported by both) | Single source of truth for expected env vars |

**Predeploy check** (run before shipping):

```bash
npm run check-env
# or: npx tsx scripts/check-env.ts
```

Locally it reads `.env.local`. On Vercel/CI the real environment is already populated.

### Check auth redirect

Prints where a production magic link would send the user. Does not print the full token URL. Useful for debugging login issues.

```bash
npx tsx scripts/check-auth-redirect.ts
```

Students log in with an 8-digit code on `/login`. Magic links should not use the PKCE `/auth/callback?code=` flow: Gmail and Samsung/Chrome handoffs burn that code. After deploy, do this once in the Supabase dashboard:

1. Authentication → URL Configuration → Redirect URLs: add `https://learn.profekyle.com/auth/confirm**` (keep `/auth/callback` too).
2. Authentication → Emails → Magic Link template, replace the button URL with:

```html
<h2>Entra a Profe Kyle</h2>
<p>Escribe este código de 8 números en la app. Quédate en la misma pantalla. No hace falta abrir otro navegador:</p>
<p style="font-size:28px;letter-spacing:4px;"><strong>{{ .Token }}</strong></p>
<p>O, si el link se abre en este mismo teléfono, toca Entrar:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Entrar</a></p>
```

### Check Stripe schema

Confirms the `idx_subscription_periods_stripe_sub` index exists by attempting a duplicate insert of a throwaway period, then deleting it.

```bash
npx tsx scripts/check-stripe-schema.ts
```

### Verify a student import

Checks that a specific student was imported correctly (profile, enrollment, subscription period).

```bash
npx tsx scripts/verify-import.ts
```

---

## One-Off Scripts (already run, kept for reference)

### Merge gerund/infinitive error tags

Renames `gerund_after_preposition` in place to `gerunds_and_infinitives` (same id), re-points `negative_infinitive` UUID refs (`user_topic_evidence`, `student_missions`, `drill_items`, `content_tags`, mission events), rewrites name-keyed `learning_events` arrays, then deletes `negative_infinitive`. Run before `seed-knowledge-tags.ts` after the catalog merge.

```bash
npx tsx scripts/merge-gerund-infinitive-tags.ts
npx tsx scripts/seed-knowledge-tags.ts
```

**Status:** Run as part of the 2026-11-24 gerunds/infinitives merge. Idempotent if the survivor is already renamed and the loser is gone.

### Import Stripe subscribers

One-off import of existing live Stripe (ThriveCart) subscriptions. Creates classroom users and periods. Only active (still-paying) subs are enrolled in the current course.

```bash
npx tsx scripts/import-stripe-subscribers.ts
```

**Status:** Already run. Only needed again if new legacy subscribers need importing.

---

## Common Workflows

### Add a new story to the app (monthly process)

```bash
# 1. Seed the story (with AI answers if needed)
npx tsx scripts/seed-story.ts --slug <slug> --file "pre-int stories/Pre-Story-Name.md"

# 2. Annotate words
npx tsx scripts/annotate-story.ts --slug <slug>

# 3. Generate Práctica Coral IPA
npx tsx scripts/generate-coral-ipa.ts --slug <slug>

# 4. (Optional) Generate audio — Kyle records his own, drops MP3s into public/audio/stories/{slug}.mp3

# 5. (Optional) Propose content tags
npx tsx scripts/propose-content-tags.ts
```

Then go to the teacher dashboard on the website, create a session, pick the story, set the date, and paste the generated link in Zoom.

### Debug a student's access issue

```bash
# 1. Check env vars are set
npx tsx scripts/check-env.ts

# 2. Check where magic links redirect
npx tsx scripts/check-auth-redirect.ts

# 3. Verify the student's profile and enrollment
npx tsx scripts/verify-import.ts
```
