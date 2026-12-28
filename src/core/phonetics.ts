/**
 * Works out how to say a line: which speech sounds it is made of, how long each lasts, where the mouth is and what the pitch does.
 * Speech in core/speech.ts is made from that. Mouth shapes follow Klatt (1980) and lengths follow Klatt (1979), with a few rules of our own.
 */

/** What each word sounds like, in the letters of the CMU Pronouncing Dictionary: "movie" is "M UW1 V IY0". */
export type Lexicon = Record<string, string>;

/** How somebody talks. */
export interface Speaker {
  /** Middle pitch. */
  hz: number;
  /** How small a mouth is: 1 for a grown-up, more for a kid. */
  size: number;
  /** How slowly they talk, 1 being normal. */
  pace: number;
  /** How much the pitch moves, 1 being normal. */
  swing: number;
  /** How much of the voice is only breath, from 0. */
  breath: number;
}

type Mouth = [f1: number, f2: number, f3: number];
interface Sound {
  kind: 'rest' | 'vowel' | 'glide' | 'nasal' | 'breath' | 'hiss' | 'closed';
  /** When it starts and how long it lasts, in milliseconds. */
  at: number;
  ms: number;
  /** Where the mouth is as it starts and ends. Breath borrows that of whatever comes next. */
  from?: Mouth;
  to?: Mouth;
  /** Loudness of the voice, and of the hiss, with the hiss's middle pitch and width. */
  voice?: number;
  hiss?: [level: number, hz: number, width: number];
}

/** What the mouth and throat are doing at one moment. */
export interface Pose {
  mouth: Mouth;
  hz: number;
  voice: number;
  breath: number;
  hiss: [level: number, hz: number, width: number];
  nasal: boolean;
  closed: boolean;
}
/** Milliseconds from one pose to the next. */
export const POSE_MS = 5;

