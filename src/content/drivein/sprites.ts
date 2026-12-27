import type { FrameSet, Image } from '../../format/types.ts';

/** Heads are 12 by 17: k black, s skin, h hair or hat. The talking mouth is swapped in on row 13. */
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
hhssskkssshh
hhsssssssshh
hhsskkkksshh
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
hhhhhssskkk.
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
hhhhhkhhhhhh
hhhhhkhhhhhh
hhhhhhhkhhhh
hhkhhhhkhhhh
hhkhhhhhhhhh
hhhhhhhhhkhh
hhhhkhhhhkhh
hhhhkhhhhhhh
.hhhhhhhhhh.
.hhhhhhhhhh.
....ssss....`;
const gusFront = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
.hhhhhhhhhh.
.kkkkkkkkkk.
..ssssssss..
.ssssssssss.
sssksssskss.
sssksssskss.
.ssssssssss.
.sssskkssss.
.ssssssssss.
.ssskkkksss.
.ssssssssss.
..ssssssss..
....ssss....`;
const gusSide = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
..hhhhhhhhh.
..hhkkkkkkkk
..kksssssss.
.kkkssssss..
.kksssssks..
.ksssssskss.
..ssssssssss
..sssssssss.
..ssssssss..
..ssssskkk..
..ssssssss..
...ssssss...
....ssss....`;
const gusBack = `
............
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
.hhhhhhhhhh.
.kkhhhhhhkk.
..kkkkkkkk..
.kkkkkkkkkk.
skkkkkkkkkks
skkkkkkkkkks
.kkkkkkkkkk.
.skkkkkkkks.
.ssssssssss.
.ssssssssss.
.ssssssssss.
..ssssssss..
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
.hhhkkkkhhh.
.hhhhhhhsss.
..hhhhhhhh..
...hssshh...`;
const clerkHead = `
............
.....hh.....
...hhhhhh...
..hhhhhhhh..
..hhhhhhhh..
..kkkkkkkk..
.kksssssskk.
.ksssssssss.
.sskkssskks.
.sssksssskss
.ssssssssss.
.sssssksssss
..ssssssss..
..sskkkkss..
..ssssssss..
...ssssss...
....ssss....`;

const rows = (s: string) => s.trim().split('\n');
const ink = (s: string, colors: Record<string, number>) => s.replace(/[a-z]/g, (c) => colors[c].toString(16));

/** Same head with the mouth open. */
const talking = (head: string[]) => head.map((r, y) => {
  if (y !== 12 && y !== 13 && y !== 14) return r;
  const from = head[13].indexOf('k');
  const to = head[13].lastIndexOf('k') + 1;
  return y === 13 ? r : r.slice(0, from) + 'k'.repeat(to - from) + r.slice(to);
});

type Pose = 'stand' | 'stepA' | 'stepB';
type View = 'front' | 'side' | 'back';

/** Shirt (rows 17 to 34) and legs (35 to 51). S shirt, s skin, p pants, k shoes. */
function body(view: View, pose: Pose): string[] {
  const grid = Array.from({ length: 35 }, () => Array<string>(12).fill('.'));
  const box = (x: number, y: number, w: number, h: number, c: string) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = c;
  };
  if (view === 'side') {
    box(3, 0, 6, 18, 'S');
    const reach = pose === 'stepA' ? 2 : pose === 'stepB' ? -2 : 0;
    box(5, 2, 2, 6, 'k');
    box(5 + reach / 2, 6, 2, 7, 'k');
    box(5 + reach, 13, 2, 3, 's');
    if (pose === 'stand') {
      box(4, 18, 4, 14, 'p');
      box(4, 32, 6, 3, 'k');
    } else {
      box(4, 18, 4, 5, 'p');
      for (let k = 0; k < 9; k++) {
        box(3 - (k >> 2), 23 + k, 3, 1, 'p');
        box(6 + (k >> 2), 23 + k, 3, 1, 'p');
      }
      box(pose === 'stepA' ? 1 : 0, pose === 'stepA' ? 31 : 30, 3, 3, 'k');
      box(8, 32, 4, 3, 'k');
    }
  } else {
    box(2, 0, 8, 18, 'S');
    box(1, 1, 1, 12, 'S');
    box(10, 1, 1, 12, 'S');
    box(2, 5, 1, 10, 'k');
    box(9, 5, 1, 10, 'k');
    box(1, 13, 1, 3, 's');
    box(10, 13, 1, 3, 's');
    const left = pose === 'stepA' ? 3 : 0;
    const right = pose === 'stepB' ? 3 : 0;
    box(3, 18, 6, 4, 'p');
    box(3, 22, 3, 10 - left, 'p');
    box(7, 22, 2, 10 - right, 'p');
    box(6, 22, 1, 10 - Math.max(left, right), 'k');
    box(2, 32 - left, 4, 3, 'k');
    box(7, 32 - right, 3, 3, 'k');
  }
  return grid.map((r) => r.join(''));
}

interface Look {
  skin: number;
  hair: number;
  shirt: number;
  pants: number;
}

function kid(front: string, side: string, back: string, look: Look): { S: FrameSet; N: FrameSet; E: FrameSet } {
  const colors = { k: 0, s: look.skin, h: look.hair, S: look.shirt, p: look.pants };
  const paint = (head: string[], view: View, pose: Pose): Image =>
    [...head, ...body(view, pose).map((r) => r.replaceAll('S', 'q'))].map((r) => ink(r, { ...colors, q: look.shirt }));
  const set = (head: string, view: View): FrameSet => ({
    stand: paint(rows(head), view, 'stand'),
    walk: [paint(rows(head), view, 'stepA'), paint(rows(head), view, 'stand'), paint(rows(head), view, 'stepB'), paint(rows(head), view, 'stand')],
    talk: paint(view === 'back' ? rows(head) : talking(rows(head)), view, 'stand'),
  });
  return { S: set(front, 'front'), N: set(back, 'back'), E: set(side, 'side') };
}

export const roxy = kid(roxyFront, roxySide, roxyBack, { skin: 10, hair: 8, shirt: 4, pants: 14 });
export const gus = kid(gusFront, gusSide, gusBack, { skin: 10, hair: 2, shirt: 7, pants: 5 });

function wrapped(): string[] {
  const legs = body('front', 'stand');
  return legs.map((r, y) => [...r].map((c, x) => {
    if (c === '.') return '.';
    // A bandage has come loose on one side.
    return (y * 3 + x) % 9 < 2 ? 's' : 'h';
  }).join(''));
}
const loose = wrapped().map((r, y) => (y > 8 && y < 26 ? r.slice(0, 11) + (y % 3 ? 'h' : 's') : r));

const mummyColors = { k: 0, s: 12, h: 15 };
const mummyPicture = (head: string[]) => [...head, ...loose].map((r) => ink(r, mummyColors));
export const mummy: { S: FrameSet } = {
  S: { stand: mummyPicture(rows(mummyHead)), walk: [mummyPicture(rows(mummyHead))], talk: mummyPicture(talking(rows(mummyHead))) },
};

/** The clerk only exists from the counter up. */
const clerkPicture = (head: string[]) => [
  ...head.map((r) => ink(r, { k: 0, s: 10, h: 1 })),
  ...body('front', 'stand').slice(0, 18).map((r, y) => ink(r.replaceAll('S', y < 14 && y > 1 ? 'w' : 'c'), { k: 0, s: 1, w: 1, c: 3 })),
];
export const clerk: { S: FrameSet } = {
  S: { stand: clerkPicture(rows(clerkHead)), walk: [clerkPicture(rows(clerkHead))], talk: clerkPicture(talking(rows(clerkHead))) },
};
