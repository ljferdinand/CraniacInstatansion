#!/bin/bash
# Gets this computer ready for `npm run voices -- update`. Run it once, or again whenever something is missing: what is there already stays as it is.
#
#   bash tools/voices/setup.sh [folder ...]
#
# Each folder is one with recordings made before, such as some/where/recordings, with a folder for each game in it. They are copied, and nothing in there
# changes. Without any, it looks where the first recordings were made on Luke's Mac.
set -euo pipefail
cd "$(dirname "$0")/../.."
say() { printf '\n== %s\n' "$*"; }
need() { command -v "$1" >/dev/null 2>&1; }
old="$HOME/Claude/craniac-voices"

say "Node"
if ! need node || ! node -e 'const [a, b] = process.versions.node.split("."); process.exit(a > 22 || (a == 22 && b >= 18) ? 0 : 1)'; then
  echo "This needs Node 22.18 or newer: brew install node, or https://nodejs.org"; exit 1
fi
[ -d node_modules ] || npm ci

say "ffmpeg, Velvet and uv"
tools=()
need ffmpeg || tools+=(ffmpeg)
need velvetmp3 || tools+=(marcoarment/tap/velvetmp3)
need uv || tools+=(uv)
if [ ${#tools[@]} -gt 0 ]; then
  if ! need brew; then echo "Missing: ${tools[*]}. Install Homebrew (https://brew.sh) and run this again, or install them yourself."; exit 1; fi
  brew install "${tools[@]}"
fi

say "Python, for the voices"
[ -x vendor/voices/bin/python ] || uv venv --python 3.12 vendor/voices
uv pip install --python vendor/voices/bin/python -r tools/voices/requirements.txt

say "The recognizer that listens to every take (480 MB)"
if [ -z "$(find vendor/parakeet -name 'tokens.txt' 2>/dev/null)" ]; then
  rm -rf vendor/parakeet.part; mkdir -p vendor/parakeet.part
  curl -fL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 | tar xj -C vendor/parakeet.part
  rm -rf vendor/parakeet; mv vendor/parakeet.part vendor/parakeet
fi

say "The voice model (4.2 GB)"
# The settings file is moved in last, so a download that broke off isn't taken for a whole one.
if [ ! -f vendor/qwen/config.json ]; then
  vendor/voices/bin/python - <<'PY'
import os
from huggingface_hub import snapshot_download
snapshot_download('Qwen/Qwen3-TTS-12Hz-1.7B-Base', local_dir='vendor/qwen.part')
os.rename('vendor/qwen.part', 'vendor/qwen')
PY
fi

say "Recordings made before"
if [ $# -eq 0 ]; then set -- "$old/repo/recordings" "$old/lowtide/recordings"; fi
for from in "$@"; do
  [ -d "$from" ] || { echo "Nothing in $from"; continue; }
  # Only what isn't here yet, with its date, which says what was recorded together. On a Mac, a copy on the same disk takes no time, and no room either.
  node -e '
    const { constants, cpSync, readdirSync } = require("node:fs");
    const from = process.argv[1];
    for (const { name } of readdirSync(from, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "replaced")) {
      cpSync(`${from}/${name}`, `recordings/${name}`, { recursive: true, force: false, preserveTimestamps: true, mode: constants.COPYFILE_FICLONE });
      console.log(`${name}: ${readdirSync(`recordings/${name}`, { recursive: true }).filter((f) => f.endsWith(".flac")).length} recordings`);
    }' "$from"
done

say "Ready"
echo "Change the scripts, then: npm run voices -- update"
