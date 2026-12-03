import type { ReactNode } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';

import { breakpoint } from '@/tokens';

/**
 * The site is laid out down to tablet width (768). A narrower browser window gets that tablet layout scaled
 * down as a whole, so every page keeps the prototype's positions instead of clipping or reflowing.
 */
export function MinWidth({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web' || width >= breakpoint.md) return <View style={{ flex: 1 }}>{children}</View>;
  const k = width / breakpoint.md;
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <View style={{ width: breakpoint.md, height: height / k, zoom: k } as object}>{children}</View>
    </View>
  );
}
