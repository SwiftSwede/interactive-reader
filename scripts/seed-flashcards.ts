// Seed shared flashcard content (Slice 101).
//
//   npx tsx scripts/seed-flashcards.ts            # write
//   npx tsx scripts/seed-flashcards.ts --dry-run  # counts only
//
// Two sources:
//   1. Error-family cloze lines in docs/drill-content/*.md -> origin=error_tag
//      (one item per tag + level + sentence). Lines without a blank are skipped.
//   2. scripts/mcw-beginner-words.json -> origin=deck, deck_slug=mcw-beginner.
//      Spanish stays empty. Not served to anyone yet (beginner routing is parked).
//
// Column ownership (ADR 012):
//   Owns:   origin, surface, surface_key, sentence_text, sentence_key, level,
//           tag_id, deck_slug, content (error cards: text/answer; deck: image/audio).
//   Never:  spanish (Kyle fills it later), active after insert (a teacher may
//           switch a card off), word_id, captured_word rows, flashcard_state.
// Idempotent: matches existing rows by their unique key and only updates owned
// columns that changed. Never deletes. Tags must exist; never invents one.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
config({ path: ".env.local", override: true });

import { createAdminClient } from "../src/lib/supabase/admin";
import { parseDrillMarkdown } from "../src/lib/parse-drill-content";
import {
  MCW_DECK_SLUG,
  deckSeedRows,
  errorTagSeedRows,
  type DeckEntry,
  type DeckSeedRow,
  type ErrorTagSeedRow,
} from "../src/lib/flashcard-seed";

const DRY_RUN = process.argv.includes("--dry-run");
const INSERT_BATCH = 200;

type Admin = ReturnType<typeof createAdminClient>;

type Tally = { inserted: number; updated: number; unchanged: number };

function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`)
    .join(",")}}`;
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function resolveErrorTagId(admin: Admin, name: string, label: string): Promise<string> {
  const { data, error } = await admin
    .from("error_tags")
    .select("id")
    .eq("name", name)
    .maybeSingle();
  if (error) fail(`${label}: error_tags lookup failed: ${error.message}`);
  if (!data) {
    fail(
      `${label}: tag "${name}" not found in error_tags. Run npx tsx scripts/seed-knowledge-tags.ts first.`,
    );
  }
  return data.id as string;
}

