import { Pressable, Text, View } from 'react-native';

import { IconHover } from '@/components/IconHover';
import { Icon } from '@/components/Icon';
import { Peek } from '@/components/Peek';
import { hoverShadow } from '@/lib/ui';
import { size } from '@/tokens';

type Props = { onClose: () => void };

/**
 * Figma: Critique saved · Status cue (11125:42048), shown after Confirm critique → Use 5 credits.
 * "Open a feedback pin to review." The pins appear on the critiqued version.
 */
export function CritiqueSaved({ onClose }: Props) {
  return (
    <View
      accessibilityRole="alert"
      className="w-critiqueToast flex-row items-center gap-12 rounded-16 border border-previewCritiqueBorder bg-critique px-16 py-14"
      style={[{ position: 'absolute', right: size.critiqueToastRight, bottom: size.critiqueToastBottom, zIndex: 4 }, hoverShadow]}
    >
      {/* Versa (critique) peeks over the toast's top edge, holding the saved note. */}
      <Peek name="versaCritiqueSaved" place="toast" />
      <View className="flex-1 gap-2">
        <Text className="font-semibold text-labelUi text-ink">Critique saved</Text>
        <Text className="font-regular text-bodySmall text-ink">Open a feedback pin to review.</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onClose}
        className="items-center justify-center rounded-pill"
        style={{ width: size.iconHover, height: size.iconHover, margin: (size.dialogClose - size.iconHover) / 2 }}
      >
        {({ hovered }: { hovered?: boolean }) => (
          <IconHover on={!!hovered}>
            <Icon name="x" size={size.iconSmall} />
          </IconHover>
        )}
      </Pressable>
    </View>
  );
}
