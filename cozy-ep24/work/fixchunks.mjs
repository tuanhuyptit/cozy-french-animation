// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[31,4,["Il y a des jours où je suis à la bonne adresse","et où il me faut encore deux minutes","pour arriver dans ma tête."]],
[38,2,["et où vous pouvez encore choisir comment répondre."]],
[43,3,["Vous pouvez la suivre à votre rythme.","À la fin, on reprendra cinq expressions","déjà entendues dans nos histoires."]],
[48,4,["Et gardez une petite question en tête :","à quel moment auriez-vous aimé","avoir quelques secondes de plus ?"]],
[58,3,["Un peu. Mais un mardi après le travail,","j'ai failli laisser un petit problème","décider de toute ma soirée."]],
[61,2,["J'avais réservé une place","à un atelier de dessin à la médiathèque."]],
[64,2,["J'essaie. J'aimais bien dessiner des bâtiments","quand j'étais plus jeune."]],
[66,3,["Maintenant, j'aimerais apprendre à dessiner","une fenêtre qui ait l'air de fermer."]],
[76,3,["Et en marchant, j'ai bloqué ma chaussure","dans un morceau de trottoir cassé."]],
[82,2,["Et je me suis entendu dire : « Bon, j'annule. »"]],
[86,4,["Non. J'avais froid, j'étais agacé","et je n'avais pas envie d'entrer","dans une salle silencieuse avec une chaussure","qui annonce mon arrivée."]],
[103,2,["La personne à l'accueil m'a prêté","un bout de ruban adhésif."]],
[113,2,["Ce qui m'intéresse, c'est le moment","où tu as regardé l'heure."]],
[116,2,["Oui. Sur le trottoir, annuler me semblait évident."]],
[118,3,["Deux minutes plus tard, j'avais encore","un peu envie de dessiner, même avec le reste","de ma journée dans les jambes."]],
[121,3,["Pour le français, ça peut être aussi petit","qu'écouter une réplique et la redire."]],
[132,2,["Pas toujours.","Un vendredi matin, je suis arrivée au bureau","avec un pantalon clair."]],
[140,2,["J'ai essayé de sécher le pantalon","sous le sèche-mains."]],
[142,3,["Je me suis retrouvée avec une jambe froide","et une jambe chaude,","ce qui était très peu pratique."]],
[146,3,["Oui. À midi, une amie m'a proposé de passer","chercher un sandwich et de manger dehors."]],
[149,2,["J'ai commencé à répondre que j'avais passé","une journée horrible."]],
[154,2,["J'étais en train de donner une note","à ma journée alors qu'elle n'en était","même pas à la moitié."]],
[160,3,["Elle m'a dit : « Je pars dans cinq minutes,","je te garde une place ? »"]],
[173,3,["En remontant, j'ai retrouvé mon brouillon.","Il me rappelait exactement","comment je me sentais avant de sortir."]],
[177,4,["Un peu. Puis je me suis dit","que j'avais le droit d'avoir été","de mauvaise humeur."]],
[194,2,["Peut-être que vous pouvez déjà","raconter la scène en une phrase."]],
[216,2,["Il l'a dit en souriant, mais j'étais","parti tôt exprès et ça m'a piqué."]],
[219,2,["« Toi, de toute façon, tu as toujours","quelque chose à dire. » À chaud."]],
[225,2,["Oui. Et j'ai attendu la fin du repas","pour lui parler."]],
[227,3,["Je lui ai dit : « Pardon,","j'ai été sec avec toi. Ta remarque m'a agacé,","et j'aurais pu te le dire autrement. »"]],
[232,3,["En en parlant, j'ai compris","que j'arrivais déjà énervé","parce que j'avais raté un bus."]],
[236,2,["Ça a dû faire du bien de pouvoir","revenir dessus sans le groupe autour."]],
[238,3,["Oui. J'aurais aimé pouvoir revenir","deux secondes en arrière, juste avant","de dire « de toute façon »."]],
[245,3,["Souvent, je suis en train de mélanger","ce qui vient de se passer","avec trois vieux souvenirs."]],
[250,3,["Oui. Au travail, je me souviens","d'une collègue qui arrivait régulièrement","un peu tard à nos rendez-vous."]],
[257,3,["Puis, un jour, j'ai dit « aucun souci »","avec un ton qui voulait dire","exactement le contraire."]],
[262,3,["Je lui ai dit que quand on commençait","en retard, j'avais du mal à me libérer","ensuite pour mes autres rendez-vous."]],
[266,2,["On a mis le rendez-vous","un quart d'heure plus tard."]],
[269,2,["J'aurais aimé qu'on ait","cette conversation plus tôt."]],
[271,3,["Oui, une seule conversation","au lieu d'un mois de « aucun souci »","sur tous les tons."]],
[279,2,["Ça, c'est le bout de la phrase","que j'oubliais avant."]],
[289,4,["Oui. Avec mon cousin, j'aurais pu","commencer par « Ta remarque m'a piqué »,","tout simplement."]],
[304,4,["On préparait une projection.","La personne qui devait présenter","le film était absente.","J'ai proposé de lire","le petit texte d'introduction."]],
[321,4,["Une amie m'a demandé de lire le début,","comme si on était déjà le soir","de la projection. À la fin, elle m'a dit :","« Je t'entends bien, mais tu vas très vite","après la première phrase. »"]],
[334,3,["Plus tard, quand on a réparti les tâches,","j'ai dit : « Je garde la présentation."]],
[349,2,["C'était un moment du film","auquel cette personne tenait aussi."]],
[356,2,["Ça ne me dit rien sur la façon dont je lis."]],
[361,2,["avec quelqu'un qui continue de te parler comme ça."]],
[365,4,["Dans un autre cas,","ça pourrait m'aider à dire clairement","« je n'accepte pas cette remarque »."]],
[369,3,["En français, si on vous coupe pendant","que vous cherchez un mot, vous pouvez dire :"]],
[373,2,["Tout à l'heure, j'ai parlé","de mon message en brouillon."]],
[378,2,["On m'a proposé d'animer un nouvel atelier","pour une association."]],
[381,3,["mais la première séance tombait","le jour le plus chargé de ma semaine."]],
[388,3,["Et après, « d'accord, mais je ne vais plus","dormir pendant deux semaines »."]],
[392,2,["Heureusement.","J'avais ouvert un message pour répondre."]],
[416,2,["Pour trancher, je me donne parfois","une heure précise."]],
[423,2,["Oui. Et parfois, je repousse","une décision que je connais déjà."]],
[429,3,["et « Ce que je sais, c'est… »","Vous pouvez écrire une phrase","pour chaque début."]],
[434,2,["Ce que je sais, c'est qu'il m'a demandé","de passer à son bureau. »"]],
[468,3,["Il arrive aussi qu'on ait besoin","de répéter la phrase au lieu","de la rendre plus douce à chaque fois."]],
[473,2,["C'est ce que j'aurais aimé faire","le jour du repas."]],
[475,2,["Depuis le repas, mon cousin évite","de commenter mon arrivée."]],
[477,3,["La dernière fois, c'est lui","qui est arrivé dix minutes","après tout le monde."]],
[484,3,["Si vous avez une scène de votre journée","en tête, essayez de commencer","par « Sur le moment, j'ai eu envie de… »"]],
[487,4,["Puis ajoutez « Finalement, j'ai… »","Pour moi, ce serait « Sur le moment,","j'ai eu envie d'annuler.","Finalement, j'ai fait un dessin. »"]],
[491,2,["Et si vous n'avez pas pu attendre","sur le moment, vous pouvez utiliser"]],
[501,2,["Ça veut dire réussir à continuer","pendant un moment difficile."]],
[522,3,["Essayez de le dire à voix basse,","comme si vous expliquiez","ce qui s'est passé à un ami."]],
[528,2,["« J'ai pris du recul","avant de répondre à la critique. »"]],
[532,3,["Enfin, « trancher ». Ici, ça veut dire","prendre une décision après avoir hésité."]],
[541,4,["Il y avait une question au début :","à quel moment auriez-vous aimé","avoir quelques secondes de plus ?"]],
[551,4,["Et si vous avez gardé une seule phrase","dans votre tête, elle peut","vous accompagner dans la suite de la journée."]],
[555,2,["La mienne, ce sera","« Attends, j'ai besoin d'une minute. »"]],
[558,3,["Oui. Devant la porte du garage,","je vais surtout regarder ce que j'ai dans la main."]],
[562,2,["Prenez soin de vous","et à très bientôt sur The Cozy French."]],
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
