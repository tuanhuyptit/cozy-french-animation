#!/bin/bash
# sheet.sh out.png COLSxROWS file… → contact sheet (960 px per frame)
export PATH=/opt/homebrew/bin:$PATH
o=$1; t=$2; shift 2; i=(); fc=""; v=""; k=0
for f in "$@"; do i+=(-i "$f"); fc+="[$k:v]scale=960:-1[v$k];"; v+="[v$k]"; k=$((k+1)); done
ffmpeg -y -loglevel error "${i[@]}" -filter_complex "${fc}${v}concat=n=$k:v=1,tile=$t" -frames:v 1 "$o"
