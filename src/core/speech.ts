/**
 * Says lines out loud the way a home computer of 1982 would: three plain waves that start over at every buzz of the voice, in sixteen
 * volume steps, played by a PC speaker that only knows in and out. The browser and the ScummVM export both use it.
 */
import type { Voice } from '../format/types.ts';
import { type Lexicon, POSE_MS, type Pose, type Speaker, perform } from './phonetics.ts';
import { RATE } from './synth.ts';

/** Samples a second the computer manages, and how often the speaker can flick. */
const COMPUTER = 7350;
const SPEAKER = 44100;
/** Loudest speech gets, leaving room for music. */
const PEAK = 0.8;
/** It only reads its instructions every so many poses, so the voice moves in small jumps. */
const POSES_PER_LOOK = 3;
const STEPS = 15;

/** Something that talks without anybody there: the stolen speaker, the well, the telephone. */
export const NOBODY: Speaker = { hz: 100, size: 1, pace: 1.35, swing: 0.3, breath: 0.35 };

/** How somebody talks, worked out from how they babble unless their voice says otherwise. */
export function speakerOf({ pitch, spread, rasp = 0, speech }: Voice): Speaker {
  // Babble covers four octaves. People don't, so meet in the middle.
  const hz = speech?.hz ?? 110 * 2 ** ((pitch - 45) / 24);
  const usual: Speaker = { hz, size: Math.min(1.18, Math.max(0.9, 1 + (hz - 125) * 0.0014)), pace: 1, swing: Math.min(1.6, 0.3 + spread * 0.25), breath: rasp * 0.7 };
  return { ...usual, ...speech };
}

function crackle(): () => number {
  let bits = 0xace1;
  return () => {
    bits ^= bits << 13;
    bits ^= bits >>> 17;
    bits ^= bits << 5;
    return (bits | 0) / 2 ** 31;
  };
}

/** Noise around one pitch, about as loud whatever that is. */
function hisser(): (hz: number, width: number) => number {
  const noise = crackle();
  let [y1, y2] = [0, 0];
  return (hz, width) => {
    const f = Math.min(hz, COMPUTER * 0.44);
    const r = Math.exp((-Math.PI * Math.min(width, COMPUTER * 0.4)) / COMPUTER);
    const turn = (2 * Math.PI * f) / COMPUTER;
    const y = noise() + 2 * r * Math.cos(turn) * y1 - r * r * y2;
    const out = y - y1;
    [y1, y2] = [y, y1];
    const level = Math.sqrt((1 - r * r) * (1 + r * r - 2 * r * r * Math.cos(2 * turn))) / Math.sqrt(1 + r * r);
    return ((out * level) / (2 * Math.sin(turn / 2))) * 1.7;
  };
}

/** The computer's side: one number from -1 to 1 for each tick of its clock. */
function compute(poses: Pose[]): Float64Array {
  const out = new Float64Array(Math.ceil((poses.length * POSE_MS * COMPUTER) / 1000));
  const hiss = hisser();
  const noise = crackle();
  let phase = 0;
  let since = 0;
  for (let i = 0; i < out.length; i++) {
    const at = Math.min(poses.length - 1, Math.floor((i * 1000) / COMPUTER / POSE_MS));
    const { mouth, hz, nasal, hiss: [, middle, width] } = poses[at - (at % POSES_PER_LOOK)];
    const { voice, breath, hiss: [level] } = poses[at];
    phase += hz / COMPUTER;
    since += 1 / COMPUTER;
    if (phase >= 1) {
      phase -= 1;
      since = 0;
    }
    const [a, b, c] = mouth.map((f) => Math.sin(2 * Math.PI * f * since));
    const open = nasal ? 0.35 : 1;
    const hollow = 0.62 * a + 0.42 * open * b;
    const buzz = (hollow + 0.16 * open * Math.sign(c)) * Math.exp(-since * 100) * voice * 0.62;
    const sum = buzz + noise() * hollow * breath * 0.9 + Math.sign(hiss(middle, width)) * level * 0.55;
    out[i] = Math.round((Math.max(-1, Math.min(1, sum)) + 1) * STEPS / 2) / STEPS * 2 - 1;
  }
  return out;
}

/** Brings quiet and loud lines to the same level, going by their louder half. */
function level(samples: Float64Array): void {
  const middle = samples.reduce((a, b) => a + b, 0) / samples.length;
  const power = samples.map((x) => (x - middle) ** 2).sort();
  const loud = power.subarray(power.length >> 1);
  const gain = 0.21 / Math.sqrt(loud.reduce((a, b) => a + b, 0) / loud.length || 1);
  samples.forEach((x, i) => { samples[i] = Math.tanh((x - middle) * gain); });
}

/** The speaker's side. It is either in or out, so it flicks back and forth quickly, and the cone smooths that into sound. */
function click(samples: Float64Array, every: number): Uint8Array {
  const hold = SPEAKER / COMPUTER;
  const out = new Uint8Array(Math.floor((samples.length * hold) / every));
  // Too small for low notes. `owed` is how far the cone is from where it should be.
  let [low, owed, cone, air, sum] = [0, 0, 0, 0, 0];
  for (let i = 0; i < out.length * every; i++) {
    const x = samples[Math.floor(i / hold)];
    low += (x - low) * 0.06;
    owed += (x - low) * 1.5;
    const flick = owed > 0 ? 1 : -1;
    owed = Math.max(-2, Math.min(2, owed - flick));
    cone += (flick - cone) * 0.42;
    air += (cone - air) * 0.42;
    sum += air;
    if (i % every === every - 1) {
      out[(i - every + 1) / every] = Math.round(128 + 127 * PEAK * Math.max(-1, Math.min(1, sum / every)));
      sum = 0;
    }
  }
  return out;
}

/** A line as 8-bit samples, `rate` of them a second. Nothing, if there are no words in it. */
export function renderSpeech(text: string, who: Speaker, lexicon: Lexicon, rate: typeof RATE | 11025 = RATE): Uint8Array {
  if (!/[a-z\d]/i.test(text.replace(/\*[^*]*\*/g, ''))) return new Uint8Array();
  const samples = compute(perform(text, lexicon, who));
  level(samples);
  return click(samples, SPEAKER / rate);
}
