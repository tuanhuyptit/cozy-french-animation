// en1.src + extras (looked up by text, not index) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

// ---------- extras: [text, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
import { X, V, S } from './data.mjs';

const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); if (typeof o.rc === 'string') o.rc = res(o.rc, c0); for (const k of ['heartsAt', 'defAt', 'textAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'refresh', 'rows']) if (r[k] && typeof r[k][0] === 'object') r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'quietAt', 'exitAt', 'pushAt', 'goAt', 'liftAt', 'pauseAt']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    for (const k of ['left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
