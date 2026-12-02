import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Platform } from 'react-native';

import { gooeyNav as g, radius } from '@/tokens';

/**
 * GooeyNav (React Bits, JavaScript + CSS variant), effect only, for a row of items that is already laid out in the DOM.
 * The items stay as they are. An ink overlay holding a copy of the row in its "on ink" colours is clipped to a gooey
 * shape: at rest that shape is exactly the stage pill, and when the index changes the pill breaks into droplets that
 * fly to the new item and melt into a new pill that wobbles as it forms. The droplet field and the clip path are the
 * same signed-distance field React Bits uses; the fill is the overlay's own ink, so colours stay as they were.
 * A soft highlight follows the hovered item. With reduced motion the pill moves at once and does not wobble.
 */

const MAX_DROPS = 32;
const PILL_RADIUS = radius[10];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const travelEase = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

const roundedPath = (x: number, y: number, w: number, h: number) => {
  if (w <= 0.5 || h <= 0.5) return '';
  const r = Math.min(PILL_RADIUS, w / 2, h / 2);
  return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
};

type Rect = { x: number; y: number; w: number; h: number };
type PillState = { mass: number; scale: number; velocity: number; outgoing: number };
type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  size: number;
  given: number;
  source: number;
  index: number;
  leave: number;
  emerged: number;
  absorbed: number;
  state: 'waiting' | 'flying' | 'absorbing';
  start: number;
  duration: number;
  path: number[];
};
type Box = { cx: number; cy: number; hw: number; hh: number };
type Blob = { x: number; y: number; r: number; tx: number; ty: number };

type Refs = {
  stage: RefObject<unknown>;
  items: RefObject<(unknown | null)[]>;
  overlay: RefObject<unknown>;
  hover: RefObject<unknown>;
};

/**
 * `onMoving(true)` is called, before paint, when the pill starts to move: the row should then drop its own pill so the
 * overlay can draw it. `onMoving(false)` is called once it has settled: the row shows its own pill again and the
 * overlay is hidden, so at rest the nav is exactly the plain stage nav.
 */
