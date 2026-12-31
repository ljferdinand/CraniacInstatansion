/** Everybody and everything that has something a kid needs, and what it takes to get it. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { pymHome, resume } from '../rules.ts';
import { KIDS, type Kid, any, at, flag, has, kid, lost, offer, on, open, pair, state, when } from '../script.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');

// ---- Mr. Pym's rack ----

export const keptFor = (k: Kid) => `kept${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);

const rack = {
  place: 'rack',
  needs: [],
  holds: words("Getting each thing from Mr. Pym's rack", ['gateKey', 'boltCutters', 'bigBulb', 'snowshoes', 'hallPass', 'paidStamp']),
  shows: { room: 'office', box: [248, 32, 24, 24] as [number, number, number, number], stand: { x: 260, y: 110, face: 'N' as const }, within: 'keyRack', pictures: pictures.onRack },
  facts: [{ id: 'rackGuarded', when: [flag('gotRack', false), at('pym', 'office')], in: 'office' }],
};
/** He's in the way as long as he's in the office. */
const guarded: Rule[] = [
  when([at('pym', 'office')], on('whatis', 'keyRack', ...cue('What is: rack, with something on it, Mr. Pym in the office'))),
  ...any('pickup open pull use', 'keyRack', ...cue('Pick up / Open / Pull / Use: rack, Mr. Pym in the office')).map((r) => when([at('pym', 'office')], r)),
  when([has('$gift')], on('pickup', '$gift', ...cue('Pick up: the thing, holding it'))),
];
/** Out to the pier, and the rack is free. */
const lured: Step[] = [
  { cut: 'office', x: 160 },
  ...cue('Mr. Pym leaves the office'),
  { walk: 'pym', to: { x: 40, y: 112 } },
  { hide: 'pym' },
  { state: 'keyRack', to: 1 },
  { wait: 60 },
  { back: true },
];
const robbed = (...farewell: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotRack', to: true },
  // Whoever had to listen to him won't forget who got them out of it.
  ...eachKid((k) => ({ if: [flag(keptFor(k))], then: [{ bond: 2, to: k }] })),
  ...cue('Robbing the rack'),
  { cut: 'pier', x: 224 },
  ...farewell,
  { walk: 'pym', to: { x: 56, y: 112 } },
  ...resume,
  ...pymHome,
  ...eachKid((k) => ({ set: keptFor(k), to: false })),
  { back: true },
  ...cue('Robbing the rack', 2));

/** Complain, and he comes out to explain that it isn't a complaint, and whoever complained gets all of it. */
const pymByComplaint: Giver = {
  id: 'pymByComplaint', ...rack,
  pieces: reactions("Mr. Pym's rack, by complaint"),
  rules: [
    ...guarded,
    ...KIDS.map((k) => when([kid(k), flag(keptFor(k))], on('walk', '#pierExit', ...cue('Walk to: a way out, he has hold of this kid')))),
    on('read', 'complaints', ...cue('Read: complaint box')),
    ...['push', 'pull', 'use'].flatMap((verb) => [
      when([flag('gotRack')], on(verb, 'complaints', ...cue('Push / Pull / Use: complaint box, once the rack is empty'))),
      when([at('pym', 'pier')], on(verb, 'complaints', ...cue('Push / Pull / Use: complaint box, Mr. Pym on the pier'))),
      on(verb, 'complaints',
        ...cue('Push / Pull / Use: complaint box'),
        ...lured,
        { place: 'pym', room: 'pier', at: { x: 208, y: 114, face: 'W' } },
        { face: 'ego', to: 'E' },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: keptFor(k), to: true }] })),
        ...cue('Push / Pull / Use: complaint box', 2)),
    ]),
    robbed(...cue('Robbing the rack after the complaint')),
  ],
};

