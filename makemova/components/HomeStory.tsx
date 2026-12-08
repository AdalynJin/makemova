import type { ReactNode } from 'react';
import { forwardRef } from 'react';

export type HomeStoryHandle = { go: (chapter: number) => void };
export type HomeStoryProps = {
  onStart: () => void;
  onExample: () => void;
  onPlan: (name: string) => void;
  /** Shown above the story as a plain scrolling page (the hero and value strip); the pinned story then starts at How it works. */
  lead?: ReactNode;
};

/**
 * Homepage scroll story. Web only (HomeStory.web.tsx): native apps keep the stacked homepage, so this draws nothing.
 */
export const HomeStory = forwardRef<HomeStoryHandle, HomeStoryProps>(function HomeStory() {
  return null;
});
