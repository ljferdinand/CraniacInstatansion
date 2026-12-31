/** Other ways to win, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { winning } from '../../wins.ts';
import { LIST, lineUp, waving } from '../rules.ts';
import { KIDS, any, flag, offer, on, open, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

/** Everything on the list but one thing, and nobody called in yet. */
const listed = (but?: string) => [...LIST.filter((f) => f !== but).map((f) => flag(f)), flag('gathered', false)];
const allIn: Step[] = [...lineUp, { cut: 'mess', x: 224 }, { tune: 'daybreak' }, { wait: 60 }];
const allOut: Step[] = [...waving, { cut: 'outside', x: 432 }, { tune: 'daybreak' }, { wait: 60 }];

export const extras: Extra[] = [
  {
    // It has learned everything about them, but nobody ever taught it the words.
    id: 'singAlong', kind: 'alternate', name: nameOf('singAlong'), sign: { verb: 'read', a: 'tapeShelf' }, bonus: 'tune', instead: 'pick',
    rules: [
      on('read', 'tapeShelf', ...cue('Read: shelf of tapes')),
      ...offer('$bonus', 'callBox', { lose: '$bonus' }, { hush: true }, ...win('Sing-Along', 'singAlong', allIn)).map((r) => when([...listed('lockerOpen'), flag('lockerOpen', false)], r)),
      ...offer('$bonus', 'callBox', ...cue('Use / Give: the tune with call box, too early')),
    ],
  },
  {
    // Everybody else is freezing.
    id: 'beachDay', kind: 'alternate', name: nameOf('beachDay'), sign: { verb: 'read', a: 'worldMap' }, bonus: 'summer', instead: 'aerial',
    rules: [
      on('read', 'worldMap', ...cue('Read: map of the world')),
      ...['pole', 'poleTop'].flatMap((id) => [
        ...offer('$bonus', id, { lose: '$bonus' }, { hush: true }, ...win('Beach Day', 'beachDay', allOut)).map((r) => when([...listed('radioWorks'), flag('radioWorks', false)], r)),
        ...offer('$bonus', id, ...cue('Use / Give: the summer with South Pole, too early')),
      ]),
    ],
  },
  {
    // Nobody can keep a secret at a really good dinner.
    id: 'cleanPlates', kind: 'lucky', name: nameOf('cleanPlates'), sign: { verb: 'read', a: 'cupboard' }, withGivers: ['cookie', 'sparks'],
    rules: [
      on('read', 'cupboard', ...cue('Read: cupboard')),
      ...any('push pull', 'stove', { hush: true }, ...win('Clean Plates', 'cleanPlates', allIn)).map((r) => when([flag('hatchOpen'), flag('cookiePaid'), flag('sparksPaid'), flag('gathered', false)], r)),
      ...any('push pull', 'stove', ...cue('Push / Pull: stove, too early')),
    ],
  },
  {
    // It isn't due until September.
    id: 'earlySunrise', kind: 'wild', name: nameOf('earlySunrise'), sign: { verb: 'read', a: 'messWindow' },
    rules: [
      on('read', 'messWindow', ...cue('Read: window')),
      when([flag('hatchOpen'), flag('tunnelOpen'), flag('gathered', false)], on('pull', 'messWindow', { hush: true }, { state: 'messWindow', to: 1 }, ...win('Early Sunrise', 'earlySunrise', allIn))),
      on('pull', 'messWindow', ...cue('Pull: window, too early')),
    ],
  },
  {
    id: 'snowballs', kind: 'wild', sign: { verb: 'read', a: 'snowcat' },
    rules: [
      on('read', 'snowcat', ...cue('Read: snow tractor')),
      on('push', 'snowcat', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Push: snow tractor, with snow on it')),
    ],
  },
];
