-- Applied to production DB2 (app_billing) on 2026-12-11.
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_one_free_trial_per_client
ON public.subscriptions (client_id)
WHERE plan_code = 'free-trial';

CREATE OR REPLACE FUNCTION public.record_automation_key_pool_attempt(
  p_key_id uuid,
  p_success boolean,
  p_cooldown_until timestamptz DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE affected integer;
BEGIN
  IF p_success THEN
    UPDATE public.automation_key_pools
       SET uses = uses + 1,
           cooldown_until = 'epoch'::timestamptz
     WHERE id = p_key_id;
  ELSE
    UPDATE public.automation_key_pools
       SET failures = failures + 1,
           cooldown_until = COALESCE(p_cooldown_until, now() + interval '5 minutes')
     WHERE id = p_key_id;
  END IF;
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected = 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_free_trial_subscription(
  p_client_id uuid,
  p_source_event_id uuid,
  p_started_at timestamptz,
  p_period_end timestamptz
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE inserted_id uuid;
BEGIN
  INSERT INTO public.subscriptions (
    client_id, product_type, product_name, plan_code, status, amount, currency,
    billing_interval, started_at, current_period_start, current_period_end,
    renewal_at, grace_period_start, grace_period_end, auto_renew, metadata
  ) VALUES (
    p_client_id, 'platform', 'Free Trial', 'free-trial', 'trialing', 0, 'USD',
    'monthly', p_started_at, p_started_at, p_period_end,
    NULL, NULL, p_period_end, false,
    jsonb_build_object('source', 'user.created', 'source_event_id', p_source_event_id::text)
  )
  ON CONFLICT (client_id) WHERE plan_code = 'free-trial' DO NOTHING
  RETURNING id INTO inserted_id;
  RETURN inserted_id IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.record_automation_key_pool_attempt(uuid, boolean, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_automation_key_pool_attempt(uuid, boolean, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.create_free_trial_subscription(uuid, uuid, timestamptz, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_free_trial_subscription(uuid, uuid, timestamptz, timestamptz) TO service_role;
