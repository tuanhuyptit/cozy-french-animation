#!/bin/bash
# snap.sh outdir t1,t2,…  → exact frames at-<t>s.png (3 browsers in parallel)
export PATH=/opt/homebrew/bin:$PATH
cd "$(dirname "$0")/.."; o=$1; IFS=, read -ra T <<< "$2"; g=("" "" ""); n=${#T[@]}
for i in "${!T[@]}"; do k=$((i*3/n)); g[$k]+="${T[$i]},"; done
for k in 0 1 2; do [ -n "${g[$k]}" ] && (npx --yes hyperframes@0.9.16 snapshot --no-end --keep -o "$o" --at "${g[$k]%,}" >"$o/log$k" 2>&1 || tail -5 "$o/log$k") & done; wait; ls "$o"/*.png | wc -l
