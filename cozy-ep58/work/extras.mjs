// en1.src + extras (direct chunk numbers of chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep58/): sh work/rebuild.sh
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
  // emotes
  [11, 'e=rire'], [21, 'e=rire'], [35, 'e=coeur'], [51, 'e=surpris'], [55, 'e=gene'], [69, 'e=rire'], [88, 'e=gene'], [95, 'e=triste'],
  [103, 'e=gene'], [113, 'e=triste'], [124, 'e=surpris'], [126, 'e=rire'], [133, 'e=idee'], [138, 'e=gene'], [144, 'e=rire'], [156, 'e=rire'],
  [163, 'e=gene'], [175, 'e=rire'], [180, 'e=question'], [196, 'e=idee'], [199, 'e=idee'], [211, 'e=coeur'], [229, 'e=rire'], [236, 'e=triste'],
  [245, 'e=triste'], [260, 'e=surpris'], [266, 'e=surpris'], [269, 'e=coeur'], [290, 'e=surpris'], [296, 'e=rire'], [303, 'e=coeur'], [312, 'e=surpris'],
  [322, 'e=idee'], [331, 'e=gene'], [340, 'e=idee'], [370, 'e=triste'], [372, 'e=rire'], [376, 'e=gene'], [384, 'e=surpris'], [386, 'e=rire'],
  [417, 'e=rire'], [430, 'e=question'], [434, 'e=surpris'], [438, 'e=rire'], [446, 'e=coeur'], [452, 'e=question'], [475, 'e=coeur'], [486, 'e=coeur'], [495, 'e=rire'],
  // illustrations
  [58, 'i=cafe:au café'], [213, 'i=amis:mon amie'],
  [228, 'i=telephone:au téléphone'], [293, 'i=musique:un bon micro'], [365, 'i=pluie:la pluie'], [459, 'i=nature:des fleurs'],
  // boards
  [92, J({ mode: 'idiom', bg: 'liege', expr: 'partir dans tous les sens', literal: 'to leave in every direction', meaning: 'to do ten things at once, to lose focus',
    icon: 'stress', ex: 'Ce matin, je suis parti dans tous les sens.', exEn: 'This morning I was all over the place.', meaningAt: 1 })], [93, 'BE'],
  [105, J({ mode: 'compare', bg: 'craie', title: 'Peur du non… ou peur du oui ?',
    left: { head: 'si elle dit non', sub: 'c\'est confortable', items: [{ text: 'je rentre chez moi', at: 1 }, { text: '« au moins, j\'ai essayé »', at: 2 }] },
    right: { head: 'si elle dit oui', sub: 'ça fait peur', items: [{ text: '« où je peux écouter ? »', at: 6 }, { text: 'trois semaines…', at: 13 }, { text: '… et trouver ça mauvais', at: 14 }] } })], [119, 'BE'],
  [151, J({ mode: 'timeline', bg: 'carnet', title: 'Le jeudi suivant', items: [{ label: '18 h 15', text: 'j\'ai largement le temps', at: 0 },
    { label: '18 h 30', text: 'j\'ai faim : un bout de comté', at: 1 }, { label: 'ensuite', text: 'encore le temps de partir', at: 6 },
    { label: '?', text: '« On ira jeudi. »', at: 10 }] })], [161, 'BE'],
  [248, J({ mode: 'timeline', bg: 'liege', title: 'Cinq ans de vendredis', items: [{ label: 'années 1–2', text: 'elle accepte tout', at: 4 },
    { label: 'après', text: 'ça se calme…', at: 6 }, { label: 'mais', text: 'le même rythme', at: 7 }, { label: 'toujours', text: '« dès que ça ira mieux »', at: 8 }] })], [256, 'BE'],
  [326, J({ mode: 'tone', bg: 'carnet', title: 'Dire non au mercredi', low: 'trop sec', high: 'trop flou', zone: 'clair et aimable',
    items: [{ text: '« Je suis désolée, ça risque d\'être un petit peu compliqué… »', v: 90, at: 0 },
      { text: '« Le mercredi, je suis déjà prise. »', v: 50, at: 11 }, { text: '« Est-ce que le jeudi matin vous conviendrait ? »', v: 50, at: 12 }] })], [342, 'BE'],
  [355, J({ mode: 'sketch', bg: 'craie', title: 'En situation : jeudi, 18 h 15' })], [363, 'BE'],
  [368, J({ mode: 'innervoice', bg: 'liege', voice: 'Tu vas encore faire perdre ton équipe.', voiceLabel: 'le Mathieu du canapé',
    replies: [{ text: 'Je n\'ai pas besoin d\'y croire pour sortir.', at: 9 }, { text: 'Je peux aussi y aller et mal jouer.', at: 10 }] })], [379, 'BE'],
  [394, J({ mode: 'steps', bg: 'craie', title: '30 jours pour parler plus facilement', items: [{ text: 'choisir quelqu\'un', at: 1 }, { text: 'des messages vocaux', at: 3 },
    { text: 'un moment dans la semaine', at: 5 }, { text: 'le vendredi : un truc entendu dans la rue', at: 6 }] })], [403, 'BE'],
  [404, J({ mode: 'word', bg: 'carnet', note: '= continuer dans la même direction, même quand l\'envie retombe', icon: 'voyage' })], [406, 'BE'],
  [419, J({ mode: 'starter', bg: 'liege', title: 'À vous !', starters: ['Pendant les trente prochains jours, je vais…', 'Le jour où j\'aurai envie de laisser tomber, je…'],
    examples: [{ lines: ['… échanger des messages vocaux.', '… demanderai à quelqu\'un de m\'attendre.'], at: 7 }] })], [427, 'BE'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) { if (!FR[i]) throw new Error('no chunk ' + i); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// [chunk, first word, last word, entry]
const V = [
  [10, 'ça', 'joue', { tag: 'expression', word: 'c\'est là que ça se joue', ipa: '/sɛ la kə sa sə ʒu/', mean: 'that\'s where it all happens, that\'s what decides it', ex: 'Le match se joue dans les dix dernières minutes.', exEn: 'The match is decided in the last ten minutes.' }],
  [48, 'n\'y', 'rien', { tag: 'expression', word: 'n\'y être pour rien', ipa: '/ni ɛtʁ puʁ ʁjɛ̃/', mean: 'to have nothing to do with it, not to be to blame', ex: 'Ne t\'excuse pas, tu n\'y es pour rien.', exEn: 'Don\'t apologise, it\'s not your fault.' }],
  [60, 'posé', 'matinée', { tag: 'expression', word: 'poser sa matinée (sa journée)', ipa: '/po.ze sa ma.ti.ne/', mean: 'to take the morning (the day) off work', ex: 'J\'ai posé ma journée pour déménager.', exEn: 'I took the day off to move house.' }],
  [92, 'partie', 'sens', { tag: 'expression', word: 'partir dans tous les sens', ipa: '/paʁ.tiʁ dɑ̃ tu le sɑ̃s/', mean: 'to go off in every direction, to lose focus', ex: 'La réunion est partie dans tous les sens.', exEn: 'The meeting went all over the place.' }],
  [151, 'j\'ai', 'temps', { tag: 'expression', word: 'avoir largement le temps', ipa: '/a.vwaʁ laʁ.ʒə.mɑ̃ lə tɑ̃/', mean: 'to have plenty of time', ex: 'Le train part à midi, on a largement le temps.', exEn: 'The train leaves at noon, we have plenty of time.' }],
  [163, 'un', 'solitude', { tag: 'expression', word: 'un grand moment de solitude', ipa: '/œ̃ ɡʁɑ̃ mɔ.mɑ̃ də sɔ.li.tyd/', mean: 'a really awkward moment (humorous)', ex: 'J\'ai oublié son prénom : grand moment de solitude.', exEn: 'I forgot her name: talk about awkward.' }],
  [230, 'd\'actualité', 'd\'actualité', { tag: 'expression', word: 'être d\'actualité', ipa: '/ɛtʁ dak.tɥa.li.te/', mean: 'to still be relevant, still on the cards', ex: 'Ton invitation est toujours d\'actualité ?', exEn: 'Is your invitation still on?' }],
  [252, 'travaillait', 'compte', { tag: 'expression', word: 'travailler à son compte', ipa: '/tʁa.va.je a sɔ̃ kɔ̃t/', mean: 'to be self-employed, to work for yourself', ex: 'Depuis un an, il travaille à son compte.', exEn: 'He\'s been self-employed for a year.' }],
  [272, 'me', 'fond', { tag: 'expression', word: 'se donner à fond', ipa: '/sə dɔ.ne a fɔ̃/', mean: 'to give it your all', ex: 'Elle s\'est donnée à fond pour cet examen.', exEn: 'She gave it her all for that exam.' }],
  [316, 'si', 'trouve', { tag: 'expression', word: 'si ça se trouve', ipa: '/si sa sə tʁuv/', mean: 'for all you know, maybe', ex: 'Appelle-la, si ça se trouve, elle est libre.', exEn: 'Call her, for all you know she\'s free.' }],
  [385, 'une', 'poêle', { tag: 'nom féminin', word: 'une poêle', ipa: '/yn pwal/', mean: 'a frying pan', ex: 'Fais chauffer un peu de beurre dans la poêle.', exEn: 'Heat a little butter in the frying pan.' }],
  [404, 'tenir', 'cap', { tag: 'expression', word: 'tenir le cap', ipa: '/tə.niʁ lə kap/', mean: 'to stay the course', ex: 'C\'est dur, mais on tient le cap.', exEn: 'It\'s hard, but we\'re staying the course.' }],
  [444, 'sécateur', 'sécateur', { tag: 'nom masculin', word: 'un sécateur', ipa: '/œ̃ se.ka.tœʁ/', mean: 'pruning shears, secateurs', ex: 'Il taille les rosiers avec un sécateur.', exEn: 'He prunes the roses with secateurs.' }],
];
const BR = V.map(([i, a, b]) => [FR[i], a, b]);
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  { c: [0, 4], place: 'papier', beats: [
    { c: 0, w: 'Mathieu', do: 'title', text: 'Le 31 décembre 2027', y: 220, mark: '2027' },
    { c: 3, w: 'aimerais', do: 'dream', icon: 'x:e-star', label: 'Qu\'est-ce que tu aimerais me dire ?', x: 960, y: 520 },
    { c: 4, w: 'incroyable', do: 'stamp', text: 'une année incroyable !', x: 1300, y: 640, color: GREEN },
  ] },
  { c: [7, 11], place: 'papier', beats: [
    { c: 7, w: 'Ah…', do: 'draw', icon: 'k:gateau', x: 420, y: 380, label: 'mon dessert de 2027…' },
    { c: 9, w: 'Pourquoi', do: 'write', text: '→ aujourd\'hui ?', x: 1450, y: 330, size: 56, color: RED },
    { c: 10, w: 'là', do: 'note', text: 'c\'est là que ça se joue', x: 1450, y: 560 },
  ] },
  { c: [18, 21], place: 'papier', beats: [
    { c: 18, w: 'Où', do: 'icons', y: 380, items: [{ icon: 'voyage', label: 'dans le métro', c: 18, w: 'métro' }, { icon: 'x:home', label: 'chez vous', c: 18, w: 'chez' },
      { icon: 'travail', label: 'au travail', c: 19, w: 'travail' }, { icon: 'x:headphones', label: 'un seul écouteur', c: 19, w: 'écouteur' }] },
    { c: 21, w: 'précis', do: 'stamp', text: 'précis !', x: 1450, y: 640, color: RED },
  ] },
  { c: [23, 27], place: 'papier', beats: [
    { c: 23, w: 'Aujourd\'hui', do: 'title', text: '2027 : la meilleure année de sa vie', y: 260, mark: 'meilleure' },
    { c: 26, w: 'conversation', do: 'write', text: 'niveau B1 → B2', x: 960, y: 540, size: 60, color: BLUE },
  ] },
  { c: [29, 35], place: 'papier', beats: [
    { c: 29, w: 'fin', do: 'list', title: 'À la fin de l\'épisode', x: 960, y: 380, items: [{ text: 'expliquer ce qui m\'empêche d\'avancer', icon: 'x:target', c: 30, w: 'expliquer' },
      { text: 'dire non, gentiment', icon: 'x:no', c: 33, w: 'gentiment' }, { text: '… même à soi-même', icon: 'x:e-happy', c: 35, w: 'quelqu\'un' }] },
  ] },
  { c: [43, 45], place: 'papier', beats: [
    { c: 43, w: 'arrêter', do: 'draw', icon: 'k:reveil', x: 460, y: 400, label: 'mes meilleures heures' },
    { c: 45, w: 'gens', do: 'arrow', from: [680, 420], to: [1220, 420], color: RED },
    { c: 45, w: 'demandées', do: 'draw', icon: 'x:question', x: 1450, y: 400, label: '… qui ne les ont pas demandées' },
  ] },
  { c: [49, 56], place: 'papier', beats: [
    { c: 49, w: 'café', do: 'draw', icon: 'cafe', x: 420, y: 360, label: 'le petit café près du marché' },
    { c: 50, w: 'livres', do: 'draw', icon: 'lecture', x: 1450, y: 340, label: 'des livres à vendre' },
    { c: 56, w: 'emprunter', do: 'stamp', text: 'à vendre !', x: 1450, y: 620, color: RED },
    { c: 56, w: 'emprunter', do: 'write', text: 'pas à emprunter…', x: 420, y: 640, size: 48, color: BLUE },
  ] },
  { c: [62, 69], place: 'papier', beats: [
    { c: 62, w: 'enregistrer', do: 'recorder', title: 'Les bruits de mon quartier', sounds: [
      { text: 'le rideau de la boulangerie', icon: 'k:clef', c: 65, w: 'rideau' }, { text: 'les tables qu\'on déplie', icon: 'courses', c: 66, w: 'déplient' },
      { text: 'les caisses sur les pavés', icon: 'k:carton', c: 67, w: 'caisses' }] },
  ] },
  { c: [78, 89], place: 'papier', beats: [
    { c: 78, w: 'collègue', do: 'sidequest', title: 'Le mercredi matin de Léa', goal: { text: 'demander à la fleuriste', icon: 'k:jardin' },
      steps: [{ text: 'bleue ou verte ?', c: 78, w: 'affiche', time: '9 h 10' }, { text: 'il manque un accent', c: 83, w: 'accent', time: '9 h 30' },
        { text: 'j\'ouvre le fichier', c: 84, w: 'fichier', time: '9 h 45' }, { text: 'je refais l\'affiche', c: 87, w: 'refait', time: '10 h 40' },
        { text: '… et l\'autre aussi', c: 89, w: 'deux', time: '11 h 30' }] },
  ] },
  { c: [96, 103], place: 'papier', beats: [
    { c: 96, w: 'levé', do: 'crossing', title: 'Traverser la rue ?', from: { text: 'le café', icon: 'cafe' }, to: { text: 'la fleuriste', icon: 'k:jardin' },
      hesitate: [{ text: 'elle rentre ses seaux', c: 97, w: 'seaux' }, { text: 'la camionnette passe', c: 98, w: 'camionnette' }, { text: 'presque midi…', c: 99, w: 'midi' },
        { text: 'un deuxième café', c: 103, w: 'deuxième' }] },
  ] },
  { c: [123, 125], place: 'papier', beats: [
    { c: 123, w: 'silencieux', do: 'draw', icon: 'x:smartphone', x: 460, y: 400, label: 'déjà en silencieux' },
    { c: 125, w: 'Trois', do: 'count', labels: ['1 fois', '2 fois', '3 fois'], x: 1400, y: 400, d: 1.2 },
  ] },
  { c: [135, 143], place: 'papier', beats: [
    { c: 135, w: 'sac', do: 'draw', icon: 'sport', x: 420, y: 380, label: 'le sac de sport' },
    { c: 139, w: 'octobre', do: 'calendar', labels: ['octobre', 'novembre', 'décembre'], x: 1450, y: 380, d: 2 },
    { c: 142, w: 'quitté', do: 'stamp', text: 'pas quitté le sac', x: 960, y: 640, color: RED },
  ] },
  { c: [145, 148], place: 'papier', beats: [
    { c: 145, w: 'badminton', do: 'draw', icon: 'sport', x: 420, y: 380, label: 'le badminton, le jeudi soir' },
    { c: 146, w: 'gymnase', do: 'write', text: 'au gymnase municipal', x: 1400, y: 300, size: 50, color: BLUE },
    { c: 148, w: 'excellente', do: 'stamp', text: 'excellente soirée', x: 1400, y: 560, color: GREEN },
  ] },
  { c: [168, 173], place: 'papier', beats: [
    { c: 169, w: 'message', do: 'notif', text: 'Tu viens ? Il nous manque quelqu\'un pour faire deux équipes.', title: 'Badminton du jeudi', time: '18:20', x: 620 },
    { c: 173, w: 'vingt-deux', do: 'write', text: '18 h 22 → dehors !', x: 1450, y: 420, size: 56, color: GREEN },
  ] },
  { c: [188, 197], place: 'papier', beats: [
    { c: 188, w: 'gymnase', do: 'rummage', title: 'Quand tout le monde joue déjà', items: [{ text: 'ma gourde', icon: 'k:gourde', c: 190, w: 'sac' },
      { text: 'une chaussette', icon: 'k:chaussette', c: 191, w: 'semblant' }, { text: 'mes clés', icon: 'k:clef', c: 194, w: 'voit' }],
      invite: { text: '« Tu viens ? Il nous manque quelqu\'un. »', c: 196, w: 'message' }, inviteText: 'tu avais une place ✓' },
  ] },
  { c: [206, 210], place: 'papier', beats: [
    { c: 206, w: 'écrire', do: 'chat', title: 'Badminton du jeudi', x: 620, msgs: [{ text: 'Qui veut faire un double à sept heures ?', me: true, c: 207, w: 'Qui' }] },
    { c: 208, w: 'moi', do: 'stamp', text: 'c\'est moi qui propose', x: 1400, y: 360, color: GREEN },
    { c: 210, w: 'fouiller', do: 'draw', icon: 'sport', x: 1400, y: 600, label: 'plus besoin de fouiller dans son sac' },
  ] },
  { c: [217, 223], place: 'papier', beats: [
    { c: 217, w: 'carton', do: 'draw', icon: 'k:carton', x: 420, y: 400, label: 'une annonce : cours de photo' },
    { c: 220, w: 'dos', do: 'letter', lines: [{ text: 'Appeler pour le cours.', c: 221, w: 'Appeler' }, { text: 'Emmener papa à la mer.', c: 222, w: 'Emmener' },
      { text: 'Prendre mes vendredis après-midi.', c: 223, w: 'Prendre' }], width: 620, x: 1300, y: 400 },
  ] },
  { c: [225, 227], place: 'papier', beats: [
    { c: 225, w: 'cinq', do: 'count', labels: ['1 an', '2 ans', '3 ans', '4 ans', '5 ans'], x: 460, y: 400, d: 1.4 },
    { c: 227, w: 'vacances', do: 'draw', icon: 'x:calendar', x: 1400, y: 400, label: 'les dates des vacances scolaires' },
  ] },
  { c: [241, 244], place: 'papier', beats: [
    { c: 242, w: 'sable', do: 'draw', icon: 'voyage', x: 460, y: 380, label: 'marcher dans le sable' },
    { c: 244, w: 'pieds', do: 'write', text: 'pieds nus, à marée basse', x: 1400, y: 380, size: 50, color: BLUE },
  ] },
  { c: [258, 259], place: 'papier', beats: [
    { c: 258, w: 'ressemble', do: 'quote', text: 'Ça ressemble à quoi, pour toi, quand ça va mieux ?', by: '— son père', mark: 'mieux', x: 960, y: 400 },
  ] },
  { c: [263, 268], place: 'papier', beats: [
    { c: 263, w: 'Dieppe', do: 'map', x: 520, y: 400, s: 0.85, pins: [{ city: 'Dieppe', label: 'Dieppe, en novembre', c: 263, w: 'Dieppe' }] },
    { c: 265, w: 'cornets', do: 'draw', icon: 'repas', x: 1400, y: 340, label: 'deux cornets de frites' },
    { c: 267, w: 'sien', do: 'heart', label: 'le sien et celui de sa fille', x: 1400, y: 600 },
  ] },
  { c: [282, 286], place: 'papier', beats: [
    { c: 282, w: 'mercredi', do: 'reschedule', title: 'Une mission pour janvier', item: 'la mission', itemSub: 'bien payée', note: 'pendant trois mois', noteAt: { c: 286, w: 'trois' } },
  ] },
  { c: [318, 322], place: 'papier', beats: [
    { c: 318, w: 'regarder', do: 'reschedule', title: 'Le mercredi… de préférence', item: 'la mission', note: 'de préférence', noteAt: { c: 321, w: 'préférence' },
      moveAt: { c: 322, w: 'préférence' }, keep: { text: 'mon projet', icon: 'musique' } },
  ] },
  { c: [350, 353], place: 'papier', beats: [
    { c: 350, w: 'jeudi', do: 'vs', left: { icon: 'x:home', label: 'le Mathieu qui veut rester chez lui' }, right: { icon: 'sport', label: 'celui qui arrive à l\'heure' }, mid: 'vs' },
  ] },
  { c: [385, 387], place: 'papier', beats: [
    { c: 385, w: 'raquette', do: 'draw', icon: 'k:casserole', x: 420, y: 400, label: 'une raquette… comme une poêle' },
    { c: 386, w: 'Une', do: 'stamp', text: 'une seule fois !', x: 1450, y: 500, color: RED },
  ] },
  { c: [409, 417], place: 'papier', beats: [
    { c: 409, w: 'enregistre', do: 'voice', me: true, dur: '0:20', x: 560, y: 360 },
    { c: 413, w: 'deuxième', do: 'write', text: '2e écoute : des opinions…', x: 1400, y: 300, size: 46, color: RED },
  ] },
  { c: [430, 433], place: 'papier', beats: [
    { c: 430, w: 'traverser', do: 'crossing', title: 'Le lendemain', from: { text: 'le café', icon: 'cafe' }, to: { text: 'la fleuriste', icon: 'k:jardin' },
      crossAt: { c: 431, w: 'traversée' }, crossText: 'traversée ✓' },
  ] },
  { c: [435, 437], place: 'papier', beats: [
    { c: 435, w: 'Trois', do: 'count', labels: ['1 bouquet', '2 bouquets', '3 bouquets'], x: 460, y: 400, d: 1.4 },
    { c: 437, w: 'fleurs', do: 'draw', icon: 'k:jardin', x: 1400, y: 400, label: '… et je ressortais avec des fleurs' },
  ] },
  { c: [439, 442], place: 'papier', beats: [
    { c: 439, w: 'matin-là', do: 'recorder', title: 'Le bruit des tiges', sounds: [{ text: 'quand vous coupez les tiges', icon: 'k:jardin', c: 442, w: 'coupez' }] },
  ] },
  { c: [450, 455], place: 'papier', beats: [
    { c: 450, w: 'Mercredi', do: 'draw', icon: 'x:headphones', x: 420, y: 380, label: 'une minute de son' },
    { c: 455, w: 'fleurs', do: 'stamp', text: 'des fleurs ?', x: 1450, y: 500, color: RED },
  ] },
  { c: [466, 476], place: 'papier', beats: [
    { c: 466, w: 'trente', do: 'title', text: 'Le 31 décembre 2027', y: 200, mark: '2027' },
    { c: 471, w: 'bruits', do: 'draw', icon: 'musique', x: 420, y: 460, label: 'les bruits de mon quartier' },
    { c: 475, w: 'fleuriste', do: 'heart', label: 'il y avait la fleuriste', x: 1450, y: 460 },
  ] },
  { c: [478, 481], place: 'papier', beats: [
    { c: 478, w: 'badminton', do: 'streak', title: 'Presque tous les jeudis', days: ['jeu.', 'jeu.', 'jeu.', 'jeu.', 'jeu.', 'jeu.'],
      marks: [{ v: 'ok' }, { v: 'ok' }, { v: 'rest' }, { v: 'ok' }, { v: 'ok' }, { v: 'ok' }] },
  ] },
  { c: [491, 492], place: 'papier', beats: [
    { c: 491, w: 'message', do: 'draw', icon: 'x:smartphone', x: 460, y: 400, label: 'envoyer un message' },
    { c: 492, w: 'traverser', do: 'write', text: '… ou traverser la rue', x: 1400, y: 400, size: 54, color: GREEN },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
