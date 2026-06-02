import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { createStripeClient, type StripeEnv } from "@/lib/stripe.server";

async function cancelStripeSubscriptions(userId: string) {
  const { data: subs } = await supabaseAdmin
    .from("subscriptions")
    .select("environment, stripe_subscription_id")
    .eq("user_id", userId);

  if (!subs?.length) return;

  for (const sub of subs) {
    if (!sub.stripe_subscription_id) continue;
    const env = sub.environment as StripeEnv;
    if (env !== "sandbox" && env !== "live") continue;
    try {
      const stripe = createStripeClient(env);
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (err) {
      // Continue even if Stripe cancel fails (e.g. already canceled).
      console.error("Failed to cancel Stripe subscription", sub.stripe_subscription_id, err);
    }
  }
}

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;

    // Cancel any live Stripe subscriptions before wiping data.
    await cancelStripeSubscriptions(userId);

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
