/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { ringing } from '../rules.ts';
import { KIDS, type Kid, any, flag, has, kid, lost, offer, on, open, pair, when } from '../script.ts';
import { verbs } from '../verbs.ts';

const { cue, word } = open('trouble');

// ---- Wasting something the night can't do without ----

const spoil = (id: string, sign: Ruin['sign'], items: string[], rules: (gone: Step[]) => Rule[]) => ruin(id, word('Names of the ways to go wrong', id), sign, items, rules(waste(id)));
/** Handing it to somebody or something that keeps it. */
const kept = (id: string, scene: string, signed: string, things: string[], items: string[]) => spoil(id, { verb: 'read', a: signed }, items, (gone) => [
  ...things.flatMap((thing) => offer('$item', thing, ...cue(scene), ...gone, { wait: 60 }, ...cue(scene, 2))),
  on('read', signed, ...cue(scene, 3)),
]);
/** Doing something to it that can only be done once. */
const spent = (id: string, scene: string, verbsFor: string, sign: string, items: string[]) => spoil(id, { verb: sign, a: '$item' }, items, (gone) => [
  ...any(verbsFor, '$item', ...cue(scene), ...gone, { wait: 60 }, ...cue(scene, 2)).map((r) => when([has('$item')], r)),
  on(sign, '$item', ...cue(scene, 3)),
]);

export const ruins: Ruin[] = [
  kept('gulped', 'Feeding it to Gerald', 'nest', ['gull', 'nest'], ['gum', 'rubberLobster', 'candles', 'glowworms', 'coupon', 'postcard', 'hallPass', 'woolHat']),
  // Only things that are no use before the gate is open, since the pool is on the other side of it.
  kept('sunkIn', 'Dropping it in the still pool', 'stillPool', ['stillPool'], ['bigCork', 'paidStamp', 'teapot', 'birdhouse', 'newspaper', 'ticketPunch', 'jigsaw', 'waterBottle', 'coupon']),
  kept('inTheSoup', 'Putting it in the chowder', 'pot', ['pot'], ['oldBoot', 'bathMat', 'balloon', 'yarn', 'waterBottle', 'jigsaw', 'candles', 'conch', 'bigCork']),
  kept('nowAPrize', 'Feeding it to the claw', 'claw', ['claw'], ['yarn', 'jigsaw', 'rubberLobster', 'tankCastle', 'balloon', 'ticketPunch', 'fishHook', 'woolHat', 'teapot']),
  kept('posted', 'Mailing it', 'mailbox', ['mailbox'], ['postcard', 'newspaper', 'coupon', 'hallPass', 'whaleRecord', 'gateKey', 'bakingTrays', 'paidStamp']),
  kept('filedAway', 'Handing it in', 'lostDrawer', ['lostDrawer', 'pym'], ['gateKey', 'boltCutters', 'radio', 'woolHat', 'skateboard', 'snowshoes', 'rackets', 'bellows', 'bikePump']),
  kept('soldBack', 'Giving it to Mr. Tidewell', 'salesSign', ['tidewell', 'register'], ['conch', 'rubberLobster', 'teapot', 'birdhouse', 'whaleRecord', 'pogoStick', 'skateboard', 'newspaper', 'waterBottle', 'wobblyStool']),
  spent('burntOut', 'Using up the light', 'turnon', 'read', ['bigBulb', 'candles']),
  spent('letLoose', 'Letting the glowworms out', 'open', 'read', ['glowworms']),
  spent('chewed', 'Chewing the gum', 'open', 'read', ['gum']),
  spent('unwound', 'Pulling the yarn', 'pull', 'whatis', ['yarn']),
  spent('popped', 'Popping the balloon', 'push', 'read', ['balloon']),
  spent('allUsedUp', 'Trying out the stamp', 'push', 'read', ['paidStamp']),
];

// ---- How a bad ending goes ----

const scene = telling(verbs);
const dark = stage('dark', 'Nowhere', art.dark);
/** What is said about whoever is already gone, or else something for when everybody is still here. */
const goneOr = (line: (k: Kid) => Step[], all: Step[]): Step =>
  ({ if: [flag('lostOne')], then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: line(k) })), else: all });
