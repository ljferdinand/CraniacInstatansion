/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { prop, put, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { KIDS, type Kid, flag, has, kid, lost, on, pair, open, when } from '../script.ts';
import { verbs } from '../verbs.ts';

const { cue, word } = open('trouble');

// ---- Wasting something the night can't do without ----

const scene = telling(verbs);
const both = (item: string, thing: string, ...steps: Step[]) => ['use', 'give'].map((verb) => pair(verb, item, thing, ...steps));

export const ruins: Ruin[] = [
  ruin('ateIt', word('Names of the ways to go wrong', 'ateIt'), { verb: 'whatis', a: '$item' }, ['warmMilk', 'cocoa', 'mustard', 'apple', 'butter'], [
    when([kid('dare'), has('$item')], on('open', '$item', ...cue('Open: it, as DARE, holding it'), { wait: 60 }, ...cue('Open: it, as DARE, holding it', 2), ...waste('ateIt'), ...cue('Open: it, as DARE, holding it', 3))),
    on('whatis', '$item', ...cue('What is: it')),
  ]),
  ruin('outWithTheWash', word('Names of the ways to go wrong', 'outWithTheWash'), { verb: 'whatis', a: 'laundryChute' }, ['earmuffs', 'cottonBalls', 'teaCozy', 'tinsel', 'stringLights', 'houseRules'], [
    ...both('$item', 'laundryChute', ...cue('Use / Give: it with laundry chute'), ...waste('outWithTheWash'), { wait: 60 }, ...cue('Use / Give: it with laundry chute', 2)),
    on('whatis', 'laundryChute', ...cue('What is: laundry chute')),
  ]),
  ruin('melted', word('Names of the ways to go wrong', 'melted'), { verb: 'read', a: 'stove' }, ['butter', 'tinsel', 'checker', 'domino', 'nightLight'], [
    ...both('$item', 'stove', ...cue('Use / Give: it with stove'), ...waste('melted'), ...cue('Use / Give: it with stove', 2)),
    on('read', 'stove', ...cue('Read: stove')),
  ]),
  ruin('coatsAteIt', word('Names of the ways to go wrong', 'coatsAteIt'), { verb: 'read', a: 'wardrobe' }, ['cellarKey', 'skeletonKey', 'hatpin'], [
    ...[pair('unlock', 'wardrobe', '$item'), pair('use', '$item', 'wardrobe'), pair('give', '$item', 'wardrobe')].map((r) => ({
      ...r, do: [...cue('Trying it on the wardrobe, wasted'), ...waste('coatsAteIt'), ...cue('Trying it on the wardrobe, wasted', 2)],
    })),
    on('read', 'wardrobe', ...cue('Read: wardrobe')),
  ]),
  ruin('tangled', word('Names of the ways to go wrong', 'tangled'), { verb: 'read', a: 'stringLights' }, ['stringLights'], [
    on('pull', 'stringLights', ...cue('Pull: string of lights'), ...waste('tangled'), ...cue('Pull: string of lights', 2)),
  ]),
  ruin('snapped', word('Names of the ways to go wrong', 'snapped'), { verb: 'whatis', a: 'pianoWire' }, ['pianoWire'], [
    on('pull', 'pianoWire', ...cue('Pull: piano wire'), ...waste('snapped'), ...cue('Pull: piano wire', 2)),
  ]),
  ruin('harolds', word('Names of the ways to go wrong', 'harolds'), { verb: 'read', a: 'tank' }, ['woodenNickel', 'checker', 'domino', 'bikeBell', 'cowbell'], [
    ...both('$item', 'tank', ...cue('Use / Give: it with fish tank'), ...waste('harolds'), ...cue('Use / Give: it with fish tank', 2)),
    on('read', 'tank', ...cue('Read: fish tank')),
  ]),
  ruin('burntOut', word('Names of the ways to go wrong', 'burntOut'), { verb: 'read', a: '$item' }, ['flashlight', 'lantern', 'nightLight'], [
    on('turnon', '$item', ...cue('Turn on: it'), ...waste('burntOut'), ...cue('Turn on: it', 2)),
  ]),
  ruin('beard', word('Names of the ways to go wrong', 'beard'), { verb: 'read', a: 'hairTonic' }, ['hairTonic'], [
    ...['portrait', 'frame'].flatMap((id) => both('hairTonic', id, ...cue('Use / Give: hair tonic with Great-Grandmother / picture frame'), ...waste('beard'), ...cue('Use / Give: hair tonic with Great-Grandmother / picture frame', 2), { wait: 60 }, ...cue('Use / Give: hair tonic with Great-Grandmother / picture frame', 3))),
    on('read', 'hairTonic', ...cue('Read: hair tonic')),
  ]),
  ruin('handedBack', word('Names of the ways to go wrong', 'handedBack'), { verb: 'read', a: 'hookBoard' }, ['cellarKey', 'skeletonKey', 'hatpin', 'dinnerBell', 'houseRules', 'teaCozy'], [
    ...both('$item', 'aunt', ...cue('Use / Give: it with Aunt Verity'), ...waste('handedBack'), ...cue('Use / Give: it with Aunt Verity', 2)),
    on('read', 'hookBoard', ...cue('Read: hook board')),
  ]),
  ruin('stuckOnce', word('Names of the ways to go wrong', 'stuckOnce'), { verb: 'read', a: 'orderSign' }, ['orderSign'], [
    ...['phone', 'stove', 'hallClock'].flatMap((id) => both('orderSign', id, ...cue('Use / Give: cardboard sign with telephone / stove / tall clock'), ...waste('stuckOnce'), ...cue('Use / Give: cardboard sign with telephone / stove / tall clock', 2))),
    on('read', 'orderSign', ...cue('Read: cardboard sign')),
  ]),
  ruin('spilled', word('Names of the ways to go wrong', 'spilled'), { verb: 'whatis', a: 'oilCan' }, ['oilCan'], [
    on('open', 'oilCan', ...cue('Open: oil can'), ...waste('spilled'), ...cue('Open: oil can', 2)),
  ]),
  ruin('wellKeeps', word('Names of the ways to go wrong', 'wellKeeps'), { verb: 'read', a: 'well' }, ['cowbell', 'bikeBell', 'dinnerBell', 'woodenNickel', 'apple', 'cocoa', 'warmMilk'], [
    ...both('$item', 'well', ...cue('Use / Give: it with well'), ...waste('wellKeeps'), { wait: 60 }, ...cue('Use / Give: it with well', 2)),
    on('read', 'well', ...cue('Read: well')),
  ]),
  ruin('swallowed', word('Names of the ways to go wrong', 'swallowed'), { verb: 'read', a: 'sandbox' }, ['apple', 'butter', 'mustard', 'checker', 'domino', 'cocoa', 'dinnerBell', 'cottonBalls'], [
    ...both('$item', 'sly', ...cue('Use / Give: it with Sly Hullabaloo'), ...waste('swallowed'), { wait: 60 }, ...cue('Use / Give: it with Sly Hullabaloo', 2)),
    on('read', 'sandbox', ...cue('Read: sandbox')),
  ]),
];

const dark = stage('dark', 'Nowhere', art.dark);
/** What is said about whoever is already gone, or else something for when everybody is still here. */
const goneOr = (line: (k: Kid) => Step[], all: Step[]): Step =>
  ({ if: [flag('lostOne')], then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: line(k) })), else: all });

