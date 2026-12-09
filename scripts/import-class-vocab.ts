// Import a Hermes class-vocab JSON into flashcard_items (origin class_vocab).
//
//   npx tsx scripts/import-class-vocab.ts --file batch.json
//   npx tsx scripts/import-class-vocab.ts --file batch.json --dry-run
//
// Each row: { word, spanish, sentence, format: "cloze" | "sentence_translation",
// session: { session_id } | { course_id, date }, source?: "lesson" | "conversation" }.
// An empty sentence is filled from the lesson story. A sentence that is present stays as written.
// Idempotent. A row Kyle already quit (active false) stays inactive.
// A bad row is logged and skipped. Nothing else in the file is rolled back.

import { readFile } from "node:fs/promises";
import { config } from "dotenv";
config({ path: ".env.local", override: true });

import { createAdminClient } from "../src/lib/supabase/admin";
import {
  insertClassDraft,
  materializeImportRow,
  parseImportPayload,
} from "../src/lib/class-vocab";

const DRY_RUN = process.argv.includes("--dry-run");

function fileArg(): string {
  const index = process.argv.indexOf("--file");
  const value = index >= 0 ? process.argv[index + 1] : "";
  if (!value || value.startsWith("--")) {
    throw new Error("Pasa --file con la ruta del JSON.");
  }
  return value;
}

async function main() {
  const raw = await readFile(fileArg(), "utf8");
  const payload = parseImportPayload(JSON.parse(raw) as unknown);
  for (const error of payload.errors) console.log(error);
  if (payload.rows.length === 0) {
    console.log("No hay filas para importar.");
    return;
  }

  const admin = createAdminClient();
  const totals = { added: 0, exists: 0, hidden: 0, skipped: 0 };
  const cache = new Map<string, { bodyText: string; kind: "story" | "dialogue" | "movie_talk" | "song" } | null>();
  for (const [index, row] of payload.rows.entries()) {
    const where = `Fila ${index + 1}`;
    const prepared = await materializeImportRow(admin, row, cache);
    if (!prepared.ok) {
      totals.skipped += 1;
      console.log(`${where}: ${prepared.error}`);
      continue;
    }
    if (DRY_RUN) {
      totals.added += 1;
      console.log(
        `${where}: ${prepared.draft.format} "${prepared.draft.surface}" -> ${prepared.sessionId} (${prepared.contentSource})`,
      );
      continue;
    }
    const status = await insertClassDraft(admin, {
      sessionId: prepared.sessionId,
      draft: prepared.draft,
      contentSource: row.source,
      stampSource: row.source ?? "lesson",
    });
    totals[status] += 1;
  }

  console.log(
    DRY_RUN
      ? `Dry run: ${totals.added} listas, ${totals.skipped} omitidas.`
      : `Añadidas ${totals.added}. Ya estaban ${totals.exists}. Quitadas ${totals.hidden}. Omitidas ${totals.skipped}.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "No pude importar.";
  console.error(message);
  process.exitCode = 1;
});
