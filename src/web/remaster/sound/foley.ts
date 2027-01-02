/** Everything that isn't music or talking: feet, doors, sparks, and what each place sounds like when nobody says anything. */
import { chance } from './chance.ts';
import type { Effect } from '../effects.ts';
import { filter, musicBox } from './instruments.ts';

const TAU = 2 * Math.PI;
type Made = (rate: number, seed: number) => Float32Array;

/** Something that gives a number for every moment, for so many seconds. */
const over = (seconds: number, make: (rate: number, roll: () => number) => (t: number) => number): Made => (rate, seed) => {
  const out = new Float32Array(Math.ceil(seconds * rate));
  const at = make(rate, chance(seed));
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(at(i / rate)) * Math.min(1, (out.length - i) / (0.01 * rate));
  return out;
};
const hiss = (roll: () => number) => roll() * 2 - 1;
/** A bump at a moment: a very quick start, and gone in about so many seconds. */
const hit = (t: number, at: number, gone: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.001) * Math.exp(-(t - at) / gone));

// ---- Feet ----

const gravel = over(0.2, (rate, roll) => {
  const f = [filter('band', 1700 + roll() * 700, 0.8, rate), filter('band', 3800, 0.9, rate)];
  const body = filter('low', 210, 0.9, rate);
  const [heel, toe] = [0.004 + roll() * 0.004, 0.065 + roll() * 0.025];
  let stone = 0;
  return (t) => {
    if (roll() < 0.02) stone = roll();
    stone *= 0.985;
    const e = hit(t, heel, 0.022) + 0.7 * hit(t, toe, 0.034);
    const n = hiss(roll);
    return (f[0](n * stone) * 2.2 + f[1](n * stone) * 1.4) * e + body(n) * hit(t, heel, 0.018) * 2;
  };
});
const tile = over(0.16, (rate, roll) => {
  const f = filter('band', 1250 + roll() * 300, 1.6, rate);
  const [hz, toe] = [170 + roll() * 25, 0.07 + roll() * 0.02];
  // Now and then a sneaker squeaks.
  const squeak = roll() < 0.12 ? 1 : 0;
  return (t) => {
    const n = hiss(roll);
    return f(n) * (hit(t, 0, 0.01) * 2 + hit(t, toe, 0.012)) + Math.sin(TAU * hz * t) * hit(t, 0, 0.016) * 0.6 + squeak * 0.12 * Math.sin(TAU * (1900 * t + 3000 * t * t)) * hit(t, toe, 0.03);
  };
});
const boards = over(0.24, (rate, roll) => {
  const f = filter('low', 900, 0.8, rate);
  const [hz, toe] = [92 + roll() * 20, 0.075 + roll() * 0.02];
  return (t) => {
    const n = f(hiss(roll));
    return n * (hit(t, 0, 0.012) * 1.6 + hit(t, toe, 0.014)) + (Math.sin(TAU * hz * t) + 0.5 * Math.sin(TAU * hz * 2.31 * t)) * (hit(t, 0, 0.045) * 0.8 + hit(t, toe, 0.03) * 0.3);
  };
});
const grass = over(0.24, (rate, roll) => {
  const [f, body] = [filter('band', 2600 + roll() * 900, 0.5, rate), filter('low', 160, 0.8, rate)];
  return (t) => {
    const n = hiss(roll);
    return f(n) * Math.sin(Math.min(1, t / 0.2) * Math.PI) ** 2 * 0.35 * (0.6 + roll() * 0.4) + body(n) * hit(t, 0.02, 0.03) * 2.4;
  };
});
const stone = over(0.26, (rate, roll) => {
  const [grit, knock] = [filter('band', 2300 + roll() * 500, 0.8, rate), filter('band', 620, 1.6, rate)];
  const slide = 0.05 + roll() * 0.03;
  return (t) => {
    const n = hiss(roll);
    return knock(n) * hit(t, 0, 0.013) * 3 + grit(n) * (hit(t, slide, 0.045) * 0.5 + hit(t, 0, 0.006));
  };
});
/** A boot going in, and the mud deciding to give it back. */
const mud = over(0.34, (rate, roll) => {
  const [body, suck] = [filter('low', 420, 1.1, rate), filter('band', 900 + roll() * 300, 2.4, rate)];
  const [hz, lift] = [120 + roll() * 50, 0.13 + roll() * 0.04];
  return (t) => {
    const n = hiss(roll);
    const u = Math.max(0, t - lift);
    return body(n) * (hit(t, 0, 0.03) * 1.8 + hit(t, 0.02, 0.05)) + suck(n) * Math.sin(Math.min(1, u / 0.12) * Math.PI) * 0.9 + Math.sin(TAU * (hz + 900 * u) * u) * hit(t, lift + 0.07, 0.03) * 0.5;
  };
});
/** A step with a whole harbor on top of it. */
const wade = over(0.5, (rate, roll) => {
  const f = filter('low', 320 + roll() * 80, 0.8, rate);
  return (t) => f(hiss(roll)) * Math.sin(Math.min(1, t / 0.5) * Math.PI) ** 2 * 1.5 + Math.sin(TAU * 62 * t) * hit(t, 0.02, 0.06) * 0.5;
});
/** A leather sole on a floor that has been walked smooth, in a place that hears it. */
const slabs = over(0.3, (rate, roll) => {
  const [knock, sole] = [filter('band', 760 + roll() * 120, 2, rate), filter('band', 2600, 0.7, rate)];
  const [hz, toe] = [205 + roll() * 30, 0.085 + roll() * 0.02];
  return (t) => { const n = hiss(roll); return knock(n) * (hit(t, 0, 0.011) * 3 + hit(t, toe, 0.01) * 1.5) + sole(n) * (hit(t, 0, 0.005) + hit(t, toe, 0.03) * 0.24) + Math.sin(TAU * hz * t) * hit(t, 0, 0.03) * 0.34; };
});
const snow = over(0.26, (rate, roll) => {
  const f = [filter('band', 1500, 1.1, rate), filter('band', 3100, 1.4, rate)];
  let k = 0;
  return (t) => { if (roll() < 0.05) k = 0.3 + roll(); k *= 0.97; const n = hiss(roll) * k; return (f[0](n) * 1.8 + f[1](n)) * Math.sin(Math.min(1, t / 0.24) * Math.PI) * 1.3; };
});

