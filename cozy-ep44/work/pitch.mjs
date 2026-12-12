// usage: node pitch.mjs voice.mp3 start dur  -> segments of voiced speech with median pitch
import { execFileSync } from 'node:child_process';
const [f, st, du] = process.argv.slice(2);
const b = execFileSync('ffmpeg', ['-v', 'error', '-ss', st, '-t', du, '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], { maxBuffer: 1e9 });
const x = new Float32Array(b.length / 2); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(i * 2) / 32768;
const F = 16000, W = 640, H = 800; const fr = [];
for (let s = 0; s + W < x.length; s += H) { let e = 0; for (let i = 0; i < W; i++) e += x[s + i] ** 2; e = Math.sqrt(e / W); let best = 0, bl = 0;
  for (let l = F / 330 | 0; l < F / 85; l++) { let c = 0, n1 = 0, n2 = 0; for (let i = 0; i < W - l; i++) { c += x[s + i] * x[s + i + l]; n1 += x[s + i] ** 2; n2 += x[s + i + l] ** 2; } c /= Math.sqrt(n1 * n2) + 1e-9; if (c > best) { best = c; bl = l; } }
  fr.push({ t: +st + s / F, e, p: best > .6 && e > .02 ? F / bl : 0 }); }
// segments split by >=0.25s silence
let seg = null; const out = [];
for (const q of fr) { if (q.e < .01) { if (seg && q.t - seg.last > .25) { out.push(seg); seg = null; } continue; } if (!seg) seg = { a: q.t, p: [] }; seg.last = q.t; if (q.p) seg.p.push(q.p); }
if (seg) out.push(seg);
for (const s of out) { s.p.sort((a, b) => a - b); console.log(s.a.toFixed(2), (s.last + .05).toFixed(2), s.p.length ? Math.round(s.p[s.p.length >> 1]) : '-'); }
