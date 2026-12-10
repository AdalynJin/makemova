import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';

import { asset, stickerShadow } from '@/lib/ui';
import { edgePeek } from '@/tokens';

/**
 * A crew sticker peeking over a card's top edge (Edge peeks, 2026-12-09): the file row that marks the edge sits on
 * the card's top, and hands or a ruler resting on the card hang a few pixels over it on purpose.
 * Two same-size layers: the body, and its sparkles on top. Motion runs in CSS on transform and opacity only
 * (lib/global.css): once the body has loaded it fades in rising 6 px with a slight bounce (data-mm="peek-in"),
 * then stretches up from the edge every 6 s (data-mm="peek-bob") while the sparkles twinkle (data-mm="sparkle"). Its box is fixed
 * before the image arrives, so nothing shifts. Reduced motion: still body and sparkles. Decorative.
 */
export function EdgePeek({ name, width, right }: { name: keyof typeof edgePeek; width: number; right: number }) {
  const [loaded, setLoaded] = useState(false);
  const [w, h, edge, sparkleX, sparkleY, hopDelay] = edgePeek[name];
  const k = width / w;
  const box = { position: 'absolute' as const, top: 0, left: 0, width, height: h * k };
  return (
    <View
      pointerEvents="none"
      accessible={false}
      dataSet={{ mm: loaded ? 'peek-in' : 'peek' }}
      style={{ position: 'absolute', top: -edge * k, right, width, height: h * k }}
    >
      <View dataSet={{ mm: 'peek-bob' }} style={[box, { '--hop-delay': `${hopDelay}ms`, '--edge': `${(edge / h) * 100}%` } as object]}>
        <Image
          source={asset[name]}
          accessibilityLabel=""
          onLoad={() => setLoaded(true)}
          style={[{ width, height: h * k }, stickerShadow]}
          contentFit="fill"
        />
        <View dataSet={{ mm: 'sparkle' }} style={[box, { '--sx': `${sparkleX}%`, '--sy': `${sparkleY}%` } as object]}>
          <Image source={asset[`${name}Sparkles`]} accessibilityLabel="" style={{ width, height: h * k }} contentFit="fill" />
        </View>
      </View>
    </View>
  );
}
