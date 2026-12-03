import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { Platform } from 'react-native';

import { lineSidebar as T } from '@/tokens';

/**
 * LineSidebar (React Bits, JavaScript + CSS variant), proximity effect only, for the workspace version switcher.
 * The list keeps its own rail, dots, current-version pill and hover thumbnail. Each item gets one --effect value from
 * 0 to 1 that follows how close the pointer is, eased by a single frame loop (React Bits' exponential smoothing), and
 * every part reads that one value: the label slides right, the label and dot move toward the accent, and the marker
 * and the tick below it grow out of the rail. Where React Bits holds the active item at 1, here the current version
 * already has its pill, so only the pointer drives the effect and at rest the switcher is exactly as it was.
 * Web only, mouse and pen only (touch still scrolls), and off with reduced motion.
 */

type Part = 'pill' | 'text' | 'dot' | 'marker' | 'tick';
type Parts = Partial<Record<Part, HTMLElement | null>> & { shown?: boolean };

const FALLOFF = {
  linear: (p: number) => p,
  smooth: (p: number) => p * p * (3 - 2 * p),
  sharp: (p: number) => p * p * p,
};

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// color-mix(in srgb, accent e, from)
const mix = (from: string, to: string, e: number) => {
  const a = rgb(from);
  const b = rgb(to);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * e)).join(', ')})`;
};

/** `shown` is the version on screen; it only tells the hook when to repaint. Pass `shown` again on each item's pill. */
export function useLineSidebar(list: RefObject<unknown>, shown: number, enabled: boolean) {
  const items = useRef<Parts[]>([]);
  const target = useRef<number[]>([]);
  const value = useRef<number[]>([]);
  const frame = useRef<number | null>(null);
  const last = useRef(0);

  const part = useCallback(
    (i: number, p: Part, current = false) =>
      (el: unknown) => {
        const item = (items.current[i] ??= {});
        item[p] = el as HTMLElement | null;
        if (p === 'pill' && el) item.shown = current;
      },
    [],
  );

  const paint = useCallback((i: number, e: number) => {
    const { pill, text, dot, marker, tick, shown } = items.current[i] ?? {};
    if (e <= 0) {
      // Back to the list's own styles, so rest is pixel-identical.
      pill?.style.removeProperty('transform');
      text?.style.removeProperty('color');
      dot?.style.removeProperty('background-color');
    } else {
      if (pill) pill.style.transform = `translateX(${(e * T.maxShift).toFixed(2)}px)`;
      if (text) text.style.color = mix(shown ? T.textCurrent : T.text, T.accent, e);
      if (dot) dot.style.backgroundColor = mix(shown ? T.dotCurrent : T.dot, T.accent, e);
    }
    const line = mix(T.marker, T.accent, e);
    if (marker) {
      marker.style.transform = `scaleX(${(e * 1.2).toFixed(4)})`;
      marker.style.backgroundColor = line;
    }
    if (tick) {
      tick.style.transform = `scaleX(${(e * 1.3).toFixed(4)})`;
      tick.style.backgroundColor = T.marker;
    }
  }, []);

  const run = useCallback(
    (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 0.05);
      last.current = now;
      const k = 1 - Math.exp(-dt / (Math.max(T.smoothing, 1) / 1000));
      let moving = false;
      for (let i = 0; i < items.current.length; i++) {
        const goal = target.current[i] ?? 0;
        const was = value.current[i] ?? 0;
        const next = was + (goal - was) * k;
        const settled = Math.abs(goal - next) < 0.0015;
        const v = settled ? goal : next;
        value.current[i] = v;
        paint(i, v);
        if (!settled) moving = true;
      }
      frame.current = moving ? requestAnimationFrame(run) : null;
    },
    [paint],
  );

  const start = useCallback(() => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    last.current = performance.now();
    frame.current = requestAnimationFrame(run);
  }, [run]);

  useEffect(() => {
    const el = list.current as HTMLElement | null;
    if (Platform.OS !== 'web' || !enabled || !el?.addEventListener) return;
    const ease = FALLOFF[T.falloff] ?? FALLOFF.linear;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const y = e.clientY - el.getBoundingClientRect().top;
      items.current.forEach((p, i) => {
        const row = p.pill?.parentElement;
        if (!row) return;
        const distance = Math.abs(y - (row.offsetTop + row.offsetHeight / 2));
        target.current[i] = ease(Math.max(0, 1 - distance / T.proximityRadius));
      });
      start();
    };
    const leave = () => {
      target.current = target.current.map(() => 0);
      start();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      if (frame.current != null) cancelAnimationFrame(frame.current);
      frame.current = null;
      target.current = [];
      value.current = [];
      items.current.forEach((_, i) => paint(i, 0));
    };
  }, [list, enabled, start, paint]);

  // A click changes which version is shown: repaint with its new resting colours.
  useEffect(() => {
    if (Platform.OS === 'web' && enabled) items.current.forEach((_, i) => paint(i, value.current[i] ?? 0));
  }, [shown, enabled, paint]);

  return part;
}
