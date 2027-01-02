/** Plays the game's own tunes, note for note, with a band instead of a sound chip. */
import type { Tune } from '../../../format/types.ts';
import { type Note, readNotes } from '../../../core/synth.ts';
import { chance } from './chance.ts';
import * as I from './instruments.ts';

interface Player {
  /** Which of the tune's parts it plays. Parts can be shared, and one can be left out. */
  part: number;
  play?: I.Instrument;
  kit?: I.Kit;
  loud: number;
  /** From the left, -1, to the right. */
  pan?: number;
  /** Octaves up. */
  up?: number;
  /** How much of it goes down the spring, or into the hall. */
  wet?: number;
  /** Seconds between the strings of a chord. */
  strum?: number;
  /** Slides from note to note. */
  slides?: boolean;
  /** Shakes its volume, as guitar amplifiers did. */
  tremolo?: number;
}
type Through = 'air' | 'wall' | 'radio' | 'dashboard' | 'far' | 'under';
interface Arrangement {
  players: Player[];
  through?: Through;
  /** Makes every tune as loud as it should be. Measured, not guessed. */
  level: number;
  /** A spring in the back of an amplifier, or a hall. */
  echo: 'spring' | 'hall';
}

const surfers: Player[] = [
  { part: 0, play: I.surf, loud: 0.62, pan: -0.12, wet: 0.5, tremolo: 0.35 },
  { part: 1, play: I.rhythm, loud: 0.3, pan: 0.4, wet: 0.4, strum: 0.014 },
  { part: 2, play: I.electric, loud: 0.5 },
  { part: 3, kit: I.garage, loud: 0.55, wet: 0.12 },
];
const lounge: Player[] = [
  { part: 0, play: I.vibes, loud: 0.62, pan: 0.15, wet: 0.25 },
  { part: 1, play: I.organ, loud: 0.13, pan: -0.35, wet: 0.2 },
  { part: 2, play: I.upright, loud: 0.62, pan: 0.05 },
  { part: 3, kit: I.lounge, loud: 0.6, pan: 0.1, wet: 0.15 },
];
const cursed: Player[] = [
  { part: 0, play: I.theremin, loud: 0.4, pan: 0.1, wet: 0.5, slides: true },
  { part: 0, play: I.cellos, loud: 0.16, pan: -0.45, up: -1, wet: 0.5 },
  { part: 1, play: I.organ, loud: 0.16, pan: 0.4, wet: 0.35 },
  { part: 1, play: I.rhythm, loud: 0.2, pan: -0.4, wet: 0.5, strum: 0.012 },
  { part: 2, play: I.electric, loud: 0.5 },
  { part: 3, kit: I.garage, loud: 0.6, wet: 0.14 },
];

/** Everybody the house on Dredge Hill ever gave a music lesson to. */
const ballroom: Player[] = [
  { part: 0, play: I.pipes, loud: 0.4, pan: -0.1, wet: 0.45 },
  { part: 0, play: I.violins, loud: 0.16, pan: 0.4, wet: 0.5 },
  { part: 1, play: I.harpsichord, loud: 0.34, pan: 0.3, wet: 0.3, strum: 0.02 },
  { part: 2, play: I.cellos, loud: 0.42, pan: -0.3, wet: 0.35 },
  { part: 2, play: I.upright, loud: 0.4, wet: 0.15 },
  { part: 3, kit: I.lounge, loud: 0.5, pan: 0.1, wet: 0.3 },
];
const pipework = (level: number): Arrangement => ({ level, echo: 'hall', players: [
  { part: 0, kit: I.cellar, loud: 0.9, wet: 0.5 },
  { part: 1, play: I.bell, loud: 0.3, pan: 0.35, wet: 0.5 },
  { part: 2, play: I.cellos, loud: 0.4, pan: -0.2, wet: 0.6 },
  { part: 2, play: I.ground, loud: 0.4, wet: 0.2 },
] });

