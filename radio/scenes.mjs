// Cozy French Radio — scene library (single source of truth for radio scenes).
// Each scene draws a 1920×1080 background (bg) and foreground (fg) around Léa.
// Léa herself comes from ../demo-animation-style.html (same rig as the main channel).
//
// Scene fields:
//   label    — name shown in the demo
//   kind     — 'host' (Léa in a room, for "Le thème") | 'interlude' (graphic, for segment changes, "Le mot du jour")
//   lea      — { x, y, s } position/scale of Léa's 360×480 box; clip: CSS clip-path on that box (optional)
//   phones   — draw headphones on Léa
//   outfit   — default outfit (any key of OUT_LEA in the demo)
//   brand    — 'dark' | 'light' | 'flat' (logo chip style)
//   sub      — 'box' (light card) | 'dark' (dark card) | 'kin' (big kinetic text, right column)
//   tag      — small line under the logo
//   gest     — Léa's hand gestures for this scene (keys of GEST_ELBOW in the demo); default palm,up,count,think,beat,shrug,wave. Pick ones whose hand stays inside lea.clip
//   card     — { x, y } of the vocab card when the default (110, 560 under a split scene) would cover Léa's face
//   kin      — interludes only: { x, y, w, cls } box of the big kinetic sentence (cls 'hand' = handwritten); default right column
//   bg(), fg() — SVG markup (inside <svg viewBox="0 0 1920 1080">)
//   html()   — extra HTML overlays (optional)
//
// Motion here is CSS for the demo; class names (.rain, .needle, .flame…) are the hooks a future
// HyperFrames build turns into seek-safe GSAP tweens.

import { heartSVG } from './tools/heart.mjs';
import { KICON } from './tools/explain.mjs';

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const mk = seed => { const r = mulberry32(seed); const R = (a, b) => a + r() * (b - a); return { r, R }; };

// Paris rooftops silhouette between x0..x1 standing on y0
function roofs({ r, R }, y0, x0, x1, col, lit) {
  let s = '', x = x0;
  while (x < x1) {
    const w = R(70, 140), h = R(60, 170);
    s += `<path d="M${x} ${y0} V${y0 - h} l${w / 2} -${R(20, 46)} l${w / 2} ${R(20, 46)} V${y0}Z" fill="${col}"/>`;
    if (lit) s += range(3, () => r() > .45 ? `<rect x="${x + R(10, w - 26)}" y="${y0 - R(18, h - 20)}" width="14" height="18" rx="2" fill="#f3c96b" opacity="${R(.5, .95).toFixed(2)}" class="${r() > .7 ? 'flick' : ''}"/>` : '');
    x += w + R(-6, 8);
  }
  return s;
}
const roofsLite = (x0, y0, x1) => { const g = mk(17); return roofs(g, y0, x0, x1, '#c98a6a', false); };
const MIC_DESK = (x, y) => `<path d="M${x} ${y} L${x} ${y - 52}" stroke="#2a2220" stroke-width="8"/><rect x="${x - 22}" y="${y - 112}" width="44" height="66" rx="22" fill="#3a2e28"/>
  ${range(3, i => `<path d="M${x - 10 + i * 10} ${y - 104} V${y - 58}" stroke="#7a6a5c" stroke-width="3" stroke-linecap="round"/>`)}<rect x="${x - 30}" y="${y - 6}" width="60" height="10" rx="4" fill="#2a2220"/>`;
const TEA = (x, y, c = '#8fae8b') => `<rect x="${x}" y="${y}" width="70" height="72" rx="14" fill="${c}"/><path d="M${x + 70} ${y + 16} q30 4 0 34" stroke="${c}" stroke-width="10" fill="none"/>`;
const STEAM = (x, y) => `<g class="steam2" stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"><path d="M${x} ${y} q-12 -20 0 -40 q12 -20 0 -40"/><path d="M${x + 28} ${y} q-12 -20 0 -40 q12 -20 0 -40"/></g>`;

// Episode context passed to bg(c) / fg(c) / html(c) by the video build (the demo passes nothing → defaults below).
//   parts   — names of the episode's parts (progress bars, dial, métro line); part = index of the current one
//   edition — newspaper issue line (journal) · mot = { word, ipa, mean, head } (polaroid) · note = { head, word, sub } (carnet)
//   letter  = { head, sign } (lettre) · board = { head, icons:[≤5 keys of CHALK] } (ardoise) · route = { head } (sommet) · fridge = { head } (cuisine)
//   notes   = { items: [≤5 { from, to, t }] } (entree)
//   ticket  = { head, total, totalT, items: [≤6 { ic (KICON key), t }], photoT, gratinT, potsT, painT } (ticket; t = seconds, left out in the demo)
const DEF_PARTS = ['Le thème', 'Le mot du jour', 'Le courrier', 'La question'];
const ctx = (c, part) => ({ parts: DEF_PARTS, part, edition: 'ÉDITION DU SOIR · N° 01',
  mot: { head: 'Le mot du jour', word: 'oser', ipa: '/o.ze/ · verbe · to dare' },
  note: { head: 'Le mot du jour', word: 'oser', sub: '/o.ze/ · to dare' },
  letter: { head: 'Chère Léa,', sign: '— Marco, Italie' }, ...(c || {}) });
const spread = (n, x0, x1) => Array.from({ length: n }, (_, i) => n === 1 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / (n - 1));
const escT = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// chalk doodles (stroke paths in a -34..34 box) for the blackboard of the scene « ardoise »
export const CHALK = {
  note: ['M-14 20 a10 8 0 1 0 0.1 0 M-4 14 V-26 L22 -32 V8', 'M12 14 a10 8 0 1 0 0.1 0'],
  oiseau: ['M-34 16 L-20 2 C-16 -14 -2 -16 6 -12 C8 -28 28 -28 28 -12 L38 -8 L28 -4 C26 16 -2 24 -20 12Z', 'M-8 0 C0 12 10 8 14 -2', 'M18 -14 h.5', 'M0 18 V32 M10 16 V32'],
  bouton: ['M0 -28 a28 28 0 1 1 -0.1 0', 'M0 -19 a19 19 0 1 1 -0.1 0', 'M-6 -6 L6 6 M6 -6 L-6 6'],
  aiguille: ['M24 -28 L-18 22', 'M20 -28 q10 -4 8 6', 'M24 -24 C-4 -34 -30 -6 -8 2 C14 10 24 22 -2 30'],
  etoile: ['M0 -30 L8 -9 L30 -8 L13 6 L19 28 L0 16 L-19 28 L-13 6 L-30 -8 L-8 -9Z'],
  porte: ['M-20 30 V-30 H20 V30', 'M-20 -30 L6 -20 V36 L-20 30', 'M-2 8 h.5', 'M-32 30 H32'],
  livre: ['M0 -16 C-10 -26 -26 -24 -32 -20 V20 C-24 16 -10 16 0 24 C10 16 24 16 32 20 V-20 C26 -24 10 -26 0 -16 V24'],
  coeur: ['M0 26 C-34 4 -30 -24 -12 -24 C-4 -24 0 -16 0 -12 C0 -16 4 -24 12 -24 C30 -24 34 4 0 26Z'],
  question: ['M-14 -14 C-14 -34 16 -34 16 -14 C16 0 0 0 0 14', 'M0 28 h.5'],
  ampoule: ['M-8 16 C-8 6 -20 2 -20 -12 C-20 -38 20 -38 20 -12 C20 2 8 6 8 16Z', 'M-7 24 H7 M-4 31 H4'],
  plante: ['M-14 12 H14 L10 32 H-10Z', 'M0 12 V-22', 'M0 -4 C-8 -18 -24 -16 -26 -14 C-22 -2 -10 0 0 -4', 'M0 -12 C6 -28 22 -28 26 -26 C24 -12 10 -8 0 -12'],
};
const DEF_NOTES = [{ from: 'trop…', to: 'raconte !' }, { from: 'nul', to: 'je répare' }, { from: 'bête', to: 'une lettre' }, { from: 'mais quel…', to: 'une idée ?' }, { from: 'idiote', to: 'les voilà !' }];
const DEF_BOARD = { head: "Il n'est jamais trop tard", icons: ['note', 'livre', 'oiseau', 'bouton', 'porte'] };

