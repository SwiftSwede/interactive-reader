import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BrowsingShell from "@/components/shell/BrowsingShell";
import { browsingClassroomLevel, requireBrowsingStudent } from "@/lib/browsing-auth";
import { toDrillLevel } from "@/lib/drills";
import {
  FLASHCARD_INVITATION,
  FLASHCARD_SIGNED_OUT,
  cardCountLine,
  hasNoCards,
} from "@/lib/flashcard-copy";
import { loadStudentPractice } from "@/lib/student-drills";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Herramientas - Profe Kyle",
};

const NOTHING_YET = "Todavía no hay nada que practicar.";

type LabEntry = { lines: string[] };

/** Status line, then the card count, or only the invitation on day one. */
function labEntryLines(status: string, collectionCount: number, learningCount: number): string[] {
  if (hasNoCards(collectionCount, learningCount)) {
    return status === NOTHING_YET
      ? [FLASHCARD_INVITATION]
      : [status, FLASHCARD_INVITATION];
  }
  return [status, cardCountLine(collectionCount, learningCount)];
}

async function loadLabEntry(
  supabase: Awaited<ReturnType<typeof requireBrowsingStudent>>["supabase"],
  userId: string,
  level: ReturnType<typeof browsingClassroomLevel>
): Promise<LabEntry> {
  try {
    const practice = await loadStudentPractice(supabase, {
      userId,
      level: level ? toDrillLevel(level) : null,
    });
    const status = practice.intro
      ? practice.intro.displayName
      : practice.reviewCount > 0
        ? "Hay ejercicios de repaso."
        : NOTHING_YET;
    return {
      lines: labEntryLines(status, practice.collectionCount, practice.learningCount),
    };
  } catch (error) {
    console.error(
      "Herramientas practice failed:",
      error instanceof Error ? error.message : error
    );
    return { lines: [NOTHING_YET] };
  }
}

function SoundsCard() {
  return (
    <Link
      href="/sounds"
      className="mt-4 flex items-center justify-between gap-3 rounded-sheet border border-paper-line bg-surface p-4 hover:bg-surface-hover active:bg-accent-soft"
    >
      <span>
        <span className="block text-headline-md text-text-primary">
          Guía de sonidos
        </span>
        <span className="mt-1 block text-label-md text-text-secondary">
          Los sonidos del inglés americano.
        </span>
      </span>
      <ChevronRight
        className="h-5 w-5 shrink-0 text-text-muted"
        aria-hidden="true"
      />
    </Link>
  );
}

export default async function ToolsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <BrowsingShell
        activeTab="herramientas"
        accountHref="/login"
        accountLabel="Entra"
      >
        <section className="pt-6">
          <h1 className="text-headline-lg text-text-primary">Herramientas</h1>
          <Link
            href="/login?next=/tools/practica"
            className="mt-6 flex items-center justify-between gap-3 rounded-sheet border border-paper-line bg-surface p-4 hover:bg-surface-hover active:bg-accent-soft"
          >
            <span>
              <span className="block text-headline-md text-text-primary">
                Laboratorio de práctica
              </span>
              <span className="mt-1 block text-label-md text-text-secondary">
                {FLASHCARD_SIGNED_OUT}
              </span>
            </span>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-text-muted"
              aria-hidden="true"
            />
          </Link>
          <SoundsCard />
        </section>
      </BrowsingShell>
    );
  }

  const { supabase: authed, user: student, profile, preview } =
    await requireBrowsingStudent("/tools");
  const lab: LabEntry = preview
    ? { lines: [NOTHING_YET] }
    : await loadLabEntry(
        authed,
        student.id,
        browsingClassroomLevel(profile, preview)
      );

  return (
    <BrowsingShell
      activeTab="herramientas"
      previewLevel={preview?.level ?? null}
      askSurface="herramientas"
    >
      <section className="pt-6">
        <h1 className="text-headline-lg text-text-primary">Herramientas</h1>

        <Link
          href="/tools/practica"
          className="mt-6 flex items-center justify-between gap-3 rounded-sheet border border-paper-line bg-surface p-4 hover:bg-surface-hover active:bg-accent-soft"
        >
          <span>
            <span className="block text-headline-md text-text-primary">
              Laboratorio de práctica
            </span>
            {lab.lines.map((line) => (
              <span key={line} className="mt-1 block text-label-md text-text-secondary">
                {line}
              </span>
            ))}
          </span>
          <ChevronRight
            className="h-5 w-5 shrink-0 text-text-muted"
            aria-hidden="true"
          />
        </Link>

        <SoundsCard />
      </section>
    </BrowsingShell>
  );
}
