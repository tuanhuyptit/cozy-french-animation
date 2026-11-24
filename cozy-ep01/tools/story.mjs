// Story cutaways ("séquences animées") for The Cozy French.
// The video cuts from the table to a full-screen page where what they are saying is shown as motion graphics
// in the channel's pencil + paper look: moving text, a mini map of France, icons, a list, a calendar, a battery…
// and, only when it helps, little standing Léa / Mathieu (or a paper puppet from the Books kit) acting it out.
// Then it cuts straight back to the table (no transition effect — the owner asked for plain cuts). Subtitles, vocab cards and the logo stay on top.
//
// episode.json → "stories": [ {
//   "c": [12, 18],                 chunk range shown (inclusive): cut in just before chunk 12, cut back after chunk 18
//   "place": "papier",             background: papier · chambre · bureau · cuisine · rue · carte · or any Books place "books:salon" (books/scenes.mjs)
//   "tag": "Souvenir|Mathieu, étudiant",  optional label top-left ("bold part|rest")
//   "cast": [ { "id": "m", "who": "mat", "x": 860, "outfit": "#8fae8b", "flip": false, "s": 1.12 } ],   optional; who = lea | mat | person (+ "o": PERSON options)
//   "beats": [ { "c": 13, "w": "guitare", "do": "hold", "on": "m", "prop": "guitar" }, … ]
// } ]
// Beat time = start of word "w" (text inside the chunk, or its index) in chunk "c" (default: the story's first chunk).
// "d" = seconds it lasts (when it matters), "until": {c, w} = fade out then (otherwise it stays to the end of the story), "id" = name for "hide".
// Beats — see BEATS below for the parameters of each.
import { SCENES as BOOK_SCENES } from '../../books/scenes.mjs';
import { PERSON, ICON as BICON } from '../../books/kit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import rough from './rough.esm.js';

// shared drawing data at the repo root (see data/excalidraw/CREDITS.md): Excalidraw library drawings (MIT)
const DATA = new URL('../../data/', import.meta.url);
const lazyJSON = f => { let v; return () => v ??= JSON.parse(fs.readFileSync(new URL(f, DATA), 'utf8')); };
const EXI = lazyJSON('excalidraw/items.json'), EXN = lazyJSON('excalidraw/names.json');
const RG = rough.generator();
// real photos: "src" = a file in <episode>/assets/photos/ or in the shared library data/photos/ (copied into the episode on build).
// Licences + credits: data/photos/CREDITS.md (CC BY lines go into the YouTube description).
const PHOTO_LIB = new URL('photos/', DATA);
const photoDims = {};
function photoFile(root, src, where) {
  if (!root) throw new Error(`${where}: photo beats need ctx.root (episode folder)`);
  const dst = path.join(root, 'assets/photos', src), lib = new URL(src, PHOTO_LIB).pathname;
  if (!fs.existsSync(dst)) { if (!fs.existsSync(lib)) throw new Error(`${where}: photo "${src}" not in assets/photos/ nor data/photos/`); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(lib, dst); }
  const [iw, ih] = photoDims[dst] ??= execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dst]).toString().trim().split(',').map(Number);
  return { rel: `assets/photos/${src}`, iw, ih };
}
const CAVEAT = new URL('../../brand/fonts/Caveat-700-latin.woff2', import.meta.url);   // handwriting font (OFL), embedded only when a story writes by hand

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const R2 = n => (+n).toFixed(2);
const P = 'url(#pencil)';

/* ---------------- icons: demo ILLUS name · "b:<books icon>" · "x:<excalidraw drawing>" · any character (♪ ★ ✓ …) ----------------
   Every drawing is DRAWN ON when it appears (drawCode): ILLUS / Books icons get an ink outline traced first, then the colours fade in;
   Excalidraw drawings are already pencil strokes, so their own strokes are traced. */
const SHAPE = /<(path|circle|ellipse|rect|polygon|polyline|line)\b/g;
const outlineOf = c => c.replace(/<text[\s\S]*?<\/text>/g, '').replace(/\s(fill|stroke|stroke-width|class|opacity|fill-opacity|stroke-dasharray|stroke-dashoffset|filter)="[^"]*"/g, '')
  .replace(SHAPE, '<$1 pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"');
const dashify = c => c.replace(/<path\b([^>]*?)\sfill="(?!none)([^"]*)"/g, '<path$1 fill="$2" class="st-xf" fill-opacity="0"')
  .replace(/<path\b/g, '<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"').replace(/<text\b/g, '<text class="st-xt" opacity="0"');
export const exItem = n => { const id = EXN()[n] || n, it = EXI()[id]; if (!it) throw new Error(`unknown drawing "x:${n}" (have: ${Object.keys(EXN()).join(', ')})`); return it; };
function iconSVG(ILLUS, n, w = 150) {
  if (!n) return '';
  const traced = (vb, ww, hh, c) => `<svg viewBox="${vb}" width="${ww}" height="${hh}"><g filter="${P}"><g class="st-fl" opacity="0">${c}</g><g class="st-ol" fill="none" stroke="#3a2e28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${outlineOf(c)}</g></g></svg>`;
  if (ILLUS[n]) return traced('0 0 300 200', w, w * 2 / 3, ILLUS[n].svg);
  if (n.startsWith('b:') && BICON[n.slice(2)]) return traced('-40 -40 80 80', w * .6, w * .6, BICON[n.slice(2)]);
  if (n.startsWith('k:')) { if (!KICON[n.slice(2)]) throw new Error(`unknown kit icon "${n}" (have: ${Object.keys(KICON).map(x => 'k:' + x).join(' ')})`); return traced('-40 -40 80 80', w * .6, w * .6, KICON[n.slice(2)]); }
  if (n.startsWith('x:')) { const it = exItem(n.slice(2)), s = Math.min(w / it.w, w * .75 / it.h);
    return `<svg viewBox="0 0 ${it.w} ${it.h}" width="${(it.w * s).toFixed(0)}" height="${(it.h * s).toFixed(0)}"><g class="st-xd">${dashify(it.svg)}</g></svg>`; }
  return `<span class="st-glyph" style="font-size:${w * .5}px">${esc(n)}</span>`;
}
// "k:<name>" — everyday objects drawn for the channel (2026-11-24, ep27), same -40..40 box and palette as the Books icons, traced on like them
export const KICON = {
  bol: `<path d="M-32 -6 H32 C30 18 16 28 0 28 C-16 28 -30 18 -32 -6Z" fill="#5b7398"/><ellipse cx="0" cy="-6" rx="32" ry="7" fill="#8fb3c9"/><path d="M-12 27 H12 V32 H-12Z" fill="#3f557a"/>`,
  bolpenche: `<g transform="rotate(-11)"><path d="M-32 -6 H32 C30 18 16 28 0 28 C-16 28 -30 18 -32 -6Z" fill="#5b7398"/><ellipse cx="0" cy="-6" rx="32" ry="7" fill="#8fb3c9"/><path d="M-12 27 H12 V32 H-12Z" fill="#3f557a"/></g><path d="M-38 34 H38" stroke="#3a2e28" stroke-width="3"/>`,
  manteau: `<path d="M-14 -30 L-30 -22 L-34 30 H-4 L0 -8 L4 30 H34 L30 -22 L14 -30 L0 -14Z" fill="#c9a77c"/><path d="M-27 6 H-11 V18 H-27Z" fill="#b08a5c"/><path d="M-24 6 L-22 -4 H-14 L-15 6Z" fill="#fffaf0"/><circle cx="-3" cy="2" r="2.5" fill="#6b4a36"/><circle cx="-3" cy="14" r="2.5" fill="#6b4a36"/>`,
  chaussure: `<path d="M-34 14 C-34 4 -28 0 -20 0 C-8 0 4 -6 12 -2 C22 2 34 6 34 14 V20 H-34Z" fill="#6b4a36"/><path d="M-34 20 H34 V24 H-34Z" fill="#3a2e28"/>`,
  basket: `<path d="M-34 16 V2 C-34 -8 -24 -10 -16 -6 L0 2 C10 6 34 4 34 16 V20 H-34Z" fill="#cfe2ea"/><path d="M-34 14 H34 V22 H-34Z" fill="#e8907e"/><path d="M-16 -4 L-10 2 M-8 0 L-2 6" stroke="#5b7398" stroke-width="3"/>`,
  cle: `<rect x="-14" y="-20" width="28" height="44" rx="6" fill="#5b7398"/><rect x="-9" y="-34" width="18" height="15" fill="#c9c9cf"/><rect x="-5" y="-30" width="4" height="4" fill="#3a2e28"/><rect x="2" y="-30" width="4" height="4" fill="#3a2e28"/><rect x="-9" y="-2" width="18" height="10" fill="#fffaf0"/>`,
  dossier: `<path d="M-34 -18 H-10 L-4 -12 H34 V26 H-34Z" fill="#e2a53f"/><path d="M-34 -6 H34 V26 H-34Z" fill="#f3c96b"/>`,
  four: `<rect x="-30" y="-24" width="60" height="52" rx="6" fill="#a8a29a"/><rect x="-20" y="-12" width="40" height="28" rx="4" fill="#3a2e28"/><path d="M-14 12 C-10 0 -4 8 0 -4 C4 8 10 0 14 12Z" fill="#e2a53f"/><rect x="-6" y="-34" width="12" height="10" fill="#8a847c"/>`,
  gateau: `<path d="M-32 0 H32 V20 C32 25 -32 25 -32 20Z" fill="#e2a53f"/><ellipse cx="0" cy="0" rx="32" ry="9" fill="#f3c96b"/><path d="M-22 -1 Q-16 -7 -10 -1 M-4 -3 Q2 -9 8 -3 M14 0 Q19 -5 24 0" stroke="#b8552a" stroke-width="3" fill="none"/>`,
  jardin: `<path d="M-16 8 H16 L12 30 H-12Z" fill="#d9774b"/><path d="M0 8 V-12" stroke="#6f8e6b" stroke-width="4"/><path d="M0 -2 C8 -8 14 -4 14 0 C8 2 4 0 0 -2Z" fill="#8fae8b"/><circle cx="0" cy="-30" r="7" fill="#e8907e"/><circle cx="-8" cy="-22" r="7" fill="#e8907e"/><circle cx="8" cy="-22" r="7" fill="#e8907e"/><circle cx="0" cy="-14" r="7" fill="#e8907e"/><circle cx="0" cy="-22" r="6" fill="#f3c96b"/>`,
  lunettes: `<circle cx="-16" cy="0" r="12" fill="#cfe2ea"/><circle cx="16" cy="0" r="12" fill="#cfe2ea"/><path d="M-4 0 Q0 -5 4 0 M-28 -2 L-36 -8 M28 -2 L36 -8" stroke="#3a2e28" stroke-width="3" fill="none"/>`,
  cuillere: `<ellipse cx="-18" cy="-14" rx="10" ry="14" transform="rotate(-45 -18 -14)" fill="#c9c9cf"/><path d="M-12 -8 L26 30" stroke="#a8a8b0" stroke-width="7" stroke-linecap="round"/>`,
  boite: `<path d="M14 -16 L30 -34" stroke="#a8a8b0" stroke-width="6" stroke-linecap="round"/><rect x="-32" y="-10" width="64" height="34" rx="8" fill="#8fae8b"/><rect x="-34" y="-18" width="68" height="12" rx="5" fill="#6f8e6b"/>`,
  mot: `<path d="M-26 -18 H26 V22 H-26Z" fill="#f6e3a6"/><path d="M-26 2 H26" stroke="#c9b48e" stroke-width="2"/><path d="M-18 -10 H12 M-18 10 H6" stroke="#5b7398" stroke-width="3"/>`,
  photo: `<rect x="-32" y="-16" width="64" height="40" rx="6" fill="#5a5a68"/><rect x="-14" y="-24" width="20" height="9" fill="#5a5a68"/><circle cx="0" cy="4" r="13" fill="#8fb3c9"/><circle cx="22" cy="-8" r="3" fill="#f3c96b"/>`,
  carton: `<path d="M-30 -10 H30 V26 H-30Z" fill="#c9a77c"/><path d="M-30 -10 L-20 -24 H20 L30 -10Z" fill="#b08a5c"/><path d="M-8 -10 V4 H8 V-10" stroke="#e2c79a" stroke-width="3" fill="none"/>`,
  train: `<rect x="-30" y="-26" width="60" height="46" rx="10" fill="#b8552a"/><rect x="-22" y="-18" width="44" height="16" rx="3" fill="#cfe2ea"/><circle cx="-16" cy="24" r="6" fill="#3a2e28"/><circle cx="16" cy="24" r="6" fill="#3a2e28"/>`,
  tasses: `<path d="M-34 -6 H-6 V14 C-6 22 -34 22 -34 14Z" fill="#e8907e"/><path d="M-6 0 C2 0 2 10 -6 10" stroke="#e8907e" stroke-width="4" fill="none"/><path d="M6 -6 H34 V14 C34 22 6 22 6 14Z" fill="#8fb3c9"/><path d="M34 0 C42 0 42 10 34 10" stroke="#8fb3c9" stroke-width="4" fill="none"/>`,
  lampe: `<path d="M-18 -10 L-10 -30 H10 L18 -10Z" fill="#f3c96b"/><path d="M0 -10 V24" stroke="#6b4a36" stroke-width="4"/><path d="M-14 24 H14 V30 H-14Z" fill="#6b4a36"/>`,
};
// tween code that draws every traced drawing inside sel (only the parts present, so GSAP never warns about empty targets)
function drawCode(sel, t, html, dur = .8) {
  let c = '';
  if (html.includes('stroke-dashoffset="1"')) c += `tl.fromTo('${sel} [pathLength]',{strokeDashoffset:1},{strokeDashoffset:0,duration:${dur},ease:'power1.inOut',stagger:{amount:.35},immediateRender:false},${R2(t)});`;
  if (html.includes('st-fl')) c += `tl.to('${sel} .st-fl',{opacity:1,duration:.35,immediateRender:false},${R2(t + dur * .7)});tl.to('${sel} .st-ol',{opacity:0,duration:.4,immediateRender:false},${R2(t + dur + .1)});`;
  if (html.includes('st-xf')) c += `tl.to('${sel} .st-xf',{fillOpacity:1,duration:.35,immediateRender:false},${R2(t + dur * .6)});`;
  if (html.includes('st-xt')) c += `tl.to('${sel} .st-xt',{opacity:1,duration:.3,immediateRender:false},${R2(t + dur * .6)});`;
  return c;
}

/* ---------------- rough.js: sketchy frames + shapes (deterministic: every call gets its own seed) ---------------- */
let SEED = 11;
const rpaths = (shape, extra = '') => RG.toPaths(shape).map(p => `<path d="${p.d.replace(/(\d+\.\d{2})\d+/g, '$1')}" fill="${p.fill || 'none'}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"${extra}/>`).join('');
const ro = (o = {}) => ({ seed: SEED++, roughness: 1.3, strokeWidth: 3.5, stroke: '#3a2e28', ...o });
// frame behind an HTML box of any size: stretched SVG with non-scaling strokes (sketchy outline + paper or hachure fill)
const rframe = (fill = '#fffaf0', o = {}) => `<svg class="st-rf" viewBox="0 0 400 240" preserveAspectRatio="none">${rpaths(RG.rectangle(8, 8, 384, 224, ro({ fill, fillStyle: o.hachure ? 'hachure' : 'solid', hachureGap: 16, fillWeight: 2.5, ...o })), ' vector-effect="non-scaling-stroke"')}</svg>`;
// a hand-drawn stroke that draws on (arrow, circle, underline): rough paths with pathLength
const rdraw = (shape, extra = '') => rpaths(shape, ` pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke-linecap="round"${extra}`);

/* ---------------- places (1920×1080) ---------------- */
const WINDOW = (x, y, w, h, night = true) => `<g transform="translate(${x} ${y})"><defs><linearGradient id="stw${x}" x1="0" y1="0" x2="0" y2="1">${night ? '<stop offset="0" stop-color="#26304e"/><stop offset="1" stop-color="#4a5a82"/>' : '<stop offset="0" stop-color="#9cc0d8"/><stop offset="1" stop-color="#dcebf0"/>'}</linearGradient></defs>
  <rect width="${w}" height="${h}" rx="10" fill="url(#stw${x})"/>
  ${night ? [[.15, .15], [.8, .2], [.6, .1], [.3, .4], [.88, .6], [.1, .7]].map(([a, b]) => `<circle cx="${a * w}" cy="${b * h}" r="3.5" fill="#fff6dc"/>`).join('') : ''}
  <g transform="translate(${w * .78} ${h * .18})"><g class="st-moon" data-w="${w}" data-h="${h}"><circle r="${night ? 34 : 40}" fill="${night ? '#fff1cf' : '#ffe08a'}"/></g></g>
  <path d="M${w / 2} 0 V${h} M0 ${h / 2} H${w}" stroke="#f6eddc" stroke-width="14"/><rect width="${w}" height="${h}" rx="10" fill="none" stroke="#f6eddc" stroke-width="18"/></g>`;
