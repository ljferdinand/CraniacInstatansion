import type { Facing, Game, Room, RoomObject, Spot } from '../../format/types.ts';
import { gus, roxy } from '../drivein/sprites.ts';
import * as barn from './rooms/barn.ts';
import * as chapel from './rooms/chapel.ts';
import * as floorRoom from './rooms/floor.ts';
import * as lobby from './rooms/lobby.ts';
import * as nursery from './rooms/nursery.ts';
import * as roof from './rooms/roof.ts';
import * as street from './rooms/street.ts';
import * as title from './rooms/title.ts';
import * as worry from './rooms/worry.ts';
import { rules } from './rules.ts';
import { AGAIN, ANSEL, GUARD, KIDS, VESPER, WORRALL, flag, open, talk } from './script.ts';
import { ansel, biscuit, juniper, pip, vesper, worrall } from './sprites.ts';
import { tunes } from './tunes.ts';
import { verbs } from './verbs.ts';
import { voices } from './voices.ts';

const { cue, word, words } = open('story');

type Extra = Partial<Pick<RoomObject, 'traits' | 'images' | 'state' | 'within' | 'offstage' | 'scenery'>> & { stand?: Spot };

const spot = (x: number, y: number, face: Facing): Spot => ({ x, y, face });
/** An object, with the kid standing in front of its middle unless told otherwise. Listed front to back. */
const thing = (id: string, [x, y, w, h]: [number, number, number, number], extra: Extra = {}, called = id): RoomObject =>
  ({ id, name: word('Names of things in the rooms', called), x, y, w, h, traits: [], stand: spot(Math.max(24, x + w / 2), 110, 'N'), ...extra });
/** Something that only changes how a place looks. */
const scenery = (id: string, [x, y, w, h]: [number, number, number, number], images: RoomObject['images']): RoomObject =>
  ({ id, name: id, x, y, w, h, traits: [], stand: spot(x + w / 2, 110, 'N'), scenery: true, images });
const way = (stand?: Spot, ...more: string[]): Extra => ({ traits: ['way', ...more], ...(stand ? { stand } : {}) });
const floor = (width: number) => ({ x1: 24, y1: 108, x2: width - 24, y2: 130 });
const OUT: [number, number, number, number] = [8, 32, 40, 72];
const out = way(spot(32, 110, 'W'));

