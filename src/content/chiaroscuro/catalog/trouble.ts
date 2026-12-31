/** Ways to unravel the night, and the bad endings of Chiaroscuro: The Living Light. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { KIDS, flag, on, open, pair, state, when } from '../script.ts';
import { verbs } from '../verbs.ts';

const { cue, word } = open('trouble');
const scene = telling(verbs);
const both = (item: string, target: string, ...steps: Step[]) => ['use', 'give'].map((verb) => pair(verb, item, target, ...steps));

export const ruins: Ruin[] = [
  ruin('snuffed', word('Names of the ways to go wrong', 'snuffed'), { verb: 'read', a: 'draftWindow' }, ['sunCandle', 'emberLamp'], [
    ...both('$item', 'draftWindow', ...cue('Ruin: snuffed'), ...waste('snuffed'), ...cue('Ruin: snuffed', 2)),
    on('read', 'draftWindow', ...cue('Read: drafty window')),
  ]),
  ruin('drowned', word('Names of the ways to go wrong', 'drowned'), { verb: 'read', a: 'pool' }, ['starKey', 'waxSignet', 'chimeBell', 'tuningFork', 'silverMirror'], [
    ...both('$item', 'pool', ...cue('Ruin: drowned'), ...waste('drowned'), ...cue('Ruin: drowned', 2)),
    on('read', 'pool', ...cue('Read: reflective pool')),
  ]),
  ruin('burned', word('Names of the ways to go wrong', 'burned'), { verb: 'read', a: 'brazier' }, ['goldThread', 'moonSilk', 'lanternSilk', 'songLeaf', 'incense', 'amberDrop'], [
    ...both('$item', 'brazier', ...cue('Ruin: burned'), ...waste('burned'), ...cue('Ruin: burned', 2)),
    on('read', 'brazier', ...cue('Read: nave brazier')),
  ]),
  ruin('shattered', word('Names of the ways to go wrong', 'shattered'), { verb: 'read', a: 'slateBench' }, ['sunShard', 'glassDrop', 'reedFlute'], [
    ...both('$item', 'slateBench', ...cue('Ruin: shattered'), ...waste('shattered'), ...cue('Ruin: shattered', 2)),
    on('read', 'slateBench', ...cue('Read: slate bench')),
  ]),
  ruin('crushed', word('Names of the ways to go wrong', 'crushed'), { verb: 'read', a: 'sundial' }, ['camphor', 'petal', 'waxSeal'], [
    ...both('$item', 'sundial', ...cue('Ruin: crushed'), ...waste('crushed'), ...cue('Ruin: crushed', 2)),
    on('read', 'sundial', ...cue('Read: sundial')),
  ]),
  ruin('unraveled', word('Names of the ways to go wrong', 'unraveled'), { verb: 'whatis', a: '$item' }, ['goldThread', 'moonSilk'], [
    on('pull', '$item', ...cue('Ruin: unraveled'), ...waste('unraveled'), ...cue('Ruin: unraveled', 2)),
  ]),
  ruin('echoLost', word('Names of the ways to go wrong', 'echoLost'), { verb: 'read', a: 'fountain' }, ['songLeaf', 'chimeBell', 'reedFlute', 'tuningFork'], [
    ...both('$item', 'fountain', ...cue('Ruin: echoLost'), ...waste('echoLost'), ...cue('Ruin: echoLost', 2)),
    on('read', 'fountain', ...cue('Read: dry fountain')),
  ]),
  ruin('givenBack', word('Names of the ways to go wrong', 'givenBack'), { verb: 'read', a: 'lectern' }, ['waxSignet', 'starKey', 'emberLamp', 'sunCandle', 'camphor', 'waxSeal'], [
    ...both('$item', 'keeper', ...cue('Ruin: givenBack'), ...waste('givenBack'), ...cue('Ruin: givenBack', 2)),
    on('read', 'lectern', ...cue('Read: lectern')),
  ]),
];

const dark = stage('dark', 'Nowhere', art.dark);
const quiet: Step[] = [];

// ---- Dealt bad endings ----

const glassReflected: BadEnding = {
  id: 'glassReflected', name: word('Names of the bad endings', 'glassReflected'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'roseWindow' },
  rooms: [stage('glassStage', 'Inside the glass', art.stainedGlass)],
  rules: [
    on('read', 'roseWindow', ...cue('Read: rose window')),
    on('use', 'roseWindow', ...cue('Ending: glassReflected'), ...scene('close',
      show('glassStage'),
      { tune: 'mirrorSong' },
      { wait: 80 },
      ...cue('Ending: glassReflected', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: glassReflected', 3, { as: 'glassReflected' })),
  ],
};

const belfryToll: BadEnding = {
  id: 'belfryToll', name: word('Names of the bad endings', 'belfryToll'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'greatBell' },
  rooms: [stage('seaStage', 'The silver sea', art.silverSea)],
  rules: [
    on('read', 'greatBell', ...cue('Read: great bell')),
    ...['use', 'pull', 'push'].map((verb) => on(verb, 'greatBell', ...cue('Ending: belfryToll'), ...scene('walk',
      show('seaStage'),
      { tune: 'toll' },
      { wait: 80 },
      ...cue('Ending: belfryToll', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: belfryToll', 3, { as: 'belfryToll' }))),
  ],
};

const keeperOath: BadEnding = {
  id: 'keeperOath', name: word('Names of the bad endings', 'keeperOath'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'starBooks' },
  rooms: [stage('oathStage', 'The lectern', art.lecternHall)],
  rules: [
    on('read', 'starBooks', ...cue('Read: star charts')),
    on('use', 'loom', ...cue('Ending: keeperOath'), ...scene('read',
      show('oathStage'),
      { tune: 'naveAir' },
      { wait: 80 },
      ...cue('Ending: keeperOath', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: keeperOath', 3, { as: 'keeperOath' })),
  ],
};

const talking = flag('aspectQuiet', false);
const mothFeast: BadEnding = {
  id: 'mothFeast', name: word('Names of the bad endings', 'mothFeast'), good: false, kind: 'dealt', withTwist: 'moth',
  sign: { verb: 'read', a: 'moth' },
  rooms: [stage('mothStage', 'Dust and velvet', art.mothGlow)],
  rules: [
    on('read', 'moth', ...cue('Read: moth')),
    ...['use', 'pickup'].map((verb) => when([talking], on(verb, 'moth', ...cue('Ending: mothFeast'), ...scene('give',
      show('mothStage'),
      { tune: 'dread' },
      { wait: 80 },
      ...cue('Ending: mothFeast', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: mothFeast', 3, { as: 'mothFeast' })))),
  ],
};

const choirVerse: BadEnding = {
  id: 'choirVerse', name: word('Names of the bad endings', 'choirVerse'), good: false, kind: 'dealt', withTwist: 'choir',
  sign: { verb: 'read', a: 'choir' },
  rooms: [stage('choirStage', 'The fourth note', art.choirHall)],
  rules: [
    on('read', 'choir', ...cue('Read: choir')),
    ...['use', 'pickup'].map((verb) => when([talking], on(verb, 'choir', ...cue('Ending: choirVerse'), ...scene('give',
      show('choirStage'),
      { tune: 'mirrorSong' },
      { wait: 80 },
      ...cue('Ending: choirVerse', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: choirVerse', 3, { as: 'choirVerse' })))),
  ],
};

const eclipseWait: BadEnding = {
  id: 'eclipseWait', name: word('Names of the bad endings', 'eclipseWait'), good: false, kind: 'dealt', withTwist: 'eclipse',
  sign: { verb: 'read', a: 'eclipse' },
  rooms: [stage('ecStage', 'The dark pane', art.eclipseGlass)],
  rules: [
    on('read', 'eclipse', ...cue('Read: eclipse')),
    ...['use', 'pickup'].map((verb) => when([talking], on(verb, 'eclipse', ...cue('Ending: eclipseWait'), ...scene('give',
      show('ecStage'),
      { tune: 'nobody' },
      { wait: 80 },
      ...cue('Ending: eclipseWait', 2),
      { hush: true },
      { wait: 60 }), ...cue('Ending: eclipseWait', 3, { as: 'eclipseWait' })))),
  ],
};

// ---- Drift endings (when a night is ruined) ----

const longTwilight: BadEnding = {
  id: 'longTwilight', name: word('Names of the bad endings', 'longTwilight'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'twilightClock', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Ending: longTwilight'),
      quiet, quiet,
      cue('Ending: longTwilight', 2),
      quiet,
      [...scene('whatis',
        show('dark'),
        { tune: 'nobody' },
        { wait: 80 },
        ...cue('Ending: longTwilight', 3),
        { hush: true },
        { wait: 60 }), ...cue('Ending: longTwilight', 4, { as: 'longTwilight' })],
    ],
  },
};

const silentChoir: BadEnding = {
  id: 'silentChoir', name: word('Names of the bad endings', 'silentChoir'), good: false, kind: 'drift',
  rooms: [dark, stage('paneStage', 'Glass', art.stainedGlass)],
  rules: [],
  clock: {
    id: 'silenceClock', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Ending: silentChoir'),
      quiet, quiet,
      cue('Ending: silentChoir', 2),
      quiet,
      [...scene('open',
        show('paneStage'),
        { tune: 'mirrorSong' },
        { wait: 80 },
        ...cue('Ending: silentChoir', 3),
        { hush: true },
        { wait: 60 }), ...cue('Ending: silentChoir', 4, { as: 'silentChoir' })],
    ],
  },
};

// ---- The always ending: the Forbidden Cinder Bowl ----

const lit = flag('cinderLit');
const broke = flag('latchBroke');
const tooLate = cue('Too late for the Living Light');

const paleAsh: BadEnding = {
  id: 'paleAsh', name: word('Names of the bad endings', 'paleAsh'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'cinderBowl' },
  dooms: [{ id: 'ashDoom', name: word('Names of the ways to go wrong', 'ashDoom'), when: [broke], sign: { verb: 'read', a: 'cinderBowl' } }],
  rooms: [
    stage('ashLook', 'The ridge', art.overlook, [prop('ashen', [0, 0, 320, 136], art.ashen)]),
    dark,
  ],
  rules: [
    ...['use', 'give', 'fix'].flatMap((verb) => ['livingLight', '$aspect'].map((id) => when([broke], verb === 'fix' ? pair(verb, id, '*', ...tooLate) : pair(verb, '*', id, ...tooLate)))),
    on('read', 'cinderBowl', ...cue('Read: cinder bowl')),
    when([broke], on('turnoff', 'cinderBowl', ...cue('Quench: cinder bowl, latch broken'))),
    when([lit], on('turnoff', 'cinderBowl',
      { set: 'cinderLit', to: false }, { set: 'cinderRoar', to: false }, { tune: null }, { state: 'cinderFire', to: 0 }, { state: 'cinderGauge', to: 1 }, { rewind: 'ashClock' }, { set: 'closeCall', to: true },
      ...cue('Quench: cinder bowl, saved'))),
    when([lit], on('turnon', 'cinderBowl', ...cue('Kindle: cinder bowl, already lit'))),
    when([lit], on('open', 'cinderBowl', ...cue('Open: cinder bowl, already lit'))),
    when([broke], on('whatis', 'cinderBowl', ...cue('What is: cinder bowl, latch broken'))),
    when([lit], on('whatis', 'cinderBowl', ...cue('What is: cinder bowl, lit'))),
    ...['turnon', 'push', 'use'].map((verb) => on(verb, 'cinderBowl',
      { state: 'cinderFire', to: 1 }, { state: 'cinderGauge', to: 2 }, { set: 'cinderLit', to: true },
      ...cue('Kindle: cinder bowl'),
      { wait: 50 },
      ...cue('Kindle: cinder bowl', 2))),
    when([state('cinderGauge', 2)], on('whatis', 'cinderGauge', ...cue('Gauge: warm'))),
    when([state('cinderGauge', 3)], on('whatis', 'cinderGauge', ...cue('Gauge: bright'))),
    when([state('cinderGauge', 4)], on('whatis', 'cinderGauge', ...cue('Gauge: breaking'))),
    when([state('cinderGauge', 5)], on('whatis', 'cinderGauge', ...cue('Gauge: ash'))),
    on('read', 'cinderGauge', ...cue('Read: cinder gauge')),
  ],
  clock: {
    id: 'ashClock', when: [lit],
    beats: [
      quiet,
      cue('Pale Ash'),
      [{ state: 'cinderGauge', to: 3 }, ...cue('Pale Ash', 2)],
      [{ set: 'cinderRoar', to: true }, { tune: 'chimeWarn' }, ...cue('Pale Ash', 3)],
      [{ cut: 'scriptorium', x: 70 }, { state: 'cinderGauge', to: 4 }, { wait: 50 }, ...cue('Pale Ash', 4), { set: 'latchBroke', to: true }, { back: true }],
      [{ tune: 'ashRoar' }, ...cue('Pale Ash', 5)],
      [{ cut: 'scriptorium', x: 70 }, { state: 'cinderGauge', to: 5 }, { wait: 60 }, ...cue('Pale Ash', 6), { back: true }],
      [{ hush: true }, ...cue('Pale Ash', 7)],
      [...scene('walk',
        show('ashLook'),
        put(KIDS[0], 'ashLook', 90, 128, 'N'),
        put(KIDS[1], 'ashLook', 124, 124, 'N'),
        put(KIDS[2], 'ashLook', 158, 128, 'N'),
        { wait: 60 },
        ...cue('Pale Ash', 8),
        { state: 'ashen', to: 1 }, { wait: 60 },
        { state: 'ashen', to: 2 }, { wait: 60 },
        { state: 'ashen', to: 3 }, { wait: 60 },
        { state: 'ashen', to: 4 }, { wait: 60 },
        { state: 'ashen', to: 5 }, { wait: 60 },
        show('dark'),
        { tune: 'rumble' },
        { wait: 160 }), ...cue('Pale Ash', 9, { as: 'paleAsh' })],
    ],
  },
};

export const endings: BadEnding[] = [
  paleAsh, longTwilight, silentChoir, glassReflected, belfryToll, keeperOath, mothFeast, choirVerse, eclipseWait,
];
