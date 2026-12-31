/**
 * What can happen at Station Zero in any run, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions
 * come first.
 */
import type { Cond, Rule, Step } from '../../format/types.ts';
import type { Reader } from '../../script/use.ts';
import { partingWords } from '../wins.ts';
import { CREW, KIDS, SPOTS, any, at, flag, has, lost, on, open, pair, state, talk, when } from './script.ts';

const { cue } = open('story');

/** Back to the music there was before a scene brought its own: the room's, or the noise of the drill. */
export const resume: Step[] = [{ if: [flag('shaking')], then: [{ tune: 'drilling' }], else: [{ tune: null }] }];

const VERBS: Record<string, string> = {
  whatis: 'What is', read: 'Read', push: 'Push', pull: 'Pull', open: 'Open', close: 'Close', use: 'Use', pickup: 'Pick up', turnon: 'Turn on', turnoff: 'Turn off', unlock: 'Unlock', walk: 'Walk to', fix: 'Fix',
};
/** Rules that only say something, from one of the scripts: what it calls a thing, and the verbs that get an answer, those with the same one together. */
export const saying = (cue: Reader['cue']) => (thing: string, name: string, ...groups: string[]): Rule[] =>
  groups.flatMap((g) => any(g, thing, ...cue(`${g.split(' ').map((v) => VERBS[v]).join(' / ')}: ${name}`)));
const says = saying(cue);
const gathered = flag('gathered');
const wait = (n: number): Step => ({ wait: n });

// ---- Who it is ----

/** The five things that the house rules ask for. */
export const LIST = ['lockerOpen', 'powerOn', 'radioWorks', 'tunnelOpen', 'hatchOpen'];
export const ready: Cond[] = LIST.map((f) => flag(f));
/** What the kids say once the last of the five is done. */
export const tally: Step = { if: ready, then: cue('Everything on the list is done') };

/** Everybody who is awake, in a line, with the kids in the gaps in front. */
export const lineUp: Step[] = [
  ...CREW.map((id): Step => ({ place: id, room: 'mess', at: SPOTS[id] })),
  ...KIDS.map((id, i): Step => ({ place: id, room: 'mess', at: { x: [176, 224, 272][i], y: 126, face: 'N' } })),
];
/** Out in the snow, to wave at the plane. */
export const waving: Step[] = [
  ...CREW.map((id, i): Step => ({ place: id, room: 'outside', at: { x: 336 + 32 * i, y: 112, face: 'S' } })),
  ...KIDS.map((id, i): Step => ({ place: id, room: 'outside', at: { x: 384 + 40 * i, y: 126, face: 'S' } })),
];
export const goHome: Step[] = [
  ...cue('Going home'),
  talk('lookBack', 'clue'),
  talk('lookBack', 'record'),
  ...partingWords,
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [wait(60), ...cue('Going home', 2, { as: 'theEnd', blanks: { them: gone } })] })),
  ...cue('Going home', 3, { as: 'theEnd' }),
];
const morning: Step[] = [...waving, { state: 'plane', to: 1 }, { cut: 'outside', x: 432 }, { tune: 'daybreak' }, wait(60)];

const outItGoes: Step[] = [
  { hush: true },
  ...cue('The good ending, when it has to go'),
  wait(60),
  ...cue('The good ending, when it has to go', 2),
  wait(60),
  ...cue('The good ending, when it has to go', 3),
  { hide: '$extra' },
  { cut: 'boots', x: 160 },
  wait(60),
  ...cue('The good ending, when it has to go', 4),
  wait(120),
  ...cue('The good ending, when it has to go', 5),
  ...morning,
  { hide: '$extra' },
  ...cue('The good ending, when it has to go', 6),
  ...goHome,
];
const inItComes: Step[] = [
  { hush: true },
  ...cue('The good ending, when it can stay'),
  wait(60),
  ...cue('The good ending, when it can stay', 2),
  wait(90),
  ...cue('The good ending, when it can stay', 3),
  { tune: 'daybreak' },
  wait(60),
  ...cue('The good ending, when it can stay', 4),
  wait(60),
  ...cue('The good ending, when it can stay', 5),
  ...morning,
  ...cue('The good ending, when it can stay', 6),
  ...goHome,
];
export const isNice = (is = true): Cond => flag('isNice', is);
/** Getting it right. The bad endings that come of getting it wrong put these first. */
export const rightly: Rule[] = [
  when([gathered, isNice(false)], on('push', '$extra', ...outItGoes)),
  when([gathered, isNice()], on('pull', '$extra', ...inItComes)),
];

