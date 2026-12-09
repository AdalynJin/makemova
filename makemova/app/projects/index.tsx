import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, ScrollView, Text, TextInput, View } from 'react-native';

import { AppNav } from '@/components/AppNav';
import { CrewMosaic } from '@/components/CrewMosaic';
import { Button } from '@/components/Button';
import { ChooseStart } from '@/components/ChooseStart';
import { DeletedProjectToast } from '@/components/DeletedProjectToast';
import { DeleteProjectConfirmation } from '@/components/DeleteProjectConfirmation';
import { ProjectActions } from '@/components/ProjectActions';
import { useAuth } from '@/lib/auth';
import { deleteOnLeave, deleteProject, finishDeletes } from '@/lib/deletes';
import { isOffline } from '@/lib/online';
import { supabase } from '@/lib/supabase';
import type { Project } from '@/lib/types';
import { softShadow } from '@/lib/ui';
import { color, opacity, size } from '@/tokens';

/** A project card: the newest version's screen is its thumbnail. */
type Card = Project & { version: number; thumb: string | null };
type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; projects: Card[] };

function edited(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'edited today';
  if (days === 1) return 'edited yesterday';
  return `edited ${days} days ago`;
}

/** Figma: R5 · My projects · Compact cards (11125:41069) and CH01b · My projects · First visit (11125:41239) */
export default function Projects() {
  const { session, loading } = useAuth();
  const userId = session?.user.id;
  const tokenRef = useRef<string | undefined>(undefined);
  tokenRef.current = session?.access_token;
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  // ⋯ → R5 · Project actions → R5 · Delete project confirmation → "Project deleted." with Undo.
  const [actionsFor, setActionsFor] = useState<Project | null>(null);
  const [confirmFor, setConfirmFor] = useState<Project | null>(null);
  const [pending, setPending] = useState<Project | null>(null);
  const [deletedAny, setDeletedAny] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const pendingRef = useRef<Project | null>(null);
  pendingRef.current = pending;

  /** Takes the waiting project off the list for good. Undo is gone once this runs. */
  const takePending = useCallback(() => {
    const project = pendingRef.current;
    if (!project) return null;
    pendingRef.current = null;
    setPending(null);
    setLoad((prev) =>
      prev.status === 'ready' ? { ...prev, projects: prev.projects.filter((p) => p.id !== project.id) } : prev,
    );
    return project;
  }, []);

  /** Makes the waiting delete for real. If it fails, the list reloads with the project back on it. */
  const flush = useCallback(() => {
    if (!userId) return;
    const project = takePending();
    if (!project) return;
    void deleteProject(userId, project.id)
      .catch(() => false)
      .then((done) => {
        if (done) return;
        setDeleteError('This project could not be deleted. Try again.');
        setAttempt((value) => value + 1);
      });
  }, [takePending, userId]);

  /** The tab is closing, so the delete must not wait for anything. */
  const flushOnLeave = useCallback(() => {
    if (!userId || !tokenRef.current) return;
    const project = takePending();
    if (project) deleteOnLeave(userId, project.id, tokenRef.current);
  }, [takePending, userId]);

  // Undo stays available while the toast shows; the delete is made when the designer leaves this page
  // (another screen, closing the tab, or unmount).
  useFocusEffect(useCallback(() => flush, [flush]));
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return flush;
    window.addEventListener('pagehide', flushOnLeave);
    return () => {
      window.removeEventListener('pagehide', flushOnLeave);
      flush();
    };
  }, [flush, flushOnLeave]);

  function confirmDelete() {
    const project = confirmFor;
    if (!project) return;
    flush();
    setConfirmFor(null);
    setDeleteError(null);
    pendingRef.current = project;
    setPending(project);
    setDeletedAny(true);
  }

  function undoDelete() {
    pendingRef.current = null;
    setPending(null);
  }

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void (async () => {
      // Deletes a closed tab cut short come first, so those projects never reappear.
      const hidden = await finishDeletes(userId);
      // RLS returns only the signed-in designer's own projects.
      const { data, error } = await supabase
        .from('projects')
        .select('id, owner_id, title, status, skill_focus, created_at, artifact_versions(version_number, file_ref)')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });
      if (!active) return;
      if (error) {
        // Never show the raw system error (e.g. "TypeError: Failed to fetch"): say what happened in plain words.
        setLoad({
          status: 'error',
          message: isOffline()
            ? 'You’re offline. Your projects are safe. Reconnect, then try again.'
            : 'Something went wrong on our side. Your projects are safe. Try again in a moment.',
        });
        return;
      }
      const rows = (data ?? []).filter((p) => !hidden.includes(p.id));
      const latest = rows.map((p) =>
        [...((p.artifact_versions ?? []) as { version_number: number; file_ref: string | null }[])]
          .filter((v) => v.file_ref)
          .sort((a, b) => b.version_number - a.version_number)[0],
      );
      // One signed URL per project's newest screen, in a single request.
      const paths = latest.flatMap((v) => (v?.file_ref ? [v.file_ref] : []));
      const signed = paths.length
        ? ((await supabase.storage.from('artifacts').createSignedUrls(paths, 60 * 60)).data ?? [])
        : [];
      if (!active) return;
      const urls = new Map(signed.map((s) => [s.path, s.signedUrl]));
      setLoad({
        status: 'ready',
        projects: rows.map(({ artifact_versions: _versions, ...p }, i) => ({
          ...p,
          version: latest[i]?.version_number ?? 1,
          thumb: (latest[i]?.file_ref && urls.get(latest[i].file_ref)) || null,
        })),
      });
    })();
    return () => { active = false; };
  }, [attempt, userId]);

  const remaining = useMemo(
    () => (load.status === 'ready' ? load.projects.filter((p) => p.id !== pending?.id) : []),
    [load, pending],
  );
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? remaining.filter((p) => p.title.toLowerCase().includes(q)) : remaining;
  }, [remaining, query]);

  if (loading) return null;
  if (!session) return <Redirect href="/sign-in" />;

  const firstVisit = load.status === 'ready' && load.projects.length === 0 && !deletedAny;
  const allDeleted = load.status === 'ready' && deletedAny && remaining.length === 0;

  return (
    <View className="flex-1 bg-paper">
      <AppNav />
      <View className="flex-1">
        {/* Figma: MOVA · Decorative background / Projects. Crew mosaic at 4%, repeat from the body top-left. */}
        <CrewMosaic opacity={opacity.patternProjects} />
        <ScrollView className="flex-1" contentContainerClassName="px-32 pt-64 pb-96 lg:px-64">
          {load.status === 'loading' && (
            <View className="items-center py-96">
              <ActivityIndicator color={color.ink} />
            </View>
          )}

          {load.status === 'error' && (
            <View className="w-column gap-12 rounded-12 border border-border bg-white p-20" style={softShadow}>
              <Text className="font-semibold text-cardTitle text-ink">Projects could not load</Text>
              <Text className="font-regular text-bodyUi text-secondaryText">{load.message}</Text>
              <Button label="Try again" variant="white" size="sm" onPress={() => {
                setLoad({ status: 'loading' });
                setAttempt((value) => value + 1);
              }} />
            </View>
          )}

          {firstVisit && (
            <View className="gap-24">
              <View className="gap-8 pb-12">
                <Text className="font-bold text-pageTitle text-ink">My projects</Text>
                <Text className="font-regular text-nav text-secondaryText">
                  Bring your work or start from a template.
                </Text>
              </View>
              <ChooseStart />
              <View className="gap-8 rounded-12 border border-border bg-white p-20" style={softShadow}>
                <Text className="font-semibold text-nav text-ink">Upload, manual comparison and saved notes are free.</Text>
                <Text className="font-regular text-bodyUi text-secondaryText">
                  A quick critique costs 5 credits per version. You confirm before it runs.
                </Text>
                <Text accessibilityRole="link" onPress={() => router.push('/account/credits')} className="font-semibold text-labelUi text-ink">
                  See every AI credit rate →
                </Text>
              </View>
            </View>
          )}

          {load.status === 'ready' && !firstVisit && (
            <View className="gap-24">
              <View className="flex-row items-start justify-between">
                <View className="gap-8">
                  <Text className="font-bold text-pageTitle text-ink">My projects</Text>
                  <Text className="font-regular text-bodySmall text-secondaryText">
                    {remaining.length} {remaining.length === 1 ? 'project' : 'projects'}
                  </Text>
                </View>
                <Button label="Start a project" width={size.startButton} onPress={() => router.push('/projects/new')} />
              </View>

              <View className="flex-row items-center gap-16">
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search projects"
                  placeholderTextColor={color.ink}
                  className="h-control w-column rounded-pill border border-ink bg-white px-20 text-center font-semibold text-labelUi text-ink"
                  style={{ outlineStyle: 'none' } as never}
                />
                <Text className="font-regular text-bodySmall text-secondaryText">Recently edited</Text>
              </View>

              <View className="flex-row flex-wrap gap-24">
                {shown.map((p) => (
                  <View
                    key={p.id}
                    className="w-column gap-12 rounded-10 border border-border bg-white p-16"
                    style={softShadow}
                  >
                    <View className="h-thumbHeight items-center justify-center overflow-hidden rounded-6 bg-paper">
                      {p.thumb ? (
                        <Image
                          source={{ uri: p.thumb }}
                          accessibilityLabel={`${p.title}, newest version`}
                          resizeMode="contain"
                          className="h-full w-full"
                        />
                      ) : (
                        <Text className="font-bold text-sectionUi text-border">{p.title.slice(0, 1).toUpperCase()}</Text>
                      )}
                    </View>
                    <View className="flex-row items-center justify-between pt-6">
                      <Text numberOfLines={1} className="flex-1 font-semibold text-cardTitle text-ink">
                        {p.title}
                      </Text>
                      <Button
                        label="⋯"
                        variant="quiet"
                        size="sm"
                        width={size.controlSmall}
                        onPress={() => setActionsFor(p)}
                      />
                    </View>
                    <Text className="font-regular text-bodySmall text-secondaryText">
                      Brief · v{p.version} · {edited(p.created_at)}
                    </Text>
                    <Button
                      label="Open project →"
                      variant="white"
                      size="sm"
                      full
                      onPress={() => router.push(`/projects/${p.id}`)}
                    />
                  </View>
                ))}
                {shown.length === 0 && !allDeleted && (
                  <Text className="font-regular text-bodyUi text-secondaryText">No projects match “{query}”.</Text>
                )}
              </View>

              {/* Figma: No projects yet — shown once the last project is deleted. */}
              {allDeleted && (
                <View className="gap-12 bg-paper p-32">
                  <Text className="font-bold text-heading text-ink">Start your first project.</Text>
                  <Text className="font-regular text-bodyUi text-secondaryText">
                    Choose the café brief or bring a screen you want to improve.
                  </Text>
                  <Button label="Start a project" width={size.startButton} onPress={() => router.push('/projects/new')} />
                </View>
              )}
              {pending && <DeletedProjectToast onUndo={undoDelete} />}
              {deleteError && <DeletedProjectToast message={deleteError} />}

              <View className="mt-12 border-t border-border" />
              <View className="gap-4 pb-28">
                <Text className="font-semibold text-sectionUi text-ink">Choose how to start</Text>
                <Text className="font-regular text-bodySmall text-secondaryText">
                  Bring your work or start from a template.
                </Text>
              </View>
              <ChooseStart />
            </View>
          )}
        </ScrollView>
      </View>

      <ProjectActions
        visible={!!actionsFor}
        onClose={() => setActionsFor(null)}
        onDelete={() => {
          setConfirmFor(actionsFor);
          setActionsFor(null);
        }}
      />
      <DeleteProjectConfirmation
        project={confirmFor?.title ?? null}
        onConfirm={confirmDelete}
        onClose={() => setConfirmFor(null)}
      />
    </View>
  );
}
