set -e
cd "$(dirname "$0")" && node extras.mjs >/dev/null && node combine.mjs >/dev/null && cd .. && node tools/assemble.mjs >/dev/null && node tools/build.mjs 2>&1 | tail -${1:-25}
