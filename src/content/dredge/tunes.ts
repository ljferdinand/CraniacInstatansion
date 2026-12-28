/** Temporary music: short loops to stand in until the real score. */
import type { Instrument, Tune } from '../../format/types.ts';
import { bass, bell, chords, dread, drone, drums, held, lead, nobody, rumble, times } from '../tunes.ts';

/** Twelve steps to a bar: a waltz, because the house was built for them. */
const oom = (...roots: [low: string, chord: string][]) => ({
  low: roots.map(([low]) => `${low} - - - . . . . . . . .`).join(' | '),
  high: roots.map(([, chord]) => `. . . . ${chord} . . . ${chord} . . .`).join(' | '),
});
const organ: Instrument = { wave: 'pulse', volume: 0.4, width: 0.5, sustain: 0.85, decay: 0.1, release: 0.15, vibrato: 0.25, cutoff: 3500 };

/** The house's own waltz. The ending has it in a major key. */
const minor = oom(['D2', 'D3m'], ['A1', 'A3m'], ['Bb1', 'Bb3M'], ['A1', 'A37'], ['D2', 'D3m'], ['G1', 'G3m'], ['A1', 'A37'], ['D2', 'D3m']);
const waltz = `D4 - - - F4 - - - A4 - - - | C5 - - - Bb4 - A4 - E4 - - - | F4 - - - G4 - F4 - D4 - - - | C#4 - - - E4 - - - A3 - - - |
  D4 - - - F4 - - - A4 - - - | D5 - - - C5 - Bb4 - G4 - - - | A4 - G4 - F4 - E4 - C#4 - - - | D4 - - - - - - - . . . .`;
const dredge: Tune = {
  id: 'dredge', step: 6,
  parts: [
    { ...organ, notes: waltz },
    { ...chords, volume: 0.25, notes: minor.high },
    { ...bass, notes: minor.low },
    { ...drums, volume: 0.35, notes: times(8, 'dum . . . tek . . . tek . . .') },
  ],
};

/** Outside: crickets, wind, and a few notes from indoors that stop when anybody listens. */
const hill: Tune = {
  id: 'hill', step: 10, volume: 0.7,
  parts: [
    { ...drums, volume: 0.18, notes: 'hat hat . . . . . . hat hat . . . . . . | . . . . hat hat . . . . . . hat hat . . | hat hat . . . . . . . . . . . . . . | . . . . hat hat . . hat hat . . . . . .' },
    { ...bell, volume: 0.45, notes: '. . . . . . . . . . . . . . . . | D5 - F5 - A5 - - - . . . . . . . . | . . . . . . . . . . . . . . . . | . . E5 - C#5 - A4 - - - . . . . . .' },
    { ...drone, volume: 0.4, notes: `${held('D2')} | ${held('D2')} | ${held('A1')} | ${held('A1')}` },
  ],
};

/** Indoors, downstairs: the same waltz on tiptoe, with a clock in it. */
const parlor: Tune = {
  id: 'parlor', step: 8, volume: 0.7,
  parts: [
    { ...lead, sustain: 0.05, decay: 0.2, vibrato: 0, width: 0.2, notes: `
      D4 . . A4 . . F4 . . . . . | E4 . . C5 . . A4 . . . . . | D4 . . Bb4 . . F4 . . G4 . . | A4 . . . . . . . . . . . |
      F4 . . D5 . . A4 . . . . . | G4 . . Bb4 . . D5 . . . . . | C#5 . . A4 . . E4 . . G4 . . | F4 . . D4 . . . . . . . .` },
    { ...bass, volume: 0.5, sustain: 0.1, notes: 'D2 . . . . . A2 . . . . . | A1 . . . . . E2 . . . . . | Bb1 . . . . . F2 . . . . . | A1 . . . . . E2 . . . . . | D2 . . . . . A2 . . . . . | G1 . . . . . D2 . . . . . | A1 . . . . . E2 . . . . . | D2 . . . . . D2 . . . . .' },
    { ...drums, volume: 0.22, notes: times(8, 'tek . . hat . . tek . . hat . .') },
  ],
};

/** The kitchen: brisk, bright and slightly too clean. */
const pantry: Tune = {
  id: 'pantry', step: 6, volume: 0.7,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.8, sustain: 0.3, decay: 0.15, notes: `
      C5 . E5 . G5 . E5 . C5 . . . | D5 . F5 . A5 . F5 . D5 . . . | B4 . D5 . G5 . F5 . D5 . B4 . | C5 . E5 . C5 . . . G4 . . . |
      A4 . C5 . E5 . C5 . A4 . . . | F4 . A4 . C5 . A4 . F4 . . . | G4 . B4 . D5 . F5 . E5 . D5 . | C5 - - - . . . . . . . .` },
    { ...chords, notes: ['C4M', 'D4m', 'G37', 'C4M', 'A3m', 'F3M', 'G37', 'C4M'].map((c) => `. . . . ${c} . . . ${c} . . .`).join(' | ') },
    { ...bass, wave: 'triangle', cutoff: 4000, notes: ['C2', 'D2', 'G1', 'C2', 'A1', 'F1', 'G1', 'C2'].map((n) => `${n} - - . . . . . . . . .`).join(' | ') },
    { ...drums, volume: 0.25, notes: times(8, 'tek . hat . hat . hat . tek . hat .') },
  ],
};