const ring = 'push pull use';
const gong: Rule[] = [
  ...any(ring, 'gong', ...cue('Ringing the gong, once everybody is here')).map((r) => when([gathered], r)),
  ...any(ring, 'gong', ...cue('Ringing the gong, with only one kid left')).map((r) => when([flag('alone')], r)),
  ...any(ring, 'gong', ...cue('Ringing the gong, with the drill going')).map((r) => when([flag('drillOn')], r)),
  ...any(ring, 'gong',
    { hush: true },
    ...cue('Ringing the gong'),
    ...lineUp,
    { set: 'gathered', to: true },
    { cut: 'mess', x: 224 },
    { tune: 'whoIsIt' },
    wait(60),
    ...cue('Ringing the gong', 2),
    wait(60),
    ...cue('Ringing the gong', 3)).map((r) => when(ready, r)),
  ...any(ring, 'gong', ...cue('Ringing the gong, too soon')),
];

// ---- Getting around ----

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];
const door = (thing: string, room: string, x: number, face: 'N' | 'S' | 'E' | 'W', y = 114): Rule => on('walk', thing, { goto: room, at: { x, y, face } }, ...comeIn);

const doors: Rule[] = [
  when([gathered], on('walk', '#way', ...cue('Leaving, once everybody is here'))),
  door('messOut', 'corridor', 36, 'S', 110),
  door('messDoor', 'mess', 60, 'E'),
  door('radioDoor', 'radio', 60, 'E'),
  door('radioOut', 'corridor', 108, 'S', 110),
  door('labDoor', 'lab', 60, 'E'),
  door('labOut', 'corridor', 204, 'S', 110),
  when([flag('powerOn')], door('bunkDoor', 'bunks', 60, 'E')),
  on('walk', 'bunkDoor', ...cue('Walk to: bunk room, with no power')),
  door('bunksOut', 'corridor', 356, 'S', 110),
  door('bootDoor', 'boots', 60, 'E'),
  door('bootsOut', 'corridor', 424, 'S', 110),
  door('airlock', 'outside', 56, 'E'),
  door('toBoots', 'boots', 288, 'W', 116),
  when([flag('tunnelOpen')], door('iceDoor', 'tunnel', 56, 'E')),
  on('walk', 'iceDoor', ...cue('Walk to: tunnel mouth')),
  door('tunnelOut', 'outside', 256, 'S', 110),

  when([flag('powerOn', false)], on('whatis', 'bunkDoor', ...cue('What is: bunk room, with no power'))),
  ...says('bunkDoor', 'bunk room', 'whatis'),
  ...any('open push pull', 'bunkDoor', ...cue('Open / Push / Pull: bunk room, with no power')).map((r) => when([flag('powerOn', false)], r)),
  when([flag('tunnelOpen')], on('whatis', 'iceDoor', ...cue('What is: tunnel mouth, once it is open'))),
  ...says('iceDoor', 'tunnel mouth', 'whatis'),
  when([flag('tunnelOpen', false)], pair('use', '*', 'iceDoor', ...cue('Use: anything with tunnel mouth'))),
  ...says('messDoor', 'mess hall', 'whatis'),
  ...says('radioDoor', 'radio room', 'whatis'),
  ...says('labDoor', 'laboratory', 'whatis'),
  ...says('bootDoor', 'boot room', 'whatis'),
  ...says('airlock', 'outside door', 'whatis', 'read'),
  ...says('#way', 'any way out', 'whatis', 'read', 'open'),
];

