/** Everybody and everything that has something a kid needs, and what it takes to get it. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { titled } from '../rules.ts';
import { type Kid, any, flag, kid, lost, offer, on, open, pair, when } from '../script.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');

// ---- People ----

/** Somebody who trades one thing for another: `name` is what the scripts call them. */
const neighbor = (id: string, name: string, need: string, paid: string, room: string, section: string, holds: string[]): Giver => ({
  id, needs: [need], holds: words(`Getting each thing from ${name}`, holds),
  facts: [{ id: `${id}Wants`, when: [flag(paid, false)], in: room }],
  pieces: reactions(section),
  rules: [
    ...offer(`$${need}`, id,
      ...cue(`Use / Give: the right thing with ${name}`),
      { lose: `$${need}` },
      { wait: 60 },
      ...cue(`Use / Give: the right thing with ${name}`, 2),
      { take: '$gift' },
      { set: paid, to: true },
      ...cue(`Use / Give: the right thing with ${name}`, 3)),
    when([flag(paid)], on('whatis', id, ...cue(`What is: ${name}, once the trade`))),
    when([flag(paid, false)], on('whatis', id, ...cue(`What is: ${name}, before the trade`))),
    when([flag(paid, false)], pair('give', '*', id, ...cue(`Give: anything to ${name}, before the trade`))),
  ],
});
const ansel = neighbor('ansel', 'Ansel', 'realFood', 'anselFed', 'floor', 'Ansel',
  ['hoodie', 'lanyard', 'dongles', 'redPen', 'eggTimer', 'nightLight', 'ozoneStory', 'tennisBall']);
const worrall = neighbor('worrall', 'Dr. Worrall', 'goodNews', 'worrallSmiled', 'worry', 'Dr. Worrall',
  ['lanyard', 'adapter', 'letter', 'oneStar', 'whistle', 'storybook', 'fatMarker', 'squeakyBone']);
const juniper = neighbor('juniper', 'Juniper', 'marker', 'signFixed', 'street', 'Juniper',
  ['hoodie', 'pizzaBox', 'extCord', 'mixtape', 'crane', 'whistle', 'birthCard', 'popcorn']);
const guard = neighbor('guard', 'the guard', 'snack', 'guardFed', 'roof', 'The night guard',
  ['adapter', 'extCord', 'mixtape', 'letter', 'eggTimer', 'nightLight', 'stick', 'seedling']);
const biscuit = neighbor('biscuit', 'Biscuit', 'fetch', 'biscuitHappy', 'floor', 'Biscuit',
  ['hoodie', 'pizzaBox', 'dongles', 'extCord', 'crane', 'redPen', 'storybook', 'lipstick']);
/** Whoever fixed the sign can see it from across the street. */
for (const r of juniper.rules) if (r.b === 'juniper' && r.a === '$marker') r.do.splice(-1, 0, { state: 'picketSign', to: 1 });

// ---- Things that take a certain kid, or somebody who remembers how that kid did it ----

/** `after` is how the scripts say that it's done: "it has made something". */
const only = (id: string, k: Kid, name: string, verbs: string, after: string, done: string, fact: string, room: string, section: string, holds: string[]): Giver => {
  const title = `${titled(verbs)}: ${name}`;
  const told = (scene: string): Step[] => [...cue(scene), { wait: 60 }, ...cue(scene, 2), { take: '$gift' }, { set: done, to: true }, ...cue(scene, 3)];
  return {
    id, needs: [], holds: words(`Getting each thing from the ${name === '3D printer' ? 'printer' : name}`, holds),
    facts: [{ id: fact, when: [flag(done, false)], in: room }],
    pieces: reactions(section),
    rules: [
      ...any(verbs, id, ...cue(`${title}, once ${after}`)).map((r) => when([flag(done)], r)),
      ...any(verbs, id, ...told(`${title}, as ${k.toUpperCase()}`)).map((r) => when([kid(k)], r)),
      ...any(verbs, id, ...told(`${title}, ${k.toUpperCase()} is gone`)).map((r) => when([flag(lost(k))], r)),
      ...any(verbs, id, ...cue(`${title}, before ${after}`)),
      when([flag(done, false)], on('whatis', id, ...cue(`What is: ${name}, before ${after}`))),
    ],
  };
};
/** It makes whatever somebody dreams of, if somebody does. */
const printer = only('printer', 'hope', '3D printer', 'use turnon push open', 'it has made something', 'printed', 'printerIdle', 'floor', 'The printer',
  ['lanyard', 'adapter', 'pizzaBox', 'eggTimer', 'whistle', 'tennisBall', 'squeakyBone', 'fatMarker']);
