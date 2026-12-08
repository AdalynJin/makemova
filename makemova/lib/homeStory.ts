import { story as S } from '@/tokens';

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

export function heroExpansion(width: number, t: number) {
  const p = smooth(t);
  const a = S.heroArch;
  return {
    x: mix(width - a.right, 0, p),
    y: mix(a.top, 0, p),
    w: mix(a.width, width, p),
    h: mix(a.height, S.stage.height, p),
    r: mix(a.radius, 0, p),
  };
}

export const owners = S.owners as unknown as ActorName[][];

export function introLayout(width: number, index: number) {
  const L = S.intro;
  const total = Math.min(L.maxContent, width - S.stage.sideMargin);
  const boardW = (total - L.gap) * L.visual;
  const copyW = total - L.gap - boardW;
  const origin = (width - total) / 2;
  const side: 'right' | 'left' = index % 2 === 0 ? 'right' : 'left';
  const board = { x: side === 'right' ? origin + copyW + L.gap : origin, y: L.boardTop, w: boardW, h: L.boardHeight };
  const copy = { x: side === 'right' ? origin : origin + boardW + L.gap, y: L.copyTop, w: copyW, h: L.copyHeight };
  const scale = Math.min(boardW / L.inner[0], L.scaleMost);
  const ox = board.x + (boardW - L.inner[0] * scale) / 2;
  const oy = board.y + (L.boardHeight - L.innerFit * scale) / 2;
  return { side, board, copy, gap: L.gap, scale, ox, oy };
}

export const actorParticipates = (name: ActorName, from: number, to: number) =>
  owners[from]?.includes(name) || owners[to]?.includes(name) || false;

export function arrival(t: number) {
  const A = S.arrival;
  return { board: span(A.board, t), actor: span(A.actor, t), wash: span(A.wash, t), copy: span(A.copy, t) };
}

/** The outgoing board is gone before the next one starts: two rounded boards never show together. */
export const boardOpacity = (t: number, outgoing: boolean) => (outgoing ? 1 - smooth(t / S.arrival.out) : arrival(t).board);

export function footerLayout(width: number): Record<ActorName, Pose> {
  const F = S.footer;
  const total = Math.min(F.span, width - F.margin);
  const frameW = S.actor.frame[0];
  return Object.fromEntries(
    ACTORS.map((name, i) => [
      name,
      [(width - total) / 2 + (total * (i + 0.5)) / 4 - F.width / 2, F.top - (F.width * S.footBaselines[name]) / frameW, F.width],
    ]),
  ) as Record<ActorName, Pose>;
}

export function helperExits(width: number): Record<ActorName, { x: number; y: number }> {
  const e = S.helpers.exits;
  return {
    mate: { x: e.mate[0], y: e.mate[1] },
    versa: { x: e.versa[0], y: e.versa[1] },
    opus: { x: width + e.opus[0], y: e.opus[1] },
    arti: { x: width + e.arti[0], y: e.arti[1] },
  };
}

export const exitZoom = (t: number) => 1 + S.helpers.grow * Math.sin(Math.PI * clamp(t));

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

/**
 * Scroll pixels per chapter. Travel keeps the study's original pace (its 2400vh story, 86% active); only the
 * holds add room.
 */
export function scrollUnit(viewportHeight: number, availableHeight: number, chapters: number = S.chapters) {
  const travel = ((viewportHeight * S.legacy.screens - availableHeight) / chapters) * S.legacy.active;
  return travel / (S.holds.end - S.holds.start);
}

export type Glyph = Box & { letter: string; homeX: number; homeY: number };

export function wordLayout(width: number): Glyph[] {
  const W = S.word;
  const ws = W.ratios.map((r) => r * W.height);
  const total = ws.reduce((a, b) => a + b, 0) + 3 * W.gap;
  let x = (width - total) / 2;
  const homeX = [W.homeX[0], Math.max(W.homeXMin, width * W.homeX[1]), width - W.homeX[2], width - W.homeX[3]];
  return ws.map((w, i) => {
    const g = { letter: 'mova'[i], x, y: W.top, w, h: W.height, homeX: homeX[i], homeY: W.homeY[i] };
    x += w + W.gap;
    return g;
  });
}

export function glyphPosition(word: Glyph[], index: number, placed: boolean): Box {
  const g = word[index];
  return { x: placed ? g.x : g.homeX, y: placed ? g.y : g.homeY, w: g.w, h: g.h };
}

/** Hex colour mix, for the slab plane. */
export function mixColor(a: string, b: string, t: number) {
  const parse = (s: string) => (s.match(/[a-f\d]{2}/gi) ?? []).slice(0, 3).map((x) => parseInt(x, 16));
  const x = parse(a);
  const y = parse(b);
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`;
}
