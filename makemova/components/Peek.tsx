import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { peekLayerSource, peekSource } from '@/lib/peeks';
import { useReducedMotion } from '@/lib/motion';
import { peekArt, peekLayerArt, peekPlace, peekTitleWidth, play } from '@/tokens';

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
  const layered = name in peekLayerSource ? name as keyof typeof peekLayerSource : null;
  const [w, h, cut] = layered ? peekLayerArt[layered].frame : peekArt[name];
  const P = peekPlace[place];
  const titleWidth = name in peekTitleWidth ? peekTitleWidth[name as keyof typeof peekTitleWidth] : P.width;
  const k = (place === 'title' ? titleWidth : P.width) / w;
  const side = 'right' in P ? P.right : 0;
  if (layered && place !== 'title') {
    const geometry = peekLayerArt[layered];
    return (
      <View pointerEvents="none" style={{ position: 'absolute', top: -cut * k, width: w * k, height: h * k, ...(centre ? { left: '50%', marginLeft: (-w * k) / 2 } : { right: right ?? side }) }}>
        <LiftedBody name={layered} scale={k} reduced={reduced} />
        <Image source={peekLayerSource[layered].prop} accessibilityLabel="" style={{ position: 'absolute', top: 0, width: w * k, height: geometry.propHeight * k }} contentFit="fill" />
      </View>
    );
  }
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
        ...(centre ? { left: '50%', marginLeft: (-w * k) / 2 } : { right: right ?? side }),
      }}
      contentFit="fill"
    />
  );
}

function LiftedBody({ name, scale, reduced }: { name: keyof typeof peekLayerSource; scale: number; reduced: boolean }) {
  const breath = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) { breath.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: play.peekBreathScale, duration: play.peekBreath, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(breath, { toValue: 1, duration: play.peekBreath, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [breath, reduced]);
  const g = peekLayerArt[name];
  return (
    <Animated.View style={{ position: 'absolute', top: g.bodyTop * scale, width: g.frame[0] * scale, height: g.bodyHeight * scale, transformOrigin: '50% 100%', transform: [{ scaleY: breath }] }}>
      <Image source={peekLayerSource[name].body} accessibilityLabel="" style={{ width: '100%', height: '100%' }} contentFit="fill" />
    </Animated.View>
  );
}
