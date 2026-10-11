CREATE TABLE public.usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX usage_events_created_at_idx ON public.usage_events (created_at DESC);
CREATE INDEX usage_events_event_idx ON public.usage_events (event);

GRANT ALL ON public.usage_events TO service_role;

ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can insert usage events"
ON public.usage_events FOR INSERT TO public
WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service role can read usage events"
ON public.usage_events FOR SELECT TO public
USING (auth.role() = 'service_role');