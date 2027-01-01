/**
 * What the remastered nights sound like. The night still says which tune plays and who says what, and this plays it with a band, a throat for
 * everybody, a room around them, and feet.
 */
import { lexicon } from '../../../content/lexicon.ts';
import { voices as dredge } from '../../../content/dredge/voices.ts';
import { voices } from '../../../content/drivein/voices.ts';
import { NOBODY, speakerOf } from '../../../core/speech.ts';
import { POSE_MS, type Speaker } from '../../../core/phonetics.ts';
import type { Game, Voice } from '../../../format/types.ts';
import { Sound } from '../../sound.ts';
import type { Effect } from '../effects.ts';
import type { Talking } from '../roto/walker.ts';
import { Performance, echo } from './band.ts';
import { effects, feet, places } from './foley.ts';
import { spoken } from '../../../format/spoken.ts';
import { LIPS_MS, type Take, Takes, follow } from './takes.ts';
import { type Throat, VOICE_RATE, lips, say } from './voice.ts';

const throats = new Map<Voice, Throat>([
  [voices.roxy, { soft: 0.3, rough: 0.2, bright: 0.3 }],
  [voices.gus, { soft: 0.4, rough: 0.35 }],
  [voices.dee, { soft: 0.25, rough: 0.2, bright: 0.2 }],
  [voices.mummy, { soft: 0.55, rough: 1.4, growl: 0.5 }],
  [voices.pell, { soft: 0.5, rough: 0.6, shake: [0.35, 5.6] }],
  [voices.crumb, { soft: 0.1, rough: 0.8, growl: 0.15, bright: 0.3 }],
  [voices.clerk, { soft: 0.5, rough: 0.5, shake: [0.04, 4] }],
  // Behind a door.
  [voices.stallMan, { soft: 0.4, rough: 0.7, muffled: 1500 }],

  [dredge.badge, { soft: 0.3, rough: 0.2, bright: 0.3 }],
  [dredge.tape, { soft: 0.45, rough: 0.3 }],
  [dredge.dare, { soft: 0.2, rough: 0.35, bright: 0.25 }],
  [dredge.pal, { soft: 0.45, rough: 0.3, shake: [0.1, 5] }],
  [dredge.aunt, { soft: 0.4, rough: 0.4, bright: 0.2, shake: [0.2, 5.4] }],
  // Seventy years of pipe smoke and no sleep.
  [dredge.uncle, { soft: 0.6, rough: 1, growl: 0.2, shake: [0.18, 4.2] }],
  [dredge.wick, { soft: 0.2, rough: 0.5, bright: 0.35, shake: [0.5, 7] }],
  // Through a slot, and a scarf.
  [dredge.lodger, { soft: 0.7, rough: 0.7, muffled: 1400 }],
  // She sang, once. There's varnish over it now.
  [dredge.portrait, { soft: 0.45, rough: 0.25, muffled: 3200, shake: [0.45, 5.8] }],
  // Whispers, at full volume, with sand in it.
  [dredge.sly, { soft: 0.95, rough: 1.2, bright: 0.2 }],
  [dredge.ham, { soft: 0.15, rough: 0.9, growl: 0.45 }],
  // A speaker the size of a coin slot.
  [dredge.machine, { soft: 0.05, rough: 0.05, thin: 420, bright: 0.3 }],
  [dredge.chess, { soft: 0.1, rough: 0, thin: 260, muffled: 2600 }],
]);
/** Whatever it is that nobody can see: close, breathy, and coming out of something small. */
const unseen: Throat = { soft: 0.8, rough: 0.8, thin: 240 };
/** What babbling is made of, for players who'd rather have that than words. */
const SYLLABLES = ['bah', 'doe', 'may', 'wuh'];
/** Milliseconds a recording may take to get going. */
const LATE = 200;
/** Seconds of notes handed over ahead of time, so that a busy moment on the page can't be heard. */
const AHEAD = 0.45;

export class Score extends Sound {
  /** Feet, doors and weather. */
  private around: GainNode | null = null;
  private performance: Performance | null = null;
  /** The notes of the last few tunes. */
  private readonly notes = new Map<string, Map<string, AudioBuffer>>();
  private springs: { spring: AudioBuffer; hall: AudioBuffer } | null = null;
  private wanted: string | undefined;
  private timer = 0;
  private spoken: { lips: Talking[]; every: number; at: number } | null = null;
  private takes: Takes | null = null;
  /** The recording that's about to be heard. */
  private coming: Take | null = null;
  private readonly made = new Map<string, AudioBuffer>();
  private air: string | undefined;
  private here: { gain: GainNode; dry: GainNode; send: GainNode; bed?: AudioBufferSourceNode; strays: number[] } | null = null;
  private seed = 1;
  private readonly babbling = new WeakMap<Voice, AudioBuffer[]>();

