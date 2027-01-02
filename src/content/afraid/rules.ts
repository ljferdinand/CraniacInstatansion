/**
 * What can happen at Tender Machines in any run, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions
 * come first.
 */
import type { Cond, Rule, Step } from '../../format/types.ts';
import type { Reader } from '../../script/use.ts';
import { put } from '../trouble.ts';
import { partingWords } from '../wins.ts';
import { KIDS, NOTES, any, flag, has, kid, lost, noteFound, noteLeft, on, open, pair, state, talk, when } from './script.ts';

const { cue } = open('story');

/** Back to the music there was before a scene brought its own: the room's, or whatever is being so nice. */
export const resume: Step[] = [{ if: [flag('humming')], then: [{ tune: 'golden' }], else: [{ tune: null }] }];

const VERBS: Record<string, string> = {
  whatis: 'What is', read: 'Read', push: 'Push', pull: 'Pull', open: 'Open', close: 'Close', use: 'Use', pickup: 'Pick up', turnon: 'Turn on', turnoff: 'Turn off', unlock: 'Unlock', walk: 'Walk to', thank: 'Thank',
};
/** Several verbs, as they are written in the titles of scenes. */
export const titled = (verbs: string) => verbs.split(' ').map((v) => VERBS[v]).join(' / ');
/** Rules that only say something, from one of the scripts: what it calls a thing, and the verbs that get an answer, those with the same one together. */
export const saying = (cue: Reader['cue']) => (thing: string, name: string, ...groups: string[]): Rule[] =>
  groups.flatMap((g) => any(g, thing, ...cue(`${titled(g)}: ${name}`)));
const says = saying(cue);
const refuses = (thing: string, name: string): Rule[] => [pair('give', '*', thing, ...cue(`Give: anything to ${name}`)), pair('use', '*', thing, ...cue(`Use: anything with ${name}`))];
const refusesBoth = (thing: string, name: string): Rule[] => ['use', 'give'].map((v) => pair(v, '*', thing, ...cue(`Use / Give: anything with ${name}`)));

// ---- Saying hello ----

/** What the notes on the case ask for: power, the key, and nobody else on the line. */
const TASKS = ['relicOn', 'founderListens', 'cradleCalm'];
/** All of it is done. */
export const ready: Cond[] = TASKS.map((f) => flag(f));
/** Only these of the three are done. */
const only = (...done: string[]): Cond[] => TASKS.map((f) => flag(f, done.includes(f)));
/** Somebody comes in, and isn't there. */
const someone: Step[] = [
  { cut: 'lobby', x: 160 },
  { wait: 60 },
  { state: 'doorway', to: 1 },
  ...cue('One thing on the notes is done'),
  { state: 'doorway', to: 0 },
  { wait: 30 },
  ...cue('One thing on the notes is done', 2),
  { back: true },
  ...cue('One thing on the notes is done', 3),
];
/**
 * What happens as each of the three gets done. The night has somebody else in it, and everybody slowly works out who: whoever is playing. All of it hangs on flags that
 * were there anyway, so there's nothing more to prove.
 */
export const tally: Step = {
  if: ready, then: cue('Everything on the notes is done'),
  else: TASKS.flatMap((f): Step[] => [{ if: only(f), then: someone }, { if: only(...TASKS.filter((t) => t !== f)), then: cue('Two things on the notes are done') }]),
};

const toLobby: Step[] = [
  put('hope', 'lobby', 176, 122, 'E'), put('fear', 'lobby', 200, 126, 'E'), put('pip', 'lobby', 236, 116, 'W'),
  { cut: 'lobby', x: 220 },
];
const toBarn: Step[] = [put('hope', 'barn', 148, 118, 'E'), put('fear', 'barn', 176, 122, 'E'), put('pal', 'barn', 236, 116, 'W'), { cut: 'barn', x: 160 }];
/** Nothing that was started tonight goes on without them. */
const allQuiet: Step[] = [{ set: 'switchOn', to: false }, { set: 'humming', to: false }, { rewind: 'switchClock' }, { state: 'bigSwitch', to: 0 }];

/** Pip stops looking at anybody in the picture. */
const lookOut: Step[] = [{ wait: 30 }, { face: 'pip', to: 'S' }, { wait: 60 }];

