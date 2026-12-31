/**
 * Ways for Slack Harbor to keep a kid. The others play on, and can still win: whatever only that kid knew how to do, a friend remembers
 * (see `lostDoubt` and the like in givers.ts). The bell rope takes two, so with one kid left the night is ruined.
 *
 * Every one is somewhere a kid goes on purpose, after thinking twice, with a warning to read beforehand. The worst of it is out of sight.
 */
import type { KidLoss } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { taking } from '../../trouble.ts';
import { resume } from '../rules.ts';
import { KIDS, on, open } from '../script.ts';

const { cue, word } = open('trouble');

const loss = taking(KIDS, resume, { cue, word });

/** All of them go the same way: a sign to read, second thoughts, going anyway, and then four things that nobody is there to explain. `waits` is how long before each of the last three. */
const taken = (id: string, scene: string, verb: string, thing: string, [room, x]: [string, number], waits: [number, number, number], ...sting: Step[]): KidLoss =>
  loss({ id, name: word('Names of the ways to lose a kid', id) }, [verb, thing],
    on('read', thing, ...cue(scene)),
    [room, x],
    cue(scene, 2),
    (k) => ({
      before: cue(scene, 3),
      after: [
        ...cue(scene, 4, { blanks: { them: k } }),
        ...waits.flatMap((wait, i) => [{ wait }, ...(i === 1 ? sting : []), ...cue(scene, i + 5, { blanks: { them: k } })]),
      ],
    }));

export const losses: KidLoss[] = [
  taken('fourPoses', 'The photo booth', 'use', 'photoBooth', ['arcade', 160], [60, 90, 60]),
  taken('ownFootsteps', 'The wet footprints', 'use', 'footprints', ['street', 280], [60, 90, 90]),
  taken('goodLikeness', 'The still pool', 'use', 'stillPool', ['harborFloor', 276], [90, 60, 90]),
  taken('castOff', 'The rowboat', 'use', 'rowboat', ['harborFloor', 480], [60, 90, 90]),
];