/** Usual and shortest length, then the mouth, and where it ends up if it moves. */
const VOWELS: Record<string, [ms: number, least: number, from: Mouth, to?: Mouth]> = {
  IY: [155, 60, [310, 2100, 2960], [290, 2150, 2960]], IH: [135, 45, [400, 1850, 2570], [440, 1700, 2570]],
  EH: [150, 70, [530, 1730, 2500], [580, 1620, 2500]], AE: [220, 80, [620, 1700, 2430], [660, 1560, 2450]],
  AA: [230, 100, [710, 1150, 2500]], AO: [230, 100, [600, 930, 2500], [620, 1000, 2550]],
  AH: [140, 60, [620, 1220, 2550]], AX: [100, 45, [500, 1380, 2500]],
  UH: [150, 60, [450, 1100, 2350], [480, 1180, 2390]], UW: [190, 70, [340, 1150, 2200], [310, 900, 2200]],
  ER: [170, 80, [470, 1300, 1620]], AY: [240, 140, [680, 1180, 2550], [380, 1950, 2550]],
  AW: [250, 110, [660, 1250, 2550], [420, 900, 2350]], EY: [185, 100, [480, 1780, 2520], [320, 2100, 2650]],
  OW: [210, 90, [540, 1080, 2300], [420, 850, 2300]], OY: [270, 150, [550, 900, 2400], [360, 1850, 2450]],
};
const GLIDES: Record<string, [ms: number, least: number, mouth: Mouth]> = {
  W: [80, 55, [290, 650, 2150]], Y: [75, 40, [270, 2150, 3000]], R: [80, 40, [320, 1100, 1450]], L: [75, 40, [340, 1000, 2800]],
  M: [75, 55, [260, 1000, 2100]], N: [65, 45, [260, 1500, 2550]], NG: [90, 55, [260, 1950, 2650]],
};
const NASALS = ['M', 'N', 'NG'];
const HISSES: Record<string, [ms: number, least: number, mouth: Mouth, voice: number, hiss: [number, number, number]]> = {
  F: [105, 70, [300, 950, 2100], 0, [0.1, 1800, 4000]], V: [65, 40, [250, 950, 2100], 0.45, [0.05, 1800, 4000]],
  TH: [95, 55, [300, 1350, 2550], 0, [0.08, 3600, 3500]], DH: [50, 30, [270, 1350, 2550], 0.5, [0.03, 3600, 3500]],
  S: [115, 70, [300, 1450, 2600], 0, [0.42, 4700, 900]], Z: [80, 50, [260, 1450, 2600], 0.35, [0.24, 4700, 900]],
  SH: [115, 80, [300, 1850, 2600], 0, [0.45, 2700, 700]], ZH: [75, 45, [270, 1850, 2600], 0.35, [0.25, 2700, 700]],
};
/** Sounds that shut the mouth and then pop: how long it's shut, the mouth, whether the voice goes on, the pop and its length, and the breath after it. */
const STOPS: Record<string, { shut: number; mouth: Mouth; voiced: boolean; pop: [number, number, number]; popMs: number; breathMs: number }> = {
  P: { shut: 70, mouth: [220, 850, 2100], voiced: false, pop: [0.16, 900, 1400], popMs: 10, breathMs: 38 },
  B: { shut: 65, mouth: [220, 850, 2100], voiced: true, pop: [0.14, 900, 1400], popMs: 8, breathMs: 0 },
  T: { shut: 55, mouth: [220, 1750, 2700], voiced: false, pop: [0.4, 4000, 1500], popMs: 14, breathMs: 40 },
  D: { shut: 50, mouth: [220, 1750, 2700], voiced: true, pop: [0.3, 3800, 1500], popMs: 10, breathMs: 0 },
  K: { shut: 60, mouth: [220, 1950, 2400], voiced: false, pop: [0.36, 1900, 500], popMs: 20, breathMs: 42 },
  G: { shut: 55, mouth: [220, 1950, 2400], voiced: true, pop: [0.28, 1900, 500], popMs: 16, breathMs: 0 },
  CH: { shut: 50, mouth: [220, 1850, 2600], voiced: false, pop: [0.45, 2700, 700], popMs: 75, breathMs: 0 },
  JH: { shut: 45, mouth: [220, 1850, 2600], voiced: true, pop: [0.32, 2700, 700], popMs: 50, breathMs: 0 },
};

// ---- From letters to sounds ----

const DIGITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function number(digits: string): string[] {
  const n = Number(digits);
  if (digits.length === 4 && n >= 1100 && n % 1000 > 9) return [...number(digits.slice(0, 2)), ...(n % 100 ? number(digits.slice(2)) : ['hundred'])];
  if (digits.length > 4 || (digits.length > 1 && digits[0] === '0')) return [...digits].map((d) => DIGITS[Number(d)]);
  if (n >= 1000) return [DIGITS[Math.floor(n / 1000)], 'thousand', ...(n % 1000 ? number(String(n % 1000)) : [])];
  if (n >= 100) return [DIGITS[Math.floor(n / 100)], 'hundred', ...(n % 100 ? number(String(n % 100)) : [])];
  if (n >= 20) return [TENS[Math.floor(n / 10)], ...(n % 10 ? [DIGITS[n % 10]] : [])];
  return [DIGITS[n]];
}

