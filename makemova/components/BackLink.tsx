import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { iconHover, size } from '@/tokens';

type Props = {
  label: string;
  onPress: () => void;
  /** The small grey text style of the place it sits in. */
  textClassName?: string;
  iconSize?: number;
  role?: 'link' | 'button';
};

/**
 * "← Label" text links. On hover the whole link, arrow and words together, sits in one soft pill, like the
 * My projects pill in the app nav. The pill reaches out past the left edge so the arrow stays where it was.
 */
export function BackLink({
  label,
  onPress,
  textClassName = 'font-medium text-caption text-secondaryText',
  iconSize = size.iconXs,
  role = 'link',
}: Props) {
  return (
    <Pressable accessibilityRole={role} onPress={onPress} className="-ml-10 self-start">
      {({ hovered }: { hovered?: boolean }) => (
        <View
          className="flex-row items-center gap-6 rounded-pill px-10 py-6"
          style={
            {
              backgroundColor: hovered ? iconHover.tint : 'transparent',
              transitionProperty: 'background-color',
              transitionDuration: `${iconHover.fade}ms`,
              transitionTimingFunction: 'ease-out',
            } as object
          }
        >
          <Icon name="arrowLeft" size={iconSize} />
          <Text className={textClassName}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
