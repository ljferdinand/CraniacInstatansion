/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { KIDS, type Kid, at, flag, has, kid, lost, on, pair, state, open, when } from '../script.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import { SCREEN_X } from '../rules.ts';
import { verbs } from '../verbs.ts';
import * as art from '../rooms/endings.ts';
import { canvases as booth } from '../rooms/booth.ts';

const { cue, word } = open('trouble');

// ---- Wasting something the night can't do without ----

const scene = telling(verbs);
const foods = ['pickles', 'sardines', 'marshmallows', 'licorice'];

export const ruins: Ruin[] = [
  ruin('ateIt', word('Names of the ways to go wrong', 'ateIt'), { verb: 'whatis', a: '$item' }, [...foods, 'popcornBox'], [
    when([kid('gus'), has('$item')], on('open', '$item', ...cue('Open: it, as GUS, holding it'), { wait: 60 }, ...waste('ateIt'), ...cue('Open: it, as GUS, holding it', 2))),
    on('whatis', '$item', ...cue('What is: it')),
  ]),
  ruin('raccoonAteIt', word('Names of the ways to go wrong', 'raccoonAteIt'), { verb: 'read', a: 'crate' }, foods, [
    ...['give', 'use'].map((verb) => pair(verb, '$item', 'crate', ...cue('Give / Use: it to crate'), ...waste('raccoonAteIt'), ...cue('Give / Use: it to crate', 2))),
    on('read', 'crate', ...cue('Read: crate')),
  ], { wantedBy: 'clerk', withoutGiver: 'raccoon' }),
  ruin('wrongMouth', word('Names of the ways to go wrong', 'wrongMouth'), { verb: 'read', a: 'crate' }, foods, [
    ...['give', 'use'].map((verb) => pair(verb, '$item', 'crate', ...cue('Give / Use: it to crate (Feeding the usher the wrong snack)'), ...waste('wrongMouth'), ...cue('Give / Use: it to crate (Feeding the usher the wrong snack)', 2))),
    on('read', 'crate', ...cue('Read: crate (Feeding the usher the wrong snack)')),
  ], { wantedBy: 'clerk', withGiver: 'raccoon' }),
  ruin('letThemGo', word('Names of the ways to go wrong', 'letThemGo'), { verb: 'whatis', a: 'glowJar' }, ['glowJar'], [
    on('open', 'glowJar', ...cue('Open: jar of fireflies'), ...waste('letThemGo'), { wait: 60 }, ...cue('Open: jar of fireflies', 2)),
  ]),
  ruin('deadBatteries', word('Names of the ways to go wrong', 'deadBatteries'), { verb: 'read', a: 'flashlight' }, ['flashlight'], [
    on('turnon', 'flashlight', ...cue('Turn on: flashlight'), ...waste('deadBatteries'), ...cue('Turn on: flashlight', 2)),
  ]),
  ruin('brokeLamp', word('Names of the ways to go wrong', 'brokeLamp'), { verb: 'read', a: 'headlight' }, ['headlight'], [
    on('open', 'headlight', ...cue('Open: headlight'), ...waste('brokeLamp'), ...cue('Open: headlight', 2)),
  ]),
  ruin('soaked', word('Names of the ways to go wrong', 'soaked'), { verb: 'read', a: 'sink' }, ['paper'], [
    pair('use', 'paper', 'sink', ...cue('Use: toilet paper with sink'), ...waste('soaked'), ...cue('Use: toilet paper with sink', 2)),
    on('read', 'sink', ...cue('Read: sink')),
  ]),
  ruin('confiscated', word('Names of the ways to go wrong', 'confiscated'), { verb: 'read', a: 'tickets' }, ['tickets'], [
    ...[pair('give', 'tickets', 'crumb'), pair('use', 'tickets', 'crumb'), pair('bribe', 'crumb', 'tickets')].map((r) => ({
      ...r, do: [...cue('Handing the tickets to the manager, wasted'), ...waste('confiscated'), ...cue('Handing the tickets to the manager, wasted', 2)],
    })),
  ]),
  ruin('unknit', word('Names of the ways to go wrong', 'unknit'), { verb: 'whatis', a: 'scarf' }, ['scarf'], [
    on('rewind', 'scarf', ...cue('Rewind: endless scarf'), ...waste('unknit'), ...cue('Rewind: endless scarf', 2)),
  ]),
  ruin('blewFuse', word('Names of the ways to go wrong', 'blewFuse'), { verb: 'read', a: 'popcorn' }, ['fuse'], [
    pair('use', 'fuse', 'popcorn', ...cue('Use: glass fuse with popcorn machine'), ...waste('blewFuse'), ...cue('Use: glass fuse with popcorn machine', 2)),
    on('read', 'popcorn', ...cue('Read: popcorn machine')),
  ]),
  ruin('swallowed', word('Names of the ways to go wrong', 'swallowed'), { verb: 'read', a: 'phone' }, ['quarter', 'token'], [
    pair('use', '$item', 'phone', ...cue('Use: it with pay phone'), ...waste('swallowed'), ...cue('Use: it with pay phone', 2)),
    on('read', 'phone', ...cue('Read: pay phone')),
  ]),
  ruin('feathers', word('Names of the ways to go wrong', 'feathers'), { verb: 'read', a: 'pillow' }, ['pillow'], [
    on('open', 'pillow', ...cue('Open: good pillow'), ...waste('feathers'), ...cue('Open: good pillow', 2)),
  ]),
  ruin('exposed', word('Names of the ways to go wrong', 'exposed'), { verb: 'whatis', a: 'reel' }, ['reel'], [
    on('open', 'reel', ...cue('Open: reel three'), ...waste('exposed'), { wait: 60 }, ...cue('Open: reel three', 2)),
  ]),
];

