import type { Facing, Game, Room, RoomObject, Spot } from '../../format/types.ts';
import { dee, gus, roxy } from '../drivein/sprites.ts';
import * as boots from './rooms/boots.ts';
import * as bunks from './rooms/bunks.ts';
import * as corridor from './rooms/corridor.ts';
import * as lab from './rooms/lab.ts';
import * as mess from './rooms/mess.ts';
import * as outside from './rooms/outside.ts';
import * as radio from './rooms/radio.ts';
import * as title from './rooms/title.ts';
import * as tunnel from './rooms/tunnel.ts';
import { rules } from './rules.ts';
import { CREW, type Crew, KIDS, SPOTS, open, talk } from './script.ts';
import * as sprites from './sprites.ts';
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
/** Every room off the hall has its way out in the same place. */
const back = (id: string): RoomObject => thing(id, [8, 32, 40, 72], way(spot(32, 110, 'W')));

const rooms: Room[] = [
  {
    id: 'mess', name: 'The mess hall', tune: 'supper', image: mess.image, walk: floor(480),
    objects: [
      thing('crossword', [336, 64, 24, 8]),
      thing('plates', [200, 56, 136, 16]),
      thing('messTable', [184, 64, 184, 40]),
      thing('gong', [384, 24, 32, 80]),
      thing('compactor', [424, 40, 48, 64]),
      thing('thermostat', [352, 24, 16, 24]),
      thing('chart', [184, 8, 48, 40]),
      thing('messWindow', [256, 8, 72, 40], { images: [mess.parts.sunny] }),
      thing('cupboard', [112, 8, 64, 32], { images: [mess.parts.cupboardOpen] }),
      thing('stove', [112, 56, 56, 48]),
      thing('freezer', [56, 16, 48, 88]),
      back('messOut'),
    ],
  },
  {
    id: 'corridor', name: 'The long hall', tune: 'hallway', image: corridor.image, walk: floor(480),
    objects: [
      thing('dish', [280, 96, 24, 16], { stand: spot(276, 116, 'E') }),
      thing('messDoor', [16, 32, 40, 72], way(undefined, 'hallExit')),
      thing('callBox', [64, 40, 16, 32]),
      thing('radioDoor', [88, 32, 40, 72], way(undefined, 'hallExit')),
      thing('vending', [136, 24, 40, 80]),
      thing('labDoor', [184, 32, 40, 72], way(undefined, 'hallExit')),
      thing('photo', [232, 24, 40, 32]),
      thing('hatch', [232, 72, 40, 32], { images: [corridor.parts.hatchOpen] }),
      thing('vent', [288, 16, 40, 24]),
      thing('bunkDoor', [336, 32, 40, 72], { ...way(undefined, 'hallExit'), images: [corridor.parts.bunksOpen] }),
      thing('alarm', [384, 32, 24, 40]),
      thing('bootDoor', [416, 32, 40, 72], way(undefined, 'hallExit')),
    ],
  },
  {
    id: 'radio', name: 'The radio room', tune: 'static', image: radio.image, walk: floor(320),
    objects: [
      thing('mike', [200, 48, 24, 32]),
      thing('radioSet', [120, 32, 80, 72], { images: [radio.parts.working], traits: ['broken'] }),
      thing('worldMap', [56, 32, 56, 40]),
      thing('clocks', [56, 8, 160, 16]),
      thing('tapeShelf', [232, 8, 80, 96], { stand: spot(256, 110, 'N') }),
      back('radioOut'),
    ],
  },
  {
    id: 'lab', name: 'The laboratory', tune: 'hallway', image: lab.image, walk: floor(320),
    objects: [
      thing('oldAir', [136, 32, 24, 40]),
      thing('microscope', [168, 40, 32, 32]),
      thing('samples', [208, 56, 40, 16]),
      thing('calendar', [184, 8, 32, 32]),
      thing('coreRack', [56, 16, 72, 88]),
      thing('cabinet', [272, 24, 40, 80]),
      back('labOut'),
    ],
  },
  {
    id: 'bunks', name: 'The bunk room', tune: 'asleep', image: bunks.image, walk: floor(320),
    objects: [
      thing('nightLight', [216, 24, 16, 24]),
      thing('bunkTwelve', [208, 64, 64, 40]),
      thing('laundry', [280, 56, 32, 48]),
      thing('sleepers', [56, 8, 144, 96]),
      back('bunksOut'),
    ],
  },
  {
    id: 'boots', name: 'The boot room', tune: 'hallway', image: boots.image, walk: floor(320),
    objects: [
      thing('lockerTwelve', [136, 16, 24, 88], { traits: ['lockable'], images: [boots.parts.lockerOpen] }),
      thing('lockers', [56, 16, 80, 88]),
      thing('cageSign', [168, 8, 56, 16]),
      thing('cage', [168, 24, 56, 80], { images: [boots.parts.cage] }),
      thing('parka', [232, 24, 32, 72]),
      thing('airlock', [272, 16, 48, 88], way(spot(288, 112, 'E'))),
      back('bootsOut'),
    ],
  },
  {
    id: 'outside', name: 'The bottom of the world', tune: 'whiteout', image: outside.image, walk: floor(640),
    objects: [
      thing('toBoots', [8, 40, 48, 64], way(spot(32, 110, 'N'))),
      thing('snowman', [64, 48, 32, 56]),
      thing('snowcat', [104, 40, 72, 64]),
      thing('poleTop', [192, 0, 24, 24], { stand: spot(180, 112, 'E') }),
      thing('pole', [192, 24, 24, 80], { stand: spot(180, 112, 'E') }),
      thing('iceDoor', [232, 40, 48, 64], { ...way(), images: [outside.parts.tunnelOpen] }),
      thing('generator', [296, 48, 80, 56], { images: [outside.parts.running], traits: ['broken'] }),
      thing('crate', [392, 56, 64, 48], { images: [outside.parts.crateOpen] }),
      thing('crevasse', [472, 88, 72, 24], { stand: spot(508, 118, 'N') }),
      thing('guideRope', [552, 56, 88, 48], { stand: spot(576, 114, 'E') }),
      thing('plane', [432, 16, 128, 48], { scenery: true, images: [outside.parts.plane] }),
      thing('sky', [0, 0, 640, 40]),
    ],
  },
  {
    id: 'tunnel', name: 'The old tunnel', tune: 'knocking', image: tunnel.image, walk: floor(320),
    objects: [
      thing('gauge', [208, 24, 32, 40], { images: tunnel.parts.gauge }),
      thing('drill', [136, 0, 64, 104], { images: tunnel.parts.drill }),
      thing('hollow', [256, 16, 48, 88]),
      back('tunnelOut'),
    ],
  },
  { id: 'title', name: 'Title', tune: 'station', image: title.image, walk: floor(320), objects: [] },
];

