
CREATE OR REPLACE FUNCTION public.enforce_pattern_save_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_prem boolean;
  editable_count int;
BEGIN
  -- Service role bypasses (used by webhook, etc.)
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  is_prem := public.is_premium(NEW.user_id);
  IF is_prem THEN
    -- Premium: always allow, ensure editable
    NEW.is_editable := true;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Block edits to locked patterns
    IF OLD.is_editable = false THEN
      RAISE EXCEPTION 'PATTERN_LOCKED: This pattern is read-only on the Free plan.'
        USING ERRCODE = 'check_violation';
    END IF;
    -- Free user can't flip is_editable to true on their own
    NEW.is_editable := OLD.is_editable;
    RETURN NEW;
  END IF;

  -- INSERT: enforce 1-editable limit for free users
  SELECT COUNT(*) INTO editable_count
  FROM public.patterns
  WHERE user_id = NEW.user_id AND is_editable = true;

  IF editable_count >= 1 THEN
    RAISE EXCEPTION 'FREE_LIMIT: Free plan allows 1 saved pattern. Upgrade to Premium for unlimited saves.'
      USING ERRCODE = 'check_violation';
  END IF;

  NEW.is_editable := true;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_pattern_save_limit_trg ON public.patterns;
CREATE TRIGGER enforce_pattern_save_limit_trg
  BEFORE INSERT OR UPDATE ON public.patterns
  FOR EACH ROW EXECUTE FUNCTION public.enforce_pattern_save_limit();
