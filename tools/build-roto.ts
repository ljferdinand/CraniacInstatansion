/**
 * Traces people. Reads recordings of real people moving, from the motion capture library of Carnegie Mellon University (free to use for
 * anything, see src/web/remaster/roto/README.md), finds the piece of each that goes round without a jump, and keeps only that, at the speed
 * an animator would draw it. The result is src/web/remaster/roto/motion.ts, so this only has to run again after changing the list below.
 *
 *   node tools/build-roto.ts [a folder to keep the recordings in]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data';
/** Drawings for two steps, and drawings a second for everything else. */
const STEPS = 16;
const FPS = 12;

/** Which recording each movement is traced from. */
const WALKS: Record<string, string> = {
  strut: '105_12', bowl: '132_42', trudge: '142_05', swagger: '91_33', jog: '143_01', skip: '142_09', slouch: '137_20', stomp: '104_28', hike: '91_17',
  march: '142_11', swish: '137_24', amble: '142_13', rattle: '142_02', lumber: '137_42', bounce: '132_29', tiptoe: '142_22', sweep: '105_11',
  skulk: '77_29', storm: '142_14', shamble: '91_05', waddle: '132_14', plain: '137_29',
};
/** What somebody does while staying where they are: for how many seconds, and whether it goes round or happens once. */
const ACTS: Record<string, [clip: string, seconds: number, once?: [from: number, to: number]]> = {
  wait: ['137_28', 4], waitTeen: ['137_19', 4], waitShift: ['139_02', 4], waitIdle: ['137_23', 4], waitOld: ['137_32', 4],
  talk: ['18_08', 5], talkTo: ['19_08', 5], tell: ['138_11', 2.5], tellMore: ['138_20', 2.5], argue: ['80_48', 5],
  shrug: ['141_21', 0, [0.1, 2.2]], pick: ['137_27', 0, [0, 4]], wave: ['143_25', 1.6], drive: ['79_76', 3], phone: ['79_36', 4],
};

type V = [number, number, number];
type M = number[];
const turn = (axis: string, deg: number): M => {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  return axis === 'X' ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 'Y' ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
};
const mul = (a: M, b: M): M => [0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => a[r * 3] * b[k] + a[r * 3 + 1] * b[3 + k] + a[r * 3 + 2] * b[6 + k]));
const put = (m: M, [x, y, z]: V): V => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

interface Joint { name: string; parent: number; offset: V; channels: string[] }
/** What is kept of everybody, in this order. */
export const POINTS = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'LeftToeBase.', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'RightToeBase.',
  'Spine1', 'Neck', 'Head', 'Head.', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1.', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1.', 'nose', 'LThumb.', 'RThumb.'];

function read(text: string): V[][] {
  const [head, motion] = text.split('MOTION');
  const joints: Joint[] = [];
  const open: number[] = [];
  let next = -1;
  for (const line of head.split('\n').map((l) => l.trim().split(/\s+/))) {
    if (line[0] === 'ROOT' || line[0] === 'JOINT' || line[0] === 'End') {
      const parent = open.at(-1) ?? -1;
      joints.push({ name: line[0] === 'End' ? `${joints[parent].name}.` : line[1], parent, offset: [0, 0, 0], channels: [] });
      next = joints.length - 1;
    } else if (line[0] === '{') open.push(next);
    else if (line[0] === '}') open.pop();
    else if (line[0] === 'OFFSET') joints[next].offset = line.slice(1, 4).map(Number) as V;
    else if (line[0] === 'CHANNELS') joints[next].channels = line.slice(2);
  }
  const rows = motion.trim().split('\n').slice(2);
  const frames: V[][] = [];
  // Recorded at 120 a second. A quarter of that is plenty to choose from. The first one is only a pose.
  for (let f = 4; f < rows.length; f += 4) {
    const values = rows[f].trim().split(/\s+/).map(Number);
    const [at, facing]: [V[], M[]] = [[], []];
    let k = 0;
    for (const j of joints) {
      let m: M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const move: V = [0, 0, 0];
      for (const c of j.channels) {
        const v = values[k++];
        if (c.endsWith('position')) move['XYZ'.indexOf(c[0])] = v;
        else m = mul(m, turn(c[0], v));
      }
      if (j.parent < 0) {
        at.push(move);
        facing.push(m);
      } else {
        at.push(add(at[j.parent], put(facing[j.parent], j.offset)));
        facing.push(mul(facing[j.parent], m));
      }
    }
    const of = (name: string) => joints.findIndex((j) => j.name === name);
    frames.push(POINTS.map((name) => (name === 'nose' ? add(at[of('Head')], put(facing[of('Head')], [0, 0, 3])) : at[of(name)])));
  }
  return frames;
}