const WALL = (c1, c2, stripes = '#b8552a') => `<defs><linearGradient id="stwall${c1.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="url(#stwall${c1.slice(1)})"/>${stripes ? `<g opacity=".16" stroke="${stripes}" stroke-width="3">${Array.from({ length: 24 }, (_, k) => `<path d="M${k * 84 + 30} 0 V820"/>`).join('')}</g>` : ''}`;
const FLOOR = (c = '#c9a77c', l = '#a8875f') => `<rect y="800" width="1920" height="280" fill="${c}"/><path d="M0 800 H1920" stroke="${l}" stroke-width="8"/>`;
export const PLACES = {
  // blank paper page — for text, maps, lists, icons (no characters needed)
  papier: () => `<rect width="1920" height="1080" fill="#f6eddc"/><g opacity=".22" stroke="#c9b48e" stroke-width="2">${Array.from({ length: 20 }, (_, k) => `<path d="M0 ${k * 56 + 40} H1920"/>`).join('')}</g>
    <path d="M150 0 V1080" stroke="#e8907e" stroke-width="3" opacity=".5"/>`,
  // big map table — use with the "map" beat
  carte: () => `<rect width="1920" height="1080" fill="#e9dcc4"/><g opacity=".25" stroke="#b89a6c" stroke-width="2">${Array.from({ length: 14 }, (_, k) => `<path d="M0 ${k * 80} H1920 M${k * 150} 0 V1080"/>`).join('')}</g>
    <g filter="${P}" transform="translate(-1440 420)"><circle cx="1720" cy="200" r="90" fill="none" stroke="#b89a6c" stroke-width="4"/><path d="M1720 90 V310 M1610 200 H1830" stroke="#b89a6c" stroke-width="3"/><path d="M1720 110 l14 90 l-14 -20 l-14 20Z" fill="#b8552a"/><text x="1708" y="80" font-family="Playfair Display" font-weight="700" font-size="34" fill="#8a5e42">N</text></g>`,
  // student bedroom / small flat: window (night), desk + lamp, bed, pennant
  chambre: () => `${WALL('#efe3cc', '#e3d2b2')}${FLOOR()}<g filter="${P}">${WINDOW(1180, 150, 360, 380)}
    <path d="M1150 140 C1220 180 1210 450 1170 550 L1140 550 L1140 140Z M1570 140 C1500 180 1510 450 1550 550 L1580 550 L1580 140Z" fill="#d9774b"/>
    <g transform="translate(1200 640)"><rect width="440" height="26" rx="6" fill="#8a5e42"/><path d="M30 26 V160 M410 26 V160" stroke="#6b4a36" stroke-width="18"/>
     <rect x="40" y="-60" width="110" height="60" rx="4" fill="#c9693f"/><rect x="52" y="-82" width="90" height="22" rx="4" fill="#8fae8b"/><rect x="60" y="-100" width="72" height="18" rx="4" fill="#f3c96b"/>
     <path d="M330 0 L360 -110 L300 -150" stroke="#3a2e28" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M262 -170 l72 -16 l-8 52Z" fill="#f3c96b"/>
     <path class="st-lampglow" d="M290 -140 L180 0 H400Z" fill="#fff1b8" opacity=".35"/></g>
    <g transform="translate(160 150)"><path d="M0 0 L250 40 L0 80Z" fill="#b8552a"/><text x="70" y="52" font-family="Playfair Display" font-weight="700" font-size="30" fill="#fffaf0">FAC</text><path d="M0 -10 V120" stroke="#6b4a36" stroke-width="8"/></g>
    <g transform="translate(120 560)"><rect width="520" height="200" rx="18" fill="#5b7398"/><rect x="-20" y="-80" width="40" height="300" rx="12" fill="#8a5e42"/>
     <rect x="20" y="-30" width="160" height="70" rx="30" fill="#fffaf0"/><path d="M200 -10 H520 V60 H200Z" fill="#8fae8b" opacity=".85"/></g></g>`,
  // home office: window on the roofs, big desk on the right with laptop + lamp (the "pile" beat stacks papers on it)
  bureau: () => `${WALL('#e9e2cf', '#ddd2b8', '#5b7398')}${FLOOR('#b89470', '#94724f')}<g filter="${P}">${WINDOW(200, 150, 420, 400)}
    <g transform="translate(200 150)">${Array.from({ length: 6 }, (_, k) => `<rect x="${10 + k * 70}" y="${300 - (k % 3) * 40}" width="62" height="${100 + (k % 3) * 40}" fill="#3a4466" opacity=".8"/>`).join('')}</g>
    <g transform="translate(920 600)"><rect width="820" height="28" rx="8" fill="#8a5e42"/><path d="M40 28 V200 M780 28 V200" stroke="#6b4a36" stroke-width="20"/>
     <path d="M120 0 L150 -130 H360 L390 0Z" fill="#3a3a48"/><rect x="160" y="-120" width="190" height="112" rx="6" fill="#9cc0d8"/><rect x="90" y="-4" width="330" height="10" rx="4" fill="#5a5a68"/>
     <path d="M700 0 L730 -150 L660 -200" stroke="#3a2e28" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M610 -220 l80 -14 l-10 56Z" fill="#d9774b"/>
     <path class="st-lampglow" d="M650 -190 L520 0 H780Z" fill="#fff1b8" opacity=".3"/>
     <g transform="translate(470 0)"><rect x="-18" y="-46" width="36" height="46" rx="6" fill="#8fae8b"/><path d="M18 -36 c14 0 14 22 0 22" stroke="#8fae8b" stroke-width="6" fill="none"/></g></g>
    <g transform="translate(1800 800)"><path d="M-40 0 L-30 -90 H30 L40 0Z" fill="#c9693f"/><path d="M0 -90 C-60 -160 -70 -230 -20 -270 M0 -90 C40 -170 80 -200 70 -260 M0 -90 C0 -160 10 -220 0 -300" stroke="#6f8e6b" stroke-width="16" fill="none" stroke-linecap="round"/></g></g>`,
  // kitchen: tiles, shelf with jars, window (day), counter
  cuisine: () => `${WALL('#f1e6d0', '#e6d7b9', '')}<g opacity=".35">${Array.from({ length: 16 }, (_, i) => Array.from({ length: 4 }, (_, j) => `<rect x="${i * 120}" y="${430 + j * 90}" width="116" height="86" fill="${(i + j) % 2 ? '#dfe8e4' : '#f6f2ea'}"/>`).join('')).join('')}</g>
    ${FLOOR('#a8875f', '#8a6a48')}<g filter="${P}">${WINDOW(1300, 120, 380, 300, false)}
    <rect x="0" y="640" width="1920" height="40" fill="#8a5e42"/><rect x="0" y="680" width="1920" height="120" fill="#c9693f"/>${Array.from({ length: 8 }, (_, k) => `<rect x="${40 + k * 240}" y="700" width="200" height="80" rx="8" fill="#d9774b"/><circle cx="${140 + k * 240}" cy="740" r="7" fill="#6b4a36"/>`).join('')}
    <rect x="160" y="250" width="600" height="18" rx="6" fill="#8a5e42"/>${['#f3c96b', '#8fae8b', '#e8907e', '#5b7398', '#d9774b'].map((c, k) => `<rect x="${190 + k * 110}" y="${170 - (k % 2) * 20}" width="70" height="${80 + (k % 2) * 20}" rx="12" fill="${c}"/><rect x="${186 + k * 110}" y="${160 - (k % 2) * 20}" width="78" height="18" rx="6" fill="#6b4a36"/>`).join('')}
    <g transform="translate(980 640)"><ellipse cx="0" cy="-30" rx="90" ry="34" fill="#3a3a48"/><rect x="-90" y="-60" width="180" height="30" fill="#3a3a48"/><path d="M90 -50 h70" stroke="#3a3a48" stroke-width="14" stroke-linecap="round"/><path class="st-steam" d="M-30 -100 c-20 -30 20 -50 0 -80 M20 -100 c-20 -30 20 -50 0 -80" stroke="#fffaf0" stroke-width="7" fill="none" opacity=".7"/></g></g>`,
  // street by day: shop fronts, awnings, lamp post, cobbles
  rue: () => `<rect width="1920" height="1080" fill="#cfe2ea"/><g filter="${P}"><circle cx="1650" cy="160" r="70" fill="#ffe08a"/>
    ${[['#f3e6cf', '#d9774b', 'Boulangerie'], ['#e8d9c0', '#5b7398', 'Café'], ['#efe3cc', '#8fae8b', 'Fleurs'], ['#e6d4b8', '#b8552a', 'Librairie']].map(([w, a, n], k) => `<g transform="translate(${k * 480} 0)"><rect x="20" y="120" width="440" height="680" fill="${w}"/>
     ${[0, 1].map(j => `<rect x="${70 + j * 200}" y="${190}" width="120" height="150" rx="6" fill="#9cb8c8"/><rect x="${64 + j * 200}" y="${336}" width="132" height="14" fill="#fffaf0"/>`).join('')}
     <rect x="20" y="430" width="440" height="60" fill="${a}"/><text x="240" y="472" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="36" fill="#fffaf0">${n}</text>
     <path d="M20 490 h440 l-20 60 h-400Z" fill="${a}" opacity=".85"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${40 + i * 70} 550 l35 0" stroke="#fffaf0" stroke-width="10"/>`).join('')}
     <rect x="60" y="590" width="220" height="210" fill="#9cb8c8"/><rect x="310" y="590" width="110" height="210" fill="#6b4a36"/></g>`).join('')}
    <path d="M1700 800 V380" stroke="#3a3a48" stroke-width="16"/><path d="M1660 380 h80 l-14 -60 h-52Z" fill="#3a3a48"/></g>
    <rect y="800" width="1920" height="280" fill="#b9ab98"/>${Array.from({ length: 30 }, (_, k) => `<rect x="${k * 66}" y="${810 + (k % 3) * 22}" width="56" height="16" rx="6" fill="#a89a86"/>`).join('')}`,
};
const placeHTML = (name, k) => {
  if (name.startsWith('books:')) {
    const fn = BOOK_SCENES[name.slice(6)]; if (!fn) throw new Error(`story ${k}: unknown Books place "${name}" (have: ${Object.keys(BOOK_SCENES).join(', ')})`);
    const sc = fn(); const x0 = -(sc.w - 1920) / 2;
    return sc.layers.map(L => `<svg class="st-lay" data-k="${L.k || 0}" viewBox="0 0 ${sc.w} 1080" width="${sc.w}" height="1080" style="position:absolute;left:${x0}px;top:${-(L.lift || 0)}px">${L.svg}</svg>`).join('');
  }
  if (!PLACES[name]) throw new Error(`story ${k}: unknown place "${name}" (have: ${Object.keys(PLACES).join(', ')}, books:<${Object.keys(BOOK_SCENES).join('|')}>)`);
  return `<svg class="st-lay" data-k="0" viewBox="0 0 1920 1080" width="1920" height="1080" style="position:absolute;inset:0">${PLACES[name]()}</svg>`;
};

