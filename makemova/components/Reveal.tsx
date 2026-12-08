import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, View, type ViewProps } from 'react-native';

import { useReducedMotion } from '@/lib/motion';
import { story } from '@/tokens';

type Props = ViewProps & {
  /** Where it comes from: rises from below, or slides in from the side it sits on. */
  from?: 'below' | 'left' | 'right';
  children: ReactNode;
};

/**
 * The stacked homepage's motion (phones, tablets, short windows): a section rises into place the first time it
 * scrolls into view, and a step's visual slides in from its own side, echoing the desktop story's nearest-edge
 * paths. Web only; with "reduce motion" on, or on native, it is simply there.
 */
export function Reveal({ from = 'below', children, style, ...rest }: Props) {
  const reduced = useReducedMotion();
  const box = useRef<unknown>(null);
  const [shown, setShown] = useState(Platform.OS !== 'web' || reduced);
  useEffect(() => {
    if (shown) return undefined;
    const el = box.current as Element | null;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return undefined;
    }
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        seen.disconnect();
      },
      { threshold: story.reveal.threshold },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [shown]);
  const R = story.reveal;
  const offset = from === 'left' ? `translateX(-${R.side}px)` : from === 'right' ? `translateX(${R.side}px)` : `translateY(${R.rise}px)`;
  const motion =
    Platform.OS === 'web' && !reduced
      ? ({
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : offset,
          transitionProperty: 'opacity, transform',
          transitionDuration: `${R.ms}ms`,
          transitionTimingFunction: R.ease,
        } as object)
      : null;
  return (
    <View ref={box as never} style={[style, motion]} {...rest}>
      {children}
    </View>
  );
}
