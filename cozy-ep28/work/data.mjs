// ep28 content: extras (emotes, illus, boards), vocab, stories — read by extras.mjs
const J = o => 'B=' + JSON.stringify(o);
export const X = [
  // ---- emotes ----
  ['Dis donc, tu n\'as même pas touché', 'e=surpris'],
  ['Ça te ressemble un peu, quand même', 'e=rire r=rire'],
  ['Et un peu remuée.', 'e=coeur'],
  ['Pour la tarte, j\'ai encore besoin d\'aide', 'e=rire r=rire'],
  ['C\'est ça qui m\'a surprise.', 'e=surpris'],
  ['Jusque-là, le mardi part plutôt bien', 'e=rire'],
  ['parce que j\'avais commencé à pleurer', 'e=triste'],
  ['Ah. Ça me touche, le mouchoir.', 'e=coeur'],
  ['C\'était à quel moment ?', 'e=question'],
  ['Oui. Un inconfort qu\'on finit', 'e=idee'],
  ['Ah. Et ils se sont mis d\'accord ?', 'e=question'],
  ['Pas du tout.', 'e=rire r=rire'],
  ['Tu regrettes de l\'avoir choisie ?', 'e=question'],
  ['parfois, c\'était « je ne sais pas »', 'e=rire r=rire'],
  ['Ton agenda a dû être très bien aéré', 'e=rire r=rire'],
  ['Est-ce que tu as eu un déclic ?', 'e=question'],
  ['Ça te manquait ?', 'e=question'],
  ['Ça paraît petit, et tu t\'en souviens', 'e=coeur'],
  ['C\'est un autre objectif.', 'e=rire r=rire'],
  ['Parce que tu avais peur que ce soit trop', 'e=question'],
  ['Ça me donne un peu la chair de poule', 'e=coeur'],
  ['Si vous vous sentez encore un peu perdu', 'e=coeur'],
  // ---- illustration bubbles ----
  ['Je pose mon café ici.', 'i=cafe:mon café'],
  ['J\'ai retrouvé ça dans une association', 'i=amis:une association'],
  ['après la fin d\'une mission', 'i=travail:une mission'],
  ['dans ton jardin ?', 'i=nature:le jardin'],
  ['l\'entraide ou du temps avec sa famille', 'i=famille:sa famille'],
  ['à choisir le carnet.', 'i=lecture:le carnet'],
  ['jusqu\'au bout, pour la première fois', 'i=musique:un podcast'],
  ['le message peut être court', 'i=telephone:le message'],
  // ---- boards ----
  ['Un peu paumé, oui.', J({ mode: 'register', bg: 'craie', title: 'Perdu… ou paumé ?', items: ['paumé', 'perdu', 'désorienté'], en: 'lost' })],
  ['Et un peu remuée.', 'BE'],
  ['Chez moi, c\'était moins net.', J({ mode: 'idiom', bg: 'carnet', expr: 'tourner en rond', literal: 'to turn in round', meaning: 'to go round in circles, to get nowhere', ex: 'Je tourne en rond depuis une heure avec ce problème.', exEn: 'I\'ve been going round in circles with this problem for an hour.', meaningAt: 2 })],
  ['Après les études.', 'BE'],
  ['Le détail qui vous a fait dire', J({ mode: 'word', bg: 'liege', note: '= quelque chose est lourd pour moi, me dérange', icon: 'stress' })],
  ['La réponse peut venir plus tard.', 'BE'],
  ['Une filière qui rassurait', J({ mode: 'mindmap', bg: 'craie', word: 'une filière', icon: 'etudes', items: [{ text: 'ouvrir des portes', at: 1 }, { text: 'aller en cours', at: 2 }, { text: 'prendre des notes', at: 2 }, { text: 'rendre ses devoirs', at: 3 }] })],
  ['Et je cherchais encore l\'étincelle.', 'BE'],
  ['Le chemin tout tracé', J({ mode: 'compare', bg: 'liege', title: 'Le chemin tout tracé', left: { head: 'ce qui rassure', sub: 'le cadre', items: [{ text: 'un cadre', at: 2 }, { text: 'des gens qui répondent', at: 3 }] }, right: { head: 'ce qui manque', sub: 'la question', items: [{ text: 'une autre question…', at: 6 }] } })],
  ['me poser une autre question avec eux', 'BE'],
  ['Et il restait encore des choses dans le flou', J({ mode: 'word', bg: 'carnet', note: '= ce n\'est pas encore clair, pas net', icon: 'pluie' })],
  ['de faire plus de place aux récits des gens', 'BE'],
  ['Les premières semaines,', J({ mode: 'steps', bg: 'liege', title: 'En pilote automatique', items: [{ text: 'je réponds', at: 3 }, { text: 'je range', at: 3 }, { text: 'je prépare lundi', at: 3 }, { text: '… ce que j\'aime s\'éloigne', at: 5 }] })],
  ['s\'éloignait peu à peu.', 'BE'],
  ['une phrase à voix haute chaque matin', J({ mode: 'formula', bg: 'carnet', title: 'Une phrase chaque matin', parts: ['Aujourd\'hui,', 'j\'ai envie de', '+ infinitif'], ex: ['Aujourd\'hui,', 'j\'ai envie de', 'marcher un peu'], en: 'Today, I feel like walking a bit.', note: 'Une chose très simple suffit.', exAt: 3 })],
  ['comme « marcher un peu avant le travail »', 'BE'],
  ['Une amie me demandait souvent', J({ mode: 'transform', bg: 'craie', title: 'Le message que j\'ai envoyé', from: '« Ça *avance*. »', to: '« Je ne sais pas trop *où j\'en suis*. »', fromTag: 'message effacé', toTag: 'message envoyé', label: 'dire la vérité', en: '"I don\'t really know where I am."', changeAt: 5 })],
  ['pour qu\'on s\'appelle ?', 'BE'],
  ['On arrive à la fin.', J({ mode: 'match', bg: 'liege', title: 'On récapitule !', pairs: [['être paumé', 'to feel lost'], ['tourner en rond', 'to go round in circles'], ['être dans le flou', 'to be unclear'], ['l\'élan', 'momentum'], ['à cœur ouvert', 'heart-to-heart']], reveal: 6 })],
  ['à vivre des choses simples aujourd\'hui', 'BE'],
];

