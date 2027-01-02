/** Who plays whom: everybody in the remastered games, as somebody to draw. */
import { partsOf } from '../../../cast/cast.ts';
import { type Head, heads } from '../../../cast/heads.ts';
import type { GaitName } from '../../../cast/gaits.ts';
import type { Actor } from '../../../format/types.ts';
import type { Look } from './figure.ts';
import type { Clip } from './bones.ts';

export interface Role {
  look: Look;
  /** Whose walk was traced for them. */
  walk: Clip;
  /** How they talk with their hands, from 0 to 1. */
  lively: number;
}

const head = (id: string) => heads.find((h) => h.id === id)!;
/** The three this was written for, from the catalog that was later made after them. */
const FIRST: Record<string, [look: Look, walk: Clip]> = {
  roxy: [{ head: head('cateye'), skin: 'pale', hair: 'feathered', wear: 'purplejacket' }, 'strut'],
  gus: [{ head: head('snacker'), skin: 'pale', hair: 'ballcap', wear: 'bowling' }, 'amble'],
  dee: [{ head: head('fixer'), skin: 'brown', hair: 'buns', wear: 'coveralls' }, 'hike'],
};
// Before anybody is cast, they stand in at the house too.
Object.assign(FIRST, { badge: FIRST.roxy, tape: FIRST.gus, dare: FIRST.dee, pal: FIRST.dee, palIn: [{ ...FIRST.dee[0], above: 36 }, FIRST.dee[1]] });
const adult = (h: Partial<Head>): Head => ({ id: 'grownup', label: '', shape: 'round', eyes: 'dots', nose: 'button', mouth: 'flat', ...h });
const crumb: Look = { head: adult({ shape: 'pear', brows: 'worried', nose: 'wide', mouth: 'frown' }), skin: 'peach', hair: 'bald', wear: 'manager', extra: 'whiskers', grown: true };
const bandages = (how: 'grimy' | 'clean'): Look => ({ head: adult({}), skin: 'pale', hair: 'bald', wear: 'manager', bandages: how });
export const GROWN: Record<string, Role> = {
  mummy: { look: bandages('grimy'), walk: 'shamble', lively: 0.7 },
  filmMummy: { look: bandages('clean'), walk: 'shamble', lively: 0.7 },
  crumb: { look: { ...crumb, above: 28 }, walk: 'storm', lively: 1 },
  crumbOut: { look: crumb, walk: 'storm', lively: 1 },
  pell: { look: { head: adult({ brows: 'thin', mouth: 'lips' }), skin: 'pale', hair: 'set', wear: 'cardigan', extra: 'spectacles', above: 23, grown: true }, walk: 'plain', lively: 0.5 },
  clerk: { look: { head: adult({ shape: 'long', eyes: 'sleepy', nose: 'long' }), skin: 'tan', hair: 'paperhat', wear: 'counter', above: 27, grown: true }, walk: 'slouch', lively: 0.15 },
};

/** Dredge Hill's own. The uncle hasn't been out from behind that desk since the spring. */
const aunt: Look = { head: adult({ shape: 'heart', brows: 'thin', mouth: 'lips' }), skin: 'peach', hair: 'knot', wear: 'apron', grown: true };
Object.assign(GROWN, {
  aunt: { look: aunt, walk: 'plain', lively: 0.6 },
  uncle: { look: { head: adult({ eyes: 'sleepy', brows: 'thick', nose: 'wide' }), skin: 'pale', hair: 'beard', wear: 'jumper', extra: 'both', above: 31, grown: true }, walk: 'plain', lively: 0.35 },
  wick: { look: { head: adult({ shape: 'long', brows: 'worried', nose: 'long', mouth: 'grin' }), skin: 'tan', hair: 'shock', wear: 'bells', grown: true }, walk: 'bounce', lively: 1 },
} satisfies Record<string, Role>);

