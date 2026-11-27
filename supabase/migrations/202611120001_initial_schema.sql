-- CampusFlow Sprint 1 foundation.
-- Apply this migration only after reviewing it in your Supabase project.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  university text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  due_at timestamptz,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete cascade,
  remind_at timestamptz not null,
  is_sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_user_id_idx on public.tasks (user_id);
create index tasks_due_at_idx on public.tasks (due_at);
create index reminders_user_id_idx on public.reminders (user_id);
create index reminders_task_id_idx on public.reminders (task_id);
create index reminders_remind_at_idx on public.reminders (remind_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

create trigger reminders_set_updated_at
before update on public.reminders
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.reminders enable row level security;

create policy "Users can read their profile"
on public.profiles for select
to authenticated
using (id = (select auth.uid()));

create policy "Users can create their profile"
on public.profiles for insert
to authenticated
with check (id = (select auth.uid()));

create policy "Users can update their profile"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Users can delete their profile"
on public.profiles for delete
to authenticated
using (id = (select auth.uid()));

create policy "Users can read their tasks"
on public.tasks for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can create their tasks"
on public.tasks for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can update their tasks"
on public.tasks for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Users can delete their tasks"
on public.tasks for delete
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can read their reminders"
on public.reminders for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can create their reminders"
on public.reminders for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and (
    task_id is null
    or exists (
      select 1
      from public.tasks
      where tasks.id = task_id
        and tasks.user_id = (select auth.uid())
    )
  )
);

create policy "Users can update their reminders"
on public.reminders for update
to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and (
    task_id is null
    or exists (
      select 1
      from public.tasks
      where tasks.id = task_id
        and tasks.user_id = (select auth.uid())
    )
  )
);

create policy "Users can delete their reminders"
on public.reminders for delete
to authenticated
using (user_id = (select auth.uid()));
