/** Temporary music: short loops to stand in until the real score. */
import type { Instrument, Tune } from '../../format/types.ts';
import { bass, bell, chords, dread, drone, drums, held, lead, nobody, rumble, times } from '../tunes.ts';

/** Soft, round and a long time dying away, like everything else that the company makes. */
const glass: Instrument = { wave: 'triangle', volume: 0.6, attack: 0.02, decay: 0.5, sustain: 0.25, release: 0.7, vibrato: 0.08 };
const choir: Instrument = { wave: 'pulse', volume: 0.2, width: 0.45, sweep: 0.05, attack: 0.5, decay: 0.5, sustain: 0.8, release: 0.8, vibrato: 0.2, cutoff: 1500 };

/** The tune that everything else here is made from: five notes, which is how many letters there are in "hello". */
const HELLO = 'C5 - E5 - G5 - - F5 - E5 - - . . . .';
const afraid: Tune = {
  id: 'afraid', step: 8,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.8, notes: `${HELLO} | A4 - C5 - E5 - - D5 - C5 - - . . . . | F4 - A4 - C5 - - E5 - D5 - - . . . . | G4 - B4 - D5 - - F5 - E5 - D5 - B4 - . |
      ${HELLO} | A4 - C5 - E5 - - G5 - E5 - - . . . . | F5 - E5 - D5 - C5 - D5 - - B4 - - . . | C5 - - - - - . . . . . . . . . .` },
    { ...chords, volume: 0.22, notes: ['C3M', 'A3m', 'F3M', 'G3M', 'C3M', 'A3m', 'F3M', 'C3M'].map((c) => `. . ${c} . . ${c} . . . . ${c} . . ${c} . .`).join(' | ') },
    { ...bass, notes: ['C2', 'A1', 'F1', 'G1', 'C2', 'A1', 'F1', 'C2'].map((n) => `${n} - - - . . ${n} . ${n} - - - . . . .`).join(' | ') },
    { ...drums, volume: 0.35, notes: times(8, 'kick . hat . snare . hat . kick . hat hat snare . hat .') },
  ],
};

/** The lobby: calming, by committee. */
const lobby: Tune = {
  id: 'welcome', step: 11, volume: 0.6,
  parts: [
    { ...glass, notes: 'C5 . . E5 . . G5 . . . . . . . . . | . . . . A4 . . C5 . . E5 . . . . . | F4 . . A4 . . C5 . . . . . . . . . | . . . . G4 . . B4 . . D5 . . . . .' },
    { ...choir, notes: `${held('E3')} | ${held('E3')} | ${held('F3')} | ${held('D3')}` },
    { ...drone, wave: 'triangle', volume: 0.45, cutoff: 600, notes: `${held('C2')} | ${held('A1')} | ${held('F1')} | ${held('G1')}` },
    // The countdown. Somebody added a tick.
    { ...drums, volume: 0.1, notes: times(4, 'hat . . . hat . . . hat . . . hat . . .') },
  ],
};

/** Outside, where people are. */
const outside: Tune = {
  id: 'outside', step: 7, volume: 0.7,
  parts: [
    { ...lead, volume: 0.45, notes: `
      E5 . G5 . . A5 . G5 . . E5 . D5 . C5 . | D5 . E5 . . G5 . E5 . . D5 . C5 . A4 . | F5 . A5 . . C6 . A5 . . G5 . F5 . E5 . | D5 . . E5 . . D5 . B4 . . . . . . .` },
    { ...chords, notes: ['C3M', 'A3m', 'F3M', 'G3M'].map((c) => `. . ${c} . . . ${c} . . . ${c} . . ${c} . .`).join(' | ') },
    { ...bass, notes: ['C2 . . C2 . . G2 . C2 . . C2 . E2 . .', 'A1 . . A1 . . E2 . A1 . . A1 . C2 . .', 'F1 . . F1 . . C2 . F1 . . F1 . A1 . .', 'G1 . . G1 . . D2 . G1 . B1 . D2 . G2 .'].join(' | ') },
    { ...drums, volume: 0.4, notes: times(4, 'kick . hat . snare . hat kick . . kick . snare . hat hat') },
  ],
};

