// en1.src + extras (chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep44/): sh work/rebuild.sh
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

// ---------- extras: [chunk, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  [17, 'e=gene'], [36, 'e=rire'], [43, 'e=question'], [53, 'e=rire'], [59, 'e=question'],
  [63, 'i=voyage:mon train'], [70, 'e=rire'], [74, 'e=triste'], [97, 'e=surpris'], [100, 'e=rire'],
  [104, J({ mode: 'word', bg: 'liege', word: 'perdre son sang-froid', tag: 'expression', ipa: '/pɛʁ.dʁə sɔ̃ sɑ̃.fʁwa/', mean: 'to lose one\'s cool', ex: 'Il a perdu son sang-froid dans les bouchons.', exEn: 'He lost his cool in the traffic jam.', note: '= perdre son calme', icon: 'stress' })], [107, 'BE'],
  [112, 'e=rire'],
  [122, J({ mode: 'transform', bg: 'craie', title: 'Amplifier', from: 'trois *petits* problèmes', to: 'une journée *terrible*', fromTag: 'en vrai', toTag: 'dans ma tête', label: 'amplifier', en: 'three small problems → a terrible day', changeAt: 2 })], [126, 'BE'],
  [128, 'i=telephone:les réseaux sociaux'], [130, 'e=rire'], [139, 'e=question'],
  [150, J({ mode: 'steps', bg: 'carnet', title: 'Passer de… à…', items: [{ text: 'débordé → un peu plus calme', at: 2 }, { text: 'bloqué → en mouvement', at: 4 }, { text: 'confus → un peu plus clair', at: 5 }] })], [155, 'BE'],
  [163, 'e=rire'], [166, 'e=surpris'], [176, 'e=question'], [179, 'i=famille:ma famille'], [182, 'e=coeur'], [187, 'e=fatigue'],
  [203, 'e=idee'], [216, 'e=idee'], [228, 'e=rire'],
  [247, J({ mode: 'dodont', bg: 'liege', title: 'Le soutien', doHead: 'Ça aide ✓', dontHead: 'Ça n\'aide pas ✗', do: [{ text: '« Tu n\'es pas obligé d\'en parler »', at: 4 }, { text: '« Je suis là si tu veux »', at: 5 }, { text: 'une porte ouverte', at: 8 }], dont: [{ text: 'forcer quelqu\'un à parler', at: 1 }, { text: 'un interrogatoire', at: 9 }] })], [256, 'BE'],
  [266, 'e=gene'], [275, 'e=gene'], [287, 'e=triste'],
  [289, J({ mode: 'word', bg: 'carnet', word: 'se sentir dégonflé(e)', tag: 'expression', ipa: '/sə sɑ̃.tiʁ de.ɡɔ̃.fle/', mean: 'to feel deflated', ex: 'Après la réunion, elle s\'est sentie dégonflée.', exEn: 'After the meeting, she felt deflated.', note: '= perdre d\'un coup sa confiance', icon: 'stress' })], [292, 'BE'],
  [321, 'e=rire'],
  [322, J({ mode: 'compare', bg: 'craie', title: 'Se plaindre…', left: { head: 'ça aide', sub: 'je dis ce que je ressens', items: [{ text: '« cette réunion était épuisante »', at: 3 }, { text: '« j\'ai besoin d\'une pause »', at: 4 }] }, right: { head: 'ça bloque', sub: 'je reste coincé dedans', items: [{ text: 'chaque moment agaçant', at: 6 }, { text: 'pendant trois heures', at: 7 }] } })], [330, 'BE'],
  [343, 'e=idee'], [344, 'i=amis:mon ami'], [347, 'e=gene'], [352, 'e=question'], [378, 'e=idee'], [392, 'e=triste'], [413, 'e=coeur'], [421, 'e=rire'],
  [433, 'i=telephone:mon téléphone'], [437, 'e=gene'], [439, 'e=rire'], [456, 'e=question'],
  [462, J({ mode: 'word', bg: 'liege', note: '= un bonheur tranquille', icon: 'soleil' })], [469, 'BE'],
  [482, 'i=cafe:mon café'], [495, 'e=surpris'], [506, 'e=question'], [531, 'e=rire'], [535, 'e=surpris'],
  [546, J({ mode: 'truefalse', bg: 'craie', q: 'S\'adapter, c\'est abandonner.', answer: false, reveal: 2, explain: 'On change de chemin, pas de destination.' })], [552, 'BE'],
  [559, 'e=rire'], [565, 'e=coeur'], [584, 'e=rire r=rire'], [587, 'e=rire'],
  [591, J({ mode: 'match', bg: 'liege', pairs: [['perdre son sang-froid', 'to lose one\'s cool'], ['amplifier', 'to blow up'], ['se sentir dégonflé', 'to feel deflated'], ['le contentement', 'contentment'], ['s\'adapter', 'to adapt']] })], [606, 'BE'],
  [620, J({ mode: 'fill', bg: 'carnet', sentence: 'J\'ai ___ le problème dans ma tête.', answer: 'amplifié', hint: 'verbe amplifier', en: 'I blew the problem up in my head.', reveal: 6 })], [626, 'BE'],
  [649, 'i=cafe:un thé'],
  [662, J({ mode: 'transform', bg: 'craie', title: 'Plus doux', from: 'Je *dois rester positif* même quand je vais mal.', to: 'Je *peux accueillir* ce que je ressens.', fromTag: 'trop de pression', toTag: 'plus honnête', label: 'accueillir', en: 'I can welcome what I feel.', changeAt: 8 })], [671, 'BE'],
  [672, 'e=coeur'], [680, 'e=coeur'], [699, 'i=etudes:en français'], [702, 'e=coeur'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// ---------- vocab: [chunk text, first token, last token, entry] ----------
cur = 0;
const V = [
  ['On vient à peine de commencer.', 'à', 'peine', { tag: 'adverbe', word: 'à peine', ipa: '/a pɛn/', mean: 'barely, hardly', ex: 'Il est à peine huit heures et je suis déjà fatigué.', exEn: 'It\'s barely eight o\'clock and I\'m already tired.' }],
  ['mettre la positivité à l\'épreuve', 'mettre', 'l\'épreuve', { tag: 'expression', word: 'mettre (qqch) à l\'épreuve', ipa: '/mɛ.tʁ‿a le.pʁœv/', mean: 'to put (something) to the test', ex: 'Ce long voyage a mis notre amitié à l\'épreuve.', exEn: 'This long trip put our friendship to the test.' }],
  ['ma chemise à l\'envers', 'à', 'l\'envers', { tag: 'expression', word: 'à l\'envers', ipa: '/a lɑ̃.vɛʁ/', mean: 'inside out, upside down', ex: 'Tu as mis ton pull à l\'envers !', exEn: 'You\'ve put your jumper on inside out!' }],
  ['et il les a amplifiés.', 'amplifiés', 'amplifiés', { tag: 'verbe', word: 'amplifier', ipa: '/ɑ̃.pli.fje/', mean: 'to amplify, to blow (a problem) up', ex: 'Les réseaux sociaux amplifient souvent les petites disputes.', exEn: 'Social media often blows small arguments up.' }],
  ['Je ne rejette pas les bonnes ondes.', 'les', 'ondes', { tag: 'expression', word: 'les bonnes ondes', ipa: '/le bɔ.n‿ɔ̃d/', mean: 'good vibes', ex: 'Ce café a de bonnes ondes, j\'adore venir ici.', exEn: 'This café has good vibes, I love coming here.' }],
  ['se sentir complètement dégonflé.', 'se', 'dégonflé', { tag: 'expression', word: 'se sentir dégonflé(e)', ipa: '/sə sɑ̃.tiʁ de.ɡɔ̃.fle/', mean: 'to feel deflated', ex: 'Après la réunion, elle s\'est sentie dégonflée.', exEn: 'After the meeting, she felt deflated.' }],
  ['Ça a dû t\'arrêter net.', 't\'arrêter', 'net', { tag: 'expression', word: 'arrêter (qqn) net', ipa: '/a.ʁe.te nɛt/', mean: 'to stop (someone) in their tracks', ex: 'Sa question m\'a arrêté net.', exEn: 'Her question stopped me in my tracks.' }],
  ['me mettait mal à l\'aise.', 'mettait', 'l\'aise', { tag: 'expression', word: 'mettre (qqn) mal à l\'aise', ipa: '/mɛtʁ mal a lɛz/', mean: 'to make (someone) uncomfortable', ex: 'Ce long silence me mettait mal à l\'aise.', exEn: 'That long silence made me uncomfortable.' }],
  ['Elle ne se précipite juste pas.', 'se', 'précipite', { tag: 'verbe', word: 'se précipiter', ipa: '/sə pʁe.si.pi.te/', mean: 'to rush, to hurry', ex: 'Ne te précipite pas, on a le temps.', exEn: 'Don\'t rush, we have time.' }],
  ['Le contentement.', 'Le', 'contentement', { tag: 'nom masculin', word: 'le contentement', ipa: '/lə kɔ̃.tɑ̃t.mɑ̃/', mean: 'contentment', ex: 'Elle lit au soleil, avec un grand contentement.', exEn: 'She reads in the sun, with great contentment.' }],
  ['je me suis inscrit à une formation', 'me', 'inscrit', { tag: 'verbe', word: 's\'inscrire à', ipa: '/sɛ̃.skʁiʁ a/', mean: 'to sign up for, to enrol in', ex: 'Je me suis inscrite à un cours de yoga.', exEn: 'I signed up for a yoga class.' }],
  ['Je me souciais plus de', 'me', 'de', { tag: 'verbe', word: 'se soucier de', ipa: '/sə su.sje də/', mean: 'to care about, to worry about', ex: 'Il se soucie beaucoup de sa santé.', exEn: 'He cares a lot about his health.' }],
  ['ça demande de savoir s\'adapter.', 's\'adapter', 's\'adapter', { tag: 'verbe', word: 's\'adapter', ipa: '/sa.dap.te/', mean: 'to adapt', ex: 'Les enfants s\'adaptent vite à une nouvelle école.', exEn: 'Children adapt quickly to a new school.' }],
  ['Ça a l\'air sensé.', 'sensé', 'sensé', { tag: 'adjectif', word: 'sensé, sensée', ipa: '/sɑ̃.se/', mean: 'sensible, reasonable', ex: 'C\'est une décision très sensée.', exEn: 'It\'s a very sensible decision.' }],
  ['Accueillir, ça veut dire reconnaître', 'Accueillir', 'Accueillir', { tag: 'verbe', word: 'accueillir (ses émotions)', ipa: '/a.kœ.jiʁ/', mean: 'to welcome, to accept (one\'s feelings)', ex: 'J\'essaie d\'accueillir ma tristesse sans la juger.', exEn: 'I try to accept my sadness without judging it.' }],
];
const BR = [];
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories (chunk numbers) ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 12], place: 'papier', beats: [
    { c: 0, w: 'Mathieu,', do: 'jar', title: 'Le bocal de la positivité', draws: [{ text: 'Tout arrive pour une raison.', c: 11, w: 'Tiens.' }] },
    { c: 3, w: 'l\'argent', do: 'stamp', text: 'de l\'argent ?', x: 1250, y: 330, color: '#4f7a4b', until: { c: 6, w: 'Ça' } },
    { c: 8, w: 'messages', do: 'note', text: 'des petits messages positifs', x: 1180, y: 360, rot: 3, until: { c: 11, w: 'Tiens.' } },
  ] },
  { c: [14, 16], place: 'papier', tag: 'Hier|Léa dans la cuisine', beats: [
    { c: 14, w: 'de', do: 'draw', icon: 'repas', x: 560, y: 400, label: 'un bol de soupe' },
    { c: 14, w: 'terre,', do: 'stamp', text: 'par terre !', x: 560, y: 640, color: '#c8553d' },
    { c: 16, w: 'sol', do: 'write', text: 'le sol avait faim ?', x: 1360, y: 450, size: 76, color: '#2f4d7a' },
  ] },
  { c: [28, 34], place: 'papier', beats: [
    { c: 28, w: 'Aujourd\'hui,', do: 'title', text: 'Rester positif au quotidien', y: 190, mark: 'positif' },
    { c: 31, w: 'phrases', do: 'note', text: 'pas de phrases toutes faites', x: 600, y: 420, rot: -3 },
    { c: 32, w: 'l\'épreuve.', do: 'draw', icon: 'x:target', x: 1400, y: 420, label: 'à l\'épreuve' },
    { c: 33, w: 'l\'avocate', do: 'note', text: 'Léa : l\'avocate du bocal', x: 560, y: 650, rot: -3 },
    { c: 34, w: 'dérangent.', do: 'note', text: 'Mathieu : les questions qui dérangent', x: 1360, y: 650, rot: 2 },
  ] },
  { c: [40, 47], place: 'papier', beats: [
    { c: 40, w: 'Ce', do: 'vs', left: { icon: 'x:e-joy', label: 'joyeux à chaque minute' }, right: { icon: 'x:e-happy', label: 'une journée imparfaite' }, mid: '≠' },
    { c: 42, w: 'raté', do: 'stamp', text: 'raté !', x: 560, y: 660, color: '#c8553d' },
    { c: 47, w: 'terrible.', do: 'stamp', text: 'pas « tout est terrible »', x: 1360, y: 660, color: '#4f7a4b' },
  ] },
  { c: [50, 55], place: 'papier', beats: [
    { c: 50, w: 'Je', do: 'jar', draws: [{ text: 'Choisis le bonheur.', c: 54, w: 'Celui-là.' }] },
    { c: 52, w: 'main', do: 'note', text: 'un temps suspect…', x: 1200, y: 360, rot: -3, until: { c: 54, w: 'Celui-là.' } },
  ] },
  // ---------- after 2 min: one per anecdote ----------
  { c: [88, 96], place: 'papier', tag: 'Ce matin|Mathieu', beats: [
    { c: 88, w: 'En', do: 'list', title: 'Une matinée ratée', items: [{ text: 'réveillé en retard', icon: 'k:reveil', c: 88, w: 'retard,' }, { text: 'la chemise à l\'envers', icon: 'x:e-wow', c: 89, w: 'chemise' }, { text: 'la tartine brûlée', icon: 'k:tartine', c: 90, w: 'brûlé' }, { text: 'pas de clés ?', icon: 'k:cle', c: 92, w: 'clés.' }] },
    { c: 95, w: 'tenais', do: 'stamp', text: 'dans sa main !', x: 1450, y: 620, color: '#c8553d' },
  ] },
  { c: [113, 117], place: 'papier', beats: [
    { c: 113, w: 'heure', do: 'clock', x: 520, y: 400, d: 2.5, turns: 1 },
    { c: 115, w: 'Toute', do: 'write', text: '« Toute la journée va être horrible. »', x: 900, y: 190, size: 70, color: '#c8553d' },
    { c: 116, w: 'matin', do: 'note', text: 'un matin difficile…', x: 1360, y: 400, rot: 3 },
    { c: 117, w: 'entière', do: 'stamp', text: '… une journée entière !', x: 1360, y: 620, color: '#c8553d' },
  ] },
  { c: [131, 141], place: 'papier', beats: [
    { c: 131, w: 'posé', do: 'list', title: 'Les cinq prochaines minutes', items: [{ text: 'poser le téléphone', icon: 'x:smartphone', c: 131, w: 'posé' }, { text: 'changer de chemise', icon: 'x:e-happy', c: 137, w: 'chemise,' }, { text: 'ouvrir la fenêtre', icon: 'soleil', c: 137, w: 'fenêtre,' }, { text: 'une nouvelle tartine', icon: 'k:tartine', c: 138, w: 'nouvelle' }] },
    { c: 140, w: 'chaos.', do: 'stamp', text: 'moins de chaos', x: 1450, y: 640, color: '#4f7a4b' },
  ] },
  { c: [157, 159], place: 'papier', beats: [
    { c: 157, w: 'Qu\'est-ce', do: 'jar', draws: [{ text: 'Choisis le bonheur.', c: 157, w: 'Qu\'est-ce', fix: 'Choisis un petit pas utile, pour la suite.', fixAt: { c: 158, w: 'Choisis' } }] },
  ] },
  { c: [188, 195], place: 'papier', tag: 'Il y a quelques semaines|Léa', beats: [
    { c: 188, w: 'Tu', do: 'battery', x: 520, y: 380, from: 60, to: 10, d: 3, label: 'fatiguée' },
    { c: 190, w: 'Une', do: 'call', who: 'une amie', icon: 'amis', sub: 'inquiète pour une décision', acceptAt: { c: 190, w: 'appelée' } },
    { c: 192, w: 'heure.', do: 'stamp', text: 'presque une heure', x: 1450, y: 640, color: '#c8553d' },
  ] },
  { c: [209, 216], place: 'papier', beats: [
    { c: 209, w: 'Je', do: 'chat', title: 'Je l\'ai rappelée', msgs: [{ text: 'Je suis contente que tu m\'aies parlé…', me: true, c: 210, w: 'contente' }, { text: '… mais moi aussi, j\'avais une journée difficile.', me: true, c: 211, w: 'moi' }, { text: 'Pourquoi tu ne me l\'as pas dit ?', who: 'mon amie', c: 215, w: 'Pourquoi', hearts: 1, heartsAt: { c: 216, w: 'question.' } }] },
  ] },
  { c: [219, 224], place: 'papier', beats: [
    { c: 219, w: 'Exactement.', do: 'jar', draws: [{ text: 'Que des bonnes ondes.', c: 222, w: 'Le' }] },
  ] },
  { c: [258, 263], place: 'papier', beats: [
    { c: 258, w: 'Par', do: 'jar', draws: [{ text: 'Que des bonnes ondes.', c: 258, w: 'Par', fix: 'Tous les sentiments honnêtes sont les bienvenus.', fixAt: { c: 258, w: 'sentiments' } }] },
  ] },
  { c: [282, 286], place: 'carte', tag: 'Un ami|un entretien à Paris', beats: [
    { c: 282, w: 'postulé', do: 'map', pins: [{ city: 'Paris', label: 'un poste à Paris', c: 283, w: 'Paris.' }] },
    { c: 284, w: 'semaines,', do: 'calendar', labels: ['semaine 1', 'semaine 2', 'semaine 3'], x: 1450, y: 330, d: 2.5 },
    { c: 285, w: 'dernier', do: 'note', text: 'le dernier entretien', x: 1450, y: 560, rot: 3 },
    { c: 286, w: 'refus.', do: 'stamp', text: 'REFUS', x: 1450, y: 680, color: '#c8553d' },
  ] },
  { c: [295, 302], place: 'papier', beats: [
    { c: 295, w: 'Et', do: 'note', text: '« Un meilleur poste t\'attend. »', x: 560, y: 380, rot: -3 },
    { c: 298, w: 'savoir', do: 'stamp', text: 'tu ne pouvais pas savoir', x: 560, y: 600, color: '#c8553d' },
    { c: 301, w: 'demandé', do: 'write', text: '« Je peux être déçu pour un soir ? »', x: 1340, y: 470, size: 64, color: '#2f4d7a' },
  ] },
  { c: [332, 339], place: 'papier', beats: [
    { c: 332, w: 'Demande-toi', do: 'cards', items: [{ text: 'du réconfort', icon: 'x:e-love', c: 333, w: 'réconfort,' }, { text: 'une solution', icon: 'x:target', c: 334, w: 'solution,' }, { text: 'quelqu\'un qui écoute', icon: 'x:headphones', c: 335, w: 'écoute' }] },
    { c: 338, w: 'énervé', do: 'note', text: '« Je ne sais pas encore ce dont j\'ai besoin. »', x: 960, y: 690, rot: -2 },
  ] },
  { c: [368, 375], place: 'papier', beats: [
    { c: 368, w: 'Imagine', do: 'lesson', title: 'Trop tôt pour la leçon ?', items: [{ err: 'un projet qui a échoué', learn: 'ça m\'a appris que je suis triste', c: 369, w: 'échouer.', flipAt: { c: 375, w: 'appris' } }] },
    { c: 371, w: 'appris', do: 'stamp', text: 'trop tôt !', x: 1500, y: 260, color: '#c8553d' },
  ] },
  { c: [394, 398], place: 'papier', beats: [
    { c: 395, w: 'fallait', do: 'letter', to: 'Mathieu,', lines: [{ text: 'Je sais que tu as beaucoup', c: 396, w: 'sais' }, { text: 'travaillé pour ça.', c: 397, w: 'travaillé' }, { text: 'C\'est normal d\'être déçu.', c: 398, w: 'normal' }] },
  ] },
  { c: [410, 412], place: 'papier', beats: [
    { c: 410, w: 'Alors,', do: 'jar', draws: [{ text: 'Tout arrive pour une raison.', c: 410, w: 'Alors,', fix: 'Tu n\'es pas obligé de comprendre ça aujourd\'hui.', fixAt: { c: 411, w: 'obligé' } }] },
  ] },
  { c: [440, 443], place: 'papier', beats: [
    { c: 440, w: 'On', do: 'title', text: 'Sans même décider…', y: 180, mark: 'décider' },
    { c: 442, w: 'surtout', do: 'icons', y: 450, items: [{ icon: 'x:e-sad', label: 'mal à l\'aise', c: 442, w: 'aise,' }, { icon: 'x:e-tired', label: 'on s\'ennuie', c: 443, w: 'ennuie,' }, { icon: 'x:clock', label: 'dès le réveil', c: 443, w: 'réveil.' }] },
  ] },
  { c: [449, 455], place: 'papier', beats: [
    { c: 449, w: 'Rien', do: 'curtains', title: 'Deux minutes tranquilles', openAt: { c: 450, w: 'rideaux,' }, items: [{ text: 'un verre d\'eau', c: 450, w: 'verre' }, { text: 'près de la fenêtre', c: 451, w: 'fenêtre' }, { text: 'deux minutes', c: 452, w: 'deux' }] },
    { c: 455, w: 'verte', do: 'stamp', text: 'pas de boisson verte !', x: 1500, y: 250, color: '#4f7a4b' },
  ] },
  { c: [503, 513], place: 'papier', tag: 'Il y a quelques années|Mathieu', beats: [
    { c: 503, w: 'De', do: 'list', title: 'La formation en ligne', items: [{ text: 'de longues vidéos', icon: 'x:laptop', c: 503, w: 'vidéos,' }, { text: 'des pages de notes', icon: 'x:pencil', c: 503, w: 'notes,' }, { text: 'des exercices difficiles', icon: 'etudes', c: 504, w: 'exercices' }] },
    { c: 508, w: 'trois', do: 'calendar', labels: ['mois 1', 'mois 2', 'mois 3'], x: 1450, y: 360, d: 2.5 },
    { c: 513, w: 'coupable.', do: 'stamp', text: 'coupable…', x: 1450, y: 630, color: '#c8553d' },
  ] },
  { c: [532, 541], place: 'papier', beats: [
    { c: 532, w: 'C\'est', do: 'detour', title: 'Une autre approche', goal: 'apprendre', blockAt: { c: 534, w: 'arrêté' }, signs: [{ text: 'un petit cours', c: 537, w: 'petit' }, { text: 'poser des questions', c: 539, w: 'questions' }, { text: 'avec d\'autres', c: 540, w: 'autres' }] },
    { c: 541, w: 'mieux', do: 'stamp', text: 'beaucoup mieux !', x: 1520, y: 690, color: '#4f7a4b' },
  ] },
  { c: [554, 558], place: 'papier', beats: [
    { c: 554, w: 'que', do: 'jar', draws: [{ text: 'N\'abandonne jamais.', c: 554, w: 'que', fix: 'Savoir quand continuer, et quand changer de méthode.', fixAt: { c: 556, w: 'Savoir' } }] },
  ] },
  { c: [575, 580], place: 'papier', beats: [
    { c: 575, w: 'tartine,', do: 'draw', icon: 'k:tartine', x: 560, y: 400, label: 'une tartine brûlée ?' },
    { c: 575, w: 'fais-en', do: 'stamp', text: 'fais-en une autre !', x: 560, y: 640, color: '#4f7a4b' },
    { c: 576, w: 'clés,', do: 'draw', icon: 'k:cle', x: 1360, y: 400, label: 'tes clés ?' },
    { c: 577, w: 'mains.', do: 'write', text: 'regarde dans tes mains', x: 1360, y: 640, size: 60, color: '#2f4d7a' },
  ] },
  { c: [691, 697], place: 'papier', beats: [
    { c: 691, w: 'Et', do: 'jar', title: 'Et dans votre bocal ?', jar: 'mon bocal', draws: [{ text: 'Je peux être déçu ce soir, et essayer à nouveau demain.', c: 696, w: 'exemple' }] },
    { c: 695, w: 'court,', do: 'icons', y: 300, items: [{ icon: 'x:e-happy', label: 'court', c: 695, w: 'court,' }, { icon: 'x:e-love', label: 'gentil', c: 695, w: 'gentil,' }, { icon: 'x:yes', label: 'croyable', c: 695, w: 'croyable.' }], until: { c: 696, w: 'exemple' } },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
