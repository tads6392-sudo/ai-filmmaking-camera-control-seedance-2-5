#!/bin/sh
# tools/pill-boxes.sh <piece> [t,t,...] [--parts <regex>] [--json] : the --boxes stand-ins' screen boxes in %W/%H
# under the shot's camera without a render (pill bodies, heads, eye-dots, prop actors, named parts), with
# HIDDEN verdicts for a part or prop inside a pill and farther from the lens (see pill-boxes.ts).
cd "$(dirname "$0")/.." && B="$(node tools/kf-root.mjs)/tmp" && mkdir -p "$B" && ./node_modules/.bin/esbuild tools/pill-boxes.ts --bundle --platform=node --format=esm --outfile="$B/pb.mjs" --log-level=error && node "$B/pb.mjs" "$@"
