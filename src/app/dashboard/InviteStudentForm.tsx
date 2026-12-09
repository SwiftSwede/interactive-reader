"use client";

import { useActionState } from "react";
import ActionButton from "@/components/ActionButton";
import { inviteStudent, type InviteStudentResult } from "./invite-actions";

const initialState: InviteStudentResult | null = null;

const fieldClass =
  "min-h-11 w-full rounded-card border border-paper-line bg-surface px-3 py-3 text-body-main text-text-primary placeholder:text-text-muted focus:border-2 focus:border-accent focus:outline-none";

const LEVELS = [
  { id: "pre-intermediate", label: "Pre-intermedio" },
  { id: "intermediate", label: "Intermedio" },
] as const;

const COHORTS = [
  { id: "main", label: "Horario de siempre" },
  { id: "extra", label: "Otro horario" },
] as const;

export default function InviteStudentForm() {
  const [state, formAction, isPending] = useActionState(
    inviteStudent,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-label-md text-text-secondary">
          Email del estudiante
        </span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          className={fieldClass}
          placeholder="sofia@email.com"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-label-md text-text-secondary">
          Cómo los llamas
        </span>
        <input
          type="text"
          name="displayName"
          required
          maxLength={80}
          className={fieldClass}
          placeholder="Sofia G."
        />
      </label>

      <fieldset className="space-y-4">
        <legend className="text-label-md text-text-secondary">
          Dónde va
        </legend>
        <label className="block">
          <span className="mb-1.5 block text-label-md text-text-secondary">
            Nivel
          </span>
          <select name="level" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Elige el nivel
            </option>
            {LEVELS.map((level) => (
              <option key={level.id} value={level.id}>
                {level.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-label-md text-text-secondary">
            Horario
          </span>
          <select name="cohort" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Elige el horario
            </option>
            {COHORTS.map((cohort) => (
              <option key={cohort.id} value={cohort.id}>
                {cohort.label}
              </option>
            ))}
          </select>
        </label>
        <p className="text-label-sm text-text-muted">
          El horario de siempre es el grupo principal. El otro horario es el
          segundo Zoom.
        </p>
      </fieldset>

      {state && !state.ok && (
        <p className="text-label-sm text-error">{state.error}</p>
      )}

      {state && state.ok && (
        <p className="text-label-sm text-text-secondary">{state.message}</p>
      )}

      <ActionButton
        type="submit"
        className="w-full"
        state={isPending ? "pending" : "idle"}
        pendingLabel="Invitando..."
      >
        Invitar al grupo
      </ActionButton>
    </form>
  );
}
