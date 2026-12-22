// Cozy French Radio — explainer boards ("animation giải thích"), reusable in any episode.
// A board is a small paper card that pops up in the text column of a split scene (Léa on one side, text on the other)
// while Léa explains something; its items appear one by one in sync with what she says.
//
// episode.json → "explain": [ { at, end, type, head, … } ]   (copied from work/plan.json by tools/assemble.mjs)
//   at / end   — subtitle chunk indices: the board shows from chunk `at` until chunk `end` is over
//   head       — small label on top of the card
//   items      — [{ t, at?, open?, me? }]: t = text (handwritten), at = chunk index where it appears (default: spread out)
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
//   ic = a key of KICON in cozy-ep01/tools/story.mjs (shared with the main channel)
// Placement: scene.ex = { x, y, w } in radio/scenes.mjs (default: under the kinetic text column, y 640).
// While a board is up, the kinetic subtitles of those chunks are capped at 54 px so they stay above it.
// All motion is seek-safe GSAP (no repeat:-1, no randomness).

import { KICON } from '../../cozy-ep01/tools/story.mjs';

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
    } else if (b.type === 'door') {
      body = `<div class="exDoor"><svg viewBox="0 0 190 270"><rect x="12" y="8" width="166" height="256" fill="#ffe9b0"/><g id="ex${b.i}-sun"><circle cx="95" cy="112" r="30" fill="#f3c96b"/>${Array.from({ length: 8 }, (_, j) => `<path d="M95 70 V54" transform="rotate(${j * 45} 95 112)" stroke="#e2a53f" stroke-width="6" stroke-linecap="round"/>`).join('')}</g><path d="M12 264 C50 200 140 200 178 264Z" fill="#8fb585"/>
        <g id="ex${b.i}-leaf"><rect x="12" y="8" width="166" height="256" fill="#4f7f86" stroke="#38606a" stroke-width="4"/><rect x="32" y="28" width="126" height="92" rx="6" fill="#5f9098"/><rect x="32" y="150" width="126" height="92" rx="6" fill="#5f9098"/><circle cx="160" cy="136" r="8" fill="#f3c96b"/><text x="95" y="86" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="36" fill="#fffaf0">${esc(b.label)}</text></g>
        <path d="M8 266 V4 H182 V266" fill="none" stroke="#3a2e28" stroke-width="8" stroke-linejoin="round"/></svg><ul style="margin:0">${b.items.map(it => item(b, it, k++)).join('')}</ul></div>`;
    } else throw new Error(`explain ${b.i}: unknown type "${b.type}"`);
    return `
    <div id="ex${b.i}" class="clip exWrap" data-start="${b.s.toFixed(3)}" data-duration="${(b.e - b.s).toFixed(3)}" data-track-index="5" style="left:${pos.x}px;top:${pos.y}px;width:${pos.w}px">
      <div class="exBoard"><span class="exHead">${esc(b.head)}</span>${body}</div></div>`;
  }).join('');
}

// GSAP code (string, runs inside the composition's IIFE with `tl` in scope)
export function explainJS(boards) {
  const B = boards.map(b => ({ i: b.i, s: +b.s.toFixed(3), e: +b.e.toFixed(3), type: b.type === 'list' && b.plain ? 'plain' : b.type, t: b.itemT.map(x => +x.toFixed(3)),
    open: b.allItems.map(it => !!it.open), me: b.allItems.map(it => !!it.me), ...(b.toT && { to: [].concat(b.toT).map(x => +x.toFixed(3)) }) }));
  return `
    // ---- explainer boards (radio/tools/explain.mjs) ----
    const EXB=${JSON.stringify(B)};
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
    const allItems = b.type === 'balance' ? [b.left, b.right, b.mid] : b.type === 'vs' ? [...(b.left.items || []), ...(b.right.items || [])] : b.items;
    const n = allItems.length;
    const itemT = allItems.map((it, k) => it.at !== undefined ? Math.max(s + 0.9 + k * 0.25, chunks[it.at].s) : s + 1 + (e - s - 2) * 0.6 * k / Math.max(1, n - 1));
    itemT.forEach((t, k) => { if (t > e - 1) console.warn(`warning: explain ${i} item ${k} appears ${(e - t).toFixed(1)} s before the board closes`); });
    // second moments: path → `to`, door → opening, swap → each new idea
    const at = c => { if (!chunks[c]) throw new Error(`explain ${i}: chunk ${c} out of range`); return chunks[c].s; };
    const toT = b.type === 'swap' ? b.items.map((it, k) => Math.max(itemT[k] + 0.8, it.toAt !== undefined ? at(it.toAt) : itemT[k] + 1.6))
      : b.type === 'door' ? Math.max(s + 1, b.openAt !== undefined ? at(b.openAt) : s + 1.2) : b.type === 'path' && b.toAt !== undefined ? Math.max(itemT.at(-1) + 0.5, at(b.toAt)) : undefined;
    return { ...b, i, s, e, itemT, allItems, ...(toT !== undefined && { toT }) };
  });
}
