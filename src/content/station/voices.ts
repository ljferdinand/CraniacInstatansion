/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  clue: { wave: 'triangle', pitch: 60, spread: 2, volume: 1.2 },
  record: { wave: 'saw', pitch: 69, spread: 6 },
  nana: { wave: 'pulse', pitch: 64, spread: 3, cutoff: 2600 },
  cookie: { wave: 'saw', pitch: 47, spread: 5, cutoff: 1600 },
  /** Never a note out of line. */
  bly: { wave: 'pulse', pitch: 58, spread: 0.5 },
  vesper: { wave: 'triangle', pitch: 62, spread: 2, cutoff: 1400, volume: 1.2 },
  sparks: { wave: 'pulse', pitch: 66, spread: 7 },
  gasket: { wave: 'saw', pitch: 53, spread: 6, rasp: 0.15 },
  /** From a long way down. */
  auger: { wave: 'triangle', pitch: 40, spread: 2, cutoff: 600, volume: 1.4 },
  admiral: { wave: 'saw', pitch: 57, spread: 9, rasp: 0.3 },
} satisfies Record<string, Voice>;
