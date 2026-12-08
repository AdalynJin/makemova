import { useState, type ReactNode } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';

type Props = {
  /** The block's design width from Figma. */
  width: number;
  /** Classes for the outer box, e.g. flex-1 when it shares a row. */
  className?: string;
  children: ReactNode;
};

/**
 * Shows a fixed-size Figma block (a drawn visual, not a page layout) at its design size, and scales it down as
 * a whole when the room is narrower, so tablet windows see the same picture smaller instead of a clipped one.
 * Wider rooms change nothing: the block lays out exactly as on the 1440 frame.
 */
export function Fit({ width, className = '', children }: Props) {
  // Start from the window width, the most room the block can have, so the first paint is already close to its
  // final scale and the page does not jump once onLayout reports the real room.
  const { width: windowWidth } = useWindowDimensions();
  const [room, setRoom] = useState(() => Math.min(width, windowWidth));
  const k = Math.min(1, room / width);
  // zoom scales layout as well as paint, so the block also takes up less height.
  const scale = Platform.OS === 'web' ? ({ zoom: k } as object) : { transform: [{ scale: k }] };
  return (
    // minWidth 0 lets a flex-1 Fit shrink below its child, so it measures the room it really has.
    <View className={`items-center ${className}`} style={{ minWidth: 0 }} onLayout={(e) => setRoom(e.nativeEvent.layout.width)}>
      {k < 1 ? <View style={[{ width }, scale]}>{children}</View> : children}
    </View>
  );
}
