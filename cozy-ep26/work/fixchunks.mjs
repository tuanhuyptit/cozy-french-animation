// regroup chunks: [start, n, [pieces]] → chunks3.json/.txt (pieces counted in tokens)
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('chunks2.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('tokens.json', 'utf8'));
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const cnt = p => p.split(/\s+/).filter(w => norm(w) !== '').length;
const FIX = [
[3,2,["Que vous nous écoutiez dans le tram","ou sous une couverture,"]],
[11,2,["Oui, mais j'avais déjà mis","un ticket de caisse dans cette poche."]],
[17,2,["Et là, rien que d'être assis,","je me sens mieux.","Et toi ?"]],
[64,5,["La dernière fois, quelqu'un nous a dit","qu'il écoutait en pliant du linge","et qu'il avait répété une phrase à une chaussette."]],
[74,3,["Vérité.","Le matin, je prends rarement des risques","avant d'avoir mangé."]],
[77,3,["Quel petit truc te reste en tête","alors que tu as dit à la personne","que ce n'était rien ?"]],
[80,2,["Ah. Tu veux que je lâche le morceau","tout de suite."]],
[99,3,["J'avais surtout détesté","revenir avec mes verres et découvrir","que douze personnes attendaient que je chante."]],
[103,2,["Carrément.","Le lendemain, elle m'a envoyé une vidéo."]],
[127,1,["Ils avaient un projecteur rouge,","ça m'a arrangé."]],
[128,3,["Pour vous qui jouez, vous pouvez répondre","sans raconter toute l'histoire."]],
[136,3,["Moi, au premier couplet, j'avais encore envie","de me cacher derrière les verres."]],
[140,3,["D'accord.","Ce matin, juste avant d'ouvrir tes mails,","à quoi tu pensais ?"]],
[148,3,["Oui. Mais j'oubliais tellement de manger","que le papier aurait mieux fait","de dire « tartines »."]],
[155,3,["Pourtant, à chaque fois","que la boîte mail s'ouvrait,","j'avais la boule au ventre."]],
[158,2,["Tu avais peur qu'on t'en veuille","si ça arrivait trop tard ?"]],
[163,1,["Ça se passait vraiment comme ça","à l'extérieur ?"]],
[167,3,["Dans ma tête, il était déjà midi","et tout le monde me demandait des comptes."]],
[172,2,["Oui. On a envoyé le dossier à midi","et ajouté la photo plus tard."]],
[191,2,["Et on peut s'arrêter là","si on n'a pas envie d'en dire plus."]],
[193,2,["D'accord.","Tu veux une action pour finir le matin ?"]],
[201,2,["J'ai éclaté de rire","parce que même dans ta gare,","on doit attendre pour manger."]],
[210,2,["À une période, on avait préparé","plusieurs évènements à la suite."]],
[224,3,["Puis un midi, une collègue","m'a retrouvée dans l'escalier","avec ma soupe dans un gobelet."]],
[237,2,["Et que j'avais honte","d'avoir mis autant de temps à le dire."]],
[243,2,["Elle m'a demandé","depuis quand je mangeais dans l'escalier."]],
[247,3,["J'ai compris que ça faisait longtemps","que je cherchais des petits coins","pour tenir jusqu'au soir."]],
[250,2,["J'ai fini par demander de l'aide","et par parler de la charge de travail."]],
[252,2,["Tu as utilisé le mot « burn-out »","à ce moment-là ?"]],
[256,3,["Ça a pris du temps","avant que le travail prenne de nouveau","une place supportable dans mes journées."]],
[259,2,["Il y a une différence","entre ton matin stressant avec la photo","et cette période entière."]],
[273,5,["Oui. Et la première phrase avait été très simple :","« Je suis à bout. »","Si vous cherchez vos mots, vous pouvez aussi dire","« ça fait un moment que je me sens comme ça »."]],
[285,2,["Action.","Là, ça me ferait du bien de jouer un peu."]],
[287,3,["D'accord.","Tu nous fais un bulletin d'info trafic","de ta première journée","après avoir changé de ville."]],
[316,3,["J'allais dire que c'était une information de trop,","mais je veux savoir où était la bouilloire."]],
[341,3,["J'aurais dit : « Oui, tout va bien,","je commence lundi. »","Le lundi, tout allait plutôt bien."]],
[344,2,["Le samedi soir avait juste été","plus difficile que je l'avais prévu."]],
[346,1,["Le format de ton bulletin","marche bien, finalement."]],
[367,2,["D'accord.","Quel soir récent t'a surprise","par ce que tu ressentais ?"]],
[378,2,["L'appartement m'a paru très silencieux","tout d'un coup."]],
[385,2,["Comme si ça m'empêchait","de ressentir autre chose à vingt et une heures."]],
[411,2,["même si elle n'a pas parlé de ton sentiment","pendant cinq minutes."]],
[413,2,["Oui. Et je ne me serais pas sentie à l'aise","d'en parler à tout le monde."]],
[432,5,["Oui. Tu sais garder deux émotions dans une phrase.","Maintenant, on va voir si tu peux garder","six chaises dans la même phrase."]],
[459,2,["J'ai failli dire","« ces six serges sont chez Chaise »."]],
[464,1,["Vous pouvez reprendre juste","« ces six chaises »."]],
[465,1,["Puis essayez la phrase entière","si ça vous plaît."]],
[517,1,["« Je me suis dégonflé. »","Moi, pour le karaoké,"]],
[539,1,["Si vous aviez une carte","à retourner maintenant,"]],
[541,4,["Pour « vérité », vous pouvez écrire :","« Ce matin, je me sentais… parce que… »","Ou dire ce qui vous a pris au dépourvu","cette semaine."]],
[549,4,["Et si vous changez d'avis","après avoir retourné la carte,","vous pouvez dire","« finalement, je choisis vérité »."]],
[553,1,["Mathieu a du papier,","on peut refaire la carte."]],
[556,2,["Et dites-nous en commentaire","quelle carte vous avez choisie."]],
[559,2,["et vous pouvez rester aussi discrets","que vous voulez."]],
[563,3,["Si vous avez ri, cherché un mot","ou répété une phrase à votre tasse,"]],
[574,2,["Non. Mais je viens de te voir","chercher tes clés dans ta poche."]],
[578,2,["Ta dernière action sera","de les mettre dans ta poche."]],
[584,2,["Et Serge, si tu nous écoutes,","garde-moi une chaise."]],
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
