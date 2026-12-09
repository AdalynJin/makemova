import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import type { Tool } from '@/components/MovaToolCard';
import { useReducedMotion } from '@/lib/motion';
import { peekSource } from '@/lib/peeks';
import { asset, hoverShadow } from '@/lib/ui';
import { peekArt, size } from '@/tokens';

const preview: Record<Tool, { name: string; intro: string; surface: string; top: number; crew: 'versaTool' | 'artiTool' | 'opusTool'; shot: number }> = {
  critique: {
    name: 'Critique',
    intro: 'Get feedback on one version and find one concrete change to try.',
    surface: 'bg-previewCritique border-previewCritiqueBorder',
    top: size.toolPreviewTopCritique,
    crew: 'versaTool', // Versa · critique with the magnifier
    shot: asset.previewShotCritique,
  },
  compare: {
    name: 'Compare',
    intro: 'Put two versions side by side and choose which one to revise.',
    surface: 'bg-previewCompare border-previewCompareBorder',
    top: size.toolPreviewTopCompare,
    crew: 'artiTool', // Arti · compare with the ruler
    shot: asset.previewShotCompare,
  },
  tutorials: {
    name: 'Tutorials',
    intro: 'Follow a short guide and try the technique on your own screen.',
    surface: 'bg-previewTutorials border-previewTutorialsBorder',
    top: size.toolPreviewTopTutorials,
    crew: 'opusTool', // Opus · tutorials with the pointer
    shot: asset.previewShotTutorials,
  },
};

/**
 * Figma: MOVA · Hover preview · <tool> (11125:42023, 42028, 42033). Shown on mouse enter, left of the tools panel.
 * Screenshot slot 312 × 132, radius 12, white fill with the image (provided by the designer, 2026-11-19).
 */
export function ToolHoverPreview({ tool }: { tool: Tool }) {
  const p = preview[tool];
  const reduced = useReducedMotion();
  const [w, h, feet] = peekArt[p.crew];
  const [tall, centre, ground] = size.toolPreviewCrew;
  const k = tall / h;
  return (
    <View
      pointerEvents="none"
      className={`h-toolPreviewHeight w-toolPreview gap-9 rounded-20 border pb-15 pt-14 px-15 ${p.surface}`}
      style={[hoverShadow, { position: 'absolute', left: size.toolPreviewLeft, top: p.top }]}
    >
      <Text className="font-bold text-previewName text-ink">{p.name}</Text>
      <Text className="w-toolPreviewIntro font-regular text-previewIntro text-ink">{p.intro}</Text>
      <View className="h-toolPreviewShotHeight w-toolPreviewShot overflow-hidden rounded-12 bg-white">
        <Image accessibilityLabel="" source={p.shot} style={{ flex: 1 }} contentFit="contain" />
      </View>
      {/* AI Studio v2 animation: one smooth loop with its own white edge and shadow, so nothing is added on top. */}
      <Image
        source={peekSource[p.crew]}
        autoplay={!reduced}
        accessibilityLabel=""
        style={{ position: 'absolute', left: centre - (w * k) / 2, top: ground - feet * k, width: w * k, height: h * k }}
        contentFit="fill"
      />
    </View>
  );
}
