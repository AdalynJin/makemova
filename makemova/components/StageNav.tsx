import { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { useGooeyNav } from '@/lib/gooeyNav';
import { useReducedMotion } from '@/lib/motion';
import { color, gooeyNav, radius } from '@/tokens';

export type Stage = 'brief' | 'make' | 'revise' | 'reflect';

const WEB = Platform.OS === 'web';

const stages: { id: Stage; label: string }[] = [
  { id: 'brief', label: 'Brief' },
  { id: 'make', label: 'Make' },
  { id: 'revise', label: 'Revise' },
  { id: 'reflect', label: 'Reflect' },
];

type Props = { current: Stage; onChange: (s: Stage) => void };

/**
 * Figma: Project stages · Click to switch (done = check, current = ink pill, next = outlined number).
 * Web: GooeyNav (React Bits) moves the ink pill. At rest this is the plain stage nav. While the pill moves, the row
 * drops its own pill and an ink copy of the row on top, clipped to the gooey shape, draws the droplets and the pill.
 * Native is unchanged.
 */
export function StageNav({ current, onChange }: Props) {
  const at = stages.findIndex((s) => s.id === current);
  if (WEB) return <GooeyStageNav at={at} onChange={onChange} />;
  return (
    <View className="flex-row items-center gap-4">
      <Row at={at} onChange={onChange} />
    </View>
  );
}

type Layer = 'plain' | 'base' | 'ink';

function Row({
  at,
  onChange,
  layer = 'plain',
  itemRef,
}: {
  at: number;
  onChange?: (s: Stage) => void;
  layer?: Layer;
  itemRef?: (i: number) => (el: unknown) => void;
}) {
  return stages.map((s, i) => {
    const done = i < at;
    const active = i === at;
    // On the ink layer every stage reads as if it sits on the pill; on the base layer none of them has the pill.
    const onInk = layer === 'ink' || (layer === 'plain' && active);
    const pill = layer === 'plain' && active;
    // Every stage keeps the current stage's padding, so no stage moves when the current one changes.
    const className = `h-stageButton flex-row items-center gap-8 rounded-10 px-12 ${pill ? 'bg-ink' : ''}`;
    const content = (
      <>
        <View
          className={`h-stageMarker w-stageMarker items-center justify-center rounded-pill ${
            done ? 'bg-stageDone' : onInk ? 'bg-white' : 'border border-secondaryText'
          }`}
        >
          {done ? (
            <Icon name="checkSmall" />
          ) : (
            <Text className={`font-medium text-meta ${onInk ? 'text-ink' : 'text-secondaryText'}`}>{i + 1}</Text>
          )}
        </View>
        <Text className={`font-medium text-labelSmall ${onInk ? 'text-white' : done ? 'text-ink' : 'text-secondaryText'}`}>
          {s.label}
        </Text>
      </>
    );
    return (
      <View key={s.id} className="flex-row items-center gap-4">
        {i > 0 && <View className="w-connector16 border-t border-secondaryText" />}
        {layer === 'ink' ? (
          <View className={className}>{content}</View>
        ) : (
          <Pressable
            ref={itemRef?.(i) as never}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange?.(s.id)}
            className={className}
          >
            {content}
          </Pressable>
        )}
      </View>
    );
  });
}

function GooeyStageNav({ at, onChange }: { at: number; onChange: (s: Stage) => void }) {
  const reduced = useReducedMotion();
  const stage = useRef<unknown>(null);
  const overlay = useRef<unknown>(null);
  const hover = useRef<unknown>(null);
  const items = useRef<(unknown | null)[]>([]);
  const [moving, setMoving] = useState(false);
  const itemRef = useCallback((i: number) => (el: unknown) => void (items.current[i] = el), []);
  useGooeyNav({ stage, items, overlay, hover }, at, reduced, setMoving);

  return (
    <View ref={stage as never} className="flex-row items-center gap-4">
      <View
        ref={hover as never}
        aria-hidden
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, top: 0, opacity: 0, borderRadius: radius[10], backgroundColor: gooeyNav.hover }}
      />
      <Row at={at} onChange={onChange} layer={moving ? 'base' : 'plain'} itemRef={itemRef} />
      <View
        ref={overlay as never}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -gooeyNav.bleedX,
          right: -gooeyNav.bleedX,
          top: -gooeyNav.bleedY,
          bottom: -gooeyNav.bleedY,
          paddingHorizontal: gooeyNav.bleedX,
          paddingVertical: gooeyNav.bleedY,
          backgroundColor: color.ink,
        }}
      >
        <View className="flex-1 flex-row items-center gap-4">
          <Row at={at} layer="ink" />
        </View>
      </View>
    </View>
  );
}
