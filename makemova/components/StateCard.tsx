import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { asset } from '@/lib/ui';
import { size } from '@/tokens';

type Action = { label: string; onPress: () => void };

type Props = {
  /** Figma: 08 · Rare states. notFound: the 4 o 4 with Opus; private: the pattern tile, a Private project pill and Versa. */
  art: 'notFound' | 'private';
  title: string;
  body: string;
  primary: Action;
  secondary: Action;
  note: string;
};

const box = (r: readonly number[]) => ({ position: 'absolute' as const, left: r[0], top: r[1], width: r[2], height: r[3] });

function NotFoundArt() {
  return (
    <>
      {size.stateDigitLeft.map((left, i) => (
        <Text key={i} className="font-bold text-stateDigit text-ink" style={{ position: 'absolute', left, top: size.stateDigitTop }}>
          4
        </Text>
      ))}
      <Image source={asset.stateLetterO} style={box(size.stateLetterO)} contentFit="fill" />
      <Image source={asset.stateOpus} style={box(size.stateOpus)} contentFit="fill" />
    </>
  );
}

function PrivateArt() {
  return (
    <>
      <View className="overflow-hidden rounded-20" style={box(size.stateTile)}>
        <Image source={asset.stateTile} style={{ width: size.stateTile[2], height: size.stateTile[3] }} contentFit="fill" />
      </View>
      <View className="rounded-pill bg-ink px-14 py-8" style={{ position: 'absolute', left: size.statePill[0], top: size.statePill[1] }}>
        <Text className="font-semibold text-labelUi text-white">Private project</Text>
      </View>
      <Image source={asset.stateVersa} style={box(size.stateVersa)} contentFit="fill" />
    </>
  );
}

/** Figma: State card (12028:96411, 12028:96522). A white card with art, a title, one line of help, two actions and a small note. */
export function StateCard({ art, title, body, primary, secondary, note }: Props) {
  return (
    <View
      className="items-center rounded-24 border border-border bg-white"
      style={{
        width: size.stateCard,
        maxWidth: '100%',
        paddingTop: size.stateCardPadTop,
        paddingBottom: size.stateCardPadBottom,
        paddingHorizontal: size.stateCardPadX,
        gap: size.stateCardGap,
      }}
    >
      <View accessible={false} style={{ width: size.stateArt[0], height: size.stateArt[1] }}>
        {art === 'notFound' ? <NotFoundArt /> : <PrivateArt />}
      </View>
      <Text role="heading" className="text-center font-bold text-stateTitle text-ink">
        {title}
      </Text>
      <Text className="text-center font-regular text-bodyUi text-secondaryText" style={{ maxWidth: size.stateCardBody }}>
        {body}
      </Text>
      <View className="flex-row gap-12">
        <Button label={primary.label} variant="primary" size="md" onPress={primary.onPress} />
        <Button label={secondary.label} variant="secondary" size="md" onPress={secondary.onPress} />
      </View>
      <Text className="text-center font-medium text-bodySmall text-secondaryText">{note}</Text>
    </View>
  );
}
