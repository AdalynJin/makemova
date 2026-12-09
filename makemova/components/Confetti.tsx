import { View } from 'react-native';

import { confetti } from '@/tokens';

/**
 * A one-off burst of brand-colour paper bits: each piece pops up and out, then drifts down and fades. Runs as a CSS
 * animation on transform and opacity only (lib/global.css, data-mm="bit"), so nothing re-renders while it plays.
 * Purely decorative, no text; hidden when motion is reduced.
 */
export function Confetti({ style }: { style: object }) {
  const [boxW, boxH] = confetti.box;
  return (
    <View pointerEvents="none" accessible={false} style={[{ position: 'absolute', width: boxW, height: boxH }, style]}>
      {confetti.pieces.map(([shape, tint, x, peak, land, turn, delay], i) => {
        const look =
          shape === 'dot'
            ? { width: confetti.dot, height: confetti.dot, borderRadius: confetti.dot / 2, backgroundColor: tint }
            : shape === 'strip'
              ? { width: confetti.strip[0], height: confetti.strip[1], borderRadius: confetti.strip[0] / 2, backgroundColor: tint }
              : {
                  // A small wavy line: the top of a ring, read as a squiggle at this size.
                  width: confetti.wave[0],
                  height: confetti.wave[1],
                  borderTopWidth: confetti.wave[2],
                  borderLeftWidth: confetti.wave[2],
                  borderColor: tint,
                  borderTopLeftRadius: confetti.wave[1],
                  borderTopRightRadius: confetti.wave[1],
                };
        return (
          <View
            key={i}
            dataSet={{ mm: 'bit' }}
            style={
              {
                position: 'absolute',
                left: boxW / 2,
                top: boxH,
                ...look,
                '--x': `${x}px`,
                '--peak': `${peak}px`,
                '--land': `${land}px`,
                '--turn': `${turn}deg`,
                '--delay': `${delay}ms`,
              } as object
            }
          />
        );
      })}
    </View>
  );
}
