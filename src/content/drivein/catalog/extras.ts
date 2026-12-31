/** Other ways to win, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { put } from '../../trouble.ts';
import { winning } from '../../wins.ts';
import { SCREEN_X, storms } from '../rules.ts';
import { KIDS, at, flag, on, open, pair, state, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

const wrapped = flag('wrapped');
/** The three of them in the lot, side by side, looking up at whatever happens. */
const gather = (x: number): Step[] => [{ cut: 'lot', x }, ...KIDS.map((k, i) => put(k, 'lot', x - 40 + 40 * i, 116 + 6 * (i % 2), 'N'))];

export const extras: Extra[] = [
  {
    // He's owed something. Nobody ever asked if he was hungry.
    id: 'heldOver', kind: 'alternate', name: nameOf('heldOver'), sign: { verb: 'read', a: 'menu' }, bonus: 'food', instead: 'pay',
    rules: [
      on('read', 'menu', ...cue('Read: menu, with a special')),
      ...[pair('use', '$bonus', 'screen'), pair('give', '$bonus', 'screen')].flatMap((r) => [
        when([state('screen', 2)], {
          ...r, do: [{ lose: '$bonus' }, ...gather(SCREEN_X), ...cue('Feeding the star'), { state: 'screen', to: 1 }, { wait: 60 }, { cut: 'tomb', x: 160 }, { wait: 60 }, ...cue('Feeding the star', 2),
            { cut: 'lot', x: SCREEN_X }, ...storms('lot', SCREEN_X + 184, SCREEN_X + 88, cue('Mr. Crumb counts the cars')), ...win('Held Over', 'heldOver')],
        }),
        { ...r, do: cue('Use / Give: the snack with movie screen, nobody in the movie') },
      ]),
    ],
  },
  {
    // A picture is only a light with something in the way.
    id: 'shadowPlay', kind: 'alternate', name: nameOf('shadowPlay'), sign: { verb: 'read', a: 'boothWindow' }, bonus: 'cone', instead: 'reel',
    rules: [
      on('read', 'boothWindow', ...cue('Read: window')),
      ...[pair('use', '$bonus', 'projector'), pair('give', '$bonus', 'projector')].flatMap((r) => [
        when([state('lamp', 1), state('fuseSocket', 1), state('reelOn', 0), wrapped], {
          ...r, do: [{ lose: '$bonus' }, ...cue('Making a picture by hand'), { state: 'beam', to: 1 }, ...gather(SCREEN_X), put('mummy', 'lot', SCREEN_X - 88, 112, 'E'), { state: 'screen', to: 1 }, { wait: 60 },
            ...win('Shadow Play', 'shadowPlay', [{ walk: 'mummy', to: { x: SCREEN_X - 40, y: 98 } }, { hide: 'mummy' }, { state: 'screen', to: 3 }, { wait: 60 }])],
        }),
        when([state('reelOn', 0)], { ...r, do: cue('Use / Give: the cone with projector, too early') }),
      ]),
    ],
  },
  {
    // Mrs. Pell is a judge, and court is wherever she parks.
    id: 'newManagement', kind: 'lucky', name: nameOf('newManagement'), sign: { verb: 'read', a: 'convertible' }, withGivers: ['boothByHorn', 'pell'],
    rules: [
      on('read', 'convertible', ...cue('Read: convertible')),
      when([at('crumbOut', 'lot'), state('deadSpeaker', 1)], on('heckle', 'crumbOut',
        ...gather(400), put('crumbOut', 'lot', 300, 112, 'N'), put('mummy', 'lot', 472, 112, 'W'), ...cue('Court is in session'), { wait: 60 },
        ...win('Under New Management', 'newManagement'))),
    ],
  },
  {
    // Everything here can be wound back, if somebody finds the right end of it.
    id: 'lastFriday', kind: 'wild', name: nameOf('lastFriday'), sign: { verb: 'read', a: 'ticketWindow' },
    rules: [
      on('read', 'ticketWindow', ...cue('Read: ticket window')),
      when([wrapped], on('rewind', 'marquee', ...cue('Winding back the marquee'), { wait: 60 }, ...gather(SCREEN_X), { hide: 'mummy' }, { state: 'screen', to: 0 }, { wait: 60 }, ...win('Last Friday', 'lastFriday'))),
      on('rewind', 'marquee', ...cue('Rewind: marquee, before he is wrapped')),
    ],
  },
  {
    // It has been waiting years for somebody to start something.
    id: 'hecklingCorn', kind: 'wild', sign: { verb: 'read', a: 'cabinet' },
    rules: [
      on('read', 'cabinet', ...cue('Read: supply cabinet')),
      on('heckle', 'popcorn', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Heckle: popcorn machine')),
    ],
  },
];