/** The wrong flag on the pole is the only thing in town that he can't pretend not to see. */
const pymByFlag: Giver = {
  id: 'pymByFlag', ...rack,
  pieces: reactions("Mr. Pym's rack, by flag"),
  rules: [
    ...guarded,
    on('read', 'flagpole', ...cue('Read: flagpole')),
    ...['push', 'pull', 'use'].flatMap((verb) => [
      when([flag('gotRack')], on(verb, 'flagpole', ...cue('Push / Pull / Use: flagpole, once the rack is empty'))),
      when([at('pym', 'pier')], on(verb, 'flagpole', ...cue('Push / Pull / Use: flagpole, Mr. Pym on the pier'))),
      on(verb, 'flagpole',
        { state: 'flagpole', to: 1 },
        ...cue('Push / Pull / Use: flagpole'),
        ...lured,
        { place: 'pym', room: 'pier', at: { x: 256, y: 112, face: 'E' } },
        ...cue('Push / Pull / Use: flagpole', 2)),
    ]),
    when([state('flagpole', 1)], on('whatis', 'flagpole', ...cue('What is: flagpole, flag up'))),
    when([at('pym', 'pier')], on('whatis', 'pym', ...cue('What is: Mr. Pym, on the pier'))),
    robbed({ state: 'flagpole', to: 0 }, ...cue('Robbing the rack after the flag')),
  ],
};

// ---- The neighbors ----

/** Somebody who trades one thing for another: `name` is what the scripts call them, and `spots` are the things that stand for them. */
const neighbor = (id: string, name: string, need: string, paid: string, room: string, holds: Record<string, string>, spots: string[], ...middle: Step[]): Giver => ({
  id, needs: [need], holds,
  facts: [{ id: `${id}Wants`, when: [flag(paid, false)], in: room }],
  pieces: reactions(`${name[0].toUpperCase()}${name.slice(1)}`),
  rules: spots.flatMap((spot) => [
    ...offer(`$${need}`, spot,
      ...cue(`Use / Give: the right thing with ${name}`),
      { lose: `$${need}` },
      ...middle,
      ...cue(`Use / Give: the right thing with ${name}`, 2),
      { take: '$gift' },
      { set: paid, to: true },
      ...cue(`Use / Give: the right thing with ${name}`, 3)),
    ...(spot === id ? [
      when([flag(paid)], on('whatis', id, ...cue(`What is: ${name}, once the trade`))),
      when([flag(paid, false)], on('whatis', id, ...cue(`What is: ${name}, before the trade`))),
      when([flag(paid, false)], pair('give', '*', id, ...cue(`Give: anything to ${name}, before the trade`))),
    ] : []),
  ]),
});

const dot = neighbor('dot', 'Dot', 'flavor', 'potDone', 'chowder',
  words('Getting each thing from Dot', ['bakingTrays', 'glowworms', 'bigCork', 'waterBottle', 'teapot', 'boltCutters', 'candles', 'wobblyStool']), ['dot', 'pot'], { wait: 60 });
const fern = neighbor('fern', 'Fern', 'waves', 'fernSleeps', 'lightRoom',
  words('Getting each thing from Fern', ['bigBulb', 'yarn', 'gateKey', 'woolHat', 'snowshoes', 'jigsaw', 'postcard', 'candles', 'birdhouse']), ['fern'], { wait: 60 });
const captain = neighbor('captain', 'Captain Lull', 'wobble', 'captainSways', 'pier',
  words('Getting each thing from Captain Lull', ['gateKey', 'bathMat', 'ticketPunch', 'fishHook', 'bigCork', 'coupon', 'hallPass', 'bakingTrays']), ['captain', 'booth'], { wait: 60 });
const diver = neighbor('diver', 'the Diver', 'air', 'diverBreathes', 'harborFloor',
  words('Getting each thing from the Diver', ['rackets', 'bathMat', 'newspaper', 'waterBottle', 'teapot', 'paidStamp', 'jigsaw', 'snowshoes', 'ticketPunch']), ['diver'], { wait: 60 });

// ---- Things that take a certain kid, or somebody who remembers how that kid did it ----

