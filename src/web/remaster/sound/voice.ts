/**
 * Speaks with a modeled throat, instead of a computer's idea of one: folds that open and close a little differently every time, five resonances
 * in a row for the mouth, a separate path for hisses and pops, and a nose. After Klatt, "Software for a cascade/parallel formant synthesizer"
 * (1980). What to say, and when, still comes from core/phonetics.ts, so everybody says everything the way they always did.
 */
import { type Lexicon, POSE_MS, type Pose, type Speaker, perform } from '../../../core/phonetics.ts';
import { chance } from '../brush.ts';

/** Samples a second. The top of an S is at about 9000, so this is plenty. */
export const VOICE_RATE = 24000;

export interface Throat {
  /** How roughly the folds meet: every buzz a little early or late, louder or softer. */
  rough?: number;
  /** How gently they close, from 0 for a pressed voice to 1 for a sigh. */
  soft?: number;
  /** A shake in the pitch, in semitones, and how fast. */
  shake?: [semitones: number, hz: number];
  /** Every other buzz weaker: a growl, or something that has been dead a while. */
  growl?: number;
  /** Raises the voice's edge. */
  bright?: number;
  /** Cut off above this, as from behind a door or out of a small speaker. */
  muffled?: number;
  thin?: number;
}

/** Two poles: one resonance of the mouth. Unity gain at the bottom, so that they can stand in a row. */
class Pole {
  private a = 0; private b = 0; private c = 0; private y1 = 0; private y2 = 0;
  set(hz: number, width: number): this {
    const f = Math.min(hz, VOICE_RATE * 0.46);
    const r = Math.exp((-Math.PI * width) / VOICE_RATE);
    this.c = -r * r;
    this.b = 2 * r * Math.cos((2 * Math.PI * f) / VOICE_RATE);
    this.a = 1 - this.b - this.c;
    return this;
  }
  run(x: number): number {
    const y = this.a * x + this.b * this.y1 + this.c * this.y2;
    this.y2 = this.y1;
    return (this.y1 = y);
  }
}
/** The opposite: what a side branch, such as a nose, takes away. */
class Zero {
  private a = 1; private b = 0; private c = 0; private x1 = 0; private x2 = 0;
  set(hz: number, width: number): this {
    const r = Math.exp((-Math.PI * width) / VOICE_RATE);
    const c = -r * r;
    const b = 2 * r * Math.cos((2 * Math.PI * hz) / VOICE_RATE);
    const a = 1 - b - c;
    [this.a, this.b, this.c] = [1 / a, -b / a, -c / a];
    return this;
  }
  run(x: number): number {
    const y = this.a * x + this.b * this.x1 + this.c * this.x2;
    this.x2 = this.x1;
    this.x1 = x;
    return y;
  }
}
/** A band of noise, about as loud whatever its pitch. */
class Band {
  private a = 0; private b = 0; private c = 0; private y1 = 0; private y2 = 0; private x1 = 0; private x2 = 0;
  set(hz: number, width: number): this {
    const w = (2 * Math.PI * Math.min(hz, VOICE_RATE * 0.45)) / VOICE_RATE;
    const alpha = Math.sin(w) * Math.sinh((Math.log(2) / 2) * Math.min(3, width / hz * 1.44) * (w / Math.sin(w)));
    this.a = alpha / (1 + alpha);
    this.b = (2 * Math.cos(w)) / (1 + alpha);
    this.c = -(1 - alpha) / (1 + alpha);
    return this;
  }
  run(x: number): number {
    const y = this.a * (x - this.x2) + this.b * this.y1 + this.c * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1;
    return (this.y1 = y);
  }
}

export interface Spoken {
  samples: Float32Array;
  /** For lips to follow: one every POSE_MS. */
  poses: Pose[];
}

