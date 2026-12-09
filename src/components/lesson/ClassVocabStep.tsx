"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import MicroExplanation from "@/components/MicroExplanation";
import type { ClassVocabCard } from "@/lib/class-vocab";
import {
  classVocabIdsToSave,
  classVocabSourceLabel,
  toggleClassVocabPick,
} from "@/lib/class-vocab";
import {
  convertExamVocab,
  convertPresentationVocab,
  hideClassVocab,
  importClassVocabJson,
  saveClassVocabCards,
} from "@/app/class-vocab/actions";

const CALLOUT = "El vocabulario de esta clase, listo para tus tarjetas.";

export default function ClassVocabStep({
  sessionId,
  storyId = null,
  cards: initialCards,
  mode,
  convert = null,
}: {
  sessionId: string;
  storyId?: string | null;
  cards: ClassVocabCard[];
  mode: "student" | "teacher";
  convert?: "presentation" | "exam" | null;
}) {
  const [cards, setCards] = useState(initialCards);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [json, setJson] = useState("");
  const [busy, setBusy] = useState<"add" | "import" | "convert" | null>(null);

  async function save(ids: string[]) {
    if (ids.length === 0 || busy) return;
    setError("");
    setBusy("add");
    const result = await saveClassVocabCards({ sessionId, itemIds: ids, storyId });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const saved = new Set(ids);
    setCards((current) =>
      current.map((card) => (saved.has(card.id) ? { ...card, saved: true } : card)),
    );
    setPicked((current) => {
      const next = new Set(current);
      for (const id of ids) next.delete(id);
      return next;
    });
  }

  async function remove(id: string) {
    if (busy) return;
    setError("");
    setBusy("add");
    const result = await hideClassVocab({ sessionId, itemId: id });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCards((current) => current.filter((card) => card.id !== id));
  }

  async function runConvert() {
    if (!convert || busy) return;
    setError("");
    setNotice("");
    setBusy("convert");
    const result =
      convert === "presentation"
        ? await convertPresentationVocab({ sessionId })
        : await convertExamVocab({ sessionId });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setNotice(
      `${result.added} añadidas. ${result.exists} ya estaban. ${result.skipped} sin frase.`,
    );
    window.location.reload();
  }

  async function runImport() {
    if (busy) return;
    setError("");
    setNotice("");
    setBusy("import");
    const result = await importClassVocabJson({ sessionId, json });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const detail = result.errors[0] ? ` ${result.errors[0]}` : "";
    setNotice(`${result.added} añadidas. ${result.skipped} omitidas.${detail}`);
    if (result.added > 0) window.location.reload();
  }

  const toSave = classVocabIdsToSave(picked, cards);

  return (
    <section className="space-y-3" aria-label="Vocabulario de la clase">
      {mode === "student" ? (
        <MicroExplanation dismissKey="class-vocab-step" text={CALLOUT} />
      ) : null}

      {mode === "teacher" && convert ? (
        <div className="flex min-h-11 items-center justify-end">
          <ActionButton
            variant="secondary"
            state={busy === "convert" ? "pending" : "idle"}
            pendingLabel="Añadiendo..."
            onClick={() => void runConvert()}
          >
            Añadir al vocabulario de la clase
          </ActionButton>
        </div>
      ) : null}

      {mode === "teacher" ? (
        <div>
          <button
            type="button"
            className="min-h-11 text-label-md text-text-secondary hover:text-text-primary"
            aria-expanded={importOpen}
            onClick={() => setImportOpen((open) => !open)}
          >
            {importOpen ? "Ocultar JSON" : "Importar JSON"}
          </button>
          {importOpen ? (
            <div className="mt-2">
              <label className="sr-only" htmlFor="class-vocab-json">
                JSON del vocabulario
              </label>
              <textarea
                id="class-vocab-json"
                value={json}
                onChange={(event) => setJson(event.target.value)}
                rows={6}
                className="w-full rounded-card border border-paper-line bg-surface p-3 text-label-md text-text-primary focus:border-2 focus:border-accent focus:outline-none"
              />
              <ActionButton
                className="mt-2"
                variant="secondary"
                state={busy === "import" ? "pending" : "idle"}
                pendingLabel="Importando..."
                onClick={() => void runImport()}
              >
                Importar
              </ActionButton>
            </div>
          ) : null}
        </div>
      ) : null}

      {notice ? (
        <p className="text-label-md text-text-secondary" role="status">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="text-label-md text-text-secondary" role="alert">
          {error}
        </p>
      ) : null}

      {cards.length === 0 ? (
        <p className="text-label-md text-text-secondary">
          Todavía no hay vocabulario de esta clase.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {cards.map((card) => {
            const titleLang =
              card.format === "translation" && card.surface === card.spanish ? "es" : "en";
            const selected = picked.has(card.id) && !card.saved;
            const sourceLabel = mode === "teacher" ? classVocabSourceLabel(card.contentSource) : null;
            return (
              <li
                key={card.id}
                className="rounded-card border border-paper-line bg-surface p-4 hover:bg-surface-hover"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-story-body text-text-primary" lang={titleLang}>
                      {card.surface}
                    </p>
                    {card.spanish !== card.surface ? (
                      <p className="mt-1 text-label-md text-text-secondary" lang="es">
                        {card.spanish}
                      </p>
                    ) : null}
                    {card.sentence !== card.surface ? (
                      <p className="mt-1 text-label-sm text-text-muted" lang="en">
                        {card.sentence}
                      </p>
                    ) : null}
                    {sourceLabel ? (
                      <p className="mt-1 text-label-sm text-text-muted">{sourceLabel}</p>
                    ) : null}
                    {mode === "student" && card.saved ? (
                      <p className="mt-2 flex items-center gap-1 text-label-sm text-text-secondary" role="status">
                        <Check size={16} className="text-success" aria-hidden />
                        Ya está en tus tarjetas.
                      </p>
                    ) : null}
                  </div>
                  {mode === "student" ? (
                    <button
                      type="button"
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card border ${
                        card.saved
                          ? "border-success bg-success-bg"
                          : selected
                            ? "border-accent bg-accent-softer"
                            : "border-paper-line bg-surface hover:border-accent"
                      }`}
                      aria-pressed={card.saved || selected}
                      aria-label={
                        card.saved
                          ? `${card.surface} ya está en tus tarjetas`
                          : selected
                            ? `Quitar ${card.surface} de la selección`
                            : `Seleccionar ${card.surface}`
                      }
                      disabled={card.saved || busy !== null}
                      onClick={() =>
                        setPicked((current) => toggleClassVocabPick(current, card.id, card.saved))
                      }
                    >
                      {card.saved ? (
                        <Check size={18} className="text-success" aria-hidden />
                      ) : selected ? (
                        <Check size={18} className="text-accent" aria-hidden />
                      ) : null}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="min-h-11 shrink-0 px-2 text-label-md text-text-secondary hover:text-text-primary disabled:opacity-60"
                      disabled={busy !== null}
                      onClick={() => void remove(card.id)}
                    >
                      Quitar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {mode === "student" && cards.length > 0 ? (
        <ActionButton
          className="w-full"
          variant="primary"
          state={busy === "add" ? "pending" : "idle"}
          pendingLabel="Agregando..."
          disabled={toSave.length === 0}
          onClick={() => void save(toSave)}
        >
          Agregar a mis tarjetas
        </ActionButton>
      ) : null}
    </section>
  );
}
