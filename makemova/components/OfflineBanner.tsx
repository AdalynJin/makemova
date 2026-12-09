import { Text, View } from 'react-native';

import { useOnline } from '@/lib/online';
import { size } from '@/tokens';

/**
 * Figma: Offline banner (12021:85141), 08 · Rare states. A yellow pill near the top of the page while the browser
 * is offline. It sits over the page and any dialog, and lets clicks pass through.
 */
export function OfflineBanner({ top = size.offlineBannerTop }: { top?: number }) {
  const online = useOnline();
  if (online) return null;
  return (
    <View pointerEvents="none" className="absolute left-0 right-0 items-center" style={{ top, zIndex: 10 }}>
      <View role="status" className="flex-row items-center gap-12 rounded-pill bg-opusYellow px-20 py-12">
        <View className="rounded-pill bg-ink" style={{ width: size.offlineDot, height: size.offlineDot }} />
        <Text className="font-semibold text-offline text-ink">You’re offline.</Text>
        <Text className="font-regular text-offline text-ink">Your work is saved. We’ll reconnect on our own.</Text>
      </View>
    </View>
  );
}
