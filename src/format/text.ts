import { TEXT_COLS, TEXT_LINES } from './screen.ts';

/** Break speech into pages of at most two 40-column lines. */
export function paginate(text: string): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (word.length > TEXT_COLS) throw new Error(`Word is too long for one line: ${word}`);
    if (line && line.length + 1 + word.length > TEXT_COLS) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  lines.push(line);
  const pages: string[] = [];
  for (let i = 0; i < lines.length; i += TEXT_LINES) pages.push(lines.slice(i, i + TEXT_LINES).join('\n'));
  return pages;
}

/** For each page of a line, only what is between double quotes, which may run on from one page to the next. */
export function quoted(pages: string[]): string[] {
  let open = false;
  return pages.map((page) => page.split('"').filter((_, i, parts) => {
    const inside = open;
    if (i < parts.length - 1) open = !open;
    return inside;
  }).join(' '));
}
