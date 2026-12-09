import { Image } from 'expo-image';

import { useReducedMotion } from '@/lib/motion';
import { peekSource } from '@/lib/peeks';
import { peekArt, size } from '@/tokens';

type Name = 'mateHello' | 'mateCreditsBalance';

/**
 * A full-body Mate just after a page title, feet on the title's baseline. Put it inside the view that wraps the
 * title's last line. Practice templates uses the hello; Credits & usage the balance. AI Studio's loops have their
 * own white edge and shadow, so nothing is added on top.
 */
export function TemplateHello({ name = 'mateHello', width = size.templateHello, gap = size.templateHelloGap }: { name?: Name; width?: number; gap?: number }) {
  const reduced = useReducedMotion();
  const [w, h, feet] = peekArt[name];
  const k = width / w;
  return (
    <Image
      source={peekSource[name]}
      autoplay={!reduced}
      accessibilityLabel=""
      accessible={false}
      pointerEvents="none"
      style={{ position: 'absolute', left: '100%', marginLeft: gap, bottom: size.templateHelloBaseline - (h - feet) * k, width, height: h * k }}
      contentFit="fill"
    />
  );
}