const rooms: Room[] = [
  {
    id: 'lobby', name: 'The lobby', tune: 'welcome', image: lobby.image, walk: floor(480),
    objects: [
      scenery('glassCase', [248, 48, 16, 56], [lobby.parts.caseOpen]),
      thing('notes', [200, 32, 40, 16]),
      thing('relic', [192, 48, 56, 56], { images: [lobby.parts.relicOn, lobby.parts.relicHello] }),
      thing('guestBook', [264, 64, 32, 40]),
      thing('countdown', [296, 8, 72, 24]),
      thing('ipoBell', [304, 40, 32, 64]),
      thing('bins', [344, 56, 48, 48]),
      thing('gate', [400, 24, 56, 80], { ...way(undefined, 'lockable'), images: [lobby.parts.gateOpen] }),
      { ...scenery('doorway', [0, 32, 40, 72], [lobby.parts.doorway]), stand: spot(28, 112, 'W') },
      thing('toStreet', [0, 32, 40, 72], way(spot(28, 112, 'W'))),
      thing('tablet', [48, 56, 24, 48]),
      thing('figTree', [80, 24, 40, 80]),
      thing('lostBox', [128, 80, 40, 24]),
      thing('wallFaces', [128, 16, 56, 40]),
    ],
  },
  {
    id: 'street', name: 'Outside', tune: 'outside', image: street.image, walk: floor(480),
    objects: [
      thing('toLobby', [16, 16, 80, 88], way(spot(52, 110, 'N'))),
      thing('cab', [104, 56, 88, 48]),
      thing('locker', [200, 48, 40, 56]),
      thing('billboard', [200, 0, 96, 40]),
      thing('scooters', [248, 80, 56, 24]),
      thing('picketSign', [304, 56, 24, 48], { images: [street.parts.signFixed] }),
      thing('drone', [336, 16, 40, 24]),
      thing('foodCart', [384, 32, 64, 72]),
    ],
  },
  {
    id: 'floor', name: 'The floor', tune: 'working', image: floorRoom.image, walk: floor(640),
    objects: [
      thing('toGate', [0, 32, 40, 72], way(spot(28, 112, 'W'))),
      thing('deskDrawer', [64, 72, 24, 16], { traits: ['container'], images: [floorRoom.parts.drawerOpen], stand: spot(76, 110, 'N') }),
      thing('whiteboard', [104, 16, 64, 48]),
      thing('phone', [104, 72, 48, 32]),
      thing('headset', [184, 56, 32, 48]),
      thing('chapelDoor', [224, 32, 40, 72], way()),
      thing('fridge', [280, 40, 32, 64]),
      thing('printer', [320, 56, 40, 48]),
      thing('worryDoor', [368, 16, 40, 88], way()),
      thing('shredder', [416, 64, 32, 40]),
      thing('interviewDoor', [456, 24, 48, 80]),
      thing('nurseryDoor', [512, 32, 40, 72], way()),
      thing('roofDoor', [576, 24, 48, 80], way()),
    ],
  },
  {
    id: 'chapel', name: 'The quiet room', tune: 'hymn', image: chapel.image, walk: floor(320),
    objects: [
      thing('pews', [56, 72, 80, 32]),
      thing('candle', [216, 40, 24, 64]),
      thing('suggestions', [256, 64, 40, 40]),
      thing('window', [136, 0, 72, 72], { stand: spot(148, 112, 'N') }),
      thing('chapelOut', OUT, out),
    ],
  },
  {
    id: 'worry', name: 'Dept. of Worry', tune: 'pacing', image: worry.image, walk: floor(320),
    objects: [
      thing('doomDial', [56, 16, 56, 48]),
      thing('redButton', [64, 64, 32, 40]),
      thing('cabinet', [120, 24, 40, 80]),
      thing('binders', [168, 16, 64, 48]),
      thing('terminal', [256, 48, 48, 56]),
      thing('worryOut', OUT, out),
    ],
  },
  {
    id: 'nursery', name: 'The nursery', tune: 'cradle', image: nursery.image, walk: floor(320),
    objects: [
      thing('bigSwitch', [248, 32, 40, 72], { images: [nursery.parts.on, nursery.parts.smooth] }),
      thing('nurseryClock', [216, 16, 24, 24], { stand: spot(224, 112, 'N') }),
      thing('mobile', [152, 0, 48, 40], { stand: spot(144, 114, 'E') }),
      thing('racks', [56, 16, 64, 88]),
      thing('nurseryOut', OUT, out),
    ],
  },
  {
    id: 'roof', name: 'The roof', tune: 'upHere', image: roof.image, walk: floor(480),
    objects: [
      thing('roofOut', [8, 32, 56, 72], way(spot(36, 110, 'N'))),
      thing('hives', [72, 64, 64, 40]),
      thing('telescope', [184, 48, 48, 56]),
      thing('guardChair', [272, 72, 48, 32]),
      thing('sky', [0, 0, 480, 40]),
      thing('city', [0, 40, 480, 64]),
      scenery('fireworks', [0, 0, 480, 72], [roof.parts.some, roof.parts.all]),
    ],
  },
  {
    id: 'barn', name: 'The Computer Barn', tune: 'nobody', image: barn.image, walk: floor(320),
    objects: [
      thing('homeComputer', [136, 40, 56, 64], { traits: ['then'] }),
      thing('barnSign', [136, 8, 96, 24], { traits: ['then'] }),
      thing('barnDoor', [240, 24, 64, 80], { traits: ['then'] }),
      thing('barnShelf', [8, 24, 112, 80], { traits: ['then'] }),
    ],
  },
  {
    // The lobby again, on the other side of midnight.
    id: 'after', name: 'The lobby', tune: 'welcome', image: lobby.after, walk: floor(480),
    objects: [
      thing('lastBook', [264, 64, 32, 40], { traits: ['after'] }, 'guestBook'),
      thing('lastRelic', [192, 48, 56, 56], { traits: ['after'] }, 'relic'),
      thing('lastTablet', [48, 56, 24, 48], { traits: ['after'] }, 'tablet'),
      thing('lastTree', [80, 24, 40, 80], { traits: ['after'] }, 'figTree'),
      thing('lastWay', [0, 32, 40, 72], way(spot(28, 112, 'W'), 'after'), 'toStreet'),
    ],
  },
  { id: 'between', name: 'Nowhere', image: title.nothing, walk: floor(320), objects: [] },
  { id: 'title', name: 'Title', tune: 'afraid', image: title.image, walk: floor(320), objects: [] },
];

