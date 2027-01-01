/** The same tunes and voices, heard from under a seat: slower, further off, and with a room around them. Plus everything that creaks. */
import type { Game } from '../../format/types.ts';
import { Sound } from '../sound.ts';

export type Noise = 'step' | 'switch' | 'static' | 'scare' | 'knock' | 'chime' | 'monitor';

export class DreadSound extends Sound {
  private room: { out: GainNode; drone: GainNode; echo: ConvolverNode } | null = null;
  private hiss: AudioBuffer | null = null;

  constructor(game: Game) {
    super(game);
  }

  override unlock(): void {
    super.unlock();
    const c = this.context;
    if (!c || this.room || !this.volume) return;
    const out = c.createGain();
    out.connect(c.destination);
    // A hall made of decaying noise.
    const echo = c.createConvolver();
    const long = Math.floor(c.sampleRate * 1.9);
    const tail = c.createBuffer(2, long, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = tail.getChannelData(ch);
      for (let i = 0; i < long; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / long) ** 3.2;
    }
    echo.buffer = tail;
    const wet = c.createGain();
    wet.gain.value = 0.22;
    echo.connect(wet).connect(out);
    this.hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const noise = this.hiss.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;

    const far = c.createBiquadFilter();
    far.type = 'lowpass';
    far.frequency.value = 1500;
    const { music, voices } = this.volume;
    music.disconnect();
    voices.disconnect();
    const quieter = c.createGain();
    quieter.gain.value = 0.6;
    music.connect(far).connect(quieter);
    quieter.connect(out);
    quieter.connect(echo);
    voices.connect(out);
    const some = c.createGain();
    some.gain.value = 0.35;
    voices.connect(some).connect(echo);

    // Wind, and something under it.
    const drone = c.createGain();
    drone.gain.value = 0;
    drone.connect(out);
    for (const [hz, level] of [[41, 0.05], [41.6, 0.05], [61.7, 0.022]]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.value = hz;
      const g = c.createGain();
      g.gain.value = level;
      o.connect(g).connect(drone);
      o.start();
    }
    const wind = c.createBufferSource();
    wind.buffer = this.hiss;
    wind.loop = true;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 320;
    band.Q.value = 1.4;
    const gust = c.createOscillator();
    gust.frequency.value = 0.07;
    const depth = c.createGain();
    depth.gain.value = 190;
    gust.connect(depth).connect(band.frequency);
    gust.start();
    const breeze = c.createGain();
    breeze.gain.value = 0.035;
    wind.connect(band).connect(breeze).connect(drone);
    wind.start();
    this.room = { out, drone, echo };
  }

  /** The wind and the hum under everything, from 0 to 1. They go with the music button. */
  air(level: number): void {
    if (this.room && this.context) this.room.drone.gain.setTargetAtTime(this.music ? level : 0, this.context.currentTime, 0.8);
  }

  /** Everything goes quiet when the page is put away. */
  leave(): void {
    if (this.room && this.context) this.room.drone.gain.setTargetAtTime(0, this.context.currentTime, 0.05);
  }

  protected override start(buffer: AudioBuffer, kind: 'music' | 'voices'): AudioBufferSourceNode {
    const source = super.start(buffer, kind);
    if (kind === 'music') source.playbackRate.value = 0.86;
    return source;
  }

  /** One-off noises. They stay silent when both music and voices are off. */
  make(noise: Noise, loud = 1): void {
    const c = this.context;
    if (!c || !this.room || (!this.music && this.talking === 'off')) return;
    const now = c.currentTime;
    const envelope = (peak: number, attack: number, long: number, at = now, wet = false) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * loud), at + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, at + long);
      g.connect(this.room!.out);
      if (wet) g.connect(this.room!.echo);
      return g;
    };
    const rush = (hz: number, q: number, type: BiquadFilterType, to: AudioNode, long: number, at = now) => {
      const s = c.createBufferSource();
      s.buffer = this.hiss;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = hz;
      f.Q.value = q;
      s.connect(f).connect(to);
      s.start(at, Math.random());
      s.stop(at + long);
    };
    const tone = (type: OscillatorType, from: number, to: number, long: number, out: AudioNode, at = now) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(from, at);
      o.frequency.exponentialRampToValueAtTime(to, at + long);
      o.connect(out);
      o.start(at);
      o.stop(at + long);
    };
    if (noise === 'step') rush(260 + Math.random() * 160, 0.8, 'lowpass', envelope(0.13, 0.008, 0.13), 0.14);
    if (noise === 'switch') { rush(2600, 2, 'bandpass', envelope(0.25, 0.002, 0.04), 0.05); tone('square', 190, 90, 0.03, envelope(0.05, 0.002, 0.03)); }
    if (noise === 'monitor') { rush(1500, 0.7, 'bandpass', envelope(0.12, 0.02, 0.22), 0.23); tone('sine', 140, 900, 0.16, envelope(0.05, 0.02, 0.18)); }
    if (noise === 'static') rush(2400, 0.4, 'highpass', envelope(0.07, 0.01, 0.28), 0.3);
    if (noise === 'knock') for (const d of [0, 0.19, 0.44]) tone('sine', 150, 60, 0.12, envelope(0.4, 0.004, 0.14, now + d, true), now + d);
    if (noise === 'chime') [523, 659, 784, 1047, 784, 1047].forEach((hz, i) => tone('triangle', hz, hz * 0.998, 1.1, envelope(0.13, 0.01, 1.2, now + i * 0.24, true), now + i * 0.24));
    if (noise === 'scare') {
      // A brass section falling down some stairs.
      const g = envelope(0.24, 0.02, 0.95, now, true);
      for (const hz of [311, 330, 467, 494, 740, 1109]) tone('sawtooth', hz, hz * 1.35, 0.95, g);
      rush(900, 0.8, 'bandpass', envelope(0.35, 0.01, 0.8), 0.85);
      tone('sine', 95, 32, 0.6, envelope(0.7, 0.01, 0.7));
    }
  }
}
