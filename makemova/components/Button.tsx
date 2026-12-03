import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { color, size as s } from '@/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ash' | 'paper' | 'outline' | 'white' | 'quiet' | 'outlineOnDark' | 'yellowInk';
export type ButtonSize = 'sm' | 'bar' | 'menu' | 'header' | 'md' | 'lg' | 'nav' | 'plan' | 'hero';

type Props = {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Trailing arrow, as on the Week 8 hi-fi. */
  arrow?: boolean;
  leading?: IconName;
  disabled?: boolean;
  busy?: boolean;
  full?: boolean;
  width?: number;
  onPress?: () => void;
};

const height = { sm: 'h-controlSmall', bar: 'h-controlSmall', menu: 'h-controlHeader', header: 'h-controlHeader', md: 'h-control', lg: 'h-controlLarge', nav: 'h-navButton', plan: 'h-planButton', hero: 'h-heroButton' } as const;
const pad = { sm: 'px-16', bar: 'px-16', menu: 'px-16', header: 'px-20', md: 'px-20', lg: 'px-24', nav: 'px-28', plan: 'px-24', hero: 'px-28' } as const;
// nav: the 81 homepage bar, 15 px like its links. bar: the 64 compact bars (account pages, app), 14 px like theirs.
const textSize = { sm: 'text-labelUi', bar: 'text-labelUi', menu: 'text-labelUi', header: 'text-labelUi', md: 'text-labelUi', lg: 'text-bodyUi', nav: 'text-action', plan: 'text-nav', hero: 'text-nav' } as const;

const surface: Record<ButtonVariant, { idle: string; hover: string; text: string }> = {
  primary: { idle: 'bg-ink', hover: 'bg-inkHover', text: 'text-white' },
  outline: { idle: 'bg-white border-dash border-ink', hover: 'bg-paper border-dash border-ink', text: 'text-ink' },
  white: { idle: 'bg-white border border-ink', hover: 'bg-paper border border-ink', text: 'text-ink' },
  // Week 8 Refined R4 Button · Secondary: white, secondary-text stroke.
  secondary: { idle: 'bg-white border border-secondaryText', hover: 'bg-paper border border-secondaryText', text: 'text-ink' },
  // R4 Button · quiet outline: white, Ash stroke.
  ash: { idle: 'bg-white border border-border', hover: 'bg-paper border border-border', text: 'text-ink' },
  quiet: { idle: 'bg-transparent', hover: 'bg-paper', text: 'text-ink' },
  // R7 · Tools "Guidelines": a paper pill at rest.
  paper: { idle: 'bg-paper', hover: 'bg-border', text: 'text-ink' },
  outlineOnDark: { idle: 'border-dash border-white', hover: 'bg-inkRaised border-dash border-white', text: 'text-white' },
  yellowInk: { idle: 'bg-ink', hover: 'bg-inkHover', text: 'text-opusYellow' },
};

/** Week 8 hi-fi pill button (R4 Button). Ink primary, outline secondary. */
export function Button({
  label,
  variant = 'primary',
  size = 'md',
  arrow,
  leading,
  disabled,
  busy,
  full,
  width,
  onPress,
}: Props) {
  const [hover, setHover] = useState(false);
  const v = surface[variant];
  const onInk = variant === 'primary' || variant === 'outlineOnDark' || variant === 'yellowInk';
  const isDisabled = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={width ? { width } : undefined}
      className={`flex-row items-center justify-center gap-8 rounded-pill ${height[size]} ${pad[size]} ${
        hover && !isDisabled ? v.hover : v.idle
      } ${full ? 'self-stretch' : ''} ${disabled ? 'opacity-40' : ''}`}
    >
      {busy ? (
        <ActivityIndicator color={onInk ? color.white : color.ink} />
      ) : (
        <View className="flex-row items-center gap-8">
          {leading && <Icon name={leading} />}
          <Text className={`font-semibold ${textSize[size]} ${v.text} ${size === 'hero' || size === 'plan' ? 'font-bold' : ''}`}>
            {label}
          </Text>
          {arrow && <Icon name={onInk ? 'arrowRightWhite' : 'arrowRight'} size={size === 'hero' || size === 'nav' || size === 'header' ? s.icon : s.iconSmall} />}
        </View>
      )}
    </Pressable>
  );
}
