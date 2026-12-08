"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { markWelcomeSeenAccount } from "@/app/welcome/actions";
import ActionButton from "@/components/ActionButton";
import { WELCOME_COPY } from "@/lib/lesson-copy";
import { markWelcomeSeen } from "@/lib/welcome-seen";

export default function WelcomeContinueButton() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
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
              router.replace("/dashboard");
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
    </>
  );
}