CREATE OR REPLACE FUNCTION public.enforce_pattern_save_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  is_prem boolean;
  editable_count int;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  is_prem := public.is_premium(NEW.user_id);
  IF is_prem THEN
    NEW.is_editable := true;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.is_editable = false THEN
      RAISE EXCEPTION 'PATTERN_LOCKED: This pattern is read-only on the Free plan.'
        USING ERRCODE = 'check_violation';
    END IF;
    NEW.is_editable := OLD.is_editable;
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO editable_count
  FROM public.patterns
  WHERE user_id = NEW.user_id AND is_editable = true;

  IF editable_count >= 3 THEN
    RAISE EXCEPTION 'FREE_LIMIT: Free plan allows 3 saved patterns. Upgrade to Premium for unlimited saves.'
      USING ERRCODE = 'check_violation';
  END IF;

  NEW.is_editable := true;
  RETURN NEW;
END;
$function$;