const dark = stage('dark', 'Nowhere', art.dark);
/** Out of sight. */
const vanish = (k: string): Step => put(k, 'dark', 160, 118, 'S');

const nowShowing: BadEnding = {
  id: 'nowShowing', name: word('Names of the bad endings', 'nowShowing'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'projector' },
  rooms: [dark],
  rules: [
    on('read', 'projector', ...cue('Read: projector')),
    when([state('beam', 1)], on('open', 'projector', ...scene('rewind',
      ...cue('Now Showing'),
      { hide: 'filmMummy' },
      put('roxy', 'tomb', 120, 122, 'E'),
      put('gus', 'tomb', 196, 126, 'E'),
      put('dee', 'tomb', 160, 116, 'E'),
      show('tomb'),
      { wait: 90 },
      { tune: 'crypt' },
      ...cue('Now Showing', 2),
      { walk: 'gus', to: { x: 280, y: 122 } },
      ...cue('Now Showing', 3),
      { cut: 'lot', x: SCREEN_X },
      { wait: 60 },
      ...cue('Now Showing', 4),
      show('dark'),
      ...cue('Now Showing', 5),
      { hush: true },
      { wait: 90 }), ...cue('Now Showing', 6, { as: 'nowShowing' }))),
  ],
};

const others = (k: Kid) => KIDS.filter((o) => o !== k);
const theBackSeat: BadEnding = {
  id: 'theBackSeat', name: word('Names of the bad endings', 'theBackSeat'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'windshield' },
  rooms: [stage('ride', 'The ride home', art.backSeat, [prop('mirrorGlass', [64, 8, 192, 48], art.mirrors)])],
  rules: [
    on('read', 'windshield', ...cue('Read: windshield')),
    ...KIDS.map((k) => when([at(k, 'tomb'), flag('settled'), state('frontDoor', 1)], on('rewind', 'projector',
      ...cue('The Back Seat'),
      { cut: 'lot', x: SCREEN_X },
      { state: 'screen', to: 1 },
      { wait: 60 },
      put(k, 'lot', SCREEN_X, 112, 'S'),
      ...cue('The Back Seat', 2, { by: k }),
      put(others(k)[0], 'lot', SCREEN_X - 44, 116, 'E'),
      put(others(k)[1], 'lot', SCREEN_X + 44, 116, 'W'),
      { state: 'screen', to: 3 },
      { wait: 90 },
      { if: [flag(lost(others(k)[0]))], then: cue('The Back Seat', 3, { by: others(k)[1] }), else: cue('The Back Seat', 4, { by: others(k)[0] }) },
      ...scene('close',
        show('ride'),
        { tune: 'carRadio' },
        { wait: 60 },
        ...cue('The Back Seat', 5),
        {
          if: [flag('lostOne')],
          then: [
            ...cue('The Back Seat', 6),
            { wait: 90 },
            { hush: true },
            { state: 'mirrorGlass', to: 1 },
            { wait: 60 },
            ...cue('The Back Seat', 7),
            { wait: 60 },
            { tune: 'dread' },
            ...cue('The Back Seat', 8),
          ],
          else: [
            { state: 'mirrorGlass', to: 1 },
            ...cue('The Back Seat', 9),
            { wait: 90 },
            { hush: true },
            { state: 'mirrorGlass', to: 2 },
            { wait: 60 },
            ...cue('The Back Seat', 10),
            { wait: 60 },
            { tune: 'dread' },
            ...cue('The Back Seat', 11),
          ],
        },
        { wait: 90 }), ...cue('The Back Seat', 12, { as: 'theBackSeat' })))),
  ],
};

