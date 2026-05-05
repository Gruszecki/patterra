## Goal

Introduce a Premium subscription using Lovable's built-in Stripe Payments. Free users can use all editing tools but are limited in how many patterns they can save.

## Tier rules

**Free**
- Edit, export, open, delete: unlimited.
- Save: max **1** owned pattern.
- Saving a 2nd pattern → blocked with upgrade modal.

**Premium**
- Unlimited saves.
- Monthly + yearly billing.

**Downgrade (Premium → Free)**
- All existing patterns remain readable: open, export, delete.
- User picks (or system auto-picks: 3 most-recently-updated) **3 editable** patterns.
- Other patterns are read-only — saving edits to them shows the upgrade modal.
- Deleting a non-editable pattern does **not** free up a slot. The free user is still bound by the "1 save" rule for *creating new* patterns: if they already have any editable pattern, creating+saving a new one is blocked. Only when total editable count drops to 0 do they regain the standard free 1-save allowance.

## Steps

### 1. Eligibility check + enable Stripe Payments
Run `recommend_payment_provider`, then call `enable_stripe_payments`. Use **option 3 (no tax automation)** initially — pure digital subscription, simplest setup. User can revisit later.

### 2. Database
New migration:
- `subscriptions` table: `user_id` (PK, FK auth.users), `status` ('active'|'canceled'|'past_due'|'free'), `tier` ('free'|'premium'), `stripe_customer_id`, `stripe_subscription_id`, `current_period_end`, `cancel_at_period_end`, timestamps. RLS: user reads own; service role writes.
- `patterns` table: add `is_editable boolean default true`. On downgrade webhook, mark all but the 3 most-recently-updated as `is_editable=false`. On re-upgrade, mark all back to `true`.
- Helper RPC `is_premium(uid)` (security definer) returning bool from `subscriptions.tier='premium' AND status='active'`.

### 3. Server functions (`src/server/`)
- `subscription.functions.ts`: `getMySubscription()` returns tier/status; `createCheckoutSession({ plan: 'monthly'|'yearly' })` creates Stripe checkout (uses `batch_create_product` to set up Premium Monthly + Yearly prices); `createPortalSession()` for managing subscription.
- `patterns.functions.ts` (new server-side validation): `canSavePattern({ patternId? })` returns `{ allowed, reason }` based on tier + current pattern count + `is_editable`. Frontend `savePattern` wraps this check; server enforces too.

### 4. Stripe webhook
`src/routes/api/public/stripe-webhook.ts`: verify signature, handle `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`. Update `subscriptions` row. On transition premium→free, run SQL: keep top-3 most-recently-updated patterns editable, mark rest `is_editable=false`. On free→premium, set all user's patterns editable.

### 5. Client logic
- `useSubscription()` hook — wraps `getMySubscription` server fn, exposes `isPremium`, `tier`.
- `PatternCanvas` / save flow: before calling `savePattern`, check rules. If blocked, open `UpgradeDialog` instead.
- Patterns list (`PatternsDialog`): show lock badge on non-editable patterns; "Open" still works; on edit attempt show upgrade modal.

### 6. UI
- **`UpgradeDialog`** (new): Shows reason ("Free plan allows 1 saved pattern" or "This pattern is read-only on Free plan"), Monthly/Yearly toggle, "Upgrade" button → calls `createCheckoutSession` and redirects to Stripe.
- **Account menu**: add "Subscription" item — opens dialog showing current plan; if premium, "Manage subscription" → portal; if free, "Upgrade".
- **Pattern card**: lock icon + tooltip when `!is_editable`.
- New routes: `/billing/success` (toast + refetch sub) and `/billing/cancel` (toast).

### 7. i18n
Add keys in `src/lib/i18n.ts` for: upgrade dialog copy, plan labels, lock tooltip, subscription menu.

## Technical notes

- Save enforcement must be **server-side** (in the `savePattern` server fn) — client checks are UX only.
- "Editable count" = `count(patterns where user_id=me and is_editable=true)`.
- Free user save rule (server):
  ```
  if tier=='free':
    if patternId given: require is_editable=true on that row
    else (new pattern): require editable_count == 0
  ```
- Downgrade selection: auto-pick 3 most-recently-updated. Simpler than a picker UI; user can still rotate by deleting.

## Files touched

- New: `supabase/migrations/*_subscriptions.sql`, `src/server/subscription.{server,functions}.ts`, `src/server/patterns.functions.ts`, `src/routes/api/public/stripe-webhook.ts`, `src/routes/billing.success.tsx`, `src/routes/billing.cancel.tsx`, `src/components/UpgradeDialog.tsx`, `src/components/SubscriptionDialog.tsx`, `src/hooks/use-subscription.ts`.
- Edited: `src/lib/patterns.ts` (route through server fn), `src/routes/index.tsx` (gate save), `src/components/PatternsDialog.tsx` (lock badges), `src/components/TopBar.tsx` (account menu item), `src/lib/i18n.ts`.

## Open question

I'll auto-select the 3 most-recently-updated patterns as editable on downgrade. If you'd rather show users a picker dialog the first time they hit a locked pattern, say so and I'll add it.
