import type { Scene } from './types';
import { FPS } from './theme';

/** Words per second for a natural UK read. */
export const WPS = 2.6;

export function estimateSeconds(s: Scene): number {
  const words = s.voiceover.trim().split(/\s+/).length;
  const min = s.type === 'intro' ? 3 : s.type === 'outro' ? 3.5 : 4;
  return Math.max(min, words / WPS + 0.8);
}

export const toFrames = (sec: number) => Math.round(sec * FPS);
