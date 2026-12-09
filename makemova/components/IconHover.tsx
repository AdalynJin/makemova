import type { ReactNode } from 'react';
import { View } from 'react-native';

import { iconHover, size } from '@/tokens';

/**
 * Figma: Icon button · hover state (Close / Back × Default / Hover). A 40 circle in ink at 7% sits behind the icon
 * and fades in over 150 ms while the pointer is on the button. Pass the Pressable's `hovered` state.
 */
export function IconHover({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View
        pointerEvents="none"
        style={
          {
            position: 'absolute',
            width: size.iconHover,
            height: size.iconHover,
            borderRadius: size.iconHover / 2,
            backgroundColor: iconHover.tint,
            opacity: on ? 1 : 0,
            transitionProperty: 'opacity',
            transitionDuration: `${iconHover.fade}ms`,
            transitionTimingFunction: 'ease-out',
          } as object
        }
      />
      {children}
    </View>
  );
}
