p='cozy-ep01/tools/build.mjs'; s=open(p).read()
def rep(x,y):
    global s
    assert s.count(x)==1,(s.count(x),x[:70]); s=s.replace(x,y)
if "'precise'" not in s:
    rep("'trust', 'tone'];","'trust', 'tone', 'precise', 'anatomy', 'fork'];")
    rep('// Item = "text" (appears automatically','''//   precise     = « Une question floue… ou précise ? » (2026-12-22, ep60): a blurry question card gets a foggy answer (✗), the precise one comes into focus and gets
//                 a real answer (✓): { title?, vague: { q, a?, note? }, sharp: { q, a?, note? }, vagueAt?, sharpAt?: chunk offsets (the earlier one shows first), tip? }
//   anatomy     = « L'anatomie d'une phrase » (ep60): what each part of a polite request DOES: each row = the words, a drawn arrow, its role:
//                 { title?, parts: [ { text, role, at? } ] (2–4), en? }
//   fork        = « Ce que j'ai fait / ce que j'aurais mieux fait de faire » (ep60): one start, a road that splits: solid = what really happened, dashed = the other choice:
//                 { title?, start, real: { head, text }, other: { head, text }, realAt?, otherAt?, note? } — regrets, conditionnel passé, two options
// Item = "text" (appears automatically''')
    rep("  // answer time for quiz-like modes: chunk","""  else if (sg.mode === 'precise') { for (const k of ['vague', 'sharp']) need(k, x => x && x.q, k + ': { q, a? }'); if (sg.vagueAt !== undefined) chunkT(sg.vagueAt); if (sg.sharpAt !== undefined) chunkT(sg.sharpAt); }
  else if (sg.mode === 'anatomy') need('parts', x => Array.isArray(x) && x.length >= 2 && x.length <= 4 && x.every(it => it && it.text && it.role), 'parts: 2–4 { text, role }');
  else if (sg.mode === 'fork') { need('start', x => !!x, 'start'); for (const k of ['real', 'other']) need(k, x => x && x.head && x.text, k + ': { head, text }'); if (sg.realAt !== undefined) chunkT(sg.realAt); if (sg.otherAt !== undefined) chunkT(sg.otherAt); }
  // answer time for quiz-like modes: chunk""")
    rep("  } else if (sg.mode === 'swap') {\n    if (sg.title) rv.push","""  } else if (sg.mode === 'precise') {
    rv.push(['t', t0, 'drop']);
    const V = Math.max(t0 + 0.6, sg.vagueAt !== undefined ? sg.times([{ at: sg.vagueAt }])[0] : t0 + 0.6), S = Math.max(t0 + 0.6, sg.sharpAt !== undefined ? sg.times([{ at: sg.sharpAt }])[0] : (t0 + end) / 2);
    [['v', V, 'pop', sg.vague], ['s', S, 'focus', sg.sharp]].forEach(([k, t, fx, o]) => { rv.push([k + 'q', t, fx]); if (o.a) rv.push([k + 'l', t + 1.3, 'draw'], [k + 'a', t + 1.5, 'slideL'], [k + 'k', t + 2.1, 'stamp']); });
    if (sg.tip) rv.push(['n', Math.max(V, S) + 2.8, 'pop']);
  } else if (sg.mode === 'anatomy') {
    rv.push(['t', t0, 'drop']);
    const ts = sg.times(sg.parts, t0 + 0.6, end).map(x => Math.max(x, t0 + 0.4));
    ts.forEach((x, i) => rv.push(['n' + i, x, 'stamp'], ['p' + i, x + 0.1, 'slide'], ['l' + i, x + 0.6, 'draw'], ['r' + i, x + 0.8, 'slideL']));
    if (sg.en) rv.push(['en', ts.at(-1) + 1.3, 'fade']);
  } else if (sg.mode === 'fork') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    const R0 = t0 + 1.2, A = sg.realAt !== undefined ? Math.max(R0, sg.times([{ at: sg.realAt }])[0]) : R0, O = sg.otherAt !== undefined ? Math.max(R0, sg.times([{ at: sg.otherAt }])[0]) : Math.max(R0, (t0 + end) / 2);
    rv.push(['s', t0 + 0.3, 'pop'], ['tr', t0 + 0.7, 'draw'], ['ra', A, 'draw'], ['A', A + 0.35, 'slideL'], ['rb', O, 'fade'], ['B', O + 0.35, 'slideL']);
    if (sg.note) rv.push(['n', Math.max(A, O) + 1.2, 'pop']);
  } else if (sg.mode === 'swap') {
    if (sg.title) rv.push""")
    rep("const boardHTML = segs.map(","""MODE_HTML.precise = (sg, k) => { const row = (o, c, ok) => `
        <div class="bprq ${c} pc rv" id="bs${k}_${c}q">${o.note ? `<small>${esc(o.note)}</small>` : ''}<span>« ${esc(o.q)} »</span></div>
        ${o.a ? `<svg class="bprl ${c}" viewBox="0 0 120 60" width="120" height="60"><path class="rv" id="bs${k}_${c}l" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M6 30 H108 M108 30 l-24 -18 M108 30 l-24 18"/></svg>
        <div class="bpra ${c} pc rv" id="bs${k}_${c}a"><span>${esc(o.a)}</span><b class="rv ${ok ? 'ok' : 'no'}" id="bs${k}_${c}k">${ok ? '✓' : '✗'}</b></div>` : ''}`;
  return `
        ${titleHTML(sg, k, 'Une question floue… ou précise ?')}${row(sg.vague, 'v', false)}${row(sg.sharp, 's', true)}
        ${sg.tip ? `<div class="bprn rv" id="bs${k}_n">${esc(sg.tip)}</div>` : ''}`; };
MODE_HTML.anatomy = (sg, k) => { const n = sg.parts.length, H = n > 3 ? 112 : 136, Y = n > 3 ? 190 : 210; return `
        ${titleHTML(sg, k, 'L\\'anatomie d\\'une phrase')}
        ${sg.parts.map((p, i) => `<b class="bann c${i} rv" id="bs${k}_n${i}" style="top:${Y + i * H + 20}px">${i + 1}</b>
        <div class="banp pc c${i} rv" id="bs${k}_p${i}" style="top:${Y + i * H}px;height:${H - 22}px">${esc(p.text)}</div>
        <svg class="banl" style="top:${Y + i * H + (H - 22) / 2 - 20}px" viewBox="0 0 90 40" width="90" height="40"><path class="rv" id="bs${k}_l${i}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M4 20 H80 M80 20 l-18 -14 M80 20 l-18 14"/></svg>
        <div class="banr c${i} rv" id="bs${k}_r${i}" style="top:${Y + i * H}px;height:${H - 22}px">${esc(p.role)}</div>`).join('')}
        ${sg.en ? `<div class="bane rv" id="bs${k}_en" style="top:${Y + n * H + 6}px">${esc(sg.en)}</div>` : ''}`; };
MODE_HTML.fork = (sg, k) => `
        ${titleHTML(sg, k)}
        <div class="bfks pc rv" id="bs${k}_s">${esc(sg.start)}</div>
        <svg class="bfkr" viewBox="0 0 440 440" width="440" height="440"><path class="rv tr" id="bs${k}_tr" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M10 220 H150"/>
          <path class="rv ra" id="bs${k}_ra" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M150 220 C260 220 230 90 412 90 M418 90 l-30 -22 M418 90 l-30 22"/>
          <g class="rv rb" id="bs${k}_rb"><path stroke-dasharray="20 18" d="M150 220 C260 220 230 350 396 350"/><path d="M418 350 l-30 -22 M418 350 l-30 22"/></g></svg>
        <div class="bfkc a pc rv" id="bs${k}_A"><small>${esc(sg.real.head)}</small>${esc(sg.real.text)}</div>
        <div class="bfkc b pc rv" id="bs${k}_B"><small>${esc(sg.other.head)}</small>${esc(sg.other.text)}</div>
        ${sg.note ? `<div class="bfkn rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`;
const boardHTML = segs.map(""")
    rep("    /* between + swap (ep51) */","""    /* precise + anatomy + fork (ep60) */
    .bprq{position:absolute;left:150px;width:800px;min-height:150px;box-sizing:border-box;padding:18px 32px;border-radius:18px;font:800 40px/1.22 Nunito;color:var(--ink);display:flex;flex-direction:column;justify-content:center}
    .bprq small,.bfkc small{display:block;font:700 italic 28px 'Playfair Display',serif;color:var(--acc);margin-bottom:6px}
    .bprq.v,.bpra.v{top:205px} .bprq.s,.bpra.s{top:430px} .bprq.v{border-left:14px solid #9aa0a8} .bprq.s{border-left:14px solid var(--okc)}
    .bprq.v span{filter:blur(2.2px);opacity:.75}
    .bprl{position:absolute;left:970px} .bprl.v{top:250px} .bprl.s{top:475px} .bprl path,.banl path{fill:none;stroke:var(--mut);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:1}
    .bpra{position:absolute;left:1110px;width:600px;min-height:150px;box-sizing:border-box;padding:18px 40px 18px 32px;border-radius:18px;font:800 38px/1.22 Nunito;color:var(--ink);display:flex;align-items:center}
    .bpra b{position:absolute;right:-24px;top:-26px;width:62px;height:62px;border-radius:50%;color:#fffaf0;font:900 36px/62px Nunito;text-align:center} .bpra b.ok{background:#4f7a4b} .bpra b.no{background:#c8553d}
    .bprn,.bfkn{position:absolute;left:0;right:0;top:625px;text-align:center;font:700 italic 38px 'Playfair Display',serif;color:var(--acc)}
    .bann{position:absolute;left:150px;width:64px;height:64px;border-radius:50%;color:#fffaf0;font:900 36px/64px Nunito;text-align:center}
    .banp{position:absolute;left:240px;width:880px;box-sizing:border-box;padding:0 32px;border-radius:16px;display:flex;align-items:center;font:800 37px/1.2 Nunito;color:var(--ink);border-left:14px solid}
    .banl{position:absolute;left:1138px}
    .banr{position:absolute;left:1246px;width:480px;display:flex;align-items:center;font:700 italic 40px/1.15 'Playfair Display',serif}
    .bann.c0{background:#2f5f9e} .bann.c1{background:#b5832a} .bann.c2{background:#4f7a4b} .bann.c3{background:#c8553d}
    .banp.c0{border-left-color:#2f5f9e} .banp.c1{border-left-color:#b5832a} .banp.c2{border-left-color:#4f7a4b} .banp.c3{border-left-color:#c8553d}
    .banr.c0{color:#2f5f9e} .banr.c1{color:#b5832a} .banr.c2{color:#4f7a4b} .banr.c3{color:#c8553d} .th-craie .banr{filter:brightness(1.8)}
    .bane{position:absolute;left:0;right:0;text-align:center;font:600 32px Nunito;color:var(--mut)}
    .bfks{position:absolute;left:150px;top:335px;width:390px;min-height:150px;box-sizing:border-box;padding:18px 26px;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 38px/1.2 Nunito;color:var(--ink)}
    .bfkr{position:absolute;left:545px;top:190px} .bfkr path{fill:none;stroke-width:14;stroke-linecap:round;stroke-linejoin:round} .bfkr path.rv{opacity:1} .bfkr .tr{stroke:var(--mut)} .bfkr .ra{stroke:var(--acc)} .bfkr .rb path{stroke:var(--okc)}
    .bfkc{position:absolute;left:1000px;width:740px;min-height:150px;box-sizing:border-box;padding:18px 32px;border-radius:18px;font:800 38px/1.22 Nunito;color:var(--ink)} .bfkc.a{top:195px;border-left:14px solid var(--acc)} .bfkc.b{top:455px;border-left:14px solid var(--okc)} .bfkc.b small{color:var(--okc)}
    /* between + swap (ep51) */""")
    rep("      shake:(e,t)=>tl.fromTo(e,{x:0}","      focus:(e,t)=>tl.fromTo(e,{opacity:0,filter:'blur(16px)',scale:1.08},{opacity:1,filter:'blur(0px)',scale:1,duration:.9,ease:'power2.out',immediateRender:false},t),\n      shake:(e,t)=>tl.fromTo(e,{x:0}")
    rep("const FX_SND = { pop: 'pop',","const FX_SND = { pop: 'pop', focus: 'whoosh',")
