import BrowsingShell from "@/components/shell/BrowsingShell";
import LessonsList from "@/components/dashboard/LessonsList";
import PlacementEmpty from "@/components/dashboard/PlacementEmpty";
import { requireBrowsingStudent, browsingClassroomLevel } from "@/lib/browsing-auth";
import {
  isPlacedWithoutGroup,
  isWaitingForPlacement,
} from "@/lib/classroom-access";
import { loadDashboard } from "@/lib/dashboard";

export const metadata = {
  title: "Lecciones - Profe Kyle",
};

export default async function LessonsPage() {
  const { supabase, user, profile, displayName, preview } =
    await requireBrowsingStudent("/lessons");
  const data = await loadDashboard(
    supabase,
    user.id,
    browsingClassroomLevel(profile, preview),
    displayName,
    preview ? { previewAsLevel: preview.level } : undefined
  );

  const groups = [
    ...(data.courseDisplayName
      ? [
          {
            displayName: data.courseDisplayName,
            theme: data.courseTheme,
            lessons: data.lessons,
          },
        ]
      : []),
    ...data.olderCourses,
  ].filter((group) => group.lessons.length > 0);

  const showHeadings = groups.length > 1;
  const empty = groups.length === 0;
  const placementProfile = preview ? null : profile;
  const hasGroup = data.courseDisplayName != null;
  const emptyMode =
    placementProfile && isWaitingForPlacement(placementProfile)
      ? "waiting"
      : placementProfile && isPlacedWithoutGroup(placementProfile, hasGroup)
        ? "no-group"
        : "none";

  return (
    <BrowsingShell
      previewLevel={preview?.level ?? null}
      askSurface="lecciones"
    >
      <section className="pt-6">
        <h1 className="text-headline-lg text-text-primary">Lecciones</h1>
        {empty ? (
          <PlacementEmpty
            mode={emptyMode}
            fallback="Aún no tienes clases asignadas. Tu profe te enviará un enlace."
          />
        ) : (
          <LessonsList groups={groups} showHeadings={showHeadings} />
        )}
      </section>
    </BrowsingShell>
  );
}
