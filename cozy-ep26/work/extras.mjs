// en1.src + extras (looked up by text, not index) → en.txt, br.json, vocab.full.json, stories.json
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

// ---------- extras: [text, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['Ah oui. Bon, on va lui trouver', 'e=rire'],
  ['On lit vos commentaires.', 'i=telephone:vos commentaires'],
  ['Elle a répondu ?', 'e=rire'],
  ['Ah. Tu veux que je lâche', 'e=gene'],
  ['Mais tu lui en voulais un peu', 'e=question'],
  ['On dirait que je lis un résultat', 'e=rire r=rire'],
  ['La veille, j\'étais surtout rouge.', 'e=gene'],
  ['ça m\'a arrangé.', 'r=rire'],
  ['j\'avais la boule au ventre.', 'e=gene'],
  ['Quelqu\'un attendait devant ton écran', 'e=question'],
  ['Ma collègue me disait', 'i=travail:ma collègue'],
  ['Et j\'ai fini mes tartines.', 'i=repas:mes tartines'],
  ['Froides, mais très bonnes.', 'e=rire'],
  ['vous pouvez répondre avec deux choses simples', J({ mode: 'steps', bg: 'carnet', title: 'Le matin, je dis…', items: [{ text: '« Je suis un peu stressé. »', at: 1 }, { text: '« J\'ai quelque chose à finir. »', at: 2 }, { text: '« J\'ai la boule au ventre. »', at: 3 }, { text: 'et on peut s\'arrêter là', at: 5 }] })],
  ['si on n\'a pas envie d\'en dire plus', 'BE'],
  ['je relisais des programmes', 'i=lecture:des programmes'],
  ['Dans l\'escalier ?', 'e=surpris'],
  ['Je me suis sentie un peu vulnérable', 'e=triste'],
  ['J\'ai traversé un vrai burn-out', 'i=stress:un burn-out'],
  ['merci de me laisser prendre mon temps', 'e=coeur r=coeur'],
  ['Tu nous fais un bulletin d\'info trafic', 'i=voiture:l\'info trafic'],
  ['tu veux des bouchons et des travaux', 'e=surpris'],
  ['j\'ai failli me dégonfler', 'e=gene'],
  ['J\'allais dire que c\'était une information', 'e=rire'],
  ['plus difficile que je l\'avais prévu', 'e=triste'],
  ['Un samedi, j\'ai pris un café', 'i=cafe:un café'],
  ['J\'avais enfin une histoire à leur raconter', 'e=coeur'],
  ['Il revient quand il a fini sa part', 'e=rire'],
  ['On passe au soir.', 'i=temps:le soir'],
  ['J\'avais mis de la musique', 'i=musique:de la musique'],
  ['Je me suis sentie seule.', 'e=triste'],
  ['Même si tu avais choisi de rester', 'e=question'],
  ['J\'ai éclaté de rire.', 'e=rire'],
  ['Chez moi, il y a une version très simple', J({ mode: 'compare', bg: 'craie', title: 'Se sentir seul : quoi dire ?', left: { head: 'dire', sub: 'quand on se sent seul', items: [{ text: 'Tu as deux minutes ?', at: 1 }, { text: 'J\'aimerais bien t\'entendre.', at: 2 }] }, right: { head: 'répondre', sub: 'quand on nous le dit', items: [{ text: 'Je peux parler un peu.', at: 7 }, { text: 'Je t\'appelle demain matin.', at: 8 }, { text: 'Je n\'ai que cinq minutes.', at: 11 }] } })],
  ['et j\'étais content de l\'avoir appelée', 'BE'],
  ['Pardon ?', 'e=surpris'],
  ['Ah, le piège.', J({ mode: 'pronounce', bg: 'carnet', title: 'Ces six chaises', parts: ['ces', 'si(x)', 'chai', 'se(s)'], ipa: '/se si ʃɛz/', en: 'these six chairs', tip: '« six » devant une consonne : /si/. Puis « s » → « ch ».' })],
  ['Un virelangue, ça se dit lentement', 'BE'],
  ['Dans ce cas, je passe à une autre carte', 'e=rire'],
  ['C\'est pratique, il y en a six', 'e=rire'],
  ['On commence par « lâcher le morceau »', J({ mode: 'idiom', bg: 'liege', expr: 'lâcher le morceau', literal: 'to let go of the piece', meaning: 'to spill the beans', icon: 'amis', ex: 'Allez, lâche le morceau !', exEn: 'Come on, spill the beans!', meaningAt: 1 })],
  ['« Lâcher le morceau. »', 'BE'],
  ['Puis « en vouloir à quelqu\'un »', J({ mode: 'formula', bg: 'carnet', title: 'en vouloir à quelqu\'un', parts: ['je', 'lui / te', 'en', 'veux'], ex: ['Je', 'lui', 'en', 'veux'], en: 'I\'m (still) mad at him.', note: 'Je ne t\'en veux pas. = I\'m not angry with you.', exAt: 5 })],
  ['« Je ne t\'en veux pas. »', 'BE'],
  ['« Prendre quelqu\'un au dépourvu », maintenant', J({ mode: 'fill', bg: 'craie', sentence: 'Sa question m\'a pris au ___.', answer: 'dépourvu', hint: 'pas le temps de se préparer', en: 'Her question caught me off guard.', reveal: 4 })],
  ['« Ça m\'a pris au dépourvu. »', 'BE'],
  ['Ensuite, « vider son sac ».', J({ mode: 'word', bg: 'liege', word: 'vider son sac', tag: 'expression', ipa: '/vi.de sɔ̃ sak/', mean: 'to get it all off your chest', ex: 'J\'ai appelé mon frère et j\'ai vidé mon sac.', exEn: 'I called my brother and poured my heart out.', note: '= dire tout ce qu\'on gardait en soi', icon: 'telephone' })],
  ['c\'est le besoin de parler franchement', 'BE'],
  ['« Se dégonfler », c\'est familier', J({ mode: 'register', bg: 'carnet', title: 'Renoncer au dernier moment', items: ['se dégonfler', 'renoncer', 'se désister'], en: 'to back out' })],
  ['« Je passe mon tour. »', 'BE'],
  ['« Éclater de rire »,', J({ mode: 'scale', bg: 'craie', title: 'Sourire… ou éclater de rire ?', low: 'doucement', high: 'très fort', items: ['sourire', 'rire', 'éclater de rire'] })],
  ['« Ça me fait éclater de rire. »', 'BE'],
  ['Et le dernier, « doux-amer ».', J({ mode: 'match', bg: 'liege', title: 'On récapitule !', pairs: [['lâcher le morceau', 'to spill the beans'], ['vider son sac', 'to pour your heart out'], ['se dégonfler', 'to chicken out'], ['doux-amer', 'bittersweet']], reveal: 8 })],
  ['à raconter le même moment', 'BE'],
  ['d\'avoir pris le temps de jouer', 'e=coeur'],
  ['quelle carte vous avez choisie', 'i=telephone:en commentaire'],
  ['Ça nous fait plaisir', 'e=coeur'],
  ['Elles vont s\'entendre.', 'e=rire'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['un ticket de caisse dans cette poche', 'un', 'caisse', { tag: 'nom masculin', word: 'un ticket de caisse', ipa: '/œ̃ ti.ke də kɛs/', mean: 'a till receipt', ex: 'Gardez le ticket de caisse si vous voulez échanger le pull.', exEn: 'Keep the receipt if you want to exchange the jumper.' }],
  ['et je me retiens de le retourner', 'me', 'retiens', { tag: 'verbe', word: 'se retenir (de)', ipa: '/sə ʁət.niʁ/', mean: 'to stop yourself (from), to hold back', ex: 'Je me suis retenu de rire pendant la réunion.', exEn: 'I stopped myself from laughing during the meeting.' }],
  ['Et on peut passer son tour', 'passer', 'tour', { tag: 'expression', word: 'passer son tour', ipa: '/pa.se sɔ̃ tuʁ/', mean: 'to skip your turn, to pass', ex: 'Je n\'ai pas d\'idée, je passe mon tour.', exEn: 'I have no idea, I\'ll pass.' }],
  ['Ah. Tu veux que je lâche le morceau', 'lâche', 'morceau', { tag: 'expression', word: 'lâcher le morceau', ipa: '/la.ʃe lə mɔʁ.so/', mean: 'to spill the beans, to finally tell', ex: 'Après dix minutes, il a lâché le morceau : il part au Japon.', exEn: 'After ten minutes, he spilled the beans: he\'s moving to Japan.' }],
  ['Mais tu lui en voulais un peu', 'lui', 'voulais', { tag: 'expression', word: 'en vouloir à quelqu\'un', ipa: '/ɑ̃ vu.lwaʁ a kɛl.kœ̃/', mean: 'to be mad at someone, to hold it against them', ex: 'Tu m\'en veux encore pour hier ?', exEn: 'Are you still mad at me about yesterday?' }],
  ['Elle t\'avait pris au dépourvu', 'pris', 'dépourvu', { tag: 'expression', word: 'prendre quelqu\'un au dépourvu', ipa: '/pʁɑ̃dʁ kɛl.kœ̃ o de.puʁ.vy/', mean: 'to catch someone off guard', ex: 'La pluie nous a pris au dépourvu : on n\'avait pas de parapluie.', exEn: 'The rain caught us off guard: we had no umbrella.' }],
  ['j\'avais la boule au ventre.', 'la', 'ventre', { tag: 'expression', word: 'avoir la boule au ventre', ipa: '/a.vwaʁ la bul o vɑ̃tʁ/', mean: 'to have a knot in your stomach (from worry)', ex: 'Avant l\'examen, j\'avais la boule au ventre.', exEn: 'Before the exam, I had a knot in my stomach.' }],
  ['de déranger si je relançais quelqu\'un', 'relançais', 'relançais', { tag: 'verbe', word: 'relancer (quelqu\'un)', ipa: '/ʁə.lɑ̃.se/', mean: 'to chase someone up, to send a reminder', ex: 'Il n\'a pas répondu, je vais le relancer demain.', exEn: 'He hasn\'t replied, I\'ll chase him up tomorrow.' }],
  ['où tu as vidé ton sac', 'vidé', 'sac', { tag: 'expression', word: 'vider son sac', ipa: '/vi.de sɔ̃ sak/', mean: 'to get it all off your chest', ex: 'Elle avait besoin de vider son sac après cette journée.', exEn: 'She needed to get it all off her chest after that day.' }],
  ['et par parler de la charge de travail', 'la', 'travail', { tag: 'nom féminin', word: 'la charge de travail', ipa: '/la ʃaʁʒ də tʁa.vaj/', mean: 'the workload', ex: 'En décembre, la charge de travail augmente beaucoup.', exEn: 'In December, the workload goes up a lot.' }],
  ['Ah, j\'ai failli me dégonfler', 'me', 'dégonfler', { tag: 'verbe', word: 'se dégonfler', ipa: '/sə de.ɡɔ̃.fle/', mean: '(informal) to chicken out, to lose your nerve', ex: 'Il voulait sauter dans le lac, mais il s\'est dégonflé.', exEn: 'He wanted to jump into the lake, but he chickened out.' }],
  ['J\'avais hâte de commencer', 'j\'avais', 'de', { tag: 'expression', word: 'avoir hâte de (+ infinitif)', ipa: '/a.vwaʁ at də/', mean: 'to look forward to, can\'t wait to', ex: 'J\'ai hâte de partir en vacances !', exEn: 'I can\'t wait to go on holiday!' }],
  ['Un moment doux-amer, alors', 'doux-amer', 'doux-amer', { tag: 'adjectif', word: 'doux-amer, douce-amère', ipa: '/du.z‿a.mɛʁ/', mean: 'bittersweet', ex: 'Le dernier jour des vacances est toujours un peu doux-amer.', exEn: 'The last day of the holidays is always a bit bittersweet.' }],
  ['J\'ai éclaté de rire.', 'éclaté', 'rire', { tag: 'expression', word: 'éclater de rire', ipa: '/e.kla.te də ʁiʁ/', mean: 'to burst out laughing', ex: 'Quand le chat est tombé du canapé, on a éclaté de rire.', exEn: 'When the cat fell off the sofa, we burst out laughing.' }],
  ['Un virelangue, ça se dit lentement', 'un', 'virelangue', { tag: 'nom masculin', word: 'un virelangue', ipa: '/œ̃ viʁ.lɑ̃ɡ/', mean: 'a tongue twister', ex: 'Ce virelangue est très difficile à dire vite.', exEn: 'This tongue twister is very hard to say fast.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  { c: ['Bonjour et bienvenue', 'Et moi, c\'est Mathieu'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Action ou vérité ?', y: 300, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398' },
  ] },
  { c: ['J\'ai couru jusqu\'ici', 'Manifestement, dans ma tête'], place: 'papier', tag: 'Mathieu|ce matin', beats: [
    { c: 'J\'ai couru jusqu\'ici', w: 'couru', do: 'clock', x: 420, y: 300, d: 2 },
    { c: 'J\'ai couru jusqu\'ici', w: 'clés', do: 'draw', icon: 'x:lock', x: 420, y: 590, size: 170, label: 'les clés' },
    { c: 'un ticket de caisse', w: 'ticket', do: 'receipt', title: 'BOULANGERIE', x: 1480, y: 430, lines: [{ text: 'Baguette', v: '1,20' }, { text: 'Croissant', v: '1,10' }], total: { text: 'TOTAL', v: '2,30' } },
    { c: 'Manifestement, dans ma tête', w: 'complète.', do: 'stamp', text: 'Poche complète !', x: 960, y: 640, color: '#5b7398' },
  ] },
  { c: ['Un peu tendue aussi', 'Ma main n\'a pas été prévenue'], place: 'papier', tag: 'Léa|aujourd\'hui', beats: [
    { c: 'Un peu tendue aussi', w: 'tendue', do: 'meter', title: 'Ma tension', low: 'calme', high: 'à bout', x: 480, y: 400, steps: [{ v: 55, text: 'un peu tendue' }, { v: 70, c: 'Vers midi, j\'attendais', w: 'attendais', text: 'en attente…' }, { v: 25, c: 'Je l\'ai reçue', w: 'reçue', text: 'ouf !' }] },
    { c: 'Mon téléphone est sur la table', w: 'téléphone', do: 'notif', x: 1460, y: 430, buzz: 2, app: 'Mail', title: 'Autorisation photo', text: 'C\'est bon, vous pouvez utiliser la photo.', time: '15:00', ago: '15 h', flipAt: { c: 'Je l\'ai reçue', w: 'quinze' } },
    { c: 'Ma main n\'a pas été prévenue', w: 'main', do: 'stamp', text: 'Ma main ?!', x: 960, y: 650 },
  ] },
  { c: ['Attends, tu as préparé des cartes', 'à faire en parlant français'], place: 'papier', beats: [
    { c: 'Attends, tu as préparé des cartes', w: 'cartes', do: 'cards', y: 360, back: '?', items: [
      { text: 'Action', sub: 'un petit défi', c: 'Je lis « action »', w: 'action' }, { text: 'Vérité', sub: 'une question', c: 'Je lis « action »', w: 'vérité' }] },
    { c: 'Il y a un vrai budget', w: 'budget', do: 'note', text: 'Budget de production : 2 cartes', x: 1560, y: 230, rot: 4, until: { c: 'Exactement. Si tu choisis vérité' } },
    { c: 'Exactement. Si tu choisis vérité', w: 'vérité,', do: 'write', text: 'vérité → une question', x: 960, y: 650, size: 62, color: '#5b7398', until: { c: 'Si tu choisis action' } },
    { c: 'Si tu choisis action', w: 'action,', do: 'write', text: 'action → un petit défi en français', x: 960, y: 650, size: 62, color: '#b8552a' },
  ] },
  { c: ['On va traverser trois moments', 'restez avec l\'histoire'], place: 'papier', beats: [
    { c: 'On va traverser trois moments', w: 'trois', do: 'title', text: 'Trois moments de la journée', y: 200, mark: 'journée' },
    { c: 'Le matin, le milieu', do: 'icons', y: 470, items: [{ icon: 'soleil', label: 'le matin', w: 'matin,' }, { icon: 'repas', label: 'le midi', w: 'milieu' }, { icon: 'b:moon', label: 'le soir', w: 'soir.' }] },
    { c: 'Cet épisode est au niveau B1', w: 'B1.', do: 'stamp', text: 'Niveau B1', x: 1500, y: 680, color: '#5b7398' },
  ] },
  { c: ['Ma sœur m\'a inscrit à un karaoké', 'Tout le monde l\'a chanté avec moi'], place: 'papier', tag: 'Souvenir|Mathieu au karaoké', cast: [{ id: 'm', who: 'mat', x: 520 }], beats: [
    { c: 'Ma sœur m\'a inscrit à un karaoké', w: 'karaoké', do: 'flap', title: 'KARAOKÉ', lines: ['1 ...', '2 MATHIEU'], x: 1350, y: 300 },
    { c: 'J\'étais allé chercher de l\'eau', w: 'eau', do: 'hold', on: 'm', prop: 'cup' },
    { c: 'mon prénom était sur le tableau', w: 'prénom', do: 'face', on: 'm', face: 'wow' },
    { c: 'mon prénom était sur le tableau', w: 'tableau', do: 'circle', x: 1350, y: 352, rx: 260, ry: 60 },
    { c: 'Elle avait écrit « à découvrir »', w: 'découvrir', do: 'note', text: 'chanson : « à découvrir »', x: 1350, y: 560, rot: -3 },
    { c: 'Oui. Je connaissais le refrain', w: 'refrain', do: 'face', on: 'm', face: 'happy' },
    { c: 'Tout le monde l\'a chanté', w: 'monde', do: 'burst', on: 'm', icons: ['♪', '♫', '♪', '★', '♫'] },
    { c: 'Tout le monde l\'a chanté', w: 'monde', do: 'bob', on: 'm', d: 2.4 },
  ] },
  { c: ['Et en même temps, à la date limite', 'de dire « tartines »'], place: 'cuisine', tag: 'Léa|ce matin', cast: [{ id: 'l', who: 'lea', x: 560, face: 'flat' }], beats: [
    { c: 'Et en même temps, à la date limite', w: 'date', do: 'flap', title: 'DATE LIMITE', lines: ['MIDI'], x: 1400, y: 230 },
    { c: 'J\'avais mis un papier près de ma tasse', w: 'papier', do: 'note', text: 'midi', x: 1400, y: 470, rot: -4 },
    { c: 'J\'avais mis un papier près de ma tasse', w: 'tasse', do: 'hold', on: 'l', prop: 'cup' },
    { c: 'Oui. Mais j\'oubliais tellement de manger', w: 'manger', do: 'dream', icon: 'repas', label: 'les tartines !', x: 1050, y: 300 },
    { c: 'de dire « tartines »', w: 'tartines', do: 'face', on: 'l', face: 'wow' },
  ] },
  { c: ['« Les tartines de huit heures', 'sur la ligne du petit déjeuner'], place: 'papier', beats: [
    { c: '« Les tartines de huit heures', w: 'tartines', do: 'announce', title: 'Gare du petit-déjeuner', y: 330, lines: [
      { text: 'Les tartines de huit heures', c: '« Les tartines de huit heures', w: 'tartines' }, { text: 'arrivent avec un léger retard.', c: 'avec un léger retard', w: 'avec' }, { text: 'Merci de votre patience.', c: 'Merci de votre patience', w: 'Merci' }] },
    { c: 'avec un léger retard', w: 'retard.', do: 'stamp', text: 'Léger retard', x: 1500, y: 640, color: '#c8553d' },
  ] },
  { c: ['Même après un week-end tranquille', 'avec ma soupe dans un gobelet'], place: 'papier', tag: 'Léa|une période chargée', beats: [
    { c: 'Même après un week-end tranquille', w: 'week-end', do: 'calendar', labels: ['SAM', 'DIM', 'LUN'], d: 1.6, x: 480, y: 330 },
    { c: 'le lundi matin, je me sentais déjà épuisée', w: 'épuisée', do: 'battery', from: 80, to: 8, d: 2.4, x: 480, y: 640, label: 'mon énergie' },
    { c: 'Je disais : « C\'est chargé', w: 'chargé', do: 'quote', text: 'C\'est chargé en ce moment.', x: 1260, y: 300, mark: 'chargé' },
    { c: 'Pendant des semaines', w: 'semaines', do: 'count', labels: ['sem. 1', 'sem. 2', 'sem. 3', 'sem. 4'], d: 1.8, x: 1260, y: 560 },
  ] },
  { c: ['« Ici le trafic de mon premier samedi', 'dans un sac de chaussures'], place: 'papier', tag: 'Info trafic|Mathieu à Nantes', beats: [
    { c: '« Ici le trafic de mon premier samedi', w: 'trafic', do: 'map', x: 430, y: 410, s: .75, route: false, pins: [{ city: 'Nantes', w: 'Nantes.' }] },
    { c: '« Ici le trafic de mon premier samedi', w: 'samedi', do: 'status', title: 'Info trafic · samedi', x: 1250, y: 400, items: [
      { line: 'M', text: 'la ligne du marché', state: 'ok', c: 'La ligne du marché roule', w: 'roule' },
      { line: 'A', text: 'vers mes amis', state: 'slow', label: '⚠ 3 heures', c: 'le trajet prend maintenant', w: 'trois' },
      { line: 'D', text: 'le dîner de ce soir', state: 'stop', label: '✗ annulé', c: 'de ce soir est annulé', w: 'annulé' },
      { line: 'B', text: 'cartons → bouilloire', state: 'stop', c: 'et la bouilloire est coupée', w: 'coupée' }] },
  ] },
  { c: ['Ils m\'avaient envoyé une photo', 'ce que j\'avais laissé derrière moi'], place: 'papier', beats: [
    { c: 'Ils m\'avaient envoyé une photo', w: 'photo', do: 'chat', title: 'Les amis', x: 390, y: 420, msgs: [{ text: 'Notre dîner du samedi soir…', who: 'Les amis', w: 'photo' }, { text: 'Tu nous manques !', who: 'Les amis', c: 'Ça m\'a fait plaisir de les voir', w: 'voir', hearts: 3 }] },
    { c: 'Un moment doux-amer, alors', w: 'moment', do: 'mixed', x: 1460, y: 380, splitAt: { c: 'Oui. Je me sentais partagé', w: 'partagé' },
      left: { label: 'heureux', c: 'J\'étais heureux d\'avoir dit oui', w: 'heureux' }, right: { label: 'un peu triste', icon: 'x:e-sad', c: 'ce que j\'avais laissé derrière moi', w: 'laissé' } },
  ] },
  { c: ['J\'ai envoyé un vocal à une amie', 'alors qu\'elle en avait déjà deux'], place: 'papier', tag: 'Léa|un jeudi soir', beats: [
    { c: 'J\'ai envoyé un vocal à une amie', w: 'vocal', do: 'voice', me: true, who: 'Léa', dur: '0:09', x: 1060, y: 250, d: 3.5, text: 'Je me sens un peu seule ce soir.', textAt: { c: 'J\'ai dit : « Je me sens', w: 'Je' } },
    { c: 'Oui. Elle m\'a envoyé un message', w: 'message', do: 'voice', who: 'Mon amie', dur: '1:00', x: 860, y: 560, d: 5, text: 'Pourquoi j\'ai acheté trois citrons ?', textAt: { c: 'À la fin, elle me demandait', w: 'pourquoi' } },
  ] },
  { c: ['« Ces six chaises. »', '« ces six serges sont chez Chaise »'], place: 'papier', tag: 'Virelangue|à ton rythme', beats: [
    { c: '« Ces six chaises. »', w: 'Ces', do: 'karaoke', y: 380, lines: [
      { text: 'Ces six chaises.', c: 444, w: 'Ces', sync: true },
      { text: 'Sont chez Serge.', c: 446, w: 'Sont', sync: true },
      { text: 'Ces six chaises sont chez Serge.', c: 451, w: 'Ces', sync: true },
      { text: 'Ces six chaises sont chez Serge.', c: 457, w: 'Ces', sync: true }] },
    { c: '« ces six serges sont chez Chaise »', w: 'serges', do: 'stamp', text: 'six serges chez Chaise ?!', x: 1450, y: 660, color: '#c8553d' },
  ] },
  { c: ['Ah. Je les avais posées où', 'de les mettre dans ta poche'], place: 'papier', beats: [
    { c: 'Ah. Je les avais posées où', w: 'posées', do: 'cards', y: 380, pick: 0, pickAt: { c: 'Sur la carte « action »', w: 'action' }, items: [{ text: 'Action', sub: '+ les clés' }, { text: 'Vérité', sub: 'une question' }] },
    { c: 'de les mettre dans ta poche', w: 'poche', do: 'stamp', text: 'Dernière action !', x: 960, y: 680 },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of ['heartsAt', 'defAt', 'textAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps']) if (r[k] && typeof r[k][0] === 'object') r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    for (const k of ['left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
