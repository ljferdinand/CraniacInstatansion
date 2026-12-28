import type { Facing, Game, Room, RoomObject, Spot, Step } from '../../format/types.ts';
import * as attic from './rooms/attic.ts';
import * as cellar from './rooms/cellar.ts';
import * as dining from './rooms/dining.ts';
import * as hall from './rooms/hall.ts';
import * as kitchen from './rooms/kitchen.ts';
import * as landing from './rooms/landing.ts';
import * as porch from './rooms/porch.ts';
import * as study from './rooms/study.ts';
import * as title from './rooms/title.ts';
import * as wickRoom from './rooms/wick.ts';
import * as yard from './rooms/yard.ts';
import { AMBER } from '../palette.ts';
import { dee, gus, roxy } from '../drivein/sprites.ts';
import { rules } from './rules.ts';
import { AUNT, KIDS, PAL_IN, narrator, says, state, talk } from './script.ts';
import { aunt, lodger, portrait, sly, uncle, wick } from './sprites.ts';
import { tunes } from './tunes.ts';
import { verbs } from './verbs.ts';
import { voices } from './voices.ts';

type Extra = Partial<Pick<RoomObject, 'traits' | 'images' | 'state' | 'within' | 'offstage' | 'scenery'>> & { stand?: Spot };

const spot = (x: number, y: number, face: Facing): Spot => ({ x, y, face });
/** An object, with the kid standing in front of its middle unless told otherwise. Listed front to back. */
const thing = (id: string, name: string, [x, y, w, h]: [number, number, number, number], extra: Extra = {}): RoomObject =>
  ({ id, name, x, y, w, h, traits: [], stand: spot(Math.max(24, x + w / 2), 110, 'N'), ...extra });
const way = (stand?: Spot, ...more: string[]): Extra => ({ traits: ['way', ...more], ...(stand ? { stand } : {}) });
const floor = (width: number) => ({ x1: 24, y1: 108, x2: width - 24, y2: 130 });
/** Only there to see once there's a light in the cellar. */
const lit = { object: 'gloom', state: 2 };