/** It wants to know what an emergency is, and one of them has a list. */
const cabinet = only('cabinet', 'fear', 'emergency cabinet', 'open unlock push pull use', 'it is open', 'cabinetDone', 'cabinetShut', 'worry', 'The emergency cabinet',
  ['extCord', 'adapter', 'eggTimer', 'whistle', 'nightLight', 'oldCandy', 'rootBeer', 'sprayPaint']);
/** Nobody has ever asked it how it is. */
const fridge = only('fridge', 'pip', 'smart fridge', 'open use pull', 'it has shared', 'fridgeShared', 'fridgeSulks', 'floor', 'The smart fridge',
  ['hotDog', 'grilledCheese', 'peach', 'rootBeer', 'popcorn', 'oldCandy', 'seedling']);

/** It opens for any person. Pip would sooner not tick the box. */
const PROVE = 'Push / Open / Use: parcel locker';
const locker: Giver = {
  id: 'locker', needs: [],
  holds: words('Getting each thing from the parcel locker', ['lanyard', 'hoodie', 'adapter', 'crane', 'ozoneStory', 'seedling', 'tennisBall', 'fatMarker', 'lipstick', 'hotDog']),
  facts: [{ id: 'lockerWaiting', when: [flag('parcelTaken', false)], in: 'street' }],
  pieces: reactions('The parcel locker'),
  rules: [
    ...any('push open use', 'locker', ...cue(`${PROVE}, once it is empty`)).map((r) => when([flag('parcelTaken')], r)),
    ...any('push open use', 'locker', ...cue(`${PROVE}, as PIP`)).map((r) => when([kid('pip')], r)),
    ...any('push open use', 'locker', ...cue(`${PROVE}, before it is empty`), { take: '$gift' }, { set: 'parcelTaken', to: true }, ...cue(`${PROVE}, before it is empty`, 2)),
    when([flag('parcelTaken', false)], on('whatis', 'locker', ...cue('What is: parcel locker, before it is empty'))),
  ],
};

// ---- Things ----

/** Something that is empty after one go: what does it, and the flag for having done it. */
const once = (id: string, name: string, verbs: string, done: string, holds: string[]): Giver => ({
  id, needs: [], holds: words(`Getting each thing from the ${name}`, holds),
  rules: [
    ...any(verbs, id, ...cue(`${titled(verbs)}: ${name}, before it is empty`), { take: '$gift' }, { set: done, to: true }, ...cue(`${titled(verbs)}: ${name}, before it is empty`, 2)).map((r) => when([flag(done, false)], r)),
    when([flag(done, false)], on('whatis', id, ...cue(`What is: ${name}, before it is empty`))),
  ],
});
const lostBox = once('lostBox', 'lost and found', 'open pickup pull', 'boxDone', ['hoodie', 'lanyard', 'letter', 'mixtape', 'oldCandy', 'stick', 'lipstick']);
const scooters = once('scooters', 'scooters', 'open pull pickup', 'basketDone', ['pizzaBox', 'tennisBall', 'sprayPaint', 'squeakyBone', 'popcorn', 'stick', 'dongles']);
const figTree = once('figTree', 'fig tree', 'push pull open pickup', 'figDone', ['redPen', 'crane', 'nightLight', 'tennisBall', 'fatMarker', 'peach', 'stick', 'hoodie']);
const suggestions = once('suggestions', 'suggestion box', 'open pull push', 'waxBroken', ['letter', 'crane', 'redPen', 'oneStar', 'birthCard', 'whistle', 'eggTimer', 'oldCandy']);
const foodCart = once('foodCart', 'food cart', 'open pull use', 'cartDone', ['hotDog', 'rootBeer', 'grilledCheese', 'pizzaBox', 'peach', 'popcorn', 'extCord', 'fatMarker']);

const drawer: Giver = {
  id: 'drawer', needs: [],
  holds: Object.fromEntries(['eggTimer', 'nightLight', 'sprayPaint', 'lipstick', 'redPen', 'storybook', 'mixtape', 'adapter', 'squeakyBone', 'oldCandy'].map((id) => [id, ''])),
  shows: { room: 'floor', box: [64, 72, 24, 16], stand: { x: 76, y: 110, face: 'N' }, within: 'deskDrawer', pictures: pictures.inDrawer }, rules: [],
};

export const givers: Giver[] = [ansel, worrall, juniper, guard, biscuit, printer, cabinet, fridge, locker, lostBox, scooters, figTree, suggestions, foodCart, drawer];
