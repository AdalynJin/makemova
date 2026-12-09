import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { EdgePeek } from '@/components/EdgePeek';
import { softShadow } from '@/lib/ui';
import { size } from '@/tokens';

/**
 * Figma: Two ways to start (R5 · My projects, CH01b · First visit). Mate and Arti (with the ruler) peek over
 * the cards' top edges (Edge peeks, 2026-12-09). Choose your work → Flow B · CH01; Browse templates → Shared · Explore practice templates.
 */
export function ChooseStart() {
  // Stacked on tablets, with room above each card for its peeking character.
  return (
    <View className="gap-80 xl:flex-row xl:gap-24">
      <View className="h-choiceCardHeight gap-18 rounded-24 bg-selected p-28 xl:flex-1" style={softShadow}>
        <EdgePeek name="mateOwnWork" width={size.edgePeekOwnWork} right={size.edgePeekChoiceRight} />
        <Text className="font-semibold text-labelSmall text-ink">YOUR OWN WORK</Text>
        <Text className="font-bold text-choiceTitle text-ink">Bring your own work</Text>
        <Text className="font-regular text-bodyLarge text-secondaryText">
          Set a goal and get help with one design decision.
        </Text>
        <Button label="Choose your work →" size="lg" full onPress={() => router.push('/projects/new')} />
      </View>
      <View className="h-choiceCardHeight gap-18 rounded-24 bg-softBlue p-28 xl:flex-1" style={softShadow}>
        {/* Arti, ruler in hand, peeking over the card's top edge. */}
        <EdgePeek name="artiPracticeRuler" width={size.edgePeekPractice} right={size.edgePeekChoiceRight} />
        <Text className="font-semibold text-labelSmall text-ink">GUIDED PRACTICE</Text>
        <Text className="font-bold text-choiceTitle text-ink">Explore practice templates</Text>
        <Text className="font-regular text-bodyLarge text-secondaryText">Learn by trying, comparing and explaining.</Text>
        <Button label="Browse templates →" variant="white" size="lg" full onPress={() => router.push('/templates')} />
      </View>
    </View>
  );
}
