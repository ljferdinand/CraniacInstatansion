"""
Records every line that has no recording yet, with Qwen3-TTS copying the voices in tools/voices/cast. See "Recorded voices" in the README.

  python tools/voices/record.py drivein [--named] [--minutes 30] [--who crumb,pell]

`npm run voices -- update` does this for you, and everything before and after it.

A line whose words changed has a new name, so only those are recorded again. Every take is listened to by a speech recognizer, which also says where
to cut a line that is shown in two pages. What it couldn't make out after three takes is listed in recordings/<game>/check.txt.
"""
import argparse, contextlib, glob, io, json, os, re, time, warnings
warnings.filterwarnings('ignore')
import librosa, numpy as np, sherpa_onnx, soundfile as sf, torch
# It complains about a speedup that isn't made for Macs.
with contextlib.redirect_stdout(io.StringIO()): from qwen_tts import Qwen3TTSModel

HERE = os.path.dirname(os.path.abspath(__file__))
RATE = 24000
MOODS = ['plain', 'big', 'hushed']
# How the voice needs names spelled, and what the recognizer may write down when it hears them.
SOUNDS, SAID = {}, {}
for row in open(f'{HERE}/sounds.txt', encoding='utf8'):
    if '=' not in row or row.startswith('#'): continue
    word, sounds = row.split('=', 1); sounds = [x.strip() for x in sounds.split(',')]
    SOUNDS[word.strip().lower()] = sounds[0]; SAID.update({x.lower(): word.strip().lower() for x in sounds})

ap = argparse.ArgumentParser()
ap.add_argument('game'); ap.add_argument('--minutes', type=float, default=1e9); ap.add_argument('--who'); ap.add_argument('--named', action='store_true')
ap.add_argument('--batch', type=int); ap.add_argument('--limit', type=int)
ap.add_argument('--model', default='vendor/qwen' if os.path.exists('vendor/qwen/config.json') else 'Qwen/Qwen3-TTS-12Hz-1.7B-Base'); ap.add_argument('--ears', default='vendor/parakeet')
ap.add_argument('--out', default='recordings'); ap.add_argument('--recut', action='store_true', help='only check where long lines were cut')

def sayable(text):
    """Whether there are words in it, and not only *stage noises*."""
    return bool(words(re.sub(r'\*[^*]*\*', ' ', text)))

def mood(text):
    loud = len(re.findall(r"\b[A-Z][A-Z']{2,}\b", text)) + text.count('!')
    if loud >= 2 and not text.isupper(): return 1
    if text.startswith('...') or text.count('...') >= 2 or re.search(r'\b(shh+|whisper\w*|quiet|hush)\b', text, re.I): return 2
    return 0

def spoken(text):
    """The words as the voice should get them: no stage noises, no shouting in capitals, names spelled as they sound."""
    t = re.sub(r'\*[^*]*\*', ' ', text)
    t = re.sub(r"\b[A-Z][A-Z']+\b", lambda m: m[0] if m[0] in ('TV', 'OK') else m[0].lower(), t)
    t = re.sub(r"\bi(?=\b|')", 'I', t)
    t = re.sub(r'\b[A-Za-z]+\b', lambda m: SOUNDS.get(m[0].lower(), m[0]), t)
    t = re.sub(r'\s+', ' ', t.replace('"', '')).strip(' ,')
    t = re.sub(r'(^|[.!?]\s+)([a-z])', lambda m: m[1] + m[2].upper(), t)
    return t if re.search(r'[.!?]$', t) else t + '.'

NUM = {w: str(i) for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve'.split())}
def words(text):
    got = re.findall(r"[a-z\d]+", re.sub(r'\bgotta\b', 'got to', text.lower().replace("'", '')))
    return [SAID.get(NUM.get(w, w), NUM.get(w, w)) for w in got]

def align(want, got):
    """Edit distance, and for each wanted word the index of the heard one that goes with it, or None."""
    n, m = len(want), len(got)
    d = np.zeros((n + 1, m + 1), int); d[:, 0] = range(n + 1); d[0] = range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1): d[i, j] = min(d[i-1, j] + 1, d[i, j-1] + 1, d[i-1, j-1] + (want[i-1] != got[j-1]))
    at, i, j = [None] * n, n, m
    while i and j:
        if d[i, j] == d[i-1, j-1] + (want[i-1] != got[j-1]): i, j = i - 1, j - 1; at[i] = j
        elif d[i, j] == d[i-1, j] + 1: i -= 1
        else: j -= 1
    return int(d[n, m]), at

