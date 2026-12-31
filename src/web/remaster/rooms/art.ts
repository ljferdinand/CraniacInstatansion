/** What a painted place is made of, and the scenery that several share. */
import { type Pen, chance, drift, mix } from '../brush.ts';

/** How a place lights whoever stands in it. */
export interface Light {
  /** The color everything is seen in. White changes nothing. */
  tint: string;
  /** Light along one edge of everybody, and which side it comes from: -1 is the left. */
  rim: string;
  from: number;
  /** How dark shadows on the ground are, from 0 to 1. */
  ground?: number;
  /** Drained of color, as in an old film. */
  gray?: boolean;
}

export interface Layer {
  /** How far it slides as the camera moves: 1 with the floor, less for what's far away. */
  depth: number;
  /** Its painter gets the width it has to fill. */
  paint: (p: Pen, w: number) => void;
}

/** Whatever moves by itself, drawn again for every frame. `t` is in seconds, and x is measured from the left of the room. */
export type Live = (p: Pen, t: number, states: Record<string, number>) => void;

export interface Art {
  layers: Layer[];
  light: Light;
  /** Objects by id: how each looks in state 1 and up, painted where it stands. Room for what sticks out of its box is left around it. */
  objects?: Record<string, (p: Pen, state: number) => void>;
  /** Behind the people, and in front of everything. */
  live?: Live;
  over?: Live;
  /** How far down people's feet leave shadows. Nobody has one behind a counter. */
  noShadows?: boolean;
  /** Paint for the night around it, for the sounds: see sound.ts. */
  air?: string;
}

export const NIGHT = { zenith: '#0b1030', high: '#141c4c', mid: '#2c2f72', low: '#5b3f86', rim: '#a8567e', dawn: '#e58a63' };

/** A night with a town's light somewhere under it. Fills the sky down to the given row. */
export function sky(p: Pen, w: number, ground: number, stars = 1): void {
  p.g.fillStyle = p.ramp(0, 0, 0, ground, [0, NIGHT.zenith], [0.35, NIGHT.high], [0.62, NIGHT.mid], [0.8, NIGHT.low], [0.93, NIGHT.rim], [1, NIGHT.dawn]);
  p.g.fillRect(0, 0, w, 136);
  p.wash(0, 0, w, ground * 0.75, '#3b4fa8', 0.09, Math.round(w / 22)).wash(0, 0, w, ground * 0.7, '#070a22', 0.12, Math.round(w / 24));
  const roll = chance(41);
  for (let i = 0; i < (w / 3.2) * stars; i++) {
    const [x, y, size] = [roll() * w, roll() ** 1.6 * ground * 0.7, roll() ** 4];
    p.g.fillStyle = `rgba(255,${235 + roll() * 20},${205 + roll() * 50},${0.35 + roll() * 0.6})`;
    p.g.beginPath();
    p.g.arc(x, y, 0.16 + size * 0.42, 0, 7);
    p.g.fill();
    if (size > 0.75) p.glow(x, y, 4, '#ffe9c0', 0.35);
  }
  // Long thin clouds, lit from underneath.
  for (let i = 0; i < w / 62; i++) {
    const [x, y, long] = [roll() * w, ground * (0.42 + roll() * 0.36), 24 + roll() * 46];
    const low = y / ground;
    p.g.globalAlpha = 0.34;
    p.stroke([x, y, x + long * 0.3, y - 1.2, x + long * 0.7, y - 0.4, x + long, y + 0.6], mix('#4a4390', '#d9789a', (low - 0.4) * 2.2), 2.6 + roll() * 2.4);
    p.g.globalAlpha = 0.2;
    p.stroke([x + 6, y + 1.5, x + long * 0.5, y + 1.1, x + long * 0.9, y + 1.6], '#f0a08c', 1);
    p.g.globalAlpha = 1;
  }
}

export function moon(p: Pen, x: number, y: number, r: number): void {
  p.glow(x, y, r * 9, '#b9c0ff', 0.3).glow(x, y, r * 3.4, '#fff0cc', 0.5);
  p.oval(x, y, r, r, { fill: '#fdf0cf', ink: null });
  p.within([x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r], () => {
    for (const [dx, dy, s] of [[-0.35, -0.25, 0.28], [0.3, 0.15, 0.34], [-0.2, 0.45, 0.2], [0.42, -0.45, 0.16]]) p.oval(x + dx * r, y + dy * r, s * r, s * r * 0.8, '#e6cfa6');
  });
}

/** A line of hills with a town's glow behind it. */
export function hills(p: Pen, w: number, ground: number, color: string, height: number, seed: number): void {
  const pts: number[] = [0, 136];
  for (let x = 0; x <= w + 12; x += 12) pts.push(x, ground - height * (0.62 + 0.38 * drift(x / 70, seed)) - drift(x / 19, seed + 3) * height * 0.12);
  pts.push(w + 12, 136);
  p.shape(pts, { fill: color, ink: null, soft: true });
}