/** What the ground is made of, by place. */
export const feet: Record<string, Made> = { outdoors: gravel, snackBar: tile, restroom: tile, booth: boards, behind: grass, tomb: stone, house: boards, car: grass, scullery: tile, attic: boards, cellar: stone,
  pier: boards, street: stone, chowder: boards, shop: boards, office: boards, arcade: tile, lighthouse: stone, floor: mud, deep: mud, under: wade, globe: snow, shell: wade,
  cloister: stone, nave: slabs, garden: grass, belfry: stone, scriptorium: stone, sanctum: slabs };

// ---- What just happened ----

const chime = (...notes: [at: number, hz: number][]): Made => (rate, seed) => {
  const out = new Float32Array(Math.ceil(rate * 1.4));
  for (const [at, hz] of notes) {
    const one = musicBox({ hz, seconds: 0.12, rate, seed });
    const k = Math.floor(at * rate);
    for (let i = 0; k + i < out.length && i < one.length; i++) out[k + i] += one[i] * 0.55;
  }
  for (let i = 0; i < rate * 0.1; i++) out[out.length - 1 - i] *= i / (rate * 0.1);
  return out;
};

export const effects: Record<Effect, Made> = {
  /** Two little notes going up, and a pocket. */
  take: (rate, seed) => {
    const out = chime([0.03, 659], [0.1, 988])(rate, seed);
    const cloth = grass(rate, seed);
    cloth.forEach((x, i) => { out[i] += x * 0.7; });
    return out;
  },
  give: (rate, seed) => {
    const out = chime([0.02, 784], [0.09, 587])(rate, seed);
    grass(rate, seed + 1).forEach((x, i) => { out[i] += x * 0.7; });
    return out;
  },
  door: over(0.75, (rate, roll) => {
    const [latch, slab] = [filter('band', 2100, 2.5, rate), filter('low', 420, 1, rate)];
    let turn = 0;
    return (t) => {
      const n = hiss(roll);
      const creak = t > 0.08 && t < 0.42 ? 1 : 0;
      turn += (TAU * (210 + 160 * Math.sin(t * 9) + 40 * Math.sin(t * 71))) / rate;
      return latch(n) * (hit(t, 0, 0.008) + hit(t, 0.035, 0.012)) * 2.4 + creak * Math.sin(turn) ** 7 * 0.16 * Math.sin(((t - 0.08) / 0.34) * Math.PI) + slab(n) * hit(t, 0.47, 0.035) * 3.4 + Math.sin(TAU * 74 * t) * hit(t, 0.47, 0.09) * 0.8;
    };
  }),
  clunk: over(0.4, (rate, roll) => {
    const f = filter('band', 1500, 1.4, rate);
    const hz = 145 + roll() * 60;
    return (t) => f(hiss(roll)) * (hit(t, 0, 0.008) * 2.5 + hit(t, 0.085, 0.006) * 1.4) + (Math.sin(TAU * hz * t) + 0.6 * Math.sin(TAU * hz * 2.76 * t)) * (hit(t, 0, 0.05) + hit(t, 0.085, 0.03) * 0.5) * 0.7;
  }),
  zap: over(0.8, (rate, roll) => {
    const f = filter('high', 1300, 0.7, rate);
    let [k, arc] = [0, 0];
    return (t) => {
      if (roll() < 0.002) arc = 1;
      arc *= 0.9985;
      if (roll() < 0.09) k = hiss(roll);
      const buzz = ((t * 120) % 1) ** 6;
      return (f(k) * arc * (0.4 + buzz) * 1.6 + (((t * 120) % 1) - 0.5) * 0.35 * arc) * Math.exp(-t * 3.2) * 1.4;
    };
  }),
  /** A big switch, and then everything it was holding back. */
  power: over(1.8, (rate, roll) => {
    const f = filter('band', 1100, 1.2, rate);
    let turn = 0;
    return (t) => {
      const up = 1 - Math.exp(-Math.max(0, t - 0.08) * 3.4);
      turn += (TAU * (38 + 82 * up)) / rate;
      const hum = Math.sin(turn) + 0.5 * Math.sin(2 * turn) + 0.35 * Math.sin(3 * turn + 1) + 0.25 * Math.sin(5 * turn);
      return f(hiss(roll)) * (hit(t, 0, 0.012) * 3 + hit(t, 0.05, 0.01) * 2) + Math.sin(TAU * 62 * t) * hit(t, 0, 0.12) + hum * up * 0.24 * Math.min(1, (1.8 - t) / 0.9);
    };
  }),
  splash: over(1, (rate, roll) => {
    const f = [filter('band', 900, 0.6, rate), filter('band', 3200, 0.7, rate)];
    const drops = Array.from({ length: 14 }, () => [0.08 + roll() * 0.7, 500 + roll() * 1300, roll()]);
    return (t) => {
      const n = hiss(roll);
      let x = (f[0](n) * 1.4 + f[1](n)) * (hit(t, 0, 0.09) + hit(t, 0.06, 0.14) * 0.6);
      for (const [at, hz, loud] of drops) if (t > at && t < at + 0.12) x += Math.sin(TAU * hz * (t - at) * (1 + 5 * (t - at))) * hit(t, at, 0.022) * loud * 0.4;
      return x;
    };
  }),
  gulp: over(0.8, () => (t) => {
    let x = 0;
    for (const at of [0.02, 0.3, 0.55]) if (t > at) { const u = t - at; x += Math.sin(TAU * (170 * u + 900 * u * u)) * Math.min(1, u / 0.01) * Math.exp(-u * 24) * 1.1; }
    return x;
  }),
  /** Under a finger: a button on a machine that dispenses gum. */
  click: over(0.06, (rate, roll) => {
    const f = filter('band', 2300, 1.5, rate);
    return (t) => (f(hiss(roll)) * (hit(t, 0, 0.003) + hit(t, 0.022, 0.003) * 0.6) * 2 + Math.sin(TAU * 520 * t) * hit(t, 0, 0.006) * 0.5) * 0.5;
  }),
  /** Somebody isn't coming back. */
  sting: over(2.8, (rate, roll) => {
    const f = filter('low', 1500, 0.8, rate);
    const parts = [82.4, 87.3, 123.5, 130.8, 185, 196].map((hz) => ({ hz: hz * (1 + (roll() - 0.5) * 0.006), p: roll() }));
    return (t) => {
      let x = 0;
      for (const { hz, p } of parts) x += ((hz * t * (1 - 0.02 * t) + p) % 1) * 2 - 1;
      return f(x) * 0.26 * hit(t, 0.004, 0.75) + Math.sin(TAU * 41 * t) * hit(t, 0, 0.5) * 1.1;
    };
  }),
  reel: over(1.5, (rate, roll) => {
    const f = [filter('band', 2700, 1.5, rate), filter('band', 900, 1.3, rate)];
    let turn = 0;
    let since = 1;
    return (t) => {
      turn += (24 * Math.min(1, t / 0.5)) / rate;
      since += 1 / rate;
      if (turn >= 1) { turn -= 1; since = 0; }
      const n = hiss(roll);
      return (f[0](n) * Math.exp(-since * 420) * 1.6 + f[1](n) * Math.exp(-Math.max(0, since - 0.014) * 300) * (since > 0.014 ? 1 : 0)) * Math.min(1, (1.5 - t) / 0.4) + f[1](n) * hit(t, 0, 0.02) * 2;
    };
  }),
  coin: over(0.9, () => (t) => {
    let x = 0;
    for (const [at, loud] of [[0, 1], [0.13, 0.6], [0.21, 0.4], [0.26, 0.28], [0.295, 0.2]]) for (const [hz, l] of [[4186, 1], [6920, 0.6], [9680, 0.3]]) x += Math.sin(TAU * hz * t) * hit(t, at, 0.075) * l * loud;
    return x * 0.24;
  }),
  ring: over(1.3, () => (t) => {
    let x = 0;
    for (const [at, loud] of [[0, 1], [0.16, 0.7], [0.33, 0.85]]) for (const [hz, l, gone] of [[1320, 1, 0.3], [2640, 0.5, 0.2], [3590, 0.35, 0.12], [5420, 0.2, 0.06]]) x += Math.sin(TAU * hz * t) * hit(t, at, gone) * l * loud;
    return x * 0.26;
  }),
  rattle: over(0.5, (rate, roll) => {
    const f = [filter('band', 3100, 1.3, rate), filter('band', 1500, 1.8, rate)];
    let k = 0;
    return (t) => {
      const shake = Math.max(0, Math.sin(t * 27)) ** 2;
      if (roll() < 0.006 * shake) k = 1;
      k *= 0.985;
      const n = hiss(roll);
      return (f[0](n) + f[1](n)) * k * 2 * Math.exp(-t * 2.5);
    };
  }),
  /** All of it, moving at once, and whatever moves under it. */
  surge: over(2.8, (rate, roll) => {
    const f = [filter('low', 240, 0.8, rate), filter('band', 700, 0.6, rate), filter('band', 2600, 0.7, rate)];
    return (t) => { const n = hiss(roll); const e = Math.sin(Math.min(1, t / 2.8) * Math.PI) ** 1.3; return (f[0](n) * 2.6 + f[1](n) * e + f[2](n) * e * e * 0.5) * e + Math.sin(TAU * (48 - 5 * t) * t) * e * 0.5; };
  }),
  chain: over(1.5, (rate, roll) => {
    const links = Array.from({ length: 11 }, (_, i) => [i * 0.11 + roll() * 0.03, 640 + roll() * 900, 0.5 + roll() * 0.5]);
    const f = filter('band', 2400, 1.1, rate);
    return (t) => { let x = 0; for (const [at, hz, l] of links) if (t >= at && t < at + 0.25) { const u = t - at; x += ((Math.sin(TAU * hz * u) + 0.6 * Math.sin(TAU * hz * 2.76 * u)) * 0.34 + f(hiss(roll)) * 1.1) * hit(t, at, 0.035) * l; } return x; };
  }),
  horn: (rate, seed) => foghorn(rate, seed),
  /** A wick, and then a good deal more than a wick. */
  flame: over(1.5, (rate, roll) => {
    const f = [filter('low', 420, 0.8, rate), filter('band', 1300, 0.7, rate)];
    let k = 0;
    return (t) => { const n = hiss(roll); if (roll() < 0.0011) k = 1; k *= 0.95; const e = Math.sin(Math.min(1, t / 1.5) ** 0.45 * Math.PI); return (f[0](n) * 2.4 + f[1](n) * 0.8) * e * (0.8 + 0.2 * Math.sin(TAU * 13 * t)) + n * k * 0.5; };
  }),
  /** Glass that has found the note it was made with. */
  shimmer: over(3, (_, roll) => {
    const all = [587, 880, 1175, 1480, 1760, 2349].map((hz, i) => ({ hz, at: i * 0.09 + roll() * 0.05, p: roll() * TAU, slow: 3 + roll() * 3 }));
    return (t) => { let x = 0; for (const o of all) if (t > o.at) { const u = t - o.at; x += Math.sin(TAU * o.hz * u + o.p) * Math.min(1, u / 0.12) * Math.exp(-u * 1.5) * (0.75 + 0.25 * Math.sin(TAU * o.slow * u)); } return x * 0.16; };
  }),
  /** What color sounds like, when it goes. */
  ash: over(2.8, (rate, roll) => {
    const [f, low] = [filter('band', 3400, 0.6, rate), filter('low', 190, 0.8, rate)];
    let k = 0;
    return (t) => { const e = Math.sin(Math.min(1, t / 2.8) * Math.PI); if (roll() < 0.004 * e) k = 0.4 + roll(); k *= 0.965; const n = hiss(roll); return f(n) * (k * 1.5 + 0.22 * e) + low(n) * e * 1.5; };
  }),
};

