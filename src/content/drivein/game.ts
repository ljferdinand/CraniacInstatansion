import { type Cast, fill } from '../../cast/cast.ts';
import type { Facing, Game, Image, Room, RoomObject, Spot } from '../../format/types.ts';
import * as behind from './rooms/behind.ts';
import * as booth from './rooms/booth.ts';
import * as gate from './rooms/gate.ts';
import * as lot from './rooms/lot.ts';
import * as playground from './rooms/playground.ts';
import * as restroom from './rooms/restroom.ts';
import * as snackbar from './rooms/snackbar.ts';
import * as title from './rooms/title.ts';
import * as tomb from './rooms/tomb.ts';
import { rules } from './rules.ts';
import { KIDS, narrator, says } from './script.ts';
import { clerk, crumb, dee, filmMummy, gus, mummy, pell, roxy, stallShoes } from './sprites.ts';
import { tunes } from './tunes.ts';
import { voices } from './voices.ts';

type Extra = Partial<Pick<RoomObject, 'traits' | 'images' | 'state' | 'within' | 'offstage' | 'scenery'>> & { stand?: Spot };

/** An object, with the kid standing in front of its middle unless told otherwise. Listed front to back. */
const thing = (id: string, name: string, [x, y, w, h]: [number, number, number, number], extra: Extra = {}): RoomObject =>
  ({ id, name, x, y, w, h, traits: [], stand: spot(x + w / 2, 110, 'N'), ...extra });
const spot = (x: number, y: number, face: Facing): Spot => ({ x, y, face });
/** Something only ever seen in a kid's pockets. */
const pocket = (id: string, name: string, x: number): RoomObject => thing(id, name, [x, 0, 8, 8], { traits: ['item'], offstage: true });
/** Something lying around, or inside something else, until a kid takes it. */
const loose = (id: string, name: string, box: [number, number, number, number], picture: Image, object: string): RoomObject =>
  thing(id, name, box, { traits: ['item'], images: [picture], state: 1, within: { object, state: 1 } });
const floor = (width: number) => ({ x1: 24, y1: 108, x2: width - 24, y2: 130 });

