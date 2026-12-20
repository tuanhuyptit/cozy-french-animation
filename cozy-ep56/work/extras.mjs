// en1.src + extras (direct chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep56/): sh work/rebuild.sh
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s\u00a0]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
const J = o => 'B=' + JSON.stringify(o);

const X = [
  // emotes & reactions (combine.mjs thins to ≥ 30s per speaker)
  [2, 'e=question'], [5, 'e=gene'], [7, 'e=surpris'], [11, 'e=gene'], [21, 'e=rire'],
  [32, 'e=idee'], [45, 'e=gene'], [50, 'e=surpris'], [53, 'e=coeur'], [58, 'e=gene'],
  [68, 'e=question'], [80, 'e=surpris'], [87, 'e=rire'], [92, 'e=coeur'], [112, 'e=question'],
  [120, 'e=rire'], [130, 'e=rire'], [137, 'e=coeur'], [146, 'e=rire'], [162, 'e=idee'],
  [170, 'e=question'], [186, 'e=gene'], [191, 'e=surpris'], [204, 'e=rire'], [210, 'e=idee'],
  [221, 'e=coeur'], [243, 'e=rire'], [251, 'e=gene'], [264, 'e=surpris'], [279, 'e=question'],
  [294, 'e=question'], [300, 'e=gene'], [310, 'e=triste'], [324, 'e=rire'], [338, 'e=idee'],
  [341, 'e=rire'], [354, 'e=rire'], [369, 'e=triste'], [378, 'e=triste'], [397, 'e=gene'],
  [403, 'e=coeur'], [414, 'e=idee'], [435, 'e=coeur'], [457, 'e=triste'], [465, 'e=coeur'],
  [472, 'e=surpris'], [494, 'e=question'], [505, 'e=rire'], [514, 'e=surpris'], [527, 'e=coeur'],
  [534, 'e=surpris'], [538, 'e=gene'], [546, 'e=coeur'], [554, 'e=rire'], [580, 'e=surpris'], [582, 'e=rire'],

  // illustrations (ONLY outside stories & boards, and never colliding with vocab cards)
  [98, 'i=voyage:dans le bus'],
  [151, 'i=telephone:mardi soir'],
  [167, 'i=sport:la piscine'],
  [218, 'i=voyage:l\'arrêt de bus'],
  [266, 'i=amis:avec tes copains'],
  [327, 'i=repas:on mange ensemble'],
  [425, 'i=telephone:au téléphone'],
  [463, 'i=rendezvous:une surprise'],
  [508, 'i=famille:pour Mamie'],

  // 10 diverse explanation boards (10 distinct modes, alternating liege / carnet / craie)
  // 1. sketch (99.5s–123.7s)
  [51, J({ mode: 'sketch', bg: 'liege', title: 'En situation : rappeler Léa' })], [61, 'BE'],

  // 2. compare (378.6s–399.8s)
  [184, J({ mode: 'compare', bg: 'carnet', title: 'Deux questions après la piscine',
    left: { head: 'Le problème', sub: 'réflexe habituel', items: [{ text: '« Il est passé, le plombier ? »', at: 1 }, { text: 'le dégât des eaux', at: 2 }] },
    right: { head: 'Trop direct !', sub: 'un peu gênant', items: [{ text: '« Qu\'est-ce qui te rend heureuse ? »', at: 5 }, { text: 'envie de fuir !', at: 9 }] } })], [193, 'BE'],

  // 3. rescue (460.4s–492.1s)
  [224, J({ mode: 'rescue', bg: 'craie', kit: 'réagir à une bonne nouvelle',
    phrases: [
      { text: 'Des fraises ? Sur ton petit balcon ?', when: 'reprendre un détail', at: 12 },
      { text: 'Ça laisse un peu de temps', when: 'si on cherche ses mots', at: 6 },
    ] })], [238, 'BE'],

  // 4. word (627.8s–646.0s) — auto-uses vocab #7 "se tenir au courant" at c=299
  [299, J({ mode: 'word', bg: 'liege', note: '= on est sincères… mais les mois passent !', icon: 'telephone' })], [305, 'BE'],

  // 5. steps (727.4s–752.2s)
  [343, J({ mode: 'steps', bg: 'carnet', title: 'Proposer de se revoir',
    items: [
      { text: '« Dis, ça me manque, nos soirées ciné. »', at: 1 },
      { text: '« T\'es libre mardi prochain ? »', at: 2 },
      { text: 'Donner un peu de délai', at: 6 },
      { text: 'Sinon, proposer un midi (40 min)', at: 7 },
    ] })], [353, 'BE'],

  // 6. idiom (767.1s–770.7s) — starts after vocab #9 at c=357 (758.4s)
  [360, J({ mode: 'idiom', bg: 'craie', expr: 'tomber à l\'eau', literal: 'to fall into the water', meaning: 'to fall through, to be canceled',
    ex: 'Notre pique-nique est tombé à l\'eau.', exEn: 'Our picnic fell through.', meaningAt: 2 })], [363, 'BE'],

  // 7. mistake (858.4s–889.0s)
  [404, J({ mode: 'mistake', bg: 'liege', title: 'Quand quelqu\'un est déçu',
    wrong: '« C\'est qu\'un anniversaire, vous remettrez ça. »',
    right: '« Ah bah oui, t\'avais même repassé la nappe. »', rightAt: 12,
    note: 'reconnaître que c\'était important' })], [418, 'BE'],

  // 8. between (919.1s–927.7s) — starts > 3s after vocab #11 at c=432? Wait: c=432 is 915.9s! Let's start board at c=433 (919.1s) and move vocab #11 to c=426 or c=436!
  [433, J({ mode: 'between', bg: 'craie', q: 'Anniversaire annulé : tu ressens quoi ?',
    left: 'Uniquement déçu', right: 'Aucun regret',
    items: [{ text: 'Déçu que les gens soient pas venus', at: 0 }, { text: '… et soulagé de récupérer son salon', at: 1 }],
    label: 'les deux en même temps' })], [436, 'BE'],

  // 9. starter (1189.7s–1207.4s)
  [557, J({ mode: 'starter', bg: 'carnet', title: 'À vous !',
    starters: ['J\'ai hâte de…', 'Ça me ferait plaisir que…'],
    examples: [{ lines: ['retrouver mon ami mardi.', 'on m\'apporte un gâteau.'], at: 7 }] })], [565, 'BE'],

  // 10. match (1208.8s–1229.8s)
  [567, J({ mode: 'match', bg: 'craie', title: 'Quatre expressions à retenir',
    pairs: [
      ['se tenir au courant', 'to keep in touch'],
      ['avoir le cafard', 'to have the blues'],
      ['être quitte', 'to be even'],
      ['faire marrer', 'to make laugh'],
    ] })], [575, 'BE'],
];