// ---- The mess hall ----

/** Somebody who is only looked at, or who won't take things. */
const person = (id: string, name: string): Rule[] => [
  when([gathered], on('whatis', id, ...cue('What is: somebody in the line'), talk('small', id))),
  on('whatis', id, ...cue(`What is: ${name}`), talk('notice', id), talk('small', id)),
  ...says(id, name, 'read'),
  ...['give', 'use'].map((verb) => pair(verb, '*', id, ...cue(`Give / Use: anything to ${name}`))),
];

const inTheMess: Rule[] = [
  // What the house rules still ask for, so that nobody has to keep a list.
  ...['whatis', 'read'].map((verb) => on(verb, 'chart',
    ...cue('What is / Read: house rules'),
    ...LIST.map((f, i): Step => ({ if: [flag(f, false)], then: cue('What is / Read: house rules', 2 + 2 * i), else: cue('What is / Read: house rules', 3 + 2 * i) })),
    ...cue('What is / Read: house rules', 12))),
  when(ready, on('whatis', 'gong', ...cue('What is: dinner gong, once it is time'))),
  ...says('gong', 'dinner gong', 'whatis', 'read'),
  ...says('freezer', 'walk-in freezer', 'whatis', 'read', 'open use pull'),
  ...says('stove', 'stove', 'whatis', 'read', 'open use turnon'),
  when([state('cupboard', 0)], on('open', 'cupboard', { state: 'cupboard', to: 1 }, ...cue('Open: cupboard, while shut'))),
  when([state('cupboard', 1)], on('close', 'cupboard', { state: 'cupboard', to: 0 })),
  ...says('cupboard', 'cupboard', 'whatis', 'read'),
  ...says('compactor', 'trash compactor', 'whatis', 'read', 'open push turnon'),
  ...['use', 'give'].map((verb) => pair(verb, '*', 'compactor', ...cue('Use / Give: anything with trash compactor'))),
  ...says('plates', 'twelve plates', 'whatis', 'read', 'pickup push pull'),
  ...says('crossword', 'crossword', 'whatis', 'read', 'use fix pickup'),
  ...says('messTable', 'dinner table', 'whatis'),
  ...says('messWindow', 'window', 'whatis', 'open'),
  ...says('thermostat', 'thermostat', 'whatis', 'read', 'push pull turnon use'),
  ...person('cookie', 'Cookie'),
];

// ---- The hall, and the rooms off it ----

