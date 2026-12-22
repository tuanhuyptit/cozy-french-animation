// Cozy French Radio — explainer boards ("animation giải thích"), reusable in any episode.
// A board is a small paper card that pops up in the text column of a split scene (Léa on one side, text on the other)
// while Léa explains something; its items appear one by one in sync with what she says.
//
// episode.json → "explain": [ { at, end, type, head, … } ]   (copied from work/plan.json by tools/assemble.mjs)
//   at / end   — subtitle chunk indices: the board shows from chunk `at` until chunk `end` is over
//   head       — small label on top of the card
//   items      — [{ t, at?, open?, me? }]: t = text (handwritten), at = chunk index where it appears (default: spread out; 92.5 = halfway through chunk 92)
//                open = unticked item with a "?" (list) · me = highlighted "for you" item (list / phrase)
//   type:
//     vs      — two columns: left = { label, items }, right = { label, items }; a ≠ between them, the right side is the "good" one
//     list    — checklist; each item is ticked as it appears (plain: true → no boxes, just bullets)
//     phrase  — a key sentence written large (phrase), its examples/completions appear below
//     path    — a climbing path from `from` (bottom) to `to` (top), items are the steps on the way; toAt = chunk where `to` lights up
//   added for ep10 (preview of every type: node radio/tools/explain-demo.mjs → radio/explain-demo.html):
//     icons   — 3–5 drawings popping in one after the other, a word under each: items [{ ic, t, at }]
//     talk    — short dialogue in speech bubbles: items [{ t, at, side: 'l' | 'r' }] (≤ 4)
//     bars    — very unequal amounts side by side: items [{ t, v: 0–1, lab, at }] (≤ 3)
//     swap    — an old idea gets crossed out, the new one is written next to it: items [{ from, to, at, toAt }] (≤ 3)
//     web     — a centre word (centre, ic) and up to 6 ideas around it, linked by lines: items [{ t, ic?, at }]
//     balance — a pair of scales: left = { t, at }, right = { t, at }, mid = { t, at } (tips left, right, then settles on mid)
//     loop    — a cycle of 3–4 steps with arrows that keeps turning: items [{ t, at }]
//     door    — a closed door (label) opens at chunk openAt; what is behind appears: items [{ t, at, me? }] (≤ 4)
//   added for ep11:
//     flip    — 3–5 cards lying face down that turn over one by one: items [{ t, back, ok?, at, toAt? }] (front t → back; ok true = green ✓, false = red ✗, none = "?")
//     split   — one sentence torn in two halves: whole = { t }, tearAt, left = { t, at }, right = { t, at }
//     curve   — hand-drawn lines over time: items [{ t, pts: [0–1 …], at }] (≤ 3), axis = label under the time axis
//     tracks  — running lanes with different starting points: items [{ t, from: 0–1, to: 0–1, lab?, at, toAt? }] (≤ 3)
//     fork    — a path that divides under a signpost: left / right = { t, at }, base = label at the bottom
//     domino  — 3–5 tiles, each one knocks the next one over: items [{ t, at }]; the last one lights up
//     days    — a row of small calendar days: marks = 'ok' | 'mi' (half) | 'x' | 'zz' … as one string "ok ok x ok", items = captions; marks appear from markAt to markEnd
//   added for ep13:
//     clock   — a clock whose hands run from → to ("18:00", "18:20"; at turnAt), captions on the right: items [{ t, at, me? }] (≤ 3)
//     moins   — 2–3 things side by side, one of them goes away and leaves a dotted hole: items [{ ic | txt, t?, at }], leave = index, leaveAt, foot = { t, at }
//     sms     — messages being typed on a phone (dots, then the text): items [{ t, at, side: 'l' | 'r' }] (≤ 3), draft: true = never sent (dashed), status = small line below
//     tri     — ideas sorted into two baskets, or left undecided in the middle: left / right = labels, items [{ t, to: 'l' | 'r' | 'm', at }] (≤ 2 per side)
//     frise   — a timeline of 3–5 moments: items [{ t, sub?, at, me? }] (t = the day, sub = what happened), gap = { from, to, t, at } = an arc over it
//     iceberg — what is said above the water, what is meant underneath: top = { t, at }, items [{ t, at, me? }] (≤ 3)
//     coeur   — a paper heart: mode 'break' (whole, tears at breakAt) or 'mend' (each item brings a piece back, golden seams at toAt): items [{ t, at, me? }] (2–4)
//   added for ep12:
//     letter  — one word where a single letter gets swapped: word = { a, from, to, b } ("m" + a→e + "ssage"), swapAt, items = captions below
//     chat    — a phone conversation: who = contact name, items [{ t, at, side: 'l' | 'r', sys? }] (≤ 4; sys = small centred line, e.g. missed calls)
//     echo    — somebody else's sentence that became our own: left / right = { who, t, at }, note = { t, at } under the line between them
//     rewind  — a cassette: items = 3–4 moments [{ t, at }], at chunk backAt the tape goes back to item `back` (index), then fact = { t, at }
//   added for ep14:
//     ticket  — a till receipt printing line by line: items [{ t, price, at }] (≤ 4), total = { t, price?, at } (stamped at the bottom)
//     loupe   — a small sentence under a magnifying glass: small = the sentence, items [{ t, at, me? }] (≤ 3) = what was hidden inside
//     volume  — a volume knob turned up step by step: items [{ t, v: 0–1, at }] (≤ 3), less = label of a bar that shrinks while the sound goes up
//     piano   — a keyboard: notes = chunk indices when each note is played (≤ 5), items = captions below (≤ 2)
//     polaroid — 2–3 instant photos that develop: items [{ ic, t, at, me? }]
//     menu    — a restaurant menu (items [{ t, price?, at }], ≤ 4) and what is not on it: off = { t, at }
//     echappee — two house fronts slide apart on a glimpse of river, then close again: openAt, closeAt, items = captions (≤ 2)
//     vocal   — a voice message being played: who, dur ("0:08"), items [{ t, at, me? }] = the words heard (≤ 3)
//     table   — things put down on a table one after the other: items [{ ic, t, at, me? }] (≤ 5)
//     visages — the same moment, with a face that changes: items [{ t, sub?, mood: 'wow' | 'joie' | 'bof' | 'hein', at }] (≤ 4)
//     trou    — a sentence with a blank filled in several ways: start, items [{ t, at }] (≤ 4); open: true = the blank stays open at the end (openAt)
//   ic = a key of KICON in cozy-ep01/tools/story.mjs (shared with the main channel) or of EXTRA below (Radio only)
// Placement: scene.ex = { x, y, w } in radio/scenes.mjs (default: under the kinetic text column, y 640).
// While a board is up, the kinetic subtitles of those chunks are capped at 54 px so they stay above it.
// All motion is seek-safe GSAP (no repeat:-1, no randomness).

import { KICON as KIT } from '../../cozy-ep01/tools/story.mjs';
import { heartSVG, SHARD_OFF } from './heart.mjs';

