// spread words [a..b] over given speech segments (by text) — fix whisper squashes. usage: node work/retime.mjs
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync('assets/words.json', 'utf8'));
const FIX = JSON.parse(fs.readFileSync('work/retime.json', 'utf8'));   // [[firstWordIndex, [[s,e,nWords],…]], …]
for (const [i0, segs] of FIX) { let i = i0;
  for (const [s, e, n] of segs) { const ws = W.slice(i, i + n), L = ws.map(w => Math.max(2, w.t.length)), T = L.reduce((x, y) => x + y, 0); let acc = s;
    ws.forEach((w, q) => { const d = (e - s) * L[q] / T; w.s = +acc.toFixed(2); w.e = +(acc + d - .02).toFixed(2); acc += d; }); console.log(s, ws.map(w => w.t).join(' ')); i += n; } }
fs.writeFileSync('assets/words.json', JSON.stringify(W));
