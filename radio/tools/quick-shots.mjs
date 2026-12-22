// Fast QA stills of a built Radio episode: loads compositions/radio.html once, then seeks (the hyperframes snapshot reloads per run).
// Usage: node radio/tools/quick-shots.mjs radio/epNN <outdir> t1,t2,…        → <outdir>/<t>.png
//        node radio/tools/quick-shots.mjs radio/epNN --measure [from,to]     → layout report of every subtitle, board and card (overflow / overlap)
// Uses the puppeteer-core + chrome-headless-shell that hyperframes already downloaded. Not the final renderer: still run `hyperframes check`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
const EP = path.resolve(process.argv[2]), MEAS = process.argv[3] === '--measure', H = os.homedir();
const newest = (dir, sub) => fs.readdirSync(dir).map(d => path.join(dir, d, sub)).filter(p => fs.existsSync(p)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const pup = createRequire(import.meta.url)(newest(path.join(H, '.npm/_npx'), 'node_modules/puppeteer-core'));
const CH = path.join(H, '.cache/hyperframes/chrome/chrome-headless-shell'), shell = newest(CH, 'chrome-headless-shell-mac-arm64/chrome-headless-shell');
const comp = fs.readFileSync(path.join(EP, 'compositions/radio.html'), 'utf8').replace(/^\s*<template>/, '').replace(/<\/template>\s*$/, '');
const html = `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Nunito:wght@600;700;800&display=block" rel="stylesheet"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>*{margin:0;padding:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;position:relative}</style>${comp}`;
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url === '/' ? html : ''); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await pup.launch({ executablePath: shell, headless: 'shell', protocolTimeout: 170000 }), p = await b.newPage();
p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.setViewport({ width: 1920, height: 1080 });
await p.goto(`http://localhost:${srv.address().port}/`, { waitUntil: 'load', timeout: 160000 }); await p.evaluate(() => document.fonts.ready.then(() => 1));
await p.evaluate(() => { const C = [...document.querySelectorAll('.clip')].map(el => [el, +el.dataset.start, +el.dataset.start + +el.dataset.duration]); window.SEEK = t => { __timelines.radio.pause(t); C.forEach(([el, s, e]) => { el.style.visibility = t >= s && t < e ? 'visible' : 'hidden'; }); }; });
if (MEAS) {
  const [a, z] = (process.argv[4] || '0,99999').split(',').map(Number);
  const out = await p.evaluate((a, z) => { const R = [], bx = e => e.getBoundingClientRect(), T = el => [+el.dataset.start, +el.dataset.start + +el.dataset.duration], subs = [...document.querySelectorAll('[id^=sub]')].filter(e => /^sub\d+$/.test(e.id));
    for (const w of document.querySelectorAll('.exWrap')) { const [s, e] = T(w); if (s < a || s >= z) continue; SEEK(e - .55); const B = bx(w.querySelector('.exBoard')); if (B.bottom > 1050) R.push(`${w.id} ${s.toFixed(1)}s: bottom ${B.bottom | 0}`);
      w.querySelectorAll('.exBoard span,.exBoard li,.exBoard b,.exBoard em,.exBoard .bub,.exBoard .ph,.exBoard .exIco').forEach(x => { const r = bx(x); if (r.width && (r.right > B.right - 8 || r.left < B.left + 8 || r.bottom > B.bottom + 2)) R.push(`${w.id} ${s.toFixed(1)}s: "${x.textContent.slice(0, 40)}" leaves the board`); });
      subs.filter(x => { const [p, q] = T(x); return q > s + .05 && p < e - .05; }).forEach(x => { const r = bx(x.querySelector('.subBox')); if (r.bottom > B.top - 8) R.push(`${w.id}: subtitle ${x.id} bottom ${r.bottom | 0} touches board top ${B.top | 0}`); }); }
    for (const x of subs) { const [s] = T(x); if (s < a || s >= z) continue; const r = bx(x.querySelector('.subBox')); if (r.bottom > 1040 || [...x.querySelectorAll('.w')].some(k => bx(k).right > 1850)) R.push(`${x.id} ${s.toFixed(1)}s overflows`); }
    for (const c of document.querySelectorAll('.cardWrap')) { const [s] = T(c); if (s < a || s >= z) continue; SEEK(s + 2); const r = bx(c); if (r.bottom > 1076 || r.top < 0) R.push(`${c.id} ${s.toFixed(1)}s: card ${r.top | 0}–${r.bottom | 0}`); }
    return R; }, a, z);
  console.log(out.length ? out.join('\n') : 'layout OK');
} else { const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
  for (const t of process.argv[4].split(',')) { await p.evaluate(t => SEEK(t), +t); await p.screenshot({ path: path.join(dir, `${t}.png`) }); } }
await b.close(); srv.close();