/** Three people on a pier who used to be five. */
const shanty: Player[] = [
  { part: 0, play: I.squeezebox, loud: 0.5, pan: -0.15, wet: 0.3 },
  { part: 0, play: I.violins, loud: 0.13, pan: 0.45, wet: 0.45 },
  { part: 1, play: I.squeezebox, loud: 0.13, pan: 0.2, wet: 0.25 },
  { part: 1, play: I.lute, loud: 0.3, pan: 0.5, wet: 0.25, strum: 0.018 },
  { part: 2, play: I.upright, loud: 0.62, wet: 0.14 },
  { part: 3, kit: I.deckhands, loud: 0.6, pan: -0.1, wet: 0.2 },
];
/** A street where every shop has the same record on. */
const mainStreet: Player[] = [
  { part: 0, play: I.vibes, loud: 0.5, pan: 0.15, wet: 0.25 },
  { part: 0, play: I.calliope, loud: 0.1, pan: -0.35, wet: 0.35 },
  { part: 1, play: I.squeezebox, loud: 0.13, pan: -0.3, wet: 0.25 },
  { part: 1, play: I.lute, loud: 0.26, pan: 0.4, wet: 0.2, strum: 0.014 },
  { part: 2, play: I.upright, loud: 0.6, wet: 0.14 },
];
const drain = (level: number): Arrangement => ({ level, echo: 'hall', players: [
  { part: 0, play: I.gurgles, loud: 0.7, pan: 0.1, wet: 0.5 },
  { part: 0, play: I.tuba, loud: 0.2, pan: -0.3, wet: 0.5 },
  { part: 1, play: I.cellos, loud: 0.2, up: 1, pan: -0.2, wet: 0.5 },
  { part: 1, play: I.ground, loud: 0.5, wet: 0.2 },
  { part: 2, kit: I.abyss, loud: 0.8, wet: 0.4 },
] });

