// en1.src + extras (chunk numbers of chunks3.txt) → en.txt, br.json, vocab.full.json, stories.json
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

// ---------- extras: [chunk, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  [3, 'e=surpris'],
  [67, 'e=rire r=rire'],
  [73, 'i=telephone:cet appel'],
  [82, 'e=gene r=rire'],
  [89, 'i=musique:la radio'],
  [94, 'e=triste'],
  [100, 'e=gene'],
  [105, 'e=rire'],
  [113, 'i=repas:un bol'],
  [114, 'r=rire'],
  [119, J({ mode: 'word', bg: 'liege', note: '= revenir sans cesse à « pourquoi moi ? »' })], [122, 'BE'],
  [139, 'e=idee'],
  [152, 'e=idee'],
  [164, J({ mode: 'fill', bg: 'carnet', sentence: 'Aujourd\'hui, je n\'ai pas trouvé mes ___.', answer: 'mots', hint: 'trouver ses mots', en: 'Today, I couldn\'t find my words.', reveal: 1 })], [169, 'BE'],
  [175, 'i=travail:au bureau'],
  [179, 'e=question'],
  [185, 'r=rire'],
  [192, 'e=surpris'],
  [200, 'e=idee'],
  [224, 'i=voiture:au volant'],
  [243, 'e=question'],
  [252, 'i=voyage:le métro'],
  [257, J({ mode: 'dodont', bg: 'carnet', title: 'Quand on parle trop vite', do: [{ text: '« Tu peux parler plus lentement ? »', at: 1 }, { text: 'demander de l\'aide', at: 6 }], dont: [{ text: 'faire semblant d\'avoir compris', at: 7 }, { text: 'klaxonner', at: 8 }] })], [266, 'BE'],
  [270, 'i=courses:ma boulangerie'],
  [275, 'e=surpris'],
  [276, 'e=rire'],
  [313, 'e=rire r=rire'],
  [317, 'i=rendezvous:ton agenda'],
  [354, J({ mode: 'steps', bg: 'carnet', title: 'Dire non poliment', items: [{ text: '« Je regarde et je te redis »', at: 0 }, { text: '« Merci d\'avoir pensé à moi… »', at: 2 }, { text: '« J\'ai répondu trop vite »', at: 5 }] })], [360, 'BE'],
  [362, 'e=coeur'],
  [366, 'i=amis:un dîner entre amis'],
  [372, 'e=gene'],
  [397, 'i=musique:une chanson'],
  [410, 'e=coeur'],
  [416, 'i=repas:du pain brûlé'],
  [417, 'e=surpris'],
  [444, 'e=rire'],
  [450, J({ mode: 'mistake', bg: 'craie', wrong: 'J\'attends devant gare.', right: 'J\'attends devant la gare.', rightAt: 5, note: 'on apprend le mot avec son article' })], [455, 'BE'],
  [458, 'e=rire r=rire'],
  [462, 'i=repas:une pizza'],
  [468, 'e=gene'],
  [507, J({ mode: 'word', bg: 'liege', note: '= garder un goût désagréable après coup' })], [511, 'BE'],
  [558, J({ mode: 'quiz', bg: 'craie', q: '« Retenter sa chance », c\'est…', options: ['réessayer', 'abandonner', 'avoir de la chance'], answer: 0, reveal: 1, explain: '… et parfois autrement !' })], [564, 'BE'],
  [589, 'e=coeur'],
  [591, 'i=travail:le travail'],
  [618, 'e=coeur'],
  [624, 'i=etudes:une leçon de français'],
  [642, 'e=rire'],
  [645, J({ mode: 'conjug', bg: 'carnet', verb: 's\'accommoder (de)', tense: 'présent', rows: [['je', 'm\'accommod|e'], ['tu', 't\'accommod|es'], ['il / elle', 's\'accommod|e'], ['nous', 'nous accommod|ons'], ['vous', 'vous accommod|ez'], ['ils / elles', 's\'accommod|ent']]})], [648, 'BE'],
  [652, 'i=argent:un salaire'],
  [653, 'e=idee'],
  [664, J({ mode: 'truefalse', bg: 'craie', q: 'Un retour constructif t\'aide à améliorer la suite.', answer: true, reveal: 2, explain: 'Il te donne une manière de travailler.' })], [668, 'BE'],
  [672, 'r=rire'],
  [684, 'e=rire'],
  [685, 'i=sport:la salle de sport'],
  [692, 'e=rire'],
  [716, 'r=rire'],
  [724, 'e=coeur'],
  [762, 'e=coeur r=coeur'],
  [766, 'i=voyage:le métro'],
  [784, 'e=rire r=rire'],
  [788, 'i=repas:les restes'],
  [806, 'i=travail:l\'entretien'],
  [813, J({ mode: 'match', bg: 'liege', pairs: [['découragé', 'discouraged'], ['réticent', 'reluctant'], ['s\'accommoder de', 'to make do with'], ['garder son sang-froid', 'to keep one\'s cool'], ['constructif', 'constructive']], reveal: 7 })], [820, 'BE'],
  [843, J({ mode: 'transform', bg: 'craie', title: 'Dis-le mieux', from: '*J\'ai dit ça sans réfléchir.*', to: '*C\'est sorti tout seul.*', fromTag: 'simple', toTag: 'naturel', label: 'plus naturel', en: 'It just came out.', changeAt: 2 })], [853, 'BE'],
  [858, J({ mode: 'idiom', bg: 'liege', expr: 'croiser les doigts', literal: 'to cross the fingers', meaning: 'to hope it goes well', ex: 'Je croise les doigts pour ton entretien !', exEn: 'Fingers crossed for your interview!', meaningAt: 3 })], [865, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// ---------- vocab: [chunk text, first token, last token, entry] ----------
cur = 0;
const V = [
  ['« s\'apitoyer sur son sort »,', 's\'apitoyer', 'sort', { tag: 'expression', word: 's\'apitoyer sur son sort', ipa: '/sa.pi.twa.je syʁ sɔ̃ sɔʁ/', mean: 'to feel sorry for yourself', ex: 'Arrête de t\'apitoyer sur ton sort et viens marcher.', exEn: 'Stop feeling sorry for yourself and come for a walk.' }],
  ['Si tu te sens découragé en français', 'découragé', 'découragé', { tag: 'adjectif', word: 'découragé, découragée', ipa: '/de.ku.ʁa.ʒe/', mean: 'discouraged, disheartened', ex: 'Après trois essais, il était un peu découragé.', exEn: 'After three tries, he was a little discouraged.' }],
  ['J\'ai hoché la tête', 'hoché', 'tête', { tag: 'expression', word: 'hocher la tête', ipa: '/ɔ.ʃe la tɛt/', mean: 'to nod', ex: 'Elle a hoché la tête sans rien dire.', exEn: 'She nodded without saying anything.' }],
  ['dans les embouteillages, tu t\'en souviens ?', 'les', 'embouteillages', { tag: 'nom masculin', word: 'les embouteillages', ipa: '/le.z‿ɑ̃.bu.tɛ.jaʒ/', mean: 'traffic jams', ex: 'Le vendredi soir, il y a toujours des embouteillages.', exEn: 'On Friday evenings, there are always traffic jams.' }],
  ['Derrière moi, un type klaxonnait', 'klaxonnait', 'klaxonnait', { tag: 'verbe', word: 'klaxonner', ipa: '/klak.sɔ.ne/', mean: 'to honk (a car horn)', ex: 'Inutile de klaxonner, personne n\'avance.', exEn: 'No point honking, nobody is moving.' }],
  ['Tu t\'es senti personnellement trahi', 'trahi', 'trahi', { tag: 'verbe', word: 'trahir', ipa: '/tʁa.iʁ/', mean: 'to betray', ex: 'Il s\'est senti trahi par son meilleur ami.', exEn: 'He felt betrayed by his best friend.' }],
  ['Tu étais réticent, c\'est-à-dire', 'réticent', 'réticent', { tag: 'adjectif', word: 'réticent, réticente', ipa: '/ʁe.ti.sɑ̃/', mean: 'reluctant, hesitant', ex: 'Elle était réticente à changer de travail.', exEn: 'She was reluctant to change jobs.' }],
  ['et j\'ai coupé la parole à une amie', 'coupé', 'parole', { tag: 'expression', word: 'couper la parole (à qqn)', ipa: '/ku.pe la pa.ʁɔl/', mean: 'to interrupt (someone)', ex: 'Pardon, je t\'ai coupé la parole. Continue !', exEn: 'Sorry, I interrupted you. Go on!' }],
  ['sur la longueur du générique.', 'générique', 'générique', { tag: 'nom masculin', word: 'le générique', ipa: '/lə ʒe.ne.ʁik/', mean: 'the (film) credits', ex: 'On est partis avant la fin du générique.', exEn: 'We left before the end of the credits.' }],
  ['j\'ai raclé le noir au-dessus de l\'évier,', 'raclé', 'raclé', { tag: 'verbe', word: 'racler', ipa: '/ʁa.kle/', mean: 'to scrape', ex: 'Il racle le fond de la casserole avec une cuillère.', exEn: 'He scrapes the bottom of the pan with a spoon.' }],
  ['et j\'ai eu une petite piqûre d\'envie,', 'piqûre', 'd\'envie', { tag: 'expression', word: 'une piqûre d\'envie', ipa: '/yn pi.kyʁ dɑ̃.vi/', mean: 'a pang (sting) of envy', ex: 'En voyant ses photos de vacances, j\'ai senti une piqûre d\'envie.', exEn: 'Seeing her holiday photos, I felt a pang of envy.' }],
  ['L\'amertume, c\'est quand on entretient', 'L\'amertume', 'L\'amertume', { tag: 'nom féminin', word: 'l\'amertume', ipa: '/la.mɛʁ.tym/', mean: 'bitterness', ex: 'Il parle de son ancien travail sans amertume.', exEn: 'He talks about his old job without bitterness.' }],
  ['Et quand tu as retenté ta chance,', 'retenté', 'chance', { tag: 'expression', word: 'retenter sa chance', ipa: '/ʁə.tɑ̃.te sa ʃɑ̃s/', mean: 'to try your luck again', ex: 'Elle a raté l\'examen, mais elle retente sa chance en juin.', exEn: 'She failed the exam, but she\'s trying again in June.' }],
  ['Tu as réussi à t\'accommoder de ce changement', 't\'accommoder', 'de', { tag: 'verbe', word: 's\'accommoder de', ipa: '/sa.kɔ.mɔ.de də/', mean: 'to make do with, to put up with', ex: 'On s\'accommode d\'un petit appartement pour l\'instant.', exEn: 'We\'re making do with a small flat for now.' }],
  ['J\'étais toujours essoufflé à la sortie', 'essoufflé', 'essoufflé', { tag: 'adjectif', word: 'essoufflé, essoufflée', ipa: '/e.su.fle/', mean: 'out of breath', ex: 'Il est arrivé essoufflé après avoir couru.', exEn: 'He arrived out of breath after running.' }],
];
const BR = [];
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories (chunk numbers) ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 5], place: 'papier', beats: [
    { c: 0, w: 'Mon', do: 'chat', x: 620, y: 400, title: 'Un mardi matin', msgs: [{ text: 'Malgré la qualité de votre candidature…', who: 'Recrutement', c: 2, w: 'mail' }, { text: 'J\'ai eu le poste !', who: 'mon meilleur ami', c: 5, w: 'écrit' }] },
    { c: 2, w: 'refus', do: 'stamp', text: 'refus', x: 1400, y: 420, color: '#c8553d' },
  ] },
  { c: [7, 12], place: 'papier', beats: [
    { c: 7, w: 'Tu', do: 'draft', y: 410, to: 'mon meilleur ami', msgs: [{ who: 'lui', text: 'J\'ai eu le poste !' }], text: 'C\'est génial !!!', typeAt: { c: 12, w: 'tapé' } },
  ] },
  { c: [15, 17], place: 'papier', beats: [
    { c: 15, w: 'Le', do: 'cards', items: [{ text: '!', sub: 'sincère', c: 15, w: 'premier' }, { text: '!', sub: 'pour éviter…', c: 16, w: 'deux' }, { text: '!', sub: '… « ça va ? »', c: 17, w: 'demande' }] },
  ] },
  { c: [21, 25], place: 'papier', beats: [
    { c: 21, w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'La force mentale', y: 290, mark: 'Cozy' },
    { c: 25, w: 'Mathieu', do: 'write', text: 'Léa & Mathieu', x: 960, y: 600, size: 110, color: '#b8552a' },
  ] },
  { c: [27, 30], place: 'papier', beats: [
    { c: 27, w: 'Installe-toi', do: 'icons', y: 380, items: [{ icon: 'voyage', label: 'dans le métro', c: 28, w: 'métro' }, { icon: 'x:home', label: 'dans ton salon', c: 29, w: 'salon' }, { icon: 'cafe', label: 'à la boulangerie', c: 29, w: 'boulangerie' }] },
  ] },
  { c: [33, 39], place: 'papier', beats: [
    { c: 33, w: 'sur', do: 'title', text: '12 choses', sub: 'que les personnes mentalement fortes ne font pas', y: 260, mark: '12' },
    { c: 38, w: 'imprévu', do: 'icons', y: 600, items: [{ icon: 'pluie', label: 'un imprévu', c: 38, w: 'imprévu' }, { icon: 'b:question', label: 'réessayer ?', c: 39, w: 'réessayer' }] },
  ] },
  { c: [51, 58], place: 'papier', beats: [
    { c: 51, w: 'Sauf', do: 'call', x: 620, y: 400, who: 'mon meilleur ami', icon: 'amis', acceptAt: { c: 56, w: 'abord' } },
    { c: 57, w: 'toi', do: 'write', text: '« Et toi ? »', x: 1350, y: 420, size: 90, color: '#2f4d7a' },
  ] },
  { c: [62, 66], place: 'papier', beats: [
    { c: 62, w: 'avais', do: 'icons', y: 360, items: [{ icon: 'x:smartphone', label: 'le téléphone', c: 62, w: 'téléphone' }, { icon: 'x:laptop', label: 'l\'ordinateur', c: 63, w: 'ordinateur' }, { icon: 'x:smartphone', label: 'encore le téléphone', c: 64, w: 'dernière' }] },
    { c: 66, w: 'opinions', do: 'stamp', text: 'vérifié ×3', x: 960, y: 640 },
  ] },
  // ---------- after 2 min: one per anecdote ----------
  { c: [107, 111], place: 'papier', tag: 'Léa|ce matin-là', beats: [
    { c: 107, w: 'Je', do: 'icons', y: 400, items: [{ icon: 'cafe', label: 'le café refroidit', c: 108, w: 'refroidir' }, { icon: 'k:bol', label: 'des cornflakes', c: 110, w: 'cornflakes' }, { icon: 'x:e-angry', label: 'la vie est injuste', c: 111, w: 'injuste' }] },
  ] },
  { c: [125, 129], place: 'papier', beats: [
    { c: 125, w: 'Jusqu', do: 'feed', title: 'Mes anciens collègues', posts: [{ icon: 'travail', text: 'Promue !', likes: 48, c: 127, w: 'photos' }, { icon: 'x:e-star', text: 'Nouveau poste', likes: 63, c: 128, w: 'promotion' }, { icon: 'travail', text: 'Promotion !', likes: 91, c: 128, w: 'preuve' }], me: { text: 'moi… en retard ?', c: 129, w: 'retard' } },
  ] },
  { c: [133, 146], place: 'papier', beats: [
    { c: 133, w: 'Quand', do: 'chat', x: 640, y: 400, title: 'Maman', msgs: [{ text: 'Tu as pris un café ?', who: 'Maman', c: 134, w: 'café' }, { text: 'J\'ai eu une mauvaise nouvelle.', me: true, c: 141, w: 'mauvaise' }, { text: 'Je te raconte en marchant ?', me: true, c: 142, w: 'marchant' }] },
    { c: 143, w: 'tour', do: 'write', text: 'le tour du quartier', x: 1400, y: 360, size: 64, color: '#4f7a4b' },
    { c: 145, w: 'préparer', do: 'write', text: '… et le dîner', x: 1400, y: 520, size: 64, color: '#b8552a' },
  ] },
  { c: [153, 161], place: 'papier', beats: [
    { c: 153, w: 'Tu', do: 'tent', y: 400, title: 'Ne pas planter sa tente', steps: [{ text: 'une pensée…', c: 155, w: 'pensée' }, { text: '… toujours au même endroit', c: 156, w: 'endroit' }, { text: 'triste un après-midi…', c: 159, w: 'après-midi' }, { text: '… ou y vivre ?', c: 161, w: 'vivre' }] },
  ] },
  { c: [183, 191], place: 'papier', tag: 'Mathieu|au bureau', beats: [
    { c: 183, w: 'et', do: 'flow', y: 400, items: [{ text: '« un peu brouillon »', icon: 'x:e-sad', c: 183, w: 'café' }, { text: 'pas de tasse !', icon: 'cafe', c: 189, w: 'tasse' }, { text: 'journée ratée', icon: 'pluie', c: 191, w: 'ratée' }] },
  ] },
  { c: [205, 216], place: 'papier', beats: [
    { c: 205, w: 'Oui', do: 'remote', y: 410, title: 'La télécommande de mon humeur', holder: 'un collègue', channels: [{ text: 'bonne matinée', icon: 'soleil', c: 205, w: 'jusque' }, { text: '« un peu brouillon »', icon: 'pluie', c: 207, w: 'commentaire' }, { text: 'journée ratée', icon: 'x:e-sad', c: 209, w: 'chaîne' }], takeAt: { c: 216, w: 'poche' }, mine: { text: 'un détail à travailler', icon: 'travail' } },
  ] },
  { c: [229, 242], place: 'papier', tag: 'Mathieu|l\'autre vendredi', beats: [
    { c: 229, w: 'heure', do: 'honk', y: 400, title: 'Dans les bouchons', honks: [{ text: 'un type klaxonne', c: 231, w: 'klaxonnait' }, { text: 'je réponds', c: 232, w: 'répondais' }, { text: 'un débat à la radio', c: 234, w: 'débat' }], letAt: { c: 242, w: 'arrêté' }, exit: 'j\'arrête de surveiller les secondes' },
  ] },
  { c: [278, 296], place: 'papier', tag: 'Mathieu|à la boulangerie', beats: [
    { c: 278, w: 'La', do: 'write', text: '« des muffins cette semaine »', x: 1380, y: 620, size: 56, color: '#2f4d7a' },
    { c: 279, w: 'muffins', do: 'unveil', x: 600, y: 420, icon: 'k:gateau', size: 520, cover: 'cloche', revealAt: { c: 286, w: 'muffin' }, label: 'un muffin citron-pavot' },
    { c: 296, w: 'Bon', do: 'stamp', text: 'ça va très bien', x: 1380, y: 380, color: '#4f7a4b' },
  ] },
  { c: [319, 352], place: 'papier', beats: [
    { c: 319, w: 'Disons', do: 'seats', y: 410, title: 'Dire oui à tout', chairs: 6, guests: [{ text: 'le canapé', c: 320, w: 'canapé' }, { text: 'le déjeuner', c: 326, w: 'déjeuner' }, { text: 'le pain au levain', c: 327, w: 'pain' }, { text: 'quatre étages', c: 334, w: 'étages' }], keepAt: { c: 352, w: 'chaise' }, keepText: 'moi' },
  ] },
  { c: [378, 394], place: 'papier', beats: [
    { c: 378, w: 'Moi', do: 'rewind', y: 410, title: 'Le débat de minuit', quote: 'Le générique est trop long !', stress: 'générique', replays: [{ stress: 'trop', c: 385, w: 'excuses' }, { stress: 'long', c: 386, w: 'troisième' }], stopAt: { c: 391, w: 'dit' }, question: 'J\'aurais aimé entendre la fin.' },
  ] },
  { c: [419, 431], place: 'papier', beats: [
    { c: 419, w: 'Avec', do: 'tally', title: 'Le pain brûlé', marks: [{ c: 422, w: 'lundi', text: 'lundi : un accident' }, { c: 426, w: 'colis', text: 'mardi : un colis' }, { c: 430, w: 'couteau', text: 'encore ?' }] },
  ] },
  { c: [435, 443], place: 'papier', beats: [
    { c: 435, w: 'baissé', do: 'toaster', title: 'Le bon réglage', popAt: { c: 441, w: 'grille' }, label: 'deux minutes, et ça marche' },
  ] },
  { c: [478, 498], place: 'papier', beats: [
    { c: 478, w: 'Puis', do: 'pie', y: 410, title: 'Une seule pizza ?', slices: [{ text: 'son poste', c: 479, w: 'poste' }, { text: 'son projet', c: 480, w: 'projet' }, { text: 'son équipe', c: 485, w: 'projets' }], moreAt: { c: 496, w: 'encore' }, moreText: 'd\'autres projets à découvrir' },
  ] },
  { c: [515, 525], place: 'papier', tag: 'Léa|le soir du mail', beats: [
    { c: 515, w: 'Le', do: 'icons', y: 400, items: [{ icon: 'nature', label: 'une cabane dans les bois', c: 517, w: 'cabane' }, { icon: 'argent', label: 'encore chères', c: 522, w: 'chères' }, { icon: 'travail', label: 'un travail quand même', c: 523, w: 'travail' }] },
  ] },
  { c: [528, 555], place: 'papier', beats: [
    { c: 528, w: 'Deux', do: 'detour', y: 410, title: 'Un détour', goal: 'le poste', block: 'refus', blockAt: { c: 528, w: 'écrit' }, signs: [{ text: 'un retour', c: 529, w: 'retour' }, { text: '3 exemples', c: 540, w: 'exemples' }, { text: 'sans « on »', c: 549, w: 'cacher' }], endText: 'la route continue' },
  ] },
  { c: [567, 586], place: 'papier', beats: [
    { c: 567, w: 'Moi', do: 'hum', y: 400, title: 'Trois conversations', icon: 'x:laptop', source: 'la télé, la vidéo, les réseaux', text: 'bla bla bla', stopAt: { c: 582, w: 'coupé' }, quiet: 'le calme…',
      after: [{ text: 'ranger les verres', icon: 'k:verre', c: 582, w: 'rangé' }, { text: 's\'habituer au calme', icon: 'k:tasses', c: 586, w: 'calme' }] },
  ] },
  { c: [594, 610], place: 'papier', tag: 'Léa|une heure à moi', beats: [
    { c: 594, w: 'noté', do: 'list', title: 'Mon carnet', x: 560, y: 400, items: [{ text: 'il reste du pain', c: 596, w: 'pain' }, { text: 'ce qui me fait plaisir', c: 599, w: 'plaisir' }, { text: 'écrire à une amie', c: 602, w: 'écrire' }] },
    { c: 607, w: 'écouteurs', do: 'draw', icon: 'x:headphones', x: 1420, y: 320, size: 220, label: 'sans écouteurs…' },
    { c: 610, w: 'là', do: 'write', text: 'les oiseaux étaient là', x: 1420, y: 600, size: 60, color: '#4f7a4b' },
  ] },
  { c: [628, 640], place: 'papier', tag: 'Léa|l\'atelier', beats: [
    { c: 628, w: 'Des', do: 'flow', y: 400, items: [{ text: 'cartes en couleur', icon: 'lecture', c: 628, w: 'cartes' }, { text: 'personne ne répond', icon: 'b:question', c: 637, w: 'personne' }, { text: 'la pharmacie demain', icon: 'sante', c: 640, w: 'pharmacie' }] },
  ] },
  { c: [658, 661], place: 'papier', beats: [
    { c: 658, w: 'Oui', do: 'sprout', title: 'Préparer la terre', steps: [{ text: 'la terre', c: 659, w: 'terre' }, { text: 'les cailloux', c: 660, w: 'cailloux' }, { text: 'la météo', c: 661, w: 'météo' }] },
  ] },
  { c: [678, 683], place: 'papier', beats: [
    { c: 678, w: 'Livraison', do: 'icons', y: 360, items: [{ icon: 'k:carton', label: 'livraison en 2 h', c: 678, w: 'Livraison' }, { icon: 'x:laptop', label: 'téléchargement', c: 679, w: 'téléchargement' }, { icon: 'x:smartphone', label: 'vidéo de 30 s', c: 680, w: 'vidéo' }] },
    { c: 682, w: 'affiche', do: 'write', text: 'et le progrès ?', x: 960, y: 620, size: 80, color: '#b8552a' },
  ] },
  { c: [697, 706], place: 'papier', beats: [
    { c: 697, w: 'Puis', do: 'stairs', title: 'Quatre étages', steps: [{ text: '1er', c: 698, w: 'monté' }, { text: '2e', c: 699, w: 'pause' }, { text: '3e', c: 700, w: 'troisième' }, { text: '4e !', c: 703, w: 'porte' }] },
  ] },
  { c: [708, 716], place: 'papier', beats: [
    { c: 708, w: 'est', do: 'seedling', y: 400, title: 'Les racines', steps: [{ text: 'on arrose', c: 708, w: 'arroses' }, { text: 'la même tête…', c: 710, w: 'tête' }, { text: 'les racines poussent', c: 712, w: 'racines' }], showAt: { c: 716, w: 'compte' }, showText: 'ça pousse' },
  ] },
  { c: [725, 733], place: 'papier', beats: [
    { c: 725, w: 'Et', do: 'oven', y: 410, title: 'Le gâteau', items: [{ text: 'un manuel', icon: 'lecture', c: 725, w: 'manuel' }, { text: 'une appli', icon: 'x:smartphone', c: 726, w: 'appli' }, { text: 'un beau carnet', icon: 'k:carnet', c: 726, w: 'carnet' }], bakeAt: { c: 731, w: 'ingrédients' }, waitText: 'du temps au four…', doneAt: { c: 733, w: 'four' } },
  ] },
  { c: [736, 741], place: 'papier', beats: [
    { c: 736, w: 'je', do: 'mixed', title: 'Dans le même message', left: { icon: 'x:e-sad', label: 'triste pour moi' }, right: { icon: 'x:e-happy', label: 'contente pour lui' }, splitAt: { c: 737, w: 'contente' } },
  ] },
  { c: [748, 760], place: 'papier', beats: [
    { c: 748, w: 'La', do: 'steer', y: 410, title: 'Qui tient le volant ?', riders: [{ text: 'triste', face: 'x:e-sad', c: 749, w: 'triste' }, { text: 'jaloux', face: 'x:e-angry', c: 749, w: 'jaloux' }, { text: 'frustré', face: 'x:e-tired', c: 749, w: 'frustré' }], song: { text: 'elles choisissent une chanson', c: 753, w: 'chanson' }, label: 'les mains sur le volant', labelAt: { c: 754, w: 'volant' } },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
