"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { markWelcomeSeenAccount } from "@/app/welcome/actions";
import ActionButton from "./ActionButton";
import WelcomeCard from "./WelcomeCard";
import { WELCOME_COPY } from "@/lib/lesson-copy";
import { markWelcomeSeen, readWelcomeSeen } from "@/lib/welcome-seen";

export function WelcomeFrame({
  frame,
  children,
}: {
  frame: "browsing" | "lesson";
  children: ReactNode;
}) {
  const height =
    frame === "browsing"
      ? "min-h-[calc(100svh-3.5rem-72px-env(safe-area-inset-bottom))] lg:min-h-[calc(100svh-3.5rem-88px-env(safe-area-inset-bottom))]"
      : "min-h-[calc(100svh-10rem)]";

  return (
    <div className={`flex w-full flex-col py-6 ${height}`}>
      <div className="my-auto w-full">{children}</div>
    </div>
  );
}

export default function WelcomeGate({
  children,
  skip = false,
  seen = false,
  frame = "browsing",
}: {
  children: ReactNode;
  skip?: boolean;
  seen?: boolean;
  frame?: "browsing" | "lesson";
}) {
  const [ready, setReady] = useState(skip || seen);
  const [showWelcome, setShowWelcome] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (skip || seen) {
      setShowWelcome(false);
      setReady(true);
      return;
    }
    const browserSeen = readWelcomeSeen();
    setShowWelcome(!browserSeen);
    setReady(true);
    if (browserSeen) void markWelcomeSeenAccount();
  }, [skip, seen]);

  if (!ready) return null;
  if (!showWelcome) return children;

  return (
    <WelcomeFrame frame={frame}>
      <WelcomeCard>
        <ActionButton
          className="w-full min-h-12"
          disabled={saving}
          onClick={() => {
            if (saving) return;
            setSaving(true);
            setError(null);
            void markWelcomeSeenAccount().then((result) => {
              if (result.ok || result.reason === "unauthorized") {
                markWelcomeSeen();
                setShowWelcome(false);
                return;
              }
              setSaving(false);
              setError("No pude guardar eso. Toca otra vez.");
            });
          }}
        >
          {WELCOME_COPY.button}
        </ActionButton>
        {error ? (
          <p className="mt-3 text-center text-label-md text-error" role="alert">
            {error}
          </p>
        ) : null}
      </WelcomeCard>
    </WelcomeFrame>
  );
}
