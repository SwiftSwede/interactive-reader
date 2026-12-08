import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile, promoteTeacherIfNeeded } from "@/lib/auth-server";
import { readForwardedBrowsingUser } from "@/lib/supabase/forwarded-auth";
import { readTeacherStudentPreview } from "@/lib/student-preview-server";
import type { CourseLevel, Profile } from "@/types";

export type BrowsingPreview = { level: CourseLevel };

export type BrowsingUser = {
  id: string;
  email: string | null;
};

export async function requireBrowsingStudent(nextPath: string) {
  const user = readForwardedBrowsingUser(await headers());
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createClient();
  await promoteTeacherIfNeeded(user.id, user.email);
  const profile = await getProfile(user.id);
  const previewLevel = await readTeacherStudentPreview(profile?.role);
  if (profile?.role === "teacher" && !previewLevel) {
    redirect("/teacher");
  }

  const preview: BrowsingPreview | null = previewLevel
    ? { level: previewLevel }
    : null;

  return {
    supabase,
    user: { id: user.id, email: user.email } satisfies BrowsingUser,
    profile,
    displayName: user.displayName,
    preview,
  };
}

export function browsingClassroomLevel(
  profile: Profile | null,
  preview: BrowsingPreview | null
): CourseLevel | null {
  return preview?.level ?? profile?.classroomLevel ?? null;
}