const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// 14 B1–B2 vocab expressions (zero repeats from prev_vocab.txt, well-spaced, no overlap with boards)
// [chunk, first word, last word, entry]
const V = [
  [25, 'entre', 'autres', { tag: 'expression', word: 'entre autres', ipa: '/ɑ̃tʁ‿otʁ/', mean: 'among other things', ex: 'On a parlé, entre autres, de nos vacances d\'été.', exEn: 'We talked, among other things, about our summer holidays.' }],
  [68, 'sais', 'suis', { tag: 'expression', word: 'savoir où on en est', ipa: '/sa.vwaʁ u ɔ̃.n‿ɑ̃.n‿ɛ/', mean: 'to know where one stands, to keep track', ex: 'Avec toutes ces tâches, je ne sais plus où j\'en suis.', exEn: 'With all these tasks, I\'ve lost track of where I am.' }],
  [72, 'mises', 'd\'accord', { tag: 'verbe', word: 'se mettre d\'accord', ipa: '/sə mɛtʁ d‿a.kɔʁ/', mean: 'to agree, to reach an agreement', ex: 'On s\'est mis d\'accord pour se voir à midi.', exEn: 'We agreed to meet at noon.' }],
  [156, 'vexé', 'vexé', { tag: 'verbe', word: 'vexer (qqn)', ipa: '/vɛk.se/', mean: 'to hurt someone\'s feelings, to offend', ex: 'Je ne voulais pas te vexer avec ma blague.', exEn: 'I didn\'t mean to offend you with my joke.' }],
  [180, 'dégât', 'eaux', { tag: 'nom masculin', word: 'un dégât des eaux', ipa: '/œ̃ de.ɡa de.z‿o/', mean: 'water damage (from a leak)', ex: 'Le plombier vient demain à cause d\'un dégât des eaux.', exEn: 'The plumber is coming tomorrow because of water damage.' }],
  [207, 'faisait', 'd\'effet', { tag: 'expression', word: 'faire un drôle d\'effet', ipa: '/fɛʁ œ̃ dʁol de.fɛ/', mean: 'to feel strange, to give a weird feeling', ex: 'Revoir mon ancienne école m\'a fait un drôle d\'effet.', exEn: 'Seeing my old school again gave me a strange feeling.' }],
  [299, 'tient', 'courant', { tag: 'verbe', word: 'se tenir au courant', ipa: '/sə tə.niʁ o ku.ʁɑ̃/', mean: 'to keep in touch, to keep each other posted', ex: 'On se tient au courant pour le dîner de samedi.', exEn: 'Let\'s keep each other posted about Saturday\'s dinner.' }],
  [320, 'crevé', 'crevé', { tag: 'adjectif', word: 'crevé, crevée (familier)', ipa: '/kʁə.ve/', mean: 'exhausted, worn out (informal)', ex: 'Après cette longue randonnée, je suis vraiment crevé.', exEn: 'After that long hike, I\'m really exhausted.' }],
  [357, 'se', 'l\'avance', { tag: 'verbe', word: 'se réjouir à l\'avance', ipa: '/sə ʁe.ʒwiʁ a la.vɑ̃s/', mean: 'to look forward to (in advance)', ex: 'Elle se réjouit à l\'avance de revoir sa famille.', exEn: 'She\'s already looking forward to seeing her family.' }],
  [378, 'le', 'cafard', { tag: 'expression', word: 'avoir le cafard', ipa: '/a.vwaʁ lə ka.faʁ/', mean: 'to have the blues, to feel down', ex: 'En novembre, quand il pleut, j\'ai parfois le cafard.', exEn: 'In November, when it rains, I sometimes get the blues.' }],
  [470, 'surpris', 'conversation', { tag: 'expression', word: 'surprendre une conversation', ipa: '/syʁ.pʁɑ̃dʁ yn kɔ̃.vɛʁ.sa.sjɔ̃/', mean: 'to overhear a conversation', ex: 'J\'ai surpris une conversation très drôle dans le train.', exEn: 'I overheard a very funny conversation on the train.' }],
  [527, 'ravi', 'ravi', { tag: 'adjectif', word: 'ravi, ravie', ipa: '/ʁa.vi/', mean: 'delighted, thrilled', ex: 'Mes parents sont ravis de venir nous rendre visite.', exEn: 'My parents are thrilled to come visit us.' }],
  [541, 'est', 'quittes', { tag: 'expression', word: 'être quitte', ipa: '/ɛtʁ kit/', mean: 'to be even, to call it even', ex: 'Tu m\'offres le café aujourd\'hui, et on est quittes.', exEn: 'Buy me coffee today, and we\'re even.' }],
  [554, 'fait', 'marrer', { tag: 'expression', word: 'faire marrer (qqn) (familier)', ipa: '/fɛʁ ma.ʁe/', mean: 'to make someone laugh (informal)', ex: 'Son imitation du prof nous a tous fait marrer.', exEn: 'His impression of the teacher made us all laugh.' }],
];