export const V = [
  ['Un peu paumé, oui.', 'paumé', 'paumé', { tag: 'adjectif', word: 'paumé(e)', ipa: '/po.me/', mean: '(informal) lost, adrift, confused', ex: 'Le premier jour dans cette ville, j\'étais complètement paumé.', exEn: 'On my first day in this city, I was completely lost.' }],
  ['en cours de route.', 'en', 'route', { tag: 'expression', word: 'en cours de route', ipa: '/ɑ̃ kuʁ də ʁut/', mean: 'along the way, midway', ex: 'On a changé de plan en cours de route.', exEn: 'We changed plans along the way.' }],
  ['que je tournais en rond.', 'tournais', 'rond', { tag: 'expression', word: 'tourner en rond', ipa: '/tuʁ.ne ɑ̃ ʁɔ̃/', mean: 'to go round in circles, to get nowhere', ex: 'Sans plan, on tourne vite en rond.', exEn: 'Without a plan, you soon go round in circles.' }],
  ['« attends, quelque chose me pèse »', 'me', 'pèse', { tag: 'expression', word: 'quelque chose me pèse', ipa: '/kɛl.kə ʃoz mə pɛz/', mean: 'something weighs on me', ex: 'Ce secret me pèse depuis des mois.', exEn: 'This secret has been weighing on me for months.' }],
  ['Une filière qui rassurait', 'une', 'filière', { tag: 'nom féminin', word: 'une filière', ipa: '/yn fi.ljɛʁ/', mean: 'a course of study, a (career) track', ex: 'Elle a choisi une filière scientifique au lycée.', exEn: 'She chose a science track in high school.' }],
  ['Le chemin tout tracé', 'le', 'tracé', { tag: 'expression', word: 'un chemin tout tracé', ipa: '/œ̃ ʃə.mɛ̃ tu tʁa.se/', mean: 'a path all mapped out (in advance)', ex: 'Pour lui, la vie semblait un chemin tout tracé.', exEn: 'For him, life seemed like a path all mapped out.' }],
  ['Et si l\'aiguille dévie de quelques degrés', 'dévie', 'dévie', { tag: 'verbe', word: 'dévier (de)', ipa: '/de.vje/', mean: 'to deviate, to veer (off course)', ex: 'Le bateau a dévié de sa route à cause du vent.', exEn: 'The boat veered off course because of the wind.' }],
  ['Et il restait encore des choses dans le flou', 'dans', 'flou', { tag: 'expression', word: 'être dans le flou', ipa: '/ɛtʁ dɑ̃ lə flu/', mean: 'to be unclear, to be in the dark (about)', ex: 'Pour les vacances, on est encore dans le flou.', exEn: 'For the holidays, things are still unclear.' }],
  ['s\'éloignait peu à peu.', 's\'éloignait', 'peu', { tag: 'verbe', word: 's\'éloigner peu à peu', ipa: '/se.lwa.ɲe pø a pø/', mean: 'to drift away little by little', ex: 'Avec le temps, on s\'est éloignés peu à peu.', exEn: 'Over time, we slowly drifted apart.' }, 4],
  ['C\'est l\'élan.', 'l\'élan', 'l\'élan', { tag: 'nom masculin', word: 'l\'élan', ipa: '/le.lɑ̃/', mean: 'momentum, drive', ex: 'Après une bonne semaine, j\'ai gardé mon élan.', exEn: 'After a good week, I kept my momentum.' }],
  ['On a eu une conversation à cœur ouvert', 'à', 'ouvert', { tag: 'expression', word: 'à cœur ouvert', ipa: '/a kœʁ u.vɛʁ/', mean: 'heart-to-heart, openly', ex: 'Ils ont parlé à cœur ouvert toute la soirée.', exEn: 'They talked heart-to-heart all evening.' }],
  ['Vous vous y tenez ?', 'y', 'tenez', { tag: 'expression', word: 's\'y tenir', ipa: '/si tə.niʁ/', mean: 'to stick to it', ex: 'J\'ai fait un planning et je m\'y tiens.', exEn: 'I made a schedule and I\'m sticking to it.' }],
  ['Ça me donne un peu la chair de poule', 'la', 'poule', { tag: 'expression', word: 'avoir la chair de poule', ipa: '/a.vwaʁ la ʃɛʁ də pul/', mean: 'to get goosebumps', ex: 'Ce film m\'a donné la chair de poule.', exEn: 'That film gave me goosebumps.' }],
  ['« Je suis à la croisée des chemins', 'à', 'chemins', { tag: 'expression', word: 'être à la croisée des chemins', ipa: '/ɛtʁ a la kʁwa.ze de ʃə.mɛ̃/', mean: 'to be at a crossroads', ex: 'Après mon diplôme, j\'étais à la croisée des chemins.', exEn: 'After my degree, I was at a crossroads.' }],
];

