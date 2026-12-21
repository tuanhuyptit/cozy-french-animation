#!/bin/sh
# extras → parts → episode.json → build (run in cozy-epNN/)
node work/extras.mjs >/dev/null && node work/combine.mjs >/dev/null && node tools/assemble.mjs >/dev/null && node tools/build.mjs 2>&1 | grep -v "^\s*at " | tail -${1:-12}
