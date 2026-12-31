/** What each voice sounds like in the Abbey of Seven Panes. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  prism: { wave: 'triangle', pitch: 72, spread: 3, volume: 1.2 },
  chord: { wave: 'pulse', pitch: 60, spread: 2, cutoff: 1800 },
  veil: { wave: 'triangle', pitch: 64, spread: 4, volume: 1.1 },
  keeper: { wave: 'triangle', pitch: 52, spread: 2, cutoff: 1200, volume: 1.3 },
  gardener: { wave: 'pulse', pitch: 67, spread: 3, cutoff: 1600 },
  weaver: { wave: 'triangle', pitch: 74, spread: 5, volume: 1.1 },
  archivist: { wave: 'saw', pitch: 48, spread: 1, cutoff: 950, volume: 1.1 },
  ringer: { wave: 'pulse', pitch: 56, spread: 7, cutoff: 2200 },
  moth: { wave: 'triangle', pitch: 79, spread: 6, rasp: 0.12, cutoff: 1400 },
  choir: { wave: 'pulse', pitch: 62, spread: 0.5, cutoff: 2000 },
  eclipse: { wave: 'saw', pitch: 42, spread: 2, rasp: 0.15, cutoff: 800 },
} satisfies Record<string, Voice>;
