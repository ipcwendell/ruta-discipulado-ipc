-- Apply once after formacion.sql. Existing anonymous results stay unlinked.
begin;
alter table public.assessments
  add column if not exists journey_user_id uuid,
  add column if not exists contact_requested_at timestamptz;
alter table public.gift_assessments add column if not exists journey_user_id uuid;
create unique index if not exists ipc_journey_diagnosis on public.assessments (journey_user_id);
create unique index if not exists ipc_journey_gifts on public.gift_assessments (journey_user_id);

-- Only the server supplies the verified identity, scores and canonical answers.
-- A retry or second tab must not create another assessment or replace a result.
create or replace function public.save_ipc_journey(p_user uuid, p_kind text, p_result jsonb, p_answers jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  a public.assessments;
  g public.gift_assessments;
  saved_id uuid;
begin
  if p_user is null then raise exception 'Missing identity'; end if;
  if p_kind = 'diagnosis' then
    a := jsonb_populate_record(null::public.assessments, p_result);
    insert into public.assessments (journey_user_id, participant_name, email, phone, membership_status,
      ministry, consent, result_stage, result_role, next_step, strengths, growth_areas, stage_scores, follow_up_status)
    values (p_user, a.participant_name, a.email, a.phone, a.membership_status, a.ministry, true,
      a.result_stage, a.result_role, a.next_step, a.strengths, a.growth_areas, a.stage_scores, 'Nuevo')
    on conflict (journey_user_id) do nothing returning id into saved_id;
    if saved_id is not null then
      insert into public.assessment_answers (assessment_id, question_id, stage, question_text, answer_label, answer_value, is_critical)
        select saved_id, question_id, stage, question_text, answer_label, answer_value, is_critical
        from jsonb_populate_recordset(null::public.assessment_answers, p_answers);
    end if;
  elsif p_kind = 'gifts' then
    select * into strict a from public.assessments where journey_user_id = p_user and consent;
    g := jsonb_populate_record(null::public.gift_assessments, p_result);
    insert into public.gift_assessments (journey_user_id, participant_name, email, phone, membership_status,
      ministry, consent, top_gifts, gift_scores, next_step, pastoral_note)
    values (p_user, a.participant_name, a.email, a.phone, a.membership_status, a.ministry, true,
      g.top_gifts, g.gift_scores, g.next_step, g.pastoral_note)
    on conflict (journey_user_id) do nothing returning id into saved_id;
    if saved_id is not null then
      insert into public.gift_assessment_answers (gift_assessment_id, question_id, gift, question_text, answer_value)
        select saved_id, question_id, gift, question_text, answer_value
        from jsonb_populate_recordset(null::public.gift_assessment_answers, p_answers);
    end if;
  else raise exception 'Unknown assessment';
  end if;
  return saved_id;
end $$;
revoke all on function public.save_ipc_journey(uuid,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_ipc_journey(uuid,text,jsonb,jsonb) to service_role;
commit;
