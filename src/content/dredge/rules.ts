/**
 * What can happen in the house on Dredge Hill in any run, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions
 * come first.
 */
import type { Rule, Step } from '../../format/types.ts';
import { partingWords } from '../wins.ts';
import { AUNT, KIDS, at, flag, has, lost, on, pair, state, talk, open, when } from './script.ts';

const { cue } = open('story');

/** Back to the music there was before a scene brought its own: the room's, or the noise of the furnace. */
export const resume: Step[] = [{ if: [flag('roaring')], then: [{ tune: 'knocking' }], else: [{ tune: null }] }];

// ---- Getting out ----

/** The good ending, in the hall, once there's nobody giving orders, a friend to go home with and a telephone that works. */
export const callHome: Step[] = [
  { walk: 'pal', to: { x: 152, y: 110 } },
  { face: 'pal', to: 'W' },
  { place: 'badge', room: 'hall', at: { x: 200, y: 118, face: 'W' } },
  { place: 'tape', room: 'hall', at: { x: 236, y: 122, face: 'W' } },
  { place: 'dare', room: 'hall', at: { x: 268, y: 116, face: 'W' } },
  ...cue('The good ending'),
  { place: 'aunt', room: 'hall', at: { x: 300, y: 114, face: 'S' } },
  { wait: 60 },
  ...cue('The good ending', 2),
  talk('lookBack', 'badge'),
  talk('lookBack', 'dare'),
  ...partingWords,
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [
    { wait: 60 },
    ...cue('The good ending', 3, { as: 'theEnd', blanks: { them: gone } }),
  ] })),
  ...cue('The good ending', 4, { as: 'theEnd' }),
];

/** Up from the cellar, and straight to the telephone. */
export const goUp: Step[] = [
  ...cue('Up from the cellar'),
  { walk: 'pal', to: { x: 64, y: 112 } },
  { hide: 'pal' },
  { set: 'palUp', to: true },
  { cut: 'hall', x: 160 },
  { place: 'pal', room: 'hall', at: { x: 256, y: 112, face: 'W' } },
  { wait: 60 },
  {
    if: [state('phone', 1)],
    then: callHome,
    else: [
      ...cue('Up from the cellar', 2),
      { back: true },
      ...cue('Up from the cellar', 3),
    ],
  },
];

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];

