"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const STEP_MS = 180;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Keep the previous step mounted long enough to fade out while the next one fades in. */
export function StepCrossfade({
  stepKey,
  children,
}: {
  stepKey: string;
  children: ReactNode;
}) {
  const shown = useRef<{ key: string; node: ReactNode }>({
    key: stepKey,
    node: children,
  });
  const [leaving, setLeaving] = useState<ReactNode>(null);
  const [leaveId, setLeaveId] = useState(0);

  if (stepKey !== shown.current.key) {
    const prior = shown.current.node;
    shown.current = { key: stepKey, node: children };
    setLeaving(prior);
    setLeaveId((id) => id + 1);
  } else {
    shown.current = { key: stepKey, node: children };
  }

  useEffect(() => {
    if (leaving == null) return;
    const delay = prefersReducedMotion() ? 0 : STEP_MS;
    const id = window.setTimeout(() => setLeaving(null), delay);
    return () => window.clearTimeout(id);
  }, [leaveId, leaving]);

  return (
    <div className="step-stage">
      {leaving != null ? (
        <div className="step-panel-exit" aria-hidden="true">
          {leaving}
        </div>
      ) : null}
      <div className="step-panel">{children}</div>
    </div>
  );
}

/** A step that must stay mounted (saved answers) still gets an exit before it hides. */
export function useKeptStep(active: boolean): "show" | "leave" | "hide" {
  const [mode, setMode] = useState<"show" | "leave" | "hide">(
    active ? "show" : "hide"
  );

  if (active && mode !== "show") {
    setMode("show");
  } else if (!active && mode === "show") {
    setMode("leave");
  }

  useEffect(() => {
    if (mode !== "leave") return;
    const delay = prefersReducedMotion() ? 0 : STEP_MS;
    const id = window.setTimeout(() => setMode("hide"), delay);
    return () => window.clearTimeout(id);
  }, [mode]);

  return mode;
}