/** Treetops, leaf by leaf. */
export function trees(p: Pen, w: number, ground: number, height: number, color: string, edge: string, seed: number): void {
  const roll = chance(seed);
  const top = (x: number) => ground - height * (0.6 + 0.35 * drift(x / 26, seed) + 0.18 * drift(x / 7, seed + 1));
  const pts: number[] = [-4, 136];
  for (let x = -4; x <= w + 4; x += 3) pts.push(x, top(x));
  pts.push(w + 4, 136);
  p.shape(pts, { fill: color, ink: null, soft: true });
  for (let i = 0; i < w * 1.3; i++) {
    const x = roll() * w;
    const y = top(x) + (roll() ** 2) * height * 0.55 - 0.6;
    p.g.fillStyle = roll() > 0.35 ? color : edge;
    p.g.globalAlpha = 0.85;
    p.g.beginPath();
    p.g.ellipse(x, y, 0.7 + roll() * 1.4, 0.5 + roll() * 0.6, roll() * 3, 0, 7);
    p.g.fill();
  }
  p.g.globalAlpha = 1;
  // A few pines stand up out of it.
  for (let x = roll() * 60; x < w; x += 45 + roll() * 90) {
    const h = height * (1.05 + roll() * 0.5);
    for (let k = 0; k < 6; k++) {
      const [y, half] = [ground - h + (k * h) / 7, 1.2 + k * 1.15];
      p.shape([x, y - 3.5, x + half, y + 3, x + half * 0.3, y + 2.2, x - half * 0.3, y + 2.4, x - half, y + 3], { fill: color, ink: null, wob: 0.5 });
    }
    p.box(x - 0.5, ground - h * 0.3, 1, h * 0.3, color);
  }
}

/** Chain link, and the posts that hold it up. */
export function fence(p: Pen, x1: number, x2: number, ground: number): void {
  p.g.globalAlpha = 0.42;
  for (let x = x1 - 14; x < x2; x += 3.4) {
    p.within([x1, ground - 15, x2, ground - 15, x2, ground, x1, ground], () => {
      p.line([x, ground, x + 14, ground - 15], '#8fa3c8', 0.22, { soft: false, wob: 0 }).line([x + 14, ground, x, ground - 15], '#8fa3c8', 0.22, { soft: false, wob: 0 });
    }, { wob: 0 });
  }
  p.g.globalAlpha = 1;
  p.line([x1, ground - 15, x2, ground - 15], '#1b1830', 1.2, { soft: false }).line([x1, ground - 15.3, x2, ground - 15.3], '#8590b8', 0.35, { soft: false });
  for (let x = x1 + 4; x < x2; x += 34) p.box(x, ground - 17, 1.6, 17, { fill: '#4a5379', ink: '#120d1d', w: 0.5, shade: '#2b2f52' }).oval(x + 0.8, ground - 17, 1.3, 0.8, { fill: '#7d88b4', ink: '#120d1d', w: 0.4 });
}

/** Gravel under the moon. */
export function gravel(p: Pen, w: number, ground: number): void {
  p.g.fillStyle = p.ramp(0, ground, 0, 136, [0, '#3a3158'], [0.25, '#40375c'], [0.7, '#2e2747'], [1, '#1c1732']);
  p.g.fillRect(0, ground, w, 136 - ground);
  p.wash(0, ground, w, 136 - ground, '#6a5a86', 0.1, Math.round(w / 16)).wash(0, ground, w, 136 - ground, '#100b22', 0.14, Math.round(w / 18));
  // Stones get bigger toward us.
  for (const [y, h, n, long] of [[ground, 12, 1.5, 0.9], [ground + 10, 14, 1.3, 1.5], [ground + 22, 22, 1, 2.3]] as const) {
    p.dabs(0, y, w, h, Math.round(w * n), ['#6d6190', '#574c79', '#1f1936', '#8478a6', '#241d3e'], [long, long * 0.42], 0.5);
  }
}

/** A plank on a post that says where things are. */
export function signpost(p: Pen, x: number, y: number, words: string, ground: number, arrow: -1 | 0 | 1 = 0): void {
  const w = Math.max(20, words.length * 5 + 8);
  p.shadow(x + w / 2, ground, 9, 2);
  p.box(x + w / 2 - 1.3, y + 3, 2.6, ground - y - 3, { fill: '#5c3f38', shade: '#352234', w: 0.6 });
  const [l, r] = [x, x + w];
  const pts = arrow > 0 ? [l, y, r - 3, y, r + 3, y + 6, r - 3, y + 12, l, y + 12] : arrow < 0 ? [l + 3, y, r, y, r, y + 12, l + 3, y + 12, l - 3, y + 6] : [l, y, r, y, r, y + 12, l, y + 12];
  p.shape(pts, { fill: '#e8c98c', shade: '#b98a5c', lit: '#fbeabc', w: 0.8, wob: 0.4 });
  p.line([l + 3, y + 3.4, r - 5, y + 3.1], '#b98a5c', 0.25).line([l + 4, y + 9.2, r - 3, y + 9.5], '#b98a5c', 0.25);
  p.text(words, x + w / 2 + arrow * 0.5, y + 6.4, 7.6, '#3a1f2b', { turn: -0.02, squeeze: w - 5 });
}

/** Tall grass along a fence or a wall. */
export function grass(p: Pen, x1: number, x2: number, y: number, tall: number, colors: string[], seed = 3): void {
  const roll = chance(seed);
  for (let x = x1; x < x2; x += 0.9 + roll() * 1.4) {
    const h = tall * (0.4 + roll() * 0.8);
    const lean = (roll() - 0.5) * 3;
    p.stroke([x, y, x + lean * 0.3, y - h * 0.6, x + lean, y - h], colors[Math.floor(roll() * colors.length)], 0.75);
  }
}
