import { createFileRoute } from "@tanstack/react-router";
import type Stripe from "stripe";
import { createStripeClient, type StripeEnv } from "@/lib/stripe.server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const PREMIUM_LOOKUP_KEYS = new Set(["premium_monthly", "premium_yearly"]);

function tierForPriceLookupKey(lookupKey: string | null | undefined): "free" | "premium" {
  if (!lookupKey) return "free";
  return PREMIUM_LOOKUP_KEYS.has(lookupKey) ? "premium" : "free";
}

async function upsertSubscriptionFromStripe(
  stripe: Stripe,
  env: StripeEnv,
  subscription: Stripe.Subscription,
) {
  const userId = (subscription.metadata?.userId as string | undefined) ?? null;
  if (!userId) {
    console.error("Subscription webhook missing userId metadata", subscription.id);
    return;
  }

  const item = subscription.items.data[0];
  const stripePrice = item?.price;
  let lookupKey: string | null = stripePrice?.lookup_key ?? null;
  if (!lookupKey && stripePrice?.id) {
    try {
      const fullPrice = await stripe.prices.retrieve(stripePrice.id);
      lookupKey = fullPrice.lookup_key ?? null;
    } catch (e) {
      console.error("Failed to resolve price lookup key", e);
    }
  }

  const tier = tierForPriceLookupKey(lookupKey);
  // Map Stripe statuses; canceled with future end => still active until period end
  const status = subscription.status;
  const periodEnd = (item?.current_period_end ?? null) as number | null;
  const cancelAtPeriodEnd = subscription.cancel_at_period_end ?? false;

  // Effective tier: if subscription is fully canceled and past period end, treat as free
  const isStillActive =
    ["active", "trialing", "past_due"].includes(status) ||
    (status === "canceled" && periodEnd && periodEnd * 1000 > Date.now());
  const effectiveTier = isStillActive ? tier : "free";

  // Find existing row for this user+env
  const { data: existing } = await supabaseAdmin
    .from("subscriptions")
    .select("id, tier")
    .eq("user_id", userId)
    .eq("environment", env)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const row = {
    user_id: userId,
    environment: env,
    tier: effectiveTier,
    status,
    stripe_customer_id:
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id,
    stripe_subscription_id: subscription.id,
    price_id: lookupKey,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: cancelAtPeriodEnd,
  };

  if (existing) {
    await supabaseAdmin.from("subscriptions").update(row).eq("id", existing.id);
  } else {
    await supabaseAdmin.from("subscriptions").insert(row);
  }

  // Apply pattern editability based on new tier
  await supabaseAdmin.rpc("apply_subscription_change", {
    _user_id: userId,
    _tier: effectiveTier,
  });
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        const envParam = url.searchParams.get("env");
        const env: StripeEnv = envParam === "live" ? "live" : "sandbox";

        const signature = request.headers.get("stripe-signature");
        if (!signature) return new Response("Missing signature", { status: 401 });

        const secretEnv =
          env === "live" ? "PAYMENTS_LIVE_WEBHOOK_SECRET" : "PAYMENTS_SANDBOX_WEBHOOK_SECRET";
        const webhookSecret = process.env[secretEnv];
        if (!webhookSecret) {
          console.error(`Missing ${secretEnv}`);
          return new Response("Webhook secret not configured", { status: 500 });
        }

        const body = await request.text();
        const stripe = createStripeClient(env);

        let event: Stripe.Event;
        try {
          event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
        } catch (err) {
          console.error("Webhook signature verification failed", err);
          return new Response("Invalid signature", { status: 401 });
        }

        try {
          switch (event.type) {
            case "checkout.session.completed": {
              const session = event.data.object as Stripe.Checkout.Session;
              if (session.mode === "subscription" && session.subscription) {
                const subId =
                  typeof session.subscription === "string"
                    ? session.subscription
                    : session.subscription.id;
                const sub = await stripe.subscriptions.retrieve(subId);
                // Ensure userId is on subscription metadata
                if (!sub.metadata?.userId && session.metadata?.userId) {
                  sub.metadata = { ...(sub.metadata ?? {}), userId: session.metadata.userId };
                }
                await upsertSubscriptionFromStripe(stripe, env, sub);
              }
              break;
            }
            case "customer.subscription.created":
            case "customer.subscription.updated":
            case "customer.subscription.deleted": {
              const sub = event.data.object as Stripe.Subscription;
              await upsertSubscriptionFromStripe(stripe, env, sub);
              break;
            }
            default:
              // ignore unrelated events
              break;
          }
        } catch (err) {
          console.error("Webhook handler error", err);
          return new Response("Handler error", { status: 500 });
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});
