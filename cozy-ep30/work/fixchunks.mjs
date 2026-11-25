// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[32,3,["Moi, juste avant d'entrer, j'ai failli","te demander si je devais changer de chemise."]],
[70,4,["Et cette fois, dites-nous","dans quelle situation vous pensez","le plus au regard des autres."]],
[87,3,["On va remonter un peu.","À l'époque, je parlais déjà très bien","aux appareils de cuisine."]],
[123,3,["D'abord quand tu lisais devant la classe,","puis quand tu devais donner ton avis","devant des collègues."]],
[166,2,["Anxieuse, c'est plus que de se dire","« ah, ça m'embête un peu » ?"]],
[265,4,["Et parfois, la réaction de l'autre","vient aussi de ce qu'il vit lui-même.","Ma façon de plaisanter lui rappelait","peut-être quelqu'un qui l'agaçait."]],
[378,2,["Je pouvais presque expliquer","le mouvement mieux que je le faisais."]],
[381,3,["Dans l'eau, j'oubliais de souffler","tellement je pensais à mes bras."]],
[435,2,["Attends.","Je t'avais promis mon histoire de bouilloire."]],
[518,2,["« Je me suis fait tout petit","quand on a demandé un volontaire. »"]],
[556,2,["quel petit bout de phrase","auriez-vous envie de dire ?"]],
[566,3,["Et parfois, la phrase que vous écrivez","aide quelqu'un d'autre à dire","une chose qu'il gardait pour lui."]],
[574,3,["Même un essai qui a été un peu maladroit","mérite sa place dans la conversation."]],
[298,3,["« Est-ce qu'on m'a expliqué quel mot","était difficile à comprendre ? »"]],
[309,2,["Un soir, des amis ont proposé","une séance de cinéma très tard."]],
[315,2,["le hochement de tête","et le téléphone déjà dans la main","pour acheter la place."]],

];
for (const [i, n, pieces] of FIX.sort((a, b) => b[0] - a[0])) {
  const g = c.slice(i, i + n); if (g.some(x => x.who !== g[0].who)) throw 'who ' + i;
  const ws = g.flatMap(x => x.ws); const parts = []; let k = 0;
  for (const p of pieces) { const m = cnt(p); parts.push(ws.slice(k, k + m)); k += m; }
  if (k !== ws.length) throw `count ${i}: ${k} vs ${ws.length} :: ${g.map(x=>x.fr).join(' / ')}`;
  parts.forEach((p, j) => { const got = p.map(w => norm(T[w])).join(' '), want = pieces[j].split(/\s+/).map(norm).filter(Boolean).join(' '); if (got !== want) throw `mismatch ${i}: "${got}" vs "${want}"`; });
  c.splice(i, n, ...parts.map(p => ({ who: g[0].who, line: g[0].line, ws: p, fr: p.map(w => T[w]).join(' ') })));
}
for (const x of c) if (x.fr.length > 50) console.log('LONG', x.fr.length, x.fr);
fs.writeFileSync('chunks3.json', JSON.stringify(c));
fs.writeFileSync('chunks3.txt', c.map((x, i) => i + '|' + x.who + '|' + x.fr).join('\n') + '\n');
console.log('chunks', c.length);