const rooms: Room[] = [
  {
    id: 'lot', name: 'The lot', tune: 'night', image: lot.image, walk: floor(960),
    objects: [
      loose('pickles', 'jar of pickles', [568, 64, 16, 24], lot.parts.pickles, 'trunk'),
      loose('fuse', 'glass fuse', [456, 72, 16, 16], lot.parts.fuse, 'hood'),
      thing('horn', 'horn', [472, 72, 16, 16], { traits: ['car'], images: [lot.parts.horn], state: 1, within: { object: 'frontDoor', state: 1 } }),
      thing('tire', 'front tire', [448, 88, 24, 24], { traits: ['car'] }),
      thing('rearTire', 'back tire', [552, 88, 24, 24], { traits: ['car'] }),
      thing('windshield', 'windshield', [464, 56, 16, 16], { traits: ['car'] }),
      thing('hood', 'hood', [440, 56, 32, 40], { traits: ['car'], images: [lot.parts.hoodOpen] }),
      thing('frontDoor', 'car door', [472, 64, 40, 40], { traits: ['car'], images: [lot.parts.doorOpen] }),
      thing('backDoor', 'back seat', [512, 64, 40, 40], { traits: ['car'] }),
      thing('trunk', 'trunk', [552, 56, 40, 40], { traits: ['car'], images: [lot.parts.trunkOpen] }),
      thing('roofRack', 'roof rack', [472, 56, 80, 8], { traits: ['car'] }),
      thing('gateRoad', 'way to the gate', [0, 56, 32, 48], { traits: ['lotExit', 'way'], stand: spot(24, 114, 'W') }),
      thing('ladder', 'ladder', [32, 16, 16, 80], { traits: ['lotExit', 'way'] }),
      thing('snackDoor', 'snack bar', [104, 40, 32, 56], { traits: ['lotExit', 'way'], stand: spot(120, 108, 'N') }),
      thing('restroomDoor', 'restroom', [168, 32, 56, 64], { traits: ['lotExit', 'lockable', 'way'], stand: spot(192, 108, 'N') }),
      thing('convertible', 'convertible', [256, 64, 120, 48]),
      thing('deadSpeaker', 'dead speaker', [384, 56, 16, 16], { images: [lot.parts.coneIn] }),
      thing('speaker', 'speaker', [416, 56, 16, 48]),
      thing('screen', 'movie screen', [672, 8, 160, 72], { traits: ['lotExit'], stand: spot(752, 108, 'N'), images: [lot.parts.film, lot.parts.sulking, lot.parts.theEnd] }),
      thing('swingsPath', 'playground path', [904, 56, 56, 48], { traits: ['lotExit', 'way'], stand: spot(930, 114, 'E') }),
      pocket('token', 'restroom token', 320),
    ],
  },
  {
    id: 'gate', name: 'The front gate', tune: 'night', image: gate.image, walk: floor(480),
    objects: [
      thing('coinReturn', 'coin return', [96, 72, 16, 8]),
      thing('phone', 'pay phone', [80, 40, 48, 64]),
      thing('marquee', 'marquee', [136, 0, 152, 64]),
      loose('reel', 'reel three', [360, 40, 24, 24], gate.parts.reel, 'ticketWindow'),
      thing('ticketWindow', 'ticket window', [320, 40, 88, 32], { images: [gate.parts.empty] }),
      thing('honkSign', 'sign', [424, 56, 48, 24]),
      thing('lotRoad', 'way to the lot', [432, 32, 48, 72], { traits: ['way'], stand: spot(456, 114, 'E') }),
      thing('ticketBooth', 'ticket booth', [304, 16, 120, 88]),
      thing('road', 'road home', [0, 88, 56, 48], { traits: ['way'], stand: spot(32, 114, 'W') }),
      pocket('quarter', 'quarter', 104),
    ],
  },
  {
    id: 'snackBar', name: 'The snack bar', tune: 'muzak', image: snackbar.image, walk: floor(320),
    objects: [
      thing('cups', 'paper cones', [120, 40, 24, 32]),
      thing('cabinet', 'supply cabinet', [248, 40, 64, 64], { images: [snackbar.parts.cabinetOpen] }),
      thing('lotDoor', 'way out', [8, 32, 40, 72], { traits: ['way'], stand: spot(32, 110, 'W') }),
      thing('poster', 'poster', [56, 24, 56, 40]),
      thing('menu', 'menu', [136, 8, 88, 24]),
      thing('popcorn', 'popcorn machine', [200, 32, 32, 40]),
      pocket('cup', 'paper cone', 128),
      pocket('jar', 'empty jar', 168),
    ],
  },
  {
    id: 'restroom', name: 'The restroom', tune: 'throughWall', image: restroom.image, walk: floor(320),
    objects: [
      thing('restroomOut', 'way out', [8, 32, 40, 72], { traits: ['way'], stand: spot(32, 110, 'W') }),
      thing('mirror', 'mirror', [64, 16, 40, 40]),
      thing('sink', 'sink', [56, 56, 56, 48]),
      thing('dryer', 'hand dryer', [120, 40, 32, 32]),
      thing('graffiti', 'graffiti', [176, 32, 56, 24]),
      thing('stall', 'occupied stall', [168, 16, 72, 88]),
      thing('otherStall', 'other stall', [240, 16, 72, 88]),
      pocket('paper', 'toilet paper', 208),
    ],
  },
  {
    id: 'booth', name: 'The projection booth', tune: 'sneak', image: booth.image, walk: floor(320),
    objects: [
      thing('lamp', 'lamp', [176, 48, 32, 16], { scenery: true, images: [booth.parts.lamp] }),
      thing('reelOn', 'film', [168, 8, 32, 40], { scenery: true, images: [booth.parts.reelOn] }),
      thing('beam', 'beam', [256, 48, 16, 16], { scenery: true, images: [booth.parts.beam] }),
      thing('hatch', 'ladder down', [8, 72, 48, 32], { traits: ['way'], stand: spot(32, 110, 'W') }),
      thing('shelf', 'shelf of reels', [64, 16, 96, 40]),
      thing('note', 'note', [72, 56, 32, 24]),
      thing('boothWindow', 'window', [264, 24, 48, 40]),
      thing('projector', 'projector', [168, 8, 96, 96]),
    ],
  },
  {
    id: 'playground', name: 'The playground', tune: 'night', image: playground.image, walk: floor(480),
    objects: [
      thing('fireflies', 'fireflies', [240, 40, 56, 40], { images: [playground.parts.fireflies], state: 1, within: { object: 'darkness', state: 1 } }),
      thing('floodlight', 'floodlight', [248, 8, 32, 16]),
      thing('darkness', 'darkness', [200, 0, 128, 104], { scenery: true, images: [playground.parts.dark] }),
      thing('lotPath', 'way to the lot', [0, 56, 40, 48], { traits: ['way'], stand: spot(24, 114, 'W') }),
      thing('swings', 'swings', [56, 32, 128, 72]),
      thing('backPath', 'back of the screen', [440, 16, 40, 88], { traits: ['way'], stand: spot(456, 114, 'E') }),
      thing('slide', 'slide', [360, 24, 88, 80]),
      pocket('glowJar', 'jar of fireflies', 264),
    ],
  },
  {
    id: 'behind', name: 'Behind the screen', tune: 'sneak', image: behind.image, walk: floor(320),
    objects: [
      thing('playSwitch', 'switch', [72, 48, 24, 24], { images: [behind.parts.switchOff], within: { object: 'breakers', state: 1 } }),
      thing('fuseSocket', 'fuse socket', [96, 48, 24, 24], { images: [behind.parts.fuseIn], within: { object: 'breakers', state: 1 } }),
      thing('breakers', 'breaker box', [72, 32, 56, 40], { images: [behind.parts.boxOpen] }),
      thing('playPath', 'way out', [0, 40, 32, 64], { traits: ['way'], stand: spot(24, 114, 'W') }),
      thing('hole', 'hole', [176, 16, 48, 64]),
      thing('crate', 'crate', [256, 72, 56, 32]),
    ],
  },
  {
    id: 'tomb', name: 'Reel three', tune: 'crypt', image: tomb.image, walk: floor(320),
    objects: [
      thing('hieroglyphs', 'hieroglyphs', [88, 8, 152, 40]),
      thing('torch', 'torch', [32, 24, 16, 40]),
      thing('sarcophagus', 'sarcophagus', [104, 56, 120, 48], { images: [tomb.parts.closed] }),
      thing('audience', 'audience', [280, 24, 40, 80], { stand: spot(288, 114, 'E') }),
    ],
  },
  { id: 'title', name: 'Title', tune: 'curse', image: title.image, walk: floor(320), objects: [] },
];

