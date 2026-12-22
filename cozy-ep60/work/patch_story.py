import re
p='cozy-ep01/tools/story.mjs'; s=open(p).read(); o=s
B=open('cozy-ep60/work/beats.txt').read()
NAMES=['samelife','affiche','stylos','quiproquo','attente','micro','paralleles']
# replace a previous version or insert before the réinvention kit
a='        // ---------- « 1 % » kit'; m='        // ---------- réinvention kit (2026-12-21, ep59'
assert s.count(m)==1
if a in s: s=s[:s.index(a)]+s[s.index(m):]
s=s.replace(m,B+m)
if "'samelife'" not in s.split('// ---------- « 1 % » kit')[0]:
    x="'coats', 'dancemirror'"; assert s.count(x)==1
    s=s.replace(x,x+",\n  "+', '.join("'%s'"%n for n in NAMES))
if 'const hide0' not in s:
    x="      const tAt = (it, def) =>"; assert s.count(x)==1
    s=s.replace(x,"""      // small helpers for kit beats: hidden from 0 · pop / slide in · stamp down (+ its sound)
      const hide0 = (...sels) => { sels.filter(Boolean).forEach(q => { code += `tl.set('${q}',{opacity:0},0);`; }); };
      const show = (sel, tt, from = '{opacity:0,y:16}', to = '{opacity:1,y:0}') => { code += `tl.fromTo('${sel}',${from},${to.slice(0, -1)},duration:.4,ease:'back.out(1.8)',immediateRender:false},${R2(tt)});`; };
      const stampIn = (sel, tt) => { code += `tl.fromTo('${sel}',{opacity:0,scale:2.2},{opacity:1,scale:1,duration:.3,ease:'power3.in',immediateRender:false},${R2(tt)});`; sfx.push({ t: tt + .25, k: 'stamp' }); };
"""+x)
if '« 1 % » kit (2026-12-22, ep60)' not in s:
    x="// réinvention kit (2026-12-21, ep59"; assert s.count(x)==1
    s=s.replace(x,"""// « 1 % » kit (2026-12-22, ep60):
//         samelife {items: [text | {text, icon, c?, w?}] (2–6), changeAt?, change?, title?, label?} same life cards (« = ») but one head lights up: only the way of thinking changes
//         affiche {word, head?, farAt?, farText?, missAt?, addAt?, lines?: [text | {text, c?, w?}] (0–4), title?, label?} poster: seen from across the street / empty slot « ? » / key word stamped, promises ticked
//         stylos {text, writeAt?, underAt?, tinyAt?, tinyLabel?, foundAt?, title?, label?} three pens take notes: blue text, green underline, a tiny red « ? », magnifier (pretending to understand)
//         quiproquo {word, groups: [text | {text, icon, c?, w?}] (2–4), realAt?, real?: index | -1, title?, label?} one vague phrase, everybody imagines something else; realAt = ✗ / ✓
//         attente {n?: 10, waitAt?, d?: 5, dateAt?, date?, hot?: 0–27, page?, month?, unit?, title?, label?} open diary + seconds ticking in silence, then a date circled
//         micro {blah?: [text | {text, c?, w?}] (0–5), cut?, cutAt?, cutOk?: bool, cutMarkAt?, passAt?, passText?, title?, label?} public meeting: endless speech bubble, the host cuts in, the mic flies to the next person
//         paralleles {rows: [{name, sub?, icon, end?, c?, w?, endAt?}, {…}], n?: 5, every?: .5, unit?: "mardi", endAt?, title?, label?} two people, same evenings: icons add up week after week, then the result
"""+x)
open(p,'w').write(s); print('ok',len(s)-len(o))
