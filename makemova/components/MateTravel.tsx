import { forwardRef } from 'react';

import type { Spot } from '@/lib/mateTravel';

export type MateTravelHandle = {
  /** Scroll story: draw the travelling Mate between two boxes on screen at travel t (0–1). */
  paint: (from: Spot, to: Spot, t: number) => void;
  hide: () => void;
  /** Stacked page: follow the page's scroll, from the hero's Mate to MateLanding in Get help. */
  follow: (scroll: number) => void;
};

/** Hero → Get help handoff. Web only (MateTravel.web.tsx): native apps keep Mate in the hero. */
export const MateTravel = forwardRef<MateTravelHandle, { stacked?: boolean }>(function MateTravel() {
  return null;
});