/** The floor: a lot of people, all typing, none of them in time with each other. */
const working: Tune = {
  id: 'working', step: 6, volume: 0.55,
  parts: [
    { ...lead, width: 0.15, volume: 0.35, sustain: 0.1, decay: 0.08, vibrato: 0, notes: `
      C5 G4 E5 G4 C5 G4 E5 G4 A4 E4 C5 E4 A4 E4 C5 E4 | F4 C5 A4 C5 F4 C5 A4 C5 G4 D5 B4 D5 G4 D5 B4 D5 | C5 G4 E5 G4 D5 G4 E5 G4 A4 E4 C5 E4 B4 E4 C5 E4 | F4 C5 A4 C5 E5 C5 A4 C5 G4 D5 B4 D5 F5 D5 B4 .` },
    { ...glass, volume: 0.4, notes: '. . . . . . . . G5 . . . . . . . | . . . . . . . . . . . . E5 . . . | . . . . . . . . G5 . . . A5 . . . | . . . . . . . . . . . . . . . .' },
    { ...bass, volume: 0.5, notes: 'C2 . . . C2 . . . A1 . . . A1 . . . | F1 . . . F1 . . . G1 . . . G1 . . . | C2 . . . C2 . . . A1 . . . A1 . . . | F1 . . . F1 . . . G1 . . . G1 . . .' },
    { ...drums, volume: 0.2, notes: times(4, 'tek . hat tek . tek hat . tek . hat . tek tek hat .') },
  ],
};

/** The chapel: a hymn to something that hasn't been finished. It stops one chord short. */
const hymn: Tune = {
  id: 'hymn', step: 14, volume: 0.75,
  parts: [
    { ...choir, volume: 0.35, notes: 'C4 - - - E4 - - - F4 - - - G4 - - - | A4 - - - G4 - - - F4 - E4 - D4 - - - | C4 - - - E4 - - - G4 - - - A4 - - - | G4 - - - F4 - - - D4 - - - . . . .' },
    { ...choir, volume: 0.25, notes: 'G3 - - - C4 - - - C4 - - - E4 - - - | F4 - - - E4 - - - C4 - - - B3 - - - | G3 - - - C4 - - - E4 - - - F4 - - - | E4 - - - C4 - - - B3 - - - . . . .' },
    { ...drone, wave: 'triangle', volume: 0.6, cutoff: 500, notes: 'C2 - - - - - - - F1 - - - C2 - - - | F1 - - - C2 - - - F1 - - - G1 - - - | C2 - - - - - - - C2 - - - F1 - - - | C2 - - - F1 - - - G1 - - - - - - -' },
  ],
};

/** The Department of Worry: a clock, and somebody pacing. */
const worry: Tune = {
  id: 'pacing', step: 9, volume: 0.6,
  parts: [
    { ...bass, wave: 'triangle', volume: 0.8, notes: 'A2 . C3 . B2 . G#2 . A2 . E2 . . . . . | A2 . C3 . D3 . C3 . B2 . G#2 . . . . . | F2 . A2 . G2 . E2 . F2 . D2 . . . . . | E2 . G#2 . B2 . D3 . C3 . B2 . G#2 . . .' },
    { ...lead, width: 0.2, volume: 0.3, notes: '. . . . . . . . . . . . E5 . D#5 . | . . . . . . . . . . . . E5 . F5 . | . . . . . . . . . . . . A4 . G#4 . | . . . . . . . . . . . . . . . .' },
    { ...drums, volume: 0.2, notes: times(4, 'tek . . . tek . . . tek . . . tek . . .') },
  ],
};