/** Upstairs: a music box that knows the waltz, and doesn't want to wake anybody. */
const upstairs: Tune = {
  id: 'upstairs', step: 10, volume: 0.6,
  parts: [
    { ...bell, notes: 'D5 . . . F5 . . . A5 . . . | C6 . . . A5 . . . E5 . . . | F5 . . . D5 . . . Bb4 . . . | A4 . . . . . . . . . . . | D5 . . . F5 . . . A5 . . . | Bb5 . . . G5 . . . D5 . . . | E5 . . . C#5 . . . A4 . . . | D5 . . . . . . . . . . .' },
    { ...drone, wave: 'triangle', volume: 0.35, cutoff: 700, notes: ['D3', 'A2', 'Bb2', 'A2', 'D3', 'G2', 'A2', 'D3'].map((n) => held(n, 12)).join(' | ') },
  ],
};

/** The cellar: something large, breathing in a small room. */
const below: Tune = {
  id: 'below', step: 10, volume: 0.85,
  parts: [
    { ...drone, notes: `${held('D1', 12)} | ${held('D1', 12)} | ${held('Eb1', 12)} | ${held('D1', 12)}` },
    { ...lead, wave: 'saw', cutoff: 900, sustain: 0.2, volume: 0.45, notes: '. . . . . . D3 . F3 . . . | . . . . . . . . . . . . | . . . . . . Eb3 . G3 . . . | F#3 - - - D3 - - - . . . .' },
    { ...drums, volume: 0.4, notes: 'dum . . . . . . . tek . . . | . . . . . . . . . . . . | dum . . . . . . . tek . . . | . . . . tek . tek . . . . .' },
  ],
};

const major = oom(['D2', 'D3M'], ['A1', 'A3M'], ['B1', 'B3m'], ['A1', 'A37'], ['D2', 'D3M'], ['G1', 'G3M'], ['A1', 'A37'], ['D2', 'D3M']);
const goingHome: Tune = {
  id: 'goingHome', step: 6,
  parts: [
    { ...organ, notes: `D4 - - - F#4 - - - A4 - - - | C#5 - - - B4 - A4 - E4 - - - | F#4 - - - G4 - F#4 - D4 - - - | C#4 - - - E4 - - - A4 - - - |
      D4 - - - F#4 - - - A4 - - - | D5 - - - C#5 - B4 - G4 - - - | A4 - G4 - F#4 - E4 - C#4 - - - | D4 - - - D5 - - - . . . .` },
    { ...chords, volume: 0.28, notes: major.high },
    { ...bass, notes: major.low },
    { ...drums, volume: 0.45, notes: times(8, 'kick . . . snare . hat . snare . hat .') },
  ],
};

// ---- When it goes wrong ----

/** Dinner music, for a dinner that isn't going to finish. */
const supper: Tune = { ...dredge, id: 'supper', step: 10, volume: 0.6, parts: dredge.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 1100, vibrato: 0.7 })) };
/** Old pipes with something to say. */
const knocks = (id: string, step: number, volume: number): Tune => ({
  id, step, volume,
  parts: [
    { ...drums, volume: 0.9, notes: 'kick . . kick . . kick . . kick . . . . . . | kick . . kick . . kick . . kick . . . . . .' },
    { ...bell, wave: 'pulse', width: 0.2, volume: 0.35, decay: 0.12, release: 0.2, cutoff: 1400, notes: 'A2 . . A2 . . A2 . . A2 . . . . . . | Bb2 . . Bb2 . . Bb2 . . A2 . . . . . .' },
    { ...drone, volume: 0.5, notes: `${held('A1')} | ${held('Bb1')}` },
  ],
});
const knocking = knocks('knocking', 12, 0.7);
const pounding = knocks('pounding', 6, 0.95);
/** Ringing, a long way off. */
const ringing: Tune = {
  id: 'ringing', step: 8, volume: 0.6,
  parts: [
    { ...bell, sustain: 0.3, decay: 0.1, release: 0.1, notes: 'A5 B5 A5 B5 A5 B5 A5 B5 . . . . . . . . | . . . . . . . . . . . . . . . .' },
    { ...drone, volume: 0.35, notes: `${held('A1')} | ${held('Bb1')}` },
  ],
};
/** Something that belongs on a merry-go-round, or in a machine. */
const sales: Tune = { ...pantry, id: 'sales', volume: 0.5, parts: pantry.parts.slice(0, 2).map((p) => ({ ...p, wave: 'pulse' as const, width: 0.12, cutoff: 1400, vibrato: 0.6 })) };
/** Two typewriters and a siren that isn't in a hurry. */
const booked: Tune = {
  id: 'booked', step: 8, volume: 0.7,
  parts: [
    { ...bass, notes: 'E2 . . E2 . . G2 . A2 . . . B2 . G2 . | E2 . . E2 . . G2 . Bb2 . A2 . G2 . F#2 .' },
    { ...lead, wave: 'saw', cutoff: 1500, volume: 0.35, notes: '. . . . . . . . E4 - G4 - B4 - Bb4 - | . . . . . . . . A4 - G4 - E4 - - -' },
    { ...drums, volume: 0.3, notes: times(2, 'tek . tek tek . tek . . tek tek . tek snare . . .') },
  ],
};

export const tunes: Tune[] = [dredge, hill, parlor, pantry, upstairs, below, goingHome, dread, knocking, pounding, rumble, nobody, supper, ringing, sales, booked];