const inside: Rule[] = [
  ...says('callBox', 'call box', 'whatis', 'read', 'push use turnon'),
  ...says('vending', 'vending machine', 'whatis', 'read', 'push pull use'),
  ...says('vent', 'air vent', 'whatis', 'read', 'open pull use'),
  ...says('dish', 'dinner dish', 'whatis', 'read', 'pickup'),
  ...says('photo', 'crew photo', 'whatis', 'read', 'pickup'),
  when([flag('hatchOpen')], on('whatis', 'hatch', ...cue('What is: little hatch, once it is open'))),
  when([flag('hatchOpen')], on('read', 'hatch', ...cue('Read: little hatch, once it is open'))),
  ...any('open push pull use', 'hatch', ...cue('Open / Push / Pull / Use: little hatch')).map((r) => when([flag('hatchOpen', false)], r)),
  ...says('hatch', 'little hatch', 'whatis', 'read'),
  ...['use', 'give'].map((verb) => when([flag('hatchOpen', false)], pair(verb, '*', 'hatch', ...cue('Use / Give: anything with little hatch')))),
  ...says('alarm', 'head-count alarm', 'whatis', 'read', 'push pull use'),
  ...any('whatis', 'admiral', ...cue('What is: the Admiral'), talk('small', 'admiral')),
  pair('give', '*', 'admiral', ...cue('Give: anything to the Admiral')),
  pair('use', '*', 'admiral', ...cue('Use: anything with the Admiral')),
  ...says('admiral', 'the Admiral', 'push pull', 'pickup', 'read'),

  when([flag('radioWorks')], on('whatis', 'radioSet', ...cue('What is: big radio, once it works'))),
  when([flag('radioWorks')], on('read', 'radioSet', ...cue('Read: big radio, once it works'))),
  ...any('turnon push use', 'radioSet', ...cue('Turn on / Push / Use: big radio')).map((r) => when([flag('radioWorks', false)], r)),
  ...says('radioSet', 'big radio', 'whatis', 'read'),
  when([flag('radioWorks')], pair('fix', 'radioSet', '*', ...cue('Fix: big radio with anything, once it works'))),
  pair('use', '*', 'radioSet', ...cue('Use / Fix: anything with big radio')),
  pair('fix', 'radioSet', '*', ...cue('Use / Fix: anything with big radio')),
  ...says('mike', 'microphone', 'whatis', 'read', 'use turnon push pickup'),
  ...says('worldMap', 'map of the world', 'whatis', 'read'),
  ...says('clocks', 'row of clocks', 'whatis', 'read'),
  ...says('tapeShelf', 'shelf of tapes', 'whatis', 'read', 'use turnon pickup'),
  ...person('sparks', 'Sparks'),

  ...says('coreRack', 'ice cores', 'whatis', 'read', 'pickup open use'),
  ...says('oldAir', 'oldest ice', 'whatis', 'read', 'open push pull use'),
  ...says('microscope', 'microscope', 'whatis', 'use read'),
  ...says('samples', 'sample tray', 'whatis', 'read', 'pickup open'),
  ...says('calendar', 'calendar', 'whatis', 'read'),
  ...says('cabinet', 'locked cabinet', 'whatis', 'read', 'open push pull use'),
  ...person('vesper', 'Dr. Vesper'),

  ...says('sleepers', 'night shift', 'whatis', 'read', 'push pull pickup'),
  ...says('bunkTwelve', 'twelfth bunk', 'whatis', 'read', 'use', 'push pull open'),
  ...says('laundry', 'laundry bag', 'whatis', 'read', 'open pull pickup'),
  ...says('nightLight', 'night light', 'whatis', 'turnoff pull'),

  ...says('lockers', 'eleven lockers', 'whatis', 'read', 'open push pull'),
  when([flag('lockerOpen')], on('whatis', 'lockerTwelve', ...cue('What is: twelfth locker, once it is open'))),
  ...any('open push pull', 'lockerTwelve', ...cue('Open / Push / Pull: twelfth locker')).map((r) => when([flag('lockerOpen', false)], r)),
  ...says('lockerTwelve', 'twelfth locker', 'whatis', 'read'),
  when([flag('lockerOpen')], pair('unlock', 'lockerTwelve', '*', ...cue('Unlock: twelfth locker with anything, once it is open'))),
  pair('unlock', 'lockerTwelve', '*', ...cue('Unlock / Use: twelfth locker with anything')),
  pair('use', '*', 'lockerTwelve', ...cue('Unlock / Use: twelfth locker with anything')),
  when([at('bly', 'boots')], on('whatis', 'cage', ...cue('What is: supply cage, Commander Bly in the way'))),
  ...says('cage', 'supply cage', 'whatis', 'read', 'pickup open pull'),
  ...says('cageSign', 'sign in the boot room', 'whatis', 'read'),
  ...says('parka', 'spare parka', 'whatis', 'read', 'open pickup pull'),
  ...person('bly', 'Commander Bly'),
];

// ---- Out on the ice, and under it ----

