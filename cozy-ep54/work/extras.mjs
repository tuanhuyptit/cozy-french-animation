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
  [10, 'e=rire'], [19, 'e=gene'], [38, 'e=gene'], [52, 'e=surpris'], [67, 'e=rire'], [73, 'e=surpris'], [77, 'e=rire'], [91, 'e=rire'],
  [99, 'e=gene'], [111, 'e=rire'], [116, 'e=gene'], [122, 'e=idee'], [136, 'e=triste'], [183, 'e=surpris'], [192, 'e=idee'], [207, 'e=rire'],
  [208, 'e=rire'], [241, 'e=gene'], [266, 'e=triste'], [287, 'e=gene'], [292, 'e=coeur'], [305, 'e=question'], [327, 'e=surpris'], [338, 'e=gene'],
  [340, 'e=coeur'], [356, 'e=question'], [361, 'e=triste'], [382, 'e=coeur'], [384, 'e=rire'], [403, 'e=coeur'], [427, 'e=rire'], [443, 'e=surpris'],
  [456, 'e=coeur'], [492, 'e=question'], [506, 'e=gene'], [524, 'e=triste'], [526, 'e=coeur'], [530, 'e=rire'], [531, 'e=rire'], [555, 'e=rire'], [571, 'e=rire'],
  // illustrations
  [0, 'i=rendezvous:un rendez-vous'], [83, 'i=voyage:un week-end à Lille'], [94, 'i=travail:le bureau'], [113, 'i=repas:la pause déjeuner'],
  [216, 'i=musique:des musiciens'], [246, 'i=telephone:mon téléphone'], [316, 'i=amis:une soirée'], [322, 'i=rendezvous:un premier rendez-vous'],
  [422, 'i=soleil:le soleil'], [460, 'i=amis:des gens'], [479, 'i=courses:le marché aux puces'], [494, 'i=telephone:m\'appeler'], [560, 'i=telephone:notre coup de fil'],
  // boards
  [133, J({ mode: 'mistake', bg: 'carnet', title: 'Un compliment… maladroit', wrong: '« Ah, elles sont bien mieux, celles-là ! »', right: '« Elles te vont bien, ces lunettes rondes. »',
    rightAt: 8, note: 'un compliment, sans comparer avec avant' })], [144, 'BE'],
  [155, J({ mode: 'dodont', bg: 'craie', title: 'Répondre à un compliment',
    dont: [{ text: '« Oui, mais je fais encore beaucoup de fautes. »', at: 11 }],
    do: [{ text: '« Merci, ça me fait plaisir. »', at: 14 }, { text: '« Ah, c\'est gentil de me le dire. »', at: 15 }] })], [174, 'BE'],
  [191, J({ mode: 'idiom', bg: 'liege', expr: 'ne pas tenir debout', literal: 'to not be able to stand up', meaning: 'to not make sense, not hold water',
    ex: 'Ton excuse ne tient pas debout !', exEn: 'Your excuse doesn\'t hold water!', meaningAt: 2 })], [197, 'BE'],
  [341, J({ mode: 'compare', bg: 'carnet', title: 'plaire… ou se plaire ?',
    left: { head: 'plaire (à qqn)', sub: 'ce que les autres pensent', items: [{ text: '« Est-ce que je vais leur plaire ? »', at: 0 }] },
    right: { head: 'se plaire', sub: 'ce que je pense de moi', items: [{ text: 'j\'ose raconter mes histoires', at: 7 }, { text: 'je dis quand je ne suis pas d\'accord', at: 9 },
      { text: 'j\'aime la façon dont je lui parle', at: 10 }] } })], [351, 'BE'],
  [366, J({ mode: 'starter', bg: 'liege', title: 'À vous !', starters: ['Avec cette personne,', 'j\'ose…'],
    examples: [{ lines: ['avec ma sœur,', 'chanter les deux voix d\'un duo.'], at: 6 }, { lines: ['avec toi,', 'dire que je n\'ai pas compris une blague.'], at: 9 }] })], [381, 'BE'],
  [430, J({ mode: 'between', bg: 'craie', q: 'Tiens, je me reconnais.', left: 'un week-end toutes les deux', right: 'ne rien proposer',
    items: [{ text: '« Je passe samedi avec le déjeuner ? »', at: 9 }], label: 'quelque chose de simple' })], [442, 'BE'],
  [502, J({ mode: 'sketch', bg: 'carnet', title: 'En situation : l\'invitation' })], [506, 'BE'],
  [513, J({ mode: 'tone', bg: 'craie', title: 'Une invitation claire', low: 'trop flou', high: 'trop insistant', zone: 'clair, et je laisse le choix',
    items: [{ text: '« Ça me ferait plaisir qu\'on se voie. »', v: 50, at: 2 }, { text: '« Quand tu as une date, tu me fais signe ? »', v: 52, at: 4 },
      { text: '« Oui, je te dirai. »', v: 12, at: 9 }] })], [522, 'BE'],
  [543, J({ mode: 'match', bg: 'liege', title: 'Quatre expressions à retenir', pairs: [['rougir', 'to blush'], ['se faire la bise', 'to kiss on the cheek'],
    ['courir partout', 'to rush around'], ['faire signe', 'to let someone know']] })], [552, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// [chunk, first word, last word, entry]
const V = [
  [32, 'se', 'peau', { tag: 'expression', word: 'se sentir bien dans sa peau', ipa: '/sə sɑ̃.tiʁ bjɛ̃ dɑ̃ sa po/', mean: 'to feel comfortable in your own skin', ex: 'Depuis que je fais du yoga, je me sens bien dans ma peau.', exEn: 'Since I started yoga, I feel good in my own skin.' }],
  [52, 'attaques', 'fort', { tag: 'expression', word: 'attaquer fort', ipa: '/a.ta.ke fɔʁ/', mean: 'to come out swinging, to start with a tough one', ex: 'Pour son premier jour, le prof a attaqué fort.', exEn: 'On his first day, the teacher came out swinging.' }],
  [99, 'rougir', 'rougir', { tag: 'verbe', word: 'rougir', ipa: '/ʁu.ʒiʁ/', mean: 'to blush, to go red', ex: 'Elle a rougi quand tout le monde l\'a applaudie.', exEn: 'She blushed when everyone clapped for her.' }],
  [226, 'brève', 'apparition', { tag: 'expression', word: 'faire une brève apparition', ipa: '/fɛʁ yn bʁɛv a.pa.ʁi.sjɔ̃/', mean: 'to make a brief appearance', ex: 'Le soleil a fait une brève apparition cet après-midi.', exEn: 'The sun made a brief appearance this afternoon.' }],
  [240, 'se', 'bise', { tag: 'expression', word: 'se faire la bise', ipa: '/sə fɛʁ la biz/', mean: 'to greet with a kiss on the cheek', ex: 'Au bureau, on se fait la bise le matin.', exEn: 'At the office, we greet each other with a kiss in the morning.' }],
  [278, 'redoutais', 'redoutais', { tag: 'verbe', word: 'redouter', ipa: '/ʁə.du.te/', mean: 'to dread', ex: 'Je redoute un peu la réunion de lundi.', exEn: 'I\'m slightly dreading Monday\'s meeting.' }],
  [328, 'mis', 'fou', { tag: 'expression', word: 'mettre un temps fou (à + infinitif)', ipa: '/mɛtʁ œ̃ tɑ̃ fu/', mean: 'to take ages (to do something)', ex: 'On a mis un temps fou à trouver une place.', exEn: 'It took us ages to find a parking space.' }],
  [357, 'se', 'moquer', { tag: 'verbe', word: 'se moquer de (qqn)', ipa: '/sə mɔ.ke/', mean: 'to make fun of (someone)', ex: 'Arrête de te moquer de mon accent !', exEn: 'Stop making fun of my accent!' }],
  [409, 'courait', 'partout', { tag: 'expression', word: 'courir partout', ipa: '/ku.ʁiʁ paʁ.tu/', mean: 'to rush around, to be run off your feet', ex: 'Avant Noël, je cours partout.', exEn: 'Before Christmas, I\'m always rushing around.' }],
  [453, 'sa', 'soleil', { tag: 'expression', word: 'avoir sa place au soleil', ipa: '/a.vwaʁ sa plas o sɔ.lɛj/', mean: 'to have your place in the sun, your share of good things', ex: 'Après des années difficiles, elle a enfin sa place au soleil.', exEn: 'After years of struggle, she finally has her place in the sun.' }],
  [485, 't\'imposes', 't\'imposes', { tag: 'verbe', word: 's\'imposer', ipa: '/sɛ̃.po.ze/', mean: 'to impose yourself, to push in where you\'re not invited', ex: 'Je ne veux pas m\'imposer, je peux partir.', exEn: 'I don\'t want to impose, I can leave.' }],
  [505, 'bosse', 'bosse', { tag: 'verbe', word: 'bosser (familier)', ipa: '/bɔ.se/', mean: 'to work (informal)', ex: 'Il bosse dans un restaurant le week-end.', exEn: 'He works in a restaurant at weekends.' }],
  [517, 'fais', 'signe', { tag: 'expression', word: 'faire signe (à qqn)', ipa: '/fɛʁ siɲ/', mean: 'to let someone know, to get in touch', ex: 'Si tu passes à Lyon, fais-moi signe !', exEn: 'If you\'re ever in Lyon, let me know!' }],
  [531, 'redoutable', 'redoutable', { tag: 'adjectif', word: 'redoutable', ipa: '/ʁə.du.tabl/', mean: 'formidable, devastatingly effective', ex: 'Son sourire est une arme redoutable.', exEn: 'Her smile is a formidable weapon.' }],
  [541, 'retenu', 'leçon', { tag: 'expression', word: 'retenir la leçon', ipa: '/ʁə.tə.niʁ la lə.sɔ̃/', mean: 'to learn your lesson', ex: 'J\'ai oublié mon parapluie une fois, j\'ai retenu la leçon.', exEn: 'I forgot my umbrella once — I learned my lesson.' }],
];
const BR = V.map(([i, a, b]) => [FR[i], a, b]);
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  // ---- 0–2 min: dense hook ----
  { c: [3, 9], place: 'papier', beats: [
    { c: 3, w: 'Ah', do: 'outfit', title: 'Un rendez-vous ?', items: [{ text: 'le rouge à lèvres', icon: 'k:levres', wear: 'k:bouche', c: 4, w: 'rouge' },
      { text: 'les boucles d\'oreilles', icon: 'k:boucles', wear: 'k:boucles', c: 4, w: 'boucles' }, { text: 'la petite veste en velours', icon: 'k:veste', wear: 'k:veste', c: 5, w: 'veste' }],
      stamp: '… le compteur d\'eau !', stampAt: { c: 9, w: 'compteur' } },
  ] },
  { c: [15, 18], place: 'papier', beats: [
    { c: 15, w: 'Ce', do: 'wardrobe', title: 'Ce matin…', items: [{ text: 'le pull', icon: 'k:pull' }, { text: 'la veste', icon: 'k:veste' }, { text: 'la chemise', icon: 'k:chemise' }],
      pick: 1, pickAt: { c: 15, w: 'matin' }, back: { c: 15, w: 'remettre' } },
  ] },
  { c: [21, 24], place: 'papier', beats: [
    { c: 21, w: 'D\'abord', do: 'title', text: 'Bienvenue sur The Cozy French', y: 180, mark: 'Cozy' },
    { c: 23, w: 'ton', do: 'draw', icon: 'cafe', x: 960, y: 420, label: 'ton petit coin tranquille' },
    { c: 24, w: 'pour', do: 'write', text: 'le français vrai', x: 960, y: 650, size: 52, color: BLUE },
  ] },
  { c: [30, 31], place: 'papier', beats: [
    { c: 30, w: 'Aujourd\'hui', do: 'title', text: '2027', y: 300, mark: '2027' },
    { c: 30, w: 'demande', do: 'write', text: 'l\'année où on se sent bien', x: 960, y: 560, size: 60, color: RED },
  ] },
  { c: [39, 43], place: 'papier', beats: [
    { c: 39, w: 'Si', do: 'list', title: 'Dans cet épisode', x: 960, y: 420, items: [{ text: 'parler de ce qui vous plaît chez vous', icon: 'x:e-happy', c: 41, w: 'plaît' },
      { text: 'faire un compliment', icon: 'b:heart', c: 42, w: 'compliment' }, { text: 'proposer une sortie', icon: 'x:calendar', c: 43, w: 'sortie' }] },
  ] },
  { c: [55, 66], place: 'papier', beats: [
    { c: 55, w: 'Samedi', do: 'mirror', face: 'mat', brush: true, title: 'Samedi, vers 23 h', say: { text: 'Tiens, je suis pas mal, ce soir.', c: 60, w: 'Tiens' },
      glassesAt: { c: 63, w: 'lunettes' }, blurAt: { c: 66, w: 'flou' }, blurText: 'C\'était flou.' },
  ] },
  { c: [69, 72], place: 'papier', beats: [
    { c: 69, w: 'J\'avais', do: 'write', text: 'trois heures à danser', x: 960, y: 190, size: 60, color: BLUE },
    { c: 69, w: 'trois', do: 'count', labels: ['1 h', '2 h', '3 h'], x: 520, y: 470, d: 2 },
    { c: 72, w: 'souriais', do: 'draw', icon: 'x:e-joy', x: 1400, y: 450, label: 'je souriais tout seul' },
  ] },
  // ---- after 2 min ----
  { c: [106, 110], place: 'papier', beats: [
    { c: 106, w: 'Tu', do: 'catch', title: 'Un compliment… renvoyé', rounds: [
      { gift: { text: 'J\'aime beaucoup tes chaussures', c: 106, w: 'J\'aime' }, back: { text: 'Elles m\'ont coûté quinze euros.', c: 108, w: 'coûté' } },
      { gift: { text: 'Ton sac est joli', c: 109, w: 'sac' }, back: { text: 'La fermeture ne marche plus.', c: 110, w: 'fermeture' } }] },
  ] },
  { c: [128, 130], place: 'papier', beats: [
    { c: 128, w: 'Combien', do: 'draw', icon: 'k:lunettes', x: 520, y: 420, label: 'combien de montures ?' },
    { c: 129, w: 'Dix-neuf', do: 'count', labels: ['×1', '×5', '×12', '×19'], x: 1400, y: 420, d: 1.6 },
    { c: 130, w: 'de', do: 'write', text: 'avec et sans sourire', x: 1400, y: 640, size: 46, color: BLUE },
  ] },
  { c: [147, 151], place: 'papier', beats: [
    { c: 147, w: 'Léa', do: 'catch', title: 'À ton tour !', rounds: [
      { gift: { text: 'Cette couleur te va vraiment bien.', c: 147, w: 'Léa' }, back: { text: 'Oh, c\'est une vieille…', c: 148, w: 'vieille' } },
      { gift: { text: 'Cette couleur te va vraiment bien.', c: 150, w: 'sorti' }, ok: { text: 'Merci, Mathieu. J\'adore cette couleur.', c: 151, w: 'Merci' } }] },
  ] },
  { c: [181, 185], place: 'papier', beats: [
    { c: 181, w: 'il', do: 'icons', y: 400, items: [{ icon: 'k:pull', label: 'un vieux pull', c: 182, w: 'pull' }, { icon: 'k:chaussons', label: 'mes chaussons', c: 182, w: 'chaussons' }] },
    { c: 185, w: 'gauche', do: 'stamp', text: 'le gauche surtout', x: 960, y: 660, color: RED },
  ] },
  { c: [201, 210], place: 'papier', beats: [
    { c: 201, w: 'Tiens', do: 'wardrobe', title: 'Dans le placard…', items: [{ text: 'aimé, jamais porté', icon: 'k:veste', c: 203, w: 'aiment' },
      { text: 'une chemise avec des poissons', icon: 'k:chemise', c: 205, w: 'chemise' }, { text: 'des sardines !', icon: 'k:sardine', c: 207, w: 'sardines' }],
      pick: 1, pickAt: { c: 209, w: 'chemise' } },
  ] },
  { c: [219, 225], place: 'papier', beats: [
    { c: 219, w: 'Elle', do: 'chat', title: 'Ma sœur', x: 620, y: 430, msgs: [{ text: 'J\'avais complètement oublié : théâtre avec une amie !', who: 'ma sœur', c: 220, w: 'message' }] },
    { c: 224, w: 'rester', do: 'draw', icon: 'k:chaussons', x: 1420, y: 430, label: 'je reste chez moi' },
  ] },
  { c: [248, 253], place: 'papier', beats: [
    { c: 248, w: 'Moi', do: 'write', text: 'le tour du bâtiment', x: 520, y: 220, size: 52, color: BLUE },
    { c: 248, w: 'deux', do: 'count', labels: ['×1', '×2'], x: 520, y: 470, d: 1.5 },
    { c: 251, w: 'Devant', do: 'write', text: 'devant moi depuis le début !', x: 1400, y: 380, size: 46, color: BLUE },
    { c: 253, w: 'entrée', do: 'stamp', text: 'ENTRÉE', x: 1400, y: 620, color: RED },
  ] },
  { c: [256, 260], place: 'papier', beats: [
    { c: 256, w: 'Un', do: 'icons', y: 420, items: [{ icon: 'k:chaise', label: 'une chaise', c: 257, w: 'chaise' }, { icon: 'k:chaise', label: 'dans chaque main', c: 257, w: 'main' },
      { icon: 'k:chaise', label: 'et deux autres ?', c: 260, w: 'deux' }] },
  ] },
  { c: [275, 277], place: 'papier', beats: [
    { c: 275, w: 'Au', do: 'bal', title: 'Le bal', n: 7, pairAt: { c: 277, w: 'deux' }, pairText: '« deux par deux ! »' },
  ] },
  { c: [280, 284], place: 'papier', beats: [
    { c: 280, w: 'J\'ai', do: 'bal', title: 'Le bal', n: 7, start: 'pairs', ask: { text: '« Tu cherches quelqu\'un ? »', c: 282, w: 'cherches' },
      answer: { text: '« Oui, ma mère. Elle a mon sac. »', c: 284, w: 'mère' } },
  ] },
  { c: [289, 302], place: 'papier', beats: [
    { c: 289, w: 'J\'ai', do: 'bal', title: 'Un petit moment de courage', n: 7, start: 'pairs', ask: { text: '« Je voulais te proposer de danser. »', c: 290, w: 'proposer' },
      answer: { text: '« D\'accord ! »', c: 293, w: 'D\'accord' }, partnerAt: { c: 293, w: 'D\'accord' }, spinAt: { c: 296, w: 'dansé' },
      wrongAt: { c: 302, w: 'sens' }, wrongText: 'dans le même sens !' },
  ] },
  { c: [330, 333], place: 'papier', beats: [
    { c: 330, w: 'combien', do: 'list', title: 'Ce que je savais', x: 620, y: 430, items: [{ text: 'à quel moment il avait ri', icon: 'x:e-joy', c: 330, w: 'combien' },
      { text: 'combien de fois il a regardé son téléphone', icon: 'x:smartphone', c: 330, w: 'téléphone' }, { text: 'comment il m\'a dit au revoir', icon: 'x:mail', c: 331, w: 'revoir' }] },
    { c: 332, w: 'lui', do: 'write', text: 'Et lui, je le trouvais comment ?', x: 1440, y: 360, size: 46, color: BLUE },
    { c: 333, w: 'ennuyée', do: 'stamp', text: 'un peu ennuyée…', x: 1440, y: 590, color: RED },
  ] },
  { c: [358, 361], place: 'papier', beats: [
    { c: 358, w: 'Sur', do: 'icons', y: 470, items: [{ icon: 'x:e-joy', label: 'sur le moment, je riais', c: 358, w: 'riais' }, { icon: 'x:home', label: 'en rentrant…', c: 359, w: 'rentrant' },
      { icon: 'x:e-sad', label: 'pas très fier', c: 361, w: 'fier' }] },
  ] },
  { c: [391, 397], place: 'papier', beats: [
    { c: 391, w: 'Il', do: 'swarm', title: 'Pour me sentir mieux, il faut…', center: { icon: 'x:e-tired', label: 'moi' }, items: [{ text: 'sortir davantage', c: 393, w: 'davantage' },
      { icon: 'k:agenda', text: 'mon agenda', c: 394, w: 'agenda' }, { text: 'une soirée de libre ?', c: 395, w: 'soirée' }, { text: 'deux ou trois choses à ma place', c: 396, w: 'choses' }] },
  ] },
  { c: [400, 407], place: 'papier', beats: [
    { c: 400, w: 'Elle', do: 'draw', icon: 'soleil', x: 960, y: 360, label: 'sur un banc, les yeux fermés' },
    { c: 404, w: 'petit', do: 'write', text: 'un petit doigt tout rose dans le coin', x: 960, y: 560, size: 42, color: RED },
    { c: 407, w: 'Tiens', do: 'write', text: '« Tiens, je me reconnais. »', x: 960, y: 680, size: 54, color: BLUE },
  ] },
  { c: [414, 417], place: 'papier', beats: [
    { c: 414, w: 'Elle', do: 'list', title: 'Sur les dernières photos', x: 960, y: 430, items: [{ text: 'un bras tendu vers quelqu\'un', icon: 'x:e-tired', c: 415, w: 'bras' },
      { text: 'je remonte une fermeture', icon: 'k:manteau', c: 416, w: 'fermeture' }, { text: 'je ramasse un truc', icon: 'k:boite', c: 417, w: 'ramasse' },
      { text: 'je tends une gourde', icon: 'k:gourde', c: 417, w: 'gourde' }] },
  ] },
  { c: [444, 452], place: 'papier', beats: [
    { c: 444, w: 'Sa', do: 'dig', title: 'Les cuillères enterrées', spots: [{ text: 'ici ?', c: 449, w: 'trois' }, { text: 'là ?', c: 449, w: 'creuser' }, { found: true, c: 450, w: 'On' }],
      item: 'k:cuillere', foundText: 'On en a retrouvé une !', foundAt: { c: 451, w: 'mangé' } },
  ] },
  { c: [463, 466], place: 'papier', beats: [
    { c: 463, w: 'Un', do: 'draw', icon: 'x:home', x: 480, y: 380, label: 'juste au-dessus de chez moi' },
    { c: 465, w: 'vélo', do: 'draw', icon: 'k:velo', x: 1440, y: 380, label: 'vingt minutes à vélo' },
    { c: 466, w: 'trois', do: 'count', labels: ['×1', '×2', '×3'], x: 960, y: 640, d: 1.5 },
  ] },
  { c: [468, 475], place: 'papier', beats: [
    { c: 468, w: 'On', do: 'chat', title: 'Nos messages', x: 620, y: 430, msgs: [{ text: 'Il faut vraiment qu\'on se voie !', me: true, c: 469, w: 'vraiment' },
      { text: 'On se fait un truc bientôt ?', who: 'lui', c: 471, w: 'On' }, { text: 'Avec plaisir !', me: true, c: 472, w: 'Avec' }, { text: 'On se tient au courant !', who: 'lui', c: 473, w: 'On' }] },
    { c: 474, w: 'six', do: 'calendar', labels: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin'], x: 1440, y: 430, d: 3 },
  ] },
  { c: [482, 484], place: 'papier', beats: [
    { c: 482, w: 'La', do: 'tally', title: 'Qui propose ?', label: 'c\'est moi qui propose', marks: [{ c: 482, w: 'proposé', text: 'la dernière fois' }, { c: 483, w: 'd\'avant', text: 'la fois d\'avant' }] },
  ] },
  { c: [535, 540], place: 'papier', beats: [
    { c: 535, w: 'À', do: 'write', text: '« On revient danser en janvier ? »', x: 1400, y: 260, size: 46, color: BLUE },
    { c: 536, w: 'janvier', do: 'calendar', labels: ['décembre', 'janvier'], x: 520, y: 430, d: 1.5 },
    { c: 538, w: 'mère', do: 'stamp', text: 'sa mère : retrouvée !', x: 1400, y: 480, color: GREEN },
    { c: 540, w: 'Avec', do: 'write', text: '« Avec plaisir. » + la date', x: 1400, y: 660, size: 46, color: RED },
  ] },
  { c: [567, 570], place: 'papier', beats: [
    { c: 567, w: 'Au', do: 'fete', day: 'mardi', partyAt: { c: 570, w: 'fête' }, text: 'On fête mardi !' },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