export const arrangements: Record<string, Arrangement> = {
  dredge: { level: 0.56, echo: 'hall', players: ballroom },
  hill: { level: 0.57, echo: 'hall', players: [
    { part: 0, kit: I.claws, loud: 0.16, pan: 0.5, wet: 0.5 },
    { part: 1, play: I.musicBox, loud: 0.4, pan: -0.25, wet: 0.9 },
    { part: 1, play: I.theremin, loud: 0.12, pan: 0.3, wet: 0.9, slides: true },
    { part: 2, play: I.shivers, loud: 0.5, wet: 0.5 },
    { part: 2, play: I.choir, loud: 0.16, up: 1, pan: 0.2, wet: 0.8 },
  ] },
  parlor: { level: 1.26, echo: 'hall', players: [
    { part: 0, play: I.harpsichord, loud: 0.5, pan: -0.25, wet: 0.35 },
    { part: 0, play: I.pizzicato, loud: 0.3, pan: 0.35, wet: 0.35 },
    { part: 1, play: I.upright, loud: 0.6, wet: 0.15 },
    { part: 1, play: I.reed, loud: 0.1, up: 1, pan: 0.2, wet: 0.5 },
    { part: 2, kit: I.clock, loud: 0.6, pan: 0.45, wet: 0.3 },
  ] },
  pantry: { level: 0.73, echo: 'hall', players: [
    { part: 0, play: I.toyPiano, loud: 0.5, pan: -0.15, wet: 0.2 },
    { part: 0, play: I.calliope, loud: 0.12, pan: 0.3, wet: 0.3 },
    { part: 1, play: I.harpsichord, loud: 0.2, pan: 0.4, wet: 0.2, strum: 0.015 },
    { part: 2, play: I.tuba, loud: 0.36, pan: -0.2, wet: 0.15 },
    { part: 3, kit: I.pots, loud: 0.5, pan: 0.15, wet: 0.2 },
  ] },
  upstairs: { level: 0.78, echo: 'hall', players: [
    { part: 0, play: I.musicBox, loud: 0.5, pan: 0.15, wet: 0.4 },
    { part: 0, play: I.choir, loud: 0.1, up: -1, pan: -0.3, wet: 0.8 },
    { part: 1, play: I.cellos, loud: 0.26, pan: -0.2, wet: 0.5 },
  ] },
  below: { level: 0.65, echo: 'hall', players: [
    { part: 0, play: I.ground, loud: 0.5, wet: 0.2 },
    { part: 0, play: I.shivers, loud: 0.5, up: 1, pan: 0.2, wet: 0.5 },
    { part: 1, play: I.pipes, loud: 0.34, pan: -0.3, wet: 0.6 },
    { part: 2, kit: I.cellar, loud: 0.8, pan: 0.2, wet: 0.6 },
  ] },
  goingHome: { level: 0.53, echo: 'hall', players: [
    ...ballroom.filter((p) => !p.kit),
    { part: 0, play: I.glockenspiel, loud: 0.12, pan: 0.45, wet: 0.4 },
    { part: 0, play: I.brass, loud: 0.2, pan: -0.4, up: -1, wet: 0.3 },
    { part: 3, kit: I.parade, loud: 0.5, wet: 0.2 },
  ] },
  supper: { level: 0.65, echo: 'hall', through: 'wall', players: [
    { part: 0, play: I.violins, loud: 0.5, wet: 0.5 },
    { part: 1, play: I.harpsichord, loud: 0.5, wet: 0.3, strum: 0.03 },
    { part: 2, play: I.cellos, loud: 0.5, wet: 0.3 },
  ] },
  knocking: pipework(0.53),
  pounding: pipework(0.43),
  ringing: { level: 0.77, echo: 'hall', through: 'far', players: [{ part: 0, play: I.glockenspiel, loud: 0.5, wet: 0.5 }, { part: 1, play: I.shivers, loud: 0.5, wet: 0.4 }] },
  sales: { level: 0.6, echo: 'spring', through: 'radio', players: [{ part: 0, play: I.toyPiano, loud: 0.5, wet: 0.3 }, { part: 1, play: I.organ, loud: 0.16, pan: 0.3, wet: 0.3 }] },
  booked: { level: 0.94, echo: 'spring', players: [
    { part: 0, play: I.electric, loud: 0.5, wet: 0.1 },
    { part: 1, play: I.brass, loud: 0.3, pan: -0.3, wet: 0.4, slides: true },
    { part: 1, play: I.reed, loud: 0.16, pan: 0.35, up: -1, wet: 0.3 },
    { part: 2, kit: I.typists, loud: 0.6, pan: 0.2, wet: 0.2 },
  ] },
  curse: { level: 0.51, echo: 'spring', players: cursed },
  night: { level: 0.58, echo: 'spring', players: surfers },
  muzak: { level: 0.5, echo: 'hall', players: lounge },
  throughWall: { level: 0.83, echo: 'hall', through: 'wall', players: lounge.slice(0, 3) },
  sneak: { level: 0.8, echo: 'hall', players: [
    { part: 0, play: I.pizzicato, loud: 0.8, pan: -0.3, wet: 0.35 },
    { part: 0, play: I.reed, loud: 0.12, pan: 0.35, up: -1, wet: 0.4 },
    { part: 1, play: I.upright, loud: 0.7, wet: 0.15 },
    { part: 2, kit: I.lounge, loud: 0.7, pan: 0.3, wet: 0.3 },
  ] },
  crypt: { level: 0.29, echo: 'hall', players: [
    { part: 0, play: I.violins, loud: 0.4, pan: -0.3, wet: 0.55 },
    { part: 0, play: I.reed, loud: 0.24, pan: 0.25, wet: 0.5 },
    { part: 1, play: I.lute, loud: 0.34, pan: 0.45, wet: 0.35 },
    { part: 2, play: I.cellos, loud: 0.5, pan: 0.05, wet: 0.35 },
    { part: 3, kit: I.hands, loud: 0.7, wet: 0.35 },
  ] },
  happyEnd: { level: 0.5, echo: 'spring', players: [
    ...cursed.filter((p) => p.play !== I.cellos),
    { part: 0, play: I.surf, loud: 0.34, pan: -0.3, wet: 0.45 },
    { part: 0, play: I.glockenspiel, loud: 0.12, pan: 0.45, wet: 0.4 },
  ] },
  dread: { level: 0.43, echo: 'hall', players: [
    { part: 0, play: I.shivers, loud: 0.7, wet: 0.4 },
    { part: 1, play: I.choir, loud: 0.4, pan: 0.25, wet: 0.7 },
    { part: 2, play: I.bell, loud: 0.22, pan: -0.4, wet: 0.7 },
    { part: 3, kit: I.heart, loud: 0.9 },
  ] },
  hum: { level: 1, echo: 'hall', players: [{ part: 0, play: I.mains, loud: 0.5, wet: 0.2 }, { part: 1, play: I.choir, loud: 0.15, pan: 0.3, wet: 0.6 }] },
  loudHum: { level: 0.38, echo: 'hall', players: [
    { part: 0, play: I.mains, loud: 0.5, pan: -0.3, wet: 0.2 },
    { part: 1, play: I.mains, loud: 0.36, pan: 0.35, wet: 0.2 },
    { part: 2, play: I.choir, loud: 0.4, wet: 0.7 },
    { part: 3, play: I.shivers, loud: 0.6, wet: 0.2 },
  ] },
  rumble: { level: 0.59, echo: 'hall', players: [{ part: 0, play: I.ground, loud: 0.9, wet: 0.3 }, { part: 1, play: I.choir, loud: 0.3, up: 2, wet: 0.9 }] },
  kitchenRadio: { level: 0.47, echo: 'spring', through: 'radio', players: lounge.slice(0, 2) },
  carRadio: { level: 0.44, echo: 'spring', through: 'dashboard', players: cursed.filter((p) => p.part < 3 && p.play !== I.cellos) },
  lateRadio: { level: 0.76, echo: 'spring', through: 'far', players: surfers.slice(0, 3) },
  showtime: { level: 0.72, echo: 'hall', players: [
    { part: 0, play: I.calliope, loud: 0.42, pan: -0.15, wet: 0.3 },
    { part: 0, play: I.toyPiano, loud: 0.3, pan: 0.35, up: 1, wet: 0.2 },
    { part: 1, play: I.tuba, loud: 0.42, wet: 0.2 },
    { part: 2, kit: I.toys, loud: 0.6, wet: 0.25 },
  ] },
  nobody: { level: 0.93, echo: 'hall', players: [{ part: 0, play: I.musicBox, loud: 0.5, pan: 0.1, wet: 0.35 }, { part: 1, play: I.choir, loud: 0.3, wet: 0.7 }] },
  crackle: { level: 1.4, echo: 'spring', players: [
    { part: 0, kit: I.loose, loud: 0.9, pan: 0.1, wet: 0.2 },
    { part: 1, play: I.surf, loud: 0.2, pan: -0.5, wet: 1.2, tremolo: 0.8 },
    { part: 2, play: I.mains, loud: 0.3 },
  ] },
  scurry: { level: 0.74, echo: 'hall', players: [
    { part: 0, kit: I.claws, loud: 0.8, wet: 0.2 },
    { part: 1, play: I.shivers, loud: 0.7, wet: 0.3 },
    { part: 2, play: I.pizzicato, loud: 0.6, pan: -0.4, wet: 0.5 },
  ] },
  storming: { level: 0.27, echo: 'hall', players: [
    { part: 0, play: I.tuba, loud: 0.62, wet: 0.15 },
    { part: 0, play: I.electric, loud: 0.3, wet: 0 },
    { part: 1, play: I.brass, loud: 0.4, pan: 0.3, wet: 0.25 },
    { part: 2, kit: I.parade, loud: 0.8, wet: 0.2 },
  ] },
  // ---- Slack Harbor ----
  lowtide: { level: 0.74, echo: 'hall', players: shanty },
  harbor: { level: 0.8, echo: 'hall', players: [
    { part: 0, play: I.bell, loud: 0.34, pan: 0.45, wet: 0.7 },
    { part: 1, play: I.squeezebox, loud: 0.26, pan: -0.5, wet: 1 },
    { part: 2, play: I.cellos, loud: 0.3, up: 1, pan: -0.15, wet: 0.5 },
    { part: 2, play: I.choir, loud: 0.14, up: 1, pan: 0.25, wet: 0.8 },
    { part: 3, kit: I.halyard, loud: 0.3, pan: 0.6, wet: 0.5 },
  ] },
  fine: { level: 0.6, echo: 'hall', players: [...mainStreet, { part: 3, kit: I.lounge, loud: 0.5, pan: 0.1, wet: 0.15 }] },
  pennies: { level: 0.61, echo: 'hall', players: [
    { part: 0, play: I.calliope, loud: 0.3, pan: -0.45, wet: 0.2 },
    { part: 0, play: I.toyPiano, loud: 0.34, pan: 0.45, wet: 0.2 },
    { part: 1, play: I.tuba, loud: 0.36, pan: -0.1, wet: 0.15 },
    { part: 2, kit: I.toys, loud: 0.5, pan: 0.2, wet: 0.2 },
  ] },
  lonely: { level: 0.9, echo: 'hall', players: [
    { part: 0, play: I.musicBox, loud: 0.4, pan: 0.2, wet: 0.7 },
    { part: 0, play: I.theremin, loud: 0.07, up: -1, pan: -0.4, wet: 1, slides: true },
    { part: 1, play: I.violins, loud: 0.2, pan: -0.2, wet: 0.7 },
    { part: 2, kit: I.halyard, loud: 0.2, pan: 0.6, wet: 0.7 },
  ] },
  seabed: { level: 1, echo: 'hall', players: [
    { part: 0, play: I.shivers, loud: 0.4, up: 1, pan: -0.2, wet: 0.5 },
    { part: 0, play: I.ground, loud: 0.3, wet: 0.2 },
    { part: 1, play: I.glockenspiel, loud: 0.2, up: -1, pan: 0.4, wet: 1 },
    { part: 2, play: I.choir, loud: 0.26, pan: 0.1, wet: 0.9 },
    { part: 2, play: I.squeezebox, loud: 0.1, pan: -0.5, wet: 1 },
  ] },
  homeward: { level: 0.61, echo: 'hall', players: [
    ...shanty.filter((p) => !p.kit),
    { part: 0, play: I.brass, loud: 0.18, pan: -0.45, up: -1, wet: 0.3 },
    { part: 0, play: I.glockenspiel, loud: 0.1, pan: 0.5, wet: 0.4 },
    { part: 3, kit: I.parade, loud: 0.45, wet: 0.2 },
    { part: 3, kit: I.deckhands, loud: 0.4, pan: -0.2, wet: 0.2 },
  ] },
  gurgle: drain(0.45),
  draining: drain(0.36),
  waking: { level: 0.52, echo: 'hall', players: [
    { part: 0, play: I.breath, loud: 0.9, wet: 0.4 },
    { part: 1, play: I.cellos, loud: 0.3, pan: -0.3, wet: 0.6 },
    { part: 1, play: I.choir, loud: 0.3, up: 2, pan: 0.3, wet: 0.9 },
    { part: 2, kit: I.abyss, loud: 1, wet: 0.5 },
  ] },
  drowned: { level: 1.14, echo: 'hall', through: 'under', players: [...shanty.filter((p) => p.part < 3 && p.play !== I.lute), { part: 1, play: I.choir, loud: 0.1, pan: 0.3, wet: 0.8 }] },
  stillFine: { level: 0.74, echo: 'hall', through: 'under', players: mainStreet },
  promoted: { level: 0.75, echo: 'hall', players: [
    { part: 0, play: I.brass, loud: 0.4, pan: 0.15, wet: 0.25 },
    { part: 0, play: I.reed, loud: 0.14, pan: -0.35, wet: 0.25 },
    { part: 1, play: I.tuba, loud: 0.45, wet: 0.15 },
    { part: 2, kit: I.parade, loud: 0.45, wet: 0.2 },
  ] },
};
/** The Abbey. Nobody there has lessons: each of them has one thing, and has had a long evening to get good at it. */
const vespers: Player[] = [
  { part: 0, play: I.tubes, loud: 0.34, pan: 0.25, wet: 0.5 },
  { part: 0, play: I.musicBox, loud: 0.14, pan: -0.35, wet: 0.5 },
  { part: 1, play: I.harp, loud: 0.6, pan: -0.15, wet: 0.35 },
  { part: 1, play: I.glasses, loud: 0.2, up: 1, pan: 0.4, wet: 0.7 },
  { part: 2, play: I.bourdon, loud: 0.34, wet: 0.3 },
  { part: 2, play: I.choir, loud: 0.26, up: 1, pan: -0.2, wet: 0.9 },
];
Object.assign(arrangements, {
  chiaroscuro: { level: 0.4, echo: 'hall', players: vespers },
  cloisterAir: { level: 0.64, echo: 'hall', players: [
    { part: 0, play: I.bell, loud: 0.3, pan: 0.4, wet: 0.8 },
    { part: 0, play: I.harp, loud: 0.34, up: -1, pan: -0.3, wet: 0.5 },
    { part: 1, play: I.cellos, loud: 0.26, pan: -0.1, wet: 0.6 },
    { part: 1, play: I.choir, loud: 0.2, up: 1, pan: 0.2, wet: 0.9 },
  ] },
  naveAir: { level: 0.58, echo: 'hall', players: [
    { part: 0, play: I.choir, loud: 0.09, wet: 0.9 },
    { part: 0, play: I.pipes, loud: 0.07, pan: 0.3, wet: 0.7 },
    { part: 1, play: I.harp, loud: 0.5, pan: -0.25, wet: 0.45 },
    { part: 2, play: I.bourdon, loud: 0.26, wet: 0.4 },
  ] },
  gardenAir: { level: 0.78, echo: 'hall', players: [
    { part: 0, play: I.glockenspiel, loud: 0.2, up: -1, pan: 0.35, wet: 0.6 },
    { part: 0, play: I.harp, loud: 0.3, up: -1, pan: -0.35, wet: 0.5 },
    { part: 1, play: I.glasses, loud: 0.2, pan: -0.1, wet: 0.7, strum: 0.16 },
    { part: 1, play: I.cellos, loud: 0.12, pan: 0.2, wet: 0.5 },
  ] },
  belfryAir: { level: 0.71, echo: 'hall', players: [
    { part: 0, play: I.harp, loud: 0.5, pan: 0.3, wet: 0.5 },
    { part: 0, play: I.windHarp, loud: 0.2, pan: 0.45, wet: 0.8 },
    { part: 1, play: I.tubes, loud: 0.26, pan: -0.4, wet: 0.6 },
    { part: 2, play: I.windHarp, loud: 0.5, pan: -0.1, wet: 0.7 },
    { part: 2, play: I.cellos, loud: 0.16, pan: 0.1, wet: 0.5 },
  ] },
  /** The loom keeps it company, on two strings at a time. */
  scriptoriumAir: { level: 0.93, echo: 'hall', players: [
    { part: 0, play: I.lute, loud: 0.5, pan: -0.2, wet: 0.2 },
    { part: 0, play: I.pizzicato, loud: 0.26, up: -1, pan: 0.3, wet: 0.25 },
    { part: 1, play: I.violins, loud: 0.1, pan: 0.15, wet: 0.5 },
    { part: 1, play: I.glasses, loud: 0.12, pan: -0.4, wet: 0.6, strum: 0.2 },
  ] },
  sanctumAir: { level: 0.48, echo: 'hall', players: [
    { part: 0, play: I.bourdon, loud: 0.4, up: 1, wet: 0.4 },
    { part: 0, play: I.choir, loud: 0.18, up: 2, pan: -0.25, wet: 1 },
    { part: 1, play: I.glasses, loud: 0.36, pan: 0.3, wet: 1 },
    { part: 1, play: I.tubes, loud: 0.16, pan: -0.35, wet: 0.9 },
  ] },
  /** Everybody, for once. */
  dawn: { level: 0.46, echo: 'hall', players: [
    { part: 0, play: I.tubes, loud: 0.34, pan: 0.3, wet: 0.45 },
    { part: 0, play: I.violins, loud: 0.16, pan: -0.35, wet: 0.5 },
    { part: 0, play: I.glockenspiel, loud: 0.08, pan: 0.5, wet: 0.5 },
    { part: 1, play: I.harp, loud: 0.6, pan: -0.15, wet: 0.35 },
    { part: 2, play: I.choir, loud: 0.11, wet: 0.8 },
    { part: 2, play: I.harp, loud: 0.3, up: 1, pan: 0.15, wet: 0.4, strum: 0.09 },
    { part: 3, play: I.cellos, loud: 0.34, pan: 0.1, wet: 0.4 },
    { part: 3, play: I.pipes, loud: 0.12, wet: 0.5 },
  ] },
  chimeWarn: { level: 0.88, echo: 'hall', players: [
    { part: 0, play: I.tubes, loud: 0.4, pan: 0.2, wet: 0.5 },
    { part: 0, play: I.pizzicato, loud: 0.3, pan: -0.3, wet: 0.3 },
    { part: 1, play: I.shivers, loud: 0.4, up: 1, wet: 0.4 },
  ] },
  /** Faster, and the fire has joined in. */
  ashRoar: { level: 0.67, echo: 'hall', players: [
    { part: 0, play: I.tenor, loud: 0.22, pan: 0.15, wet: 0.5 },
    { part: 0, play: I.brass, loud: 0.2, pan: -0.3, wet: 0.4 },
    { part: 1, play: I.shivers, loud: 0.5, up: 1, pan: 0.2, wet: 0.4 },
    { part: 1, play: I.ground, loud: 0.5, wet: 0.2 },
    { part: 1, play: I.choir, loud: 0.3, up: 2, pan: -0.1, wet: 0.8 },
  ] },
  mirrorSong: { level: 0.62, echo: 'hall', players: [
    { part: 0, play: I.glasses, loud: 0.4, pan: 0.2, wet: 0.8 },
    { part: 0, play: I.musicBox, loud: 0.16, pan: -0.3, wet: 0.7 },
    { part: 1, play: I.choir, loud: 0.1, pan: -0.1, wet: 1 },
  ] },
  toll: { level: 0.54, echo: 'hall', players: [
    { part: 0, play: I.tenor, loud: 0.7, up: 1, wet: 0.5 },
    { part: 1, play: I.cellos, loud: 0.26, up: 1, pan: -0.2, wet: 0.5 },
    { part: 1, play: I.choir, loud: 0.24, up: 2, pan: 0.2, wet: 1 },
  ] },
} satisfies Record<string, Arrangement>);
/** For a tune nobody has arranged yet. */
function unrehearsed(tune: Tune): Arrangement {
  return { level: 1, echo: 'hall', players: tune.parts.map((p, part) => (/kick|snare|hat|dum|tek/.test(p.notes) ? { part, kit: I.garage, loud: 0.5 } : { part, play: (p.attack ?? 0) > 0.3 ? I.shivers : part ? I.organ : I.vibes, loud: 0.3, wet: 0.3 })) };
}