open(p,'w').write(s)
p='tools/board-preview.mjs'; s=open(p).read()
if 'anatomy:' not in s:
    i=s.index('const LINES = ['); j=s.rindex('};',0,i)
    s=s[:j]+"""  precise: { vague: { q: 'Il y a souvent des heures supplémentaires ?', a: '« Ça dépend. »' }, sharp: { q: 'Mardi dernier, vous êtes rentrée chez vous à quelle heure ?', a: 'une vraie réponse' }, vagueAt: 0, sharpAt: 3, tip: 'un jour précis → une réponse précise' },
  anatomy: { title: 'Interrompre poliment', parts: [{ text: '« Je vous interromps un instant. »', role: 'j’annonce' }, { text: '« Il nous reste cinq minutes… »', role: 'j’explique pourquoi' }, { text: '« Vous pouvez passer le micro, s’il vous plaît ? »', role: 'je demande' }] },
  fork: { title: 'Un petit regret', start: 'un atelier de poterie', real: { head: 'ce que j’ai fait', text: 'J’ai demandé à trois copines.' }, other: { head: 'j’aurais mieux fait de…', text: '… me fier à mon jugement.' }, note: 'j’aurais mieux fait de + infinitif' },
"""+s[j:]
    open(p,'w').write(s)
p='tools/story-preview.mjs'; s=open(p).read()
if 'onepct:' not in s:
    x="  // réinvention kit (ep59): sticker"; assert s.count(x)==1
    s=s.replace(x,"""  // « 1 % » kit (ep60): samelife · affiche · stylos · quiproquo · attente · micro · paralleles — on ep17's audio
  onepct: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [{ c: 1, do: 'samelife', title: 'Exactement la même vie', items: [{ text: 'mon travail', icon: 'travail' }, { text: 'mon salaire', icon: 'argent' }, { text: 'mon appart', icon: 'x:home' }, { text: 'mes problèmes', icon: 'stress' }], changeAt: { c: 4 }, change: 'ma façon de penser' }] },
    { c: [7, 14], place: 'papier', beats: [{ c: 7, do: 'affiche', head: 'Ateliers de la médiathèque', word: 'GRATUIT', farAt: { c: 8 }, farText: 'lisible, de l’autre côté de la rue ?', missAt: { c: 10 }, lines: [{ text: 'sans payer', c: 11 }, 'sans réserver', 'sans carte'], addAt: { c: 13 } }] },
    { c: [16, 23], place: 'papier', beats: [{ c: 16, do: 'stylos', title: 'Mes notes', text: 'Mobilité des équipes', underAt: { c: 18 }, tinyAt: { c: 19 }, tinyLabel: 'un tout petit « ? »', foundAt: { c: 21 } }] },
    { c: [25, 32], place: 'papier', beats: [{ c: 25, do: 'quiproquo', word: '« la mobilité des équipes »', groups: [{ text: 'louer un minibus', icon: 'k:bus' }, { text: 'changer de collègues', icon: 'amis' }, { text: 'des tables pliantes', icon: 'k:table' }], realAt: { c: 30 }, real: 2 }] },
    { c: [34, 40], place: 'papier', beats: [{ c: 34, do: 'attente', title: 'Sans rien dire…', waitAt: { c: 35 }, d: 4, dateAt: { c: 38 }, date: 'fin du mois ✓' }] },
    { c: [42, 50], place: 'papier', beats: [{ c: 42, do: 'micro', title: 'Réunion publique', blah: ['Je serai très brève…', 'mon beau-frère…', 'sa première voiture…'], cut: '« Vous pouvez passer le micro ? »', cutAt: { c: 46 }, cutOk: true, passAt: { c: 48 }, passText: 'merci !' }] },
    { c: [52, 58], place: 'papier', beats: [{ c: 52, do: 'paralleles', title: 'Tous les mardis', rows: [{ name: 'Paul', sub: 'son cours du soir', icon: 'k:velo', end: 'il forme des jeunes' }, { name: 'moi', sub: '« allez, reste ! »', icon: 'repas', end: 'des frites à 22 h 30' }], endAt: { c: 56 } }] },
  ], drop: Array.from({ length: 65 }, (_, i) => i) },
"""+x)
    open(p,'w').write(s)
print('patched')
