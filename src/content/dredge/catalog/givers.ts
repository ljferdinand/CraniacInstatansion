/** Everybody and everything that has something a kid needs, and what it takes to get it. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { AUNT, KIDS, type Kid, at, flag, has, kid, lost, offer, on, pair, state, open, when } from '../script.ts';
import { auntHome, resume } from '../rules.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');

const gotIt = when([has('$gift')], on('pickup', '$gift', ...cue('Pick up: the thing, holding it')));

// ---- Aunt Verity's hook ----

export const keptFor = (k: Kid) => `kept${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);

const hook = {
  place: 'hook',
  needs: [],
  holds: words("Getting each thing from Aunt Verity's hook", ['cellarKey', 'skeletonKey', 'hatpin', 'lantern', 'flashlight']),
  shows: { room: 'kitchen', box: [160, 40, 24, 24] as [number, number, number, number], stand: { x: 172, y: 110, face: 'N' as const }, within: 'hookBoard', pictures: pictures.onHook },
};
/** She's in the way as long as she's in the kitchen. */
const guarded: Rule[] = [
  when([at('aunt', 'kitchen')], on('whatis', 'hookBoard', ...cue('What is: hook board, Aunt Verity in the kitchen'))),
  ...['pickup', 'open', 'pull', 'use'].map((verb) => when([at('aunt', 'kitchen')], on(verb, 'hookBoard', ...cue('Pick up / Open / Pull / Use: hook board, Aunt Verity in the kitchen')))),
  gotIt,
];
const taken = (from: string, x: number, farewell: Step[], ...before: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotHook', to: true },
  // Whoever had to talk to her won't forget who got them out of it.
  ...eachKid((k) => ({ if: [flag(keptFor(k))], then: [{ bond: 2, to: k }] })),
  ...cue('Robbing the hook'),
  { cut: from, x },
  ...before,
  ...farewell,
  { walk: 'aunt', to: { x: from === 'porch' ? 224 : 56, y: 110 } },
  ...resume,
  ...auntHome,
  ...eachKid((k) => ({ set: keptFor(k), to: false })),
  { back: true },
  ...cue('Robbing the hook', 2));

/** Ring, and she comes to the door, and whoever rang gets the whole speech. */
const auntByBell: Giver = {
  id: 'auntByBell', ...hook,
  facts: [{ id: 'hookGuarded', when: [flag('gotHook', false), at('aunt', 'kitchen')], in: 'kitchen' }],
  pieces: reactions("Aunt Verity's hook, by the doorbell"),
  rules: [
    ...guarded,
    ...KIDS.map((k) => when([kid(k), flag(keptFor(k))],
      on('walk', '#porchExit', ...cue('Walk to: a way out, she has hold of this kid')))),
    on('read', 'doorbell', ...cue('Read: doorbell')),
    ...['push', 'use'].flatMap((verb) => [
      when([flag('gotHook')], on(verb, 'doorbell', ...cue('Push / Use: doorbell, once the hook is empty'))),
      when([at('aunt', 'porch')], on(verb, 'doorbell', ...cue('Push / Use: doorbell, Aunt Verity in the front of the house'))),
      on(verb, 'doorbell',
        ...cue('Push / Use: doorbell'),
        { cut: 'kitchen', x: 200 },
        ...cue('Push / Use: doorbell', 2),
        { walk: 'aunt', to: { x: 40, y: 112 } },
        { hide: 'aunt' },
        { state: 'hookBoard', to: 1 },
        { wait: 60 },
        { back: true },
        { place: 'aunt', room: 'porch', at: AUNT },
        { face: 'ego', to: 'W' },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: keptFor(k), to: true }] })),
        ...cue('Push / Use: doorbell', 3)),
    ]),
    taken('porch', 224, cue('Robbing the hook after the doorbell')),
  ],
};

