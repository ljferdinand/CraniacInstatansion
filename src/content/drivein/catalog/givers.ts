/** Everybody and everything that has something a kid needs, and what it takes to get it. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { KIDS, type Kid, at, flag, has, kid, lost, offer, on, pair, state, talk, open, when } from '../script.ts';
import { resume, storms } from '../rules.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');

const once = (verb: string, ...steps: Step[]): Rule => when([flag('sawBooth', false)], on(verb, 'ladder',
  { set: 'sawBooth', to: true },
  { goto: 'booth', at: { x: 72, y: 114, face: 'E' } },
  ...cue('Up the ladder for the first time'),
  { wait: 30 },
  ...steps,
  { back: true }));

// ---- Mr. Crumb's ticket booth ----

const lectured = (k: Kid) => `lectured${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);
const backInBooth: Step[] = [
  { hide: 'crumbOut' },
  { state: 'ticketWindow', to: 0 },
  { place: 'crumb', room: 'gate', at: { x: 364, y: 74, face: 'S' } },
];
const booth = {
  place: 'ticketBooth',
  needs: [],
  holds: words("Getting each thing from Mr. Crumb's booth", ['reel', 'tickets']),
  shows: { room: 'gate', box: [360, 40, 24, 24] as [number, number, number, number], stand: { x: 372, y: 110, face: 'N' as const }, within: 'ticketWindow', pictures: { reel: pictures.reel, tickets: pictures.tickets } },
  holding: {
    reel: [once('walk',
      { cut: 'gate', x: 360 },
      ...cue('First look at reel three, in the ticket booth'),
      { back: true },
      ...cue('First look at reel three, in the ticket booth', 2))],
    tickets: [
      on('whatis', 'ticketBooth', ...cue('What is: ticket booth')),
    ],
  },
};
const gotIt = when([has('$gift')], on('pickup', '$gift', ...cue('Pick up: the thing, holding it')));
const taken = (from: string, x: number, farewell: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotReel', to: true },
  // Whoever was stuck with him won't forget who got them out.
  ...eachKid((k) => ({ if: [flag(lectured(k))], then: [{ bond: 2, to: k }] })),
  ...cue('Robbing the booth'),
  { cut: from, x },
  ...farewell,
  { tune: 'storming' },
  { walk: 'crumbOut', to: { x: x - 224, y: 112 } },
  ...resume,
  ...backInBooth,
  ...eachKid((k) => ({ set: lectured(k), to: false })),
  { back: true },
  ...cue('Robbing the booth', 2));

const byHorn: Giver = {
  id: 'boothByHorn', ...booth,
  rules: [
    ...KIDS.map((k) => when([kid(k), flag(lectured(k))],
      on('walk', '#lotExit', ...cue('Walk to: a way out, he has hold of this kid')))),
    ...['use', 'turnon'].flatMap((verb) => [
      when([flag('gotReel')], on(verb, 'horn', ...cue('Use / Turn on: horn, once the booth is robbed'))),
      when([at('crumbOut', 'lot')], on(verb, 'horn', ...cue('Use / Turn on: horn, with Mr. Crumb right there'))),
      on(verb, 'horn',
        ...cue('Use / Turn on: horn'),
        { cut: 'gate', x: 360 },
        ...cue('Use / Turn on: horn', 2),
        { hide: 'crumb' },
        { state: 'ticketWindow', to: 1 },
        { wait: 60 },
        { back: true },
        ...storms('lot', 240, 440, cue('Use / Turn on: horn', 3), ...cue('Use / Turn on: horn', 4),
          { face: 'ego', to: 'W' }),
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: lectured(k), to: true }] })),
        ...cue('Use / Turn on: horn', 5)),
    ]),
    gotIt,
    taken('lot', 440, cue('Robbing the booth after the horn')),
    on('read', 'honkSign', ...cue('Read: sign at the gate')),
  ],
};

const byDark: Giver = {
  id: 'boothByDark', ...booth,
  rules: [
    ...['use', 'turnoff', 'pickup'].map((verb) => when([state('playSwitch', 0), flag('gotReel', false)], on(verb, 'playSwitch',
      { state: 'playSwitch', to: 1 },
      { state: 'darkness', to: 1 },
      ...cue('Use / Turn off / Pick up: playground switch, before the booth is robbed'),
      { cut: 'gate', x: 360 },
      ...cue('Use / Turn off / Pick up: playground switch, before the booth is robbed', 2),
      { hide: 'crumb' },
      { state: 'ticketWindow', to: 1 },
      { wait: 60 },
      { cut: 'playground', x: 320 },
      ...storms('playground', 136, 400, cue('Use / Turn off / Pick up: playground switch, before the booth is robbed', 3)),
      ...cue('Use / Turn off / Pick up: playground switch, before the booth is robbed', 4),
      { back: true },
      ...cue('Use / Turn off / Pick up: playground switch, before the booth is robbed', 5)))),
    ...['use', 'turnon'].map((verb) => when([state('playSwitch', 1), at('crumbOut', 'playground')], on(verb, 'playSwitch',
      { state: 'playSwitch', to: 0 },
      { state: 'darkness', to: 0 },
      ...cue('Use / Turn on: playground switch, with Mr. Crumb under the light'),
      { cut: 'playground', x: 360 },
      ...cue('Use / Turn on: playground switch, with Mr. Crumb under the light', 2),
      ...backInBooth,
      { back: true },
      ...cue('Use / Turn on: playground switch, with Mr. Crumb under the light', 3)))),
    gotIt,
    taken('playground', 360, cue('Robbing the booth after the light')),
    on('whatis', 'honkSign', ...cue('What is: sign at the gate')),
    on('read', 'honkSign', ...cue("Read: sign at the gate (Mr. Crumb's booth, by putting out the light)")),
    on('whatis', 'crumbOut', ...cue('What is: Mr. Crumb, out of his booth')),
    on('heckle', 'crumbOut', ...cue('Heckle: Mr. Crumb, out of his booth')),
  ],
};

// ---- People who can be fed ----

const fed: Step[] = [{ lose: '$food' }];

const clerk: Giver = {
  id: 'clerk', needs: ['food'],
  holds: words('Getting each thing from the snack clerk', ['jar', 'token', 'quarter', 'popcornBox', 'hat', 'flashlight', 'fuse']),
  only: { jar: { need: 'food', item: 'pickles' } },
  facts: [{ id: 'clerkWants', when: [flag('clerkFed', false)], in: 'snackBar' }],
  pieces: reactions('The snack clerk'),
  rules: [
    ...offer('$food', 'clerk',
      ...cue('Use / Give: the snack with snack clerk'),
      ...fed,
      ...cue('Use / Give: the snack with snack clerk', 2),
      { wait: 60 },
      ...cue('Use / Give: the snack with snack clerk', 3),
      { take: '$gift' },
      { set: 'clerkFed', to: true },
      ...cue('Use / Give: the snack with snack clerk', 4)),
    when([flag('clerkFed')], on('whatis', 'clerk', ...cue('What is: snack clerk, once the clerk is fed'))),
    when([flag('clerkFed')], on('heckle', 'clerk', ...cue('Heckle: snack clerk, once the clerk is fed'), talk('notice', 'clerk'), talk('small', 'clerk'))),
    when([flag('clerkFed', false)], pair('bribe', 'clerk', '*', ...cue('Bribe: snack clerk with anything, before the clerk is fed'))),
    when([flag('clerkFed', false)], pair('give', '*', 'clerk', ...cue('Give: anything to snack clerk, before the clerk is fed'))),
    on('whatis', 'clerk', ...cue('What is: snack clerk')),
    on('heckle', 'clerk', ...cue('Heckle: snack clerk'), talk('notice', 'clerk'), ...cue('Heckle: snack clerk', 2)),
  ],
};

const raccoonFeast: Step[] = [
  ...cue('Feeding the raccoon'),
  ...fed,
  ...cue('Feeding the raccoon', 2),
  { take: '$gift' },
  { set: 'raccoonFed', to: true },
  ...cue('Feeding the raccoon', 3),
];
const raccoon: Giver = {
  id: 'raccoon', needs: ['food'],
  holds: words('Getting each thing from the raccoon', ['flashlight', 'quarter', 'token', 'hat', 'fuse', 'reel', 'jar', 'pillow']),
  only: { jar: { need: 'food', item: 'pickles' } },
  holding: {
    reel: [once('walk',
      { cut: 'behind', x: 160 },
      ...cue('First look at reel three, in the crate'),
      { back: true },
      ...cue('First look at reel three, in the crate', 2))],
  },
  facts: [{ id: 'usherWants', when: [flag('raccoonFed', false)], in: 'behind' }],
  pieces: reactions('The raccoon'),
  rules: [
    pair('use', '$food', 'crate', ...raccoonFeast),
    pair('give', '$food', 'crate', ...raccoonFeast),
    when([flag('raccoonFed')], on('whatis', 'crate', ...cue('What is: crate, once the raccoon is fed'))),
    when([flag('raccoonFed')], on('heckle', 'crate', ...cue('Heckle: crate, once the raccoon is fed'))),
    when([flag('raccoonFed', false)], pair('give', '*', 'crate', ...cue('Give: anything to crate, before the raccoon is fed'))),
    on('whatis', 'crate', ...cue('What is: crate')),
    on('read', 'crate', ...cue('Read: crate')),
  ],
};

// ---- Mrs. Pell, whose speaker is torn ----

const fixSpeaker: Step[] = [
  { lose: '$cone' },
  { state: 'deadSpeaker', to: 1 },
  ...cue("Mending Mrs. Pell's speaker"),
  { take: '$gift' },
  ...cue("Mending Mrs. Pell's speaker", 2),
];
const torn = state('deadSpeaker', 0);
const pell: Giver = {
  id: 'pell', needs: ['cone'],
  setup: { states: { deadSpeaker: 0 } },
  holds: words('Getting each thing from Mrs. Pell', ['token', 'quarter', 'scarf', 'flashlight', 'jar', 'pillow']),
  rules: [
    pair('use', '$cone', 'deadSpeaker', ...fixSpeaker),
    pair('give', '$cone', 'deadSpeaker', ...fixSpeaker),
    when([torn], pair('use', '*', 'deadSpeaker', ...cue('Use: anything with dead speaker, torn'))),
    when([torn], on('whatis', 'deadSpeaker', ...cue('What is: dead speaker, torn'))),
    when([torn], on('turnon', 'deadSpeaker', ...cue('Turn on: dead speaker, torn'))),
    when([torn], on('pickup', 'deadSpeaker', ...cue('Pick up: dead speaker, torn'))),
    pair('give', '$cone', 'pell', ...cue('Give: the cone to Mrs. Pell')),
    when([torn], on('whatis', 'pell', ...cue('What is: Mrs. Pell, torn'))),
    when([torn], on('heckle', 'pell', ...cue('Heckle: Mrs. Pell, torn'), talk('notice', 'pell'), ...cue('Heckle: Mrs. Pell, torn', 2))),
  ],
};

// ---- The man in the stall wants to know how it ends. Only the film buff has stayed awake for it. ----

const spoiler: Step[] = [
  ...cue('Telling him the ending'),
  { take: '$gift' },
  { set: 'gotRoll', to: true },
  ...cue('Telling him the ending', 2),
];
const stallMan: Giver = {
  id: 'stallMan', needs: ['restroom'],
  holds: words('Getting each thing from the man in the stall', ['paper', 'reel', 'tickets', 'quarter']),
  holding: {
    reel: [once('walk',
      { cut: 'restroom', x: 160 },
      ...cue('First look at reel three, in the stall'),
      { back: true },
      ...cue('First look at reel three, in the stall', 2))],
  },
  facts: [{ id: 'stallWants', when: [flag('gotRoll', false)], in: 'restroom' }],
  pieces: reactions('The man in the stall'),
  rules: [
    ...['stall', 'stallMan'].flatMap((id) => [
      when([flag('gotRoll')], on('heckle', id, ...cue('Heckle: occupied stall / the man in the stall, once the man in the stall knows'), talk('small', 'stallMan'))),
      when([kid('roxy')], on('heckle', id, ...spoiler, ...cue('Heckle: occupied stall / the man in the stall, as ROXY'))),
      when([flag(lost('roxy'))], on('heckle', id, ...cue('Heckle: occupied stall / the man in the stall, ROXY is gone'), ...spoiler, ...cue('Heckle: occupied stall / the man in the stall, ROXY is gone', 2))),
      on('heckle', id, ...cue('Heckle: occupied stall / the man in the stall')),
      when([flag('gotRoll')], on('whatis', id, ...cue('What is: occupied stall / the man in the stall, once the man in the stall knows'))),
      on('whatis', id, ...cue('What is: occupied stall / the man in the stall')),
      pair('give', '*', id, ...cue('Give: anything to occupied stall / the man in the stall')),
    ]),
    pair('bribe', 'stallMan', '*', ...cue('Bribe: the man in the stall with anything')),
  ],
};

// ---- Things ----

const coinReturn: Giver = {
  id: 'coinReturn', needs: [],
  holds: words('Getting each thing from the pay phone', ['quarter', 'token']),
  facts: [{ id: 'coinStuck', when: [flag('gotQuarter', false)], in: 'gate' }],
  pieces: reactions('The pay phone'),
  rules: [
    ...['open', 'pickup', 'use'].flatMap((verb) => [
      when([flag('gotQuarter')], on(verb, 'coinReturn', ...cue('Open / Pick up / Use: coin return, once it paid out'))),
      when([kid('gus')], on(verb, 'coinReturn',
        ...cue('Open / Pick up / Use: coin return, as GUS'),
        { take: '$gift' },
        { set: 'gotQuarter', to: true },
        ...cue('Open / Pick up / Use: coin return, as GUS', 2))),
      when([flag(lost('gus'))], on(verb, 'coinReturn',
        ...cue('Open / Pick up / Use: coin return, GUS is gone'),
        { take: '$gift' },
        { set: 'gotQuarter', to: true },
        ...cue('Open / Pick up / Use: coin return, GUS is gone', 2))),
      on(verb, 'coinReturn', ...cue('Open / Pick up / Use: coin return')),
    ]),
    when([flag('gotQuarter')], on('whatis', 'coinReturn', ...cue('What is: coin return, once it paid out'))),
    on('whatis', 'coinReturn', ...cue('What is: coin return')),
    when([flag('gotQuarter', false)], on('whatis', 'phone', ...cue('What is: pay phone, before it paid out'))),
  ],
};

const hood: Giver = {
  id: 'hood', needs: [],
  holds: words('Getting each thing from Under the hood', ['fuse', 'headlight']),
  shows: { room: 'lot', box: [456, 72, 16, 16], stand: { x: 464, y: 110, face: 'N' }, within: 'hood', pictures: { fuse: pictures.fuse, headlight: pictures.headlight } },
  rules: [
    gotIt,
    when([kid('dee')], on('pickup', '$gift', { take: '$gift' }, ...cue('Pick up: the thing, as DEE'))),
    when([flag(lost('dee'))], on('pickup', '$gift', ...cue('Pick up: the thing, DEE is gone'), { take: '$gift' }, ...cue('Pick up: the thing, DEE is gone', 2))),
    on('pickup', '$gift', ...cue('Pick up: the thing')),
    when([state('hood', 0)], on('open', 'hood', { state: 'hood', to: 1 }, ...cue('Open: hood, hood shut'))),
  ],
};

const slide: Giver = {
  id: 'slide', needs: [],
  holds: words('Getting each thing from the clown slide', ['hat', 'token', 'quarter', 'sardines', 'licorice', 'marshmallows']),
  facts: [{ id: 'clownFull', when: [flag('clownSpat', false)], in: 'playground' }],
  pieces: reactions('The clown slide'),
  rules: [
    when([flag('clownSpat')], on('heckle', 'slide', ...cue('Heckle: slide, once it spat'))),
    on('heckle', 'slide',
      ...cue('Heckle: slide'),
      { wait: 40 },
      ...cue('Heckle: slide', 2),
      { take: '$gift' },
      { set: 'clownSpat', to: true },
      ...cue('Heckle: slide', 3)),
    when([flag('clownSpat')], on('whatis', 'slide', ...cue('What is: slide, once it spat'))),
    on('whatis', 'slide', ...cue('What is: slide')),
    on('read', 'slide', ...cue('Read: slide')),
    ...['open', 'pickup', 'use'].map((verb) => when([flag('clownSpat', false)], on(verb, 'slide', ...cue('Open / Pick up / Use: slide, before it spat')))),
  ],
};

const cups: Giver = {
  id: 'cups', needs: [], holds: words('Getting each thing from the paper cones', ['cup']),
  rules: [
    when([flag('gotCup', false)], on('pickup', 'cups', { take: 'cup' }, { set: 'gotCup', to: true }, ...cue('Pick up: paper cones, before one is taken'))),
    on('pickup', 'cups', ...cue('Pick up: paper cones')),
  ],
};

const trunk: Giver = {
  id: 'trunk', needs: [], holds: { pickles: '', sardines: '', marshmallows: '', licorice: '' },
  shows: { room: 'lot', box: [568, 64, 16, 24], stand: { x: 576, y: 110, face: 'N' }, within: 'trunk', pictures: pictures.inTrunk },
  rules: [],
};

const cabinet: Giver = {
  id: 'cabinet', needs: [], holds: { pickles: '', sardines: '', marshmallows: '', licorice: '' },
  shows: { room: 'snackBar', box: [272, 48, 16, 16], stand: { x: 280, y: 110, face: 'N' }, within: 'cabinet', pictures: pictures.inCabinet },
  rules: [
    when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ...cue('Open: supply cabinet, supply cabinet shut'))),
  ],
};

export const givers: Giver[] = [byHorn, byDark, clerk, raccoon, pell, stallMan, coinReturn, hood, slide, cups, trunk, cabinet];