// Radio-only icons (same -42..42 box, same stroke as the shared kit)
const EXTRA = {
  painchoco: '<path d="M-34 16 C-40 -6 -26 -22 0 -22 C26 -22 40 -6 34 16 C30 26 -30 26 -34 16Z" fill="#d9954a"/><path d="M-18 -18 C-24 -4 -22 12 -16 22 M0 -22 V24 M18 -18 C24 -4 22 12 16 22" fill="none" stroke="#9a5f2a"/><circle cx="-33" cy="10" r="5" fill="#4a2c1e"/><circle cx="33" cy="10" r="5" fill="#4a2c1e"/>',
  fenetre: '<rect x="-30" y="-34" width="60" height="62" rx="3" fill="#a9d3e6"/><path d="M-10 -8 a10 10 0 1 0 0 -.1" fill="#ffe08a" stroke="none"/><path d="M0 -34 V28 M-30 -4 H30" stroke="#fffaf0" stroke-width="6"/><rect x="-30" y="-34" width="60" height="62" rx="3" fill="none"/><path d="M-38 32 H38" stroke-width="7" stroke="#8a5e42"/>',
  parapluie: '<path d="M-36 4 C-34 -40 34 -40 36 4 C26 -6 18 -6 12 4 C6 -6 -6 -6 -12 4 C-18 -6 -26 -6 -36 4Z" fill="#5b7398"/><path d="M0 -30 V-36 M0 0 V28 C0 40 -14 40 -14 30" fill="none" stroke-width="4"/><path d="M-30 18 l-3 9 M24 16 l-3 9 M30 30 l-2 7 M-24 34 l-2 6" stroke="#5b9cc4" stroke-width="4"/>',
  soleil: '<circle r="17" fill="#f3c96b"/><path d="M0 -26 V-37 M0 26 V37 M-26 0 H-37 M26 0 H37 M-18 -18 L-26 -26 M18 18 L26 26 M18 -18 L26 -26 M-18 18 L-26 26" stroke="#e2a53f" stroke-width="5" fill="none"/>',
  radio: '<path d="M-20 -20 L18 -38" fill="none" stroke-width="4"/><rect x="-37" y="-20" width="74" height="50" rx="9" fill="#d9774b"/><circle cx="-16" cy="5" r="14" fill="#f3e0b8"/><path d="M-22 -2 V12 M-16 -4 V14 M-10 -2 V12" stroke="#8a5e42"/><rect x="6" y="-11" width="24" height="11" rx="3" fill="#ffe9b0"/><circle cx="12" cy="15" r="5" fill="#f3c96b"/><circle cx="25" cy="15" r="5" fill="#f3c96b"/>',
  oignon: '<path d="M0 -26 C-4 -34 -8 -36 -10 -40 M0 -26 C2 -34 6 -36 10 -39" fill="none" stroke="#6f9a6a" stroke-width="4"/><path d="M0 -26 C10 -14 34 -10 32 10 C30 30 -30 30 -32 10 C-34 -10 -10 -14 0 -26Z" fill="#d9a06a"/><path d="M-4 -16 C-20 -4 -20 14 -10 24 M4 -16 C20 -4 20 14 10 24 M0 -18 V25" fill="none" stroke="#a86c3c"/>',
  clementine: '<circle cx="4" cy="6" r="29" fill="#f0913a"/><path d="M4 -22 V34 M-24 0 C-8 8 16 8 32 0 M-18 24 C-6 14 14 14 26 24" fill="none" stroke="#d8752a"/><path d="M4 -22 C10 -38 28 -38 32 -30 C24 -20 12 -18 4 -22Z" fill="#6f9a6a"/><path d="M-10 -8 C-14 -4 -16 0 -16 6" fill="none" stroke="#ffd9a8" stroke-width="5"/>',
  chien: '<path d="M-24 -18 C-40 -20 -42 8 -30 14 C-22 14 -20 0 -18 -8Z M24 -18 C40 -20 42 8 30 14 C22 14 20 0 18 -8Z" fill="#8a5e42"/><path d="M-24 -10 C-22 -36 22 -36 24 -10 C26 18 16 32 0 32 C-16 32 -26 18 -24 -10Z" fill="#d9a06a"/><path d="M0 -30 C10 -30 12 -4 8 6 H-8 C-12 -4 -10 -30 0 -30Z" fill="#fbf3e2" stroke="none"/><circle cx="-11" cy="-6" r="3.4" fill="#3a2e28"/><circle cx="11" cy="-6" r="3.4" fill="#3a2e28"/><ellipse cy="8" rx="7" ry="5" fill="#3a2e28"/><path d="M0 13 V17 M-9 18 C-4 24 4 24 9 18" fill="none"/><path d="M-4 22 C-4 34 6 34 6 21Z" fill="#e8848a"/>',
  fleuve: '<circle cx="14" cy="-22" r="10" fill="#f3c96b"/><path d="M-22 -8 H22 V34 H-22Z" fill="#8fc0dc" stroke="none"/><path d="M-16 4 h12 M2 12 h14 M-14 22 h10 M4 28 h10" stroke="#fffaf0" stroke-width="4" fill="none"/><path d="M-40 34 V-26 L-30 -36 L-18 -26 V34Z" fill="#e7a08a"/><path d="M40 34 V-18 L30 -28 L18 -18 V34Z" fill="#f3dcae"/><path d="M-33 -14 h7 v9 h-7Z M-33 6 h7 v9 h-7Z M26 -6 h7 v9 h-7Z M26 14 h7 v9 h-7Z" fill="#5b7398" stroke-width="1.5"/>',
  cornichons: '<path d="M-22 -22 H22 V28 C22 34 -22 34 -22 28Z" fill="#dcebd9"/><path d="M-14 -8 C-20 4 -16 22 -9 26 C-3 18 -6 0 -14 -8Z M2 -12 C-5 0 -3 22 4 27 C11 18 9 -2 2 -12Z M15 -8 C9 4 11 20 16 25 C21 16 21 2 15 -8Z" fill="#7f9f4f"/><rect x="-25" y="-34" width="50" height="13" rx="4" fill="#d9774b"/>',
  brosseadents: '<path d="M-34 20 L22 -18" stroke="#3a2e28" stroke-width="13"/><path d="M-34 20 L22 -18" stroke="#5f9098" stroke-width="8"/><path d="M8 -20 L26 -32 L34 -20 L16 -8Z" fill="#fffaf0"/><path d="M10 -24 C6 -38 24 -44 30 -34 C38 -34 36 -24 30 -26" fill="#cfe6f2"/><circle cx="-12" cy="-20" r="6" fill="#fffaf0"/><circle cx="-24" cy="-8" r="4" fill="#fffaf0"/>',
  canape: '<path d="M-30 -20 H30 C34 -20 34 8 30 8 H-30 C-34 8 -34 -20 -30 -20Z" fill="#d9774b"/><path d="M0 -20 V8" stroke="#a8502c"/><path d="M-40 -4 C-40 -12 -28 -12 -28 -4 V8 H28 V-4 C28 -12 40 -12 40 -4 V24 H-40Z" fill="#e59468"/><path d="M-32 24 V33 M32 24 V33" stroke-width="5"/>',
  gratin: '<ellipse cx="0" cy="2" rx="38" ry="15" fill="#f3c45c"/><path d="M-22 0 q6 -7 12 0 M-2 -5 q6 -6 12 1 M8 6 q6 -6 12 0 M-12 8 q6 -5 11 0" stroke="#b8763a" fill="none" stroke-width="4"/><path d="M-38 2 C-36 32 36 32 38 2 C30 22 -30 22 -38 2Z" fill="#c9765a"/><path d="M-14 -18 q-6 -8 0 -15 M4 -20 q-6 -8 0 -15 M20 -17 q-6 -8 0 -15" fill="none" stroke="#b9a995" stroke-width="4"/>',
  cadeau: '<rect x="-28" y="-6" width="56" height="38" rx="3" fill="#d9774b"/><rect x="-33" y="-18" width="66" height="14" rx="3" fill="#e59468"/><path d="M-6 -18 H6 V32 H-6Z" fill="#f3c96b"/><path d="M0 -18 C-26 -20 -22 -42 0 -20 C22 -42 26 -20 0 -18Z" fill="#f3c96b"/>',
  sonnette: '<path d="M-26 18 C-20 10 -22 -24 0 -24 C22 -24 20 10 26 18Z" fill="#f3c96b"/><path d="M-32 18 H32" stroke-width="6"/><circle cy="26" r="6" fill="#d9774b"/><circle cy="-28" r="5" fill="#d9774b"/><path d="M-36 -12 q-5 -10 2 -20 M36 -12 q5 -10 -2 -20" fill="none" stroke="#d9774b" stroke-width="4"/>',
  oeil: '<path d="M-38 0 C-20 -26 20 -26 38 0 C20 26 -20 26 -38 0Z" fill="#fffaf0"/><circle r="14" fill="#6f9a6a"/><circle r="6.5" fill="#3a2e28"/><circle cx="4" cy="-5" r="3" fill="#fffaf0" stroke="none"/><path d="M-22 -26 L-26 -35 M0 -30 V-40 M22 -26 L26 -35" fill="none" stroke-width="4"/>',
  goutte: '<path d="M0 -36 C10 -16 26 -4 26 12 C26 40 -26 40 -26 12 C-26 -4 -10 -16 0 -36Z" fill="#8fc0dc"/><path d="M-14 12 C-14 22 -8 27 -1 28" fill="none" stroke="#fffaf0" stroke-width="5"/>',
};
export const KICON = { ...KIT, ...EXTRA, voiturejaune: KIT.voiture.replace(/#d9774b/g, '#f3c12e') };

const icon = (n, px) => { if (!KICON[n]) throw new Error(`explain: unknown icon "${n}" (have: ${Object.keys(KICON).join(' ')})`);
  return `<svg class="ic" viewBox="-42 -42 84 84" width="${px}" height="${px}"><g stroke="#3a2e28" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${KICON[n]}</g></svg>`; };
const esc = s => String(s).replace(/ ([?!:;»♡])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const EXPLAIN_CSS = `
    .exWrap{position:absolute}
    .exBoard{position:relative;background:#fffaf0;border:4px solid #3a2e28;border-radius:26px;padding:26px 34px 24px;box-shadow:0 14px 0 #0000002a;transform:rotate(-1deg)}
    .exBoard::before{content:"";position:absolute;left:50%;top:-20px;width:150px;height:36px;margin-left:-75px;background:#f3c96bcc;transform:rotate(-3deg)}
    .exHead{display:inline-block;font:800 24px Nunito;letter-spacing:.1em;text-transform:uppercase;background:#b8552a;color:#fffaf0;padding:5px 16px;border-radius:20px}
    .exIt{position:relative;font:600 43px/1.04 Caveat,cursive;color:#3a2e28;list-style:none;margin:5px 0 0;padding:0}
    .exBoard ul{margin:8px 0 0;padding:0}
    .exIt .hl{position:absolute;left:-6px;right:-6px;bottom:2px;height:18px;background:#f3c96b;border-radius:8px;z-index:-1;transform-origin:left center}
    .exIt.me{color:#b8552a;width:fit-content}
    /* vs */
    .exCols{display:grid;grid-template-columns:1fr 60px 1fr;align-items:start;margin-top:14px}
    .exLab{display:block;font:700 38px/1.08 'Playfair Display',serif;color:#8a7a6c;padding-bottom:8px;border-bottom:3px dashed #e3d4c1}
    .exCol.r .exLab{color:#b8552a}
    .exCol.l .exIt{color:#8a7a6c}
    .exMid{font:700 56px 'Playfair Display',serif;color:#d9774b;text-align:center;margin-top:2px}
    /* list */
    .exList .exIt{padding-left:52px}
    .exList .bx{position:absolute;left:0;top:7px;width:34px;height:34px;overflow:visible}
    .exList.plain .exIt{padding-left:30px} .exList.plain .exIt::before{content:"";position:absolute;left:4px;top:20px;width:12px;height:12px;border-radius:50%;background:#d9774b}
    .exIt.open .q{display:inline-block;color:#b8552a;margin-left:8px;font-weight:700}
    /* phrase */
    .exPhrase{font:700 56px/1.1 'Playfair Display',serif;color:#b8552a;margin:16px 0 6px}
    .exPhrase .tx{display:inline-block} .exPhrase.long{font-size:42px}
    /* path */
    .exPath{position:relative;margin-top:12px;display:flex;flex-direction:column-reverse}
    .exPath .end{font:800 28px Nunito;letter-spacing:.06em;text-transform:uppercase;color:#8a7a6c;margin:6px 0}
    .exPath .end.to{color:#b8552a}
    .exPath .exIt{padding-left:34px} .exPath .exIt::before{content:"";position:absolute;left:4px;top:16px;width:16px;height:16px;border-radius:50%;border:4px solid #d9774b;background:#fffaf0}
    .exPath svg.ln{position:absolute;left:14px;top:30px;bottom:30px;width:6px;height:calc(100% - 60px);overflow:visible}
    .exIt .ic,.exNode .ic,.exIco .ic{overflow:visible}
    /* icons */
    .exIcons{display:flex;justify-content:space-around;gap:10px;margin-top:20px}
    .exIco{flex:1;text-align:center;font:600 40px/1.02 Caveat,cursive;color:#3a2e28} .exIco .ic{display:block;margin:0 auto 10px}
    .exIco.me{color:#b8552a}
    /* talk */
    .exTalk{display:flex;flex-direction:column;gap:14px;margin-top:16px}
    .exTalk .bub{position:relative;align-self:flex-start;background:#f6e3c4;border:3px solid #3a2e28;border-radius:24px;padding:6px 24px 8px;font:600 42px/1.05 Caveat,cursive;color:#3a2e28;transform-origin:0% 100%}
    .exTalk .bub.r{align-self:flex-end;background:#dcebd9;transform-origin:100% 100%}
    .exTalk .bub::after{content:"";position:absolute;left:22px;bottom:-12px;width:18px;height:18px;background:inherit;border:solid #3a2e28;border-width:0 3px 3px 0;transform:rotate(45deg) skew(12deg,12deg)}
    .exTalk .bub.r::after{left:auto;right:22px}
    /* bars */
    .exBarRow{margin-top:18px;font:600 42px/1.05 Caveat,cursive;color:#3a2e28} .exBarRow .tr{position:relative;height:44px;margin-top:6px;background:#efe3cf;border-radius:22px}
    .exBarRow .fi{position:absolute;left:0;top:0;height:44px;min-width:26px;border-radius:22px;background:#6f9a6a;border:3px solid #3a2e28;transform-origin:left center}
    .exBarRow:nth-child(even) .fi{background:#d9774b} .exBarRow .lb{position:absolute;top:3px;font:800 28px/38px Nunito;white-space:nowrap}
    /* swap */
    .exSwap{display:grid;grid-template-columns:1fr 64px 1.15fr;align-items:center;margin-top:16px;font:600 42px/1.05 Caveat,cursive}
    .exSwap .old{position:relative;white-space:nowrap;color:#8a7a6c;justify-self:start} .exSwap .old svg{position:absolute;left:-8px;top:0;width:calc(100% + 16px);height:100%;overflow:visible}
    .exSwap .ar{font:700 46px 'Playfair Display',serif;color:#d9774b;text-align:center} .exSwap .new{color:#b8552a;justify-self:start}
    /* web + loop + balance share a 750×H stage */
    .exStage{position:relative;height:300px;margin-top:10px} .exStage>svg.st{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .exNode{position:absolute;width:290px;margin-left:-145px;text-align:center;font:600 38px/1 Caveat,cursive;color:#3a2e28} .exNode .in{display:inline-flex;align-items:center;text-align:left;background:#fffaf0;padding:2px 10px;border-radius:14px}
    .exNode .ic{flex:none;margin-right:10px} .exNode.me{color:#b8552a}
    .exNode.c .in{font:700 40px/1.05 'Playfair Display',serif;color:#fffaf0;background:#b8552a;padding:12px 24px 14px;border-radius:40px}
    .exNode.pill .in{background:#f6e3c4;border:3px solid #3a2e28;border-radius:26px;padding:8px 20px 10px} .exNode.big .in{font:400 110px/1 Nunito,sans-serif;color:#d9774b;background:none} .exNode.pan .in,.exNode.c .in{text-align:center} .exNode.pan{width:310px;margin-left:-155px;font-size:40px}
    /* flip */
    .exFlip{display:flex;justify-content:center;gap:16px;margin-top:20px;perspective:1400px}
    .exFlip .fc{position:relative;flex:1;max-width:230px;height:210px}
    .exFlip .fa,.exFlip .bk{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:3px solid #3a2e28;border-radius:20px;padding:10px 12px;font:600 36px/1.02 Caveat,cursive;color:#3a2e28}
    .exFlip .fa{background:#f3c96b} .exFlip .bk{background:#fffaf0} .exFlip .bk.ok{background:#dcebd9} .exFlip .bk.no{background:#f6dcd2} .exFlip .bk.un{background:#dfe8ee}
    .exFlip svg{flex:none;width:64px;height:64px;margin-bottom:8px;overflow:visible}
    /* split */
    .exSplit{position:relative;height:250px;margin-top:18px} .exSplit .hf{position:absolute;top:0;left:0;width:100%;height:120px}
    .exSplit .pp{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#f6e3c4;font:700 50px 'Playfair Display',serif;color:#3a2e28;white-space:nowrap}
    .exSplit .hf.a .pp{clip-path:polygon(0 0,52% 0,48% 22%,53% 44%,47% 68%,51% 100%,0 100%)} .exSplit .hf.b .pp{clip-path:polygon(52% 0,100% 0,100% 100%,51% 100%,47% 68%,53% 44%,48% 22%)}
    .exSplit .lab{position:absolute;top:150px;width:48%;text-align:center;font:600 46px/1.02 Caveat,cursive;color:#8a7a6c} .exSplit .lab.a{left:0} .exSplit .lab.b{right:0;color:#b8552a}
    /* curve */
    .exCurve{position:relative;height:300px;margin-top:12px} .exCurve svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .exCurve .cl{position:absolute;right:0;width:210px;transform:translateY(-50%);font:600 42px/1 Caveat,cursive} .exCurve .ax{position:absolute;left:30px;bottom:-4px;font:800 22px Nunito;color:#8a7a6c;letter-spacing:.06em}
    /* tracks */
    .exTrk{margin-top:14px;font:600 40px/1.05 Caveat,cursive;color:#3a2e28} .exTrk .ln{position:relative;height:58px;margin-top:6px;background:#e9b796;border:3px solid #3a2e28;border-radius:12px}
    .exTrk .ln::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:3px dashed #fffaf0} .exTrk .go{position:absolute;top:0;bottom:0;width:8px;background:#fffaf0}
    .exTrk .tr{position:absolute;top:21px;height:10px;border-radius:5px;background:#b8552a;transform-origin:left center}
    .exTrk .rn{position:absolute;top:-10px;width:66px;height:66px;margin-left:-33px} .exTrk .rn svg{width:66px;height:66px;overflow:visible} .exTrk small{font:800 24px Nunito;color:#8a7a6c;margin-left:14px}
    /* fork */
    .exFork{position:relative;height:310px;margin-top:8px} .exFork>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .exFork .sg{position:absolute;top:10px;width:44%;background:#f3c96b;border:4px solid #3a2e28;padding:10px 26px 12px;font:600 42px/1.02 Caveat,cursive;color:#3a2e28;text-align:center} .exFork .sg.a{left:0;clip-path:none;border-radius:40px 10px 10px 40px} .exFork .sg.b{right:0;background:#dcebd9;border-radius:10px 40px 40px 10px}
    .exFork .bs{position:absolute;left:0;right:0;bottom:0;text-align:center;font:600 40px/1 Caveat,cursive;color:#b8552a} .exFork .bs span{display:inline-block;background:#fffaf0;padding:2px 16px 4px;border-radius:14px}
    /* domino */
    .exDom{position:relative;height:290px;margin-top:14px} .exDom::after{content:"";position:absolute;left:0;right:0;bottom:62px;height:6px;border-radius:3px;background:#3a2e28}
    .exDom .tl{position:absolute;bottom:68px;width:44px;height:170px;border:4px solid #3a2e28;border-radius:9px;background:#f3c96b} .exDom .tl::before,.exDom .tl::after{content:"";position:absolute;left:11px;width:14px;height:14px;border-radius:50%;background:#3a2e28;top:32px} .exDom .tl::after{top:112px}
    .exDom .tl i{position:absolute;left:5px;right:5px;top:78px;height:4px;background:#3a2e28} .exDom .tl.z{background:#d9774b}
    .exDom .dl{position:absolute;bottom:0;height:54px;display:flex;align-items:center;justify-content:center;text-align:center;font:600 36px/.92 Caveat,cursive;color:#3a2e28} .exDom .dl.z{color:#b8552a}
    /* days */
    .exDays{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;margin:18px 0 6px} .exDays .dy{position:relative;height:84px;border:3px solid #3a2e28;border-radius:14px;background:#fff;overflow:hidden} .exDays .dy::before{content:"";position:absolute;left:0;right:0;top:0;height:18px;background:#d9774b;border-bottom:3px solid #3a2e28}
    .exDays .dy svg{position:absolute;left:50%;top:24px;width:52px;height:52px;margin-left:-26px;overflow:visible}
    /* clock */
    .exClock{display:grid;grid-template-columns:236px 1fr;gap:34px;align-items:center;margin-top:10px} .exClock svg{width:236px;height:236px;overflow:visible} .exClock .hr{display:block;text-align:center;font:800 32px Nunito;color:#b8552a;margin-top:2px}
    .exClock .exIt{font-size:46px;margin-top:12px}
    /* moins */
    .exMoins .hole{position:absolute;left:50%;top:0;width:130px;height:130px;margin-left:-65px;overflow:visible} .exMoins .exIco{position:relative} .exMoins .exIco .in{display:block}
    .exMoins .big{display:block;font:800 128px/130px Nunito;color:#d9774b} .exMoins+.exIt{display:block;margin:12px auto 0;font-size:50px;text-align:center}
    /* sms */
    .exSms{display:flex;flex-direction:column;gap:12px;margin-top:16px;background:#e9eef0;border:3px solid #3a2e28;border-radius:26px;padding:18px 20px 12px}
    .exSms .bub{position:relative;align-self:flex-start;max-width:88%;background:#fffaf0;border:3px solid #3a2e28;border-radius:26px 26px 26px 6px;padding:7px 24px 10px;font:600 43px/1.05 Caveat,cursive;color:#3a2e28;transform-origin:0% 100%}
    .exSms .bub.r{align-self:flex-end;background:#cfe3ee;border-radius:26px 26px 6px 26px;transform-origin:100% 100%} .exSms.draft .bub.r{border-style:dashed;background:#f6f1e6}
    .exSms .dts{position:absolute;left:26px;top:50%;margin-top:-7px;display:flex;gap:9px} .exSms .dts i{width:14px;height:14px;border-radius:50%;background:#8a7a6c} .exSms .bub.r .dts{left:auto;right:26px}
    .exSms .stt{align-self:flex-end;font:800 23px Nunito;color:#6f5f52;min-height:30px} .exSms .bub .tx{display:inline-block}
    /* tri */
    .exTri{position:relative;height:308px;margin-top:10px} .exTri>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .exTri .chip{position:absolute;width:300px;margin-left:-150px;text-align:center} .exTri .chip span{display:inline-block;background:#f3c96b;border:3px solid #3a2e28;border-radius:20px;padding:3px 18px 7px;font:600 40px/1 Caveat,cursive;color:#3a2e28} .exTri .chip.l span{background:#dfe8ee} .exTri .chip.r span{background:#dcebd9}
    .exTri .bl{position:absolute;bottom:24px;width:44%;text-align:center;font:600 39px/1 Caveat,cursive;color:#3a2e28} .exTri .bl.l{left:0} .exTri .bl.r{right:0;color:#b8552a}
    /* frise */
    .exFrise{position:relative;height:290px;margin-top:8px} .exFrise>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .exFrise .pt{position:absolute;top:172px;text-align:center;font:800 27px Nunito;color:#6f5f52} .exFrise .pt em{display:block;font:600 40px/1 Caveat,cursive;font-style:normal;color:#3a2e28;margin-top:4px} .exFrise .pt.me em{color:#b8552a}
    .exFrise .dt{position:absolute;top:124px;width:36px;height:36px;margin-left:-18px;border:4px solid #3a2e28;border-radius:50%;background:#f3c96b} .exFrise .dt.me{background:#d9774b} .exFrise .gp{position:absolute;top:0;text-align:center;transform:translateX(-50%);white-space:nowrap;font:600 44px/1 Caveat,cursive;color:#b8552a} .exFrise .gp span{display:inline-block;background:#fffaf0;padding:0 14px 4px}
    /* iceberg */
    .exIce{position:relative;height:348px;margin-top:6px} .exIce>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exIce .tp,.exIce .un{position:absolute;left:0;right:0;text-align:center;font:600 42px/1 Caveat,cursive;color:#3a2e28} .exIce .tp{top:52px} .exIce .un.me{color:#b8552a} .exIce span{display:inline-block}
    /* coeur */
    .exHeart{position:relative;height:300px;margin-top:4px} .exHeart>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exHeart .lb{position:absolute;width:265px;text-align:center;font:600 42px/1 Caveat,cursive;color:#3a2e28} .exHeart .lb.me{color:#b8552a} .exHeart .lb span{display:inline-block}
    /* letter */
    .exLetter{display:flex;justify-content:center;align-items:center;gap:8px;margin:20px 0 12px} .exLetter .bx{position:relative;width:74px;height:92px;border:3px solid #3a2e28;border-radius:14px;background:#f6e3c4;display:flex;align-items:center;justify-content:center;font:700 56px/1 'Playfair Display',serif;color:#3a2e28}
    .exLetter .sw{background:none;border-color:transparent} .exLetter .sw>span{position:absolute;inset:-3px;border:3px solid #3a2e28;border-radius:14px;display:flex;align-items:center;justify-content:center} .exLetter .sw .o{background:#f6dcd2;color:#c8553d} .exLetter .sw .n{background:#dcebd9;color:#3f7a45}
    /* chat */
    .exChat{margin-top:12px;border:4px solid #3a2e28;border-radius:26px;background:#eef2f1;padding:0 20px 14px;overflow:hidden} .exChat .hd{display:flex;align-items:center;gap:14px;margin:0 -20px 10px;padding:7px 22px;background:#4f7f86;color:#fffaf0;font:800 25px Nunito} .exChat .hd i{width:32px;height:32px;border-radius:50%;background:#f3c96b;border:3px solid #3a2e28}
    .exChat .ms{display:flex;margin-top:6px} .exChat .ms.r{justify-content:flex-end} .exChat .ms.s{justify-content:center} .exChat .ms span{font:600 38px/1 Caveat,cursive;color:#3a2e28;background:#fffaf0;border:3px solid #3a2e28;border-radius:22px 22px 22px 6px;padding:4px 20px 6px;transform-origin:0% 100%} .exChat .ms.r span{background:#dcebd9;border-radius:22px 22px 6px 22px;transform-origin:100% 100%} .exChat .ms.s span{font:800 24px Nunito;color:#b8552a;background:none;border:0;padding:0;transform-origin:50% 50%}
    /* echo */
    .exEcho{position:relative;height:290px;margin-top:12px} .exEcho>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exEcho .sd{position:absolute;top:0;width:46%;text-align:center} .exEcho .sd.a{left:0} .exEcho .sd.b{right:0}
    .exEcho .bb{background:#e6e0da;border:3px solid #3a2e28;border-radius:24px;padding:10px 14px 13px;font:600 43px/1.02 Caveat,cursive;color:#5d5049} .exEcho .b .bb{background:#f6e3c4;color:#b8552a} .exEcho .wh{position:absolute;top:166px;left:0;right:0;font:800 25px Nunito;color:#8a7a6c}
    .exEcho .nt{position:absolute;left:0;right:0;bottom:0;text-align:center;font:600 43px/1 Caveat,cursive;color:#b8552a} .exEcho .nt span{display:inline-block}
    /* rewind */
    .exRew{position:relative;height:290px;margin-top:10px} .exRew svg{position:absolute;left:0;top:0;width:100%;height:290px;overflow:visible} .exRew .mo{position:absolute;top:206px;text-align:center;font:600 37px/.98 Caveat,cursive;color:#3a2e28} .exRew .mo span{display:inline-block} .exRew .fc{position:absolute;right:0;top:16px;width:58%;height:116px;display:flex;align-items:center;justify-content:center;text-align:center;font:600 44px/1.02 Caveat,cursive;color:#b8552a}
    /* ticket */
    .exTk{position:relative;margin:12px auto 0;width:86%;background:#fff;padding:10px 30px 14px;border-left:3px solid #d8c8b0;border-right:3px solid #d8c8b0;background-image:linear-gradient(135deg,#fffaf0 33.3%,transparent 33.4%),linear-gradient(225deg,#fffaf0 33.3%,transparent 33.4%);background-size:22px 16px;background-repeat:repeat-x;background-position:0 -3px}
    .exTk .rw{display:flex;align-items:baseline;gap:12px;font:600 43px/1.08 Caveat,cursive;color:#3a2e28;margin-top:7px} .exTk .rw i{flex:1;border-bottom:4px dotted #c9b9a4;transform:translateY(-8px)} .exTk .rw b{font:800 29px Nunito;color:#6f5f52;white-space:nowrap}
    .exTk .tt{border-top:4px dashed #3a2e28;margin-top:12px;padding-top:8px;display:flex;justify-content:space-between;align-items:center;font:800 27px Nunito;letter-spacing:.08em;color:#3a2e28} .exTk .tt span{display:inline-block;font:600 48px/1 Caveat,cursive;letter-spacing:0;color:#b8552a;border:4px solid #b8552a;border-radius:14px;padding:2px 20px 8px;transform:rotate(-3deg)}
    /* loupe */
    .exLp{position:relative;height:310px;margin-top:4px} .exLp>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exLp .sm{position:absolute;left:0;top:26px;width:230px;text-align:center;font:600 38px/1 Caveat,cursive;color:#8a7a6c}
    .exLp .gl{position:absolute;left:36%;top:0;width:62%;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;font:600 45px/1 Caveat,cursive;color:#3a2e28} .exLp .gl span{display:inline-block} .exLp .gl .me{color:#b8552a}
    /* volume */
    .exVol{display:grid;grid-template-columns:232px 1fr;gap:34px;align-items:center;margin-top:10px} .exVol svg{width:232px;height:232px;overflow:visible} .exVol .exIt{font-size:46px;margin-top:10px} .exVol .ls{margin-top:20px;font:800 23px Nunito;color:#6f5f52} .exVol .ls div{height:26px;margin-top:6px;border-radius:13px;background:#efe3cf;overflow:hidden} .exVol .ls i{display:block;height:26px;border-radius:13px;background:#6f9a6a;transform-origin:left center}
    /* piano */
    .exPia{position:relative;height:216px;margin-top:6px} .exPia svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exPia+ul .exIt{text-align:center;font-size:46px} .exPia+ul .exIt.me{margin-left:auto;margin-right:auto}
    /* polaroid */
    .exPol{display:flex;justify-content:center;gap:24px;margin-top:20px} .exPol .ph{width:226px;background:#fff;border:3px solid #3a2e28;border-radius:6px;padding:13px 13px 12px;text-align:center;font:600 36px/.98 Caveat,cursive;color:#3a2e28} .exPol .ph.me{color:#b8552a} .exPol .im{position:relative;height:156px;margin-bottom:9px;display:flex;align-items:center;justify-content:center;background:#cfe0d6;overflow:hidden} .exPol .ph:nth-child(2) .im{background:#f6dcb8} .exPol .ph:nth-child(3) .im{background:#cfdfe9} .exPol .dv{position:absolute;inset:0;background:#4a4038} .exPol .ic{overflow:visible}
    /* menu */
    .exMenu{position:relative;display:grid;grid-template-columns:1.12fr 1fr;gap:34px;align-items:center;margin-top:12px} .exMenu .ca{border:3px solid #3a2e28;outline:3px solid #3a2e28;outline-offset:-12px;border-radius:8px;background:#f6e3c4;padding:18px 28px 20px} .exMenu .ca h4{font:700 36px 'Playfair Display',serif;text-align:center;color:#b8552a;margin:0 0 4px} .exMenu .rw{display:flex;align-items:baseline;gap:8px;font:600 38px/1.12 Caveat,cursive;color:#3a2e28} .exMenu .rw i{flex:1;border-bottom:3px dotted #b9a27e;transform:translateY(-6px)} .exMenu .rw b{font:800 24px Nunito;color:#8a7a6c}
    .exMenu .of{background:#f3c96b;padding:18px 20px 24px;text-align:center;font:600 48px/1.02 Caveat,cursive;color:#a8451f;box-shadow:0 8px 0 #0000001f} .exMenu .of small{display:block;font:800 21px Nunito;letter-spacing:.06em;text-transform:uppercase;color:#6a4a2a;margin-bottom:10px}
    /* echappee */
    .exEch{position:relative;height:236px;margin-top:14px;border:3px solid #3a2e28;border-radius:18px;overflow:hidden} .exEch svg{position:absolute;inset:0;width:100%;height:100%} .exEch+ul .exIt{text-align:center;font-size:46px} .exEch+ul .exIt.me{margin-left:auto;margin-right:auto}
    /* vocal */
    .exVoc{margin-top:16px;background:#dcebd9;border:3px solid #3a2e28;border-radius:30px 30px 30px 8px;padding:14px 24px 12px;display:grid;grid-template-columns:76px 1fr;gap:20px;align-items:center} .exVoc .pl{width:76px;height:76px} .exVoc .wv{width:100%;height:78px;overflow:visible} .exVoc .mt{grid-column:2;display:flex;justify-content:space-between;font:800 23px Nunito;color:#4d6a50;margin-top:-10px} .exVoc+ul .exIt{font-size:46px}
    /* table */
    .exTab{position:relative;height:270px;margin-top:8px} .exTab>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible} .exTab .ob{position:absolute;top:24px;text-align:center} .exTab .ob .ic{display:block;margin:0 auto} .exTab .lb{position:absolute;top:186px;text-align:center;font:600 38px/.96 Caveat,cursive;color:#3a2e28} .exTab .lb.me{color:#b8552a} .exTab .lb span{display:inline-block}
    /* visages */
    .exVis{display:flex;justify-content:space-around;gap:12px;margin-top:20px} .exVis>div{flex:1;text-align:center;font:800 25px/1.1 Nunito;color:#6f5f52} .exVis svg{display:block;margin:0 auto 10px;width:140px;height:140px;overflow:visible} .exVis em{display:block;font:600 41px/1 Caveat,cursive;font-style:normal;color:#3a2e28;margin-top:5px}
    /* trou */
    .exTrou{margin-top:16px} .exTrou .st0{display:inline-block;font:700 48px/1.1 'Playfair Display',serif;color:#3a2e28} .exTrou .bl{position:relative;height:84px;margin-top:6px;border-bottom:5px dashed #d9774b} .exTrou .bl span{position:absolute;left:14px;bottom:10px;font:600 60px/1 Caveat,cursive;color:#b8552a;white-space:nowrap} .exTrou .bl i{position:absolute;left:14px;bottom:12px;width:5px;height:56px;background:#3a2e28} .exTrou .hs{display:flex;flex-wrap:wrap;gap:10px 14px;margin-top:18px;min-height:52px} .exTrou .hs span{display:inline-block;background:#f6e3c4;border-radius:18px;padding:3px 18px 7px;font:600 34px/1.05 Caveat,cursive;color:#6a4a2a}
    /* door */
    .exDoor{display:grid;grid-template-columns:190px 1fr;gap:34px;align-items:center;margin-top:14px} .exDoor svg{width:190px;height:270px;overflow:visible}
    .exDoor .exIt{font-size:46px;margin-top:10px}
`;

// node centres on a 750×300 stage
const WEB = { 2: [[130, 150], [620, 150]], 3: [[130, 60], [620, 60], [375, 268]], 4: [[125, 50], [625, 50], [125, 250], [625, 250]], 5: [[125, 40], [625, 40], [125, 170], [625, 170], [375, 276]], 6: [[125, 34], [625, 34], [120, 150], [630, 150], [125, 268], [625, 268]] };
const LOOP = { 3: [[375, 38], [575, 212], [175, 212]], 4: [[375, 38], [600, 150], [375, 262], [150, 150]] };
const node = ([x, y], w, html, id, cls) => `<div class="exNode ${cls}" style="left:${(x / w * 100).toFixed(2)}%;top:${y}px"><div style="transform:translateY(-50%)"><span class="in" id="${id}">${html}</span></div></div>`;

// boards: [{ ...board, i, s, e, itemT:[...] }] with absolute times; pos = { x, y, w }
export function explainHTML(boards, pos) {
  const item = (b, it, k, extra = '') => `<li class="exIt${it.open ? ' open' : ''}${it.me ? ' me' : ''}" id="ex${b.i}-${k}">${it.me ? '<i class="hl"></i>' : ''}${extra}${esc(it.t)}${it.open ? '<span class="q">?</span>' : ''}</li>`;
  return boards.map(b => {
    let body = '', k = 0;
    if (b.type === 'vs') {
      const col = (side, c) => `<div class="exCol ${side}"><b class="exLab" id="ex${b.i}-${side}">${esc(c.label)}</b><ul>${(c.items || []).map(it => item(b, it, k++)).join('')}</ul></div>`;
      body = `<div class="exCols">${col('l', b.left)}<div class="exMid" id="ex${b.i}-mid">≠</div>${col('r', b.right)}</div>`;
    } else if (b.type === 'list') {
      const box = it => it.open ? `<svg class="bx" viewBox="0 0 34 34"><rect x="2" y="2" width="30" height="30" rx="6" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/></svg>`
        : `<svg class="bx" viewBox="0 0 34 34"><rect x="2" y="2" width="30" height="30" rx="6" fill="#fffaf0" stroke="#3a2e28" stroke-width="3"/><path class="exTick" d="M7 17 l8 9 l16 -22" stroke="#5f8a5a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      body = `<ul class="exList${b.plain ? ' plain' : ''}">${b.items.map(it => item(b, it, k++, b.plain ? '' : box(it))).join('')}</ul>`;
    } else if (b.type === 'phrase') {
      body = `<div class="exPhrase${b.phrase.length > 24 ? ' long' : ''}"><span class="tx" id="ex${b.i}-ph">${esc(b.phrase)}</span></div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'path') {
      body = `<div class="exPath"><svg class="ln" preserveAspectRatio="none" viewBox="0 0 6 100"><path id="ex${b.i}-ln" d="M3 100 V0" stroke="#d9774b" stroke-width="4" stroke-dasharray="6 8" fill="none"/></svg>
        <div class="end" id="ex${b.i}-from">${esc(b.from)}</div><ul style="display:flex;flex-direction:column-reverse">${b.items.map(it => item(b, it, k++)).join('')}</ul><div class="end to" id="ex${b.i}-to">${esc(b.to)} ✓</div></div>`;
    } else if (b.type === 'icons') {
      const px = b.items.length > 4 ? 92 : 112;
      body = `<div class="exIcons">${b.items.map(it => `<div class="exIco${it.me ? ' me' : ''}" id="ex${b.i}-${k++}">${icon(it.ic, px)}${esc(it.t)}</div>`).join('')}</div>`;
    } else if (b.type === 'talk') {
      body = `<div class="exTalk">${b.items.map(it => `<div class="bub ${it.side === 'r' ? 'r' : 'l'}" id="ex${b.i}-${k++}">${esc(it.t)}</div>`).join('')}</div>`;
    } else if (b.type === 'bars') {
      body = `<div>${b.items.map(it => { const p = Math.round(it.v * 100), inside = p > 45; return `<div class="exBarRow" id="ex${b.i}-${k++}">${esc(it.t)}<div class="tr"><div class="fi" style="width:${p}%"></div><span class="lb" style="${inside ? 'left:24px;color:#fffaf0' : `left:calc(max(${p}%, 26px) + 16px)`}">${esc(it.lab)}</span></div></div>`; }).join('')}</div>`;
    } else if (b.type === 'swap') {
      body = b.items.map(it => { const id = `ex${b.i}-${k++}`; return `<div class="exSwap"><span class="old" id="${id}">${esc(it.from)}<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 24 C26 14 62 30 100 17" stroke="#c8553d" stroke-width="5" vector-effect="non-scaling-stroke" fill="none" stroke-linecap="round"/></svg></span><span class="ar" id="${id}a"><svg viewBox="0 0 50 30" width="50" height="30"><path d="M4 16 C16 12 28 14 42 15 M31 5 L44 15 L32 26" stroke="#d9774b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="new" id="${id}n">${esc(it.to)}</span></div>`; }).join('');
    } else if (b.type === 'web') {
      const n = b.items.length, P = WEB[n]; if (!P) throw new Error(`explain ${b.i}: web takes 2–6 items`);
      body = `<div class="exStage"><svg class="st" viewBox="0 0 750 300" preserveAspectRatio="none">${P.map(([x, y], j) => `<path id="ex${b.i}-w${j}" pathLength="100" d="M375 150 Q${(375 + x) / 2} ${y} ${x} ${y}" stroke="#d9774b" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</svg>
        ${b.items.map((it, j) => node(P[j], 750, `${it.ic ? icon(it.ic, 54) : ''}${esc(it.t)}`, `ex${b.i}-${k++}`, it.me ? 'me' : '')).join('')}${node([375, 150], 750, esc(b.centre), `ex${b.i}-c`, 'c')}</div>`;
    } else if (b.type === 'loop') {
      const n = b.items.length, P = LOOP[n]; if (!P) throw new Error(`explain ${b.i}: loop takes 3–4 items`);
      body = `<div class="exStage"><svg class="st" viewBox="0 0 750 300" preserveAspectRatio="none"><ellipse cx="375" cy="150" rx="215" ry="112" fill="none" stroke="#efdcc0" stroke-width="16"/><g id="ex${b.i}-dot"><circle cx="375" cy="38" r="0"/></g>
        <path id="ex${b.i}-run" pathLength="100" d="M375 38 A215 112 0 1 1 374.9 38" fill="none" stroke="#d9774b" stroke-width="7" stroke-linecap="round"/></svg>
        ${b.items.map((it, j) => node(P[j], 750, esc(it.t), `ex${b.i}-${k++}`, 'pill' + (it.me ? ' me' : ''))).join('')}${node([375, 150], 750, '<svg viewBox="0 0 80 80" width="96" height="96"><path d="M62 26 A26 26 0 1 0 66 44" stroke="#d9774b" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M64 10 V28 H46" stroke="#d9774b" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>', `ex${b.i}-c`, 'big')}</div>`;
    } else if (b.type === 'balance') {
      body = `<div class="exStage"><svg class="st" viewBox="0 0 750 300"><path d="M375 66 V250 M315 254 H435" stroke="#3a2e28" stroke-width="9" stroke-linecap="round"/>
        <g id="ex${b.i}-beam"><path d="M165 66 H585" stroke="#8a5e42" stroke-width="11" stroke-linecap="round"/><path d="M165 66 L120 130 H210Z M585 66 L540 130 H630Z" fill="none" stroke="#3a2e28" stroke-width="3"/><path d="M104 130 H226 C216 160 114 160 104 130Z M524 130 H646 C636 160 534 160 524 130Z" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/></g><circle cx="375" cy="66" r="11" fill="#d9774b" stroke="#3a2e28" stroke-width="3"/></svg>
        ${node([165, 222], 750, esc(b.left.t), `ex${b.i}-${k++}`, 'pan')}${node([585, 222], 750, esc(b.right.t), `ex${b.i}-${k++}`, 'pan')}${node([375, 14], 750, esc(b.mid.t), `ex${b.i}-${k++}`, 'pan me')}</div>`;
    } else if (b.type === 'clock') {
      const [H, M] = b.to.split(':');
      body = `<div class="exClock"><div><svg viewBox="-100 -100 200 200"><circle r="94" fill="#d9774b" stroke="#3a2e28" stroke-width="5"/><circle r="78" fill="#fffdf6" stroke="#3a2e28" stroke-width="3"/><path id="ex${b.i}-arc" pathLength="100" d="" fill="none" stroke="#f3c96b" stroke-width="16"/>${Array.from({ length: 12 }, (_, j) => `<path d="M0 -70 V${j % 3 ? -62 : -54}" stroke="#3a2e28" stroke-width="${j % 3 ? 4 : 7}" stroke-linecap="round" transform="rotate(${j * 30})"/>`).join('')}
        <path id="ex${b.i}-hh" d="M0 8 V-38" stroke="#3a2e28" stroke-width="10" stroke-linecap="round"/><path id="ex${b.i}-hm" d="M0 12 V-58" stroke="#b8552a" stroke-width="7" stroke-linecap="round"/><circle r="8" fill="#3a2e28"/></svg><b class="hr" id="ex${b.i}-hr">${+H} h ${M === '00' ? '' : M}</b></div><ul style="margin:0">${b.items.map(it => item(b, it, k++)).join('')}</ul></div>`;
    } else if (b.type === 'moins') {
      body = `<div class="exIcons exMoins">${b.items.map((it, j) => `<div class="exIco">${j === b.leave ? `<svg class="hole" id="ex${b.i}-hole" viewBox="-65 -65 130 130"><circle r="52" fill="none" stroke="#b9a995" stroke-width="5" stroke-dasharray="13 12" stroke-linecap="round"/></svg>` : ''}<span class="in" id="ex${b.i}-${k++}">${it.ic ? icon(it.ic, 130) : `<b class="big">${esc(it.txt)}</b>`}${it.t ? esc(it.t) : ''}</span></div>`).join('')}</div><span class="exIt me" id="ex${b.i}-${k++}"><i class="hl"></i>${esc(b.foot.t)}</span>`;
    } else if (b.type === 'sms') {
      body = `<div class="exSms${b.draft ? ' draft' : ''}">${b.items.map(it => { const id = `ex${b.i}-${k++}`; return `<div class="bub ${it.side === 'l' ? 'l' : 'r'}" id="${id}"><span class="dts" id="${id}d"><i></i><i></i><i></i></span><span class="tx" id="${id}t">${esc(it.t)}</span></div>`; }).join('')}${b.status ? `<span class="stt"><span id="ex${b.i}-c" style="display:inline-block">${esc(b.status)}</span></span>` : ''}</div>`;
    } else if (b.type === 'tri') {
      const n = { l: 0, r: 0, m: 0 }, X = { l: 22, r: 78, m: 38 }, bk = (x, c) => `<path d="M${x - 140} 196 H${x + 140} L${x + 118} 300 H${x - 118}Z" fill="${c}" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 134} 216 H${x + 134}" stroke="#3a2e28" stroke-width="3" opacity=".4"/>`;
      body = `<div class="exTri"><svg viewBox="0 0 750 308" preserveAspectRatio="none">${bk(165, '#c9d8e2')}${bk(585, '#f3dcae')}</svg><div class="bl l" id="ex${b.i}-l">${esc(b.left)}</div><div class="bl r" id="ex${b.i}-r">${esc(b.right)}</div>
        ${b.items.map(it => `<div class="chip ${it.to}" style="left:${X[it.to]}%;top:${it.to === 'm' ? 0 : 136 - 60 * n[it.to]++}px"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`).join('')}</div>`;
    } else if (b.type === 'frise') {
      const n = b.items.length, X = j => (j + .5) * 750 / n, g = b.gap;
      body = `<div class="exFrise"${g ? '' : ' style="margin-top:-62px"'}><svg viewBox="0 0 750 290" preserveAspectRatio="none"><path id="ex${b.i}-ln" pathLength="100" d="M20 144 C180 138 320 150 470 143 C580 139 660 147 730 144" stroke="#8a5e42" stroke-width="7" fill="none" stroke-linecap="round"/>${g ? `<path id="ex${b.i}-w0" pathLength="100" d="M${X(g.from)} 112 C${X(g.from) + 40} 6 ${X(g.to) - 40} 6 ${X(g.to)} 112" stroke="#d9774b" stroke-width="6" fill="none" stroke-linecap="round"/>` : ''}</svg>
        ${b.items.map((it, j) => { const id = `ex${b.i}-${k++}`; return `<div class="dt${it.me ? ' me' : ''}" id="${id}p" style="left:${X(j) / 7.5}%"></div><div class="pt${it.me ? ' me' : ''}" id="${id}" style="left:${j * 100 / n}%;width:${100 / n}%">${esc(it.t)}${it.sub ? `<em>${esc(it.sub)}</em>` : ''}</div>`; }).join('')}${g ? `<div class="gp" style="left:${(X(g.from) + X(g.to)) / 15}%"><span id="ex${b.i}-${k++}">${esc(g.t)}</span></div>` : ''}</div>`;
    } else if (b.type === 'iceberg') {
      const n = b.items.length, y0 = n > 2 ? 138 : n > 1 ? 156 : 186, dy = n > 2 ? 56 : 70;
      body = `<div class="exIce"><svg viewBox="0 0 750 348" preserveAspectRatio="none"><path d="M0 112 H750 V322 C750 338 738 346 722 346 H28 C12 346 0 338 0 322Z" fill="#a9cfde"/><path id="ex${b.i}-un" d="M92 112 H664 L690 170 L620 262 L470 330 L330 338 L170 286 L66 190Z" fill="#eaf5f8" stroke="#5f93a8" stroke-width="4" stroke-linejoin="round"/>
        <path id="ex${b.i}-tip" d="M100 112 L138 56 L262 34 L372 4 L486 26 L614 54 L652 112Z" fill="#fffdf8" stroke="#3a2e28" stroke-width="4" stroke-linejoin="round"/><path id="ex${b.i}-wv" d="M-40 112 q20 -11 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" transform="translate(0 0)" fill="none" stroke="#4f8199" stroke-width="5" stroke-linecap="round" clip-path="inset(-20px 0 -20px 0)"/></svg>
        <div class="tp"><span id="ex${b.i}-${k++}">${esc(b.top.t)}</span></div>${b.items.map((it, j) => `<div class="un${it.me ? ' me' : ''}" style="top:${y0 + j * dy}px"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`).join('')}</div>`;
    } else if (b.type === 'coeur') {
      const P = b.items.length > 2 ? [[0, 40], [485, 40], [0, 196], [485, 196]] : [[-34, 118], [519, 118]];
      body = `<div class="exHeart"><svg viewBox="0 0 750 300"><g transform="translate(375 150) scale(2.02)">${heartSVG(`ex${b.i}-h`, { shard: 'exShard', seam: 'exSeam' })}</g></svg>${b.items.map((it, j) => `<div class="lb${it.me ? ' me' : ''}" style="left:${P[j][0] / 7.5}%;top:${P[j][1]}px;width:35.3%"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`).join('')}</div>`;
    } else if (b.type === 'door') {
      body = `<div class="exDoor"><svg viewBox="0 0 190 270"><rect x="12" y="8" width="166" height="256" fill="#ffe9b0"/><g id="ex${b.i}-sun"><circle cx="95" cy="112" r="30" fill="#f3c96b"/>${Array.from({ length: 8 }, (_, j) => `<path d="M95 70 V54" transform="rotate(${j * 45} 95 112)" stroke="#e2a53f" stroke-width="6" stroke-linecap="round"/>`).join('')}</g><path d="M12 264 C50 200 140 200 178 264Z" fill="#8fb585"/>
        <g id="ex${b.i}-leaf"><rect x="12" y="8" width="166" height="256" fill="#4f7f86" stroke="#38606a" stroke-width="4"/><rect x="32" y="28" width="126" height="92" rx="6" fill="#5f9098"/><rect x="32" y="150" width="126" height="92" rx="6" fill="#5f9098"/><circle cx="160" cy="136" r="8" fill="#f3c96b"/><text x="95" y="86" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="36" fill="#fffaf0">${esc(b.label)}</text></g>
        <path d="M8 266 V4 H182 V266" fill="none" stroke="#3a2e28" stroke-width="8" stroke-linejoin="round"/></svg><ul style="margin:0">${b.items.map(it => item(b, it, k++)).join('')}</ul></div>`;
    } else if (b.type === 'flip') {
      const mk = { ok: '<path d="M-18 2 L-5 16 L20 -16" stroke="#5f8a5a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', no: '<path d="M-15 -15 L15 15 M15 -15 L-15 15" stroke="#c8553d" stroke-width="8" stroke-linecap="round"/>', un: '<path d="M-10 -8 C-10 -26 12 -26 12 -8 C12 2 0 2 0 11 M0 23 v.5" stroke="#4f7f86" stroke-width="8" fill="none" stroke-linecap="round"/>' };
      body = `<div class="exFlip">${b.items.map(it => { const c = it.ok === true ? 'ok' : it.ok === false ? 'no' : 'un', id = `ex${b.i}-${k++}`;
        return `<div class="fc" id="${id}"><div class="fa" id="${id}f">${it.ic ? icon(it.ic, 64) : ''}${esc(it.t)}</div><div class="bk ${c}" id="${id}b"><svg viewBox="-32 -32 64 64">${mk[c]}</svg>${esc(it.back)}</div></div>`; }).join('')}</div>`;
    } else if (b.type === 'split') {
      const pp = `<div class="pp">${esc(b.whole.t)}</div>`;
      body = `<div class="exSplit" data-layout-allow-overlap><div class="hf a" id="ex${b.i}-ha">${pp}</div><div class="hf b" id="ex${b.i}-hb">${pp}</div><div class="lab a" id="ex${b.i}-${k++}">${esc(b.left.t)}</div><div class="lab b" id="ex${b.i}-${k++}">${esc(b.right.t)}</div></div>`;
    } else if (b.type === 'curve') {
      const X = j => n => 30 + j * 480 / (n - 1), Y = v => 246 - v * 206, col = ['#d9774b', '#4f7f86', '#c79a2e'];
      const path = p => { const P = p.map((v, j) => [X(j)(p.length), Y(v)]); return P.slice(1).reduce((d, [x, y], j) => { const [a, c] = P[j], m = (a + x) / 2; return `${d} C${m.toFixed(1)} ${c.toFixed(1)} ${m.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }, `M${P[0][0]} ${P[0][1].toFixed(1)}`); };
      body = `<div class="exCurve"><svg viewBox="0 0 750 300" preserveAspectRatio="none"><path d="M30 14 V252 H530 M22 26 L30 12 L38 26 M518 244 L532 252 L518 260" stroke="#3a2e28" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${b.items.map((it, j) => `<path id="ex${b.i}-w${j}" pathLength="100" d="${path(it.pts)}" stroke="${col[j]}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}</svg>
        ${b.items.map((it, j) => `<div class="cl" style="top:${it.ly ?? Y(it.pts.at(-1)).toFixed(0)}px;color:${col[j]}"><span id="ex${b.i}-${k++}" style="display:inline-block">${esc(it.t)}</span></div>`).join('')}<span class="ax">${esc(b.axis || 'le temps')}</span></div>`;
    } else if (b.type === 'tracks') {
      const run = c => `<svg viewBox="-33 -33 66 66"><g stroke="#3a2e28" stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="lgA" d="M-2 8 L10 16 L6 28" stroke-width="7"/><path class="lgB" d="M-2 8 L-10 18 L-22 18" stroke-width="7"/><path d="M4 -10 L-2 8" stroke="${c}" stroke-width="15"/><path d="M4 -8 L16 0 L24 -6 M2 -8 L-10 -4 L-14 6" stroke-width="5"/><circle cx="9" cy="-23" r="8.5" fill="#f2d3b8" stroke-width="3"/></g></svg>`;
      body = b.items.map((it, j) => { const id = `ex${b.i}-${k++}`; return `<div class="exTrk" id="${id}">${esc(it.t)}${it.lab ? `<small>${esc(it.lab)}</small>` : ''}<div class="ln"><div class="go" style="left:${it.from * 100}%"></div><div class="tr" style="left:${it.from * 100}%;width:${(it.to - it.from) * 100}%;background:${j % 2 ? '#4f7f86' : '#b8552a'}"></div><div class="rn" style="left:${it.to * 100}%">${run(j % 2 ? '#4f7f86' : '#b8552a')}</div></div></div>`; }).join('');
    } else if (b.type === 'fork') {
      body = `<div class="exFork"><svg viewBox="0 0 750 310" preserveAspectRatio="none"><path id="ex${b.i}-w0" pathLength="100" d="M375 262 V214 C375 150 180 190 165 104" stroke="#e2bd84" stroke-width="30" fill="none" stroke-linecap="round"/><path id="ex${b.i}-w1" pathLength="100" d="M375 262 V214 C375 150 570 190 585 104" stroke="#b9d0ad" stroke-width="30" fill="none" stroke-linecap="round"/></svg>
        <div class="sg a" id="ex${b.i}-${k++}">${esc(b.left.t)}</div><div class="sg b" id="ex${b.i}-${k++}">${esc(b.right.t)}</div><div class="bs"><span id="ex${b.i}-c">${esc(b.base)}</span></div></div>`;
    } else if (b.type === 'letter') {
      const w = b.word, bx = s => [...s].map(ch => `<div class="bx">${esc(ch)}</div>`).join('');
      body = `<div class="exLetter" id="ex${b.i}-c">${bx(w.a)}<div class="bx sw"><span class="o" id="ex${b.i}-o">${esc(w.from)}</span><span class="n" id="ex${b.i}-n">${esc(w.to)}</span></div>${bx(w.b)}</div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'chat') {
      body = `<div class="exChat"><div class="hd"><i></i>${esc(b.who)}</div>${b.items.map(it => `<div class="ms ${it.sys ? 's' : it.side === 'r' ? 'r' : 'l'}"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`).join('')}</div>`;
    } else if (b.type === 'echo') {
      const sd = (c, s) => `<div class="sd ${c}" id="ex${b.i}-${k++}"><div class="bb">${esc(s.t)}</div><div class="wh">${esc(s.who)}</div></div>`;
      body = `<div class="exEcho"><svg viewBox="0 0 750 290" preserveAspectRatio="none"><path id="ex${b.i}-w0" pathLength="100" d="M172 208 C250 262 500 262 572 212 M572 212 l-24 4 M572 212 l-10 22" stroke="#d9774b" stroke-width="6" fill="none" stroke-linecap="round"/></svg>${sd('a', b.left)}${sd('b', b.right)}<div class="nt"><span id="ex${b.i}-${k++}">${esc(b.note.t)}</span></div></div>`;
    } else if (b.type === 'rewind') {
      const n = b.items.length, X = j => 750 * (j + .5) / n, reel = (x, id) => `<g id="ex${b.i}-${id}"><circle cx="${x}" cy="72" r="25" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>${[0, 60, 120].map(a => `<path d="M${x} 50 V94" transform="rotate(${a} ${x} 72)" stroke="#3a2e28" stroke-width="5"/>`).join('')}<circle cx="${x}" cy="72" r="8" fill="#f3c96b"/></g>`;
      body = `<div class="exRew"><svg viewBox="0 0 750 290" preserveAspectRatio="none"><rect x="20" y="6" width="260" height="138" rx="16" fill="#d9774b" stroke="#3a2e28" stroke-width="4"/><rect x="40" y="22" width="220" height="96" rx="10" fill="#f6e3c4" stroke="#3a2e28" stroke-width="3"/><path d="M118 48 H182 V96 H118Z" fill="#8a5e42"/>${reel(92, 'ra')}${reel(208, 'rb')}
        <path d="M${X(0)} 184 H${X(n - 1)}" stroke="#c9b48a" stroke-width="8" stroke-linecap="round"/>${b.items.map((_, j) => `<circle cx="${X(j)}" cy="184" r="10" fill="#fffaf0" stroke="#3a2e28" stroke-width="4"/>`).join('')}<g id="ex${b.i}-hd"><path d="M${X(0)} 178 l-16 -24 h32Z" fill="#b8552a" stroke="#3a2e28" stroke-width="3" stroke-linejoin="round"/></g></svg>
        ${b.items.map((it, j) => `<div class="mo" style="left:${(100 * j / n).toFixed(2)}%;width:${(100 / n).toFixed(2)}%"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`).join('')}<div class="fc"><span id="ex${b.i}-${k++}">${esc(b.fact.t)}</span></div></div>`;
    } else if (b.type === 'domino') {
      const n = b.items.length; if (n < 3 || n > 5) throw new Error(`explain ${b.i}: domino takes 3–5 items`);
      body = `<div class="exDom">${b.items.map((it, j) => { const z = j === n - 1 ? ' z' : ''; return `<div class="tl${z}" id="ex${b.i}-t${j}" style="left:calc(${((j + .5) / n * 100).toFixed(2)}% - 22px)"><i></i></div><div class="dl${z}" style="left:${(j / n * 100).toFixed(2)}%;width:${(100 / n).toFixed(2)}%"><span id="ex${b.i}-${k++}">${esc(it.t)}</span></div>`; }).join('')}</div>`;
    } else if (b.type === 'days') {
      const M = { ok: '<path d="M2 28 L18 44 L48 8" stroke="#5f8a5a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', mi: '<circle cx="26" cy="26" r="10" fill="#f3c96b" stroke="#3a2e28" stroke-width="3"/>', x: '<path d="M8 8 L44 44 M44 8 L8 44" stroke="#c8553d" stroke-width="8" stroke-linecap="round"/>', zz: '<text x="26" y="42" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="48" fill="#5b7398">zz</text>' };
      body = `<div class="exDays">${b.marks.split(/\s+/).map((m, j) => { if (!M[m]) throw new Error(`explain ${b.i}: unknown day mark "${m}"`); return `<div class="dy"><svg viewBox="0 0 52 52" id="ex${b.i}-d${j}">${M[m]}</svg></div>`; }).join('')}</div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'ticket') {
      body = `<div class="exTk">${b.items.map(it => `<div class="rw" id="ex${b.i}-${k++}">${esc(it.t)}<i></i><b>${esc(it.price)}</b></div>`).join('')}<div class="tt" id="ex${b.i}-c">TOTAL<span id="ex${b.i}-${k++}">${esc(b.total.t)}</span></div></div>`;
    } else if (b.type === 'loupe') {
      body = `<div class="exLp"><svg viewBox="0 0 750 310" preserveAspectRatio="none"><g id="ex${b.i}-gl"><path d="M330 228 L226 296" stroke="#3a2e28" stroke-width="34" stroke-linecap="round"/><path d="M330 228 L226 296" stroke="#c9966a" stroke-width="24" stroke-linecap="round"/><ellipse cx="502" cy="150" rx="236" ry="144" fill="#eaf5f8" stroke="#3a2e28" stroke-width="18"/><ellipse cx="502" cy="150" rx="236" ry="144" fill="none" stroke="#f3c96b" stroke-width="9"/><path d="M322 96 C346 52 400 30 446 28" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/></g></svg>
        <div class="sm"><span id="ex${b.i}-c" style="display:inline-block">${esc(b.small)}</span></div><div class="gl">${b.items.map(it => `<span${it.me ? ' class="me"' : ''} id="ex${b.i}-${k++}">${esc(it.t)}</span>`).join('')}</div></div>`;
    } else if (b.type === 'volume') {
      body = `<div class="exVol"><svg viewBox="-100 -100 200 200">${Array.from({ length: 11 }, (_, j) => `<path class="tkk" d="M0 -78 V-94" transform="rotate(${-135 + j * 27})" stroke="#e3d4c1" stroke-width="9" stroke-linecap="round"/><path class="tkl" d="M0 -78 V-94" transform="rotate(${-135 + j * 27})" stroke="${j > 8 ? '#c8553d' : j > 5 ? '#d9774b' : '#f3c96b'}" stroke-width="9" stroke-linecap="round" opacity="0"/>`).join('')}
        <circle r="62" fill="#d9774b" stroke="#3a2e28" stroke-width="5"/><circle r="46" fill="#e59468"/><g id="ex${b.i}-kn"><circle r="62" fill="none"/><path d="M0 -26 V-52" stroke="#fffaf0" stroke-width="10" stroke-linecap="round"/></g></svg><div><ul style="margin:0">${b.items.map(it => item(b, it, k++)).join('')}</ul>${b.less ? `<div class="ls">${esc(b.less)}<div><i id="ex${b.i}-ls"></i></div></div>` : ''}</div></div>`;
    } else if (b.type === 'piano') {
      const K = [3, 5, 7, 4, 6], bk = [0, 1, 3, 4, 5, 7, 8];
      body = `<div class="exPia"><svg viewBox="0 0 750 216" preserveAspectRatio="none">${Array.from({ length: 10 }, (_, j) => `<rect x="${25 + j * 70}" y="66" width="70" height="146" rx="7" fill="#fffdf6" stroke="#3a2e28" stroke-width="4"/>`).join('')}${b.notes.map((_, j) => `<rect id="ex${b.i}-k${j}" x="${25 + K[j] * 70}" y="66" width="70" height="146" rx="7" fill="#f3c96b" stroke="#3a2e28" stroke-width="4"/>`).join('')}${bk.map(j => `<rect x="${75 + j * 70}" y="66" width="40" height="88" rx="5" fill="#3a2e28"/>`).join('')}
        ${b.notes.map((_, j) => { const x = 60 + K[j] * 70; return `<g id="ex${b.i}-n${j}"><ellipse cx="${x - 6}" cy="46" rx="13" ry="10" fill="#b8552a" transform="rotate(-18 ${x - 6} 46)"/><path d="M${x + 6} 43 V2 C${x + 10} 14 ${x + 26} 14 ${x + 22} 30" stroke="#b8552a" stroke-width="6" fill="none" stroke-linecap="round"/></g>`; }).join('')}</svg></div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'polaroid') {
      body = `<div class="exPol">${b.items.map(it => { const id = `ex${b.i}-${k++}`; return `<div class="ph${it.me ? ' me' : ''}" id="${id}"><div class="im">${icon(it.ic, 124)}<div class="dv" id="${id}d"></div></div>${esc(it.t)}</div>`; }).join('')}</div>`;
    } else if (b.type === 'menu') {
      body = `<div class="exMenu"><div class="ca"><h4>${esc(b.title || 'Menu')}</h4>${b.items.map(it => `<div class="rw" id="ex${b.i}-${k++}">${esc(it.t)}${it.price ? `<i></i><b>${esc(it.price)}</b>` : ''}</div>`).join('')}</div><div class="of" id="ex${b.i}-${k++}"><small>${esc(b.off.lab || 'pas sur le menu')}</small>${esc(b.off.t)}</div></div>`;
    } else if (b.type === 'echappee') {
      const wn = (x0, n, col) => Array.from({ length: n * 3 }, (_, j) => `<rect x="${x0 + (j % n) * 62}" y="${24 + Math.floor(j / n) * 56}" width="28" height="36" rx="3" fill="${col}" stroke="#3a2e28" stroke-width="2.5"/>`).join('');
      body = `<div class="exEch"><svg viewBox="0 0 750 236" preserveAspectRatio="none"><rect width="750" height="236" fill="#cfe6f2"/><circle cx="410" cy="36" r="19" fill="#f3c96b"/><path d="M250 92 C300 76 340 86 380 78 C430 70 470 84 510 82 V110 H250Z" fill="#a9c0a4"/><rect y="106" width="750" height="80" fill="#5fa3c7"/><g id="ex${b.i}-sp" stroke="#fffaf0" stroke-width="5" stroke-linecap="round">${[[300, 122], [352, 136], [404, 120], [330, 154], [386, 160], [440, 142], [424, 170], [296, 170]].map(([x, y]) => `<path d="M${x} ${y} h26"/>`).join('')}</g><g id="ex${b.i}-bo"><path d="M352 130 h44 l-8 13 h-28Z" fill="#b8552a" stroke="#3a2e28" stroke-width="2.5"/><path d="M373 128 V96 L396 124Z" fill="#fffaf0" stroke="#3a2e28" stroke-width="2.5"/></g>
        <g id="ex${b.i}-hl"><path d="M-120 200 V6 H375 V200Z" fill="#e7a08a" stroke="#3a2e28" stroke-width="4"/>${wn(20, 6, '#5b7398')}</g><g id="ex${b.i}-hr"><path d="M870 200 V-6 H375 V200Z" fill="#f3dcae" stroke="#3a2e28" stroke-width="4"/>${wn(404, 6, '#7c9aa0')}</g>
        <rect y="186" width="750" height="50" fill="#d8cbb6"/><path d="M0 187 H750" stroke="#3a2e28" stroke-width="4"/><g id="ex${b.i}-wk"><g id="ex${b.i}-wi" stroke="#3a2e28" stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="lgA" d="M0 192 V222" stroke-width="7"/><path class="lgB" d="M0 192 V222" stroke-width="7"/><path d="M0 164 V194" stroke="#4f7f86" stroke-width="21"/><circle cy="142" r="12" fill="#f2d3b8" stroke-width="3"/><path d="M-12 141 C-14 124 14 124 12 139 M-12 140 q-6 8 -3 16" stroke="#6b4a34" stroke-width="7"/></g></g></svg></div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'vocal') {
      const H = j => 14 + Math.abs(Math.sin(j * 1.7) * 30 + Math.sin(j * .63 + 1) * 28), bars = c => Array.from({ length: 40 }, (_, j) => { const h = Math.min(70, H(j)); return `<path d="M${7 + j * 15} ${39 - h / 2} V${39 + h / 2}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`; }).join('');
      body = `<div class="exVoc" id="ex${b.i}-c"><svg class="pl" viewBox="-40 -40 80 80"><circle r="37" fill="#4f7f86" stroke="#3a2e28" stroke-width="4"/><path d="M-11 -17 L19 0 L-11 17Z" fill="#fffaf0"/></svg><svg class="wv" viewBox="0 0 600 78" preserveAspectRatio="none">${bars('#a9c4a6')}<g id="ex${b.i}-pg">${bars('#b8552a')}</g></svg><div class="mt"><span>${esc(b.who)}</span><span>${esc(b.dur)}</span></div></div><ul>${b.items.map(it => item(b, it, k++)).join('')}</ul>`;
    } else if (b.type === 'table') {
      const n = b.items.length, w = 100 / n;
      body = `<div class="exTab"><svg viewBox="0 0 750 270" preserveAspectRatio="none"><path d="M70 176 L46 266 M680 176 L704 266" stroke="#8a5e42" stroke-width="13" stroke-linecap="round" opacity=".55"/><rect x="0" y="152" width="750" height="24" rx="9" fill="#c9966a" stroke="#3a2e28" stroke-width="4"/></svg>${b.items.map((it, j) => { const id = `ex${b.i}-${k++}`; return `<div class="ob" id="${id}" style="left:${j * w}%;width:${w}%">${icon(it.ic, 132)}</div><div class="lb${it.me ? ' me' : ''}" style="left:${j * w}%;width:${w}%"><span id="${id}l">${esc(it.t)}</span></div>`; }).join('')}</div>`;
    } else if (b.type === 'visages') {
      const eye = r => `<circle cx="-18" cy="-10" r="${r}" fill="#3a2e28"/><circle cx="18" cy="-10" r="${r}" fill="#3a2e28"/>`, FC = { wow: ['#f7cf62', `${eye(7.5)}<path d="M-29 -31 q10 -9 19 -3 M29 -31 q-10 -9 -19 -3" fill="none"/><ellipse cy="22" rx="13" ry="16" fill="#8a3a2c"/>`], joie: ['#f3d98f', '<path d="M-26 -8 q8 -11 16 0 M10 -8 q8 -11 16 0" fill="none"/><path d="M-20 14 C-10 32 10 32 20 14" fill="none"/>'], bof: ['#e6dcc6', `${eye(4.5)}<path d="M-15 22 H15" fill="none"/>`], hein: ['#dfe0dc', `${eye(5)}<path d="M-28 -24 H-10 M10 -30 L27 -36" fill="none"/><path d="M-14 26 C-4 14 4 30 16 18" fill="none"/>`] };
      body = `<div class="exVis">${b.items.map(it => { if (!FC[it.mood]) throw new Error(`explain ${b.i}: unknown mood "${it.mood}"`); return `<div id="ex${b.i}-${k++}"><svg viewBox="-62 -62 124 124"><circle r="56" fill="${FC[it.mood][0]}" stroke="#3a2e28" stroke-width="5"/><g stroke="#3a2e28" stroke-width="5" stroke-linecap="round">${FC[it.mood][1]}</g></svg>${esc(it.t)}${it.sub ? `<em>${esc(it.sub)}</em>` : ''}</div>`; }).join('')}</div>`;
    } else if (b.type === 'trou') {
      body = `<div class="exTrou"><span class="st0" id="ex${b.i}-c">${esc(b.start)}</span><div class="bl"><i id="ex${b.i}-cu"></i>${b.items.map(it => `<span id="ex${b.i}-${k++}">${esc(it.t)}</span>`).join('')}</div><div class="hs">${b.items.slice(0, b.open ? undefined : -1).map((it, j) => `<span id="ex${b.i}-h${j}">${esc(it.t)}</span>`).join('')}</div></div>`;
    } else throw new Error(`explain ${b.i}: unknown type "${b.type}"`);
    return `
    <div id="ex${b.i}" class="clip exWrap" data-start="${b.s.toFixed(3)}" data-duration="${(b.e - b.s).toFixed(3)}" data-track-index="5" style="left:${pos.x}px;top:${pos.y}px;width:${pos.w}px">
      <div class="exBoard"><span class="exHead">${esc(b.head)}</span>${body}</div></div>`;
  }).join('');
}

// GSAP code (string, runs inside the composition's IIFE with `tl` in scope)
export function explainJS(boards) {
  const B = boards.map(b => ({ i: b.i, s: +b.s.toFixed(3), e: +b.e.toFixed(3), type: b.type === 'list' && b.plain ? 'plain' : b.type, t: b.itemT.map(x => +x.toFixed(3)),
    open: b.allItems.map(it => !!it.open), me: b.allItems.map(it => !!it.me), ...(b.type === 'tracks' && { fr: b.items.map(it => [it.from, it.to]) }), ...(b.type === 'clock' && { ck: [b.from, b.to].map(x => { const [h, m] = x.split(':').map(Number); return h * 60 + m; }) }), ...(b.type === 'moins' && { lv: b.leave }), ...(b.type === 'tri' && { sd: b.items.map(it => it.to) }), ...(b.type === 'coeur' && { md: b.mode || 'mend' }), ...(b.type === 'rewind' && { bk: b.back || 0, n: b.items.length }), ...(b.type === 'volume' && { vv: b.items.map(it => it.v) }), ...(b.type === 'trou' && { op: b.open ? 1 : 0 }), ...(b.type === 'visages' && { mo: b.items.map(it => it.mood) }), ...(b.dayT && { dy: b.dayT.map(x => +x.toFixed(3)) }), ...(b.toT && { to: [].concat(b.toT).map(x => +x.toFixed(3)) }) }));
  return `
    // ---- explainer boards (radio/tools/explain.mjs) ----
    const EXB=${JSON.stringify(B)};
    const SHOFF=${JSON.stringify(SHARD_OFF)};
    EXB.forEach(b=>{ const P='#ex'+b.i, OUT=()=>{ tl.to(P+' .exBoard',{y:-30,opacity:0,duration:.35,ease:'power2.in'},b.e-.4); };
      tl.fromTo(P+' .exBoard',{y:50,opacity:0,rotation:3},{y:0,opacity:1,rotation:-1,duration:.55,ease:'back.out(1.7)'},b.s);
      tl.fromTo(P+' .exHead',{scale:.6,opacity:0},{scale:1,opacity:1,duration:.35,ease:'back.out(2.5)'},b.s+.25);
      if(b.type==='vs'){ tl.fromTo([P+'-l',P+'-r'],{y:16,opacity:0},{y:0,opacity:1,duration:.4,stagger:.2,ease:'power2.out'},b.s+.4);
        tl.fromTo(P+'-mid',{scale:0,rotation:-30},{scale:1,rotation:0,duration:.45,ease:'back.out(2.5)'},b.s+.7); }
      if(b.type==='phrase') tl.fromTo(P+'-ph',{clipPath:'inset(-15% 100% -20% 0)'},{clipPath:'inset(-15% 0% -20% 0)',duration:.9,ease:'power1.inOut'},b.s+.35);
      if(b.type==='path'){ tl.fromTo(P+'-from',{opacity:0,x:-14},{opacity:1,x:0,duration:.4},b.s+.4);
        tl.fromTo(P+'-ln',{attr:{'stroke-dashoffset':100}},{attr:{'stroke-dashoffset':0},duration:Math.max(1,b.t[b.t.length-1]-b.s),ease:'none'},b.s+.4);
        tl.fromTo(P+'-to',{opacity:0,scale:.7},{opacity:1,scale:1,duration:.45,ease:'back.out(2)',transformOrigin:'0% 50%'},b.to?b.to[0]:b.t[b.t.length-1]+1); }
      const POP=(el,t,o={})=>tl.fromTo(el,{scale:.5,opacity:0},{scale:1,opacity:1,duration:.45,ease:'back.out(2.2)',...o},t);
      const DRAW=(el,t,d)=>{ tl.set(el,{attr:{'stroke-dasharray':'100 100','stroke-dashoffset':100},opacity:0},0); tl.set(el,{opacity:1},t); tl.fromTo(el,{attr:{'stroke-dashoffset':100}},{attr:{'stroke-dashoffset':0},duration:d,ease:'power2.out',immediateRender:false},t); };
      if(b.type==='icons'){ b.t.forEach((t,k)=>{ POP(P+'-'+k,t,{y:0}); tl.fromTo(P+'-'+k+' .ic',{rotation:-8},{rotation:0,duration:.9,ease:'elastic.out(1,.4)',transformOrigin:'50% 80%'},t+.1); }); return OUT(); }
      if(b.type==='talk'){ b.t.forEach((t,k)=>POP(P+'-'+k,t)); return OUT(); }
      if(b.type==='bars'){ b.t.forEach((t,k)=>{ const r=P+'-'+k; tl.fromTo(r,{opacity:0,y:14},{opacity:1,y:0,duration:.35,ease:'power2.out'},t); tl.fromTo(r+' .fi',{scaleX:0},{scaleX:1,duration:1.1,ease:'power2.out'},t+.25); tl.fromTo(r+' .lb',{opacity:0},{opacity:1,duration:.3},t+1); }); return OUT(); }
      if(b.type==='swap'){ b.t.forEach((t,k)=>{ const r=P+'-'+k, u=b.to[k]; tl.fromTo(r,{opacity:0,x:-22},{opacity:1,x:0,duration:.35,ease:'power2.out'},t);
        tl.fromTo(r+' svg',{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% -5% -20% 0)',duration:.45,ease:'power2.out'},u);
        tl.fromTo(r+'a',{opacity:0,x:-16},{opacity:1,x:0,duration:.3},u+.3); tl.fromTo(r+'n',{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% -4% -10% 0)',duration:.7,ease:'power1.inOut'},u+.45); }); return OUT(); }
      if(b.type==='web'){ POP(P+'-c',b.s+.4); b.t.forEach((t,k)=>{ DRAW(P+'-w'+k,t,.5); POP(P+'-'+k,t+.25); }); return OUT(); }
      if(b.type==='loop'){ const n=b.t.length; tl.set(P+'-run',{attr:{'stroke-dasharray':'100 100','stroke-dashoffset':100}},0); b.t.forEach((t,k)=>{ POP(P+'-'+k,t); if(k) tl.to(P+'-run',{attr:{'stroke-dashoffset':100-100*k/n},duration:.6,ease:'power2.inOut'},t-.3); });
        tl.to(P+'-run',{attr:{'stroke-dashoffset':0},duration:.7,ease:'power2.inOut'},b.t[n-1]+.6); tl.fromTo(P+'-c',{rotation:0,opacity:0},{rotation:360,opacity:1,duration:1.2,ease:'power2.inOut'},b.t[n-1]+.6); return OUT(); }
      if(b.type==='balance'){ const bm=P+'-beam'; tl.set(bm,{svgOrigin:'375 66',rotation:0},0); b.t.forEach((t,k)=>POP(P+'-'+k,t)); tl.to(bm,{rotation:-9,duration:.9,ease:'back.out(1.6)'},b.t[0]+.2); tl.to(bm,{rotation:9,duration:1.1,ease:'back.out(1.4)'},b.t[1]+.2); tl.to(bm,{rotation:0,duration:1.6,ease:'elastic.out(1,.45)'},b.t[2]+.1); return OUT(); }
      if(b.type==='flip'){ b.t.forEach((t,k)=>{ const c=P+'-'+k, u=b.to[k]; tl.set(c+'b',{rotationY:-90,opacity:0},0); POP(c,t);
        tl.fromTo(c+'f',{rotationY:0},{rotationY:90,duration:.28,ease:'power2.in',immediateRender:false},u); tl.set(c+'f',{opacity:0},u+.28); tl.set(c+'b',{opacity:1},u+.28);
        tl.fromTo(c+'b',{rotationY:-90},{rotationY:0,duration:.5,ease:'back.out(1.8)',immediateRender:false},u+.28); }); return OUT(); }
      if(b.type==='split'){ const u=b.to[0]; tl.fromTo([P+'-ha',P+'-hb'],{opacity:0,scale:.9},{opacity:1,scale:1,duration:.45,ease:'back.out(1.8)'},b.s+.4);
        tl.fromTo([P+'-ha',P+'-hb'],{y:0},{y:3,duration:.06,yoyo:true,repeat:5,ease:'none',immediateRender:false},u-.4);
        tl.fromTo(P+'-ha',{x:0,rotation:0},{x:-26,rotation:-3,duration:.55,ease:'back.out(1.6)',immediateRender:false},u); tl.fromTo(P+'-hb',{x:0,rotation:0},{x:26,rotation:3,duration:.55,ease:'back.out(1.6)',immediateRender:false},u);
        b.t.forEach((t,k)=>POP(P+'-'+k,t)); return OUT(); }
      if(b.type==='curve'){ b.t.forEach((t,k)=>{ DRAW(P+'-w'+k,t,2.2); POP(P+'-'+k,t+1.5,{transformOrigin:'0% 50%'}); }); return OUT(); }
      if(b.type==='tracks'){ b.t.forEach((t,k)=>{ const r=P+'-'+k, u=b.to[k], w=document.querySelector(r+' .ln').offsetWidth||760, dx=-(b.fr[k][1]-b.fr[k][0])*w, D=2.4;
        tl.fromTo(r,{opacity:0,y:14},{opacity:1,y:0,duration:.35,ease:'power2.out'},t); tl.set(r+' .rn',{x:dx},0); tl.set(r+' .tr',{scaleX:0},0);
        tl.fromTo(r+' .rn',{x:dx},{x:0,duration:D,ease:'power1.inOut',immediateRender:false},u); tl.fromTo(r+' .tr',{scaleX:0},{scaleX:1,duration:D,ease:'power1.inOut',immediateRender:false},u);
        tl.fromTo(r+' .rn svg',{y:0},{y:-7,duration:.16,yoyo:true,repeat:13,ease:'sine.out',immediateRender:false},u);
        ['A','B'].forEach((q,i)=>{ tl.set(r+' .lg'+q,{svgOrigin:'-2 8'},0); tl.fromTo(r+' .lg'+q,{rotation:0},{rotation:i?-50:50,duration:.16,yoyo:true,repeat:13,ease:'sine.inOut',immediateRender:false},u); }); }); return OUT(); }
      if(b.type==='fork'){ POP(P+'-c',b.s+.4); b.t.forEach((t,k)=>{ DRAW(P+'-w'+k,t,.8); POP(P+'-'+k,t+.5,{transformOrigin:k?'0% 100%':'100% 100%'}); }); return OUT(); }
      if(b.type==='letter'){ const u=b.to[0]; POP(P+'-c',b.s+.4); tl.set(P+'-n',{opacity:0,y:-90},0); tl.fromTo(P+'-o',{rotation:-5},{rotation:5,duration:.12,yoyo:true,repeat:5,ease:'sine.inOut',immediateRender:false},u-.75);
        tl.fromTo(P+'-o',{y:0,opacity:1},{y:80,opacity:0,duration:.4,ease:'power2.in',immediateRender:false},u); tl.fromTo(P+'-n',{y:-90,opacity:0},{y:0,opacity:1,duration:.55,ease:'back.out(1.8)',immediateRender:false},u+.3); }
      if(b.type==='chat'){ b.t.forEach((t,k)=>POP(P+'-'+k,t)); return OUT(); }
      if(b.type==='echo'){ POP(P+'-0',b.t[0]); DRAW(P+'-w0',Math.max(b.t[0]+.5,b.t[1]-.9),.9); POP(P+'-1',b.t[1]); POP(P+'-2',b.t[2]); return OUT(); }
      if(b.type==='rewind'){ const u=b.to[0], st=750/b.n, n=b.n, h=P+'-hd', ra=P+'-ra', rb=P+'-rb'; tl.set(ra,{svgOrigin:'92 72'},0); tl.set(rb,{svgOrigin:'208 72'},0); tl.set(h,{x:0},0);
        for(let k=0;k<n;k++){ POP(P+'-'+k,b.t[k]); if(k) tl.to(h,{x:st*k,duration:Math.min(.7,Math.max(.2,b.t[k]-b.t[k-1]-.05)),ease:'power1.inOut'},Math.max(b.t[k-1]+.02,b.t[k]-.7)); }
        tl.fromTo([ra,rb],{rotation:0},{rotation:Math.round((u-b.s)*90),duration:u-b.s-.05,ease:'none'},b.s); tl.to([ra,rb],{rotation:'-=1080',duration:1.5,ease:'power2.inOut'},u); tl.to(h,{x:st*b.bk,duration:1.5,ease:'power2.inOut'},u);
        for(let k=b.bk+1;k<n;k++) tl.to(P+'-'+k,{opacity:.3,duration:.4},u+1); tl.fromTo(P+'-'+b.bk,{color:'#3a2e28'},{color:'#b8552a',duration:.4,immediateRender:false},u+1.4); POP(P+'-'+n,b.t[n]); return OUT(); }
      if(b.type==='domino'){ const n=b.t.length, gap=document.querySelector(P+' .exDom').offsetWidth/n||150, A=Math.min(62,Math.asin(Math.min(.95,(gap-44)/170))*180/Math.PI+8);
        for(let k=0;k<n;k++){ tl.set(P+'-t'+k,{transformOrigin:'100% 100%'},0); tl.fromTo(P+'-t'+k,{y:-30,opacity:0},{y:0,opacity:1,duration:.35,ease:'bounce.out'},b.s+.4+k*.12); }
        b.t.forEach((t,k)=>{ tl.fromTo(P+'-'+k,{opacity:0},{opacity:1,duration:.3},t); if(k<n-1) tl.fromTo(P+'-t'+k,{rotation:0},{rotation:A,duration:.5,ease:'power2.in',immediateRender:false},Math.max(t+.2,b.t[k+1]-.45));
          else { tl.fromTo(P+'-t'+k,{scale:1},{scale:1.14,duration:.3,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},t+.1); } }); return OUT(); }
      if(b.type==='clock'){ const [A,Z]=b.ck, u=b.to[0], D=Math.min(2.6,Math.max(1.2,b.e-u-1)); [['-hm',6],['-hh',.5]].forEach(([h,q])=>{ tl.set(P+h,{svgOrigin:'0 0',rotation:A*q},0); tl.fromTo(P+h,{rotation:A*q},{rotation:Z*q,duration:D,ease:'power2.inOut',immediateRender:false},u); });
        const R=36, a0=(A%60)*6, da=Math.min(359.9,(Z-A)*6), pt=a=>{ const r=(a-90)*Math.PI/180; return (Math.cos(r)*R).toFixed(2)+' '+(Math.sin(r)*R).toFixed(2); }; document.querySelector(P+'-arc').setAttribute('d','M'+pt(a0)+' A'+R+' '+R+' 0 '+(da>180?1:0)+' 1 '+pt(a0+da));
        tl.set(P+'-arc',{attr:{'stroke-dasharray':'100 100','stroke-dashoffset':100},opacity:0},0); tl.set(P+'-arc',{opacity:.75},u); tl.fromTo(P+'-arc',{attr:{'stroke-dashoffset':100}},{attr:{'stroke-dashoffset':0},duration:D,ease:'power2.inOut',immediateRender:false},u); POP(P+'-hr',u+D-.2,{transformOrigin:'50% 50%'}); }
      if(b.type==='moins'){ const n=b.t.length-1, u=b.to[0], el=P+'-'+b.lv; for(let k=0;k<n;k++) POP(P+'-'+k,b.t[k]);
        tl.set(P+'-hole',{opacity:0},0); tl.fromTo(el,{y:0,x:0,rotation:0,opacity:1},{y:-46,x:36,rotation:16,opacity:0,duration:.9,ease:'power2.in',immediateRender:false},u); tl.fromTo(P+'-hole',{opacity:0},{opacity:1,duration:.5,immediateRender:false},u+.6);
        const f=P+'-'+n; tl.fromTo(f,{y:16,opacity:0},{y:0,opacity:1,duration:.4,ease:'power2.out'},b.t[n]); tl.fromTo(f+' .hl',{scaleX:0},{scaleX:1,duration:.5,ease:'power2.out'},b.t[n]+.4); return OUT(); }
      if(b.type==='sms'){ b.t.forEach((t,k)=>{ const c=P+'-'+k, u=Math.max(b.s+.45,t-.75); POP(c,u); tl.set(c+'t',{opacity:0},0); q(c+'d i').forEach((d,j)=>tl.fromTo(d,{y:0},{y:-8,duration:.18,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},u+.05+j*.1)); tl.to(c+'d',{opacity:0,duration:.1},Math.max(t,u+.5)); tl.fromTo(c+'t',{opacity:0},{opacity:1,duration:.25,immediateRender:false},Math.max(t,u+.5)+.08); });
        if(q(P+'-c').length) POP(P+'-c',b.t[b.t.length-1]+.8,{transformOrigin:'100% 50%'}); return OUT(); }
      if(b.type==='tri'){ tl.fromTo([P+'-l',P+'-r'],{opacity:0,y:10},{opacity:1,y:0,duration:.4,stagger:.15},b.s+.4); const w=document.querySelector(P+' .exTri').offsetWidth||750;
        b.t.forEach((t,k)=>{ const c=P+'-'+k, d=b.sd[k], dx=b.sd.slice(0,k).includes('m')?0:d==='l'?w*.28:d==='r'?-w*.28:0; tl.fromTo(c,{scale:.4,opacity:0,x:dx,y:d==='m'?0:-90},{scale:1,opacity:1,duration:.4,ease:'back.out(2)'},t);
          if(d==='m') tl.fromTo(c,{rotation:-4,x:-14},{rotation:4,x:14,duration:.8,yoyo:true,repeat:Math.max(1,Math.floor((b.e-t-1)/.8)),ease:'sine.inOut',immediateRender:false},t+.45);
          else { tl.to(c,{x:0,duration:.75,ease:'power1.inOut'},t+.6); tl.to(c,{y:0,duration:.75,ease:'bounce.out'},t+.75); } }); return OUT(); }
      if(b.type==='frise'){ const n=document.querySelectorAll(P+' .dt').length; DRAW(P+'-ln',b.s+.4,1.1); b.t.forEach((t,k)=>{ if(k<n){ POP(P+'-'+k+'p',t); tl.fromTo(P+'-'+k,{opacity:0,y:-12},{opacity:1,y:0,duration:.35,ease:'power2.out'},t+.15); } else { DRAW(P+'-w0',t,1); POP(P+'-'+k,t+.5); } }); return OUT(); }
      if(b.type==='iceberg'){ const u=Math.max(b.s+.9,b.t[1]-.6); tl.fromTo(P+'-wv',{x:0},{x:40,duration:1.6,repeat:Math.max(1,Math.ceil((b.e-b.s)/1.6)-1),ease:'none',immediateRender:false},b.s); tl.fromTo(P+'-tip',{y:60,opacity:0},{y:0,opacity:1,duration:.7,ease:'back.out(1.5)'},b.s+.35);
        tl.fromTo(P+'-un',{opacity:.12},{opacity:1,duration:1.1,ease:'sine.inOut'},u); b.t.forEach((t,k)=>k?tl.fromTo(P+'-'+k,{opacity:0,y:26},{opacity:1,y:0,duration:.7,ease:'sine.out'},t):POP(P+'-0',t)); return OUT(); }
      if(b.type==='coeur'){ const H=k=>P+'-h'+k, off=k=>({x:SHOFF[k][0],y:SHOFF[k][1],rotation:SHOFF[k][2]}), Z={x:0,y:0,rotation:0}, u=b.to[0], n=b.t.length; for(let k=0;k<3;k++) tl.set(H('s'+k),{opacity:0},0); [0,1,2,3].forEach(k=>tl.set(H(k),{svgOrigin:'0 0'},0));
        tl.fromTo(P+' .exHeart>svg',{scale:.6,opacity:0,transformOrigin:'50% 50%'},{scale:1,opacity:1,duration:.5,ease:'back.out(1.8)'},b.s+.35);
        if(b.md==='break'){ tl.fromTo(P+' .exHeart>svg',{x:-3},{x:3,duration:.06,yoyo:true,repeat:7,ease:'none',immediateRender:false},u-.5); tl.set(P+' .exHeart>svg',{x:0},u); [0,1,2,3].forEach(k=>tl.fromTo(H(k),Z,{...off(k),duration:.7,ease:'back.out(1.6)',immediateRender:false},u)); }
        else { [0,1,2,3].forEach(k=>{ tl.set(H(k),off(k),0); tl.fromTo(H(k),off(k),{...Z,duration:.9,ease:'power2.inOut',immediateRender:false},(n===4?b.t[k]:n===3?b.t[Math.max(0,k-1)]:b.t[k>1?1:0])); }); [0,1,2].forEach(k=>DRAW(H('s'+k),u+k*.35,.8)); tl.fromTo(P+' .exHeart>svg',{scale:1},{scale:1.08,transformOrigin:'50% 50%',duration:.32,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:false},u+1.4); }
        b.t.forEach((t,k)=>POP(P+'-'+k,t+.15)); return OUT(); }
      const UP=(el,t)=>tl.fromTo(el,{y:16,opacity:0},{y:0,opacity:1,duration:.4,ease:'power2.out'},t);
      if(b.type==='ticket'){ const n=b.t.length-1; tl.fromTo(P+' .exTk',{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:1,ease:'steps(9)'},b.s+.35); for(let k=0;k<n;k++){ tl.fromTo(P+'-'+k,{clipPath:'inset(-20% 100% -20% 0)'},{clipPath:'inset(-20% 0% -20% 0)',duration:.75,ease:'steps(10)'},b.t[k]); }
        tl.fromTo(P+'-'+n,{scale:2.4,opacity:0,rotation:8},{scale:1,opacity:1,rotation:-3,duration:.38,ease:'power3.in'},b.t[n]); tl.fromTo(P+' .exTk',{y:0},{y:5,duration:.07,yoyo:true,repeat:1,ease:'none',immediateRender:false},b.t[n]+.38); return OUT(); }
      if(b.type==='loupe'){ POP(P+'-c',b.s+.4); tl.set(P+'-gl',{svgOrigin:'226 296',opacity:0},0); tl.fromTo(P+'-gl',{scale:.25,rotation:-38,opacity:0},{scale:1,rotation:0,opacity:1,duration:.9,ease:'back.out(1.4)',immediateRender:false},Math.max(b.s+.7,b.t[0]-.95)); tl.fromTo(P+'-gl',{y:0},{y:-5,duration:1.4,yoyo:true,repeat:Math.max(1,Math.floor((b.e-b.t[0])/1.4)-1),ease:'sine.inOut',immediateRender:false},b.t[0]+.4); b.t.forEach((t,k)=>POP(P+'-'+k,t)); return OUT(); }
      if(b.type==='volume'){ const lit=q(P+' .tkl'), kn=P+'-kn'; tl.set(kn,{svgOrigin:'0 0',rotation:-135},0); if(q(P+'-ls').length) tl.set(P+'-ls',{scaleX:1},0); let p=0; b.t.forEach((t,k)=>{ const v=b.vv[k]; tl.fromTo(kn,{rotation:-135+270*p},{rotation:-135+270*v,duration:.9,ease:'power2.inOut',immediateRender:false},t);
          lit.forEach((el,j)=>{ const f=j/10, on=f<=v+.001, was=k>0&&f<=p+.001; if(on!==was) tl.set(el,{opacity:on?1:0},t+.1+.8*(v===p?0:Math.min(1,Math.abs((f-p)/(v-p))))); }); if(q(P+'-ls').length) tl.fromTo(P+'-ls',{scaleX:1-p*.94},{scaleX:1-v*.94,duration:.9,ease:'power2.inOut',immediateRender:false},t); p=v; }); }
      if(b.type==='piano'){ b.to.forEach((t,k)=>{ tl.set([P+'-k'+k,P+'-n'+k],{opacity:0},0); tl.set(P+'-k'+k,{opacity:1},t); tl.to(P+'-k'+k,{opacity:.28,duration:.9,ease:'power1.out'},t+.25); tl.fromTo(P+'-n'+k,{y:46,opacity:0},{y:0,opacity:1,duration:.55,ease:'back.out(2)',immediateRender:false},t); tl.fromTo(P+'-n'+k,{rotation:0,transformOrigin:'50% 100%'},{rotation:9,duration:.9,yoyo:true,repeat:Math.max(1,Math.floor((b.e-t-1)/.9)-1),ease:'sine.inOut',immediateRender:false},t+.6); }); }
      if(b.type==='polaroid'){ b.t.forEach((t,k)=>{ const c=P+'-'+k, r=[-4,3,-2.5][k%3]; tl.fromTo(c,{y:-70,opacity:0,rotation:r*4},{y:0,opacity:1,rotation:r,duration:.55,ease:'back.out(1.5)'},t); tl.fromTo(c+'d',{opacity:1},{opacity:0,duration:1.5,ease:'sine.inOut'},t+.35); }); return OUT(); }
      if(b.type==='menu'){ const n=b.t.length-1; for(let k=0;k<n;k++) UP(P+'-'+k,b.t[k]); tl.fromTo(P+'-'+n,{scale:1.7,opacity:0,rotation:14},{scale:1,opacity:1,rotation:3,duration:.45,ease:'back.out(1.6)'},b.t[n]); return OUT(); }
      if(b.type==='echappee'){ const [o,z]=b.to, W=P+'-wk', D=(a,e)=>Math.max(.4,e-a), legs=(a,e)=>['A','B'].forEach((g,i)=>tl.fromTo(P+' .lg'+g,{rotation:i?-22:22},{rotation:i?22:-22,duration:.36,yoyo:true,repeat:Math.max(1,2*Math.floor((e-a)/.72)-1),ease:'sine.inOut',immediateRender:false},a));
        ['A','B'].forEach(g=>tl.set(P+' .lg'+g,{svgOrigin:'0 192'},0)); tl.set(W,{x:70},0); tl.fromTo(W,{x:70},{x:375,duration:D(b.s+.5,o+.3),ease:'none',immediateRender:false},b.s+.5); legs(b.s+.5,o+.3);
        [['-hl',-116],['-hr',116]].forEach(([h,dx])=>{ tl.set(P+h,{x:0},0); tl.fromTo(P+h,{x:0},{x:dx,duration:1.1,ease:'power2.inOut',immediateRender:false},o); if(z<b.e-.5) tl.fromTo(P+h,{x:dx},{x:0,duration:.9,ease:'power2.inOut',immediateRender:false},z); });
        tl.fromTo(P+'-bo',{x:-90},{x:60,duration:Math.max(2,b.e-o),ease:'none',immediateRender:false},o); q(P+'-sp path').forEach((el,j)=>tl.fromTo(el,{opacity:1},{opacity:.15,duration:.45+.07*(j%4),yoyo:true,repeat:Math.max(1,Math.floor((b.e-o)/.7)),ease:'sine.inOut',immediateRender:false},o+j*.1));
        if(z<b.e-.5){ const e=b.e-.4; tl.fromTo(W,{x:375},{x:375+Math.min(300,(e-z)*110),duration:e-z,ease:'none',immediateRender:false},z); legs(z,e); } }
      if(b.type==='vocal'){ POP(P+'-c',b.s+.35); tl.fromTo(P+'-pg',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:Math.max(1.5,b.e-b.s-1.7),ease:'none'},b.s+.8); tl.fromTo(P+' .pl',{scale:1},{scale:1.09,duration:.5,yoyo:true,repeat:Math.max(1,2*Math.floor((b.e-b.s-2)/1)-1),ease:'sine.inOut',transformOrigin:'50% 50%',immediateRender:false},b.s+.9); }
      if(b.type==='table'){ b.t.forEach((t,k)=>{ const c=P+'-'+k; tl.fromTo(c,{y:-150,opacity:0,rotation:k%2?7:-7},{y:0,opacity:1,rotation:0,duration:.65,ease:'bounce.out'},t); UP(c+'l',t+.3); }); return OUT(); }
      if(b.type==='visages'){ b.t.forEach((t,k)=>{ const c=P+'-'+k, m=b.mo[k]; POP(c,t); if(m==='wow') tl.fromTo(c+' svg',{y:0},{y:-14,duration:.22,yoyo:true,repeat:3,ease:'sine.out',immediateRender:false},t+.4); if(m==='hein') tl.fromTo(c+' svg',{rotation:0},{rotation:-10,duration:.5,yoyo:true,repeat:3,ease:'sine.inOut',transformOrigin:'50% 80%',immediateRender:false},t+.4); }); return OUT(); }
      if(b.type==='trou'){ const n=b.t.length, cu=P+'-cu', blink=(a,e)=>{ if(e-a>.5) tl.fromTo(cu,{opacity:1},{opacity:0,duration:.42,yoyo:true,repeat:Math.max(1,2*Math.floor((e-a)/.84)-1),ease:'steps(1)',immediateRender:false},a); };
        tl.fromTo(P+'-c',{clipPath:'inset(-15% 100% -20% 0)'},{clipPath:'inset(-15% 0% -20% 0)',duration:.8,ease:'power1.inOut'},b.s+.35); blink(b.s+.6,b.t[0]-.05);
        b.t.forEach((t,k)=>{ const c=P+'-'+k, z=k<n-1?b.t[k+1]-.3:b.op?b.to[0]:0; tl.set(cu,{opacity:0},t-.02); tl.fromTo(c,{clipPath:'inset(-20% 100% -30% 0)',opacity:1},{clipPath:'inset(-20% 0% -30% 0)',duration:.6,ease:'none'},t); if(z){ tl.fromTo(c,{y:0,opacity:1},{y:34,opacity:0,duration:.28,ease:'power2.in',immediateRender:false},z); POP(P+'-h'+k,z+.15); } });
        if(b.op){ tl.set(cu,{opacity:1},b.to[0]+.35); blink(b.to[0]+.4,b.e-.45); } return OUT(); }
      if(b.type==='days') b.dy.forEach((t,k)=>POP(P+'-d'+k,t,{transformOrigin:'50% 50%'}));
      if(b.type==='door'){ tl.set(P+'-leaf',{svgOrigin:'12 136',scaleX:1},0); tl.fromTo(P+'-leaf',{scaleX:1,skewY:0},{scaleX:.2,skewY:-6,duration:1.4,ease:'power2.inOut',immediateRender:false},b.to[0]); tl.set(P+'-sun',{svgOrigin:'95 112'},0); tl.fromTo(P+'-sun',{rotation:0},{rotation:45,duration:Math.max(1,b.e-b.to[0]),ease:'none',immediateRender:false},b.to[0]); }
      b.t.forEach((t,k)=>{ const it=P+'-'+k;
        tl.fromTo(it,{x:-22,opacity:0},{x:0,opacity:1,duration:.35,ease:'power2.out'},t);
        if(b.type==='list'&&!b.open[k]) tl.fromTo(it+' .exTick',{attr:{'stroke-dasharray':40,'stroke-dashoffset':40}},{attr:{'stroke-dashoffset':0},duration:.35,ease:'power2.out'},t+.45);
        if(b.open[k]) tl.fromTo(it+' .q',{rotation:0},{rotation:14,duration:.25,yoyo:true,repeat:3,ease:'sine.inOut'},t+.5);
        if(b.me[k]) tl.fromTo(it+' .hl',{scaleX:0},{scaleX:1,duration:.5,ease:'power2.out'},t+.4); });
      OUT(); });`;
}

// resolve chunk indices → times. chunks: [{ show, hide, s }]
export function planBoards(list, chunks) {
  return (list || []).map((b, i) => {
    const c0 = chunks[b.at], c1 = chunks[b.end ?? b.at];
    if (!c0 || !c1) throw new Error(`explain ${i}: chunk ${b.at}…${b.end} out of range`);
    const s = c0.show, e = c1.hide;
    // chunk index → time; 92.5 = halfway through chunk 92 (several ideas in one line)
    const at = c => { const k = Math.floor(c), x = chunks[k]; if (!x) throw new Error(`explain ${i}: chunk ${c} out of range`); return x.s + (c - k) * (x.hide - x.s); };
    const allItems = b.type === 'ticket' ? [...b.items, b.total] : b.type === 'menu' ? [...b.items, b.off] : b.type === 'moins' ? [...b.items, b.foot] : b.type === 'frise' && b.gap ? [...b.items, b.gap] : b.type === 'iceberg' ? [b.top, ...b.items] : b.type === 'split' || b.type === 'fork' ? [b.left, b.right] : b.type === 'balance' ? [b.left, b.right, b.mid] : b.type === 'echo' ? [b.left, b.right, b.note] : b.type === 'rewind' ? [...b.items, b.fact] : b.type === 'vs' ? [...(b.left.items || []), ...(b.right.items || [])] : b.items;
    const n = allItems.length;
    const itemT = allItems.map((it, k) => it.at !== undefined ? Math.max(s + 0.9 + k * 0.25, at(it.at)) : s + 1 + (e - s - 2) * 0.6 * k / Math.max(1, n - 1));
    itemT.forEach((t, k) => { if (t > e - 1) console.warn(`warning: explain ${i} item ${k} appears ${(e - t).toFixed(1)} s before the board closes`); });
    // second moments: path → `to`, door → opening, swap → each new idea
    const dayT = b.type === 'days' ? b.marks.split(/\s+/).map((_, j, a) => { const d0 = b.markAt !== undefined ? Math.max(s + .7, at(b.markAt)) : s + .7, d1 = b.markEnd !== undefined ? at(b.markEnd) : Math.min(e - 1.5, d0 + a.length * .3); return d0 + (d1 - d0) * j / Math.max(1, a.length - 1); }) : undefined;
    const toT = b.type === 'piano' ? b.notes.map((x, k) => Math.max(s + .8 + k * .3, at(x))) : b.type === 'echappee' ? [Math.max(s + 1.2, at(b.openAt)), b.closeAt !== undefined ? at(b.closeAt) : e] : b.type === 'trou' && b.open ? Math.max(itemT.at(-1) + 1.4, b.openAt !== undefined ? at(b.openAt) : 0) : b.type === 'clock' ? Math.max(s + .8, b.turnAt !== undefined ? at(b.turnAt) : s + .8) : b.type === 'moins' ? Math.max(itemT[b.items.length - 1] + .7, at(b.leaveAt))
      : b.type === 'coeur' ? (b.mode === 'break' ? Math.max(s + 1.3, at(b.breakAt)) : Math.max(itemT.at(-1) + 1, b.toAt !== undefined ? at(b.toAt) : 0)) : b.type === 'flip' || b.type === 'tracks' ? b.items.map((it, k) => Math.max(itemT[k] + 0.7, it.toAt !== undefined ? at(it.toAt) : itemT[k] + 1.1))
      : b.type === 'split' ? Math.min(itemT[0] - 0.1, b.tearAt !== undefined ? Math.max(s + 1.4, at(b.tearAt)) : itemT[0] - 0.3) : b.type === 'swap' ? b.items.map((it, k) => Math.max(itemT[k] + 0.8, it.toAt !== undefined ? at(it.toAt) : itemT[k] + 1.6))
      : b.type === 'letter' ? Math.max(s + 1.6, b.swapAt !== undefined ? at(b.swapAt) : s + 2) : b.type === 'rewind' ? Math.max(itemT[b.items.length - 1] + 0.8, b.backAt !== undefined ? at(b.backAt) : 0)
      : b.type === 'door' ? Math.max(s + 1, b.openAt !== undefined ? at(b.openAt) : s + 1.2) : b.type === 'path' && b.toAt !== undefined ? Math.max(itemT.at(-1) + 0.5, at(b.toAt)) : undefined;
    return { ...b, i, s, e, itemT, allItems, ...(dayT && { dayT }), ...(toT !== undefined && { toT }) };
  });
}