// ---- Places ----

/** One noise that a place makes by itself, now and then. */
export interface Stray {
  make: Made;
  /** Seconds between two, from and to. */
  every: [number, number];
  loud: number;
}
export interface Place {
  /** Goes round without a seam. */
  bed?: Made;
  loud: number;
  strays?: Stray[];
  /** How long a clap lasts here, and how much of everything you hear back. */
  echo: Parameters<typeof import('./band.ts').echo>[2] & { seconds: number };
  wet: number;
}

/** Joins a noise's end to its beginning. */
const round = (make: Made, seconds: number): Made => (rate, seed) => {
  const all = make(rate, seed);
  const n = Math.floor(seconds * rate);
  const join = all.length - n;
  const out = all.slice(0, n);
  for (let i = 0; i < join; i++) {
    const u = i / join;
    out[i] = all[i] * Math.sqrt(u) + all[n + i] * Math.sqrt(1 - u);
  }
  return out;
};

const crickets = over(7, (rate, roll) => {
  // Each has its own pitch, its own patience, and its own number of chirps.
  const all = Array.from({ length: 7 }, (_, i) => ({ hz: 3900 + roll() * 1100, wait: 0.55 + roll() * 0.7, p: roll(), chirps: 2 + Math.floor(roll() * 3), loud: i < 2 ? 0.5 : 0.08 + roll() * 0.16 }));
  const [air, far] = [filter('low', 420, 0.6, rate), filter('band', 5200, 1, rate)];
  return (t) => {
    let x = 0;
    for (const c of all) {
      const u = ((t / c.wait + c.p) % 1) * c.wait;
      const k = u / 0.046;
      if (k < c.chirps) x += Math.sin(TAU * c.hz * t) * Math.sin((k % 1) * Math.PI) ** 2 * c.loud * 0.16;
    }
    const n = hiss(roll);
    return x + air(n) * (0.16 + 0.07 * Math.sin((TAU * t) / 3.5)) + far(n) * 0.022;
  };
});
const icebox = over(5, (rate, roll) => {
  const [f, oil] = [filter('low', 300, 0.7, rate), filter('band', 4300, 0.8, rate)];
  return (t) => {
    const n = hiss(roll);
    // A fridge, a neon tube, and popcorn oil that has been hot since June.
    return (Math.sin(TAU * 60 * t) + 0.5 * Math.sin(TAU * 120 * t + 1) + 0.2 * Math.sin(TAU * 240 * t)) * 0.13 + f(n) * 0.13 + Math.max(0, Math.sin(TAU * 120 * t)) ** 9 * oil(n) * 0.12 + oil(n) * 0.02;
  };
});
const pipes = over(5, (rate, roll) => {
  const [f, water] = [filter('low', 240, 0.8, rate), filter('band', 1300, 1.2, rate)];
  return (t) => f(hiss(roll)) * 0.24 + water(hiss(roll)) * (0.03 + 0.015 * Math.sin((TAU * t * 2) / 5)) + Math.sin(TAU * 120 * t) * 0.03;
});
const fan = over(5, (rate, roll) => {
  const [f, g] = [filter('low', 500, 0.7, rate), filter('band', 2600, 1.4, rate)];
  return (t) => {
    const n = hiss(roll);
    const tooth = (t * 24) % 1;
    return f(n) * (0.2 + 0.05 * Math.sin(TAU * 11 * t)) + g(n) * Math.exp(-tooth * 16) * 0.14 + (Math.sin(TAU * 60 * t) + 0.6 * Math.sin(TAU * 180 * t)) * 0.06;
  };
});
const wind = (low: number, much: number) => over(9, (rate, roll) => {
  // The pitch of wind goes up when it's strong, so three winds take turns.
  const f = [low, low * 1.7, low * 2.6].map((hz) => filter('band', hz, 3, rate));
  const base = filter('low', 200, 0.7, rate);
  return (t) => {
    const n = hiss(roll);
    const gust = 0.5 + 0.3 * Math.sin((TAU * t) / 8) + 0.2 * Math.sin((TAU * t * 3) / 8 + 1);
    return (f[0](n) * (1.1 - gust) + f[1](n) * gust * 0.9 + f[2](n) * gust ** 3) * much + base(n) * 0.2;
  };
});
const drip: Made = over(0.5, (_, roll) => {
  const hz = 900 + roll() * 800;
  return (t) => Math.sin(TAU * hz * t * (1 + 3.5 * t)) * hit(t, 0, 0.02) * 0.8 + Math.sin(TAU * hz * 0.6 * t * (1 + 6 * t)) * hit(t, 0.03, 0.03) * 0.4;
});
const owl: Made = over(2, (rate, roll) => {
  const air = filter('band', 420, 3, rate);
  const hz = 330 + roll() * 60;
  return (t) => {
    let x = 0;
    for (const [at, long] of [[0, 0.22], [0.5, 0.12], [0.72, 0.5]]) if (t > at && t < at + long) { const u = (t - at) / long; x += (Math.sin(TAU * hz * (t - at) * (1 - 0.03 * u)) + air(hiss(roll)) * 0.3) * Math.sin(u * Math.PI); }
    return x * 0.5;
  };
});
const car: Made = over(5, (rate, roll) => {
  const f = [filter('low', 260, 0.8, rate), filter('band', 900, 0.6, rate)];
  return (t) => { const n = hiss(roll); return (f[0](n) * 0.9 + f[1](n) * 0.25) * Math.sin((t / 5) * Math.PI) ** 3; };
});
const pop: Made = over(0.12, (rate, roll) => { const f = filter('band', 1200 + roll() * 900, 1.2, rate); return (t) => f(hiss(roll)) * hit(t, 0, 0.007) * 3; });
const tock: Made = over(1.05, (rate, roll) => { const f = filter('band', 2400, 3, rate); return (t) => f(hiss(roll)) * (hit(t, 0, 0.004) + hit(t, 0.5, 0.005) * 0.7) * 4; });
const creak: Made = over(1.2, (rate, roll) => {
  let turn = 0;
  const base = 70 + roll() * 60;
  return (t) => { turn += (TAU * base * (1 + 0.5 * Math.sin(t * 4) + 0.1 * Math.sin(t * 37))) / rate; return Math.sin(turn) ** 15 * Math.sin((t / 1.2) * Math.PI) ** 2 * 0.6; };
});
const ember: Made = over(0.3, (rate, roll) => { const f = filter('high', 900, 0.7, rate); let k = 0; return (t) => { if (roll() < 0.0009) k = 1; k *= 0.94; return f(hiss(roll) * k) * Math.exp(-t * 6); }; });

