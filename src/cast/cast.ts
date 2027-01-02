/** Puts a kid together from a name, a head, a haircut and an outfit, and rolls a whole cast from a seed. */
import type { Actor, FrameSet, Game, Image } from '../format/types.ts';
import { step } from '../content/canvas.ts';
import { colorCode } from '../format/screen.ts';
import { type Pose, headShift, paintBody } from './body.ts';
import { COLORS, SHARED, LIPS, SKIN, skins, type ColorName, type Pair, type SkinTone } from './colors.ts';
import { GAITS, type Gait } from './gaits.ts';
import { hair, type Hair } from './hair.ts';
import { heads, paintHead, type Head } from './heads.ts';
import { names } from './names.ts';
import { outfits, type Outfit } from './outfits.ts';
import { uniforms, wardrobe } from './wardrobe.ts';
import { CLEAR, MARGIN, Painter, type View } from './painter.ts';

/** Everything about a kid that can change between runs. What they can do and how they talk stays with the role. */
export interface Member {
  name: string;
  costume: Actor['costume'];
  /** "a bowling shirt" */
  wearing: string;
  /** "It would ruin my ___." */
  garment: string;
  /** What a friend says about their hair. */
  remark: string;
  /** Which outfit that is, if it's one from the catalog. */
  outfit?: string;
  /** What they were put together from, for drawing them again when they're older. */
  parts?: Parts;
}
/** Who plays each kid in a game, by the kid's id. */
export type Cast = Record<string, Member>;

export interface Parts {
  name: string;
  head: Head;
  skin: SkinTone;
  hair: Hair;
  outfit: Outfit;
}

// ---- Drawing ----

/** Ink to color, lit from the left like everybody else in the game: a bright left edge and a shaded right one. */
function layer(rows: string[][], inks: Record<string, ColorName>, skin: SkinTone | Pair): string[][] {
  return rows.map((row) => row.map((ink, x) => {
    if (ink === CLEAR) return CLEAR;
    const letter = ink.toLowerCase();
    const [color, shadow] = letter === 's' ? (typeof skin === 'string' ? SKIN[skin] : skin) : letter === 'l' && typeof skin === 'string' ? [LIPS[skin], LIPS[skin]] : SHARED[letter] ?? COLORS[inks[letter]];
    if (letter !== ink) return colorCode(shadow);
    if (letter === 'k' || letter === 's' || letter === 'l') return colorCode(color);
    const open = (at: number) => (row[at] ?? CLEAR) === CLEAR;
    if (open(x + 1) || open(x + 2)) return colorCode(step(color, -1));
    return colorCode(open(x - 1) ? step(color, 1) : color);
  }));
}

/** One picture: hair that hangs behind, then the body, the head, and the rest of the hair. */
export function draw({ head, skin, hair: cut, outfit }: Omit<Parts, 'name'>, view: View, pose: Pose = 'stand', talking = false): Image {
  const loose = new Painter();
  if (view === 'front') cut.behind?.(loose);
  const body = new Painter();
  paintBody(body, outfit, view, pose);
  const face = new Painter();
  paintHead(face, head, view, talking);
  // Haircuts look at the face they sit on, to clear a parting or shade a shaved side.
  cut.paint(face, view);
  const shift = headShift(outfit, view, pose);
  const top = new Painter().stamp(face, () => shift);
  const behind = new Painter().stamp(loose, () => shift);
  const layers = [layer(top.rows, cut.inks, skin), layer(body.rows, outfit.inks, skin), layer(behind.rows, cut.inks, skin)];
  return flatten(layers);
}

/** Layers from front to back, as one picture. */
function flatten(layers: string[][][]): Image {
  const img = layers[0].map((row, y) => row.map((_, x) => layers.map((l) => l[y][x]).find((c) => c !== CLEAR) ?? CLEAR).join(''));
  // Only a picture that needs the margins keeps them, so standing kids are no wider to click on.
  const margin = CLEAR.repeat(MARGIN);
  return img.every((row) => row.startsWith(margin) && row.endsWith(margin)) ? img.map((row) => row.slice(MARGIN, -MARGIN)) : img;
}

