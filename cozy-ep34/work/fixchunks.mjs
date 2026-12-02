// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[12,2,["Mathieu, montre un peu","ce que tu as dans ton sac."]],
[39,2,["Au bout de combien de temps","le plan a-t-il rencontré la vraie vie ?"]],
[42,2,["Elle n'avait même pas attendu","la fin de la semaine."]],
[44,4,["En commentaire, vous pouvez écrire","« J'aimerais prendre l'habitude de… »","et finir avec quelques mots."]],
[51,4,["Il faut d'abord que Léa nous explique","pourquoi elle connaît tous les chiens","de son quartier."]],
[57,3,["Au quatrième, je me suis dit que j'allais","marcher une demi-heure tous les midis."]],
[118,3,["Pour décompresser, j'ai un petit trajet","entre l'arrêt de bus et chez moi."]],
[126,3,["Si vous essayez de parler plus souvent","en français, vous pouvez faire pareil."]],
[129,2,["Choisissez un bout de trajet","et racontez à voix basse","une chose que vous avez vue."]],
[139,2,["Moi aussi, à condition qu'elle","marche à mon rythme."]],
[149,2,["je lui dis « Je fais un petit tour, tu viens ? »","Ça lui laisse une marge de manœuvre."]],
[157,4,["Et chez vous, quel trajet est assez court","pour avoir encore envie de le faire","un jour bien rempli ?"]],
[162,2,["Je m'étais mis en tête de cuisiner à l'avance","pour toute la semaine."]],
[221,3,["Avant, j'avalais la moitié de mon sandwich","devant l'ordinateur sans m'en rendre compte."]],
[229,3,["« Hier, j'ai mangé une soupe » devient","« Hier, j'ai fini la soupe de dimanche","avec du bon pain »."]],
[233,2,["Au fait, tu as toujours la soupe du dimanche","sous la main, maintenant ?"]],
[255,3,["J'ai une amie, Nora, qui me disait","qu'elle aimerait se coucher plus tôt."]],
[264,3,["À vingt-trois heures, elle avait enfin","un moment où personne n'attendait de réponse."]],
[270,3,["Un soir, elle a ri toute seule","parce qu'un monsieur avait fait tomber son gâteau."]],
[276,2,["Elle disait « Il faudrait que j'aie","plus de volonté »."]],
[278,2,["Puis un jour, elle a appelé sa sœur","après le dîner."]],
[287,3,["Ce qui lui faisait du bien","dans son ancienne habitude,","c'était cette liberté."]],
[303,2,["Moi, j'écris sur un bout de papier","ce que je dois faire demain."]],
[307,2,["En français aussi, on peut décrire","ce besoin avec une phrase simple."]],
[311,3,["Vous, à quel moment de la journée","aimeriez-vous pouvoir souffler,","même brièvement ?"]],
[319,2,["Qu'est-ce que tu dirais à ta sœur","si elle oubliait son goûter ?"]],
[323,2,["Tu surveillerais la date pour lui rappeler","ce qu'elle a fait de travers ?"]],
[332,2,["J'étais contente de pouvoir","reprendre le fil aussi vite."]],
[347,3,["Pour garder le rythme,","un détail concret aide aussi.","Par exemple, à quel moment","tu vas préparer ton sac ?"]],
[353,2,["Moi, j'aime bien décider avant d'être fatiguée","quelle sera ma version courte."]],
[355,3,["Pour la marche, c'est aller","jusqu'à la boîte aux lettres et revenir."]],
[365,3,["Chez moi, ça veut dire que je peux encore","faire quelque chose même si le plan change."]],
[368,3,["En hiver, quand il fait nuit avant","que je sorte du travail, je peux marcher le midi."]],
[371,2,["Quel détail rendrait votre habitude","plus facile demain ?"]],
[404,3,["Faire quelque chose régulièrement","jusqu'à ce que le geste devienne familier,","c'est en prendre l'habitude."]],
[426,2,["« Le samedi, jardiner m'aide à décrocher. »","À vous."]],
[441,2,["« Je pars un peu plus tôt pour avoir","une marge de manœuvre si le bus est en retard. »"]],
[445,2,["Vous en reconnaissez une que vous","pourriez employer aujourd'hui ?"]],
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