/** She sets the table at seven, whatever time it is. */
const auntByClock: Giver = {
  id: 'auntByClock', ...hook,
  facts: [{ id: 'hookGuarded', when: [flag('gotHook', false), at('aunt', 'kitchen')], in: 'kitchen' }],
  pieces: reactions("Aunt Verity's hook, by the clock"),
  rules: [
    ...guarded,
    on('read', 'hallClock', ...cue('Read: tall clock')),
    on('read', 'fridge', ...cue('Read: icebox')),
    ...['push', 'use', 'fix'].flatMap((verb) => [
      when([flag('gotHook')], on(verb, 'hallClock', ...cue('Push / Use / Fix: tall clock, once the hook is empty'))),
      when([state('hallClock', 0)], on(verb, 'hallClock',
        { state: 'hallClock', to: 1 },
        ...cue('Push / Use / Fix: tall clock, tall clock at five past one'),
        { cut: 'kitchen', x: 200 },
        ...cue('Push / Use / Fix: tall clock, tall clock at five past one', 2),
        { walk: 'aunt', to: { x: 40, y: 112 } },
        { hide: 'aunt' },
        { state: 'hookBoard', to: 1 },
        { wait: 60 },
        { cut: 'dining', x: 216 },
        { place: 'aunt', room: 'dining', at: AUNT },
        ...cue('Push / Use / Fix: tall clock, tall clock at five past one', 3),
        { back: true },
        ...cue('Push / Use / Fix: tall clock, tall clock at five past one', 4))),
      on(verb, 'hallClock', ...cue('Push / Use / Fix: tall clock')),
    ]),
    when([state('hallClock', 1), flag('gotHook', false)], on('pull', 'hallClock',
      { state: 'hallClock', to: 0 },
      ...cue('Pull: tall clock, tall clock at seven, before the hook is empty'),
      { cut: 'dining', x: 216 },
      ...cue('Pull: tall clock, tall clock at seven, before the hook is empty', 2),
      ...auntHome,
      { back: true },
      ...cue('Pull: tall clock, tall clock at seven, before the hook is empty', 3))),
    when([at('aunt', 'dining')], on('whatis', 'aunt', ...cue('What is: Aunt Verity, Aunt Verity in the dining room'))),
    when([state('hallClock', 1)], on('whatis', 'hallClock', ...cue('What is: tall clock, tall clock at seven'))),
    on('whatis', 'hallClock', ...cue('What is: tall clock')),
    taken('dining', 216, cue('Robbing the hook after the clock'), { state: 'hallClock', to: 0 }),
  ],
};

// ---- The family ----

const wick: Giver = {
  id: 'wick', needs: ['chime'],
  holds: words('Getting each thing from Cousin Wick', ['skeletonKey', 'stringLights', 'checker', 'flashlight', 'orderSign', 'cottonBalls', 'woodenNickel', 'oilCan']),
  facts: [{ id: 'wickWants', when: [flag('wickPaid', false)], in: 'wickRoom' }],
  pieces: reactions('Cousin Wick'),
  rules: [
    ...offer('$chime', 'wick',
      ...cue('Use / Give: the bell with Cousin Wick'),
      { lose: '$chime' },
      { take: '$gift' },
      { set: 'wickPaid', to: true },
      ...cue('Use / Give: the bell with Cousin Wick', 2)),
    ...offer('$chime', 'bellBoard', ...cue('Use / Give: the bell with collection')),
    when([flag('wickPaid')], on('whatis', 'wick', ...cue('What is: Cousin Wick, once the trade'))),
    when([flag('wickPaid', false)], pair('give', '*', 'wick', ...cue('Give: anything to Cousin Wick, before the trade'))),
    when([flag('wickPaid', false)], on('whatis', 'wick', ...cue('What is: Cousin Wick, before the trade'))),
    when([flag('wickPaid', false)], on('read', 'bellBoard', ...cue('Read: collection, before the trade'))),
  ],
};

const lodger: Giver = {
  id: 'lodger', needs: ['quiet'],
  holds: words('Getting each thing from the Lodger', ['cellarKey', 'oilCan', 'domino', 'nightLight', 'hatpin', 'apple', 'tinsel']),
  facts: [{ id: 'lodgerWants', when: [flag('lodgerPaid', false)], in: 'hall' }],
  pieces: reactions('The Lodger'),
  rules: [
    ...['lodger', 'cupboard'].flatMap((id) => [
      ...offer('$quiet', id,
        ...cue('Use / Give: the earplugs with the Lodger / cupboard'),
        { lose: '$quiet' },
        { take: '$gift' },
        { set: 'lodgerPaid', to: true },
        ...cue('Use / Give: the earplugs with the Lodger / cupboard', 2)),
      when([flag('lodgerPaid')], on('whatis', id, ...cue('What is: the Lodger / cupboard, once the trade'))),
      when([flag('lodgerPaid', false)], pair('give', '*', id, ...cue('Give: anything to the Lodger / cupboard, before the trade'))),
      on('whatis', id, ...cue('What is: the Lodger / cupboard')),
    ]),
    when([flag('lodgerPaid')], on('open', 'cupboard', ...cue('Open: cupboard, once the trade'))),
    on('read', 'cupboard', ...cue('Read: cupboard')),
  ],
};

