import type { FrameSet } from '../../format/types.ts';
import { dress } from '../../cast/cast.ts';
import type { SkinTone } from '../../cast/colors.ts';
import type { Outfit } from '../../cast/outfits.ts';
import { body, finish, rows, sitter, talking, type Materials } from '../figure.ts';

/** Heads, in the letters `finish` understands. Also: h hair or hat, a black hair, c cap brim, d loose strands. */
const roxyFront = `
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.hhhhhhhhhh.
.hhhsshhshh.
hhhsssssshhh
hhssssssssh.
hhkkkkkkkkhh
hhkskkkskkhh
hhkkkskkkkhh
hhssssssssh.
hhsssnnssshh
hhsssssssshh
hhssmmmmsshh
.hhsssssshh.
.h..ssss..h.
....ssss....`;
const roxySide = `
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.hhhhhhhhhh.
.hhhhhhsssh.
hhhhhhsssss.
hhhhhsssss..
hhhhkkkkkkk.
hhhhhsskskk.
hhhhhsskkkk.
hhhhhssssss.
hhhhhsssssss
hhhhhssssss.
hhhhhsssmmm.
.hhhhsssss..
.hhhsssss...
....ssss....`;
const roxyBack = `
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.hhhhhhhhhh.
.hhhhhhhhhh.
hhhhhhhhhhhh
hhhhhdhhhhhh
hhhhhdhhhhhh
hhhhhhhdhhhh
hhdhhhhdhhhh
hhdhhhhhhhhh
hhhhhhhhhdhh
hhhhdhhhhdhh
hhhhdhhhhhhh
.hhhhhhhhhh.
.hhhhhhhhhh.
....ssss....`;
const gusFront = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
.hhhhhhhhhh.
.cccccccccc.
..ssssssss..
.ssssssssss.
sssessssess.
sssessssess.
.ssssssssss.
.ssssnnssss.
.ssssssssss.
.sssmmmmsss.
.ssssssssss.
..ssssssss..
....ssss....`;
const gusSide = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
..hhhhhhhhh.
..hhcccccccc
..aasssssss.
.aaassssss..
.aassssses..
.assssssess.
..ssssssssss
..sssssssss.
..ssssssss..
..sssssmmm..
..ssssssss..
...ssssss...
....ssss....`;
const gusBack = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
.hhhhhhhhhh.
.aahhhhhhaa.
..aaaaaaaa..
.aaaaaaaaaa.
saaaaaaaaaas
saaaaaaaaaas
.aaaaaaaaaa.
.saaaaaaaas.
.ssssssssss.
.ssssssssss.
.ssssssssss.
..ssssssss..
....ssss....`;
const deeFront = `
............
.aa......aa.
aaaa.aa.aaaa
aaaaaaaaaaaa
aaaaaaaaaaaa
.ahhhhhhhha.
.ahhhhhhhha.
.assssssssa.
.ssssssssss.
.sskksskkss.
.sskksskkss.
.ssssssssss.
.sssssnssss.
.sssmmmmsss.
.ssssssssss.
..ssssssss..
....ssss....`;
const deeSide = `
............
..aaaa......
.aaaaaaaa...
.aaaaaaaaaa.
.aaaaaaaaaa.
..ahhhhhhhh.
..ahhhhhhhh.
..aaassssss.
..aaasssss..
..assssese..
..assssese..
..ssssssssss
..ssssssssss
..ssssssmmm.
..ssssssss..
...ssssss...
....ssss....`;
const deeBack = `
............
.aa......aa.
aaaa.aa.aaaa
aaaaaaaaaaaa
aaaaaaaaaaaa
.ahhhhhhhha.
.ahhhhhhhha.
.aaaaaaaaaa.
.aaaaaaaaaa.
.aaaaaaaaaa.
.aaaaaaaaaa.
.saaaaaaaas.
.ssaaaaaass.
.ssssssssss.
.ssssssssss.
..ssssssss..
....ssss....`;
/** Three hairs, combed with purpose. */
const crumbHead = `
............
............
...ssssss...
..ssssssss..
.ssssssssss.
hssssssssssh
hshhsssshhsh
hssshsshsssh
hswesssswesh
hswesssswesh
.ssssnnssss.
.sshhhhhhss.
.shhhhhhhhs.
.shhmmmmhhs.
.ssssssssss.
..ssssssss..
...rrkkrr...`;
const crumbSide = `
............
............
...ssssss...
..ssssssss..
.ssssssssss.
.hsssssssss.
.hhsssssshhh
.hhssssssss.
.hhssssssse.
.hhssssssse.
.sssssssssss
.ssssshhhhhs
.sssshhhhhh.
.sssshhmmmm.
.ssssssssss.
..ssssssss..
...rrrrkk...`;
const crumbBack = `
............
............
...ssssss...
..ssssssss..
.ssssssssss.
hssssssssssh
hhsssssssshh
hhhsssssshhh
hhhhhhhhhhhh
hhhhhhhhhhhh
.hhhhhhhhhh.
.ssssssssss.
.ssssssssss.
.ssssssssss.
.ssssssssss.
..ssssssss..
...rrrrrr...`;
const pellHead = `
...hhhhhh...
.hhhhhhhhhh.
hhhhhhhhhhhh
hhhhhhhhhhhh
hhhhhhhhhhhh
hhhsssssshhh
hhsssssssshh
.kkkkkkkkkk.
.kkkksskkkk.
.skkksskkks.
.ssssssssss.
.sssssnssss.
..ssssssss..
..sssmmsss..
..ssssssss..
...ssssss...
....ssss....`;
const mummyHead = `
...hhhhhh...
..hhhhhhhh..
.hhsssshhhh.
.hhhhhhssss.
.hssshhhhhh.
.hhhhhhhhhh.
.kkkkkkkkkk.
.kkhkkkkhkk.
.kkkkkkkkkk.
.sshhhhhhss.
.hhhhsssshh.
.hhhhhhhhhh.
.hsssshhhhh.
.hhhmmmmhhh.
.hhhhhhhsss.
..hhhhhhhh..
...hssshh...`;
const mummySide = `
...hhhhhh...
..hhhhhhhh..
.hhsssshhhh.
.hhhhhhssss.
.hssshhhhhh.
.hhhhhhhhhh.
.hhhhkkkkkk.
.hsshkkkkek.
.hhhhkkkkkk.
.hhhssshhhhh
.hssshhhhhhh
.hhhhhhssss.
.hhsssshhhh.
.hhhhhhhmmm.
..hhhhhssh..
...hhhhhh...
....ssss....`;
const mummyBack = `
...hhhhhh...
..hhhhhhhh..
.hhsssshhhh.
.hhhhhhssss.
.hssshhhhhh.
.hhhhhhhhhh.
.hsssshhhhh.
.hhhhhhsssh.
.hhhhhhhhhh.
.hhhssshhhh.
.hssshhhhhh.
.hhhhhhssss.
.hhsssshhhh.
.hhhhhhhhhh.
..hhhhhssh..
...hhhhhh...
....ssss....`;
const clerkHead = `
............
.....hh.....
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
..aaaaaaaa..
.aassssssaa.
.sskksskkss.
.sswesswess.
.sswesswess.
.ssnnssnnss.
.sssssnssss.
..ssssssss..
..ssmmmmss..
..ssssssss..
...ssssss...
....ssss....`;

const PINK_SKIN: Materials = { s: [10, 28, 28] };
const BLACK_HAIR: Materials = { a: [0, 27, 11] };

/** The three this game was written for, before anybody else could turn up. They walk on the same legs as the cast. */
const kid = (front: string, side: string, back: string, materials: Materials, skin: SkinTone, clothes: Pick<Outfit, 'inks' | 'gait'>) => {
  const heads = { front: rows(front), side: rows(side), back: rows(back) };
  return dress((view, open) => finish(open ? talking(heads[view]) : heads[view], materials), {
    id: 'original', label: '', garment: '', ...clothes, cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'leg' ? 'b' : 'a'),
  }, skin);
};
export const roxy = kid(roxyFront, roxySide, roxyBack, { ...PINK_SKIN, h: [9, 8, 21], d: [9, 9, 9] }, 'pale',
  { gait: 'strut', inks: { a: 'purple', b: 'lilac', c: 'black' } });
export const gus = kid(gusFront, gusSide, gusBack, { ...PINK_SKIN, ...BLACK_HAIR, h: 2, c: [17, 19, 2] }, 'pale',
  { gait: 'amble', inks: { a: 'yellow', b: 'green', c: 'black' } });
export const dee = kid(deeFront, deeSide, deeBack, { ...BLACK_HAIR, s: [8, 20, 20], h: 2 }, 'brown',
  { gait: 'hike', inks: { a: 'cyan', b: 'slate', c: 'black' } });

/** Bandages: s is the shadow between them. */
const wrapped = body().map((r, y) => [...r].map((c, x) => (c === '.' ? '.' : (y * 3 + x) % 9 < 2 ? 's' : 'h')).join(''));
/** One has come loose on one side. */
const loose = wrapped.map((r, y) => (y > 8 && y < 26 ? r.slice(0, 11) + (y % 3 ? 'h' : 's') : r));
const GRIMY: Materials = { s: [12, 12, 12], h: [15, 15, 31] };
const shambling = dress((view, open) => {
  const head = rows(view === 'side' ? mummySide : view === 'back' ? mummyBack : mummyHead);
  return finish(open ? talking(head) : head, GRIMY);
}, {
  id: 'bandages', label: '', garment: '', gait: 'shamble', inks: { a: 'gray' },
  cloth: (a) => ((a.y * 3 + (a.x >> 1)) % 9 < 2 ? 'A' : 'a'),
}, [15, 12]);
const still = sitter(rows(mummyHead), loose, GRIMY);
export const mummy = { ...shambling, S: { ...still.S, walk: shambling.S.walk } };
/** Back in the film: neatly wound, and lit like a star. */
export const filmMummy = sitter(rows(mummyHead), wrapped, { s: [12, 12, 12], h: [31, 1, 1] });

/** Somebody who only exists from the counter up, or the car door, has fewer rows. */
const front = (height: number, shirt: (y: number, c: string) => string = (_, c) => c) =>
  body().slice(0, height).map((r, y) => [...r].map((c) => shirt(y, c)).join(''));
/** An apron over a uniform. */
export const clerk = sitter(rows(clerkHead), front(18, (y, c) => (c === 'S' && y > 1 && y < 14 ? 'w' : c)), { ...PINK_SKIN, ...BLACK_HAIR, h: 1, S: 3 });
export const pell = sitter(rows(pellHead), front(6), { ...PINK_SKIN, h: [12, 15, 31], S: 4 });
/** The manager gets legs, because he has to come and shout at people. */
const crumbFrom = (height: number) => sitter(rows(crumbHead), front(height), { ...PINK_SKIN, h: [12, 15, 31], r: 32, S: [15, 31, 1], p: 6 });
const CRUMB: Materials = { ...PINK_SKIN, h: [12, 15, 31], r: 32 };
/** The same shirt, tie and trousers on legs that can storm over. */
const storming = dress((view, open) => {
  const head = rows(view === 'side' ? crumbSide : view === 'back' ? crumbBack : crumbHead);
  return finish(open ? talking(head) : head, CRUMB);
}, {
  id: 'manager', label: '', garment: '', gait: 'storm', inks: { a: 'chalk', b: 'blue', c: 'black' },
  cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'leg' ? 'b' : 'a'),
}, 'pale');
const standing = crumbFrom(35);
export const crumb = { seated: crumbFrom(18), full: { ...storming, S: { ...standing.S, walk: storming.S.walk } } };

/** All anybody has ever seen of the man in the stall. */
const shoes = (tap: boolean) => finish(`
...pppp.pppp
...pppp.pppp
...cccc.cccc
...hhhh.hhhh
${tap ? 'hhhhhhhhhhh.' : '.hhhhhh.hhhh'}
${tap ? '............' : '.hhhhhh.hhhh'}`.trim().split('\n').map((r) => r.padStart(12, '.')), { p: 6, c: 15, h: 8 });
export const stallShoes: { S: FrameSet } = { S: { stand: shoes(false), walk: [shoes(false)], talk: shoes(true) } };