/** A line, out loud. Null if there are no words in it. */
export function say(text: string, who: Speaker, lexicon: Lexicon, throat: Throat = {}): Spoken | null {
  if (!/[a-z\d]/i.test(text.replace(/\*[^*]*\*/g, ''))) return null;
  const poses = perform(text, lexicon, who);
  const { rough = 0.25, soft = 0.35, shake = [0.12, 5.1], growl = 0, bright = 0, muffled, thin } = throat;
  const roll = chance([...text].reduce((n, c) => (n * 33 + c.charCodeAt(0)) | 0, 5));
  const noise = () => roll() * 2 - 1;
  const out = new Float32Array(Math.ceil((poses.length * POSE_MS * VOICE_RATE) / 1000));

  const mouth = [new Pole(), new Pole(), new Pole(), new Pole(), new Pole()];
  const [nose, gap] = [new Pole().set(280, 100), new Zero()];
  const [sharp, wide, low] = [new Band(), new Band(), new Band()];
  const chest = new Pole();
  const { size } = who;
  mouth[3].set(3500 * size, 260);
  mouth[4].set(4450 * size, 320);

  // Everything the throat is told changes smoothly, about as fast as flesh can.
  let [f1, f2, f3, hz, voice, breath, hiss, nasal] = [500 * size, 1500 * size, 2500 * size, who.hz, 0, 0, 0, 0];
  let [phase, gain, odd, length, before, tilt, close] = [0, 1, false, 1, 0, 0, 0];
  const STEP = 24;
  let [hissHz, hissWidth] = [3000, 1000];
  let [dc1, dc2, m1, m2, h1, h2] = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < out.length; i++) {
    const t = i / VOICE_RATE;
    if (i % STEP === 0) {
      const at = (t * 1000) / POSE_MS;
      const k = Math.min(poses.length - 1, Math.floor(at));
      const [p, q, part] = [poses[k], poses[Math.min(poses.length - 1, k + 1)], at - Math.floor(at)];
      const between = (a: number, b: number) => a + (b - a) * part;
      const ease = 0.24;
      f1 += (between(p.mouth[0], q.mouth[0]) - f1) * ease;
      f2 += (between(p.mouth[1], q.mouth[1]) - f2) * ease;
      f3 += (between(p.mouth[2], q.mouth[2]) - f3) * ease;
      hz += (between(p.hz, q.hz) - hz) * 0.08;
      voice += (p.voice - voice) * 0.22;
      breath += (p.breath - breath) * 0.25;
      nasal += ((p.nasal ? 1 : 0) - nasal) * 0.2;
      // Pops are sudden. Hisses swell.
      const [level, middle, width] = p.hiss;
      hiss += (level - hiss) * (level > hiss ? (p.closed ? 1 : 0.5) : 0.35);
      if (level > 0.01) [hissHz, hissWidth] = [middle, width];
      close = p.closed ? 1 : 0;
      // An open throat between the folds widens the lowest resonance.
      const sigh = Math.min(1, breath * 1.6);
      mouth[0].set(Math.max(180, f1), 62 + f1 * 0.045 + sigh * 90 + nasal * 60);
      mouth[1].set(f2, 74 + f2 * 0.017 + sigh * 40 + nasal * 60);
      mouth[2].set(Math.max(f3, f2 + 180), 110 + f3 * 0.018);
      gap.set(280 + nasal * (f2 > 1700 ? 620 : f2 > 1250 ? 440 : 320), 100 + nasal * 20);
      // Teeth make two peaks out of a hiss, not one.
      const s = hissHz > 3400;
      sharp.set(hissHz * (s ? 1.12 : 1) * (0.93 + 0.07 * size), hissWidth * 1.1);
      wide.set(s ? 7600 : hissHz * 1.75, s ? 3600 : 2200);
      low.set(Math.max(900, f2), 260);
      chest.set(150, 220);
    }
    // The folds: open slowly, close quickly, and shut for the rest of the round.
    if (phase >= 1) {
      phase -= 1;
      odd = !odd;
      length = 1 + noise() * 0.018 * rough;
      gain = (1 + noise() * 0.16 * rough) * (odd ? 1 - growl * 0.55 : 1);
    }
    const flutter = 1 + 0.004 * (Math.sin(2 * Math.PI * 12.7 * t) + Math.sin(2 * Math.PI * 7.1 * t) + Math.sin(2 * Math.PI * 4.7 * t)) / 1.5;
    const wobble = 2 ** ((shake[0] * Math.sin(2 * Math.PI * shake[1] * t)) / 12);
    phase += (hz * flutter * wobble * length) / VOICE_RATE;
    const open = 0.52 + soft * 0.2;
    const u = phase / open;
    const flow = u < 1 ? (u < 0.7 ? 0.5 * (1 - Math.cos((Math.PI * u) / 0.7)) : Math.cos((Math.PI / 2) * ((u - 0.7) / 0.3))) : 0;
    // What reaches the mouth is how fast the flow changes.
    const slope = (flow - before) * (VOICE_RATE / Math.max(60, hz)) * 0.055;
    before = flow;
    const dull = 0.28 + soft * 0.42 + (voice < 0.5 ? 0.12 : 0) - bright * 0.15;
    tilt += (slope - tilt) * (1 - dull);
    const air = noise() * (u < 1 ? 1 : 0.45);
    let x = tilt * gain * voice + air * (breath * 0.2 + voice * (0.006 + soft * 0.014));
    // The mouth, from the back to the front.
    x = nasal > 0.02 ? x * (1 - nasal) + nose.run(gap.run(x)) * nasal * 0.8 : (nose.run(gap.run(x)), x);
    let y = x;
    for (let n = 4; n >= 0; n--) y = mouth[n].run(y);
    // Held behind closed lips, a voice is only a murmur.
    y = y * (close ? 0.4 : 1) + chest.run(x) * 0.12;
    const spit = noise();
    const teeth = hiss > 0.002 ? (sharp.run(spit) * 1.5 + wide.run(spit) * (hissHz > 3400 ? 0.8 : 0.4) + low.run(spit) * 0.12) * hiss * (voice > 0.2 ? 0.55 + 0.45 * flow : 1) : (sharp.run(0), wide.run(0), low.run(0), 0);
    let z = y * 1.0 + teeth * 0.62;
    if (thin) { h1 += (z - h1) * Math.min(1, (2 * Math.PI * thin) / VOICE_RATE); h2 += (z - h1 - h2) * Math.min(1, (2 * Math.PI * thin) / VOICE_RATE); z = z - h1 - h2; }
    if (muffled) { const c = Math.min(1, (2 * Math.PI * muffled) / VOICE_RATE); m1 += (z - m1) * c; m2 += (m1 - m2) * c; z = m2; }
    // No voice has a middle anywhere but at nothing.
    dc2 = z - dc1 + 0.995 * dc2;
    dc1 = z;
    out[i] = dc2;
  }
  even(out);
  return { samples: out, poses };
}

