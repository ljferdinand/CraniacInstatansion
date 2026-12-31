/**
 * What can happen in Slack Harbor in any run, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions
 * come first.
 */
import type { Cond, Rule, Step } from '../../format/types.ts';
import type { Reader } from '../../script/use.ts';
import { partingWords } from '../wins.ts';
import { KIDS, PYM, any, at, flag, has, lost, on, open, pair, state, talk, when } from './script.ts';

const { cue } = open('story');

/** Back to the music there was before a scene brought its own: the room's, or the noise of the drain. */
export const resume: Step[] = [{ if: [flag('gurgling')], then: [{ tune: 'gurgle' }], else: [{ tune: null }] }];

const VERBS: Record<string, string> = {
  whatis: 'What is', read: 'Read', push: 'Push', pull: 'Pull', open: 'Open', close: 'Close', use: 'Use', pickup: 'Pick up', turnon: 'Turn on', turnoff: 'Turn off', unlock: 'Unlock', walk: 'Walk to', fix: 'Fix',
};
/** Rules that only say something, from one of the scripts: what it calls a thing, and the verbs that get an answer, those with the same one together. */
export const saying = (cue: Reader['cue']) => (thing: string, name: string, ...groups: string[]): Rule[] =>
  groups.flatMap((g) => any(g, thing, ...cue(`${g.split(' ').map((v) => VERBS[v]).join(' / ')}: ${name}`)));
const says = saying(cue);
const refuses = (thing: string, name: string): Rule[] => [pair('give', '*', thing, ...cue(`Give: anything to ${name}`)), pair('use', '*', thing, ...cue(`Use: anything with ${name}`))];

// ---- Getting the sea back ----

/** What it says on the plaque: a light for it to come home by, a ferry that floats, and everybody asked. */
const ready: Cond[] = ['lampLit', 'ferryFixed', 'seaFree', 'belowCalm'].map((f) => flag(f));
/** What the kids say once the last of the four is done. */
export const tally: Step = { if: ready, then: cue('Everything on the plaque is done') };

const goHome: Step[] = [
  { place: 'doubt', room: 'pier', at: { x: 100, y: 118, face: 'N' } },
  { place: 'shell', room: 'pier', at: { x: 152, y: 122, face: 'N' } },
  { place: 'deal', room: 'pier', at: { x: 196, y: 116, face: 'N' } },
  { cut: 'pier', x: 160 },
  ...cue('The good ending'),
  { hush: true },
  { wait: 90 },
  ...cue('The good ending', 2),
  { state: 'tide', to: 1 },
  { wait: 90 },
  { state: 'tide', to: 2 },
  ...cue('The good ending', 3),
  { wait: 60 },
  { state: 'tide', to: 3 },
  { tune: 'homeward' },
  ...cue('The good ending', 4),
  { cut: 'pier', x: 320 },
  { wait: 60 },
  ...cue('The good ending', 5),
  { cut: 'pier', x: 160 },
  talk('lookBack', 'doubt'),
  talk('lookBack', 'deal'),
  ...partingWords,
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [
    { wait: 60 },
    ...cue('The good ending', 6, { as: 'theEnd', blanks: { them: gone } }),
  ] })),
  ...cue('The good ending', 7, { as: 'theEnd' }),
];
const ring = 'push pull use';
/** Ringing the bell when it's time, or when there's nobody to hold the ladder. High Tide has its own idea about any other time. */
export const ringing: Rule[] = [
  ...any(ring, 'bell', ...cue('Ringing the bell, with only one kid left')).map((r) => when([flag('alone')], r)),
  ...any(ring, 'bell', ...goHome).map((r) => when(ready, r)),
];

// ---- Getting around ----

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];
const door = (thing: string, room: string, x: number, face: 'N' | 'S' | 'E' | 'W', y = 114): Rule => on('walk', thing, { goto: room, at: { x, y, face } }, ...comeIn);

