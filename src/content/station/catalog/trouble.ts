/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { rightly } from '../rules.ts';
import { CREW, KIDS, any, flag, has, offer, on, open, pair, when } from '../script.ts';
import { verbs } from '../verbs.ts';
import { MEAN, NICE } from './twists.ts';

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
  kept('fedAdmiral', 'Feeding it to the Admiral', 'dish', ['admiral', 'dish'], ['cake', 'marshmallows', 'candyBar', 'pickles', 'cottonBalls', 'sockPuppet', 'paperPalm', 'jumpRope']),
  kept('crushed', 'Putting it in the compactor', 'compactor', ['compactor'], ['umbrella', 'coatHanger', 'canOpener', 'musicBox', 'flamingo', 'hairDryer', 'kazoo', 'fanBelt', 'eggWhisk']),
  kept('downTheCrack', 'Dropping it down the crack', 'crevasse', ['crevasse'], ['jumpRope', 'beachBall', 'icePick', 'umbrella', 'pillow', 'suspenders', 'lockerKey', 'hotSauce', 'coatHanger']),
  kept('intoInventory', 'Handing it to Commander Bly', 'cageSign', ['bly', 'cage'], ['suspenders', 'eggWhisk', 'hairpin', 'earmuffs', 'ovenMitt', 'musicBox', 'marshmallows', 'jumpRope', 'umbrella', 'toothpaste']),
  kept('sampled', 'Leaving it for science', 'samples', ['samples'], ['cake', 'hotSauce', 'teaCozy', 'hairpin', 'mixTape', 'candyBar', 'saltBag', 'coatHanger', 'pickles', 'lockerKey']),
  kept('stewed', 'Putting it in the stew', 'stove', ['stove'], ['cottonBalls', 'sockPuppet', 'fanBelt', 'paperPalm', 'marshmallows', 'earmuffs', 'candyBar', 'teaCozy', 'suspenders']),
  spent('saltSpilled', 'Opening the salt', 'open', 'read', ['saltBag']),
  spent('eaten', 'Eating it', 'open', 'read', ['cake', 'marshmallows', 'candyBar']),
  spent('burst', 'Bursting the beach ball', 'push', 'read', ['beachBall']),
  spent('allPuffed', 'Running the hair dryer down', 'turnon', 'read', ['hairDryer']),
  spent('straightened', 'Straightening the hairpin', 'pull', 'whatis', ['hairpin']),
  spent('squeezed', 'Squeezing the toothpaste', 'push', 'read', ['toothpaste']),
  spent('unspooled', 'Pulling the tape out', 'pull', 'read', ['mixTape']),
];

// ---- How a bad ending goes ----

const scene = telling(verbs);
const dark = stage('dark', 'Nowhere', art.dark);
const wait = (n: number): Step => ({ wait: n });
const set = (id: string, to: number): Step => ({ state: id, to });
const whole = (id: string, images: ReturnType<typeof art.pictures>) => prop(id, [0, 0, 320, 136], images);
const called = (id: string) => word('Names of the bad endings', id);
const three = (room: string, ...at: [x: number, y: number][]): Step[] => KIDS.map((k, i) => put(k, room, at[i][0], at[i][1], 'S'));

const gathered = flag('gathered');
/** Nobody gets to do anything else once they're all standing in a line. */
const notNow = (verbsFor: string, thing: string): Rule[] => any(verbsFor, thing, ...cue('Doing anything else, once everybody is here')).map((r) => when([gathered], r));

// ---- Saying who, and being wrong ----

/** What the outside door looks like from the inside. */
const theDoor: Step[] = [{ cut: 'boots', x: 256 }, wait(60)];
/** Everybody at breakfast, looking at a plate. */
const table = stage('breakfast', 'The mess hall, in the morning', art.breakfast, [prop('chairs', [0, 0, 320, 136], art.pictures(art.onePlate))]);
const ROOM_FOR = [40, 88, 136, 184, 232, 280];
/** Everybody but whoever is `gone`, in the room with the table. */
const seated = (...gone: string[]): Step[] => [
  ...CREW.map((id, i) => put(id, 'breakfast', ROOM_FOR[i], 112, 'S')),
  ...gone.map((id): Step => ({ hide: id })),
];
/** Only once everybody is here, and only about somebody it isn't. Getting it right comes first. */
const accused = (verb: string, whom: readonly string[], then: (who: string) => Step[], ...conds: ReturnType<typeof flag>[]): Rule[] =>
  whom.map((who) => when([gathered, ...conds], on(verb, who, ...then(who))));

