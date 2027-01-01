/** For anything nobody has painted, from a scenario somebody changed: the old picture, so that nothing is ever missing. */
import { PALETTE, colorOf } from '../../../format/screen.ts';
import type { Image } from '../../../format/types.ts';
import { S } from './paint.ts';
import { type Sheet, sheet } from './live.ts';

const kept = new WeakMap<Image, Sheet>();
/** x and y in pixels. */
export function picture(g: CanvasRenderingContext2D, img: Image, x: number, y: number, mirror = false): void {
  let c = kept.get(img);
  if (!c) {
    c = sheet(img[0].length, img.length);
    const to = c.getContext('2d')!;
    const data = to.createImageData(c.width, c.height);
    img.forEach((row, j) => [...row].forEach((code, i) => {
      if (code !== '.') data.data.set([...PALETTE[colorOf(code)], 255], (j * c!.width + i) * 4);
    }));
    to.putImageData(data, 0, 0);
    kept.set(img, c);
  }
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(x + (mirror ? c.width * S : 0), y);
  g.scale(mirror ? -S : S, S);
  g.drawImage(c, 0, 0);
  g.restore();
}