/** Turned to face us, over where the hips are, with the feet where the ground was. One is the length of a leg. */
function level(frames: V[][], angle: (i: number) => number, ground: number): V[][] {
  const leg = (f: V[]) => Math.hypot(...f[1].map((v, i) => v - f[2][i])) + Math.hypot(...f[2].map((v, i) => v - f[3][i]));
  const long = leg(frames[0]);
  return frames.map((f, i) => {
    const m = turn('Y', (-angle(i) * 180) / Math.PI);
    return f.map((p) => {
      const q = put(m, [p[0] - f[0][0], p[1] - ground, p[2] - f[0][2]]);
      return q.map((v) => v / long) as V;
    });
  });
}
const apart = (a: V[], b: V[]) => a.reduce((sum, p, i) => sum + Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2]), 0) / a.length;
const between = (a: V[], b: V[], t: number): V[] => a.map((p, i) => p.map((v, k) => v + (b[i][k] - v) * t) as V);
const at = (frames: V[][], i: number): V[] => between(frames[Math.floor(i)], frames[Math.min(frames.length - 1, Math.floor(i) + 1)], i % 1);
const floor = (frames: V[][]) => {
  const lows = frames.map((f) => Math.min(f[4][1], f[5][1], f[9][1], f[10][1])).sort((a, b) => a - b);
  return lows[Math.floor(lows.length * 0.1)];
};

/** A cut from i to j, drawn so many times, bent a little so that its end meets its beginning. */
function loop(frames: V[][], i: number, j: number, count: number): V[][] {
  const gap = frames[j].map((p, k) => p.map((v, a) => v - frames[i][k][a]) as V);
  return Array.from({ length: count }, (_, n) => {
    const u = n / count;
    return at(frames, i + (j - i) * u).map((p, k) => p.map((v, a) => v - gap[k][a] * (u - 0.5)) as V);
  });
}

function walk(raw: V[][]): { frames: V[][]; stride: number; seconds: number; error: number } {
  const long = Math.hypot(...raw[0][1].map((v, i) => v - raw[0][2][i])) * 2;
  let best = { error: Infinity, i: 0, j: 0 };
  const hips = raw.map((f) => f[0]);
  for (let period = 18; period <= 66; period++) {
    const edge = Math.min(8, Math.max(0, (raw.length - 24) >> 2));
    for (let i = edge; i + period < raw.length - edge - 2; i += 2) {
      const [dx, dz] = [hips[i + period][0] - hips[i][0], hips[i + period][2] - hips[i][2]];
      const far = Math.hypot(dx, dz) / long;
      if (far < 0.45) continue;
      // Straight on: the first half goes the way of the second.
      const h = i + (period >> 1);
      const [ax, az, bx, bz] = [hips[h][0] - hips[i][0], hips[h][2] - hips[i][2], hips[i + period][0] - hips[h][0], hips[i + period][2] - hips[h][2]];
      const straight = (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz) || 1);
      if (straight < 0.985) continue;
      const a = Math.atan2(dx, dz);
      const two = level([raw[i], raw[i + period], raw[i + 2], raw[i + period + 2]], () => a, 0);
      // Half a cycle away, the legs must have traded places, or this is only one step.
      const half = level([raw[h]], () => a, 0)[0];
      const swap = Math.abs(two[0][3][2] - half[3][2]) + Math.abs(two[0][8][2] - half[8][2]);
      const error = apart(two[0], two[1]) + apart(two[2], two[3]) + (swap < 0.35 ? 1 : 0) + (1 - straight) * 2;
      if (error < best.error) best = { error, i, j: i + period };
    }
  }
  const { i, j, error } = best;
  const cut = raw.slice(i, j + 1);
  const a = Math.atan2(hips[j][0] - hips[i][0], hips[j][2] - hips[i][2]);
  let frames = loop(level(cut, () => a, floor(cut)), 0, cut.length - 1, STEPS);
  // Every cycle starts as the left heel lands in front.
  const first = frames.reduce((b, f, n) => (f[3][2] - f[8][2] > frames[b][3][2] - frames[b][8][2] ? n : b), 0);
  frames = [...frames.slice(first), ...frames.slice(0, first)];
  return { frames, error, seconds: (j - i) / 30, stride: Math.hypot(hips[j][0] - hips[i][0], hips[j][2] - hips[i][2]) / long };
}

