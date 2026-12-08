import { Image } from 'expo-image';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { asset, motionShadow, motionShadowOnCard } from '@/lib/ui';
import { motion, motionBlend } from '@/tokens';

export type MotionName = Exclude<keyof typeof motion, 'frame'>;

type Props = {
  /** Figma: MOVA · Motion · <name> */
  name: MotionName;
  /** Instance width in Figma. Height keeps the 156 × 144 frame ratio. */
  width: number;
  style?: object;
  /** Plays over a white card or dialog: deeper shadow. */
  onCard?: boolean;
};

/**
 * Figma: MOVA · Motion · <name> (Vector motion component sets, Refined 11125:62314).
 * Plays every frame in prototype order and loops, as the After delay → Smart animate chain does.
 * Figma Smart-animates between frames over each transition time. The strips are flat pictures, so here the next
 * frame dissolves in over that same time while the current one stays solid underneath, then the current one
 * leaves: the move reads as one smooth motion at the screen's frame rate instead of a 3-a-second flip-book, and
 * the body never turns see-through mid-way.
 * With "reduce motion" on, it stays on Frame=01.
 */
export function Motion({ name, width, style, onCard }: Props) {
  const timings = motion[name];
  const [frame, setFrame] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => alive && setStill(on))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // 0 → 1: the next frame comes in over the current one; past `motionBlend.hold`, the current one goes.
  const mix = useRef(new Animated.Value(0)).current;
  // Before the browser paints the next frame pair, so the finished dissolve never flashes the frame after.
  useLayoutEffect(() => {
    mix.setValue(0);
  }, [frame, mix]);
  useEffect(() => {
    if (still) return undefined;
    const run = Animated.timing(mix, {
      toValue: 1,
      duration: timings[frame],
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (finished) setFrame((f) => (f + 1) % timings.length);
    });
    return () => run.stop();
  }, [frame, still, timings, mix]);

  const height = (width * motion.frame[1]) / motion.frame[0];
  const strip = (at: number) => ({ position: 'absolute' as const, top: 0, left: -at * width, width: width * timings.length, height });
  const next = (frame + 1) % timings.length;
  return (
    <View pointerEvents="none" style={[{ width, height, overflow: 'hidden' }, onCard ? motionShadowOnCard : motionShadow, style]}>
      <Animated.View
        style={{
          position: 'absolute',
          inset: 0,
          opacity: still ? 1 : mix.interpolate({ inputRange: [0, motionBlend.hold, 1], outputRange: [1, 1, 0] }),
        }}
      >
        <Image accessibilityLabel="" source={asset.motion[name]} style={strip(still ? 0 : frame)} contentFit="fill" />
      </Animated.View>
      {!still && (
        <Animated.View
          style={{
            position: 'absolute',
            inset: 0,
            opacity: mix.interpolate({ inputRange: [0, motionBlend.in, 1], outputRange: [0, 1, 1] }),
          }}
        >
          <Image accessibilityLabel="" source={asset.motion[name]} style={strip(next)} contentFit="fill" />
        </Animated.View>
      )}
    </View>
  );
}
