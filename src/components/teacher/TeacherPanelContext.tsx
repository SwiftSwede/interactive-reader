"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type TeacherPanelState = {
  content: ReactNode | null;
  open: boolean;
  setPanel: (content: ReactNode | null, onClose?: () => void) => void;
  closePanel: () => void;
  releaseContent: () => void;
};

const TeacherPanelContext = createContext<TeacherPanelState | null>(null);

export function TeacherPanelProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ReactNode | null>(null);
  const [open, setOpen] = useState(false);
  const onCloseRef = useRef<(() => void) | null>(null);

  const setPanel = useCallback(
    (next: ReactNode | null, onClose?: () => void) => {
      if (next == null) {
        setOpen(false);
        return;
      }
      onCloseRef.current = onClose ?? null;
      setContent(next);
      setOpen(true);
    },
    []
  );

  const closePanel = useCallback(() => {
    const onClose = onCloseRef.current;
    onCloseRef.current = null;
    setOpen(false);
    onClose?.();
  }, []);

  const releaseContent = useCallback(() => {
    setContent(null);
  }, []);

  const value = useMemo(
    () => ({ content, open, setPanel, closePanel, releaseContent }),
    [content, open, setPanel, closePanel, releaseContent]
  );

  return (
    <TeacherPanelContext.Provider value={value}>
      {children}
    </TeacherPanelContext.Provider>
  );
}

export function useTeacherPanel(): TeacherPanelState {
  const ctx = useContext(TeacherPanelContext);
  if (!ctx) {
    throw new Error("useTeacherPanel must be used within TeacherPanelProvider");
  }
  return ctx;
}
