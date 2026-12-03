// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[6,3,["Ici, on parle du quotidien en français,","tranquillement, comme on le ferait","autour d'un café."]],
[42,3,["Ou de repenser à une phrase que vous avez dite,","alors que tout le monde","est déjà passé à autre chose ?"]],
[46,2,["Vous pouvez commencer par","« Je me fais des films quand… »"]],
[60,2,["elle m'écrit","« Tu as deux minutes demain matin ? »"]],
[90,3,["J'ai écrit la phrase exacte","sur le dos d'une enveloppe.","En dessous, j'ai écrit","« Elle trouve l'affiche ratée »."]],
[121,2,["le message ne me disait encore","ni pourquoi ni comment."]],
[123,2,["Donc tu pouvais t'occuper du problème","quand il arrivait,"]],
[133,2,["J'ai commencé à taper","« Si c'est au sujet de l'affiche, je peux… »"]],
[138,2,["Ça m'a aidée de me dire","« On en parlera à neuf heures »."]],
[182,2,["Après, j'ai rapporté le reste du pain","à la maison."]],
[194,2,["Ou la personne a compris l'idée","et veut entendre un seul mot."]],
[201,2,["Une conversation a assez de place","pour une deuxième tentative."]],
[203,3,["Tu fais quoi, toi, les jours où tu reprends","quand même la scène dans ta tête ?"]],
[212,4,["La semaine dernière, c'était","« Est-ce que je peux sortir","le pain cinq minutes plus tôt ? »"]],
[220,4,["Retrouver les mots exacts,","poser une question","ou essayer une nouvelle phrase la prochaine fois ?"]],
[238,2,["Et son père n'avait entendu","aucune des dix versions."]],
[241,2,["Elle lui a dit « Hier, j'étais pressée","et je t'ai répondu sèchement."]],
[246,2,["Il lui a dit qu'il avait retrouvé","son ancien vélo dans le garage."]],
[256,2,["Une fois, j'ai envoyé","un message d'excuse à quelqu'un."]],
[259,3,["Là, le geste était fait","et il fallait aussi accepter","d'attendre un peu."]],
[269,2,["Oui. Le temps de finir","ce que j'étais en train de faire."]],
[294,2,["Je fais un truc quand j'ai peur","d'oublier mon intention."]],
[304,3,["Un papier pour le mail et un autre pour","« Pourquoi les loutres se tiennent la patte ? »"]],
[321,2,["J'ai noté « Dimanche, dix-huit heures »,","comme d'habitude."]],
[332,2,["C'est vrai. Le Mathieu du lendemain","a déjà suffisamment de questions."]],
[336,3,["Il ne faut pas que je passe","les dix prochaines minutes à me demander","pourquoi je suis parti."]],
[349,2,["Puis choisissez ce que vous allez faire","dans les cinq prochaines minutes."]],
[357,3,["La première phrase commence comme ça.","« Ce que je sais, c'est que… »","Moi, je sais que j'ai envoyé une invitation mardi."]],
[376,2,["Vous pouvez même dire une phrase au passé","et l'autre au présent."]],
[379,2,["Aujourd'hui, je sais qu'il était en déplacement. »"]],
[383,2,["La prochaine fois qu'il vous arrive","quelque chose comme ça,"]],
[391,2,["Tout à l'heure, avec le point","à la fin du message,"]],
[428,3,["Après une interruption, on retrouve","l'idée ou l'activité qu'on avait laissée."]],
[432,2,["« Je reprends le fil de mon histoire.","Où est-ce que j'en étais ? »","Répétez la question."]],
[435,3,["Si vous retenez cette dernière question,","elle peut servir dès votre prochaine","conversation en français."]],
[450,1,["À bientôt !","Attends, ma sœur vient de m'écrire."]],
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