const uncle: Giver = {
  id: 'uncle', needs: ['nap'],
  holds: words('Getting each thing from Uncle Orrin', ['cellarKey', 'hairTonic', 'lantern', 'orderSign', 'checker', 'pianoWire', 'mustard']),
  facts: [{ id: 'uncleWants', when: [flag('uncleAsleep', false)], in: 'study' }],
  pieces: reactions('Uncle Orrin'),
  rules: [
    ...['uncle', 'desk'].flatMap((id) => offer('$nap', id,
      ...cue('Use / Give: the sleepy thing with Uncle Orrin / desk'),
      { lose: '$nap' },
      { wait: 60 },
      ...cue('Use / Give: the sleepy thing with Uncle Orrin / desk', 2),
      { take: '$gift' },
      { set: 'uncleAsleep', to: true },
      ...cue('Use / Give: the sleepy thing with Uncle Orrin / desk', 3))),
    when([flag('uncleAsleep')], on('whatis', 'uncle', ...cue('What is: Uncle Orrin, once he is asleep'))),
    when([flag('uncleAsleep')], pair('give', '*', 'uncle', ...cue('Give: anything to Uncle Orrin, once he is asleep'))),
    when([flag('uncleAsleep')], pair('use', '*', 'uncle', ...cue('Use: anything with Uncle Orrin, once he is asleep'))),
    ...['push', 'pull'].map((verb) => when([flag('uncleAsleep')], on(verb, 'uncle', ...cue('Push / Pull: Uncle Orrin, once he is asleep')))),
    pair('give', '*', 'uncle', ...cue('Give: anything to Uncle Orrin')),
    on('whatis', 'uncle', ...cue('What is: Uncle Orrin')),
  ],
};

/** Convinced that nobody can see a sandworm in a sandbox. */
const sly: Giver = {
  id: 'sly', needs: ['disguise'],
  holds: words('Getting each thing from Sly Hullabaloo', ['cellarKey', 'skeletonKey', 'oilCan', 'woodenNickel', 'checker', 'domino', 'flashlight', 'hatpin', 'cowbell']),
  facts: [{ id: 'slyWants', when: [flag('slyPaid', false)], in: 'yard' }],
  pieces: reactions('Sly Hullabaloo'),
  rules: [
    ...['sly', 'sandbox'].flatMap((id) => offer('$disguise', id,
      ...cue('Use / Give: the disguise with Sly Hullabaloo / sandbox'),
      { lose: '$disguise' },
      { face: 'ego', to: 'E' },
      ...cue('Use / Give: the disguise with Sly Hullabaloo / sandbox', 2),
      { face: 'ego', to: 'W' },
      ...cue('Use / Give: the disguise with Sly Hullabaloo / sandbox', 3),
      { take: '$gift' },
      { set: 'slyPaid', to: true },
      ...cue('Use / Give: the disguise with Sly Hullabaloo / sandbox', 4))),
    when([flag('slyPaid')], on('whatis', 'sly', ...cue('What is: Sly Hullabaloo, once the trade'))),
    when([flag('slyPaid', false)], pair('give', '*', 'sly', ...cue('Give: anything to Sly Hullabaloo, before the trade'))),
    when([flag('slyPaid', false)], on('whatis', 'sly', ...cue('What is: Sly Hullabaloo, before the trade'))),
  ],
};

// ---- Things that take a certain kid, or somebody who remembers how that kid did it ----