/** Every line about as loud as every other, and quiet ends of sentences lifted a little, as an engineer riding a fader would. */
function even(s: Float32Array): void {
  const block = VOICE_RATE / 50;
  const powers: number[] = [];
  for (let i = 0; i < s.length; i += block) {
    let sum = 0;
    const end = Math.min(s.length, i + block);
    for (let j = i; j < end; j++) sum += s[j] * s[j];
    powers.push(Math.sqrt(sum / (end - i)));
  }
  const loud = powers.toSorted((a, b) => a - b)[Math.floor(powers.length * 0.82)] || 1;
  let level = 1;
  for (let i = 0; i < s.length; i++) {
    const k = i / block;
    const p = powers[Math.min(powers.length - 1, Math.round(k))] / loud;
    const want = p > 0.12 ? Math.min(1.7, p ** -0.4) : 1;
    level += (want - level) * 0.0012;
    s[i] = Math.tanh((s[i] / loud) * 0.21 * level * 1.15) * 0.92;
  }
  for (let i = 0; i < Math.min(200, s.length); i++) { s[i] *= i / 200; s[s.length - 1 - i] *= i / 200; }
}

/** What lips do for a pose, for the picture. */
export function lips({ mouth: [f1, f2], voice, closed, hiss }: Pose, size: number): { open: number; wide: number } {
  if (closed) return { open: 0, wide: 0 };
  const open = Math.max(0, Math.min(1, ((f1 / size - 270) / 430) * Math.min(1, voice * 1.4 + 0.12)));
  return { open: hiss[0] > 0.05 ? Math.max(0.12, open * 0.4) : open, wide: Math.max(-1, Math.min(1, (f2 / size - 1450) / 650)) };
}
