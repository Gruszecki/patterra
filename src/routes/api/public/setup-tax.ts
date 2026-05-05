import { createFileRoute } from "@tanstack/react-router";
import { createStripeClient } from "@/lib/stripe.server";

// Idempotent one-shot to set the tax code on the premium product so
// managed_payments (full compliance handling) works at checkout.
// Safe to call repeatedly. Public endpoint with no side effects beyond
// updating the product's tax_code in Stripe.
export const Route = createFileRoute("/api/public/setup-tax")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const stripe = createStripeClient("sandbox");
          const products = await stripe.products.search({
            query: "metadata['lovable_external_id']:'premium'",
            limit: 1,
          });
          if (!products.data.length) {
            return Response.json({ ok: false, reason: "product not found" });
          }
          const product = products.data[0];
          // txcd_10103001 = SaaS / electronic services (digital subscription)
          await stripe.products.update(product.id, { tax_code: "txcd_10103001" });
          return Response.json({ ok: true, productId: product.id });
        } catch (err) {
          return Response.json({ ok: false, error: (err as Error).message }, { status: 500 });
        }
      },
    },
  },
});