const audioOnly: BadEnding = {
  id: 'audioOnly', name: word('Names of the bad endings', 'audioOnly'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'speaker' },
  rooms: [stage('bedroom', 'A bedroom', art.bedroom, [prop('speakerGlow', [192, 24, 56, 40], [art.speakerOn])])],
  rules: [
    on('read', 'speaker', ...cue('Read: speaker')),
    on('pickup', 'speaker', ...cue('Audio Only'), ...scene('turnoff',
      show('bedroom'),
      { wait: 90 },
      ...cue('Audio Only', 2),
      { state: 'speakerGlow', to: 1 },
      { tune: 'crackle' },
      { wait: 60 },
      ...cue('Audio Only', 3),
      { wait: 60 },
      ...cue('Audio Only', 4),
      { wait: 90 },
      {
        if: [flag('lostOne')],
        then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: cue('Audio Only', 5, { blanks: { them: k } }) })),
        else: cue('Audio Only', 6),
      },
      { state: 'speakerGlow', to: 0 },
      { hush: true },
      { wait: 90 }), ...cue('Audio Only', 7, { as: 'audioOnly' })),
  ],
};

const longVersion: BadEnding = {
  id: 'longVersion', name: word('Names of the bad endings', 'longVersion'), good: false, kind: 'dealt', withGiver: 'boothByHorn',
  sign: { verb: 'read', a: 'honkSign' },
  rooms: [dark],
  rules: [
    on('read', 'honkSign', ...cue('Read: sign at the gate')),
    ...['use', 'turnon'].map((verb) => when([at('crumbOut', 'lot')], on(verb, 'horn', ...cue('The Long Version'), ...scene('bribe',
      ...cue('The Long Version', 2),
      { wait: 60 },
      ...cue('The Long Version', 3),
      { wait: 60 },
      show('dark'),
      { tune: 'muzak' },
      ...cue('The Long Version', 4),
      { wait: 60 },
      {
        if: [flag('lostOne')],
        then: cue('The Long Version', 5),
        else: cue('The Long Version', 6),
      },
      ...cue('The Long Version', 7),
      { wait: 60 }), ...cue('The Long Version', 8, { as: 'longVersion' })))),
  ],
};

