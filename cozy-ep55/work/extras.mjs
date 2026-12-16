// en1.src + extras (direct chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep55/): sh work/rebuild.sh
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
const J = o => 'B=' + JSON.stringify(o);
const X = [
  // emotes
  [7, 'e=surpris'], [12, 'e=idee'], [17, 'e=rire'], [40, 'e=rire'], [41, 'e=gene'], [57, 'e=question'], [85, 'e=rire'], [87, 'e=gene'],
  [96, 'e=surpris'], [102, 'e=gene'], [115, 'e=rire'], [118, 'e=triste'], [122, 'e=question'], [140, 'e=rire'], [146, 'e=rire'],
  [165, 'e=surpris'], [175, 'e=triste'], [180, 'e=gene'], [181, 'e=rire'], [195, 'e=idee'], [213, 'e=idee'], [234, 'e=rire'],
  [253, 'e=surpris'], [264, 'e=coeur'], [273, 'e=gene'], [299, 'e=triste'], [305, 'e=triste'], [309, 'e=coeur'], [322, 'e=rire'],
  [330, 'e=triste'], [363, 'e=gene'], [366, 'e=idee'], [373, 'e=idee'], [406, 'e=triste'], [431, 'e=question'], [434, 'e=gene'],
  [452, 'e=surpris'], [465, 'e=coeur'], [474, 'e=rire'], [481, 'e=surpris'], [498, 'e=coeur'], [522, 'e=coeur'], [545, 'e=rire'],
  [553, 'e=gene'], [558, 'e=coeur'],
  // illustrations
  [142, 'i=travail:la communication'], [241, 'i=rendezvous:un portrait pour jeudi'],
  [279, 'i=etudes:reprendre des études'], [303, 'i=temps:encore un an'], [324, 'i=etudes:les cours à distance'],
  [376, 'i=amis:l\'équipe'], [476, 'i=lecture:tes articles'], [512, 'i=temps:la semaine prochaine'],
  // boards
  [31, J({ mode: 'word', bg: 'liege', note: '= décider, concrètement, ce qu\'on fait de sa vie' })], [34, 'BE'],
  [97, J({ mode: 'compare', bg: 'carnet', title: 'Ce que j\'ai dit… et ce que je pensais',
    left: { head: 'à voix haute', sub: 'ce que j\'ai dit', items: [{ text: '« Comme vous voulez »', at: 0 }, { text: '« je peux faire les deux »', at: 1 }] },
    right: { head: 'dans ma tête', sub: 'ce que je voulais dire', items: [{ text: 'je suis capable de faire les deux', at: 3 }, { text: 'une nette préférence !', at: 5 }] } })], [103, 'BE'],
  [134, J({ mode: 'sort', bg: 'craie', title: 'Ce que je sais / ce que j\'imagine',
    left: { head: 'Je sais', sub: 'on me l\'a dit', sym: '✓' }, right: { head: 'J\'imagine', sub: 'sans demander', sym: '?' },
    items: [{ text: 'l\'avis de toute l\'association', side: 'r', at: 1 }, { text: 'Mireille m\'a parlé', side: 'l', at: 4 }, { text: 'elle pensait le contraire', side: 'l', at: 5 }] })], [139, 'BE'],
  [246, J({ mode: 'steps', bg: 'carnet', title: 'Dire oui… avec une condition', items: [{ text: '« Je veux bien m\'en charger. »', at: 0 },
    { text: '« Par contre, pour que ce soit prêt jeudi, »', at: 1 }, { text: '« il faudrait décaler les appels… »', at: 2 }, { text: '« Qu\'est-ce qui t\'arrange ? »', at: 4 }] })], [252, 'BE'],
  [272, J({ mode: 'idiom', bg: 'craie', expr: 'quand on veut, on peut', literal: 'when you want, you can', meaning: 'where there\'s a will, there\'s a way',
    ex: 'Tu verras, quand on veut, on peut !', exEn: 'You\'ll see, where there\'s a will, there\'s a way!', meaningAt: 1 })], [277, 'BE'],
  [345, J({ mode: 'starter', bg: 'craie', title: 'Pour que ce soit possible…', starters: ['Pour que ce soit possible,', 'il faudrait que…'],
    examples: [{ lines: ['qu\'il puisse rentrer chez lui', 'après les cours.'], at: 4 }, { lines: ['qu\'il puisse suivre les cours', 'depuis chez lui.'], at: 5 },
      { lines: ['que Mireille soit disponible', 'le jeudi.'], at: 9 }] })], [356, 'BE'],
  [385, J({ mode: 'rescue', bg: 'liege', kit: 'pour rouvrir une discussion', phrases: [{ text: 'Dis, tu aurais deux minutes ?', when: 'pour commencer', at: 1 },
    { text: 'J\'aimerais revenir sur ce qu\'on a décidé.', when: 'pour revenir sur une décision', at: 6 }] })], [392, 'BE'],
  [393, J({ mode: 'sketch', bg: 'liege', title: 'En situation : après la réunion' })], [405, 'BE'],
  [448, J({ mode: 'word', bg: 'carnet', word: 'j\'y tiens', tag: 'expression', ipa: '/ʒi tjɛ̃/', mean: 'it matters to me, I care about it',
    ex: 'Cette vieille photo, j\'y tiens beaucoup.', exEn: 'That old photo means a lot to me.', note: '= c\'est important pour moi' })], [450, 'BE'],
  [456, J({ mode: 'mistake', bg: 'liege', title: 'Une question… ou trois ?', wrong: '« Laquelle vous a le plus marqué, et pourquoi ? »',
    right: '« Vous vous souvenez de la première lettre ? »', rightAt: 7, note: 'une seule question, simple et concrète' })], [464, 'BE'],
  [525, J({ mode: 'starter', bg: 'carnet', title: 'À vous !', starters: ['Jusqu\'ici,', 'À partir de la semaine prochaine, j\'aimerais…'],
    examples: [{ lines: ['j\'écoutais le français toute seule.', 'parler avec quelqu\'un.'], at: 3 }] })], [530, 'BE'],
  [536, J({ mode: 'match', bg: 'craie', title: 'Quatre expressions à retenir', pairs: [['décaler', 'to push back'], ['pénible', 'annoying, a pain'],
    ['se charger de', 'to take care of'], ['se donner du mal', 'to make a big effort']] })], [543, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// [chunk, first word, last word, entry]
const V = [
  [31, 'prendre', 'main', { tag: 'expression', word: 'prendre sa vie en main', ipa: '/pʁɑ̃.dʁə sa vi ɑ̃ mɛ̃/', mean: 'to take charge of your life', ex: 'À trente ans, elle a décidé de prendre sa vie en main.', exEn: 'At thirty, she decided to take charge of her life.' }],
  [57, 'son', 'importance', { tag: 'expression', word: 'avoir son importance', ipa: '/a.vwaʁ sɔ̃.n‿ɛ̃.pɔʁ.tɑ̃s/', mean: 'to matter, to be significant', ex: 'Chaque détail a son importance.', exEn: 'Every detail matters.' }],
  [109, 's\'en', 'charger', { tag: 'verbe', word: 'se charger de (qqch)', ipa: '/sə ʃaʁ.ʒe də/', mean: 'to take care of, to take on (something)', ex: 'Je me charge des boissons pour la fête.', exEn: 'I\'ll take care of the drinks for the party.' }],
  [124, 'vois', 'venir', { tag: 'expression', word: 'voir venir (qqn)', ipa: '/vwaʁ və.niʁ/', mean: 'to see what someone is getting at', ex: 'Je te vois venir, tu veux mon dernier biscuit !', exEn: 'I can see where this is going, you want my last biscuit!' }],
  [133, 'pénible', 'pénible', { tag: 'adjectif', word: 'pénible', ipa: '/pe.nibl/', mean: 'annoying, a pain; tiresome', ex: 'Ce bruit de travaux est vraiment pénible.', exEn: 'That construction noise is really annoying.' }],
  [146, 'point', 'faible', { tag: 'nom masculin', word: 'un point faible', ipa: '/œ̃ pwɛ̃ fɛbl/', mean: 'a weak spot, a weakness', ex: 'Le chocolat, c\'est mon point faible.', exEn: 'Chocolate is my weak spot.' }],
  [168, 'me', 'aperçue', { tag: 'verbe', word: 's\'apercevoir (que)', ipa: '/sa.pɛʁ.sə.vwaʁ/', mean: 'to realise, to notice (that)', ex: 'Je me suis aperçu que j\'avais oublié mes clés.', exEn: 'I realised I had forgotten my keys.' }],
  [224, 'me', 'travailler', { tag: 'expression', word: 'travailler (qqn) (familier)', ipa: '/tʁa.va.je/', mean: 'to bother someone, to prey on their mind', ex: 'Cette remarque me travaille depuis hier.', exEn: 'That remark has been bothering me since yesterday.' }],
  [248, 'décaler', 'décaler', { tag: 'verbe', word: 'décaler', ipa: '/de.ka.le/', mean: 'to push back, to move (a time or date)', ex: 'On peut décaler le dîner à vingt heures ?', exEn: 'Can we push dinner back to eight o\'clock?' }],
  [315, 'faire', 'rentrée', { tag: 'expression', word: 'faire sa rentrée', ipa: '/fɛʁ sa ʁɑ̃.tʁe/', mean: 'to start the new school year', ex: 'Ma fille fait sa rentrée en CP lundi.', exEn: 'My daughter starts first grade on Monday.' }],
  [416, 'prenaient', 'peine', { tag: 'expression', word: 'prendre la peine (de + infinitif)', ipa: '/pʁɑ̃.dʁə la pɛn də/', mean: 'to take the trouble (to do something)', ex: 'Merci d\'avoir pris la peine de m\'écrire.', exEn: 'Thank you for taking the trouble to write to me.' }],
  [462, 'faciliter', 'tâche', { tag: 'expression', word: 'faciliter la tâche (à qqn)', ipa: '/fa.si.li.te la taʃ/', mean: 'to make things easier (for someone)', ex: 'Une liste de courses me facilite la tâche.', exEn: 'A shopping list makes things easier for me.' }],
  [481, 'mal', 'donné', { tag: 'expression', word: 'se donner du mal', ipa: '/sə dɔ.ne dy mal/', mean: 'to go to a lot of trouble, to work hard at it', ex: 'Il s\'est donné du mal pour préparer ce repas.', exEn: 'He went to a lot of trouble to cook this meal.' }],
  [504, 'vivement', 'vivement', { tag: 'adverbe', word: 'vivement', ipa: '/viv.mɑ̃/', mean: 'strongly, warmly (conseiller vivement = to strongly recommend)', ex: 'Je vous conseille vivement ce petit restaurant.', exEn: 'I strongly recommend this little restaurant.' }],
];
const BR = V.map(([i, a, b]) => [FR[i], a, b]);
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  // ---- 0–2 min: dense hook ----
  { c: [0, 6], place: 'papier', beats: [
    { c: 0, w: 'Léa', do: 'title', text: 'Le premier jeudi de juin', y: 200, mark: 'jeudi' },
    { c: 4, w: 'ouvrir', do: 'icons', y: 480, items: [{ icon: 'k:clef', label: 'ouvrir une salle', c: 4, w: 'ouvrir' }, { icon: 'k:chaise', label: 'trente chaises', c: 4, w: 'chaises' },
      { icon: 'cafe', label: 'du café', c: 5, w: 'café' }, { icon: 'hiver', label: 'le chauffage ?', c: 6, w: 'chauffage' }] },
  ] },
  { c: [8, 14], place: 'papier', beats: [
    { c: 8, w: 'Non', do: 'quote', text: 'Comme vous voulez', x: 960, y: 240 },
    { c: 10, w: 'premier', do: 'calendar', labels: ['sept.', 'oct.', 'nov.', 'déc.', 'janv.', 'juin'], x: 480, y: 520, d: 3 },
    { c: 11, w: 'mois', do: 'count', labels: ['×1', '×6', '×12'], x: 1440, y: 520, d: 1.6 },
    { c: 14, w: 'trois', do: 'stamp', text: 'trois petits mots', x: 960, y: 640, color: RED },
  ] },
  { c: [21, 25], place: 'papier', beats: [
    { c: 21, w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 180, mark: 'Cozy' },
    { c: 23, w: 'ton', do: 'draw', icon: 'cafe', x: 960, y: 420, label: 'ton petit coin tranquille' },
    { c: 24, w: 'pour', do: 'write', text: 'le français vrai', x: 960, y: 650, size: 52, color: BLUE },
  ] },
  { c: [27, 28], place: 'papier', beats: [
    { c: 27, w: 'Aujourd\'hui', do: 'petitpas', title: 'Aujourd\'hui, on parle de…', steps: [{ text: 'dès maintenant', c: 28, w: 'maintenant' },
      { text: 'dans quelques années…', c: 28, w: 'avoir' }], goal: 'une vie qui nous plaît' },
  ] },
  { c: [37, 41], place: 'papier', beats: [
    { c: 37, w: 'si', do: 'unveil', icon: 'hiver', cover: 'cloche', revealAt: { c: 40, w: 'chauffage' }, label: 'allumer le chauffage' },
  ] },
  { c: [44, 46], place: 'papier', beats: [
    { c: 44, w: 'Vous', do: 'list', title: 'Dans cet épisode', x: 960, y: 420, items: [{ text: 'exprimer une préférence', icon: 'b:heart', c: 44, w: 'préférence' },
      { text: 'revenir sur une décision', icon: 'x:arrow', c: 45, w: 'revenir' }, { text: 'proposer une autre solution', icon: 'x:target', c: 46, w: 'proposer' }] },
  ] },
  { c: [53, 56], place: 'papier', beats: [
    { c: 53, w: 'C\'était', do: 'title', text: 'La rentrée de l\'association', y: 200 },
    { c: 54, w: 'douzaine', do: 'count', labels: ['×4', '×8', '×12'], x: 520, y: 480, d: 1.4 },
    { c: 55, w: 'tarte', do: 'draw', icon: 'k:gateau', x: 1400, y: 470, label: 'une tarte aux mirabelles' },
  ] },
  // ---- after 2 min ----
  { c: [59, 68], place: 'papier', beats: [
    { c: 59, w: 'On', do: 'list', title: 'Les tâches de l\'année', x: 600, y: 420, items: [{ text: 'accueillir les gens le jeudi', icon: 'k:clef', c: 61, w: 'accueillir' },
      { text: 'deux personnes : reportages sonores', icon: 'x:microphone', c: 63, w: 'reportages' }] },
    { c: 65, w: 'commerces', do: 'write', text: 'les commerces qui ont disparu', x: 1420, y: 300, size: 44, color: BLUE },
    { c: 67, w: 'balade', do: 'draw', icon: 'x:headphones', x: 1420, y: 520, label: 'une balade à écouter' },
  ] },
  { c: [75, 78], place: 'papier', beats: [
    { c: 75, w: 'Il', do: 'draw', icon: 'x:letter', x: 520, y: 420, label: 'toutes les lettres' },
    { c: 76, w: 'plaignaient', do: 'write', text: 'contre la programmation !', x: 1400, y: 330, size: 46, color: RED },
    { c: 78, w: 'adorerais', do: 'heart', label: 'j\'adorerais les lire', x: 1400, y: 560 },
  ] },
  { c: [80, 85], place: 'papier', beats: [
    { c: 80, w: 'Et', do: 'title', text: 'Qui veut faire les entretiens ?', y: 180 },
    { c: 82, w: 'deux', do: 'icons', y: 440, items: [{ icon: '✋', label: 'une main', c: 82, w: 'mains' }, { icon: '✋', label: 'deux mains', c: 82, w: 'levées' },
      { icon: 'k:assiette', label: '… une assiette', c: 84, w: 'assiette' }] },
    { c: 85, w: 'tarte', do: 'stamp', text: 'La tarte !', x: 960, y: 660, color: RED },
  ] },
  { c: [92, 95], place: 'papier', beats: [
    { c: 92, w: 'Ensuite', do: 'form', head: 'Les tâches', q: 'Tu préfères…', options: ['la salle', 'les enregistrements'], hover: [{ c: 93, w: 'salle' }, { c: 95, w: 'enregistrements' }] },
  ] },
  { c: [108, 118], place: 'papier', beats: [
    { c: 108, w: 'Il', do: 'draw', icon: 'x:e-happy', x: 480, y: 400, label: 'Mireille : la salle' },
    { c: 113, w: 'content', do: 'draw', icon: 'k:clef', x: 960, y: 400, label: '« tellement content ! »' },
    { c: 116, w: 'trois', do: 'write', text: 'trois mois à se faire plaisir', x: 960, y: 650, size: 46, color: BLUE },
    { c: 118, w: 'personne', do: 'stamp', text: 'personne n\'est content', x: 1440, y: 320, color: RED },
  ] },
  { c: [149, 152], place: 'papier', beats: [
    { c: 149, w: 'de', do: 'status', title: 'Le petit tableau', items: [{ text: 'Partenaire 1', state: 'ok', c: 151, w: 'répondu' },
      { text: 'Partenaire 2', state: 'slow', c: 152, w: 'qui' }, { text: 'Partenaire 3', state: 'stop', c: 152, w: 'rappeler' }],
      okText: 'a répondu', slowText: 'à rappeler', stopText: 'pas de réponse' },
  ] },
  { c: [160, 164], place: 'papier', beats: [
    { c: 160, w: 'Ça', do: 'title', text: 'Un « petit » tableau ?', y: 170 },
    { c: 161, w: 'faire', do: 'clock', x: 520, y: 420, d: 1.5 },
    { c: 161, w: 'dix', do: 'write', text: 'le faire : dix minutes', x: 520, y: 640, size: 44, color: BLUE },
    { c: 162, w: 'Relancer', do: 'count', labels: ['×1', '×10', '×30'], x: 1400, y: 400, d: 1.6 },
    { c: 164, w: 'semaine', do: 'write', text: 'une bonne partie de la semaine', x: 1400, y: 640, size: 40, color: RED },
  ] },
  { c: [167, 169], place: 'papier', beats: [
    { c: 167, w: 'j\'ai', do: 'draw', icon: 'x:files', x: 420, y: 420, label: 'les articles publiés' },
    { c: 168, w: 'aucun', do: 'text', text: 'aucun !', x: 1500, y: 640, size: 56, color: RED },
  ] },
  { c: [177, 180], place: 'papier', beats: [
    { c: 177, w: 'J\'ai', do: 'scroll', title: 'Mon discours (préparé dans le métro)', lines: [{ text: 'J\'aimerais écrire des articles…', c: 178, w: 'préparé' },
      { text: '… aller sur place, discuter avec les gens…', c: 178, w: 'métro' }, { text: '… et faire un peu moins de tableaux.', c: 179, w: 'demandé' }],
      cutAt: { c: 180, w: 'Très' }, keep: '« Très bien, merci. Et toi ? »' },
  ] },
  { c: [186, 189], place: 'papier', beats: [
    { c: 186, w: 'Oui', do: 'draw', icon: 'k:agenda', x: 520, y: 420, label: 'son agenda' },
    { c: 188, w: 'portrait', do: 'write', text: 'un portrait à faire vendredi', x: 1400, y: 380, size: 46, color: BLUE },
    { c: 189, w: 'Tu', do: 'stamp', text: 'Oui !', x: 1400, y: 600, color: GREEN },
  ] },
  { c: [192, 197], place: 'papier', beats: [
    { c: 192, w: 'Trois', do: 'load', title: 'Quelque chose en plus', meter: 'ma semaine', items: [{ text: 'mon tableau', c: 193, w: 'tableau' },
      { text: 'les articles', c: 193, w: 'articles' }, { text: '… le soir, chez moi', c: 194, w: 'soir' }] },
  ] },
  { c: [217, 222], place: 'papier', beats: [
    { c: 217, w: 'À', do: 'tug', title: 'Les clés… ou les entretiens ?', left: { label: 'la salle', icon: 'k:clef' },
      right: { label: 'les entretiens', icon: 'x:microphone' }, steps: [{ v: -0.6, c: 219, w: 'utile' }, { v: 0.5, c: 222, w: 'enregistrement' }] },
  ] },
  { c: [226, 229], place: 'papier', beats: [
    { c: 226, w: 'Oui', do: 'draw', icon: 'k:serviette', x: 520, y: 420, label: 'sous la douche' },
    { c: 229, w: 'questions', do: 'dream', icons: ['x:question', '★', 'x:question'], label: 'des questions formidables', x: 1400, y: 400 },
  ] },
  { c: [257, 260], place: 'papier', beats: [
    { c: 257, w: 'Elle', do: 'load', title: 'On partage', items: [{ text: 'les appels', c: 257, w: 'appels' }, { text: 'le portrait', c: 257, w: 'partie' },
      { text: 'le suivi des événements', c: 258, w: 'mois' }], shareAt: { c: 259, w: 'répartir' }, share: [{ text: 'ma responsable', icon: 'x:user' }, { text: 'moi', icon: 'x:e-happy' }],
      endText: 'un événement sur deux' },
  ] },
  { c: [284, 289], place: 'papier', beats: [
    { c: 284, w: 'À', do: 'flap', title: 'Gare de Bordeaux', lines: ['FIN DES COURS 21:00', 'DERNIER TRAIN 20:40'] },
    { c: 289, w: 'quand', do: 'write', text: 'Le train part quand même…', x: 960, y: 680, size: 50, color: RED },
  ] },
  { c: [292, 298], place: 'papier', beats: [
    { c: 292, w: 'Et', do: 'chat', title: 'Mon copain', x: 960, y: 420, msgs: [{ text: 'Regarde : une annonce de covoiturage !', me: true, c: 293, w: 'annonces' },
      { text: 'Et celle-là ?', me: true, c: 294, w: 'répondait' }, { text: 'Tu crois vraiment que je n\'ai pas pensé à la voiture ?', who: 'lui', c: 297, w: 'crois' }] },
  ] },
  { c: [305, 313], place: 'papier', beats: [
    { c: 305, w: 'Il', do: 'draw', icon: 'x:e-sad', x: 420, y: 400, label: 'il était triste' },
    { c: 306, w: 'trousse', do: 'draw', icon: 'x:pencils', x: 960, y: 400, label: 'une trousse' },
    { c: 312, w: 'bleue', do: 'write', text: 'bleue, avec deux fermetures', x: 960, y: 650, size: 46, color: BLUE },
    { c: 313, w: 'fils', do: 'heart', label: 'choisie avec son fils', x: 1500, y: 400 },
  ] },
  { c: [319, 322], place: 'papier', beats: [
    { c: 319, w: 'Je', do: 'draw', icon: 'x:home', x: 420, y: 420, label: 'je suis passé le voir' },
    { c: 320, w: 'cartes', do: 'write', text: 'aux cartes, avec son fils', x: 960, y: 260, size: 50, color: BLUE },
    { c: 321, w: 'trois', do: 'count', labels: ['10 c', '1 €', '2 €', '3 €'], x: 1500, y: 440, d: 2 },
  ] },
  { c: [340, 343], place: 'papier', beats: [
    { c: 340, w: 'D\'abord', do: 'clock', x: 520, y: 420, d: 2 },
    { c: 342, w: 'refus', do: 'stamp', text: 'REFUS', x: 1400, y: 330, color: RED },
    { c: 343, w: 'fichu', do: 'write', text: '« tout est fichu »', x: 1400, y: 560, size: 52, color: RED },
  ] },
  { c: [360, 363], place: 'papier', beats: [
    { c: 360, w: 'Tu', do: 'draw', icon: 'x:headphones', x: 1500, y: 380, size: 120, label: 'le matériel' },
    { c: 361, w: 'De', do: 'write', text: '« De loin. »', x: 520, y: 380, size: 64, color: BLUE },
    { c: 362, w: 'distance', do: 'stamp', text: 'À quelle distance ?', x: 960, y: 620, color: RED },
  ] },
  { c: [366, 372], place: 'papier', beats: [
    { c: 366, w: 'Personne', do: 'title', text: 'Qui fait quoi ?', y: 180 },
    { c: 367, w: 'mener', do: 'draw', icon: 'x:e-happy', x: 520, y: 430, label: 'Mathieu : l\'entretien' },
    { c: 368, w: 'enregistre', do: 'draw', icon: 'x:microphone', x: 1400, y: 430, label: 'quelqu\'un d\'autre : le son' },
    { c: 371, w: 'questions', do: 'write', text: 'et les questions, avec l\'équipe', x: 960, y: 660, size: 44, color: BLUE },
  ] },
  { c: [408, 411], place: 'papier', beats: [
    { c: 408, w: 'Tu', do: 'write', text: 'Et si Léa avait dit oui ?', x: 960, y: 200, size: 56, color: BLUE },
    { c: 410, w: 'tarte', do: 'draw', icon: 'k:gateau', x: 520, y: 440, label: 'une part de tarte' },
    { c: 411, w: 'excellent', do: 'draw', icon: 'x:e-joy', x: 1400, y: 440, label: 'un excellent moment' },
  ] },
  { c: [414, 417], place: 'papier', beats: [
    { c: 414, w: 'Ses', do: 'draw', icon: 'x:letter', x: 420, y: 430, label: 'ses lettres' },
    { c: 417, w: 'timbre', do: 'draw', icon: 'x:stamp', x: 1500, y: 430, label: 'un timbre pour râler' },
  ] },
  { c: [420, 429], place: 'papier', beats: [
    { c: 420, w: 'En', do: 'chat', title: 'Une autre proposition', x: 960, y: 420, msgs: [{ text: 'J\'avais une idée autour du courrier des spectateurs.', me: true, c: 420, w: 'idée' },
      { text: 'Moi, je voulais surtout lui parler de son équipe.', who: 'Léa', c: 425, w: 'surtout' },
      { text: 'Je peux l\'appeler, si tu veux.', me: true, c: 428, w: 'appeler' }, { text: 'D\'accord. Tu me tiens au courant ?', who: 'Léa', c: 429, w: 'D\'accord' }] },
  ] },
  { c: [443, 446], place: 'papier', beats: [
    { c: 443, w: 'D\'ailleurs', do: 'quote', text: 'J\'aimerais revenir sur ce qu\'on a décidé', x: 960, y: 280 },
    { c: 444, w: 'revenir', do: 'text', text: 'une façon douce de rouvrir une discussion', x: 960, y: 600, size: 44, color: GREEN },
  ] },
  { c: [485, 490], place: 'papier', beats: [
    { c: 485, w: 'J\'avais', do: 'clock', x: 420, y: 420, d: 2 },
    { c: 486, w: 'collègue', do: 'draw', icon: 'x:users', x: 1500, y: 420, label: 'une collègue qui débutait' },
    { c: 488, w: 'Beaucoup', do: 'text', text: 'une fin à laquelle je n\'aurais jamais pensé', x: 960, y: 250, size: 42, color: BLUE },
    { c: 490, w: 'accompagner', do: 'write', text: 'accompagner les nouveaux', x: 960, y: 660, size: 52, color: GREEN },
  ] },
  { c: [494, 496], place: 'papier', beats: [
    { c: 494, w: 'Un', do: 'calendar', labels: ['mois 1', 'mois 2', 'mois 3'], x: 520, y: 420, d: 3 },
    { c: 494, w: 'entretien', do: 'write', text: 'un entretien de moins par mois', x: 1400, y: 360, size: 42, color: BLUE },
    { c: 496, w: 'point', do: 'stamp', text: 'on fait le point', x: 1400, y: 580, color: GREEN },
  ] },
  { c: [499, 501], place: 'papier', beats: [
    { c: 499, w: 'Parfois', do: 'count', labels: ['1 an', '5 ans', '10 ans'], x: 960, y: 380, d: 2.4 },
    { c: 501, w: 'dix', do: 'stamp', text: 'pour dix ans ?', x: 960, y: 640, color: RED },
  ] },
  { c: [506, 509], place: 'papier', beats: [
    { c: 506, w: 'Et', do: 'call', who: 'Mireille', initial: 'M', sub: 'en sortant', acceptAt: { c: 508, w: 'proposer' } },
  ] },
  { c: [515, 522], place: 'papier', beats: [
    { c: 515, w: 'Et', id: 'f', do: 'form', head: 'Si on me reposait la question…', q: 'Qu\'est-ce que je choisirais ?', options: ['le même choix', 'autre chose'],
      hover: [{ c: 517, w: 'choisirais' }], pick: 0, pickAt: { c: 519, w: 'même' }, until: { c: 520, w: 'Moi' } },
    { c: 520, w: 'Moi', do: 'call', who: 'Ma grand-mère', initial: 'G', sub: 'dimanche, 18 h', acceptAt: { c: 521, w: 'appelle' } },
  ] },
  { c: [532, 533], place: 'papier', beats: [
    { c: 532, w: 'Vous', do: 'voice', text: 'Ça te dirait qu\'on s\'envoie un message vocal le vendredi ?', me: true },
  ] },
  { c: [553, 558], place: 'papier', beats: [
    { c: 553, w: 'Comme', do: 'quote', text: 'Comme tu…', x: 960, y: 260 },
    { c: 556, w: 'J\'y', do: 'stamp', text: 'J\'y tiens.', x: 960, y: 520, color: GREEN },
    { c: 558, w: 'agréable', do: 'heart', label: 'très agréable', x: 1500, y: 600 },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