/** The owl has an answer for everything, and DOUBT has a question for every answer. */
const owl: Giver = {
  id: 'owl', needs: [],
  holds: words('Getting each thing from the owl', ['coupon', 'fishHook', 'gum', 'candles', 'balloon', 'jigsaw', 'rackets', 'radio', 'birdhouse']),
  facts: [{ id: 'owlSmug', when: [flag('owlDone', false)], in: 'arcade' }],
  pieces: reactions('The owl'),
  rules: [
    ...['push', 'pull', 'use', 'turnon'].flatMap((verb) => [
      when([flag('owlDone')], on(verb, 'owl', ...cue('Push / Pull / Use / Turn on: mechanical owl, once it gave up'))),
      when([kid('doubt')], on(verb, 'owl', ...cue('Push / Pull / Use / Turn on: mechanical owl, as DOUBT'), { wait: 60 }, ...cue('Push / Pull / Use / Turn on: mechanical owl, as DOUBT', 2),
        { take: '$gift' }, { set: 'owlDone', to: true }, ...cue('Push / Pull / Use / Turn on: mechanical owl, as DOUBT', 3))),
      when([flag(lost('doubt'))], on(verb, 'owl', ...cue('Push / Pull / Use / Turn on: mechanical owl, DOUBT is gone'), { wait: 60 }, ...cue('Push / Pull / Use / Turn on: mechanical owl, DOUBT is gone', 2),
        { take: '$gift' }, { set: 'owlDone', to: true }, ...cue('Push / Pull / Use / Turn on: mechanical owl, DOUBT is gone', 3))),
      on(verb, 'owl', ...cue('Push / Pull / Use / Turn on: mechanical owl, before it gave up')),
    ]),
    when([flag('owlDone', false)], on('whatis', 'owl', ...cue('What is: mechanical owl, before it gave up'))),
  ],
};

/** Gerald won't be parted from what's in his nest, except by somebody who has manners in Gull. */
const nest: Giver = {
  id: 'nest', needs: [],
  holds: words('Getting each thing from the nest', ['gateKey', 'fishHook', 'paidStamp', 'ticketPunch', 'yarn', 'woolHat', 'coupon', 'radio']),
  facts: [{ id: 'nestGuarded', when: [flag('nestDone', false)], in: 'pier' }],
  pieces: reactions('The nest'),
  rules: [
    ...['open', 'pickup', 'push', 'pull', 'use'].flatMap((verb) => [
      when([flag('nestDone')], on(verb, 'nest', ...cue('Open / Pick up / Push / Pull / Use: nest, once it is empty'))),
      when([kid('shell')], on(verb, 'nest', ...cue('Open / Pick up / Push / Pull / Use: nest, as SHELL'),
        { take: '$gift' }, { set: 'nestDone', to: true }, ...cue('Open / Pick up / Push / Pull / Use: nest, as SHELL', 2))),
      when([flag(lost('shell'))], on(verb, 'nest', ...cue('Open / Pick up / Push / Pull / Use: nest, SHELL is gone'), { wait: 60 }, ...cue('Open / Pick up / Push / Pull / Use: nest, SHELL is gone', 2),
        { take: '$gift' }, { set: 'nestDone', to: true }, ...cue('Open / Pick up / Push / Pull / Use: nest, SHELL is gone', 3))),
      on(verb, 'nest', ...cue('Open / Pick up / Push / Pull / Use: nest, before it is empty')),
    ]),
    when([flag('nestDone')], on('whatis', 'nest', ...cue('What is: nest, once it is empty'))),
    on('whatis', 'nest', ...cue('What is: nest, before it is empty')),
  ],
};