export const S = [
  { c: ['Bonjour et bienvenue', 'Et moi, c\'est Mathieu'], place: 'papier', beats: [
    { c: 'Bonjour et bienvenue', w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'Se sentir perdu… et retrouver son chemin', y: 300, mark: 'Cozy' },
    { c: 'Moi, c\'est Léa', w: 'Léa.', do: 'write', text: 'Léa', x: 640, y: 600, size: 110, color: '#b8552a' },
    { c: 'Et moi, c\'est Mathieu', w: 'Mathieu.', do: 'write', text: 'Mathieu', x: 1280, y: 600, size: 110, color: '#5b7398' },
  ] },
  { c: ['Que vous nous écoutiez en marchant', 'on vous tient compagnie'], place: 'papier', beats: [
    { c: 'Que vous nous écoutiez en marchant', w: 'Que', do: 'text', text: 'Que vous nous écoutiez…', y: 190, size: 70 },
    { c: 'Que vous nous écoutiez en marchant', do: 'icons', y: 470, items: [
      { icon: 'sport', label: 'en marchant', w: 'marchant' }, { icon: 'sommeil', label: 'sous la couette', c: 'de sortir de sous la couette', w: 'couette' },
      { icon: 'x:headphones', label: 'on vous tient compagnie', c: 'on vous tient compagnie', w: 'compagnie' }] },
  ] },
  { c: ['Non. Je l\'ai mis à chauffer deux fois', 'd\'avoir fait ça toute la matinée'], place: 'papier', tag: 'Mathieu|son café', beats: [
    { c: 'Non. Je l\'ai mis à chauffer deux fois', w: 'Non.', do: 'draw', icon: 'cafe', x: 520, y: 380, size: 320, label: 'mon café' },
    { c: 'Non. Je l\'ai mis à chauffer deux fois', w: 'deux', do: 'wheel', value: '×2', label: 'chauffé deux fois', size: 140, x: 1350, y: 300, d: 1.2 },
    { c: 'À chaque fois, je suis parti', w: 'autre', do: 'note', text: 'parti faire autre chose…', x: 1350, y: 560, rot: 4 },
    { c: 'd\'avoir fait ça toute la matinée', w: 'matinée', do: 'stamp', text: 'toute la matinée', x: 760, y: 660, color: '#5b7398' },
  ] },
  { c: ['je comptais faire à trente ans', 'C\'est ça qui m\'a surprise'], place: 'papier', tag: 'Léa|son vieux carnet', beats: [
    { c: 'je comptais faire à trente ans', w: 'je', do: 'photo', src: 'carnet-stylo.jpg', kind: 'print', x: 400, y: 380, width: 420, rot: -3, cap: 'à trente ans…' },
    { c: 'Je devais jouer du piano', w: 'piano', do: 'photo', src: 'piano.jpg', kind: 'polaroid', x: 980, y: 340, width: 300, rot: 3, cap: 'jouer du piano' },
    { c: 'et savoir faire une tarte', w: 'tarte', do: 'photo', src: 'tarte-pommes.jpg', kind: 'polaroid', x: 1470, y: 420, width: 300, rot: -4, cap: 'une tarte sans recette' },
    { c: 'Pour la tarte, j\'ai encore besoin', w: 'aide', do: 'note', text: 'besoin d\'aide !', x: 1560, y: 690, rot: 5 },
    { c: 'Je n\'ai plus envie d\'apprendre', w: 'plus', do: 'stamp', text: 'Plus envie !', x: 980, y: 560, color: '#c8553d' },
  ] },
  { c: ['C\'est le sujet d\'aujourd\'hui', 'même si on ne voit pas encore lequel'], place: 'papier', beats: [
    { c: 'C\'est le sujet d\'aujourd\'hui', w: 'C\'est', do: 'title', text: 'Se sentir perdu', y: 250, mark: 'perdu' },
    { c: 'Comment on vit ces moments', w: 'perdu', do: 'draw', icon: 'x:question', x: 560, y: 590, size: 230, label: 'ces moments-là' },
    { c: 'Et comment ils peuvent ouvrir', w: 'chapitre', do: 'draw', icon: 'b:book', x: 1360, y: 590, size: 230, label: 'un nouveau chapitre' },
    { c: 'Et comment ils peuvent ouvrir', w: 'ouvrir', do: 'arrow', from: [740, 600], to: [1170, 600], bend: -.2 },
    { c: 'même si on ne voit pas encore lequel', w: 'lequel', do: 'circle', x: 1360, y: 560, rx: 190, ry: 170, label: 'lequel ?' },
  ] },
  { c: ['Et si vous avez un jour suivi', 'qui va avec'], place: 'papier', beats: [
    { c: 'Et si vous avez un jour suivi', w: 'épisode', do: 'draw', icon: 'x:headphones', x: 1420, y: 280, size: 200, label: 'un épisode entier' },
    { c: 'dans le tram sans les sous-titres', w: 'tram', do: 'photo', src: 'tram.jpg', kind: 'print', x: 600, y: 400, width: 640, rot: -3, cap: 'dans le tram', fx: .8 },
    { c: 'dans le tram sans les sous-titres', w: 'sous-titres', do: 'stamp', text: 'sans sous-titres', x: 1420, y: 520 },
    { c: 'Maintenant, il y a un peu de français', w: 'français', do: 'write', text: '+ un peu de français', x: 1420, y: 690, size: 70, color: '#b8552a' },
  ] },
  { c: ['Si vous voulez nous écrire aujourd\'hui', 'Ou « Je me suis sentie perdue'], place: 'papier', beats: [
    { c: 'Si vous voulez nous écrire aujourd\'hui', do: 'chat', title: 'Vos commentaires', x: 960, y: 400, msgs: [
      { text: 'Une fois, je me suis senti perdu quand…', who: 'vous', c: '« Une fois, je me suis senti perdu', w: 'Une' },
      { text: 'Je me suis sentie perdue quand…', who: 'vous', hearts: 2, c: 'Ou « Je me suis sentie perdue', w: 'sentie' }] },
  ] },
  { c: ['C\'était un mardi matin', 'Je regardais la porte du bureau'], place: 'papier', tag: 'Léa|un mardi matin', beats: [
    { c: 'C\'était un mardi matin', w: 'C\'était', do: 'title', text: 'Un mardi matin', y: 160 },
    { c: 'J\'étais arrivée devant le bureau', w: 'voiture', do: 'draw', icon: 'voiture', x: 540, y: 450, size: 360, label: 'devant le bureau' },
    { c: 'Oui. Sur le papier', w: 'papier', do: 'list', title: 'Sur le papier', x: 1350, y: 460, until: { c: 'J\'avais coupé le moteur', w: 'moteur' }, items: [
      { text: 'des horaires réguliers', c: 'J\'avais des horaires', w: 'horaires' }, { text: 'des collègues sympas', c: 'J\'aimais mes collègues', w: 'collègues' }, { text: 'une journée prévue', c: 'Je savais à peu près', w: 'savais' }] },
    { c: 'J\'avais encore la main sur la poignée', w: 'poignée', do: 'circle', x: 640, y: 430, rx: 110, ry: 80, label: 'la poignée' },
    { c: 'Et je n\'avais aucune envie', w: 'aucune', do: 'stamp', text: 'Aucune envie d\'ouvrir', x: 1350, y: 460, color: '#c8553d' },
  ] },
  { c: ['Je crois que je la repoussais', 'se ressemblent encore dans quelques années'], place: 'papier', beats: [
    { c: 'Je crois que je la repoussais', w: 'Je', do: 'write', text: 'je la repoussais…', x: 960, y: 160, size: 80, color: '#5b7398' },
    { c: 'Tous les matins, je prenais', do: 'icons', y: 380, items: [
      { icon: 'voiture', label: 'la même route', w: 'route' }, { icon: 'repas', label: 'les mêmes personnes', c: 'À midi, je déjeunais', w: 'personnes' },
      { icon: 'temps', label: 'préparer le lendemain', c: 'préparer pour le lendemain', w: 'lendemain' }] },
    { c: '« Est-ce que j\'ai envie que mes mardis', w: 'envie', do: 'quote', text: 'Est-ce que j\'ai envie que mes mardis se ressemblent encore ?', mark: 'mardis', y: 640, d: 2.5 },
  ] },
  { c: ['Ça ressemble à un labyrinthe', 'Tu commences à le connaître'], place: 'papier', tag: 'Mathieu|après les études', beats: [
    { c: 'Ça ressemble à un labyrinthe', w: 'Ça', do: 'maze', title: 'Tourner en rond', x: 760, y: 410, loops: 3, label: 'le même bout de haie' },
    { c: 'Ça ressemble à un labyrinthe', w: 'labyrinthe', do: 'photo', src: 'labyrinthe.jpg', kind: 'polaroid', x: 1560, y: 380, width: 320, rot: 4, cap: 'un labyrinthe' },
  ] },
  { c: ['Dans ma tête, ils avaient tous', 'La partie claire de leur carte'], place: 'papier', beats: [
    { c: 'Dans ma tête, ils avaient tous', w: 'Dans', do: 'vs', x: 960, y: 360, left: { icon: 'k:mot', label: 'eux : une carte pliée' }, mid: '≠', right: { icon: 'x:e-meh', label: 'moi : les mains vides', c: 'Moi, j\'avais les mains vides', w: 'vides' } },
    { c: 'Ils annonçaient un premier poste', w: 'poste', do: 'note', text: 'un poste, un déménagement…', x: 600, y: 680, rot: -3, until: { c: 'Ou alors ils te montraient', w: 'Ou' } },
    { c: 'La partie claire de leur carte', w: 'claire', do: 'stamp', text: 'seulement la partie claire', x: 640, y: 660, color: '#6f8e6b' },
  ] },
  { c: ['Comme des chaussures un peu trop petites', 'que tu attends chaque soir'], place: 'papier', beats: [
    { c: 'Comme des chaussures un peu trop petites', w: 'Comme', do: 'draw', icon: 'k:chaussure', x: 520, y: 400, size: 340, label: 'un peu trop petites' },
    { c: 'Au bout d\'un mois, tu réalises', w: 'mois', do: 'calendar', labels: ['1', '8', '15', '22', '30'], x: 1350, y: 340, d: 1.8 },
    { c: 'que tu attends chaque soir', w: 'enlever', do: 'write', text: '… les enlever !', x: 1350, y: 650, size: 84, color: '#b8552a' },
  ] },
  { c: ['Un dimanche, mon oncle', 'et que la décision soit prise'], place: 'papier', tag: 'Mathieu|un dimanche en famille', beats: [
    { c: 'Un dimanche, mon oncle', do: 'chorus', center: { icon: 'x:e-shock', label: 'Mathieu' }, y: 400,
      quietAt: { c: 'J\'avais envie que tout le monde se calme', w: 'calme' }, quiet: '« que tout le monde se calme »', items: [
      { text: 'le commerce !', w: 'commerce' }, { text: 'des horaires fixes !', c: 'avec des horaires fixes', w: 'horaires' },
      { text: 'et le dimanche ?', c: 'si ça me laisserait rentrer', w: 'dimanche' }, { text: '« par ici » !', c: 'Tu entends « par ici »', w: 'ici' },
      { text: 'le stand d\'en face !', c: 'puis le stand d\'en face', w: 'stand' }] },
  ] },
  { c: ['Tu aurais commencé', 'Une activité que tu as envie de faire'], place: 'papier', beats: [
    { c: 'Tu aurais commencé', do: 'compass', title: 'La boussole intérieure', x: 640, y: 400, steps: [
      { deg: 205, text: 'au fond d\'un tiroir', c: 'a passé un moment au fond', w: 'tiroir' }, { deg: 35, text: 'de petits indices', c: 'Ça peut commencer par', w: 'indices' }, { deg: 0, text: 'plein d\'énergie !', c: 'Une discussion dont tu ressors', w: 'énergie' }] },
    { c: 'à écouter ta boussole intérieure', w: 'boussole', do: 'photo', src: 'boussole.jpg', kind: 'polaroid', x: 1420, y: 400, width: 360, rot: 4, cap: 'ta boussole' },
  ] },
  { c: ['ça ne se voit pas sur les premiers mètres', 'que celui où tu comptais aller'], place: 'papier', beats: [
    { c: 'ça ne se voit pas sur les premiers mètres', do: 'drift', deg: 8, y: 520, plan: 'le village prévu', real: 'un autre village', text: 'quelques degrés… après des kilomètres', endAt: { c: 'tu peux te retrouver dans un autre village', w: 'village' } },
  ] },
  { c: ['Mais pendant les premières semaines', 'Chez moi, environ toutes les six minutes'], place: 'papier', tag: 'Léa|après la mission', beats: [
    { c: 'Mais pendant les premières semaines', do: 'loading', title: 'Mon agenda', text: 'chargement…', label: 'toutes les six minutes', refresh: [
      { c: 'tu rafraîchis la page', w: 'rafraîchis' }, { c: 'Chez moi, environ toutes', w: 'six' }] },
  ] },
  { c: ['J\'ai pris un livre et je suis allée lire', 'Ensuite, tu entends tes pas sur le gravier'], place: 'papier', beats: [
    { c: 'J\'ai pris un livre et je suis allée lire', do: 'icons', y: 380, items: [
      { icon: 'lecture', label: 'lire dehors', w: 'livre' }, { icon: 'cafe', label: 'un café', c: 'Le lendemain, j\'ai proposé', w: 'café' },
      { icon: 'musique', label: 'la musique', c: 'D\'abord, tu entends encore', w: 'musique' }, { icon: 'nature', label: 'le gravier', c: 'Ensuite, tu entends tes pas', w: 'gravier' }] },
    { c: 'Je me suis entendue réfléchir', w: 'réfléchir', do: 'write', text: '« Je me suis entendue réfléchir. »', x: 960, y: 680, size: 66, color: '#5b7398' },
  ] },
  { c: ['Plutôt comme quand le soleil se lève', 'Sur le moment, tu ne sais pas dire'], place: 'papier', beats: [
    { c: 'Plutôt comme quand le soleil se lève', do: 'sunrise', y: 400, s: .9, steps: [
      { text: 'la fenêtre devient plus claire', c: 'D\'abord, la fenêtre', w: 'claire' }, { text: 'les toits…', c: 'Ensuite tu vois les toits', w: 'toits' }, { text: '… puis leur couleur', c: 'Ensuite tu vois les toits', w: 'couleur' }] },
  ] },
  { c: ['J\'aime penser à un pont', 'Il y a des situations où attendre'], place: 'papier', beats: [
    { c: 'J\'aime penser à un pont', do: 'bridge', y: 420, near: 'ici', far: 'l\'autre rive', pause: 'on peut s\'arrêter', pauseAt: { c: 'Et tu peux t\'arrêter au milieu', w: 'arrêter' }, steps: [
      { c: 'Tu peux avancer de quelques pas', w: 'avancer' }, { c: 'Tu peux avancer de quelques pas', w: 'pas' }, { c: 'même si, de là où tu es', w: 'vois' }] },
  ] },
  { c: ['En français aussi, on peut être', 'de parler avec quelqu\'un ?'], place: 'papier', beats: [
    { c: 'En français aussi, on peut être', do: 'signpost', title: 'À la croisée des chemins', y: 420, width: 470, items: [
      { text: 'reprendre un cours ?', c: '« Est-ce que je reprends', w: 'reprends' }, { text: 'parler avec quelqu\'un ?', c: 'de parler avec quelqu\'un', w: 'parler' }] },
  ] },
  { c: ['J\'y suis resté une heure', 'que j\'avais envie de mener'], place: 'papier', tag: 'Mathieu|au local du quartier', beats: [
    { c: 'J\'y suis resté une heure', w: 'J\'y', do: 'clock', x: 1380, y: 300, d: 1.5, turns: 1 },
    { c: 'une dame à régler la hauteur', w: 'selle', do: 'photo', src: 'roue-velo.jpg', kind: 'polaroid', x: 560, y: 380, width: 380, rot: -3, cap: 'régler la selle' },
    { c: 'j\'avais une demi-journée de tâches', w: 'tâches', do: 'note', text: 'une demi-journée de tâches', x: 1380, y: 560, rot: 4, until: { c: 'Mais je me sentais plus près', w: 'vie' } },
    { c: 'Mais je me sentais plus près', w: 'vie', do: 'write', text: 'plus près de la vie que j\'ai envie de mener', x: 1260, y: 600, size: 54, color: '#b8552a' },
  ] },
  { c: ['Sur un vélo, le premier coup de pédale', 'quand ton pied remonte'], place: 'papier', beats: [
    { c: 'Sur un vélo, le premier coup de pédale', w: 'vélo', do: 'write', text: 'le premier coup de pédale…', x: 520, y: 400, size: 64, color: '#5b7398' },
    { c: 'Sur un vélo, le premier coup de pédale', do: 'momentum', x: 1340, y: 520, label: 'l\'élan', pushAt: { c: 'Sur un vélo, le premier coup de pédale', w: 'pédale' }, goAt: { c: 'Ensuite, la roue tourne encore', w: 'roue' } },
    { c: 'Ensuite, la roue tourne encore', w: 'roue', do: 'write', text: '… la roue tourne encore', x: 520, y: 560, size: 64, color: '#b8552a' },
  ] },
  { c: ['Je voudrais toujours que l\'ascenseur', 'Et j\'ai le droit de souffler'], place: 'papier', beats: [
    { c: 'Je voudrais toujours que l\'ascenseur', do: 'stairs', title: 'L\'escalier', x: 960, y: 430, lift: 'l\'ascenseur', liftAt: { c: 'Mais avec l\'escalier', w: 'escalier' }, steps: [
      { text: 'une marche', c: 'sur quelle marche je suis', w: 'marche' }, { text: 'une autre', c: 'Et j\'ai le droit de souffler', w: 'droit' }, { text: 'le palier', landing: true, c: 'Et j\'ai le droit de souffler', w: 'palier' }] },
  ] },
  { c: ['Oui. Elle a appelé et m\'a dit', 'avant de me demander ce que j\'allais faire'], place: 'papier', tag: 'Léa|un mercredi', beats: [
    { c: 'Oui. Elle a appelé et m\'a dit', do: 'call', who: 'Une amie', initial: 'A', color: '#8fae8b', x: 430, y: 420, acceptAt: { c: 'Oui. Elle a appelé et m\'a dit', w: 'appelé' } },
    { c: '« commence où tu veux »', w: 'commence', do: 'write', text: '« Commence où tu veux. »', x: 1360, y: 430, size: 76, color: '#b8552a' },
    { c: 'Elle m\'a demandé ce qui me manquait', w: 'manquait', do: 'note', text: 'Qu\'est-ce qui te manque ?', x: 1360, y: 630, rot: -3 },
  ] },
  { c: ['À un ami qui apprend le français', 'Trente secondes chacun'], place: 'papier', beats: [
    { c: 'À un ami qui apprend le français', do: 'voice', who: 'Mathieu', dur: '0:30', me: true, x: 960, y: 300 },
    { c: 'un message vocal le vendredi', w: 'vocal', do: 'voice', who: 'son ami', dur: '0:30', x: 960, y: 560 },
    { c: 'Trente secondes chacun', w: 'Trente', do: 'stamp', text: 'le vendredi', x: 1560, y: 680, color: '#5b7398' },
  ] },
  { c: ['Sur les dernières pages, j\'avais tracé', 'je n\'aurais jamais rencontré cette personne'], place: 'papier', tag: 'Léa|son carnet', beats: [
    { c: 'Sur les dernières pages, j\'avais tracé', do: 'ledger', title: 'Le carnet des objets trouvés', y: 420, left: 'quand je me suis sentie perdue', right: 'ce que j\'ai retrouvé', rows: [
      { l: 'le mardi dans la voiture', c: 'j\'avais écrit « le mardi', w: 'mardi', r: '« j\'ai besoin d\'un peu de changement »', rc: 'et « j\'ai commencé à dire', rw: 'commencé' },
      { l: 'une période floue', c: 'Non. Parfois, je laissais', w: 'vide', r: '', rc: 'pendant des semaines', rw: 'semaines' },
      { l: 'un détour au travail', c: 'Sans un détour dans mon travail', w: 'détour', r: 'un prénom ♥', rc: 'je n\'aurais jamais rencontré', rw: 'rencontré' }] },
  ] },
  { c: ['J\'ai retrouvé mon café, au fait', 'Non, je vais le boire froid'], place: 'papier', beats: [
    { c: 'J\'ai retrouvé mon café, au fait', w: 'J\'ai', do: 'draw', icon: 'cafe', x: 600, y: 400, size: 320, label: 'mon café' },
    { c: 'Tu vas le réchauffer', w: 'réchauffer', do: 'write', text: 'le réchauffer ?', x: 1350, y: 320, size: 84, color: '#b8552a' },
    { c: 'Non, je vais le boire froid', w: 'froid', do: 'stamp', text: 'Froid !', x: 1350, y: 540, color: '#5b7398' },
  ] },
];
