/**
 * Turns lettering into dots. Draws each letter of a few free fonts once, at the size where it sits on a grid of pixels, and keeps the grid.
 * The result is src/web/remaster/pixel/letters.ts, so this only has to run again after changing a font or a sign.
 * Needs Playwright and a Chromium for it, which the game itself does not.
 *
 *   node tools/build-letters.ts
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const file = (font: string, weight = 400) => readFileSync(`node_modules/@fontsource/${font}/files/${font}-latin-${weight}-normal.woff2`).toString('base64');
const TEXT = `${Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')}“”‘’–—…¢éñü°½`;
/** Whole alphabets: what they're called here, the font, and the size at which it fits the grid. */
const FONTS = { big: ['jersey-15', 400, 27], say: ['jersey-10', 400, 18.7], tiny: ['tiny5', 400, 8], scream: ['creepster', 400, 30], shriek: ['creepster', 400, 44], vow: ['uncial-antiqua', 400, 25], verse: ['uncial-antiqua', 400, 35] } as const;
/** Signs, traced as they stand. */
const SIGNS = {
  driveIn: ['Drive-In', 'oleo-script', 700, 92], ofThe: ['of the', 'oleo-script', 700, 32], damned: ['DAMNED', 'creepster', 400, 118], snackBar: ['Snack Bar', 'oleo-script', 700, 28], tickets: ['Tickets', 'oleo-script', 700, 21],
  nowShowing: ['Now Showing', 'oleo-script', 700, 18], theEnd: ['The End', 'oleo-script', 700, 70], pop: ['Pop!', 'oleo-script', 700, 17], sno: ['Sno', 'oleo-script', 700, 15], ply: ['New! 2-Ply', 'oleo-script', 700, 19],
  houseOn: ['The House on', 'new-rocker', 400, 46], dredge: ['Dredge', 'new-rocker', 400, 124], hill: ['Hill', 'new-rocker', 400, 124],
  low: ['LOW', 'piedra', 400, 138], tide: ['TIDE', 'piedra', 400, 138], slack: ['Slack', 'oleo-script', 700, 34], harbor: ['Harbor', 'oleo-script', 700, 34], ferry: ['FERRY', 'black-ops-one', 400, 21],
  chowder: ['Chowder House', 'oleo-script', 700, 21], office: ['HARBOR OFFICE', 'cinzel-decorative', 700, 15], gifts: ['Gifts of', 'oleo-script', 700, 22], theSea: ['the Sea', 'oleo-script', 700, 22], arcade: ['ARCADE', 'black-ops-one', 400, 18],
  slackBig: ['Slack', 'oleo-script', 700, 62], harborBig: ['Harbor', 'oleo-script', 700, 62],
  chiaroscuro: ['Chiaroscuro', 'uncial-antiqua', 400, 58], livingLight: ['The Living Light', 'cinzel-decorative', 700, 28],
  perseverance: ['PERSEVERANCE', 'cinzel-decorative', 700, 25], hope: ['HOPE', 'cinzel-decorative', 700, 17],
} as const;

const roots = [process.cwd(), execSync('npm root -g').toString().trim()];
const { chromium } = createRequire(`${roots[1]}/x.js`)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
const load = [...new Set([...Object.values(FONTS).map(([f, w]) => `${f} ${w}`), ...Object.values(SIGNS).map(([, f, w]) => `${f} ${w}`)])].map((s) => { const [f, w] = s.split(' '); return [f, w, file(f, +w)]; });
const out: { fonts: Record<string, unknown>; signs: Record<string, unknown> } = await page.evaluate(async ([load, fonts, signs, text]: any) => {
  for (const [f, w, data] of load) (document.fonts as any).add(await new FontFace(f, `url(data:font/woff2;base64,${data})`, { weight: w }).load());
  const c = document.createElement('canvas');
  [c.width, c.height] = [700, 260];
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const trace = (s: string, font: string) => {
    g.clearRect(0, 0, 700, 260);
    g.font = font;
    g.fillText(s, 40, 160);
    const a = g.getImageData(0, 0, 700, 260).data;
    const on = (x: number, y: number) => a[(y * 700 + x) * 4 + 3] > 118;
    let [x1, y1, x2, y2] = [700, 260, -1, -1];
    for (let y = 0; y < 260; y++) for (let x = 0; x < 700; x++) if (on(x, y)) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    const wide = Math.round(g.measureText(s).width);
    if (x2 < 0) return [wide, 0, 0, 0, 0, ''];
    let bits = '';
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) bits += on(x, y) ? 1 : 0;
    let hex = '';
    for (let i = 0; i < bits.length; i += 4) hex += parseInt(bits.slice(i, i + 4).padEnd(4, '0'), 2).toString(16);
    return [wide, x1 - 40, y1 - 160, x2 - x1 + 1, y2 - y1 + 1, hex];
  };
  return {
    fonts: Object.fromEntries(Object.entries(fonts).map(([n, [f, w, size]]: any) => [n, Object.fromEntries([...text].map((ch: string) => [ch, trace(ch, `${w} ${size}px '${f}'`)]))])),
    signs: Object.fromEntries(Object.entries(signs).map(([n, [s, f, w, size]]: any) => [n, trace(s, `${w} ${size}px '${f}'`)])),
  };
}, [load, FONTS, SIGNS, TEXT]);
await browser.close();
writeFileSync('src/web/remaster/pixel/letters.ts', `/** Letters, dot by dot. Made by tools/build-letters.ts from fonts that are free under the SIL Open Font License: don't edit. */
/** How far to the next letter, where the dots start from there and from the line, how many across and down, and the dots, four to a digit. */
export type Glyph = readonly [next: number, x: number, y: number, w: number, h: number, dots: string];
export const FONTS: Record<${Object.keys(FONTS).map((f) => `'${f}'`).join(' | ')}, Record<string, Glyph>> = {
${Object.entries(out.fonts).map(([n, all]) => `  ${n}: ${JSON.stringify(all)},`).join('\n')}
};
export const SIGNS: Record<${Object.keys(SIGNS).map((f) => `'${f}'`).join(' | ')}, Glyph> = {
${Object.entries(out.signs).map(([n, s]) => `  ${n}: ${JSON.stringify(s)},`).join('\n')}
};
`);
