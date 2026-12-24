#!/usr/bin/env bash
# Makes every map sheet in assets/ from code (no pictures are stored in this repo). Needs node_modules, gcc, numpy, pillow.
set -euo pipefail
cd "$(dirname "$0")"; export GW="${GW:-$RUNNER_TEMP/gw}"; mkdir -p "$GW/geo" "$GW/raw" assets; N="$PWD/node_modules"
gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC bake/relief.c -o "$GW/relief.so" -lm
cp "$N"/@fontsource/eb-garamond/files/eb-garamond-latin-500-{normal,italic}.woff2 assets/
node bake/coast.mjs "$PWD" "$GW/geo/land.json"
run() { echo "== $*"; /usr/bin/time -f "%es %MkB" python3 "bake/$1.py" "${@:2}"; }
run noise; run clouds; run puffs
run bake_maps W; run bake_maps L1; run bake_maps E; run bake_thera
for s in W L1 E T; do run export $s; done
run bake_cone
ls -la assets
