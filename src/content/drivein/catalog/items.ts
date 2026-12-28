/** Everything a kid can end up carrying. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import { flag, has, on, pair, open, when } from '../script.ts';

const { cue, words, word } = open('things');
const nameOf = (id: string) => word('Names of things to carry', id, INV_NAME_MAX);

/** Most things start out lying around, or are handed over once. Either way a kid who has one can't take it again. */
const mine = (id: string) => when([has(id)], on('pickup', id, ...cue('Pick up: something already carried')));

const foods: Item[] = [
  {
    id: 'pickles', name: nameOf('pickles'), serves: ['food'],
    words: words('Jar of pickles', ['a', 'kind', 'shout', 'cry', 'sound', 'smell']),
    rules: [
      mine('pickles'),
      on('pickup', 'pickles', { take: 'pickles' }, ...cue('Pick up: jar of pickles')),
      on('whatis', 'pickles', ...cue('What is: jar of pickles')),
      on('open', 'pickles', ...cue('Open: jar of pickles')),
      on('read', 'pickles', ...cue('Read: jar of pickles')),
      pair('rewind', 'mummy', 'pickles', ...cue('Rewind: mummy with jar of pickles')),
    ],
  },
  {
    id: 'sardines', name: nameOf('sardines'), serves: ['food'],
    words: words('Tin of sardines', ['a', 'kind', 'shout', 'cry', 'sound', 'smell']),
    rules: [
      mine('sardines'),
      on('pickup', 'sardines', { take: 'sardines' }, ...cue('Pick up: tin of sardines')),
      on('whatis', 'sardines', ...cue('What is: tin of sardines')),
      on('open', 'sardines', ...cue('Open: tin of sardines')),
      on('read', 'sardines', ...cue('Read: tin of sardines')),
    ],
  },
  {
    id: 'marshmallows', name: nameOf('marshmallows'), serves: ['food'],
    words: words('Marshmallows', ['a', 'kind', 'shout', 'cry', 'sound', 'smell']),
    rules: [
      mine('marshmallows'),
      on('pickup', 'marshmallows', { take: 'marshmallows' }, ...cue('Pick up: marshmallows')),
      on('whatis', 'marshmallows', ...cue('What is: marshmallows')),
      on('open', 'marshmallows', ...cue('Open: marshmallows')),
      on('read', 'marshmallows', ...cue('Read: marshmallows')),
    ],
  },
  {
    id: 'licorice', name: nameOf('licorice'), serves: ['food'],
    words: words('Licorice rope', ['a', 'kind', 'shout', 'cry', 'sound', 'smell']),
    rules: [
      mine('licorice'),
      on('pickup', 'licorice', { take: 'licorice' }, ...cue('Pick up: licorice rope')),
      on('whatis', 'licorice', ...cue('What is: licorice rope')),
      on('open', 'licorice', ...cue('Open: licorice rope')),
      on('read', 'licorice', ...cue('Read: licorice rope')),
      pair('rewind', 'mummy', 'licorice', ...cue('Rewind: mummy with licorice rope')),
    ],
  },
];

