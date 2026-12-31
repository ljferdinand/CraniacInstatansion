/** Mystical Loom-inspired score: chimes, glass drones, and a woven twilight motif. */
import type { Instrument, Tune } from '../../format/types.ts';
import { bell, chords, dread, drone, held, nobody, rumble } from '../tunes.ts';

const harp: Instrument = { wave: 'triangle', volume: 0.5, sustain: 0.25, decay: 0.35, release: 0.4, vibrato: 0.15, cutoff: 3200 };
const glass: Instrument = { wave: 'pulse', width: 0.25, volume: 0.28, sustain: 0.75, decay: 0.2, release: 0.4, vibrato: 0.3, cutoff: 1800 };

/** Title: an arpeggio in D Dorian, slow as rising dust in a shaft of moonlight. */
const chiaroscuro: Tune = {
  id: 'chiaroscuro', step: 8,
  parts: [
    { ...bell, volume: 0.55, notes: 'D5 . A4 . F4 . A4 . | E5 . C5 . G4 . C5 . | F5 . D5 . A4 . D5 . | G5 . E5 . B4 . A4 .' },
    { ...harp, notes: 'D4 - - - F4 - - - | C4 - - - E4 - - - | Bb3 - - - D4 - - - | A3 - - - - - - -' },
    { ...drone, volume: 0.32, notes: `${held('D2', 8)} | ${held('C2', 8)} | ${held('Bb1', 8)} | ${held('A1', 8)}` },
  ],
};

/** The cloister: silver air, distant bells, open sky. */
const cloister: Tune = {
  id: 'cloisterAir', step: 11, volume: 0.7,
  parts: [
    { ...bell, volume: 0.4, notes: '. . . . D5 . . . | . . A4 . . . . . | . . . . E5 . . . | . . C5 . A4 . . .' },
    { ...drone, wave: 'triangle', volume: 0.35, cutoff: 650, notes: `${held('D2', 8)} | ${held('F2', 8)} | ${held('C2', 8)} | ${held('A1', 8)}` },
  ],
};

/** The nave: hushed vault chords and steady candlelight. */
const nave: Tune = {
  id: 'naveAir', step: 10, volume: 0.72,
  parts: [
    { ...glass, notes: 'D4m - - - - - - - | C4M - - - - - - - | Bb3M - - - - - - - | A3m - - - - - - -' },
    { ...harp, volume: 0.38, notes: 'D4 . F4 . A4 . F4 . | E4 . G4 . C5 . G4 . | D4 . F4 . Bb4 . F4 . | E4 . A4 . C5 . A4 .' },
    { ...drone, volume: 0.25, notes: `${held('D2', 8)} | ${held('C2', 8)} | ${held('Bb1', 8)} | ${held('A1', 8)}` },
  ],
};

/** The glass garden: water drops over warm twilight moss. */
const garden: Tune = {
  id: 'gardenAir', step: 9, volume: 0.68,
  parts: [
    { ...bell, volume: 0.45, notes: 'A5 . . E5 . . C5 . | . . G5 . . D5 . . | F5 . . C5 . . A4 . | . . E5 . . . . .' },
    { ...chords, volume: 0.16, notes: 'F3M - - - . . . . | G3M - - - . . . . | A3m - - - . . . . | E3m - - - . . . .' },
  ],
};

/** The belfry: wind-harp harmonies high above the silver sea. */
const belfry: Tune = {
  id: 'belfryAir', step: 10, volume: 0.7,
  parts: [
    { ...harp, volume: 0.52, notes: 'D5 . F5 . A5 . G5 . | E5 . C5 . G4 . C5 . | D5 . Bb4 . F4 . Bb4 . | A4 - - - . . . .' },
    { ...bell, volume: 0.35, notes: 'A5 - - - . . . . | . . . . G5 - - - | F5 - - - . . . . | E5 - - - . . . .' },
    { ...drone, wave: 'triangle', volume: 0.24, cutoff: 800, notes: `${held('D3', 8)} | ${held('C3', 8)} | ${held('Bb2', 8)} | ${held('A2', 8)}` },
  ],
};