const wait = (n: number): Step => ({ wait: n });
const set = (id: string, to: number): Step => ({ state: id, to });
const whole = (id: string, images: typeof art.lights) => prop(id, [0, 0, 320, 136], images);
const called = (id: string) => word('Names of the bad endings', id);
const three = (room: string, ...at: [x: number, y: number][]): Step[] => KIDS.map((k, i) => put(k, room, at[i][0], at[i][1], 'S'));

const highTide: BadEnding = {
  id: 'highTide', name: called('highTide'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'bell' },
  rooms: [stage('underneath', 'Under it', art.under, [whole('sinking', art.lights)])],
  rules: [
    on('read', 'bell', ...cue('Read: harbor bell')),
    // Unless it's time, or there's nobody to pull with.
    ...ringing,
    ...any('push pull use', 'bell', ...cue('High Tide'), ...scene('turnoff',
      { cut: 'pier', x: 160 },
      wait(90),
      ...cue('High Tide', 2),
      wait(120),
      ...cue('High Tide', 3),
      set('tide', 3),
      wait(90),
      ...cue('High Tide', 4),
      show('underneath'),
      { tune: 'drowned' },
      wait(60),
      set('sinking', 1),
      wait(90),
      ...cue('High Tide', 5),
      set('sinking', 2),
      wait(90),
      goneOr((k) => cue('High Tide', 6, { blanks: { them: k } }), cue('High Tide', 7)),
      set('sinking', 3),
      { hush: true },
      wait(120),
      ...cue('High Tide', 8),
      set('sinking', 4),
      wait(120)), ...cue('High Tide', 9, { as: 'highTide' })),
  ],
};

const population: BadEnding = {
  id: 'population', name: called('population'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'harborBook' },
  rooms: [stage('signBelow', 'The town sign', art.signBelow, [prop('newNumber', [128, 56, 64, 24], [art.repainted])]), dark],
  rules: [
    on('read', 'harborBook', ...cue('Read: harbor book')),
    ...KIDS.map((k) => when([kid(k)], on('use', 'harborBook', ...cue('Population'), ...scene('read',
      ...cue('Population', 2),
      wait(60),
      ...cue('Population', 3),
      wait(60),
      show('dark'),
      wait(60),
      ...cue('Population', 4),
      show('signBelow'),
      put('pym', 'signBelow', 216, 120, 'S'),
      { tune: 'drowned' },
      wait(120),
      ...cue('Population', 5),
      wait(60),
      set('newNumber', 1),
      wait(60),
      ...cue('Population', 6),
      wait(90),
      ...cue('Population', 7, { blanks: { them: k } }),
      wait(90)), ...cue('Population', 8, { as: 'population' })))),
  ],
};

const shaken: BadEnding = {
  id: 'shaken', name: called('shaken'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'snowGlobe' },
  rooms: [stage('inGlobe', 'Main Street, in winter', art.inGlobe, [whole('lookingIn', [art.lookedAt])])],
  rules: [
    on('read', 'snowGlobe', ...cue('Read: snow globe')),
    ...any('use push pull', 'snowGlobe', ...cue('Souvenir'), ...scene('close',
      wait(60),
      ...cue('Souvenir', 2),
      wait(90),
      show('inGlobe'),
      ...three('inGlobe', [116, 118], [160, 122], [200, 118]),
      { tune: 'nobody' },
      wait(90),
      ...cue('Souvenir', 3),
      wait(60),
      ...cue('Souvenir', 4),
      wait(60),
      set('lookingIn', 1),
      wait(120),
      ...cue('Souvenir', 5),
      wait(60),
      goneOr((k) => cue('Souvenir', 6, { blanks: { them: k } }), cue('Souvenir', 7)),
      wait(90)), ...cue('Souvenir', 8, { as: 'shaken' })),
  ],
};

