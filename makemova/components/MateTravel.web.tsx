import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Animated } from 'react-native';

import { CrewLayers } from '@/components/CrewFigure';
import type { MateTravelHandle } from '@/components/MateTravel';
import { MATE_LANDED, meltHero, stackedTravel, travelPose, type Spot } from '@/lib/mateTravel';
import { useReducedMotion } from '@/lib/motion';
import { play, size, story as S } from '@/tokens';

export type { MateTravelHandle } from '@/components/MateTravel';

const W = size.heroMateArt;
const H = size.heroMateArtHeight;

/**
 * Hero → Get help handoff (2026-12-09): while the page scrolls from the hero into Get help, the hero's Mate is drawn
 * here, fixed to the window, and slides from the arch down to its landing spot. The page hides the two resting Mates
 * meanwhile, so there is always exactly one. The scroll story paints it itself; the stacked page (`stacked`) calls follow.
 */
export const MateTravel = forwardRef<MateTravelHandle, { stacked?: boolean }>(function MateTravel({ stacked }, ref) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const look = useRef(new Animated.ValueXY()).current;
  const lean = useRef(new Animated.Value(0)).current;
  const last = useRef({ scroll: 0, t: 0 });

  const paint = (from: Spot, to: Spot, t: number) => {
    const el = box.current;
    if (!el) return;
    // Phones draw the page at 768 and zoom it out (MinWidth): screen boxes are divided by that zoom to place Mate.
    const host = el.parentElement;
    const zoom = host && host.offsetWidth ? host.getBoundingClientRect().width / host.offsetWidth || 1 : 1;
    const p = travelPose(from, to, t);
    el.style.visibility = 'visible';
    el.style.transform = `translate(${p.x / zoom}px,${p.y / zoom}px) scale(${p.w / zoom / W})`;
    lean.setValue(p.tilt);
    look.setValue({ x: play.lookReach[0] * S.handoff.look[0] * p.look, y: play.lookReach[1] * S.handoff.look[1] * p.look });
  };
  const hide = () => {
    if (box.current) box.current.style.visibility = 'hidden';
  };
  const follow = (scroll: number) => {
    last.current.scroll = scroll;
    const hero = document.getElementById('hero-mate');
    const landing = document.getElementById('mate-landing');
    if (!hero || !landing) return hide();
    if (reduced) {
      // Reduce motion: Mate stays in the hero and Get help keeps its plain layout.
      hero.style.visibility = '';
      landing.style.visibility = 'hidden';
      meltHero(document, 0);
      return hide();
    }
    const a = hero.getBoundingClientRect();
    const b = landing.getBoundingClientRect();
    const t = stackedTravel(scroll, a.top + scroll, b.top + scroll, window.innerHeight);
    hero.style.visibility = t > 0 ? 'hidden' : '';
    meltHero(document, t);
    landing.style.visibility = t >= 1 ? 'visible' : 'hidden';
    if (last.current.t < 1 && t >= 1) landing.dispatchEvent(new Event(MATE_LANDED));
    last.current.t = t;
    if (t <= 0 || t >= 1) return hide();
    paint({ x: a.left, y: a.top, w: a.width }, { x: b.left, y: b.top, w: b.width }, t);
  };

  useImperativeHandle(ref, () => ({ paint, hide, follow }));

  // The stacked page: place everything before the first scroll, and again when the window changes.
  useEffect(() => {
    if (!stacked) return undefined;
    const again = () => follow(last.current.scroll);
    const first = setTimeout(again, play.handoffSettle);
    window.addEventListener('resize', again);
    return () => {
      clearTimeout(first);
      window.removeEventListener('resize', again);
    };
  }, [stacked, reduced]);

  return (
    <div
      ref={box}
      aria-hidden
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: W,
        height: H,
        transformOrigin: 'top left',
        visibility: 'hidden',
        pointerEvents: 'none',
        zIndex: S.handoff.layer,
        willChange: 'transform',
      }}
    >
      <CrewLayers crew="mate" width={W} height={H} look={look} lean={lean} />
    </div>
  );
});
