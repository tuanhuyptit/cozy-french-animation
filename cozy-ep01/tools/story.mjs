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
  // Radio ep11 (sommet kit) — also used by radio/tools/explain.mjs
  coureur: `<g fill="none"><path d="M-2 6 L10 16 L4 32" stroke="#3f557a" stroke-width="8"/><path d="M-2 6 L-12 18 L-28 16" stroke="#3f557a" stroke-width="8"/><path d="M5 -14 L-2 6" stroke="#c8553d" stroke-width="17"/><path d="M6 -12 L20 -4 L29 -12 M3 -12 L-12 -8 L-16 4" stroke="#e7b9a2" stroke-width="6"/></g><circle cx="11" cy="-28" r="9.5" fill="#f2d3b8"/><path d="M2 -30 C2 -42 20 -42 21 -30Z" fill="#4f7f86"/><path d="M-38 -14 H-24 M-40 -2 H-28" stroke="#8a7a6c" stroke-width="3" fill="none"/>`,
  nuage: `<path d="M-24 10 C-40 10 -40 -12 -24 -12 C-22 -32 8 -34 12 -16 C32 -22 40 8 22 10Z" fill="#cfd8e0"/><path d="M-18 20 V32 M-23 23 L-13 29 M-13 23 L-23 29 M4 20 V32 M-1 23 L9 29 M9 23 L-1 29" stroke="#8fb3c9" stroke-width="3" fill="none"/>`,
  livre: `<path d="M0 -18 C-10 -28 -28 -28 -36 -24 V22 C-28 18 -10 18 0 28 C10 18 28 18 36 22 V-24 C28 -28 10 -28 0 -18Z" fill="#fffaf0"/><path d="M0 -18 V28" fill="none"/><path d="M-28 -12 C-20 -14 -14 -12 -8 -8 M-28 0 C-20 -2 -14 0 -8 4 M8 -8 C14 -12 20 -14 28 -12 M8 4 C14 0 20 -2 28 0" stroke="#8fb3c9" stroke-width="3.5" fill="none"/>`,
  lettre: `<rect x="-34" y="-22" width="68" height="46" rx="5" fill="#fffaf0"/><path d="M-34 -18 L0 10 L34 -18" fill="none"/><circle cy="8" r="8" fill="#d9774b"/>`,
  telephone: `<rect x="-19" y="-36" width="38" height="72" rx="8" fill="#3a2e28"/><rect x="-14" y="-28" width="28" height="52" rx="3" fill="#cfe2ea"/><circle cy="30" r="2.5" fill="#fffaf0"/><path d="M0 8 C-14 -2 -10 -14 -4 -13 C-1 -13 0 -9 0 -8 C0 -9 1 -13 4 -13 C10 -14 14 -2 0 8Z" fill="#c8553d" stroke="none"/>`,
  coupe: `<path d="M-20 -30 H20 V-10 C20 6 10 14 0 14 C-10 14 -20 6 -20 -10Z" fill="#f3c96b"/><path d="M-20 -24 H-34 C-34 -8 -26 -2 -18 -2 M20 -24 H34 C34 -8 26 -2 18 -2" fill="none" stroke-width="4"/><path d="M-4 14 H4 V24 H-4Z" fill="#e2a53f"/><rect x="-16" y="24" width="32" height="9" rx="2" fill="#8a5e42"/>`,
  montagne: `<path d="M-38 28 L-8 -26 L8 0 L16 -12 L38 28Z" fill="#8b9d98"/><path d="M-8 -26 L-18 -8 L-9 -12 L-2 -6 L3 -8Z" fill="#fffaf0"/><path d="M-8 -26 V-40 L8 -35 L-8 -30" fill="#d9774b"/>`,
  maison: `<path d="M-26 -4 V30 H26 V-4" fill="#f6e3c4"/><path d="M-35 0 L0 -32 L35 0 L28 4 L0 -21 L-28 4Z" fill="#b8552a"/><rect x="-7" y="8" width="14" height="22" fill="#4f7f86"/>`,
  ordinateur: `<rect x="-28" y="-26" width="56" height="40" rx="4" fill="#3a2e28"/><rect x="-23" y="-21" width="46" height="30" fill="#cfe2ea"/><path d="M-36 16 H36 L32 26 H-32Z" fill="#a8a8b0"/><path d="M-14 -12 H8 M-14 -4 H14" stroke="#5b7398" stroke-width="3.5"/>`,
  boussole: `<circle r="33" fill="#fffaf0" stroke-width="4"/><path d="M0 -24 V-28 M0 24 V28 M24 0 H28 M-24 0 H-28" stroke-width="4"/><g transform="rotate(28)"><path d="M0 -22 L7 0 H-7Z" fill="#c8553d"/><path d="M0 22 L7 0 H-7Z" fill="#8fb3c9"/></g>`,
  amis: `<path d="M-34 30 C-34 8 -2 8 -2 30Z" fill="#8fae8b"/><circle cx="-18" cy="-6" r="13" fill="#f2d3b8"/><path d="M-32 -8 C-32 -28 -4 -28 -4 -8 C-12 -16 -22 -16 -32 -8Z" fill="#6b4a36"/><path d="M4 30 C4 8 36 8 36 30Z" fill="#d9774b"/><circle cx="20" cy="-6" r="13" fill="#e7b9a2"/><path d="M6 -8 C6 -28 34 -28 34 -8 C26 -16 16 -16 6 -8Z" fill="#3a2e28"/>`,
  lit: `<path d="M-36 -20 V26 M36 2 V26" stroke-width="5"/><rect x="-34" y="4" width="70" height="14" rx="3" fill="#8fb3c9"/><rect x="-30" y="-8" width="22" height="13" rx="6" fill="#fffaf0"/><path d="M-6 4 C-4 -10 32 -10 36 4Z" fill="#d9774b"/><path d="M8 -32 H20 L8 -20 H20" fill="none" stroke-width="3.5"/>`,
  // 2026-12-22, Radio ep10 (apprendre kit) — also used by radio/tools/explain.mjs
  voiture: `<path d="M-38 12 V-2 C-38 -8 -30 -8 -24 -8 L-14 -24 H12 L24 -8 C34 -8 38 -4 38 4 V12Z" fill="#d9774b"/><path d="M-17 -8 L-10 -19 H-1 V-8Z M4 -8 V-19 H10 L18 -8Z" fill="#cfe2ea"/><circle cx="-20" cy="14" r="9" fill="#3a2e28"/><circle cx="20" cy="14" r="9" fill="#3a2e28"/>`,
  notes: `<path d="M-14 18 V-22 L20 -30 V10" stroke="#3a2e28" stroke-width="5" fill="none"/><ellipse cx="-22" cy="20" rx="10" ry="8" fill="#b8552a"/><ellipse cx="12" cy="12" rx="10" ry="8" fill="#b8552a"/>`,
  oiseau: `<path d="M-34 4 C-22 -20 6 -22 16 -8 L34 -2 L16 6 C8 26 -16 24 -34 4Z" fill="#8fb3c9"/><path d="M-12 2 C-4 18 -18 26 -28 28 C-26 18 -22 8 -12 2Z" fill="#5b7398"/><circle cx="10" cy="-6" r="2.5" fill="#3a2e28"/><path d="M-4 20 V34 M6 18 V34" stroke="#d9774b" stroke-width="3"/>`,
  oreille: `<path d="M-16 -6 C-20 -36 26 -38 24 -8 C23 8 10 10 8 22 C6 36 -14 36 -14 20" fill="#f2d3b8"/><path d="M-6 -6 C-6 -22 14 -22 13 -8 C12 0 2 2 2 10" stroke="#b8855f" stroke-width="4" fill="none"/>`,
  coeur: `<path d="M0 30 C-46 4 -36 -30 -14 -28 C-4 -27 0 -18 0 -14 C0 -18 4 -27 14 -28 C36 -30 46 4 0 30Z" fill="#e8907e"/>`,
  loupe: `<path d="M12 12 L32 32" stroke="#6b4a36" stroke-width="9" stroke-linecap="round"/><circle cx="-6" cy="-6" r="24" fill="#cfe2ea"/><path d="M-20 -8 C-18 -18 -10 -20 -6 -20" stroke="#fffaf0" stroke-width="4" fill="none"/>`,
  cinema: `<rect x="-34" y="-10" width="68" height="40" rx="4" fill="#5a5a68"/><path d="M-34 -12 L30 -28 L33 -16 L-32 -1Z" fill="#fffaf0"/><path d="M-20 -15 L-12 -6 M0 -20 L8 -11 M18 -25 L26 -16" stroke="#3a2e28" stroke-width="5"/>`,
  aiguille: `<path d="M26 -32 L-22 28" stroke="#a8a8b0" stroke-width="5" stroke-linecap="round"/><path d="M22 -28 C-8 -40 -36 -8 -8 0 C16 6 30 20 0 32" stroke="#b8552a" stroke-width="4" fill="none"/>`,
  etoile: `<path d="M0 -34 L9 -11 L34 -10 L14 6 L21 30 L0 17 L-21 30 L-14 6 L-34 -10 L-9 -11Z" fill="#f3c96b"/>`,
  question: `<circle r="32" fill="#f3c96b"/><path d="M-11 -9 C-11 -26 13 -26 13 -9 C13 2 0 2 0 11" stroke="#3a2e28" stroke-width="6" fill="none" stroke-linecap="round"/><circle cy="20" r="3" fill="#3a2e28"/>`,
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
  // 2026-11-25, ep31 (routine kit)
  reveil: `<path d="M-30 -22 A12 12 0 0 1 -14 -36Z M30 -22 A12 12 0 0 0 14 -36Z" fill="#d9774b"/><circle cy="2" r="28" fill="#d9774b"/><circle cy="2" r="21" fill="#fffaf0"/><path d="M0 2 V-12 M0 2 L10 8" stroke="#3a2e28" stroke-width="3.5" stroke-linecap="round"/><path d="M-18 28 L-24 36 M18 28 L24 36" stroke="#3a2e28" stroke-width="4" stroke-linecap="round"/>`,
  tartine: `<path d="M-28 30 V-8 C-40 -14 -36 -34 -18 -32 C-10 -40 10 -40 18 -32 C36 -34 40 -14 28 -8 V30Z" fill="#e2a53f"/><path d="M-21 24 V-6 C-30 -12 -26 -26 -14 -25 C-6 -31 6 -31 14 -25 C26 -26 30 -12 21 -6 V24Z" fill="#f3d39b"/><path d="M-12 -6 H10 L14 6 H-8Z" fill="#f6e3a6"/>`,
  oreiller: `<path d="M-36 -18 C-20 -26 20 -26 36 -18 C40 0 40 10 36 20 C20 28 -20 28 -36 20 C-40 10 -40 0 -36 -18Z" fill="#cfe2ea"/><path d="M-18 -2 C-8 4 8 4 18 -2" stroke="#8fb3c9" stroke-width="3" fill="none"/>`,
  pyjama: `<path d="M-14 -30 L-34 -20 L-38 4 L-26 6 L-24 -6 V30 H24 V-6 L26 6 L38 4 L34 -20 L14 -30 C10 -22 -10 -22 -14 -30Z" fill="#cfe2ea"/><path d="M-24 -2 H24 M-24 10 H24 M-24 22 H24" stroke="#8fb3c9" stroke-width="4"/><circle cx="0" cy="-14" r="2.5" fill="#5b7398"/><circle cx="0" cy="0" r="2.5" fill="#5b7398"/>`,
  chaussette: `<path d="M-12 -34 H12 V8 L26 16 C36 22 30 36 18 34 L-8 26 C-16 24 -14 10 -12 4Z" fill="#e8907e"/><path d="M-12 -34 H12 V-24 H-12Z" fill="#fffaf0"/><path d="M-12 -10 H12 M-12 -2 H12" stroke="#c8553d" stroke-width="3"/>`,
  chaussons: `<path d="M-38 14 C-38 2 -30 -4 -22 -4 C-14 -4 -6 4 -4 14 V22 H-38Z" fill="#8fae8b"/><path d="M4 14 C4 2 12 -4 20 -4 C28 -4 36 4 38 14 V22 H4Z" fill="#8fae8b"/><path d="M-36 8 C-28 2 -16 2 -8 8 M6 8 C14 2 26 2 34 8" stroke="#fffaf0" stroke-width="4" fill="none"/>`,
  gourde: `<rect x="-6" y="-38" width="12" height="8" rx="2" fill="#3a2e28"/><path d="M-8 -30 H8 L14 -18 V30 C14 36 -14 36 -14 30 V-18Z" fill="#5b7398"/><path d="M-14 -4 H14 V12 H-14Z" fill="#8fb3c9"/>`,
  carnet: `<rect x="-24" y="-32" width="48" height="64" rx="5" fill="#6f8e6b"/><path d="M14 -32 V32" stroke="#3a2e28" stroke-width="3"/><rect x="-16" y="-20" width="24" height="14" rx="2" fill="#fffaf0"/>`,
  pomme: `<path d="M0 -18 C-14 -28 -34 -20 -32 2 C-30 24 -16 34 0 28 C16 34 30 24 32 2 C34 -20 14 -28 0 -18Z" fill="#c8553d"/><path d="M0 -18 C0 -26 4 -32 8 -36" stroke="#6b4a36" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 -26 C14 -36 24 -30 24 -26 C16 -22 10 -24 4 -26Z" fill="#8fae8b"/>`,
  plante: `<path d="M-18 8 H18 L14 34 H-14Z" fill="#d9774b"/><path d="M0 8 C-2 -10 -20 -22 -30 -20 C-28 -6 -14 2 0 8Z M0 8 C2 -14 18 -30 30 -28 C30 -10 14 2 0 8Z M0 8 C0 -10 0 -24 0 -36" fill="#8fae8b" stroke="#6f8e6b" stroke-width="2"/>`,
  bocal: `<rect x="-20" y="-34" width="40" height="10" rx="3" fill="#a8a8b0"/><path d="M-24 -24 H24 V28 C24 34 -24 34 -24 28Z" fill="#e6f1f4"/><path d="M-20 -6 C-10 -14 10 -14 20 -6 V28 H-20Z" fill="#f6e3a6"/><circle cx="-8" cy="8" r="3" fill="#e2c79a"/><circle cx="8" cy="16" r="2.5" fill="#e2c79a"/><circle cx="4" cy="0" r="2" fill="#e2c79a"/>`,
  casserole: `<path d="M-28 -8 H22 V18 C22 26 -28 26 -28 18Z" fill="#a8a8b0"/><path d="M-30 -12 H24 V-6 H-30Z" fill="#8a847c"/><path d="M22 -2 H40" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/><path d="M-14 -18 c-5 -6 5 -9 0 -16 M4 -18 c-5 -6 5 -9 0 -16" stroke="#c9b48e" stroke-width="3" fill="none"/>`,
  grillepain: `<path d="M-20 -30 V-12 H-4 V-30Z M4 -30 V-12 H20 V-30Z" fill="#e2a53f"/><rect x="-32" y="-14" width="64" height="40" rx="12" fill="#c9c9cf"/><path d="M-20 -14 H-4 M4 -14 H20" stroke="#3a2e28" stroke-width="5"/><rect x="32" y="-2" width="7" height="10" rx="2" fill="#b8552a"/>`,
  poireau: `<path d="M-30 26 L12 -16" stroke="#f6eddc" stroke-width="16" stroke-linecap="round"/><path d="M8 -12 L30 -36 M10 -10 L36 -24 M6 -14 L18 -38" stroke="#6f8e6b" stroke-width="9" stroke-linecap="round"/><path d="M-34 30 l-4 4 m8 -2 l-2 6" stroke="#c9b48e" stroke-width="2"/>`,
  omelette: `<circle r="28" fill="#5a5a68"/><path d="M28 0 H42" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/><path d="M-20 -6 C-16 -20 14 -22 20 -8 C24 8 10 20 -6 18 C-18 16 -24 6 -20 -6Z" fill="#f3c96b"/><path d="M-6 -4 l4 4 M6 4 l4 -2" stroke="#8fae8b" stroke-width="3"/>`,
  // 2026-12-02, ep32 (maison kit)
  couverture: `<path d="M-38 -26 C-20 -32 20 -32 38 -26 L34 28 C14 34 -14 34 -34 28Z" fill="#d9774b"/><path d="M-36 -10 C-14 -16 14 -16 36 -10 M-35 8 C-14 2 14 2 35 8" stroke="#f3c96b" stroke-width="5" fill="none"/><path d="M-34 28 l-4 8 M-22 31 l-2 8 M-8 32 v8 M8 32 v8 M22 31 l2 8 M34 28 l4 8" stroke="#b8552a" stroke-width="3"/>`,
  sac: `<path d="M-14 -26 C-14 -40 14 -40 14 -26" stroke="#6b4a36" stroke-width="6" fill="none"/><rect x="-30" y="-26" width="60" height="60" rx="14" fill="#5b7398"/><rect x="-20" y="2" width="40" height="22" rx="6" fill="#8fb3c9"/><path d="M-20 -10 H20" stroke="#3a2e28" stroke-width="3"/>`,
  clef: `<circle cx="-18" cy="0" r="16" fill="#e2a53f"/><circle cx="-18" cy="0" r="6" fill="#fffaf0"/><path d="M-2 0 H36 M24 0 V12 M32 0 V9" stroke="#e2a53f" stroke-width="8" stroke-linecap="round"/>`,
  panier: `<path d="M-36 -8 H36 L28 32 H-28Z" fill="#c9a77c"/><path d="M-30 4 H30 M-28 18 H28 M-16 -8 L-12 32 M0 -8 V32 M16 -8 L12 32" stroke="#a8875f" stroke-width="3"/><path d="M-22 -8 C-24 -20 -8 -24 0 -16 C8 -26 26 -22 22 -8Z" fill="#cfe2ea"/><path d="M-6 -12 C0 -20 14 -18 12 -8" fill="#e8907e"/>`,
  serviette: `<rect x="-30" y="-30" width="60" height="60" rx="6" fill="#8fb3c9"/><path d="M-30 -14 H30 M-30 18 H30" stroke="#fffaf0" stroke-width="4"/><path d="M-30 -30 H30 V-22 H-30Z" fill="#5b7398"/>`,
  assiette: `<circle r="36" fill="#5b7398"/><circle r="26" fill="#cfe2ea"/><circle r="20" fill="none" stroke="#5b7398" stroke-width="2" stroke-dasharray="4 4"/>`,
  // 2026-11-25, ep30 (regard des autres kit)
  bouilloire: `<path d="M-26 -16 C-30 10 -30 24 -24 30 H24 C30 24 30 10 26 -16Z" fill="#8fb3c9"/><path d="M-26 -16 H26 C22 -26 -22 -26 -26 -16Z" fill="#5b7398"/><path d="M-8 -30 H8 V-24 H-8Z" fill="#3a2e28"/><path d="M26 -8 L40 -22 L38 -12 L28 6" fill="#8fb3c9"/><path d="M-26 -10 C-40 -10 -42 16 -28 18" stroke="#3a2e28" stroke-width="5" fill="none"/><path d="M-14 6 H14" stroke="#cfe2ea" stroke-width="4"/>`,
  coude: `<path d="M-36 -30 C-20 -26 -4 -14 6 4 L32 -14 L38 -4 L10 22 C2 28 -8 26 -12 18 L-30 -14Z" fill="#f2d3b8"/><path d="M-38 -34 C-20 -30 -8 -22 0 -8 L-14 2 C-20 -10 -30 -18 -40 -20Z" fill="#b8552a"/>`,
  bougies: `<path d="M-24 -6 H-12 V28 H-24Z" fill="#fffaf0"/><path d="M-6 -16 H6 V28 H-6Z" fill="#f3c96b"/><path d="M12 -2 H24 V28 H12Z" fill="#e8907e"/><path d="M-18 -10 C-22 -16 -18 -22 -18 -24 C-14 -20 -14 -14 -18 -10Z M0 -20 C-4 -26 0 -32 0 -34 C4 -30 4 -24 0 -20Z M18 -6 C14 -12 18 -18 18 -20 C22 -16 22 -10 18 -6Z" fill="#e2a53f"/><path d="M-32 28 H32 V34 H-32Z" fill="#c9a77c"/>`,
  // 2026-11-25, ep29 (calm kit)
  table: `<path d="M-36 -14 H36 V-6 H-36Z" fill="#c9a77c"/><path d="M-26 -6 L22 30 M26 -6 L-22 30" stroke="#8a847c" stroke-width="4"/><path d="M-6 12 H6" stroke="#6b4a36" stroke-width="3"/>`,
  vis: `<path d="M-20 -26 H20 L16 -14 H-16Z" fill="#c9c9cf"/><path d="M-8 -26 H8 M0 -26 V-16" stroke="#3a2e28" stroke-width="3"/><path d="M-8 -14 H8 L6 22 L0 32 L-6 22Z" fill="#a8a8b0"/><path d="M-9 -6 L9 -2 M-8 4 L8 8 M-7 14 L7 18" stroke="#6b6b75" stroke-width="3"/>`,
  placard: `<rect x="-30" y="-34" width="60" height="68" rx="3" fill="#c9a77c"/><path d="M0 -34 V34" stroke="#8a6a44" stroke-width="3"/><path d="M0 -30 L22 -24 V30 L0 34Z" fill="#e2c79a"/><circle cx="-6" cy="0" r="3" fill="#6b4a36"/><circle cx="16" cy="2" r="3" fill="#6b4a36"/>`,
  soupe: `<path d="M-30 -6 H30 V18 C30 26 -30 26 -30 18Z" fill="#b8552a"/><ellipse cx="0" cy="-6" rx="30" ry="6" fill="#e2a53f"/><path d="M-30 0 H-38 M30 0 H38" stroke="#3a2e28" stroke-width="5"/><path d="M-10 -16 c-6 -8 6 -12 0 -20 M8 -16 c-6 -8 6 -12 0 -20" stroke="#c9b48e" stroke-width="3" fill="none"/>`,
  bus: `<rect x="-36" y="-24" width="72" height="44" rx="8" fill="#6f8e6b"/><rect x="-30" y="-18" width="16" height="14" rx="2" fill="#cfe2ea"/><rect x="-10" y="-18" width="16" height="14" rx="2" fill="#cfe2ea"/><rect x="10" y="-18" width="20" height="14" rx="2" fill="#cfe2ea"/><circle cx="-20" cy="22" r="7" fill="#3a2e28"/><circle cx="20" cy="22" r="7" fill="#3a2e28"/><path d="M-36 4 H36" stroke="#f3c96b" stroke-width="4"/>`,
  verre: `<path d="M-20 -30 H20 L16 30 H-16Z" fill="#e6f1f4"/><path d="M-18 -6 H18 L16 30 H-16Z" fill="#8fb3c9"/><path d="M-12 -24 L-10 20" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>`,
  frigo: `<rect x="-24" y="-36" width="48" height="72" rx="6" fill="#dfe9ee"/><path d="M-24 -8 H24" stroke="#3a2e28" stroke-width="3"/><rect x="12" y="-28" width="5" height="12" rx="2" fill="#8a8f94"/><rect x="12" y="0" width="5" height="16" rx="2" fill="#8a8f94"/><circle cx="-8" cy="18" r="5" fill="#f3c96b"/><rect x="-14" y="-26" width="12" height="9" fill="#e8907e"/>`,
  buche: `<rect x="-34" y="-11" width="60" height="24" rx="11" fill="#9a6a44"/><ellipse cx="26" cy="1" rx="8" ry="12" fill="#e2c79a"/><circle cx="26" cy="1" r="4" fill="none" stroke="#9a6a44" stroke-width="2"/><path d="M-24 -3 H10 M-18 6 H4" stroke="#7a5034" stroke-width="2"/>`,
  graine: `<ellipse cx="0" cy="8" rx="15" ry="21" transform="rotate(20)" fill="#c9a06a"/><path d="M-5 -10 C3 2 3 14 -3 26" stroke="#9a7444" stroke-width="2" fill="none"/><path d="M2 -14 C8 -28 22 -30 28 -24 C20 -16 10 -14 2 -14Z" fill="#8fae8b"/>`,
  agenda: `<rect x="-28" y="-30" width="56" height="64" rx="5" fill="#b8552a"/><rect x="-22" y="-24" width="46" height="52" rx="2" fill="#fffaf0"/><path d="M-14 -12 H16 M-14 0 H16 M-14 12 H6" stroke="#c9b48e" stroke-width="3"/><path d="M-34 -18 H-24 M-34 -2 H-24 M-34 14 H-24" stroke="#3a2e28" stroke-width="4"/>`,
  fromage: `<ellipse cx="0" cy="18" rx="36" ry="10" fill="#cfe2ea"/><path d="M-26 12 L6 -16 L22 12Z" fill="#f3c96b"/><path d="M6 -16 L22 12 L28 6 L14 -20Z" fill="#e2a53f"/><circle cx="-4" cy="4" r="3" fill="#e2a53f"/><circle cx="10" cy="-2" r="2.5" fill="#e2a53f"/>`,
  balle: `<circle r="28" fill="#e8907e"/><path d="M-20 -20 C-6 -6 -6 6 -20 20 M20 -20 C6 -6 6 6 20 20" stroke="#fffaf0" stroke-width="4" fill="none"/>`,
  velo: `<circle cx="-22" cy="12" r="16" fill="none" stroke="#3a2e28" stroke-width="5"/><circle cx="22" cy="12" r="16" fill="none" stroke="#3a2e28" stroke-width="5"/><path d="M-22 12 L-6 -12 H16 L22 12 M-6 -12 L4 12 L16 -12 M-10 -20 H0 M16 -12 L12 -22 H22" stroke="#b8552a" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
  lavelinge: `<rect x="-30" y="-36" width="60" height="72" rx="8" fill="#eef3f5"/><path d="M-30 -20 H30" stroke="#3a2e28" stroke-width="3"/><circle cx="-18" cy="-28" r="3.5" fill="#b8552a"/><rect x="0" y="-31" width="20" height="6" rx="3" fill="#8fb3c9"/><circle cx="0" cy="10" r="19" fill="#5b7398"/><circle cx="0" cy="10" r="13" fill="#8fb3c9"/><path d="M-9 14 C-3 6 3 18 9 10" stroke="#fffaf0" stroke-width="3" fill="none"/>`,
  tirelire: `<ellipse cx="-2" cy="4" rx="32" ry="24" fill="#e8a2a0"/><circle cx="26" cy="2" r="10" fill="#e8a2a0"/><circle cx="29" cy="2" r="2" fill="#3a2e28"/><path d="M-14 -18 L-8 -28 L-2 -18Z" fill="#d98886"/><path d="M-12 -14 H8" stroke="#3a2e28" stroke-width="3" stroke-linecap="round"/><path d="M-20 26 V34 M14 26 V34" stroke="#d98886" stroke-width="7" stroke-linecap="round"/><circle cx="8" cy="-4" r="3" fill="#3a2e28"/>`,
  billet: `<rect x="-36" y="-20" width="72" height="40" rx="5" fill="#a8c79a"/><rect x="-30" y="-14" width="60" height="28" rx="3" fill="none" stroke="#6f8e6b" stroke-width="2"/><circle cx="0" cy="0" r="10" fill="#d6e8cc"/><path d="M-3 -5 C-8 -5 -8 5 -3 5 M-9 -1 H1 M-9 2 H1" stroke="#4f7a4b" stroke-width="2.5" fill="none"/>`,
  recu: `<path d="M-22 -32 H22 V30 L16 26 L10 32 L4 26 L-2 32 L-8 26 L-14 32 L-22 26Z" fill="#e9dfc8"/><path d="M-14 -20 H14 M-14 -10 H8 M-14 0 H14 M-14 12 H4" stroke="#8a847c" stroke-width="3"/>`,
  croissant: `<path d="M-34 12 C-30 -10 -14 -24 0 -24 C14 -24 30 -10 34 12 C24 6 16 6 10 10 C6 2 -6 2 -10 10 C-16 6 -24 6 -34 12Z" fill="#e2a53f"/><path d="M-10 10 C-8 -4 -4 -14 0 -22 M10 10 C8 -4 4 -14 0 -22 M-22 8 C-20 -4 -14 -14 -8 -20 M22 8 C20 -4 14 -14 8 -20" stroke="#b8752a" stroke-width="3" fill="none"/>`,
  baguette: `<g transform="rotate(-25)"><rect x="-40" y="-10" width="80" height="20" rx="10" fill="#e2a53f"/><path d="M-26 -6 l8 10 M-10 -6 l8 10 M6 -6 l8 10 M22 -6 l8 10" stroke="#b8752a" stroke-width="3"/></g>`,
  cerveau: `<path d="M-6 -30 C-20 -34 -32 -26 -32 -14 C-40 -8 -40 8 -30 14 C-30 26 -18 32 -6 28Z" fill="#f2a6b8"/><path d="M6 -30 C20 -34 32 -26 32 -14 C40 -8 40 8 30 14 C30 26 18 32 6 28Z" fill="#f2a6b8"/><path d="M0 -30 V28 M-22 -16 C-14 -14 -14 -4 -22 0 M-26 10 C-18 8 -12 14 -14 20 M22 -16 C14 -14 14 -4 22 0 M26 10 C18 8 12 14 14 20" stroke="#c97a8a" stroke-width="3" fill="none"/>`,
  bolrate: `<g transform="rotate(-9)"><path d="M-34 -8 C-30 -16 -10 -10 6 -14 C20 -18 30 -10 34 -6 C30 18 18 30 -2 28 C-22 26 -32 14 -34 -8Z" fill="#b5a2c9"/><path d="M-30 -8 C-12 -2 14 -8 30 -6" stroke="#8a77a2" stroke-width="3" fill="none"/></g>`,
  piano: `<rect x="-36" y="-22" width="72" height="44" rx="6" fill="#3a2e28"/>${[-32,-20,-8,4,16,28].map(x=>`<rect x="${x}" y="-14" width="10" height="32" rx="2" fill="#fffaf0"/>`).join('')}${[-24,-12,8,20].map(x=>`<rect x="${x}" y="-14" width="6" height="18" fill="#3a2e28"/>`).join('')}`,
  // 2026-12-16, ep54 (bal kit)
  levres: `<rect x="-10" y="-2" width="20" height="34" rx="3" fill="#3a2e28"/><rect x="-12" y="-8" width="24" height="8" rx="2" fill="#e2a53f"/><path d="M-8 -8 V-26 L8 -36 V-8Z" fill="#c8443a"/>`,
  bouche: `<path d="M-30 0 C-20 -14 -8 -12 0 -6 C8 -12 20 -14 30 0 C18 14 -18 14 -30 0Z" fill="#c8443a"/><path d="M-30 0 C-10 4 10 4 30 0" stroke="#8a2f2a" stroke-width="3" fill="none"/>`,
  boucles: `<path d="M-30 -14 V-2 M30 -14 V-2" stroke="#e2a53f" stroke-width="3"/><circle cx="-30" cy="6" r="8" fill="#f3c96b"/><circle cx="30" cy="6" r="8" fill="#f3c96b"/><circle cx="-30" cy="-16" r="3" fill="#e2a53f"/><circle cx="30" cy="-16" r="3" fill="#e2a53f"/>`,
  veste: `<path d="M-14 -32 L-32 -22 L-36 32 H-4 L0 -8 L4 32 H36 L32 -22 L14 -32 L0 -14Z" fill="#3f7a78"/><path d="M-14 -32 L-6 -4 L0 -14Z M14 -32 L6 -4 L0 -14Z" fill="#2f5f5d"/><circle cx="-7" cy="8" r="2.5" fill="#f3c96b"/><circle cx="-7" cy="20" r="2.5" fill="#f3c96b"/>`,
  chemise: `<path d="M-14 -32 L-36 -22 L-32 -4 L-24 -6 V32 H24 V-6 L32 -4 L36 -22 L14 -32 L0 -22Z" fill="#cfe2ea"/><path d="M0 -22 V32" stroke="#8fb3c9" stroke-width="2"/><path d="M-20 0 q8 -7 16 0 q-8 7 -16 0Z M-4 0 l6 -5 v10Z" fill="#5b7398"/><path d="M2 12 q8 -7 16 0 q-8 7 -16 0Z M18 12 l6 -5 v10Z" fill="#5b7398"/><path d="M-18 24 q8 -7 16 0 q-8 7 -16 0Z M-2 24 l6 -5 v10Z" fill="#5b7398"/>`,
  pull: `<path d="M-16 -30 L-36 -20 L-40 24 L-28 26 L-26 -2 V30 H26 V-2 L28 26 L40 24 L36 -20 L16 -30 C10 -22 -10 -22 -16 -30Z" fill="#9a7b5c"/><path d="M-26 22 H26" stroke="#7a5c40" stroke-width="4"/><circle cx="8" cy="6" r="4" fill="#7a5c40"/>`,
  chaise: `<rect x="-22" y="-36" width="44" height="30" rx="4" fill="#a6b2be"/><path d="M-24 0 H24" stroke="#5c6670" stroke-width="7"/><path d="M-18 -6 L18 36 M18 -6 L-18 36" stroke="#5c6670" stroke-width="5"/>`,
  gobelet: `<path d="M-18 -26 H18 L12 30 H-12Z" fill="#fbf6ea"/><path d="M-16 -10 H16 L12 30 H-12Z" fill="#f3c96b"/><path d="M-20 -28 H20" stroke="#3a2e28" stroke-width="3"/>`,
  sardine: `<path d="M-36 0 C-20 -16 16 -14 26 0 C16 14 -20 16 -36 0Z" fill="#8fb3c9"/><path d="M26 0 L38 -12 V12Z" fill="#5b7398"/><circle cx="-24" cy="-3" r="3" fill="#3a2e28"/><path d="M-10 -6 C-2 -2 6 -2 14 -6" stroke="#5b7398" stroke-width="3" fill="none"/>`,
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
  Nice: [7.27, 43.7], Toulouse: [1.44, 43.6], Rennes: [-1.68, 48.11], Brest: [-4.49, 48.39], Montpellier: [3.88, 43.61], Lorient: [-3.37, 47.75], Quimper: [-4.1, 48.0], Blois: [1.33, 47.59], Grenoble: [5.72, 45.19], Annecy: [6.13, 45.9],
  Avignon: [4.8, 43.95], Arles: [4.63, 43.68], Caen: [-0.37, 49.18], Dieppe: [1.08, 49.92], Rouen: [1.1, 49.44], Biarritz: [-1.56, 43.48], 'Mont-Saint-Michel': [-1.51, 48.64], Tours: [0.69, 47.39], Dijon: [5.04, 47.32], Reims: [4.03, 49.26],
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
//         Icons "k:<name>" (everyday objects, KICON): bol bolpenche manteau chaussure basket cle dossier four gateau jardin lunettes cuillere boite mot photo carton train tasses lampe table vis placard soupe bus verre agenda fromage balle recu bouilloire coude bougies
// calm kit (2026-11-25, ep29):
//         wall {bounces?: 2, vanishAt?: {c,w}, ballLabel?, wallLabel?, label?} a ball (remark) bounces off a wall; at vanishAt the wall is gone, the ball sails on, "?"
//         glass {pushes: [{c?, w?, s?: 1}], label?, labelAt?} glass of water on a table: each push jolts the table, the water sloshes and stays in the glass
//         roots {windAt?: {c,w}, label?, rootLabel?, rootAt?, size?} tree on a fine day; wind blows, crown sways, leaves fly, deep roots drawn under the ground
//         breathe {cycle?: 3.4, n?, inText?, outText?, title?, label?, size?} breathing circle grows / shrinks with "on inspire… / on expire…"
//         noise {items: ["…" | {text, c?, w?}] (2–6), calm?: {text, c?, w?}, title?} loud spiky bubbles jitter; at calm they shrink away and one calm bubble speaks
//         lid {steps: [{text?, c?, w?}], popAt?: {c,w}, popText?, title?} pot with its lid on: each step rattles harder + steam (and a line of text); popAt = lid jumps off
//         pause {pauseAt?: {c,w}, playAt?: {c,w}, text?, after?, title?, at?: .42, width?} conversation progress bar plays → ❚❚ (dots breathe, text) → ▶ goes on
// lost & finding your way kit (2026-11-25, ep28):
//         maze {title?, label?, loops?: 2, exitAt?: {c,w}, exitText?, cols?: 7, rows?: 5, seed?} hedge maze (seeded): a dot walks into the same dead end again and again ("?"), finds the exit at exitAt
//         compass {title?, steps: [{deg (0 = N), text?, c?, w?}], lost?: true, from?} compass: needle spins (lost) then swings to each heading with a label
//         loading {title?, text?, refresh: [{c?, w?}], label?} a video that never loads: spinner, bar stalls; each refresh blinks the screen, ↻ ×n
//         sunrise {steps: [{text?, c?, w?}] (3 phases), d?} window at night → sky lightens · roofs appear · colours come; handwritten caption per phase
//         bridge {steps: [{c?, w?}], near?, far?, pause?, pauseAt?: {c,w}, reach?: .82} footbridge into fog, a lantern steps forward (footprints), fog thins, far bank appears
//         signpost {title?, items: [{text, dir?: left|right, c?, w?}], pick?, pickAt?: {c,w}, width?} wooden signpost, 2–4 boards swing in; the picked one lights up
//         stairs {title?, steps: [{text?, landing?: true, c?, w?}], lift?: "text", liftAt?: {c,w}} a pin hops up step by step; landing = pause + puffs; lift = crossed-out lift
//         ledger {title?, left, right, rows: [{l, r?, c?, w?, rc?, rw?}]} notebook page split by a drawn line; entries handwritten at their words (empty right = "…")
//         momentum {title?, label?, pushAt?: {c,w}, goAt?: {c,w}} bike wheel + pedal: slow heavy first push, then it keeps spinning (speed lines)
//         drift {deg?: 7, plan?, real?, text?, endAt?: {c,w}, length?} planned straight route vs. the real one a few degrees off → another village
//         chorus {center: {icon, label?}, items: [{text, c?, w?}], quietAt?: {c,w}, quiet?} everyone's advice: bubbles pop, each bigger + louder (shaking); quietAt = all fade, one quiet line
// regard des autres kit (2026-11-25, ep30):
//         spotlight {icon?, eyes?: 4 (2–6 heads), dimAt?: {c,w}, others?: ["…" | {text, c?, w?}], label?, labelAt?, title?} dark room, a beam drops on the figure, every head stares; dimAt = lights on, eyes look away, each head thinks of its own worry
//         zoomout {icon, label?, tag?, center?: {icon, label?}, items?: [{icon, label?}] (≤2), outAt?: {c,w}, scale?: 4.2, dx?, dy?} one detail fills the frame (paused video); outAt = camera pulls out, the detail is tiny in a corner
//         eggs {steps: [{c?, w?}], n?: 5, title?, label?, labelAt?} walking on eggshells: shoes tiptoe from egg to egg, each egg wobbles, a drop of sweat
//         brush {items: ["…" | {text, c?, w?, off?: stroke index}] (1–4), strokes: [{c?, w?}], color?, label?, labelAt?} remarks stuck on a coat like labels; each brush stroke knocks some off (off beyond the strokes = it stays)
//         tally {title?, marks: [{c?, w?, text?}], label?, labelAt?} hand-drawn tally marks on a card (5th crosses), running ×n, optional caption per mark
//         scroll {title?, lines: ["…" | {text, c?, w?}] (1–6), cutAt?: {c,w}, keep?} the long version: a paper roll grows at each line; cutAt = scissors snip, the roll drops, one short card stays
// routine kit (2026-11-25, ep31):
//         alarm {time?: "6:45", timeLabel?, rings?: [{c?, w?}], offAt?: {c,w}, title?, label?, labelAt?} alarm clock (hands at time) shakes + rings at each ring; offAt = it stops, squashes
//         toaster {popAt?: {c,w}, title?, label?, labelAt?} lever goes down, slot glows, both slices jump out at popAt (pop + ding)
//         pomodoro {minutes?: 25, pause?: 5, breakAt?: {c,w}, workText?, pauseText?, title?, label?} tomato timer: the ring drains while digits count down; breakAt = ding, ring turns green, pause
//         daycycle {title?, steps: [{h: 6–22, label?, text?, c?, w?}] (2–6)} the day as an arc: sun travels to each hour (moon from 20 h), sky colour follows, hour badge + caption per step
//         lamp {offAt?: {c,w}, onAt?: {c,w}, label?, labelAt?, title?} evening living room: the ceiling light goes off, a small lamp lights a warm circle
//         fridge {items: [{icon, label?, c?, w?}] (1–4), openAt?: {c,w}, title?, label?} fridge door swings open, light on, leftovers pop onto the shelves
//         seek {items: [{icon, label?}] (2–5), target: index, steps?: [{c?, w?}], foundAt?: {c,w}, title?, label?} magnifier hops from object to object; foundAt = circle + ✓ on the target
//         Icons "k:" new: reveil tartine oreiller pyjama chaussette chaussons gourde carnet pomme plante bocal casserole grillepain poireau omelette
// maison kit (2026-12-02, ep32 — a day at home):
//         snooze {steps: [{time: "7:00", text?, c?, w?}] (1–5), lateAt?: {c,w}, lateText?, button?, title?} bedside clock: each step = SNOOZE pressed, digits flip to the next time, z… ; lateAt = screen flashes red + stamp
//         poll {q?, items: [{key: "A", text, c?, w?}] (2–4), pick?: i, pickAt?: {c,w}, comment?: {text, c?, w?}} audience question: answer cards pop in; one lifts; a comment bubble types in (« écris en commentaire »)
//         clutter {items: [icon…] (3–7), goal?: {icon, label?}, clearAt?: {c,w}, label?, title?} cluttered floor: a dot hops over every object to reach the goal; clearAt = things slide aside, a clear path is drawn (encombré → dégager)
//         curtains {openAt?: {c,w}, items?: ["…" | {text, c?, w?}], rain?: true, title?, label?} window with closed curtains (dim room); openAt = they draw back, light pours in, roofs outside; handwritten captions
//         feed {posts: [{icon, text, likes?, c?, w?}] (2–5), me?: {icon?, text, c?, w?}, downAt?: {c,w}, title?} phone feed of perfect lives scrolls up, ♥ counts climb; me = a small real card; downAt = phone put down, my card grows
//         wash {items: ["…" | {text, c?, w?}] (1–5), doneAt?: {c,w}, doneText?, title?} washing machine: worries drop into the drum, it spins; doneAt = stops, ding, a neat folded note pops out ✓ (lessive mentale)
//         drain {items: ["…" | {text, c?, w?}] (1–5), title?, label?, labelAt?} shower: water falls, each worry drops to the tiles and swirls down the drain
//         converge {items: [{icon, label?, c?, w?}] (2–5), center: {icon, label?}, title?} separate roads of the day: each one travels along its own dotted line and sits around the table
//         hanger {text?: "Ne pas déranger", sub?, flipAt?: {c,w}, back?, title?} door-knob sign swings in and settles (flipAt = turns to its back side)
//         Icons "k:" new: couverture sac clef panier serviette assiette
// discipline kit (2026-12-02, ep33):
//         habitloop {cue: {text, icon?, c?, w?}, routine: {…}, reward: {…}, swap?: {text, icon?, c?, w?}, tags?: [3], swapTag?, title?, label?} habit loop: three cards round an ellipse (déclencheur → routine → récompense), arrows drawn, a dot keeps circling; swap = routine crossed out, a new one drops in
//         streak {days?: n | ["L","M",…], marks: [{v: ok|x|rest, text?, c?, w?}], counter?, restText?, title?, label?} habit tracker: day boxes stamped ✓ / ✗ (shakes) / pause; green chain between ✓ in a row; "série : n"
//         growth {steps: [{text?, c?, w?}] (2–8), flat?, stepText?: "+1 %", end?, title?, label?} 1 % better: dashed flat line vs. a curve climbing a little at each step (+1 % pops), end badge
//         sprout {steps: [{text?, c?, w?}] (1–4), flower?, title?, label?} watering can tips at each step, drops fall, the plant grows one stage; the last step flowers
//         focus {items: [{text, icon?, keep?: true, c?, w?}] (2–7, 1–3 keep), sortAt?: {c,w}, keepTitle?, laterTitle?, title?, label?} scattered jittering to-dos; sortAt = kept ones slide into "Cette semaine", the rest drop into "Pas maintenant"
//         handoff {item: {icon, label?}, from?: {label}, to?: {label}, handAt?: {c,w}, thanksAt?: {c,w}, thanks?: text | false, title?, label?} evening panel → morning panel: the object travels across on a dotted arc, a heart + "merci !"
// habitudes saines kit (2026-12-02, ep34):
//         route {stops: [{label, icon?, c?, w?}] (2–4), home?, crossAt?: {c,w}, crossText?, short?: {label, icon?, at?: [x,y], c?, w?}, title?, label?} little neighbourhood map: the big loop drawn stop by stop; crossAt = it greys out (+ stamp); short = a tiny green route a dot keeps walking
//         lids {boxes?: n | [{sticker?, color?, fill?: false}] (1–8), tries: [{box?, fit: true|"big"|"small", text?, c?, w?}], title?, label?} containers + lids: fit = clicks shut ✓ ding; otherwise lands askew, wobbles, falls off ✗ buzz
//         thread {days: [{v: "ok"|"gap", day?, text?, c?, w?}] (2–8), color?, title?, label?} "reprendre le fil": a needle sews one stitch per day on linen; gap = the thread hangs loose; the day after, a knot and the stitching goes on
//         fallback {long: {text, icon?, sub?}, short: {text, icon?, sub?}, tiredAt?: {c,w}, doneAt?: {c,w}, energy?, longTag?, shortTag?, stamp?, title?, label?} ideal plan vs. short version: energy drains, long card greys, short comes forward, "ça compte !"
//         unplug {pings: [text | {text, icon?, c?, w?}] (0–5), pullAt?: {c,w}, relapseAt?: {c,w}, after?: {icon?, text?, c?, w?}, title?, label?} "décrocher": laptop pings; plug pulled (spark), screen dark, pings fall; relapse = screen flickers back on; after = a cosy thing glows in
//         buffer {blocks: [text | {text, size?, color?, c?, w?}] (1–5), margin?, marginAt?, delay: {text, size?, after?, c?, w?}, deadline?, tight?: true, tightText?, marginText?, title?, label?} "une marge de manœuvre": time bar to a flag; delay drops in, later blocks slide into the hatched margin ✓ (tight = a bar without margin overflows ✗)
// pensées kit (2026-12-03, ep35 — discipline your thinking):
//         film {fact: text, scenes: [text | {text, icon?, c?, w?}] (1–4), cutAt?: {c,w}, cutText?, factTag?, filmTag?, title?, label?} "se faire des films": fact card vs. a projector throwing bigger and bigger imagined scenes; cutAt = projector off, fact card stamped
//         inspect {msg, detail?, from?, clues: [text | {text, c?, w?}] (0–4), answer?, answerAt?: {c,w}, title?, label?} a message bubble under a magnifying glass, the tiny detail pulses red, clue notes pop; answer = stamp of what it simply meant
//         tabs {tabs: [text | {text, short?, icon?, c?, w?}] (2–6), note?: text | {text, c?, w?}, backAt?: {c,w}, backText?, title?, label?} browser window drifting from tab to tab; note = sticky note on the screen; backAt = the extra tabs close, back to the first ✓
//         rewind {quote, who?, stress?, replays: [{stress?, c?, w?}] (0–6), question?, questionTag?, stopAt?: {c,w}, title?, label?} "ressasser": a player replays the same line ⏪ ×n, a different word stressed each time; stopAt = player greys, note with a new question
//         triage {items: [text | {text, col: 0|1|2, c?, w?}] (1–9, ≤ 3 per tray), cols?: [2–3 heads] (default Je sais / Je me demande / Je peux), title?, label?} thought cards pop and drop into their tray
// silence kit (2026-12-03, ep36 — the power of silence, focus on yourself):
//         gap {say, who?, fills: [text | {text, c?, w?}] (0–4), waitAt?: {c,w}, reply?: {text, who?, c?, w?}, gapText?, title?, label?} "le blanc": my bubble, then a dashed empty gap; fills = lines squeezed in (jittering);
//               waitAt = they fade, an hourglass runs in the empty gap; reply = the other side answers at its word ✓
//         shield {core?: {icon, label?} (default k:tasses "mon calme"), items: [text | {text, c?, w?}] (1–5), raiseAt?: {c,w}, title?, label?} requests fly in; before raiseAt they crowd the core (it shakes);
//               raiseAt = a shield is drawn, the crowd is pushed off; later items bounce off and fall
//         fire {logs: [text | {text, c?, w?}] (1–5), outAt?: {c,w}, outText?, title?, label?} drama feeds on reactions: each log drops on the campfire, the flame grows + sparks; outAt = it dies to a wisp of smoke
//         seedling {steps: [text | {text, c?, w?}] (1–4), showAt?: {c,w}, showText?, emptyText?, title?, label?} goal kept private: roots grow deeper underground at each step (caption), nothing above; showAt = sprout + first leaves
//         hum {icon? (default k:frigo), source?, text?: "bzzzzz", stopAt?: {c,w}, quiet?, after: [text | {text, icon?, c?, w?}] (0–4), title?, label?} constant noise: a pulsing sound line; stopAt = flat line, silence;
//               after = small sounds you can hear now pop along the quiet line
//         draft {to?, msgs: [text | {text, who?, c?, w?}] (0–2), text, typeAt?: {c,w}, saveAt?: {c,w}, folder?: "Brouillons", reply?: {text, who?, c?, w?}, title?, label?} group chat on a phone: my answer types itself;
//               saveAt = it folds into a "Brouillons" card, ➤ greys; reply = someone else's message lands (life goes on)
//         Icons "k:" new: frigo buche graine
// baie kit (2026-12-19, ep56 — visualize the life you want):
//         tide {steps: [{level: 0–1, text?, c?, w?}], goneAt?: {c,w}, goneText?, from?: 0, title?, width?} the sea rises over a rock circled in red, one caption per step; goneAt = rock under water + stamp (waiting for something, guessing a time)
// lock-in kit (2026-12-21, ep58 — lock in 2027):
//         crossing {from?: {text, icon}, to?: {text, icon}, hesitate: [text | {text, c?, w?}] (0–4), crossAt?: {c,w}, crossText?, me?: "moi", title?, label?} a street from above: my dot steps to the kerb and back at each
//               hesitation (caption); crossAt = it crosses the zebra, the shop card lights up + stamp (daring to go, traverser la rue)
//         sidequest {goal: text | {text, icon?}, goalHead?, steps: [text | {text, icon?, time?, c?, w?}] (1–5), clock?: [9, 12], lookAt?: {c,w}, lookText?, title?, label?} one side task leads to another
//               down a dashed trail while the clock turns and the goal card fades; lookAt = goal greys out + stamp (se disperser, partir dans tous les sens)
//         rummage {items: [text | {text, icon?, c?, w?}] (1–4), invite?: text | {text, c?, w?}, inviteText?, title?, label?} a sports bag jiggles, things pop out and drop back (« … » — pretending to look);
//               invite = a message bubble slides in, the bag zips shut + stamp (waiting to be asked → being given a place)
//         reschedule {days?: [5 names], from: 2, to: 3, item, itemSub?, itemIcon?, note?, noteAt?: {c,w}, moveAt?: {c,w}, keep?: text | {text, icon?}, title?, label?} a week strip: the job sits on `from`,
//               a sticky note (« de préférence ») pops; moveAt = it slides to `to`, the freed day glows green with `keep` (negotiating a day, protecting your mornings)
//         recorder {sounds: [text | {text, icon?, c?, w?}] (0–5), rec?: "REC", title?, label?} a field recorder (● REC blinking) and a waveform growing for the whole beat; each sound = louder bars + a tag at that spot
// « 1 % » kit (2026-12-22, ep60):
//         samelife {items: [text | {text, icon, c?, w?}] (2–6), changeAt?, change?, title?, label?} same life cards (« = ») but one head lights up: only the way of thinking changes
//         affiche {word, head?, farAt?, farText?, missAt?, addAt?, lines?: [text | {text, c?, w?}] (0–4), title?, label?} poster: seen from across the street / empty slot « ? » / key word stamped, promises ticked
//         stylos {text, writeAt?, underAt?, tinyAt?, tinyLabel?, foundAt?, title?, label?} three pens take notes: blue text, green underline, a tiny red « ? », magnifier (pretending to understand)
//         quiproquo {word, groups: [text | {text, icon, c?, w?}] (2–4), realAt?, real?: index | -1, title?, label?} one vague phrase, everybody imagines something else; realAt = ✗ / ✓
//         attente {n?: 10, waitAt?, d?: 5, dateAt?, date?, hot?: 0–27, page?, month?, unit?, title?, label?} open diary + seconds ticking in silence, then a date circled
//         micro {blah?: [text | {text, c?, w?}] (0–5), cut?, cutAt?, cutOk?: bool, cutMarkAt?, passAt?, passText?, title?, label?} public meeting: endless speech bubble, the host cuts in, the mic flies to the next person
//         paralleles {rows: [{name, sub?, icon, end?, c?, w?, endAt?}, {…}], n?: 5, every?: .5, unit?: "mardi", endAt?, title?, label?} two people, same evenings: icons add up week after week, then the result
// réinvention kit (2026-12-21, ep59 — reinvent yourself):
//         sticker {text, jar?: "moi", peelAt?: {c,w}, offAt?: {c,w}, under?, offText?, note?, noteAt?, title?, label?} a label stuck on a jar « moi »; peelAt = a corner curls up,
//               offAt = it peels off and falls, `under` shows through + stamp (the labels we stick on ourselves — se coller / décoller une étiquette)
//         seatpick {from?, to?, time?, price?, cls?, q?, qAt?, pickAt?, side?: fenetre|couloir, col?: 1, me?, friend?, pickText?, title?, label?} a train ticket + the coach from above;
//               q bubble; pickAt = two seats light up (moi + friend) + stamp (saying yes at the last minute)
//         coats {n: 2–8, countAt?, every?: .55, song?, missAt?, missText?, title?, label?} coats on hooks counted one by one (big counter) while the birthday cake's candles burn and
//               notes float; missAt = candles out, smoke + stamp (the organiser misses the moment)
//         dancemirror {n: 3–7, meAt?, me?, steps: [text | {text, dir: l|r, c?, w?}] (0–4), retryAt?, retryText?, title?, label?} dancers in a studio mirror: each step the group goes one way,
//               « moi » the other (wobble + « ? »); retryAt = everyone moves together ✓ + stamp (first try is clumsy — go back once)
// force mentale kit (2026-12-04, ep37 — 12 things mentally strong people don't do):
//         remote {channels: [text | {text, icon?, c?, w?}] (1–5), holder?, holderTag?, takeAt?: {c,w}, mine?: text | {text, icon?}, pocket?, title?, label?} the remote of my mood in someone else's hand:
//               each press = click + static + next channel on the TV; takeAt = remote flies into "ma poche", TV shows `mine` ✓
//         honk {honks: [text | {text, c?, w?}] (1–4), letAt?: {c,w}, exit?, me?, title?, label?} traffic jam: horn bubbles « TUUUT ! » shake, nothing moves; letAt = bubbles go, arrow into a side street, my car takes it
//         pie {slices: [text | {text, c?, w?}] (1–5), moreAt?: {c,w}, moreText?, title?, label?} a pizza in 6 slices, each taken (slides out + who); moreAt = more pizzas pop all around
//         seats {chairs?: 4–8 (6), guests: [text | {text, c?, w?}] (1–chairs−1), keepAt?: {c,w}, keepText?: "moi", title?, label?} table from above: each yes = name card + plate on a chair; keepAt = next chair pulled back for me + heart
//         detour {goal?, me?, block?: "Route barrée", blockAt?: {c,w}, signs: [text | {text, c?, w?}] (0–3), endText?, endAt?, title?, label?} road to a flag: barrier drops, car stops; green detour drawn, signs pop, car follows it to the flag ✓
//         oven {items: [text | {text, icon?, c?, w?}] (1–4), bakeAt?: {c,w}, waitText?, doneAt?: {c,w}, doneText?: "C'est prêt !", title?, label?} ingredients drop in a bowl; bake = bowl into the oven, glow, timer, cake rises; done = ding + steaming cake + stamp
//         steer {riders: [text | {text, face?: "x:e-…", c?, w?}] (1–3), driver?: "moi", song?: text | {text, c?, w?}, title?, label?} side view of a car driving: emotions climb into the back seats; song = notes out of the window; I keep the wheel
//         tent {steps: [text | {text, c?, w?}] (1–4), home?: "chez moi", leaveAt?: {c,w}, leaveText?, title?, label?} grey rain cloud: each thought builds the tent (poles → canvas → door → doormat); leaveAt = it folds, my bag walks the path to the sun
// argent kit (2026-12-05, ep38 — save money or enjoy now):
//         bank {balance?, currency?: "€", bank?, balanceLabel?, steps: [text | {text, amount?, mark?, icon?, c?, w?}] (1–5), title?, label?} banking app: rows slide in, the balance counts to its new value (green in / red out)
//         advisors {left?: {name, icon?}, right?: {name, icon?}, lines: [{side: "l"|"r", text, c?, w?}] (1–6), winAt?: {c,w}, win?: "l"|"r", winText?, bothAt?: {c,w}, bothText?, title?, label?}
//               two inner voices as objects (calculator "le comptable" vs balloons "l'organisateur de fêtes"): bubbles; winAt = winner takes the middle + stamp; bothAt = both at one small table
//         cart {items: [text | {text, price?, icon?, c?, w?}] (1–4), add?, buyAt?: {c,w}, buyText?, doneText?, delivery?: text | {text, icon?, c?, w?}, currency?, totalLabel?, total?: false, title?, label?}
//               online shop: product card → "Ajouter au panier" → item flies into the basket, badge + total climb; buyAt = Commander + stamp; delivery = parcel slides in
//         cushion {items: [text | {text, icon?, c?, w?}] (1–4), cushion?: "matelas de sécurité", calm?: text | {text, c?, w?}, title?, label?} surprises fall and land softly on a mattress (it squashes, they bounce)
//         jars {jars: [name | {name, color?, start? 0–100}] (2–4), drops: [{jar, text?, fill? 0–100, c?, w?}] (1–8), title?, label?} budget jars: a coin falls in, the gold level rises, "+ text" pops above
//         balance {left?: "pour", right?: "contre", items: [{side: "l"|"r", text, kg? 1, c?, w?}] (≤ 3 per pan), third?: text | {text, icon?, c?, w?}, title?, label?}
//               pros/cons scale: tags drop into the pans, the beam tilts; third = the scale dims, a third option pops in the middle ✓
//         Icons "k:" new: velo lavelinge tirelire billet
// patience kit (2026-12-06, ep39 — be patient or stop waiting):
//         seen {to?: "Léa", msgs: [text | {text, icon?, c?, w?}] (1–3), seenAt?: {c,w}, seenText?: "Vu", typing?: 0–4 (2), wait?: text, reply?: text | {text, heart?, c?, w?}, heartAt?: {c,w}, title?, label?}
//               chat on a phone: my messages pop (✓), "Vu ✓✓"; the "…" bubble comes and goes n times; wait = clock beside the phone, hand turning; reply lands (ding), ♥ reaction on my last message
//         postpone {months?: [..] (3–7), start?: 1, note?: "le bon moment", asks: [text | {text, c?, w?}] (1–4), endAt?: {c,w}, endText?, title?, label?}
//               month sheets; each ask = question bubble + the sticky note moves one month later (a "?" stays behind); endAt = note slides off the calendar + stamp
//         loop {steps: [text | {text, c?, w?}] (1–4), loopTag?, growTag?, title?, label?} "évoluer ou tourner en rond": a dot laps a circle (×n climbs) vs. a rising path drawn step by step, milestones ✓
//         circles {items: [text | {text, in?: true, c?, w?}] (2–7; ≤ 3 in, ≤ 4 out), inner?, outer?, doneAt?: {c,w}, doneText?, title?, label?}
//               "ce qui dépend de moi": items drop into the inner ring (depends on me) or the dashed outer ring; doneAt = inner pulses, outer dims, stamp
//         doors {doors: [text | {text, closed?: true}] (2–5), headTag?: "dans ma tête", realTag?: "dans la réalité", realAt?: {c,w}, title?, label?}
//               doors ajar with warm light; realAt = tag changes and the closed ones slam shut one by one (thud, light off), the open ones glow
// belle vie kit (2026-12-07, ep41 — what makes a good life):
//         cheque {amount?: "5 000 000 €", to?, from?, bank?, date?, conds: [text | {text, c?, w?}] (0–4), voidAt?: {c,w}, voidText?, title?, label?} a big cheque slides in, amount pops; conditions stamped under it (✱, cheque shakes); voidAt = red slash, greys, stamp
//         payslip {head?, month?, rows: [{text, v?, c?, w?}] (1–5), missing?: text | {text, v?: "?", c?, w?}, title?, label?} payslip rows slide in; missing = a dashed handwritten row with a blinking "?" (what a payslip doesn't count)
//         daybars {from?: 7, to?: 23, bars: [{label, segs: [{h, text?, color?, c?, w?}] (1–5), c?, w?}] (1–3), title?, label?} hour ruler + day bars whose segments grow one after the other (commute vs free time…)
//         web {center?: {icon, label?}, nodes: [text | {text, icon?, c?, w?}] (1–6), title?, label?} "tisser des liens": nodes pop around the centre, a thread is drawn to each + a lighter thread to the previous one
// voie kit (2026-12-10, ep42 — how to find your purpose):
//         metro {line?: "4", color?, stations: [text | {text, c?, w?}] (2–6), change?: {at: station index, line, color?, stations: [text | {text, c?, w?}] (1–3), text?, c?, w?}, title?, label?}
//               metro line map: the train hops station to station at each word; change = "Changement" badge at that station, a second line is drawn down and the train takes it
//         cone {head?: "Résultat du test", gap?: 50 (px between cone and card — widen when a vocab card sits top-centre), lines: [text | {text, c?, w?}] (0–4), sign?: text | {text, c?, w?}, title?, label?} orange traffic cone drops + wobbles beside striped roadworks;
//               lines handwritten on a card one by one; sign = an arrow board "par ici, pour l'instant →" swings in
// growth kit (2026-12-10, ep43 — build a growth mindset):
//         yet {before?: 'Je ne sais pas', after?: 'faire ça.', word?: 'encore', yetAt?: {c,w}, more?: ['avant|après' | {before, after, c?, w?}] (≤ 3), yesText?, yesAt?, title?, label?}
//               « pas encore »: sentence card + padlock; yetAt = gap opens, caret, the word drops in, padlock springs open; more = extra sentences with the word
//         brain {steps: [text | {text, c?, w?}] (1–5), endText?, endAt?, title?, label?} head in profile, neurons; each step draws connections + '+1' list row; endText = brain warms + stamp
//         petitpas {steps: [text | {text, c?, w?}] (2–6), icon?: 'x:e-happy', goal?, title?, label?} staircase built step by step, the token hops up; goal = flag on top
//         toise {marks: [text | {text, h? 0–100, c?, w?}] (1–4), others?, othersHead?, crossAt?, gainText?, gainAt?, title?, label?} door-frame growth chart: pencil marks + handwritten labels; others card crossed out; arrow + stamp
//         iceberg {tip?: 'le résultat', items: [text | {text, c?, w?}] (1–6), diveAt?: {c,w}, under?, title?, label?} only the tip shows; diveAt = camera sinks, the hidden mass + items with bubbles
//         lesson {items: [{err, learn, icon?, c?, w?, flipAt?: {c,w}}] (1–3), errHead?, learnHead?, title?, label?} mistake cards (✗) flip to the lesson (bulb)
//         zone {steps: [text | {text, c?, w?}] (1–5), zone?: 'zone de confort', icon?, endText?, endAt?, title?, label?} token walks out of the comfort zone to each tag, the zone grows to take it in
//         reframe {pairs: [{from, to, c?, w?, toAt?: {c,w}}] (1–3), title?, label?} harsh inner-voice sentences shake, an eraser wipes them, kind words are written by hand (green)
// positivité kit (2026-12-12, ep44 — how to stay positive every day):
//         jar {draws: [text | {text, c?, w?, fix?: text, fixAt?: {c,w}}] (1–4), jar?: 'positivité', title?, label?, labelAt?} glass jar of folded paper slips; each draw = the lid pops,
//               the jar shakes, a slip flies out and unfolds into a card « text »; fix = the sentence is struck through in red and a better one is handwritten (green ✓)
// neuroplasticité kit (2026-12-12, ep46 — how to rewire your brain):
//         pathway {steps: [text | {text?, c?, w?}] (1–5), old?, new?, icon?, endText?, endAt?, title?, label?} worn path vs faint new trail; each step the token walks the new one, it widens (×n), the old fades
//         autopilot {from?, to?, stop: {icon, label}, planned?, think?, thinkAt?, goAt?, oopsAt?, oopsText?, badge?, icon?, title?, label?} street map: planned new route drawn, « pilote automatique » → the token goes the usual way to the stop, « Oups ! »
//         inflate {fact, guess, factHead?, guessHead?, guessAt?, steps: [{c,w}] (0–3), certAt?, certText?, popAt?, popText?, title?, label?} fact card vs a supposition balloon that inflates into « une certitude ?! »; popAt = a pin pops it → « Je ne sais pas encore. »
//         boxed {label, shakes: [{c,w}] (0–3), openAt?, others: [text | {text,c,w}] (0–4), face?, faceAfter?, endText?, title?, label2?} « se mettre dans une case »: token in a box with a sticker; flaps open, it pops out, the other sides appear
//         keys {reps: [{c,w}] (1–4), seq?: [key…], wrongAt?, wrongKey?, slowAt?, slowText?, endText?, title?, label?} piano: the melody played fast hits the same wrong key every time (×n); slowAt = metronome, slow + right key ✓
// stress kit (2026-12-12, ep47 — make stress your friend):
//         spiral {steps: [text | {text, c?, w?}] (2–4), title?, label?, labelAt?} « le stress du stress »: a loop of cards round a worried face; each step = card pops +
//               arrow draws to it, the face blushes redder and the loop swells; after the last step a red dot runs round the loop (it feeds itself)
//         shrink {problem?: 'la catastrophe', items: [text | {text, c?, w?}] (1–5), ask?: text | {text, c?, w?}, real: {text, icon?, c?, w?}, realLabel?, title?, label?}
//               a storm cloud grows with each imagined consequence (jagged bubbles that shake round it); ask = a question note; real = everything is sucked in,
//               the cloud shrinks away and a small calm card (icon + text) is left, stamped ✓ realLabel — « le problème est redevenu tout petit »
//         load {items: [text | {text, c?, w?}] (2–6), shareAt?: {c,w}, share: [text | {text, icon?}] (1–3), meter?: 'la charge', endText?, title?, label?}
//               boxes stack one by one on a backpack that sinks under them, the load bar fills red; shareAt = the boxes fly off to the helper slots
//               (round-robin), the backpack springs back, the bar drops to green + endText stamp — répartir les tâches, demander de l'aide
// comeback kit (2026-12-14, ep51 — make 2027 your comeback year):
//         form {q, options?: ['Oui','Non'] (2–3), hover?: [{c,w}] (0–4), pick?, pickAt?, stamp?, stampAt?, head?: 'Inscription', title?, label?}
//               a sign-up form; the pencil hesitates between the boxes (each hover = it moves to the next box and wiggles), ticks « pick » at pickAt, stamp
//         easel {strokes: [{c,w}] (1–4), icon?, caption?, captionAt?, title?, label?} a canvas on an easel: a wobbly cup (or icon) drawn part by part, caption handwritten
//         slots {items: [text | {text, c?, w?, v?: 'x'|'ok'|'?', mark?: {c,w}}] (2–5), head?: 'Horaires', icon?, endText?, endAt?, title?, label?}
//               timetable board: rows pop in, then crossed out ✗ / circled ✓ / « ? » at their mark time
//         yearbar {year?: '2027', marks: [text | {text, m: months from Jan 1 (0–12), c?, w?}] (0–5), spans: [{from?, to, text, c?, w?}] (0–2), title?, label?}
//               12-month ribbon, pins drop on dates with labels; spans = brackets under a stretch (« la première semaine » vs « toute l'année »)
//         excuse {lines: [text | {text, c?, w?}] (2–6), reply: text | {text, c?, w?}, who?, head?, endText?, endAt?, title?, label?}
//               a long prepared justification written line by line; reply = a short answer bubble pops and the long paper crumples away
//         later {pause, back, pauseAt?, backAt?, later?: 'plus tard…', laterAt?, topLabel?, bottomLabel?, title?, label?}
//               two lanes: « une pause » ⏸ + card → ▶ the track goes on to the flag ✓ / « sans rien décider »: dashed track fading into fog « plus tard… »
// vie privée kit (2026-12-14, ep50 — why keep your life private):
//         ripple {post: text | {text, icon?}, rings: [text | {text, icon?, c?, w?}] (2–6, inner first), first?: 1 (rings you had in mind), intended?: 'dans ma tête', real?: 'en réalité', realAt?: {c,w}, count?: ['5', '?'], countLabel?, title?, label?}
//               a post card in the middle; the intended rings drawn dashed around it; realAt = the other rings spread out one by one, tags pop on the rim, counter jumps — the audience is bigger than you thought
//         hops {nodes: [text | {text, icon?, c?, w?}] (2–5), endText?, endAt?, title?, label?} news passed on: badges on a wave, a paper plane flies a dotted arc to each new node — les informations circulent
//         profile {name?, sub?, icon?, lines: [text | {text, from?: old text, c?, w?}] (1–4), comments: [text | {text, who?, c?, w?}] (0–2), updateText?: text | false, updateAt?, title?, label?}
//               profile card: old sentence struck through + the new one handwritten at its time; friends' bubbles on the right; a quiet « profil mis à jour » badge (no big announcement)
//         share {item: text | {text, icon?}, head?, button?: 'Partager', q?, qAt?, people: [{text, ok: true|false|'?', c?, w?}] (1–4), askAt?, askText?: "Demander l'accord", title?, label?}
//               composer with what you want to share + « Partager » button; question card + one row per person concerned ✓/✗/?; askAt = Partager greys + shakes, « Demander l'accord » slides in
// bal kit (2026-12-16, ep54 — make 2027 your hottest year yet):
//         outfit {items: [text | {text, icon?: 'k:…', wear?: 'k:bouche|boucles|veste|chemise|pull|lunettes', c?, w?}] (1–5), stamp?, stampAt?, title?, label?}
//               a dress form; each tag slides in (icon traced) and what you wear appears on the form; stamp at the end (« … le compteur d'eau ! »)
//         wardrobe {items: [text | {text, icon?: 'k:veste', c?, w?}] (1–5), pick?, pickAt?, back?: {c,w}, count?: '×2', countAt?, title?, label?}
//               doors open on hangers; pick = that piece slides out and grows; back = it almost goes back in (« j'ai failli la remettre »); count badge
//         mirror {face?: 'mat'|'lea', say?: text | {text,c,w}, brush?: true, glassesAt?, blurAt?, blurText?: 'flou…', title?, label?}
//               bathroom mirror with the character's face, sparkles + handwritten thought; glassesAt = glasses lift off; blurAt = the reflection goes blurry
//         catch {rounds: [{gift: text | {text,c,w}, back?: text | {text,c,w}, ok?: text | {text,c,w}}] (1–3), from?: 'un compliment', title?, label?}
//               a compliment = a gift thrown across; back = the reply pushes it away (falls, ✗); ok = caught, lid pops, heart rises ✓
//         bal {n?: 7 (odd), start?: 'pairs' (pairs already formed, « moi » alone), pairAt?, pairText?, me?: 'moi', ask?, answer?, partnerAt?, spinAt?, wrongAt?, wrongText?, paired?: true, title?, label?}
//               dance floor from above: tokens dance in a circle; pairAt = « deux par deux », « moi » and one other stay alone (« ? »); ask/answer bubbles;
//               partnerAt = « moi » joins the other token; every pair turns; wrongAt = ours turns the other way « ↺ … »
//         dig {spots: [text | {text?, c?, w?, found?: true}] (1–4), tool?: 'k:cuillere', item?, foundText?, foundAt?, title?, label?}
//               garden strip: the spoon digs at each spot's word, a mound pops, ✗ or the item rises out ✓ + stamp
//         fete {day?: 'mardi', month?, plain?: 'rien de prévu', partyAt?, text?: 'On fête mardi !', confetti?: 36, title?, label?}
//               a plain tear-off day page; partyAt = bunting drops, confetti rains, the page turns festive + stamp — fêter un jour ordinaire
// Icons everywhere: demo ILLUS names · "b:<books icon>" · "x:<drawing>" from data/excalidraw/names.json (emoji faces e-*,
//         objects: laptop smartphone clock calendar mail home basket alarm bell pencil letter parcel microphone headphones flag target…) · or a character.
// Every drawing is traced (drawn on) when it appears; boxes have rough.js sketchy frames and "boil" (re-pose by ~1 px every 0.1 s).
export const BEATS = ['face', 'hold', 'drop', 'bob', 'work', 'walk', 'droop', 'band', 'enter', 'exit', 'say', 'whisper', 'zzz', 'title', 'text', 'note', 'stamp',
  'icons', 'list', 'vs', 'map', 'calendar', 'count', 'clock', 'bars', 'battery', 'dream', 'heart', 'burst', 'pile', 'sky', 'hide',
  'arrow', 'circle', 'underline', 'write', 'draw', 'flap', 'wheel',
  'photo', 'label', 'zoom', 'define', 'flow', 'quote', 'receipt', 'chat',
  'cards', 'meter', 'announce', 'voice', 'karaoke', 'mixed', 'status', 'notif',
  'moodline', 'letter', 'unveil', 'swarm', 'window', 'call', 'tug', 'pocket',
  'wall', 'glass', 'roots', 'breathe', 'noise', 'lid', 'pause',
  'maze', 'compass', 'loading', 'sunrise', 'bridge', 'signpost', 'stairs', 'ledger', 'momentum', 'drift', 'chorus',
  'spotlight', 'zoomout', 'eggs', 'brush', 'tally', 'scroll',
  'alarm', 'toaster', 'pomodoro', 'daycycle', 'lamp', 'fridge', 'seek',
  'snooze', 'poll', 'clutter', 'curtains', 'feed', 'wash', 'drain', 'converge', 'hanger',
  'habitloop', 'streak', 'growth', 'sprout', 'focus', 'handoff',
  'route', 'lids', 'thread', 'fallback', 'unplug', 'buffer',
  'film', 'inspect', 'tabs', 'rewind', 'triage',
  'gap', 'shield', 'fire', 'seedling', 'hum', 'draft',
  'remote', 'honk', 'pie', 'seats', 'detour', 'oven', 'steer', 'tent',
  'bank', 'advisors', 'cart', 'cushion', 'jars', 'balance',
  'seen', 'postpone', 'loop', 'circles', 'doors', 'cheque', 'payslip', 'daybars', 'web', 'metro', 'cone',
  'yet', 'brain', 'petitpas', 'toise', 'iceberg', 'lesson', 'zone', 'reframe', 'jar', 'spiral', 'shrink', 'load',
  'pathway', 'autopilot', 'inflate', 'boxed', 'keys', 'form', 'easel', 'slots', 'yearbar', 'excuse', 'later',
  'ripple', 'hops', 'profile', 'share',
  'outfit', 'wardrobe', 'mirror', 'catch', 'bal', 'dig', 'fete', 'tide',
  'crossing', 'sidequest', 'rummage', 'reschedule', 'recorder',
  'sticker', 'seatpick', 'coats', 'dancemirror',
  'samelife', 'affiche', 'stylos', 'quiproquo', 'attente', 'micro', 'paralleles'];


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
      // small helpers for kit beats: hidden from 0 · pop / slide in · stamp down (+ its sound)
      const hide0 = (...sels) => { sels.filter(Boolean).forEach(q => { code += `tl.set('${q}',{opacity:0},0);`; }); };
      const show = (sel, tt, from = '{opacity:0,y:16}', to = '{opacity:1,y:0}') => { code += `tl.fromTo('${sel}',${from},${to.slice(0, -1)},duration:.4,ease:'back.out(1.8)',immediateRender:false},${R2(tt)});`; };
      const stampIn = (sel, tt) => { code += `tl.fromTo('${sel}',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tt)});`; sfx.push({ t: tt + .25, k: 'stamp' }); };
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
            cc++; }); return `<div class="st-fprow">${r}</div>`; });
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
          box(`<div class="st-quote"><span class="st-qm" id="${id}ql">«</span><span class="st-qtx">${words.map((w, i) => `<span class="st-w" id="${id}w${i}">${i === mk ? `<i class="st-mk" id="${id}mk"></i>` : ''}${esc(w)}</span>`).join(' ')}</span><span class="st-qm" id="${id}qr">»</span>${b.by ? `<div class="st-qby" id="${id}by">— ${esc(b.by)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 380);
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
        // ---------- calm kit (2026-11-25, ep29) ----------
        // wall: a ball (a remark) thrown at a wall bounces back n times; at vanishAt the wall is gone and the ball sails on, "?" — the reaction that never comes
        case 'wall': { const nb = b.bounces ?? 2, tv = b.vanishAt ? +R2(wordT(k, b.vanishAt, where)) : null;
          const bricks = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) bricks.push(`<rect x="${250 + (r % 2 ? -20 : 0) + c * 50}" y="${-240 + r * 47.5}" width="50" height="47.5" fill="${(r + c) % 3 ? '#c98f6a' : '#b8784f'}" stroke="#8a5e42" stroke-width="3"/>`);
          box(`<div class="st-wallb"><svg viewBox="-520 -300 1040 470" width="1040" height="470"><g filter="${P}"><path d="M-520 142 H520" stroke="#3a2e28" stroke-width="6"/>
            <g id="${id}w">${bricks.join('')}${rpaths(RG.rectangle(230, -240, 120, 380, ro({ strokeWidth: 5 })))}</g>
            <g id="${id}b"><circle r="34" fill="#e8907e" stroke="#3a2e28" stroke-width="5"/><path d="M-24 -22 C-6 -8 -6 8 -24 22 M24 -22 C6 -8 6 8 24 22" stroke="#fffaf0" stroke-width="4" fill="none"/></g>
            <text id="${id}q" x="380" y="-40" font-size="150" font-weight="900" fill="#b8552a" text-anchor="middle" font-family="Nunito" opacity="0">?</text></g></svg>
            ${b.ballLabel ? `<div class="st-wl1" id="${id}l1">${esc(b.ballLabel)}</div>` : ''}${b.wallLabel ? `<div class="st-wl2" id="${id}l2">${esc(b.wallLabel)}</div>` : ''}${b.label ? `<div class="st-wl3" id="${id}l3">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}b',{x:-420,y:80},0);` + (b.label ? `tl.set('#${id}l3',{opacity:0},0);` : '');
          ['l1', 'l2'].forEach((l, i) => { if (b[i ? 'wallLabel' : 'ballLabel']) code += `tl.fromTo('#${id}${l}',{opacity:0,y:16},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .2 + i * .2)});`; });
          const throwAt = q => { code += `tl.to('#${id}b',{x:200,duration:.55,ease:'power1.in',immediateRender:false},${R2(q)});tl.to('#${id}b',{y:-70,duration:.28,ease:'sine.out',immediateRender:false},${R2(q)});tl.to('#${id}b',{y:20,duration:.27,ease:'sine.in',immediateRender:false},${R2(q + .28)});tl.to('#${id}b',{rotation:${rot += 200},duration:.55,ease:'none',immediateRender:false},${R2(q)});`; };
          let rot = 0, q = t + .5; const last = tv ? tv - .3 : (end ? +end : OUT) - .4;
          for (let i = 0; i < nb && q + 1.25 <= last; i++, q += 1.3) { throwAt(q);
            code += `tl.fromTo('#${id}w',{x:0},{x:7,duration:.05,yoyo:true,repeat:3,ease:'none',immediateRender:false},${R2(q + .55)});tl.to('#${id}b',{x:-420,duration:.6,ease:'power1.out',immediateRender:false},${R2(q + .55)});tl.to('#${id}b',{y:-90,duration:.3,ease:'sine.out',immediateRender:false},${R2(q + .55)});tl.to('#${id}b',{y:80,duration:.3,ease:'sine.in',immediateRender:false},${R2(q + .85)});tl.to('#${id}b',{rotation:${rot -= 220},duration:.6,ease:'none',immediateRender:false},${R2(q + .55)});`;
            sfx.push({ t: q, k: 'swish' }, { t: q + .55, k: 'thud' }); }
          if (tv) { code += `tl.to('#${id}w',{opacity:0,y:-30,duration:.35,ease:'power1.in',immediateRender:false},${R2(tv)});`; if (b.wallLabel) code += `tl.to('#${id}l2',{opacity:0,duration:.3,immediateRender:false},${R2(tv)});`;
            code += `tl.to('#${id}b',{x:640,rotation:${rot + 400},duration:1.1,ease:'power1.in',immediateRender:false},${R2(tv + .1)});tl.to('#${id}b',{y:-60,duration:.5,ease:'sine.out',immediateRender:false},${R2(tv + .1)});tl.to('#${id}b',{y:60,opacity:0,duration:.6,ease:'sine.in',immediateRender:false},${R2(tv + .6)});`
              + `tl.fromTo('#${id}q',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.45,ease:'back.out(3)',transformOrigin:'50% 50%',immediateRender:false},${R2(tv + 1)});`;
            if (b.label) code += `tl.fromTo('#${id}l3',{opacity:0,y:20},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(tv + 1.2)});`;
            sfx.push({ t: tv, k: 'whoosh' }, { t: tv + 1, k: 'pop' }); }
          else if (b.label) code += `tl.fromTo('#${id}l3',{opacity:0},{opacity:1,duration:.4,immediateRender:false},${R2(t + 1)});`;
          out(); break; }
        // glass: a glass of water on a table; at each push the table jolts, the water sloshes … and stays in the glass (calm = moved, still there)
        case 'glass': { const PU = b.pushes || [{}], WD = (a, c) => `M-56 ${a} Q0 ${R2((a + c) / 2 + 4)} 56 ${c} L47 52 L-47 52 Z`;
          box(`<div class="st-glass"><svg viewBox="-340 -260 680 440" width="680" height="440"><g filter="${P}">
            <g id="${id}tb"><path d="M-300 60 H300 V82 H-300Z" fill="#c9a77c" stroke="#3a2e28" stroke-width="5"/><path d="M-260 82 V180 M260 82 V180" stroke="#8a6a44" stroke-width="14"/>
            <g id="${id}g"><path id="${id}wa" d="${WD(-80, -80)}" fill="#8fb3c9"/><path d="M-62 -170 L62 -170 L50 56 L-50 56 Z" fill="#cfe2ea" fill-opacity=".35" stroke="#3a2e28" stroke-width="5"/><path d="M-40 -150 L-32 30" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity=".8"/></g></g>
            <g id="${id}ar" opacity="0"><path d="M-330 20 H-250" stroke="#b8552a" stroke-width="10" stroke-linecap="round"/><path d="M-268 0 L-244 20 L-268 40" stroke="#b8552a" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>
            ${b.label ? `<div class="st-glb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`;
          let pv = t + .4;
          PU.forEach((p, i) => { const ti = Math.max(pv, tAt(p, t + .8 + i * 1.8)), s = p.s ?? 1; pv = ti + 1.6;
            code += `tl.fromTo('#${id}ar',{opacity:0,x:-40},{opacity:1,x:0,duration:.18,immediateRender:false},${R2(ti - .18)});tl.to('#${id}ar',{opacity:0,duration:.25,immediateRender:false},${R2(ti + .15)});`
              + `tl.to('#${id}tb',{x:${R2(18 * s)},duration:.1,ease:'power2.out',immediateRender:false},${R2(ti)});tl.to('#${id}tb',{x:0,duration:.7,ease:'elastic.out(1,.4)',immediateRender:false},${R2(ti + .1)});`
              + `tl.to('#${id}wa',{attr:{d:'${WD(-80 - 22 * s, -80 + 22 * s)}'},duration:.14,ease:'power1.out',immediateRender:false},${R2(ti)});tl.to('#${id}wa',{attr:{d:'${WD(-80 + 16 * s, -80 - 16 * s)}'},duration:.28,ease:'sine.inOut',immediateRender:false},${R2(ti + .14)});`
              + `tl.to('#${id}wa',{attr:{d:'${WD(-80 - 8 * s, -80 + 8 * s)}'},duration:.28,ease:'sine.inOut',immediateRender:false},${R2(ti + .42)});tl.to('#${id}wa',{attr:{d:'${WD(-80, -80)}'},duration:.4,ease:'sine.out',immediateRender:false},${R2(ti + .7)});`;
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .1, k: 'swish' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv - .6)});`;
          out(); break; }
        // roots: a tree on fine days (trunk + leaves); at windAt the wind blows, the crown sways, leaves fly and the deep roots are drawn under the ground — what holds
        case 'roots': { const tw = b.windAt ? +R2(wordT(k, b.windAt, where)) : t + 1.5, rootP = ['M0 0 C-10 60 -60 90 -150 120 C-200 136 -230 170 -250 210', 'M0 0 C14 70 70 100 170 128 C220 142 250 180 270 220', 'M0 0 C-4 90 10 160 -20 250', 'M-6 30 C-40 70 -90 150 -110 250', 'M8 30 C50 80 110 140 130 250', 'M-150 120 C-180 150 -170 200 -200 250', 'M170 128 C200 170 190 210 220 250'];
          const crown = [[-110, -300, 95], [100, -300, 95], [0, -370, 110], [-60, -240, 90], [70, -235, 90], [0, -290, 100]];
          box(`<div class="st-roots"><svg viewBox="-420 -500 840 780" width="${R2((b.size ?? 1) * 640)}" height="${R2((b.size ?? 1) * 594)}"><g filter="${P}">
            <rect x="-420" y="0" width="840" height="280" fill="#c9a77c"/><g id="${id}sl" opacity=".9"><rect x="-420" y="0" width="840" height="280" fill="#a8875f"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${-380 + (i * 131) % 760}" cy="${40 + (i * 67) % 220}" r="${6 + i % 3 * 3}" fill="#8a6a44"/>`).join('')}</g>
            <g fill="none" stroke="#6b4a36" stroke-linecap="round">${rootP.map((d, i) => `<path class="st-rt" d="${d}" stroke-width="${i < 3 ? 16 : 9}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</g>
            <path d="M-420 0 H420" stroke="#6f8e6b" stroke-width="14"/><path d="M-30 0 C-24 -80 -26 -160 -14 -240 H14 C26 -160 24 -80 30 0Z" fill="#8a5e42" stroke="#3a2e28" stroke-width="5"/>
            <g id="${id}cr">${crown.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#6f8e6b' : '#8fae8b'}" stroke="#3a2e28" stroke-width="4"/>`).join('')}</g>
            ${Array.from({ length: 6 }, (_, i) => `<ellipse id="${id}lf${i}" cx="${-40 + i * 30}" cy="${-300 + (i % 3) * 40}" rx="14" ry="8" fill="${i % 2 ? '#8fae8b' : '#c9c27a'}" stroke="#3a2e28" stroke-width="3" opacity="0"/>`).join('')}
            ${[0, 1, 2].map(i => `<path id="${id}wd${i}" d="M-200 ${-420 + i * 90} C-120 ${-440 + i * 90} -40 ${-400 + i * 90} 60 ${-420 + i * 90} C110 ${-430 + i * 90} 120 ${-460 + i * 90} 90 ${-470 + i * 90}" stroke="#8fb3c9" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>`).join('')}</g></svg>
            ${b.label ? `<div class="st-rlb top" id="${id}l">${esc(b.label)}</div>` : ''}${b.rootLabel ? `<div class="st-rlb bot" id="${id}rl">${esc(b.rootLabel)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}cr',{svgOrigin:'0 0'},0);` + (b.rootLabel ? `tl.set('#${id}rl',{opacity:0},0);` : '');
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:-16},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(t + .3)});`;
          const sw = Math.max(1, Math.round(((end ? +end : OUT) - tw) / .55));
          code += `tl.to('#${id}cr',{rotation:5,duration:.55,yoyo:true,repeat:${sw | 1},ease:'sine.inOut',immediateRender:false},${R2(tw)});`;
          [0, 1, 2].forEach(i => code += `tl.fromTo('#${id}wd${i}',{opacity:0,x:-200},{opacity:.9,x:120,duration:.7,ease:'power1.out',immediateRender:false},${R2(tw + i * .25)});tl.to('#${id}wd${i}',{opacity:0,x:300,duration:.5,immediateRender:false},${R2(tw + .7 + i * .25)});`);
          Array.from({ length: 6 }, (_, i) => code += `tl.fromTo('#${id}lf${i}',{opacity:0,x:0,y:0,rotation:0},{opacity:1,x:${280 + i * 40},y:${-60 + (i % 3) * 70},rotation:${180 + i * 60},duration:1.2,ease:'power1.out',immediateRender:false},${R2(tw + .2 + i * .18)});tl.to('#${id}lf${i}',{opacity:0,duration:.4,immediateRender:false},${R2(tw + 1.5 + i * .18)});`);
          code += `tl.to('#${id}sl',{opacity:.25,duration:.8,immediateRender:false},${R2(tw + .4)});tl.to('#${id} .st-rt',{strokeDashoffset:0,duration:1.4,ease:'power1.inOut',stagger:.15,immediateRender:false},${R2(tw + .5)});`;
          if (b.rootLabel) code += `tl.fromTo('#${id}rl',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.rootAt ? wordT(k, b.rootAt, where) : tw + 1.6)});`;
          out(); sfx.push({ t: tw, k: 'whoosh' }, { t: tw + .6, k: 'scribble' }); break; }
        // breathe: a soft circle grows (inhale) and shrinks (exhale), words swap — slow down, one breath before answering
        case 'breathe': { const cyc = b.cycle ?? 3.4, n = b.n ?? Math.max(1, Math.min(5, Math.round((stop - .3) / cyc))), sz = b.size ?? 380;
          box(`<div class="st-brth">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-brc" style="width:${sz}px;height:${sz}px"><i id="${id}h"></i><i id="${id}o"></i><span id="${id}in">${esc(b.inText ?? 'on inspire…')}</span><span id="${id}ex">${esc(b.outText ?? 'on expire…')}</span></div>${b.label ? `<div class="st-brl" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set(['#${id}in','#${id}ex'],{opacity:0},0);tl.set('#${id}o',{scale:.7},0);tl.set('#${id}h',{scale:.65,opacity:.25},0);`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0},{opacity:1,duration:.4,immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : t + .5)});`;
          for (let i = 0; i < n; i++) { const q = t + .3 + i * cyc, h = cyc / 2;
            code += `tl.to('#${id}o',{scale:1,duration:${R2(h)},ease:'sine.inOut',immediateRender:false},${R2(q)});tl.to('#${id}h',{scale:1.18,opacity:.45,duration:${R2(h)},ease:'sine.inOut',immediateRender:false},${R2(q)});tl.to('#${id}in',{opacity:1,duration:.3,immediateRender:false},${R2(q)});tl.to('#${id}in',{opacity:0,duration:.3,immediateRender:false},${R2(q + h - .3)});`
              + `tl.to('#${id}o',{scale:.7,duration:${R2(h)},ease:'sine.inOut',immediateRender:false},${R2(q + h)});tl.to('#${id}h',{scale:.65,opacity:.25,duration:${R2(h)},ease:'sine.inOut',immediateRender:false},${R2(q + h)});tl.to('#${id}ex',{opacity:1,duration:.3,immediateRender:false},${R2(q + h)});tl.to('#${id}ex',{opacity:0,duration:.3,immediateRender:false},${R2(q + cyc - .3)});`;
            sfx.push({ t: q, k: 'rise' }); }
          out(); break; }
        // noise: loud spiky bubbles pop in and jitter all over (everyone talks at once); at calmAt they shrink away and one calm round bubble says the thing
        case 'noise': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x), n = I.length; if (n < 2 || n > 6) throw new Error(`${where}: noise needs 2–6 items`);
          const tc = b.calm ? tAt(b.calm, t + 2.5) : null, POS = [[-480, -150], [480, -160], [-450, 190], [470, 180], [-20, -220], [10, 260]];
          const spike = (w, h) => { const pts = []; for (let a = 0; a < 18; a++) { const r = a % 2 ? .78 : 1, an = a / 18 * 2 * Math.PI; pts.push([w / 2 + Math.cos(an) * w / 2 * r, h / 2 + Math.sin(an) * h / 2 * r]); } return rpaths(RG.polygon(pts, ro({ fill: '#fffaf0', fillStyle: 'solid', strokeWidth: 4 }))); };
          box(`<div class="st-noise">${b.title ? `<h3 id="${id}h">${esc(b.title)}</h3>` : ''}${I.map((it, i) => `<div class="st-nzi" id="${id}i${i}" style="left:${750 + POS[i][0]}px;top:${400 + POS[i][1]}px"><svg viewBox="0 0 480 240" width="480" height="240">${spike(480, 240)}</svg><span>${esc(it.text)}</span></div>`).join('')}
            ${b.calm ? `<div class="st-nzc" id="${id}c"><svg viewBox="0 0 640 220" width="640" height="220" preserveAspectRatio="none">${rpaths(RG.ellipse(320, 110, 610, 196, ro({ fill: '#e6efe4', fillStyle: 'solid', stroke: '#6f8e6b', strokeWidth: 5 })))}</svg><span>${esc(b.calm.text)}</span></div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});` + (b.calm ? `tl.set('#${id}c',{opacity:0},0);` : '') + (b.title ? `tl.fromTo('#${id}h',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(t)});` : '');
          const tend = tc ?? (end ? +end : OUT);
          I.forEach((it, i) => { const ti = tAt(it, t + .15 + i * .35), rep = Math.max(1, Math.floor((tend - ti - .4) / .12));
            code += `tl.fromTo('#${id}i${i}',{opacity:0,scale:.2,rotation:${(i % 2 ? 1 : -1) * 12}},{opacity:1,scale:1,rotation:${(i % 3 - 1) * 5},duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti)});`;
            if (tend - ti > .6) code += `tl.to('#${id}i${i}',{x:${i % 2 ? 6 : -6},y:${i % 3 ? -5 : 5},duration:.06,yoyo:true,repeat:${rep * 2 - 1},ease:'none',immediateRender:false},${R2(ti + .35)});`;
            sfx.push({ t: ti, k: i % 2 ? 'pop' : 'tap' }); });
          if (tc) { code += `tl.to('#${id} .st-nzi',{scale:.45,opacity:.18,duration:.6,ease:'power2.out',stagger:.04,immediateRender:false},${R2(tc)});`
              + `tl.fromTo('#${id}c',{opacity:0,scale:.6},{opacity:1,scale:1,duration:.6,ease:'back.out(1.6)',immediateRender:false},${R2(tc + .2)});`; sfx.push({ t: tc + .2, k: 'chime' }); }
          out(); break; }
        // lid: a pot with its lid on (everything kept inside); at each step the lid rattles harder and steam escapes; at popAt the lid jumps off — suppression, pressure building
        case 'lid': { const S2 = b.steps || [{}], tp = b.popAt ? +R2(wordT(k, b.popAt, where)) : null;
          box(`<div class="st-lid"><div class="st-lidp">${b.popText ? `<div class="st-lidpop">${esc(b.popText)}</div>` : ''}<svg viewBox="-260 -320 520 560" width="460" height="496"><g filter="${P}">
            ${[0, 1, 2].map(i => `<path id="${id}s${i}" d="M${-70 + i * 70} -120 c-24 -30 24 -50 0 -80 c-24 -30 24 -50 0 -80" stroke="#c9b48e" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>`).join('')}
            <path d="M-190 -40 H190 V120 C190 170 150 190 100 190 H-100 C-150 190 -190 170 -190 120Z" fill="#5b7398" stroke="#3a2e28" stroke-width="6"/><path d="M-190 -20 H-240 M190 -20 H240" stroke="#3a2e28" stroke-width="16" stroke-linecap="round"/><path d="M-160 20 H160" stroke="#8fb3c9" stroke-width="8" opacity=".6"/>
            <g id="${id}l"><path d="M-205 -40 C-200 -100 200 -100 205 -40Z" fill="#7a92b8" stroke="#3a2e28" stroke-width="6"/><rect x="-26" y="-112" width="52" height="26" rx="10" fill="#3a2e28"/></g>
            ${[-90, 0, 90].map((x, i) => `<path id="${id}f${i}" d="M${x - 30} 236 C${x - 30} 200 ${x - 6} 196 ${x} 170 C${x + 6} 196 ${x + 30} 200 ${x + 30} 236Z" fill="#e2a53f" stroke="#b8552a" stroke-width="4"/>`).join('')}</g></svg></div>
            <div class="st-lidt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${S2.map((s, i) => s.text ? `<div class="st-lidi" id="${id}t${i}">${esc(s.text)}</div>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-lidi',{opacity:0},0);` + (b.popText ? `tl.set('#${id} .st-lidpop',{opacity:0},0);` : '');
          [0, 1, 2].forEach(i => code += `tl.fromTo('#${id}f${i}',{scaleY:.85},{scaleY:1.1,duration:.18,yoyo:true,repeat:${Math.max(1, Math.round(stop / .18)) | 1},ease:'sine.inOut',transformOrigin:'50% 100%',immediateRender:false},${R2(t + i * .07)});`);
          let pv = t + .3; const tend = tp ?? (end ? +end : OUT);
          S2.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .6 + i * 1.6)), lvl = i + 1, nx = S2[i + 1] ? Math.max(ti + .8, tAt(S2[i + 1], ti + 1.6)) : tend, rep = Math.max(1, Math.floor((nx - ti) / .1)); pv = ti + .8;
            code += `tl.to('#${id}l',{y:${-4 - lvl * 5},rotation:${lvl % 2 ? 2 + lvl : -2 - lvl},duration:.05,yoyo:true,repeat:${rep - (rep % 2 ? 0 : 1)},ease:'none',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}s${i % 3}',{opacity:0,y:20},{opacity:.85,y:-40,duration:.9,ease:'power1.out',immediateRender:false},${R2(ti)});tl.to('#${id}s${i % 3}',{opacity:0,duration:.5,immediateRender:false},${R2(ti + .9)});`;
            if (s.text) code += `tl.fromTo('#${id}t${i}',{opacity:0,x:40},{opacity:1,x:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            sfx.push({ t: ti, k: 'tick' }, { t: ti + .3, k: 'tick' }); });
          if (tp) { code += `tl.to('#${id}l',{y:-260,x:90,rotation:28,duration:.45,ease:'power2.out',immediateRender:false},${R2(tp)});tl.to('#${id}l',{y:-170,duration:.4,ease:'bounce.out',immediateRender:false},${R2(tp + .45)});`;
            [0, 1, 2].forEach(i => code += `tl.fromTo('#${id}s${i}',{opacity:0,y:30,scale:.8},{opacity:.95,y:-60,scale:1.4,duration:.8,ease:'power2.out',transformOrigin:'50% 100%',immediateRender:false},${R2(tp + i * .08)});tl.to('#${id}s${i}',{opacity:0,duration:.6,immediateRender:false},${R2(tp + 1 + i * .08)});`);
            if (b.popText) code += `tl.fromTo('#${id} .st-lidpop',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.4,ease:'back.out(3)',immediateRender:false},${R2(tp + .2)});`;
            sfx.push({ t: tp, k: 'whoosh' }, { t: tp + .5, k: 'thud' }); }
          out(); break; }
        // tide: the tide comes in over a rock circled in red; each step the sea rises (level 0–1) with a caption (time, guess…); at goneAt the rock is under water + stamp
        case 'tide': { const S2 = b.steps || [{ level: .5 }], tg = b.goneAt ? +R2(wordT(k, b.goneAt, where)) : null, Y = L => R2(330 - L * 150);
          box(`<div class="st-td" style="text-align:center">${b.title ? `<h3 style="font:800 40px Nunito;color:#3a2e28;margin:0 0 10px">${esc(b.title)}</h3>` : ''}<div style="position:relative;display:inline-block"><svg viewBox="0 0 760 420" width="${b.width ?? 760}" height="${R2((b.width ?? 760) * 420 / 760)}"><g filter="${P}">
            <rect width="760" height="420" rx="18" fill="#bcdcea" stroke="#3a2e28" stroke-width="6"/><circle cx="640" cy="80" r="34" fill="#f8de8e"/>
            <path d="M3 300 Q200 280 380 296 T757 286 V400 Q757 417 740 417 H20 Q3 417 3 400Z" fill="#e6cf9c"/>
            <path d="M300 330 C300 250 340 226 382 228 C430 230 466 262 466 330Z" fill="#8a877e" stroke="#3a2e28" stroke-width="6"/><path d="M330 290 q30 -26 60 -10" stroke="#a9a69c" stroke-width="7" fill="none"/>
            <g id="${id}w"><rect x="3" y="0" width="754" height="420" fill="#4f93b4" opacity=".88"/><path d="M3 0 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t74 0" stroke="#eef8fb" stroke-width="7" fill="none"/></g>
            <ellipse id="${id}c" cx="383" cy="280" rx="118" ry="78" fill="none" stroke="#c8443a" stroke-width="7" stroke-dasharray="22 12"/></g></svg>
            ${b.goneText ? `<div id="${id}g" style="position:absolute;right:-30px;top:20px;transform:rotate(-8deg);font:900 46px Nunito;color:#c8443a;border:6px solid #c8443a;border-radius:12px;padding:4px 18px;background:#fbf6eaee">${esc(b.goneText)}</div>` : ''}</div>
            <div style="position:relative;height:70px;margin-top:8px">${S2.map((st, i) => st.text ? `<div id="${id}t${i}" style="position:absolute;left:0;right:0;font:700 46px Caveat,cursive;color:#2f4d7a">${esc(st.text)}</div>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}w',{y:${Y(b.from ?? 0)}},0);` + S2.map((st, i) => st.text ? `tl.set('#${id}t${i}',{opacity:0},0);` : '').join('') + (b.goneText ? `tl.set('#${id}g',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}w',{x:0},{x:-30,duration:1.2,yoyo:true,repeat:${Math.max(1, Math.round(((end ? +end : OUT) - t) / 1.2)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`;
          let pv = t + .3;
          S2.forEach((st, i) => { const ti = Math.max(pv, tAt(st, t + .5 + i * 1.8)); pv = ti + .6;
            code += `tl.to('#${id}w',{y:${Y(st.level ?? (i + 1) / (S2.length + 1))},duration:1.1,ease:'power1.inOut',immediateRender:false},${R2(ti)});`;
            if (st.text) { code += `tl.fromTo('#${id}t${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
              const nx = S2.slice(i + 1).find(z => z.text); if (nx) code += `tl.to('#${id}t${i}',{opacity:0,duration:.25,immediateRender:false},${R2(Math.max(ti + .5, tAt(nx, ti + 1.8) - .05))});`; }
            sfx.push({ t: ti, k: 'swish' }); });
          if (tg) { code += `tl.to('#${id}w',{y:${Y(1.02)},duration:1,ease:'power2.in',immediateRender:false},${R2(tg)});tl.fromTo('#${id}c',{scale:1},{scale:1.12,duration:.25,yoyo:true,repeat:3,transformOrigin:'50% 50%',immediateRender:false},${R2(tg + 1)});`;
            if (b.goneText) code += `tl.fromTo('#${id}g',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tg + 1.1)});`;
            sfx.push({ t: tg, k: 'whoosh' }, { t: tg + 1.35, k: 'stamp' }); }
          out(); break; }
        // ---------- lock-in kit (2026-12-21, ep58 — lock in 2027) ----------
        // crossing: a street seen from above, me (a dot) on the left pavement by `from`, `to` across the zebra crossing; each hesitate = step to the kerb,
        // wobble, step back (+ caption); crossAt = the dot crosses, the shop card lights up + stamp — daring to take the step
        case 'crossing': { const H = (b.hesitate || []).map(x => typeof x === 'string' ? { text: x } : x); if (H.length > 4) throw new Error(`${where}: crossing takes 0–4 hesitate`);
          const A = b.from || { text: 'ici', icon: 'cafe' }, Z = b.to || { text: 'en face', icon: 'courses' }, tc = b.crossAt ? +R2(wordT(k, b.crossAt, where)) : null;
          const card = (o, x, c) => `<div id="${id}${c}" style="position:absolute;left:${x}px;top:18px;width:300px;transform:translateX(-50%);text-align:center;background:#fffaf0;border:5px solid #3a2e28;border-radius:16px;padding:8px 6px 10px"><div class="st-lkic">${o.icon ? iconSVG(ILLUS, o.icon, 160) : ''}</div><div style="font:800 34px Nunito;color:#3a2e28;white-space:nowrap">${esc(o.text)}</div></div>`;
          box(`<div class="st-lkc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1400px;height:470px">
              <svg viewBox="0 0 1400 470" width="1400" height="470" style="position:absolute;left:0;top:0"><g filter="${P}">
                <rect x="0" y="230" width="380" height="150" rx="10" fill="#d8cfbf" stroke="#3a2e28" stroke-width="5"/><rect x="1020" y="230" width="380" height="150" rx="10" fill="#d8cfbf" stroke="#3a2e28" stroke-width="5"/>
                <rect x="380" y="230" width="640" height="150" fill="#7d8289" stroke="#3a2e28" stroke-width="5"/>
                ${Array.from({ length: 8 }, (_, i) => `<rect id="${id}z${i}" x="${408 + i * 76}" y="248" width="44" height="114" rx="4" fill="#f4f1ea"/>`).join('')}
                <g id="${id}m"><circle cx="300" cy="305" r="34" fill="#d9774b" stroke="#3a2e28" stroke-width="5"/><text x="300" y="315" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="26" fill="#fffaf0">${esc(b.me ?? 'moi')}</text></g></g></svg>
              ${card(A, 190, 'a')}${card(Z, 1210, 'b')}
              <div style="position:absolute;left:0;right:0;top:396px;height:70px">${H.map((h, i) => `<div id="${id}t${i}" style="position:absolute;left:0;right:0;text-align:center;font:700 50px Caveat,cursive;color:#2f4d7a">${esc(h.text)}</div>`).join('')}</div>
              ${b.crossText ? `<div id="${id}s" style="position:absolute;right:-20px;top:-34px;transform:rotate(-7deg);font:900 44px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 18px;background:#fbf6eaee;white-space:nowrap">${esc(b.crossText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); code += drawCode(`#${id}a`, t + .1, iconSVG(ILLUS, A.icon || '', 160)) + drawCode(`#${id}b`, t + .3, iconSVG(ILLUS, Z.icon || '', 160));
          code += H.map((_, i) => `tl.set('#${id}t${i}',{opacity:0},0);`).join('') + (b.crossText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4;
          H.forEach((h, i) => { const ti = Math.max(pv, tAt(h, t + .6 + i * 2)); pv = ti + 1.3;
            code += `tl.to('#${id}m',{x:46,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti)});tl.to('#${id}m',{x:36,duration:.08,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(ti + .4)});tl.to('#${id}m',{x:0,duration:.4,ease:'power2.inOut',immediateRender:false},${R2(ti + .95)});`;
            code += `tl.fromTo('#${id}t${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            const nx = H[i + 1]; const off = nx ? Math.max(ti + .6, tAt(nx, ti + 2) - .05) : tc ? tc : null; if (off) code += `tl.to('#${id}t${i}',{opacity:0,duration:.25,immediateRender:false},${R2(off)});`;
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .4, k: 'tick' }); });
          if (tc) { const tx = Math.max(tc, pv);
            code += `tl.to('#${id}m',{x:870,duration:1.5,ease:'power1.inOut',immediateRender:false},${R2(tx)});tl.fromTo('#${id}m',{y:0},{y:-14,duration:.19,yoyo:true,repeat:7,ease:'sine.inOut',immediateRender:false},${R2(tx)});`;
            code += Array.from({ length: 8 }, (_, i) => `tl.to('#${id}z${i}',{fill:'#fff3c4',duration:.15,immediateRender:false},${R2(tx + .15 + i * .16)});`).join('');
            code += `tl.to('#${id}b',{scale:1.08,borderColor:'#5f8a4a',backgroundColor:'#eef6e4',duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tx + 1.5)});`;
            if (b.crossText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tx + 1.7)});`;
            sfx.push({ t: tx, k: 'swish' }, ...[0, 1, 2].map(i => ({ t: tx + .3 + i * .4, k: 'tap' })), { t: tx + 1.5, k: 'ding' }, ...(b.crossText ? [{ t: tx + 1.95, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tc ? Math.max(tc, pv) + 2.4 : pv + .5))});`;
          out(); break; }
        // sidequest: the goal card (pinned, top left) and a clock; each step = a side task card further down a dashed trail (one thing leads to another),
        // the clock hand turns; lookAt = the goal card greys out + stamp (« il était presque midi ») — getting sidetracked, partir dans tous les sens
        case 'sidequest': { const S2 = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (S2.length < 1 || S2.length > 5) throw new Error(`${where}: sidequest needs 1–5 steps`);
          const [h0, h1] = b.clock ?? [9, 12], tl2 = b.lookAt ? +R2(wordT(k, b.lookAt, where)) : null, G = typeof b.goal === 'string' ? { text: b.goal } : (b.goal || { text: 'mon projet' });
          const pos = i => [400 + i * 240, 40 + i * 92], CW = 220;
          const trail = S2.map((_, i) => { const [x, y] = pos(i), [px, py] = i ? pos(i - 1) : [340, 80]; const sx = i ? px + CW / 2 : px, sy = i ? py + 120 : py;
            return `<path id="${id}p${i}" d="M${sx} ${sy} C${sx + 40} ${sy + 60} ${x - 40} ${y + 10} ${x} ${y + 50}" pathLength="1" stroke-dasharray=".04 .03" stroke-dashoffset="0" fill="none" stroke="#b8552a" stroke-width="5" stroke-linecap="round" opacity="0"/>`; }).join('');
          box(`<div class="st-lkc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1600px;height:600px">
              <svg viewBox="0 0 1600 600" width="1600" height="600" style="position:absolute;left:0;top:0">${trail}
                <g filter="${P}" transform="translate(1490 90)"><circle r="78" fill="#fffaf0" stroke="#3a2e28" stroke-width="7"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${R2(Math.sin(i * Math.PI / 6) * 60)} ${R2(-Math.cos(i * Math.PI / 6) * 60)} L${R2(Math.sin(i * Math.PI / 6) * 70)} ${R2(-Math.cos(i * Math.PI / 6) * 70)}" stroke="#3a2e28" stroke-width="5"/>`).join('')}
                  <path id="${id}hh" d="M0 0 V-40" stroke="#3a2e28" stroke-width="9" stroke-linecap="round"/><path id="${id}mh" d="M0 0 V-60" stroke="#c8443a" stroke-width="5" stroke-linecap="round"/><circle r="7" fill="#3a2e28"/></g></svg>
              <div id="${id}g" style="position:absolute;left:0;top:0;width:340px;background:#fff6c9;border:5px solid #3a2e28;border-radius:14px;padding:12px 14px;transform:rotate(-2deg)"><i style="position:absolute;left:50%;top:-14px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#c8443a;border:3px solid #3a2e28"></i>
                <div style="font:800 26px Nunito;color:#8a7a6a">${esc(b.goalHead ?? 'au départ')}</div>${G.icon ? `<div class="st-lkic">${iconSVG(ILLUS, G.icon, 120)}</div>` : ''}<div style="font:800 36px Nunito;color:#3a2e28;line-height:1.15">${esc(G.text)}</div></div>
              ${S2.map((s, i) => { const [x, y] = pos(i); return `<div id="${id}c${i}" style="position:absolute;left:${x}px;top:${y + 50}px;width:${CW}px;background:#fffaf0;border:4px solid #3a2e28;border-radius:12px;padding:8px 10px;text-align:center;transform:rotate(${i % 2 ? 2 : -2}deg)">${s.icon ? `<div class="st-lkic">${iconSVG(ILLUS, s.icon, 80)}</div>` : ''}<div style="font:800 28px Nunito;color:#3a2e28;line-height:1.15">${esc(s.text)}</div>${s.time ? `<div style="font:700 30px Caveat,cursive;color:#b8552a">${esc(s.time)}</div>` : ''}</div>`; }).join('')}
              ${b.lookText ? `<div id="${id}s" style="position:absolute;left:30px;top:150px;transform:rotate(-9deg);font:900 42px Nunito;color:#c8443a;border:6px solid #c8443a;border-radius:12px;padding:2px 16px;background:#fbf6eaee;white-space:nowrap">${esc(b.lookText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); if (G.icon) code += drawCode(`#${id}g`, t + .2, iconSVG(ILLUS, G.icon, 120));
          const rot = h => R2(h * 30), mrot = h => R2(h * 360);
          code += `tl.set('#${id}hh',{rotation:${rot(h0)},svgOrigin:'0 0'},0);tl.set('#${id}mh',{rotation:${mrot(h0)},svgOrigin:'0 0'},0);` + S2.map((_, i) => `tl.set('#${id}c${i}',{opacity:0},0);`).join('') + (b.lookText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .5; const nh = S2.length + (tl2 ? 1 : 0);
          S2.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .7 + i * 1.6)); pv = ti + .7; const hh = h0 + (h1 - h0) * (i + 1) / nh;
            code += `tl.to('#${id}p${i}',{opacity:1,duration:.1,immediateRender:false},${R2(ti)});tl.fromTo('#${id}p${i}',{strokeDashoffset:1},{strokeDashoffset:0,duration:.45,ease:'power1.out',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}c${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti + .35)});`;
            if (s.icon) code += drawCode(`#${id}c${i}`, ti + .45, iconSVG(ILLUS, s.icon, 80));
            code += `tl.to('#${id}hh',{rotation:${rot(hh)},duration:.6,ease:'power2.inOut',immediateRender:false},${R2(ti + .3)});tl.to('#${id}mh',{rotation:${mrot(hh)},duration:.6,ease:'power2.inOut',immediateRender:false},${R2(ti + .3)});`;
            code += `tl.to('#${id}g',{opacity:${R2(Math.max(.55, 1 - (i + 1) * .1))},duration:.4,immediateRender:false},${R2(ti + .4)});`;
            sfx.push({ t: ti, k: 'scribble' }, { t: ti + .35, k: 'pop' }); });
          if (tl2) { const tg = Math.max(tl2, pv);
            code += `tl.to('#${id}hh',{rotation:${rot(h1)},duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tg)});tl.to('#${id}mh',{rotation:${mrot(h1)},duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tg)});`;
            code += `tl.to('#${id}g',{opacity:.4,backgroundColor:'#e8e2d6',duration:.5,immediateRender:false},${R2(tg + .2)});`;
            if (b.lookText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tg + .6)});`;
            sfx.push({ t: tg, k: 'tick' }, { t: tg + .3, k: 'tick' }, ...(b.lookText ? [{ t: tg + .85, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1.4)});`;
          out(); break; }
        // rummage: a sports bag that jiggles; each item pops out of it and drops back in (pretending to look for something) with « … »;
        // invite = a message bubble slides in (« Tu viens ? »), the bag zips shut + stamp — waiting to be asked, then being given a place
        case 'rummage': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (I.length < 1 || I.length > 4) throw new Error(`${where}: rummage needs 1–4 items`);
          const inv = b.invite ? (typeof b.invite === 'string' ? { text: b.invite } : b.invite) : null, ti0 = inv ? +R2(tAt(inv, t + 1 + I.length * 1.6)) : null;
          box(`<div class="st-lkc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1300px;height:500px">
              <svg viewBox="0 0 700 500" width="700" height="500" style="position:absolute;left:0;top:0"><g id="${id}bg" filter="${P}">
                <path d="M150 210 C150 150 550 150 550 210" stroke="#3a2e28" stroke-width="16" fill="none"/>
                <path d="M90 250 C90 200 610 200 610 250 V420 C610 450 590 460 560 460 H140 C110 460 90 450 90 420Z" fill="#2f4d7a" stroke="#3a2e28" stroke-width="6"/>
                <path d="M90 360 H610" stroke="#c8443a" stroke-width="14"/><ellipse cx="350" cy="236" rx="190" ry="26" fill="#1d2a3f" id="${id}o"/>
                <path id="${id}zp" d="M160 236 H540" stroke="#c9c9cf" stroke-width="8" stroke-dasharray="6 6" opacity="0"/>
                <circle cx="100" cy="300" r="12" fill="#f3c96b"/><circle cx="600" cy="300" r="12" fill="#f3c96b"/></g></svg>
              ${I.map((it, i) => `<div id="${id}i${i}" style="position:absolute;left:${190 + (i % 2) * 160}px;top:30px;width:180px;text-align:center"><div class="st-lkic">${it.icon ? iconSVG(ILLUS, it.icon, 180) : ''}</div><div style="font:800 28px Nunito;color:#3a2e28;white-space:nowrap">${esc(it.text)}</div></div>`).join('')}
              <div id="${id}d" style="position:absolute;left:640px;top:170px;font:900 70px Nunito;color:#8a7a6a">…</div>
              ${inv ? `<div id="${id}v" style="position:absolute;left:760px;top:90px;max-width:520px;background:#e4f1dc;border:5px solid #3a2e28;border-radius:26px 26px 26px 6px;padding:16px 24px;font:800 38px Nunito;color:#3a2e28;line-height:1.2">${esc(inv.text)}</div>` : ''}
              ${b.inviteText ? `<div id="${id}s" style="position:absolute;left:800px;top:330px;transform:rotate(-6deg);font:900 44px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 18px;background:#fbf6eaee;white-space:nowrap">${esc(b.inviteText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += I.map((_, i) => `tl.set('#${id}i${i}',{opacity:0,y:120,scale:.6},0);`).join('') + `tl.set('#${id}d',{opacity:0},0);` + (inv ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.inviteText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const stopAt = ti0 ?? (end ? +end : OUT); let pv = t + .5;
          I.forEach((it, i) => { const ta = Math.max(pv, tAt(it, t + .6 + i * 1.6)); pv = ta + 1.5; if (ta > stopAt - .3) return;
            code += `tl.fromTo('#${id}bg',{rotation:0},{rotation:2.5,duration:.09,yoyo:true,repeat:5,svgOrigin:'350 460',ease:'none',immediateRender:false},${R2(ta)});`;
            code += `tl.to('#${id}i${i}',{opacity:1,y:-30,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ta + .3)});`;
            if (it.icon) code += drawCode(`#${id}i${i}`, ta + .35, iconSVG(ILLUS, it.icon, 180), .5);
            code += `tl.to('#${id}i${i}',{opacity:0,y:120,scale:.6,duration:.35,ease:'power2.in',immediateRender:false},${R2(Math.min(stopAt - .1, ta + 1.3))});`;
            sfx.push({ t: ta, k: 'paper' }, { t: ta + .3, k: 'pop' }); });
          const dEnd = stopAt, nd = Math.max(1, Math.floor((dEnd - t - .6) / .7));
          code += `tl.fromTo('#${id}d',{opacity:.2},{opacity:1,duration:.35,yoyo:true,repeat:${nd * 2 - 1},ease:'sine.inOut',immediateRender:false},${R2(t + .6)});tl.set('#${id}d',{opacity:0},${R2(dEnd)});`;
          if (ti0) { code += `tl.fromTo('#${id}v',{opacity:0,x:120},{opacity:1,x:0,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(ti0)});`;
            code += `tl.to('#${id}o',{attr:{ry:4},duration:.4,ease:'power2.inOut',immediateRender:false},${R2(ti0 + .6)});tl.to('#${id}zp',{opacity:1,duration:.3,immediateRender:false},${R2(ti0 + .7)});`;
            if (b.inviteText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(ti0 + 1.2)});`;
            sfx.push({ t: ti0, k: 'vibrate' }, { t: ti0 + .2, k: 'ding' }, { t: ti0 + .6, k: 'swish' }, ...(b.inviteText ? [{ t: ti0 + 1.45, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (ti0 ?? pv) + 1.6)});`;
          out(); break; }
        // reschedule: a week strip; the job block sits on day `from`, a sticky note (« de préférence ») pops on it at noteAt;
        // moveAt = the block slides to day `to`, and the freed day gets `keep` (icon + text) on a green glow — negotiating a day, protecting a slot
        case 'reschedule': { const D = b.days ?? ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], f = b.from ?? 2, to = b.to ?? 3, CW = 230; if (!b.item) throw new Error(`${where}: reschedule needs item`);
          const tn = b.noteAt ? +R2(wordT(k, b.noteAt, where)) : null, tm = b.moveAt ? +R2(wordT(k, b.moveAt, where)) : null, KP = typeof b.keep === 'string' ? { text: b.keep } : b.keep;
          box(`<div class="st-lkc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:${D.length * CW}px;height:420px">
              ${D.map((d, i) => `<div id="${id}col${i}" style="position:absolute;left:${i * CW + 8}px;top:0;width:${CW - 16}px;height:400px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px"><div style="background:${i === f ? '#f3c96b' : '#e9dcc4'};border-bottom:4px solid #3a2e28;border-radius:10px 10px 0 0;font:800 30px Nunito;color:#3a2e28;text-align:center;padding:6px 0">${esc(d)}</div></div>`).join('')}
              <div id="${id}it" style="position:absolute;left:${f * CW + 22}px;top:80px;width:${CW - 44}px;height:150px;background:#d9774b;border:4px solid #3a2e28;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:800 28px Nunito;color:#fffaf0;line-height:1.15">${b.itemIcon ? `<div class="st-lkic">${iconSVG(ILLUS, b.itemIcon, 70)}</div>` : ''}${esc(b.item)}${b.itemSub ? `<span style="font:700 24px Nunito;opacity:.85">${esc(b.itemSub)}</span>` : ''}</div>
              ${b.note ? `<div id="${id}n" style="position:absolute;left:${f * CW + 30}px;top:250px;width:${CW - 50}px;transform:rotate(-5deg);background:#f7e27a;border:3px solid #c9b14a;padding:8px;font:700 34px Caveat,cursive;color:#3a2e28;text-align:center">${esc(b.note)}</div>` : ''}
              ${KP ? `<div id="${id}k" style="position:absolute;left:${f * CW + 22}px;top:80px;width:${CW - 44}px;text-align:center"><div class="st-lkic">${KP.icon ? iconSVG(ILLUS, KP.icon, 120) : ''}</div><div style="font:700 36px Caveat,cursive;color:#5f8a4a;line-height:1.1">${esc(KP.text)}</div></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); if (b.itemIcon) code += drawCode(`#${id}it`, t + .2, iconSVG(ILLUS, b.itemIcon, 70));
          code += `tl.fromTo('#${id}it',{opacity:0,y:-60},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(t + .3)});` + (b.note ? `tl.set('#${id}n',{opacity:0},0);` : '') + (KP ? `tl.set('#${id}k',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          sfx.push({ t: t + .3, k: 'thud' });
          if (b.note) { const tt = tn ?? t + 1.2; code += `tl.fromTo('#${id}n',{opacity:0,scale:.4,rotation:-20},{opacity:1,scale:1,rotation:-5,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tt)});tl.to('#${id}n',{scale:1.1,duration:.18,yoyo:true,repeat:3,immediateRender:false},${R2(tt + .6)});`; sfx.push({ t: tt, k: 'paper' }); }
          if (tm) { code += `tl.to('#${id}it',{x:${(to - f) * CW},rotation:3,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tm)});tl.to('#${id}it',{rotation:0,duration:.25,immediateRender:false},${R2(tm + .7)});`;
            if (b.note) code += `tl.to('#${id}n',{x:${(to - f) * CW},y:20,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tm + .1)});`;
            code += `tl.to('#${id}col${f}',{backgroundColor:'#e4f1dc',borderColor:'#5f8a4a',duration:.4,immediateRender:false},${R2(tm + .7)});`;
            if (KP) { code += `tl.fromTo('#${id}k',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tm + .9)});`; if (KP.icon) code += drawCode(`#${id}k`, tm + 1, iconSVG(ILLUS, KP.icon, 120)); }
            sfx.push({ t: tm, k: 'swish' }, { t: tm + .8, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tm ?? t + 1) + 1.6)});`;
          out(); break; }
        // recorder: a handheld field recorder (● REC blinking) and a waveform that grows left → right for the whole beat;
        // each sound = louder bars at that moment + a tag (icon + text) above it — recording a place, collecting sounds
        case 'recorder': { const S2 = (b.sounds || []).map(x => typeof x === 'string' ? { text: x } : x); if (S2.length > 5) throw new Error(`${where}: recorder takes 0–5 sounds`);
          const te = end ? +end : OUT, span = Math.max(1, te - t - .8), N = 64, WX = 440, WW = 1040;
          let pv = t + .6; const ST2 = S2.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .8 + i * 2)); pv = ti + 1; return ti; });
          const fr = ti => Math.min(.97, Math.max(.03, (ti - t - .3) / span));
          let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          const H = Array.from({ length: N }, (_, i) => { const loud = ST2.some(ti => Math.abs(i / N - fr(ti)) < .035); return loud ? 70 + rr() * 60 : 10 + rr() * 22; });
          const bw = WW / N;
          box(`<div class="st-lkc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1500px;height:480px">
              <svg viewBox="0 0 1500 480" width="1500" height="480" style="position:absolute;left:0;top:0"><g filter="${P}">
                <circle cx="190" cy="92" r="64" fill="#5a5a68" stroke="#3a2e28" stroke-width="6"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${140 + i * 25} 50 v84" stroke="#7a7a88" stroke-width="3"/>`).join('')}
                <rect x="110" y="150" width="160" height="300" rx="22" fill="#3a3a48" stroke="#3a2e28" stroke-width="6"/><rect x="130" y="176" width="120" height="84" rx="8" fill="#9cc0d8"/>
                <circle id="${id}r" cx="152" cy="200" r="11" fill="#c8443a"/><text x="200" y="208" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="22" fill="#3a2e28">${esc(b.rec ?? 'REC')}</text>
                <rect x="142" y="226" width="96" height="16" rx="4" fill="#5f8a4a" id="${id}lv"/>${[0, 1, 2].map(i => `<circle cx="${152 + i * 38}" cy="300" r="13" fill="#5a5a68"/>`).join('')}<rect x="150" y="340" width="80" height="80" rx="10" fill="#4a4a58"/>
                <path d="M${WX} 300 H${WX + WW}" stroke="#c9b48e" stroke-width="4"/>
                ${H.map((h, i) => `<rect id="${id}w${i}" x="${R2(WX + i * bw + 2)}" y="${R2(300 - h)}" width="${R2(bw - 5)}" height="${R2(h * 2)}" rx="3" fill="${h > 60 ? '#d9774b' : '#5b7398'}"/>`).join('')}</g>
                <path id="${id}cur" d="M${WX} 150 V450" stroke="#c8443a" stroke-width="4"/></svg>
              ${S2.map((s, i) => `<div id="${id}t${i}" style="position:absolute;left:${R2(WX + fr(ST2[i]) * WW)}px;top:${i % 2 ? 84 : 0}px;transform:translateX(-50%);text-align:center;background:#fffaf0;border:4px solid #3a2e28;border-radius:12px;padding:4px 12px;z-index:${i % 2 ? 2 : 1}"><div class="st-lkic">${s.icon ? iconSVG(ILLUS, s.icon, 70) : ''}</div><div style="font:800 26px Nunito;color:#3a2e28;white-space:nowrap">${esc(s.text)}</div></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += H.map((_, i) => `tl.set('#${id}w${i}',{scaleY:0,transformOrigin:'50% 50%'},0);`).join('') + S2.map((_, i) => `tl.set('#${id}t${i}',{opacity:0},0);`).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          H.forEach((_, i) => code += `tl.to('#${id}w${i}',{scaleY:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(t + .3 + span * i / N)});`);
          code += `tl.fromTo('#${id}cur',{x:0},{x:${WW},duration:${R2(span)},ease:'none',immediateRender:false},${R2(t + .3)});`;
          code += `tl.fromTo('#${id}r',{opacity:1},{opacity:.15,duration:.45,yoyo:true,repeat:${Math.max(1, Math.floor(span / .45)) | 1},ease:'steps(1)',immediateRender:false},${R2(t + .3)});`;
          S2.forEach((s, i) => { const ti = ST2[i]; code += `tl.fromTo('#${id}t${i}',{opacity:0,y:30,scale:.5},{opacity:1,y:0,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}lv',{scaleX:.4},{scaleX:1,duration:.15,yoyo:true,repeat:5,transformOrigin:'0 50%',immediateRender:false},${R2(ti)});`;
            if (s.icon) code += drawCode(`#${id}t${i}`, ti + .1, iconSVG(ILLUS, s.icon, 70), .5);
            sfx.push({ t: ti, k: 'pop' }); });
          sfx.push({ t: t + .3, k: 'click' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .5)});`;
          out(); break; }
        // ---------- « 1 % » kit (2026-12-22, ep60 — penser comme les 1 %) ----------
        // samelife: life cards that all stay the same (each gets a « = » badge) + a head in profile; changeAt = only the head changes: a bulb lights up inside + `change`
        case 'samelife': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (I.length < 2 || I.length > 6) throw new Error(`${where}: samelife needs 2–6 items`);
          const tc = b.changeAt ? +R2(wordT(k, b.changeAt, where)) : null, cols = I.length > 4 ? 3 : 2, CW = cols === 3 ? 270 : 330;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1500px;height:490px">
              ${I.map((s, i) => `<div id="${id}c${i}" style="position:absolute;left:${(i % cols) * (CW + 24)}px;top:${Math.floor(i / cols) * 236 + 10}px;width:${CW}px;height:212px;box-sizing:border-box;background:#fffaf0;border:5px solid #3a2e28;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">${s.icon ? iconSVG(ILLUS, s.icon, 150) : ''}<div style="font:800 34px Nunito;color:#3a2e28;text-align:center;line-height:1.1">${esc(s.text)}</div>
                <b id="${id}e${i}" style="position:absolute;right:-16px;top:-18px;width:54px;height:54px;border-radius:50%;background:#8a7a6a;color:#fffaf0;font:900 38px/50px Nunito;text-align:center;border:4px solid #3a2e28;box-sizing:border-box">=</b></div>`).join('')}
              <svg viewBox="0 0 560 490" width="560" height="490" style="position:absolute;right:0;top:0"><g filter="${P}">
                <path d="M190 480 V400 C110 390 96 350 100 306 L66 292 L102 226 C100 110 190 40 300 44 C420 48 490 140 470 250 C460 310 420 340 420 400 V480Z" fill="#f2d3b8" stroke="#3a2e28" stroke-width="7" stroke-linejoin="round"/>
                <path id="${id}br" d="M190 210 C170 130 250 90 310 96 C390 100 430 160 414 220 C400 270 330 280 290 262 C250 280 200 260 190 210Z" fill="#d9d0bd" stroke="#3a2e28" stroke-width="5"/>
                <g id="${id}bu"><g stroke="#e0a030" stroke-width="8" stroke-linecap="round"><path d="M302 60 V20 M200 96 L168 66 M404 96 L438 66 M160 190 H120 M446 190 H488"/></g><path d="M262 176 a40 40 0 1 1 80 0 c0 24 -18 30 -20 48 h-40 c-2 -18 -20 -24 -20 -48Z" fill="#f7d46a" stroke="#3a2e28" stroke-width="5"/><path d="M286 236 h32 M290 248 h24" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/></g></g></svg>
              ${b.change ? `<div id="${id}s" style="position:absolute;right:0;top:400px;width:560px;text-align:center"><span style="display:inline-block;transform:rotate(-3deg);font:900 42px Nunito;color:#b8552a;border:6px solid #b8552a;border-radius:12px;padding:2px 18px;background:#fbf6ea;white-space:nowrap">${esc(b.change)}</span></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); hide0(`#${id}bu`, ...I.flatMap((_, i) => [`#${id}c${i}`, `#${id}e${i}`]), b.change && `#${id}s`, b.label && `#${id}l`);
          let pv = t; I.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .25 + i * .7)); pv = ti + .3; show(`#${id}c${i}`, ti, '{opacity:0,scale:.4}', '{opacity:1,scale:1}'); if (s.icon) code += drawCode(`#${id}c${i}`, ti + .1, iconSVG(ILLUS, s.icon, 150)); show(`#${id}e${i}`, ti + .45, '{opacity:0,scale:2}', '{opacity:1,scale:1}'); sfx.push({ t: ti, k: 'pop' }, { t: ti + .45, k: 'tick' }); });
          if (tc) { const tt = Math.max(tc, pv); code += `tl.to('#${id}br',{fill:'#f6c9a6',duration:.3,immediateRender:false},${R2(tt)});`; show(`#${id}bu`, tt, "{opacity:0,scale:.3,transformOrigin:'50% 60%'}", '{opacity:1,scale:1}');
            I.forEach((_, i) => code += `tl.to('#${id}c${i}',{opacity:.55,duration:.4,immediateRender:false},${R2(tt)});`); if (b.change) stampIn(`#${id}s`, tt + .5); sfx.push({ t: tt, k: 'ding' }); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : (tc ?? pv) + 1.4);
          out(); break; }
        // affiche: a poster close up; farAt = it shrinks to the other side of a street (dashed sight line from an eye) + farText; missAt = an empty dashed slot + « ? » where the
        // key word should be; addAt = the word is stamped in red; lines = short promises ticked one by one — is the message readable for somebody who doesn't know?
        case 'affiche': { if (!b.word) throw new Error(`${where}: affiche needs word`); const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x); if (L.length > 4) throw new Error(`${where}: affiche takes 0–4 lines`);
          const tf = b.farAt ? +R2(wordT(k, b.farAt, where)) : null, tm = b.missAt ? +R2(wordT(k, b.missAt, where)) : null, ta = b.addAt ? +R2(wordT(k, b.addAt, where)) : null;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1500px;height:520px">
              <svg id="${id}st" viewBox="0 0 1500 520" width="1500" height="520" style="position:absolute;left:0;top:0"><g filter="${P}">
                <rect x="0" y="420" width="1500" height="90" fill="#b9b3a8" stroke="#3a2e28" stroke-width="5"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${40 + i * 165}" y="458" width="90" height="12" fill="#fbf6ea"/>`).join('')}
                <path d="M30 240 q90 -90 180 0 q-90 90 -180 0Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="7"/><circle cx="120" cy="240" r="34" fill="#5f7f9a" stroke="#3a2e28" stroke-width="5"/><circle cx="120" cy="240" r="14" fill="#3a2e28"/></g>
                <path id="${id}sl" d="M225 240 H1130" stroke="#b8552a" stroke-width="6" stroke-dasharray="6 18" stroke-linecap="round" fill="none"/></svg>
              <div id="${id}p" style="position:absolute;left:560px;top:0;width:380px;height:500px;box-sizing:border-box;background:#fffaf0;border:6px solid #3a2e28;border-radius:8px;padding:20px 16px;text-align:center;box-shadow:8px 10px 0 rgba(58,46,40,.16)">
                <div style="font:700 42px 'Playfair Display';color:#2f4d7a;line-height:1.1">${esc(b.head ?? '')}</div>
                <svg viewBox="0 0 320 210" width="320" height="210" style="margin-top:12px"><g filter="${P}">${[['#d9774b', 80, 110, -14], ['#8fae8b', 165, 90, 4], ['#5f7f9a', 245, 116, 18]].map(([c, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="${c}" stroke="#3a2e28" stroke-width="4"><path d="M-30 60 C-40 10 -34 -6 -34 -30 q8 -12 16 0 L-14 -4 L-14 -56 q8 -12 16 0 L4 -6 L10 -52 q9 -10 16 2 L22 4 L34 -14 q12 -4 12 8 C36 30 34 40 26 60Z"/></g>`).join('')}</g></svg>
                <div id="${id}sl0" style="position:absolute;left:36px;right:36px;bottom:40px;height:96px;border:6px dashed #c8443a;border-radius:12px;font:900 64px/84px Nunito;color:#c8443a">?</div>
                <div id="${id}w" style="position:absolute;left:0;right:0;bottom:44px"><span style="display:inline-block;transform:rotate(-5deg);background:#c8443a;color:#fffaf0;font:900 56px Nunito;padding:4px 24px;border-radius:10px;border:4px solid #3a2e28;white-space:nowrap">${esc(b.word)}</span></div></div>
              ${b.farText ? `<div id="${id}f" style="position:absolute;left:330px;top:150px;width:700px;text-align:center;font:700 50px Caveat,cursive;color:#b8552a">${esc(b.farText)}</div>` : ''}
              ${L.map((s, i) => `<div id="${id}k${i}" style="position:absolute;left:1000px;top:${60 + i * 110}px;display:flex;align-items:center;gap:18px;font:800 42px Nunito;color:#3a2e28;white-space:nowrap"><b style="width:58px;height:58px;border-radius:50%;background:#5f8a4a;color:#fffaf0;font:900 36px/58px Nunito;text-align:center">✓</b>${esc(s.text)}</div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          usesCaveat = true; popIn(); hide0(`#${id}st`, `#${id}sl0`, `#${id}w`, b.farText && `#${id}f`, b.label && `#${id}l`, ...L.map((_, i) => `#${id}k${i}`)); sfx.push({ t, k: 'paper' });
          let pv = t + .5; if (L.length && !tf) code += `tl.to('#${id}p',{x:-260,duration:.5,ease:'power2.inOut',immediateRender:false},${R2(t + .5)});`;
          if (tf) { const tt = Math.max(tf, pv); pv = tt + .8; code += `tl.to('#${id}st',{opacity:1,duration:.4,immediateRender:false},${R2(tt)});tl.to('#${id}p',{x:560,y:60,scale:.42,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tt)});`; if (b.farText) show(`#${id}f`, tt + .5); sfx.push({ t: tt, k: 'whoosh' }); }
          if (tm) { const tt = Math.max(tm, pv); pv = tt + .6; if (tf) { code += `tl.to('#${id}st',{opacity:0,duration:.4,immediateRender:false},${R2(tt - .3)});tl.to('#${id}p',{x:${L.length ? -260 : 0},y:0,scale:1,duration:.5,ease:'power2.inOut',immediateRender:false},${R2(tt - .3)});` + (b.farText ? `tl.to('#${id}f',{opacity:0,duration:.2,immediateRender:false},${R2(tt - .3)});` : ''); }
            show(`#${id}sl0`, tt, '{opacity:0,scale:1.5}', '{opacity:1,scale:1}'); sfx.push({ t: tt, k: 'buzz' }); }
          L.forEach((s, i) => { const ti = Math.max(pv, tAt(s, pv + .2 + i * .9)); pv = ti + .3; show(`#${id}k${i}`, ti, '{opacity:0,x:-40}', '{opacity:1,x:0}'); sfx.push({ t: ti, k: 'tick' }); });
          if (ta) { code += `tl.to('#${id}sl0',{opacity:0,duration:.15,immediateRender:false},${R2(ta)});`; stampIn(`#${id}w`, ta); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : pv + .6);
          out(); break; }
        // stylos: a notebook page and three pens (blue, green, red): the blue pen writes `text`, underAt = the green one underlines it, tinyAt = the red one adds a TINY « ? »;
        // foundAt = a magnifier circles it + tinyLabel — pretending to understand, the question nobody asked.
        case 'stylos': { if (!b.text) throw new Error(`${where}: stylos needs text`);
          const tw = b.writeAt ? +R2(wordT(k, b.writeAt, where)) : t + .5, tu = b.underAt ? +R2(wordT(k, b.underAt, where)) : null, tq = b.tinyAt ? +R2(wordT(k, b.tinyAt, where)) : null, tf = b.foundAt ? +R2(wordT(k, b.foundAt, where)) : null;
          const PC = ['#2f5f9e', '#4f8a4a', '#c8443a'], pen = i => `<svg id="${id}p${i}" viewBox="0 0 60 260" width="60" height="260" style="position:absolute;left:${1130 + i * 96}px;top:120px"><g filter="${P}"><rect x="14" y="10" width="32" height="170" rx="8" fill="${PC[i]}" stroke="#3a2e28" stroke-width="5"/><path d="M14 180 h32 l-16 60Z" fill="#f2d3b8" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><path d="M24 218 h12 l-6 22Z" fill="${PC[i]}"/><path d="M44 24 v80" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/></g></svg>`;
          const TW = Math.min(820, String(b.text).length * 34);
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1420px;height:480px">
              <div style="position:absolute;left:0;top:0;width:1050px;height:470px;box-sizing:border-box;background:repeating-linear-gradient(#fffdf6 0 58px,#cfdbe6 58px 62px);border:6px solid #3a2e28;border-radius:14px;box-shadow:8px 10px 0 rgba(58,46,40,.16)"><i style="position:absolute;left:96px;top:0;bottom:0;border-left:4px solid #e3a39a"></i>
                <div id="${id}tx" style="position:absolute;left:130px;top:112px;width:900px;font:700 92px/1.1 Caveat,cursive;color:${PC[0]};white-space:nowrap">${esc(b.text)}</div>
                <svg viewBox="0 0 900 60" width="900" height="60" style="position:absolute;left:120px;top:214px;overflow:visible"><path id="${id}un" d="M8 20 Q${TW * .25} 4 ${TW * .5} 18 T${TW} 14 M${TW} 30 Q${TW * .6} 20 20 38" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="${PC[1]}" stroke-width="8" stroke-linecap="round"/></svg>
                <div id="${id}q" style="position:absolute;left:760px;top:330px;font:800 30px Nunito;color:${PC[2]}">?</div>
                <svg id="${id}m" viewBox="0 0 220 220" width="220" height="220" style="position:absolute;left:690px;top:260px"><g filter="${P}"><path d="M142 142 L206 206" stroke="#6b4a36" stroke-width="20" stroke-linecap="round"/><circle cx="80" cy="86" r="68" fill="#fffaf0" stroke="#3a2e28" stroke-width="9"/></g><text x="80" y="122" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="104" fill="${PC[2]}">?</text></svg>
                ${b.tinyLabel ? `<div id="${id}ql" style="position:absolute;left:130px;top:330px;width:540px;font:700 46px Caveat,cursive;color:${PC[2]}">${esc(b.tinyLabel)}</div>` : ''}</div>
              ${[0, 1, 2].map(pen).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          usesCaveat = true; popIn(); hide0(`#${id}tx`, `#${id}q`, `#${id}m`, b.tinyLabel && `#${id}ql`, b.label && `#${id}l`);
          const hop = (i, x, y, tt, dd, x2) => { code += `tl.to('#${id}p${i}',{x:${x},y:${y},rotation:28,duration:.35,ease:'power2.out',immediateRender:false},${R2(tt - .35)});tl.to('#${id}p${i}',{x:${x2},duration:${dd},ease:'none',immediateRender:false},${R2(tt)});tl.to('#${id}p${i}',{x:0,y:0,rotation:0,duration:.4,ease:'power2.inOut',immediateRender:false},${R2(tt + dd + .05)});`; };
          code += `tl.fromTo('#${id}tx',{opacity:1,clipPath:'inset(-20% 100% -20% 0%)'},{opacity:1,clipPath:'inset(-20% 0% -20% 0%)',duration:1.2,ease:'none',immediateRender:false},${R2(tw)});`; hop(0, -930, -120, tw, 1.2, -930 + TW); sfx.push({ t: tw, k: 'scribble' }, { t: tw + .6, k: 'scribble' });
          let pv = tw + 1.7;
          if (tu) { const tt = Math.max(tu, pv); pv = tt + 1.2; code += `tl.to('#${id}un',{strokeDashoffset:0,duration:.8,ease:'none',immediateRender:false},${R2(tt)});`; hop(1, -1030, -30, tt, .8, -1030 + TW); sfx.push({ t: tt, k: 'scribble' }); }
          if (tq) { const tt = Math.max(tq, pv); pv = tt + .8; show(`#${id}q`, tt, '{opacity:0,scale:.3}', '{opacity:1,scale:1}'); hop(2, -480, 80, tt, .3, -474); if (b.tinyLabel) show(`#${id}ql`, tt + .3); sfx.push({ t: tt, k: 'tick' }); }
          if (tf) { const tt = Math.max(tf, pv); show(`#${id}m`, tt, '{opacity:0,x:120,y:-60,rotation:20}', '{opacity:1,x:0,y:0,rotation:0}'); sfx.push({ t: tt, k: 'swish' }); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : pv + .6);
          out(); break; }
        // quiproquo: one vague phrase on a banner, 2–4 people each imagine something else (thought bubbles pop one by one); realAt + real (index of the right
        // bubble, or -1 = none) = wrong ones get ✗ and fade, the right one lights up ✓ + realText — same word, different ideas
        case 'quiproquo': { const G = (b.groups || []).map(x => typeof x === 'string' ? { text: x } : x), n = G.length; if (!b.word || n < 2 || n > 4) throw new Error(`${where}: quiproquo needs word + 2–4 groups`);
          const tr = b.realAt ? +R2(wordT(k, b.realAt, where)) : null, W2 = 1500, gw = W2 / n, bw = Math.min(420, gw - 40);
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:${W2}px;height:540px">
              <div style="position:absolute;left:0;right:0;top:0;text-align:center"><span id="${id}w" style="display:inline-block;background:#fff6c9;border:5px solid #3a2e28;border-radius:14px;padding:10px 34px;font:800 48px Nunito;color:#3a2e28;white-space:nowrap">${esc(b.word)}</span></div>
              ${G.map((g, i) => { const cx = gw * (i + .5); return `<svg viewBox="0 0 ${W2} 540" width="${W2}" height="540" style="position:absolute;left:0;top:0"><path id="${id}a${i}" d="M${W2 / 2 + (cx - W2 / 2) * .35} 92 Q${(cx + W2 / 2) / 2} 120 ${cx} 142" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="#b8552a" stroke-width="6" stroke-linecap="round"/></svg>
                <div id="${id}g${i}" style="position:absolute;left:${cx - bw / 2}px;top:150px;width:${bw}px;height:230px;box-sizing:border-box;background:#fffaf0;border:5px solid #3a2e28;border-radius:110px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 34px">${g.icon ? iconSVG(ILLUS, g.icon, 150) : ''}<div style="font:800 34px Nunito;color:#3a2e28;text-align:center;line-height:1.1">${esc(g.text)}</div>
                  <i style="position:absolute;left:50%;bottom:-32px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#fffaf0;border:4px solid #3a2e28;box-sizing:border-box"></i>
                  <b id="${id}k${i}" style="position:absolute;right:6px;top:-22px;width:66px;height:66px;border-radius:50%;background:${i === b.real ? '#5f8a4a' : '#c8443a'};color:#fffaf0;font:900 40px/66px Nunito;text-align:center">${i === b.real ? '✓' : '✗'}</b></div>
                <svg id="${id}h${i}" viewBox="0 0 120 120" width="120" height="120" style="position:absolute;left:${cx - 60}px;top:418px"><g filter="${P}"><path d="M12 118 q0 -50 48 -50 q48 0 48 50Z" fill="${['#d9774b', '#5f7f9a', '#8fae8b', '#7a5a8a'][i]}" stroke="#3a2e28" stroke-width="5"/><circle cx="60" cy="38" r="28" fill="${['#d9774b', '#5f7f9a', '#8fae8b', '#7a5a8a'][i]}" stroke="#3a2e28" stroke-width="5"/></g></svg>`; }).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); hide0(...G.flatMap((_, i) => [`#${id}g${i}`, `#${id}k${i}`, `#${id}h${i}`]), b.label && `#${id}l`);
          let pv = t + .5; G.forEach((g, i) => { const ti = Math.max(pv, tAt(g, t + .8 + i * 1.6)); pv = ti + .6; show(`#${id}h${i}`, ti - .1, '{opacity:0,y:40}', '{opacity:1,y:0}'); code += `tl.to('#${id}a${i}',{strokeDashoffset:0,duration:.35,immediateRender:false},${R2(ti)});`; show(`#${id}g${i}`, ti + .15, '{opacity:0,scale:.3}', '{opacity:1,scale:1}'); if (g.icon) code += drawCode(`#${id}g${i}`, ti + .25, iconSVG(ILLUS, g.icon, 150)); sfx.push({ t: ti + .15, k: 'pop' }); });
          if (tr) { const tt = Math.max(tr, pv); G.forEach((_, i) => { const ok = i === b.real; stampIn(`#${id}k${i}`, tt + (ok ? .3 : 0)); code += ok ? `tl.to('#${id}g${i}',{backgroundColor:'#dcebcf',scale:1.06,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tt + .3)});` : `tl.to('#${id}g${i}',{opacity:.5,duration:.4,immediateRender:false},${R2(tt + .3)});`; }); sfx.push({ t: tt + .4, k: b.real >= 0 ? 'ding' : 'buzz' }); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : (tr ?? pv) + 1);
          out(); break; }
        // attente: an open diary on a desk; waitAt = nobody speaks: a ring fills while the seconds tick 1…n (d seconds of screen time) with « … »; dateAt = `date` is circled in red
        // on the diary page + stamp — holding a silence until you get an answer
        case 'attente': { const n = b.n ?? 10, tw = b.waitAt ? +R2(wordT(k, b.waitAt, where)) : t + .8, td = b.dateAt ? +R2(wordT(k, b.dateAt, where)) : null, dd = Math.max(1, Math.min(b.d ?? 5, (td ?? (end ? +end : OUT)) - tw - .3));
          if (n < 2 || n > 12) throw new Error(`${where}: attente takes n 2–12`); const CD = 28, hot = b.hot ?? 27;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1400px;height:500px">
              <svg viewBox="0 0 860 480" width="860" height="480" style="position:absolute;left:0;top:10px"><g filter="${P}"><path d="M20 40 Q220 10 430 46 Q640 10 840 40 V440 Q640 410 430 446 Q220 410 20 440Z" fill="#fffdf6" stroke="#3a2e28" stroke-width="7" stroke-linejoin="round"/><path d="M430 46 V446" stroke="#3a2e28" stroke-width="5"/>
                ${Array.from({ length: 5 }, (_, i) => `<path d="M70 ${140 + i * 56} h${[290, 240, 300, 200, 260][i]}" stroke="#cfc4ae" stroke-width="7" stroke-linecap="round"/>`).join('')}
                ${Array.from({ length: CD }, (_, i) => `<rect x="${474 + (i % 7) * 49}" y="${136 + Math.floor(i / 7) * 66}" width="40" height="52" rx="5" fill="${i % 7 > 4 ? '#efe6d2' : '#fffaf0'}" stroke="#8a7a6a" stroke-width="3"/><text x="${494 + (i % 7) * 49}" y="${171 + Math.floor(i / 7) * 66}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="22" fill="#3a2e28">${i + 1}</text>`).join('')}</g>
                <text x="216" y="104" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="48" fill="#2f4d7a">${esc(b.page ?? 'agenda')}</text><text x="644" y="110" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="48" fill="#2f4d7a">${esc(b.month ?? 'ce mois-ci')}</text>
                <ellipse id="${id}ci" cx="${494 + (hot % 7) * 49}" cy="${162 + Math.floor(hot / 7) * 66}" rx="38" ry="42" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="#c8443a" stroke-width="8"/></svg>
              <svg viewBox="0 0 380 380" width="380" height="380" style="position:absolute;left:960px;top:20px"><g filter="${P}"><circle cx="190" cy="190" r="150" fill="#fffaf0" stroke="#e3d6bb" stroke-width="26"/></g><circle id="${id}rg" cx="190" cy="190" r="150" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="#b8552a" stroke-width="26" stroke-linecap="round" transform="rotate(-90 190 190)"/></svg>
              ${Array.from({ length: n }, (_, i) => `<div id="${id}n${i}" style="position:absolute;left:960px;top:128px;width:380px;text-align:center;font:900 130px/1 Nunito;color:#3a2e28">${i + 1}</div>`).join('')}
              <div style="position:absolute;left:960px;top:262px;width:380px;text-align:center;font:800 30px Nunito;color:#8a7a6a">${esc(b.unit ?? 'secondes')}</div>
              ${b.date ? `<div id="${id}s" style="position:absolute;left:900px;top:410px;width:500px;text-align:center"><span style="display:inline-block;transform:rotate(-4deg);font:900 46px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 18px;background:#fbf6ea;white-space:nowrap">${esc(b.date)}</span></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); hide0(...Array.from({ length: n }, (_, i) => `#${id}n${i}`), b.date && `#${id}s`, b.label && `#${id}l`); sfx.push({ t, k: 'paper' });
          code += `tl.to('#${id}rg',{strokeDashoffset:0,duration:${R2(dd)},ease:'none',immediateRender:false},${R2(tw)});`;
          for (let i = 0; i < n; i++) { const ti = tw + dd * i / n; code += `tl.set('#${id}n${i}',{opacity:1},${R2(ti)});` + (i < n - 1 ? `tl.set('#${id}n${i}',{opacity:0},${R2(tw + dd * (i + 1) / n)});` : ''); sfx.push({ t: ti, k: 'tick' }); }
          if (td) { code += `tl.to('#${id}ci',{strokeDashoffset:0,duration:.5,immediateRender:false},${R2(td)});`; if (b.date) stampIn(`#${id}s`, td + .4); sfx.push({ t: td, k: 'scribble' }); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : (td ?? tw + dd) + 1.2);
          out(); break; }
        // micro: a public meeting seen from the back: rows of heads, a speaker standing with a microphone; each `blah` line piles up in a speech bubble that swells; cutAt + cut = the host's
        // line at the top right, cutOk false → ✗; passAt = the microphone flies to the next person who lights up + passText — handing the floor over, couper la parole
        case 'micro': { const L = (b.blah || []).map(x => typeof x === 'string' ? { text: x } : x), n = L.length; if (n > 5) throw new Error(`${where}: micro takes 0–5 blah lines`);
          const tc = b.cutAt ? +R2(wordT(k, b.cutAt, where)) : null, tp = b.passAt ? +R2(wordT(k, b.passAt, where)) : null, HC = ['#5f7f9a', '#8fae8b', '#7a5a8a', '#d9b46a', '#b5524a', '#6b8f9a'];
          const who = (x, y, s, c, idd = '') => `<g ${idd ? `id="${idd}"` : ''} transform="translate(${x} ${y}) scale(${s})"><path d="M-62 110 q0 -70 62 -70 q62 0 62 70Z" fill="${c}" stroke="#3a2e28" stroke-width="5"/><circle r="38" fill="${c}" stroke="#3a2e28" stroke-width="5"/></g>`;   // game pawns, no faces (only Léa and Mathieu are characters)
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1560px;height:530px">
              <svg viewBox="0 0 1560 530" width="1560" height="530" style="position:absolute;left:0;top:0"><g filter="${P}">
                ${Array.from({ length: 9 }, (_, i) => who(110 + i * 168, 330 + (i % 2) * 8, .8, HC[(i * 2 + 1) % 6])).join('')}
                <g id="${id}sp"><path d="M330 520 V360 q0 -70 80 -70 q80 0 80 70 V520Z" fill="#d9774b" stroke="#3a2e28" stroke-width="6"/><circle cx="410" cy="230" r="54" fill="#d9774b" stroke="#3a2e28" stroke-width="6"/></g>
                <g id="${id}nx"><path d="M1010 520 V390 q0 -62 72 -62 q72 0 72 62 V520Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="6"/><circle cx="1082" cy="276" r="48" fill="#8fae8b" stroke="#3a2e28" stroke-width="6"/></g>
                ${Array.from({ length: 10 }, (_, i) => who(30 + i * 168, 470, 1, HC[i % 6])).join('')}
                <g id="${id}mc"><path d="M500 330 l-26 70" stroke="#3a2e28" stroke-width="20" stroke-linecap="round"/><circle cx="506" cy="312" r="26" fill="#8d9299" stroke="#3a2e28" stroke-width="6"/><path d="M488 304 l34 14 M494 294 l30 12" stroke="#3a2e28" stroke-width="3"/></g></g></svg>
              ${n ? `<div id="${id}bb" style="position:absolute;left:560px;top:0;width:560px;background:#fffaf0;border:5px solid #3a2e28;border-radius:30px 30px 30px 6px;padding:12px 26px;box-sizing:border-box">${L.map((s, i) => `<div id="${id}b${i}" style="font:700 ${n > 3 ? 32 : 36}px/1.3 Nunito;color:#3a2e28;white-space:nowrap">${esc(s.text)}</div>`).join('')}</div>` : ''}
              ${b.cut ? `<div id="${id}c" style="position:absolute;right:0;top:${n ? 40 : 10}px;width:400px;background:#dfeaf7;border:5px solid #2f4d7a;border-radius:26px 26px 6px 26px;padding:14px 22px;box-sizing:border-box;font:800 36px/1.2 Nunito;color:#2f4d7a;text-align:center">${esc(b.cut)}${b.cutOk === undefined ? '' : `<b id="${id}ck" style="position:absolute;right:-22px;top:-26px;width:62px;height:62px;border-radius:50%;background:${b.cutOk ? '#5f8a4a' : '#c8443a'};color:#fffaf0;font:900 38px/62px Nunito">${b.cutOk ? '✓' : '✗'}</b>`}</div>` : ''}
              ${b.passText ? `<div id="${id}s" style="position:absolute;left:560px;top:70px;transform:rotate(-4deg);font:900 44px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 18px;background:#fbf6ea;white-space:nowrap">${esc(b.passText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); hide0(n && `#${id}bb`, ...L.map((_, i) => `#${id}b${i}`), b.cut && `#${id}c`, b.cut && b.cutOk !== undefined && `#${id}ck`, b.passText && `#${id}s`, b.label && `#${id}l`);
          let pv = t + .3; L.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .5 + i * 1.8)); pv = ti + .3; if (!i) show(`#${id}bb`, ti, "{opacity:0,scale:.4,transformOrigin:'0% 100%'}", '{opacity:1,scale:1}'); show(`#${id}b${i}`, ti, '{opacity:0,x:-20}', '{opacity:1,x:0}'); code += `tl.fromTo('#${id}sp',{rotation:0},{rotation:2,svgOrigin:'410 520',duration:.12,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (tc && b.cut) { show(`#${id}c`, tc, '{opacity:0,x:60}', '{opacity:1,x:0}'); sfx.push({ t: tc, k: 'swish' }); if (b.cutOk !== undefined) { const tk = b.cutMarkAt ? +R2(wordT(k, b.cutMarkAt, where)) : tc + 1.2; stampIn(`#${id}ck`, tk); sfx.push({ t: tk + .2, k: b.cutOk ? 'ding' : 'buzz' }); } }
          if (tp) { if (n) code += `tl.to('#${id}bb',{opacity:0,scale:.5,duration:.3,immediateRender:false},${R2(tp - .2)});`; code += `tl.to('#${id}mc',{x:330,y:-150,rotation:180,duration:.4,ease:'power1.out',immediateRender:false},${R2(tp)});tl.to('#${id}mc',{x:660,y:10,rotation:360,duration:.4,ease:'power1.in',immediateRender:false},${R2(tp + .4)});tl.fromTo('#${id}nx',{y:0},{y:-18,duration:.2,yoyo:true,repeat:1,immediateRender:false},${R2(tp + .8)});`; if (b.passText) stampIn(`#${id}s`, tp + .9); sfx.push({ t: tp, k: 'whoosh' }, { t: tp + .8, k: 'ding' }); }
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : (tp ?? pv) + 1.4);
          out(); break; }
        // paralleles: two people, same evenings: two rows (rows[0], rows[1]) and n columns (weeks); every `every` s one more icon lands on each row from startAt; endAt = what each row adds up
        // to (`end` text + icon) — a decision taken once vs. one taken every week, long-term choices
        case 'paralleles': { const Rw = b.rows || [], n = b.n ?? 5; if (Rw.length !== 2 || n < 2 || n > 7) throw new Error(`${where}: paralleles needs 2 rows, n 2–7`);
          const te = b.endAt ? +R2(wordT(k, b.endAt, where)) : null, CW = Math.min(150, 780 / n), PCOL = ['#dcebcf', '#fbe0cc'];
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1560px;height:510px">
              ${Array.from({ length: n }, (_, i) => `<div style="position:absolute;left:${270 + i * CW}px;top:0;width:${CW}px;text-align:center;font:800 26px Nunito;color:#8a7a6a">${esc(b.unit ?? 'mardi')}</div>`).join('')}
              ${Rw.map((r, j) => `<div style="position:absolute;left:0;top:${44 + j * 236}px;width:${270 + n * CW + 16}px;height:206px;box-sizing:border-box;background:${PCOL[j]};border:5px solid #3a2e28;border-radius:18px"></div>
                <div style="position:absolute;left:10px;top:${44 + j * 236}px;width:250px;height:206px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font:900 44px Nunito;color:#3a2e28">${esc(r.name)}</div>${r.sub ? `<div style="font:700 34px/1.05 Caveat,cursive;color:#b8552a">${esc(r.sub)}</div>` : ''}</div>
                ${Array.from({ length: n }, (_, i) => `<div id="${id}r${j}_${i}" style="position:absolute;left:${270 + i * CW}px;top:${44 + j * 236}px;width:${CW}px;height:206px;display:flex;align-items:center;justify-content:center">${iconSVG(ILLUS, r.icon, r.icon.startsWith('k:') ? 180 : 140)}</div>`).join('')}
                <div id="${id}e${j}" style="position:absolute;left:${270 + n * CW + 40}px;top:${44 + j * 236}px;width:${1560 - 310 - n * CW}px;height:206px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 40px/1.15 Nunito;color:${j ? '#b8552a' : '#4f7a4b'}">${esc(r.end ?? '')}</div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); hide0(...Rw.flatMap((_, j) => [...Array.from({ length: n }, (_, i) => `#${id}r${j}_${i}`), `#${id}e${j}`]), b.label && `#${id}l`);
          Rw.forEach((r, j) => { const ts = tAt(r, t + .6 + j * .3), ev = b.every ?? .5; for (let i = 0; i < n; i++) { const ti = ts + i * ev; show(`#${id}r${j}_${i}`, ti, '{opacity:0,scale:.2}', '{opacity:1,scale:1}'); code += drawCode(`#${id}r${j}_${i}`, ti, iconSVG(ILLUS, r.icon, 140), .35); sfx.push({ t: ti, k: j ? 'tap' : 'click' }); }
            if (r.end) { const tt = r.endAt ? +R2(wordT(k, r.endAt, where)) : te ? te + j * .8 : ts + n * ev + .4; show(`#${id}e${j}`, tt, '{opacity:0,x:-30}', '{opacity:1,x:0}'); sfx.push({ t: tt, k: j ? 'pop' : 'ding' }); } });
          if (b.label) show(`#${id}l`, b.labelAt ? wordT(k, b.labelAt, where) : (te ?? t + 1 + n * (b.every ?? .5)) + 1.4);
          out(); break; }
        // ---------- réinvention kit (2026-12-21, ep59 — reinvent yourself) ----------
        // sticker: a glass jar (« moi ») with a big label stuck across it (« Je ne suis pas du genre à… »); peelAt = one corner curls up
        // (the label tilts, its corner folds); offAt = the label peels right off and flutters down, revealing `under` (handwritten) + stamp offText;
        // note = a sticky note on the right at noteAt (« il faut prévenir les gens ») — labels we stick on ourselves, coller / décoller une étiquette
        case 'sticker': { if (!b.text) throw new Error(`${where}: sticker needs text`);
          const tp = b.peelAt ? +R2(wordT(k, b.peelAt, where)) : null, to = b.offAt ? +R2(wordT(k, b.offAt, where)) : null, tn = b.note ? (b.noteAt ? +R2(wordT(k, b.noteAt, where)) : t + 1.5) : null;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:${b.note ? 1400 : 760}px;height:520px">
              <svg viewBox="0 0 760 520" width="760" height="520" style="position:absolute;left:0;top:0"><g filter="${P}">
                <rect x="210" y="20" width="340" height="60" rx="12" fill="#b8552a" stroke="#3a2e28" stroke-width="6"/><path d="M230 50 h300" stroke="#8a3a1a" stroke-width="4"/>
                <path d="M190 90 h380 q30 0 30 30 v350 q0 40 -40 40 h-360 q-40 0 -40 -40 v-350 q0 -30 30 -30Z" fill="#dcecf2" fill-opacity=".75" stroke="#3a2e28" stroke-width="6"/>
                <path d="M200 130 v300" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity=".7"/>
                <text x="380" y="470" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="44" fill="#2f4d7a">${esc(b.jar ?? 'moi')}</text></g></svg>
              ${b.under ? `<div id="${id}u" style="position:absolute;left:175px;top:200px;width:410px;text-align:center;font:700 40px Caveat,cursive;color:#5f8a4a;line-height:1.1">${esc(b.under)}</div>` : ''}
              <div id="${id}lb" style="position:absolute;left:110px;top:180px;width:540px;min-height:150px;box-sizing:border-box;padding:18px 26px;background:#fff6c9;border:5px solid #3a2e28;border-radius:10px;transform:rotate(-3deg);display:flex;align-items:center;justify-content:center;text-align:center;font:800 40px Nunito;color:#3a2e28;line-height:1.2">${esc(b.text)}
                <i id="${id}cu" style="position:absolute;right:-5px;top:-5px;width:0;height:0;border-style:solid;border-width:0 70px 70px 0;border-color:transparent #efe2b0 #d9c98a transparent;filter:drop-shadow(-3px 4px 0 rgba(58,46,40,.35))"></i></div>
              ${b.offText ? `<div id="${id}s" style="position:absolute;left:470px;top:400px;transform:rotate(-8deg);font:900 42px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 16px;background:#fbf6eaee;white-space:nowrap">${esc(b.offText)}</div>` : ''}
              ${b.note ? `<div id="${id}n" style="position:absolute;left:880px;top:120px;width:440px;transform:rotate(3deg);background:#f7e27a;border:3px solid #c9b14a;padding:20px 18px;font:700 46px Caveat,cursive;color:#3a2e28;text-align:center;line-height:1.15;box-shadow:4px 6px 0 rgba(58,46,40,.18)">${esc(b.note)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          usesCaveat = true; popIn();
          code += `tl.set('#${id}cu',{scale:0,transformOrigin:'100% 0%'},0);` + (b.under ? `tl.set('#${id}u',{opacity:0},0);` : '') + (b.offText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.note ? `tl.set('#${id}n',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}lb',{opacity:0,scale:1.6,rotation:-12},{opacity:1,scale:1,rotation:-3,duration:.35,ease:'power3.in',immediateRender:false},${R2(t + .25)});`; sfx.push({ t: t + .55, k: 'thud' });
          if (tp) { code += `tl.to('#${id}lb',{rotation:-7,x:-10,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp)});tl.to('#${id}cu',{scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp)});`;
            if (b.under) code += `tl.to('#${id}u',{opacity:.35,duration:.4,immediateRender:false},${R2(tp + .2)});`; sfx.push({ t: tp, k: 'paper' }); }
          if (to) { code += `tl.to('#${id}lb',{x:220,y:520,rotation:38,opacity:0,duration:1.1,ease:'power2.in',immediateRender:false},${R2(to)});`;
            if (b.under) code += `tl.to('#${id}u',{opacity:1,duration:.4,immediateRender:false},${R2(to + .3)});` + drawCode(`#${id}u`, to + .3, '', .1);
            if (b.offText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(to + 1)});`;
            sfx.push({ t: to, k: 'paper' }, { t: to + .3, k: 'swish' }, ...(b.offText ? [{ t: to + 1.25, k: 'stamp' }] : [])); }
          if (b.note) { code += `tl.fromTo('#${id}n',{opacity:0,scale:.4,rotation:-12},{opacity:1,scale:1,rotation:3,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tn)});`; sfx.push({ t: tn, k: 'paper' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (to ?? tp ?? t + 1) + 1.4)});`;
          out(); break; }
        // seatpick: a train ticket (from → to, time) and the coach seen from above; q = a speech bubble (« Côté fenêtre ou côté couloir ? »);
        // pickAt = two seats light up (`side`: fenetre | couloir) with « moi » + `friend`, then stamp pickText — saying yes, finding a place
        case 'seatpick': { const side = b.side ?? 'fenetre', tq = b.q ? (b.qAt ? +R2(wordT(k, b.qAt, where)) : t + 1) : null, tk = b.pickAt ? +R2(wordT(k, b.pickAt, where)) : null;
          const C0 = 560, SW = 78, rows = side === 'fenetre' ? [42, 236] : [100, 178], col = b.col ?? 1;
          const seat = (x, y, idd) => `<g ${idd ? `id="${idd}"` : ''}><rect x="${x}" y="${y}" width="${SW - 14}" height="52" rx="10" fill="#8aa3b3" stroke="#3a2e28" stroke-width="4"/><rect x="${x + SW - 26}" y="${y + 4}" width="10" height="44" rx="4" fill="#5f7f9a"/></g>`;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1500px;height:510px">
              <div id="${id}tk" style="position:absolute;left:0;top:60px;width:440px;background:#fffaf0;border:5px solid #3a2e28;border-radius:16px;padding:16px 22px;transform:rotate(-3deg)">
                <div style="font:900 26px Nunito;color:#b8552a;letter-spacing:2px">BILLET · ${esc(b.cls ?? '2de classe')}</div>
                <div style="font:800 40px Nunito;color:#3a2e28;line-height:1.15;margin-top:8px">${esc(b.from ?? 'Paris Saint-Lazare')}</div><div style="font:900 40px Nunito;color:#8a7a6a">↓</div>
                <div style="font:800 46px Nunito;color:#3a2e28">${esc(b.to ?? 'Rouen')}</div>
                <div style="display:flex;justify-content:space-between;font:700 34px Caveat,cursive;color:#2f4d7a;margin-top:6px"><span>${esc(b.time ?? 'dimanche, 8 h 20')}</span><span>${esc(b.price ?? '')}</span></div>
                <div style="border-top:4px dashed #c9b48e;margin-top:10px"></div></div>
              <svg viewBox="0 0 960 330" width="960" height="330" style="position:absolute;left:${C0 - 40}px;top:120px"><g filter="${P}">
                <rect x="10" y="20" width="940" height="290" rx="60" fill="#e9e2d2" stroke="#3a2e28" stroke-width="6"/>
                ${Array.from({ length: 6 }, (_, i) => `<rect x="${90 + i * 140}" y="8" width="90" height="18" rx="6" fill="#bfe0ee" stroke="#3a2e28" stroke-width="3"/><rect x="${90 + i * 140}" y="304" width="90" height="18" rx="6" fill="#bfe0ee" stroke="#3a2e28" stroke-width="3"/>`).join('')}
                ${Array.from({ length: 9 }, (_, i) => [42, 100, 178, 236].map(y => seat(80 + i * 92, y, i === col && rows.includes(y) ? `${id}s${rows.indexOf(y)}` : '')).join('')).join('')}
                <text x="480" y="168" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="30" fill="#8a7a6a">couloir</text>
                <g id="${id}mk" opacity="0"><circle cx="${80 + col * 92 + 32}" cy="${rows[0] + 26}" r="20" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/><circle cx="${80 + col * 92 + 32}" cy="${rows[1] + 26}" r="20" fill="#8fae8b" stroke="#3a2e28" stroke-width="4"/></g></g></svg>
              <div id="${id}m1" style="position:absolute;left:${C0 - 40 + 80 + col * 92 + 32}px;top:${side === 'fenetre' ? 68 : 82}px;transform:translateX(-50%);font:800 30px Nunito;color:#b8552a;white-space:nowrap">${esc(b.me ?? 'moi')}</div>
              <div id="${id}m2" style="position:absolute;left:${C0 - 40 + 80 + col * 92 + 32}px;top:458px;transform:translateX(-50%);font:800 30px Nunito;color:#5f8a4a;white-space:nowrap">${esc(b.friend ?? 'ma copine')}</div>
              ${b.q ? `<div id="${id}q" style="position:absolute;left:${C0 + 260}px;top:0;max-width:760px;background:#fffaf0;border:5px solid #3a2e28;border-radius:26px 26px 26px 6px;padding:12px 26px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap">${esc(b.q)}</div>` : ''}
              ${b.pickText ? `<div id="${id}p" style="position:absolute;left:40px;top:430px;transform:rotate(-6deg);font:900 42px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 16px;background:#fbf6eaee;white-space:nowrap">${esc(b.pickText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn();
          code += `tl.fromTo('#${id}tk',{opacity:0,x:-80,rotation:-12},{opacity:1,x:0,rotation:-3,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(t + .2)});` + `tl.set('#${id}m1',{opacity:0},0);tl.set('#${id}m2',{opacity:0},0);` + (b.q ? `tl.set('#${id}q',{opacity:0},0);` : '') + (b.pickText ? `tl.set('#${id}p',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          sfx.push({ t: t + .2, k: 'card' });
          if (tq) { code += `tl.fromTo('#${id}q',{opacity:0,y:20,scale:.6},{opacity:1,y:0,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tq)});`; sfx.push({ t: tq, k: 'pop' }); }
          if (tk) { [0, 1].forEach(i => code += `tl.to('#${id}s${i} rect',{fill:'${i ? '#cfe3c4' : '#f6c9a6'}',duration:.3,immediateRender:false},${R2(tk + i * .35)});tl.fromTo('#${id}s${i}',{scale:1},{scale:1.15,duration:.18,yoyo:true,repeat:1,transformOrigin:'50% 50%',immediateRender:false},${R2(tk + i * .35)});`);
            code += `tl.to('#${id}mk',{opacity:1,duration:.3,immediateRender:false},${R2(tk + .7)});tl.fromTo('#${id}m1',{opacity:0,x:-20},{opacity:1,x:0,duration:.35,immediateRender:false},${R2(tk + .8)});tl.fromTo('#${id}m2',{opacity:0,x:-20},{opacity:1,x:0,duration:.35,immediateRender:false},${R2(tk + 1)});`;
            if (b.pickText) code += `tl.fromTo('#${id}p',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tk + 1.5)});`;
            sfx.push({ t: tk, k: 'click' }, { t: tk + .35, k: 'click' }, { t: tk + .8, k: 'ding' }, ...(b.pickText ? [{ t: tk + 1.75, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tk ?? tq ?? t) + 2)});`;
          out(); break; }
        // coats: a row of coats on hooks; from countAt (default start) each coat lights up in turn and a big counter goes 1, 2, … n (she counts the coats
        // to split the bill); on the right a birthday cake with candles and notes (« ♪ Joyeux anniversaire ♪ »); missAt = the cake's moment passes
        // (candles out, smoke) + stamp missText — the one who organises everything misses the moment
        case 'coats': { const n = b.n ?? 6; if (n < 2 || n > 8) throw new Error(`${where}: coats takes n 2–8`);
          const tc = b.countAt ? +R2(wordT(k, b.countAt, where)) : t + .8, tm = b.missAt ? +R2(wordT(k, b.missAt, where)) : null, ev = b.every ?? .55;
          const CC = ['#b8552a', '#2f4d7a', '#8fae8b', '#7a5a8a', '#c8443a', '#d9b46a', '#5f7f9a', '#6b4a36'], CW2 = 96;
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1500px;height:500px">
              <svg viewBox="0 0 1500 500" width="1500" height="500" style="position:absolute;left:0;top:0"><g filter="${P}">
                <rect x="20" y="60" width="${n * CW2 + 40}" height="26" rx="6" fill="#8a6440" stroke="#3a2e28" stroke-width="5"/>
                ${Array.from({ length: n }, (_, i) => { const x = 60 + i * CW2, c = CC[i % CC.length]; return `<path d="M${x + 20} 86 v14" stroke="#3a2e28" stroke-width="6"/>
                  <g id="${id}c${i}"><path d="M${x} 100 h40 l18 36 v${230 + (i % 3) * 20} h-76 v-${230 + (i % 3) * 20} Z" fill="${c}" stroke="#3a2e28" stroke-width="5"/><path d="M${x + 20} 104 v${220 + (i % 3) * 20}" stroke="#3a2e28" stroke-width="3" opacity=".4"/><path d="M${x + 4} 104 l16 30 l16 -30" fill="none" stroke="#3a2e28" stroke-width="4"/></g>`; }).join('')}
                <g transform="translate(1180 300)"><path d="M-150 150 h300" stroke="#3a2e28" stroke-width="6"/><rect x="-120" y="40" width="240" height="110" rx="14" fill="#f6d7c3" stroke="#3a2e28" stroke-width="6"/><path d="M-120 70 q30 24 60 0 q30 24 60 0 q30 24 60 0 q30 24 60 0" fill="none" stroke="#d9774b" stroke-width="8"/>
                  ${[-70, -25, 20, 65].map((x, j) => `<rect x="${x - 6}" y="-10" width="12" height="52" fill="${['#8fae8b', '#f3c96b', '#e88fb0', '#5f7f9a'][j]}" stroke="#3a2e28" stroke-width="3"/><path class="${id}fl" d="M${x} -14 q-10 -14 0 -30 q10 16 0 30Z" fill="#f3a03a" stroke="#c8443a" stroke-width="2"/><path class="${id}sm" d="M${x} -20 q-12 -20 0 -40 q12 -20 0 -40" fill="none" stroke="#9a9a9a" stroke-width="4" opacity="0"/>`).join('')}</g></g></svg>
              ${['♪', '♫', '♪'].map((s, j) => `<div class="${id}nt" style="position:absolute;left:${1060 + j * 110}px;top:${120 + (j % 2) * 40}px;font:900 54px Nunito;color:#b8552a">${s}</div>`).join('')}
              <div id="${id}sg" style="position:absolute;left:900px;top:20px;width:560px;text-align:center;font:700 40px Caveat,cursive;color:#7a5a8a">${esc(b.song ?? '« Joyeux anniversaire… »')}</div>
              <div id="${id}k" style="position:absolute;left:${60 + n * CW2 / 2 - 80}px;top:412px;width:160px;text-align:center;font:900 80px Nunito;color:#b8552a;line-height:1">0</div>
              ${Array.from({ length: n }, (_, i) => `<div id="${id}k${i}" style="position:absolute;left:${60 + n * CW2 / 2 - 80}px;top:412px;width:160px;text-align:center;font:900 80px Nunito;color:#b8552a;line-height:1;background:#fbf6ea">${i + 1}</div>`).join('')}
              ${b.missText ? `<div id="${id}s" style="position:absolute;left:960px;top:400px;transform:rotate(-6deg);font:900 40px Nunito;color:#c8443a;border:6px solid #c8443a;border-radius:12px;padding:2px 16px;background:#fbf6eaee;white-space:nowrap">${esc(b.missText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          usesCaveat = true; popIn();
          code += Array.from({ length: n }, (_, i) => `tl.set('#${id}k${i}',{opacity:0},0);`).join('') + (b.missText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const tEnd = tm ?? (end ? +end : OUT), nb = Math.max(1, Math.floor((tEnd - t - .3) / .5));
          code += `tl.fromTo('.${id}fl',{scaleY:1,transformOrigin:'50% 100%'},{scaleY:.75,duration:.25,yoyo:true,repeat:${nb * 2 - 1},ease:'sine.inOut',immediateRender:false},${R2(t + .3)});`;
          code += `tl.fromTo('.${id}nt',{y:0,opacity:.4},{y:-30,opacity:1,duration:.5,yoyo:true,repeat:${nb * 2 - 1},stagger:.2,ease:'sine.inOut',immediateRender:false},${R2(t + .3)});`;
          for (let i = 0; i < n; i++) { const ti = tc + i * ev; if (ti > tEnd - .2) break;
            code += `tl.fromTo('#${id}c${i}',{y:0},{y:-16,duration:.16,yoyo:true,repeat:1,ease:'sine.out',immediateRender:false},${R2(ti)});tl.to('#${id}c${i}',{opacity:.55,duration:.2,immediateRender:false},${R2(ti + .3)});`;
            code += `tl.fromTo('#${id}k${i}',{opacity:0,scale:1.5},{opacity:1,scale:1,duration:.2,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            sfx.push({ t: ti, k: 'tick' }); }
          if (tm) { code += `tl.to('.${id}fl',{opacity:0,duration:.2,immediateRender:false},${R2(tm)});tl.to('.${id}sm',{opacity:.8,duration:.3,immediateRender:false},${R2(tm + .1)});tl.to('.${id}sm',{y:-30,opacity:0,duration:1.4,immediateRender:false},${R2(tm + .4)});`;
            code += `tl.to('.${id}nt',{opacity:0,duration:.3,immediateRender:false},${R2(tm)});tl.to('#${id}sg',{opacity:.3,duration:.4,immediateRender:false},${R2(tm)});`;
            if (b.missText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tm + .6)});`;
            sfx.push({ t: tm, k: 'whoosh' }, ...(b.missText ? [{ t: tm + .85, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tc + n * ev + .5)});`;
          out(); break; }
        // dancemirror: a dance-studio mirror with a barre and a row of n dancers (« moi » in orange); each step (dir l|r) = everybody slides that way
        // and « moi » goes the other way, wobbles, « ? » + caption; retryAt = « la deuxième fois » everybody incl. « moi » moves together ✓ + stamp retryText
        case 'dancemirror': { const n = b.n ?? 5, me = b.meAt ?? Math.floor(n / 2), S2 = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x);
          if (n < 3 || n > 7) throw new Error(`${where}: dancemirror takes n 3–7`); if (S2.length > 4) throw new Error(`${where}: dancemirror takes 0–4 steps`);
          const tr = b.retryAt ? +R2(wordT(k, b.retryAt, where)) : null, GX = 150, x0 = 700 - (n - 1) * GX / 2;
          const dancer = (i) => { const c = i === me ? '#d9774b' : '#8fae8b'; return `<g id="${id}d${i}"><g class="${id}bd${i === me ? 'm' : ''}"><circle cx="${x0 + i * GX}" cy="150" r="30" fill="#f0c9a6" stroke="#3a2e28" stroke-width="5"/>
            <path d="M${x0 + i * GX - 30} 300 q30 -120 60 0Z" fill="${c}" stroke="#3a2e28" stroke-width="5"/><path d="M${x0 + i * GX - 14} 300 l-14 70 M${x0 + i * GX + 14} 300 l14 70" stroke="#3a2e28" stroke-width="9" stroke-linecap="round"/>
            <path d="M${x0 + i * GX - 22} 220 l-40 -40 M${x0 + i * GX + 22} 220 l40 -40" stroke="#3a2e28" stroke-width="8" stroke-linecap="round"/></g></g>`; };
          box(`<div class="st-rvc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div style="position:relative;width:1400px;height:550px">
              <svg viewBox="0 0 1400 500" width="1400" height="500" style="position:absolute;left:0;top:0"><g filter="${P}">
                <rect x="60" y="20" width="1280" height="420" rx="18" fill="#dfeaf0" stroke="#7a5434" stroke-width="16"/>
                <path d="M200 40 l120 380 M1000 40 l90 380" stroke="#ffffff" stroke-width="22" opacity=".45"/>
                <path d="M60 300 H1340" stroke="#a97f58" stroke-width="12" stroke-linecap="round"/><path d="M200 300 v40 M1200 300 v40" stroke="#a97f58" stroke-width="8"/>
                <rect x="60" y="440" width="1280" height="40" fill="#c49a6c"/>
                ${Array.from({ length: n }, (_, i) => dancer(i)).join('')}</g></svg>
              <div id="${id}me" style="position:absolute;left:${x0 + me * GX - 60}px;top:380px;width:120px;text-align:center;font:800 30px Nunito;color:#b8552a">${esc(b.me ?? 'moi')}</div>
              <div id="${id}qm" style="position:absolute;left:${x0 + me * GX + 30}px;top:70px;font:900 60px Nunito;color:#c8443a">?</div>
              <div style="position:absolute;left:0;right:0;top:486px;height:60px">${S2.map((s, i) => `<div id="${id}t${i}" style="position:absolute;left:0;right:0;text-align:center;font:700 46px Caveat,cursive;color:#2f4d7a">${esc(s.text ?? '')}</div>`).join('')}</div>
              ${b.retryText ? `<div id="${id}s" style="position:absolute;right:30px;top:380px;transform:rotate(-6deg);font:900 42px Nunito;color:#5f8a4a;border:6px solid #5f8a4a;border-radius:12px;padding:2px 16px;background:#fbf6eaee;white-space:nowrap">${esc(b.retryText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn();
          code += `tl.set('#${id}qm',{opacity:0},0);` + S2.map((_, i) => `tl.set('#${id}t${i}',{opacity:0},0);`).join('') + (b.retryText ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .5, xAll = 0, xMe = 0;
          S2.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .6 + i * 1.8)); pv = ti + 1.3; const dir = (s.dir ?? (i % 2 ? 'r' : 'l')) === 'l' ? -1 : 1; xAll += dir * 60; xMe -= dir * 60;
            for (let j = 0; j < n; j++) code += `tl.to('#${id}d${j}',{x:${j === me ? xMe : xAll},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti)});`;
            code += `tl.to('#${id}me',{x:${xMe},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}qm',{x:${xMe},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('.${id}bdm',{rotation:0},{rotation:8,duration:.1,yoyo:true,repeat:5,transformOrigin:'50% 100%',ease:'none',immediateRender:false},${R2(ti + .45)});tl.fromTo('#${id}qm',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .45)});`;
            code += `tl.fromTo('#${id}t${i}',{opacity:0,y:12},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti)});`;
            const nx = S2[i + 1]; const off = nx ? Math.max(ti + .6, tAt(nx, ti + 1.8) - .05) : tr; if (off) code += `tl.to('#${id}t${i}',{opacity:0,duration:.2,immediateRender:false},${R2(off)});`;
            sfx.push({ t: ti, k: 'swish' }, { t: ti + .5, k: 'buzz' }); });
          if (tr) { const tt = Math.max(tr, pv); code += `tl.to('#${id}qm',{opacity:0,duration:.2,immediateRender:false},${R2(tt)});`;
            for (let j = 0; j < n; j++) code += `tl.to('#${id}d${j}',{x:0,duration:.5,ease:'power2.inOut',immediateRender:false},${R2(tt)});tl.to('#${id}d${j}',{x:-60,duration:.45,ease:'power2.inOut',immediateRender:false},${R2(tt + .7)});tl.to('#${id}d${j}',{x:0,duration:.45,ease:'power2.inOut',immediateRender:false},${R2(tt + 1.3)});`;
            code += `tl.to('#${id}me',{x:0,duration:.5,immediateRender:false},${R2(tt)});tl.to('#${id}me',{x:-60,duration:.45,immediateRender:false},${R2(tt + .7)});tl.to('#${id}me',{x:0,duration:.45,immediateRender:false},${R2(tt + 1.3)});`;
            if (b.retryText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tt + 1.9)});`;
            sfx.push({ t: tt + .7, k: 'swish' }, { t: tt + 1.3, k: 'swish' }, { t: tt + 1.8, k: 'ding' }, ...(b.retryText ? [{ t: tt + 2.15, k: 'stamp' }] : [])); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tr ?? pv) + 2.4)});`;
          out(); break; }
        // pause: a conversation as a playing progress bar; at pauseAt ⏸ (dots breathe, "une seconde"), at playAt ▶ it goes on — taking a second before answering
        case 'pause': { const tpz = b.pauseAt ? +R2(wordT(k, b.pauseAt, where)) : t + 1.2, tpl = b.playAt ? +R2(wordT(k, b.playAt, where)) : null, W2 = b.width ?? 1000, fr = b.at ?? .42;
          box(`<div class="st-pz">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-pzbar" style="width:${W2}px"><i id="${id}f"></i><b id="${id}h"></b></div>
            <div class="st-pzrow"><span class="st-pzb" id="${id}pa"><i></i><i></i></span><span class="st-pzb pl" id="${id}pl">▶</span><span class="st-pzd">${[0, 1, 2].map(i => `<em id="${id}d${i}">●</em>`).join('')}</span>${b.text ? `<span class="st-pzt" id="${id}t">${esc(b.text)}</span>` : ''}</div>
            ${b.after ? `<div class="st-pza" id="${id}a">${esc(b.after)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}f',{scaleX:0,transformOrigin:'0 50%'},0);tl.set('#${id}h',{x:0},0);tl.set(['#${id}pa','#${id} .st-pzd','#${id}pl'],{opacity:0},0);` + (b.text ? `tl.set('#${id}t',{opacity:0},0);` : '') + (b.after ? `tl.set('#${id}a',{opacity:0},0);` : '');
          code += `tl.set('#${id}pl',{opacity:1},${R2(t)});tl.to('#${id}f',{scaleX:${fr},duration:${R2(Math.max(.3, tpz - t - .2))},ease:'none',immediateRender:false},${R2(t + .2)});tl.to('#${id}h',{x:${R2(fr * W2)},duration:${R2(Math.max(.3, tpz - t - .2))},ease:'none',immediateRender:false},${R2(t + .2)});`;
          code += `tl.set('#${id}pl',{opacity:0},${R2(tpz)});tl.fromTo('#${id}pa',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tpz)});tl.to('#${id} .st-pzd',{opacity:1,duration:.2,immediateRender:false},${R2(tpz + .2)});`;
          if (b.text) code += `tl.fromTo('#${id}t',{opacity:0,x:-20},{opacity:1,x:0,duration:.35,immediateRender:false},${R2(tpz + .3)});`;
          const pe = tpl ?? (end ? +end : OUT), dr = Math.max(1, Math.floor((pe - tpz - .3) / .9));
          [0, 1, 2].forEach(i => code += `tl.fromTo('#${id}d${i}',{opacity:.25},{opacity:1,duration:.3,yoyo:true,repeat:${dr * 2 - 1},ease:'sine.inOut',immediateRender:false},${R2(tpz + .3 + i * .3)});`);
          sfx.push({ t: tpz, k: 'tap' });
          if (tpl) { code += `tl.to(['#${id}pa','#${id} .st-pzd'],{opacity:0,duration:.2,immediateRender:false},${R2(tpl)});tl.fromTo('#${id}pl',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tpl)});`
              + `tl.to('#${id}f',{scaleX:1,duration:${R2(Math.max(.6, Math.min(3, (end ? +end : OUT) - tpl - .3)))},ease:'none',immediateRender:false},${R2(tpl + .2)});tl.to('#${id}h',{x:${W2},duration:${R2(Math.max(.6, Math.min(3, (end ? +end : OUT) - tpl - .3)))},ease:'none',immediateRender:false},${R2(tpl + .2)});`;
            if (b.after) code += `tl.fromTo('#${id}a',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tpl + .3)});`;
            sfx.push({ t: tpl, k: 'pop' }); }
          out(); break; }
        // ---------- "lost & finding your way" kit (2026-11-25, ep28) ----------
        // maze: seeded hedge maze, a dot walks into the same dead end `loops` times ("?" each time), then finds the exit at exitAt
        case 'maze': { const Cn = b.cols ?? 7, Rn = b.rows ?? 5, cz = b.cell ?? 92, W2 = Cn * cz, H2 = Rn * cz, mid = Math.floor(Rn / 2);
          let sd = (b.seed ?? 3) * 7919 + 17; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
          const vis = Array.from({ length: Rn }, () => Array(Cn).fill(false)), op = new Set(), K = (a, c) => a < c ? a + '|' + c : c + '|' + a, ID = (r, c) => r * Cn + c;
          const stk = [[mid, 0]]; vis[mid][0] = true;
          while (stk.length) { const [r, c] = stk.at(-1), nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < Rn && x >= 0 && x < Cn && !vis[y][x]);
            if (!nb.length) { stk.pop(); continue; } const [y, x] = nb[Math.floor(rnd() * nb.length)]; vis[y][x] = true; op.add(K(ID(r, c), ID(y, x))); stk.push([y, x]); }
          const adj = i => { const r = Math.floor(i / Cn), c = i % Cn; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < Rn && x >= 0 && x < Cn && op.has(K(i, ID(y, x)))).map(([y, x]) => ID(y, x)); };
          const S0 = ID(mid, 0), E0 = ID(mid, Cn - 1), prev = { [S0]: -1 }, q = [S0];
          while (q.length) { const i = q.shift(); for (const j of adj(i)) if (prev[j] === undefined) { prev[j] = i; q.push(j); } }
          const sol = []; for (let i = E0; i !== -1; i = prev[i]) sol.unshift(i);
          const onSol = new Set(sol); let best = null;
          sol.forEach((bp, si) => { if (si > sol.length - 2) return; // walk every side branch from bp, find its farthest dead end
            for (const j0 of adj(bp)) { if (onSol.has(j0)) continue; const pv = { [j0]: bp }, qq = [j0], dist = { [j0]: 1 }; let far = j0;
              while (qq.length) { const i = qq.shift(); for (const j of adj(i)) if (j !== pv[i] && dist[j] === undefined) { pv[j] = i; dist[j] = dist[i] + 1; qq.push(j); if (dist[j] > dist[far]) far = j; } }
              const score = si * 2 - Math.min(dist[far], 4); if (dist[far] >= 2 && (!best || score < best.score)) { const br = []; for (let i = far; i !== bp; i = pv[i]) br.unshift(i); best = { score, si, br }; } } });
          const ctr = i => [(i % Cn) * cz + cz / 2, Math.floor(i / Cn) * cz + cz / 2];
          let walls = `M0 0 H${W2} V${mid * cz} M${W2} ${(mid + 1) * cz} V${H2} H0 V${(mid + 1) * cz} M0 ${mid * cz} V0`;
          for (let r = 0; r < Rn; r++) for (let c = 0; c < Cn; c++) { const i = ID(r, c);
            if (c < Cn - 1 && !op.has(K(i, i + 1))) walls += ` M${(c + 1) * cz} ${r * cz} V${(r + 1) * cz}`;
            if (r < Rn - 1 && !op.has(K(i, i + Cn))) walls += ` M${c * cz} ${(r + 1) * cz} H${(c + 1) * cz}`; }
          const toP = arr => arr.map(ctr), sp = 330, ent = [-cz * .7, mid * cz + cz / 2], ext = [W2 + cz * .7, mid * cz + cz / 2];
          const bpI = best ? best.si : 0, toBP = [ent, ...toP(sol.slice(0, bpI + 1))], dead = best ? toP(best.br) : [], back = [...dead].reverse().slice(1).concat([ctr(sol[bpI])]);
          const de = dead.at(-1) ?? ctr(sol[0]);
          box(`<div class="st-maze">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="${-cz} ${-cz * .6} ${W2 + 2 * cz} ${H2 + cz * 1.2}" width="${(W2 + 2 * cz) * (b.s ?? 1)}" height="${(H2 + cz * 1.2) * (b.s ?? 1)}"><g filter="${P}">
              <rect x="0" y="0" width="${W2}" height="${H2}" fill="#e9dcb8"/>
              <path d="${walls}" stroke="#4f6b4c" stroke-width="${cz * .34}" stroke-linecap="round" fill="none"/><path d="${walls}" stroke="#8fae8b" stroke-width="${cz * .24}" stroke-linecap="round" fill="none"/>
              <path d="${walls}" stroke="#a9c4a2" stroke-width="${cz * .06}" stroke-linecap="round" fill="none" stroke-dasharray="3 14"/>
              <g id="${id}q" opacity="0"><circle cx="${de[0]}" cy="${de[1] - cz * .62}" r="${cz * .3}" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><text x="${de[0]}" y="${de[1] - cz * .5}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${cz * .42}" fill="#b8552a">?</text></g>
              <g id="${id}x" opacity="0"><path d="M${ext[0] - 10} ${ext[1]} V${ext[1] - cz * 1.1}" stroke="#3a2e28" stroke-width="5"/><path d="M${ext[0] - 10} ${ext[1] - cz * 1.1} L${ext[0] + cz * .55} ${ext[1] - cz * .9} L${ext[0] - 10} ${ext[1] - cz * .7}Z" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/></g>
              <g id="${id}d"><circle r="${cz * .2}" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/></g></g></svg>
            ${b.label ? `<div class="st-lab" id="${id}l">${esc(b.label)}</div>` : ''}${b.exitText ? `<div class="st-mzx" id="${id}t">${esc(b.exitText)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}d',{x:${R2(ent[0])},y:${R2(ent[1])}},0);tl.set('#${id}q',{svgOrigin:'${R2(de[0])} ${R2(de[1] - cz * .62)}'},0);`; if (b.exitText) code += `tl.set('#${id}t',{opacity:0},0);`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:20},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .4)});`;
          let tc = t + .6; const walk = pts => { let [px, py] = pts[0]; pts.slice(1).forEach(([x, y]) => { const dd = Math.hypot(x - px, y - py) / sp; if (dd > 0) { code += `tl.to('#${id}d',{x:${R2(x)},y:${R2(y)},duration:${R2(dd)},ease:'none',immediateRender:false},${R2(tc)});`; tc += dd; } px = x; py = y; }); };
          const ta = b.exitAt ? +R2(wordT(k, b.exitAt, where)) : null, lim = (ta ?? (end ? +end : OUT)) - .3;
          walk(toBP);
          for (let l = 0; l < (b.loops ?? 2) && dead.length && tc < lim; l++) { walk([ctr(sol[bpI]), ...dead]);
            code += `tl.fromTo('#${id}q',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:'back.out(2.4)',immediateRender:false},${R2(tc)});tl.to('#${id}q',{opacity:0,duration:.25,immediateRender:false},${R2(tc + .9)});`
              + `tl.to('#${id}d',{x:'+=7',duration:.06,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(tc + .05)});`;
            sfx.push({ t: tc, k: 'thud' }, { t: tc + .1, k: 'pop' }); tc += 1; walk([de, ...back]); tc += .3; }
          if (ta !== null) { tc = Math.max(tc, ta); walk([ctr(sol[bpI]), ...toP(sol.slice(bpI + 1)), ext]);
            code += `tl.fromTo('#${id}x',{opacity:0,y:-30},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tc)});`;
            if (b.exitText) code += `tl.fromTo('#${id}t',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tc + .2)});`;
            sfx.push({ t: tc, k: 'ding' }); }
          out(); break; }
        // compass: the needle spins, lost (lost: false to skip), then swings to each step's heading (deg, 0 = N) with a label
        case 'compass': { const S2 = b.steps || [], sz = 400 * (b.s ?? 1);
          const tick = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r1 = i % 6 ? 148 : 136; return `M${R2(Math.sin(a) * r1)} ${R2(-Math.cos(a) * r1)} L${R2(Math.sin(a) * 158)} ${R2(-Math.cos(a) * 158)}`; }).join(' ');
          box(`<div class="st-comp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-200 -200 400 400" width="${sz}" height="${sz}"><g filter="${P}">
              <circle r="192" fill="#c9a77c" stroke="#3a2e28" stroke-width="7"/><circle r="166" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>
              <path d="${tick}" stroke="#3a2e28" stroke-width="4"/>
              <path d="M0 -96 L18 -18 L96 0 L18 18 L0 96 L-18 18 L-96 0 L-18 -18Z" fill="#f3e3c4" stroke="#c9a77c" stroke-width="3"/>
              ${[['N', 0, -112], ['E', 112, 0], ['S', 0, 112], ['O', -112, 0]].map(([l, x, y]) => `<text x="${x}" y="${y + 13}" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="40" fill="${l === 'N' ? '#b8552a' : '#3a2e28'}">${l}</text>`).join('')}
              <g id="${id}n"><path d="M0 -138 L17 0 L-17 0Z" fill="#c8553d" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><path d="M0 138 L17 0 L-17 0Z" fill="#5b7398" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><circle r="15" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/></g></g></svg>
            <div class="st-cpl">${S2.map((s, i) => s.text ? `<span id="${id}t${i}">${esc(s.text)}</span>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}n',{svgOrigin:'0 0',rotation:${b.from ?? 20}},0);tl.set('#${id} .st-cpl span',{opacity:0},0);`;
          let tc = t + .5;
          if (b.lost !== false) { [150, -70, 250, 40, -130, 200, 95].forEach((a, i) => { code += `tl.to('#${id}n',{rotation:${a},duration:.32,ease:'sine.inOut',immediateRender:false},${R2(tc + i * .32)});`; }); sfx.push({ t: tc, k: 'swish' }, { t: tc + 1.2, k: 'swish' }); tc += 2.3; }
          S2.forEach((s, i) => { const ts = Math.max(tc, tAt(s, tc + i * 1.6)); tc = ts + .4;
            code += `tl.to('#${id}n',{rotation:${s.deg ?? 0},duration:1.3,ease:'elastic.out(1,.35)',immediateRender:false},${R2(ts)});`;
            if (s.text) code += `tl.fromTo('#${id}t${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(ts + .3)});` + (S2.slice(i + 1).some(x => x.text) ? `tl.to('#${id}t${i}',{opacity:0,duration:.25,immediateRender:false},${R2(Math.max(ts + .8, tAt(S2[i + 1], ts + 1.6)))});` : '');
            sfx.push({ t: ts, k: 'tick' }); });
          out(); break; }
        // loading: a video that never loads — spinner turns, bar crawls and stalls; at each refresh the screen blinks, ↻ ×n
        case 'loading': { const RF = b.refresh || [];
          box(`<div class="st-load">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-lscr"><svg viewBox="-70 -70 140 140" width="170" height="170"><circle r="46" stroke="#4a5060" stroke-width="13" fill="none"/><path id="${id}sp" d="M0 -46 A46 46 0 0 1 46 0" stroke="#f3c96b" stroke-width="13" stroke-linecap="round" fill="none"/></svg>
              ${b.text ? `<div class="st-ltx">${esc(b.text)}</div>` : ''}<i class="st-lfl" id="${id}f"></i><div class="st-lbar"><span id="${id}b"></span></div></div>
            <div class="st-lrow"><span class="st-lre" id="${id}r">↻</span><span class="st-lcn">${RF.map((_, i) => `<b id="${id}c${i}">×${i + 1}</b>`).join('')}</span>${b.label ? `<em>${esc(b.label)}</em>` : ''}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); const turns = Math.max(1, Math.round(stop / .9));
          code += `tl.set('#${id}sp',{svgOrigin:'0 0',rotation:0},0);tl.set('#${id} .st-lcn b',{opacity:0},0);tl.to('#${id}sp',{rotation:${turns * 360},duration:${R2(stop)},ease:'none',immediateRender:false},${R2(t)});`
            + `tl.fromTo('#${id}b',{width:'0%'},{width:'14%',duration:1.6,ease:'power2.out',immediateRender:false},${R2(t + .3)});`;
          let pv = t + .3;
          RF.forEach((r, i) => { const ti = Math.max(pv + .6, tAt(r, t + 1.5 + i * 1.4)); pv = ti;
            code += `tl.fromTo('#${id}f',{opacity:.85},{opacity:0,duration:.35,immediateRender:false},${R2(ti)});tl.fromTo('#${id}r',{rotation:0},{rotation:360,duration:.5,ease:'power2.out',immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}b',{width:'0%'},{width:'${12 + (i % 3) * 2}%',duration:1.4,ease:'power2.out',immediateRender:false},${R2(ti + .1)});`
              + `tl.fromTo('#${id}c${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti + .15)});` + (i < RF.length - 1 ? `tl.set('#${id}c${i}',{opacity:0},${R2(Math.max(ti + .5, tAt(RF[i + 1], ti + 1.4)))});` : '');
            sfx.push({ t: ti, k: 'tick' }, { t: ti + .1, k: 'swish' }); });
          out(); break; }
        // sunrise: a window at night slowly turns to day in 3 phases (steps): sky lightens · roofs appear · colours come; each step may carry a handwritten caption
        case 'sunrise': { const S2 = b.steps || [{}, {}, {}], dd = b.d ?? 4.5; usesCaveat = true;
          const W2 = 760, H2 = 520, roofs = `M0 ${H2} V360 L60 360 L90 320 L170 320 L200 360 L230 360 V300 L262 300 V280 L284 280 V300 L300 300 L340 250 L430 250 L470 300 V360 L520 360 L550 330 L610 330 V300 L630 300 V330 L650 330 L690 360 L${W2} 360 V${H2}Z`;
          const wins = [[100, 380], [140, 380], [330, 320], [380, 320], [420, 320], [330, 400], [420, 400], [560, 380], [610, 380], [700, 400]];
          box(`<div class="st-sun"><svg viewBox="0 0 ${W2} ${H2}" width="${W2 * (b.s ?? 1)}" height="${H2 * (b.s ?? 1)}"><defs>
              <linearGradient id="${id}g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d6a96"/><stop offset=".6" stop-color="#e9a07a"/><stop offset="1" stop-color="#fbd8a8"/></linearGradient>
              <linearGradient id="${id}g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb9d8"/><stop offset="1" stop-color="#e8f1f4"/></linearGradient></defs>
              <rect width="${W2}" height="${H2}" fill="#232b47"/><rect id="${id}s1" width="${W2}" height="${H2}" fill="url(#${id}g1)" opacity="0"/><rect id="${id}s2" width="${W2}" height="${H2}" fill="url(#${id}g2)" opacity="0"/>
              <g id="${id}st">${[[80, 60], [210, 120], [330, 40], [520, 90], [650, 50], [700, 170], [420, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff6dc"/>`).join('')}</g>
              <g id="${id}su"><circle cx="560" cy="300" r="58" fill="#ffd36b"/><circle cx="560" cy="300" r="86" fill="#ffd36b" opacity=".25"/></g>
              <g filter="${P}"><path d="${roofs}" fill="#9aa1ae" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/>${wins.map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="40" fill="#e3e6ea" stroke="#3a2e28" stroke-width="3"/>`).join('')}
              <g id="${id}co"><path d="${roofs}" fill="#f1dcc0" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><path d="M60 360 L90 320 L170 320 L200 360Z M300 300 L340 250 L430 250 L470 300Z M520 360 L550 330 L610 330 L650 330 L690 360Z" fill="#7d93a8" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/>
                <path d="M262 300 V280 L284 280 V300Z M610 330 V300 L630 300 V330Z" fill="#b8552a" stroke="#3a2e28" stroke-width="3"/>${wins.map(([x, y], i) => `<rect x="${x}" y="${y}" width="26" height="40" fill="${i % 3 ? '#9cc0d8' : '#f3c96b'}" stroke="#3a2e28" stroke-width="3"/>`).join('')}</g>
              <path id="${id}dk" d="${roofs}" fill="#1b2036"/></g>
              <path d="M${W2 / 2} 0 V${H2} M0 ${H2 / 2} H${W2}" stroke="#f6eddc" stroke-width="16"/><rect width="${W2}" height="${H2}" rx="10" fill="none" stroke="#f6eddc" stroke-width="22"/><rect x="-6" y="-6" width="${W2 + 12}" height="${H2 + 12}" rx="14" fill="none" stroke="#3a2e28" stroke-width="6"/></svg>
            <div class="st-suc">${S2.map((s, i) => s.text ? `<span class="st-write" id="${id}t${i}">${esc(s.text)}</span>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}co',{opacity:0},0);tl.set('#${id}su',{y:260},0);tl.set('#${id} .st-suc span',{opacity:0},0);`;
          const T3 = S2.map((s, i) => tAt(s, t + .4 + i * dd / 3));
          code += `tl.to('#${id}s1',{opacity:1,duration:1.6,immediateRender:false},${R2(T3[0])});tl.to('#${id}st',{opacity:0,duration:1.4,immediateRender:false},${R2(T3[0])});tl.to('#${id}su',{y:150,duration:2.4,ease:'sine.out',immediateRender:false},${R2(T3[0])});`;
          if (T3[1] !== undefined) code += `tl.to('#${id}dk',{opacity:0,duration:1.4,immediateRender:false},${R2(T3[1])});tl.to('#${id}su',{y:40,duration:2.4,ease:'sine.out',immediateRender:false},${R2(T3[1])});`;
          if (T3[2] !== undefined) code += `tl.to('#${id}s2',{opacity:1,duration:1.6,immediateRender:false},${R2(T3[2])});tl.to('#${id}co',{opacity:1,duration:1.4,immediateRender:false},${R2(T3[2])});tl.to('#${id}su',{y:-120,duration:2.6,ease:'sine.out',immediateRender:false},${R2(T3[2])});`;
          S2.forEach((s, i) => { if (!s.text) return; code += `tl.fromTo('#${id}t${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(T3[i] + .2)});`; if (S2.slice(i + 1).some(x => x.text)) code += `tl.to('#${id}t${i}',{opacity:0,duration:.25,immediateRender:false},${R2(T3[i + 1] ?? T3[i] + 1.5)});`; sfx.push({ t: T3[i], k: 'rise' }); });
          out(); break; }
        // bridge: a footbridge into fog, a lantern steps forward at each step (footprints), the fog thins; the far bank shows at the last step; pauseAt = "pause"
        case 'bridge': { const S2 = b.steps || [{}, {}, {}], n = S2.length, W2 = 1320, x0 = 210, x1 = 1110, yd = x => 330 - 60 * Math.sin(Math.PI * (x - x0) / (x1 - x0));
          const pos = i => x0 + 40 + (i + 1) * ((b.reach ?? .82) * (x1 - x0) - 40) / n;
          const fog = [[700, 250, 260, 150], [880, 300, 300, 170], [1060, 230, 280, 190], [1200, 330, 230, 200], [960, 140, 320, 120], [1230, 160, 220, 150]];
          box(`<div class="st-brg"><svg viewBox="0 0 ${W2} 560" width="${W2 * (b.s ?? 1)}" height="${560 * (b.s ?? 1)}"><defs><radialGradient id="${id}fg"><stop offset="0" stop-color="#f6eddc"/><stop offset=".6" stop-color="#f6eddc" stop-opacity=".9"/><stop offset="1" stop-color="#f6eddc" stop-opacity="0"/></radialGradient></defs>
              <g filter="${P}"><path d="M0 420 C300 400 900 440 ${W2} 415 V560 H0Z" fill="#9cc0d8"/><path d="M80 470 q40 -14 80 0 M420 500 q40 -14 80 0 M760 470 q40 -14 80 0 M1080 505 q40 -14 80 0" stroke="#f6eddc" stroke-width="5" fill="none" stroke-linecap="round"/>
              <path d="M0 300 C120 290 200 320 240 360 L250 560 H0Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="5"/>
              <g id="${id}fb"><path d="M${W2} 300 C1200 290 1120 320 1080 360 L1070 560 H${W2}Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="5"/>
                <path d="M1200 300 v-70 h80 v70Z" fill="#f1dcc0" stroke="#3a2e28" stroke-width="4"/><path d="M1190 232 L1240 190 L1290 232Z" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/><rect x="1228" y="250" width="22" height="26" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/>
                <path d="M1140 300 v-40" stroke="#6b4a36" stroke-width="8"/><circle cx="1140" cy="245" r="32" fill="#6f8e6b" stroke="#3a2e28" stroke-width="4"/></g>
              <path d="M${x0} 330 Q${(x0 + x1) / 2} 210 ${x1} 330 L${x1} 352 Q${(x0 + x1) / 2} 232 ${x0} 352Z" fill="#c9a77c" stroke="#3a2e28" stroke-width="5"/>
              ${Array.from({ length: 13 }, (_, i) => { const x = x0 + 40 + i * (x1 - x0 - 80) / 12, y = yd(x); return `<path d="M${R2(x)} ${R2(y)} v-58" stroke="#6b4a36" stroke-width="7"/>`; }).join('')}
              <path d="M${x0 + 40} ${R2(yd(x0 + 40) - 58)} Q${(x0 + x1) / 2} ${R2(150 - 58)} ${x1 - 40} ${R2(yd(x1 - 40) - 58)}" stroke="#6b4a36" stroke-width="7" fill="none"/></g>
              ${S2.map((_, i) => { const x = pos(i) - 30, y = yd(x); return `<g id="${id}p${i}" opacity="0"><ellipse cx="${R2(x - 10)}" cy="${R2(y - 6)}" rx="9" ry="5" fill="#6b4a36"/><ellipse cx="${R2(x + 10)}" cy="${R2(y - 2)}" rx="9" ry="5" fill="#6b4a36"/></g>`; }).join('')}
              <g id="${id}w"><circle r="44" fill="#f3c96b" opacity=".3"/><path d="M0 -40 V-26" stroke="#3a2e28" stroke-width="4"/><rect x="-14" y="-26" width="28" height="36" rx="6" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/><path d="M-18 -26 H18 M-18 10 H18" stroke="#3a2e28" stroke-width="5"/></g>
              ${fog.map(([x, y, rx, ry], i) => `<ellipse id="${id}f${i}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}fg)"/>`).join('')}
            </svg>${b.near ? `<div class="st-brl n">${esc(b.near)}</div>` : ''}${b.far ? `<div class="st-brl f" id="${id}fl">${esc(b.far)}</div>` : ''}${b.pause ? `<div class="st-brp" id="${id}ps">${esc(b.pause)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); const wy = x => R2(yd(x) - 30); code += `tl.set('#${id}w',{x:${x0 + 40},y:${wy(x0 + 40)}},0);`; if (b.far) code += `tl.set('#${id}fl',{opacity:0},0);`; if (b.pause) code += `tl.set('#${id}ps',{opacity:0},0);`;
          fog.forEach((_, i) => code += `tl.fromTo('#${id}f${i}',{x:0},{x:${i % 2 ? 26 : -26},duration:2.2,yoyo:true,repeat:${Math.max(1, Math.round(stop / 2.2)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`);
          let pv = t + .3;
          S2.forEach((s, i) => { const ti = Math.max(pv + .5, tAt(s, t + .8 + i * 1.5)); pv = ti; const x = pos(i);
            code += `tl.to('#${id}w',{x:${R2(x)},y:${wy(x)},duration:.9,ease:'power1.inOut',immediateRender:false},${R2(ti)});tl.fromTo('#${id}p${i}',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(ti + .3)});`;
            const gone = fog.map((f, j) => j).filter(j => (i === n - 1) || j < Math.round(fog.length * (i + 1) / (n + 1)));
            gone.forEach(j => code += `tl.to('#${id}f${j}',{opacity:${i === n - 1 ? 0 : .25},duration:1.2,immediateRender:false},${R2(ti + .2)});`);
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .45, k: 'tap' }); });
          if (b.far) code += `tl.fromTo('#${id}fl',{opacity:0,y:20},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(pv + 1)});`;
          if (b.pause) { const tp = b.pauseAt ? +R2(wordT(k, b.pauseAt, where)) : pv + 1.5; code += `tl.fromTo('#${id}ps',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp)});tl.to('#${id}w',{y:'-=10',duration:.3,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(tp)});`; sfx.push({ t: tp, k: 'pop' }); }
          out(); break; }
        // signpost: a wooden post, 2–4 arrow boards swing in (left/right alternating) at their words; pick (+ pickAt) lights one, the others fade
        case 'signpost': { const I = b.items, n = I.length; if (n < 2 || n > 4) throw new Error(`${where}: signpost needs 2–4 items`); const pw = b.width ?? 500;
          const plank = (it, i) => { const L = it.dir ? it.dir === 'left' : i % 2 === 1, pts = L ? '60,0 400,0 400,100 60,100 0,50' : '0,0 340,0 400,50 340,100 0,100';
            return `<div class="st-spk ${L ? 'l' : 'r'}" id="${id}k${i}" style="top:${(b.title ? 130 : 60) + i * 130}px;width:${pw}px"><svg viewBox="0 0 400 100" preserveAspectRatio="none"><polygon points="${pts}" fill="#d8b98c" stroke="#3a2e28" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><polygon class="hi" points="${pts}" fill="#f3c96b" stroke="#b8552a" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="0"/></svg><b>${esc(it.text)}</b></div>`; };
          box(`<div class="st-sign" style="height:${130 * n + (b.title ? 330 : 260)}px">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg class="st-spo" style="top:${b.title ? 110 : 60}px" viewBox="0 0 80 ${130 * n + 200}" width="80" height="${130 * n + 200}"><g filter="${P}"><rect x="26" y="10" width="28" height="${130 * n + 160}" fill="#8a6a44" stroke="#3a2e28" stroke-width="5"/><path d="M-30 ${130 * n + 200} Q40 ${130 * n + 140} 110 ${130 * n + 200}Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="5"/></g></svg>${I.map(plank).join('')}</div>`, b.x ?? 960, b.y ?? 430);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.fromTo('#${id} .st-spo',{opacity:0,y:60},{opacity:1,y:0,duration:.4,ease:'back.out(1.6)',immediateRender:false},${R2(t)});`;
          I.forEach((it, i) => { const ti = tAt(it, t + .4 + i * .7), L = it.dir ? it.dir === 'left' : i % 2 === 1;
            code += `tl.fromTo('#${id}k${i}',{opacity:0,rotation:${L ? -75 : 75}},{opacity:1,rotation:${L ? 3 : -3},duration:.9,ease:'elastic.out(1,.45)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'thud' }); });
          if (b.pick !== undefined) { const tp = b.pickAt ? +R2(wordT(k, b.pickAt, where)) : tAt(I[n - 1], t + n * .7) + 1.2;
            code += `tl.to('#${id}k${b.pick} .hi',{opacity:1,duration:.3,immediateRender:false},${R2(tp)});tl.to('#${id}k${b.pick}',{scale:1.1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp)});`
              + I.map((_, i) => i === b.pick ? '' : `tl.to('#${id}k${i}',{opacity:.35,duration:.4,immediateRender:false},${R2(tp)});`).join('');
            sfx.push({ t: tp, k: 'ding' }); }
          out(); break; }
        // stairs: 2–7 steps, a pin hops up one step per item (label on the step); landing: true = pause + puffs; lift: "text" = a lift that gets crossed out (liftAt)
        case 'stairs': { const S2 = b.steps, n = S2.length; if (n < 2 || n > 7) throw new Error(`${where}: stairs needs 2–7 steps`);
          const sw = b.stepW ?? Math.min(230, 1100 / n), sh = b.stepH ?? Math.min(96, 440 / n), W2 = n * sw, H2 = n * sh + 40; usesCaveat = true;
          const top = i => H2 - (i + 1) * sh, cx = i => i * sw + sw / 2;
          box(`<div class="st-stair">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-stw" style="width:${W2 + (b.lift ? 300 : 0)}px;height:${H2 + 90}px">
              <svg viewBox="-10 -90 ${W2 + 20} ${H2 + 100}" width="${W2 + 20}" height="${H2 + 100}" style="position:absolute;left:-10px;top:-10px;overflow:visible"><g filter="${P}">
              ${S2.map((s, i) => `<rect x="${i * sw}" y="${top(i)}" width="${sw}" height="${(i + 1) * sh + 40}" fill="${s.landing ? '#f3e3c4' : i % 2 ? '#e2cba4' : '#d8bd93'}" stroke="#3a2e28" stroke-width="5"/>`).join('')}
              <g id="${id}m"><path d="M0 0 C-22 -26 -24 -44 -24 -52 A24 24 0 0 1 24 -52 C24 -44 22 -26 0 0Z" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/><circle cy="-52" r="9" fill="#fffaf0"/></g>
              ${S2.map((s, i) => s.landing ? `<g id="${id}pf${i}" opacity="0">${[0, 1, 2].map(j => `<path d="M${cx(i) + 40 + j * 16} ${top(i) - 70 - j * 14} q10 -8 0 -16 q-10 -8 0 -16" stroke="#5b7398" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>` : '').join('')}</g></svg>
              ${S2.map((s, i) => s.text ? `<div class="st-stl st-write" id="${id}t${i}" style="left:${cx(i)}px;top:${top(i) + 80 + sh * .32}px;width:${sw - 12}px">${esc(s.text)}</div>` : '').join('')}
              ${b.lift ? `<div class="st-lift" id="${id}lf" style="left:${W2 + 70}px;top:${Math.max(0, H2 - 380)}px"><div class="st-lfd"><i></i><i></i></div><b>${esc(b.lift)}</b><span class="st-lfx" id="${id}lx">✗</span></div>` : ''}</div></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}m',{x:${R2(cx(0) - sw)},y:${R2(H2)}},0);tl.set('#${id} .st-stl',{opacity:0},0);`;
          if (b.lift) { const tl0 = b.liftAt ? +R2(wordT(k, b.liftAt, where)) : t + 1; code += `tl.set('#${id}lx',{opacity:0},0);tl.fromTo('#${id}lf',{opacity:0,y:-40},{opacity:1,y:0,duration:.4,ease:'back.out(1.6)',immediateRender:false},${R2(t + .2)});tl.fromTo('#${id}lx',{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.28,ease:'power3.in',immediateRender:false},${R2(tl0)});`; sfx.push({ t: tl0 + .25, k: 'stamp' }); }
          let pv = t + .2;
          S2.forEach((s, i) => { const ti = Math.max(pv + .5, tAt(s, t + .6 + i * 1)); pv = ti;
            code += `tl.to('#${id}m',{keyframes:[{x:${R2(cx(i) - sw * .35)},y:${R2(top(i) - 46)},duration:.22,ease:'power1.out'},{x:${R2(cx(i))},y:${R2(top(i))},duration:.2,ease:'power1.in'}],immediateRender:false},${R2(ti)});`;
            if (s.text) code += `tl.fromTo('#${id}t${i}',{opacity:0,y:10},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(ti + .3)});`;
            if (s.landing) code += `tl.fromTo('#${id}pf${i}',{opacity:0,x:-10},{opacity:1,x:10,duration:.6,immediateRender:false},${R2(ti + .5)});tl.to('#${id}pf${i}',{opacity:0,duration:.4,immediateRender:false},${R2(ti + 1.6)});tl.fromTo('#${id}pf${i}',{opacity:0,x:-10},{opacity:1,x:10,duration:.6,immediateRender:false},${R2(ti + 2.1)});`;
            sfx.push({ t: ti + .4, k: 'tap' }); });
          out(); break; }
        // ledger: a notebook page split by a drawn middle line, two headings; each row's left / right entry is handwritten at its word (right may stay empty: "…")
        case 'ledger': { const Rw = b.rows || [], W2 = b.width ?? 1300; usesCaveat = true;
          const cell = (txt, cl, i) => `<div class="st-lgc ${cl}" id="${id}${cl}${i}">${txt ? String(txt).split(' ').map(wd => `<span>${[...wd].map(ch => `<i>${esc(ch)}</i>`).join('')}</span>`).join(' ') : '<em>…</em>'}</div>`;
          box(`<div class="st-ledg" style="width:${W2}px">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-lgb"><div class="st-lgh"><b>${esc(b.left)}</b><b>${esc(b.right)}</b></div>
              ${Rw.map((r, i) => `<div class="st-lgr">${cell(r.l, 'l', i)}${cell(r.r, 'r', i)}</div>`).join('')}
              <svg class="st-lgm" viewBox="0 0 20 100" preserveAspectRatio="none"><path id="${id}ml" d="M10 0 V100" pathLength="1" stroke="#b8552a" stroke-width="5" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div>
              <div class="st-lgs">${Array.from({ length: 6 }, () => '<i></i>').join('')}</div></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-lgc i, #${id} .st-lgc em',{opacity:0},0);tl.fromTo('#${id}ml',{strokeDashoffset:1},{strokeDashoffset:0,duration:.7,ease:'power1.inOut',immediateRender:false},${R2(t + .3)});tl.fromTo('#${id} .st-lgh b',{opacity:0,y:-14},{opacity:1,y:0,duration:.35,stagger:.2,immediateRender:false},${R2(t + .5)});`;
          sfx.push({ t: t + .3, k: 'scribble' });
          Rw.forEach((r, i) => { ['l', 'r'].forEach((side, j) => { const it = side === 'l' ? { c: r.lc ?? r.c, w: r.lw ?? r.w } : { c: r.rc, w: r.rw }, txt = r[side];
            const ti = it.c !== undefined || it.w !== undefined ? +R2(wordT(k, { c: it.c ?? b.c, w: it.w }, where)) : t + 1 + i * 1.6 + j * .8, n2 = txt ? [...String(txt)].length : 1, st = Math.min(.06, 1.4 / n2);
            code += `tl.fromTo('#${id}${side}${i} ${txt ? 'i' : 'em'}',{opacity:0,y:6},{opacity:1,y:0,duration:.1,stagger:${R2(st)},immediateRender:false},${R2(ti)});`; if (txt) sfx.push({ t: ti, k: 'scribble' }); }); });
          out(); break; }
        // momentum: a bicycle wheel + crank; the first push is slow and heavy (effort marks), then the wheel keeps spinning faster (speed lines)
        case 'momentum': { const tp = b.pushAt ? +R2(wordT(k, b.pushAt, where)) : t + .6, tg = b.goAt ? +R2(wordT(k, b.goAt, where)) : tp + 1.6;
          const spokes = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `M0 0 L${R2(Math.cos(a) * 150)} ${R2(Math.sin(a) * 150)}`; }).join(' ');
          box(`<div class="st-mom">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-260 -200 560 400" width="${560 * (b.s ?? 1)}" height="${400 * (b.s ?? 1)}"><g filter="${P}">
              <g id="${id}sl" opacity="0"><path d="M-240 -90 h70 M-250 -20 h90 M-240 50 h70 M-230 120 h50" stroke="#5b7398" stroke-width="7" stroke-linecap="round"/></g>
              <g id="${id}wh"><circle r="168" fill="none" stroke="#3a2e28" stroke-width="22"/><circle r="168" fill="none" stroke="#5a5a5a" stroke-width="12"/><circle r="150" fill="none" stroke="#b9ab98" stroke-width="5"/><path d="${spokes}" stroke="#8a7a68" stroke-width="3"/><circle r="20" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/></g>
              <g transform="translate(150 70)"><g id="${id}cr"><path d="M0 0 L0 -70" stroke="#3a2e28" stroke-width="12" stroke-linecap="round"/><rect x="-26" y="-84" width="52" height="18" rx="5" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/><circle r="30" fill="#c9c9c9" stroke="#3a2e28" stroke-width="5"/></g></g>
              <g id="${id}ef" opacity="0"><path d="M200 -60 l14 -22 M222 -40 l22 -10 M196 -20 l26 4" stroke="#c8553d" stroke-width="6" stroke-linecap="round"/></g></g></svg>${b.label ? `<div class="st-lab" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); const run = Math.max(.5, stop - (tg - t) - .2), turns = Math.max(1, Math.round(run / .45));
          code += `tl.set('#${id}wh',{svgOrigin:'0 0',rotation:0},0);tl.set('#${id}cr',{svgOrigin:'0 0',rotation:0},0);`;
          if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`;
          code += `tl.fromTo('#${id}ef',{opacity:0},{opacity:1,duration:.15,yoyo:true,repeat:5,immediateRender:false},${R2(tp)});tl.to('#${id}cr',{rotation:120,duration:${R2(tg - tp)},ease:'power2.inOut',immediateRender:false},${R2(tp)});tl.to('#${id}wh',{rotation:40,duration:${R2(tg - tp)},ease:'power2.in',immediateRender:false},${R2(tp)});`
            + `tl.to('#${id}wh',{rotation:${40 + turns * 360},duration:${R2(run)},ease:'power1.in',immediateRender:false},${R2(tg)});tl.to('#${id}cr',{rotation:${120 + Math.round(turns / 3) * 360},duration:${R2(run)},ease:'power1.in',immediateRender:false},${R2(tg)});`
            + `tl.to('#${id}sl',{opacity:1,duration:.5,immediateRender:false},${R2(tg + .6)});tl.fromTo('#${id}sl',{x:0},{x:-24,duration:.25,yoyo:true,repeat:${Math.max(1, Math.round(run / .25)) | 1},immediateRender:false},${R2(tg + .6)});`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tg + .3)});`;
          sfx.push({ t: tp, k: 'thud' }, { t: tg, k: 'whoosh' }); out(); break; }
        // drift: two routes from one start: the planned straight one (dashed) and the real one off by a few degrees — invisible at first, a different village at the end
        case 'drift': { const dg = b.deg ?? 7, L = b.length ?? 1200, rad = dg * Math.PI / 180, ex = L * Math.cos(rad), ey = -L * Math.sin(rad), te = b.endAt ? +R2(wordT(k, b.endAt, where)) : t + 3.2;
          const house = (x, y, c) => `<g transform="translate(${R2(x)} ${R2(y)})"><path d="M-34 0 v-44 h68 v44Z" fill="#f1dcc0" stroke="#3a2e28" stroke-width="4"/><path d="M-44 -42 L0 -80 L44 -42Z" fill="${c}" stroke="#3a2e28" stroke-width="4"/><rect x="-10" y="-26" width="20" height="26" fill="#6b4a36"/></g>`;
          box(`<div class="st-drift"><svg viewBox="-80 ${R2(ey - 170)} ${L + 360} ${R2(-ey + 270)}" width="${L + 360}" height="${R2(-ey + 270)}"><g filter="${P}">
              <path d="M0 0 H${L}" stroke="#8a7a68" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>
              ${house(L + 40, 30, '#7d93a8')}${house(ex + 40, ey + 30, '#b8552a')}
              <path id="${id}rt" d="M0 0 L${R2(ex)} ${R2(ey)}" pathLength="1" stroke="#d9774b" stroke-width="10" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" fill="none"/>
              <path d="M150 0 A150 150 0 0 0 ${R2(150 * Math.cos(rad))} ${R2(-150 * Math.sin(rad))}" stroke="#5b7398" stroke-width="5" fill="none"/>
              <circle r="16" fill="#3a2e28"/><g id="${id}d"><circle r="14" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/></g></g>
              <text x="190" y="${R2(-40 * Math.sin(rad) - 4)}" font-family="Nunito" font-weight="900" font-size="34" fill="#5b7398">${dg}°</text>
              ${b.plan ? `<text x="${L + 40}" y="90" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="34" fill="#6b5a4c">${esc(b.plan)}</text>` : ''}
              ${b.real ? `<text id="${id}rl" x="${R2(ex + 40)}" y="${R2(ey - 96)}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="38" fill="#b8552a" opacity="0">${esc(b.real)}</text>` : ''}</svg>
            ${b.text ? `<div class="st-lab" id="${id}l">${esc(b.text)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); if (b.text) code += `tl.set('#${id}l',{opacity:0},0);`;
          const du = Math.max(1.2, te - t - .4);
          code += `tl.fromTo('#${id}rt',{strokeDashoffset:1},{strokeDashoffset:0,duration:${R2(du)},ease:'power1.in',immediateRender:false},${R2(t + .4)});tl.fromTo('#${id}d',{x:0,y:0},{x:${R2(ex)},y:${R2(ey)},duration:${R2(du)},ease:'power1.in',immediateRender:false},${R2(t + .4)});`;
          if (b.real) code += `tl.fromTo('#${id}rl',{opacity:0,y:10},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(t + .4 + du)});`;
          if (b.text) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .9)});`;
          sfx.push({ t: t + .4, k: 'scribble' }, { t: t + .4 + du, k: 'pop' }); out(); break; }
        // chorus: everyone gives an opinion — bubbles pop around the centre, each bigger and louder than the last (they shake); quietAt: all fade, one quiet thought stays
        case 'chorus': { const I = b.items, n = I.length; if (n < 2 || n > 6) throw new Error(`${where}: chorus needs 2–6 items`);
          const spots = [[-470, -150], [430, -170], [-500, 120], [470, 110], [-60, -260], [40, 230]];
          box(`<div class="st-chor"><div class="st-chc">${iconSVG(ILLUS, b.center?.icon ?? 'x:e-shock', 240)}${b.center?.label ? `<b>${esc(b.center.label)}</b>` : ''}</div>
              ${I.map((it, i) => `<div class="st-chb${i % 2 ? ' r' : ''}" id="${id}b${i}" style="left:${650 + spots[i][0]}px;top:${330 + spots[i][1]}px;font-size:${40 + i * 7}px">${rframe(i % 2 ? '#fbe7d8' : '#fffaf0')}${esc(it.text)}</div>`).join('')}
              ${b.quiet ? `<div class="st-chq" id="${id}q">${esc(b.quiet)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.fromTo('#${id} .st-chc',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t)});` + drawCode(`#${id} .st-chc`, t + .1, iconSVG(ILLUS, b.center?.icon ?? 'x:e-shock', 240));
          if (b.quiet) code += `tl.set('#${id}q',{opacity:0},0);`;
          const tq = b.quietAt ? +R2(wordT(k, b.quietAt, where)) : null;
          I.forEach((it, i) => { const ti = tAt(it, t + .5 + i * .8), sh = Math.max(1, Math.round(((tq ?? (end ? +end : OUT)) - ti) / .12)) | 1;
            code += `tl.fromTo('#${id}b${i}',{opacity:0,scale:.2},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}b${i}',{x:0},{x:${2 + i * 1.5},duration:.06,yoyo:true,repeat:${sh},ease:'none',immediateRender:false},${R2(ti + .35)});`;
            sfx.push({ t: ti, k: 'pop' }); });
          if (tq !== null) { code += `tl.to('#${id} .st-chb',{opacity:0,scale:.6,duration:.5,stagger:.06,immediateRender:false},${R2(tq)});`; if (b.quiet) code += `tl.fromTo('#${id}q',{opacity:0,y:20},{opacity:1,y:0,duration:.5,immediateRender:false},${R2(tq + .5)});`; sfx.push({ t: tq, k: 'rise' }); }
          out(); break; }
        // ---------- "regard des autres" kit (2026-11-25, ep30) ----------
        // spotlight: a dark room, a spotlight beam drops on the figure, every head's eyes turn to it (it feels like everyone is staring);
        // at dimAt the lights come on, the beam fades, the eyes look away and each head shows its own little worry (others: thought bubbles)
        case 'spotlight': { const HP = [[170, 470], [345, 575], [1055, 575], [1230, 470], [250, 245], [1150, 245]], nh = Math.max(2, Math.min(6, b.eyes ?? 4)), O = b.others || [];
          const td = b.dimAt ? +R2(wordT(k, b.dimAt, where)) : null, ic = iconSVG(ILLUS, b.icon ?? 'x:e-worried', 230), HC = ['#e8907e', '#8fb3c9', '#c9a77c', '#8fae8b', '#e2a53f', '#b9a0c9'];
          box(`<div class="st-spot"><svg class="st-spb" viewBox="0 0 1400 700" width="1400" height="700"><g filter="${P}"><path d="M0 640 H1400" stroke="#3a2e28" stroke-width="6"/>
            ${HP.slice(0, nh).map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M-70 120 C-70 60 70 60 70 120Z" fill="${HC[i]}" stroke="#3a2e28" stroke-width="5"/><circle r="58" fill="#f2d3b8" stroke="#3a2e28" stroke-width="5"/>
              <circle cx="-20" cy="-6" r="14" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/><circle cx="20" cy="-6" r="14" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/>
              <g id="${id}p${i}"><circle cx="-20" cy="-6" r="7" fill="#3a2e28"/><circle cx="20" cy="-6" r="7" fill="#3a2e28"/></g><path d="M-14 28 Q0 34 14 28" stroke="#3a2e28" stroke-width="4" fill="none"/></g>`).join('')}</g>
            <rect id="${id}dk" width="1400" height="700" rx="26" fill="#241d2b" opacity="0"/>
            <path id="${id}bm" d="M660 0 H740 L930 640 H470Z" fill="#fff3c4" opacity="0"/><ellipse id="${id}fl" cx="700" cy="640" rx="240" ry="34" fill="#fff3c4" opacity="0"/>
            <path d="M650 0 H750 L730 30 H670Z" fill="#3a2e28"/></svg>
            <div class="st-spf">${ic}</div>
            ${O.slice(0, nh).map((o, i) => `<div class="st-spt" id="${id}t${i}" style="left:${HP[i][0]}px;top:${HP[i][1] - 120}px">${rframe('#fffaf0')}${esc(typeof o === 'string' ? o : o.text)}</div>`).join('')}
            ${b.label ? `<div class="st-spl" id="${id}l">${esc(b.label)}</div>` : ''}${b.title ? `<h3 class="st-sph">${esc(b.title)}</h3>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.set('#${id} .st-spt',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}dk',{opacity:.82,duration:.3,immediateRender:false},${R2(t)});tl.fromTo('#${id}bm',{opacity:0,scaleX:.1},{opacity:.6,scaleX:1,duration:.35,ease:'power2.out',transformOrigin:'50% 0%',immediateRender:false},${R2(t + .35)});tl.to('#${id}fl',{opacity:.7,duration:.3,immediateRender:false},${R2(t + .45)});`
            + `tl.fromTo('#${id} .st-spf',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t + .4)});` + drawCode(`#${id} .st-spf`, t + .45, ic);
          HP.slice(0, nh).forEach(([x, y], i) => { const dx = R2(Math.max(-7, Math.min(7, (700 - x) / 60))), dy = R2(Math.max(-5, Math.min(5, (520 - y) / 60)));
            code += `tl.fromTo('#${id}p${i}',{x:0,y:0},{x:${dx},y:${dy},duration:.18,immediateRender:false},${R2(t + .9 + i * .15)});`;
            if (td) code += `tl.to('#${id}p${i}',{x:${[-7, 6, -6, 7, 0, -5][i]},y:${[-5, 4, -4, 3, 6, -5][i]},duration:.2,immediateRender:false},${R2(td + .3 + i * .1)});`; });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : t + 1.2)});`;
          sfx.push({ t: t + .35, k: 'thud' });
          if (td) { code += `tl.to('#${id}dk',{opacity:0,duration:.5,immediateRender:false},${R2(td)});tl.to(['#${id}bm','#${id}fl'],{opacity:0,duration:.5,immediateRender:false},${R2(td)});`;
            O.slice(0, nh).forEach((o, i) => { const ti = Math.max(td + .6 + i * .35, tAt(typeof o === 'string' ? {} : o, 0)); code += `tl.fromTo('#${id}t${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2.2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
            sfx.push({ t: td, k: 'whoosh' }); }
          out(); break; }
        // zoomout: the frame is filled by one detail (what you lived the whole evening from); at outAt the camera pulls out:
        // the detail is a tiny thing in a corner, the scene is about something else (center + items)
        case 'zoomout': { usesCaveat = true; const S = b.scale ?? 4.2, DX = b.dx ?? 1110, DY = b.dy ?? 500, tz = b.outAt ? +R2(wordT(k, b.outAt, where)) : t + 2, di = iconSVG(ILLUS, b.icon, 130);
          const C = b.center, ci = C ? iconSVG(ILLUS, C.icon, 280) : '', IT = b.items || [], IP = [[260, 300], [430, 470]];
          box(`<div class="st-zo"><div class="st-zow" id="${id}w"><div class="st-zos" id="${id}sc">
              <svg class="st-zbg" viewBox="0 0 1300 660" width="1300" height="660"><rect width="1300" height="660" fill="#f3e6cf"/><path d="M0 560 H1300" stroke="#c9b48e" stroke-width="6"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${120 + i * 220} 40 l18 40 l-36 0z" fill="${['#f3c96b', '#e8907e', '#8fb3c9'][i % 3]}"/>`).join('')}<path d="M80 60 Q650 120 1220 60" stroke="#8a7a68" stroke-width="3" fill="none"/></svg>
              ${C ? `<div class="st-zoc">${ci}${C.label ? `<b>${esc(C.label)}</b>` : ''}</div>` : ''}
              ${IT.slice(0, 2).map((it, i) => `<div class="st-zoi" style="left:${IP[i][0]}px;top:${IP[i][1]}px">${iconSVG(ILLUS, it.icon, 150)}${it.label ? `<b>${esc(it.label)}</b>` : ''}</div>`).join('')}
              <div class="st-zod" style="left:${DX}px;top:${DY}px">${di}</div></div>
              <div class="st-zop" id="${id}pz"><i></i><i></i></div><div class="st-zbar"><span id="${id}bar"></span></div></div>
            ${b.label ? `<div class="st-zol" id="${id}l">${esc(b.label)}</div>` : ''}${b.tag ? `<div class="st-zot" id="${id}t" style="left:${DX + 40}px;top:${DY - 150}px">${esc(b.tag)} ↓</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.set('#${id}',{opacity:1},${R2(t)});tl.set('#${id}sc',{scale:${S},transformOrigin:'${DX}px ${DY}px',x:${R2(650 - DX)},y:${R2(330 - DY)}},0);tl.set('#${id}pz',{opacity:0},0);` + (b.tag ? `tl.set('#${id}t',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}w',{opacity:0},{opacity:1,duration:.25,immediateRender:false},${R2(t)});` + drawCode(`#${id} .st-zod`, t + .1, di) + `tl.fromTo('#${id}bar',{width:'0%'},{width:'46%',duration:${R2(Math.max(.5, tz - t))},ease:'none',immediateRender:false},${R2(t)});`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + .4)});tl.to('#${id}l',{opacity:0,duration:.3,immediateRender:false},${R2(tz)});`;
          code += `tl.to('#${id}sc',{scale:1,x:0,y:0,duration:1.3,ease:'power2.inOut',immediateRender:false},${R2(tz)});tl.fromTo('#${id}pz',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tz)});`;
          if (C) code += drawCode(`#${id} .st-zoc`, tz + .6, ci);
          if (b.tag) code += `tl.fromTo('#${id}t',{opacity:0,y:-14},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(tz + 1.4)});`;
          sfx.push({ t: tz, k: 'tick' }, { t: tz + .1, k: 'whoosh' }); out(); break; }
        // eggs: walking on eggshells — a row of eggs, a pair of shoes tiptoes from egg to egg at each step, the egg wobbles; label at the end
        case 'eggs': { const ST2 = b.steps || [{}], ne = Math.max(ST2.length, Math.min(6, b.n ?? 5)), gap = 1100 / ne, ex = i => R2(-550 + gap * (i + .5)), tl2 = b.labelAt ? +R2(wordT(k, b.labelAt, where)) : null;
          box(`<div class="st-eggs">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-650 -230 1300 400" width="1300" height="400"><g filter="${P}"><path d="M-650 150 H650" stroke="#3a2e28" stroke-width="6"/>
            ${Array.from({ length: ne }, (_, i) => `<g id="${id}e${i}" transform="translate(${ex(i)} 150)"><path d="M0 -150 C55 -150 78 -70 78 -48 C78 -10 44 0 0 0 C-44 0 -78 -10 -78 -48 C-78 -70 -55 -150 0 -150Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/><path d="M-36 -108 C-46 -90 -50 -74 -48 -60" stroke="#e9dfc8" stroke-width="8" fill="none" stroke-linecap="round"/></g>`).join('')}
            <g id="${id}f"><path d="M-62 -6 C-62 -26 -40 -32 -26 -30 C-6 -28 8 -22 8 -8 V4 H-62Z" fill="#6b4a36" stroke="#3a2e28" stroke-width="4"/><path d="M14 -10 C14 -30 36 -36 50 -34 C70 -32 84 -26 84 -12 V0 H14Z" fill="#6b4a36" stroke="#3a2e28" stroke-width="4"/><path d="M-30 -30 V-120 M48 -34 V-120" stroke="#5b7398" stroke-width="18" stroke-linecap="round"/></g>
            <g id="${id}sw" opacity="0"><path d="M150 -200 c-10 16 -10 26 0 30 c10 -4 10 -14 0 -30z" fill="#8fb3c9"/><path d="M190 -180 c-8 13 -8 21 0 24 c8 -3 8 -11 0 -24z" fill="#8fb3c9"/></g></g></svg>
            ${b.label ? `<div class="st-egl" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}f',{x:-760,y:146},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3;
          ST2.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .5 + i * 1.1)); pv = ti + .55;
            code += `tl.to('#${id}f',{x:${R2(+ex(i) - 11)},duration:.45,ease:'sine.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}f',{y:${i ? -80 : 0},duration:.22,ease:'sine.out',immediateRender:false},${R2(ti)});tl.to('#${id}f',{y:-4,duration:.23,ease:'sine.in',immediateRender:false},${R2(ti + .22)});`
              + `tl.fromTo('#${id}e${i}',{rotation:0},{rotation:4,duration:.08,yoyo:true,repeat:5,ease:'sine.inOut',svgOrigin:'${ex(i)} 150',immediateRender:false},${R2(ti + .45)});`
              + `tl.fromTo('#${id}sw',{opacity:0,x:${R2(+ex(i) - 140)},y:0},{opacity:1,y:-14,duration:.3,immediateRender:false},${R2(ti + .45)});tl.to('#${id}sw',{opacity:0,duration:.25,immediateRender:false},${R2(ti + .8)});`;
            sfx.push({ t: ti + .45, k: 'tap' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tl2 ?? pv + .2)});`;
          out(); break; }
        // brush: a coat with remarks stuck on it like labels; at each brush stroke the brush sweeps across and some labels drop off
        // (item.off = the stroke that removes it, default one per stroke; a label with no stroke left stays — the remark that sticks)
        case 'brush': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x), SK = b.strokes || [{}], NP = [[-120, -40], [110, 20], [-90, 140], [120, 170]];
          if (!I.length || I.length > 4) throw new Error(`${where}: brush needs 1–4 items`);
          box(`<div class="st-brsh"><div class="st-brc2"><svg viewBox="-260 -300 520 600" width="520" height="600"><g filter="${P}"><path d="M-80 -250 L-200 -190 L-230 260 H-20 L0 -60 L20 260 H230 L200 -190 L80 -250 L0 -130Z" fill="${b.color ?? '#c9a77c'}" stroke="#3a2e28" stroke-width="6"/>
              <path d="M-80 -250 L-40 -150 L0 -130 L40 -150 L80 -250" fill="none" stroke="#3a2e28" stroke-width="5"/><circle cx="-26" cy="0" r="9" fill="#6b4a36"/><circle cx="-26" cy="90" r="9" fill="#6b4a36"/><circle cx="-26" cy="180" r="9" fill="#6b4a36"/></g></svg>
              ${I.map((it, i) => `<div class="st-brw" style="left:${260 + NP[i][0]}px;top:${300 + NP[i][1]}px;transform:translate(-50%,-50%) rotate(${[-6, 5, 4, -5][i]}deg)"><div class="st-brn" id="${id}n${i}">${esc(it.text)}</div></div>`).join('')}
              <svg class="st-brb" id="${id}b" viewBox="0 0 300 120" width="300" height="120"><rect x="10" y="10" width="200" height="60" rx="16" fill="#8a5e42" stroke="#3a2e28" stroke-width="5"/><path d="${Array.from({ length: 14 }, (_, j) => `M${22 + j * 13} 70 v38`).join(' ')}" stroke="#3a2e28" stroke-width="4"/><rect x="200" y="28" width="90" height="24" rx="10" fill="#6b4a36" stroke="#3a2e28" stroke-width="4"/></svg></div>
            ${b.label ? `<div class="st-brl2" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}b',{x:-420,y:-40,opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          I.forEach((it, i) => { const ti = tAt(it, t + .4 + i * .4); code += `tl.fromTo('#${id}n${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.25,ease:'power2.in',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti + .2, k: 'stamp' }); });
          let pv = t + .8;
          SK.forEach((s, j) => { const ti = Math.max(pv, tAt(s, t + 1.6 + j * 1.4)); pv = ti + 1;
            code += `tl.fromTo('#${id}b',{x:-420,y:${-60 + j * 90},opacity:1,rotation:-8},{x:420,y:${j * 90},rotation:8,duration:.8,ease:'power1.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}b',{opacity:0,duration:.15,immediateRender:false},${R2(ti + .8)});`;
            I.forEach((it, i) => { const off = it.off ?? i; const nm = `#${id}n${i}`;
              if (off === j) code += `tl.to('${nm}',{y:520,x:${i % 2 ? 80 : -80},rotation:${i % 2 ? 60 : -50},opacity:0,duration:.9,ease:'power2.in',immediateRender:false},${R2(ti + .35)});`;
              else if (off > j || off >= SK.length) code += `tl.to('${nm}',{x:6,duration:.05,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(ti + .35)});`; });
            sfx.push({ t: ti, k: 'swish' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv)});`;
          out(); break; }
        // tally: a paper card; a hand-drawn tally mark at each word (the 5th crosses the four), a running count ×n
        case 'tally': { const M = b.marks || [{}], n = M.length; usesCaveat = true;
          const mk = i => { const g = Math.floor(i / 5), r = i % 5, x0 = 60 + g * 230; return r < 4 ? `M${x0 + r * 38 + (i * 7) % 5} 40 L${x0 + r * 38 + 4} 190` : `M${x0 - 20} 150 L${x0 + 140} 80`; };
          box(`<div class="st-tal">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-talp"><svg viewBox="0 0 ${Math.max(500, 120 + Math.ceil(n / 5) * 230)} 230" width="${Math.max(500, 120 + Math.ceil(n / 5) * 230)}" height="230">${M.map((_, i) => `<path d="${mk(i)}" stroke="#2f4d7a" stroke-width="12" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" id="${id}m${i}"/>`).join('')}</svg>
            <div class="st-talc">${M.map((_, i) => `<b id="${id}c${i}">×${i + 1}</b>`).join('')}</div></div>${M.some(m => m.text) ? `<div class="st-tall">${M.map((m, i) => m.text ? `<span id="${id}x${i}">${esc(m.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-talc b',{opacity:0},0);tl.set('#${id} .st-tall span',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3;
          M.forEach((m, i) => { const ti = Math.max(pv, tAt(m, t + .5 + i * .9)); pv = ti + .45;
            code += `tl.to('#${id}m${i}',{strokeDashoffset:0,duration:.3,ease:'power1.in',immediateRender:false},${R2(ti)});tl.fromTo('#${id}c${i}',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti + .2)});` + (i ? `tl.set('#${id}c${i - 1}',{opacity:0},${R2(ti + .2)});` : '');
            if (m.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,x:-20},{opacity:1,x:0,duration:.3,immediateRender:false},${R2(ti + .1)});`; const nx = M.slice(i + 1).find(q => q.text); if (nx) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .6, tAt(nx, ti + .9)))});`; }
            sfx.push({ t: ti, k: 'scribble' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .2)});`;
          out(); break; }
        // scroll: the long version — a paper roll unrolls, a little longer at each line; at cutAt scissors snip, the roll drops away and one short card (keep) slides in
        case 'scroll': { usesCaveat = true; const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x), n = L.length; if (!n || n > 6) throw new Error(`${where}: scroll needs 1–6 lines`);
          const tc = b.cutAt ? +R2(wordT(k, b.cutAt, where)) : null;
          box(`<div class="st-scr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-scw"><div class="st-scp" id="${id}p"><div class="st-scr0"></div><div class="st-scb" id="${id}bd">${L.map((l, i) => `<div class="st-scl" id="${id}l${i}">${esc(l.text)}</div>`).join('')}</div><div class="st-scr1" id="${id}r"></div></div>
            ${tc ? `<div class="st-scs" id="${id}s">✂</div>` : ''}${b.keep ? `<div class="st-sck" id="${id}k">${rframe('#f6e3a6')}${esc(b.keep)}</div>` : ''}</div></div>`, b.x ?? 960, b.y ?? 380);
          popIn(); code += `tl.set('#${id} .st-scl',{opacity:0},0);tl.set('#${id}bd',{height:20},0);` + (tc ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.keep ? `tl.set('#${id}k',{opacity:0},0);` : '');
          let pv = t + .2;
          L.forEach((l, i) => { const ti = Math.max(pv, tAt(l, t + .4 + i * 1)); pv = ti + .4;
            code += `tl.to('#${id}bd',{height:${20 + (i + 1) * 74},duration:.35,ease:'power1.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}l${i}',{opacity:0,y:-10},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .15)});`;
            sfx.push({ t: ti, k: 'paper' }); });
          if (tc) { code += `tl.fromTo('#${id}s',{opacity:0,x:-260,rotation:0},{opacity:1,x:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(tc)});tl.to('#${id}s',{rotation:-25,duration:.1,yoyo:true,repeat:3,ease:'none',immediateRender:false},${R2(tc + .35)});tl.to('#${id}s',{opacity:0,duration:.2,immediateRender:false},${R2(tc + .8)});`
              + `tl.to('#${id}p',{y:700,rotation:12,opacity:0,duration:.8,ease:'power2.in',immediateRender:false},${R2(tc + .7)});`;
            if (b.keep) code += `tl.fromTo('#${id}k',{opacity:0,scale:.5,y:40},{opacity:1,scale:1,y:0,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(tc + 1.2)});`;
            sfx.push({ t: tc + .35, k: 'tick' }, { t: tc + .55, k: 'tick' }, { t: tc + .7, k: 'whoosh' }, { t: tc + 1.2, k: 'chime' }); }
          out(); break; }
        // ---------- routine kit (2026-11-25, ep31) ----------
        // alarm: alarm clock with its hands at "time"; each ring = shake + sound waves; offAt = it stops (squash) and the label shows
        case 'alarm': { const [hh, mm] = String(b.time ?? '7:00').split(/[:h ]+/).map(x => +x || 0), ha = ((hh % 12) + mm / 60) * 30, ma = mm * 6;
          const RI = b.rings || [{}], toff = b.offAt ? +R2(wordT(k, b.offAt, where)) : null;
          const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M0 -100 V${i % 3 ? -92 : -86}" stroke="#3a2e28" stroke-width="${i % 3 ? 4 : 7}" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('');
          box(`<div class="st-alm">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-240 -230 480 430" width="480" height="430"><g filter="${P}"><g id="${id}c">
            <path d="M-100 120 L-122 168 M100 120 L122 168" stroke="#3a2e28" stroke-width="13" stroke-linecap="round"/>
            <path d="M-150 -84 A64 64 0 0 1 -64 -150 Z" fill="#d9774b" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M150 -84 A64 64 0 0 0 64 -150 Z" fill="#d9774b" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/>
            <path d="M0 -140 V-176 M-34 -180 H34" stroke="#3a2e28" stroke-width="10" stroke-linecap="round"/>
            <circle r="140" fill="#d9774b" stroke="#3a2e28" stroke-width="7"/><circle r="112" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>${ticks}
            <path d="M0 0 V-58" stroke="#3a2e28" stroke-width="11" stroke-linecap="round" transform="rotate(${R2(ha)})"/><path d="M0 0 V-90" stroke="#3a2e28" stroke-width="6" stroke-linecap="round" transform="rotate(${R2(ma)})"/><circle r="10" fill="#b8552a"/></g>
            <g id="${id}w" opacity="0" stroke="#b8552a" stroke-width="9" stroke-linecap="round" fill="none"><path d="M-178 -40 Q-198 0 -178 40"/><path d="M-206 -64 Q-236 0 -206 64"/><path d="M178 -40 Q198 0 178 40"/><path d="M206 -64 Q236 0 206 64"/></g></g></svg>
            ${b.time || b.timeLabel ? `<div class="st-almt">${esc(b.timeLabel ?? String(b.time).replace(':', ' h '))}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 390);
          popIn(); code += `tl.set('#${id}c',{svgOrigin:'0 0'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3;
          RI.forEach((r, i) => { const ti = Math.max(pv, tAt(r, t + .4 + i * 2)), dur = Math.min(1.3, toff ? Math.max(.4, toff - ti - .05) : 1.3), n = Math.max(2, Math.round(dur / .06)) | 1; pv = ti + dur + .2;
            code += `tl.fromTo('#${id}c',{rotation:-7},{rotation:7,duration:.06,yoyo:true,repeat:${n},ease:'none',immediateRender:false},${R2(ti)});tl.to('#${id}c',{rotation:0,duration:.1,immediateRender:false},${R2(ti + (n + 1) * .06)});`
              + `tl.fromTo('#${id}w',{opacity:0},{opacity:1,duration:.12,yoyo:true,repeat:${Math.max(1, Math.round(dur / .12)) | 1},ease:'none',immediateRender:false},${R2(ti)});`;
            sfx.push({ t: ti, k: 'ring' }); if (dur > .9) sfx.push({ t: ti + .62, k: 'ring' }); });
          if (toff) { code += `tl.to('#${id}c',{scaleY:.9,scaleX:1.05,duration:.08,yoyo:true,repeat:1,ease:'power2.out',immediateRender:false},${R2(Math.max(pv - .2, toff))});`; sfx.push({ t: Math.max(pv - .2, toff), k: 'tap' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (toff ?? pv) + .2)});`;
          out(); break; }
        // toaster: lever down, the slot glows while it toasts, both slices jump out at popAt
        case 'toaster': { const tp = Math.max(t + .8, b.popAt ? +R2(wordT(k, b.popAt, where)) : t + 2.2);
          const slice = x => `<path d="M${x - 40} -40 V-150 C${x - 62} -160 ${x - 56} -200 ${x - 22} -192 C${x - 8} -206 ${x + 8} -206 ${x + 22} -192 C${x + 56} -200 ${x + 62} -160 ${x + 40} -150 V-40Z" fill="#e2a53f" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M${x - 28} -50 V-142 C${x - 42} -150 ${x - 40} -178 ${x - 18} -176 C${x - 6} -186 ${x + 6} -186 ${x + 18} -176 C${x + 40} -178 ${x + 42} -150 ${x + 28} -142 V-50Z" fill="#f3d39b"/>`;
          box(`<div class="st-tst">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-280 -240 560 440" width="560" height="440"><g filter="${P}">
            <g id="${id}s"><g id="${id}s0">${slice(-75)}</g><g id="${id}s1">${slice(75)}</g></g>
            <rect x="-210" y="-62" width="420" height="220" rx="64" fill="#c9c9cf" stroke="#3a2e28" stroke-width="7"/><path d="M-170 0 C-120 -20 120 -20 170 0" stroke="#fffaf0" stroke-width="8" fill="none" opacity=".7" stroke-linecap="round"/>
            <path d="M-125 -62 H-25 M25 -62 H125" stroke="#3a2e28" stroke-width="18" stroke-linecap="round"/>
            <rect id="${id}g" x="-150" y="60" width="300" height="22" rx="11" fill="#e8574b" opacity=".25"/>
            <path d="M228 -30 V110" stroke="#8a847c" stroke-width="8" stroke-linecap="round"/><rect id="${id}lv" x="210" y="-40" width="44" height="24" rx="9" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/>
            <path d="M-160 156 L-172 186 M160 156 L172 186" stroke="#3a2e28" stroke-width="11" stroke-linecap="round"/></g></svg>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}s',{y:100},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}lv',{y:120,duration:.25,ease:'power2.in',immediateRender:false},${R2(t + .3)});tl.to('#${id}s',{y:150,duration:.25,ease:'power2.in',immediateRender:false},${R2(t + .3)});`
            + `tl.fromTo('#${id}g',{opacity:.25},{opacity:1,duration:.45,yoyo:true,repeat:${Math.max(1, Math.floor((tp - t - .6) / .45)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t + .55)});`
            + `tl.to('#${id}lv',{y:0,duration:.15,ease:'power3.out',immediateRender:false},${R2(tp)});tl.to('#${id}s',{y:-80,duration:.22,ease:'power2.out',immediateRender:false},${R2(tp)});tl.to('#${id}s',{y:0,duration:.6,ease:'bounce.out',immediateRender:false},${R2(tp + .22)});`
            + `tl.to('#${id}s0',{x:-14,duration:.4,immediateRender:false},${R2(tp)});tl.to('#${id}s1',{x:12,duration:.4,immediateRender:false},${R2(tp)});tl.to('#${id}g',{opacity:.25,duration:.3,immediateRender:false},${R2(tp)});`;
          sfx.push({ t: t + .3, k: 'tap' }, { t: tp, k: 'pop' }, { t: tp + .05, k: 'ding' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tp + .5)});`;
          out(); break; }
        // pomodoro: tomato timer, ring drains while the digits count down; breakAt = ding, green ring, pause text
        case 'pomodoro': { const mn = b.minutes ?? 25, pz = b.pause ?? 5, tb = b.breakAt ? +R2(wordT(k, b.breakAt, where)) : null, te = Math.max(t + 1.5, tb ?? stop + t - .4);
          box(`<div class="st-pom">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-200 -210 400 400" width="420" height="420"><g filter="${P}">
            <circle r="186" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/><circle r="152" fill="none" stroke="#f0d9c4" stroke-width="28"/>
            <circle id="${id}r" r="152" fill="none" stroke="#d9574b" stroke-width="28" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" transform="rotate(-90)"/>
            <circle r="100" fill="#d9574b" stroke="#3a2e28" stroke-width="5"/><path d="M-50 -60 C-40 -84 -20 -92 -6 -94" stroke="#fffaf0" stroke-width="8" fill="none" stroke-linecap="round" opacity=".6"/>
            <path d="M0 -96 L-34 -118 L-10 -112 L0 -140 L10 -112 L34 -118 Z" fill="#6f8e6b" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/>
            <text id="${id}t" y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="62" fill="#fffaf0">${mn}:00</text></g></svg>
            <div class="st-pomr"><b id="${id}a">${esc(b.workText ?? `${mn} min · une seule chose`)}</b><b id="${id}b">${esc(b.pauseText ?? `${pz} min de pause`)}</b></div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}b',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}r',{strokeDashoffset:0},{strokeDashoffset:.985,duration:${R2(te - t - .4)},ease:'none',immediateRender:false},${R2(t + .4)});`;
          const N = 6; for (let i = 1; i <= N; i++) { const m = Math.round(mn * (1 - i / N)); code += `tl.set('#${id}t',{textContent:'${String(m).padStart(2, '0')}:00'},${R2(t + .4 + (te - t - .4) * i / N)});`; }
          sfx.push({ t: t + .4, k: 'tick' });
          if (tb) { code += `tl.to('#${id}r',{stroke:'#8fae8b',duration:.01,immediateRender:false},${R2(te)});tl.fromTo('#${id}r',{strokeDashoffset:1},{strokeDashoffset:0,duration:.7,ease:'power2.out',immediateRender:false},${R2(te + .05)});tl.set('#${id}t',{textContent:'${pz}:00'},${R2(te + .05)});`
              + `tl.to('#${id}a',{opacity:0,duration:.2,immediateRender:false},${R2(te)});tl.fromTo('#${id}b',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(te + .1)});`;
            sfx.push({ t: te, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : te + .6)});`;
          out(); break; }
        // daycycle: an arc from 6 h to 22 h; the sun moves to each step's hour (moon from 20 h), sky colour follows, hour badge on the arc + caption
        case 'daycycle': { const ST = b.steps || []; usesCaveat = true; if (ST.length < 1 || ST.length > 6) throw new Error(`${where}: daycycle needs 1–6 steps`);
          const W2 = 1400, H2 = 560, CX = 700, GY = 460, RX = 590, RY = 360;
          const pos = h => { const a = Math.PI - (Math.min(22, Math.max(6, h)) - 6) / 16 * Math.PI; return [CX + RX * Math.cos(a), GY - RY * Math.sin(a)]; };
          const sky = h => h < 8 ? '#f6d9b8' : h < 17 ? '#cfe2ea' : h < 20 ? '#f0b48a' : '#46507a';
          const h0 = ST[0].h ?? 7, [sx, sy] = pos(h0);
          box(`<div class="st-day">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 ${W2} ${H2}" width="${W2}" height="${H2}"><g filter="${P}">
            <rect id="${id}k" x="10" y="10" width="${W2 - 20}" height="${GY - 10}" rx="26" fill="${sky(h0)}" stroke="#3a2e28" stroke-width="5"/>
            <path d="M${CX - RX} ${GY} A${RX} ${RY} 0 0 1 ${CX + RX} ${GY}" stroke="#3a2e28" stroke-width="4" stroke-dasharray="14 14" fill="none" opacity=".5"/>
            ${ST.map((s, i) => { const [x, y] = pos(s.h ?? 7); return `<g id="${id}m${i}" opacity="0"><circle cx="${R2(x)}" cy="${R2(y)}" r="12" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/><g transform="translate(${R2(y + 130 > GY - 8 ? x + (x < CX ? 150 : -150) : x)} ${R2(y + 130 > GY - 8 ? y - 10 : y + 100)})"><rect x="-66" y="-30" width="132" height="54" rx="12" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><text y="10" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="34" fill="#3a2e28">${esc(s.label ?? `${s.h} h`)}</text></g></g>`; }).join('')}
            <g id="${id}su" transform="translate(${R2(sx)} ${R2(sy)})"><g id="${id}sun">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -58 V-76" stroke="#e2a53f" stroke-width="8" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}<circle r="44" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/></g>
              <g id="${id}mo" opacity="0"><path d="M10 -44 A44 44 0 1 0 40 26 A34 34 0 1 1 10 -44Z" fill="#f6e3a6" stroke="#3a2e28" stroke-width="5"/></g></g>
            <path d="M10 ${GY} H${W2 - 10} V${GY + 30} H10Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="5"/></g></svg>
            <div class="st-dayc">${ST.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}</div></div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-dayc span',{opacity:0},0);`;
          let pv = t, ph = h0;
          ST.forEach((s, i) => { const h = s.h ?? 7, ti = Math.max(pv, tAt(s, t + .3 + i * 1.6)); pv = ti + 1;
            if (i) { const kf = []; const n = Math.max(2, Math.ceil(Math.abs(h - ph) * 2)); for (let q = 1; q <= n; q++) { const [x, y] = pos(ph + (h - ph) * q / n); kf.push(`{x:${R2(x)},y:${R2(y)},duration:${R2(.9 / n)}}`); }
              code += `tl.to('#${id}su',{keyframes:[${kf.join(',')}],ease:'none',immediateRender:false},${R2(ti)});tl.to('#${id}k',{fill:'${sky(h)}',duration:.9,immediateRender:false},${R2(ti)});`;
              if ((h >= 20) !== (ph >= 20)) code += `tl.to('#${id}sun',{opacity:${h >= 20 ? 0 : 1},duration:.4,immediateRender:false},${R2(ti + .4)});tl.to('#${id}mo',{opacity:${h >= 20 ? 1 : 0},duration:.4,immediateRender:false},${R2(ti + .4)});`;
              sfx.push({ t: ti, k: 'swish' }); }
            else if (h >= 20) code += `tl.set('#${id}sun',{opacity:0},0);tl.set('#${id}mo',{opacity:1},0);`;
            code += `tl.fromTo('#${id}m${i}',{opacity:0,y:-20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + (i ? .8 : .2))});`;
            if (s.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + (i ? .8 : .2))});`; const nx = ST.slice(i + 1).findIndex(q => q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + 1, tAt(ST[i + 1 + nx], ti + 1.6)) + .6)});`; }
            sfx.push({ t: ti + (i ? .8 : .2), k: 'pop' }); ph = h; });
          out(); break; }
        // lamp: evening living room; offAt = the ceiling light goes off (room darkens), onAt = a small lamp makes a warm circle
        case 'lamp': { const tf = b.offAt ? +R2(wordT(k, b.offAt, where)) : t + .8, tn = Math.max(tf + .5, b.onAt ? +R2(wordT(k, b.onAt, where)) : tf + 1.2), gid = `${id}rg`;
          box(`<div class="st-lmp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 1000 600" width="1000" height="600"><defs><radialGradient id="${gid}"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><g filter="${P}">
            <rect x="8" y="8" width="984" height="584" rx="24" fill="#f3e6cf" stroke="#3a2e28" stroke-width="5"/><path d="M8 470 H992 V568 C992 582 980 592 968 592 H32 C20 592 8 582 8 568Z" fill="#c9a77c"/>
            <rect x="120" y="120" width="230" height="220" rx="10" fill="#46507a" stroke="#3a2e28" stroke-width="6"/><path d="M235 120 V340 M120 230 H350" stroke="#3a2e28" stroke-width="5"/><circle cx="300" cy="170" r="16" fill="#f6e3a6"/>
            <path d="M500 330 C500 290 640 290 640 330 V430 H500Z" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/><path d="M470 400 C470 370 500 370 500 400 V480 H470Z M640 400 C640 370 670 370 670 400 V480 H640Z" fill="#a24a25" stroke="#3a2e28" stroke-width="5"/><path d="M490 430 H650 V480 H490Z" fill="#c8603a" stroke="#3a2e28" stroke-width="5"/>
            <path d="M560 8 V70" stroke="#3a2e28" stroke-width="4"/><g id="${id}cl"><path d="M520 70 H600 L630 110 H490Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/><path id="${id}cn" d="M495 112 H625 L820 470 H300Z" fill="#fff6d0" opacity=".55"/></g>
            <rect id="${id}d" x="8" y="8" width="984" height="584" rx="24" fill="#1d2238" opacity="0"/>
            <circle id="${id}gl" cx="800" cy="330" r="260" fill="url(#${gid})" opacity="0"/>
            <path d="M760 400 H840 V470 H760Z" fill="#8a6a44" stroke="#3a2e28" stroke-width="5"/><path d="M800 400 V330" stroke="#3a2e28" stroke-width="6"/><path id="${id}sh" d="M760 334 L776 290 H824 L840 334Z" fill="#c9b48e" stroke="#3a2e28" stroke-width="5"/></g></svg>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`;
          code += `tl.to('#${id}cn',{opacity:0,duration:.15,immediateRender:false},${R2(tf)});tl.to('#${id}d',{opacity:.62,duration:.5,immediateRender:false},${R2(tf)});`
            + `tl.to('#${id}gl',{opacity:1,duration:.6,ease:'power1.out',immediateRender:false},${R2(tn)});tl.to('#${id}sh',{fill:'#f3c96b',duration:.2,immediateRender:false},${R2(tn)});`;
          sfx.push({ t: tf, k: 'tick' }, { t: tn, k: 'tick' }, { t: tn + .1, k: 'rise' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tn + .5)});`;
          out(); break; }
        // fridge: door swings open (light on), leftovers pop onto the shelves one by one
        case 'fridge': { const I = b.items || []; if (!I.length || I.length > 4) throw new Error(`${where}: fridge needs 1–4 items`);
          const to = b.openAt ? +R2(wordT(k, b.openAt, where)) : t + .5, SL = [[150, 190], [370, 190], [150, 420], [370, 420]];
          box(`<div class="st-frg">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-frgw"><svg viewBox="-200 -20 920 640" width="920" height="640" style="position:absolute;left:-200px;top:-20px"><g filter="${P}">
            <rect x="20" y="10" width="480" height="600" rx="30" fill="#e6f1f4" stroke="#3a2e28" stroke-width="7"/><rect x="44" y="34" width="432" height="552" rx="16" fill="#fffbe8" stroke="#3a2e28" stroke-width="4"/>
            <path d="M48 300 H472 M48 530 H472" stroke="#8fb3c9" stroke-width="8"/><rect id="${id}li" x="44" y="34" width="432" height="552" rx="16" fill="#fff3b0" opacity="0"/>
            <g id="${id}dr"><rect x="20" y="10" width="480" height="600" rx="30" fill="#cfe2ea" stroke="#3a2e28" stroke-width="7"/><path d="M440 220 V400" stroke="#3a2e28" stroke-width="12" stroke-linecap="round"/><path d="M60 50 C120 40 200 40 260 50" stroke="#fffaf0" stroke-width="8" fill="none" opacity=".7" stroke-linecap="round"/></g></g></svg>
            ${I.map((it, i) => `<div class="st-frgi" id="${id}i${i}" style="left:${SL[i][0]}px;top:${SL[i][1]}px">${iconSVG(ILLUS, it.icon, 180)}${it.label ? `<b>${esc(it.label)}</b>` : ''}</div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}dr',{svgOrigin:'20 310'},0);tl.set('#${id} .st-frgi',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}dr',{scaleX:-.32,duration:.55,ease:'power2.inOut',immediateRender:false},${R2(to)});tl.to('#${id}li',{opacity:.6,duration:.3,immediateRender:false},${R2(to + .25)});`;
          sfx.push({ t: to, k: 'swish' });
          let pv = to + .5;
          I.forEach((it, i) => { const ti = Math.max(pv, tAt(it, to + .6 + i * .7)); pv = ti + .4; popIn(`#${id}i${i}`, ti); code += drawCode(`#${id}i${i}`, ti + .1, iconSVG(ILLUS, it.icon, 180)); sfx.push({ t: ti, k: 'pop' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .3)});`;
          out(); break; }
        // seek: looking for something — a magnifier hops from object to object; foundAt = it lands on the target, circle + ✓
        case 'seek': { const I = b.items || []; if (I.length < 2 || I.length > 5) throw new Error(`${where}: seek needs 2–5 items`); const tg = b.target ?? I.length - 1;
          const gap = Math.min(330, 1400 / I.length), PX = I.map((_, i) => [750 - gap * (I.length - 1) / 2 + i * gap, 230 + (i % 2 ? -50 : 50)]);
          const SS = b.steps || I.map((_, i) => ({})).filter((_, i) => i !== tg), tf = b.foundAt ? +R2(wordT(k, b.foundAt, where)) : null;
          box(`<div class="st-sk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-skw">${I.map((it, i) => `<div class="st-ski" id="${id}i${i}" style="left:${R2(PX[i][0])}px;top:${R2(PX[i][1])}px">${iconSVG(ILLUS, it.icon, 170)}${it.label ? `<b>${esc(it.label)}</b>` : ''}</div>`).join('')}
            <svg viewBox="0 0 1500 480" width="1500" height="480" style="position:absolute;left:0;top:0"><ellipse id="${id}o" cx="${R2(PX[tg][0])}" cy="${R2(PX[tg][1] + 10)}" rx="130" ry="120" fill="none" stroke="#b8552a" stroke-width="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke-linecap="round" transform="rotate(-8 ${R2(PX[tg][0])} ${R2(PX[tg][1])})"/></svg>
            <div class="st-skk" id="${id}k" style="left:${R2(PX[tg][0] + 100)}px;top:${R2(PX[tg][1] - 100)}px">✓</div>
            <svg class="st-skm" id="${id}m" viewBox="-70 -70 200 200" width="200" height="200"><g filter="${P}"><path d="M40 40 L110 110" stroke="#6b4a36" stroke-width="22" stroke-linecap="round"/><circle r="56" fill="#cfe2ea" fill-opacity=".45" stroke="#3a2e28" stroke-width="10"/><path d="M-30 -18 A34 34 0 0 1 -6 -36" stroke="#fffaf0" stroke-width="8" fill="none" stroke-linecap="round"/></g></svg></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}k',{opacity:0},0);tl.set('#${id}m',{x:-160,y:180},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          I.forEach((it, i) => code += drawCode(`#${id}i${i}`, t + .1 + i * .12, iconSVG(ILLUS, it.icon, 170)));
          const others = I.map((_, i) => i).filter(i => i !== tg); let pv = t + .4;
          SS.forEach((s, j) => { const i = others[j % others.length], ti = Math.max(pv, tAt(s, t + .6 + j * 1.1)); pv = ti + .6;
            code += `tl.to('#${id}m',{x:${R2(PX[i][0] - 60)},y:${R2(PX[i][1] - 70)},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}i${i}',{y:-10,duration:.12,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .45)});`;
            sfx.push({ t: ti, k: 'swish' }); });
          const tF = Math.max(pv, tf ?? pv + .4);
          code += `tl.to('#${id}m',{x:${R2(PX[tg][0] - 60)},y:${R2(PX[tg][1] - 70)},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(tF)});tl.to('#${id}o',{strokeDashoffset:0,duration:.5,ease:'power1.inOut',immediateRender:false},${R2(tF + .45)});`
            + `tl.fromTo('#${id}k',{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tF + .8)});tl.to('#${id}i${tg}',{scale:1.15,duration:.25,yoyo:true,repeat:1,immediateRender:false},${R2(tF + .8)});`;
          sfx.push({ t: tF, k: 'swish' }, { t: tF + .45, k: 'scribble' }, { t: tF + .8, k: 'ding' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tF + 1.1)});`;
          out(); break; }
        // ---------- discipline kit (2026-12-02, ep33) ----------
        // habitloop: the habit loop — cue (top) → routine (right) → reward (left), arrows drawn round an ellipse, a dot keeps circling; swap = the routine is crossed out and a new one drops in
        case 'habitloop': { const NODES = [b.cue, b.routine, b.reward]; if (NODES.some(n => !n || !n.text)) throw new Error(`${where}: habitloop needs cue, routine, reward ({text, icon?, c?, w?})`);
          const W2 = 1300, H2 = 640, CX = 650, CY = 350, RX = 440, RY = 240, AN = [-90, 30, 150], TG = b.tags ?? ['le déclencheur', 'la routine', 'la récompense'], COL = ['#5b7398', '#b8552a', '#4f7a4b'];
          const pt = a => [CX + RX * Math.cos(a * Math.PI / 180), CY + RY * Math.sin(a * Math.PI / 180)];
          const arc = (a1, a2) => { const [x1, y1] = pt(a1 + 26), [x2, y2] = pt(a2 - 26), th = (a2 - 26) * Math.PI / 180, ang = Math.atan2(RY * Math.cos(th), -RX * Math.sin(th)) * 180 / Math.PI;
            return { d: `M${R2(x1)} ${R2(y1)} A${RX} ${RY} 0 0 1 ${R2(x2)} ${R2(y2)}`, head: `<path d="M0 0 L-26 -14 L-26 14Z" fill="#3a2e28" transform="translate(${R2(x2)} ${R2(y2)}) rotate(${R2(ang)})"/>` }; };
          const AR = [arc(AN[0], AN[1]), arc(AN[1], AN[2]), arc(AN[2], AN[0] + 360)];
          const card = (n, i, sfx2 = '') => { const [x, y] = pt(AN[i]); return `<div class="st-hlc${sfx2}" id="${id}n${i}${sfx2 ? 'b' : ''}" style="left:${R2(x)}px;top:${R2(y)}px;border-color:${sfx2 ? '#4f7a4b' : COL[i]}"><i style="background:${sfx2 ? '#4f7a4b' : COL[i]}">${esc(sfx2 ? (b.swapTag ?? 'nouvelle routine') : TG[i])}</i>${n.icon ? iconSVG(ILLUS, n.icon, 120) : ''}<b>${esc(n.text)}</b>${!sfx2 && i === 1 ? `<s id="${id}st"></s>` : ''}</div>`; };
          box(`<div class="st-hl">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-hlw"><svg viewBox="0 0 ${W2} ${H2}" width="${W2}" height="${H2}" style="position:absolute;left:0;top:0"><g filter="${P}">
            ${AR.map((a, i) => `<path id="${id}a${i}" d="${a.d}" stroke="#3a2e28" stroke-width="7" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><g id="${id}h${i}" opacity="0">${a.head}</g>`).join('')}
            <circle id="${id}o" r="16" fill="#f3c96b" stroke="#3a2e28" stroke-width="5" opacity="0"/></g></svg>
            ${NODES.map((n, i) => card(n, i)).join('')}${b.swap ? card(b.swap, 1, ' st-hln') : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-hlc',{xPercent:-50,yPercent:-50,opacity:0},0);tl.set('#${id}st',{scaleX:0,transformOrigin:'0% 50%'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .15; const TN = NODES.map((n, i) => { const ti = Math.max(pv, tAt(n, t + .15 + i * 1.2)); pv = ti + .6; return ti; });
          TN.forEach((ti, i) => { code += `tl.fromTo('#${id}n${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; if (NODES[i].icon) code += drawCode(`#${id}n${i}`, ti + .1, iconSVG(ILLUS, NODES[i].icon, 120)); sfx.push({ t: ti, k: 'pop' });
            const ta = i < 2 ? Math.max(ti + .3, TN[i + 1] - .55) : ti + .5; code += `tl.to('#${id}a${i}',{strokeDashoffset:0,duration:.5,ease:'power1.inOut',immediateRender:false},${R2(ta)});tl.to('#${id}h${i}',{opacity:1,duration:.12,immediateRender:false},${R2(ta + .45)});`; sfx.push({ t: ta, k: 'scribble' }); });
          const ts = b.swap ? Math.max(TN[2] + 1, tAt(b.swap, TN[2] + 2)) : null, o0 = TN[2] + 1.1, oe = (end ? +end : OUT) - .2, LP = 2.6, nl = Math.floor((oe - o0) / LP);
          if (nl >= 1) { const kf = []; for (let q = 0; q <= 36; q++) { const [x, y] = pt(-90 + q * 10); kf.push(`{x:${R2(x)},y:${R2(y)},duration:${R2(LP / 36)}}`); }
            const [x0, y0] = pt(-90); code += `tl.set('#${id}o',{x:${R2(x0)},y:${R2(y0)}},0);tl.to('#${id}o',{opacity:1,duration:.2,immediateRender:false},${R2(o0)});tl.to('#${id}o',{keyframes:[${kf.join(',')}],ease:'none',repeat:${nl - 1},immediateRender:false},${R2(o0)});`; }
          if (ts) { code += `tl.to('#${id}st',{scaleX:1,duration:.3,ease:'power2.out',immediateRender:false},${R2(ts)});tl.to('#${id}n1',{opacity:0,scale:.7,y:60,duration:.4,immediateRender:false},${R2(ts + .45)});`
              + `tl.fromTo('#${id}n1b',{opacity:0,scale:.4,y:-120},{opacity:1,scale:1,y:0,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(ts + .7)});`;
            if (b.swap.icon) code += drawCode(`#${id}n1b`, ts + .8, iconSVG(ILLUS, b.swap.icon, 120));
            sfx.push({ t: ts, k: 'scribble' }, { t: ts + .7, k: 'pop' }, { t: ts + 1, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (ts ?? TN[2]) + 1.4)});`;
          out(); break; }
        // streak: habit tracker — a row of day boxes; each mark stamps ✓ (ok), ✗ (x, the box shakes) or a blue pause (rest); a green chain links the ✓ in a row; "série" counter; optional caption per mark
        case 'streak': { const M = b.marks || []; if (!M.length) throw new Error(`${where}: streak needs marks`);
          const DAYS = Array.isArray(b.days) ? b.days : Array.from({ length: b.days ?? Math.max(7, M.length) }, (_, i) => ['L', 'M', 'M', 'J', 'V', 'S', 'D'][i % 7]);
          if (M.length > DAYS.length) throw new Error(`${where}: streak has ${M.length} marks for ${DAYS.length} days`);
          const BW = 130, GAP = 22, W2 = DAYS.length * BW + (DAYS.length - 1) * GAP, bx = i => i * (BW + GAP);
          const sym = v => v === 'ok' ? `<path d="M28 68 L54 94 L104 34" stroke="#4f7a4b" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
            : v === 'x' ? `<path d="M34 34 L96 96 M96 34 L34 96" stroke="#c8553d" stroke-width="14" fill="none" stroke-linecap="round"/>`
            : `<path d="M36 72 C50 52 64 92 78 72 C88 58 96 66 98 72" stroke="#5b7398" stroke-width="10" fill="none" stroke-linecap="round"/><text x="65" y="118" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="20" fill="#5b7398">${esc(b.restText ?? 'pause')}</text>`;
          box(`<div class="st-stk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-10 -60 ${W2 + 20} 220" width="${W2 + 20}" height="220"><g filter="${P}">
            ${M.map((m, i) => i && m.v === 'ok' && M[i - 1].v === 'ok' ? `<path id="${id}k${i}" d="M${bx(i - 1) + BW - 6} 65 H${bx(i) + 6}" stroke="#8fae8b" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>` : '').join('')}
            ${DAYS.map((d, i) => `<text x="${bx(i) + BW / 2}" y="-18" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="36" fill="#3a2e28">${esc(d)}</text><g id="${id}b${i}"><rect x="${bx(i)}" y="0" width="${BW}" height="${BW}" rx="16" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/></g>`).join('')}
            ${M.map((m, i) => `<g id="${id}m${i}" transform="translate(${bx(i)} 0)">${sym(m.v)}</g>`).join('')}</g></svg>
            <div class="st-stkc"><b>${esc(b.counter ?? 'série')} :</b> <span id="${id}n">0</span></div>
            ${M.some(m => m.text) ? `<div class="st-tall">${M.map((m, i) => m.text ? `<span id="${id}x${i}">${esc(m.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (M.some(m => m.text)) usesCaveat = true;
          popIn(); code += `tl.set('#${id} [id^="${id}m"]',{opacity:0},0);tl.set('#${id} .st-tall span',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3, run = 0, last = t;
          M.forEach((m, i) => { const ti = Math.max(pv, tAt(m, t + .4 + i * .9)); pv = ti + .35; last = ti;
            code += `tl.fromTo('#${id}m${i}',{opacity:0,scale:1.8,svgOrigin:'${bx(i) + BW / 2} ${BW / 2}'},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (m.v === 'x') { code += `tl.fromTo('#${id}b${i}',{x:-8},{x:8,duration:.05,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(ti + .2)});tl.to('#${id}b${i}',{x:0,duration:.05,immediateRender:false},${R2(ti + .5)});`; run = 0; sfx.push({ t: ti, k: 'buzz' }); }
            else if (m.v === 'ok') { run++; sfx.push({ t: ti, k: 'stamp' }); if (i && M[i - 1].v === 'ok') code += `tl.to('#${id}k${i}',{strokeDashoffset:0,duration:.25,immediateRender:false},${R2(ti + .1)});`; }
            else { sfx.push({ t: ti, k: 'tap' }); }
            code += `tl.set('#${id}n',{textContent:'${run}'},${R2(ti + .1)});`;
            if (m.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .1)});`; const nx = M.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .6, tAt(M[nx], t + .4 + nx * .9) - .05))});`; } });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + .7)});`;
          out(); break; }
        // growth: "1 %" — a flat dashed line (nothing changes) vs. a curve that climbs a little at each step (+1 % pops), caption per step, end badge
        case 'growth': { const S = b.steps || []; if (S.length < 2 || S.length > 8) throw new Error(`${where}: growth needs 2–8 steps`);
          const W2 = 1200, H2 = 520, X0 = 90, X1 = 1130, Y0 = 440, A = 340, n = S.length, E = 2.3;
          const P2 = Array.from({ length: n + 1 }, (_, i) => [X0 + (X1 - X0) * i / n, Y0 - A * (Math.exp(E * i / n) - 1) / (Math.exp(E) - 1)]);
          box(`<div class="st-gro">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-grow"><svg viewBox="0 0 ${W2} ${H2}" width="${W2}" height="${H2}"><g filter="${P}">
            <path d="M${X0} 40 V${Y0 + 20} H${X1 + 40}" stroke="#3a2e28" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${X1 + 40} ${Y0 + 20} l-20 -12 v24Z M${X0} 40 l-12 20 h24Z" fill="#3a2e28"/>
            <path id="${id}f" d="M${X0} ${Y0} H${X1}" stroke="#8a847c" stroke-width="7" stroke-dasharray="18 14" fill="none" opacity="0"/>
            ${P2.slice(1).map((p, i) => `<path id="${id}s${i}" d="M${R2(P2[i][0])} ${R2(P2[i][1])} L${R2(p[0])} ${R2(p[1])}" stroke="#b8552a" stroke-width="10" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}
            ${P2.map((p, i) => `<circle id="${id}d${i}" cx="${R2(p[0])}" cy="${R2(p[1])}" r="${i ? 12 : 10}" fill="${i ? '#f3c96b' : '#3a2e28'}" stroke="#3a2e28" stroke-width="4" opacity="${i ? 0 : 1}"/>`).join('')}
            ${P2.slice(1).map((p, i) => `<text id="${id}p${i}" x="${R2(p[0] - 10)}" y="${R2(p[1] - 26)}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="30" fill="#4f7a4b" opacity="0">${esc(b.stepText ?? '+1 %')}</text>`).join('')}</g></svg>
            ${b.flat ? `<div class="st-grf" id="${id}fl">${esc(b.flat)}</div>` : ''}${b.end ? `<div class="st-gre" id="${id}e" style="left:${R2(P2[n][0])}px;top:${R2(P2[n][1] - 70)}px">${esc(b.end)}</div>` : ''}</div>
            ${S.some(s => s.text) ? `<div class="st-dayc">${S.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          if (S.some(s => s.text)) usesCaveat = true;
          popIn(); code += `tl.set('#${id} .st-dayc span',{opacity:0},0);` + (b.flat ? `tl.set('#${id}fl',{opacity:0},0);` : '') + (b.end ? `tl.set('#${id}e',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}f',{opacity:1,duration:.4,immediateRender:false},${R2(t + .3)});` + (b.flat ? `tl.fromTo('#${id}fl',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(t + .4)});` : '');
          let pv = t + .6, last = t;
          S.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .7 + i * .9)); pv = ti + .45; last = ti;
            code += `tl.to('#${id}s${i}',{strokeDashoffset:0,duration:.35,ease:'power1.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}d${i + 1}',{opacity:0,scale:.2,svgOrigin:'${R2(P2[i + 1][0])} ${R2(P2[i + 1][1])}'},{opacity:1,scale:1,duration:.25,ease:'back.out(3)',immediateRender:false},${R2(ti + .3)});`
              + `tl.fromTo('#${id}p${i}',{opacity:0,y:10},{opacity:1,y:-12,duration:.35,immediateRender:false},${R2(ti + .3)});tl.to('#${id}p${i}',{opacity:0,duration:.3,immediateRender:false},${R2(ti + 1.2)});`;
            sfx.push({ t: ti + .3, k: 'pop' });
            if (s.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .2)});`; const nx = S.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .6, tAt(S[nx], t + .7 + nx * .9) + .15))});`; } });
          if (b.end) { code += `tl.fromTo('#${id}e',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(last + .7)});`; sfx.push({ t: last + .7, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1)});`;
          out(); break; }
        // sprout: a pot; at each step the watering can tips, drops fall, the plant grows one stage (shoot → leaves → bud → flower); caption per step
        case 'sprout': { const S = b.steps || []; if (S.length < 1 || S.length > 4) throw new Error(`${where}: sprout needs 1–4 steps`);
          const FL = b.flower ?? '#e8907e', G = [
            `<path d="M0 0 C-4 -30 4 -50 0 -80" stroke="#6f8e6b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 -70 C-24 -92 -44 -80 -46 -68 C-28 -60 -12 -62 0 -70Z M0 -74 C20 -100 42 -92 46 -80 C28 -70 12 -70 0 -74Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="4"/>`,
            `<path d="M0 -78 C-6 -110 6 -140 0 -170" stroke="#6f8e6b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 -120 C-34 -140 -64 -128 -70 -110 C-44 -100 -20 -104 0 -120Z M0 -140 C34 -164 62 -150 68 -134 C42 -124 20 -126 0 -140Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="4"/>`,
            `<path d="M0 -168 C-4 -190 4 -206 0 -222" stroke="#6f8e6b" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 -220 C-18 -232 -16 -262 0 -272 C16 -262 18 -232 0 -220Z" fill="${FL}" stroke="#3a2e28" stroke-width="4"/>`,
            `${Array.from({ length: 6 }, (_, i) => `<ellipse cx="0" cy="-262" rx="20" ry="34" fill="${FL}" stroke="#3a2e28" stroke-width="4" transform="rotate(${i * 60} 0 -232)"/>`).join('')}<circle cy="-232" r="20" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/>`];
          const st0 = 4 - S.length;   // fewer steps → start further along so the last step always flowers
          box(`<div class="st-spr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-330 -330 660 480" width="660" height="480"><g filter="${P}">
            ${G.map((g, i) => `<g id="${id}g${i}"${i < st0 ? '' : ' opacity="0"'}>${g}</g>`).join('')}
            <path d="M-34 0 C-24 -14 24 -14 34 0Z" fill="#6b4a36"/><path d="M-110 0 H110 L86 130 H-86Z" fill="#d9774b" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><rect x="-124" y="-14" width="248" height="34" rx="8" fill="#c8603a" stroke="#3a2e28" stroke-width="6"/>
            <g id="${id}c"><path d="M-300 -230 h120 v80 c0 16 -120 16 -120 0Z" fill="#8fb3c9" stroke="#3a2e28" stroke-width="5"/><path d="M-180 -210 L-110 -250 L-104 -240 L-176 -190" fill="#8fb3c9" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><path d="M-300 -210 C-340 -210 -340 -160 -300 -160" stroke="#3a2e28" stroke-width="7" fill="none"/></g>
            ${Array.from({ length: 4 }, (_, i) => `<circle class="st-sprd" id="${id}w${i}" cx="${-100 + i * 14}" cy="-238" r="7" fill="#5b7398" opacity="0"/>`).join('')}</g></svg>
            ${S.some(s => s.text) ? `<div class="st-dayc">${S.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (S.some(s => s.text)) usesCaveat = true;
          popIn(); code += `tl.set('#${id}c',{svgOrigin:'-180 -190'},0);tl.set('#${id} .st-dayc span',{opacity:0},0);` + G.map((_, i) => `tl.set('#${id}g${i}',{svgOrigin:'0 ${[0, -78, -168, -232][i]}'},0);`).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3, last = t;
          S.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * 1.4)), g = st0 + i; pv = ti + 1.2; last = ti;
            code += `tl.to('#${id}c',{rotation:28,duration:.25,ease:'power2.out',immediateRender:false},${R2(ti)});tl.to('#${id}c',{rotation:0,duration:.3,ease:'power2.in',immediateRender:false},${R2(ti + .75)});`;
            for (let q = 0; q < 4; q++) code += `tl.fromTo('#${id}w${q}',{opacity:1,x:0,y:0},{opacity:0,x:${40 + q * 10},y:${180 + q * 14},duration:.45,ease:'power1.in',immediateRender:false},${R2(ti + .2 + q * .08)});`;
            code += `tl.fromTo('#${id}g${g}',{opacity:1,scale:0},{opacity:1,scale:1,duration:.5,ease:'back.out(1.8)',immediateRender:false},${R2(ti + .7)});`;
            sfx.push({ t: ti + .2, k: 'swish' }, { t: ti + .7, k: g === 3 ? 'ding' : 'pop' });
            if (s.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .2)});`; const nx = S.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + 1, tAt(S[nx], t + .4 + nx * 1.4) + .1))});`; } });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1.4)});`;
          out(); break; }
        // focus: things to do pop in scattered and jitter (dispersed); at sortAt the kept ones slide into "Cette semaine", the rest drop into "Pas maintenant"
        case 'focus': { const I = b.items || []; if (I.length < 2 || I.length > 7) throw new Error(`${where}: focus needs 2–7 items`);
          const KP = I.map((it, i) => it.keep ? i : -1).filter(i => i >= 0); if (!KP.length || KP.length > 3) throw new Error(`${where}: focus needs 1–3 items with keep: true`);
          const SC = [[250, 90], [640, 50], [1060, 100], [1300, 210], [420, 230], [860, 220], [180, 250]], ts = b.sortAt ? +R2(wordT(k, b.sortAt, where)) : null;
          box(`<div class="st-foc">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-focw"><svg viewBox="0 0 1500 640" width="1500" height="640" style="position:absolute;left:0;top:0"><g filter="${P}">
            <path d="M120 360 H680 V620 H120Z" fill="#e7f0e2" stroke="#4f7a4b" stroke-width="7" stroke-linejoin="round"/><path d="M820 360 H1380 V620 H820Z" fill="#efe9de" stroke="#8a847c" stroke-width="7" stroke-dasharray="22 14" stroke-linejoin="round"/></g></svg>
            <i class="st-foct" style="left:400px;color:#4f7a4b">${esc(b.keepTitle ?? 'Cette semaine')}</i><i class="st-foct" style="left:1100px;color:#6b665f">${esc(b.laterTitle ?? 'Pas maintenant')}</i>
            ${I.map((it, i) => `<div class="st-foci${it.keep ? ' st-fock' : ''}" id="${id}i${i}" style="left:${SC[i][0]}px;top:${SC[i][1]}px">${it.icon ? iconSVG(ILLUS, it.icon, 80) : ''}<b>${esc(it.text)}</b></div>`).join('')}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-foci',{xPercent:-50,yPercent:-50,opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .2; const TI = I.map((it, i) => { const ti = Math.max(pv, tAt(it, t + .2 + i * .45)); pv = ti + .25; return ti; });
          const tS = Math.max(pv + .4, ts ?? pv + 1.2);
          TI.forEach((ti, i) => { code += `tl.fromTo('#${id}i${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; if (I[i].icon) code += drawCode(`#${id}i${i}`, ti + .1, iconSVG(ILLUS, I[i].icon, 80)); sfx.push({ t: ti, k: 'pop' });
            const jd = tS - ti - .4; if (jd > .3) { const n = Math.max(1, Math.floor(jd / .18)) | 1; code += `tl.fromTo('#${id}i${i}',{rotation:-3},{rotation:3,duration:.18,yoyo:true,repeat:${n},ease:'sine.inOut',immediateRender:false},${R2(ti + .35)});`; } });
          let ki = 0, li = 0;
          I.forEach((it, i) => { const [x0, y0] = SC[i];
            if (it.keep) { const ty = 420 + ki * (KP.length > 2 ? 64 : 84) + (KP.length === 1 ? 40 : 0); ki++;
              code += `tl.to('#${id}i${i}',{x:${400 - x0},y:${ty - y0},rotation:0,scale:1.05,duration:.6,ease:'power2.inOut',immediateRender:false},${R2(tS + i * .06)});`; }
            else { const tx = 960 + (li % 2) * 280, ty = 420 + Math.floor(li / 2) * 66; li++;
              code += `tl.to('#${id}i${i}',{x:${tx - x0},y:${ty - y0},rotation:${li % 2 ? -4 : 3},scale:.82,opacity:.6,duration:.6,ease:'power2.in',immediateRender:false},${R2(tS + i * .06)});`; } });
          sfx.push({ t: tS, k: 'whoosh' }, { t: tS + .6, k: 'thud' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tS + 1)});`;
          out(); break; }
        // handoff: two panels, evening (moon) and morning (sun); the object is drawn in the evening, travels across at handAt (dotted arc), morning thanks with a heart at thanksAt
        case 'handoff': { if (!b.item || !b.item.icon) throw new Error(`${where}: handoff needs item {icon, label?}`);
          const th = Math.max(t + 1, b.handAt ? +R2(wordT(k, b.handAt, where)) : t + 1.6), tk = Math.max(th + .9, b.thanksAt ? +R2(wordT(k, b.thanksAt, where)) : th + 1.2);
          const F = b.from ?? {}, T2 = b.to ?? {};
          box(`<div class="st-hof">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-hofw"><svg viewBox="0 0 1400 520" width="1400" height="520" style="position:absolute;left:0;top:0"><g filter="${P}">
            <rect x="10" y="40" width="560" height="440" rx="26" fill="#2f3a5e" stroke="#3a2e28" stroke-width="6"/>${[[80, 110], [170, 80], [460, 100], [520, 180], [110, 210], [380, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff6d6"/>`).join('')}
            <path d="M470 120 A50 50 0 1 0 520 190 A38 38 0 1 1 470 120Z" fill="#f6e3a6" stroke="#3a2e28" stroke-width="4"/><path d="M10 400 H570 V454 C570 468 560 480 546 480 H34 C20 480 10 468 10 454Z" fill="#5a4a6e"/>
            <rect x="830" y="40" width="560" height="440" rx="26" fill="#fbe7c2" stroke="#3a2e28" stroke-width="6"/><g transform="translate(1290 140)">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -50 V-68" stroke="#e2a53f" stroke-width="7" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}<circle r="38" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/></g>
            <path d="M830 400 H1390 V454 C1390 468 1380 480 1366 480 H854 C840 480 830 468 830 454Z" fill="#c9a77c"/>
            <path id="${id}tr" d="M300 300 Q700 -40 1100 300" stroke="#b8552a" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round" fill="none" opacity="0"/>
            <g id="${id}hr" opacity="0"><path d="M1180 250 C1180 220 1220 214 1232 240 C1244 214 1284 220 1284 250 C1284 280 1232 310 1232 310 C1232 310 1180 280 1180 250Z" fill="#e8574b" stroke="#3a2e28" stroke-width="5"/></g></g></svg>
            <b class="st-hoft" style="left:290px;color:#f6e3a6">${esc(F.label ?? 'le soir')}</b><b class="st-hoft" style="left:1110px;color:#b8552a">${esc(T2.label ?? 'le matin')}</b>
            <div class="st-hoi" id="${id}i" style="left:300px;top:300px">${iconSVG(ILLUS, b.item.icon, 170)}${b.item.label ? `<b>${esc(b.item.label)}</b>` : ''}</div>
            <div class="st-hok" id="${id}k">${b.thanks === false ? '' : esc(b.thanks ?? 'merci !')}</div></div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          usesCaveat = true;
          popIn(); code += `tl.set('#${id}i',{xPercent:-50,yPercent:-50},0);tl.set('#${id}k',{opacity:0},0);tl.set('#${id}hr',{svgOrigin:'1232 260'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}i`, t + .2, iconSVG(ILLUS, b.item.icon, 170));
          const kf = []; for (let q = 1; q <= 10; q++) { const u = q / 10, x = (1 - u) * (1 - u) * 300 + 2 * u * (1 - u) * 700 + u * u * 1100, y = (1 - u) * (1 - u) * 300 + 2 * u * (1 - u) * -40 + u * u * 300; kf.push(`{x:${R2(x - 300)},y:${R2(y - 300)},duration:.08}`); }
          code += `tl.to('#${id}tr',{opacity:1,duration:.3,immediateRender:false},${R2(th)});tl.to('#${id}i',{keyframes:[${kf.join(',')}],ease:'none',immediateRender:false},${R2(th + .1)});`
            + (b.thanks === false ? '' : `tl.fromTo('#${id}hr',{opacity:0,scale:.2},{opacity:1,scale:1,duration:.4,ease:'back.out(3)',immediateRender:false},${R2(tk)});tl.fromTo('#${id}k',{opacity:0,y:14},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(tk + .15)});`);
          sfx.push({ t: t + .2, k: 'scribble' }, { t: th + .1, k: 'whoosh' }, { t: th + .95, k: 'tap' }); if (b.thanks !== false) sfx.push({ t: tk, k: 'chime' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tk + .8)});`;
          out(); break; }
        // ---------- habitudes saines kit (2026-12-02, ep34) ----------
        // route: a little neighbourhood map — the ambitious loop (home → 2–4 stops → home) is drawn stop by stop; crossAt = it greys out;
        // short = a tiny green route to one close stop, a dot keeps walking it (the walk you actually do)
        case 'route': { const S = b.stops || []; if (S.length < 2 || S.length > 4) throw new Error(`${where}: route needs 2–4 stops`);
          const W2 = 1300, H2 = 600, HM = [170, 500], PT = { 2: [[560, 130], [1110, 380]], 3: [[420, 150], [900, 110], [1130, 430]], 4: [[360, 160], [760, 100], [1140, 220], [1080, 480]] }[S.length];
          const SP = b.short ? (b.short.at ?? [470, 470]) : null, all = [HM, ...PT, HM];
          const seg = (a, c) => `M${a[0]} ${a[1]} Q${R2((a[0] + c[0]) / 2 + (c[1] - a[1]) * .18)} ${R2((a[1] + c[1]) / 2 - (c[0] - a[0]) * .18)} ${c[0]} ${c[1]}`;
          const blocks = []; for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 3; gy++) blocks.push(`<rect x="${30 + gx * 215}" y="${30 + gy * 195}" width="175" height="150" rx="18" fill="${(gx + gy) % 3 ? '#efe4cc' : '#dfe8d2'}" stroke="#d6c7a6" stroke-width="4"/>`);
          const pin = (p, c2, i) => `<g id="${id}p${i}" opacity="0"><path d="M${p[0]} ${p[1]} c-22 -30 -30 -40 -30 -56 a30 30 0 0 1 60 0 c0 16 -8 26 -30 56Z" fill="${c2}" stroke="#3a2e28" stroke-width="5"/><circle cx="${p[0]}" cy="${p[1] - 56}" r="11" fill="#fffaf0"/></g>`;
          const lab = (p, it, i, dy = 0) => `<div class="st-rtl" id="${id}t${i}" style="left:${p[0]}px;top:${p[1] + 14 + dy}px">${it.icon ? iconSVG(ILLUS, it.icon, 90) : ''}<b>${esc(it.label)}</b></div>`;
          box(`<div class="st-rt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-rtw"><svg viewBox="0 0 ${W2} ${H2}" width="${W2}" height="${H2}" style="position:absolute;left:0;top:0"><g filter="${P}">
            <rect x="4" y="4" width="${W2 - 8}" height="${H2 - 8}" rx="26" fill="#f7f0de" stroke="#3a2e28" stroke-width="6"/>${blocks.join('')}
            <g id="${id}big">${all.slice(1).map((p, i) => `<path id="${id}s${i}" d="${seg(all[i], p)}" stroke="#b8552a" stroke-width="11" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}
            ${PT.map((p, i) => pin(p, '#d9774b', i)).join('')}</g>
            ${SP ? `<path id="${id}sh" d="${seg(HM, SP)}" stroke="#4f7a4b" stroke-width="14" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>${pin(SP, '#8fae8b', 'x')}<circle id="${id}o" r="15" fill="#f3c96b" stroke="#3a2e28" stroke-width="5" opacity="0"/>` : ''}
            <g transform="translate(${HM[0]} ${HM[1]})"><path d="M-46 0 V-50 L0 -86 L46 -50 V0Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><rect x="-12" y="-34" width="24" height="34" fill="#b8552a"/></g></g></svg>
            <div class="st-rth" style="left:${HM[0]}px;top:${HM[1] + 10}px">${esc(b.home ?? 'chez moi')}</div>
            ${S.map((s, i) => lab(PT[i], s, i)).join('')}${SP ? lab(SP, b.short, 'x', 0) : ''}
            ${b.crossText ? `<div class="st-rtx" id="${id}x">${esc(b.crossText)}</div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-rtl',{xPercent:-50,opacity:0},0);` + (b.crossText ? `tl.set('#${id}x',{xPercent:-50,yPercent:-50,opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TS = S.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * 1)); pv = ti + .5; return ti; });
          TS.forEach((ti, i) => { code += `tl.to('#${id}s${i}',{strokeDashoffset:0,duration:.45,ease:'power1.inOut',immediateRender:false},${R2(ti - .2)});tl.fromTo('#${id}p${i}',{opacity:0,y:-40},{opacity:1,y:0,duration:.35,ease:'back.out(2.5)',immediateRender:false},${R2(ti + .2)});`
            + `tl.to('#${id}t${i}',{opacity:1,duration:.3,immediateRender:false},${R2(ti + .3)});`; if (S[i].icon) code += drawCode(`#${id}t${i}`, ti + .3, iconSVG(ILLUS, S[i].icon, 90)); sfx.push({ t: ti - .2, k: 'scribble' }, { t: ti + .2, k: 'pop' }); });
          const tb = pv; code += `tl.to('#${id}s${S.length}',{strokeDashoffset:0,duration:.45,ease:'power1.inOut',immediateRender:false},${R2(tb)});`;
          const tx = b.crossAt ? Math.max(tb + .6, +R2(wordT(k, b.crossAt, where))) : null;
          if (tx) { code += `tl.to('#${id}big',{opacity:.22,duration:.5,immediateRender:false},${R2(tx)});tl.to('#${id} [id^="${id}t"]:not(#${id}tx)',{opacity:.25,duration:.5,immediateRender:false},${R2(tx)});`;
            if (b.crossText) code += `tl.fromTo('#${id}x',{opacity:0,scale:2,rotation:-8},{opacity:1,scale:1,rotation:-8,duration:.3,ease:'power3.in',immediateRender:false},${R2(tx + .1)});`; sfx.push({ t: tx + .1, k: 'stamp' }); }
          if (SP) { const ts = Math.max((tx ?? tb) + .6, tAt(b.short, (tx ?? tb) + 1));
            code += `tl.to('#${id}sh',{strokeDashoffset:0,duration:.5,ease:'power1.inOut',immediateRender:false},${R2(ts)});tl.fromTo('#${id}px',{opacity:0,y:-40},{opacity:1,y:0,duration:.35,ease:'back.out(2.5)',immediateRender:false},${R2(ts + .4)});tl.to('#${id}tx',{opacity:1,duration:.3,immediateRender:false},${R2(ts + .5)});`;
            if (b.short.icon) code += drawCode(`#${id}tx`, ts + .5, iconSVG(ILLUS, b.short.icon, 90));
            if (b.crossText && !tx) code += `tl.set('#${id}x',{opacity:0},0);`;
            sfx.push({ t: ts, k: 'scribble' }, { t: ts + .4, k: 'pop' }, { t: ts + .6, k: 'ding' });
            const o0 = ts + 1, oe = (end ? +end : OUT) - .2, LP = 2.4, nl = Math.floor((oe - o0) / LP);
            if (nl >= 1) { const kf = []; for (let q = 0; q <= 24; q++) { const u = q <= 12 ? q / 12 : (24 - q) / 12, mx = (HM[0] + SP[0]) / 2 + (SP[1] - HM[1]) * .18, my = (HM[1] + SP[1]) / 2 - (SP[0] - HM[0]) * .18;
                kf.push(`{x:${R2((1 - u) * (1 - u) * HM[0] + 2 * u * (1 - u) * mx + u * u * SP[0])},y:${R2((1 - u) * (1 - u) * HM[1] + 2 * u * (1 - u) * my + u * u * SP[1])},duration:${R2(LP / 24)}}`); }
              code += `tl.set('#${id}o',{x:${HM[0]},y:${HM[1]}},0);tl.to('#${id}o',{opacity:1,duration:.2,immediateRender:false},${R2(o0)});tl.to('#${id}o',{keyframes:[${kf.join(',')}],ease:'none',repeat:${nl - 1},immediateRender:false},${R2(o0)});`; }
            if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : ts + 1.2)});`; }
          else if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tb + 1)});`;
          usesCaveat = true; out(); break; }
        // lids: a row of containers (2–8, stickers allowed); at each try a lid drops on a box — fit: it clicks shut, ✓ ding; big / small / no: it lands askew, wobbles, falls off, ✗ buzz
        case 'lids': { const BX = typeof b.boxes === 'number' || b.boxes === undefined ? Array.from({ length: b.boxes ?? 8 }, () => ({})) : b.boxes, n = BX.length, TR = b.tries || [];
          if (n < 1 || n > 8 || !TR.length) throw new Error(`${where}: lids needs 1–8 boxes and tries`);
          const BW = Math.min(185, 1250 / n - 24), GAP = Math.min(40, (1300 - n * BW) / Math.max(1, n - 1)), W2 = n * BW + (n - 1) * GAP, BY = 300, BH = BW * .62, bx = i => i * (BW + GAP);
          const FILL = ['#f3c96b', '#e8907e', '#8fae8b', '#d9774b', '#c9a77c'];
          const lid = (w, c2) => `<rect x="${R2(-w / 2)}" y="-14" width="${R2(w)}" height="22" rx="10" fill="${c2}" stroke="#3a2e28" stroke-width="5"/><rect x="-16" y="-24" width="32" height="12" rx="5" fill="${c2}" stroke="#3a2e28" stroke-width="4"/>`;
          box(`<div class="st-lid">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-20 0 ${W2 + 40} 470" width="${W2 + 40}" height="470"><g filter="${P}">
            ${BX.map((x, i) => `<g id="${id}b${i}"><rect x="${bx(i)}" y="${BY}" width="${BW}" height="${R2(BH)}" rx="14" fill="#eef3f2" stroke="#3a2e28" stroke-width="5"/>${x.fill !== false ? `<path d="M${bx(i) + 10} ${R2(BY + BH * .45)} Q${bx(i) + BW / 2} ${R2(BY + BH * .35)} ${bx(i) + BW - 10} ${R2(BY + BH * .45)} V${R2(BY + BH - 10)} H${bx(i) + 10}Z" fill="${x.color ?? FILL[i % FILL.length]}" opacity=".75"/>` : ''}
              ${x.sticker ? `<rect x="${bx(i) + BW * .14}" y="${R2(BY + BH * .52)}" width="${R2(BW * .72)}" height="30" rx="4" fill="#fffaf0" stroke="#3a2e28" stroke-width="3" transform="rotate(-4 ${bx(i) + BW / 2} ${R2(BY + BH * .6)})"/><text x="${bx(i) + BW / 2}" y="${R2(BY + BH * .52 + 22)}" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="${Math.min(28, BW / 5)}" fill="#3a2e28" transform="rotate(-4 ${bx(i) + BW / 2} ${R2(BY + BH * .6)})">${esc(x.sticker)}</text>` : ''}</g>`).join('')}
            ${TR.map((tr, j) => { const i = tr.box ?? Math.min(j, n - 1), w = tr.fit === true ? BW + 8 : tr.fit === 'small' ? BW * .66 : BW * 1.45, c2 = tr.color ?? ['#5b7398', '#c8553d', '#8fae8b', '#f3c96b', '#9a86c0'][j % 5];
              return `<g id="${id}l${j}"><g id="${id}m${j}">${lid(w, c2)}</g></g>`; }).join('')}
            ${TR.map((tr, j) => { const i = tr.box ?? Math.min(j, n - 1), cx = bx(i) + BW / 2; return tr.fit === true ? `<path id="${id}k${j}" d="M${cx - 26} 200 L${cx - 6} 222 L${cx + 30} 176" stroke="#4f7a4b" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`
              : `<path id="${id}k${j}" d="M${cx - 24} 176 L${cx + 24} 224 M${cx + 24} 176 L${cx - 24} 224" stroke="#c8553d" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>`; }).join('')}</g></svg>
            ${TR.some(r => r.text) ? `<div class="st-tall">${TR.map((r, j) => r.text ? `<span id="${id}x${j}">${esc(r.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          usesCaveat = true; popIn(); code += `tl.set('#${id} [id^="${id}l"]:not(#${id}lb)',{opacity:0},0);tl.set('#${id} .st-tall span',{opacity:0},0);` + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id} [id^="${id}b"]',{opacity:0,y:30},{opacity:1,y:0,duration:.3,stagger:.06,ease:'back.out(2)',immediateRender:false},${R2(t + .1)});`; sfx.push({ t: t + .1, k: 'tap' }, { t: t + .1 + n * .03, k: 'tap' });
          let pv = t + .5 + n * .06, last = t;
          TR.forEach((tr, j) => { const ti = Math.max(pv, tAt(tr, pv + .2)); pv = ti + 1.1; last = ti; const fit = tr.fit === true, dir = j % 2 ? 1 : -1;
            const i = tr.box ?? Math.min(j, n - 1); code += `tl.set('#${id}m${j}',{svgOrigin:'0 0'},0);tl.set('#${id}l${j}',{x:${R2(bx(i) + BW / 2)}},0);tl.fromTo('#${id}l${j}',{opacity:0,y:${BY - 222}},{opacity:1,y:${BY - 2},duration:.35,ease:'power2.in',immediateRender:false},${R2(ti)});`;
            if (fit) { code += `tl.fromTo('#${id}m${j}',{scaleY:1},{scaleY:.8,duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .35)});tl.to('#${id}k${j}',{opacity:1,duration:.2,immediateRender:false},${R2(ti + .45)});`; sfx.push({ t: ti + .35, k: 'tap' }, { t: ti + .45, k: 'ding' }); }
            else { code += `tl.to('#${id}m${j}',{rotation:${dir * 9},duration:.12,immediateRender:false},${R2(ti + .35)});tl.to('#${id}m${j}',{rotation:${-dir * 7},duration:.12,yoyo:true,repeat:2,immediateRender:false},${R2(ti + .47)});`
                + `tl.to('#${id}l${j}',{x:${R2(bx(i) + BW / 2 + dir * 90)},y:${BY + 148},rotation:${dir * 40},opacity:0,duration:.45,ease:'power2.in',immediateRender:false},${R2(ti + .9)});tl.to('#${id}k${j}',{opacity:1,duration:.2,immediateRender:false},${R2(ti + .5)});tl.to('#${id}k${j}',{opacity:0,duration:.25,immediateRender:false},${R2(ti + 1.3)});`;
              sfx.push({ t: ti + .35, k: 'tap' }, { t: ti + .5, k: 'buzz' }, { t: ti + 1.1, k: 'thud' }); }
            if (tr.text) { code += `tl.fromTo('#${id}x${j}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .3)});`; const nx = TR.findIndex((q, m) => m > j && q.text); if (nx >= 0) code += `tl.to('#${id}x${j}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .9, tAt(TR[nx], ti + 1.1) + .1))});`; } });
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1.2)});`;
          out(); break; }
        // thread: "reprendre le fil" — a needle sews one stitch per day along a strip of linen; a gap day leaves the thread hanging loose ("jour sans"); the next day the needle picks it up again (knot + "on reprend le fil")
        case 'thread': { const D = b.days || []; if (D.length < 2 || D.length > 8) throw new Error(`${where}: thread needs 2–8 days`);
          const n = D.length, SW = Math.min(230, 1240 / n), W2 = n * SW + 120, Y = 150, X0 = 60, xs = i => X0 + i * SW;
          const stitch = (i, d) => d.v === 'gap' ? `<path id="${id}s${i}" d="M${xs(i) + 14} ${Y} C${xs(i) + 40} ${Y + 120} ${xs(i) + SW - 40} ${Y + 120} ${xs(i) + SW - 14} ${Y}" stroke="${b.color ?? '#c8553d'}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`
            : `<path id="${id}s${i}" d="M${xs(i) + 14} ${Y} H${xs(i) + SW - 14}" stroke="${b.color ?? '#c8553d'}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`;
          box(`<div class="st-thr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 ${W2} 330" width="${W2}" height="330"><g filter="${P}">
            <rect x="20" y="70" width="${W2 - 40}" height="160" rx="18" fill="#efe3c8" stroke="#3a2e28" stroke-width="5"/>${Array.from({ length: Math.floor((W2 - 60) / 26) }, (_, q) => `<path d="M${40 + q * 26} 78 V222" stroke="#e2d3b2" stroke-width="3"/>`).join('')}
            <path d="M32 ${Y} H${W2 - 32}" stroke="#cdb994" stroke-width="3" stroke-dasharray="6 10"/>
            ${D.map((d, i) => stitch(i, d)).join('')}
            ${D.map((d, i) => i && d.v !== 'gap' && D[i - 1].v === 'gap' ? `<circle id="${id}n${i}" cx="${xs(i) + 14}" cy="${Y}" r="13" fill="${b.color ?? '#c8553d'}" stroke="#3a2e28" stroke-width="4" opacity="0"/>` : '').join('')}
            ${D.map((d, i) => `<text x="${xs(i) + SW / 2}" y="300" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="${d.v === 'gap' ? '#8a847c' : '#3a2e28'}">${esc(d.day ?? ['L', 'M', 'M', 'J', 'V', 'S', 'D'][i % 7])}</text>`).join('')}
            <g id="${id}nd"><path d="M0 0 L-150 -16 Q-160 -12 -150 -8 Z" fill="#b9bec4" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><ellipse cx="-138" cy="-12" rx="7" ry="2.5" fill="#efe3c8"/></g></g></svg>
            ${D.some(d => d.text) ? `<div class="st-tall">${D.map((d, i) => d.text ? `<span id="${id}x${i}" ${d.v === 'gap' ? 'style="color:#8a847c"' : ''}>${esc(d.text)}</span>` : '').join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true; popIn(); code += `tl.set('#${id} .st-tall span',{opacity:0},0);tl.set('#${id}nd',{x:${X0},y:${Y - 30},rotation:-14,svgOrigin:'0 0'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3, last = t;
          D.forEach((d, i) => { const ti = Math.max(pv, tAt(d, t + .4 + i * .9)); pv = ti + .55; last = ti; const ex = xs(i) + SW - 10;
            if (d.v === 'gap') { code += `tl.to('#${id}s${i}',{strokeDashoffset:0,duration:.6,ease:'power1.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}nd',{x:${ex},y:${Y + 60},rotation:30,duration:.6,ease:'power1.inOut',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'swish' }); }
            else { const back = i && D[i - 1].v === 'gap';
              code += `tl.to('#${id}nd',{x:${xs(i) + 14},y:${Y - 30},rotation:-14,duration:.2,immediateRender:false},${R2(ti)});tl.to('#${id}s${i}',{strokeDashoffset:0,duration:.35,ease:'power1.out',immediateRender:false},${R2(ti + .2)});tl.to('#${id}nd',{x:${ex},y:${Y - 30},duration:.35,ease:'power1.out',immediateRender:false},${R2(ti + .2)});`
                + `tl.to('#${id}nd',{y:${Y + 10},duration:.1,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .55)});`;
              if (back) { code += `tl.fromTo('#${id}n${i}',{opacity:0,scale:.2,svgOrigin:'${xs(i) + 14} ${Y}'},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .1)});`; sfx.push({ t: ti + .1, k: 'ding' }); }
              sfx.push({ t: ti + .2, k: 'scribble' }); }
            if (d.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .15)});`; const nx = D.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .6, tAt(D[nx], t + .4 + nx * .9) + .05))});`; } });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + .9)});`;
          out(); break; }
        // fallback: the ideal plan vs. the short version decided in advance; tiredAt = the energy bar drains, the long card greys and steps back, the short one comes forward; doneAt = "ça compte !" stamp
        case 'fallback': { const L = b.long, S = b.short; if (!L || !S || !L.text || !S.text) throw new Error(`${where}: fallback needs long {text, icon?, sub?} and short {text, icon?, sub?}`);
          const card = (c, cls, tag, tc) => `<div class="st-fbc ${cls}" id="${id}${cls}"><i style="background:${tc}">${esc(tag)}</i>${c.icon ? iconSVG(ILLUS, c.icon, 150) : ''}<b>${esc(c.text)}</b>${c.sub ? `<em>${esc(c.sub)}</em>` : ''}</div>`;
          box(`<div class="st-fb">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-fbe"><span>${esc(b.energy ?? 'énergie')}</span><div class="st-fbg"><div id="${id}e"></div></div></div>
            <div class="st-fbw">${card(L, 'lg', b.longTag ?? 'version longue', '#5b7398')}${card(S, 'sh', b.shortTag ?? 'version courte', '#4f7a4b')}<div class="st-fbs" id="${id}s">${esc(b.stamp ?? 'ça compte !')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (L.sub || S.sub) usesCaveat = true; popIn(); code += `tl.set('#${id}e',{scaleX:1,transformOrigin:'0% 50%'},0);tl.set('#${id}s',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}sh',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const tl1 = t + .2, ts = Math.max(tl1 + .6, tAt(S, tl1 + 1.2)), tt = Math.max(ts + .6, b.tiredAt ? +R2(wordT(k, b.tiredAt, where)) : ts + 1.4), td = Math.max(tt + .9, b.doneAt ? +R2(wordT(k, b.doneAt, where)) : tt + 1.4);
          code += `tl.fromTo('#${id}lg',{opacity:0,x:-60},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tl1)});tl.fromTo('#${id}sh',{opacity:0,x:60},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ts)});`;
          if (L.icon) code += drawCode(`#${id}lg`, tl1 + .1, iconSVG(ILLUS, L.icon, 150)); if (S.icon) code += drawCode(`#${id}sh`, ts + .1, iconSVG(ILLUS, S.icon, 150));
          code += `tl.to('#${id}e',{scaleX:.18,backgroundColor:'#c8553d',duration:1.1,ease:'power1.in',immediateRender:false},${R2(tt)});tl.to('#${id}lg',{opacity:.35,scale:.88,rotation:-3,duration:.5,immediateRender:false},${R2(tt + .8)});tl.to('#${id}sh',{scale:1.1,boxShadow:'0 0 0 10px #8fae8b',duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tt + .9)});`
            + `tl.fromTo('#${id}s',{opacity:0,scale:2.2,rotation:-10},{opacity:1,scale:1,rotation:-10,duration:.3,ease:'power3.in',immediateRender:false},${R2(td)});`;
          sfx.push({ t: tl1, k: 'pop' }, { t: ts, k: 'pop' }, { t: tt, k: 'rise' }, { t: tt + .9, k: 'swish' }, { t: td, k: 'stamp' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : td + .8)});`;
          out(); break; }
        // unplug: "décrocher" — a laptop keeps pinging (pings: notification chips that pop round it); pullAt = the plug comes out of the wall socket with a spark, the screen goes dark, the pings drop away;
        // after = something cosy drawn in its place (icon + text, warm glow); relapseAt = the screen flickers back on for a second ("juste vérifier un truc"), then off again
        case 'unplug': { const PG = (b.pings || []).map(p => typeof p === 'string' ? { text: p } : p); if (PG.length > 5) throw new Error(`${where}: unplug takes up to 5 pings`);
          const PP = [[150, 120], [930, 100], [110, 330], [960, 320], [530, 40]];
          box(`<div class="st-unp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-unw"><svg viewBox="0 0 1300 560" width="1300" height="560" style="position:absolute;left:0;top:0"><g filter="${P}">
            <circle id="${id}g" cx="1030" cy="330" r="200" fill="#f6d68a" opacity="0"/>
            <rect x="1180" y="250" width="90" height="130" rx="16" fill="#fffaf0" stroke="#3a2e28" stroke-width="6"/><rect x="1204" y="290" width="10" height="26" rx="3" fill="#3a2e28"/><rect x="1236" y="290" width="10" height="26" rx="3" fill="#3a2e28"/>
            <path id="${id}w" d="M760 470 C900 520 1000 420 1110 340" stroke="#3a2e28" stroke-width="9" fill="none" stroke-linecap="round"/>
            <g id="${id}pl"><path d="M1110 340 h40" stroke="#3a2e28" stroke-width="9"/><rect x="1120" y="315" width="64" height="52" rx="10" fill="#d9d4cb" stroke="#3a2e28" stroke-width="6"/><path d="M1184 330 h22 M1184 352 h22" stroke="#8a8f94" stroke-width="8" stroke-linecap="round"/></g>
            <g id="${id}sp" opacity="0">${Array.from({ length: 7 }, (_, i) => { const a = (-70 + i * 22) * Math.PI / 180; return `<path d="M${R2(1196 + Math.cos(a) * 24)} ${R2(341 + Math.sin(a) * 24)} L${R2(1196 + Math.cos(a) * 60)} ${R2(341 + Math.sin(a) * 60)}" stroke="#f3a53a" stroke-width="7" stroke-linecap="round"/>`; }).join('')}</g>
            <path d="M300 470 H860 L900 510 H260Z" fill="#c9ccd1" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/>
            <rect x="330" y="140" width="500" height="330" rx="18" fill="#3a2e28"/><rect id="${id}sc" x="350" y="160" width="460" height="290" rx="8" fill="#e8f1f6"/>
            <g id="${id}ui">${[0, 1, 2, 3, 4].map(i => `<rect x="380" y="${190 + i * 50}" width="${[300, 380, 250, 340, 200][i]}" height="22" rx="8" fill="${i === 0 ? '#5b7398' : '#b9c6d2'}"/><circle cx="790" cy="${201 + i * 50}" r="9" fill="${i < 2 ? '#c8553d' : '#d6dde3'}"/>`).join('')}</g></g></svg>
            ${PG.map((p, i) => `<div class="st-unc" id="${id}p${i}" style="left:${PP[i][0]}px;top:${PP[i][1]}px"><span>${iconSVG(ILLUS, p.icon ?? 'x:bell', 56)}</span><b>${esc(p.text)}</b></div>`).join('')}
            ${b.after ? `<div class="st-una" id="${id}a">${b.after.icon ? iconSVG(ILLUS, b.after.icon, 170) : ''}<b>${esc(b.after.text ?? '')}</b></div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}pl',{svgOrigin:'1150 341'},0);tl.set('#${id}sp',{svgOrigin:'1196 341'},0);tl.set('#${id} .st-unc',{opacity:0,xPercent:-50,yPercent:-50},0);` + (b.after ? `tl.set('#${id}a',{opacity:0,xPercent:-50,yPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TP = PG.map((p, i) => { const ti = Math.max(pv, tAt(p, t + .4 + i * .6)); pv = ti + .3; return ti; });
          const tp = Math.max(pv + .5, b.pullAt ? +R2(wordT(k, b.pullAt, where)) : pv + 1.2);
          TP.forEach((ti, i) => { code += `tl.fromTo('#${id}p${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti)});`;
            const jd = tp - ti - .3; if (jd > .3) code += `tl.fromTo('#${id}p${i}',{rotation:-4},{rotation:4,duration:.15,yoyo:true,repeat:${Math.max(1, Math.floor(jd / .15)) | 1},ease:'sine.inOut',immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: i % 2 ? 'pop' : 'tick' }); });
          code += `tl.to('#${id}pl',{x:70,y:-6,rotation:6,duration:.25,ease:'power3.out',immediateRender:false},${R2(tp)});tl.fromTo('#${id}sp',{opacity:0,scale:.5},{opacity:1,scale:1.15,duration:.12,immediateRender:false},${R2(tp + .05)});tl.to('#${id}sp',{opacity:0,duration:.2,immediateRender:false},${R2(tp + .25)});`
            + `tl.to('#${id}sc',{fill:'#2b2f3a',duration:.35,immediateRender:false},${R2(tp + .2)});tl.to('#${id}ui',{opacity:0,duration:.3,immediateRender:false},${R2(tp + .2)});`
            + `tl.to('#${id} .st-unc',{y:140,opacity:0,rotation:12,duration:.5,stagger:.05,ease:'power2.in',immediateRender:false},${R2(tp + .25)});`;
          sfx.push({ t: tp, k: 'thud' }, { t: tp + .05, k: 'buzz' });
          let ta = tp + 1;
          if (b.relapseAt) { const tr = Math.max(tp + .9, +R2(wordT(k, b.relapseAt, where)));
            code += `tl.to('#${id}sc',{fill:'#e8f1f6',duration:.15,immediateRender:false},${R2(tr)});tl.to('#${id}ui',{opacity:1,duration:.15,immediateRender:false},${R2(tr)});tl.to('#${id}sc',{fill:'#2b2f3a',duration:.3,immediateRender:false},${R2(tr + 1.2)});tl.to('#${id}ui',{opacity:0,duration:.3,immediateRender:false},${R2(tr + 1.2)});`;
            sfx.push({ t: tr, k: 'tick' }, { t: tr + 1.2, k: 'tap' }); ta = tr + 1.6; }
          if (b.after) { ta = Math.max(ta, tAt(b.after, ta)); code += `tl.to('#${id}g',{opacity:.55,duration:.6,immediateRender:false},${R2(ta)});tl.fromTo('#${id}a',{opacity:0,y:20},{opacity:1,y:0,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(ta)});`;
            if (b.after.icon) code += drawCode(`#${id}a`, ta + .1, iconSVG(ILLUS, b.after.icon, 170)); sfx.push({ t: ta, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : ta + .9)});`;
          out(); break; }
        // buffer: "une marge de manœuvre" — a time bar from the start to a flag (deadline); the plan's blocks fill it, the rest is a hatched margin; delayAt = a red "retard" block drops in after block `after`,
        // the following blocks slide right into the margin and still end before the flag ✓; tight: true = a second bar without margin above, where the same delay overflows past the flag ✗
        case 'buffer': { const BL = (b.blocks || []).map(x => typeof x === 'string' ? { text: x } : x), DL = b.delay; if (BL.length < 1 || BL.length > 5 || !DL || !DL.text) throw new Error(`${where}: buffer needs 1–5 blocks and delay {text, size?, c?, w?}`);
          const BW0 = 1240, sz = BL.map(x => x.size ?? 1), mg = b.marginSize ?? 1.4, dz = DL.size ?? 1, U = BW0 / (sz.reduce((a, x) => a + x, 0) + mg), after = Math.min(BL.length - 1, DL.after ?? 0);
          const COL = ['#5b7398', '#d9774b', '#8fae8b', '#9a86c0', '#e2a53f'];
          const row = (pre, y, withM) => { let x = 30; const u = withM ? U : BW0 / sz.reduce((a, s) => a + s, 0); let s = '';
            BL.forEach((bl, i) => { const w = sz[i] * u; s += `<div class="st-bfb" id="${id}${pre}${i}" style="left:${R2(x)}px;top:${y}px;width:${R2(w - 6)}px;background:${bl.color ?? COL[i % 5]}"><b>${esc(bl.text)}</b></div>`; x += w; });
            if (withM) s += `<div class="st-bfm" id="${id}${pre}m" style="left:${R2(x)}px;top:${y}px;width:${R2(BW0 + 30 - x)}px"><b>${esc(b.margin ?? 'marge')}</b></div>`;
            return s; };
          const flagX = BW0 + 30, dW = dz * U;
          box(`<div class="st-bf">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bfw" style="height:${b.tight ? 420 : 260}px">
            <svg viewBox="0 0 1340 ${b.tight ? 420 : 260}" width="1340" height="${b.tight ? 420 : 260}" style="position:absolute;left:0;top:0"><g filter="${P}">
            <path d="M${flagX} 20 V${b.tight ? 400 : 240}" stroke="#3a2e28" stroke-width="6" stroke-dasharray="14 10"/><path d="M${flagX} 20 h70 l-16 22 l16 22 h-70Z" fill="#c8553d" stroke="#3a2e28" stroke-width="4"/>
            ${b.tight ? `<path id="${id}tx" d="M${flagX + 40} 120 l44 44 m0 -44 l-44 44" stroke="#c8553d" stroke-width="11" stroke-linecap="round" opacity="0"/>` : ''}
            <path id="${id}ok" d="M${flagX + 34} ${b.tight ? 300 : 140} l18 20 l34 -42" stroke="#4f7a4b" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></g></svg>
            <div class="st-bff" style="left:${flagX - 6}px">${esc(b.deadline ?? 'l\'heure')}</div>
            ${b.tight ? `<div class="st-bfr" style="top:96px">${esc(b.tightText ?? 'sans marge')}</div>${row('t', 120, false)}<div class="st-bfd" id="${id}dt" style="top:120px;width:${R2(dW - 6)}px"><b>${esc(DL.text)}</b></div>` : ''}
            <div class="st-bfr" style="top:${b.tight ? 256 : 96}px">${esc(b.marginText ?? 'avec une marge')}</div>${row('a', b.tight ? 280 : 120, true)}<div class="st-bfd" id="${id}da" style="top:${b.tight ? 280 : 120}px;width:${R2(dW - 6)}px"><b>${esc(DL.text)}</b></div>
            </div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          usesCaveat = true; popIn(); code += `tl.set('#${id} .st-bfb,#${id} .st-bfm,#${id} .st-bfd',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TB = BL.map((bl, i) => { const ti = Math.max(pv, tAt(bl, t + .3 + i * .5)); pv = ti + .3; return ti; });
          TB.forEach((ti, i) => { code += `tl.fromTo('#${id} #${id}a${i}${b.tight ? `,#${id} #${id}t${i}` : ''}',{opacity:0,scaleX:.2,transformOrigin:'0% 50%'},{opacity:1,scaleX:1,duration:.3,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'tap' }); });
          const tm = Math.max(pv + .2, b.marginAt ? +R2(wordT(k, b.marginAt, where)) : pv + .4); code += `tl.fromTo('#${id}am',{opacity:0},{opacity:1,duration:.4,immediateRender:false},${R2(tm)});`; sfx.push({ t: tm, k: 'pop' });
          const td = Math.max(tm + .6, tAt(DL, tm + 1.2));
          const placeD = (pre, withM) => { const u = withM ? U : BW0 / sz.reduce((a, s) => a + s, 0); let x = 30; for (let i = 0; i <= after; i++) x += sz[i] * u;
            code += `tl.set('#${id}d${pre}',{left:${R2(x)}},0);tl.fromTo('#${id}d${pre}',{opacity:0,y:-160},{opacity:1,y:0,duration:.35,ease:'power2.in',immediateRender:false},${R2(td)});`;
            for (let i = after + 1; i < BL.length; i++) code += `tl.to('#${id}${pre}${i}',{x:${R2(dW)},duration:.4,ease:'power2.out',immediateRender:false},${R2(td + .3)});`;
            if (withM) code += `tl.to('#${id}am',{x:${R2(dW)},width:'-=${R2(dW)}',duration:.4,ease:'power2.out',immediateRender:false},${R2(td + .3)});`; };
          if (b.tight) placeD('t', false); placeD('a', true);
          sfx.push({ t: td + .35, k: 'thud' });
          if (b.tight) { code += `tl.to('#${id}tx',{opacity:1,duration:.2,immediateRender:false},${R2(td + .8)});`; sfx.push({ t: td + .8, k: 'buzz' }); }
          code += `tl.to('#${id}ok',{opacity:1,duration:.2,immediateRender:false},${R2(td + (b.tight ? 1.4 : .9))});`; sfx.push({ t: td + (b.tight ? 1.4 : .9), k: 'ding' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : td + 1.8)});`;
          out(); break; }
        // ---------- pensées kit (2026-12-03, ep35 — discipline your thinking) ----------
        // film: "se faire des films" — the fact card on the left (what was really said / read); a projector lights up and throws 1–4 imagined
        // scenes on a screen, each bigger than the last; cutAt = the projector goes off, the screen goes dark, the fact card is stamped
        case 'film': { const SC = (b.scenes || []).map(x => typeof x === 'string' ? { text: x } : x), FT = typeof b.fact === 'string' ? b.fact : b.fact?.text;
          if (!FT || SC.length < 1 || SC.length > 4) throw new Error(`${where}: film needs fact and 1–4 scenes`);
          box(`<div class="st-qf">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-qfw">
            <svg viewBox="0 0 1500 560" width="1500" height="560" style="position:absolute;left:0;top:0"><g filter="${P}">
              <path id="${id}bm" d="M640 300 L880 84 L880 516Z" fill="#fff3c4" opacity="0"/>
              <rect id="${id}sc" x="880" y="70" width="590" height="460" rx="10" fill="#3a3540" stroke="#3a2e28" stroke-width="7"/>
              <path d="M960 530 l-30 30 M1390 530 l30 30" stroke="#3a2e28" stroke-width="6"/>
              <g><rect x="500" y="250" width="150" height="110" rx="14" fill="#5b7398" stroke="#3a2e28" stroke-width="6"/><rect x="640" y="278" width="34" height="50" rx="6" fill="#3a2e28"/><circle cx="676" cy="303" r="14" fill="#fff3c4" stroke="#3a2e28" stroke-width="4"/>
                <path d="M540 360 l-24 70 M610 360 l24 70" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/>
                ${[[530, 206], [622, 196]].map(([x, y], i) => `<g id="${id}r${i}"><circle cx="${x}" cy="${y}" r="${i ? 44 : 40}" fill="#efe3c8" stroke="#3a2e28" stroke-width="6"/><circle cx="${x}" cy="${y}" r="9" fill="#3a2e28"/>${[0, 120, 240].map(a => `<circle cx="${R2(x + Math.cos(a * Math.PI / 180) * 22)}" cy="${R2(y + Math.sin(a * Math.PI / 180) * 22)}" r="9" fill="#3a2e28"/>`).join('')}</g>`).join('')}</g></g></svg>
            <div class="st-qff" id="${id}f"><i>${esc(b.factTag ?? 'ce que j\'ai lu')}</i><b>${esc(FT)}</b></div>
            <div class="st-qft" id="${id}t">${esc(b.filmTag ?? 'ce que j\'ai imaginé')}</div>
            ${SC.map((s, i) => `<div class="st-qfs" id="${id}s${i}">${s.icon ? iconSVG(ILLUS, s.icon, 150) : ''}<b>${esc(s.text)}</b></div>`).join('')}
            ${b.cutText ? `<div class="st-qfx" id="${id}x">${esc(b.cutText)}</div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-qfs',{xPercent:-50,yPercent:-50,opacity:0},0);tl.set('#${id}t',{opacity:0},0);tl.set('#${id}r0',{svgOrigin:'530 206'},0);tl.set('#${id}r1',{svgOrigin:'622 196'},0);`
            + (b.cutText ? `tl.set('#${id}x',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .6; const TS = SC.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .8 + i * 1.6)); pv = ti + .9; return ti; });
          const tc = b.cutAt ? Math.max(pv, +R2(wordT(k, b.cutAt, where))) : null, tEnd = tc ?? (end ? +end : OUT);
          code += `tl.to('#${id}bm',{opacity:.55,duration:.3,immediateRender:false},${R2(TS[0] - .3)});tl.to('#${id}sc',{fill:'#f7efd9',duration:.3,immediateRender:false},${R2(TS[0] - .3)});tl.to('#${id}t',{opacity:1,duration:.3,immediateRender:false},${R2(TS[0] - .2)});`
            + `tl.fromTo('#${id}bm',{opacity:.55},{opacity:.4,duration:.12,yoyo:true,repeat:${Math.max(1, Math.floor((tEnd - TS[0]) / .12) | 1)},ease:'none',immediateRender:false},${R2(TS[0])});`
            + `tl.to('#${id}r0,#${id}r1',{rotation:${Math.round((tEnd - TS[0] + .3) * 300)},duration:${R2(tEnd - TS[0] + .3)},ease:'none',immediateRender:false},${R2(TS[0] - .3)});`;
          sfx.push({ t: TS[0] - .3, k: 'tap' });
          TS.forEach((ti, i) => { const sc = 1 + i * .1;
            if (i) code += `tl.to('#${id}s${i - 1}',{opacity:0,scale:.8,duration:.25,immediateRender:false},${R2(ti - .2)});`;
            code += `tl.fromTo('#${id}s${i}',{opacity:0,scale:${R2(sc * .5)}},{opacity:1,scale:${R2(sc)},duration:.45,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (SC[i].icon) code += drawCode(`#${id}s${i}`, ti + .1, iconSVG(ILLUS, SC[i].icon, 150));
            sfx.push({ t: ti, k: 'flip' }); });
          if (tc) { code += `tl.to('#${id}bm',{opacity:0,duration:.2,overwrite:'auto',immediateRender:false},${R2(tc)});tl.to('#${id}sc',{fill:'#3a3540',duration:.3,immediateRender:false},${R2(tc)});tl.to('#${id} .st-qfs,#${id}t',{opacity:0,duration:.25,immediateRender:false},${R2(tc)});`
              + `tl.to('#${id}f',{scale:1.1,borderColor:'#4f7a4b',duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tc + .2)});`;
            if (b.cutText) code += `tl.fromTo('#${id}x',{opacity:0,scale:2,rotation:-8},{opacity:1,scale:1,rotation:-8,duration:.3,ease:'power3.in',immediateRender:false},${R2(tc + .45)});`;
            sfx.push({ t: tc, k: 'thud' }, { t: tc + .45, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tc ?? pv) + .8)});`;
          out(); break; }
        // inspect: "enquêter sur un détail" — a message bubble; a magnifying glass hunts over it, the tiny detail pulses red, clue notes pop round it;
        // answerAt = the glass leaves, clues fade, a stamp says what the message simply meant
        case 'inspect': { const MS = String(b.msg ?? ''), DT = String(b.detail ?? ''), CL = (b.clues || []).map(x => typeof x === 'string' ? { text: x } : x);
          if (!MS || CL.length > 4) throw new Error(`${where}: inspect needs msg (and up to 4 clues)`);
          const di = DT ? MS.lastIndexOf(DT) : -1; if (DT && di < 0) throw new Error(`${where}: detail "${DT}" not in msg`);
          const FS = MS.length > 24 ? 64 : MS.length > 16 ? 80 : 110, CW = FS * .56, BWd = MS.length * CW + 90, BL = 700 - BWd / 2, dx = di >= 0 ? BL + 45 + (di + DT.length / 2) * CW : 700;
          const SLOT = [[240, 430], [1160, 430], [230, 120], [1170, 120]];
          box(`<div class="st-qi">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-qiw">
            ${b.from ? `<div class="st-qin">${esc(b.from)}</div>` : ''}
            <div class="st-qib" style="font-size:${FS}px">${di >= 0 ? `${esc(MS.slice(0, di))}<span id="${id}d">${esc(DT)}</span>${esc(MS.slice(di + DT.length))}` : esc(MS)}</div>
            ${CL.map((c, i) => `<div class="st-qic" id="${id}c${i}" style="left:${SLOT[i][0]}px;top:${SLOT[i][1]}px">${esc(c.text)}</div>`).join('')}
            <svg id="${id}m" class="st-qim" viewBox="-110 -110 260 260" width="260" height="260"><g filter="${P}"><circle r="84" fill="#dff0f6" fill-opacity=".12" stroke="#3a2e28" stroke-width="12"/><circle r="84" fill="none" stroke="#c9a24a" stroke-width="5"/><path d="M60 60 L128 128" stroke="#6e4630" stroke-width="24" stroke-linecap="round"/><path d="M-50 -30 q14 -26 40 -32" stroke="#fffaf0" stroke-width="8" fill="none" stroke-linecap="round"/></g></svg>
            ${b.answer ? `<div class="st-qix" id="${id}x">${esc(b.answer)}</div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-qic',{xPercent:-50,opacity:0},0);tl.set('#${id}m',{x:1150,y:300,opacity:0},0);` + (b.answer ? `tl.set('#${id}x',{xPercent:-50,opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const MX = x => R2(x - 130), MY = 140;   // glass centre over the bubble line
          code += `tl.to('#${id}m',{opacity:1,duration:.3,immediateRender:false},${R2(t + .3)});tl.to('#${id}m',{keyframes:[{x:${MX(BL + 60)},y:${MY - 10},duration:.7},{x:${MX(700)},y:${MY + 10},duration:.6},{x:${MX(dx)},y:${MY},duration:.5}],ease:'sine.inOut',immediateRender:false},${R2(t + .3)});`;
          const td = t + 2.2; sfx.push({ t: t + .3, k: 'swish' });
          if (di >= 0) { code += `tl.fromTo('#${id}d',{scale:1,color:'#3a2e28'},{scale:1.9,color:'#c8553d',duration:.3,ease:'back.out(3)',immediateRender:false},${R2(td)});tl.to('#${id}d',{scale:1.5,duration:.35,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(td + .3)});`; sfx.push({ t: td, k: 'ding' }); }
          let pv = td + .4, last = td; CL.forEach((c, i) => { const ti = Math.max(pv, tAt(c, td + .5 + i * 1.2)); pv = ti + .6; last = ti;
            code += `tl.fromTo('#${id}c${i}',{opacity:0,scale:.4,rotation:${i % 2 ? 5 : -5}},{opacity:1,scale:1,rotation:${i % 2 ? 3 : -3},duration:.4,ease:'back.out(2.5)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (b.answer) { const ta = Math.max(last + .8, b.answerAt ? +R2(wordT(k, b.answerAt, where)) : last + 1.4);
            code += `tl.to('#${id}m',{x:1300,y:420,opacity:0,duration:.45,ease:'power2.in',immediateRender:false},${R2(ta)});tl.to('#${id} .st-qic',{opacity:.25,duration:.4,immediateRender:false},${R2(ta)});`
              + (di >= 0 ? `tl.to('#${id}d',{scale:1,color:'#3a2e28',duration:.3,overwrite:'auto',immediateRender:false},${R2(ta)});` : '')
              + `tl.fromTo('#${id}x',{opacity:0,scale:2,rotation:-6},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(ta + .3)});`;
            sfx.push({ t: ta, k: 'swish' }, { t: ta + .3, k: 'stamp' }); last = ta; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1)});`;
          usesCaveat = true; out(); break; }
        // tabs: "perdre le fil" — a browser window; each tab opens (the page shows it big), the trail drifts; note = a sticky note slapped on the
        // screen (the real intention); backAt = the extra tabs close one by one, back to the first one ✓
        case 'tabs': { const TB = (b.tabs || []).map(x => typeof x === 'string' ? { text: x } : x), n = TB.length; if (n < 2 || n > 6) throw new Error(`${where}: tabs needs 2–6 tabs`);
          const TW = Math.min(250, 1180 / n);
          box(`<div class="st-qt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-qtw">
            <div class="st-qtb">${TB.map((x, i) => `<div class="st-qtt" id="${id}t${i}" style="left:${R2(24 + i * (TW + 6))}px;width:${R2(TW)}px"><span>${esc(x.short ?? x.text)}</span><em>×</em></div>`).join('')}<div class="st-qtd"><i></i><i></i><i></i></div></div>
            <div class="st-qtp">${TB.map((x, i) => `<div class="st-qtc" id="${id}p${i}">${x.icon ? iconSVG(ILLUS, x.icon, 170) : ''}<b>${esc(x.text)}</b></div>`).join('')}
              ${b.backText ? `<div class="st-qtk" id="${id}k">${esc(b.backText)}</div>` : ''}</div>
            ${b.note ? `<div class="st-qtn" id="${id}n">${esc(typeof b.note === 'string' ? b.note : b.note.text)}</div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-qtt',{opacity:0},0);tl.set('#${id} .st-qtc',{xPercent:-50,yPercent:-50,opacity:0},0);` + (b.note ? `tl.set('#${id}n',{opacity:0},0);` : '') + (b.backText ? `tl.set('#${id}k',{xPercent:-50,opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .2; const TS = TB.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .3 + i * 1.1)); pv = ti + .6; return ti; });
          const act = (i, ti) => `tl.to('#${id} .st-qtt',{backgroundColor:'#e6dcc6',duration:.15,immediateRender:false},${R2(ti)});tl.to('#${id}t${i}',{backgroundColor:'#fffaf0',duration:.15,immediateRender:false},${R2(ti + .01)});`;
          TS.forEach((ti, i) => { code += `tl.fromTo('#${id}t${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti)});` + act(i, ti)
              + (i ? `tl.to('#${id}p${i - 1}',{opacity:0,duration:.2,immediateRender:false},${R2(ti)});` : '') + `tl.fromTo('#${id}p${i}',{opacity:0,scale:.7},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti + .1)});`;
            if (TB[i].icon) code += drawCode(`#${id}p${i}`, ti + .15, iconSVG(ILLUS, TB[i].icon, 170));
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .1, k: 'pop' }); });
          let last = pv;
          if (b.note) { const tn = Math.max(pv, b.note.c !== undefined ? tAt(b.note, pv) : pv); last = tn + .5;
            code += `tl.fromTo('#${id}n',{opacity:0,scale:1.6,rotation:-14},{opacity:1,scale:1,rotation:-5,duration:.35,ease:'power3.in',immediateRender:false},${R2(tn)});`; sfx.push({ t: tn + .3, k: 'paper' }); }
          if (b.backAt) { const tb = Math.max(last + .3, +R2(wordT(k, b.backAt, where)));
            for (let i = n - 1, q = 0; i >= 1; i--, q++) { const tq = tb + q * .3;
              code += `tl.to('#${id}t${i}',{opacity:0,y:-16,duration:.22,immediateRender:false},${R2(tq)});tl.to('#${id}p${i}',{opacity:0,duration:.15,immediateRender:false},${R2(tq)});`
                + (i > 1 ? `tl.to('#${id}p${i - 1}',{opacity:1,duration:.12,immediateRender:false},${R2(tq + .12)});tl.to('#${id}p${i - 1}',{opacity:0,duration:.1,immediateRender:false},${R2(tq + .26)});` : '');
              sfx.push({ t: tq, k: 'tick' }); }
            const tz = tb + (n - 1) * .3; code += act(0, tz) + `tl.to('#${id}p0',{opacity:1,scale:1.06,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tz)});`;
            if (b.backText) code += `tl.fromTo('#${id}k',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tz + .3)});`;
            sfx.push({ t: tz + .2, k: 'ding' }); last = tz + .3; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + .8)});`;
          usesCaveat = true; out(); break; }
        // rewind: "ressasser" — a little video player replays the same line; each replay ⏪ rewinds the bar and a different word is stressed
        // (bigger, red), counter ×n; stopAt = the player greys out and a note with the new question (or next step) pops up
        case 'rewind': { const QW = String(b.quote ?? '').split(/\s+/).filter(Boolean), RP = b.replays || []; if (!QW.length || RP.length > 6) throw new Error(`${where}: rewind needs quote and up to 6 replays`);
          box(`<div class="st-qr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-qrw" id="${id}pl">
            <div class="st-qrs"><div class="st-qrq">${QW.map((w, i) => `<span id="${id}w${i}">${esc(w)}</span>`).join(' ')}</div>${b.who ? `<div class="st-qrn">${esc(b.who)}</div>` : ''}</div>
            <div class="st-qrc"><svg viewBox="0 0 60 50" width="60" height="50"><path d="M30 6 L4 25 L30 44Z M56 6 L30 25 L56 44Z" fill="#fffaf0" id="${id}rw"/></svg><div class="st-qrt"><div id="${id}f"></div></div>
              <div class="st-qrk">${[0, ...RP].map((_, i) => `<b id="${id}n${i}">×${i + 1}</b>`).join('')}</div></div></div>
            ${b.question ? `<div class="st-qrn2" id="${id}q"><i>${esc(b.questionTag ?? 'une nouvelle question ?')}</i><b>${esc(b.question)}</b></div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          const wi = s => { if (s === undefined) return -1; const nw = x => x.toLowerCase().replace(/[^a-zà-ÿœæç0-9']/g, ''); const i = QW.findIndex(w => nw(w) === nw(s)); if (i < 0) throw new Error(`${where}: stress "${s}" not in quote`); return i; };
          popIn(); code += QW.map((_, i) => `tl.set('#${id}w${i}',{transformOrigin:'${QW.length < 2 ? 50 : i === 0 ? 100 : i === QW.length - 1 ? 0 : 50}% 80%'},0);`).join('') + `tl.set('#${id}f',{scaleX:0,transformOrigin:'0% 50%'},0);tl.set('#${id} .st-qrk b',{opacity:0},0);tl.set('#${id}n0',{opacity:1},0);tl.set('#${id}rw',{svgOrigin:'30 25'},0);` + (b.question ? `tl.set('#${id}q',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const play = (ti, s) => { let c = `tl.to('#${id} .st-qrq span',{scale:1,color:'#3a2e28',duration:.15,immediateRender:false},${R2(ti)});tl.to('#${id}f',{scaleX:1,duration:1.3,ease:'none',immediateRender:false},${R2(ti + .1)});`;
            if (s >= 0) c += `tl.to('#${id}w${s}',{scale:1.25,color:'#c8553d',duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .35)});`; return c; };
          code += play(t + .3, wi(b.stress)); let pv = t + 1.8, last = t;
          RP.forEach((r, i) => { const ti = Math.max(pv, tAt(r, pv + .2)); pv = ti + 1.7; last = ti;
            code += `tl.fromTo('#${id}rw',{scale:1},{scale:1.5,duration:.15,yoyo:true,repeat:1,immediateRender:false},${R2(ti)});tl.to('#${id}f',{scaleX:0,duration:.3,ease:'power2.in',immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id} .st-qrq',{opacity:1},{opacity:.3,duration:.06,yoyo:true,repeat:3,immediateRender:false},${R2(ti)});tl.set('#${id}n${i}',{opacity:0},${R2(ti + .3)});tl.fromTo('#${id}n${i + 1}',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .3)});`
              + play(ti + .35, wi(r.stress)); sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .3, k: 'tick' }); });
          if (b.question) { const tq = Math.max(last + 1.4, b.stopAt ? +R2(wordT(k, b.stopAt, where)) : last + 1.8);
            code += `tl.to('#${id}pl',{opacity:.35,scale:.94,duration:.4,immediateRender:false},${R2(tq)});tl.fromTo('#${id}q',{opacity:0,y:40,rotation:4},{opacity:1,y:0,rotation:-2,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tq + .2)});`;
            sfx.push({ t: tq + .2, k: 'paper' }, { t: tq + .5, k: 'ding' }); last = tq; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1)});`;
          usesCaveat = true; out(); break; }
        // triage: sort thoughts — three open trays (default « Je sais » / « Je me demande » / « Je peux »); each card pops at the top and drops into its tray
        case 'triage': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x), CO = b.cols ?? ['Je sais', 'Je me demande', 'Je peux'];
          if (CO.length < 2 || CO.length > 3 || !IT.length || IT.length > 9) throw new Error(`${where}: triage needs 2–3 cols and 1–9 items`);
          const COL = ['#4f7a4b', '#5b7398', '#b8552a'], CX = CO.length === 3 ? [230, 700, 1170] : [400, 1000], cnt = CO.map(() => 0);
          box(`<div class="st-qs">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-qsw">
            ${CO.map((c, i) => `<div class="st-qsc" style="left:${CX[i]}px;border-color:${COL[i]}"><i style="background:${COL[i]}">${esc(c)}</i></div>`).join('')}
            ${IT.map((x, j) => `<div class="st-qsi" id="${id}i${j}" style="border-color:${COL[x.col ?? 0]}">${esc(x.text)}</div>`).join('')}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-qsi',{xPercent:-50,yPercent:-50,x:700,y:40,opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4, last = t; IT.forEach((x, j) => { const c = x.col ?? 0; if (c >= CO.length) throw new Error(`${where}: item ${j} col ${c}`); const sl = cnt[c]++; if (sl > 2) throw new Error(`${where}: max 3 cards per tray`);
            const ti = Math.max(pv, tAt(x, pv + .3)); pv = ti + .9; last = ti;
            code += `tl.fromTo('#${id}i${j}',{opacity:0,scale:.4},{opacity:1,scale:1.1,duration:.3,ease:'back.out(2.5)',immediateRender:false},${R2(ti)});tl.to('#${id}i${j}',{x:${CX[c]},y:${470 - sl * 108},scale:1,rotation:${(j % 3 - 1) * 2},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti + .45)});`;
            sfx.push({ t: ti, k: 'pop' }, { t: ti + .45, k: 'swish' }, { t: ti + .9, k: 'tap' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : last + 1.2)});`;
          out(); break; }
        // ---------- maison kit (2026-12-02, ep32) ----------
        // snooze: bedside clock; each step = SNOOZE pressed, digits flip to the next time, a z floats up; lateAt = red flash + stamp
        case 'snooze': { const ST = b.steps || []; if (!ST.length || ST.length > 5) throw new Error(`${where}: snooze needs 1–5 steps`); usesCaveat = true;
          box(`<div class="st-snz">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-330 -210 660 400" width="660" height="400"><g filter="${P}">
            <g id="${id}bt"><rect x="-120" y="-196" width="240" height="44" rx="16" fill="#d9774b" stroke="#3a2e28" stroke-width="6"/><text y="-165" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="26" fill="#fffaf0" letter-spacing="3">${esc(b.button ?? 'SNOOZE')}</text></g>
            <g id="${id}c"><path d="M-210 150 L-230 180 M210 150 L230 180" stroke="#3a2e28" stroke-width="12" stroke-linecap="round"/>
            <rect x="-300" y="-150" width="600" height="300" rx="70" fill="#5b7398" stroke="#3a2e28" stroke-width="7"/><path d="M-250 -120 C-150 -140 150 -140 250 -120" stroke="#8fb3c9" stroke-width="8" fill="none" stroke-linecap="round"/>
            <rect id="${id}scr" x="-240" y="-100" width="480" height="190" rx="26" fill="#1d2238" stroke="#3a2e28" stroke-width="5"/>
            ${ST.map((s, i) => `<text id="${id}d${i}" y="36" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="130" fill="#f3c96b" letter-spacing="4">${esc(s.time ?? '7:00')}</text>`).join('')}
            <text id="${id}z" x="250" y="-150" font-family="Nunito" font-weight="900" font-size="60" fill="#8fb3c9" stroke="#3a2e28" stroke-width="3" paint-order="stroke" opacity="0">z</text></g></g></svg>
            <div class="st-dayc st-snzc">${ST.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}</div>
            ${b.lateAt ? `<div class="st-snzlw"><div class="st-snzl" id="${id}l">${esc(b.lateText ?? 'En retard !')}</div></div>` : ''}</div>`, b.x ?? 960, b.y ?? 390);
          popIn(); code += `tl.set('#${id} [id^="${id}d"]',{opacity:0},0);tl.set('#${id}d0',{opacity:1},0);tl.set('#${id} .st-snzc span',{opacity:0},0);` + (b.lateAt ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .2;
          ST.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .3 + i * 1.5)); pv = ti + .7;
            if (i) { code += `tl.to('#${id}bt',{y:12,duration:.1,yoyo:true,repeat:1,immediateRender:false},${R2(ti)});tl.to('#${id}d${i - 1}',{opacity:0,y:-30,duration:.18,immediateRender:false},${R2(ti + .1)});tl.fromTo('#${id}d${i}',{opacity:0,y:30},{opacity:1,y:0,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(ti + .2)});`
                + `tl.fromTo('#${id}z',{opacity:0,x:0,y:0},{opacity:1,x:30,y:-50,duration:.6,immediateRender:false},${R2(ti + .2)});tl.to('#${id}z',{opacity:0,duration:.3,immediateRender:false},${R2(ti + .8)});`;
              sfx.push({ t: ti, k: 'tap' }, { t: ti + .15, k: 'flip' }); }
            if (s.text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .2)});`; const nx = ST.slice(i + 1).findIndex(q => q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .7, tAt(ST[i + 1 + nx], ti + 1.5)))});`; }
          });
          if (b.lateAt) { const tz = Math.max(pv, +R2(wordT(k, b.lateAt, where)));
            code += `tl.to('#${id}scr',{fill:'#c8443a',duration:.12,yoyo:true,repeat:4,ease:'none',immediateRender:false},${R2(tz)});tl.fromTo('#${id}c',{x:-8},{x:8,duration:.05,yoyo:true,repeat:9,ease:'none',immediateRender:false},${R2(tz)});tl.to('#${id}c',{x:0,duration:.05,immediateRender:false},${R2(tz + .5)});`
              + `tl.fromTo('#${id}l',{opacity:0,scale:2.4,rotation:-16},{opacity:1,scale:1,rotation:-8,duration:.28,ease:'power3.in',immediateRender:false},${R2(tz + .3)});`;
            sfx.push({ t: tz, k: 'buzz' }, { t: tz + .55, k: 'stamp' }); }
          out(); break; }
        // poll: question to the audience; answer cards pop in at their words, one lifts (pick), a comment bubble types in
        case 'poll': { const I = b.items || []; if (I.length < 2 || I.length > 4) throw new Error(`${where}: poll needs 2–4 items`);
          const COL = ['#d9774b', '#5b7398', '#8fae8b', '#e2a53f'], cm = b.comment; if (cm) usesCaveat = true;
          const cw = cm ? String(cm.text).split(/\s+/) : [];
          box(`<div class="st-pol">${b.q ? `<h3>${esc(b.q)}</h3>` : ''}<div class="st-polr">${I.map((it, i) => `<div class="st-polc" id="${id}i${i}">${rframe('#fffaf0')}<b style="background:${COL[i]}">${esc(it.key ?? 'ABCD'[i])}</b><span>${esc(it.text)}</span></div>`).join('')}</div>
            ${cm ? `<div class="st-polm" id="${id}m">${rframe('#fffaf0', { strokeWidth: 2.5 })}<i>${esc(String(cm.who ?? 'Toi')[0])}</i><div>${cw.map((w, j) => `<span class="st-w" id="${id}m${j}">${esc(w)}</span>`).join(' ')}</div></div>` : ''}</div>`, b.x ?? 960, b.y ?? 380);
          code += `tl.set('#${id}',{opacity:1},${t});`;
          let pv = t;
          I.forEach((it, i) => { const ti = Math.max(pv, tAt(it, t + .2 + i * .6)); pv = ti + .25; popIn(`#${id}i${i}`, ti); sfx.push({ t: ti, k: 'pop' }); });
          if (b.pick !== undefined) { const tp = Math.max(pv + .3, b.pickAt ? +R2(wordT(k, b.pickAt, where)) : pv + 1);
            I.forEach((_, i) => code += i === b.pick ? `tl.to('#${id}i${i}',{y:-24,scale:1.08,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tp)});` : `tl.to('#${id}i${i}',{opacity:.4,duration:.3,immediateRender:false},${R2(tp)});`);
            sfx.push({ t: tp, k: 'ding' }); pv = tp + .4; }
          if (cm) { const tc = Math.max(pv, tAt(cm, pv + .4)), step = Math.min(.22, 1.6 / cw.length);
            code += `tl.fromTo('#${id}m',{opacity:0,y:40},{opacity:1,y:0,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(tc)});`;
            cw.forEach((_, j) => code += `tl.fromTo('#${id}m${j}',{opacity:0},{opacity:1,duration:.08,immediateRender:false},${R2(tc + .3 + j * step)});`);
            sfx.push({ t: tc, k: 'card' }, ...cw.map((_, j) => ({ t: tc + .3 + j * step, k: 'tap' }))); }
          out(); break; }
        // clutter: cluttered floor; a dot hops over every object to reach the goal; clearAt = things slide aside, a clear path draws, the dot glides
        case 'clutter': { const I = b.items || []; if (I.length < 3 || I.length > 7) throw new Error(`${where}: clutter needs 3–7 items`);
          const g = b.goal || { icon: 'soleil' }, PY = 300, X0 = 150, GX = 1290, xs = I.map((_, i) => 320 + i * 820 / (I.length - 1)), ys = I.map((_, i) => PY + (i % 2 ? -26 : 26));
          const icon = it => typeof it === 'string' ? it : it.icon;
          box(`<div class="st-clt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-cltw"><svg viewBox="0 0 1400 520" width="1400" height="520" style="position:absolute;left:0;top:0"><g filter="${P}">
            <path d="M20 ${PY + 80} C400 ${PY + 70} 1000 ${PY + 90} 1380 ${PY + 76}" stroke="#c9a77c" stroke-width="6" fill="none"/>
            <rect x="30" y="120" width="110" height="250" rx="8" fill="#c98a6a" stroke="#3a2e28" stroke-width="6"/><circle cx="118" cy="250" r="9" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/>
            <path id="${id}ln" d="M${X0} ${PY} H${GX - 90}" pathLength="1" stroke="#8fae8b" stroke-width="12" stroke-linecap="round" fill="none" stroke-dasharray="1" stroke-dashoffset="1"/>
            <circle id="${id}p" cx="${X0}" cy="${PY}" r="22" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/></g></svg>
            ${I.map((it, i) => `<div class="st-clti" id="${id}i${i}" style="left:${R2(xs[i])}px;top:${R2(ys[i])}px">${iconSVG(ILLUS, icon(it), 170)}</div>`).join('')}
            <div class="st-clti st-cltg" id="${id}g" style="left:${GX}px;top:${PY - 30}px">${iconSVG(ILLUS, g.icon, 170)}${g.label ? `<b>${esc(g.label)}</b>` : ''}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`;
          code += `tl.fromTo('#${id}g',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t + .1)});` + drawCode(`#${id}g`, t + .15, iconSVG(ILLUS, g.icon, 170));
          I.forEach((it, i) => { const ti = t + .2 + i * .14, r = (i % 3 - 1) * 12;
            code += `tl.fromTo('#${id}i${i}',{opacity:0,y:-160,rotation:${r * 2}},{opacity:1,y:0,rotation:${r},duration:.45,ease:'bounce.out',immediateRender:false},${R2(ti)});` + drawCode(`#${id}i${i}`, ti + .1, iconSVG(ILLUS, icon(it), 170)); sfx.push({ t: ti + .3, k: 'thud' }); });
          const tc = b.clearAt ? +R2(wordT(k, b.clearAt, where)) : null, th = t + .4 + I.length * .14, hopD = Math.min(.5, Math.max(.28, ((tc ?? th + I.length * .5 + .6) - th - .5) / I.length));
          const kf = []; xs.forEach((x, i) => { kf.push(`{x:${R2(x - X0 - 40)},y:0,duration:${R2(hopD * .3)}}`, `{x:${R2(x - X0 + 20)},y:-150,duration:${R2(hopD * .35)}}`, `{x:${R2(x - X0 + 80)},y:0,duration:${R2(hopD * .35)}}`); sfx.push({ t: th + (i + 1) * hopD, k: 'tap' }); });
          kf.push(`{x:${GX - 100 - X0},y:0,duration:.4}`);
          code += `tl.to('#${id}p',{keyframes:[${kf.join(',')}],ease:'none',immediateRender:false},${R2(th)});`;
          const tE = th + I.length * hopD + .4;
          if (tc) { const t2 = Math.max(tE + .1, tc);
            I.forEach((_, i) => code += `tl.to('#${id}i${i}',{y:${i % 2 ? -170 : 150},x:${(i - (I.length - 1) / 2) * 12},rotation:${i % 2 ? -14 : 14},scale:.82,duration:.5,ease:'power2.out',immediateRender:false},${R2(t2 + i * .06)});`);
            code += `tl.to('#${id}p',{opacity:0,duration:.15,immediateRender:false},${R2(t2)});tl.set('#${id}p',{x:0,y:0},${R2(t2 + .2)});tl.to('#${id}p',{opacity:1,duration:.15,immediateRender:false},${R2(t2 + .5)});`
              + `tl.to('#${id}ln',{strokeDashoffset:0,duration:.9,ease:'power1.inOut',immediateRender:false},${R2(t2 + .5)});tl.to('#${id}p',{x:${GX - 100 - X0},duration:1,ease:'power1.inOut',immediateRender:false},${R2(t2 + .6)});`;
            sfx.push({ t: t2, k: 'swish' }, { t: t2 + .5, k: 'scribble' }, { t: t2 + 1.6, k: 'ding' });
            if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : t2 + 1.7)});`;
          } else if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tE + .2)});`;
          out(); break; }
        // curtains: closed curtains, dim room; openAt = they draw back, light pours in, roofs outside; handwritten captions at their words
        case 'curtains': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); usesCaveat = true;
          const to = b.openAt ? +R2(wordT(k, b.openAt, where)) : t + .9;
          const fold = (x0, x1) => [1, 2, 3].map(q => `<path d="M${R2(x0 + (x1 - x0) * q / 4)} 70 C${R2(x0 + (x1 - x0) * q / 4 - 10)} 250 ${R2(x0 + (x1 - x0) * q / 4 + 10)} 380 ${R2(x0 + (x1 - x0) * q / 4)} 540" stroke="#a8432a" stroke-width="5" fill="none" opacity=".7"/>`).join('');
          box(`<div class="st-cur">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 900 600" width="900" height="600"><g filter="${P}">
            <rect x="10" y="10" width="880" height="580" rx="22" fill="#efe2c8" stroke="#3a2e28" stroke-width="5"/>
            <rect x="170" y="70" width="560" height="440" fill="#b9cde0" stroke="#3a2e28" stroke-width="7"/>
            <path d="M170 330 L250 270 H420 L470 300 H560 L600 250 H730 V510 H170Z" fill="#8f9bb0"/><path d="M170 370 H730 V510 H170Z" fill="#e9dcc3"/>${[220, 330, 440, 560, 660].map(x => `<rect x="${x}" y="400" width="44" height="70" fill="#5b7398" stroke="#3a2e28" stroke-width="3"/>`).join('')}
            <rect x="282" y="226" width="34" height="48" fill="#c98a6a"/><rect x="616" y="206" width="30" height="48" fill="#c98a6a"/>
            <path d="M170 468 H730" stroke="#3a2e28" stroke-width="4"/>${Array.from({ length: 19 }, (_, i) => `<path d="M${180 + i * 30} 468 V500" stroke="#3a2e28" stroke-width="3"/>`).join('')}
            ${b.rain ? `<g id="${id}dr"><path d="M520 500 C514 512 514 522 520 526 C526 522 526 512 520 500Z" fill="#8fb3c9" stroke="#3a2e28" stroke-width="2"/></g>` : ''}
            <path d="M450 70 V510 M170 290 H730" stroke="#efe2c8" stroke-width="10"/><rect x="150" y="506" width="600" height="22" rx="6" fill="#d9caad" stroke="#3a2e28" stroke-width="5"/>
            <path id="${id}lt" d="M170 528 L730 528 L860 590 L40 590Z" fill="#fff3c4" opacity="0"/>
            <rect id="${id}dm" x="10" y="10" width="880" height="580" rx="22" fill="#1d2238" opacity=".5"/>
            <g id="${id}cl"><path d="M140 66 H452 V540 C380 552 220 552 140 540Z" fill="#c8553d" stroke="#3a2e28" stroke-width="5"/>${fold(140, 452)}</g>
            <g id="${id}cr"><path d="M448 66 H760 V540 C680 552 520 552 448 540Z" fill="#c8553d" stroke="#3a2e28" stroke-width="5"/>${fold(448, 760)}</g>
            <path d="M110 62 H790" stroke="#6b4a36" stroke-width="12" stroke-linecap="round"/><circle cx="110" cy="62" r="12" fill="#6b4a36"/><circle cx="790" cy="62" r="12" fill="#6b4a36"/></g></svg>
            ${IT.length ? `<div class="st-dayc st-curc">${IT.map((s, i) => `<span id="${id}x${i}">${esc(s.text)}</span>`).join('')}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}cl',{svgOrigin:'140 66'},0);tl.set('#${id}cr',{svgOrigin:'760 66'},0);tl.set('#${id} .st-curc span',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}cl',{scaleX:.2,duration:.9,ease:'power2.inOut',immediateRender:false},${R2(to)});tl.to('#${id}cr',{scaleX:.2,duration:.9,ease:'power2.inOut',immediateRender:false},${R2(to)});`
            + `tl.to('#${id}dm',{opacity:0,duration:.9,immediateRender:false},${R2(to + .2)});tl.to('#${id}lt',{opacity:.55,duration:.8,immediateRender:false},${R2(to + .4)});`;
          if (b.rain) code += `tl.fromTo('#${id}dr',{y:0},{y:6,duration:.6,yoyo:true,repeat:${Math.max(1, Math.round(stop / .6)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`;
          sfx.push({ t: to, k: 'swish' }, { t: to + .5, k: 'rise' });
          let pv = to + .9;
          IT.forEach((s, i) => { const ti = Math.max(pv, tAt(s, to + 1 + i * 1.5)); pv = ti + .8;
            code += `tl.fromTo('#${id}x${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti)});`; if (i < IT.length - 1) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(Math.max(ti + .8, tAt(IT[i + 1], ti + 1.5)) - .05)});`; sfx.push({ t: ti, k: 'scribble' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv)});`;
          out(); break; }
        // feed: phone feed of perfect lives scrolls, ♥ counts climb; me = my small real card; downAt = phone put down, my card grows
        case 'feed': { const PO = b.posts || []; if (PO.length < 2 || PO.length > 5) throw new Error(`${where}: feed needs 2–5 posts`); const me = b.me; if (me) usesCaveat = true;
          box(`<div class="st-fdo">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-fd"><div class="st-fdp" id="${id}ph"><div class="st-fdc" id="${id}col">${PO.map((p, i) => `<div class="st-fdpo">${iconSVG(ILLUS, p.icon, 140)}<span>${esc(p.text)}</span><em id="${id}h${i}">♥</em></div>`).join('')}</div></div>
            ${me ? `<div class="st-fdm" id="${id}m">${rframe('#fffaf0')}<h4>${esc(me.title ?? 'Moi')}</h4>${me.icon ? iconSVG(ILLUS, me.icon, 140) : ''}<span>${esc(me.text)}</span><div class="st-fdk" id="${id}k">♥</div></div>` : ''}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); if (me) code += `tl.set('#${id}k',{opacity:0},0);`;
          let pv = t + .3;
          PO.forEach((p, i) => { const ti = Math.max(pv, tAt(p, t + .4 + i * 1.3)); pv = ti + .6; const L = p.likes ?? [1240, 3870, 958, 12400, 2310][i];
            if (i) code += `tl.to('#${id}col',{y:${-i * 294},duration:.5,ease:'power2.inOut',immediateRender:false},${R2(ti)});`;
            code += drawCode(`#${id}col > div:nth-child(${i + 1})`, ti + .1, iconSVG(ILLUS, p.icon, 140));
            [.25, .5, .75, 1].forEach((f, q) => code += `tl.set('#${id}h${i}',{textContent:'♥ ${Math.round(L * f).toLocaleString('fr-FR').replace(/\s/g, ' ')}'},${R2(ti + .3 + q * .15)});`);
            sfx.push({ t: ti, k: i ? 'swish' : 'pop' }, { t: ti + .4, k: 'tick' }); });
          if (me) { const tm = Math.max(pv, tAt(me, pv + .3)); pv = tm + .6;
            code += `tl.fromTo('#${id}m',{opacity:0,x:80,rotation:6},{opacity:1,x:0,rotation:-2,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(tm)});` + (me.icon ? drawCode(`#${id}m`, tm + .1, iconSVG(ILLUS, me.icon, 140)) : '');
            sfx.push({ t: tm, k: 'card' }); }
          if (b.downAt) { const td = Math.max(pv, +R2(wordT(k, b.downAt, where)));
            code += `tl.to('#${id}ph',{y:60,rotation:-8,opacity:.25,duration:.5,ease:'power2.in',immediateRender:false},${R2(td)});`;
            if (me) code += `tl.to('#${id}m',{scale:1.2,x:-120,rotation:0,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(td + .3)});tl.fromTo('#${id}k',{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(td + .7)});`;
            sfx.push({ t: td, k: 'thud' }, { t: td + .7, k: 'ding' }); }
          out(); break; }
        // wash: worries drop into the drum, it spins; doneAt = stops, ding, a neat folded note pops out with ✓
        case 'wash': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 5) throw new Error(`${where}: wash needs 1–5 items`); usesCaveat = true;
          const td = b.doneAt ? +R2(wordT(k, b.doneAt, where)) : null;
          box(`<div class="st-wsh">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-wshr"><svg viewBox="-240 -300 480 560" width="440" height="513"><g filter="${P}">
            <rect x="-210" y="-290" width="420" height="530" rx="34" fill="#fffaf0" stroke="#3a2e28" stroke-width="7"/><path d="M-210 -190 H210" stroke="#3a2e28" stroke-width="5"/>
            <rect x="-180" y="-262" width="120" height="44" rx="8" fill="#cfe2ea" stroke="#3a2e28" stroke-width="4"/><circle cx="130" cy="-240" r="30" fill="#d9774b" stroke="#3a2e28" stroke-width="5"/><path d="M130 -240 V-262" stroke="#3a2e28" stroke-width="5" stroke-linecap="round"/>${[30, 60].map(x => `<circle cx="${x}" cy="-240" r="8" fill="#8fae8b" stroke="#3a2e28" stroke-width="3"/>`).join('')}
            <circle cy="20" r="160" fill="#c9c9cf" stroke="#3a2e28" stroke-width="7"/><circle cy="20" r="124" fill="#cfe2ea" stroke="#3a2e28" stroke-width="5"/>
            <g id="${id}dr">${[0, 1, 2, 3, 4, 5].map(q => `<circle cx="${R2(Math.cos(q) * 95)}" cy="${R2(20 + Math.sin(q) * 95)}" r="${6 + q % 3 * 3}" fill="#fffaf0" stroke="#8fb3c9" stroke-width="2"/>`).join('')}
              ${IT.map((s, i) => { const sp = Math.min(46, 170 / Math.max(1, IT.length - 1)), yy = 30 + (i - (IT.length - 1) / 2) * sp; return `<text id="${id}w${i}" x="0" y="${R2(yy)}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${IT.length > 3 ? 26 : 30}" fill="#3a2e28" stroke="#fffaf0" stroke-width="6" paint-order="stroke" opacity="0">${esc(s.text)}</text>`; }).join('')}</g>
            <path d="M-80 -60 C-40 -90 20 -90 60 -70" stroke="#fffaf0" stroke-width="10" fill="none" opacity=".7" stroke-linecap="round"/></g></svg>
            <div class="st-wsd" id="${id}k">${rframe('#f6e3a6')}<b>✓</b><span>${esc(b.doneText ?? 'propre et plié')}</span></div></div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}dr',{svgOrigin:'0 20'},0);tl.set('#${id}k',{opacity:0},0);`;
          let pv = t + .3;
          IT.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * .9)); pv = ti + .4;
            code += `tl.fromTo('#${id}w${i}',{opacity:0},{opacity:1,duration:.25,immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          const tS = t + .4, tE = Math.max(pv + 1, td ?? pv + 2.2), turns = Math.max(2, Math.round((tE - tS) / .9));
          code += `tl.fromTo('#${id}dr',{rotation:0},{rotation:${turns * 360},duration:${R2(tE - tS)},ease:'power1.inOut',immediateRender:false},${R2(tS)});`
            + `tl.fromTo('#${id}',{x:-2},{x:2,duration:.08,yoyo:true,repeat:${Math.max(1, Math.round((tE - tS - .6) / .08)) | 1},ease:'none',immediateRender:false},${R2(tS + .3)});tl.to('#${id}',{x:0,duration:.08,immediateRender:false},${R2(tE)});`;
          sfx.push(...Array.from({ length: Math.floor((tE - tS) / .6) }, (_, i) => ({ t: tS + i * .6, k: 'whoosh' })));
          code += `tl.fromTo('#${id}k',{opacity:0,x:-120,scale:.5},{opacity:1,x:0,scale:1,duration:.5,ease:'back.out(1.8)',immediateRender:false},${R2(tE + .3)});`;
          sfx.push({ t: tE, k: 'ding' }, { t: tE + .3, k: 'card' });
          out(); break; }
        // drain: shower; each worry appears, drops to the tiles and swirls down the drain
        case 'drain': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 5) throw new Error(`${where}: drain needs 1–5 items`);
          const XS = [280, 720, 370, 630, 500], DX = 500, DY = 520;
          box(`<div class="st-drn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 1000 600" width="1000" height="600"><g filter="${P}">
            <rect x="10" y="10" width="980" height="580" rx="22" fill="#dcebf0" stroke="#3a2e28" stroke-width="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${130 + i * 110} 12 V588" stroke="#b9d0da" stroke-width="3"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<path d="M12 ${110 + i * 110} H988" stroke="#b9d0da" stroke-width="3"/>`).join('')}
            <path d="M12 440 H988" stroke="#8fb3c9" stroke-width="6"/>
            <path d="M560 12 V40 H500" stroke="#9aa3a8" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M440 40 H560 L540 64 H460Z" fill="#c9c9cf" stroke="#3a2e28" stroke-width="5"/>
            ${Array.from({ length: 9 }, (_, i) => `<path class="st-drw" d="M${470 + i * 7.5} 70 L${380 + i * 30} 520" stroke="#8fb3c9" stroke-width="5" stroke-dasharray="18 26" stroke-linecap="round" opacity=".8"/>`).join('')}
            <ellipse cx="${DX}" cy="${DY}" rx="60" ry="22" fill="#9aa3a8" stroke="#3a2e28" stroke-width="5"/>${[-30, -15, 0, 15, 30].map(x => `<path d="M${DX + x} ${DY - 10} V${DY + 10}" stroke="#3a2e28" stroke-width="4"/>`).join('')}
            ${IT.map((s, i) => `<text id="${id}w${i}" x="${XS[i]}" y="160" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="42" fill="#3a2e28" stroke="#fffaf0" stroke-width="8" paint-order="stroke" opacity="0">${esc(s.text)}</text>`).join('')}</g></svg>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); if (b.label) code += `tl.set('#${id}l',{opacity:0},0);`;
          code += `tl.fromTo('#${id} .st-drw',{strokeDashoffset:0},{strokeDashoffset:-88,duration:.35,ease:'none',repeat:${Math.max(1, Math.ceil(stop / .35))},immediateRender:false},${R2(t)});`;
          sfx.push(...Array.from({ length: Math.floor(stop / 1.2) }, (_, i) => ({ t: t + i * 1.2, k: 'whoosh' })));
          let pv = t + .3;
          IT.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * 1.6)); pv = ti + .9; const dx = DX - XS[i];
            code += `tl.fromTo('#${id}w${i}',{opacity:0,y:-40},{opacity:1,y:0,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti)});`
              + `tl.to('#${id}w${i}',{y:${DY - 160 - 120},duration:.5,ease:'power2.in',immediateRender:false},${R2(ti + .7)});`
              + `tl.to('#${id}w${i}',{keyframes:[{x:${R2(dx * .5 + (dx > 0 ? -60 : 60))},y:${DY - 160 - 60},rotation:200,scale:.6,duration:.5},{x:${R2(dx)},y:${DY - 160},rotation:540,scale:.05,opacity:0,duration:.6}],transformOrigin:'50% 50%',ease:'none',immediateRender:false},${R2(ti + 1.2)});`;
            sfx.push({ t: ti, k: 'pop' }, { t: ti + 1.2, k: 'swish' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // converge: separate roads of the day: each item travels along its own line to a seat around the table
        case 'converge': { const I = b.items || []; if (I.length < 2 || I.length > 5) throw new Error(`${where}: converge needs 2–5 items`); const C = b.center || { icon: 'repas' };
          const SEAT = [[400, 330], [1000, 330], [480, 500], [920, 500], [700, 120]], FROM = [[80, 80], [1320, 80], [80, 560], [1320, 560], [700, -60]];
          box(`<div class="st-cv">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-cvw"><svg viewBox="0 0 1400 600" width="1400" height="600" style="position:absolute;left:0;top:0"><g filter="${P}">
            ${I.map((_, i) => `<path id="${id}r${i}" d="M${FROM[i][0]} ${FROM[i][1]} Q${R2((FROM[i][0] + SEAT[i][0]) / 2 + (i % 2 ? -80 : 80))} ${R2((FROM[i][1] + SEAT[i][1]) / 2)} ${SEAT[i][0]} ${SEAT[i][1]}" pathLength="1" stroke="#d9b48e" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}
            <ellipse cx="700" cy="400" rx="250" ry="76" fill="#c9a77c" stroke="#3a2e28" stroke-width="6"/><path d="M560 460 V560 M840 460 V560" stroke="#3a2e28" stroke-width="10" stroke-linecap="round"/></g></svg>
            <div class="st-cvi st-cvc" id="${id}c" style="left:700px;top:320px">${iconSVG(ILLUS, C.icon, 150)}${C.label ? `<b>${esc(C.label)}</b>` : ''}</div>
            ${I.map((it, i) => `<div class="st-cvi" id="${id}i${i}" style="left:${SEAT[i][0]}px;top:${SEAT[i][1]}px">${iconSVG(ILLUS, it.icon, 160)}${it.label ? `<b>${esc(it.label)}</b>` : ''}</div>`).join('')}</div></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); popIn(`#${id}c`, t + .1); code += drawCode(`#${id}c`, t + .2, iconSVG(ILLUS, C.icon, 150)); sfx.push({ t: t + .1, k: 'pop' });
          let pv = t + .5;
          I.forEach((it, i) => { const ti = Math.max(pv, tAt(it, t + .6 + i * 1)); pv = ti + .5; const mx = (FROM[i][0] + SEAT[i][0]) / 2 + (i % 2 ? -80 : 80) - SEAT[i][0], my = (FROM[i][1] + SEAT[i][1]) / 2 - SEAT[i][1];
            code += `tl.set('#${id}i${i}',{opacity:1,x:${FROM[i][0] - SEAT[i][0]},y:${FROM[i][1] - SEAT[i][1]},scale:.7},${R2(ti)});`
              + `tl.to('#${id}i${i}',{keyframes:[{x:${R2(mx * .9)},y:${R2(my * .9)},duration:.55},{x:0,y:0,scale:1,duration:.55}],ease:'sine.inOut',immediateRender:false},${R2(ti)});`
              + `tl.to('#${id}r${i}',{strokeDashoffset:0,duration:1.1,ease:'sine.inOut',immediateRender:false},${R2(ti)});tl.to('#${id}i${i}',{y:-12,duration:.12,yoyo:true,repeat:1,immediateRender:false},${R2(ti + 1.1)});`
              + drawCode(`#${id}i${i}`, ti, iconSVG(ILLUS, it.icon, 160));
            sfx.push({ t: ti, k: 'swish' }, { t: ti + 1.1, k: 'pop' }); });
          out(); break; }
        // hanger: door-knob sign swings in and settles; flipAt = turns to its back side
        case 'hanger': { const words = String(b.text ?? 'Ne pas déranger').toUpperCase().split(/\s+/), half = Math.ceil(words.length / 2), L1 = words.slice(0, half).join(' '), L2 = words.slice(half).join(' ');
          const bw = (b.back ? String(b.back).toUpperCase().split(/\s+/) : []), bh = Math.ceil(bw.length / 2);
          const tf = b.flipAt ? +R2(wordT(k, b.flipAt, where)) : null;
          box(`<div class="st-hng">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="-280 -300 560 600" width="560" height="600"><g filter="${P}">
            <rect x="-250" y="-290" width="500" height="580" rx="10" fill="#c98a6a" stroke="#3a2e28" stroke-width="7"/><rect x="-200" y="-240" width="400" height="200" rx="8" fill="none" stroke="#a8724e" stroke-width="7"/><rect x="-200" y="40" width="400" height="200" rx="8" fill="none" stroke="#a8724e" stroke-width="7"/>
            <rect x="96" y="-60" width="48" height="110" rx="12" fill="#e2a53f" stroke="#3a2e28" stroke-width="5"/><circle cx="120" cy="-24" r="20" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/>
            <g id="${id}h"><path d="M30 -10 C30 -66 210 -66 210 -10 L210 250 C210 268 198 280 180 280 H60 C42 280 30 268 30 250Z M120 -46 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0Z" fill="#fffaf0" fill-rule="evenodd" stroke="#3a2e28" stroke-width="6"/>
              <g id="${id}f"><text x="120" y="${L2 ? 100 : 130}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${Math.min(32, 160 / Math.max(1, L1.length) / .66).toFixed(0)}" fill="#b8552a">${esc(L1)}</text>${L2 ? `<text x="120" y="140" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${Math.min(32, 160 / Math.max(1, L2.length) / .66).toFixed(0)}" fill="#b8552a">${esc(L2)}</text>` : ''}
                <path d="M84 170 q18 -16 36 0 q18 16 36 0" stroke="#5b7398" stroke-width="5" fill="none"/>${b.sub ? `<text x="120" y="230" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="20" fill="#3a2e28">${esc(b.sub)}</text>` : '<text x="120" y="232" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="34" fill="#5b7398">z z z</text>'}</g>
              ${bw.length ? `<g id="${id}bk" opacity="0"><text x="120" y="110" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="#4f7a4b">${esc(bw.slice(0, bh).join(' '))}</text><text x="120" y="150" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="#4f7a4b">${esc(bw.slice(bh).join(' '))}</text></g>` : ''}</g></g></svg></div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}h',{svgOrigin:'120 -46',rotation:-40},0);`
            + `tl.to('#${id}h',{keyframes:[{rotation:24,duration:.45},{rotation:-14,duration:.4},{rotation:7,duration:.35},{rotation:-3,duration:.3},{rotation:0,duration:.3}],ease:'sine.inOut',immediateRender:false},${R2(t + .2)});`;
          sfx.push({ t: t + .2, k: 'swish' }, { t: t + .6, k: 'tap' });
          if (tf && bw.length) { code += `tl.to('#${id}h',{scaleX:0,duration:.15,ease:'power2.in',immediateRender:false},${R2(tf)});tl.set('#${id}f',{opacity:0},${R2(tf + .15)});tl.set('#${id}bk',{opacity:1},${R2(tf + .15)});tl.to('#${id}h',{scaleX:1,duration:.15,ease:'power2.out',immediateRender:false},${R2(tf + .15)});`; sfx.push({ t: tf, k: 'flip' }); }
          out(); break; }
        // gap: "le blanc" — a silence in a conversation. say = my bubble (top left); the gap = a dashed empty box with "…";
        // fills (0–4) = extra lines I squeeze into the silence, each pops in and jitters (anxious); waitAt = they fade, the gap stays empty: an hourglass runs, the dots breathe;
        // reply = the other side's bubble (bottom right) arrives at its word, ✓ (worth the wait)
        case 'gap': { const FL = (b.fills || []).map(x => typeof x === 'string' ? { text: x } : x); if (!b.say || FL.length > 4) throw new Error(`${where}: gap needs say and up to 4 fills`);
          const RP = b.reply ? (typeof b.reply === 'string' ? { text: b.reply } : b.reply) : null, FP = [[540, 200], [860, 250], [560, 380], [850, 400]];
          box(`<div class="st-gp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-gpw">
            <div class="st-gps" id="${id}s">${rframe('#fffaf0')}<i>${esc(b.who ?? 'moi')}</i>${esc(b.say)}</div>
            <div class="st-gpz" id="${id}z"><span id="${id}d">${esc(b.gapText ?? '…')}</span></div>
            <svg class="st-gph" id="${id}h" viewBox="-40 -60 80 120" width="96" height="144"><g filter="${P}"><rect x="-32" y="-56" width="64" height="10" rx="4" fill="#9a6a44"/><rect x="-32" y="46" width="64" height="10" rx="4" fill="#9a6a44"/>
              <path d="M-24 -46 H24 C24 -16 6 -8 4 0 C6 8 24 16 24 46 H-24 C-24 16 -6 8 -4 0 C-6 -8 -24 -16 -24 -46Z" fill="#eef4f6" stroke="#3a2e28" stroke-width="4"/>
              <path id="${id}ht" d="M-20 -40 H20 C18 -20 6 -10 0 -2 C-6 -10 -18 -20 -20 -40Z" fill="#e2b56a"/><path id="${id}hb" d="M-20 42 H20 C18 26 8 16 0 14 C-8 16 -18 26 -20 42Z" fill="#e2b56a"/></g></svg>
            ${FL.map((f, i) => `<div class="st-gpf" id="${id}f${i}" style="left:${FP[i][0]}px;top:${FP[i][1]}px">${esc(f.text)}</div>`).join('')}
            ${RP ? `<div class="st-gpr" id="${id}r">${rframe('#e6efdc')}<i>${esc(RP.who ?? 'l\'autre')}</i>${esc(RP.text)}<b id="${id}k">✓</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}h',{opacity:0},0);tl.set('#${id}hb',{scaleY:0,svgOrigin:'0 42'},0);tl.set('#${id}ht',{svgOrigin:'0 -2'},0);tl.set('#${id} .st-gpf',{opacity:0,xPercent:-50,yPercent:-50},0);`
            + (RP ? `tl.set('#${id}r',{opacity:0},0);tl.set('#${id}k',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}s',{opacity:0,x:-40},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t + .15)});tl.fromTo('#${id}z',{opacity:0,scale:.85},{opacity:1,scale:1,duration:.4,immediateRender:false},${R2(t + .6)});`;
          sfx.push({ t: t + .15, k: 'pop' });
          let pv = t + 1; const TF = FL.map((f, i) => { const ti = Math.max(pv, tAt(f, t + 1.1 + i * .8)); pv = ti + .4; return ti; });
          const tw = Math.max(pv + .4, b.waitAt ? +R2(wordT(k, b.waitAt, where)) : pv + (FL.length ? 1 : .2));
          TF.forEach((ti, i) => { code += `tl.fromTo('#${id}f${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti)});`;
            const jd = tw - ti - .3; if (jd > .3) code += `tl.fromTo('#${id}f${i}',{rotation:-3},{rotation:3,duration:.12,yoyo:true,repeat:${Math.max(1, Math.floor(jd / .12)) | 1},ease:'sine.inOut',immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: 'pop' }); });
          if (FL.length) { code += `tl.to('#${id} .st-gpf',{opacity:0,scale:.6,y:30,duration:.4,stagger:.06,immediateRender:false},${R2(tw)});`; sfx.push({ t: tw, k: 'swish' }); }
          const tr = RP ? Math.max(tw + 1.2, tAt(RP, tw + 2.4)) : (end ? +end : OUT) - .2, hd = Math.max(.6, tr - tw - .3);
          code += `tl.fromTo('#${id}h',{opacity:0,rotation:-180},{opacity:1,rotation:0,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(tw + .15)});tl.to('#${id}ht',{scaleY:0,duration:${R2(hd)},ease:'none',immediateRender:false},${R2(tw + .4)});tl.to('#${id}hb',{scaleY:1,duration:${R2(hd)},ease:'none',immediateRender:false},${R2(tw + .4)});`
            + `tl.fromTo('#${id}d',{opacity:1},{opacity:.25,duration:.6,yoyo:true,repeat:${Math.max(1, Math.floor(hd / .6)) | 1},ease:'sine.inOut',immediateRender:false},${R2(tw + .3)});`;
          sfx.push({ t: tw + .2, k: 'tick' });
          if (RP) { code += `tl.to('#${id}h',{opacity:0,duration:.3,immediateRender:false},${R2(tr)});tl.fromTo('#${id}r',{opacity:0,x:40},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tr)});tl.fromTo('#${id}k',{opacity:0,scale:2.4},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tr + .5)});`;
            sfx.push({ t: tr, k: 'pop' }, { t: tr + .5, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tr + 1)});`;
          out(); break; }
        // shield: protect your energy — core = what you keep (icon + label, left); items = requests that fly in from the right one at a time.
        // Before raiseAt they reach the core and crowd it (it shakes); raiseAt = a shield is drawn in front, the crowd is pushed away; later items bounce off the shield and fall
        case 'shield': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 5) throw new Error(`${where}: shield needs 1–5 items`);
          const C = b.core || { icon: 'k:tasses', label: 'mon calme' }, YS = [130, 250, 370, 190, 310];
          box(`<div class="st-sh">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-shw">
            <div class="st-shc" id="${id}c"><span id="${id}cg"></span>${iconSVG(ILLUS, C.icon, 230)}${C.label ? `<b>${esc(C.label)}</b>` : ''}</div>
            <svg class="st-shs" id="${id}sh" viewBox="-110 -150 220 300" width="220" height="300"><g filter="${P}"><path id="${id}sp" d="M0 -136 C40 -112 80 -108 96 -112 C100 -20 80 80 0 136 C-80 80 -100 -20 -96 -112 C-80 -108 -40 -112 0 -136Z" fill="#8fb3c9" fill-opacity="0" stroke="#3a2e28" stroke-width="8" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>
              <path id="${id}sx" d="M0 -100 V100 M-70 -20 H70" stroke="#f3c96b" stroke-width="14" stroke-linecap="round" opacity="0"/></g></svg>
            ${IT.map((it, i) => `<div class="st-shi" id="${id}i${i}">${esc(it.text)}</div>`).join('')}
            ${b.label ? `<div class="st-shl" id="${id}l">${esc(b.label)}</div>` : ''}</div></div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-shi',{opacity:0,xPercent:-50,yPercent:-50,x:1250,y:250},0);tl.set('#${id}sh',{opacity:1},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          if (C.icon) code += drawCode(`#${id}c`, t + .2, iconSVG(ILLUS, C.icon, 230));
          let pv = t + .8; const TI = IT.map((it, i) => { const ti = Math.max(pv, tAt(it, t + .9 + i * .8)); pv = ti + .5; return ti; });
          const tsh = b.raiseAt ? Math.max(t + .5, +R2(wordT(k, b.raiseAt, where))) : null;
          let stuck = 0;
          TI.forEach((ti, i) => { const y = YS[i];
            if (tsh === null || ti < tsh) { const sx = 470 + (stuck % 2) * 90, sy = 120 + stuck * 70; stuck++;
              code += `tl.fromTo('#${id}i${i}',{opacity:0,x:1250,y:${y}},{opacity:1,x:${sx},y:${sy},duration:.7,ease:'power2.in',immediateRender:false},${R2(ti)});tl.fromTo('#${id}c',{x:-12},{x:12,duration:.07,yoyo:true,repeat:5,immediateRender:false},${R2(ti + .7)});`;
              const jd = (tsh ?? ((end ? +end : OUT))) - ti - .8; if (jd > .3) code += `tl.fromTo('#${id}i${i}',{rotation:-4},{rotation:4,duration:.15,yoyo:true,repeat:${Math.max(1, Math.floor(jd / .15)) | 1},ease:'sine.inOut',immediateRender:false},${R2(ti + .8)});`;
              sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .7, k: 'thud' }); }
            else { code += `tl.fromTo('#${id}i${i}',{opacity:0,x:1250,y:${y}},{opacity:1,x:940,y:${y},duration:.6,ease:'power2.in',immediateRender:false},${R2(ti)});tl.to('#${id}i${i}',{x:1100,y:${y + 330},rotation:${i % 2 ? 40 : -35},opacity:0,duration:.8,ease:'power1.in',immediateRender:false},${R2(ti + .6)});`
                + `tl.fromTo('#${id}sh',{x:0},{x:-14,duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .6)});`;
              sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .6, k: 'tap' }); } });
          if (tsh !== null) { code += `tl.to('#${id}sp',{strokeDashoffset:0,duration:.6,ease:'power1.inOut',immediateRender:false},${R2(tsh)});tl.to('#${id}sp',{fillOpacity:1,duration:.3,immediateRender:false},${R2(tsh + .5)});tl.to('#${id}sx',{opacity:1,duration:.3,immediateRender:false},${R2(tsh + .6)});`
              + `tl.fromTo('#${id}cg',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.6,immediateRender:false},${R2(tsh + .7)});`;
            TI.forEach((ti, i) => { if (ti < tsh) code += `tl.to('#${id}i${i}',{x:1200,y:${YS[i] + 200},rotation:20,opacity:0,duration:.6,ease:'power2.in',immediateRender:false},${R2(tsh + .3 + i * .06)});`; });
            sfx.push({ t: tsh, k: 'scribble' }, { t: tsh + .6, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tsh ?? pv) + 1.2)});`;
          out(); break; }
        // fire: drama feeds on reactions — a small campfire; each log (text tag) drops onto it and the flame grows, sparks fly; outAt = no more logs: the flame shrinks to a wisp of smoke
        case 'fire': { const LG = (b.logs || []).map(x => typeof x === 'string' ? { text: x } : x); if (!LG.length || LG.length > 5) throw new Error(`${where}: fire needs 1–5 logs`); usesCaveat = true;
          const LX = [[-300, 300], [300, 250], [-320, 170], [320, 120], [-300, 60]];
          box(`<div class="st-fr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-frw"><svg viewBox="0 0 1000 560" width="1000" height="560"><g filter="${P}">
            <circle id="${id}gl" cx="500" cy="370" r="185" fill="#f6d68a" opacity=".25"/>
            <g id="${id}fs"><g id="${id}ff"><path d="M500 440 C400 430 380 330 430 260 C440 310 470 300 460 250 C455 190 490 140 520 110 C515 170 560 200 580 260 C600 230 595 200 590 180 C640 240 650 400 500 440Z" fill="#e2553a"/>
              <path d="M500 440 C440 430 425 370 455 320 C470 350 490 340 485 300 C500 260 520 240 535 220 C535 270 570 300 575 340 C590 390 560 435 500 440Z" fill="#f3913a"/>
              <path d="M500 440 C470 432 462 400 480 370 C490 385 500 380 500 360 C512 345 520 335 528 325 C530 355 545 375 540 400 C536 425 520 438 500 440Z" fill="#f6d36a"/></g></g>
            <g id="${id}sm" opacity="0"><circle cx="500" cy="380" r="22" fill="#cfc8c0"/><circle cx="520" cy="330" r="28" fill="#ddd7d0"/><circle cx="495" cy="270" r="34" fill="#e8e3dd"/></g>
            <g id="${id}lg">${LG.map((_, i) => `<g id="${id}g${i}"><rect x="${R2(420 - (i % 2) * 20)}" y="${430 - i * 14}" width="${160 + (i % 2) * 30}" height="30" rx="14" fill="#9a6a44" stroke="#3a2e28" stroke-width="4" transform="rotate(${i % 2 ? 12 : -10} 500 ${445 - i * 14})"/></g>`).join('')}</g>
            ${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${330 + i * 57}" cy="${474 + (i % 2) * 6}" rx="34" ry="20" fill="${['#a59c92', '#8f877e', '#b3aaa0'][i % 3]}" stroke="#3a2e28" stroke-width="4"/>`).join('')}
            <g id="${id}sk">${Array.from({ length: 6 }, (_, i) => `<circle cx="${450 + i * 20}" cy="${300 - (i % 3) * 20}" r="5" fill="#f3c96b"/>`).join('')}</g></g></svg>
            ${LG.map((l, i) => `<div class="st-frl" id="${id}t${i}" style="left:${500 + LX[i][0]}px;top:${LX[i][1]}px">${esc(l.text)}</div>`).join('')}
            ${b.outText ? `<div class="st-fro" id="${id}o">${esc(b.outText)}</div>` : ''}</div>${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}fs',{scale:.45,svgOrigin:'500 440'},0);tl.set('#${id}ff',{svgOrigin:'500 440'},0);tl.set('#${id} [id^="${id}g"]:not(#${id}gl)',{opacity:0},0);tl.set('#${id}sk',{opacity:0},0);tl.set('#${id} .st-frl',{opacity:0,xPercent:-50,yPercent:-50},0);`
            + (b.outText ? `tl.set('#${id}o',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TL = LG.map((l, i) => { const ti = Math.max(pv, tAt(l, t + .5 + i * .9)); pv = ti + .5; return ti; });
          const to = b.outAt ? Math.max(pv + .3, +R2(wordT(k, b.outAt, where))) : null, fe = (to ?? (end ? +end : OUT)) - t;
          code += `tl.fromTo('#${id}ff',{scaleX:.94,scaleY:1.04},{scaleX:1.06,scaleY:.95,duration:.18,yoyo:true,repeat:${Math.max(1, Math.floor(fe / .18)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`;
          TL.forEach((ti, i) => { const s = Math.min(1.5, .45 + (i + 1) * (1.05 / LG.length));
            code += `tl.fromTo('#${id}g${i}',{opacity:0,y:-320},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(ti + .1)});`
              + `tl.to('#${id}fs',{scale:${R2(s)},duration:.6,ease:'back.out(2)',immediateRender:false},${R2(ti + .35)});tl.to('#${id}gl',{opacity:${R2(.25 + .1 * (i + 1))},duration:.5,immediateRender:false},${R2(ti + .35)});`
              + `tl.fromTo('#${id}sk',{opacity:1,y:0},{opacity:0,y:-160,duration:.8,ease:'power1.out',immediateRender:false},${R2(ti + .4)});`;
            sfx.push({ t: ti + .35, k: 'thud' }, { t: ti + .4, k: 'whoosh' }); });
          if (to !== null) { code += `tl.to('#${id}fs',{scale:.04,opacity:0,duration:1.3,ease:'power2.in',immediateRender:false},${R2(to)});tl.to('#${id}gl',{opacity:0,duration:1.2,immediateRender:false},${R2(to)});tl.to('#${id}lg rect',{fill:'#5a4a40',duration:1,immediateRender:false},${R2(to + .3)});`
              + `tl.to('#${id} .st-frl',{opacity:.35,duration:.6,immediateRender:false},${R2(to + .3)});tl.fromTo('#${id}sm',{opacity:0,y:40},{opacity:.9,y:-40,duration:1.4,ease:'sine.out',immediateRender:false},${R2(to + 1)});tl.to('#${id}sm',{opacity:0,y:-120,duration:1.2,immediateRender:false},${R2(to + 2.4)});`;
            if (b.outText) code += `tl.fromTo('#${id}o',{opacity:0,y:16},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(to + 1.3)});`;
            sfx.push({ t: to, k: 'rise' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (to ?? pv) + 1.6)});`;
          out(); break; }
        // seedling: keep a new goal to yourself — soil cross-section with a seed; each step draws roots deeper (+ handwritten caption) while nothing shows above ground;
        // showAt = a sprout pushes through, the first leaf unfolds, sparkles (showText)
        case 'seedling': { const S = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!S.length || S.length > 4) throw new Error(`${where}: seedling needs 1–4 steps`); usesCaveat = true;
          const ROOTS = [['M500 300 C490 330 470 350 455 380', 'M500 300 C510 330 530 350 545 375'], ['M455 380 C440 410 410 430 390 460', 'M545 375 C560 410 590 425 610 455', 'M500 305 C500 350 498 390 500 420'],
            ['M390 460 C370 490 350 500 330 530', 'M610 455 C630 485 650 500 670 525', 'M500 420 C495 460 505 490 500 530'], ['M330 530 l-46 12', 'M670 525 l46 14', 'M455 380 l-56 -6', 'M545 375 l60 -4', 'M500 530 l-22 30', 'M500 530 l24 28']];
          const lvl = j => Math.min(S.length - 1, Math.floor(j * S.length / 4));
          box(`<div class="st-sd">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 1000 580" width="1000" height="580"><g filter="${P}">
            <rect x="20" y="20" width="960" height="250" rx="20" fill="#dcebf0"/><circle cx="860" cy="90" r="40" fill="#f6d68a"/>
            <path d="M20 262 H980 V560 Q980 570 970 570 H30 Q20 570 20 560Z" fill="#8a6446"/><path d="M20 266 H980" stroke="#5a8a4a" stroke-width="12" stroke-linecap="round"/>
            ${Array.from({ length: 26 }, (_, i) => `<circle cx="${50 + (i * 137) % 920}" cy="${300 + (i * 89) % 250}" r="${3 + i % 3}" fill="#6e4e36"/>`).join('')}
            ${ROOTS.map((L, j) => L.map(d => `<path class="st-sdr${lvl(j)}" d="${d}" stroke="#efe0c0" stroke-width="${7 - j}" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>`).join('')).join('')}
            <ellipse cx="500" cy="300" rx="22" ry="15" fill="#c9a06a" stroke="#3a2e28" stroke-width="4" transform="rotate(-20 500 300)"/>
            <path id="${id}st" d="M500 290 C496 250 504 210 500 160" stroke="#5a8a4a" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>
            <path id="${id}l1" d="M500 180 C470 150 430 150 410 170 C440 190 475 195 500 180Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="4"/>
            <path id="${id}l2" d="M500 165 C530 130 575 128 595 150 C565 172 528 178 500 165Z" fill="#8fae8b" stroke="#3a2e28" stroke-width="4"/>
            <g id="${id}sp">${[[430, 110], [580, 90], [620, 190], [390, 200]].map(([x, y]) => `<path d="M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4}Z" fill="#f3c96b"/>`).join('')}</g>
            <text id="${id}q" x="500" y="200" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="56" fill="#8a847c">${esc(b.emptyText ?? '…')}</text></g></svg>
            <div class="st-tall">${S.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}${b.showText ? `<span id="${id}xs" style="color:#4f7a4b">${esc(b.showText)}</span>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-tall span',{opacity:0},0);tl.set('#${id}l1',{scale:0,svgOrigin:'500 180'},0);tl.set('#${id}l2',{scale:0,svgOrigin:'500 165'},0);tl.set('#${id}sp',{opacity:0},0);` + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          let pv = t + .3; const TS = S.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * 1.1)); pv = ti + .8; return ti; });
          TS.forEach((ti, i) => { code += `tl.to('#${id} .st-sdr${i}',{strokeDashoffset:0,duration:.9,ease:'power1.inOut',stagger:.1,immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'scribble' });
            if (S[i].text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .1)});`; const nx = S.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(TS[nx] - .05)});`; } });
          const tsw = b.showAt ? Math.max(pv, +R2(wordT(k, b.showAt, where))) : null;
          if (tsw !== null) { code += `tl.to('#${id}q',{opacity:0,duration:.3,immediateRender:false},${R2(tsw)});tl.to('#${id}st',{strokeDashoffset:0,duration:.7,ease:'power2.out',immediateRender:false},${R2(tsw)});`
              + `tl.to('#${id}l1',{scale:1,duration:.5,ease:'back.out(2.4)',immediateRender:false},${R2(tsw + .6)});tl.to('#${id}l2',{scale:1,duration:.5,ease:'back.out(2.4)',immediateRender:false},${R2(tsw + .8)});tl.fromTo('#${id}sp',{opacity:0,scale:.5,svgOrigin:'500 160'},{opacity:1,scale:1,duration:.5,immediateRender:false},${R2(tsw + 1)});tl.to('#${id}sp',{opacity:0,duration:.5,immediateRender:false},${R2(tsw + 2.2)});`;
            S.forEach((s, i) => { if (s.text) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(tsw)});`; });
            if (b.showText) code += `tl.fromTo('#${id}xs',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(tsw + .9)});`;
            sfx.push({ t: tsw, k: 'rise' }, { t: tsw + 1, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tsw ?? pv) + 1.8)});`;
          out(); break; }
        // hum: the constant noise you stopped hearing — a source (icon, default k:frigo) hums: a wavy sound line pulses with "bzzz"; stopAt = the line goes flat, "bzzz" fades (silence);
        // after (0–4) = the small sounds you can hear now, popping along the quiet line (text + icon), each with a tiny blip
        case 'hum': { const AF = (b.after || []).map(x => typeof x === 'string' ? { text: x } : x); if (AF.length > 4) throw new Error(`${where}: hum takes up to 4 after sounds`);
          const wv = 'M300 260 ' + Array.from({ length: 24 }, (_, i) => `Q${320 + i * 40} ${i % 2 ? 330 : 190} ${340 + i * 40} 260`).join(' ');
          box(`<div class="st-hm">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-hmw"><svg viewBox="0 0 1300 520" width="1300" height="520"><g filter="${P}">
            <path id="${id}w" d="${wv}" stroke="#c8553d" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <path id="${id}fl" d="M300 260 H1260" stroke="#8fae8b" stroke-width="6" stroke-linecap="round" opacity="0"/>
            ${AF.map((_, i) => { const x = 420 + i * 230; return `<path id="${id}b${i}" d="M${x - 40} 260 Q${x} 190 ${x + 40} 260" stroke="#4f7a4b" stroke-width="7" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>`; }).join('')}</g></svg>
            <div class="st-hms" id="${id}s">${iconSVG(ILLUS, b.icon ?? 'k:frigo', 260)}${b.source ? `<b>${esc(b.source)}</b>` : ''}</div>
            <div class="st-hmz" id="${id}z">${esc(b.text ?? 'bzzzzz')}</div>${b.quiet ? `<div class="st-hmq" id="${id}q">${esc(b.quiet)}</div>` : ''}
            ${AF.map((a, i) => `<div class="st-hma" id="${id}a${i}" style="left:${420 + i * 230}px">${a.icon ? iconSVG(ILLUS, a.icon, 110) : ''}<b>${esc(a.text)}</b></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}w',{svgOrigin:'780 260'},0);tl.set('#${id} .st-hma',{opacity:0,xPercent:-50},0);` + (b.quiet ? `tl.set('#${id}q',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}s`, t + .1, iconSVG(ILLUS, b.icon ?? 'k:frigo', 260));
          const ts = b.stopAt ? Math.max(t + 1, +R2(wordT(k, b.stopAt, where))) : null, he = (ts ?? (end ? +end : OUT)) - t;
          code += `tl.fromTo('#${id}w',{scaleY:.55,x:-10},{scaleY:1,x:10,duration:.22,yoyo:true,repeat:${Math.max(1, Math.floor(he / .22) - 2) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`
            + `tl.fromTo('#${id}z',{rotation:-2,x:-4},{rotation:2,x:4,duration:.09,yoyo:true,repeat:${Math.max(1, Math.floor(he / .09)) | 1},ease:'none',immediateRender:false},${R2(t)});tl.fromTo('#${id}s',{x:-3},{x:3,duration:.06,yoyo:true,repeat:${Math.max(1, Math.floor(he / .06)) | 1},ease:'none',immediateRender:false},${R2(t)});`;
          sfx.push({ t: t + .2, k: 'vibrate' });
          if (ts !== null) { code += `tl.to('#${id}w',{scaleY:.02,opacity:0,duration:.6,ease:'power2.out',immediateRender:false},${R2(ts)});tl.to('#${id}fl',{opacity:1,duration:.4,immediateRender:false},${R2(ts + .2)});tl.to('#${id}z',{opacity:0,scale:.6,duration:.5,immediateRender:false},${R2(ts)});`;
            if (b.quiet) code += `tl.fromTo('#${id}q',{opacity:0,y:12},{opacity:1,y:0,duration:.5,immediateRender:false},${R2(ts + .6)});`;
            sfx.push({ t: ts, k: 'tap' });
            let pv = ts + 1; AF.forEach((a, i) => { const ti = Math.max(pv, tAt(a, ts + 1.2 + i * .9)); pv = ti + .5;
              code += `tl.to('#${id}b${i}',{strokeDashoffset:0,duration:.4,ease:'power1.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}a${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti + .1)});`;
              if (a.icon) code += drawCode(`#${id}a${i}`, ti + .15, iconSVG(ILLUS, a.icon, 110)); sfx.push({ t: ti, k: 'tick' }); }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (ts ?? t) + 1.5)});`;
          out(); break; }
        // draft: write it, don't send it — a phone in a group chat (to = group name); msgs (0–2) = messages already there (the remark), then my reply types itself in the composer
        // letter by letter (text), the ➤ button pulses; saveAt = the text folds away into a "Brouillons" card beside the phone, ➤ greys out; reply = someone else's message lands, life goes on
        case 'draft': { const MS = (b.msgs || []).map(x => typeof x === 'string' ? { text: x } : x), TX = String(b.text ?? ''); if (!TX || MS.length > 2) throw new Error(`${where}: draft needs text and up to 2 msgs`);
          const RP = b.reply ? (typeof b.reply === 'string' ? { text: b.reply } : b.reply) : null; usesCaveat = true;
          box(`<div class="st-dr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-drw">
            <div class="st-drp"><div class="st-drh"><i></i><b>${esc(b.to ?? 'Le groupe')}</b></div><div class="st-drc">
              ${MS.map((m, i) => `<div class="st-drm" id="${id}m${i}">${m.who ? `<i>${esc(m.who)}</i>` : ''}${esc(m.text)}</div>`).join('')}
              ${RP ? `<div class="st-drm st-drr" id="${id}r">${RP.who ? `<i>${esc(RP.who)}</i>` : ''}${esc(RP.text)}</div>` : ''}</div>
              <div class="st-dri"><div class="st-drt" id="${id}t">${[...TX].map(ch => `<span>${esc(ch)}</span>`).join('')}</div><div class="st-drb" id="${id}b">➤</div></div></div>
            <div class="st-drd" id="${id}d"><i>${esc(b.folder ?? 'Brouillons')}</i>${iconSVG(ILLUS, 'k:mot', 90)}<b>${esc(TX.length > 44 ? TX.slice(0, 42).trimEnd() + '…' : TX)}</b></div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id}t span',{opacity:0},0);tl.set('#${id}d',{opacity:0},0);tl.set('#${id} .st-drm',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; MS.forEach((m, i) => { const ti = Math.max(pv, tAt(m, t + .3 + i * .8)); pv = ti + .4; code += `tl.fromTo('#${id}m${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          const ty = Math.max(pv + .2, tAt({ c: b.typeAt?.c, w: b.typeAt?.w }, pv + .4)), tsv = b.saveAt ? Math.max(ty + .8, +R2(wordT(k, b.saveAt, where))) : null;
          const typeD = Math.min(Math.max(.8, TX.length * .05), Math.max(.8, (tsv ?? ty + 3) - ty - .6));
          code += `tl.to('#${id}t span',{opacity:1,duration:.01,stagger:${R2(typeD / TX.length)},immediateRender:false},${R2(ty)});`;
          sfx.push(...Array.from({ length: Math.max(1, Math.floor(typeD / .25)) }, (_, i) => ({ t: ty + i * .25, k: 'tap' })));
          const pd = (tsv ?? (end ? +end : OUT)) - ty - typeD; if (pd > .4) code += `tl.fromTo('#${id}b',{scale:1},{scale:1.18,duration:.3,yoyo:true,repeat:${Math.max(1, Math.floor(pd / .3)) | 1},ease:'sine.inOut',immediateRender:false},${R2(ty + typeD)});`;
          if (tsv !== null) { code += `tl.to('#${id}t',{x:320,y:-120,scale:.3,opacity:0,duration:.6,ease:'power2.in',immediateRender:false},${R2(tsv)});tl.fromTo('#${id}d',{opacity:0,scale:.5,rotation:-8},{opacity:1,scale:1,rotation:-3,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tsv + .45)});tl.to('#${id}b',{backgroundColor:'#b9b2a8',duration:.3,immediateRender:false},${R2(tsv + .2)});`;
            code += drawCode(`#${id}d`, tsv + .55, iconSVG(ILLUS, 'k:mot', 90)); sfx.push({ t: tsv, k: 'paper' }, { t: tsv + .5, k: 'pop' }); }
          if (RP) { const tr = Math.max((tsv ?? ty + typeD) + .8, tAt(RP, (tsv ?? ty + typeD) + 1.4)); code += `tl.fromTo('#${id}r',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tr)});`; sfx.push({ t: tr, k: 'ding' }); pv = tr; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : Math.max(pv, tsv ?? 0) + 1.2)});`;
          out(); break; }
        // ---------- patience kit (2026-12-06, ep39 — be patient or stop waiting) ----------
        // seen: a chat on a phone — my messages (1–3, icon optional) pop in with a grey ✓; seenAt = "Vu" ✓✓ (blue); typing = the "…" bubble appears and
        // vanishes n times (nobody answers); wait = a little clock beside the phone, its hand turning all scene long + the time label;
        // reply = the other side's bubble finally lands (ding), reply.heart / heartAt = a ♥ reaction pops on my last message
        case 'seen': { const M = (b.msgs || []).map(x => typeof x === 'string' ? { text: x } : x); if (!M.length || M.length > 3) throw new Error(`${where}: seen needs 1–3 msgs`);
          const RP = b.reply ? (typeof b.reply === 'string' ? { text: b.reply } : b.reply) : null, TY = Math.max(0, Math.min(4, b.typing ?? 2)), who = b.to ?? 'Léa';
          const clock = `<svg viewBox="0 0 200 200" width="200" height="200"><g filter="${P}"><circle cx="100" cy="100" r="84" fill="#fffaf0" stroke="#3a2e28" stroke-width="8"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${R2(100 + Math.sin(a) * 66)} ${R2(100 - Math.cos(a) * 66)} L${R2(100 + Math.sin(a) * 74)} ${R2(100 - Math.cos(a) * 74)}" stroke="#3a2e28" stroke-width="${i % 3 ? 3 : 6}"/>`; }).join('')}</g>
            <path id="${id}hh" d="M100 100 L100 62" stroke="#3a2e28" stroke-width="9" stroke-linecap="round"/><path id="${id}hm" d="M100 100 L100 34" stroke="#b8552a" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="8" fill="#3a2e28"/></svg>`;
          box(`<div class="st-vu">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-vuw"><div class="st-vup"><div class="st-vuh"><span>${esc(who.slice(0, 1).toUpperCase())}</span><b>${esc(who)}</b></div>
            <div class="st-vul">${M.map((m, i) => `<div class="st-vum" id="${id}m${i}">${m.icon ? iconSVG(ILLUS, m.icon, 150) : ''}<b>${esc(m.text)}</b><i id="${id}k${i}">✓</i>${i === M.length - 1 ? `<u id="${id}h">♥</u>` : ''}</div>`).join('')}
            <em id="${id}v">${esc(b.seenText ?? 'Vu')} ✓✓</em><div class="st-vut" id="${id}t"><s></s><s></s><s></s></div>${RP ? `<div class="st-vur" id="${id}r">${esc(RP.text)}</div>` : ''}</div></div>
            ${b.wait ? `<div class="st-vuc" id="${id}c">${clock}<b>${esc(b.wait)}</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-vum',{opacity:0},0);tl.set('#${id}v',{opacity:0},0);tl.set('#${id}t',{opacity:0},0);tl.set('#${id}h',{opacity:0},0);` + (RP ? `tl.set('#${id}r',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TM = M.map((m, i) => { const ti = Math.max(pv, tAt(m, t + .4 + i * 1)); pv = ti + .5; return ti; });
          TM.forEach((ti, i) => { code += `tl.fromTo('#${id}m${i}',{opacity:0,y:24,scale:.8},{opacity:1,y:0,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; if (M[i].icon) code += drawCode(`#${id}m${i}`, ti + .1, iconSVG(ILLUS, M[i].icon, 150), .6); sfx.push({ t: ti, k: 'swish' }); });
          const tR = RP ? Math.max(pv + 1.5, tAt(RP, OUT - 2)) : null;
          const tS = Math.max(pv + .2, b.seenAt ? +R2(wordT(k, b.seenAt, where)) : pv + .8);
          code += `tl.to('#${id} .st-vum i',{opacity:0,duration:.15,immediateRender:false},${R2(tS)});tl.fromTo('#${id}v',{opacity:0,x:20},{opacity:1,x:0,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tS)});`; sfx.push({ t: tS, k: 'tick' });
          if (TY) { const t0 = tS + .7, t1 = (tR ?? (end ? +end : OUT) - .3), gap = (t1 - t0) / TY;
            if (gap > .7) for (let i = 0; i < TY; i++) { const a = t0 + i * gap, dd = Math.min(1.6, gap * .62);
              code += `tl.fromTo('#${id}t',{opacity:0,scale:.6},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(a)});tl.fromTo('#${id}t s',{y:0},{y:-10,duration:.2,yoyo:true,repeat:${Math.max(1, Math.round(dd / .2) - 1) | 1},stagger:.1,ease:'sine.inOut',immediateRender:false},${R2(a)});`
                + `tl.to('#${id}t',{opacity:0,duration:.2,immediateRender:false},${R2(a + dd)});`; sfx.push({ t: a, k: 'tap' }); } }
          if (b.wait) { const tc = t + .5, span = Math.max(1, (end ? +end : OUT) - tc);
            code += `tl.set('#${id}hm',{svgOrigin:'100 100'},0);tl.set('#${id}hh',{svgOrigin:'100 100'},0);tl.fromTo('#${id}c',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tc)});`
              + `tl.fromTo('#${id}hm',{rotation:0},{rotation:${Math.round(span / 1.5) * 360},duration:${R2(span)},ease:'none',immediateRender:false},${R2(tc)});tl.fromTo('#${id}hh',{rotation:0},{rotation:${Math.round(span / 1.5) * 30},duration:${R2(span)},ease:'none',immediateRender:false},${R2(tc)});`; sfx.push({ t: tc, k: 'pop' }); }
          if (RP) { code += `tl.to('#${id}t',{opacity:0,duration:.15,immediateRender:false},${R2(tR)});tl.fromTo('#${id}r',{opacity:0,x:-30,scale:.7},{opacity:1,x:0,scale:1,duration:.4,ease:'back.out(2.2)',immediateRender:false},${R2(tR)});`; sfx.push({ t: tR, k: 'ding' }); }
          const tH = b.heartAt ? +R2(wordT(k, b.heartAt, where)) : RP && RP.heart ? tR + .6 : null;
          if (tH !== null) { code += `tl.fromTo('#${id}h',{opacity:0,scale:.2},{opacity:1,scale:1,duration:.45,ease:'back.out(3)',immediateRender:false},${R2(tH)});`; sfx.push({ t: tH, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tR ?? tS) + 1)});`;
          out(); break; }
        // postpone: "le bon moment" — a row of month sheets (default 6), a yellow sticky note pinned on month `start` (default 1); each ask (1–4) = a question
        // bubble pops ("Quand ?") and the note un-pins and slides one month later (the sheet it left gets a grey "?"); endAt = the note slides off the last sheet,
        // dims, endText stamp ("Pas de date !")
        case 'postpone': { const MO = b.months || ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.'], A = (b.asks || []).map(x => typeof x === 'string' ? { text: x } : x), s0 = b.start ?? 1;
          if (MO.length < 3 || MO.length > 7 || !A.length || A.length > 4 || s0 + A.length > MO.length - 1) throw new Error(`${where}: postpone needs 3–7 months, 1–4 asks, start + asks ≤ months − 1`);
          const CW = MO.length > 6 ? 176 : 200, CX = MO.map((_, i) => R2(650 + (i - (MO.length - 1) / 2) * CW));
          const sheet = (m, i) => `<div class="st-pps" style="left:${CX[i]}px;width:${CW - 26}px;margin-left:${-(CW - 26) / 2}px"><b>${esc(m)}</b><div>${Array.from({ length: 20 }, () => '<i></i>').join('')}</div><em id="${id}q${i}">?</em></div>`;
          box(`<div class="st-pp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ppw">${MO.map(sheet).join('')}
            <div class="st-ppn" id="${id}n" style="left:${CX[s0]}px"><span></span>${esc(b.note ?? 'le bon moment')}</div>
            ${A.map((a, i) => `<div class="st-ppa" id="${id}a${i}" style="left:${CX[Math.min(MO.length - 1, s0 + i)]}px">${esc(a.text)}</div>`).join('')}
            ${b.endText ? `<div class="st-ppe" id="${id}e">${esc(b.endText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-pps em',{opacity:0},0);tl.set('#${id}n',{xPercent:-50,opacity:0},0);tl.set('#${id} .st-ppa',{xPercent:-50,opacity:0},0);` + (b.endText ? `tl.set('#${id}e',{xPercent:-50,opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}n',{opacity:0,y:-60,rotation:-12},{opacity:1,y:0,rotation:-4,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(t + .5)});`; sfx.push({ t: t + .5, k: 'paper' });
          let pv = t + 1.2, last = null; const TA = A.map((a, i) => { const ti = Math.max(pv, tAt(a, t + 1.4 + i * 1.6)); pv = ti + 1.1; return ti; });
          TA.forEach((ti, i) => { const to = s0 + i + 1, dx = R2(CX[to] - CX[s0]);
            if (last !== null) code += `tl.to('#${id}a${last}',{opacity:0,duration:.2,immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}a${i}',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.3,ease:'back.out(2.4)',immediateRender:false},${R2(ti)});`
              + `tl.to('#${id}n',{y:-40,rotation:6,duration:.2,ease:'power2.out',immediateRender:false},${R2(ti + .35)});tl.to('#${id}n',{x:${dx},duration:.5,ease:'power2.inOut',immediateRender:false},${R2(ti + .5)});tl.to('#${id}n',{y:0,rotation:-4,duration:.2,ease:'power2.in',immediateRender:false},${R2(ti + 1)});`
              + `tl.fromTo('#${id}q${to - 1}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti + .8)});`;
            last = i; sfx.push({ t: ti, k: 'pop' }, { t: ti + .5, k: 'swish' }); });
          if (b.endAt) { const te = Math.max(pv + .2, +R2(wordT(k, b.endAt, where))), dx = R2(CX[MO.length - 1] - CX[s0] + CW * .9);
            code += (last !== null ? `tl.to('#${id}a${last}',{opacity:0,duration:.2,immediateRender:false},${R2(te)});` : '') + `tl.to('#${id}n',{x:${dx},y:60,rotation:24,opacity:.35,duration:.8,ease:'power2.in',immediateRender:false},${R2(te)});`;
            if (b.endText) code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-10},{opacity:1,scale:1,rotation:-4,duration:.3,ease:'power3.in',immediateRender:false},${R2(te + .8)});`;
            sfx.push({ t: te, k: 'whoosh' }); if (b.endText) sfx.push({ t: te + 1.05, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // loop: "ça évolue ou ça tourne en rond ?" — left: a dot laps a circle back to the same flag, the counter ×n climbs (loopTag);
        // right: a rising path is drawn step by step, each step (1–4) lights a milestone + its label (growTag). Both run together.
        case 'loop': { const S = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!S.length || S.length > 4) throw new Error(`${where}: loop needs 1–4 steps`);
          const n = S.length, PX = S.map((_, i) => R2(90 + (i + 1) * 460 / n)), PY = S.map((_, i) => R2(400 - (i + 1) * 300 / n));
          let d = 'M90 400'; S.forEach((_, i) => { const x0 = i ? +PX[i - 1] : 90, y0 = i ? +PY[i - 1] : 400; d += ` Q${R2((x0 + +PX[i]) / 2 + 30)} ${R2((y0 + +PY[i]) / 2 + 40)} ${PX[i]} ${PY[i]}`; });
          const span = Math.max(2, (end ? +end : OUT) - t - .6), laps = Math.max(1, Math.min(6, Math.floor(span / 2.4)));
          box(`<div class="st-sl">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-slw">
            <div class="st-slp l"><svg viewBox="0 0 420 420" width="420" height="420"><g filter="${P}"><circle cx="210" cy="220" r="150" fill="none" stroke="#c8553d" stroke-width="8" stroke-dasharray="18 14"/><path d="M210 70 V22 L250 34 L210 46" fill="#c8553d" stroke="#3a2e28" stroke-width="4"/></g>
              <g id="${id}o"><circle cx="210" cy="70" r="20" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/></g></svg><div class="st-sln">${Array.from({ length: laps }, (_, i) => `<b id="${id}n${i}">×${i + 1}</b>`).join('')}</div><em>${esc(b.loopTag ?? 'on tourne en rond')}</em></div>
            <div class="st-slp r"><svg viewBox="0 0 640 440" width="640" height="440"><g filter="${P}"><path d="${d}" pathLength="1" fill="none" stroke="#e7dcc6" stroke-width="12" stroke-linecap="round"/>
              <path id="${id}p" d="${d}" pathLength="1" fill="none" stroke="#4f7a4b" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/><circle cx="90" cy="400" r="14" fill="#4f7a4b" stroke="#3a2e28" stroke-width="4"/>
              ${S.map((_, i) => `<g id="${id}d${i}"><circle cx="${PX[i]}" cy="${PY[i]}" r="20" fill="#8fae8b" stroke="#3a2e28" stroke-width="5"/><path d="M${+PX[i] - 8} ${PY[i]} l6 7 l11 -13" stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}</g></svg>
              ${S.map((s, i) => `<div class="st-slt" id="${id}t${i}" style="left:${R2(+PX[i] - 20)}px;top:${R2(+PY[i] - 12)}px">${esc(s.text)}</div>`).join('')}<em>${esc(b.growTag ?? 'ça avance… lentement')}</em></div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-sln b',{opacity:0},0);tl.set('#${id} .st-slt',{opacity:0,xPercent:-100,yPercent:-100},0);tl.set('#${id}o',{svgOrigin:'210 220'},0);` + S.map((_, i) => `tl.set('#${id}d${i}',{opacity:0},0);`).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const lap = span / laps;
          code += `tl.fromTo('#${id}o',{rotation:0},{rotation:${laps * 360},duration:${R2(span)},ease:'none',immediateRender:false},${R2(t + .5)});`;
          for (let i = 0; i < laps; i++) { const tl0 = t + .5 + (i + 1) * lap; code += (i ? `tl.set('#${id}n${i - 1}',{opacity:0},${R2(tl0)});` : '') + `tl.fromTo('#${id}n${i}',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(tl0)});`; sfx.push({ t: tl0, k: 'tick' }); }
          let pv = t + .6; const TS = S.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .8 + i * 1.6)); pv = ti + .7; return ti; });
          TS.forEach((ti, i) => { code += `tl.to('#${id}p',{strokeDashoffset:${R2(1 - (i + 1) / n)},duration:.6,ease:'power1.inOut',immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}d${i}',{opacity:0,scale:.3},{opacity:1,scale:1,svgOrigin:'${PX[i]} ${PY[i]}',duration:.35,ease:'back.out(2.6)',immediateRender:false},${R2(ti + .55)});tl.fromTo('#${id}t${i}',{opacity:0,y:12},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .6)});`;
            sfx.push({ t: ti, k: 'scribble' }, { t: ti + .55, k: 'pop' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // circles: "ce qui dépend de moi" — two rings: inner (green) = it depends on me, outer (grey, dashed) = it doesn't; items (2–7) drop from above
        // into their zone (in: true → inner, max 3; otherwise outer, max 4); doneAt = inner ring pulses, outer items dim, doneText stamp ("J'ai fait ma part ✓")
        case 'circles': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x), NI = IT.filter(x => x.in).length;
          if (IT.length < 2 || IT.length > 7 || NI > 3 || IT.length - NI > 4) throw new Error(`${where}: circles needs 2–7 items (≤ 3 in, ≤ 4 out)`);
          const INP = [[650, 290], [650, 352], [650, 414]], OUTP = [[300, 190], [1000, 190], [300, 470], [1000, 470]]; let ii = 0, oi = 0;
          const POS = IT.map(x => x.in ? INP[ii++] : OUTP[oi++]);
          box(`<div class="st-ci">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ciw"><svg class="st-cis" viewBox="0 0 1300 600" width="1300" height="600"><g filter="${P}"><circle cx="650" cy="330" r="260" fill="#ece4d4" stroke="#8a7a62" stroke-width="6" stroke-dasharray="20 14"/>
              <circle id="${id}c" cx="650" cy="330" r="160" fill="#dce8d6" stroke="#4f7a4b" stroke-width="8"/></g></svg>
            <div class="st-cil o">${esc(b.outer ?? 'ne dépend pas de moi')}</div><div class="st-cil i">${esc(b.inner ?? 'dépend de moi')}</div>
            ${IT.map((x, i) => `<div class="st-cit ${x.in ? 'i' : 'o'}" id="${id}i${i}" style="left:${POS[i][0]}px;top:${POS[i][1]}px">${esc(x.text)}</div>`).join('')}
            ${b.doneText ? `<div class="st-cid" id="${id}d">${esc(b.doneText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-cit',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}c',{svgOrigin:'650 330'},0);` + (b.doneText ? `tl.set('#${id}d',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .5; const TI = IT.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .6 + i * 1.1)); pv = ti + .55; return ti; });
          TI.forEach((ti, i) => { code += `tl.fromTo('#${id}i${i}',{opacity:0,y:-260,rotation:${i % 2 ? 10 : -10}},{opacity:1,y:0,rotation:${i % 2 ? 2 : -2},duration:.55,ease:'bounce.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti + .3, k: IT[i].in ? 'pop' : 'thud' }); });
          if (b.doneAt) { const td = Math.max(pv + .2, +R2(wordT(k, b.doneAt, where)));
            code += `tl.to('#${id} .st-cit.o',{opacity:.35,duration:.4,immediateRender:false},${R2(td)});tl.fromTo('#${id}c',{scale:1},{scale:1.08,duration:.3,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(td)});`;
            if (b.doneText) code += `tl.fromTo('#${id}d',{opacity:0,scale:2.2,rotation:-8},{opacity:1,scale:1,rotation:-3,duration:.3,ease:'power3.in',immediateRender:false},${R2(td + .5)});`;
            sfx.push({ t: td, k: 'ding' }); if (b.doneText) sfx.push({ t: td + .75, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // doors: "toutes les possibilités ouvertes dans ma tête" — 2–5 doors, all ajar with warm light (headTag, handwritten); realAt = the tag turns into realTag
        // and the doors marked closed: true slam shut one by one (thud + shake, light off); the doors still open glow
        case 'doors': { const DR = (b.doors || []).map(x => typeof x === 'string' ? { text: x } : x); if (DR.length < 2 || DR.length > 5) throw new Error(`${where}: doors needs 2–5 doors`);
          const GW = DR.length > 4 ? 240 : 280, DX = DR.map((_, i) => R2(650 + (i - (DR.length - 1) / 2) * GW));
          const door = (x, i) => `<div class="st-dog" id="${id}g${i}" style="left:${DX[i]}px"><svg viewBox="0 0 200 320" width="200" height="320"><g filter="${P}"><rect x="14" y="14" width="172" height="296" fill="#3a2e28"/>
              <rect id="${id}w${i}" x="26" y="26" width="148" height="284" fill="#f8d77a"/><path id="${id}r${i}" d="M100 310 L40 310 L-20 330 H220 Z" fill="#f8d77a" opacity=".55"/>
              <g id="${id}p${i}"><rect x="26" y="26" width="148" height="284" fill="${['#b8552a', '#5b7398', '#4f7a4b', '#8b5e83', '#c9a24a'][i]}" stroke="#3a2e28" stroke-width="6"/><rect x="48" y="50" width="104" height="96" rx="6" fill="none" stroke="#3a2e28" stroke-width="4" opacity=".5"/><rect x="48" y="170" width="104" height="110" rx="6" fill="none" stroke="#3a2e28" stroke-width="4" opacity=".5"/><circle cx="150" cy="168" r="9" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/></g>
              <rect x="14" y="14" width="172" height="296" fill="none" stroke="#3a2e28" stroke-width="8"/></g></svg><b>${esc(x.text)}</b></div>`;
          box(`<div class="st-do">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-dow"><div class="st-dot" id="${id}h">${esc(b.headTag ?? 'dans ma tête')}</div><div class="st-dot r" id="${id}rt">${esc(b.realTag ?? 'dans la réalité')}</div>${DR.map(door).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true;
          popIn(); code += `tl.set('#${id} .st-dog',{opacity:0,xPercent:-50},0);tl.set('#${id} .st-dot',{xPercent:-50},0);tl.set('#${id}rt',{opacity:0},0);` + DR.map((_, i) => `tl.set('#${id}p${i}',{svgOrigin:'26 168',scaleX:.22,skewY:-6},0);`).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TD = DR.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .4 + i * .5)); pv = ti + .3; return ti; });
          TD.forEach((ti, i) => { code += `tl.fromTo('#${id}g${i}',{opacity:0,y:30},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (b.realAt) { const tr = Math.max(pv + .3, +R2(wordT(k, b.realAt, where)));
            code += `tl.to('#${id}h',{opacity:0,y:-20,duration:.3,immediateRender:false},${R2(tr)});tl.fromTo('#${id}rt',{opacity:0,y:20},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(tr + .2)});`;
            let j = 0; DR.forEach((x, i) => { if (!x.closed) { code += `tl.fromTo('#${id}w${i}',{fill:'#f8d77a'},{fill:'#ffe9a8',duration:.4,yoyo:true,repeat:3,immediateRender:false},${R2(tr + .6)});`; return; }
              const ts = tr + .6 + j++ * .45;
              code += `tl.to('#${id}p${i}',{scaleX:1,skewY:0,duration:.28,ease:'power3.in',immediateRender:false},${R2(ts)});tl.to(['#${id}w${i}','#${id}r${i}'],{opacity:0,duration:.1,immediateRender:false},${R2(ts + .28)});`
                + `tl.fromTo('#${id}g${i}',{x:0},{x:6,duration:.05,yoyo:true,repeat:5,immediateRender:false},${R2(ts + .28)});tl.to('#${id}g${i} b',{opacity:.45,duration:.3,immediateRender:false},${R2(ts + .3)});`;
              sfx.push({ t: ts + .28, k: 'thud' }); });
            sfx.push({ t: tr, k: 'swish' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // ---------- belle vie kit (2026-12-07, ep41 — what makes a good life) ----------
        // cheque: a big cheque slides in (amount, to, from); conds (0–4) = fine-print conditions stamped one by one under it (red ✱, the cheque
        // shakes a little each time); voidAt = a red stroke slashes the cheque, it greys + voidText stamp ("Non merci")
        case 'cheque': { const CD = (b.conds || []).map(x => typeof x === 'string' ? { text: x } : x); if (CD.length > 4) throw new Error(`${where}: cheque needs 0–4 conds`);
          box(`<div class="st-cq">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-cqw"><div class="st-cqc" id="${id}c"><div class="st-cqh"><b>${esc(b.bank ?? 'Banque de la Vie')}</b><i>${esc(b.date ?? 'demain')}</i></div>
              <div class="st-cql">Payez contre ce chèque<u>${esc(b.to ?? 'Mathieu')}</u></div><div class="st-cqa" id="${id}a">${esc(b.amount ?? '5 000 000 €')}</div>
              <div class="st-cqs">${esc(b.from ?? 'Léa')}</div><svg class="st-cqx" viewBox="0 0 900 320" width="900" height="320"><path id="${id}x" d="M40 280 C260 200 560 120 860 40" pathLength="1" fill="none" stroke="#c8553d" stroke-width="16" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg></div>
            <div class="st-cqk">${CD.map((x, i) => `<p id="${id}k${i}"><s>✱</s>${esc(x.text)}</p>`).join('')}</div>${b.voidText ? `<div class="st-cqv" id="${id}v">${esc(b.voidText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          code += `tl.fromTo('#${id}',{opacity:0,x:-260,rotation:-6},{opacity:1,x:0,rotation:0,duration:.55,ease:'back.out(1.6)',immediateRender:false},${R2(t)});tl.set('#${id} .st-cqk p',{opacity:0},0);` + (b.voidText ? `tl.set('#${id}v',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}a',{scale:.4,opacity:0},{scale:1,opacity:1,duration:.45,ease:'back.out(3)',immediateRender:false},${R2(t + .5)});`; sfx.push({ t, k: 'swish' }, { t: t + .5, k: 'coin' });
          let pv = t + 1.1; CD.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + 1.2 + i * 1.2)); pv = ti + .5;
            code += `tl.fromTo('#${id}k${i}',{opacity:0,x:-30},{opacity:1,x:0,duration:.3,ease:'power2.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}c',{rotation:0},{rotation:${i % 2 ? 1.2 : -1.2},duration:.08,yoyo:true,repeat:3,immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'stamp' }); });
          if (b.voidAt) { const tv = Math.max(pv + .2, +R2(wordT(k, b.voidAt, where)));
            code += `tl.to('#${id}x',{strokeDashoffset:0,duration:.35,ease:'power2.in',immediateRender:false},${R2(tv)});tl.to('#${id}c',{opacity:.55,duration:.4,immediateRender:false},${R2(tv + .35)});`;
            if (b.voidText) code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-12},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv + .45)});`;
            sfx.push({ t: tv, k: 'scribble' }); if (b.voidText) sfx.push({ t: tv + .7, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // payslip: a payslip ("Bulletin de paie") — rows (1–5) slide in, each with its value; missing = a dashed row written by hand with a blinking "?"
        // value (what the payslip doesn't count: les soirées agréables, le temps libre…)
        case 'payslip': { const RW = (b.rows || []).map(x => typeof x === 'string' ? { text: x } : x); if (!RW.length || RW.length > 5) throw new Error(`${where}: payslip needs 1–5 rows`);
          const MS = b.missing ? (typeof b.missing === 'string' ? { text: b.missing } : b.missing) : null;
          box(`<div class="st-ps">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-psp"><div class="st-psh"><b>${esc(b.head ?? 'Bulletin de paie')}</b><i>${esc(b.month ?? 'ce mois-ci')}</i></div>
              ${RW.map((r, i) => `<div class="st-psr" id="${id}r${i}"><span>${esc(r.text)}</span><b>${esc(r.v ?? '')}</b></div>`).join('')}
              ${MS ? `<div class="st-psr m" id="${id}m"><span>${esc(MS.text)}</span><b id="${id}q">${esc(MS.v ?? '?')}</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (MS) usesCaveat = true;
          popIn(); code += `tl.set('#${id} .st-psr',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; RW.forEach((r, i) => { const ti = Math.max(pv, tAt(r, t + .5 + i * .6)); pv = ti + .35;
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:40},{opacity:1,x:0,duration:.3,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'tick' }); });
          if (MS) { const tm = Math.max(pv + .4, tAt(MS, pv + 1));
            code += `tl.fromTo('#${id}m',{opacity:0,scale:.8},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tm)});tl.fromTo('#${id}q',{opacity:1},{opacity:.2,duration:.35,yoyo:true,repeat:7,ease:'sine.inOut',immediateRender:false},${R2(tm + .5)});`; sfx.push({ t: tm, k: 'scribble' }); pv = tm; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // daybars: 1–3 horizontal bars of a day (from `from` h to `to` h, default 7 → 23); each bar's segments [{h, text, color?}] grow one after the other
        // (labels inside, or above if narrow); a bar shows when its c/w is said. Compare days, commutes, how time is spent.
        case 'daybars': { const BR = (b.bars || []).map(x => ({ ...x, segs: (x.segs || []).map(s => typeof s === 'number' ? { h: s } : s) })); if (!BR.length || BR.length > 3 || BR.some(x => !x.segs.length || x.segs.length > 5)) throw new Error(`${where}: daybars needs 1–3 bars of 1–5 segs`);
          const H0 = b.from ?? 7, H1 = b.to ?? 23, W = 1000, sc = W / (H1 - H0), COL = ['#d9774b', '#8fae8b', '#f3c96b', '#5b7398', '#c49ac0'];
          BR.forEach((x, i) => { const tot = x.segs.reduce((a, s) => a + s.h, 0); if (tot > H1 - H0 + 1e-6) throw new Error(`${where}: daybars bar ${i} has ${tot} h > ${H1 - H0}`); });
          box(`<div class="st-db">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-dbw"><div class="st-dbh">${Array.from({ length: H1 - H0 + 1 }, (_, h) => (h % 2 ? '' : `<i style="left:${R2(h * sc)}px">${H0 + h} h</i>`)).join('')}</div>
              ${BR.map((x, i) => { let acc = 0; return `<div class="st-dbr" id="${id}b${i}"><em>${esc(x.label ?? '')}</em><div class="st-dbt">${x.segs.map((s, j) => { const l = acc * sc, w = s.h * sc; acc += s.h;
                return `<div class="st-dbs${w < 150 ? ' n' : ''}" id="${id}s${i}_${j}" style="left:${R2(l)}px;width:${R2(w)}px;background:${s.color ?? COL[j % 5]}"><b>${esc(s.text ?? '')}</b></div>`; }).join('')}</div></div>`; }).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-dbr',{opacity:0},0);tl.set('#${id} .st-dbs',{scaleX:0,transformOrigin:'0% 50%'},0);tl.set('#${id} .st-dbs b',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; BR.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .5 + i * 2)); code += `tl.fromTo('#${id}b${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' });
            let ts = ti + .3; x.segs.forEach((s, j) => { const tj = Math.max(ts, s.c !== undefined || s.w !== undefined ? tAt(s, ts) : ts), dd = Math.min(.9, .25 + s.h * .08);
              code += `tl.to('#${id}s${i}_${j}',{scaleX:1,duration:${R2(dd)},ease:'power2.out',immediateRender:false},${R2(tj)});tl.to('#${id}s${i}_${j} b',{opacity:1,duration:.25,immediateRender:false},${R2(tj + dd * .6)});`; ts = tj + dd; sfx.push({ t: tj, k: 'swish' }); });
            pv = ts + .3; });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .5)});`;
          out(); break; }
        // web: "tisser des liens" — a centre (icon + label) and 1–6 nodes (icon?, text) that pop in around it; each new node gets a thread drawn from the
        // centre, and a lighter thread to the previous node, so the web is woven little by little
        case 'web': { const ND = (b.nodes || []).map(x => typeof x === 'string' ? { text: x } : x); if (!ND.length || ND.length > 6) throw new Error(`${where}: web needs 1–6 nodes`);
          const CX = 650, CY = 290, RX = 470, RY = 215, n = ND.length, A = ND.map((_, i) => -Math.PI / 2 + Math.PI * 2 * (i + .5) / Math.max(n, 3) + (n < 3 ? Math.PI / 2 : 0));
          const PT = A.map(a => [R2(CX + Math.cos(a) * RX), R2(CY + Math.sin(a) * RY)]), C = b.center || { icon: 'x:e-happy', label: 'moi' };
          box(`<div class="st-wb">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-wbw"><svg class="st-wbs" viewBox="0 0 1300 580" width="1300" height="580"><g filter="${P}">
              ${PT.map((p, i) => `<path id="${id}t${i}" d="M${CX} ${CY} Q${R2((CX + +p[0]) / 2 + (i % 2 ? 40 : -40))} ${R2((CY + +p[1]) / 2 - 30)} ${p[0]} ${p[1]}" pathLength="1" fill="none" stroke="#b8552a" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join('')}
              ${PT.map((p, i) => i ? `<path id="${id}u${i}" d="M${PT[i - 1][0]} ${PT[i - 1][1]} L${p[0]} ${p[1]}" pathLength="1" fill="none" stroke="#d9a07c" stroke-width="4" stroke-dasharray="1 1" stroke-dashoffset="1"/>` : '').join('')}</g></svg>
              <div class="st-wbc" id="${id}c" style="left:${CX}px;top:${CY}px">${iconSVG(ILLUS, C.icon, 150)}${C.label ? `<b>${esc(C.label)}</b>` : ''}</div>
              ${ND.map((x, i) => `<div class="st-wbn" id="${id}n${i}" style="left:${PT[i][0]}px;top:${PT[i][1]}px">${x.icon ? iconSVG(ILLUS, x.icon, 120) : ''}<b>${esc(x.text)}</b></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-wbn',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}c',{xPercent:-50,yPercent:-50},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '') + drawCode(`#${id}c`, t + .2, iconSVG(ILLUS, C.icon, 150), .6);
          let pv = t + .8; ND.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .9 + i * 1)); pv = ti + .6;
            code += `tl.to('#${id}t${i}',{strokeDashoffset:0,duration:.5,ease:'power1.inOut',immediateRender:false},${R2(ti)});tl.fromTo('#${id}n${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2.2)',immediateRender:false},${R2(ti + .4)});`;
            if (i) code += `tl.to('#${id}u${i}',{strokeDashoffset:0,duration:.4,ease:'none',immediateRender:false},${R2(ti + .6)});`;
            if (x.icon) code += drawCode(`#${id}n${i}`, ti + .5, iconSVG(ILLUS, x.icon, 120), .6); sfx.push({ t: ti, k: 'scribble' }, { t: ti + .4, k: 'pop' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // ---------- voie kit (2026-12-10, ep42 — how to find your purpose) ----------
        // metro: line map, the train hops to each station at its word; change = junction badge + second line drawn downwards, train follows it
        case 'metro': { const ST = (b.stations || []).map(x => typeof x === 'string' ? { text: x } : x); if (ST.length < 2 || ST.length > 6) throw new Error(`${where}: metro needs 2–6 stations`);
          const CH = b.change ? { ...b.change, stations: (b.change.stations || []).map(x => typeof x === 'string' ? { text: x } : x) } : null;
          if (CH && (CH.at < 0 || CH.at >= ST.length || !CH.stations.length || CH.stations.length > 3)) throw new Error(`${where}: metro change needs at (station index) + 1–3 stations`);
          const col = b.color ?? '#d9a03a', col2 = CH ? (CH.color ?? '#4f7a4b') : '', Y = 170, X0 = 150, X1 = !CH ? 1220 : CH.at === ST.length - 1 ? 720 : 1180;
          const SX = ST.map((_, i) => R2(X0 + i * (X1 - X0) / (ST.length - 1)));
          const JX = CH ? +SX[CH.at] : 0, Y2 = 430, C0 = JX + 120, C1 = Math.max(JX + 340, 1220), CX = CH ? CH.stations.map((_, i) => R2(CH.stations.length === 1 ? (C0 + C1) / 2 : C0 + 60 + i * (C1 - C0 - 60) / (CH.stations.length - 1))) : [];
          const d2 = CH ? `M${JX} ${Y} Q${JX} ${Y2} ${C0} ${Y2} L${C1} ${Y2}` : '';
          box(`<div class="st-mt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-mtw"><svg viewBox="0 0 1300 520" width="1300" height="520"><g filter="${P}">
              <path d="M${X0 - 60} ${Y} H${R2(X1 + 40)}" stroke="${col}" stroke-width="22" stroke-linecap="round" fill="none"/>
              <circle cx="${X0 - 100}" cy="${Y}" r="40" fill="${col}" stroke="#3a2e28" stroke-width="5"/><text x="${X0 - 100}" y="${Y + 17}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="48" fill="#fffaf0">${esc(b.line ?? '4')}</text>
              ${CH ? `<path id="${id}p" d="${d2}" pathLength="1" fill="none" stroke="${col2}" stroke-width="22" stroke-linecap="round" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>
              <g id="${id}b2"><circle cx="${C1 + 60}" cy="${Y2}" r="34" fill="${col2}" stroke="#3a2e28" stroke-width="5"/><text x="${C1 + 60}" y="${Y2 + 15}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="40" fill="#fffaf0">${esc(CH.line ?? '1')}</text></g>` : ''}
              ${SX.map((x, i) => `<circle id="${id}s${i}" cx="${x}" cy="${Y}" r="20" fill="#fffaf0" stroke="#3a2e28" stroke-width="6"/>`).join('')}
              ${CX.map((x, i) => `<circle id="${id}c${i}" cx="${x}" cy="${Y2}" r="20" fill="#fffaf0" stroke="#3a2e28" stroke-width="6"/>`).join('')}
              <g id="${id}tr"><rect x="-34" y="-24" width="68" height="48" rx="14" fill="#c8553d" stroke="#3a2e28" stroke-width="5"/><rect x="-22" y="-14" width="18" height="14" rx="3" fill="#fffaf0"/><rect x="4" y="-14" width="18" height="14" rx="3" fill="#fffaf0"/></g></g></svg>
              ${ST.map((s, i) => `<div class="st-mtl" id="${id}l${i}" style="left:${SX[i]}px;top:${Y - 92}px">${esc(s.text)}</div>`).join('')}
              ${CH ? CH.stations.map((s, i) => `<div class="st-mtl g" id="${id}m${i}" style="left:${CX[i]}px;top:${Y2 + 40}px">${esc(s.text)}</div>`).join('') + `<div class="st-mtc" id="${id}x" style="left:${JX}px;top:${Y + 44}px">${esc(CH.text ?? 'Changement')}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-mtl,#${id}x',{opacity:0,xPercent:-50},0);tl.set('#${id}tr',{x:${X0 - 100},y:${Y}},0);` + (CH ? `tl.set('#${id}b2',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .5; const TS = ST.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .6 + i * 1.1)); pv = ti + .6; return ti; });
          TS.forEach((ti, i) => { code += `tl.to('#${id}tr',{x:${SX[i]},y:${Y},duration:.55,ease:'power2.inOut',immediateRender:false},${R2(ti)});tl.fromTo('#${id}s${i}',{attr:{fill:'#fffaf0'}},{attr:{fill:'${col}'},duration:.2,immediateRender:false},${R2(ti + .5)});`
            + `tl.fromTo('#${id}l${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .45)});`; sfx.push({ t: ti + .5, k: 'pop' }); });
          if (CH) { const tc = Math.max(pv, tAt(CH, pv + .4)); pv = tc + .8;
            code += `tl.fromTo('#${id}x',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tc)});tl.to('#${id}p',{strokeDashoffset:0,duration:.9,ease:'power1.inOut',immediateRender:false},${R2(tc + .2)});tl.fromTo('#${id}b2',{opacity:0,scale:.3},{opacity:1,scale:1,svgOrigin:'${C1 + 60} ${Y2}',duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(tc + .9)});`;
            sfx.push({ t: tc, k: 'stamp' }, { t: tc + .2, k: 'scribble' });
            CH.stations.forEach((s, i) => { const ti = Math.max(pv, tAt(s, pv + .3)); pv = ti + .7;
              const path = i ? `{x:${CX[i]},y:${Y2}}` : null;
              code += i ? `tl.to('#${id}tr',${path.replace('}', ",duration:.55,ease:'power2.inOut',immediateRender:false}")},${R2(ti)});`
                : `tl.to('#${id}tr',{keyframes:[{x:${JX},y:${R2(Y + 150)},duration:.3},{x:${R2(JX + 50)},y:${Y2},duration:.25},{x:${CX[0]},y:${Y2},duration:.35}],ease:'none',immediateRender:false},${R2(ti)});`;
              const ta = ti + (i ? .5 : .85);
              code += `tl.fromTo('#${id}c${i}',{attr:{fill:'#fffaf0'}},{attr:{fill:'${col2}'},duration:.2,immediateRender:false},${R2(ta)});tl.fromTo('#${id}m${i}',{opacity:0,y:-14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ta - .05)});`; sfx.push({ t: ta, k: 'pop' }); }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // cone: orange traffic cone drops + wobbles next to striped roadworks; a card with handwritten lines (one per word); sign = arrow board swings in
        case 'cone': { const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x); if (L.length > 4) throw new Error(`${where}: cone takes 0–4 lines`);
          const SG = b.sign ? (typeof b.sign === 'string' ? { text: b.sign } : b.sign) : null;
          box(`<div class="st-cn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-cnw"${b.gap ? ` style="gap:${+b.gap}px"` : ''}>
            <svg class="st-cns" viewBox="0 0 560 560" width="560" height="560"><g filter="${P}">
              <g id="${id}bar"><rect x="20" y="380" width="520" height="54" rx="8" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${40 + i * 86} 380 l40 0 l-30 54 l-40 0Z" fill="#c8553d"/>`).join('')}<rect x="60" y="434" width="16" height="90" fill="#8a7a62"/><rect x="484" y="434" width="16" height="90" fill="#8a7a62"/></g>
              <g id="${id}k"><ellipse cx="280" cy="520" rx="150" ry="22" fill="rgba(58,46,40,.18)"/><path d="M150 500 H410 L396 528 H164Z" fill="#e0662b" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/>
                <path d="M248 120 Q280 96 312 120 L388 500 H172Z" fill="#f08a3c" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M226 250 H334 L350 330 H210Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><path d="M200 400 H360 L374 460 H186Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/></g></g></svg>
            <div class="st-cnc" id="${id}c"><b>${esc(b.head ?? 'Résultat du test')}</b>${L.map((x, i) => `<p id="${id}t${i}">${esc(x.text)}</p>`).join('')}</div>
            ${SG ? `<div class="st-cng" id="${id}g">${esc(SG.text)} <span>➜</span></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-cnc p',{opacity:0},0);tl.set('#${id}k',{svgOrigin:'280 528'},0);` + (SG ? `tl.set('#${id}g',{opacity:0,transformOrigin:'50% 0%'},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}k',{y:-420,rotation:0},{y:0,duration:.45,ease:'power2.in',immediateRender:false},${R2(t + .2)});tl.to('#${id}k',{keyframes:[{rotation:-7,duration:.14},{rotation:5,duration:.16},{rotation:-3,duration:.16},{rotation:0,duration:.2}],immediateRender:false},${R2(t + .65)});`;
          sfx.push({ t: t + .65, k: 'thud' });
          let pv = t + 1; L.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + 1.1 + i * 1.4)); pv = ti + .7;
            code += `tl.fromTo('#${id}t${i}',{opacity:0,x:-20},{opacity:1,x:0,duration:.45,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'scribble' }); });
          if (SG) { const tg = Math.max(pv, tAt(SG, pv + .4)); pv = tg + .6;
            code += `tl.fromTo('#${id}g',{opacity:0,rotation:-25},{opacity:1,rotation:0,duration:.6,ease:'elastic.out(1,.45)',immediateRender:false},${R2(tg)});tl.to('#${id}g span',{x:14,duration:.35,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(tg + .6)});`; sfx.push({ t: tg, k: 'pop' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // ---------- growth kit (2026-12-10, ep43 — build a growth mindset) ----------
        // yet: « pas encore » — a sentence card "Je ne sais pas ___ faire ça." with a padlock; yetAt = the words part, a caret is drawn and the word
        // ("encore") drops into the gap (yellow), the padlock springs open, the sentence darkens; more = extra sentences (string "avant|après" or
        // {before, after, c?, w?}) arriving with the word already in; yesText = stamp
        case 'yet': { const MO = (b.more || []).map(x => typeof x === 'string' ? { before: x.split('|')[0], after: x.split('|')[1] ?? '' } : x); if (MO.length > 3) throw new Error(`${where}: yet takes ≤ 3 more`);
          const S = [{ before: b.before ?? 'Je ne sais pas', after: b.after ?? 'faire ça.' }, ...MO], WD = b.word ?? 'encore', GW = i => Math.round([...WD].length * (i ? 24 : 33) + (i ? 28 : 36)); usesCaveat = true;
          const lock = `<svg viewBox="0 0 120 150" width="92" height="115"><g filter="${P}"><path id="${id}sh" d="M32 72 V46 a28 28 0 0 1 56 0 V72" fill="none" stroke="#3a2e28" stroke-width="12" stroke-linecap="round"/><rect x="14" y="66" width="92" height="76" rx="14" fill="#f3c96b" stroke="#3a2e28" stroke-width="7"/><circle cx="60" cy="96" r="10" fill="#3a2e28"/><path d="M60 98 v20" stroke="#3a2e28" stroke-width="8" stroke-linecap="round"/></g></svg>`;
          box(`<div class="st-yt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ytl">${S.map((s, i) => `<div class="st-yts${i ? ' m' : ''}" id="${id}s${i}"><span>${esc(s.before)}</span><span class="st-ytg" id="${id}g${i}" style="width:${GW(i)}px"><i>^</i><b>${esc(WD)}</b></span><span>${esc(s.after)}</span>${i ? '' : `<em>${lock}</em>`}</div>`).join('')}</div>
            ${b.yesText ? `<div class="st-gkv" id="${id}v">${esc(b.yesText)}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}g0',{width:0},0);tl.set('#${id}g0 b,#${id}g0 i',{opacity:0},0);tl.set('#${id}s0',{color:'#a0918a'},0);tl.set('#${id} .st-yts.m',{opacity:0},0);` + (b.yesText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const ty = Math.max(t + 1, b.yetAt ? +R2(wordT(k, b.yetAt, where)) : t + 1.6);
          code += `tl.to('#${id}g0',{width:${GW(0)},duration:.4,ease:'power2.out',immediateRender:false},${R2(ty)});tl.to('#${id}g0 i',{opacity:1,duration:.15,immediateRender:false},${R2(ty + .1)});tl.fromTo('#${id}g0 b',{opacity:0,y:-60,scale:.4},{opacity:1,y:0,scale:1,duration:.45,ease:'back.out(2.5)',immediateRender:false},${R2(ty + .3)});`;
          code += `tl.to('#${id}s0',{color:'#3a2e28',duration:.4,immediateRender:false},${R2(ty + .3)});tl.to('#${id}sh',{y:-22,rotation:-20,transformOrigin:'100% 100%',duration:.35,ease:'back.out(3)',immediateRender:false},${R2(ty + .7)});`;
          sfx.push({ t: ty, k: 'scribble' }, { t: ty + .3, k: 'pop' }, { t: ty + .7, k: 'click' });
          let pv = ty + 1.1; MO.forEach((m, i) => { const ti = Math.max(pv, tAt(m, pv + .8)); pv = ti + .6; code += `tl.fromTo('#${id}s${i + 1}',{opacity:0,y:24},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}g${i + 1} b',{scale:.4},{scale:1,duration:.4,ease:'back.out(3)',immediateRender:false},${R2(ti + .2)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (b.yesText) { const tv = Math.max(pv + .2, b.yesAt ? +R2(wordT(k, b.yesAt, where)) : pv + .6); code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv)});`; sfx.push({ t: tv + .25, k: 'stamp' }); pv = tv + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // brain: « le cerveau, comme un muscle » — a head in profile with a brain of neurons; each step (1–5) draws new connections (orange threads
        // between the dots, the dots light up yellow and pulse) and its text joins the list on the right with "+1"; endText = the brain warms up + stamp
        case 'brain': { const SP = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!SP.length || SP.length > 5) throw new Error(`${where}: brain needs 1–5 steps`);
          const NP = [[250, 150], [320, 120], [390, 140], [440, 195], [210, 215], [290, 200], [370, 215], [430, 262], [250, 272], [330, 285], [398, 300]];
          const ED = [[0, 1], [1, 2], [2, 3], [0, 5], [4, 5], [5, 6], [6, 3], [6, 7], [4, 8], [8, 9], [9, 10], [10, 7], [5, 9], [1, 6], [2, 6], [9, 6], [8, 5], [3, 7]];
          const per = Math.max(2, Math.floor(ED.length / SP.length));
          const head = 'M150 470 C150 420 110 400 112 330 C80 300 100 250 110 230 C110 120 210 50 330 50 C450 50 520 130 520 230 C520 260 540 280 560 310 C570 325 555 335 540 338 C545 360 538 372 528 378 C534 394 526 410 510 414 C500 440 470 445 440 440 L436 500';
          const brainP = 'M190 230 C160 190 190 130 240 120 C260 85 330 80 360 105 C400 90 450 120 455 160 C490 190 480 260 450 280 C450 320 400 335 370 320 C340 345 280 340 260 315 C215 320 180 280 190 230Z';
          box(`<div class="st-bn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bnw"><svg viewBox="80 30 500 480" width="500" height="480"><g filter="${P}"><path d="${head}" fill="#f3d9bf" stroke="#3a2e28" stroke-width="7" stroke-linejoin="round"/>
              <path id="${id}b" d="${brainP}" fill="#f2b8b0" stroke="#3a2e28" stroke-width="5"/><path d="M250 150 q30 20 10 50 M340 110 q-10 40 30 60 M300 260 q30 -30 70 -10 M420 180 q-30 30 0 70" stroke="#d98a80" stroke-width="5" fill="none" stroke-linecap="round"/></g>
              ${ED.map(([a, c], i) => `<path id="${id}e${i}" d="M${NP[a][0]} ${NP[a][1]} L${NP[c][0]} ${NP[c][1]}" pathLength="1" stroke="#e8772e" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join('')}
              ${NP.map((p, i) => `<circle id="${id}n${i}" cx="${p[0]}" cy="${p[1]}" r="11" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>`).join('')}</svg>
            <div class="st-bnl">${SP.map((s, i) => `<p id="${id}p${i}"><s>+1</s>${esc(s.text)}</p>`).join('')}</div></div>
            ${b.endText ? `<div class="st-gkv" id="${id}v">${esc(b.endText)}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-bnl p',{opacity:0},0);` + (b.endText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .6; SP.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .8 + i * 1.4)); pv = ti + .8;
            const es = ED.slice(i * per, i === SP.length - 1 ? ED.length : (i + 1) * per), ns = [...new Set(es.flat())].map(n => `#${id}n${n}`).join(',');
            code += `tl.fromTo('#${id}p${i}',{opacity:0,x:40},{opacity:1,x:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            es.forEach((e, j) => { code += `tl.to('#${id}e${ED.indexOf(e)}',{strokeDashoffset:0,duration:.35,ease:'power1.inOut',immediateRender:false},${R2(ti + .1 + j * .12)});`; });
            code += `tl.to('${ns}',{attr:{fill:'#f3c96b'},duration:.2,immediateRender:false},${R2(ti + .3)});tl.fromTo('${ns}',{scale:1},{scale:1.4,transformOrigin:'50% 50%',duration:.18,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: 'pop' }, { t: ti + .3, k: 'chime' }); });
          if (b.endText) { const tv = Math.max(pv + .2, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv + .5); code += `tl.to('#${id}b',{attr:{fill:'#f7c98a'},duration:.4,immediateRender:false},${R2(tv)});tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv + .2)});`; sfx.push({ t: tv + .45, k: 'stamp' }); pv = tv + .6; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // petitpas: « faire un petit pas » — a staircase built step by step (2–6 steps, low → high): each step rises from the floor with its text on
        // the riser and the token (icon, default x:e-happy) hops onto it; goal = a flag + tag on the top step once the last one is reached
        case 'petitpas': { const SP = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (SP.length < 2 || SP.length > 6) throw new Error(`${where}: petitpas needs 2–6 steps`);
          const n = SP.length, X0 = 120, SW = Math.round(940 / n), FY = 540, HS = SP.map((_, i) => Math.round(84 + i * (250 / (n - 1)))), tok = b.icon ?? 'x:e-happy', COL = ['#f3c96b', '#e8a87c', '#8fae8b', '#9cb8d8', '#d9a0b8', '#c9b48e'];
          const ST = SP.map((_, i) => ({ x: X0 + i * SW, y: FY - HS[i] })), top = ST[n - 1];
          box(`<div class="st-sx">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-sxw"><svg viewBox="0 0 1240 580" width="1240" height="580"><g filter="${P}"><path d="M40 ${FY} H1200" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/>
              ${ST.map((p, i) => `<rect id="${id}s${i}" x="${p.x}" y="${p.y}" width="${SW}" height="${HS[i]}" fill="${COL[i]}" stroke="#3a2e28" stroke-width="5"/>`).join('')}
              ${b.goal ? `<g id="${id}f"><path d="M${top.x + SW - 30} ${top.y} v-130" stroke="#3a2e28" stroke-width="6"/><path d="M${top.x + SW - 30} ${top.y - 130} l78 22 l-78 22Z" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/></g>` : ''}</g></svg>
              ${ST.map((p, i) => `<div class="st-sxt" id="${id}t${i}" style="left:${p.x + SW / 2}px;top:${p.y + 16}px;width:${SW - 18}px">${esc(SP[i].text)}</div>`).join('')}
              ${b.goal ? `<div class="st-sxg" id="${id}g" style="left:${top.x + SW + 30}px;top:${top.y - 150}px">${esc(b.goal)}</div>` : ''}
              <div class="st-sxk" id="${id}k">${iconSVG(ILLUS, tok, 110)}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-sxt',{opacity:0,xPercent:-50},0);tl.set('#${id}k',{x:10,y:${FY - 108}},0);` + ST.map((_, i) => `tl.set('#${id}s${i}',{scaleY:0,transformOrigin:'50% 100%'},0);`).join('') + (b.goal ? `tl.set('#${id}f,#${id}g',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}k`, t + .2, iconSVG(ILLUS, tok, 110), .5);
          let pv = t + .6, px = 10, py = FY - 108; ST.forEach((p, i) => { const ti = Math.max(pv, tAt(SP[i], t + .8 + i * 1.2)); pv = ti + .9;
            const nx = Math.round(p.x + SW / 2 - 55), ny = p.y - 104;
            code += `tl.to('#${id}s${i}',{scaleY:1,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,y:10},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .25)});`;
            code += `tl.to('#${id}k',{keyframes:[{x:${Math.round((px + nx) / 2)},y:${Math.min(py, ny) - 70},duration:.22,ease:'power1.out'},{x:${nx},y:${ny},duration:.22,ease:'power1.in'}],immediateRender:false},${R2(ti + .4)});`;
            px = nx; py = ny; sfx.push({ t: ti, k: 'rise' }, { t: ti + .84, k: 'tap' }); });
          if (b.goal) { code += `tl.fromTo('#${id}f',{opacity:0,rotation:-25,transformOrigin:'0% 100%'},{opacity:1,rotation:0,duration:.45,ease:'back.out(2.5)',immediateRender:false},${R2(pv)});tl.fromTo('#${id}g',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2.2)',immediateRender:false},${R2(pv + .2)});`; sfx.push({ t: pv, k: 'ding' }); pv += .6; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // toise: « se comparer à soi-même » — a door frame with a growth chart; each mark ({text, h 0–100}, lowest first) is pencilled across the
        // frame and labelled by hand; gainText = a green arrow measures the climb + stamp; others = a card ("les autres", othersHead) on the left,
        // crossed out in red at crossAt (default: just before the first mark)
        case 'toise': { const MK = (b.marks || []).map(x => typeof x === 'string' ? { text: x } : { ...x }); if (!MK.length || MK.length > 4) throw new Error(`${where}: toise needs 1–4 marks`);
          MK.forEach((m, i) => { if (m.h === undefined) m.h = 18 + i * (64 / Math.max(1, MK.length - 1)); }); usesCaveat = true;
          const FX = b.others ? 560 : 360, Y = h => Math.round(530 - h * 4.6), last = MK[MK.length - 1];
          box(`<div class="st-to">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-tow">
              ${b.others ? `<div class="st-too" id="${id}o"><i>${esc(b.othersHead ?? 'les autres')}</i><b>${esc(b.others)}</b><svg viewBox="0 0 360 220" width="360" height="220"><path id="${id}ox" d="M30 30 L330 190 M330 30 L30 190" pathLength="1" fill="none" stroke="#c8553d" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg></div>` : ''}
              <svg class="st-tos" viewBox="0 0 1240 560" width="1240" height="560"><g filter="${P}"><rect x="${FX}" y="20" width="74" height="520" fill="#d9b07c" stroke="#3a2e28" stroke-width="5"/>
                ${Array.from({ length: 21 }, (_, i) => `<path d="M${FX} ${530 - i * 23} h${i % 5 ? 14 : 30}" stroke="#3a2e28" stroke-width="${i % 5 ? 2 : 4}"/>`).join('')}</g>
                ${MK.map((m, i) => `<path id="${id}m${i}" d="M${FX - 12} ${Y(m.h)} l100 ${i % 2 ? -4 : 4}" pathLength="1" stroke="#b8552a" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join('')}
                ${MK.length > 1 && b.gainText ? `<path id="${id}a" d="M${FX + 120} ${Y(MK[0].h) - 6} V${Y(last.h) + 10} M${FX + 106} ${Y(last.h) + 28} L${FX + 120} ${Y(last.h) + 10} L${FX + 134} ${Y(last.h) + 28}" pathLength="1" fill="none" stroke="#5f8a4a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>` : ''}</svg>
              ${MK.map((m, i) => `<div class="st-tom" id="${id}t${i}" style="left:${FX + 160}px;top:${Y(m.h) - 34}px">${esc(m.text)}</div>`).join('')}
              ${b.gainText ? `<div class="st-gkv st-tov" id="${id}v">${esc(b.gainText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-tom',{opacity:0},0);` + (b.gainText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .6;
          if (b.others) { const tc = Math.max(t + .8, b.crossAt ? +R2(wordT(k, b.crossAt, where)) : t + 1.2); code += `tl.to('#${id}ox',{strokeDashoffset:0,duration:.45,ease:'power2.in',immediateRender:false},${R2(tc)});tl.to('#${id}o',{opacity:.45,rotation:-4,duration:.4,immediateRender:false},${R2(tc + .45)});`; sfx.push({ t: tc, k: 'scribble' }); pv = tc + .8; }
          MK.forEach((m, i) => { const ti = Math.max(pv, tAt(m, pv + .4 + i * 1.2)); pv = ti + .8;
            code += `tl.to('#${id}m${i}',{strokeDashoffset:0,duration:.35,ease:'power1.inOut',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,x:-14},{opacity:1,x:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti + .3)});`; sfx.push({ t: ti, k: 'scribble' }); });
          if (b.gainText) { const tg = Math.max(pv + .1, b.gainAt ? +R2(wordT(k, b.gainAt, where)) : pv + .4); if (MK.length > 1) code += `tl.to('#${id}a',{strokeDashoffset:0,duration:.6,ease:'power1.inOut',immediateRender:false},${R2(tg)});`;
            code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tg + .6)});`; sfx.push({ t: tg, k: 'rise' }, { t: tg + .85, k: 'stamp' }); pv = tg + 1; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // iceberg: « on voit le résultat, pas le chemin » — an iceberg at sea, only its tip above the water (tip = tag on it); diveAt = the camera
        // sinks under the surface, the huge hidden part appears, under = tag of the hidden part, items (1–6) pop on it one by one with bubbles
        case 'iceberg': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 6) throw new Error(`${where}: iceberg needs 1–6 items`);
          const SLOT = [[380, 560], [880, 560], [380, 720], [880, 720], [630, 870], [630, 990]];
          const mass = 'M560 330 L470 382 L380 520 L320 700 L362 880 L470 1012 L620 1062 L792 1002 L884 862 L914 680 L862 500 L762 372 L692 330Z';
          const fish = (x, y, s, c) => `<g class="st-ibf" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C20 -16 50 -16 66 0 C50 16 20 16 0 0Z M66 0 L86 -14 L86 14Z" fill="${c}"/><circle cx="16" cy="-3" r="3" fill="#1f3550"/></g>`;
          box(`<div class="st-ib">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ibv"><div class="st-ibi" id="${id}i"><svg viewBox="0 0 1240 1100" width="1240" height="1100">
              <defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ee"/><stop offset="1" stop-color="#f3ecd2"/></linearGradient><linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f9fc4"/><stop offset="1" stop-color="#1f3a5e"/></linearGradient></defs>
              <rect width="1240" height="330" fill="url(#${id}sky)"/><circle cx="1060" cy="110" r="52" fill="#ffe9a8"/><rect y="330" width="1240" height="770" fill="url(#${id}sea)"/>
              <g filter="${P}"><path d="${mass}" fill="#cfe6f2" stroke="#2f4a6a" stroke-width="6" stroke-linejoin="round" opacity=".92"/><path d="M560 330 L592 238 L628 168 L668 226 L700 330Z" fill="#fbfdff" stroke="#2f4a6a" stroke-width="6" stroke-linejoin="round"/><path d="M628 168 L640 240 L620 330" stroke="#bcd6e6" stroke-width="10" fill="none"/></g>
              ${fish(130, 640, 1, '#f3c96b')}${fish(1010, 820, .8, '#e8907e')}${fish(200, 960, .9, '#8fae8b')}
              <path id="${id}w" d="M-60 330 ${Array.from({ length: 24 }, () => 'q30 -14 60 0').join(' ')}" fill="none" stroke="#e8f4f8" stroke-width="6" stroke-linecap="round"/>
              ${IT.map((_, i) => [0, 1, 2].map(j => `<circle class="st-ibb${i}" cx="${SLOT[i][0] - 40 + j * 36}" cy="${SLOT[i][1] + 34}" r="${6 + j * 2}" fill="none" stroke="#e8f4f8" stroke-width="3"/>`).join('')).join('')}</svg>
              <div class="st-ibt" id="${id}t" style="left:628px;top:120px">${esc(b.tip ?? 'le résultat')}</div>
              ${IT.map((x, i) => `<div class="st-ibp" id="${id}p${i}" style="left:${SLOT[i][0]}px;top:${SLOT[i][1]}px">${esc(x.text)}</div>`).join('')}</div>
              ${b.under ? `<div class="st-ibu" id="${id}u">${esc(b.under)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-ibp',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}t',{xPercent:-50,yPercent:-50},0);tl.set('#${id} [class^=st-ibb]',{opacity:0},0);` + (b.under ? `tl.set('#${id}u',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}t',{opacity:0,y:-20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(t + .4)});tl.fromTo('#${id}w',{x:0},{x:-60,duration:${R2(Math.max(1, stop))},ease:'none',immediateRender:false},${R2(t)});tl.fromTo('#${id} .st-ibf',{x:0},{x:-140,duration:${R2(Math.max(1, stop))},ease:'none',immediateRender:false},${R2(t)});`;
          const td = Math.max(t + 1.2, b.diveAt ? +R2(wordT(k, b.diveAt, where)) : t + 2);
          code += `tl.to('#${id}i',{y:-480,duration:1.6,ease:'power2.inOut',immediateRender:false},${R2(td)});`; sfx.push({ t: td, k: 'whoosh' });
          if (b.under) code += `tl.fromTo('#${id}u',{opacity:0,x:-20},{opacity:1,x:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(td + 1.3)});`;
          let pv = td + 1.6; IT.forEach((x, i) => { const ti = Math.max(pv, tAt(x, pv + .2 + i * .9)); pv = ti + .7;
            code += `tl.fromTo('#${id}p${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2.2)',immediateRender:false},${R2(ti)});tl.fromTo('#${id} .st-ibb${i}',{opacity:1,y:0},{opacity:0,y:-90,duration:1.2,stagger:.12,ease:'power1.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // lesson: « apprendre de ses erreurs » — 1–3 cards dealt one by one, front = the mistake (red ✗, errHead « Erreur », icon optional); each card
        // flips (flipAt, default ~1.8 s later) to show the lesson (bulb, learnHead « Leçon ») — items [{err, learn, icon?, c?, w?, flipAt?: {c,w}}]
        case 'lesson': { const IT = b.items || []; if (!IT.length || IT.length > 3 || IT.some(x => !x.err || !x.learn)) throw new Error(`${where}: lesson needs 1–3 items {err, learn}`);
          const bulb = `<svg viewBox="0 0 100 120" width="74" height="88"><g filter="${P}"><path d="M50 8 C24 8 12 30 16 50 C20 66 34 72 34 88 H66 C66 72 80 66 84 50 C88 30 76 8 50 8Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="6"/><path d="M36 98 H64 M39 108 H61" stroke="#3a2e28" stroke-width="7" stroke-linecap="round"/><path d="M50 88 V60 l-9 -9 M50 60 l9 -9" stroke="#b8552a" stroke-width="4" fill="none"/></g></svg>`;
          box(`<div class="st-lz">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-lzw">${IT.map((x, i) => `<div class="st-lzc" id="${id}c${i}"><div class="st-lzf" id="${id}f${i}"><s>✗</s><i>${esc(b.errHead ?? 'Erreur')}</i>${x.icon ? iconSVG(ILLUS, x.icon, 130) : ''}<b>${esc(x.err)}</b></div>
              <div class="st-lzb" id="${id}k${i}"><span id="${id}g${i}">${bulb}</span><i>${esc(b.learnHead ?? 'Leçon')}</i><b>${esc(x.learn)}</b></div></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-lzc',{opacity:0},0);tl.set('#${id} .st-lzb',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; IT.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .3 + i * 2.4)); const tf = Math.max(ti + 1, x.flipAt ? +R2(wordT(k, x.flipAt, where)) : ti + 1.8); pv = ti + .8;
            code += `tl.fromTo('#${id}c${i}',{opacity:0,y:-80,rotation:${i % 2 ? 8 : -8}},{opacity:1,y:0,rotation:${i % 2 ? 2 : -2},duration:.45,ease:'back.out(1.8)',immediateRender:false},${R2(ti)});`;
            if (x.icon) code += drawCode(`#${id}f${i}`, ti + .3, iconSVG(ILLUS, x.icon, 130), .6);
            code += `tl.to('#${id}c${i}',{scaleX:0,duration:.18,ease:'power1.in',immediateRender:false},${R2(tf)});tl.set('#${id}f${i}',{opacity:0},${R2(tf + .18)});tl.set('#${id}k${i}',{opacity:1},${R2(tf + .18)});tl.to('#${id}c${i}',{scaleX:1,duration:.2,ease:'power1.out',immediateRender:false},${R2(tf + .18)});`;
            code += `tl.fromTo('#${id}g${i}',{scale:.5,rotation:-15},{scale:1,rotation:0,duration:.4,ease:'back.out(3)',immediateRender:false},${R2(tf + .35)});`;
            sfx.push({ t: ti, k: 'card' }, { t: tf, k: 'flip' }, { t: tf + .4, k: 'ding' }); pv = Math.max(pv, tf + .6); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // zone: « sortir de sa zone de confort » — a soft green zone (zone label) with the token (icon) in the middle; each step (1–5) = the token walks
        // out to a new spot outside the edge and the step's tag pops there, then the zone grows to take it in; endText = stamp
        case 'zone': { const SP = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!SP.length || SP.length > 5) throw new Error(`${where}: zone needs 1–5 steps`);
          const CX = 650, CY = 300, K = 1.7, R0 = 100, RM = 262, dr = (RM - R0) / SP.length, AN = [-28, 206, 26, 154, 90].map(a => a * Math.PI / 180), tok = b.icon ?? 'x:e-happy';
          const PT = SP.map((_, i) => { const r = R0 + dr * (i + .62); return [Math.round(CX + Math.cos(AN[i]) * r * K), Math.round(CY + Math.sin(AN[i]) * r)]; });
          box(`<div class="st-zn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-znw"><svg viewBox="0 0 1300 600" width="1300" height="600"><g filter="${P}"><ellipse id="${id}z" cx="${CX}" cy="${CY}" rx="${R0 * K}" ry="${R0}" fill="#d5e6c4" stroke="#5f8a4a" stroke-width="6" stroke-dasharray="20 12"/></g></svg>
              <div class="st-znh" id="${id}h" style="left:${CX}px;top:${CY + 62}px">${esc(b.zone ?? 'zone de confort')}</div>
              ${SP.map((s, i) => `<div class="st-znp" id="${id}p${i}" style="left:${PT[i][0]}px;top:${PT[i][1]}px">${esc(s.text)}</div>`).join('')}
              <div class="st-znk" id="${id}k">${iconSVG(ILLUS, tok, 96)}</div></div>
            ${b.endText ? `<div class="st-gkv" id="${id}v">${esc(b.endText)}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-znp',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}h',{xPercent:-50},0);tl.set('#${id}k',{x:${CX - 48},y:${CY - 70}},0);` + (b.endText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}k`, t + .2, iconSVG(ILLUS, tok, 96), .5);
          let pv = t + .7, px = CX - 48, py = CY - 70; SP.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + .9 + i * 1.6)); pv = ti + 1.2;
            const nx = PT[i][0] - 48, ny = PT[i][1] - 150, R = R0 + dr * (i + 1) + 8;
            code += `tl.to('#${id}k',{keyframes:[{x:${Math.round((px + nx) / 2)},y:${Math.round(Math.min(py, ny) - 50)},duration:.3,ease:'power1.out'},{x:${nx},y:${ny},duration:.3,ease:'power1.in'}],immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}p${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2.2)',immediateRender:false},${R2(ti + .5)});tl.to('#${id}z',{attr:{rx:${R2(R * K)},ry:${R2(R)}},duration:.6,ease:'back.out(1.4)',immediateRender:false},${R2(ti + .9)});`;
            px = nx; py = ny; sfx.push({ t: ti, k: 'swish' }, { t: ti + .5, k: 'pop' }, { t: ti + .9, k: 'rise' }); });
          if (b.endText) { const tv = Math.max(pv, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv + .3); code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv)});`; sfx.push({ t: tv + .25, k: 'stamp' }); pv = tv + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // reframe: « la petite voix » — 1–3 harsh sentences (red, bubbles shake) are wiped by an eraser and rewritten kindly by hand (green) —
        // pairs [{from, to, c?, w?, toAt?: {c,w}}]; fromHead / toHead optional tags above the column
        case 'reframe': { const PR = b.pairs || []; if (!PR.length || PR.length > 3 || PR.some(x => !x.from || !x.to)) throw new Error(`${where}: reframe needs 1–3 pairs {from, to}`); usesCaveat = true;
          const eraser = `<svg viewBox="0 0 140 80" width="120" height="69"><g filter="${P}" transform="rotate(-12 70 40)"><rect x="10" y="16" width="120" height="48" rx="8" fill="#f2a6b8" stroke="#3a2e28" stroke-width="5"/><rect x="10" y="16" width="44" height="48" rx="8" fill="#9cb8d8" stroke="#3a2e28" stroke-width="5"/></g></svg>`;
          box(`<div class="st-rv">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-rvl">${PR.map((x, i) => `<div class="st-rvr" id="${id}r${i}"><div class="st-rvb" id="${id}b${i}"><b class="st-rvh" id="${id}h${i}">${esc(x.from)}</b><b class="st-rvk" id="${id}k${i}">${esc(x.to)}</b></div><div class="st-rve" id="${id}e${i}">${eraser}</div></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-rvr',{opacity:0},0);tl.set('#${id} .st-rvk',{clipPath:'inset(0% 100% 0% 0%)'},0);tl.set('#${id} .st-rvh',{clipPath:'inset(0% 0% 0% 0%)'},0);tl.set('#${id} .st-rve',{opacity:0,xPercent:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; PR.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .3 + i * 2.6)); const tw = Math.max(ti + 1, x.toAt ? +R2(wordT(k, x.toAt, where)) : ti + 1.8); pv = tw + 1;
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:-40},{opacity:1,x:0,duration:.3,ease:'power2.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}b${i}',{x:0},{x:7,duration:.06,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(ti + .3)});`;
            code += `tl.set('#${id}e${i}',{opacity:1},${R2(tw)});tl.fromTo('#${id}e${i}',{xPercent:0},{xPercent:100,duration:.55,ease:'power1.inOut',immediateRender:false},${R2(tw)});tl.to('#${id}h${i}',{clipPath:'inset(0% 0% 0% 100%)',duration:.55,ease:'power1.inOut',immediateRender:false},${R2(tw)});tl.to('#${id}e${i}',{opacity:0,duration:.2,immediateRender:false},${R2(tw + .55)});`;
            code += `tl.to('#${id}b${i}',{backgroundColor:'#e6f0dc',borderColor:'#5f8a4a',duration:.4,immediateRender:false},${R2(tw + .45)});tl.to('#${id}k${i}',{clipPath:'inset(0% 0% 0% 0%)',duration:.8,ease:'none',immediateRender:false},${R2(tw + .6)});`;
            sfx.push({ t: ti, k: 'buzz' }, { t: tw, k: 'scribble' }, { t: tw + .7, k: 'chime' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // ---------- positivité kit (2026-12-12, ep44) ----------
        // jar: « le bocal de la positivité » — a glass jar full of folded slips (left); each draw (1–4): lid lifts (first time), jar shakes, a slip flies out
        // and unfolds into a paper card « text » (right; the previous card drops away); fix = red strike-through, then the better sentence written by hand (green) + ✓
        case 'jar': { const D = (b.draws || []).map(x => typeof x === 'string' ? { text: x } : x); if (!D.length || D.length > 4) throw new Error(`${where}: jar needs 1–4 draws`);
          if (D.some(x => x.fix)) usesCaveat = true;
          const SL = [[70, 300, -18, '#f3c96b'], [120, 318, 12, '#e8907e'], [180, 300, -8, '#8fb3c9'], [216, 268, 22, '#d5e6c4'], [90, 254, 30, '#f6e3a6'], [150, 248, -26, '#e8907e'], [196, 214, 8, '#f3c96b'], [104, 206, -6, '#8fb3c9'], [150, 330, 4, '#d5e6c4']];
          const jarSvg = `<svg viewBox="0 0 300 390" width="300" height="390"><g filter="${P}">
              <path d="M84 62 H216 V88 C262 98 280 126 280 168 V334 C280 364 260 378 228 378 H72 C40 378 20 364 20 334 V168 C20 126 38 98 84 88 Z" fill="#dcebee" fill-opacity=".55" stroke="#3a2e28" stroke-width="6"/>
              ${SL.map(([x, y, r, c]) => `<g transform="rotate(${r} ${x + 22} ${y + 13})"><rect x="${x}" y="${y}" width="44" height="26" rx="3" fill="${c}" stroke="#3a2e28" stroke-width="3"/><path d="M${x + 22} ${y} V${y + 26}" stroke="#3a2e28" stroke-width="2" opacity=".5"/></g>`).join('')}
              <path d="M46 160 C42 210 42 280 50 330" stroke="#fffaf0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>
              <g id="${id}lid"><rect x="72" y="28" width="156" height="40" rx="10" fill="#b8552a" stroke="#3a2e28" stroke-width="6"/><path d="M90 40 H210" stroke="#d9774b" stroke-width="5" stroke-linecap="round"/></g></g></svg>`;
          box(`<div class="st-bj">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bjw"><div class="st-bjj" id="${id}j">${jarSvg}<div class="st-bjn">${esc(b.jar ?? 'positivité')}</div></div>
              ${D.map((x, i) => `<div class="st-bjs" id="${id}s${i}"></div><div class="st-bjc" id="${id}c${i}"><div class="st-bjt"><b id="${id}t${i}">${esc('« ' + x.text + ' »')}</b><i id="${id}x${i}"></i></div>${x.fix ? `<em id="${id}f${i}">${esc(x.fix)}</em><span id="${id}k${i}">✓</span>` : ''}</div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-bjc',{opacity:0,transformOrigin:'50% 0%'},0);tl.set('#${id} .st-bjs',{opacity:0,x:0,y:0},0);tl.set('#${id}j',{transformOrigin:'50% 100%'},0);tl.set('#${id}lid',{svgOrigin:'228 48'},0);`
            + D.map((x, i) => `tl.set('#${id}x${i}',{scaleX:0,transformOrigin:'0% 50%'},0);` + (x.fix ? `tl.set('#${id}f${i}',{clipPath:'inset(0% 100% 0% 0%)'},0);tl.set('#${id}k${i}',{opacity:0},0);` : '')).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}j`, t + .1, jarSvg, .7);
          let pv = t + .5; D.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .6 + i * 3)); pv = ti + 1.4;
            if (i === 0) { code += `tl.to('#${id}lid',{keyframes:[{y:-60,rotation:-28,duration:.3,ease:'back.out(2)'}],immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'click' }); }
            if (i > 0) code += `tl.to('#${id}c${i - 1}',{opacity:0,y:90,rotation:${i % 2 ? 6 : -6},duration:.35,ease:'power2.in',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}j',{rotation:0},{rotation:-4,duration:.07,yoyo:true,repeat:5,ease:'none',immediateRender:false},${R2(ti + .15)});`;
            code += `tl.set('#${id}s${i}',{opacity:1},${R2(ti + .45)});tl.to('#${id}s${i}',{keyframes:[{x:220,y:-150,rotation:-200,duration:.3,ease:'power1.out'},{x:650,y:40,rotation:-360,duration:.3,ease:'power1.in'}],immediateRender:false},${R2(ti + .45)});tl.set('#${id}s${i}',{opacity:0},${R2(ti + 1.05)});`;
            code += `tl.fromTo('#${id}c${i}',{opacity:1,scaleY:.06,y:0,rotation:${i % 2 ? 1.5 : -1.5}},{opacity:1,scaleY:1,duration:.4,ease:'back.out(1.6)',immediateRender:false},${R2(ti + 1.05)});`;
            sfx.push({ t: ti + .15, k: 'tick' }, { t: ti + .45, k: 'swish' }, { t: ti + 1.05, k: 'paper' });
            if (x.fix) { const tf = Math.max(ti + 1.8, x.fixAt ? +R2(wordT(k, x.fixAt, where)) : ti + 2.6); pv = tf + 1.2;
              code += `tl.to('#${id}x${i}',{scaleX:1,duration:.35,ease:'power1.inOut',immediateRender:false},${R2(tf)});tl.to('#${id}t${i}',{color:'#a08a80',duration:.3,immediateRender:false},${R2(tf + .2)});`
                + `tl.to('#${id}f${i}',{clipPath:'inset(0% 0% 0% 0%)',duration:.9,ease:'none',immediateRender:false},${R2(tf + .45)});tl.fromTo('#${id}k${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tf + 1.4)});`;
              sfx.push({ t: tf, k: 'scribble' }, { t: tf + .5, k: 'scribble' }, { t: tf + 1.4, k: 'chime' }); } });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // ---------- stress kit (2026-12-12, ep47) ----------
        // spiral: cards on a circle (r 250) round a worried face; arrows (arcs) draw from card to card; cheeks redden, loop swells; red dot laps the loop at the end
        case 'spiral': { const SP = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (SP.length < 2 || SP.length > 4) throw new Error(`${where}: spiral needs 2–4 steps`);
          const n = SP.length, CX = 650, CY = 285, RX = 430, RY = 215, ang = i => -Math.PI / 2 + i * 2 * Math.PI / n, pt = a => [CX + Math.cos(a) * RX, CY + Math.sin(a) * RY];
          const arc = i => { const d = Math.PI * 2 / n, a0 = ang(i) + d * .3, a1 = ang(i) + d * .7, [x0, y0] = pt(a0), [x1, y1] = pt(a1);
            let tx = -RX * Math.sin(a1), ty = RY * Math.cos(a1); const L = Math.hypot(tx, ty); tx /= L; ty /= L;
            const hx = x1 - tx * 26 - ty * 16, hy = y1 - ty * 26 + tx * 16, gx = x1 - tx * 26 + ty * 16, gy = y1 - ty * 26 - tx * 16;
            return `<path id="${id}a${i}" d="M${R2(x0)} ${R2(y0)} A${RX} ${RY} 0 0 1 ${R2(x1)} ${R2(y1)}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none" stroke="#b8552a" stroke-width="9" stroke-linecap="round"/>
              <path id="${id}h${i}" d="M${R2(hx)} ${R2(hy)} L${R2(x1)} ${R2(y1)} L${R2(gx)} ${R2(gy)}" fill="none" stroke="#b8552a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`; };
          const sx = RX / RY;
          const svg = `<svg class="st-zspv" viewBox="0 0 1300 570" width="1300" height="570"><g filter="${P}">
              <ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="none" stroke="#3a2e28" stroke-width="3" stroke-dasharray="6 14" opacity=".35"/>${SP.map((_, i) => arc(i)).join('')}
              <g id="${id}f"><circle cx="${CX}" cy="${CY}" r="88" fill="#fde3cf" stroke="#3a2e28" stroke-width="6"/>
                <ellipse id="${id}k1" cx="${CX - 48}" cy="${CY + 22}" rx="24" ry="14" fill="#e8584a" opacity="0"/><ellipse id="${id}k2" cx="${CX + 48}" cy="${CY + 22}" rx="24" ry="14" fill="#e8584a" opacity="0"/>
                <path d="M${CX - 46} ${CY - 34} l26 10 M${CX + 46} ${CY - 34} l-26 10" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/><circle cx="${CX - 30}" cy="${CY - 8}" r="8" fill="#3a2e28"/><circle cx="${CX + 30}" cy="${CY - 8}" r="8" fill="#3a2e28"/>
                <path d="M${CX - 32} ${CY + 46} q16 -14 32 0 q16 14 32 0" fill="none" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/>
                <path id="${id}sw" d="M${CX + 78} ${CY - 70} q14 22 0 30 q-14 -8 0 -30Z" fill="#8fc6e0" stroke="#3a2e28" stroke-width="4" opacity="0"/></g>
              <g transform="translate(${CX} ${CY}) scale(${R2(sx)} 1)"><ellipse id="${id}d" cx="0" cy="${-RY}" rx="${R2(15 / sx)}" ry="15" fill="#c8443a" stroke="#3a2e28" stroke-width="3" opacity="0"/></g></g></svg>`;
          box(`<div class="st-zsp">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-zspw" id="${id}w">${svg}
              ${SP.map((x, i) => { const [x0, y0] = pt(ang(i)); return `<div class="st-zspc" id="${id}c${i}" style="left:${R2(x0)}px;top:${R2(y0)}px">${esc(x.text)}</div>`; }).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-zspc',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}w',{transformOrigin:'50% 50%'},0);tl.set('#${id}f',{svgOrigin:'${CX} ${CY}'},0);tl.set('#${id}d',{svgOrigin:'0 0'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TS = SP.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .4 + i * 1.6)); pv = ti + .9; return ti; });
          TS.forEach((ti, i) => { const heat = (i + 1) / n;
            code += `tl.fromTo('#${id}c${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            code += `tl.to('#${id}a${i}',{strokeDashoffset:0,duration:.55,ease:'power1.inOut',immediateRender:false},${R2(ti + .25)});tl.to('#${id}h${i}',{opacity:1,duration:.15,immediateRender:false},${R2(ti + .75)});`;
            code += `tl.to('#${id}k1,#${id}k2',{opacity:${R2(.25 + .75 * heat)},duration:.4,immediateRender:false},${R2(ti + .3)});tl.fromTo('#${id}f',{scale:${R2(1 + .06 * i)}},{scale:${R2(1.06 + .06 * i)},duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + .3)});`;
            code += `tl.to('#${id}w',{scale:${R2(1 + .025 * (i + 1))},duration:.4,ease:'power2.out',immediateRender:false},${R2(ti + .3)});`;
            if (i === 1) code += `tl.fromTo('#${id}sw',{opacity:0,y:-10},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .4)});`;
            sfx.push({ t: ti, k: 'pop' }, { t: ti + .25, k: 'scribble' }); });
          const tl0 = TS.at(-1) + 1.2, laps = Math.max(1, Math.min(6, Math.floor(((end ? +end : OUT) - tl0) / 1.6)));
          code += `tl.set('#${id}d',{opacity:1},${R2(tl0)});tl.fromTo('#${id}d',{rotation:0},{rotation:${360 * laps},duration:${R2(1.5 * laps)},ease:'none',immediateRender:false},${R2(tl0)});`;
          code += `tl.to('#${id} [id^="${id}a"]',{strokeWidth:13,duration:.4,immediateRender:false},${R2(tl0)});`;
          sfx.push({ t: tl0, k: 'whoosh' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tl0 + .3)});`;
          out(); break; }
        // shrink: storm cloud + imagined consequences grow; real = all sucked in, cloud shrinks, a small calm card stays (✓ realLabel)
        case 'shrink': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!I.length || I.length > 5 || !b.real) throw new Error(`${where}: shrink needs 1–5 items and real`);
          const real = typeof b.real === 'string' ? { text: b.real } : b.real, ask = b.ask ? (typeof b.ask === 'string' ? { text: b.ask } : b.ask) : null;
          const POS = [[-470, -150], [470, -130], [-500, 110], [500, 140], [0, 230]];
          const cloud = `<svg viewBox="0 0 420 260" width="420" height="260"><g filter="${P}"><path d="M70 210 C10 210 10 130 72 128 C70 70 150 48 186 92 C210 30 320 36 330 108 C400 104 412 206 340 210Z" fill="#7d7f92" stroke="#3a2e28" stroke-width="7"/>
              <path d="M168 214 l-24 44 l34 -14 l-18 40" fill="none" stroke="#f3c96b" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
          box(`<div class="st-zsk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-zskw"><div class="st-zskc" id="${id}c">${cloud}<b>${esc(b.problem ?? 'la catastrophe')}</b></div>
              ${I.map((x, i) => `<div class="st-zski" id="${id}i${i}" style="left:${710 + POS[i][0]}px;top:${280 + POS[i][1]}px">${esc(x.text)}</div>`).join('')}
              ${ask ? `<div class="st-zska" id="${id}q">${esc(ask.text)}</div>` : ''}
              <div class="st-zskr" id="${id}r">${real.icon ? iconSVG(ILLUS, real.icon, 120) : ''}<b>${esc(real.text)}</b>${b.realLabel ? `<span id="${id}rl">${esc(b.realLabel)}</span>` : ''}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-zski',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}c',{xPercent:-50,yPercent:-50,transformOrigin:'50% 50%'},0);tl.set('#${id}r',{opacity:0,xPercent:-50,yPercent:-50},0);`
            + (ask ? `tl.set('#${id}q',{opacity:0,xPercent:-50},0);` : '') + (b.realLabel ? `tl.set('#${id}rl',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}c`, t + .1, cloud, .6);
          const tr = Math.max(t + 1.2 + I.length * .6, tAt(real, t + 2 + I.length * 1.4));
          let pv = t + .5; I.forEach((x, i) => { const ti = Math.min(tr - .6, Math.max(pv, tAt(x, t + .6 + i * 1.2))); pv = ti + .45;
            code += `tl.fromTo('#${id}i${i}',{opacity:0,scale:.3,x:${-POS[i][0] * .6},y:${-POS[i][1] * .6}},{opacity:1,scale:1,x:0,y:0,duration:.45,ease:'back.out(1.8)',immediateRender:false},${R2(ti)});`;
            code += `tl.to('#${id}c',{scale:${R2(1 + .08 * (i + 1))},duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti + .1)});`;
            const rep = Math.max(1, Math.floor((tr - ti - .6) / .14));
            code += `tl.to('#${id}i${i}',{rotation:${i % 2 ? 3 : -3},duration:.07,yoyo:true,repeat:${rep * 2 - 1},ease:'none',immediateRender:false},${R2(ti + .5)});`;
            sfx.push({ t: ti, k: 'pop' }); });
          if (ask) { const ta = Math.min(tr - .4, Math.max(pv, tAt(ask, tr - 1.2))); code += `tl.fromTo('#${id}q',{opacity:0,y:-30,rotation:-4},{opacity:1,y:0,rotation:-2,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ta)});`; sfx.push({ t: ta, k: 'paper' }); }
          I.forEach((x, i) => { code += `tl.to('#${id}i${i}',{x:${-POS[i][0]},y:${-POS[i][1]},scale:.1,opacity:0,rotation:0,duration:.5,ease:'power2.in',immediateRender:false},${R2(tr + i * .06)});`; });
          code += `tl.to('#${id}c',{scale:.15,opacity:0,duration:.55,ease:'power2.in',immediateRender:false},${R2(tr + .35)});`;
          code += `tl.fromTo('#${id}r',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(tr + .85)});`;
          if (real.icon) code += drawCode(`#${id}r`, tr + 1, iconSVG(ILLUS, real.icon, 120), .5);
          sfx.push({ t: tr, k: 'whoosh' }, { t: tr + .85, k: 'pop' });
          if (b.realLabel) { code += `tl.fromTo('#${id}rl',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(tr + 1.6)});`; sfx.push({ t: tr + 1.6, k: 'stamp' }, { t: tr + 1.7, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tr + 2.2)});`;
          out(); break; }
        // load: boxes stack on a backpack that sinks; shareAt = boxes fly to helper slots, backpack springs back, bar goes green
        case 'load': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x), S = (b.share || []).map(x => typeof x === 'string' ? { text: x } : x);
          if (I.length < 2 || I.length > 6 || S.length > 3 || (b.shareAt && !S.length)) throw new Error(`${where}: load needs 2–6 items and 1–3 share slots when shareAt is set`);
          const COL = ['#f3c96b', '#e8907e', '#8fb3c9', '#a9c98f', '#d9b48a', '#c9b5dc'];
          const bag = `<svg viewBox="0 0 260 260" width="260" height="260"><g filter="${P}"><path d="M70 60 q0 -40 60 -40 q60 0 60 40" fill="none" stroke="#3a2e28" stroke-width="10"/>
              <rect x="40" y="52" width="180" height="196" rx="40" fill="#5b7398" stroke="#3a2e28" stroke-width="7"/><rect x="72" y="140" width="116" height="78" rx="16" fill="#6f88ad" stroke="#3a2e28" stroke-width="5"/>
              <path d="M84 162 H176" stroke="#3a2e28" stroke-width="5"/><path d="M40 110 q90 22 180 0" fill="none" stroke="#3a2e28" stroke-width="5"/></g></svg>`;
          box(`<div class="st-zld">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-zldw">
              <div class="st-zldb" id="${id}b">${bag}</div>
              ${I.map((x, i) => `<div class="st-zldx" id="${id}x${i}" style="bottom:${236 + i * 66}px;background:${COL[i % 6]}">${esc(x.text)}</div>`).join('')}
              <div class="st-zldm"><span>${esc(b.meter ?? 'la charge')}</span><div><i id="${id}m"></i></div></div>
              ${S.map((x, i) => `<div class="st-zlds" id="${id}s${i}" style="top:${60 + i * 170}px">${x.icon ? iconSVG(ILLUS, x.icon, 90) : ''}<b>${esc(x.text)}</b></div>`).join('')}
              ${b.endText ? `<div class="st-zlde" id="${id}e">${esc(b.endText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-zldx',{opacity:0},0);tl.set('#${id} .st-zlds',{opacity:0},0);tl.set('#${id}b',{transformOrigin:'50% 100%'},0);tl.set('#${id}m',{scaleX:0,transformOrigin:'0% 50%',backgroundColor:'#e0a23a'},0);`
            + (b.endText ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}b`, t + .1, bag, .6);
          const tsA = b.shareAt ? +R2(wordT(k, b.shareAt, where)) : null;
          let pv = t + .5; I.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .6 + i * 1.1)); pv = ti + .5; const f = (i + 1) / I.length;
            code += `tl.fromTo('#${id}x${i}',{opacity:1,y:-520,rotation:${i % 2 ? 6 : -6}},{opacity:1,y:0,rotation:${i % 2 ? 1.5 : -1.5},duration:.45,ease:'bounce.out',immediateRender:false},${R2(ti)});`;
            code += `tl.to('#${id}b',{scaleY:${R2(1 - .05 * (i + 1))},scaleX:${R2(1 + .03 * (i + 1))},duration:.25,ease:'power2.out',immediateRender:false},${R2(ti + .35)});`;
            code += `tl.to('${I.slice(0, i + 1).map((_, j) => `#${id}x${j}`).join(',')}',{y:${13 * (i + 1)},duration:.25,ease:'power2.out',immediateRender:false},${R2(ti + .36)});`;
            code += `tl.to('#${id}m',{scaleX:${R2(f)},backgroundColor:'${f > .7 ? '#c8443a' : '#e0a23a'}',duration:.35,immediateRender:false},${R2(ti + .35)});`;
            sfx.push({ t: ti + .3, k: 'thud' }); });
          if (tsA) { const ta = Math.max(pv + .3, tsA);
            S.forEach((x, i) => { code += `tl.fromTo('#${id}s${i}',{opacity:0,x:60},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ta + i * .2)});`; if (x.icon) code += drawCode(`#${id}s${i}`, ta + i * .2 + .1, iconSVG(ILLUS, x.icon, 90), .5); });
            const keep = I.length > S.length ? 1 : 0;
            I.forEach((_, i) => { if (i < keep) return; const sl = (i - keep) % S.length, tf = ta + .8 + (i - keep) * .3;
              code += `tl.to('#${id}x${i}',{x:725,y:${-248 + 170 * sl + 66 * i},scale:.55,rotation:0,opacity:0,duration:.55,ease:'power2.inOut',immediateRender:false},${R2(tf)});`;
              code += `tl.fromTo('#${id}s${sl}',{scale:1},{scale:1.1,duration:.15,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},${R2(tf + .5)});`;
              sfx.push({ t: tf, k: 'swish' }); });
            const tb = ta + .9 + (I.length - keep) * .3;
            code += `tl.to('#${id}b',{scaleY:1,scaleX:1,duration:.5,ease:'elastic.out(1,.5)',immediateRender:false},${R2(tb)});tl.to('#${id}x0',{y:0,duration:.5,ease:'elastic.out(1,.5)',immediateRender:false},${R2(tb)});`;
            code += `tl.to('#${id}m',{scaleX:${R2(keep / I.length || .15)},backgroundColor:'#5f8a4a',duration:.5,immediateRender:false},${R2(tb)});`;
            if (b.endText) { code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(tb + .6)});`; sfx.push({ t: tb + .6, k: 'stamp' }, { t: tb + .7, k: 'chime' }); }
            if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tb + 1.2)});`;
          } else if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(pv + .4)});`;
          out(); break; }
        // ---------- neuroplasticité kit (2026-12-12, ep46 — how to rewire your brain) ----------
        // pathway: two paths across a meadow from « départ » to « arrivée »: the old one deep and worn (top), the new one a faint dashed trail (bottom);
        // each step (1–5) a token walks the new path and it gets wider / darker (×n), the old one fades a little (never erased); endText stamp
        case 'pathway': { const SP = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!SP.length || SP.length > 5) throw new Error(`${where}: pathway needs 1–5 steps`);
          const A = [[150, 300], [450, 120], [950, 120], [1250, 300]], B = [[150, 300], [450, 500], [950, 500], [1250, 300]];
          const bz = (p, u) => [0, 1].map(j => Math.round((1 - u) ** 3 * p[0][j] + 3 * (1 - u) ** 2 * u * p[1][j] + 3 * (1 - u) * u * u * p[2][j] + u ** 3 * p[3][j]));
          const dP = p => `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;
          const tufts = [[300, 260], [560, 300], [820, 280], [1060, 250], [260, 430], [700, 400], [1100, 420], [420, 60], [980, 40], [640, 560], [200, 540], [1200, 520]];
          box(`<div class="st-pw">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-pww"><svg viewBox="0 0 1400 600" width="1400" height="600"><g filter="${P}">
              <rect x="20" y="10" width="1360" height="580" rx="40" fill="#cfe0b0"/>${tufts.map(([x, y]) => `<path d="M${x} ${y} l-8 -22 M${x + 8} ${y} l0 -26 M${x + 16} ${y} l8 -22" stroke="#7fa055" stroke-width="5" stroke-linecap="round"/>`).join('')}
              <path id="${id}o" d="${dP(A)}" stroke="#b08a5c" stroke-width="46" fill="none" stroke-linecap="round"/><path id="${id}o2" d="${dP(A)}" stroke="#8a6a44" stroke-width="10" fill="none" stroke-dasharray="4 26" stroke-linecap="round"/>
              <path id="${id}n" d="${dP(B)}" stroke="#c9a77c" stroke-width="8" fill="none" stroke-dasharray="14 18" stroke-linecap="round" opacity=".7"/>
              <circle cx="150" cy="300" r="26" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/><circle cx="1250" cy="300" r="26" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/></g></svg>
              <div class="st-pwl o" id="${id}lo">${esc(b.old ?? 'le chemin habituel')}</div><div class="st-pwl n" id="${id}ln">${esc(b.new ?? 'un nouveau chemin')}</div>
              <div class="st-pwk" id="${id}k">${iconSVG(ILLUS, b.icon ?? 'x:e-happy', 90)}</div><div class="st-pwc" id="${id}c"></div>
              ${SP.map((s, i) => s.text ? `<div class="st-pwt" id="${id}t${i}">${esc(s.text)}</div>` : '').join('')}</div>
            ${b.endText ? `<div class="st-gkv" id="${id}v">${esc(b.endText)}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}k',{x:105,y:210,opacity:0},0);tl.set('#${id} .st-pwt',{opacity:0},0);tl.set('#${id}c',{opacity:0},0);` + (b.endText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}k',{opacity:0},{opacity:1,duration:.3,immediateRender:false},${R2(t + .4)});` + drawCode(`#${id}k`, t + .4, iconSVG(ILLUS, b.icon ?? 'x:e-happy', 90), .5);
          let pv = t + 1; SP.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + 1 + i * 2.2)); pv = ti + 2;
            const kf = Array.from({ length: 8 }, (_, j) => { const [x, y] = bz(B, (j + 1) / 8); return `{x:${x - 45},y:${y - 90},duration:.2,ease:'none'}`; }).join(',');
            code += `tl.set('#${id}k',{x:105,y:210},${R2(ti)});tl.to('#${id}k',{keyframes:[${kf}],immediateRender:false},${R2(ti)});`;
            const w = 8 + 34 * (i + 1) / SP.length, last = i === SP.length - 1;
            code += `tl.to('#${id}n',{attr:{'stroke-width':${R2(w)}},opacity:${R2(.7 + .3 * (i + 1) / SP.length)},stroke:'${last ? '#b08a5c' : '#c29a6a'}',duration:.6,ease:'power1.out',immediateRender:false},${R2(ti + 1.2)});`;
            if (last) code += `tl.set('#${id}n',{attr:{'stroke-dasharray':'none'}},${R2(ti + 1.5)});`;
            code += `tl.to('#${id}o,#${id}o2',{opacity:${R2(1 - .4 * (i + 1) / SP.length)},duration:.6,immediateRender:false},${R2(ti + 1.2)});`;
            code += `(function(){const el=document.getElementById('${id}c');tl.call(()=>{el.textContent='×${i + 1}';},null,${R2(ti + 1.2)});})();tl.fromTo('#${id}c',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti + 1.2)});`;
            if (s.text) { if (i) code += SP.slice(0, i).map((p, j) => p.text ? `tl.to('#${id}t${j}',{opacity:0,duration:.25,immediateRender:false},${R2(ti)});` : '').join('');
              code += `tl.fromTo('#${id}t${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .3)});`; }
            sfx.push(...Array.from({ length: 4 }, (_, j) => ({ t: ti + j * .4, k: 'tap' })), { t: ti + 1.2, k: 'rise' }); });
          if (b.endText) { const tv = Math.max(pv, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv); code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv)});`; sfx.push({ t: tv + .25, k: 'stamp' }); pv = tv + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // autopilot: a street map from `from` (left) to `to` (right); the planned new route is drawn dashed green on top; the token sets off
        // (goAt), a « pilote automatique » badge lights up, a thought bubble shows what the mind is busy with (think), and the token takes
        // the usual street straight to the `stop` (icon + label); oopsAt = stamp « Oups ! » there
        case 'autopilot': {
          const ST = { icon: 'k:croissant', label: 'la boulangerie', ...(b.stop || {}) };
          const map = `<svg viewBox="0 0 1400 560" width="1400" height="560"><g filter="${P}"><rect x="20" y="10" width="1360" height="540" rx="30" fill="#efe6d2"/>
              ${[[60, 70, 300, 140], [420, 70, 380, 140], [880, 70, 440, 140], [60, 390, 300, 130], [420, 390, 380, 130], [880, 390, 440, 130]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${['#e2d3b8', '#d9e3c6', '#e6d1c4'][i % 3]}"/>`).join('')}
              <path d="M20 280 H1380 M20 30 H1380" stroke="#fffaf0" stroke-width="90"/><path d="M380 30 V550 M840 30 V550" stroke="#fffaf0" stroke-width="70"/>
              <path d="M40 280 H1360" stroke="#d8c9ae" stroke-width="5" stroke-dasharray="26 22"/></g>
              <path id="${id}p" d="M150 280 V40 H1250 V280" stroke="#5f8a4a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
              <path id="${id}h" d="M150 280 H700" stroke="#c8553d" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
              <g filter="${P}"><circle cx="150" cy="280" r="24" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/><circle cx="1250" cy="280" r="24" fill="#5b7398" stroke="#3a2e28" stroke-width="5"/></g></svg>`;
          box(`<div class="st-ap">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-apw">${map}
              <div class="st-apf" style="left:150px;top:330px">${esc(b.from ?? 'départ')}</div><div class="st-apf" style="left:1250px;top:330px">${esc(b.to ?? 'chez moi')}</div>
              <div class="st-apn" id="${id}n">${esc(b.planned ?? 'le nouveau chemin')}</div>
              <div class="st-aps" id="${id}s">${iconSVG(ILLUS, ST.icon, 150)}<b>${esc(ST.label)}</b></div>
              <div class="st-apk" id="${id}k">${iconSVG(ILLUS, b.icon ?? 'x:e-neutral', 80)}</div>
              ${b.think ? `<div class="st-apt" id="${id}t">${esc(b.think)}</div>` : ''}
              <div class="st-apb" id="${id}b">${esc(b.badge ?? 'pilote automatique')}</div>
              <div class="st-apo" id="${id}o">${esc(b.oopsText ?? 'Oups !')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}k',{x:110,y:200},0);tl.set('#${id} .st-apn,#${id}s,#${id}b,#${id}o${b.think ? `,#${id}t` : ''}',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}s`, t + .3, iconSVG(ILLUS, ST.icon, 150), .6) + drawCode(`#${id}k`, t + .2, iconSVG(ILLUS, b.icon ?? 'x:e-neutral', 80), .5);
          code += `tl.to('#${id}s',{opacity:1,duration:.3,immediateRender:false},${R2(t + .3)});tl.to('#${id}p',{strokeDashoffset:0,duration:1.1,ease:'power1.inOut',immediateRender:false},${R2(t + .5)});tl.fromTo('#${id}n',{opacity:0,y:-10},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(t + 1.2)});`;
          sfx.push({ t: t + .5, k: 'scribble' }, { t: t + 1.2, k: 'pop' });
          const go = Math.max(t + 1.8, b.goAt ? +R2(wordT(k, b.goAt, where)) : t + 1.8);
          code += `tl.fromTo('#${id}b',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(go)});tl.fromTo('#${id}b',{boxShadow:'0 0 0 0 rgba(243,201,107,.9)'},{boxShadow:'0 0 0 18px rgba(243,201,107,0)',duration:.8,repeat:3,ease:'power1.out',immediateRender:false},${R2(go + .3)});`;
          const oops = Math.max(go + 2.6, b.oopsAt ? +R2(wordT(k, b.oopsAt, where)) : go + 2.8), walkD = Math.max(1.6, oops - go - .5);
          code += `tl.to('#${id}k',{x:610,duration:${R2(walkD)},ease:'none',immediateRender:false},${R2(go + .3)});tl.to('#${id}h',{strokeDashoffset:0,duration:${R2(walkD)},ease:'none',immediateRender:false},${R2(go + .3)});`;
          sfx.push({ t: go, k: 'pop' }, ...Array.from({ length: Math.floor(walkD / .45) }, (_, j) => ({ t: go + .3 + j * .45, k: 'tap' })));
          if (b.think) { const tt = Math.max(go + .4, b.thinkAt ? +R2(wordT(k, b.thinkAt, where)) : go + .6); code += `tl.fromTo('#${id}t',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tt)});tl.to('#${id}t',{x:${R2(Math.min(460, 460 * (oops - tt) / walkD))},duration:${R2(Math.max(.5, go + .3 + walkD - tt))},ease:'none',immediateRender:false},${R2(tt)});`; sfx.push({ t: tt, k: 'pop' }); }
          code += `tl.fromTo('#${id}s',{scale:1},{scale:1.18,duration:.18,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(oops)});tl.fromTo('#${id}o',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-8,duration:.3,ease:'power3.in',immediateRender:false},${R2(oops)});`;
          sfx.push({ t: oops + .25, k: 'stamp' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : oops + .8)});`;
          out(); break; }
        // inflate: « une supposition » — left a solid card « un fait » (fact); right a balloon with the guess; each step (0–3) it inflates bigger;
        // certAt = its tag turns into « une certitude ? » (red, shaking); popAt = a pin pops it (burst) and a small calm card popText takes its place
        case 'inflate': { const SP = (b.steps || []).map(x => typeof x === 'string' ? {} : x); if (SP.length > 3 || !b.fact || !b.guess) throw new Error(`${where}: inflate needs fact, guess and 0–3 steps`);
          const bal = `<svg viewBox="0 0 400 460" width="400" height="460"><g filter="${P}"><path d="M200 380 C190 410 214 430 200 460" stroke="#3a2e28" stroke-width="4" fill="none"/><path d="M188 384 L212 384 L200 368Z" fill="#c8553d" stroke="#3a2e28" stroke-width="4"/>
              <ellipse cx="200" cy="200" rx="170" ry="172" fill="#e8907e" stroke="#3a2e28" stroke-width="6"/><path d="M110 120 Q130 80 175 66" stroke="#fffaf0" stroke-width="14" fill="none" stroke-linecap="round" opacity=".8"/></g></svg>`;
          const pin = `<svg viewBox="0 0 160 60" width="160" height="60"><g filter="${P}"><path d="M10 30 H120" stroke="#8a8f96" stroke-width="6" stroke-linecap="round"/><circle cx="132" cy="30" r="22" fill="#c8553d" stroke="#3a2e28" stroke-width="5"/></g></svg>`;
          box(`<div class="st-if">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ifw">
              <div class="st-iff" id="${id}f"><span class="tag">${esc(b.factHead ?? 'un fait')}</span><b>${esc(b.fact)}</b><i>✓</i></div>
              <div class="st-ifb" id="${id}b">${bal}<div class="st-ifg">${esc(b.guess)}</div></div>
              <div class="st-ift" id="${id}h"><span>${esc(b.guessHead ?? 'une supposition')}</span><span class="c" id="${id}c">${esc(b.certText ?? 'une certitude ?!')}</span></div>
              ${b.popAt ? `<div class="st-ifp" id="${id}p">${pin}</div><div class="st-ifx" id="${id}x">${Array.from({ length: 8 }, (_, i) => `<i style="transform:rotate(${i * 45}deg)"></i>`).join('')}</div><div class="st-ifq" id="${id}q">${esc(b.popText ?? 'Je ne sais pas encore.')}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}f,#${id}b,#${id}h,#${id}c',{opacity:0},0);tl.set('#${id}b',{scale:.55,transformOrigin:'50% 85%'},0);` + (b.popAt ? `tl.set('#${id}p,#${id}x,#${id}q',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}f',{opacity:0,x:-40},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(t + .2)});`;
          const tg = tAt(b.guessAt || {}, t + 1.2) ; const tb = Math.max(t + .8, tg);
          code += `tl.to('#${id}b,#${id}h',{opacity:1,duration:.3,immediateRender:false},${R2(tb)});tl.fromTo('#${id}b',{scale:.3},{scale:.55,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(tb)});`;
          sfx.push({ t: t + .2, k: 'swish' }, { t: tb, k: 'pop' });
          let pv = tb + .8, sc = .55; SP.forEach((s, i) => { const ti = Math.max(pv, tAt(s, tb + 1 + i * 1.4)); pv = ti + .8; sc = .55 + .45 * (i + 1) / Math.max(1, SP.length);
            code += `tl.to('#${id}b',{scale:${R2(sc)},duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'rise' }); });
          if (b.certAt) { const tc = Math.max(pv, +R2(wordT(k, b.certAt, where))); pv = tc + .8;
            code += `tl.to('#${id}c',{opacity:1,duration:.25,immediateRender:false},${R2(tc)});tl.to('#${id}b',{scale:${R2(Math.max(sc, 1) + .08)},duration:.3,immediateRender:false},${R2(tc)});tl.fromTo('#${id}b',{rotation:-2},{rotation:2,duration:.08,yoyo:true,repeat:9,ease:'none',immediateRender:false},${R2(tc + .3)});`;
            sfx.push({ t: tc, k: 'buzz' }); }
          if (b.popAt) { const tp = Math.max(pv + .4, +R2(wordT(k, b.popAt, where)));
            code += `tl.fromTo('#${id}p',{opacity:0,x:-260},{opacity:1,x:0,duration:.45,ease:'power2.in',immediateRender:false},${R2(tp - .45)});`
              + `tl.to('#${id}b',{scale:${R2(Math.max(sc, 1) + .35)},opacity:0,duration:.14,immediateRender:false},${R2(tp)});tl.to('#${id}h,#${id}p',{opacity:0,duration:.2,immediateRender:false},${R2(tp)});`
              + `tl.fromTo('#${id}x',{opacity:1,scale:.4},{opacity:0,scale:1.6,duration:.45,ease:'power2.out',immediateRender:false},${R2(tp)});tl.fromTo('#${id}q',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tp + .35)});`;
            sfx.push({ t: tp, k: 'thud' }, { t: tp + .35, k: 'pop' }); pv = tp + 1; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .3)});`;
          out(); break; }
        // boxed: « se mettre dans une case » — a cardboard box with a sticker `label` on the front, the token (face) squeezed inside, peeking;
        // shakes (0–3) = it rattles; openAt = the flaps fall open, the token pops up smiling and `others` (0–4) tags appear around: everything else it is
        case 'boxed': { const OT = (b.others || []).map(x => typeof x === 'string' ? { text: x } : x); if (OT.length > 4 || !b.label) throw new Error(`${where}: boxed needs label and 0–4 others`);
          const SH = (b.shakes || []).map(x => typeof x === 'string' ? {} : x);
          const boxSvg = `<svg viewBox="0 0 420 360" width="420" height="360"><g filter="${P}">
              <path id="${id}fl" d="M40 110 L10 40 L140 70 L150 110Z" fill="#d4a86a" stroke="#3a2e28" stroke-width="5"/><path id="${id}fr" d="M380 110 L410 40 L280 70 L270 110Z" fill="#d4a86a" stroke="#3a2e28" stroke-width="5"/>
              <rect x="40" y="110" width="340" height="240" fill="#c9965f" stroke="#3a2e28" stroke-width="6"/><path d="M40 110 L80 90 H340 L380 110" fill="#a87542" stroke="#3a2e28" stroke-width="5"/>
              <path d="M210 110 V350" stroke="#a87542" stroke-width="4" opacity=".6"/><path d="M60 330 l30 -20 M330 330 l-24 -16" stroke="#a87542" stroke-width="4"/></g></svg>`;
          const f0 = b.face ?? 'x:e-worried', f1 = b.faceAfter ?? 'x:e-happy';
          const POS = [[-360, -150], [360, -150], [-380, 110], [380, 110]];
          box(`<div class="st-bx">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bxw">
              <div class="st-bxk" id="${id}k"><div id="${id}k0">${iconSVG(ILLUS, f0, 150)}</div><div class="st-bxk1" id="${id}k1">${iconSVG(ILLUS, f1, 150)}</div></div>
              <div class="st-bxb" id="${id}b">${boxSvg}<div class="st-bxs" id="${id}s">${esc(b.label)}</div></div>
              ${OT.map((o, i) => `<div class="st-bxo" id="${id}o${i}" style="left:${710 + POS[i][0]}px;top:${300 + POS[i][1]}px">${esc(o.text)}</div>`).join('')}</div>
            ${b.endText ? `<div class="st-gkv" id="${id}v">${esc(b.endText)}</div>` : ''}${b.label2 ? `<div class="st-talb" id="${id}l">${esc(b.label2)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}k1,#${id} .st-bxo',{opacity:0},0);tl.set('#${id} .st-bxo',{xPercent:-50,yPercent:-50},0);tl.set('#${id}k',{y:110},0);tl.set('#${id}b',{transformOrigin:'50% 100%'},0);tl.set('#${id}fl',{svgOrigin:'40 110'},0);tl.set('#${id}fr',{svgOrigin:'380 110'},0);tl.set('#${id}s',{opacity:0},0);` + (b.endText ? `tl.set('#${id}v',{opacity:0},0);` : '') + (b.label2 ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}k0`, t + .2, iconSVG(ILLUS, f0, 150), .5) + `tl.fromTo('#${id}s',{opacity:0,scale:2,rotation:-12},{opacity:1,scale:1,rotation:-4,duration:.3,ease:'power3.in',immediateRender:false},${R2(t + .7)});`;
          sfx.push({ t: t + .95, k: 'stamp' });
          let pv = t + 1.4; SH.forEach((s, i) => { const ti = Math.max(pv, tAt(s, t + 1.6 + i * 1.3)); pv = ti + 1;
            code += `tl.fromTo('#${id}b',{rotation:-3},{rotation:3,duration:.07,yoyo:true,repeat:7,ease:'none',immediateRender:false},${R2(ti)});tl.fromTo('#${id}k',{y:110},{y:80,duration:.15,yoyo:true,repeat:1,immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'thud' }); });
          const to = Math.max(pv, b.openAt ? +R2(wordT(k, b.openAt, where)) : pv + .5);
          code += `tl.to('#${id}fl',{rotation:-120,duration:.4,ease:'back.out(1.4)',immediateRender:false},${R2(to)});tl.to('#${id}fr',{rotation:120,duration:.4,ease:'back.out(1.4)',immediateRender:false},${R2(to)});`
            + `tl.to('#${id}k',{y:-150,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(to + .2)});tl.to('#${id}k0',{opacity:0,duration:.2,immediateRender:false},${R2(to + .4)});tl.to('#${id}k1',{opacity:1,duration:.2,immediateRender:false},${R2(to + .4)});`
            + drawCode(`#${id}k1`, to + .4, iconSVG(ILLUS, f1, 150), .4) + `tl.to('#${id}s',{opacity:.45,rotation:12,y:40,duration:.4,immediateRender:false},${R2(to + .2)});`;
          sfx.push({ t: to, k: 'flip' }, { t: to + .2, k: 'rise' });
          pv = to + .9; OT.forEach((o, i) => { const ti = Math.max(pv, tAt(o, to + .9 + i * 1)); pv = ti + .5;
            code += `tl.fromTo('#${id}o${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2.2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (b.endText) { const tv = Math.max(pv, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv + .2); code += `tl.fromTo('#${id}v',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv)});`; sfx.push({ t: tv + .25, k: 'stamp' }); }
          if (b.label2) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .6)});`;
          out(); break; }
        // keys: practising the piano — a keyboard (10 white keys) and a melody `seq` of key indexes; each rep (1–4) plays it fast, the note at
        // `wrongAt` lands on the wrong key (red ✗, buzz) and the counter shows ×n; slowAt = metronome « ralentir » + the melody slowly, right key green ✓
        case 'keys': { const RP = (b.reps || []).map(x => typeof x === 'string' ? {} : x); if (!RP.length || RP.length > 4) throw new Error(`${where}: keys needs 1–4 reps`);
          const SQ = b.seq ?? [0, 2, 4, 5, 4, 2], WA = b.wrongAt ?? 3, WK = b.wrongKey ?? Math.min(9, SQ[WA] + 1), KW = 100;
          const kb = `<svg viewBox="0 0 1004 300" width="1004" height="300"><g filter="${P}"><rect x="0" y="0" width="1004" height="300" rx="18" fill="#3a2e28"/>
              ${Array.from({ length: 10 }, (_, i) => `<rect id="${id}w${i}" x="${2 + i * KW}" y="40" width="${KW - 4}" height="250" rx="8" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/>`).join('')}
              ${[0, 1, 3, 4, 5, 7, 8].map(i => `<rect x="${2 + i * KW + 66}" y="40" width="60" height="150" rx="6" fill="#2a211c"/>`).join('')}
              <rect x="0" y="0" width="1004" height="44" rx="12" fill="#7a5434"/></g></svg>`;
          box(`<div class="st-pn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-pnw"><div class="st-pnk" id="${id}kb">${kb}</div>
              <div class="st-pnc" id="${id}c"></div><div class="st-pnx" id="${id}x">✗</div><div class="st-pnv" id="${id}v">✓</div>
              ${b.slowAt ? `<div class="st-pns" id="${id}s"><svg viewBox="0 0 120 150" width="96" height="120"><g filter="${P}"><path d="M30 140 L50 20 H70 L90 140Z" fill="#b8552a" stroke="#3a2e28" stroke-width="5"/><path id="${id}m" d="M60 120 L60 36" stroke="#3a2e28" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="120" r="7" fill="#3a2e28"/></g></svg><b>${esc(b.slowText ?? 'ralentir…')}</b></div>` : ''}</div>
            ${b.endText ? `<div class="st-gkv" id="${id}e">${esc(b.endText)}</div>` : ''}${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          const kx = i => 2 + i * KW + KW / 2;
          popIn(); code += `tl.set('#${id}c,#${id}x,#${id}v',{opacity:0},0);` + (b.slowAt ? `tl.set('#${id}s',{opacity:0},0);tl.set('#${id}m',{svgOrigin:'60 120'},0);` : '') + (b.endText ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const press = (key, tt, col, dur) => `tl.to('#${id}w${key}',{attr:{fill:'${col}'},y:6,duration:.05,immediateRender:false},${R2(tt)});tl.to('#${id}w${key}',{attr:{fill:'#fffaf0'},y:0,duration:.12,immediateRender:false},${R2(tt + dur)});`;
          let pv = t + .5; RP.forEach((r, i) => { const ti = Math.max(pv, tAt(r, t + .6 + i * 2.4)); const step = .26;
            SQ.forEach((key, j) => { const tt = ti + j * step, wrong = j === WA; code += press(wrong ? WK : key, tt, wrong ? '#e8907e' : '#f3c96b', .18); sfx.push({ t: tt, k: wrong ? 'buzz' : 'tick' }); });
            const tw = ti + WA * step; code += `tl.set('#${id}x',{left:${kx(WK)}},0);tl.fromTo('#${id}x',{opacity:0,scale:2},{opacity:1,scale:1,duration:.2,immediateRender:false},${R2(tw)});tl.to('#${id}x',{opacity:0,duration:.3,immediateRender:false},${R2(tw + .7)});`;
            code += `(function(){const el=document.getElementById('${id}c');tl.call(()=>{el.textContent='×${i + 1}';},null,${R2(ti)});})();tl.fromTo('#${id}c',{opacity:0,scale:1.8},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            pv = ti + SQ.length * step + .6; });
          if (b.slowAt) { const ts = Math.max(pv, +R2(wordT(k, b.slowAt, where))), step = .62;
            code += `tl.fromTo('#${id}s',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ts)});tl.to('#${id}c',{opacity:0,duration:.25,immediateRender:false},${R2(ts)});`
              + `tl.fromTo('#${id}m',{rotation:-24},{rotation:24,duration:${step},yoyo:true,repeat:${SQ.length + 1},ease:'sine.inOut',immediateRender:false},${R2(ts + .3)});`;
            SQ.forEach((key, j) => { const tt = ts + .6 + j * step, ok = j === WA; code += press(key, tt, ok ? '#a8d08d' : '#f3c96b', ok ? .45 : .3); sfx.push({ t: tt, k: ok ? 'ding' : 'tick' });
              if (ok) code += `tl.set('#${id}v',{left:${kx(key)}},0);tl.fromTo('#${id}v',{opacity:0,scale:2},{opacity:1,scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},${R2(tt)});`; });
            pv = ts + .6 + SQ.length * step + .3; }
          if (b.endText) { const tv = Math.max(pv, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv); code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tv)});`; sfx.push({ t: tv + .25, k: 'stamp' }); pv = tv + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .5)});`;
          out(); break; }
        // ---------- comeback kit (2026-12-14, ep51 — make 2027 your comeback year) ----------
        // form: a sign-up form, the pencil hesitates between the boxes (hover), ticks one (pickAt), optional stamp
        case 'form': { const O = b.options || ['Oui', 'Non'], HV = b.hover || []; if (O.length < 2 || O.length > 3 || !b.q || HV.length > 4) throw new Error(`${where}: form needs q, 2–3 options, 0–4 hover`);
          const RY = i => 300 + i * 96, BX = -10;
          const pen = `<svg viewBox="0 0 130 130" width="130" height="130" style="transform:scaleX(-1)"><g filter="${P}"><path d="M8 122 L22 84 L98 8 L122 32 L46 108Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M8 122 L22 84 L46 108Z" fill="#f2dcb8" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><path d="M8 122 l6 -16 l10 10Z" fill="#3a2e28"/><path d="M86 20 l24 24" stroke="#e8907e" stroke-width="14"/></g></svg>`;
          box(`<div class="st-y7f">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7fc"><div class="st-y7fh">${esc(b.head ?? 'Inscription')}</div>
              <div class="st-y7fq">«\u00a0${esc(b.q).replace(/ ([?!:;])/g, '\u00a0$1')}\u00a0»</div>
              ${O.map((o, i) => `<div class="st-y7fo" style="top:${RY(i)}px"><span id="${id}x${i}"><svg viewBox="0 0 64 64" width="64" height="64"><path id="${id}k${i}" d="M12 34 L26 48 L54 12" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none" stroke="#2f4d7a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>${esc(o)}</b></div>`).join('')}
              <div class="st-y7fp" id="${id}p">${pen}</div>
              ${b.stamp ? `<div class="st-y7fs" id="${id}s">${esc(b.stamp)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}p',{opacity:0,x:${BX},y:${RY(0) - 88}},0);` + (b.stamp ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}p',{opacity:1,duration:.3,immediateRender:false},${R2(t + .7)});`;
          const go = (i, ti, wig = true) => { code += `tl.to('#${id}p',{x:${BX},y:${RY(i) - 88},duration:.45,ease:'power2.inOut',immediateRender:false},${R2(ti)});`;
            if (wig) code += `tl.to('#${id}p',{rotation:-6,duration:.12,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(ti + .45)});`; sfx.push({ t: ti, k: 'swish' }); };
          let pv = t + 1.1; HV.forEach((h, j) => { const ti = Math.max(pv, tAt(h, pv + .9)); go((j + 1) % O.length, ti); pv = ti + 1; });
          const pick = b.pick ?? O.length - 1, tp = Math.max(pv, b.pickAt ? +R2(wordT(k, b.pickAt, where)) : pv + .6);
          go(pick, tp - .5, false);
          code += `tl.to('#${id}k${pick}',{strokeDashoffset:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(tp)});tl.to('#${id}x${pick}',{backgroundColor:'#dfe8f4',duration:.2,immediateRender:false},${R2(tp)});`;
          code += `tl.to('#${id}p',{x:${BX - 120},y:${RY(pick) - 160},opacity:0,duration:.5,ease:'power2.in',immediateRender:false},${R2(tp + .5)});`;
          sfx.push({ t: tp, k: 'scribble' });
          if (b.stamp) { const ts = b.stampAt ? Math.max(tp + .4, +R2(wordT(k, b.stampAt, where))) : tp + 1; code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2,rotation:-18},{opacity:1,scale:1,rotation:-6,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(ts)});`; sfx.push({ t: ts, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tp + 1.4)});`;
          out(); break; }
        // easel: a canvas on an easel; a wobbly cup is drawn part by part (strokes), pencil wiggles; caption handwritten at captionAt
        case 'easel': { const ST = b.strokes || [{}]; if (!ST.length || ST.length > 4) throw new Error(`${where}: easel needs 1–4 strokes`);
          const W = 'stroke="#3a2e28" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"';
          const PARTS = b.icon ? [] : [`<path ${W} d="M150 150 C146 200 158 250 166 282 C210 298 262 296 300 280 C310 240 314 196 312 146 C260 160 200 158 150 150Z"/>`,
            `<path ${W} d="M312 182 C362 176 372 238 304 250"/>`, `<path ${W} d="M110 296 C170 326 300 330 352 296"/>`,
            `<path ${W} d="M200 128 C186 108 214 92 200 70 M244 126 C230 104 258 90 244 66" stroke-width="6"/>`];
          const per = Math.ceil(PARTS.length / ST.length);
          const art = b.icon ? `<g transform="translate(230 200)">${iconSVG(ILLUS, b.icon, 260)}</g>` : PARTS.map((p, i) => `<g id="${id}g${Math.min(ST.length - 1, Math.floor(i / per))}_${i}">${p}</g>`).join('');
          box(`<div class="st-y7e">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7ew"><svg viewBox="0 0 560 620" width="560" height="620"><g filter="${P}">
              <path d="M90 600 L230 20 L370 600 M230 20 V610 M60 470 H400" stroke="#9a6a40" stroke-width="16" stroke-linecap="round" fill="none"/>
              <rect x="40" y="40" width="460" height="380" fill="#fbf6ea" stroke="#cdbf9f" stroke-width="5"/><rect x="30" y="420" width="480" height="18" rx="6" fill="#7a5434"/></g>
              <g transform="translate(20 10)" id="${id}a">${art}</g></svg>
              <div class="st-y7ep" id="${id}p"><svg viewBox="0 0 130 130" width="110" height="110"><path d="M8 122 L22 84 L98 8 L122 32 L46 108Z" fill="#8fb3c9" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M8 122 L22 84 L46 108Z" fill="#f2dcb8" stroke="#3a2e28" stroke-width="5"/><path d="M8 122 l6 -16 l10 10Z" fill="#3a2e28"/></svg></div>
              ${b.caption ? `<div class="st-y7ec" id="${id}c">${esc(b.caption)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id}p',{opacity:0},0);` + (b.caption ? `tl.set('#${id}c',{opacity:0,clipPath:'inset(0% 100% 0% 0%)'},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TS = ST.map((s, j) => { const ti = Math.max(pv, tAt(s, t + .5 + j * 1.4)); pv = ti + .9; return ti; });
          code += `tl.to('#${id}p',{opacity:1,duration:.3,immediateRender:false},${R2(TS[0] - .2)});`;
          TS.forEach((ti, j) => { if (b.icon) code += drawCode(`#${id}a`, ti, art, 1.2);
            else code += `tl.to('#${id}a [id^="${id}g${j}_"] path',{strokeDashoffset:0,duration:.8,ease:'power1.inOut',stagger:.25,immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}p',{x:0,y:0,rotation:0},{x:${j % 2 ? -40 : 40},y:${j % 2 ? 30 : -20},rotation:${j % 2 ? 8 : -8},duration:.2,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(ti)});`;
            sfx.push({ t: ti, k: 'scribble' }); if (b.icon) return; });
          if (b.caption) { const tc = Math.max(pv, b.captionAt ? +R2(wordT(k, b.captionAt, where)) : pv + .3);
            code += `tl.set('#${id}c',{opacity:1},${R2(tc)});tl.to('#${id}c',{clipPath:'inset(0% 0% 0% 0%)',duration:.7,ease:'none',immediateRender:false},${R2(tc)});`; sfx.push({ t: tc, k: 'scribble' }); pv = tc + .8; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // slots: a timetable board; each row pops in, then is crossed out (v:x ✗), circled (v:ok ✓) or left with a « ? » at its mark time
        case 'slots': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (I.length < 2 || I.length > 5) throw new Error(`${where}: slots needs 2–5 items`);
          box(`<div class="st-y7s">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7sb"${b.width ? ` style="width:${b.width}px"` : ''}><div class="st-y7sh">${b.icon ? iconSVG(ILLUS, b.icon, 70) : ''}<b>${esc(b.head ?? 'Horaires')}</b></div>
              ${I.map((x, i) => `<div class="st-y7sr" id="${id}r${i}"><i>◷</i><span id="${id}t${i}">${esc(x.text)}</span>
                ${x.v === 'x' ? `<em class="x" id="${id}s${i}"></em><u class="x" id="${id}m${i}">✗</u>` : x.v === 'ok' ? `<svg class="st-y7so" viewBox="0 0 700 110" preserveAspectRatio="none"><path id="${id}s${i}" d="M40 60 C40 10 660 6 670 52 C676 100 60 108 30 64 C20 40 80 22 140 18" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none" stroke="#5f8a4a" stroke-width="7" stroke-linecap="round"/></svg><u class="ok" id="${id}m${i}">✓</u>` : x.v === '?' ? `<u class="q" id="${id}m${i}">?</u>` : ''}</div>`).join('')}</div>
            ${b.endText ? `<div class="st-y7se" id="${id}e">${esc(b.endText)}</div>` : ''}
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-y7sr',{opacity:0},0);tl.set('#${id} .st-y7sr u',{opacity:0},0);tl.set('#${id} em.x',{scaleX:0,transformOrigin:'0% 50%'},0);` + (b.endText ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          if (b.icon) code += drawCode(`#${id} .st-y7sh`, t + .2, iconSVG(ILLUS, b.icon, 70), .6);
          let pv = t + .4;
          I.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .5 + i * .9)); pv = ti + .4;
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:-40},{opacity:1,x:0,duration:.4,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' });
            if (!x.v) return; const tm = Math.max(ti + .5, x.mark ? +R2(wordT(k, { c: x.mark.c ?? b.c, w: x.mark.w }, where)) : ti + .7); pv = Math.max(pv, tm + .3);
            if (x.v === 'x') { code += `tl.to('#${id}s${i}',{scaleX:1,duration:.35,ease:'power2.out',immediateRender:false},${R2(tm)});tl.to('#${id}t${i}',{color:'#a08a80',duration:.3,immediateRender:false},${R2(tm)});`; sfx.push({ t: tm, k: 'scribble' }, { t: tm + .35, k: 'buzz' }); }
            if (x.v === 'ok') { code += `tl.to('#${id}s${i}',{strokeDashoffset:0,duration:.5,ease:'power1.inOut',immediateRender:false},${R2(tm)});`; sfx.push({ t: tm, k: 'scribble' }, { t: tm + .45, k: 'ding' }); }
            code += `tl.fromTo('#${id}m${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(tm + .35)});`; });
          if (b.endText) { const te = Math.max(pv + .3, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv + .5); code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(te)});`; sfx.push({ t: te, k: 'stamp' }); pv = te + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // yearbar: a 12-month ribbon (Jan → Dec) of the year; marks = pins dropped on a date (m = months from Jan 1, e.g. .55 = Jan 18) with a label;
        // spans = brackets under a stretch (« la première semaine » vs « toute l'année »)
        case 'yearbar': { const M = (b.marks || []).map(x => typeof x === 'string' ? { text: x } : x), SP = b.spans || []; if (M.length > 5 || SP.length > 2 || (!M.length && !SP.length)) throw new Error(`${where}: yearbar needs 1–5 marks and/or 1–2 spans`);
          const X0 = 60, CW = 105, X = m => R2(X0 + m * CW), LX = []; M.forEach((x, i) => { const wdt = x.text.length * 17 + 50, want = X(x.m ?? 0); LX[i] = Math.round(Math.max(+want, i ? LX[i - 1] + (M[i - 1].text.length * 17 + 50) / 2 + wdt / 2 + 24 : wdt / 2 + 10)); }); const MO = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
          box(`<div class="st-y7y">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7yw">${b.title ? '' : `<div class="st-y7yy">${esc(b.year ?? '2027')}</div>`}
              ${MO.map((m, i) => `<div class="st-y7ym${i ? '' : ' j'}" style="left:${X0 + i * CW}px">${m}</div>`).join('')}
              <svg class="st-y7yl" viewBox="0 0 1380 420" width="1380" height="420">${M.map((x, i) => `<path id="${id}ln${i}" d="M${X(x.m ?? 0)} 112 L${LX[i]} 60" stroke="#c8553d" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none"/>`).join('')}</svg>
              ${M.map((x, i) => `<div class="st-y7yp" id="${id}p${i}" style="left:${X(x.m ?? 0)}px"><span></span></div><b class="st-y7yb" id="${id}b${i}" style="left:${LX[i]}px">${esc(x.text)}</b>`).join('')}
              ${SP.map((s, i) => `<div class="st-y7ys${i ? ' b' : ''}" id="${id}s${i}" style="left:${X(s.from ?? 0)}px;width:${R2(Math.max(44, (s.to - (s.from ?? 0)) * CW))}px;top:${200 + i * 92}px"><em></em><b>${esc(s.text)}</b></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 430);
          popIn(); code += `tl.set('#${id} .st-y7ym',{opacity:0},0);tl.set('#${id} .st-y7yp,#${id} .st-y7yb',{opacity:0},0);tl.set('#${id} .st-y7yb',{xPercent:-50},0);tl.set('#${id} .st-y7ys',{opacity:0},0);tl.set('#${id} .st-y7ys em',{scaleX:0,transformOrigin:'0% 50%'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id} .st-y7ym',{opacity:0,y:20},{opacity:1,y:0,duration:.3,stagger:.05,ease:'back.out(2)',immediateRender:false},${R2(t + .2)});`; sfx.push({ t: t + .2, k: 'tick' });
          let pv = t + .9;
          M.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + 1 + i * 1.2)); pv = ti + .5;
            code += `tl.fromTo('#${id}p${i}',{opacity:0,y:-120},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(ti)});`;
            code += `tl.to('#${id}ln${i}',{strokeDashoffset:0,duration:.3,ease:'power1.out',immediateRender:false},${R2(ti + .4)});tl.fromTo('#${id}b${i}',{opacity:0,y:16},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .6)});`;
            sfx.push({ t: ti + .3, k: 'tap' }); });
          SP.forEach((s, i) => { const ti = Math.max(pv, tAt(s, pv + .4)); pv = ti + .6;
            code += `tl.set('#${id}s${i}',{opacity:1},${R2(ti)});tl.to('#${id}s${i} em',{scaleX:1,duration:${R2(.3 + .06 * (s.to - (s.from ?? 0)))},ease:'power2.out',immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}s${i} b',{opacity:0,y:10},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .3)});`; sfx.push({ t: ti, k: 'swish' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // excuse: a long prepared justification unrolls line by line (left); at reply a short answer bubble pops (right) and the long paper crumples away
        case 'excuse': { const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x); if (L.length < 2 || L.length > 6 || !b.reply) throw new Error(`${where}: excuse needs 2–6 lines and reply`);
          const rp = typeof b.reply === 'string' ? { text: b.reply } : b.reply;
          box(`<div class="st-y7x">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7xw">
              <div class="st-y7xp" id="${id}p"><div class="st-y7xh">${esc(b.head ?? 'Ce que j\'avais préparé')}</div>${L.map((x, i) => `<div class="st-y7xl" id="${id}l${i}">${esc(x.text)}</div>`).join('')}<div class="st-y7xd">…</div></div>
              <div class="st-y7xr" id="${id}r">${b.who ? `<small>${esc(b.who)}</small>` : ''}<b>« ${esc(rp.text)} »</b></div>
              ${b.endText ? `<div class="st-y7xe" id="${id}e">${esc(b.endText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-y7xl',{opacity:0},0);tl.set('#${id}r',{opacity:0},0);tl.set('#${id}p',{transformOrigin:'50% 50%'},0);` + (b.endText ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          const tr0 = tAt(rp, t + 1 + L.length * 1.2); let pv = t + .4;
          L.forEach((x, i) => { const ti = Math.min(tr0 - .4, Math.max(pv, tAt(x, t + .5 + i * .9))); pv = ti + .35;
            code += `tl.fromTo('#${id}l${i}',{opacity:0,x:-30},{opacity:1,x:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'scribble' }); });
          const tr = Math.max(pv + .3, tr0);
          code += `tl.fromTo('#${id}r',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tr)});`;
          code += `tl.to('#${id}p',{scale:.32,rotation:-24,x:-60,y:170,opacity:.55,duration:.6,ease:'power2.in',immediateRender:false},${R2(tr + .5)});`;
          sfx.push({ t: tr, k: 'pop' }, { t: tr + .5, k: 'paper' });
          if (b.endText) { const te = Math.max(tr + 1, b.endAt ? +R2(wordT(k, b.endAt, where)) : tr + 1.2); code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(te)});`; sfx.push({ t: te, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tr + 1.6)});`;
          out(); break; }
        // later: two lanes. Top « une pause »: track draws, ⏸ + card (pauseAt), then ▶ + the track goes on to the flag + card (backAt) ✓.
        // Bottom « plus tard… »: track draws, turns dashed and fades into a fog cloud with « plus tard… » (laterAt)
        case 'later': { if (!b.pause || !b.back) throw new Error(`${where}: later needs pause and back`);
          const tP = b.pauseAt ? +R2(wordT(k, b.pauseAt, where)) : t + 1, tB = Math.max(tP + 1.2, b.backAt ? +R2(wordT(k, b.backAt, where)) : tP + 2), tL = Math.max(t + 1, b.laterAt ? +R2(wordT(k, b.laterAt, where)) : tB + 1.4);
          const lane = (y, c) => `<path id="${id}${c}" d="M60 ${y} H${c === 'a' ? 600 : 560}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" stroke="#3a2e28" stroke-width="12" stroke-linecap="round" fill="none"/>`;
          const svg = `<svg viewBox="0 0 1400 520" width="1400" height="520"><g filter="${P}">${lane(130, 'a')}
              <path id="${id}a2" d="M720 130 H1240" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" stroke="#5f8a4a" stroke-width="12" stroke-linecap="round" fill="none"/>
              <g id="${id}f"><path d="M1270 160 V50" stroke="#3a2e28" stroke-width="7"/><path d="M1270 52 H1340 L1322 74 L1340 96 H1270Z" fill="#5f8a4a" stroke="#3a2e28" stroke-width="5"/></g>
              ${lane(390, 'b')}<path id="${id}b2" d="M580 390 H1000" stroke="#3a2e28" stroke-width="10" stroke-dasharray="10 26" stroke-linecap="round" fill="none" opacity="0"/>
              <g id="${id}fg" opacity="0"><ellipse cx="1080" cy="380" rx="230" ry="80" fill="#d9dde3"/><ellipse cx="980" cy="350" rx="120" ry="60" fill="#e6e9ee"/><ellipse cx="1180" cy="356" rx="130" ry="64" fill="#e3e6eb"/><ellipse cx="1080" cy="410" rx="200" ry="50" fill="#eef0f3"/></g></g></svg>`;
          box(`<div class="st-y7l">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-y7lw">${svg}
              <div class="st-y7ln a">${esc(b.topLabel ?? 'une pause')}</div><div class="st-y7ln b">${esc(b.bottomLabel ?? 'sans rien décider')}</div>
              <div class="st-y7lb" id="${id}pb">⏸</div><div class="st-y7lc" id="${id}pc">${esc(b.pause)}</div>
              <div class="st-y7lb g" id="${id}bb">▶</div><div class="st-y7lc g" id="${id}bc">${esc(b.back)}<u>✓</u></div>
              <div class="st-y7lf" id="${id}lt">${esc(b.later ?? 'plus tard…')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id}pb,#${id}pc,#${id}bb,#${id}bc,#${id}lt,#${id}f',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}a',{strokeDashoffset:0,duration:.8,ease:'power1.inOut',immediateRender:false},${R2(Math.min(tP - .8, t + .3))});tl.to('#${id}b',{strokeDashoffset:0,duration:.8,ease:'power1.inOut',immediateRender:false},${R2(Math.min(tL - .8, t + .5))});`;
          code += `tl.fromTo('#${id}pb',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tP)});tl.fromTo('#${id}pc',{opacity:0,y:-20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tP + .2)});`;
          code += `tl.to('#${id}pb',{opacity:0,scale:.5,duration:.2,immediateRender:false},${R2(tB - .1)});tl.fromTo('#${id}bb',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tB)});`;
          code += `tl.to('#${id}a2',{strokeDashoffset:0,duration:.7,ease:'power1.inOut',immediateRender:false},${R2(tB + .2)});tl.fromTo('#${id}f',{opacity:0,y:-30},{opacity:1,y:0,duration:.4,ease:'bounce.out',immediateRender:false},${R2(tB + .8)});tl.fromTo('#${id}bc',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tB + .9)});`;
          code += `tl.to('#${id}b2',{opacity:.8,duration:.5,immediateRender:false},${R2(tL)});tl.to('#${id}fg',{opacity:1,duration:.8,immediateRender:false},${R2(tL + .3)});tl.fromTo('#${id}lt',{opacity:0,x:-30},{opacity:1,x:0,duration:.6,ease:'power2.out',immediateRender:false},${R2(tL + .7)});`;
          code += `tl.to('#${id}b2',{opacity:.15,duration:1.2,immediateRender:false},${R2(tL + 1.4)});tl.to('#${id}lt',{opacity:.45,duration:1.2,immediateRender:false},${R2(tL + 1.6)});`;
          sfx.push({ t: tP, k: 'click' }, { t: tB, k: 'click' }, { t: tB + .9, k: 'ding' }, { t: tL + .3, k: 'whoosh' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : Math.max(tB, tL) + 1.6)});`;
          out(); break; }
        // ---------- bal kit (2026-12-16, ep54 — make 2027 your hottest year yet) ----------
        // outfit: a dress form; each item tag slides in on the right and its drawing lands on the form; optional stamp (« le compteur d'eau ! »)
        case 'outfit': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!I.length || I.length > 5) throw new Error(`${where}: outfit needs 1–5 items`);
          const WEAR = { bouche: [180, 142, .8], boucles: [180, 112, 2], veste: [180, 316, 2.7], chemise: [180, 316, 2.7], pull: [180, 316, 2.7], lunettes: [180, 96, 1.6] };
          const wearOf = x => { const w = (x.wear || x.icon || '').replace(/^k:/, ''); return WEAR[w] && KICON[w] ? `<g transform="translate(${WEAR[w][0]} ${WEAR[w][1]}) scale(${WEAR[w][2]})">${KICON[w]}</g>` : ''; };
          box(`<div class="st-h7o">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7ow">
              <svg class="st-h7om" viewBox="0 0 360 560" width="360" height="560"><g filter="${P}">
                <path d="M180 540 V470 M120 548 H240" stroke="#6b4a36" stroke-width="12" stroke-linecap="round"/>
                <path d="M110 196 C80 214 70 260 84 330 C96 390 92 430 100 470 H260 C268 430 264 390 276 330 C290 260 280 214 250 196 C220 184 140 184 110 196Z" fill="#efe2c8" stroke="#3a2e28" stroke-width="5"/>
                <path d="M160 160 H200 V194 H160Z" fill="#efe2c8" stroke="#3a2e28" stroke-width="5"/>
                <ellipse cx="180" cy="108" rx="58" ry="66" fill="#efe2c8" stroke="#3a2e28" stroke-width="5"/>
                <path d="M100 470 H260" stroke="#3a2e28" stroke-width="5"/></g>
                ${I.map((x, i) => wearOf(x) ? `<g id="${id}w${i}" opacity="0">${wearOf(x)}</g>` : '').join('')}</svg>
              <div class="st-h7ol">${I.map((x, i) => `<div class="st-h7ot" id="${id}t${i}">${x.icon ? `<span>${iconSVG(ILLUS, x.icon, 96)}</span>` : ''}<b>${esc(x.text)}</b></div>`).join('')}</div>
              ${b.stamp ? `<div class="st-h7os" id="${id}s">${esc(b.stamp)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-h7ot',{opacity:0},0);` + (b.stamp ? `tl.set('#${id}s',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3;
          I.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .4 + i * 1.1)); pv = ti + .5;
            code += `tl.fromTo('#${id}t${i}',{opacity:0,x:120},{opacity:1,x:0,duration:.45,ease:'back.out(1.6)',immediateRender:false},${R2(ti)});`;
            if (x.icon) code += drawCode(`#${id}t${i} span`, ti + .1, iconSVG(ILLUS, x.icon, 96), .6);
            if (wearOf(x)) code += `tl.fromTo('#${id}w${i}',{opacity:0},{opacity:1,duration:.4,immediateRender:false},${R2(ti + .5)});`;
            sfx.push({ t: ti, k: 'swish' }, { t: ti + .5, k: 'pop' }); });
          if (b.stamp) { const ts = Math.max(pv + .2, b.stampAt ? +R2(wordT(k, b.stampAt, where)) : pv + .6); code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-5,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(ts)});`; sfx.push({ t: ts, k: 'stamp' }); pv = ts + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // wardrobe: doors open on hangers (items pop in); pick = that item slides out to the right and grows; back = it almost goes back in
        //           (slides half way, shakes, comes out again — « j'ai failli la remettre »); count = a badge « ×2 » under it
        case 'wardrobe': { const I = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!I.length || I.length > 5) throw new Error(`${where}: wardrobe needs 1–5 items`);
          const W = 520, step = W / I.length, pick = b.pick;
          box(`<div class="st-h7w">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7ww">
              <svg class="st-h7wc" viewBox="0 0 640 620" width="640" height="620"><g filter="${P}">
                <rect x="20" y="20" width="600" height="580" rx="14" fill="#8a5a3a" stroke="#3a2e28" stroke-width="6"/>
                <rect x="50" y="56" width="540" height="520" fill="#4a3426"/><path d="M60 110 H580" stroke="#c9c9cf" stroke-width="10" stroke-linecap="round"/>
                <rect x="10" y="600" width="620" height="16" rx="6" fill="#6b4a36"/></g></svg>
              ${I.map((x, i) => `<div class="st-h7wh" id="${id}h${i}" style="left:${(60 + step * (i + .5)).toFixed(0)}px"><svg viewBox="-60 -10 120 60" width="120" height="60"><path d="M0 6 C0 -6 12 -6 12 2 C12 8 4 10 0 16 L-52 44 H52 L0 16" stroke="#e2c79a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
                <span>${iconSVG(ILLUS, x.icon || 'k:veste', 300)}</span><b id="${id}t${i}"${i % 2 ? ' class="lo"' : ''}>${esc(x.text)}</b></div>`).join('')}
              <div class="st-h7wd l" id="${id}dl"></div><div class="st-h7wd r" id="${id}dr"></div>
              ${b.count ? `<div class="st-h7wn" id="${id}n">${esc(b.count)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-h7wh',{opacity:0},0);tl.set('#${id} .st-h7wh b',{opacity:0},0);` + (b.count ? `tl.set('#${id}n',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}dl',{scaleX:.12,duration:.6,ease:'power2.inOut',immediateRender:false},${R2(t + .4)});tl.to('#${id}dr',{scaleX:.12,duration:.6,ease:'power2.inOut',immediateRender:false},${R2(t + .4)});`; sfx.push({ t: t + .4, k: 'card' });
          let pv = t + .9;
          I.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + 1 + i * .5)); pv = ti + .35;
            code += `tl.fromTo('#${id}h${i}',{opacity:0,y:-30},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});` + drawCode(`#${id}h${i} span`, ti, iconSVG(ILLUS, x.icon || 'k:veste', 300), .6);
            code += `tl.to('#${id}h${i} b',{opacity:1,duration:.3,immediateRender:false},${R2(ti + .4)});`; sfx.push({ t: ti, k: 'pop' }); });
          if (pick !== undefined) { const dx = 1010 - (60 + step * (pick + .5)), tp = Math.max(pv + .2, b.pickAt ? +R2(wordT(k, b.pickAt, where)) : pv + .5);
            code += `tl.to('#${id}h${pick}',{x:${dx.toFixed(0)},scale:1.35,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tp)});`; sfx.push({ t: tp, k: 'whoosh' }); pv = tp + .8;
            if (b.back) { const tb = Math.max(pv, +R2(wordT(k, { c: b.back.c ?? b.c, w: b.back.w }, where)));
              code += `tl.to('#${id}h${pick}',{x:${(dx * .5).toFixed(0)},scale:1.1,duration:.5,ease:'power2.in',immediateRender:false},${R2(tb)});`
                + `tl.to('#${id}h${pick}',{rotation:-7,duration:.1,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(tb + .5)});`
                + `tl.to('#${id}h${pick}',{x:${dx.toFixed(0)},scale:1.35,rotation:0,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(tb + 1.15)});`; sfx.push({ t: tb, k: 'swish' }, { t: tb + 1.15, k: 'pop' }); pv = tb + 1.7; }
            if (b.count) { const tn = Math.max(pv, b.countAt ? +R2(wordT(k, b.countAt, where)) : pv + .3); code += `tl.fromTo('#${id}n',{opacity:0,scale:2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.35,ease:'back.out(1.8)',immediateRender:false},${R2(tn)});`; sfx.push({ t: tn, k: 'stamp' }); pv = tn + .4; } }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // mirror: a bathroom mirror with Léa's or Mathieu's face; sparkles + a handwritten thought (say); glassesAt = the glasses lift off;
        //         blurAt = the reflection goes blurry (offset ghost copies wobble) + « flou » note
        case 'mirror': { const who = b.face || 'mat', say = typeof b.say === 'string' ? { text: b.say } : b.say;
          const HAIR = who === 'lea' ? `<path d="M88 150 C80 60 220 40 220 150 C228 210 226 250 236 280 H196 C204 230 206 190 200 150 C170 140 130 136 104 150 C100 200 100 240 110 280 H70 C82 250 84 200 88 150Z" fill="#6b4a36"/>`
            : `${[[100, 100], [124, 76], [156, 64], [190, 70], [214, 92], [222, 124], [92, 132]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#4a3426"/>`).join('')}`;
          const FACE = g => `<g>${who === 'lea' ? HAIR : ''}<path d="M138 250 H182 V290 H138Z" fill="#f2d3b8"/><ellipse cx="160" cy="160" rx="72" ry="88" fill="#f2d3b8" stroke="#3a2e28" stroke-width="4"/>${who === 'lea' ? '' : HAIR}
              <circle cx="134" cy="162" r="6" fill="#3a2e28"/><circle cx="186" cy="162" r="6" fill="#3a2e28"/><path d="M134 206 Q160 228 186 206" stroke="#3a2e28" stroke-width="5" fill="none" stroke-linecap="round"/>
              <circle cx="120" cy="190" r="10" fill="#e8907e" opacity=".5"/><circle cx="200" cy="190" r="10" fill="#e8907e" opacity=".5"/>
              ${g ? `<g id="${id}g"><circle cx="134" cy="160" r="24" fill="none" stroke="#3a2e28" stroke-width="5"/><circle cx="186" cy="160" r="24" fill="none" stroke="#3a2e28" stroke-width="5"/><path d="M158 160 H162 M110 156 L92 150 M210 156 L228 150" stroke="#3a2e28" stroke-width="5"/></g>` : ''}
              ${b.brush ? `<g transform="translate(196 214) rotate(-20)"><rect x="0" y="-5" width="80" height="10" rx="5" fill="#8fb3c9" stroke="#3a2e28" stroke-width="3"/><rect x="-4" y="-14" width="22" height="10" fill="#fffaf0" stroke="#3a2e28" stroke-width="2"/></g>` : ''}</g>`;
          const glasses = who === 'mat' && b.glasses !== false;
          box(`<div class="st-h7m">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7mw">
              <svg viewBox="0 0 520 620" width="520" height="620"><g filter="${P}"><ellipse cx="260" cy="300" rx="230" ry="280" fill="#d9b25a" stroke="#3a2e28" stroke-width="6"/><ellipse cx="260" cy="300" rx="196" ry="246" fill="#dfeef3" stroke="#3a2e28" stroke-width="4"/>
                <path d="M120 150 L180 100 M130 200 L220 120" stroke="#fffaf0" stroke-width="10" stroke-linecap="round" opacity=".7"/></g>
                <g transform="translate(100 150)"><g id="${id}f">${FACE(glasses)}</g><g id="${id}b" opacity="0">${[[-12, 4], [12, -4], [0, 10]].map(([dx, dy]) => `<g transform="translate(${dx} ${dy})" opacity=".4">${FACE(false).replace(`id="${id}g"`, '')}</g>`).join('')}</g></g>
                ${[[90, 120], [420, 160], [400, 470], [110, 450]].map(([x, y], i) => `<path id="${id}k${i}" d="M${x} ${y - 22} L${x + 6} ${y - 6} L${x + 22} ${y} L${x + 6} ${y + 6} L${x} ${y + 22} L${x - 6} ${y + 6} L${x - 22} ${y} L${x - 6} ${y - 6}Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/>`).join('')}</svg>
              ${say ? `<div class="st-h7ms" id="${id}s">« ${esc(say.text)} »</div>` : ''}
              ${b.blurAt ? `<div class="st-h7mb" id="${id}x">${esc(b.blurText ?? 'flou…')}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          usesCaveat = true; popIn(); code += `tl.set('#${id} [id^="${id}k"]',{opacity:0,scale:.2,transformOrigin:'50% 50%'},0);` + (say ? `tl.set('#${id}s',{opacity:0,clipPath:'inset(0% 100% 0% 0%)'},0);` : '') + (b.blurAt ? `tl.set('#${id}x',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .6;
          if (say) { const ts = Math.max(pv, tAt(say, pv + .4)); code += `tl.to('#${id} [id^="${id}k"]',{opacity:1,scale:1,duration:.35,stagger:.12,ease:'back.out(2.5)',immediateRender:false},${R2(ts)});tl.to('#${id} [id^="${id}k"]',{scale:.6,duration:.4,yoyo:true,repeat:3,stagger:.1,ease:'sine.inOut',immediateRender:false},${R2(ts + .6)});`;
            code += `tl.set('#${id}s',{opacity:1},${R2(ts)});tl.to('#${id}s',{clipPath:'inset(0% 0% 0% 0%)',duration:.9,ease:'none',immediateRender:false},${R2(ts)});`; sfx.push({ t: ts, k: 'chime' }, { t: ts + .1, k: 'scribble' }); pv = ts + 1.2; }
          if (glasses && b.glassesAt) { const tg = Math.max(pv, +R2(wordT(k, b.glassesAt, where))); code += `tl.to('#${id}g',{y:-150,rotation:-12,opacity:0,duration:.7,ease:'power2.in',immediateRender:false},${R2(tg)});`; sfx.push({ t: tg, k: 'swish' }); pv = tg + .8; }
          if (b.blurAt) { const tb = Math.max(pv, +R2(wordT(k, b.blurAt, where)));
            code += `tl.to('#${id}f',{opacity:0,duration:.4,immediateRender:false},${R2(tb)});tl.to('#${id}b',{opacity:1,duration:.4,immediateRender:false},${R2(tb)});tl.to('#${id} [id^="${id}k"]',{opacity:0,duration:.3,immediateRender:false},${R2(tb)});`
              + `tl.fromTo('#${id}b',{x:-6},{x:6,duration:.18,yoyo:true,repeat:7,ease:'sine.inOut',immediateRender:false},${R2(tb + .3)});tl.fromTo('#${id}x',{opacity:0,scale:2,rotation:-14},{opacity:1,scale:1,rotation:-6,duration:.35,ease:'back.out(1.8)',immediateRender:false},${R2(tb + .5)});`;
            sfx.push({ t: tb, k: 'whoosh' }, { t: tb + .5, k: 'stamp' }); pv = tb + 1; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // catch: a compliment = a wrapped gift thrown from the left; back = the reply pushes it away (it bounces back and falls, ✗);
        //        ok = it is caught, the lid pops, a heart rises (✓). 1–3 rounds, one after the other
        case 'catch': { const RD = (b.rounds || []).map(r => ({ gift: typeof r.gift === 'string' ? { text: r.gift } : r.gift, back: typeof r.back === 'string' ? { text: r.back } : r.back, ok: typeof r.ok === 'string' ? { text: r.ok } : r.ok }));
          if (!RD.length || RD.length > 3 || RD.some(r => !r.gift || (!r.back && !r.ok))) throw new Error(`${where}: catch needs 1–3 rounds {gift, back | ok}`);
          const GIFT = `<svg viewBox="-70 -80 140 150" width="150" height="160"><g filter="${P}"><rect x="-56" y="-20" width="112" height="84" rx="6" fill="#e8907e" stroke="#3a2e28" stroke-width="5"/><rect x="-10" y="-20" width="20" height="84" fill="#f3c96b"/>
              <g class="st-h7cl"><rect x="-64" y="-42" width="128" height="26" rx="6" fill="#c8553d" stroke="#3a2e28" stroke-width="5"/><rect x="-10" y="-42" width="20" height="26" fill="#f3c96b"/><path d="M0 -42 C-30 -76 -46 -50 0 -42 C46 -50 30 -76 0 -42Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/></g></g></svg>`;
          box(`<div class="st-h7c">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7cw">
              <div class="st-h7cf">${esc(b.from ?? 'un compliment')} ➜</div>
              ${RD.map((r, i) => `<div class="st-h7cg" id="${id}g${i}">« ${esc(r.gift.text)} »</div>
                <div class="st-h7cr ${r.ok ? 'ok' : 'no'}" id="${id}r${i}">« ${esc((r.ok || r.back).text)} »<u>${r.ok ? '✓' : '✗'}</u></div>
                <div class="st-h7cx" id="${id}x${i}">${GIFT}<i id="${id}h${i}">♥</i></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-h7cg, #${id} .st-h7cr, #${id} .st-h7cx, #${id} .st-h7cx i',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4;
          RD.forEach((r, i) => { const tg = Math.max(pv, tAt(r.gift, pv + .3));
            if (i) code += `tl.to('#${id}g${i - 1}, #${id}r${i - 1}',{opacity:0,duration:.3,immediateRender:false},${R2(tg - .2)});`;
            code += `tl.fromTo('#${id}g${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tg)});`
              + `tl.fromTo('#${id}x${i}',{opacity:0,x:0,y:0,rotation:0},{opacity:1,duration:.2,immediateRender:false},${R2(tg + .4)});`
              + `tl.to('#${id}x${i}',{x:900,duration:1,ease:'power1.inOut',immediateRender:false},${R2(tg + .5)});tl.to('#${id}x${i}',{y:-160,duration:.5,ease:'power1.out',yoyo:true,repeat:1,immediateRender:false},${R2(tg + .5)});tl.to('#${id}x${i}',{rotation:360,duration:1,ease:'none',immediateRender:false},${R2(tg + .5)});`;
            sfx.push({ t: tg, k: 'pop' }, { t: tg + .5, k: 'whoosh' });
            const tr = Math.max(tg + 1.6, tAt(r.ok || r.back, tg + 1.8));
            code += `tl.fromTo('#${id}r${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tr)});`;
            if (r.ok) { code += `tl.to('#${id}x${i} .st-h7cl',{y:-60,rotation:-25,transformOrigin:'0% 100%',duration:.45,ease:'back.out(2)',immediateRender:false},${R2(tr + .2)});tl.fromTo('#${id}h${i}',{opacity:0,y:0,scale:.4},{opacity:1,y:-120,scale:1.3,duration:.8,ease:'back.out(1.8)',immediateRender:false},${R2(tr + .4)});`;
              sfx.push({ t: tr + .2, k: 'pop' }, { t: tr + .45, k: 'ding' }); pv = tr + 1.4; }
            else { code += `tl.to('#${id}x${i}',{x:240,y:120,rotation:-200,duration:.8,ease:'power2.out',immediateRender:false},${R2(tr + .2)});tl.to('#${id}x${i}',{opacity:0,duration:.4,immediateRender:false},${R2(tr + .9)});`;
              sfx.push({ t: tr + .2, k: 'swish' }, { t: tr + .6, k: 'buzz' }); pv = tr + 1.3; }
          });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // bal: a dance floor seen from above; tokens dance in a circle, pairAt = « deux par deux » (pairs form, « moi » and one other stay alone);
        //      ask / answer = bubbles; partnerAt = « moi » joins the other token; spinAt = every pair turns; wrongAt = ours turns the other way « ↺ ? »
        case 'bal': { const n = b.n ?? 7; if (n < 3 || n > 9 || n % 2 === 0) throw new Error(`${where}: bal needs an odd n (3–9)`);
          const CX = 760, CY = 330, RX = 430, RY = 150, COL = ['#5b7398', '#8fae8b', '#e2a53f', '#b5a2c9', '#e8907e', '#6f8e6b', '#c9a77c', '#8fb3c9', '#d9774b'];
          const PAIRS = []; for (let p = 0; p < (n - 1) / 2; p++) PAIRS.push([190 + p * 290, p % 2 ? 450 : 230]);
          const PART = [1300, 300], ME = [700, 560], ask = typeof b.ask === 'string' ? { text: b.ask } : b.ask, ans = typeof b.answer === 'string' ? { text: b.answer } : b.answer;
          const tok = (i, c, lab) => `<div class="st-h7bt${lab ? ' me' : ''}" id="${id}t${i}" style="background:${c}">${lab ? `<b>${esc(lab)}</b>` : ''}</div>`;
          box(`<div class="st-h7b">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7bw">
              <svg class="st-h7bf" viewBox="0 0 1520 660" width="1520" height="660"><g filter="${P}"><ellipse cx="760" cy="340" rx="740" ry="310" fill="#d9a46a" stroke="#3a2e28" stroke-width="6"/>${Array.from({ length: 9 }, (_, j) => `<path d="M${120 + j * 160} ${80 + Math.abs(4 - j) * 20} V${600 - Math.abs(4 - j) * 20}" stroke="#c48b52" stroke-width="4"/>`).join('')}</g></svg>
              ${Array.from({ length: n }, (_, i) => tok(i, COL[i % COL.length])).join('')}${tok('m', '#c8553d', b.me ?? 'moi')}
              ${ask ? `<div class="st-h7bs" id="${id}a">${esc(ask.text)}</div>` : ''}${ans ? `<div class="st-h7bs r" id="${id}n">${esc(ans.text)}</div>` : ''}
              <div class="st-h7bq" id="${id}q">?</div>
              ${b.pairText ? `<div class="st-h7bp" id="${id}p">${esc(b.pairText)}</div>` : ''}
              ${b.wrongAt ? `<div class="st-h7bx" id="${id}x">↺ ${esc(b.wrongText ?? '?')}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 440);
          usesCaveat = true; popIn(); code += `tl.set('#${id} .st-h7bs, #${id}q',{opacity:0},0);` + (b.pairText ? `tl.set('#${id}p',{opacity:0},0);` : '') + (b.wrongAt ? `tl.set('#${id}x',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const P0 = i => [CX + RX * Math.cos(2 * Math.PI * i / (n + 1)), CY + RY * Math.sin(2 * Math.PI * i / (n + 1))];
          const sel = i => `#${id}t${i}`, pos = (i, x, y, tt) => code += `tl.set('${sel(i)}',{x:${R2(x - 40)},y:${R2(y - 40)}},${R2(tt)});`;
          // circle dance (piecewise along an ellipse, 12 steps / 6 s)
          const orbit = (i, a0, cx, cy, rx, ry, t0, t1, dir = 1) => { const st = .5, n2 = Math.floor((t1 - t0) / st); for (let s = 1; s <= n2; s++) { const a = a0 + dir * s * Math.PI / 6;
            code += `tl.to('${sel(i)}',{x:${R2(cx + rx * Math.cos(a) - 40)},y:${R2(cy + ry * Math.sin(a) - 40)},duration:${st},ease:'none',immediateRender:false},${R2(t0 + (s - 1) * st)});`; } return a0 + dir * n2 * Math.PI / 6; };
          const ids = [...Array.from({ length: n }, (_, i) => i), 'm'];
          const tPair = b.pairAt ? +R2(wordT(k, b.pairAt, where)) : null, tPart = b.partnerAt ? +R2(wordT(k, b.partnerAt, where)) : null;
          const tSpin = b.spinAt ? +R2(wordT(k, b.spinAt, where)) : tPart !== null ? tPart + 1.2 : null, tWrong = b.wrongAt ? +R2(wordT(k, b.wrongAt, where)) : null;
          const endT = end ? +end : OUT;
          const pairPos = i => { if (i === 'm') return b.paired ? [PART[0] - 92, PART[1]] : ME; if (i === n - 1) return PART; const [px, py] = PAIRS[i >> 1]; return [px + (i % 2 ? 46 : -46), py]; };
          if (!b.paired && b.start !== 'pairs') { ids.forEach((i, j) => { const [x, y] = P0(j); pos(i, x, y, 0); orbit(i, 2 * Math.PI * j / (n + 1), CX, CY, RX, RY, t + .5, (tPair ?? endT) - .1); }); sfx.push({ t: t + .5, k: 'chime' }); }
          else { ids.forEach(i => { const [x, y] = pairPos(i); pos(i, x, y, 0); });
            if (b.start === 'pairs') code += `tl.fromTo('#${id}q',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2.5)',immediateRender:false},${R2(t + .6)});tl.to('${sel(n - 1)}',{rotation:20,duration:.25,yoyo:true,repeat:7,ease:'sine.inOut',immediateRender:false},${R2(t + .7)});`; }
          if (tPair !== null && !b.paired) { ids.forEach(i => { const [x, y] = pairPos(i); code += `tl.to('${sel(i)}',{x:${R2(x - 40)},y:${R2(y - 40)},duration:.9,ease:'power2.inOut',immediateRender:false},${R2(tPair)});`; });
            if (b.pairText) code += `tl.fromTo('#${id}p',{opacity:0,y:-20},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tPair)});`;
            code += `tl.fromTo('#${id}q',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:'back.out(2.5)',immediateRender:false},${R2(tPair + 1)});tl.to('${sel('m')}',{x:${ME[0] + 40},duration:.6,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(tPair + 1.1)});`
              + `tl.to('${sel(n - 1)}',{rotation:20,duration:.25,yoyo:true,repeat:7,ease:'sine.inOut',immediateRender:false},${R2(tPair + 1.1)});`;
            sfx.push({ t: tPair, k: 'swish' }, { t: tPair + 1, k: 'pop' }); }
          if (ask) { const ta = tAt(ask, t + 1); code += `tl.fromTo('#${id}a',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ta)});`; sfx.push({ t: ta, k: 'pop' }); }
          if (ans) { const tn = tAt(ans, t + 2); code += `tl.fromTo('#${id}n',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tn)});`; sfx.push({ t: tn, k: 'pop' }); }
          if (tPart !== null) { code += `tl.to('#${id} .st-h7bs, #${id}q',{opacity:0,duration:.3,immediateRender:false},${R2(tPart)});tl.to('${sel('m')}',{x:${PART[0] - 92 - 40},y:${PART[1] - 40},duration:1,ease:'power2.inOut',immediateRender:false},${R2(tPart)});`; sfx.push({ t: tPart, k: 'whoosh' }); }
          if (tSpin !== null) { const t1 = endT - .1; PAIRS.forEach(([px, py], p) => { [2 * p, 2 * p + 1].forEach((i, s) => orbit(i, s ? 0 : Math.PI, px, py, 46, 30, tSpin, t1, 1)); });
            const mx = PART[0] - 46; let aM = Math.PI, aP = 0;
            if (tWrong !== null && tWrong > tSpin) { aM = orbit('m', Math.PI, mx, PART[1], 46, 30, tSpin, tWrong, 1); aP = orbit(n - 1, 0, mx, PART[1], 46, 30, tSpin, tWrong, 1); }
            const tw = tWrong ?? tSpin, dir = tWrong !== null ? -1 : 1; orbit('m', aM, mx, PART[1], 46, 30, tw, t1, dir); orbit(n - 1, aP, mx, PART[1], 46, 30, tw, t1, dir);
            sfx.push({ t: tSpin, k: 'chime' });
            if (tWrong !== null) { code += `tl.fromTo('#${id}x',{opacity:0,scale:2,rotation:-12},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.8)',immediateRender:false},${R2(tWrong + .2)});`; sfx.push({ t: tWrong + .2, k: 'buzz' }); } }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : t + 2)});`;
          out(); break; }
        // dig: a strip of garden with 1–4 spots; at each spot's word the spoon (tool) digs, a mound pops; found = the item rises out ✓ + foundText
        case 'dig': { const S = (b.spots || []).map(x => typeof x === 'string' ? { text: x } : x); if (!S.length || S.length > 4) throw new Error(`${where}: dig needs 1–4 spots`);
          const XS = S.length === 1 ? [770] : S.map((_, i) => 220 + i * 1100 / (S.length - 1)), tool = b.tool || 'k:cuillere', item = b.item || tool;
          box(`<div class="st-h7d">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7dw">
              <svg viewBox="0 0 1540 520" width="1540" height="520"><g filter="${P}"><rect x="0" y="230" width="1540" height="290" rx="20" fill="#8a5a3a"/><path d="M0 240 ${Array.from({ length: 40 }, (_, j) => `L${j * 40 + 20} ${j % 2 ? 212 : 240}`).join(' ')} L1540 240" stroke="#6f9763" stroke-width="16" fill="none"/>
                ${S.map((_, i) => `<g transform="translate(${XS[i]} 330)"><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="#5a3a24" stroke-width="10" stroke-linecap="round"/><g id="${id}m${i}" opacity="0"><ellipse cx="0" cy="40" rx="70" ry="22" fill="#5a3a24"/><path d="M-80 10 Q-60 -20 -30 8Z M40 6 Q70 -24 90 12Z" fill="#a87148"/></g></g>`).join('')}</g></svg>
              <div class="st-h7dt" id="${id}t">${iconSVG(ILLUS, tool, 170)}</div>
              ${S.map((x, i) => `<div class="st-h7dr${x.found ? ' ok' : ''}" id="${id}r${i}" style="left:${XS[i]}px">${x.found ? `<span>${iconSVG(ILLUS, item, 150)}</span>` : ''}<b>${x.found ? '✓' : '✗'}</b>${x.text ? `<em>${esc(x.text)}</em>` : ''}</div>`).join('')}
              ${b.foundText ? `<div class="st-h7df" id="${id}f">${esc(b.foundText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          usesCaveat = true; popIn(); code += `tl.set('#${id} .st-h7dr',{opacity:0},0);tl.set('#${id}t',{x:${XS[0] - 60},y:90},0);` + (b.foundText ? `tl.set('#${id}f',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += drawCode(`#${id}t`, t + .2, iconSVG(ILLUS, tool, 170), .6);
          let pv = t + .8;
          S.forEach((x, i) => { const ti = Math.max(pv, tAt(x, pv + .6));
            code += `tl.to('#${id}t',{x:${XS[i] - 60},y:90,duration:.5,ease:'power2.inOut',immediateRender:false},${R2(ti - .5)});tl.to('#${id}t',{y:150,rotation:-25,duration:.18,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}m${i}',{opacity:0,scale:.3},{opacity:1,scale:1,transformOrigin:'50% 100%',duration:.5,ease:'back.out(2)',immediateRender:false},${R2(ti + .4)});`
              + `tl.fromTo('#${id}r${i}',{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:'back.out(1.8)',immediateRender:false},${R2(ti + 1.1)});`;
            if (x.found) code += drawCode(`#${id}r${i} span`, ti + 1.1, iconSVG(ILLUS, item, 150), .6);
            sfx.push({ t: ti, k: 'scribble' }, { t: ti + 1.1, k: x.found ? 'ding' : 'tap' }); pv = ti + 1.6; });
          if (b.foundText) { const tf = Math.max(pv, b.foundAt ? +R2(wordT(k, b.foundAt, where)) : pv + .2); code += `tl.fromTo('#${id}f',{opacity:0,scale:2,rotation:-12},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.8)',immediateRender:false},${R2(tf)});`; sfx.push({ t: tf, k: 'stamp' }); pv = tf + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // fete: a plain tear-off day page (« mardi », « rien de prévu ») — at partyAt bunting drops, confetti rains, the page turns festive + stamp text
        case 'fete': { const day = b.day ?? 'mardi', N = Math.min(60, b.confetti ?? 36), tp = b.partyAt ? +R2(wordT(k, b.partyAt, where)) : t + 1.5;
          let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          const CF = Array.from({ length: N }, () => ({ x: 60 + rr() * 1300, y: 40 + rr() * 520, r: rr() * 360, c: ['#c8553d', '#f3c96b', '#2f4d7a', '#8fae8b', '#e8907e', '#b5a2c9'][Math.floor(rr() * 6)], w: 14 + rr() * 12 }));
          box(`<div class="st-h7f">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-h7fw">
              <svg class="st-h7fb" id="${id}u" viewBox="0 0 1420 140" width="1420" height="140"><path d="M10 20 Q710 120 1410 20" stroke="#6b4a36" stroke-width="5" fill="none"/>${Array.from({ length: 17 }, (_, j) => { const x = 40 + j * 84, tt = x / 1420, y = 20 + 4 * 50 * tt * (1 - tt); return `<path d="M${x - 26} ${y.toFixed(0)} h52 l-26 54Z" fill="${['#c8553d', '#f3c96b', '#2f4d7a', '#8fae8b', '#e8907e'][j % 5]}" stroke="#3a2e28" stroke-width="3"/>`; }).join('')}</svg>
              <div class="st-h7fp" id="${id}c"><i></i><em>${esc(b.month ?? 'aujourd\'hui')}</em><b>${esc(day)}</b><span id="${id}n">${esc(b.plain ?? 'rien de prévu')}</span><strong id="${id}s">${esc(b.text ?? 'On fête ' + day + ' !')}</strong></div>
              ${CF.map((c, i) => `<div class="st-h7fc" id="${id}f${i}" style="left:${c.x.toFixed(0)}px;width:${c.w.toFixed(0)}px;background:${c.c}"></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          usesCaveat = true; popIn(); code += `tl.set('#${id}u',{y:-240,opacity:0},0);tl.set('#${id}s',{opacity:0},0);tl.set('#${id} .st-h7fc',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.to('#${id}u',{y:0,opacity:1,duration:.6,ease:'bounce.out',immediateRender:false},${R2(tp)});tl.to('#${id}c',{backgroundColor:'#fff1c9',borderColor:'#c8553d',duration:.4,immediateRender:false},${R2(tp)});tl.to('#${id}n',{opacity:0,duration:.3,immediateRender:false},${R2(tp)});`
            + `tl.fromTo('#${id}s',{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-5,duration:.4,ease:'back.out(1.7)',immediateRender:false},${R2(tp + .5)});`
            + `tl.to('#${id}c',{rotation:3,duration:.15,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},${R2(tp + .5)});`;
          CF.forEach((c, i) => { const d0 = tp + .1 + (i % 12) * .05; code += `tl.fromTo('#${id}f${i}',{opacity:1,y:-80,rotation:0},{y:${(c.y + 120).toFixed(0)},rotation:${(c.r * 3).toFixed(0)},duration:${R2(1.6 + (i % 5) * .25)},ease:'power1.in',immediateRender:false},${R2(d0)});`
            + `tl.to('#${id}f${i}',{opacity:0,duration:.4,immediateRender:false},${R2(d0 + 1.6 + (i % 5) * .25)});`; });
          sfx.push({ t: tp, k: 'whoosh' }, { t: tp + .1, k: 'chime' }, { t: tp + .5, k: 'stamp' });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : tp + 1.2)});`;
          out(); break; }
        // ---------- vie privée kit (2026-12-14, ep50 — why keep your life private) ----------
        // ripple: a post card in the middle; the rings you had in mind (first) are drawn around it with a dashed « dans ma tête » tag;
        // at realAt the other rings spread out one by one (tags pop on their rim) and the counter jumps — the audience is bigger than you thought
        case 'ripple': { const RG2 = (b.rings || []).map(x => typeof x === 'string' ? { text: x } : x); if (RG2.length < 2 || RG2.length > 6) throw new Error(`${where}: ripple needs 2–6 rings`);
          const first = Math.min(RG2.length - 1, b.first ?? 1), W = 1400, H = 620, CX = 700, CY = 330, n = RG2.length;
          const RX = i => Math.round(250 + i * (420 / Math.max(1, n - 1))), RY = i => Math.round(RX(i) * .5);
          const ANG = [-38, 198, 148, 18, -146, 62].map(a => a * Math.PI / 180);
          const post = typeof b.post === 'string' ? { text: b.post } : (b.post || { text: '' });
          box(`<div class="st-vpr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-vprw">
              <svg class="st-vprs" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g filter="${P}">${RG2.map((r, i) => `<ellipse id="${id}e${i}" cx="${CX}" cy="${CY}" rx="${RX(i)}" ry="${RY(i)}" fill="none" stroke="${i < first ? '#5b7398' : '#c8553d'}" stroke-width="${i < first ? 6 : 5}"${i < first ? ' stroke-dasharray="16 12"' : ''}/>`).join('')}</g></svg>
              <div class="st-vprp" id="${id}p">${post.icon ? iconSVG(ILLUS, post.icon, 90) : ''}<b>${esc(post.text)}</b></div>
              ${RG2.map((r, i) => { const a = ANG[i % ANG.length]; return `<div class="st-vprt${i < first ? ' in' : ''}" id="${id}t${i}" style="left:${Math.round(CX + RX(i) * Math.cos(a))}px;top:${Math.round(CY + RY(i) * Math.sin(a))}px">${r.icon ? iconSVG(ILLUS, r.icon, 64) : ''}<span>${esc(r.text)}</span></div>`; }).join('')}
              <div class="st-vprl a" id="${id}la">${esc(b.intended ?? 'dans ma tête')}</div><div class="st-vprl b" id="${id}lb">${esc(b.real ?? 'en réalité')}</div>
              ${b.count ? `<div class="st-vprc" id="${id}c"><small>${esc(b.countLabel ?? 'vu par')}</small><b id="${id}cv">${esc(b.count[0])}</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-vprt,#${id}la,#${id}lb',{opacity:0},0);tl.set('#${id} ellipse',{opacity:0,scale:.55,svgOrigin:'${CX} ${CY}'},0);tl.set('#${id} .st-vprt',{xPercent:-50,yPercent:-50},0);` + (b.count ? `tl.set('#${id}c',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          if (post.icon) code += drawCode(`#${id}p`, t + .1, iconSVG(ILLUS, post.icon, 90), .6);
          let pv = t + .5;
          for (let i = 0; i < first; i++) { const ti = Math.max(pv, tAt(RG2[i], t + .6 + i * .8)); pv = ti + .5;
            code += `tl.to('#${id}e${i}',{opacity:1,scale:1,duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .3)});`;
            if (RG2[i].icon) code += drawCode(`#${id}t${i}`, ti + .3, iconSVG(ILLUS, RG2[i].icon, 64), .5);
            sfx.push({ t: ti, k: 'pop' }); }
          code += `tl.fromTo('#${id}la',{opacity:0,y:10},{opacity:1,y:0,duration:.35,immediateRender:false},${R2(pv)});`;
          if (b.count) code += `tl.fromTo('#${id}c',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(pv + .2)});`;
          const tr = Math.max(pv + .6, b.realAt ? +R2(wordT(k, b.realAt, where)) : pv + 1.4); pv = tr;
          code += `tl.to('#${id}la',{opacity:.35,duration:.3,immediateRender:false},${R2(tr)});tl.fromTo('#${id}lb',{opacity:0,scale:2,rotation:-12},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(tr)});`; sfx.push({ t: tr, k: 'stamp' });
          for (let i = first; i < n; i++) { const ti = Math.max(pv + .2, tAt(RG2[i], tr + .5 + (i - first) * .7)); pv = ti + .35;
            code += `tl.to('#${id}e${i}',{opacity:1,scale:1,duration:.6,ease:'power2.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .35)});`;
            code += `tl.fromTo('#${id}p',{scale:1},{scale:1.06,duration:.15,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},${R2(ti)});`;
            if (RG2[i].icon) code += drawCode(`#${id}t${i}`, ti + .35, iconSVG(ILLUS, RG2[i].icon, 64), .5);
            sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .35, k: 'pop' }); }
          if (b.count) { code += `tl.set('#${id}cv',{textContent:${JSON.stringify(String(b.count[1]))}},${R2(pv + .1)});tl.fromTo('#${id}c',{scale:1},{scale:1.25,duration:.18,yoyo:true,repeat:1,immediateRender:false},${R2(pv + .1)});tl.set('#${id}cv',{color:'#c8553d'},${R2(pv + .1)});`; sfx.push({ t: pv + .1, k: 'tick' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .8)});`;
          out(); break; }
        // hops: news travelling from one node to the next — badges in a row on a gentle wave, a dashed arc draws and a paper plane flies
        // along it to each new node (pop); endText = stamp at the end (« les informations circulent »)
        case 'hops': { const N = (b.nodes || []).map(x => typeof x === 'string' ? { text: x } : x); if (N.length < 2 || N.length > 5) throw new Error(`${where}: hops needs 2–5 nodes`);
          const W = 1560, X0 = 150, DX = (W - 2 * X0) / (N.length - 1), NX = i => Math.round(X0 + i * DX), NY = i => i % 2 ? 300 : 210;
          const arc = i => { const x1 = NX(i) + 80, x2 = NX(i + 1) - 80, y1 = NY(i), y2 = NY(i + 1), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 130; return { d: `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, x1, y1, mx, my, x2, y2 }; };
          box(`<div class="st-vph">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-vphw">
              <svg class="st-vphs" viewBox="0 0 ${W} 560" width="${W}" height="560">${N.slice(1).map((_, i) => `<path id="${id}a${i}" d="${arc(i).d}" pathLength="1" stroke-dasharray=".02 .025" stroke-dashoffset="0" fill="none" stroke="#5b7398" stroke-width="5" stroke-linecap="round" opacity="0"/>`).join('')}</svg>
              ${N.map((x, i) => `<div class="st-vphn" id="${id}n${i}" style="left:${NX(i)}px;top:${NY(i)}px"><div class="st-vphb">${x.icon ? iconSVG(ILLUS, x.icon, 120) : `<b>${i + 1}</b>`}</div><span>${esc(x.text)}</span></div>`).join('')}
              <div class="st-vphp" id="${id}pl"><svg viewBox="-30 -20 60 40" width="84" height="56"><path d="M-26 -2 L26 -16 L8 16 L0 4Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 4 L26 -16" stroke="#3a2e28" stroke-width="3"/></svg></div>
              ${b.endText ? `<div class="st-vphe" id="${id}e">${esc(b.endText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-vphn',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}pl',{opacity:0,xPercent:-50,yPercent:-50},0);` + (b.endText ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3;
          N.forEach((x, i) => { const ti = Math.max(pv, tAt(x, t + .4 + i * 1.3)); pv = ti + .9;
            if (i) { const a = arc(i - 1), tf = ti - .75;
              code += `tl.to('#${id}a${i - 1}',{opacity:1,duration:.2,immediateRender:false},${R2(tf)});tl.set('#${id}pl',{opacity:1,left:${a.x1},top:${a.y1},rotation:-35},${R2(tf)});`
                + `tl.to('#${id}pl',{keyframes:[{left:${R2((a.x1 + a.mx) / 2)},top:${R2((a.y1 + a.my) / 2 + 10)},rotation:-15,duration:.37,ease:'none'},{left:${a.x2},top:${a.y2},rotation:30,duration:.38,ease:'none'}],immediateRender:false},${R2(tf)});`;
              sfx.push({ t: tf, k: 'swish' }); }
            code += `tl.fromTo('#${id}n${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (x.icon) code += drawCode(`#${id}n${i}`, ti + .1, iconSVG(ILLUS, x.icon, 120), .6);
            sfx.push({ t: ti, k: 'pop' }); });
          code += `tl.to('#${id}pl',{opacity:0,duration:.2,immediateRender:false},${R2(pv - .5)});`;
          if (b.endText) { const te = Math.max(pv - .2, b.endAt ? +R2(wordT(k, b.endAt, where)) : pv); code += `tl.fromTo('#${id}e',{opacity:0,scale:2.2,rotation:-16},{opacity:1,scale:1,rotation:-4,duration:.35,ease:'back.out(1.6)',immediateRender:false},${R2(te)});`; sfx.push({ t: te, k: 'stamp' }); pv = te + .4; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // profile: a profile card (« l'ancien Mathieu »); lines with "from" first show the old sentence, at their time it is struck through
        // and the new one is handwritten under it; comments = friends' bubbles on the right; updateAt = a small quiet badge « mis à jour » (no fanfare)
        case 'profile': { const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x), CM = (b.comments || []).map(x => typeof x === 'string' ? { text: x } : x);
          if (!L.length || L.length > 4 || CM.length > 2) throw new Error(`${where}: profile needs 1–4 lines and 0–2 comments`); usesCaveat = true;
          box(`<div class="st-vpf">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-vpfw">
              <div class="st-vpfc" id="${id}c"><div class="st-vpfh"><div class="st-vpfa">${b.icon ? iconSVG(ILLUS, b.icon, 110) : '<b>☺</b>'}</div><div><b>${esc(b.name ?? 'Mathieu')}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</div></div>
                ${L.map((x, i) => `<div class="st-vpfl" id="${id}r${i}"><i>•</i><div>${x.from ? `<span class="o" id="${id}o${i}">${esc(x.from)}<em id="${id}s${i}"></em></span><span class="n" id="${id}n${i}">${esc(x.text)}</span>` : `<span>${esc(x.text)}</span>`}</div></div>`).join('')}
                ${b.updateText !== false ? `<div class="st-vpfu" id="${id}u">✓ ${esc(b.updateText ?? 'profil mis à jour')}</div>` : ''}</div>
              ${CM.map((x, i) => `<div class="st-vpfm" id="${id}m${i}" style="top:${90 + i * 200}px">${x.who ? `<small>${esc(x.who)}</small>` : ''}<b>${esc(x.text)}</b></div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-vpfl,#${id} .st-vpfm',{opacity:0},0);tl.set('#${id} .st-vpfl .n',{opacity:0,clipPath:'inset(0% 100% 0% 0%)'},0);tl.set('#${id} .st-vpfl em',{scaleX:0,transformOrigin:'0% 50%'},0);` + (b.updateText !== false ? `tl.set('#${id}u',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          if (b.icon) code += drawCode(`#${id}c .st-vpfa`, t + .1, iconSVG(ILLUS, b.icon, 110), .6);
          let pv = t + .4;
          L.forEach((x, i) => { const ti = Math.max(pv, i ? pv : t + .4); pv = ti + .35; code += `tl.fromTo('#${id}r${i}',{opacity:0,x:-30},{opacity:1,x:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'tap' }); });
          const ev = [];
          L.forEach((x, i) => { if (x.from) ev.push({ t: x.c !== undefined || x.w !== undefined ? +R2(wordT(k, { c: x.c ?? b.c, w: x.w }, where)) : null, i, k: 'l' }); });
          CM.forEach((x, i) => ev.push({ t: x.c !== undefined || x.w !== undefined ? +R2(wordT(k, { c: x.c ?? b.c, w: x.w }, where)) : null, i, k: 'm' }));
          ev.forEach(e => { const ti = Math.max(pv + .2, e.t ?? pv + 1); pv = ti + .6;
            if (e.k === 'l') { code += `tl.to('#${id}s${e.i}',{scaleX:1,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti)});tl.to('#${id}o${e.i}',{color:'#a08a80',duration:.3,immediateRender:false},${R2(ti)});tl.set('#${id}n${e.i}',{opacity:1},${R2(ti + .3)});tl.to('#${id}n${e.i}',{clipPath:'inset(0% 0% 0% 0%)',duration:.8,ease:'none',immediateRender:false},${R2(ti + .3)});`; sfx.push({ t: ti, k: 'scribble' }, { t: ti + .35, k: 'scribble' }); pv = ti + 1.1; }
            else { code += `tl.fromTo('#${id}m${e.i}',{opacity:0,scale:.3,x:40},{opacity:1,scale:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); } });
          if (b.updateText !== false) { const tu = Math.max(pv + .2, b.updateAt ? +R2(wordT(k, b.updateAt, where)) : pv + .5); code += `tl.fromTo('#${id}u',{opacity:0,y:10},{opacity:1,y:0,duration:.45,ease:'power2.out',immediateRender:false},${R2(tu)});`; sfx.push({ t: tu, k: 'tick' }); pv = tu + .5; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // share: a « Partager » composer with the thing you want to share (left); a question card + one row per person concerned (✓ / ✗ / ?);
        // askAt = the « Partager » button greys and shakes, a green « Demander l'accord » button slides over it ✓
        case 'share': { const PP = (b.people || []).map(x => typeof x === 'string' ? { text: x } : x); if (!PP.length || PP.length > 4) throw new Error(`${where}: share needs 1–4 people`);
          const it = typeof b.item === 'string' ? { text: b.item } : (b.item || { text: '' }); usesCaveat = true;
          box(`<div class="st-vps">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-vpsw">
              <div class="st-vpsc"><div class="st-vpsh">${esc(b.head ?? 'Nouveau message')}</div><div class="st-vpsi" id="${id}i">${it.icon ? iconSVG(ILLUS, it.icon, 150) : ''}<b>${esc(it.text)}</b></div>
                <div class="st-vpsb" id="${id}b">${esc(b.button ?? 'Partager')} ➤</div><div class="st-vpsb g" id="${id}g">✓ ${esc(b.askText ?? 'Demander l\'accord')}</div></div>
              <div class="st-vpsq">${b.q ? `<div class="st-vpsqq" id="${id}q">« ${esc(b.q)} »</div>` : ''}
                ${PP.map((x, i) => `<div class="st-vpsr" id="${id}r${i}"><span>${esc(x.text)}</span><u class="${x.ok === true ? 'ok' : x.ok === false ? 'x' : 'q'}" id="${id}k${i}">${x.ok === true ? '✓' : x.ok === false ? '✗' : '?'}</u></div>`).join('')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 420);
          popIn(); code += `tl.set('#${id} .st-vpsr,#${id} .st-vpsr u,#${id}g',{opacity:0},0);` + (b.q ? `tl.set('#${id}q',{opacity:0,clipPath:'inset(0% 100% 0% 0%)'},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          if (it.icon) code += drawCode(`#${id}i`, t + .15, iconSVG(ILLUS, it.icon, 150), .7);
          code += `tl.fromTo('#${id}b',{scale:1},{scale:1.08,duration:.25,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},${R2(t + .8)});`;
          let pv = t + .8;
          if (b.q) { const tq = Math.max(pv, b.qAt ? +R2(wordT(k, b.qAt, where)) : pv + .3); code += `tl.set('#${id}q',{opacity:1},${R2(tq)});tl.to('#${id}q',{clipPath:'inset(0% 0% 0% 0%)',duration:1,ease:'none',immediateRender:false},${R2(tq)});`; sfx.push({ t: tq, k: 'scribble' }); pv = tq + 1.1; }
          PP.forEach((x, i) => { const ti = Math.max(pv, tAt(x, pv + .3)); pv = ti + .55;
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:40},{opacity:1,x:0,duration:.35,ease:'power2.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}k${i}',{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: 'tap' }, { t: ti + .3, k: x.ok === true ? 'ding' : x.ok === false ? 'buzz' : 'tick' }); });
          if (PP.some(x => x.ok !== true)) { const ta = Math.max(pv + .3, b.askAt ? +R2(wordT(k, b.askAt, where)) : pv + .8);
            code += `tl.to('#${id}b',{backgroundColor:'#b9b2a8',duration:.25,immediateRender:false},${R2(ta)});tl.fromTo('#${id}b',{x:0},{x:12,duration:.06,yoyo:true,repeat:7,ease:'none',immediateRender:false},${R2(ta)});`
              + `tl.fromTo('#${id}g',{opacity:0,y:40},{opacity:1,y:0,duration:.45,ease:'back.out(2)',immediateRender:false},${R2(ta + .6)});`;
            sfx.push({ t: ta, k: 'buzz' }, { t: ta + .6, k: 'ding' }); pv = ta + 1.1; }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + .4)});`;
          out(); break; }
        // ---------- argent kit (2026-12-05, ep38 — save money or enjoy now) ----------
        // bank: a banking app on a phone — big balance on top; steps (1–5) = rows slide into the list (icon, text, +/− amount or a mark);
        // each amount makes the balance count to its new value (green flash for money in, red for money out) + coin / tap
        case 'bank': { const S = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!S.length || S.length > 5) throw new Error(`${where}: bank needs 1–5 steps`);
          const cur = b.currency ?? '€', NF = v => (v < 0 ? '−' : '') + String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + cur;
          let bal = b.balance ?? 0;
          box(`<div class="st-bk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bkp"><div class="st-bkh"><em>${esc(b.bank ?? 'Mon compte')}</em><small>${esc(b.balanceLabel ?? 'Solde')}</small><b id="${id}v">${esc(NF(bal))}</b></div>
            <div class="st-bkl">${S.map((s, i) => `<div class="st-bkr" id="${id}r${i}"><span>${s.icon ? iconSVG(ILLUS, s.icon, 96) : '•'}</span><b>${esc(s.text)}</b>${s.amount !== undefined ? `<i class="${s.amount >= 0 ? 'p' : 'm'}">${s.amount >= 0 ? '+' : '−'}${esc(NF(Math.abs(s.amount)))}</i>` : s.mark ? `<i class="p">${esc(s.mark)}</i>` : ''}</div>`).join('')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-bkr',{opacity:0},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TS = S.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .5 + i * 1.2)); pv = ti + .5; return ti; });
          TS.forEach((ti, i) => { const s = S[i];
            code += `tl.fromTo('#${id}r${i}',{opacity:0,x:-40},{opacity:1,x:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (s.icon) code += drawCode(`#${id}r${i}`, ti + .1, iconSVG(ILLUS, s.icon, 96), .6);
            if (s.amount) { const nb = bal + s.amount;
              code += `(function(){const el=document.getElementById('${id}v'),o={v:${bal}},f=v=>(v<0?'−':'')+String(Math.round(Math.abs(v))).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ')+' ${esc(cur)}';tl.fromTo(o,{v:${bal}},{v:${nb},duration:.8,ease:'power2.out',immediateRender:false,onUpdate:()=>{el.textContent=f(o.v);}},${R2(ti + .25)});})();`
                + `tl.fromTo('#${id}v',{color:'#3a2e28'},{color:'${s.amount > 0 ? '#4f7a4b' : '#c8553d'}',duration:.15,yoyo:true,repeat:1,repeatDelay:.6,immediateRender:false},${R2(ti + .25)});`;
              bal = nb; sfx.push({ t: ti + .25, k: s.amount > 0 ? 'coin' : 'tap' }); }
            sfx.push({ t: ti, k: 'pop' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // advisors: two inner voices as objects — a grey calculator ("le comptable", left) and party balloons ("l'organisateur de fêtes", right);
        // lines (1–6) = speech bubbles under the speaking side (it bobs; the other side's bubble dims); winAt = the winner (`win`, default r) grows to the middle,
        // the loser tilts away + winText stamp; bothAt = both come back to sit at one small table (bothText) — reconcile
        case 'advisors': { const L = (b.lines || []).map(x => typeof x === 'string' ? { text: x } : x); if (!L.length || L.length > 6) throw new Error(`${where}: advisors needs 1–6 lines`);
          const LS = { name: 'le comptable', ...(b.left || {}) }, RS = { name: 'l\'organisateur de fêtes', ...(b.right || {}) };
          const calc = `<svg viewBox="0 0 200 220" width="200" height="220"><g filter="${P}"><rect x="30" y="10" width="140" height="200" rx="18" fill="#9aa0a8" stroke="#3a2e28" stroke-width="6"/><rect x="48" y="28" width="104" height="44" rx="6" fill="#dfe9d8" stroke="#3a2e28" stroke-width="4"/><text x="142" y="62" text-anchor="end" font-family="Nunito" font-weight="900" font-size="28" fill="#3a2e28">0,00</text>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${50 + c * 36}" y="${88 + r * 30}" width="28" height="22" rx="5" fill="${r === 3 && c === 2 ? '#c8553d' : '#efe6d6'}"/>`).join('')).join('')}</g></svg>`;
          const party = `<svg viewBox="0 0 200 220" width="200" height="220"><g filter="${P}"><path d="M62 124 C74 160 96 184 100 214 M138 118 C126 156 106 184 100 214 M100 100 V214" stroke="#3a2e28" stroke-width="3" fill="none"/><ellipse cx="62" cy="76" rx="40" ry="50" fill="#e8907e" stroke="#3a2e28" stroke-width="5"/><ellipse cx="138" cy="70" rx="40" ry="50" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/><ellipse cx="100" cy="52" rx="40" ry="50" fill="#8fb3c9" stroke="#3a2e28" stroke-width="5"/><path d="M46 62 Q50 46 62 42 M84 38 Q88 22 100 18" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/></g>${[[16, 30, '#c8553d'], [182, 140, '#4f7a4b'], [24, 170, '#5b7398'], [178, 22, '#b8552a']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="12" height="12" fill="${c}" transform="rotate(30 ${x + 6} ${y + 6})"/>`).join('')}</svg>`;
          const card = (s, cl, art) => `<div class="st-avk ${cl}" id="${id}${cl}">${s.icon ? iconSVG(ILLUS, s.icon, 240) : art}<b>${esc(s.name)}</b></div>`;
          box(`<div class="st-av">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-avw">${card(LS, 'l', calc)}${card(RS, 'r', party)}
            <svg class="st-avt" id="${id}t" viewBox="0 0 440 130" width="440" height="130"><g filter="${P}"><rect x="10" y="20" width="420" height="26" rx="10" fill="#b07a4e" stroke="#3a2e28" stroke-width="5"/><path d="M70 46 V124 M370 46 V124" stroke="#3a2e28" stroke-width="8"/></g></svg>
            ${L.map((l, i) => `<div class="st-avb ${l.side === 'l' ? 'l' : 'r'}" id="${id}b${i}">${esc(l.text)}</div>`).join('')}
            ${b.winText ? `<div class="st-avs" id="${id}s">${esc(b.winText)}</div>` : ''}${b.bothText ? `<div class="st-avj" id="${id}j">${esc(b.bothText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (b.bothText) usesCaveat = true;
          popIn(); code += `tl.set('#${id} .st-avb',{opacity:0,xPercent:-50},0);tl.set('#${id}t',{opacity:0},0);` + (b.winText ? `tl.set('#${id}s',{opacity:0,xPercent:-50},0);` : '') + (b.bothText ? `tl.set('#${id}j',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          let pv = t + .4; const TL = L.map((l, i) => { const ti = Math.max(pv, tAt(l, t + .5 + i * 1.4)); pv = ti + .5; return ti; });
          const last = {};
          TL.forEach((ti, i) => { const sd = L[i].side === 'l' ? 'l' : 'r', os = sd === 'l' ? 'r' : 'l';
            if (last[sd] !== undefined) code += `tl.to('#${id}b${last[sd]}',{opacity:0,duration:.2,immediateRender:false},${R2(ti)});`;
            if (last[os] !== undefined) code += `tl.to('#${id}b${last[os]}',{opacity:.4,duration:.25,immediateRender:false},${R2(ti)});`;
            code += `tl.fromTo('#${id}b${i}',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}${sd}',{y:0},{y:-16,duration:.14,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(ti)});`;
            last[sd] = i; sfx.push({ t: ti, k: 'pop' }); });
          const tw = b.winAt ? Math.max(pv + .2, +R2(wordT(k, b.winAt, where))) : null;
          if (tw !== null) { const W = b.win === 'l' ? 'l' : 'r', Lo = W === 'l' ? 'r' : 'l', dx = W === 'l' ? 210 : -210;
            code += `tl.to('#${id} .st-avb',{opacity:0,duration:.25,immediateRender:false},${R2(tw)});tl.to('#${id}${W}',{x:${dx},scale:1.25,duration:.6,ease:'back.out(1.6)',immediateRender:false},${R2(tw)});`
              + `tl.to('#${id}${Lo}',{x:${R2(dx * .45)},y:70,rotation:${W === 'l' ? 14 : -14},opacity:.35,scale:.8,duration:.6,ease:'power2.out',immediateRender:false},${R2(tw)});`;
            if (b.winText) code += `tl.fromTo('#${id}s',{opacity:0,scale:2.2,rotation:-8},{opacity:1,scale:1,rotation:-4,duration:.3,ease:'power3.in',immediateRender:false},${R2(tw + .7)});`;
            sfx.push({ t: tw, k: 'whoosh' }); if (b.winText) sfx.push({ t: tw + 1, k: 'stamp' }); }
          const tb = b.bothAt ? Math.max((tw ?? pv) + .4, +R2(wordT(k, b.bothAt, where))) : null;
          if (tb !== null) { code += `tl.to('#${id} .st-avb',{opacity:0,duration:.25,immediateRender:false},${R2(tb)});` + (b.winText ? `tl.to('#${id}s',{opacity:0,duration:.25,immediateRender:false},${R2(tb)});` : '')
              + `tl.to('#${id}l',{x:150,y:0,rotation:0,scale:.9,opacity:1,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tb)});tl.to('#${id}r',{x:-150,y:0,rotation:0,scale:.9,opacity:1,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(tb)});`
              + `tl.fromTo('#${id}t',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tb + .5)});`;
            if (b.bothText) code += `tl.fromTo('#${id}j',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tb + 1)});`;
            sfx.push({ t: tb, k: 'swish' }, { t: tb + .5, k: 'thud' }, { t: tb + 1, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tb ?? tw ?? pv) + 1.4)});`;
          out(); break; }
        // cart: online shopping — a product card (left) shows each item (icon, name, price) and its "Ajouter au panier" button is pressed; the item flies into the basket (right),
        // count badge + total climb; buyAt = "Commander" pressed + doneText stamp; delivery = parcel slides in with its text ("livraison dans 4 jours")
        case 'cart': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 4) throw new Error(`${where}: cart needs 1–4 items`);
          const cur = b.currency ?? '€', dec = IT.some(x => x.price % 1) ? 2 : 0, FM = v => v.toFixed(dec).replace('.', ',') + ' ' + cur;
          const DV = b.delivery ? (typeof b.delivery === 'string' ? { text: b.delivery } : b.delivery) : null;
          const LX = IT.map((_, i) => 830 + (i - (IT.length - 1) / 2) * 92 + 110);
          box(`<div class="st-kt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ktw"><div class="st-ktp">${IT.map((x, i) => `<div class="st-kti" id="${id}p${i}">${x.icon ? iconSVG(ILLUS, x.icon, 260) : ''}<b>${esc(x.text)}</b>${x.price !== undefined ? `<i>${esc(FM(x.price))}</i>` : ''}<span id="${id}a${i}">${esc(b.add ?? 'Ajouter au panier')}</span></div>`).join('')}</div>
            <svg class="st-ktb" viewBox="0 0 400 260" width="400" height="260"><g filter="${P}"><path d="M110 70 C110 -10 290 -10 290 70" stroke="#6b4a36" stroke-width="10" fill="none"/><path d="M20 70 H380 L340 250 H60Z" fill="#c9a77c" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/><path d="M40 120 H360 M52 180 H348 M140 70 L150 250 M200 70 V250 M260 70 L250 250" stroke="#a8875f" stroke-width="5"/></g></svg>
            ${IT.map((x, i) => `<div class="st-ktm" id="${id}m${i}" style="left:${R2(LX[i])}px">${x.icon ? iconSVG(ILLUS, x.icon, 120) : `<b>${esc(x.text)}</b>`}</div>`).join('')}
            <div class="st-ktn">${IT.map((_, i) => `<b id="${id}n${i}">${i + 1}</b>`).join('')}</div>${b.total === false ? '' : `<div class="st-ktt">${esc(b.totalLabel ?? 'Total')} : <b id="${id}v">${esc(FM(0))}</b></div>`}
            ${b.buyAt ? `<div class="st-ktc" id="${id}bb">${esc(b.buyText ?? 'Commander')}</div><div class="st-kto" id="${id}ok">${esc(b.doneText ?? 'Commandé !')}</div>` : ''}
            ${DV ? `<div class="st-ktd" id="${id}dv">${iconSVG(ILLUS, DV.icon ?? 'k:carton', 110)}<b>${esc(DV.text)}</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-kti',{opacity:0},0);tl.set('#${id} .st-ktm',{opacity:0,xPercent:-50},0);tl.set('#${id} .st-ktn b',{opacity:0},0);` + (b.buyAt ? `tl.set('#${id}ok',{opacity:0,xPercent:-50},0);` : '') + (DV ? `tl.set('#${id}dv',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3, tot = 0; const TI = IT.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .4 + i * 1.6)); pv = ti + 1.4; return ti; });
          TI.forEach((ti, i) => { const x = IT[i];
            code += (i ? `tl.to('#${id}p${i - 1}',{opacity:0,duration:.2,immediateRender:false},${R2(ti)});` : '') + `tl.fromTo('#${id}p${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`;
            if (x.icon) code += drawCode(`#${id}p${i}`, ti + .1, iconSVG(ILLUS, x.icon, 260), .6);
            code += `tl.fromTo('#${id}a${i}',{scale:1},{scale:.88,duration:.1,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .6)});`
              + `tl.fromTo('#${id}m${i}',{opacity:0,x:${R2(290 - LX[i])},y:40,scale:1.8},{opacity:1,x:0,y:0,scale:1,duration:.7,ease:'power2.inOut',immediateRender:false},${R2(ti + .75)});`
              + (i ? `tl.set('#${id}n${i - 1}',{opacity:0},${R2(ti + 1.45)});` : '') + `tl.fromTo('#${id}n${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti + 1.45)});`;
            if (x.price && b.total !== false) { const nt = tot + x.price;
              code += `(function(){const el=document.getElementById('${id}v'),o={v:${tot}};tl.fromTo(o,{v:${tot}},{v:${nt},duration:.6,ease:'power2.out',immediateRender:false,onUpdate:()=>{el.textContent=o.v.toFixed(${dec}).replace('.',',')+' ${esc(cur)}';}},${R2(ti + 1.45)});})();`;
              tot = nt; }
            sfx.push({ t: ti, k: 'pop' }, { t: ti + .6, k: 'click' }, { t: ti + .75, k: 'whoosh' }, { t: ti + 1.45, k: 'coin' }); });
          let tby = null;
          if (b.buyAt) { tby = Math.max(pv, +R2(wordT(k, b.buyAt, where)));
            code += `tl.fromTo('#${id}bb',{scale:1},{scale:.86,duration:.1,yoyo:true,repeat:1,immediateRender:false},${R2(tby)});tl.to('#${id}bb',{opacity:.45,duration:.3,immediateRender:false},${R2(tby + .25)});`
              + `tl.fromTo('#${id}ok',{opacity:0,scale:2.2,rotation:-10},{opacity:1,scale:1,rotation:-5,duration:.3,ease:'power3.in',immediateRender:false},${R2(tby + .3)});`;
            sfx.push({ t: tby, k: 'click' }, { t: tby + .6, k: 'stamp' }); }
          if (DV) { const td = Math.max((tby ?? pv) + .9, tAt(DV, (tby ?? pv) + 1.2));
            code += `tl.fromTo('#${id}dv',{opacity:0,x:120},{opacity:1,x:0,duration:.6,ease:'power2.out',immediateRender:false},${R2(td)});` + drawCode(`#${id}dv`, td + .1, iconSVG(ILLUS, DV.icon ?? 'k:carton', 110), .6);
            sfx.push({ t: td, k: 'swish' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tby ?? pv) + 2)});`;
          out(); break; }
        // cushion: "un matelas de sécurité" — a striped mattress on the floor (cushion = its tag); items (1–4) = surprises fall from the top one by one,
        // land softly (the mattress squashes, the item bounces) and get their tag; calm = a handwritten line under the mattress
        case 'cushion': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 4) throw new Error(`${where}: cushion needs 1–4 items`);
          const CM = b.calm ? (typeof b.calm === 'string' ? { text: b.calm } : b.calm) : null, XS = IT.map((_, i) => R2(650 + (i - (IT.length - 1) / 2) * 300));
          box(`<div class="st-mz">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-mzw"><svg viewBox="0 0 1300 520" width="1300" height="520"><g filter="${P}">
            <path d="M80 470 H1220" stroke="#3a2e28" stroke-width="5"/><g id="${id}mt"><rect x="230" y="350" width="840" height="116" rx="40" fill="#8fb3c9" stroke="#3a2e28" stroke-width="6"/>
            ${Array.from({ length: 9 }, (_, i) => `<path d="M${300 + i * 88} 356 V460" stroke="#cfe2ea" stroke-width="16"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<circle cx="${340 + i * 125}" cy="408" r="6" fill="#5b7398"/>`).join('')}</g></g></svg>
            <div class="st-mzt">${esc(b.cushion ?? 'matelas de sécurité')}</div>
            ${IT.map((x, i) => `<div class="st-mzi" id="${id}i${i}" style="left:${XS[i]}px"><b id="${id}g${i}">${esc(x.text)}</b>${iconSVG(ILLUS, x.icon ?? 'k:recu', 300)}</div>`).join('')}
            ${CM ? `<div class="st-mzc" id="${id}c">${esc(CM.text)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          if (CM) usesCaveat = true;
          popIn(); code += `tl.set('#${id}mt',{svgOrigin:'650 466'},0);tl.set('#${id} .st-mzi',{opacity:0,xPercent:-50},0);tl.set('#${id} .st-mzi b',{opacity:0},0);` + (CM ? `tl.set('#${id}c',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TI = IT.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .5 + i * 1.2)); pv = ti + .7; return ti; });
          TI.forEach((ti, i) => { const x = IT[i];
            code += `tl.set('#${id}i${i}',{opacity:1},${R2(ti)});tl.fromTo('#${id}i${i}',{y:-520,rotation:${i % 2 ? 14 : -14}},{y:0,rotation:${i % 2 ? 4 : -4},duration:.5,ease:'power2.in',immediateRender:false},${R2(ti)});`
              + drawCode(`#${id}i${i}`, ti, iconSVG(ILLUS, x.icon ?? 'k:recu', 300), .5)
              + `tl.fromTo('#${id}mt',{scaleY:1,scaleX:1},{scaleY:.8,scaleX:1.03,duration:.12,yoyo:true,repeat:1,ease:'sine.out',immediateRender:false},${R2(ti + .5)});`
              + `tl.fromTo('#${id}i${i}',{y:0},{y:-46,duration:.2,yoyo:true,repeat:1,ease:'power1.out',immediateRender:false},${R2(ti + .5)});`
              + `tl.fromTo('#${id}g${i}',{opacity:0,y:10},{opacity:1,y:0,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti + .8)});`;
            sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .5, k: 'thud' }); });
          if (CM) { const tc = Math.max(pv + .3, tAt(CM, pv + .6)); code += `tl.fromTo('#${id}c',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tc)});`; sfx.push({ t: tc, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1.4)});`;
          out(); break; }
        // jars: budget jars — jars (2–4: {name, color?}) on a shelf; drops (1–8: {jar, text?, fill 0–100, c?, w?}) = a coin falls into that jar, its gold level rises to `fill` %,
        // the text ("+ le loyer") pops above the jar (replaces that jar's previous one)
        case 'jars': { const J = (b.jars || []).map(x => typeof x === 'string' ? { name: x } : x), D = b.drops || []; if (J.length < 2 || J.length > 4 || !D.length || D.length > 8) throw new Error(`${where}: jars needs 2–4 jars and 1–8 drops`);
          const COL = ['#b8552a', '#5b7398', '#4f7a4b', '#c9a24a'], JX = J.map((_, i) => R2(650 + (i - (J.length - 1) / 2) * (J.length > 3 ? 320 : 400)));
          const jar = (j, i) => `<div class="st-jaj" style="left:${JX[i]}px"><svg viewBox="0 0 220 270" width="300" height="368"><g filter="${P}"><rect x="40" y="34" width="140" height="28" rx="8" fill="${j.color ?? COL[i]}" stroke="#3a2e28" stroke-width="5"/>
              <rect x="34" y="70" width="152" height="176" rx="18" fill="#f3c96b" id="${id}f${i}"/><g opacity=".5">${[0, 1, 2, 3, 4].map(r => `<path d="M48 ${226 - r * 34} H172" stroke="#e2a53f" stroke-width="6" stroke-dasharray="22 8"/>`).join('')}</g>
              <rect x="24" y="60" width="172" height="196" rx="28" fill="rgba(207,226,234,.35)" stroke="#3a2e28" stroke-width="6"/><path d="M46 90 V200" stroke="#fffaf0" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>
              <g id="${id}c${i}"><circle cx="110" cy="-60" r="22" fill="#f3c96b" stroke="#3a2e28" stroke-width="5"/><text x="110" y="-51" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="#b8552a">€</text></g></svg><b>${esc(j.name)}</b></div>`;
          box(`<div class="st-ja">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-jaw">${J.map(jar).join('')}${D.map((x, i) => x.text ? `<div class="st-jad" id="${id}d${i}" style="left:${JX[x.jar ?? 0]}px">${esc(x.text)}</div>` : '').join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          usesCaveat = true;
          popIn(); code += `tl.set('#${id} .st-jad',{opacity:0,xPercent:-50},0);` + J.map((_, i) => `tl.set('#${id}f${i}',{svgOrigin:'110 246',scaleY:${R2((J[i].start ?? 0) / 100) || 0.001}},0);tl.set('#${id}c${i}',{opacity:0},0);`).join('') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const lvl = J.map(j => (j.start ?? 0) / 100 || 0.001), lastD = {};
          let pv = t + .4; const TD = D.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .5 + i * 1)); pv = ti + .6; return ti; });
          TD.forEach((ti, i) => { const x = D[i], j = x.jar ?? 0; if (!J[j]) throw new Error(`${where}: drop ${i} jar ${j} does not exist`);
            const nl = Math.max(0.001, Math.min(1, (x.fill ?? Math.round(lvl[j] * 100 + 25)) / 100));
            code += `tl.set('#${id}c${j}',{opacity:1},${R2(ti)});tl.fromTo('#${id}c${j}',{y:0},{y:200,duration:.45,ease:'power2.in',immediateRender:false},${R2(ti)});tl.to('#${id}c${j}',{opacity:0,duration:.1,immediateRender:false},${R2(ti + .45)});`
              + `tl.fromTo('#${id}f${j}',{scaleY:${R2(lvl[j]) || 0.001}},{scaleY:${R2(nl)},duration:.5,ease:'back.out(1.6)',immediateRender:false},${R2(ti + .45)});`;
            if (x.text) { if (lastD[j] !== undefined) code += `tl.to('#${id}d${lastD[j]}',{opacity:0,duration:.2,immediateRender:false},${R2(ti)});`;
              code += `tl.fromTo('#${id}d${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .5)});`; lastD[j] = i; }
            lvl[j] = nl; sfx.push({ t: ti + .45, k: 'coin' }); });
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // balance: weighing pros and cons — a scale; items (1–6: {side: 'l'|'r', text, kg? 1, c?, w?}) = tags drop into the left ("pour") or right ("contre") pan, the beam tilts
        // toward the heavier side; third = the scale dims and a third option card pops in the middle ✓ (an answer you had forgotten)
        case 'balance': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 6) throw new Error(`${where}: balance needs 1–6 items`);
          if (IT.filter(x => x.side === 'l').length > 3 || IT.filter(x => x.side !== 'l').length > 3) throw new Error(`${where}: balance takes up to 3 items per pan`);
          const TH = b.third ? (typeof b.third === 'string' ? { text: b.third } : b.third) : null, ARM = 400;
          const pan = (cl, head) => `<div class="st-bzp ${cl}" id="${id}p${cl}"><svg viewBox="0 0 320 200" width="320" height="200"><g filter="${P}"><path d="M160 4 L30 170 M160 4 L290 170" stroke="#6b4a36" stroke-width="4"/><path d="M14 168 H306 Q296 200 160 200 Q24 200 14 168Z" fill="#c9a24a" stroke="#3a2e28" stroke-width="5"/><circle cx="160" cy="6" r="8" fill="#6b4a36"/></g></svg>
            <div class="st-bzs" id="${id}s${cl}">${IT.map((x, i) => (x.side === 'l') === (cl === 'l') ? `<b id="${id}i${i}">${esc(x.text)}</b>` : '').join('')}</div><em>${esc(head)}</em></div>`;
          box(`<div class="st-bz">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-bzw"><svg class="st-bzf" viewBox="0 0 1300 540" width="1300" height="540"><g filter="${P}">
            <path d="M650 120 V500 M560 512 H740" stroke="#6b4a36" stroke-width="16" stroke-linecap="round"/><path d="M590 500 Q650 470 710 500Z" fill="#6b4a36"/>
            <g id="${id}bm"><path d="M${650 - ARM} 120 H${650 + ARM}" stroke="#8a6a44" stroke-width="14" stroke-linecap="round"/><circle cx="650" cy="120" r="18" fill="#c9a24a" stroke="#3a2e28" stroke-width="5"/></g></g></svg>
            ${pan('l', b.left ?? 'pour')}${pan('r', b.right ?? 'contre')}
            ${TH ? `<div class="st-bzt" id="${id}t">${TH.icon ? iconSVG(ILLUS, TH.icon, 150) : ''}<b>${esc(TH.text)}</b><s>✓</s></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id}bm',{svgOrigin:'650 120'},0);tl.set('#${id} .st-bzs b',{opacity:0},0);` + (TH ? `tl.set('#${id}t',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4, wl = 0, wr = 0, ang = 0; const TI = IT.map((x, i) => { const ti = Math.max(pv, tAt(x, t + .5 + i * 1.2)); pv = ti + .6; return ti; });
          TI.forEach((ti, i) => { const x = IT[i]; if (x.side === 'l') wl += x.kg ?? 1; else wr += x.kg ?? 1;
            const na = Math.max(-12, Math.min(12, (wr - wl) * 5)), dy = a => R2(Math.sin(a * Math.PI / 180) * ARM);
            code += `tl.fromTo('#${id}i${i}',{opacity:0,y:-160},{opacity:1,y:0,duration:.4,ease:'power2.in',immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}bm',{rotation:${ang}},{rotation:${na},duration:.7,ease:'back.out(1.8)',immediateRender:false},${R2(ti + .4)});`
              + `tl.fromTo('#${id}pl',{y:${dy(-ang)}},{y:${dy(-na)},duration:.7,ease:'back.out(1.8)',immediateRender:false},${R2(ti + .4)});tl.fromTo('#${id}pr',{y:${dy(ang)}},{y:${dy(na)},duration:.7,ease:'back.out(1.8)',immediateRender:false},${R2(ti + .4)});`;
            ang = na; sfx.push({ t: ti + .4, k: 'thud' }); });
          if (TH) { const tt = Math.max(pv + .3, tAt(TH, pv + .8));
            code += `tl.to(['#${id} .st-bzf','#${id}pl','#${id}pr'],{opacity:.3,duration:.4,immediateRender:false},${R2(tt)});tl.fromTo('#${id}t',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.45,ease:'back.out(2.2)',immediateRender:false},${R2(tt + .2)});`;
            if (TH.icon) code += drawCode(`#${id}t`, tt + .3, iconSVG(ILLUS, TH.icon, 150), .6);
            sfx.push({ t: tt + .2, k: 'pop' }, { t: tt + .6, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1.4)});`;
          out(); break; }
        // ---------- force mentale kit (2026-12-04, ep37) ----------
        // remote: who holds the remote of my mood — a TV (left) shows the current "channel" (icon + text); the remote rests in the holder's card (right, holder = name);
        // channels (1–5): at each word the remote's button flashes (click), the screen crackles with static, the next channel comes on;
        // takeAt = the remote flies down into "ma poche" (pocket), the TV shows `mine` ✓ — keep the remote in your pocket
        case 'remote': { const CH = (b.channels || []).map(x => typeof x === 'string' ? { text: x } : x); if (!CH.length || CH.length > 5) throw new Error(`${where}: remote needs 1–5 channels`);
          const MI = b.mine ? (typeof b.mine === 'string' ? { text: b.mine } : b.mine) : null;
          const scr = (c, i, m) => `<div class="st-tvc" id="${id}c${i}">${m ? '' : `<u>CH ${i + 1}</u>`}${c.icon ? iconSVG(ILLUS, c.icon, 160) : ''}<b>${esc(c.text)}</b>${m ? '<s>✓</s>' : ''}</div>`;
          box(`<div class="st-tv">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-tvw">
            <div class="st-tvt"><div class="st-tvs">${CH.map((c, i) => scr(c, i)).join('')}${MI ? scr(MI, 'm', true) : ''}
              <svg class="st-tvz" id="${id}z" viewBox="0 0 560 330" preserveAspectRatio="none">${Array.from({ length: 22 }, (_, i) => `<rect x="0" y="${i * 15}" width="560" height="${4 + (i * 7) % 6}" fill="${['#cfc6b8', '#8f877e', '#efe6d6'][i % 3]}"/>`).join('')}</svg></div><i></i><i></i></div>
            <div class="st-tvh" id="${id}h"><em>${esc(b.holderTag ?? 'dans la main de…')}</em><b>${esc(b.holder ?? 'quelqu\'un')}</b></div>
            <div class="st-tvp"><svg viewBox="0 0 260 170" width="260" height="170"><path d="M10 10 H250 V100 Q250 160 130 165 Q10 160 10 100Z" fill="#5d7fa0" stroke="#3a2e28" stroke-width="6"/><path d="M14 16 Q130 74 246 16" fill="none" stroke="#3a2e28" stroke-width="5" stroke-dasharray="10 8"/></svg></div>
            <svg class="st-tvr" id="${id}r" viewBox="0 0 110 260" width="110" height="260"><g filter="${P}"><rect x="8" y="6" width="94" height="248" rx="30" fill="#3f4652" stroke="#3a2e28" stroke-width="6"/>
              <circle id="${id}bt" cx="55" cy="50" r="18" fill="#c8553d"/>${[0, 1, 2].map(r => [0, 1].map(c => `<rect x="${28 + c * 32}" y="${96 + r * 40}" width="22" height="22" rx="6" fill="#cfc6b8"/>`).join('')).join('')}<rect x="30" y="220" width="50" height="10" rx="5" fill="#8f877e"/></g></svg>
            <div class="st-tvf"><svg viewBox="0 0 260 90" width="260" height="90"><path d="M10 0 H250 V30 Q250 86 130 88 Q10 86 10 30Z" fill="#5d7fa0" stroke="#3a2e28" stroke-width="6"/></svg><b>${esc(b.pocket ?? 'ma poche')}</b></div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-tvc',{opacity:0},0);tl.set('#${id}z',{opacity:0},0);tl.set('#${id}r',{rotation:12},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .3; const TC = CH.map((c, i) => { const ti = Math.max(pv, tAt(c, t + .4 + i * 1.3)); pv = ti + .6; return ti; });
          TC.forEach((ti, i) => {
            code += `tl.fromTo('#${id}bt',{fill:'#c8553d'},{fill:'#f6d36a',duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(ti)});tl.fromTo('#${id}r',{y:0},{y:-12,duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(ti)});`
              + `tl.fromTo('#${id}z',{opacity:0},{opacity:1,duration:.06,yoyo:true,repeat:3,immediateRender:false},${R2(ti + .08)});`
              + (i ? `tl.set('#${id}c${i - 1}',{opacity:0},${R2(ti + .15)});` : '') + `tl.set('#${id}c${i}',{opacity:1},${R2(ti + .15)});`;
            if (CH[i].icon) code += drawCode(`#${id}c${i}`, ti + .2, iconSVG(ILLUS, CH[i].icon, 160));
            sfx.push({ t: ti, k: 'click' }, { t: ti + .08, k: 'tick' }); });
          const tk = b.takeAt ? Math.max(pv + .2, +R2(wordT(k, b.takeAt, where))) : null;
          if (tk !== null) { code += `tl.to('#${id}r',{y:212,rotation:-6,scale:.7,duration:.8,ease:'power2.inOut',immediateRender:false},${R2(tk)});tl.to('#${id}h',{opacity:.35,duration:.4,immediateRender:false},${R2(tk + .2)});`;
            if (MI) { code += `tl.fromTo('#${id}z',{opacity:0},{opacity:1,duration:.06,yoyo:true,repeat:3,immediateRender:false},${R2(tk + .8)});tl.set('#${id} .st-tvc',{opacity:0},${R2(tk + .9)});tl.set('#${id}cm',{opacity:1},${R2(tk + .9)});`;
              if (MI.icon) code += drawCode(`#${id}cm`, tk + .95, iconSVG(ILLUS, MI.icon, 160)); }
            sfx.push({ t: tk, k: 'whoosh' }, { t: tk + .8, k: 'tap' }, { t: tk + 1, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tk ?? pv) + 1.4)});`;
          out(); break; }
        // honk: what you can't control — a traffic jam (5 cars, mine in the middle with a `me` tag); honks (1–4) = horn bubbles « TUUUT ! » (+ text) burst over the other cars,
        // everything shakes, nothing moves; letAt = the bubbles shrink away, a dashed arrow is drawn into a side street (exit = "ma marge de manœuvre") and my car takes it
        case 'honk': { const HK = (b.honks || []).map(x => typeof x === 'string' ? { text: x } : x); if (!HK.length || HK.length > 4) throw new Error(`${where}: honk needs 1–4 honks`);
          const CX = [40, 290, 560, 830, 1080], COL = ['#7a9cc0', '#8fae8b', '#b8552a', '#c9a24a', '#9a8fb0'], WHO = [3, 1, 4, 0];
          const car = (x, c, i) => `<g id="${id}k${i}"><path d="M${x + 40} 202 L${x + 62} 160 H${x + 140} L${x + 165} 202Z" fill="${c}" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><rect x="${x}" y="200" width="200" height="70" rx="22" fill="${c}" stroke="#3a2e28" stroke-width="5"/>
            <path d="M${x + 60} 198 L${x + 74} 170 H${x + 98} V198Z M${x + 106} 198 V170 H${x + 134} L${x + 150} 198Z" fill="#dcebf0"/>${[50, 150].map(w => `<circle cx="${x + w}" cy="272" r="22" fill="#3a2e28"/><circle cx="${x + w}" cy="272" r="8" fill="#cfc6b8"/>`).join('')}<rect x="${x + 184}" y="214" width="14" height="14" rx="4" fill="#f6d36a"/></g>`;
          box(`<div class="st-hk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-hkw"><svg viewBox="0 0 1300 450" width="1300" height="450"><g filter="${P}">
            <rect x="600" y="300" width="160" height="150" fill="#8a8580"/><path d="M680 320 V450" stroke="#efe6d6" stroke-width="5" stroke-dasharray="18 16"/>
            <rect x="0" y="150" width="1300" height="170" fill="#6f6a66"/><path d="M0 312 H1300 M0 158 H1300" stroke="#efe6d6" stroke-width="6"/><path d="M0 236 H1300" stroke="#f6d36a" stroke-width="5" stroke-dasharray="40 30" opacity=".6"/>
            <g id="${id}cs">${CX.map((x, i) => car(x, COL[i], i)).join('')}</g>
            <path id="${id}ar" d="M660 300 C660 350 680 380 680 440" stroke="#4f7a4b" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/></g></svg>
            ${HK.map((h, i) => `<div class="st-hkb" id="${id}b${i}" style="left:${CX[WHO[i]] + 100}px"><b>TUUUT !</b>${h.text ? `<span>${esc(h.text)}</span>` : ''}</div>`).join('')}
            <div class="st-hkm">${esc(b.me ?? 'moi')}</div>${b.exit ? `<div class="st-hke" id="${id}e">${esc(b.exit)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-hkb',{opacity:0,xPercent:-50},0);tl.set('#${id} .st-hkm',{xPercent:-50},0);` + (b.exit ? `tl.set('#${id}e',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TH = HK.map((h, i) => { const ti = Math.max(pv, tAt(h, t + .5 + i * 1)); pv = ti + .5; return ti; });
          const tlx = b.letAt ? Math.max(pv + .3, +R2(wordT(k, b.letAt, where))) : null;
          TH.forEach((ti, i) => { code += `tl.fromTo('#${id}b${i}',{opacity:0,scale:.3},{opacity:1,scale:1,duration:.3,ease:'back.out(3)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}cs',{x:-5},{x:5,duration:.05,yoyo:true,repeat:5,immediateRender:false},${R2(ti)});`;
            const jd = (tlx ?? (end ? +end : OUT)) - ti - .3; if (jd > .3) code += `tl.fromTo('#${id}b${i}',{rotation:-4},{rotation:4,duration:.1,yoyo:true,repeat:${Math.max(1, Math.floor(jd / .1)) | 1},ease:'none',immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: 'honk' }); });
          if (tlx !== null) { code += `tl.to('#${id} .st-hkb',{opacity:0,scale:.5,duration:.35,stagger:.06,immediateRender:false},${R2(tlx)});tl.to('#${id}ar',{strokeDashoffset:0,duration:.6,ease:'power1.inOut',immediateRender:false},${R2(tlx + .4)});`
              + `tl.to('#${id}k2',{x:30,y:150,scale:.85,duration:1.3,ease:'power2.inOut',immediateRender:false},${R2(tlx + 1.1)});tl.to('#${id} .st-hkm',{y:150,opacity:0,duration:1,immediateRender:false},${R2(tlx + 1.1)});`;
            if (b.exit) code += `tl.fromTo('#${id}e',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tlx + .9)});`;
            sfx.push({ t: tlx, k: 'swish' }, { t: tlx + .4, k: 'scribble' }, { t: tlx + 1.1, k: 'whoosh' }, { t: tlx + 2.2, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tlx ?? pv) + 2.4)});`;
          out(); break; }
        // pie: good things aren't one single pizza — a whole pizza in 6 slices; slices (1–5) = taken one by one (the slice slides out + who took it);
        // moreAt = more whole pizzas pop in all around (moreText) — there's still room at the table
        case 'pie': { const SL = (b.slices || []).map(x => typeof x === 'string' ? { text: x } : x); if (!SL.length || SL.length > 5) throw new Error(`${where}: pie needs 1–5 slices`);
          const cx = 650, cy = 260, r = 190, rad = d => d * Math.PI / 180, pt = (a, rr) => `${R2(cx + Math.cos(rad(a)) * rr)} ${R2(cy + Math.sin(rad(a)) * rr)}`;
          const slice = i => { const a0 = -90 + i * 60, a1 = a0 + 60, am = a0 + 30; return `<g id="${id}s${i}"><path d="M${cx} ${cy} L${pt(a0, r)} A${r} ${r} 0 0 1 ${pt(a1, r)}Z" fill="#d9903e" stroke="#3a2e28" stroke-width="4"/>
            <path d="M${cx} ${cy} L${pt(a0 + 2, r - 22)} A${r - 22} ${r - 22} 0 0 1 ${pt(a1 - 2, r - 22)}Z" fill="#f6d36a"/>${[[am - 13, .62], [am + 12, .7], [am, .34]].map(([a, f]) => `<circle cx="${R2(cx + Math.cos(rad(a)) * r * f)}" cy="${R2(cy + Math.sin(rad(a)) * r * f)}" r="15" fill="#c8553d"/>`).join('')}
            <circle cx="${R2(cx + Math.cos(rad(am + 4)) * r * .5)}" cy="${R2(cy + Math.sin(rad(am + 4)) * r * .5)}" r="6" fill="#5a8a4a"/></g>`; };
          const MP = [[160, 110], [1140, 110], [170, 420], [1130, 420]];
          const mini = ([x, y], i) => `<g id="${id}m${i}"><circle cx="${x}" cy="${y}" r="82" fill="#d9903e" stroke="#3a2e28" stroke-width="4"/><circle cx="${x}" cy="${y}" r="66" fill="#f6d36a"/>${[[-25, -20], [22, -26], [-6, 22], [30, 18]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="10" fill="#c8553d"/>`).join('')}<path d="M${x} ${y - 82} V${y + 82} M${x - 71} ${y - 41} L${x + 71} ${y + 41} M${x - 71} ${y + 41} L${x + 71} ${y - 41}" stroke="#d9903e" stroke-width="3"/></g>`;
          const disp = i => { const am = rad(-60 + i * 60); return [Math.cos(am) * 300, Math.sin(am) * 110]; };
          box(`<div class="st-pi">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-piw"><svg viewBox="0 0 1300 520" width="1300" height="520"><g filter="${P}">
            <ellipse cx="${cx}" cy="${cy + 10}" rx="${r + 30}" ry="${r + 30}" fill="#efe2c4" stroke="#c9b48e" stroke-width="4"/>
            ${Array.from({ length: 6 }, (_, i) => slice(i)).join('')}${MP.map(mini).join('')}</g></svg>
            ${SL.map((s, i) => { const am = rad(-60 + i * 60), [dx, dy] = disp(i); const lx = cx + Math.cos(am) * r * .62 + dx, ly = Math.min(470, Math.max(30, cy + Math.sin(am) * r * .62 + dy + (Math.sin(am) >= 0 ? 90 : -90)));
              return `<div class="st-pil" id="${id}l${i}" style="left:${R2(lx)}px;top:${R2(ly)}px">${esc(s.text)}</div>`; }).join('')}
            ${b.moreText ? `<div class="st-pim" id="${id}mt">${esc(b.moreText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-pil',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id} [id^="${id}m"]:not(#${id}mt)',{opacity:0},0);` + MP.map(([x, y], i) => `tl.set('#${id}m${i}',{scale:.2,svgOrigin:'${x} ${y}'},0);`).join('')
            + (b.moreText ? `tl.set('#${id}mt',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          let pv = t + .4; const TS = SL.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .5 + i * 1)); pv = ti + .5; return ti; });
          TS.forEach((ti, i) => { const [dx, dy] = disp(i); code += `tl.to('#${id}s${i}',{x:${R2(dx)},y:${R2(dy)},duration:.6,ease:'back.out(1.6)',immediateRender:false},${R2(ti)});tl.fromTo('#${id}l${i}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(ti + .3)});`;
            sfx.push({ t: ti, k: 'swish' }, { t: ti + .3, k: 'pop' }); });
          const tm = b.moreAt ? Math.max(pv + .3, +R2(wordT(k, b.moreAt, where))) : null;
          if (tm !== null) { MP.forEach((_, i) => { code += `tl.to('#${id}m${i}',{opacity:1,scale:1,duration:.45,ease:'back.out(2.2)',immediateRender:false},${R2(tm + i * .15)});`; sfx.push({ t: tm + i * .15, k: 'pop' }); });
            code += `tl.to('#${id} .st-pil',{opacity:.45,duration:.4,immediateRender:false},${R2(tm)});`;
            if (b.moreText) code += `tl.fromTo('#${id}mt',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(tm + .8)});`;
            sfx.push({ t: tm + .8, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tm ?? pv) + 1.4)});`;
          out(); break; }
        // seats: saying yes to everything — a table seen from above with `chairs` (4–8, default 6); guests (≤ chairs − 1) = each yes drops a name card + plate on the next chair;
        // keepAt = the next free chair is pulled back for me: a heart and keepText ("moi") — keep a chair for yourself
        case 'seats': { const n = b.chairs ?? 6, G = (b.guests || []).map(x => typeof x === 'string' ? { text: x } : x); if (n < 4 || n > 8 || !G.length || G.length > n - 1) throw new Error(`${where}: seats needs 4–8 chairs and 1–(chairs−1) guests`);
          const nt = Math.ceil(n / 2), nb = n - nt, xs = m => Array.from({ length: m }, (_, i) => R2(330 + (i + .5) * 640 / m));
          const CH = [...xs(nt).map(x => ({ x, top: 1 })), ...xs(nb).map(x => ({ x, top: 0 }))].sort((a, c) => a.x - c.x || c.top - a.top);
          const chair = (c, i) => `<g id="${id}c${i}">${c.top ? `<rect x="${c.x - 55}" y="78" width="110" height="16" rx="8" fill="#9a6a44"/><rect x="${c.x - 48}" y="98" width="96" height="66" rx="16" fill="#e2c38e" stroke="#9a6a44" stroke-width="5" id="${id}cs${i}"/>`
            : `<rect x="${c.x - 55}" y="386" width="110" height="16" rx="8" fill="#9a6a44"/><rect x="${c.x - 48}" y="316" width="96" height="66" rx="16" fill="#e2c38e" stroke="#9a6a44" stroke-width="5" id="${id}cs${i}"/>`}</g>`;
          box(`<div class="st-se">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-sew"><svg viewBox="0 0 1300 480" width="1300" height="480"><g filter="${P}">
            ${CH.map(chair).join('')}<rect x="300" y="168" width="700" height="144" rx="30" fill="#b07a4e" stroke="#3a2e28" stroke-width="6"/><path d="M330 240 H970" stroke="#9a6a44" stroke-width="3" stroke-dasharray="20 14"/>
            ${CH.map((c, i) => `<g id="${id}p${i}"><circle cx="${c.x}" cy="${c.top ? 208 : 272}" r="26" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><circle cx="${c.x}" cy="${c.top ? 208 : 272}" r="14" fill="none" stroke="#c9b48e" stroke-width="3"/></g>`).join('')}
            <path id="${id}hz" d="M0 12 C-18 -6 -36 8 0 34 C36 8 18 -6 0 12Z" fill="#c8553d" stroke="#3a2e28" stroke-width="4"/></g></svg>
            ${CH.map((c, i) => `<div class="st-set" id="${id}t${i}" style="left:${c.x}px;top:${c.top ? 34 : 446}px">${esc(i < G.length ? G[i].text : (b.keepText ?? 'moi'))}</div>`).join('')}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          const KI = G.length, KC = CH[KI];
          popIn(); code += `tl.set('#${id} .st-set',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id} [id^="${id}p"]',{opacity:0},0);tl.set('#${id}hz',{opacity:0,x:${KC.x},y:${KC.top ? 112 : 330}},0);tl.set('#${id}t${KI}',{color:'#4f7a4b'},0);` + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TG = G.map((g, i) => { const ti = Math.max(pv, tAt(g, t + .5 + i * .9)); pv = ti + .45; return ti; });
          TG.forEach((ti, i) => { code += `tl.fromTo('#${id}t${i}',{opacity:0,y:${CH[i].top ? -40 : 40}},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});tl.to('#${id}cs${i}',{fill:'#b8552a',duration:.3,immediateRender:false},${R2(ti + .1)});tl.fromTo('#${id}p${i}',{opacity:0},{opacity:1,duration:.25,immediateRender:false},${R2(ti + .2)});`;
            sfx.push({ t: ti, k: 'pop' }, { t: ti + .2, k: 'tap' }); });
          const tkp = b.keepAt ? Math.max(pv + .3, +R2(wordT(k, b.keepAt, where))) : null;
          if (tkp !== null) { code += `tl.to('#${id}c${KI}',{y:${KC.top ? -16 : 16},duration:.35,ease:'back.out(2)',immediateRender:false},${R2(tkp)});tl.to('#${id}cs${KI}',{fill:'#8fae8b',duration:.3,immediateRender:false},${R2(tkp + .1)});`
              + `tl.fromTo('#${id}hz',{opacity:0,scale:.2,transformOrigin:'50% 50%'},{opacity:1,scale:1.6,duration:.45,ease:'back.out(3)',immediateRender:false},${R2(tkp + .3)});tl.fromTo('#${id}t${KI}',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(tkp + .45)});`;
            sfx.push({ t: tkp, k: 'swish' }, { t: tkp + .4, k: 'ding' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tkp ?? pv) + 1.3)});`;
          out(); break; }
        // detour: a failure is a detour, not the end — a road from me (left) to the goal flag (right); my car drives up; blockAt = a « Route barrée » barrier drops, the car stops and shakes;
        // then a green detour is drawn around it, signs (0–3) = the useful indications pop along it, the car follows the detour to the flag ✓ (endText)
        case 'detour': { const SG = (b.signs || []).map(x => typeof x === 'string' ? { text: x } : x); if (SG.length > 3) throw new Error(`${where}: detour takes up to 3 signs`); usesCaveat = true;
          const bez = (p, s) => { const u = 1 - s; return [0, 1].map(j => u * u * u * p[0][j] + 3 * u * u * s * p[1][j] + 3 * u * s * s * p[2][j] + s * s * s * p[3][j]); };
          const C1 = [[420, 330], [480, 330], [470, 120], [650, 120]], C2 = [[650, 120], [830, 120], [820, 330], [880, 330]];
          const SP = [[500, 120], [800, 120], [1010, 250]];
          box(`<div class="st-dt">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-dtw"><svg viewBox="0 0 1300 470" width="1300" height="470"><g filter="${P}">
            <path d="M80 330 H1220" stroke="#8a8580" stroke-width="52" stroke-linecap="round"/><path d="M100 330 H1200" stroke="#efe6d6" stroke-width="5" stroke-dasharray="26 22"/>
            <path id="${id}dv" d="M420 330 C480 330 470 120 650 120 C830 120 820 330 880 330" stroke="#8fae8b" stroke-width="44" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>
            <g id="${id}bk"><rect x="600" y="270" width="100" height="26" rx="4" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>${[0, 1, 2].map(i => `<path d="M${612 + i * 30} 270 l-14 26 h14 l14 -26Z" fill="#c8553d"/>`).join('')}<path d="M612 296 V380 M688 296 V380" stroke="#3a2e28" stroke-width="6"/></g>
            <g transform="translate(1210 330)"><path d="M0 0 V-120" stroke="#3a2e28" stroke-width="7"/><path id="${id}fl" d="M0 -120 L70 -98 L0 -76Z" fill="#c8553d" stroke="#3a2e28" stroke-width="4"/></g>
            <g id="${id}car"><rect x="-38" y="-22" width="76" height="40" rx="14" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/><path d="M-20 -22 L-10 -40 H14 L26 -22Z" fill="#b8552a" stroke="#3a2e28" stroke-width="4"/><circle cx="-20" cy="20" r="10" fill="#3a2e28"/><circle cx="20" cy="20" r="10" fill="#3a2e28"/></g></g></svg>
            <div class="st-dtb" id="${id}bt">${esc(b.block ?? 'Route barrée')} ✗</div>
            ${SG.map((s, i) => `<div class="st-dts" id="${id}s${i}" style="left:${SP[i][0]}px;top:${SP[i][1] - 70}px">${esc(s.text)}</div>`).join('')}
            <div class="st-dtg">${esc(b.goal ?? 'mon objectif')}</div><div class="st-dtm">${esc(b.me ?? 'moi')}</div>
            ${b.endText ? `<div class="st-dte" id="${id}e">${esc(b.endText)}</div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id}car',{x:110,y:318},0);tl.set('#${id}bk',{opacity:0},0);tl.set('#${id}bt',{opacity:0,xPercent:-50},0);tl.set('#${id} .st-dts',{opacity:0,xPercent:-50},0);tl.set('#${id}fl',{svgOrigin:'0 -98'},0);`
            + (b.endText ? `tl.set('#${id}e',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          const tb = Math.max(t + 1.4, b.blockAt ? +R2(wordT(k, b.blockAt, where)) : t + 2);
          code += `tl.to('#${id}car',{x:370,duration:${R2(Math.min(2, tb - t - .4))},ease:'power1.inOut',immediateRender:false},${R2(t + .3)});`;
          code += `tl.fromTo('#${id}bk',{opacity:0,y:-260},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(tb)});tl.fromTo('#${id}bt',{opacity:0,scale:.4},{opacity:1,scale:1,duration:.3,ease:'back.out(2.4)',immediateRender:false},${R2(tb + .35)});`
            + `tl.fromTo('#${id}car',{rotation:-6},{rotation:6,duration:.07,yoyo:true,repeat:5,immediateRender:false},${R2(tb + .4)});tl.to('#${id}car',{rotation:0,duration:.1,immediateRender:false},${R2(tb + .85)});`;
          sfx.push({ t: tb + .3, k: 'thud' }, { t: tb + .4, k: 'buzz' });
          code += `tl.to('#${id}dv',{strokeDashoffset:0,duration:1,ease:'power1.inOut',immediateRender:false},${R2(tb + 1)});`; sfx.push({ t: tb + 1, k: 'scribble' });
          let pv = tb + 1.6; const TS = SG.map((s, i) => { const ti = Math.max(pv, tAt(s, tb + 1.6 + i * .8)); pv = ti + .4; return ti; });
          TS.forEach((ti, i) => { code += `tl.fromTo('#${id}s${i}',{opacity:0,y:-30},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti)});`; sfx.push({ t: ti, k: 'pop' }); });
          const td = pv + .2, PTS = [[420, 318], ...[1, 2, 3, 4, 5, 6].map(s => bez(C1, s / 6)).map(([x, y]) => [x, y - 12]), ...[1, 2, 3, 4, 5, 6].map(s => bez(C2, s / 6)).map(([x, y]) => [x, y - 12]), [1150, 318]];
          code += `tl.to('#${id}car',{x:420,duration:.3,immediateRender:false},${R2(td)});`;
          PTS.slice(1).forEach(([x, y], i) => { code += `tl.to('#${id}car',{x:${R2(x)},y:${R2(y)},duration:${i === PTS.length - 2 ? .6 : .2},ease:'none',immediateRender:false},${R2(td + .3 + i * .2)});`; });
          const ta = td + .3 + (PTS.length - 2) * .2 + .6;
          code += `tl.fromTo('#${id}fl',{rotation:-10},{rotation:10,duration:.2,yoyo:true,repeat:5,immediateRender:false},${R2(ta)});`; sfx.push({ t: td + .3, k: 'whoosh' }, { t: ta, k: 'ding' });
          if (b.endText) code += `tl.fromTo('#${id}e',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.endAt ? wordT(k, b.endAt, where) : ta + .2)});`;
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : ta + .8)});`;
          out(); break; }
        // oven: buying the ingredients doesn't bake the cake — items (1–4) = ingredients (icon + text) drop into a bowl; bakeAt = the bowl goes into the oven, the window glows,
        // the timer turns and the cake rises slowly behind the glass; doneAt = ding, the risen cake comes out steaming (doneText stamp)
        case 'oven': { const IT = (b.items || []).map(x => typeof x === 'string' ? { text: x } : x); if (!IT.length || IT.length > 4) throw new Error(`${where}: oven needs 1–4 items`);
          const cake = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="120" ry="18" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/><path d="M-96 0 V-80 Q0 -112 96 -80 V0Z" fill="#e2a65a" stroke="#3a2e28" stroke-width="5"/>
            <path d="M-96 -80 Q0 -112 96 -80 Q90 -56 60 -64 Q30 -48 0 -62 Q-30 -48 -60 -64 Q-90 -56 -96 -80Z" fill="#fff4e0" stroke="#3a2e28" stroke-width="4"/><path d="M-60 -40 H60" stroke="#c9862a" stroke-width="4"/></g>`;
          box(`<div class="st-ov">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-ovw"><svg viewBox="0 0 1300 500" width="1300" height="500"><g filter="${P}">
            <g id="${id}bw"><path d="M240 330 H500 Q490 440 370 446 Q250 440 240 330Z" fill="#8fb3c9" stroke="#3a2e28" stroke-width="6"/><path d="M230 330 H510" stroke="#3a2e28" stroke-width="8" stroke-linecap="round"/><ellipse cx="370" cy="334" rx="120" ry="10" fill="#efe2c4"/></g>
            <g id="${id}fc" opacity="0">${cake(370, 440, 1.2)}<g id="${id}stm">${[-40, 0, 40].map(dx => `<path d="M${370 + dx} 270 q-14 -22 0 -44 q14 -22 0 -44" stroke="#cfc8c0" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}</g></g>
            <rect x="760" y="50" width="440" height="420" rx="26" fill="#e8e0d0" stroke="#3a2e28" stroke-width="6"/><rect x="760" y="50" width="440" height="84" rx="26" fill="#cfc6b8" stroke="#3a2e28" stroke-width="6"/>
            <circle cx="1130" cy="92" r="28" fill="#fffaf0" stroke="#3a2e28" stroke-width="5"/><path id="${id}hd" d="M1130 92 V70" stroke="#c8553d" stroke-width="6" stroke-linecap="round"/>${[830, 890].map(x => `<circle cx="${x}" cy="92" r="16" fill="#8f877e"/>`).join('')}
            <rect x="810" y="176" width="340" height="250" rx="18" fill="#3a2e28"/><rect id="${id}gl" x="818" y="184" width="324" height="234" rx="14" fill="#f3913a" opacity="0"/>
            <g id="${id}ck" opacity="0">${cake(980, 400, .9)}</g><rect x="810" y="176" width="340" height="250" rx="18" fill="none" stroke="#9a948c" stroke-width="10"/><rect x="840" y="146" width="280" height="16" rx="8" fill="#9a948c"/></g></svg>
            <div class="st-ovl">${IT.map((it, i) => `<div class="st-ovc" id="${id}t${i}">${esc(it.text)}</div>`).join('')}</div>
            ${IT.map((it, i) => `<div class="st-ovi" id="${id}i${i}">${iconSVG(ILLUS, it.icon ?? 'x:basket', 120)}</div>`).join('')}
            ${b.waitText ? `<div class="st-ovp" id="${id}p">${esc(b.waitText)}</div>` : ''}<div class="st-ovd" id="${id}d">${esc(b.doneText ?? 'C\'est prêt !')}</div></div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-ovc',{opacity:0},0);tl.set('#${id} .st-ovi',{opacity:0,xPercent:-50,yPercent:-50},0);tl.set('#${id}d',{opacity:0,xPercent:-50},0);tl.set('#${id}hd',{svgOrigin:'1130 92'},0);tl.set('#${id}ck',{scaleY:.25,svgOrigin:'980 400'},0);`
            + (b.waitText ? `tl.set('#${id}p',{opacity:0,xPercent:-50},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          let pv = t + .4; const TI = IT.map((it, i) => { const ti = Math.max(pv, tAt(it, t + .5 + i * .9)); pv = ti + .5; return ti; });
          TI.forEach((ti, i) => { code += `tl.fromTo('#${id}i${i}',{opacity:0,x:370,y:-40,scale:1,rotation:0},{opacity:1,y:250,rotation:${i % 2 ? 25 : -20},duration:.55,ease:'power2.in',immediateRender:false},${R2(ti)});tl.to('#${id}i${i}',{opacity:0,scale:.3,y:320,duration:.25,immediateRender:false},${R2(ti + .55)});`
            + `tl.fromTo('#${id}t${i}',{opacity:0,x:-30},{opacity:1,x:0,duration:.3,ease:'back.out(2)',immediateRender:false},${R2(ti + .2)});tl.fromTo('#${id}bw',{y:0},{y:8,duration:.08,yoyo:true,repeat:1,immediateRender:false},${R2(ti + .55)});`;
            code += drawCode(`#${id}i${i}`, ti, iconSVG(ILLUS, IT[i].icon ?? 'x:basket', 120), .5); sfx.push({ t: ti, k: 'whoosh' }, { t: ti + .55, k: 'tap' }); });
          const tb = Math.max(pv + .3, b.bakeAt ? +R2(wordT(k, b.bakeAt, where)) : pv + .6), tdn = b.doneAt ? Math.max(tb + 2, +R2(wordT(k, b.doneAt, where))) : null, bd = (tdn ?? (end ? +end : OUT)) - tb - .8;
          code += `tl.to('#${id}bw',{x:610,y:-60,scale:.6,opacity:0,duration:.7,ease:'power2.in',immediateRender:false},${R2(tb)});tl.to('#${id}gl',{opacity:.85,duration:.5,immediateRender:false},${R2(tb + .6)});tl.to('#${id}ck',{opacity:1,duration:.3,immediateRender:false},${R2(tb + .7)});`
            + `tl.to('#${id}ck',{scaleY:1,duration:${R2(Math.max(.8, bd))},ease:'sine.inOut',immediateRender:false},${R2(tb + .8)});tl.to('#${id}hd',{rotation:360,duration:${R2(Math.max(.8, bd))},ease:'none',immediateRender:false},${R2(tb + .8)});`
            + `tl.fromTo('#${id}gl',{opacity:.85},{opacity:.6,duration:.6,yoyo:true,repeat:${Math.max(1, Math.floor(bd / .6)) | 1},ease:'sine.inOut',immediateRender:false},${R2(tb + 1.1)});`;
          if (b.waitText) code += `tl.fromTo('#${id}p',{opacity:0,y:12},{opacity:1,y:0,duration:.4,immediateRender:false},${R2(tb + 1)});`;
          sfx.push({ t: tb, k: 'swish' }, { t: tb + .6, k: 'thud' }, ...Array.from({ length: Math.min(6, Math.floor(bd)) }, (_, i) => ({ t: tb + 1.2 + i, k: 'tick' })));
          if (tdn !== null) { code += `tl.to('#${id}gl',{opacity:.15,duration:.4,immediateRender:false},${R2(tdn)});tl.to('#${id}ck',{opacity:0,duration:.3,immediateRender:false},${R2(tdn + .2)});tl.fromTo('#${id}fc',{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:'back.out(2)',immediateRender:false},${R2(tdn + .4)});`
              + `tl.fromTo('#${id}stm',{opacity:0,y:20},{opacity:.9,y:-10,duration:1,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},${R2(tdn + .8)});tl.fromTo('#${id}d',{opacity:0,scale:2.2,rotation:-12},{opacity:1,scale:1,rotation:-6,duration:.3,ease:'power3.in',immediateRender:false},${R2(tdn + 1)});`;
            if (b.waitText) code += `tl.to('#${id}p',{opacity:0,duration:.3,immediateRender:false},${R2(tdn)});`;
            sfx.push({ t: tdn, k: 'ding' }, { t: tdn + 1, k: 'stamp' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tdn ?? tb) + 1.6)});`;
          out(); break; }
        // steer: emotions can ride along, you keep the wheel — a car seen from the side drives on (road + trees scroll, wheels turn); the driver (me, hands on the wheel);
        // riders (1–3) = emotions that climb into the back seats (face icon + tag); song = one of them picks a song: notes float out of the window (+ text); label = the moral
        case 'steer': { const RD = (b.riders || []).map(x => typeof x === 'string' ? { text: x } : x); if (!RD.length || RD.length > 3) throw new Error(`${where}: steer needs 1–3 riders`);
          const SO = b.song ? (typeof b.song === 'string' ? { text: b.song } : b.song) : null, RX = [690, 500, 320], FACE = ['x:e-sad', 'x:e-angry', 'x:e-wow'];
          const dur = (end ? +end : OUT) - t, tree = x => `<g><path d="M${x} 360 V300" stroke="#7a5a3c" stroke-width="12"/><circle cx="${x}" cy="270" r="48" fill="#8fae8b"/><circle cx="${x - 24}" cy="290" r="30" fill="#7fa07b"/></g>`;
          box(`<div class="st-cr">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<div class="st-crw"><svg viewBox="0 0 1300 520" width="1300" height="520"><g filter="${P}">
            <g id="${id}tr">${Array.from({ length: 12 }, (_, i) => tree(60 + i * 260)).join('')}</g>
            <rect x="0" y="430" width="1300" height="90" fill="#8a8580"/><g id="${id}rd">${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 200}" y="472" width="110" height="10" rx="5" fill="#efe6d6"/>`).join('')}</g>
            <g id="${id}cb"><path d="M150 410 V250 Q150 200 200 196 L330 120 H930 L1080 206 Q1170 214 1180 270 V410Z" fill="#5d7fa0" stroke="#3a2e28" stroke-width="7" stroke-linejoin="round"/>
              <path d="M230 210 L345 140 H900 L1020 214Z" fill="#dcebf0" stroke="#3a2e28" stroke-width="5" stroke-linejoin="round"/><path d="M600 140 V214 M790 140 V214 M420 140 V214" stroke="#3a2e28" stroke-width="7"/>
              <circle cx="900" cy="186" r="32" fill="#f1c7a3" stroke="#3a2e28" stroke-width="4"/><path d="M868 178 Q900 140 932 178" fill="#5a3a28"/><ellipse cx="985" cy="214" rx="12" ry="34" fill="none" stroke="#3a2e28" stroke-width="7" transform="rotate(-14 985 214)"/>
              <circle cx="980" cy="196" r="9" fill="#f1c7a3" stroke="#3a2e28" stroke-width="3"/><circle cx="988" cy="232" r="9" fill="#f1c7a3" stroke="#3a2e28" stroke-width="3"/>
              <rect x="1150" y="300" width="30" height="22" rx="6" fill="#f6d36a" stroke="#3a2e28" stroke-width="3"/><path d="M150 330 H1180" stroke="#3a2e28" stroke-width="4" opacity=".4"/></g>
            ${[310, 1010].map(x => `<g id="${id}w${x}"><circle cx="${x}" cy="410" r="52" fill="#3a2e28"/><circle cx="${x}" cy="410" r="22" fill="#cfc6b8"/><path d="M${x - 40} 410 H${x + 40} M${x} 370 V450" stroke="#8f877e" stroke-width="6"/></g>`).join('')}</g></svg>
            ${RD.map((r, i) => `<div class="st-crf" id="${id}f${i}" style="left:${RX[i]}px">${iconSVG(ILLUS, r.face ?? FACE[i], 96)}</div><div class="st-crt" id="${id}t${i}" style="left:${RX[i]}px;top:${i % 2 ? 84 : 30}px">${esc(r.text)}</div>`).join('')}
            <div class="st-crm">${esc(b.driver ?? 'moi')}</div>
            ${SO ? `<div class="st-crn" id="${id}n">${['♪', '♫', '♪'].map((s, i) => `<span id="${id}n${i}">${s}</span>`).join('')}<b id="${id}nt">${esc(SO.text)}</b></div>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}l">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 410);
          popIn(); code += `tl.set('#${id} .st-crf,#${id} .st-crt',{opacity:0,xPercent:-50},0);` + [310, 1010].map(x => `tl.set('#${id}w${x}',{svgOrigin:'${x} 410'},0);`).join('') + (SO ? `tl.set('#${id}n span,#${id}nt',{opacity:0},0);` : '') + (b.label ? `tl.set('#${id}l',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}rd',{x:0},{x:-200,duration:.5,ease:'none',repeat:${Math.max(1, Math.ceil(dur / .5))},immediateRender:false},${R2(t)});tl.fromTo('#${id}tr',{x:0},{x:-260,duration:1.6,ease:'none',repeat:${Math.max(1, Math.ceil(dur / 1.6))},immediateRender:false},${R2(t)});`
            + [310, 1010].map(x => `tl.fromTo('#${id}w${x}',{rotation:0},{rotation:360,duration:.6,ease:'none',repeat:${Math.max(1, Math.ceil(dur / .6))},immediateRender:false},${R2(t)});`).join('')
            + `tl.fromTo('#${id}cb',{y:0},{y:-4,duration:.25,yoyo:true,repeat:${Math.max(1, Math.floor(dur / .25)) | 1},ease:'sine.inOut',immediateRender:false},${R2(t)});`;
          sfx.push({ t: t + .2, k: 'whoosh' });
          let pv = t + .5; const TR = RD.map((r, i) => { const ti = Math.max(pv, tAt(r, t + .6 + i * 1)); pv = ti + .5; return ti; });
          TR.forEach((ti, i) => { code += `tl.fromTo('#${id}f${i}',{opacity:0,y:-120},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},${R2(ti)});tl.fromTo('#${id}t${i}',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},${R2(ti + .25)});`;
            code += drawCode(`#${id}f${i}`, ti + .1, iconSVG(ILLUS, RD[i].face ?? FACE[i], 96), .5); sfx.push({ t: ti, k: 'pop' }, { t: ti + .4, k: 'thud' }); });
          if (SO) { const ts = Math.max(pv, tAt(SO, pv + .4)); pv = ts + .5;
            [0, 1, 2].forEach(i => { code += `tl.fromTo('#${id}n${i}',{opacity:0,y:0,x:0},{opacity:1,y:${-70 - i * 20},x:${-30 + i * 30},duration:1.2,ease:'sine.out',immediateRender:false},${R2(ts + i * .25)});tl.to('#${id}n${i}',{opacity:0,duration:.5,immediateRender:false},${R2(ts + 1.4 + i * .25)});`; });
            code += `tl.fromTo('#${id}nt',{opacity:0,scale:.5},{opacity:1,scale:1,duration:.35,ease:'back.out(2.4)',immediateRender:false},${R2(ts + .3)});`; sfx.push({ t: ts, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}l',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : pv + 1)});`;
          out(); break; }
        // tent: being sad for an afternoon ≠ pitching a tent in it — a grey rain cloud over a campsite; steps (1–4) = each thought builds the tent a bit more
        // (poles → canvas → door + pegs → doormat "chez moi"), with a handwritten caption; leaveAt = the tent folds away and my backpack walks the path to the sunny side (leaveText)
        case 'tent': { const S = (b.steps || []).map(x => typeof x === 'string' ? { text: x } : x); if (!S.length || S.length > 4) throw new Error(`${where}: tent needs 1–4 steps`); usesCaveat = true;
          const dur = (end ? +end : OUT) - t, lvl = j => Math.min(S.length - 1, Math.floor(j * S.length / 4));
          box(`<div class="st-tn">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<svg viewBox="0 0 1300 500" width="1300" height="500"><g filter="${P}">
            <rect x="20" y="20" width="1260" height="460" rx="22" fill="#cfd3d6"/><path d="M760 20 H1258 Q1280 20 1280 42 V478 Q1280 480 1258 480 H760Z" fill="#dcebf0"/><circle cx="1140" cy="120" r="54" fill="#f6d68a"/>
            <g id="${id}sr">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${R2(1140 + Math.cos(a) * 70)} ${R2(120 + Math.sin(a) * 70)} L${R2(1140 + Math.cos(a) * 92)} ${R2(120 + Math.sin(a) * 92)}" stroke="#f3c96b" stroke-width="7" stroke-linecap="round"/>`; }).join('')}</g>
            <path d="M20 380 H1280 V458 Q1280 480 1258 480 H42 Q20 480 20 458Z" fill="#9aa59a"/><path d="M760 380 H1280 V458 Q1280 480 1258 480 H760Z" fill="#a8c48a"/>
            <path d="M480 430 C620 450 760 400 900 420 C1000 432 1080 410 1160 400" stroke="#efe2c4" stroke-width="12" fill="none" stroke-dasharray="20 16" stroke-linecap="round"/>
            <g id="${id}rn">${Array.from({ length: 16 }, (_, i) => `<path d="M${200 + (i * 47) % 480} ${150 + (i * 31) % 60} l-8 26" stroke="#7a9cc0" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
            <g><ellipse cx="440" cy="110" rx="200" ry="56" fill="#8f979e"/><ellipse cx="340" cy="120" rx="110" ry="50" fill="#9aa2a8"/><ellipse cx="540" cy="124" rx="120" ry="46" fill="#9aa2a8"/></g>
            <g id="${id}tt"><path class="st-tnp0" d="M440 400 L440 230 M320 400 L440 230 L560 400" stroke="#7a5a3c" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/>
              <path id="${id}cv" d="M300 400 L440 226 L580 400Z" fill="#c8553d" stroke="#3a2e28" stroke-width="6" stroke-linejoin="round"/>
              <g id="${id}dr"><path d="M440 400 L440 290 L400 400Z" fill="#8a3a2a" stroke="#3a2e28" stroke-width="4"/><path d="M300 400 L250 410 M580 400 L630 410 M440 226 L280 410 M440 226 L600 410" stroke="#3a2e28" stroke-width="3" opacity=".6"/>${[250, 630].map(x => `<path d="M${x} 404 v16" stroke="#3a2e28" stroke-width="6"/>`).join('')}</g>
              <g id="${id}dm"><rect x="380" y="406" width="120" height="30" rx="8" fill="#e2c38e" stroke="#3a2e28" stroke-width="4"/><text x="440" y="428" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="24" fill="#3a2e28">${esc(b.home ?? 'chez moi')}</text></g></g>
            <g id="${id}bp"><g transform="scale(1.1)">${KICON.sac}</g></g></g></svg>
            <div class="st-tall">${S.map((s, i) => s.text ? `<span id="${id}x${i}">${esc(s.text)}</span>` : '').join('')}${b.leaveText ? `<span id="${id}xl" style="color:#4f7a4b">${esc(b.leaveText)}</span>` : ''}</div>
            ${b.label ? `<div class="st-talb" id="${id}lb">${esc(b.label)}</div>` : ''}</div>`, b.x ?? 960, b.y ?? 400);
          popIn(); code += `tl.set('#${id} .st-tall span',{opacity:0},0);tl.set('#${id}cv',{scaleY:0,svgOrigin:'440 400'},0);tl.set('#${id}dr',{opacity:0},0);tl.set('#${id}dm',{opacity:0},0);tl.set('#${id}bp',{opacity:0,x:440,y:380},0);tl.set('#${id}tt',{svgOrigin:'440 400'},0);tl.set('#${id}sr',{svgOrigin:'1140 120'},0);` + (b.label ? `tl.set('#${id}lb',{opacity:0},0);` : '');
          code += `tl.fromTo('#${id}rn',{y:0,opacity:.9},{y:200,opacity:.2,duration:.7,ease:'none',repeat:${Math.max(1, Math.ceil(dur / .7))},immediateRender:false},${R2(t)});tl.fromTo('#${id}sr',{rotation:0},{rotation:45,duration:3,ease:'none',repeat:${Math.max(1, Math.ceil(dur / 3))},immediateRender:false},${R2(t)});`;
          const PIECE = [`tl.to('#${id} .st-tnp0',{strokeDashoffset:0,duration:.7,ease:'power1.inOut',immediateRender:false},@);`, `tl.to('#${id}cv',{scaleY:1,duration:.5,ease:'back.out(1.8)',immediateRender:false},@);`,
            `tl.fromTo('#${id}dr',{opacity:0},{opacity:1,duration:.3,immediateRender:false},@);`, `tl.fromTo('#${id}dm',{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:'back.out(2)',immediateRender:false},@);`];
          let pv = t + .3; const TS = S.map((s, i) => { const ti = Math.max(pv, tAt(s, t + .4 + i * 1.1)); pv = ti + .7; return ti; });
          const done = new Set(); TS.forEach((ti, i) => { [0, 1, 2, 3].filter(j => lvl(j) === i && !done.has(j)).forEach((j, q) => { done.add(j); code += PIECE[j].replace('@', R2(ti + q * .25)); });
            sfx.push({ t: ti, k: i ? 'thud' : 'scribble' });
            if (S[i].text) { code += `tl.fromTo('#${id}x${i}',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(ti + .1)});`; const nx = S.findIndex((q, j) => j > i && q.text); if (nx >= 0) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(TS[nx] - .05)});`; } });
          const tlv = b.leaveAt ? Math.max(pv, +R2(wordT(k, b.leaveAt, where))) : null;
          if (tlv !== null) { code += `tl.to('#${id}tt',{scaleY:0,opacity:0,duration:.6,ease:'power2.in',immediateRender:false},${R2(tlv)});tl.to('#${id}bp',{opacity:1,duration:.2,immediateRender:false},${R2(tlv + .5)});`;
            [[600, 440], [760, 410], [900, 422], [1040, 416], [1160, 402]].forEach(([x, y], i) => { code += `tl.to('#${id}bp',{x:${x},y:${y - 26},duration:.35,ease:'sine.inOut',immediateRender:false},${R2(tlv + .7 + i * .4)});tl.to('#${id}bp',{y:${y - 8},duration:.05,immediateRender:false},${R2(tlv + 1.05 + i * .4)});`; });
            S.forEach((s, i) => { if (s.text) code += `tl.to('#${id}x${i}',{opacity:0,duration:.2,immediateRender:false},${R2(tlv)});`; });
            if (b.leaveText) code += `tl.fromTo('#${id}xl',{opacity:0,y:14},{opacity:1,y:0,duration:.3,immediateRender:false},${R2(tlv + 1.2)});`;
            sfx.push({ t: tlv, k: 'swish' }, { t: tlv + .7, k: 'tap' }, { t: tlv + 2.8, k: 'chime' }); }
          if (b.label) code += `tl.fromTo('#${id}lb',{opacity:0,y:16},{opacity:1,y:0,duration:.4,ease:'back.out(2)',immediateRender:false},${R2(b.labelAt ? wordT(k, b.labelAt, where) : (tlv ?? pv) + 3)});`;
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
    .st-fprow{display:flex;gap:6px}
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
    .st-qtx{isolation:isolate} .st-qm{display:inline-block;color:#b8552a;font-size:1.3em;opacity:0;margin:0 .15em}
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
    .st-pkl{margin-top:16px;padding:8px 24px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 38px Nunito;color:#3a2e28;white-space:nowrap}
    .st-wallb{position:relative} .st-wl1,.st-wl2,.st-wl3{position:absolute;padding:8px 22px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 36px Nunito;color:#3a2e28;white-space:nowrap}
    .st-wl1{left:20px;top:470px;color:#b8552a} .st-wl2{left:700px;top:-10px} .st-wl3{left:50%;top:560px;transform:translateX(-50%);font-size:42px;background:#f6e3a6}
    .st-glass,.st-roots,.st-brth,.st-lid,.st-pz,.st-noise{position:relative;display:flex;flex-direction:column;align-items:center}
    .st-glb,.st-brl,.st-rlb{padding:8px 24px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-glb{margin-top:-10px;background:#f6e3a6} .st-rlb{position:absolute;left:50%;transform:translateX(-50%)} .st-rlb.top{top:-20px} .st-rlb.bot{bottom:40px;background:#f6e3a6}
    .st-brth h3,.st-pz h3,.st-noise h3,.st-lidt h3{margin:0 0 18px;font:700 56px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-brc{position:relative;display:flex;align-items:center;justify-content:center} .st-brc i{position:absolute;inset:0;border-radius:50%}
    .st-brc i:first-child{background:#cfe2ea} .st-brc i:nth-child(2){background:#8fb3c9;border:6px solid #5b7398}
    .st-brc span{position:absolute;font:800 40px Nunito;color:#fffaf0;white-space:nowrap;text-shadow:0 2px 0 #5b7398} .st-brl{margin-top:26px}
    .st-noise{width:1500px;height:760px;justify-content:center} .st-noise h3{position:absolute;top:0}
    .st-nzi{position:absolute;width:480px;height:240px;margin:-120px 0 0 -240px;display:flex;align-items:center;justify-content:center} .st-nzi svg{position:absolute;inset:0}
    .st-nzi span{position:relative;font:900 36px Nunito;color:#c8553d;text-align:center;max-width:330px;line-height:1.1}
    .st-nzc{position:relative;width:640px;height:220px;display:flex;align-items:center;justify-content:center} .st-nzc svg{position:absolute;inset:0}
    .st-nzc span{position:relative;font:800 44px Nunito;color:#3a2e28;text-align:center;max-width:540px;line-height:1.15}
    .st-lid{flex-direction:row;gap:40px} .st-lidp{position:relative} .st-lidt{display:flex;flex-direction:column;gap:16px;align-items:flex-start}
    .st-lidi{padding:10px 24px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-lidpop{position:absolute;left:50%;top:-40px;transform:translateX(-50%);padding:8px 22px;background:#c8553d;border-radius:12px;font:900 42px Nunito;color:#fffaf0;white-space:nowrap;z-index:2}
    .st-pzbar{position:relative;height:26px;border-radius:13px;background:#e3d6bd;border:4px solid #3a2e28} .st-pzbar i{position:absolute;inset:0;border-radius:10px;background:#d9774b}
    .st-pzbar b{position:absolute;left:-18px;top:-14px;width:36px;height:36px;border-radius:50%;background:#fffaf0;border:5px solid #3a2e28}
    .st-pzrow{position:relative;display:flex;align-items:center;gap:30px;margin-top:44px;height:130px;padding-left:150px;align-self:stretch}
    .st-pzb{position:absolute;left:0;width:120px;height:120px;border-radius:50%;background:#5b7398;color:#fffaf0;font:900 56px Nunito;display:flex;align-items:center;justify-content:center;letter-spacing:-8px}
    .st-pzb i{width:16px;height:52px;margin:0 7px;background:#fffaf0;border-radius:4px} .st-pzb.pl{background:#6f8e6b;letter-spacing:0;padding-left:8px} .st-pzd em{font-style:normal;font-size:40px;color:#5b7398;margin:0 8px}
    .st-pzt{font:800 50px Nunito;color:#3a2e28;white-space:nowrap} .st-pza{margin-top:20px;padding:10px 26px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 44px Nunito;color:#3a2e28;white-space:nowrap}
    .st-maze,.st-comp,.st-load,.st-sun,.st-brg,.st-stair,.st-mom,.st-drift{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-maze h3,.st-comp h3,.st-load h3,.st-sign h3,.st-stair h3,.st-ledg h3,.st-mom h3{margin:0 0 6px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-mzx{font:800 44px Nunito;color:#6f8e6b}
    .st-cpl{position:relative;height:64px;width:900px} .st-cpl span{position:absolute;left:0;right:0;text-align:center;font:800 46px Nunito;color:#b8552a}
    .st-lscr{position:relative;width:760px;height:428px;background:#1f232c;border:7px solid #3a2e28;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:hidden;box-shadow:0 16px 0 rgba(58,46,40,.2)}
    .st-ltx{font:700 34px Nunito;color:#b9ab98} .st-lfl{position:absolute;inset:0;background:#fffaf0;opacity:0}
    .st-lbar{position:absolute;left:30px;right:30px;bottom:28px;height:12px;border-radius:6px;background:#4a5060} .st-lbar span{display:block;height:100%;width:0;border-radius:6px;background:#d9574b}
    .st-lrow{display:flex;align-items:center;gap:20px;font:800 42px Nunito;color:#3a2e28} .st-lre{display:inline-block;font:900 64px Nunito;color:#b8552a}
    .st-lcn{position:relative;width:110px;height:60px} .st-lcn b{position:absolute;left:0;top:0;font:900 52px Nunito;color:#b8552a} .st-lrow em{font-style:normal}
    .st-suc{position:relative;height:84px;width:1000px} .st-suc span{position:absolute;left:0;right:0;text-align:center;font-size:66px;color:#b8552a}
    .st-brl{position:absolute;top:78%;padding:8px 24px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 36px Nunito;color:#3a2e28;white-space:nowrap} .st-brl.n{left:2%} .st-brl.f{right:2%}
    .st-brp{position:absolute;left:44%;top:-4%;padding:10px 28px;background:#8fae8b;border:4px solid #3a2e28;border-radius:16px;font:800 38px Nunito;color:#fffaf0;white-space:nowrap}
    .st-sign{position:relative;width:1200px;display:flex;flex-direction:column;align-items:center} .st-spo{position:absolute;left:560px;top:60px}
    .st-spk{position:absolute;height:100px;display:flex;align-items:center;justify-content:center} .st-spk svg{position:absolute;inset:0;width:100%;height:100%}
    .st-spk.r{left:590px;transform-origin:0% 50%;padding-right:40px} .st-spk.l{right:590px;transform-origin:100% 50%;padding-left:40px}
    .st-spk b{position:relative;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-stw{position:relative} .st-stl{position:absolute;transform:translateX(-50%);text-align:center;font-size:40px;color:#3a2e28;white-space:normal;line-height:1}
    .st-lift{position:absolute;width:210px;height:330px;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-lfd{width:180px;height:250px;display:flex;gap:4px;padding:8px;background:#9aa1ae;border:5px solid #3a2e28;border-radius:8px} .st-lfd i{flex:1;background:#c9ced6;border:3px solid #3a2e28}
    .st-lift b{font:800 32px Nunito;color:#3a2e28;white-space:nowrap} .st-lfx{position:absolute;top:40px;font:900 200px Nunito;color:#c8553d;line-height:1}
    .st-ledg{position:relative;padding:40px 70px 46px 110px;background:#fffdf6;border-radius:10px;box-shadow:0 18px 30px rgba(0,0,0,.22);background-image:repeating-linear-gradient(#fffdf6 0 78px,#dfe6ee 78px 81px);display:flex;flex-direction:column}
    .st-ledg h3{text-align:center}
    .st-lgh,.st-lgr{display:grid;grid-template-columns:1fr 1fr;column-gap:70px} .st-lgh b{font:800 34px Nunito;color:#b8552a;text-align:center;padding-bottom:10px}
    .st-lgr{min-height:81px;align-items:center} .st-lgc{font:700 50px Caveat,cursive;color:#2f4d7a;line-height:1;text-align:center} .st-lgc span{display:inline-block;white-space:nowrap} .st-lgc i{display:inline-block;font-style:normal} .st-lgc em{font-style:normal;color:#b9ab98;letter-spacing:6px}
    .st-lgb{position:relative} .st-lgm{position:absolute;left:calc(50% - 10px);top:0;width:20px;height:100%}
    .st-lgs{position:absolute;left:24px;top:40px;bottom:40px;display:flex;flex-direction:column;justify-content:space-between} .st-lgs i{width:36px;height:36px;border-radius:50%;background:#f6eddc;border:5px solid #8a7a68}
    .st-chor{position:relative;width:1300px;height:660px} .st-chc{position:absolute;left:650px;top:330px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center} .st-chc b{font:800 40px Nunito;color:#3a2e28}
    .st-chb{position:absolute;transform:translate(-50%,-50%);isolation:isolate;padding:18px 30px;white-space:nowrap;font-family:Nunito;font-weight:800;color:#3a2e28;text-align:center;line-height:1.15;opacity:0}
    .st-chq{position:absolute;left:650px;top:560px;transform:translateX(-50%);font:italic 700 46px Nunito;color:#5b7398;white-space:nowrap}
    .st-spot{position:relative;width:1400px;height:700px} .st-spb{position:absolute;inset:0} .st-spf{position:absolute;left:700px;top:520px;transform:translate(-50%,-50%)}
    .st-spt{position:absolute;isolation:isolate;transform:translate(-50%,-100%);padding:12px 22px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-spl{position:absolute;left:50%;top:668px;transform:translateX(-50%);padding:8px 24px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-sph{position:absolute;left:0;right:0;top:-70px;margin:0;text-align:center;font:700 52px "Playfair Display";color:#3a2e28}
    .st-zo{position:relative;width:1300px;height:700px} .st-zow{position:absolute;left:0;top:0;width:1300px;height:660px;overflow:hidden;border:7px solid #3a2e28;border-radius:22px;background:#f3e6cf}
    .st-zos{position:absolute;left:0;top:0;width:1300px;height:660px} .st-zbg{position:absolute;inset:0}
    .st-zoc{position:absolute;left:650px;top:330px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px} .st-zoc b,.st-zoi b{font:800 40px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:4px 18px;border-radius:10px;border:3px solid #c9b48e}
    .st-zoi{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center} .st-zoi b{font-size:30px} .st-zod{position:absolute;transform:translate(-50%,-50%)}
    .st-zop{position:absolute;left:30px;top:26px;display:flex;gap:12px} .st-zop i{width:22px;height:70px;background:#fffaf0;border:4px solid #3a2e28;border-radius:6px}
    .st-zbar{position:absolute;left:30px;right:30px;bottom:22px;height:12px;border-radius:6px;background:rgba(58,46,40,.25)} .st-zbar span{display:block;height:100%;border-radius:6px;background:#d9574b}
    .st-zol{position:absolute;left:50%;top:560px;transform:translateX(-50%);padding:10px 28px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;font:800 48px Nunito;color:#b8552a;white-space:nowrap}
    .st-zot{position:absolute;transform:translateX(-50%);font:700 50px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-eggs,.st-tal,.st-scr{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-eggs h3,.st-tal h3,.st-scr h3{margin:0 0 8px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-egl,.st-brl2,.st-talb{padding:8px 24px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-brsh{display:flex;flex-direction:column;align-items:center;gap:10px} .st-brc2{position:relative;width:520px;height:600px}
    .st-brw{position:absolute} .st-brn{padding:10px 18px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:6px;box-shadow:0 6px 0 rgba(58,46,40,.18);font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-brb{position:absolute;left:110px;top:200px}
    .st-talp{position:relative;padding:20px 40px;background:#fffdf6;border-radius:10px;box-shadow:0 14px 26px rgba(0,0,0,.2);background-image:repeating-linear-gradient(#fffdf6 0 56px,#dfe6ee 56px 59px);display:flex;align-items:center;gap:30px}
    .st-talc{position:relative;width:150px;height:110px} .st-talc b{position:absolute;left:0;top:0;font:900 90px Nunito;color:#b8552a}
    .st-tall{position:relative;height:60px;width:1100px} .st-tall span{position:absolute;left:0;right:0;text-align:center;font:700 52px Caveat,cursive;color:#2f4d7a}
    .st-scw{position:relative;width:1000px;height:600px;display:flex;justify-content:center} .st-scp{position:relative;width:820px}
    .st-scr0,.st-scr1{height:34px;border-radius:17px;background:#e2c79a;border:5px solid #8a6a44} .st-scb{overflow:hidden;margin:0 24px;background:#fffaf0;border-left:4px solid #c9b48e;border-right:4px solid #c9b48e;padding:0 28px}
    .st-scl{height:74px;display:flex;align-items:center;font:700 42px Caveat,cursive;color:#2f4d7a;white-space:nowrap;border-bottom:2px dashed #dfe6ee}
    .st-scs{position:absolute;left:-30px;top:130px;font:900 120px Nunito;color:#c8553d;line-height:1}
    .st-sck{position:absolute;left:50%;top:200px;transform:translateX(-50%);isolation:isolate;padding:30px 50px;font:800 52px Nunito;color:#3a2e28;white-space:nowrap}
    .st-hl,.st-stk,.st-gro,.st-spr,.st-foc,.st-hof{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-hl h3,.st-stk h3,.st-gro h3,.st-spr h3,.st-foc h3,.st-hof h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-hlw{position:relative;width:1300px;height:640px}
    .st-hlc{position:absolute;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:230px;padding:30px 26px 16px;background:#fffaf0;border:5px solid #3a2e28;border-radius:22px;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-hlc i{position:absolute;top:-24px;left:50%;transform:translateX(-50%);padding:4px 18px;border-radius:12px;font:italic 800 28px Nunito;color:#fffaf0;white-space:nowrap}
    .st-hlc b{font:800 38px Nunito;color:#3a2e28;white-space:nowrap} .st-hlc s{position:absolute;left:8%;right:8%;top:50%;height:9px;border-radius:5px;background:#c8553d}
    .st-stkc{font:800 40px Nunito;color:#3a2e28} .st-stkc span{display:inline-block;min-width:40px;color:#4f7a4b;font-weight:900}
    .st-grow{position:relative;width:1200px;height:520px} .st-grf{position:absolute;right:80px;top:384px;font:700 40px Caveat,cursive;color:#6b665f;white-space:nowrap}
    .st-gre{position:absolute;padding:6px 22px;background:#b8552a;border-radius:14px;font:900 40px Nunito;color:#fffaf0;white-space:nowrap}
    .st-focw{position:relative;width:1500px;height:640px} .st-foct{position:absolute;top:300px;transform:translateX(-50%);font:italic 800 40px Nunito;white-space:nowrap}
    .st-foci{position:absolute;display:flex;align-items:center;gap:8px;padding:8px 22px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;box-shadow:0 6px 0 rgba(58,46,40,.15)} .st-foci b{font:800 36px Nunito;color:#3a2e28;white-space:nowrap}
    .st-fock{background:#f6e3a6}
    .st-hofw{position:relative;width:1400px;height:520px} .st-hoft{position:absolute;top:56px;transform:translateX(-50%);font:900 44px Nunito;white-space:nowrap}
    .st-hoi{position:absolute;display:flex;flex-direction:column;align-items:center;gap:2px} .st-hoi b{font:800 32px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 14px;border-radius:10px;border:3px solid #c9b48e}
    .st-hok{position:absolute;left:1110px;top:400px;transform:translateX(-50%);font:700 64px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-qf,.st-qi,.st-qt,.st-qr,.st-qs{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-qf h3,.st-qi h3,.st-qt h3,.st-qr h3,.st-qs h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-qfw{position:relative;width:1500px;height:560px}
    .st-qff{position:absolute;left:20px;top:150px;width:420px;box-sizing:border-box;padding:46px 26px 30px;background:#fffaf0;border:6px solid #3a2e28;border-radius:22px;box-shadow:0 8px 0 rgba(58,46,40,.15);text-align:center}
    .st-qff i{position:absolute;top:-26px;left:50%;transform:translateX(-50%);padding:4px 18px;border-radius:12px;background:#3a2e28;font:italic 800 28px Nunito;color:#fffaf0;white-space:nowrap}
    .st-qff b{font:800 40px Nunito;color:#3a2e28;line-height:1.2}
    .st-qft{position:absolute;left:1175px;top:6px;transform:translateX(-50%);font:700 44px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-qfs{position:absolute;left:1175px;top:300px;display:flex;flex-direction:column;align-items:center;gap:6px;width:540px;text-align:center} .st-qfs b{font:800 40px Nunito;color:#3a2e28;line-height:1.15}
    .st-qfx{position:absolute;left:230px;top:440px;transform:translateX(-50%);padding:6px 24px;border:7px solid #4f7a4b;border-radius:14px;font:900 44px Nunito;color:#4f7a4b;background:#fffaf0;white-space:nowrap}
    .st-qiw{position:relative;width:1400px;height:560px}
    .st-qin{position:absolute;left:700px;top:60px;transform:translateX(-50%);font:800 32px Nunito;color:#6b665f;white-space:nowrap}
    .st-qib{position:absolute;left:700px;top:110px;transform:translateX(-50%);padding:10px 45px 18px;background:#fffaf0;border:6px solid #3a2e28;border-radius:40px 40px 40px 8px;font-family:Nunito;font-weight:900;color:#3a2e28;white-space:nowrap;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-qib span{display:inline-block}
    .st-qic{position:absolute;max-width:400px;padding:14px 24px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:6px;font:700 40px Caveat,cursive;color:#3a2e28;text-align:center;line-height:1.1;box-shadow:0 6px 0 rgba(58,46,40,.12)}
    .st-qim{position:absolute;left:0;top:0}
    .st-qix{position:absolute;left:700px;top:420px;padding:6px 28px;border:7px solid #4f7a4b;border-radius:14px;font:900 56px Nunito;color:#4f7a4b;background:#fffaf0;white-space:nowrap}
    .st-qtw{position:relative;width:1300px;height:560px;background:#fffaf0;border:6px solid #3a2e28;border-radius:22px;box-shadow:0 10px 0 rgba(58,46,40,.15);box-sizing:border-box}
    .st-qtb{position:absolute;left:0;right:0;top:0;height:78px;background:#d9cdb4;border-radius:16px 16px 0 0;border-bottom:5px solid #3a2e28}
    .st-qtt{position:absolute;top:18px;height:60px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 14px;background:#e6dcc6;border:4px solid #3a2e28;border-bottom:none;border-radius:14px 14px 0 0}
    .st-qtt span{flex:1;font:800 24px Nunito;color:#3a2e28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .st-qtt em{font:900 24px Nunito;color:#8a847c;font-style:normal}
    .st-qtd{position:absolute;right:24px;top:24px;display:flex;gap:10px} .st-qtd i{width:22px;height:22px;border-radius:50%;background:#c9b48e;border:3px solid #3a2e28}
    .st-qtp{position:absolute;left:0;right:0;top:83px;bottom:0}
    .st-qtc{position:absolute;left:650px;top:230px;display:flex;flex-direction:column;align-items:center;gap:8px;width:1000px;text-align:center} .st-qtc b{font:800 50px Nunito;color:#3a2e28;line-height:1.15}
    .st-qtk{position:absolute;left:650px;top:400px;font:700 52px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-qtn{position:absolute;right:-60px;bottom:-40px;width:330px;padding:26px 22px;background:#f6e3a6;border:3px solid #3a2e28;font:700 46px Caveat,cursive;color:#3a2e28;text-align:center;line-height:1.05;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-qrw{position:relative;width:1200px;height:470px;background:#2f2a33;border:6px solid #3a2e28;border-radius:22px;box-sizing:border-box;box-shadow:0 10px 0 rgba(58,46,40,.18)}
    .st-qrs{position:absolute;left:0;right:0;top:0;bottom:90px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
    .st-qrq{padding:18px 44px;background:#fffaf0;border:5px solid #3a2e28;border-radius:36px;font:900 72px Nunito;color:#3a2e28;white-space:nowrap;display:flex;align-items:baseline;gap:.6em} .st-qrq span{display:inline-block}
    .st-qrn{font:700 40px Caveat,cursive;color:#f6e3a6;white-space:nowrap}
    .st-qrc{position:absolute;left:30px;right:30px;bottom:24px;height:54px;display:flex;align-items:center;gap:22px}
    .st-qrt{flex:1;height:14px;border-radius:7px;background:#5e5866;overflow:hidden} .st-qrt div{height:100%;background:#d9774b}
    .st-qrk{position:relative;width:90px;height:54px} .st-qrk b{position:absolute;right:0;top:0;font:900 44px Nunito;color:#f3c96b}
    .st-qrn2{position:absolute;left:50%;bottom:-70px;margin-left:-280px;width:560px;box-sizing:border-box;padding:40px 26px 26px;background:#f6e3a6;border:4px solid #3a2e28;text-align:center;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-qrn2 i{position:absolute;top:8px;left:0;right:0;font:italic 800 24px Nunito;color:#6b665f} .st-qrn2 b{font:700 48px Caveat,cursive;color:#3a2e28;line-height:1.05}
    .st-qsw{position:relative;width:1400px;height:600px}
    .st-qsc{position:absolute;top:150px;width:420px;height:450px;margin-left:-210px;box-sizing:border-box;border:6px solid;border-top:none;border-radius:0 0 28px 28px;background:rgba(255,250,240,.6)}
    .st-qsc i{position:absolute;top:-40px;left:50%;transform:translateX(-50%);padding:6px 22px;border-radius:14px;font:900 38px Nunito;color:#fffaf0;font-style:normal;white-space:nowrap}
    .st-qsi{position:absolute;left:0;top:0;width:370px;box-sizing:border-box;padding:12px 18px;background:#fffaf0;border:5px solid;border-radius:16px;font:800 32px Nunito;color:#3a2e28;text-align:center;line-height:1.15;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-rt,.st-lid,.st-thr,.st-fb,.st-unp,.st-bf{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-rt h3,.st-lid h3,.st-thr h3,.st-fb h3,.st-unp h3,.st-bf h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-rtw{position:relative;width:1300px;height:600px} .st-rtl{position:absolute;display:flex;align-items:center;gap:4px} .st-rtl b{font:700 42px Caveat,cursive;color:#3a2e28;white-space:nowrap;background:rgba(255,250,240,.85);padding:0 12px;border-radius:10px}
    .st-rth{position:absolute;transform:translateX(-50%);font:900 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-rtx{position:absolute;left:760px;top:300px;padding:10px 30px;border:7px solid #c8553d;border-radius:14px;font:900 54px Nunito;color:#c8553d;white-space:nowrap;background:rgba(255,250,240,.9)}
    .st-fbe{display:flex;align-items:center;gap:16px;font:800 34px Nunito;color:#3a2e28} .st-fbg{width:360px;height:40px;border:5px solid #3a2e28;border-radius:12px;padding:4px;background:#fffaf0;box-sizing:border-box} .st-fbg div{height:100%;border-radius:6px;background:#8fae8b}
    .st-fbw{position:relative;display:flex;gap:90px;align-items:center;margin-top:30px}
    .st-fbc{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:400px;padding:40px 30px 22px;background:#fffaf0;border:5px solid #3a2e28;border-radius:24px;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-fbc i{position:absolute;top:-24px;left:50%;transform:translateX(-50%);padding:4px 18px;border-radius:12px;font:italic 800 30px Nunito;color:#fffaf0;white-space:nowrap}
    .st-fbc b{font:800 42px Nunito;color:#3a2e28;white-space:nowrap} .st-fbc em{font:700 42px Caveat,cursive;color:#6b665f;font-style:normal;white-space:nowrap}
    .st-fbs{position:absolute;left:76%;top:92%;padding:6px 26px;border:7px solid #4f7a4b;border-radius:14px;font:900 50px Nunito;color:#4f7a4b;background:#fffaf0;white-space:nowrap}
    .st-unw{position:relative;width:1300px;height:560px}
    .st-unc{position:absolute;display:flex;align-items:center;gap:8px;padding:8px 20px 8px 12px;background:#fffaf0;border:4px solid #3a2e28;border-radius:16px;box-shadow:0 6px 0 rgba(58,46,40,.15)} .st-unc b{font:800 34px Nunito;color:#3a2e28;white-space:nowrap} .st-unc span{display:flex}
    .st-una{position:absolute;left:1020px;top:170px;display:flex;flex-direction:column;align-items:center;gap:4px} .st-una b{font:700 52px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-bfw{position:relative;width:1340px}
    .st-bfb,.st-bfm,.st-bfd{position:absolute;height:96px;border:5px solid #3a2e28;border-radius:14px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden}
    .st-bfb b,.st-bfd b{font:800 32px Nunito;color:#fffaf0;white-space:nowrap} .st-bfd{background:#c8553d}
    .st-bfm{border-style:dashed;border-color:#4f7a4b;background:repeating-linear-gradient(45deg,#e6efdc 0 14px,#d3e2c6 14px 28px)} .st-bfm b{font:700 42px Caveat,cursive;color:#2f5a2c;white-space:nowrap}
    .st-bff{position:absolute;top:-30px;transform:translateX(-50%);font:900 30px Nunito;color:#c8553d;white-space:nowrap}
    .st-bfr{position:absolute;left:30px;transform:translateY(-100%);font:700 40px Caveat,cursive;color:#6b665f;white-space:nowrap}
    .st-alm,.st-tst,.st-pom,.st-day,.st-lmp,.st-frg,.st-sk{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-alm h3,.st-tst h3,.st-pom h3,.st-day h3,.st-lmp h3,.st-frg h3,.st-sk h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-almt{margin-top:-8px;padding:6px 26px;background:#3a2e28;border-radius:14px;font:900 56px Nunito;color:#f3c96b;letter-spacing:2px;white-space:nowrap}
    .st-pomr{position:relative;height:66px;width:900px} .st-pomr b{position:absolute;left:0;right:0;text-align:center;font:800 46px Nunito;color:#3a2e28;white-space:nowrap}
    .st-pomr b+b{color:#4f7a4b}
    .st-dayc{position:relative;height:66px;width:1300px} .st-dayc span{position:absolute;left:0;right:0;text-align:center;font:700 56px Caveat,cursive;color:#2f4d7a;white-space:nowrap}
    .st-frgw{position:relative;width:520px;height:620px}
    .st-frgi{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;opacity:0}
    .st-frgi b,.st-ski b{font:800 30px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 14px;border-radius:10px;border:3px solid #c9b48e}
    .st-skw{position:relative;width:1500px;height:480px} .st-ski{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px}
    .st-skm{position:absolute;left:0;top:0} .st-skk{position:absolute;transform:translate(-50%,-50%);font:900 96px Nunito;color:#4f7a4b;line-height:1}
    .st-snz,.st-pol,.st-clt,.st-cur,.st-fdo,.st-wsh,.st-drn,.st-cv,.st-hng{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-snz h3,.st-pol h3,.st-clt h3,.st-cur h3,.st-fdo h3,.st-wsh h3,.st-drn h3,.st-cv h3,.st-hng h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-dayc.st-snzc,.st-dayc.st-curc{width:900px} .st-snzlw{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%)}
    .st-snzl{padding:8px 30px;border:7px solid #c8443a;border-radius:14px;background:rgba(255,250,240,.9);font:900 66px Nunito;color:#c8443a;white-space:nowrap;letter-spacing:2px}
    .st-polr{display:flex;gap:40px;align-items:flex-start} .st-polc{position:relative;isolation:isolate;width:330px;padding:26px 20px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0}
    .st-polc b{width:96px;height:96px;border-radius:50%;border:5px solid #3a2e28;display:flex;align-items:center;justify-content:center;font:900 60px Nunito;color:#fffaf0} .st-polc span{font:800 34px Nunito;color:#3a2e28;text-align:center;line-height:1.15}
    .st-polm{position:relative;isolation:isolate;margin-top:26px;padding:16px 30px;display:flex;align-items:center;gap:20px;opacity:0}
    .st-polm i{flex:none;width:64px;height:64px;border-radius:50%;background:#8fae8b;border:4px solid #3a2e28;font:900 34px/56px Nunito;font-style:normal;color:#fffaf0;text-align:center} .st-polm div{font:700 50px Caveat,cursive;color:#2f4d7a;white-space:nowrap}
    .st-cltw{position:relative;width:1400px;height:520px} .st-clti,.st-cvi{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;opacity:0}
    .st-clti b,.st-cvi b{font:800 30px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 14px;border-radius:10px;border:3px solid #c9b48e}
    .st-fd{position:relative;width:1300px;height:620px} .st-fdp{position:absolute;left:150px;top:0;width:380px;height:620px;box-sizing:border-box;border:12px solid #3a2e28;border-radius:48px;background:#f3efe6;overflow:hidden}
    .st-fdc{position:absolute;left:0;right:0;top:0} .st-fdpo{height:280px;margin:14px;box-sizing:border-box;border-radius:20px;background:#fffaf0;border:3px solid #d9cdb5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
    .st-fdpo span{font:800 26px Nunito;color:#3a2e28;text-align:center;padding:0 10px;line-height:1.15} .st-fdpo em{font:900 28px Nunito;font-style:normal;color:#c8443a}
    .st-fdm{position:absolute;left:700px;top:150px;width:440px;box-sizing:border-box;isolation:isolate;padding:24px;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0}
    .st-fdm h4{margin:0;font:700 42px "Playfair Display";color:#3a2e28} .st-fdm span{font:700 48px Caveat,cursive;color:#2f4d7a;text-align:center;line-height:1.05} .st-fdk{position:absolute;right:-24px;top:-40px;font:900 80px Nunito;color:#c8443a}
    .st-wshr{display:flex;align-items:center;gap:50px} .st-wsd{position:relative;isolation:isolate;padding:26px 44px;display:flex;flex-direction:column;align-items:center;gap:4px}
    .st-wsd b{font:900 84px Nunito;color:#4f7a4b;line-height:1} .st-wsd span{font:700 52px Caveat,cursive;color:#2f4d7a;white-space:nowrap}
    .st-cvw{position:relative;width:1400px;height:600px}
    .st-gp,.st-sh,.st-fr,.st-sd,.st-hm,.st-dr{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-gp h3,.st-sh h3,.st-fr h3,.st-sd h3,.st-hm h3,.st-dr h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-gpw{position:relative;width:1400px;height:560px}
    .st-gps,.st-gpr{position:absolute;isolation:isolate;max-width:560px;padding:34px 40px 26px;font:800 40px Nunito;color:#3a2e28;line-height:1.15}
    .st-gps{left:0;top:10px} .st-gpr{right:0;bottom:0}
    .st-gps i,.st-gpr i{position:absolute;top:-22px;left:30px;padding:2px 16px;border-radius:10px;background:#3a2e28;font:italic 800 26px Nunito;color:#fffaf0;white-space:nowrap}
    .st-gpr b{position:absolute;right:-30px;top:-40px;font:900 80px Nunito;color:#4f7a4b}
    .st-gpz{position:absolute;left:450px;top:150px;width:500px;height:300px;border:6px dashed #b9a98e;border-radius:30px;display:flex;align-items:flex-end;justify-content:center;box-sizing:border-box;padding-bottom:10px}
    .st-gpz span{font:900 90px Nunito;color:#b9a98e;letter-spacing:6px;line-height:1}
    .st-gph{position:absolute;left:652px;top:170px}
    .st-gpf{position:absolute;padding:10px 22px;background:#f6e3a6;border:4px solid #3a2e28;border-radius:14px;font:800 32px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-shw{position:relative;width:1300px;height:560px} .st-shc{position:absolute;isolation:isolate;left:60px;top:90px;display:flex;flex-direction:column;align-items:center;gap:6px}
    .st-shc span{position:absolute;left:50%;top:40%;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:radial-gradient(#f6d68a,rgba(246,214,138,0) 70%);z-index:-1}
    .st-shc b{font:800 42px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 18px;border-radius:12px;border:3px solid #c9b48e}
    .st-shs{position:absolute;left:560px;top:110px}
    .st-shi{position:absolute;left:0;top:0;padding:10px 24px;background:#fffaf0;border:4px solid #c8553d;border-radius:16px;font:800 34px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-shl{position:absolute;left:50%;top:520px;transform:translateX(-50%);padding:8px 24px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap}
    .st-frw{position:relative;width:1000px;height:560px}
    .st-frl{position:absolute;padding:8px 22px;background:#fffaf0;border:4px solid #9a6a44;border-radius:14px;font:800 34px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-fro{position:absolute;left:50%;top:30px;font:700 56px Caveat,cursive;color:#5b7398;white-space:nowrap}
    .st-hmw{position:relative;width:1300px;height:520px} .st-hms{position:absolute;left:30px;top:120px;display:flex;flex-direction:column;align-items:center;gap:4px}
    .st-hms b,.st-hma b{font:800 34px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 14px;border-radius:10px;border:3px solid #c9b48e}
    .st-hmz{position:absolute;left:700px;top:50px;font:900 76px Nunito;color:#c8553d;letter-spacing:4px;white-space:nowrap}
    .st-hmq{position:absolute;left:780px;top:60px;font:700 60px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-hma{position:absolute;top:290px;display:flex;flex-direction:column;align-items:center;gap:2px}
    .st-drw{position:relative;width:1300px;height:640px}
    .st-drp{position:absolute;left:150px;top:0;width:460px;height:640px;box-sizing:border-box;border:12px solid #3a2e28;border-radius:48px;background:#f3efe6;overflow:hidden;display:flex;flex-direction:column}
    .st-drh{display:flex;align-items:center;gap:14px;padding:22px 24px 14px;background:#e6dcc6;border-bottom:3px solid #d0c3a8} .st-drh i{width:46px;height:46px;border-radius:50%;background:#8fae8b;border:3px solid #3a2e28} .st-drh b{font:900 28px Nunito;color:#3a2e28;white-space:nowrap}
    .st-drc{flex:1;display:flex;flex-direction:column;gap:14px;padding:18px 18px}
    .st-drm{align-self:flex-start;max-width:330px;padding:12px 18px;background:#fffaf0;border:3px solid #d9cdb5;border-radius:20px 20px 20px 6px;font:700 26px Nunito;color:#3a2e28;line-height:1.2}
    .st-drm i{display:block;font:italic 800 20px Nunito;color:#b8552a}
    .st-dri{display:flex;align-items:flex-end;gap:10px;padding:12px 14px 22px;border-top:3px solid #d0c3a8;background:#fffaf0}
    .st-drt{flex:1;min-height:60px;padding:10px 16px;border:3px solid #c9b48e;border-radius:20px;font:700 25px Nunito;color:#2f4d7a;line-height:1.2}
    .st-drb{flex:none;width:58px;height:58px;border-radius:50%;background:#5b7398;color:#fffaf0;font:900 30px/58px Nunito;text-align:center}
    .st-drd{position:absolute;left:760px;top:180px;width:440px;box-sizing:border-box;padding:40px 26px 24px;background:#f6e3a6;border:4px solid #3a2e28;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-drd i{position:absolute;top:-24px;left:50%;transform:translateX(-50%);padding:4px 18px;border-radius:12px;background:#3a2e28;font:italic 800 28px Nunito;color:#fffaf0;white-space:nowrap}
    .st-drd b{font:700 40px Caveat,cursive;color:#3a2e28;text-align:center;line-height:1.05}
    .st-tv,.st-hk,.st-pi,.st-se,.st-dt,.st-ov,.st-cr,.st-tn{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-tv h3,.st-hk h3,.st-pi h3,.st-se h3,.st-dt h3,.st-ov h3,.st-cr h3,.st-tn h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-tvw{position:relative;width:1300px;height:560px}
    .st-tvt{position:absolute;left:0;top:20px;width:700px;height:440px;box-sizing:border-box;padding:34px;background:#6e4a34;border:6px solid #3a2e28;border-radius:34px;box-shadow:0 10px 0 rgba(58,46,40,.18)}
    .st-tvt i{position:absolute;bottom:-40px;width:16px;height:40px;background:#3a2e28;transform:rotate(12deg)} .st-tvt i:first-of-type{left:140px;transform:rotate(-12deg)} .st-tvt i:last-of-type{right:140px}
    .st-tvs{position:relative;width:100%;height:100%;background:#f6eddc;border:5px solid #3a2e28;border-radius:22px;overflow:hidden}
    .st-tvc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
    .st-tvc b{font:800 44px Nunito;color:#3a2e28;text-align:center;max-width:560px;line-height:1.1}
    .st-tvc u{position:absolute;left:18px;top:12px;text-decoration:none;font:900 26px Nunito;color:#c8553d;letter-spacing:2px}
    .st-tvc s{position:absolute;right:22px;top:10px;text-decoration:none;font:900 64px Nunito;color:#4f7a4b}
    .st-tvz{position:absolute;inset:0;width:100%;height:100%}
    .st-tvh{position:absolute;left:840px;top:0;width:420px;height:340px;box-sizing:border-box;padding:12px 20px;border:4px dashed #b9a98e;border-radius:28px;display:flex;flex-direction:column;gap:4px;align-items:center}
    .st-tvh em{font:italic 700 30px Nunito;color:#8a7a62;white-space:nowrap} .st-tvh b{font:800 40px Nunito;color:#3a2e28;white-space:nowrap;background:#fffaf0;padding:2px 18px;border-radius:12px;border:3px solid #c9b48e}
    .st-tvr{position:absolute;left:995px;top:104px}
    .st-tvp{position:absolute;left:920px;top:360px} .st-tvf{position:absolute;left:920px;top:440px;display:flex;flex-direction:column;align-items:center}
    .st-tvf b{margin-top:-6px;font:700 46px Caveat,cursive;color:#2f4d7a;white-space:nowrap}
    .st-hkw{position:relative;width:1300px;height:520px}
    .st-hkb{position:absolute;top:10px;display:flex;flex-direction:column;align-items:center;padding:8px 22px;background:#f6d36a;border:4px solid #3a2e28;border-radius:18px 18px 18px 4px;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-hkb b{font:900 44px Nunito;color:#c8553d;letter-spacing:2px;white-space:nowrap} .st-hkb span{font:800 26px Nunito;color:#3a2e28;white-space:nowrap}
    .st-hkm{position:absolute;left:660px;top:118px;padding:2px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:10px;font:800 30px Nunito;color:#b8552a}
    .st-hke{position:absolute;left:780px;top:440px;font:700 54px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-piw{position:relative;width:1300px;height:520px}
    .st-pil{position:absolute;padding:6px 20px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;font:800 34px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 6px 0 rgba(58,46,40,.15)}
    .st-pim{position:absolute;left:50%;top:470px;font:700 56px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-sew{position:relative;width:1300px;height:480px}
    .st-set{position:absolute;padding:4px 18px;background:#fffaf0;border:4px solid #3a2e28;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-dtw{position:relative;width:1300px;height:470px}
    .st-dtb{position:absolute;left:650px;top:390px;padding:4px 18px;background:#c8553d;border:4px solid #3a2e28;border-radius:10px;font:900 32px Nunito;color:#fffaf0;white-space:nowrap}
    .st-dts{position:absolute;padding:6px 18px;background:#4f7a4b;border:4px solid #3a2e28;border-radius:10px;font:800 28px Nunito;color:#fffaf0;white-space:nowrap}
    .st-dts::after{content:"➜";margin-left:10px}
    .st-dtg{position:absolute;left:1240px;top:150px;transform:translateX(-50%);font:700 46px Caveat,cursive;color:#c8553d;white-space:nowrap}
    .st-dtm{position:absolute;left:110px;top:372px;transform:translateX(-50%);font:700 44px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-dte{position:absolute;left:650px;top:452px;font:700 60px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-ovw{position:relative;width:1300px;height:500px}
    .st-ovl{position:absolute;left:0;top:20px;display:flex;flex-direction:column;gap:12px;align-items:flex-start}
    .st-ovc{padding:4px 18px;background:#fffaf0;border:3px solid #c9b48e;border-radius:12px;font:800 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-ovi{position:absolute;left:0;top:0}
    .st-ovp{position:absolute;left:980px;top:440px;font:700 52px Caveat,cursive;color:#5b7398;white-space:nowrap}
    .st-ovd{position:absolute;left:370px;top:110px;padding:6px 26px;border:6px solid #4f7a4b;border-radius:14px;font:900 48px Nunito;color:#4f7a4b;white-space:nowrap;background:rgba(255,250,240,.85)}
    .st-crw{position:relative;width:1300px;height:560px}
    .st-crf{position:absolute;top:128px}
    .st-crt{position:absolute;top:34px;padding:4px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-crm{position:absolute;left:900px;top:44px;transform:translateX(-50%);padding:4px 18px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 32px Nunito;color:#b8552a;white-space:nowrap}
    .st-crn{position:absolute;left:600px;top:60px;width:10px;height:10px}
    .st-crn span{position:absolute;left:0;top:0;font:900 54px Nunito;color:#5b7398}
    .st-crn b{position:absolute;left:390px;top:30px;font:700 44px Caveat,cursive;color:#5b7398;white-space:nowrap}
    .st-tn .st-tall{margin-top:-6px}
    .st-bk,.st-av,.st-kt,.st-mz,.st-ja,.st-bz{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-bk h3,.st-av h3,.st-kt h3,.st-mz h3,.st-ja h3,.st-bz h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-bkp{width:600px;box-sizing:border-box;padding:20px 26px 26px;background:#fffaf0;border:6px solid #3a2e28;border-radius:46px;box-shadow:0 10px 0 rgba(58,46,40,.18)}
    .st-bkh{display:flex;flex-direction:column;align-items:center;padding:4px 0 14px;border-bottom:3px dashed #d0c3a8;margin-bottom:12px}
    .st-bkh em{font:italic 800 28px Nunito;color:#8a7a62} .st-bkh small{font:800 22px Nunito;color:#8a7a62;text-transform:uppercase;letter-spacing:3px}
    .st-bkh b{font:900 78px Nunito;color:#3a2e28;white-space:nowrap}
    .st-bkl{display:flex;flex-direction:column;gap:8px;min-height:60px}
    .st-bkr{display:flex;align-items:center;gap:12px;padding:4px 14px 4px 6px;border-radius:16px;background:#f6eddc}
    .st-bkr span{flex:none;width:66px;height:66px;display:flex;align-items:center;justify-content:center;font:900 40px Nunito;color:#b8552a}
    .st-bkr span svg{max-width:66px;max-height:62px}
    .st-bkr b{flex:1;font:800 29px Nunito;color:#3a2e28;line-height:1.1}
    .st-bkr i{font-style:normal;font:900 31px Nunito;white-space:nowrap} .st-bkr i.p{color:#4f7a4b} .st-bkr i.m{color:#c8553d}
    .st-avw{position:relative;width:1300px;height:500px}
    .st-avk{position:absolute;top:0;width:420px;display:flex;flex-direction:column;align-items:center;gap:4px;z-index:2} .st-avk.l{left:110px} .st-avk.r{left:770px}
    .st-avk b{padding:4px 18px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-avt{position:absolute;left:430px;top:230px;z-index:1}
    .st-avb{position:absolute;top:300px;max-width:560px;padding:12px 26px;background:#fffaf0;border:4px solid #3a2e28;border-radius:24px;font:800 36px Nunito;color:#3a2e28;text-align:center;line-height:1.15;box-shadow:0 6px 0 rgba(58,46,40,.15);z-index:3}
    .st-avb.l{left:320px;border-color:#6b6f78;border-radius:6px 24px 24px 24px} .st-avb.r{left:980px;background:#fff3d6;border-radius:24px 6px 24px 24px}
    .st-avs{position:absolute;left:650px;top:330px;padding:6px 26px;border:6px solid #c8553d;border-radius:14px;font:900 46px Nunito;color:#c8553d;white-space:nowrap;background:rgba(255,250,240,.9);z-index:4}
    .st-avj{position:absolute;left:650px;top:400px;font:700 60px Caveat,cursive;color:#4f7a4b;white-space:nowrap;z-index:4}
    .st-ktw{position:relative;width:1300px;height:520px}
    .st-ktp{position:absolute;left:40px;top:10px;width:500px;height:470px;background:#fffaf0;border:5px solid #3a2e28;border-radius:26px;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-kti{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:20px}
    .st-kti b{font:800 40px Nunito;color:#3a2e28;text-align:center;line-height:1.1} .st-kti i{font:900 44px Nunito;font-style:normal;color:#b8552a}
    .st-kti span{margin-top:6px;padding:8px 26px;background:#4f7a4b;border:4px solid #3a2e28;border-radius:40px;font:800 28px Nunito;color:#fffaf0;white-space:nowrap}
    .st-ktb{position:absolute;left:740px;top:120px}
    .st-ktm{position:absolute;top:96px;display:flex;align-items:center;justify-content:center} .st-ktm svg{max-height:96px}
    .st-ktm b{padding:4px 12px;background:#fffaf0;border:3px solid #3a2e28;border-radius:10px;font:800 24px Nunito;white-space:nowrap}
    .st-ktn{position:absolute;left:1100px;top:110px;width:70px;height:70px;border-radius:50%;background:#c8553d;border:4px solid #3a2e28}
    .st-ktn b{position:absolute;inset:0;font:900 38px/62px Nunito;color:#fffaf0;text-align:center}
    .st-ktt{position:absolute;left:940px;top:392px;transform:translateX(-50%);font:800 36px Nunito;color:#3a2e28;white-space:nowrap} .st-ktt b{color:#b8552a}
    .st-ktc{position:absolute;left:840px;top:446px;padding:6px 30px;background:#f3c96b;border:4px solid #3a2e28;border-radius:40px;font:900 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-kto{position:absolute;left:940px;top:220px;padding:6px 26px;border:6px solid #4f7a4b;border-radius:14px;font:900 48px Nunito;color:#4f7a4b;white-space:nowrap;background:rgba(255,250,240,.9)}
    .st-ktd{position:absolute;left:600px;top:440px;display:flex;align-items:center;gap:10px;padding:4px 18px 4px 6px;background:#fffaf0;border:4px solid #3a2e28;border-radius:16px}
    .st-ktd svg{max-height:70px} .st-ktd b{font:800 28px Nunito;color:#5b7398;white-space:nowrap}
    .st-mzw{position:relative;width:1300px;height:540px}
    .st-mzt{position:absolute;left:650px;top:380px;transform:translateX(-50%);padding:2px 18px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 34px Nunito;color:#5b7398;white-space:nowrap}
    .st-mzi{position:absolute;top:60px;height:290px;width:290px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px}
    .st-mzi b{padding:4px 14px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 30px Nunito;color:#3a2e28;text-align:center;line-height:1.1;max-width:280px}
    .st-mzi svg{max-height:190px}
    .st-mzc{position:absolute;left:650px;top:478px;font:700 54px Caveat,cursive;color:#4f7a4b;white-space:nowrap}
    .st-jaw{position:relative;width:1300px;height:560px}
    .st-jaj{position:absolute;top:110px;width:340px;margin-left:-170px;display:flex;flex-direction:column;align-items:center;gap:2px} .st-jaj svg{overflow:visible}
    .st-jaj b{padding:2px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-jad{position:absolute;top:10px;font:700 54px Caveat,cursive;color:#b8552a;white-space:nowrap}
    .st-bzw{position:relative;width:1300px;height:560px}
    .st-bzf{position:absolute;left:0;top:0}
    .st-bzp{position:absolute;top:114px;width:320px;display:flex;flex-direction:column;align-items:center} .st-bzp.l{left:90px} .st-bzp.r{left:890px}
    .st-bzp em{margin-top:6px;font:900 34px Nunito;font-style:normal;text-transform:uppercase;letter-spacing:3px} .st-bzp.l em{color:#4f7a4b} .st-bzp.r em{color:#c8553d}
    .st-bzs{position:absolute;bottom:72px;left:0;right:0;display:flex;flex-direction:column-reverse;align-items:center;gap:6px}
    .st-bzs b{padding:4px 14px;background:#fffaf0;border:3px solid #3a2e28;border-radius:10px;font:800 26px Nunito;color:#3a2e28;white-space:nowrap}
    .st-bzt{position:absolute;left:650px;top:250px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 30px;background:#fffaf0;border:5px solid #4f7a4b;border-radius:20px;box-shadow:0 8px 0 rgba(58,46,40,.15)}
    .st-bzt b{font:800 38px Nunito;color:#3a2e28;white-space:nowrap} .st-bzt s{position:absolute;right:-24px;top:-30px;text-decoration:none;font:900 64px Nunito;color:#4f7a4b}
    .st-vu,.st-pp,.st-sl,.st-ci,.st-do{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-vu h3,.st-pp h3,.st-sl h3,.st-ci h3,.st-do h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-vuw{display:flex;align-items:center;gap:70px}
    .st-vup{width:560px;min-height:440px;box-sizing:border-box;padding:16px 22px 26px;background:#fffaf0;border:6px solid #3a2e28;border-radius:46px;box-shadow:0 10px 0 rgba(58,46,40,.18)}
    .st-vuh{display:flex;align-items:center;gap:14px;padding:4px 6px 14px;border-bottom:3px dashed #d0c3a8;margin-bottom:14px}
    .st-vuh span{width:58px;height:58px;border-radius:50%;background:#d9774b;border:4px solid #3a2e28;font:900 32px/52px Nunito;color:#fffaf0;text-align:center}
    .st-vuh b{font:800 34px Nunito;color:#3a2e28}
    .st-vul{position:relative;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
    .st-vum{position:relative;display:flex;flex-direction:column;align-items:center;max-width:420px;padding:10px 22px 10px;background:#fbe0cf;border:4px solid #3a2e28;border-radius:26px 26px 6px 26px}
    .st-vum svg{max-height:130px} .st-vum b{font:800 32px Nunito;color:#3a2e28;text-align:center;line-height:1.15}
    .st-vum i{position:absolute;right:12px;bottom:-34px;font:900 26px Nunito;font-style:normal;color:#9a8c78}
    .st-vum u{position:absolute;left:-22px;bottom:-18px;width:52px;height:52px;border-radius:50%;background:#fffaf0;border:3px solid #3a2e28;text-decoration:none;font:900 34px/48px Nunito;color:#c8553d;text-align:center}
    .st-vul em{margin-top:-4px;font:900 26px Nunito;font-style:normal;color:#3d7cc9}
    .st-vut{align-self:flex-start;display:flex;gap:10px;padding:18px 24px;background:#efe6d6;border:4px solid #3a2e28;border-radius:26px 26px 26px 6px}
    .st-vut s{width:16px;height:16px;border-radius:50%;background:#8a7a62}
    .st-vur{align-self:flex-start;max-width:420px;padding:12px 24px;background:#fff;border:4px solid #3a2e28;border-radius:26px 26px 26px 6px;font:800 32px Nunito;color:#3a2e28;line-height:1.15}
    .st-vuc{display:flex;flex-direction:column;align-items:center;gap:8px} .st-vuc b{padding:4px 18px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 36px Nunito;color:#3a2e28;white-space:nowrap}
    .st-ppw{position:relative;width:1300px;height:470px}
    .st-pps{position:absolute;top:150px;height:250px;box-sizing:border-box;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;box-shadow:0 6px 0 rgba(58,46,40,.15);overflow:hidden}
    .st-pps b{display:block;padding:8px 0;background:#c8553d;border-bottom:4px solid #3a2e28;font:900 30px Nunito;color:#fffaf0;text-align:center}
    .st-pps div{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:16px 18px} .st-pps i{height:14px;border-radius:4px;background:#e7dcc6}
    .st-pps em{position:absolute;left:0;right:0;top:96px;font:700 110px Caveat,cursive;font-style:normal;color:#9a8c78;text-align:center}
    .st-ppn{position:absolute;top:110px;width:190px;padding:30px 14px 22px;box-sizing:border-box;background:#f3d36b;border:3px solid #3a2e28;box-shadow:0 8px 0 rgba(58,46,40,.18);font:700 46px/1 Caveat,cursive;color:#3a2e28;text-align:center;z-index:2}
    .st-ppn span{position:absolute;left:50%;top:-12px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#c8553d;border:3px solid #3a2e28}
    .st-ppa{position:absolute;top:0;padding:10px 26px;background:#fffaf0;border:4px solid #3a2e28;border-radius:24px 24px 24px 6px;font:800 36px Nunito;color:#3a2e28;white-space:nowrap;z-index:3}
    .st-ppe{position:absolute;left:650px;top:410px;padding:6px 26px;border:6px solid #c8553d;border-radius:14px;font:900 46px Nunito;color:#c8553d;white-space:nowrap;background:rgba(255,250,240,.92);z-index:4}
    .st-slw{position:relative;display:flex;align-items:flex-start;gap:60px}
    .st-slp{position:relative;display:flex;flex-direction:column;align-items:center} .st-slp svg{overflow:visible}
    .st-slp em{font:700 54px Caveat,cursive;font-style:normal;white-space:nowrap} .st-slp.l em{color:#c8553d} .st-slp.r em{color:#4f7a4b}
    .st-sln{position:absolute;left:210px;top:190px;width:10px;height:60px} .st-sln b{position:absolute;left:0;top:0;transform:translateX(-50%);font:900 58px Nunito;color:#c8553d;white-space:nowrap}
    .st-slt{position:absolute;padding:4px 14px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 28px Nunito;color:#3a2e28;white-space:nowrap}
    .st-ciw{position:relative;width:1300px;height:600px} .st-cis{position:absolute;left:0;top:0}
    .st-cil{position:absolute;left:0;right:0;text-align:center;font:700 46px Caveat,cursive;white-space:nowrap} .st-cil.o{top:-6px;color:#8a7a62} .st-cil.i{top:186px;color:#4f7a4b}
    .st-cit{position:absolute;padding:6px 18px;border:4px solid #3a2e28;border-radius:14px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:0 5px 0 rgba(58,46,40,.15)}
    .st-cit.i{background:#fffaf0} .st-cit.o{background:#efe6d6;border-style:dashed}
    .st-cid{position:absolute;left:650px;top:556px;padding:4px 24px;border:6px solid #4f7a4b;border-radius:14px;font:900 42px Nunito;color:#4f7a4b;white-space:nowrap;background:rgba(255,250,240,.92)}
    .st-dow{position:relative;width:1300px;height:500px}
    .st-dot{position:absolute;left:650px;top:0;font:700 62px Caveat,cursive;color:#b8552a;white-space:nowrap} .st-dot.r{color:#3a2e28}
    .st-dog{position:absolute;top:90px;display:flex;flex-direction:column;align-items:center;gap:6px} .st-dog svg{overflow:visible}
    .st-dog b{padding:4px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 28px Nunito;color:#3a2e28;white-space:nowrap}
    .st-cq,.st-ps,.st-db,.st-wb{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-cq h3,.st-ps h3,.st-db h3,.st-wb h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-cqw{position:relative;display:flex;flex-direction:column;align-items:center;gap:18px}
    .st-cqc{position:relative;width:900px;height:320px;box-sizing:border-box;padding:22px 40px;background:#eaf2e2;border:6px solid #3a2e28;border-radius:18px;box-shadow:0 10px 0 rgba(58,46,40,.18);background-image:repeating-linear-gradient(135deg,rgba(79,122,75,.07) 0 6px,transparent 6px 14px)}
    .st-cqh{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid #8fae8b;padding-bottom:8px} .st-cqh b{font:800 34px Nunito;color:#4f7a4b} .st-cqh i{font:700 40px Caveat,cursive;color:#3a2e28}
    .st-cql{margin-top:22px;font:700 28px Nunito;color:#6b5d4f} .st-cql u{margin-left:18px;font:700 48px Caveat,cursive;color:#2f4d7a;text-decoration-color:#8fae8b}
    .st-cqa{position:absolute;right:40px;top:150px;padding:6px 22px;background:#fffaf0;border:4px solid #3a2e28;border-radius:12px;font:900 54px Nunito;color:#3a2e28;white-space:nowrap}
    .st-cqs{position:absolute;left:44px;bottom:22px;font:700 52px Caveat,cursive;color:#2f4d7a}
    .st-cqx{position:absolute;left:0;top:0;overflow:visible}
    .st-cqk{display:flex;flex-direction:column;align-items:flex-start;gap:6px} .st-cqk p{margin:0;font:800 32px Nunito;color:#3a2e28;white-space:nowrap} .st-cqk s{margin-right:10px;text-decoration:none;color:#c8553d}
    .st-cqv{position:absolute;left:450px;top:110px;padding:6px 30px;border:7px solid #c8553d;border-radius:14px;font:900 60px Nunito;color:#c8553d;white-space:nowrap;background:rgba(255,250,240,.9)}
    .st-psp{width:820px;box-sizing:border-box;padding:20px 34px 28px;background:#fffaf0;border:6px solid #3a2e28;border-radius:10px;box-shadow:0 10px 0 rgba(58,46,40,.18)}
    .st-psh{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:10px;margin-bottom:8px;border-bottom:4px double #3a2e28} .st-psh b{font:900 40px Nunito;color:#3a2e28;text-transform:uppercase;letter-spacing:2px} .st-psh i{font:700 30px Nunito;color:#8a7a62}
    .st-psr{display:flex;justify-content:space-between;align-items:baseline;padding:10px 4px;border-bottom:2px solid #e7dcc6} .st-psr span{font:700 32px Nunito;color:#3a2e28} .st-psr b{font:900 34px Nunito;color:#3a2e28;white-space:nowrap}
    .st-psr.m{margin-top:10px;padding:10px 14px;border:4px dashed #c8553d;border-radius:12px;background:#fdf1e6} .st-psr.m span{font:700 46px Caveat,cursive;color:#c8553d} .st-psr.m b{font:900 52px Nunito;color:#c8553d}
    .st-mt,.st-cn{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px} .st-mt h3,.st-cn h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-mtw{position:relative;width:1300px;height:520px} .st-mtw svg{position:absolute;left:0;top:0;overflow:visible}
    .st-mtl{position:absolute;padding:4px 14px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 28px Nunito;color:#3a2e28;white-space:nowrap} .st-mtl.g{border-color:#4f7a4b}
    .st-mtc{position:absolute;padding:4px 18px;background:#f6e3a6;border:4px solid #3a2e28;border-radius:30px;font:900 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-cnw{position:relative;display:flex;align-items:center;gap:50px} .st-cns{overflow:visible}
    .st-cnc{width:580px;min-height:200px;box-sizing:border-box;padding:24px 34px;background:#fffaf0;border:5px solid #3a2e28;border-radius:16px;box-shadow:0 10px 0 rgba(58,46,40,.16);transform:rotate(1.5deg)}
    .st-cnc b{display:block;padding-bottom:10px;margin-bottom:10px;border-bottom:3px dashed #e0662b;font:900 34px Nunito;color:#e0662b;text-transform:uppercase;letter-spacing:2px}
    .st-cnc p{margin:6px 0;font:700 46px/1.1 Caveat,cursive;color:#2f4d7a}
    .st-cng{position:absolute;left:250px;top:-20px;padding:10px 30px;background:#4f7a4b;border:5px solid #3a2e28;border-radius:14px;font:900 38px Nunito;color:#fffaf0;white-space:nowrap;box-shadow:0 8px 0 rgba(58,46,40,.18)} .st-cng span{display:inline-block}
    .st-dbw{position:relative;width:1300px;display:flex;flex-direction:column;gap:34px;padding-top:44px}
    .st-dbh{position:absolute;left:270px;top:0;width:1000px;height:30px} .st-dbh i{position:absolute;top:0;transform:translateX(-50%);font:800 24px Nunito;font-style:normal;color:#8a7a62;white-space:nowrap}
    .st-dbr{display:flex;align-items:center;gap:20px} .st-dbr em{width:250px;font:800 32px Nunito;font-style:normal;color:#3a2e28;text-align:right;white-space:nowrap}
    .st-dbt{position:relative;width:1000px;height:96px;background:#efe6d6;border:4px solid #3a2e28;border-radius:14px;overflow:hidden}
    .st-dbs{position:absolute;top:0;bottom:0;box-sizing:border-box;border-right:3px solid #3a2e28;display:flex;align-items:center;justify-content:center} .st-dbs b{font:800 26px Nunito;color:#3a2e28;white-space:nowrap}
    .st-dbs.n b{font-size:20px}
    .st-wbw{position:relative;width:1300px;height:580px} .st-wbs{position:absolute;left:0;top:0;overflow:visible}
    .st-wbc,.st-wbn{position:absolute;display:flex;flex-direction:column;align-items:center;gap:2px} .st-wbc svg,.st-wbn svg{overflow:visible}
    .st-wbc b{padding:4px 22px;background:#f3c96b;border:4px solid #3a2e28;border-radius:16px;font:900 36px Nunito;color:#3a2e28;white-space:nowrap}
    .st-wbn b{padding:4px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 28px Nunito;color:#3a2e28;white-space:nowrap}
    .st-yt,.st-bn,.st-sx,.st-to,.st-ib,.st-lz,.st-zn,.st-rv{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-yt h3,.st-bn h3,.st-sx h3,.st-to h3,.st-ib h3,.st-lz h3,.st-zn h3,.st-rv h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-gkv{position:absolute;right:-30px;bottom:-24px;padding:6px 24px;border:6px solid #5f8a4a;border-radius:14px;font:900 40px Nunito;color:#5f8a4a;white-space:nowrap;background:rgba(255,250,240,.9);z-index:3}
    .st-ytl{display:flex;flex-direction:column;gap:20px;align-items:flex-start}
    .st-yts{display:flex;align-items:center;gap:14px;padding:18px 34px;background:#fffaf0;border:4px solid #3a2e28;border-radius:20px;font:900 56px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:6px 8px 0 rgba(58,46,40,.15)}
    .st-yts.m{font-size:40px;padding:10px 26px;margin-left:70px;border-width:3px}
    .st-ytg{position:relative;display:inline-block;height:1.2em;text-align:center;white-space:nowrap}
    .st-ytg b{display:inline-block;padding:0 10px;background:#f3c96b;border-radius:10px;color:#b8552a}
    .st-ytg i{position:absolute;left:50%;bottom:-.75em;margin-left:-.25em;font:700 1em Caveat;color:#b8552a;font-style:normal}
    .st-yts em{display:inline-flex;margin-left:16px} .st-yts em svg{overflow:visible}
    .st-bnw{display:flex;align-items:center;gap:40px} .st-bnw svg{overflow:visible}
    .st-bnl{display:flex;flex-direction:column;gap:16px;max-width:640px}
    .st-bnl p{margin:0;white-space:nowrap;display:flex;align-items:center;gap:14px;padding:10px 22px;background:#fffaf0;border:3px solid #3a2e28;border-radius:14px;font:800 34px/1.2 Nunito;color:#3a2e28}
    .st-bnl s{text-decoration:none;flex:none;padding:2px 12px;background:#e8772e;color:#fffaf0;border-radius:10px;font:900 28px Nunito}
    .st-sxw{position:relative;width:1240px;height:580px} .st-sxw>svg{position:absolute;left:0;top:0;overflow:visible}
    .st-sxt{position:absolute;font:800 26px/1.15 Nunito;color:#3a2e28;text-align:center}
    .st-sxg{position:absolute;padding:4px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:900 30px Nunito;color:#b8552a;white-space:nowrap}
    .st-sxk,.st-znk{position:absolute;left:0;top:0} .st-sxk svg,.st-znk svg{overflow:visible}
    .st-tow{position:relative;width:1240px;height:560px} .st-tos{position:absolute;left:0;top:0;overflow:visible}
    .st-too{position:absolute;left:30px;top:150px;width:360px;height:220px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;background:#fffaf0;border:4px solid #3a2e28;border-radius:18px;text-align:center;box-sizing:border-box}
    .st-too i{font:800 28px Nunito;color:#8a7a6c;font-style:normal} .st-too b{font:900 32px/1.15 Nunito;color:#3a2e28;padding:0 16px}
    .st-too svg{position:absolute;left:0;top:0;overflow:visible}
    .st-tom{position:absolute;font:700 50px Caveat;color:#b8552a;white-space:nowrap}
    .st-tov{right:20px;bottom:30px}
    .st-ibv{position:relative;width:1240px;height:560px;overflow:hidden;border:5px solid #3a2e28;border-radius:24px}
    .st-ibi{position:absolute;left:0;top:0;width:1240px;height:1100px} .st-ibi svg{position:absolute;left:0;top:0}
    .st-ibt{position:absolute;padding:6px 20px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;font:900 34px Nunito;color:#3a2e28;white-space:nowrap}
    .st-ibp{position:absolute;padding:8px 22px;background:#fffaf0;border:3px solid #2f4a6a;border-radius:14px;font:800 32px Nunito;color:#2f4a6a;white-space:nowrap}
    .st-ibu{position:absolute;left:24px;top:20px;padding:6px 18px;background:#2f4a6a;color:#fffaf0;border-radius:12px;font:900 30px Nunito;white-space:nowrap}
    .st-lzw{display:flex;gap:36px;align-items:stretch}
    .st-lzc{position:relative;width:400px;height:380px}
    .st-lzf,.st-lzb{position:absolute;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px 24px;border:5px solid #3a2e28;border-radius:22px;text-align:center;box-sizing:border-box}
    .st-lzf{background:#f6e0da} .st-lzb{background:#e5efd9} .st-lzf svg,.st-lzb svg{overflow:visible}
    .st-lzf s{text-decoration:none;width:64px;height:64px;border-radius:50%;background:#c8553d;color:#fffaf0;font:900 42px/64px Nunito}
    .st-lzf i,.st-lzb i{font:900 26px Nunito;letter-spacing:2px;text-transform:uppercase;font-style:normal;color:#8a3a2e} .st-lzb i{color:#4f7a44}
    .st-lzf b,.st-lzb b{font:800 34px/1.2 Nunito;color:#3a2e28}
    .st-znw{position:relative;width:1300px;height:600px} .st-znw>svg{position:absolute;left:0;top:0;overflow:visible}
    .st-znh{position:absolute;font:900 34px Nunito;color:#4f7a44;white-space:nowrap}
    .st-znp{position:absolute;padding:6px 18px;background:#fffaf0;border:3px solid #3a2e28;border-radius:14px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-rvl{display:flex;flex-direction:column;gap:30px;align-items:center}
    .st-rvr{position:relative}
    .st-rvb{display:grid;padding:16px 44px;background:#efd8d0;border:4px solid #8a3a2e;border-radius:34px;min-width:620px;text-align:center;box-sizing:border-box}
    .st-rvb>b{grid-area:1/1;align-self:center;justify-self:center}
    .st-rvh{font:900 44px Nunito;color:#8a3a2e;white-space:nowrap}
    .st-rvk{font:700 58px Caveat;color:#3f6a36;white-space:nowrap}
    .st-rve{position:absolute;top:50%;left:0;width:100%;margin-top:-35px;margin-left:-60px}
    .st-bj{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-bj h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-bjw{position:relative;width:1500px;height:520px}
    .st-bjj{position:absolute;left:30px;top:60px;width:300px;height:390px}
    .st-bjn{position:absolute;left:50%;top:200px;transform:translateX(-50%) rotate(-3deg);padding:6px 18px;background:#fffaf0;border:3px solid #3a2e28;border-radius:8px;font:700 30px "Playfair Display";color:#b8552a;white-space:nowrap}
    .st-bjs{position:absolute;left:156px;top:70px;width:52px;height:30px;background:#f3c96b;border:3px solid #3a2e28;border-radius:3px}
    .st-bjc{position:absolute;left:430px;top:90px;width:1040px;box-sizing:border-box;padding:34px 48px 30px;background:#fffaf0;border:4px solid #3a2e28;border-radius:10px;box-shadow:8px 10px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
    .st-bjc::before,.st-bjc::after{content:'';position:absolute;top:-4px;bottom:-4px;width:2px;border-left:3px dashed rgba(58,46,40,.25)}
    .st-bjc::before{left:33%} .st-bjc::after{left:66%}
    .st-bjt{position:relative;display:inline-block}
    .st-bjt b{font:900 52px Nunito;color:#3a2e28;line-height:1.2}
    .st-bjt i{position:absolute;left:-14px;right:-14px;top:52%;height:8px;margin-top:-4px;background:#c8553d;border-radius:4px}
    .st-bjc em{font:700 64px Caveat;font-style:normal;color:#3f6a36;line-height:1.15}
    .st-bjc span{position:absolute;right:-26px;bottom:-26px;width:64px;height:64px;border-radius:50%;background:#5f8a4a;color:#fffaf0;font:900 40px Nunito;display:flex;align-items:center;justify-content:center;border:4px solid #3a2e28}
    .st-zsp,.st-zsk,.st-zld{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-zsp h3,.st-zsk h3,.st-zld h3{margin:0;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-zspw{position:relative;width:1300px;height:570px}
    .st-zspv{position:absolute;left:0;top:0}
    .st-zspc{position:absolute;padding:14px 24px;background:#fffaf0;border:4px solid #3a2e28;border-radius:16px;box-shadow:6px 8px 0 rgba(58,46,40,.15);font:800 34px/1.2 Nunito;color:#3a2e28;text-align:center;white-space:nowrap}
    .st-zskw{position:relative;width:1420px;height:600px}
    .st-zskc{position:absolute;left:710px;top:280px;width:420px;display:flex;flex-direction:column;align-items:center}
    .st-zskc b{margin-top:-6px;padding:6px 22px;background:#3a2e28;color:#fffaf0;border-radius:12px;font:800 38px Nunito;white-space:nowrap}
    .st-zski{position:absolute;padding:14px 26px;background:#fde3cf;border:4px solid #c8443a;border-radius:30px 8px 30px 8px;font:800 36px Nunito;color:#8a2f2a;white-space:nowrap;box-shadow:5px 6px 0 rgba(58,46,40,.15)}
    .st-zska{position:absolute;left:710px;top:18px;padding:14px 30px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:6px;font:800 40px Nunito;color:#3a2e28;white-space:nowrap;box-shadow:6px 8px 0 rgba(58,46,40,.15)}
    .st-zskr{position:absolute;left:710px;top:300px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 46px 30px;background:#fffaf0;border:5px solid #5f8a4a;border-radius:18px;box-shadow:8px 10px 0 rgba(58,46,40,.15)}
    .st-zskr b{font:900 56px Nunito;color:#3a2e28;white-space:nowrap}
    .st-zskr span{position:absolute;right:-60px;bottom:-34px;padding:8px 22px;border:5px solid #5f8a4a;border-radius:12px;background:#e6f0dc;font:900 34px Nunito;color:#3f6a36;white-space:nowrap}
    .st-zldw{position:relative;width:1300px;height:640px}
    .st-zldb{position:absolute;left:250px;bottom:0;width:260px;height:260px}
    .st-zldx{position:absolute;left:380px;margin-left:-170px;width:340px;box-sizing:border-box;padding:10px 14px;border:4px solid #3a2e28;border-radius:8px;font:800 30px Nunito;color:#3a2e28;text-align:center;white-space:nowrap;box-shadow:4px 5px 0 rgba(58,46,40,.18)}
    .st-zldm{position:absolute;left:30px;top:20px;display:flex;align-items:center;gap:16px;font:800 32px Nunito;color:#3a2e28}
    .st-zldm div{width:240px;height:30px;border:4px solid #3a2e28;border-radius:16px;background:#fffaf0;overflow:hidden} .st-zldm i{display:block;width:100%;height:100%}
    .st-zlds{position:absolute;left:940px;width:330px;height:140px;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:10px 20px;background:#fffaf0;border:4px dashed #5f8a4a;border-radius:18px}
    .st-zlds b{font:800 36px Nunito;color:#3f6a36;white-space:nowrap}
    .st-zlde{position:absolute;left:600px;top:20px;padding:10px 26px;border:5px solid #5f8a4a;border-radius:12px;background:#e6f0dc;font:900 38px Nunito;color:#3f6a36;white-space:nowrap}
    /* vie privée kit (ep50) */
    .st-vpr,.st-vph,.st-vpf,.st-vps{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-vpr h3,.st-vph h3,.st-vpf h3,.st-vps h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-vprw{position:relative;width:1400px;height:620px}
    .st-vprs{position:absolute;left:0;top:0;overflow:visible}
    .st-vprp{position:absolute;left:700px;top:330px;transform:translate(-50%,-50%);width:270px;box-sizing:border-box;padding:10px 16px 12px;background:#fffaf0;border:4px solid #3a2e28;border-radius:18px;box-shadow:6px 8px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;align-items:center;gap:6px}
    .st-vprp b{font:800 27px/1.12 Nunito;color:#3a2e28;text-align:center}
    .st-vprt{position:absolute;display:flex;align-items:center;gap:8px;padding:6px 18px;background:#fffaf0;border:4px solid #c8553d;border-radius:30px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-vprt.in{border-color:#5b7398;border-style:dashed}
    .st-vprl{position:absolute;font:700 50px Caveat;white-space:nowrap}
    .st-vprl.a{left:0;top:-6px;color:#5b7398} .st-vprl.b{right:0;top:-6px;padding:2px 20px;border:5px solid #c8553d;border-radius:12px;font:900 40px Nunito;color:#c8553d;background:rgba(255,250,240,.9)}
    .st-vprc{position:absolute;right:10px;bottom:0;display:flex;align-items:baseline;gap:12px;padding:8px 22px;background:#f6e3a6;border:4px solid #3a2e28;border-radius:14px}
    .st-vprc small{font:800 28px Nunito;color:#6f5f52} .st-vprc b{font:900 52px Nunito;color:#2f4d7a}
    .st-vphw{position:relative;width:1560px;height:560px}
    .st-vphs{position:absolute;left:0;top:0;overflow:visible}
    .st-vphn{position:absolute;display:flex;flex-direction:column;align-items:center;gap:10px}
    .st-vphb{width:150px;height:150px;border-radius:50%;background:#fffaf0;border:5px solid #3a2e28;box-shadow:5px 7px 0 rgba(58,46,40,.15);display:flex;align-items:center;justify-content:center}
    .st-vphb b{font:900 56px Nunito;color:#5b7398}
    .st-vphn span{padding:4px 16px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-vphp{position:absolute;left:0;top:0}
    .st-vphe{position:absolute;left:50%;top:470px;transform:translateX(-50%);padding:8px 28px;border:6px solid #c8553d;border-radius:14px;font:900 42px Nunito;color:#c8553d;background:rgba(255,250,240,.92);white-space:nowrap}
    .st-vpfw{position:relative;width:1460px;height:560px}
    .st-vpfc{position:absolute;left:0;top:0;width:820px;box-sizing:border-box;padding:0 0 26px;background:#fffaf0;border:4px solid #3a2e28;border-radius:20px;box-shadow:10px 12px 0 rgba(58,46,40,.15);overflow:hidden}
    .st-vpfh{display:flex;align-items:center;gap:24px;padding:20px 30px;background:#dbe8f3;border-bottom:4px solid #3a2e28;margin-bottom:16px}
    .st-vpfh b{display:block;font:900 46px Nunito;color:#2f4d7a} .st-vpfh small{display:block;font:700 28px Nunito;color:#6f5f52}
    .st-vpfa{width:120px;height:120px;flex:none;border-radius:50%;background:#fffaf0;border:4px solid #3a2e28;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .st-vpfa>b{font:900 64px Nunito;color:#2f4d7a}
    .st-vpfl{display:flex;gap:16px;padding:8px 34px;font:800 38px/1.2 Nunito;color:#3a2e28}
    .st-vpfl i{font-style:normal;color:#5b7398}
    .st-vpfl .o{position:relative;display:inline-block}
    .st-vpfl em{position:absolute;left:-6px;right:-6px;top:50%;height:6px;margin-top:-3px;background:#c8443a;border-radius:3px}
    .st-vpfl .n{display:block;font:700 50px/1.1 Caveat;color:#3f6a36;white-space:nowrap;margin-top:4px}
    .st-vpfu{margin:14px 34px 0;align-self:flex-start;display:inline-block;padding:4px 16px;border-radius:20px;background:#e6f0dc;font:800 26px Nunito;color:#3f6a36}
    .st-vpfm{position:absolute;left:900px;max-width:540px;padding:20px 30px;background:#f6e3a6;border:4px solid #3a2e28;border-radius:34px 34px 34px 8px;box-shadow:6px 8px 0 rgba(58,46,40,.15)}
    .st-vpfm small{display:block;font:800 24px Nunito;color:#8a6a44;letter-spacing:.05em;text-transform:uppercase;margin-bottom:4px}
    .st-vpfm b{font:800 38px/1.2 Nunito;color:#3a2e28}
    .st-vpsw{position:relative;width:1460px;height:560px;display:flex;gap:70px;align-items:flex-start}
    .st-vpsc{position:relative;width:560px;flex:none;box-sizing:border-box;padding:0 0 28px;background:#fffaf0;border:4px solid #3a2e28;border-radius:26px;box-shadow:10px 12px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;align-items:center;gap:18px}
    .st-vpsh{align-self:stretch;padding:14px 26px;background:#5b7398;border-radius:22px 22px 0 0;font:800 32px Nunito;color:#fffaf0}
    .st-vpsi{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 20px;margin:0 30px;border:3px dashed #c9b48e;border-radius:14px}
    .st-vpsi b{font:800 34px/1.2 Nunito;color:#3a2e28;text-align:center}
    .st-vpsb{padding:14px 40px;border-radius:40px;background:#2f6fb0;font:900 38px Nunito;color:#fffaf0;white-space:nowrap}
    .st-vpsb.g{position:absolute;bottom:28px;left:50%;margin-left:-215px;width:430px;box-sizing:border-box;text-align:center;background:#5f8a4a;padding:14px 20px}
    .st-vpsq{flex:1;display:flex;flex-direction:column;gap:18px;padding-top:10px}
    .st-vpsqq{font:700 54px/1.15 Caveat;color:#2f4d7a;margin-bottom:10px}
    .st-vpsr{position:relative;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:14px 26px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;font:800 38px Nunito;color:#3a2e28;white-space:nowrap}
    .st-vpsr u{flex:none;width:58px;height:58px;border-radius:50%;color:#fffaf0;font:900 34px/58px Nunito;text-align:center;text-decoration:none}
    .st-vpsr u.ok{background:#5f8a4a} .st-vpsr u.x{background:#c8443a} .st-vpsr u.q{background:#e0a23a}
    /* bal kit (ep54) */
    .st-h7o,.st-h7w,.st-h7m,.st-h7c,.st-h7b,.st-h7d,.st-h7f{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-h7o h3,.st-h7w h3,.st-h7m h3,.st-h7c h3,.st-h7b h3,.st-h7d h3,.st-h7f h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-h7ow{position:relative;width:1300px;height:580px}
    .st-h7om{position:absolute;left:60px;top:0}
    .st-h7ol{position:absolute;left:500px;top:40px;display:flex;flex-direction:column;gap:22px}
    .st-h7ot{display:flex;align-items:center;gap:18px;padding:8px 30px 8px 12px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;box-shadow:6px 8px 0 rgba(58,46,40,.15);font:800 46px Nunito;color:#3a2e28;white-space:nowrap}
    .st-h7ot span{display:flex;width:96px;height:96px;align-items:center;justify-content:center}
    .st-h7os,.st-h7wn,.st-h7mb,.st-h7bx,.st-h7df{position:absolute;padding:10px 26px;border:6px solid #c8553d;border-radius:14px;font:900 44px Nunito;color:#c8553d;background:rgba(255,250,240,.94);white-space:nowrap}
    .st-h7os{right:40px;bottom:0}
    .st-h7ww{position:relative;width:1300px;height:640px}
    .st-h7wc{position:absolute;left:0;top:0}
    .st-h7wh{position:absolute;top:76px;width:240px;margin-left:-120px;display:flex;flex-direction:column;align-items:center}
    .st-h7wh svg{display:block}
    .st-h7wh span{display:flex;margin-top:-14px}
    .st-h7wh b{margin-top:6px;padding:4px 16px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:10px;font:800 28px/1.15 Nunito;color:#3a2e28;max-width:230px;box-sizing:border-box;text-align:center}
    .st-h7wh b.lo{margin-top:70px}
    .st-h7wd{position:absolute;top:20px;width:300px;height:580px;background:#9a6a40;border:5px solid #3a2e28;box-sizing:border-box;border-radius:10px}
    .st-h7wd.l{left:20px;transform-origin:0% 50%} .st-h7wd.r{left:320px;transform-origin:100% 50%}
    .st-h7wd::after{content:"";position:absolute;top:270px;width:14px;height:40px;border-radius:7px;background:#e2a53f;border:3px solid #3a2e28}
    .st-h7wd.l::after{right:16px} .st-h7wd.r::after{left:16px}
    .st-h7wn{left:900px;top:500px;border-color:#2f4d7a;color:#2f4d7a}
    .st-h7mw{position:relative;width:1300px;height:620px}
    .st-h7mw svg{position:absolute;left:40px;top:0}
    .st-h7ms{position:absolute;left:640px;top:170px;width:620px;font:700 72px/1.1 Caveat;color:#2f4d7a}
    .st-h7mb{left:180px;top:500px}
    .st-h7cw{position:relative;width:1500px;height:600px}
    .st-h7cf{position:absolute;left:40px;top:520px;font:800 34px Nunito;color:#8a7a6a;white-space:nowrap}
    .st-h7cg,.st-h7cr{position:absolute;top:30px;max-width:620px;padding:18px 30px;background:#fffaf0;border:4px solid #3a2e28;border-radius:22px;box-shadow:6px 8px 0 rgba(58,46,40,.15);font:800 40px/1.2 Nunito;color:#3a2e28}
    .st-h7cg{left:0} .st-h7cr{right:0}
    .st-h7cr.ok{border-color:#5f8a4a;background:#e6f0dc} .st-h7cr.no{border-color:#c8443a;background:#f8e1dc}
    .st-h7cr u{position:absolute;right:-22px;top:-22px;width:56px;height:56px;border-radius:50%;font:900 34px/56px Nunito;color:#fffaf0;text-align:center;text-decoration:none}
    .st-h7cr.ok u{background:#5f8a4a} .st-h7cr.no u{background:#c8443a}
    .st-h7cx{position:absolute;left:160px;top:330px}
    .st-h7cx i{position:absolute;left:44px;top:0;font:900 96px Nunito;font-style:normal;color:#e8907e}
    .st-h7bw{position:relative;width:1520px;height:660px}
    .st-h7bf{position:absolute;left:0;top:0}
    .st-h7bt{position:absolute;left:0;top:0;width:80px;height:80px;border-radius:50%;border:5px solid #3a2e28;box-sizing:border-box}
    .st-h7bt.me b{position:absolute;left:50%;top:-52px;transform:translateX(-50%);font:900 36px Nunito;color:#c8553d;white-space:nowrap}
    .st-h7bs{position:absolute;left:800px;top:520px;padding:12px 26px;background:#fffaf0;border:4px solid #3a2e28;border-radius:22px;font:800 38px Nunito;color:#3a2e28;white-space:nowrap}
    .st-h7bs.r{left:auto;right:20px;top:110px}
    .st-h7bq{position:absolute;left:600px;top:530px;font:900 90px Nunito;color:#c8553d}
    .st-h7bp{position:absolute;left:0;right:0;top:-24px;text-align:center;font:700 58px Caveat;color:#2f4d7a;white-space:nowrap}
    .st-h7bx{left:960px;top:400px}
    .st-h7dw{position:relative;width:1540px;height:520px}
    .st-h7dw>svg{position:absolute;left:0;top:0}
    .st-h7dt{position:absolute;left:0;top:0}
    .st-h7dr{position:absolute;top:20px;width:240px;margin-left:-120px;display:flex;flex-direction:column;align-items:center;gap:4px}
    .st-h7dr b{width:64px;height:64px;border-radius:50%;background:#c8443a;color:#fffaf0;font:900 40px/64px Nunito;text-align:center}
    .st-h7dr.ok b{background:#5f8a4a}
    .st-h7dr em{font:700 44px Caveat;font-style:normal;color:#3a2e28;white-space:nowrap;background:rgba(255,250,240,.9);padding:0 14px;border-radius:10px}
    .st-h7df{right:40px;top:-30px;border-color:#5f8a4a;color:#3f6a36;background:#e6f0dc}
    .st-h7fw{position:relative;width:1420px;height:620px}
    .st-h7fb{position:absolute;left:0;top:0}
    .st-h7fp{position:absolute;left:50%;top:120px;width:460px;margin-left:-230px;height:440px;box-sizing:border-box;padding-top:60px;background:#efeae0;border:6px solid #8a8478;border-radius:16px;box-shadow:10px 12px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;align-items:center;gap:6px}
    .st-h7fp i{position:absolute;left:0;right:0;top:0;height:44px;background:#8a8478;border-radius:8px 8px 0 0}
    .st-h7fp em{font:800 30px Nunito;font-style:normal;color:#8a7a6a;letter-spacing:.12em;text-transform:uppercase}
    .st-h7fp b{font:700 120px/1 "Playfair Display";color:#3a2e28}
    .st-h7fp span{font:700 52px Caveat;color:#8a7a6a}
    .st-h7fp strong{position:absolute;left:50%;bottom:-36px;transform:translateX(-50%);padding:10px 28px;border:6px solid #c8553d;border-radius:14px;background:#fff6e6;font:900 50px Nunito;color:#c8553d;white-space:nowrap}
    .st-h7fc{position:absolute;top:0;height:24px;border-radius:3px}
    .st-lkc{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-rvc{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-rvc h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-lkc h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-lkic{display:flex;justify-content:center}
    /* comeback kit (ep51) */
    .st-y7f,.st-y7e,.st-y7s,.st-y7y,.st-y7x,.st-y7l{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-y7f h3,.st-y7e h3,.st-y7s h3,.st-y7y h3,.st-y7x h3,.st-y7l h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-y7fc{position:relative;width:960px;height:520px;background:#fffaf0;border:4px solid #3a2e28;border-radius:10px;box-shadow:10px 12px 0 rgba(58,46,40,.15);overflow:visible}
    .st-y7fh{position:absolute;left:0;right:0;top:0;height:80px;background:#2f4d7a;color:#fffaf0;font:800 38px/80px Nunito;padding-left:40px;letter-spacing:.04em}
    .st-y7fq{position:absolute;left:60px;right:60px;top:120px;font:800 44px/1.25 Nunito;color:#3a2e28}
    .st-y7fo{position:absolute;left:80px;display:flex;align-items:center;gap:30px}
    .st-y7fo span{display:block;width:64px;height:64px;border:5px solid #3a2e28;border-radius:8px;background:#fffaf0}
    .st-y7fo b{font:800 46px Nunito;color:#3a2e28}
    .st-y7fp{position:absolute;left:0;top:0}
    .st-y7fs{position:absolute;right:40px;bottom:50px;padding:10px 26px;border:6px solid #c8553d;border-radius:14px;font:900 40px Nunito;color:#c8553d;background:rgba(255,250,240,.92);white-space:nowrap}
    .st-y7ew{position:relative;width:560px;height:620px}
    .st-y7ep{position:absolute;left:370px;top:230px}
    .st-y7ec{position:absolute;left:250px;top:330px;font:700 70px Caveat;color:#c8553d;white-space:nowrap;transform:rotate(-6deg)}
    .st-y7sb{position:relative;width:980px;padding:0 0 24px;background:#2f3a44;border:6px solid #3a2e28;border-radius:18px;box-shadow:10px 12px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;gap:14px}
    .st-y7sh{display:flex;align-items:center;justify-content:center;gap:18px;padding:12px 0;background:#5b7398;border-radius:12px 12px 0 0}
    .st-y7sh b{font:800 42px Nunito;color:#fffaf0;letter-spacing:.04em}
    .st-y7sr{position:relative;margin:0 34px;display:flex;align-items:center;gap:22px;padding:14px 26px;background:#fffaf0;border-radius:10px;font:800 42px Nunito;color:#3a2e28;white-space:nowrap}
    .st-y7sr i{font-style:normal;color:#5b7398;font-size:40px}
    .st-y7sr em{position:absolute;left:80px;right:110px;top:50%;height:8px;margin-top:-4px;background:#c8443a;border-radius:4px}
    .st-y7so{position:absolute;left:-14px;top:-14px;width:calc(100% + 28px);height:calc(100% + 28px);overflow:visible}
    .st-y7sr u{position:absolute;right:20px;top:50%;width:58px;height:58px;margin-top:-29px;border-radius:50%;color:#fffaf0;font:900 34px/58px Nunito;text-align:center;text-decoration:none}
    .st-y7sr u.x{background:#c8443a} .st-y7sr u.ok{background:#5f8a4a} .st-y7sr u.q{background:#e0a23a}
    .st-y7se{position:absolute;right:10px;bottom:-56px;padding:10px 26px;border:6px solid #5f8a4a;border-radius:14px;background:#e6f0dc;font:900 40px Nunito;color:#3f6a36;white-space:nowrap}
    .st-y7yw{position:relative;width:1380px;height:420px}
    .st-y7yy{position:absolute;left:0;top:-10px;font:900 64px Nunito;color:#2f4d7a}
    .st-y7ym{position:absolute;top:120px;width:99px;height:64px;box-sizing:border-box;background:#fffaf0;border:4px solid #3a2e28;border-radius:8px;font:800 28px/56px Nunito;color:#3a2e28;text-align:center}
    .st-y7ym.j{background:#f6e3a6}
    .st-y7yp{position:absolute;top:120px;width:0;height:0}
    .st-y7yl{position:absolute;left:0;top:0}
    .st-y7yb{position:absolute;top:0;padding:6px 16px;background:#fffaf0;border:4px solid #c8553d;border-radius:12px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-y7yp span{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:#c8553d;border:4px solid #3a2e28}
    .st-y7ys{position:absolute;height:80px}
    .st-y7ys em{position:absolute;left:0;right:0;top:0;height:26px;border:6px solid #5f8a4a;border-top:none;border-radius:0 0 14px 14px}
    .st-y7ys.b em{border-color:#2f4d7a}
    .st-y7ys b{position:absolute;left:0;top:34px;font:700 46px Caveat;color:#3f6a36;white-space:nowrap}
    .st-y7ys.b b{color:#2f4d7a;left:50%;transform:translateX(-50%)}
    .st-y7xw{position:relative;width:1400px;height:560px}
    .st-y7xp{position:absolute;left:40px;top:0;width:640px;box-sizing:border-box;padding:24px 34px 20px;background:#fffaf0;border:4px solid #3a2e28;border-radius:8px;box-shadow:8px 10px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;gap:6px}
    .st-y7xh{font:800 26px Nunito;color:#8a7a6a;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
    .st-y7xl{font:700 44px/1.18 Caveat;color:#2f4d7a;white-space:nowrap}
    .st-y7xd{font:700 44px Caveat;color:#8a7a6a}
    .st-y7xr{position:absolute;left:820px;top:120px;max-width:560px;padding:30px 40px;background:#d5e6c4;border:5px solid #3a2e28;border-radius:40px 40px 40px 8px;box-shadow:8px 10px 0 rgba(58,46,40,.15)}
    .st-y7xr small{display:block;font:800 26px Nunito;color:#4f7a4b;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px}
    .st-y7xr b{font:800 46px/1.2 Nunito;color:#3a2e28}
    .st-y7xe{position:absolute;left:880px;top:420px;padding:10px 26px;border:6px solid #5f8a4a;border-radius:14px;background:#e6f0dc;font:900 40px Nunito;color:#3f6a36;white-space:nowrap}
    .st-y7lw{position:relative;width:1400px;height:520px}
    .st-y7lw>svg{position:absolute;left:0;top:0}
    .st-y7ln{position:absolute;left:60px;font:800 32px Nunito;color:#8a7a6a;letter-spacing:.04em;white-space:nowrap}
    .st-y7ln.a{top:50px} .st-y7ln.b{top:310px}
    .st-y7lb{position:absolute;left:660px;top:130px;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:#e0a23a;border:5px solid #3a2e28;color:#fffaf0;font:900 46px/86px Nunito;text-align:center}
    .st-y7lb.g{background:#5f8a4a}
    .st-y7lc{position:absolute;left:660px;top:200px;transform:translateX(-50%);padding:10px 24px;background:#fffaf0;border:4px solid #3a2e28;border-radius:12px;font:800 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-y7lc.g{left:1060px;top:-10px;border-color:#5f8a4a}
    .st-y7lc u{margin-left:12px;color:#5f8a4a;text-decoration:none;font-weight:900}
    .st-y7lf{position:absolute;left:960px;top:350px;font:700 64px Caveat;color:#6a6f78;white-space:nowrap}
    /* neuroplasticité kit (ep46) */
    .st-pw,.st-ap,.st-if,.st-bx,.st-pn{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px}
    .st-pw h3,.st-ap h3,.st-if h3,.st-bx h3,.st-pn h3{margin:0 0 4px;font:700 52px "Playfair Display";color:#3a2e28;white-space:nowrap}
    .st-pww{position:relative;width:1400px;height:600px}
    .st-pwl{position:absolute;left:700px;transform:translateX(-50%);padding:6px 22px;background:#fffaf0;border:3px solid #3a2e28;border-radius:12px;font:800 34px Nunito;white-space:nowrap}
    .st-pwl.o{top:30px;color:#8a6a44} .st-pwl.n{top:520px;color:#4f7a4b}
    .st-pwk{position:absolute;left:0;top:0;width:90px}
    .st-pwc{position:absolute;right:40px;top:40px;font:900 72px Nunito;color:#b8552a}
    .st-pwt{position:absolute;left:700px;top:260px;transform:translateX(-50%);font:700 50px Caveat;color:#3f6a36;white-space:nowrap}
    .st-apw{position:relative;width:1400px;height:560px}
    .st-apf{position:absolute;transform:translateX(-50%);padding:4px 16px;background:#fffaf0;border:3px solid #3a2e28;border-radius:10px;font:800 30px Nunito;color:#3a2e28;white-space:nowrap}
    .st-apn{position:absolute;left:700px;top:56px;transform:translateX(-50%);font:700 44px Caveat;color:#3f6a36;white-space:nowrap}
    .st-aps{position:absolute;left:700px;top:330px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center}
    .st-aps b{font:800 30px Nunito;color:#3a2e28;white-space:nowrap;background:#f6e3a6;border:3px solid #3a2e28;border-radius:10px;padding:2px 14px}
    .st-apk{position:absolute;left:0;top:0;width:80px}
    .st-apt{position:absolute;left:120px;top:120px;padding:12px 22px;background:#fffaf0;border:3px solid #3a2e28;border-radius:30px;font:700 34px Caveat;color:#5b7398;white-space:nowrap}
    .st-apb{position:absolute;left:30px;top:-10px;padding:8px 22px;background:#f3c96b;border:4px solid #3a2e28;border-radius:30px;font:900 32px Nunito;color:#3a2e28;white-space:nowrap}
    .st-apo{position:absolute;left:820px;top:380px;padding:4px 22px;border:6px solid #c8553d;border-radius:14px;font:900 54px Nunito;color:#c8553d;background:rgba(255,250,240,.9);white-space:nowrap}
    .st-ifw{position:relative;width:1400px;height:560px}
    .st-iff{position:absolute;left:30px;top:150px;width:480px;box-sizing:border-box;padding:30px 34px;background:#fffaf0;border:4px solid #3a2e28;border-radius:14px;box-shadow:8px 10px 0 rgba(58,46,40,.15);display:flex;flex-direction:column;gap:14px}
    .st-iff .tag{align-self:flex-start;font:800 24px Nunito;letter-spacing:.08em;text-transform:uppercase;background:#d5e6c4;padding:4px 14px;border-radius:20px;color:#3a2e28}
    .st-iff b{font:800 42px/1.25 Nunito;color:#3a2e28}
    .st-iff i{position:absolute;right:-24px;top:-24px;width:60px;height:60px;border-radius:50%;background:#5f8a4a;color:#fffaf0;font:900 36px/60px Nunito;text-align:center;font-style:normal;border:4px solid #3a2e28}
    .st-ifb{position:absolute;left:800px;top:40px;width:400px;height:460px}
    .st-ifg{position:absolute;left:40px;right:40px;top:120px;text-align:center;font:800 40px/1.2 Nunito;color:#3a2e28}
    .st-ift{position:absolute;left:1000px;top:-20px;transform:translateX(-50%)}
    .st-ift span{display:block;padding:6px 22px;background:#f6e3a6;border:3px solid #3a2e28;border-radius:12px;font:800 34px Nunito;color:#3a2e28;white-space:nowrap}
    .st-ift span.c{position:absolute;left:0;top:0;background:#c8553d;color:#fffaf0}
    .st-ifp{position:absolute;left:560px;top:170px}
    .st-ifx{position:absolute;left:1000px;top:230px;width:0;height:0}
    .st-ifx i{position:absolute;left:-6px;top:-200px;width:12px;height:70px;border-radius:6px;background:#e8907e;transform-origin:6px 200px}
    .st-ifq{position:absolute;left:1000px;top:200px;transform:translateX(-50%);padding:24px 34px;background:#fffaf0;border:4px dashed #5b7398;border-radius:16px;font:700 54px Caveat;color:#2f4d7a;white-space:nowrap}
    .st-bxw{position:relative;width:1420px;height:600px}
    .st-bxb{position:absolute;left:500px;top:220px;width:420px;height:360px}
    .st-bxk{position:absolute;left:635px;top:150px;width:150px}
    .st-bxk1{position:absolute;left:0;top:0}
    .st-bxs{position:absolute;left:50%;top:190px;transform:translateX(-50%) rotate(-4deg);padding:8px 24px;background:#fffaf0;border:4px solid #3a2e28;border-radius:8px;font:900 40px Nunito;color:#c8553d;white-space:nowrap}
    .st-bxo{position:absolute;padding:12px 26px;background:#d5e6c4;border:3px solid #3a2e28;border-radius:30px;font:800 34px Nunito;color:#3a2e28;white-space:nowrap}
    .st-pnw{position:relative;width:1300px;height:420px}
    .st-pnk{position:absolute;left:148px;top:100px}
    .st-pnc{position:absolute;right:0;top:0;font:900 80px Nunito;color:#b8552a}
    .st-pnx,.st-pnv{position:absolute;top:20px;margin-left:148px;width:72px;height:72px;transform:translateX(-50%);border-radius:50%;border:4px solid #3a2e28;color:#fffaf0;font:900 44px/64px Nunito;text-align:center}
    .st-pnx{background:#c8553d} .st-pnv{background:#5f8a4a}
    .st-pns{position:absolute;left:0;top:0;display:flex;align-items:center;gap:10px}
    .st-pns b{font:700 52px Caveat;color:#2f4d7a;white-space:nowrap}`
  return { html, css, js, sfx, wins };
}
function faceCode(C, face, t) {
  const on = FACES[face]; if (!on) throw new Error(`face "${face}" (have: ${Object.keys(FACES).join(', ')})`);
  return ALL_F.map(g => `tl.set('${C} .${g}',{opacity:${on.includes(g) ? 1 : 0}},${R2(t)});`).join('');
}
