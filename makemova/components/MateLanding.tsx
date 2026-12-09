import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable } from 'react-native';

import { CrewLayers } from '@/components/CrewFigure';
import { useLayout } from '@/lib/layout';
import { MATE_LANDED } from '@/lib/mateTravel';
import { useReducedMotion } from '@/lib/motion';
import { size, story } from '@/tokens';

/**
 * Stacked page (phones, tablets, short windows): where the hero's Mate lands in Get help's top right after sliding
 * down with the scroll (MateTravel). Hidden until it lands; says hi when it does, and when pressed. Web only.
 */
export function MateLanding() {
  const reduced = useReducedMotion();
  const { wide } = useLayout();
  const box = useRef<unknown>(null);
  const [turn, setTurn] = useState(0);
  const [hop, setHop] = useState(0);
  const wave = () => setTurn((t) => t + 1);

  useEffect(() => {
    const el = box.current as HTMLElement | null;
    if (!el) return undefined;
    el.addEventListener(MATE_LANDED, wave);
    return () => el.removeEventListener(MATE_LANDED, wave);
  }, []);

  if (Platform.OS !== 'web' || reduced) return null;
  // Below md the page is laid out at 768 and zoomed out (MinWidth), so phones use the tablet spot.
  const [art, right, top] = wide ? story.landing.desktop : story.landing.tablet;
  const height = (art * size.heroMateArtHeight) / size.heroMateArt;
  return (
    <Pressable
      ref={box as never}
      nativeID="mate-landing"
      accessibilityRole="button"
      accessibilityLabel="Say hi to Mate"
      onHoverIn={wave}
      onPress={() => {
        wave();
        setHop((h) => h + 1);
      }}
      style={{ position: 'absolute', right, top, width: art, height, visibility: 'hidden' } as object}
    >
      <CrewLayers crew="mate" width={art} height={height} turn={turn} hop={hop} />
    </Pressable>
  );
}
