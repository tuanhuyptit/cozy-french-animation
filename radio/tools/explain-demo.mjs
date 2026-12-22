// Gallery of every explainer board type (radio/tools/explain.mjs), looping, with the plan.json snippet to copy.
// Usage: node radio/tools/explain-demo.mjs → radio/explain-demo.html (open it through a web server or directly)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPLAIN_CSS, explainHTML, explainJS, planBoards, KICON } from './explain.mjs';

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
  ['Lật thẻ', { type: 'flip', head: 'elle attend des réponses', items: [{ t: 'entreprise 1', back: 'non merci', ok: false, at: 1 }, { t: 'entreprise 2', back: 'silence…', ok: false, at: 2 }, { t: 'entreprise 3', back: 'pas encore écrit !', at: 4 }] }],
  ['Xé đôi một câu', { type: 'split', head: 'ne confonds pas', whole: { t: "« J'ai échoué »" }, tearAt: 2, left: { t: 'un résultat', at: 3 }, right: { t: 'ta valeur ♡', at: 4 } }],
  ['Đường cong theo thời gian', { type: 'curve', head: 'deux choses différentes', axis: 'les semaines', items: [{ t: 'la motivation', pts: [0.55, 1, 0.4, 0.7, 0.1, 0.25], at: 1 }, { t: "l'engagement", pts: [0.4, 0.45, 0.5, 0.56, 0.62, 0.7], at: 4 }] }],
  ['Đường chạy, vạch xuất phát khác nhau', { type: 'tracks', head: 'deux points de départ', items: [{ t: 'à Berlin', lab: 'plusieurs heures libres', from: 0.3, to: 0.88, at: 1 }, { t: 'à Bangkok', lab: 'travail + famille', from: 0.04, to: 0.5, at: 3 }] }],
  ['Ngã rẽ', { type: 'fork', head: 'deux formes de courage', base: 'ton chemin', left: { t: 'continuer', at: 1 }, right: { t: 'changer de direction', at: 3 } }],
  ['Domino', { type: 'domino', head: "l'action d'abord", items: [{ t: 'tu ouvres ton livre', at: 1 }, { t: 'quelques lignes', at: 2 }, { t: 'une idée', at: 4 }, { t: "l'envie revient ♡", at: 5 }] }],
  ['Lịch ngày', { type: 'days', head: 'une journée difficile', marks: 'ok ok mi x ok mi ok', items: [{ t: 'une seule croix', at: 4 }, { t: 'et la semaine continue ♡', at: 5, me: true }] }],
  ['Đồng hồ chạy tới giờ', { type: 'clock', head: "l'heure de l'appel", from: '18:00', to: '18:20', items: [{ t: 'la sortie du travail', at: 2 }, { t: 'dix minutes de marche', at: 3 }, { t: 'vous vous appeliez ♡', at: 4, me: true }] }],
  ['Bớt đi một', { type: 'moins', head: 'le dimanche matin', items: [{ ic: 'painchoco', t: 'un bien doré', at: 1 }, { ic: 'painchoco', t: 'un plus clair', at: 2 }], leave: 1, leaveAt: 4, foot: { t: "« Un seul, s'il vous plaît. »", at: 5 } }],
  ['Tin nhắn đang gõ', { type: 'sms', head: 'le message', draft: true, status: '3ᵉ version · pas envoyé', items: [{ t: 'Je voudrais juste comprendre…', at: 2 }, { t: 'Tu savais déjà ?', at: 4 }] }],
  ['Phân loại vào hai giỏ', { type: 'tri', head: 'ce que tu veux garder', left: "partent avec l'autre", right: 'restent avec toi', items: [{ t: 'certaines envies', to: 'l', at: 1 }, { t: 'une grande table', to: 'r', at: 3 }, { t: 'pas encore sûr…', to: 'm', at: 5 }] }],
  ['Dòng thời gian', { type: 'frise', head: 'trois jours', items: [{ t: 'jeudi', sub: 'dans ses bras', at: 1 }, { t: 'vendredi', sub: '?', at: 2 }, { t: 'samedi', sub: '?', at: 2.5 }, { t: 'dimanche', sub: 'fini', at: 3, me: true }], gap: { from: 0, to: 3, t: 'comment ?', at: 5 } }],
  ['Tảng băng: nói ra / giấu bên dưới', { type: 'iceberg', head: 'sous les mots', top: { t: '« je voudrais juste comprendre »', at: 1 }, items: [{ t: "« dis-moi que j'ai compté »", at: 3 }, { t: "« dis-moi que tu as changé d'avis »", at: 5, me: true }] }],
  ['Trái tim vỡ', { type: 'coeur', mode: 'break', head: 'une expression', breakAt: 2, items: [{ t: 'avoir le cœur…', at: 1 }, { t: '… brisé', at: 2.5, me: true }] }],
  ['Trái tim được vá bằng vàng', { type: 'coeur', mode: 'mend', head: 'ça compte', items: [{ t: 'la petite cuillère', at: 1 }, { t: 'le zéro', at: 2 }, { t: 'ton propre rire', at: 3 }, { t: 'et ça compte ♡', at: 4, me: true }], toAt: 5.5 }],
  ['Đổi một chữ cái', { type: 'letter', head: 'une seule lettre', word: { a: 'm', from: 'a', to: 'e', b: 'ssage' }, swapAt: 2, items: [{ t: 'une lettre change', at: 3 }, { t: '… et toute l’histoire ♡', at: 4, me: true }] }],
  ['Tin nhắn điện thoại', { type: 'chat', head: 'sur ton téléphone', who: 'ma sœur', items: [{ t: '4 appels manqués', at: 1, sys: true }, { t: 'Laisse tomber, on a pris un taxi.', at: 2, side: 'l' }, { t: 'Je suis désolé.', at: 4, side: 'r' }] }],
  ['Câu người khác thành câu của mình', { type: 'echo', head: 'de « tu » à « je »', left: { who: 'à 8 ans', t: '« Tu fais ton cinéma. »', at: 1 }, right: { who: "aujourd'hui", t: '« Je fais mon cinéma. »', at: 3 }, note: { t: 'à qui est cette phrase ?', at: 5 } }],
  ['Tua lại băng', { type: 'rewind', head: 'on rembobine', back: 1, backAt: 4, items: [{ t: 'tu écris', at: 1 }, { t: 'tu envoies', at: 2 }, { t: '« je suis bête ! »', at: 3 }], fact: { t: "qu'est-ce qui s'est passé ?", at: 6 } }],
  ['Hoá đơn in dần', { type: 'ticket', head: 'le ticket de samedi', items: [{ t: 'dix minutes avec ton frère', price: '0 €', at: 1 }, { t: 'un fou rire', price: '0 €', at: 2.5 }, { t: 'Gérard', price: '0 €', at: 4 }], total: { t: 'un beau samedi ♡', at: 6 } }],
  ['Kính lúp soi vào câu nói', { type: 'loupe', head: 'regarde de plus près', small: '« Oh, rien de spécial. »', items: [{ t: 'une photo floue', at: 2 }, { t: '« Gérard ! »', at: 3.5 }, { t: 'un fou rire ♡', at: 5, me: true }] }],
  ['Vặn to âm lượng', { type: 'volume', head: "on s'y habitue", less: "j'écoute", items: [{ t: 'un peu de musique', v: 0.35, at: 1 }, { t: 'un peu plus fort', v: 0.65, at: 3 }, { t: 'encore un peu…', v: 1, at: 5 }] }],
  ['Phím đàn piano', { type: 'piano', head: 'ma partie préférée', notes: [1.5, 2, 2.5], items: [{ t: 'trois petites notes', at: 3 }, { t: 'un cadeau, pour des années ♡', at: 5, me: true }] }],
  ['Ảnh lấy ngay hiện dần', { type: 'polaroid', head: 'samedi matin', items: [{ ic: 'voiture', t: 'la voiture jaune', at: 1 }, { ic: 'chien', t: 'le chien', at: 3 }, { ic: 'amis', t: 'vous deux', at: 5, me: true }] }],
  ['Thực đơn + điều không có trong thực đơn', { type: 'menu', head: "qu'est-ce que tu veux ?", items: [{ t: 'pizza', price: '12 €', at: 1 }, { t: 'curry', price: '14 €', at: 2 }, { t: 'dessert', price: '6 €', at: 3 }], off: { t: 'une petite heure tranquille', at: 5 } }],
  ['Khoảng hở giữa hai toà nhà', { type: 'echappee', head: 'à Lisbonne', openAt: 2.5, closeAt: 6, items: [{ t: "un petit bout d'eau ♡", at: 3.5, me: true }] }],
  ['Tin nhắn thoại', { type: 'vocal', head: 'sa réponse', who: 'ton amie', dur: '0:08', items: [{ t: '« Oh oui ! »', at: 1.5 }, { t: '« Viens vers dix heures. »', at: 3 }, { t: '« Viens. » ♡', at: 5.5, me: true }] }],
  ['Bày dần lên bàn', { type: 'table', head: 'avec ce qu’on a dans le frigo', items: [{ ic: 'cornichons', t: 'toi', at: 1 }, { ic: 'cornichons', t: 'ton frère', at: 2 }, { ic: 'cornichons', t: 'ta voisine', at: 3 }, { ic: 'baguette', t: 'enfin !', at: 5, me: true }] }],
  ['Khuôn mặt đổi dần', { type: 'visages', head: 'tous les vendredis', items: [{ t: '1er vendredi', sub: '« tout ça ? »', mood: 'wow', at: 1 }, { t: 'le deuxième', sub: 'un bisou', mood: 'joie', at: 3 }, { t: '6 mois après', sub: '« Bah… »', mood: 'hein', at: 5 }] }],
  ['Điền vào chỗ trống', { type: 'trou', head: 'finis la phrase', start: "Ça m'a fait du bien de…", items: [{ t: 'rire avec mon frère', at: 2 }, { t: 'marcher un peu', at: 4 }], open: true, openAt: 6 }],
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
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><script>document.fonts.ready.then(()=>{const q=s=>Array.from(document.querySelectorAll(s));const tl=gsap.timeline({repeat:-1,repeatDelay:.6});window.TL=tl;${explainJS(boards)}});</script></body></html>`;
fs.writeFileSync(path.join(RADIO, 'explain-demo.html'), html);
console.log(`explain-demo.html: ${EX.length} types, ${Object.keys(KICON).length} icons`);