type Drawn = (view: View, pose?: Pose, talking?: boolean) => Image;
/** Every picture of somebody walking around in an outfit. */
function frames(outfit: Outfit, picture: Drawn) {
  const set = (view: View): FrameSet => {
    const stand = picture(view);
    const beats = (GAITS[outfit.gait] as Gait).beats ?? 8;
    return {
      stand,
      walk: Array.from({ length: beats }, (_, i) => picture(view, i / beats)),
      talk: view === 'back' ? stand : picture(view, 'stand', true),
    };
  };
  return { S: set('front'), N: set('back'), E: set('side') };
}

/** What each costume was made from, for views that draw people their own way. */
type Made = Omit<Parts, 'name'> & { rows?: number };
const made = new WeakMap<object, Made>();
export const partsOf = (costume: object): Made | undefined => made.get(costume);
export const costume = (parts: Omit<Parts, 'name'>) => {
  const drawn = frames(parts.outfit, (...how) => draw(parts, ...how));
  made.set(drawn, parts);
  return drawn;
};

/** The shared body and its walk, under a head somebody drew by hand: a finished picture for each view, 24 across. */
export function dress(head: (view: View, talking: boolean) => Image, outfit: Outfit, skin: SkinTone | Pair) {
  return frames(outfit, (view, pose = 'stand', talking = false) => {
    const body = new Painter();
    paintBody(body, outfit, view, pose);
    const face = new Painter();
    head(view, talking).forEach((r, y) => [...r].forEach((code, x) => face.dot(x, y, code)));
    const shift = headShift(outfit, view, pose);
    return flatten([new Painter().stamp(face, () => shift).rows, layer(body.rows, outfit.inks, skin)]);
  });
}

export const member = (parts: Parts): Member => ({
  name: parts.name, costume: costume(parts), wearing: parts.outfit.label, garment: parts.outfit.garment, remark: parts.hair.remark, outfit: parts.outfit.id, parts,
});

/** Somebody many years on. The face and the haircut are the same, and the hair has gone gray. */
export function older({ costume: now, parts }: Member, uniform: string): Actor['costume'] {
  const outfit = uniforms.find((u) => u.id === uniform);
  if (!outfit) throw new Error(`There is no uniform called ${uniform}`);
  if (!parts) return now;
  return costume({ ...parts, outfit, hair: { ...parts.hair, inks: { ...parts.hair.inks, h: 'gray' } } });
}

// ---- Rolling ----

