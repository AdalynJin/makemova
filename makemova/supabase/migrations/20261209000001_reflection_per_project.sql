-- Reflect · What I learned is saved per project (2026-12-09), not per critique session:
-- a designer can finish a project without ever running a critique.
--   takeaway       ← What will you carry forward?
--   revision_notes ← What changed?
--   next_step      ← Next check
-- One reflection per project; the app saves it with upsert on project_id.
-- The table had 0 rows when this was written, so no data is moved.
--
-- Roll back (only while no row relies on project_id alone):
--   drop policy "Own project reflections" on public.decision_reflections;
--   create policy "Own decision reflections" on public.decision_reflections
--     for all to authenticated using (public.owns_session(session_id)) with check (public.owns_session(session_id));
--   delete from public.decision_reflections where session_id is null;
--   alter table public.decision_reflections drop constraint decision_reflections_project_id_key;
--   alter table public.decision_reflections drop column project_id, drop column takeaway;
--   alter table public.decision_reflections alter column session_id set not null;
--   alter table public.decision_reflections add constraint decision_reflections_session_id_key unique (session_id);

alter table public.decision_reflections
  add column project_id uuid not null references public.projects (id) on delete cascade,
  add column takeaway text;

alter table public.decision_reflections alter column session_id drop not null;
alter table public.decision_reflections drop constraint decision_reflections_session_id_key;
alter table public.decision_reflections add constraint decision_reflections_project_id_key unique (project_id);

-- Access follows project ownership, like the other project children. Anonymous visitors still get nothing.
drop policy "Own decision reflections" on public.decision_reflections;
create policy "Own project reflections" on public.decision_reflections
  for all to authenticated using (public.owns_project(project_id)) with check (public.owns_project(project_id));
