/** Lettering. All five are free to use under the SIL Open Font License, and travel inside the page. */
import boogaloo from '@fontsource/boogaloo/files/boogaloo-latin-400-normal.woff2';
import bungee from '@fontsource/bungee/files/bungee-latin-400-normal.woff2';
import creepster from '@fontsource/creepster/files/creepster-latin-400-normal.woff2';
import mali from '@fontsource/mali/files/mali-latin-700-normal.woff2';
import oleo from '@fontsource/oleo-script/files/oleo-script-latin-700-normal.woff2';
import { FONT } from './brush.ts';

const faces: [name: string, weight: string, file: string][] = [
  [FONT.say, '700', mali], [FONT.verb, '400', boogaloo], [FONT.neon, '700', oleo], [FONT.sign, '400', bungee], [FONT.scream, '400', creepster],
];
/** Signs are painted with these, so nothing can be painted before they're here. */
export const ready: Promise<unknown> = Promise.all(faces.map(async ([name, weight, file]) => {
  const face = new FontFace(name, `url(${file})`, { weight });
  (document.fonts as unknown as Set<FontFace>).add(await face.load());
})).catch(() => undefined);
