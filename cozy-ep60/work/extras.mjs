// en1.src + extras (direct chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep60/): sh work/rebuild.sh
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
  // emotes (combine.mjs keeps ≥ 30 s between two of the same character)
  [11, 'e=gene'], [10, 'e=rire'], [27, 'e=gene'], [38, 'e=rire'], [55, 'e=rire'], [59, 'e=surpris'], [100, 'e=rire'], [104, 'e=surpris'], [110, 'e=triste'], [134, 'e=rire'],
  [135, 'e=rire'], [143, 'e=surpris'], [154, 'e=question'], [169, 'e=coeur'], [189, 'e=rire'], [208, 'e=rire'], [218, 'e=surpris'], [226, 'e=rire'], [237, 'e=rire'],
  [248, 'e=gene'], [268, 'e=question'], [276, 'e=coeur'], [283, 'e=surpris'], [297, 'e=triste'], [310, 'e=gene'], [332, 'e=surpris'], [355, 'e=question'], [365, 'e=rire'],
  [368, 'e=rire'], [389, 'e=surpris'], [401, 'e=surpris'], [408, 'e=gene'], [429, 'e=question'], [435, 'e=gene'], [450, 'e=question'], [460, 'e=rire'], [465, 'e=coeur'],
  [481, 'e=gene'], [494, 'e=coeur'], [500, 'e=rire'], [522, 'e=triste'], [536, 'e=surpris'], [542, 'e=coeur'], [557, 'e=rire'],
  // illustrations
  [115, 'i=famille:les familles'], [144, 'i=lecture:la médiathèque'], [193, 'i=voiture:la mécanique'], [219, 'i=rendezvous:une réunion'], [262, "i=argent:le salaire"], [456, 'i=argent:cet argent'], [551, 'i=etudes:votre français'], [321, 'i=travail:chercher ailleurs'], [409, 'i=etudes:mes stylos'],
  // boards
  [73, J({ mode: 'precise', bg: 'carnet', vague: { q: 'Il y a souvent des heures supplémentaires ?', a: '« Ça dépend. »', note: 'la question de Léa' },
    sharp: { q: 'Mardi dernier, vous êtes rentrée chez vous à quelle heure ?', a: 'l\'heure où on prend vraiment son bus', note: 'la question de la dame' }, sharpAt: 2, vagueAt: 7, tip: 'un jour précis, une heure précise' })], [85, 'BE'],
  [238, J({ mode: 'idiom', bg: 'craie', expr: 'couper la parole (à qqn)', literal: 'to cut the speech', meaning: 'to interrupt',
    ex: 'Désolé, je t\'ai coupé la parole.', exEn: 'Sorry, I interrupted you.', meaningAt: 2 })], [244, 'BE'],
  [286, J({ mode: 'timeline', bg: 'liege', title: 'L\'histoire de son amie', items: [{ label: '6 mois', text: 'elle forme les nouveaux', at: 1 }, { label: 'le poste', text: 'elle pose sa candidature', at: 6 },
    { label: 'la réponse', text: 'quelqu\'un de l\'extérieur', at: 7 }, { label: 'vendredi', text: '« Tu peux lui expliquer ? »', at: 9 }] })], [297, 'BE'],
  [356, J({ mode: 'dodont', bg: 'craie', title: 'S\'excuser', dontHead: 'la version longue', doHead: 'la version simple', dont: [{ text: '« Ce que j\'ai voulu dire, c\'est… »', at: 1 }, { text: '« Tu as mal compris. »', at: 3 }],
    do: [{ text: '« J\'ai été dure avec toi. »', at: 5 }, { text: '« Je suis désolée. »', at: 5 }] })], [361, 'BE'],
  [417, J({ mode: 'rescue', bg: 'liege', kit: 'pour faire préciser', phrases: [{ text: 'Quand vous dites “mobilité”, vous pensez à quoi exactement ?', when: 'un mot n\'est pas clair', at: 3 },
    { text: 'Concrètement, ça change quoi pour nous ?', when: 'encore plus court', at: 6 }] })], [423, 'BE'],
  [432, J({ mode: 'fork', bg: 'carnet', title: 'Un petit regret', start: 'un atelier de poterie', other: { head: 'j\'aurais mieux fait de…', text: '… me fier à mon jugement.' },
    real: { head: 'ce que j\'ai fait', text: 'J\'ai demandé à trois copines.' }, otherAt: 1, realAt: 6, note: 'j\'aurais mieux fait de + infinitif' })], [439, 'BE'],
  [488, J({ mode: 'anatomy', bg: 'craie', title: 'Interrompre poliment', parts: [{ text: '« Je vous interromps un instant. »', role: 'j\'annonce', at: 0 }, { text: '« Il nous reste cinq minutes… »', role: 'je dis pourquoi', at: 1 },
    { text: '« Vous pouvez passer le micro, s\'il vous plaît ? »', role: 'je demande', at: 3 }] })], [492, 'BE'],
  [506, J({ mode: 'innervoice', bg: 'carnet', voice: 'Je ne suis pas fait pour ce genre de poste.', voiceLabel: 'première réaction',
    replies: [{ text: 'Pourriez-vous me dire ce qui manquait à ma candidature ?', at: 10 }, { text: 'Je demanderai à quelqu\'un de relire mon CV.', at: 13 }] })], [520, 'BE'],
  [545, J({ mode: 'starter', bg: 'liege', title: 'À vous !', starters: ['À sa place, je demanderais…'], examples: [{ lines: ['… à quelle heure on sort vraiment.'], at: 3 }] })], [549, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// [chunk, first word, last word, entry]
const V = [
  [40, 'sortent', 'lot', { tag: 'expression', word: 'sortir du lot', ipa: '/sɔʁ.tiʁ dy lo/', mean: 'to stand out from the crowd', ex: 'Son CV sort vraiment du lot.', exEn: 'Her CV really stands out.' }],
  [53, 'au', 'juste', { tag: 'expression', word: 'au juste', ipa: '/o ʒyst/', mean: 'exactly (in a question)', ex: 'Tu cherches quoi, au juste ?', exEn: 'What exactly are you looking for?' }],
  [81, 'heures', 'supplémentaires', { tag: 'nom féminin', word: 'une heure supplémentaire', ipa: '/yn œʁ sy.ple.mɑ̃.tɛʁ/', mean: 'an hour of overtime', ex: 'Elle a fait dix heures supplémentaires ce mois-ci.', exEn: 'She did ten hours of overtime this month.' }],
  [120, 'remballer', 'remballer', { tag: 'verbe', word: 'remballer', ipa: '/ʁɑ̃.ba.le/', mean: 'to pack up again', ex: 'À midi, les vendeurs remballent leurs affaires.', exEn: 'At noon, the sellers pack up their things.' }],
  [147, 'mis', 'pieds', { tag: 'expression', word: 'mettre les pieds (quelque part)', ipa: '/mɛtʁ le pje/', mean: 'to set foot (somewhere)', ex: 'Je n\'ai jamais mis les pieds en Corse.', exEn: 'I have never set foot in Corsica.' }],
  [215, 'animer', 'animer', { tag: 'verbe', word: 'animer (une réunion)', ipa: '/a.ni.me/', mean: 'to run, to lead (a meeting)', ex: 'Qui anime l\'atelier demain ?', exEn: 'Who is running the workshop tomorrow?' }],
  [241, 'me', 'engueuler', { tag: 'expression', word: 'se faire engueuler (familier)', ipa: '/sə fɛʁ ɑ̃.ɡœ.le/', mean: 'to get told off, yelled at', ex: 'Il s\'est fait engueuler par son chef.', exEn: 'He got told off by his boss.' }],
  [292, 'pose', 'candidature', { tag: 'expression', word: 'poser sa candidature', ipa: '/po.ze sa kɑ̃.di.da.tyʁ/', mean: 'to apply (for a job)', ex: 'J\'ai posé ma candidature hier.', exEn: 'I applied yesterday.' }],
  [329, 'poste', 'pourvu', { tag: 'expression', word: 'un poste pourvu', ipa: '/œ̃ pɔst puʁ.vy/', mean: 'a position that has been filled', ex: 'Trop tard, le poste est déjà pourvu.', exEn: 'Too late, the position is already filled.' }],
  [351, 'eu', 'dire', { tag: 'expression', word: 'avoir son mot à dire', ipa: '/a.vwaʁ sɔ̃ mo a diʁ/', mean: 'to have a say (in something)', ex: 'Les habitants ont leur mot à dire.', exEn: 'The residents have a say.' }],
  [370, 'permanences', 'permanences', { tag: 'nom féminin', word: 'une permanence', ipa: '/yn pɛʁ.ma.nɑ̃s/', mean: 'a drop-in session, on-duty hours', ex: 'L\'association tient une permanence le jeudi.', exEn: 'The group holds a drop-in session on Thursdays.' }],
  [414, 'd\'avoir', 'bête', { tag: 'expression', word: 'avoir l\'air bête', ipa: '/a.vwaʁ lɛʁ bɛt/', mean: 'to look stupid', ex: 'J\'ai eu l\'air bête devant tout le monde.', exEn: 'I looked stupid in front of everyone.' }],
  [433, 'fier', 'fier', { tag: 'verbe', word: 'se fier à', ipa: '/sə fje a/', mean: 'to trust, to rely on', ex: 'Ne te fie pas à la météo !', exEn: 'Don\'t rely on the weather forecast!' }],
  [507, 'fait', 'fait', { tag: 'expression', word: 'être fait(e) pour', ipa: '/ɛtʁ fɛ puʁ/', mean: 'to be cut out for, made for', ex: 'Elle est faite pour ce métier.', exEn: 'She is made for this job.' }],
];
fs.writeFileSync(dir + 'br.json', JSON.stringify(V.map(([i, a, b]) => [FR[i], a, b]), null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const dr = (c, w, icon, x, label, y = 380, o = {}) => ({ c, w, do: 'draw', icon, x, y, label, ...o });
const wr = (c, w, text, x, y, color = BLUE, size = 54) => ({ c, w, do: 'write', text, x, y, size, color });
const st = (c, w, text, x, y, color = GREEN) => ({ c, w, do: 'stamp', text, x, y, color });
const S = [
  { c: [0, 3], beats: [
    { c: 0, w: 'demain', do: 'title', text: 'Et si, demain matin…', y: 230, mark: 'demain' },
    dr(1, 'même', 'x:home', 520, 'la même vie', 430), dr(2, 'penser', 'k:cerveau', 1400, 'une autre façon de penser', 430), { c: 3, w: 'énormément', do: 'write', text: '?', x: 960, y: 480, size: 160, color: RED }] },
  { c: [5, 9], beats: [
    dr(5, 'compte', 'argent', 420, 'son compte en banque ?', 340), st(6, 'Non', 'non', 420, 620, RED), dr(7, 'relations', 'amis', 960, 'ses relations ?', 340), st(8, 'plus', 'non plus', 960, 620, RED), dr(9, 'appartement', 'x:home', 1500, 'son appartement ?', 340)] },
  { c: [13, 16], beats: [
    { c: 13, w: 'Tu', do: 'samelife', title: 'Tu gardes tout…', items: [{ text: 'ton travail', icon: 'travail', c: 13, w: 'travail' }, { text: 'ton salaire', icon: 'argent', c: 13, w: 'salaire' }, { text: 'tes problèmes', icon: 'stress', c: 14, w: 'problèmes' },
      { text: 'tes responsabilités', icon: 'k:dossier', c: 14, w: 'responsabilités' }], changeAt: { c: 16, w: 'façon' }, change: 'ta façon de penser' }] },
  { c: [22, 23], beats: [wr(22, 'C\'est', 'Je sais déjà…', 960, 300, BLUE, 84), wr(23, 'ferais', '… ce que je ferais.', 960, 480, RED, 84)] },
  { c: [28, 31], beats: [
    { c: 28, w: 'Bonjour', do: 'title', text: 'The Cozy French', y: 240, mark: 'Cozy' }, dr(30, 'coin', 'cafe', 560, 'un petit coin tranquille', 480), dr(31, 'français', 'etudes', 1360, 'le français vrai', 480)] },
  { c: [34, 37], beats: [dr(35, 'gagner', 'x:home', 520, 'gagner un appartement ?', 360), st(36, 'instant', 'perdu !', 520, 630, RED), dr(37, 'question', 'x:question', 1400, 'une question désagréable', 360)] },
  { c: [40, 42], beats: [dr(40, 'Comment', 'x:e-star', 400, 'les gens qui réussissent', 380), dr(42, 'moi', 'x:e-worried', 1500, 'moi, coincée', 430)] },
  { c: [45, 48], beats: [
    { c: 45, w: 'Retenez', do: 'icons', y: 250, items: [{ icon: 'x:pencil', label: 'bleu', c: 45, w: 'trois' }, { icon: 'x:pencil', label: 'vert', c: 45, w: 'stylos' }, { icon: 'x:pencil', label: 'rouge', c: 46 }], until: { c: 47 } },
    { c: 47, do: 'list', title: 'À la fin de l\'épisode', x: 960, y: 400, items: [{ text: 'demander des précisions', icon: 'x:question', c: 47, w: 'demander' }, { text: 'réagir à un refus', icon: 'x:mail', c: 48, w: 'réagir' }] }] },
  { c: [56, 58], beats: [wr(56, 'première', 'La première personne…', 960, 230, BLUE, 72), dr(57, 'dame', 'repas', 960, 'à la cantine d\'une école', 480)] },
  { c: [60, 65], beats: [{ c: 60, do: 'title', text: 'La mère d\'une copine', y: 200, size: 84 }, { c: 62, do: 'icons', y: 480, items: [{ icon: 'famille', label: 'ses petits-enfants', c: 62, w: 'petits-enfants' }, { icon: 'musique', label: 'deux chorales', c: 63, w: 'chorales' }, { icon: 'k:velo', label: 'quinze jours à vélo', c: 65, w: 'vélo' }] }] },
  { c: [87, 88], beats: [{ c: 87, do: 'title', text: 'Quelqu\'un qui a réussi sa vie…', y: 280, mark: 'réussi' }, wr(88, 'pensez', '… vous pensez à qui ?', 960, 520, RED, 80)] },
  { c: [92, 99], beats: [
    { c: 92, w: 'affiches', do: 'photo', src: 'mediatheque.jpg', kind: 'polaroid', x: 480, y: 370, width: 520, rot: -4, cap: 'la médiathèque' }, { c: 95, w: 'mains', do: 'write', text: 'des mains pleines de peinture', x: 1370, y: 190, size: 50, color: BLUE },
    { c: 97, w: 'six', do: 'count', labels: ['×1', '×2', '×3', '×4', '×5', '×6'], x: 1370, y: 310, d: 1.4 }, dr(98, 'pleuvait', 'pluie', 1370, 'dans des sacs-poubelle', 540)] },
  { c: [106, 109], beats: [
    { c: 106, w: 'onze', do: 'alarm', time: '10:55', x: 500, y: 330 }, wr(106, 'moins', '10 h 55 : dans la rue', 500, 660, RED, 60),
    { c: 108, w: 'payé', do: 'receipt', title: 'STATIONNEMENT', x: 1380, y: 380, lines: [{ text: 'payé jusqu\'à', v: '12 h 30', c: 109, w: 'midi' }] }] },
  { c: [111, 113], beats: [{ c: 111, do: 'steer', driver: 'moi', riders: [{ text: 'jamais assez bonne', face: 'x:e-sad', c: 113 }] }] },
  { c: [122, 125], beats: [{ c: 122, do: 'call', who: 'Une collègue', initial: 'C', x: 430, acceptAt: { c: 123, w: 'raconte' } }, wr(124, 'fallu', 'Qu\'est-ce qu\'il aurait fallu', 1270, 300, BLUE, 62), wr(125, 'idée', 'changer ?', 1270, 420, RED, 84)] },
  { c: [137, 142], beats: [{ c: 137, do: 'affiche', head: 'Ateliers de la médiathèque', word: 'GRATUIT', farAt: { c: 138, w: 'lire' }, farText: 'on peut lire « gratuit » ?', missAt: { c: 141, w: 'près' }, label: 'le mot n\'y est pas', labelAt: { c: 142, w: 'était' } }] },
  { c: [151, 158], beats: [{ c: 151, do: 'affiche', head: 'Ateliers de la médiathèque', word: 'GRATUIT', missAt: { c: 152 }, addAt: { c: 155, w: 'payer' }, lines: [{ text: 'sans payer', c: 155, w: 'payer' }, { text: 'sans réserver', c: 156, w: 'réserver' }, { text: 'sans avoir de carte', c: 156, w: 'carte' }] }] },
  { c: [163, 166], beats: [dr(164, 'gratuit', 'x:question', 420, 'le mot « gratuit »'), { c: 165, w: 'expliqué', do: 'clock', x: 1300, y: 330, d: 3, turns: 1 / 3 }, wr(166, 'vingt', '20 minutes d\'explications', 1300, 600, RED, 58)] },
  { c: [170, 172], beats: [{ c: 170, w: 'choix', do: 'vs', left: { icon: 'soleil', label: 'profiter du moment' }, right: { icon: 'x:flag', label: 'préparer la suite' } }] },
  { c: [176, 183], beats: [dr(176, 'mardi', 'cafe', 420, 'un bar près du canal', 340), wr(178, 'sept', '18 h 50…', 960, 330, RED, 90), { c: 181, w: 'vélos', do: 'photo', src: 'roue-velo.jpg', kind: 'polaroid', x: 1470, y: 370, width: 460, rot: 4, cap: 'réparer des vélos' }] },
  { c: [187, 188], beats: [{ c: 187, do: 'title', text: '« Allez, pour une fois…', y: 280 }, wr(188, 'peux', '… tu peux bien rester ! »', 960, 520, RED, 84)] },
  { c: [198, 201], place: 'books:rueNuit', cast: [{ id: 'm', who: 'mat', x: 480 }], beats: [{ c: 198, do: 'face', on: 'm', face: 'normal' }, { c: 200, w: 'séparer', do: 'heart', x: 880, y: 190, broken: true }, { c: 201, w: 'voulait', do: 'write', text: 'il ne voulait pas rentrer', x: 900, y: 350, size: 52, color: '#fff6d6' }] },
  { c: [204, 212], beats: [{ c: 204, do: 'paralleles', title: 'Tous les mardis', n: 5, every: .45, rows: [{ name: 'Paul', sub: 'décidé en septembre', icon: 'k:velo', c: 209, w: 'Paul', end: 'de la mécanique', endAt: { c: 210, w: 'mécanique' } },
    { name: 'moi', sub: 'décidé à 18 h', icon: 'repas', c: 205, end: 'des frites à 22 h 30', endAt: { c: 207, w: 'frites' } }], label: '… avec six personnes qui ont soif', labelAt: { c: 212, w: 'six' } }] },
  { c: [214, 217], beats: [dr(215, 'à', 'x:microphone', 400, 'les réunions publiques'), dr(217, 'habitants', 'famille', 1520, 'les habitants du quartier', 420)] },
  { c: [224, 228], beats: [{ c: 224, do: 'chat', title: 'La réunion de février', x: 560, msgs: [{ text: 'Qui est intéressé pour animer la réunion ?', me: true, c: 224, w: 'mail' }] }, wr(227, 'matins', 'tous les matins…', 1400, 260, BLUE, 62), { c: 227, w: 'matins', do: 'calendar', labels: ['LUN', 'MAR', 'MER', 'JEU', 'VEN'], x: 1400, y: 480, d: 2.4 }] },
  { c: [233, 236], beats: [{ c: 233, do: 'micro', title: '« Je serai très bref »', blah: [{ text: 'Je serai très bref…', c: 234, w: 'Je' }, { text: '(on rentre chez soi…)', c: 236, w: 'rentrer' }, { text: '(on dîne…)', c: 236, w: 'dîner' }] }] },
  { c: [254, 258], beats: [wr(254, 'mère', 'Ma mère, à une époque…', 960, 200, BLUE, 66), { c: 258, w: 'heure', do: 'quote', text: 'À l\'heure où on me laissera partir.', mark: 'laissera', x: 960, y: 450 }] },
  { c: [269, 272], beats: [{ c: 269, do: 'vs', left: { icon: 'x:e-star', label: 'réussir' }, right: { icon: 'k:cerveau', label: 'mieux penser' }, mid: '≠' }] },
  { c: [299, 302], beats: [{ c: 299, do: 'rewind', quote: 'Un truc de travers ?', x: 960, title: 'Chaque fois qu\'on se voyait', replays: [{ stress: 'truc', c: 300, w: 'entretien' }, { stress: 'travers', c: 301 }, { stress: 'truc', c: 302 }] }] },
  { c: [308, 310], beats: [{ c: 309, w: 'Qu\'est-ce', do: 'quote', text: 'Qu\'est-ce que j\'aurais dû faire de plus ?', mark: 'plus', x: 960, y: 330 }] },
  { c: [314, 319], beats: [{ c: 315, do: 'draw', icon: 'k:etoile', x: 420, y: 360, label: 'ma valeur' }, { c: 316, w: 'croire', do: 'draw', icon: 'k:clef', x: 1500, y: 360, label: 'croire en moi' }, wr(319, 'eux', 'C\'est encore eux qui décident.', 960, 640, RED, 64)] },
  { c: [333, 341], beats: [{ c: 333, do: 'attente', title: 'Lundi matin', page: 'plannings ?', waitAt: { c: 336 }, d: 4, dateAt: { c: 339, w: 'mois' }, date: 'fin du mois ✓', label: '… et sa pause déjeuner !', labelAt: { c: 340, w: 'pause' } }] },
  { c: [346, 349], beats: [dr(347, 'spectaculaire', 'k:etoile', 480, 'un truc spectaculaire ?'), { c: 348, w: 'récupéré', do: 'calendar', labels: ['LUN', 'MAR', 'MER', 'JEU', 'VEN'], x: 1400, y: 330, d: 2.5 }, wr(349, 'cinq', 'ses midis : ×5 par semaine', 1360, 590, GREEN, 58)] },
  { c: [363, 365], beats: [{ c: 363, do: 'write', text: '« Oui, t\'as été pénible. »', x: 1330, y: 330, size: 60, color: RED }, { c: 364, w: 'corbeille', do: 'photo', src: 'corbeille-pain.jpg', kind: 'polaroid', x: 520, y: 380, width: 540, rot: -3, cap: 'la corbeille de pain' }, st(365, 'signe', 'bon signe !', 1330, 540)] },
  { c: [373, 382], beats: [{ c: 373, do: 'quiproquo', word: '« la mobilité des équipes »', groups: [{ text: 'se déplacer', icon: 'x:arrow', c: 377, w: 'déplacer' }, { text: 'louer un minibus', icon: 'k:bus', c: 379, w: 'louer' }, { text: 'changer de collègues', icon: 'amis', c: 382, w: 'changer' }] }] },
  { c: [386, 393], beats: [{ c: 386, do: 'stylos', title: 'Des notes très sérieuses', text: 'Mobilité des équipes', writeAt: { c: 388 }, underAt: { c: 390, w: 'souligné' }, tinyAt: { c: 391, w: 'point' }, tinyLabel: 'un tout petit « ? »', foundAt: { c: 393, w: 'retrouver' } }] },
  { c: [396, 400], beats: [{ c: 396, do: 'quiproquo', word: '« Concrètement, qu\'est-ce qui bouge ? »', groups: [{ text: 'les gens', icon: 'amis', c: 398, w: 'gens' }, { text: 'les horaires', icon: 'temps', c: 398, w: 'horaires' }, { text: 'les tables', icon: 'k:table', c: 398, w: 'tables' }], realAt: { c: 400, w: 'tables' }, real: 2 }] },
  { c: [402, 405], beats: [{ c: 402, w: 'tables', do: 'photo', src: 'table-pliante.jpg', kind: 'polaroid', x: 520, y: 380, width: 560, rot: -3, cap: 'une table pliante' }, dr(405, 'voiture', 'voiture', 1400, 'ça doit rentrer !')] },
  { c: [441, 444], beats: [{ c: 441, do: 'chat', title: 'Les trois copines', x: 960, msgs: [{ text: 'C\'est cher.', who: '1', c: 441, w: 'cher' }, { text: 'Deux heures, c\'est trop court.', who: '2', c: 442, w: 'heures' }, { text: '▶ Fabriquer des bols à la maison', who: '3', c: 443, w: 'vidéo' }] }] },
  { c: [447, 451], beats: [{ c: 447, do: 'photo', src: 'atelier-poterie.jpg', kind: 'polaroid', x: 560, y: 380, width: 560, rot: -3, cap: 'j\'avais envie d\'y aller' }, dr(449, 'informée', 'x:info', 1400, 'très bien informée', 300), st(451, 'toujours', '0 poterie', 1400, 600, RED)] },
  { c: [463, 465], beats: [wr(463, 'envie', '« J\'ai envie de faire de la poterie. »', 960, 200, BLUE, 62), dr(465, 'super', 'k:bol', 960, 'un bol pour Mathieu', 460)] },
  { c: [470, 480], beats: [{ c: 470, do: 'micro', title: 'Premier essai', blah: [{ text: 'Je serai très brève.', c: 470, w: 'je' }, { text: 'Le stationnement…', c: 471, w: 'stationnement' }, { text: 'mon beau-frère…', c: 473, w: 'beau-frère' }, { text: 'en 92, avec le chien…', c: 476 }],
    cut: '« Vous parlez depuis beaucoup trop longtemps. »', cutAt: { c: 479, w: 'parlez' }, cutOk: false, cutMarkAt: { c: 480, w: 'dérange' } }] },
  { c: [483, 485], beats: [{ c: 483, do: 'micro', title: 'Le micro !', passAt: { c: 485, w: 'passes' }, passText: 'au monsieur derrière' }] },
  { c: [497, 498], beats: [{ c: 497, do: 'vs', left: { icon: 'x:microphone', label: 'demander le micro' }, right: { icon: 'x:e-angry', label: 'critiquer la personne' } }] },
  { c: [527, 532], beats: [{ c: 527, do: 'crossing', from: { text: 'me demander', icon: 'x:question' }, to: { text: 'essayer', icon: 'x:microphone' }, hesitate: [{ text: 'suis-je capable ?', c: 528, w: 'savoir' }], crossAt: { c: 531 }, crossText: 'une vraie réponse' }] },
  { c: [534, 535], beats: [{ c: 534, do: 'chat', title: 'Ma collègue', x: 960, msgs: [{ text: 'Salut, ça te dirait qu\'on anime la réunion ensemble ?', me: true, c: 534 }, { text: 'Je pourrais m\'occuper des questions du public.', me: true, c: 535 }] }] },
  { c: [554, 555], beats: [{ c: 554, do: 'notif', title: 'Ma collègue', text: 'Tu es libre mardi à 18 h ?', time: '20:15', buzz: 1, flipAt: { c: 554, w: 'demande' }, x: 960 }] },
].map(s => ({ place: 'papier', ...s }));
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
