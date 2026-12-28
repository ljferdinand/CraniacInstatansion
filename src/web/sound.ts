/** Plays a game's tunes and voices with Web Audio. */
import type { Game } from '../format/types.ts';
import { RATE, SYLLABLES, renderSyllable, renderTune } from '../core/synth.ts';

type Kind = 'music' | 'voices';
const KEY = 'craniac:sound';

export class Sound {
  /** What the player wants to hear. */
  readonly on: Record<Kind, boolean> = { music: true, voices: true };
  private game: Game;
  private context: AudioContext | null = null;
  private volume: Record<Kind, GainNode> | null = null;
  private readonly rounds = new Map<string, { samples: Uint8Array[]; length: number }>();
  private readonly tunes = new Map<string, AudioBuffer>();
  private readonly voices = new Map<string, AudioBuffer[]>();
  private playing: { tune: string; source: AudioBufferSourceNode } | null = null;

  constructor(game: Game) {
    this.game = game;
    try {
      Object.assign(this.on, JSON.parse(localStorage.getItem(KEY) ?? '{}'));
    } catch {
      // No storage: everything stays on.
    }
    setTimeout(() => this.prepare());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.context?.suspend();
      else void this.context?.resume();
    });
  }

  /** Call this from a click: browsers don't allow sound before one. */
  unlock(): void {
    if (this.context || typeof AudioContext === 'undefined') return;
    this.context = new AudioContext();
    void this.context.resume();
    const gain = (kind: Kind) => {
      const node = this.context!.createGain();
      node.gain.value = this.on[kind] ? 1 : 0;
      node.connect(this.context!.destination);
      return node;
    };
    this.volume = { music: gain('music'), voices: gain('voices') };
    this.speak();
  }

  /** Works out everybody's syllables. */
  private speak(): void {
    for (const a of this.game.actors) {
      if (a.voice) this.voices.set(a.id, Array.from({ length: SYLLABLES }, (_, i) => this.buffer(renderSyllable(a.voice!, i))));
    }
  }

  /** Changes to another game's tunes and voices. */
  perform(game: Game): void {
    if (game === this.game) return;
    this.play(undefined);
    this.game = game;
    for (const known of [this.rounds, this.tunes, this.voices]) known.clear();
    if (this.context) this.speak();
    setTimeout(() => this.prepare());
  }

  toggle(kind: Kind): void {
    this.on[kind] = !this.on[kind];
    if (this.volume) this.volume[kind].gain.value = this.on[kind] ? 1 : 0;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.on));
    } catch {
      // It just won't be remembered.
    }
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

  say(who: string, which: number): void {
    const sounds = this.voices.get(who);
    if (sounds && this.on.voices) this.start(sounds[which], 'voices');
  }

  private start(buffer: AudioBuffer, kind: Kind): AudioBufferSourceNode {
    const source = this.context!.createBufferSource();
    source.buffer = buffer;
    source.connect(this.volume![kind]);
    source.start();
    return source;
  }

  /** Works out one tune at a time while the page waits to be clicked, so that changing rooms never stutters. */
  private prepare(): void {
    const next = this.game.tunes?.find((t) => !this.rounds.has(t.id));
    if (!next) return;
    this.round(next.id);
    setTimeout(() => this.prepare());
  }

  private round(id: string): { samples: Uint8Array[]; length: number } {
    let round = this.rounds.get(id);
    if (!round) this.rounds.set(id, (round = renderTune(this.game.tunes!.find((t) => t.id === id)!)));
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

  private buffer(samples: Uint8Array): AudioBuffer {
    const buffer = this.context!.createBuffer(1, samples.length, RATE);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) data[i] = (samples[i] - 128) / 128;
    return buffer;
  }
}
