import { supabase } from '@/lib/supabase';

/**
 * Reflect · What I learned, one row per project in decision_reflections
 * (migration 20261209000001). RLS "Own project reflections" lets a designer read and write only their own.
 *   What will you carry forward? → takeaway
 *   What changed?                → revision_notes
 *   Next check                   → next_step
 */
export type Reflection = { takeaway: string | null; changed: string; next: string };

/** This project's saved reflection, or null. */
export async function loadReflection(projectId: string): Promise<Reflection | null> {
  const { data, error } = await supabase
    .from('decision_reflections')
    .select('takeaway, revision_notes, next_step')
    .eq('project_id', projectId)
    .maybeSingle();
  if (error || !data) return null;
  return { takeaway: data.takeaway, changed: data.revision_notes ?? '', next: data.next_step ?? '' };
}

/** Saves it. Throws an Error with a sentence to show in the panel. */
export async function saveReflection(projectId: string, r: Reflection): Promise<void> {
  const { error } = await supabase.from('decision_reflections').upsert(
    { project_id: projectId, takeaway: r.takeaway, revision_notes: r.changed.trim() || null, next_step: r.next.trim() || null },
    { onConflict: 'project_id' },
  );
  if (error) throw new Error('Couldn’t save. Check your connection, then press Finish again.');
}
