create extension if not exists pgcrypto;

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  workload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.scenarios enable row level security;

-- CIA demo policy: public read/insert/delete for evaluator-friendly share links.
-- For a real production app, replace these with authenticated user/tenant policies.
drop policy if exists "CloudWise public read scenarios" on public.scenarios;
create policy "CloudWise public read scenarios"
on public.scenarios for select to anon using (true);

drop policy if exists "CloudWise public insert scenarios" on public.scenarios;
create policy "CloudWise public insert scenarios"
on public.scenarios for insert to anon with check (true);

drop policy if exists "CloudWise public delete scenarios" on public.scenarios;
create policy "CloudWise public delete scenarios"
on public.scenarios for delete to anon using (true);
