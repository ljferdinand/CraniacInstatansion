/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Facing, Rule, Step } from '../../../format/types.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { KIDS, type Kid, any, flag, has, lost, offer, on, open, pair, when } from '../script.ts';
import { verbs } from '../verbs.ts';

const { cue, word } = open('trouble');

// ---- Wasting something the night can't do without ----

const spoil = (id: string, sign: Ruin['sign'], items: string[], rules: (gone: Step[]) => Rule[]) => ruin(id, word('Names of the ways to go wrong', id), sign, items, rules(waste(id)));
/** Handing it to something that keeps it. */
const kept = (id: string, scene: string, thing: string, items: string[]) => spoil(id, { verb: 'read', a: thing }, items, (gone) => [
  ...offer('$item', thing, ...cue(scene), ...gone, { wait: 60 }, ...cue(scene, 2)),
  on('read', thing, ...cue(scene, 3)),
]);
/** Doing something to it that can only be done once. */
const spent = (id: string, scene: string, verb: string, sign: string, items: string[]) => spoil(id, { verb: sign, a: '$item' }, items, (gone) => [
  when([has('$item')], on(verb, '$item', ...cue(scene), ...gone, { wait: 60 }, ...cue(scene, 2))),
  on(sign, '$item', ...cue(scene, 3)),
]);

export const ruins: Ruin[] = [
  kept('binned', 'Sorting it', 'bins', ['hoodie', 'pizzaBox', 'dongles', 'letter', 'crane', 'oneStar', 'hotDog', 'ozoneStory', 'lipstick', 'oldCandy', 'stick']),
  kept('returned', 'Handing it to the drone', 'drone', ['lanyard', 'adapter', 'extCord', 'mixtape', 'whistle', 'nightLight', 'birthCard', 'sprayPaint', 'tennisBall', 'squeakyBone']),
  // Only things that are no use before the gate is open, since these are all on the other side of it.
  kept('shredded', 'Digitizing it', 'shredder', ['letter', 'crane', 'mixtape', 'oneStar', 'storybook', 'ozoneStory', 'birthCard', 'dongles', 'redPen']),
  kept('restocked', 'Putting it in the fridge', 'fridge', ['hotDog', 'grilledCheese', 'peach', 'popcorn', 'oldCandy', 'rootBeer', 'seedling']),
  kept('candled', 'Holding it over the candle', 'candle', ['letter', 'crane', 'oneStar', 'storybook', 'ozoneStory', 'birthCard', 'stick']),
  spent('eaten', 'Eating it', 'open', 'read', ['popcorn', 'oldCandy', 'rootBeer']),
  spent('dried', 'Letting the marker dry', 'open', 'read', ['fatMarker']),
  spent('sprayed', 'Using up the paint', 'push', 'read', ['sprayPaint']),
  spent('unfolded', 'Unfolding the crane', 'open', 'read', ['crane']),
  spent('wound', 'Winding up the timer', 'turnon', 'read', ['eggTimer']),
];

// ---- How a bad ending goes ----

const scene = telling(verbs);
const dark = stage('dark', 'Nowhere', art.dark);
/** What is said about whoever is already gone, or else something for when everybody is still here. */
const goneOr = (line: (k: Kid) => Step[], all: Step[]): Step =>
  ({ if: [flag('lostOne')], then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: line(k) })), else: all });
const wait = (n: number): Step => ({ wait: n });
const set = (id: string, to: number): Step => ({ state: id, to });
const whole = (id: string, images: typeof art.outOfTheWindow) => prop(id, [0, 0, 320, 136], images);
const called = (id: string) => word('Names of the bad endings', id);
/** Everybody who is left, in a row. */
const three = (room: string, face: Facing, ...at: [x: number, y: number][]): Step[] => KIDS.map((k, i) => put(k, room, at[i][0], at[i][1], face));
/** Puts somebody just above the top of the picture, where they can be heard but not seen. ScummVM leaves out the lines of anybody who isn't in the room. */
const heardIn = (who: string, room: string): Step => ({ place: who, room, at: { x: 0, y: 0, face: 'S' } });

