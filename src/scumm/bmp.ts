import type { Image } from '../format/types.ts';
import { PALETTE, colorOf } from '../format/screen.ts';
import { FONT_FIRST, FONT_LAST, glyphPixel } from '../format/font.ts';

/** Where our colors sit in the exported 256-color palette. Color 0 stays free: costumes use it as see-through. */
export const FIRST_COLOR = 16;

/** A SCUMM palette. The built-in crosshair is drawn with colors 0 and 15. */
function gamePalette(size: number): number[][] {
  const pal: number[][] = Array.from({ length: size }, () => [0, 0, 0]);
  pal[15] = [255, 255, 255];
  // SCUMM treats pure white above color 15 as "leave this color alone", so white is a hair darker.
  PALETTE.forEach((c, i) => (pal[FIRST_COLOR + i] = c.map((n) => Math.min(n, 251))));
  return pal;
}

function bmp(w: number, h: number, pixel: (x: number, y: number) => number, palette: number[][]): Buffer {
  const stride = (w + 3) & ~3;
  const start = 54 + palette.length * 4;
  const out = Buffer.alloc(start + stride * h);
  out.write('BM');
  out.writeUInt32LE(out.length, 2);
  out.writeUInt32LE(start, 10);
  out.writeUInt32LE(40, 14);
  out.writeInt32LE(w, 18);
  out.writeInt32LE(h, 22);
  out.writeUInt16LE(1, 26);
  out.writeUInt16LE(8, 28);
  out.writeUInt32LE(stride * h, 34);
  out.writeUInt32LE(palette.length, 46);
  palette.forEach(([r, g, b], i) => out.set([b, g, r, 0], 54 + i * 4));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[start + (h - 1 - y) * stride + x] = pixel(x, y);
  return out;
}

export const roomBmp = (img: Image) =>
  bmp(img[0].length, img.length, (x, y) => FIRST_COLOR + colorOf(img[y][x]), gamePalette(256));
/** Costumes number their own few colors, from 1. `codes` lists which those are. */
export const costumeBmp = (img: Image, codes: string[]) =>
  bmp(img[0].length, img.length, (x, y) => codes.indexOf(img[y][x]) + 1,
    [[0, 0, 0], ...Array.from({ length: 31 }, (_, i) => (codes[i] ? PALETTE[colorOf(codes[i])] : [0, 0, 0]))]);

/**
 * The font as a SCUMM CHAR block. ScummC has a tool for this, but it trims blank columns off
 * each letter, and SCUMM then starts lines of speech a pixel or two too far left.
 */
export function fontFile(): Buffer {
  const count = FONT_LAST + 1;
  const table = Buffer.alloc(4 + count * 4);
  table[0] = 1; // bits per pixel
  table[1] = 8; // line height
  table.writeUInt16LE(count, 2);
  const glyphs: Buffer[] = [];
  for (let code = FONT_FIRST; code <= FONT_LAST; code++) {
    table.writeUInt32LE(table.length + glyphs.length * 12, 4 + code * 4);
    const rows = Array.from({ length: 8 }, (_, y) =>
      Array.from({ length: 8 }, (_, x) => (glyphPixel(code, x, y) ? 0x80 >> x : 0)).reduce((sum, bit) => sum + bit, 0));
    glyphs.push(Buffer.from([8, 8, 0, 0, ...rows]));
  }
  const body = Buffer.concat([table, ...glyphs]);
  const head = Buffer.alloc(29);
  head.write('CHAR');
  head.writeUInt32BE(head.length + body.length, 4);
  head.writeUInt32LE(6 + body.length, 8);
  head.writeUInt16LE(0x0363, 12);
  return Buffer.concat([head, body]);
}

/** One rectangular floor, as a ScummC .box file: box list, route table, empty scale table. */
export function boxFile(f: { x1: number; y1: number; x2: number; y2: number }): Buffer {
  const box = Buffer.alloc(21);
  [f.x1, f.y1, f.x2, f.y1, f.x2, f.y2, f.x1, f.y2].forEach((n, i) => box.writeInt16LE(n, 1 + i * 2));
  box.writeUInt16LE(255, 19);
  const block = (tag: string, data: Buffer) => {
    const head = Buffer.alloc(8);
    head.write(tag);
    head.writeUInt32BE(data.length + 8, 4);
    return Buffer.concat([head, data]);
  };
  return Buffer.concat([
    block('boxd', box),
    block('BOXM', Buffer.from([0xff, 0, 1, 0, 0xff, 1, 1, 1, 0xff, 0xff])),
    block('SCAL', Buffer.alloc(32)),
  ]);
}
