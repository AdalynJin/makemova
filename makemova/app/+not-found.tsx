import { router, Stack } from 'expo-router';
import { Linking } from 'react-native';

import { AppNav } from '@/components/AppNav';
import { PublicNav } from '@/components/PublicNav';
import { StateCard } from '@/components/StateCard';
import { StatePage } from '@/components/StatePage';
import { useAuth } from '@/lib/auth';
import { CONTACT_EMAIL } from '@/lib/legal';

/** Figma: 08 · Rare states · State · Page not found (12021:84159). Any address the app has no page for. */
export default function NotFound() {
  const { session } = useAuth();
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <StatePage nav={session ? <AppNav /> : <PublicNav />}>
        <StateCard
          art="notFound"
          title="This page isn’t here."
          body="The link may be old, or the page moved. Your projects are where you left them."
          primary={session ? { label: 'Go to My projects', onPress: () => router.replace('/projects') } : { label: 'Go to home', onPress: () => router.replace('/') }}
          secondary={{ label: 'Contact us', onPress: () => Linking.openURL(`mailto:${CONTACT_EMAIL}`) }}
          note="Error 404 · even Opus couldn’t find it"
        />
      </StatePage>
    </>
  );
}