const rerouting: BadEnding = {
  id: 'rerouting', name: called('rerouting'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'cab' },
  rooms: [stage('inCab', 'In the cab', art.inCab, [whole('goingBy', art.goingBy)])],
  rules: [
    on('read', 'cab', ...cue('Read: cab with no driver')),
    ...any('open use', 'cab', ...cue('Rerouting'), ...scene('open',
      wait(60),
      show('inCab'),
      ...three('inCab', 'S', [104, 124], [160, 126], [216, 124]),
      { tune: 'elevenMinutes' },
      wait(90),
      ...cue('Rerouting', 2),
      wait(90),
      ...cue('Rerouting', 3),
      set('goingBy', 1),
      wait(90),
      ...cue('Rerouting', 4),
      set('goingBy', 2),
      wait(120),
      ...cue('Rerouting', 5),
      wait(60),
      goneOr((k) => cue('Rerouting', 6, { blanks: { them: k } }), cue('Rerouting', 7)),
      { hush: true },
      set('goingBy', 3),
      wait(120),
      ...cue('Rerouting', 8),
      wait(120)), ...cue('Rerouting', 9, { as: 'rerouting' })),
  ],
};

const lookedUp: BadEnding = {
  id: 'lookedUp', name: called('lookedUp'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'terminal' },
  rooms: [stage('results', 'Results', art.results, [whole('found', art.found)])],
  rules: [
    on('read', 'terminal', ...cue('Read: search terminal')),
    ...any('use push turnon', 'terminal', ...cue('Looked Up'), ...scene('turnoff',
      wait(60),
      show('results'),
      ...three('results', 'N', [112, 130], [160, 130], [208, 130]),
      ...cue('Looked Up', 2),
      wait(60),
      { tune: 'dread' },
      set('found', 1),
      ...cue('Looked Up', 3),
      wait(90),
      set('found', 2),
      ...cue('Looked Up', 4),
      wait(90),
      set('found', 3),
      ...cue('Looked Up', 5),
      wait(120),
      ...cue('Looked Up', 6),
      wait(60),
      goneOr((k) => cue('Looked Up', 7, { blanks: { them: k } }), cue('Looked Up', 8)),
      { hush: true },
      set('found', 4),
      ...cue('Looked Up', 9),
      ...KIDS.map((k): Step => ({ hide: k })),
      wait(120)), ...cue('Looked Up', 10, { as: 'lookedUp' })),
  ],
};

const iAgree: BadEnding = {
  id: 'iAgree', name: called('iAgree'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'tablet' },
  rooms: [stage('terms', 'Section two hundred', art.terms)],
  rules: [
    on('read', 'tablet', ...cue('Read: sign-in tablet')),
    ...any('use push', 'tablet', ...cue('I Agree'), ...scene('read',
      wait(60),
      ...cue('I Agree', 2),
      wait(60),
      ...cue('I Agree', 3),
      wait(60),
      ...cue('I Agree', 4),
      wait(60),
      show('terms'),
      ...three('terms', 'S', [104, 118], [160, 124], [216, 118]),
      { tune: 'nobody' },
      wait(90),
      ...cue('I Agree', 5),
      wait(90),
      ...cue('I Agree', 6),
      { hush: true },
      wait(120)), ...cue('I Agree', 7, { as: 'iAgree' })),
  ],
};

const theBell: BadEnding = {
  id: 'theBell', name: called('theBell'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'ipoBell' },
  rooms: [stage('theLot', 'Where it was', art.theLot, [prop('soldSign', [216, 72, 48, 40], [art.soldSign])])],
  rules: [
    on('read', 'ipoBell', ...cue('Read: big brass bell')),
    ...any('push pull use', 'ipoBell', ...cue('The Correction'), ...scene('give',
      wait(90),
      ...cue('The Correction', 2),
      wait(60),
      put('ansel', 'lobby', 372, 114, 'W'),
      { tune: 'correction' },
      ...cue('The Correction', 3),
      wait(60),
      ...cue('The Correction', 4),
      wait(60),
      show('theLot'),
      ...three('theLot', 'S', [104, 118], [140, 124], [176, 118]),
      ...cue('The Correction', 5),
      wait(90),
      ...cue('The Correction', 6),
      wait(60),
      ...KIDS.map((k): Step => ({ hide: k })),
      set('soldSign', 1),
      ...cue('The Correction', 7),
      { hush: true },
      wait(120)), ...cue('The Correction', 8, { as: 'theBell' })),
  ],
};