/** The same seed and purpose always give the same numbers from 0 up to 1. */
export function dice(seed: string, purpose: string): () => number {
  let a = 2166136261;
  for (const ch of `${purpose}/${seed}`) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deal<T>(seed: string, purpose: string, from: readonly T[], count: number): T[] {
  const roll = dice(seed, purpose);
  const left = [...from];
  return Array.from({ length: count }, () => left.splice(Math.floor(roll() * left.length), 1)[0]);
}

/** Different kids never share a name, head, skin, haircut or outfit. Each kind has its own dice, so adding a hat doesn't change the names. */
export function roll(seed: string, count: number, clothes: readonly Outfit[] = outfits): Parts[] {
  const [n, h, c, o] = [deal(seed, 'name', names, count), deal(seed, 'head', heads, count), deal(seed, 'hair', hair, count), deal(seed, 'outfit', clothes, count)];
  const s = deal(seed, 'skin', skins, count);
  return n.map((name, i) => ({ name, head: h[i], skin: s[i], hair: c[i], outfit: o[i] }));
}

/** No vowels, so a seed never spells anything. No 0 or 1 either: they look like letters. */
const SEED_LETTERS = '23456789BCDFGHJKLMNPQRSTVWXZ';
export const newSeed = (random: () => number = Math.random): string =>
  Array.from({ length: 5 }, () => SEED_LETTERS[Math.floor(random() * SEED_LETTERS.length)]).join('');
/** What somebody typed or pasted, tidied up, or null if it can't be a seed. */
export function readSeed(text: string | null | undefined): string | null {
  const seed = (text ?? '').trim().toUpperCase();
  return seed.length === 5 && [...seed].every((c) => SEED_LETTERS.includes(c)) ? seed : null;
}

// ---- Into a game ----

/**
 * Give a game its cast. Lines can mention any kid: `{gus}` is the name, and `{gus.wearing}`, `{gus.garment}`
 * and `{gus.remark}` are about the look.
 */
export function fill(game: Game, casting: Cast): Game {
  const themselves = game.actors.flatMap((a) => (a.asIs ? [[a.id, { ...a.asIs, name: a.name, costume: a.costume, outfit: a.id }]] : []));
  const cast: Cast = { ...casting, ...Object.fromEntries(themselves) };
  const words = (text: string) => text.replace(/\{(\w+)(?:\.(\w+))?\}/g, (_, id: string, key = 'name') => {
    const word = (cast[id] as unknown as Record<string, unknown> | undefined)?.[key];
    if (typeof word !== 'string') throw new Error(`No ${key} for ${id} in "${text}"`);
    return word;
  });
  const walk = (value: unknown): unknown =>
    typeof value === 'string' ? words(value)
      : Array.isArray(value) ? value.map(walk)
        : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)])) : value;
  const kids = new Set(game.actors.filter((a) => a.kid).map((a) => a.id));
  // Remarks about whoever is listening become one for each kid they fit.
  const pieces = game.pieces?.flatMap(({ wearing, ...p }) => (!wearing && !p.line.includes('{you') ? [p]
    : Object.keys(cast).filter((k) => kids.has(k) && k !== p.by && (!wearing || cast[k].outfit === wearing))
      .map((k) => ({ ...p, when: [...(p.when ?? []), { you: k, is: true }], line: p.line.replaceAll('{you', `{${k}`) }))));
  return {
    ...game,
    rules: walk(game.rules) as Game['rules'],
    ...(pieces ? { pieces: walk(pieces) as Game['pieces'] } : {}),
    ...(game.clocks ? { clocks: walk(game.clocks) as Game['clocks'] } : {}),
    start: walk(game.start) as Game['start'],
    ...(game.moments ? { moments: walk(game.moments) as Game['moments'] } : {}),
    actors: game.actors.map(({ castAs, asIs, ...a }) => {
      const part = cast[castAs?.role ?? a.id];
      if (part && castAs?.later) return { ...a, costume: older(part, castAs.later) };
      return part ? { ...a, name: part.name, costume: castAs?.rows ? cropped(part.costume, castAs.rows) : part.costume } : a;
    }),
  };
}

/** Only the top of somebody, facing front. */
function cropped(whole: Actor['costume'], rows: number): Actor['costume'] {
  const { S } = whole;
  const top = (img: Image) => img.slice(0, rows);
  const drawn = { S: { stand: top(S.stand), walk: [top(S.stand)], talk: top(S.talk) } };
  const parts = made.get(whole);
  if (parts) made.set(drawn, { ...parts, rows });
  return drawn;
}

/** A game with a cast rolled from a seed and dressed for the scenario: the kids first, then anybody else who is cast. */
export function recast(game: Game, seed: string): Game {
  const roles = [...new Set([...game.actors.filter((a) => a.kid && !a.asIs).map((a) => a.id), ...game.actors.flatMap((a) => (a.castAs ? [a.castAs.role] : []))])];
  const parts = roll(seed, roles.length, wardrobe(game.id));
  return fill(game, Object.fromEntries(roles.map((id, i) => [id, member(parts[i])])));
}