const twelve: BadEnding = {
  id: 'twelve', name: called('twelve'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'airlock' },
  rooms: [table],
  rules: [
    ...rightly,
    when([gathered, flag('isNice')], on('push', '$extra', ...theNiceOne())),
    ...accused('push', CREW, (who) => [...cue('Twelve'), ...scene('open',
      wait(60),
      ...cue('Twelve', 2),
      { hide: who },
      ...theDoor,
      ...cue('Twelve', 3),
      wait(90),
      ...cue('Twelve', 4),
      wait(120),
      ...cue('Twelve', 5),
      ...seated(),
      show('breakfast'),
      { tune: 'stillSupper' },
      wait(90),
      ...cue('Twelve', 6),
      wait(60),
      ...cue('Twelve', 7),
      wait(90)), ...cue('Twelve', 8, { as: 'twelve' })]),
  ],
};

/** Right about who, and wrong about what. */
function theNiceOne(): Step[] {
  return [...cue('The Nice One'), ...scene('close',
    wait(60),
    ...cue('The Nice One', 2),
    { hide: '$extra' },
    ...theDoor,
    ...cue('The Nice One', 3),
    wait(90),
    ...cue('The Nice One', 4),
    ...seated('$extra'),
    show('breakfast'),
    { tune: 'nobody' },
    wait(90),
    ...cue('The Nice One', 5),
    wait(60),
    ...cue('The Nice One', 6),
    wait(90)), ...cue('The Nice One', 7, { as: 'niceOne' })];
}
const niceOne: BadEnding = {
  id: 'niceOne', name: called('niceOne'), good: false, kind: 'always', withTwist: NICE,
  sign: { verb: 'read', a: 'hatch' },
  rules: [...rightly, when([gathered, flag('isNice')], on('push', '$extra', ...theNiceOne()))],
};

const eleven: BadEnding = {
  id: 'eleven', name: called('eleven'), good: false, kind: 'always', withTwist: NICE,
  sign: { verb: 'read', a: 'chart' },
  rooms: [table],
  rules: [
    ...rightly,
    ...accused('pull', CREW, () => [...cue('Eleven'), ...scene('read',
      wait(60),
      ...cue('Eleven', 2),
      wait(60),
      ...cue('Eleven', 3),
      { hide: '$extra' },
      ...theDoor,
      ...cue('Eleven', 4),
      wait(90),
      ...seated('$extra'),
      show('breakfast'),
      { tune: 'nobody' },
      wait(60),
      ...cue('Eleven', 5),
      wait(90),
      ...cue('Eleven', 6),
      wait(90)), ...cue('Eleven', 7, { as: 'eleven' })], flag('isNice')),
  ],
};

const seconds: BadEnding = {
  id: 'seconds', name: called('seconds'), good: false, kind: 'always', withTwist: MEAN,
  sign: { verb: 'read', a: 'hatch' },
  rooms: [table, dark],
  rules: accused('pull', CREW, () => [...cue('Seconds'), ...scene('give',
    wait(60),
    ...cue('Seconds', 2),
    ...seated(),
    show('breakfast'),
    { tune: 'stillSupper' },
    wait(60),
    ...cue('Seconds', 3),
    show('dark'),
    { hush: true },
    wait(60),
    ...cue('Seconds', 4),
    wait(150),
    ...cue('Seconds', 5),
    ...CREW.map((id): Step => ({ hide: id })),
    put('$extra', 'breakfast', 160, 112, 'S'),
    show('breakfast'),
    wait(90),
    ...cue('Seconds', 6),
    wait(60),
    ...cue('Seconds', 7),
    wait(90)), ...cue('Seconds', 8, { as: 'seconds' })], flag('isNice', false)),
};

// ---- The rest of what not to do ----

const rescuePlane: BadEnding = {
  id: 'rescuePlane', name: called('rescuePlane'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'mike' },
  rooms: [stage('fromTheAir', 'Up', art.fromTheAir, [whole('bases', art.pictures(...art.moreBases))])],
  rules: [
    on('read', 'mike', ...cue('Read: microphone')),
    ...any('use turnon push pickup', 'mike', ...cue('Use / Turn on / Push / Pick up: microphone, while the radio is dead')).map((r) => when([flag('radioWorks', false)], r)),
    ...any('use turnon push pickup', 'mike', ...cue('Rescue Plane'), ...scene('open',
      wait(60),
      ...cue('Rescue Plane', 2),
      wait(60),
      ...cue('Rescue Plane', 3),
      ...three('outside', [416, 122], [448, 126], [392, 126]),
      { cut: 'outside', x: 480 },
      wait(60),
      set('plane', 1),
      wait(60),
      ...cue('Rescue Plane', 4),
      wait(60),
      ...cue('Rescue Plane', 5),
      show('fromTheAir'),
      { tune: 'nobody' },
      wait(90),
      ...cue('Rescue Plane', 6),
      set('bases', 1),
      wait(90),
      ...cue('Rescue Plane', 7),
      set('bases', 2),
      wait(90),
      ...cue('Rescue Plane', 8),
      wait(90),
      ...cue('Rescue Plane', 9),
      wait(90)), ...cue('Rescue Plane', 10, { as: 'rescuePlane' })),
  ],
};

