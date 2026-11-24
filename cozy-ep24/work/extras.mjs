// en1.src + extras (looked up by text, not index) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = fs.existsSync(dir + '../assets/words.json') ? JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8')) : JSON.parse(fs.readFileSync(dir + 'tokens.json', 'utf8')).map(t => ({ t }));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
// find chunk index whose text contains s, searching forward from the last hit (or from `from`)
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['s\'il te plaît » à une porte de garage', 'r=surpris'],
  ['que je tenais la télécommande de ma lampe', 'e=gene r=rire'],
  ['Je préfère ne pas vérifier', 'e=rire'],
  ['Ou devant une porte', 'e=rire'],
  ['On a tous notre grande ambition', 'e=rire'],
  ['La semelle s\'est décollée devant', 'e=triste'],
  ['Non. J\'avais froid, j\'étais agacé', 'e=fatigue'],
  ['Avec beaucoup de dignité, j\'espère', 'e=rire'],
  ['Il manquait un côté', 'e=gene'],
  ['Tu t\'es laissé une autre possibilité', 'e=idee'],
  ['et m\'a envoyé de l\'eau jusqu\'aux genoux', 'e=triste r=surpris'],
  ['On va dire que la flaque avait de l\'ambition', 'e=rire'],
  ['À onze heures quarante-sept', 'e=gene'],
  ['Oui. Le soleil était sorti', 'i=soleil:le soleil'],
  ['Elle, son front. Moi, mes genoux', 'e=rire'],
  ['Ça me fait penser au mot « encore »', J({ mode: 'transform', bg: 'carnet', title: 'Dire où on en est', from: 'Ma journée est *fichue*.', to: 'Je suis *encore* agacé.', fromTag: 'tout est fini', toTag: 'la suite reste ouverte', label: '« encore », « pour l\'instant »', en: 'I\'m still annoyed.', changeAt: 1 })],
  ['Ça laisse la suite ouverte', 'e=idee'],
  ['d\'être un peu tranquille', 'BE'],
  ['Je pense à un repas chez ma sœur', 'i=repas:un repas'],
  ['C\'était ma contribution à la présentation', 'e=rire'],
  ['parti tôt exprès et ça m\'a piqué', 'e=triste'],
  ['C\'est le genre de silence', 'e=gene'],
  ['Et lui, il m\'a dit que la phrase l\'avait blessé', 'e=triste'],
  ['Et la personne en face doit répondre', 'e=idee'],
  ['Oui. Au travail, je me souviens', 'i=travail:au travail'],
  ['Au bout d\'un mois, j\'arrivais déjà contrariée', 'e=fatigue'],
  ['Ça m\'a aussi appris à revenir vers les gens', J({ mode: 'dodont', bg: 'craie', title: 'Demander une pause', doHead: 'À dire ✓', dontHead: 'À éviter ✗', do: [{ text: '« J\'ai besoin d\'y réfléchir. »', at: 2 }, { text: '« On en reparle cet après-midi ? »', at: 3 }, { text: '« On en reparle demain matin. »', at: 8 }], dont: [{ text: '« Aucun souci » (sur un ton fâché)', at: 1 }, { text: 'oublier de revenir', at: 5 }] })],
  ['Même « on en reparle demain matin » peut suffire', 'BE'],
  ['Oui. Avec mon cousin, j\'aurais pu', J({ mode: 'mistake', bg: 'liege', title: 'Dire ce qui pique', wrong: '« Toi, de toute façon, tu as toujours quelque chose à dire. »', right: '« Ta remarque m\'a piqué. »', rightAt: 1, note: 'parler de la phrase, pas de la personne' })],
  ['Il aurait su de quelle phrase je parlais', 'BE'],
  ['Tu es beaucoup trop discrète pour ça', 'r=surpris'],
  ['J\'ai entendu ma voix remplir la salle vide', 'e=coeur'],
  ['Tout le monde a entendu ma respiration', 'e=gene'],
  ['Même le public au fond a pu respirer', 'e=rire'],
  ['du détail que j\'avais choisi', 'e=coeur'],
  ['Oui. « Ralentis après la première phrase »', J({ mode: 'compare', bg: 'carnet', title: 'Deux remarques', left: { head: 'une étiquette', sub: '✗', items: [{ text: '« Tu es trop discrète. »', at: 2 }, { text: 'rien sur la façon de lire', at: 3 }] }, right: { head: 'un conseil', sub: '✓', items: [{ text: '« Ralentis après la première phrase. »', at: 0 }, { text: 'à essayer tout de suite', at: 1 }] } })],
  ['Ça ne me dit rien sur la façon dont je lis', 'BE'],
  ['le jour le plus chargé de ma semaine', 'i=stress:le jour le plus chargé'],
  ['Trois fois en un quart d\'heure', J({ mode: 'timeline', bg: 'craie', title: 'Trois avis en un quart d\'heure', items: [{ label: 'd\'abord', text: '« oui, bien sûr »', at: 1 }, { label: 'ensuite', text: '« jamais de la vie »', at: 2 }, { label: 'après', text: '« d\'accord, mais… »', at: 3 }, { label: '?', text: 'une quatrième option', at: 5 }] })],
  ['Il y avait peut-être une quatrième option', 'BE'],
  ['Je n\'avais même pas posé la question', 'e=idee'],
  ['peut durer jusqu\'au mois de février', 'e=rire i=hiver:février'],
  ['Donc, à essayer quand on hésite', J({ mode: 'steps', bg: 'liege', title: 'Quand on hésite', items: [{ text: '« Ce que je ressens, c\'est… »', at: 1 }, { text: '« Ce que je sais, c\'est… »', at: 2 }, { text: 'une phrase pour chaque début', at: 3 }, { text: 'poser la question qui manque', at: 9 }] })],
  ['Tu peux lui demander de quoi il s\'agit', 'BE'],
  ['Je peux n\'en préparer qu\'un', 'e=rire'],
  ['dans le message, je regarde de plus près', 'i=telephone:le message'],
  ['Oui. « Il reste du dessert. »', 'e=rire'],
  ['Si vous avez une scène de votre journée', J({ mode: 'formula', bg: 'carnet', title: 'Raconter un moment', parts: ['Sur le moment,', 'envie de…', 'Finalement…'], ex: 'Sur le moment, j\'ai eu envie d\'annuler. Finalement, j\'ai fait un dessin.', en: 'In the moment, I wanted to cancel. In the end, I did a drawing.', note: 'ou : « La prochaine fois, j\'aimerais… »', exAt: 4 })],
  ['de raconter ce qui s\'est passé', 'BE'],
  ['Avant de partir, on reprend nos cinq expressions', J({ mode: 'match', bg: 'craie', pairs: [['tenir le coup', 'to hold on'], ['à chaud', 'in the heat of the moment'], ['garder tout pour soi', 'to keep it all to yourself'], ['prendre du recul', 'to step back'], ['trancher', 'to make up your mind']], reveal: 3 })],
  ['Tu l\'as dit pour ton atelier de dessin', 'BE'],
  ['Merci d\'avoir passé ce moment avec nous', 'e=coeur'],
  ['Et la lampe pourra enfin se reposer', 'e=rire'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Et là, elle s\'est sentie concernée', 'sentie', 'concernée', { tag: 'expression', word: 'se sentir concerné(e)', ipa: '/sə sɑ̃.tiʁ kɔ̃.sɛʁ.ne/', mean: 'to feel it\'s about you, to feel involved', ex: 'Quand on parle de recyclage, tout le monde se sent concerné.', exEn: 'When we talk about recycling, everyone feels involved.' }],
  ['Ça tombe bien', 'ça', 'bien', { tag: 'expression', word: 'ça tombe bien', ipa: '/sa tɔ̃b bjɛ̃/', mean: 'that\'s good timing, that works out well', ex: 'Tu as faim ? Ça tombe bien, le dîner est prêt.', exEn: 'You\'re hungry? Good timing, dinner is ready.' }],
  ['Je me suis mis à l\'abri', 'mis', 'l\'abri', { tag: 'expression', word: 'se mettre à l\'abri', ipa: '/sə mɛtʁ a la.bʁi/', mean: 'to take shelter', ex: 'Il pleuvait fort, alors on s\'est mis à l\'abri sous un arbre.', exEn: 'It was pouring, so we took shelter under a tree.' }],
  ['Mais je peux dire que j\'ai tenu le coup', 'tenu', 'coup', { tag: 'expression', word: 'tenir le coup', ipa: '/tə.niʁ lə ku/', mean: 'to hold on, to keep going', ex: 'Le déménagement était épuisant, mais on a tenu le coup.', exEn: 'The move was exhausting, but we kept going.' }],
  ['tu arrives à t\'en remettre vite', 't\'en', 'remettre', { tag: 'verbe', word: 's\'en remettre', ipa: '/sɑ̃ ʁə.mɛtʁ/', mean: 'to get over it, to recover', ex: 'Il a raté son examen, mais il s\'en est vite remis.', exEn: 'He failed his exam, but he got over it quickly.' }],
  ['Non. Je l\'ai laissé en brouillon', 'en', 'brouillon', { tag: 'nom masculin', word: 'un brouillon', ipa: '/œ̃ bʁu.jɔ̃/', mean: 'a draft', ex: 'J\'écris toujours un brouillon avant la lettre finale.', exEn: 'I always write a draft before the final letter.' }],
  ['de mauvaise humeur', 'de', 'humeur', { tag: 'expression', word: 'être de mauvaise humeur', ipa: '/ɛtʁ də mo.vɛz y.mœʁ/', mean: 'to be in a bad mood', ex: 'Le lundi matin, mon frère est souvent de mauvaise humeur.', exEn: 'On Monday mornings, my brother is often in a bad mood.' }],
  ['de travers en fermant la boîte', 'de', 'travers', { tag: 'adverbe', word: 'de travers', ipa: '/də tʁa.vɛʁ/', mean: 'crooked, askew', ex: 'Le tableau est accroché de travers.', exEn: 'The painting is hanging crooked.' }],
  ['quelque chose à dire. » À chaud', 'à', 'chaud', { tag: 'expression', word: 'à chaud', ipa: '/a ʃo/', mean: 'in the heat of the moment', ex: 'Ne prends pas de décision à chaud, attends demain.', exEn: 'Don\'t decide in the heat of the moment, wait until tomorrow.' }],
  ['Qu\'il avait voulu me taquiner', 'taquiner', 'taquiner', { tag: 'verbe', word: 'taquiner', ipa: '/ta.ki.ne/', mean: 'to tease (playfully)', ex: 'Ma sœur adore me taquiner sur mon accent.', exEn: 'My sister loves teasing me about my accent.' }],
  ['Tu gardais tout pour toi', 'gardais', 'toi', { tag: 'expression', word: 'garder tout pour soi', ipa: '/ɡaʁ.de tu puʁ swa/', mean: 'to keep it all to yourself', ex: 'Parle-moi, ne garde pas tout pour toi.', exEn: 'Talk to me, don\'t keep it all to yourself.' }],
  ['Une phrase simple à garder sous la main', 'garder', 'main', { tag: 'expression', word: 'garder sous la main', ipa: '/ɡaʁ.de su la mɛ̃/', mean: 'to keep handy, within reach', ex: 'Garde ce numéro sous la main, au cas où.', exEn: 'Keep this number handy, just in case.' }],
  ['Qu\'est-ce qui t\'a aidée à prendre du recul', 'prendre', 'recul', { tag: 'expression', word: 'prendre du recul', ipa: '/pʁɑ̃dʁ dy ʁə.kyl/', mean: 'to step back, to get some perspective', ex: 'Après la dispute, j\'ai marché un peu pour prendre du recul.', exEn: 'After the argument, I walked a bit to get some perspective.' }],
  ['Ensuite, « jamais de la vie', 'jamais', 'vie', { tag: 'expression', word: 'jamais de la vie', ipa: '/ʒa.mɛ də la vi/', mean: 'no way, not on your life', ex: 'Sauter en parachute ? Jamais de la vie !', exEn: 'Skydiving? No way!' }],
  ['Pour trancher, je me donne parfois', 'trancher', 'trancher', { tag: 'verbe', word: 'trancher', ipa: '/tʁɑ̃.ʃe/', mean: 'to decide, to make up your mind', ex: 'On hésitait entre la mer et la montagne, et on a tranché : la mer.', exEn: 'We were torn between sea and mountains, and we decided: the sea.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  { c: ['Bonjour et bienvenue', 'Et moi, c\'est Mathieu'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'deux minutes avant de répondre', y: 280, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 590, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 590, size: 110, color: '#5b7398' },
  ] },
  { c: ['Mais ce matin, j\'ai dit', 'que je tenais la télécommande'], place: 'papier', beats: [
    { c: 'Mais ce matin, j\'ai dit', w: 'Mais', do: 'photo', src: 'porte-garage.jpg', kind: 'print', x: 430, y: 400, width: 540, rot: -2, cap: 'une porte de garage' },
    { c: 'Mais ce matin, j\'ai dit', w: 'allez,', do: 'write', text: '« Allez, s\'il te plaît ! »', x: 1460, y: 190, size: 64, color: '#b8552a', until: { c: 'que je tenais la télécommande', w: 'télécommande' } },
    { c: 'J\'appuyais sur le bouton', w: 'bouton', do: 'count', labels: ['1 fois', '2 fois', '5 fois'], x: 1460, y: 400, until: { c: 'que je tenais la télécommande', w: 'télécommande' } },
    { c: '« Je te préviens', w: 'retard.', do: 'stamp', text: 'Déjà en retard !', x: 1460, y: 620, until: { c: 'que je tenais la télécommande', w: 'télécommande' } },
    { c: 'que je tenais la télécommande', w: 'télécommande', do: 'photo', src: 'telecommande.jpg', kind: 'polaroid', x: 1290, y: 420, width: 340, h: 260, rot: 4, cap: 'la télécommande…' },
    { c: 'que je tenais la télécommande', w: 'lampe.', do: 'photo', src: 'lampe-table.jpg', kind: 'polaroid', x: 1620, y: 450, width: 240, h: 330, rot: -4, cap: '…de ma lampe !' },
  ] },
  { c: ['Et vous qui nous écoutez', 'Ou juste « j\'arrive »'], place: 'papier', beats: [
    { c: 'Et vous qui nous écoutez', w: 'Et', do: 'write', text: 'Comment ça va ?', x: 960, y: 170, size: 96, color: '#b8552a' },
    { c: '« Ça va mieux', w: 'mieux.', do: 'note', text: '« Ça va mieux. »', x: 470, y: 470, rot: -4 },
    { c: '« Je suis encore un peu pressé', w: 'pressé.', do: 'note', text: '« Je suis encore un peu pressé. »', x: 960, y: 520, rot: 2, color: '#8fae8b' },
    { c: 'Ou juste « j\'arrive', w: 'j\'arrive', do: 'note', text: '« J\'arrive. »', x: 1450, y: 470, rot: 4 },
  ] },
  { c: ['Aujourd\'hui, on parle de ces deux minutes', 'Même si vous avez déjà tapé'], place: 'papier', beats: [
    { c: 'Aujourd\'hui, on parle de ces deux minutes', w: 'Aujourd\'hui,', do: 'title', text: 'Ces deux minutes', y: 160, mark: 'deux' },
    { c: 'Aujourd\'hui, on parle de ces deux minutes', w: 'minutes.', do: 'clock', x: 520, y: 470, d: 2, turns: 2 },
    { c: 'et où vous pouvez encore choisir', w: 'choisir', do: 'write', text: 'choisir comment répondre', x: 1300, y: 420, size: 72 },
    { c: 'Même si vous êtes en colère', w: 'colère.', do: 'stamp', text: 'Même en colère', x: 1300, y: 610 },
  ] },
  { c: ['Et gardez une petite question en tête', 'Ou devant une porte'], place: 'papier', beats: [
    { c: 'Et gardez une petite question en tête', w: 'question', do: 'write', text: 'Quelques secondes de plus ?', x: 960, y: 170, size: 84, color: '#b8552a' },
    { c: 'Dans une discussion, en ouvrant', do: 'icons', y: 480, items: [
      { icon: 'amis', label: 'une discussion', c: 'Dans une discussion', w: 'discussion,' },
      { icon: 'x:mail', label: 'un mail', c: 'Dans une discussion', w: 'mail,' },
      { icon: 'x:question', label: 'une remarque', c: 'en entendant une remarque', w: 'remarque.' },
      { icon: 'x:home', label: 'une porte !', c: 'Ou devant une porte', w: 'porte.' }] },
  ] },
  { c: ['Un peu. Mais un mardi après le travail', 'que les pages étaient toujours'], place: 'papier', tag: 'Un mardi|après le travail', beats: [
    { c: 'Un peu. Mais un mardi', w: 'mardi', do: 'calendar', labels: ['LUN', 'MAR'], x: 1500, y: 260, until: { c: 'Et j\'avais même acheté', w: 'carnet' } },
    { c: 'à un atelier de dessin', w: 'atelier', do: 'photo', src: 'mediatheque.jpg', kind: 'print', x: 520, y: 400, width: 440, rot: -2, cap: 'la médiathèque' },
    { c: 'à un atelier de dessin', w: 'dessin', do: 'draw', icon: 'x:pencil', x: 1500, y: 520, size: 180, label: 'un atelier de dessin', until: { c: 'Et j\'avais même acheté', w: 'carnet' } },
    { c: 'une fenêtre qui ait l\'air de fermer', w: 'fenêtre', do: 'write', text: 'une fenêtre qui ferme ?', x: 1450, y: 700, size: 60, color: '#b8552a', until: { c: 'Et j\'avais même acheté', w: 'carnet' } },
    { c: 'Et j\'avais même acheté', w: 'carnet', do: 'photo', src: 'carnet-croquis.jpg', kind: 'polaroid', x: 1450, y: 480, width: 400, h: 300, rot: 3, cap: 'un carnet tout neuf' },
  ] },
  { c: ['Et en marchant, j\'ai bloqué', 'J\'avais déjà mon téléphone'], place: 'rue', cast: [{ id: 'm', who: 'mat', x: 1250 }], beats: [
    { c: 'Et en marchant, j\'ai bloqué', w: 'Et', do: 'walk', on: 'm' },
    { c: 'La semelle s\'est décollée', w: 'semelle', do: 'face', on: 'm', face: 'sad' },
    { c: 'La semelle s\'est décollée', w: 'semelle', do: 'photo', src: 'chaussure-usee.jpg', kind: 'polaroid', x: 520, y: 330, width: 420, h: 300, rot: -3, cap: 'la semelle décollée' },
    { c: 'Clac. Clac. Clac', w: 'Clac.', do: 'stamp', text: 'Clac ! Clac ! Clac !', x: 520, y: 650 },
    { c: 'Et je me suis entendu dire', w: 'Bon,', do: 'say', on: 'm', text: '« Bon, j\'annule. »' },
    { c: 'J\'avais déjà mon téléphone', w: 'téléphone', do: 'hold', on: 'm', prop: 'phone' },
  ] },
  { c: ['Je me suis mis à l\'abri', 'Après, je verrais'], place: 'papier', beats: [
    { c: 'Je me suis mis à l\'abri', w: 'Je', do: 'photo', src: 'arret-bus-nuit.jpg', kind: 'print', x: 420, y: 420, width: 520, rot: -2, cap: 'l\'arrêt de bus' },
    { c: 'Le prochain passait', w: 'vingt', do: 'vs', x: 1440, y: 280, mid: 'ou', left: { icon: 'voyage', label: 'le bus : 20 min' }, right: { icon: 'x:pencil', label: 'l\'atelier : 5 min', c: 'L\'atelier, lui, commençait', w: 'cinq' } },
    { c: 'Je me suis donné une tâche', do: 'list', title: 'Ma tâche', x: 1440, y: 620, items: [
      { text: 'entrer', c: 'Entrer, m\'asseoir', w: 'Entrer,' }, { text: 'm\'asseoir', c: 'Entrer, m\'asseoir', w: 'm\'asseoir' }, { text: 'faire un seul dessin', c: 'Entrer, m\'asseoir', w: 'dessin.' }] },
  ] },
  { c: ['Devant l\'entrée, un camion est passé', 'ce qui était très peu pratique'], place: 'rue', cast: [{ id: 'l', who: 'lea', x: 1300 }], beats: [
    { c: 'et m\'a envoyé de l\'eau', w: 'genoux.', do: 'face', on: 'l', face: 'wow' },
    { c: 'Devant l\'entrée, un camion', w: 'camion', do: 'draw', icon: 'pluie', x: 560, y: 360, size: 240, label: 'la flaque !', until: { c: 'Je me suis retrouvée avec une jambe froide', w: 'froide' } },
    { c: 'J\'ai essayé de sécher', w: 'sécher', do: 'face', on: 'l', face: 'flat' },
    { c: 'Je me suis retrouvée avec une jambe froide', w: 'froide', do: 'vs', x: 560, y: 380, left: { icon: 'hiver', label: 'une jambe froide' }, right: { icon: 'soleil', label: 'une jambe chaude', c: 'et une jambe chaude', w: 'chaude,' } },
  ] },
  { c: ['Oui. À midi, une amie m\'a proposé', 'Non. Je l\'ai laissé en brouillon'], place: 'papier', beats: [
    { c: 'Oui. À midi, une amie', w: 'Oui.', do: 'photo', src: 'sandwich.jpg', kind: 'polaroid', x: 1400, y: 380, width: 380, h: 300, rot: 3, cap: 'un sandwich dehors ?', until: { c: 'À onze heures quarante-sept', w: 'onze' } },
    { c: 'J\'ai commencé à répondre', w: 'J\'ai', do: 'chat', title: 'Mon amie', x: 400, y: 400, msgs: [
      { who: 'Moi', text: 'J\'ai passé une journée horrible…', c: 'J\'ai commencé à répondre', w: 'répondre' }] },
    { c: 'À onze heures quarante-sept', w: 'onze', do: 'wheel', value: '11 h 47', label: 'pas encore midi !', x: 1520, y: 300 },
    { c: 'Non. Je l\'ai laissé en brouillon', w: 'Non.', do: 'stamp', text: 'Brouillon', x: 1520, y: 600 },
  ] },
  { c: ['Mon cousin a dit', 'et il n\'a plus rien dit'], place: 'papier', tag: 'Chez ma sœur|un repas', beats: [
    { c: 'Mon cousin a dit', w: 'Mon', do: 'quote', text: 'Ah, tu as enfin trouvé la porte.', by: 'mon cousin', y: 240, mark: 'enfin' },
    { c: 'J\'avais dix minutes de retard', w: 'dix', do: 'wheel', value: '10 min', label: 'de retard', x: 420, y: 560 },
    { c: 'parti tôt exprès', w: 'piqué.', do: 'heart', label: 'ça m\'a piqué', x: 960, y: 580, broken: true },
    { c: '« Toi, de toute façon', w: 'Toi,', do: 'note', text: '« Toi, de toute façon… »', x: 1480, y: 560, rot: 3, color: '#e8907e', until: { c: 'Il a posé la corbeille', w: 'corbeille' } },
    { c: 'Il a posé la corbeille', w: 'corbeille', do: 'photo', src: 'corbeille-pain.jpg', kind: 'polaroid', x: 1480, y: 480, width: 360, h: 280, rot: 4, cap: 'la corbeille… et le silence' },
  ] },
  { c: ['Au début, je disais « aucun souci', 'un quart d\'heure plus tard'], place: 'papier', tag: 'Une collègue|au travail', beats: [
    { c: 'Au début, je disais', w: 'souci', do: 'note', text: '« Aucun souci ! »', x: 460, y: 300, rot: -3, color: '#8fae8b' },
    { c: 'Au bout d\'un mois', w: 'mois,', do: 'calendar', labels: ['SEM 1', 'SEM 2', 'SEM 3', 'SEM 4'], x: 960, y: 300 },
    { c: 'Puis, un jour, j\'ai dit', w: 'souci', do: 'note', text: '« Aucun souci. »', x: 1460, y: 300, rot: 4, color: '#e8907e' },
    { c: 'Oui. Elle m\'a demandé si on pouvait', w: 'parler.', do: 'draw', icon: 'x:e-happy', x: 600, y: 600, size: 160, label: 'on peut en parler ?' },
    { c: 'On a mis le rendez-vous', w: 'rendez-vous', do: 'clock', x: 1320, y: 600, d: 1.6, turns: 0.25 },
  ] },
  { c: ['On préparait une projection', 'Il me connaissait à peine'], place: 'papier', tag: 'Le cinéma|de quartier', beats: [
    { c: 'On préparait une projection', w: 'projection.', do: 'photo', src: 'cinema-salle.jpg', kind: 'print', x: 560, y: 400, width: 560, rot: -2, cap: 'le cinéma de quartier' },
    { c: 'J\'ai proposé de lire', w: 'lire', do: 'draw', icon: 'x:microphone', x: 1450, y: 260, size: 200, label: 'le texte d\'introduction' },
    { c: 'Tu es beaucoup trop discrète', w: 'discrète', do: 'note', text: '« Tu es beaucoup trop discrète pour ça. »', x: 1420, y: 590, rot: 3, color: '#e8907e' },
  ] },
  { c: ['Une amie m\'a demandé de lire le début', 'J\'ai eu envie de le refaire'], place: 'papier', beats: [
    { c: 'Une amie m\'a demandé de lire', w: 'Une', do: 'quote', text: 'Tu vas très vite après la première phrase.', by: 'une amie', y: 220, mark: 'vite' },
    { c: 'Oui. J\'ai fait un trait au milieu', w: 'trait', do: 'write', text: 'Je lis… / pause / …et je continue.', x: 960, y: 480, size: 64 },
    { c: 'Et on a essayé avec le micro', w: 'micro.', do: 'draw', icon: 'x:microphone', x: 600, y: 660, size: 150 },
    { c: 'J\'ai entendu ma voix remplir', w: 'voix', do: 'burst', x: 600, y: 600, icons: ['♪', '♫', '♪'] },
    { c: 'J\'ai eu envie de le refaire', w: 'refaire.', do: 'heart', label: 'envie de le refaire', x: 1400, y: 660 },
  ] },
  { c: ['J\'avais ouvert un message pour', 'J\'ai accepté le mardi'], place: 'papier', tag: 'Un nouvel atelier|pour une association', beats: [
    { c: 'J\'ai pris mon carnet', w: 'carnet', do: 'photo', src: 'carnet-stylo.jpg', kind: 'polaroid', x: 960, y: 230, width: 300, h: 200, rot: -2, cap: 'mon carnet' },
    { c: '« J\'ai peur d\'arriver mal préparé', w: 'peur', do: 'note', text: 'Ce que je ressens : « J\'ai peur d\'arriver mal préparé. »', x: 520, y: 430, rot: -3 },
    { c: 'Puis « La première date', w: 'date', do: 'note', text: 'Ce que je sais : « La première date est le jeudi. »', x: 1400, y: 430, rot: 3, color: '#8fae8b' },
    { c: 'on pouvait aussi l\'avoir le mardi', w: 'mardi.', do: 'calendar', labels: ['JEU', 'MAR'], x: 960, y: 640 },
    { c: 'J\'ai accepté le mardi', w: 'accepté', do: 'stamp', text: 'Mardi : d\'accord !', x: 1450, y: 680 },
  ] },
  { c: ['Depuis le repas, mon cousin évite', 'Je te laisse deviner'], place: 'papier', beats: [
    { c: 'qui est arrivé dix minutes', w: 'dix', do: 'wheel', value: '10 min', label: 'de retard… pour lui !', x: 520, y: 330 },
    { c: 'Oui. « Il reste du dessert', w: 'reste', do: 'quote', text: 'Il reste du dessert.', by: 'Mathieu', x: 1300, y: 300, mark: 'dessert.' },
    { c: 'Je te laisse deviner', w: 'deviner', do: 'dream', icon: 'x:e-cool', label: 'tout ce que j\'ai pensé…', x: 1300, y: 600 },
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
