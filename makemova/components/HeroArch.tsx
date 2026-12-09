import { Image } from 'expo-image';
import { View } from 'react-native';

import { asset } from '@/lib/ui';
import { radius, size } from '@/tokens';

/** Figma: Mate arch (11125:38770) with its soft inner light and the workspace preview (11125:38771). */
export function HeroArch() {
  return (
    <View
      className="bg-mateOrange"
      style={{
        position: 'absolute',
        left: size.heroArchLeft,
        top: size.heroArchTop,
        width: size.heroArch,
        height: size.heroArchHeight,
        borderTopLeftRadius: radius.arch,
        borderTopRightRadius: radius.arch,
      }}
    >
      {/* Fix 7: a faint light inside the arch, a glow and two soft inner arches, so it has gentle depth. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          borderTopLeftRadius: radius.arch,
          borderTopRightRadius: radius.arch,
        }}
      >
        <View
          className="bg-white"
          style={
            {
              position: 'absolute',
              left: (size.heroArch - size.heroGlow.size) / 2,
              top: size.heroArchHeight * size.heroGlow.centre - size.heroGlow.size / 2,
              width: size.heroGlow.size,
              height: size.heroGlow.size,
              borderRadius: size.heroGlow.size / 2,
              opacity: size.heroGlow.opacity,
              filter: `blur(${size.heroGlow.blur}px)`,
            } as object
          }
        />
        {size.heroGlow.arches.map(([inset, soft, amount]) => (
          <View
            key={inset}
            className="bg-white"
            style={
              {
                position: 'absolute',
                left: inset,
                top: inset,
                width: size.heroArch - inset * 2,
                height: size.heroArchHeight - inset,
                borderTopLeftRadius: (size.heroArch - inset * 2) / 2,
                borderTopRightRadius: (size.heroArch - inset * 2) / 2,
                opacity: amount,
                filter: `blur(${soft}px)`,
              } as object
            }
          />
        ))}
      </View>
      {/* Figma: Workspace preview (11125:38771), exported with its 0 24 48 shadow. */}
      <Image
        source={asset.heroPreview}
        accessibilityLabel="Campus café ordering at Make, v2, with feedback on your screen"
        // The largest thing in the first view: load it right away instead of lazily.
        priority="high"
        loading="eager"
        style={{
          position: 'absolute',
          left: size.heroPreviewArtLeft,
          top: size.heroPreviewArtTop,
          width: size.heroPreviewArt,
          height: size.heroPreviewArtHeight,
        }}
        contentFit="fill"
      />
    </View>
  );
}
