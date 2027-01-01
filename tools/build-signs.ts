/**
 * Traces the names of the scenarios for their title screens, in dots half the size of the game's own, so that src/content/brush.ts can tell which way
 * an edge faces and carve it. The result is src/content/signs.ts, so this only has to run again after changing a name or its lettering.
 * Needs Playwright and a Chromium for it, which the game itself does not.
 *
 *   node tools/build-signs.ts
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

/** What it says, the font and its weight, and how wide and tall to make it in the game's pixels. */
const SIGNS = {
  driveIn: ['Drive-In', 'oleo-script', 700, 150, 36], ofThe: ['of the', 'oleo-script', 700, 40, 14], damned: ['DAMNED', 'creepster', 400, 176, 50],
  houseOn: ['The House on', 'new-rocker', 400, 126, 19], dredge: ['Dredge', 'new-rocker', 400, 158, 49], hill: ['Hill', 'new-rocker', 400, 82, 42],
  low: ['LOW', 'piedra', 400, 118, 46], tide: ['TIDE', 'piedra', 400, 142, 46],
  chiaroscuro: ['Chiaroscuro', 'uncial-antiqua', 400, 210, 38], living: ['The Living Light', 'cinzel-decorative', 700, 142, 15],
  station: ['STATION', 'black-ops-one', 400, 206, 36], zero: ['ZERO', 'black-ops-one', 400, 136, 42],
  beNot: ['Be Not', 'cinzel-decorative', 700, 118, 28], afraid: ['Afraid', 'cinzel-decorative', 700, 182, 48], years: ['1987 – 2026', 'black-ops-one', 400, 72, 8],
} as const;

const file = (font: string, weight: number) => readFileSync(`node_modules/@fontsource/${font}/files/${font}-latin-${weight}-normal.woff2`).toString('base64');
const { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/x.js`)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
const load = [...new Map(Object.values(SIGNS).map(([, f, w]) => [`${f} ${w}`, [f, w, file(f, w)]])).values()];
const out: Record<string, [number, number, string]> = await page.evaluate(async ([load, signs]: any) => {
  for (const [f, w, data] of load) (document.fonts as any).add(await new FontFace(f, `url(data:font/woff2;base64,${data})`, { weight: w }).load());
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { willReadFrequently: true })!;
  return Object.fromEntries(Object.entries(signs).map(([n, [s, f, weight, w, h]]: any) => {
    g.font = `${weight} 200px '${f}'`;
    const m = g.measureText(s);
    const [wide, tall] = [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent];
    [c.width, c.height] = [w * 2, h * 2];
    g.setTransform((w * 2) / wide, 0, 0, (h * 2) / tall, 0, 0);
    g.font = `${weight} 200px '${f}'`;
    g.fillText(s, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    const a = g.getImageData(0, 0, w * 2, h * 2).data;
    let hex = '';
    for (let i = 0; i < w * h * 4; i += 4) hex += [0, 1, 2, 3].reduce((n, k) => n * 2 + (a[(i + k) * 4 + 3] > 127 ? 1 : 0), 0).toString(16);
    return [n, [w, h, hex]];
  }));
}, [load, SIGNS]);
await browser.close();
writeFileSync('src/content/signs.ts', `/** The names on the title screens, dot by dot. Made by tools/build-signs.ts from fonts that are free under the SIL Open Font License: don't edit. */
/** How wide and tall in the game's pixels, and the dots: two across and two down for each pixel, four to a digit. */
export type Sign = readonly [w: number, h: number, dots: string];
export const SIGNS: Record<${Object.keys(SIGNS).map((n) => `'${n}'`).join(' | ')}, Sign> = {
${Object.entries(out).map(([n, s]) => `  ${n}: ${JSON.stringify(s)},`).join('\n')}
};
`);
