-- The nudge email promises "This is the only reminder for this project": nudge each project once, ever.
create or replace function public.due_nudges(quiet interval default interval '3 days')
returns table (project_id uuid, email text, display_name text, title text, stage text, nudge_token uuid)
language sql
stable
security definer set search_path = ''
as $$
  with activity as (
    select
      p.id, p.owner_id, p.title,
      greatest(
        p.created_at,
        (select max(v.created_at) from public.artifact_versions v where v.project_id = p.id),
        (select max(s.created_at) from public.critique_sessions s where s.project_id = p.id)
      ) as last_at,
      exists (select 1 from public.artifact_versions v where v.project_id = p.id) as has_version,
      exists (select 1 from public.critique_sessions s where s.project_id = p.id and s.status = 'done') as has_critique,
      exists (
        select 1 from public.decision_reflections r
        join public.critique_sessions s on s.id = r.session_id
        where s.project_id = p.id
      ) as has_reflection
    from public.projects p
    where p.status in ('draft', 'active') and p.nudged_at is null
  )
  select
    a.id,
    u.email::text,
    pr.display_name,
    a.title,
    case when not a.has_version then 'Brief' when not a.has_critique then 'Make' else 'Revise' end,
    pr.nudge_token
  from activity a
  join public.profiles pr on pr.id = a.owner_id
  join auth.users u on u.id = a.owner_id
  where pr.email_nudges
    and u.email is not null
    and u.email_confirmed_at is not null
    and not a.has_reflection
    and a.last_at < now() - quiet
  order by a.last_at
  limit 50;
$$;
