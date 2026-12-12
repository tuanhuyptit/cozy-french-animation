// Re-time whole speaker turns onto audio turns found by pitch (work/segall.txt from work/pitch.mjs).
// usage (in cozy-epNN/): node work/turnfix.mjs [--apply]   — prints turns that drift; --apply rewrites assets/words.json
import fs from 'node:fs';
const S = fs.readFileSync('work/segall.txt', 'utf8').trim().split('\n').map(l => { const [a, b, p] = l.split(' '); return { a: +a, b: +b, p: p === '-' ? 0 : +p }; });
const C = JSON.parse(fs.readFileSync('work/chunks3.json', 'utf8')), W = JSON.parse(fs.readFileSync('assets/words.json', 'utf8'));
const A = []; for (const s of S) { const k = !s.p ? null : s.p < 168 ? 'mat' : s.p > 180 ? 'lea' : null; if (!k) { if (A.length) A.at(-1).b = s.b; continue; } if (A.length && A.at(-1).who === k) A.at(-1).b = s.b; else A.push({ who: k, a: s.a, b: s.b }); }
const T = []; C.forEach((c, i) => { const w0 = c.ws[0], w1 = c.ws.at(-1); if (T.length && T.at(-1).who === c.who) { T.at(-1).w1 = w1; T.at(-1).ci2 = i; } else T.push({ who: c.who, w0, w1, ci: i, ci2: i }); });
const apply = process.argv.includes('--apply'); const ONLY = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(Number);
let j = 0, n = 0;
for (const t of T) {
  const a = W[t.w0].s, b = W[t.w1].e; let best = null;
  for (let k = Math.max(0, j - 3); k < Math.min(A.length, j + 6); k++) { if (A[k].who !== t.who) continue; const d = A[k].a - a; if (Math.abs(d) < 5 && (!best || Math.abs(d) < Math.abs(best.d))) best = { k, d }; }
  if (!best) continue; j = best.k + 1; const au = A[best.k];
  const r = (au.b - au.a) / Math.max(.3, b - a);
  if (Math.abs(best.d) < .7) continue;
  const ok = r > .6 && r < 1.6;
  console.log(`${ok ? 'fix ' : 'skip'} chunks ${t.ci}-${t.ci2} ${t.who} ${a.toFixed(2)}–${b.toFixed(2)} → ${au.a.toFixed(2)}–${au.b.toFixed(2)} (d ${best.d.toFixed(2)}, ×${r.toFixed(2)})`);
  if (!ok || !apply || (ONLY.length && !ONLY.includes(t.ci))) continue;
  const A0 = au.a, B0 = Math.max(au.b, au.a + .3), f = x => +(A0 + (x - a) * (B0 - A0) / Math.max(.01, b - a)).toFixed(2);
  for (let w = t.w0; w <= t.w1; w++) { W[w].s = f(W[w].s); W[w].e = f(W[w].e); } n++;
}
// keep monotonic
for (let i = 1; i < W.length; i++) { if (W[i].s < W[i - 1].e - 0.001 && W[i].s < W[i - 1].s) W[i].s = W[i - 1].s; if (W[i].e < W[i].s) W[i].e = W[i].s; }
if (apply) { fs.writeFileSync('assets/words.json', JSON.stringify(W)); console.log('turns re-timed', n); }
