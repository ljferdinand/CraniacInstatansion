/** Instruments, and music for things going wrong, that any scenario can use. */
import type { Instrument, Tune } from '../format/types.ts';

export const lead: Instrument = { wave: 'pulse', volume: 0.5, width: 0.3, sweep: 0.12, decay: 0.3, sustain: 0.5, release: 0.12, vibrato: 0.2 };
export const chords: Instrument = { wave: 'pulse', volume: 0.2, width: 0.5, sweep: 0.2, decay: 0.12, sustain: 0.25, cutoff: 3000 };
export const bass: Instrument = { wave: 'saw', volume: 0.65, decay: 0.2, sustain: 0.5, cutoff: 900 };
export const drums: Instrument = { wave: 'noise', volume: 0.55 };

export const times = (n: number, bar: string) => Array(n).fill(bar).join(' | ');
/** The same bar on a different root: "1" is the root, "5" the fifth and "8" the octave, picked from three given notes. */
export const walk = (pattern: string, ...roots: [string, string, string][]) =>
  roots.map(([one, five, eight]) => pattern.replaceAll('1', one).replaceAll('5', five).replaceAll('8', eight)).join(' | ');
export const [A, C, D, E, F, G]: [string, string, string][] =
  [['A1', 'E2', 'A2'], ['C2', 'G2', 'C3'], ['D2', 'A2', 'D3'], ['E2', 'B2', 'E3'], ['F1', 'C2', 'F2'], ['G1', 'D2', 'G2']];

/** Only the first so many bars of a line. */
export const bars = (n: number, notes: string) => notes.split('|').slice(0, n).join(' | ');
/** Long, slow notes that swell and overlap, so a loop has no seam to hear. */
export const drone: Instrument = { wave: 'saw', volume: 0.7, cutoff: 260, attack: 0.9, decay: 1, sustain: 1, release: 1.1, vibrato: 0.12 };
export const bell: Instrument = { wave: 'triangle', volume: 0.5, decay: 0.5, sustain: 0.05, release: 0.6 };
export const held = (note: string, steps = 16) => [note, ...Array<string>(steps - 1).fill('-')].join(' ');

/** Somebody's heart, and something under it. */
export const dread: Tune = {
  id: 'dread', step: 12, volume: 0.9,
  parts: [
    { ...drone, notes: `${held('A1')} | ${held('A1')} | ${held('Bb1')} | ${held('A1')}` },
    { ...drone, wave: 'triangle', volume: 0.35, cutoff: 900, vibrato: 0.35, notes: `${held('E3')} | ${held('Eb3')} | ${held('E3')} | ${held('Eb3', 8)} . . . . . . . .` },
    { ...bell, notes: '. . . . . . . . . . . . . . . . | . . . . . . D#5 - - - . . . . . . | . . . . . . . . . . . . . . . . | . . E5 - - - D#5 - - - . . . . . .' },
    { ...drums, volume: 0.5, notes: times(4, 'kick . kick . . . . . kick . kick . . . . .') },
  ],
};

/** Something running that shouldn't be: one note, and then not quite one note. */
export const hum: Tune = {
  id: 'hum', step: 12, volume: 0.6,
  parts: [
    { ...drone, cutoff: 500, notes: `${held('A2')} | ${held('A2')}` },
    { ...drone, wave: 'triangle', volume: 0.5, cutoff: 1200, vibrato: 0.2, notes: `${held('A2')} | ${held('A2')}` },
  ],
};
export const loudHum: Tune = {
  id: 'loudHum', step: 12,
  parts: [
    { ...drone, cutoff: 900, notes: `${held('A2')} | ${held('A2')}` },
    { ...drone, cutoff: 1100, volume: 0.6, vibrato: 0.3, notes: `${held('Bb2')} | ${held('Bb2')}` },
    { ...drone, wave: 'pulse', cutoff: 1600, volume: 0.25, vibrato: 0.5, notes: `${held('E4')} | ${held('F4')}` },
    { ...drone, volume: 0.8, notes: `${held('A1')} | ${held('A1')}` },
  ],
};
/** After the light: only the ground. */
export const rumble: Tune = {
  id: 'rumble', step: 12, volume: 0.9,
  parts: [
    { ...drone, wave: 'noise', volume: 1, cutoff: 150, vibrato: 0, notes: `${held('C7')} | ${held('C7')}` },
    { ...drone, wave: 'triangle', volume: 0.6, cutoff: 200, vibrato: 0.6, notes: `${held('C1')} | ${held('C#1')}` },
  ],
};
/** A music box in a house where nobody knows you. */
export const nobody: Tune = {
  id: 'nobody', step: 16, volume: 0.6,
  parts: [
    { ...bell, notes: 'E5 . . B4 . . C5 . . A4 . . . . . . | F5 . . C5 . . B4 . . G#4 . . . . . . | E5 . . B4 . . C5 . . A4 . . . . . . | D5 . . . B4 . . . . . . . . . . .' },
    { ...drone, volume: 0.3, wave: 'triangle', notes: `${held('A2')} | ${held('E2')} | ${held('A2')} | ${held('E2')}` },
  ],
};
