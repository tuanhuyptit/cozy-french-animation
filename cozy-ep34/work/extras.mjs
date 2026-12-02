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
  ['Tu as tricoté un pull à ton goûter ?', 'e=rire r=rire'],
  ['Attends, on vient de faire les présentations.', 'e=gene'],
  ['Chez moi, la vraie vie est arrivée le mardi.', 'e=rire r=rire'],
  ['Trois jours de pluie.', 'i=pluie:la pluie'],
  ['Dès le quatrième jour ?', 'e=surpris'],
  ['les quais étaient fermés ?', 'e=question r=rire'],
  ['je me promets de marcher après le travail.', 'i=travail:le travail'],
  ['Et tu n\'avais même pas fait ton grand parcours.', 'e=rire'],
  ['c\'est ambitieux.', 'e=rire r=rire'],
  ['Ah oui, celle où tu regardes les menus ?', 'e=idee'],
  ['Évidemment. Je fais travailler les jambes', 'i=sport:les jambes'],
  ['Si vous essayez de parler plus souvent', J({ mode: 'steps', bg: 'carnet', title: 'Parler en marchant', items: [{ text: 'choisir un bout de trajet', at: 2 }, { text: 'raconter à voix basse', at: 3 }, { text: 'une chose que vous avez vue', at: 4 }, { text: 'une phrase complète', at: 7 }] })],
  ['mais c\'est une phrase complète.', 'BE'],
  ['Aller chercher le pain avec quelqu\'un.', 'i=courses:le pain'],
  ['Elle avait du pain à aller chercher ?', 'e=question'],
  ['Elle avait un train à prendre.', 'i=voyage:un train'],
  ['En même temps, elle aurait pu me le dire avant.', 'e=gene'],
  ['Alors si j\'invite un ami,', J({ mode: 'word', bg: 'liege', note: '= la liberté de dire oui, non ou plus tard', icon: 'amis' })],
  ['proposer une autre heure ou rester tranquille.', 'BE'],
  ['Ça fonctionne aussi pour une pause café.', 'i=cafe:une pause café'],
  ['Pour une personne ?', 'e=surpris'],
  ['J\'ai laissé tomber les huit boîtes.', 'e=gene'],
  ['au rendez-vous de quinze heures.', 'i=rendezvous:le rendez-vous'],
  ['Tu avais faim à ce point ?', 'e=surpris r=rire'],
  ['J\'ai été déçu deux fois.', 'e=triste'],
  ['Cette semaine, j\'ai mangé une soupe,', 'i=repas:une soupe'],
  ['Un déjeuner que tu as pris plaisir à manger.', 'e=coeur'],
  ['Même quelques minutes sans répondre à un message,', 'i=telephone:un message'],
  ['Moi, je repère ce que j\'aime raconter.', J({ mode: 'transform', bg: 'craie', title: 'Raconter avec des détails', from: 'Hier, j\'ai mangé *une soupe*.', to: 'Hier, j\'ai fini *la soupe de dimanche*.', fromTag: 'simple', toTag: 'avec un détail', label: '+ un détail concret', en: 'Yesterday, I finished Sunday\'s soup.', changeAt: 2 })],
  ['Et là, on entend la croûte.', 'e=rire BE'],
  ['Mon pantalon lui dit merci.', 'e=rire r=rire'],
  ['qu\'elle aimerait se coucher plus tôt.', 'i=sommeil:se coucher'],
  ['Elle attendait que sa journée se termine ?', 'e=question'],
  ['parce qu\'un monsieur avait fait tomber son gâteau.', 'e=rire r=rire'],
  ['Je comprends qu\'elle ait eu du mal à éteindre.', 'e=coeur'],
  ['Décrocher ?', 'e=question'],
  ['Arrêter de penser à ce qui nous occupait.', J({ mode: 'idiom', bg: 'liege', expr: 'décrocher', literal: 'to unhook (the phone)', meaning: 'to switch off, to stop thinking about work', icon: 'telephone', ex: 'Le week-end, j\'ai besoin de décrocher.', exEn: 'At the weekend, I need to switch off.', meaningAt: 0 })],
  ['je sais déjà par quoi je vais commencer.', 'BE'],
  ['Et mercredi, si tu oublies la pomme ?', J({ mode: 'compare', bg: 'craie', title: 'Me parler comme à ma sœur', left: { head: 'à moi', sub: 'trop sévère', items: [{ text: '« c\'est fichu »', at: 3 }, { text: 'pour une pomme', at: 4 }] }, right: { head: 'à ma sœur', sub: 'avec douceur', items: [{ text: 'une boulangerie à côté', at: 7 }, { text: '« je t\'accompagne ? »', at: 8 }] } })],
  ['Non. Et si elle m\'en parlait le jeudi,', 'BE'],
  ['Reprendre le fil…', J({ mode: 'mindmap', bg: 'carnet', word: 'reprendre le fil', items: [{ text: 'une habitude', at: 0 }, { text: 'une conversation', at: 2 }, { text: '« Tu me parlais du fleuriste »', at: 5 }, { text: 'après une interruption', at: 8 }] })],
  ['avant d\'être interrompu.', 'BE'],
  ['Elle rentre dans la même chaussette.', 'e=rire r=rire'],
  ['En hiver, quand il fait nuit avant', 'i=hiver:en hiver'],
  ['« Après le dîner,', J({ mode: 'formula', bg: 'liege', title: 'Parler d\'une habitude', parts: ['après + moment', 'je + verbe', '+ une raison'], ex: ['Après le dîner,', 'je prépare mon sac.', 'Ça m\'aide à partir.'], en: 'After dinner, I pack my bag. It helps me leave.', exAt: 1 })],
  ['« Ça m\'aide à partir sans courir. »', 'BE'],
  ['je vais laisser mon téléphone dans l\'entrée. »', 'i=telephone:mon téléphone'],
  ['de lire deux pages dans le bus. »', 'i=lecture:lire'],
  ['« Avoir quelque chose sous la main ».', J({ mode: 'quiz', bg: 'carnet', q: '« Avoir quelque chose sous la main », c\'est…', options: ['l\'avoir tout près, prêt à servir', 'le tenir dans la main', 'l\'avoir oublié'], answer: 0, reveal: 3, explain: 'Je garde un crayon sous la main.' })],
  ['elle est tout près et prête à servir.', 'BE'],
  ['« Le samedi, jardiner m\'aide à décrocher. »', 'i=nature:jardiner'],
  ['« Reprendre le fil ».', J({ mode: 'fill', bg: 'craie', sentence: 'Attends, je ___ le fil.', answer: 'reprends', hint: 'reprendre le fil', en: 'Hang on, let me pick up the thread.', reveal: 5 })],
  ['On parlait de ton frère. »', 'BE'],
  ['Vous en reconnaissez une que vous', J({ mode: 'match', bg: 'liege', title: 'On récapitule !', pairs: [['prendre l\'habitude de', 'to get into the habit of'], ['sous la main', 'to hand'], ['décrocher', 'to switch off'], ['reprendre le fil', 'to pick up the thread'], ['une marge de manœuvre', 'leeway']], reveal: 3 })],
  ['avant de passer à autre chose.', 'BE'],
  ['Merci d\'avoir passé ce moment avec nous.', 'e=coeur'],
  ['Pense à enlever la chaussette.', 'e=rire r=rire'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['J\'ai regardé l\'heure et j\'ai laissé tomber.', 'laissé', 'tomber', { tag: 'expression', word: 'laisser tomber', ipa: '/le.se tɔ̃.be/', mean: 'to give up, to drop', ex: 'Il faisait trop froid, alors on a laissé tomber le pique-nique.', exEn: 'It was too cold, so we dropped the picnic.' }],
  ['je reportais tout au lendemain.', 'reportais', 'reportais', { tag: 'verbe', word: 'reporter', ipa: '/ʁə.pɔʁ.te/', mean: 'to postpone, to put off', ex: 'La réunion est reportée à jeudi.', exEn: 'The meeting has been postponed to Thursday.' }],
  ['Et si je rentre trop tard, je fonce chez moi.', 'fonce', 'fonce', { tag: 'verbe', word: 'foncer', ipa: '/fɔ̃.se/', mean: 'to rush, to dash', ex: 'Il pleuvait, alors j\'ai foncé jusqu\'à la gare.', exEn: 'It was raining, so I dashed to the station.' }],
  ['j\'ai pris l\'habitude', 'pris', 'l\'habitude', { tag: 'expression', word: 'prendre l\'habitude de', ipa: '/pʁɑ̃dʁ la.bi.tyd də/', mean: 'to get into the habit of', ex: 'J\'ai pris l\'habitude de boire un verre d\'eau le matin.', exEn: 'I\'ve got into the habit of drinking a glass of water in the morning.' }],
  ['Pour décompresser, j\'ai un petit trajet', 'décompresser', 'décompresser', { tag: 'verbe', word: 'décompresser', ipa: '/de.kɔ̃.pʁe.se/', mean: 'to unwind, to decompress', ex: 'Après les examens, les étudiants ont besoin de décompresser.', exEn: 'After exams, students need to unwind.' }],
  ['Ça lui laisse une marge de manœuvre.', 'une', 'manœuvre', { tag: 'expression', word: 'une marge de manœuvre', ipa: '/yn maʁʒ də ma.nœvʁ/', mean: 'room to manoeuvre, leeway', ex: 'Avec ce budget, on n\'a pas beaucoup de marge de manœuvre.', exEn: 'With this budget, we don\'t have much leeway.' }],
  ['Je m\'étais mis en tête de cuisiner à l\'avance', 'm\'étais', 'tête', { tag: 'expression', word: 'se mettre en tête de', ipa: '/sə mɛtʁ ɑ̃ tɛt də/', mean: 'to get it into your head to', ex: 'Elle s\'est mis en tête d\'apprendre le piano en un mois.', exEn: 'She got it into her head to learn the piano in a month.' }],
  ['En revanche, j\'avais remarqué un truc.', 'En', 'revanche', { tag: 'connecteur', word: 'en revanche', ipa: '/ɑ̃ ʁə.vɑ̃ʃ/', mean: 'on the other hand', ex: 'Le film est long ; en revanche, la musique est superbe.', exEn: 'The film is long; on the other hand, the music is superb.' }],
  ['Oui, le traiteur du coin.', 'traiteur', 'traiteur', { tag: 'nom masculin', word: 'un traiteur', ipa: '/œ̃ tʁe.tœʁ/', mean: 'a deli, a caterer (ready-made food)', ex: 'Pour la fête, on a commandé des salades chez le traiteur.', exEn: 'For the party, we ordered salads from the deli.' }],
  ['elle me répondait « J\'attends de souffler ».', 'souffler', 'souffler', { tag: 'verbe', word: 'souffler', ipa: '/su.fle/', mean: 'to catch your breath, to take a breather', ex: 'Après le déménagement, on a enfin pu souffler.', exEn: 'After the move, we could finally catch our breath.' }],
  ['« Pour le reste de la semaine, c\'est fichu ».', 'c\'est', 'fichu', { tag: 'expression', word: 'c\'est fichu', ipa: '/sɛ fi.ʃy/', mean: 'it\'s ruined, it\'s a write-off (informal)', ex: 'Il pleut, le pique-nique, c\'est fichu.', exEn: 'It\'s raining, the picnic is ruined.' }],
  ['reprendre le fil aussi vite.', 'reprendre', 'fil', { tag: 'expression', word: 'reprendre le fil', ipa: '/ʁə.pʁɑ̃dʁ lə fil/', mean: 'to pick up the thread, to get back on track', ex: 'Après les vacances, j\'ai repris le fil de mes cours.', exEn: 'After the holidays, I got back on track with my classes.' }],
  ['j\'ai du mal à décrocher. »', 'décrocher', 'décrocher', { tag: 'verbe', word: 'décrocher', ipa: '/de.kʁɔ.ʃe/', mean: 'to switch off (from work)', ex: 'En vacances, j\'ai du mal à décrocher de mes mails.', exEn: 'On holiday, I find it hard to switch off from my emails.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Bonjour tout le monde', 'à un rythme facile à suivre.'], place: 'papier', beats: [
    { c: 'Bonjour tout le monde', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Les petites habitudes qui font du bien', y: 290, mark: 'Cozy', until: { c: 'Ici, on apprend le français', w: 'Ici' } },
    { c: 'Moi, c\'est Léa.', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a', until: { c: 'Ici, on apprend le français', w: 'Ici' } },
    { c: 'Et moi, c\'est Mathieu.', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398', until: { c: 'Ici, on apprend le français', w: 'Ici' } },
    { c: 'Ici, on apprend le français', w: 'apprend', do: 'icons', y: 360, items: [
      { icon: 'x:home', label: 'la vie quotidienne', c: 'de la vie quotidienne', w: 'vie' }, { icon: 'amis', label: 'de vraies conversations', c: 'en écoutant de vraies conversations,', w: 'conversations' },
      { icon: 'x:e-happy', label: 'un rythme facile', c: 'à un rythme facile à suivre.', w: 'rythme' }] },
  ] },
  { c: ['Une pomme.', 'de janvier à avoir survécu jusqu\'ici.'], place: 'papier', tag: 'Mathieu|son goûter', beats: [
    { c: 'Une pomme.', w: 'pomme', do: 'draw', icon: 'k:pomme', x: 430, y: 330, size: 260, label: 'une pomme' },
    { c: 'Une chaussette propre.', w: 'chaussette', do: 'draw', icon: 'k:chaussette', x: 960, y: 330, size: 260, label: 'une chaussette propre' },
    { c: 'avec la forme de mes clés.', w: 'clés', do: 'draw', icon: 'k:clef', x: 1490, y: 330, size: 240, label: 'la forme de mes clés' },
    { c: 'Je préfère « la pomme en chaussette ».', w: 'pomme', do: 'stamp', text: 'La pomme en chaussette', x: 960, y: 610, color: '#b8552a' },
    { c: 'de janvier à avoir survécu jusqu\'ici.', w: 'survécu', do: 'note', text: 'Résolution de janvier : toujours vivante !', x: 1480, y: 620, rot: 3 },
  ] },
  { c: ['Cet épisode est pour les niveaux B1 et B2.', 'on s\'entraîne à dire tout ça à voix haute.'], place: 'papier', beats: [
    { c: 'Cet épisode est pour les niveaux B1 et B2.', w: 'niveaux', do: 'stamp', text: 'B1 · B2', x: 1500, y: 250, color: '#5b7398' },
    { c: 'On va apprendre à parler d\'une habitude,', w: 'apprendre', do: 'list', title: 'Aujourd\'hui', x: 760, y: 400, items: [
      { text: 'parler d\'une habitude', icon: 'x:calendar', c: 'On va apprendre à parler d\'une habitude,', w: 'habitude' }, { text: 'dire ce qui nous bloque', icon: 'x:warning', c: 'à dire ce qui nous bloque', w: 'bloque' },
      { text: 'expliquer comment on reprend', icon: 'x:steps', c: 'et à expliquer comment on reprend.', w: 'reprend' }, { text: 'parler à voix haute', icon: 'x:microphone', c: 'on s\'entraîne à dire tout ça à voix haute.', w: 'voix' }] },
  ] },
  { c: ['Pensez à une habitude que vous avez essayée.', 'Chez moi, la vraie vie est arrivée le mardi.'], place: 'papier', beats: [
    { c: 'Pensez à une habitude que vous avez essayée.', w: 'habitude', do: 'title', text: 'Une habitude ?', y: 200, mark: 'habitude' },
    { c: 'Un vrai déjeuner, une petite marche,', w: 'déjeuner', do: 'icons', y: 430, items: [{ icon: 'repas', label: 'un vrai déjeuner' }, { icon: 'nature', label: 'une petite marche', c: 'Un vrai déjeuner, une petite marche,', w: 'marche' }, { icon: 'sommeil', label: 'se coucher plus tôt', c: 'l\'envie de vous coucher plus tôt…', w: 'coucher' }] },
    { c: 'le plan a-t-il rencontré la vraie vie ?', w: 'vraie', do: 'stamp', text: 'La vraie vie', x: 960, y: 650, color: '#c8553d' },
    { c: 'Chez moi, la vraie vie est arrivée le mardi.', w: 'mardi', do: 'write', text: '… dès mardi !', x: 1450, y: 650, size: 70, color: '#5b7398' },
  ] },
  { c: ['En commentaire, vous pouvez écrire', 'racontez-nous aussi ce qui s\'est passé.'], place: 'papier', beats: [
    { c: 'En commentaire, vous pouvez écrire', w: 'commentaire', do: 'chat', x: 960, y: 400, title: 'Vos commentaires', msgs: [
      { text: 'J\'aimerais prendre l\'habitude de…', c: '« J\'aimerais prendre l\'habitude de… »', w: 'J\'aimerais', hearts: 3, heartsAt: { c: 'et finir avec quelques mots.', w: 'mots' } },
      { text: 'J\'ai abandonné une résolution…', c: 'Si vous avez abandonné une résolution,', w: 'abandonné' }, { text: 'Racontez-nous !', me: true, c: 'racontez-nous aussi ce qui s\'est passé.', w: 'racontez' }] },
  ] },
  { c: ['J\'avais même tracé le parcours.', 'j\'étais encore en réunion.'], place: 'papier', tag: 'Léa|le plan de mars', beats: [
    { c: 'J\'avais même tracé le parcours.', w: 'tracé', do: 'route', title: 'Le grand parcours de midi', y: 400, stops: [
      { label: 'le square', icon: 'nature', c: 'Il passait par le square,', w: 'square' }, { label: 'les quais', icon: 'voyage', c: 'longeait les quais', w: 'quais' }, { label: 'la boulangerie', icon: 'repas', c: 'et revenait par la boulangerie.', w: 'boulangerie' }],
      crossAt: { c: 'j\'étais encore en réunion.', w: 'réunion' }, crossText: 'midi douze : en réunion' },
  ] },
  // ---------- after 2 min ----------
  { c: ['Un vendredi, j\'avais une enveloppe à poster.', 'Je suis rentrée en riant.'], place: 'papier', tag: 'Léa|un vendredi', beats: [
    { c: 'Un vendredi, j\'avais une enveloppe à poster.', w: 'enveloppe', do: 'draw', icon: 'x:letter', x: 420, y: 300, size: 240, label: 'une enveloppe' },
    { c: 'La boîte aux lettres est au bout de ma rue.', w: 'boîte', do: 'draw', icon: 'x:mail', x: 960, y: 300, size: 240, label: 'au bout de ma rue' },
    { c: 'En bas, il y avait du soleil sur les pavés.', w: 'soleil', do: 'draw', icon: 'soleil', x: 1500, y: 300, size: 300, label: 'du soleil' },
    { c: '« On ne peut pas dire bonjour', w: 'peut', do: 'quote', text: 'On ne peut pas dire bonjour à toutes les portes.', by: 'le maître du chien', mark: 'bonjour', x: 960, y: 610 },
  ] },
  { c: ['Le tour de la boîte aux lettres.', 'Parfois, je reviens tout de suite.'], place: 'papier', tag: 'Léa|le nouveau tour', beats: [
    { c: 'Le tour de la boîte aux lettres.', w: 'tour', do: 'route', y: 400, stops: [{ label: 'le square' }, { label: 'les quais' }, { label: 'la boulangerie' }],
      crossAt: { c: 'Il dure le temps qu\'il dure.', w: 'dure' }, short: { label: 'la boîte aux lettres', icon: 'x:mail', c: 'Il dure le temps qu\'il dure.', w: 'temps' },
      label: 'il dure le temps qu\'il dure', labelAt: { c: 'Parfois, je reviens tout de suite.', w: 'reviens' } },
  ] },
  { c: ['Dimanche, j\'ouvre le placard', 'surtout sur un pantalon clair.'], place: 'papier', tag: 'Mathieu|le grand dimanche', beats: [
    { c: 'Dimanche, j\'ouvre le placard', w: 'placard', do: 'lids', title: 'Huit boîtes… et des couvercles', y: 380,
      boxes: [{}, {}, {}, {}, {}, { sticker: 'feutres' }, {}, {}], tries: [
        { box: 0, fit: 'big', text: 'trop grand', c: 'Trois sont trop grands.', w: 'grands' }, { box: 2, fit: 'small', text: 'ne va avec rien', c: 'Deux ne vont avec rien.', w: 'rien' },
        { box: 6, fit: 'big', text: 'presque compatible…', c: 'Avec un couvercle presque compatible.', w: 'compatible' }],
      label: 'renversé dans le métro', labelAt: { c: 'surtout sur un pantalon clair.', w: 'pantalon' } },
  ] },
  { c: ['Au marché, j\'ai acheté des pommes', 'Et voilà mon déjeuner du lendemain.'], place: 'papier', tag: 'Mathieu|ce qui tient', beats: [
    { c: 'Au marché, j\'ai acheté des pommes', w: 'pommes', do: 'draw', icon: 'k:pomme', x: 420, y: 320, size: 240, label: 'des pommes' },
    { c: 'J\'en ai mis une à côté de mes clés.', w: 'clés', do: 'draw', icon: 'k:clef', x: 420, y: 620, size: 200, label: 'à côté de mes clés' },
    { c: 'Et j\'ai préparé assez de soupe pour deux repas.', w: 'soupe', do: 'draw', icon: 'k:casserole', x: 1000, y: 330, size: 280, label: 'assez de soupe' },
    { c: 'Et j\'ai préparé assez de soupe pour deux repas.', w: 'deux', do: 'icons', x: 1450, y: 330, items: [{ icon: 'k:bol', label: 'ce soir' }, { icon: 'k:bol', label: 'demain' }] },
    { c: 'Je mets de côté une portion avant de servir.', w: 'côté', do: 'handoff', x: 1150, y: 640, item: { icon: 'k:bol' }, from: { label: 'dimanche' }, to: { label: 'lundi' } , until: { c: 'Et voilà mon déjeuner du lendemain.', w: 'lendemain' } },
  ] },
  { c: ['Voilà. Et j\'ai acheté une boîte qui ferme.', 'J\'ai vérifié avec de l\'eau, au-dessus de l\'évier.'], place: 'papier', tag: 'Mathieu|enfin', beats: [
    { c: 'Voilà. Et j\'ai acheté une boîte qui ferme.', w: 'Voilà', do: 'lids', y: 400, boxes: 1, tries: [{ fit: true, text: 'une boîte qui ferme !', c: 'Voilà. Et j\'ai acheté une boîte qui ferme.', w: 'ferme' }],
      label: 'testée au-dessus de l\'évier', labelAt: { c: 'J\'ai vérifié avec de l\'eau, au-dessus de l\'évier.', w: 'évier' } },
  ] },
  { c: ['Oui. Elle rentrait, elle mangeait,', 'un moment où personne n\'attendait de réponse.'], place: 'papier', tag: 'Nora|sa soirée', beats: [
    { c: 'Oui. Elle rentrait, elle mangeait,', w: 'rentrait', do: 'flow', y: 420, items: [
      { text: 'elle rentre', icon: 'x:home', c: 'Oui. Elle rentrait, elle mangeait,', w: 'rentrait' }, { text: 'elle mange', icon: 'repas', c: 'Oui. Elle rentrait, elle mangeait,', w: 'mangeait' },
      { text: 'les messages', icon: 'telephone', c: 'elle vérifiait les messages du travail.', w: 'messages' }, { text: '23 h : enfin à elle', icon: 'sommeil', c: 'À vingt-trois heures, elle avait enfin', w: 'enfin' }] },
  ] },
  { c: ['Puis un jour, elle a appelé sa sœur', 'Elle est restée sur le canapé avec une tisane.'], place: 'papier', tag: 'Nora|un soir', beats: [
    { c: 'Puis un jour, elle a appelé sa sœur', w: 'appelé', do: 'call', x: 560, who: 'sa sœur', initial: 'S', sub: 'dix minutes pour papoter', acceptAt: { c: 'après le dîner.', w: 'dîner' }, endAt: { c: 'Et après ?', w: 'après' } },
    { c: 'Après, elle a laissé le téléphone dans l\'entrée.', w: 'entrée', do: 'draw', icon: 'telephone', x: 1400, y: 300, size: 260, label: 'le téléphone dans l\'entrée' },
    { c: 'Elle est restée sur le canapé avec une tisane.', w: 'tisane', do: 'draw', icon: 'cafe', x: 1400, y: 610, size: 240, label: 'une tisane' },
  ] },
  { c: ['Voilà. Et certains soirs,', 'elle choisit la version courte.'], place: 'papier', tag: 'Nora|la version courte', beats: [
    { c: 'Voilà. Et certains soirs,', w: 'soirs', do: 'fallback', y: 410, long: { text: 'une émission', icon: 'x:screen', sub: 'certains soirs' }, short: { text: 'une tisane à la fenêtre', icon: 'cafe', sub: 'quand la journée déborde', c: 'Quand la journée déborde,', w: 'Quand' },
      tiredAt: { c: 'Quand la journée déborde,', w: 'déborde' }, doneAt: { c: 'elle choisit la version courte.', w: 'courte' }, stamp: 'la version courte' },
  ] },
  { c: ['Quand je travaille tard,', 'je le rouvre pour vérifier un truc.'], place: 'papier', tag: 'Léa|le soir', beats: [
    { c: 'Quand je travaille tard,', w: 'travaille', do: 'unplug', y: 440, pings: [{ text: 'un mail', c: 'Quand je travaille tard,', w: 'tard' }, { text: 'le dossier', icon: 'travail', c: 'j\'ai aussi du mal à décrocher.', w: 'mal' }],
      pullAt: { c: 'Je ferme l\'ordinateur et, deux minutes après,', w: 'ferme' }, relapseAt: { c: 'je le rouvre pour vérifier un truc.', w: 'rouvre' } },
  ] },
  { c: ['J\'aimerais me parler comme ça.', 'J\'étais contente de pouvoir'], place: 'papier', tag: 'Léa|la semaine dernière', beats: [
    { c: 'J\'aimerais me parler comme ça.', w: 'parler', do: 'thread', title: 'Reprendre le fil', y: 400, days: [
      { v: 'ok', day: 'L', c: 'J\'aimerais me parler comme ça.', w: 'parler' }, { v: 'gap', day: 'M', text: 'mardi : il pleut', c: 'Mardi dernier, il pleuvait.', w: 'pleuvait' },
      { v: 'ok', day: 'M', text: 'mercredi : je prends mes clés', c: 'Mercredi, j\'ai pris mes clés.', w: 'clés' }, { v: 'ok', day: 'J', text: 'c\'est tout', c: 'C\'est tout.', w: 'tout' }, { v: 'ok', day: 'V', c: 'J\'étais contente de pouvoir', w: 'contente' }] },
  ] },
  { c: ['Quand je range la cuisine après le dîner.', 'Le fruit rejoint mes clés.'], place: 'papier', tag: 'Mathieu|le sac', beats: [
    { c: 'Quand je range la cuisine après le dîner.', w: 'range', do: 'handoff', y: 420, title: 'Le Mathieu du soir…', item: { icon: 'k:pomme', label: 'le fruit' }, from: { label: 'après le dîner' }, to: { label: 'le matin' },
      handAt: { c: 'Le fruit rejoint mes clés.', w: 'rejoint' }, thanksAt: { c: 'Le fruit rejoint mes clés.', w: 'clés' } },
  ] },
  { c: ['Moi, j\'aime bien décider avant d\'être fatiguée', 'jusqu\'à la boîte aux lettres et revenir.'], place: 'papier', tag: 'Léa|décider avant', beats: [
    { c: 'Moi, j\'aime bien décider avant d\'être fatiguée', w: 'décider', do: 'battery', from: 100, to: 15, x: 560, y: 380, d: 4, label: 'avant d\'être fatiguée' },
    { c: 'quelle sera ma version courte.', w: 'courte', do: 'draw', icon: 'x:mail', x: 1360, y: 340, size: 260, label: 'ma version courte' },
    { c: 'jusqu\'à la boîte aux lettres et revenir.', w: 'revenir', do: 'write', text: 'aller-retour, c\'est tout', x: 1360, y: 640, size: 64, color: '#4f7a4b' },
  ] },
  { c: ['« Je pars un peu plus tôt pour avoir', 'On répète doucement.'], place: 'papier', beats: [
    { c: '« Je pars un peu plus tôt pour avoir', w: 'pars', do: 'buffer', title: 'Une marge de manœuvre', y: 420, tight: true, tightText: 'je pars à l\'heure juste', marginText: 'je pars un peu plus tôt',
      blocks: [{ text: 'je pars' }, { text: 'le trajet en bus', size: 2 }], margin: 'marge', deadline: 'le rendez-vous',
      delay: { text: 'bus en retard', after: 0, c: 'une marge de manœuvre si le bus est en retard. »', w: 'retard' } },
  ] },
  { c: ['À bientôt ! Bon.', 'Je crois que je vais enfin manger ma pomme.'], place: 'papier', beats: [
    { c: 'À bientôt ! Bon.', w: 'bientôt', do: 'draw', icon: 'k:pomme', x: 760, y: 380, size: 300, label: 'enfin !' },
    { c: 'Je crois que je vais enfin manger ma pomme.', w: 'crois', do: 'draw', icon: 'k:chaussette', x: 1160, y: 380, size: 260 },
    { c: 'Je crois que je vais enfin manger ma pomme.', w: 'pomme', do: 'stamp', text: 'Petit à petit', x: 960, y: 650, color: '#4f7a4b' },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const AT = ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm', 'dimAt', 'outAt', 'cutAt', 'offAt', 'breakAt', 'openAt', 'foundAt', 'onAt', 'handAt', 'thanksAt', 'sortAt', 'cue', 'routine', 'reward', 'swap',
  'crossAt', 'short', 'tiredAt', 'doneAt', 'pullAt', 'relapseAt', 'after', 'delay', 'marginAt', 'long', 'heartsAt'];
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    const sub = it => { if (typeof it !== 'object' || Array.isArray(it)) return it; const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of AT) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes', 'marks', 'strokes', 'rings', 'stops', 'tries', 'days', 'pings', 'blocks']) if (Array.isArray(r[k])) r[k] = r[k].map(sub);
    for (const k of [...AT, 'left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
