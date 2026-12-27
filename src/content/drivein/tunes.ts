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

// ---- When it goes wrong ----

/** Only the first so many bars of a line. */
const bars = (n: number, notes: string) => notes.split('|').slice(0, n).join(' | ');
/** Long, slow notes that swell and overlap, so a loop has no seam to hear. */
const drone: Instrument = { wave: 'saw', volume: 0.7, cutoff: 260, attack: 0.9, decay: 1, sustain: 1, release: 1.1, vibrato: 0.12 };
const bell: Instrument = { wave: 'triangle', volume: 0.5, decay: 0.5, sustain: 0.05, release: 0.6 };
const held = (note: string, steps = 16) => [note, ...Array<string>(steps - 1).fill('-')].join(' ');

/** Somebody's heart, and something under it. */
const dread: Tune = {
  id: 'dread', step: 12, volume: 0.9,
  parts: [
    { ...drone, notes: `${held('A1')} | ${held('A1')} | ${held('Bb1')} | ${held('A1')}` },
    { ...drone, wave: 'triangle', volume: 0.35, cutoff: 900, vibrato: 0.35, notes: `${held('E3')} | ${held('Eb3')} | ${held('E3')} | ${held('Eb3', 8)} . . . . . . . .` },
    { ...bell, notes: '. . . . . . . . . . . . . . . . | . . . . . . D#5 - - - . . . . . . | . . . . . . . . . . . . . . . . | . . E5 - - - D#5 - - - . . . . . .' },
    { ...drums, volume: 0.5, notes: times(4, 'kick . kick . . . . . kick . kick . . . . .') },
  ],
};