const actingCaptain: BadEnding = {
  id: 'actingCaptain', name: called('actingCaptain'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'spareHat' },
  rooms: [dark],
  rules: [
    on('read', 'spareHat', ...cue('Read: spare hat')),
    ...KIDS.map((k) => when([kid(k)], on('use', 'spareHat', ...cue('Acting Captain'), ...scene('give',
      set('spareHat', 0),
      wait(60),
      { cut: 'pier', x: 216 },
      ...cue('Acting Captain', 2),
      { hide: 'captain' },
      { tune: 'promoted' },
      wait(60),
      ...cue('Acting Captain', 3),
      wait(60),
      // The whole town turns up at the ticket window, one after the other.
      put('dot', 'pier', 216, 70, 'S'),
      ...cue('Acting Captain', 4),
      put('dot', 'chowder', 156, 67, 'S'),
      put('tidewell', 'pier', 216, 70, 'S'),
      ...cue('Acting Captain', 5),
      wait(60),
      ...cue('Acting Captain', 6),
      show('dark'),
      wait(90),
      ...cue('Acting Captain', 7, { blanks: { them: k } }),
      wait(90)), ...cue('Acting Captain', 8, { as: 'actingCaptain' })))),
    ...any('pickup', 'spareHat', ...cue('Pick up: spare hat, while it is trouble')),
  ],
};

const freeLunch: BadEnding = {
  id: 'freeLunch', name: called('freeLunch'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'sandwich' },
  rooms: [stage('aloft', 'Up', art.caught)],
  rules: [
    on('read', 'sandwich', ...cue('Read: sandwich')),
    ...KIDS.map((k) => ['pickup', 'use', 'pull'].map((verb) => when([kid(k)], on(verb, 'sandwich', ...cue('Catch of the Day'), ...scene('push',
      wait(60),
      ...cue('Catch of the Day', 2),
      wait(60),
      show('aloft'),
      ...cue('Catch of the Day', 3),
      put(k, 'aloft', 162, 122, 'S'),
      { tune: 'nobody' },
      wait(120),
      ...cue('Catch of the Day', 4),
      wait(90),
      ...cue('Catch of the Day', 5),
      wait(90),
      ...cue('Catch of the Day', 6),
      { hush: true },
      { hide: k },
      wait(90)), ...cue('Catch of the Day', 7, { as: 'freeLunch' }))))).flat(),
  ],
};

// ---- Taking the side of whoever has the sea ----

const stillHas = flag('seaFree', false);

/** Puts somebody just above the top of the picture, where they can be heard but not seen. ScummVM leaves out the lines of anybody who isn't in the room. */
const heardIn = (who: string, room: string): Step => ({ place: who, room, at: { x: 0, y: 0, face: 'S' } });

const finalNotice: BadEnding = {
  id: 'finalNotice', name: called('finalNotice'), good: false, kind: 'dealt', withTwist: 'clerk',
  sign: { verb: 'read', a: 'clerk' },
  rooms: [dark],
  rules: [
    on('read', 'clerk', ...cue('Read: the clerk')),
    ...any('use pickup', 'clerk', ...cue('Final Notice'), ...scene('unlock',
      ...cue('Final Notice', 2),
      wait(60),
      ...cue('Final Notice', 3),
      wait(90),
      ...cue('Final Notice', 4),
      show('dark'),
      heardIn('clerk', 'dark'),
      { tune: 'dread' },
      wait(90),
      ...cue('Final Notice', 5),
      wait(60),
      goneOr((k) => cue('Final Notice', 6, { blanks: { them: k } }), cue('Final Notice', 7)),
      wait(60),
      ...cue('Final Notice', 8),
      wait(90)), ...cue('Final Notice', 9, { as: 'finalNotice' })).map((r) => when([stillHas], r)),
  ],
};

const putAway: BadEnding = {
  id: 'putAway', name: called('putAway'), good: false, kind: 'dealt', withTwist: 'octopus',
  sign: { verb: 'read', a: 'octopus' },
  rooms: [stage('pantry', 'Third shelf', art.jars)],
  rules: [
    on('read', 'octopus', ...cue('Read: Miss Inkwell')),
    ...any('use pickup', 'octopus', ...cue('Put Away'), ...scene('open',
      ...cue('Put Away', 2),
      wait(60),
      ...cue('Put Away', 3),
      wait(60),
      show('pantry'),
      heardIn('octopus', 'pantry'),
      ...three('pantry', [64, 112], [160, 112], [256, 112]),
      { tune: 'stillFine' },
      wait(120),
      ...cue('Put Away', 4),
      wait(60),
      ...cue('Put Away', 5),
      wait(60),
      goneOr((k) => cue('Put Away', 6, { blanks: { them: k } }), cue('Put Away', 7)),
      wait(90)), ...cue('Put Away', 8, { as: 'putAway' })).map((r) => when([stillHas], r)),
  ],
};