/** What is there every time. Lines have blanks such as `{cradle.name}`, filled in by the generator, and name the kids as `{hope}`, filled in when the run is cast. */
export const night: Game = {
  format: 1,
  id: 'afraid',
  title: word('About the scenario', 'title'),
  // Collected from the rules when a run is put together.
  flags: [],
  verbs,
  actors: [
    { id: 'hope', name: 'Roxy', color: 14, voice: voices.hope, traits: ['person', 'kid'], kid: true, at: { room: 'barn', ...spot(148, 118, 'N') }, costume: roxy },
    { id: 'fear', name: 'Gus', color: 7, voice: voices.fear, traits: ['person', 'kid'], kid: true, at: { room: 'barn', ...spot(116, 122, 'E') }, costume: gus },
    {
      id: 'pip', name: word('Names of the people', 'pip'), color: 3, voice: voices.pip, traits: ['person', 'kid'], kid: true, at: { room: 'lobby', ...spot(264, 118, 'W') }, costume: pip,
      asIs: words('What Pip looks like', ['wearing', 'garment', 'remark']),
    },
    { id: 'pal', name: 'Pal', color: 28, voice: voices.pal, traits: ['person'], castAs: { role: 'pal' }, at: { room: 'barn', ...spot(236, 116, 'W') }, stand: spot(204, 118, 'E'), costume: gus },
    { id: 'guard', name: word('Names of the people', 'guard'), color: 21, voice: voices.guard, traits: ['person'], castAs: { role: 'pal', later: 'nightguard' }, at: { room: 'roof', ...GUARD }, stand: spot(376, 116, 'W'), costume: gus },
    { id: 'vesper', name: word('Names of the people', 'vesper'), color: 22, voice: voices.vesper, traits: ['person'], at: { room: 'chapel', ...VESPER }, stand: spot(204, 116, 'W'), costume: vesper },
    { id: 'worrall', name: word('Names of the people', 'worrall'), color: 10, voice: voices.worrall, traits: ['person'], at: { room: 'worry', ...WORRALL }, stand: spot(204, 116, 'E'), costume: worrall },
    { id: 'ansel', name: word('Names of the people', 'ansel'), color: 28, voice: voices.ansel, traits: ['person'], at: { room: 'floor', ...ANSEL }, stand: spot(304, 116, 'W'), costume: ansel },
    { id: 'juniper', name: word('Names of the people', 'juniper'), color: 5, voice: voices.juniper, traits: ['person'], at: { room: 'street', ...spot(352, 114, 'S') }, stand: spot(320, 118, 'E'), costume: juniper },
    { id: 'biscuit', name: word('Names of the people', 'biscuit'), color: 26, voice: voices.biscuit, traits: ['person'], at: { room: 'floor', ...spot(564, 112, 'S') }, stand: spot(532, 118, 'E'), costume: biscuit },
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
      { wait: 180 },
      { back: true },
      ...cue('The opening'),
      { wait: 30 },
      ...cue('The opening', 2),
      { wait: 30 },
      ...cue('The opening', 3),
      { wait: 60 },
      ...cue('The opening', 4),
      { cut: 'between', x: 160 },
      { place: 'hope', room: 'lobby', at: spot(184, 118, 'E') },
      { place: 'fear', room: 'lobby', at: spot(152, 122, 'E') },
      { wait: 60 },
      { cut: 'lobby', x: 220 },
      { wait: 60 },
      ...cue('The opening', 5),
      { if: [flag(AGAIN)], then: cue('The opening', 7), else: cue('The opening', 6) },
      ...cue('The opening', 8),
      { place: 'ansel', room: 'chapel', at: spot(236, 116, 'W') },
      { place: 'worrall', room: 'chapel', at: spot(116, 116, 'E') },
      { cut: 'chapel', x: 160 },
      ...cue('Meanwhile, upstairs'),
      { wait: 60 },
      { place: 'ansel', room: 'floor', at: ANSEL },
      { place: 'worrall', room: 'worry', at: WORRALL },
      { back: true },
      talk('firstLook', 'hope'),
      talk('whereFrom', 'fear'),
      talk('thePlan', 'pip'),
    ],
  },
  moments: {
    lull: [{ face: 'ego', to: 'S' }, { wait: 30 }, talk('lull')],
    cameBack: [{ face: 'ego', to: 'S' }, { wait: 30 }, talk('cameBack')],
    tookBack: [{ wait: 30 }, talk('tookBack')],
  },
};
