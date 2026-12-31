/** The night this was first written as, before there was a generator. It has no dead ends and only one ending. */
import { type Cast, fill } from '../../cast/cast.ts';
import type { Game } from '../../format/types.ts';
import type { Plan } from '../../generator/catalog.ts';
import { assemble } from '../../generator/generate.ts';
import { scenario } from './catalog/index.ts';
import { dee, gus, roxy } from './sprites.ts';

export const handmade: Plan = {
  spared: [],
  meets: {
    reel: 'reel', light: 'glowJar', power: 'fuse', wrap: 'paper', pay: 'quarter',
    'glowJar.jar': 'jar', 'clerk.food': 'pickles', 'stallMan.restroom': 'token', 'pell.cone': 'cup',
  },
  has: {
    reel: 'boothByHorn', jar: 'clerk', pickles: 'trunk', fuse: 'hood', paper: 'stallMan', token: 'pell', cup: 'cups', quarter: 'coinReturn',
  },
  ruins: [],
  losses: [],
  endings: [],
  extras: [],
  voice: 'handmade',
};
/** Nobody is cast yet. */
export const night: Game = assemble(scenario, handmade);

/** The three kids it was first written for. A new game rolls a different three. */
export const originals: Cast = {
  roxy: { name: 'Roxy', costume: roxy, wearing: 'a purple jacket', garment: 'jacket', remark: 'The shades stay on. Do not ask.' },
  gus: { name: 'Gus', costume: gus, wearing: 'a yellow shirt', garment: 'shirt', remark: 'I have never seen under the hat.' },
  dee: { name: 'Dee', costume: dee, wearing: 'a blue sweatshirt', garment: 'sweatshirt', remark: 'The buns are structural.' },
};
export const drivein: Game = fill(night, originals);
