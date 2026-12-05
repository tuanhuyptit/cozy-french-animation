// en1.src + extras (chunk numbers of chunks3.txt) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

// ---------- extras: [chunk, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  [20, 'e=surpris'],
  [23, 'e=rire r=rire'],
  [25, 'e=gene'],
  [33, 'e=coeur'],
  [36, 'e=gene'],
  [48, 'e=rire r=rire'],
  [61, 'i=etudes:le niveau B2'],
  [75, 'i=telephone:vos commentaires'],
  [79, 'e=question'],
  [84, 'i=voyage:le billet de train'],
  [87, 'e=rire r=rire'],
  [109, 'i=argent:son argent'],
  [110, 'e=question'],
  [111, 'e=gene'],
  [123, 'i=pluie:trempée'],
  [134, 'e=rire r=rire'],
  [141, 'e=gene'],
  [145, J({ mode: 'word', bg: 'liege', note: '= accepter d\'attendre pour un plaisir plus tard', icon: 'musique' })], [151, 'BE'],
  [154, 'i=musique:ce festival'],
  [174, 'e=rire'],
  [176, J({ mode: 'transform', bg: 'craie', title: 'Le plaid, présenté comment ?', from: '« *amélioration des conditions de travail* »', to: '« J\'avais passé *une mauvaise journée*. »', fromTag: 'une raison trouvée après', toTag: 'la vraie raison', label: 'justifier une dépense', en: '"I\'d had a bad day."', changeAt: 6 })], [187, 'BE'],
  [181, 'e=rire'],
  [201, 'e=rire r=rire'],
  [202, J({ mode: 'word', bg: 'carnet', note: '= une épargne de précaution', icon: 'argent' })], [208, 'BE'],
  [213, 'e=coeur'],
  [225, 'e=rire'],
  [227, 'i=argent:payer'],
  [231, J({ mode: 'compare', bg: 'craie', title: '« petit week-end tout simple »', left: { head: 'dans la vidéo', sub: '30 secondes plus tard…', items: [{ text: 'une maison', at: 3 }, { text: 'une piscine', at: 3 }] }, right: { head: 'chez toi', sub: 'selon tes moyens', items: [{ text: 'un pique-nique', at: 5 }, { text: 'au parc', at: 5 }] } })], [237, 'BE'],
  [259, 'e=idee'],
  [273, 'e=surpris r=rire'],
  [274, 'e=coeur'],
  [275, J({ mode: 'mindmap', bg: 'liege', word: 'les dépenses plaisir', icon: 'soleil', items: [{ text: 'le loisir', at: 5 }, { text: 'le confort', at: 5 }, { text: 'une sortie', at: 6 }, { text: 'un atelier', at: 6 }, { text: '« facultatives »', at: 8 }] })], [290, 'BE'],
  [310, 'e=question'],
  [314, J({ mode: 'steps', bg: 'carnet', title: 'Avant d\'acheter', items: [{ text: 'faire une pause', at: 0 }, { text: '« À quoi ce choix va servir ? »', at: 7 }, { text: '« Qu\'est-ce que ça me permet ? »', at: 9 }, { text: '« Pourquoi j\'y pense maintenant ? »', at: 10 }] })], [324, 'BE'],
  [318, 'e=rire r=rire'],
  [326, 'i=repas:dîner'],
  [328, 'e=gene'],
  [338, J({ mode: 'truefalse', bg: 'craie', q: 'Le coût d\'opportunité, c\'est le prix de la table.', answer: false, reveal: 3, explain: 'C\'est le cours de dessin auquel on renonce.' })], [347, 'BE'],
  [341, 'e=surpris'],
  [350, 'e=idee'],
  [368, 'i=lecture:une liseuse'],
  [376, 'e=idee'],
  [381, 'i=etudes:un atelier de langue'],
  [382, 'e=question'],
  [391, J({ mode: 'idiom', bg: 'liege', expr: 'joindre les deux bouts', literal: 'to join the two ends', meaning: 'to make ends meet', ex: 'Ce mois-ci, on a du mal à joindre les deux bouts.', exEn: 'This month, we\'re struggling to make ends meet.', meaningAt: 4 })], [399, 'BE'],
  [399, 'e=triste'],
  [406, 'e=coeur'],
  [423, 'e=rire r=rire'],
  [436, J({ mode: 'fill', bg: 'carnet', sentence: 'J\'ai acheté ça sur un ___ de tête.', answer: 'coup', hint: 'sur un coup de tête', en: 'I bought it on a whim.', reveal: 3 })], [439, 'BE'],
  [446, 'i=musique:au concert'],
  [464, 'e=rire'],
  [485, 'i=sport:la patinoire'],
  [516, 'i=repas:le repas du dimanche'],
  [557, 'i=travail:mes heures de travail'],
  [562, J({ mode: 'match', bg: 'craie', pairs: [['un virement', 'a transfer'], ['un devis', 'a quote'], ['pétrir', 'to knead'], ['s\'abriter', 'to shelter'], ['un relevé', 'a statement']], reveal: 3 })], [567, 'BE'],
  [576, 'e=coeur'],
  [584, 'i=famille:ma sœur'],
  [585, 'e=question'],
  [587, 'e=rire r=rire'],
  [592, 'e=coeur'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// ---------- vocab: [chunk text, first token, last token, entry] ----------
cur = 0;
const V = [
  ['vous faites un virement', 'virement', 'virement', { tag: 'nom masculin', word: 'un virement', ipa: '/œ̃ viʁ.mɑ̃/', mean: 'a (bank) transfer', ex: 'J\'ai fait un virement à ma sœur pour le cadeau.', exEn: 'I made a transfer to my sister for the present.' }],
  ['Disons que j\'avais prévu large.', 'prévu', 'large', { tag: 'expression', word: 'prévoir large', ipa: '/pʁe.vwaʁ laʁʒ/', mean: 'to allow plenty (of food, time, money)', ex: 'Pour le pique-nique, on a prévu large : il reste des sandwichs.', exEn: 'We planned generously for the picnic: there are sandwiches left.' }],
  ['Ton agenda ne prend pas la carte', 'prend', 'carte', { tag: 'expression', word: 'prendre la carte', ipa: '/pʁɑ̃.dʁə la kaʁt/', mean: 'to accept card payments', ex: 'Le petit café du coin ne prend pas la carte.', exEn: 'The little café on the corner doesn\'t take cards.' }],
  ['reçoit le relevé', 'le', 'relevé', { tag: 'nom masculin', word: 'un relevé (de compte)', ipa: '/œ̃ ʁəl.ve/', mean: 'a (bank) statement', ex: 'Je regarde mon relevé une fois par mois.', exEn: 'I look at my bank statement once a month.' }],
  ['C\'est là que la gratification différée', 'gratification', 'différée', { tag: 'expression', word: 'la gratification différée', ipa: '/la ɡʁa.ti.fi.ka.sjɔ̃ di.fe.ʁe/', mean: 'delayed gratification', ex: 'Économiser pour un voyage, c\'est de la gratification différée.', exEn: 'Saving for a trip is delayed gratification.' }],
  ['Justifier une dépense,', 'Justifier', 'dépense', { tag: 'expression', word: 'justifier une dépense', ipa: '/ʒys.ti.fje yn de.pɑ̃s/', mean: 'to justify an expense', ex: 'Il cherche toujours une bonne raison pour justifier ses dépenses.', exEn: 'He always looks for a good reason to justify his spending.' }],
  ['de perdre du temps à pétrir.', 'pétrir', 'pétrir', { tag: 'verbe', word: 'pétrir', ipa: '/pe.tʁiʁ/', mean: 'to knead (dough)', ex: 'Le boulanger pétrit la pâte à quatre heures du matin.', exEn: 'The baker kneads the dough at four in the morning.' }],
  ['Tu avais un matelas de sécurité ?', 'un', 'sécurité', { tag: 'expression', word: 'un matelas de sécurité', ipa: '/œ̃ ma.tla də se.ky.ʁi.te/', mean: 'a financial safety cushion, emergency fund', ex: 'Avant de changer de travail, elle s\'est fait un matelas de sécurité.', exEn: 'Before changing jobs, she built up a safety cushion.' }],
  ['Mais j\'ai pu demander un devis', 'un', 'devis', { tag: 'nom masculin', word: 'un devis', ipa: '/œ̃ də.vi/', mean: 'a quote, an estimate', ex: 'Le plombier m\'a envoyé un devis pour la salle de bains.', exEn: 'The plumber sent me a quote for the bathroom.' }],
  ['de mettre de côté pour les coups durs.', 'les', 'durs', { tag: 'expression', word: 'les coups durs', ipa: '/le ku dyʁ/', mean: 'hard times, tough blows', ex: 'Mes amis ont toujours été là dans les coups durs.', exEn: 'My friends have always been there in hard times.' }],
  ['Et « vivre selon ses moyens »,', 'vivre', 'moyens', { tag: 'expression', word: 'vivre selon ses moyens', ipa: '/vivʁ sə.lɔ̃ se mwa.jɛ̃/', mean: 'to live within your means', ex: 'Depuis qu\'il est étudiant, il apprend à vivre selon ses moyens.', exEn: 'Since he became a student, he\'s been learning to live within his means.' }],
  ['On s\'est abritées de la pluie', 's\'est', 'abritées', { tag: 'verbe', word: 's\'abriter', ipa: '/sa.bʁi.te/', mean: 'to shelter, to take cover', ex: 'On s\'est abrités sous un arbre pendant l\'orage.', exEn: 'We took shelter under a tree during the storm.' }],
  ['qu\'on range dans les dépenses plaisir.', 'les', 'plaisir', { tag: 'nom féminin', word: 'les dépenses plaisir', ipa: '/le de.pɑ̃s ple.ziʁ/', mean: 'fun spending, treats (in a budget)', ex: 'Ce mois-ci, mes dépenses plaisir, c\'est un concert.', exEn: 'This month, my fun spending is a concert.' }],
  ['c\'est le coût d\'opportunité.', 'le', 'd\'opportunité', { tag: 'nom masculin', word: 'le coût d\'opportunité', ipa: '/lə ku dɔ.pɔʁ.ty.ni.te/', mean: 'the opportunity cost', ex: 'Le coût d\'opportunité d\'une soirée télé, c\'est parfois un bon livre.', exEn: 'The opportunity cost of a TV evening is sometimes a good book.' }],
  ['de joindre les deux bouts,', 'joindre', 'bouts', { tag: 'expression', word: 'joindre les deux bouts', ipa: '/ʒwɛ̃dʁ le dø bu/', mean: 'to make ends meet', ex: 'Avec deux petits boulots, il arrive à joindre les deux bouts.', exEn: 'With two small jobs, he manages to make ends meet.' }],
];
const BR = [];
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories (chunk numbers) ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 7], place: 'papier', beats: [
    { c: 0, w: 'Le', do: 'bank', x: 380, y: 420, title: 'Le jour de paie', balance: 240, steps: [{ text: 'Salaire', amount: 1850, icon: 'argent', c: 0, w: 'tomber' }, { text: 'Virement → livret A', amount: -300, icon: 'k:tirelire', c: 5, w: 'virement' }] },
    { c: 2, w: 'faites', do: 'write', text: 'Les 5 premières minutes ?', x: 1420, y: 400, size: 66, color: '#2f4d7a' },
    { c: 4, w: 'Première', do: 'stamp', text: 'Option 1', x: 1420, y: 600 },
  ] },
  { c: [11, 15], place: 'carte', beats: [
    { c: 11, w: 'Troisième', do: 'map', x: 620, y: 420, pins: [{ city: 'Marseille', label: 'aller-retour', c: 12, w: 'Marseille' }] },
    { c: 13, w: 'congé', do: 'stamp', text: '0 jour de congé', x: 1400, y: 380, color: '#c8553d' },
    { c: 14, w: 'choisi', do: 'write', text: '… mais la place est choisie !', x: 1400, y: 600, size: 58, color: '#2f4d7a' },
  ] },
  { c: [17, 19], place: 'papier', beats: [
    { c: 17, w: 'vous', do: 'list', title: 'Option 4', x: 620, y: 420, items: [{ text: 'le loyer', c: 17, w: 'loyer' }, { text: 'une raclette pour deux', icon: 'repas', c: 18, w: 'raclette' }] },
    { c: 19, w: 'seul', do: 'stamp', text: 'seul !', x: 1400, y: 420, color: '#c8553d' },
  ] },
  { c: [26, 28], place: 'papier', beats: [
    { c: 26, w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Mettre de côté ou profiter ?', y: 290, mark: 'Cozy' },
    { c: 28, w: 'Mathieu', do: 'write', text: 'Léa & Mathieu', x: 960, y: 620, size: 110, color: '#b8552a' },
  ] },
  { c: [37, 39], place: 'papier', beats: [
    { c: 37, w: 'Je', do: 'icons', y: 400, items: [{ icon: 'k:clef', label: 'une clé', c: 37, w: 'clé' }, { icon: 'x:smartphone', label: 'une vidéo', c: 38, w: 'vidéo' }, { icon: 'k:vis', label: 'une vis… perdue', c: 39, w: 'vis' }] },
    { c: 39, w: 'Quatre', do: 'stamp', text: '4 minutes', x: 960, y: 660 },
  ] },
  { c: [43, 47], place: 'papier', beats: [
    { c: 43, w: 'On', do: 'tug', title: 'Un peu partagée', left: { label: 'la sortie samedi', icon: 'amis' }, right: { label: 'mon budget', icon: 'argent' }, steps: [{ v: -0.7, c: 44, w: 'envie' }, { v: 0.2, c: 45, w: 'agenda' }, { v: 0.8, c: 46, w: 'budget' }] },
  ] },
  { c: [50, 54], place: 'papier', beats: [
    { c: 50, w: 'On', do: 'vs', left: { icon: 'k:tirelire', label: 'mettre de côté' }, right: { icon: 'soleil', label: 'profiter maintenant' }, mid: 'ou' },
    { c: 53, w: 'culpabiliser', do: 'stamp', text: 'culpabiliser ×2', x: 960, y: 660, color: '#c8553d' },
  ] },
  // ---------- after 2 min: one per anecdote ----------
  { c: [92, 104], place: 'papier', beats: [
    { c: 92, w: 'Le', do: 'advisors', y: 410, title: 'Le jour de paie, dans ma tête', lines: [{ side: 'l', text: '« Pense aux factures. »', c: 95, w: 'factures' }, { side: 'r', text: '« Tu as travaillé tout le mois ! »', c: 97, w: 'travaillé' }, { side: 'r', text: '« On fête ça ? »', c: 98, w: 'fêter' }, { side: 'l', text: 'un tableau gris…', c: 102, w: 'tableau' }, { side: 'r', text: 'une terrasse + des invités', c: 103, w: 'terrasse' }] },
  ] },
  { c: [112, 122], place: 'papier', beats: [
    { c: 112, w: 'J\'ai', do: 'cart', y: 410, title: 'Juste vérifier une date…', total: false, items: [{ text: 'un plaid à carreaux', icon: 'k:couverture', c: 114, w: 'plaid' }], buyAt: { c: 121, w: 'livraison' }, doneText: 'Commandé en 3 min !' },
  ] },
  { c: [135, 140], place: 'papier', beats: [
    { c: 135, w: 'Le', do: 'handoff', y: 440, title: '« Tu verras avec lui »', item: { icon: 'k:recu', label: 'le relevé' }, from: { label: 'ce soir' }, to: { label: 'la semaine prochaine' }, handAt: { c: 138, w: 'relevé' }, thanks: false },
    { c: 140, w: 'toxique', do: 'stamp', text: 'un peu toxique', x: 960, y: 690, color: '#c8553d' },
  ] },
  { c: [169, 174], place: 'papier', beats: [
    { c: 169, w: 'J\'ai', do: 'flow', y: 480, items: [{ text: 'un robot pâtissier', icon: 'k:bol', c: 169, w: 'robot' }, { text: 'ne plus pétrir', icon: 'x:clock', c: 171, w: 'pétrir' }, { text: 'un dimanche entier', icon: 'x:calendar', c: 172, w: 'dimanche' }] },
    { c: 174, w: 'gagné', do: 'stamp', text: 'du temps gagné ?', x: 960, y: 700, color: '#c8553d' },
  ] },
  { c: [189, 200], place: 'papier', beats: [
    { c: 189, w: 'côté', do: 'cushion', y: 400, title: 'Trois imprévus, une semaine', cushion: 'un peu d\'argent de côté', items: [{ text: 'la roue arrière', icon: 'k:velo', c: 191, w: 'roue' }, { text: 'le lave-linge', icon: 'k:lavelinge', c: 194, w: 'lave-linge' }, { text: 'une facture', icon: 'k:recu', c: 196, w: 'payée' }] },
  ] },
  { c: [239, 242], place: 'papier', beats: [
    { c: 239, w: 'Si', do: 'jars', y: 410, title: 'À quoi ça sert ?', jars: [{ name: 'de côté', start: 15 }, { name: 'le lave-linge', start: 10, color: '#5b7398' }], drops: [{ jar: 0, text: '+ quelque chose', fill: 40, c: 239, w: 'côté' }, { jar: 0, text: 'à quoi ça sert ?', fill: 55, c: 240, w: 'sert' }, { jar: 1, text: 'voilà !', fill: 80, c: 242, w: 'lave-linge' }] },
  ] },
  { c: [246, 258], place: 'carte', beats: [
    { c: 246, w: 'Une', do: 'map', x: 560, y: 420, pins: [{ city: 'Arles', label: 'Arles', c: 247, w: 'Arles' }] },
    { c: 250, w: 'J\'avais', do: 'list', title: 'Deux jours à Arles', x: 1380, y: 340, items: [{ text: 'une librairie', icon: 'lecture', c: 250, w: 'librairie' }, { text: 'je peux me le permettre', c: 252, w: 'permettre' }, { text: 'une chambre simple', c: 255, w: 'chambre' }, { text: 'une visite guidée', c: 256, w: 'visite' }] },
  ] },
  { c: [267, 272], place: 'papier', beats: [
    { c: 267, w: 'Ça', do: 'icons', y: 470, items: [{ icon: 'pluie', label: 'la pluie', c: 268, w: 'pluie' }, { icon: 'x:home', label: 'une porte cochère', c: 269, w: 'porte' }, { icon: 'x:e-happy', label: 'deux chaises prêtées', c: 271, w: 'chaises' }] },
    { c: 272, w: 'Six', do: 'write', text: 'six mois après…', x: 960, y: 700, size: 70, color: '#b8552a' },
  ] },
  { c: [292, 305], place: 'papier', beats: [
    { c: 292, w: 'quand', do: 'advisors', y: 410, title: 'Trois semaines… puis la quatrième', lines: [{ side: 'l', text: '« Pas de cinéma. »', c: 293, w: 'cinéma' }, { side: 'l', text: '« Pas de sortie. »', c: 294, w: 'sortie' }, { side: 'l', text: '« Pas même le marché. »', c: 295, w: 'marché' }, { side: 'r', text: 'deux places pour un spectacle', c: 298, w: 'spectacle' }, { side: 'r', text: 'le brunch', c: 299, w: 'brunch' }, { side: 'r', text: 'une boîte de jeux', c: 300, w: 'boîte' }], winAt: { c: 304, w: 'bureau' }, win: 'r', winText: 'mot de passe changé' },
  ] },
  { c: [329, 335], place: 'papier', beats: [
    { c: 329, w: 'peser', do: 'balance', y: 400, title: 'Peser le pour et le contre', items: [{ side: 'l', text: 'recevoir quatre personnes', c: 332, w: 'recevoir' }, { side: 'r', text: 'ranger la table', c: 333, w: 'ranger' }, { side: 'r', text: 'un autre projet', c: 334, w: 'projet' }, { side: 'r', text: 'le cours de dessin', c: 335, w: 'dessin' }] },
  ] },
  { c: [355, 365], place: 'papier', beats: [
    { c: 355, w: 'premier', do: 'cart', y: 410, title: 'Les petites dépenses voyagent en groupe', total: false, add: 'Ajouter', items: [{ text: 'des mots fléchés', price: 2, icon: 'k:carnet', c: 356, w: 'carnet' }, { text: 'un magazine', icon: 'lecture', c: 360, w: 'magazine' }, { text: 'un jus', icon: 'k:verre', c: 361, w: 'jus' }, { text: 'un jeu', icon: 'x:smartphone', c: 362, w: 'regarderais' }] },
  ] },
  { c: [410, 416], place: 'papier', beats: [
    { c: 410, w: 'Ce', do: 'write', text: 'respirer maintenant… et après', x: 960, y: 230, size: 72, color: '#2f4d7a' },
    { c: 413, w: 'Parfois', do: 'vs', y: 520, left: { icon: 'k:tirelire', label: 'de l\'argent pour un imprévu' }, right: { icon: 'k:train', label: 'le train pour voir une amie' }, mid: 'ou' },
  ] },
  { c: [418, 422], place: 'papier', beats: [
    { c: 418, w: 'Ça', do: 'advisors', y: 410, title: 'Mes deux collègues', lines: [{ side: 'l', text: 'protéger l\'avenir', c: 418, w: 'expliquer' }, { side: 'r', text: 'sans abandonner le présent', c: 419, w: 'tête' }], bothAt: { c: 422, w: 'asseoir' }, bothText: 'à la même table' },
  ] },
  { c: [470, 476], place: 'papier', beats: [
    { c: 470, w: 'C\'est', do: 'cushion', y: 400, title: 'Un matelas de sécurité', cushion: 'une épargne de précaution', items: [{ text: 'des lunettes cassées', icon: 'k:lunettes', c: 473, w: 'lunettes' }, { text: 'la franchise de l\'assurance', icon: 'k:recu', c: 474, w: 'franchise' }] },
  ] },
  { c: [543, 547], place: 'papier', beats: [
    { c: 543, w: 'Si', do: 'vs', left: { icon: 'k:casserole', label: 'repeindre la cuisine' }, right: { icon: 'k:photo', label: 'l\'atelier photo' }, mid: '≠' },
    { c: 547, w: 'coût', do: 'stamp', text: 'le coût d\'opportunité', x: 960, y: 680 },
  ] },
  { c: [588, 591], place: 'papier', beats: [
    { c: 588, w: 'Tu', do: 'handoff', y: 420, title: 'Pour une fois…', item: { icon: 'repas', label: 'la raclette' }, from: { label: 'aujourd\'hui' }, to: { label: 'demain' }, handAt: { c: 590, w: 'prévu' }, thanksAt: { c: 591, w: 'demain' } },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
