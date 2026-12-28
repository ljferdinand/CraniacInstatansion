/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  badge: { wave: 'pulse', pitch: 70, spread: 3 },
  tape: { wave: 'triangle', pitch: 58, spread: 1, volume: 1.2 },
  dare: { wave: 'saw', pitch: 62, spread: 5 },
  pal: { wave: 'triangle', pitch: 66, spread: 3, volume: 1.2 },
  aunt: { wave: 'pulse', pitch: 74, spread: 2 },
  /** Hasn't slept since the fifties. */
  uncle: { wave: 'saw', pitch: 43, spread: 1, cutoff: 900 },
  wick: { wave: 'pulse', pitch: 64, spread: 9 },
  /** Through a slot, and a scarf. */
  lodger: { wave: 'triangle', pitch: 46, spread: 2, cutoff: 500, volume: 1.4 },
  portrait: { wave: 'pulse', pitch: 78, spread: 4, cutoff: 1800 },
  /** Whispers, at full volume. */
  sly: { wave: 'saw', pitch: 55, spread: 6, cutoff: 1200, volume: 1.1 },
  ham: { wave: 'saw', pitch: 38, spread: 3, rasp: 0.2, cutoff: 1600 },
  machine: { wave: 'pulse', pitch: 50, spread: 1, rasp: 0.1 },
  chess: { wave: 'pulse', pitch: 60, spread: 0.5 },
} satisfies Record<string, Voice>;
