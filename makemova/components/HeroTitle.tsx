import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Text, View } from 'react-native';

import { Image } from 'expo-image';

import { easeOut, useReducedMotion } from '@/lib/motion';
import { asset } from '@/lib/ui';
import { useTechText } from '@/lib/techText';
import { play, size, space, techText } from '@/tokens';

const WEB = Platform.OS === 'web';

const LINES = [['Learn', 'design'], ['by', 'making'], ['decisions']];
const WORDS = LINES.flat();

/**
 * Figma: Homepage v3 hero title. The words rise one by one, then the yellow highlight draws under "decisions"
 * Plays once. Read as one heading. With "reduce motion" on, it is simply there.
 * Web: once it has settled, TechText (React Bits) frames the letter under the pointer and lets letters be
 * dragged; they spring home on release. The text itself is unchanged, so it looks the same at rest.
 */
export function HeroTitle() {
  const reduced = useReducedMotion();
  const words = useRef(WORDS.map(() => new Animated.Value(reduced ? 1 : 0))).current;
  const mark = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const box = useRef<unknown>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [settled, setSettled] = useState(false);
  useTechText(box, canvas, settled, reduced);

  useEffect(() => {
    if (reduced) {
      words.forEach((w) => w.setValue(1));
      mark.setValue(1);
      setSettled(true);
      return;
    }
    const run = Animated.parallel([
      Animated.stagger(
        play.wordStagger,
        words.map((w) => Animated.timing(w, { toValue: 1, duration: play.words, easing: easeOut, useNativeDriver: false })),
      ),
      Animated.timing(mark, { toValue: 1, duration: play.highlight, delay: play.highlightDelay, easing: easeOut, useNativeDriver: false }),
    ]);
    run.start(({ finished }) => finished && setSettled(true));
    return () => run.stop();
  }, [reduced, words, mark]);

  const word = (text: string, last: boolean) => {
    const v = words[WORDS.indexOf(text)];
    return (
      <Animated.View
        key={text}
        style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [play.wordRise, 0] }) }] }}
      >
        <Text className="font-bold text-hero text-ink">
          {WEB
            ? Array.from(text).map((ch, i) => (
                <span key={i} data-glyph="">
                  {ch}
                </span>
              ))
            : text}
          {last ? '' : '\u00a0'}
        </Text>
      </Animated.View>
    );
  };

  return (
    <View ref={box as never} accessible accessibilityRole="header" accessibilityLabel="Learn design by making decisions">
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        {LINES.map((line, l) => (
          <View key={line[0]} className="flex-row self-start">
            {l === LINES.length - 1 && (
              <Animated.View
                style={{
                  position: 'absolute',
                  left: -space[10],
                  right: -space[10],
                  top: space[14],
                  height: size.highlightHeight,
                  transformOrigin: 'left',
                  transform: [{ scaleX: mark }],
                }}
              >
                {/* Fix 7: a hand-drawn marker, two quick strokes, instead of a flat rounded bar. */}
                <Image source={asset.heroMarker} style={{ flex: 1 }} contentFit="fill" />
              </Animated.View>
            )}
            {line.map((text, i) => word(text, i === line.length - 1))}
          </View>
        ))}
        {WEB && (
          <canvas
            ref={canvas}
            style={{
              position: 'absolute',
              left: -techText.bleed,
              top: -techText.bleed,
              width: `calc(100% + ${techText.bleed * 2}px)`,
              height: `calc(100% + ${techText.bleed * 2}px)`,
              pointerEvents: 'none',
            }}
          />
        )}
      </View>
    </View>
  );
}
