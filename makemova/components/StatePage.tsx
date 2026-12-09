import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { CrewMosaic } from '@/components/CrewMosaic';
import { opacity } from '@/tokens';

/** Figma: 08 · Rare states. The page under a State card: its nav, the crew mosaic, and the card centred. */
export function StatePage({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <View className="flex-1 bg-paper">
      {nav}
      <View className="flex-1">
        <CrewMosaic opacity={opacity.patternProjects} />
        <ScrollView className="flex-1" contentContainerClassName="min-h-full items-center justify-center px-32 py-64">
          {children}
        </ScrollView>
      </View>
    </View>
  );
}
