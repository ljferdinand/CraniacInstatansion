/** Temporary music: short loops to stand in until the real score. */
import type { Instrument, Tune } from '../../format/types.ts';
import { bass, bell, chords, dread, drone, drums, held, lead, nobody, rumble, times } from '../tunes.ts';

/** Six steps to a bar, rocking like a boat. A squeezebox on the off beats. */
const rock = (...roots: [low: string, chord: string][]) => ({
  low: roots.map(([low]) => `${low} - - - . .`).join(' | '),
  high: roots.map(([, chord]) => `. . ${chord} . ${chord} .`).join(' | '),
});
const squeezebox: Instrument = { wave: 'pulse', volume: 0.4, width: 0.35, sweep: 0.05, sustain: 0.8, decay: 0.15, attack: 0.03, release: 0.12, vibrato: 0.35, cutoff: 3200 };

const ebb = rock(['E2', 'E3m'], ['D2', 'D3M'], ['C2', 'C3M'], ['B1', 'B2m'], ['E2', 'E3m'], ['G2', 'G3M'], ['A1', 'A3m'], ['B1', 'B37'],
  ['E2', 'E3m'], ['D2', 'D3M'], ['C2', 'C3M'], ['G2', 'G3M'], ['A1', 'A3m'], ['C2', 'C3M'], ['B1', 'B37'], ['E2', 'E3m']);
const song = `E4 - G4 B4 - G4 | A4 - F#4 D4 - - | E4 - G4 C5 - B4 | F#4 - - - . . | E4 - G4 B4 - E5 | D5 - B4 G4 - - | A4 - C5 B4 - A4 | F#4 - D#4 B3 - - |
  E4 - G4 B4 - G4 | A4 - F#4 D4 - - | E4 - G4 C5 - E5 | D5 - - B4 - - | C5 - A4 E5 - C5 | B4 - G4 E4 - G4 | F#4 - A4 D#4 - F#4 | E4 - - - . .`;
const lowtide: Tune = {
  id: 'lowtide', step: 9,
  parts: [
    { ...squeezebox, notes: song },
    { ...chords, volume: 0.24, notes: ebb.high },
    { ...bass, notes: ebb.low },
    { ...drums, volume: 0.3, notes: times(16, 'dum . hat tek . hat') },
  ],
};

/** The harbor: a buoy that has nothing to ring about, and the song from a long way off. */
const harbor: Tune = {
  id: 'harbor', step: 10, volume: 0.7,
  parts: [
    { ...bell, volume: 0.5, notes: 'E4 . . . . . . . . . . . . . . . | . . . . . . . . B4 . . . . . . . | E4 . . . . . . . . . . . . . . . | . . . . G4 . . . F#4 . . . . . . .' },
    { ...squeezebox, volume: 0.16, cutoff: 1200, notes: '. . . . . . . . . . . . . . . . | E4 - G4 B4 - G4 A4 - F#4 D4 - - . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .' },
    { ...drone, volume: 0.35, notes: `${held('E2')} | ${held('E2')} | ${held('C2')} | ${held('B1')}` },
    { ...drums, volume: 0.14, notes: 'hat . . . . . . . . . . . hat . . . | . . . . . . . . hat . . . . . . . | hat . . . . . . . . . . . hat hat . . | . . . . . . . . . . . . . . . .' },
  ],
};

/** Main Street, where nothing is wrong. It is a little too sure about that. */
const fine: Tune = {
  id: 'fine', step: 7, volume: 0.65,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.8, sustain: 0.25, decay: 0.15, notes: `
      G4 . B4 . D5 . B4 . | C5 . E5 . D5 . . . | B4 . D5 . G5 . D5 . | A4 . C5 . B4 . . . |
      G4 . B4 . D5 . B4 . | C5 . E5 . G5 . . . | F#5 . D5 . A4 . C5 . | G4 - - . . . . .` },
    { ...chords, notes: ['G3M', 'C3M', 'G3M', 'D37', 'G3M', 'C3M', 'D37', 'G3M'].map((c) => `. . ${c} . . . ${c} .`).join(' | ') },
    { ...bass, wave: 'triangle', cutoff: 3000, notes: ['G2 . . . D2 . . .', 'C2 . . . G2 . . .', 'G2 . . . D2 . . .', 'D2 . . . A2 . . .', 'G2 . . . D2 . . .', 'C2 . . . G2 . . .', 'D2 . . . A2 . . .', 'G2 . . . G2 . . .'].join(' | ') },
    { ...drums, volume: 0.22, notes: times(8, 'dum . hat . tek . hat .') },
  ],
};

/** The arcade: three machines, each sure that it's the only one playing. */
const pennies: Tune = {
  id: 'pennies', step: 5, volume: 0.55,
  parts: [
    { ...lead, width: 0.12, volume: 0.45, sustain: 0.15, decay: 0.1, vibrato: 0, notes: `
      C5 E5 G5 C6 G5 E5 C5 . | D5 F5 A5 D6 A5 F5 D5 . | E5 G5 B5 E6 B5 G5 E5 . | F5 A5 C6 F6 . . . . |
      C6 . G5 . E5 . C5 . | A5 . F5 . D5 . A4 . | G4 B4 D5 G5 F5 D5 B4 G4 | C5 . C5 . C6 . . .` },
    { ...bass, notes: 'C2 . C3 . C2 . C3 . | D2 . D3 . D2 . D3 . | E2 . E3 . E2 . E3 . | F2 . F3 . F2 . F3 . | C2 . C3 . C2 . C3 . | F2 . F3 . F2 . F3 . | G2 . G3 . G2 . G3 . | C2 . G2 . C2 . . .' },
    { ...drums, volume: 0.3, notes: times(8, 'kick . hat . snare . hat hat') },
  ],
};

