create table public.patterns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  config jsonb not null,
  grid jsonb not null,
  symbols jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.patterns enable row level security;

create policy "Users can view their own patterns"
on public.patterns for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own patterns"
on public.patterns for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own patterns"
on public.patterns for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own patterns"
on public.patterns for delete
to authenticated
using (auth.uid() = user_id);

create index patterns_user_id_updated_at_idx on public.patterns (user_id, updated_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger patterns_set_updated_at
before update on public.patterns
for each row execute function public.set_updated_at();