/** Keepers, vessels, and quiet wonders that guard each relic in the Abbey. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { resume } from '../rules.ts';
import { KEEPER_CLOISTER, KEEPER_GARDEN, KEEPER_NAVE, KIDS, type Kid, at, flag, has, kid, lost, offer, on, open, pair, state, when } from '../script.ts';
import * as pictures from './pictures.ts';

const { cue, words, reactions } = open('people');
const gotIt = when([has('$gift')], on('pickup', '$gift', ...cue('Take: the relic, already held')));

// ---- The Keeper's Lectern (shared place: 'lectern') ----

const kept = (k: Kid) => `heldByKeeper${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (fn: (k: Kid) => Step): Step[] => KIDS.map(fn);
const keeperHome: Step[] = [{ state: 'lectern', to: 0 }, { place: 'keeper', room: 'nave', at: KEEPER_NAVE }];

const lectern = {
  place: 'lectern',
  needs: [],
  holds: words('Relics on the lectern', ['starKey', 'waxSignet', 'sunCandle', 'emberLamp']),
  shows: { room: 'nave', box: [144, 48, 32, 24] as [number, number, number, number], stand: { x: 160, y: 112, face: 'N' as const }, within: 'lectern', pictures: pictures.onLectern },
};
const guarded: Rule[] = [
  when([at('keeper', 'nave')], on('whatis', 'lectern', ...cue('What is: lectern, guarded'))),
  ...['pickup', 'open', 'pull', 'use'].map((verb) => when([at('keeper', 'nave')], on(verb, 'lectern', ...cue('Touch: lectern, guarded')))),
  gotIt,
];
const taken = (from: string, x: number, farewell: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotLectern', to: true },
  ...eachKid((k) => ({ if: [flag(kept(k))], then: [{ bond: 2, to: k }] })),
  ...cue('Taking from the lectern'),
  { cut: from, x },
  ...farewell,
  ...resume,
  ...keeperHome,
  ...eachKid((k) => ({ set: kept(k), to: false })),
  { back: true },
  ...cue('Taking from the lectern', 2));

const keeperByBell: Giver = {
  id: 'keeperByBell', ...lectern,
  facts: [{ id: 'lecternGuarded', when: [flag('gotLectern', false), at('keeper', 'nave')], in: 'nave' }],
  pieces: reactions('The Keeper, by the bell'),
  rules: [
    ...guarded,
    ...KIDS.map((k) => when([kid(k), flag(kept(k))], on('walk', '#cloisterExit', ...cue('Walk away while the Keeper listens')))),
    ...['push', 'pull', 'use'].flatMap((verb) => [
      when([flag('gotLectern')], on(verb, 'bellPost', ...cue('Ring: bell post, lectern empty'))),
      when([at('keeper', 'cloister')], on(verb, 'bellPost', ...cue('Ring: bell post, Keeper here'))),
      on(verb, 'bellPost',
        ...cue('Ring: bell post, calling the Keeper'),
        { cut: 'nave', x: 200 },
        ...cue('Ring: bell post, calling the Keeper', 2),
        { hide: 'keeper' },
        { state: 'lectern', to: 1 },
        { wait: 50 },
        { back: true },
        { place: 'keeper', room: 'cloister', at: KEEPER_CLOISTER },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: kept(k), to: true }] })),
        ...cue('Ring: bell post, calling the Keeper', 3)),
    ]),
    taken('cloister', 164, cue('Keeper returns after the bell')),
  ],
};

const keeperByPool: Giver = {
  id: 'keeperByPool', ...lectern,
  facts: [{ id: 'lecternGuarded', when: [flag('gotLectern', false), at('keeper', 'nave')], in: 'nave' }],
  pieces: reactions('The Keeper, by the pool'),
  rules: [
    ...guarded,
    ...['use', 'push', 'pull'].flatMap((verb) => [
      when([flag('gotLectern')], on(verb, 'pool', ...cue('Stir: pool, lectern empty'))),
      when([at('keeper', 'garden')], on(verb, 'pool', ...cue('Stir: pool, Keeper here'))),
      on(verb, 'pool',
        ...cue('Stir: pool, calling the Keeper'),
        { cut: 'nave', x: 200 },
        ...cue('Stir: pool, calling the Keeper', 2),
        { hide: 'keeper' },
        { state: 'lectern', to: 1 },
        { wait: 50 },
        { back: true },
        { place: 'keeper', room: 'garden', at: KEEPER_GARDEN },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: kept(k), to: true }] })),
        ...cue('Stir: pool, calling the Keeper', 3)),
    ]),
    taken('garden', 120, cue('Keeper returns after the pool')),
  ],
};

// ---- Guild trades ----

const trader = (
  id: string, need: string, room: string, doneFlag: string, holds: string[], label: string,
): Giver => ({
  id, needs: [need],
  holds: words(`Relics held by ${label}`, holds),
  facts: [{ id: `${id}Wants`, when: [flag(doneFlag, false)], in: room }],
  pieces: reactions(label),
  rules: [
    ...offer(`$${need}`, id,
      ...cue(`Trade with ${label}`),
      { lose: `$${need}` },
      { take: '$gift' },
      { set: doneFlag, to: true },
      ...cue(`Trade with ${label}`, 2)),
    when([flag(doneFlag)], on('whatis', id, ...cue(`What is: ${label}, after trade`))),
    when([flag(doneFlag, false)], pair('give', '*', id, ...cue(`Offer: wrong gift to ${label}`))),
    when([flag(doneFlag, false)], on('whatis', id, ...cue(`What is: ${label}, before trade`))),
  ],
});

const gardener = trader('gardener', 'offering', 'garden', 'gardenerPaid', ['starKey', 'sunCandle', 'moonSilk', 'camphor', 'sunShard', 'songLeaf'], 'the Gardener');
const weaver = trader('weaver', 'offering', 'scriptorium', 'weaverPaid', ['waxSignet', 'goldThread', 'moonSilk', 'lanternSilk', 'silverMirror', 'glassDrop'], 'the Weaver');
const archivist = trader('archivist', 'hymn', 'nave', 'archivistPaid', ['chimeBell', 'waxSeal', 'tuningFork', 'emberLamp', 'sunShard', 'goldThread'], 'the Archivist');
const ringer = trader('ringer', 'hymn', 'belfry', 'ringerPaid', ['chimeBell', 'reedFlute', 'tuningFork', 'camphor', 'lanternSilk', 'silverMirror'], 'the Bell-Ringer');

// ---- Apprentice-gated wonders (safe fallback when that apprentice is lost) ----

const wonder = (
  id: string, target: string, verbs: string[], who: Kid, room: string, doneFlag: string, holds: string[], label: string,
): Giver => ({
  id, needs: [],
  holds: words(`Relics from ${label}`, holds),
  facts: [{ id: `${id}Shut`, when: [flag(doneFlag, false)], in: room }],
  pieces: reactions(label),
  rules: [
    ...verbs.flatMap((verb) => [
      when([flag(doneFlag)], on(verb, target, ...cue(`${label}, already taken`))),
      when([kid(who)], on(verb, target, ...cue(`${label}, by ${who}`), { take: '$gift' }, { set: doneFlag, to: true }, ...cue(`${label}, by ${who}`, 2))),
      when([flag(lost(who))], on(verb, target, ...cue(`${label}, ${who} gone`), { take: '$gift' }, { set: doneFlag, to: true }, ...cue(`${label}, ${who} gone`, 2))),
      on(verb, target, ...cue(`${label}, wrong apprentice`)),
    ]),
    when([flag(doneFlag)], on('whatis', target, ...cue(`What is: ${label}, empty`))),
    on('whatis', target, ...cue(`What is: ${label}, waiting`)),
  ],
});

const sundial = wonder('sundial', 'sundial', ['use', 'push'], 'prism', 'cloister', 'dialDone', ['starKey', 'sunCandle', 'sunShard', 'silverMirror', 'amberDrop', 'petal', 'dewJar'], 'the sundial');
const windHarp = wonder('windHarp', 'windHarp', ['use', 'push', 'pull'], 'chord', 'belfry', 'harpDone', ['reedFlute', 'tuningFork', 'chimeBell', 'songLeaf', 'glassDrop', 'incense', 'whorlShell', 'musicBox'], 'the wind-harp');
const willow = wonder('willow', 'willow', ['use', 'open', 'pull'], 'veil', 'garden', 'willowDone', ['moonSilk', 'goldThread', 'lanternSilk', 'waxSeal', 'waxSignet', 'incense', 'amberDrop', 'foldLantern', 'musicBox'], 'the willow');

// ---- Containers & open vessels ----

const chest: Giver = {
  id: 'chest', needs: [],
  holds: { amberDrop: '', incense: '', petal: '', songLeaf: '', glassDrop: '', dewJar: '', foldLantern: '', whorlShell: '', musicBox: '' },
  shows: { room: 'belfry', box: [128, 80, 24, 16], stand: { x: 136, y: 112, face: 'N' }, within: 'chest', pictures: pictures.inChest },
  rules: [when([state('chest', 0)], on('open', 'chest', { state: 'chest', to: 1 }, ...cue('Open: chest, first time')))],
};

const cabinet: Giver = {
  id: 'cabinet', needs: [],
  holds: { amberDrop: '', incense: '', petal: '', songLeaf: '', glassDrop: '', dewJar: '', foldLantern: '', whorlShell: '', musicBox: '' },
  shows: { room: 'scriptorium', box: [264, 56, 24, 16], stand: { x: 276, y: 112, face: 'N' }, within: 'cabinet', pictures: pictures.inCabinet },
  rules: [when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ...cue('Open: prism cabinet, first time')))],
};

const fountain: Giver = {
  id: 'fountain', needs: [],
  holds: words('Relics in the dry fountain', ['waxSignet', 'emberLamp', 'reedFlute', 'waxSeal', 'petal', 'glassDrop', 'amberDrop', 'dewJar', 'whorlShell']),
  rules: [
    when([flag('fountainDone', false)], on('use', 'fountain', ...cue('Search the fountain'), { take: '$gift' }, { set: 'fountainDone', to: true }, ...cue('Search the fountain', 2))),
    when([flag('fountainDone', false)], on('open', 'fountain', ...cue('Search the fountain'), { take: '$gift' }, { set: 'fountainDone', to: true }, ...cue('Search the fountain', 2))),
  ],
};

export const givers: Giver[] = [keeperByBell, keeperByPool, gardener, weaver, archivist, ringer, sundial, windHarp, willow, chest, cabinet, fountain];
