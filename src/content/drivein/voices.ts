/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  roxy: { wave: 'pulse', pitch: 67, spread: 4 },
  gus: { wave: 'saw', pitch: 52, spread: 3 },
  dee: { wave: 'triangle', pitch: 72, spread: 3, volume: 1.2 },
  mummy: { wave: 'saw', pitch: 40, spread: 4, rasp: 0.5, cutoff: 1400 },
  pell: { wave: 'pulse', pitch: 76, spread: 6 },
  crumb: { wave: 'pulse', pitch: 45, spread: 2, rasp: 0.3 },
  /** Has worked here all summer. */
  clerk: { wave: 'triangle', pitch: 57, spread: 0.5, volume: 1.2 },
  stallMan: { wave: 'saw', pitch: 48, spread: 2, cutoff: 700 },
} satisfies Record<string, Voice>;
