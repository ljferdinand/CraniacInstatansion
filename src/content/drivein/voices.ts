/** What each character sounds like when they talk. */
import type { Voice } from '../../format/types.ts';

export const voices = {
  roxy: { wave: 'pulse', pitch: 67, spread: 4, speech: { hz: 245, size: 1.17, pace: 0.95, swing: 1.4 } },
  gus: { wave: 'saw', pitch: 52, spread: 3, speech: { hz: 185, size: 1.08, swing: 1 } },
  dee: { wave: 'triangle', pitch: 72, spread: 3, volume: 1.2, speech: { hz: 215, size: 1.13, swing: 0.7 } },
  mummy: { wave: 'saw', pitch: 40, spread: 4, rasp: 0.5, cutoff: 1400, speech: { hz: 78, size: 0.9, pace: 1.3, swing: 0.8 } },
  pell: { wave: 'pulse', pitch: 76, spread: 6, speech: { hz: 180, size: 1.08, pace: 1.12, swing: 1.1 } },
  crumb: { wave: 'pulse', pitch: 45, spread: 2, rasp: 0.3, speech: { hz: 118, size: 0.97, swing: 1.6, breath: 0 } },
  /** Has worked here all summer. */
  clerk: { wave: 'triangle', pitch: 57, spread: 0.5, volume: 1.2, speech: { hz: 125, size: 1, pace: 1.12, swing: 0.25 } },
  stallMan: { wave: 'saw', pitch: 48, spread: 2, cutoff: 700 },
} satisfies Record<string, Voice>;