/* ---------------- cast: standing Léa / Mathieu (same heads as at the table), or a Books paper puppet ---------------- */
// local coords: feet at (0,0), facing right, ~560 px tall. Front hand at (60,-232) holds props.
const HEADS = {
  mat: `<path d="M140 112 C140 80 172 68 204 72 C238 76 250 106 248 142 C247 182 232 212 202 215 C170 218 148 198 144 170 C141 150 140 130 140 112 Z" fill="#e8b591"/>
    <ellipse cx="143" cy="152" rx="10" ry="14" fill="#dca684"/>
    <g fill="#2f2420"><circle cx="150" cy="98" r="22"/><circle cx="172" cy="78" r="24"/><circle cx="202" cy="70" r="24"/><circle cx="230" cy="80" r="21"/><circle cx="246" cy="102" r="15"/><circle cx="138" cy="124" r="15"/><circle cx="188" cy="92" r="20"/></g>
    <circle cx="228" cy="176" r="10" fill="#e08a74" opacity=".45"/>`,
  matFront: `<g stroke="#3a2a24" stroke-width="3.5" fill="none"><circle cx="187" cy="147" r="16"/><circle cx="228" cy="145" r="14"/><path d="M203 146 q6 -5 11 -1 M171 147 L148 142"/></g>
    <path d="M241 150 C252 163 250 171 238 172" stroke="#c4886a" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  leaBack: `<path d="M112 140 C104 82 150 56 192 58 C242 60 266 102 258 152 C264 188 256 218 238 230 C222 238 206 230 200 222 L152 222 C136 234 112 230 106 206 C100 186 115 166 112 140 Z" fill="#6b3a26"/>`,
  lea: `<path d="M140 115 C140 82 172 70 202 74 C236 79 250 108 247 145 C245 185 228 210 200 213 C172 216 150 198 145 172 C141 155 140 135 140 115 Z" fill="#f2c6a2"/>
    <ellipse cx="143" cy="154" rx="9" ry="13" fill="#e8b08e"/>
    <circle cx="228" cy="174" r="11" fill="#e8907e" opacity=".5"/><circle cx="168" cy="174" r="9" fill="#e8907e" opacity=".45"/>`,
  leaFront: `<path d="M240 150 C250 162 248 170 237 171" stroke="#cf8d72" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <path d="M138 128 C144 84 190 62 232 78 C250 86 258 106 256 122 C240 102 214 94 194 100 C174 106 158 118 138 134 Z" fill="#6b3a26"/>`,
};
// face variants (shared eye / mouth spots): toggled by the "face" beat
const FACE = (ink, lip) => `
  <g class="f-brow"><path d="M175 129 q11 -5 22 0 M216 127 q9 -4 18 0" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <g class="f-browup" opacity="0"><path d="M175 120 q11 -8 22 -2 M216 118 q9 -7 18 -1" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <g class="f-browsad" opacity="0"><path d="M175 124 q11 6 22 4 M216 128 q9 -6 18 -6" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <g class="f-eyes"><ellipse cx="187" cy="147" rx="4.5" ry="6" fill="${ink}"/><ellipse cx="227" cy="145" rx="4" ry="5.5" fill="${ink}"/></g>
  <g class="f-star" opacity="0">${[[187, 147], [227, 145]].map(([x, y]) => `<path d="M${x} ${y - 11} l3.5 7.5 l8 1 l-6 5.5 l1.8 8 l-7.3 -4 l-7.3 4 l1.8 -8 l-6 -5.5 l8 -1Z" fill="#f3c96b" stroke="#b8552a" stroke-width="1.5"/>`).join('')}</g>
  <g class="f-happy" opacity="0" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M180 150 q7 -9 14 0 M221 148 q6 -8 12 0"/></g>
  <g class="f-tired" opacity="0" stroke="${ink}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M179 149 q8 4 16 0 M220 147 q7 4 14 0"/><path d="M180 160 q7 3 14 0 M221 158 q6 3 12 0" stroke="#9a7a8a" stroke-width="3" opacity=".6"/></g>
  <path class="f-smile" d="M202 188 q12 10 24 -1" stroke="${lip}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path class="f-grin" opacity="0" d="M200 186 q14 18 28 -1 Z" fill="${lip}"/>
  <path class="f-flat" opacity="0" d="M204 194 q10 -3 20 0" stroke="${lip}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse class="f-o" opacity="0" cx="214" cy="194" rx="7" ry="9" fill="${lip}"/>
  <path class="f-frown" opacity="0" d="M203 198 q11 -9 22 0" stroke="${lip}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const FACES = {   // which variant groups are on
  normal: ['f-brow', 'f-eyes', 'f-smile'], star: ['f-browup', 'f-star', 'f-grin'], happy: ['f-browup', 'f-happy', 'f-grin'],
  tired: ['f-browsad', 'f-tired', 'f-flat'], flat: ['f-brow', 'f-eyes', 'f-flat'], wow: ['f-browup', 'f-eyes', 'f-o'], sad: ['f-browsad', 'f-eyes', 'f-frown'],
};
const ALL_F = ['f-brow', 'f-browup', 'f-browsad', 'f-eyes', 'f-star', 'f-happy', 'f-tired', 'f-smile', 'f-grin', 'f-flat', 'f-o', 'f-frown'];
const PROPS = {
  guitar: arm => `<path d="M-36 -300 C-60 -250 -40 -220 20 -230 C80 -240 150 -290 196 -316" stroke="${arm}" stroke-width="30" fill="none" stroke-linecap="round"/><circle cx="198" cy="-318" r="16" fill="#e8b591"/>
    <path d="M40 -250 L238 -342" stroke="#6b4a36" stroke-width="20" stroke-linecap="round"/><path d="M232 -350 l26 -12 l8 16 l-26 12Z" fill="#5a3a28"/>
    <g transform="rotate(-25 20 -230)"><ellipse cx="-30" cy="-230" rx="62" ry="56" fill="#d9774b" stroke="#9a4a26" stroke-width="5"/><ellipse cx="44" cy="-230" rx="50" ry="44" fill="#d9774b" stroke="#9a4a26" stroke-width="5"/><ellipse cx="44" cy="-230" rx="45" ry="39" fill="#d9774b"/><ellipse cx="-30" cy="-230" rx="57" ry="51" fill="#d9774b"/>
     <circle cx="16" cy="-230" r="17" fill="#3a2620"/><rect x="-58" y="-244" width="10" height="28" rx="3" fill="#6b4a36"/></g><path d="M-50 -210 L236 -344" stroke="#fff6e0" stroke-width="1.5" opacity=".8"/>`,
  book: () => `<g transform="translate(78 -262) rotate(-10)"><path d="M-50 0 L0 10 L50 0 L50 -60 L0 -50 L-50 -60Z" fill="#fffaf0" stroke="#8a5e42" stroke-width="4"/><path d="M0 10 V-50" stroke="#8a5e42" stroke-width="3"/>${[0, 1, 2].map(i => `<path d="M-40 ${-42 + i * 12} l30 5 M10 ${-37 + i * 12} l30 -5" stroke="#c9b48e" stroke-width="3"/>`).join('')}<path d="M-54 2 L0 14 L54 2" stroke="#b8552a" stroke-width="6" fill="none"/></g>`,
  phone: () => `<g transform="translate(70 -262) rotate(12)"><rect x="-20" y="-38" width="40" height="72" rx="8" fill="#3a3a48"/><rect x="-15" y="-31" width="30" height="54" rx="4" fill="#9cc0d8"/></g>`,
  cup: () => `<g transform="translate(74 -250)"><rect x="-20" y="-40" width="40" height="44" rx="8" fill="#d9774b"/><path d="M20 -30 c16 0 16 22 0 22" stroke="#d9774b" stroke-width="6" fill="none"/><path class="st-steam" d="M-8 -50 c-10 -14 10 -22 0 -36 M8 -50 c-10 -14 10 -22 0 -36" stroke="#c9b48e" stroke-width="4" fill="none"/></g>`,
  papers: () => `<g transform="translate(80 -250) rotate(-8)">${[0, 1, 2].map(i => `<rect x="${-40 + i * 4}" y="${-60 - i * 6}" width="80" height="100" rx="3" fill="#fffaf0" stroke="#c9b48e" stroke-width="3"/>`).join('')}${[0, 1, 2, 3].map(i => `<path d="M-24 ${-60 + i * 16} h56" stroke="#c9b48e" stroke-width="3"/>`).join('')}</g>`,
  laptop: () => `<g transform="translate(82 -236)"><path d="M-60 0 H60 L50 -10 H-50Z" fill="#5a5a68"/><path d="M-46 -10 L-38 -86 H42 L50 -10Z" fill="#3a3a48"/><path d="M-36 -18 L-30 -78 H36 L42 -18Z" fill="#9cc0d8"/></g>`,
};
// index of the word to marker-highlight ("mark": word text or index) in a title/text beat, -1 if none
const markIdx = (words, m) => { if (m === undefined) return -1; if (typeof m === 'number') return m;
  const nw = x => x.toLowerCase().replace(/[^a-zà-ÿœæç0-9']/g, ''); const i = words.findIndex(w => nw(w).includes(nw(m))); if (i < 0) throw new Error(`mark "${m}" not in "${words.join(' ')}"`); return i; };
function castSVG(c, ctx, k) {
  const flip = c.flip ? -1 : 1, s = c.s ?? 1.12, x = c.x;
  const id = `st${k}c${c.id}`;
  if (c.who === 'person') return `<g transform="translate(${x} 800) scale(${flip * s * 1.6} ${s * 1.6})"><g id="${id}"><g class="mv"><g class="bob"><g filter="${P}">${PERSON(c.o || {})}</g></g></g></g></g>`;
  const o = (c.who === 'lea' ? ctx.OUT_LEA : ctx.OUT_MAT)[c.who === 'lea' ? ctx.lea : ctx.mat] || {};
  const top = c.outfit || o.top || '#8fae8b', arm = c.outfit || o.arm || top, legs = c.legs || (c.who === 'lea' ? '#3f4e6b' : '#4a5a78');
  const skin = c.who === 'lea' ? '#f2c6a2' : '#e8b591', ink = c.who === 'lea' ? '#3a2a24' : '#2f2420', lip = c.who === 'lea' ? '#8a3a2c' : '#7a3328';
  const prop = Object.keys(PROPS).map(p => `<g class="pr-${p}" opacity="0">${PROPS[p](arm)}</g>`).join('');
  return `<g transform="translate(${x} 800) scale(${flip * s} ${s})"><g id="${id}"><g class="mv"><g class="bob"><g filter="${P}">
  <path d="M-34 -150 L-40 -6 H-6 L0 -120 L6 -6 H40 L34 -150Z" fill="${legs}"/>
  <ellipse cx="-24" cy="-4" rx="24" ry="10" fill="#3a2e28"/><ellipse cx="26" cy="-4" rx="24" ry="10" fill="#3a2e28"/>
  <path d="M-30 -320 C-56 -280 -60 -230 -54 -186" stroke="${arm}" stroke-width="28" fill="none" stroke-linecap="round"/><path d="M-30 -320 C-56 -280 -60 -230 -54 -186" stroke="#000" stroke-opacity=".15" stroke-width="28" fill="none" stroke-linecap="round"/><circle cx="-54" cy="-180" r="14" fill="${skin}"/>
  <path d="M-58 -150 C-66 -230 -60 -300 -40 -330 C-10 -350 40 -350 62 -330 C78 -300 80 -230 70 -150Z" fill="${top}"/>
  <path d="M62 -330 C78 -300 80 -230 70 -150 L52 -150 C60 -220 62 -280 62 -330Z" fill="#000" opacity=".12"/>
  <rect x="-12" y="-362" width="26" height="30" rx="9" fill="${c.who === 'lea' ? '#e2a988' : '#d9a07c'}"/>
  <g class="hd"><g transform="translate(-195 -566)">${c.who === 'lea' ? HEADS.leaBack + HEADS.lea : HEADS.mat}${FACE(ink, lip)}${c.who === 'lea' ? HEADS.leaFront : HEADS.matFront}</g></g>
  <g class="props">${prop}</g>
  <g class="aDown"><path d="M44 -320 C66 -280 70 -230 62 -186" stroke="${arm}" stroke-width="28" fill="none" stroke-linecap="round"/><circle cx="62" cy="-180" r="14" fill="${skin}"/></g>
  <g class="aUp" opacity="0"><path d="M40 -310 C70 -280 72 -250 56 -234" stroke="${arm}" stroke-width="28" fill="none" stroke-linecap="round"/><circle cx="58" cy="-232" r="15" fill="${skin}"/>
   <g class="band" opacity="0"><rect x="44" y="-242" width="28" height="11" rx="4" fill="#fff6e0" stroke="#c9a77c" stroke-width="2"/></g></g>
  </g></g></g></g></g>`;
}

/* ---------------- mini map of France (lon/lat → px in a 620×620 box) ---------------- */
const MX = lon => 20 + (lon + 5.2) / 15 * 580, MY = lat => 20 + (51.3 - lat) / 9.4 * 580;
const FR = [[2.4, 51.05], [4.2, 50.1], [5.8, 49.5], [8.2, 49.0], [7.6, 47.6], [6.1, 46.3], [7.0, 45.9], [6.9, 44.4], [7.5, 43.8], [5.9, 43.1], [4.5, 43.4], [3.1, 42.5], [1.7, 42.5], [-1.8, 43.4], [-1.2, 44.6], [-1.2, 46.2], [-2.2, 47.2], [-4.4, 47.9], [-4.8, 48.4], [-3.0, 48.8], [-1.6, 48.6], [-1.9, 49.7], [-1.2, 49.3], [0.1, 49.5], [1.6, 50.2]];
export const CITIES = {
  Paris: [2.35, 48.86], Lyon: [4.84, 45.76], Marseille: [5.37, 43.3], Bordeaux: [-0.58, 44.84], Lille: [3.06, 50.63], Strasbourg: [7.75, 48.58], Nantes: [-1.55, 47.22],
  Nice: [7.27, 43.7], Toulouse: [1.44, 43.6], Rennes: [-1.68, 48.11], Brest: [-4.49, 48.39], Montpellier: [3.88, 43.61], Grenoble: [5.72, 45.19], Annecy: [6.13, 45.9],
  Avignon: [4.8, 43.95], Caen: [-0.37, 49.18], Biarritz: [-1.56, 43.48], 'Mont-Saint-Michel': [-1.51, 48.64], Tours: [0.69, 47.39], Dijon: [5.04, 47.32], Reims: [4.03, 49.26],
  Chamonix: [6.87, 45.92], 'La Rochelle': [-1.15, 46.16], Ajaccio: [8.74, 41.93], Bastia: [9.45, 42.7], Provence: [5.45, 43.75], Bretagne: [-2.8, 48.2], Normandie: [0.0, 49.2], Alsace: [7.4, 48.3],
};
const FR_PATH = 'M' + FR.map(([a, b]) => `${MX(a).toFixed(0)} ${MY(b).toFixed(0)}`).join(' L') + 'Z';
const CORSE = `M${MX(9.4).toFixed(0)} ${MY(43.0).toFixed(0)} L${MX(9.55).toFixed(0)} ${MY(42.1).toFixed(0)} L${MX(9.2).toFixed(0)} ${MY(41.4).toFixed(0)} L${MX(8.6).toFixed(0)} ${MY(41.9).toFixed(0)} L${MX(8.7).toFixed(0)} ${MY(42.6).toFixed(0)}Z`;

/* ---------------- beats ---------------- */
// cast:   face {on, face: normal|star|happy|tired|flat|wow|sad} · hold {on, prop: guitar|book|phone|cup|papers|laptop} · drop {on}
//         bob {on, d} happy bounce · work {on, d} arm motion (strum, write…) · walk {on, to: x, d} · droop {on} head down · band {on} plaster on the hand
//         enter {on, from: left|right} · exit {on, to: left|right}
//         say {on, text} speech bubble · whisper {on, text} the "little voice" (small creature by the head) · zzz {on}
// text:   title {text, sub?, x?, y?} big title, words pop + hand underline · text {text, x?, y?, size?, color?} words appear one by one (with "d")
//         note {text, x, y, rot?, color?} sticky note · stamp {text, x, y, color?} rubber stamp
// things: icons {items: [{icon, label?, c?, w?}], y?} row of badges (demo ILLUS names, "b:<books icon>", or a character)
//         list {title?, items: [{text, icon?, c?, w?}], x?, y?} checklist, ticks drawn · vs {left: {icon, label}, right: {…}, mid?: "≠"} two sides
//         map {pins: [{city, label?, c?, w?}], route?: true, title?, x?, y?, s?} mini map of France, pins drop, route draws
//         calendar {labels: [...], x, y, d} pages tear off · count {labels: [...], x, y, d} big number ticks up · clock {x, y, d, turns?} hands spin
//         bars {title?, items: [{label, v (0–100)}], x?, y?} bars grow · battery {from, to, x, y, d, label?} energy drains / fills
//         dream {icon | icons: [...], label?, x?, y?} thought bubble · heart {label?, x, y, broken?: true} · burst {icons?: ["♪","♥","★"], on? | x,y}
//         pile {n, x?, y?, d} papers stack up · sky {d} sun/moon crosses the window (chambre, bureau, cuisine) · hide {ids: [...]}
// hand-drawn (rough.js, drawn on): arrow {from: [x,y], to: [x,y], bend?, color?} · circle {x, y, rx?, ry?, label?} loop around something
//         underline {x, y, width} squiggle · write {text, x, y, size?} handwriting (Caveat) letter by letter · draw {icon, x, y, size?, label?} one drawing traced
//         title/text {mark: "word"} = marker highlight swept behind that word
// boards: flap {lines: ["PARIS 08:15", …], title?} split-flap departure board · wheel {value: "1 000", label?, size?, d?} rolling digits
// explainer kit (2026-11-24: real photos + coded text animations, all reusable):
//         photo {src, kind: print|polaroid|cut|full, x?, y?, width?, h?, rot?, cap?, sub?, kb?: [1, 1.08], fx?, fy?, raw?} real photo
//               print = taped print · polaroid = white frame + handwritten cap · cut = transparent PNG sticker · full = full page (Ken Burns, behind everything)
//               several polaroids on one page = a collage. Photos get a light warm grade unless raw: true.
//         label {text, sub?, at: [x,y], x, y, color?} dot on the spot + hand-drawn leader line + paper label (name things in a photo)
//         zoom {x, y, s?: 1.35, d?: 1.2} camera pushes in on (x,y) of the page; "until" eases back out. Several zooms chain.
//         define {word, tag?, ipa?, def, en?, ex?, defAt?: {c,w}, x?, y?} dictionary card: word + marker, simple-French definition word by word
//         flow {items: [{text, icon?, c?, w?}], x?, y?, hl?: false} boxes joined by drawn arrows, each at its word (cause → effect, chains)
//         quote {text, by?, mark?, x?, y?, d?} big « quote », words fade in, marker on one word
//         receipt {title?, lines: [{text, v?, hand?: true, strike?: true, c?, w?}], total?: {text, v}, x?, y?} till receipt prints, lines appear (hand = scribbled pen note)
//         chat {title?, msgs: [{text, me?: true, who?, hearts?: n, heartsAt?: {c,w}, c?, w?}], x?, y?} phone with chat bubbles popping, ♥ reactions
// feelings & games kit (2026-11-24, ep26):
//         cards {items: [{text, sub?, icon?, color?, c?, w?}], pick?: i, pickAt?: {c,w}, back?: "?", flip?: false} 1–4 cards dealt face down, flip at their word, one picked
//         meter {title?, low?, high?, steps: [{v: 0–100, text?, c?, w?}], s?} half-dial gauge, needle swings to each value (stress, energy, confidence…)
//         announce {title?, lines: ["…" | {text, c?, w?}]} loudspeaker + info screen, ding-dong, words come up (station, radio, news, "info trafic")
//         voice {who?, dur?: "0:42", text?, textAt?: {c,w}, me?: true, d?} voice message: ▶ plays, waveform fills, transcript
//         karaoke {lines: ["…" | {text, c?, w?, d?, sync?: true}], size?, color?, mic?: false} lyric lines light up word by word (sync = real word times) — songs, tongue twisters, repeat-after-me
//         mixed {title?, left: {icon?, label, color?}, right: {…}, splitAt?: {c,w}} heart cracks in two: two feelings at once (doux-amer, partagé)
//         status {title?, items: [{text, line?, state: ok|slow|stop, label?, color?, c?, w?}], okText?, slowText?, stopText?} line-status screen, pills stamp on
//         notif {text, title?, app?, appIcon?, time?, ago?, buzz?: 2, flipAt?: {c,w}} phone face down buzzes, flips, notification slides in
// a day of feelings kit (2026-11-24, ep27):
//         moodline {title?, low?, high?, points: [{label, v: 0–100, icon?, text?, c?, w?}], width?, height?, color?} the mood of a day as a line chart: point drops, line draws, face (auto by v) + label
//         letter {to?, lines: ["…" | {text, c?, w?}], sign?, width?, rot?} folded note unfolds (two creases), each line handwritten at its word
//         unveil {icon, size?, cover: cloche|drap|boite, revealAt?: {c,w}, label?, labelAt?, shake?: false} suspense: cover wobbles, lifts off, object drawn + sparkles
//         swarm {items: [{icon?, text?, c?, w?}], center?: {icon, label?}, orderAt?: {c,w}, title?} 2–8 things fly in and buzz around (overwhelmed) → line up as a numbered list
//         window {rows?, cols?, lit: [r, c], litAt?: {c,w}, others?: [[r,c]…], msg?: {text, c?, w?}, label?} building at night, one window lights up (someone home)
//         call {who, initial? | icon?, color?, sub?, acceptAt?: {c,w}, endAt?: {c,w}} incoming call: rings + shake → picked up → timer counts
//         tug {title?, left: {label, icon?, color?}, right: {…}, steps: [{v: −1…1, c?, w?}], knot?} tug of war between two feelings, rope leans to one side
//         pocket {checks: [{c?, w?}], label?, color?, color2?} coat pocket: the note peeks out at each check, ✓ ×1, ×2… (still there?)
//         Icons "k:<name>" (everyday objects, KICON): bol bolpenche manteau chaussure basket cle dossier four gateau jardin lunettes cuillere boite mot photo carton train tasses lampe
// Icons everywhere: demo ILLUS names · "b:<books icon>" · "x:<drawing>" from data/excalidraw/names.json (emoji faces e-*, 
//         objects: laptop smartphone clock calendar mail home basket alarm bell pencil letter parcel microphone headphones flag target…) · or a character.
// Every drawing is traced (drawn on) when it appears; boxes have rough.js sketchy frames and "boil" (re-pose by ~1 px every 0.1 s).
export const BEATS = ['face', 'hold', 'drop', 'bob', 'work', 'walk', 'droop', 'band', 'enter', 'exit', 'say', 'whisper', 'zzz', 'title', 'text', 'note', 'stamp',
  'icons', 'list', 'vs', 'map', 'calendar', 'count', 'clock', 'bars', 'battery', 'dream', 'heart', 'burst', 'pile', 'sky', 'hide',
  'arrow', 'circle', 'underline', 'write', 'draw', 'flap', 'wheel',
  'photo', 'label', 'zoom', 'define', 'flow', 'quote', 'receipt', 'chat',
  'cards', 'meter', 'announce', 'voice', 'karaoke', 'mixed', 'status', 'notif',
  'moodline', 'letter', 'unveil', 'swarm', 'window', 'call', 'tug', 'pocket'];


// ctx: { chunks, ILLUS, OUT_LEA, OUT_MAT, lea, mat }
export function buildStories(list, ctx) {
  if (!list || !list.length) return { html: '', css: '', js: '', sfx: [], wins: [] };
  const { chunks, ILLUS } = ctx;
  const sfx = [], wins = [];
  const wordT = (k, b, where) => {
    const ci = b.c ?? list[k].c[0], ch = chunks[ci]; if (!ch) throw new Error(`${where}: no chunk ${ci}`);
    if (b.w === undefined) return ch.s;
    if (typeof b.w === 'number') { if (!ch.toks[b.w]) throw new Error(`${where}: chunk ${ci} has no word #${b.w}`); return ch.toks[b.w].s; }
    const nw = s => s.toLowerCase().replace(/[^a-zà-ÿœæç0-9']/g, '');
    const i = ch.toks.findIndex(t => nw(t.t).includes(nw(b.w))); if (i < 0) throw new Error(`${where}: word "${b.w}" not in chunk ${ci}: ${ch.toks.map(t => t.t).join(' ')}`);
    return ch.toks[i].s;
  };
  let html = '', js = '', usesCaveat = false; const boils = [];
  list.forEach((st, k) => {
    const where0 = `story ${k}`;
    if (!Array.isArray(st.c) || st.c.length !== 2 || !chunks[st.c[0]] || !chunks[st.c[1]] || st.c[1] < st.c[0]) throw new Error(`${where0}: "c" must be [first chunk, last chunk]`);
    const IN = +Math.max(0.01, chunks[st.c[0]].s - 0.15).toFixed(3), OUT = +(chunks[st.c[1]].e + 0.2).toFixed(3);
    wins.push({ s: IN, e: OUT, k });
    const cast = st.cast || [];
    cast.forEach((c, i) => { if (c.x === undefined) c.x = cast.length === 1 ? 760 : [620, 1240, 940][i] ?? 940; });
    const castIds = new Set(cast.map(c => c.id));
    const R = `#st${k}`;
    let fx = '', svgFx = '', bgFx = '', code = '';
    const at = b => R2(wordT(k, b, `${where0} beat ${b.do}`));
    const endOf = b => b.until ? R2(wordT(k, b.until, `${where0} beat ${b.do} until`)) : null;
    const cs = on => { if (!castIds.has(on)) throw new Error(`${where0}: beat needs "on" = a cast id (${[...castIds].join(', ') || 'no cast'})`); return `${R}c${on}`; };
    const castX = on => cast.find(c => c.id === on).x;
    const armed = (on, what) => { const c = cast.find(c => c.id === on); if (c && !['lea', 'mat'].includes(c.who)) throw new Error(`${where0}: "${what}" needs Léa or Mathieu (cast "${on}" is ${c.who})`); };
    // initial state
    code += `tl.set('${R}',{opacity:0},0);`;
    cast.forEach(c => { const C = `${R}c${c.id}`;
      if (c.who !== 'person') { code += `tl.set('${C} .aUp',{svgOrigin:'40 -310'},0);tl.set('${C} .hd',{svgOrigin:'0 -340'},0);`; code += faceCode(C, c.face || 'normal', 0); }
    });
    (st.beats || []).forEach((b, j) => {
      const where = `${where0} beat ${j} (${b.do})`; if (!BEATS.includes(b.do)) throw new Error(`${where}: unknown beat (have: ${BEATS.join(', ')})`);
      const t = +at(b), id = `st${k}b${j}_`, d = b.d ?? 2, end = endOf(b);
      if (b.id) b._el = id;
      const box = (inner, x, y, cls = '') => { fx += `<div class="st-box ${cls}" style="left:${x}px;top:${y}px"><div class="st-bo"><div id="${id}" class="st-in">${inner}</div></div></div>`; return inner; };
      const popIn = (sel = `#${id}`, dt = t) => { code += `tl.fromTo('${sel}',{opacity:0,scale:.3,y:24},{opacity:1,scale:1,y:0,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(dt)});`; };
      const out = (sel = `#${id}`) => { if (end) code += `tl.to('${sel}',{opacity:0,duration:.35,immediateRender:false},${end});`; };
      const tAt = (it, def) => it.c !== undefined || it.w !== undefined ? +R2(wordT(k, { c: it.c ?? b.c, w: it.w }, where)) : def;
      const stop = (end ? +end : OUT) - t;
      switch (b.do) {
        case 'face': code += faceCode(cs(b.on), b.face, t); break;
        case 'hold': { armed(b.on, 'hold'); const C = cs(b.on); if (!PROPS[b.prop]) throw new Error(`${where}: prop ${b.prop} (have: ${Object.keys(PROPS).join(', ')})`);
          code += `tl.set('${C} .aDown',{opacity:0},${t});tl.set('${C} .aUp',{opacity:1},${t});tl.fromTo('${C} .pr-${b.prop}',{opacity:0,y:-200},{opacity:1,y:0,duration:.5,ease:'back.out(1.4)',immediateRender:false},${t});`;
          sfx.push({ t, k: 'thud' }, { t: t + 0.3, k: 'pop' }); break; }
        case 'drop': { const C = cs(b.on); code += `tl.to('${C} .props > g',{opacity:0,duration:.25,immediateRender:false},${t});tl.set('${C} .aDown',{opacity:1},${t + .25});tl.set('${C} .aUp',{opacity:0},${t + .25});`; break; }
        case 'bob': code += `tl.fromTo('${cs(b.on)} .bob',{y:0},{y:-18,duration:.25,yoyo:true,repeat:${Math.max(1, Math.round(d / .25) - 1) | 1},ease:'sine.inOut',immediateRender:false},${t});`; break;
        case 'work': { armed(b.on, 'work'); const C = cs(b.on); code += `tl.set('${C} .aDown',{opacity:0},${t});tl.set('${C} .aUp',{opacity:1},${t});tl.fromTo('${C} .aUp',{rotation:-8},{rotation:10,duration:.2,yoyo:true,repeat:${Math.max(1, Math.round(d / .2) - 1) | 1},ease:'sine.inOut',immediateRender:false},${t});`; break; }
        case 'walk': { const C = cs(b.on), dx = (b.to - castX(b.on)) / (cast.find(c => c.id === b.on).s ?? 1.12);
          code += `tl.to('${C} .mv',{x:${R2(dx)},duration:${d},ease:'power1.inOut',immediateRender:false},${t});tl.fromTo('${C} .bob',{y:0},{y:-12,duration:.2,yoyo:true,repeat:${Math.max(1, Math.round(d / .2) - 1) | 1},ease:'sine.inOut',immediateRender:false},${t});`;
          sfx.push(...Array.from({ length: Math.floor(d / .4) }, (_, i) => ({ t: t + i * .4, k: 'tap' }))); break; }
        case 'droop': code += `tl.to('${cs(b.on)} .hd',{rotation:9,duration:.6,immediateRender:false},${t});`; break;
        case 'band': armed(b.on, 'band'); code += `tl.set('${cs(b.on)} .band',{opacity:1},${t});`; break;
        case 'enter': { const C = cs(b.on); code += `tl.fromTo('${C} .mv',{x:${b.from === 'right' ? 1400 : -1400}},{x:0,duration:${b.d ?? 1.2},ease:'power2.out',immediateRender:false},${t});tl.set('${C} .mv',{x:${b.from === 'right' ? 1400 : -1400}},0);`; sfx.push({ t, k: 'swish' }); break; }
        case 'exit': code += `tl.to('${cs(b.on)} .mv',{x:${b.to === 'left' ? -1400 : 1400},duration:${b.d ?? 1},ease:'power2.in',immediateRender:false},${t});`; sfx.push({ t, k: 'swish' }); break;
        case 'say': case 'whisper': {
          const x = b.x ?? castX(b.on) + (b.do === 'say' ? 230 : 250), y = b.y ?? 170;
          const creature = b.do === 'whisper' ? `<svg class="st-imp" viewBox="-60 -60 120 120" width="110" height="110"><g filter="${P}"><path d="M-40 10 C-50 -30 -20 -50 0 -50 C24 -50 50 -30 40 10 C34 40 -34 40 -40 10Z" fill="#b9a6d6"/><path d="M-26 -42 l-8 -16 l18 8 M26 -42 l8 -16 l-18 8" fill="#9a86c0"/><circle cx="-12" cy="-8" r="5" fill="#3a2e28"/><circle cx="14" cy="-8" r="5" fill="#3a2e28"/><path d="M-12 12 q12 10 24 0" stroke="#3a2e28" stroke-width="4" fill="none" stroke-linecap="round"/></g></svg>` : '';
          box(`${creature}<div class="st-say ${b.do}">${rframe('#fffaf0', b.do === 'whisper' ? { stroke: '#7a66a0', strokeLineDash: [10, 8] } : {})}${esc(b.text)}</div>`, x, y);
          popIn(); out(); sfx.push({ t, k: b.do === 'say' ? 'pop' : 'rise' });
          if (b.do === 'whisper') code += `tl.fromTo('#${id} .st-imp',{y:0},{y:-10,duration:.5,yoyo:true,repeat:${Math.max(1, Math.round(((end ? +end : OUT) - t) / .5)) | 1},ease:'sine.inOut',immediateRender:false},${t});`;
          break; }
        case 'zzz': { const x = castX(b.on) + 80; [0, 1, 2].forEach(i => { svgFx += `<text class="st-z" id="${id}z${i}" x="${x + i * 50}" y="${380 - i * 50}" font-family="Nunito" font-weight="800" font-size="${40 + i * 12}" fill="#5b7398" opacity="0">z</text>`;
            code += `tl.fromTo('#${id}z${i}',{opacity:0,y:0},{opacity:1,y:-40,duration:.8,repeat:${Math.max(0, Math.round(d / 1.2) - 1)},repeatDelay:.4,immediateRender:false},${R2(t + i * .35)});tl.set('#${id}z${i}',{opacity:0},${R2(t + d + i * .35 + .8)});`; }); break; }
        case 'title': { const words = String(b.text).split(/\s+/), mk = markIdx(words, b.mark);
          box(`<div class="st-title">${words.map((w, i) => `<span class="st-w" id="${id}w${i}">${i === mk ? `<i class="st-mk" id="${id}mk"></i>` : ''}${esc(w)}</span>`).join(' ')}</div>
            <svg class="st-ul" viewBox="0 0 600 30" width="600" height="30"><path id="${id}u" d="M10 18 C150 6 300 26 590 10" pathLength="1" stroke="#d9774b" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
            ${b.sub ? `<div class="st-sub" id="${id}s">${esc(b.sub)}</div>` : ''}`, b.x ?? 960, b.y ?? 380);
          code += `tl.set('#${id}',{opacity:1},${t});`;
          words.forEach((_, i) => code += `tl.fromTo('#${id}w${i}',{opacity:0,y:40,rotation:-6},{opacity:1,y:0,rotation:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t + i * .16)});`);
          code += `tl.fromTo('#${id}u',{strokeDashoffset:1},{strokeDashoffset:0,duration:.6,ease:'power2.out',immediateRender:false},${R2(t + words.length * .16)});`;
          if (b.sub) code += `tl.fromTo('#${id}s',{opacity:0,y:20},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(t + words.length * .16 + .4)});`;
          if (mk >= 0) { code += `tl.fromTo('#${id}mk',{scaleX:0},{scaleX:1,duration:.45,ease:'power2.out',immediateRender:false},${R2(t + words.length * .16 + .5)});`; sfx.push({ t: t + words.length * .16 + .5, k: 'scribble' }); }
          out(); sfx.push({ t, k: 'swish' }, { t: t + words.length * .16, k: 'scribble' }); break; }
        case 'text': { const words = String(b.text).split(/\s+/), step = Math.min(.3, (b.d ?? words.length * .2) / words.length), mk = markIdx(words, b.mark);
          box(`<div class="st-text" style="font-size:${b.size ?? 64}px;color:${b.color ?? '#3a2e28'}">${words.map((w, i) => `<span class="st-w" id="${id}w${i}">${i === mk ? `<i class="st-mk" id="${id}mk"></i>` : ''}${esc(w)}</span>`).join(' ')}</div>`, b.x ?? 960, b.y ?? 400);
          if (mk >= 0) { code += `tl.fromTo('#${id}mk',{scaleX:0},{scaleX:1,duration:.45,ease:'power2.out',immediateRender:false},${R2(t + words.length * step + .3)});`; sfx.push({ t: t + words.length * step + .3, k: 'scribble' }); }
          code += `tl.set('#${id}',{opacity:1},${t});`;
          words.forEach((_, i) => code += `tl.fromTo('#${id}w${i}',{opacity:0,y:24},{opacity:1,y:0,duration:.3,ease:'power2.out',immediateRender:false},${R2(t + i * step)});`);
          out(); sfx.push({ t, k: 'tap' }); break; }
        case 'note': box(`<div class="st-note" style="transform:rotate(${b.rot ?? -4}deg)">${rframe(b.color ?? '#f3c96b', { strokeWidth: 2.5 })}<i></i>${esc(b.text)}</div>`, b.x ?? 1400, b.y ?? 300); popIn(); out(); sfx.push({ t, k: 'card' }); break;
        case 'stamp': box(`<div class="st-stamp" style="color:${b.color ?? '#b8552a'}">${rframe('rgba(255,250,240,.6)', { stroke: b.color ?? '#b8552a', strokeWidth: 6, roughness: 1.8 })}${esc(b.text)}</div>`, b.x ?? 960, b.y ?? 420);
          code += `tl.fromTo('#${id}',{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-7,duration:.28,ease:'power3.in',immediateRender:false},${t});`; out(); sfx.push({ t: t + .25, k: 'stamp' }); break;
        case 'icons': { const n = b.items.length, gap = Math.min(330, 1500 / n), x0 = 960 - gap * (n - 1) / 2;
          b.items.forEach((it, i) => { const ti = it.c !== undefined || it.w !== undefined ? +R2(wordT(k, { c: it.c ?? b.c, w: it.w }, where)) : t + i * .45;
            const ih = iconSVG(ILLUS, it.icon, 170);
            fx += `<div class="st-box" style="left:${x0 + i * gap}px;top:${(b.y ?? 380) + (i % 2 ? -30 : 20)}px"><div class="st-bo"><div id="${id}i${i}" class="st-in st-badge">${rframe()}${ih}${it.label ? `<div>${esc(it.label)}</div>` : ''}</div></div></div>`;
            popIn(`#${id}i${i}`, ti); code += drawCode(`#${id}i${i}`, ti + .15, ih); sfx.push({ t: ti, k: 'pop' }); if (end) code += `tl.to('#${id}i${i}',{opacity:0,duration:.3,immediateRender:false},${end});`; }); break; }
        case 'list': {
          const lis = b.items.map((it, i) => `<div class="st-li" id="${id}l${i}"><svg viewBox="0 0 40 40" width="44" height="44">${rpaths(RG.rectangle(4, 4, 32, 32, ro({ strokeWidth: 2.5, fill: '#fffaf0', fillStyle: 'solid' })))}<path id="${id}k${i}" d="M9 21 l8 8 l15 -18" stroke="#b8552a" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/></svg>${it.icon ? `<span class="st-lic">${iconSVG(ILLUS, it.icon, 70)}</span>` : ''}<span>${esc(it.text)}</span></div>`);
          fx += `<div class="st-box" style="left:${b.x ?? 960}px;top:${b.y ?? 380}px"><div class="st-bo"><div id="${id}" class="st-in st-list">${rframe()}${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${lis.join('')}</div></div></div>`;
          code += `tl.fromTo('#${id}',{opacity:0,y:30},{opacity:1,y:0,duration:.4,immediateRender:false},${t});`;
          b.items.forEach((it, i) => { const ti = it.c !== undefined || it.w !== undefined ? +R2(wordT(k, { c: it.c ?? b.c, w: it.w }, where)) : t + .3 + i * .6;
            code += `tl.fromTo('#${id}l${i}',{opacity:0,x:-40},{opacity:1,x:0,duration:.35,immediateRender:false},${R2(ti)});tl.fromTo('#${id}k${i}',{strokeDashoffset:1},{strokeDashoffset:0,duration:.3,immediateRender:false},${R2(ti + .3)});`;
            if (it.icon) code += drawCode(`#${id}l${i} .st-lic`, ti, iconSVG(ILLUS, it.icon, 70));
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .3, k: 'tick' }); });
          out(); break; }
        case 'vs': { const side = (o, cl) => `<div class="st-vs ${cl}">${rframe(cl === 'r' ? '#fbe7d8' : '#fffaf0')}${iconSVG(ILLUS, o.icon, 200)}<div>${esc(o.label || '')}</div></div>`;
          box(`<div class="st-vsrow">${side(b.left, 'l')}<div class="st-vsmid">${esc(b.mid ?? '≠')}</div>${side(b.right, 'r')}</div>`, b.x ?? 960, b.y ?? 400);
          const tr = b.right.c !== undefined || b.right.w !== undefined ? +R2(wordT(k, { c: b.right.c ?? b.c, w: b.right.w }, where)) : t + 1.2;
          code += `tl.set('#${id}',{opacity:1},${t});tl.fromTo('#${id} .l',{opacity:0,x:-120},{opacity:1,x:0,duration:.45,ease:'back.out(1.6)',immediateRender:false},${t});`
            + `tl.fromTo('#${id} .st-vsmid',{opacity:0,scale:3},{opacity:1,scale:1,duration:.3,immediateRender:false},${R2(tr - .3)});tl.fromTo('#${id} .r',{opacity:0,x:120},{opacity:1,x:0,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(tr)});`;
          code += drawCode(`#${id} .l`, t + .1, iconSVG(ILLUS, b.left.icon, 200)) + drawCode(`#${id} .r`, tr + .1, iconSVG(ILLUS, b.right.icon, 200));
          out(); sfx.push({ t, k: 'swish' }, { t: tr - .3, k: 'stamp' }, { t: tr, k: 'swish' }); break; }
        case 'map': { const s = b.s ?? .9, X = b.x ?? 960, Y = b.y ?? 400;
          const pins = b.pins.map(p => { const ll = CITIES[p.city]; if (!ll) throw new Error(`${where}: unknown city "${p.city}" (have: ${Object.keys(CITIES).join(', ')})`); return { ...p, x: MX(ll[0]), y: MY(ll[1]) }; });
          const route = pins.length > 1 && b.route !== false ? `M${pins.map(p => `${p.x.toFixed(0)} ${p.y.toFixed(0)}`).join(' L')}` : '';
          box(`<svg viewBox="0 0 640 640" width="${640 * s}" height="${640 * s}"><g filter="${P}"><path d="${FR_PATH}" fill="#c9dcb4" stroke="#6f8e6b" stroke-width="5" stroke-linejoin="round"/><path d="${CORSE}" fill="#c9dcb4" stroke="#6f8e6b" stroke-width="4"/>
            ${route ? `<path id="${id}r" d="${route}" pathLength="1" stroke="#b8552a" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/>` : ''}
            ${pins.map((p, i) => `<g transform="translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})"><g id="${id}p${i}" opacity="0"><path d="M0 0 C-14 -20 -18 -30 -18 -40 A18 18 0 1 1 18 -40 C18 -30 14 -20 0 0Z" fill="#d9774b" stroke="#8a3f2a" stroke-width="3"/><circle cy="-40" r="7" fill="#fffaf0"/>
              <text x="${p.x > 500 ? -24 : 24}" y="-34" text-anchor="${p.x > 500 ? 'end' : 'start'}" font-family="Nunito" font-weight="800" font-size="30" fill="#3a2e28" stroke="#f6eddc" stroke-width="6" paint-order="stroke">${esc(p.label ?? p.city)}</text></g></g>`).join('')}</g></svg>
            ${b.title ? `<div class="st-maptitle">${esc(b.title)}</div>` : ''}`, X, Y);
          code += `tl.fromTo('#${id}',{opacity:0,scale:.6,rotation:-6},{opacity:1,scale:1,rotation:0,duration:.6,ease:'back.out(1.5)',immediateRender:false},${t});`;
          const pt = pins.map((p, i) => p.c !== undefined || p.w !== undefined ? +R2(wordT(k, { c: p.c ?? b.c, w: p.w }, where)) : t + .7 + i * .7);
          pins.forEach((p, i) => { code += `tl.fromTo('#${id}p${i}',{opacity:0,y:-60},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(pt[i])});`; sfx.push({ t: pt[i], k: 'pop' }); });
          if (route) code += `tl.fromTo('#${id}r',{strokeDashoffset:1},{strokeDashoffset:0,duration:${R2(Math.max(.6, pt[pt.length - 1] - pt[0]))},ease:'none',immediateRender:false},${R2(pt[0] + .2)});`;
          out(); sfx.push({ t, k: 'paper' }); break; }
        case 'calendar': { const L = b.labels, x = b.x ?? 1600, y = b.y ?? 300, step = Math.min(.8, d / Math.max(1, L.length - 1));
          box(`<svg viewBox="-100 -110 200 230" width="200" height="230"><g filter="${P}"><circle cx="0" cy="-92" r="8" fill="#6b4a36"/>${L.map((l, i) => `<g id="${id}g${i}">${rpaths(RG.rectangle(-80, -80, 160, 170, ro({ fill: '#fffaf0', fillStyle: 'solid', strokeWidth: 3 })))}${rpaths(RG.rectangle(-80, -80, 160, 46, ro({ fill: '#d9774b', fillStyle: 'solid', strokeWidth: 3 })))}<text x="0" y="48" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="${l.length > 4 ? 32 : 50}" fill="#3a2e28">${esc(l)}</text></g>`).reverse().join('')}</g></svg>`, x, y);
          popIn();
          L.slice(0, -1).forEach((_, i) => { const ti = t + .5 + i * step; code += `tl.to('#${id}g${i}',{rotation:${i % 2 ? 24 : -28},y:420,x:${i % 2 ? 70 : -60},opacity:0,duration:${R2(Math.min(.6, step))},ease:'power2.in',transformOrigin:'50% 0%',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'paper' }); });
          out(); break; }
        case 'count': { const L = b.labels, step = d / L.length;
          box(`<div class="st-count">${L.map((l, i) => `<span id="${id}n${i}" style="font-size:${80 + i * 10}px">${esc(l)}</span>`).join('')}</div>`, b.x ?? 500, b.y ?? 260);
          code += `tl.set('#${id}',{opacity:1},${t});`;
          L.forEach((_, i) => { const ti = t + i * step; code += `tl.set('#${id}n${i}',{opacity:1},${R2(ti)});` + (i < L.length - 1 ? `tl.set('#${id}n${i}',{opacity:0},${R2(ti + step)});` : ''); sfx.push({ t: ti, k: 'tick' }); });
          code += `tl.set('#${id} span',{opacity:0},0);`; out(); break; }
        case 'clock': box(`<svg viewBox="-110 -110 220 220" width="240" height="240"><g filter="${P}">${rpaths(RG.circle(0, 0, 200, ro({ fill: '#fffaf0', fillStyle: 'solid', strokeWidth: 6 })))}${Array.from({ length: 12 }, (_, i) => `<path d="M0 -84 V-72" stroke="#3a2e28" stroke-width="5" transform="rotate(${i * 30})"/>`).join('')}
            <path id="${id}h" d="M0 8 V-50" stroke="#3a2e28" stroke-width="9" stroke-linecap="round"/><path id="${id}m" d="M0 10 V-76" stroke="#b8552a" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="#3a2e28"/></g></svg>`, b.x ?? 1500, b.y ?? 320);
          popIn(); code += `tl.set(['#${id}h','#${id}m'],{svgOrigin:'0 0'},0);tl.fromTo('#${id}m',{rotation:0},{rotation:${360 * (b.turns ?? 6)},duration:${d},ease:'power1.inOut',immediateRender:false},${t});tl.fromTo('#${id}h',{rotation:0},{rotation:${30 * (b.turns ?? 6)},duration:${d},ease:'power1.inOut',immediateRender:false},${t});`;
          out(); sfx.push(...Array.from({ length: Math.floor(d / .5) }, (_, i) => ({ t: t + i * .5, k: 'tick' }))); break;
        case 'bars': {
          box(`<div class="st-bars">${rframe()}${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-barrow">${b.items.map((it, i) => `<div class="st-bar"><div class="st-bv" id="${id}v${i}" style="height:${Math.round(it.v * 3.2)}px">${rframe(['#d9774b', '#8fae8b', '#5b7398', '#e2a53f', '#e8907e'][i % 5], { hachure: true })}</div><span>${esc(it.label)}</span></div>`).join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); b.items.forEach((_, i) => { code += `tl.fromTo('#${id}v${i}',{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.6,ease:'power2.out',immediateRender:false},${R2(t + .4 + i * .3)});`; sfx.push({ t: t + .4 + i * .3, k: 'rise' }); });
          out(); break; }
        case 'battery': { const from = b.from ?? 100, to = b.to ?? 10;
          box(`<div class="st-batt"><svg viewBox="0 0 260 130" width="300" height="150"><g filter="${P}">${rpaths(RG.rectangle(6, 6, 226, 118, ro({ fill: '#fffaf0', fillStyle: 'solid', strokeWidth: 6 })))}${rpaths(RG.rectangle(234, 40, 20, 50, ro({ fill: '#3a2e28', fillStyle: 'solid' })))}
            <g id="${id}f">${rpaths(RG.rectangle(22, 22, 194, 86, ro({ fill: '#6f8e6b', fillStyle: 'hachure', hachureGap: 9, fillWeight: 4, stroke: 'none' })))}</g></g></svg>${b.label ? `<div>${esc(b.label)}</div>` : ''}</div>`, b.x ?? 1500, b.y ?? 300);
          popIn();
          const cl = v => v > 50 ? '#6f8e6b' : v > 25 ? '#e2a53f' : '#d9572b';
          code += `tl.set('#${id}f',{scaleX:${from / 100},transformOrigin:'0% 50%'},0);tl.set('#${id}f path',{stroke:'${cl(from)}'},0);tl.to('#${id}f',{scaleX:${Math.max(.04, to / 100)},duration:${d},ease:'power1.inOut',immediateRender:false},${R2(t + .4)});tl.to('#${id}f path',{stroke:'${cl(to)}',duration:${d},ease:'power1.inOut',immediateRender:false},${R2(t + .4)});`;
          out(); sfx.push({ t, k: 'pop' }, { t: t + .4 + d, k: to < from ? 'buzz' : 'chime' }); break; }
        case 'dream': { const ics = b.icons || [b.icon];
          box(`<svg class="st-cloudsvg" viewBox="-300 -200 600 380" width="600" height="380"><g filter="${P}">${[[-180, 0, 110], [-60, -70, 130], [90, -60, 130], [200, 10, 110], [60, 70, 120], [-100, 70, 120]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="#c9b48e" stroke-width="4"/>`).join('')}
            ${[[-180, 0, 106], [-60, -70, 126], [90, -60, 126], [200, 10, 106], [60, 70, 116], [-100, 70, 116]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join('')}</g></svg>
            <div class="st-dreamin">${ics.map(n => iconSVG(ILLUS, n, ics.length > 1 ? 150 : 220)).join('')}</div>${b.label ? `<div class="st-dreamlab">${esc(b.label)}</div>` : ''}`, b.x ?? 1300, b.y ?? 300);
          code += `tl.fromTo('#${id}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.6,ease:'back.out(1.5)',immediateRender:false},${t});` + drawCode(`#${id} .st-dreamin`, t + .4, ics.map(n => iconSVG(ILLUS, n, 150)).join(''));
          out(); sfx.push({ t, k: 'chime' }); break; }
        case 'heart': box(`<svg viewBox="-80 -70 160 140" width="180" height="160"><g filter="${P}"><path d="M0 50 C-70 0 -62 -56 -24 -56 C-8 -56 0 -40 0 -32 C0 -40 8 -56 24 -56 C62 -56 70 0 0 50Z" fill="#e8907e" stroke="#9a4a3a" stroke-width="4"/>
            ${b.broken !== false ? '<path d="M2 -30 L-10 -6 L8 8 L-4 34" stroke="#9a4a3a" stroke-width="5" fill="none"/><rect x="-36" y="-14" width="72" height="22" rx="6" fill="#fff6e0" stroke="#c9a77c" stroke-width="3" transform="rotate(-20)"/>' : ''}</g></svg>${b.label ? `<div class="st-lab">${esc(b.label)}</div>` : ''}`, b.x ?? 1110, b.y ?? 330);
          popIn(); out(); sfx.push({ t, k: 'rise' }); break;
        case 'burst': { const ics = b.icons || ['♪', '♫', '♥', '♪', '★'], cx = b.x ?? (b.on ? castX(b.on) + 40 : 960), cy = b.y ?? 330;
          ics.forEach((s, i) => { const a = -Math.PI * (0.1 + 0.8 * i / Math.max(1, ics.length - 1)), x = cx + Math.cos(a) * 260, y = cy + Math.sin(a) * 150;
            fx += `<div class="st-box" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px"><div id="${id}x${i}" class="st-in st-glyph" style="font-size:66px;color:${s === '♥' ? '#e8907e' : s === '★' ? '#f3c96b' : '#b8552a'}">${esc(s)}</div></div>`;
            code += `tl.fromTo('#${id}x${i}',{opacity:0,scale:.3,y:30},{opacity:1,scale:1,y:0,duration:.4,ease:'back.out(2.5)',immediateRender:false},${R2(t + i * .12)});tl.to('#${id}x${i}',{y:-60,opacity:0,duration:1.4,ease:'power1.in',immediateRender:false},${R2(t + 1.4 + i * .12)});`;
            sfx.push({ t: t + i * .12, k: 'pop' }); }); break; }
        case 'pile': { const n = b.n ?? 6, x = b.x ?? 1300, y = b.y ?? 600, step = d / n;
          for (let i = 0; i < n; i++) { svgFx += `<g transform="translate(${x + ((i * 37) % 30) - 15} ${y - 14 - i * 16}) rotate(${((i * 53) % 14) - 7})"><g id="${id}s${i}" opacity="0" filter="${P}"><rect x="-90" y="-10" width="180" height="16" rx="3" fill="#fffaf0" stroke="#c9b48e" stroke-width="3"/></g></g>`;
            code += `tl.fromTo('#${id}s${i}',{opacity:0,y:-200},{opacity:1,y:0,duration:.35,ease:'power2.in',immediateRender:false},${R2(t + i * step)});`; sfx.push({ t: t + i * step + .3, k: 'paper' }); }
          if (end) for (let i = 0; i < n; i++) code += `tl.to('#${id}s${i}',{opacity:0,duration:.3,immediateRender:false},${end});`; break; }
        case 'sky': { const n = b.n ?? 3; code += `tl.fromTo('${R} .st-moon',{x:-250,y:190},{x:0,y:0,duration:${R2(Math.max(.6, d / n))},ease:'none',repeat:${n - 1},immediateRender:false},${t});tl.set('${R} .st-moon',{x:0,y:0},${R2(t + d + .05)});`
          + `tl.fromTo('${R} .st-lampglow',{opacity:.15},{opacity:.5,duration:.45,yoyo:true,repeat:${Math.max(1, Math.round(d / .45)) | 1},immediateRender:false},${t});`; break; }
        // ---- hand-drawn strokes (rough.js, drawn on) ----
        case 'arrow': { const [x1, y1] = b.from, [x2, y2] = b.to, L = Math.hypot(x2 - x1, y2 - y1), bend = b.bend ?? .18, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
          const mx = (x1 + x2) / 2 + nx * L * bend, my = (y1 + y2) / 2 + ny * L * bend, a = Math.atan2(y2 - my, x2 - mx), col = b.color ?? '#b8552a';
          const head = [[x2 - 36 * Math.cos(a - .45), y2 - 36 * Math.sin(a - .45)], [x2, y2], [x2 - 36 * Math.cos(a + .45), y2 - 36 * Math.sin(a + .45)]];
          svgFx += `<g id="${id}">${rdraw(RG.curve([[x1, y1], [mx, my], [x2, y2]], ro({ stroke: col, strokeWidth: 6, roughness: 1.1 })))}${rdraw(RG.linearPath(head, ro({ stroke: col, strokeWidth: 6, roughness: .8 })))}</g>`;
          code += drawCode(`#${id}`, t, 'stroke-dashoffset="1"', b.d ?? .6); out(); sfx.push({ t, k: 'scribble' }); break; }
        case 'circle': { const col = b.color ?? '#b8552a', rx = b.rx ?? 160, ry = b.ry ?? 90;
          svgFx += `<g id="${id}">${rdraw(RG.ellipse(b.x, b.y, rx * 2, ry * 2, ro({ stroke: col, strokeWidth: 6, roughness: 1.8 })))}${b.label ? `<text id="${id}t" x="${b.x + rx * .7}" y="${b.y - ry - 14}" font-family="Caveat, cursive" font-weight="700" font-size="54" fill="${col}" opacity="0">${esc(b.label)}</text>` : ''}</g>`;
          code += drawCode(`#${id}`, t, 'stroke-dashoffset="1"', b.d ?? .7) + (b.label ? `tl.fromTo('#${id}t',{opacity:0,y:10},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .6)});` : '');
          if (b.label) usesCaveat = true; out(); sfx.push({ t, k: 'scribble' }); break; }
        case 'underline': { const col = b.color ?? '#d9774b', w = b.width ?? 400, x0 = b.x - w / 2, n = 6;
          const pts = Array.from({ length: n + 1 }, (_, i) => [x0 + w * i / n, b.y + (i % 2 ? -7 : 7)]);
          svgFx += `<g id="${id}">${rdraw(RG.curve(pts, ro({ stroke: col, strokeWidth: 7, roughness: .9 })))}</g>`;
          code += drawCode(`#${id}`, t, 'stroke-dashoffset="1"', b.d ?? .5); out(); sfx.push({ t, k: 'scribble' }); break; }
        case 'write': { const chars = [...String(b.text)], step = Math.min(.08, (b.d ?? chars.length * .06) / chars.length); usesCaveat = true;
          box(`<div class="st-write" style="font-size:${b.size ?? 80}px;color:${b.color ?? '#3a2e28'}">${chars.map((ch, i) => `<span id="${id}c${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${t});`;
          chars.forEach((_, i) => code += `tl.fromTo('#${id}c${i}',{opacity:0,y:6,scale:.6},{opacity:1,y:0,scale:1,duration:.12,immediateRender:false},${R2(t + i * step)});`);
          out(); sfx.push({ t, k: 'scribble' }, ...(chars.length > 12 ? [{ t: t + chars.length * step / 2, k: 'scribble' }] : [])); break; }
        // a single drawing (Excalidraw "x:…", ILLUS name, "b:…") drawn on anywhere on the page
        case 'draw': { const h = box(`${iconSVG(ILLUS, b.icon, b.size ?? 260)}${b.label ? `<div class="st-lab">${esc(b.label)}</div>` : ''}`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${t});` + drawCode(`#${id}`, t, h, b.d ?? .9) + (b.label ? `tl.fromTo('#${id} .st-lab',{opacity:0,y:12},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .7)});` : '');
          out(); sfx.push({ t, k: 'scribble' }); break; }
        // ---- departure board (split-flap): lines of text flip into place letter by letter ----
        case 'flap': { const lines = b.lines.map(l => String(l).toUpperCase()), W2 = Math.max(...lines.map(l => l.length)), AL = 'ABCDEFGHIJKLMNOPRSTUVZ0123456789';
          let cells = '', cc = 0, last = t;
          const rows = lines.map(l => { let r = ''; [...l.padEnd(W2)].forEach((ch, ci) => {
            const seq = ch === ' ' ? [' '] : [...Array.from({ length: 5 }, (_, q) => AL[(cc * 7 + q * 11 + ci * 3) % AL.length]), ch], cid = `${id}f${cc}`, t0 = t + .3 + cc * .045;
            r += `<span class="st-fc" id="${cid}">${seq.map((x, q) => `<b class="q${q}">${x === ' ' ? '&nbsp;' : esc(x)}</b>`).join('')}</span>`;
            if (seq.length > 1) seq.forEach((_, q) => { const tq = t0 + q * .075; if (q) code += `tl.set('#${cid} .q${q - 1}',{opacity:0},${R2(tq)});`; code += `tl.set('#${cid} .q${q}',{opacity:1},${R2(tq)});tl.fromTo('#${cid}',{scaleY:.55},{scaleY:1,duration:.07,immediateRender:false},${R2(tq)});`; last = Math.max(last, tq); });
            cc++; }); return `<div class="st-fr">${r}</div>`; });
          box(`<div class="st-flap">${b.title ? `<h4>${esc(b.title)}</h4>` : ''}${rows.join('')}</div>`, b.x ?? 960, b.y ?? 380);
          code += `tl.set('#${id} .st-fc b',{opacity:0},0);` + lines.map(() => '').join('');
          code += `Array.from(document.querySelectorAll('#${id} .st-fc')).forEach(c=>{ if(c.children.length===1) tl.set(c.children[0],{opacity:1},0); });`;
          popIn(); for (let q = t + .3; q < last; q += .15) sfx.push({ t: q, k: 'tick' }); out(); break; }
        // ---- rolling number (odometer): digits spin into place ----
        case 'wheel': { const val = String(b.value), dd = b.d ?? 1.8; let di = 0;
          const cols = [...val].map(ch => /\d/.test(ch) ? `<span class="st-wc"><span class="st-ws" id="${id}d${di++}">${Array.from({ length: 30 }, (_, q) => `<b>${q % 10}</b>`).join('')}</span></span>` : `<span class="st-wx">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`);
          box(`<div class="st-wheel" style="font-size:${b.size ?? 140}px">${cols.join('')}</div>${b.label ? `<div class="st-wlab">${esc(b.label)}</div>` : ''}`, b.x ?? 960, b.y ?? 380);
          popIn(); let n = 0;
          [...val].forEach(ch => { if (!/\d/.test(ch)) return; const k2 = n++; code += `tl.fromTo('#${id}d${k2}',{yPercent:0},{yPercent:${-(20 + +ch) / 30 * 100},duration:${R2(dd - k2 * .1)},ease:'power3.out',immediateRender:false},${R2(t + .2 + k2 * .1)});`; });
          sfx.push(...Array.from({ length: Math.floor(dd / .12) }, (_, q) => ({ t: t + .2 + q * .12, k: 'tick' })), { t: t + .2 + dd, k: 'ding' }); out(); break; }
        // ---- explainer kit: real photos + coded text animations ----
        case 'photo': { const ph = photoFile(ctx.root, b.src, where), kind = b.kind || (b.src.endsWith('.png') ? 'cut' : 'print');
          const grade = b.raw ? '' : 'filter:sepia(.14) saturate(.9) contrast(1.04) brightness(1.02);', [k0, k1] = b.kb || (kind === 'full' ? [1.02, 1.12] : [1, 1.07]);
          if (kind === 'full') {
            bgFx += `<div class="st-full" id="${id}"><img src="${ph.rel}" style="${grade}transform-origin:${b.fx ?? 50}% ${b.fy ?? 50}%" alt=""></div>`;
            code += `tl.fromTo('#${id}',{opacity:0},{opacity:1,duration:.35,immediateRender:false},${R2(t)});tl.fromTo('#${id} img',{scale:${k0}},{scale:${k1},duration:${R2(Math.max(.5, stop))},ease:'none',immediateRender:false},${R2(t)});`;
            out(); sfx.push({ t, k: 'swish' }); break;
          }
          const rot = b.rot ?? [-4, 3, -2, 4, -3, 2][j % 6], cap = b.cap ? `<div class="st-phcap">${esc(b.cap)}${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</div>` : '';
          let inner;
          if (kind === 'cut') { const w = b.width ?? 420, pad = Math.round(Math.max(ph.iw, ph.ih) * .02);
            inner = `<div class="st-ph cut" style="transform:rotate(${rot}deg)"><svg viewBox="${-pad} ${-pad} ${ph.iw + 2 * pad} ${ph.ih + 2 * pad}" width="${w}" height="${Math.round(w * (ph.ih + 2 * pad) / (ph.iw + 2 * pad))}" overflow="visible"><defs><filter id="${id}k" x="-8%" y="-8%" width="116%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="${pad}" result="d"/><feFlood flood-color="#fffaf0"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="${pad}" stdDeviation="${pad}" flood-color="#3a2418" flood-opacity=".35" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><image href="${ph.rel}" width="${ph.iw}" height="${ph.ih}" filter="url(#${id}k)" style="${grade}"/></svg>${cap}</div>`;
          } else { const w = b.width ?? (kind === 'polaroid' ? 400 : 560), h = b.h ?? Math.round(kind === 'polaroid' ? w : w * ph.ih / ph.iw);
            if (kind === 'polaroid') usesCaveat = true;
            inner = `<div class="st-ph ${kind}" style="transform:rotate(${rot}deg)"><div class="st-phf" style="width:${w}px;height:${h}px"><img src="${ph.rel}" style="width:${w}px;height:${h}px;${grade}" alt=""></div><i class="st-tape"></i>${cap}</div>`; }
          box(inner, b.x ?? 960, b.y ?? 400);
          code += `tl.fromTo('#${id}',{opacity:0,y:70,scale:.78,rotation:-7},{opacity:1,y:0,scale:1,rotation:0,duration:.55,ease:'back.out(1.6)',immediateRender:false},${R2(t)});`;
          if (kind !== 'cut') code += `tl.fromTo('#${id} img',{scale:${k0}},{scale:${k1},duration:${R2(Math.max(.5, stop))},ease:'none',immediateRender:false},${R2(t)});`;
          if (b.cap) code += `tl.fromTo('#${id} .st-phcap',{opacity:0,y:10},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .45)});`;
          out(); sfx.push({ t, k: kind === 'cut' ? 'pop' : 'paper' }); break; }
        case 'label': { const [ax, ay] = b.at, x = b.x ?? ax + 220, y = b.y ?? ay - 140, col = b.color ?? '#b8552a';
          svgFx += `<g id="${id}l">${rdraw(RG.line(x, y, ax, ay, ro({ stroke: col, strokeWidth: 5, roughness: .8 })))}<circle id="${id}d" cx="${ax}" cy="${ay}" r="12" fill="${col}" stroke="#fffaf0" stroke-width="5" opacity="0"/></g>`;
          box(`<div class="st-label" style="--c:${col}">${esc(b.text)}${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</div>`, x, y);
          code += `tl.fromTo('#${id}d',{opacity:0,scale:0,transformOrigin:'50% 50%'},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(t)});` + drawCode(`#${id}l`, t + .1, 'stroke-dashoffset="1"', .4);
          popIn(`#${id}`, t + .35); out(); out(`#${id}l`); sfx.push({ t, k: 'pop' }, { t: t + .1, k: 'scribble' }); break; }
        case 'zoom': { const s2 = b.s ?? 1.35, C = `${R}cam`;
          code += `tl.to('${C}',{scale:${s2},x:${R2(b.x * (1 - s2))},y:${R2(b.y * (1 - s2))},duration:${b.d ?? 1.2},ease:'power2.inOut',immediateRender:false},${R2(t)});`;
          if (end) code += `tl.to('${C}',{scale:1,x:0,y:0,duration:${b.d ?? 1.2},ease:'power2.inOut',immediateRender:false},${end});`;
          sfx.push({ t, k: 'swish' }); break; }
        case 'define': { const dw = String(b.def).split(/\s+/), dt = b.defAt ? +R2(wordT(k, b.defAt, where)) : t + .8, step = Math.min(.14, 1.6 / dw.length);
          box(`<div class="st-def">${rframe('#fffaf0')}<div class="st-dh"><span class="st-dw"><i class="st-mk" id="${id}mk"></i>${esc(b.word)}</span>${b.tag ? `<em>${esc(b.tag)}</em>` : ''}</div>${b.ipa ? `<div class="st-dipa">${esc(b.ipa)}</div>` : ''}
            <div class="st-dd">${dw.map((w, i) => `<span class="st-w" id="${id}w${i}">${esc(w)}</span>`).join(' ')}</div>${b.en ? `<div class="st-den" id="${id}en">${esc(b.en)}</div>` : ''}${b.ex ? `<div class="st-dex" id="${id}ex">« ${esc(b.ex)} »</div>` : ''}</div>`, b.x ?? 960, b.y ?? 390);
          popIn(); code += `tl.fromTo('#${id}mk',{scaleX:0},{scaleX:1,duration:.45,ease:'power2.out',immediateRender:false},${R2(t + .45)});`;
          dw.forEach((_, i) => code += `tl.fromTo('#${id}w${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.25,immediateRender:false},${R2(dt + i * step)});`);
          const t2 = dt + dw.length * step + .3;
          if (b.en) code += `tl.fromTo('#${id}en',{opacity:0},{opacity:1,duration:.4,immediateRender:false},${R2(t2)});`;
          if (b.ex) code += `tl.fromTo('#${id}ex',{opacity:0,y:12},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(t2 + .5)});`;
          out(); sfx.push({ t, k: 'card' }, { t: t + .45, k: 'scribble' }); break; }
        case 'flow': { const n = b.items.length, fs2 = n > 4 ? 34 : 40;
          const arr = i => `<svg class="st-fa" viewBox="0 0 100 60" width="${n > 4 ? 70 : 100}" height="60">${rdraw(RG.line(6, 30, 90, 30, ro({ stroke: '#b8552a', strokeWidth: 6, roughness: .9 })))}${rdraw(RG.linearPath([[70, 12], [94, 30], [70, 48]], ro({ stroke: '#b8552a', strokeWidth: 6, roughness: .7 })))}</svg>`;
          box(`<div class="st-flow">${b.items.map((it, i) => `${i ? `<span id="${id}a${i}">${arr(i)}</span>` : ''}<div class="st-fi" id="${id}i${i}" style="font-size:${fs2}px">${rframe(i === n - 1 && b.hl !== false ? '#fbe7d8' : '#fffaf0')}${it.icon ? iconSVG(ILLUS, it.icon, 120) : ''}<span>${esc(it.text)}</span></div>`).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});`;
          b.items.forEach((it, i) => { const ti = tAt(it, t + i * .9);
            if (i) code += drawCode(`#${id}a${i}`, ti - .3, 'stroke-dashoffset="1"', .3);
            code += `tl.fromTo('#${id}i${i}',{opacity:0,scale:.5,y:20},{opacity:1,scale:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (it.icon) code += drawCode(`#${id}i${i}`, ti + .1, iconSVG(ILLUS, it.icon, 120));
            sfx.push({ t: ti, k: 'pop' }, ...(i ? [{ t: ti - .3, k: 'scribble' }] : [])); });
          code += `tl.set('#${id} .st-fi',{opacity:0},0);`; out(); break; }
        case 'quote': { const words = String(b.text).split(/\s+/), mk = markIdx(words, b.mark), step = Math.min(.25, (b.d ?? words.length * .18) / words.length);
          box(`<div class="st-quote"><span class="st-qm" id="${id}ql">«</span><span class="st-qt">${words.map((w, i) => `<span class="st-w" id="${id}w${i}">${i === mk ? `<i class="st-mk" id="${id}mk"></i>` : ''}${esc(w)}</span>`).join(' ')}</span><span class="st-qm" id="${id}qr">»</span>${b.by ? `<div class="st-qby" id="${id}by">— ${esc(b.by)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 380);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.fromTo('#${id}ql',{opacity:0,scale:2.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(t)});`;
          words.forEach((_, i) => code += `tl.fromTo('#${id}w${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .2 + i * step)});`);
          const te = t + .2 + words.length * step;
          code += `tl.fromTo('#${id}qr',{opacity:0,scale:2.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(te)});`;
          if (mk >= 0) { code += `tl.fromTo('#${id}mk',{scaleX:0},{scaleX:1,duration:.45,ease:'power2.out',immediateRender:false},${R2(te + .2)});`; sfx.push({ t: te + .2, k: 'scribble' }); }
          if (b.by) code += `tl.fromTo('#${id}by',{opacity:0,x:30},{opacity:1,x:0,duration:.4,immediateRender:false},${R2(te + .5)});`;
          out(); sfx.push({ t, k: 'swish' }); break; }
        case 'receipt': { const L = b.lines;
          if (L.some(l => l.hand)) usesCaveat = true;
          box(`<div class="st-rc">${b.title ? `<h4>${esc(b.title)}</h4><hr>` : ''}${L.map((l, i) => `<div class="st-rl${l.hand ? ' hand' : ''}" id="${id}l${i}"><span>${esc(l.text)}</span><b>${esc(l.v ?? '')}</b>${l.strike ? `<i class="st-rs" id="${id}s${i}"></i>` : ''}</div>`).join('')}${b.total ? `<hr><div class="st-rl tot" id="${id}tot"><span>${esc(b.total.text)}</span><b>${esc(b.total.v ?? '')}</b></div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.fromTo('#${id} .st-rc',{clipPath:'inset(0% 0% 100% 0%)',y:-30},{clipPath:'inset(0% 0% 0% 0%)',y:0,duration:.8,ease:'power1.out',immediateRender:false},${R2(t)});`;
          let last = t + .5;
          L.forEach((l, i) => { const ti = tAt(l, t + .7 + i * .6); last = Math.max(last, ti);
            code += `tl.fromTo('#${id}l${i}',{opacity:0,x:${l.hand ? 0 : -20},scale:${l.hand ? 1.4 : 1}},{opacity:1,x:0,scale:1,duration:.3,immediateRender:false},${R2(ti)});`;
            if (l.strike) code += `tl.fromTo('#${id}s${i}',{scaleX:0},{scaleX:1,duration:.3,immediateRender:false},${R2(ti + .5)});`;
            sfx.push({ t: ti, k: l.hand ? 'scribble' : 'tick' }); });
          if (b.total) { const tt = tAt(b.total, last + .7); code += `tl.fromTo('#${id}tot',{opacity:0,scale:1.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tt)});`; sfx.push({ t: tt, k: 'ding' }); }
          code += `tl.set('#${id} .st-rl',{opacity:0},0);`; out(); sfx.push({ t, k: 'paper' }); break; }
        case 'chat': {
          box(`<div class="st-phone">${b.title ? `<div class="st-pt">${esc(b.title)}</div>` : ''}<div class="st-pm">${b.msgs.map((m, i) => `<div class="st-msg${m.me ? ' me' : ''}" id="${id}m${i}">${m.who && !m.me ? `<small>${esc(m.who)}</small>` : ''}<span>${esc(m.text)}</span>${m.hearts ? `<i class="st-hr" id="${id}h${i}">♥ ${m.hearts}</i>` : ''}</div>`).join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn();
          b.msgs.forEach((m, i) => { const ti = tAt(m, t + .5 + i * 1.1);
            code += `tl.fromTo('#${id}m${i}',{opacity:0,y:24,scale:.85},{opacity:1,y:0,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' });
            if (m.hearts) { const th = m.heartsAt ? +R2(wordT(k, m.heartsAt, where)) : ti + .9; code += `tl.fromTo('#${id}h${i}',{opacity:0,scale:0},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(th)});`; sfx.push({ t: th, k: 'tick' }); } });
          code += `tl.set('#${id} .st-msg, #${id} .st-hr',{opacity:0},0);`; out(); break; }
        // ---- feelings & games kit (2026-11-24, ep26) ----
        // cards: face-down cards are dealt, flip one by one (2D flip), one gets picked (lifts, the rest dim)
        case 'cards': { const I = b.items, n = I.length; if (n < 1 || n > 4) throw new Error(`${where}: cards needs 1–4 items`);
          box(`<div class="st-cards">${I.map((it, i) => `<div class="st-card" id="${id}k${i}" style="--r:${R2((i - (n - 1) / 2) * 5)}deg">
            <div class="st-cb" id="${id}b${i}"><span>${esc(b.back ?? '?')}</span></div>
            <div class="st-cf" id="${id}f${i}" style="--c:${it.color ?? ['#b8552a', '#5b7398', '#6f8e6b', '#e2a53f'][i % 4]}">${it.icon ? iconSVG(ILLUS, it.icon, 170) : ''}<b>${esc(it.text)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</div></div>`).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.set('#${id} .st-cf',{scaleX:0},0);`;
          let lastF = t;
          I.forEach((it, i) => { const td = t + i * .15, tf = tAt(it, t + .9 + i * .8); lastF = Math.max(lastF, tf);
            code += `tl.fromTo('#${id}k${i}',{opacity:0,y:260,rotation:-25},{opacity:1,y:0,rotation:0,duration:.5,ease:'back.out(1.4)',immediateRender:false},${R2(td)});`;
            if (b.flip !== false) { code += `tl.to('#${id}b${i}',{scaleX:0,duration:.16,ease:'power1.in',immediateRender:false},${R2(tf)});tl.to('#${id}f${i}',{scaleX:1,duration:.2,ease:'back.out(2)',immediateRender:false},${R2(tf + .16)});`;
              if (it.icon) code += drawCode(`#${id}f${i}`, tf + .3, iconSVG(ILLUS, it.icon, 170)); sfx.push({ t: tf, k: 'flip' }); }
            sfx.push({ t: td, k: 'card' }); });
          if (b.pick !== undefined) { const tp = b.pickAt ? +R2(wordT(k, b.pickAt, where)) : lastF + .8;
            code += `tl.to('#${id}k${b.pick}',{y:-46,scale:1.12,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp)});tl.to('#${id}k${b.pick} .st-cf',{boxShadow:'0 0 0 10px #f3c96b, 0 24px 40px rgba(0,0,0,.3)',duration:.35,immediateRender:false},${R2(tp)});`;
            I.forEach((_, i) => { if (i !== b.pick) code += `tl.to('#${id}k${i}',{opacity:.4,scale:.92,duration:.4,immediateRender:false},${R2(tp)});`; });
            sfx.push({ t: tp, k: 'ding' }); }
          out(); break; }
        // meter: half-dial gauge (calm → overloaded); the needle swings to each step's value at its word, the step's text shows underneath
        case 'meter': { const S = b.steps || [{ v: b.v ?? 50 }], s = b.s ?? 1, cols = b.colors || ['#8fae8b', '#c9c27a', '#f3c96b', '#e2a53f', '#d9572b'];
          const arc = (a0, a1, r) => { const p = a => [Math.cos(Math.PI * (1 - a)) * r, -Math.sin(Math.PI * (1 - a)) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${R2(x0)} ${R2(y0)} A${r} ${r} 0 0 1 ${R2(x1)} ${R2(y1)}`; };
          box(`<div class="st-meter">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-260 -270 520 310" width="${520 * s}" height="${310 * s}"><g filter="${P}">
            ${cols.map((c, i) => `<path d="${arc(i / cols.length + .004, (i + 1) / cols.length - .004, 200)}" stroke="${c}" stroke-width="54" fill="none"/>`).join('')}
            ${Array.from({ length: 11 }, (_, i) => `<path d="M0 -150 V-130" stroke="#3a2e28" stroke-width="${i % 5 ? 3 : 6}" transform="rotate(${-90 + i * 18})"/>`).join('')}
            <path d="${arc(0, 1, 236)}" stroke="#3a2e28" stroke-width="5" fill="none"/>
            <g id="${id}n"><path d="M-12 0 L0 -178 L12 0Z" fill="#3a2e28"/></g><circle r="22" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/></g>
            <text x="-200" y="30" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="30" fill="#6f8e6b">${esc(b.low ?? '')}</text>
            <text x="200" y="30" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="30" fill="#b8552a">${esc(b.high ?? '')}</text></svg>
            <div class="st-mvals">${S.map((st2, i) => st2.text ? `<span id="${id}v${i}">${esc(st2.text)}</span>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}n',{svgOrigin:'0 0',rotation:-90},0);`;
          let prevT = null;
          S.forEach((st2, i) => { const ts = tAt(st2, t + .5 + i * 1.4), rot = -90 + Math.max(0, Math.min(100, st2.v)) * 1.8;
            code += `tl.to('#${id}n',{rotation:${R2(rot)},duration:.9,ease:'elastic.out(1,.55)',immediateRender:false},${R2(ts)});`;
            if (st2.text) { code += `tl.fromTo('#${id}v${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ts + .2)});`;
              if (prevT !== null) code += `tl.to('#${id}v${prevT}',{opacity:0,y:-16,duration:.25,immediateRender:false},${R2(ts + .1)});`; prevT = i; }
            sfx.push({ t: ts, k: st2.v >= 85 ? 'buzz' : 'rise' }); });
          out(); break; }
        // announce: loudspeaker with pulsing sound waves + an information screen whose lines come up word by word (station / radio / news)
        case 'announce': { const L = b.lines.map(l => typeof l === 'string' ? { text: l } : l);
          box(`<div class="st-ann"><svg class="st-horn" viewBox="-20 -120 300 240" width="260" height="208"><g filter="${P}">
              <rect x="0" y="-36" width="54" height="72" rx="10" fill="#5b7398" stroke="#3a2e28" stroke-width="5"/><path d="M54 -36 L150 -96 V96 L54 36Z" fill="#8fb3c9" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/>
              ${[0, 1, 2].map(i => `<path class="st-aw" id="${id}w${i}" d="M${180 + i * 30} -${44 + i * 22} Q${210 + i * 36} 0 ${180 + i * 30} ${44 + i * 22}" stroke="#b8552a" stroke-width="9" fill="none" stroke-linecap="round" opacity="0"/>`).join('')}</g></svg>
            <div class="st-ascr">${b.title ? `<h4><i></i>${esc(b.title)}</h4>` : ''}${L.map((l, i) => `<div class="st-al">${String(l.text).split(/\s+/).map((w, q) => `<span id="${id}l${i}_${q}">${esc(w)}</span>`).join(' ')}</div>`).join('')}</div></div>`, b.x ?? 960, b.y ?? 380);
          popIn(); const waves = Math.max(2, Math.round(Math.min(stop, 8) / .6));
          [0, 1, 2].forEach(i => code += `tl.fromTo('#${id}w${i}',{opacity:0},{opacity:1,duration:.3,yoyo:true,repeat:${waves * 2 - 1},ease:'sine.inOut',immediateRender:false},${R2(t + .3 + i * .15)});`);
          if (b.title) code += `tl.fromTo('#${id} h4 i',{opacity:.2},{opacity:1,duration:.4,yoyo:true,repeat:${waves * 2 - 1},immediateRender:false},${R2(t + .2)});`;
          L.forEach((l, i) => { const ws = String(l.text).split(/\s+/), tl0 = tAt(l, t + .9 + i * 1.6), step = Math.min(.18, 1.4 / ws.length);
            ws.forEach((_, q) => code += `tl.fromTo('#${id}l${i}_${q}',{opacity:0},{opacity:1,duration:.12,immediateRender:false},${R2(tl0 + q * step)});`); });
          out(); sfx.push({ t, k: 'dingdong' }); break; }
        // voice: voice-message bubble; ▶ becomes ‖, the waveform fills left → right over "d" seconds, optional transcript under it
        case 'voice': { const nb = 30, dd = b.d ?? 3.5, hs = Array.from({ length: nb }, (_, i) => Math.round(18 + 56 * Math.abs(Math.sin(i * 1.7 + 0.6) * Math.cos(i * .53))));
          box(`<div class="st-voice${b.me ? ' me' : ''}">${b.who ? `<small>${esc(b.who)}</small>` : ''}<div class="st-vrow"><div class="st-vplay"><span id="${id}p">▶</span><span id="${id}q" style="opacity:0">❚❚</span></div>
            <div class="st-vwave">${hs.map((h, i) => `<i id="${id}h${i}" style="height:${h}px"></i>`).join('')}</div><b>${esc(b.dur ?? '0:42')}</b></div>
            ${b.text ? `<div class="st-vtx" id="${id}tx">« ${esc(b.text)} »</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}p',{opacity:0},${R2(t + .5)});tl.set('#${id}q',{opacity:1},${R2(t + .5)});tl.set('#${id}p',{opacity:1},${R2(t + .5 + dd)});tl.set('#${id}q',{opacity:0},${R2(t + .5 + dd)});`;
          hs.forEach((_, i) => code += `tl.to('#${id}h${i}',{backgroundColor:'${b.me ? '#fffaf0' : '#b8552a'}',scaleY:1.25,duration:.12,immediateRender:false},${R2(t + .5 + i * dd / nb)});tl.to('#${id}h${i}',{scaleY:1,duration:.15,immediateRender:false},${R2(t + .62 + i * dd / nb)});`);
          if (b.text) code += `tl.fromTo('#${id}tx',{opacity:0,y:12},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(b.textAt ? wordT(k, b.textAt, where) : t + .9)});`;
          out(); sfx.push({ t, k: 'pop' }, { t: t + .5, k: 'tap' }); break; }
        // karaoke: lyric lines, each word lights up + hops when it is sung; "sync": true = follow the real word times of chunk c from word w
        case 'karaoke': { const L = b.lines.map(l => typeof l === 'string' ? { text: l } : l), fs3 = b.size ?? 76;
          box(`<div class="st-kara">${b.mic !== false ? `<div class="st-kmic">${iconSVG(ILLUS, 'x:microphone', 260)}</div>` : ''}<div class="st-klines">${L.map((l, i) => `<div class="st-kl" id="${id}r${i}" style="font-size:${fs3}px">${String(l.text).split(/\s+/).map((w, q) => `<span class="st-kw" id="${id}w${i}_${q}">${esc(w)}</span>`).join(' ')}</div>`).join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});`; if (b.mic !== false) code += drawCode(`#${id} .st-kmic`, t, iconSVG(ILLUS, 'x:microphone', 260));
          L.forEach((l, i) => { const ws = String(l.text).split(/\s+/), t0 = tAt(l, t + .4 + i * 2.2);
            let times;
            if (l.sync) { const ch = chunks[l.c ?? b.c ?? list[k].c[0]], nw = s2 => s2.toLowerCase().replace(/[^a-zà-ÿœæç0-9']/g, ''); const i0 = Math.max(0, ch.toks.findIndex(x => nw(x.t).includes(nw(l.w ?? ws[0]))));
              times = ws.map((_, q) => ch.toks[i0 + q] ? ch.toks[i0 + q].s : t0 + q * .3); }
            else { const dl = l.d ?? ws.length * .32; times = ws.map((_, q) => t0 + q * dl / ws.length); }
            code += `tl.fromTo('#${id}r${i}',{opacity:0,y:30},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(Math.max(t, t0 - .35))});`;
            if (i) code += `tl.to('#${id}r${i - 1}',{opacity:.35,scale:.8,duration:.3,immediateRender:false},${R2(Math.max(t, t0 - .35))});`;
            times.forEach((tw, q) => code += `tl.to('#${id}w${i}_${q}',{color:'${b.color ?? '#b8552a'}',y:-14,duration:.12,ease:'power2.out',immediateRender:false},${R2(tw)});tl.to('#${id}w${i}_${q}',{y:0,duration:.2,ease:'bounce.out',immediateRender:false},${R2(tw + .12)});`);
            sfx.push({ t: times[0], k: 'tick' }); });
          code += `tl.set('#${id} .st-kl',{opacity:0},0);`; out(); break; }
        // mixed: a heart that cracks into two halves — two feelings at once (doux-amer, partagé), an icon + label on each half
        case 'mixed': { const SEAM = 'L-6 30 L6 12 L-6 -6 L6 -20 Z', HL = 'M0 -32 C0 -40 -8 -56 -24 -56 C-62 -56 -70 0 0 50 ' + SEAM, HR = 'M0 -32 C0 -40 8 -56 24 -56 C62 -56 70 0 0 50 ' + SEAM, s = 3.2, ts = b.splitAt ? +R2(wordT(k, b.splitAt, where)) : t + 1.1;
          const half = (o, side, def) => `<div class="st-mxh" id="${id}${side}"><svg viewBox="-80 -70 160 140" width="${160 * s}" height="${140 * s}"><g filter="${P}"><path d="${side === 'r' ? HR : HL}" fill="${o.color ?? def}" stroke="#3a2e28" stroke-width="3.5" stroke-linejoin="round"/></g></svg>
            <div class="st-mxi ${side}">${iconSVG(ILLUS, o.icon ?? (side === 'l' ? 'x:e-happy' : 'x:e-sad'), 170)}</div><div class="st-mxl ${side}">${esc(o.label ?? '')}</div></div>`;
          box(`<div class="st-mixed">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-mxw" style="width:${160 * s}px;height:${140 * s}px">${half(b.left || {}, 'l', '#e8907e')}${half(b.right || {}, 'r', '#8fb3c9')}</div></div>`, b.x ?? 960, b.y ?? 390);
          popIn(); code += `tl.set('#${id} .st-mxi, #${id} .st-mxl',{opacity:0},0);`;
          code += `tl.to('#${id}l',{x:-46,rotation:-8,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(ts)});tl.to('#${id}r',{x:46,rotation:8,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(ts)});`;
          ['l', 'r'].forEach((sd, q) => { const ti = tAt((sd === 'l' ? b.left : b.right) || {}, ts + .4 + q * .7), ic = iconSVG(ILLUS, ((sd === 'l' ? b.left : b.right) || {}).icon ?? (sd === 'l' ? 'x:e-happy' : 'x:e-sad'), 170);
            code += `tl.to('#${id}${sd} .st-mxi',{opacity:1,duration:.2,immediateRender:false},${R2(ti)});` + drawCode(`#${id}${sd} .st-mxi`, ti, ic);
            code += `tl.fromTo('#${id}${sd} .st-mxl',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .3)});`; sfx.push({ t: ti, k: 'scribble' }); });
          out(); sfx.push({ t, k: 'pop' }, { t: ts, k: 'stamp' }); break; }
        // status: line-status screen (transport / "info trafic" style) — each row comes in, then its status pill stamps on (ok · slow · stop)
        case 'status': { const ST = { ok: ['#6f8e6b', '✓ ' + (b.okText ?? 'normal')], slow: ['#e2a53f', '⚠ ' + (b.slowText ?? 'ralenti')], stop: ['#c8553d', '✗ ' + (b.stopText ?? 'coupé')] };
          box(`<div class="st-status">${b.title ? `<h4>${esc(b.title)}</h4>` : ''}${b.items.map((it, i) => { const [col, lab] = ST[it.state] || ST.ok;
            return `<div class="st-sr" id="${id}r${i}"><span class="st-sb" style="background:${it.color ?? ['#5b7398', '#b8552a', '#8fae8b', '#a27bb0', '#e2a53f'][i % 5]}">${esc(it.line ?? String(i + 1))}</span><span class="st-st">${esc(it.text)}</span><span class="st-sp" id="${id}p${i}" style="background:${col}">${esc(it.label ?? lab)}</span></div>`; }).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-sr, #${id} .st-sp',{opacity:0},0);`;
          b.items.forEach((it, i) => { const ti = tAt(it, t + .6 + i * 1.3);
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:-40},{opacity:1,x:0,duration:.35,immediateRender:false},${R2(ti)});tl.fromTo('#${id}p${i}',{opacity:0,scale:2.2,rotation:-12},{opacity:1,scale:1,rotation:-3,duration:.3,ease:'power3.in',immediateRender:false},${R2(ti + .6)});`;
            sfx.push({ t: ti, k: 'tick' }, { t: ti + .85, k: it.state === 'stop' ? 'buzz' : 'stamp' }); });
          out(); sfx.push({ t, k: 'dingdong' }); break; }
        // notif: a phone lying face down buzzes (shakes), flips over, a notification slides onto its lock screen
        case 'notif': { const nbz = b.buzz ?? 2, tf = b.flipAt ? +R2(wordT(k, b.flipAt, where)) : t + .4 + nbz * .8;
          box(`<div class="st-nphone"><div class="st-nback" id="${id}b"><i></i><i></i><i></i></div><div class="st-nfront" id="${id}f"><div class="st-ntime">${esc(b.time ?? '15:00')}</div>
            <div class="st-ncard" id="${id}c"><div class="st-nh"><span class="st-nic">${esc(b.appIcon ?? '✉')}</span>${esc(b.app ?? 'Mail')}<em>${esc(b.ago ?? 'maintenant')}</em></div>${b.title ? `<b>${esc(b.title)}</b>` : ''}<span>${esc(b.text)}</span></div></div>
            <svg class="st-nbuzz" viewBox="-200 -60 400 120" width="400" height="120">${[-1, 1].map(sd => `<path id="${id}z${sd > 0 ? 'r' : 'l'}" d="M${sd * 150} -30 l${sd * 22} -12 M${sd * 158} 0 l${sd * 26} 0 M${sd * 150} 30 l${sd * 22} 12" stroke="#b8552a" stroke-width="7" stroke-linecap="round" opacity="0"/>`).join('')}</svg></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}f',{scaleX:0},0);tl.set('#${id}c',{opacity:0,y:-60},0);`;
          for (let q = 0; q < nbz; q++) { const tb = t + .4 + q * .8;
            code += `tl.fromTo('#${id} .st-nback',{x:0,rotation:0},{x:6,rotation:1.5,duration:.04,yoyo:true,repeat:9,ease:'none',immediateRender:false},${R2(tb)});tl.set('#${id} .st-nback',{x:0,rotation:0},${R2(tb + .42)});`;
            code += `tl.fromTo('#${id}zl, #${id}zr',{opacity:0},{opacity:1,duration:.2,yoyo:true,repeat:1,immediateRender:false},${R2(tb)});`; sfx.push({ t: tb, k: 'vibrate' }); }
          code += `tl.to('#${id}b',{scaleX:0,duration:.18,ease:'power1.in',immediateRender:false},${R2(tf)});tl.to('#${id}f',{scaleX:1,duration:.22,ease:'back.out(1.8)',immediateRender:false},${R2(tf + .18)});`;
          code += `tl.to('#${id}c',{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tf + .6)});`;
          out(); sfx.push({ t: tf, k: 'flip' }, { t: tf + .6, k: 'pop' }); break; }
        // ---- "a day of feelings" kit (2026-11-24, ep27) ----
        // moodline: the mood of a day as a hand-drawn line chart — each point drops at its word, the line draws to it, a face + label pop
        case 'moodline': { const Pn = b.points, W2 = b.width ?? 1300, H2 = b.height ?? 340, n = Pn.length; if (n < 2 || n > 7) throw new Error(`${where}: moodline needs 2–7 points`);
          const px = i => 80 + i * (W2 - 160) / (n - 1), py = v => H2 - 30 - Math.max(0, Math.min(100, v)) / 100 * (H2 - 90);
          const face = v => v >= 70 ? 'x:e-happy' : v >= 48 ? 'x:e-neutral' : v >= 28 ? 'x:e-worried' : 'x:e-sad';
          box(`<div class="st-mood" style="width:${W2}px">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-mdw" style="width:${W2}px;height:${H2 + 70}px">
            <svg viewBox="0 0 ${W2} ${H2 + 70}" width="${W2}" height="${H2 + 70}" style="position:absolute;inset:0;overflow:visible"><g filter="${P}">
              <rect x="40" y="10" width="${W2 - 80}" height="${(H2 - 40) / 2}" fill="#f3e3c4" opacity=".55"/>${rpaths(RG.line(40, H2 - 30, W2 - 40, H2 - 30, ro({ strokeWidth: 4 })))}
              ${b.high ? `<text x="28" y="40" text-anchor="end" font-family="Nunito" font-weight="800" font-size="26" fill="#b8552a">${esc(b.high)}</text>` : ''}${b.low ? `<text x="28" y="${H2 - 44}" text-anchor="end" font-family="Nunito" font-weight="800" font-size="26" fill="#5b7398">${esc(b.low)}</text>` : ''}
              ${Pn.slice(1).map((p, i) => `<path id="${id}s${i + 1}" d="M${R2(px(i))} ${R2(py(Pn[i].v))} L${R2(px(i + 1))} ${R2(py(p.v))}" pathLength="1" stroke="${b.color ?? '#d9774b'}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}
              ${Pn.map((p, i) => `<g id="${id}d${i}" opacity="0"><circle cx="${R2(px(i))}" cy="${R2(py(p.v))}" r="13" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/></g><text id="${id}x${i}" x="${R2(px(i))}" y="${H2 + 18}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="30" fill="#3a2e28" opacity="0">${esc(p.label ?? '')}</text>`).join('')}</g></svg>
            ${Pn.map((p, i) => `<div class="st-mdi" id="${id}i${i}" style="left:${R2(px(i))}px;top:${R2(py(p.v) - 78)}px">${iconSVG(ILLUS, p.icon ?? face(p.v), 130)}</div>${p.text ? `<div class="st-mdt" id="${id}t${i}" style="left:${R2(px(i))}px;top:${R2(py(p.v) + (p.v >= 50 ? 22 : -150))}px">${esc(p.text)}</div>` : ''}`).join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-mdi, #${id} .st-mdt',{opacity:0},0);`;
          let prev = t;
          Pn.forEach((p, i) => { const ti = Math.max(prev, tAt(p, t + .4 + i * 1.2)); prev = ti + .3;
            if (i) code += `tl.fromTo('#${id}s${i}',{strokeDashoffset:1},{strokeDashoffset:0,duration:.45,ease:'power1.inOut',immediateRender:false},${R2(ti - .2)});`;
            code += `tl.fromTo('#${id}d${i}',{opacity:0},{opacity:1,duration:.2,immediateRender:false},${R2(ti + .2)});tl.fromTo('#${id}x${i}',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}i${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.4,ease:'back.out(2.4)',immediateRender:false},${R2(ti + .25)});` + drawCode(`#${id}i${i}`, ti + .25, iconSVG(ILLUS, p.icon ?? face(p.v), 130), .6);
            if (p.text) code += `tl.fromTo('#${id}t${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .45)});`;
            sfx.push({ t: ti + .2, k: p.v >= 50 ? 'rise' : 'tap' }); });
          out(); sfx.push({ t, k: 'paper' }); break; }
        // letter: a folded note opens (unfolds in two creases), then each handwritten line writes itself at its word; optional "to" header + signature
        case 'letter': { const L = b.lines.map(l => typeof l === 'string' ? { text: l } : l), all = [...(b.to ? [{ text: b.to, cl: 'to' }] : []), ...L, ...(b.sign ? [{ text: b.sign, cl: 'sg' }] : [])];
          box(`<div class="st-letter" style="width:${b.width ?? 720}px;transform:rotate(${b.rot ?? -2}deg)" id="${id}p"><i class="st-crease" style="top:33%"></i><i class="st-crease" style="top:66%"></i>
            ${all.map((l, i) => `<div class="st-ll st-write ${l.cl ?? ''}" id="${id}l${i}">${[...String(l.text)].map(ch => `<span>${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</div>`).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true;
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.fromTo('#${id}p',{scaleY:.08,scaleX:.5,y:120},{scaleY:.36,scaleX:.5,y:60,duration:.35,ease:'power2.out',immediateRender:false},${R2(t)});tl.to('#${id}p',{scaleY:.68,scaleX:1,y:20,duration:.3,ease:'power2.inOut',immediateRender:false},${R2(t + .45)});tl.to('#${id}p',{scaleY:1,y:0,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(t + .8)});`;
          sfx.push({ t, k: 'paper' }, { t: t + .5, k: 'paper' });
          let prevL = t + 1;
          all.forEach((l, i) => { const ti = Math.max(prevL, tAt(l, t + 1.1 + i * 1.3)), nch = [...String(l.text)].length, step = Math.min(.06, 1.6 / nch); prevL = ti + nch * step;
            code += `tl.fromTo('#${id}l${i} span',{opacity:0},{opacity:1,duration:.05,stagger:${R2(step)},immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'scribble' }); });
          out(); break; }
        // unveil: something hidden under a cover (cloche / cloth / box lid) — the cover wobbles (suspense), lifts off at revealAt, the object is drawn, sparkles, label
        case 'unveil': { const tr = b.revealAt ? +R2(wordT(k, b.revealAt, where)) : t + 2, sz = b.size ?? 300, cv = b.cover ?? 'cloche', ic = iconSVG(ILLUS, b.icon, sz);
          const COV = { cloche: `<ellipse cx="0" cy="-6" rx="150" ry="16" fill="#8a847c"/><path d="M-140 -10 C-140 -170 140 -170 140 -10Z" fill="#c9c9cf" stroke="#3a2e28" stroke-width="6"/><path d="M-90 -60 C-80 -110 -40 -130 -10 -134" stroke="#fffaf0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><circle cy="-150" r="16" fill="#8a847c" stroke="#3a2e28" stroke-width="5"/>`,
            drap: `<path d="M-150 -6 C-160 -120 -90 -190 0 -190 C90 -190 160 -120 150 -6 C110 6 90 -10 50 4 C10 16 -20 -8 -60 6 C-100 18 -120 0 -150 -6Z" fill="#b8552a" stroke="#3a2e28" stroke-width="6"/><path d="M-60 -150 C-80 -100 -90 -60 -80 -10 M40 -170 C50 -110 60 -60 50 0" stroke="#8a3f2a" stroke-width="5" fill="none"/>`,
            boite: `<rect x="-140" y="-170" width="280" height="166" rx="10" fill="#c9a77c" stroke="#3a2e28" stroke-width="6"/><path d="M-20 -170 V-4 M20 -170 V-4" stroke="#e8907e" stroke-width="16"/><path d="M-20 -176 C-60 -230 -90 -190 -20 -176 C50 -230 80 -190 20 -176" stroke="#e8907e" stroke-width="10" fill="none"/>` };
          if (!COV[cv]) throw new Error(`${where}: cover ${cv} (have: ${Object.keys(COV).join(', ')})`);
          box(`<div class="st-unv"><div class="st-uob" id="${id}o">${ic}</div><svg class="st-ucv" id="${id}c" viewBox="-170 -240 340 260" width="380" height="290"><g filter="${P}">${COV[cv]}</g></svg>
            <svg class="st-usp" viewBox="-200 -200 400 400" width="400" height="400">${Array.from({ length: 8 }, (_, i) => `<text id="${id}k${i}" x="${R2(Math.cos(i * .785) * 170)}" y="${R2(Math.sin(i * .785) * 150 + 10)}" text-anchor="middle" font-size="${i % 2 ? 34 : 48}" fill="${i % 2 ? '#e2a53f' : '#d9774b'}" opacity="0">★</text>`).join('')}</svg>
            <div class="st-ulb" id="${id}l">${esc(b.label ?? '')}</div></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}o',{opacity:0},0);tl.set('#${id}l',{opacity:0},0);`;
          const wob = Math.max(1, Math.floor((tr - t - .6) / .5));
          if (b.shake !== false && tr - t > 1.2) { code += `tl.fromTo('#${id}c',{rotation:-3},{rotation:3,duration:.25,yoyo:true,repeat:${wob * 2 - 1},ease:'sine.inOut',transformOrigin:'50% 100%',immediateRender:false},${R2(t + .5)});`; for (let q = 0; q < wob; q++) sfx.push({ t: t + .5 + q * .5, k: 'tick' }); }
          code += `tl.to('#${id}c',{y:-340,rotation:${cv === 'drap' ? 25 : -14},opacity:0,duration:.6,ease:'power2.in',immediateRender:false},${R2(tr)});tl.set('#${id}o',{opacity:1},${R2(tr + .1)});` + drawCode(`#${id}o`, tr + .1, ic);
          Array.from({ length: 8 }, (_, i) => code += `tl.fromTo('#${id}k${i}',{opacity:0,scale:.2},{opacity:1,scale:1.2,duration:.35,ease:'back.out(3)',immediateRender:false},${R2(tr + .35 + i * .04)});tl.to('#${id}k${i}',{opacity:0,duration:.5,immediateRender:false},${R2(tr + 1.3 + i * .04)});`);
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tr + .7)});`;
          out(); sfx.push({ t: tr, k: 'whoosh' }, { t: tr + .35, k: 'chime' }); break; }
        // swarm: things arrive from every side and buzz around a centre (too much at once — dépassé, chaos); at orderAt they line up into a numbered list
        case 'swarm': { const I = b.items, n = I.length; if (n < 2 || n > 8) throw new Error(`${where}: swarm needs 2–8 items`);
          const to = b.orderAt ? +R2(wordT(k, b.orderAt, where)) : null, cx = b.center ? 1 : 0;
          const orb = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [Math.cos(a) * 430, Math.sin(a) * 230]; }, lst = i => [260, (i - (n - 1) / 2) * Math.min(110, 560 / n)];
          box(`<div class="st-swarm">${b.center ? `<div class="st-swc" id="${id}c">${iconSVG(ILLUS, b.center.icon, 200)}${b.center.label ? `<b>${esc(b.center.label)}</b>` : ''}</div>` : ''}
            ${b.title ? `<h3 id="${id}h">${esc(b.title)}</h3>` : ''}${I.map((it, i) => `<div class="st-swi" id="${id}i${i}"><em id="${id}n${i}">${i + 1}</em>${it.icon ? iconSVG(ILLUS, it.icon, 90) : ''}${it.text ? `<span>${esc(it.text)}</span>` : ''}</div>`).join('')}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.set('#${id} .st-swi em',{opacity:0,scale:0},0);` + (b.title ? `tl.set('#${id}h',{opacity:0},0);` : '');
          if (cx) code += `tl.fromTo('#${id}c',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(t)});` + drawCode(`#${id}c`, t, iconSVG(ILLUS, b.center.icon, 200));
          const tend = to ?? (end ? +end : OUT);
          I.forEach((it, i) => { const ti = tAt(it, t + .3 + i * .35), [ox, oy] = orb(i), sx = (i % 2 ? 1 : -1) * 1200, sy = ((i * 37) % 5 - 2) * 220;
            code += `tl.fromTo('#${id}i${i}',{x:${sx},y:${sy},rotation:${(i % 3 - 1) * 40},opacity:0},{x:${R2(ox)},y:${R2(oy)},rotation:${(i % 3 - 1) * 8},opacity:1,duration:.55,ease:'power3.out',immediateRender:false},${R2(ti)});`;
            if (it.icon) code += drawCode(`#${id}i${i}`, ti + .2, iconSVG(ILLUS, it.icon, 90), .5);
            const jt = ti + .6, rep = Math.max(1, Math.floor((tend - jt) / .32));
            if (tend - jt > .4) code += `tl.to('#${id}i${i}',{x:${R2(ox + (i % 2 ? 22 : -18))},y:${R2(oy + (i % 3 ? -16 : 18))},rotation:${(i % 3 - 1) * -8},duration:.16,yoyo:true,repeat:${rep * 2 - 1},ease:'sine.inOut',immediateRender:false},${R2(jt)});`;
            sfx.push({ t: ti, k: 'swish' }); });
          if (cx && !to) code += `tl.to('#${id}c',{scale:1.08,duration:.3,yoyo:true,repeat:${Math.max(1, Math.round((tend - t) / .3)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t + .6)});`;
          if (to) { if (cx) code += `tl.to('#${id}c',{x:-330,scale:.8,duration:.6,ease:'power2.inOut',immediateRender:false},${R2(to)});`;
            if (b.title) code += `tl.fromTo('#${id}h',{opacity:0,y:-20},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(to + .3)});`;
            I.forEach((_, i) => { const [lx, ly] = lst(i), ti = to + .15 + i * .18;
              code += `tl.to('#${id}i${i}',{x:${lx},y:${R2(ly)},rotation:0,duration:.5,ease:'back.out(1.4)',immediateRender:false},${R2(ti)});tl.to('#${id}n${i}',{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .4)});`; sfx.push({ t: ti + .4, k: 'tick' }); });
            sfx.push({ t: to, k: 'whoosh' }); }
          out(); break; }
        // window: a building at night; some windows already warm, one lights up at litAt (someone home / waiting for you), optional phone message + label
        case 'window': { const R0 = b.rows ?? 3, C0 = b.cols ?? 4, [lr, lc] = b.lit ?? [1, 2], ww = 96, wh = 116, gx = 46, gy = 50, BW = C0 * ww + (C0 + 1) * gx, BH = R0 * wh + (R0 + 1) * gy + 90;
          const on = new Set((b.others ?? [[0, 0], [2, 3]]).map(([r, c]) => r + ',' + c)), tl0 = b.litAt ? +R2(wordT(k, b.litAt, where)) : t + 1.5;
          const wins2 = []; for (let r = 0; r < R0; r++) for (let c = 0; c < C0; c++) { const x = gx + c * (ww + gx) - BW / 2, y = 60 + gy + r * (wh + gy) - BH; const me = r === lr && c === lc;
            wins2.push(`<g>${rpaths(RG.rectangle(x, y, ww, wh, ro({ fill: on.has(r + ',' + c) ? '#f3c96b' : '#2c3656', fillStyle: 'solid', strokeWidth: 4 })))}${me ? `<g id="${id}w" opacity="0"><rect x="${x - 30}" y="${y - 30}" width="${ww + 60}" height="${wh + 60}" rx="40" fill="#f3c96b" opacity=".35"/><rect x="${x + 3}" y="${y + 3}" width="${ww - 6}" height="${wh - 6}" fill="#ffd77a"/><path d="M${x + ww / 2} ${y} V${y + wh} M${x} ${y + wh / 2} H${x + ww}" stroke="#c99a3f" stroke-width="5"/></g>` : `<path d="M${x + ww / 2} ${y + 4} V${y + wh - 4}" stroke="#3a2e28" stroke-width="3" opacity=".5"/>`}</g>`); }
          const wx = gx + lc * (ww + gx) - BW / 2 + ww / 2, wy = 60 + gy + lr * (wh + gy) - BH + wh / 2;
          box(`<div class="st-win"><svg viewBox="${-BW / 2 - 300} ${-BH - 140} ${BW + 600} ${BH + 160}" width="${BW + 600}" height="${BH + 160}"><g filter="${P}">
            <rect x="${-BW / 2 - 300}" y="${-BH - 140}" width="${BW + 600}" height="${BH + 140}" rx="30" fill="#26304e"/>${[[-380, -BH - 60], [300, -BH - 100], [420, -BH + 40], [-460, -BH + 120], [0, -BH - 110]].map(([x, y], i) => `<text class="st-wst" id="${id}s${i}" x="${x}" y="${y}" font-size="30" fill="#f6eddc" text-anchor="middle">✦</text>`).join('')}
            <circle cx="${BW / 2 + 180}" cy="${-BH - 30}" r="44" fill="#f6eddc"/><circle cx="${BW / 2 + 200}" cy="${-BH - 44}" r="40" fill="#26304e"/>
            ${rpaths(RG.rectangle(-BW / 2, -BH, BW, BH, ro({ fill: '#c98f6a', fillStyle: 'solid', strokeWidth: 5 })))}${rpaths(RG.polygon([[-BW / 2 - 30, -BH], [BW / 2 + 30, -BH], [BW / 2, -BH - 60], [-BW / 2, -BH - 60]], ro({ fill: '#6b4a36', fillStyle: 'solid' })))}
            ${wins2.join('')}${rpaths(RG.rectangle(-50, -110, 100, 110, ro({ fill: '#6b4a36', fillStyle: 'solid', strokeWidth: 4 })))}<rect x="${-BW / 2 - 300}" y="0" width="${BW + 600}" height="20" fill="#8a847c"/></g></svg>
            ${b.msg ? `<div class="st-wmsg" id="${id}m" style="left:${b.msgSide === 'right' ? BW + 330 : 0}px">${esc(b.msg.text ?? b.msg)}</div>` : ''}${b.label ? `<div class="st-wlb st-write" id="${id}l" style="left:${BW + 330}px;top:${wy + BH + 140}px">← ${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          if (b.label) usesCaveat = true;
          popIn(); if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`; if (b.msg) code += `tl.set('#${id}m',{opacity:0},0);`; [0, 1, 2, 3, 4].forEach(i => code += `tl.fromTo('#${id}s${i}',{opacity:.3},{opacity:1,duration:.6,yoyo:true,repeat:${Math.max(1, Math.round(stop / .6)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t + i * .23)});`);
          if (b.msg) { const tm = b.msg.c !== undefined || b.msg.w !== undefined ? tAt(b.msg, t + .6) : t + .6; code += `tl.fromTo('#${id}m',{opacity:0,y:30,scale:.7},{opacity:1,y:0,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tm)});`; sfx.push({ t: tm, k: 'pop' }); }
          code += `tl.fromTo('#${id}w',{opacity:0},{opacity:1,duration:.12,immediateRender:false},${R2(tl0)});tl.to('#${id}w',{opacity:.55,duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(tl0 + .14)});`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,scale:.6},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tl0 + .5)});`;
          out(); sfx.push({ t: tl0, k: 'tap' }, { t: tl0 + .2, k: 'chime' }); break; }
        // call: incoming call screen (avatar + name, rings pulsing, phone shaking) → picked up at acceptAt → call timer counts; optional "endAt"
        case 'call': { const ta = b.acceptAt ? +R2(wordT(k, b.acceptAt, where)) : t + 1.6, te = b.endAt ? +R2(wordT(k, b.endAt, where)) : (end ? +end : OUT);
          box(`<div class="st-call" id="${id}p"><small>${esc(b.sub ?? 'appel entrant…')}</small><small id="${id}tm" style="opacity:0">00:00</small>
            <div class="st-cav"><i id="${id}r0"></i><i id="${id}r1"></i><span style="background:${b.color ?? '#e8907e'}">${b.icon ? iconSVG(ILLUS, b.icon, 150) : esc(b.initial ?? String(b.who ?? '?')[0])}</span></div><b>${esc(b.who ?? '')}</b>
            <div class="st-cbt" id="${id}bt"><span class="no">✆</span><span class="ok" id="${id}ok">✆</span></div><div class="st-cbt" id="${id}hang" style="opacity:0"><span class="no">✆</span></div></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); const rings = Math.max(1, Math.floor((ta - t - .3) / .7));
          for (let q = 0; q < rings; q++) { const tq = t + .3 + q * .7; code += `tl.fromTo(['#${id}r0','#${id}r1'],{scale:1,opacity:.8},{scale:1.7,opacity:0,duration:.65,stagger:.18,immediateRender:false},${R2(tq)});tl.fromTo('#${id}p',{rotation:-2},{rotation:2,duration:.05,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(tq)});tl.set('#${id}p',{rotation:0},${R2(tq + .32)});`; if (q % 2 === 0) sfx.push({ t: tq, k: 'ring' }); }
          code += `tl.to('#${id}ok',{scale:1.3,duration:.15,yoyo:true,repeat:1,immediateRender:false},${R2(ta - .2)});tl.to('#${id}bt',{opacity:0,duration:.2,immediateRender:false},${R2(ta)});tl.to('#${id}hang',{opacity:1,duration:.2,immediateRender:false},${R2(ta + .15)});`
            + `tl.set('#${id} small:first-child',{opacity:0},${R2(ta)});tl.set('#${id}tm',{opacity:1},${R2(ta)});`
            + `(function(){const el=document.getElementById('${id}tm'),o={v:0};tl.fromTo(o,{v:0},{v:${R2(Math.max(1, te - ta))},duration:${R2(Math.max(1, te - ta))},ease:'none',immediateRender:false,onUpdate:()=>{const s=Math.floor(o.v);el.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}},${R2(ta)});})();`;
          if (b.endAt) code += `tl.to('#${id}p',{opacity:.45,scale:.94,duration:.4,immediateRender:false},${R2(te)});`;
          out(); sfx.push({ t: ta, k: 'pop' }); break; }
        // tug: tug of war between two feelings/opinions — the rope and its knot lean toward one side or the other at each step (v −1 … 1)
        case 'tug': { const S2 = b.steps || [{ v: 0 }], side = (o, cl) => `<div class="st-tgs ${cl}" id="${id}${cl}" style="--c:${o.color ?? (cl === 'l' ? '#b8552a' : '#5b7398')}">${o.icon ? iconSVG(ILLUS, o.icon, 130) : ''}<b>${esc(o.label)}</b></div>`;
          box(`<div class="st-tug">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-tgrow">${side(b.left, 'l')}<div class="st-tgmid"><svg viewBox="-500 -80 1000 160" width="${b.width ?? 780}" height="${R2((b.width ?? 780) * .16)}"><g filter="${P}"><path d="M0 40 V76" stroke="#3a2e28" stroke-width="5" stroke-dasharray="8 8"/><g id="${id}rope">
              <path d="M-520 0 C-260 18 260 -18 520 0" stroke="#c9a77c" stroke-width="16" fill="none"/><path d="M-520 0 C-260 18 260 -18 520 0" stroke="#8a6a44" stroke-width="16" fill="none" stroke-dasharray="6 18"/>
              <path d="M0 -8 C-34 -50 -40 -76 -18 -76 C-8 -76 0 -66 0 -60 C0 -66 8 -76 18 -76 C40 -76 34 -50 0 -8Z" fill="${b.knot ?? '#e8907e'}" stroke="#3a2e28" stroke-width="4"/><circle r="14" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/></g></g></svg></div>${side(b.right, 'r')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.fromTo('#${id}l',{x:-200,opacity:0},{x:0,opacity:1,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(t + .2)});tl.fromTo('#${id}r',{x:200,opacity:0},{x:0,opacity:1,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(t + .35)});`;
          code += drawCode(`#${id}l`, t + .3, iconSVG(ILLUS, b.left.icon, 130)) + drawCode(`#${id}r`, t + .45, iconSVG(ILLUS, b.right.icon, 130));
          S2.forEach((s, i) => { const ts = tAt(s, t + .9 + i * 1.6), v = Math.max(-1, Math.min(1, s.v)), dx = v * 170 * (b.width ?? 780) / 1000;
            code += `tl.to('#${id}rope',{x:${R2(v * 170)},duration:.8,ease:'elastic.out(1,.45)',immediateRender:false},${R2(ts)});`
              + `tl.to('#${id}l',{x:${R2(Math.min(0, dx) * .5)},scale:${v < -.2 ? 1.12 : 1},duration:.5,immediateRender:false},${R2(ts)});`
              + `tl.to('#${id}r',{x:${R2(Math.max(0, dx) * .5)},scale:${v > .2 ? 1.12 : 1},duration:.5,immediateRender:false},${R2(ts)});`;
            sfx.push({ t: ts, k: 'swish' }); });
          if (b.wobble !== false) code += `tl.fromTo('#${id}rope path:first-child',{y:0},{y:4,duration:.22,yoyo:true,repeat:${Math.max(1, Math.round(stop / .22)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t + .6)});`;
          out(); break; }
        // pocket: a coat pocket with a folded note in it; at each check the note peeks out, a ✓ and a counter (×1, ×2…) — "still there?"
        case 'pocket': { const CK = b.checks || [{}], n = CK.length;
          box(`<div class="st-pkt"><svg viewBox="-200 -230 400 420" width="400" height="420"><g filter="${P}">
            <path d="M-200 -230 H200 V190 H-200Z" fill="${b.color ?? '#c9a77c'}"/><path d="M-200 -230 H200" stroke="#3a2e28" stroke-width="5"/>
            <g id="${id}n"><path d="M-70 -60 H70 V60 H-70Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="4" transform="rotate(-6)"/><path d="M-50 -30 H40 M-50 -6 H30" stroke="#5b7398" stroke-width="5" transform="rotate(-6)"/></g>
            <path d="M-130 -20 H130 V120 C130 160 -130 160 -130 120Z" fill="${b.color2 ?? '#b08a5c'}" stroke="#3a2e28" stroke-width="5"/><path d="M-116 -6 H116 V116 C116 146 -116 146 -116 116Z" stroke="#f6eddc" stroke-width="3" stroke-dasharray="10 9" fill="none" opacity=".7"/>
            <path d="M-140 -40 H140 V10 C70 30 -70 30 -140 10Z" fill="${b.color2 ?? '#b08a5c'}" stroke="#3a2e28" stroke-width="5"/><circle cy="0" r="12" fill="#6b4a36" stroke="#3a2e28" stroke-width="4"/></g></svg>
            <div class="st-pkc">${CK.map((_, i) => `<span id="${id}c${i}">✓ ×${i + 1}</span>`).join('')}</div>${b.label ? `<div class="st-pkl" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-pkc span',{opacity:0},0);tl.set('#${id}n',{y:70},0);`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(t + .4)});`;
          let pv = t;
          CK.forEach((ck, i) => { const ti = Math.max(pv, tAt(ck, t + .6 + i * 1)); pv = ti + .7;
            code += `tl.to('#${id}n',{y:-30,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti)});tl.to('#${id}n',{y:70,duration:.3,ease:'power2.in',immediateRender:false},${R2(ti + .45)});`
              + `tl.fromTo('#${id}c${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti + .2)});` + (i < n - 1 ? `tl.set('#${id}c${i}',{opacity:0},${R2(Math.max(ti + .5, tAt(CK[i + 1], ti + 1)))});` : '');
            sfx.push({ t: ti, k: 'paper' }, { t: ti + .2, k: 'tick' }); });
          out(); break; }
        case 'hide': (b.ids || []).forEach(n => { const tgt = (st.beats || []).find(x => x.id === n); if (!tgt) throw new Error(`${where}: no beat with id "${n}"`); code += `tl.to('[id^="${tgt._el}"]',{opacity:0,duration:.35,immediateRender:false},${t});`; }); break;
      }
    });
    html += `<div class="st-page" id="st${k}">
      <div class="st-cam" id="st${k}cam">${placeHTML(st.place || 'papier', k)}${bgFx}
      <svg class="st-cast" viewBox="0 0 1920 1080" width="1920" height="1080" style="position:absolute;inset:0">${cast.map(c => castSVG(c, ctx, k)).join('')}${svgFx}</svg>
      ${fx}</div>
      <div class="st-frame"></div>${st.tag ? `<div class="st-tag">${st.tag.includes('|') ? `<b>${esc(st.tag.split('|')[0])}</b> · ${esc(st.tag.split('|')[1])}` : esc(st.tag)}</div>` : ''}
    </div>`;
    boils.push([IN, OUT, k]);
    js += `tl.set('${R}cam',{transformOrigin:'0px 0px',scale:1,x:0,y:0},0);tl.set('${R}',{opacity:1},${R2(IN)});tl.set('${R}',{opacity:0},${R2(OUT)});`
      + `Array.from(document.querySelectorAll('${R} .st-lay')).forEach(l=>{const kk=+l.dataset.k;if(kk)tl.fromTo(l,{x:0},{x:-60*kk,duration:${R2(OUT - IN)},ease:'none',immediateRender:false},${IN});});`
      + (st.tag ? `tl.fromTo('${R} .st-tag',{y:-120},{y:0,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(IN + .2)});` : '') + code;
  });
  wins.forEach((w, i) => { if (i && w.s < wins[i - 1].e) throw new Error(`story ${w.k} overlaps story ${wins[i - 1].k} — merge them or move one`); });
  html = `<div id="story" data-layout-ignore>${html}</div>`;
  js = `
    // ---- story cutaways (tools/story.mjs) ----
    (function(){
      ${js}
      // hand-drawn "boil": every box on the page re-poses by ~1px every 0.1 s (seeded, a pure function of the time → seek-safe)
      const bels=${JSON.stringify(boils)}.map(([s,e,k])=>[s,e,Array.from(document.querySelectorAll('#st'+k+' .st-bo'))]).filter(x=>x[2].length);
      if(bels.length){
        const hh=(n,sd)=>{const x=Math.sin(n*127.1+sd*311.7)*43758.5453;return (x-Math.floor(x))*2-1;};
        const prev=tl.eventCallback('onUpdate');
        tl.eventCallback('onUpdate',function(){ if(prev) prev.apply(this,arguments); const t=tl.time(), q=Math.floor(t*10);
          bels.forEach(([s,e,els])=>{ if(t<s-.2||t>e+.2) return; els.forEach((el,i)=>gsap.set(el,{x:hh(q*3+i*97,7)*1.4,y:hh(q*3+1+i*97,7)*1.4,rotation:hh(q*3+2+i*97,7)*.5})); }); });
      }
    })();`;
  if (html.includes('Caveat')) usesCaveat = true;
  const css = `${usesCaveat ? `
    @font-face{font-family:"Caveat";src:url(data:font/woff2;base64,${fs.readFileSync(CAVEAT).toString('base64')}) format("woff2");font-weight:700;font-display:block}` : ''}
    #story{position:absolute;inset:0;pointer-events:none}
    .st-page{position:absolute;inset:0;opacity:0;overflow:hidden;background:#f6eddc}
    .st-frame{position:absolute;inset:18px;border:6px solid #3a2e28;border-radius:22px;box-shadow:inset 0 0 0 10px #f6eddc, inset 0 0 120px rgba(120,80,40,.3)}
    .st-tag{position:absolute;left:60px;top:46px;padding:10px 26px;background:#fffaf0;border:3px solid #3a2e28;border-radius:14px;font:600 34px Nunito;color:#3a2e28;transform:rotate(-2deg)}
    .st-tag b{color:#b8552a;font-family:"Playfair Display";font-weight:700}
    .st-box{position:absolute;transform:translate(-50%,-50%)}
    .st-in{opacity:0;display:flex;flex-direction:column;align-items:center;gap:8px}
    .st-glyph{font-family:"Nunito";font-weight:800;line-height:1}
    .st-title{font:700 96px "Playfair Display";color:#3a2e28;text-align:center;white-space:nowrap}
    .st-text{font-family:Nunito;font-weight:800;text-align:center;max-width:1500px;line-height:1.2}
    .st-w{display:inline-block;opacity:0;position:relative}
    .st-title,.st-text{isolation:isolate}
    .st-mk{position:absolute;left:-.08em;right:-.08em;bottom:.1em;height:.42em;background:#f3c96b;opacity:.8;z-index:-1;transform-origin:0 50%;transform:scaleX(0);border-radius:.25em .1em .3em .12em}
    .st-rf{position:absolute;left:-6px;top:-6px;width:calc(100% + 12px);height:calc(100% + 12px);z-index:-1;overflow:visible}
    .st-lic{display:inline-flex}
    .st-write{font-family:"Caveat",cursive;font-weight:700;white-space:nowrap;line-height:1.15}
    .st-write span{display:inline-block;opacity:0}
    .st-flap{display:flex;flex-direction:column;gap:10px;padding:22px 26px;background:#2f3440;border-radius:18px;box-shadow:6px 8px 0 rgba(58,46,40,.25)}
    .st-flap h4{margin:0 0 4px;font:800 30px Nunito;color:#f3c96b;letter-spacing:5px}
    .st-fr{display:flex;gap:6px}
    .st-fc{position:relative;display:inline-block;width:56px;height:80px;background:#1f232c;border-radius:8px;font:800 58px Nunito;color:#f6eddc}
    .st-fc b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800}
    .st-fc::after{content:"";position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(0,0,0,.5)}
    .st-wheel{display:flex;font-family:"Playfair Display";font-weight:700;color:#b8552a;line-height:1.1}
    .st-wc{display:inline-block;height:1.1em;overflow:hidden}
    .st-ws{display:flex;flex-direction:column}
    .st-ws b{display:block;height:1.1em;font-weight:700;text-align:center}
    .st-wx{display:inline-block;min-width:.28em;text-align:center}
    .st-wlab{font:800 40px Nunito;color:#3a2e28}
    .st-ul{margin-top:-6px}
    .st-sub{font:700 40px Nunito;color:#5b7398;opacity:0}
    .st-note{position:relative;isolation:isolate;padding:30px 34px 26px;max-width:420px;font:800 36px Nunito;color:#3a2e28;text-align:center}
    .st-note i{position:absolute;left:50%;top:-12px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#b8552a;border:3px solid #3a2e28}
    .st-stamp{position:relative;isolation:isolate;white-space:nowrap;padding:14px 38px;font:900 64px Nunito;letter-spacing:2px;text-transform:uppercase}
    .st-say{max-width:460px;padding:22px 32px;font:800 36px Nunito;color:#3a2e28;text-align:center;position:relative;isolation:isolate}
    .st-say.whisper{color:#5a4680;font-style:italic}
    .st-badge{position:relative;isolation:isolate;padding:16px 22px 14px}
    .st-badge div{font:800 34px Nunito;color:#3a2e28}
    .st-list{position:relative;isolation:isolate;align-items:flex-start;padding:26px 44px;gap:14px}
    .st-list h3{margin:0 0 4px;font:700 50px "Playfair Display";color:#b8552a}
    .st-li{display:flex;align-items:center;gap:18px;font:800 42px Nunito;color:#3a2e28;opacity:0}
    .st-vsrow{display:flex;align-items:center;gap:60px}
    .st-vs{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;padding:22px 32px;font:800 44px Nunito;color:#3a2e28;opacity:0}
    .st-vsmid{font:900 110px "Playfair Display";color:#b8552a;opacity:0}
    .st-maptitle{font:700 46px "Playfair Display";color:#3a2e28;margin-top:-16px}
    .st-count{position:relative;width:420px;height:200px}
    .st-count span{position:absolute;left:0;right:0;text-align:center;top:30px;font-family:"Playfair Display";font-weight:700;color:#b8552a;opacity:0}
    .st-bars{position:relative;isolation:isolate;padding:26px 44px}
    .st-bars h3{margin:0 0 10px;font:700 46px "Playfair Display";color:#3a2e28;text-align:center}
    .st-barrow{display:flex;align-items:flex-end;gap:40px;height:360px}
    .st-bar{display:flex;flex-direction:column;align-items:center;gap:8px;font:800 30px Nunito;color:#3a2e28}
    .st-bv{position:relative;isolation:isolate;width:110px}
    .st-batt{display:flex;flex-direction:column;align-items:center;font:800 36px Nunito;color:#3a2e28}
    .st-dreamin{position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center;gap:10px}
    .st-dreamlab{position:absolute;left:50%;top:-10px;transform:translateX(-50%);padding:8px 26px;background:#8fae8b;border-radius:12px;font:800 32px Nunito;color:#fffaf0;white-space:nowrap}
    .st-cam{position:absolute;inset:0;transform-origin:0 0}
    .st-full{position:absolute;inset:0;overflow:hidden;opacity:0} .st-full img{width:100%;height:100%;object-fit:cover;display:block}
    .st-full::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(58,40,24,.35))}
    .st-ph{position:relative;display:flex;flex-direction:column;align-items:center}
    .st-ph.print,.st-ph.polaroid{background:#fffaf0;padding:16px 16px 18px;border-radius:4px;box-shadow:0 18px 34px rgba(0,0,0,.3)}
    .st-ph.polaroid{padding-bottom:12px}
    .st-phf{overflow:hidden;background:#d9c7a4} .st-phf img{display:block;object-fit:cover;transform-origin:50% 50%}
    .st-tape{position:absolute;left:50%;top:-20px;width:140px;height:38px;margin-left:-70px;background:#f3c96bc8;transform:rotate(-3deg)}
    .st-ph.cut .st-tape{display:none}
    .st-phcap{margin-top:10px;font:800 34px Nunito;color:#3a2e28;text-align:center;opacity:0}
    .st-ph.polaroid .st-phcap{font:700 50px Caveat,cursive;margin-top:4px}
    .st-ph.cut .st-phcap{background:#fffaf0;padding:8px 20px 10px;border-radius:12px;box-shadow:0 6px 0 rgba(0,0,0,.1)}
    .st-phcap small{display:block;font:700 26px Nunito;color:#5b7398}
    .st-label{padding:10px 26px 12px;background:#fffaf0;border:4px solid var(--c);border-radius:14px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 8px 0 rgba(58,46,40,.18);text-align:center}
    .st-label small{display:block;font:700 26px Nunito;color:#5b7398}
    .st-def{position:relative;isolation:isolate;padding:34px 56px 36px;min-width:680px;max-width:1100px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
    .st-dh{display:flex;align-items:baseline;gap:22px} .st-dw{position:relative;isolation:isolate;font:700 86px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-dh em{font:italic 700 34px Nunito;color:#b8552a} .st-dipa{font:600 32px Nunito;color:#8a7a68}
    .st-dd{font:800 46px Nunito;color:#3a2e28;line-height:1.25} .st-den{font:700 34px Nunito;color:#5b7398;opacity:0}
    .st-dex{font:italic 700 36px Nunito;color:#6b4a36;opacity:0;border-left:6px solid #f3c96b;padding-left:18px}
    .st-flow{display:flex;align-items:center;gap:6px}
    .st-fi{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;gap:6px;padding:20px 26px;max-width:340px;font-family:Nunito;font-weight:800;color:#3a2e28;text-align:center;line-height:1.15;opacity:0}
    .st-quote{position:relative;max-width:1400px;text-align:center;font:italic 700 72px "Playfair Display";color:#3a2e28;line-height:1.25}
    .st-qt{isolation:isolate} .st-qm{display:inline-block;color:#b8552a;font-size:1.3em;opacity:0;margin:0 .15em}
    .st-qby{font:800 38px Nunito;color:#5b7398;margin-top:14px;opacity:0}
    .st-rc{width:560px;padding:30px 40px 46px;background:#fffdf6;box-shadow:0 18px 30px rgba(0,0,0,.22);font:700 36px "Courier New",monospace;color:#3a2e28;
      -webkit-mask:linear-gradient(#000,#000) top/100% calc(100% - 18px) no-repeat,conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/36px 18px repeat-x}
    .st-rc h4{margin:0;text-align:center;font:800 38px "Courier New",monospace;letter-spacing:4px} .st-rc hr{border:0;border-top:4px dashed #b9ab98;margin:16px 0}
    .st-rl{position:relative;display:flex;justify-content:space-between;gap:20px;padding:6px 0;opacity:0} .st-rl.tot{font-size:42px;font-weight:900}
    .st-rl.hand{font:700 56px Caveat,cursive;color:#b8552a;justify-content:flex-start}
    .st-rs{position:absolute;left:-8px;right:-8px;top:50%;height:6px;background:#b8552a;border-radius:4px;transform-origin:0 50%;transform:scaleX(0)}
    .st-phone{width:560px;padding:26px 22px;background:#2f3440;border-radius:56px;box-shadow:0 20px 40px rgba(0,0,0,.3);display:flex;flex-direction:column}
    .st-pt{margin:4px 10px 12px;padding-bottom:12px;border-bottom:3px solid #4a5060;font:800 32px Nunito;color:#f6eddc;text-align:center}
    .st-pm{flex:1;min-height:300px;background:#f6eddc;border-radius:30px;padding:22px 20px;display:flex;flex-direction:column;gap:22px;overflow:hidden}
    .st-msg{position:relative;align-self:flex-start;max-width:86%;opacity:0} .st-msg small{display:block;font:800 22px Nunito;color:#8a7a68;margin:0 0 4px 12px}
    .st-msg span{display:block;padding:14px 22px;background:#fffaf0;border:3px solid #c9b48e;border-radius:24px 24px 24px 6px;font:700 30px Nunito;color:#3a2e28;line-height:1.2}
    .st-msg.me{align-self:flex-end} .st-msg.me span{background:#d9774b;border-color:#b8552a;color:#fffaf0;border-radius:24px 24px 6px 24px}
    .st-hr{position:absolute;right:14px;bottom:-20px;padding:3px 14px;background:#fffaf0;border:3px solid #e8907e;border-radius:20px;font:900 24px Nunito;font-style:normal;color:#d9572b;opacity:0}
    .st-cards{display:flex;gap:40px;align-items:center}
    .st-card{position:relative;width:300px;height:430px;transform:rotate(var(--r))}
    .st-cb,.st-cf{position:absolute;inset:0;border-radius:22px;border:5px solid #3a2e28;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-shadow:0 14px 24px rgba(0,0,0,.2)}
    .st-cb{background:repeating-linear-gradient(45deg,#b8552a 0 18px,#c96a3e 18px 36px)} .st-cb span{width:140px;height:140px;border-radius:50%;background:#fffaf0;border:5px solid #3a2e28;display:flex;align-items:center;justify-content:center;font:900 90px "Playfair Display";color:#b8552a}
    .st-cf{background:#fffaf0;padding:20px;text-align:center} .st-cf::before{content:"";position:absolute;inset:12px;border:3px dashed var(--c);border-radius:14px;opacity:.6}
    .st-cf b{font:700 54px "Playfair Display";color:var(--c);line-height:1.05} .st-cf small{font:800 28px Nunito;color:#6b5a4c}
    .st-meter{display:flex;flex-direction:column;align-items:center} .st-meter h3{margin:0 0 8px;font:700 50px "Playfair Display";color:#3a2e28}
    .st-mvals{position:relative;height:70px;width:900px;margin-top:6px} .st-mvals span{position:absolute;left:0;right:0;text-align:center;font:800 48px Nunito;color:#b8552a;opacity:0}
    .st-ann{display:flex;align-items:center;gap:20px}
    .st-ascr{min-width:640px;max-width:960px;padding:24px 34px 28px;background:#24314d;border:6px solid #3a2e28;border-radius:20px;box-shadow:0 16px 0 rgba(58,46,40,.2)}
    .st-ascr h4{display:flex;align-items:center;gap:14px;margin:0 0 12px;font:800 30px Nunito;color:#f3c96b;letter-spacing:4px;text-transform:uppercase}
    .st-ascr h4 i{width:18px;height:18px;border-radius:50%;background:#e2a53f}
    .st-al{font:800 44px Nunito;color:#f6eddc;line-height:1.3;white-space:nowrap} .st-al span{opacity:0}
    .st-voice{display:flex;flex-direction:column;gap:6px;padding:22px 30px;background:#fffaf0;border:4px solid #c9b48e;border-radius:40px 40px 40px 10px;box-shadow:0 12px 0 rgba(58,46,40,.15);max-width:900px}
    .st-voice.me{background:#d9774b;border-color:#b8552a;border-radius:40px 40px 10px 40px} .st-voice small{font:800 26px Nunito;color:#8a7a68;margin-left:8px} .st-voice.me small{color:#fffaf0}
    .st-vrow{display:flex;align-items:center;gap:22px} .st-vrow b{font:800 32px Nunito;color:#6b5a4c} .st-voice.me .st-vrow b{color:#fffaf0}
    .st-vplay{position:relative;width:84px;height:84px;border-radius:50%;background:#b8552a;color:#fffaf0;font:900 36px Nunito} .st-voice.me .st-vplay{background:#fffaf0;color:#b8552a}
    .st-vplay span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
    .st-vwave{display:flex;align-items:center;gap:6px;height:90px} .st-vwave i{display:block;width:9px;border-radius:5px;background:#c9b48e} .st-voice.me .st-vwave i{background:#f3b48f}
    .st-vtx{font:italic 700 36px Nunito;color:#3a2e28;opacity:0;padding:4px 8px} .st-voice.me .st-vtx{color:#fffaf0}
    .st-kara{display:flex;align-items:center;gap:30px} .st-klines{display:flex;flex-direction:column;align-items:center;gap:14px}
    .st-kl{font-family:"Playfair Display";font-weight:700;color:#b9ab98;white-space:nowrap;transform-origin:50% 100%} .st-kw{display:inline-block}
    .st-mixed{display:flex;flex-direction:column;align-items:center;gap:30px} .st-mixed h3{margin:0;font:700 56px "Playfair Display";color:#3a2e28}
    .st-mxw{position:relative} .st-mxh{position:absolute;inset:0} .st-mxh svg{position:absolute;inset:0}
    .st-mxi{position:absolute;top:24%} .st-mxi.l{left:16%} .st-mxi.r{right:16%}
    .st-mxl{position:absolute;top:104%;padding:8px 22px;background:#fffaf0;border:3px solid #3a2e28;border-radius:14px;font:800 38px Nunito;color:#3a2e28;white-space:nowrap} .st-mxl.l{right:56%} .st-mxl.r{left:56%}
    .st-status{min-width:820px;padding:26px 32px;background:#24314d;border:6px solid #3a2e28;border-radius:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 16px 0 rgba(58,46,40,.2)}
    .st-status h4{margin:0 0 4px;font:800 32px Nunito;color:#f3c96b;letter-spacing:4px;text-transform:uppercase}
    .st-sr{display:flex;align-items:center;gap:22px;padding:12px 16px;background:#30406a;border-radius:14px}
    .st-sb{min-width:66px;height:66px;padding:0 12px;border-radius:14px;display:flex;align-items:center;justify-content:center;font:900 34px Nunito;color:#fffaf0;border:3px solid #fffaf0}
    .st-st{flex:1;font:800 40px Nunito;color:#f6eddc;white-space:nowrap} .st-sp{padding:8px 20px;border-radius:12px;font:900 30px Nunito;color:#fffaf0;white-space:nowrap;border:3px solid #fffaf0}
    .st-nphone{position:relative;width:360px;height:640px} .st-nbuzz{position:absolute;left:-20px;top:260px}
    .st-nback,.st-nfront{position:absolute;inset:0;border-radius:52px;border:6px solid #3a2e28;box-shadow:0 20px 34px rgba(0,0,0,.28)}
    .st-nback{background:#4a5060} .st-nback i{position:absolute;left:34px;width:44px;height:44px;border-radius:50%;background:#2f3440;border:4px solid #6a7080} .st-nback i:nth-child(1){top:34px} .st-nback i:nth-child(2){top:88px} .st-nback i:nth-child(3){top:34px;left:88px;width:24px;height:24px}
    .st-nfront{background:linear-gradient(#5b7398,#a7bfd6);padding:60px 18px;display:flex;flex-direction:column;align-items:center;gap:30px}
    .st-ntime{font:300 96px Nunito;color:#fffaf0;letter-spacing:2px}
    .st-ncard{width:100%;padding:16px 18px;background:rgba(255,250,240,.95);border-radius:22px;display:flex;flex-direction:column;gap:4px;font:700 26px Nunito;color:#3a2e28;line-height:1.2}
    .st-ncard b{font:800 28px Nunito} .st-nh{display:flex;align-items:center;gap:10px;font:800 20px Nunito;color:#6b5a4c;text-transform:uppercase;letter-spacing:1px}
    .st-nh em{margin-left:auto;font-style:normal;text-transform:none;letter-spacing:0} .st-nic{width:34px;height:34px;border-radius:9px;background:#b8552a;color:#fffaf0;display:flex;align-items:center;justify-content:center;font-size:20px}
    .st-lab{padding:8px 24px;background:#fffaf0;border:3px solid #c9b48e;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-mood{display:flex;flex-direction:column;align-items:center} .st-mood h3{margin:0 0 6px;font:700 52px "Playfair Display";color:#3a2e28}
    .st-mdw{position:relative} .st-mdi{position:absolute;transform:translate(-50%,-50%)} .st-mdt{position:absolute;transform:translateX(-50%);padding:6px 18px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-letter{position:relative;padding:50px 60px 54px;background:#fffdf6;border-radius:6px;box-shadow:0 18px 30px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:10px;transform-origin:50% 0%;
      background-image:repeating-linear-gradient(#fffdf6 0 58px,#dfe6ee 58px 61px)}
    .st-crease{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,rgba(120,90,60,.25),transparent)}
    .st-ll{font-size:56px;color:#2f4d7a;white-space:normal;line-height:1.05} .st-ll.to{color:#3a2e28} .st-ll.sg{align-self:flex-end;color:#b8552a}
    .st-ll span{display:inline-block}
    .st-unv{position:relative;width:420px;height:400px;display:flex;align-items:flex-end;justify-content:center}
    .st-uob{position:absolute;left:50%;bottom:40px;transform:translateX(-50%)} .st-ucv{position:absolute;left:20px;bottom:0} .st-usp{position:absolute;left:10px;top:0}
    .st-ulb{position:absolute;left:50%;top:104%;transform:translateX(-50%);padding:8px 26px;background:#fffaf0;border:3px solid #3a2e28;border-radius:14px;font:800 42px Nunito;color:#3a2e28;white-space:nowrap}
    .st-swarm{position:relative;width:1300px;height:640px} .st-swarm h3{position:absolute;left:760px;top:-10px;margin:0;font:700 50px "Playfair Display";color:#b8552a;white-space:nowrap}
    .st-swc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center} .st-swc b{font:800 40px Nunito;color:#3a2e28}
    .st-swi{position:absolute;left:50%;top:50%;margin:-40px 0 0 -40px;display:flex;align-items:center;gap:12px;padding:10px 22px 10px 12px;background:#fffaf0;border:4px solid #3a2e28;border-radius:16px;box-shadow:0 8px 0 rgba(58,46,40,.15);font:800 36px Nunito;color:#3a2e28;white-space:nowrap;opacity:0}
    .st-swi em{width:46px;height:46px;border-radius:50%;background:#b8552a;color:#fffaf0;font:900 28px Nunito;font-style:normal;display:flex;align-items:center;justify-content:center}
    .st-win{position:relative} .st-wmsg{position:absolute;bottom:60px;padding:16px 26px;background:#d9774b;border:4px solid #b8552a;border-radius:26px 26px 26px 6px;font:800 34px Nunito;color:#fffaf0;white-space:nowrap}
    .st-wlb{position:absolute;transform:translateY(-50%);white-space:nowrap;font-size:64px;color:#f3c96b;text-shadow:0 3px 0 #26304e}
    .st-call{position:relative;width:420px;height:720px;padding:70px 30px 50px;border-radius:60px;border:8px solid #3a2e28;background:linear-gradient(#3b4a6e,#6f86a8);box-shadow:0 22px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;gap:22px}
    .st-call small{position:absolute;top:70px;font:700 34px Nunito;color:#dfe8f2}
    .st-cav{position:relative;margin-top:90px;width:210px;height:210px} .st-cav span{position:absolute;inset:0;border-radius:50%;border:6px solid #fffaf0;display:flex;align-items:center;justify-content:center;font:700 110px "Playfair Display";color:#fffaf0;overflow:hidden}
    .st-cav i{position:absolute;inset:0;border-radius:50%;border:6px solid #fffaf0;opacity:0}
    .st-call b{font:800 48px Nunito;color:#fffaf0;white-space:nowrap}
    .st-cbt{position:absolute;bottom:60px;left:0;right:0;display:flex;justify-content:center;gap:110px}
    .st-cbt span{width:100px;height:100px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 54px Nunito;color:#fffaf0;border:4px solid #fffaf0} .st-cbt .no{background:#c8553d;transform:rotate(135deg)} .st-cbt .ok{background:#6f8e6b}
    .st-tug{display:flex;flex-direction:column;align-items:center;gap:20px} .st-tug h3{margin:0;font:700 56px "Playfair Display";color:#3a2e28}
    .st-tgrow{display:flex;align-items:center} .st-tgmid{margin:0 -40px}
    .st-tgs{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 26px;background:#fffaf0;border:5px solid var(--c);border-radius:20px;box-shadow:0 10px 0 rgba(58,46,40,.15)}
    .st-tgs b{font:800 42px Nunito;color:var(--c);white-space:nowrap}
    .st-pkt{position:relative;display:flex;flex-direction:column;align-items:center} .st-pkt svg{border-radius:26px;border:6px solid #3a2e28;overflow:hidden}
    .st-pkc{position:absolute;right:-170px;top:40px;width:200px;height:90px} .st-pkc span{position:absolute;left:0;font:900 64px Nunito;color:#6f8e6b;white-space:nowrap}
    .st-pkl{margin-top:16px;padding:8px 24px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 38px Nunito;color:#3a2e28;white-space:nowrap}`;
  return { html, css, js, sfx, wins };
}
function faceCode(C, face, t) {
  const on = FACES[face]; if (!on) throw new Error(`face "${face}" (have: ${Object.keys(FACES).join(', ')})`);
  return ALL_F.map(g => `tl.set('${C} .${g}',{opacity:${on.includes(g) ? 1 : 0}},${R2(t)});`).join('');
}
