/** Lines that somebody has recorded, for the remastered games. Where there are none, or not yet, the throat in voice.ts says the line. */
import type { Spoken } from '../../../format/spoken.ts';
import { type TakesIndex, takeName } from '../../../format/takes.ts';

export interface Take {
  ms: number;
  /** The sound, or null if it couldn't be had. */
  sound: Promise<ArrayBuffer | null>;
}

export class Takes {
  private index: TakesIndex | null = null;
  private readonly parts = new Map<number, Promise<ArrayBuffer | null>>();
  private readonly get: (file: string) => Promise<Response>;
  private readonly folder: string;
  private readonly ready: Promise<void>;
  private wanted: Spoken[] = [];

  constructor(game: string, get: (file: string) => Promise<Response> = (file) => fetch(file)) {
    this.get = get;
    this.folder = `voices/${game}/`;
    this.ready = this.load();
  }

  /** Opened straight from disk, or built without recordings, there's nothing to find, and that's fine. */
  private async load(): Promise<void> {
    try {
      const found = await this.get(`${this.folder}index.json`);
      if (!found.ok) return;
      this.index = (await found.json()) as TakesIndex;
    } catch {
      // There's nothing to play, then.
    }
  }

  /** What can be said tonight is fetched ahead of time, one file after the other, so that nobody has to be waited for. Other nights' lines stay where they are. */
  async expect(lines: Spoken[]): Promise<void> {
    this.wanted = lines;
    await this.ready;
    const parts = new Set(lines.flatMap(({ who, text }) => this.at(who, text)?.[0] ?? []));
    for (const i of this.parts.keys()) if (!parts.has(i)) this.parts.delete(i);
    for (const i of parts) if (this.wanted === lines) await this.part(i);
  }

  private part(i: number): Promise<ArrayBuffer | null> {
    let part = this.parts.get(i);
    if (!part) {
      part = this.get(this.folder + this.index!.parts[i]).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      this.parts.set(i, part);
      // A connection that dropped once may be back for the next line.
      void part.then((got) => { if (!got) this.parts.delete(i); });
    }
    return part;
  }

  private at(who: string, text: string): TakesIndex['lines'][string][string] | null {
    const lines = this.index && Object.hasOwn(this.index.lines, who) ? this.index.lines[who] : null;
    const name = takeName(text);
    return lines && Object.hasOwn(lines, name) ? lines[name] : null;
  }

  find(who: string, text: string): Take | null {
    const found = this.at(who, text);
    if (!found) return null;
    const [part, at, bytes, ms] = found;
    return { ms, sound: this.part(part).then((all) => all?.slice(at, at + bytes) ?? null) };
  }
}

/** Lips have to follow a recording by ear: how loud it is opens them, and how sharp it sounds widens them. One for every `LIPS_MS`. */
export const LIPS_MS = 20;
export function follow(samples: Float32Array, rate: number): { open: number; wide: number }[] {
  const block = Math.round((rate * LIPS_MS) / 1000);
  const heard = Array.from({ length: Math.ceil(samples.length / block) }, (_, k) => {
    const [from, to] = [k * block, Math.min(samples.length, (k + 1) * block)];
    let [sum, turns] = [0, 0];
    for (let i = from; i < to; i++) {
      sum += samples[i] * samples[i];
      if (i > from && samples[i] >= 0 !== samples[i - 1] >= 0) turns++;
    }
    return { loud: Math.sqrt(sum / (to - from)), hz: (turns * rate) / 2 / (to - from) };
  });
  const loudest = heard.map((h) => h.loud).sort((a, b) => a - b)[Math.floor(heard.length * 0.92)] || 1;
  let open = 0;
  return heard.map(({ loud, hz }) => {
    const level = loud / loudest;
    // An S is loud too, but it's made behind closed teeth.
    const want = level < 0.08 ? 0 : Math.min(1, level) * (hz > 2600 ? 0.25 : 1);
    open += (want - open) * (want > open ? 0.7 : 0.45);
    return { open: open < 0.04 ? 0 : open, wide: open < 0.04 ? 0 : Math.max(-1, Math.min(1, (hz - 900) / 1100)) };
  });
}
