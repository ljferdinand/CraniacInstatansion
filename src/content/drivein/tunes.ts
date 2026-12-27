/** Temporary music: a few short loops to stand in until the real score. */
import type { Instrument, Tune } from '../../format/types.ts';

const lead: Instrument = { wave: 'pulse', volume: 0.5, width: 0.3, sweep: 0.12, decay: 0.3, sustain: 0.5, release: 0.12, vibrato: 0.2 };
const chords: Instrument = { wave: 'pulse', volume: 0.2, width: 0.5, sweep: 0.2, decay: 0.12, sustain: 0.25, cutoff: 3000 };
const bass: Instrument = { wave: 'saw', volume: 0.65, decay: 0.2, sustain: 0.5, cutoff: 900 };
const drums: Instrument = { wave: 'noise', volume: 0.55 };

const times = (n: number, bar: string) => Array(n).fill(bar).join(' | ');
/** The same bar on a different root: "1" is the root, "5" the fifth and "8" the octave, picked from three given notes. */
const walk = (pattern: string, ...roots: [string, string, string][]) =>
  roots.map(([one, five, eight]) => pattern.replaceAll('1', one).replaceAll('5', five).replaceAll('8', eight)).join(' | ');
const [A, C, D, E, F, G]: [string, string, string][] =
  [['A1', 'E2', 'A2'], ['C2', 'G2', 'C3'], ['D2', 'A2', 'D3'], ['E2', 'B2', 'E3'], ['F1', 'C2', 'F2'], ['G1', 'D2', 'G2']];

/** The mummy's theme. The ending plays the same melody in a major key. */
const curse: Tune = {
  id: 'curse', step: 8,
  parts: [
    { ...lead, notes: `A4 - - - E4 - - - F4 - E4 - D#4 - E4 - | A4 - - B4 C5 - - - B4 - - - G#4 - - - |
      A4 - - - C5 - - - B4 - A4 - G#4 - B4 - | D4 - F4 - E4 - D4 - B3 - G#3 - A3 - - .` },
    { ...chords, notes: `${times(2, 'A3m . A3m . A3m . . A3m . . A3m . A3m . . .')} | ${'F3M . F3M . F3M . . . E3M . E3M . E3M . . .'} | D3m . D3m . D3m . . . E3M . E3M . A3m . . .` },
    { ...bass, notes: `${walk('1 - . 1 5 - . 1 8 - . 8 5 - 1 .', A, A)} | F1 - . F1 C2 - . . E2 - . E2 B1 - E2 . |
      D2 - . D2 A2 - . . E2 - . E2 A1 - - .` },
    { ...drums, notes: times(4, 'kick . hat . snare . hat kick . kick hat . snare . hat hat') },
  ],
};

/** Outdoors: a slow surf guitar drifting over from somebody's car radio. */
const night: Tune = {
  id: 'night', step: 8, volume: 0.85,
  parts: [
    { ...lead, width: 0.18, sweep: 0.06, sustain: 0.25, decay: 0.45, vibrato: 0.3, notes: `
      E4 - - A4 - - C5 - B4 - A4 - G4 - E4 - | A4 - - - - - - . . . E4 - G4 - A4 - |
      F4 - - A4 - - C5 - D5 - C5 - A4 - F4 - | E4 - - - - - - . . . . . . . . . |
      E4 - - A4 - - C5 - B4 - A4 - G4 - E4 - | D4 - - F4 - - A4 - G4 - F4 - E4 - D4 - |
      C4 - - E4 - - D4 - - B3 - - G#3 - - - | A3 - - - - - - . . . . . . . . . |
      C5 - - - B4 - A4 - G4 - - - E4 - - - | F4 - G4 - A4 - - - - - . . . . . . |
      D5 - - - C5 - A4 - F4 - - - A4 - - - | G#4 - - - B4 - - - E4 - - - . . . . |
      . . . . . . . . . . . . E4 - G4 - | A4 - - - - - - . . . . . . . . . |
      E4 - G#4 - B4 - G#4 - E4 - D4 - B3 - G#3 - | A3 - - - - - - . . . . . . . . .` },
    { ...chords, notes: ['A3m', 'A3m', 'F3M', 'A3m', 'A3m', 'D3m', 'E3M', 'A3m', 'C4M', 'F3M', 'D3m', 'E3M', 'A3m', 'A3m', 'E3M', 'A3m']
      .map((c) => `. . . . ${c} . . . . . . . ${c} . ${c} .`).join(' | ') },
    { ...bass, notes: walk('1 - - . . . 1 - 5 - - . 8 - 5 -', A, A, F, A, A, D, E, A, C, F, D, E, A, A, E, A) },
    { ...drums, volume: 0.35, notes: times(16, 'kick . hat . snare . hat . kick . kick . snare . hat hat') },
  ],
};

