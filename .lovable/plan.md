## Goal
Grant user `wojtek.gruszecki@gmail.com` (id `3c151ad1-95c0-4568-8d40-dcc4d88312b1`) a yearly Premium subscription in both sandbox and live environments.

## Actions

Insert two rows into `public.subscriptions` (one per environment):

- `user_id`: `3c151ad1-95c0-4568-8d40-dcc4d88312b1`
- `environment`: `sandbox` / `live`
- `tier`: `premium`
- `status`: `active`
- `price_id`: `premium_yearly`
- `current_period_end`: `now() + interval '1 year'`
- `cancel_at_period_end`: `false`
- `stripe_customer_id` / `stripe_subscription_id`: `null` (manual grant — no Stripe record)

Then run `apply_subscription_change(user_id, 'premium')` to ensure all their patterns are unlocked.

## Notes
- Without `stripe_customer_id`, the customer portal won't work for them, but `is_premium()` and feature gating will treat them as Premium until the period end.
- If they later subscribe through Stripe, the webhook will create a separate row (queries use `order by created_at desc limit 1`, so the Stripe row will take precedence).
