/** How recorded lines are found: by who says them, and by the words themselves. So a line that's rewritten is simply one nobody has recorded yet. */

/** Everything recorded for one scenario. The sound itself is in a few larger files, because a page can't have thousands of small ones. */
export interface TakesIndex {
  /** The files, by name, next to the page. */
  parts: string[];
  /** For each character, by what a line is called: which file, where in it, how many bytes, and how many milliseconds it takes to say. */
  lines: Record<string, Record<string, [part: number, at: number, bytes: number, ms: number]>>;
}

/** What the file of a line is called, without its ending: its first words, for people, and a number that stands for all of them, for the game. */
export function takeName(text: string): string {
  const plain = text.replace(/\s+/g, ' ').trim();
  const words = plain.toLowerCase().replaceAll("'", '').match(/[a-z\d]+/g) ?? [];
  let h = 0x811c9dc5;
  for (let i = 0; i < plain.length; i++) h = Math.imul(h ^ plain.charCodeAt(i), 0x01000193);
  return `${words.slice(0, 6).join('-').slice(0, 40)}-${(h >>> 0).toString(16).padStart(8, '0')}`;
}