  override unlock(): void {
    if (this.unlocked) return;
    super.unlock();
    const { context, volume } = this;
    if (!context || !volume) return;
    // Everything goes through one last pair of hands, so that nothing ever gets too loud.
    const limit = context.createDynamicsCompressor();
    [limit.threshold.value, limit.knee.value, limit.ratio.value, limit.attack.value, limit.release.value] = [-9, 8, 8, 0.003, 0.18];
    const last = context.createGain();
    last.gain.value = 0.74;
    limit.connect(last).connect(context.destination);
    volume.voices.gain.value = 0.72;
    this.around = context.createGain();
    for (const node of [volume.music, volume.voices, this.around]) {
      node.disconnect();
      node.connect(limit);
    }
    this.balance();
    this.settle();
  }

  /** The classic tunes aren't needed here. */
  protected override prepare(): void {}

  protected override balance(): void {
    super.balance();
    // With the music and the voices both off, a player wants quiet.
    this.around?.gain.setTargetAtTime(this.music || this.talking !== 'off' ? 1 : 0, this.context!.currentTime, 0.08);
  }

  // ---- Music ----

  override play(id: string | undefined): void {
    const { context, volume } = this;
    if (!context || !volume || id === this.wanted) return;
    this.wanted = id;
    this.performance?.stop(context.currentTime);
    this.performance = null;
    clearInterval(this.timer);
    const tune = id && this.game?.tunes?.find((t) => t.id === id);
    if (!tune) return;
    this.springs ??= { spring: echo(context, 1.9, { spring: true, dark: 0.35, before: 0.03, loud: 0.8 }), hall: echo(context, 2.2, { dark: 0.4, before: 0.025, loud: 0.8 }) };
    const notes = this.notes.get(tune.id) ?? new Map<string, AudioBuffer>();
    this.notes.delete(tune.id);
    this.notes.set(tune.id, notes);
    if (this.notes.size > 3) this.notes.delete(this.notes.keys().next().value!);
    const it = (this.performance = new Performance(context, tune, volume.music, notes, this.springs, context.currentTime + 0.12));
    let ready = false;
    const on = () => {
      it.play(context.currentTime + AHEAD);
      ready ||= it.rehearse(5);
    };
    on();
    this.timer = window.setInterval(on, 40);
  }

  // ---- Talking ----

  override speak(who: string, voice: Voice | undefined, text: string): number {
    this.hush();
    const { context } = this;
    if (!context || (!voice && who !== 'narrator')) return 0;
    const take = this.takes?.find(who, text);
    if (take) return this.replay(take);
    const speaker: Speaker = voice ? speakerOf(voice) : NOBODY;
    const said = say(text, speaker, lexicon, voice ? throats.get(voice) : unseen);
    if (!said) return 0;
    this.spoken = { lips: said.poses.map((p) => lips(p, speaker.size)), every: POSE_MS, at: context.currentTime };
    return this.voiced(this.keep(said.samples, VOICE_RATE));
  }
  /** Plays what somebody recorded, as soon as it's here, and tells how many sixtieths of a second to leave for it. */
  private replay(take: Take): number {
    const context = this.context!;
    this.coming = take;
    this.balance();
    void take.sound.then((file) => file && context.decodeAudioData(file)).catch(() => null).then((buffer) => {
      // Skipped while it was on its way.
      if (this.coming !== take) return;
      this.coming = null;
      // The words are still there to read.
      if (!buffer) return this.balance();
      this.spoken = { lips: follow(buffer.getChannelData(0), buffer.sampleRate), every: LIPS_MS, at: context.currentTime };
      this.voiced(buffer);
    });
    return ((take.ms + LATE) * 60) / 1000;
  }
  override get speaking(): boolean {
    return super.speaking || !!this.coming;
  }
  override perform(game: Game): void {
    if (game !== this.game) this.takes = new Takes(game.id);
    super.perform(game);
  }
  override expect(night: Game): void {
    void this.takes?.expect(spoken(night));
  }
  override hush(): void {
    this.spoken = this.coming = null;
    super.hush();
  }
  override say(voice: Voice, which: number): void {
    if (!this.context || this.talking === 'off') return;
    let sounds = this.babbling.get(voice);
    if (!sounds) {
      const who = speakerOf(voice);
      const blips = SYLLABLES.map((s, i) => say(s, { ...who, pace: 0.55, hz: who.hz * 2 ** (((i * 5) % 4 - 1.5) / 12) }, lexicon, throats.get(voice))!);
      this.babbling.set(voice, (sounds = blips.map((b) => this.keep(b.samples, VOICE_RATE))));
    }
    this.start(sounds[which], 'voices');
  }
  /** Where the lips of whoever is speaking are right now. */
  mouth(): Talking | null {
    const { spoken, context } = this;
    if (!spoken || !context) return null;
    // What was sent off a moment ago is only now coming out of the speaker.
    const late = context.outputLatency || context.baseLatency || 0;
    return spoken.lips[Math.floor(((context.currentTime - late - spoken.at) * 1000) / spoken.every)] ?? { open: 0, wide: 0 };
  }
  /** Voices are in the room too. */
  protected override start(buffer: AudioBuffer, kind: 'music' | 'voices'): AudioBufferSourceNode {
    const source = super.start(buffer, kind);
    if (kind === 'voices' && this.here) source.connect(this.here.send);
    return source;
  }

