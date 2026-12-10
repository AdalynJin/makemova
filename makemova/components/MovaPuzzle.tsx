import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';

import { puzzleConfetti } from '@/lib/homeStory';
import { easeOut, overshoot, useReducedMotion } from '@/lib/motion';
import { asset } from '@/lib/ui';
import { breakpoint, color, play, puzzleLetters, size, story } from '@/tokens';

type Name = keyof typeof puzzleLetters;
const NAMES = ['m', 'o', 'v', 'a'] as const;
const H = size.puzzleLetterHeight;
const { hint, reset } = story.game;
const [bitWidth, bitHeight] = story.confetti.piece;
const LOOSE: Record<Name, boolean> = { m: false, o: false, v: false, a: false };

/**
 * Small game under the crew on the stacked homepage: put m, o, v and a back in order. Drag, tap, or press Enter on a letter.
 * Same hint, confetti and Reset as the wide story's puzzle (HomeStory.web.tsx).
 */
export function MovaPuzzle() {
  const reduced = useReducedMotion();
  const [placed, setPlaced] = useState(LOOSE);
  const [touched, setTouched] = useState(false);
  const [width, setWidth] = useState<number>(size.puzzle);
  const [hop, setHop] = useState(0);
  const [party, setParty] = useState(false);
  const box = useRef<HTMLElement>(null);
  const done = reduced || NAMES.every((n) => placed[n]);

  useEffect(() => {
    if (!done || reduced) return setParty(false);
    const t = setTimeout(() => {
      setHop((h) => h + 1);
      setParty(true);
    }, play.snap);
    return () => clearTimeout(t);
  }, [done, reduced]);

  // The box shrinks with the letters, so a narrow page has no empty white under the word.
  const k = Math.min(1, width / size.puzzle);
  const height = size.puzzleHeight * k + size.puzzleHintRoom * (1 - k);
  const top = (height - H * k) / 2;
  // Phones draw the page at 768 and zoom it out (MinWidth): Reset grows back to a full finger-sized target, its text a little.
  const room = useWindowDimensions();
  const shrunk = Platform.OS === 'web' ? Math.max(1, breakpoint.md / room.width) : 1;
  const textSize = hint.size * Math.min(shrunk, reset.phoneText);
  const started = NAMES.some((n) => placed[n]);
  return (
    <View className="gap-20">
      <View
        ref={box as never}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        className="self-stretch overflow-hidden rounded-32 bg-white"
        style={{ height }}
      >
        {NAMES.map((n) => {
          const l = puzzleLetters[n];
          return (
            <Image accessibilityLabel=""
              key={n}
              source={asset.letterSlot[n]}
              style={{ position: 'absolute', left: l.left * k, top, width: l.width * k, height: H * k }}
              contentFit="fill"
            />
          );
        })}
        {NAMES.map((n, i) => (
          <Letter
            key={n}
            name={n}
            index={i}
            k={k}
            top={top}
            placed={reduced || placed[n]}
            hop={hop}
            reduced={reduced}
            onGrab={() => setTouched(true)}
            onPlace={() => setPlaced((p) => ({ ...p, [n]: true }))}
          />
        ))}
        {/* The word is whole: crew-coloured confetti falls once (lib/global.css, data-mm="puzzle-bit"). */}
        {party && (
          <View pointerEvents="none" accessibilityElementsHidden style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 3 }}>
            {puzzleConfetti.map(([x, delay, turn, tone], n) => (
              <View
                key={n}
                dataSet={{ mm: 'puzzle-bit' }}
                style={[
                  { position: 'absolute', top: 0, left: `${x * 100}%`, width: bitWidth, height: bitHeight, backgroundColor: tone, opacity: 0 },
                  { '--fall': `${height + bitHeight * 2}px`, '--turn': `${turn}deg`, '--delay': `${delay}ms` } as object,
                ]}
              />
            ))}
          </View>
        )}
        {/* The hint and Reset share the bottom edge and never show together: at phone width they would touch. */}
        {!reduced && (
          <Text
            pointerEvents="none"
            className="font-regular text-secondaryText"
            style={[
              { position: 'absolute', left: 0, right: 0, bottom: hint.bottom, textAlign: 'center', fontSize: textSize, opacity: touched || started ? 0 : 1 },
              { transition: `opacity ${started ? 0 : hint.fade}ms ease` } as object,
            ]}
          >
            Drag the letters in and see what happens
          </Text>
        )}
        {!reduced && started && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset the letters"
            onPress={() => {
              setPlaced(LOOSE);
              setTouched(false);
              // Reset hides itself, so on web the keyboard goes on from the first letter.
              if (Platform.OS === 'web') box.current?.querySelector<HTMLElement>('button, [role="button"]')?.focus({ preventScroll: true });
            }}
            style={{
              position: 'absolute',
              right: reset.inset,
              bottom: reset.inset,
              // Under the letters: on phones its finger-sized target reaches the loose a, which must stay easy to grab.
              zIndex: 0,
              height: reset.hit * shrunk,
              minWidth: reset.hit * shrunk,
              alignItems: 'flex-end',
              paddingHorizontal: reset.pad,
              justifyContent: shrunk > 1 ? 'flex-end' : 'center',
              paddingBottom: shrunk > 1 ? hint.bottom - reset.inset : 0,
            }}
          >
            {({ hovered }: { hovered?: boolean }) => (
              <Text className="font-regular" style={{ fontSize: textSize, color: hovered ? color.ink : color.secondaryText }}>
                Reset
              </Text>
            )}
          </Pressable>
        )}
      </View>
      <View className="h-controlHeader flex-row items-center">
        <Text accessibilityLiveRegion="polite" className="font-bold text-h4 text-ink">
          m + o + v + a = mova. You bring the make.
        </Text>
      </View>
    </View>
  );
}

