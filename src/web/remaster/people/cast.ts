/** Who plays whom: everybody in the Drive-In, as somebody to paint. */
import { partsOf } from '../../../cast/cast.ts';
import { GAITS, type Gait } from '../../../cast/gaits.ts';
import { type Head, heads } from '../../../cast/heads.ts';
import type { Actor } from '../../../format/types.ts';
import type { Look } from './person.ts';

export interface Role {
  look: Look;
  gait: Gait;
  /** How they talk with their hands, from 0 to 1. */
  lively: number;
}

const head = (id: string) => heads.find((h) => h.id === id)!;
/** The three this was written for, from the catalog that was later made after them. */
const FIRST: Record<string, [look: Look, gait: keyof typeof GAITS]> = {
  roxy: [{ head: head('cateye'), skin: 'pale', hair: 'feathered', wear: 'purplejacket' }, 'strut'],
  gus: [{ head: head('snacker'), skin: 'pale', hair: 'ballcap', wear: 'bowling' }, 'amble'],
  dee: [{ head: head('fixer'), skin: 'brown', hair: 'buns', wear: 'coveralls' }, 'hike'],
};
const adult = (h: Partial<Head>): Head => ({ id: 'grownup', label: '', shape: 'round', eyes: 'dots', nose: 'button', mouth: 'flat', ...h });
const crumb: Look = { head: adult({ shape: 'pear', brows: 'worried', nose: 'wide', mouth: 'frown' }), skin: 'peach', hair: 'bald', wear: 'manager', extra: 'whiskers' };
const bandages = (how: 'grimy' | 'clean'): Look => ({ head: adult({}), skin: 'pale', hair: 'bald', wear: 'manager', bandages: how });
const GROWN: Record<string, Role> = {
  mummy: { look: bandages('grimy'), gait: GAITS.shamble, lively: 0.7 },
  filmMummy: { look: bandages('clean'), gait: GAITS.shamble, lively: 0.7 },
  crumb: { look: { ...crumb, above: 35 }, gait: GAITS.storm, lively: 1 },
  crumbOut: { look: crumb, gait: GAITS.storm, lively: 1 },
  pell: { look: { head: adult({ brows: 'thin', mouth: 'lips' }), skin: 'pale', hair: 'set', wear: 'cardigan', extra: 'spectacles', above: 23 }, gait: GAITS.glide, lively: 0.5 },
  clerk: { look: { head: adult({ shape: 'long', eyes: 'sleepy', nose: 'long' }), skin: 'tan', hair: 'paperhat', wear: 'counter', above: 35 }, gait: GAITS.slouch, lively: 0.15 },
};

const kids = new WeakMap<object, Role>();
/** Null for somebody nobody has painted, such as a character from a changed game. */
export function roleOf(actor: Actor): Role | null {
  const parts = partsOf(actor.costume);
  if (!parts) {
    const first = FIRST[actor.id];
    if (first && actor.kid) return { look: first[0], gait: GAITS[first[1]], lively: 1 };
    return GROWN[actor.id] ?? null;
  }
  let role = kids.get(actor.costume);
  if (!role) {
    role = { look: { head: parts.head, skin: parts.skin, hair: parts.hair.id, wear: parts.outfit.id }, gait: GAITS[parts.outfit.gait], lively: 1 };
    kids.set(actor.costume, role);
  }
  return role;
}
