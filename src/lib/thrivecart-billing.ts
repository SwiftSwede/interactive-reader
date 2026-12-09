import { authConfirmRedirectTo, isTeacherEmail } from "@/lib/auth";
import { MAIN_COHORT } from "@/lib/classroom-cohort";
import { enrollInClassroomHome } from "@/lib/classroom-placement";
import { getBillingAppOrigin } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  courseLevelForThrivecartProduct,
  type ThrivecartNotice,
} from "@/lib/thrivecart";
import type { CourseLevel } from "@/types";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function upsertClassroomProfile(params: {
  userId: string;
  email: string;
}): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from("profiles").upsert(
    {
      id: params.userId,
      email: params.email,
      role: "student-classroom",
      subscription_status: "active",
    },
    { onConflict: "id" }
  );
  if (error) {
    throw new Error(`Failed to upsert classroom profile: ${error.message}`);
  }
}

async function ensureClassroomUser(params: {
  email: string;
  displayName: string;
}): Promise<{ userId: string; created: boolean } | null> {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("profiles")
    .select("id, role")
    .eq("email", params.email)
    .maybeSingle();

  if (existing?.role === "teacher" || isTeacherEmail(params.email)) {
    console.error("thrivecart billing: skipping teacher email");
    return null;
  }

  if (existing) {
    await upsertClassroomProfile({
      userId: existing.id,
      email: params.email,
    });
    const { data: authUser } = await admin.auth.admin.getUserById(existing.id);
    const current = authUser.user?.user_metadata?.display_name;
    if (typeof current !== "string" || !current.trim()) {
      await admin.auth.admin.updateUserById(existing.id, {
        user_metadata: {
          ...authUser.user?.user_metadata,
          display_name: params.displayName,
        },
      });
    }
    return { userId: existing.id, created: false };
  }

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: params.email,
      email_confirm: true,
      user_metadata: { display_name: params.displayName },
    });

  if (createError || !created.user) {
    const { data: raced } = await admin
      .from("profiles")
      .select("id, role")
      .eq("email", params.email)
      .maybeSingle();
    if (!raced || raced.role === "teacher") {
      if (raced?.role === "teacher") return null;
      throw new Error(
        createError?.message ?? "Could not create classroom user from Thrivecart"
      );
    }
    await upsertClassroomProfile({ userId: raced.id, email: params.email });
    return { userId: raced.id, created: false };
  }

  await upsertClassroomProfile({
    userId: created.user.id,
    email: params.email,
  });
  return { userId: created.user.id, created: true };
}

async function keepCohortMainWhenUnset(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ classroom_cohort: MAIN_COHORT })
    .eq("id", userId)
    .is("classroom_cohort", null);
  if (error) {
    throw new Error(`Failed to set classroom cohort: ${error.message}`);
  }
}

async function sendClassroomMagicLink(email: string): Promise<void> {
  const admin = createAdminClient();
  const redirectTo = authConfirmRedirectTo(getBillingAppOrigin(), "/dashboard");
  const { error } = await admin.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) {
    console.error("thrivecart billing magic link failed:", error.message);
  }
}

/**
 * PayPal and Stripe both arrive here. Level comes from the product map.
 * Cohort stays put when the teacher already moved them. Main is only the
 * default for a profile that has none. A repeat delivery hits the
 * enrollment unique key and does not add a second row.
 */
export async function enrollThrivecartPurchase(
  notice: ThrivecartNotice
): Promise<void> {
  const level: CourseLevel | null = courseLevelForThrivecartProduct(
    notice.productIds
  );
  if (!level) {
    console.error(
      "thrivecart webhook: no level for products",
      notice.productIds.join(",")
    );
    return;
  }
  if (!isValidEmail(notice.email)) {
    throw new Error("thrivecart purchase missing email");
  }

  const displayName = notice.name || notice.email.split("@")[0] || notice.email;
  const ensured = await ensureClassroomUser({
    email: notice.email,
    displayName,
  });
  if (!ensured) return;

  await keepCohortMainWhenUnset(ensured.userId);
  await enrollInClassroomHome({
    studentId: ensured.userId,
    priceLevel: level,
    displayName,
  });

  if (ensured.created) {
    await sendClassroomMagicLink(notice.email);
  }
}
