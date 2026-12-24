-- Run after schema.sql, before enabling registration. Existing diagnoses and anonymous
-- progress are not reassigned to newly registered participants.
begin;

-- The original IPC database only permits 'admin' rows in profiles. Participants
-- belong in auth.users, never in this legacy staff directory.
do $$
begin
  if exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass and not tgisinternal
      and tgname = 'on_auth_user_created'
      and tgfoid = to_regprocedure('public.handle_new_user_profile()')
  ) then
    drop trigger on_auth_user_created on auth.users;
  end if;
end $$;

create table if not exists public.formation_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.formation_videos (
  course_slug text not null,
  lesson_slug text not null,
  draft_uid text,
  published_uid text,
  duration_seconds integer,
  published_at timestamptz,
  primary key (course_slug, lesson_slug),
  check (published_uid is null or (duration_seconds is not null and duration_seconds >= 300))
);
create table if not exists public.formation_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  video_uid text not null,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  watched boolean not null default false,
  reading_confirmed boolean not null default false,
  quiz_score smallint check (quiz_score = 10),
  wants_help boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug),
  check (not reading_confirmed or watched),
  check (quiz_score is null or reading_confirmed)
);

alter table public.formation_admins enable row level security;
alter table public.formation_videos enable row level security;
alter table public.formation_progress enable row level security;
revoke all on public.formation_admins, public.formation_videos, public.formation_progress from public, anon, authenticated;
grant select on public.formation_admins to service_role;
grant select, insert, update on public.formation_videos, public.formation_progress to service_role;

create or replace function public.is_formation_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.formation_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_formation_admin() from public, anon;
grant execute on function public.is_formation_admin() to authenticated;

-- Existing policies may allow every authenticated user. A restrictive policy is
-- combined with AND, so a permissive policy cannot grant participants access.
do $$
declare t text;
begin
  foreach t in array array['assessments','assessment_answers','admin_notes','admin_profiles','profiles',
    'gift_assessments','gift_assessment_answers','learning_progress']
  loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on public.%I from anon', t);
      execute format('drop policy if exists ipc_admin_only on public.%I', t);
      execute format('create policy ipc_admin_only on public.%I as restrictive for all to authenticated
        using ((select public.is_formation_admin())) with check ((select public.is_formation_admin()))', t);
    end if;
  end loop;
end $$;

-- A late playback checkpoint from a second tab must not undo a passing quiz.
create or replace function public.keep_formation_progress()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.quiz_score = 10 then return old; end if;
  if old.video_uid = new.video_uid then
    new.position_seconds := greatest(old.position_seconds, new.position_seconds);
    new.watched := old.watched or new.watched;
    new.reading_confirmed := old.reading_confirmed or new.reading_confirmed;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists keep_progress on public.formation_progress;
create trigger keep_progress before update on public.formation_progress
  for each row execute function public.keep_formation_progress();
commit;

-- Run separately with the actual UUID of each approved administrator:
-- insert into public.formation_admins(user_id) values ('UUID') on conflict do nothing;
