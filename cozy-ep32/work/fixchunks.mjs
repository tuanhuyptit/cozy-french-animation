// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[17,2,["J'ai éteint le réveil et je suis restée couchée,","les yeux grands ouverts, à me demander…"]],
[36,1,["« Encore cinq minutes. »","Ça, c'est à sept heures."]],
[135,2,["Je voulais être la personne","qui écrit trois pages avant de manger","une poire coupée en éventail."]],
[204,1,["Commence tout simplement","par « Le matin, je… »"]],
[265,1,["Ça change de ma tête","dans les réunions en vidéo."]],
[268,2,["D'ailleurs, un jour, j'ai déjeuné comme ça","avec une amie au téléphone."]],
[333,1,["Et chez toi,","à part le tapis qui sauve tes pieds ?"]],
[340,1,["Alors j'allume la petite lampe","à côté du canapé."]],
[387,1,["« Tu pourrais quand même","plier les serviettes. »"]],
[391,2,["Voilà.","Comme si une soirée libre","était une erreur dans mon emploi du temps."]],
[415,1,["à se disputer très gentiment","sur lequel c'était."]],
[421,1,["Moi, je l'entends encore dire","« le bon fromage »."]],
[539,1,["« Aujourd'hui,","j'étais fatiguée, mais fière. »"]],
[556,1,["Dessiner, regarder le foot,","écouter des podcasts…"]],
[568,1,["Commence par « Le matin, je… »,","passe au soir,"]],
[578,1,["C'est drôle,","le français qu'on comprend très bien"]],
[616,1,["D'abord, débordé.","Pense à une tasse trop pleine."]],
[649,1,["« Je me ressource","en écoutant de la musique. »"]],
[667,1,["« Un coin douillet.","Une couverture douillette. »"]],
[711,1,["Et merci à toi","d'avoir passé ce moment avec nous."]],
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
