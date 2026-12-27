#!/usr/bin/env bash
# Fetches and builds ScummC, the compiler behind the ScummVM export, into vendor/scummc.
# ScummC is GPL software by Alban Bedel. We run it as a separate tool and don't copy its code.
# Needs git, gcc, make, bison and xsltproc.
set -euo pipefail
cd "$(dirname "$0")/.."

commit=2f61ce0f7b5051e920876dc4b71935dc99f38fff
dir=vendor/scummc

if [ ! -d "$dir" ]; then
  git clone --quiet https://github.com/AlbanBedel/scummc "$dir"
fi
git -C "$dir" checkout --quiet "$commit"
# Upstream moved its manual pages to man/tools but the makefile still looks in man.
sed -i.orig 's#(SRCDIR)/man/%\.xml#(SRCDIR)/man/tools/%.xml#; s#(SRCDIR)/man/header\.xslt#(SRCDIR)/man/tools/header.xslt#g' "$dir/Makefile.target"
(cd "$dir" && ./configure && make) > vendor/scummc-build.log 2>&1 || { tail -20 vendor/scummc-build.log; exit 1; }
mkdir -p vendor/bin
for tool in scc sld cost; do
  cp "$(find "$dir"/build.* -name "$tool" -type f | head -1)" vendor/bin/
done
git -C "$dir" checkout --quiet Makefile.target
rm -f "$dir/Makefile.target.orig"
echo "ScummC is ready in vendor/bin"