const hertz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);

interface Cue {
  at: number;
  key: string;
  player: Player;
  loud: number;
  make(): Float32Array;
}

/** One tune, being played. */
export class Performance {
  readonly id: string;
  private readonly context: BaseAudioContext;
  private readonly out: GainNode;
  private readonly strips = new Map<Player, AudioNode>();
  private readonly cues: Cue[] = [];
  private readonly length: number;
  /** When this round began, and the next cue to be played. */
  private began: number;
  private next = 0;
  private readonly notes: Map<string, AudioBuffer>;
  private readonly extras: AudioScheduledSourceNode[] = [];

  constructor(context: BaseAudioContext, tune: Tune, to: AudioNode, notes: Map<string, AudioBuffer>, echoes: Record<Arrangement['echo'], AudioBuffer>, at: number) {
    this.id = tune.id;
    this.context = context;
    this.notes = notes;
    this.began = at;
    const step = tune.step / 60;
    const { players, through = 'air', level, echo } = arrangements[tune.id] ?? unrehearsed(tune);
    const out = (this.out = context.createGain());
    out.gain.setValueAtTime(level * (tune.volume ?? 1), at);
    out.connect(to);
    const desk = this.through(through, out);
    const wet = context.createConvolver();
    wet.buffer = echoes[echo];
    wet.connect(desk);
    const roll = chance(tune.id.length * 31 + tune.step);
    let steps = 1;
    players.forEach((player, who) => {
      const part = tune.parts[player.part];
      if (!part) return;
      const pan = context.createStereoPanner();
      pan.pan.value = player.pan ?? 0;
      pan.connect(desk);
      if (player.wet) {
        const send = context.createGain();
        send.gain.value = player.wet;
        pan.connect(send).connect(wet);
      }
      let strip: AudioNode = pan;
      if (player.tremolo) {
        const [shaken, wave, depth] = [context.createGain(), context.createOscillator(), context.createGain()];
        shaken.gain.value = 1 - player.tremolo / 2;
        depth.gain.value = player.tremolo / 2;
        wave.frequency.value = 5.1;
        wave.connect(depth).connect(shaken.gain);
        wave.start();
        this.extras.push(wave);
        shaken.connect(pan);
        strip = shaken;
      }
      this.strips.set(player, strip);
      const line = readNotes(part.notes);
      steps = Math.max(steps, line.steps);
      let before: number | undefined;
      line.notes.forEach((note: Note, k) => {
        // Nobody is exactly on time, or hits a thing the same way twice.
        const late = who === 0 || 'drum' in note ? roll() * 0.006 : roll() * 0.012;
        const loud = player.loud * (0.88 + roll() * 0.2) * (note.start % 16 === 0 ? 1.08 : note.start % 4 ? 0.93 : 1);
        const at = note.start * step + late;
        if ('drum' in note) {
          const seed = 1 + (k % 3);
          const drum = player.kit?.[note.drum];
          if (drum) this.cues.push({ at, loud, player, key: `${this.id} ${who} ${note.drum} ${seed}`, make: () => drum(context.sampleRate, seed) });
          return;
        }
        const seconds = note.steps * step * 0.97;
        const { play } = player;
        if (!play) return;
        note.chord.forEach((above, i) => {
          const hz = hertz(note.pitch + above + 12 * (player.up ?? 0));
          const from = player.slides ? before : undefined;
          const seed = 1 + (k % 2);
          this.cues.push({ at: at + i * (player.strum ?? 0), loud, player, key: `${this.id} ${who} ${hz.toFixed(1)} ${note.steps} ${from?.toFixed(1) ?? ''} ${seed}`, make: () => play({ hz, seconds, rate: context.sampleRate, seed, from }) });
          if (!i) before = hz;
        });
      });
    });
    this.length = steps * step;
    this.cues.sort((a, b) => a.at - b.at);
  }

