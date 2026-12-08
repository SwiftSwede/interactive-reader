"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function markWelcomeSeenAccount(): Promise<
  { ok: true } | { ok: false; reason: "unauthorized" | "failed" }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, reason: "unauthorized" };

  const { error } = await createAdminClient()
    .from("profiles")
    .update({ welcome_seen_at: new Date().toISOString() })
    .eq("id", user.id)
    .is("welcome_seen_at", null);

  if (error) {
    console.error("markWelcomeSeenAccount failed:", error.message);
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}
