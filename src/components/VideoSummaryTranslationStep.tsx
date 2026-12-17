"use client";

import { useEffect, useRef, useState } from "react";
import { examNoFill } from "@/components/exam/no-fill";
import posthog from "posthog-js";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  saveVideoSummaryTranslation,
  markParagraphReady,
} from "@/app/lesson/[slug]/video-summary-actions";
import { addClassVocabFromSelection } from "@/app/class-vocab/actions";
import {
  HighlightedText,
  TeachingNoteLightbox,
  TeachingNoteMenu,
  type TeachingNoteAnchor,
} from "@/components/VideoSummaryTeachingNote";
import { notesOnSide } from "@/lib/video-summary-notes";
import type {
  VideoSummaryNoteSide,
  VideoSummaryParagraph,
  VideoSummaryTeachingNote,
} from "@/types";

export default function VideoSummaryTranslationStep({
  storyId,
  sessionId,
  isTeacher,
  live,
  paragraphs: initialParagraphs,
  englishCheatSheet,
  notes: initialNotes,
}: {
  storyId: string;
  sessionId: string;
  isTeacher: boolean;
  live: boolean;
  paragraphs: VideoSummaryParagraph[];
  englishCheatSheet: string[];
  notes: VideoSummaryTeachingNote[];
}) {
  const [paragraphs, setParagraphs] = useState(initialParagraphs);
  const [notes, setNotes] = useState(initialNotes);
  const [cheatOpen, setCheatOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {};
    for (const row of initialParagraphs) {
      next[row.id] = row.englishTranslation ?? "";
    }
    return next;
  });
  const [noteMenu, setNoteMenu] = useState<{
    position: number;
    selectedText: string;
    textSide: VideoSummaryNoteSide;
    rect: TeachingNoteAnchor;
    fieldId?: string;
    offsetX?: number;
    offsetY?: number;
    allowVocab?: boolean;
  } | null>(null);
  const [pendingEnglish, setPendingEnglish] = useState<{
    position: number;
    word: string;
    paragraph: string;
  } | null>(null);
  const [vocabNotice, setVocabNotice] = useState("");
  const noteRootRef = useRef<HTMLDivElement>(null);
  const [viewNote, setViewNote] = useState<VideoSummaryTeachingNote | null>(
    null
  );
  const started = useRef<Set<string>>(new Set());
  const saveTimer = useRef<number | null>(null);
  const [markingId, setMarkingId] = useState<string | null>(null);

  async function handleListo(paragraphId: string) {
    if (markingId) return;
    setMarkingId(paragraphId);
    const result = await markParagraphReady(paragraphId);
    setMarkingId(null);
    if (!result.ok) return;
    if (posthog.__loaded) {
      posthog.capture("translation_paragraph_marked_ready", {
        paragraph_position: paragraphs.find((item) => item.id === paragraphId)
          ?.position,
      });
    }
    setParagraphs((current) =>
      current.map((item) =>
        item.id === paragraphId
          ? { ...item, translationCompletedAt: new Date().toISOString() }
          : item
      )
    );
  }

  useEffect(() => {
    if (isTeacher) return;
    const supabase = createClient();
    const apply = (row: {
      id?: string;
      english_translation?: string | null;
      translation_started_at?: string | null;
      translation_completed_at?: string | null;
      position?: number;
    }) => {
      if (!row.id) return;
      setParagraphs((current) =>
        current.map((item) =>
          item.id === row.id
            ? {
                ...item,
                englishTranslation: row.english_translation ?? item.englishTranslation,
                translationStartedAt:
                  row.translation_started_at ?? item.translationStartedAt,
                translationCompletedAt:
                  row.translation_completed_at ?? item.translationCompletedAt,
              }
            : item
        )
      );
    };
    const channel = supabase
      .channel(`video-summary-${storyId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "video_summary_paragraphs",
          filter: `story_id=eq.${storyId}`,
        },
        (payload) => apply(payload.new as never)
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "video_summary_teaching_notes",
          filter: `course_session_id=eq.${sessionId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            story_id: string;
            course_session_id: string;
            paragraph_position: number;
            selected_text: string;
            note: string;
            note_type: VideoSummaryTeachingNote["noteType"];
            text_side?: string;
            created_by: string;
            created_at: string;
          };
          setNotes((current) =>
            current.some((item) => item.id === row.id)
              ? current
              : [
                  ...current,
                  {
                    id: row.id,
                    storyId: row.story_id,
                    courseSessionId: row.course_session_id,
                    paragraphPosition: row.paragraph_position,
                    selectedText: row.selected_text,
                    note: row.note,
                    noteType: row.note_type,
                    textSide: row.text_side === "english" ? "english" : "spanish",
                    createdBy: row.created_by,
                    createdAt: row.created_at,
                  },
                ]
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "video_summary_teaching_notes",
          filter: `course_session_id=eq.${sessionId}`,
        },
        (payload) => {
          const id = (payload.old as { id?: string } | null)?.id;
          if (!id) return;
          setNotes((current) => current.filter((item) => item.id !== id));
        }
      )
      .subscribe();

    async function pullLive() {
      const [{ data }, { data: noteRows, error: noteError }] = await Promise.all([
        supabase
          .from("video_summary_paragraphs")
          .select(
            "id, english_translation, translation_started_at, translation_completed_at"
          )
          .eq("story_id", storyId),
        supabase
          .from("video_summary_teaching_notes")
          .select(
            "id, story_id, course_session_id, paragraph_position, selected_text, note, note_type, text_side, created_by, created_at"
          )
          .eq("course_session_id", sessionId),
      ]);
      for (const row of data ?? []) apply(row);
      if (!noteError && noteRows) {
        setNotes(
          noteRows.map((row) => ({
            id: row.id as string,
            storyId: row.story_id as string,
            courseSessionId: row.course_session_id as string,
            paragraphPosition: row.paragraph_position as number,
            selectedText: row.selected_text as string,
            note: row.note as string,
            noteType: row.note_type as VideoSummaryTeachingNote["noteType"],
            textSide: row.text_side === "english" ? "english" : "spanish",
            createdBy: row.created_by as string,
            createdAt: row.created_at as string,
          }))
        );
      }
    }
    void pullLive();
    function onVisible() {
      if (document.visibilityState === "visible") void pullLive();
    }
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [isTeacher, storyId, sessionId]);

  function scheduleSave(paragraphId: string, english: string) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const first = !started.current.has(paragraphId);
      if (first) started.current.add(paragraphId);
      void saveVideoSummaryTranslation({
        paragraphId,
        english,
        firstKeystroke: first,
      });
    }, 800);
  }

  useEffect(() => {
    if (!isTeacher || !live) return;
    const root = noteRootRef.current;
    if (!root) return;

    const inMenu = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest(".selection-flag-menu"));

    const onPointerDown = (event: PointerEvent) => {
      if (inMenu(event.target)) return;
      setNoteMenu(null);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (inMenu(event.target)) return;
      const target = event.target;
      if (target instanceof HTMLTextAreaElement && root.contains(target)) {
        const selected = target.value
          .slice(target.selectionStart, target.selectionEnd)
          .trim();
        if (!selected || selected.length > 200) return;
        const box = target.getBoundingClientRect();
        const position = Number(target.dataset.paragraphPosition);
        if (Number.isNaN(position)) return;
        setViewNote(null);
        setNoteMenu({
          position,
          selectedText: selected,
          textSide: "english",
          fieldId: target.id,
          offsetX: event.clientX - box.left,
          offsetY: event.clientY - box.top,
          rect: {
            top: event.clientY,
            bottom: event.clientY + 12,
            center: event.clientX,
          },
        });
        return;
      }

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        return;
      }
      const range = selection.getRangeAt(0);
      const ancestor = range.commonAncestorContainer;
      const ancestorEl =
        ancestor.nodeType === Node.ELEMENT_NODE
          ? (ancestor as Element)
          : ancestor.parentElement;
      const host = ancestorEl?.closest("[data-note-side]");
      if (!host || !root.contains(host)) return;
      const selected = selection.toString().trim();
      if (!selected || selected.length > 200) return;
      const box = range.getBoundingClientRect();
      if (box.width === 0 && box.height === 0) return;
      const position = Number(host.getAttribute("data-paragraph-position"));
      if (Number.isNaN(position)) return;
      const textSide = host.getAttribute("data-note-side");
      setViewNote(null);
      setNoteMenu({
        position,
        selectedText: selected,
        allowVocab: host.hasAttribute("data-class-vocab"),
        textSide: textSide === "english" ? "english" : "spanish",
        rect: {
          top: box.top,
          bottom: box.bottom,
          center: box.left + box.width / 2,
        },
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNoteMenu(null);
        return;
      }
      if (inMenu(event.target)) return;
      if (event.shiftKey || event.key === "Shift" || event.key.startsWith("Arrow")) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      setNoteMenu(null);
    };

    const onScroll = () => {
      setNoteMenu((current) => {
        if (!current) return current;
        if (current.fieldId) {
          const field = document.getElementById(current.fieldId);
          if (!(field instanceof HTMLTextAreaElement)) return current;
          const box = field.getBoundingClientRect();
          return {
            ...current,
            rect: {
              top: box.top + (current.offsetY ?? 0),
              bottom: box.top + (current.offsetY ?? 0) + 12,
              center: box.left + (current.offsetX ?? box.width / 2),
            },
          };
        }
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
          return current;
        }
        const box = selection.getRangeAt(0).getBoundingClientRect();
        if (box.width === 0 && box.height === 0) return current;
        return {
          ...current,
          rect: {
            top: box.top,
            bottom: box.bottom,
            center: box.left + box.width / 2,
          },
        };
      });
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [isTeacher, live]);

  async function addVocabFromSelection() {
    if (!noteMenu || !isTeacher) return;
    const menu = noteMenu;
    setNoteMenu(null);
    if (menu.textSide === "english") {
      const index = paragraphs.findIndex((row) => row.position === menu.position);
      const paragraph = englishCheatSheet[index];
      if (!paragraph) {
        setVocabNotice("Primero selecciona la palabra en el inglés original.");
        return;
      }
      setPendingEnglish({
        position: menu.position,
        word: menu.selectedText,
        paragraph,
      });
      setVocabNotice("Ahora selecciona el equivalente en español.");
      return;
    }
    if (!pendingEnglish || pendingEnglish.position !== menu.position) {
      setVocabNotice("Primero selecciona la palabra en el inglés original.");
      return;
    }
    const result = await addClassVocabFromSelection({
      sessionId,
      paragraph: pendingEnglish.paragraph,
      word: pendingEnglish.word,
      spanish: menu.selectedText,
    });
    if (!result.ok) {
      setVocabNotice(result.error);
      return;
    }
    setPendingEnglish(null);
    setVocabNotice(
      result.status === "added"
        ? "Añadida al vocabulario de la clase."
        : "Ya está en el vocabulario de la clase.",
    );
  }

  const showOriginal = isTeacher || !live;

  return (
    <div ref={noteRootRef} className="space-y-8">
      {showOriginal && (
        <div>
          <button
            type="button"
            onClick={() => setCheatOpen((value) => !value)}
            className="min-h-11 text-label-md text-text-accent"
          >
            {cheatOpen ? "Ocultar inglés original" : "Ver inglés original"}
          </button>
          {cheatOpen && (
            <div className="mt-2 rounded-card border border-paper-line bg-accent-softer px-3 py-3">
              <p className="text-label-sm text-text-muted">
                {isTeacher
                  ? "Solo tú ves esto durante la clase."
                  : "Así lo había escrito el Profe Kyle. Abajo está lo que tradujeron juntos."}
              </p>
              {englishCheatSheet.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-2 font-heading text-body-main text-text-primary"
                  data-note-side="english"
                  data-paragraph-position={paragraphs[index]?.position ?? index}
                  data-class-vocab="english"
                >
                  {index + 1}. {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {isTeacher && vocabNotice ? (
        <p className="text-label-md text-text-secondary">{vocabNotice}</p>
      ) : null}
      {paragraphs.map((paragraph) => {
        const paragraphNotes = notes.filter(
          (note) => note.paragraphPosition === paragraph.position
        );
        const spanishNotes = notesOnSide(paragraphNotes, "spanish");
        const englishNotes = notesOnSide(paragraphNotes, "english");
        const english = paragraph.englishTranslation;
        const showTeacherInput = isTeacher;
        return (
          <article
            key={paragraph.id}
            className="rounded-card border border-paper-line bg-white px-4 py-4"
          >
            <p className="text-label-sm text-text-muted">
              Párrafo {paragraph.position + 1}
            </p>
            <div
              data-note-side="spanish"
              data-paragraph-position={paragraph.position}
              data-class-vocab="spanish"
            >
              <HighlightedText
                text={paragraph.spanishText}
                notes={spanishNotes}
                className="mt-2 font-heading text-story-body text-text-primary"
                onOpenNote={setViewNote}
              />
            </div>
            {showTeacherInput ? (
              <>
                <label
                  className="mt-4 block text-label-sm text-text-secondary"
                  htmlFor={`tr-${paragraph.id}`}
                >
                  Inglés
                </label>
                <textarea
                  {...examNoFill(`tr-${paragraph.id}`)}
                  id={`tr-${paragraph.id}`}
                  value={drafts[paragraph.id] ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDrafts((current) => ({
                      ...current,
                      [paragraph.id]: value,
                    }));
                    scheduleSave(paragraph.id, value);
                  }}
                  data-paragraph-position={paragraph.position}
                  rows={5}
                  className="mt-1 w-full rounded-card border-2 border-accent bg-white px-3 py-2 text-story-english text-text-primary focus:outline-none"
                />
                {englishNotes.length > 0 ? (
                  <p className="mt-3 text-label-sm text-text-muted">
                    Notas:{" "}
                    {englishNotes.map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        className="teaching-note-mark mr-1"
                        onClick={() => setViewNote(note)}
                      >
                        {note.selectedText}
                      </button>
                    ))}
                  </p>
                ) : null}
                {live && (
                  <button
                    type="button"
                    onClick={() => void handleListo(paragraph.id)}
                    disabled={
                      Boolean(paragraph.translationCompletedAt) ||
                      markingId === paragraph.id
                    }
                    className="mt-3 inline-flex h-11 items-center gap-2 rounded-card bg-success px-4 text-label-md font-medium text-white disabled:opacity-80"
                  >
                    {paragraph.translationCompletedAt ? (
                      <>
                        <Check size={18} aria-hidden />
                        Listo
                      </>
                    ) : (
                      "Listo"
                    )}
                  </button>
                )}
              </>
            ) : english ? (
              <>
                <p className="mt-4 text-label-sm text-text-muted">Inglés</p>
                <div
                  data-note-side="english"
                  data-paragraph-position={paragraph.position}
                >
                  <HighlightedText
                    text={english}
                    notes={englishNotes}
                    className="mt-1 text-story-english text-text-primary"
                    onOpenNote={setViewNote}
                  />
                </div>
              </>
            ) : null}
          </article>
        );
      })}

      {noteMenu ? (
        <TeachingNoteMenu
          key={`${noteMenu.position}-${noteMenu.textSide}-${noteMenu.selectedText}`}
          rect={noteMenu.rect}
          sessionId={sessionId}
          storyId={storyId}
          paragraphPosition={noteMenu.position}
          selectedText={noteMenu.selectedText}
          textSide={noteMenu.textSide}
          onClose={() => setNoteMenu(null)}
          onSaved={(note) => setNotes((current) => [...current, note])}
          onVocab={
            isTeacher && noteMenu.allowVocab
              ? () => {
                  void addVocabFromSelection();
                }
              : undefined
          }
        />
      ) : null}
      {viewNote ? (
        <TeachingNoteLightbox
          note={viewNote}
          isTeacher={isTeacher}
          onClose={() => setViewNote(null)}
          onDeleted={(noteId) => {
            setNotes((current) => current.filter((item) => item.id !== noteId));
            setViewNote(null);
          }}
        />
      ) : null}
    </div>
  );
}