const doors: Rule[] = [
  door('toTown', 'street', 56, 'E'),
  door('toPier', 'pier', 56, 'E'),
  door('toLight', 'lightRoom', 64, 'E'),
  door('lightOut', 'pier', 424, 'W'),
  door('chowderDoor', 'chowder', 60, 'E'),
  door('chowderOut', 'street', 92, 'S', 110),
  door('officeDoor', 'office', 60, 'E'),
  door('officeOut', 'street', 204, 'S', 110),
  door('shopDoor', 'shop', 60, 'E'),
  door('shopOut', 'street', 316, 'S', 110),
  door('arcadeDoor', 'arcade', 60, 'E'),
  door('arcadeOut', 'street', 428, 'S', 110),
  when([flag('gateOpen')], door('harborGate', 'harborFloor', 56, 'E')),
  on('walk', 'harborGate', ...cue('Walk to: harbor gate')),
  door('ladderUp', 'pier', 316, 'S', 112),
  when([flag('mudCrossed')], door('deepMud', 'deep', 60, 'E', 116)),
  on('walk', 'deepMud', ...cue('Walk to: deep mud')),
  door('deepOut', 'harborFloor', 568, 'W', 116),

  when([flag('gateOpen')], on('whatis', 'harborGate', ...cue('What is: harbor gate, once it is open'))),
  when([flag('gateOpen')], on('open', 'harborGate', ...cue('Open: harbor gate, once it is open'))),
  ...says('harborGate', 'harbor gate', 'whatis', 'open', 'read', 'push pull'),
  when([flag('gateOpen')], pair('unlock', 'harborGate', '*', ...cue('Unlock: harbor gate with anything, once it is open'))),
  pair('unlock', 'harborGate', '*', ...cue('Unlock: harbor gate with anything')),
  pair('use', '*', 'harborGate', ...cue('Use: anything with harbor gate')),
  when([flag('mudCrossed')], on('whatis', 'deepMud', ...cue('What is: deep mud, once there is a path'))),
  ...says('deepMud', 'deep mud', 'whatis'),
  pair('use', '*', 'deepMud', ...cue('Use: anything with deep mud')),
  ...says('toLight', 'way to the lighthouse', 'whatis'),
  ...says('chowderDoor', 'Chowder House', 'whatis'),
  ...says('officeDoor', 'harbor office', 'whatis', 'read'),
  ...says('shopDoor', 'gift shop', 'whatis'),
  ...says('arcadeDoor', 'arcade', 'whatis'),
  ...says('#way', 'any way out', 'whatis', 'read', 'open'),
];

// ---- The pier ----

const onThePier: Rule[] = [
  when(ready, on('whatis', 'bell', ...cue('What is: harbor bell, once it is time'))),
  ...says('bell', 'harbor bell', 'whatis', 'read'),
  ...any(ring, 'bell', ...cue('Push / Pull / Use: harbor bell, too soon')),
  // What the plaque still asks for, so that nobody has to keep a list.
  ...['whatis', 'read'].map((verb) => on(verb, 'plaque',
    ...cue('What is / Read: plaque'),
    { if: [flag('lampLit', false)], then: cue('What is / Read: plaque', 2), else: cue('What is / Read: plaque', 3) },
    { if: [flag('ferryFixed', false)], then: cue('What is / Read: plaque', 4), else: cue('What is / Read: plaque', 5) },
    { if: [flag('seaFree', false)], then: cue('What is / Read: plaque', 6), else: cue('What is / Read: plaque', 7) },
    { if: [flag('belowCalm', false)], then: cue('What is / Read: plaque', 8), else: cue('What is / Read: plaque', 9) })),
  ...says('townSign', 'town sign', 'whatis', 'read', 'push pull fix'),
  ...says('complaints', 'complaint box', 'whatis', 'read', 'open', 'push pull use'),
  ...says('booth', 'ticket booth', 'whatis', 'read', 'open'),
  ...says('spareHat', 'spare hat', 'whatis', 'read', 'pickup use'),
  ...says('flagpole', 'flagpole', 'whatis', 'read', 'push pull use'),
  ...says('nest', 'nest', 'whatis', 'read', 'open pickup push pull use'),
  ...refuses('nest', 'nest'),
  ...says('lobsterPot', 'lobster pot', 'whatis', 'pull', 'open'),
  ...says('lighthouse', 'lighthouse', 'whatis'),
  ...says('moon', 'moon', 'whatis', 'pickup', 'push pull'),
  ...says('flats', 'where the sea was', 'whatis', 'use'),

  ...any('whatis', 'captain', ...cue('What is: Captain Lull'), talk('notice', 'captain'), talk('small', 'captain')),
  ...refuses('captain', 'Captain Lull'),
  ...any('whatis', 'gull', ...cue('What is: Gerald'), talk('notice', 'gull'), talk('small', 'gull')),
  ...refuses('gull', 'Gerald'),
  ...says('gull', 'Gerald', 'push pull', 'pickup'),
];

