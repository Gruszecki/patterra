import { createServerFn } from "@tanstack/react-start";
import { createStripeClient } from "@/lib/stripe.server";

// One-time helper to set tax code on the premium product so full
// compliance handling (managed_payments) works. Idempotent.
export const setPremiumTaxCode = createServerFn({ method: "POST" }).handler(async () => {
  const stripe = createStripeClient("sandbox");
  // Find the product by lovable_external_id metadata
  const products = await stripe.products.search({
    query: "metadata['lovable_external_id']:'premium'",
    limit: 1,
  });
  if (!products.data.length) return { ok: false, reason: "product not found" };
  const product = products.data[0];
  await stripe.products.update(product.id, { tax_code: "txcd_10103001" });
  return { ok: true, productId: product.id };
});
