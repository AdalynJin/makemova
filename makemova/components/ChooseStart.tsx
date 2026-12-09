import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Sticker } from '@/components/Sticker';
import { asset, softShadow, stickerShadow } from '@/lib/ui';
import { size } from '@/tokens';

/** A crew member peeking over a card. Static on purpose: the stickers here don't sway or hop. */
function Peek({ children, style }: { children: ReactNode; style: object }) {
  return (
    <View pointerEvents="none" style={[{ position: 'absolute' }, style]}>
      {children}
    </View>
  );
}

/**
 * Figma: Two ways to start (R5 · My projects, CH01b · First visit). Mate · Make (crew v3) and Arti with the ruler (homepage form)
 * stand on the cards. Choose your work → Flow B · CH01; Browse templates → Shared · Explore practice templates.
 */
export function ChooseStart() {
  // Stacked on tablets, with room above each card for its peeking character.
  return (
    <View className="gap-80 xl:flex-row xl:gap-24">
      <View className="h-choiceCardHeight gap-18 rounded-24 bg-selected p-28 xl:flex-1" style={softShadow}>
        <Peek style={{ left: size.peekMateMakeLeft, bottom: '100%' }}>
          <Sticker crew="mateMake" width={size.peekMateMake} />
        </Peek>
        <Text className="font-semibold text-labelSmall text-ink">YOUR OWN WORK</Text>
        <Text className="font-bold text-choiceTitle text-ink">Bring your own work</Text>
        <Text className="font-regular text-bodyLarge text-secondaryText">
          Set a goal and get help with one design decision.
        </Text>
        <Button label="Choose your work →" size="lg" full onPress={() => router.push('/projects/new')} />
      </View>
      <View className="h-choiceCardHeight gap-18 rounded-24 bg-softBlue p-28 xl:flex-1" style={softShadow}>
        {/* Arti as on the homepage: beret, monocle and the ruler. */}
        <Peek style={{ left: size.peekArtiRulerLeft, bottom: '100%', marginBottom: -size.peekArtiRulerDrop }}>
          <Image
            source={asset.artiRuler}
            accessibilityLabel=""
            style={[{ width: size.peekArtiRuler, height: size.peekArtiRulerHeight }, stickerShadow]}
            contentFit="contain"
          />
        </Peek>
        <Text className="font-semibold text-labelSmall text-ink">GUIDED PRACTICE</Text>
        <Text className="font-bold text-choiceTitle text-ink">Explore practice templates</Text>
        <Text className="font-regular text-bodyLarge text-secondaryText">Learn by trying, comparing and explaining.</Text>
        <Button label="Browse templates →" variant="white" size="lg" full onPress={() => router.push('/templates')} />
      </View>
    </View>
  );
}
