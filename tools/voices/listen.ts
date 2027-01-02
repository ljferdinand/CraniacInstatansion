/** A page to hear recordings on and send bad ones back, and the game next to it. Only this computer can open either. */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { type IncomingMessage, type ServerResponse, createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { type Line, linesOf, recorded, recordings, sayable } from './lines.ts';

const PORT = Number(process.env.PORT ?? 8787);
/** As many as anybody would scroll through. Searching finds the others. */
const SHOWN = 200;
const MOODS = ['plain', 'big', 'hushed'];
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4' };
/** Where a recording goes that has to be done again. It can come back from there. */
const replaced = (file: string) => file.replace(/^recordings\//, 'recordings/replaced/');

export interface Row {
  game: string;
  who: string;
  pages: { name: string; text: string; file: string | null }[];
  /** What the recognizer made of it, if that was something else. */
  heard: string | null;
  /** Sent back, and not recorded again yet. */
  waiting: boolean;
  at: number;
}

const says = (l: Line) => l.pages.map((p) => p.text).join(' ');
const spokenOf = (l: Line) => l.pages.filter((p) => p.name && sayable(p.text));

/** Newest first. Without a search, only what was recorded, or sent back. */
export function rows(games: string[], search = ''): Row[] {
  const wanted = search.toLowerCase().split(/\s+/).filter(Boolean);
  const all = games.flatMap((game) => {
    const files = recorded(game);
    const old = recorded(`replaced/${game}`);
    const unclear = existsSync(`${recordings(game)}/check.txt`) ? readFileSync(`${recordings(game)}/check.txt`, 'utf8').split('\n') : [];
    const heard = new Map(unclear.filter(Boolean).map((row) => [row.slice(0, row.lastIndexOf(' | ')), row.slice(row.lastIndexOf(' | ') + 3)]));
    return linesOf(game).flatMap((l): Row[] => {
      const text = `${game} ${l.who} ${says(l)}`.toLowerCase();
      if (!wanted.every((w) => text.includes(w))) return [];
      const keys = spokenOf(l).map((p) => `${l.who}/${p.name}`);
      const waiting = keys.some((k) => !files.has(k) && old.has(k));
      if (!waiting && !keys.some((k) => files.has(k))) return [];
      return [{
        game, who: l.who, waiting, heard: heard.get(`${l.who} | ${says(l)}`) ?? null,
        pages: l.pages.filter((p) => p.text).map((p) => ({ ...p, file: files.get(`${l.who}/${p.name}`) ?? null })),
        at: Math.max(0, ...keys.flatMap((k) => (files.has(k) ? [statSync(files.get(k)!).mtimeMs] : []))),
      }];
    });
  });
  return all.sort((a, b) => Number(b.waiting) - Number(a.waiting) || b.at - a.at).slice(0, SHOWN);
}

const move = (from: string, to: string) => {
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
};

/** Sends a line back to be recorded again, in a mood if one is given, or takes that back. Only what is on the sheet can be named. */
export function send(games: string[], { game, who, name, mood, undo }: { game?: string; who?: string; name?: string; mood?: string; undo?: boolean }): boolean {
  if (!game || !games.includes(game)) return false;
  // A page can belong to several lines. The first one that has it stands for all of them.
  const line = linesOf(game).find((l) => l.who === who && l.pages.some((p) => p.name && p.name === name));
  if (!line) return false;
  const keys = spokenOf(line).map((p) => `${line.who}/${p.name}`);
  const files = recorded(game);
  const old = recorded(`replaced/${game}`);
  const picked = `${recordings(game)}/moods.json`;
  const moods: Record<string, string> = existsSync(picked) ? JSON.parse(readFileSync(picked, 'utf8')) : {};
  for (const key of keys) {
    delete moods[key];
    if (undo) {
      if (old.has(key) && !files.has(key)) move(old.get(key)!, old.get(key)!.replace('recordings/replaced/', 'recordings/'));
      continue;
    }
    if (mood && MOODS.includes(mood)) moods[key] = mood;
    if (files.has(key)) move(files.get(key)!, replaced(files.get(key)!));
  }
  writeFileSync(picked, `${JSON.stringify(moods, null, 1)}\n`);
  return true;
}

async function answer(games: string[], req: IncomingMessage, res: ServerResponse): Promise<void> {
  const reply = (code: number, type: string, body: string | Buffer) => void res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const ours = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  // Other pages in the same browser can reach this port too, but not with the right name, or not with the right origin.
  if (!ours.includes(req.headers.host ?? '')) return reply(403, 'text/plain', 'No');
  if (req.method === 'POST' && url.pathname === '/again') {
    if (!ours.some((o) => req.headers.origin === `http://${o}`)) return reply(403, 'text/plain', 'No');
    let body = '';
    for await (const piece of req) if ((body += piece).length > 10_000) return reply(413, 'text/plain', 'Too long');
    return send(games, JSON.parse(body)) ? reply(200, 'application/json', '{}') : reply(404, 'text/plain', 'No such line');
  }
  if (url.pathname === '/listen') return reply(200, TYPES['.html'], readFileSync('tools/voices/listen.html'));
  if (url.pathname === '/lines') return reply(200, TYPES['.json'], JSON.stringify(rows(games, url.searchParams.get('q') ?? '')));
  const root = resolve(url.pathname.startsWith('/recordings/') ? '.' : 'build/web');
  const file = resolve(join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
  const inside = file.startsWith(url.pathname.startsWith('/recordings/') ? resolve('recordings') + sep : root + sep);
  if (!inside || !existsSync(file) || !statSync(file).isFile()) return reply(404, 'text/plain', 'Nothing here');
  reply(200, TYPES[extname(file)] ?? 'application/octet-stream', readFileSync(file));
}

export function listen(games: string[], open: boolean): void {
  const ready = games.filter((g) => existsSync(`build/sheets/${g}/lines.json`));
  const server = createServer((req, res) => void answer(ready, req, res).catch((e) => res.writeHead(500).end(String(e))));
  server.on('error', (e: NodeJS.ErrnoException) => {
    console.error(e.code === 'EADDRINUSE' ? `Something is using port ${PORT} already, perhaps this, in another window. PORT=8788 in front of the command picks another one.` : e.message);
    process.exit(1);
  });
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`\nHear the recordings:  http://localhost:${PORT}/listen\nPlay the game:        http://localhost:${PORT}/\n\nCtrl+C when you're done.`);
    if (open && process.platform === 'darwin') spawn('open', [`http://localhost:${PORT}/listen`], { stdio: 'ignore' });
  });
}
