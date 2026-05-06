import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;

    // Delete user-owned data first (no FK cascade configured).
    const { error: patternsErr } = await supabaseAdmin
      .from("patterns")
      .delete()
      .eq("user_id", userId);
    if (patternsErr) throw new Error(`Failed to delete patterns: ${patternsErr.message}`);

    const { error: subsErr } = await supabaseAdmin
      .from("subscriptions")
      .delete()
      .eq("user_id", userId);
    if (subsErr) throw new Error(`Failed to delete subscriptions: ${subsErr.message}`);

    const { error: userErr } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (userErr) throw new Error(`Failed to delete account: ${userErr.message}`);

    return { ok: true };
  });
