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

// ---------- extras: [text, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['Elle tient grâce à l\'affection', 'e=rire r=rire'],
  ['Les quatre papiers sont encore sur la table.', 'e=gene'],
  ['avec la tartine dans le bus.', 'e=rire r=rire'],
  ['Quel cadeau.', 'e=coeur'],
  ['Ou lire une phrase en français', 'i=lecture:une phrase en français'],
  ['Une seule phrase, ça paraît presque', 'e=question'],
  ['tu avais déjà trois soirées à rattraper.', 'e=rire'],
  ['Tu mises sur la régularité,', J({ mode: 'word', bg: 'liege', note: '= compter sur, parier sur', icon: 'sport' })],
  ['même si la séance est moins intense ?', 'BE'],
  ['Comment ça ?', 'e=question'],
  ['Je rentre du travail.', 'i=travail:du travail'],
  ['de la première vidéo ?', 'e=rire r=rire'],
  ['Exactement. Au début, je me sens plus calme.', 'e=coeur'],
  ['Et les soirs de pluie ?', 'i=pluie:les soirs de pluie'],
  ['Si vous mangez un sandwich sans boîte,', 'i=repas:un sandwich'],
  ['et très peu coopératives.', 'e=rire r=rire'],
  ['Oui. J\'étais en mode réactif.', J({ mode: 'compare', bg: 'craie', title: 'réactif ou proactif ?', left: { head: 'réactif', sub: 'quand le problème est là', items: [{ text: 'des biscuits salés, debout', at: 0 }, { text: 'agir en réponse', at: 2 }] }, right: { head: 'proactif', sub: 'avant d\'en avoir besoin', items: [{ text: 'préparer une option', at: 9 }, { text: 'une part de gratin', at: 12 }] } })],
  ['je peux garder une part de gratin mercredi.', 'BE'],
  ['Au moment où vous montez dans le train,', 'i=voyage:le train'],
  ['Pour l\'instant, elle arrive au refrain sans moi.', 'e=rire r=rire'],
  ['je garde surtout mon souffle pour pédaler.', 'e=fatigue'],
  ['Pareil en cours de français.', 'i=etudes:en cours de français'],
  ['Oui, ici c\'est ça. Par exemple,', J({ mode: 'truefalse', bg: 'carnet', q: 'Je reconnais une expression, donc je sais l\'utiliser.', answer: false, reveal: 4, explain: 'Reconnaître ≠ savoir répondre avec.' })],
  ['et je n\'en trouve aucune pour répondre.', 'BE'],
  ['Dès qu\'on mettait la musique,', 'i=musique:la musique'],
  ['J\'avais un léger problème pour la suite.', 'e=rire r=rire'],
  ['Maîtrise de soi, ça veut dire sentir l\'envie', J({ mode: 'dodont', bg: 'craie', title: 'La maîtrise de soi', doHead: 'Je choisis', dontHead: 'Sans choisir', do: [{ text: 'finir ma phrase', at: 2 }, { text: 'couper la lecture automatique', at: 5 }], dont: [{ text: 'ouvrir la notification', at: 3 }, { text: 'la vidéo suivante démarre', at: 6 }] })],
  ['Je dois juste la choisir.', 'BE'],
  ['tu peux avoir besoin de dîner et de dormir.', 'i=sommeil:dormir'],
  ['On appelle ça la résilience.', J({ mode: 'word', bg: 'liege', note: '= revenir après un passage difficile' })],
  ['Puis, quand tu as de nouveau de l\'énergie,', 'BE'],
  ['Une belle semaine, si elle dure douze jours.', 'e=rire r=rire'],
  ['et garder dix minutes pour appeler une amie.', 'i=amis:une amie'],
  ['et envoyer un message vocal à quelqu\'un.', 'i=telephone:un message vocal'],
  ['Pensez au brossage des dents.', 'i=sante:le brossage des dents'],
  ['C\'est vrai. Le mercredi n\'a rien demandé.', 'e=rire r=rire'],
  ['Pour moi, la discipline se voit dans ces retours.', J({ mode: 'steps', bg: 'carnet', title: 'La discipline, c\'est…', items: [{ text: 'une promesse raisonnable', at: 1 }, { text: 'un jour où on la tient', at: 2 }, { text: 'un jour où on fait autrement', at: 3 }, { text: 'une occasion de recommencer', at: 4 }] })],
  ['Et une occasion de recommencer.', 'BE'],
  ['Pour moi, c\'est de l\'amour en action.', 'e=coeur'],
  ['Je prends « la régularité ».', J({ mode: 'match', bg: 'liege', title: 'On récapitule !', pairs: [['la régularité', 'consistency'], ['un déclencheur', 'a trigger'], ['affamé', 'starving'], ['l\'humilité', 'humility'], ['se disperser', 'to spread yourself thin']], reveal: 8 })],
  ['C\'est la récompense.', 'BE'],
  ['« La maîtrise de soi ».', J({ mode: 'fill', bg: 'craie', sentence: 'J\'ai attendu de ___ ma page.', answer: 'finir', hint: 'avant de regarder mon téléphone', en: 'I waited until I\'d finished my page.', reveal: 3 })],
  ['avant de regarder mon téléphone. »', 'BE'],
  ['Enfin, « se disperser ».', J({ mode: 'quiz', bg: 'carnet', q: 'Quatre choses commencées, une seule finie…', options: ['se disperser', 'être proactif', 'la résilience'], answer: 0, reveal: 1, explain: 'Mieux : se concentrer sur une chose.' })],
  ['je me concentre sur une chose ».', 'BE'],
  ['Tu vas juste la rapporter ?', 'e=question'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Parce qu\'hier, j\'ai promis de resserrer', 'resserrer', 'resserrer', { tag: 'verbe', word: 'resserrer', ipa: '/ʁə.se.ʁe/', mean: 'to tighten', ex: 'Il faut resserrer les vis de cette chaise.', exEn: 'The screws on this chair need tightening.' }],
  ['Je mets la main dessus du premier coup.', 'mets', 'dessus', { tag: 'expression', word: 'mettre la main dessus', ipa: '/mɛtʁ la mɛ̃ də.sy/', mean: 'to find, to lay your hands on', ex: 'Je cherche mes lunettes, mais je n\'arrive pas à mettre la main dessus.', exEn: 'I\'m looking for my glasses, but I can\'t find them.' }],
  ['je commence à me faire confiance.', 'me', 'confiance', { tag: 'expression', word: 'se faire confiance', ipa: '/sə fɛʁ kɔ̃.fjɑ̃s/', mean: 'to trust yourself', ex: 'Avec le temps, elle a appris à se faire confiance.', exEn: 'Over time, she learned to trust herself.' }],
  ['que je rattraperais samedi.', 'rattraperais', 'rattraperais', { tag: 'verbe', word: 'rattraper', ipa: '/ʁa.tʁa.pe/', mean: 'to catch up (on)', ex: 'J\'ai raté le cours, je vais le rattraper ce soir.', exEn: 'I missed the class; I\'ll catch up on it tonight.' }],
  ['Tu mises sur la régularité,', 'mises', 'sur', { tag: 'expression', word: 'miser sur', ipa: '/mi.ze syʁ/', mean: 'to bet on, to count on', ex: 'Ce restaurant mise sur des produits locaux.', exEn: 'This restaurant is betting on local produce.' }],
  ['Il y a un déclencheur,', 'un', 'déclencheur', { tag: 'nom masculin', word: 'un déclencheur', ipa: '/œ̃ de.klɑ̃.ʃœʁ/', mean: 'a trigger', ex: 'Le bruit de la pluie est un déclencheur de sommeil pour moi.', exEn: 'The sound of rain is a sleep trigger for me.' }],
  ['je suis arrivé affamé.', 'affamé', 'affamé', { tag: 'adjectif', word: 'affamé, affamée', ipa: '/a.fa.me/', mean: 'starving, very hungry', ex: 'Après la randonnée, les enfants étaient affamés.', exEn: 'After the hike, the children were starving.' }],
  ['Mes biscuits m\'ont bien dépanné.', 'dépanné', 'dépanné', { tag: 'verbe', word: 'dépanner (quelqu\'un)', ipa: '/de.pa.ne/', mean: 'to help (someone) out', ex: 'Tu peux me dépanner de dix euros ?', exEn: 'Can you help me out with ten euros?' }],
  ['il faut un peu d\'humilité.', 'd\'humilité', 'd\'humilité', { tag: 'nom féminin', word: 'l\'humilité', ipa: '/ly.mi.li.te/', mean: 'humility', ex: 'Il a reconnu son erreur avec humilité.', exEn: 'He admitted his mistake with humility.' }],
  ['Là, un peu de maîtrise de soi', 'maîtrise', 'soi', { tag: 'nom féminin', word: 'la maîtrise de soi', ipa: '/la me.tʁiz də swa/', mean: 'self-control', ex: 'Devant un gâteau au chocolat, ma maîtrise de soi disparaît.', exEn: 'In front of a chocolate cake, my self-control disappears.' }],
  ['Si je bâille au milieu, je garde la première.', 'bâille', 'bâille', { tag: 'verbe', word: 'bâiller', ipa: '/ba.je/', mean: 'to yawn', ex: 'Le film était si long que tout le monde bâillait.', exEn: 'The film was so long that everyone was yawning.' }],
  ['On appelle ça la résilience.', 'la', 'résilience', { tag: 'nom féminin', word: 'la résilience', ipa: '/la ʁe.zi.ljɑ̃s/', mean: 'resilience', ex: 'Sa résilience après l\'accident nous a beaucoup touchés.', exEn: 'Her resilience after the accident really moved us.' }],
  ['Tu t\'étais dispersé.', 'dispersé', 'dispersé', { tag: 'verbe', word: 'se disperser', ipa: '/sə dis.pɛʁ.se/', mean: 'to spread yourself too thin', ex: 'Pendant les révisions, évite de te disperser.', exEn: 'While revising, try not to spread yourself too thin.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Bonjour et bienvenue', 'Et ce matin, je l\'ai emportée ici par erreur.'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Plus de discipline, en douceur', y: 300, mark: 'Cozy', until: { c: 'Dis-moi, pourquoi tu as apporté', w: 'pourquoi' } },
    { c: 'Moi, c\'est Léa.', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a', until: { c: 'Dis-moi, pourquoi tu as apporté', w: 'pourquoi' } },
    { c: 'Et moi, c\'est Mathieu.', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398', until: { c: 'Dis-moi, pourquoi tu as apporté', w: 'pourquoi' } },
    { c: 'Dis-moi, pourquoi tu as apporté', w: 'apporté', do: 'note', text: 'Une boîte à outils… pour la discipline ?', x: 430, y: 250, rot: -3 },
    { c: 'Parce qu\'hier, j\'ai promis de resserrer', w: 'promis', do: 'draw', icon: 'k:vis', x: 430, y: 540, size: 260, label: 'resserrer la poignée' },
    { c: 'Je l\'ai posée devant le placard.', w: 'placard', do: 'draw', icon: 'k:placard', x: 1490, y: 330, size: 300, label: 'le placard' },
    { c: 'Et ce matin, je l\'ai emportée ici par erreur.', w: 'erreur', do: 'stamp', text: 'Par erreur !', x: 1490, y: 640, color: '#c8553d' },
  ] },
  { c: ['Hier, je devais trier quatre papiers.', 'Les quatre papiers sont encore sur la table.'], place: 'papier', tag: 'Léa|quatre papiers', beats: [
    { c: 'Hier, je devais trier quatre papiers.', w: 'quatre', do: 'icons', y: 290, items: [{ icon: 'k:mot' }, { icon: 'k:mot' }, { icon: 'k:mot' }, { icon: 'k:mot' }] },
    { c: 'une jolie chemise pour les ranger.', w: 'jolie', do: 'draw', icon: 'k:dossier', x: 700, y: 580, size: 260, label: 'une jolie chemise' },
    { c: 'Les quatre papiers sont encore sur la table.', w: 'encore', do: 'note', text: 'Les 4 papiers : toujours là !', x: 1280, y: 580, rot: 3 },
  ] },
  { c: ['Comment on tient une petite promesse', 'nous fait une proposition très convaincante.'], place: 'papier', beats: [
    { c: 'Comment on tient une petite promesse', w: 'Comment', do: 'tug', title: 'Tenir une petite promesse', left: { label: 'ma promesse', icon: 'x:check' }, right: { label: 'le canapé', icon: 'sommeil' },
      steps: [{ v: -.3, c: 'Comment on tient une petite promesse', w: 'promesse' }, { v: .35, c: 'quand la journée change ou que le canapé', w: 'canapé' }, { v: .8, c: 'nous fait une proposition très convaincante.', w: 'convaincante' }] },
  ] },
  { c: ['je vois quelqu\'un qui nage à l\'ouverture', 'on peut quand même parler de discipline.'], place: 'papier', beats: [
    { c: 'je vois quelqu\'un qui nage à l\'ouverture', w: 'vois', do: 'vs', x: 960, y: 400, left: { icon: 'sport', label: 'la piscine à l\'ouverture' }, right: { icon: 'k:tartine', label: 'une tartine et un bus', c: 'avec une tartine et un bus à prendre,', w: 'tartine' } },
    { c: 'on peut quand même parler de discipline.', w: 'parler', do: 'stamp', text: 'Discipline aussi !', x: 960, y: 660, color: '#4f7a4b' },
  ] },
  { c: ['Et si vous aimez ces conversations,', 'Merci aussi pour vos commentaires.'], place: 'papier', beats: [
    { c: 'Et si vous aimez ces conversations,', w: 'aimez', do: 'title', text: 'Vous aimez ces conversations ?', y: 170, mark: 'conversations' },
    { c: 'Et si vous aimez ces conversations,', w: 'conversations', do: 'icons', y: 430, items: [
      { icon: 'x:yes', label: 'un pouce', c: 'un pouce, un abonnement ou un partage', w: 'pouce' }, { icon: 'b:heart', label: 'un abonnement', c: 'un pouce, un abonnement ou un partage', w: 'abonnement' },
      { icon: 'telephone', label: 'un partage', c: 'un pouce, un abonnement ou un partage', w: 'partage' }, { icon: 'x:mail', label: 'vos commentaires', c: 'Merci aussi pour vos commentaires.', w: 'commentaires' }] },
  ] },
  { c: ['Laisser la clé de la cave près de mon sac', 'Carrément.'], place: 'papier', tag: 'Mathieu|la clé de la cave', beats: [
    { c: 'Laisser la clé de la cave près de mon sac', w: 'Laisser', do: 'handoff', y: 480, item: { icon: 'k:clef', label: 'la clé de la cave' }, from: { label: 'le soir' }, to: { label: 'le matin' },
      handAt: { c: 'Et le lendemain, tu te remercies ?', w: 'lendemain' }, thanksAt: { c: 'Carrément.', w: 'Carrément' }, label: 'le soir pense au matin' },
  ] },
  // ---------- after 2 min ----------
  { c: ['Des cases, des couleurs', 'tu pouvais recommencer avec trois minutes.'], place: 'papier', tag: 'Mathieu|la guitare', beats: [
    { c: 'Des cases, des couleurs', w: 'cases', do: 'streak', y: 470, title: 'Mon programme de guitare', marks: [
      { v: 'ok', c: 'J\'ai fait deux soirées.', w: 'deux', text: 'deux soirées' }, { v: 'ok', c: 'J\'ai fait deux soirées.', w: 'soirées' },
      { v: 'x', c: 'À la troisième, je me suis dit', w: 'troisième', text: '« je rattraperai samedi »' }, { v: 'x', c: 'tu avais déjà trois soirées à rattraper.', w: 'trois' },
      { v: 'ok', c: 'Trois minutes, à peu près.', w: 'Trois', text: 'juste trois minutes' }, { v: 'ok', c: 'que j\'étais assis là depuis un quart d\'heure.', w: 'quart', text: 'un quart d\'heure !' },
      { v: 'ok', c: 'tu pouvais recommencer avec trois minutes.', w: 'recommencer', text: 'on recommence' }], label: 'trois minutes, ça compte', labelAt: { c: 'tu pouvais recommencer avec trois minutes.', w: 'minutes' } },
  ] },
  { c: ['Ça me rappelle Atomic Habits', 'C\'était assez court'], place: 'papier', beats: [
    { c: 'Ça me rappelle Atomic Habits', w: 'rappelle', do: 'growth', title: 'Un pour cent', flat: 'sans rien changer', steps: [
      { c: 'Il parle de s\'améliorer d\'un pour cent.', w: 'pour', text: 's\'améliorer d\'un pour cent' }, { c: 'Tu cherches à faire un peu mieux,', w: 'mieux' },
      { c: 'Oui. Mardi, j\'ai juste sorti', w: 'Mardi', text: 'mardi : les chaussures' }, { c: 'Mercredi, j\'ai fait le tour du square.', w: 'Mercredi', text: 'mercredi : le square' },
      { c: 'C\'était assez court', w: 'court' }], end: 'un peu mieux' },
  ] },
  { c: ['Le déclencheur, c\'est le moment', 'Je cherche la même récompense, un peu de calme.'], place: 'papier', beats: [
    { c: 'Le déclencheur, c\'est le moment', w: 'déclencheur', do: 'habitloop', title: 'La boucle de l\'habitude',
      cue: { text: 'les clés tombent', icon: 'k:clef', c: 'les clés tombent et tu sens', w: 'clés' }, routine: { text: 'des vidéos', icon: 'telephone', c: 'Je m\'assois et j\'ouvre des vidéos.', w: 'vidéos' },
      reward: { text: 'un peu de calme', icon: 'x:e-happy', c: 'Et la récompense, c\'est que tu as', w: 'récompense' }, swap: { text: 'un petit tour', icon: 'nature', c: 'J\'ai essayé de ressortir faire un petit tour.', w: 'tour' },
      label: 'même signal, même récompense', labelAt: { c: 'Je cherche la même récompense, un peu de calme.', w: 'récompense' } },
  ] },
  { c: ['Oui. Mardi, j\'avais prévu', 'pour que ça fasse un peu restaurant.'], place: 'papier', tag: 'Mathieu|le dîner de mardi', beats: [
    { c: 'Oui. Mardi, j\'avais prévu', w: 'prévu', do: 'draw', icon: 'k:casserole', x: 430, y: 330, size: 280, label: 'des lentilles' },
    { c: 'et très peu coopératives.', w: 'coopératives', do: 'stamp', text: 'Peu coopératives', x: 430, y: 640, color: '#c8553d' },
    { c: 'J\'ai dîné de biscuits salés', w: 'biscuits', do: 'draw', icon: 'k:fromage', x: 1490, y: 330, size: 280, label: 'une planche' },
    { c: 'pour que ça fasse un peu restaurant.', w: 'restaurant', do: 'write', text: '… un peu restaurant', x: 1490, y: 640, size: 64, color: '#b8552a' },
  ] },
  { c: ['J\'en ai choisi un que je voudrais jouer', 'dix minutes de vélo prennent un autre sens.'], place: 'papier', tag: 'Mathieu|une vision', beats: [
    { c: 'J\'en ai choisi un que je voudrais jouer', w: 'choisi', do: 'dream', icons: ['musique', 'famille'], label: 'arriver au refrain ensemble', x: 960, y: 360 },
    { c: 'Ça, c\'est une vision.', w: 'vision', do: 'stamp', text: 'une vision', x: 1500, y: 640, color: '#5b7398' },
    { c: 'dix minutes de vélo prennent un autre sens.', w: 'vélo', do: 'write', text: 'dix minutes de vélo', x: 640, y: 660, size: 66, color: '#b8552a' },
  ] },
  { c: ['Oui, mardi, j\'ai joué un accord très propre.', 'La porte s\'ouvre un peu mieux.'], place: 'papier', beats: [
    { c: 'Oui, mardi, j\'ai joué un accord très propre.', w: 'Oui', do: 'sprout', title: 'D\'un jour à l\'autre', steps: [
      { c: 'Oui, mardi, j\'ai joué un accord très propre.', w: 'propre', text: 'mardi : très propre' }, { c: 'Mercredi, le même accord avait un bruit de porte.', w: 'porte', text: 'mercredi : un bruit de porte' },
      { c: 'Je l\'ai repris lentement.', w: 'lentement', text: 'jeudi : je reprends lentement' }], label: 'regarder sur plusieurs jours', labelAt: { c: 'La porte s\'ouvre un peu mieux.', w: 'mieux' } },
  ] },
  { c: ['Voilà. Le dimanche,', 'promet de ne rien raconter.'], place: 'papier', tag: 'Mathieu|la tentation', beats: [
    { c: 'Voilà. Le dimanche,', w: 'dimanche', do: 'chorus', center: { icon: 'sommeil', label: 'le dimanche' }, items: [
      { text: '« cinq minutes »', c: 'la couette dit « cinq minutes ».', w: 'couette' }, { text: '« encore une »', c: 'Une vidéo dit « encore une ».', w: 'vidéo' },
      { text: '« je ne dirai rien »', c: 'promet de ne rien raconter.', w: 'promet' }] },
  ] },
  { c: ['Tout ça me paraît assez simple', 'Les chips ont une avance considérable.'], place: 'papier', beats: [
    { c: 'Tout ça me paraît assez simple', w: 'simple', do: 'battery', from: 100, to: 12, x: 960, y: 360, d: 7, label: 'à vingt-deux heures' },
    { c: 'l\'impression de n\'avoir plus qu\'un petit trait.', w: 'trait', do: 'write', text: 'plus qu\'un petit trait…', x: 960, y: 640, size: 66, color: '#c8553d' },
  ] },
  { c: ['Une semaine,', 'Mon morceau était toujours là.'], place: 'papier', tag: 'Mathieu|une pause', beats: [
    { c: 'Une semaine,', w: 'semaine', do: 'stairs', title: 'Revenir après une pause', steps: [
      { text: 'trois séances', c: 'j\'avais fait trois séances de guitare.', w: 'trois' }, { text: 'une semaine de pause', landing: true, c: 'La suivante, j\'ai accompagné', w: 'suivante' },
      { text: 'le passage que je connais', c: 'J\'ai repris le passage', w: 'repris' }, { text: 'toujours là', c: 'Mon morceau était toujours là.', w: 'toujours' }] },
  ] },
  { c: ['Un dimanche, je voulais faire un album photo,', 'C\'était la seule photo de mon album.'], place: 'papier', tag: 'Mathieu|la liste du dimanche', beats: [
    { c: 'Un dimanche, je voulais faire un album photo,', w: 'dimanche', do: 'swarm', title: 'Les listes du dimanche soir', center: { icon: 'x:e-tired', label: 'Mathieu' }, items: [
      { text: 'un album photo', c: 'Un dimanche, je voulais faire un album photo,', w: 'album' }, { text: 'un tabouret', c: 'réparer un tabouret et sortir trois fois à vélo.', w: 'tabouret' },
      { text: 'trois sorties à vélo', c: 'réparer un tabouret et sortir trois fois à vélo.', w: 'vélo' }, { text: 'la cuisine de ma sœur', c: 'à repeindre sa cuisine.', w: 'cuisine' },
      { text: 'des vis', c: 'Mardi, j\'ai recherché des vis.', w: 'vis' }, { text: 'trois tutos', c: 'Mercredi, j\'ai ouvert trois tutos.', w: 'tutos' }] },
  ] },
  { c: ['C\'est ça. Tu passes d\'une chose à l\'autre', 'une petite liste « pas maintenant ».'], place: 'papier', beats: [
    { c: 'C\'est ça. Tu passes d\'une chose à l\'autre', w: 'passes', do: 'focus', y: 440, items: [
      { text: 'l\'album photo' }, { text: 'le vélo', keep: true, icon: 'sport' }, { text: 'le tabouret' }, { text: 'la cuisine de ma sœur', keep: true }, { text: 'trois tutos' }],
      sortAt: { c: 'La sortie à vélo, parce que j\'en avais envie.', w: 'vélo' }, label: 'une petite liste « pas maintenant »', labelAt: { c: 'une petite liste « pas maintenant ».', w: 'liste' } },
  ] },
  { c: ['Alors, quelle petite promesse vous choisissez ?', 'Le premier que je trouve.'], place: 'papier', beats: [
    { c: 'Alors, quelle petite promesse vous choisissez ?', w: 'promesse', do: 'letter', x: 960, y: 400, to: 'Ma petite promesse :', lines: [
      { text: 'Demain, je vais…', c: '« Demain, après le déjeuner, je vais… »', w: 'Demain' }, { text: 'Quand je rentre…', c: 'ou « Quand je rentre, je vais… »', w: 'rentre' },
      { text: '→ ranger un papier !', c: 'Moi, demain, je range un des quatre papiers', w: 'range' }], sign: 'Léa' },
  ] },
  { c: ['Et moi, je rapporte la boîte à outils chez moi.', 'et voir ce que je peux faire de cette poignée.'], place: 'papier', tag: 'Mathieu|la poignée', beats: [
    { c: 'Et moi, je rapporte la boîte à outils chez moi.', w: 'rapporte', do: 'draw', icon: 'k:placard', x: 640, y: 380, size: 300, label: 'la poignée' },
    { c: 'je vais prendre le tournevis', w: 'tournevis', do: 'draw', icon: 'k:vis', x: 1280, y: 380, size: 260, label: 'le tournevis' },
    { c: 'et voir ce que je peux faire de cette poignée.', w: 'poignée', do: 'stamp', text: 'À suivre…', x: 960, y: 650, color: '#b8552a' },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of ['heartsAt', 'defAt', 'textAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes', 'marks', 'strokes', 'others', 'rings']) if (r[k] && typeof r[k][0] === 'object') r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm', 'dimAt', 'outAt', 'cutAt', 'offAt', 'popAt', 'breakAt', 'openAt', 'foundAt', 'onAt', 'handAt', 'thanksAt', 'sortAt', 'cue', 'routine', 'reward', 'swap']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    for (const k of ['left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
