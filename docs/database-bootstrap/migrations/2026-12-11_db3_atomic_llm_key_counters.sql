-- Applied to production DB3 (app_ai) on 2026-12-11.
CREATE OR REPLACE FUNCTION public.record_llm_api_key_attempt(
  p_key_id uuid,
  p_success boolean,
  p_cooldown_until timestamptz DEFAULT NULL,
  p_error text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE affected integer;
BEGIN
  IF p_success THEN
    UPDATE public.llm_api_keys
       SET request_count = request_count + 1,
           last_used_at = now()
     WHERE id = p_key_id;
  ELSE
    UPDATE public.llm_api_keys
       SET error_count = error_count + 1,
           last_error = left(COALESCE(p_error, ''), 500),
           cooldown_until = COALESCE(p_cooldown_until, now() + interval '5 minutes')
     WHERE id = p_key_id;
  END IF;
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.record_llm_api_key_attempt(uuid, boolean, timestamptz, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_llm_api_key_attempt(uuid, boolean, timestamptz, text) TO service_role;
