/**
 * Ways for a night to take a kid. The others play on, and can still win: whatever only that kid knew how to do, a friend remembers
 * (see `lostRoxy` and the like in givers.ts). With one kid left nobody can run the projector for whoever is in the film, so that's a ruined night.
 *
 * Every one is somewhere a kid goes on purpose, after thinking twice, with a warning to read beforehand. The worst of it is out of sight.
 */
import type { KidLoss } from '../../../generator/catalog.ts';
import { taking } from '../../trouble.ts';
import { KIDS, on, open } from '../script.ts';
import { resume } from '../rules.ts';

const { cue, word } = open('trouble');

const loss = taking(KIDS, resume, { cue, word });

export const losses: KidLoss[] = [
  loss({ id: 'longSlide', name: word('Names of the ways to lose a kid', 'longSlide'), withoutGiver: 'slide' }, ['use', 'slide'],
    on('read', 'slide', ...cue('Down the slide')),
    ['playground', 320],
    cue('Down the slide', 2),
    () => ({
      before: cue('Down the slide', 3),
      after: [
        ...cue('Down the slide', 4),
        { wait: 90 },
        ...cue('Down the slide', 5),
        { wait: 60 },
        ...cue('Down the slide', 6),
        { wait: 90 },
        ...cue('Down the slide', 7),
      ],
    })),
  loss({ id: 'sayWhen', name: word('Names of the ways to lose a kid', 'sayWhen') }, ['use', 'swings'],
    on('read', 'swings', ...cue('Somebody to push')),
    ['playground', 160],
    cue('Somebody to push', 2),
    () => ({
      before: cue('Somebody to push', 3),
      after: [
        ...cue('Somebody to push', 4),
        { wait: 90 },
        ...cue('Somebody to push', 5),
        { wait: 60 },
        ...cue('Somebody to push', 6),
      ],
    })),
  loss({ id: 'otherSide', name: word('Names of the ways to lose a kid', 'otherSide') }, ['open', 'otherStall'],
    on('read', 'otherStall', ...cue('The other stall')),
    ['restroom', 160],
    cue('The other stall', 2),
    () => ({
      before: cue('The other stall', 3),
      after: [
        ...cue('The other stall', 4),
        { wait: 60 },
        ...cue('The other stall', 5),
        { wait: 120 },
        ...cue('The other stall', 6),
        { wait: 60 },
        ...cue('The other stall', 7),
      ],
    })),
  loss({ id: 'yourCall', name: word('Names of the ways to lose a kid', 'yourCall') }, ['pickup', 'phone'],
    on('whatis', 'phone', ...cue('A call for you')),
    ['gate', 160],
    cue('A call for you', 2),
    (k) => ({
      before: [
        ...cue('A call for you', 3, { blanks: { them: k } }),
        { wait: 60 },
        ...cue('A call for you', 4),
      ],
      after: [
        ...cue('A call for you', 5),
        { wait: 90 },
        ...cue('A call for you', 6),
      ],
    })),
];