/** Pip says what the computer said in 1987, and stays behind with the guest book. */
const sayHello: Step[] = [
  ...allQuiet,
  ...toLobby,
  { hush: true },
  ...cue('The good ending'),
  { if: [flag('thankedPip')], then: cue('The good ending', 2) },
  put('guard', 'lobby', 268, 116, 'W'),
  { wait: 60 },
  ...cue('The good ending', 3),
  ...partingWords,
  ...cue('The good ending', 4),
  { state: 'relic', to: 2 },
  { wait: 60 },
  { tune: 'homeward' },
  ...toBarn,
  { wait: 90 },
  {
    if: [flag('lostOne')],
    then: (['hope', 'fear'] as const).map((k): Step => ({ if: [flag(lost(k))], then: cue('The good ending', 6, { blanks: { them: k } }) })),
    else: cue('The good ending', 5),
  },
  { wait: 60 },
  talk('lookBack', 'hope'),
  talk('lookBack', 'fear'),
  ...cue('The good ending', 7),
  put('pip', 'after', 236, 116, 'E'),
  // On the far side of the guest book. In front of it, a wide enough coat hides the last thing there is to do.
  put('guard', 'after', 324, 116, 'W'),
  { cut: 'after', x: 220 },
  { wait: 60 },
  ...cue('The good ending', 8),
  ...lookOut,
  ...cue('The good ending', 9),
  { wait: 60 },
  ...cue('The good ending', 10),
  { back: true },
];
/** With Pip gone, there's one other person who is staying. */
const guardSaysHello: Step[] = [
  ...allQuiet,
  ...toLobby,
  { hush: true },
  { wait: 60 },
  put('guard', 'lobby', 236, 116, 'W'),
  { wait: 60 },
  ...cue('The good ending, with nobody left who is staying'),
  { state: 'relic', to: 2 },
  ...partingWords,
  { tune: 'homeward' },
  ...toBarn,
  { wait: 90 },
  ...cue('The good ending, with nobody left who is staying', 2),
  { wait: 90 },
  ...cue('The good ending, with nobody left who is staying', 3, { as: 'theEnd' }),
];
const typing = 'use turnon push open';
const hello: Rule[] = [
  ...any(typing, 'relic', ...cue('Use: old computer, with only one left')).map((r) => when([flag('alone')], r)),
  ...any(typing, 'relic', ...sayHello).map((r) => when([...ready, kid('pip')], r)),
  ...any(typing, 'relic', ...guardSaysHello).map((r) => when([...ready, flag(lost('pip'))], r)),
  ...any(typing, 'relic', ...cue('Use: old computer, by somebody who is going home')).map((r) => when(ready, r)),
];

// ---- The last page ----

const LEFT = 'What was left in the guest book';
/** What whoever was here before wrote, or else what was there to begin with. */
export const lastPage: Step[] = [NOTES.reduceRight<Step>(
  (rest, verb, i) => ({ if: [flag(noteFound(verb))], then: cue(LEFT, i + 2), else: [rest] }),
  { if: [], then: cue(LEFT) },
)];
const leave = (verb: (typeof NOTES)[number]): Step[] => [
  { set: noteLeft(verb), to: true },
  ...cue(LEFT, NOTES.indexOf(verb) + 2),
  ...cue('Leaving the next one a verb'),
  ...lookOut,
  ...cue('Leaving the next one a verb', 2),
  { wait: 60 },
  ...cue('Leaving the next one a verb', 3),
  put('guard', 'roof', 344, 112, 'N'),
  put('pip', 'roof', 372, 114, 'N'),
  { cut: 'roof', x: 320 },
  { state: 'fireworks', to: 1 },
  { wait: 60 },
  { state: 'fireworks', to: 2 },
  ...cue('Leaving the next one a verb', 4),
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [{ wait: 60 }, ...cue('Leaving the next one a verb', 5, { as: 'theEnd', blanks: { them: gone } })] })),
  ...cue('Leaving the next one a verb', 6, { as: 'theEnd' }),
];
const OTHERS = Object.keys(VERBS).filter((v) => !['whatis', 'read', 'thank'].includes(v));
const PAIRED = ['use', 'give', 'unlock'];
/** What the lobby still has in it once they're home, and what the scripts call it. It's a room of its own, so nothing that was going on in the other one can go on there. */
const STILL_THERE = { lastRelic: 'old computer', lastTree: 'fig tree', lastTablet: 'sign-in tablet' };
/** One is in 2026 with a pen, and two are in a shop. */
const epilogue: Rule[] = [
  on('whatis', 'lastBook', ...cue('What is: guest book, once they are home')),
  on('read', 'lastBook', ...cue('Read: guest book, once they are home'), ...lastPage),
  ...['use', 'give'].map((verb) => pair(verb, '*', 'lastBook', ...cue('Give: something to guest book, once they are home'))),
  ...NOTES.map((verb) => on(verb, 'lastBook', ...leave(verb))),
  ...Object.entries(STILL_THERE).flatMap(([id, name]) => ['whatis', 'read', 'thank'].flatMap((verb) => on(verb, id, ...cue(`${VERBS[verb]}: ${name}`)))),
  on('walk', 'lastWay', ...cue('Walk to: any way out, once they are home')),
  on('whatis', 'lastWay', ...cue('What is: front door')),
  on('read', 'lastWay', ...cue('Read: front door')),
  ...PAIRED.map((verb) => pair(verb, '*', '#after', ...cue('Doing anything else, once they are home'))),
  ...OTHERS.map((verb) => on(verb, '#after', ...cue('Doing anything else, once they are home'))),
  ...PAIRED.map((verb) => pair(verb, '*', '#then', ...cue('The two of them, home again'))),
  ...OTHERS.map((verb) => on(verb, '#then', ...cue('The two of them, home again'))),
];