/** The nursery: a music box, wound by something that has never seen one. */
const cradle: Tune = {
  id: 'cradle', step: 12, volume: 0.7,
  parts: [
    { ...bell, volume: 0.6, notes: 'G5 . E5 . C5 . E5 . G5 . . . . . . . | F5 . D5 . B4 . D5 . F5 . . . . . . . | E5 . C5 . A4 . C5 . E5 . . . G5 . . . | D5 . . . G5 . . . . . . . . . . .' },
    { ...drone, volume: 0.4, cutoff: 400, notes: `${held('C2')} | ${held('B1')} | ${held('A1')} | ${held('G1')}` },
    { ...drone, wave: 'triangle', volume: 0.25, cutoff: 900, vibrato: 0.3, notes: `${held('G3')} | ${held('G3')} | ${held('E3')} | ${held('D3')}` },
  ],
};

/** The roof: hardly anything. Some bees, a long way under it. */
const roof: Tune = {
  id: 'upHere', step: 12, volume: 0.65,
  parts: [
    { ...glass, notes: 'C5 - - - E5 - G5 - - - - - . . . . | A4 - - - C5 - E5 - - - - - . . . . | F4 - - - A4 - C5 - - - E5 - D5 - - - | G4 - - - - - - - . . . . . . . .' },
    { ...drone, wave: 'triangle', volume: 0.5, cutoff: 500, notes: `${held('C2')} | ${held('A1')} | ${held('F1')} | ${held('G1')}` },
    { ...drone, wave: 'saw', volume: 0.1, cutoff: 700, vibrato: 0.6, notes: `${held('G3')} | ${held('G3')} | ${held('A3')} | ${held('B3')}` },
  ],
};

/** Five notes, all the way home. */
const longWay: Tune = {
  id: 'homeward', step: 8,
  parts: [
    { ...glass, volume: 0.8, notes: `C5 - E5 - G5 - - F5 - E5 - - C5 - D5 - | E5 - - - A5 - G5 - E5 - - - C5 - D5 - | F5 - - E5 - D5 - C5 - A4 - - C5 - D5 - | D5 - - - G5 - - - B4 - - - G4 - - - |
      C5 - E5 - G5 - - F5 - E5 - - C5 - D5 - | E5 - - - A5 - G5 - C6 - - - G5 - E5 - | F5 - - E5 - D5 - C5 - A4 - B4 - D5 - - | C5 - - - - - - - . . . . . . . .` },
    { ...chords, volume: 0.3, notes: ['C3M', 'A3m', 'F3M', 'G3M', 'C3M', 'A3m', 'F3M', 'C3M'].map((c) => `. . ${c} . . . ${c} . . . ${c} . . . ${c} .`).join(' | ') },
    { ...bass, notes: ['C2', 'A1', 'F1', 'G1', 'C2', 'A1', 'F1', 'C2'].map((n) => `${n} - - - . . . . ${n} - - - . . . .`).join(' | ') },
    { ...drums, volume: 0.3, notes: `${times(4, 'kick . . . hat . . . snare . . . hat . . .')} | ${times(4, 'kick . hat . snare . hat . kick . hat . snare . hat hat')}` },
  ],
};

// ---- When it goes wrong ----