const onTheIce: Rule[] = [
  ...says('pole', 'South Pole', 'whatis', 'read', 'push pull use'),
  ...says('poleTop', 'top of the Pole', 'whatis', 'read', 'pickup pull push use'),
  ...says('snowman', 'snowman', 'whatis', 'read', 'use push pull'),
  ...says('snowcat', 'snow tractor', 'whatis', 'read', 'open pull use'),
  ...['whatis', 'turnoff'].map((verb) => when([flag('powerOn')], on(verb, 'generator', ...cue(`${VERBS[verb]}: generator, once it runs`)))),
  ...any('turnon push pull', 'generator', ...cue('Turn on / Push / Pull: generator, once it runs')).map((r) => when([flag('powerOn')], r)),
  ...says('generator', 'generator', 'whatis', 'read', 'turnon push pull'),
  when([flag('powerOn')], pair('fix', 'generator', '*', ...cue('Fix: generator with anything, once it runs'))),
  pair('use', '*', 'generator', ...cue('Use / Fix: anything with generator')),
  pair('fix', 'generator', '*', ...cue('Use / Fix: anything with generator')),
  when([state('crate', 0)], on('open', 'crate', { state: 'crate', to: 1 }, ...cue('Open: airdrop crate, while shut'))),
  when([state('crate', 1)], on('close', 'crate', { state: 'crate', to: 0 })),
  ...says('crate', 'airdrop crate', 'whatis', 'read'),
  ...says('crevasse', 'crack in the ice', 'whatis', 'read', 'use push'),
  ...['use', 'give'].map((verb) => pair(verb, '*', 'crevasse', ...cue('Use / Give: anything with crack in the ice'))),
  ...says('guideRope', 'guide rope', 'whatis', 'read', 'use push pull'),
  ...says('sky', 'southern lights', 'whatis', 'push pull pickup'),
  ...person('gasket', 'Gasket'),

  ...says('drill', 'big drill', 'whatis', 'read', 'turnon push use', 'turnoff pull'),
  ...says('gauge', 'depth gauge', 'whatis', 'read'),
  ...says('hollow', 'hollow in the ice', 'whatis', 'read', 'use push'),
  ...person('auger', 'Mr. Auger'),
];

// ---- Kids ----

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Give: something carried to a friend')),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Use: something carried with a friend')),
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('push', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  on('pull', '#kid', ...cue('Pull: a friend')),
];

/** Nothing special: wrong answers still earn a joke. */
const otherwise: Rule[] = [
  on('whatis', '*', ...cue('What is: anything')),
  ...says('#item', 'something carried', 'push pull'),
  // Nobody guesses by accident.
  ...any('push pull', '#person', ...cue('Not sure enough')).map((r) => when([gathered], r)),
  ...says('#person', 'a person', 'push pull'),
  on('push', '*', talk('noPush')),
  on('pull', '*', talk('noPush')),
  ...says('#person', 'a person', 'pickup'),
  ...says('#item', 'something carried', 'pickup'),
  on('pickup', '*', talk('noPickup')),
  ...says('#person', 'a person', 'open'),
  on('open', '*', talk('noOpen')),
  ...says('*', 'anything', 'close', 'read', 'unlock'),
  pair('unlock', '*', '*', ...cue('Unlock: anything with anything')),
  ...says('#person', 'a person', 'fix'),
  on('fix', '*', talk('noFix')),
  pair('fix', '*', '*', ...cue('Fix: anything with anything')),
  ...says('#person', 'a person', 'turnon'),
  ...says('*', 'anything', 'turnon', 'turnoff'),
  on('give', '*', ...cue('Give: anything')),
  pair('give', '*', '*', talk('noGive')),
  ...says('*', 'anything', 'use'),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [...rightly, ...gong, ...doors, ...inTheMess, ...inside, ...onTheIce, ...kids, ...otherwise];

/** She's back where she always is. */
export const blyHome: Step[] = [{ state: 'cage', to: 0 }, { place: 'bly', room: 'boots', at: SPOTS.bly }];
export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ...cue('Pick up: something already carried')));