// ---- Getting around ----

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];
const door = (thing: string, room: string, x: number, face: 'N' | 'S' | 'E' | 'W', y = 114): Rule => on('walk', thing, { goto: room, at: { x, y, face } }, ...comeIn);

const doors: Rule[] = [
  door('toStreet', 'street', 48, 'S', 110),
  door('toLobby', 'lobby', 56, 'E'),
  when([flag('gateOpen')], door('gate', 'floor', 56, 'E')),
  on('walk', 'gate', ...cue('Walk to: security gate')),
  door('toGate', 'lobby', 400, 'W'),
  door('chapelDoor', 'chapel', 60, 'E'),
  door('chapelOut', 'floor', 236, 'S', 110),
  door('worryDoor', 'worry', 60, 'E'),
  door('worryOut', 'floor', 380, 'S', 110),
  door('nurseryDoor', 'nursery', 60, 'E'),
  door('nurseryOut', 'floor', 524, 'S', 110),
  door('roofDoor', 'roof', 60, 'E'),
  door('roofOut', 'floor', 584, 'S', 110),
  on('walk', 'interviewDoor', ...cue('Walk to / Open / Use: interview room')),

  when([flag('gateOpen')], on('whatis', 'gate', ...cue('What is: security gate, once it is open'))),
  when([flag('gateOpen')], on('open', 'gate', ...cue('Open: security gate, once it is open'))),
  ...says('gate', 'security gate', 'whatis', 'open', 'read', 'push pull'),
  ...['unlock', 'use', 'give'].flatMap((verb) => [
    when([flag('gateOpen')], pair(verb, '*', 'gate', ...cue('Unlock / Use: security gate with anything, once it is open'))),
    pair(verb, '*', 'gate', ...cue('Unlock / Use: security gate with anything')),
  ]),
  when([flag('gateOpen')], pair('unlock', 'gate', '*', ...cue('Unlock / Use: security gate with anything, once it is open'))),
  pair('unlock', 'gate', '*', ...cue('Unlock / Use: security gate with anything')),
  when([flag('relicOn')], on('whatis', 'toStreet', ...cue('What is: front door, later on'))),
  ...says('toStreet', 'front door', 'whatis', 'read', 'push pull use'),
  ...says('toLobby', 'way in', 'whatis', 'read'),
  ...says('toGate', 'way to the lobby', 'whatis'),
  ...says('chapelDoor', 'quiet door', 'whatis'),
  ...says('worryDoor', 'Dept. of Worry', 'whatis', 'read'),
  ...says('nurseryDoor', 'nursery', 'whatis', 'read'),
  ...says('roofDoor', 'stairs to the roof', 'whatis'),
];

// ---- The lobby ----

