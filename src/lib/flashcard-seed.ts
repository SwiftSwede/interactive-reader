import { sentenceKey, surfaceKey } from "@/lib/flashcard-capture";
import type { ParsedDrillFile } from "@/lib/parse-drill-content";

// Row builders for scripts/seed-flashcards.ts. Pure so the shapes the CHECKs
// demand (error_shape, deck_shape) are covered by tests, not by a live run.

export const MCW_DECK_SLUG = "mcw-beginner";

export type ErrorTagSeedRow = {
  origin: "error_tag";
  surface: string;
  surface_key: string;
  sentence_text: string;
  sentence_key: string;
  level: "pre_int" | "int";
  tag_id: string;
  content: { text: string; answer: string };
  active: true;
};

export type DeckSeedRow = {
  origin: "deck";
  surface: string;
  surface_key: string;
  deck_slug: string;
  content: { image?: string; audio?: string };
  active: true;
};

export type DeckEntry = {
  word: string;
  spanish?: string | null;
  image?: string | null;
  audio?: string | null;
};

/** Cloze lines with a blank become cards. A choose-the-English line has none. */
export function errorTagSeedRows(parsed: ParsedDrillFile, tagId: string): ErrorTagSeedRow[] {
  return parsed.clozes
    .filter((cloze) => cloze.text.includes("___") && cloze.answer.trim())
    .map((cloze) => {
      const answer = cloze.answer.trim();
      const firstAnswer = answer.split(" / ")[0]!.trim();
      return {
        origin: "error_tag",
        surface: firstAnswer,
        surface_key: surfaceKey(firstAnswer),
        sentence_text: cloze.text.replace("___", firstAnswer),
        sentence_key: sentenceKey(cloze.text),
        level: cloze.level,
        tag_id: tagId,
        content: { text: cloze.text, answer },
        active: true,
      };
    });
}

/** One row per distinct word; the first entry for a repeated word wins. */
export function deckSeedRows(entries: readonly DeckEntry[], deckSlug: string): DeckSeedRow[] {
  const seen = new Set<string>();
  const rows: DeckSeedRow[] = [];
  for (const entry of entries) {
    const surface = entry.word.trim();
    const key = surfaceKey(surface);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const content: DeckSeedRow["content"] = {};
    if (entry.image) content.image = entry.image;
    if (entry.audio) content.audio = entry.audio;
    rows.push({
      origin: "deck",
      surface,
      surface_key: key,
      deck_slug: deckSlug,
      content,
      active: true,
    });
  }
  return rows;
}