const spares: BadEnding = {
  id: 'spares', name: called('spares'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'freezer' },
  rooms: [stage('inFreezer', 'The walk-in freezer', art.inFreezer, [whole('frost', art.pictures(art.frosted))]), dark],
  rules: [
    on('read', 'freezer', ...cue('Read: walk-in freezer')),
    ...notNow('open pull use', 'freezer'),
    ...any('open pull use', 'freezer', ...cue('Spares'), ...scene('close',
      ...CREW.map((id, i) => put(id, 'inFreezer', ROOM_FOR[i], 112, 'S')),
      // With their backs to us, looking.
      ...KIDS.map((id, i) => put(id, 'inFreezer', [112, 160, 208][i], 130, 'N')),
      set('frost', 1),
      show('inFreezer'),
      wait(90),
      ...cue('Spares', 2),
      { tune: 'dread' },
      wait(60),
      ...cue('Spares', 3),
      wait(60),
      ...cue('Spares', 4),
      wait(120),
      ...cue('Spares', 5),
      show('dark'),
      { hush: true },
      wait(60),
      ...cue('Spares', 6),
      wait(90),
      ...cue('Spares', 7),
      wait(90)), ...cue('Spares', 8, { as: 'spares' })),
  ],
};

const tropical: BadEnding = {
  id: 'tropical', name: called('tropical'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'thermostat' },
  rooms: [stage('puddle', 'Station Zero, from outside', art.puddle, [whole('sinking', art.pictures(...art.melting))])],
  rules: [
    on('read', 'thermostat', ...cue('Read: thermostat')),
    ...notNow('push pull turnon use', 'thermostat'),
    ...any('push pull turnon use', 'thermostat', ...cue('Tropical'), ...scene('turnoff',
      wait(60),
      ...cue('Tropical', 2),
      { tune: 'luau' },
      wait(60),
      ...cue('Tropical', 3),
      show('puddle'),
      wait(60),
      ...cue('Tropical', 4),
      set('sinking', 1),
      wait(60),
      ...cue('Tropical', 5),
      set('sinking', 2),
      wait(60),
      ...cue('Tropical', 6),
      set('sinking', 3),
      wait(90),
      ...cue('Tropical', 7),
      wait(90)), ...cue('Tropical', 8, { as: 'tropical' })),
  ],
};

const unscrewed: BadEnding = {
  id: 'unscrewed', name: called('unscrewed'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'pole' },
  rooms: [stage('farOff', 'A long way off', art.farOff, [whole('world', art.pictures(...art.worlds))])],
  rules: [
    on('read', 'pole', ...cue('Read: South Pole')),
    ...any('push pull use', 'pole', ...cue('Righty Tighty'), ...scene('turnoff',
      wait(60),
      ...cue('Righty Tighty', 2),
      wait(60),
      ...cue('Righty Tighty', 3),
      wait(90),
      ...cue('Righty Tighty', 4),
      show('farOff'),
      set('world', 1),
      wait(60),
      ...cue('Righty Tighty', 5),
      set('world', 2),
      ...cue('Righty Tighty', 6),
      set('world', 3),
      ...cue('Righty Tighty', 7),
      set('world', 4),
      wait(90),
      ...cue('Righty Tighty', 8),
      wait(90)), ...cue('Righty Tighty', 9, { as: 'unscrewed' })),
  ],
};

const oldBreath: BadEnding = {
  id: 'oldBreath', name: called('oldBreath'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'oldAir' },
  rooms: [dark],
  rules: [
    on('read', 'oldAir', ...cue('Read: oldest ice')),
    ...any('open push pull use', 'oldAir', ...cue('Old Breath'), ...scene('close',
      wait(90),
      ...cue('Old Breath', 2),
      wait(60),
      ...cue('Old Breath', 3),
      show('dark'),
      { tune: 'breathing' },
      wait(120),
      ...cue('Old Breath', 4),
      wait(90),
      ...cue('Old Breath', 5),
      wait(90),
      ...cue('Old Breath', 6),
      wait(120)), ...cue('Old Breath', 7, { as: 'oldBreath' })),
  ],
};

