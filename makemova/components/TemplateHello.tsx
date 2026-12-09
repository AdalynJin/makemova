import { Image } from 'expo-image';

import { useReducedMotion } from '@/lib/motion';
import { peekSource } from '@/lib/peeks';
import { peekArt, size } from '@/tokens';

const [w, h, feet] = peekArt.mateHello;
const k = size.templateHello / w;

/**
 * Practice templates · hello: Mate waving just after "yours.", feet on the title's baseline. Put it inside the
 * view that wraps the title's last line. AI Studio's loop (2026-12-09) has its own white edge and shadow.
 */
export function TemplateHello() {
  const reduced = useReducedMotion();
  return (
    <Image
      source={peekSource.mateHello}
      autoplay={!reduced}
      accessibilityLabel=""
      accessible={false}
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: '100%',
        marginLeft: size.templateHelloGap,
        bottom: size.templateHelloBaseline - (h - feet) * k,
        width: size.templateHello,
        height: h * k,
      }}
      contentFit="fill"
    />
  );
}