const goodFit: BadEnding = {
  id: 'goodFit', name: called('goodFit'), good: false, kind: 'dealt', withTwist: 'crab',
  sign: { verb: 'read', a: 'crab' },
  rooms: [stage('shellIn', 'In here', art.shellIn), dark],
  rules: [
    on('read', 'crab', ...cue('Read: Mr. Pinch')),
    ...KIDS.map((k) => ['use', 'pickup'].map((verb) => when([kid(k), stillHas], on(verb, 'crab', ...cue('Good Acoustics'), ...scene('whatis',
      wait(60),
      ...cue('Good Acoustics', 2),
      wait(60),
      ...cue('Good Acoustics', 3),
      show('shellIn'),
      put(k, 'shellIn', 160, 124, 'N'),
      { tune: 'drowned' },
      wait(120),
      ...cue('Good Acoustics', 4),
      wait(90),
      ...cue('Good Acoustics', 5),
      { hide: k },
      wait(90),
      show('dark'),
      ...cue('Good Acoustics', 6, { blanks: { them: k } }),
      wait(90)), ...cue('Good Acoustics', 7, { as: 'goodFit' }))))).flat(),
  ],
};

// ---- Going down, instead of getting it to come up ----

const waiting = flag('belowCalm', false);

const roomToLet: BadEnding = {
  id: 'roomToLet', name: called('roomToLet'), good: false, kind: 'dealt', withTwist: 'mayor',
  sign: { verb: 'read', a: 'mayor' },
  rooms: [stage('oldStreet', 'Main Street, the first one', art.oldStreet, [prop('letSign', [240, 80, 48, 24], [art.letSign], { state: 1 })])],
  rules: [
    on('read', 'mayor', ...cue('Read: the Mayor Below')),
    ...any('use pickup open', 'mayor', ...cue('Room to Let'), ...scene('turnon',
      ...cue('Room to Let', 2),
      wait(60),
      ...cue('Room to Let', 3),
      wait(60),
      show('oldStreet'),
      heardIn('mayor', 'oldStreet'),
      ...three('oldStreet', [140, 124], [176, 126], [212, 124]),
      { tune: 'drowned' },
      wait(120),
      ...cue('Room to Let', 4),
      wait(60),
      set('letSign', 0),
      ...cue('Room to Let', 5),
      wait(60),
      ...cue('Room to Let', 6),
      wait(60),
      goneOr((k) => cue('Room to Let', 7, { blanks: { them: k } }), cue('Room to Let', 8)),
      wait(90)), ...cue('Room to Let', 9, { as: 'roomToLet' })).map((r) => when([waiting], r)),
  ],
};

const inLine: BadEnding = {
  id: 'inLine', name: called('inLine'), good: false, kind: 'dealt', withTwist: 'ship',
  sign: { verb: 'read', a: 'ship' },
  rooms: [stage('queue', 'On deck', art.queue)],
  rules: [
    on('read', 'ship', ...cue('Read: the Purser')),
    ...any('use pickup open', 'ship', ...cue('Boarding'), ...scene('walk',
      ...cue('Boarding', 2),
      wait(60),
      ...cue('Boarding', 3),
      show('queue'),
      heardIn('ship', 'queue'),
      ...three('queue', [190, 120], [222, 122], [254, 120]),
      { tune: 'nobody' },
      wait(120),
      ...cue('Boarding', 4),
      wait(60),
      ...cue('Boarding', 5),
      wait(90),
      ...cue('Boarding', 6),
      wait(60),
      goneOr((k) => cue('Boarding', 7, { blanks: { them: k } }), cue('Boarding', 8)),
      wait(90)), ...cue('Boarding', 9, { as: 'inLine' })).map((r) => when([waiting], r)),
  ],
};