const familyPortrait: BadEnding = {
  id: 'familyPortrait', name: word('Names of the bad endings', 'familyPortrait'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'chair' },
  rooms: [stage('gallery', 'The gallery', art.family, [prop('grownFamily', [0, 0, 320, 136], [art.grownFamily])])],
  rules: [
    on('read', 'chair', ...cue('Read: empty chair')),
    on('use', 'chair', ...cue('Family Portrait'), ...scene('close',
      ...cue('Family Portrait', 2),
      { cut: 'dining', x: 216 },
      { wait: 60 },
      ...cue('Family Portrait', 3),
      { wait: 60 },
      show('gallery'),
      { wait: 90 },
      { tune: 'supper' },
      ...cue('Family Portrait', 4),
      { wait: 90 },
      ...cue('Family Portrait', 5),
      { state: 'grownFamily', to: 1 },
      { wait: 90 },
      ...cue('Family Portrait', 6),
      goneOr((k) => cue('Family Portrait', 7, { blanks: { them: k } }), cue('Family Portrait', 8)),
      { wait: 60 },
      ...cue('Family Portrait', 9),
      { wait: 90 }), ...cue('Family Portrait', 10, { as: 'familyPortrait' })),
  ],
};

const housePhone: BadEnding = {
  id: 'housePhone', name: word('Names of the bad endings', 'housePhone'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'phone' },
  rooms: [dark],
  rules: [
    on('read', 'phone', ...cue('Read: telephone')),
    on('pickup', 'phone', ...cue('Please Hold'), ...scene('use',
      { wait: 60 },
      ...cue('Please Hold', 2),
      { wait: 90 },
      ...cue('Please Hold', 3),
      { wait: 60 },
      ...cue('Please Hold', 4),
      show('dark'),
      { wait: 120 },
      { tune: 'ringing' },
      ...cue('Please Hold', 5),
      { wait: 60 },
      goneOr((k) => cue('Please Hold', 6, { blanks: { them: k } }), cue('Please Hold', 7)),
      { wait: 60 },
      ...cue('Please Hold', 8),
      { wait: 90 },
      { hush: true }), ...cue('Please Hold', 9, { as: 'housePhone' })),
  ],
};

