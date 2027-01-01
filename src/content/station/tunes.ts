/** Temporary music: short loops to stand in until the real score. It's mostly wind, with a jingle in it from the back of a cereal box. */
import type { Instrument, Tune } from '../../format/types.ts';
import { bass, bell, chords, dread, drone, drums, held, lead, nobody, rumble, times } from '../tunes.ts';

const rest = (n = 16) => Array<string>(n).fill('.').join(' ');
/** Cold air going past the end of a pipe. */
const wind: Instrument = { wave: 'noise', volume: 0.3, cutoff: 420, attack: 1.4, decay: 1, sustain: 0.8, release: 1.4, vibrato: 0.2 };
/** Eleven people humming, and one more. */
const choir: Instrument = { wave: 'triangle', volume: 0.4, cutoff: 1100, attack: 0.35, decay: 0.6, sustain: 0.8, release: 0.7, vibrato: 0.3 };

/** The title: the jingle off the cereal box, as if somebody had been humming it since April. It's in twelves. */
const jingle = `D5 . F5 A5 . F5 D5 . . . . . | C5 . E5 G5 . E5 C5 . . . . . | Bb4 . D5 F5 . D5 Bb4 . D5 F5 . . | A4 . C#5 E5 . G5 A5 . . . . . |
  D5 . F5 A5 . F5 D6 . . . . . | C6 . A5 G5 . E5 C5 . . . . . | Bb4 . D5 F5 . E5 C#5 . A4 . . . | D5 . . . . . . . . . . .`;
const station: Tune = {
  id: 'station', step: 10,
  parts: [
    { ...bell, volume: 0.8, notes: jingle },
    { ...choir, volume: 0.3, notes: ['D4', 'C4', 'Bb3', 'A3', 'F4', 'E4', 'C#4', 'D4'].map((n) => held(n, 12)).join(' | ') },
    { ...bass, wave: 'triangle', volume: 0.7, notes: ['D2', 'C2', 'Bb1', 'A1', 'D2', 'C2', 'A1', 'D2'].map((n) => `${n} - - . . . ${n} - - . . .`).join(' | ') },
    { ...wind, notes: Array.from({ length: 4 }, () => `${held('C5', 12)} | ${rest(12)}`).join(' | ') },
  ],
};

/** The mess hall: beans, and good company. One beat in every twelve isn't anybody's. */
const plates = (id: string, step: number, volume: number): Tune => ({
  id, step, volume,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.7, sustain: 0.3, decay: 0.18, notes: `
      F4 . A4 C5 . A4 F4 . A4 C5 . . | G4 . Bb4 D5 . Bb4 G4 . . . . . | E4 . G4 Bb4 . G4 E4 . G4 Bb4 . . | F4 . A4 C5 . F5 C5 . . . . . |
      D5 . C5 Bb4 . A4 G4 . A4 Bb4 . . | C5 . A4 F4 . A4 C5 . . . . . | D5 . Bb4 G4 . E4 C4 . E4 G4 . . | F4 . . . . . . . . . . F#5` },
    { ...chords, notes: ['F3M', 'G3m', 'C3M', 'F3M', 'G3m', 'F3M', 'C37', 'F3M'].map((c) => `. . . ${c} . . . . . ${c} . .`).join(' | ') },
    { ...bass, wave: 'triangle', notes: [['F2', 'C2'], ['G2', 'D2'], ['C2', 'G1'], ['F2', 'C2'], ['G2', 'D2'], ['F2', 'C2'], ['C2', 'G1'], ['F2', 'F2']].map(([a, b]) => `${a} - . . . . ${b} - . . . .`).join(' | ') },
    { ...drums, volume: 0.2, notes: times(8, 'dum . . tek . . dum . . tek . tek') },
  ],
});
const supper = plates('supper', 9, 0.65);
/** Breakfast, some time after everybody has stopped. */
const slow = plates('stillSupper', 17, 0.5);
const stillSupper: Tune = { ...slow, parts: slow.parts.slice(0, 2).map((p) => ({ ...p, cutoff: 900, vibrato: 0.7 })) };

