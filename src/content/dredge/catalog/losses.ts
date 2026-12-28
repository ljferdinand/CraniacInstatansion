/**
 * Ways for the house to keep a kid. The others play on, and can still win: whatever only that kid knew how to do, a friend remembers
 * (see `lostBadge` and the like in givers.ts). Down in the cellar it takes two, so with one kid left the night is ruined.
 *
 * Every one is somewhere a kid goes on purpose, after thinking twice, with a warning to read beforehand. The worst of it is out of sight.
 */
import type { KidLoss } from '../../../generator/catalog.ts';
import { taking } from '../../trouble.ts';
import { KIDS, ego, narrator, on } from '../script.ts';
import { resume } from '../rules.ts';

const loss = taking(KIDS, resume);

export const losses: KidLoss[] = [
  loss({ id: 'downTheChute', name: 'Down the laundry chute' }, ['use', 'laundryChute'],
    on('read', 'laundryChute', narrator('"DIRT." And scratched underneath: "I have been falling since lunch."'), ego('...Which lunch?')),
    ['landing', 160],
    [ego("I could fit. ...I can't hear a bottom. I'm not going to fit.")],
    () => ({
      before: [ego('Feet first, arms crossed. That is how the handbook does it.', "I'll tape the echo. It'll be GREAT.", 'It is a SLIDE! It is an INDOOR SLIDE! WHEEEEE...')],
      after: [
        narrator('*fwump* *whoooooosh*'),
        { wait: 90 },
        narrator('Two floors and a cellar. That should take about three seconds.'),
        { wait: 120 },
        narrator('*...whoooooosh*'),
        { wait: 60 },
        narrator('Out in the yard, there is one more shirt on the washing line. Nobody has been out there to hang it.'),
      ],
    })),
  loss({ id: 'oneMoreRoom', name: 'The third door' }, ['open', 'thirdDoor'],
    on('read', 'thirdDoor', narrator('Scratches, low down: "it is only a door from this side."'), ego('What is it from the other side?')),
    ['landing', 372],
    [ego("There's a light on in there, and somebody is saying my name. In MY voice. I'm going to close this very gently.")],
    () => ({
      before: [ego('One quick look. I will be right back. I am always right back.', "That's my own voice in there. I have to hear what I'm saying.", 'I DARE me!')],
      after: [
        narrator('*click*'),
        { wait: 60 },
        narrator('It takes a moment to see what is wrong with the third door.'),
        { wait: 90 },
        narrator('It is painted on the wall. The paint is old. It has been there for years.'),
        { wait: 60 },
        narrator('There is a light painted in the keyhole, and somebody small in front of it.'),
      ],
    })),
  loss({ id: 'fullHouse', name: 'The dollhouse' }, ['open', 'dollhouse'],
    on('read', 'dollhouse', narrator('A sign in tiny letters, over a tiny door: "ROOM FOR ONE MORE."'), ego('One more what?')),
    ['attic', 184],
    [ego('Three little kids, standing in a little attic, looking at a little dollhouse. ...One of them just looked up. I am closing it.')],
    (k) => ({
      before: [ego('Somebody left the front open. I will just tuck it back...', 'There is a tiny tape playing in there. If I put my ear right up to it...', "I bet I can get my whole HEAD in there!")],
      after: [
        narrator('*tick* ...*tick* ...*tick*'),
        { wait: 90 },
        narrator('The dollhouse is shut. In the smallest window, a light goes on.'),
        { wait: 60 },
        narrator(`Somebody the size of a thumb is standing in it, in {${k}.wearing}, both hands on the glass.`),
        { wait: 90 },
        narrator('The light goes off.'),
      ],
    })),
  loss({ id: 'softSpot', name: 'The armchair' }, ['use', 'armchair'],
    on('read', 'armchair', narrator('A tag, under the cushion: "HOLDS ONE. KEEPS ONE."'), ego('Keeps?')),
    ['dining', 160],
    [ego('Oh, that is soft. That is very... It is getting deeper. UP. I am getting UP.')],
    () => ({
      before: [ego('Two minutes. I have been on my feet all night.', 'It sighs when you sit in it. Hear that? One more time...', "This is the best chair in the WORLD! It's giving me a HUG!")],
      after: [
        narrator('*pffffffff*'),
        { wait: 90 },
        narrator('It is a very comfortable chair. It looks fuller than it did.'),
        { wait: 60 },
        narrator('The cushion goes slowly up. And slowly down.'),
        { wait: 90 },
        narrator('*burp*'),
      ],
    })),
];