const wellWish: BadEnding = {
  id: 'wellWish', name: word('Names of the bad endings', 'wellWish'), good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'well' },
  rooms: [stage('wellUp', 'The well', art.wellUp, [prop('lookingDown', [120, 24, 80, 64], [art.lookingDown])]), dark],
  rules: [
    on('whatis', 'well', ...cue('What is: well')),
    on('use', 'well', ...cue('Be Careful What You Ask'), ...scene('pull',
      { wait: 60 },
      ...cue('Be Careful What You Ask', 2),
      { wait: 60 },
      ...cue('Be Careful What You Ask', 3),
      show('wellUp'),
      { wait: 120 },
      { tune: 'nobody' },
      ...cue('Be Careful What You Ask', 4),
      { wait: 90 },
      { state: 'lookingDown', to: 1 },
      { wait: 60 },
      ...cue('Be Careful What You Ask', 5),
      { wait: 60 },
      ...cue('Be Careful What You Ask', 6),
      { wait: 60 },
      { state: 'lookingDown', to: 0 },
      { wait: 60 },
      ...cue('Be Careful What You Ask', 7),
      { wait: 90 }), ...cue('Be Careful What You Ask', 8, { as: 'wellWish' })),
  ],
};

const houseArrest: BadEnding = {
  id: 'houseArrest', name: word('Names of the bad endings', 'houseArrest'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'alarm' },
  rooms: [stage('lineUp', 'The police station', art.lineUp)],
  rules: [
    on('read', 'alarm', ...cue('Read: alarm')),
    ...['push', 'pull', 'use', 'turnon'].map((verb) => on(verb, 'alarm', ...cue('House Arrest'), ...scene('unlock',
      ...cue('House Arrest', 2),
      { wait: 60 },
      ...cue('House Arrest', 3),
      { wait: 60 },
      show('lineUp'),
      { tune: 'booked' },
      { wait: 90 },
      ...cue('House Arrest', 4),
      { wait: 60 },
      ...cue('House Arrest', 5),
      { wait: 60 },
      ...cue('House Arrest', 6),
      { wait: 60 }), ...cue('House Arrest', 7, { as: 'houseArrest' }))),
  ],
};

const dictation: BadEnding = {
  id: 'dictation', name: word('Names of the bad endings', 'dictation'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'speakingTube' },
  rooms: [dark],
  rules: [
    on('read', 'speakingTube', ...cue('Read: speaking tube')),
    on('use', 'speakingTube', ...cue('Dictation'), ...scene('read',
      { wait: 60 },
      ...cue('Dictation', 2),
      { wait: 60 },
      ...cue('Dictation', 3),
      { cut: 'study', x: 160 },
      { tune: 'dread' },
      { wait: 60 },
      ...cue('Dictation', 4),
      { wait: 60 },
      ...cue('Dictation', 5),
      show('dark'),
      { wait: 60 },
      goneOr((k) => cue('Dictation', 6, { blanks: { them: k } }), cue('Dictation', 7)),
      { wait: 60 },
      ...cue('Dictation', 8),
      { wait: 90 }), ...cue('Dictation', 9, { as: 'dictation' })),
  ],
};

const signedIn: BadEnding = {
  id: 'signedIn', name: word('Names of the bad endings', 'signedIn'), good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'guestBook' },
  rooms: [dark],
  rules: [
    on('read', 'guestBook', ...cue('Read: guest book')),
    ...KIDS.map((k) => when([kid(k)], on('use', 'guestBook', ...cue('Signed In'), ...scene('whatis',
      { wait: 60 },
      ...cue('Signed In', 2),
      { wait: 60 },
      ...cue('Signed In', 3),
      { cut: 'hall', x: 160 },
      { wait: 60 },
      ...cue('Signed In', 4),
      { tune: 'dread' },
      { wait: 90 },
      ...cue('Signed In', 5),
      show('dark'),
      { wait: 90 },
      ...cue('Signed In', 6, { blanks: { them: k } }),
      { wait: 60 },
      ...cue('Signed In', 7),
      { wait: 90 }), ...cue('Signed In', 8, { as: 'signedIn' })))),
  ],
};