function act(raw: V[][], seconds: number, once?: [number, number]): { frames: V[][]; seconds: number; error: number } {
  // Facing us on the whole, whatever way they stood in the studio.
  const facing = (fs: V[][]) => {
    let [x, z] = [0, 0];
    for (const f of fs) { x += f[1][2] - f[6][2] + f[15][2] - f[19][2]; z -= f[1][0] - f[6][0] + f[15][0] - f[19][0]; }
    return Math.atan2(-x, -z);
  };
  let best = { error: 0, i: 0, j: raw.length - 1 };
  if (once) best = { error: 0, i: Math.round(once[0] * 30), j: Math.min(raw.length - 1, Math.round(once[1] * 30)) };
  else {
    // The piece where the feet stay put, the hands don't, and the end is most like the beginning.
    best.error = Infinity;
    const gone = (f: V[], g: V[], k: number) => Math.hypot(...f[k].map((v, a) => v - g[k][a]));
    const long = Math.hypot(...raw[0][1].map((v, i) => v - raw[0][2][i])) * 2;
    for (let i = 0; i < raw.length; i += 3) for (let j = i + Math.round(seconds * 30); j < Math.min(raw.length, i + seconds * 45 + 1); j += 3) {
      let [feet, hands] = [0, 0];
      for (let n = i; n <= j; n += 6) {
        feet = Math.max(feet, gone(raw[i], raw[n], 3), gone(raw[i], raw[n], 8));
        hands = Math.max(hands, gone(raw[i], raw[n], 17), gone(raw[i], raw[n], 21));
      }
      const two = level([raw[i], raw[j]], () => 0, 0);
      const error = apart(two[0], two[1]) + (feet / long) * 2 - Math.min(0.5, hands / long) * 0.3;
      if (error < best.error) best = { error, i, j };
    }
  }
  const cut = raw.slice(best.i, best.j + 1);
  const long = (cut.length - 1) / 30;
  const turned = facing(cut);
  const flat = level(cut, () => turned, floor(cut));
  const count = Math.round(long * FPS);
  return { frames: once ? Array.from({ length: count }, (_, n) => at(flat, (n / (count - 1)) * (flat.length - 1))) : loop(flat, 0, cut.length - 1, count), seconds: long, error: best.error };
}

if (import.meta.main) {
  const keep = process.argv[2] ?? 'build/motion';
  mkdirSync(keep, { recursive: true });
  const fetched = async (clip: string): Promise<string> => {
    const file = `${keep}/${clip}.bvh`;
    if (!existsSync(file)) writeFileSync(file, await (await fetch(`${SOURCE}/${clip.split('_')[0].padStart(3, '0')}/${clip}.bvh`)).text());
    return readFileSync(file, 'utf8');
  };
  /** Thousandths of a leg, two bytes each. */
  const pack = (frames: V[][]) => Buffer.from(Int16Array.from(frames.flat(2), (v) => Math.round(v * 1000)).buffer).toString('base64');
  const lines: string[] = [];
  for (const [name, clip] of Object.entries(WALKS)) {
    const { frames, stride, seconds, error } = walk(read(await fetched(clip)));
    console.log(`${name.padEnd(10)} ${clip.padEnd(7)} ${seconds.toFixed(2)} s, ${stride.toFixed(2)} legs, off by ${error.toFixed(3)}`);
    lines.push(`  ${name}: { count: ${frames.length}, seconds: ${seconds.toFixed(3)}, stride: ${stride.toFixed(3)}, data: '${pack(frames)}' },`);
  }
  for (const [name, [clip, long, once]] of Object.entries(ACTS)) {
    const { frames, seconds, error } = act(read(await fetched(clip)), long, once);
    console.log(`${name.padEnd(10)} ${clip.padEnd(7)} ${seconds.toFixed(2)} s, off by ${error.toFixed(3)}`);
    lines.push(`  ${name}: { count: ${frames.length}, seconds: ${seconds.toFixed(3)}, stride: 0, data: '${pack(frames)}' },`);
  }
  writeFileSync('src/web/remaster/roto/motion.ts', `/** Traced from recordings of real people. Made by tools/build-roto.ts: don't edit. */\nexport const MOTION = {\n${lines.join('\n')}\n} satisfies Record<string, { count: number; seconds: number; stride: number; data: string }>;\n`);
}
