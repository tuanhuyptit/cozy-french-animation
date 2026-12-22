// Gallery of every explainer board type (radio/tools/explain.mjs), looping, with the plan.json snippet to copy.
// Usage: node radio/tools/explain-demo.mjs → radio/explain-demo.html (open it through a web server or directly)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPLAIN_CSS, explainHTML, explainJS, planBoards } from './explain.mjs';
import { KICON } from '../../cozy-ep01/tools/story.mjs';

const RADIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAVEAT = 'data:font/woff2;base64,' + fs.readFileSync(path.join(RADIO, 'assets/fonts/caveat-600-latin.woff2')).toString('base64');
// fake subtitle chunks, 1.2 s each: at/end below are counted in these
const chunks = Array.from({ length: 9 }, (_, i) => ({ show: i * 1.2, s: i * 1.2 + 0.1, hide: (i + 1) * 1.2 }));
const EX = [
  ['Mọc icon theo từng ý', { type: 'icons', head: 'hier soir', items: [{ ic: 'mot', t: 'des mots croisés', at: 1 }, { ic: 'question', t: 'un mot inconnu', at: 2 }, { ic: 'loupe', t: 'sa définition', at: 3 }, { ic: 'coeur', t: 'un petit plaisir', at: 4, me: true }] }],
  ['Đối thoại ngắn', { type: 'talk', head: 'une petite question', items: [{ t: 'À mon âge ?', at: 1, side: 'l' }, { t: 'Tu aimes toujours chanter, non ?', at: 2, side: 'r' }, { t: 'Oui, bien sûr.', at: 3, side: 'l' }] }],
  ['So sánh độ lớn chênh nhau', { type: 'bars', head: "est-ce que c'est juste ?", items: [{ t: 'apprendre son métier', v: 1, lab: 'des années', at: 1 }, { t: 'la nouvelle machine', v: 0.03, lab: '20 minutes !', at: 3 }] }],
  ['Gạch ý cũ, viết ý mới', { type: 'swap', head: 'change de phrase', items: [{ from: 'je suis nul', to: 'je débute', at: 1, toAt: 2 }, { from: "c'est trop tard", to: "c'est maintenant ♡", at: 3, toAt: 4 }] }],
  ['Sơ đồ ý', { type: 'web', head: 'commence par une question', centre: 'une question', items: [{ ic: 'casserole', t: 'pourquoi ce plat ?', at: 1 }, { ic: 'vis', t: 'comment réparer ?', at: 2 }, { ic: 'cinema', t: 'ce mot, là ?', at: 3 }, { ic: 'loupe', t: 'une autre…', at: 4 }] }],
  ['Cân hai phía', { type: 'balance', head: 'apprendre longtemps', left: { t: 'la motivation parfaite', at: 1 }, right: { t: "trop d'efforts", at: 3 }, mid: { t: 'un équilibre', at: 5 } }],
  ['Vòng lặp', { type: 'loop', head: "oublier, c'est normal", items: [{ t: 'apprendre', at: 1 }, { t: 'oublier', at: 2 }, { t: 'redécouvrir', at: 3 }, { t: 'utiliser', at: 4, me: true }] }],
  ['Mở cánh cửa', { type: 'door', head: "et si l'âge ouvrait des portes ?", label: "l'âge", openAt: 2, items: [{ t: 'plus de liberté', at: 3 }, { t: 'tu sais ce que tu aimes', at: 4 }] }],
  ['Hai cột khác nhau', { type: 'vs', head: 'devoir ≠ besoin', left: { label: 'je dois', items: [{ t: 'un appel', at: 1 }] }, right: { label: "j'ai besoin", items: [{ t: 'une place pour moi', at: 3 }] } }],
  ['Danh sách tick', { type: 'list', head: 'cinq minutes pour toi', items: [{ t: 'ne rien faire', at: 1 }, { t: 'une tasse de thé', at: 2 }, { t: 'et toi', at: 4, open: true }] }],
  ['Câu mẫu', { type: 'phrase', head: 'une expression utile', phrase: "J'ai du mal à…", items: [{ t: '… me lever tôt', at: 2 }, { t: '… et toi ?', at: 4, me: true }] }],
  ['Chặng đường', { type: 'path', head: 'à son rythme', from: 'une vidéo', to: 'une chemise réparée', toAt: 6, items: [{ t: 'quelques points', at: 1 }, { t: "le fil s'emmêle…", at: 3 }, { t: 'elle recommence', at: 5 }] }],
];
const boards = planBoards(EX.map(([, b]) => ({ at: 0, end: 8, ...b })), chunks);
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cozy French Radio — bảng giải thích</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>@font-face{font-family:Caveat;font-weight:600;src:url(${CAVEAT}) format('woff2')}
*{box-sizing:border-box;margin:0;padding:0} body{background:#1e1a17;color:#efe4d6;font-family:Nunito,sans-serif;padding:36px 20px}
h1{font:700 40px 'Playfair Display';max-width:1840px;margin:0 auto 26px} .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(880px,1fr));gap:26px;max-width:1840px;margin:auto}
.cell{background:#304c42;border-radius:18px;padding:18px 24px} .cell h2{font:800 20px Nunito;color:#f3c96b} .cell code{color:#cfe0d6;font-size:20px;margin-right:12px} .st{position:relative;height:500px}
pre{white-space:pre-wrap;font:13px/1.45 ui-monospace,monospace;color:#b9cfc4} .ics{display:flex;flex-wrap:wrap;gap:12px;max-width:1840px;margin:36px auto} .ics div{width:92px;text-align:center;font-size:13px;background:#fffaf0;color:#3a2e28;border-radius:12px;padding:8px}
${EXPLAIN_CSS}</style></head><body><h1>Bảng giải thích (${EX.length} kiểu)</h1><div class="g">
${boards.map((b, i) => `<div class="cell"><h2><code>${b.type}</code>${EX[i][0]}</h2><div class="st">${explainHTML([b], { x: 0, y: 40, w: 830 })}</div><pre>${JSON.stringify(EX[i][1]).replace(/</g, '&lt;')}</pre></div>`).join('\n')}
</div><h1 style="margin-top:40px">Icon dùng cho <code>ic</code></h1><div class="ics">${Object.entries(KICON).map(([n, s]) => `<div><svg viewBox="-42 -42 84 84" width="70" height="70" overflow="visible"><g stroke="#3a2e28" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>${n}</div>`).join('')}</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><script>document.fonts.ready.then(()=>{const tl=gsap.timeline({repeat:-1,repeatDelay:.6});${explainJS(boards)}});</script></body></html>`;
fs.writeFileSync(path.join(RADIO, 'explain-demo.html'), html);
console.log(`explain-demo.html: ${EX.length} types, ${Object.keys(KICON).length} icons`);
