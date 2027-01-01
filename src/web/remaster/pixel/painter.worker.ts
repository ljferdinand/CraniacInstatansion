/** Paints places on a thread of its own, so that nobody has to stand still for it. The build puts this, bundled, into the page as text. */
import { paintLayer } from './studio.ts';

self.onmessage = ({ data: { id, wide } }: MessageEvent<{ id: string; wide: number }>) => {
  const layers = paintLayer(id, wide);
  (self as unknown as { postMessage(m: unknown, move: Transferable[]): void }).postMessage({ id, layers }, layers.map((l) => l.data.buffer));
};