/** Where a small sandworm comes from. */
const mothersDay: BadEnding = {
  id: 'mothersDay', name: word('Names of the bad endings', 'mothersDay'), good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'hills' },
  rooms: [stage('flatYard', 'The back yard', art.flat, [prop('rising', [0, 0, 320, 136], art.rising)]), dark],
  rules: [
    on('whatis', 'hills', ...cue('What is: hills')),
    ...['push', 'use'].map((verb) => on(verb, 'sandbox', ...cue("Mother's Day"), ...scene('close',
      ...cue("Mother's Day", 2),
      { wait: 60 },
      ...cue("Mother's Day", 3),
      { wait: 60 },
      { hide: 'sly' },
      ...cue("Mother's Day", 4),
      { wait: 90 },
      ...cue("Mother's Day", 5),
      show('flatYard'),
      { wait: 120 },
      ...cue("Mother's Day", 6),
      { wait: 60 },
      ...cue("Mother's Day", 7),
      { wait: 90 },
      { tune: 'rumble' },
      { state: 'rising', to: 1 },
      { wait: 120 },
      ...cue("Mother's Day", 8),
      { state: 'rising', to: 2 },
      { wait: 120 },
      ...cue("Mother's Day", 9),
      { wait: 60 },
      goneOr(() => cue("Mother's Day", 10), cue("Mother's Day", 11)),
      show('dark'),
      { hush: true },
      { wait: 120 },
      ...cue("Mother's Day", 12),
      { wait: 90 }), ...cue("Mother's Day", 13, { as: 'mothersDay' }))),
  ],
};

// ---- Joining whoever gives the orders ----

const talking = flag('bossMuted', false);

const secondHelping: BadEnding = {
  id: 'secondHelping', name: word('Names of the bad endings', 'secondHelping'), good: false, kind: 'dealt', withTwist: 'ham',
  sign: { verb: 'read', a: 'ham' },
  rooms: [dark],
  rules: [
    on('read', 'ham', ...cue('Read: ham')),
    ...['use', 'pickup'].map((verb) => when([talking], on(verb, 'ham', ...cue('Second Helping'), ...scene('give',
      ...cue('Second Helping', 2),
      { wait: 60 },
      ...cue('Second Helping', 3),
      { wait: 90 },
      ...cue('Second Helping', 4),
      { wait: 60 },
      ...cue('Second Helping', 5),
      show('dark'),
      { tune: 'supper' },
      { wait: 90 },
      ...cue('Second Helping', 6),
      { wait: 60 },
      ...cue('Second Helping', 7),
      { wait: 90 }), ...cue('Second Helping', 8, { as: 'secondHelping' })))),
  ],
};

const exactChange: BadEnding = {
  id: 'exactChange', name: word('Names of the bad endings', 'exactChange'), good: false, kind: 'dealt', withTwist: 'machine',
  sign: { verb: 'read', a: 'machine' },
  rooms: [stage('slot', 'Slot A2', art.inside, [prop('reaching', [192, 0, 128, 136], [art.reaching])])],
  rules: [
    on('read', 'machine', ...cue('Read: machine')),
    ...['push', 'use'].map((verb) => when([talking], on(verb, 'machine', ...cue('Exact Change'), ...scene('pickup',
      ...cue('Exact Change', 2),
      { wait: 60 },
      ...cue('Exact Change', 3),
      show('slot'),
      { wait: 90 },
      { tune: 'sales' },
      ...cue('Exact Change', 4),
      { wait: 60 },
      ...cue('Exact Change', 5),
      { wait: 90 },
      { state: 'reaching', to: 1 },
      { wait: 60 },
      ...cue('Exact Change', 6),
      { wait: 60 },
      ...cue('Exact Change', 7),
      { wait: 90 },
      { hush: true },
      ...cue('Exact Change', 8),
      { wait: 90 }), ...cue('Exact Change', 9, { as: 'exactChange' })))),
  ],
};