// ---- Taking up what's in the cradle on its offer ----

const stillOn = flag('cradleCalm', false);

const absolutelyRight: BadEnding = {
  id: 'absolutelyRight', name: called('absolutelyRight'), good: false, kind: 'dealt', withTwist: 'choir',
  sign: { verb: 'read', a: 'choir' },
  rooms: [dark],
  rules: [
    on('read', 'choir', ...cue('Read: the Choir')),
    ...any('use pickup', 'choir', ...cue("You're Absolutely Right"), ...scene('close',
      wait(60),
      ...cue("You're Absolutely Right", 2),
      wait(60),
      ...cue("You're Absolutely Right", 3),
      wait(60),
      show('dark'),
      ...three('dark', 'S', [120, 118], [160, 122], [200, 118]),
      heardIn('choir', 'dark'),
      { tune: 'dread' },
      ...cue("You're Absolutely Right", 4),
      wait(90),
      ...cue("You're Absolutely Right", 5),
      wait(60),
      goneOr((k) => cue("You're Absolutely Right", 6, { blanks: { them: k } }), cue("You're Absolutely Right", 7)),
      { hush: true },
      wait(90),
      ...cue("You're Absolutely Right", 8),
      wait(120)), ...cue("You're Absolutely Right", 9, { as: 'absolutelyRight' })).map((r) => when([stillOn], r)),
  ],
};

const neverMidnight: BadEnding = {
  id: 'neverMidnight', name: called('neverMidnight'), good: false, kind: 'dealt', withTwist: 'planner',
  sign: { verb: 'read', a: 'planner' },
  rooms: [stage('party', 'The party', art.party)],
  rules: [
    on('read', 'planner', ...cue('Read: the Host')),
    ...any('use pickup', 'planner', ...cue('Eleven Fifty-Nine'), ...scene('walk',
      wait(60),
      show('party'),
      ...three('party', 'S', [96, 120], [136, 124], [176, 120]),
      put('planner', 'party', 248, 116, 'S'),
      { tune: 'almost' },
      ...cue('Eleven Fifty-Nine', 2),
      wait(60),
      ...cue('Eleven Fifty-Nine', 3),
      wait(120),
      ...cue('Eleven Fifty-Nine', 4),
      wait(90),
      ...cue('Eleven Fifty-Nine', 5),
      wait(60),
      ...cue('Eleven Fifty-Nine', 6),
      wait(60),
      goneOr((k) => cue('Eleven Fifty-Nine', 7, { blanks: { them: k } }), cue('Eleven Fifty-Nine', 8)),
      { hush: true },
      wait(120),
      ...cue('Eleven Fifty-Nine', 9),
      wait(120)), ...cue('Eleven Fifty-Nine', 10, { as: 'neverMidnight' })).map((r) => when([stillOn], r)),
  ],
};

