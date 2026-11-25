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
  ['Franchement, j\'ai connu', 'e=rire r=rire'],
  ['Un peu nerveuse.', 'e=gene'],
  ['Mon grand acte de courage.', 'e=rire'],
  ['Pour un podcast ?', 'e=surpris'],
  ['pensez au pouce, à l\'abonnement', 'i=telephone:l\'abonnement'],
  ['La mienne est déjà prête.', 'e=rire'],
  ['aux appareils de cuisine.', 'e=rire r=rire'],
  ['Tout le monde a ri encore plus.', 'e=rire'],
  ['Oui. Comme une chanson', 'i=musique:une chanson'],
  ['Sauf que je n\'avais pas spécialement', 'e=triste'],
  ['devant des collègues.', 'i=travail:des collègues'],
  ['j\'ai parfois envie de me faire tout petit.', 'e=gene'],
  ['Tu te fais tout petit comment ?', J({ mode: 'idiom', bg: 'carnet', expr: 'se faire tout petit', literal: 'to make yourself all small', meaning: 'to try to go unnoticed', icon: 'etudes', ex: 'Je me suis fait tout petit pendant la réunion.', exEn: 'I kept a low profile during the meeting.' })],
  ['Tu te caches derrière quelqu\'un ?', 'e=rire'],
  ['Je préfère qu\'on regarde ailleurs.', 'BE'],
  ['« Un jour, j\'ai lu devant la classe', 'i=etudes:la classe'],
  ['Oui. Et je me dis aussi que la personne', 'e=idee'],
  ['Souvent, oui. Mais je me sens anxieuse.', 'e=gene'],
  ['Anxieuse, c\'est plus que de se dire', J({ mode: 'scale', bg: 'craie', title: 'Embêtée… ou anxieuse ?', low: 'un peu', high: 'très', items: [{ text: 'ça m\'embête un peu', at: 1 }, { text: 'je m\'inquiète', at: 3 }, { text: 'je me sens anxieuse', at: 4 }] })],
  ['en me voyant entrer.', 'BE'],
  ['Une foule invisible,', 'e=question'],
  ['La grande scène du coude.', 'e=rire r=rire'],
  ['« Où j\'ai mis mon téléphone ? »', 'i=telephone:mon téléphone'],
  ['J\'ai beaucoup de respect pour ce « oui ».', 'e=rire r=rire'],
  ['La fois suivante,', J({ mode: 'fill', bg: 'liege', title: 'À la boulangerie', sentence: 'Un ___, s\'il vous plaît.', answer: 'instant', hint: 'pour gagner du temps', en: 'One moment, please.', reveal: 1 })],
  ['Ça lui a laissé le temps de poser sa question.', 'BE'],
  ['Ça t\'a touché ?', 'e=coeur'],
  ['Beaucoup. Je me souviens', 'e=triste'],
  ['Celle-là, je l\'ai comprise seulement après.', 'e=idee'],
  ['Oui. Une critique peut aider.', J({ mode: 'compare', bg: 'craie', title: 'Une critique… ou une étiquette ?', left: { head: 'une critique', sub: 'précise', items: [{ text: '« J\'ai perdu ton idée ici »', at: 1 }, { text: 'on peut essayer autre chose', at: 2 }] }, right: { head: 'une étiquette', sub: 'très large', items: [{ text: '« Pas sérieux ! »', at: 3 }, { text: 'beaucoup plus large', at: 4 }] } })],
  ['c\'est beaucoup plus large.', 'BE'],
  ['c\'est de demander à une collègue', 'i=travail:une collègue'],
  ['Tu faisais quoi, toi,', 'e=question'],
  ['Vous faisiez toutes les deux semblant', 'e=rire r=rire'],
  ['Ça reste chaleureux.', 'e=coeur'],
  ['ma fatigue, elle, n\'a pas disparu.', 'e=fatigue'],
  ['Vous pouvez essayer une phrase honnête', J({ mode: 'dodont', bg: 'carnet', title: 'Une phrase honnête', doHead: 'À essayer ✓', dontHead: 'Pas besoin ✗', do: [{ text: '« Je ne suis pas de cet avis. »', at: 3 }, { text: '« On en parle demain ? »', at: 4 }, { text: '« Je vois les choses autrement »', at: 7 }], dont: [{ text: 'la formule parfaite', at: 0 }, { text: 'tout expliquer d\'un coup', at: 9 }] })],
  ['que de vouloir tout expliquer d\'un coup.', 'BE'],
  ['Je connais.', 'e=rire'],
  ['J\'ai repris la piscine un hiver.', J({ mode: 'timeline', bg: 'liege', title: 'À la piscine', items: [{ label: 'un hiver', text: 'des vidéos', at: 1 }, { label: 'près du bord', text: 'trois mouvements', at: 8 }, { label: 'la fois d\'après', text: 'quatre mouvements', at: 11 }, { label: 'enfin', text: 'je sais quand souffler', at: 14 }] })],
  ['à quel moment je devais souffler.', 'BE'],
  ['Vous dites « j\'aime marcher ».', 'i=nature:marcher'],
  ['de ce qui me faisait peur.', 'i=stress:la peur'],
  ['T\'en approcher, c\'est faire exprès', 'e=surpris'],
  ['de la confiance comme d\'un muscle.', 'i=sport:un muscle'],
  ['Attends.', 'e=idee'],
  ['Et qu\'est-ce qui s\'est passé ?', 'e=question'],
  ['si le premier bus arrivait assez tôt.', 'i=voiture:le premier bus'],
  ['Et si on a un déclic, tant mieux.', 'e=idee'],
  ['Pour moi, le déclic,', J({ mode: 'truefalse', bg: 'craie', q: 'Les gens attendaient une performance.', answer: false, reveal: 4, explain: 'Ils voulaient savoir à quelle heure venir !' })],
  ['Ils attendaient de savoir à quelle heure venir.', 'BE'],
  ['La bouilloire, elle, a gardé la version longue.', 'e=rire r=rire'],
  ['« Marcher sur des œufs ».', J({ mode: 'match', bg: 'carnet', title: 'On récapitule !', pairs: [['rester en tête', 'to stick in your head'], ['paniquer', 'to panic'], ['se faire tout petit', 'to keep a low profile'], ['marcher sur des œufs', 'to walk on eggshells'], ['laisser glisser', 'to let it slide']] })],
  ['après le cours. »', 'BE'],
  ['Je pense que tu peux poser ta question', 'e=rire r=rire'],
  ['Prenez soin de vous.', 'e=coeur'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Si un mot vous échappe, laissez-le passer.', 'échappe', 'échappe', { tag: 'verbe', word: 'échapper (à quelqu\'un)', ipa: '/e.ʃa.pe/', mean: '(of a word, a name) to escape you, to slip your mind', ex: 'Son nom m\'échappe, mais je connais son visage.', exEn: 'His name escapes me, but I know his face.' }],
  ['La phrase m\'est restée en tête.', 'restée', 'tête', { tag: 'expression', word: 'rester en tête', ipa: '/ʁɛs.te ɑ̃ tɛt/', mean: 'to stick in your head', ex: 'Cette chanson m\'est restée en tête toute la soirée.', exEn: 'That song stuck in my head all evening.' }],
  ['Tu crois que cette peur s\'est glissée', 's\'est', 'glissée', { tag: 'verbe', word: 'se glisser (dans)', ipa: '/sə ɡli.se/', mean: 'to creep in, to slip into', ex: 'Une erreur s\'est glissée dans le rapport.', exEn: 'A mistake slipped into the report.' }],
  ['j\'ai parfois envie de me faire tout petit.', 'me', 'petit', { tag: 'expression', word: 'se faire tout petit', ipa: '/sə fɛʁ tu pə.ti/', mean: 'to try to go unnoticed, to keep a low profile', ex: 'Quand le prof a cherché un volontaire, je me suis fait tout petit.', exEn: 'When the teacher looked for a volunteer, I kept my head down.' }],
  ['Souvent, oui. Mais je me sens anxieuse.', 'anxieuse', 'anxieuse', { tag: 'adjectif', word: 'anxieux, anxieuse', ipa: '/ɑ̃k.sjø, ɑ̃k.sjøz/', mean: 'anxious, very worried', ex: 'Il est toujours un peu anxieux avant un examen.', exEn: 'He\'s always a bit anxious before an exam.' }],
  ['qu\'elle avait paniqué à la boulangerie.', 'paniqué', 'paniqué', { tag: 'verbe', word: 'paniquer', ipa: '/pa.ni.ke/', mean: 'to panic', ex: 'Pas de panique : si tu oublies un mot, ne panique pas.', exEn: 'Don\'t worry: if you forget a word, don\'t panic.' }],
  ['on ne peut pas te prendre au sérieux. »', 'prendre', 'sérieux', { tag: 'expression', word: 'prendre (quelqu\'un) au sérieux', ipa: '/pʁɑ̃.dʁə o se.ʁjø/', mean: 'to take (someone) seriously', ex: 'Personne ne m\'a pris au sérieux quand j\'ai parlé du problème.', exEn: 'Nobody took me seriously when I mentioned the problem.' }],
  ['J\'essaie de la laisser glisser.', 'laisser', 'glisser', { tag: 'expression', word: 'laisser glisser', ipa: '/le.se ɡli.se/', mean: 'to let it slide, to let it go', ex: 'C\'était une petite remarque, j\'ai préféré la laisser glisser.', exEn: 'It was a small remark, I chose to let it slide.' }],
  ['Si la phrase me colle juste une étiquette,', 'colle', 'étiquette', { tag: 'expression', word: 'coller une étiquette (à quelqu\'un)', ipa: '/kɔ.le y.n‿e.ti.kɛt/', mean: 'to label someone, to put someone in a box', ex: 'On lui a collé une étiquette de rêveur.', exEn: 'They labelled him a dreamer.' }],
  ['quand tu avais très peur de déplaire ?', 'déplaire', 'déplaire', { tag: 'verbe', word: 'déplaire (à quelqu\'un)', ipa: '/de.plɛʁ/', mean: 'to displease, to not be liked (by someone)', ex: 'J\'ai peur que ma réponse lui déplaise.', exEn: 'I\'m afraid he won\'t like my answer.' }],
  ['quand tu dis que tu veux être plus authentique ?', 'authentique', 'authentique', { tag: 'adjectif', word: 'authentique', ipa: '/o.tɑ̃.tik/', mean: 'authentic, true to yourself', ex: 'Ce qui me plaît chez elle, c\'est qu\'elle reste authentique.', exEn: 'What I like about her is that she stays true to herself.' }],
  ['Et parfois on marche sur des œufs avec quelqu\'un.', 'marche', 'œufs', { tag: 'expression', word: 'marcher sur des œufs', ipa: '/maʁ.ʃe syʁ de.z‿ø/', mean: 'to walk on eggshells', ex: 'Avec mon chef, j\'ai l\'impression de marcher sur des œufs.', exEn: 'With my boss, I feel like I\'m walking on eggshells.' }],
  ['Et ça te maintenait dans ta zone de confort ?', 'zone', 'confort', { tag: 'nom féminin', word: 'la zone de confort', ipa: '/la zon də kɔ̃.fɔʁ/', mean: 'the comfort zone', ex: 'Partir seule en voyage m\'a fait sortir de ma zone de confort.', exEn: 'Travelling alone took me out of my comfort zone.' }],
  ['« Et si je m\'embrouille ?', 'm\'embrouille', 'm\'embrouille', { tag: 'verbe', word: 's\'embrouiller', ipa: '/sɑ̃.bʁu.je/', mean: 'to get muddled, to get mixed up', ex: 'Je me suis embrouillé dans mes explications.', exEn: 'I got muddled up in my explanations.' }],
  ['Même un essai qui a été un peu maladroit', 'maladroit', 'maladroit', { tag: 'adjectif', word: 'maladroit(e)', ipa: '/ma.la.dʁwa/', mean: 'clumsy, awkward', ex: 'Ses excuses étaient un peu maladroites, mais sincères.', exEn: 'His apology was a bit clumsy, but sincere.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Combien de fois vous avez eu une phrase prête', 'quand tout le monde était déjà rentré ?'], place: 'papier', beats: [
    { c: 'Combien de fois vous avez eu', w: 'Combien', do: 'title', text: 'Combien de fois… ?', y: 170, mark: 'fois' },
    { c: 'Combien de fois vous avez eu', w: 'prête', do: 'list', x: 960, y: 500, items: [
      { text: 'une phrase prête… mais on attend', c: 'que quelqu\'un d\'autre la dise', w: 'dise' }, { text: 'on rit pour avoir l\'air à l\'aise', c: 'pour avoir l\'air à l\'aise', w: 'aise' },
      { text: '« Attends, ça me gêne »', c: '« Attends, ça me gêne »', w: 'gêne' }, { text: 'la phrase parfaite… après', c: 'trouvé la phrase parfaite après', w: 'après' }] },
  ] },
  { c: ['J\'ai présenté une très bonne idée', 'Elle a fait du bruit'], place: 'papier', tag: 'Mathieu|hier, dans sa cuisine', beats: [
    { c: 'J\'ai présenté une très bonne idée', w: 'présenté', do: 'note', text: 'Une très bonne idée !', x: 1380, y: 300 },
    { c: 'à ma bouilloire.', w: 'bouilloire', do: 'draw', icon: 'k:bouilloire', x: 560, y: 400, size: 420, label: 'ma bouilloire' },
    { c: 'Elle a fait du bruit', w: 'bruit', do: 'stamp', text: 'Pschhh…', x: 1380, y: 600, color: '#5b7398' },
  ] },
  { c: ['Bonjour et bienvenue', 'Et moi, c\'est Mathieu.'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Le regard des autres', y: 300, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa.', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu.', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398' },
  ] },
  { c: ['J\'ai envoyé un message assez direct', '« Je préférerais qu\'on se voie dimanche. »'], place: 'papier', tag: 'Léa|un message direct', beats: [
    { c: 'J\'ai envoyé un message assez direct', w: 'envoyé', do: 'chat', x: 600, y: 400, msgs: [{ text: 'Je préférerais qu\'on se voie dimanche.', me: true, c: 'J\'ai envoyé un message assez direct', w: 'message' }] },
    { c: 'J\'ai déjà regardé deux fois', w: 'regardé', do: 'tally', x: 1380, y: 360, title: 'Lu ?', marks: [{ c: 'J\'ai déjà regardé deux fois', w: 'regardé' }, { c: 'J\'ai déjà regardé deux fois', w: 'fois' }], label: 'si la personne l\'avait lu…', labelAt: { c: 'si la personne l\'avait lu', w: 'lu' } },
  ] },
  { c: ['Pourquoi on accorde parfois tant de place', 'commander quelque chose en français.'], place: 'papier', beats: [
    { c: 'Pourquoi on accorde parfois tant de place', w: 'Pourquoi', do: 'title', text: 'Ce que les autres pourraient penser', y: 170, mark: 'autres' },
    { c: 'de parler qui nous ressemble ?', w: 'parler', do: 'write', text: 'une façon de parler qui nous ressemble', x: 960, y: 340, size: 64, color: '#b8552a' },
    { c: 'Même pour une chose toute simple.', w: 'simple', do: 'icons', y: 600, items: [
      { icon: 'etudes', label: 'une question en classe', c: 'Poser une question en classe', w: 'classe' }, { icon: 'travail', label: 'dire à un collègue', c: 'dire à un collègue', w: 'collègue' },
      { icon: 'cafe', label: 'commander en français', c: 'commander quelque chose', w: 'commander' }] },
  ] },
  // ---------- after 2 min ----------
  { c: ['Je devais lire les annonces', '« Merci de vous diriger vers la sortie. »'], place: 'papier', tag: 'Mathieu|au collège', beats: [
    { c: 'Je devais lire les annonces', w: 'devais', do: 'announce', title: 'La fête de fin d\'année', lines: [
      { text: 'Je lis les annonces…', c: 'Je devais lire les annonces', w: 'annonces' }, { text: '« … la fermeture du magasin »', c: 'qui annonce la fermeture du magasin', w: 'fermeture' },
      { text: '« Merci de vous diriger vers la sortie. »', c: '« Merci de vous diriger', w: 'Merci' }] },
  ] },
  { c: ['Il suffit que j\'entre en retard', 'parce que la porte a fait du bruit ?'], place: 'papier', tag: 'Léa|en retard', beats: [
    { c: 'Il suffit que j\'entre en retard', w: 'suffit', do: 'spotlight', y: 400, eyes: 5, label: '… la porte a fait du bruit.', labelAt: { c: 'parce que la porte a fait du bruit', w: 'bruit' }, dimAt: { c: 'Alors que les gens ont juste tourné', w: 'tourné' } },
  ] },
  { c: ['Un jour, j\'ai vu une vidéo d\'une fête', 'qui essaient d\'allumer des bougies.'], place: 'papier', tag: 'Mathieu|la vidéo de la fête', beats: [
    { c: 'Un jour, j\'ai vu une vidéo d\'une fête', w: 'vidéo', do: 'zoomout', y: 400, icon: 'k:coude', label: '« J\'ai dansé de façon horrible ! »', outAt: { c: 'Tout au fond.', w: 'fond' }, tag: 'mon coude', center: { icon: 'k:bougies', label: 'des bougies' }, items: [{ icon: 'amis', label: 'deux personnes' }] },
  ] },
  { c: ['qu\'elle avait paniqué à la boulangerie.', 'alors qu\'elle voulait demander le prix.'], place: 'papier', tag: 'Léa|une amie, à la boulangerie', beats: [
    { c: 'qu\'elle avait paniqué à la boulangerie.', w: 'boulangerie', do: 'photo', src: 'corbeille-pain.jpg', kind: 'polaroid', x: 480, y: 380, width: 440, rot: -3, cap: 'à la boulangerie' },
    { c: 'La boulangère lui avait dit', w: 'ceci', do: 'note', text: '« Et avec ceci ? »', x: 1380, y: 280 },
    { c: 'Elle a paniqué et elle a dit « oui »,', w: 'oui', do: 'stamp', text: '« Oui ! »', x: 1380, y: 500, color: '#c8553d' },
    { c: 'alors qu\'elle voulait demander le prix.', w: 'prix', do: 'write', text: '… le prix ?', x: 1380, y: 680, size: 72, color: '#5b7398' },
  ] },
  { c: ['Et la phrase du couloir ?', 'Celle-là, il m\'a fallu du temps.'], place: 'papier', tag: 'Mathieu|la remarque du couloir', beats: [
    { c: 'Et la phrase du couloir ?', w: 'phrase', do: 'brush', x: 560, y: 400, items: [{ text: '« Tu fais toujours des blagues »', off: 1 }, { text: 'un peu de poussière', c: 'quand tu enlèves un peu de poussière', w: 'poussière', off: 0 }],
      strokes: [{ c: 'sur ton manteau ?', w: 'manteau' }, { c: 'qui partent au premier coup de brosse', w: 'brosse' }], label: 'laisser glisser', labelAt: { c: 'J\'essaie de la laisser glisser', w: 'glisser' } },
    { c: 'Si la phrase me colle juste une étiquette', w: 'étiquette', do: 'note', text: 'Juste une étiquette ?', x: 1400, y: 320 },
    { c: 'Elle peut encore faire mal', w: 'mal', do: 'write', text: 'Elle peut encore faire mal…', x: 1400, y: 580, size: 60, color: '#5b7398' },
  ] },
  { c: ['Un soir, des amis ont proposé', 'j\'aimerais bien la séance de dix-neuf heures. »'], place: 'papier', tag: 'Léa|un soir, au cinéma', beats: [
    { c: 'Un soir, des amis ont proposé', w: 'proposé', id: 'ph', do: 'photo', src: 'cinema-salle.jpg', kind: 'polaroid', x: 960, y: 380, width: 520, rot: -2, cap: 'une séance très tard' },
    { c: 'et j\'ai dit « oui, super ».', w: 'et', do: 'hide', ids: ['ph'] },
    { c: 'et j\'ai dit « oui, super ».', w: 'super', do: 'vs', x: 960, y: 380, left: { icon: 'x:e-happy', label: 'dehors : « Oui, super ! »' }, right: { icon: 'x:e-sleepy', label: 'dedans : « Rentre et dors. »', c: 'Dedans, je disais', w: 'Dedans' } },
    { c: 'j\'aimerais bien la séance de dix-neuf heures', w: 'séance', do: 'write', text: 'la séance de 19 h !', x: 960, y: 690, size: 72, color: '#b8552a' },
  ] },
  { c: ['Et parfois on marche sur des œufs', 'on oublie que nos propres pieds nous font mal.'], place: 'papier', beats: [
    { c: 'Et parfois on marche sur des œufs', w: 'marche', do: 'eggs', y: 500, steps: [{ c: 'Marcher sur des œufs.', w: 'Marcher' }, { c: 'Tu veux dire qu\'on surveille chaque mot', w: 'chaque' }, { c: 'Oui. On fait très attention', w: 'attention' }, { c: 'Et à force de protéger chaque coquille', w: 'coquille' }],
      label: '… et nos propres pieds ?', labelAt: { c: 'on oublie que nos propres pieds', w: 'pieds' } },
  ] },
  { c: ['Oui. Une question en français.', 'que vous avez essayé.'], place: 'papier', beats: [
    { c: 'Oui. Une question en français.', w: 'question', do: 'tally', y: 380, title: 'Une répétition à la fois', marks: [
      { c: 'Oui. Une question en français.', w: 'question', text: 'une question en français' }, { c: 'Un bonjour à la voisine.', w: 'bonjour', text: 'un bonjour à la voisine' },
      { c: 'Un commentaire de deux lignes.', w: 'commentaire', text: 'un commentaire de deux lignes' }, { c: 'Même un petit trait', w: 'trait', text: 'un petit trait sur un papier' }],
      label: 'Vous avez essayé !', labelAt: { c: 'que vous avez essayé.', w: 'essayé' } },
  ] },
  { c: ['Je t\'avais promis mon histoire de bouilloire.', 'une demi-heure plus tôt ? »'], place: 'papier', tag: 'Mathieu|l\'histoire de la bouilloire', beats: [
    { c: 'Je t\'avais promis mon histoire de bouilloire.', w: 'bouilloire', do: 'draw', icon: 'k:bouilloire', x: 1480, y: 330, size: 300, label: 'la bouilloire' },
    { c: 'Je devais proposer une nouvelle heure', w: 'proposer', do: 'scroll', x: 640, y: 450, title: 'La version longue', lines: [
      { text: '« Et si je m\'embrouille ? »', c: '« Et si je m\'embrouille ?', w: 'embrouille' }, { text: '« Et si on se moque de moi ? »', c: 'Et si on se moque de moi ?', w: 'moque' },
      { text: '« … une idée bête ? »', c: 'que c\'est une idée bête ?', w: 'bête' }, { text: 'la version de trois minutes', c: 'La version de trois minutes.', w: 'minutes' },
      { text: 'les horaires depuis mars…', c: 'depuis le mois de mars.', w: 'mars' }],
      cutAt: { c: 'Oui. Finalement, j\'ai essayé', w: 'Finalement' }, keep: '« Une demi-heure plus tôt ? »' },
    { c: 'Tu as remplacé la peur par un peu de curiosité.', w: 'curiosité', do: 'write', text: 'un peu de curiosité', x: 1480, y: 640, size: 64, color: '#b8552a' },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of ['heartsAt', 'defAt', 'textAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes', 'marks', 'strokes', 'others']) if (r[k] && typeof r[k][0] === 'object') r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm', 'dimAt', 'outAt', 'cutAt']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    for (const k of ['left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
