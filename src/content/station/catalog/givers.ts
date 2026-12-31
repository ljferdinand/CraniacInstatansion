/** Everybody and everything that has something a kid needs, and what it takes to get it. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { blyHome, resume } from '../rules.ts';
import { KIDS, type Kid, any, at, flag, has, kid, lost, offer, on, open, pair, talk, when } from '../script.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');

// ---- The supply cage ----

export const countedBy = (k: Kid) => `counted${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);

const cage = {
  place: 'cage',
  needs: [],
  holds: words('Getting each thing from the supply cage', ['lockerKey', 'fanBelt', 'icePick', 'saltBag', 'canOpener', 'candyBar']),
  shows: { room: 'boots', box: [184, 56, 24, 24] as [number, number, number, number], stand: { x: 176, y: 110, face: 'N' as const }, within: 'cage', pictures: pictures.inCage },
  facts: [{ id: 'cageGuarded', when: [flag('gotCage', false), at('bly', 'boots')], in: 'boots' }],
};
/** She's in the way as long as she's in the boot room. */
const guarded: Rule[] = [
  when([at('bly', 'boots')], on('whatis', 'cage', ...cue('What is: supply cage, with something in it, Commander Bly in the way'))),
  ...any('pickup open pull use', 'cage', ...cue('Pick up / Open / Pull / Use: supply cage, Commander Bly in the way')).map((r) => when([at('bly', 'boots')], r)),
  when([has('$gift')], on('pickup', '$gift', ...cue('Pick up: the thing, holding it'))),
];
/** Out to wherever she's wanted, and the cage is free. */
const lured: Step[] = [
  { cut: 'boots', x: 160 },
  ...cue('Commander Bly leaves the boot room'),
  { walk: 'bly', to: { x: 40, y: 112 } },
  { hide: 'bly' },
  { state: 'cage', to: 1 },
  { wait: 60 },
];
/** `where` she is, and what she says before she goes back. */
const robbed = (where: string, x: number, ...farewell: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotCage', to: true },
  // Whoever had to stand still for her won't forget who got them out of it.
  ...eachKid((k) => ({ if: [flag(countedBy(k))], then: [{ bond: 2, to: k }] })),
  ...cue('Robbing the cage'),
  { cut: where, x },
  ...farewell,
  { walk: 'bly', to: { x: 56, y: 112 } },
  ...resume,
  ...blyHome,
  ...eachKid((k) => ({ set: countedBy(k), to: false })),
  { back: true },
  ...cue('Robbing the cage', 2));
const elsewhere = (room: string): Rule => when([at('bly', room)], on('whatis', 'bly', ...cue('What is: Commander Bly, somewhere else')));

/** Pull the alarm, and she comes to count whoever pulled it. She never gets past one. */
const blyByAlarm: Giver = {
  id: 'blyByAlarm', ...cage,
  pieces: reactions('The supply cage, by alarm'),
  rules: [
    ...guarded,
    ...KIDS.map((k) => when([kid(k), flag(countedBy(k))], on('walk', '#hallExit', ...cue('Walk to: a way out, she has hold of this kid')))),
    on('read', 'alarm', ...cue('Read: head-count alarm')),
    ...['push', 'pull', 'use'].flatMap((verb) => [
      when([flag('gotCage')], on(verb, 'alarm', ...cue('Push / Pull / Use: head-count alarm, once the cage is empty'))),
      when([at('bly', 'corridor')], on(verb, 'alarm', ...cue('Push / Pull / Use: head-count alarm, Commander Bly in the hall'))),
      on(verb, 'alarm',
        ...cue('Push / Pull / Use: head-count alarm'),
        ...lured,
        { back: true },
        { place: 'bly', room: 'corridor', at: { x: 428, y: 114, face: 'W' } },
        { face: 'ego', to: 'E' },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: countedBy(k), to: true }] })),
        ...cue('Push / Pull / Use: head-count alarm', 2)),
    ]),
    elsewhere('corridor'),
    robbed('corridor', 400, ...cue('Robbing the cage after the alarm')),
  ],
};

/** Or tell her that there are twelve of something, and she'll go and look for it. */
const blyByCall: Giver = {
  id: 'blyByCall', ...cage,
  pieces: reactions('The supply cage, by call box'),
  rules: [
    ...guarded,
    on('read', 'callBox', ...cue('Read: call box')),
    ...['push', 'use', 'turnon'].flatMap((verb) => [
      when([flag('gotCage')], on(verb, 'callBox', ...cue('Push / Use / Turn on: call box, once the cage is empty'))),
      when([at('bly', 'radio')], on(verb, 'callBox', ...cue('Push / Use / Turn on: call box, Commander Bly in the radio room'))),
      on(verb, 'callBox',
        ...cue('Push / Use / Turn on: call box'),
        ...lured,
        { place: 'bly', room: 'radio', at: { x: 232, y: 112, face: 'E' } },
        { cut: 'radio', x: 160 },
        { wait: 60 },
        ...cue('Push / Use / Turn on: call box', 2),
        { back: true },
        ...cue('Push / Use / Turn on: call box', 3)),
    ]),
    elsewhere('radio'),
    robbed('radio', 160, ...cue('Robbing the cage after the call')),
  ],
};

