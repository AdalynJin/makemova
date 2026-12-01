-- Project nudges: one reminder email when a project has been quiet for 3 days.
-- The `nudge` Edge Function sends them (supabase/functions/nudge); pg_cron calls it once a day.
--
-- Privacy: due_nudges() and turn_off_nudges() run only as service_role (the Edge Function).
-- They return a project's title and stage, never anyone's answers, briefs or critiques.

alter table public.profiles
  add column email_nudges boolean not null default true,
  add column nudge_token uuid not null default gen_random_uuid() unique;

alter table public.projects
  add column nudged_at timestamptz;

-- Projects to nudge: confirmed owner, reminders on, not reflected or finished,
-- quiet for `quiet`, and not nudged since the last thing that happened in it.
create function public.due_nudges(quiet interval default interval '3 days')
returns table (project_id uuid, email text, display_name text, title text, stage text, nudge_token uuid)
language sql
stable
security definer set search_path = ''
as $$
  with activity as (
    select
      p.id, p.owner_id, p.title, p.nudged_at,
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
    where p.status in ('draft', 'active')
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
    and (a.nudged_at is null or a.nudged_at < a.last_at)
  order by a.last_at
  limit 50;
$$;

-- "Turn off reminders" link and one-click List-Unsubscribe.
create function public.turn_off_nudges(token uuid)
returns boolean
language sql
security definer set search_path = ''
as $$
  with off as (
    update public.profiles set email_nudges = false where nudge_token = token returning 1
  )
  select exists (select 1 from off);
$$;

-- The daily cron call proves itself with a random token kept in Vault. Nobody types or sees it.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'nudge_cron_token', 'Header token for the daily nudge cron call');

create function public.nudge_cron_token_ok(token text)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'nudge_cron_token' and decrypted_secret = token);
$$;

revoke all on function public.due_nudges(interval) from public, anon, authenticated;
revoke all on function public.turn_off_nudges(uuid) from public, anon, authenticated;
revoke all on function public.nudge_cron_token_ok(text) from public, anon, authenticated;
grant execute on function public.due_nudges(interval) to service_role;
grant execute on function public.turn_off_nudges(uuid) to service_role;
grant execute on function public.nudge_cron_token_ok(text) to service_role;
