import { useWindowDimensions } from 'react-native';

import { breakpoint } from '@/tokens';

/**
 * Window size class for layouts that change structure, not only classes (lg: / xl: cover the rest).
 * wide: the 1440 design, side-by-side sections. Below it the same content stacks for tablets.
 */
export function useLayout() {
  const { width } = useWindowDimensions();
  return { width, wide: width >= breakpoint.xl, large: width >= breakpoint.lg };
}