export function useGooeyNav(refs: Refs, index: number, reduced: boolean, onMoving: (moving: boolean) => void) {
  const engine = useRef<{ go: (i: number) => void } | null>(null);
  const indexRef = useRef(index);
  indexRef.current = index;
  const movingRef = useRef(onMoving);
  movingRef.current = onMoving;

  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const stage = refs.stage.current as HTMLElement | null;
    const overlay = refs.overlay.current as HTMLElement | null;
    const hoverEl = refs.hover.current as HTMLElement | null;
    const items = () => (refs.items.current ?? []) as (HTMLElement | null)[];
    if (!stage || !overlay || !hoverEl) return undefined;

    const BX = g.bleedX;
    const BY = g.bleedY;
    const view = { width: 0, height: 0, left: 0, top: 0 };
    let rects: Rect[] = [];
    let target = -1;
    const pills = new Map<number, PillState>();
    const drops: Drop[] = [];
    const hover = { x: 0, y: 0, w: 0, h: 0, alpha: 0, index: -1 };
    let raf = 0;
    let last = 0;
    let disposed = false;
    let moving = false;
    const setMoving = (next: boolean) => {
      if (moving === next) return;
      moving = next;
      movingRef.current(next);
    };

    const measure = () => {
      const box = stage.getBoundingClientRect();
      view.width = box.width;
      view.height = box.height;
      view.left = box.left;
      view.top = box.top;
      rects = items().map((item) => {
        if (!item) return { x: 0, y: 0, w: 0, h: 0 };
        const r = item.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      });
    };

    // Distance field of the pills and droplets, smooth-min blended so they melt together, traced into
    // 1px-tall strips for the overlay's clip path. Coordinates are in the stage's box.
    const trace = (boxes: Box[], blobs: Blob[], smooth: number) => {
      const field = (x: number, y: number) => {
        let d = 1e5;
        const merge = (value: number) => {
          const h = clamp01(0.5 + (0.5 * (value - d)) / smooth);
          d = value + (d - value) * h - smooth * h * (1 - h);
        };
        for (const b of boxes) {
          const r = Math.min(PILL_RADIUS, b.hw, b.hh);
          const qx = Math.abs(x - b.cx) - b.hw + r;
          const qy = Math.abs(y - b.cy) - b.hh + r;
          merge(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
        }
        for (const blob of blobs) {
          const px = x - blob.x;
          const py = y - blob.y;
          const bx = -blob.tx;
          const by = -blob.ty;
          const span = bx * bx + by * by;
          const h = span > 0.0001 ? clamp01((px * bx + py * by) / span) : 0;
          const value = Math.hypot(px - bx * h, py - by * h) - blob.r;
          if (value > d + smooth) continue;
          merge(value);
        }
        return d;
      };
      const step = 2;
      // One strip per device pixel row (at most two per CSS pixel), so droplet edges stay smooth on retina screens.
      const row = 1 / Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      const parts: string[] = [];
      const x0 = -BX;
      const x1 = view.width + BX;
      for (let y = -BY; y < view.height + BY; y += row) {
        const cy = y + row / 2;
        let previous = field(x0, cy);
        let start: number | null = previous < 0 ? x0 : null;
        for (let x = x0 + step; x <= x1 + step; x += step) {
          const value = field(Math.min(x, x1), cy);
          if (previous < 0 !== value < 0) {
            const cross = x - step + (step * previous) / (previous - value);
            if (value < 0) start = cross;
            else if (start !== null) {
              parts.push(`M${(start + BX).toFixed(1)},${y + BY}H${(cross + BX).toFixed(1)}V${y + BY + row}H${(start + BX).toFixed(1)}Z`);
              start = null;
            }
          }
          previous = value;
        }
        if (start !== null) parts.push(`M${(start + BX).toFixed(1)},${y + BY}H${x1 + BX}V${y + BY + row}H${(start + BX).toFixed(1)}Z`);
      }
      return parts.join('');
    };

    const pill = (i: number) => {
      if (!pills.has(i)) pills.set(i, { mass: 0, scale: 0, velocity: 0, outgoing: 0 });
      return pills.get(i)!;
    };

    const shape = (i: number, amount: number) => {
      const rect = rects[i];
      if (!rect || amount <= 0.002) return null;
      const h = rect.h * Math.min(1.08, 0.42 + 0.58 * Math.sqrt(Math.max(0, amount)));
      const w = Math.max(h, rect.w * Math.max(0, amount) ** 0.75);
      return { x: rect.x + rect.w / 2 - w / 2, y: rect.y + rect.h / 2 - h / 2, w, h };
    };

    const plan = (drop: Drop, i: number, now: number, fresh: boolean) => {
      const rect = rects[i];
      if (!rect) return;
      const reach = Math.max(0, g.spread);
      const squash = g.verticalTravel;
      const ex = rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.45;
      const ey = rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.2;
      const base = Math.max(0.15, g.animationTime / 1000);
      const variance = (Math.random() - 0.5) * (Math.max(0, g.timeVariance) / 1000);
      const duration = Math.max(0.15, base * (0.62 + Math.random() * 0.32) + variance * 0.6);
      const out = Math.random() * Math.PI * 2;
      const into = Math.random() * Math.PI * 2;
      const burst = reach * (0.7 + Math.random() * 0.6);
      const swing = reach * (0.55 + Math.random() * 0.55);
      const carry = Math.min(duration / 3, 0.12);
      drop.index = i;
      drop.start = now;
      drop.duration = duration;
      drop.path = [
        drop.x,
        drop.y,
        fresh ? drop.x + Math.cos(out) * burst * 1.6 : drop.x + drop.vx * carry,
        fresh ? drop.y + Math.sin(out) * burst * 1.6 * squash : drop.y + drop.vy * carry * squash,
        ex + Math.cos(into) * swing * 1.5,
        ey + Math.sin(into) * swing * 1.5 * squash,
        ex,
        ey,
      ];
    };

    const emit = (from: number, to: number, now: number) => {
      const source = pills.get(from);
      const rect = rects[from];
      if (!source || !rect || !rects[to]) return;
      const available = source.mass - source.outgoing;
      if (available <= 0.002) return;
      const room = MAX_DROPS - drops.length;
      const count = Math.min(room, Math.max(1, Math.round(Math.max(1, g.particleCount) * available)));
      if (count <= 0) return;
      const spreadIn = Math.max(0.15, g.animationTime / 1000) * 0.16;
      for (let n = 0; n < count; n++) {
        const mass = available / count;
        source.outgoing += mass;
        drops.push({
          x: rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.6,
          y: rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.3,
          vx: 0,
          vy: 0,
          mass,
          size: 0.8 + Math.random() * 0.4,
          given: 0,
          source: from,
          index: to,
          leave: now + Math.random() * spreadIn * 1000,
          emerged: 0,
          absorbed: 0,
          state: 'waiting',
          start: now,
          duration: 0,
          path: [],
        });
      }
    };

    const render = () => {
      const height = rects[target]?.h ?? rects[0]?.h ?? 32;
      const smooth = height * (0.18 + 0.5 * clamp01(g.gooeyness));
      const boxes: Box[] = [];
      const blobs: Blob[] = [];
      for (const [i, state] of pills) {
        const b = shape(i, state.scale);
        if (b) boxes.push({ cx: b.x + b.w / 2, cy: b.y + b.h / 2, hw: b.w / 2, hh: b.h / 2 });
      }
      for (const drop of drops) {
        if (drop.state === 'waiting') continue;
        const r = 0.26 * height * drop.size * Math.min(drop.emerged, 1 - drop.absorbed);
        if (r <= 0.05) continue;
        const speed = Math.hypot(drop.vx, drop.vy);
        const length = Math.min(r * 1.1, speed * 0.018);
        blobs.push({
          x: drop.x,
          y: drop.y,
          r,
          tx: speed > 0.01 ? (drop.vx / speed) * length : 0,
          ty: speed > 0.01 ? (drop.vy / speed) * length : 0,
        });
      }
      let path = '';
      if (moving && boxes.length === 1 && !blobs.length) {
        const b = boxes[0];
        path = roundedPath(b.cx - b.hw + BX, b.cy - b.hh + BY, b.hw * 2, b.hh * 2);
      } else if (moving) path = trace(boxes, blobs, smooth);
      overlay.style.visibility = path ? 'visible' : 'hidden';
      overlay.style.clipPath = `path('${path || 'M0,0Z'}')`;

      const show = hover.alpha > 0.002 && hover.w > 0;
      hoverEl.style.opacity = show ? String(hover.alpha) : '0';
      if (show) {
        hoverEl.style.transform = `translate(${(hover.x - hover.w / 2).toFixed(2)}px, ${(hover.y - hover.h / 2).toFixed(2)}px)`;
        hoverEl.style.width = `${hover.w}px`;
        hoverEl.style.height = `${hover.h}px`;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const emergeTime = 0.09;
      const absorbTime = 0.12;

      for (let n = drops.length - 1; n >= 0; n--) {
        const drop = drops[n];
        if (drop.state === 'waiting') {
          if (now < drop.leave) continue;
          drop.state = 'flying';
          plan(drop, drop.index, now, true);
        }
        if (drop.state === 'flying') {
          drop.emerged = Math.min(1, drop.emerged + dt / emergeTime);
          const source = pills.get(drop.source);
          if (source && drop.given < drop.mass) {
            const step = Math.min(drop.mass * (dt / emergeTime), drop.mass - drop.given);
            source.mass = Math.max(0, source.mass - step);
            source.outgoing = Math.max(0, source.outgoing - step);
            drop.given += step;
          }
          const t = clamp01((now - drop.start) / 1000 / drop.duration);
          const eased = travelEase(t);
          const [x0, y0, x1, y1, x2, y2, x3, y3] = drop.path;
          const x = bezier(x0, x1, x2, x3, eased);
          const y = bezier(y0, y1, y2, y3, eased);
          if (dt > 0) {
            drop.vx = (x - drop.x) / dt;
            drop.vy = (y - drop.y) / dt;
          }
          drop.x = x;
          drop.y = y;
          if (t >= 1) drop.state = 'absorbing';
        }
        if (drop.state === 'absorbing') {
          const step = Math.min(1 - drop.absorbed, dt / absorbTime);
          drop.absorbed += step;
          drop.vx *= 0.8;
          drop.vy *= 0.8;
          const host = pill(drop.index);
          host.mass = Math.min(1, host.mass + drop.mass * step);
          if (drop.absorbed >= 1) drops.splice(n, 1);
        }
      }

      const zeta = reduced ? 1 : 1 - 0.72 * clamp01(g.wobble);
      const omega = 26;
      const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / steps;
      for (const [i, state] of pills) {
        for (let n = 0; n < steps; n++) {
          state.velocity += (omega * omega * (state.mass - state.scale) - 2 * zeta * omega * state.velocity) * h;
          state.scale += state.velocity * h;
        }
        if (i !== target && state.mass <= 0.002 && state.outgoing <= 0.002 && Math.abs(state.scale) < 0.004) pills.delete(i);
      }

      if (hover.index >= 0 && rects[hover.index]) {
        const rect = rects[hover.index];
        const k = reduced ? 1 : 1 - Math.exp(-dt / g.hoverGlide);
        hover.x += (rect.x + rect.w / 2 - hover.x) * k;
        hover.y += (rect.y + rect.h / 2 - hover.y) * k;
        hover.w += (rect.w - hover.w) * k;
        hover.h += (rect.h - hover.h) * k;
      }
      const hoverGoal = hover.index >= 0 && hover.index !== target ? 1 : 0;
      hover.alpha += (hoverGoal - hover.alpha) * (reduced ? 1 : 1 - Math.exp(-dt / g.hoverFade));

      render();

      const host = pills.get(target);
      const resting =
        drops.length === 0 && pills.size === 1 && !!host && Math.abs(host.mass - host.scale) < 0.0008 && Math.abs(host.velocity) < 0.004;
      const hoverRect = rects[hover.index];
      const hovering =
        Math.abs(hoverGoal - hover.alpha) > 0.003 ||
        (!!hoverRect && Math.abs(hoverRect.x + hoverRect.w / 2 - hover.x) + Math.abs(hoverRect.w - hover.w) > 0.1);
      if (!resting || hovering) raf = requestAnimationFrame(frame);
      else {
        host!.mass = 1;
        host!.scale = 1;
        host!.velocity = 0;
        hover.alpha = hoverGoal;
        setMoving(false);
        render();
      }
    };

    const wake = () => {
      if (raf || disposed) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const settle = (i: number) => {
      pills.clear();
      drops.length = 0;
      target = i;
      const state = pill(i);
      state.mass = 1;
      state.scale = 1;
      state.velocity = 0;
      setMoving(false);
      render();
    };

    const go = (i: number) => {
      if (i === target) return;
      measure();
      if (!rects[i] || reduced || target < 0) {
        settle(i);
        wake();
        return;
      }
      const now = performance.now();
      target = i;
      pill(i);
      for (const drop of drops) {
        drop.index = i;
        if (drop.state === 'flying') plan(drop, i, now, false);
        if (drop.state === 'absorbing') {
          drop.state = 'flying';
          drop.mass *= 1 - drop.absorbed;
          drop.absorbed = 0;
          plan(drop, i, now, false);
        }
      }
      for (const from of [...pills.keys()]) if (from !== i) emit(from, i, now);
      setMoving(true);
      render();
      wake();
    };

    const onOver = (event: PointerEvent) => {
      const list = items();
      const n = list.findIndex((item) => !!item && item.contains(event.target as Node));
      if (n < 0 || n === hover.index) return;
      const rect = rects[n];
      if (!rect) return;
      if (hover.alpha < 0.01) {
        hover.x = rect.x + rect.w / 2;
        hover.y = rect.y + rect.h / 2;
        hover.w = rect.w;
        hover.h = rect.h;
      }
      hover.index = n;
      wake();
    };
    const onLeave = () => {
      hover.index = -1;
      wake();
    };

    // Item widths change with the stage (the current one has more padding), so re-measure whenever the row resizes.
    const resizeObserver = new ResizeObserver(() => {
      measure();
      if (!drops.length) settle(target < 0 ? indexRef.current : target);
      else render();
    });
    resizeObserver.observe(stage);
    stage.addEventListener('pointerover', onOver);
    stage.addEventListener('pointerleave', onLeave);

    measure();
    settle(indexRef.current);
    document.fonts?.ready.then(() => {
      if (disposed) return;
      measure();
      if (!drops.length) settle(target);
    });

    engine.current = { go };
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      stage.removeEventListener('pointerover', onOver);
      stage.removeEventListener('pointerleave', onLeave);
      engine.current = null;
    };
  }, [refs.stage, refs.items, refs.overlay, refs.hover, reduced]);

  // Runs after layout (the new item's padding is already applied) and before paint, so the row never shows the new
  // pill on its own before the droplets set off.
  useLayoutEffect(() => {
    engine.current?.go(index);
  }, [index]);
}
