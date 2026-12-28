/**
 * Ways for the house to keep a kid. The others play on, and can still win: whatever only that kid knew how to do, a friend remembers
 * (see `lostBadge` and the like in givers.ts). Down in the cellar it takes two, so with one kid left the night is ruined.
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
  loss({ id: 'downTheChute', name: word('Names of the ways to lose a kid', 'downTheChute') }, ['use', 'laundryChute'],
    on('read', 'laundryChute', ...cue('Down the laundry chute')),
    ['landing', 160],
    cue('Down the laundry chute', 2),
    () => ({
      before: cue('Down the laundry chute', 3),
      after: [
        ...cue('Down the laundry chute', 4),
        { wait: 90 },
        ...cue('Down the laundry chute', 5),
        { wait: 120 },
        ...cue('Down the laundry chute', 6),
        { wait: 60 },
        ...cue('Down the laundry chute', 7),
      ],
    })),
  loss({ id: 'oneMoreRoom', name: word('Names of the ways to lose a kid', 'oneMoreRoom') }, ['open', 'thirdDoor'],
    on('read', 'thirdDoor', ...cue('The third door')),
    ['landing', 372],
    cue('The third door', 2),
    () => ({
      before: cue('The third door', 3),
      after: [
        ...cue('The third door', 4),
        { wait: 60 },
        ...cue('The third door', 5),
        { wait: 90 },
        ...cue('The third door', 6),
        { wait: 60 },
        ...cue('The third door', 7),
      ],
    })),
  loss({ id: 'fullHouse', name: word('Names of the ways to lose a kid', 'fullHouse') }, ['open', 'dollhouse'],
    on('read', 'dollhouse', ...cue('The dollhouse')),
    ['attic', 184],
    cue('The dollhouse', 2),
    (k) => ({
      before: cue('The dollhouse', 3),
      after: [
        ...cue('The dollhouse', 4),
        { wait: 90 },
        ...cue('The dollhouse', 5),
        { wait: 60 },
        ...cue('The dollhouse', 6, { blanks: { them: k } }),
        { wait: 90 },
        ...cue('The dollhouse', 7),
      ],
    })),
  loss({ id: 'softSpot', name: word('Names of the ways to lose a kid', 'softSpot') }, ['use', 'armchair'],
    on('read', 'armchair', ...cue('The armchair')),
    ['dining', 160],
    cue('The armchair', 2),
    () => ({
      before: cue('The armchair', 3),
      after: [
        ...cue('The armchair', 4),
        { wait: 90 },
        ...cue('The armchair', 5),
        { wait: 60 },
        ...cue('The armchair', 6),
        { wait: 90 },
        ...cue('The armchair', 7),
      ],
    })),
];
