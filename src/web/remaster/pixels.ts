/** For anything nobody has painted, from a scenario somebody changed: the old picture, softened, so that nothing is ever missing. */
import { PALETTE, colorOf } from '../../format/screen.ts';
import type { Image } from '../../format/types.ts';

const kept = new WeakMap<Image, HTMLCanvasElement>();
export function picture(g: CanvasRenderingContext2D, img: Image, x: number, y: number, mirror = false): void {
  let c = kept.get(img);
  if (!c) {
    c = document.createElement('canvas');
    [c.width, c.height] = [img[0].length, img.length];
    const to = c.getContext('2d')!;
    const data = to.createImageData(c.width, c.height);
    img.forEach((row, j) => [...row].forEach((code, i) => {
      if (code !== '.') data.data.set([...PALETTE[colorOf(code)], 255], (j * c!.width + i) * 4);
    }));
    to.putImageData(data, 0, 0);
    kept.set(img, c);
  }
  g.save();
  g.imageSmoothingEnabled = true;
  g.translate(x + (mirror ? c.width : 0), y);
  g.scale(mirror ? -1 : 1, 1);
  g.drawImage(c, 0, 0);
  g.restore();
}
