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
//     path    — a climbing path from `from` (bottom) to `to` (top), items are the steps on the way
// Placement: scene.ex = { x, y, w } in radio/scenes.mjs (default: under the kinetic text column, y 640).
// While a board is up, the kinetic subtitles of those chunks are capped at 54 px so they stay above it.
// All motion is seek-safe GSAP (no repeat:-1, no randomness).

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const EXPLAIN_CSS = `
    .exWrap{position:absolute}
    .exBoard{position:relative;background:#fffaf0;border:4px solid #3a2e28;border-radius:26px;padding:26px 34px 24px;box-shadow:0 14px 0 #0000002a;transform:rotate(-1deg)}
    .exBoard::before{content:"";position:absolute;left:50%;top:-20px;width:150px;height:36px;margin-left:-75px;background:#f3c96bcc;transform:rotate(-3deg)}
    .exHead{display:inline-block;font:800 24px Nunito;letter-spacing:.1em;text-transform:uppercase;background:#b8552a;color:#fffaf0;padding:5px 16px;border-radius:20px}
    .exIt{position:relative;font:600 43px/1.04 Caveat,cursive;color:#3a2e28;list-style:none;margin:5px 0 0;padding:0}
    .exBoard ul{margin:8px 0 0;padding:0}
    .exIt .hl{position:absolute;left:-6px;right:-6px;bottom:2px;height:18px;background:#f3c96b;border-radius:8px;z-index:-1;transform-origin:left center}
    .exIt.me{color:#b8552a}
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
`;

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
    } else throw new Error(`explain ${b.i}: unknown type "${b.type}"`);
    return `
    <div id="ex${b.i}" class="clip exWrap" data-start="${b.s.toFixed(3)}" data-duration="${(b.e - b.s).toFixed(3)}" data-track-index="5" style="left:${pos.x}px;top:${pos.y}px;width:${pos.w}px">
      <div class="exBoard"><span class="exHead">${esc(b.head)}</span>${body}</div></div>`;
  }).join('');
}

// GSAP code (string, runs inside the composition's IIFE with `tl` in scope)
export function explainJS(boards) {
  const B = boards.map(b => ({ i: b.i, s: +b.s.toFixed(3), e: +b.e.toFixed(3), type: b.type === 'list' && b.plain ? 'plain' : b.type, t: b.itemT.map(x => +x.toFixed(3)),
    open: b.allItems.map(it => !!it.open), me: b.allItems.map(it => !!it.me) }));
  return `
    // ---- explainer boards (radio/tools/explain.mjs) ----
    const EXB=${JSON.stringify(B)};
    EXB.forEach(b=>{ const P='#ex'+b.i;
      tl.fromTo(P+' .exBoard',{y:50,opacity:0,rotation:3},{y:0,opacity:1,rotation:-1,duration:.55,ease:'back.out(1.7)'},b.s);
      tl.fromTo(P+' .exHead',{scale:.6,opacity:0},{scale:1,opacity:1,duration:.35,ease:'back.out(2.5)'},b.s+.25);
      if(b.type==='vs'){ tl.fromTo([P+'-l',P+'-r'],{y:16,opacity:0},{y:0,opacity:1,duration:.4,stagger:.2,ease:'power2.out'},b.s+.4);
        tl.fromTo(P+'-mid',{scale:0,rotation:-30},{scale:1,rotation:0,duration:.45,ease:'back.out(2.5)'},b.s+.7); }
      if(b.type==='phrase') tl.fromTo(P+'-ph',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.9,ease:'power1.inOut'},b.s+.35);
      if(b.type==='path'){ tl.fromTo(P+'-from',{opacity:0,x:-14},{opacity:1,x:0,duration:.4},b.s+.4);
        tl.fromTo(P+'-ln',{attr:{'stroke-dashoffset':100}},{attr:{'stroke-dashoffset':0},duration:Math.max(1,b.t[b.t.length-1]-b.s),ease:'none'},b.s+.4);
        tl.fromTo(P+'-to',{opacity:0,scale:.7},{opacity:1,scale:1,duration:.45,ease:'back.out(2)',transformOrigin:'0% 50%'},b.t[b.t.length-1]+1); }
      b.t.forEach((t,k)=>{ const it=P+'-'+k;
        tl.fromTo(it,{x:-22,opacity:0},{x:0,opacity:1,duration:.35,ease:'power2.out'},t);
        if(b.type==='list'&&!b.open[k]) tl.fromTo(it+' .exTick',{attr:{'stroke-dasharray':40,'stroke-dashoffset':40}},{attr:{'stroke-dashoffset':0},duration:.35,ease:'power2.out'},t+.45);
        if(b.open[k]) tl.fromTo(it+' .q',{rotation:0},{rotation:14,duration:.25,yoyo:true,repeat:3,ease:'sine.inOut'},t+.5);
        if(b.me[k]) tl.fromTo(it+' .hl',{scaleX:0},{scaleX:1,duration:.5,ease:'power2.out'},t+.4); });
      tl.to(P+' .exBoard',{y:-30,opacity:0,duration:.35,ease:'power2.in'},b.e-.4);
    });`;
}

// resolve chunk indices → times. chunks: [{ show, hide, s }]
export function planBoards(list, chunks) {
  return (list || []).map((b, i) => {
    const c0 = chunks[b.at], c1 = chunks[b.end ?? b.at];
    if (!c0 || !c1) throw new Error(`explain ${i}: chunk ${b.at}…${b.end} out of range`);
    const s = c0.show, e = c1.hide;
    const allItems = b.type === 'vs' ? [...(b.left.items || []), ...(b.right.items || [])] : b.items;
    const n = allItems.length;
    const itemT = allItems.map((it, k) => it.at !== undefined ? Math.max(s + 0.9 + k * 0.25, chunks[it.at].s) : s + 1 + (e - s - 2) * 0.6 * k / Math.max(1, n - 1));
    itemT.forEach((t, k) => { if (t > e - 1) console.warn(`warning: explain ${i} item ${k} appears ${(e - t).toFixed(1)} s before the board closes`); });
    return { ...b, i, s, e, itemT, allItems };
  });
}
