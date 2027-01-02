#!/bin/zsh -l
# Double-click this in Finder after changing the scripts. It's the same as `npm run voices -- update`, and sets everything up the first time.
cd "${0:a:h}" || exit 1
if [[ ! -x vendor/voices/bin/python || ! -d node_modules ]]; then bash tools/voices/setup.sh || { echo; read -k1 '?Press a key to close this.'; exit 1; }; fi
npm run --silent voices -- update
echo; read -k1 '?Press a key to close this.'