const HOMES: Record<Crew, string> = { auger: 'tunnel', cookie: 'mess', bly: 'boots', vesper: 'lab', sparks: 'radio', gasket: 'outside' };
const COLORS: Record<Crew, number> = { auger: 28, cookie: 31, bly: 15, vesper: 26, sparks: 34, gasket: 5 };

/** What is there every time. Lines have blanks such as `{extra.drink}`, filled in by the generator, and name the kids as `{clue}`, filled in when the run is cast. */
export const night: Game = {
  format: 1,
  id: 'station',
  title: word('About the scenario', 'title'),
  // Collected from the rules when a run is put together.
  flags: [],
  verbs,
  actors: [
    { id: 'clue', name: 'Roxy', color: 14, voice: voices.clue, traits: ['person', 'kid'], kid: true, at: { room: 'mess', ...spot(176, 126, 'E') }, costume: roxy },
    { id: 'record', name: 'Gus', color: 7, voice: voices.record, traits: ['person', 'kid'], kid: true, at: { room: 'mess', ...spot(224, 126, 'E') }, costume: gus },
    { id: 'nana', name: 'Dee', color: 3, voice: voices.nana, traits: ['person', 'kid'], kid: true, at: { room: 'mess', ...spot(272, 126, 'W') }, costume: dee },
    ...CREW.map((id) => ({
      id, name: word('Names of the people', id), color: COLORS[id], voice: voices[id], traits: ['person'], at: { room: 'mess', ...SPOTS[id] },
      stand: spot(SPOTS[id].x - 24, 120, 'E'), costume: sprites[id],
    })),
    { id: 'admiral', name: word('Names of the people', 'admiral'), color: 21, voice: voices.admiral, traits: ['person'], at: { room: 'corridor', ...spot(316, 114, 'S') }, stand: spot(340, 118, 'W'), costume: sprites.admiral },
  ],
  rooms,
  rules,
  tunes,
  finale: 'daybreak',
  endings: [{ id: 'theEnd', name: 'The End', good: true }],
  start: {
    kid: KIDS[0],
    do: [
      { cut: 'title', x: 160 },
      { wait: 240 },
      ...cue('The opening'),
      { cut: 'mess', x: 224 },
      ...cue('Meanwhile, at the table'),
      { wait: 60 },
      ...cue('Meanwhile, at the table', 2),
      { wait: 60 },
      ...CREW.filter((id) => id !== 'cookie').map((id) => ({ place: id, room: HOMES[id], at: SPOTS[id] })),
      { back: true },
      talk('firstLook', 'nana'),
      talk('whereFrom', 'record'),
      talk('thePlan', 'clue'),
    ],
  },
};
