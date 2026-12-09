import { clamp, mix } from '@/lib/homeStory';
import { story as S } from '@/tokens';

/** Fired on MateLanding when Mate arrives on the stacked page, so it says hi. */
export const MATE_LANDED = 'mate-landed';

/** A box on screen: left, top, width (Mate's art keeps its own height to width). */
export type Spot = { x: number; y: number; w: number };

/**
 * Hero → Get help handoff: where Mate is drawn at travel t (0 in the hero arch, 1 landed in Get help).
 * Both ends are live boxes on screen that scroll with their sections; mixing them linearly keeps Mate moving at an
 * even pace on screen while the page slides under it, so on the page it reads as Mate sliding down to the next section.
 * Mid-way it sinks a little, leans into the move and looks down where it is going.
 */
export function travelPose(from: Spot, to: Spot, t: number) {
  const k = clamp(t);
  const arc = Math.sin(Math.PI * k);
  return {
    x: mix(from.x, to.x, k),
    y: mix(from.y, to.y, k) + S.handoff.dip * arc,
    w: mix(from.w, to.w, k * k * (3 - 2 * k)),
    tilt: S.handoff.tilt * arc,
    look: arc,
  };
}

/**
 * The hero dissolves into Get help with the same travel, so the two sections never meet on a hard edge: the Crew
 * pattern fades out, the orange arch sinks and fades, and a paper wash rises from the hero's bottom.
 * Finds #hero-pattern, #hero-arch and #hero-wash under root.
 */
export function meltHero(root: ParentNode, t: number) {
  const k = clamp(t);
  const e = k * k * (3 - 2 * k);
  const M = S.handoff.melt;
  const find = (id: string) => root.querySelector<HTMLElement>(`#${id}`);
  const pattern = find('hero-pattern');
  const arch = find('hero-arch');
  const wash = find('hero-wash');
  // Only transform and opacity change, on layers that stay composited (will-change on each element), so the
  // arch's blurred glow and the pattern are drawn once, not on every scroll frame (that was the jank and flicker).
  if (pattern) pattern.style.opacity = String(1 - e);
  if (arch) {
    arch.style.transform = `translateY(${M.sink * e}px)`;
    arch.style.opacity = String(1 - M.fade * e);
  }
  if (wash) wash.style.transform = `scaleY(${mix(M.wash[0], M.wash[1], e) / M.wash[1]})`;
}

/**
 * Stacked page: travel by scroll. It starts when the hero's Mate is `start` down the window and ends when the
 * landing spot is `end` down it. `source` and `target` are their page tops (scroll-independent), `view` the window height.
 */
export function stackedTravel(scroll: number, source: number, target: number, view: number) {
  const { start, end } = S.handoff.stacked;
  const s0 = Math.max(0, source - start * view);
  const s1 = Math.max(s0 + 1, target - end * view);
  return clamp((scroll - s0) / (s1 - s0));
}