// ---- The crew ----

/** Somebody who trades one thing for another: `name` is what the scripts call them, and `spots` are the things that stand for them. */
const neighbor = (id: string, name: string, need: string, room: string, holds: string[], spots: string[] = [id]): Giver => {
  const paid = `${id}Paid`;
  return {
    id, needs: [need], holds: words(`Getting each thing from ${name}`, holds),
    facts: [{ id: `${id}Wants`, when: [flag(paid, false)], in: room }],
    pieces: reactions(name),
    rules: spots.flatMap((spot) => [
      ...offer(`$${need}`, spot,
        ...cue(`Use / Give: the right thing with ${name}`),
        { lose: `$${need}` },
        { wait: 60 },
        ...cue(`Use / Give: the right thing with ${name}`, 2),
        { take: '$gift' },
        { set: paid, to: true },
        ...cue(`Use / Give: the right thing with ${name}`, 3)),
      ...(spot === id ? [
        // Once they're all in a line, there's something else to look for.
        when([flag(paid), flag('gathered', false)], on('whatis', id, ...cue(`What is: ${name}, once the trade`), talk('notice', id), talk('small', id))),
        when([flag(paid, false)], on('whatis', id, ...cue(`What is: ${name}, before the trade`))),
        when([flag(paid, false)], pair('give', '*', id, ...cue(`Give: anything to ${name}, before the trade`))),
      ] : []),
    ]),
  };
};

const cookie = neighbor('cookie', 'Cookie', 'spice', 'mess', ['canOpener', 'cake', 'eggWhisk', 'suspenders', 'marshmallows', 'hairpin', 'candyBar', 'saltBag'], ['cookie', 'stove']);
const sparks = neighbor('sparks', 'Sparks', 'tune', 'radio', ['coatHanger', 'hairpin', 'umbrella', 'fanBelt', 'jumpRope', 'hairDryer', 'marshmallows', 'icePick']);
const gasket = neighbor('gasket', 'Gasket', 'mitt', 'outside', ['fanBelt', 'icePick', 'jumpRope', 'lockerKey', 'coatHanger', 'canOpener', 'umbrella', 'suspenders']);
const vesper = neighbor('vesper', 'Dr. Vesper', 'summer', 'lab', ['hairDryer', 'lockerKey', 'hairpin', 'cake', 'eggWhisk', 'candyBar', 'saltBag', 'jumpRope']);
const auger = neighbor('auger', 'Mr. Auger', 'hush', 'tunnel', ['suspenders', 'coatHanger', 'umbrella', 'canOpener', 'cake', 'lockerKey', 'fanBelt', 'candyBar']);

// ---- Things that take a certain kid, or somebody who remembers how that kid did it ----

/** Something only one of them can do: `scene` is how the script's titles begin, and `undone` how the last of them ends. */
const knack = (k: Kid, thing: string, verbs: string, scene: string, done: string, after: string, before: string): Rule[] => verbs.split(' ').flatMap((verb) => [
  when([flag(done)], on(verb, thing, ...cue(`${scene}, ${after}`))),
  when([kid(k)], on(verb, thing, ...cue(`${scene}, as ${k.toUpperCase()}`), { wait: 60 }, ...cue(`${scene}, as ${k.toUpperCase()}`, 2),
    { take: '$gift' }, { set: done, to: true }, ...cue(`${scene}, as ${k.toUpperCase()}`, 3))),
  when([flag(lost(k))], on(verb, thing, ...cue(`${scene}, ${k.toUpperCase()} is gone`), { wait: 60 }, ...cue(`${scene}, ${k.toUpperCase()} is gone`, 2),
    { take: '$gift' }, { set: done, to: true }, ...cue(`${scene}, ${k.toUpperCase()} is gone`, 3))),
  on(verb, thing, ...cue(`${scene}, ${before}`)),
]);

