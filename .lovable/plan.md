## Goal
Add real per-currency Stripe prices for Premium (monthly + yearly) in 9 currencies, charge each user in their chosen currency, and keep the sandbox at $0.10 for testing.

## Currencies & prices

Anchor: USD $3.99/month, $39.00/year. Rounded to locally-natural endings.

| Currency | Monthly | Yearly |
|---|---|---|
| USD | $3.99 | $39.00 |
| EUR | €3.99 | €39.00 |
| GBP | £3.49 | £34.00 |
| CAD | C$5.49 | C$54.00 |
| AUD | A$5.99 | A$59.00 |
| PLN | 16.99 zł | 169.00 zł |
| SEK | 39 kr | 389 kr |
| NOK | 44 kr | 439 kr |
| DKK | 29 kr | 289 kr |

Sandbox: every monthly = 0.10 of that currency's smallest unit-equivalent (i.e. lowest allowed by Stripe, ~$0.10). Yearly sandbox = 1.00. This keeps test purchases cheap.

## Stripe product structure

Two Stripe products, each with 9 currency-specific prices per interval:
- `premium_monthly_usd`, `premium_monthly_eur`, `premium_monthly_gbp`, `premium_monthly_cad`, `premium_monthly_aud`, `premium_monthly_pln`, `premium_monthly_sek`, `premium_monthly_nok`, `premium_monthly_dkk`
- Same pattern for `premium_yearly_*`

These lookup keys are stable across sandbox/live. Sandbox amounts are auto-overridden to 10 cents (monthly) / 100 cents (yearly) at create time using `payments--batch_create_product` (sandbox-only, syncs to live on publish — but live needs different amounts, see "Trade-off" below).

### Trade-off / decision needed
`payments--batch_create_product` creates in sandbox and syncs identical prices to live on publish. That means sandbox=$0.10 and live=$3.99 cannot both be created with one batch call.

**Proposed approach**: create the prices in sandbox at the **production amounts** ($3.99 etc.) so live is correct after publish. For testing in sandbox, add a separate set of "test" prices at 0.10 (lookup keys `premium_monthly_usd_test`, etc.). Code picks `_test` suffix when `getStripeEnvironment() === "sandbox"`.

## UI changes (`src/components/UpgradeDialog.tsx`)

- Replace USD/PLN toggle with a `<Select>` of the 9 currencies (with flag/label).
- Detect default from `navigator.language` (e.g. `en-GB → GBP`, `pl-PL → PLN`), fallback USD.
- `PRICES` table holds the 9×2 matrix with display strings.
- Selected `priceId` becomes `premium_${interval}_${currency}` (+ `_test` in sandbox).
- Remove the BLIK note (BLIK only worked for PLN; with multi-currency we drop it). To actually disable BLIK we'd need to pass `payment_method_types` server-side — out of scope here unless you want it.
- Bullet list: drop "or BLIK (PLN)".

## Server changes
None to `subscription.functions.ts` — it already resolves any lookup key via `stripe.prices.list({ lookup_keys })`. Webhook tier mapping in `webhook.ts` needs updating: `PREMIUM_LOOKUP_KEYS` set must include all 18 (or 36 with `_test`) keys.

## Files to change
- `src/components/UpgradeDialog.tsx` — currency selector, price matrix, default detection
- `src/routes/api/public/payments/webhook.ts` — expand `PREMIUM_LOOKUP_KEYS`
- Stripe products via `payments--batch_create_product` (1 call for live amounts, 1 call for `_test` sandbox amounts)

## Open question
Confirm: should I add `_test` sandbox-cheap prices (so preview can be tested at $0.10), or keep sandbox at production amounts and skip the test pricing layer?
