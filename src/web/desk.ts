/** Where a scenario's scripts can be read, rewritten and tried out, without leaving the game. */
import { FILES, type File } from '../content/scripts.ts';
import { type Show, shows } from '../content/shows.ts';
import { check } from '../script/check.ts';
import { plain } from '../script/parse.ts';
import type { Mistake } from '../script/parse.ts';
import { keep, original, own, paths, sitOut, sittingOut, text } from './texts.ts';

const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;

const mistakesIn = (show: Show, file: File, source: string): Mistake[] => {
  const path = `${show.scenario.base.id}/${file}`;
  return check(show.scenario, `src/content/${show.scenario.base.id}/script/${file}.txt`, source, original(path));
};

/** Before the game starts: own scripts that don't fit any more, say because the game has changed since, sit out until somebody mends them. */
export function rehearsed(): boolean {
  const unfit = !sittingOut && shows.some((show) => (Object.keys(FILES) as File[]).some((file) => {
    const mine = own(`${show.scenario.base.id}/${file}`);
    return mine !== null && mistakesIn(show, file, mine).length > 0;
  }));
  if (unfit && sitOut(true)) {
    location.reload();
    return false;
  }
  if (!sittingOut) sitOut(false);
  return true;
}

/** Which line of which script somebody said, going by a page of it with its blanks filled in. */
function whereSaid(scripts: [File, string][], said: string): { file: File; line: number } | null {
  let best: { file: File; line: number } | null = null;
  let most = 7;
  for (const [file, source] of scripts) {
    plain(source).split('\n').forEach((line, i) => {
      if (/^(#|\[|==|SCENE:|WORDS:|REACTION:)/.test(line)) return;
      const words = line.replace(/^[^:]*: */, '');
      const same = words.includes(said) ? said.length : Math.max(0, ...words.split(/\{[^}]*\}/).map((s) => s.trim()).filter((s) => said.includes(s)).map((s) => s.length));
      if (same > most) [best, most] = [{ file, line: i + 1 }, same];
    });
  }
  return best;
}

export function openDesk(getShow: () => Show, lastSaid: () => string | null): void {
  const dialog = $<HTMLDialogElement>('#desk');
  const files = $<HTMLSelectElement>('#script');
  const page = $<HTMLTextAreaElement>('#page');
  const report = $('#report');
  const search = $<HTMLInputElement>('#search');
  /** What has been typed since the page was loaded, by path. */
  const drafts = new Map<string, string>();
  const pathOf = (file: string) => `${getShow().scenario.base.id}/${file}`;
  /** Somebody's own script, even while it sits out. */
  const current = (path: string) => drafts.get(path) ?? own(path) ?? original(path);
  const file = () => files.value as File;

  const say = (...lines: (string | Node)[]) => {
    report.replaceChildren(...lines.map((l) => {
      const p = document.createElement('p');
      p.append(l);
      return p;
    }));
    report.scrollTop = 0;
  };
  const list = () => {
    const chosen = files.value;
    files.replaceChildren(...Object.entries(FILES).map(([id, about]) => new Option(`${id}: ${about}${current(pathOf(id)) === original(pathOf(id)) ? '' : ' (changed)'}`, id)));
    files.value = chosen || 'talk';
  };
  const show = () => {
    page.value = current(pathOf(file()));
    page.scrollTop = 0;
    page.setSelectionRange(0, 0);
  };
  /** Puts what's between two places in the middle of the page, selected. */
  const select = (from: number, to: number) => {
    page.focus();
    page.setSelectionRange(from, to);
    // Lines don't wrap, so their number says how far down they are.
    const above = page.value.slice(0, from).split('\n').length - 1;
    page.scrollTop = above * parseFloat(getComputedStyle(page).lineHeight) - page.clientHeight / 3;
    page.scrollLeft = 0;
  };
  const goTo = (line: number) => {
    const lines = page.value.split('\n');
    const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
    select(from, from + (lines[line - 1]?.length ?? 0));
  };

  page.addEventListener('input', () => {
    drafts.set(pathOf(file()), page.value);
  });
  files.addEventListener('change', () => {
    list();
    show();
    say();
  });
  search.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const wanted = search.value.toLowerCase();
    if (!wanted) return;
    // From where the last one was, through the other scripts, and around.
    const all = Object.keys(FILES);
    const first = all.indexOf(file());
    for (let i = 0; i <= all.length; i++) {
      const id = all[(first + i) % all.length];
      const source = current(pathOf(id));
      const at = source.toLowerCase().indexOf(wanted, i ? 0 : page.selectionEnd);
      if (at < 0) continue;
      if (id !== file()) {
        files.value = id;
        show();
      }
      say();
      select(at, at + wanted.length);
      return search.focus();
    }
    say(`"${search.value}" isn't in any of these scripts.`);
  });

  $('#use').addEventListener('click', () => {
    const changed = [...drafts].filter(([path, source]) => source !== text(path) || sittingOut);
    // While they sit out, all of them have to be right before they're back in.
    const trying = new Map(sittingOut ? [...paths().flatMap((p): [string, string][] => (own(p) === null ? [] : [[p, own(p)!]])), ...changed] : changed);
    if (!trying.size) return say("Nothing has changed. Rewrite something first, and it's in the game as soon as you press this.");
    const wrong = [...trying].flatMap(([path, source]) => {
      const [id, name] = path.split('/') as [string, File];
      const of = shows.find((s) => s.scenario.base.id === id)!;
      return mistakesIn(of, name, source).map((m) => ({ ...m, id, name }));
    });
    if (wrong.length) {
      const here = getShow().scenario.base.id;
      return say(`${wrong.length === 1 ? 'One thing needs' : `${wrong.length} things need`} another look before the game can use this:`, ...wrong.slice(0, 50).map(({ at, message, id, name }) => {
        const words = `${id === here ? '' : `${id}/`}${name}${at ? `, line ${at}` : ''}: ${message}`;
        if (!at || id !== here) return words;
        const link = document.createElement('button');
        link.type = 'button';
        link.textContent = words;
        link.addEventListener('click', () => {
          if (file() !== name) {
            files.value = name;
            show();
          }
          goTo(at);
        });
        return link;
      }));
    }
    if (![...trying].every(([path, source]) => keep(path, source === original(path) ? null : source))) return say("This browser doesn't let the page keep anything, so it can't use your script. You can still copy it.");
    sitOut(false);
    location.reload();
  });
  let sure = false;
  const reset = $<HTMLButtonElement>('#reset');
  const ask = (now: boolean) => {
    sure = now;
    reset.textContent = sure ? 'Lose your version? Click again' : 'Put the original back';
  };
  reset.addEventListener('blur', () => ask(false));
  reset.addEventListener('click', () => {
    const path = pathOf(file());
    if (current(path) === original(path)) return say('This is the original.');
    if (!sure) return ask(true);
    ask(false);
    drafts.set(path, original(path));
    list();
    show();
    say('This is the original again. Press "Use it" to play with it.');
  });
  $('#copy').addEventListener('click', () => {
    navigator.clipboard.writeText(page.value).then(() => say('Copied.'), () => {
      page.select();
      say('The browser would not let the page copy this. It is selected, so you can copy it yourself.');
    });
  });
  // A page inside another one is seldom allowed to download anything.
  $('#download').hidden = window.self !== window.top;
  $('#download').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([page.value], { type: 'text/plain' }));
    link.download = `${pathOf(file()).replace('/', '-')}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  const upload = $<HTMLInputElement>('#upload');
  upload.addEventListener('change', () => {
    void upload.files?.[0]?.text().then((source) => {
      page.value = source;
      drafts.set(pathOf(file()), page.value);
      upload.value = '';
      list();
      say(`This is your file now, in place of ${file()}. Press "Use it" to play with it.`);
    });
  });
  $('#shut').addEventListener('click', () => dialog.close());

  $('#edit').addEventListener('click', (e) => {
    (e.currentTarget as HTMLElement).blur();
    const said = lastSaid();
    const found = said ? whereSaid(Object.keys(FILES).map((f) => [f as File, current(pathOf(f))]), said) : null;
    list();
    if (found) files.value = found.file;
    show();
    dialog.showModal();
    say(...(sittingOut ? ["The game started without your scripts, because something in them doesn't fit. Press \"Use it\" to see what."]
      : found ? [`This is the last thing that was said. Change any words you like, and press "Use it".`] : ['Change any words you like, and press "Use it".']));
    if (found) goTo(found.line);
  });
  if (sittingOut) $('#edit').textContent = 'Your script needs a look';
  else if (paths().some((p) => own(p) !== null)) $('#edit').textContent = 'Edit your script';
}
