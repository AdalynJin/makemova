import { Platform } from 'react-native';

import { alpha } from '@/lib/ui';
import { color, story } from '@/tokens';

/**
 * The paper wash on the hero's bottom edge (web). At rest a soft fade; while the page scrolls into Get help it rises
 * (meltHero), so the pattern and the orange arch dissolve into the next section instead of ending on a hard line.
 */
export function HeroWash() {
  if (Platform.OS !== 'web') return null;
  return (
    <div
      id="hero-wash"
      aria-hidden
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        // Drawn at its full height and scaled from the bottom, so rising it never re-lays the page out.
        height: `${story.handoff.melt.wash[1]}%`,
        transform: `scaleY(${story.handoff.melt.wash[0] / story.handoff.melt.wash[1]})`,
        transformOrigin: '50% 100%',
        background: `linear-gradient(to bottom, ${alpha(color.paper, 0)}, ${alpha(color.paper, 0.85)} 55%, ${color.paper})`,
        pointerEvents: 'none',
        willChange: 'transform',
      }}
    />
  );
}