const dark = state('gloom', 1);
const doors: Rule[] = [
  on('walk', 'frontDoor', { goto: 'hall', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'hallOut', { goto: 'porch', at: { x: 216, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'yardGate', { goto: 'yard', at: { x: 272, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'yardPath', { goto: 'porch', at: { x: 432, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'stairs', { goto: 'landing', at: { x: 72, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'stairsDown', { goto: 'hall', at: { x: 172, y: 114, face: 'S' } }, ...comeIn),
  on('walk', 'diningDoor', { goto: 'dining', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'diningOut', { goto: 'hall', at: { x: 384, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'kitchenDoor', { goto: 'kitchen', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'kitchenOut', { goto: 'hall', at: { x: 444, y: 110, face: 'W' } }, ...comeIn),
  on('walk', 'yardDoor', { goto: 'yard', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'backDoor', { goto: 'kitchen', at: { x: 268, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'wickDoor', { goto: 'wickRoom', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'wickOut', { goto: 'landing', at: { x: 260, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'studyDoor', { goto: 'study', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'studyOut', { goto: 'landing', at: { x: 316, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'atticLadder', { goto: 'attic', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'atticHatch', { goto: 'landing', at: { x: 432, y: 112, face: 'W' } }, ...comeIn),
  when([flag('cellarOpen')], on('walk', 'cellarDoor', { goto: 'cellar', at: { x: 64, y: 114, face: 'E' } },
    { if: [dark], then: cue('Walk to: cellar door, once the cellar is open'), else: comeIn })),
  on('walk', 'cellarDoor', ...cue('Walk to: cellar door')),
  on('walk', 'cellarStairs', { goto: 'hall', at: { x: 324, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'homePath', ...cue('Walk to: way home')),
  on('walk', 'thirdDoor', ...cue('Walk to: third door')),

  on('open', 'frontDoor', ...cue('Open: front door')),
  on('close', 'frontDoor', ...cue('Close: front door')),
  on('whatis', 'frontDoor', ...cue('What is: front door')),
  on('push', 'frontDoor', ...cue('Push: front door')),
  on('whatis', 'homePath', ...cue('What is: way home')),
  on('read', 'homePath', ...cue('Read: way home')),
  on('whatis', 'yardGate', ...cue('What is: garden gate')),
  when([flag('cellarOpen')], on('whatis', 'cellarDoor', ...cue('What is: cellar door, once the cellar is open'))),
  on('whatis', 'cellarDoor', ...cue('What is: cellar door')),
  when([flag('cellarOpen')], on('open', 'cellarDoor', ...cue('Open: cellar door, once the cellar is open'))),
  on('open', 'cellarDoor', ...cue('Open: cellar door')),
  ...['push', 'pull'].map((verb) => on(verb, 'cellarDoor', ...cue('Push / Pull: cellar door'))),
  on('read', 'cellarDoor', ...cue('Read: cellar door')),
  when([flag('cellarOpen')], pair('unlock', 'cellarDoor', '*', ...cue('Unlock: cellar door with anything, once the cellar is open'))),
  pair('unlock', 'cellarDoor', '*', ...cue('Unlock: cellar door with anything')),
  pair('use', '*', 'cellarDoor', ...cue('Use: anything with cellar door')),
  on('whatis', 'wickDoor', ...cue('What is: door with bells')),
  ...['push', 'pull'].map((verb) => on(verb, 'wickDoor', ...cue('Push / Pull: door with bells'))),
  on('whatis', 'studyDoor', ...cue('What is: study')),
  on('read', 'studyDoor', ...cue('Read: study')),
  on('whatis', 'atticLadder', ...cue('What is: attic ladder')),
  on('read', '#way', ...cue('Read: any way out')),
  on('whatis', '#way', ...cue('What is: any way out')),
  on('open', '#way', ...cue('Open: any way out')),
];

// ---- Outside ----

const outside: Rule[] = [
  ...['push', 'use'].map((verb) => on(verb, 'doorbell', ...cue('Push / Use: doorbell'), { cut: 'kitchen', x: 200 }, ...cue('Push / Use: doorbell', 2), { back: true },
    ...cue('Push / Use: doorbell', 3))),
  on('whatis', 'doorbell', ...cue('What is: doorbell')),
  on('read', 'doorbell', ...cue('Read: doorbell')),
  on('pull', 'doorbell', ...cue('Pull: doorbell')),
  on('whatis', 'alarm', ...cue('What is: alarm')),
  on('read', 'alarm', ...cue('Read: alarm')),
  ...['push', 'pull', 'use', 'turnon'].map((verb) => on(verb, 'alarm', ...cue('Push / Pull / Use / Turn on: alarm'))),
  on('whatis', 'doormat', ...cue('What is: doormat')),
  on('read', 'doormat', ...cue('Read: doormat')),
  on('pickup', 'doormat', ...cue('Pick up: doormat')),
  on('pull', 'doormat', ...cue('Pull: doormat')),
  on('whatis', 'litWindow', ...cue('What is: lit window')),
  on('open', 'litWindow', ...cue('Open: lit window')),
  on('whatis', 'narrowWindow', ...cue('What is: dark window')),
  when([state('mailbox', 0)], on('open', 'mailbox', { state: 'mailbox', to: 1 }, ...cue('Open: mailbox, mailbox shut'))),
  when([state('mailbox', 1)], on('close', 'mailbox', { state: 'mailbox', to: 0 })),
  on('whatis', 'mailbox', ...cue('What is: mailbox')),
  on('read', 'mailbox', ...cue('Read: mailbox')),
  on('whatis', 'deadTree', ...cue('What is: tree')),
  on('use', 'deadTree', ...cue('Use: tree')),
  on('whatis', 'moon', ...cue('What is: moon')),
  on('pickup', 'moon', ...cue('Pick up: moon')),
  on('whatis', 'house', ...cue('What is: house')),
  on('push', 'house', ...cue('Push: house')),

  on('whatis', 'well', ...cue('What is: well')),
  on('read', 'well', ...cue('Read: well')),
  on('pull', 'well', ...cue('Pull: well')),
  on('push', 'well', ...cue('Push: well')),
  on('use', 'well', ...cue('Use: well')),
  on('whatis', 'washing', ...cue('What is: washing')),
  ...['pickup', 'pull'].map((verb) => on(verb, 'washing', ...cue('Pick up / Pull: washing'))),
  on('whatis', 'sly', ...cue('What is: Sly Hullabaloo'), talk('notice', 'sly'), talk('small', 'sly')),
  pair('give', '*', 'sly', ...cue('Give: anything to Sly Hullabaloo')),
  pair('use', '*', 'sly', ...cue('Use: anything with Sly Hullabaloo')),
  on('push', 'sly', ...cue('Push: Sly Hullabaloo')),
  on('pull', 'sly', ...cue('Pull: Sly Hullabaloo')),
  on('pickup', 'sly', ...cue('Pick up: Sly Hullabaloo')),
  on('whatis', 'sandbox', ...cue('What is: sandbox')),
  on('read', 'sandbox', ...cue('Read: sandbox')),
  ...['push', 'use'].map((verb) => on(verb, 'sandbox', ...cue('Push / Use: sandbox'))),
  ...['pickup', 'pull', 'open'].map((verb) => on(verb, 'sandbox', ...cue('Pick up / Pull / Open: sandbox'))),
  pair('use', '*', 'sandbox', ...cue('Use: anything with sandbox')),
  pair('give', '*', 'sandbox', ...cue('Give: anything to sandbox')),
  on('whatis', 'hills', ...cue('What is: hills')),
];

// ---- Downstairs ----

const downstairs: Rule[] = [
  on('whatis', 'rulesPoster', ...cue('What is: house rules')),
  on('read', 'rulesPoster', ...cue('Read: house rules')),
  ...['pickup', 'pull'].map((verb) => on(verb, 'rulesPoster', ...cue('Pick up / Pull: house rules'))),

  when([state('phone', 1)], on('whatis', 'phone', ...cue('What is: telephone, telephone working'))),
  on('whatis', 'phone', ...cue('What is: telephone')),
  when([state('phone', 1)], on('use', 'phone', ...cue('Use: telephone, telephone working'))),
  ...['use', 'turnon'].map((verb) => on(verb, 'phone', ...cue('Use / Turn on: telephone'))),
  on('pickup', 'phone', ...cue('Pick up: telephone')),
  on('read', 'phone', ...cue('Read: telephone')),
  when([state('phone', 1)], pair('fix', 'phone', '*', ...cue('Fix: telephone with anything, telephone working'))),
  pair('fix', 'phone', '*', ...cue('Fix: telephone with anything')),
  pair('use', '*', 'phone', ...cue('Use: anything with telephone')),

  when([state('hallClock', 0)], on('push', 'hallClock', ...cue('Push: tall clock, tall clock at five past one'))),
  on('whatis', 'hallClock', ...cue('What is: tall clock')),
  on('read', 'hallClock', ...cue('Read: tall clock')),
  on('open', 'hallClock', ...cue('Open: tall clock')),
  on('pull', 'hallClock', ...cue('Pull: tall clock')),

  on('whatis', 'guestBook', ...cue('What is: guest book')),
  on('read', 'guestBook', ...cue('Read: guest book')),
  on('whatis', 'hallLamp', ...cue('What is: hall lamp')),
  on('whatis', 'cupboard', ...cue('What is: cupboard')),
  ...['open', 'pull', 'push'].map((verb) => on(verb, 'cupboard', ...cue('Open / Pull / Push: cupboard'))),
  on('read', 'cupboard', ...cue('Read: cupboard')),
  on('whatis', 'lodger', ...cue('What is: the Lodger')),
  pair('give', '*', 'lodger', ...cue('Give: anything to the Lodger')),
  pair('use', '*', 'lodger', ...cue('Use: anything with the Lodger')),
  pair('give', '*', 'cupboard', ...cue('Give: anything to cupboard')),

  when([state('fridge', 0)], on('open', 'fridge', { state: 'fridge', to: 1 }, ...cue('Open: icebox, icebox shut'))),
  when([state('fridge', 1)], on('close', 'fridge', { state: 'fridge', to: 0 })),
  on('whatis', 'fridge', ...cue('What is: icebox')),
  on('read', 'fridge', ...cue('Read: icebox')),
  on('whatis', 'stove', ...cue('What is: stove')),
  on('read', 'stove', ...cue('Read: stove')),
  on('turnoff', 'stove', ...cue('Turn off: stove')),
  on('turnon', 'stove', ...cue('Turn on: stove')),
  on('open', 'stove', ...cue('Open: stove')),
  when([at('aunt', 'kitchen')], on('whatis', 'hookBoard', ...cue('What is: hook board, Aunt Verity in the kitchen'))),
  on('whatis', 'hookBoard', ...cue('What is: hook board')),
  on('read', 'hookBoard', ...cue('Read: hook board')),
  on('pickup', 'hookBoard', ...cue('Pick up: hook board')),
  ...['pull', 'use'].map((verb) => on(verb, 'rope', ...cue('Pull / Use: rope'))),
  on('whatis', 'rope', ...cue('What is: rope')),
  ...['pull', 'use'].map((verb) => on(verb, 'dumbwaiter', ...cue('Pull / Use: dumbwaiter'))),
  on('whatis', 'dumbwaiter', ...cue('What is: dumbwaiter')),
  on('open', 'dumbwaiter', ...cue('Open: dumbwaiter')),
  on('whatis', 'kitchenLamp', ...cue('What is: kitchen lamp')),

  on('whatis', 'dinnerTable', ...cue('What is: table')),
  on('read', 'dinnerTable', ...cue('Read: table')),
  on('whatis', 'chair', ...cue('What is: empty chair')),
  on('use', 'chair', ...cue('Use: empty chair')),
  ...['push', 'pull'].map((verb) => on(verb, 'chair', ...cue('Push / Pull: empty chair'))),
  on('whatis', 'armchair', ...cue('What is: armchair')),
  on('use', 'armchair', ...cue('Use: armchair')),
  on('whatis', 'soupPainting', ...cue('What is: small painting')),
  on('whatis', 'roastPainting', ...cue('What is: large painting')),
  on('whatis', 'tank', ...cue('What is: fish tank')),
  on('read', 'tank', ...cue('Read: fish tank')),
  ...['open', 'use', 'pickup'].map((verb) => on(verb, 'tank', ...cue('Open / Use / Pick up: fish tank'))),
  pair('give', '*', 'tank', ...cue('Give: anything to fish tank')),
  pair('use', '*', 'tank', ...cue('Use: anything with fish tank')),
  on('whatis', 'piano', ...cue('What is: piano')),
  on('read', 'piano', ...cue('Read: piano')),
  ...['use', 'push'].map((verb) => on(verb, 'piano', ...cue('Use / Push: piano'))),
  on('open', 'piano', ...cue('Open: piano')),
  on('whatis', 'metronome', ...cue('What is: metronome')),
  ...['push', 'turnon', 'use'].map((verb) => on(verb, 'metronome', ...cue('Push / Turn on / Use: metronome'))),
];

// ---- Upstairs ----

const upstairs: Rule[] = [
  ...['frame', 'portrait'].flatMap((id): Rule[] => [
    ...['fix', 'push', 'pull'].map((verb) => when([state('frame', 0)], on(verb, id, { state: 'frame', to: 1 }, ...cue('Fix / Push / Pull: picture frame / Great-Grandmother, while crooked')))),
    ...['fix', 'push', 'pull'].map((verb) => on(verb, id, ...cue('Fix / Push / Pull: picture frame / Great-Grandmother'))),
  ]),
  when([state('frame', 0)], on('whatis', 'frame', ...cue('What is: picture frame, while crooked'))),
  on('whatis', 'frame', ...cue('What is: picture frame')),
  on('read', 'frame', ...cue('Read: picture frame')),
  on('whatis', 'portrait', ...cue('What is: Great-Grandmother'), talk('notice', 'portrait'), talk('small', 'portrait')),
  pair('give', '*', 'portrait', ...cue('Give: anything to Great-Grandmother')),
  pair('use', '*', 'portrait', ...cue('Use: anything with Great-Grandmother')),
  on('pickup', 'portrait', ...cue('Pick up: Great-Grandmother')),

  on('whatis', 'laundryChute', ...cue('What is: laundry chute')),
  on('read', 'laundryChute', ...cue('Read: laundry chute')),
  ...['use', 'push', 'open'].map((verb) => on(verb, 'laundryChute', ...cue('Use / Push / Open: laundry chute'))),
  pair('use', '*', 'laundryChute', ...cue('Use: anything with laundry chute')),
  on('whatis', 'linenCloset', ...cue('What is: linen closet')),
  ...['open', 'pull', 'use'].map((verb) => on(verb, 'linenCloset', ...cue('Open / Pull / Use: linen closet'))),
  on('read', 'linenCloset', ...cue('Read: linen closet')),
  on('whatis', 'thirdDoor', ...cue('What is: third door')),
  on('read', 'thirdDoor', ...cue('Read: third door')),
  on('open', 'thirdDoor', ...cue('Open: third door')),
  on('whatis', 'landingLamp', ...cue('What is: landing lamp')),

  on('whatis', 'bellBoard', ...cue('What is: collection')),
  on('read', 'bellBoard', ...cue('Read: collection')),
  ...['push', 'use'].map((verb) => on(verb, 'bellBoard', ...cue('Push / Use: collection'))),
  on('pickup', 'bellBoard', ...cue('Pick up: collection')),
  on('whatis', 'doSign', ...cue("What is: Cousin Wick's sign")),
  on('read', 'doSign', ...cue("Read: Cousin Wick's sign")),
  on('whatis', 'hillWindow', ...cue("What is: Cousin Wick's window")),
  on('whatis', 'bed', ...cue('What is: bed')),
  on('use', 'bed', ...cue('Use: bed')),
  on('whatis', 'wickLamp', ...cue("What is: Cousin Wick's lamp")),
  on('whatis', 'wick', ...cue('What is: Cousin Wick'), talk('notice', 'wick'), talk('small', 'wick')),
  pair('give', '*', 'wick', ...cue('Give: anything to Cousin Wick')),
  pair('use', '*', 'wick', ...cue('Use: anything with Cousin Wick')),

  on('whatis', 'uncle', ...cue('What is: Uncle Orrin'), talk('notice', 'uncle'), talk('small', 'uncle')),
  pair('give', '*', 'uncle', ...cue('Give: anything to Uncle Orrin')),
  pair('use', '*', 'uncle', ...cue('Use: anything with Uncle Orrin')),
  on('whatis', 'speakingTube', ...cue('What is: speaking tube')),
  on('use', 'speakingTube', ...cue('Use: speaking tube')),
  on('read', 'speakingTube', ...cue('Read: speaking tube')),
  on('whatis', 'blackboard', ...cue('What is: blackboard')),
  on('read', 'blackboard', ...cue('Read: blackboard')),
  on('whatis', 'minutes', ...cue('What is: shelf of minutes')),
  on('read', 'minutes', ...cue('Read: shelf of minutes')),
  on('pickup', 'minutes', ...cue('Pick up: shelf of minutes')),
  on('whatis', 'paperPile', ...cue('What is: papers')),
  on('read', 'paperPile', ...cue('Read: papers')),
  on('whatis', 'desk', ...cue('What is: desk')),
  on('open', 'desk', ...cue('Open: desk')),
  on('whatis', 'deskLamp', ...cue('What is: desk lamp')),
  ...['turnoff', 'push', 'pull'].map((verb) => on(verb, 'deskLamp', ...cue('Turn off / Push / Pull: desk lamp'))),
  on('whatis', 'telescope', ...cue('What is: telescope')),
  on('use', 'telescope', ...cue('Use: telescope')),
  on('whatis', 'studyWindow', ...cue('What is: study window')),

  when([state('trunk', 0)], on('open', 'trunk', { state: 'trunk', to: 1 }, ...cue('Open: trunk, trunk shut'))),
  when([state('trunk', 1)], on('close', 'trunk', { state: 'trunk', to: 0 })),
  on('whatis', 'trunk', ...cue('What is: trunk')),
  on('read', 'trunk', ...cue('Read: trunk')),
  on('whatis', 'dollhouse', ...cue('What is: dollhouse')),
  on('read', 'dollhouse', ...cue('Read: dollhouse')),
  ...['open', 'use', 'push', 'pull'].map((verb) => on(verb, 'dollhouse', ...cue('Open / Use / Push / Pull: dollhouse'))),
  on('whatis', 'wardrobe', ...cue('What is: wardrobe')),
  on('open', 'wardrobe', ...cue('Open: wardrobe')),
  on('read', 'wardrobe', ...cue('Read: wardrobe')),
  pair('unlock', 'wardrobe', '*', ...cue('Unlock: wardrobe with anything')),
  pair('use', '*', 'wardrobe', ...cue('Use: anything with wardrobe')),
  on('whatis', 'dressForm', ...cue('What is: dress form')),
  on('push', 'dressForm', ...cue('Push: dress form')),
  on('whatis', 'paintCan', ...cue('What is: can of paint')),
  on('open', 'paintCan', ...cue('Open: can of paint')),
  on('whatis', 'atticWindow', ...cue('What is: round window')),
  on('open', 'atticWindow', ...cue('Open: round window')),
  on('whatis', 'cobweb', ...cue('What is: cobweb')),
];

// ---- Aunt Verity ----

const auntVerity: Rule[] = [
  on('whatis', 'aunt', ...cue('What is: Aunt Verity'), talk('notice', 'aunt'), talk('small', 'aunt')),
  pair('give', '*', 'aunt', ...cue('Give: anything to Aunt Verity')),
  pair('use', '*', 'aunt', ...cue('Use: anything with Aunt Verity')),
  ...['push', 'pull'].map((verb) => on(verb, 'aunt', ...cue('Push / Pull: Aunt Verity'))),
];

// ---- The cellar ----

const cellar: Rule[] = [
  when([dark], on('whatis', 'gloom', ...cue('What is: dark corner, in the dark'))),
  on('whatis', 'gloom', ...cue('What is: dark corner')),
  when([dark], on('walk', 'gloom', ...cue('Walk to: dark corner, in the dark'))),
  when([dark], pair('use', '*', 'gloom', ...cue('Use: anything with dark corner, in the dark'))),
  when([dark], on('turnon', 'gloom', ...cue('Turn on: dark corner, in the dark'))),
  when([state('lightHook', 1)], on('whatis', 'lightHook', ...cue('What is: hook, hook holding a light'))),
  on('whatis', 'lightHook', ...cue('What is: hook')),
  when([state('lightHook', 1)], on('pickup', 'lightHook', ...cue('Pick up: hook, hook holding a light'))),
  when([state('lightHook', 1)], on('turnoff', 'lightHook', ...cue('Turn off: hook, hook holding a light'))),
  pair('use', '*', 'lightHook', ...cue('Use: anything with hook')),

  on('whatis', 'furnace', ...cue('What is: furnace')),
  on('read', 'furnace', ...cue('Read: furnace')),
  on('open', 'furnace', ...cue('Open: furnace')),
  on('whatis', 'gauge', ...cue('What is: the gauge')),
  on('whatis', 'carpet', ...cue('What is: bit of carpet')),
  ...['pickup', 'pull'].map((verb) => on(verb, 'carpet', ...cue('Pick up / Pull: bit of carpet'))),

  when([state('guestDoor', 2)], on('whatis', 'guestDoor', ...cue('What is: guest room door, guest room door open'))),
  on('whatis', 'guestDoor', ...cue('What is: guest room door')),
  when([state('guestDoor', 2)], on('open', 'guestDoor', ...cue('Open: guest room door, guest room door open'))),
  ...['open', 'push', 'pull', 'unlock', 'fix'].map((verb) => when([state('guestDoor', 1)], on(verb, 'guestDoor', ...cue('Open / Push / Pull / Unlock / Fix: guest room door, guest room door stuck')))),
  when([state('guestDoor', 1)], on('close', 'guestDoor', ...cue('Close: guest room door, guest room door stuck'))),
  pair('use', '*', 'guestDoor', ...cue('Use: anything with guest room door')),
  on('read', 'guestDoor', ...cue('Read: guest room door')),

  on('whatis', 'palIn', ...cue('What is: the friend, locked in'), talk('small', 'palIn')),
  pair('give', '*', 'palIn', ...cue('Give: anything to the friend, locked in')),
  pair('use', '*', 'palIn', ...cue('Use: anything with the friend, locked in')),
  ...['open', 'pull', 'pickup'].map((verb) => on(verb, 'palIn', ...cue('Open / Pull / Pick up: the friend, locked in'))),
  when([flag('palUp')], on('whatis', 'pal', ...cue('What is: the friend, once the friend is upstairs'))),
  on('whatis', 'pal', ...cue('What is: the friend')),
  pair('give', '*', 'pal', ...cue('Give: anything to the friend')),
  pair('use', '*', 'pal', ...cue('Use: anything with the friend')),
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
  ...['push', 'pull'].map((verb) => on(verb, '#item', ...cue('Push / Pull: something carried'))),
  ...['push', 'pull'].map((verb) => on(verb, '#person', ...cue('Push / Pull: a person'))),
  on('push', '*', talk('noPush')),
  on('pull', '*', talk('noPush')),
  on('pickup', '#person', ...cue('Pick up: a person')),
  on('pickup', '#item', ...cue('Pick up: something carried')),
  on('pickup', '*', talk('noPickup')),
  on('open', '#person', ...cue('Open: a person')),
  on('open', '*', talk('noOpen')),
  on('close', '*', ...cue('Close: anything')),
  on('read', '*', ...cue('Read: anything')),
  on('unlock', '*', ...cue('Unlock: anything')),
  pair('unlock', '*', '*', ...cue('Unlock: anything with anything')),
  on('fix', '#person', ...cue('Fix: a person')),
  on('fix', '*', talk('noFix')),
  pair('fix', '*', '*', ...cue('Fix: anything with anything')),
  on('turnon', '#person', ...cue('Turn on: a person')),
  on('turnon', '*', ...cue('Turn on: anything')),
  on('turnoff', '*', ...cue('Turn off: anything')),
  on('give', '*', ...cue('Give: anything')),
  pair('give', '*', '*', talk('noGive')),
  on('use', '*', ...cue('Use: anything')),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [...doors, ...outside, ...downstairs, ...upstairs, ...auntVerity, ...cellar, ...kids, ...otherwise];

/** She's back where she always is. */
export const auntHome: Step[] = [{ state: 'hookBoard', to: 0 }, { place: 'aunt', room: 'kitchen', at: AUNT }];
export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ...cue('Pick up: something already carried')));