async function seedErrorTagFile(admin: Admin, rows: ErrorTagSeedRow[], tagId: string, label: string): Promise<Tally> {
  const tally: Tally = { inserted: 0, updated: 0, unchanged: 0 };
  const { data, error } = await admin
    .from("flashcard_items")
    .select("id, level, sentence_key, surface, surface_key, sentence_text, content")
    .eq("origin", "error_tag")
    .eq("tag_id", tagId);
  if (error) fail(`${label}: existing-row lookup failed: ${error.message}`);

  type Existing = {
    id: string;
    level: string;
    sentence_key: string;
    surface: string;
    surface_key: string;
    sentence_text: string | null;
    content: Record<string, unknown> | null;
  };
  const existing = new Map(
    ((data ?? []) as Existing[]).map((row) => [`${row.level}|${row.sentence_key}`, row]),
  );

  for (const row of rows) {
    const match = existing.get(`${row.level}|${row.sentence_key}`);
    if (!match) {
      tally.inserted += 1;
      if (DRY_RUN) continue;
      const { error: insertError } = await admin.from("flashcard_items").insert(row);
      if (insertError) fail(`${label}: insert failed: ${insertError.message}`);
      continue;
    }
    const same =
      match.surface === row.surface &&
      match.surface_key === row.surface_key &&
      match.sentence_text === row.sentence_text &&
      stableJson(match.content ?? {}) === stableJson(row.content);
    if (same) {
      tally.unchanged += 1;
      continue;
    }
    tally.updated += 1;
    if (DRY_RUN) continue;
    const { error: updateError } = await admin
      .from("flashcard_items")
      .update({
        surface: row.surface,
        surface_key: row.surface_key,
        sentence_text: row.sentence_text,
        content: row.content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", match.id);
    if (updateError) fail(`${label}: update failed: ${updateError.message}`);
  }
  return tally;
}

async function seedErrorTagCards(admin: Admin): Promise<Tally> {
  const dir = path.join(process.cwd(), "docs/drill-content");
  const names = (await readdir(dir)).filter((name) => name.endsWith(".md")).sort();
  const total: Tally = { inserted: 0, updated: 0, unchanged: 0 };

  for (const name of names) {
    const parsed = parseDrillMarkdown(await readFile(path.join(dir, name), "utf8"), name);
    if (parsed.tagType !== "error") continue;
    const tagId = await resolveErrorTagId(admin, parsed.tagName, name);
    const rows = errorTagSeedRows(parsed, tagId);
    const tally = await seedErrorTagFile(admin, rows, tagId, name);
    console.log(
      `${name}: ${rows.length} cards (inserted ${tally.inserted}, updated ${tally.updated}, unchanged ${tally.unchanged})`,
    );
    total.inserted += tally.inserted;
    total.updated += tally.updated;
    total.unchanged += tally.unchanged;
  }
  return total;
}

async function seedDeck(admin: Admin, rows: DeckSeedRow[], deckSlug: string): Promise<Tally> {
  const tally: Tally = { inserted: 0, updated: 0, unchanged: 0 };
  const { data, error } = await admin
    .from("flashcard_items")
    .select("id, surface_key, content")
    .eq("origin", "deck")
    .eq("deck_slug", deckSlug);
  if (error) fail(`${deckSlug}: existing-row lookup failed: ${error.message}`);

  type Existing = { id: string; surface_key: string; content: Record<string, unknown> | null };
  const existing = new Map(((data ?? []) as Existing[]).map((row) => [row.surface_key, row]));

  const toInsert: DeckSeedRow[] = [];
  for (const row of rows) {
    const match = existing.get(row.surface_key);
    if (!match) {
      toInsert.push(row);
      continue;
    }
    if (stableJson(match.content ?? {}) === stableJson(row.content)) {
      tally.unchanged += 1;
      continue;
    }
    tally.updated += 1;
    if (DRY_RUN) continue;
    const { error: updateError } = await admin
      .from("flashcard_items")
      .update({ content: row.content, updated_at: new Date().toISOString() })
      .eq("id", match.id);
    if (updateError) fail(`${deckSlug}: update failed: ${updateError.message}`);
  }

  tally.inserted = toInsert.length;
  if (!DRY_RUN) {
    for (let start = 0; start < toInsert.length; start += INSERT_BATCH) {
      const batch = toInsert.slice(start, start + INSERT_BATCH);
      const { error: insertError } = await admin.from("flashcard_items").insert(batch);
      if (insertError) fail(`${deckSlug}: insert failed: ${insertError.message}`);
    }
  }
  return tally;
}

async function main() {
  const admin = createAdminClient();
  if (DRY_RUN) console.log("Dry run: no writes.");

  const errorTotal = await seedErrorTagCards(admin);
  console.log(
    `Error-tag cards: inserted ${errorTotal.inserted}, updated ${errorTotal.updated}, unchanged ${errorTotal.unchanged}`,
  );

  const entries = JSON.parse(
    await readFile(path.join(process.cwd(), "scripts/mcw-beginner-words.json"), "utf8"),
  ) as DeckEntry[];
  const deckRows = deckSeedRows(entries, MCW_DECK_SLUG);
  const deckTotal = await seedDeck(admin, deckRows, MCW_DECK_SLUG);
  console.log(
    `${MCW_DECK_SLUG}: ${deckRows.length} words (inserted ${deckTotal.inserted}, updated ${deckTotal.updated}, unchanged ${deckTotal.unchanged})`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