const boiler = over(7, (rate, roll) => {
  const [f, fire] = [filter('low', 150, 0.9, rate), filter('band', 520, 0.7, rate)];
  return (t) => { const n = hiss(roll); const breath = 0.6 + 0.4 * Math.sin((TAU * t) / 3); return f(n) * 0.9 * breath + fire(n) * 0.06 * breath + Math.sin(TAU * 50 * t) * 0.05; };
});
const pipe: Made = over(1.4, (rate, roll) => {
  const f = filter('band', 900, 4, rate);
  const hz = 210 + roll() * 190;
  const taps = [0, 0.22 + roll() * 0.08, 0.5 + roll() * 0.2];
  return (t) => { let x = 0; for (const at of taps) x += (Math.sin(TAU * hz * t) + 0.5 * Math.sin(TAU * hz * 2.7 * t) + 0.3 * Math.sin(TAU * hz * 5.2 * t)) * hit(t, at, 0.11) * 0.4 + f(hiss(roll)) * hit(t, at, 0.008); return x; };
});
// What a harbor says when it's asked where the sea is.

const gull: Made = over(1.9, (rate, roll) => {
  const f = filter('band', 2300, 1.3, rate);
  const [calls, hz] = [2 + Math.floor(roll() * 3), 1150 + roll() * 250];
  let turn = 0;
  return (t) => {
    const k = Math.floor(t / 0.42);
    const u = (t % 0.42) / 0.36;
    turn += (TAU * hz * (1 + 0.42 * Math.sin(Math.min(1, u) * Math.PI) - 0.2 * u) * (1 - k * 0.05)) / rate;
    return k < calls && u < 1 ? (Math.sin(turn) + 0.6 * Math.sin(2 * turn) + 0.4 * Math.sin(3 * turn) + f(hiss(roll)) * 0.5) * Math.sin(u * Math.PI) * 0.34 : 0;
  };
});
/** It's lying on its side, out there. It still rings when it can. */
const buoy: Made = over(3.4, (_, roll) => {
  const hz = 610 + roll() * 20;
  const second = 0.5 + roll() * 0.5;
  return (t) => { let x = 0; for (const [k, l, gone] of [[1, 1, 0.9], [2.01, 0.5, 0.6], [2.74, 0.4, 0.3], [4.2, 0.2, 0.14]]) x += Math.sin(TAU * hz * k * t) * l * (hit(t, 0, gone) + hit(t, second, gone) * 0.5); return x * 0.3; };
});
const foghorn: Made = over(3.6, (rate, roll) => {
  const f = filter('low', 420, 0.9, rate);
  return (t) => { const x = ((92 * t) % 1) * 2 - 1 + (((92.7 * t) % 1) * 2 - 1) * 0.7 + hiss(roll) * 0.1; return f(x) * Math.min(1, t / 0.2) * Math.min(1, Math.max(0, 3.1 - t) / 0.5) * (t > 2.6 ? 0.7 : 1) * 0.5; };
});
/** Mud, thinking. */
const blurp: Made = over(0.6, (rate, roll) => {
  const f = filter('low', 500, 1, rate);
  const hz = 90 + roll() * 110;
  return (t) => Math.sin(TAU * hz * t * (1 + 2.6 * t)) * hit(t, 0.01, 0.07) + f(hiss(roll)) * hit(t, 0.07, 0.02) * 0.9 + Math.sin(TAU * hz * 1.9 * t * (1 + 5 * t)) * hit(t, 0.16, 0.03) * 0.5;
});
/** One of whatever lives past where the light stops. */
const whale: Made = over(5.5, (_, roll) => {
  const [low, bend, slow] = [70 + roll() * 40, 0.35 + roll() * 0.5, 0.3 + roll() * 0.4];
  let turn = 0;
  let last = 0;
  return (t) => { const u = t / 5.5; turn += TAU * low * (1 + bend * Math.sin(u * Math.PI * (1 + slow)) ** 2) * (t - last); last = t; return (Math.sin(turn) + 0.45 * Math.sin(2 * turn + 1) + 0.2 * Math.sin(3 * turn)) * Math.sin(u * Math.PI) ** 1.6 * 0.5; };
});
const fizz: Made = over(1.5, (_, roll) => {
  const all = Array.from({ length: 9 }, () => [roll() * 1.1, 380 + roll() * 900, roll()]);
  return (t) => { let x = 0; for (const [at, hz, l] of all) if (t > at) { const u = t - at; x += Math.sin(TAU * hz * (u + 4 * u * u)) * Math.min(1, u / 0.004) * Math.exp(-u * 34) * l; } return x * 0.6; };
});
const simmer = over(6, (rate, roll) => {
  const [f, hob] = [filter('low', 320, 0.7, rate), filter('band', 1900, 0.6, rate)];
  const lids = Array.from({ length: 26 }, () => [roll() * 6, 190 + roll() * 260, 0.3 + roll() * 0.7]);
  return (t) => { let x = f(hiss(roll)) * 0.16 + hob(hiss(roll)) * 0.03; for (const [at, hz, l] of lids) if (t > at && t < at + 0.2) { const u = t - at; x += Math.sin(TAU * hz * u * (1 + 5 * u)) * hit(t, at, 0.03) * l * 0.22; } return x; };
});
/** Three machines, waiting for a token. */
const machines = over(7, (rate, roll) => {
  const f = filter('low', 420, 0.7, rate);
  const notes = [523, 659, 784, 1047, 784, 659];
  return (t) => {
    const k = Math.floor(t * 6);
    const tune = k % 36 < 6 ? ((notes[k % 6] * t) % 1 < 0.25 ? 1 : -1) * 0.035 : 0;
    const other = (k + 17) % 42 < 3 ? Math.sin(TAU * (1300 - 260 * ((k + 17) % 42)) * t) * 0.04 : 0;
    return (Math.sin(TAU * 60 * t) + 0.5 * Math.sin(TAU * 180 * t)) * 0.08 + f(hiss(roll)) * 0.12 + tune + other;
  };
});
/** Gears that have carried a light round since before anybody was counting. */
const gears = over(9, (rate, roll) => {
  const [air, tooth, low] = [filter('band', 520, 2.4, rate), filter('band', 1900, 2.2, rate), filter('low', 190, 0.8, rate)];
  return (t) => { const n = hiss(roll); const gust = 0.5 + 0.5 * Math.sin((TAU * t) / 8); return air(n) * (0.12 + 0.4 * gust ** 2) + low(n) * 0.24 + tooth(n) * Math.exp(-((t * 2) % 1) * 60) * 0.7 + Math.sin(TAU * 47 * t) * 0.05; };
});
const pressure = over(9, (rate, roll) => {
  const [a, b] = [filter('low', 130, 0.9, rate), filter('band', 340, 1.2, rate)];
  return (t) => { const n = hiss(roll); const slow = Math.sin((TAU * t) / 8); return a(n) * (1 + 0.3 * slow) + b(n) * (0.14 + 0.08 * slow) + Math.sin(TAU * 44 * t) * 0.07; };
});
/** You know the sound. This is where it comes from. */
const inside = over(9, (rate, roll) => {
  const f = [310, 620, 1180].map((hz) => filter('band', hz, 3.4, rate));
  return (t) => { const n = hiss(roll); const e = 0.55 + 0.45 * Math.sin((TAU * t) / 4); return (f[0](n) * 0.9 + f[1](n) * 0.7 * e + f[2](n) * 0.5 * e ** 3) * (0.5 + e); };
});
/** A fountain, a long way down to the sea, and one cricket who isn't sure. */
const basinAir = over(9, (rate, roll) => {
  const [sea, spray, low] = [filter('band', 520, 0.5, rate), filter('band', 2500, 0.8, rate), filter('low', 260, 0.7, rate)];
  const drops = Array.from({ length: 70 }, () => [roll() * 9, 620 + roll() * 1200, 0.2 + roll() * 0.8]);
  return (t) => {
    const n = hiss(roll);
    const swell = 0.5 + 0.5 * Math.sin((TAU * t) / 8);
    let x = sea(n) * 0.2 * swell ** 2 + low(n) * 0.2 + spray(n) * 0.05;
    for (const [at, hz, l] of drops) if (t > at && t < at + 0.1) { const u = t - at; x += Math.sin(TAU * hz * u * (1 + 4 * u)) * hit(t, at, 0.02) * l * 0.12; }
    const k = (t % 2) / 0.05; if (k < 3) x += Math.sin(TAU * 4300 * t) * Math.sin((k % 1) * Math.PI) ** 2 * 0.03;
    return x;
  };
});
const nightAir = over(7, (rate, roll) => {
  const all = Array.from({ length: 4 }, () => ({ hz: 3500 + roll() * 900, wait: 0.9 + roll() * 0.9, p: roll(), loud: 0.05 + roll() * 0.1 }));
  const [leaves, low] = [filter('band', 3000, 0.5, rate), filter('low', 340, 0.6, rate)];
  return (t) => {
    const n = hiss(roll);
    let x = leaves(n) * (0.07 + 0.05 * Math.sin((TAU * t) / 3)) + low(n) * 0.14;
    for (const c of all) { const u = ((t / c.wait + c.p) % 1) * c.wait; const k = u / 0.05; if (k < 3) x += Math.sin(TAU * c.hz * t) * Math.sin((k % 1) * Math.PI) ** 2 * c.loud; }
    return x;
  };
});
/** A bowl of coals that are keeping somebody's place. */
const hearth = over(7, (rate, roll) => {
  const [f, g] = [filter('low', 300, 0.8, rate), filter('high', 1400, 0.7, rate)];
  let k = 0;
  return (t) => { const n = hiss(roll); if (roll() < 0.00016) k = 0.4 + roll() * 0.6; k *= 0.95; return f(n) * (0.3 + 0.08 * Math.sin(TAU * t * 1.5)) + g(n * k) * 0.9; };
});
/** The whole room is a bowl, and somebody ran a finger round it once. */
const bowl = over(9, (rate, roll) => {
  const f = filter('low', 150, 0.8, rate);
  return (t) => { const slow = Math.sin((TAU * t) / 8); return f(hiss(roll)) * 0.5 + (Math.sin(TAU * 73.5 * t) * (0.1 + 0.03 * slow) + Math.sin(TAU * 147.25 * t) * 0.05 * (1 - slow) + Math.sin(TAU * 220.5 * t) * 0.02 * (1 + slow)); };
});
/** Somebody else's bell, over the water. There isn't anybody else. */
const farBell: Made = over(4, () => (t) => { let x = 0; for (const [k, l, gone] of [[0.5, 0.6, 1.5], [1, 1, 1], [1.2, 0.5, 0.8], [2, 0.4, 0.4]]) x += Math.sin(TAU * 294 * k * t) * l * hit(t, 0.01, gone); return x * 0.3; });
const glint: Made = (rate, seed) => { const roll = chance(seed); return chime(...Array.from({ length: 3 }, (_, i): [number, number] => [i * 0.19 + roll() * 0.1, [1175, 1397, 1760, 2093, 2349][Math.floor(roll() * 5)]]))(rate, seed); };
/** One string of the harp, when the wind leans on it. */
const string: Made = over(3.4, (_, roll) => {
  const hz = [294, 349, 440, 587][Math.floor(roll() * 4)];
  return (t) => { const e = Math.sin((t / 3.4) * Math.PI) ** 2; return (Math.sin(TAU * hz * t) + 0.6 * e * Math.sin(TAU * hz * 2 * t) + 0.4 * e * e * Math.sin(TAU * hz * 3 * t)) * e * 0.4; };
});
/** There, and back, and a beat to push it home. */
const loom: Made = over(1.5, (rate, roll) => {
  const [slide, knock] = [filter('band', 1900, 0.9, rate), filter('band', 520, 1.8, rate)];
  return (t) => { const n = hiss(roll); const go = (at: number) => (t > at && t < at + 0.16 ? Math.sin(((t - at) / 0.16) * Math.PI) : 0); return slide(n) * (go(0) + go(0.75)) * 0.5 + knock(n) * (hit(t, 0.17, 0.014) + hit(t, 0.92, 0.014) + hit(t, 0.42, 0.03) * 1.5 + hit(t, 1.17, 0.03) * 1.5) * 2; };
});
const page: Made = over(0.6, (rate, roll) => { const f = filter('band', 3100, 0.6, rate); return (t) => f(hiss(roll)) * (Math.sin(Math.min(1, t / 0.45) * Math.PI) ** 2 * (0.5 + 0.5 * Math.sin(t * 90) ** 2) + hit(t, 0.45, 0.02) * 1.2) * 0.9; });
const tinkle: Made = (rate, seed) => { const roll = chance(seed); return chime(...Array.from({ length: 4 }, (_, i): [number, number] => [i * 0.13 + roll() * 0.08, [1319, 1568, 1976, 2349, 2637][Math.floor(roll() * 5)]]))(rate, seed); };