const yourMove: BadEnding = {
  id: 'yourMove', name: word('Names of the bad endings', 'yourMove'), good: false, kind: 'dealt', withTwist: 'chess',
  sign: { verb: 'read', a: 'chess' },
  rooms: [stage('board', 'The board', art.chessboard)],
  rules: [
    on('read', 'chess', ...cue('Read: chess')),
    ...['push', 'pickup', 'use'].map((verb) => when([talking], on(verb, 'chess', ...cue('Your Move'), ...scene('walk',
      ...cue('Your Move', 2),
      { wait: 60 },
      ...cue('Your Move', 3),
      show('board'),
      { wait: 120 },
      { tune: 'dread' },
      ...cue('Your Move', 4),
      { wait: 60 },
      goneOr((k) => cue('Your Move', 5, { blanks: { them: k } }), cue('Your Move', 6)),
      { wait: 60 },
      ...cue('Your Move', 7),
      { wait: 90 },
      ...cue('Your Move', 8),
      { wait: 60 },
      ...cue('Your Move', 9),
      { wait: 90 }), ...cue('Your Move', 10, { as: 'yourMove' })))),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

const dinnerTime: BadEnding = {
  id: 'dinnerTime', name: word('Names of the bad endings', 'dinnerTime'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'gong', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Dinner Time'),
      quiet, quiet, quiet,
      cue('Dinner Time', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Dinner Time', 3)],
      quiet, quiet,
      [...scene('close',
        { hide: 'aunt' },
        { place: 'badge', room: 'dining', at: { x: 150, y: 110, face: 'S' } },
        { place: 'tape', room: 'dining', at: { x: 216, y: 110, face: 'S' } },
        { place: 'dare', room: 'dining', at: { x: 282, y: 110, face: 'S' } },
        { cut: 'dining', x: 216 },
        { wait: 90 },
        ...cue('Dinner Time', 4),
        { tune: 'supper' },
        { wait: 60 },
        ...cue('Dinner Time', 5),
        { wait: 90 },
        ...cue('Dinner Time', 6),
        { wait: 60 },
        ...cue('Dinner Time', 7),
        { wait: 60 },
        show('dark'),
        { hush: true },
        { wait: 90 },
        ...cue('Dinner Time', 8),
        { wait: 90 }), ...cue('Dinner Time', 9, { as: 'dinnerTime' })],
    ],
  },
};

const visitingHours: BadEnding = {
  id: 'visitingHours', name: word('Names of the bad endings', 'visitingHours'), good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'settling', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      cue('Visiting Hours'),
      quiet, quiet, quiet,
      cue('Visiting Hours', 2),
      quiet, quiet, quiet,
      [{ hush: true }, ...cue('Visiting Hours', 3)],
      quiet, quiet,
      [...scene('open',
        { hide: 'aunt' },
        { place: 'badge', room: 'hall', at: { x: 120, y: 116, face: 'W' } },
        { place: 'tape', room: 'hall', at: { x: 160, y: 120, face: 'W' } },
        { place: 'dare', room: 'hall', at: { x: 200, y: 116, face: 'W' } },
        { cut: 'hall', x: 160 },
        { wait: 90 },
        ...cue('Visiting Hours', 4),
        { wait: 60 },
        ...cue('Visiting Hours', 5),
        { wait: 60 },
        ...cue('Visiting Hours', 6),
        { wait: 60 },
        ...cue('Visiting Hours', 7),
        { wait: 60 },
        ...cue('Visiting Hours', 8),
        show('dark'),
        { tune: 'nobody' },
        { wait: 90 },
        ...cue('Visiting Hours', 9),
        { wait: 90 }), ...cue('Visiting Hours', 10, { as: 'visitingHours' })],
    ],
  },
};

// ---- The big one ----

