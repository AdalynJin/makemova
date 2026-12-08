import { forwardRef } from 'react';

export type HomeStoryHandle = { go: (chapter: number) => void };
export type HomeStoryProps = {
  onStart: () => void;
  onExample: () => void;
  onPlan: (name: string) => void;
};

/**
 * Homepage scroll story. Web only (HomeStory.web.tsx): native apps keep the stacked homepage, so this draws nothing.
 */
export const HomeStory = forwardRef<HomeStoryHandle, HomeStoryProps>(function HomeStory() {
  return null;
});
