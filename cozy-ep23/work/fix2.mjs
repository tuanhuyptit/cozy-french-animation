// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks3.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[66,2,["Alors qu'un cœur peut vouloir dire","« j'aime bien l'idée »"]],
[79,3,["Et là, plus besoin de deviner","ce que voulaient dire les petits cœurs."]],
[91,2,["Elle m'avait apporté un verre d'eau","et m'avait demandé de lui raconter la fin."]],
[121,3,["Au premier arrêt, tu es contente pour la personne.","Au deuxième, tu te demandes","si tu as raté quelque chose."]],
[219,3,["la question se posait bien avant","les achats plaisir. Ses heures de travail","changeaient toutes les semaines."]],
[257,3,["Mais en me le disant, elle a soufflé","comme quand on pose enfin un sac lourd."]],
[322,2,["J'ai failli prendre","un billet de train pour le lendemain."]],
[344,2,["Si je vois passer","dix photos de vacances aujourd'hui,"]],
[432,3,["Que la tarte était dans une phase","très intéressante de son développement."]],
[488,2,["Certains matins,","je ris encore de la tête du cactus.","Et vous,"]],
[492,2,["On peut commencer par","« Cette semaine, j'ai aimé… » Je dirais :"]],
[497,4,["« Ça vaut le coup de dépenser un peu pour… »","Pour moi, ça vaut le coup","de prendre un billet de train","pour passer deux jours avec une amie."]],
[512,2,["On reprend quelques expressions","avant de se quitter ? La première,"]],
[554,2,["« Cette semaine, j'ai aimé… »","Et si vous voulez, ajoutez « parce que… »"]],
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
