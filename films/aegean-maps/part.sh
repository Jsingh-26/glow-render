#!/usr/bin/env bash
# part.sh ID G STATE MP4 ARGS... : renders one part and encrypts it to key.txt, so only out/*.age ever leaves the runner.
set -euo pipefail
cd "$(dirname "$0")"; id="$1" g="$2" s="$3" mp4="$4"; shift 4; T="$RUNNER_TEMP/p"; mkdir -p "$T" out; export GFX_NM="$PWD/node_modules"
node render.mjs "$g" --state "$s" --w 1920 --h 1080 --out "$T/f" "$@"
if [ "$mp4" = 1 ]; then ffmpeg -nostdin -v error -framerate 24 -i "$T/f/$g-$s-%05d.jpg" -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p "$T/$id.mp4"; else tar -C "$T/f" -cf "$T/$id.tar" .; fi
age -r "$(grep -v '^#' key.txt)" -o "out/$id.age" "$T/$id".*
