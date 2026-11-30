// Markers live in stories.body_text. Every tokenizer strips them here
// before comparing a token to words.text. Do not copy these regexes.

export const INLINE_MARKERS = [
  { marker: "__", tag: "u", re: /^__([^_]+)__$/ },
  { marker: "**", tag: "strong", re: /^\*\*([^*]+)\*\*$/ },
  { marker: "*", tag: "em", re: /^\*([^*]+)\*$/ },
] as const;

export type RichSegment =
  | { kind: "letter"; lines: string[] }
  | { kind: "plain"; line: string };

const LETTER_OPEN = "[[letter]]";
const LETTER_CLOSE = "[[/letter]]";

export function stripInlineMarkers(token: string): {
  text: string;
  styles: string[];
} {
  for (const spec of INLINE_MARKERS) {
    const match = token.match(spec.re);
    if (match?.[1]) return { text: match[1], styles: [spec.tag] };
  }
  return { text: token, styles: [] };
}

export function inlineMarkClass(styles: readonly string[]): string {
  return styles
    .map((style) =>
      style === "strong"
        ? "word-bold"
        : style === "em"
          ? "word-italic"
          : style === "u"
            ? "word-underline"
            : ""
    )
    .filter(Boolean)
    .join(" ");
}

export function isLetterOpen(line: string): boolean {
  return line.trim() === LETTER_OPEN;
}

export function isLetterClose(line: string): boolean {
  return line.trim() === LETTER_CLOSE;
}

function stripLineTokens(line: string): string {
  return line
    .split(/(\s+)/)
    .map((part) =>
      part.length === 0 || /^\s+$/.test(part) ? part : stripInlineMarkers(part).text
    )
    .join("");
}

/** Letter fences removed. Inline markers stripped per token. Blank lines stay. */
export function richPlainText(bodyText: string): string {
  const lines: string[] = [];
  for (const line of bodyText.split("\n")) {
    if (isLetterOpen(line) || isLetterClose(line)) continue;
    lines.push(line.trim() ? stripLineTokens(line) : line);
  }
  return lines.join("\n");
}

/**
 * Inline markers stay in the segment text. The renderer strips per token.
 * Plain blank lines drop unless preserveBlankLines (song stanzas).
 * Letter blocks keep their non-empty lines only.
 */
export function parseRichBody(
  bodyText: string,
  options?: { preserveBlankLines?: boolean }
): RichSegment[] {
  const segments: RichSegment[] = [];
  let letter: string[] | null = null;

  const flushLetter = () => {
    if (!letter) return;
    segments.push({
      kind: "letter",
      lines: letter.filter((line) => line.trim()),
    });
    letter = null;
  };

  for (const line of bodyText.split("\n")) {
    if (letter) {
      if (isLetterClose(line)) flushLetter();
      else letter.push(line);
      continue;
    }
    if (isLetterOpen(line)) {
      letter = [];
      continue;
    }
    if (!line.trim() && !options?.preserveBlankLines) continue;
    segments.push({ kind: "plain", line });
  }
  flushLetter();
  return segments;
}
