// median pitch per chunk (chunks3.json + words.json) → flags chunks whose pitch disagrees with script speaker
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const C = JSON.parse(fs.readFileSync('work/chunks3.json')), W = JSON.parse(fs.readFileSync('assets/words.json'));
const b = execFileSync('ffmpeg', ['-v', 'error', '-i', 'assets/voice.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], { maxBuffer: 2e9 });
const F = 16000, x = new Float32Array(b.length / 2); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(i * 2) / 32768;
const P = []; const Wn = 640, H = 320;
for (let s = 0; s + Wn < x.length; s += H) { let e = 0; for (let i = 0; i < Wn; i++) e += x[s + i] ** 2; e = Math.sqrt(e / Wn); if (e < .02) { P.push(0); continue; } let best = 0, bl = 0;
  for (let l = F / 330 | 0; l < F / 85; l++) { let c = 0, n1 = 0, n2 = 0; for (let i = 0; i < Wn - l; i++) { c += x[s + i] * x[s + i + l]; n1 += x[s + i] ** 2; n2 += x[s + i + l] ** 2; } c /= Math.sqrt(n1 * n2) + 1e-9; if (c > best) { best = c; bl = l; } }
  P.push(best > .6 ? F / bl : 0); }
const out = C.map((c, i) => { const a = W[c.ws[0]].s, z = W[c.ws.at(-1)].e; const v = P.slice(Math.floor(a * F / H), Math.ceil(z * F / H)).filter(Boolean).sort((p, q) => p - q); const m = v.length ? Math.round(v[v.length >> 1]) : 0; return { i, who: c.who, a, z, m, fr: c.fr }; });
fs.writeFileSync('work/chunkpitch.json', JSON.stringify(out));
for (const o of out) { const g = !o.m ? '?' : o.m < 170 ? 'mat' : o.m > 180 ? 'lea' : '?'; if (g !== '?' && g !== o.who) console.log(o.i, o.who, '→', g, o.m, o.a.toFixed(1), o.fr); }