const BR = V.map(([i, a, b]) => [FR[i], a, b]);
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  // ---- 0–2 min: dense hook (6 scenes) ----
  { c: [0, 4], place: 'papier', beats: [
    { c: 0, w: 'Léa', do: 'title', text: 'Rappeler hier à 17 h 12 ?', y: 200, mark: 'hier' },
    { c: 1, w: 'dix-sept', do: 'clock', x: 540, y: 490, d: 3.5 },
    { c: 4, w: 'refasse', do: 'stamp', text: 'On refait tout !', x: 1320, y: 500, color: RED },
  ] },
  { c: [6, 10], place: 'papier', beats: [
    { c: 6, w: 'Ah', do: 'vs', left: { icon: 'argent', label: '2 000 €' }, right: { icon: 'sport', label: '2 000 m' }, mid: '≠' },
    { c: 10, w: 'attention', do: 'stamp', text: 'Toute ton attention !', x: 960, y: 650, color: BLUE },
  ] },
  { c: [12, 16], place: 'papier', beats: [
    { c: 12, w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 180, mark: 'Cozy' },
    { c: 14, w: 'ton', do: 'draw', icon: 'cafe', x: 960, y: 420, label: 'ton petit coin tranquille' },
    { c: 15, w: 'pour', do: 'write', text: 'le français vrai', x: 960, y: 650, size: 52, color: BLUE },
  ] },
  { c: [18, 22], place: 'papier', beats: [
    { c: 18, w: 'Aujourd\'hui', do: 'title', text: 'Être un peu plus heureux', y: 210, mark: 'heureux' },
    { c: 20, w: 'quotidien', do: 'heart', x: 560, y: 490, label: 'au quotidien' },
    { c: 22, w: 'deuxième', do: 'stamp', text: '2e chance !', x: 1320, y: 490, color: GREEN },
  ] },
  { c: [28, 31], place: 'papier', beats: [
    { c: 28, w: 'Vous', do: 'list', title: 'Dans cet épisode', x: 960, y: 410, items: [
      { text: 'réagir à une bonne nouvelle', icon: 'b:heart', c: 28, w: 'exemple' },
      { text: 'ce qu\'il vaut mieux éviter', icon: 'x:warning', c: 29, w: 'éviter' },
    ] },
  ] },
  { c: [33, 44], place: 'papier', beats: [
    { c: 33, w: 'Hier', do: 'call', who: 'Léa', icon: 'telephone', color: '#4f7a4b', sub: 'appel de la piscine…', acceptAt: { c: 34, w: 'J\'entends' } },
    { c: 39, w: 'Mathieu', do: 'quote', text: 'J\'ai fait deux mille mètres !', x: 1400, y: 270 },
    { c: 43, w: 'colis', do: 'stamp', text: 'Et mon colis ?', x: 1400, y: 540, color: RED },
  ] },

  // ---- after 2 min (board #1 sketch is c=51..61) ----
  { c: [63, 66], place: 'papier', beats: [
    { c: 63, w: 'voyais', do: 'count', labels: ['74', '76', '78', '80'], x: 520, y: 420, d: 4 },
    { c: 63, w: 'horloge', do: 'clock', x: 1360, y: 390, d: 4 },
    { c: 65, w: 'fermeture', do: 'write', text: 'avant la fermeture du bassin', x: 960, y: 650, size: 46, color: BLUE },
  ] },
  { c: [75, 81], place: 'papier', beats: [
    { c: 75, w: 'Non', do: 'bars', title: 'Le compte des longueurs', x: 960, y: 390, items: [
      { label: 'Léa : 80', v: 95 },
      { label: 'La dame : 78', v: 90 },
      { label: '+2 au cas où = 2 050 m', v: 100 },
    ] },
  ] },
  { c: [85, 91], place: 'papier', beats: [
    { c: 85, w: 'serré', do: 'quote', text: '« Bravo, madame. »', x: 960, y: 250 },
    { c: 87, w: 'chefs', do: 'stamp', text: 'Chefs d\'État !', x: 520, y: 520, color: BLUE },
    { c: 90, w: 'plaisir', do: 'write', text: '« Tout le plaisir est pour moi. »', x: 1280, y: 540, size: 44, color: GREEN },
  ] },
  { c: [107, 113], place: 'papier', beats: [
    { c: 107, w: 'Oui', do: 'title', text: 'Noter son bonheur chaque soir', y: 190, mark: 'noter' },
    { c: 111, w: 'mardi', do: 'calendar', labels: ['lun.', 'mar.'], x: 560, y: 490, d: 2 },
    { c: 113, w: 'Mardi', do: 'stamp', text: 'Commencé mardi !', x: 1320, y: 490, color: RED },
  ] },
  { c: [115, 123], place: 'papier', beats: [
    { c: 115, w: 'carnet', do: 'moodline', title: 'Le carnet de Mathieu (mardi soir)', low: '5 / 10', high: '10 / 10', points: [
      { label: '7 / 10', v: 74, text: 'bonne humeur', c: 116, w: 'sept' },
      { label: '−1', v: 60, text: 'un mail oublié', c: 121, w: 'mail' },
      { label: '−1', v: 46, text: 'remarque à midi', c: 122, w: 'remarque' },
      { label: '5 / 10', v: 42, text: 'lumière éteinte', c: 123, w: 'cinq' },
    ] },
  ] },
  { c: [128, 136], place: 'papier', beats: [
    { c: 128, w: 'sœur', do: 'title', text: 'La visite de sa sœur', y: 190 },
    { c: 128, w: 'plat', do: 'icons', y: 470, items: [
      { icon: 'repas', label: 'plat à gratin', c: 128, w: 'plat' },
      { icon: 'musique', label: 'jeu à la radio', c: 134, w: 'radio' },
      { icon: 'temps', label: 'en 2 secondes !', c: 136, w: 'secondes' },
    ] },
  ] },
  { c: [141, 145], place: 'papier', beats: [
    { c: 141, w: 'paroles', do: 'quote', text: 'Un couplet sur mon torchon à carreaux !', x: 960, y: 310 },
    { c: 143, w: 'couplet', do: 'burst', icons: ['♪', '♫', '★'], x: 960, y: 540 },
  ] },
  { c: [171, 178], place: 'papier', beats: [
    { c: 171, w: 'trois', do: 'tug', title: 'Sur le chemin du retour…',
      left: { label: 'Nager ensemble', icon: 'sport', color: GREEN },
      right: { label: 'Les travaux & fuites', icon: 'pluie', color: RED },
      steps: [{ v: 0.7, c: 172, w: 'voisin' }, { v: -0.4, c: 176, w: 'nager' }, { v: 0.85, c: 178, w: 'heure' }] },
  ] },
  // (board #2 compare is c=184..193)
  { c: [195, 204], place: 'papier', beats: [
    { c: 195, w: 'copain', do: 'list', title: '« Donne-moi 3 bonnes nouvelles »', x: 960, y: 410, items: [
      { text: 'préparer ses réponses dans le métro', icon: 'voyage', c: 201, w: 'métro' },
      { text: '« J\'ai changé de mutuelle ! »', icon: 'sante', c: 203, w: 'mutuelle' },
      { text: 'vu le prix de tes lunettes…', icon: 'k:lunettes', c: 204, w: 'excellente' },
    ] },
  ] },
  // (board #3 rescue is c=224..238)
  { c: [243, 251], place: 'papier', beats: [
    { c: 243, w: 'trois', do: 'sprout', title: 'Les fraises du balcon', steps: [
      { text: '3 fraises !', c: 243, w: 'trois' },
      { text: 'regarder chaque matin', c: 244, w: 'matins' },
      { text: 'par le petit trou du volet', c: 246, w: 'trou' },
      { text: 'devenues rouges !', c: 247, w: 'rouges' },
    ] },
  ] },
  { c: [253, 261], place: 'papier', beats: [
    { c: 253, w: 'trois', do: 'vs', left: { icon: 'temps', label: '12 secondes à manger' }, right: { icon: 'nature', label: 'depuis avril à attendre' }, mid: 'vs' },
    { c: 260, w: 'trois', do: 'count', labels: ['×1', '×2', '×3 photos'], x: 960, y: 650, d: 2 },
  ] },
  { c: [274, 283], place: 'papier', beats: [
    { c: 274, w: 'mardi', do: 'title', text: 'Le mardi, au cinéma avec Sami', y: 190, mark: 'cinéma' },
    { c: 276, w: 'séance', do: 'icons', y: 470, items: [
      { icon: 'amis', label: 'même salle', c: 276, w: 'salle' },
      { icon: 'x:question', label: 'film au hasard', c: 277, w: 'film' },
      { icon: 'temps', label: '3 h en mer du Nord', c: 280, w: 'documentaire' },
    ] },
  ] },
  { c: [286, 293], place: 'papier', beats: [
    { c: 286, w: 'seize', do: 'chat', title: 'Sami · 16 h', x: 960, y: 420, msgs: [
      { text: '🐟', who: 'Sami', c: 288, w: 'poisson' },
      { text: 'C\'est toujours bon pour ce soir ?', who: 'Sami', c: 291, w: 'soir' },
      { text: '🐟 !', me: true, hearts: 1, heartsAt: { c: 293, w: 'content' }, c: 292, w: 'renvoyais' },
    ] },
  ] },
  // (board #4 word is c=299..305)
  { c: [307, 315], place: 'papier', beats: [
    { c: 307, w: 'Une', do: 'chat', title: 'Sami', x: 960, y: 420, msgs: [
      { text: 'Nos soirées ciné me manquent.', me: true, c: 307, w: 'Une' },
      { text: 'Tu sais ce qui me manque ? Dormir.', who: 'Sami', c: 309, w: 'Dormir' },
      { text: '📷 La petite dort sur moi', who: 'Sami', c: 311, w: 'photo' },
    ] },
  ] },
  { c: [330, 338], place: 'papier', beats: [
    { c: 330, w: 'meilleure', do: 'quote', text: '« Ça me ferait plaisir de pouvoir vous dire non moi-même. »', x: 960, y: 340 },
    { c: 338, w: 'souvenir', do: 'heart', x: 960, y: 620, label: 'Continuer d\'inviter' },
  ] },
  // (board #5 steps is c=343..353; board #6 idiom is c=360..363)
  { c: [365, 374], place: 'papier', beats: [
    { c: 365, w: 'raclette', do: 'seats', title: 'La raclette d\'anniversaire', chairs: 6,
      guests: [
        { text: 'grippe', c: 367, w: 'grippe' },
        { text: 'grippe', c: 368, w: 'deux' },
        { text: '11 prévus…', c: 370, w: 'Onze' },
      ],
      keepAt: { c: 373, w: 'l\'appareil' }, keepText: 'l\'appareil !' },
  ] },
  { c: [382, 389], place: 'papier', beats: [
    { c: 382, w: 'facile', do: 'vs', left: { icon: 'k:fromage', label: '2 kilos de fromage' }, right: { icon: 'x:e-sad', label: '« J\'étais triste »' }, mid: '≠' },
    { c: 389, w: 'culpabiliser', do: 'note', text: 'Ne pas faire culpabiliser ses amis', x: 960, y: 650 },
  ] },
  { c: [391, 400], place: 'papier', beats: [
    { c: 391, w: 'vidéo', do: 'zoomout', icon: 'k:assiette', label: 'cadrée de très près !', tag: '« Alors, l\'ambiance ? »',
      center: { icon: 'k:fromage', label: 'tout seul devant la télé' }, outAt: { c: 400, w: 'près' } },
  ] },
  // (board #7 mistake is c=404..418; board #8 between is c=433..436)
  { c: [442, 451], place: 'papier', beats: [
    { c: 442, w: 'groupes', do: 'fete', day: 'Anniversaire', plain: 'moi en cuisine…', partyAt: { c: 445, w: 'gâteau' }, text: 'Être sur la photo !' },
  ] },
  { c: [453, 459], place: 'papier', beats: [
    { c: 453, w: 'frigo', do: 'fridge', title: 'Dans le frigo', openAt: { c: 453, w: 'frigo' }, items: [
      { icon: 'k:gateau', label: 'le gâteau', c: 453, w: 'frigo' },
      { icon: 'k:fromage', label: '2 kg de fromage', c: 456, w: 'avait' },
    ] },
  ] },
  { c: [473, 481], place: 'papier', beats: [
    { c: 473, w: 'carottes', do: 'title', text: 'En épluchant des carottes…', y: 200, mark: 'carottes' },
    { c: 474, w: 'mètre', do: 'note', text: 'Maman & Mamie à 1 mètre', x: 540, y: 490 },
    { c: 479, w: 'cartes', do: 'write', text: '« encore des cartes postales »', x: 1320, y: 500, size: 46, color: BLUE },
  ] },
  { c: [491, 499], place: 'papier', beats: [
    { c: 491, w: 'frigo', do: 'vs', left: { icon: 'x:no', label: 'Sur le frigo : 0 carte' }, right: { icon: 'x:letter', label: 'Dans le tiroir : toute la pile !' }, mid: '≠' },
    { c: 499, w: 'neuf', do: 'stamp', text: 'depuis ses 9 ans', x: 960, y: 650, color: GREEN },
  ] },
  { c: [501, 506], place: 'papier', beats: [
    { c: 501, w: 'Chère', do: 'letter', width: 640, to: 'Chère Mamie,', lines: [
      { text: 'La mer est froide.', c: 501, w: 'mer' },
      { text: 'J\'ai acheté une gomme.', c: 502, w: 'gomme' },
      { text: '(Elle sent la pomme.)', c: 504, w: 'pomme' },
    ], sign: 'Léa, 9 ans' },
  ] },
  { c: [520, 526], place: 'papier', beats: [
    { c: 520, w: 'retiens', do: 'title', text: 'Faire plaisir → savoir que ça plaît', y: 210, mark: 'plaisir' },
    { c: 525, w: 'photo', do: 'draw', icon: 'lecture', x: 560, y: 490, label: 'le livre offert' },
    { c: 526, w: 'offert', do: 'heart', x: 1320, y: 490, label: 'envoyer un retour' },
  ] },
  { c: [531, 538], place: 'papier', beats: [
    { c: 531, w: 'arrives', do: 'quote', text: '« Qui a tué le pharmacien ? »', x: 960, y: 260 },
    { c: 534, w: 'meurt', do: 'stamp', text: 'SPOILER !', x: 520, y: 530, color: RED },
    { c: 536, w: 'deuxième', do: 'write', text: 'Il vient d\'ouvrir une 2e pharmacie…', x: 1320, y: 540, size: 42, color: BLUE },
  ] },
  { c: [544, 551], place: 'papier', beats: [
    { c: 544, w: 'merci', do: 'list', title: 'Dès ce soir…', x: 960, y: 410, items: [
      { text: 'Dire merci à « Bravo, madame »', icon: 'sport', c: 545, w: 'piscine' },
      { text: 'Ressortir le petit poisson 🐟', icon: 'telephone', c: 551, w: 'poisson' },
    ] },
  ] },
];

fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras ok:', C.length, 'chunks,', V.length, 'vocab,', S.length, 'stories');
