import type { Facing, Game, Room, RoomObject, Spot } from '../../format/types.ts';
import { dee, gus, roxy } from '../drivein/sprites.ts';
import * as arcade from './rooms/arcade.ts';
import * as chowder from './rooms/chowder.ts';
import * as deep from './rooms/deep.ts';
import * as floorRoom from './rooms/floor.ts';
import * as light from './rooms/light.ts';
import * as office from './rooms/office.ts';
import * as pier from './rooms/pier.ts';
import * as shop from './rooms/shop.ts';
import * as street from './rooms/street.ts';
import * as title from './rooms/title.ts';
import { rules } from './rules.ts';
import { KIDS, PYM, open, talk } from './script.ts';
import { captain, diver, dot, wren, gull, pym, tidewell } from './sprites.ts';
import { tunes } from './tunes.ts';
import { verbs } from './verbs.ts';
import { voices } from './voices.ts';

const { cue, word } = open('story');

type Extra = Partial<Pick<RoomObject, 'traits' | 'images' | 'state' | 'within' | 'offstage' | 'scenery'>> & { stand?: Spot };

const spot = (x: number, y: number, face: Facing): Spot => ({ x, y, face });
/** An object, with the kid standing in front of its middle unless told otherwise. Listed front to back. */
const thing = (id: string, [x, y, w, h]: [number, number, number, number], extra: Extra = {}): RoomObject =>
  ({ id, name: word('Names of things in the rooms', id), x, y, w, h, traits: [], stand: spot(Math.max(24, x + w / 2), 110, 'N'), ...extra });
const way = (stand?: Spot, ...more: string[]): Extra => ({ traits: ['way', ...more], ...(stand ? { stand } : {}) });
const floor = (width: number) => ({ x1: 24, y1: 108, x2: width - 24, y2: 130 });