/** The snack bar's speakers: relentlessly cheerful. */
const muzak: Tune = {
  id: 'muzak', step: 8, volume: 0.8,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.8, sustain: 0.6, decay: 0.2, vibrato: 0.35, notes: `
      E5 - . G5 - . E5 - C5 - . D5 - . . . | A4 - . C5 - . A4 - G4 - - - . . . . |
      F4 - . A4 - . C5 - D5 - . C5 - . A4 - | B4 - C5 - D5 - - - G4 - - - . . . . |
      E5 - . G5 - . E5 - C5 - . D5 - . . . | A4 - . C5 - . A4 - G4 - - - E4 - G4 - |
      F4 - A4 - C5 - A4 - B4 - G4 - B4 - D5 - | C5 - - - - . G4 - C5 - . . . . . .` },
    { ...chords, notes: ['C4M', 'A3m', 'F3M', 'G37', 'C4M', 'A3m'].map((c) => `${c} . . ${c} . . ${c} . . . ${c} . . ${c} . .`).join(' | ') +
      ' | F3M . . F3M . . F3M . G37 . G37 . . G37 . . | C4M . . C4M . . C4M . C4M . . . . . . .' },
    { ...bass, wave: 'triangle', volume: 0.8, cutoff: 5000, notes: walk('1 - - 5 - - 8 - . . 5 - 1 - 5 -', C, A, F, G, C, A) +
      ' | F2 - - C2 - - F2 - G2 - - D2 - - G2 - | C2 - - G2 - - C3 - C2 - - . . . . .' },
    { ...drums, volume: 0.3, notes: times(8, 'kick . hat tek . hat kick . hat . tek . hat tek . hat') },
  ],
};

/** The same music, as heard through a restroom wall. */
const throughWall: Tune = {
  ...muzak, id: 'throughWall', volume: 0.5,
  parts: muzak.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 420, release: 0.25 })),
};

/** Somewhere kids shouldn't be. */
const sneak: Tune = {
  id: 'sneak', step: 8, volume: 0.75,
  parts: [
    { ...lead, sustain: 0, decay: 0.18, vibrato: 0, notes: `
      . . . . A3 . C4 . D#4 . . . D4 . . . | . . . . A3 . C4 . E4 . . . D#4 . . . |
      . . . . D4 . F4 . G#4 . . . G4 . . . | F4 . E4 . D#4 . D4 . C#4 . C4 . B3 . . .` },
    { ...bass, sustain: 0.1, notes: `
      A1 . . . E2 . . . A1 . . . D#2 . . . | A1 . . . E2 . . . A1 . . . D#2 . . . |
      D2 . . . A2 . . . D2 . . . G#1 . . . | A1 . . . . . . . E2 . . . E1 . . .` },
    { ...drums, volume: 0.25, notes: times(4, 'hat . . hat tek . hat . hat . . hat tek . hat hat') },
  ],
};

/** Inside the film: every old mummy picture at once. */
const crypt: Tune = {
  id: 'crypt', step: 8,
  parts: [
    { ...lead, wave: 'saw', cutoff: 2600, vibrato: 0.4, sustain: 0.7, notes: `
      E4 - - - F4 - G#4 - A4 - G#4 - F4 - E4 - | F4 - G#4 - F4 - E4 - D#4 - - - E4 - - - |
      B4 - - - C5 - B4 - A4 - G#4 - A4 - B4 - | A4 - G#4 - F4 - G#4 - E4 - - - - - . . |
      E5 - - D#5 E5 - - - C5 - B4 - A4 - G#4 - | A4 - - G#4 A4 - - - F4 - E4 - D#4 - E4 - |
      F4 F4 G#4 - A4 A4 B4 - C5 - B4 A4 G#4 - F4 - | E4 - - - F4 - D#4 - E4 - - - - - . .` },
    { ...chords, notes: `${times(8, 'E3 B3 . E3 . B3 E3 . E3 B3 . E3 B3 . F3 .')}` },
    { ...bass, notes: `${times(3, 'E2 - - - . . E2 - E2 - - - B1 - . .')} | A1 - - - . . A1 - E2 - - - B1 - . . |
      ${times(2, 'A1 - - - . . A1 - A1 - - - E2 - . .')} | F2 - - - . . F2 - F2 - - - B1 - . . | E2 - - - . . B1 - E2 - - - - - . .` },
    { ...drums, volume: 0.7, notes: times(8, 'dum . . tek . . dum . dum . . . tek . tek tek') },
  ],
};

const happyEnd: Tune = {
  id: 'happyEnd', step: 8,
  parts: [
    { ...lead, notes: `A4 - - - E4 - - - F#4 - E4 - D4 - E4 - | A4 - - B4 C#5 - - - B4 - - - G#4 - - - |
      A4 - - - C#5 - - - D5 - C#5 - B4 - A4 - | B4 - A4 - G#4 - B4 - A4 - - - - - . .` },
    { ...chords, volume: 0.25, notes: `${times(2, 'A3M . A3M . A3M . . A3M . . A3M . A3M . . .').replace(/ \| .*/, '')} |
      A3M . A3M . A3M . . . E3M . E3M . E3M . . . | F#3m . F#3m . F#3m . . . D3M . D3M . D3M . . . | E3M . E3M . E37 . . . A3M . A3M . A3M . . .` },
    { ...bass, notes: `${walk('1 - . 1 5 - . 1 8 - . 8 5 - 1 .', A)} | A1 - . A1 E2 - . . E2 - . E2 B1 - E2 . |
      F#1 - . F#1 C#2 - . . D2 - . D2 A1 - D2 . | E2 - . E2 B1 - E2 . A1 - . E2 A1 - - .` },
    { ...drums, notes: times(4, 'kick . hat hat snare . hat kick kick . hat hat snare . snare snare') },
  ],
};

export const tunes: Tune[] = [curse, night, muzak, throughWall, sneak, crypt, happyEnd];
