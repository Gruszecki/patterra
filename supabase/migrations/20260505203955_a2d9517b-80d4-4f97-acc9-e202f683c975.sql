-- Subscriptions table
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  environment text NOT NULL DEFAULT 'sandbox',
  tier text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  price_id text,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscriptions_user_env ON public.subscriptions(user_id, environment);
CREATE INDEX idx_subscriptions_stripe_sub ON public.subscriptions(stripe_subscription_id);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON public.subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage subscriptions"
  ON public.subscriptions FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE TRIGGER set_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Add editable flag to patterns
ALTER TABLE public.patterns
  ADD COLUMN is_editable boolean NOT NULL DEFAULT true;

-- Premium check helper
CREATE OR REPLACE FUNCTION public.is_premium(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = _user_id
      AND tier = 'premium'
      AND status IN ('active', 'trialing', 'past_due')
      AND (current_period_end IS NULL OR current_period_end > now())
  );
$$;

-- Apply tier change: unlock all on premium, keep top-3 editable on downgrade
CREATE OR REPLACE FUNCTION public.apply_subscription_change(_user_id uuid, _tier text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _tier = 'premium' THEN
    UPDATE public.patterns SET is_editable = true WHERE user_id = _user_id AND is_editable = false;
  ELSE
    -- mark all locked first
    UPDATE public.patterns SET is_editable = false WHERE user_id = _user_id;
    -- then unlock 3 most recent
    UPDATE public.patterns SET is_editable = true
    WHERE id IN (
      SELECT id FROM public.patterns
      WHERE user_id = _user_id
      ORDER BY updated_at DESC
      LIMIT 3
    );
  END IF;
END;
$$;