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
  ['J\'espère que l\'Académie française a été prévenue.', 'e=rire r=rire'],
  ['En plus, j\'avais tort.', 'e=gene r=rire'],
  ['comme si le comté allait m\'aider', 'r=rire'],
  ['Incroyable.', 'e=surpris'],
  ['Un seul problème à régler, ça fait envie.', 'e=coeur'],
  ['à la salle de sport,', 'i=sport:la salle de sport'],
  ['et il a fait un bruit énorme.', 'e=gene'],
  ['Le siège a fait « clac ».', 'e=rire r=rire'],
  ['J\'ai dû poser mon téléphone', 'i=telephone:mon téléphone'],
  ['Ah, je vois.', 'e=idee'],
  ['« Ça marche, merci. »', 'r=rire'],
  ['Si tu connais cette sensation,', J({ mode: 'compare', bg: 'craie', title: 'Ce que j\'ai vu… ou imaginé ?', left: { head: 'vu', sub: 'un fait', items: [{ text: 'il a tourné la tête', at: 2 }, { text: 'une seconde', at: 5 }] }, right: { head: 'imaginé', sub: 'une histoire', items: [{ text: 'il pense que je suis ridicule', at: 3 }, { text: 'il me juge', at: 6 }] } })],
  ['souvent sans tout savoir.', 'BE'],
  ['Et même quand je sais', J({ mode: 'word', bg: 'liege', note: '= parler juste pour ne pas laisser de silence' })],
  ['Franchement, le silence me met mal à l\'aise.', 'e=gene'],
  ['pour remplir le vide.', 'BE'],
  ['Si ça t\'arrive, commence par repérer', J({ mode: 'steps', bg: 'carnet', title: 'Face à un blanc', items: [{ text: 'repérer le blanc gênant', at: 0 }, { text: 'donner une seconde à l\'autre', at: 2 }, { text: 'garder ses deux phrases pour soi', at: 4 }] })],
  ['tu as déjà préparé deux nouvelles phrases.', 'BE'],
  ['C\'est comme quand on baisse la radio en voiture', 'i=voiture:en voiture'],
  ['qui m\'appelait en rentrant du travail.', 'i=travail:le travail'],
  ['Un jeudi, mon thé refroidissait sur la table', 'i=cafe:mon thé'],
  ['Ton linge ?', 'e=surpris r=rire'],
  ['Après l\'appel, je me sentais complètement vidée.', 'e=fatigue'],
  ['Bien. J\'attendais ça.', 'e=idee'],
  ['Si quelqu\'un te demande', J({ mode: 'transform', bg: 'craie', title: 'Sans se justifier', from: 'Je suis occupée : *le repas, le linge, le dossier…*', to: '*Ce soir, je garde ma soirée pour moi.*', fromTag: 'avant', toTag: 'maintenant', label: 'une phrase simple', en: 'Tonight, I\'m keeping my evening for myself.', changeAt: 4 })],
  ['quand tu as déjà répondu clairement.', 'BE'],
  ['Ton calme est précieux.', 'e=coeur'],
  ['Ah oui, « vite fait ».', 'e=rire'],
  ['Ah, la baguette.', 'e=rire r=rire'],
  ['Clairement. Et au dîner,', J({ mode: 'idiom', bg: 'liege', expr: 'en faire une affaire d\'État', literal: 'to make it an affair of state', meaning: 'to make a huge deal out of it', ex: 'Il a oublié le pain, n\'en fais pas une affaire d\'État !', exEn: 'He forgot the bread, don\'t make a huge deal out of it!', meaningAt: 3 })],
  ['en affaire d\'État.', 'BE'],
  ['Si un commentaire te pique', J({ mode: 'dodont', bg: 'carnet', title: 'Un commentaire qui pique', do: [{ text: 'écrire sa réponse dans ses notes', at: 2 }, { text: 'la relire plus tard', at: 3 }], dont: [{ text: 'répondre tout de suite', at: 1 }] })],
  ['ce à quoi tu veux répondre.', 'BE'],
  ['Tu veux dire que le carnet a encore été consulté ?', 'e=question r=rire'],
  ['Un dimanche, au café,', 'i=cafe:au café'],
  ['Un citron qui ressemblait à une pomme de terre.', 'e=rire r=rire'],
  ['Oui. Certaines personnes t\'encouragent,', J({ mode: 'register', bg: 'craie', items: ['se planter', 'rater', 'échouer'], en: 'to fail' })],
  ['si tu vas te planter.', 'BE'],
  ['« Tu as changé » ?', 'e=surpris'],
  ['que je rentrerais avant onze heures', 'i=temps:onze heures'],
  ['Bien, j\'attendais ça.', 'e=idee'],
  ['Il a râlé, puis il m\'a tendu mon écharpe.', 'e=coeur r=coeur'],
  ['mais qui ont un peu de pudeur', J({ mode: 'word', bg: 'carnet', note: '= avoir du mal à montrer ce qu\'on ressent' })],
  ['à montrer directement ce qu\'on ressent.', 'BE'],
  ['Ça me fait penser aux manteaux', 'i=hiver:les manteaux'],
  ['si j\'avais mis des poireaux dans la soupe.', 'i=repas:la soupe'],
  ['Des poireaux, la vraie question.', 'e=rire r=rire'],
  ['Cette agitation constante finit par m\'épuiser.', 'e=fatigue'],
  ['La pluie dans la cour…', 'i=pluie:la pluie'],
  ['On dit « être en paix avec une décision »', J({ mode: 'quiz', bg: 'craie', q: '« Être en paix avec une décision », c\'est…', options: ['l\'avoir acceptée', 'la regretter un peu', 'en parler à tout le monde'], answer: 0, reveal: 2, explain: '… et arrêter de refaire le débat.' })],
  ['et qu\'on arrête de refaire le débat dans sa tête.', 'BE'],
  ['Si on revient à ton siège de salle de sport,', J({ mode: 'mindmap', bg: 'liege', word: 'le silence', items: [{ text: 'finir sa série', at: 3 }, { text: 'laisser finir la lecture', at: 5 }, { text: 'garder son jeudi soir', at: 8 }, { text: 'laisser une dispute retomber', at: 10 }, { text: 'donner du temps à un projet', at: 11 }] })],
  ['à la personne qu\'on devient.', 'BE'],
  ['sans faire un discours d\'adieu.', 'e=rire r=rire'],
  ['Même en chaussons, mon ami.', 'e=coeur'],
  ['Merci d\'avoir passé ce moment avec nous.', 'e=coeur r=coeur'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');
cur = 0;
const V = [
  ['qu\'on va éclaircir en chemin.', 'éclaircir', 'éclaircir', { tag: 'verbe', word: 'éclaircir', ipa: '/e.klɛʁ.siʁ/', mean: 'to clear up, to clarify', ex: 'Le professeur a éclairci ce point de grammaire.', exEn: 'The teacher cleared up that grammar point.' }],
  ['Un seul problème à régler, ça fait envie.', 'ça', 'envie', { tag: 'expression', word: 'ça fait envie', ipa: '/sa fɛ ɑ̃.vi/', mean: 'that sounds tempting', ex: 'Une semaine au bord de la mer ? Ça fait envie !', exEn: 'A week by the sea? That sounds tempting!' }],
  ['une phrase en suspens,', 'en', 'suspens', { tag: 'expression', word: 'en suspens', ipa: '/ɑ̃ sys.pɑ̃/', mean: 'hanging, unresolved, on hold', ex: 'Le projet est resté en suspens tout l\'été.', exEn: 'The project stayed on hold all summer.' }],
  ['comptait ses répétitions à mi-voix.', 'à', 'mi-voix', { tag: 'expression', word: 'à mi-voix', ipa: '/a mi.vwa/', mean: 'in a low voice, under your breath', ex: 'Elle chantait à mi-voix pour ne pas réveiller le bébé.', exEn: 'She sang under her breath so as not to wake the baby.' }],
  ['je me le braquais dessus tout seul.', 'braquais', 'braquais', { tag: 'verbe', word: 'braquer (sur)', ipa: '/bʁa.ke/', mean: 'to point, to aim (a light, a camera) at', ex: 'Le photographe a braqué son objectif sur la mariée.', exEn: 'The photographer aimed his lens at the bride.' }],
  ['pour remplir le vide.', 'remplir', 'vide', { tag: 'expression', word: 'remplir le vide', ipa: '/ʁɑ̃.pliʁ lə vid/', mean: 'to fill the silence, to fill the void', ex: 'Il allume la télé juste pour remplir le vide.', exEn: 'He turns on the TV just to fill the silence.' }],
  ['plus elle trouvait de créneaux dans ma soirée.', 'créneaux', 'créneaux', { tag: 'nom masculin', word: 'un créneau', ipa: '/œ̃ kʁe.no/', mean: 'a (time) slot', ex: 'J\'ai un créneau libre jeudi à quinze heures.', exEn: 'I have a free slot on Thursday at 3 pm.' }],
  ['et prend ses distances sans un mot,', 'prend', 'distances', { tag: 'expression', word: 'prendre ses distances', ipa: '/pʁɑ̃.dʁə se dis.tɑ̃s/', mean: 'to distance yourself, to pull away', ex: 'Après la dispute, il a pris ses distances avec le groupe.', exEn: 'After the argument, he pulled away from the group.' }],
  ['c\'est de me mêler aux disputes et aux commérages.', 'commérages', 'commérages', { tag: 'nom masculin', word: 'les commérages', ipa: '/le kɔ.me.ʁaʒ/', mean: 'gossip', ex: 'Je n\'aime pas les commérages à la machine à café.', exEn: 'I don\'t like the gossip at the coffee machine.' }],
  ['Là, j\'ai repris la main sur ma réponse.', 'repris', 'main', { tag: 'expression', word: 'reprendre la main (sur)', ipa: '/ʁə.pʁɑ̃.dʁə la mɛ̃/', mean: 'to take back control (of)', ex: 'Après un mauvais début, l\'équipe a repris la main sur le match.', exEn: 'After a bad start, the team took back control of the match.' }],
  ['si tu vas te planter.', 'te', 'planter', { tag: 'verbe', word: 'se planter (familier)', ipa: '/sə plɑ̃.te/', mean: 'to fail, to mess up (informal)', ex: 'Je me suis planté à l\'examen du permis.', exEn: 'I flunked my driving test.' }],
  ['qu\'on doit rentabiliser chaque minute.', 'rentabiliser', 'rentabiliser', { tag: 'verbe', word: 'rentabiliser', ipa: '/ʁɑ̃.ta.bi.li.ze/', mean: 'to make (something) pay, to get the most out of', ex: 'Les billets étaient chers, alors on veut rentabiliser la journée.', exEn: 'The tickets were expensive, so we want to get the most out of the day.' }],
  ['mais qui ont un peu de pudeur', 'pudeur', 'pudeur', { tag: 'nom féminin', word: 'la pudeur', ipa: '/la py.dœʁ/', mean: 'reserve, modesty (about showing feelings)', ex: 'Par pudeur, il ne parle jamais de ses soucis.', exEn: 'Out of reserve, he never talks about his worries.' }],
  ['Quand on a raccroché,', 'raccroché', 'raccroché', { tag: 'verbe', word: 'raccrocher', ipa: '/ʁa.kʁɔ.ʃe/', mean: 'to hang up (the phone)', ex: 'Elle a raccroché sans dire au revoir.', exEn: 'She hung up without saying goodbye.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Bonjour tout le monde', 'Moi, c\'est Léa.'], place: 'papier', beats: [
    { c: 'Bonjour tout le monde', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Le pouvoir du silence', y: 290, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa.', w: 'Léa.', do: 'write', text: 'Léa & Mathieu', x: 960, y: 600, size: 110, color: '#b8552a' },
  ] },
  { c: ['Que tu sois dans le métro, chez toi', 'avant de retourner au bureau,'], place: 'papier', beats: [
    { c: 'Que tu sois dans le métro, chez toi', w: 'Que', do: 'icons', y: 380, items: [
      { icon: 'voyage', label: 'dans le métro', c: 'Que tu sois dans le métro, chez toi', w: 'métro' }, { icon: 'x:home', label: 'chez toi', c: 'Que tu sois dans le métro, chez toi', w: 'toi' },
      { icon: 'cafe', label: 'ton café', c: 'ou en train de finir ton café', w: 'café' }, { icon: 'travail', label: 'au bureau', c: 'avant de retourner au bureau,', w: 'bureau' }] },
  ] },
  { c: ['Si un mot t\'échappe, laisse passer la phrase.', 'à nous suivre même quand on rate un petit bout.'], place: 'papier', beats: [
    { c: 'Si un mot t\'échappe, laisse passer la phrase.', w: 'Si', do: 'thread', y: 460, title: 'Le fil de la conversation', days: [
      { v: 'ok', day: '…', c: 'Si un mot t\'échappe, laisse passer la phrase.', w: 'Si' }, { v: 'gap', day: '?', text: 'un mot t\'échappe', c: 'Si un mot t\'échappe, laisse passer la phrase.', w: 'échappe' },
      { v: 'ok', day: '…', text: 'la réplique suivante', c: 'Très souvent, la réplique suivante suffit', w: 'réplique' }, { v: 'ok', day: '…', text: 'on retrouve le fil', c: 'pour retrouver le fil.', w: 'fil' },
      { v: 'ok', day: '…', c: 'à nous suivre même quand on rate un petit bout.', w: 'suivre' }] },
  ] },
  { c: ['je t\'ai perdu samedi soir.', 'assez souple ce soir-là.'], place: 'papier', beats: [
    { c: 'je t\'ai perdu samedi soir.', w: 'perdu', do: 'chat', x: 620, y: 400, title: 'Samedi soir', msgs: [{ text: 'On rentre bientôt', who: 'Mathieu', c: 'c\'était « On rentre bientôt ».', w: 'rentre' }, { text: '?', me: true, c: 'assez souple ce soir-là.', w: 'souple' }] },
    { c: '« Bientôt » a pris un sens', w: 'Bientôt', do: 'clock', x: 1350, y: 400, d: 3, turns: 3 },
    { c: 'assez souple ce soir-là.', w: 'souple', do: 'write', text: '« bientôt » = ???', x: 1350, y: 660, size: 64, color: '#b8552a' },
  ] },
  { c: ['Dans le petit café près du métro.', 'qu\'il se trompait sur un film.'], place: 'papier', beats: [
    { c: 'Dans le petit café près du métro.', w: 'café', do: 'flow', y: 400, items: [
      { text: 'un apéro', icon: 'cafe', c: 'Dans le petit café près du métro.', w: 'café' }, { text: 'fromage, pain, vin', icon: 'k:fromage', c: 'On a commandé une planche de fromage,', w: 'fromage' },
      { text: '« chez moi »', icon: 'x:home', c: '« On serait mieux chez moi ».', w: 'mieux' }, { text: 'minuit : une vidéo', icon: 'x:smartphone', c: 'À minuit, je cherchais encore une vidéo', w: 'minuit' }] },
  ] },
  // ---------- after 2 min: one per anecdote ----------
  { c: ['Chez moi, il faisait encore gris', 'avec du thé que j\'ai réussi à boire chaud.'], place: 'papier', tag: 'Léa|un samedi calme', beats: [
    { c: 'Chez moi, il faisait encore gris', w: 'gris', do: 'icons', y: 340, items: [
      { icon: 'pluie', label: 'il fait gris', c: 'Chez moi, il faisait encore gris', w: 'gris' }, { icon: 'k:soupe', label: 'une soupe', c: 'J\'ai mis une soupe à cuire', w: 'soupe' },
      { icon: 'lecture', label: 'mon livre', c: 'et j\'ai repris mon livre.', w: 'livre' }] },
    { c: 'dans le métro toute la semaine,', w: 'métro', do: 'vs', y: 640, left: { icon: 'b:calendar', label: '8 pages' }, right: { icon: 'lecture', label: '1 chapitre !' }, mid: '→' },
  ] },
  { c: ['qu\'on oublie le pouvoir', 'peut vraiment changer ta vie.'], place: 'papier', beats: [
    { c: 'qu\'on oublie le pouvoir', w: 'pouvoir', do: 'title', text: 'Le pouvoir du silence', sub: 'se concentrer sur soi', y: 360, mark: 'silence' },
  ] },
  { c: ['Une phrase en suspens…', 'de trouver la phrase que tu voulais vraiment dire.'], place: 'papier', beats: [
    { c: 'Une phrase en suspens…', w: 'phrase', do: 'pause', y: 420, title: 'Une phrase en suspens', pauseAt: { c: 'puis tu prends une gorgée de café', w: 'gorgée' }, text: 'une gorgée de café…', playAt: { c: 'de trouver la phrase que tu voulais vraiment dire.', w: 'trouver' }, after: 'la phrase qu\'on voulait vraiment dire' },
  ] },
  { c: ['Et c\'est là que je vois le projecteur.', 'à penser à leur propre vie.'], place: 'papier', beats: [
    { c: 'Et c\'est là que je vois le projecteur.', w: 'projecteur', do: 'spotlight', y: 450, eyes: 4, title: 'Le projecteur', dimAt: { c: 'alors que les gens étaient trop occupés', w: 'occupés' }, others: ['ma pince', 'mes répétitions', 'ma série', 'ma journée'] },
  ] },
  { c: ['Je venais de présenter un texte', 'raccourcis la dernière phrase ».'], place: 'papier', tag: 'Léa|au bureau', beats: [
    { c: 'Je venais de présenter un texte', w: 'présenter', do: 'gap', y: 420, title: 'Le blanc', say: 'Voici mon texte pour la campagne.', who: 'Léa',
      fills: [{ text: 'un autre titre ?', c: 'alors j\'ai proposé trois autres titres.', w: 'titres' }, { text: 'et un troisième…', c: 'Le troisième commençait', w: 'troisième' }, { text: '« Ensemble, autrement »', c: 'par « Ensemble, autrement »,', w: 'Ensemble' }],
      waitAt: { c: 'J\'ai posé mes deux pieds au sol', w: 'pieds' }, reply: { text: 'Garde le titre, raccourcis la dernière phrase.', who: 'ma collègue', c: 'et m\'a dit « Garde le titre,', w: 'Garde' } },
  ] },
  { c: ['Le jeudi suivant, quand elle m\'a appelée,', '« Samedi, je pourrai vraiment t\'écouter ».'], place: 'papier', tag: 'Léa|le jeudi suivant', beats: [
    { c: 'Le jeudi suivant, quand elle m\'a appelée,', w: 'jeudi', do: 'shield', y: 420, title: 'Ma soirée', core: { icon: 'k:tasses', label: 'mon thé, mon calme' },
      items: [{ text: 'avec quoi ?', c: 'Le jeudi suivant, quand elle m\'a appelée,', w: 'appelée' }, { text: 'pourquoi ?', c: 'Et quand elle t\'a demandé pourquoi ?', w: 'pourquoi' }, { text: 'jusqu\'à quelle heure ?', c: 'J\'ai senti la liste arriver.', w: 'liste' }],
      raiseAt: { c: 'j\'ai dit « Ce soir, je ne suis pas disponible.', w: 'disponible' }, label: 'Samedi, je pourrai vraiment t\'écouter.', labelAt: { c: '« Samedi, je pourrai vraiment t\'écouter ».', w: 'Samedi' } },
  ] },
  { c: ['« Mathieu répond toujours après trois jours,', 'on avait une baguette et zéro dispute.'], place: 'papier', tag: 'Mathieu|le groupe du dîner', beats: [
    { c: '« Mathieu répond toujours après trois jours,', w: 'Mathieu', do: 'draft', y: 410, to: 'Dîner samedi', msgs: [{ who: 'un ami', text: 'Mathieu répond toujours après trois jours, sauf pour le fromage.' }],
      text: 'Pour information, j\'avais confirmé l\'heure du dîner la veille…', typeAt: { c: 'J\'ai écrit une réponse', w: 'écrit' },
      saveAt: { c: 'quand tu as laissé le message en brouillon ?', w: 'brouillon' }, reply: { who: 'quelqu\'un', text: 'Qui apporte le pain ?', c: 'Quelqu\'un a demandé qui apportait le pain.', w: 'pain' } },
  ] },
  { c: ['chaque réaction ajoute une bûche au feu.', 'de ne pas nourrir une provocation'], place: 'papier', beats: [
    { c: 'chaque réaction ajoute une bûche au feu.', w: 'chaque', do: 'fire', y: 400, title: 'Une petite dispute',
      logs: [{ text: 'une réaction', c: 'chaque réaction ajoute une bûche au feu.', w: 'bûche' }, { text: 'je me défends', c: 'Tu te défends, l\'autre réplique,', w: 'défends' }, { text: 'l\'autre réplique', c: 'Tu te défends, l\'autre réplique,', w: 'réplique' }],
      outAt: { c: 'de ne pas nourrir une provocation', w: 'nourrir' }, outText: 'ne pas nourrir le feu' },
  ] },
  { c: ['J\'ai mis l\'eau à chauffer pour le thé', 'de pomme de terre du côté de sa mère.'], place: 'papier', tag: 'Léa|le crayon ressort', beats: [
    { c: 'J\'ai mis l\'eau à chauffer pour le thé', w: 'chauffer', do: 'draw', icon: 'k:bouilloire', x: 460, y: 340, size: 240, label: 'l\'eau chauffe' },
    { c: 'et j\'ai dessiné la tasse en attendant.', w: 'tasse', do: 'draw', icon: 'k:tasses', x: 960, y: 340, size: 240, label: 'la tasse' },
    { c: 'Le lendemain j\'ai dessiné la cuillère,', w: 'cuillère', do: 'draw', icon: 'k:cuillere', x: 1460, y: 340, size: 240, label: 'la cuillère' },
    { c: 'et après, j\'ai refait le citron.', w: 'citron', do: 'write', text: 'et le citron !', x: 640, y: 600, size: 90, color: '#c9a24a' },
    { c: 'Un citron reconnaissable.', w: 'reconnaissable', do: 'stamp', text: 'reconnaissable', x: 1320, y: 620, color: '#4f7a4b' },
  ] },
  { c: ['Préserver un objectif, c\'est le garder à l\'abri', 'avant de montrer sa première feuille.'], place: 'papier', beats: [
    { c: 'Préserver un objectif, c\'est le garder à l\'abri', w: 'Préserver', do: 'seedling', y: 400, title: 'Un objectif à l\'abri',
      steps: [{ text: 'à l\'abri', c: 'Préserver un objectif, c\'est le garder à l\'abri', w: 'abri' }, { text: 'le temps qu\'il prenne forme', c: 'le temps qu\'il prenne forme.', w: 'forme' }, { text: 'des racines sous terre', c: 'Comme une graine qui fait ses racines sous terre', w: 'racines' }],
      showAt: { c: 'avant de montrer sa première feuille.', w: 'montrer' }, showText: 'sa première feuille' },
  ] },
  { c: ['De lui proposer un café le dimanche d\'après.', 'c\'était la décision que tu pouvais garder.'], place: 'papier', tag: 'Mathieu|onze heures', beats: [
    { c: 'De lui proposer un café le dimanche d\'après.', w: 'café', do: 'vs', y: 380, left: { icon: 'cafe', label: 'un café dimanche' }, right: { icon: 'x:clock', label: 'rentrer à 23 h' }, mid: '+' },
    { c: 'c\'était la décision que tu pouvais garder.', w: 'décision', do: 'stamp', text: 'les deux !', x: 960, y: 640, color: '#4f7a4b' },
  ] },
  { c: ['Dimanche, vers six heures,', '« Oui, j\'ai fait de la soupe et j\'ai lu ».'], place: 'papier', tag: 'Léa|l\'appel du dimanche', beats: [
    { c: 'Dimanche, vers six heures,', w: 'Dimanche', do: 'call', x: 600, y: 400, who: 'Mamie', icon: 'famille', sub: 'dimanche, 18 h', acceptAt: { c: 'j\'ai appelé ma grand-mère comme d\'habitude.', w: 'appelé' } },
    { c: '« Oui, j\'ai fait de la soupe et j\'ai lu ».', w: 'soupe', do: 'write', text: '« de la soupe, un livre »', x: 1380, y: 420, size: 64, color: '#2f4d7a' },
  ] },
  { c: ['Je crois que la vraie paix ressemble', 'Ce changement, à l\'intérieur,'], place: 'papier', beats: [
    { c: 'Je crois que la vraie paix ressemble', w: 'paix', do: 'hum', y: 400, title: 'La vraie paix', source: 'le frigo', stopAt: { c: 'à une pièce où le frigo vient de s\'arrêter.', w: 'arrêter' }, quiet: 'silence…',
      after: [{ text: 'une gorgée', icon: 'cafe', c: 'Tu prends une gorgée', w: 'gorgée' }, { text: 'autre chose', icon: 'pluie', c: 'tu peux entendre autre chose,', w: 'autre' }, { text: 'tout petit', icon: 'k:cuillere', c: 'même si c\'est tout petit.', w: 'petit' }] },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const AT = ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm', 'dimAt', 'outAt', 'cutAt', 'offAt', 'breakAt', 'openAt', 'foundAt', 'onAt', 'handAt', 'thanksAt', 'sortAt', 'cue', 'routine', 'reward', 'swap',
  'crossAt', 'short', 'tiredAt', 'doneAt', 'pullAt', 'relapseAt', 'after', 'delay', 'marginAt', 'long', 'heartsAt', 'waitAt', 'raiseAt', 'saveAt', 'typeAt', 'showAt', 'stopAt', 'reply'];
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    const sub = it => { if (typeof it !== 'object' || Array.isArray(it)) return it; const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of AT) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['fills', 'logs', 'after', 'items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes', 'marks', 'strokes', 'rings', 'stops', 'tries', 'days', 'pings', 'blocks']) if (Array.isArray(r[k])) r[k] = r[k].map(sub);
    for (const k of [...AT, 'left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