const inTheLobby: Rule[] = [
  ...['whatis', 'read'].map((verb) => on(verb, 'notes',
    ...cue('What is / Read: sticky notes'),
    { if: [flag('relicOn', false)], then: cue('What is / Read: sticky notes', 2), else: cue('What is / Read: sticky notes', 3) },
    { if: [flag('founderListens', false)], then: cue('What is / Read: sticky notes', 4), else: cue('What is / Read: sticky notes', 5) },
    { if: [flag('cradleCalm', false)], then: cue('What is / Read: sticky notes', 6), else: cue('What is / Read: sticky notes', 7) },
    ...cue('What is / Read: sticky notes', 8))),
  ...says('notes', 'sticky notes', 'pickup pull', 'thank'),
  when(ready, on('whatis', 'relic', ...cue('What is: old computer, once it is time'))),
  when([flag('relicOn')], on('read', 'relic', ...cue('Read: old computer, once it is on'))),
  ...says('relic', 'old computer', 'whatis', 'read', 'thank'),
  ...any(typing, 'relic', ...cue('Use / Turn on / Push / Open: old computer, too soon')),
  when([flag('relicOn')], pair('use', '*', 'relic', ...cue('Use: anything with old computer, once it is on'))),
  ...refuses('relic', 'old computer'),
  on('read', 'guestBook', ...cue('Read: guest book'), ...lastPage),
  ...says('guestBook', 'guest book', 'whatis', 'open use push pull pickup', 'thank'),
  ...refusesBoth('guestBook', 'guest book').map((r) => ({ ...r, do: cue('Use / Give: anything with guest book') })),
  ...says('tablet', 'sign-in tablet', 'whatis', 'read', 'use push', 'thank'),
  ...says('figTree', 'fig tree', 'whatis', 'read', 'push pull open pickup', 'thank'),
  when([flag('founderListens')], on('whatis', 'wallFaces', ...cue('What is: wall of faces, later on'))),
  ...says('wallFaces', 'wall of faces', 'whatis', 'read'),
  ...says('lostBox', 'lost and found', 'whatis', 'read', 'open pickup pull'),
  ...says('ipoBell', 'big brass bell', 'whatis', 'read', 'push pull use', 'thank'),
  ...says('countdown', 'countdown', 'whatis', 'read'),
  ...says('bins', 'row of bins', 'whatis', 'read', 'open pull push'),
  ...refusesBoth('bins', 'row of bins'),
];

// ---- The street ----

const outside: Rule[] = [
  ...says('cab', 'cab with no driver', 'whatis', 'read', 'open use', 'push pull', 'thank'),
  ...says('locker', 'parcel locker', 'whatis', 'read', 'push open use'),
  ...says('billboard', 'billboard', 'whatis', 'read', 'thank'),
  ...says('scooters', 'scooters', 'whatis', 'read', 'open pull pickup', 'push use'),
  ...says('picketSign', 'picket sign', 'whatis', 'read'),
  ...says('foodCart', 'food cart', 'whatis', 'read', 'open pull use'),
  ...says('drone', 'delivery drone', 'whatis', 'read'),
  ...refusesBoth('drone', 'delivery drone'),
  ...any('whatis', 'juniper', ...cue('What is: Juniper'), talk('notice', 'juniper'), talk('small', 'juniper')),
  ...refuses('juniper', 'Juniper'),
  ...says('juniper', 'Juniper', 'push pull'),
];

// ---- Past the gate ----

const onTheFloor: Rule[] = [
  when([state('deskDrawer', 0)], on('open', 'deskDrawer', { state: 'deskDrawer', to: 1 }, ...cue('Open: desk drawer, while shut'))),
  when([state('deskDrawer', 1)], on('close', 'deskDrawer', { state: 'deskDrawer', to: 0 })),
  ...says('deskDrawer', 'desk drawer', 'whatis', 'read'),
  ...says('whiteboard', 'whiteboard', 'whatis', 'read', 'open push pull'),
  pair('use', '*', 'whiteboard', ...cue('Use: anything with whiteboard')),
  ...says('phone', 'phone on a beanbag', 'whatis', 'read', 'use'),
  ...says('headset', 'headset', 'whatis', 'read', 'use'),
  ...says('fridge', 'smart fridge', 'whatis', 'read', 'open use pull', 'thank'),
  ...refusesBoth('fridge', 'smart fridge'),
  ...says('printer', '3D printer', 'whatis', 'read', 'use turnon push open'),
  ...says('shredder', 'memory scanner', 'whatis', 'read'),
  ...refusesBoth('shredder', 'memory scanner'),
  ...says('interviewDoor', 'interview room', 'whatis', 'read'),
  ...any('open use', 'interviewDoor', ...cue('Walk to / Open / Use: interview room')),
  ...any('whatis', 'ansel', ...cue('What is: Ansel'), talk('notice', 'ansel'), talk('small', 'ansel')),
  ...refuses('ansel', 'Ansel'),
  ...says('ansel', 'Ansel', 'push pull'),
  ...any('whatis', 'biscuit', ...cue('What is: Biscuit'), talk('small', 'biscuit')),
  ...refuses('biscuit', 'Biscuit'),
  ...says('biscuit', 'Biscuit', 'read', 'push pull'),
];

