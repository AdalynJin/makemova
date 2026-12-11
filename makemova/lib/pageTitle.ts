import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

const SITE = 'Makemova';

/** Browser tab names by address. The homepage is just the site's name; a project is named after itself (useProjectTitle). */
const TITLES: Record<string, string> = {
  '/': '',
  '/sign-in': 'Sign in',
  '/create-account': 'Create account',
  '/reset-password': 'Reset password',
  '/update-password': 'New password',
  '/projects': 'My projects',
  '/projects/new': 'New project',
  '/templates': 'Practice templates',
  '/account/plans': 'Plans',
  '/account/credits': 'Credits',
  '/privacy': 'Privacy',
  '/terms': 'Terms',
};

const projectTitles: Record<string, string> = {};

function nameTab(path: string) {
  if (Platform.OS !== 'web') return;
  const title = TITLES[path] ?? (path.startsWith('/projects/') ? (projectTitles[path] ?? 'Project') : 'Page not found');
  document.title = title ? `${title} · ${SITE}` : SITE;
}

/** Root layout: names the browser tab after the page, so several open tabs can be told apart. */
export function usePageTitle() {
  const path = usePathname();
  useEffect(() => nameTab(path), [path]);
}

/** A project page: its tab carries the project's own name once it has loaded. */
export function useProjectTitle(id: string, title: string | undefined) {
  const path = usePathname();
  useEffect(() => {
    if (!title) return;
    projectTitles[`/projects/${id}`] = title;
    nameTab(path);
  }, [id, title, path]);
}