class Ears:
    def __init__(self, folder, threads):
        f = lambda p: glob.glob(f'{folder}/**/{p}', recursive=True)[0]
        self.r = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f('encoder*.onnx'), decoder=f('decoder*.onnx'), joiner=f('joiner*.onnx'), tokens=f('tokens.txt'), num_threads=threads, model_type='nemo_transducer')
    def hear(self, clips):
        ss = []
        for y in clips:
            s = self.r.create_stream(); s.accept_waveform(RATE, y); ss.append(s)
        self.r.decode_streams(ss)
        out = []
        for s in ss:
            got = []
            for t, at in zip(s.result.tokens, s.result.timestamps):
                if t[:1] in ' \u2581' or not got: got.append([t.strip(' \u2581'), at])
                else: got[-1][0] += t
            flat = [(w, at) for g, at in got for w in words(g)]
            out.append(flat)
        return out

def cut(y, pages, want, heard, at):
    """Where each page ends, in samples: the quietest moment between the last word of it and the first of the next."""
    ends, k = [], 0
    for p in pages[:-1]:
        k += len(words(re.sub(r'\*[^*]*\*', ' ', p)))
        nxt = next((heard[at[i]][1] for i in range(k, len(want)) if at[i] is not None), None)
        prev = next((heard[at[i]][1] + 0.06 + 0.045 * len(heard[at[i]][0]) for i in range(k - 1, -1, -1) if at[i] is not None), None)
        guess = len(y) / RATE * k / max(1, len(want))
        a, b = (prev if prev is not None else guess - 0.3), (nxt + 0.04 if nxt is not None else guess + 0.3)
        if b <= a + 0.03: a, b = b - 0.12, b + 0.02
        a, b = int(max(0, a) * RATE), int(min(len(y) / RATE, b) * RATE)
        h = RATE // 100
        if b - a < 2 * h: ends.append(max(a, ends[-1] if ends else 0)); continue
        e = [float(np.sum(y[i:i + h] ** 2)) for i in range(a, b - h, h // 2)]
        ends.append(a + int(np.argmin(e)) * (h // 2) + h // 2)
    return ends

def trim(y):
    t, _ = librosa.effects.trim(y, top_db=42)
    return t if len(t) > RATE // 20 else y

def save(f, y):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    y = y.copy(); n = min(120, len(y) // 4); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    sf.write(f + '.part', y, RATE, format='FLAC'); os.replace(f + '.part', f)

def recut(lines, path, ears):
    """Listens to both sides of every page turn. Where a word landed on the wrong side, tries the other quiet moments nearby."""
    todo = []
    for l in lines:
        for p, q in zip(l['pages'], l['pages'][1:]):
            pair = [(path(l['who'], x['name']), words(spoken(re.sub(r'\*[^*]*\*', ' ', x['text'])))) for x in (p, q) if x['name']]
            # Halves that weren't saved together are from different takes, because another line has one of them too. Those can't be joined.
            if len(pair) == 2 and all(w and os.path.exists(f) for f, w in pair) and abs(os.path.getmtime(pair[0][0]) - os.path.getmtime(pair[1][0])) < 2: todo.append(pair)
    def wrong(pairs, clips):
        heard = ears.hear([np.concatenate([np.zeros(RATE // 5, np.float32), c, np.zeros(RATE // 5, np.float32)]) for two in clips for c in two])
        return [sum(align(w, [x for x, _ in h])[0] for (_, w), h in zip(pair, heard[2 * i:])) for i, pair in enumerate(pairs)]
    read = lambda f: sf.read(f, dtype='float32')[0]
    off = moved = 0
    for i in range(0, len(todo), 16):
        pairs = todo[i:i + 16]; clips = [[read(f) for f, _ in pair] for pair in pairs]
        for pair, (x, y), was in zip(pairs, clips, wrong(pairs, clips)):
            if not was: continue
            off += 1; both = np.concatenate([x, y]); h = RATE // 100; reach = int(0.7 * RATE)
            e = np.convolve(both ** 2, np.ones(3 * h), 'same')[::h]
            lo, hi = max(1, (len(x) - reach) // h), min(len(e) - 1, (len(x) + reach) // h)
            dips = sorted((j for j in range(lo, hi) if e[j] <= e[j - 1] and e[j] <= e[j + 1]), key=lambda j: e[j])[:10]
            if not dips: continue
            tries = [[both[:j * h], both[j * h:]] for j in dips]
            scores = wrong([pair] * len(tries), tries); best = int(np.argmin(scores))
            if scores[best] < was:
                moved += 1
                for (f, _), c in zip(pair, tries[best]): save(f, trim(c))
    print(f'{len(todo)} page turns checked, {off} sounded off, {moved} moved', flush=True)

def main():
    a = ap.parse_args(); t0 = time.time()
    device = 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
    casting = json.load(open(f'{HERE}/casting.json'))[a.game]
    notes = json.load(open(f'{HERE}/cast/lines.json'))
    lines = json.load(open(f'build/sheets/{a.game}/lines.json'))
    path = lambda who, name: f'{a.out}/{a.game}/{who}/{name}.flac'
    who = a.who and a.who.split(',')
    a.batch = a.batch or (12 if device == 'mps' else 16)
    # Moods picked by hand, on the listening page.
    picked = json.load(open(f'{a.out}/{a.game}/moods.json')) if os.path.exists(f'{a.out}/{a.game}/moods.json') else {}
    if a.recut: return recut([l for l in lines if not who or l['who'] in who], path, Ears(a.ears, torch.get_num_threads()))
    todo = [l for l in lines if (a.named or not l['named']) and (not who or l['who'] in who) and any(p['name'] and sayable(p['text']) and not os.path.exists(path(l['who'], p['name'])) for p in l['pages'])]
    if a.limit: todo = todo[:a.limit]
    print(f'{len(todo)} lines to record on {device}', flush=True)
    if not todo: return
    # What was hard to make out last time gets another chance.
    unclear = f'{a.out}/{a.game}/check.txt'
    if os.path.exists(unclear):
        again = tuple(f"{l['who']} | {' '.join(p['text'] for p in l['pages'])} | " for l in todo)
        keep = [row for row in open(unclear, encoding='utf8') if not row.startswith(again)]
        open(unclear, 'w', encoding='utf8').writelines(keep)
    model = Qwen3TTSModel.from_pretrained(a.model, device_map=device, dtype=torch.bfloat16 if device != 'mps' else torch.float16)
    ears = Ears(a.ears, torch.get_num_threads())
    prompts = {}
    def prompt(voice, m):
        if (voice, m) not in prompts: prompts[voice, m] = model.create_voice_clone_prompt(f'{HERE}/cast/{voice}-{MOODS[m]}.flac', notes[voice][m])[0]
        return prompts[voice, m]
    for l in todo:
        l['text'] = ' '.join(p['text'] for p in l['pages'])
        # Spoken backwards: said forwards, and then turned around.
        l['flip'] = len(l['pages']) == 1 and bool(re.match(r'[.!?][a-z]', l['text']))
        l['say'] = spoken(l['text'][::-1] if l['flip'] else l['text']); l['mood'] = next((MOODS.index(picked[k]) for k in (f"{l['who']}/{p['name']}" for p in l['pages']) if k in picked), mood(l['text'])); l['best'] = None; l['tries'] = 0
    # Lines of about the same length go together, so that none of them waits for another.
    groups = [todo[i:i + a.batch * 40] for i in range(0, len(todo), a.batch * 40)]
    done = made = 0
    for group in groups:
        queue = sorted(group, key=lambda l: len(l['say']))
        while queue:
            if (time.time() - t0) / 60 > a.minutes: print(f'out of time: {done} recorded', flush=True); return
            # Long lines take more memory, so fewer of them go at once.
            n = max(1, min(a.batch, a.batch * 80 // len(queue[min(a.batch, len(queue)) - 1]['say'])))
            b, queue = queue[:n], queue[n:]
            longest = max(len(l['say']) for l in b)
            torch.manual_seed(int(time.time() * 10) % 2**31)
            clips, _ = model.generate_voice_clone(text=[l['say'] for l in b], language=['English'] * len(b), voice_clone_prompt=[prompt(casting[l['who']]['as'], l['mood']) for l in b], max_new_tokens=int(40 + longest * 1.5))
            clips = [trim(np.asarray(y, dtype=np.float32)) for y in clips]
            if device == 'mps': torch.mps.empty_cache()
            again = []
            for l, y, h in zip(b, clips, ears.hear(clips)):
                want = words(l['say']); wrong, at = align(want, [w for w, _ in h]); made += len(y) / RATE
                # Much too long is a voice that wandered off.
                score = wrong + (5 if len(y) / RATE > 2.5 + len(l['say']) / 7 else 0); l['tries'] += 1
                if l['best'] is None or score < l['best'][0]: l['best'] = (score, y, h, at, want)
                if l['best'][0] > max(1, len(want) * 0.12) and l['tries'] < 3: again.append(l); continue
                score, y, h, at, want = l['best']
                if l['flip']: y = y[::-1]
                pages = [p for p in l['pages']]
                ends = [0] + cut(y, [p['text'] for p in pages], want, h, at) + [len(y)]
                for p, s, e in zip(pages, ends, ends[1:]):
                    if not p['name'] or not sayable(p['text']): continue
                    # A page that another line has too keeps its first recording.
                    if not os.path.exists(path(l['who'], p['name'])): save(path(l['who'], p['name']), y[s:max(e, s + 480)])
                if score > max(1, len(want) * 0.12): open(f'{a.out}/{a.game}/check.txt', 'a', encoding='utf8').write(f"{l['who']} | {l['text']} | {' '.join(w for w, _ in h)}\n")
                l['best'] = None; done += 1
            queue = sorted(queue + again, key=lambda l: len(l['say']))
            spent = time.time() - t0
            print(f'{done}/{len(todo)}  {made / 60:.1f} min of speech in {spent / 60:.1f}', flush=True)
    recut(todo, path, ears)

if __name__ == '__main__': main()