const inTheChapel: Rule[] = [
  ...says('pews', 'pews', 'whatis', 'read'),
  ...says('candle', 'candle', 'whatis', 'read', 'turnoff close', 'thank'),
  ...refusesBoth('candle', 'candle'),
  ...says('window', 'stained glass', 'whatis', 'read'),
  ...says('suggestions', 'suggestion box', 'whatis', 'read', 'open pull push'),
  ...refusesBoth('suggestions', 'suggestion box'),
  on('whatis', 'vesper', ...cue('What is: Merritt Vesper'), { if: [flag('founderListens', false)], then: cue('What is: Merritt Vesper, before the reason') }, talk('notice', 'vesper'), talk('small', 'vesper')),
  ...refuses('vesper', 'Merritt Vesper'),
  ...says('vesper', 'Merritt Vesper', 'read', 'push pull', 'open'),
];

const amongTheWorries: Rule[] = [
  ...says('doomDial', 'big dial', 'whatis', 'read', 'push pull use'),
  ...says('redButton', 'red button', 'whatis', 'read', 'push use turnon'),
  ...says('cabinet', 'emergency cabinet', 'whatis', 'read', 'open unlock push pull use'),
  ...says('binders', 'binders', 'whatis', 'read', 'open pull pickup'),
  ...says('terminal', 'search terminal', 'whatis', 'read', 'use push turnon'),
  ...any('whatis', 'worrall', ...cue('What is: Dr. Worrall'), talk('notice', 'worrall'), talk('small', 'worrall')),
  ...refuses('worrall', 'Dr. Worrall'),
  ...says('worrall', 'Dr. Worrall', 'push pull'),
];

const inTheNursery: Rule[] = [
  ...says('racks', 'racks', 'whatis', 'read', 'push pull open', 'thank'),
  ...says('bigSwitch', 'big switch', 'whatis'),
  ...says('mobile', 'mobile', 'whatis', 'read'),
  ...says('nurseryClock', 'clock', 'whatis', 'read'),
];

const onTheRoof: Rule[] = [
  ...says('guardChair', 'folding chair', 'whatis', 'read', 'use push pull open', 'thank'),
  ...says('hives', 'beehives', 'whatis', 'read', 'push pull open pickup', 'thank'),
  when([flag('cradleCalm')], on('use', 'telescope', ...cue('Use: telescope, later on'))),
  ...says('telescope', 'telescope', 'whatis', 'read', 'use'),
  ...says('city', 'city', 'whatis', 'read'),
  ...says('sky', 'sky', 'whatis', 'read'),
  ...any('whatis', 'guard', ...cue('What is: the guard'), talk('notice', 'guard'), talk('small', 'guard')),
  ...refuses('guard', 'the guard'),
  ...says('guard', 'the guard', 'read', 'push pull'),
];

const inTheBarn: Rule[] = [
  ...says('homeComputer', 'home computer', 'whatis'),
  ...says('barnDoor', 'shop door', 'whatis'),
  ...says('barnShelf', 'anything in the shop', 'whatis'),
  ...says('pal', 'the pal', 'whatis'),
];

// ---- Kids ----

/** Whatever else is going on, anybody can hand anything over. */
const handing: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Give: something carried to a friend')),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Use: something carried with a friend')),
];
const kids: Rule[] = [
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('push', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  ...says('#kid', 'a friend', 'pull'),
  // It doesn't open anything. It's remembered, though.
  on('thank', 'pip', ...cue('Thank: a friend'), { set: 'thankedPip', to: true }, { bond: 1, to: 'it' }, talk('welcome', 'it')),
  on('thank', '#kid', ...cue('Thank: a friend'), { bond: 1, to: 'it' }, talk('welcome', 'it')),
  ...['guard', 'vesper', 'worrall', 'ansel', 'juniper', 'biscuit'].map((who) => on('thank', who, ...cue('Thank: a person'), talk('thanked', who))),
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
  ...says('#person', 'a person', 'turnon', 'turnoff', 'thank'),
  ...says('*', 'anything', 'turnon', 'turnoff'),
  ...says('#item', 'something carried', 'thank'),
  on('thank', '*', talk('noThank')),
  on('give', '*', ...cue('Give: anything')),
  pair('give', '*', '*', talk('noGive')),
  ...says('*', 'anything', 'use'),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [
  ...handing, ...epilogue, ...hello, ...doors, ...inTheLobby, ...outside, ...onTheFloor, ...inTheChapel, ...amongTheWorries, ...inTheNursery, ...onTheRoof, ...inTheBarn, ...kids, ...otherwise,
];

export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ...cue('Pick up: something already carried')));
