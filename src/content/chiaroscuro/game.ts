import type { Facing, Game, Room, RoomObject, Spot, Step } from '../../format/types.ts';
import { dee, gus, roxy } from '../drivein/sprites.ts';
import * as belfry from './rooms/belfry.ts';
import * as cloister from './rooms/cloister.ts';
import * as garden from './rooms/garden.ts';
import * as nave from './rooms/nave.ts';
import * as sanctum from './rooms/sanctum.ts';
import * as scriptorium from './rooms/scriptorium.ts';
import * as title from './rooms/title.ts';
import { rules } from './rules.ts';
import { KEEPER_NAVE, KIDS, open, state, talk } from './script.ts';
import { archivist, gardener, keeper, ringer, weaver } from './sprites.ts';
import { tunes } from './tunes.ts';
import { verbs } from './verbs.ts';
import { voices } from './voices.ts';

const { cue, word } = open('story');

type Extra = Partial<Pick<RoomObject, 'traits' | 'images' | 'state' | 'within' | 'offstage' | 'scenery'>> & { stand?: Spot };
const spot = (x: number, y: number, face: Facing): Spot => ({ x, y, face });
const thing = (id: string, [x, y, w, h]: [number, number, number, number], extra: Extra = {}): RoomObject =>
  ({ id, name: word('Names of things in the rooms', id), x, y, w, h, traits: [], stand: spot(Math.max(24, x + w / 2), 110, 'N'), ...extra });
const way = (stand?: Spot, ...more: string[]): Extra => ({ traits: ['way', ...more], ...(stand ? { stand } : {}) });
const floor = (width: number) => ({ x1: 24, y1: 108, x2: width - 24, y2: 130 });
const lit = { object: 'gloom', state: 2 };

const rooms: Room[] = [
  {
    id: 'cloister', name: 'The cloister', tune: 'cloisterAir', image: cloister.image, walk: floor(480),
    objects: [
      thing('wayHome', [8, 80, 32, 24], way(spot(24, 114, 'W'), 'cloisterExit')),
      thing('moon', [48, 8, 32, 32], { stand: spot(64, 112, 'N') }),
      thing('sundial', [96, 64, 24, 40], { stand: spot(108, 112, 'N') }),
      thing('bellPost', [160, 48, 32, 56], { stand: spot(175, 112, 'N') }),
      thing('fountain', [208, 64, 72, 40], { stand: spot(244, 114, 'N') }),
      thing('naveDoor', [304, 32, 56, 72], way(spot(332, 110, 'N'), 'cloisterExit')),
      thing('gardenGate', [384, 40, 48, 64], way(spot(408, 110, 'N'), 'cloisterExit')),
      thing('belfryStair', [440, 24, 32, 80], way(spot(454, 112, 'E'), 'cloisterExit')),
      thing('daybreak', [0, 0, 320, 136], { scenery: true, images: cloister.parts.daybreak }),
    ],
  },
  {
    id: 'nave', name: 'The nave', tune: 'naveAir', image: nave.image, walk: floor(480),
    objects: [
      thing('cloisterOut', [8, 32, 48, 72], way(spot(32, 112, 'W'))),
      thing('brazier', [112, 64, 32, 40], { stand: spot(128, 112, 'N') }),
      thing('lectern', [144, 48, 32, 56], { images: [nave.parts.lecternClear], stand: spot(160, 112, 'N') }),
      thing('roseWindow', [192, 8, 96, 56], { stand: spot(240, 112, 'N') }),
      thing('glassDoor', [216, 64, 48, 40], { stand: spot(240, 112, 'N') }),
      thing('scriptoriumDoor', [320, 32, 48, 72], way(spot(346, 110, 'N'))),
      thing('sanctumGate', [392, 40, 56, 64], { ...way(spot(422, 110, 'N'), 'lockable'), images: [nave.parts.gateOpen] }),
      thing('alcove', [448, 48, 32, 56], { stand: spot(456, 112, 'E') }),
    ],
  },
  {
    id: 'garden', name: 'The glass garden', tune: 'gardenAir', image: garden.image, walk: floor(320),
    objects: [
      thing('gardenOut', [8, 32, 40, 72], way(spot(32, 112, 'W'))),
      thing('gardenLantern', [64, 56, 32, 48], { stand: spot(78, 112, 'N') }),
      thing('pool', [88, 88, 136, 32], { stand: spot(156, 118, 'N') }),
      thing('reeds', [96, 72, 24, 16], { stand: spot(108, 112, 'N') }),
      thing('willow', [224, 8, 88, 96], { stand: spot(260, 114, 'N') }),
    ],
  },
  {
    id: 'belfry', name: 'The belfry', tune: 'belfryAir', image: belfry.image, walk: floor(320),
    objects: [
      thing('belfryOut', [0, 40, 40, 64], way(spot(28, 112, 'W'))),
      thing('slateBench', [56, 88, 56, 16], { stand: spot(84, 112, 'N') }),
      thing('chest', [120, 64, 40, 32], { images: [belfry.parts.chestOpen], stand: spot(136, 112, 'N') }),
      thing('greatBell', [136, 16, 48, 40], { stand: spot(160, 112, 'N') }),
      thing('balustrade', [176, 80, 40, 24], { stand: spot(212, 112, 'N') }),
      thing('windHarp', [216, 40, 32, 64], { stand: spot(230, 112, 'N') }),
    ],
  },
  {
    id: 'scriptorium', name: 'The scriptorium', tune: 'scriptoriumAir', image: scriptorium.image, walk: floor(320),
    objects: [
      thing('scriptoriumOut', [8, 32, 40, 72], way(spot(32, 112, 'W'))),
      thing('cinderGauge', [88, 72, 24, 16], { images: scriptorium.parts.gauges, state: 1, stand: spot(60, 112, 'N') }),
      thing('cinderFire', [48, 64, 40, 24], { scenery: true, images: [scriptorium.parts.bowlFire] }),
      thing('cinderBowl', [56, 72, 32, 32], { stand: spot(70, 112, 'N') }),
      thing('draftWindow', [64, 8, 40, 56], { stand: spot(84, 112, 'N') }),
      thing('starBooks', [112, 16, 72, 88], { stand: spot(152, 112, 'N') }),
      thing('loom', [200, 24, 40, 80], { stand: spot(220, 112, 'N') }),
      thing('cabinet', [256, 48, 48, 56], { images: [scriptorium.parts.cabinetOpen], stand: spot(276, 112, 'N') }),
    ],
  },
  {
    id: 'sanctum', name: 'The sanctum', tune: 'sanctumAir', image: sanctum.image, walk: floor(320),
    objects: [
      thing('sanctumOut', [0, 32, 48, 72], way(spot(28, 112, 'W'))),
      thing('pedestalFire', [96, 56, 40, 24], { scenery: true, images: [sanctum.parts.hung], within: lit }),
      thing('pedestal', [104, 72, 24, 32], { stand: spot(116, 112, 'N') }),
      thing('livingMended', [136, 24, 80, 56], { scenery: true, images: [sanctum.parts.mended], within: lit }),
      thing('livingLight', [144, 32, 64, 48], { within: lit, stand: spot(176, 112, 'N') }),
      thing('echoWell', [256, 88, 56, 16], { within: lit, stand: spot(284, 114, 'N') }),
      thing('gloom', [48, 0, 272, 136], { images: [sanctum.parts.dark, sanctum.parts.lit], state: 1, stand: spot(104, 114, 'E') }),
    ],
  },
  { id: 'title', name: 'Title', tune: 'chiaroscuro', image: title.image, walk: floor(320), objects: [] },
];

