import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { Link, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { CONTACT_EMAIL } from '@/lib/legal';
import { asset } from '@/lib/ui';
import { size } from '@/tokens';

type Section = 'how' | 'example' | 'plans' | 'faq';

type Props = {
  /** On the homepage the section links scroll the page instead of opening it again. */
  onSection?: (s: Section) => void;
  /** On the homepage the logo goes back to the top. */
  onHome?: () => void;
  /** Scroll story's last chapter: one row of links under the standing crew, as tall as the study's footer. */
  compact?: boolean;
};

type Item = { label: string } & ({ section: Section } | { href: Href } | { mail: true });

const columns: [string, Item[]][] = [
  [
    'Product',
    [
      { label: 'How it works', section: 'how' },
      { label: 'Example project', section: 'example' },
      { label: 'Plans', section: 'plans' },
      { label: 'Practice templates', href: '/templates' },
    ],
  ],
  [
    'Get started',
    [
      { label: 'Create account', href: '/create-account' },
      { label: 'Sign in', href: '/sign-in' },
    ],
  ],
  [
    'Help',
    [
      { label: 'Common questions', section: 'faq' },
      { label: 'Contact us', mail: true },
    ],
  ],
  [
    'Trust and legal',
    [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  ],
];

const link = 'font-medium text-labelUi text-onDarkMuted';
const mail = () => Linking.openURL(`mailto:${CONTACT_EMAIL}`);

function FooterLink({ item, onSection }: { item: Item; onSection?: (s: Section) => void }) {
  if ('mail' in item) {
    return (
      <Pressable accessibilityRole="link" onPress={mail}>
        <Text className={link}>{item.label}</Text>
      </Pressable>
    );
  }
  if ('href' in item) {
    return (
      <Link href={item.href} className={link}>
        {item.label}
      </Link>
    );
  }
  if (onSection) {
    const { section } = item;
    return (
      <Pressable accessibilityRole="link" onPress={() => onSection(section)}>
        <Text className={link}>{item.label}</Text>
      </Pressable>
    );
  }
  return (
    <Link href={`/#${item.section}` as never} className={link}>
      {item.label}
    </Link>
  );
}

/** Figma: Footer (4. Components, 11996:80275): colored Reverse wordmark, four columns. On the homepage, Privacy and Terms. */
export function Footer({ onSection, onHome, compact }: Props) {
  const home = (
    <Link
      href="/"
      asChild
      onPress={(event) => {
        if (!onHome) return;
        event.preventDefault();
        onHome();
      }}
    >
      <Pressable accessibilityRole="link" accessibilityLabel="Makemova home" className="self-start">
        <Image accessibilityLabel="" source={asset.wordmarkReverse} style={{ width: size.footerWordmark[0], height: size.footerWordmark[1] }} contentFit="contain" />
      </Pressable>
    </Link>
  );
  const bottom = (
    <View className={`flex-row flex-wrap justify-between gap-24 border-t border-inkDivider px-32 lg:px-64 ${compact ? 'pb-20 pt-16' : 'pb-32 pt-24'}`}>
      <Text className="font-medium text-bodySmall text-onDarkMuted">© 2026 Makemova</Text>
      <Pressable accessibilityRole="link" onPress={mail}>
        <Text className="font-medium text-bodySmall text-onDarkMuted">{CONTACT_EMAIL}</Text>
      </Pressable>
    </View>
  );
  if (compact) {
    return (
      <View className="flex-1 justify-between bg-ink">
        <View className="flex-row items-center justify-between gap-40 px-64 pt-36">
          {home}
          <View className="flex-row flex-wrap justify-end gap-24">
            {columns.flatMap(([, items]) => items).map((item) => (
              <FooterLink key={item.label} item={item} onSection={onSection} />
            ))}
          </View>
        </View>
        {bottom}
      </View>
    );
  }
  return (
    <View className="bg-ink">
      <View className="gap-48 px-32 pb-56 pt-64 lg:flex-row lg:gap-56 lg:px-64">
        <View className="gap-16 lg:flex-1">
          {home}
          <Text className="font-medium text-labelUi text-onDarkMuted">Know why your design works.</Text>
        </View>
        <View className="flex-row flex-wrap gap-56">
          {columns.map(([heading, items]) => (
            <View key={heading} className="gap-12">
              <Text accessibilityRole="header" className="font-semibold text-labelUi text-white">
                {heading}
              </Text>
              {items.map((item) => (
                <FooterLink key={item.label} item={item} onSection={onSection} />
              ))}
            </View>
          ))}
        </View>
      </View>
      {bottom}
    </View>
  );
}