/** The scriptorium: quiet loom shuttles and ink on parchment. */
const scriptorium: Tune = {
  id: 'scriptoriumAir', step: 8, volume: 0.66,
  parts: [
    { ...harp, volume: 0.45, notes: 'D4 . E4 . F4 . A4 . | G4 . F4 . E4 . D4 . | C4 . D4 . E4 . G4 . | F4 . E4 . D4 . . .' },
    { ...glass, volume: 0.18, notes: 'D4m - - - A3m - - - | Bb3M - - - G3m - - - | C4M - - - G3m - - - | A3m - - - D4m - - -' },
  ],
};

/** The sanctum: deep resonant bowl waiting for a true note. */
const sanctum: Tune = {
  id: 'sanctumAir', step: 12, volume: 0.8,
  parts: [
    { ...drone, notes: `${held('D1', 8)} | ${held('D1', 8)} | ${held('F1', 8)} | ${held('E1', 8)}` },
    { ...bell, volume: 0.38, notes: 'D4 - - - . . . . | . . . . A4 - - - | C5 - - - . . . . | . . . . E4 - - -' },
  ],
};

/** Dawn restored: the opening motif lifted into luminous D Major. */
const dawn: Tune = {
  id: 'dawn', step: 7,
  parts: [
    { ...bell, volume: 0.58, notes: 'D5 . A4 . F#4 . A4 . | E5 . C#5 . A4 . C#5 . | F#5 . D5 . B4 . D5 . | A5 - F#5 - D5 - - -' },
    { ...harp, volume: 0.5, notes: 'D4 - - - F#4 - - - | A4 - - - E4 - - - | B3 - - - D4 - - - | A3 - - - D4 - - -' },
    { ...glass, volume: 0.25, notes: 'D4M - - - - - - - | A3M - - - - - - - | B3m - - - - - - - | D4M - - - - - - -' },
    { ...drone, wave: 'triangle', volume: 0.28, cutoff: 1200, notes: `${held('D2', 8)} | ${held('A1', 8)} | ${held('B1', 8)} | ${held('D2', 8)}` },
  ],
};

// ---- Tension and bad endings ----

const warn = (id: string, step: number, volume: number): Tune => ({
  id, step, volume,
  parts: [
    { ...bell, width: 0.2, volume: 0.42, cutoff: 1200, notes: 'A2 . Eb3 . A2 . Eb3 . | Bb2 . E3 . Bb2 . E3 .' },
    { ...drone, volume: 0.48, notes: `${held('A1', 8)} | ${held('Bb1', 8)}` },
  ],
});
const chimeWarn = warn('chimeWarn', 12, 0.65);
const ashRoar = warn('ashRoar', 6, 0.9);

const mirrorSong: Tune = {
  id: 'mirrorSong', step: 11, volume: 0.62,
  parts: [
    { ...bell, volume: 0.4, notes: 'D5 . C#5 . D5 . . . | Eb5 . D5 . C5 . . .' },
    { ...glass, volume: 0.22, cutoff: 950, notes: 'D4m - - - - - - - | Eb4d - - - - - - -' },
  ],
};

const toll: Tune = {
  id: 'toll', step: 14, volume: 0.85,
  parts: [
    { ...bell, volume: 0.75, sustain: 0.4, decay: 0.4, notes: 'D2 - - - . . . . | . . . . . . . . | A1 - - - . . . . | . . . . . . . .' },
    { ...drone, volume: 0.42, notes: `${held('D1', 8)} | ${held('D1', 8)} | ${held('A1', 8)} | ${held('A1', 8)}` },
  ],
};

export const tunes: Tune[] = [chiaroscuro, cloister, nave, garden, belfry, scriptorium, sanctum, dawn, dread, chimeWarn, ashRoar, rumble, nobody, mirrorSong, toll];