export const places: Record<string, Place> = {
  /** The screen is a very large wall a long way off, and gives every loud noise back once. */
  outdoors: { bed: round(crickets, 6), loud: 0.5, wet: 0.12, echo: { seconds: 0.9, dark: 0.55, before: 0.03, slaps: [[0.17, 0.5], [0.34, 0.16]] }, strays: [{ make: owl, every: [22, 55], loud: 0.13 }, { make: car, every: [14, 40], loud: 0.22 }] },
  snackBar: { bed: round(icebox, 4), loud: 0.4, wet: 0.16, echo: { seconds: 0.55, dark: 0.1, before: 0.006 }, strays: [{ make: pop, every: [0.4, 5], loud: 0.12 }] },
  restroom: { bed: round(pipes, 4), loud: 0.4, wet: 0.38, echo: { seconds: 1.5, dark: 0, before: 0.009 }, strays: [{ make: drip, every: [1.1, 3.4], loud: 0.3 }] },
  booth: { bed: round(fan, 4), loud: 0.42, wet: 0.12, echo: { seconds: 0.3, dark: 0.4, before: 0.004 }, strays: [{ make: creak, every: [12, 30], loud: 0.1 }] },
  behind: { bed: round(wind(330, 0.9), 8), loud: 0.45, wet: 0.2, echo: { seconds: 1.1, dark: 0.6, before: 0.012, slaps: [[0.05, 0.4]] }, strays: [{ make: creak, every: [6, 18], loud: 0.2 }] },
  tomb: { bed: round(wind(170, 1.2), 8), loud: 0.45, wet: 0.42, echo: { seconds: 3.2, dark: 0.45, before: 0.024 }, strays: [{ make: ember, every: [0.3, 1.4], loud: 0.2 }, { make: drip, every: [7, 19], loud: 0.15 }] },
  car: { bed: round(crickets, 6), loud: 0.14, wet: 0.08, echo: { seconds: 0.12, dark: 0.6, before: 0.002 } },
  house: { bed: round(icebox, 4), loud: 0.18, wet: 0.14, echo: { seconds: 0.45, dark: 0.5, before: 0.005 }, strays: [{ make: tock, every: [1, 1], loud: 0.1 }] },
  scullery: { bed: round(icebox, 4), loud: 0.34, wet: 0.2, echo: { seconds: 0.6, dark: 0.15, before: 0.006 }, strays: [{ make: drip, every: [2, 6], loud: 0.16 }, { make: pipe, every: [14, 40], loud: 0.1 }] },
  /** The wind has been trying to get in since it was built. */
  attic: { bed: round(wind(260, 0.8), 8), loud: 0.34, wet: 0.16, echo: { seconds: 0.5, dark: 0.55, before: 0.006 }, strays: [{ make: creak, every: [5, 16], loud: 0.24 }] },
  cellar: { bed: round(boiler, 6), loud: 0.45, wet: 0.34, echo: { seconds: 1.7, dark: 0.35, before: 0.014 }, strays: [{ make: drip, every: [1.4, 5], loud: 0.24 }, { make: pipe, every: [8, 24], loud: 0.2 }] },
  /** There ought to be waves. That's what's wrong with it. */
  pier: { bed: round(wind(290, 0.8), 8), loud: 0.42, wet: 0.14, echo: { seconds: 1.2, dark: 0.55, before: 0.04, slaps: [[0.24, 0.3]] }, strays: [{ make: gull, every: [14, 36], loud: 0.09 }, { make: buoy, every: [11, 26], loud: 0.09 }, { make: creak, every: [8, 20], loud: 0.16 }, { make: foghorn, every: [50, 110], loud: 0.1 }] },
  street: { bed: round(wind(360, 0.6), 8), loud: 0.34, wet: 0.2, echo: { seconds: 0.9, dark: 0.45, before: 0.014, slaps: [[0.07, 0.4], [0.13, 0.2]] }, strays: [{ make: creak, every: [7, 18], loud: 0.15 }, { make: gull, every: [24, 60], loud: 0.06 }, { make: buoy, every: [22, 48], loud: 0.05 }] },
  chowder: { bed: round(simmer, 5), loud: 0.5, wet: 0.14, echo: { seconds: 0.4, dark: 0.45, before: 0.005 }, strays: [{ make: pop, every: [4, 12], loud: 0.06 }, { make: creak, every: [16, 40], loud: 0.1 }] },
  shop: { bed: round(icebox, 4), loud: 0.16, wet: 0.13, echo: { seconds: 0.4, dark: 0.5, before: 0.005 }, strays: [{ make: tock, every: [1, 1], loud: 0.09 }, { make: tinkle, every: [12, 34], loud: 0.05 }, { make: creak, every: [18, 44], loud: 0.1 }] },
  office: { bed: round(fan, 4), loud: 0.2, wet: 0.16, echo: { seconds: 0.5, dark: 0.4, before: 0.006 }, strays: [{ make: tock, every: [1, 1], loud: 0.12 }, { make: pipe, every: [20, 50], loud: 0.08 }] },
  arcade: { bed: round(machines, 6), loud: 0.5, wet: 0.2, echo: { seconds: 0.7, dark: 0.2, before: 0.007 }, strays: [{ make: ember, every: [5, 16], loud: 0.1 }] },
  lighthouse: { bed: round(gears, 8), loud: 0.5, wet: 0.36, echo: { seconds: 2.1, dark: 0.3, before: 0.016 }, strays: [{ make: creak, every: [6, 18], loud: 0.16 }, { make: foghorn, every: [30, 70], loud: 0.16 }, { make: gull, every: [20, 50], loud: 0.06 }] },
  floor: { bed: round(wind(200, 0.9), 8), loud: 0.4, wet: 0.24, echo: { seconds: 1.8, dark: 0.6, before: 0.05, slaps: [[0.31, 0.3]] }, strays: [{ make: drip, every: [1, 4], loud: 0.16 }, { make: blurp, every: [3, 9], loud: 0.24 }, { make: creak, every: [9, 24], loud: 0.24 }, { make: gull, every: [30, 80], loud: 0.04 }] },
  deep: { bed: round(pressure, 8), loud: 0.5, wet: 0.4, echo: { seconds: 3, dark: 0.55, before: 0.06 }, strays: [{ make: whale, every: [14, 34], loud: 0.2 }, { make: blurp, every: [4, 11], loud: 0.2 }, { make: drip, every: [2, 7], loud: 0.14 }] },
  under: { bed: round(pressure, 8), loud: 0.6, wet: 0.3, echo: { seconds: 2.4, dark: 0.8, before: 0.01 }, strays: [{ make: fizz, every: [1.5, 6], loud: 0.2 }, { make: whale, every: [12, 30], loud: 0.16 }] },
  globe: { bed: round(wind(620, 0.4), 8), loud: 0.3, wet: 0.5, echo: { seconds: 1.4, dark: 0, before: 0.004, slaps: [[0.012, 0.6], [0.024, 0.4]] }, strays: [{ make: tinkle, every: [3, 9], loud: 0.1 }] },
  shell: { bed: round(inside, 8), loud: 0.5, wet: 0.6, echo: { seconds: 3.6, dark: 0.3, before: 0.03, slaps: [[0.16, 0.5], [0.32, 0.35], [0.48, 0.25]] }, strays: [{ make: drip, every: [2, 6], loud: 0.16 }] },
  /** The Abbey, where it has been the same evening for some time. Out of doors, that's the sea, a fountain, and something small in the grass. */
  cloister: { bed: round(basinAir, 8), loud: 0.42, wet: 0.16, echo: { seconds: 1.3, dark: 0.5, before: 0.02, slaps: [[0.09, 0.35], [0.17, 0.16]] }, strays: [{ make: owl, every: [26, 60], loud: 0.08 }, { make: farBell, every: [30, 70], loud: 0.1 }, { make: creak, every: [18, 46], loud: 0.08 }] },
  nave: { bed: round(wind(150, 0.7), 8), loud: 0.26, wet: 0.44, echo: { seconds: 4.4, dark: 0.35, before: 0.036, slaps: [[0.06, 0.2]] }, strays: [{ make: ember, every: [0.6, 3], loud: 0.1 }, { make: creak, every: [16, 40], loud: 0.1 }, { make: drip, every: [14, 34], loud: 0.06 }] },
  garden: { bed: round(nightAir, 6), loud: 0.34, wet: 0.13, echo: { seconds: 0.9, dark: 0.6, before: 0.012 }, strays: [{ make: drip, every: [2, 7], loud: 0.14 }, { make: glint, every: [5, 15], loud: 0.06 }, { make: owl, every: [24, 58], loud: 0.1 }, { make: blurp, every: [12, 30], loud: 0.06 }] },
  belfry: { bed: round(wind(390, 0.7), 8), loud: 0.4, wet: 0.24, echo: { seconds: 1.6, dark: 0.4, before: 0.016, slaps: [[0.05, 0.3]] }, strays: [{ make: string, every: [6, 17], loud: 0.16 }, { make: creak, every: [7, 20], loud: 0.16 }, { make: gull, every: [34, 80], loud: 0.03 }] },
  scriptorium: { bed: round(hearth, 6), loud: 0.4, wet: 0.18, echo: { seconds: 0.9, dark: 0.55, before: 0.008 }, strays: [{ make: loom, every: [5, 14], loud: 0.12 }, { make: page, every: [7, 22], loud: 0.1 }, { make: creak, every: [20, 46], loud: 0.1 }] },
  sanctum: { bed: round(bowl, 8), loud: 0.4, wet: 0.5, echo: { seconds: 5, dark: 0.3, before: 0.05, slaps: [[0.21, 0.35], [0.43, 0.2]] }, strays: [{ make: drip, every: [2, 7], loud: 0.16 }, { make: glint, every: [7, 20], loud: 0.06 }, { make: whale, every: [30, 70], loud: 0.05 }] },
};
