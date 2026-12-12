// en1.src + extras (chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep47/): sh work/rebuild.sh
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
  [3, 'e=surpris'], [7, 'e=question'], [13, 'e=rire'], [44, 'e=rire'], [53, 'e=question'], [64, 'e=surpris'], [68, 'e=rire'],
  [74, 'i=rendezvous:cette rencontre'], [83, 'e=gene'], [86, 'i=travail:une campagne'], [98, 'e=gene'], [109, 'e=idee'], [110, 'e=rire'], [119, 'i=amis:une collègue'],
  [124, J({ mode: 'word', bg: 'liege', word: 'avoir le trac', tag: 'expression', ipa: '/a.vwaʁ lə tʁak/', mean: 'to have stage fright, to feel nervous before', note: '= la nervosité juste avant de parler devant des gens', ex: 'Elle a toujours le trac avant un concert.', exEn: 'She always gets stage fright before a concert.' })], [130, 'BE'],
  [147, 'e=rire'], [150, 'e=rire'], [154, 'i=telephone:une conversation téléphonique'], [161, 'e=coeur'], [177, 'e=surpris'], [180, 'e=coeur'], [187, 'e=rire'], [188, 'i=amis:des associations'],
  [236, 'i=cafe:mon café'], [237, 'e=coeur'],
  [244, J({ mode: 'sort', bg: 'craie', title: 'Le vrai problème et le film', left: { head: 'Ce qui se passe réellement', sym: '✓' }, right: { head: 'Ce qui pourrait mal se passer', sym: '?' }, items: [{ text: 'la salle vide', side: 'r', at: 0 }, { text: 'l\'échec', side: 'r', at: 0 }, { text: 'le regard de tout le monde', side: 'r', at: 1 }, { text: 'un placard fermé', side: 'l', at: 2 }, { text: 'il manque un code', side: 'l', at: 4 }] })], [253, 'BE'],
  [257, J({ mode: 'idiom', bg: 'carnet', expr: 'se faire tout un film', literal: 'to make oneself a whole film', meaning: 'to imagine a whole drama (that isn\'t real)', ex: 'Il ne répondait pas, je me suis fait tout un film.', exEn: 'He wasn\'t answering, I imagined the worst.', meaningAt: 3 })], [266, 'BE'],
  [265, 'e=rire r=rire'],
  [274, J({ mode: 'starter', bg: 'liege', title: 'À vous ! Dites-le en français', starters: ['Ce que je sais, c\'est que…', 'Ce qui m\'inquiète, c\'est que…'], examples: [{ lines: ['il manque un code.', 'les gens arrivent.'], at: 2 }, { lines: ['j\'ai préparé mon texte.', 'je peux oublier un mot.'], at: 4 }] })], [279, 'BE'],
  [301, 'e=triste'], [334, 'e=coeur'], [343, 'i=sante:un professionnel de santé'],
  [354, J({ mode: 'compare', bg: 'carnet', title: 'Deux situations différentes', left: { head: 'le petit trac', sub: 'avant un moment important', items: [{ text: 'une présentation', at: 1 }, { text: 'un examen', at: 7 }, { text: 'un rendez-vous', at: 8 }] }, right: { head: 'l\'épuisement', sub: 'jour après jour', items: [{ text: 'une situation qui épuise', at: 3 }, { text: 'ce n\'est pas la même chose', at: 4 }] } })], [362, 'BE'],
  [363, 'e=idee'],
  [373, J({ mode: 'innervoice', bg: 'craie', voice: 'Je vais tout oublier.', replies: [{ text: 'J\'ai mes idées sur une feuille.', at: 14 }, { text: 'Je ne pars pas de rien.', at: 15 }, { text: 'Je peux prendre un mot plus simple.', at: 18 }, { text: 'Je sais comment réagir.', at: 23 }] })], [396, 'BE'],
  [397, J({ mode: 'rescue', bg: 'craie', kit: 'en cas de trou', phrases: [{ text: 'Excusez-moi, je reprends mon idée.', when: 'si je perds le fil', at: 2 }, { text: 'Je vais le dire autrement.', when: 'si un mot me manque', at: 3 }] })], [401, 'BE'],
  [410, 'e=rire'],
  [414, J({ mode: 'transform', bg: 'liege', title: 'Changer d\'objectif', from: '« *Quelle impression* est-ce que je vais leur donner ? »', to: '« Qu\'est-ce que *j\'aimerais qu\'ils retiennent* ? »', fromTag: 'le personnage', toTag: 'le message', label: 'se concentrer sur ce qu\'on veut dire', en: 'What would I like them to remember?', changeAt: 2 })], [418, 'BE'],
  [425, 'e=rire'], [426, 'r=rire'], [431, 'e=coeur'], [451, 'e=idee'], [459, 'i=repas:dîner'],
  [463, J({ mode: 'steps', bg: 'carnet', title: 'Après une journée stressante', items: [{ text: 'Est-ce que c\'est encore utile ?', at: 0 }, { text: 'J\'écris une idée pour la prochaine fois.', at: 2 }, { text: '« Je donnerai un exemple de plus. »', at: 6 }, { text: 'C\'est suffisant.', at: 7 }] })], [470, 'BE'],
  [461, 'e=rire'], [482, 'i=sommeil:le repos'], [484, 'e=coeur'],
  [488, J({ mode: 'match', bg: 'craie', title: 'Trois expressions', pairs: [['avoir le trac', 'to have stage fright'], ['se faire tout un film', 'to imagine a whole drama'], ['une boule au ventre', 'a knot in the stomach']], reveal: 16 })], [505, 'BE'],
  [518, 'e=coeur'], [522, 'i=etudes:en français'], [528, 'e=coeur'], [535, 'e=question'], [538, 'e=rire'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

cur = 0;
const V = [
  ['est sous haute surveillance.', 'sous', 'surveillance', { tag: 'expression', word: 'sous haute surveillance', ipa: '/su ot syʁ.vɛ.jɑ̃s/', mean: 'under close watch', ex: 'Le gâteau est sous haute surveillance avant la fête.', exEn: 'The cake is under close watch before the party.' }],
  ['Ne leur porte pas malheur.', 'porte', 'malheur', { tag: 'expression', word: 'porter malheur (à qqn)', ipa: '/pɔʁ.te ma.lœʁ/', mean: 'to bring (someone) bad luck, to jinx', ex: 'On dit que casser un miroir porte malheur.', exEn: 'They say breaking a mirror brings bad luck.' }],
  ['mais j\'avais la gorge un peu serrée.', 'la', 'serrée', { tag: 'expression', word: 'avoir la gorge serrée', ipa: '/a.vwaʁ la ɡɔʁʒ se.ʁe/', mean: 'to have a lump in one\'s throat', ex: 'Au moment de dire au revoir, j\'avais la gorge serrée.', exEn: 'When it was time to say goodbye, I had a lump in my throat.' }],
  ['de le cacher à tout prix.', 'à', 'prix', { tag: 'expression', word: 'à tout prix', ipa: '/a tu pʁi/', mean: 'at all costs', ex: 'Il veut à tout prix arriver à l\'heure.', exEn: 'He wants to arrive on time at all costs.' }],
  ['Ça, je trouve que c\'est libérateur.', 'libérateur', 'libérateur', { tag: 'adjectif', word: 'libérateur, libératrice', ipa: '/li.be.ʁa.tœʁ/', mean: 'liberating, freeing', ex: 'Dire non, c\'est parfois très libérateur.', exEn: 'Saying no is sometimes very liberating.' }],
  ['au lieu de se battre immédiatement contre lui.', 'se', 'contre', { tag: 'verbe', word: 'se battre contre', ipa: '/sə batʁ kɔ̃tʁ/', mean: 'to fight against', ex: 'Elle se bat contre le sommeil pour finir son livre.', exEn: 'She fights against sleep to finish her book.' }],
  ['Le matin même, un bénévole m\'a appelé.', 'un', 'bénévole', { tag: 'nom masculin', word: 'un bénévole, une bénévole', ipa: '/œ̃ be.ne.vɔl/', mean: 'a volunteer', ex: 'Les bénévoles servent des repas chauds le dimanche.', exEn: 'The volunteers serve hot meals on Sundays.' }],
  ['que cette heure est gravée dans ma mémoire.', 'gravée', 'mémoire', { tag: 'expression', word: 'être gravé dans la mémoire', ipa: '/ɛtʁ ɡʁa.ve dɑ̃ la me.mwaʁ/', mean: 'to be etched in one\'s memory', ex: 'Ce voyage est gravé dans ma mémoire.', exEn: 'That trip is etched in my memory.' }],
  ['à prendre des proportions énormes.', 'prendre', 'énormes', { tag: 'expression', word: 'prendre des proportions énormes', ipa: '/pʁɑ̃dʁ de pʁɔ.pɔʁ.sjɔ̃ ze.nɔʁm/', mean: 'to get blown out of proportion', ex: 'Une petite dispute a pris des proportions énormes.', exEn: 'A small argument got blown out of proportion.' }],
  ['À une amie qui a traversé', 'traversé', 'traversé', { tag: 'verbe', word: 'traverser (une période)', ipa: '/tʁa.vɛʁ.se/', mean: 'to go through (a period)', ex: 'Il traverse une période difficile au travail.', exEn: 'He\'s going through a hard time at work.' }],
  ['de répartir les tâches.', 'répartir', 'tâches', { tag: 'expression', word: 'répartir les tâches', ipa: '/ʁe.paʁ.tiʁ le tɑʃ/', mean: 'to share out the tasks', ex: 'À la maison, on répartit les tâches le dimanche.', exEn: 'At home, we share out the chores on Sundays.' }],
  ['« Ne t\'inquiète pas, je gère. »', 'je', 'gère', { tag: 'expression', word: 'je gère (familier)', ipa: '/ʒə ʒɛʁ/', mean: 'I\'ve got it, I can handle it', ex: 'Laisse, je gère : j\'ai déjà réservé la table.', exEn: 'Leave it, I\'ve got it: I already booked the table.' }],
  ['Et si, malgré toute cette préparation,', 'malgré', 'malgré', { tag: 'connecteur', word: 'malgré', ipa: '/mal.ɡʁe/', mean: 'despite, in spite of', ex: 'Nous sommes sortis malgré la pluie.', exEn: 'We went out despite the rain.' }],
  ['Et soyez un peu indulgents', 'indulgents', 'indulgents', { tag: 'adjectif', word: 'indulgent, indulgente (avec)', ipa: '/ɛ̃.dyl.ʒɑ̃/', mean: 'lenient, easy (on someone)', ex: 'Sois indulgent avec toi-même, tu apprends encore.', exEn: 'Go easy on yourself, you\'re still learning.' }],
];
const BR = [];
for (const [s, a, b] of V) { F(s); BR.push([s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 6], place: 'papier', beats: [
    { c: 0, w: 'Mathieu,', do: 'draw', icon: 'k:verre', x: 460, y: 400, label: 'à deux mains' },
    { c: 2, w: 'sécurité.', do: 'stamp', text: 'sécurité !', x: 460, y: 650, color: '#c8553d' },
    { c: 4, w: 'poser', do: 'draw', icon: 'k:carnet', x: 1460, y: 400, label: 'mes notes' },
    { c: 6, w: 'notes.', do: 'write', text: 'un peu mouillées…', x: 1460, y: 650, size: 64, color: '#2f4d7a' },
  ] },
  { c: [8, 13], place: 'papier', beats: [
    { c: 8, w: 'Un', do: 'meter', title: 'Niveau de stress', low: 'calme', high: 'à bout', steps: [{ v: 25, text: 'un tout petit peu', c: 8, w: 'tout' }, { v: 60, text: 'présenter un épisode', c: 9, w: 'présenter' }, { v: 88, text: '… sur le stress !', c: 10, w: 'stress.' }] },
    { c: 13, w: 'immersion', do: 'stamp', text: 'immersion totale', x: 960, y: 700, color: '#4f7a4b' },
  ] },
  { c: [14, 17], place: 'papier', beats: [
    { c: 14, w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 220, mark: 'Cozy' },
    { c: 16, w: 'coin', do: 'draw', icon: 'cafe', x: 620, y: 480, label: 'un petit coin tranquille' },
    { c: 17, w: 'vrai.', do: 'stamp', text: 'le français vrai', x: 1320, y: 500, color: '#4f7a4b' },
  ] },
  { c: [23, 29], place: 'papier', beats: [
    { c: 23, w: 'Aujourd\'hui,', do: 'title', text: 'Le stress : ennemi ou ami ?', y: 190, mark: 'ami' },
    { c: 26, w: 'ennemi', do: 'draw', icon: 'x:e-angry', x: 520, y: 460, label: 'un ennemi ?' },
    { c: 28, w: 'boule', do: 'draw', icon: 'x:e-worried', x: 1400, y: 460, label: 'une boule au ventre' },
    { c: 29, w: 'juste', do: 'stamp', text: 'juste avant…', x: 1400, y: 690, color: '#c8553d' },
  ] },
  { c: [35, 37], place: 'papier', beats: [
    { c: 35, w: 'Si', do: 'note', text: 'Un mot vous échappe ?', x: 520, y: 400, rot: -3 },
    { c: 35, w: 'aucune', do: 'stamp', text: 'aucune inquiétude', x: 520, y: 640, color: '#4f7a4b' },
    { c: 36, w: 'stresser', do: 'draw', icon: 'x:e-cool', x: 1400, y: 420, label: 'pas de stress ici !' },
  ] },
  { c: [47, 55], place: 'papier', beats: [
    { c: 47, w: 'Pourquoi', do: 'title', text: 'Devenir ami avec le stress ?', y: 180, mark: 'ami' },
    { c: 49, w: 'objectif', do: 'write', text: 'ne jamais en ressentir ?', x: 520, y: 420, size: 66, color: '#c8553d' },
    { c: 50, w: 'jamais', do: 'draw', icon: 'x:no', x: 520, y: 600 },
    { c: 54, w: 'projet', do: 'heart', label: 'un projet qui te tient à cœur', x: 1400, y: 440 },
    { c: 55, w: 'rencontre', do: 'note', text: 'une rencontre attendue', x: 1400, y: 660, rot: 2 },
  ] },
  // ---------- after 2 min ----------
  { c: [59, 70], place: 'rue', tag: 'Souvenir|Mathieu, plus jeune', cast: [{ id: 'm', who: 'mat', x: 640, outfit: '#7a8fb0' }], beats: [
    { c: 59, w: 'Quand', do: 'face', on: 'm', face: 'star' },
    { c: 61, w: 'tôt.', do: 'walk', on: 'm', to: 900, d: 2.2 },
    { c: 63, w: 'quarante', do: 'count', labels: ['10 min', '20 min', '30 min', '40 min'], x: 1450, y: 260, d: 2 },
    { c: 65, w: 'tour', do: 'walk', on: 'm', to: 560, d: 3 },
    { c: 67, w: 'ouverture', do: 'note', text: 'les horaires de tous les commerces', x: 1450, y: 520, rot: 2 },
    { c: 70, w: 'terrible.', do: 'face', on: 'm', face: 'tired' },
  ] },
  { c: [100, 108], place: 'papier', beats: [
    { c: 100, w: 'Il', do: 'spotlight', icon: 'x:e-worried', eyes: 5, title: '« Il faut absolument que je me calme. »', label: 'et s\'ils voient que je suis stressée ?', labelAt: { c: 107, w: 'peur' } },
  ] },
  { c: [111, 117], place: 'papier', beats: [
    { c: 111, w: 'Comme', do: 'spiral', title: 'Le stress du stress', steps: [{ text: 'je rougis', c: 111, w: 'rougit.' }, { text: 'je m\'en rends compte', c: 112, w: 'rend' }, { text: 'j\'ai honte', c: 113, w: 'honte' }, { text: 'je rougis encore plus', c: 114, w: 'encore' }], label: 'une deuxième difficulté', labelAt: { c: 116, w: 'deuxième' } },
  ] },
  { c: [133, 148], place: 'papier', tag: 'Mardi dernier|la présentation de Léa', beats: [
    { c: 133, w: 'vérifié', do: 'draw', icon: 'x:laptop', x: 480, y: 400, label: 'les premières diapositives' },
    { c: 138, w: 'cacher', do: 'stamp', text: 'plus besoin de le cacher', x: 760, y: 640, color: '#4f7a4b' },
    { c: 146, w: 'oublié', do: 'note', text: 'une phrase oubliée au début…', x: 1440, y: 400, rot: 2 },
    { c: 148, w: 'Personne', do: 'stamp', text: 'personne ne l\'a remarqué ✓', x: 1440, y: 640, color: '#4f7a4b' },
  ] },
  { c: [194, 203], place: 'papier', tag: 'Il y a quelque temps|Mathieu et l\'association', beats: [
    { c: 194, w: 'appelé.', do: 'call', who: 'un bénévole', initial: 'B', x: 470, y: 420 },
    { c: 196, w: 'code', do: 'draw', icon: 'k:placard', x: 1450, y: 330, label: 'le code du placard ?' },
    { c: 199, w: 'neuf', do: 'clock', x: 1450, y: 600, d: 2.5, turns: 1 },
    { c: 201, w: 'quarante-deux.', do: 'flap', lines: ['8 H 42'], x: 960, y: 700 },
  ] },
  { c: [212, 231], place: 'papier', beats: [
    { c: 212, w: 'participants', do: 'shrink', title: 'Un film complet à 8 h 42', problem: 'la catastrophe', items: [{ text: 'les participants arrivent', c: 212, w: 'participants' }, { text: 'pas de chaises', c: 213, w: 'chaises' }, { text: 'l\'événement annulé', c: 214, w: 'annulé,' }, { text: 'la honte…', c: 214, w: 'honte' }], ask: { text: '« Qu\'est-ce qui nous manque ? »', c: 225, w: 'manque' }, real: { text: 'un code', icon: 'k:placard', c: 227, w: 'code.' }, realLabel: 'quatre chiffres' },
  ] },
  { c: [292, 295], place: 'papier', tag: 'Une amie de Léa|une période chargée', beats: [
    { c: 292, w: 'Tous', do: 'swarm', title: 'Tous les jours', center: { icon: 'x:e-tired', label: 'une amie' }, items: [{ icon: 'x:question', text: 'des décisions', c: 293, w: 'décisions,' }, { icon: 'x:mail', text: 'des messages', c: 294, w: 'messages,' }, { icon: 'x:calendar', text: 'des rendez-vous', c: 295, w: 'rendez-vous.' }] },
  ] },
  { c: [297, 300], place: 'papier', beats: [
    { c: 297, w: 'soir,', do: 'call', who: 'quelqu\'un', initial: '?', sub: 'encore un appel…', acceptAt: { c: 300, w: 'quelque' }, x: 520, y: 420 },
    { c: 299, w: 'peur', do: 'note', text: '« … encore quelque chose ? »', x: 1400, y: 420, rot: 2 },
  ] },
  { c: [312, 321], place: 'papier', beats: [
    { c: 312, w: 'besoin', do: 'load', title: 'Ce qu\'elle devait porter', items: [{ text: 'le travail', c: 312, w: 'besoin' }, { text: 'son père', c: 313, w: 'réduire' }, { text: 'les messages', c: 313, w: 'porter.' }, { text: 'les rendez-vous', c: 316, w: 'gérer,' }, { text: 'la semaine suivante…', c: 318, w: 'semaine' }], shareAt: { c: 320, w: 'expliqué' }, share: [{ text: 'sa famille', icon: 'famille' }, { text: 'ses proches', icon: 'amis' }], endText: 'les tâches réparties ✓' },
  ] },
  { c: [404, 409], place: 'papier', beats: [
    { c: 404, w: 'imagine', do: 'spotlight', icon: 'x:e-worried', eyes: 4, dimAt: { c: 407, w: 'pendant' }, others: [{ text: 'Qu\'est-ce que je vais dire ?', c: 408, w: 'demandent' }, { text: 'Et moi ?', c: 409, w: 'eux-mêmes.' }] },
  ] },
  { c: [435, 438], place: 'papier', beats: [
    { c: 435, w: 'Oui.', do: 'breathe', title: 'Respirer tranquillement', inText: 'on inspire…', outText: 'on expire…' },
  ] },
  { c: [446, 450], place: 'papier', tag: 'Après la réunion|Léa, dans la cuisine', beats: [
    { c: 446, w: 'Après', do: 'rewind', quote: 'Quelles questions on m\'a posées ?', stress: 'posées', replays: [{ stress: 'on', c: 449, w: 'repensais' }, { stress: 'Quelles', c: 450, w: 'questions' }] },
  ] },
  { c: [454, 457], place: 'papier', beats: [
    { c: 454, w: 'vingt', do: 'clock', x: 520, y: 400, d: 2.5, turns: 1 },
    { c: 454, w: 'vingt', do: 'write', text: '20 h : de meilleures réponses…', x: 1350, y: 380, size: 62, color: '#2f4d7a' },
    { c: 457, w: 'onze', do: 'stamp', text: 'à des questions de 11 h !', x: 1350, y: 620, color: '#c8553d' },
  ] },
  { c: [473, 479], place: 'papier', beats: [
    { c: 473, w: 'promenade', do: 'unplug', title: 'Dix minutes sans messages', pings: [{ text: 'un message', icon: 'x:mail', c: 474, w: 'laisser' }, { text: 'une notification', icon: 'x:bell', c: 476, w: 'téléphone' }], pullAt: { c: 478, w: 'consulter' }, after: { icon: 'nature', text: 'ma petite promenade du soir', c: 479, w: 'dix' } },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