/** The top of the lighthouse: wind, and one note going round and round. */
const lonely: Tune = {
  id: 'lonely', step: 11, volume: 0.6,
  parts: [
    { ...bell, notes: 'B4 . . . E5 . . . G5 . . . . . . . | F#5 . . . D5 . . . A4 . . . . . . . | C5 . . . E5 . . . B5 . . . . . . . | A5 . . . F#5 . . . D#5 . . . . . . .' },
    { ...drone, wave: 'triangle', volume: 0.35, cutoff: 700, notes: ['E3', 'D3', 'C3', 'B2'].map((n) => held(n)).join(' | ') },
    { ...drums, wave: 'noise', volume: 0.1, notes: '. . . . . . . . hat . . . . . . . | . . . . . . . . . . . . . . . . | . . . . hat . . . . . . . . . . . | . . . . . . . . . . . . . . . .' },
  ],
};

/** The harbor floor: drips, and a great deal of room. */
const seabed: Tune = {
  id: 'seabed', step: 10, volume: 0.85,
  parts: [
    { ...drone, notes: `${held('E1', 12)} | ${held('E1', 12)} | ${held('F1', 12)} | ${held('E1', 12)}` },
    { ...bell, volume: 0.45, decay: 0.2, notes: 'B5 . . . . . . E5 . . . . | . . . . G5 . . . . . . . | . . B5 . . . . . . C6 . . | . . . . . . . . E5 . . .' },
    { ...squeezebox, volume: 0.14, cutoff: 600, vibrato: 0.6, notes: `. . . . . . . . . . . . | E3 - - G3 - - B3 - - . . . | . . . . . . . . . . . . | C4 - - B3 - - F#3 - - . . .` },
  ],
};

const rise = rock(['E2', 'E3M'], ['A1', 'A3M'], ['E2', 'E3M'], ['B1', 'B37'], ['E2', 'E3M'], ['A1', 'A3M'], ['B1', 'B37'], ['E2', 'E3M']);
const homeward: Tune = {
  id: 'homeward', step: 8,
  parts: [
    { ...squeezebox, notes: `E4 - G#4 B4 - G#4 | A4 - C#5 E5 - - | E5 - B4 G#4 - B4 | F#4 - - - . . | E4 - G#4 B4 - E5 | C#5 - A4 E5 - C#5 | B4 - F#4 A4 - D#4 | E4 - - E5 - .` },
    { ...chords, volume: 0.28, notes: rise.high },
    { ...bass, notes: rise.low },
    { ...drums, volume: 0.4, notes: times(8, 'kick . hat snare . hat') },
  ],
};

// ---- When it goes wrong ----

/** Water going down a very large drain, faster each time. */
const glug = (id: string, step: number, volume: number): Tune => ({
  id, step, volume,
  parts: [
    { ...bass, wave: 'triangle', volume: 0.9, cutoff: 700, sustain: 0.2, notes: 'C3 B2 A2 G2 F2 E2 D2 C2 . . . . C2 . . . | C3 B2 A2 G2 F2 E2 D2 C2 . . C2 . . . . .' },
    { ...drone, volume: 0.6, notes: `${held('C1')} | ${held('B1')}` },
    { ...drums, volume: 0.35, notes: 'dum . . . dum . . . . . . . dum . . . | dum . . . dum . . . . . dum . . . . .' },
  ],
});
const gurgle = glug('gurgle', 12, 0.65);
const draining = glug('draining', 6, 0.9);
/** Something very large, breathing in. There isn't a tune in it. */
const waking: Tune = {
  id: 'waking', step: 14, volume: 0.95,
  parts: [
    { ...drone, wave: 'noise', volume: 0.5, cutoff: 220, attack: 1.6, notes: `${held('C6', 12)} . . . . | . . . . ${held('C6', 12)}` },
    { ...drone, wave: 'triangle', volume: 0.8, cutoff: 260, vibrato: 0.4, notes: `${held('C1')} | ${held('C#1')}` },
    { ...drums, volume: 0.8, notes: 'dum . . . . . . . . . . . . . . . | dum . . . . . . . . . . . . . . .' },
  ],
};
/** The song, from under a good deal of water. */
const drowned: Tune = { ...lowtide, id: 'drowned', step: 15, volume: 0.55, parts: lowtide.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 480, vibrato: 0.8 })) };
/** Main Street, again. Still fine. */
const stillFine: Tune = { ...fine, id: 'stillFine', step: 11, volume: 0.5, parts: fine.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 1100, vibrato: 0.7 })) };
/** For anybody who thought that they were in charge. */
const promoted: Tune = {
  id: 'promoted', step: 7, volume: 0.7,
  parts: [
    { ...lead, wave: 'saw', cutoff: 2200, notes: 'G4 . G4 G4 C5 - . . E5 . D5 . C5 - . . | G4 . G4 G4 D5 - . . F5 . E5 . B4 - . .' },
    { ...bass, notes: 'C2 . . . G2 . . . C2 . . . G2 . . . | G2 . . . D2 . . . G2 . . . F2 . . .' },
    { ...drums, volume: 0.35, notes: times(2, 'snare . tek tek snare . . . snare . tek tek snare . . .') },
  ],
};

export const tunes: Tune[] = [lowtide, harbor, fine, pennies, lonely, seabed, homeward, dread, gurgle, draining, waking, rumble, nobody, drowned, stillFine, promoted];
