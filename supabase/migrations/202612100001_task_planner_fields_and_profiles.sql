-- Adds the planner fields used by the CampusFlow clients and creates a profile
-- automatically whenever a Supabase Auth user is created.

alter table public.tasks
  add column if not exists category text not null default 'Academic'
    check (category in ('Academic', 'Personal')),
  add column if not exists course text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), '')
  )
  on conflict (id) do update
  set full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles for users created before this migration.
insert into public.profiles (id, email, full_name)
select id, coalesce(email, ''), nullif(trim(raw_user_meta_data ->> 'full_name'), '')
from auth.users
on conflict (id) do update
set full_name = coalesce(excluded.full_name, public.profiles.full_name);