/** The long hall: the pipes, and something in them that knows the first four notes. */
const hallway: Tune = {
  id: 'hallway', step: 12, volume: 0.7,
  parts: [
    { ...drone, wave: 'triangle', volume: 0.5, cutoff: 500, notes: `${held('D2')} | ${held('D2')} | ${held('C2')} | ${held('Bb1')}` },
    { ...bell, volume: 0.4, notes: `D5 . F5 A5 . . . . . . . . . . . . | ${rest()} | . . . . . . . . C5 . E5 G5 . . . . | ${rest()}` },
    { ...drums, volume: 0.13, notes: `tek . . . . . . . . . . . . . . . | . . . . . . tek . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . tek . . . . . . tek . . . .` },
  ],
};
/** The radio room: eight months of nothing, and it's nearly in tune. */
const quietAir: Tune = {
  id: 'static', step: 8, volume: 0.6,
  parts: [
    { ...drums, volume: 0.1, notes: times(4, 'hat hat . hat . hat hat . . hat . . hat . hat .') },
    { ...lead, wave: 'pulse', width: 0.08, volume: 0.22, vibrato: 0, sustain: 0.6, notes: `A5 . A5 . A5 - . . . . . . . . . . | ${rest()} | . . . . A5 - . A5 . A5 . . . . . . | ${rest()}` },
    { ...drone, wave: 'triangle', volume: 0.35, vibrato: 0.9, cutoff: 1300, notes: `${held('E4')} | ${held('F4')} | ${held('E4')} | ${held('D4')}` },
  ],
};
/** Six people breathing, not quite together. */
const asleep: Tune = {
  id: 'asleep', step: 15, volume: 0.6,
  parts: [
    { ...choir, notes: `F4 - - - A4 - - - G4 - - - . . . . | E4 - - - G4 - - - F4 - - - . . . .` },
    { ...wind, volume: 0.22, cutoff: 260, notes: `C5 - - - . . . . C5 - - - . . . . | C5 - - - . . . . C5 - - - . . . .` },
    { ...bell, volume: 0.3, notes: `. . . . . . . . . . . . C6 . . . | . . . . . . . . . . . . A5 . . .` },
  ],
};
/** Outside. There's a great deal of it. */
const whiteout: Tune = {
  id: 'whiteout', step: 13, volume: 0.8,
  parts: [
    { ...wind, volume: 0.55, notes: `${held('E5', 12)} . . . . | . . ${held('C5', 14)} | ${held('G5', 10)} . . . . . . | . . . . ${held('D5', 12)}` },
    { ...choir, volume: 0.22, vibrato: 0.5, notes: `${held('A3')} | ${held('G3')} | ${held('Bb3')} | ${held('A3')}` },
    { ...bell, volume: 0.3, notes: `. . . . A5 . . . . . . . . . . . | ${rest()} | . . . . . . . . . . F5 . E5 . . . | ${rest()}` },
  ],
};
/** The old tunnel. It's five knocks, and then it waits for you. */
const knocking: Tune = {
  id: 'knocking', step: 11, volume: 0.8,
  parts: [
    { ...drums, volume: 0.45, notes: `dum . dum dum . dum . . . . dum . . . . . | ${rest()} | ${rest()} | . . . . . . . . . . . . . tek . .` },
    { ...drone, notes: `${held('F1')} | ${held('F1')} | ${held('E1')} | ${held('F1')}` },
    { ...bell, volume: 0.3, notes: `${rest()} | . . . . . . C6 . . . . . . . . . | . . B5 . . . . . . . . . . . . . | ${rest()}` },
  ],
};
/** Home in time for breakfast: the jingle, wide awake. */
const daybreak: Tune = {
  id: 'daybreak', step: 7,
  parts: [
    { ...lead, notes: `D5 . F#5 A5 . F#5 D5 . F#5 A5 . . | G5 . B5 D6 . B5 G5 . . . . . | E5 . G5 B5 . G5 E5 . C#5 A4 . . | D5 . F#5 A5 . D6 A5 . . . . . |
      B5 . G5 D5 . G5 B5 . D6 B5 . . | A5 . F#5 D5 . F#5 A5 . . . . . | G5 . E5 C#5 . E5 A5 . G5 C#5 . . | D5 - - A5 - - D6 - - . . .` },
    { ...chords, volume: 0.26, notes: ['D3M', 'G3M', 'A37', 'D3M', 'G3M', 'D3M', 'A37', 'D3M'].map((c) => `. . . ${c} . . . . . ${c} . .`).join(' | ') },
    { ...bass, notes: [['D2', 'A2'], ['G2', 'D2'], ['A2', 'E2'], ['D2', 'A2'], ['G2', 'D2'], ['D2', 'A2'], ['A2', 'E2'], ['D2', 'D2']].map(([a, b]) => `${a} - . . . . ${b} - . . . .`).join(' | ') },
    { ...drums, volume: 0.4, notes: times(8, 'kick . hat snare . hat kick . hat snare hat hat') },
  ],
};

