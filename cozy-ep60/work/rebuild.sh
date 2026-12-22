export PATH=/opt/homebrew/bin:$PATH
cd "$(dirname "$0")/.." && cp ../cozy-ep01/tools/story.mjs ../cozy-ep01/tools/build.mjs tools/
node work/extras.mjs && node work/combine.mjs | tail -1 && node tools/assemble.mjs | tail -2 && node tools/build.mjs 2>&1 | grep -v "^ *at " | tail -40