const hatched: BadEnding = {
  id: 'hatched', name: called('hatched'), good: false, kind: 'dealt', withTwist: 'egg',
  sign: { verb: 'read', a: 'egg' },
  rooms: [dark],
  rules: [
    on('read', 'egg', ...cue('Read: the egg')),
    ...KIDS.map((k) => ['push', 'pull', 'open', 'use'].map((verb) => when([kid(k), waiting], on(verb, 'egg', ...cue('Mama'), ...scene('pickup',
      ...cue('Mama', 2),
      wait(90),
      ...cue('Mama', 3),
      wait(60),
      show('dark'),
      heardIn('egg', 'dark'),
      { tune: 'rumble' },
      wait(90),
      ...cue('Mama', 4),
      { hush: true },
      wait(90),
      { tune: 'promoted' },
      ...cue('Mama', 5, { blanks: { them: k } }),
      wait(60),
      ...cue('Mama', 6, { blanks: { them: k } }),
      wait(90)), ...cue('Mama', 7, { as: 'hatched' }))))).flat(),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

/** Slowly, everybody starts to agree that nothing is wrong. */
const everythingsFine: BadEnding = {
  id: 'everythingsFine', name: called('everythingsFine'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'agreeing', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue("Everything's Fine"),
      quiet, quiet, quiet,
      cue("Everything's Fine", 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue("Everything's Fine", 3)],
      quiet, quiet,
      [...scene('whatis',
        put('doubt', 'chowder', 116, 116, 'S'),
        put('shell', 'chowder', 160, 118, 'S'),
        put('deal', 'chowder', 204, 116, 'S'),
        { cut: 'chowder', x: 160 },
        wait(90),
        ...cue("Everything's Fine", 4),
        { tune: 'stillFine' },
        wait(60),
        ...cue("Everything's Fine", 5),
        wait(60),
        ...cue("Everything's Fine", 6),
        wait(60),
        ...cue("Everything's Fine", 7),
        wait(90),
        show('dark'),
        { hush: true },
        wait(60),
        ...cue("Everything's Fine", 8),
        wait(90)), ...cue("Everything's Fine", 9, { as: 'everythingsFine' })],
    ],
  },
};

/** The ferry goes, right on time, with the wrong three on it. */
const lastFerry: BadEnding = {
  id: 'lastFerry', name: called('lastFerry'), good: false, kind: 'drift',
  // They stand on the deck, which is higher up than any floor.
  rooms: [{ ...stage('leaving', 'The end of the pier', art.gone, [whole('departing', art.lastFerry)]), walk: { x1: 24, y1: 64, x2: 296, y2: 130 } }],
  rules: [],
  clock: {
    id: 'boarding', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('The Last Ferry'),
      quiet, quiet, quiet,
      cue('The Last Ferry', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('The Last Ferry', 3)],
      quiet, quiet,
      [...scene('walk',
        show('leaving'),
        set('departing', 1),
        ...three('leaving', [76, 74], [116, 74], [156, 74]),
        wait(90),
        ...cue('The Last Ferry', 4),
        { tune: 'drowned' },
        wait(60),
        ...cue('The Last Ferry', 5),
        wait(60),
        ...cue('The Last Ferry', 6),
        wait(60),
        ...KIDS.map((k): Step => ({ hide: k })),
        set('departing', 2),
        wait(90),
        ...cue('The Last Ferry', 7),
        set('departing', 3),
        wait(90),
        set('departing', 0),
        { hush: true },
        ...cue('The Last Ferry', 8),
        wait(90)), ...cue('The Last Ferry', 9, { as: 'lastFerry' })],
    ],
  },
};

// ---- The big one ----

