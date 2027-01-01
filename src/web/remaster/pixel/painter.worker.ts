/** Paints places on a thread of its own, so that nobody has to stand still for it. The build puts this, bundled, into the page as text. */
import { paintLayer } from './studio.ts';

self.onmessage = ({ data: { game, id, wide } }: MessageEvent<{ game: string; id: string; wide: number }>) => {
  const layers = paintLayer(game, id, wide);
  (self as unknown as { postMessage(m: unknown, move: Transferable[]): void }).postMessage({ key: `${game} ${id}`, layers }, layers.map((l) => l.data.buffer));
};