/** Nobody has ever paid full price in front of DEAL. */
const haggle: Giver = {
  id: 'haggle', needs: [],
  holds: words('Getting each thing from Mr. Tidewell', ['rubberLobster', 'conch', 'whaleRecord', 'tankCastle', 'skateboard', 'postcard', 'bellows', 'glowworms', 'pogoStick', 'birdhouse']),
  facts: [{ id: 'priceHigh', when: [flag('haggled', false)], in: 'shop' }],
  pieces: reactions('The gift shop'),
  rules: [
    ...['whatis', 'push', 'pull'].flatMap((verb) => [
      when([flag('haggled')], on(verb, 'tidewell', ...cue('What is / Push / Pull: Mr. Tidewell, once the deal is done'))),
      when([kid('deal')], on(verb, 'tidewell', ...cue('What is / Push / Pull: Mr. Tidewell, as DEAL'), { wait: 60 }, ...cue('What is / Push / Pull: Mr. Tidewell, as DEAL', 2),
        { take: '$gift' }, { set: 'haggled', to: true }, ...cue('What is / Push / Pull: Mr. Tidewell, as DEAL', 3))),
      when([flag(lost('deal'))], on(verb, 'tidewell', ...cue('What is / Push / Pull: Mr. Tidewell, DEAL is gone'),
        { take: '$gift' }, { set: 'haggled', to: true }, ...cue('What is / Push / Pull: Mr. Tidewell, DEAL is gone', 2))),
      on(verb, 'tidewell', ...cue('What is / Push / Pull: Mr. Tidewell, before the deal')),
    ]),
  ],
};

// ---- Things ----

/** Something that is empty after one go: what does it, and the flag for having done it. */
const once = (id: string, name: string, verbs: string, done: string, holds: Record<string, string>, thing = id): Giver => {
  const title = verbs.split(' ').map((v) => `${v[0].toUpperCase()}${v.slice(1)}`.replace('Pickup', 'Pick up')).join(' / ');
  return {
    id, needs: [], holds,
    rules: [
      ...any(verbs, thing, ...cue(`${title}: ${name}, before it is empty`), { take: '$gift' }, { set: done, to: true }, ...cue(`${title}: ${name}, before it is empty`, 2)).map((r) => when([flag(done, false)], r)),
      when([flag(done, false)], on('whatis', thing, ...cue(`What is: ${name}, before it is empty`))),
    ],
  };
};
const potLine = once('lobsterLine', 'lobster pot', 'pull open', 'potHauled', words('Getting each thing from the lobster pot', ['oldBoot', 'rubberLobster', 'fishHook', 'bikePump', 'tankCastle', 'skateboard', 'conch']), 'lobsterPot');
const news = once('news', 'newspaper box', 'open pull use', 'newsTaken', words('Getting each thing from the newspaper box', ['newspaper', 'coupon', 'balloon', 'postcard', 'whaleRecord', 'candles']), 'newsBox');
const pocket = once('pocket', 'raincoat', 'open pickup pull', 'pocketDone', words('Getting each thing from the raincoat', ['gum', 'woolHat', 'yarn', 'hallPass', 'bellows', 'radio', 'oldBoot', 'balloon']), 'raincoat');
const gumballs = once('gumballs', 'gumball machine', 'push pull use', 'gumDone', words('Getting each thing from the gumball machine', ['gum', 'glowworms', 'rubberLobster', 'balloon', 'coupon']), 'gumMachine');
const prizes = once('prizes', 'prize drawer', 'open pull', 'prizeDone', words('Getting each thing from the prize drawer', ['pogoStick', 'skateboard', 'rackets', 'whaleRecord', 'jigsaw', 'tankCastle', 'bikePump', 'bathMat']), 'prizeDrawer');

const lying = (ids: string[]): Record<string, string> => Object.fromEntries(ids.map((id) => [id, '']));
const ice: Giver = {
  id: 'ice', needs: [], holds: lying(['bakingTrays', 'waterBottle', 'oldBoot', 'conch', 'bigCork']),
  shows: { room: 'chowder', box: [272, 80, 24, 16], stand: { x: 280, y: 110, face: 'N' }, within: 'iceChest', pictures: pictures.onIce }, rules: [],
};
const chest: Giver = {
  id: 'chest', needs: [], holds: lying(['bikePump', 'bellows', 'wobblyStool', 'pogoStick', 'teapot', 'postcard', 'bathMat', 'conch']),
  shows: { room: 'harborFloor', box: [320, 72, 24, 16], stand: { x: 336, y: 110, face: 'N' }, within: 'seaChest', pictures: pictures.inChest }, rules: [],
};

export const givers: Giver[] = [pymByComplaint, pymByFlag, dot, fern, captain, diver, owl, nest, haggle, potLine, news, pocket, gumballs, prizes, ice, chest];
