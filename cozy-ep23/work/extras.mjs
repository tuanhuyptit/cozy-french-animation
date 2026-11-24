// en1.src + extras (looked up by text, not index) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
// find chunk index whose text contains s, searching forward from the last hit (or from `from`)
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

// ---------- extras: [text, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['Peut-être qu\'il vient de vendre la chaise', 'e=rire'],
  ['Tu me fais peur', 'e=gene'],
  ['Ça ne va rien te coûter', 'e=rire'],
  ['Ça m\'a soulagée', 'e=coeur'],
  ['« Ah, le verre d\'eau', 'e=surpris'],
  ['Il t\'a coûté combien, ce stylo', 'e=question'],
  ['J\'avais peur qu\'on pense', 'e=gene'],
  ['Tu croyais que les gens allaient lire', J({ mode: 'fact', bg: 'carnet', text: 'À l\'école, en France, on note les élèves sur 20.', number: '20', numberLabel: 'une note sur vingt', icon: 'etudes', en: 'In French schools, marks are out of 20.', stamp: 'FRANCE', textAt: 1 })],
  ['Et je fais parfois la même chose', 'BE'],
  ['Ça sent le vécu', 'e=rire'],
  ['je peux en parler au travail', 'i=travail:le travail'],
  ['Pour le cadeau, « ce mois-ci', J({ mode: 'word', note: '= c\'est plus cher que ce que j\'ai prévu de dépenser', icon: 'argent' })],
  ['Ou encore : « Ça dépasse mon budget', 'BE'],
  ['Dix minutes avec un vélo très lourd', 'e=rire'],
  ['Il est très pris le samedi', 'e=rire'],
  ['Oh, le cinéma du vendredi', 'e=idee'],
  ['Tu habites là depuis quand', 'e=question'],
  ['Elle a fait des crêpes', 'i=repas:des crêpes'],
  ['Il prend la poussière', 'e=triste'],
  ['Elle veut qu\'on reprenne vendredi', 'e=coeur'],
  ['Tu es trop attaché au monsieur', 'e=rire'],
  ['Pour une amie, Nora', 'i=amis:une amie'],
  ['Elle avait peur', 'e=gene'],
  ['Elle en riait', 'e=rire'],
  ['« Mettre de côté », ici', J({ mode: 'idiom', bg: 'craie', expr: 'mettre de côté', literal: 'to put on the side', meaning: 'to save money for later', icon: 'argent', ex: 'Je mets un peu de côté pour l\'été.', exEn: 'I\'m putting a bit aside for the summer.', meaningAt: 1 })],
  ['il faut déjà arriver au bout du mois', 'BE'],
  ['Ça fait plaisir à entendre', 'e=coeur'],
  ['Ça me donne une idée', 'e=idee'],
  ['qu\'on essaiera d\'organiser un dîner à six', 'i=repas:un dîner à six'],
  ['Même les gens qui regardent', 'e=rire'],
  ['ne me l\'envoie pas un dimanche soir', 'e=rire'],
  ['J\'ai failli prendre', 'e=gene'],
  ['Au moins, vous avez trouvé', 'e=rire'],
  ['Oui. « Ça vaut le coup »', J({ mode: 'mindmap', bg: 'liege', word: 'ça vaut le coup ?', items: ['le prix', 'le temps', 'l\'effort'] })],
  ['le temps ou l\'effort', 'BE'],
  ['pour du bon comté', 'i=repas:du bon comté'],
  ['Pour trois pots sans trou', 'e=rire'],
  ['Ça, tu pouvais le faire', 'e=coeur'],
  ['Ça lui a pris dix secondes', 'i=telephone:dix secondes'],
  ['C\'est resté', 'e=coeur'],
  ['Ça, j\'aurais aimé voir sa tête', 'e=rire'],
  ['Je suis fort pour remplir', 'e=gene'],
  ['Les messages peuvent attendre', 'i=telephone:les messages'],
  ['Et tu lui as annoncé quoi', 'e=question'],
  ['Que la tarte était dans une phase', 'e=rire'],
  ['de la farine sur la poignée', 'e=rire'],
  ['Ça m\'a fait du bien', 'e=coeur'],
  ['Oui, avec une machine à laver', 'e=rire'],
  ['pour revenir les mains vides', 'e=rire'],
  ['On peut commencer par', J({ mode: 'formula', bg: 'carnet', title: 'Pour raconter un bon moment', parts: ['Cette semaine,', 'j\'ai aimé', '+ infinitif'], ex: ['Cette semaine,', 'j\'ai aimé', 'marcher avec ma sœur'], en: 'This week, I enjoyed walking with my sister.', note: '+ parce que… = le petit détail', exAt: 2 })],
  ['parce qu\'on avait le temps de parler', 'BE'],
  ['Et pour parler d\'argent', J({ mode: 'fill', bg: 'liege', sentence: 'Ça vaut le ___ de prendre le train.', answer: 'coup', hint: 'ça vaut le… ?', en: 'It\'s worth taking the train.', reveal: 2 })],
  ['pour passer deux jours avec une amie', 'BE'],
  ['Il y a aussi « ça m\'a soulagée »', J({ mode: 'pronounce', bg: 'craie', parts: ['ça', 'm\'a', 'sou', 'la', 'gé(e)'], ipa: '/sa ma su.la.ʒe/', en: 'it was a relief', tip: 'Léa écrit « soulagée » avec un -e : c\'est une femme qui parle. On ne l\'entend pas.' })],
  ['On le dit ensemble : « Ça m\'a soulagée', 'BE'],
  ['Et pour finir, « rendre service »', J({ mode: 'match', bg: 'liege', pairs: [['mettre de côté', 'to put money aside'], ['ça m\'a soulagé(e)', 'it was a relief'], ['ça vaut le coup', 'it\'s worth it'], ['rendre service', 'to do a favour'], ['se débrouiller', 'to manage']] })],
  ['Et préciser juste après', 'BE'],
  ['Je peux te rendre service en arrêtant', 'e=rire'],
  ['à une photo par pied', 'e=rire'],
  ['Elle est libre vendredi', 'e=coeur'],
  ['qui vend un projecteur', 'r=surpris'],
  ['Et pour les crêpes, évidemment', 'e=rire'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Je connais les quatre pieds par cœur', 'par', 'cœur', { tag: 'expression', word: 'par cœur', ipa: '/paʁ kœʁ/', mean: 'by heart', ex: 'Ma fille connaît déjà cette chanson par cœur.', exEn: 'My daughter already knows this song by heart.' }],
  ['Vous aviez organisé une cagnotte', 'une', 'cagnotte', { tag: 'nom féminin', word: 'une cagnotte', ipa: '/yn ka.ɲɔt/', mean: 'a kitty, a group collection of money', ex: 'On a fait une cagnotte pour l\'anniversaire de Paul.', exEn: 'We set up a kitty for Paul\'s birthday.' }],
  ['Ça sent le vécu', 'ça', 'vécu', { tag: 'expression', word: 'ça sent le vécu', ipa: '/sa sɑ̃ lə ve.ky/', mean: 'that sounds like personal experience', ex: 'Tu parles des déménagements ? Ça sent le vécu !', exEn: 'You\'re talking about moving house? Sounds like experience!' }],
  ['Ou encore : « Ça dépasse mon budget', 'ça', 'budget', { tag: 'expression', word: 'ça dépasse mon budget', ipa: '/sa de.pɑs mɔ̃ byd.ʒɛ/', mean: 'it\'s over my budget', ex: 'Ce restaurant est très bon, mais ça dépasse mon budget.', exEn: 'This restaurant is very good, but it\'s over my budget.' }],
  ['malgré des débuts peu glorieux', 'peu', 'glorieux', { tag: 'adjectif', word: 'peu glorieux, peu glorieuse', ipa: '/pø ɡlɔ.ʁjø/', mean: 'not very glorious, a bit embarrassing', ex: 'Ma première crêpe a eu une fin peu glorieuse.', exEn: 'My first crêpe had a rather inglorious end.' }],
  ['Plus un objet à dépoussiérer', 'dépoussiérer', 'dépoussiérer', { tag: 'verbe', word: 'dépoussiérer', ipa: '/de.pu.sje.ʁe/', mean: 'to dust (off)', ex: 'Le samedi matin, je dépoussière les étagères.', exEn: 'On Saturday mornings, I dust the shelves.' }],
  ['combien elle allait toucher', 'toucher', 'toucher', { tag: 'verbe', word: 'toucher (un salaire)', ipa: '/tu.ʃe/', mean: 'to receive, to earn (money)', ex: 'Il touche son salaire à la fin du mois.', exEn: 'He gets paid at the end of the month.' }],
  ['devoir prévoir une solution de secours', 'une', 'secours', { tag: 'nom féminin', word: 'une solution de secours', ipa: '/yn sɔ.ly.sjɔ̃ də sə.kuʁ/', mean: 'a backup plan, a fallback', ex: 'S\'il pleut, notre solution de secours, c\'est le cinéma.', exEn: 'If it rains, our backup plan is the cinema.' }],
  ['J\'ai failli prendre', 'failli', 'failli', { tag: 'verbe', word: 'faillir (+ infinitif)', ipa: '/fa.jiʁ/', mean: 'to almost (do something)', ex: 'J\'ai failli rater mon train ce matin.', exEn: 'I almost missed my train this morning.' }],
  ['si ça vaut le coup pour toi', 'ça', 'coup', { tag: 'expression', word: 'ça vaut le coup', ipa: '/sa vo lə ku/', mean: 'it\'s worth it', ex: 'Le musée est loin, mais ça vaut le coup.', exEn: 'The museum is far, but it\'s worth it.' }],
  ['m\'a rendu service récemment', 'rendu', 'service', { tag: 'expression', word: 'rendre service (à quelqu\'un)', ipa: '/ʁɑ̃dʁ sɛʁ.vis/', mean: 'to do someone a favour', ex: 'Mon frère m\'a rendu service en gardant mon chat.', exEn: 'My brother did me a favour by looking after my cat.' }],
  ['j\'ai dit « je vais me débrouiller', 'me', 'débrouiller', { tag: 'verbe', word: 'se débrouiller', ipa: '/sə de.bʁu.je/', mean: 'to manage, to get by on your own', ex: 'Je ne parle pas bien italien, mais je me débrouille.', exEn: 'I don\'t speak Italian well, but I get by.' }],
  ['pour revenir les mains vides', 'les', 'vides', { tag: 'expression', word: 'les mains vides', ipa: '/le mɛ̃ vid/', mean: 'empty-handed', ex: 'Il est allé au marché et il est rentré les mains vides.', exEn: 'He went to the market and came back empty-handed.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const CH = { at1: [741, 323], leg: [690, 596], fab: [584, 433] };   // spots on fauteuil-jaune.jpg printed at x 640 y 400 w 560
const S = [
  { c: ['Mathieu, pourquoi est-ce qu', 'que quelqu\'un m\'empêche'], place: 'papier', beats: [
    { c: 'Mathieu, pourquoi', w: 'Mathieu,', do: 'photo', src: 'fauteuil-jaune.jpg', kind: 'print', x: 640, y: 400, width: 560, rot: -2 },
    { c: 'de chaise dans notre', w: 'mardi', do: 'write', text: 'depuis mardi…', x: 1400, y: 260, size: 96, color: '#b8552a' },
    { c: 'que quelqu\'un m\'empêche', w: 'empêche', do: 'stamp', text: 'Stop !', x: 1400, y: 540 },
  ] },
  { c: ['Depuis, la pub revient', 'Je connais les quatre pieds'], place: 'papier', beats: [
    { c: 'Depuis, la pub revient', w: 'Depuis,', do: 'photo', src: 'fauteuil-jaune.jpg', kind: 'print', x: 420, y: 400, width: 560, rot: 0, kb: [1, 1] },
    { c: 'Depuis, la pub revient', w: 'revient', do: 'count', labels: ['1 fois', '5 fois', '12 fois', '30 fois'], d: 2.2, x: 1500, y: 230 },
    { c: 'que j\'ouvre la météo', w: 'météo', do: 'note', text: 'la pub… sur la météo !', x: 1500, y: 500, rot: 3 },
    { c: 'Je connais les quatre pieds', w: 'pieds', do: 'label', text: 'les quatre pieds', at: [470, 596], x: 900, y: 700 },
  ] },
  { c: ['Bonjour tout le monde', 'que je possède déjà'], place: 'papier', beats: [
    { c: 'Bonjour tout le monde', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'la vraie vie, en français', y: 280, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 580, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 580, size: 110, color: '#5b7398' },
  ] },
  { c: ['Aujourd\'hui, on parle d\'argent', 'de lui sans s\'en rendre compte'], place: 'papier', beats: [
    { c: 'Aujourd\'hui, on parle', w: 'Aujourd\'hui,', do: 'title', text: 'L\'argent et le bonheur', y: 150, mark: 'bonheur' },
    { c: 'Aujourd\'hui, on parle', w: 'd\'argent', do: 'photo', src: 'bocal-pieces.jpg', kind: 'polaroid', x: 640, y: 500, width: 380, h: 300, cap: 'l\'argent' },
    { c: 'Qu\'est-ce qui change vraiment', w: 'change', do: 'dream', icon: 'b:heart', label: 'le bonheur ?', x: 1320, y: 500 },
  ] },
  { c: ['Et si vous êtes debout dans le métro', 'dans vos écouteurs'], place: 'papier', beats: [
    { c: 'Et si vous êtes debout', w: 'Et', do: 'photo', src: 'metro-paris.jpg', kind: 'print', x: 680, y: 400, width: 560 },
    { c: 'Et si vous êtes debout', w: 'métro,', do: 'draw', icon: 'x:headphones', x: 1420, y: 380, size: 260, label: 'vos écouteurs' },
  ] },
  { c: ['Vous aviez organisé une cagnotte', 'cinq petits cœurs sous le message'], place: 'papier', beats: [
    { c: 'Vous aviez organisé', w: 'Vous', do: 'chat', title: 'Cadeau de départ', x: 420, y: 400, msgs: [
      { who: 'Bureau', text: 'Une cagnotte : un week-end à deux ?', c: 'Oui. On nous proposait', w: 'week-end', hearts: 5, heartsAt: { c: 'cinq petits cœurs', w: 'cœurs' } }] },
    { c: 'ça faisait plus de cinquante', w: 'cinquante', do: 'wheel', value: '50 €', label: 'par personne', x: 1460, y: 280 },
    { c: 'Personne n\'avait dit oui', w: 'Personne', do: 'stamp', text: 'Personne n\'a dit oui', x: 1400, y: 580 },
  ] },
  { c: ['Alors qu\'un cœur peut vouloir dire', 'ou « je suis dans le bus'], place: 'papier', beats: [
    { c: 'Alors qu\'un cœur', w: 'Alors', do: 'draw', icon: 'b:heart', x: 960, y: 210, size: 240, label: 'un cœur =' },
    { c: '« j\'aime bien l\'idée', w: 'j\'aime', do: 'note', text: '« j\'aime bien l\'idée »', x: 620, y: 540, rot: -3 },
    { c: 'ou « je suis dans le bus', w: 'bus,', do: 'note', text: '« je suis dans le bus… »', x: 1300, y: 540, rot: 3, color: '#8fae8b' },
  ] },
  { c: ['Non. Une collègue a écrit avant moi', 'On peut faire quelque chose avec ça'], place: 'papier', beats: [
    { c: 'Non. Une collègue', w: 'Non.', do: 'chat', title: 'Cadeau de départ', x: 680, y: 400, msgs: [
      { who: 'Une collègue', text: 'J\'aimerais participer. Ce mois-ci, je peux mettre dix euros.', c: '« J\'aimerais participer', w: 'J\'aimerais' },
      { who: 'Une collègue', text: 'On peut faire quelque chose avec ça ?', c: 'On peut faire quelque chose', w: 'On' }] },
    { c: 'Ce mois-ci, je peux mettre dix euros', w: 'dix', do: 'wheel', value: '10 €', label: 'ce mois-ci', x: 1420, y: 330 },
  ] },
  { c: ['Quelqu\'un parle de sa nouvelle augmentation', 'Et au troisième'], place: 'papier', beats: [
    { c: 'Quelqu\'un parle', w: 'Quelqu\'un', do: 'title', text: 'Trois arrêts de métro', y: 170, mark: 'Trois' },
    { c: 'Quelqu\'un parle', do: 'flow', y: 450, items: [
      { text: '1er arrêt : contente pour la personne', c: 'Au premier arrêt', w: 'premier' },
      { text: '2e : j\'ai raté quelque chose ?', c: 'Au deuxième, tu te demandes', w: 'deuxième,' },
      { text: '3e : oublié de descendre !', c: 'Et au troisième', w: 'troisième,' }] },
  ] },
  { c: ['Mon vélo électrique', 'sur la table de la cuisine'], place: 'papier', beats: [
    { c: 'Mon vélo électrique', w: 'Mon', do: 'photo', src: 'velo-electrique.jpg', kind: 'print', x: 420, y: 390, width: 540 },
    { c: 'j\'ai roulé dix minutes', w: 'dix', do: 'count', labels: ['1 min', '5 min', '10 min'], d: 1.5, x: 1500, y: 250 },
    { c: 'l\'assistance ne marchait pas', w: 'marchait', do: 'battery', from: 0, to: 0, x: 1500, y: 480, d: .5, label: 'assistance : 0 %' },
    { c: 'La batterie était encore', w: 'batterie', do: 'stamp', text: 'Batterie oubliée !', x: 1450, y: 660 },
  ] },
  { c: ['Oui. Avec la batterie', 'je gagne vingt minutes'], place: 'papier', beats: [
    { c: 'Oui. Avec la batterie', w: 'Oui.', do: 'photo', src: 'velo-electrique.jpg', kind: 'polaroid', x: 600, y: 420, width: 380, h: 300, rot: -4, cap: 'avec la batterie !' },
    { c: 'je gagne vingt minutes', w: 'vingt', do: 'wheel', value: '20 min', label: 'gagnées sur mon trajet', x: 1340, y: 380 },
  ] },
  { c: ['Monsieur Bulle a toujours', 'et il ne va jamais à la médiathèque'], place: 'papier', beats: [
    { c: 'Monsieur Bulle a toujours', w: 'Monsieur', do: 'photo', src: 'levain.jpg', kind: 'polaroid', x: 640, y: 410, width: 360, h: 420, cap: 'Monsieur Bulle' },
    { c: 'Monsieur Bulle, c\'est son levain', w: 'levain.', do: 'define', word: 'le levain', tag: 'nom masculin', def: 'une pâte vivante pour faire le pain', en: 'sourdough starter', ex: 'Il vit dans son frigo.', defAt: { c: 'Monsieur Bulle, c\'est son levain', w: 'levain.' }, x: 1330, y: 360, until: { c: 'et il ne va jamais', w: 'jamais' } },
    { c: 'et il ne va jamais à la médiathèque', w: 'jamais', do: 'photo', src: 'mediatheque.jpg', kind: 'print', x: 1440, y: 430, width: 300, rot: 5, cap: 'la médiathèque : jamais !' },
  ] },
  { c: ['Il est derrière moi. Le projecteur.', 'à chercher un mur blanc'], place: 'papier', beats: [
    { c: 'Il est derrière moi', w: 'Il', do: 'photo', src: 'projecteur.jpg', kind: 'print', x: 620, y: 380, width: 580 },
    { c: 'J\'avais dit ça à tout le monde', do: 'list', title: 'Le cinéma du vendredi', x: 1390, y: 330, items: [
      { text: 'choisir un film', c: 'On allait choisir un film', w: 'film,' }, { text: 'faire du pop-corn', c: 'faire du pop-corn', w: 'pop-corn,' }, { text: 'inviter ma sœur', c: 'faire du pop-corn', w: 'sœur.' }] },
    { c: 'à chercher un mur blanc', w: 'mur', do: 'stamp', text: 'Pas de mur blanc !', x: 1390, y: 650 },
  ] },
  { c: ['Les deux objets promettaient', 'Avec le projecteur, tu as enfin appelé'], place: 'papier', beats: [
    { c: 'Les deux objets', w: 'Les', do: 'write', text: 'Deux objets…', x: 960, y: 130, size: 80, color: '#b8552a' },
    { c: 'Avec le vélo, tu as simplifié', w: 'vélo,', do: 'photo', src: 'velo-electrique.jpg', kind: 'polaroid', x: 600, y: 450, width: 360, h: 280, rot: -4, cap: 'un trajet plus simple' },
    { c: 'Avec le projecteur, tu as enfin', w: 'projecteur,', do: 'photo', src: 'projecteur.jpg', kind: 'polaroid', x: 1320, y: 450, width: 360, h: 280, rot: 3, cap: 'appeler ta sœur' },
  ] },
  { c: ['Le lendemain, elle m\'a raconté', 'devoir prévoir une solution de secours'], place: 'papier', tag: 'Nora|une amie', beats: [
    { c: 'Le lendemain, elle m', w: 'Le', do: 'photo', src: 'arret-bus-nuit.jpg', kind: 'print', x: 1500, y: 400, width: 420, rot: 3, cap: 'le dernier bus' },
    { c: 'à refaire ses calculs', w: 'ticket', do: 'receipt', title: 'TICKET DE CAISSE', x: 430, y: 400, lines: [
      { text: 'loyer', v: '€€€', c: 'Oui. Il y avait le loyer', w: 'loyer,' }, { text: 'téléphone', v: '€', c: 'le téléphone et tout en bas', w: 'téléphone' },
      { text: 'taxi ?', hand: true, c: 'le téléphone et tout en bas', w: 'taxi' }] },
  ] },
  { c: ['« J\'ai accepté un dîner', 'de ma banque qu\'une fois ce jour-là'], place: 'papier', tag: 'Nora|des heures fixes', beats: [
    { c: '« J\'ai accepté un dîner', w: 'accepté', do: 'quote', text: 'J\'ai accepté un dîner.', by: 'Nora', y: 280, mark: 'dîner.' },
    { c: 'de ma banque qu\'une fois', w: 'fois', do: 'stamp', text: 'Appli de la banque : 1 fois', x: 960, y: 580, color: '#6f8e6b' },
  ] },
  { c: ['Passer à la brocante avec une amie', 'comme d\'habitude'], place: 'papier', beats: [
    { c: 'Passer à la brocante', do: 'list', title: 'Mon week-end', x: 720, y: 400, items: [
      { text: 'la brocante avec une amie', icon: 'amis', c: 'Passer à la brocante', w: 'brocante' }, { text: 'des pots pour mes plantes', icon: 'nature', c: 'On cherchait des pots', w: 'pots' },
      { text: 'appeler ma grand-mère', icon: 'telephone', c: 'appeler ma grand-mère', w: 'grand-mère' }] },
    { c: 'Et le dimanche', w: 'dimanche,', do: 'calendar', labels: ['SAM', 'DIM'], d: 1.2, x: 1520, y: 340 },
  ] },
  { c: ['d\'un pot en forme de citron', 'sur les besoins d\'un cactus'], place: 'papier', beats: [
    { c: 'd\'un pot en forme', w: 'd\'un', do: 'note', text: 'un pot en forme de citron', x: 1380, y: 250, rot: 3 },
    { c: 'Non. Il n\'avait pas de trou', w: 'trou', do: 'stamp', text: 'Pas de trou au fond !', x: 1380, y: 520 },
    { c: 'sur les besoins d\'un cactus', w: 'cactus.', do: 'photo', src: 'cactus-pot.jpg', kind: 'polaroid', x: 620, y: 420, width: 340, h: 400, rot: -3, cap: 'les besoins d\'un cactus' },
  ] },
  { c: ['Quand une amie m\'a proposé', 'dans la poche du devant'], place: 'papier', beats: [
    { c: 'Quand une amie m', w: 'Quand', do: 'photo', src: 'valise-rouge.jpg', kind: 'print', x: 420, y: 400, width: 540 },
    { c: 'j\'ai dit « je vais me débrouiller', w: 'débrouiller', do: 'write', text: '« Je vais me débrouiller. »', x: 1420, y: 240, size: 64 },
    { c: 'Puis j\'ai réalisé', w: 'ravie', do: 'heart', label: 'elle était ravie', x: 1420, y: 450, broken: false },
    { c: 'j\'ai glissé une carte', w: 'carte', do: 'note', text: 'une carte du voyage', x: 1420, y: 650, rot: -3 },
  ] },
  { c: ['J\'ai vu la bibliothécaire commencer', 'Un livre en six minutes'], place: 'papier', beats: [
    { c: 'J\'ai vu la bibliothécaire', w: 'J\'ai', do: 'photo', src: 'mediatheque.jpg', kind: 'print', x: 560, y: 410, width: 400, rot: -3 },
    { c: 'Elle a dit : « Pour choisir', w: 'choisir,', do: 'note', text: '« Pour choisir, oui. Pour hésiter, ça dépend de vous. »', x: 1360, y: 300, rot: 2 },
    { c: 'Un livre en six minutes', w: 'six', do: 'wheel', value: '6 min', label: 'un livre', x: 1360, y: 600, size: 110 },
  ] },
  { c: ['Puis j\'ai acheté deux parts', 'On a eu le temps de marcher'], place: 'papier', beats: [
    { c: 'Puis j\'ai acheté', w: 'Puis', do: 'photo', src: 'quiche.jpg', kind: 'print', x: 600, y: 400, width: 540, rot: -2 },
    { c: 'Puis j\'ai acheté', do: 'flow', x: 1390, y: 400, items: [
      { text: 'deux parts de quiche', c: 'de quiche à la boulangerie', w: 'quiche' }, { text: 'le temps de marcher', c: 'On a eu le temps', w: 'marcher' }] },
  ] },
  { c: ['Justement. Regarde la photo maintenant', 'Et le tissu a l\'air doux'], place: 'papier', beats: [
    { c: 'Justement. Regarde', w: 'Justement.', do: 'photo', src: 'fauteuil-jaune.jpg', kind: 'print', x: 640, y: 400, width: 560, rot: 0, kb: [1, 1] },
    { c: 'Si le monsieur et le beau salon', w: 'coupés,', do: 'stamp', text: 'Sans le monsieur', x: 1480, y: 380, until: { c: 'L\'accoudoir. Ça manque', w: 'L\'accoudoir.' } },
    { c: 'L\'accoudoir. Ça manque', w: 'L\'accoudoir.', do: 'zoom', x: 741, y: 323, s: 1.3, until: { c: 'Et le tissu a l\'air doux', w: 'Et' } },
    { c: 'L\'accoudoir. Ça manque', w: 'L\'accoudoir.', do: 'label', text: 'l\'accoudoir', at: CH.at1, x: 1120, y: 190 },
    { c: 'Et le tissu a l\'air doux', w: 'tissu', do: 'label', text: 'le tissu doux', at: CH.fab, x: 1160, y: 600 },
  ] },
  { c: ['Mon amie a tiré une feuille', 'et un cactus beaucoup trop grand'], place: 'papier', beats: [
    { c: 'Mon amie a tiré', w: 'Mon', do: 'draw', icon: 'x:pencil', x: 1500, y: 230, size: 180 },
    { c: 'et m\'a dessiné le fameux pot', w: 'citron.', do: 'write', text: 'le pot en citron', x: 760, y: 300, size: 96 },
    { c: 'Elle lui a ajouté quatre trous', w: 'trous', do: 'write', text: '+ quatre trous énormes', x: 760, y: 470, size: 72, color: '#b8552a' },
    { c: 'et un cactus beaucoup', w: 'cactus', do: 'photo', src: 'cactus-pot.jpg', kind: 'polaroid', x: 1460, y: 500, width: 280, h: 320, rot: 6, cap: 'trop grand !' },
  ] },
  { c: ['Oui. Je viens de recevoir un message', 'Elle est libre vendredi'], place: 'papier', beats: [
    { c: 'Oui. Je viens de recevoir', w: 'Oui.', do: 'chat', title: 'Ma sœur', x: 960, y: 400, msgs: [
      { who: 'Ma sœur', text: 'Je suis libre vendredi !', c: 'Elle est libre vendredi', w: 'libre' }] },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of ['heartsAt', 'defAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs']) if (r[k]) r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    if (r.right && typeof r.right.c === 'string') r.right = { ...r.right, c: res(r.right.c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