const madeToMeasure: BadEnding = {
  id: 'madeToMeasure', name: word('Names of the bad endings', 'madeToMeasure'), good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'hole' },
  rooms: [dark],
  rules: [
    on('whatis', 'hole', ...cue('What is: hole')),
    ...KIDS.map((k) => when([kid(k)], on('walk', 'hole', ...scene('walk',
      ...cue('Made to Measure', 1, { blanks: { them: k } }),
      { wait: 60 },
      ...cue('Made to Measure', 2),
      { cut: 'behind', x: 160 },
      vanish(k),
      { wait: 90 },
      { tune: 'dread' },
      ...cue('Made to Measure', 3),
      { wait: 120 },
      ...cue('Made to Measure', 4, { blanks: { them: k } }),
      { wait: 60 },
      ...cue('Made to Measure', 5),
      { wait: 60 }), ...cue('Made to Measure', 6, { as: 'madeToMeasure' })))),
  ],
};

const headcount: BadEnding = {
  id: 'headcount', name: word('Names of the bad endings', 'headcount'), good: false, kind: 'dealt',
  sign: { verb: 'open', a: 'crate' },
  rooms: [stage('eyes', 'The crate', art.eyes[0], [prop('moreEyes', [0, 0, 320, 136], art.eyes.slice(1))])],
  rules: [
    when([flag('warnedOff', false)], on('open', 'crate', ...cue('Open: crate, before the first try'), { set: 'warnedOff', to: true }, ...cue('Open: crate, before the first try', 2))),
    on('open', 'crate', ...cue('Headcount'), ...scene('give',
      show('eyes'),
      { wait: 90 },
      ...cue('Headcount', 2),
      { tune: 'scurry' },
      { state: 'moreEyes', to: 1 },
      { wait: 60 },
      ...cue('Headcount', 3),
      { state: 'moreEyes', to: 2 },
      { wait: 60 },
      ...cue('Headcount', 4),
      { state: 'moreEyes', to: 3 },
      ...cue('Headcount', 5),
      { wait: 90 }), ...cue('Headcount', 6, { as: 'headcount' })),
  ],
};