export interface Word {
  word: string;
  /** Shouted, as in "I HEARD that". */
  loud: boolean;
  /** The punctuation that ends a phrase here, if any. */
  stop?: string;
}
/** The words to say out loud. A noise between stars, like *clink*, isn't said. */
export function wordsIn(text: string): Word[] {
  const words: Word[] = [];
  for (const [token] of text.replaceAll('’', "'").replace(/\*[^*]*\*/g, ' ').matchAll(/[A-Za-z][A-Za-z']*|\d+|\.\.\.|[.,!?;:]/g)) {
    if (/\d/.test(token)) words.push(...number(token).map((word) => ({ word, loud: false })));
    else if (/[a-z]/i.test(token)) {
      const word = token.toLowerCase().replace(/'+$/, '');
      words.push({ word, loud: word.length > 1 && token === token.toUpperCase() });
    } else if (words.length) words.at(-1)!.stop ??= token === '...' ? '.' : token;
  }
  return words;
}

/** Spellings and how they are usually said, longest first. Only for words nobody has looked up. */
const GUESSES: [string, string][] = [
  ['tion', 'SH AH0 N'], ['igh', 'AY1'], ['tch', 'CH'], ['dge', 'JH'], ['ch', 'CH'], ['sh', 'SH'], ['th', 'TH'], ['ph', 'F'], ['wh', 'W'], ['ck', 'K'],
  ['ng', 'NG'], ['qu', 'K W'], ['ee', 'IY1'], ['ea', 'IY1'], ['oo', 'UW1'], ['ou', 'AW1'], ['ow', 'OW1'], ['oa', 'OW1'], ['ai', 'EY1'], ['ay', 'EY1'],
  ['oi', 'OY1'], ['oy', 'OY1'], ['au', 'AO1'], ['aw', 'AO1'], ['ar', 'AA1 R'], ['er', 'ER0'], ['ir', 'ER1'], ['ur', 'ER1'], ['or', 'AO1 R'],
  ['a', 'AE1'], ['b', 'B'], ['c', 'K'], ['d', 'D'], ['e', 'EH1'], ['f', 'F'], ['g', 'G'], ['h', 'HH'], ['i', 'IH1'], ['j', 'JH'], ['k', 'K'], ['l', 'L'],
  ['m', 'M'], ['n', 'N'], ['o', 'AA1'], ['p', 'P'], ['r', 'R'], ['s', 'S'], ['t', 'T'], ['u', 'AH1'], ['v', 'V'], ['w', 'W'], ['x', 'K S'], ['y', 'IY0'], ['z', 'Z'],
];
function guess(word: string): string[] {
  const sounds: string[] = [];
  let rest = word.replaceAll("'", '').replace(/(.)\1+/g, (run, c: string) => ('eo'.includes(c) ? c + c : run[0])).replace(/([^aeiou])e$/, '$1');
  while (rest) {
    const [letters, said] = GUESSES.find(([l]) => rest.startsWith(l)) ?? [rest[0], ''];
    if (said) sounds.push(...said.split(' '));
    rest = rest.slice(letters.length);
  }
  return sounds.length ? sounds : ['AH0'];
}
/** Looks a word up, or the word somebody's "'s" is stuck to. */
export function lookUp(word: string, lexicon: Lexicon): string[] | null {
  if (Object.hasOwn(lexicon, word)) return lexicon[word].split(' ');
  if (!word.endsWith("'s") || !Object.hasOwn(lexicon, word.slice(0, -2))) return null;
  const sounds = lexicon[word.slice(0, -2)].split(' ');
  const last = sounds.at(-1)!;
  return [...sounds, ...(['S', 'Z', 'SH', 'ZH', 'CH', 'JH'].includes(last) ? ['IH0', 'Z'] : ['P', 'T', 'K', 'F', 'TH'].includes(last) ? ['S'] : ['Z'])];
}

// ---- From sounds to a performance ----

/** Little words that nobody leans on. */
const WEAK = new Set('a an the and of to in on for is was be we he him i can my your it that then'.split(' '));
interface Phone {
  name: string;
  /** How much it is leaned on: 1 most, 0 not at all. */
  stress: number;
  loud: boolean;
  first: boolean;
  lastWord: boolean;
}

/** Pitch over time, in semitones from the speaker's middle. */
type Tune = [ms: number, semitones: number][];

function plan(text: string, lexicon: Lexicon, who: Speaker): { sounds: Sound[]; pitch: Tune } {
  const sounds: Sound[] = [];
  const pitch: Tune = [];
  let now = 0;
  const add = (sound: Omit<Sound, 'at'>) => {
    sounds.push({ at: now, ...sound });
    now += sound.ms;
  };
  const phrases: Word[][] = [[]];
  for (const word of wordsIn(text)) {
    phrases.at(-1)!.push(word);
    if (word.stop) phrases.push([]);
  }

  add({ kind: 'rest', ms: 40 });
  for (const phrase of phrases) {
    if (!phrase.length) continue;
    const started = now;
    const accents: Tune = [];
    const phones = phrase.flatMap((w, i) => (lookUp(w.word, lexicon) ?? guess(w.word)).map((p, j): Phone => ({
      name: p.replace(/\d/, ''), stress: p.endsWith('1') && !WEAK.has(w.word) ? 1 : /[12]/.test(p) ? 0.5 : 0,
      loud: w.loud, first: j === 0, lastWord: i === phrase.length - 1,
    })));
    const lastVowel = phones.findLastIndex((p) => p.name in VOWELS);
    phones.forEach((p, i) => {
      const before = phones[i - 1] as Phone | undefined;
      const after = phones[i + 1] as Phone | undefined;
      const slow = who.pace * (p.loud ? 1.25 : 1);
      const { name } = p;
      if (name in VOWELS) {
        const [usual, least, from, to = from] = VOWELS[name === 'AH' && !p.stress ? 'AX' : name];
        // Longest at the end of a phrase, and cut short by a sound without voice.
        let share = (p.stress === 1 ? 1 : p.stress ? 0.75 : 0.55) * (i >= lastVowel ? 1.35 : 0.85);
        if (after && (STOPS[after.name]?.voiced === false || HISSES[after.name]?.[3] === 0)) share *= 0.75;
        const ms = (least + (usual - least) * share) * slow;
        if (p.stress === 1) accents.push([now + ms * 0.4, p.loud ? 6 : 2.6]);
        add({ kind: 'vowel', ms, from, to, voice: p.loud ? 1.25 : p.stress ? 1 : 0.75 });
      } else if (name in GLIDES) {
        const [usual, least, mouth] = GLIDES[name];
        const nasal = NASALS.includes(name);
        add({ kind: nasal ? 'nasal' : 'glide', ms: (i > lastVowel ? usual : (usual + least) / 2) * slow, from: mouth, to: mouth, voice: nasal ? 0.5 : 0.7 });
      } else if (name === 'HH') {
        add({ kind: 'breath', ms: 65 * slow });
      } else if (name in HISSES) {
        const [usual, least, mouth, voice, hiss] = HISSES[name];
        add({ kind: 'hiss', ms: (p.first || !after ? usual : (usual + least) / 2) * slow, from: mouth, to: mouth, voice, hiss });
      } else if (name in STOPS) {
        const between = !!before && !!after && before.name in VOWELS && after.name in VOWELS && !after.stress && !p.first;
        // The middle of "water" is a quick tap.
        const tap = between && (name === 'T' || name === 'D');
        const { shut, mouth, voiced, pop: [level, hz, width], popMs, breathMs } = STOPS[tap ? 'D' : name];
        // K and G are made further back in the mouth next to a vowel that is.
        const next = VOWELS[after?.name ?? ''] ?? VOWELS[before?.name ?? ''];
        const back = (name === 'K' || name === 'G') && next?.[2][1] < 1400;
        const at: Mouth = back ? [mouth[0], 1150, mouth[2]] : mouth;
        add({ kind: 'closed', ms: (tap ? 28 : shut) * slow, from: at, to: at, voice: voiced ? 0.15 : 0 });
        const opens = after && (after.name in VOWELS || after.name in GLIDES || after.name in HISSES || after.name === 'HH');
        if (opens || p.lastWord || name === 'CH' || name === 'JH') {
          add({ kind: 'hiss', ms: popMs, from: at, to: at, voice: voiced ? 0.4 : 0, hiss: [tap ? level * 0.3 : level, back ? 1300 : hz, width] });
          if (breathMs && !(after && after.name in HISSES)) add({ kind: 'breath', ms: before?.name === 'S' ? 12 : breathMs, from: at, to: at });
        }
      }
    });
    // Pitch falls a little through a phrase, jumps on the words that matter, and drops at the end, or climbs for a question.
    const { stop } = phrase.at(-1)!;
    const going = !stop || ',;:'.includes(stop);
    let last = started;
    pitch.push([started, 1.5]);
    accents.forEach(([at, up], i) => {
      const base = 1.5 - 2.5 * ((at - started) / (now - started));
      if (at - started > 90) pitch.push([Math.max(at - 90, last + 1), base]);
      last = at;
      pitch.push([at, base + up * (i === 0 ? 1.15 : 0.9)]);
    });
    pitch.push([Math.max(now - 25, last + 1), stop === '?' ? 6 : going ? 0.5 : -4.5]);
    add({ kind: 'rest', ms: going ? 130 : 220 });
  }
  pitch.push([now + 1, -4]);
  return { sounds, pitch };
}

const NEUTRAL: Mouth = [500, 1500, 2500];
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));
const move = (a: Mouth, b: Mouth, t: number): Mouth => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Everything a line does to somebody's mouth and throat, moment by moment. */
export function perform(text: string, lexicon: Lexicon, who: Speaker): Pose[] {
  const { sounds, pitch } = plan(text, lexicon, who);
  // Breath and silence have no shape of their own.
  const shapes: { from: Mouth; to: Mouth }[] = [];
  sounds.forEach((s, i) => {
    const next = sounds[i + 1]?.from;
    const from = (s.kind === 'breath' ? next ?? s.from : s.from) ?? shapes[i - 1]?.to ?? next ?? NEUTRAL;
    shapes.push({ from, to: s.kind === 'breath' ? from : s.to ?? from });
  });
  /** Where the mouth is as one sound becomes the next. Vowels give way more than the rest. */
  const meet = (i: number): Mouth => {
    const [a, b] = [sounds[i], sounds[i + 1]];
    if (!b || b.kind === 'rest') return shapes[i].to;
    if (a.kind === 'rest') return shapes[i + 1].from;
    const [x, y] = [shapes[i].to, shapes[i + 1].from];
    if ((a.kind === 'vowel') === (b.kind === 'vowel')) return move(x, y, 0.5);
    const [firm, soft] = a.kind === 'vowel' ? [y, x] : [x, y];
    return [mix(firm[0], soft[0], 0.35), mix(firm[1], soft[1], 0.45), mix(firm[2], soft[2], 0.45)];
  };
  const poses: Pose[] = [];
  let leg = 0;
  sounds.forEach((s, i) => {
    const { from, to } = shapes[i];
    const start = i ? meet(i - 1) : from;
    const end = meet(i);
    const turn = Math.min(s.kind === 'vowel' ? 55 : 30, s.ms * 0.4);
    for (; poses.length * POSE_MS < s.at + s.ms; ) {
      const now = poses.length * POSE_MS;
      const t = now - s.at;
      const middle = move(from, to, (t - s.ms * 0.25) / (s.ms * 0.55));
      const mouth = t < turn ? move(start, middle, t / turn) : t > s.ms - turn ? move(end, middle, (s.ms - t) / turn) : middle;
      while (leg < pitch.length - 2 && pitch[leg + 1][0] <= now) leg++;
      const [[t0, p0], [t1, p1]] = [pitch[leg], pitch[leg + 1]];
      const voice = s.voice ?? 0;
      poses.push({
        mouth: [mouth[0] * who.size, mouth[1] * who.size, mouth[2] * who.size],
        hz: who.hz * 2 ** ((mix(p0, p1, (now - t0) / (t1 - t0)) * who.swing) / 12),
        voice: voice * (1 - who.breath * 0.6),
        breath: s.kind === 'breath' ? 0.47 : voice * who.breath * 0.8,
        hiss: s.hiss ?? [0, 3000, 1000],
        nasal: s.kind === 'nasal',
        closed: s.kind === 'closed',
      });
    }
  });
  return poses;
}