type LetterProps = {
  name: Name;
  index: number;
  k: number;
  top: number;
  placed: boolean;
  hop: number;
  reduced: boolean;
  onGrab: () => void;
  onPlace: () => void;
};

function Letter({ name, index, k, top, placed, hop, reduced, onGrab, onPlace }: LetterProps) {
  const l = puzzleLetters[name];
  const home = { x: l.left * k, y: top };
  const loose = { x: l.loose[0] * k, y: l.loose[1] * k };
  const rest = placed ? home : loose;
  const pos = useRef(new Animated.ValueXY(rest)).current;
  const tilt = useRef(new Animated.Value(placed ? 0 : 1)).current;
  const jump = useRef(new Animated.Value(0)).current;
  const [drag, setDrag] = useState(false);

  const settle = (to: { x: number; y: number }, straight: boolean) => {
    if (reduced) {
      pos.setValue(to);
      tilt.setValue(straight ? 0 : 1);
      return;
    }
    const opts = { duration: play.snap, easing: overshoot, useNativeDriver: false };
    Animated.parallel([
      Animated.timing(pos, { toValue: to, ...opts }),
      Animated.timing(tilt, { toValue: straight ? 0 : 1, ...opts }),
    ]).start();
  };

  useEffect(() => {
    settle(placed ? home : loose, placed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, k, reduced]);

  useEffect(() => {
    if (!hop || reduced) return;
    const half = play.hop / 2;
    Animated.sequence([
      Animated.delay(index * play.hopStagger),
      Animated.timing(jump, { toValue: -play.hopHeight, duration: half, easing: easeOut, useNativeDriver: false }),
      Animated.timing(jump, { toValue: 0, duration: half, easing: Easing.in(Easing.quad), useNativeDriver: false }),
    ]).start();
  }, [hop, index, jump, reduced]);

  // The responder is made once; it reads the latest values from here.
  const now = useRef({ home, loose, placed, settle, onGrab, onPlace });
  now.current = { home, loose, placed, settle, onGrab, onPlace };

  const pan = useMemo(
    () =>
      PanResponder.create({
        // Takes the pointer before the Pressable does, so a drag never counts as a press. Enter still reaches the Pressable.
        onStartShouldSetPanResponderCapture: () => !now.current.placed,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          setDrag(true);
          now.current.onGrab();
          pos.stopAnimation();
        },
        onPanResponderMove: (_, g) => pos.setValue({ x: now.current.loose.x + g.dx, y: now.current.loose.y + g.dy }),
        onPanResponderRelease: (_, g) => {
          setDrag(false);
          const { home: h, loose: o } = now.current;
          const tapped = Math.hypot(g.dx, g.dy) < play.tapSlop;
          const near = Math.hypot(o.x + g.dx - h.x, o.y + g.dy - h.y) < size.puzzleSnap;
          if (tapped || near) now.current.onPlace();
          else now.current.settle(o, false);
        },
        onPanResponderTerminate: () => {
          setDrag(false);
          now.current.settle(now.current.loose, false);
        },
      }),
    [pos],
  );

  return (
    <Animated.View
      {...pan.panHandlers}
      style={[
        {
          position: 'absolute',
          left: 0,
          top: 0,
          zIndex: drag ? 2 : 1,
          transform: [
            { translateX: pos.x },
            { translateY: Animated.add(pos.y, jump) },
            { rotate: tilt.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${l.loose[2]}deg`] }) },
          ],
        },
        { touchAction: placed ? 'auto' : 'none', userSelect: 'none' } as object,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={placed ? `Letter ${name}, in place` : `Letter ${name}. Press Enter to put it in place`}
        accessibilityState={{ disabled: placed }}
        disabled={placed}
        onPress={onPlace}
        style={{ cursor: placed ? 'auto' : drag ? 'grabbing' : 'grab' } as never}
      >
        {/* pointerEvents none: the browser must not start its own image drag. */}
        <View pointerEvents="none">
          <Image accessibilityLabel="" source={asset.letter[name]} style={{ width: l.width * k, height: H * k }} contentFit="fill" />
        </View>
      </Pressable>
    </Animated.View>
  );
}
