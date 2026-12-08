"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useTeacherPanel } from "./TeacherPanelContext";
import { TEACHER_ICON_BUTTON } from "./teacher-ui";

export const TEACHER_CONTEXT_PANEL_ID = "teacher-context-panel";

const PANEL_MS = 200;

export default function ContextPanel() {
  const { content, open, closePanel, releaseContent } = useTeacherPanel();
  const panelRef = useRef<HTMLElement>(null);
  const presentRef = useRef(false);
  const [present, setPresent] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (open) {
      presentRef.current = true;
      setPresent(true);
      if (reduce) {
        setShown(true);
        return;
      }
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }

    setShown(false);
    if (!presentRef.current) return;
    const timer = window.setTimeout(() => {
      presentRef.current = false;
      setPresent(false);
      releaseContent();
    }, reduce ? 0 : PANEL_MS + 40);
    return () => clearTimeout(timer);
  }, [open, releaseContent]);

  useEffect(() => {
    if (!shown) return;
    panelRef.current?.focus({ preventScroll: true });
  }, [shown]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closePanel]);

  if (!present || content == null) return null;

  return (
    <div className="teacher-panel-slot" data-open={shown ? "true" : "false"}>
      <button
        type="button"
        className="teacher-panel-scrim"
        aria-label="Cerrar panel"
        tabIndex={-1}
        onClick={closePanel}
      />
      <aside
        ref={panelRef}
        id={TEACHER_CONTEXT_PANEL_ID}
        tabIndex={-1}
        className="teacher-panel"
        aria-label="Detalle"
        aria-hidden={shown ? undefined : true}
        inert={shown ? undefined : true}
      >
        <button
          type="button"
          onClick={closePanel}
          className={`${TEACHER_ICON_BUTTON} mb-2 self-end`}
          aria-label="Cerrar panel"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {content}
      </aside>
    </div>
  );
}
