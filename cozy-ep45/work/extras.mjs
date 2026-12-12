// en1.src + extras (chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep45/): sh work/rebuild.sh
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

const J = o => 'B=' + JSON.stringify(o);
const X = [
  [9, 'e=question'], [11, 'e=rire'], [27, 'i=etudes:en français'], [62, 'e=idee'], [79, 'e=surpris'], [84, 'e=rire'], [89, 'e=rire r=rire'], [98, 'e=rire'],
  [108, J({ mode: 'mindmap', bg: 'craie', word: 'le déclencheur', items: [{ text: 'un lieu', at: 2 }, { text: 'un moment de la journée', at: 3 }, { text: 'une émotion', at: 4 }, { text: 'une phrase de quelqu\'un', at: 5 }] })], [113, 'BE'],
  [126, 'e=rire'], [128, 'e=gene'], [134, 'e=gene'], [141, 'i=travail:une collègue'], [154, 'e=question'], [175, 'e=idee'],
  [192, J({ mode: 'transform', bg: 'carnet', title: 'Une question, pas une interruption', from: '« Ah, je sais, *c\'est à cause de ça*. »', to: '« *Qu\'est-ce qui te gêne* le plus ? »', fromTag: 'interrompre', toTag: 'vérifier', label: 'poser une question', en: 'What bothers you most?', changeAt: 1 })], [197, 'BE'],
  [195, 'e=idee'], [205, 'e=coeur'],
  [208, J({ mode: 'compare', bg: 'liege', title: 'Vague ou concret ?', left: { head: 'trop vague', sub: 'difficile à vérifier', items: [{ text: '« être moins impatient »', at: 0 }] }, right: { head: 'concret', sub: 'un comportement précis', items: [{ text: '« je laisse l\'autre finir »', at: 2 }, { text: '« … avant de répondre »', at: 3 }] } })], [212, 'BE'],
  [214, 'i=etudes:votre français'], [225, 'e=question'], [237, 'i=sante:la pharmacie'], [245, 'e=gene'], [250, 'e=coeur'], [265, 'i=nature:marcher'],
  [267, J({ mode: 'idiom', bg: 'craie', expr: 'vider son sac', literal: 'to empty one\'s bag', meaning: 'to get things off one\'s chest', ex: 'Après sa journée, il a vidé son sac.', exEn: 'After his day, he got it all off his chest.', meaningAt: 2 })], [271, 'BE'],
  [276, J({ mode: 'truefalse', bg: 'carnet', q: 'Il ne faut jamais se plaindre.', answer: false, reveal: 2, explain: 'Une plainte peut signaler quelque chose qui doit changer.' })], [280, 'BE'],
  [278, 'e=surpris'], [297, 'e=question'], [298, 'e=rire'], [306, 'i=amis:une amie'], [308, 'e=coeur'], [324, 'e=idee'], [333, 'i=cafe:un café'], [340, 'e=coeur'], [356, 'e=triste'], [375, 'e=rire'],
  [376, J({ mode: 'steps', bg: 'liege', title: 'La méthode des clés', items: [{ text: 'Je décris ce que je fais.', at: 0 }, { text: 'Ce que je cherche à obtenir', at: 4 }, { text: 'Une façon différente de faire', at: 7 }, { text: 'La coupelle à un endroit pratique', at: 11 }] })], [389, 'BE'],
  [379, 'e=rire'],
  [397, J({ mode: 'formula', bg: 'craie', title: 'À vous !', parts: ['Quand…', 'j\'ai tendance à…', 'parce que…'], ex: ['je rentre chez moi', 'me plaindre', 'j\'ai besoin de décompresser'], en: 'When I get home, I tend to complain, because I need to unwind.', exAt: 6, note: 'La prochaine fois, je vais essayer de…' })], [408, 'BE'],
  [412, 'e=rire r=rire'], [434, 'e=question i=voyage:en vacances'],
  [441, J({ mode: 'dodont', bg: 'carnet', title: 'Une version plus simple', doHead: 'Plus simple', dontHead: 'Trop ambitieux', do: [{ text: 'remettre les objets importants', at: 2 }, { text: 'écouter la réponse en entier', at: 6 }], dont: [{ text: 'ranger tout l\'appartement', at: 1 }, { text: 'une liste de dix résolutions', at: 8 }] })], [449, 'BE'],
  [453, 'e=question'],
  [465, J({ mode: 'match', bg: 'liege', pairs: [['avoir tendance à', 'to tend to'], ['un déclencheur', 'a trigger'], ['donner un coup de main', 'to give a hand'], ['repérer', 'to spot'], ['se débrouiller', 'to manage']] })], [478, 'BE'],
  [490, 'i=etudes:en français'], [496, 'e=coeur'], [507, 'e=rire'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

cur = 0;
const V = [
  ['Je suis de tout cœur avec vous.', 'de', 'avec', { tag: 'expression', word: 'être de tout cœur avec (qqn)', ipa: '/ɛtʁ də tu kœʁ a.vɛk/', mean: 'to be with (someone) with all one\'s heart', ex: 'Je suis de tout cœur avec toi pour ton examen.', exEn: 'I\'m with you all the way for your exam.' }],
  ['J\'ai les mains prises.', 'les', 'prises', { tag: 'expression', word: 'avoir les mains prises', ipa: '/a.vwaʁ le mɛ̃ pʁiz/', mean: 'to have one\'s hands full', ex: 'Je ne peux pas répondre, j\'ai les mains prises.', exEn: 'I can\'t answer, my hands are full.' }],
  ['Si tu mettais une petite coupelle', 'coupelle', 'coupelle', { tag: 'nom féminin', word: 'une coupelle', ipa: '/yn ku.pɛl/', mean: 'a small dish, a little bowl', ex: 'Elle met ses bagues dans une coupelle.', exEn: 'She puts her rings in a little dish.' }],
  ['Repérer le déclencheur,', 'Repérer', 'Repérer', { tag: 'verbe', word: 'repérer', ipa: '/ʁə.pe.ʁe/', mean: 'to spot, to notice', ex: 'J\'ai repéré un joli café près de la gare.', exEn: 'I spotted a nice café near the station.' }],
  ['Pendant longtemps, j\'avais tendance', 'j\'avais', 'tendance', { tag: 'expression', word: 'avoir tendance à', ipa: '/a.vwaʁ tɑ̃.dɑ̃s a/', mean: 'to tend to', ex: 'Il a tendance à arriver en retard.', exEn: 'He tends to arrive late.' }],
  ['Rien à voir avec le client.', 'Rien', 'avec', { tag: 'expression', word: 'rien à voir avec', ipa: '/ʁjɛ̃ a vwaʁ a.vɛk/', mean: 'nothing to do with', ex: 'Son humeur n\'a rien à voir avec toi.', exEn: 'His mood has nothing to do with you.' }],
  ['Sauf que du coup,', 'du', 'coup', { tag: 'connecteur', word: 'du coup', ipa: '/dy ku/', mean: 'so, as a result (informal)', ex: 'Il pleuvait, du coup on est restés à la maison.', exEn: 'It was raining, so we stayed at home.' }],
  ['C\'est un peu paradoxal.', 'paradoxal', 'paradoxal', { tag: 'adjectif', word: 'paradoxal, paradoxale', ipa: '/pa.ʁa.dɔk.sal/', mean: 'paradoxical', ex: 'C\'est paradoxal : plus je dors, plus je suis fatigué.', exEn: 'It\'s paradoxical: the more I sleep, the more tired I am.' }],
  ['de petites contrariétés', 'contrariétés', 'contrariétés', { tag: 'nom féminin', word: 'une contrariété', ipa: '/yn kɔ̃.tʁa.ʁje.te/', mean: 'an annoyance, a small setback', ex: 'Une petite contrariété peut gâcher toute une matinée.', exEn: 'A small annoyance can spoil a whole morning.' }],
  ['ça me soulage un peu.', 'soulage', 'soulage', { tag: 'verbe', word: 'soulager', ipa: '/su.la.ʒe/', mean: 'to relieve, to ease', ex: 'Une tisane bien chaude m\'a soulagé.', exEn: 'A nice hot herbal tea gave me relief.' }],
  ['Tu ne renonces pas au besoin', 'renonces', 'au', { tag: 'verbe', word: 'renoncer à', ipa: '/ʁə.nɔ̃.se a/', mean: 'to give up (something)', ex: 'Elle a renoncé à son voyage à cause de la grève.', exEn: 'She gave up her trip because of the strike.' }],
  ['ne s\'accumulaient plus', 's\'accumulaient', 's\'accumulaient', { tag: 'verbe', word: 's\'accumuler', ipa: '/sa.ky.my.le/', mean: 'to pile up, to build up', ex: 'La vaisselle s\'accumule dans l\'évier.', exEn: 'The dishes are piling up in the sink.' }],
  ['qu\'on se débrouille toujours seul.', 'se', 'débrouille', { tag: 'verbe', word: 'se débrouiller', ipa: '/sə de.bʁu.je/', mean: 'to manage, to get by', ex: 'Il se débrouille très bien en italien.', exEn: 'He gets by very well in Italian.' }],
  ['C\'est une éventualité', 'une', 'éventualité', { tag: 'nom féminin', word: 'une éventualité', ipa: '/yn e.vɑ̃.tɥa.li.te/', mean: 'a possibility', ex: 'Il faut prévoir l\'éventualité d\'une grève.', exEn: 'We have to plan for the possibility of a strike.' }],
  ['semble bonne sur le papier', 'sur', 'papier', { tag: 'expression', word: 'sur le papier', ipa: '/syʁ lə pa.pje/', mean: 'on paper, in theory', ex: 'Sur le papier, le projet est parfait.', exEn: 'On paper, the project is perfect.' }],
];
const BR = [];
for (const [s, a, b] of V) { F(s); BR.push([s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 7], place: 'papier', beats: [
    { c: 0, w: 'Léa,', do: 'seek', title: 'Où sont mes clés ?', items: [{ icon: 'k:sac', label: 'le sac' }, { icon: 'k:bocal', label: 'la cuisine' }, { icon: 'k:manteau', label: 'le manteau' }], target: 2, steps: [{ c: 1, w: 'comment,' }, { c: 3, w: 'quelque' }, { c: 5, w: 'zone' }], foundAt: { c: 7, w: 'poche' } },
  ] },
  { c: [12, 15], place: 'papier', beats: [
    { c: 12, w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 220, mark: 'Cozy' },
    { c: 14, w: 'coin', do: 'draw', icon: 'cafe', x: 620, y: 480, label: 'un petit coin tranquille' },
    { c: 15, w: 'vrai.', do: 'stamp', text: 'le français vrai', x: 1320, y: 500, color: '#4f7a4b' },
  ] },
  { c: [18, 24], place: 'papier', beats: [
    { c: 18, w: 'Et', do: 'title', text: 'Changer une mauvaise habitude', y: 190, mark: 'habitude' },
    { c: 21, w: 'pourquoi', do: 'note', text: 'Pourquoi ça revient ?', x: 560, y: 440, rot: -3 },
    { c: 22, w: 'sans', do: 'write', text: 'sans cesse…', x: 560, y: 650, size: 70, color: '#c8553d' },
    { c: 24, w: 'autrement,', do: 'note', text: 'Comment faire autrement ?', x: 1360, y: 440, rot: 2 },
    { c: 24, w: 'concrètement.', do: 'stamp', text: 'concrètement !', x: 1360, y: 650, color: '#4f7a4b' },
  ] },
  { c: [35, 37], place: 'papier', beats: [
    { c: 35, w: 'Peut-être', do: 'draw', icon: 'x:home', x: 420, y: 420, label: 'devant votre porte' },
    { c: 36, w: 'clés.', do: 'draw', icon: 'k:clef', x: 1500, y: 420, label: 'vos clés ?' },
    { c: 37, w: 'cœur', do: 'heart', label: 'de tout cœur', x: 960, y: 600 },
  ] },
  { c: [40, 50], place: 'papier', tag: 'Mathieu|et ses clés', beats: [
    { c: 40, w: 'quinzaine', do: 'count', labels: ['1 an', '5 ans', '10 ans', '15 ans'], x: 560, y: 340, d: 2.5 },
    { c: 41, w: 'longue', do: 'stamp', text: 'longue durée !', x: 560, y: 580, color: '#c8553d' },
    { c: 43, w: 'crochet', do: 'note', text: 'un petit crochet près de la porte', x: 1420, y: 260, rot: 2 },
    { c: 46, w: 'premier', do: 'stamp', text: '1er jour ✓', x: 1160, y: 450, color: '#4f7a4b' },
    { c: 48, w: 'confiture.', do: 'draw', icon: 'k:bocal', x: 1480, y: 560, label: '2e jour : derrière la confiture' },
  ] },
  // ---------- after 2 min ----------
  { c: [53, 60], place: 'papier', beats: [
    { c: 53, w: 'rentres', do: 'list', title: 'En rentrant chez moi', items: [{ text: 'je pose mon sac', icon: 'k:sac', c: 55, w: 'sac.' }, { text: 'du courrier', icon: 'x:mail', c: 56, w: 'courrier' }, { text: 'des courses', icon: 'courses', c: 57, w: 'courses.' }, { text: 'les clés : la première surface', icon: 'k:clef', c: 59, w: 'surface' }] },
    { c: 60, w: 'libérer', do: 'stamp', text: 'libérer mes mains', x: 1480, y: 650, color: '#c8553d' },
  ] },
  { c: [65, 71], place: 'papier', beats: [
    { c: 65, w: 'quinze', do: 'vs', left: { icon: 'k:clef', label: 'le matin : je cherche' }, right: { icon: 'x:home', label: 'le soir : je pose' }, mid: '←' },
    { c: 68, w: 'veille', do: 'stamp', text: 'ça commence la veille !', x: 960, y: 660, color: '#c8553d' },
  ] },
  { c: [90, 96], place: 'papier', beats: [
    { c: 90, w: 'coupelle', do: 'draw', icon: 'k:assiette', x: 1500, y: 400, label: 'une petite coupelle' },
    { c: 92, w: 'grande', do: 'write', text: 'assez grande !', x: 1500, y: 640, size: 64, color: '#2f4d7a' },
    { c: 93, w: 'jeter', do: 'draw', icon: 'k:clef', x: 420, y: 400, label: 'jeter ses clés' },
    { c: 94, w: 'viser', do: 'stamp', text: 'sans viser', x: 420, y: 640, color: '#4f7a4b' },
  ] },
  { c: [99, 105], place: 'papier', beats: [
    { c: 99, w: 'Ce', do: 'habitloop', title: 'On change seulement la réponse', cue: { text: 'les mains prises', icon: 'k:sac', c: 99, w: 'Ce' }, routine: { text: 'poser les clés n\'importe où', icon: 'k:clef', c: 100, w: 'envie' }, reward: { text: 'les mains libres', icon: 'x:e-happy', c: 101, w: 'libérer' }, swap: { text: 'les clés dans la coupelle', icon: 'k:assiette', c: 102, w: 'changé' } },
  ] },
  { c: [143, 153], place: 'papier', tag: 'L\'autre jour|Léa et une collègue', beats: [
    { c: 145, w: 'Ah', do: 'note', text: '« … parce que le client était difficile. »', x: 480, y: 380, rot: -2 },
    { c: 147, w: 'pas', do: 'stamp', text: 'raté ✗', x: 480, y: 620, color: '#c8553d' },
    { c: 149, w: 'manque', do: 'note', text: 'le manque de temps', x: 1460, y: 380, rot: 2 },
    { c: 150, w: 'Rien', do: 'stamp', text: 'rien à voir !', x: 1460, y: 620, color: '#c8553d' },
    { c: 152, w: 'recommencer', do: 'write', text: 'tout recommencer…', x: 960, y: 700, size: 60, color: '#2f4d7a' },
  ] },
  { c: [178, 186], place: 'papier', beats: [
    { c: 178, w: 'Quand', do: 'pause', title: 'Laisser l\'autre finir', pauseAt: { c: 179, w: 'laisse' }, text: 'je laisse la personne terminer', playAt: { c: 185, w: 'retenir' }, after: 'retenir un mot de mon idée' },
  ] },
  { c: [238, 243], place: 'papier', tag: 'À la pharmacie|Mathieu', beats: [
    { c: 238, w: 'C\'était', do: 'title', text: 'La file d\'attente', y: 180, mark: 'attente' },
    { c: 239, w: 'interminable', do: 'stamp', text: 'interminable !', x: 520, y: 640, color: '#c8553d' },
    { c: 240, w: 'Sept', do: 'clock', x: 520, y: 410, d: 2.5, turns: 1 },
    { c: 241, w: 'huit.', do: 'count', labels: ['7 min', '8 min'], x: 1400, y: 400, d: 1.5 },
    { c: 242, w: 'papiers,', do: 'note', text: 'il cherchait ses papiers…', x: 1400, y: 630, rot: 2 },
  ] },
  { c: [310, 319], place: 'papier', tag: 'Sarah|une amie de Léa', beats: [
    { c: 310, w: 'ouvrir', do: 'swarm', title: 'La boîte à l\'entrée', center: { icon: 'k:carton', label: 'une boîte' }, items: [{ icon: 'x:mail', text: 'une lettre', c: 311, w: 'lettres' }, { icon: 'x:letter', text: 'les courriers', c: 312, w: 'administratifs,' }, { icon: 'x:mail', text: 'une enveloppe', c: 316, w: 'enveloppe,' }, { icon: 'x:letter', text: 'toutes les autres', c: 317, w: 'autres.' }] },
    { c: 319, w: 'énorme', do: 'stamp', text: 'une seule énorme tâche', x: 960, y: 700, color: '#c8553d' },
  ] },
  { c: [336, 339], place: 'papier', beats: [
    { c: 336, w: 'Deux,', do: 'triage', title: 'Juste deux enveloppes', cols: ['une réponse', 'pas de réponse'], items: [{ text: 'enveloppe 1', col: 0, c: 338, w: 'réponse' }, { text: 'enveloppe 2', col: 1, c: 339, w: 'demandait' }] },
  ] },
  { c: [421, 424], place: 'papier', beats: [
    { c: 421, w: 'regarder', do: 'list', title: 'Qu\'est-ce qui s\'est passé ?', items: [{ text: 'la coupelle au bon endroit ?', icon: 'k:assiette', c: 422, w: 'coupelle' }, { text: 'j\'étais pressé ?', icon: 'x:clock', c: 423, w: 'pressé' }, { text: 'autre chose dans les mains ?', icon: 'k:sac', c: 424, w: 'autre' }] },
  ] },
  { c: [457, 462], place: 'papier', beats: [
    { c: 457, w: 'jolies', do: 'write', text: 'très joli sur le papier…', x: 520, y: 260, size: 64, color: '#2f4d7a' },
    { c: 458, w: 'crochet', do: 'draw', icon: 'k:manteau', x: 520, y: 500, label: 'le crochet derrière le porte-manteau' },
    { c: 460, w: 'déplacer', do: 'note', text: 'Parfois, il suffit de déplacer la coupelle.', x: 1380, y: 360, rot: -2 },
    { c: 462, w: 'dessin', do: 'draw', icon: 'k:clef', x: 1380, y: 600, label: 'avec un dessin de clés' },
  ] },
  { c: [503, 506], place: 'papier', beats: [
    { c: 503, w: 'manteau.', do: 'pocket', label: 'mes clés', checks: [{ c: 504, w: 'clés' }, { c: 505, w: 'poche,' }] },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
