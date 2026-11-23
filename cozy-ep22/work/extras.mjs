// en1.src + extras (looked up by text, not index) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
let cur = 0;
// find chunk index whose text contains s, searching forward from the last hit (or from `from`)
const F = (s, from) => { const st = from ?? cur; const i = FR.findIndex((f, k) => k >= st && f.includes(n(s))); if (i < 0) throw new Error(`not found after ${st}: ${s}`); cur = i; return i; };

// ---------- extras: [text, "e=… r=… i=type:label B={…} BE"] ----------
const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['Très vite !', 'e=surpris'],
  ['C\'est déjà bien !', 'e=coeur'],
  ['dans sa boîte pendant trois mois', 'e=gene'],
  ['Mathieu ! Pourquoi ?', 'e=surpris'],
  ['Un titre un peu sérieux', 'e=rire'],
  ['Mon téléphone, par exemple', 'i=telephone:mon téléphone'],
  ['Et trente minutes disparaissent', 'e=triste'],
  ['Parfois, je suis même plus fatigué', 'e=fatigue'],
  ['Ah ! Ça, c\'est une compétence', 'e=rire'],
  ['Probablement. Et c\'est important', J({ mode: 'compare', bg: 'craie', title: 'Repos ou distraction ?', left: { head: 'le repos', sub: 'pour récupérer', items: [{ text: 'récupérer', at: 3 }, { text: 'du silence, du sommeil', at: 9 }, { text: 'une promenade', at: 10 }] }, right: { head: 'la distraction', sub: 'sans s\'en rendre compte', items: [{ text: 'des vidéos automatiquement', at: 4 }, { text: 'encore plus fatigués', at: 5 }] } })],
  ['de sommeil ou d\'une promenade', 'BE'],
  ['je me sens coupable', 'e=gene'],
  ['Merci, Léa. Je vais écrire', 'e=coeur'],
  ['« Quand j\'aurai moins de travail', 'i=voyage:je voyagerai'],
  ['Et le bon moment n\'est jamais arrivé', 'e=question'],
  ['Comme sortir avec mon appareil photo', J({ mode: 'idiom', bg: 'carnet', expr: 'à l\'autre bout du monde', literal: 'at the other end of the world', meaning: 'very far away', icon: 'voyage', ex: 'Ma sœur habite à l\'autre bout du monde.', exEn: 'My sister lives on the other side of the world.', meaningAt: 3 })],
  ['pour commencer à photographier', 'BE'],
  ['Ça semble très joli', 'e=coeur'],
  ['Oh non !', 'e=surpris'],
  ['raconté de vieilles histoires', 'e=rire'],
  ['que j\'aurais dû lui rendre visite', 'e=triste'],
  ['Pourtant, ces moments comptent', J({ mode: 'compare', bg: 'liege', title: 'Urgent ou important ?', left: { head: 'urgent', sub: 'tout de suite', items: [{ text: 'demande notre attention rapidement', at: 6 }] }, right: { head: 'important', sub: 'sans date limite', items: [{ text: 'a de la valeur', at: 7 }, { text: 'nos relations, notre santé', at: 9 }, { text: 'nos passions, nos projets', at: 10 }] } })],
  ['nos passions ou certains projets', 'BE'],
  ['Par exemple, décider d\'appeler un ami', 'i=amis:un ami'],
  ['Quand j\'étais étudiant', J({ mode: 'timeline', bg: 'carnet', title: 'Mathieu et l\'italien', items: [{ label: 'au début', text: 'une heure chaque soir', at: 4 }, { label: 'quelques jours', text: 'j\'ai abandonné', at: 7 }, { label: 'plus tard', text: 'dix minutes le matin', at: 12 }, { label: 'résultat', text: 'beaucoup mieux !', at: 15 }] })],
  ['Beaucoup trop ! Après quelques jours', 'e=rire'],
  ['de devoir trouver une heure entière', 'BE'],
  ['ou lire une petite histoire', 'i=lecture:une petite histoire'],
  ['Heureusement ! Parce que parfois', 'e=rire'],
  ['C\'est une bonne question', 'e=idee'],
  ['Comme un dîner avec des amis', 'i=repas:un dîner'],
  ['Peut-être que tu te mets trop de pression', 'e=coeur'],
  ['Ah bon ?', 'e=surpris'],
  ['la peur de commencer', 'e=gene'],
  ['Exactement. Quelqu\'un souhaite', J({ mode: 'dodont', bg: 'craie', title: 'Faire un premier pas', doHead: 'Essayer ✓', dontHead: 'Attendre ✗', do: [{ text: 'commencer avec des moyens simples', at: 5 }, { text: 'se renseigner', at: 22 }, { text: 'essayer une activité', at: 23 }], dont: [{ text: 'attendre le bon matériel', at: 2 }, { text: 'attendre une idée parfaite', at: 4 }, { text: 'repousser indéfiniment', at: 20 }] })],
  ['pour faire un premier pas', 'BE'],
  ['Absolument. Entre le travail, les enfants', 'i=famille:les enfants'],
  ['J\'étais tellement fatigué', 'e=fatigue'],
  ['Avec un bon repas et un film', 'i=repas:un bon repas'],
  ['Enfin ! Mes soirées cinéma', 'e=rire'],
  ['À condition de ne pas passer', 'e=rire'],
  ['Commençons avec « remettre au lendemain »', J({ mode: 'word', bg: 'liege', note: '= reporter une tâche ou un projet à plus tard', icon: 'temps', word: 'remettre au lendemain', tag: 'expression', ipa: '/ʁə.mɛtʁ o lɑ̃d.mɛ̃/', mean: 'to put off until tomorrow, to procrastinate', ex: 'Il ne faut pas remettre au lendemain ce qu\'on peut faire le jour même.', exEn: "Don't put off until tomorrow what you can do today." })],
  ['mes projets personnels au lendemain', 'BE'],
  ['Première phrase : « Je n\'ai jamais le temps', J({ mode: 'transform', bg: 'carnet', title: 'Plus naturel', from: 'Je n\'ai *jamais le temps*.', to: 'J\'ai *du mal à trouver* du temps.', fromTag: 'trop simple', toTag: 'plus naturel', label: 'avoir du mal à + infinitif', en: 'I struggle to find time.', changeAt: 1 })],
  ['est très chargé en ce moment', 'BE'],
  ['Troisième phrase', J({ mode: 'fill', bg: 'craie', sentence: 'J\'ai ___ à passer trop de temps en ligne.', answer: 'tendance', hint: 'avoir … à + infinitif', en: 'I tend to spend too much time online.', reveal: 2 })],
  ['distraire par mon téléphone. »', 'BE'],
  ['Cinquième phrase', J({ mode: 'transform', bg: 'liege', title: 'Parler du passé', from: 'Je *regrette d\'avoir attendu*.', to: 'Avec le recul, *j\'aurais aimé* commencer plus tôt.', fromTag: 'direct', toTag: 'plus nuancé', label: 'conditionnel passé', en: 'Looking back, I wish I had started earlier.', changeAt: 2 })],
  ['aussi longtemps à plus tard', 'BE'],
  ['Comme ça, je pourrai profiter de mon café', 'i=cafe:mon café'],
  ['Promis ! Parfois', 'e=rire'],
  ['Notre temps a de la valeur', 'e=idee'],
  ['Peut-être apprendre le français', J({ mode: 'match', bg: 'craie', title: 'Relie les expressions !', pairs: [['remettre au lendemain', 'to put off'], ['avoir des regrets', 'to have regrets'], ['prendre le temps de', 'to take the time to'], ['se laisser distraire', 'to get distracted'], ['profiter du moment présent', 'to enjoy the moment']] })],
  ['L\'important, c\'est de pratiquer', 'BE'],
  ['Merci beaucoup d\'avoir passé', 'e=coeur'],
  ['une promenade ou un petit pas', 'i=nature:une promenade'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Tu as eu des regrets', 'eu', 'regrets', { tag: 'expression', word: 'avoir des regrets', ipa: '/a.vwaʁ de ʁə.ɡʁɛ/', mean: 'to have regrets, to regret something', ex: 'Il n\'a aucun regret d\'avoir changé de ville.', exEn: 'He has no regrets about moving to another city.' }],
  ['n\'est pas nécessairement une perte de temps', 'une', 'temps', { tag: 'nom féminin', word: 'une perte de temps', ipa: '/yn pɛʁt də tɑ̃/', mean: 'a waste of time', ex: 'Cette réunion était une vraie perte de temps.', exEn: 'That meeting was a real waste of time.' }],
  ['je me laisse entraîner', 'me', 'entraîner', { tag: 'expression', word: 'se laisser entraîner', ipa: '/sə le.se ɑ̃.tʁe.ne/', mean: 'to get carried along, to let yourself be drawn in', ex: 'Je me suis laissé entraîner par mes amis au karaoké.', exEn: 'I let my friends drag me along to karaoke.' }],
  ['je me sens coupable', 'me', 'coupable', { tag: 'expression', word: 'se sentir coupable', ipa: '/sə sɑ̃.tiʁ ku.pabl/', mean: 'to feel guilty', ex: 'Elle se sent coupable d\'avoir oublié son anniversaire.', exEn: 'She feels guilty for forgetting his birthday.' }],
  ['des responsabilités et des imprévus', 'imprévus', 'imprévus', { tag: 'nom masculin', word: 'un imprévu', ipa: '/œ̃.n‿ɛ̃.pʁe.vy/', mean: 'something unexpected, an unforeseen event', ex: 'Désolé, j\'ai eu un imprévu, je serai en retard.', exEn: "Sorry, something came up, I'll be late." }],
  ['à l\'autre bout du monde', 'à', 'monde', { tag: 'expression', word: 'à l\'autre bout du monde', ipa: '/a lotʁ bu dy mɔ̃d/', mean: 'on the other side of the world, very far away', ex: 'Mon cousin travaille à l\'autre bout du monde.', exEn: 'My cousin works on the other side of the world.' }],
  ['n\'ont pas forcément de date limite', 'date', 'limite', { tag: 'nom féminin', word: 'une date limite', ipa: '/yn dat li.mit/', mean: 'a deadline', ex: 'La date limite pour s\'inscrire, c\'est vendredi.', exEn: 'The deadline to sign up is Friday.' }],
  ['simplement pour garder le contact', 'garder', 'contact', { tag: 'expression', word: 'garder le contact (avec)', ipa: '/ɡaʁ.de lə kɔ̃.takt/', mean: 'to stay in touch (with)', ex: 'On a déménagé, mais on garde le contact.', exEn: "We moved away, but we're staying in touch." }],
  ['Se comparer constamment aux autres', 'Se', 'comparer', { tag: 'verbe', word: 'se comparer (à)', ipa: '/sə kɔ̃.pa.ʁe/', mean: 'to compare yourself (to)', ex: 'Arrête de te comparer à ton frère !', exEn: 'Stop comparing yourself to your brother!' }],
  ['Peut-être que tu te mets trop de pression', 'te', 'pression', { tag: 'expression', word: 'se mettre la pression', ipa: '/sə mɛtʁ la pʁe.sjɔ̃/', mean: 'to put pressure on yourself', ex: 'Ne te mets pas la pression, ce n\'est qu\'un test.', exEn: "Don't put pressure on yourself, it's only a test." }],
  ['arrêter de procrastiner', 'procrastiner', 'procrastiner', { tag: 'verbe', word: 'procrastiner', ipa: '/pʁɔ.kʁas.ti.ne/', mean: 'to procrastinate, to keep putting things off', ex: 'J\'ai procrastiné toute la journée au lieu de réviser.', exEn: 'I procrastinated all day instead of revising.' }],
  ['pour faire un premier pas', 'faire', 'pas', { tag: 'expression', word: 'faire le premier pas', ipa: '/fɛʁ lə pʁə.mje pa/', mean: 'to take the first step', ex: 'Après la dispute, c\'est elle qui a fait le premier pas.', exEn: 'After the argument, she was the one who made the first move.' }],
  ['prendre soin de soi', 'prendre', 'soi', { tag: 'expression', word: 'prendre soin de soi', ipa: '/pʁɑ̃dʁ swɛ̃ də swa/', mean: 'to take care of yourself', ex: 'Le dimanche, je prends soin de moi : bain et livre.', exEn: 'On Sundays, I take care of myself: a bath and a book.' }],
  ['Quatrième expression : « se laisser distraire', 'se', 'distraire', { tag: 'expression', word: 'se laisser distraire', ipa: '/sə le.se dis.tʁɛʁ/', mean: 'to get distracted', ex: 'En révisant, je me laisse vite distraire par la musique.', exEn: 'When I revise, I quickly get distracted by music.' }],
  ['On peut dire : « Avec le recul', 'Avec', 'recul', { tag: 'expression', word: 'avec le recul', ipa: '/a.vɛk lə ʁə.kyl/', mean: 'looking back, with hindsight', ex: 'Avec le recul, c\'était la bonne décision.', exEn: 'Looking back, it was the right decision.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  { c: ['Bonjour à toutes et à tous', 'de vous retrouver aujourd\'hui'], place: 'papier', beats: [
    { c: 'Bonjour à toutes', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'des conversations naturelles et chaleureuses', y: 300, mark: 'Cozy' },
    { c: 'Je suis Léa', w: 'Léa,', do: 'write', text: 'Léa', x: 700, y: 620, size: 96, color: '#b8552a' },
  ] },
  { c: ['Que vous soyez à la maison', 'Nous sommes ravis'], place: 'papier', beats: [
    { c: 'Que vous soyez à la maison', w: 'Que', do: 'write', text: 'Installez-vous…', x: 960, y: 200, size: 84, color: '#b8552a' },
    { c: 'Que vous soyez à la maison', do: 'icons', y: 470, items: [{ icon: 'x:home', label: 'à la maison', c: 'Que vous soyez à la maison', w: 'maison,' }, { icon: 'voyage', label: 'dans les transports', c: 'dans les transports', w: 'transports' }, { icon: 'cafe', label: 'un café', c: 'ou en train de préparer', w: 'café,' }] },
  ] },
  { c: ['Très vite', 'nous voilà déjà vendredi'], place: 'papier', beats: [
    { c: 'Très vite', w: 'Très', do: 'calendar', labels: ['LUN', 'MAR', 'MER', 'JEU', 'VEN'], d: 3, x: 1520, y: 330 },
    { c: 'J\'ai travaillé', do: 'list', x: 640, y: 420, title: 'Ma semaine', items: [{ text: 'travaillé', icon: 'travail', c: 'J\'ai travaillé', w: 'travaillé,' }, { text: 'fait mes courses', icon: 'courses', c: 'J\'ai travaillé', w: 'courses,' }, { text: 'répondu aux messages', icon: 'telephone', c: 'répondu à beaucoup', w: 'messages...' }] },
    { c: 'Et soudain', w: 'vendredi.', do: 'stamp', text: 'Déjà vendredi !', x: 1520, y: 640 },
  ] },
  { c: ['Un vieux carnet', 'et passer plus de temps avec ma famille'], place: 'papier', tag: 'Le carnet|de Mathieu', beats: [
    { c: 'Un vieux carnet', w: 'carnet.', do: 'draw', icon: 'x:pencil', x: 1500, y: 300, size: 200, label: 'un vieux carnet' },
    { c: 'Oui. Visiter', do: 'list', x: 700, y: 430, title: 'Cette année, je veux…', items: [{ text: 'visiter une nouvelle ville', icon: 'voyage', c: 'Oui. Visiter', w: 'ville,' }, { text: 'reprendre la photographie', icon: 'b:heart', c: 'reprendre la photographie', w: 'photographie,' }, { text: 'apprendre quelques recettes', icon: 'repas', c: 'apprendre quelques recettes', w: 'recettes' }, { text: 'plus de temps en famille', icon: 'famille', c: 'et passer plus de temps', w: 'famille.' }] },
  ] },
  { c: ['Oui, sauf qu\'il est resté', 'dans sa boîte pendant trois mois'], place: 'papier', beats: [
    { c: 'Oui, sauf qu', w: 'Oui,', do: 'draw', icon: 'x:parcel', x: 700, y: 400, size: 260, label: 'l\'appareil photo… dans sa boîte' },
    { c: 'dans sa boîte', w: 'trois', do: 'count', labels: ['1 mois', '2 mois', '3 mois'], d: 1.6, x: 1350, y: 330 },
  ] },
  { c: ['Pas assez de temps, trop de travail', 'Et finalement, plusieurs mois'], place: 'papier', beats: [
    { c: 'Pas assez de temps', do: 'icons', y: 380, items: [{ icon: 'x:clock', label: 'pas assez de temps', c: 'Pas assez de temps', w: 'Pas' }, { icon: 'travail', label: 'trop de travail', c: 'Pas assez de temps', w: 'travail,' }, { icon: 'stress', label: 'trop de responsabilités', c: 'trop de responsabilités', w: 'responsabilités.' }] },
  ] },
  { c: ['Et je les ai toujours remises', 'Et je les ai toujours remises'], place: 'papier', beats: [
    { c: 'Et je les ai toujours remises', w: 'Et', do: 'title', text: 'Plus tard… plus tard…', y: 300, mark: 'tard…' },
  ] },
  { c: ['« Don\'t Waste Your Life »', 'autrement dit'], place: 'papier', beats: [
    { c: '« Don\'t Waste', w: 'Don\'t', do: 'title', text: 'Don\'t Waste Your Life', y: 280, mark: 'Life' },
    { c: 'autrement dit', w: 'Ne', do: 'write', text: 'Ne laisse pas ta vie passer', x: 960, y: 560, size: 90, color: '#b8552a' },
  ] },
  { c: ['Tu sais, il m\'est arrivé de passer', 'que je ne regarde jamais'], place: 'chambre', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
    { c: 'Tu sais, il m', w: 'Tu', do: 'hold', on: 'm', prop: 'phone' },
    { c: 'quarante minutes', w: 'quarante', do: 'count', labels: ['10 min', '20 min', '30 min', '40 min'], d: 2, x: 330, y: 430 },
    { c: 'puis de m\'endormir', w: 'm\'endormir', do: 'face', on: 'm', face: 'tired' },
    { c: 'puis de m\'endormir', w: 'm\'endormir', do: 'zzz', on: 'm', d: 3 },
    { c: 'Je suis devenu un expert', w: 'expert', do: 'stamp', text: 'Expert en films jamais vus', x: 1400, y: 560 },
  ] },
  { c: ['Quand j\'étais adolescent', 'Ça devait être de très bons souvenirs'], place: 'books:atelier', tag: 'Souvenir|Mathieu et son oncle', cast: [{ id: 'm', who: 'mat', x: 330, outfit: '#8fae8b' }], beats: [
    { c: 'Quand j\'étais adolescent', w: 'Quand', do: 'face', on: 'm', face: 'happy' },
    { c: 'mon oncle m\'invitait', w: 'atelier.', do: 'note', text: 'l\'atelier de mon oncle', x: 1400, y: 220, rot: 3 },
    { c: 'Des lampes, des radios', do: 'icons', y: 520, items: [{ icon: 'x:e-star', label: 'des lampes', c: 'Des lampes', w: 'lampes,' }, { icon: 'musique', label: 'des radios', c: 'Des lampes', w: 'radios' }, { icon: 'x:question', label: 'objets inutilisables', c: 'de petits objets', w: 'inutilisables.' }] },
    { c: 'Pas toujours', w: 'Pas', do: 'face', on: 'm', face: 'wow' },
    { c: 'Mais nous passions', w: 'après-midi', do: 'clock', x: 1700, y: 300, d: 2 },
  ] },
  { c: ['Oui, il y a quelques semaines', 'raconté de vieilles histoires'], place: 'books:atelier', tag: 'Il y a quelques semaines|', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
    { c: 'Oui, il y a quelques semaines', w: 'Oui,', do: 'face', on: 'm', face: 'happy' },
    { c: 'Nous n\'avons même pas terminé', w: 'terminé', do: 'stamp', text: 'Radio pas réparée !', x: 1400, y: 300 },
    { c: 'Nous avons bu du café', w: 'café,', do: 'hold', on: 'm', prop: 'cup' },
    { c: 'raconté de vieilles histoires', w: 'ri.', do: 'burst', on: 'm', icons: ['♥', '★', '♪', '♥'] },
  ] },
  { c: ['Une personne voyage', 'en train de faire la vaisselle'], place: 'papier', beats: [
    { c: 'Une personne voyage', do: 'icons', y: 330, items: [{ icon: 'voyage', label: 'voyage', c: 'Une personne voyage', w: 'voyage,' }, { icon: 'travail', label: 'une entreprise', c: 'une autre lance', w: 'entreprise,' }, { icon: 'etudes', label: 'trois langues', c: 'une troisième', w: 'langues.' }] },
    { c: 'Et moi, je suis chez moi', w: 'moi,', do: 'draw', icon: 'x:e-meh', x: 960, y: 640, size: 150, label: 'et moi… la vaisselle' },
  ] },
  { c: ['Elle passait beaucoup de temps', 'et de créer de petits albums'], place: 'papier', tag: 'Une amie|et ses photos', beats: [
    { c: 'Elle passait beaucoup', w: 'Elle', do: 'draw', icon: 'telephone', x: 600, y: 330, size: 280, label: 'les réactions' },
    { c: 'à vérifier les réactions', w: 'réactions.', do: 'count', labels: ['♥ 3', '♥ 12', '♥ 48', '♥ 99'], d: 1.8, x: 1300, y: 300 },
    { c: 'Elle a décidé de garder', w: 'garder', do: 'arrow', from: [800, 560], to: [1200, 600], bend: -.25, color: '#b8552a' },
    { c: 'et de créer de petits albums', w: 'albums', do: 'stamp', text: 'Albums personnels', x: 1420, y: 620, color: '#6f8e6b' },
  ] },
  { c: ['Un dimanche où j\'ai cuisiné', 'que je me souviens encore'], place: 'cuisine', tag: 'Souvenir|un dimanche avec ma sœur', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
    { c: 'Un dimanche où', w: 'Un', do: 'face', on: 'm', face: 'happy' },
    { c: 'Nous avons préparé un repas', w: 'repas', do: 'draw', icon: 'repas', x: 1400, y: 300, size: 260 },
    { c: 'Nous avions oublié', w: 'ingrédient', do: 'stamp', text: 'Ingrédient oublié !', x: 1400, y: 560 },
    { c: 'Nous avions oublié', w: 'oublié', do: 'face', on: 'm', face: 'wow' },
    { c: 'Mais nous avons tellement ri', w: 'ri', do: 'face', on: 'm', face: 'star' },
    { c: 'Mais nous avons tellement ri', w: 'ri', do: 'burst', on: 'm', icons: ['♥', '★', '♥', '★'] },
  ] },
  { c: ['Tu sais, j\'ai essayé de terminer', 'beaucoup plus rapidement'], place: 'bureau', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
    { c: 'Tu sais, j\'ai essayé', w: 'terminer', do: 'work', on: 'm', d: 3 },
    { c: 'un travail très tard', w: 'tard', do: 'clock', x: 1450, y: 300, d: 2 },
    { c: 'J\'étais tellement fatigué', w: 'fatigué', do: 'face', on: 'm', face: 'tired' },
    { c: 'les mêmes phrases', w: 'phrases', do: 'droop', on: 'm' },
    { c: 'Trop longtemps', w: 'dormir.', do: 'zzz', on: 'm', d: 2.5 },
    { c: 'Le lendemain matin', w: 'matin,', do: 'face', on: 'm', face: 'star' },
    { c: 'Le lendemain matin', w: 'terminé', do: 'stamp', text: 'Terminé !', x: 1450, y: 600, color: '#6f8e6b' },
  ] },
  { c: ['Je vais choisir un seul projet', 'Pas « un jour »'], place: 'papier', tag: 'Le carnet|de Mathieu', beats: [
    { c: 'Je vais choisir un seul projet', w: 'seul', do: 'title', text: 'Un seul projet', y: 220, mark: 'seul' },
    { c: 'Oui. Je vais organiser', w: 'photo', do: 'note', text: 'Une sortie photo avec mon oncle', x: 700, y: 470, rot: -3 },
    { c: 'Et je vais l\'appeler', w: 'semaine', do: 'calendar', labels: ['LUN', 'MAR', 'MER'], d: 1.5, x: 1450, y: 380 },
    { c: 'Pas « un jour »', w: 'jour', do: 'stamp', text: 'Pas « un jour » !', x: 1450, y: 660 },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    if (r.items) r.items = r.items.map(it => typeof it.c === 'string' ? { ...it, c: res(it.c, c0) } : it);
    if (r.right && typeof r.right.c === 'string') r.right = { ...r.right, c: res(r.right.c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
