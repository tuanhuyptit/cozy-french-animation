// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[6,3,["Que tu sois dans le métro, chez toi","ou en train de finir ton café","avant de retourner au bureau,"]],
[10,3,["The Cozy French, c'est ton podcast de français","pour apprendre simplement."]],
[44,3,["À minuit, je cherchais encore une vidéo","pour prouver à un ami","qu'il se trompait sur un film."]],
[58,3,["Je vois.","Chez moi, il faisait encore gris","à quatre heures de l'après-midi,"]],
[70,3,["Incroyable.","Mais tu avais décidé de passer un week-end calme,","ou ça s'est fait tout seul ?"]],
[73,2,["Au début, j'attendais de voir","si quelqu'un allait proposer un truc."]],
[95,4,["Exactement.","On est souvent si occupés à expliquer,","à prouver, à parler","qu'on oublie le pouvoir","d'être simplement silencieux."]],
[99,3,["Aujourd'hui, on va voir comment","se concentrer sur soi et rester silencieux","peut vraiment changer ta vie."]],
[105,3,["Se concentrer sur soi, ici, c'est revenir","à ce qu'on veut faire et à ce qu'on ressent."]],
[108,4,["Ça demande parfois de laisser","une phrase en suspens,","le temps de savoir si on a envie de la dire."]],
[113,4,["Tu la sens prête à sortir,","puis tu prends une gorgée de café","et tu te rends compte","que la discussion avance très bien sans elle."]],
[117,4,["Voilà.","Et parfois, cette gorgée te donne juste le temps","de trouver la phrase que tu voulais vraiment dire."]],
[126,2,["et des pistes de réflexion","à faire à ton rythme."]],
[161,4,["En relevant la tête,","j'ai vu que le gars cherchait la pince de sa barre","et qu'une dame à côté","comptait ses répétitions à mi-voix."]],
[173,1,["« Ça marche, merci. »","Elle voulait le siège,"]],
[192,3,["Je jouais pour un public","alors que les gens étaient trop occupés","à penser à leur propre vie."]],
[198,2,["Exactement.","Quand j'ai arrêté de me raconter des excuses,"]],
[225,5,["Le troisième commençait","par « Ensemble, autrement »,","ce qui est ma façon professionnelle de dire","« Au secours, quelqu'un peut parler ? »"]],
[250,3,["La première fois, pendant que je parlais,","je cherchais déjà sur son visage","un signe d'approbation."]],
[256,2,["tu peux finir par oublier","ce que tu voulais dire au départ."]],
[258,3,["Si ça t'arrive, commence par repérer","le blanc qui te paraît gênant."]],
[274,2,["Tout le monde relève la tête","parce qu'elle vient de poser la question","dont on avait besoin."]],
[276,2,["C'est comme quand on baisse la radio en voiture","pour entendre les indications."]],
[287,5,["Il y a des gens qui nous appellent surtout","quand ils veulent un conseil, de l'attention","ou juste quelqu'un à qui se plaindre."]],
[294,2,["J'aimais l'écouter,","mais dès que je disais que j'étais occupée,"]],
[301,5,["Toutes.","Un jeudi, mon thé refroidissait sur la table","et j'étais debout dans la cuisine","à lui détailler mon repas,","mon linge et le dossier que je devais finir."]],
[312,3,["Complètement vidée,","comme quand il ne te reste","plus d'énergie pour rien."]],
[325,4,["J'avais même ouvert la bouche,","puis j'ai rangé ma tasse dans l'évier","avant de répondre","« Samedi, je pourrai vraiment t'écouter »."]],
[330,3,["Mais si une amie proche ne répond plus","et prend ses distances sans un mot,","je peux aussi le vivre comme une punition."]],
[339,3,["Si tu connais ça,","tu peux laisser ton téléphone de côté","jusqu'au moment que tu as proposé."]],
[355,2,["Un simple « non » peut suffire","quand tu as déjà répondu clairement."]],
[371,2,["et que vingt minutes plus tard","on relit des captures d'écran."]],
[395,3,["et je me suis demandé","si j'étais prêt à passer mon trajet","à défendre mon délai de réponse."]],
[408,3,["Il ne savait même pas","que j'avais failli transformer sa phrase","en affaire d'État."]],
[424,3,["Tu peux choisir","de ne pas nourrir une provocation","et quand même parler franchement à la personne","si la remarque continue à te peser."]],
[432,2,["Parfois la meilleure réponse","est l'absence de réponse."]],
[438,4,["Quand je parle trop de ce que je prévois de faire,","j'ai déjà dépensé une partie de mon énergie","avant de commencer."]],
[450,3,["Mais j'avais déjà choisi","les jours de publication,","et j'avais même imaginé le nom du compte."]],
[465,3,["Pendant une semaine","j'ai comparé des comptes de dessin,","et le crayon est resté dans le tiroir."]],
[475,2,["Il avait encore un petit air","de pomme de terre du côté de sa mère."]],
[483,2,["et parfois quelqu'un attend de voir","si tu vas te planter."]],
[485,2,["C'est fatigant de faire entrer","toutes ces voix dans ton salon."]],
[487,3,["Voilà.","Préserver un objectif, c'est le garder à l'abri","le temps qu'il prenne forme."]],
[511,2,["et que cette fois quelqu'un d'autre","pouvait choisir le resto suivant."]],
[519,2,["Il a ajouté","« Avant, on pouvait compter sur toi »."]],
[521,4,["Une partie de moi était déjà en train","de chercher les horaires du dernier métro","pour lui montrer que j'étais toujours le même."]],
[525,3,["Attends.","Est-ce qu'il te reprochait vraiment de partir tôt","ou est-ce qu'il avait peur de moins te voir ?"]],
[529,3,["Je lui ai demandé","« C'est mon heure de départ qui t'embête ? »","Il m'a dit qu'on ne s'était presque pas vus","depuis un mois."]],
[546,3,["Et tu peux aussi laisser passer le réflexe","de présenter la liste de tout ce que tu as fait","pour cette personne."]],
[549,3,["Oui.","Il y a des gens qui regrettent surtout","la version de toi qui répondait à toute heure."]],
[555,3,["Avoir de la pudeur, ici, c'est avoir du mal","à montrer directement ce qu'on ressent."]],
[571,2,["même si tout le monde","ne marche pas avec toi à chaque saison."]],
[584,4,["Elle m'a demandé","si j'avais passé une bonne journée,","et j'ai juste répondu","« Oui, j'ai fait de la soupe et j'ai lu »."]],
[596,2,["puis elle m'a demandé","si j'avais mis des poireaux dans la soupe."]],
[630,3,["Tu prends une gorgée","et tu réalises seulement à ce moment-là","qu'il faisait du bruit depuis une heure."]],
[638,3,["Oui.","On dit « être en paix avec une décision »","quand on l'a acceptée","et qu'on arrête de refaire le débat dans sa tête."]],
[646,2,["Exactement.","Leur silence parle plus fort que le bruit."]],
[672,2,["et demande-toi","« Qu'est-ce que je veux vraiment dire ? »"]],
[675,3,["Parfois, tu vas reprendre","ce que tu étais en train de faire,","et ça te suffira."]],
[681,4,["Et c'est le point de départ de la vraie confiance.","Le silence et la concentration","sont des super-pouvoirs, même en chaussons."]],
[710,2,["Répète","« Je n'aime pas être sous les projecteurs. »"]],
[728,2,["Répète cette fois","« Il y a eu un silence gênant. »"]],
[731,3,["Ça peut vouloir dire","que quelque chose continue,","ou revient si souvent","qu'on a l'impression que ça ne s'arrête jamais."]],
[748,2,["À toi","« Je cherchais l'approbation de mes collègues. »"]],
[751,2,["Ça veut dire fatiguer énormément,","au point qu'il ne te reste","presque plus d'énergie."]],
[768,2,["Répète","« Je n'ai pas toujours besoin de me justifier. »"]],
[790,4,["Selon le jour, tu auras peut-être besoin","d'en dire une à quelqu'un ou de te dire l'autre."]],
[798,2,["ou une décision que tu as déjà expliquée une fois."]],
[802,2,["Tu peux commencer par","« J'aimerais moins me justifier quand… »"]],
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
