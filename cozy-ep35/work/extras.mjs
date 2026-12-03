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
  ['O, U, I. Et un point.', 'e=question r=rire'],
  ['Tu enquêtes sur un point.', 'e=rire r=gene'],
  ['Voilà. On a trouvé une information.', 'e=rire'],
  ['J\'étais parti très loin de cette information.', 'e=gene'],
  ['Vous pouvez commencer par', J({ mode: 'idiom', bg: 'liege', expr: 'se faire des films', literal: 'to make films for yourself', meaning: 'to imagine things, to overthink', icon: 'telephone', ex: 'Il n\'a pas répondu ? Ne te fais pas de films.', exEn: 'He didn\'t reply? Don\'t imagine the worst.', meaningAt: 2 })],
  ['sans préciser pourquoi.', 'BE'],
  ['Ah. Le fameux message.', 'e=idee'],
  ['Je rate mon arrêt.', 'e=gene r=rire'],
  ['Elle avait eu une soirée très chargée', 'e=rire'],
  ['Le message disait de refaire l\'affiche ?', 'e=question'],
  ['Mais je voulais prendre les devants.', J({ mode: 'word', bg: 'carnet', note: '= agir avant que l\'autre personne me le demande', icon: 'travail' })],
  ['de ce qu\'elle allait me demander.', 'BE'],
  ['Ça fait drôle de voir les deux ensemble.', 'e=surpris'],
  ['Je l\'ai laissée à côté de mon ordinateur.', 'i=travail:mon ordinateur'],
  ['Elle a répondu tout de suite ?', 'e=question'],
  ['Toute une soirée de suspense pour un carré.', 'e=rire r=rire'],
  ['En même temps, s\'il est dix heures du soir', 'i=temps:dix heures du soir'],
  ['Elle prenait déjà beaucoup les devants,', 'e=rire r=rire'],
  ['Est-ce que ça vous est déjà arrivé, à vous ?', J({ mode: 'compare', bg: 'craie', title: 'Lu ou imaginé ?', left: { head: 'J\'ai lu', sub: 'les mots exacts', items: [{ text: '« Deux minutes demain matin ? »', at: 3 }] }, right: { head: 'J\'ai imaginé', sub: 'mon film', items: [{ text: '« Elle trouve l\'affiche ratée »', at: 4 }] } })],
  ['Ce que j\'ai imaginé, c\'est… »', 'BE'],
  ['Je trouve son silence très long.', 'e=gene'],
  ['La crêpe un peu triste.', 'e=triste r=rire'],
  ['Bien joué.', 'e=coeur'],
  ['La critique était terrible.', 'e=rire r=rire'],
  ['Ça me parle pour le français aussi.', 'i=etudes:le français'],
  ['et vous vous dites « Mon français est mauvais ».', J({ mode: 'truefalse', bg: 'liege', q: '« Pardon ? » veut dire : « Ton français est mauvais. »', answer: false, reveal: 1, explain: 'Peut-être un bus… ou un seul mot à répéter.' })],
  ['que vous n\'avez pas entendu ? »', 'BE'],
  ['Elle s\'en est voulu ?', 'e=question'],
  ['Je vois très bien.', 'e=coeur'],
  ['Ah oui. Un garage, un vélo.', 'e=idee'],
  ['Elle pouvait prendre du recul', J({ mode: 'word', bg: 'carnet', word: 'prendre du recul', tag: 'expression', ipa: '/pʁɑ̃dʁ dy ʁə.kyl/', mean: 'to step back', note: '= regarder une situation avec un peu de distance', icon: 'nature' })],
  ['Son appel lui a permis', 'BE'],
  ['Parfois, la prochaine chose est simplement', 'i=courses:les courses'],
  ['Tu as un exemple ?', 'e=question'],
  ['c\'est un article sur les loutres.', 'e=rire r=rire'],
  ['Tu peux mettre cette question de côté.', J({ mode: 'dodont', bg: 'craie', title: 'Quand je me disperse', doHead: 'Ça m\'aide', dontHead: 'Ça me disperse', do: [{ text: 'un petit papier devant l\'écran', at: 0 }, { text: 'mettre la question de côté', at: 0 }, { text: 'une seule chose à la fois', at: 4 }], dont: [{ text: 'l\'article sur les loutres', at: 1 }, { text: 'tout chercher tout de suite', at: 2 }] })],
  ['parce qu\'elles comptent vraiment.', 'BE'],
  ['Mets le prénom et le moment.', 'e=idee'],
  ['a déjà suffisamment de questions.', 'e=rire r=rire'],
  ['Essayez aussi pendant l\'écoute.', 'i=musique:l\'écoute'],
  ['Vous pouvez aussi dire « Je ne sais pas encore ».', J({ mode: 'transform', bg: 'liege', title: 'Laisser de la place', from: '*Elle ne viendra pas.*', to: '*Je ne sais pas encore si* elle viendra.', fromTag: 'je décide', toTag: 'je laisse de la place', label: '+ je ne sais pas encore', en: 'I don\'t know yet if she\'ll come.', changeAt: 3 })],
  ['il y a de la place pour sa réponse.', 'BE'],
  ['Trente secondes suffisent', 'i=temps:trente secondes'],
  ['Et si vous préférez l\'écrire,', 'i=lecture:l\'écrire'],
  ['Ensuite, « tirer des conclusions ».', J({ mode: 'quiz', bg: 'carnet', q: '« Tirer des conclusions », c\'est…', options: ['arriver à une idée à partir de ce qu\'on observe', 'tirer sur une corde', 'finir une réunion'], answer: 0, reveal: 2, explain: 'Trop tôt ? Il manque peut-être des informations.' })],
  ['« Avant de tirer des conclusions. »', 'BE'],
  ['« Ressasser », c\'est repenser sans arrêt', J({ mode: 'fill', bg: 'craie', sentence: 'Je ___ encore cette dispute.', answer: 'ressasse', hint: 'ressasser = repenser sans arrêt', en: 'I\'m still dwelling on that argument.', reveal: 4 })],
  ['Répétez la première phrase.', 'BE'],
  ['Si vous retenez cette dernière question,', J({ mode: 'match', bg: 'liege', title: 'On récapitule !', pairs: [['se faire des films', 'to imagine things'], ['tirer des conclusions', 'to jump to conclusions'], ['ressasser', 'to dwell on'], ['prendre du recul', 'to step back'], ['reprendre le fil', 'to pick up the thread']], reveal: 3 })],
  ['en commentaire.', ''],
  ['avec nos conversations,', 'i=amis:nos conversations'],
  ['Merci d\'avoir passé ce moment avec nous.', 'e=coeur'],
  ['Et alors ?', 'e=question'],
  ['Ah, encore un point.', 'e=rire r=rire'],
  ['Oui. Cette fois, j\'ai compris le message.', 'e=idee'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
// match board closes on « en commentaire. » after the recap pairs
extra[F('Vous pouvez nous laisser votre exemple', 0)] += ' BE';
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i].trim()).join('\n') + '\n');