  /** What the music has to get through before anybody hears it. */
  private through(what: Through, out: AudioNode): AudioNode {
    if (what === 'air') return out;
    const { context } = this;
    const tone = (type: BiquadFilterType, hz: number, q = 0.7) => {
      const f = context.createBiquadFilter();
      [f.type, f.frequency.value, f.Q.value] = [type, hz, q];
      return f;
    };
    // One small speaker in the middle, so both sides become one.
    const input = context.createGain();
    input.channelCount = 1;
    input.channelCountMode = 'explicit';
    if (what === 'wall') {
      input.connect(tone('lowpass', 340)).connect(tone('lowpass', 520)).connect(tone('peaking', 120, 2)).connect(out);
      return input;
    }
    if (what === 'under') {
      // Everything above you goes missing first, and then the pitch starts to lean.
      const drift = context.createDelay(0.1);
      drift.delayTime.value = 0.03;
      const [lean, much] = [context.createOscillator(), context.createGain()];
      [lean.frequency.value, much.gain.value] = [0.31, 0.009];
      lean.connect(much).connect(drift.delayTime);
      lean.start();
      this.extras.push(lean);
      drift.connect(tone('lowpass', 620)).connect(tone('lowpass', 1100)).connect(tone('peaking', 240, 1.4)).connect(out);
      return drift;
    }
    const [low, high] = { radio: [480, 3000], dashboard: [240, 2600], far: [380, 1500] }[what];
    const hot = context.createWaveShaper();
    hot.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 2.6) * 0.6);
    // A tape or a belt that has been slipping for years.
    const wow = context.createDelay(0.1);
    wow.delayTime.value = 0.02;
    const [slip, much] = [context.createOscillator(), context.createGain()];
    slip.frequency.value = what === 'far' ? 0.55 : 0.8;
    much.gain.value = what === 'far' ? 0.006 : 0.0012;
    slip.connect(much).connect(wow.delayTime);
    slip.start();
    input.connect(tone('highpass', low)).connect(hot).connect(wow).connect(tone('lowpass', high, 1.2)).connect(tone('peaking', (low + high) / 2, 1)).connect(out);
    // And the air between stations.
    const hiss = context.createBufferSource();
    const roll = chance(77);
    const air = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const data = air.getChannelData(0);
    let pop = 0;
    for (let i = 0; i < data.length; i++) {
      if (roll() < 0.00006) pop = roll() * 2 - 1;
      data[i] = (roll() * 2 - 1) * 0.05 + (pop *= 0.7) * 0.8;
    }
    hiss.buffer = air;
    hiss.loop = true;
    const soft = context.createGain();
    soft.gain.value = 0.35;
    hiss.connect(tone('bandpass', 1900, 0.6)).connect(soft).connect(out);
    hiss.start();
    this.extras.push(slip, hiss);
    return input;
  }

  private sound(cue: Cue): AudioBuffer {
    let buffer = this.notes.get(cue.key);
    if (!buffer) {
      const samples = cue.make();
      buffer = this.context.createBuffer(1, samples.length, this.context.sampleRate);
      buffer.getChannelData(0).set(samples);
      this.notes.set(cue.key, buffer);
    }
    return buffer;
  }

  /** Hands over every note that starts before this moment. */
  play(until: number, now = this.context.currentTime): void {
    if (!this.cues.length) return;
    // After a long wait, such as a hidden page, carry on from here instead of catching up.
    if (now - this.began > this.length + 5) [this.began, this.next] = [now + 0.05, 0];
    while (this.began + this.cues[this.next].at < until) {
      const cue = this.cues[this.next];
      const at = this.began + cue.at;
      if (at > now - 0.05) {
        const [source, gain] = [this.context.createBufferSource(), this.context.createGain()];
        source.buffer = this.sound(cue);
        gain.gain.value = cue.loud;
        source.connect(gain).connect(this.strips.get(cue.player)!);
        source.start(Math.max(at, now));
      }
      if (++this.next === this.cues.length) [this.next, this.began] = [0, this.began + this.length];
    }
  }

  /** Works out a few notes ahead of time, for so many milliseconds. True once every note is ready. */
  rehearse(ms: number): boolean {
    const until = performance.now() + ms;
    for (let i = 0; i < this.cues.length; i++) {
      const cue = this.cues[(this.next + i) % this.cues.length];
      if (this.notes.has(cue.key)) continue;
      this.sound(cue);
      if (performance.now() > until) return false;
    }
    return true;
  }

  stop(now: number, over = 0.35): void {
    this.out.gain.setTargetAtTime(0, now, over / 3);
    for (const e of this.extras) e.stop(now + over * 3);
    setTimeout(() => this.out.disconnect(), over * 4000);
  }

  get seconds(): number {
    return this.length;
  }
}

