-- Apply after formacion.sql and ruta.sql. No changes to admin access or past grades.
begin;

create table if not exists public.formation_conversations (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  reason text not null check (reason in ('questions','disagree')),
  comment text check (char_length(comment) <= 600),
  status text not null default 'Pendiente' check (status in ('Pendiente','Asignado','Contactado','Resuelto')),
  leader text not null default '' check (char_length(leader) <= 80),
  revision integer not null default 0,
  notification text not null default 'pending' check (notification in ('pending','failed','sent','legacy')),
  created_at timestamptz not null default now(),
  unique (assessment_id, course_slug, lesson_slug),
  check ((status = 'Pendiente') = (btrim(leader) = ''))
);
alter table public.formation_conversations enable row level security;
revoke all on public.formation_conversations from public, anon, authenticated;
grant select, insert, update on public.formation_conversations to service_role;

-- Bring existing questions into the inbox without sending retroactive mail.
insert into public.formation_conversations
  (assessment_id, course_slug, lesson_slug, reason, notification, created_at)
select a.id, p.course_slug, p.lesson_slug, 'questions', 'legacy', p.updated_at
from public.formation_progress p join public.assessments a on a.journey_user_id = p.user_id
where p.quiz_score = 10 and p.wants_help and a.consent
on conflict (assessment_id, course_slug, lesson_slug) do nothing;

-- Only the server sends a graded checkpoint. The first successful submission wins.
create or replace function public.complete_ipc_quiz(
  p_user uuid, p_checkpoint jsonb, p_response text, p_comment text
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  p public.formation_progress;
  participant_id uuid;
  request_id uuid;
  needs_contact boolean;
begin
  select id into strict participant_id from public.assessments
    where journey_user_id = p_user and consent;
  p := jsonb_populate_record(null::public.formation_progress, p_checkpoint);
  if p.quiz_score is distinct from 10 or p_response is null
    or p_response not in ('continue','questions','disagree') then
    raise exception 'Invalid quiz submission';
  end if;
  needs_contact := p_response <> 'continue';
  insert into public.formation_progress as saved
    (user_id, course_slug, lesson_slug, video_uid, position_seconds, watched, reading_confirmed, quiz_score, wants_help)
  values (p_user, p.course_slug, p.lesson_slug, p.video_uid, p.position_seconds, p.watched, p.reading_confirmed, 10, needs_contact)
  on conflict (user_id, course_slug, lesson_slug) do update
    set video_uid = excluded.video_uid, position_seconds = excluded.position_seconds,
        watched = excluded.watched, reading_confirmed = excluded.reading_confirmed,
        quiz_score = 10, wants_help = excluded.wants_help
    where saved.quiz_score is null;
  if not found then
    select wants_help into strict needs_contact from public.formation_progress
      where user_id = p_user and course_slug = p.course_slug and lesson_slug = p.lesson_slug;
  elsif needs_contact then
    insert into public.formation_conversations (assessment_id, course_slug, lesson_slug, reason, comment)
      values (participant_id, p.course_slug, p.lesson_slug, p_response, nullif(btrim(p_comment),''))
      returning id into request_id;
  end if;
  return jsonb_build_object('requested', needs_contact, 'new_request_id', request_id);
end $$;
revoke all on function public.complete_ipc_quiz(uuid,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.complete_ipc_quiz(uuid,jsonb,text,text) to service_role;
commit;