/** The night before anybody is cast. Lines name the kids as `{roxy}`, and so on; `fill` in src/cast/cast.ts puts in who they are. */
export const night: Game = {
  format: 1,
  id: 'drivein',
  title: 'Drive-In of the Damned',
  flags: [
    'speakerOn', 'sawBooth', 'restroomOpen', 'gotCup', 'gotRoll', 'gotQuarter', 'gotReel', 'caught', 'wrapped', 'settled',
    'lecturedRoxy', 'lecturedGus', 'lecturedDee',
  ],
  // Drawn in reading order, five to a row.
  verbs: [
    { id: 'open', name: 'Open', key: 'q' },
    { id: 'walk', name: 'Walk to', key: 'w' },
    { id: 'pickup', name: 'Pick up', key: 'e' },
    { id: 'use', name: 'Use', key: 'r', prep: 'with', promptOn: ['item'] },
    { id: 'turnon', name: 'Turn on', key: 't' },
    { id: 'close', name: 'Close', key: 'a' },
    { id: 'whatis', name: 'What is', key: 's', far: true },
    { id: 'unlock', name: 'Unlock', key: 'd', prep: 'with', promptOn: ['lockable'] },
    { id: 'give', name: 'Give', key: 'f', prep: 'to', promptOn: ['item'] },
    { id: 'turnoff', name: 'Turn off', key: 'g' },
    { id: 'read', name: 'Read', key: 'z' },
    { id: 'newkid', name: 'New kid', key: 'x' },
    { id: 'heckle', name: 'Heckle', key: 'c', far: true },
    { id: 'rewind', name: 'Rewind', key: 'v', prep: 'with', promptOn: ['unwound'] },
    { id: 'bribe', name: 'Bribe', key: 'b', prep: 'with', promptOn: ['person'] },
  ],
  actors: [
    { id: 'roxy', name: 'Roxy', color: 14, voice: voices.roxy, traits: ['person', 'kid'], kid: true, at: { room: 'lot', ...spot(612, 118, 'E') }, costume: roxy },
    { id: 'gus', name: 'Gus', color: 7, voice: voices.gus, traits: ['person', 'kid'], kid: true, at: { room: 'lot', ...spot(700, 116, 'W') }, costume: gus },
    { id: 'dee', name: 'Dee', color: 3, voice: voices.dee, traits: ['person', 'kid'], kid: true, at: { room: 'lot', ...spot(736, 122, 'W') }, costume: dee },
    { id: 'mummy', name: 'mummy', color: 15, voice: voices.mummy, traits: ['person', 'unwound'], at: { room: 'lot', ...spot(656, 112, 'S') }, stand: spot(624, 114, 'E'), costume: mummy },
    { id: 'pell', name: 'Mrs. Pell', color: 4, voice: voices.pell, traits: ['person'], at: { room: 'lot', ...spot(320, 82, 'S') }, stand: spot(320, 112, 'N'), costume: pell },
    { id: 'crumbOut', name: 'Mr. Crumb', color: 10, voice: voices.crumb, traits: ['person'], at: { room: 'lot', ...spot(440, 112, 'S') }, stand: spot(408, 114, 'E'), costume: crumb.full },
    { id: 'crumb', name: 'Mr. Crumb', color: 10, voice: voices.crumb, traits: ['person'], at: { room: 'gate', ...spot(364, 74, 'S') }, stand: spot(364, 110, 'N'), costume: crumb.seated },
    { id: 'clerk', name: 'snack clerk', color: 13, voice: voices.clerk, traits: ['person'], at: { room: 'snackBar', ...spot(168, 73, 'S') }, stand: spot(168, 110, 'N'), costume: clerk },
    { id: 'stallMan', name: 'shoes', color: 5, voice: voices.stallMan, traits: ['person'], at: { room: 'restroom', ...spot(208, 101, 'S') }, stand: spot(208, 112, 'N'), costume: stallShoes },
    { id: 'filmMummy', name: 'mummy', color: 15, voice: voices.mummy, traits: ['person', 'unwound'], at: { room: 'tomb', ...spot(72, 114, 'S') }, stand: spot(108, 116, 'W'), costume: filmMummy },
  ],
  rooms,
  rules,
  tunes,
  finale: 'happyEnd',
  start: {
    kid: KIDS[0],
    do: [
      { hide: 'crumbOut' },
      { cut: 'title', x: 160 },
      { wait: 240 },
      narrator('Tonight only: "CURSE OF THE LOOSE THREAD"'),
      { back: true },
      says('mummy', 'This picture is TERRIBLE. I was IN it, and I want my money back!'),
      says('gus', 'Is he with the snack bar?'),
      says('roxy', 'He climbed out of reel three! And the whole movie went dark!'),
      says('dee', 'Then we fix the movie, fix the mummy and put him back.'),
    ],
  },
};

/** The three kids it was first written for. A new game rolls a different three. */
export const originals: Cast = {
  roxy: { name: 'Roxy', costume: roxy, wearing: 'a purple jacket', garment: 'jacket', remark: 'The shades stay on. Do not ask.' },
  gus: { name: 'Gus', costume: gus, wearing: 'a yellow shirt', garment: 'shirt', remark: 'I have never seen under the hat.' },
  dee: { name: 'Dee', costume: dee, wearing: 'a blue sweatshirt', garment: 'sweatshirt', remark: 'The buns are structural.' },
};
export const drivein: Game = fill(night, originals);