const cabinet: Giver = {
  id: 'cabinet', needs: [],
  holds: words('Getting each thing from the locked cabinet', ['marshmallows', 'hairpin', 'musicBox', 'mixTape', 'toothpaste', 'eggWhisk', 'cottonBalls', 'icePick', 'flamingo']),
  facts: [{ id: 'cabinetLocked', when: [flag('cabinetDone', false)], in: 'lab' }],
  pieces: reactions('The locked cabinet'),
  rules: [
    ...knack('clue', 'cabinet', 'open push pull use', 'Open / Push / Pull / Use: locked cabinet', 'cabinetDone', 'once it is open', 'before it is open'),
    when([flag('cabinetDone', false)], on('whatis', 'cabinet', ...cue('What is: locked cabinet, before it is open'))),
  ],
};
const poleTop: Giver = {
  id: 'poleTop', needs: [],
  holds: words('Getting each thing from the top of the Pole', ['umbrella', 'coatHanger', 'beachBall', 'kazoo', 'jumpRope', 'pickles', 'sockPuppet', 'teaCozy']),
  facts: [{ id: 'poleHigh', when: [flag('poleDone', false)], in: 'outside' }],
  pieces: reactions('The top of the Pole'),
  rules: [
    ...knack('record', 'poleTop', 'pickup pull push use', 'Pick up / Pull / Push / Use: top of the Pole', 'poleDone', 'once it is empty', 'before it is empty'),
    when([flag('poleDone', false)], on('whatis', 'poleTop', ...cue('What is: top of the Pole, before it is empty'))),
  ],
};
/** He's only waiting for somebody with manners. */
const underfoot: Giver = {
  id: 'underfoot', needs: [],
  holds: words('Getting each thing from the Admiral', ['candyBar', 'hairDryer', 'kazoo', 'paperPalm', 'ovenMitt', 'hotSauce', 'earmuffs', 'pillow', 'musicBox', 'lockerKey']),
  facts: [{ id: 'admiralStands', when: [flag('admiralDone', false)], in: 'corridor' }],
  pieces: reactions('What the Admiral is standing on'),
  rules: [
    ...knack('nana', 'admiral', 'push pull pickup', 'Push / Pull / Pick up: the Admiral', 'admiralDone', 'once he has stepped off it', 'before he steps off it'),
    when([flag('admiralDone', false)], on('whatis', 'admiral', ...cue('What is: the Admiral, before he steps off it'))),
  ],
};

// ---- Things ----

/** Something that is empty after one go: what does it, and the flag for having done it. */
const once = (id: string, name: string, verbs: string, holds: string[]): Giver => {
  const title = verbs.split(' ').map((v) => `${v[0].toUpperCase()}${v.slice(1)}`.replace('Pickup', 'Pick up')).join(' / ');
  const done = flag(`${id}Done`, false);
  return {
    id, needs: [], holds: words(`Getting each thing from the ${name.replace('spare ', '')}`, holds),
    rules: [
      ...any(verbs, id, ...cue(`${title}: ${name}, before it is empty`), { take: '$gift' }, { set: `${id}Done`, to: true }, ...cue(`${title}: ${name}, before it is empty`, 2)).map((r) => when([done], r)),
      when([done], on('whatis', id, ...cue(`What is: ${name}, before it is empty`))),
    ],
  };
};
const vending = once('vending', 'vending machine', 'push pull use', ['candyBar', 'hotSauce', 'toothpaste', 'cottonBalls', 'mixTape']);
const laundry = once('laundry', 'laundry bag', 'open pull pickup', ['pillow', 'teaCozy', 'ovenMitt', 'earmuffs', 'sockPuppet', 'beachBall', 'kazoo']);
const parka = once('parka', 'spare parka', 'open pickup pull', ['kazoo', 'hotSauce', 'cottonBalls', 'earmuffs', 'sockPuppet', 'paperPalm', 'mixTape', 'toothpaste']);
const snowcat = once('snowcat', 'snow tractor', 'open pull use', ['flamingo', 'beachBall', 'paperPalm', 'hotSauce', 'pickles', 'pillow', 'musicBox']);
const tapeShelf = once('tapeShelf', 'shelf of tapes', 'open pull pickup', ['mixTape', 'musicBox', 'kazoo', 'earmuffs', 'cottonBalls', 'teaCozy']);

const lying = (from: Record<string, unknown>): Record<string, string> => Object.fromEntries(Object.keys(from).map((id) => [id, '']));
const cupboard: Giver = {
  id: 'cupboard', needs: [], holds: lying(pictures.inCupboard),
  shows: { room: 'mess', box: [136, 16, 24, 16], stand: { x: 148, y: 116, face: 'N' }, within: 'cupboard', pictures: pictures.inCupboard }, rules: [],
};
const crate: Giver = {
  id: 'crate', needs: [], holds: lying(pictures.inCrate),
  shows: { room: 'outside', box: [416, 72, 24, 16], stand: { x: 428, y: 110, face: 'N' }, within: 'crate', pictures: pictures.inCrate }, rules: [],
};

export const givers: Giver[] = [blyByAlarm, blyByCall, cookie, sparks, gasket, vesper, auger, cabinet, poleTop, underfoot, vending, laundry, parka, snowcat, tapeShelf, cupboard, crate];