const twelveDown: BadEnding = {
  id: 'twelveDown', name: called('twelveDown'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'crossword' },
  rooms: [stage('grid', 'The crossword', art.grid, [whole('filled', art.pictures(...art.filled))])],
  rules: [
    on('read', 'crossword', ...cue('Read: crossword')),
    ...notNow('use fix pickup', 'crossword'),
    ...any('use fix pickup', 'crossword', ...cue('Twelve Down'), ...scene('read',
      { hide: 'cookie' },
      wait(60),
      ...cue('Twelve Down', 2),
      wait(60),
      // Just above the picture, where they can be heard but not seen. ScummVM leaves out the lines of anybody who isn't in the room.
      ...KIDS.map((id) => put(id, 'grid', 0, 0, 'S')),
      show('grid'),
      ...cue('Twelve Down', 3),
      { tune: 'dread' },
      set('filled', 1),
      wait(60),
      ...cue('Twelve Down', 4),
      set('filled', 2),
      wait(60),
      ...cue('Twelve Down', 5),
      wait(60),
      ...cue('Twelve Down', 6),
      { hush: true },
      set('filled', 3),
      wait(90),
      ...cue('Twelve Down', 7),
      wait(120)), ...cue('Twelve Down', 8, { as: 'twelveDown' })),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

/** They have all known each other for ever. Nobody can say the same about the kids. */
const showOfHands: BadEnding = {
  id: 'showOfHands', name: called('showOfHands'), good: false, kind: 'drift',
  rooms: [table, dark],
  rules: [],
  clock: {
    id: 'voting', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Show of Hands'),
      quiet, quiet, quiet,
      cue('Show of Hands', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Show of Hands', 3)],
      quiet, quiet,
      [...scene('push',
        ...seated(),
        ...three('breakfast', [112, 128], [160, 130], [208, 128]),
        show('breakfast'),
        wait(90),
        ...cue('Show of Hands', 4),
        { tune: 'dread' },
        wait(60),
        ...cue('Show of Hands', 5),
        wait(60),
        ...cue('Show of Hands', 6),
        wait(60),
        ...cue('Show of Hands', 7),
        ...cue('Show of Hands', 8),
        wait(60),
        ...cue('Show of Hands', 9),
        { hush: true },
        wait(90),
        ...cue('Show of Hands', 10),
        show('dark'),
        wait(90),
        ...cue('Show of Hands', 11),
        wait(90)), ...cue('Show of Hands', 12, { as: 'showOfHands' })],
    ],
  },
};

const blackout = (n: number): Step[] => [show('dark'), wait(n)];
/** Every time the lights come back on, there are fewer of them. */
const lightsOut: BadEnding = {
  id: 'lightsOut', name: called('lightsOut'), good: false, kind: 'drift',
  rooms: [table, dark],
  rules: [],
  clock: {
    id: 'flickering', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Lights Out'),
      quiet, quiet, quiet,
      cue('Lights Out', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Lights Out', 3)],
      quiet, quiet,
      [...scene('turnon',
        ...seated(),
        ...three('breakfast', [112, 128], [160, 130], [208, 128]),
        show('breakfast'),
        wait(60),
        ...cue('Lights Out', 4),
        wait(60),
        ...cue('Lights Out', 5),
        ...blackout(60),
        ...cue('Lights Out', 6),
        ...['auger', 'cookie', 'gasket'].map((id): Step => ({ hide: id })),
        show('breakfast'),
        wait(60),
        ...cue('Lights Out', 7),
        ...blackout(60),
        ...cue('Lights Out', 8),
        ...['bly', 'sparks'].map((id): Step => ({ hide: id })),
        show('breakfast'),
        ...cue('Lights Out', 9),
        ...blackout(90),
        ...cue('Lights Out', 10),
        { hide: 'vesper' },
        show('breakfast'),
        wait(60),
        ...cue('Lights Out', 11),
        ...blackout(150),
        ...cue('Lights Out', 12),
        ...KIDS.map((id): Step => ({ hide: id })),
        set('chairs', 1),
        show('breakfast'),
        { tune: 'stillSupper' },
        wait(120),
        ...cue('Lights Out', 13),
        wait(120)), ...cue('Lights Out', 14, { as: 'lightsOut' })],
    ],
  },
};

// ---- The big one ----

const running = flag('drillOn');
const past = flag('redLine');
const tooLate = cue('Too late to do anything else');
const down = (n: number): Step[] => [{ cut: 'tunnel', x: 160 }, set('drill', n), set('gauge', n), wait(60)];
/**
 * It can be turned off until the needle passes the line. It has to look like nothing in the other scenarios: the ice cracks from here to the edge of the map, and then
 * it gets light, slowly, from the wrong side. Gold, never white.
 */
const pastTheRedLine: BadEnding = {
  id: 'pastTheRedLine', name: called('pastTheRedLine'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'gauge' },
  dooms: [{ id: 'redLineDoom', name: word('Names of the ways to go wrong', 'redLineDoom'), when: [past], sign: { verb: 'read', a: 'gauge' } }],
  rooms: [stage('allTheIce', 'All of it', art.allTheIce, [whole('dawning', art.pictures(...art.dawning))])],
  rules: [
    // Too late for anything else.
    ...any('push pull use', 'gong', ...tooLate).map((r) => when([past], r)),
    ...['generator', 'radioSet', 'lockerTwelve', 'hatch'].flatMap((id) => ['use', 'give'].map((verb) => when([past], pair(verb, '*', id, ...tooLate)))),
    ...['generator', 'radioSet'].map((id) => when([past], pair('fix', id, '*', ...tooLate))),
    when([past], pair('unlock', 'lockerTwelve', '*', ...tooLate)),

    on('read', 'gauge', ...cue('Read: depth gauge')),
    on('read', 'drill', ...cue('Read: depth gauge')),
    when([past], on('whatis', 'drill', ...cue('What is: big drill, once the handle is off'))),
    when([running], on('whatis', 'drill', ...cue('What is: big drill, while it runs'))),
    ...['turnoff', 'pull'].flatMap((verb) => [
      when([past], on(verb, 'drill', ...cue('Turn off / Pull: big drill, once the handle is off'))),
      when([running], on(verb, 'drill',
        { set: 'drillOn', to: false }, { set: 'shaking', to: false }, { tune: null }, set('drill', 0), set('gauge', 0), { rewind: 'drillClock' }, { set: 'closeCall', to: true },
        ...cue('Turn off / Pull: big drill, while it runs'))),
    ]),
    ...['turnon', 'push', 'use'].flatMap((verb) => [
      when([running], on(verb, 'drill', ...cue('Turn on / Push / Use: big drill, while it runs'))),
      on(verb, 'drill',
        ...cue('Turn on / Push / Use: big drill'),
        set('drill', 1), set('gauge', 1), { set: 'drillOn', to: true },
        wait(60),
        ...cue('Turn on / Push / Use: big drill', 2),
        wait(60),
        ...cue('Turn on / Push / Use: big drill', 3)),
    ]),
  ],
  clock: {
    id: 'drillClock', when: [running],
    beats: [
      quiet,
      cue('Past the Red Line'),
      quiet,
      cue('Past the Red Line', 2),
      quiet,
      [{ set: 'shaking', to: true }, { tune: 'drilling' }, ...cue('Past the Red Line', 3)],
      quiet,
      cue('Past the Red Line', 4),
      [...down(2), ...cue('Past the Red Line', 5), { set: 'redLine', to: true }, { back: true }],
      [{ tune: 'drillingDown' }, ...cue('Past the Red Line', 6)],
      quiet,
      [...down(3), ...cue('Past the Red Line', 7), { back: true }],
      cue('Past the Red Line', 8),
      [{ hush: true }, ...cue('Past the Red Line', 9)],
      quiet,
      [...scene('whatis',
        show('allTheIce'),
        put('clue', 'allTheIce', 112, 130, 'N'),
        put('record', 'allTheIce', 160, 130, 'N'),
        put('nana', 'allTheIce', 208, 130, 'N'),
        wait(90),
        ...cue('Past the Red Line', 10),
        set('dawning', 1),
        wait(90),
        ...cue('Past the Red Line', 11),
        set('dawning', 2),
        wait(90),
        ...cue('Past the Red Line', 12),
        set('dawning', 3),
        { tune: 'underneath' },
        wait(150),
        ...cue('Past the Red Line', 13),
        set('dawning', 4),
        wait(90),
        ...cue('Past the Red Line', 14),
        set('dawning', 5),
        wait(120),
        set('dawning', 6),
        ...cue('Past the Red Line', 15),
        set('dawning', 7),
        wait(150),
        ...cue('Past the Red Line', 16),
        set('dawning', 8),
        wait(180)), ...cue('Past the Red Line', 17, { as: 'pastTheRedLine' })],
    ],
  },
};

export const endings: BadEnding[] = [
  pastTheRedLine, twelve, niceOne, eleven, seconds, showOfHands, lightsOut, rescuePlane, spares, tropical, unscrewed, oldBreath, twelveDown,
];