const rooms: Room[] = [
  {
    id: 'porch', name: 'The front of the house', tune: 'hill', image: porch.image, walk: floor(480),
    objects: [
      thing('doorbell', 'doorbell', [256, 56, 16, 16]),
      thing('alarm', 'alarm', [136, 40, 16, 24]),
      thing('frontDoor', 'front door', [200, 32, 48, 64], way(undefined, 'porchExit')),
      thing('doormat', 'doormat', [192, 96, 56, 16]),
      thing('litWindow', 'lit window', [328, 32, 64, 48]),
      thing('narrowWindow', 'dark window', [400, 32, 16, 40]),
      thing('mailbox', 'mailbox', [32, 56, 40, 24], { images: [porch.parts.mailOpen] }),
      thing('homePath', 'way home', [0, 72, 32, 40], way(spot(28, 114, 'W'), 'porchExit')),
      thing('yardGate', 'garden gate', [440, 72, 32, 40], way(spot(448, 114, 'E'), 'porchExit')),
      thing('deadTree', 'tree', [72, 32, 48, 72]),
      thing('moon', 'moon', [32, 8, 32, 32]),
      thing('house', 'house', [128, 0, 296, 104]),
    ],
  },
  {
    id: 'hall', name: 'The front hall', tune: 'parlor', image: hall.image, walk: floor(480),
    objects: [
      thing('rulesPoster', 'house rules', [104, 8, 40, 40]),
      thing('phone', 'telephone', [104, 56, 40, 48], { traits: ['broken'], images: [hall.parts.fixed] }),
      thing('hallClock', 'tall clock', [152, 16, 32, 88], { images: [hall.parts.seven] }),
      thing('guestBook', 'guest book', [64, 56, 32, 48]),
      thing('cupboard', 'small door', [216, 72, 32, 32]),
      thing('hallOut', 'front door', [8, 32, 40, 72], way(spot(28, 110, 'N'))),
      thing('stairs', 'stairs up', [192, 0, 112, 104], way(spot(196, 110, 'N'))),
      thing('cellarDoor', 'cellar door', [312, 32, 40, 72], way(undefined, 'lockable')),
      thing('hallLamp', 'lamp', [352, 24, 16, 32]),
      thing('diningDoor', 'dining room', [368, 32, 40, 72], way()),
      thing('kitchenDoor', 'kitchen', [424, 32, 40, 72], way()),
    ],
  },
  {
    id: 'kitchen', name: 'The kitchen', tune: 'pantry', image: kitchen.image, walk: floor(320),
    objects: [
      thing('rope', 'rope', [256, 32, 16, 56]),
      thing('hookBoard', 'hook board', [152, 32, 40, 32], { images: [kitchen.parts.hooks] }),
      thing('fridge', 'icebox', [56, 32, 40, 72], { images: [kitchen.parts.fridgeOpen] }),
      thing('stove', 'stove', [104, 48, 40, 56]),
      thing('dumbwaiter', 'dumbwaiter', [224, 32, 32, 48]),
      thing('kitchenLamp', 'lamp', [168, 0, 32, 24]),
      thing('kitchenOut', 'way to the hall', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
      thing('yardDoor', 'back door', [272, 32, 40, 72], way()),
    ],
  },
  {
    id: 'dining', name: 'The dining room', tune: 'parlor', image: dining.image, walk: floor(480),
    objects: [
      thing('metronome', 'metronome', [408, 40, 16, 8]),
      thing('piano', 'piano', [408, 48, 64, 56]),
      thing('tank', 'fish tank', [344, 32, 64, 72]),
      thing('chair', 'empty chair', [320, 56, 24, 48]),
      thing('armchair', 'armchair', [56, 56, 56, 48]),
      thing('dinnerTable', 'table', [128, 48, 192, 56]),
      thing('soupPainting', 'small painting', [144, 8, 56, 40]),
      thing('roastPainting', 'large painting', [224, 8, 72, 40]),
      thing('diningOut', 'way to the hall', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'yard', name: 'The back yard', tune: 'hill', image: yard.image, walk: floor(320),
    objects: [
      thing('backDoor', 'back door', [16, 32, 40, 72], way()),
      thing('well', 'well', [128, 32, 80, 72]),
      thing('washing', 'washing', [216, 40, 88, 32]),
      thing('yardPath', 'garden path', [288, 72, 32, 40], way(spot(292, 114, 'E'))),
      thing('sandbox', 'sandbox', [64, 88, 56, 24], { stand: spot(124, 112, 'W') }),
      thing('hills', 'hills', [56, 56, 72, 32]),
    ],
  },
  {
    id: 'landing', name: 'The landing', tune: 'upstairs', image: landing.image, walk: floor(480),
    objects: [
      thing('frame', 'picture frame', [80, 8, 48, 56], { images: [landing.parts.straight] }),
      thing('laundryChute', 'laundry chute', [144, 40, 32, 40]),
      thing('linenCloset', 'linen closet', [192, 32, 40, 72]),
      thing('landingLamp', 'lamp', [232, 24, 16, 24]),
      thing('wickDoor', 'door with bells', [248, 32, 40, 72], way()),
      thing('studyDoor', 'study', [304, 32, 40, 72], way()),
      thing('thirdDoor', 'third door', [360, 40, 24, 64]),
      thing('atticLadder', 'attic ladder', [408, 0, 56, 104], way()),
      thing('stairsDown', 'stairs down', [0, 48, 64, 56], way(spot(40, 110, 'W'))),
    ],
  },
  {
    id: 'wickRoom', name: "Cousin Wick's room", tune: 'upstairs', image: wickRoom.image, walk: floor(320),
    objects: [
      thing('bellBoard', 'collection', [64, 8, 112, 56]),
      thing('doSign', 'sign', [192, 24, 24, 24]),
      thing('hillWindow', 'window', [232, 8, 64, 48]),
      thing('bed', 'bed', [208, 64, 104, 40]),
      thing('wickLamp', 'lamp', [176, 16, 16, 40]),
      thing('wickOut', 'way out', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'study', name: 'The study', tune: 'parlor', image: study.image, walk: floor(320),
    objects: [
      thing('paperPile', 'papers', [240, 56, 24, 16]),
      thing('deskLamp', 'desk lamp', [264, 56, 16, 16]),
      thing('speakingTube', 'speaking tube', [160, 0, 32, 56]),
      thing('blackboard', 'blackboard', [56, 8, 88, 56]),
      thing('minutes', 'shelf of minutes', [64, 64, 72, 40]),
      thing('studyWindow', 'window', [280, 8, 40, 40], { stand: spot(292, 110, 'N') }),
      thing('telescope', 'telescope', [280, 48, 40, 56], { stand: spot(292, 110, 'N') }),
      thing('desk', 'desk', [184, 72, 96, 32]),
      thing('studyOut', 'way out', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'attic', name: 'The attic', tune: 'upstairs', image: attic.image, walk: floor(320),
    objects: [
      thing('atticHatch', 'hatch down', [8, 72, 48, 32], way(spot(32, 110, 'W'))),
      thing('trunk', 'trunk', [72, 56, 56, 48], { images: [attic.parts.trunkOpen] }),
      thing('paintCan', 'can of paint', [128, 88, 24, 16]),
      thing('dollhouse', 'dollhouse', [152, 48, 64, 56]),
      thing('wardrobe', 'wardrobe', [232, 32, 48, 72], { traits: ['lockable'] }),
      thing('dressForm', 'dress form', [288, 56, 24, 48], { stand: spot(292, 110, 'N') }),
      thing('atticWindow', 'round window', [136, 0, 48, 48]),
      thing('cobweb', 'cobweb', [0, 0, 32, 16]),
    ],
  },
  {
    id: 'cellar', name: 'The cellar', tune: 'below', image: cellar.image, walk: floor(320),
    objects: [
      thing('gauge', 'gauge', [80, 40, 24, 24], { images: cellar.parts.gauges, state: 1, within: lit }),
      thing('furnaceFire', 'fire', [80, 64, 48, 32], { scenery: true, images: [cellar.parts.fire], within: lit }),
      thing('furnace', 'furnace', [72, 24, 64, 80], { within: lit }),
      thing('lightHook', 'hook', [136, 8, 24, 32], { images: [cellar.parts.hung], stand: spot(136, 110, 'N') }),
      thing('guestDoor', 'guest room door', [232, 24, 88, 80], { images: [cellar.parts.shut, cellar.parts.opened], state: 1, within: lit, stand: spot(280, 110, 'N') }),
      thing('carpet', 'bit of carpet', [152, 104, 80, 16], { within: lit }),
      thing('cellarStairs', 'stairs up', [0, 0, 56, 104], way(spot(32, 110, 'W'))),
      thing('gloom', 'dark corner', [56, 0, 264, 136], { images: [cellar.parts.dark, cellar.parts.lit], state: 1, stand: spot(120, 114, 'E') }),
    ],
  },
  { id: 'title', name: 'Title', tune: 'dredge', image: title.image, walk: floor(320), objects: [] },
];

/** What the kids don't get to hear. */
const meanwhile: Step[] = [
  { cut: 'cellar', x: 160 },
  narrator('Meanwhile, under the house...'),
  says('$boss', '{boss.order}'),
  says('aunt', "Yes, dear. Three more places. Will they be staying long?"),
  says('$boss', '{boss.always}'),
  says('palIn', 'Excuse me! Is it still Tuesday?'),
  says('aunt', 'No, dear.'),
  { wait: 60 },
];

/** What is there every time. Lines have blanks such as `{boss.order}`, filled in by the generator, and name the kids as `{badge}`, filled in when the run is cast. */
export const night: Game = {
  format: 1,
  id: 'dredge',
  title: 'The House on Dredge Hill',
  // Collected from the rules when a run is put together.
  flags: [],
  verbs,
  actors: [
    { id: 'badge', name: 'Roxy', color: 14, voice: voices.badge, traits: ['person', 'kid'], kid: true, at: { room: 'porch', ...spot(300, 116, 'W') }, costume: roxy },
    { id: 'tape', name: 'Gus', color: 7, voice: voices.tape, traits: ['person', 'kid'], kid: true, at: { room: 'porch', ...spot(160, 122, 'E') }, costume: gus },
    { id: 'dare', name: 'Dee', color: 3, voice: voices.dare, traits: ['person', 'kid'], kid: true, at: { room: 'porch', ...spot(264, 122, 'W') }, costume: dee },
    { id: 'pal', name: 'Kit', color: 13, voice: voices.pal, traits: ['person'], at: { room: 'cellar', ...spot(256, 112, 'S') }, stand: spot(284, 114, 'W'), costume: dee, castAs: { role: 'pal' } },
    { id: 'palIn', name: 'Kit', color: 13, voice: voices.pal, traits: ['person'], at: { room: 'cellar', ...PAL_IN }, stand: spot(272, 110, 'N'), costume: dee, castAs: { role: 'pal', rows: 36 } },
    { id: 'aunt', name: 'Aunt Verity', color: 4, voice: voices.aunt, traits: ['person'], at: { room: 'cellar', ...spot(232, 112, 'S') }, stand: spot(180, 114, 'E'), costume: aunt },
    { id: 'uncle', name: 'Uncle Orrin', color: 5, voice: voices.uncle, traits: ['person'], at: { room: 'study', ...spot(212, 74, 'S') }, stand: spot(212, 110, 'N'), costume: uncle },
    { id: 'wick', name: 'Cousin Wick', color: 8, voice: voices.wick, traits: ['person'], at: { room: 'wickRoom', ...spot(116, 108, 'S') }, stand: spot(148, 114, 'W'), costume: wick },
    { id: 'lodger', name: 'Lodger', color: 15, voice: voices.lodger, traits: ['person'], at: { room: 'hall', ...spot(232, 91, 'S') }, stand: spot(232, 110, 'N'), costume: lodger },
    { id: 'portrait', name: 'Great-Grandmother', color: 21, voice: voices.portrait, traits: ['person'], at: { room: 'landing', ...spot(104, 55, 'S') }, stand: spot(104, 110, 'N'), costume: portrait },
    { id: 'sly', name: 'Sly Hullabaloo', color: AMBER, voice: voices.sly, traits: ['person'], at: { room: 'yard', ...spot(88, 97, 'S') }, stand: spot(124, 112, 'W'), costume: sly },
  ],
  rooms,
  rules,
  tunes,
  finale: 'goingHome',
  endings: [{ id: 'theEnd', name: 'The End', good: true }],
  start: {
    kid: KIDS[0],
    do: [
      { hide: 'pal' },
      { cut: 'title', x: 160 },
      { wait: 240 },
      narrator('{pal} only went up there to use the phone. That was Tuesday.'),
      // It's dark down there, unless somebody is home.
      { if: [state('gloom', 1)], then: [{ state: 'gloom', to: 2 }, ...meanwhile, { state: 'gloom', to: 1 }, { hide: '$boss' }, { hide: 'palIn' }], else: meanwhile },
      { place: 'aunt', room: 'kitchen', at: AUNT },
      { back: true },
      talk('firstLook', 'dare'),
      talk('whereFrom', 'tape'),
      talk('thePlan', 'badge'),
    ],
  },
};
