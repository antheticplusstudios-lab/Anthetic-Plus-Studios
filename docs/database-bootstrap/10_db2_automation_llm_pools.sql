-- DB2 incremental migration: provider-specific LLM credentials for isolated automation pools.
-- Apply to the DB2 (billing/automation) Supabase project only.
begin;

alter table public.automation_key_pools
  add column if not exists llm_provider text,
  add column if not exists model text,
  add column if not exists priority integer not null default 100;

update public.automation_key_pools
set llm_provider = case
  when label ilike '%groq%' then 'groq'
  when label ilike '%openrouter%' then 'openrouter'
  when label ilike '%anthropic%' then 'anthropic'
  else 'openai'
end
where provider = 'llm' and llm_provider is null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'automation_key_pools_llm_provider_check'
      and conrelid = 'public.automation_key_pools'::regclass
  ) then
    alter table public.automation_key_pools
      add constraint automation_key_pools_llm_provider_check
      check (provider <> 'llm' or llm_provider in ('openai','groq','openrouter','anthropic'));
  end if;
end $$;

commit;
