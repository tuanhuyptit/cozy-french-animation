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
  ['Ça nous fait drôle, dans le bon sens', 'e=coeur'],
  ['Certains nous font rire.', 'e=rire'],
  ['Ça compte.', 'e=coeur'],
  ['Quand je plaisante,', 'e=rire r=rire'],
  ['On est très calmes.', 'e=rire'],
  ['On reviendra sur dix expressions', 'i=etudes:dix expressions'],
  ['pensez au pouce, à l\'abonnement', 'i=telephone:l\'abonnement'],
  ['J\'ai besoin de savoir pourquoi.', 'e=question'],
  ['Sans rien dire ?', 'e=surpris'],
  ['à sa place trois fois pendant un dîner', 'i=repas:un dîner'],
  ['C\'est ça. Il avait déjà l\'idée.', 'e=idee'],
  ['Carrément. Tu apportes un dossier', 'e=rire r=rire'],
  ['Mon oncle a attendu la suite.', 'e=rire'],
  ['Ça peut la déstabiliser.', 'e=idee'],
  ['Sous pression, j\'ai parfois', 'i=stress:sous pression'],
  ['Même les trucs', 'e=rire'],
  ['La personne voulait quoi ?', 'e=question'],
  ['Malheureusement, la caisse est dedans.', 'e=rire r=rire'],
  ['Tout simplement ?', 'e=surpris'],
  ['Tout à fait.', 'e=idee'],
  ['Oui. Avec le calme, je suis encore présente.', 'e=coeur'],
  ['Tu dirais que tu étais déjà calme plus jeune', 'e=question'],
  ['La gêne peut rester un peu.', 'e=gene'],
  ['Alors comment on travaille ce calme', 'e=question'],
  ['J\'aime bien le « maintenant ».', 'e=coeur'],
  ['Si j\'ai besoin d\'une heure', 'i=temps:une heure'],
  ['Pour moi, être posé, c\'est ça.', 'e=coeur'],
  ['On peut avoir besoin des deux le même jour.', 'e=rire'],
  ['Merci d\'avoir écouté jusqu\'ici.', 'e=coeur'],
  ['avant de le poser.', 'e=rire r=rire'],
  ['Bonne idée. Prenez soin de vous.', 'i=sante:prenez soin de vous'],
  // ---- boards ----
  ['Et on peut mal interpréter ce qu\'on voit', J({ mode: 'compare', bg: 'craie', title: 'Ce qu\'on croit voir…', left: { head: 'ce qu\'on croit', sub: 'mal interprété', items: [{ text: '« Elle hésite. »', at: 1 }, { text: '« Elle s\'en fiche. »', at: 1 }, { text: '« Elle n\'osera rien dire. »', at: 2 }] }, right: { head: 'en vrai', sub: 'elle observe', items: [{ text: 'elle choisit le bon moment', at: 4 }] } })],
  ['de choisir le bon moment', 'BE'],
  ['Dans une dispute, je pourrais dire', J({ mode: 'steps', bg: 'carnet', title: 'Poser sa limite', items: [{ text: '« On peut parler du rendez-vous. »', at: 1 }, { text: '« Les remarques sur moi, j\'aimerais que ça s\'arrête. »', at: 3 }, { text: 'L\'autre sait sur quoi tu es prêt à parler.', at: 5 }] })],
  ['Ça laisse une suite possible', 'BE'],
  ['Il y a une phrase que vous pouvez préparer', J({ mode: 'fill', bg: 'liege', sentence: 'Une seconde, je ___ comment le dire.', answer: 'sais', hint: 'verbe savoir', en: 'One second, I know how to say it.', reveal: 2 })],
  ['Ou simplement', 'BE'],
  ['Oui. Sa voix tremblait.', J({ mode: 'idiom', bg: 'carnet', expr: 'brûler les lèvres', literal: 'to burn the lips', meaning: 'to be dying to say something', ex: 'La question me brûlait les lèvres.', exEn: 'I was dying to ask the question.', meaningAt: 2 })],
  ['qu\'elle pourrait encore assumer le lendemain', 'BE'],
  ['En français, j\'entends des gens', J({ mode: 'mistake', bg: 'liege', wrong: 'Je voulais dire… pardon… pardon…', right: 'Je voulais dire demain.', rightAt: 4, note: 'On se reprend, et on continue !' })],
  ['on peut garder sa place et finir sa phrase', 'BE'],
  ['Une réponse posée peut très bien commencer', J({ mode: 'dodont', bg: 'craie', title: 'Une réponse posée', do: [{ text: '« J\'ai mal pris ce que tu viens de dire. »', at: 1 }, { text: '« Je suis nerveux, je vais parler lentement. »', at: 2 }], dont: [{ text: 'tout réprimer', at: 0 }, { text: 'faire semblant que tout va bien', at: 4 }] })],
  ['pendant que tu cherches tes mots', 'BE'],
  ['Le lendemain matin, quand tu te rends compte', J({ mode: 'timeline', bg: 'liege', title: 'Réagir trop vite', items: [{ label: 'la veille', text: 'une phrase « brillante »', at: 1 }, { label: 'le lendemain', text: 'une demi-heure à expliquer', at: 2 }, { label: 'mon message', text: '« juste pour que ce soit clair »… neuf lignes !', at: 9 }] })],
  ['En général, je vais écrire neuf lignes.', 'BE'],
  ['« De quoi cette situation', J({ mode: 'mindmap', bg: 'craie', word: 'maintenant ?', items: [{ text: 'une question', at: 2 }, { text: 'une réponse courte', at: 3 }, { text: '« ça m\'a touchée »', at: 4 }] })],
  ['j\'aimerais qu\'on en parle', 'BE'],
  ['Par exemple : « Je t\'ai entendu.', J({ mode: 'sketch', bg: 'carnet', title: 'En situation : on en reparle' })],
  ['On en reparle ce soir ?', 'BE'],
  ['Si vous voulez réécouter ce passage', J({ mode: 'match', bg: 'craie', title: 'On récapitule !', pairs: [['rester posé', 'to stay composed'], ['mal interpréter', 'to misread'], ['la retenue', 'restraint'], ['être aguerri', 'to be seasoned'], ['être résilient', 'to be resilient']] })],
  ['On peut avoir besoin des deux le même jour', 'BE'],
];
const extra = Array(C.length).fill('');
cur = 0;
for (const [s, e] of X) { const i = F(s, 0); if (e) extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Voilà. On s\'en aperçoit souvent après coup.', 'après', 'coup', { tag: 'expression', word: 'après coup', ipa: '/a.pʁɛ ku/', mean: 'afterwards, in hindsight', ex: 'Après coup, j\'ai compris pourquoi elle était partie.', exEn: 'Afterwards, I understood why she had left.' }],
  ['qui a l\'impression de faire du surplace', 'faire', 'surplace', { tag: 'expression', word: 'faire du surplace', ipa: '/fɛʁ dy syʁ.plas/', mean: 'to get nowhere, to be stuck in one place', ex: 'Ce projet fait du surplace depuis des mois.', exEn: 'This project has been going nowhere for months.' }],
  ['de calme très mal interprété', 'mal', 'interprété', { tag: 'verbe', word: 'mal interpréter', ipa: '/mal ɛ̃.tɛʁ.pʁe.te/', mean: 'to misread, to misinterpret', ex: 'Il a mal interprété mon message.', exEn: 'He misread my message.' }],
  ['Oui. Elle est restée posée', 'restée', 'posée', { tag: 'expression', word: 'rester posé(e)', ipa: '/ʁɛs.te po.ze/', mean: 'to stay composed, to keep calm', ex: 'Même pendant l\'entretien, il est resté posé.', exEn: 'Even during the interview, he stayed composed.' }],
  ['c\'est justement ce qui déstabilise l\'autre', 'déstabilise', 'déstabilise', { tag: 'verbe', word: 'déstabiliser', ipa: '/de.sta.bi.li.ze/', mean: 'to unsettle, to throw off balance', ex: 'Sa question m\'a complètement déstabilisé.', exEn: 'His question completely threw me.' }],
  ['Il avait peut-être envie de te provoquer', 'provoquer', 'provoquer', { tag: 'verbe', word: 'provoquer (quelqu\'un)', ipa: '/pʁɔ.vɔ.ke/', mean: 'to provoke (someone), to try to get a reaction', ex: 'Ne réponds pas, il essaie juste de te provoquer.', exEn: 'Don\'t answer, he\'s just trying to provoke you.' }],
  ['Ça t\'aide à rester ancrée.', 'rester', 'ancrée', { tag: 'expression', word: 'rester ancré(e)', ipa: '/ʁɛs.te ɑ̃.kʁe/', mean: 'to stay grounded', ex: 'Marcher le matin m\'aide à rester ancrée.', exEn: 'Walking in the morning helps me stay grounded.' }],
  ['Sa retenue, c\'était de choisir celle', 'retenue', 'retenue', { tag: 'nom féminin', word: 'la retenue', ipa: '/la ʁə.tə.ny/', mean: 'restraint, self-control', ex: 'Il a parlé de son divorce avec beaucoup de retenue.', exEn: 'He talked about his divorce with great restraint.' }],
  ['Réprimer ses émotions,', 'Réprimer', 'émotions', { tag: 'expression', word: 'réprimer ses émotions', ipa: '/ʁe.pʁi.me se.z‿e.mo.sjɔ̃/', mean: 'to suppress your emotions', ex: 'Enfant, il a appris à réprimer ses émotions.', exEn: 'As a child, he learnt to suppress his emotions.' }],
  ['carrément comme anesthésié', 'comme', 'anesthésié', { tag: 'expression', word: 'se sentir comme anesthésié(e)', ipa: '/sə sɑ̃.tiʁ kɔ.m‿a.nɛs.te.zje/', mean: 'to feel numb, cut off from your feelings', ex: 'Après l\'accident, je me sentais comme anesthésiée.', exEn: 'After the accident, I felt numb.' }],
  ['Avec le temps, on devient un peu plus aguerri', 'aguerri', 'aguerri', { tag: 'adjectif', word: 'aguerri(e)', ipa: '/a.ɡe.ʁi/', mean: 'seasoned, experienced', ex: 'C\'est une conductrice aguerrie, elle ne panique jamais.', exEn: 'She\'s a seasoned driver, she never panics.' }],
  ['On peut devenir plus résilient', 'résilient', 'résilient', { tag: 'adjectif', word: 'résilient(e)', ipa: '/ʁe.zi.ljɑ̃/', mean: 'resilient, able to bounce back', ex: 'Les enfants sont souvent plus résilients qu\'on ne le croit.', exEn: 'Children are often more resilient than we think.' }],
  ['de la régulation émotionnelle', 'la', 'émotionnelle', { tag: 'nom féminin', word: 'la régulation émotionnelle', ipa: '/la ʁe.ɡy.la.sjɔ̃ e.mo.sjɔ.nɛl/', mean: 'emotional regulation', ex: 'Le sport aide beaucoup à la régulation émotionnelle.', exEn: 'Sport helps a lot with emotional regulation.' }],
];
const BR = [];
cur = 0;
for (const [s, a, b, v, len] of V) { F(s); BR.push(len ? [s, a, b, len] : [s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: ['Bonjour et bienvenue', 'Et moi, c\'est Mathieu'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Le calme', y: 300, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398' },
  ] },
  { c: ['Aujourd\'hui, on parle du calme', 'autour de nous veut une réponse'], place: 'papier', beats: [
    { c: 'Aujourd\'hui, on parle du calme', w: 'Aujourd', do: 'noise', title: 'On parle du calme', items: [
      { text: 'Tout le monde…', c: 'Celui qu\'on arrive', w: 'monde' }, { text: 'Une réponse !', c: 'autour de nous veut', w: 'réponse' }, { text: 'Tout de suite !', c: 'autour de nous veut', w: 'suite' }] },
  ] },
  { c: ['Pour vos petits pouces', 'que vous envoyez à vos amis'], place: 'papier', beats: [
    { c: 'Pour vos petits pouces', w: 'Pour', do: 'title', text: 'Merci !', y: 220, mark: 'Merci' },
    { c: 'Pour vos petits pouces', do: 'icons', y: 560, items: [
      { icon: 'b:heart', label: 'vos petits pouces', w: 'pouces' }, { icon: 'x:mail', label: 'vos messages', c: 'vos messages et les épisodes', w: 'messages' },
      { icon: 'amis', label: 'vos amis', c: 'que vous envoyez à vos amis', w: 'amis' }] },
  ] },
  { c: ['Dans le bus, pendant que la soupe', 'de penser à toutes ces petites scènes'], place: 'papier', tag: 'Vous|à quel moment de la journée', beats: [
    { c: 'Dans le bus, pendant que la soupe', w: 'bus', do: 'photo', src: 'bus-interieur.jpg', kind: 'polaroid', x: 420, y: 340, width: 400, rot: -4, cap: 'dans le bus' },
    { c: 'Dans le bus, pendant que la soupe', w: 'soupe', do: 'photo', src: 'soupe-casserole.jpg', kind: 'polaroid', x: 940, y: 320, width: 400, rot: 3, cap: 'la soupe chauffe' },
    { c: 'en attendant que quelqu\'un sorte', w: 'attendant', do: 'draw', icon: 'x:clock', x: 1450, y: 340, size: 220, label: 'en attendant…' },
    { c: 'de penser à toutes ces petites scènes', w: 'toutes', do: 'write', text: 'toutes ces petites scènes', x: 960, y: 680, size: 80, color: '#b8552a' },
  ] },
  { c: ['« Est-ce que ça compte', 'Ça compte.'], place: 'papier', beats: [
    { c: '« Est-ce que ça compte', w: 'compte', do: 'quote', text: 'Est-ce que ça compte si j\'écoute, mais que je ne parle presque jamais ?', mark: 'compte', y: 330 },
    { c: 'Ça compte.', w: 'compte', do: 'stamp', text: 'Ça compte !', x: 960, y: 640, color: '#6f8e6b' },
  ] },
  { c: ['à deviner la fin d\'une phrase', 'et vous avez même le temps de sourire'], place: 'papier', beats: [
    { c: 'à deviner la fin d\'une phrase', w: 'deviner', do: 'write', text: 'deviner la fin d\'une phrase…', x: 960, y: 200, size: 80, color: '#5b7398' },
    { c: 'Le mois dernier, il fallait revenir', w: 'mois', do: 'vs', x: 960, y: 470, left: { icon: 'x:e-worried', label: 'le mois dernier : on revient en arrière' }, right: { icon: 'x:e-happy', label: 'aujourd\'hui : on suit… et on sourit', c: 'Aujourd\'hui, vous suivez', w: 'suivez' } },
  ] },
  // ---------- after 2 min ----------
  { c: ['de passer de l\'écoute à la parole', 'Comme ça, elle trouve une autre voix'], place: 'papier', beats: [
    { c: 'de passer de l\'écoute à la parole', w: 'passer', do: 'flow', y: 380, items: [
      { icon: 'x:headphones', text: 'l\'écoute', w: 'écoute' }, { icon: 'x:microphone', text: 'la parole', w: 'parole' }] },
    { c: 'reprenez une réplique qui vous plaît', w: 'réplique', do: 'note', text: 'Une réplique. Une seule.', x: 560, y: 660 },
    { c: 'Comme ça, elle trouve une autre voix', w: 'vôtre', do: 'write', text: '… la vôtre !', x: 1350, y: 660, size: 90, color: '#b8552a' },
  ] },
  { c: ['Pourquoi est-ce qu\'une personne posée', 'sans se perdre au milieu'], place: 'papier', beats: [
    { c: 'Pourquoi est-ce qu\'une personne posée', w: 'Pourquoi', do: 'title', text: 'Posé… ou faible ?', y: 170, mark: 'faible' },
    { c: 'Et pourquoi sa façon de rester calme', w: 'calme', do: 'meter', title: 'Les autres', low: 'à l\'aise', high: 'gênés', x: 480, y: 520, s: .85, steps: [{ v: 20 }, { v: 80, c: 'peut-elle mettre les autres mal', w: 'aise', text: 'mal à l\'aise' }] },
    { c: 'On va aussi parler de ce que le calme', w: 'protège', do: 'list', title: 'Ce que le calme protège', x: 1340, y: 520, items: [
      { text: 'la clarté d\'esprit', c: 'La clarté d\'esprit', w: 'clarté' }, { text: 'la dignité', c: 'La clarté d\'esprit', w: 'dignité' }, { text: 'dire ce qu\'on ressent', c: 'et la possibilité de dire', w: 'ressent' }] },
  ] },
  { c: ['Oui. Et il y avait une table pliante', 'qu\'on avait monté un pied à l\'envers'], place: 'papier', tag: 'Mathieu|le repas de quartier', beats: [
    { c: 'Oui. Et il y avait une table pliante', w: 'pliante', id: 'ph', do: 'photo', src: 'table-pliante.jpg', kind: 'print', x: 560, y: 380, width: 560, rot: -3, cap: 'une table pliante' },
    { c: 'On montait des tables pour un repas', w: 'quartier', id: 'wr', do: 'write', text: 'un repas de quartier', x: 1380, y: 380, size: 80, color: '#b8552a' },
    { c: 'Trois personnes parlaient en même temps', w: 'Trois', do: 'hide', ids: ['ph', 'wr'] },
    { c: 'Trois personnes parlaient en même temps', w: 'personnes', do: 'noise', items: [
      { text: 'Trois personnes…', c: 'Trois personnes parlaient', w: 'personnes' }, { text: '… en même temps !', c: 'Trois personnes parlaient', w: 'temps' },
      { text: '« Laisse… »', c: '« Laisse, tu n\'as pas', w: 'Laisse' }, { text: '« Pas très sûre de toi ! »', c: 'très sûre de toi', w: 'sûre' }],
      calm: { text: 'Un pied monté à l\'envers !', c: 'qu\'on avait monté un pied', w: 'envers' } },
  ] },
  { c: ['Ça me fait penser', 'Quand le vent se lève'], place: 'papier', beats: [
    { c: 'Ça me fait penser', w: 'penser', do: 'roots', x: 600, y: 430, label: 'par beau temps', rootLabel: 'ce qui tient', windAt: { c: 'Quand le vent se lève', w: 'vent' }, rootAt: { c: 'Quand le vent se lève', w: 'tient' } },
    { c: 'à un arbre aux racines profondes', w: 'racines', do: 'photo', src: 'racines-arbre.jpg', kind: 'polaroid', x: 1380, y: 380, width: 440, rot: 4, cap: 'des racines profondes' },
  ] },
  { c: ['Vous pouvez demander cette seconde', 'd\'une phrase dite avec beaucoup'], place: 'papier', beats: [
    { c: 'Vous pouvez demander cette seconde', w: 'Vous', do: 'pause', title: 'Demander une seconde', y: 400, width: 1100, pauseAt: { c: 'Vous pouvez demander cette seconde', w: 'seconde' }, text: '« Attendez, je cherche le mot. »', playAt: { c: 'Puis vous continuez', w: 'continuez' }, after: 'Puis vous continuez.' },
  ] },
  { c: ['Chez moi, pendant un repas', 'avec des pièces jointes'], place: 'papier', tag: 'Mathieu|en famille', beats: [
    { c: 'Chez moi, pendant un repas', w: 'repas', do: 'swarm', y: 400, center: { icon: 'k:dossier', label: '« Toi, les horaires… »' }, items: [
      { icon: 'k:train', text: 'les heures du train', c: 'et je sors les heures', w: 'train' }, { icon: 'x:mail', text: 'les messages', c: 'et je sors les heures', w: 'messages' },
      { icon: 'x:e-cool', text: 'un témoin', c: 'et un témoin si', w: 'témoin' }] },
    { c: 'avec des pièces jointes', w: 'pièces', do: 'stamp', text: 'avec pièces jointes', x: 1500, y: 680, color: '#5b7398' },
  ] },
  { c: ['« Tu veux qu\'on fixe une heure', 'Puis il a vraiment regardé son agenda'], place: 'papier', beats: [
    { c: '« Tu veux qu\'on fixe une heure', w: 'Tu', do: 'quote', text: 'Tu veux qu\'on fixe une heure pour dimanche ?', mark: 'dimanche', y: 280 },
    { c: 'Puis il a vraiment regardé son agenda', w: 'agenda', do: 'draw', icon: 'k:agenda', x: 960, y: 580, size: 360, label: 'son agenda' },
  ] },
  { c: ['qu\'il avait lancé une balle', 'ne sait plus trop quoi faire'], place: 'papier', beats: [
    { c: 'qu\'il avait lancé une balle', w: 'lancé', do: 'wall', y: 380, ballLabel: 'une remarque', wallLabel: 'la réaction', label: 'La balle continue sa route.', bounces: 3, vanishAt: { c: 'que le mur avait disparu', w: 'disparu' } },
  ] },
  { c: ['j\'ai reçu « appelle-moi', 'j\'avais préparé toute une réunion'], place: 'papier', tag: 'Léa|au travail', beats: [
    { c: 'j\'ai reçu « appelle-moi', w: 'reçu', do: 'notif', x: 560, y: 420, text: 'Appelle-moi dès que tu peux.', app: 'Messages' },
    { c: 'J\'avais déjà commencé à préparer', w: 'préparer', do: 'list', title: 'J\'avais préparé…', x: 1360, y: 400, items: [
      { text: 'deux explications', c: 'deux explications et des excuses', w: 'explications' }, { text: 'des excuses', c: 'deux explications et des excuses', w: 'excuses' }, { text: 'toute une réunion !', c: 'j\'avais préparé toute une réunion', w: 'réunion' }] },
  ] },
  { c: ['qui connaissait très bien le mot', 'Le mot lui est revenu en sortant'], place: 'papier', beats: [
    { c: 'qui connaissait très bien le mot', w: 'reçu', do: 'draw', icon: 'k:recu', x: 520, y: 380, size: 440, label: 'un reçu' },
    { c: 'lui a posé une question et il a paniqué', w: 'paniqué', do: 'dream', icon: 'x:question', label: 'le mot… ?', x: 1350, y: 330 },
    { c: 'Le mot lui est revenu en sortant', w: 'sortant', do: 'write', text: '« Un reçu ! »', x: 1350, y: 660, size: 90, color: '#b8552a' },
  ] },
  { c: ['Une demande courte, une respiration', 'ça permet déjà d\'avancer'], place: 'papier', beats: [
    { c: 'Une demande courte, une respiration', w: 'Une', do: 'breathe', y: 400, title: 'Une respiration', label: 'puis le premier mot qui revient', labelAt: { c: 'puis le premier mot qui revient', w: 'premier' } },
  ] },
  { c: ['Elle a attendu, puis elle a dit', '« Je voudrais finir ce que je disais. »'], place: 'papier', tag: 'Léa|une amie, un soir', beats: [
    { c: 'Elle a attendu, puis elle a dit', w: 'attendu', do: 'clock', x: 960, y: 250, d: 1.4, turns: 1 },
    { c: '« Je voudrais finir ce que je disais. »', w: 'voudrais', do: 'quote', text: 'Je voudrais finir ce que je disais.', mark: 'finir', y: 560 },
  ] },
  { c: ['Ça me rappelle une période', 'de fermer ce pauvre placard'], place: 'papier', tag: 'Mathieu|une semaine difficile', beats: [
    { c: 'Ça me rappelle une période', w: 'période', do: 'lid', y: 420, title: 'Tout garder pour soi', popAt: { c: 'de fermer ce pauvre placard', w: 'placard' }, popText: 'le placard !', steps: [
      { text: '« Oui, ça va. »', c: 'je disais « oui »', w: 'oui' }, { text: 'je passe à autre chose', c: 'et je passais à autre chose', w: 'autre' },
      { text: 'des tâches en plus', c: 'J\'avais accepté des tâches', w: 'tâches' }, { text: 'en colère', c: 'J\'étais en colère', w: 'colère' }] },
  ] },
  { c: ['Le calme, c\'est une présence.', 'alors qu\'on est encore dans la pièce'], place: 'papier', beats: [
    { c: 'Le calme, c\'est une présence.', w: 'calme', do: 'vs', x: 960, y: 400, mid: '≠', left: { icon: 'x:e-happy', label: 'le calme : une présence' }, right: { icon: 'x:e-sleepy', label: 'l\'engourdissement : une absence', c: 'L\'engourdissement, c\'est comme', w: 'absence' } },
  ] },
  { c: ['Un plat peut être en retard', 'avec un plat de moins'], place: 'papier', tag: 'Mathieu|sa sœur reçoit du monde', beats: [
    { c: 'Un plat peut être en retard', w: 'retard', do: 'clock', x: 1380, y: 280, d: 1.5, turns: 2 },
    { c: 'elle trouve une assiette de fromage', w: 'fromage', do: 'photo', src: 'assiette-fromage.jpg', kind: 'polaroid', x: 580, y: 380, width: 460, rot: -3, cap: 'une assiette de fromage' },
    { c: 'Elle sait qu\'une soirée peut tenir', w: 'soirée', do: 'note', text: 'Une soirée peut tenir avec un plat de moins.', x: 1380, y: 600 },
  ] },
  { c: ['Je commence par quelque chose de très concret', 'laisser passer une respiration'], place: 'papier', beats: [
    { c: 'Je commence par quelque chose de très concret', w: 'concret', do: 'list', title: 'Quelque chose de très concret', x: 960, y: 400, items: [
      { text: 'poser les pieds par terre', c: 'Poser les pieds par terre', w: 'pieds' }, { text: 'sentir si je serre la mâchoire', c: 'sentir si je serre', w: 'mâchoire' }, { text: 'laisser passer une respiration', c: 'laisser passer une respiration', w: 'respiration' }] },
  ] },
  { c: ['Je pense à un verre d\'eau sur une table', 'On est touché, et on arrive à rester là'], place: 'papier', beats: [
    { c: 'Je pense à un verre d\'eau sur une table', w: 'verre', do: 'glass', x: 640, y: 420, label: 'Elle reste dans le verre.', labelAt: { c: 'Elle reste dans le verre', w: 'reste' }, pushes: [
      { c: 'Quelqu\'un s\'appuie dessus', w: 'appuie' }, { c: 'La table bouge un peu', w: 'bouge', s: 1.3 }, { c: 'L\'eau bouge aussi', w: 'bouge', s: .8 }] },
    { c: 'Oui. La stabilité', w: 'stabilité', do: 'stamp', text: 'La stabilité', x: 1440, y: 300, color: '#6f8e6b' },
    { c: 'On est touché, et on arrive à rester là', w: 'touché', do: 'write', text: 'On est touché… et on reste là.', x: 1400, y: 600, size: 56, color: '#5b7398' },
  ] },
];
let sc = 0; const res = (s, from) => F(s, from);
const out = S.map(st => {
  const c0 = res(st.c[0], sc), c1 = res(st.c[1], c0); sc = c1 + 1;
  const fix = o => { const r = { ...o }; if (typeof r.c === 'string') r.c = res(r.c, c0);
    if (r.until && typeof r.until.c === 'string') r.until = { ...r.until, c: res(r.until.c, c0) };
    const sub = it => { const o = { ...it }; if (typeof o.c === 'string') o.c = res(o.c, c0); for (const k of ['heartsAt', 'defAt', 'textAt']) if (o[k] && typeof o[k].c === 'string') o[k] = { ...o[k], c: res(o[k].c, c0) }; return o; };
    for (const k of ['items', 'lines', 'msgs', 'steps', 'checks', 'points', 'pushes']) if (r[k] && typeof r[k][0] === 'object') r[k] = r[k].map(sub);
    for (const k of ['defAt', 'total', 'pickAt', 'splitAt', 'flipAt', 'textAt', 'until', 'revealAt', 'labelAt', 'orderAt', 'litAt', 'acceptAt', 'endAt', 'msg', 'windAt', 'rootAt', 'vanishAt', 'pauseAt', 'playAt', 'popAt', 'calm']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    for (const k of ['left', 'right']) if (r[k] && typeof r[k].c === 'string') r[k] = { ...r[k], c: res(r[k].c, c0) };
    return r; };
  return { ...st, c: [c0, c1], beats: st.beats.map(fix) };
});
fs.writeFileSync(dir + 'stories.json', JSON.stringify(out, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', out.length, out.map(s => s.c.join('-')).join(' '));