const frame: Giver = {
  id: 'frame', needs: [],
  holds: words('Getting each thing from the crooked portrait', ['hatpin', 'woodenNickel', 'skeletonKey', 'nightLight', 'oilCan', 'tinsel', 'domino']),
  facts: [{ id: 'frameCrooked', when: [flag('frameDone', false)], in: 'landing' }],
  pieces: reactions('The crooked portrait'),
  rules: [
    ...['frame', 'portrait'].flatMap((id) => [
      ...['fix', 'push', 'pull'].flatMap((verb) => [
        when([flag('frameDone')], on(verb, id, ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, once it is straight'))),
        when([kid('badge')], on(verb, id,
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, as BADGE'),
          { state: 'frame', to: 1 },
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, as BADGE', 2),
          { take: '$gift' },
          { set: 'frameDone', to: true },
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, as BADGE', 3))),
        when([flag(lost('badge'))], on(verb, id,
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, BADGE is gone'),
          { state: 'frame', to: 1 },
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, BADGE is gone', 2),
          { take: '$gift' },
          { set: 'frameDone', to: true },
          ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, BADGE is gone', 3))),
        on(verb, id, ...cue('Fix / Push / Pull: picture frame / Great-Grandmother')),
      ]),
      when([flag('frameDone', false)], on('whatis', id, ...cue('What is: picture frame / Great-Grandmother, before it is straight'))),
    ]),
    pair('fix', 'frame', '*', ...cue('Fix: picture frame with anything')),
  ],
};

const tank: Giver = {
  id: 'tank', needs: [],
  holds: words('Getting each thing from the fish tank', ['cellarKey', 'woodenNickel', 'checker', 'cowbell', 'bikeBell', 'domino', 'skeletonKey']),
  facts: [{ id: 'tankFull', when: [flag('tankDone', false)], in: 'dining' }],
  pieces: reactions('The fish tank'),
  rules: [
    ...['open', 'pickup', 'use'].flatMap((verb) => [
      when([flag('tankDone')], on(verb, 'tank', ...cue('Open / Pick up / Use: fish tank, once it is empty'))),
      when([kid('dare')], on(verb, 'tank',
        ...cue('Open / Pick up / Use: fish tank, as DARE'),
        { take: '$gift' },
        { set: 'tankDone', to: true },
        ...cue('Open / Pick up / Use: fish tank, as DARE', 2))),
      when([flag(lost('dare'))], on(verb, 'tank',
        ...cue('Open / Pick up / Use: fish tank, DARE is gone'),
        { take: '$gift' },
        { set: 'tankDone', to: true },
        ...cue('Open / Pick up / Use: fish tank, DARE is gone', 2))),
      on(verb, 'tank', ...cue('Open / Pick up / Use: fish tank')),
    ]),
    when([flag('tankDone')], on('whatis', 'tank', ...cue('What is: fish tank, once it is empty'))),
    on('whatis', 'tank', ...cue('What is: fish tank')),
  ],
};

const linenCloset: Giver = {
  id: 'linenCloset', needs: [],
  holds: words('Getting each thing from the linen closet', ['earmuffs', 'cottonBalls', 'nightLight', 'teaCozy', 'hairTonic', 'tinsel', 'paperBag', 'stringLights']),
  facts: [{ id: 'closetShut', when: [flag('closetOpen', false)], in: 'landing' }],
  pieces: reactions('The linen closet'),
  rules: [
    ...['open', 'pull', 'use'].flatMap((verb) => [
      when([flag('closetOpen')], on(verb, 'linenCloset', ...cue('Open / Pull / Use: linen closet, once it opened'))),
      when([kid('tape')], on(verb, 'linenCloset',
        ...cue('Open / Pull / Use: linen closet, as TAPE'),
        { take: '$gift' },
        { set: 'closetOpen', to: true },
        ...cue('Open / Pull / Use: linen closet, as TAPE', 2))),
      when([flag(lost('tape'))], on(verb, 'linenCloset',
        ...cue('Open / Pull / Use: linen closet, TAPE is gone'),
        { wait: 60 },
        ...cue('Open / Pull / Use: linen closet, TAPE is gone', 2),
        { take: '$gift' },
        { set: 'closetOpen', to: true },
        ...cue('Open / Pull / Use: linen closet, TAPE is gone', 3))),
      on(verb, 'linenCloset', ...cue('Open / Pull / Use: linen closet')),
    ]),
    when([flag('closetOpen')], on('whatis', 'linenCloset', ...cue('What is: linen closet, once it opened'))),
    on('whatis', 'linenCloset', ...cue('What is: linen closet')),
    on('read', 'linenCloset', ...cue('Read: linen closet')),
  ],
};

// ---- Things ----

const well: Giver = {
  id: 'well', needs: [],
  holds: words('Getting each thing from the well', ['oilCan', 'cowbell', 'woodenNickel', 'apple', 'domino', 'flowerpot', 'lantern']),
  facts: [{ id: 'wellHeavy', when: [flag('wellDone', false)], in: 'yard' }],
  pieces: reactions('The well'),
  rules: [
    when([flag('wellDone', false)], on('pull', 'well', ...cue('Pull: well, before it is empty'), { take: '$gift' }, { set: 'wellDone', to: true }, ...cue('Pull: well, before it is empty', 2))),
    when([flag('wellDone', false)], on('whatis', 'well', ...cue('What is: well, before it is empty'))),
  ],
};

const mailbox: Giver = {
  id: 'mailbox', needs: [],
  holds: words('Getting each thing from the mailbox', ['woodenNickel', 'orderSign', 'domino', 'houseRules', 'bikeBell', 'butter', 'jokeGlasses', 'paperBag']),
  rules: [
    when([state('mailbox', 0), flag('mailTaken', false)], on('open', 'mailbox', { state: 'mailbox', to: 1 }, { take: '$gift' }, { set: 'mailTaken', to: true }, ...cue('Open: mailbox, mailbox shut, before it is empty'))),
    when([flag('mailTaken', false)], on('whatis', 'mailbox', ...cue('What is: mailbox, before it is empty'))),
  ],
};

const piano: Giver = {
  id: 'piano', needs: [], holds: words('Getting each thing from the piano', ['pianoWire']),
  rules: [
    ...['open', 'fix'].map((verb) => when([flag('pianoDone', false)], on(verb, 'piano', ...cue('Open / Fix: piano, before the wire is out'), { take: '$gift' }, { set: 'pianoDone', to: true }, ...cue('Open / Fix: piano, before the wire is out', 2)))),
    when([flag('pianoDone', false)], on('whatis', 'piano', ...cue('What is: piano, before the wire is out'))),
    when([flag('pianoDone', false)], on('use', 'piano', ...cue('Use: piano, before the wire is out'))),
    when([flag('pianoDone')], on('use', 'piano', ...cue('Use: piano, once the wire is out'))),
  ],
};

const dumbwaiter: Giver = {
  id: 'dumbwaiter', needs: [],
  holds: words('Getting each thing from the dumbwaiter', ['dinnerBell', 'cocoa', 'butter', 'apple', 'oilCan', 'warmMilk', 'mustard', 'teaCozy', 'flowerpot']),
  rules: [
    ...['pull', 'use'].flatMap((verb) => ['rope', 'dumbwaiter'].map((id) => when([flag('liftDone', false)], on(verb, id,
      ...cue('Pull / Use: rope / dumbwaiter, before it is empty'), { take: '$gift' }, { set: 'liftDone', to: true }, ...cue('Pull / Use: rope / dumbwaiter, before it is empty', 2))))),
    when([flag('liftDone', false)], on('whatis', 'dumbwaiter', ...cue('What is: dumbwaiter, before it is empty'))),
    when([flag('liftDone', false)], on('whatis', 'rope', ...cue('What is: rope, before it is empty'))),
  ],
};

const fridge: Giver = {
  id: 'fridge', needs: [], holds: { mustard: '', apple: '', butter: '', warmMilk: '' },
  shows: { room: 'kitchen', box: [64, 64, 16, 16], stand: { x: 76, y: 110, face: 'N' }, within: 'fridge', pictures: pictures.inFridge },
  rules: [
    when([at('aunt', 'kitchen')], on('open', 'fridge', { state: 'fridge', to: 1 }, ...cue('Open: icebox, Aunt Verity in the kitchen'))),
  ],
};

const trunk: Giver = {
  id: 'trunk', needs: [], holds: { earmuffs: '', stringLights: '', checker: '', domino: '', cowbell: '', bikeBell: '', tinsel: '', houseRules: '', jokeGlasses: '', flowerpot: '' },
  shows: { room: 'attic', box: [88, 72, 24, 16], stand: { x: 100, y: 110, face: 'N' }, within: 'trunk', pictures: pictures.inTrunk },
  rules: [],
};

export const givers: Giver[] = [auntByBell, auntByClock, wick, lodger, uncle, sly, frame, tank, linenCloset, well, mailbox, piano, dumbwaiter, fridge, trunk];