// ---- In town ----

const inTown: Rule[] = [
  ...says('mailbox', 'mailbox', 'whatis', 'read', 'open'),
  pair('use', '*', 'mailbox', ...cue('Use: anything with mailbox')),
  ...says('chowderWindow', 'Chowder House window', 'whatis'),
  ...says('newsBox', 'newspaper box', 'whatis', 'read', 'open pull use'),
  ...says('noticeBoard', 'notice board', 'whatis', 'read', 'pickup'),
  ...says('shopWindow', 'gift shop window', 'whatis'),
  ...says('streetLamp', 'street lamp', 'whatis', 'turnoff'),
  ...says('footprints', 'wet footprints', 'whatis', 'read', 'use push'),

  ...says('pot', 'chowder pot', 'whatis', 'open', 'use'),
  ...says('pot', 'chowder pot', 'read'),
  ...refuses('pot', 'chowder pot'),
  ...says('menuBoard', 'menu', 'whatis', 'read'),
  when([state('iceChest', 0)], on('open', 'iceChest', { state: 'iceChest', to: 1 }, ...cue('Open: ice chest, while shut'))),
  when([state('iceChest', 1)], on('close', 'iceChest', { state: 'iceChest', to: 0 })),
  ...says('iceChest', 'ice chest', 'whatis', 'read'),
  ...says('porthole', 'porthole', 'whatis', 'open'),
  ...says('chowderCounter', 'counter', 'whatis'),
  ...any('whatis', 'dot', ...cue('What is: Dot'), talk('notice', 'dot'), talk('small', 'dot')),
  ...refuses('dot', 'Dot'),

  ...says('snowGlobe', 'snow globe', 'whatis', 'read', 'pickup', 'push pull use'),
  ...says('seaJars', 'jars', 'whatis', 'read', 'open pickup'),
  ...says('salesSign', 'sign in the gift shop', 'whatis', 'read'),
  ...says('register', 'cash register', 'whatis', 'open push use'),
  ...says('cardRack', 'rack of cards', 'whatis', 'read', 'pickup push'),
  ...says('shopCounter', 'counter in the gift shop', 'whatis'),
  ...any('whatis', 'tidewell', ...cue('What is: Mr. Tidewell'), talk('small', 'tidewell')),
  ...refuses('tidewell', 'Mr. Tidewell'),

  ...says('harborBook', 'harbor book', 'whatis', 'read', 'use'),
  ...says('tideTable', 'tide table', 'whatis', 'read'),
  ...says('officeWindow', 'office window', 'whatis'),
  when([at('pym', 'office')], on('whatis', 'keyRack', ...cue('What is: rack, Mr. Pym in the office'))),
  ...says('keyRack', 'rack', 'whatis', 'read', 'pickup'),
  ...says('lostDrawer', 'lost and found', 'whatis', 'read', 'open pull'),
  ...refuses('lostDrawer', 'lost and found'),
  ...says('desk', 'desk', 'whatis', 'open'),
  ...any('whatis', 'pym', ...cue('What is: Mr. Pym'), talk('notice', 'pym'), talk('small', 'pym')),
  ...refuses('pym', 'Mr. Pym'),

  ...says('owl', 'mechanical owl', 'whatis', 'read', 'push pull use turnon', 'open'),
  ...says('photoBooth', 'photo booth', 'whatis', 'read', 'use open'),
  ...says('claw', 'claw machine', 'whatis', 'read', 'push pull use'),
  ...refuses('claw', 'claw machine'),
  ...says('gumMachine', 'gumball machine', 'whatis', 'read', 'push pull use'),
  ...says('prizeDrawer', 'prize drawer', 'whatis', 'open pull'),
];