  // ---- The place ----

  /** Somewhere else now, or nowhere. */
  room(_id: string, air: string | undefined): void {
    if (this.air === air) return;
    this.air = air;
    this.settle();
  }
  private settle(): void {
    const { context, around, air } = this;
    if (!context || !around) return;
    const now = context.currentTime;
    if (this.here) {
      const { gain, bed, strays } = this.here;
      gain.gain.setTargetAtTime(0, now, 0.15);
      bed?.stop(now + 1);
      for (const s of strays) clearTimeout(s);
      setTimeout(() => gain.disconnect(), 4000);
      this.here = null;
    }
    const place = air && places[air];
    if (!place) return;
    const [gain, dry, send, wet] = [context.createGain(), context.createGain(), context.createGain(), context.createConvolver()];
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(1, now, 0.2);
    wet.buffer = this.once(`echo ${air}`, () => echo(context, place.echo.seconds, place.echo));
    send.gain.value = place.wet;
    dry.connect(gain);
    dry.connect(send);
    send.connect(wet).connect(gain);
    gain.connect(around);
    const here = (this.here = { gain, dry, send, strays: [] as number[], bed: undefined as AudioBufferSourceNode | undefined });
    // The weather can wait until the new room has been drawn.
    here.strays.push(window.setTimeout(() => {
      if (!place.bed) return;
      const bed = (here.bed = context.createBufferSource());
      bed.buffer = this.once(`bed ${air}`, () => {
        const [left, right] = [place.bed!(context.sampleRate, 5), place.bed!(context.sampleRate, 11)];
        const both = context.createBuffer(2, left.length, context.sampleRate);
        both.getChannelData(0).set(left);
        both.getChannelData(1).set(right);
        return both;
      });
      bed.loop = true;
      const loud = context.createGain();
      loud.gain.setValueAtTime(0, context.currentTime);
      loud.gain.setTargetAtTime(place.loud * BED, context.currentTime, 0.5);
      bed.connect(loud).connect(gain);
      bed.start();
    }, 350));
    place.strays?.forEach(({ make, every: [from, to], loud }, which) => {
      const again = () => {
        here.strays[which + 1] = window.setTimeout(() => {
          const seed = 1 + (this.seed++ % 5);
          if (context.state === 'running') this.sound(this.once(`stray ${air} ${which} ${seed}`, () => this.keep(make(context.sampleRate, seed))), loud, from === to ? 0.3 : Math.random() * 1.6 - 0.8);
          again();
        }, (from + Math.random() * (to - from)) * 1000);
      };
      again();
    });
  }

  /** A foot comes down. `x` is how far across the picture, from 0 to 1. */
  step(air: string | undefined, x: number): void {
    const { context } = this;
    const make = air && feet[air];
    if (!context || !make || !(x > -0.1 && x < 1.1)) return;
    const seed = 1 + (this.seed++ % 6);
    this.sound(this.once(`step ${air} ${seed}`, () => this.keep(make(context.sampleRate, seed))), STEP * (0.75 + Math.random() * 0.35), x * 1.2 - 0.6);
  }
  effect(name: Effect): void {
    const { context } = this;
    if (!context) return;
    this.sound(this.once(`effect ${name}`, () => this.keep(effects[name](context.sampleRate, 3))), name === 'click' ? 0.14 : name === 'sting' ? 0.6 : 0.34, 0);
  }
  private sound(buffer: AudioBuffer, loud: number, pan: number): void {
    const { context, around, here } = this;
    if (!context || !around) return;
    const [source, gain, side] = [context.createBufferSource(), context.createGain(), context.createStereoPanner()];
    source.buffer = buffer;
    gain.gain.value = loud;
    side.pan.value = Math.max(-1, Math.min(1, pan));
    source.connect(gain).connect(side).connect(here?.dry ?? around);
    source.start();
  }

  private once(key: string, make: () => AudioBuffer): AudioBuffer {
    let buffer = this.made.get(key);
    if (!buffer) this.made.set(key, (buffer = make()));
    return buffer;
  }
  private keep(samples: Float32Array, rate = this.context!.sampleRate): AudioBuffer {
    const buffer = this.context!.createBuffer(1, samples.length, rate);
    buffer.getChannelData(0).set(samples);
    return buffer;
  }
}
/** The weather, and feet, next to the music. */
const BED = 0.16;
const STEP = 0.2;
