// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[9,3,["Celui qu'on arrive à garder quand tout le monde","autour de nous veut une réponse tout de suite."]],
[31,2,["« Est-ce que ça compte","si j'écoute vos épisodes, mais que je ne parle","presque jamais français ? »"]],
[54,2,["Quand une phrase vous revient","au bon moment, il y a peut-être","des semaines d'écoute derrière."]],
[72,6,["Pourquoi est-ce qu'une personne posée","passe parfois pour quelqu'un de faible ?","Et pourquoi sa façon de rester calme","peut-elle mettre les autres mal à l'aise ?"]],
[110,1,["« Laisse, tu n'as pas l'air","très sûre de toi. »"]],
[114,2,["Oui. Elle est restée posée","pendant qu'on débattait très fort","de la qualité des vis."]],
[141,4,["Il y a des jours où je suis très touchée","par ce que j'entends et où je prends","quand même le temps de choisir mes mots."]],
[150,2,["Alors qu'il cherchait probablement","la formulation qui lui convenait."]],
[166,4,["Chez moi, pendant un repas,","il suffit qu'on dise « toi, les horaires… »","et je sors les heures du train, les messages","et un témoin si j'en trouve un."]],
[173,1,["« Tu veux qu'on fixe une heure","pour dimanche ? »"]],
[184,3,["Comme si quelqu'un lançait une balle","contre un mur et découvrait","que le mur avait disparu."]],
[188,3,["Et pendant une seconde, la personne","ne sait plus trop quoi faire de ses mains."]],
[199,3,["Tu poses ta limite, et la personne sait encore","sur quoi tu es prêt à parler."]],
[218,2,["J'avais déjà commencé à préparer","deux explications et des excuses."]],
[234,2,["À la caisse, la vendeuse","lui a posé une question et il a paniqué."]],
[238,3,["Quand on panique,","on peut perdre l'accès à des mots","qu'on utilise sans difficulté ailleurs."]],
[248,2,["Ou simplement","« vous pouvez répéter la question ? »"]],
[266,2,["Oui. Sa voix tremblait.","Elle m'a dit que plusieurs réponses","lui brûlaient les lèvres."]],
[276,2,["préserver sa dignité","peut vouloir dire quitter la pièce."]],
[286,2,["En français, j'entends des gens","dire « pardon » toutes les trois secondes"]],
[289,3,["On a le droit de se reprendre","avec « je voulais dire demain » et de continuer."]],
[299,4,["Oui. Il y a une différence entre sentir","quelque chose et gérer sa réponse,","puis réprimer systématiquement ce qu'on ressent."]],
[303,1,["Ça me rappelle une période","où je rentrais tendu."]],
[305,1,["je disais « oui »","et je passais à autre chose."]],
[311,2,["J'étais en colère","et je ne me l'avouais qu'en essayant","de fermer ce pauvre placard."]],
[313,4,["Réprimer ses émotions,","ça peut ressembler à ça.","On les repousse et on se retrouve","avec des choses à comprendre","et une porte de placard entre les mains."]],
[317,2,["Et il y a des moments où on se sent","carrément comme anesthésié."]],
[319,3,["On entend ce qu'on nous dit, on répond,","mais on a du mal à sentir ce que ça nous fait."]],
[324,3,["Quand je suis comme anesthésiée, j'ai parfois","l'impression d'être loin de ce que je vis."]],
[343,4,["Et j'ai beaucoup appris les fois","où j'ai réagi trop vite et où il a fallu","revenir sur ce que j'avais dit."]],
[347,4,["Le lendemain matin, quand tu te rends compte que","la phrase que tu trouvais brillante la veille","va te prendre une demi-heure à expliquer."]],
[355,3,["Chez moi, c'est quand je commence un message","par « juste pour que ce soit clair »."]],
[377,6,["Pour le français, la personne","qui parle avec aisance aujourd'hui","a peut-être déjà raconté une histoire","que personne n'a comprise du premier coup.","Et elle a appris à reprendre par le milieu."]],
[397,3,["Je remarque ce que je ressens et je choisis","comment en tenir compte dans ma réponse."]],
[402,1,["« De quoi cette situation","a besoin maintenant ? »"]],
[434,4,["« Attends, je veux être sûr d'avoir compris. »","Ou, dans une conversation en français,","« laissez-moi une seconde,","je cherche mes mots »."]],
[451,2,["« Même quand les questions","se sont enchaînées, elle est restée posée. »"]],
[456,3,["« Mal interpréter ». C'est comprendre","un geste, un silence ou une parole","autrement que la personne ne voulait."]],
[467,1,["« Il a fait cette remarque","pour me provoquer. »"]],
[478,2,["« La retenue ».","C'est la capacité à se contenir, à choisir","ce qu'on laisse sortir sur le moment."]],
[481,3,["« Elle a fait preuve de retenue","et a attendu la fin de la discussion","pour donner son avis. »"]],
[498,2,["« Il a entendu la nouvelle et, sur le moment,","il s'est senti comme anesthésié. »"]],
[511,3,["C'est avoir assez d'expérience pour savoir","comment réagir dans des situations","difficiles ou imprévues."]],
[514,3,["« C'est une animatrice aguerrie :","elle sait quoi faire","quand le micro tombe en panne. »"]],
[524,2,["« L'écriture m'aide","à mieux gérer mes émotions.","C'est un outil de régulation émotionnelle. »"]],
[527,5,["Si vous voulez réécouter ce passage,","choisissez le mot que vous auriez aimé","avoir à portée de main cette semaine.","Vous pouvez l'essayer","dans une scène bien à vous."]],
[541,2,["Vous pouvez même commencer par","« j'ai appris à rester plus posé quand… »"]],
[544,2,["Et si vous avez remarqué","un progrès en français, même discret,","dites-le-nous aussi."]],
[549,3,["quelqu'un va peut-être reprendre","tranquillement une phrase qu'on a dite ensemble."]],
[556,7,["Et si votre prochaine conversation","vous bouscule un peu, j'espère","que vous pourrez garder cette seconde pour vous.","Elle vous appartient, même si tout le monde","a déjà quelque chose à dire."]],
[564,2,["Et vérifier les pieds de la table","avant de le poser."]],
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
