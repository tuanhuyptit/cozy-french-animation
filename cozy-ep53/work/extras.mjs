// en1.src + extras (direct chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep53/): sh work/rebuild.sh
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
const J = o => 'B=' + JSON.stringify(o);
const X = [
  // emotes
  [7, 'e=surpris'], [12, 'e=question'], [14, 'e=idee'], [20, 'e=rire'], [54, 'e=surpris'], [59, 'e=rire'], [68, 'e=rire'],
  [84, 'e=rire'], [86, 'e=gene'], [87, 'e=coeur'], [97, 'e=rire'], [115, 'e=fatigue'], [133, 'e=idee'], [149, 'e=rire'],
  [153, 'e=surpris'], [160, 'e=question'], [175, 'e=idee'], [188, 'e=rire'], [191, 'e=rire'], [208, 'e=rire'], [225, 'e=triste'],
  [229, 'e=gene'], [234, 'e=gene'], [263, 'e=idee'], [275, 'e=gene'], [288, 'e=idee'], [302, 'e=surpris'], [312, 'e=rire'],
  [333, 'e=rire'], [346, 'e=gene'], [366, 'e=coeur'], [374, 'e=triste'], [379, 'e=triste'], [390, 'e=rire'], [394, 'e=surpris'],
  [404, 'e=gene'], [417, 'e=idee'], [444, 'e=surpris'], [447, 'e=rire'], [464, 'e=rire'], [480, 'e=rire'], [509, 'e=coeur'],
  [532, 'e=rire'], [545, 'e=coeur'], [549, 'e=rire'],
  // illustrations
  [168, 'i=repas:à table'], [356, 'i=amis:une soirée'], [466, 'i=etudes:des cours d\'italien'],
  [528, 'i=telephone:les commentaires'], [532, 'i=repas:une part de gratin'],
  // boards
  [65, J({ mode: 'falsefriend', bg: 'craie', word: 'éventuellement', looks: 'eventually', means: 'possibly, if need be', fr: 'finalement',
    ex: 'Je pourrais éventuellement venir samedi.', exEn: 'I could possibly come on Saturday.', meaningAt: 1 })], [68, 'BE'],
  [108, J({ mode: 'sketch', bg: 'liege', title: 'En situation : le gratin dauphinois' })], [115, 'BE'],
  [122, J({ mode: 'pronounce', bg: 'carnet', title: '« Je te ressers ? »', parts: ['je', 'te', 're', 'sser(s)'], ipa: '/ʒə tə ʁə.sɛʁ/', en: 'Shall I serve you some more?',
    tip: 're- + servir = servir encore. Le « s » final est muet.' })], [129, 'BE'],
  [192, J({ mode: 'compare', bg: 'craie', title: 'Questionnaire ou rebond ?',
    left: { head: 'questionnaire', sub: 'une question au hasard', items: [{ text: '« Quel moyen de transport avez-vous utilisé ? »', at: 2 }] },
    right: { head: 'rebondir', sub: 'partir d\'un détail', items: [{ text: '« Comment tu as découvert ça ? »', at: 0 }, { text: 'un détail de sa réponse', at: 6 }] } })], [199, 'BE'],
  [216, J({ mode: 'mistake', bg: 'carnet', wrong: 'L\'été dernière, je suis parti…', right: 'L\'été dernier, je suis parti…', rightAt: 1, note: 'un été → dernier' })], [222, 'BE'],
  [254, J({ mode: 'fill', bg: 'liege', sentence: 'On a passé une très ___ soirée.', answer: 'bonne', hint: 'une soirée → féminin',
    en: 'We had a very good evening.', reveal: 9 })], [263, 'BE'],
  [264, J({ mode: 'gender', bg: 'liege', title: 'Bon ou bonne ?', items: ['une soirée', 'une bonne soirée', 'un moment', 'un bon moment'] })], [267, 'BE'],
  [298, J({ mode: 'quiz', bg: 'craie', q: '« J\'ai passé la soirée… » : laquelle garder ?', options: ['… chez une copine.', '… avec ma petite amie.', '… chez une amie.'],
    answer: 0, reveal: 14, explain: 'Le piège : les trois sont correctes, mais pas la même soirée !' })], [315, 'BE'],
  [328, J({ mode: 'dodont', bg: 'carnet', title: 'Bien utiliser l\'IA',
    do: [{ text: '« Si ma phrase est correcte, dis-le-moi. »', at: 1 }, { text: 'vérifier dans un dictionnaire', at: 12 }, { text: 'demander un deuxième avis', at: 14 }],
    dont: [{ text: 'croire une explication très convaincante', at: 7 }] })], [342, 'BE'],
  [408, J({ mode: 'rescue', bg: 'liege', kit: 'pour prendre la parole', phrases: [
    { text: 'Laisse-moi chercher un peu, je crois que je l\'ai.', when: 'quand je cherche un mot', at: 2 },
    { text: 'Au fait, avant que j\'oublie…', when: 'pour entrer dans la conversation', at: 6 },
    { text: 'J\'ai une nouvelle à vous annoncer !', when: 'pour annoncer ma nouvelle', at: 7 }] })], [419, 'BE'],
  [510, J({ mode: 'match', bg: 'craie', title: 'Quatre expressions à retenir', pairs: [['le bout de la langue', 'tip of the tongue'], ['donner un indice', 'to give a hint'],
    ['au fait', 'by the way'], ['rebondir sur', 'to pick up on'], ] })], [526, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// [chunk, first word, last word, entry]
const V = [
  [8, 'pot', 'départ', { tag: 'nom masculin', word: 'un pot de départ', ipa: '/œ̃ po də de.paʁ/', mean: 'a leaving do, a farewell drinks party', ex: 'On organise un pot de départ pour Claire vendredi.', exEn: 'We\'re having leaving drinks for Claire on Friday.' }],
  [42, 'Ça', 'dit', { tag: 'expression', word: 'ça te dit (de + infinitif) ?', ipa: '/sa tə di/', mean: 'do you fancy…?, how about…?', ex: 'Ça te dit d\'aller au cinéma ce soir ?', exEn: 'Do you fancy going to the cinema tonight?' }],
  [79, 'soupirer', 'soupirer', { tag: 'verbe', word: 'soupirer', ipa: '/su.pi.ʁe/', mean: 'to sigh', ex: 'Il a soupiré en voyant la file d\'attente.', exEn: 'He sighed when he saw the queue.' }],
  [91, 'du', 'l\'œil', { tag: 'expression', word: 'du coin de l\'œil', ipa: '/dy kwɛ̃ də lœj/', mean: 'out of the corner of your eye', ex: 'Je regardais l\'horloge du coin de l\'œil.', exEn: 'I was watching the clock out of the corner of my eye.' }],
  [114, 'ressers', 'ressers', { tag: 'verbe', word: 'resservir (qqn)', ipa: '/ʁə.sɛʁ.viʁ/', mean: 'to serve (someone) again, to give a second helping', ex: 'Tu veux que je te resserve du café ?', exEn: 'Would you like me to pour you some more coffee?' }],
  [130, 'passé', 'l\'âge', { tag: 'expression', word: 'avoir passé l\'âge (de + infinitif)', ipa: '/a.vwaʁ pa.se laʒ/', mean: 'to be too old for (something)', ex: 'J\'ai passé l\'âge de dormir sous une tente.', exEn: 'I\'m too old to sleep in a tent.' }],
  [185, 'livre', 'd\'or', { tag: 'nom masculin', word: 'un livre d\'or', ipa: '/œ̃ livʁ dɔʁ/', mean: 'a guestbook', ex: 'Avant de partir, on a écrit un mot dans le livre d\'or.', exEn: 'Before leaving, we wrote a note in the guestbook.' }],
  [192, 'rebondi', 'sur', { tag: 'verbe', word: 'rebondir sur (qqch)', ipa: '/ʁə.bɔ̃.diʁ syʁ/', mean: 'to pick up on (what someone said)', ex: 'Le journaliste a rebondi sur sa dernière phrase.', exEn: 'The journalist picked up on her last sentence.' }],
  [229, 'me', 'jeu', { tag: 'expression', word: 'se prendre au jeu', ipa: '/sə pʁɑ̃dʁ o ʒø/', mean: 'to get carried away, to get into it', ex: 'Au début, je n\'aimais pas le tennis, puis je me suis pris au jeu.', exEn: 'At first I didn\'t like tennis, then I got into it.' }],
  [276, 'le', 'langue', { tag: 'expression', word: 'avoir un mot sur le bout de la langue', ipa: '/a.vwaʁ œ̃ mo syʁ lə bu də la lɑ̃ɡ/', mean: 'to have a word on the tip of your tongue', ex: 'Son nom ? Je l\'ai sur le bout de la langue !', exEn: 'His name? It\'s on the tip of my tongue!' }],
  [346, 'crains', 'pire', { tag: 'expression', word: 'craindre le pire', ipa: '/kʁɛ̃dʁ lə piʁ/', mean: 'to fear the worst', ex: 'Il ne répondait pas, alors j\'ai craint le pire.', exEn: 'He wasn\'t answering, so I feared the worst.' }],
  [388, 'trinqué', 'trinqué', { tag: 'verbe', word: 'trinquer', ipa: '/tʁɛ̃.ke/', mean: 'to clink glasses, to drink a toast', ex: 'On a trinqué à la santé des mariés.', exEn: 'We drank a toast to the newlyweds.' }],
  [419, 'prendre', 'parole', { tag: 'expression', word: 'prendre la parole', ipa: '/pʁɑ̃dʁ la pa.ʁɔl/', mean: 'to speak up, to take the floor', ex: 'En réunion, j\'ose enfin prendre la parole.', exEn: 'In meetings, I finally dare to speak up.' }],
  [442, 'Au', 'fait', { tag: 'connecteur', word: 'au fait', ipa: '/o fɛt/', mean: 'by the way', ex: 'Au fait, tu as rendu le livre à la bibliothèque ?', exEn: 'By the way, did you return the book to the library?' }],
  [485, 'les', 'moyens', { tag: 'expression', word: 'avoir les moyens (de + infinitif)', ipa: '/a.vwaʁ le mwa.jɛ̃/', mean: 'to be able to afford (to)', ex: 'On n\'a pas les moyens de partir cet été.', exEn: 'We can\'t afford to go away this summer.' }],
];
const BR = V.map(([i, a, b]) => [FR[i], a, b]);
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  // ---- 0–2 min: dense hook ----
  { c: [2, 5], place: 'papier', beats: [
    { c: 2, w: 'Je', do: 'scroll', title: 'Une invitation… très soignée', lines: [{ text: 'Je souhaiterais savoir', c: 2, w: 'souhaiterais' }, { text: 'si tu serais éventuellement disponible', c: 3, w: 'éventuellement' },
      { text: 'afin de partager un moment convivial', c: 4, w: 'convivial' }, { text: 'autour d\'un verre.', c: 5, w: 'verre' }] },
  ] },
  { c: [13, 19], place: 'papier', beats: [
    { c: 13, w: 'Mon', do: 'title', text: 'Mon nouveau prof de français', y: 180, mark: 'prof' },
    { c: 15, w: 'disponible', do: 'list', x: 620, y: 470, items: [{ text: 'disponible jour et nuit', icon: 'x:clock', c: 15, w: 'nuit' }, { text: 'répond en quelques secondes', icon: 'x:laptop', c: 16, w: 'secondes' },
      { text: '« des progrès remarquables »', icon: 'x:e-star', c: 17, w: 'remarquables' }] },
    { c: 18, w: 'moment', do: 'stamp', text: 'depuis tout petit…', x: 1450, y: 520, color: RED },
  ] },
  { c: [21, 24], place: 'papier', beats: [
    { c: 21, w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 180, mark: 'Cozy' },
    { c: 23, w: 'coin', do: 'draw', icon: 'cafe', x: 960, y: 420, label: 'ton petit coin tranquille' },
    { c: 24, w: 'vrai', do: 'write', text: 'le français vrai', x: 960, y: 650, size: 52, color: BLUE },
  ] },
  { c: [27, 29], place: 'papier', beats: [
    { c: 27, w: 'Aujourd\'hui', do: 'vs', y: 400, left: { icon: 'etudes', label: 'un prof' }, right: { icon: 'x:laptop', label: 'l\'intelligence artificielle' }, mid: '?' },
    { c: 29, w: 'devenir', do: 'write', text: 'votre prof de français ?', x: 960, y: 680, size: 54, color: RED },
  ] },
  { c: [35, 42], place: 'papier', beats: [
    { c: 35, w: 'Si', do: 'write', text: 'écoutez les dialogues', x: 400, y: 200, size: 46, color: BLUE },
    { c: 38, w: 'chez', do: 'draw', icon: 'cafe', x: 400, y: 440, label: 'un verre ?' },
    { c: 40, w: 'voix', do: 'voice', x: 1450, y: 420, me: true, dur: '0:05', text: 'Dites-le à voix haute !', d: 3 },
    { c: 42, w: 'Ça', do: 'karaoke', y: 650, lines: [{ text: '« Ça te dit de prendre un verre vendredi ? »', c: 42, w: 'Ça', sync: true }] },
  ] },
  { c: [46, 47], place: 'papier', beats: [
    { c: 46, w: 'On', do: 'chat', title: 'Demander à l\'IA', x: 960, y: 430, msgs: [{ text: 'On va boire un verre vendredi ?', me: true, c: 46, w: 'boire' },
      { text: '✨ Je souhaiterais savoir si tu serais éventuellement disponible…', who: 'IA', c: 47, w: 'améliorer' }] },
  ] },
  { c: [55, 59], place: 'papier', beats: [
    { c: 55, w: 'Moi', do: 'vs', left: { icon: 'x:e-happy', label: '« Vers quelle heure ? »' }, right: { icon: 'k:gateau', label: 'un cadeau de départ' }, mid: '≠' },
    { c: 59, w: 'cagnotte', do: 'stamp', text: 'une cagnotte !', x: 1450, y: 680, color: RED },
  ] },
  // ---- after 2 min ----
  { c: [83, 86], place: 'papier', beats: [
    { c: 83, w: 'si', do: 'title', text: 'Angleterre, le premier soir', y: 180, mark: 'premier' },
    { c: 83, w: 'pommes', do: 'draw', icon: 'repas', x: 520, y: 450, label: 'encore des pommes de terre ?' },
    { c: 85, w: 'compris', do: 'draw', icon: 'x:question', x: 1400, y: 400, size: 180 },
    { c: 86, w: 'seize', do: 'stamp', text: '« J\'ai seize ans ! »', x: 1400, y: 620, color: RED },
  ] },
  { c: [90, 96], place: 'papier', beats: [
    { c: 90, w: 'lendemain', do: 'draw', icon: 'repas', x: 420, y: 380, label: 'le plat… du coin de l\'œil' },
    { c: 93, w: 'bus', do: 'note', text: 'ma réponse, préparée dans le bus', x: 1460, y: 340, rot: -3 },
    { c: 94, w: 'envie', do: 'write', text: '« Oui, avec plaisir ! »', x: 1460, y: 560, size: 50, color: GREEN },
    { c: 96, w: 'servis', do: 'stamp', text: 'On s\'est servis nous-mêmes', x: 960, y: 690, color: RED },
  ] },
  { c: [101, 104], place: 'papier', beats: [
    { c: 101, w: 'Là', do: 'rewind', title: 'Rejouer la scène', who: 'la famille', quote: 'Des pommes de terre ?', stress: 'pommes',
      replays: [{ stress: 'terre', c: 102, w: 'reprendre' }, { stress: 'Des', c: 103, w: 'décroché' }, { stress: 'pommes', c: 104, w: 'détail' }] },
  ] },
  { c: [133, 137], place: 'papier', beats: [
    { c: 133, w: 'Ça', do: 'quote', text: 'Pardon, tu me proposes encore du gratin ?', mark: 'Pardon', y: 280 },
    { c: 135, w: 'l\'autre', do: 'write', text: 'l\'autre me dit ce qu\'il voulait dire', x: 960, y: 520, size: 48, color: BLUE },
    { c: 137, w: 'moment-là', do: 'stamp', text: 'le droit de mal comprendre', x: 960, y: 680, color: GREEN },
  ] },
  { c: [140, 147], place: 'papier', beats: [
    { c: 140, w: 'Attends', do: 'chat', title: 'Mon message à l\'IA', x: 620, y: 440, msgs: [{ text: 'On dîne chez des amis.', me: true, c: 141, w: 'dîne' },
      { text: 'Tu me proposes de me resservir.', me: true, c: 142, w: 'resservir' }, { text: 'Utilise des phrases courantes', me: true, c: 143, w: 'phrases' },
      { text: 'et attends ma réponse à chaque fois.', me: true, c: 144, w: 'attends' }] },
    { c: 145, w: 'attends', do: 'write', text: '« attends ma réponse »', x: 1420, y: 360, size: 50, color: RED },
    { c: 146, w: 'oublié', do: 'stamp', text: 'oublié !', x: 1420, y: 600, color: RED },
  ] },
  { c: [149, 154], place: 'papier', beats: [
    { c: 149, w: 'Elle', do: 'map', title: 'Mes vacances à Brest (selon l\'IA)', x: 960, y: 430, pins: [{ city: 'Brest', label: 'une histoire très drôle', c: 152, w: 'Brest' }] },
    { c: 154, w: 'Même', do: 'stamp', text: 'Même pas allé !', x: 1480, y: 300, color: RED },
  ] },
  { c: [157, 162], place: 'papier', beats: [
    { c: 157, w: 'fermé', do: 'write', text: 'je raconte… tout seul', x: 960, y: 170, size: 56, color: BLUE },
    { c: 161, w: 'début', do: 'tally', label: 'j\'ai regardé…', marks: [{ c: 162, w: 'fallait' }, { c: 162, w: 'regarde' }, { c: 162, w: 'chaque' }, { c: 162, w: 'phrase' }] },
  ] },
  { c: [176, 182], place: 'papier', beats: [
    { c: 176, w: 'L\'année', do: 'zoomout', icon: 'nature', tag: 'la mer', label: 'Sur la photo : vue sur mer !', center: { icon: 'k:oreiller', label: 'monter sur le lit…' },
      items: [{ icon: 'x:home', label: 'un petit gîte' }], outAt: { c: 181, w: 'condition' } },
  ] },
  { c: [185, 187], place: 'papier', beats: [
    { c: 185, w: 'C\'était', do: 'letter', x: 1560, y: 430, width: 520, to: 'Livre d\'or', lines: [{ text: 'Pour voir la mer :', c: 185, w: 'livre' }, { text: 'monter sur le lit,', c: 186, w: 'locataire' },
      { text: 'se pencher à gauche !', c: 187, w: 'mode' }], sign: 'un ancien locataire' },
    { c: 186, w: 'ancien', do: 'draw', icon: 'lecture', x: 380, y: 420, label: 'le mode d\'emploi' },
  ] },
  { c: [203, 208], place: 'papier', beats: [
    { c: 203, w: 'Essayez', do: 'title', text: 'Une petite déception de vacances', y: 180, mark: 'déception' },
    { c: 206, w: 'passé', do: 'icons', y: 440, items: [{ icon: 'x:calendar', label: 'le passé', c: 206, w: 'passé' }, { icon: 'x:pencil', label: 'les descriptions', c: 207, w: 'descriptions' },
      { icon: 'x:e-joy', label: 'l\'humour', c: 207, w: 'l\'humour' }, { icon: 'sport', label: 'la gymnastique', c: 208, w: 'gymnastique' }] },
  ] },
  { c: [230, 236], place: 'papier', beats: [
    { c: 230, w: 'partie', do: 'write', text: 'la partie drôle…', x: 960, y: 170, size: 52, color: BLUE },
    { c: 234, w: 'C\'était', do: 'stamp', text: '« C\'était bien. »', x: 960, y: 340, color: RED },
    { c: 235, w: 'perdu', do: 'icons', y: 560, items: [{ icon: 'k:oreiller', label: 'le lit', c: 235, w: 'lit' }, { icon: 'lecture', label: 'le livre d\'or', c: 236, w: 'livre' },
      { icon: 'nature', label: 'la vue sur mer', c: 236, w: 'mer' }] },
  ] },
  { c: [240, 243], place: 'papier', beats: [
    { c: 240, w: 'Si', do: 'write', text: '« dernier » ou « dernière » ?', x: 960, y: 200, size: 60, color: BLUE },
    { c: 243, w: 'même', do: 'count', labels: ['×1', '×5', '×10'], x: 960, y: 480, d: 2 },
  ] },
  { c: [269, 273], place: 'papier', beats: [
    { c: 269, w: 'Vous', do: 'pause', title: 'Un très bon moment… ?', pauseAt: { c: 269, w: 'hésitation' }, text: 'la petite seconde d\'hésitation', playAt: { c: 273, w: 'demande' },
      after: '… je demande la réponse trop vite' },
  ] },
  { c: [282, 290], place: 'papier', beats: [
    { c: 282, w: 'Tu', do: 'title', text: 'Demander un indice', y: 170, mark: 'indice' },
    { c: 283, w: 'première', do: 'note', text: '« Donne-moi la première lettre. »', x: 470, y: 360, rot: -3 },
    { c: 284, w: 'Décris-moi', do: 'note', text: '« Décris-moi le mot sans le dire. »', x: 470, y: 590, rot: 2 },
    { c: 286, w: 'message', do: 'unveil', icon: 'lecture', cover: 'boite', revealAt: { c: 288, w: 'livre' }, label: 'le livre d\'or', x: 1400, y: 440 },
  ] },
  { c: [317, 324], place: 'papier', beats: [
    { c: 317, w: 'Ça', do: 'vs', left: { icon: 'x:e-love', label: 'sa partenaire' }, right: { icon: 'amis', label: 'une amie' }, mid: '?' },
    { c: 318, w: 'Julie', do: 'write', text: '« ma copine Julie, celle qui travaille à la mairie »', x: 960, y: 640, size: 40, color: BLUE },
  ] },
  { c: [347, 352], place: 'papier', beats: [
    { c: 347, w: 'Je', do: 'quote', text: 'Tu dirais vraiment ça ?', mark: 'vraiment', y: 160 },
    { c: 349, w: 'Moi', do: 'vs', y: 420, left: { icon: 'x:e-happy', label: 'moi, oui' }, right: { icon: 'famille', label: 'ma fille : autrement' }, mid: '+' },
    { c: 351, w: 'deux', do: 'stamp', text: 'deux bonnes réponses', x: 960, y: 700, color: GREEN },
  ] },
  { c: [367, 369], place: 'papier', beats: [
    { c: 367, w: 'On', do: 'noise', title: 'On était six autour d\'une table', items: [{ text: 'un nouveau sujet !', c: 368, w: 'Chaque' }, { text: 'et un autre sujet…', c: 369, w: 'quelqu\'un' },
      { text: 'encore un sujet !', c: 369, w: 'nouveau' }] },
  ] },
  { c: [371, 373], place: 'papier', beats: [
    { c: 371, w: 'Elle', do: 'notif', x: 620, y: 420, app: 'Messages', time: '23:40', title: 'Mon amie', text: 'Au fait, j\'ai eu l\'appartement.', flipAt: { c: 373, w: 'Au' } },
    { c: 372, w: 'tram', do: 'write', text: 'dans le tram, en rentrant…', x: 1400, y: 420, size: 46, color: BLUE },
  ] },
  { c: [384, 391], place: 'papier', beats: [
    { c: 384, w: 'Le', do: 'icons', y: 380, items: [{ icon: 'cafe', label: 'en terrasse', c: 385, w: 'terrasse' }, { icon: 'x:home', label: 'les plans', c: 386, w: 'plans' },
      { icon: 'k:carton', label: 'la place du canapé', c: 387, w: 'canapé' }] },
    { c: 389, w: 'Deux', do: 'count', labels: ['Santé ! ×1', 'Santé ! ×2'], x: 420, y: 640, d: 1.5 },
    { c: 390, w: 'baignoire', do: 'stamp', text: 'une baignoire !', x: 1500, y: 650, color: GREEN },
  ] },
  { c: [395, 398], place: 'papier', beats: [
    { c: 395, w: 'Toi', do: 'vs', left: { icon: 'x:laptop', label: 'une IA : tout le temps de chercher ses mots' }, right: { icon: 'amis', label: 'vous cinq : un peu de place' }, mid: '≠' },
  ] },
  { c: [402, 404], place: 'papier', beats: [
    { c: 402, w: 'De', do: 'write', text: 'ne plus finir ses phrases', x: 960, y: 260, size: 60, color: BLUE },
    { c: 403, w: 'rendre', do: 'stamp', text: 'rendre service ?', x: 960, y: 520, color: RED },
  ] },
  { c: [427, 434], place: 'papier', beats: [
    { c: 427, w: 'Léa', do: 'karaoke', y: 400, size: 46, lines: [{ text: 'le petit café où on voulait aller vendredi,', c: 428, w: 'le', sync: true },
      { text: 'j\'ai l\'impression qu\'il ferme assez tôt.', c: 429, w: 'j\'ai', sync: true }, { text: 'Il y a aussi celui qui vient d\'ouvrir', c: 431, w: 'Il', sync: true },
      { text: 'D\'ailleurs, à propos du marché...', c: 433, w: 'D\'ailleurs', sync: true }] },
    { c: 434, w: 'À', do: 'stamp', text: 'À vous !', x: 960, y: 690, color: RED },
  ] },
  { c: [439, 447], place: 'papier', beats: [
    { c: 439, w: 'L\'autre', do: 'excuse', title: 'L\'histoire du fromage', who: 'Léa', lines: [{ text: 'L\'autre jour, je suis allée au marché', c: 439, w: 'marché' },
      { text: 'et j\'ai vu que le monsieur', c: 440, w: 'monsieur' }, { text: 'qui vend du fromage…', c: 441, w: 'fromage' }, { text: '… avait changé de place…', c: 441, w: 'place' }],
      reply: { text: 'Au fait, j\'ai une super nouvelle !', c: 442, w: 'Au' }, endText: 'à regret', endAt: { c: 447, w: 'regret' } },
  ] },
  { c: [450, 454], place: 'papier', beats: [
    { c: 450, w: 'Si', do: 'chat', title: 'Refaire la scène avec une IA', x: 620, y: 440, msgs: [{ text: 'Tu es un ami bavard.', me: true, c: 452, w: 'bavard' },
      { text: 'Raconte-moi ton week-end en quelques phrases.', me: true, c: 453, w: 'week-end' }, { text: 'Je vais essayer de changer de sujet.', me: true, c: 454, w: 'changer' }] },
    { c: 451, w: 'rôle', do: 'stamp', text: 'un rôle précis', x: 1440, y: 440, color: GREEN },
  ] },
  { c: [473, 480], place: 'papier', beats: [
    { c: 473, w: 'Par', do: 'bars', title: 'Mes verbes', x: 620, y: 430, items: [{ label: 'au présent', v: 95 }, { label: 'au passé', v: 4 }] },
    { c: 476, w: 'éviter', do: 'write', text: 'j\'évite le passé…', x: 1440, y: 360, size: 50, color: BLUE },
    { c: 480, w: 'féliciter', do: 'stamp', text: 'Bravo… ?', x: 1440, y: 600, color: RED },
  ] },
  { c: [487, 494], place: 'papier', beats: [
    { c: 487, w: 'Je', do: 'list', title: 'Avec ce que j\'ai', x: 620, y: 430, items: [{ text: 'une conversation comme celle-ci', icon: 'x:headphones', c: 488, w: 'conversation' },
      { text: 'un outil pour m\'entraîner', icon: 'x:laptop', c: 489, w: 'outil' }, { text: 'un échange linguistique', icon: 'amis', c: 491, w: 'échange' }] },
    { c: 494, w: 'vocal', do: 'voice', x: 1440, y: 440, me: true, dur: '0:30', text: 'un message vocal de trente secondes', d: 3 },
  ] },
  { c: [496, 507], place: 'papier', beats: [
    { c: 496, w: 'Le', do: 'vs', y: 360, left: { icon: 'x:microphone', label: 'aujourd\'hui : je raconte, je repère' }, right: { icon: 'x:calendar', label: 'demain : je raconte à nouveau' }, mid: '→' },
    { c: 501, w: 'terrasse', do: 'write', text: '« on s\'est retrouvés en terrasse »', x: 960, y: 610, size: 44, color: BLUE },
    { c: 507, w: 'café', do: 'stamp', text: 'ça me va très bien', x: 960, y: 720, color: GREEN },
  ] },
  { c: [544, 547], place: 'papier', beats: [
    { c: 544, w: 'Ça', do: 'title', text: 'Vendredi, vers dix-neuf heures', y: 220, mark: 'Vendredi' },
    { c: 545, w: 'plaisir', do: 'draw', icon: 'cafe', x: 960, y: 520, label: 'au café d\'en face' },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