/** Reel seven, coming through every speaker in the lot: one note, and then not quite one note. */
const hum: Tune = {
  id: 'hum', step: 12, volume: 0.6,
  parts: [
    { ...drone, cutoff: 500, notes: `${held('A2')} | ${held('A2')}` },
    { ...drone, wave: 'triangle', volume: 0.5, cutoff: 1200, vibrato: 0.2, notes: `${held('A2')} | ${held('A2')}` },
  ],
};
const loudHum: Tune = {
  id: 'loudHum', step: 12,
  parts: [
    { ...drone, cutoff: 900, notes: `${held('A2')} | ${held('A2')}` },
    { ...drone, cutoff: 1100, volume: 0.6, vibrato: 0.3, notes: `${held('Bb2')} | ${held('Bb2')}` },
    { ...drone, wave: 'pulse', cutoff: 1600, volume: 0.25, vibrato: 0.5, notes: `${held('E4')} | ${held('F4')}` },
    { ...drone, volume: 0.8, notes: `${held('A1')} | ${held('A1')}` },
  ],
};
/** After the light: only the ground. */
const rumble: Tune = {
  id: 'rumble', step: 12, volume: 0.9,
  parts: [
    { ...drone, wave: 'noise', volume: 1, cutoff: 150, vibrato: 0, notes: `${held('C7')} | ${held('C7')}` },
    { ...drone, wave: 'triangle', volume: 0.6, cutoff: 200, vibrato: 0.6, notes: `${held('C1')} | ${held('C#1')}` },
  ],
};
/** The snack bar's music on a little kitchen radio, two towns over. */
const kitchenRadio: Tune = {
  ...muzak, id: 'kitchenRadio', volume: 0.5,
  parts: muzak.parts.slice(0, 2).map((p) => ({ ...p, wave: 'pulse' as const, width: 0.15, cutoff: 1500, notes: bars(4, p.notes) })),
};
/** The good ending, on the way home, from a dashboard. */
const carRadio: Tune = { ...happyEnd, id: 'carRadio', volume: 0.45, parts: happyEnd.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 800 })) };
/** The lot's own tune, much too slow, in somebody else's car. */
const lateRadio: Tune = {
  ...night, id: 'lateRadio', step: 16, volume: 0.6,
  parts: night.parts.slice(0, 3).map((p) => ({ ...p, cutoff: 700, vibrato: 0.6, notes: bars(4, p.notes) })),
};
/** The dancing snacks have been dancing for a very long time. */
const showtime: Tune = {
  id: 'showtime', step: 12, volume: 0.75,
  parts: [
    { ...lead, vibrato: 0.7, notes: `C5 . C5 . E5 . C5 . G4 - - . E4 . G4 . | A4 . A4 . C5 . A4 . F#4 - - - . . . . |
      C5 . C5 . E5 . C5 . G4 - - . E4 . G4 . | F4 . D#4 . D4 . C#4 . C4 - - - . . . .` },
    { ...bass, wave: 'triangle', volume: 0.8, cutoff: 900, notes: `C2 . . . G2 . . . C2 . . . G2 . . . | F2 . . . C2 . . . F#2 . . . C2 . . . |
      C2 . . . G2 . . . C2 . . . G2 . . . | G2 . . . C#2 . . . C2 . . . F#1 . . .` },
    { ...drums, volume: 0.25, notes: times(4, 'kick . . . tek . . . kick . . . tek . . .') },
  ],
};
/** A music box in a house where nobody knows you. */
const nobody: Tune = {
  id: 'nobody', step: 16, volume: 0.6,
  parts: [
    { ...bell, notes: 'E5 . . B4 . . C5 . . A4 . . . . . . | F5 . . C5 . . B4 . . G#4 . . . . . . | E5 . . B4 . . C5 . . A4 . . . . . . | D5 . . . B4 . . . . . . . . . . .' },
    { ...drone, volume: 0.3, wave: 'triangle', notes: `${held('A2')} | ${held('E2')} | ${held('A2')} | ${held('E2')}` },
  ],
};
/** A speaker plugged into nothing. */
const crackle: Tune = {
  id: 'crackle', step: 8, volume: 0.5,
  parts: [
    { ...drums, notes: 'hat . . . . . hat . . . . . . tek . . | . . . hat . . . . . . hat hat . . . . | . . . . . . . . hat . . . . . . . | tek . . . . hat . . . . . . . hat . .' },
    { ...lead, width: 0.1, volume: 0.25, cutoff: 900, vibrato: 0.8, notes: '. . . . . . . . . . . . . . . . | E4 - - A4 - - C5 - B4 - . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . E4 - - - - . . .' },
    { ...drone, volume: 0.35, notes: `${held('E2')} | ${held('E2')} | ${held('E2')} | ${held('E2')}` },
  ],
};
/** A great many small feet. */
const scurry: Tune = {
  id: 'scurry', step: 8, volume: 0.8,
  parts: [
    { ...drums, volume: 0.35, notes: 'tek tek . tek . . tek tek tek . . . tek . tek . | . tek tek . tek tek . . . tek . tek tek tek . . | tek . tek tek tek . . tek . . tek tek . tek tek . | tek tek tek tek . tek tek tek . tek tek tek tek tek tek .' },
    { ...drone, notes: `${held('D2')} | ${held('D2')} | ${held('Eb2')} | ${held('Eb2')}` },
    { ...lead, sustain: 0, decay: 0.12, vibrato: 0, volume: 0.3, notes: '. . . . . . . . G#5 . A5 . . . . . | . . . . . . . . . . . . . . . . | . . A5 . G#5 . . . . . . . Bb5 . A5 . | . . . . . . . . . . . . . . . .' },
  ],
};
/** Mr. Crumb, on his way over. */
const storming: Tune = {
  id: 'storming', step: 4,
  parts: [
    { ...bass, volume: 0.9, notes: 'E2 - - . E2 - - . G2 - - . E2 - - . | Bb2 - - . A2 - - . G2 - - . F#2 - - .' },
    { ...lead, wave: 'saw', cutoff: 1500, volume: 0.4, notes: '. . . . E3 - . . . . . . G3 - . . | . . . . Bb3 - . . . . . . A3 - F#3 -' },
    { ...drums, volume: 0.8, notes: times(2, 'dum . . . snare . . . dum . . . snare . dum .') },
  ],
};

export const tunes: Tune[] = [
  curse, night, muzak, throughWall, sneak, crypt, happyEnd,
  dread, hum, loudHum, rumble, kitchenRadio, carRadio, lateRadio, showtime, nobody, crackle, scurry, storming,
];
