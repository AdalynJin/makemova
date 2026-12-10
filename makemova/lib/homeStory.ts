import { color, story as S } from '@/tokens';

/**
 * Homepage scroll story: timing and geometry. A port of the approved study's motion core
 * (Makemova homepage motion kit 2026-12-07, integration/homepage-motion-core.mjs) with its numbers in tokens.ts.
 * Pure functions only, so it runs anywhere; components/HomeStory.web.tsx draws with it.
 */

export type ActorName = 'mate' | 'versa' | 'opus' | 'arti';
export type Pose = [number, number, number];
export type Box = { x: number; y: number; w: number; h: number };
export const ACTORS: ActorName[] = ['mate', 'versa', 'opus', 'arti'];

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothstep: the study's easing for every reveal. */
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** Smootherstep: continuous speed and acceleration at the holds, for the camera. */
export const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const span = ([from, length]: readonly number[], t: number) => smooth((t - from) / length);

export const owners = S.owners as unknown as ActorName[][];

export function introLayout(index: number) {
  const L = S.intro;
  const [x, y, w, h] = L.boards[index as 2 | 3 | 4];
  const side: 'right' | 'left' = x > L.copyX[index as 2 | 3 | 4] ? 'right' : 'left';
  const board = { x, y, w, h };
  const copy = { x: L.copyX[index as 2 | 3 | 4], y, w: L.copyWidth, h };
  const design = (L.designs as Record<number, number>)[index] ?? L.design;
  return { side, board, copy, scale: w / design, ox: x, oy: y };
}

export const actorParticipates = (name: ActorName, from: number, to: number) =>
  owners[from]?.includes(name) || owners[to]?.includes(name) || false;

export function arrival(t: number) {
  const A = S.arrival;
  return { board: span(A.board, t), actor: span(A.actor, t), wash: span(A.wash, t), copy: span(A.copy, t) };
}

/** The outgoing board is gone before the next one starts: two rounded boards never show together. */
export const boardOpacity = (t: number, outgoing: boolean) => (outgoing ? 1 - smooth(t / S.arrival.out) : arrival(t).board);

export function footerLayout(): Record<ActorName, Pose> {
  const F = S.footer;
  const frameW = S.actor.frame[0];
  return Object.fromEntries(
    ACTORS.map((name) => [name, [F.centres[name] - F.width / 2, F.top - F.lift - (F.width * S.footBaselines[name]) / frameW, F.width]]),
  ) as Record<ActorName, Pose>;
}

/** A role enters from and leaves toward the nearest screen edge of its settled box, on a straight line. */
export function nearestEdgePose(p: Pose, width: number, height: number = S.stage.height) {
  const [x, y, w] = p;
  const [fw, fh] = S.actor.frame;
  const h = (w * fh) / fw;
  const gap = S.actor.edgeGap;
  const edges: ['top' | 'right' | 'bottom' | 'left', number][] = [
    ['top', Math.max(0, y)],
    ['right', Math.max(0, width - x - w)],
    ['bottom', Math.max(0, height - y - h)],
    ['left', Math.max(0, x)],
  ];
  edges.sort((a, b) => a[1] - b[1]);
  const edge = edges[0][0];
  return {
    edge,
    x: edge === 'left' ? -w - gap : edge === 'right' ? width + gap : x,
    y: edge === 'top' ? -h - gap : edge === 'bottom' ? height + gap : y,
    w,
  };
}

/** Active travel inside a chapter: the finished page holds before `start` and after `end`. */
export const chapterPhase = (raw: number) => clamp((raw - S.holds.start) / (S.holds.end - S.holds.start));

/** Scroll pixels per chapter: `step` windows (2026-12-09; was the study's 2400vh pace, about 3.5 windows a step). */
export function scrollUnit(viewportHeight: number) {
  return viewportHeight * S.step;
}

export type Glyph = Box & { letter: string; homeX: number; homeY: number };

export function wordLayout(width: number): Glyph[] {
  const W = S.word;
  const ws = W.ratios.map((r) => r * W.height);
  const total = ws.reduce((a, b) => a + b, 0) + 3 * W.gap;
  let x = (width - total) / 2;
  return ws.map((w, i) => {
    const g = { letter: 'mova'[i], x, y: W.top, w, h: W.height, homeX: W.home[i][0], homeY: W.home[i][1] };
    x += w + W.gap;
    return g;
  });
}

/** Placed, a letter fills its slot; at home it is the smaller 100-tall letter. */
export function glyphPosition(word: Glyph[], index: number, placed: boolean): Box {
  const g = word[index];
  const k = placed ? 1 : S.word.homeHeight / S.word.height;
  return { x: placed ? g.x : g.homeX, y: placed ? g.y : g.homeY, w: g.w * k, h: g.h * k };
}

/** Hex colour mix, for the slab plane. */
export function mixColor(a: string, b: string, t: number) {
  const parse = (s: string) => (s.match(/[a-f\d]{2}/gi) ?? []).slice(0, 3).map((x) => parseInt(x, 16));
  const x = parse(a);
  const y = parse(b);
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`;
}

/** Confetti for the finished MOVA word: [x across the box 0–1, delay ms, spin deg, colour], spread evenly but not in a grid. */
export const puzzleConfetti = Array.from({ length: S.confetti.count }, (_, n) => {
  const tones = [color.mateOrange, color.opusYellow, color.versaPink, color.artiBlue];
  const r = (k: number) => (Math.sin((n + 1) * k) * 10000) % 1;
  return [
    (n + 0.5) / S.confetti.count + (Math.abs(r(12.9898)) - 0.5) / S.confetti.count,
    Math.abs(r(78.233)) * S.confetti.spread,
    180 + Math.abs(r(39.425)) * 540,
    tones[n % 4],
  ] as const;
});
