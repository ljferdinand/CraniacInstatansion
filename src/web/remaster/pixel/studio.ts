/** Painting a place takes a good part of a second, so it's done ahead of time, and off to the side. */
import type { Game } from '../../../format/types.ts';
import { type Sheet, sheet, shown } from './live.ts';
import { Paint, S } from './paint.ts';
import { artsOf, painted } from './rooms/index.ts';
import { ROOM } from './panel.ts';

interface Layer { w: number; h: number; data: Uint8ClampedArray }
/** All of a place's layers, as dots. `wide` is the room's width. */
export function paintLayer(game: string, id: string, wide: number): Layer[] {
  return artsOf(game)[id].layers.map(({ depth, paint }) => {
    const across = Math.ceil(320 + (wide - 320) * depth);
    const p = new Paint(across, ROOM);
    paint(p, across);
    return { w: p.w, h: p.h, data: p.finish() };
  });
}

/** An object as it looks in one of its states, and where it goes, in pixels. */
export interface Thing { c: Sheet; x: number; y: number }

export class Studio {
  private readonly done = new Map<string, Sheet[]>();
  private readonly things = new Map<string, Thing | null>();
  /** For each place, its air and its lamps, without the picture. */
  private readonly air = new Map<string, Paint>();
  private worker: Worker | null = null;
  private busy: { since: number } | null = null;

  /** `script` is painter.worker.ts as text. Where pages may not have workers, painting happens right when it's needed. */
  constructor(script: string) {
    try {
      this.worker = new Worker(URL.createObjectURL(new Blob([script], { type: 'text/javascript' })));
      this.worker.onerror = () => this.quit();
      this.worker.onmessage = ({ data }: MessageEvent<{ key: string; layers: Layer[] }>) => {
        this.busy = null;
        if (!this.done.has(data.key)) this.done.set(data.key, data.layers.map(({ w, h, data: dots }) => {
          const c = sheet(w, h);
          c.getContext('2d')!.putImageData(new ImageData(dots as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
          return c;
        }));
      };
    } catch { this.quit(); }
  }
  private quit(): void {
    this.worker?.terminate();
    this.worker = this.busy = null;
  }

  /** Starts on whatever is needed next: where everybody is, and then everywhere else. */
  prepare(game: Game, here: string): void {
    if (!this.worker || this.busy) return;
    const rooms = [...game.rooms].sort((a, b) => Number(b.id === here) - Number(a.id === here));
    const next = rooms.find((r) => artsOf(game.id)[r.id] && !this.done.has(`${game.id} ${r.id}`));
    if (!next) return;
    this.busy = { since: performance.now() };
    this.worker.postMessage({ game: game.id, id: next.id, wide: next.image[0].length });
  }

  /** The layers of a place, furthest first, or null while somebody is still painting them. */
  layers(game: string, id: string, wide: number): Sheet[] | null {
    const key = `${game} ${id}`;
    let all = this.done.get(key);
    if (!all) {
      // Nobody waits for a worker that never answers.
      if (this.worker && (!this.busy || performance.now() - this.busy.since < 9000)) return null;
      this.quit();
      all = paintLayer(game, id, wide).map(({ w, h, data }) => {
        const c = sheet(w, h);
        c.getContext('2d')!.putImageData(new ImageData(data as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
        return c;
      });
      this.done.set(key, all);
    }
    return all;
  }

  thing(game: string, room: string, id: string, state: number, box: readonly number[], wide: number): Thing | null {
    const place = `${game} ${room}`;
    const key = `${place} ${id} ${state}`;
    let t = this.things.get(key);
    if (t === undefined) {
      let near = this.air.get(place);
      if (!near) {
        // A canvas of one dot takes no time to paint, and still hears about every lamp.
        near = new Paint(0.5, 0.5);
        artsOf(game)[room].layers.at(-1)!.paint(near, wide);
        this.air.set(place, near);
      }
      const p = painted(artsOf(game)[room], near, id, state, box);
      this.things.set(key, (t = p && { c: shown(p.p), x: Math.round(p.x * S), y: Math.round(p.y * S) }));
    }
    return t;
  }
}