const lights: Item[] = [
  {
    id: 'glowJar', name: nameOf('glowJar'), serves: ['light'], madeFrom: ['jar'],
    words: words('Jar of fireflies', ['a', 'fitRoxy', 'fitGus', 'fitDee', 'liveRoxy', 'liveGus', 'liveDee', 'on', 'thanks']),
    rules: [
      ...[when([has('$jar')], on('pickup', 'fireflies')), pair('use', '$jar', 'fireflies')].map((r) => ({
        ...r, do: [
          { lose: '$jar' }, { take: 'glowJar' }, { set: 'caught', to: true },
          ...cue('Jar of fireflies, wasted'),
        ],
      })),
      when([flag('caught')], on('pickup', 'fireflies', ...cue('Pick up: fireflies, once the fireflies are caught'))),
      on('pickup', 'fireflies', ...cue('Pick up: fireflies')),
      pair('use', '*', 'fireflies', ...cue('Use: anything with fireflies')),
      on('whatis', 'fireflies', ...cue('What is: fireflies')),
      on('whatis', 'glowJar', ...cue('What is: jar of fireflies')),
      on('open', 'glowJar', ...cue('Open: jar of fireflies')),
      on('turnoff', 'glowJar', ...cue('Turn off: jar of fireflies')),
    ],
  },
  {
    id: 'flashlight', name: nameOf('flashlight'), serves: ['light'],
    words: words('Flashlight', ['a', 'fitRoxy', 'fitGus', 'fitDee', 'liveRoxy', 'liveGus', 'liveDee', 'on', 'thanks']),
    rules: [
      on('whatis', 'flashlight', ...cue('What is: flashlight')),
      on('read', 'flashlight', ...cue('Read: flashlight')),
      on('turnon', 'flashlight', ...cue('Turn on: flashlight')),
      on('open', 'flashlight', ...cue('Open: flashlight')),
    ],
  },
  {
    id: 'headlight', name: nameOf('headlight'), serves: ['light'],
    words: words('Headlight', ['a', 'fitRoxy', 'fitGus', 'fitDee', 'liveRoxy', 'liveGus', 'liveDee', 'on', 'thanks']),
    rules: [
      when([has('headlight')], on('pickup', 'headlight', ...cue('Pick up: headlight, holding it'))),
      on('whatis', 'headlight', ...cue('What is: headlight')),
      on('read', 'headlight', ...cue('Read: headlight')),
      on('turnon', 'headlight', ...cue('Turn on: headlight')),
      on('open', 'headlight', ...cue('Open: headlight')),
    ],
  },
];

const wraps: Item[] = [
  {
    id: 'paper', name: nameOf('paper'), serves: ['wrap'],
    words: words('Toilet paper', ['a', 'graffiti', 'poster', 'wrapRoxy', 'wrapGus', 'wrapDee', 'ahh']),
    rules: [
      on('whatis', 'paper', ...cue('What is: toilet paper')),
      on('rewind', 'paper', ...cue('Rewind: toilet paper')),
      pair('use', 'paper', 'sink', ...cue('Use: toilet paper with sink')),
    ],
  },
  {
    id: 'tickets', name: nameOf('tickets'), serves: ['wrap'],
    words: words('Roll of tickets', ['a', 'graffiti', 'poster', 'wrapRoxy', 'wrapGus', 'wrapDee', 'ahh']),
    rules: [
      when([has('tickets')], on('pickup', 'tickets', ...cue('Pick up: roll of tickets, holding it'))),
      on('whatis', 'tickets', ...cue('What is: roll of tickets')),
      on('read', 'tickets', ...cue('Read: roll of tickets')),
      on('rewind', 'tickets', ...cue('Rewind: roll of tickets')),
      on('open', 'tickets', ...cue('Open: roll of tickets')),
    ],
  },
  {
    id: 'scarf', name: nameOf('scarf'), serves: ['wrap'],
    words: words('Endless scarf', ['a', 'graffiti', 'poster', 'wrapRoxy', 'wrapGus', 'wrapDee', 'ahh']),
    rules: [
      on('whatis', 'scarf', ...cue('What is: endless scarf')),
      on('rewind', 'scarf', ...cue('Rewind: endless scarf')),
      on('open', 'scarf', ...cue('Open: endless scarf')),
      pair('give', 'scarf', 'pell', ...cue('Give: endless scarf to Mrs. Pell')),
    ],
  },
];

