import { describe, expect, mock, test } from "bun:test";

const createSession = mock(async (_params: Record<string, unknown>) => ({ url: "https://checkout.stripe.com/test" }));

mock.module("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: unknown) => handler,
    };
    return builder;
  },
}));
mock.module("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
mock.module("@/lib/stripe.server", () => ({
  createStripeClient: () => ({
    prices: { list: async () => ({ data: [{ id: "price_test" }] }) },
    checkout: { sessions: { create: createSession } },
  }),
}));

describe("business-only tax details", () => {
  test("enables business tax collection without forcing private buyers to provide a tax ID", async () => {
    const module = await import("./subscription.functions");
    const handler = module.createCheckoutSession as unknown as (input: unknown) => Promise<unknown>;
    await handler({
      data: { priceId: "premium_monthly_usd", returnUrl: "https://patterra.app/billing/return", environment: "sandbox" },
      context: { userId: "test-user", claims: { email: "buyer@example.com" } },
    });
    expect(createSession.mock.calls[0]?.[0].tax_id_collection).toEqual({ enabled: true, required: "never" });
  });
});