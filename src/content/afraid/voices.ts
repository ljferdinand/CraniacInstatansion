/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  hope: { wave: 'pulse', pitch: 67, spread: 6 },
  fear: { wave: 'triangle', pitch: 63, spread: 3, volume: 1.2 },
  /** Careful, and a little musical. */
  pip: { wave: 'triangle', pitch: 72, spread: 4, volume: 1.1 },
  pal: { wave: 'pulse', pitch: 61, spread: 3 },
  /** The same voice, thirty-nine years down. */
  guard: { wave: 'pulse', pitch: 49, spread: 3, cutoff: 2200 },
  vesper: { wave: 'triangle', pitch: 62, spread: 1, cutoff: 1600, volume: 1.2 },
  worrall: { wave: 'saw', pitch: 57, spread: 2, cutoff: 2400 },
  ansel: { wave: 'triangle', pitch: 55, spread: 5, volume: 1.2 },
  juniper: { wave: 'saw', pitch: 60, spread: 5 },
  biscuit: { wave: 'saw', pitch: 79, spread: 9, rasp: 0.2 },
  choir: { wave: 'pulse', pitch: 74, spread: 3 },
  planner: { wave: 'pulse', pitch: 58, spread: 0.5 },
  newborn: { wave: 'triangle', pitch: 80, spread: 4, cutoff: 1800, volume: 1.2 },
} satisfies Record<string, Voice>;
