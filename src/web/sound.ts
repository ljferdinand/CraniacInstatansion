/** Plays a game's tunes and voices with Web Audio. */
import { lexicon } from '../content/lexicon.ts';
import type { Game, Voice } from '../format/types.ts';
import { NOBODY, renderSpeech, speakerOf } from '../core/speech.ts';
import { RATE, SYLLABLES, renderSyllable, renderTune } from '../core/synth.ts';

type Kind = 'music' | 'voices';
/** Talking is spoken words, or one blip per syllable, or silent. */
export type Talking = 'speech' | 'babble' | 'off';
const TALKING: Talking[] = ['speech', 'babble', 'off'];
const KEY = 'craniac:sound';
/** How loud music stays while somebody speaks, and how many seconds it takes to get there. */
const UNDER_SPEECH = 0.4;
const DUCK = 0.08;

export class Sound {
  /** What the player wants to hear. */
  music = true;
  talking: Talking = 'speech';
  protected game: Game | null;
  protected context: AudioContext | null = null;
  protected volume: Record<Kind, GainNode> | null = null;
  private readonly rounds = new Map<string, { samples: Uint8Array[]; length: number }>();
  private readonly tunes = new Map<string, AudioBuffer>();
  /** Everybody's syllables, worked out when they first talk. */
  private readonly voices = new WeakMap<Voice, AudioBuffer[]>();
  /** The line being spoken. */
  private line: AudioBufferSourceNode | null = null;
  private playing: { tune: string; source: AudioBufferSourceNode } | null = null;

  constructor(game: Game | null = null) {
    this.game = game;
    try {
      // Before there was speech, voices were only on or off.
      const { music = true, voices = true } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as { music?: boolean; voices?: Talking | boolean };
      this.music = music;
      this.talking = typeof voices === 'string' && TALKING.includes(voices) ? voices : voices ? 'speech' : 'off';
    } catch {
      // No storage: everything stays on.
    }
    setTimeout(() => this.prepare());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.context?.suspend();
      else void this.context?.resume();
    });
  }

  get unlocked(): boolean {
    return !!this.context;
  }

  /** Takes over what the player wants to hear from the sound that played until now. */
  match({ music, talking }: Sound): void {
    this.music = music;
    this.talking = talking;
    this.balance();
  }

  /** Call this from a click: browsers don't allow sound before one. */
  unlock(): void {
    if (this.context || typeof AudioContext === 'undefined') return;
    this.context = new AudioContext();
    void this.context.resume();
    const gain = () => {
      const node = this.context!.createGain();
      node.connect(this.context!.destination);
      return node;
    };
    this.volume = { music: gain(), voices: gain() };
    this.volume.music.gain.value = this.music ? 1 : 0;
  }

  /** Changes to another game's tunes and voices. */
  perform(game: Game): void {
    if (game === this.game) return;
    this.play(undefined);
    this.game = game;
    for (const known of [this.rounds, this.tunes]) known.clear();
    this.hush();
    setTimeout(() => this.prepare());
  }

  /** Music goes on or off, and talking to the next of its three ways. */
  toggle(kind: Kind): void {
    if (kind === 'music') this.music = !this.music;
    else {
      this.talking = TALKING[(TALKING.indexOf(this.talking) + 1) % TALKING.length];
      this.hush();
    }
    this.balance();
    try {
      localStorage.setItem(KEY, JSON.stringify({ music: this.music, voices: this.talking }));
    } catch {
      // It just won't be remembered.
    }
  }

  /** Music makes room for speech. */
  protected balance(): void {
    this.volume?.music.gain.setTargetAtTime(!this.music ? 0 : this.speaking ? UNDER_SPEECH : 1, this.context!.currentTime, DUCK);
  }

  /** Somebody is speaking, so nobody has to babble. */
  get speaking(): boolean {
    return !!this.line;
  }

  /** Speaks a page of speech, and tells how many sixtieths of a second it takes. The narrator lends a voice to what can't be seen. */
  speak(who: string, voice: Voice | undefined, text: string): number {
    this.hush();
    if (!this.context || (!voice && who !== 'narrator')) return 0;
    const samples = renderSpeech(text, voice ? speakerOf(voice) : NOBODY, lexicon);
    return samples.length ? this.voiced(this.buffer(samples)) : 0;
  }

  /** Makes this the line being spoken, and tells how many sixtieths of a second it takes. */
  protected voiced(buffer: AudioBuffer): number {
    const line = this.start(buffer, 'voices');
    line.onended = () => {
      if (this.line === line) this.hush();
    };
    this.line = line;
    this.balance();
    return buffer.duration * 60;
  }

  /** Stops whoever is speaking. */
  hush(): void {
    const { line } = this;
    this.line = null;
    line?.stop();
    this.balance();
  }

  /** Keeps a tune going, or changes to another. Call it as often as you like. */
  play(tune: string | undefined): void {
    if (!this.context || this.playing?.tune === tune) return;
    this.playing?.source.stop();
    this.playing = null;
    if (!tune) return;
    const source = this.start(this.tune(tune), 'music');
    source.loop = true;
    this.playing = { tune, source };
  }

  say(voice: Voice, which: number): void {
    if (!this.context || this.talking === 'off') return;
    let sounds = this.voices.get(voice);
    if (!sounds) this.voices.set(voice, (sounds = Array.from({ length: SYLLABLES }, (_, i) => this.buffer(renderSyllable(voice, i)))));
    this.start(sounds[which], 'voices');
  }

  protected start(buffer: AudioBuffer, kind: Kind): AudioBufferSourceNode {
    const source = this.context!.createBufferSource();
    source.buffer = buffer;
    source.connect(this.volume![kind]);
    source.start();
    return source;
  }

  /** Works out one tune at a time while the page waits to be clicked, so that changing rooms never stutters. */
  protected prepare(): void {
    const next = this.game?.tunes?.find((t) => !this.rounds.has(t.id));
    if (!next) return;
    this.round(next.id);
    setTimeout(() => this.prepare());
  }

  private round(id: string): { samples: Uint8Array[]; length: number } {
    let round = this.rounds.get(id);
    if (!round) this.rounds.set(id, (round = renderTune(this.game!.tunes!.find((t) => t.id === id)!)));
    return round;
  }

  /** One round of a tune, with its last notes ringing on over the start so that it loops without a seam. */
  private tune(id: string): AudioBuffer {
    let buffer = this.tunes.get(id);
    if (!buffer) {
      const { samples: [samples], length } = this.round(id);
      buffer = this.buffer(samples.subarray(0, length));
      const data = buffer.getChannelData(0);
      for (let i = length; i < samples.length; i++) data[i - length] += (samples[i] - 128) / 128;
      this.tunes.set(id, buffer);
    }
    return buffer;
  }

  protected buffer(samples: Uint8Array): AudioBuffer {
    const buffer = this.context!.createBuffer(1, samples.length, RATE);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) data[i] = (samples[i] - 128) / 128;
    return buffer;
  }
}