/** The neighbors, in Slack Harbor. Nothing is the matter. */
Object.assign(GROWN, {
  captain: { look: { head: adult({ brows: 'thick', nose: 'wide' }), skin: 'brown', hair: 'skipper', wear: 'peacoat', above: 31, grown: true }, walk: 'plain', lively: 0.4 },
  pym: { look: { head: adult({ shape: 'long', brows: 'worried', nose: 'long' }), skin: 'pale', hair: 'pomade', wear: 'harborsuit', extra: 'spectacles', grown: true }, walk: 'plain', lively: 0.5 },
  dot: { look: { head: adult({ brows: 'thin', mouth: 'lips' }), skin: 'pale', hair: 'cook', wear: 'galley', above: 28, grown: true }, walk: 'plain', lively: 0.6 },
  tidewell: { look: { head: adult({ shape: 'pear', brows: 'thick', nose: 'wide', mouth: 'grin' }), skin: 'tan', hair: 'visor', wear: 'blazer', extra: 'both', above: 28, grown: true }, walk: 'bounce', lively: 1 },
  wren: { look: { head: adult({ shape: 'heart', extra: 'freckles' }), skin: 'tan', hair: 'storm', wear: 'keeper' }, walk: 'amble', lively: 0.8 },
} satisfies Record<string, Role>);
// Before anybody is cast for the night, somebody has to hold the flashlight.
Object.assign(FIRST, { doubt: FIRST.roxy, shell: FIRST.gus, deal: FIRST.dee });

/** The abbey, where it has been the same evening for some time. They are all very glad somebody came. */
Object.assign(GROWN, {
  keeper: { look: { head: adult({ shape: 'long', brows: 'thick', nose: 'long' }), skin: 'tan', hair: 'prophet', wear: 'hourrobe', grown: true }, walk: 'plain', lively: 0.3 },
  gardener: { look: { head: adult({ mouth: 'grin' }), skin: 'brown', hair: 'haystack', wear: 'dewcloak', grown: true }, walk: 'plain', lively: 0.3 },
  weaver: { look: { head: adult({ shape: 'heart', eyes: 'sleepy', brows: 'thin', mouth: 'lips' }), skin: 'pale', hair: 'shuttle', wear: 'loomshawl', grown: true }, walk: 'plain', lively: 0.3 },
  archivist: { look: { head: adult({ brows: 'worried', nose: 'wide' }), skin: 'deep', hair: 'pushback', wear: 'chartrobe', extra: 'spectacles', grown: true }, walk: 'plain', lively: 0.4 },
  ringer: { look: { head: adult({ shape: 'pear', brows: 'thick', nose: 'wide', mouth: 'grin' }), skin: 'tan', hair: 'woolly', wear: 'seacoat', grown: true }, walk: 'plain', lively: 0.7 },
} satisfies Record<string, Role>);
// Before anybody is cast for the evening, somebody has to hold the lantern.
Object.assign(FIRST, { prism: FIRST.roxy, chord: FIRST.gus, veil: FIRST.dee });

/** Ways of walking that other scenarios' outfits have, for a kid who got lost. */
const WALK: Partial<Record<GaitName, Clip>> = { roll: 'swagger', wade: 'march', scuttle: 'rattle', glide: 'plain', toll: 'bowl', tread: 'plain', scurry: 'jog' };

const kids = new WeakMap<object, Role>();
/** Null for somebody nobody has drawn, such as a character from a changed game. */
export function roleOf(actor: Actor): Role | null {
  const parts = partsOf(actor.costume);
  if (!parts) {
    const first = FIRST[actor.id];
    if (first) return { look: first[0], walk: first[1], lively: 1 };
    return GROWN[actor.id] ?? null;
  }
  let role = kids.get(actor.costume);
  if (!role) {
    const { gait } = parts.outfit;
    role = { look: { head: parts.head, skin: parts.skin, hair: parts.hair.id, wear: parts.outfit.id, ...(parts.rows ? { above: parts.rows } : {}) }, walk: WALK[gait] ?? (gait as Clip), lively: 1 };
    kids.set(actor.costume, role);
  }
  return role;
}
