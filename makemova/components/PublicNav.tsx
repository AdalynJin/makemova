import { router, usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { QuickGuide } from '@/components/QuickGuide';
import { useAuth } from '@/lib/auth';

type Props = {
  /** home: 81 tall with Plans, 15 px text. account: the 64 compact bar on the account pages, 14 px like the app nav. */
  variant?: 'home' | 'account';
  onSection?: (id: 'how' | 'example' | 'plans') => void;
  /** On the homepage: the logo goes back to the top. */
  onHome?: () => void;
};

/** Figma: R4/Nav · Public */
export function PublicNav({ variant = 'account', onSection, onHome }: Props) {
  const { session } = useAuth();
  const home = variant === 'home';
  const [guide, setGuide] = useState(false);
  // On the account pages the card's button is the one primary action. The nav offers the other way in as a
  // secondary button and drops the link to the page you are already on.
  const path = usePathname();
  const onSignIn = !home && path === '/sign-in';
  const onCreate = !home && path === '/create-account';
  const link = home ? 'font-medium text-action text-ink' : 'font-medium text-labelUi text-secondaryText';
  const go = (id: 'how' | 'example' | 'plans') => (onSection ? onSection(id) : router.push(`/#${id}` as never));
  return (
    <View
      className={`flex-row items-center justify-between border-b border-border bg-white px-32 lg:px-64 ${
        home ? 'h-homeNavHeight' : 'h-navHeight'
      }`}
    >
      <View className={`flex-row items-center ${home ? 'gap-24 lg:gap-56' : 'gap-32'}`}>
        <Logo home={home} onHome={onHome} />
        {/* Below lg the homepage section links step aside; the page itself is the way down. */}
        <View className={`flex-row items-center ${home ? 'hidden gap-36 lg:flex' : 'gap-28'}`}>
          <Pressable accessibilityRole="link" onPress={() => go('how')}>
            <Text className={link}>How it works</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => go('example')}>
            <Text className={link}>Example project</Text>
          </Pressable>
          {home && (
            <Pressable accessibilityRole="link" onPress={() => go('plans')}>
              <Text className={link}>Plans</Text>
            </Pressable>
          )}
        </View>
      </View>
      <View className={`flex-row items-center ${home ? 'gap-20 lg:gap-36' : 'gap-24'}`}>
        <Pressable accessibilityRole="button" onPress={() => setGuide(true)} className="flex-row items-center gap-6">
          <Icon name="help" />
          <Text className={link}>
            Quick guide
          </Text>
        </Pressable>
        {session ? (
          <Button
            label="My projects"
            size={home ? 'nav' : 'bar'}
            arrow={home}
            onPress={() => router.push('/projects')}
          />
        ) : (
          <>
            {!onSignIn && !onCreate && (
              <Pressable accessibilityRole="link" onPress={() => router.push('/sign-in')}>
                <Text className={`text-ink font-semibold ${home ? 'pr-8 text-action' : 'text-labelUi'}`}>Sign in</Text>
              </Pressable>
            )}
            {onCreate ? (
              <Button label="Sign in" size="bar" variant="secondary" onPress={() => router.push('/sign-in')} />
            ) : (
              <Button
                label="Create account"
                size={home ? 'nav' : 'bar'}
                variant={home ? 'primary' : 'secondary'}
                arrow={home}
                onPress={() => router.push('/create-account')}
              />
            )}
          </>
        )}
      </View>
      <QuickGuide visible={guide} onClose={() => setGuide(false)} />
    </View>
  );
}