const rooms: Room[] = [
  {
    id: 'pier', name: 'The pier', tune: 'harbor', image: pier.image, walk: floor(480),
    objects: [
      thing('spareHat', [240, 40, 24, 16], { images: [pier.parts.hat], state: 1 }),
      thing('booth', [184, 16, 72, 88]),
      thing('plaque', [112, 56, 24, 24]),
      thing('bell', [128, 24, 32, 64]),
      thing('complaints', [152, 56, 24, 48]),
      thing('harborGate', [288, 64, 56, 40], { ...way(spot(316, 110, 'N'), 'lockable', 'pierExit'), images: [pier.parts.gateOpen] }),
      thing('flagpole', [264, 0, 40, 40], { images: [pier.parts.flag] }),
      thing('nest', [344, 56, 32, 48]),
      thing('lobsterPot', [376, 80, 48, 24]),
      thing('toTown', [0, 72, 40, 40], way(spot(28, 114, 'W'), 'pierExit')),
      thing('toLight', [432, 72, 40, 40], way(spot(452, 114, 'E'), 'pierExit')),
      thing('townSign', [32, 40, 72, 48]),
      thing('lighthouse', [424, 0, 32, 64]),
      thing('moon', [304, 16, 32, 32]),
      thing('flats', [0, 64, 480, 40]),
      thing('tide', [0, 32, 480, 72], { scenery: true, images: pier.parts.tides }),
    ],
  },
  {
    id: 'street', name: 'Main Street', tune: 'fine', image: street.image, walk: floor(480),
    objects: [
      thing('toPier', [0, 72, 40, 40], way(spot(28, 114, 'W'))),
      thing('mailbox', [40, 64, 24, 40]),
      thing('chowderDoor', [72, 32, 40, 72], way()),
      thing('chowderWindow', [112, 40, 40, 40]),
      thing('newsBox', [152, 72, 32, 32]),
      thing('officeDoor', [184, 32, 40, 72], way()),
      thing('noticeBoard', [232, 40, 48, 40]),
      thing('shopDoor', [296, 32, 40, 72], way()),
      thing('shopWindow', [344, 40, 48, 40]),
      thing('arcadeDoor', [408, 32, 40, 72], way()),
      thing('streetLamp', [464, 24, 16, 80], { stand: spot(452, 110, 'E') }),
      thing('footprints', [240, 104, 80, 16], { stand: spot(236, 116, 'E') }),
    ],
  },
  {
    id: 'chowder', name: 'The Chowder House', tune: 'fine', image: chowder.image, walk: floor(320),
    objects: [
      thing('pot', [176, 40, 56, 32]),
      thing('menuBoard', [64, 8, 72, 48]),
      thing('iceChest', [256, 48, 64, 56], { images: [chowder.parts.iceOpen] }),
      thing('porthole', [240, 8, 32, 40]),
      thing('chowderCounter', [104, 64, 144, 40]),
      thing('chowderOut', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'shop', name: 'Gifts of the Sea', tune: 'fine', image: shop.image, walk: floor(320),
    objects: [
      thing('snowGlobe', [144, 40, 24, 32]),
      thing('seaJars', [64, 8, 80, 48]),
      thing('salesSign', [152, 8, 88, 32]),
      thing('register', [232, 48, 32, 24]),
      thing('cardRack', [272, 40, 40, 64]),
      thing('shopCounter', [136, 64, 128, 40]),
      thing('shopOut', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'office', name: 'The harbor office', tune: 'fine', image: office.image, walk: floor(320),
    objects: [
      thing('harborBook', [56, 48, 48, 56]),
      thing('tideTable', [104, 8, 64, 48]),
      thing('officeWindow', [184, 8, 40, 40]),
      thing('keyRack', [232, 8, 56, 48], { images: [office.parts.rack] }),
      thing('lostDrawer', [264, 48, 56, 56]),
      thing('desk', [176, 56, 80, 48]),
      thing('officeOut', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'arcade', name: 'The penny arcade', tune: 'pennies', image: arcade.image, walk: floor(320),
    objects: [
      thing('owl', [64, 24, 56, 80]),
      thing('photoBooth', [128, 16, 72, 88]),
      thing('claw', [216, 24, 56, 80]),
      thing('gumMachine', [280, 24, 32, 48]),
      thing('prizeDrawer', [272, 72, 48, 32]),
      thing('arcadeOut', [8, 32, 40, 72], way(spot(32, 110, 'W'))),
    ],
  },
  {
    id: 'lightRoom', name: 'The top of the lighthouse', tune: 'lonely', image: light.image, walk: floor(320),
    objects: [
      thing('raincoat', [64, 40, 32, 40]),
      thing('lens', [128, 0, 64, 88]),
      thing('logBook', [224, 64, 32, 16]),
      thing('telescope', [264, 56, 48, 48]),
      thing('lightOut', [8, 72, 56, 32], way(spot(40, 112, 'W'))),
      thing('townView', [0, 8, 128, 64]),
      thing('dryView', [192, 8, 128, 56]),
      thing('glare', [0, 0, 320, 104], { scenery: true, images: [light.parts.lit] }),
    ],
  },
  {
    id: 'harborFloor', name: 'The harbor floor', tune: 'seabed', image: floorRoom.image, walk: floor(640),
    objects: [
      thing('hole', [136, 48, 40, 40], { images: [floorRoom.parts.mended], traits: ['broken'] }),
      thing('ferryHull', [64, 0, 168, 104]),
      thing('ladderUp', [8, 0, 40, 104], way(spot(28, 110, 'N'))),
      thing('sandwich', [240, 0, 24, 64]),
      thing('stillPool', [248, 104, 56, 16], { stand: spot(276, 124, 'N') }),
      thing('seaChest', [304, 56, 64, 48], { images: [floorRoom.parts.chestOpen] }),
      thing('rowboat', [472, 80, 72, 24]),
      thing('mudSign', [560, 56, 40, 48], { stand: spot(568, 110, 'E') }),
      thing('deepMud', [592, 72, 48, 64], { ...way(spot(584, 116, 'E')), images: [floorRoom.parts.path] }),
    ],
  },
  {
    id: 'deep', name: 'Past the mud', tune: 'seabed', image: deep.image, walk: floor(320),
    objects: [
      thing('chainTag', [184, 56, 32, 24]),
      thing('chain', [128, 0, 96, 128], { images: deep.pulled, stand: spot(148, 116, 'E') }),
      thing('bones', [32, 56, 96, 48]),
      thing('seaWall', [0, 32, 320, 40]),
      thing('deepOut', [0, 104, 32, 32], way(spot(36, 116, 'W'))),
    ],
  },
  { id: 'title', name: 'Title', tune: 'lowtide', image: title.image, walk: floor(320), objects: [] },
];

/** What is there every time. Lines have blanks such as `{thief.name}`, filled in by the generator, and name the kids as `{doubt}`, filled in when the run is cast. */
export const night: Game = {
  format: 1,
  id: 'lowtide',
  title: word('About the scenario', 'title'),
  // Collected from the rules when a run is put together.
  flags: [],
  verbs,
  actors: [
    { id: 'doubt', name: 'Roxy', color: 14, voice: voices.doubt, traits: ['person', 'kid'], kid: true, at: { room: 'pier', ...spot(120, 116, 'E') }, costume: roxy },
    { id: 'shell', name: 'Gus', color: 7, voice: voices.shell, traits: ['person', 'kid'], kid: true, at: { room: 'pier', ...spot(176, 122, 'E') }, costume: gus },
    { id: 'deal', name: 'Dee', color: 3, voice: voices.deal, traits: ['person', 'kid'], kid: true, at: { room: 'pier', ...spot(264, 118, 'W') }, costume: dee },
    { id: 'captain', name: word('Names of the people', 'captain'), color: 31, voice: voices.captain, traits: ['person'], at: { room: 'pier', ...spot(216, 70, 'S') }, stand: spot(216, 110, 'N'), costume: captain },
    { id: 'pym', name: word('Names of the people', 'pym'), color: 15, voice: voices.pym, traits: ['person'], at: { room: 'deep', ...spot(224, 118, 'S') }, stand: spot(200, 114, 'E'), costume: pym },
    { id: 'dot', name: word('Names of the people', 'dot'), color: 28, voice: voices.dot, traits: ['person'], at: { room: 'chowder', ...spot(156, 67, 'S') }, stand: spot(156, 110, 'N'), costume: dot },
    { id: 'tidewell', name: word('Names of the people', 'tidewell'), color: 5, voice: voices.tidewell, traits: ['person'], at: { room: 'shop', ...spot(200, 67, 'S') }, stand: spot(200, 110, 'N'), costume: tidewell },
    { id: 'wren', name: word('Names of the people', 'wren'), color: 26, voice: voices.wren, traits: ['person'], at: { room: 'lightRoom', ...spot(220, 112, 'S') }, stand: spot(188, 116, 'E'), costume: wren },
    { id: 'gull', name: word('Names of the people', 'gull'), color: 34, voice: voices.gull, traits: ['person'], at: { room: 'pier', ...spot(356, 62, 'S') }, stand: spot(332, 112, 'E'), costume: gull },
    { id: 'diver', name: word('Names of the people', 'diver'), color: 21, voice: voices.diver, traits: ['person'], at: { room: 'harborFloor', ...spot(456, 114, 'S') }, stand: spot(484, 118, 'W'), costume: diver },
  ],
  rooms,
  rules,
  tunes,
  finale: 'homeward',
  endings: [{ id: 'theEnd', name: 'The End', good: true }],
  start: {
    kid: KIDS[0],
    do: [
      { cut: 'title', x: 160 },
      { wait: 240 },
      ...cue('The opening'),
      { cut: 'deep', x: 160 },
      ...cue('Meanwhile, past the mud'),
      { wait: 60 },
      { place: 'pym', room: 'office', at: PYM },
      { back: true },
      talk('firstLook', 'deal'),
      talk('whereFrom', 'shell'),
      talk('thePlan', 'doubt'),
    ],
  },
};