const meanwhile: Step[] = [
  { cut: 'sanctum', x: 160 },
  ...cue('Meanwhile, beneath the nave'),
  { wait: 60 },
];

/** What is present on every night before a seed is dealt and cast. */
export const night: Game = {
  format: 1,
  id: 'chiaroscuro',
  title: word('About the scenario', 'title'),
  flags: [],
  verbs,
  actors: [
    { id: 'prism', name: 'Roxy', color: 14, voice: voices.prism, traits: ['person', 'kid'], kid: true, at: { room: 'cloister', ...spot(132, 118, 'E') }, costume: roxy },
    { id: 'chord', name: 'Gus', color: 7, voice: voices.chord, traits: ['person', 'kid'], kid: true, at: { room: 'cloister', ...spot(196, 122, 'W') }, costume: gus },
    { id: 'veil', name: 'Dee', color: 3, voice: voices.veil, traits: ['person', 'kid'], kid: true, at: { room: 'cloister', ...spot(236, 116, 'W') }, costume: dee },
    { id: 'keeper', name: word('Names of the people', 'keeper'), color: 22, voice: voices.keeper, traits: ['person'], at: { room: 'nave', ...KEEPER_NAVE }, stand: spot(216, 114, 'W'), costume: keeper },
    { id: 'gardener', name: word('Names of the people', 'gardener'), color: 13, voice: voices.gardener, traits: ['person'], at: { room: 'garden', ...spot(144, 96, 'S') }, stand: spot(136, 114, 'N'), costume: gardener },
    { id: 'weaver', name: word('Names of the people', 'weaver'), color: 15, voice: voices.weaver, traits: ['person'], at: { room: 'scriptorium', ...spot(200, 96, 'S') }, stand: spot(192, 112, 'E'), costume: weaver },
    { id: 'archivist', name: word('Names of the people', 'archivist'), color: 26, voice: voices.archivist, traits: ['person'], at: { room: 'nave', ...spot(381, 104, 'W') }, stand: spot(356, 114, 'E'), costume: archivist },
    { id: 'ringer', name: word('Names of the people', 'ringer'), color: 21, voice: voices.ringer, traits: ['person'], at: { room: 'belfry', ...spot(178, 102, 'W') }, stand: spot(160, 114, 'E'), costume: ringer },
  ],
  rooms,
  rules,
  tunes,
  finale: 'dawn',
  endings: [{ id: 'theEnd', name: 'The Dawn Restored', good: true }],
  start: {
    kid: KIDS[0],
    do: [
      { cut: 'title', x: 160 },
      { wait: 240 },
      ...cue('The opening'),
      { if: [state('gloom', 1)], then: [{ state: 'gloom', to: 2 }, ...meanwhile, { state: 'gloom', to: 1 }, { hide: '$aspect' }], else: meanwhile },
      { back: true },
      talk('firstLook', 'veil'),
      talk('whereFrom', 'chord'),
      talk('thePlan', 'prism'),
    ],
  },
};
