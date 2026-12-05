import {
  sentenceIdsForSpokenTokens,
  spokenTokenLines,
  type SentenceHighlightKind,
} from "@/lib/sentence-highlight";

// Pure helpers for the word-sheet plus. The tooltip preview and the server
// action both call these, so the card a student confirms is the card stored.

export type CaptureCard = {
  sentence: string;
  /** Text before the target, including any opening punctuation on it. */
  before: string;
  /** The surface form as it appears in the sentence: the accepted answer. */
  target: string;
  /** Text after the target, including any closing punctuation on it. */
  after: string;
  clozeText: string;
  /** `target`, plus ` / ` and the joined order for a split phrasal verb with a noun object. */
  answer: string;
  /** Words inside a split expression the student can't guess ("all my toys" in "put all my toys away"). */
  object: string | null;
};

// An object pronoun only goes between verb and particle: "turn it off", never
// "turn off it". A noun object goes either way.
const OBJECT_PRONOUNS = new Set([
  "it", "them", "him", "her", "me", "us", "you",
  "this", "that", "these", "those",
]);

const EDGE_START = /^[^\p{L}\p{N}]+/u;
const EDGE_END = /[^\p{L}\p{N}]+$/u;

function straightenQuotes(value: string): string {
  return value
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"');
}

/** Case and the final period stay; spacing and curly quotes do not count. */
export function sentenceKey(sentence: string): string {
  return straightenQuotes(sentence).replace(/\s+/g, " ").trim();
}

export function surfaceKey(surface: string): string {
  return straightenQuotes(surface)
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("en");
}

export function captureKind(kind: string | null | undefined): SentenceHighlightKind {
  return kind === "dialogue" || kind === "movie_talk" || kind === "song"
    ? kind
    : "story";
}

/**
 * The tapped word (or expression span) inside its sentence, blanked.
 * `positions` are the word positions of the expression, or just the tapped
 * word. Positions outside the tapped word's sentence are ignored; a separable
 * phrasal verb blanks the whole span between its first and last word.
 */
export function buildCaptureCard(input: {
  bodyText: string;
  kind: SentenceHighlightKind;
  tappedPosition: number;
  positions: readonly number[];
}): CaptureCard | null {
  const lines = spokenTokenLines(input.bodyText, input.kind);
  const tokens = lines.flatMap((line) => line.tokens);
  const ids = sentenceIdsForSpokenTokens(lines);
  const sentenceId = ids[input.tappedPosition];
  if (sentenceId === undefined) return null;

  const sentencePositions: number[] = [];
  ids.forEach((id, position) => {
    if (id === sentenceId) sentencePositions.push(position);
  });
  if (sentencePositions.length === 0) return null;
  const first = sentencePositions[0]!;
  const last = sentencePositions[sentencePositions.length - 1]!;

  const inSentence = [input.tappedPosition, ...input.positions].filter(
    (position) => position >= first && position <= last,
  );
  const spanStart = Math.min(...inSentence);
  const spanEnd = Math.max(...inSentence);

  const spanTokens = tokens.slice(spanStart, spanEnd + 1);
  const firstToken = spanTokens[0] ?? "";
  const lead = firstToken.match(EDGE_START)?.[0] ?? "";
  const lastToken = spanTokens[spanTokens.length - 1] ?? "";
  const trail = lastToken.match(EDGE_END)?.[0] ?? "";

  let target: string;
  let answer: string;
  let object: string | null = null;
  if (spanTokens.length === 1) {
    if (lead.length + trail.length >= firstToken.length) return null;
    target = firstToken.slice(lead.length, firstToken.length - trail.length);
    answer = target;
  } else {
    const core = [...spanTokens];
    core[0] = firstToken.slice(lead.length);
    core[core.length - 1] = lastToken.slice(0, lastToken.length - trail.length);
    target = core.join(" ").trim();
    answer = target;

    const phraseSet = new Set(inSentence);
    const phrase: string[] = [];
    const gap: string[] = [];
    core.forEach((token, offset) => {
      (phraseSet.has(spanStart + offset) ? phrase : gap).push(token);
    });
    const pronounOnly =
      gap.length === 1 && OBJECT_PRONOUNS.has(gap[0]!.toLocaleLowerCase("en"));
    if (gap.length > 0 && phrase.length > 0) {
      object = gap.join(" ").trim() || null;
      if (!pronounOnly) answer = `${target} / ${[...phrase, ...gap].join(" ").trim()}`;
    }
  }
  if (!target) return null;

  const beforeTokens = tokens.slice(first, spanStart);
  const afterTokens = tokens.slice(spanEnd + 1, last + 1);
  const before = `${beforeTokens.join(" ")}${beforeTokens.length > 0 ? " " : ""}${lead}`;
  const after = `${trail}${afterTokens.length > 0 ? " " : ""}${afterTokens.join(" ")}`;

  return {
    sentence: `${before}${target}${after}`,
    before,
    target,
    after,
    clozeText: `${before}___${after}`,
    answer,
    object,
  };
}