const theLift: BadEnding = {
  id: 'theLift', name: word('Names of the bad endings', 'theLift'), good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'road' },
  rooms: [stage('highway', 'The highway', art.highway, [prop('headlights', [80, 40, 160, 96], art.headlights)])],
  rules: [
    on('whatis', 'road', ...cue('What is: road home')),
    when([flag('thoughtTwice', false)], on('walk', 'road', { set: 'thoughtTwice', to: true }, ...cue('Walk to: road home, before the first try'))),
    on('walk', 'road', ...cue('A Lift Home'), ...scene('open',
      show('highway'),
      { wait: 90 },
      { tune: 'lateRadio' },
      { state: 'headlights', to: 1 },
      { wait: 60 },
      ...cue('A Lift Home', 2),
      { state: 'headlights', to: 2 },
      { wait: 60 },
      { state: 'headlights', to: 3 },
      ...cue('A Lift Home', 3),
      { wait: 60 },
      ...cue('A Lift Home', 4),
      {
        if: [flag(lost('dee'))],
        then: cue('A Lift Home', 5),
        else: cue('A Lift Home', 6),
      },
      { wait: 60 },
      ...cue('A Lift Home', 7),
      { wait: 90 }), ...cue('A Lift Home', 8, { as: 'theLift' })),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

const intermission: BadEnding = {
  id: 'intermission', name: word('Names of the bad endings', 'intermission'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'countdown', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Intermission'),
      quiet, quiet, quiet,
      cue('Intermission', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Intermission', 3)],
      quiet, quiet,
      [...scene('whatis',
        { cut: 'lot', x: SCREEN_X },
        { hide: 'pell' },
        { hide: 'mummy' },
        put('roxy', 'lot', SCREEN_X - 50, 118, 'N'),
        put('gus', 'lot', SCREEN_X, 122, 'N'),
        put('dee', 'lot', SCREEN_X + 50, 118, 'N'),
        { wait: 90 },
        ...cue('Intermission', 4),
        { wait: 90 },
        { tune: 'showtime' },
        ...cue('Intermission', 5),
        vanish('dee'),
        { wait: 90 },
        ...cue('Intermission', 6),
        vanish('gus'),
        { wait: 90 },
        ...cue('Intermission', 7),
        { wait: 120 },
        { hush: true },
        vanish('roxy'),
        { wait: 90 }), ...cue('Intermission', 8, { as: 'intermission' })],
    ],
  },
};

const lostAndFound: BadEnding = {
  id: 'lostAndFound', name: word('Names of the bad endings', 'lostAndFound'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'forgetting', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Lost and Found'),
      quiet, quiet, quiet,
      cue('Lost and Found', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Lost and Found', 3)],
      quiet, quiet,
      [...scene('heckle',
        { cut: 'gate', x: 160 },
        put('roxy', 'gate', 130, 122, 'W'),
        put('gus', 'gate', 170, 118, 'W'),
        put('dee', 'gate', 210, 124, 'W'),
        { wait: 60 },
        ...cue('Lost and Found', 4),
        { wait: 60 },
        ...cue('Lost and Found', 5),
        show('dark'),
        { tune: 'nobody' },
        { wait: 60 },
        ...cue('Lost and Found', 6),
        { wait: 90 }), ...cue('Lost and Found', 7, { as: 'lostAndFound' })],
    ],
  },
};

// ---- The big one ----

const running = flag('sevenRunning');
/** It takes no bulb and no power, and it can be stopped until the lever breaks. */
const reelSeven: BadEnding = {
  id: 'reelSeven', name: word('Names of the bad endings', 'reelSeven'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'sevenCan' },
  dooms: [{ id: 'sevenDoom', name: word('Names of the ways to go wrong', 'sevenDoom'), when: [flag('leverBroke')], sign: { verb: 'read', a: 'sevenCan' } }],
  rooms: [
    ...art.glare.map((image, i) => stage(`glare${i + 1}`, 'The lot', image)),
    stage('kitchen', 'Two towns over', art.kitchen, [prop('kitchenLight', [0, 0, 320, 136], art.kitchenLit)]),
    stage('white', 'Everywhere', art.white),
  ],
  objects: [
    { room: 'booth', object: prop('gauge', [208, 56, 16, 16], [0, 1, 2, 3].map((n) => art.gauge(booth.room, n).toImage()), { state: 1, scenery: false, stand: { x: 240, y: 110, face: 'N' } }) },
    { room: 'booth', object: prop('sevenOn', [168, 8, 32, 40], [art.sevenOn(booth.room).toImage()]) },
    { room: 'booth', object: prop('sevenCan', [0, 0, 8, 8], [], { name: word('Names of other things', 'sevenCan'), traits: ['item'], offstage: true, scenery: false, stand: { x: 32, y: 110, face: 'N' } }) },
  ],
  rules: [
    on('read', 'note', ...cue('Read: note')),
    on('read', 'shelf', ...cue('Read: shelf of reels')),
    on('whatis', 'shelf', ...cue('What is: shelf of reels')),
    when([flag('tookSeven', false)], on('pickup', 'shelf', { take: 'sevenCan' }, { set: 'tookSeven', to: true }, ...cue('Pick up: shelf of reels, before it is taken'))),
    on('whatis', 'sevenCan', ...cue('What is: unmarked reel')),
    on('read', 'sevenCan', ...cue('Read: unmarked reel')),
    on('open', 'sevenCan', ...cue('Open: unmarked reel')),
    on('rewind', 'sevenCan', ...cue('Rewind: unmarked reel')),

    when([running, flag('leverBroke')], on('turnoff', 'projector', ...cue('Turn off: projector, once reel seven runs, once the lever broke'))),
    when([running], on('turnoff', 'projector',
      { set: 'sevenRunning', to: false }, { set: 'sevenHum', to: false }, { tune: null }, { state: 'sevenOn', to: 0 }, { state: 'gauge', to: 1 }, { rewind: 'sevenClock' }, { set: 'closeCall', to: true },
      ...cue('Turn off: projector, once reel seven runs'))),
    when([running], on('turnon', 'projector', ...cue('Turn on: projector, once reel seven runs'))),
    when([running], on('rewind', 'projector', ...cue('Rewind: projector, once reel seven runs'))),
    when([running], on('open', 'projector', ...cue('Open: projector, once reel seven runs'))),
    when([running, flag('leverBroke')], on('whatis', 'projector', ...cue('What is: projector, once reel seven runs, once the lever broke'))),
    when([running], on('whatis', 'projector', ...cue('What is: projector, once reel seven runs'))),
    when([running], pair('use', '*', 'projector', ...cue('Use: anything with projector, once reel seven runs'))),
    when([state('reelOn', 1)], pair('use', 'sevenCan', 'projector', ...cue('Use: unmarked reel with projector, the film loaded'))),
    pair('use', 'sevenCan', 'projector',
      { lose: 'sevenCan' }, { state: 'sevenOn', to: 1 }, { state: 'gauge', to: 2 }, { set: 'sevenRunning', to: true },
      ...cue('Use: unmarked reel with projector'),
      { wait: 60 },
      ...cue('Use: unmarked reel with projector', 2)),
    when([state('gauge', 1)], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at COLD'))),
    when([state('gauge', 2)], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at WARM'))),
    when([state('gauge', 3)], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at HOT'))),
    on('whatis', 'gauge', ...cue('What is: the gauge')),
    on('read', 'gauge', ...cue('Read: the gauge')),
  ],
  clock: {
    id: 'sevenClock', when: [running],
    beats: [
      quiet,
      cue('Reel Seven'),
      quiet,
      [{ state: 'gauge', to: 3 }, ...cue('Reel Seven', 2)],
      quiet,
      [{ set: 'sevenHum', to: true }, { tune: 'hum' }, ...cue('Reel Seven', 3)],
      quiet, quiet,
      [{ cut: 'booth', x: 160 }, { state: 'gauge', to: 4 }, { wait: 60 }, ...cue('Reel Seven', 4), { set: 'leverBroke', to: true }, { back: true }],
      [{ tune: 'loudHum' }, ...cue('Reel Seven', 5)],
      quiet,
      [{ cut: 'lot', x: SCREEN_X }, { state: 'screen', to: 4 }, { wait: 90 }, ...cue('Reel Seven', 6), { back: true }],
      quiet,
      [{ hush: true }, ...cue('Reel Seven', 7)],
      quiet,
      [...scene('walk',
        { cut: 'glare1', x: 160 },
        { wait: 120 },
        ...cue('Reel Seven', 8),
        { cut: 'glare2', x: 160 },
        { wait: 120 },
        { cut: 'glare3', x: 160 },
        {
          if: [flag('lostOne')],
          then: cue('Reel Seven', 9),
          else: cue('Reel Seven', 10),
        },
        { wait: 90 },
        { cut: 'glare4', x: 160 },
        { wait: 120 },
        show('white'),
        { wait: 180 },
        show('kitchen'),
        { tune: 'kitchenRadio' },
        { wait: 120 },
        ...cue('Reel Seven', 11),
        { state: 'kitchenLight', to: 1 },
        { wait: 120 },
        ...cue('Reel Seven', 12),
        { hush: true },
        { state: 'kitchenLight', to: 2 },
        { wait: 90 },
        ...cue('Reel Seven', 13),
        { state: 'kitchenLight', to: 3 },
        { wait: 120 },
        show('white'),
        { wait: 90 },
        { tune: 'rumble' },
        { wait: 240 }), ...cue('Reel Seven', 14, { as: 'reelSeven' })],
    ],
  },
};

export const endings: BadEnding[] = [
  reelSeven, intermission, lostAndFound, nowShowing, theBackSeat, audioOnly, longVersion, madeToMeasure, headcount, theLift,
];
