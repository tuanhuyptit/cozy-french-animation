// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[3,2,["Dis-moi, pourquoi tu as apporté","une boîte à outils pour parler de discipline ?"]],
[5,2,["Parce qu'hier, j'ai promis de resserrer","la poignée de mon placard."]],
[14,2,["J'ai commencé par choisir","une jolie chemise pour les ranger."]],
[18,4,["Comment on tient une petite promesse","quand la journée change ou que le canapé","nous fait une proposition très convaincante."]],
[25,3,["Oui, avec ses repas rangés dans des boîtes","identiques pour les dix prochains jours."]],
[35,3,["Si une expression vous échappe, écoutez","comment elle revient dans la conversation."]],
[38,3,["Et si vous aimez ces conversations,","un pouce, un abonnement ou un partage","aide d'autres personnes à les trouver."]],
[43,2,["Gardez une petite promesse en tête.","À la fin, on vous proposera","de la dire en une phrase."]],
[48,3,["Laisser la clé de la cave près de mon sac","quand je sais que je dois descendre","chercher mon vélo."]],
[53,2,["Carrément.","Je mets la main dessus du premier coup."]],
[80,3,["Des cases, des couleurs","et un trait pour les jours","où je devais travailler les accords."]],
[84,2,["À la troisième, je me suis dit","que je rattraperais samedi."]],
[89,4,["Mais quand j'ai laissé la guitare","près du fauteuil, je me suis dit","que je pouvais juste jouer le début d'un morceau."]],
[109,2,["Oui. Mardi, j'ai juste sorti","mes chaussures de marche."]],
[129,3,["Le bruit des clés, tu l'entends","ou il apparaît dans les sous-titres","de la première vidéo ?"]],
[148,4,["Et la récompense, c'est que tu as","enfin quelques minutes où personne","ne te demande de faire quoi que ce soit ?"]],
[155,4,["Si tu changes le geste du milieu,","qu'est-ce qui pourrait te donner","ces quelques minutes de calme ?"]],
[172,2,["Je marche jusqu'au local à vélos","par la cour couverte."]],
[179,3,["Moi, j'ai cru longtemps que je devais","supprimer le moment où je me posais."]],
[234,2,["Sinon, je passe le premier quart d'heure","à tourner les pages."]],
[244,2,["Une image qui donne du sens","au geste d'aujourd'hui ?"]],
[246,4,["Exactement. Si j'ai envie de faire","une longue balade avec ma sœur","sans avoir besoin de m'arrêter à chaque côte,"]],
[252,2,["Et dans la joie de pouvoir encore","parler dans la montée."]],
[260,2,["Le cycliste qui te double","ne peut pas répondre à ta place."]],
[264,2,["Hier, vous avez laissé quelqu'un","finir votre phrase."]],
[276,2,["Tu as repris lentement","alors que tu pensais déjà connaître l'accord."]],
[286,2,["Comme quand tu regardais","les pas en cours de danse ?"]],
[288,2,["Oui. Je comprenais très bien les pas","quand on me les montrait."]],
[296,3,["Pour toi, l'humilité, c'est savoir dire","« j'ai encore quelque chose à apprendre » ?"]],
[305,3,["Chez moi, la tentation de rester au lit","est plus forte que celle de me mettre à danser."]],
[314,2,["Et un paquet de bretzels","promet de ne rien raconter."]],
[316,2,["Là, un peu de maîtrise de soi","peut t'aider à choisir."]],
[318,3,["Maîtrise de soi, ça veut dire sentir l'envie","et avoir encore le choix ?"]],
[321,3,["Oui. Par exemple, je termine ma phrase","avant d'ouvrir la notification."]],
[330,2,["Avant, la suivante avait commencé","avant que je me pose la question."]],
[334,3,["À vingt-deux heures, la même phrase","me demande trois fois plus d'effort."]],
[340,3,["Après une journée de décisions, j'ai parfois","l'impression de n'avoir plus qu'un petit trait."]],
[352,2,["Le mercredi, je fais mon exercice","après le déjeuner."]],
[359,3,["Et j'aime aussi savoir qu'une pause entière","peut faire partie de la semaine."]],
[373,2,["La suivante, j'ai accompagné","un proche à des rendez-vous."]],
[404,3,["Se disperser, c'est mettre un peu","de son temps partout et ne plus en avoir","assez pour ce qui compte ?"]],
[407,3,["C'est ça. Tu passes d'une chose à l'autre","sans pouvoir avancer sur celle qui compte."]],
[416,2,["Dans ma semaine, j'aime bien","une petite liste « pas maintenant »."]],
[432,3,["Pour le français, deux petites choses","peuvent suffire dans une semaine."]],
[444,3,["Pensez au brossage des dents.","C'est un geste ordinaire","qui prend soin de votre sourire de demain."]],
[455,3,["Moi, au premier jour manqué, je refaisais","une liste très propre pour le lundi suivant."]],
[499,2,["Dans les deux cas, on agit. Le moment change."]],
[501,3,["« Faire preuve d'humilité », ça peut être dire","« je comprends l'idée et j'ai encore","besoin d'essayer »."]],
[504,2,["On peut le dire à un professeur ou à un ami."]],
[511,4,["« La résilience ».","Après une pause, j'ai trouvé une façon","de reprendre la guitare.","Vous pouvez dire simplement","« j'ai réussi à reprendre »."]],
[518,3,["Mathieu, je te laisse décider","si cette phrase parle de ton dimanche."]],
[526,4,["« Demain, après le déjeuner, je vais… »","ou « Quand je rentre, je vais… »","Complétez avec quelque chose","que vous pouvez imaginer faire."]],
[530,2,["Moi, demain, je range un des quatre papiers","avant de partir."]],
[540,2,["Et si quelqu'un de votre entourage","aime apprendre le français"]],
[550,2,["Prenez soin de vous","et à bientôt sur The Cozy French."]],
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