const pulled = flag('plugPulled');
const snapped = flag('chainSnapped');
const tooLate = cue('Too late to do anything else');
const drains = (n: number): Step[] => [{ cut: 'deep', x: 160 }, set('chain', n), wait(60)];
/** It can be put back until the chain goes. It has to look like nothing in the other scenarios: everything goes away, and then something looks up. */
const thePlug: BadEnding = {
  id: 'thePlug', name: called('thePlug'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'chainTag' },
  dooms: [{ id: 'plugDoom', name: word('Names of the ways to go wrong', 'plugDoom'), when: [snapped], sign: { verb: 'read', a: 'chainTag' } }],
  rooms: [stage('brink', 'The end of the pier', art.brink, [whole('basin', art.draining)])],
  rules: [
    // Too late for anything else.
    ...any('push pull use', 'bell', ...tooLate).map((r) => when([snapped], r)),
    ...['hole', 'ferryHull', 'lens', '$thief', '$under'].flatMap((id) => ['use', 'give'].map((verb) => when([snapped], pair(verb, '*', id, ...tooLate)))),
    when([snapped], pair('fix', 'hole', '*', ...tooLate)),

    on('read', 'chainTag', ...cue('Read: tag')),
    on('read', 'chain', ...cue('Read: tag')),
    when([snapped], on('whatis', 'chain', ...cue('What is: chain, once it snapped'))),
    when([pulled], on('whatis', 'chain', ...cue('What is: chain, once it is pulled'))),
    ...['push', 'close', 'fix'].flatMap((verb) => [
      when([snapped], on(verb, 'chain', ...cue('Push / Close / Fix: chain, once it snapped'))),
      when([pulled], on(verb, 'chain',
        { set: 'plugPulled', to: false }, { set: 'gurgling', to: false }, { tune: null }, set('chain', 0), { rewind: 'plugClock' }, { set: 'closeCall', to: true },
        ...cue('Push / Close / Fix: chain, once it is pulled'))),
    ]),
    ...['pull', 'use', 'open'].flatMap((verb) => [
      when([pulled], on(verb, 'chain', ...cue('Pull / Use / Open: chain, once it is pulled'))),
      on(verb, 'chain',
        ...cue('Pull / Use / Open: chain'),
        set('chain', 1), { set: 'plugPulled', to: true },
        wait(60),
        ...cue('Pull / Use / Open: chain', 2),
        wait(60),
        ...cue('Pull / Use / Open: chain', 3)),
    ]),
  ],
  clock: {
    id: 'plugClock', when: [pulled],
    beats: [
      quiet,
      cue('The Plug'),
      quiet,
      cue('The Plug', 2),
      quiet,
      [{ set: 'gurgling', to: true }, { tune: 'gurgle' }, ...cue('The Plug', 3)],
      quiet,
      cue('The Plug', 4),
      [...drains(2), ...cue('The Plug', 5), { set: 'chainSnapped', to: true }, { back: true }],
      [{ tune: 'draining' }, ...cue('The Plug', 6)],
      quiet,
      [...drains(3), ...cue('The Plug', 7), { back: true }],
      cue('The Plug', 8),
      [{ hush: true }, ...cue('The Plug', 9)],
      quiet,
      [...scene('whatis',
        show('brink'),
        put('doubt', 'brink', 108, 130, 'N'),
        put('shell', 'brink', 158, 130, 'N'),
        put('deal', 'brink', 208, 130, 'N'),
        wait(90),
        ...cue('The Plug', 10),
        set('basin', 1),
        wait(90),
        set('basin', 2),
        { tune: 'draining' },
        wait(90),
        ...cue('The Plug', 11),
        set('basin', 3),
        wait(90),
        set('basin', 4),
        { hush: true },
        wait(120),
        ...cue('The Plug', 12),
        wait(60),
        ...cue('The Plug', 13),
        wait(90),
        set('basin', 5),
        { tune: 'waking' },
        wait(120),
        ...cue('The Plug', 14),
        wait(60),
        set('basin', 6),
        wait(120),
        ...cue('The Plug', 15),
        set('basin', 7),
        wait(90),
        set('basin', 8),
        wait(120),
        ...cue('The Plug', 16),
        set('basin', 9),
        wait(180)), ...cue('The Plug', 17, { as: 'thePlug' })],
    ],
  },
};

export const endings: BadEnding[] = [
  thePlug, everythingsFine, lastFerry, highTide, population, shaken, actingCaptain, freeLunch, finalNotice, putAway, goodFit, roomToLet, inLine, hatched,
];