/** What a place, a hall or a spring does to one clap. */
export function echo(context: BaseAudioContext, seconds: number, { dark = 0.3, before = 0.01, slaps = [] as [number, number][], spring = false, loud = 1 } = {}): AudioBuffer {
  const { sampleRate: rate } = context;
  const buffer = context.createBuffer(2, Math.ceil((seconds * 1.3 + before + 0.4) * rate), rate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    const roll = chance(91 + side * 17);
    let low = 0;
    const start = Math.floor(before * rate);
    for (let i = start; i < data.length; i++) {
      const t = (i - start) / rate;
      // High notes die first.
      const c = Math.max(0.03, 1 - dark - (t / seconds) * 0.55);
      low += (roll() * 2 - 1 - low) * c;
      data[i] = low * 10 ** ((-3 * t) / seconds) * Math.min(1, t / 0.004);
    }
    if (spring) {
      // A spring drips: each trip along it, the high notes arrive later than the low.
      for (let trip = 1; trip < 9; trip++) {
        const at = trip * (0.037 + side * 0.0021) * rate;
        for (let i = 0; i < rate * 0.05 && at + i < data.length; i++) {
          const u = i / (rate * 0.05);
          data[Math.floor(at + i)] += Math.sin(2 * Math.PI * (500 * u + 1400 * u * u) * 0.05) * 0.8 * 0.72 ** trip * Math.sin(Math.PI * u);
        }
      }
    }
    for (const [at, much] of slaps) {
      const k = Math.floor((at + side * 0.004) * rate);
      for (let i = 0; i < rate * 0.012 && k + i < data.length; i++) data[k + i] += (roll() * 2 - 1) * much * Math.exp((-i / rate) * 300);
    }
    let sum = 0;
    for (const x of data) sum += x * x;
    const even = loud / Math.sqrt(sum);
    for (let i = 0; i < data.length; i++) data[i] *= even;
  }
  return buffer;
}