// ---- The lighthouse ----

const upTheLight: Rule[] = [
  when([flag('lampLit')], on('whatis', 'lens', ...cue('What is: great lamp, once it is lit'))),
  when([flag('lampLit')], on('turnoff', 'lens', ...cue('Turn off: great lamp, once it is lit'))),
  when([flag('lampLit')], on('turnon', 'lens', ...cue('Turn on: great lamp, once it is lit'))),
  ...says('lens', 'great lamp', 'whatis', 'read', 'turnon push use'),
  pair('use', '*', 'lens', ...cue('Use: anything with great lamp')),
  ...says('raincoat', 'raincoat', 'whatis', 'open pickup pull'),
  ...says('logBook', 'log', 'whatis', 'read'),
  ...says('telescope', 'telescope', 'whatis', 'use'),
  ...says('townView', 'view of the town', 'whatis'),
  ...says('dryView', 'view of the harbor', 'whatis'),
  ...any('whatis', 'wren', ...cue('What is: Wren'), talk('notice', 'wren'), talk('small', 'wren')),
  ...refuses('wren', 'Wren'),
];

// ---- Where the sea was ----

const below: Rule[] = [
  when([flag('ferryFixed')], on('whatis', 'hole', ...cue('What is: hole in the ferry, once it is patched'))),
  ...says('hole', 'hole in the ferry', 'whatis', 'open use'),
  when([flag('ferryFixed')], pair('fix', 'hole', '*', ...cue('Fix: hole in the ferry with anything, once it is patched'))),
  pair('fix', 'hole', '*', ...cue('Fix: hole in the ferry with anything')),
  pair('use', '*', 'hole', ...cue('Use: anything with hole in the ferry')),
  ...says('ferryHull', 'ferry', 'whatis', 'read', 'push'),
  ...says('sandwich', 'sandwich', 'whatis', 'read', 'pickup pull use'),
  ...says('stillPool', 'still pool', 'whatis', 'read', 'use push'),
  when([state('seaChest', 0)], on('open', 'seaChest', { state: 'seaChest', to: 1 }, ...cue('Open: sea chest, while shut'))),
  when([state('seaChest', 1)], on('close', 'seaChest', { state: 'seaChest', to: 0 })),
  ...says('seaChest', 'sea chest', 'whatis', 'read'),
  ...says('rowboat', 'rowboat', 'whatis', 'read', 'use', 'push pull'),
  ...says('mudSign', 'mud sign', 'whatis', 'read'),
  ...any('whatis', 'diver', ...cue('What is: the Diver'), talk('notice', 'diver'), talk('small', 'diver')),
  ...refuses('diver', 'the Diver'),
  ...says('diver', 'the Diver', 'push pull'),

  ...says('chain', 'chain', 'whatis', 'read', 'pull', 'push', 'open use'),
  ...says('chainTag', 'tag', 'whatis read', 'pickup pull'),
  ...says('bones', 'bones', 'whatis', 'push pickup'),
  ...says('seaWall', 'the rest of the sea', 'whatis', 'push'),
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

export const rules: Rule[] = [...doors, ...ringing, ...onThePier, ...inTown, ...upTheLight, ...below, ...kids, ...otherwise];

/** He's back where he always is. */
export const pymHome: Step[] = [{ state: 'keyRack', to: 0 }, { place: 'pym', room: 'office', at: PYM }];
export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ...cue('Pick up: something already carried')));