const V = [
  ['Tu enquêtes sur un point.', 'enquêtes', 'sur', { tag: 'verbe', word: 'enquêter sur', ipa: '/ɑ̃.ke.te syʁ/', mean: 'to investigate', ex: 'La police enquête sur un vol à la gare.', exEn: 'The police are investigating a theft at the station.' }],
  ['D\'ici là, laissez-vous porter par la conversation.', 'laissez-vous', 'porter', { tag: 'expression', word: 'se laisser porter', ipa: '/sə le.se pɔʁ.te/', mean: 'to go with the flow, to let yourself be carried', ex: 'En vacances, je me laisse porter.', exEn: 'On holiday, I just go with the flow.' }],
  ['Mais je voulais prendre les devants.', 'prendre', 'devants', { tag: 'expression', word: 'prendre les devants', ipa: '/pʁɑ̃dʁ le də.vɑ̃/', mean: 'to take the initiative, to get ahead of things', ex: 'J\'ai pris les devants et j\'ai réservé la table.', exEn: 'I took the initiative and booked the table.' }],
  ['que mon téléphone avait du réseau.', 'avait', 'réseau', { tag: 'expression', word: 'avoir du réseau', ipa: '/a.vwaʁ dy ʁe.zo/', mean: 'to have (phone) signal', ex: 'À la montagne, on n\'a pas toujours du réseau.', exEn: 'In the mountains, you don\'t always have signal.' }],
  ['Exactement. J\'ai effacé le brouillon.', 'effacé', 'effacé', { tag: 'verbe', word: 'effacer', ipa: '/e.fa.se/', mean: 'to delete, to erase', ex: 'J\'ai effacé la photo par erreur.', exEn: 'I deleted the photo by mistake.' }],
  ['elle mâche, elle dit « Pas mal ».', 'mâche', 'mâche', { tag: 'verbe', word: 'mâcher', ipa: '/ma.ʃe/', mean: 'to chew', ex: 'Mâche bien avant d\'avaler !', exEn: 'Chew well before you swallow!' }],
  ['Mais pendant qu\'elle fouillait dans le tiroir,', 'fouillait', 'fouillait', { tag: 'verbe', word: 'fouiller', ipa: '/fu.je/', mean: 'to rummage, to search through', ex: 'Il fouille dans son sac pour trouver ses clés.', exEn: 'He rummages in his bag to find his keys.' }],
  ['elle avait parlé assez sèchement', 'sèchement', 'sèchement', { tag: 'adverbe', word: 'sèchement', ipa: '/sɛʃ.mɑ̃/', mean: 'curtly, sharply', ex: 'Le serveur nous a répondu sèchement.', exEn: 'The waiter answered us curtly.' }],
  ['J\'ouvre un onglet pour le chercher.', 'un', 'onglet', { tag: 'nom masculin', word: 'un onglet', ipa: '/œ̃.n‿ɔ̃.ɡlɛ/', mean: 'a (browser) tab', ex: 'J\'ai vingt onglets ouverts sur mon ordinateur.', exEn: 'I have twenty tabs open on my computer.' }],
  ['et je découvre une énigme.', 'une', 'énigme', { tag: 'nom féminin', word: 'une énigme', ipa: '/y.n‿e.niɡm/', mean: 'a riddle, a mystery', ex: 'Pourquoi le chat dort dans l\'évier ? C\'est une énigme.', exEn: 'Why does the cat sleep in the sink? It\'s a mystery.' }],
  ['Et si tu te surprends à partir ailleurs ?', 'te', 'à', { tag: 'expression', word: 'se surprendre à', ipa: '/sə syʁ.pʁɑ̃dʁ a/', mean: 'to catch yourself (doing something)', ex: 'Je me suis surpris à chanter dans le métro.', exEn: 'I caught myself singing on the metro.' }],
  ['Vous pouvez même choisir une seule réplique', 'réplique', 'réplique', { tag: 'nom féminin', word: 'une réplique', ipa: '/yn ʁe.plik/', mean: 'a line (of dialogue), a reply', ex: 'C\'est ma réplique préférée du film.', exEn: 'That\'s my favourite line in the film.' }],
  ['Aujourd\'hui, je sais qu\'il était en déplacement. »', 'était', 'déplacement', { tag: 'expression', word: 'être en déplacement', ipa: '/ɛtʁ ɑ̃ de.plas.mɑ̃/', mean: 'to be away (on a business trip)', ex: 'Ma cheffe est en déplacement à Lyon cette semaine.', exEn: 'My boss is away in Lyon this week.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Bonjour tout le monde', 'autour d\'un café.'], place: 'papier', beats: [
    { c: 'Bonjour tout le monde', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Une petite pensée qui prend toute la place', y: 290, mark: 'Cozy', until: { c: 'Ici, on parle du quotidien en français,', w: 'Ici' } },
    { c: 'Moi, c\'est Léa.', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a', until: { c: 'Ici, on parle du quotidien en français,', w: 'Ici' } },
    { c: 'Et moi, c\'est Mathieu.', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398', until: { c: 'Ici, on parle du quotidien en français,', w: 'Ici' } },
    { c: 'Ici, on parle du quotidien en français,', w: 'quotidien', do: 'icons', y: 380, items: [
      { icon: 'x:home', label: 'le quotidien', c: 'Ici, on parle du quotidien en français,', w: 'quotidien' }, { icon: 'x:e-happy', label: 'tranquillement', c: 'tranquillement, comme on le ferait', w: 'tranquillement' },
      { icon: 'cafe', label: 'autour d\'un café', c: 'autour d\'un café.', w: 'café' }] },
  ] },
  { c: ['Un message compliqué ?', 'elle met au moins un point d\'exclamation.'], place: 'papier', tag: 'Mathieu|le message de sa sœur', beats: [
    { c: 'Un message compliqué ?', w: 'message', do: 'inspect', msg: 'Oui.', detail: '.', from: 'ma sœur', clues: [
      { text: 'trois lettres', c: 'Il y a trois lettres.', w: 'lettres' }, { text: 'et un point…', c: 'O, U, I. Et un point.', w: 'point' },
      { text: 'pas de point d\'exclamation !', c: 'elle met au moins un point d\'exclamation.', w: 'exclamation' }] },
  ] },
  { c: ['J\'ai même remonté la conversation', 'Voilà. On a trouvé une information.'], place: 'papier', tag: 'Mathieu|l\'enquête', beats: [
    { c: 'J\'ai même remonté la conversation', w: 'remonté', do: 'chat', x: 470, y: 410, msgs: [
      { text: 'Oui !', who: 'ma sœur', c: 'J\'ai même remonté la conversation', w: 'conversation' }, { text: 'Oui !!', who: 'ma sœur', c: 'pour comparer avec ses anciens « oui ».', w: 'comparer' },
      { text: 'Oui.', who: 'ma sœur', c: 'pour comparer avec ses anciens « oui ».', w: 'oui' }] },
    { c: 'Et est-ce qu\'elle veut du comté ?', w: 'comté', do: 'draw', icon: 'k:fromage', x: 1400, y: 300, size: 240, label: 'du comté ?' },
    { c: 'Oui.', w: 'Oui.', do: 'stamp', text: 'Oui = oui', x: 1400, y: 600, color: '#4f7a4b' },
    { c: 'Voilà. On a trouvé une information.', w: 'information', do: 'note', text: 'Information trouvée !', x: 1450, y: 160, rot: 3 },
  ] },
  { c: ['Si vous êtes au niveau B1 ou B2,', 'ce qu\'on imagine et ce qu\'on peut vérifier.'], place: 'papier', beats: [
    { c: 'Si vous êtes au niveau B1 ou B2,', w: 'niveau', do: 'stamp', text: 'B1 · B2', x: 1500, y: 250, color: '#5b7398' },
    { c: 'où une petite pensée prend toute la place.', w: 'pensée', do: 'dream', icon: 'x:question', label: 'une petite pensée', x: 520, y: 330 },
    { c: 'on fait la différence entre ce qu\'on sait,', w: 'sait', do: 'list', title: 'La différence entre…', x: 1100, y: 470, items: [
      { text: 'ce qu\'on sait', icon: 'x:yes', c: 'on fait la différence entre ce qu\'on sait,', w: 'sait' }, { text: 'ce qu\'on imagine', icon: 'x:e-wow', c: 'ce qu\'on imagine et ce qu\'on peut vérifier.', w: 'imagine' },
      { text: 'ce qu\'on peut vérifier', icon: 'x:target', c: 'ce qu\'on imagine et ce qu\'on peut vérifier.', w: 'vérifier' }] },
  ] },
  { c: ['Ça vous arrive de relire un message', 'est déjà passé à autre chose ?'], place: 'papier', beats: [
    { c: 'Ça vous arrive de relire un message', w: 'relire', do: 'draw', icon: 'x:smartphone', x: 480, y: 330, size: 240, label: 'relire un message' },
    { c: 'pour essayer de deviner le ton de la personne ?', w: 'deviner', do: 'draw', icon: 'x:question', x: 960, y: 330, size: 220, label: 'deviner le ton' },
    { c: 'Ou de repenser à une phrase que vous avez dite,', w: 'repenser', do: 'draw', icon: 'x:e-sad', x: 1440, y: 330, size: 220, label: 'repenser à une phrase' },
    { c: 'est déjà passé à autre chose ?', w: 'passé', do: 'write', text: '… et tout le monde est passé à autre chose', x: 960, y: 620, size: 64, color: '#b8552a' },
  ] },
  // ---------- after 2 min ----------
  { c: ['Vers cinq heures,', 'J\'étais prête à refaire l\'affiche.'], place: 'papier', tag: 'Léa|jeudi dernier', beats: [
    { c: 'Vers cinq heures,', w: 'heures', do: 'film', fact: '« Tu as deux minutes demain matin ? »', scenes: [
      { text: 'elle n\'aime pas l\'affiche', icon: 'x:e-sad', c: 'qu\'elle n\'aimait pas l\'affiche.', w: 'aimait' },
      { text: 'elle en a parlé à toute l\'équipe', icon: 'amis', c: 'à toute l\'équipe.', w: 'équipe' },
      { text: 'je refais l\'affiche !', icon: 'travail', c: 'J\'étais prête à refaire l\'affiche.', w: 'refaire' }] },
  ] },
  { c: ['J\'ai écrit la phrase exacte', 'Je lui avais inventé un avis complet.'], place: 'papier', tag: 'Léa|l\'enveloppe', beats: [
    { c: 'J\'ai écrit la phrase exacte', w: 'phrase', do: 'letter', width: 900, lines: [
      { text: 'Ce qu\'elle a écrit :', c: 'J\'ai écrit la phrase exacte', w: 'exacte' }, { text: '« Tu as deux minutes demain matin ? »', c: 'sur le dos d\'une enveloppe.', w: 'enveloppe' },
      { text: 'Ce que j\'ai imaginé :', c: 'En dessous, j\'ai écrit', w: 'dessous' }, { text: '« Elle trouve l\'affiche ratée. »', c: '« Elle trouve l\'affiche ratée ».', w: 'ratée' }] },
    { c: 'Je lui avais inventé un avis complet.', w: 'inventé', do: 'stamp', text: 'inventé !', x: 1500, y: 600, color: '#c8553d' },
  ] },
  { c: ['et j\'ai arrosé mes plantes.', 'Elle en avait besoin pour une publication.'], place: 'papier', tag: 'Léa|ce soir-là… et le lendemain', beats: [
    { c: 'et j\'ai arrosé mes plantes.', w: 'arrosé', do: 'draw', icon: 'k:plante', x: 500, y: 330, size: 260, label: 'une nouvelle feuille' },
    { c: 'Et le lendemain ?', w: 'lendemain', do: 'write', text: 'Le lendemain…', x: 1350, y: 220, size: 90, color: '#5b7398' },
    { c: 'en format carré.', w: 'carré', do: 'stamp', text: 'format carré', x: 1350, y: 430, color: '#b8552a' },
    { c: 'Elle en avait besoin pour une publication.', w: 'publication', do: 'note', text: 'Juste pour une publication !', x: 1350, y: 640, rot: -3 },
  ] },
  { c: ['Oui. D\'ailleurs, j\'ai pris mon téléphone', 'J\'avais déjà un moment pour m\'en occuper.'], place: 'papier', tag: 'Léa|10 h du soir', beats: [
    { c: 'Oui. D\'ailleurs, j\'ai pris mon téléphone', w: 'téléphone', do: 'chat', x: 470, y: 410, msgs: [
      { text: 'Si c\'est au sujet de l\'affiche, je peux…', me: true, c: '« Si c\'est au sujet de l\'affiche, je peux… »', w: 'sujet' }] },
    { c: 'Et là, tu étais repartie dans ton film.', w: 'film', do: 'draw', icon: 'x:e-wow', x: 1420, y: 250, size: 200, label: 'repartie dans mon film' },
    { c: 'Exactement. J\'ai effacé le brouillon.', w: 'effacé', do: 'stamp', text: 'brouillon effacé', x: 1420, y: 480, color: '#c8553d' },
    { c: '« On en parlera à neuf heures ».', w: 'neuf', do: 'note', text: 'On en parle à 9 h.', x: 1420, y: 650, rot: 3 },
  ] },
  { c: ['Samedi, j\'apporte un pain au levain à ma sœur.', 'Je trouve son silence très long.'], place: 'papier', tag: 'Mathieu|samedi', beats: [
    { c: 'Samedi, j\'apporte un pain au levain à ma sœur.', w: 'levain', do: 'draw', icon: 'repas', x: 430, y: 330, size: 300, label: 'un pain au levain' },
    { c: 'elle mâche, elle dit « Pas mal ».', w: 'Pas', do: 'write', text: '« Pas mal. »', x: 1450, y: 330, size: 120, color: '#b8552a' },
    { c: 'Et tu vois tout de suite ce fameux « pas ».', w: 'fameux', do: 'circle', x: 1350, y: 335, rx: 110, ry: 80 },
    { c: 'Je trouve son silence très long.', w: 'silence', do: 'note', text: 'un silence très long…', x: 1450, y: 620, rot: -3 },
  ] },
  { c: ['Tu fais quoi, toi, les jours où tu reprends', 'j\'avais quelque chose à faire.'], place: 'papier', tag: 'Mathieu|repasser la scène', beats: [
    { c: 'Tu fais quoi, toi, les jours où tu reprends', w: 'reprends', do: 'rewind', quote: 'Pas mal.', who: '— ma sœur', stress: 'Pas', replays: [
      { stress: 'Pas', c: 'quand même la scène dans ta tête ?', w: 'scène' }, { c: 'J\'essaie de me demander ce qui a vraiment changé', w: 'changé' },
      { stress: 'mal', c: 'Si j\'ai juste changé le ton du « pas mal »', w: 'ton' }],
      question: 'Est-ce que je peux sortir le pain cinq minutes plus tôt ?', stopAt: { c: 'Je peux la noter.', w: 'noter' } },
  ] },
  { c: ['à son père au téléphone.', 'Il voulait savoir si elle le voulait encore.'], place: 'papier', tag: 'Camille|un vendredi', beats: [
    { c: 'à son père au téléphone.', w: 'téléphone', do: 'draw', icon: 'telephone', x: 430, y: 300, size: 260, label: 'au téléphone' },
    { c: 'Elle coupait des poireaux,', w: 'poireaux', do: 'draw', icon: 'k:poireau', x: 1460, y: 300, size: 260, label: 'des poireaux' },
    { c: 'Elle m\'a dit « Je l\'ai trouvée dix fois.', w: 'dix', do: 'tally', id: 'ta', title: 'la phrase idéale', marks: [
      { c: 'Elle m\'a dit « Je l\'ai trouvée dix fois.', w: 'trouvée' }, { c: 'Elle m\'a dit « Je l\'ai trouvée dix fois.', w: 'dix' }, { c: 'Elle m\'a dit « Je l\'ai trouvée dix fois.', w: 'fois' },
      { c: 'J\'étais toujours dans ma cuisine ».', w: 'toujours' }, { c: 'J\'étais toujours dans ma cuisine ».', w: 'cuisine' }], until: { c: 'Exactement. Elle a fini par l\'appeler.', w: 'appeler' } },
    { c: 'Exactement. Elle a fini par l\'appeler.', w: 'appeler', do: 'call', who: 'Papa', icon: 'famille', acceptAt: { c: 'Elle lui a dit « Hier, j\'étais pressée', w: 'Hier' } },
    { c: 'Il lui a dit qu\'il avait retrouvé', w: 'retrouvé', do: 'note', text: 'son ancien vélo, dans le garage', x: 1460, y: 640, rot: 3 },
  ] },
  { c: ['Une fois, j\'ai envoyé', 'j\'essayais d\'attendre la sortie du magasin.'], place: 'papier', tag: 'Mathieu|un message d\'excuse', beats: [
    { c: 'Une fois, j\'ai envoyé', w: 'envoyé', do: 'chat', x: 470, y: 410, msgs: [{ text: 'Je suis désolé.', me: true, c: 'un message d\'excuse à quelqu\'un.', w: 'excuse' }] },
    { c: 'La personne n\'a répondu que le lendemain.', w: 'lendemain', do: 'write', text: 'réponse : le lendemain', x: 1350, y: 220, size: 70, color: '#5b7398' },
    { c: 'J\'ai choisi des oranges', w: 'oranges', do: 'draw', icon: 'courses', x: 1350, y: 430, size: 260, label: 'de vraies oranges' },
    { c: 'j\'essayais d\'attendre la sortie du magasin.', w: 'sortie', do: 'note', text: 'le téléphone ? après le magasin', x: 1350, y: 650, rot: -3 },
  ] },
  { c: ['Mercredi, je voulais écrire un mail', 'Un papier pour le mail et un autre pour'], place: 'papier', tag: 'Mathieu|mercredi', beats: [
    { c: 'Mercredi, je voulais écrire un mail', w: 'mail', do: 'tabs', y: 440, tabs: [
      { text: 'un mail pour l\'association', short: 'Nouveau mail', icon: 'x:mail', c: 'Mercredi, je voulais écrire un mail', w: 'mail' },
      { text: 'le nom de la salle ?', short: 'salle', icon: 'x:question', c: 'J\'ouvre un onglet pour le chercher.', w: 'chercher' },
      { text: 'un article sur les loutres', short: 'Les loutres', icon: 'nature', c: 'c\'est un article sur les loutres.', w: 'loutres' },
      { text: 'Mais… qu\'est-ce que je fais là ?', short: '???', icon: 'x:e-wow', c: 'j\'ai même regardé l\'adresse du site', w: 'adresse' }],
      note: { text: 'Finir le mail sur la salle', c: 'J\'écris « Finir le mail sur la salle »', w: 'Finir' },
      backAt: { c: 'le petit papier m\'aide à reprendre le fil.', w: 'reprendre' }, backText: 'on reprend le fil ✓' },
  ] },
  { c: ['Tu l\'as appelée ?', 'tu mérites de comprendre ce que tu as écrit.'], place: 'papier', tag: 'Léa|sa grand-mère', beats: [
    { c: 'J\'ai noté « Dimanche, dix-huit heures »,', w: 'Dimanche', do: 'note', text: 'Dimanche, 18 h : appeler Mamie', x: 460, y: 330, rot: -3 },
    { c: 'Moi, j\'écris souvent « appeler »', w: 'appeler', do: 'note', text: 'appeler', x: 1450, y: 300, rot: 3 },
    { c: 'sans préciser qui.', w: 'qui', do: 'write', text: '… qui ?', x: 1450, y: 470, size: 100, color: '#c8553d' },
    { c: 'Mets le prénom et le moment.', w: 'prénom', do: 'list', title: 'Sur ma liste', x: 960, y: 560, items: [{ text: 'le prénom', icon: 'x:yes', c: 'Mets le prénom et le moment.', w: 'prénom' }, { text: 'le moment', icon: 'x:clock', c: 'Mets le prénom et le moment.', w: 'moment' }] },
  ] },
  { c: ['Tiens, celle-ci.', 'Une seule chose, qui tient sur un bout de papier.'], place: 'papier', beats: [
    { c: 'Tiens, celle-ci.', w: 'celle-ci', do: 'karaoke', y: 330, lines: [{ text: 'Je reviens à ce que j\'étais en train de faire.', sync: true, c: 'Je reviens à ce que j\'étais en train de faire.', w: 'Je' }] },
    { c: 'Une seule chose, qui tient sur un bout de papier.', w: 'chose', do: 'note', text: 'Une seule chose.', x: 960, y: 600, rot: -2 },
  ] },
  { c: ['La première phrase commence comme ça.', 'Je peux lui demander jeudi'], place: 'papier', beats: [
    { c: 'La première phrase commence comme ça.', w: 'première', do: 'triage', title: 'Trois petites phrases', items: [
      { text: 'J\'ai envoyé une invitation mardi.', col: 0, c: 'Moi, je sais que j\'ai envoyé une invitation mardi.', w: 'invitation' },
      { text: 'La personne a oublié de répondre ?', col: 1, c: 'Je me demande si la personne a oublié', w: 'oublié' },
      { text: 'Lui demander jeudi.', col: 2, c: 'Je peux lui demander jeudi', w: 'peux' }] },
  ] },
  { c: ['On revient sur cinq expressions.', 'Répétez juste la partie du milieu.'], place: 'papier', beats: [
    { c: 'On revient sur cinq expressions.', w: 'cinq', do: 'title', text: 'Cinq expressions', y: 200 },
    { c: 'je me faisais des films.', w: 'films', do: 'film', y: 520, fact: 'Oui.', factTag: 'le message', filmTag: 'mon film', scenes: [
      { text: 'une histoire entière', icon: 'x:e-wow', c: 'Je fabriquais une histoire entière', w: 'histoire' },
      { text: '« Il ne m\'a pas dit bonjour. »', icon: 'x:e-sad', c: 'Par exemple, « Il ne m\'a pas dit bonjour.', w: 'bonjour' }],
      cutAt: { c: 'il était loin. »', w: 'loin' }, cutText: 'il était loin !' },
  ] },
  { c: ['Attends, ma sœur vient de m\'écrire.', 'Oui. Cette fois, j\'ai compris le message.'], place: 'papier', tag: 'Mathieu|encore un point', beats: [
    { c: 'Attends, ma sœur vient de m\'écrire.', w: 'écrire', do: 'inspect', msg: 'Oui. Et prends-en assez pour deux.', detail: '.', from: 'ma sœur', clues: [],
      answer: 'message compris !', answerAt: { c: 'Oui. Cette fois, j\'ai compris le message.', w: 'Cette' } },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const AT = ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm', 'dimAt', 'outAt', 'cutAt', 'offAt', 'breakAt', 'openAt', 'foundAt', 'onAt', 'handAt', 'thanksAt', 'sortAt', 'cue', 'routine', 'reward', 'swap',
  'crossAt', 'short', 'tiredAt', 'doneAt', 'pullAt', 'relapseAt', 'after', 'delay', 'marginAt', 'long', 'heartsAt', 'cutAt', 'answerAt', 'backAt', 'stopAt', 'note'];
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    const sub = it => { if (typeof it !== 'object' || Array.isArray(it)) return it; const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of AT) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes', 'marks', 'strokes', 'rings', 'stops', 'tries', 'days', 'pings', 'blocks', 'scenes', 'clues', 'tabs', 'replays']) if (Array.isArray(r[k])) r[k] = r[k].map(sub);
    for (const k of [...AT, 'left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