const lit = flag('furnaceLit');
const broke = flag('knobBroke');
const tooLate = cue('Too late to do anything else');
/** Cold since 1957, for a reason. It can be shut off until the knob breaks. */
const pilotLight: BadEnding = {
  id: 'pilotLight', name: word('Names of the bad endings', 'pilotLight'), good: false, kind: 'always',
  sign: { verb: 'read', a: 'furnace' },
  dooms: [{ id: 'pilotDoom', name: word('Names of the ways to go wrong', 'pilotDoom'), when: [broke], sign: { verb: 'read', a: 'furnace' } }],
  rooms: [
    stage('overlook', 'Scenic view', art.overlook, [prop('cloud', [0, 0, 320, 136], art.cloud)]),
    dark,
  ],
  rules: [
    // Too late for anything else.
    ...['use', 'give', 'fix'].flatMap((verb) => ['phone', 'guestDoor', '$boss'].map((id) => when([broke], verb === 'fix' ? pair(verb, id, '*', ...tooLate) : pair(verb, '*', id, ...tooLate)))),

    on('read', 'furnace', ...cue('Read: furnace')),
    when([broke], on('turnoff', 'furnace', ...cue('Turn off: furnace, once the knob broke'))),
    when([lit], on('turnoff', 'furnace',
      { set: 'furnaceLit', to: false }, { set: 'roaring', to: false }, { tune: null }, { state: 'furnaceFire', to: 0 }, { state: 'gauge', to: 1 }, { rewind: 'pilotClock' }, { set: 'closeCall', to: true },
      ...cue('Turn off: furnace, once lit'))),
    when([lit], on('turnon', 'furnace', ...cue('Turn on: furnace, once lit'))),
    when([lit], on('open', 'furnace', ...cue('Open: furnace, once lit'))),
    when([lit], pair('use', '*', 'furnace', ...cue('Use: anything with furnace, once lit'))),
    when([broke], on('whatis', 'furnace', ...cue('What is: furnace, once the knob broke'))),
    when([lit], on('whatis', 'furnace', ...cue('What is: furnace, once lit'))),
    ...['turnon', 'push', 'use'].map((verb) => on(verb, 'furnace',
      { state: 'furnaceFire', to: 1 }, { state: 'gauge', to: 2 }, { set: 'furnaceLit', to: true },
      ...cue('Turn on / Push / Use: furnace'),
      { wait: 60 },
      ...cue('Turn on / Push / Use: furnace', 2),
      { wait: 60 },
      ...cue('Turn on / Push / Use: furnace', 3))),
    when([{ state: 'gauge', is: 2 }], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at WARM'))),
    when([{ state: 'gauge', is: 3 }], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at HOT'))),
    when([{ state: 'gauge', is: 4 }], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge at GO'))),
    when([{ state: 'gauge', is: 5 }], on('whatis', 'gauge', ...cue('What is: the gauge, the gauge all the way around'))),
    on('read', 'gauge', ...cue('Read: the gauge')),
  ],
  clock: {
    id: 'pilotClock', when: [lit],
    beats: [
      quiet,
      cue('The Pilot Light'),
      quiet,
      [{ state: 'gauge', to: 3 }, ...cue('The Pilot Light', 2)],
      quiet,
      [{ set: 'roaring', to: true }, { tune: 'knocking' }, ...cue('The Pilot Light', 3)],
      quiet,
      cue('The Pilot Light', 4),
      [{ cut: 'cellar', x: 160 }, { state: 'gauge', to: 4 }, { wait: 60 }, ...cue('The Pilot Light', 5), { set: 'knobBroke', to: true }, { back: true }],
      [{ tune: 'pounding' }, ...cue('The Pilot Light', 6)],
      quiet,
      [{ cut: 'cellar', x: 160 }, { state: 'gauge', to: 5 }, { wait: 90 }, ...cue('The Pilot Light', 7), { back: true }],
      cue('The Pilot Light', 8),
      [{ hush: true }, ...cue('The Pilot Light', 9)],
      quiet,
      // Nobody is far enough away, and it is the kids who watch. It has to look like nothing in the Drive-In: it grows, and then it gets dark.
      [...scene('walk',
        show('overlook'),
        put('badge', 'overlook', 84, 128, 'N'),
        put('tape', 'overlook', 116, 124, 'N'),
        put('dare', 'overlook', 150, 129, 'N'),
        { wait: 90 },
        ...cue('The Pilot Light', 10),
        { wait: 60 },
        { state: 'cloud', to: 1 },
        { wait: 90 },
        ...cue('The Pilot Light', 11),
        { state: 'cloud', to: 2 },
        { wait: 90 },
        { state: 'cloud', to: 3 },
        { wait: 90 },
        { state: 'cloud', to: 4 },
        { wait: 150 },
        ...cue('The Pilot Light', 12),
        { wait: 60 },
        ...cue('The Pilot Light', 13),
        { state: 'cloud', to: 5 },
        { wait: 60 },
        ...cue('The Pilot Light', 14),
        { state: 'cloud', to: 6 },
        { wait: 60 },
        ...cue('The Pilot Light', 15),
        { wait: 120 },
        show('dark'),
        { wait: 60 },
        { tune: 'rumble' },
        { wait: 240 }), ...cue('The Pilot Light', 16, { as: 'pilotLight' })],
    ],
  },
};

export const endings: BadEnding[] = [
  pilotLight, dinnerTime, visitingHours, familyPortrait, housePhone, wellWish, houseArrest, dictation, signedIn, mothersDay, secondHelping, exactChange, yourMove,
];
