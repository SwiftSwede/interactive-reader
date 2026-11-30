# Rich Text + Letter Font in Story Body (Cursor prompt)

## Problem

Kyle formats stories in Google Docs: bold, underline, italic, and a different font
for special blocks (e.g. the letter to Santa at the end of
`santas-exceptionally-good-list`). When the text is seeded, the web app renders
plain text only: no bold/underline/italic, no font switch.

## Goal

Support three inline styles and one styled block in `stories.body_text`, WITHOUT
breaking word alignment (tooltips + karaoke).

## The one rule that must never break

`InteractiveStory.tsx` renders each whitespace-token of `body_text` and matches it
against the `words` table by normalized text equality (token norm === word.text
norm, with curly-quote normalization). If markers like `**` stay inside tokens,
every matched word after the first marker silently loses its tooltip and the
karaoke highlight drifts.

Therefore: **markers live in body_text, but every tokenizer in the codebase strips
them identically before comparing/annotating.** One shared implementation, zero
duplicated regexes.

## Conventions (stored in body_text)

Inline (never span a whitespace boundary, so markers never split tokens):

- `**bold**` (Google Docs bold)
- `*italic*` (Google Docs italic)
- `__underline__` (Google Docs underline)

Block (own line, exact match after trim):

- `[[letter]]` opens the letter block, `[[/letter]]` closes it.
  Lines inside render with the letter styling (different font), each non-empty
  line as its own paragraph, left indent preserved via CSS (text-indent), not
  tabs.

Example for santas-exceptionally-good-list: the `Dear Santa,` line through
`Jesse` gets wrapped in `[[letter]]` / `[[/letter]]`.

## Implementation

### 1. New module `src/lib/rich-text.ts`

Single source of truth:

```ts
export const INLINE_MARKERS = [
  { marker: "__", tag: "u", re: /^__([^_]+)__$/ },   // test underline FIRST
  { marker: "**", tag: "strong", re: /^\*\*([^*]+)\*\*$/ },
  { marker: "*", tag: "em", re: /^\*([^*]+)\*$/ },
] as const;

// Full-marker strip: "**really**" -> { text: "really", styles: ["strong"] }
export function stripInlineMarkers(token: string): { text: string; styles: string[] };

// Block detection: paragraph === "[[letter]]" / "[[/letter]]"
export function isLetterOpen(line: string): boolean;
export function isLetterClose(line: string): boolean;

// Body -> segments for the renderer:
// [{ kind: "letter", lines: string[] } | { kind: "plain", line: string }]
// Inline markers are kept in the segment text; the renderer strips per token.
export function parseRichBody(bodyText: string): RichSegment[];

// Fully cleaned text (no [[letter]] lines, no inline markers) — THE canonical
// plain text of the story. Everything that tokenizes body text uses this.
export function richPlainText(bodyText: string): string;
```

Rules:

- A token strips at most one marker pair (tokens never nest in Kyle's text);
  `***` alone on a line is a movie-talk scene break and must NOT be stripped
  (guard: regexes require inner content, and scene-break detection runs before
  token stripping anyway).
- `richPlainText` removes `[[letter]]`/`[[/letter]]` lines entirely and strips
  inline markers from every remaining token.

### 2. `InteractiveStory.tsx`

- Parse once with `parseRichBody(bodyText)`; render segments. Letter segments
  render in `<div className="story-letter">` blocks; each line is a `<p>` with
  the same token/tooltip pipeline as normal paragraphs (wordPosition advances
  identically — letter lines consume word positions exactly like today).
- Per token: use `stripInlineMarkers(token)`; render `text`, apply the styles as
  classes (`word-bold`, `word-italic`, `word-underline` or plain
  `<strong>/<em>/<u>` spans), and compare `text` (NOT the raw token) to
  `word.text` in the `unannotated` check.
- Paragraph filter: today `bodyText.split("\n").filter(p => p.trim())` drops
  blank lines. Keep that for plain segments; letter segments keep their internal
  non-empty lines as separate paragraphs.

### 3. `annotate-story.ts`

- The chunk text sent to the LLM and the tokenized alignment stream must both be
  derived from `richPlainText(body)` (import from a shared location or duplicate
  the exact regexes and add a comment pointing at `src/lib/rich-text.ts` — the
  script is tsx, so importing from src/lib is fine).
- The dialogue spoken-stream handling stays as is; rich-text stripping composes
  BEFORE speaker-prefix stripping.

### 4. Sentence highlighting + simulations

- `src/lib/sentence-highlight.ts` consumers and
  `scripts/karaoke-render-simulation.py`: both must see `richPlainText`-equivalent
  text. For the Python script, port the three strip regexes + the letter-line
  removal (keep them in sync; the script is the verification oracle).

### 5. Styling

- `story-letter` class: serif/handwriting font distinct from the system story
  font (suggest Georgia or 'Caveat' if a handwriting look is wanted; decide by
  eye), slightly larger line-height, left margin/text-indent for the indented
  lines, subtle background or border-left is optional (design taste: keep it
  quiet).
- No dark-mode-specific colors; inherit text color.

### 6. Tests

- `src/lib/rich-text.test.ts`: strip cases (bold/italic/underline/combined
  order), scene-break non-stripping, letter block parsing, `richPlainText` on a
  mini body.
- Extend the alignment simulation: after changes, run
  `python3 scripts/karaoke-render-simulation.py santas-exceptionally-good-list`
  and require `excluded: 0`.

## Rollout for santas-exceptionally-good-list

1. Ship the feature (no re-annotation needed: current body has no markers, so
   the words table is already marker-free).
2. PATCH `stories.body_text` (id d022f680-028e-4a7c-9af6-ca57e823da61) to wrap
   the letter block in `[[letter]]` / `[[/letter]]`. Token stream is unchanged,
   so words/positions stay valid.
3. Re-run the karaoke simulation + a manual tooltip sanity check on the page.

## Out of scope

- Rich-text in questions, coral, word notes.
- A visual editor for markers (Kyle edits body_text via the teacher editor /
  Supabase dashboard with plain markers).
