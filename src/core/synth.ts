/**
 * A small sound chip in the spirit of the C64's SID. It turns the notes and voices in a game file into
 * 8-bit samples. The browser player and the ScummVM export both play these samples, so they sound the same.
 */
import { TICKS_PER_FRAME } from '../format/screen.ts';
import type { Instrument, Tune, Voice } from '../format/types.ts';

/** Samples per second. ScummVM plays exactly this rate for VOC rate byte 0xD3. */
export const RATE = 22050;
/** Loudest a tune or a spoken blip gets, leaving room for both at once. */
const MUSIC_PEAK = 0.5;
const VOICE_PEAK = 0.4;

/** Seconds a note takes to fade once let go, unless its part says otherwise. */
const RELEASE = 0.06;

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Chords are played the C64 way: one voice running through the notes too fast to hear them apart. */
const CHORDS: Record<string, number[]> = { M: [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], d: [0, 3, 6] };
const DRUMS = ['kick', 'snare', 'hat', 'dum', 'tek'];

export type Note = { start: number; steps: number } & ({ pitch: number; chord: number[] } | { drum: string });

/** Reads a line of notes. Throws with a readable message on anything it doesn't know. */
export function readNotes(line: string): { notes: Note[]; steps: number } {
  const notes: Note[] = [];
  let ringing = false;
  let steps = 0;
  for (const word of line.split(/[\s|]+/).filter(Boolean)) {
    if (word === '-') {
      if (!ringing) throw new Error('"-" has no note to hold');
      notes.at(-1)!.steps++;
    } else if (word === '.') ringing = false;
    else {
      if (DRUMS.includes(word)) notes.push({ start: steps, steps: 1, drum: word });
      else {
        const [, letter, accidental, octave, chord] = /^([A-G])([#b]?)([1-7])([Mm7d]?)$/.exec(word) ?? [];
        if (!letter) throw new Error(`"${word}" isn't a note`);
        const pitch = 12 * (Number(octave) + 1) + SEMITONES[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
        notes.push({ start: steps, steps: 1, pitch, chord: chord ? CHORDS[chord] : [0] });
      }
      ringing = true;
    }
    steps++;
  }
  return { notes, steps };
}

export const tuneSteps = (tune: Tune): number => readNotes(tune.parts[0].notes).steps;
/** How many game frames until a tune comes round again. */
export const tuneFrames = (tune: Tune): number => (tuneSteps(tune) * tune.step) / TICKS_PER_FRAME;

const hertz = (pitch: number): number => 440 * 2 ** ((pitch - 69) / 12);

/** The same crackle every time, so a tune is always the same file. */
function noise(): () => number {
  let bits = 0x7ffff8;
  return () => {
    bits = ((bits << 1) | (((bits >> 22) ^ (bits >> 17)) & 1)) & 0x7fffff;
    return (bits & 0xffff) / 0x8000 - 1;
  };
}

/** Rounds off the corner where a wave jumps, which would otherwise whistle. */
function corner(phase: number, step: number): number {
  if (phase < step) return 2 * (phase / step) - (phase / step) ** 2 - 1;
  if (phase > 1 - step) return ((phase - 1) / step) ** 2 + 2 * ((phase - 1) / step) + 1;
  return 0;
}

/** One oscillator with a filter. Call it once per sample. */
function oscillator(wave: Instrument['wave'], cutoff = 0) {
  const hiss = noise();
  let phase = 0;
  let held = 0;
  let low = 0;
  let band = 0;
  return (frequency: number, width: number, open = 1): number => {
    const step = Math.min(0.45, frequency / RATE);
    phase += step;
    if (phase >= 1) {
      phase -= 1;
      held = hiss();
    }
    let out: number;
    if (wave === 'noise') out = held;
    else if (wave === 'triangle') out = 1 - 4 * Math.abs(phase - 0.5);
    else if (wave === 'saw') out = 2 * phase - 1 - corner(phase, step);
    else out = (phase < width ? 1 : -1) + corner(phase, step) - corner((phase - width + 1) % 1, step) + 1 - 2 * width;
    if (!cutoff) return out;
    const f = 2 * Math.sin(Math.PI * Math.min(0.16, (cutoff * open) / RATE));
    low += f * band;
    band += f * (out - low - 0.8 * band);
    return low;
  };
}

/** Loudness of a note: a quick start, a fall to the held level, then a fade once let go. */
function loudness(t: number, length: number, i: Instrument): number {
  const attack = i.attack ?? 0.004;
  const decay = i.decay ?? 0.15;
  const sustain = i.sustain ?? 0.5;
  const held = (at: number) => (at < attack ? at / attack : sustain + (1 - sustain) * Math.exp((attack - at) * 3 / decay));
  if (t < length) return held(t);
  const release = i.release ?? RELEASE;
  return Math.max(0, held(length) * (1 - (t - length) / release));
}

/** Seconds a drum rings. */
const DRUM_TIME = 0.35;

function drum(mix: Float64Array, at: number, name: string, volume: number): void {
  const hiss = oscillator('noise');
  const body = oscillator('triangle');
  const [low, high, ring, crackle, fade] = {
    kick: [42, 170, 0.09, 0, 0.01], snare: [150, 260, 0.05, 0.55, 0.07], hat: [0, 0, 0.01, 0.3, 0.018],
    dum: [72, 150, 0.16, 0.05, 0.01], tek: [340, 520, 0.03, 0.3, 0.025],
  }[name]!;
  for (let n = 0; n < RATE * DRUM_TIME && at + n < mix.length; n++) {
    const t = n / RATE;
    const tone = low ? body(low + (high - low) * Math.exp(-t / 0.02), 0.5) * Math.exp(-t / ring) : 0;
    mix[at + n] += volume * (tone + crackle * hiss(9000, 0.5) * Math.exp(-t / fade));
  }
}

function part(mix: Float64Array, i: Instrument, notes: Note[], stepTime: number): void {
  for (const note of notes) {
    const at = Math.round(note.start * stepTime * RATE);
    if ('drum' in note) {
      drum(mix, at, note.drum, i.volume);
      continue;
    }
    const osc = oscillator(i.wave, i.cutoff);
    // Let go slightly early so repeated notes stay apart.
    const length = note.steps * stepTime * 0.92;
    const end = Math.min(mix.length, at + Math.ceil((length + (i.release ?? RELEASE)) * RATE));
    for (let n = 0; at + n < end; n++) {
      const t = n / RATE;
      const wobble = i.vibrato ? i.vibrato * Math.min(1, t * 3) * Math.sin(t * 2 * Math.PI * 5.5) : 0;
      const pitch = note.pitch + note.chord[Math.floor(t * 50) % note.chord.length] + wobble;
      const width = (i.width ?? 0.5) + (i.sweep ?? 0) * Math.sin(2 * Math.PI * 0.7 * (at + n) / RATE);
      mix[at + n] += i.volume * loudness(t, length, i) * osc(hertz(pitch), width, 0.4 + 0.6 * Math.exp(-t * 6));
    }
  }
}

const loudest = (mix: Float64Array): number => mix.reduce((most, s) => Math.max(most, Math.abs(s)), 1e-9);
function to8Bit(mix: Float64Array, peak: number, top = loudest(mix)): Uint8Array {
  return Uint8Array.from(mix, (s) => Math.round(128 + (s / top) * peak * 127));
}

/**
 * One round of a tune, cut into pieces of equal length. Each piece also holds the dying-away of its last notes,
 * so start the next one after `length` samples and let the two overlap. A player whose frames aren't quite a
 * fifteenth of a second can say so, which changes the tempo to match but not the pitch.
 */
export function renderTune(tune: Tune, pieces = 1, frameTime = TICKS_PER_FRAME / 60): { samples: Uint8Array[]; length: number } {
  const stepTime = (tune.step / TICKS_PER_FRAME) * frameTime;
  const steps = tuneSteps(tune) / pieces;
  const mixes = Array.from({ length: pieces }, (_, piece) => {
    const parts = tune.parts.map((p) => ({
      ...p,
      notes: readNotes(p.notes).notes.filter((n) => Math.floor(n.start / steps) === piece).map((n) => ({ ...n, start: n.start - piece * steps })),
    }));
    const ends = parts.flatMap((p) => p.notes.map((n) => ('drum' in n ? n.start * stepTime + DRUM_TIME : (n.start + n.steps) * stepTime + (p.release ?? RELEASE))));
    const mix = new Float64Array(Math.ceil(Math.max(steps * stepTime, ...ends) * RATE));
    for (const p of parts) part(mix, p, p.notes, stepTime);
    return mix;
  });
  const top = Math.max(...mixes.map(loudest));
  return { samples: mixes.map((mix) => to8Bit(mix, MUSIC_PEAK * (tune.volume ?? 1), top)), length: Math.round(steps * stepTime * RATE) };
}

// ---- Talking ----

/** Each voice has this many syllables, at different pitches. */
export const SYLLABLES = 4;
/** Game frames from one syllable to the next. */
export const SYLLABLE_FRAMES = 2;
const LETTERS_PER_SYLLABLE = 3;

/** Which syllables somebody says for a page of text. Null is a breath, taken at punctuation. */
export function babble(text: string): (number | null)[] {
  return Array.from({ length: Math.ceil(text.length / LETTERS_PER_SYLLABLE) }, (_, k) => {
    const letters = text.slice(k * LETTERS_PER_SYLLABLE, (k + 1) * LETTERS_PER_SYLLABLE);
    return /[.,!?:;]/.test(letters) ? null : syllable(text.length, k);
  });
}
/** Hops around instead of climbing, and starts somewhere else for each length of line. */
export const syllable = (seed: number, k: number): number => (seed + (k * (k + 1)) / 2) % SYLLABLES;

export function renderSyllable(voice: Voice, which: number): Uint8Array {
  const length = 0.085;
  const mix = new Float64Array(Math.ceil(length * RATE));
  const osc = oscillator(voice.wave, voice.cutoff ?? 2400);
  const breath = noise();
  const pitch = voice.pitch + voice.spread * [0, 1, -0.7, 0.4][which];
  for (let n = 0; n < mix.length; n++) {
    const t = n / mix.length;
    // A small hump in pitch and an opening and closing filter: "wah", over and over.
    const tone = osc(hertz(pitch + Math.sin(Math.PI * t) * 1.2), 0.3 + 0.1 * which / SYLLABLES, 0.35 + 0.65 * Math.sin(Math.PI * t));
    mix[n] = (tone + (voice.rasp ?? 0) * breath()) * Math.sin(Math.PI * t) ** 0.6;
  }
  return to8Bit(mix, VOICE_PEAK * (voice.volume ?? 1));
}