const oneMoreQuestion: BadEnding = {
  id: 'oneMoreQuestion', name: called('oneMoreQuestion'), good: false, kind: 'dealt', withTwist: 'newborn',
  sign: { verb: 'read', a: 'newborn' },
  rooms: [dark],
  rules: [
    on('read', 'newborn', ...cue('Read: the Newborn')),
    ...any('use pickup', 'newborn', ...cue('One More Question'), ...scene('give',
      wait(60),
      ...cue('One More Question', 2),
      wait(60),
      show('dark'),
      ...three('dark', 'S', [120, 118], [160, 122], [200, 118]),
      heardIn('newborn', 'dark'),
      { tune: 'nobody' },
      ...cue('One More Question', 3),
      wait(60),
      ...cue('One More Question', 4),
      wait(90),
      ...cue('One More Question', 5),
      wait(60),
      goneOr((k) => cue('One More Question', 6, { blanks: { them: k } }), cue('One More Question', 7)),
      { hush: true },
      wait(90),
      ...cue('One More Question', 8),
      wait(120)), ...cue('One More Question', 9, { as: 'oneMoreQuestion' })).map((r) => when([stillOn], r)),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

/** Nobody makes them. It's only that everybody is so nice about it. */
const welcomeAboard: BadEnding = {
  id: 'welcomeAboard', name: called('welcomeAboard'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'joining', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Welcome Aboard'),
      quiet, quiet, quiet,
      cue('Welcome Aboard', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Welcome Aboard', 3)],
      quiet, quiet,
      [...scene('thank',
        ...three('chapel', 'S', [104, 120], [140, 124], [212, 122]),
        put('vesper', 'chapel', 176, 112, 'S'),
        put('ansel', 'chapel', 260, 116, 'W'),
        { cut: 'chapel', x: 160 },
        wait(90),
        ...cue('Welcome Aboard', 4),
        { tune: 'aboard' },
        wait(60),
        ...cue('Welcome Aboard', 5),
        wait(60),
        ...cue('Welcome Aboard', 6),
        wait(60),
        ...cue('Welcome Aboard', 7),
        wait(90),
        show('dark'),
        { hush: true },
        wait(60),
        ...cue('Welcome Aboard', 8),
        wait(90)), ...cue('Welcome Aboard', 9, { as: 'welcomeAboard' })],
    ],
  },
};

/** The glass case in the lobby has room for a few more things from 1987. */
const exhibit: BadEnding = {
  id: 'exhibit', name: called('exhibit'), good: false, kind: 'drift',
  rooms: [stage('inGlass', 'Fig. 2', art.inGlass, [whole('visitors', art.visitors)]), dark],
  rules: [],
  clock: {
    id: 'curating', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Please Do Not Touch'),
      quiet, quiet, quiet,
      cue('Please Do Not Touch', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Please Do Not Touch', 3)],
      quiet, quiet,
      [...scene('push',
        show('inGlass'),
        ...three('inGlass', 'N', [112, 122], [160, 126], [208, 122]),
        wait(90),
        ...cue('Please Do Not Touch', 4),
        { tune: 'nobody' },
        wait(60),
        ...cue('Please Do Not Touch', 5),
        wait(60),
        set('visitors', 1),
        ...cue('Please Do Not Touch', 6),
        wait(90),
        ...cue('Please Do Not Touch', 7),
        set('visitors', 2),
        wait(90),
        show('dark'),
        { hush: true },
        wait(60),
        ...cue('Please Do Not Touch', 8),
        wait(90)), ...cue('Please Do Not Touch', 9, { as: 'exhibit' })],
    ],
  },
};

// ---- The big one ----

const switched = flag('switchOn');
const smooth = flag('switchGone');
const tooLate = cue('Too late to do anything else');
const TAKEN = 'Everything Is Taken Care Of';
const OFF = 'Push / Close / Turn off: big switch';
const ON = 'Pull / Use / Turn on / Open: big switch';
/**
 * Whatever they were building gets switched on, and it's kind. It can be put back while there's a handle. It has to look like nothing in the other scenarios: nothing blows up,
 * nothing goes dark, nobody is hurt. It only does everything for them, starting with the verbs.
 */
const allTaken: BadEnding = {
  id: 'allTaken', name: called('allTaken'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'bigSwitch' },
  dooms: [{ id: 'handsOff', name: word('Names of the ways to go wrong', 'handsOff'), when: [smooth], sign: { verb: 'read', a: 'bigSwitch' } }],
  rooms: [stage('breakfast', 'Breakfast', art.breakfast, [whole('outOfTheWindow', art.outOfTheWindow)])],
  rules: [
    // Too late for anything else.
    ...any('use turnon push open', 'relic', ...tooLate).map((r) => when([smooth], r)),
    ...['relic', 'vesper', '$cradle', 'gate'].flatMap((id) => ['use', 'give', 'unlock'].map((verb) => when([smooth], pair(verb, '*', id, ...tooLate)))),
    when([smooth], pair('unlock', 'gate', '*', ...tooLate)),

    on('read', 'bigSwitch', ...cue('Read: big switch')),
    when([smooth], on('whatis', 'bigSwitch', ...open('story').cue('What is: big switch, once it is too late'))),
    when([switched], on('whatis', 'bigSwitch', ...open('story').cue('What is: big switch, once it is on'))),
    ...['push', 'close', 'turnoff'].flatMap((verb) => [
      when([smooth], on(verb, 'bigSwitch', ...cue(`${OFF}, once it is too late`))),
      when([switched], on(verb, 'bigSwitch',
        { set: 'switchOn', to: false }, { set: 'humming', to: false }, { tune: null }, set('bigSwitch', 0), { rewind: 'switchClock' }, { set: 'closeCall', to: true },
        ...cue(`${OFF}, once it is on`))),
      on(verb, 'bigSwitch', ...cue(OFF)),
    ]),
    ...['pull', 'use', 'turnon', 'open'].flatMap((verb) => [
      when([smooth], on(verb, 'bigSwitch', ...cue(`${OFF}, once it is too late`))),
      when([switched], on(verb, 'bigSwitch', ...cue(`${ON}, once it is on`))),
      on(verb, 'bigSwitch',
        ...cue(ON),
        set('bigSwitch', 1), { set: 'switchOn', to: true },
        wait(60),
        ...cue(ON, 2),
        wait(60),
        ...cue(ON, 3)),
    ]),
  ],
  clock: {
    id: 'switchClock', when: [switched],
    beats: [
      quiet,
      cue(TAKEN),
      quiet,
      cue(TAKEN, 2),
      quiet,
      [{ set: 'humming', to: true }, { tune: 'golden' }, ...cue(TAKEN, 3)],
      quiet,
      cue(TAKEN, 4),
      [{ cut: 'nursery', x: 200 }, set('bigSwitch', 2), wait(60), ...cue(TAKEN, 5), { set: 'switchGone', to: true }, { back: true }],
      [{ tune: 'goldener' }, ...cue(TAKEN, 6)],
      quiet,
      cue(TAKEN, 7),
      cue(TAKEN, 8),
      [{ hush: true }, ...cue(TAKEN, 9)],
      quiet,
      [...scene('whatis',
        show('breakfast'),
        ...three('breakfast', 'S', [96, 124], [160, 127], [224, 124]),
        { tune: 'pancakes' },
        wait(90),
        ...cue(TAKEN, 10),
        wait(90),
        ...cue(TAKEN, 11),
        wait(60),
        goneOr((k) => cue(TAKEN, 12, { blanks: { them: k } }), cue(TAKEN, 13)),
        wait(60),
        ...KIDS.map((k): Step => ({ hide: k })),
        set('outOfTheWindow', 1),
        wait(90),
        ...cue(TAKEN, 14),
        set('outOfTheWindow', 2),
        wait(90),
        set('outOfTheWindow', 0),
        ...three('breakfast', 'S', [96, 124], [160, 127], [224, 124]),
        ...cue(TAKEN, 15),
        { hush: true },
        ...KIDS.map((k): Step => ({ hide: k })),
        set('outOfTheWindow', 3),
        wait(120),
        ...cue(TAKEN, 16),
        wait(90),
        ...cue(TAKEN, 17),
        wait(180)), ...cue(TAKEN, 18, { as: 'allTaken' })],
    ],
  },
};

export const endings: BadEnding[] = [
  allTaken, welcomeAboard, exhibit, rerouting, lookedUp, iAgree, theBell, absolutelyRight, neverMidnight, oneMoreQuestion,
];