/** Everything is all right. It's all on one chord, and it never moves off it. */
const golden: Tune = {
  id: 'golden', step: 12, volume: 0.75,
  parts: [
    { ...choir, volume: 0.4, notes: `${held('E4')} | ${held('E4')}` },
    { ...choir, volume: 0.35, notes: `${held('G3')} | ${held('G3')}` },
    { ...drone, wave: 'triangle', volume: 0.7, cutoff: 500, notes: `${held('C2')} | ${held('C2')}` },
    { ...glass, volume: 0.45, notes: 'C6 . . . . . . . G5 . . . . . . . | E6 . . . . . . . G5 . . . . . . .' },
  ],
};
/** The same, and closer. Now there's somebody humming along with whatever you were about to hum. */
const goldener: Tune = {
  id: 'goldener', step: 9, volume: 0.95,
  parts: [
    { ...choir, volume: 0.5, notes: `${held('E4')} | ${held('E4')}` },
    { ...choir, volume: 0.5, vibrato: 0.4, notes: `${held('B3')} | ${held('C4')}` },
    { ...drone, wave: 'triangle', volume: 0.9, cutoff: 600, notes: `${held('C2')} | ${held('C2')}` },
    { ...glass, volume: 0.6, notes: 'C6 . G5 . E5 . G5 . C6 . G5 . E5 . G5 . | C6 . G5 . E5 . G5 . C6 . G5 . E5 . G5 .' },
  ],
};
/** Breakfast. A music box with one bar in it. */
const breakfast: Tune = {
  id: 'pancakes', step: 9, volume: 0.6,
  parts: [
    { ...bell, volume: 0.8, notes: times(2, 'C5 . E5 . G5 . E5 . C5 . E5 . G5 . . .') },
    { ...choir, volume: 0.2, notes: `${held('G3')} | ${held('G3')}` },
  ],
};
/** Company song. */
const aboard: Tune = { ...hymn, id: 'aboard', step: 9, parts: [...hymn.parts, { ...drums, volume: 0.3, notes: times(4, 'kick . snare . kick . snare . kick . snare . kick . snare .') }] };
/** Being driven somewhere, for good. */
const elevenMinutes: Tune = {
  id: 'elevenMinutes', step: 8, volume: 0.6,
  parts: [
    { ...glass, volume: 0.6, notes: 'E5 . . G5 . . B5 . . A5 . . G5 . . . | E5 . . G5 . . A5 . . G5 . . E5 . . .' },
    { ...bass, volume: 0.4, notes: 'A1 . . . . . . . A1 . . . . . . . | C2 . . . . . . . G1 . . . . . . .' },
    { ...drums, volume: 0.12, notes: times(2, 'hat . . . . . . . hat . . . . . . .') },
  ],
};
/** Something with a brass band in it, going down some stairs. */
const correction: Tune = {
  id: 'correction', step: 6, volume: 0.75,
  parts: [
    { ...lead, wave: 'saw', cutoff: 1500, notes: 'G4 . F#4 . F4 . E4 . D#4 . D4 . C#4 . C4 . | G4 . G4 . C4 - - - . . . . . . . .' },
    { ...bass, notes: 'C3 . . . B2 . . . A2 . . . G2 . . . | F2 . . . C2 - - - . . . . . . . .' },
    { ...drums, volume: 0.4, notes: 'kick . hat . snare . hat . kick . hat . snare . hat . | kick . snare snare kick . . . . . . . . . . .' },
  ],
};
/** Auld acquaintance, with the last note left off. */
const almost: Tune = {
  id: 'almost', step: 7, volume: 0.7,
  parts: [
    { ...lead, wave: 'triangle', volume: 0.8, notes: 'G4 . C5 - - C5 C5 . E5 . D5 - - C5 D5 . | E5 . C5 - - C5 E5 . G5 . A5 - - - . .' },
    { ...chords, notes: '. . C3M . C3M . . . . . G3M . G3M . . . | . . C3M . C3M . . . . . F3M . F3M . . .' },
    { ...bass, notes: 'C2 . . . G2 . . . G1 . . . D2 . . . | C2 . . . G2 . . . F1 . . . C2 . . .' },
    { ...drums, volume: 0.3, notes: times(2, 'kick . hat . snare . hat . kick . hat . snare . hat .') },
  ],
};

export const tunes: Tune[] = [afraid, lobby, outside, working, hymn, worry, cradle, roof, longWay, dread, rumble, nobody, golden, goldener, breakfast, aboard, elevenMinutes, correction, almost];
