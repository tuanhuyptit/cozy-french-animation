// en1.src + extras (chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep43/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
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
  [11, 'e=surpris'], [23, 'i=etudes:le français'],
  [56, 'e=surpris'], [59, 'e=gene'], [60, 'e=rire'],
  [71, 'i=repas:une soupe'],
  [76, J({ mode: 'word', bg: 'liege', word: 'avoir peur de l\'échec', tag: 'expression', ipa: '/a.vwaʁ pœʁ də le.ʃɛk/', mean: 'to be afraid of failing', ex: 'Il n\'ose pas parler : il a peur de l\'échec.', exEn: 'He doesn\'t dare speak: he\'s afraid of failing.', note: '= avoir peur de ne pas réussir', icon: 'stress' })], [78, 'BE'],
  [85, 'e=rire r=rire'],
  [97, J({ mode: 'compare', bg: 'craie', title: 'se tromper ≠ tromper', left: { head: 'se tromper', sub: 'faire une erreur', items: [{ text: 'je me suis trompé de bus', at: 0 }, { text: 'c\'est normal !', at: 1 }] }, right: { head: 'tromper qqn', sub: 'mentir, trahir', items: [{ text: 'il m\'a trompé', at: 1 }, { text: 'pas gentil…', at: 2 }] } })], [99, 'BE'],
  [105, 'e=question'], [109, 'e=idee'], [113, 'i=etudes:la grammaire'], [117, 'e=coeur'],
  [128, 'i=voyage:parler anglais'], [130, 'e=question'],
  [135, J({ mode: 'idiom', bg: 'carnet', expr: 'prendre du recul', literal: 'to take some backing-up', meaning: 'to step back and see things more clearly', icon: 'nature', ex: 'Avant de répondre, je prends un peu de recul.', exEn: 'Before answering, I step back a little.', meaningAt: 2 })], [140, 'BE'],
  [141, 'e=idee'], [149, 'i=telephone:les réseaux'], [152, 'e=triste'], [165, 'e=idee'],
  [177, 'e=surpris'], [180, 'e=gene'], [182, 'e=coeur'], [183, 'e=coeur'],
  [198, 'e=surpris'], [203, 'e=idee'], [225, 'e=coeur'], [230, 'e=gene'], [238, 'e=question'], [256, 'e=triste'],
  [270, J({ mode: 'compare', bg: 'liege', title: 'la motivation ou l\'habitude ?', left: { head: 'la motivation', sub: 'ça va, ça vient', items: [{ text: 'lundi : super motivé', at: 4 }, { text: 'mercredi : bof…', at: 5 }] }, right: { head: 'une habitude', sub: 'plus stable', items: [{ text: 'un petit rendez-vous', at: 8 }, { text: 'avec soi-même', at: 8 }] } })], [278, 'BE'],
  [280, 'i=voyage:le métro'], [274, 'e=rire'],
  [301, 'e=question'],
  [302, J({ mode: 'truefalse', bg: 'carnet', q: 'Un état d\'esprit qui grandit, c\'est toujours être positif.', answer: false, reveal: 3, explain: 'Ce n\'est pas se mentir.' })], [308, 'BE'],
  [319, J({ mode: 'steps', bg: 'craie', title: 'Parfois, il faut…', items: [{ text: 'changer de méthode', at: 0 }, { text: 'demander de l\'aide', at: 1 }, { text: 'faire une pause', at: 2 }] })], [321, 'BE'],
  [324, 'e=gene'], [332, 'e=coeur'], [337, 'e=triste'], [341, 'e=question'],
  [356, 'i=travail:au travail'], [357, 'e=fatigue'], [366, 'e=idee'],
  [386, 'i=etudes:un cours de français'], [394, 'e=gene'], [405, 'e=gene'],
  [423, 'i=argent:pas d\'argent'],
  [430, J({ mode: 'transform', bg: 'liege', title: 'Plus réaliste', from: '« Si tu *veux*, tu *peux*. »', to: '« Si tu *essaies*, tu peux *apprendre*. »', fromTag: 'trop simple', toTag: 'plus réaliste', label: 'essayer, puis apprendre', en: '"If you try, you can learn something."', changeAt: 1 })], [434, 'BE'],
  [435, 'e=fatigue'], [440, 'e=coeur'],
  [452, J({ mode: 'steps', bg: 'carnet', title: 'Trois petits pas', items: [{ text: 'choisir une seule chose', at: 0 }, { text: 'un tout petit objectif', at: 5 }, { text: 'noter une erreur', at: 10 }] })], [467, 'BE'],
  [485, J({ mode: 'match', bg: 'craie', pairs: [['persévérer', 'to persevere'], ['prendre du recul', 'to step back'], ['être à la hauteur', 'to be good enough'], ['se mettre la pression', 'to stress yourself out']] })], [497, 'BE'],
  [505, J({ mode: 'fill', bg: 'liege', sentence: 'Je ne parle pas ___ parfaitement.', answer: 'encore', hint: 'pas encore = not yet', en: 'I don\'t speak perfectly yet.', reveal: 1 })], [508, 'BE'],
  [516, 'e=question'], [519, 'e=rire r=rire'], [538, 'i=musique:cet épisode'], [542, 'e=coeur'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// ---------- vocab: [chunk text, first token, last token, entry] ----------
cur = 0;
const V = [
  ['« Je ne suis pas doué pour ça. »', 'doué', 'pour', { tag: 'expression', word: 'être doué pour', ipa: '/ɛtʁ du.e puʁ/', mean: 'to be gifted at, to be good at', ex: 'Ma sœur est douée pour le dessin.', exEn: 'My sister is gifted at drawing.' }],
  ['pas comme quelque chose de figé.', 'figé', 'figé', { tag: 'adjectif', word: 'figé, figée', ipa: '/fi.ʒe/', mean: 'fixed, frozen, set in stone', ex: 'Ses opinions ne sont pas figées.', exEn: 'His opinions aren\'t set in stone.' }],
  ['« apprendre de ses erreurs »', 'apprendre', 'erreurs', { tag: 'expression', word: 'apprendre de ses erreurs', ipa: '/a.pʁɑ̃dʁ də se.z‿e.ʁœʁ/', mean: 'to learn from one\'s mistakes', ex: 'Le plus important, c\'est d\'apprendre de ses erreurs.', exEn: 'The most important thing is to learn from your mistakes.' }],
  ['les gens s\'en moquaient', 's\'en', 'moquaient', { tag: 'expression', word: 's\'en moquer', ipa: '/s‿ɑ̃ mɔ.ke/', mean: 'not to care (about it)', ex: 'Il pleut ? Je m\'en moque, j\'ai un parapluie.', exEn: 'It\'s raining? I don\'t care, I have an umbrella.' }],
  ['on se sent à la traîne.', 'à', 'traîne', { tag: 'expression', word: 'être à la traîne', ipa: '/ɛ.tʁ‿a la tʁɛn/', mean: 'to lag behind, to be left behind', ex: 'En maths, il est un peu à la traîne.', exEn: 'In maths, he\'s lagging a bit behind.' }],
  ['On reste bloqué.', 'reste', 'bloqué', { tag: 'expression', word: 'rester bloqué', ipa: '/ʁɛs.te blɔ.ke/', mean: 'to stay stuck', ex: 'Je suis resté bloqué sur cet exercice.', exEn: 'I got stuck on this exercise.' }],
  ['Faire un petit pas.', 'Faire', 'pas', { tag: 'expression', word: 'faire un petit pas', ipa: '/fɛ.ʁ‿œ̃ pə.ti pa/', mean: 'to take a small step', ex: 'Chaque jour, je fais un petit pas vers mon objectif.', exEn: 'Every day, I take a small step towards my goal.' }],
  ['C\'est ça, persévérer.', 'persévérer', 'persévérer', { tag: 'verbe', word: 'persévérer', ipa: '/pɛʁ.se.ve.ʁe/', mean: 'to persevere, to keep going', ex: 'Elle a persévéré et elle a eu son diplôme.', exEn: 'She kept going and got her degree.' }],
  ['de la pensée magique', 'la', 'magique', { tag: 'nom féminin', word: 'la pensée magique', ipa: '/la pɑ̃.se ma.ʒik/', mean: 'wishful (magical) thinking', ex: 'Gagner sans s\'entraîner ? C\'est de la pensée magique.', exEn: 'Winning without training? That\'s wishful thinking.' }],
  ['un signe de faiblesse.', 'un', 'faiblesse', { tag: 'expression', word: 'un signe de faiblesse', ipa: '/œ̃ siɲ də fɛ.blɛs/', mean: 'a sign of weakness', ex: 'Pleurer n\'est pas un signe de faiblesse.', exEn: 'Crying isn\'t a sign of weakness.' }],
  ['l\'entourage', 'l\'entourage', 'l\'entourage', { tag: 'nom masculin', word: 'l\'entourage', ipa: '/lɑ̃.tu.ʁaʒ/', mean: 'the people around you (family, friends)', ex: 'Son entourage l\'a beaucoup soutenu.', exEn: 'The people around him supported him a lot.' }],
  ['c\'est bien beau,', 'c\'est', 'beau', { tag: 'expression', word: 'c\'est bien beau, mais…', ipa: '/sɛ bjɛ̃ bo mɛ/', mean: 'that\'s all very well, but…', ex: 'C\'est bien beau d\'avoir des idées, mais il faut agir.', exEn: 'Having ideas is all very well, but you have to act.' }],
  ['le chemin parcouru.', 'le', 'parcouru', { tag: 'expression', word: 'le chemin parcouru', ipa: '/lə ʃə.mɛ̃ paʁ.ku.ʁy/', mean: 'how far you\'ve come', ex: 'Regarde le chemin parcouru depuis janvier !', exEn: 'Look how far you\'ve come since January!' }],
  ['parler français couramment,', 'couramment', 'couramment', { tag: 'adverbe', word: 'couramment', ipa: '/ku.ʁa.mɑ̃/', mean: 'fluently', ex: 'Il parle couramment trois langues.', exEn: 'He speaks three languages fluently.' }],
];
const BR = [];
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories (chunk numbers) ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 8], place: 'papier', beats: [
    { c: 0, w: 'Mathieu,', do: 'write', text: 'né doué… ou pas ?', x: 960, y: 190, size: 84, color: '#b8552a' },
    { c: 5, w: 'piano', do: 'draw', icon: 'musique', x: 560, y: 450, label: 'jouer du piano' },
    { c: 5, w: 'facile.', do: 'stamp', text: 'si facile !', x: 560, y: 660, color: '#4f7a4b' },
    { c: 7, w: 'talent.', do: 'note', text: 'je n\'ai pas ce talent…', x: 1360, y: 420, rot: 3 },
    { c: 8, w: 'tard', do: 'stamp', text: 'trop tard ?', x: 1360, y: 640, color: '#c8553d' },
  ] },
  { c: [17, 19], place: 'papier', beats: [
    { c: 17, w: 'Hmm,', do: 'title', text: '« pas doué pour ça »', y: 200, mark: 'doué' },
    { c: 18, w: 'dessin,', do: 'icons', y: 470, items: [{ icon: 'x:pencil', label: 'le dessin', c: 18, w: 'dessin,' }, { icon: 'sport', label: 'le sport', c: 19, w: 'sport,' }, { icon: 'etudes', label: 'les langues', c: 19, w: 'langues' }] },
  ] },
  { c: [27, 36], place: 'papier', beats: [
    { c: 27, w: 'Aujourd\'hui,', do: 'title', text: 'Un état d\'esprit qui grandit', y: 190, mark: 'grandit' },
    { c: 29, w: 'd\'apprendre', do: 'icons', y: 450, items: [{ icon: 'lecture', label: 'apprendre', c: 29, w: 'd\'apprendre' }, { icon: 'x:e-happy', label: 'vivre', c: 29, w: 'vivre.' }, { icon: 'etudes', label: 'B1 – B2', c: 31, w: 'B1' }, { icon: 'x:e-star', label: 'réfléchir', c: 32, w: 'réfléchir' }] },
    { c: 35, w: 'growth', do: 'stamp', text: '« growth mindset »', x: 960, y: 670, color: '#2f4d7a' },
  ] },
  { c: [44, 47], place: 'papier', beats: [
    { c: 44, w: 'Alors', do: 'list', title: 'Au programme', items: [{ text: 'des exemples de tous les jours', icon: 'x:home', c: 45, w: 'vie' }, { text: 'des petites histoires', icon: 'lecture', c: 46, w: 'histoires,' }, { text: 'des mots utiles', icon: 'x:pencil', c: 47, w: 'mots' }] },
  ] },
  { c: [54, 63], place: 'papier', tag: 'Souvenir|Mathieu en cuisine', beats: [
    { c: 54, w: 'Pendant', do: 'write', text: 'je ne sais pas cuisiner…', x: 960, y: 190, size: 76, color: '#2f4d7a' },
    { c: 57, w: 'cuisiner,', do: 'draw', icon: 'repas', x: 520, y: 440, label: 'cuisiner' },
    { c: 59, w: 'brûlais', do: 'stamp', text: 'tout brûlé !', x: 520, y: 650, color: '#c8553d' },
    { c: 61, w: 'pâtes.', do: 'note', text: 'même des pâtes', x: 1380, y: 400, rot: -3 },
    { c: 63, w: 'collées.', do: 'stamp', text: 'toutes collées', x: 1380, y: 620, color: '#c8553d' },
  ] },
  // ---------- after 2 min: growth kit + one per anecdote ----------
  { c: [106, 111], place: 'papier', beats: [
    { c: 106, w: 'Par', do: 'lesson', title: 'L\'erreur, une information', items: [{ err: 'une recette ratée', learn: 'ce qu\'il ne faut pas faire', c: 106, w: 'rates', flipAt: { c: 107, w: 'prochaine' } }, { err: 'une soupe trop salée', learn: 'goûter avant d\'ajouter du sel', icon: 'repas', c: 110, w: 'soupe', flipAt: { c: 111, w: 'goûter' } }] },
  ] },
  { c: [160, 167], place: 'papier', beats: [
    { c: 160, w: 'Mais', do: 'iceberg', title: 'Le résultat… et le chemin', tip: 'il parle déjà très bien', diveAt: { c: 160, w: 'histoire.' }, under: 'son histoire', items: [{ text: 'il a vécu en France', c: 161, w: 'vécu' }, { text: 'cinq heures par jour', c: 162, w: 'cinq' }, { text: 'le milieu du chemin', c: 165, w: 'milieu' }, { text: 'pas le début !', c: 165, w: 'quelqu\'un' }], label: 'on ne voit que le résultat', labelAt: { c: 167, w: 'résultat,' } },
  ] },
  { c: [186, 192], place: 'papier', beats: [
    { c: 186, w: 'Au', do: 'toise', title: 'Me comparer à moi', others: 'Léa parle très bien', othersHead: 'me comparer à toi', crossAt: { c: 186, w: 'toi,' }, marks: [{ text: 'moi, il y a un an', c: 187, w: 'an.' }, { text: 'je parle mieux ?', c: 188, w: 'mieux' }, { text: 'plus à l\'aise ?', c: 189, w: 'aise' }], gainText: 'hier, pas les autres', gainAt: { c: 192, w: 'hier,' } },
  ] },
  { c: [199, 213], place: 'papier', beats: [
    { c: 199, w: 'Le', do: 'yet', title: 'Le mot « encore »', before: 'Je ne sais pas', after: 'faire ça.', yetAt: { c: 202, w: 'encore' }, more: [{ before: 'Je ne parle pas', after: 'très bien français.', c: 208, w: 'parle' }, { before: 'Je ne cuisine pas', after: 'très bien.', c: 209, w: 'cuisine' }, { before: 'Je ne sais pas', after: 'jouer du piano.', c: 210, w: 'jouer' }], yesText: 'ce n\'est pas fermé', label: 'en train d\'apprendre', labelAt: { c: 213, w: 'apprendre.' } },
  ] },
  { c: [216, 226], place: 'papier', beats: [
    { c: 216, w: 'Bien', do: 'brain', title: 'C\'est comme un muscle', steps: [{ text: 'au début, c\'est bizarre', c: 217, w: 'bizarre.' }, { text: 'après, ça devient naturel', c: 218, w: 'naturel.' }, { text: 'je pense à quelque chose…', c: 220, w: 'Pensez' }, { text: '… et j\'ajoute « encore »', c: 222, w: 'ajoutez' }], endText: 'moins de pression', endAt: { c: 226, w: 'pression,' } },
  ] },
  { c: [231, 243], place: 'papier', beats: [
    { c: 231, w: 'Oui,', do: 'zone', title: 'Sortir de sa zone de confort', steps: [{ text: 'commander un café', c: 240, w: 'commander' }, { text: 'poser une question', c: 241, w: 'poser' }, { text: 'une nouvelle recette', c: 242, w: 'nouvelle' }], endText: 'un petit pas', endAt: { c: 243, w: 'pas,' } },
  ] },
  { c: [252, 258], place: 'papier', beats: [
    { c: 252, w: 'Comme', do: 'petitpas', title: 'Dix kilomètres… en une semaine ?', steps: [{ text: 'dix minutes de marche', c: 257, w: 'dix' }, { text: 'un peu plus', c: 257, w: 'minutes' }, { text: 'courir un peu', c: 258, w: 'marche,' }, { text: 'on continue !', c: 258, w: 'continué.' }], goal: 'dix kilomètres' },
    { c: 256, w: 'abandonne.', do: 'stamp', text: 'on abandonne ?', x: 1520, y: 250, color: '#c8553d' },
  ] },
  { c: [287, 294], place: 'papier', beats: [
    { c: 287, w: 'plante.', do: 'sprout', title: 'Comme une plante', steps: [{ text: 'tous les jours', c: 288, w: 'jours,' }, { text: 'heure après heure…', c: 289, w: 'heure' }, { text: 'un jour : elle a grandi !', c: 291, w: 'grandi.' }], label: 'à son rythme', labelAt: { c: 294, w: 'rythme.' } },
  ] },
  { c: [338, 353], place: 'papier', beats: [
    { c: 338, w: 'nul.', do: 'reframe', title: 'La petite voix', pairs: [{ from: '« Tu es nul. »', to: 'C\'est difficile en ce moment…', c: 338, w: 'nul.', toAt: { c: 347, w: 'difficile' } }, { from: '« Tu n\'y arriveras jamais. »', to: '… mais je fais des efforts.', c: 339, w: 'jamais.', toAt: { c: 348, w: 'efforts' } }, { from: '« Pourquoi tu essaies encore ? »', to: 'avec gentillesse, avec patience', c: 340, w: 'Pourquoi', toAt: { c: 353, w: 'gentillesse,' } }] },
  ] },
  { c: [398, 407], place: 'papier', tag: 'Souvenir|Léa en réunion', beats: [
    { c: 398, w: 'Bien', do: 'title', text: 'Un mot inconnu en réunion', y: 180 },
    { c: 400, w: 'rien', do: 'note', text: 'je n\'ai rien dit…', x: 520, y: 380, rot: -3 },
    { c: 401, w: 'heure', do: 'clock', x: 520, y: 600, d: 3, turns: 1 },
    { c: 404, w: 'dix', do: 'stamp', text: 'dix secondes !', x: 1400, y: 430, color: '#4f7a4b' },
    { c: 407, w: 'perdre', do: 'write', text: 'du temps perdu', x: 1400, y: 640, size: 64, color: '#c8553d' },
  ] },
  { c: [517, 519], place: 'papier', beats: [
    { c: 517, w: 'chef,', do: 'draw', icon: 'repas', x: 960, y: 380, label: 'une soupe pas trop salée' },
    { c: 519, w: 'victoire.', do: 'stamp', text: 'une victoire !', x: 960, y: 640, color: '#4f7a4b' },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