const payments: Item[] = [
  {
    id: 'quarter', name: nameOf('quarter'), serves: ['pay'],
    words: words('Quarter', ['a', 'thing', 'want', 'until', 'opening', 'gripe', 'wrong', 'glyph', 'marquee', 'marqueeEgo', 'later', 'payRoxy', 'payGus', 'payDee', 'ahh', 'never', 'crumb', 'end']),
    rules: [
      on('whatis', 'quarter', ...cue('What is: quarter')),
      on('read', 'quarter', ...cue('Read: quarter')),
      pair('use', 'quarter', 'restroomDoor', ...cue('Use: quarter with restroom')),
      pair('unlock', 'restroomDoor', 'quarter', ...cue('Unlock: restroom with quarter')),
      pair('use', 'quarter', 'fuseSocket', ...cue('Use: quarter with fuse socket')),
      pair('bribe', 'crumb', 'quarter', ...cue('Bribe: Mr. Crumb with quarter')),
    ],
  },
  {
    id: 'popcornBox', name: nameOf('popcornBox'), serves: ['pay'],
    words: words('Box of popcorn', ['a', 'thing', 'want', 'until', 'opening', 'gripe', 'wrong', 'glyph', 'marquee', 'marqueeEgo', 'later', 'payRoxy', 'payGus', 'payDee', 'ahh', 'never', 'crumb', 'end']),
    rules: [
      on('whatis', 'popcornBox', ...cue('What is: box of popcorn')),
      on('open', 'popcornBox', ...cue('Open: box of popcorn')),
      on('read', 'popcornBox', ...cue('Read: box of popcorn')),
    ],
  },
  {
    id: 'pillow', name: nameOf('pillow'), serves: ['pay'],
    words: words('Good pillow', ['a', 'thing', 'want', 'until', 'opening', 'gripe', 'wrong', 'glyph', 'marquee', 'marqueeEgo', 'later', 'payRoxy', 'payGus', 'payDee', 'ahh', 'never', 'crumb', 'end']),
    rules: [
      on('whatis', 'pillow', ...cue('What is: good pillow')),
      on('read', 'pillow', ...cue('Read: good pillow')),
      on('open', 'pillow', ...cue('Open: good pillow')),
      on('use', 'pillow', ...cue('Use: good pillow')),
    ],
  },
];

const others: Item[] = [
  {
    id: 'reel', name: nameOf('reel'), serves: ['reel'], words: words('Reel three', ['a']),
    rules: [
      when([has('reel')], on('pickup', 'reel', ...cue('Pick up: reel three, holding it'))),
      on('whatis', 'reel', ...cue('What is: reel three')),
      on('read', 'reel', ...cue('Read: reel three')),
      on('open', 'reel', ...cue('Open: reel three')),
    ],
  },
  {
    id: 'fuse', name: nameOf('fuse'), serves: ['power'], words: words('Glass fuse', ['a']),
    rules: [
      on('whatis', 'fuse', ...cue('What is: glass fuse')),
      on('read', 'fuse', ...cue('Read: glass fuse')),
      pair('use', 'fuse', 'projector', ...cue('Use: glass fuse with projector')),
      pair('use', 'fuse', 'popcorn', ...cue('Use: glass fuse with popcorn machine')),
    ],
  },
  {
    id: 'token', name: nameOf('token'), serves: ['restroom'], words: words('Restroom token', ['a']),
    rules: [
      on('whatis', 'token', ...cue('What is: restroom token')),
      on('read', 'token', ...cue('Read: restroom token')),
    ],
  },
  {
    id: 'jar', name: nameOf('jar'), serves: ['jar'], words: words('Empty jar', ['a']),
    rules: [
      on('whatis', 'jar', ...cue('What is: empty jar')),
      on('open', 'jar', ...cue('Open: empty jar')),
      pair('give', 'jar', 'clerk', ...cue('Give: empty jar to snack clerk')),
      pair('use', 'jar', 'projector', ...cue('Use: empty jar with projector')),
    ],
  },
  {
    id: 'cup', name: nameOf('cup'), serves: ['cone'], words: words('Paper cone', ['a', 'fix']),
    rules: [
      on('whatis', 'cup', ...cue('What is: paper cone')),
    ],
  },
  {
    id: 'hat', name: nameOf('hat'), serves: ['cone'], words: words('Party hat', ['a', 'fix']),
    rules: [
      on('whatis', 'hat', ...cue('What is: party hat')),
      on('use', 'hat', ...cue('Use: party hat')),
      pair('give', 'hat', 'mummy', ...cue('Give: party hat to mummy')),
      on('pickup', 'cups', ...cue('Pick up: paper cones')),
      on('whatis', 'cups', ...cue('What is: paper cones')),
    ],
  },
];

export const items: Item[] = [...foods, ...lights, ...wraps, ...payments, ...others];
