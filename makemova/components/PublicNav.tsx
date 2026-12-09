import { router, usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { QuickGuide } from '@/components/QuickGuide';
import { useAuth } from '@/lib/auth';

type Props = {
  onSection?: (id: 'how' | 'example' | 'plans') => void;
  /** On the homepage: the logo goes back to the top. */
  onHome?: () => void;
};

/**
 * Figma: R4/Nav · Public. One bar for every public page (homepage, sign in, create account, password pages,
 * Privacy, Terms, 404): 81 tall, How it works · Example project · Plans, then Quick guide · Sign in · Create account.
 */
export function PublicNav({ onSection, onHome }: Props) {
  const { session } = useAuth();
  const [guide, setGuide] = useState(false);
  // The page you are on stays in the bar but does nothing, so the bar never changes shape between pages.
  const path = usePathname();
  const onSignIn = path === '/sign-in';
  const onCreate = path === '/create-account';
  const link = 'font-medium text-action text-ink';
  const go = (id: 'how' | 'example' | 'plans') => (onSection ? onSection(id) : router.push(`/#${id}` as never));
  return (
    <View className="h-homeNavHeight flex-row items-center justify-between border-b border-border bg-white px-32 lg:px-64">
      <View className="flex-row items-center gap-24 lg:gap-56">
        <Logo home onHome={onHome} />
        {/* Below lg the section links step aside; the homepage itself is the way down. */}
        <View className="hidden flex-row items-center gap-36 lg:flex">
          <Pressable accessibilityRole="link" onPress={() => go('how')}>
            <Text className={link}>How it works</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => go('example')}>
            <Text className={link}>Example project</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => go('plans')}>
            <Text className={link}>Plans</Text>
          </Pressable>
        </View>
      </View>
      <View className="flex-row items-center gap-20 lg:gap-36">
        <Pressable accessibilityRole="button" onPress={() => setGuide(true)} className="flex-row items-center gap-6">
          <Icon name="help" />
          <Text className={link}>Quick guide</Text>
        </Pressable>
        {session ? (
          <Button label="My projects" size="nav" arrow onPress={() => router.push('/projects')} />
        ) : (
          <>
            <Pressable
              accessibilityRole="link"
              accessibilityState={{ selected: onSignIn }}
              disabled={onSignIn}
              onPress={() => router.push('/sign-in')}
            >
              <Text className="pr-8 font-semibold text-action text-ink">Sign in</Text>
            </Pressable>
            <Button
              label="Create account"
              size="nav"
              arrow
              onPress={() => {
                if (!onCreate) router.push('/create-account');
              }}
            />
          </>
        )}
      </View>
      <QuickGuide visible={guide} onClose={() => setGuide(false)} />
    </View>
  );
}
