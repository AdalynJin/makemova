import { Image } from 'expo-image';
import { View } from 'react-native';

import { peekSource } from '@/lib/peeks';
import { useReducedMotion } from '@/lib/motion';
import { peekArt, peekPanelShadow, peekPlace, peekTitleWidth } from '@/tokens';

export type PeekName = keyof typeof peekArt;
export type PeekPlace = keyof typeof peekPlace;

type Props = {
  name: PeekName;
  /** dialog, toast, panel or title: the scale and placement from the push checklist (2026-12-09). */
  place: PeekPlace;
  /** Override the right offset (the art's right edge from the card's right edge). */
  right?: number;
  /** Centre it instead of pinning it to the right. */
  centre?: boolean;
};

/**
 * A crew peek animation standing on the top edge of the card it sits in: the art's flat cut line meets the edge.
 * The parent must be position: relative (React Native views are). Decorative, so hidden from screen readers.
 */
export function Peek({ name, place, right, centre }: Props) {
  const reduced = useReducedMotion();
  const art = peekArt[name] as readonly number[];
  const [w, h, cut] = art;
  // Files have different canvas widths: scale by the shared width so every character comes out the same size.
  const base = art[3] ?? w;
  // Evens out the empty space beside the body, so the dialog Mates line up with each other.
  const shift = art[4] ?? 0;
  const P = peekPlace[place];
  const titleWidth = name in peekTitleWidth ? peekTitleWidth[name as keyof typeof peekTitleWidth] : P.width;
  const k = (place === 'title' ? titleWidth : P.width) / base;
  const side = 'right' in P ? P.right : 0;
  if ('gap' in P) {
    // Beside a page title: just after its right end, feet on the title's bottom edge.
    return (
      <Image
        source={peekSource[name]}
        autoplay={!reduced}
        accessibilityLabel=""
        accessible={false}
        pointerEvents="none"
        style={{ position: 'absolute', left: '100%', marginLeft: P.gap, bottom: -(h - cut) * k, width: w * k, height: h * k }}
        contentFit="fill"
      />
    );
  }
  if (place === 'panel') {
    // Over the café mock: a deeper shadow, cut off at the card's edge so Mate stays tucked behind it. The plain art
    // sits on top, so hands that rest over the edge stay whole.
    const pad = peekPanelShadow.pad;
    const art = { position: 'absolute' as const, width: w * k, height: h * k };
    return (
      <View pointerEvents="none" style={{ position: 'absolute', top: -cut * k, right: right ?? side - shift * k, width: w * k, height: h * k }}>
        <View style={{ position: 'absolute', left: -pad, top: -pad, width: w * k + pad * 2, height: cut * k + pad, overflow: 'hidden' }}>
          <Image
            source={peekSource[name]}
            autoplay={!reduced}
            accessibilityLabel=""
            style={{ ...art, left: pad, top: pad, filter: peekPanelShadow.filter } as object}
            contentFit="fill"
          />
        </View>
        <Image source={peekSource[name]} autoplay={!reduced} accessibilityLabel="" style={{ ...art, left: 0, top: 0 }} contentFit="fill" />
      </View>
    );
  }
  return (
    <Image
      source={peekSource[name]}
      autoplay={!reduced}
      accessibilityLabel=""
      accessible={false}
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: -cut * k,
        width: w * k,
        height: h * k,
        ...(centre ? { left: '50%', marginLeft: (-w * k) / 2 } : { right: right ?? side - shift * k }),
      }}
      contentFit="fill"
    />
  );
}