/** Everybody in a row, looking at everybody else. */
const whoIsIt: Tune = {
  id: 'whoIsIt', step: 9, volume: 0.8,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.6, sustain: 0.1, decay: 0.12, notes: `D4 . . F4 . . G#4 . . F4 . . | D4 . . F4 . . A4 . . G#4 . . | C#4 . . E4 . . G4 . . E4 . . | D4 . . F4 . . G#4 . . B4 . .` },
    { ...drone, volume: 0.55, notes: `${held('D2', 12)} | ${held('D2', 12)} | ${held('C#2', 12)} | ${held('D2', 12)}` },
    { ...drums, volume: 0.3, notes: times(4, 'tek . . . . . tek . . . . .') },
  ],
};
/** The big drill, which only knows one direction. */
const grind = (id: string, step: number, volume: number): Tune => ({
  id, step, volume,
  parts: [
    { ...bass, volume: 0.9, cutoff: 600, sustain: 0.8, vibrato: 0.5, notes: 'E1 E1 F1 E1 E1 F1 E1 E1 F1 F#1 F1 E1 | E1 E1 F1 E1 E1 F1 E1 E1 G1 F#1 F1 E1' },
    { ...drone, volume: 0.6, cutoff: 420, notes: `${held('E2', 12)} | ${held('F2', 12)}` },
    { ...drums, volume: 0.35, notes: times(2, 'snare . hat hat . hat snare . hat hat hat hat') },
    { ...bell, volume: 0.35, notes: '. . . . . . B5 . . . . . | . . . . . . C6 . . . B5 .' },
  ],
});
const drilling = grind('drilling', 9, 0.65);
const drillingDown = grind('drillingDown', 5, 0.9);
/** Getting light, slowly, from the wrong side. It's a beautiful chord, and it's far too big. */
const underneath: Tune = {
  id: 'underneath', step: 16, volume: 0.95,
  parts: [
    { ...drone, wave: 'triangle', volume: 0.8, cutoff: 300, notes: `${held('D1')} | ${held('D1')}` },
    { ...drone, volume: 0.5, cutoff: 900, attack: 2, notes: `${held('A2')} | ${held('Bb2')}` },
    { ...choir, volume: 0.45, attack: 1.8, cutoff: 1800, notes: `${held('F#4')} | ${held('F4')}` },
    { ...choir, volume: 0.3, attack: 1.8, cutoff: 2200, notes: `. . . . ${held('D5', 12)} | . . . . ${held('D5', 12)}` },
  ],
};
/** Lovely and warm. */
const luau: Tune = {
  id: 'luau', step: 8, volume: 0.75,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.7, vibrato: 0.7, notes: 'G4 - - B4 - D5 - . E5 - - D5 - B4 - . | C5 - - E5 - G5 - . F#5 - - D5 - . . .' },
    { ...chords, volume: 0.3, decay: 0.08, notes: '. . G3M . . G3M . G3M . . G3M . . G3M . G3M | . . C3M . . C3M . C3M . . D37 . . D37 . D37' },
    { ...bass, wave: 'triangle', notes: 'G2 - - . D2 - - . G2 - - . D2 - - . | C2 - - . G2 - - . D2 - - . A2 - - .' },
  ],
};
/** In, and then, after quite a while, out. */
const breathing: Tune = {
  id: 'breathing', step: 15, volume: 0.95,
  parts: [
    { ...wind, volume: 0.8, cutoff: 300, attack: 1.8, notes: `${held('C6', 10)} . . . . . . | ${held('A5', 12)} . . . .` },
    { ...drone, wave: 'triangle', volume: 0.6, cutoff: 220, vibrato: 0.5, notes: `${held('C1')} | ${held('B1')}` },
  ],
};

export const tunes: Tune[] = [
  station, supper, hallway, quietAir, asleep, whiteout, knocking, daybreak, whoIsIt, drilling, drillingDown, underneath, stillSupper, luau, breathing, dread, nobody, rumble,
];