export const SCENES = {

/* ---------------- studio : radio booth at night ---------------- */
studio: {
  label: 'Studio de nuit', kind: 'host', phones: true, outfit: 'cardigan', brand: 'dark', sub: 'box', tag: '21:00 · Le thème',
  lea: { x: 520, y: 262, s: 1.45 },
  bg() {
    const g = mk(7);
    const rain = range(46, () => { const x = g.R(1250, 1790), y = g.R(110, 560); return `<line x1="${x}" y1="${y}" x2="${x - 8}" y2="${y + 34}" class="rain" style="animation-duration:${g.R(.6, 1.1).toFixed(2)}s;animation-delay:-${g.R(0, 1).toFixed(2)}s"/>`; });
    const foam = range(9, rw => range(7, c => `<rect x="${40 + c * 150}" y="${60 + rw * 92}" width="134" height="78" rx="18" fill="${(rw + c) % 2 ? '#3d3446' : '#433a4d'}"/>`));
    return `<defs>
  <radialGradient id="st-lamp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(380 330) scale(900 700)"><stop offset="0" stop-color="#f3c96b" stop-opacity=".55"/><stop offset="1" stop-color="#f3c96b" stop-opacity="0"/></radialGradient>
  <linearGradient id="st-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a44"/><stop offset="1" stop-color="#3b4a6b"/></linearGradient>
  <radialGradient id="st-onair" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a5c" stop-opacity=".7"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient></defs>
 <rect width="1920" height="1080" fill="#352d3e"/>
 <g filter="url(#pencil)">${foam}</g>
 <g filter="url(#pencil)"><rect x="1220" y="90" width="600" height="500" rx="22" fill="#5a4436"/><rect x="1242" y="112" width="556" height="456" rx="12" fill="url(#st-night)"/>
  <circle cx="1690" cy="200" r="42" fill="#f6eddc"/><circle cx="1708" cy="190" r="38" fill="#2a3653"/>
  <g>${roofs(g, 568, 1242, 1798, '#18203a', true)}</g><path d="M1520 112 V568 M1242 340 H1798" stroke="#5a4436" stroke-width="14"/></g>
 <g stroke="#bcd0ea" stroke-width="2.5" opacity=".55">${rain}</g>
 <g transform="translate(830 70)"><circle class="onglow" cx="130" cy="44" r="190" fill="url(#st-onair)"/>
  <g filter="url(#pencil)"><rect width="260" height="88" rx="20" fill="#2a2220"/><rect class="onlamp" x="12" y="12" width="236" height="64" rx="14" fill="#d9574a"/></g>
  <text x="130" y="60" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="40" fill="#fff4e4" letter-spacing="6">ON AIR</text></g>
 <rect width="1920" height="1080" fill="url(#st-lamp)" class="lampLight"/>
 <g filter="url(#pencil)"><path d="M250 880 L300 640 L360 560" stroke="#2a2220" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M300 520 L440 560 L410 620 L280 590Z" fill="#b8552a"/></g>
 <g filter="url(#pencil)"><rect x="60" y="420" width="300" height="16" fill="#6b4a36"/>
  ${range(9, i => `<rect x="${80 + i * 28}" y="${300 + (i % 3) * 8}" width="22" height="${120 - (i % 3) * 8}" rx="3" fill="${['#d9774b', '#8fae8b', '#f3c96b', '#5b7398', '#c9502e'][i % 5]}"/>`)}</g>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <path d="M0 880 H1920 V1080 H0Z" fill="#7a5038"/><path d="M0 880 H1920 V906 H0Z" fill="#8f6246"/>
  <path d="M1460 880 L1460 820 M1460 820 L1290 640 L1110 600" stroke="#2a2220" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="1290" cy="640" r="14" fill="#5a4436"/>
  <g transform="rotate(-18 1060 610)"><rect x="990" y="560" width="150" height="104" rx="52" fill="#d4c7b4"/><rect x="1004" y="572" width="122" height="80" rx="40" fill="#3a2e28"/>
   ${range(5, i => `<path d="M${1020 + i * 22} 580 V644" stroke="#7a6a5c" stroke-width="5" stroke-linecap="round"/>`)}<rect x="1050" y="660" width="30" height="20" rx="6" fill="#b8552a"/></g>
  <rect x="1400" y="868" width="120" height="16" rx="6" fill="#2a2220"/>
  <rect x="1560" y="760" width="250" height="140" rx="20" fill="#2a2220"/><rect x="1576" y="776" width="218" height="96" rx="12" fill="#f6eddc"/>
  <path d="M1600 860 A85 85 0 0 1 1770 860" stroke="#d9574a" stroke-width="5" fill="none" stroke-dasharray="6 8"/>
  <line class="needle" x1="1685" y1="866" x2="1685" y2="796" stroke="#3a2e28" stroke-width="5" stroke-linecap="round"/>
  <path d="M160 900 l230 -22 l40 60 l-240 26z" fill="#f6eddc"/><path d="M190 905 l190 -18" stroke="#c9b9a6" stroke-width="4"/>
  ${TEA(470, 830)}</g>${STEAM(490, 815)}`;
  },
},

/* ---------------- grenier : attic room at golden hour (lofi) ---------------- */
grenier: {
  label: 'La chambre sous les toits', kind: 'host', phones: false, outfit: 'torsade', brand: 'light', sub: 'dark', tag: 'Lofi · on écoute ensemble',
  lea: { x: 560, y: 320, s: 1.02 },
  bg() {
    const g = mk(11);
    const motes = range(26, () => `<circle class="mote" cx="${g.R(560, 1300)}" cy="${g.R(200, 760)}" r="${g.R(2.5, 5).toFixed(1)}" style="animation-delay:-${g.R(0, 9).toFixed(1)}s;animation-duration:${g.R(7, 12).toFixed(1)}s"/>`);
    return `<defs>
  <linearGradient id="gr-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a96b"/><stop offset=".6" stop-color="#f6c98a"/><stop offset="1" stop-color="#f9e0b0"/></linearGradient>
  <linearGradient id="gr-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></linearGradient>
  <clipPath id="gr-oeil"><circle cx="1360" cy="400" r="230"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#f1dcc0"/>
 <g filter="url(#pencil)">
  <path d="M0 0 H700 L0 520Z" fill="#e2c3a0"/><path d="M1920 0 H1700 L1920 300Z" fill="#e2c3a0"/>
  <path d="M0 520 L700 0" stroke="#8a5e42" stroke-width="26"/><path d="M1700 0 L1920 300" stroke="#8a5e42" stroke-width="26"/>
  <g clip-path="url(#gr-oeil)"><rect x="1100" y="160" width="520" height="480" fill="url(#gr-dusk)"/><circle cx="1440" cy="430" r="60" fill="#fff1cf" opacity=".9"/>
   <path d="M1300 640 L1318 420 L1322 360 L1326 420 L1344 640Z M1306 560 H1338 M1311 480 H1334" stroke="#9b6a5a" stroke-width="5" fill="#b9877a"/>
   ${roofs(g, 640, 1120, 1600, '#c98a6a', false)}${roofs(g, 640, 1110, 1610, '#a86c58', false)}</g>
  <circle cx="1360" cy="400" r="230" fill="none" stroke="#8a5e42" stroke-width="28"/><path d="M1360 170 V630 M1130 400 H1590" stroke="#8a5e42" stroke-width="12"/>
  <path d="M0 760 H1920 V1080 H0Z" fill="#c9946a"/>${range(8, i => `<path d="M${i * 260} 760 L${i * 260 - 160} 1080" stroke="#b07c56" stroke-width="5"/>`)}
  <ellipse cx="1500" cy="860" rx="330" ry="60" fill="#d9774b"/><ellipse cx="1500" cy="860" rx="280" ry="44" fill="none" stroke="#f3c96b" stroke-width="6" stroke-dasharray="14 12"/>
  <rect x="120" y="560" width="360" height="18" fill="#8a5e42"/><rect x="150" y="490" width="200" height="70" rx="10" fill="#6b4a36"/></g>
 <g transform="translate(240 512) scale(1 .32)"><g class="vinyl"><circle r="70" fill="#2a2220"/><circle r="52" fill="none" stroke="#4a3c36" stroke-width="3"/><circle r="20" fill="#d9774b"/><path d="M-60 -10 A62 62 0 0 1 -10 -60" stroke="#7a6a64" stroke-width="6" fill="none"/></g></g>
 <g filter="url(#pencil)"><path d="M330 470 L300 505" stroke="#d4c7b4" stroke-width="6" stroke-linecap="round"/>
  ${range(4, i => `<rect x="${380 + i * 22}" y="${470 - (i % 2) * 10}" width="18" height="${90 + (i % 2) * 10}" rx="3" fill="${['#8fae8b', '#f3c96b', '#5b7398', '#c9502e'][i]}"/>`)}</g>
 <g class="sway2" style="transform-origin:960px 0"><path d="M960 0 V170" stroke="#3a2e28" stroke-width="3"/><g filter="url(#pencil)"><path d="M925 170 h70 l-10 50 h-50Z" fill="#c9825c"/>
  ${range(7, k => `<path d="M${935 + k * 8} 200 C${915 + k * 10} ${250 + k * 8} ${905 + k * 12} ${300 + k * 8} ${925 + k * 10} ${330 + (k % 3) * 26}" stroke="#5f8f5a" stroke-width="5" fill="none"/><ellipse cx="${925 + k * 10}" cy="${330 + (k % 3) * 26}" rx="9" ry="14" fill="#7fa673"/>`)}</g></g>
 <polygon points="1170,250 1560,560 1000,1080 380,1080" fill="url(#gr-beam)"/>
 <g fill="#fff6dc" opacity=".8">${motes}</g>`;
  },
  fg() {
    return `<g transform="translate(0 -100)"><g filter="url(#pencil)">
  <rect x="440" y="842" width="720" height="26" rx="6" fill="#8a5e42"/><path d="M470 868 V1060 M1130 868 V1060" stroke="#6b4a36" stroke-width="22"/>
  ${MIC_DESK(870, 842)}
  <path d="M940 842 L1100 842 L1080 740 L960 740Z" fill="#d4c7b4"/><rect x="972" y="752" width="96" height="70" rx="6" fill="#f6eddc"/>
  <ellipse cx="1500" cy="960" rx="150" ry="40" fill="#8fae8b"/></g>
 <g class="breathe" style="transform-origin:1500px 950px" filter="url(#pencil)">
  <path d="M1400 950 C1400 880 1460 860 1510 866 C1570 872 1600 910 1596 950Z" fill="#e9a35a"/>
  <path d="M1400 950 C1390 930 1396 900 1420 890 L1416 860 L1440 882 L1462 864 L1462 892 C1476 912 1470 940 1450 950Z" fill="#e9a35a"/>
  <path d="M1420 920 q8 5 16 0 M1444 920 q6 4 12 0" stroke="#3a2e28" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M1500 880 q20 30 0 60 M1540 878 q18 30 2 62" stroke="#c97f3a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M1596 950 C1640 948 1650 920 1630 904" stroke="#e9a35a" stroke-width="16" fill="none" stroke-linecap="round"/></g>
 <g class="zz" font-family="Caveat" font-size="38" fill="#8a7a6c"><text x="1440" y="840">z</text><text x="1466" y="810" font-size="30">z</text></g></g>`;
  },
},

/* ---------------- matin : Paris balcony, morning ---------------- */
matin: {
  label: 'Le balcon du matin', kind: 'host', phones: false, outfit: 'mariniere', brand: 'light', sub: 'box', tag: '8:00 · Café et motivation',
  lea: { x: 600, y: 300, s: 1.4 },
  bg() {
    const g = mk(23);
    const win = (x, y) => `<rect x="${x}" y="${y}" width="120" height="190" rx="6" fill="#5b7398"/><rect x="${x + 8}" y="${y + 8}" width="104" height="174" rx="4" fill="#9cb4cc"/>
      <path d="M${x + 60} ${y + 8} V${y + 182} M${x + 8} ${y + 70} H${x + 112}" stroke="#f6eddc" stroke-width="5"/>
      <rect x="${x - 16}" y="${y + 190}" width="152" height="12" fill="#e9dcc6"/><path d="M${x - 10} ${y + 202} v40 M${x + 130} ${y + 202} v40 M${x - 10} ${y + 242} H${x + 130}" stroke="#2a2220" stroke-width="5"/>
      ${range(7, k => `<path d="M${x + 6 + k * 18} ${y + 206} q8 18 0 34" stroke="#2a2220" stroke-width="3" fill="none"/>`)}`;
    const birds = range(3, i => `<g class="bird" style="animation-delay:-${(i * 3.1).toFixed(1)}s;animation-duration:${(11 + i * 2)}s"><path d="M0 ${120 + i * 50} q14 -14 28 0 q14 -14 28 0" stroke="#3a2e28" stroke-width="4" fill="none" stroke-linecap="round"/></g>`);
    const clouds = range(3, i => `<g class="cloud2" style="animation-duration:${60 + i * 25}s;animation-delay:-${i * 20}s"><ellipse cx="${300 + i * 600}" cy="${90 + i * 40}" rx="110" ry="34" fill="#fffaf0" opacity=".9"/><ellipse cx="${360 + i * 600}" cy="${74 + i * 40}" rx="70" ry="34" fill="#fffaf0" opacity=".9"/></g>`);
    return `<defs><linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd6e6"/><stop offset="1" stop-color="#f6e7cf"/></linearGradient></defs>
 <rect width="1920" height="1080" fill="url(#mt-sky)"/>
 ${clouds}
 <g filter="url(#pencil)">
  <rect x="120" y="180" width="1680" height="760" fill="#efe1c8"/><path d="M100 180 H1820 L1800 150 H120Z" fill="#7d8ea3"/>
  ${range(6, i => `<path d="M${180 + i * 280} 150 l60 -70 l60 70" fill="#6d7f95"/><rect x="${215 + i * 280}" y="95" width="50" height="45" rx="6" fill="#efe1c8"/>`)}
  ${range(6, i => win(200 + i * 280, 240))}
  ${range(6, i => win(200 + i * 280, 560))}
  <path d="M120 520 H1800" stroke="#e1d0b4" stroke-width="10"/>
 </g>
 <circle cx="1720" cy="110" r="56" fill="#fff1cf" class="sun"/>
 ${birds}`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <!-- balcony railing (behind the table) -->
  <path d="M0 860 H1920" stroke="#2a2220" stroke-width="12"/><path d="M0 1040 H1920" stroke="#2a2220" stroke-width="10"/>
  ${range(40, i => `<path d="M${i * 50 + 10} 866 V1040" stroke="#2a2220" stroke-width="5"/><path d="M${i * 50 + 10} 900 q18 20 0 40 q-18 20 0 40" stroke="#2a2220" stroke-width="3" fill="none"/>`)}
  <!-- geranium pots -->
  ${[180, 1560, 1760].map((x, i) => `<g class="sway3" style="transform-origin:${x}px 830px;animation-delay:-${i}s"><path d="M${x - 50} 790 h100 l-12 70 h-76Z" fill="#c9825c"/>
    ${range(5, k => `<circle cx="${x - 36 + k * 18}" cy="${770 - (k % 2) * 16}" r="16" fill="#7fa673"/>`)}${range(4, k => `<circle cx="${x - 28 + k * 19}" cy="${750 - (k % 2) * 14}" r="11" fill="#d9574a"/>`)}</g>`).join('')}
  <!-- bistro table -->
  <ellipse cx="860" cy="880" rx="300" ry="34" fill="#4f6f6b"/><path d="M860 912 V1080" stroke="#3a4f4c" stroke-width="18"/>
  ${MIC_DESK(1040, 878)}
  <ellipse cx="700" cy="874" rx="80" ry="16" fill="#fffaf0"/><path d="M650 866 q50 -40 100 0 q-50 14 -100 0Z" fill="#e2a24c"/><path d="M670 858 q30 -18 60 0" stroke="#b8752e" stroke-width="4" fill="none"/>
  ${TEA(880, 806, '#f6eddc')}</g>${STEAM(900, 792)}`;
  },
},

/* ---------------- train : morning train window, landscape scrolling ---------------- */
train: {
  label: 'Le train du matin', kind: 'host', phones: false, outfit: 'trench', brand: 'dark', sub: 'box', tag: 'En route · Le thème',
  lea: { x: 420, y: 280, s: 1.42 },
  bg() {
    const g = mk(31);
    const strip = (w, f) => `${f(0)}${f(w)}${f(2 * w)}`; // drawn 3× so the loop is seamless
    const hills = (w, y, col, amp) => strip(w, ox => `<path d="M${ox} 640 ${range(8, i => `Q${ox + i * w / 8 + w / 16} ${y - amp * (0.4 + ((i * 7) % 5) / 5)} ${ox + (i + 1) * w / 8} ${y}`)} V640Z" fill="${col}"/>`);
    const trees = w => strip(w, ox => range(9, i => { const x = ox + i * w / 9 + 40; return `<path d="M${x} 640 V560" stroke="#6b4a36" stroke-width="10"/><circle cx="${x}" cy="540" r="${36 + (i % 3) * 8}" fill="${['#6f8f6b', '#7fa673', '#5f8f5a'][i % 3]}"/>`; }));
    const lav = w => strip(w, ox => range(14, i => `<path d="M${ox + i * w / 14} 640 L${ox + i * w / 14 + 60} 600" stroke="#9b86c4" stroke-width="16" stroke-linecap="round"/>`));
    const poles = w => strip(w, ox => `<path d="M${ox + 200} 640 V230 M${ox + 170} 260 H${ox + 230}" stroke="#4a3c36" stroke-width="12"/>`);
    return `<defs><linearGradient id="tr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cbe0"/><stop offset="1" stop-color="#f6e2c2"/></linearGradient>
  <clipPath id="tr-win"><rect x="880" y="170" width="940" height="470" rx="60"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#6b4a5e"/>
 <g filter="url(#pencil)"><rect x="0" y="0" width="1920" height="120" fill="#5a3d4f"/><path d="M60 110 H1860" stroke="#c9b9a6" stroke-width="8"/>${range(12, i => `<path d="M${90 + i * 150} 110 v30" stroke="#c9b9a6" stroke-width="5"/>`)}
  <rect x="300" y="40" width="240" height="66" rx="10" fill="#d9774b"/><rect x="580" y="54" width="180" height="52" rx="10" fill="#8fae8b"/></g>
 <g clip-path="url(#tr-win)">
  <rect x="880" y="170" width="940" height="470" fill="url(#tr-sky)"/><circle cx="1650" cy="260" r="46" fill="#fff1cf"/>
  <g class="scroll s1">${hills(1200, 470, '#b7c6a7', 70)}</g>
  <g class="scroll s2">${hills(1000, 540, '#93ad86', 50)}</g>
  <g class="scroll s3">${lav(900)}${trees(900)}</g>
  <g class="scroll s4">${poles(800)}</g>
 </g>
 <g filter="url(#pencil)"><rect x="880" y="170" width="940" height="470" rx="60" fill="none" stroke="#3a2e28" stroke-width="26"/><rect x="866" y="156" width="968" height="498" rx="70" fill="none" stroke="#8a6a74" stroke-width="10"/>
  <path d="M80 200 h700 v420 H80Z" fill="#7a5568"/>${range(5, i => `<path d="M${120 + i * 140} 220 v380" stroke="#6b4a5e" stroke-width="6"/>`)}</g>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <path d="M0 860 H1920 V1080 H0Z" fill="#4a3442"/>
  <path d="M640 860 H1520 L1500 900 H660Z" fill="#c9a27c"/><path d="M640 860 H1520" stroke="#a8825e" stroke-width="6"/>
  ${MIC_DESK(1180, 862)}
  <path d="M760 854 l200 -14 l26 18 l-210 16z" fill="#f6eddc"/>
  ${TEA(1320, 790, '#d9774b')}</g>${STEAM(1340, 776)}`;
  },
},

/* ---------------- cheminee : winter evening by the fire ---------------- */
cheminee: {
  label: 'Soir d’hiver', kind: 'host', phones: false, outfit: 'doudoune', brand: 'dark', sub: 'box', tag: '20:00 · Au coin du feu',
  lea: { x: 560, y: 280, s: 1.42 },
  bg() {
    const g = mk(43);
    const snow = range(50, () => `<circle class="snow" cx="${g.R(110, 470)}" cy="${g.R(150, 560)}" r="${g.R(3, 6).toFixed(1)}" style="animation-duration:${g.R(4, 8).toFixed(1)}s;animation-delay:-${g.R(0, 8).toFixed(1)}s"/>`);
    return `<defs>
  <radialGradient id="ch-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1560 760) scale(900 640)"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
  <linearGradient id="ch-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26324f"/><stop offset="1" stop-color="#55678a"/></linearGradient>
  <clipPath id="ch-win"><rect x="110" y="150" width="360" height="420" rx="10"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#7a4a3c"/>
 <g filter="url(#pencil)">${range(16, i => `<rect x="${i * 124}" y="0" width="62" height="860" fill="#83503f"/>`)}
  <rect x="90" y="130" width="400" height="460" rx="16" fill="#5a3a2c"/></g>
 <g clip-path="url(#ch-win)"><rect x="110" y="150" width="360" height="420" fill="url(#ch-night)"/>
  <path d="M110 520 q90 -40 180 -10 q90 30 180 -20 V570 H110Z" fill="#eef2f7"/>
  <path d="M200 510 l40 -90 l40 90Z M330 500 l30 -70 l30 70Z" fill="#2f4a3a"/>
  <g fill="#fffaf0">${snow}</g></g>
 <g filter="url(#pencil)"><path d="M290 150 V570 M110 360 H470" stroke="#5a3a2c" stroke-width="14"/><rect x="80" y="580" width="420" height="22" fill="#e9dcc6"/>
  <!-- fireplace -->
  <rect x="1300" y="420" width="520" height="440" fill="#d4c7b4"/><rect x="1270" y="400" width="580" height="40" rx="6" fill="#efe3cf"/>
  <rect x="1380" y="560" width="360" height="300" rx="20" fill="#2a2220"/>
  <path d="M1420 840 h280" stroke="#6b4a36" stroke-width="22" stroke-linecap="round"/>
  <rect x="1340" y="300" width="60" height="100" rx="6" fill="#8fae8b"/><circle cx="1600" cy="350" r="40" fill="#f6eddc"/><path d="M1600 350 l0 -24 M1600 350 l16 10" stroke="#3a2e28" stroke-width="5" stroke-linecap="round"/>
  <path d="M1700 400 l20 -110 l20 110Z" fill="#c9502e"/></g>
 <g class="fire" style="transform-origin:1560px 840px">
  <path class="flame f1" d="M1480 840 C1470 760 1530 740 1520 660 C1570 720 1600 760 1590 840Z" fill="#e8664f"/>
  <path class="flame f2" d="M1530 840 C1520 770 1580 750 1590 690 C1630 750 1650 790 1640 840Z" fill="#f3a04b"/>
  <path class="flame f3" d="M1520 840 C1520 800 1560 780 1560 740 C1590 780 1600 810 1596 840Z" fill="#f3c96b"/></g>
 <rect width="1920" height="1080" fill="url(#ch-glow)" class="fireGlow"/>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <path d="M0 860 H1920 V1080 H0Z" fill="#5a3a2c"/><ellipse cx="900" cy="980" rx="560" ry="70" fill="#b8552a"/><ellipse cx="900" cy="980" rx="500" ry="52" fill="none" stroke="#f3c96b" stroke-width="6" stroke-dasharray="16 12"/>
  <path d="M520 880 H1180 L1160 910 H540Z" fill="#8a5e42"/><path d="M560 910 V1060 M1140 910 V1060" stroke="#6b4a36" stroke-width="20"/>
  ${MIC_DESK(1020, 880)}
  <path d="M600 874 l140 -10 l14 14 l-146 10z" fill="#d9774b"/><path d="M606 862 l130 -8 l12 12 l-134 8z" fill="#8fae8b"/>
  ${TEA(820, 808, '#f6eddc')}</g>${STEAM(840, 794)}`;
  },
},

/* ---------------- carnet : graphic interlude (segment changes, mot du jour) ---------------- */
carnet: {
  label: 'Carnet radio', kind: 'interlude', phones: true, outfit: 'pull', brand: 'flat', sub: 'kin', tag: 'Épisode 01 · Oser dire non',
  lea: { x: 356, y: 282, s: 1.25, clip: 'circle(196px at 195px 174px)' },
  bg() {
    return `<defs><clipPath id="cn-disc"><circle cx="600" cy="500" r="250"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#f6eddc"/>
 ${range(24, i => `<path d="M0 ${60 + i * 44} H1920" stroke="#e8dcc6" stroke-width="2"/>`)}<path d="M150 0 V1080" stroke="#e7b9a2" stroke-width="3"/>
 <g class="disc" style="transform-origin:600px 500px"><circle cx="600" cy="500" r="330" fill="#2a2220"/>
  ${range(9, i => `<circle cx="600" cy="500" r="${300 - i * 18}" fill="none" stroke="#3d322e" stroke-width="3"/>`)}
  <path d="M380 330 A280 280 0 0 1 560 240" stroke="#5a4a44" stroke-width="10" fill="none" stroke-linecap="round"/></g>
 <circle cx="600" cy="500" r="262" fill="#f3c96b" filter="url(#pencil)"/>
 <g clip-path="url(#cn-disc)"><rect x="340" y="240" width="520" height="520" fill="#f6c98a"/><circle cx="480" cy="360" r="70" fill="#f9e0b0"/></g>`;
  },
  fg(c) {
    const C = ctx(c, 0), X = spread(C.parts.length, 260, 1660), fs = C.parts.length > 4 ? 22 : 26;
    const g = mk(5);
    const bars = range(48, i => `<rect class="bar" x="${i * 18}" y="0" width="10" height="120" rx="5" style="animation-delay:-${(g.r() * 1.2).toFixed(2)}s;animation-duration:${g.R(.5, 1.1).toFixed(2)}s"/>`);
    return `<circle cx="600" cy="500" r="250" fill="none" stroke="#3a2e28" stroke-width="10" filter="url(#pencil)"/>
 <g transform="translate(990 640)" fill="#d9774b">${bars}</g>
 <g font-family="Nunito" font-weight="800" font-size="26" fill="#3a2e28">
  <path d="M260 960 H1660" stroke="#d4c7b4" stroke-width="10" stroke-linecap="round"/><path class="prog" d="M260 960 H${X[C.part] + (X[1] - X[0]) / 2}" stroke="#d9774b" stroke-width="10" stroke-linecap="round"/>
  ${C.parts.map((t, i) => `<circle cx="${X[i]}" cy="960" r="18" fill="${i <= C.part ? '#d9774b' : '#f6eddc'}" stroke="#3a2e28" stroke-width="5"/><text x="${X[i]}" y="1020" text-anchor="middle" font-size="${fs}" opacity="${i <= C.part + 1 ? 1 : .5}">${escT(t)}</text>`).join('')}</g>`;
  },
  html: c => { const N = ctx(c).note; return N ? `<div class="note"><span>${escT(N.head)}</span><b>${escT(N.word)}</b><i>${escT(N.sub || '')}</i></div>` : ''; },
},

/* ---------------- tsf : vintage radio set, the dial is the progress bar ---------------- */
tsf: {
  label: 'La radio TSF', kind: 'interlude', phones: false, outfit: 'lilas', brand: 'flat', sub: 'kin', tag: 'Épisode 01 · Oser dire non',
  lea: { x: 316, y: 247, s: 1.15, clip: "path('M-14 307 V150 A208.5 140 0 0 1 403 150 V307 Z')" },
  kin: { x: 1010, y: 250, w: 820 },
  gest: ['up', 'wave', 'count', 'think', 'scratch', 'beat'],
  bg() {
    return `<defs><radialGradient id="ts-glow" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#ffe2a8"/><stop offset="1" stop-color="#f3b86b"/></radialGradient>
  <pattern id="ts-cloth" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#c9a27c"/><path d="M0 7 H14 M7 0 V14" stroke="#b08a64" stroke-width="2"/></pattern></defs>
 <rect width="1920" height="1080" fill="#efe4d0"/>
 ${range(40, i => range(23, j => `<circle cx="${30 + i * 48}" cy="${30 + j * 48}" r="2.4" fill="#ddcdb3"/>`))}
 <g filter="url(#pencil)">
  <ellipse cx="540" cy="880" rx="420" ry="30" fill="#d9c7aa"/>
  <path d="M180 870 V330 C180 160 900 160 900 330 V870 Z" fill="#8a5e42"/>
  <path d="M220 840 V340 C220 205 860 205 860 340 V840 Z" fill="#a8744f"/>
  <path d="M286 600 V397 A254 170 0 0 1 794 397 V600 Z" fill="#5a3d2c"/>
  <path d="M302 600 V407 A238 156 0 0 1 778 407 V600 Z" fill="url(#ts-glow)"/>
 </g>`;
  },
  fg(c) {
    const C = ctx(c, 1), X = spread(C.parts.length, 330, 1630), fs = C.parts.length > 4 ? 21 : 24;
    return `<g filter="url(#pencil)">
  <path d="M302 600 V407 A238 156 0 0 1 778 407 V600 Z" fill="none" stroke="#3a2e28" stroke-width="10"/>
  <g class="grille" style="transform-origin:540px 700px"><rect x="300" y="630" width="480" height="140" rx="24" fill="url(#ts-cloth)"/>
   ${range(5, i => `<path d="M${340 + i * 100} 640 C${300 + i * 100} 680 ${380 + i * 100} 720 ${340 + i * 100} 760" stroke="#8a5e42" stroke-width="10" fill="none" stroke-linecap="round"/>`)}</g>
  <rect x="300" y="630" width="480" height="140" rx="24" fill="none" stroke="#5a3d2c" stroke-width="8"/>
  ${[360, 720].map((x, i) => `<g class="knob" style="transform-origin:${x}px 815px;animation-delay:-${i * 1.3}s"><circle cx="${x}" cy="815" r="30" fill="#f3e6cf" stroke="#3a2e28" stroke-width="6"/><path d="M${x} 815 V789" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/></g>`).join('')}
  <circle cx="540" cy="815" r="12" fill="#e8664f" class="onlamp"/>
 </g>
 <!-- frequency dial = progress -->
 <g font-family="Nunito" font-weight="800" fill="#3a2e28">
  <rect x="200" y="905" width="1520" height="110" rx="26" fill="#3a2e28"/><rect x="216" y="921" width="1488" height="78" rx="18" fill="#f6e2b8"/>
  ${range(75, i => `<path d="M${240 + i * 19.6} 935 v${i % 5 ? 12 : 22}" stroke="#8a5e42" stroke-width="3"/>`)}
  ${['88', '92', '96', '100', '104', '108'].map((t, i) => `<text x="${250 + i * 284}" y="985" font-size="20" text-anchor="middle" fill="#8a5e42">${t}</text>`).join('')}
  ${C.parts.map((t, i) => `<text x="${X[i]}" y="1052" font-size="${fs}" text-anchor="middle" opacity="${i <= C.part ? 1 : .5}" fill="${i === C.part ? '#b8552a' : '#3a2e28'}">${escT(t)}</text>`).join('')}
  <g class="tune"><path d="M${X[C.part]} 915 V1005" stroke="#d9574a" stroke-width="7" stroke-linecap="round"/><circle cx="${X[C.part]}" cy="915" r="8" fill="#d9574a"/></g>
 </g>`;
  },
},

/* ---------------- polaroid : word of the day, Léa in an instant photo ---------------- */
polaroid: {
  label: 'Polaroïd du mot', kind: 'interlude', phones: false, outfit: 'rose', brand: 'flat', sub: 'kin', tag: 'Le mot du jour',
  lea: { x: 237.5, y: 205, s: 1.5, clip: "path('M15 0 H375 V357 H15 Z')" },
  kin: { x: 960, y: 560, w: 860 },
  bg() {
    return `<defs><linearGradient id="pl-photo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd6e6"/><stop offset="1" stop-color="#f6d9a8"/></linearGradient></defs>
 <rect width="1920" height="1080" fill="#e4ead9"/>
 ${range(28, i => `<path d="M${i * 72} 0 V1080" stroke="#d6dfc8" stroke-width="2"/>`)}${range(16, i => `<path d="M0 ${i * 72} H1920" stroke="#d6dfc8" stroke-width="2"/>`)}
 <g filter="url(#pencil)">
  <rect x="236" y="186" width="600" height="700" rx="8" fill="#00000014" transform="translate(12 14)"/>
  <rect x="230" y="170" width="600" height="700" rx="8" fill="#fffdf7"/>
  <rect x="260" y="200" width="540" height="540" fill="url(#pl-photo)"/>
  <circle cx="700" cy="300" r="50" fill="#fff3d6"/>
  ${roofsLite(260, 740, 800)}
 </g>`;
  },
  fg(c) {
    const C = ctx(c, 1), n = C.parts.length;
    return `<g filter="url(#pencil)">
  <rect x="260" y="200" width="540" height="540" fill="none" stroke="#3a2e28" stroke-width="4"/>
  <rect x="440" y="140" width="190" height="56" fill="#f3c96bcc" transform="rotate(-6 535 168)"/>
  <rect x="740" y="820" width="150" height="48" fill="#8fae8bcc" transform="rotate(14 815 844)"/>
  <text x="530" y="830" text-anchor="middle" font-family="Caveat" font-size="54" font-weight="600" fill="#5a4436">Léa · Paris</text>
 </g>
 <g class="twinkle" fill="#d9774b">${[[1640, 210, 1], [1760, 330, .7], [1560, 400, .55]].map(([x, y, k], i) => `<path style="animation-delay:-${i * .7}s" d="M${x} ${y - 28 * k} L${x + 8 * k} ${y - 8 * k} L${x + 28 * k} ${y} L${x + 8 * k} ${y + 8 * k} L${x} ${y + 28 * k} L${x - 8 * k} ${y + 8 * k} L${x - 28 * k} ${y} L${x - 8 * k} ${y - 8 * k}Z"/>`).join('')}</g>
 <path class="squig" d="${range(1, () => { let d = 'M960 900'; for (let i = 0; i < 24; i++) d += ` q18 ${i % 2 ? 40 : -40} 36 0`; return d; })}" stroke="#d9774b" stroke-width="8" fill="none" stroke-linecap="round"/>
 <g font-family="Nunito" font-weight="800" font-size="20">${n <= 4 ? C.parts.map((t, i) => `<rect x="${1010 + i * 210}" y="40" width="196" height="46" rx="23" fill="${i === C.part ? '#3a2e28' : '#fffdf7'}" stroke="#3a2e28" stroke-width="3"/><text x="${1108 + i * 210}" y="70" text-anchor="middle" fill="${i === C.part ? '#f3c96b' : '#8a7a6c'}">${escT(t)}</text>`).join('')
   : `${C.parts.map((t, i) => `<circle cx="${1040 + i * 34}" cy="63" r="11" fill="${i <= C.part ? '#3a2e28' : '#fffdf7'}" stroke="#3a2e28" stroke-width="3"/>`).join('')}<rect x="${1040 + n * 34}" y="40" width="${Math.max(220, 24 + 11 * String(C.parts[C.part]).length)}" height="46" rx="23" fill="#3a2e28"/><text x="${1052 + n * 34}" y="70" fill="#f3c96b">${escT(C.parts[C.part])}</text>`}</g>`;
  },
  html: c => { const M = ctx(c).mot, L = String(M.word).length; return `<div class="mot${L > 26 ? ' phrase2' : L > 12 ? ' phrase' : ''}"><span>${escT(M.head)}</span><b>${escT(M.word)}</b><i>${escT(M.ipa || '')}</i></div>`; },
},

/* ---------------- lettre : listeners' mail, Léa on a postage stamp ---------------- */
lettre: {
  label: 'Le courrier', kind: 'interlude', phones: false, outfit: 'foulard', brand: 'flat', sub: 'kin', tag: 'Le courrier des auditeurs',
  lea: { x: 226, y: 180, s: 1.2, clip: "path('M53 8 H337 V342 H53 Z')" },
  kin: { x: 1000, y: 290, w: 760, cls: 'hand' },
  gest: ['up', 'count', 'think', 'beat', 'scratch'],
  bg() {
    const scal = (x0, y0, x1, y1, r) => range(Math.round((x1 - x0) / (r * 2.4)) + 1, i => `<circle cx="${x0 + i * (x1 - x0) / Math.round((x1 - x0) / (r * 2.4))}" cy="${y0}" r="${r}" fill="#e7cfa8"/><circle cx="${x0 + i * (x1 - x0) / Math.round((x1 - x0) / (r * 2.4))}" cy="${y1}" r="${r}" fill="#e7cfa8"/>`)
      + range(Math.round((y1 - y0) / (r * 2.4)) + 1, i => `<circle cx="${x0}" cy="${y0 + i * (y1 - y0) / Math.round((y1 - y0) / (r * 2.4))}" r="${r}" fill="#e7cfa8"/><circle cx="${x1}" cy="${y0 + i * (y1 - y0) / Math.round((y1 - y0) / (r * 2.4))}" r="${r}" fill="#e7cfa8"/>`);
    return `<rect width="1920" height="1080" fill="#e7cfa8"/>
 ${range(60, i => `<path d="M${(i * 137) % 1920} ${(i * 251) % 1080} l${18 + (i % 5) * 6} ${(i % 3) - 1}" stroke="#d8bd92" stroke-width="3" stroke-linecap="round"/>`)}
 <g filter="url(#pencil)">
  <!-- envelope -->
  <rect x="120" y="520" width="680" height="400" rx="10" fill="#f3e3c4"/><path d="M120 530 L460 760 L800 530" stroke="#d4bf98" stroke-width="6" fill="none"/>
  <path d="M120 920 L400 720 M800 920 L520 720" stroke="#e0cca6" stroke-width="5"/>
  <!-- stamp -->
  <rect x="256" y="156" width="408" height="468" fill="#00000012" transform="translate(10 12)"/>
  <rect x="260" y="160" width="400" height="460" fill="#fffaf0"/>
  ${scal(260, 160, 660, 620, 11)}
  <rect x="290" y="190" width="340" height="400" fill="#f3c96b"/><circle cx="560" cy="270" r="54" fill="#f9e0b0"/>
  <!-- letter -->
  <g class="floaty" style="transform-origin:1330px 520px"><rect x="868" y="128" width="930" height="800" rx="6" fill="#00000014" transform="rotate(1.5 1330 520) translate(10 12)"/>
  <rect x="868" y="128" width="930" height="800" rx="6" fill="#fffdf7" transform="rotate(1.5 1330 520)"/>
  <g transform="rotate(1.5 1330 520)">${range(14, i => `<path d="M910 ${250 + i * 48} H1760" stroke="#e8dcc6" stroke-width="2"/>`)}<path d="M960 140 V915" stroke="#efc3ad" stroke-width="3"/></g></g>
 </g>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <rect x="290" y="190" width="340" height="400" fill="none" stroke="#3a2e28" stroke-width="4"/>
  <text x="600" y="580" text-anchor="end" font-family="Playfair Display" font-weight="700" font-size="44" fill="#fffaf0">1€</text>
 </g>
 <g class="stampmark" style="transform-origin:640px 560px" stroke="#b8552a" stroke-width="6" fill="none" opacity=".75">
  <circle cx="640" cy="560" r="96"/><circle cx="640" cy="560" r="76"/>
  ${range(4, i => `<path d="M${740 + i * 0} ${520 + i * 26} q30 -14 60 0 q30 14 60 0 q30 -14 60 0"/>`)}
  <text x="640" y="552" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="22" fill="#b8552a" stroke="none">PARIS</text>
  <text x="640" y="582" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="18" fill="#b8552a" stroke="none">RADIO</text>
 </g>
 <text x="460" y="860" text-anchor="middle" font-family="Caveat" font-size="50" font-weight="600" fill="#8a5e42">pour Léa ♡</text>`;
  },
  html: c => { const L = ctx(c).letter; return `<div class="letterhead">${escT(L.head)}</div><div class="sign">${escT(L.sign)}</div>`; },
},
/* ---------------- metro : Paris métro station, the line map is the progress bar ---------------- */
metro: {
  label: 'Station Léa', kind: 'interlude', phones: false, outfit: 'camel', brand: 'flat', sub: 'kin', tag: 'Ligne L · Oser dire non',
  lea: { x: 326, y: 260, s: 1.2, clip: 'circle(191px at 195px 175px)' },
  kin: { x: 1010, y: 268, w: 760, cls: 'light' },
  bg() {
    const tiles = range(26, i => range(14, j => `<rect x="${(j % 2 ? -40 : 0) + i * 80 + 3}" y="${j * 80 + 3}" width="74" height="74" rx="10" fill="#fbf8f1" stroke="#e6dfd2" stroke-width="3"/>`));
    const lamp = x => `<path d="M${x} 860 V300 C${x} 240 ${x + 30} 220 ${x + 60} 236" stroke="#2f5d50" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M${x} 860 V300 C${x} 240 ${x - 30} 220 ${x - 60} 236" stroke="#2f5d50" stroke-width="16" fill="none" stroke-linecap="round"/>
      <ellipse class="bulb" cx="${x + 64}" cy="256" rx="22" ry="30" fill="#f3a04b"/><ellipse class="bulb" cx="${x - 64}" cy="256" rx="22" ry="30" fill="#f3a04b" style="animation-delay:-.8s"/>`;
    return `<rect width="1920" height="1080" fill="#efe9dc"/>
 <g filter="url(#pencil)">${tiles}
  <rect x="0" y="860" width="1920" height="220" fill="#d4c7b4"/><path d="M0 860 H1920" stroke="#2f5d50" stroke-width="10"/>
  ${lamp(150)}
  <circle cx="560" cy="470" r="262" fill="#2f5d50"/><circle cx="560" cy="470" r="238" fill="#f3c96b"/>
  <circle cx="560" cy="470" r="230" fill="#f6d9a8"/><circle cx="480" cy="330" r="60" fill="#fbe8c4"/>
  <rect x="960" y="210" width="860" height="420" rx="30" fill="#1f4e8c"/><rect x="980" y="230" width="820" height="380" rx="20" fill="none" stroke="#fffaf0" stroke-width="6"/>
 </g>`;
  },
  fg(c) {
    const C = ctx(c, 1), X = spread(C.parts.length, 300, 1680), st = C.parts.map((t, i) => [escT(t), X[i]]), fs = C.parts.length > 4 ? 22 : 26;
    const from = C.part ? X[C.part - 1] : X[0];
    return `<circle cx="560" cy="470" r="230" fill="none" stroke="#3a2e28" stroke-width="6" filter="url(#pencil)"/>
 <g font-family="Nunito" font-weight="800" fill="#3a2e28">
  <circle cx="190" cy="960" r="40" fill="#d9774b" stroke="#3a2e28" stroke-width="5"/><text x="190" y="975" text-anchor="middle" font-size="40" fill="#fffaf0">L</text>
  <path d="M260 960 H1700" stroke="#d9774b" stroke-width="22" stroke-linecap="round"/>
  ${st.map(([t, x], i) => `<circle cx="${x}" cy="960" r="${i === C.part ? 22 : 16}" fill="${i === C.part ? '#3a2e28' : '#fffaf0'}" stroke="#3a2e28" stroke-width="6"/><text x="${x}" y="915" text-anchor="middle" font-size="${fs}" opacity="${i <= C.part ? 1 : .5}">${t}</text>`).join('')}
  <g transform="translate(${from - 300} 0)"><g class="rame" data-dx="${X[C.part] - from}" style="--dx:${X[C.part] - from}px"><rect x="296" y="992" width="96" height="40" rx="18" fill="#2f5d50"/><rect x="310" y="1000" width="22" height="16" rx="4" fill="#fffaf0"/><rect x="340" y="1000" width="22" height="16" rx="4" fill="#fffaf0"/><rect x="370" y="1000" width="14" height="16" rx="4" fill="#f3c96b"/></g></g>
 </g>`;
  },
},

/* ---------------- journal : front page of a newspaper, the sentence is the headline ---------------- */
journal: {
  label: 'À la une', kind: 'interlude', phones: true, outfit: 'chemise', brand: 'flat', sub: 'kin', tag: 'Le thème',
  lea: { x: 198, y: 190, s: 1.6, clip: "path('M1 -6 H389 V394 H1 Z')" },
  kin: { x: 930, y: 290, w: 880 },
  bg(c) {
    const C = ctx(c);
    return `<defs><pattern id="jn-dot" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.4" fill="#3a2e28"/></pattern></defs>
 <rect width="1920" height="1080" fill="#f1ebdd"/>
 ${range(90, i => `<path d="M${(i * 211) % 1920} ${(i * 97) % 1080} l14 2" stroke="#e2d8c4" stroke-width="3" stroke-linecap="round"/>`)}
 <g filter="url(#pencil)">
  <text x="1375" y="150" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="82" fill="#3a2e28">Le Petit Journal de Léa</text>
  <path d="M930 178 H1820 M930 190 H1820" stroke="#3a2e28" stroke-width="4"/>
  <text x="930" y="226" font-family="Nunito" font-weight="800" font-size="22" fill="#8a7a6c" letter-spacing="2">${escT(C.edition)}</text>
  <text x="1820" y="226" text-anchor="end" font-family="Nunito" font-weight="800" font-size="22" fill="#8a7a6c" letter-spacing="2">COZY FRENCH RADIO</text>
  <rect x="206" y="190" width="620" height="640" fill="#00000012" transform="translate(10 12)"/>
  <rect x="200" y="180" width="620" height="640" fill="#e9d8bc"/><circle cx="660" cy="300" r="80" fill="#f3e3c8"/>
  <path d="M200 700 q160 -60 320 -10 q160 50 300 -20 V820 H200Z" fill="#d9c3a0"/>
 </g>`;
  },
  fg() {
    const col = (x, y, n) => range(n, i => `<path d="M${x} ${y + i * 26} H${x + 270 - (i === n - 1 ? 110 : (i * 37) % 40)}" stroke="#cfc3ad" stroke-width="9" stroke-linecap="round"/>`);
    return `<rect x="200" y="180" width="620" height="640" fill="url(#jn-dot)" opacity=".08"/>
 <g filter="url(#pencil)">
  <rect x="200" y="180" width="620" height="640" fill="none" stroke="#3a2e28" stroke-width="5"/>
  <text x="200" y="870" font-family="Playfair Display" font-style="italic" font-weight="700" font-size="30" fill="#5a4436">Léa, au micro, ce soir.</text>
  <g transform="rotate(-10 300 200)"><rect x="200" y="160" width="230" height="70" rx="10" fill="none" stroke="#c9502e" stroke-width="7"/><text x="315" y="208" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="34" fill="#c9502e" letter-spacing="3">À LA UNE</text></g>
  ${col(930, 690, 7)}${col(1240, 690, 7)}${col(1550, 690, 6)}
  <path d="M1220 680 V860 M1530 680 V860" stroke="#d8ccb6" stroke-width="3"/>
 </g>
 <g class="press" fill="#d9774b"><circle cx="1790" cy="270" r="9"/><circle cx="1790" cy="270" r="22" fill="none" stroke="#d9774b" stroke-width="4"/></g>`;
  },
},
/* ---------------- aube : dawn window, Léa left in an arched window, big text right; the sky brightens,
   the sun rises and the alarm clock runs from 5:00 over the whole segment (ep06 "The 5AM Mindset") ---------------- */
aube: {
  label: "L'heure bleue", kind: 'interlude', phones: false, outfit: 'mariniere', brand: 'flat', sub: 'kin', tag: '5 h 00 · Le matin',
  lea: { x: 231, y: 190, s: 1.55, clip: "path('M-13.5 426 V185.8 A193.5 193.5 0 0 1 373.5 185.8 V426 Z')" },
  kin: { x: 1000, y: 360, w: 820 },
  gest: ['up', 'count', 'think', 'beat', 'scratch', 'palm'],
  bg() {
    const g = mk(56);
    const stars = range(26, () => `<circle cx="${g.R(220, 800).toFixed(0)}" cy="${g.R(185, 520).toFixed(0)}" r="${g.R(1.6, 3.6).toFixed(1)}" fill="#fff6e0"/>`);
    const win = 'M210 850 V470 A300 300 0 0 1 810 470 V850 Z';
    return `<defs>
  <linearGradient id="au-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3a66"/><stop offset=".55" stop-color="#6d6596"/><stop offset="1" stop-color="#e9a08a"/></linearGradient>
  <linearGradient id="au-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3e0"/><stop offset=".6" stop-color="#f7d7b0"/><stop offset="1" stop-color="#ffc98a"/></linearGradient>
  <radialGradient id="au-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c4"/><stop offset=".35" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
  <radialGradient id="au-light" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(520 520) scale(1250 900)"><stop offset="0" stop-color="#ffcf9a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf9a" stop-opacity="0"/></radialGradient>
  <clipPath id="au-win"><path d="${win}"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#f3e5d2"/>
 ${range(25, i => `<rect x="${i * 80}" y="0" width="40" height="1080" fill="#eedcc5"/>`)}
 <rect class="dayLight" width="1920" height="1080" fill="url(#au-light)" opacity=".35"/>
 <rect x="0" y="930" width="1920" height="150" fill="#d8b994"/><path d="M0 930 H1920" stroke="#b8936c" stroke-width="8"/>
 <g filter="url(#pencil)">
  <path d="M180 870 V470 A330 330 0 0 1 840 470 V870 Z" fill="#fbf4e8"/>
  <g clip-path="url(#au-win)">
   <rect x="200" y="150" width="620" height="720" fill="url(#au-night)"/>
   <rect class="dayFade" x="200" y="150" width="620" height="720" fill="url(#au-day)" opacity="0"/>
   <g class="starFade">${stars}</g>
   <g class="sunUp"><circle cx="690" cy="760" r="150" fill="url(#au-sun)"/><circle cx="690" cy="760" r="54" fill="#ffe7a8"/></g>
   <g class="cloud2" style="animation-duration:90s;animation-delay:-30s"><path d="M150 330 q30 -40 80 -20 q30 -40 80 0 q50 -6 50 30 H150Z" fill="#fff3e4" opacity=".75"/></g>
   <g class="bird" style="animation-duration:26s;animation-delay:-8s" stroke="#4a3d55" stroke-width="4" fill="none" stroke-linecap="round"><path d="M0 300 q12 -12 24 0 q12 -12 24 0"/><path d="M40 330 q9 -9 18 0 q9 -9 18 0"/></g>
   ${roofs(g, 860, 200, 830, '#5a4a6b', true)}
  </g>
 </g>`;
  },
  fg() {
    const win = 'M210 850 V470 A300 300 0 0 1 810 470 V850 Z';
    const ticks = range(12, i => { const a = i * Math.PI / 6; return `<path d="M${(1660 + Math.sin(a) * 74).toFixed(1)} ${(205 - Math.cos(a) * 74).toFixed(1)} L${(1660 + Math.sin(a) * (i % 3 ? 66 : 58)).toFixed(1)} ${(205 - Math.cos(a) * (i % 3 ? 66 : 58)).toFixed(1)}" stroke="#3a2e28" stroke-width="${i % 3 ? 3 : 6}" stroke-linecap="round"/>`; });
    return `<g filter="url(#pencil)">
  <path d="${win}" fill="none" stroke="#3a2e28" stroke-width="8"/>
  <path d="M180 870 V470 A330 330 0 0 1 840 470 V870" fill="none" stroke="#c9a98a" stroke-width="6"/>
  <!-- curtains -->
  <path d="M120 156 C170 330 150 610 205 900 L120 900 Z" fill="#e7a98f"/><path d="M150 172 C190 350 175 630 205 900" stroke="#cf8b72" stroke-width="5" fill="none"/>
  <path d="M900 156 C850 330 870 610 815 900 L900 900 Z" fill="#e7a98f"/><path d="M870 172 C830 350 845 630 815 900" stroke="#cf8b72" stroke-width="5" fill="none"/>
  <path d="M90 154 H930" stroke="#8a5e42" stroke-width="12" stroke-linecap="round"/><circle cx="90" cy="154" r="14" fill="#8a5e42"/><circle cx="930" cy="154" r="14" fill="#8a5e42"/>
  <!-- sill + cup + plant -->
  <rect x="150" y="850" width="720" height="44" rx="8" fill="#a8744f"/><rect x="170" y="894" width="680" height="16" fill="#8a5e42"/>
  <rect x="196" y="822" width="130" height="28" rx="4" fill="#8fae8b"/><rect x="206" y="796" width="112" height="26" rx="4" fill="#e7b9a2"/><path d="M216 809 H300" stroke="#fffaf0" stroke-width="4"/>
  <path d="M796 850 l10 -58 h56 l10 58z" fill="#c9765a"/>
  <path d="M834 794 C820 750 800 735 796 708 M834 794 C846 744 872 726 886 708 M834 794 C834 752 828 716 836 680" stroke="#6f9a6a" stroke-width="10" fill="none" stroke-linecap="round"/>
  <!-- alarm clock -->
  <path d="M1590 128 a34 34 0 0 1 48 -24 M1730 128 a34 34 0 0 0 -48 -24" stroke="#3a2e28" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M1610 268 l-22 36 M1710 268 l22 36" stroke="#3a2e28" stroke-width="10" stroke-linecap="round"/>
  <circle cx="1660" cy="205" r="92" fill="#d9774b"/><circle cx="1660" cy="205" r="80" fill="#fffaf0"/>
  ${ticks}
 </g>
 <g stroke="#3a2e28" stroke-linecap="round">
  <path class="clkH" d="M1660 205 L1660 160" stroke-width="9" style="transform-origin:1660px 205px;transform:rotate(150deg)"/>
  <path class="clkM" d="M1660 205 L1660 140" stroke-width="6" style="transform-origin:1660px 205px"/>
  <circle cx="1660" cy="205" r="8" fill="#3a2e28" stroke="none"/>
 </g>
 <text x="1546" y="226" text-anchor="end" font-family="Caveat" font-weight="600" font-size="58" fill="#b8552a" transform="rotate(-4 1500 220)">le réveil</text>
 <path d="M1000 300 H1440" stroke="#d9774b" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18"/>
 <text x="1000" y="276" font-family="Nunito" font-weight="800" font-size="24" fill="#8a7a6c" letter-spacing="4">UN MATIN AVEC LÉA</text>`;
  },
},
/* ---------------- miroir : Léa in an oval vanity mirror (left), big text (right); the plant grows all episode ---------------- */
miroir: {
  label: 'Le miroir des pensées', kind: 'interlude', phones: false, outfit: 'rose', brand: 'flat', sub: 'kin', tag: 'Ce que tu penses',
  // oval glass centre (510,520) rx 270 ry 340 on screen → Léa's 360×480 box at (231,190) ×1.55
  lea: { x: 231, y: 196, s: 1.55, clip: "ellipse(172px 222px at 180px 209px)" },
  kin: { x: 1010, y: 360, w: 820 },
  gest: ['up', 'count', 'think', 'beat', 'palm'],
  bg() {
    const g = mk(81);
    const dots = range(16, r => range(14, c => `<circle cx="${1000 + c * 66 + (r % 2) * 33}" cy="${40 + r * 66}" r="3.2" fill="#cfd6bd"/>`));
    return `<defs>
  <linearGradient id="mi-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3d9ee"/><stop offset=".55" stop-color="#efe3e2"/><stop offset="1" stop-color="#f6e7d4"/></linearGradient>
  <radialGradient id="mi-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(510 470) scale(1100 820)"><stop offset="0" stop-color="#fff1d6" stop-opacity=".65"/><stop offset="1" stop-color="#fff1d6" stop-opacity="0"/></radialGradient>
  <clipPath id="mi-oval"><ellipse cx="510" cy="520" rx="270" ry="340"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#e8ebdb"/>
 ${range(13, i => `<rect x="${i * 76}" y="0" width="38" height="1080" fill="#e2e6d2"/>`)}
 <g>${dots}</g>
 <rect class="lampLight" width="1920" height="1080" fill="url(#mi-glow)"/>
 <rect x="0" y="960" width="1920" height="120" fill="#c9b08e"/><path d="M0 960 H1920" stroke="#a88a66" stroke-width="8"/>
 <g filter="url(#pencil)">
  <ellipse cx="510" cy="520" rx="300" ry="370" fill="#8a6238"/>
  <g clip-path="url(#mi-oval)">
   <rect x="230" y="170" width="560" height="700" fill="url(#mi-glass)"/>
   <!-- reflected room: a window with soft light + a lamp -->
   <rect x="560" y="250" width="180" height="250" rx="10" fill="#f8efe0"/><path d="M650 250 V500 M560 372 H740" stroke="#c9b6a0" stroke-width="10"/>
   <path d="M600 250 l-30 260 h40z" fill="#fff8ea" opacity=".6"/>
   <path d="M300 300 h80 l-14 -56 h-52z" fill="#e7b9a2"/><path d="M340 300 V420" stroke="#8a6238" stroke-width="6"/>
   <path d="M240 600 C380 560 640 560 800 610 V870 H240Z" fill="#d7c7dc" opacity=".55"/>
   <path d="M270 210 L360 170 M300 250 L420 190" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity=".45"/>
  </g>
 </g>`;
  },
  fg() {
    const g = mk(82);
    // the plant: one stem with leaves that unfold one by one through the episode (.grow / .leafPop), a flower at the end (.bloom)
    const leaves = [[884, 820, -1], [872, 780, 1], [888, 740, -1], [874, 700, 1], [886, 660, -1], [876, 622, 1], [884, 590, -1]];
    const leaf = ([x, y, s], i) => `<path class="leafPop" style="transform-origin:${x}px ${y}px" d="M${x} ${y} q${s * 34} -26 ${s * 64} -6 q${s * -30} 30 ${s * -64} 6Z" fill="${i % 2 ? '#7fa874' : '#6f9a6a'}"/>`;
    const thoughts = [[812, 330, 9, 0], [836, 300, 13, 2.6], [800, 280, 7, 5.1], [852, 350, 10, 7.4]];
    return `<g filter="url(#pencil)">
  <ellipse cx="510" cy="520" rx="300" ry="370" fill="none" stroke="#5e4128" stroke-width="10"/>
  <ellipse cx="510" cy="520" rx="276" ry="346" fill="none" stroke="#c99a5e" stroke-width="12"/>
  <!-- sticky note on the frame -->
  <g class="floaty" style="transform-origin:300px 250px"><rect x="214" y="196" width="170" height="130" rx="4" fill="#f7e08a" transform="rotate(-8 300 260)"/>
   <text x="300" y="262" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="40" fill="#5a3d2c" transform="rotate(-8 300 260)">pas encore…</text>
   <path d="M246 288 q50 10 104 -6" stroke="#b8552a" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(-8 300 260)"/></g>
  <!-- dresser -->
  <rect x="90" y="868" width="860" height="40" rx="10" fill="#a8744f"/>
  <rect x="120" y="908" width="800" height="172" fill="#9c6b4a"/>
  <path d="M520 908 V1080 M120 990 H920" stroke="#80553a" stroke-width="6"/>
  <circle cx="320" cy="950" r="10" fill="#f3c96b"/><circle cx="720" cy="950" r="10" fill="#f3c96b"/><circle cx="320" cy="1034" r="10" fill="#f3c96b"/><circle cx="720" cy="1034" r="10" fill="#f3c96b"/>
  <!-- books + cup -->
  <rect x="150" y="836" width="160" height="32" rx="4" fill="#8fae8b"/><rect x="162" y="806" width="140" height="30" rx="4" fill="#d9774b"/><path d="M174 821 H286" stroke="#fffaf0" stroke-width="4"/>
  ${TEA(196, 734, '#e7b9a2')}
  <!-- pot -->
  <path d="M836 868 l-12 -70 h120 l-12 70z" fill="#c9765a"/><rect x="818" y="790" width="132" height="18" rx="6" fill="#b8664c"/>
 </g>
 ${STEAM(222, 724)}
 <g class="grow" style="transform-origin:880px 792px">
  <path d="M880 792 C876 720 890 660 880 570" stroke="#5f8a5a" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${leaves.map(leaf).join('')}
  <g class="bloom" style="transform-origin:880px 560px"><circle cx="880" cy="560" r="16" fill="#f3c96b"/>${range(6, i => { const a = i * Math.PI / 3; return `<circle cx="${(880 + Math.cos(a) * 22).toFixed(1)}" cy="${(560 + Math.sin(a) * 22).toFixed(1)}" r="13" fill="#ef9fa0"/>`; })}<circle cx="880" cy="560" r="11" fill="#f3c96b"/></g>
 </g>
 <!-- thought bubbles rising from the mirror -->
 <g fill="#fffaf0" stroke="#b9a7c9" stroke-width="3">${thoughts.map(([x, y, r, d]) => `<circle class="thought" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${d}s"/>`).join('')}</g>
 <!-- paper clouds hanging top-right -->
 ${[[1560, 120, 0], [1700, 170, 1.3], [1830, 100, 2.1]].map(([x, len, d]) => `<g class="sway3" style="transform-origin:${x}px 0px;animation-delay:-${d}s"><path d="M${x} 0 V${len}" stroke="#a88a66" stroke-width="3"/>
  <path d="M${x - 52} ${len + 46} q-6 -36 30 -40 q14 -30 46 -16 q34 -8 36 26 q24 10 6 30Z" fill="#fffaf0" stroke="#b9a7c9" stroke-width="4" filter="url(#pencil)"/></g>`).join('')}
 <path d="M1010 300 H1450" stroke="#9a86b4" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18"/>
 <text x="1010" y="276" font-family="Nunito" font-weight="800" font-size="24" fill="#8a7a6c" letter-spacing="4">CE QUE TU PENSES · CE QUE TU DEVIENS</text>`;
  },
},
/* ---------------- agenda : an open planner on a desk — Léa in a taped photo (left page), big text on the right page;
   the day's to-do list ticks itself off through the episode and "un moment pour moi" gets highlighted at the end ---------------- */
agenda: {
  label: "L'agenda à moi", kind: 'interlude', phones: false, outfit: 'pois', brand: 'light', sub: 'kin', tag: 'Un moment pour toi',
  // photo window x 190..850, y 170..790 on screen → Léa's 360×480 box at (250,196) ×1.5
  lea: { x: 250, y: 196, s: 1.5, clip: "path('M-40 -17.3 H400 V396 H-40 Z')" },
  kin: { x: 1030, y: 250, w: 760 },
  ex: { x: 1030, y: 615, w: 760 },   // explainer boards (tools/explain.mjs) sit under the text on the right page
  gest: ['up', 'count', 'think', 'beat', 'palm', 'shrug'],
  bg() {
    const grain = range(26, i => `<path d="M0 ${20 + i * 42} C480 ${10 + i * 42} 1300 ${36 + i * 42} 1920 ${18 + i * 42}" stroke="#9a6a48" stroke-width="3" fill="none" opacity=".35"/>`);
    const rules = range(15, i => `<path d="M1000 ${226 + i * 52} H1810" stroke="#d6dfe6" stroke-width="3"/>`);
    return `<defs>
  <linearGradient id="ag-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe7d6"/><stop offset="1" stop-color="#f3ead8"/></linearGradient>
  <radialGradient id="ag-lamp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(700 300) scale(1300 900)"><stop offset="0" stop-color="#fff1d6" stop-opacity=".6"/><stop offset="1" stop-color="#fff1d6" stop-opacity="0"/></radialGradient>
  <clipPath id="ag-photo"><rect x="190" y="170" width="660" height="620"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#b9805a"/><g>${grain}</g>
 <g filter="url(#pencil)">
  <!-- planner: cover, two pages, spiral -->
  <rect x="78" y="70" width="1780" height="970" rx="30" fill="#6f8f7a"/>
  <path d="M110 96 H950 V1010 H140 Q110 1010 110 980Z" fill="#fbf6ec"/><path d="M970 96 H1828 V980 Q1828 1010 1798 1010 H970Z" fill="#fdf9f1"/>
  <path d="M950 96 V1010 M970 96 V1010" stroke="#e6dccb" stroke-width="6"/>
 </g>
 <path d="M1000 96 V1010" stroke="#f0b9a8" stroke-width="3"/>
 <g>${rules}</g>
 <!-- the photo: a little room behind Léa -->
 <g clip-path="url(#ag-photo)">
  <rect x="190" y="170" width="660" height="620" fill="url(#ag-wall)"/>
  <rect x="560" y="230" width="210" height="260" rx="10" fill="#fdf3df"/><path d="M665 230 V490 M560 360 H770" stroke="#b9a48a" stroke-width="10"/>
  <rect class="cloud2" style="animation-duration:120s;animation-delay:-50s" x="600" y="290" width="70" height="20" rx="10" fill="#ffffff" opacity=".8"/>
  <path d="M220 330 H420" stroke="#a8744f" stroke-width="10"/><rect x="236" y="276" width="34" height="54" rx="3" fill="#d9774b"/><rect x="274" y="286" width="28" height="44" rx="3" fill="#8fae8b"/><rect x="306" y="270" width="30" height="60" rx="3" fill="#e7b9a2"/>
  <path d="M370 330 q-6 -30 10 -50 q10 22 4 50z" fill="#6f9a6a"/>
  <rect class="lampLight" x="190" y="170" width="660" height="620" fill="url(#ag-lamp)"/>
 </g>`;
  },
  fg() {
    const rings = range(14, i => { const y = 130 + i * 62; return `<rect x="936" y="${y}" width="48" height="18" rx="9" fill="none" stroke="#8a8f96" stroke-width="7"/>`; });
    const todo = ['les courses', 'le dossier', "l'appel", 'un moment pour moi'];
    const items = todo.map((t, i) => { const y = 860 + i * 40, me = i === todo.length - 1;
      return `${me ? `<rect class="hilite" x="214" y="${y - 24}" width="300" height="30" rx="8" fill="#f3c96b" opacity=".75" style="transform-origin:214px ${y}px"/>` : ''}
   <rect x="170" y="${y - 22}" width="26" height="26" rx="5" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/>
   <path class="tickDraw" d="M174 ${y - 9} l8 9 l16 -22" stroke="${me ? '#b8552a' : '#5f8a5a'}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
   <text x="214" y="${y}" font-family="Caveat" font-weight="600" font-size="34" fill="${me ? '#b8552a' : '#5a4a3e'}">${t}${me ? ' ♡' : ''}</text>`; }).join('');
    return `<g filter="url(#pencil)">
  <!-- photo border + washi tape -->
  <rect x="190" y="170" width="660" height="620" fill="none" stroke="#fffaf0" stroke-width="22"/>
  <rect x="176" y="156" width="688" height="648" fill="none" stroke="#3a2e28" stroke-width="4"/>
  <rect x="760" y="140" width="150" height="40" fill="#e7b9a2" opacity=".85" transform="rotate(24 835 160)"/>
  <rect x="130" y="770" width="150" height="40" fill="#a9c4b0" opacity=".85" transform="rotate(24 205 790)"/>
  <!-- bookmark ribbon -->
  <g class="sway3" style="transform-origin:1700px 96px"><path d="M1686 70 V250 l14 -16 l14 16 V70Z" fill="#d9774b"/></g>
  ${rings}
  <!-- the day's list (left page, under the photo) -->
  <text x="170" y="830" font-family="Nunito" font-weight="800" font-size="22" fill="#8a7a6c" letter-spacing="4">AUJOURD'HUI</text>
 </g>
 <g>${items}</g>
 <!-- desk props: pencil + cup -->
 <g filter="url(#pencil)">
  <g class="floaty" style="transform-origin:1700px 1000px"><path d="M1520 1052 L1840 962 l22 18 l-312 96z" fill="#f3c96b"/><path d="M1840 962 l22 18 l26 -16z" fill="#e7b9a2"/><path d="M1520 1052 l-26 18 l30 4z" fill="#3a2e28"/></g>
 </g>
 <path d="M1030 200 H1480" stroke="#b8552a" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18"/>
 <text x="1030" y="176" font-family="Nunito" font-weight="800" font-size="24" fill="#8a7a6c" letter-spacing="4">MON AGENDA · UNE PLACE POUR MOI</text>`;
  },
},
/* ---------------- ardoise : Léa at a table in front of a double door (left), big chalk text on a blackboard (right);
   the door opens little by little through the episode, the garden light comes in, chalk doodles draw themselves on the board.
   ctx.board = { head, icons:[…] } — chalk title + 5 doodles (keys of CHALK) ---------------- */
ardoise: {
  label: "La porte et l'ardoise", kind: 'interlude', phones: false, outfit: 'fleurs', brand: 'light', sub: 'kin', tag: "Il n'est jamais trop tard",
  lea: { x: 178, y: 196, s: 1.6 },
  card: { x: 110, y: 624 },          // vocab card: over the table, under Léa's chin
  kin: { x: 978, y: 226, w: 820, cls: 'chalk' },
  ex: { x: 972, y: 560, w: 830 },   // explainer boards (tools/explain.mjs) are pinned on the lower half of the blackboard
  bg(c) {
    const B = { ...DEF_BOARD, ...(c?.board || {}) }, g = mk(93);
    const leafs = range(34, () => `<circle cx="${g.R(200, 760).toFixed(0)}" cy="${g.R(470, 640).toFixed(0)}" r="${g.R(22, 48).toFixed(0)}" fill="${['#8fb585', '#7fa874', '#a3c295'][Math.floor(g.R(0, 3))]}"/>`);
    const flowers = range(26, () => `<circle cx="${g.R(215, 745).toFixed(0)}" cy="${g.R(650, 830).toFixed(0)}" r="${g.R(5, 9).toFixed(0)}" fill="${['#ef9fa0', '#f3c96b', '#fffaf0', '#d9774b'][Math.floor(g.R(0, 4))]}"/>`);
    const dust = range(16, () => `<path d="M${g.R(960, 1700).toFixed(0)} ${g.R(180, 940).toFixed(0)} q${g.R(60, 160).toFixed(0)} ${g.R(-26, 26).toFixed(0)} ${g.R(180, 320).toFixed(0)} 0" stroke="#fffaf0" stroke-width="${g.R(14, 34).toFixed(0)}" fill="none" stroke-linecap="round" opacity=".025"/>`);
    // one door leaf, hinge at x = hx, opening towards the room (scaleX around the hinge)
    const leaf = (cls, hx, s) => { const x = s > 0 ? hx : hx - 270, k = s > 0 ? hx + 244 : hx - 244;
      return `<g class="${cls}" style="transform-origin:${hx}px 600px"><path d="M${x} 200 H${x + 270} V930 H${x}Z" fill="#4f7f86"/>
   <rect x="${x + 34}" y="240" width="202" height="250" rx="8" fill="#cfe2ea" opacity=".9"/><path d="M${x + 135} 240 V490 M${x + 34} 365 H${x + 236}" stroke="#4f7f86" stroke-width="12"/>
   <rect x="${x + 34}" y="540" width="202" height="150" rx="8" fill="#5f9098"/><rect x="${x + 34}" y="720" width="202" height="170" rx="8" fill="#5f9098"/>
   <circle cx="${k}" cy="590" r="13" fill="#f3c96b"/><path d="M${x} 200 H${x + 270} V930 H${x}Z" fill="none" stroke="#38606a" stroke-width="7"/></g>`; };
    const doodles = B.icons.slice(0, 5).map((n, i) => `<g transform="translate(${1440 + i * 84} 142)" fill="none" stroke="${['#fffaf0', '#f3c96b', '#f2b8a8', '#bfe0d0', '#cfe2ea'][i]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${(CHALK[n] || CHALK.etoile).map(d => `<path class="chalkDraw" data-g="${i}" pathLength="100" d="${d}"/>`).join('')}</g>`).join('');
    return `<defs>
  <linearGradient id="ar-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4dcc0"/><stop offset="1" stop-color="#e9c3a0"/></linearGradient>
  <linearGradient id="ar-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ea"/><stop offset=".6" stop-color="#fbe9c4"/><stop offset="1" stop-color="#fbe3b0"/></linearGradient>
  <linearGradient id="ar-slate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#345247"/><stop offset="1" stop-color="#2a443b"/></linearGradient>
  <radialGradient id="ar-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(480 520) scale(720 760)"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
  <clipPath id="ar-door"><rect x="210" y="200" width="540" height="730"/></clipPath></defs>
 <rect width="1920" height="1080" fill="url(#ar-wall)"/>
 ${range(12, i => `<path d="M${40 + i * 76} 0 V930" stroke="#dcae86" stroke-width="3" opacity=".35"/>`)}
 <rect y="930" width="1920" height="150" fill="#b9805a"/><path d="M0 930 H1920 M0 985 H1920 M0 1040 H1920" stroke="#96613f" stroke-width="5"/>
 <g filter="url(#pencil)">
  <!-- the garden behind the door -->
  <g clip-path="url(#ar-door)"><rect x="210" y="200" width="540" height="730" fill="url(#ar-sky)"/>
   <circle class="sun" cx="650" cy="310" r="46" fill="#ffd978"/>
   <rect class="cloud2" style="animation-duration:140s;animation-delay:-60s" x="330" y="280" width="120" height="30" rx="15" fill="#ffffff" opacity=".85"/>
   ${leafs}<rect x="210" y="620" width="540" height="310" fill="#a9c98f"/>
   <path d="M420 930 C440 800 560 760 500 690 C480 660 500 640 510 620 H540 C540 650 560 670 580 700 C620 770 560 820 600 930Z" fill="#f3e0b8"/>${flowers}</g>
  ${leaf('doorL', 210, 1)}${leaf('doorR', 750, -1)}
  <path d="M182 930 V172 H778 V930" fill="none" stroke="#fffaf0" stroke-width="40"/><path d="M160 930 V150 H800 V930" fill="none" stroke="#c99a6e" stroke-width="5"/>
  <!-- coat hook + satchel left of the door -->
  <path d="M84 420 V446 q0 16 16 12" stroke="#8a5e42" stroke-width="9" fill="none" stroke-linecap="round"/>
  <g class="sway3" style="transform-origin:86px 440px"><path d="M86 446 L56 560 M86 446 L116 560" stroke="#8a5e42" stroke-width="7"/><rect x="36" y="556" width="104" height="84" rx="14" fill="#c9765a"/><path d="M36 590 H140" stroke="#8f4c36" stroke-width="5"/><rect x="78" y="582" width="20" height="22" rx="4" fill="#f3c96b"/></g>
  <!-- blackboard -->
  <rect x="884" y="56" width="996" height="980" rx="18" fill="#a8744f"/><rect x="884" y="56" width="996" height="980" rx="18" fill="none" stroke="#80553a" stroke-width="6"/>
  <rect x="912" y="84" width="940" height="924" rx="6" fill="url(#ar-slate)"/>${dust}
 </g>
 <rect class="doorLight" x="0" y="0" width="900" height="1080" fill="url(#ar-glow)"/>
 <text x="978" y="152" font-family="Caveat" font-weight="600" font-size="46" fill="#f3c96b">${escT(B.head)}</text>
 <path class="chalkDraw" data-g="-1" pathLength="100" d="M978 174 C1080 166 1240 180 1380 170" stroke="#f3c96b" stroke-width="5" fill="none" stroke-linecap="round"/>
 ${doodles}`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <!-- table -->
  <path d="M40 872 H856 L890 1080 H6Z" fill="#c48f63"/><path d="M40 872 H856" stroke="#8a5e42" stroke-width="10" stroke-linecap="round"/><path d="M70 930 H330 M160 1050 H840" stroke="#a8744f" stroke-width="4" opacity=".7"/>
  <!-- first tries: an open notebook, a pencil, a ball of yarn, books -->
  <path d="M350 966 L520 956 L690 966 L712 1050 L520 1040 L328 1050Z" fill="#fffaf0"/><path d="M520 956 V1040" stroke="#d8c8b0" stroke-width="5"/><path d="M372 988 L496 981 M366 1008 L496 1001 M544 981 L668 988 M544 1001 L640 1007" stroke="#8fb3c9" stroke-width="4"/>
  <rect x="86" y="838" width="170" height="34" rx="5" fill="#8fae8b"/><rect x="98" y="806" width="148" height="32" rx="5" fill="#d9774b"/><path d="M112 822 H230" stroke="#fffaf0" stroke-width="4"/>
 </g>
 <g filter="url(#pencil)"><g class="floaty" style="transform-origin:760px 1010px"><path d="M724 1030 L836 966 l12 16 l-112 66z" fill="#f3c96b"/><path d="M724 1030 l-18 22 l30 -4z" fill="#3a2e28"/></g>
  <!-- chalk ledge -->
  <rect x="900" y="1004" width="964" height="22" rx="8" fill="#8a5e42"/><rect x="1640" y="984" width="96" height="24" rx="6" fill="#e7b9a2"/><rect x="1500" y="994" width="56" height="12" rx="6" fill="#fffaf0"/><rect x="1566" y="994" width="44" height="12" rx="6" fill="#f3c96b"/></g>
 <g fill="#ffe9b0">${[[250, 700, 0], [330, 560, 2.4], [690, 640, 4.8], [620, 480, 6.5], [180, 520, 8]].map(([x, y, d]) => `<circle class="mote" cx="${x}" cy="${y}" r="5" style="animation-duration:10s;animation-delay:-${d}s"/>`).join('')}</g>`;
  },
},
/* ---------------- entree : a rainy evening at home (left): Léa at the hallway desk, drawer open, glasses, mic, key rack; the rain
   stops, the moon and the stars come out through the episode, a spare key with a heart appears near the end.
   Right: a pinboard with a garland of five small notes; each harsh word turns over and becomes a kind one.
   ctx.notes = { items: [≤5 { from, to, t }] } — t = second of the segment when the note turns (default: spread out) ---------------- */
entree: {
  label: 'Le double des clés', kind: 'interlude', phones: false, outfit: 'torsade', brand: 'light', sub: 'kin', tag: 'Je suis de ton côté',
  lea: { x: 150, y: 196, s: 1.6 },
  card: { x: 100, y: 640 },          // vocab card: over the desk, under Léa's chin
  kin: { x: 978, y: 246, w: 830, cls: 'map' },
  ex: { x: 972, y: 550, w: 838 },   // explainer boards are pinned on the lower half
  bg(c) {
    const N = (c?.notes?.items || DEF_NOTES).slice(0, 5), g = mk(127);
    const streaks = range(30, i => `<path class="rain" style="animation-duration:${g.R(.7, 1.15).toFixed(2)}s;animation-delay:-${g.R(0, 1).toFixed(2)}s" d="M${g.R(215, 760).toFixed(0)} ${g.R(150, 700).toFixed(0)} l-5 ${g.R(26, 46).toFixed(0)}" stroke="#cfe0f0" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`);
    const stars = range(26, () => `<circle cx="${g.R(215, 750).toFixed(0)}" cy="${g.R(150, 470).toFixed(0)}" r="${g.R(1.8, 4).toFixed(1)}" fill="#fff3cf"/>`);
    const drops = range(14, () => `<path d="M${g.R(225, 745).toFixed(0)} ${g.R(170, 680).toFixed(0)} q-5 9 0 12 q5 -3 0 -12Z" fill="#dfeaf5" opacity=".7"/>`);
    // garland: each note hangs from a peg and turns over around its own vertical axis (.noteA = harsh, .noteB = kind)
    const cols = ['#f6e3c4', '#f2cfc4', '#dfe8ee', '#dcebd9', '#f3d98f'];
    const note = (n, i) => { const x = 1048 + i * 172, y = 106 + [10, 20, 24, 20, 10][i], r = [-3, 2, -1.5, 2.5, -2][i], w = 156, h = 84;
      const face = (cls, t, fill, ink) => `<g class="${cls}" data-n="${i}" data-c="${N.length}"${n.t !== undefined ? ` data-t="${n.t}"` : ''} style="transform-origin:${x}px ${y}px"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="#3a2e28" stroke-width="3"/><text data-layout-allow-overlap x="${x}" y="${y + 55}" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="${t.length > 12 ? 31 : 36}" fill="${ink}">${escT(t)}</text></g>`;
      return `<g transform="rotate(${r} ${x} ${y})">${face('noteA', n.from, '#d8d4cf', '#6a5d55')}${face('noteB', n.to, cols[i], '#a8451f')}<rect x="${x - 6}" y="${y - 12}" width="12" height="28" rx="4" fill="#c99a6e" stroke="#3a2e28" stroke-width="2.5"/></g>`; };
    return `<defs>
  <linearGradient id="en-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f6a90"/><stop offset="1" stop-color="#8d7390"/></linearGradient>
  <linearGradient id="en-rain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5878"/><stop offset="1" stop-color="#8593ab"/></linearGradient>
  <linearGradient id="en-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27335f"/><stop offset=".7" stop-color="#5b6299"/><stop offset="1" stop-color="#c99aa0"/></linearGradient>
  <radialGradient id="en-moon"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
  <radialGradient id="en-lamp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(92 640) scale(620 560)"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <clipPath id="en-win"><rect x="210" y="146" width="550" height="560" rx="6"/></clipPath></defs>
 <rect width="1920" height="1080" fill="url(#en-wall)"/>
 ${range(24, i => `<path d="M${i * 82 + 20} 0 V880" stroke="#ffffff" stroke-width="16" opacity=".035"/>`)}
 <g filter="url(#pencil)">
  <g clip-path="url(#en-win)"><rect x="210" y="146" width="550" height="560" fill="url(#en-rain)"/>
   <g class="dayFade"><rect x="210" y="146" width="550" height="560" fill="url(#en-night)"/>${stars}</g>
   <g class="sunUp"><circle cx="676" cy="560" r="110" fill="url(#en-moon)"/><circle cx="676" cy="560" r="36" fill="#fff3cf"/><circle cx="664" cy="552" r="7" fill="#ead9a8"/><circle cx="686" cy="572" r="5" fill="#ead9a8"/></g>
   <g class="starFade"><rect x="230" y="190" width="240" height="44" rx="22" fill="#6d7a96" opacity=".8"/><rect x="430" y="240" width="300" height="50" rx="25" fill="#65728f" opacity=".8"/></g>
   ${roofs(g, 716, 200, 780, '#3c4468', true)}
   <g class="starFade">${streaks}${drops}</g></g>
  <!-- window frame + curtains + sill -->
  <path d="M485 146 V706 M210 420 H760" stroke="#f3e6d2" stroke-width="16"/><rect x="202" y="138" width="566" height="576" rx="10" fill="none" stroke="#f3e6d2" stroke-width="26"/><rect x="176" y="708" width="618" height="26" rx="8" fill="#e3d0b6"/>
  <path d="M168 116 H808" stroke="#a8744f" stroke-width="12" stroke-linecap="round"/>
  <path d="M184 118 H268 C262 300 250 470 196 700 H172Z" fill="#c9765a"/><path d="M212 122 C212 330 204 520 182 690 M244 122 C240 300 226 460 204 610" stroke="#a85c43" stroke-width="5" fill="none" opacity=".6"/>
  <path d="M790 118 H706 C712 300 724 470 778 700 H802Z" fill="#c9765a"/><path d="M762 122 C762 330 770 520 792 690 M730 122 C734 300 748 460 770 610" stroke="#a85c43" stroke-width="5" fill="none" opacity=".6"/>
  <!-- key rack -->
  <rect x="26" y="226" width="134" height="40" rx="10" fill="#c99a6e" stroke="#80553a" stroke-width="4"/>${[56, 126].map(x => `<path d="M${x} 252 V276 q0 12 11 8" stroke="#f3c96b" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
  <g class="sway3" style="transform-origin:58px 282px"><circle cx="58" cy="304" r="20" fill="none" stroke="#e2a53f" stroke-width="6"/><path d="M52 324 L42 384 M42 366 l-12 -3 M43 380 l-12 -3" stroke="#e2a53f" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M66 324 L78 392 M76 374 l12 -3 M78 388 l12 -3" stroke="#c9c9cf" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="bloom" style="transform-origin:128px 284px"><circle cx="128" cy="302" r="15" fill="none" stroke="#f3c96b" stroke-width="7"/><path d="M128 318 V376 M128 360 h13 M128 374 h13" stroke="#f3c96b" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M112 352 C88 336 92 314 104 316 C110 317 112 322 112 326 C112 322 116 317 122 318 C132 320 132 338 112 352Z" fill="#d9574b" stroke="#3a2e28" stroke-width="2.5"/></g>
  <!-- the spare umbrella -->
  <path d="M822 470 q0 -26 20 -24 q18 2 16 20" stroke="#8a5e42" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M822 470 V872" stroke="#8a5e42" stroke-width="8"/><path d="M804 540 L822 506 L840 540 L832 850 L822 868 L812 850Z" fill="#d9a24b" stroke="#3a2e28" stroke-width="3"/><path d="M822 512 V860" stroke="#b9822f" stroke-width="4"/>
  <!-- pinboard -->
  <rect x="890" y="44" width="988" height="996" rx="20" fill="#d9b48a"/><rect x="890" y="44" width="988" height="996" rx="20" fill="none" stroke="#a87c54" stroke-width="6"/>
  <rect x="922" y="76" width="924" height="932" rx="8" fill="#fbf3e0"/>
  ${[[944, 986], [1824, 986]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#d9774b" stroke="#3a2e28" stroke-width="2.5"/>`).join('')}
  <path d="M922 96 Q1384 156 1846 96" stroke="#8a5e42" stroke-width="5" fill="none"/>
 </g>
 ${N.map(note).join('')}
 <rect class="lampLight" x="0" y="0" width="884" height="1080" fill="url(#en-lamp)"/>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <!-- hallway desk with an open drawer -->
  <path d="M0 872 H880 V918 H0Z" fill="#c48f63"/><path d="M0 872 H880" stroke="#8a5e42" stroke-width="10" stroke-linecap="round"/><path d="M0 918 H862 V1080 H0Z" fill="#a8744f"/><path d="M0 918 H862" stroke="#80553a" stroke-width="7"/>
  <path d="M286 944 H662 V1080 H286Z" fill="#5f3f2b"/><path d="M330 1012 L352 940 L470 952 L462 1012Z" fill="#fffaf0"/><path d="M430 1012 L452 930 L590 950 L574 1012Z" fill="#dfe8ee"/><path d="M468 954 L566 968 M464 974 L558 988 M358 962 L452 971 M354 982 L448 990" stroke="#8fb3c9" stroke-width="4"/><path d="M590 1012 L604 950 L628 956 L616 1012Z" fill="#f3c96b"/>
  <path d="M262 1004 H686 L700 1080 H248Z" fill="#c48f63" stroke="#80553a" stroke-width="6"/><circle cx="474" cy="1046" r="14" fill="#f3c96b" stroke="#80553a" stroke-width="4"/>
  <path d="M30 954 H214 V1060 H30Z M734 954 H838 V1060 H734Z" fill="none" stroke="#80553a" stroke-width="5" opacity=".7"/>
  <!-- lamp -->
  <path d="M92 872 V742" stroke="#3a2e28" stroke-width="9"/><rect x="54" y="858" width="76" height="16" rx="7" fill="#3a2e28"/><path d="M50 636 H134 L160 746 H24Z" fill="#ffe2a0" stroke="#d9a24b" stroke-width="5" stroke-linejoin="round"/>
  <!-- the goat -->
  <g stroke="#3a2e28" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M160 872 V846 M172 872 V848 M206 872 V848 M218 872 V846" stroke-width="7"/><path d="M152 834 C152 814 214 816 224 826 L232 802 L250 806 L262 820 L250 830 L240 830 C236 850 224 854 204 852 H168 C156 852 152 846 152 834Z" fill="#fffaf0"/><path d="M234 802 C230 788 218 784 212 788 M242 803 C242 788 232 780 226 780" fill="none" stroke-width="5"/><path d="M252 830 l-2 13 l-6 -12" fill="#e3d0b6"/><path d="M152 828 l-10 -9" stroke-width="6"/><circle cx="246" cy="813" r="1.6" fill="#3a2e28"/></g>
  <!-- the glasses -->
  <g fill="#cfe2ea" fill-opacity=".8" stroke="#3a2e28" stroke-width="5"><ellipse cx="602" cy="894" rx="25" ry="15"/><ellipse cx="664" cy="894" rx="25" ry="15"/><path d="M627 891 q6 -6 12 0 M577 890 L560 878 M689 890 L706 878" fill="none" stroke-linecap="round"/></g>
 </g>
 ${MIC_DESK(766, 888)}<circle class="onlamp" cx="766" cy="860" r="6" fill="#e8553f"/>`;
  },
},
/* ---------------- sommet : Léa on the terrace of a mountain hut (left), a trail-information board with a hiking map (right);
   a small hiker climbs the winding trail through the whole episode, a flag pops up at every bend, the big one waves at the top.
   ctx.route = { head } — handwritten title of the map ---------------- */
sommet: {
  label: 'Le sentier du sommet', kind: 'interlude', phones: false, outfit: 'tartan', brand: 'light', sub: 'kin', tag: 'Je vais y arriver',
  lea: { x: 34, y: 200, s: 1.6 },
  card: { x: 44, y: 624 },          // vocab card: over the table, under Léa's chin
  kin: { x: 978, y: 232, w: 830, cls: 'map' },   // 'map' = darker unread words (the paper is darker under the grain)
  ex: { x: 972, y: 560, w: 838 },   // explainer boards are pinned on the lower half of the map
  bg(c) {
    const head = c?.route?.head || 'Je vais y arriver…', g = mk(111);
    const TRAIL = 'M868 850 C800 822 612 806 604 752 C598 700 838 702 830 640 C822 590 640 600 642 545 C644 496 796 500 788 450 C780 410 684 410 686 365 C688 326 744 322 741 286 C739 256 718 246 716 226';
    const fir = (x, y, h, col) => `<path d="M${x} ${y - h} l${h * .2} ${h * .36} h-${h * .08} l${h * .16} ${h * .3} h-${h * .1} l${h * .16} ${h * .3} H${x - h * .34} l${h * .16} -${h * .3} h-${h * .1} l${h * .16} -${h * .3} h-${h * .08}Z" fill="${col}"/>`;
    const firs = [[470, 790, 120], [520, 812, 150], [575, 838, 120], [700, 846, 84], [748, 852, 110], [905, 812, 130], [30, 780, 150], [84, 800, 120], [560, 716, 70], [868, 730, 76], [890, 742, 60]].map(([x, y, h], i) => fir(x, y, h, ['#4f7a5c', '#5f8a68', '#456c52'][i % 3])).join('');
    // contour lines of the hiking map
    const contour = (cx, cy, n) => range(n, i => { const rx = 46 + i * 44, ry = 30 + i * 32, k = g.R(-10, 10); return `<path d="M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.2 + k} ${cx + rx * .8} ${cy - ry * 1.3} ${cx + rx} ${cy + k} C${cx + rx * 1.1} ${cy + ry * 1.2} ${cx - rx * .7} ${cy + ry * 1.3 - k} ${cx - rx} ${cy}Z"/>`; });
    const flag = (x, y, big) => `<g class="flagPop" data-x="${x}" data-y="${y}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y} V${y - (big ? 84 : 44)}" stroke="#3a2e28" stroke-width="${big ? 6 : 4.5}" stroke-linecap="round"/>${big
      ? `<path class="flagWave" style="transform-origin:${x}px ${y - 62}px" d="M${x + 2} ${y - 84} C${x + 24} ${y - 96} ${x + 44} ${y - 70} ${x + 70} ${y - 80} L${x + 66} ${y - 42} C${x + 42} ${y - 34} ${x + 24} ${y - 56} ${x + 2} ${y - 44}Z" fill="#d9774b" stroke="#3a2e28" stroke-width="3"/>`
      : `<path d="M${x + 1} ${y - 44} l26 9 l-26 10Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="2.5" stroke-linejoin="round"/>`}</g>`;
    return `<defs>
  <linearGradient id="sm-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9cc4"/><stop offset=".5" stop-color="#efb9a0"/><stop offset="1" stop-color="#fbdcae"/></linearGradient>
  <linearGradient id="sm-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fcbe0"/><stop offset=".7" stop-color="#e3eee2"/><stop offset="1" stop-color="#fbeccb"/></linearGradient>
  <linearGradient id="sm-rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9b4b8"/><stop offset=".45" stop-color="#8b9d98"/><stop offset="1" stop-color="#6d8a78"/></linearGradient>
  <radialGradient id="sm-sun"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
  <clipPath id="sm-map"><rect x="936" y="96" width="916" height="908" rx="6"/></clipPath></defs>
 <rect width="1920" height="1080" fill="url(#sm-dawn)"/><rect class="dayFade" width="1920" height="1080" fill="url(#sm-day)"/>
 <g class="sunUp"><circle cx="548" cy="560" r="150" fill="url(#sm-sun)"/><circle cx="548" cy="560" r="44" fill="#ffd978"/></g>
 <rect class="cloud2" style="animation-duration:150s;animation-delay:-70s" x="80" y="196" width="190" height="34" rx="17" fill="#ffffff" opacity=".75"/>
 <rect class="cloud2" style="animation-duration:190s;animation-delay:-120s" x="330" y="330" width="150" height="28" rx="14" fill="#ffffff" opacity=".6"/>
 <g class="bird" style="animation-duration:46s;animation-delay:-8s"><path d="M0 250 q14 -16 26 0 q12 -16 26 0" stroke="#5a5a68" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M64 276 q10 -12 19 0 q9 -12 19 0" stroke="#5a5a68" stroke-width="4" fill="none" stroke-linecap="round"/></g>
 <g filter="url(#pencil)">
  <path d="M0 640 L120 470 L210 560 L330 400 L470 590 L560 520 L760 760 H0Z" fill="#b9c3d6" opacity=".9"/><path d="M330 400 L292 452 L322 446 L344 466 L368 452Z M120 470 L96 504 L122 498 L146 506Z" fill="#fffaf0" opacity=".85"/>
  <!-- the mountain -->
  <path d="M716 214 L664 306 L640 330 L560 508 L526 548 L380 860 H1080 L936 590 L900 548 L806 366 L778 330Z" fill="url(#sm-rock)"/>
  <path d="M716 214 L664 306 L650 322 L684 334 L702 312 L722 344 L744 318 L772 330 L778 330Z" fill="#fffaf0"/>
  <path d="M806 366 L770 440 L818 520 L790 600 M640 330 L624 420 L650 470 M560 508 L584 600 L552 680" stroke="#64786f" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
  <path d="M0 790 C180 720 360 760 520 790 C680 820 820 800 960 790 C1300 760 1600 800 1920 780 V1080 H0Z" fill="#8fb585"/><path d="M0 850 C220 800 460 850 700 846 C800 846 880 846 960 846 C1300 850 1600 830 1920 850 V1080 H0Z" fill="#7fa874"/>
 </g>
 <path d="${TRAIL}" stroke="#f3e0b8" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 <path class="trailDone" pathLength="100" d="${TRAIL}" stroke="#d9774b" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 <g filter="url(#pencil)">${firs}</g>
 ${[[604, 752], [830, 640], [642, 545], [788, 450]].map(([x, y]) => flag(x, y)).join('')}${flag(716, 222, true)}
 <g class="hiker"><g class="hikerIn" stroke="#3a2e28" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path class="legA" style="transform-origin:0px -20px" d="M0 -20 L-6 0" stroke="#3f557a" stroke-width="7"/><path class="legB" style="transform-origin:0px -20px" d="M0 -20 L6 0" stroke="#3f557a" stroke-width="7"/>
  <rect x="-17" y="-45" width="12" height="24" rx="5" fill="#f3c96b"/><rect x="-8" y="-46" width="16" height="28" rx="7" fill="#c8553d"/><path d="M4 -38 L17 -28 M17 -36 L20 0" fill="none" stroke-width="3.5"/>
  <circle cx="1" cy="-55" r="9" fill="#f2d3b8"/><path d="M-9 -57 C-8 -70 10 -70 11 -57Z" fill="#4f7f86"/></g></g>
 <!-- information board -->
 <g filter="url(#pencil)">
  <rect x="960" y="1000" width="40" height="80" fill="#80553a"/><rect x="1788" y="1000" width="40" height="80" fill="#80553a"/>
  <rect x="906" y="66" width="976" height="968" rx="14" fill="#a8744f"/><rect x="906" y="66" width="976" height="968" rx="14" fill="none" stroke="#80553a" stroke-width="6"/>
  <path d="M880 74 L900 22 H1888 L1908 74Z" fill="#8a5e42" stroke="#6b4a36" stroke-width="5" stroke-linejoin="round"/><path d="M1090 24 L1080 72 M1300 24 L1296 72 M1510 24 L1512 72 M1710 24 L1718 72" stroke="#6b4a36" stroke-width="4" opacity=".6"/>
  <rect x="936" y="96" width="916" height="908" rx="6" fill="#fbf3e0"/>
  <g clip-path="url(#sm-map)"><g fill="none" stroke="#c9b48a" stroke-width="3" opacity=".3">${contour(1700, 830, 9)}${contour(1010, 420, 6)}</g>
   <path d="M930 900 C1080 860 1120 960 1280 930 C1460 896 1500 1000 1660 1010" stroke="#a9cbd8" stroke-width="14" fill="none" opacity=".45" stroke-linecap="round"/>
   <path d="M1250 96 V1004 M1552 96 V1004" stroke="#e3d4b4" stroke-width="3" opacity=".6"/></g>
  ${[[956, 116], [1832, 116], [956, 984], [1832, 984]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#8a8f96"/>`).join('')}
 </g>
 <text data-layout-allow-overlap x="984" y="164" font-family="Caveat" font-weight="600" font-size="50" fill="#b8552a">${escT(head)}</text>
 <path d="M984 186 C1090 178 1240 194 1400 183" stroke="#d9774b" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="4 14"/>
 <!-- compass -->
 <circle cx="1762" cy="168" r="50" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>${range(8, i => `<path d="M1762 126 V${i % 2 ? 132 : 138}" stroke="#8a7a6c" stroke-width="4" transform="rotate(${i * 45} 1762 168)"/>`)}
 <g class="compass" style="transform-origin:1762px 168px"><path d="M1762 132 L1773 168 H1751Z" fill="#c8553d"/><path d="M1762 204 L1773 168 H1751Z" fill="#8fb3c9"/></g><circle cx="1762" cy="168" r="5" fill="#3a2e28"/>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <!-- terrace: rail behind the table edge, table -->
  <path d="M0 884 H862 L888 1080 H0Z" fill="#c48f63"/><path d="M0 884 H862" stroke="#8a5e42" stroke-width="10" stroke-linecap="round"/><path d="M40 940 H300 M190 1052 H820 M560 930 H850" stroke="#a8744f" stroke-width="4" opacity=".7"/>
  <!-- folded map, thermos, water bottle cap, notebook -->
  <path d="M300 976 L400 958 L500 976 L600 958 L622 1040 L518 1058 L412 1040 L306 1058Z" fill="#fbf3e0" stroke="#d8c8b0" stroke-width="4" stroke-linejoin="round"/><path d="M400 958 L412 1040 M500 976 L518 1058" stroke="#d8c8b0" stroke-width="4"/><path d="M324 1034 C370 990 440 1034 470 1000 C500 980 540 1020 586 982" stroke="#d9774b" stroke-width="5" fill="none" stroke-dasharray="10 9" stroke-linecap="round"/>
  <rect x="716" y="800" width="64" height="124" rx="14" fill="#4f7f86"/><rect x="722" y="776" width="52" height="34" rx="8" fill="#d9774b"/><path d="M716 850 H780" stroke="#fffaf0" stroke-width="7"/>
 </g>
 ${STEAM(650, 846)}<g filter="url(#pencil)">${TEA(622, 862, '#e7b9a2')}</g>`;
  },
},
/* ---------------- cuisine : an evening kitchen — Léa at the big wooden table (left), big text on the door of a retro fridge (right);
   the clock runs from 18:20 to 20:30, the rain stops, the moon rises, the neighbours' windows light up one by one, and the torn paper
   heart held on the fridge is put back together with golden seams through the episode. ctx.fridge = { head } — handwritten title ---------------- */
cuisine: {
  label: 'La cuisine du soir', kind: 'interlude', phones: false, outfit: 'torsade', brand: 'light', sub: 'kin', tag: 'Dix-huit heures vingt',
  lea: { x: 34, y: 200, s: 1.6 },
  card: { x: 44, y: 624 },          // vocab card: over the table, under Léa's chin
  kin: { x: 990, y: 236, w: 830, cls: 'map' },
  ex: { x: 984, y: 560, w: 838 },   // explainer boards are held on the lower half of the fridge door
  bg(c) {
    const head = c?.fridge?.head || 'Dix-huit heures vingt…', g = mk(613);
    const WX = 530, WY = 236, WW = 336, WH = 350;
    // buildings across the street; .winLit windows light up one after the other
    const blocks = [[530, 420, 92, '#3b4468'], [614, 372, 104, '#323a5c'], [712, 440, 74, '#3f4a70'], [780, 392, 96, '#343d60']];
    const wins = blocks.flatMap(([x, y, w]) => { const out = []; for (let yy = y + 22; yy < 560; yy += 38) for (let xx = x + 14; xx < x + w - 18; xx += 27) out.push([xx, yy]); return out; });
    const lit = wins.map(p => [g.r(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const drops = range(26, () => `<path class="rain" style="animation-duration:${g.R(.6, 1).toFixed(2)}s;animation-delay:-${g.R(0, 1).toFixed(2)}s" d="M${g.R(WX, WX + WW).toFixed(0)} ${g.R(WY - 10, WY + WH - 40).toFixed(0)} l-4 24" stroke="#cfdcf0" stroke-width="3" stroke-linecap="round" opacity=".7"/>`);
    const pan = (x, len, r, d, col) => `<g class="sway3" style="transform-origin:${x}px 214px;animation-delay:-${d}s"><path d="M${x} 214 V${214 + len}" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${214 + len + r - 4}" r="${r}" fill="${col}" stroke="#3a2e28" stroke-width="4"/><circle cx="${x}" cy="${214 + len + r - 4}" r="${r - 10}" fill="none" stroke="#fffaf0" stroke-width="3" opacity=".35"/></g>`;
    return `<defs>
  <linearGradient id="cu-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d78a8"/><stop offset=".6" stop-color="#d79a94"/><stop offset="1" stop-color="#f3bf8c"/></linearGradient>
  <linearGradient id="cu-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a4d"/><stop offset="1" stop-color="#4c5684"/></linearGradient>
  <radialGradient id="cu-lamp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(470 250) scale(820 760)"><stop offset="0" stop-color="#ffd99a" stop-opacity=".62"/><stop offset="1" stop-color="#ffd99a" stop-opacity="0"/></radialGradient>
  <radialGradient id="cu-moon"><stop offset="0" stop-color="#fff3cf" stop-opacity=".7"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
  <linearGradient id="cu-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe2c8"/><stop offset=".06" stop-color="#fbf3e2"/><stop offset=".94" stop-color="#f8eeda"/><stop offset="1" stop-color="#e6d6b8"/></linearGradient>
  <clipPath id="cu-win"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath></defs>
 <rect width="1920" height="1080" fill="#476a6d"/>
 <!-- tiles -->
 <rect y="600" width="1920" height="300" fill="#dfe3d2"/>${range(7, r => range(17, k => `<rect x="${k * 60 - (r % 2) * 30 + 3}" y="${603 + r * 40}" width="54" height="34" rx="4" fill="${g.r() > .86 ? '#c9d6c4' : '#eceedd'}"/>`))}
 <rect y="592" width="1920" height="12" fill="#385659"/>
 <rect class="lampLight" width="1920" height="1080" fill="url(#cu-lamp)"/>
 <g filter="url(#pencil)">
  <!-- window on the street -->
  <rect x="${WX - 22}" y="${WY - 22}" width="${WW + 44}" height="${WH + 44}" rx="6" fill="#f3e8d3" stroke="#3a2e28" stroke-width="4"/>
  <g clip-path="url(#cu-win)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="url(#cu-dusk)"/><rect class="nightFade" x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="url(#cu-night)" opacity=".6"/>
   <g class="sunUp"><circle cx="790" cy="636" r="96" fill="url(#cu-moon)"/><circle cx="790" cy="636" r="27" fill="#fff3cf"/><circle cx="782" cy="630" r="5" fill="#ead9a8"/><circle cx="798" cy="642" r="4" fill="#ead9a8"/></g>
   ${blocks.map(([x, y, w, col]) => `<path d="M${x} 600 V${y} l${w / 2} -26 l${w / 2} 26 V600Z" fill="${col}"/>`).join('')}
   ${wins.map(([x, y]) => `<rect x="${x}" y="${y}" width="15" height="20" rx="2" fill="#232c4c"/>`).join('')}
   ${lit.slice(0, 24).map(([x, y], i) => `<rect class="winLit" x="${x}" y="${y}" width="15" height="20" rx="2" fill="#ffd27a" style="animation-delay:${(i * 1.1).toFixed(1)}s"/>`).join('')}
   <g class="starFade">${drops}</g></g>
  <path d="M${WX + WW / 2} ${WY} V${WY + WH} M${WX} ${WY + 150} H${WX + WW}" stroke="#f3e8d3" stroke-width="13"/>
  <rect x="${WX - 40}" y="${WY + WH + 14}" width="${WW + 80}" height="22" rx="6" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/>
  <!-- counter, tap, basil, kettle -->
  <rect x="440" y="742" width="470" height="24" rx="6" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/><rect x="452" y="766" width="450" height="140" fill="#5f8a82"/><path d="M600 770 V900 M752 770 V900" stroke="#3f625c" stroke-width="5"/><circle cx="582" cy="800" r="7" fill="#f3c96b"/><circle cx="734" cy="800" r="7" fill="#f3c96b"/>
  <path d="M690 742 V690 C690 660 734 660 734 690 V700" stroke="#8d989c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M676 738 h28" stroke="#8d989c" stroke-width="12" stroke-linecap="round"/>
  <path d="M806 742 l-7 -46 h62 l-7 46z" fill="#c9765a" stroke="#3a2e28" stroke-width="3"/>${[[814, 684], [832, 668], [850, 684], [822, 654], [844, 656]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#6f9a6a" stroke="#47704a" stroke-width="2.5"/>`).join('')}
  <!-- copper pans on their rail, shelf with the radio -->
  <path d="M0 214 H196" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/>${pan(48, 46, 36, 0, '#c9825c')}${pan(142, 34, 28, 1.6, '#d9a06a')}
  <rect x="-10" y="540" width="214" height="18" rx="4" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/>
  <rect x="26" y="438" width="152" height="100" rx="18" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/><path d="M60 438 C62 410 142 410 144 438" stroke="#3a2e28" stroke-width="6" fill="none"/><circle cx="68" cy="490" r="28" fill="#f3e0b8" stroke="#3a2e28" stroke-width="3"/>${range(4, i => `<path d="M${50 + i * 12} 474 V506" stroke="#8a5e42" stroke-width="3"/>`)}
  <rect x="106" y="458" width="58" height="24" rx="5" fill="#ffe9b0" stroke="#3a2e28" stroke-width="3"/><path class="tune" d="M135 460 V480" stroke="#c8553d" stroke-width="4"/><g class="knob" style="transform-origin:122px 508px"><circle cx="122" cy="508" r="11" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/><path d="M122 508 V499" stroke="#3a2e28" stroke-width="3"/></g><circle cx="152" cy="508" r="8" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/>
 </g>
 <g fill="#ffe3a6" font-family="Nunito" font-weight="800">${[[176, 440, 40, 0], [150, 420, 30, 3.4], [188, 410, 34, 6.8]].map(([x, y, s, d]) => `<text data-layout-allow-overlap class="thought" x="${x}" y="${y}" font-size="${s}" style="animation-delay:-${d}s">♪</text>`).join('')}</g>
 <!-- the cat, on the window sill -->
 <g transform="translate(-352 -65) scale(.7)"><g class="breathe" style="transform-origin:1500px 950px" filter="url(#pencil)">
  <path d="M1400 950 C1400 880 1460 860 1510 866 C1570 872 1600 910 1596 950Z" fill="#e9a35a"/><path d="M1400 950 C1390 930 1396 900 1420 890 L1416 860 L1440 882 L1462 864 L1462 892 C1476 912 1470 940 1450 950Z" fill="#e9a35a"/>
  <path d="M1420 920 q8 5 16 0 M1444 920 q6 4 12 0" stroke="#3a2e28" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M1500 880 q20 30 0 60 M1540 878 q18 30 2 62" stroke="#c97f3a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M1596 950 C1640 948 1650 920 1630 904" stroke="#e9a35a" stroke-width="16" fill="none" stroke-linecap="round"/></g></g>
 <!-- wall clock: 18:20 → 20:30 over the episode -->
 <g filter="url(#pencil)"><circle cx="792" cy="118" r="78" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/><circle cx="792" cy="118" r="64" fill="#fffaf0"/>${range(12, i => `<path d="M792 ${118 - 56} v${i % 3 ? 7 : 13}" stroke="#3a2e28" stroke-width="${i % 3 ? 3 : 5}" stroke-linecap="round" transform="rotate(${i * 30} 792 118)"/>`)}</g>
 <path class="soirH" d="M792 118 V84" stroke="#3a2e28" stroke-width="8" stroke-linecap="round" style="transform-origin:792px 118px"/><path class="soirM" d="M792 118 V68" stroke="#3a2e28" stroke-width="5" stroke-linecap="round" style="transform-origin:792px 118px"/><circle cx="792" cy="118" r="7" fill="#c8553d"/>
 <!-- the fridge -->
 <g filter="url(#pencil)">
  <rect x="924" y="1030" width="60" height="50" fill="#3a2e28"/><rect x="1812" y="1030" width="60" height="50" fill="#3a2e28"/>
  <rect x="906" y="30" width="984" height="1020" rx="64" fill="url(#cu-door)" stroke="#3a2e28" stroke-width="6"/>
  <path d="M910 214 H1886" stroke="#3a2e28" stroke-width="5"/><path d="M912 222 H1884" stroke="#d8c6a4" stroke-width="6"/>
  <rect x="930" y="112" width="22" height="82" rx="11" fill="#b9c2c4" stroke="#3a2e28" stroke-width="4"/><rect x="930" y="250" width="22" height="210" rx="11" fill="#b9c2c4" stroke="#3a2e28" stroke-width="4"/><path d="M937 262 V446 M937 122 V184" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
 </g>
 <text data-layout-allow-overlap x="990" y="140" font-family="Caveat" font-weight="600" font-size="54" fill="#b8552a">${escT(head)}</text>
 <path d="M990 166 C1090 158 1240 174 1390 163" stroke="#d9774b" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="4 14"/>
 <!-- the torn paper heart -->
 <g transform="translate(1545 126) scale(.92)">${heartSVG('cu-h')}</g>
 <!-- the magazine kitchen, held by the magnet from Naples -->
 <g class="floaty" style="transform-origin:1730px 60px"><g transform="rotate(4 1730 126)" stroke="#3a2e28" stroke-width="3" stroke-linejoin="round"><rect x="1636" y="58" width="188" height="140" fill="#fffaf0"/><rect x="1646" y="68" width="168" height="120" fill="#cfe0d6"/>
  <rect x="1692" y="76" width="74" height="44" fill="#a9d3e6"/><path d="M1729 76 V120 M1692 98 H1766" stroke="#fffaf0" stroke-width="4"/><path d="M1646 126 H1814" stroke="#8aa79a"/><path d="M1656 142 H1804 L1810 154 H1650Z" fill="#c9966a"/><path d="M1664 154 V186 M1796 154 V186" stroke-width="6"/><path d="M1682 142 a9 9 0 0 1 18 0Z M1756 142 a9 9 0 0 1 18 0Z" fill="#f3c96b"/><path d="M1690 188 v-20 h20 v20 M1744 188 v-20 h20 v20" fill="none" stroke-width="4"/></g>
  <g transform="translate(1728 56)" stroke="#3a2e28" stroke-width="3" stroke-linejoin="round"><circle r="21" fill="#8fc0dc"/><path d="M-17 11 L-4 -9 L1 -4 L6 -9 L17 11Z" fill="#6d8a78"/><path d="M-2 -10 q-5 -6 1 -9" fill="none" stroke="#fffaf0"/></g></g>`;
  },
  fg() {
    return `<g filter="url(#pencil)">
  <!-- the big wooden table -->
  <path d="M0 884 H866 L896 1080 H0Z" fill="#c9966a"/><path d="M0 884 H866" stroke="#8a5e42" stroke-width="10" stroke-linecap="round"/><path d="M40 944 H280 M150 1054 H560 M640 1040 H850" stroke="#a8744f" stroke-width="4" opacity=".7"/>
  <!-- omelette, half an onion, the little paper bag -->
  <ellipse cx="410" cy="1000" rx="138" ry="40" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><ellipse cx="410" cy="996" rx="104" ry="26" fill="none" stroke="#d8c8b0" stroke-width="3"/>
  <path d="M326 994 C340 950 470 948 496 990 C470 1014 356 1016 326 994Z" fill="#f3c45c" stroke="#3a2e28" stroke-width="3.5"/><path d="M362 976 q14 -9 28 0 M410 968 q14 -8 26 2 M390 994 q16 -9 32 0 M446 988 q10 -7 20 0" stroke="#b8763a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M584 1030 C576 992 648 992 640 1030 C632 1050 592 1050 584 1030Z" fill="#f6eef0" stroke="#3a2e28" stroke-width="3.5"/><path d="M596 1030 C594 1008 630 1008 628 1030 M605 1031 C605 1018 619 1018 619 1031" stroke="#b98aa6" stroke-width="4" fill="none"/>
  <path d="M752 1006 L760 896 l14 9 l14 -9 l14 9 l14 -9 l14 9 l14 -9 L852 1006Z" fill="#d9b48a" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><path d="M778 896 C780 866 834 866 836 896Z" fill="#c9823f" stroke="#3a2e28" stroke-width="3.5"/><path d="M792 878 v14 M808 874 v18 M822 878 v14" stroke="#8a5228" stroke-width="4"/><path d="M786 950 q16 -14 32 0" stroke="#b8552a" stroke-width="4" fill="none"/>
 </g>
 ${STEAM(392, 958)}${STEAM(690, 852)}<g filter="url(#pencil)">${TEA(662, 868, '#8fb3b0')}</g>`;
  },
},
/* ---------------- ticket : a sunny table in Lisbon — Léa at the table (left), a tall window where a little bit of river shines between two
   houses; the right side is one long till receipt. Each small pleasure of the episode is stamped « 0 € » in the header when Léa tells it,
   and what she talks about lands on the table (photo of Gérard the dog, gratin, four jars of gherkins, the baguette). The day goes by from
   morning to evening. ctx.ticket = { head, total, totalT, items, photoT, gratinT, potsT, painT } ---------------- */
ticket: {
  label: 'Le ticket des petits plaisirs', kind: 'interlude', phones: false, outfit: 'chemise', brand: 'light', sub: 'kin', tag: 'Total : 0 €',
  lea: { x: 24, y: 200, s: 1.6 },
  card: { x: 44, y: 624 },          // vocab card: over the table, under Léa's chin
  kin: { x: 990, y: 250, w: 830, cls: 'map' },
  ex: { x: 984, y: 566, w: 838 },   // explainer boards are clipped on the lower half of the receipt
  bg(c) {
    const T = c?.ticket || {}, g = mk(140), head = T.head || 'Le ticket de ma journée', total = T.total || 'une vie riche ♡';
    const IT = (T.items || ['clementine', 'chien', 'manteau', 'notes', 'fleuve', 'baguette'].map(ic => ({ ic }))).slice(0, 6), N = IT.length + 1;
    const at = (t, i) => `data-n="${i}" data-c="${N}"${t !== undefined ? ` data-t="${t}"` : ''}`;
    const WX = 470, WY = 196, WW = 390, WH = 452;
    const win = (x, y, w, h, col = '#5b7398') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}" stroke="#3a2e28" stroke-width="2.5"/><path d="M${x + w / 2} ${y} v${h}" stroke="#fffaf0" stroke-width="2.5"/>`;
    const balc = (x, y, w) => `<path d="M${x} ${y} h${w} M${x} ${y + 18} h${w} ${range(Math.floor(w / 8) + 1, i => `M${x + i * 8} ${y} v18 `)}" stroke="#3a2e28" stroke-width="2.5" fill="none"/>`;
    const eve = [[486, 330], [532, 330], [486, 430], [532, 430], [740, 300], [796, 300], [740, 398], [796, 398], [740, 494]];
    // azulejos: one tile, repeated
    const tile = (x, y, k) => `<g transform="translate(${x} ${y})"><rect width="62" height="62" fill="#f4f1e6"/>${k ? '<path d="M31 6 C42 18 42 20 56 31 C42 42 42 44 31 56 C20 44 20 42 6 31 C20 20 20 18 31 6Z" fill="#4c7fb0"/><circle cx="31" cy="31" r="9" fill="#f3c96b"/>' : '<circle cx="31" cy="31" r="21" fill="none" stroke="#4c7fb0" stroke-width="6"/><path d="M31 18 V44 M18 31 H44" stroke="#7fa6c9" stroke-width="6" stroke-linecap="round"/>'}<path d="M0 0 h12 a12 12 0 0 1 -12 12Z M62 0 v12 a12 12 0 0 1 -12 -12Z M0 62 v-12 a12 12 0 0 1 12 12Z M62 62 h-12 a12 12 0 0 1 12 -12Z" fill="#2f5f94"/><rect width="62" height="62" fill="none" stroke="#d5d2c4" stroke-width="2.5"/></g>`;
    const zig = (y, d) => `M906 ${y} ${range(41, i => `L${906 + (i + .5) * 24} ${y + d} L${906 + (i + 1) * 24} ${y} `)}`;
    return `<defs>
  <linearGradient id="tk-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d58d"/><stop offset="1" stop-color="#eebd74"/></linearGradient>
  <linearGradient id="tk-morn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc6e4"/><stop offset="1" stop-color="#e6f1ec"/></linearGradient>
  <linearGradient id="tk-eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f5c94"/><stop offset=".55" stop-color="#e38f7c"/><stop offset="1" stop-color="#f9cc85"/></linearGradient>
  <linearGradient id="tk-paper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ece2cd"/><stop offset=".05" stop-color="#fffdf5"/><stop offset=".95" stop-color="#fbf5e6"/><stop offset="1" stop-color="#e6dac0"/></linearGradient>
  <clipPath id="tk-win"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath></defs>
 <rect width="1920" height="1080" fill="url(#tk-wall)"/>
 <path class="dayLight" d="M${WX} ${WY + 40} L${WX + WW} ${WY} L560 900 L40 900Z" fill="#fff6d8" opacity=".3"/>
 ${range(4, r => range(16, k => tile(-24 + k * 62, 668 + r * 62, (r + k) % 2)))}
 <rect y="652" width="960" height="18" fill="#2f5f94"/><rect y="646" width="960" height="7" fill="#f4f1e6"/>
 <g filter="url(#pencil)">
  <!-- window: two houses and, between them, the little bit of river -->
  <rect x="${WX - 20}" y="${WY - 20}" width="${WW + 40}" height="${WH + 40}" rx="6" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>
  <g clip-path="url(#tk-win)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="url(#tk-morn)"/><g class="eveFade" opacity="0"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="url(#tk-eve)"/></g>
   <g class="sunDay"><circle cx="648" cy="250" r="44" fill="#ffe9a8" opacity=".5"/><circle cx="648" cy="250" r="27" fill="#f8cf62"/></g>
   <g class="cloud2" style="animation-duration:70s;animation-delay:-28s"><path d="M520 262 q8 -22 32 -16 q16 -20 38 -2 q24 -2 22 18Z" fill="#fffdf6" opacity=".9"/></g>
   <path d="M560 420 C600 404 640 412 690 402 C720 398 740 404 760 404 V440 H560Z" fill="#9db79f"/>
   <rect x="560" y="428" width="220" height="130" fill="#5fa3c7"/><rect class="eveFade" x="560" y="428" width="220" height="130" fill="#e7a77f" opacity="0"/>
   <g class="riverGlint" stroke="#fffaf0" stroke-width="5" stroke-linecap="round">${[[606, 446], [650, 456], [688, 444], [622, 474], [666, 484], [604, 500], [690, 506], [640, 516]].map(([x, y]) => `<path d="M${x} ${y} h22"/>`).join('')}</g>
   <g class="riverBoat"><path d="M560 462 h48 l-9 14 h-30Z" fill="#c8553d" stroke="#3a2e28" stroke-width="2.5"/><path d="M583 460 V420 L611 454Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="2.5"/></g>
   <path d="M460 660 V262 L520 226 L592 262 V660Z" fill="#e79a86" stroke="#3a2e28" stroke-width="3.5"/><path d="M452 268 L520 226 L600 268" stroke="#b8552a" stroke-width="13" fill="none"/>
   <path d="M716 660 V238 H880 V660Z" fill="#f5e3b4" stroke="#3a2e28" stroke-width="3.5"/><path d="M706 238 H880" stroke="#b8552a" stroke-width="14"/>
   ${[[486, 330], [532, 330], [486, 430], [532, 430]].map(([x, y]) => win(x, y, 28, 46) + balc(x - 6, y + 34, 40)).join('')}${[[740, 300], [796, 300], [740, 398], [796, 398], [740, 494], [796, 494]].map(([x, y]) => win(x, y, 32, 50, '#6f949c') + balc(x - 6, y + 38, 44)).join('')}
   ${eve.map(([x, y]) => `<rect class="eveLit" x="${x + 2}" y="${y + 2}" width="${x > 700 ? 28 : 24}" height="42" fill="#ffd27a" opacity="0"/>`).join('')}
   <path d="M592 352 Q654 378 716 346" stroke="#3a2e28" stroke-width="2.5" fill="none"/>${[[612, 360, '#c8553d'], [640, 366, '#fffaf0'], [670, 364, '#4c7fb0']].map(([x, y, col], i) => `<g class="sway3" style="transform-origin:${x + 9}px ${y}px;animation-delay:-${i * .7}s"><path d="M${x} ${y} h20 v28 h-20Z" fill="${col}" stroke="#3a2e28" stroke-width="2.5"/></g>`).join('')}
   <rect x="460" y="556" width="420" height="110" fill="#c9bfae"/><path d="M460 558 H880" stroke="#3a2e28" stroke-width="3.5"/><path d="M460 626 H880" stroke="#8d8474" stroke-width="4"/><path d="M460 634 H880" stroke="#8d8474" stroke-width="4"/>
   <g class="passCar"><path d="M470 604 C474 582 486 580 500 578 L514 558 H560 L576 578 C592 580 598 588 598 604Z" fill="#f3c12e" stroke="#3a2e28" stroke-width="3"/><path d="M510 577 L520 564 H535 V577Z M541 577 V564 H556 L566 577Z" fill="#cfe6f2" stroke="#3a2e28" stroke-width="2.5"/><circle cx="500" cy="606" r="11" fill="#3a2e28"/><circle cx="568" cy="606" r="11" fill="#3a2e28"/><circle cx="500" cy="606" r="4" fill="#fffaf0"/><circle cx="568" cy="606" r="4" fill="#fffaf0"/></g></g>
  <path d="M${WX + WW / 2} ${WY} V${WY + WH}" stroke="#fffaf0" stroke-width="0"/>
  <rect x="${WX - 38}" y="${WY + WH + 14}" width="${WW + 76}" height="22" rx="6" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/>
  <!-- geranium on the sill -->
  <path d="M796 660 l-8 -48 h72 l-8 48z" fill="#c9765a" stroke="#3a2e28" stroke-width="3"/>${[[800, 600, '#6f9a6a'], [848, 600, '#6f9a6a'], [824, 594, '#7fa673'], [806, 574, '#d9534a'], [838, 566, '#d9534a'], [822, 552, '#e8848a'], [856, 582, '#e8848a']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="15" fill="${f}" stroke="#3a2e28" stroke-width="2.5"/>`).join('')}
  <!-- shelf: four jars of gherkins; the photo of Gérard hangs above -->
  <rect x="-10" y="520" width="196" height="18" rx="4" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/>
  ${range(4, i => { const x = 8 + i * 43; return `<g class="popAt" ${at(T.potsT !== undefined ? +(T.potsT + i * .45).toFixed(2) : undefined, 4)} style="transform-origin:${x + 19}px 520px"><rect x="${x}" y="462" width="38" height="57" rx="6" fill="#dcebd9" stroke="#3a2e28" stroke-width="3"/><path d="M${x + 11} 474 C${x + 5} 488 ${x + 7} 504 ${x + 13} 511 C${x + 18} 500 ${x + 17} 484 ${x + 11} 474Z M${x + 26} 472 C${x + 20} 486 ${x + 22} 504 ${x + 27} 511 C${x + 33} 500 ${x + 32} 484 ${x + 26} 472Z" fill="#7f9f4f" stroke="#4d6a35" stroke-width="2"/><rect x="${x - 3}" y="450" width="44" height="14" rx="4" fill="#d9774b" stroke="#3a2e28" stroke-width="3"/></g>`; })}
  <g class="popAt" ${at(T.photoT, 1)} style="transform-origin:104px 200px"><g transform="rotate(-3 104 300)"><path d="M104 196 L60 232 M104 196 L148 232" stroke="#3a2e28" stroke-width="3"/><circle cx="104" cy="196" r="6" fill="#3a2e28"/><rect x="8" y="230" width="192" height="158" rx="4" fill="#8a5e42" stroke="#3a2e28" stroke-width="4"/><rect x="22" y="244" width="164" height="130" fill="#cfe0d6"/><rect x="22" y="328" width="164" height="46" fill="#a9b98c"/>
   <path d="M34 340 C36 318 48 316 62 314 L76 292 H132 L148 314 C164 316 170 324 170 340Z" fill="#f3c12e" stroke="#3a2e28" stroke-width="3"/><path d="M72 313 L82 298 H100 V313Z M106 313 V298 H126 L138 313Z" fill="#eaf5f8" stroke="#3a2e28" stroke-width="2.5"/><circle cx="64" cy="342" r="11" fill="#3a2e28"/><circle cx="142" cy="342" r="11" fill="#3a2e28"/>
   <path d="M78 372 V346 q10 -10 20 0 V372Z" fill="#c8553d" stroke="#3a2e28" stroke-width="2.5"/><circle cx="88" cy="332" r="11" fill="#f2d3b8" stroke="#3a2e28" stroke-width="2.5"/><path d="M77 330 C78 318 98 318 99 330" fill="#6b4a34"/><path d="M106 372 V354 q9 -9 18 0 V372Z" fill="#4c7fb0" stroke="#3a2e28" stroke-width="2.5"/><circle cx="115" cy="342" r="10" fill="#f2d3b8" stroke="#3a2e28" stroke-width="2.5"/><path d="M105 340 C106 329 124 329 125 340" fill="#3a2e28"/>
   <path d="M154 372 C152 350 160 344 166 344 C174 344 182 352 180 372Z" fill="#d9a06a" stroke="#3a2e28" stroke-width="2.5"/><g transform="translate(166 336) scale(.4)" stroke="#3a2e28" stroke-width="4">${KICON.chien}</g></g></g>
  <!-- the receipt -->
  <path d="${zig(34, -16)} L1890 1046 ${range(41, i => `L${1890 - (i + .5) * 24} 1062 L${1890 - (i + 1) * 24} 1046 `)} Z" fill="url(#tk-paper)" stroke="#3a2e28" stroke-width="4.5" stroke-linejoin="round"/>
 </g>
 <text data-layout-allow-overlap x="990" y="84" font-family="Caveat" font-weight="600" font-size="50" fill="#b8552a">${escT(head)}</text>
 <path d="M960 226 H1836" stroke="#3a2e28" stroke-width="4" stroke-dasharray="15 11"/>
 ${IT.map((it, i) => { const x = 1026 + i * 112; return `<circle cx="${x}" cy="138" r="37" fill="none" stroke="#d8c8aa" stroke-width="3" stroke-dasharray="8 8"/><g class="popAt" ${at(it.t, i)} style="transform-origin:${x}px 138px"><circle cx="${x}" cy="138" r="40" fill="#f6e3c4"/><g transform="translate(${x} 138) scale(.8)" stroke="#3a2e28" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${KICON[it.ic]}</g><text data-layout-allow-overlap x="${x}" y="210" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="27" fill="#6f5f52">0 €</text></g>`; }).join('')}
 <text data-layout-allow-overlap x="1756" y="104" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="24" letter-spacing="3" fill="#6f5f52">TOTAL</text>
 <g class="popAt" ${at(T.totalT, N - 1)} style="transform-origin:1756px 160px"><g transform="rotate(-5 1756 160)"><rect x="1656" y="124" width="200" height="66" rx="14" fill="none" stroke="#b8552a" stroke-width="5"/><text data-layout-allow-overlap x="1756" y="167" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="32" fill="#b8552a">${escT(total)}</text></g></g>
 <!-- barcode at the bottom -->
 <g opacity=".5">${range(58, i => `<rect x="${(1190 + i * 7.2).toFixed(1)}" y="1006" width="${[2, 5, 3, 4][Math.floor(g.r() * 4)]}" height="30" fill="#3a2e28"/>`)}</g>`;
  },
  fg(c) {
    const T = c?.ticket || {}, at = (t, i) => `data-n="${i}" data-c="7"${t !== undefined ? ` data-t="${t}"` : ''}`;
    return `<g filter="url(#pencil)">
  <path d="M0 884 H912 V1080 H0Z" fill="#fbf3e2"/><path d="M0 884 H912 V910 H0Z" fill="#4c7fb0" opacity=".85"/><path d="M0 884 H904" stroke="#3a2e28" stroke-width="5" stroke-linecap="round"/><path d="M0 1050 H904" stroke="#4c7fb0" stroke-width="6" opacity=".5"/>
  <!-- the clementine she has just peeled -->
  <ellipse cx="168" cy="1016" rx="136" ry="36" fill="#dfe8ee" stroke="#3a2e28" stroke-width="4"/><ellipse cx="168" cy="1012" rx="102" ry="24" fill="none" stroke="#9db7c9" stroke-width="3"/>
  <circle cx="146" cy="974" r="42" fill="#f5a54c" stroke="#3a2e28" stroke-width="4"/><path d="M146 933 C134 950 134 1000 146 1015 M146 933 C160 950 160 1000 146 1015 M112 952 C126 964 126 988 114 1000 M180 952 C166 964 166 988 178 1000" stroke="#fbd9a6" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M196 1012 C186 978 236 968 246 992 C254 1012 226 1022 222 1006 C220 996 232 992 236 1000" fill="none" stroke="#e8842e" stroke-width="13" stroke-linecap="round"/>
  <!-- gratin from last week's Léa -->
  <g class="popAt" ${at(T.gratinT, 3)} style="transform-origin:420px 1040px"><g transform="translate(420 1002) scale(2.1)" stroke="#3a2e28" stroke-width="2">${KICON.gratin}</g></g>
  <!-- the baguette, its crusty end broken off -->
  <g class="popAt" ${at(T.painT, 5)} style="transform-origin:690px 1040px"><g transform="rotate(-7 690 1010)"><path d="M560 1034 C536 1018 552 984 584 984 H794 C812 988 806 1000 814 1008 C804 1016 812 1026 798 1034Z" fill="#dc9a4a" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><path d="M596 1026 l22 -34 M644 1026 l22 -34 M692 1026 l22 -34 M740 1026 l22 -34" stroke="#f6d59a" stroke-width="9" stroke-linecap="round"/><path d="M834 1032 C826 1018 836 1004 828 988 C858 984 872 1000 866 1018 C860 1032 848 1036 834 1032Z" fill="#dc9a4a" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/></g></g>
 </g>
 ${STEAM(674, 858)}<g filter="url(#pencil)">${TEA(648, 874, '#d9774b')}</g>`;
  },
},
};

// Headphones drawn on Léa's head (her 360×480 viewBox), inserted before the face-fx layer.
export const PHONES = `<g class="phones"><path d="M140 136 C128 66 196 30 238 58 C256 70 264 92 262 116" stroke="#2a2220" stroke-width="11" fill="none" stroke-linecap="round"/>
 <rect x="122" y="126" width="38" height="58" rx="16" fill="#2a2220"/><rect x="128" y="133" width="26" height="44" rx="11" fill="#d9774b"/></g>`;

// Demo-only CSS motion (the video build will re-create these with seek-safe GSAP).
export const SCENE_CSS = `
.popAt{animation:popat 30s ease-out infinite} @keyframes popat{0%,18%{transform:scale(0)}24%,to{transform:scale(1)}}
.eveFade{animation:evef 30s linear infinite} @keyframes evef{0%,45%{opacity:0}90%,to{opacity:.9}}
.eveLit{animation:evel 30s steps(1) infinite} @keyframes evel{0%,78%{opacity:0}80%,to{opacity:1}}
.sunDay{animation:sund 30s linear infinite} @keyframes sund{from{transform:translateY(0)}to{transform:translateY(190px)}}
.riverBoat{animation:rboat 24s linear infinite} @keyframes rboat{from{transform:translateX(-40px)}to{transform:translateX(220px)}}
.riverGlint path{animation:rgl 1.3s ease-in-out infinite alternate} .riverGlint path:nth-child(2n){animation-delay:-.7s} .riverGlint path:nth-child(3n){animation-delay:-1.1s} @keyframes rgl{from{opacity:1}to{opacity:.12}}
.passCar{animation:pcar 16s linear infinite} @keyframes pcar{0%,30%{transform:translateX(-170px)}62%,to{transform:translateX(430px)}}
.nightFade{animation:nightf 30s linear infinite} @keyframes nightf{from{opacity:.15}60%,to{opacity:1}}
.winLit{animation:winl 30s steps(1) infinite both} @keyframes winl{0%{opacity:0}4%,to{opacity:1}}
.soirM{animation:soirm 30s linear infinite} @keyframes soirm{from{transform:rotate(120deg)}to{transform:rotate(900deg)}}
.soirH{animation:soirh 30s linear infinite} @keyframes soirh{from{transform:rotate(190deg)}to{transform:rotate(255deg)}}
.shard{animation:shard 30s ease-in-out infinite} @keyframes shard{0%,30%{transform:translate(var(--dx),var(--dy)) rotate(var(--r))}60%,to{transform:none}}
.seamDraw{stroke-dasharray:100;animation:seam 30s ease-out infinite} @keyframes seam{0%,62%{stroke-dashoffset:100}75%,to{stroke-dashoffset:0}}
.trailDone{stroke-dasharray:100;animation:trail 40s linear infinite} @keyframes trail{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.hiker{offset-path:path('M868 850 C800 822 612 806 604 752 C598 700 838 702 830 640 C822 590 640 600 642 545 C644 496 796 500 788 450 C780 410 684 410 686 365 C688 326 744 322 741 286 C739 256 718 246 716 226');offset-rotate:0deg;animation:hike 40s linear infinite} @keyframes hike{from{offset-distance:0%}to{offset-distance:100%}}
.legA,.legB{animation:leg .5s ease-in-out infinite alternate} .legB{animation-direction:alternate-reverse} @keyframes leg{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
.flagWave{animation:fwave 1.1s ease-in-out infinite alternate} @keyframes fwave{from{transform:skewY(-4deg) scaleX(1)}to{transform:skewY(5deg) scaleX(.92)}}
.compass{animation:cmp 3s ease-in-out infinite alternate} @keyframes cmp{from{transform:rotate(-16deg)}to{transform:rotate(22deg)}}
.rain{animation:rain linear infinite} @keyframes rain{from{transform:translate(0,-40px);opacity:0}20%{opacity:1}to{transform:translate(-10px,60px);opacity:0}}
.onlamp{animation:onair 3s ease-in-out infinite} .onglow{animation:onglow 3s ease-in-out infinite} @keyframes onair{50%{fill:#e8664f}} @keyframes onglow{50%{opacity:.6}}
.lampLight{animation:lamp 6s ease-in-out infinite} @keyframes lamp{50%{opacity:.85}}
.needle{transform-origin:50% 100%;transform-box:fill-box;animation:needle 1.1s ease-in-out infinite}
@keyframes needle{0%,100%{transform:rotate(-34deg)}20%{transform:rotate(12deg)}35%{transform:rotate(-8deg)}55%{transform:rotate(26deg)}75%{transform:rotate(-14deg)}}
.flick{animation:flick 5s steps(1) infinite} @keyframes flick{60%{opacity:.15}}
.steam2 path{animation:steam 3s ease-in-out infinite} .steam2 path+path{animation-delay:-1.4s} @keyframes steam{0%{transform:translateY(10px);opacity:0}40%{opacity:.8}100%{transform:translateY(-30px);opacity:0}}
.vinyl{animation:spin 2.4s linear infinite;transform-box:fill-box;transform-origin:center} .disc{animation:spin 9s linear infinite} @keyframes spin{to{transform:rotate(360deg)}}
.sway2{animation:sw 5s ease-in-out infinite} @keyframes sw{50%{transform:rotate(2deg)}}
.sway3{animation:sw3 4s ease-in-out infinite} @keyframes sw3{50%{transform:rotate(-3deg)}}
.mote{animation:mote linear infinite} @keyframes mote{0%{transform:translate(0,0);opacity:0}30%{opacity:.9}100%{transform:translate(60px,-120px);opacity:0}}
.breathe{animation:catb 3.4s ease-in-out infinite} @keyframes catb{50%{transform:scale(1.03,1.05)}}
.zz text{animation:zz 3.4s ease-in-out infinite} .zz text+text{animation-delay:-1.7s} @keyframes zz{0%{opacity:0;transform:translateY(10px)}50%{opacity:1}100%{opacity:0;transform:translateY(-24px)}}
.bar{transform-origin:50% 50%;transform-box:fill-box;animation:bar ease-in-out infinite alternate} @keyframes bar{from{transform:scaleY(.12)}to{transform:scaleY(1)}}
.prog{stroke-dasharray:1400;animation:prog 14s linear infinite} @keyframes prog{from{stroke-dashoffset:1400}to{stroke-dashoffset:900}}
.bird{animation:bird linear infinite} @keyframes bird{from{transform:translateX(-100px)}to{transform:translateX(2050px)}}
.cloud2{animation:cloud linear infinite} @keyframes cloud{from{transform:translateX(-700px)}to{transform:translateX(1300px)}}
.sun{animation:sun 6s ease-in-out infinite} @keyframes sun{50%{opacity:.8}}
.scroll{animation:scrollx linear infinite} .s1{--w:-1200px;animation-duration:40s} .s2{--w:-1000px;animation-duration:16s} .s3{--w:-900px;animation-duration:6s} .s4{--w:-800px;animation-duration:2.2s}
@keyframes scrollx{from{transform:translateX(880px)}to{transform:translateX(calc(880px + var(--w)))}}
.snow{animation:snow linear infinite} @keyframes snow{from{transform:translate(0,-60px)}to{transform:translate(20px,440px)}}
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flame .9s ease-in-out infinite alternate} .f2{animation-duration:.7s} .f3{animation-duration:.5s}
@keyframes flame{from{transform:scale(1,1) skewX(0)}to{transform:scale(.92,1.12) skewX(4deg)}}
.fireGlow{animation:fglow 1.6s ease-in-out infinite alternate} @keyframes fglow{to{opacity:.7}}
.grille{animation:grille .5s ease-in-out infinite alternate} @keyframes grille{to{transform:scale(1.015)}}
.knob{animation:knob 4s ease-in-out infinite} @keyframes knob{50%{transform:rotate(25deg)}}
.tune{animation:tune 6s ease-in-out infinite alternate} @keyframes tune{from{transform:translateX(-12px)}to{transform:translateX(12px)}}
.twinkle path{transform-box:fill-box;transform-origin:center;animation:tw 2.1s ease-in-out infinite} @keyframes tw{50%{transform:scale(.55) rotate(30deg);opacity:.5}}
.squig{stroke-dasharray:30 14;animation:squig 1.4s linear infinite} @keyframes squig{to{stroke-dashoffset:-88}}
.floaty{animation:floaty 6s ease-in-out infinite} @keyframes floaty{50%{transform:translateY(-6px) rotate(-.3deg)}}
.stampmark{animation:stamp 5s ease-in-out infinite} @keyframes stamp{50%{transform:rotate(-4deg)}}

.sunUp{animation:sunup 30s ease-out infinite} @keyframes sunup{from{transform:translateY(120px)}to{transform:translateY(-330px)}}
.dayFade{animation:dayf 30s linear infinite} @keyframes dayf{from{opacity:0}to{opacity:1}}
.starFade{animation:starf 30s linear infinite} @keyframes starf{from{opacity:1}60%,to{opacity:0}}
.dayLight{animation:dayl 30s linear infinite} @keyframes dayl{from{opacity:.35}to{opacity:1}}
.clkM{animation:clkm 30s linear infinite} @keyframes clkm{to{transform:rotate(132deg)}}
.clkH{animation:clkh 30s linear infinite} @keyframes clkh{to{transform:rotate(161deg)}}
.thought{animation:thought 10s ease-out infinite} @keyframes thought{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(70px,-240px);opacity:0}}
.grow{animation:grow 30s ease-out infinite} @keyframes grow{from{transform:scale(.3)}to{transform:scale(1)}}
.leafPop{animation:leafp 30s ease-out infinite} @keyframes leafp{from{transform:scale(0)}25%,to{transform:scale(1)}}
.bloom{animation:bloom 30s ease-out infinite} @keyframes bloom{0%,80%{transform:scale(0)}90%,to{transform:scale(1)}}
.tickDraw{stroke-dasharray:60;animation:tickd 30s ease-out infinite} @keyframes tickd{0%,20%{stroke-dashoffset:60}28%,to{stroke-dashoffset:0}}
.hilite{animation:hil 30s ease-out infinite} @keyframes hil{0%,85%{transform:scaleX(0)}92%,to{transform:scaleX(1)}}
.doorL,.doorR{animation:door 30s ease-in-out infinite} @keyframes door{from{transform:scaleX(.8)}85%,to{transform:scaleX(.16)}}
.doorLight{animation:dlight 30s linear infinite} @keyframes dlight{from{opacity:.15}85%,to{opacity:1}}
.chalkDraw{stroke-dasharray:100;animation:chalk 30s ease-out infinite} @keyframes chalk{0%,10%{stroke-dashoffset:100}40%,to{stroke-dashoffset:0}}
.noteA{animation:nota 30s ease-in-out infinite} .noteB{animation:notb 30s ease-in-out infinite} @keyframes nota{0%,30%{transform:scaleX(1)}33%,to{transform:scaleX(0)}} @keyframes notb{0%,33%{transform:scaleX(0)}36%,to{transform:scaleX(1)}}
.bulb{animation:bulb 2.4s ease-in-out infinite} @keyframes bulb{50%{fill:#f7c46b}}
.rame{animation:rame 7s ease-in-out infinite} @keyframes rame{0%,15%{transform:translateX(0)}60%,100%{transform:translateX(var(--dx,410px))}}
.press circle+circle{transform-box:fill-box;transform-origin:center;animation:press 1.6s ease-out infinite} @keyframes press{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}
`;
