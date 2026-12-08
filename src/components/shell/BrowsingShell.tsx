import Link from "next/link";
import { User } from "lucide-react";
import AskTeacherButton from "@/components/ask/AskTeacherButton";
import StudentPreviewBanner from "@/components/shell/StudentPreviewBanner";
import type { QuestionSurface } from "@/lib/question-requests";
import type { CourseLevel } from "@/types";

export default function BrowsingShell({
  children,
  previewLevel = null,
  accountHref = "/profile",
  accountLabel = "Perfil",
  askSurface = null,
}: {
  children: React.ReactNode;
  previewLevel?: CourseLevel | null;
  accountHref?: string;
  accountLabel?: string;
  askSurface?: QuestionSurface | null;
}) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="sticky top-0 z-20">
        {previewLevel ? <StudentPreviewBanner level={previewLevel} /> : null}
        <header className="h-14 border-b border-paper-line bg-paper-header backdrop-blur-sm">
          <div className="mx-auto flex h-full max-w-2xl items-center justify-between px-4">
            <p className="text-label-sm text-text-secondary">Profe Kyle</p>
            <div className="flex items-center">
              {askSurface && !previewLevel ? (
                <AskTeacherButton layout="header" surface={askSurface} />
              ) : null}
              {accountLabel === "Perfil" ? (
                <Link
                  href={accountHref}
                  aria-label="Perfil"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-card text-text-muted hover:bg-accent-soft hover:text-text-accent active:bg-surface-hover"
                >
                  <User className="h-5 w-5" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href={accountHref}
                  className="inline-flex h-11 items-center rounded-card px-3 text-label-md text-text-secondary hover:bg-accent-soft hover:text-text-accent active:bg-surface-hover"
                >
                  {accountLabel}
                </Link>
              )}
            </div>
          </div>
        </header>
      </div>

      <div className="browsing-body mx-auto w-full max-w-2xl px-4 pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-[calc(88px+env(safe-area-inset-bottom))]">
        {children}
      </div>
    </div>
  );
}
