/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  doubt: { wave: 'triangle', pitch: 63, spread: 2, volume: 1.2 },
  shell: { wave: 'pulse', pitch: 68, spread: 5 },
  deal: { wave: 'saw', pitch: 59, spread: 4 },
  captain: { wave: 'saw', pitch: 44, spread: 4, cutoff: 1400 },
  pym: { wave: 'pulse', pitch: 57, spread: 1 },
  dot: { wave: 'pulse', pitch: 65, spread: 4, cutoff: 2600 },
  tidewell: { wave: 'triangle', pitch: 54, spread: 6, volume: 1.2 },
  /** Up a tower, alone, and used to whispering. */
  fern: { wave: 'triangle', pitch: 64, spread: 2, cutoff: 1400, volume: 1.2 },
  gull: { wave: 'saw', pitch: 74, spread: 8, rasp: 0.25 },
  /** Through a brass hat. */
  diver: { wave: 'triangle', pitch: 41, spread: 1, cutoff: 420, volume: 1.5 },
  clerk: { wave: 'pulse', pitch: 52, spread: 0.5 },
  octopus: { wave: 'triangle', pitch: 70, spread: 3, volume: 1.2 },
  crab: { wave: 'saw', pitch: 77, spread: 4 },
  mayor: { wave: 'triangle', pitch: 61, spread: 2, cutoff: 700, volume: 1.4 },
  ship: { wave: 'triangle', pitch: 49, spread: 2, cutoff: 700, volume: 1.4 },
  egg: { wave: 'saw', pitch: 34, spread: 1, cutoff: 600, volume: 1.2 },
} satisfies Record<string, Voice>;
