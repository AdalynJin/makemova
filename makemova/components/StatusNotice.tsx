import { Pressable, Text, View } from 'react-native';

import { color, workingLattice } from '@/tokens';

import { PillAction } from './PillAction';

export type StatusNoticeState = 'saved' | 'running' | 'error' | 'insufficientCredits';

type Props = {
  state: StatusNoticeState;
  title?: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Credits the request needs, shown as the mark for insufficientCredits. */
  creditsNeeded?: number;
};

const preset: Record<StatusNoticeState, { mark: string; markClass: string; title: string; body: string; action: string }> = {
  saved: {
    mark: '✓',
    markClass: 'bg-mateOrange text-ink',
    title: 'Decision saved',
    body: 'Your reason stays with v2. Reopening this record is free.',
    action: 'View decision',
  },
  running: {
    mark: '…',
    markClass: 'bg-versaPink text-ink',
    title: 'Looking at your work',
    body: 'Only a completed new response uses 5 credits.',
    action: 'Cancel',
  },
  error: {
    mark: '!',
    markClass: 'bg-mateOrange text-ink',
    title: 'The request did not finish',
    body: '0 credits used. Your work and earlier versions are safe.',
    action: 'Try again',
  },
  insufficientCredits: {
    mark: '5',
    markClass: 'bg-versaPink text-ink',
    title: 'You need 2 more credits',
    body: 'Your balance is 3. This critique needs 5. Nothing was charged.',
    action: 'View plans',
  },
};

/** Figma: Status notice — what happened, what it cost, what to do next. */
export function StatusNotice({ state, title, body, actionLabel, onAction, creditsNeeded }: Props) {
  const p = preset[state];
  if (state === 'running') return <Running title={title ?? p.title} body={body ?? p.body} action={actionLabel ?? p.action} onAction={onAction} />;
  const mark = state === 'insufficientCredits' && creditsNeeded ? String(creditsNeeded) : p.mark;
  return (
    <View className="gap-16 rounded-16 border border-borderDefault bg-white p-16" accessibilityLiveRegion="polite">
      <View className="flex-row gap-12">
        <Text
          className={`h-statusMark w-statusMark overflow-hidden rounded-12 pt-4 text-center font-bold text-label ${p.markClass}`}
        >
          {mark}
        </Text>
        <View className="flex-1 gap-4">
          <Text className="font-bold text-action text-ink">{title ?? p.title}</Text>
          <Text className="font-regular text-caption text-secondaryText">{body ?? p.body}</Text>
        </View>
      </View>
      <View className="flex-row">
        <PillAction label={actionLabel ?? p.action} type="secondary" onPress={onAction} />
      </View>
    </View>
  );
}

/**
 * Figma: Status notice / State=Running (11125:32881). The working lattice sits where the other notices have their mark;
 * the title with a quiet text "Hide" on one line, the cost on one line below.
 */
function Running({ title, body, action, onAction }: { title: string; body: string; action: string; onAction?: () => void }) {
  return (
    <View className="flex-row items-center gap-12 rounded-16 border border-borderDefault bg-white p-16" accessibilityLiveRegion="polite">
      <WorkingLattice />
      <View className="flex-1 gap-4">
        <View className="flex-row items-center gap-12">
          <Text className="flex-1 font-bold text-action text-ink">{title}</Text>
          <Pressable accessibilityRole="button" onPress={onAction}>
            {({ hovered }: { hovered?: boolean }) => (
              <Text className={`font-medium text-caption ${hovered ? 'text-ink' : 'text-secondaryText'}`}>{action}</Text>
            )}
          </Pressable>
        </View>
        {/* One line: "credits." never drops to a line of its own. */}
        <Text numberOfLines={1} className="font-regular text-caption text-secondaryText">
          {body}
        </Text>
      </View>
    </View>
  );
}

/**
 * React Bits LatticeLoader, working state only (pattern orbit, 3 × 3, round): eight Critique-pink dots light up one after
 * another around a faint centre. No label, stopwatch, check or cross. The wave is CSS (lib/global.css, data-mm="lattice").
 */
function WorkingLattice() {
  const { cell, gap, step, orbit, idle, hole } = workingLattice;
  return (
    <View
      className="flex-row flex-wrap"
      style={{ width: cell * 3 + gap * 2, gap }}
      accessibilityRole="progressbar"
      accessibilityLabel="Working"
    >
      {orbit.map((turn, i) => (
        <View
          key={i}
          dataSet={turn === null ? undefined : { mm: 'lattice' }}
          style={[
            { width: cell, height: cell, borderRadius: cell / 2, backgroundColor: color.versaPink, opacity: turn === null ? hole : idle },
            turn === null ? null : ({ '--delay': `${turn * step}ms` } as object),
          ]}
        />
      ))}
    </View>
  );
}
