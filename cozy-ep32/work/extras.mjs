// ep32 extras by chunk index (chunks3.json is final) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-epNN/): node work/extras.mjs && node work/combine.mjs && node tools/assemble.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const FR = C.map(c => c.ws.map(k => WJ[k].t).join(' '));
const J = o => 'B=' + JSON.stringify(o);

// ---------- extras: [chunk, "e=… r=… i=type:label B={…} BE"] ----------
const X = [
  [14, 'e=rire'], [16, 'e=gene'], [21, 'e=rire'], [33, 'e=rire r=rire'], [43, 'e=rire'], [57, 'e=rire'], [62, 'i=etudes:le récap des mots'],
  [76, 'i=musique:le son'], [78, 'e=fatigue'], [90, 'i=rendezvous:le rendez-vous'], [93, 'e=idee'],
  [156, 'e=question'], [158, 'i=cafe:ma tasse'], [167, 'e=surpris r=rire'], [192, 'i=famille:ma sœur'], [196, 'e=question'],
  [211, J({ mode: 'fill', bg: 'carnet', sentence: 'Je lis mes messages ___ me lever.', answer: 'avant de', hint: 'avant de + infinitif', en: 'I read my messages before getting up.', reveal: 3 })], [217, 'BE'],
  [219, 'i=cafe:du thé'], [226, 'e=coeur'],
  [229, J({ mode: 'formula', bg: 'craie', title: '« pendant que »', parts: ['geste 1', 'pendant que', 'geste 2'], ex: ['Je coupe le pain', 'pendant que', 'l\'eau chauffe'], en: 'I cut the bread while the water heats up.', note: 'deux gestes en même temps', exAt: 5 })], [237, 'BE'],
  [241, 'e=question'], [242, 'e=rire'], [265, 'i=travail:je travaille'], [270, 'e=rire'], [273, 'i=telephone:au téléphone'], [278, 'e=rire'], [286, 'e=coeur'],
  [316, 'i=courses:le pain'], [319, 'e=question r=rire'], [323, 'e=rire'], [333, 'e=question'], [356, 'e=idee'], [361, 'e=triste'],
  [365, J({ mode: 'word', bg: 'liege', note: '= prendre (une idée…), en langage familier' })], [369, 'BE'],
  [381, 'i=famille:mes enfants'], [387, 'e=gene'], [395, 'e=rire'],
  [401, J({ mode: 'truefalse', bg: 'craie', q: 'Il faut mériter le repos.', answer: false, reveal: 1, explain: 'Les serviettes sèchent pendant ta série !' })], [406, 'BE'],
  [408, 'i=repas:le repas de famille'], [413, 'e=gene'], [425, 'e=rire'], [451, 'e=coeur'], [457, 'e=triste'], [490, 'e=question'], [491, 'e=rire'],
  [494, 'i=amis:un ami'], [503, 'e=coeur'], [507, 'e=idee'], [518, 'e=coeur'], [541, 'i=telephone:des sonneries'], [545, 'e=rire'],
  [563, J({ mode: 'mindmap', bg: 'carnet', word: 'à la maison', icon: 'famille', items: [{ text: 'cuisiner', at: 3 }, { text: 'dessiner', at: 4 }, { text: 'regarder le foot', at: 4 }, { text: 'écouter des podcasts', at: 5 }, { text: 'jouer avec mon animal', at: 7 }] })], [575, 'BE'],
  [578, J({ mode: 'timeline', bg: 'liege', title: 'Ton dernier jour à la maison', items: [{ label: 'le matin', text: '« Le matin, je… »', at: 2 }, { label: 'le soir', text: '« Le soir, j\'aime… »', at: 3 }, { label: 'et puis', text: 'ce que j\'ai ressenti', at: 4 }] })], [587, 'BE'],
  [588, 'e=coeur'], [600, 'i=telephone:appeler quelqu\'un'], [612, 'e=coeur'],
  [659, J({ mode: 'conjug', bg: 'carnet', verb: 'se ressourcer', tense: 'présent', rows: [['je', 'me ressourc|e'], ['tu', 'te ressourc|es'], ['il / elle', 'se ressourc|e'], ['nous', 'nous ressourç|ons'], ['vous', 'vous ressourc|ez'], ['ils / elles', 'se ressourc|ent']], note: 'nous ressourçons : ç devant o' })], [665, 'BE'],
  [673, J({ mode: 'scale', bg: 'craie', title: 'Fatigué… ou vidé ?', low: 'un peu', high: 'très', items: ['un peu fatigué', 'fatigué', 'vidé'] })], [677, 'BE'],
  [678, J({ mode: 'word', bg: 'liege', note: '= confortable, agréable, on a envie d\'y rester' })], [684, 'BE'],
  [694, J({ mode: 'pronounce', bg: 'carnet', parts: ['gro', 'gnon'], ipa: '/ɡʁɔ.ɲɔ̃/', en: 'grumpy', tip: '« gn » = [ɲ], comme dans « oignon »' })], [702, 'BE'],
  [722, 'e=question'], [725, 'e=rire r=rire'], [726, 'e=gene'], [731, 'e=coeur'],
];
const extra = Array(C.length).fill('');
for (const [i, e] of X) extra[i] = (extra[i] + ' ' + e).trim();
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

// ---------- vocab: [chunk, first token, last token, entry] ----------
const V = [
  [44, 'reproche', 'reproche', { tag: 'verbe', word: 'reprocher (qqch) à qqn', ipa: '/ʁə.pʁɔ.ʃe/', mean: 'to blame someone (for something)', ex: 'Elle reproche à son frère d\'être toujours en retard.', exEn: 'She blames her brother for always being late.' }],
  [94, 'encombrée', 'encombrée', { tag: 'adjectif', word: 'encombré, encombrée', ipa: '/ɑ̃.kɔ̃.bʁe/', mean: 'cluttered', ex: 'Le bureau est encombré de vieux dossiers.', exEn: 'The desk is cluttered with old files.' }],
  [149, 'ancrage', 'ancrage', { tag: 'nom masculin', word: 'un ancrage', ipa: '/œ̃ ɑ̃.kʁaʒ/', mean: 'an anchor (something that keeps you steady)', ex: 'Le café du matin, c\'est mon petit ancrage.', exEn: 'My morning coffee is my little anchor.' }],
  [172, 'refroidir', 'refroidir', { tag: 'verbe', word: 'refroidir', ipa: '/ʁə.fʁwa.diʁ/', mean: 'to cool down', ex: 'Laisse la tarte refroidir avant de la couper.', exEn: 'Let the tart cool down before you cut it.' }],
  [277, 'trie', 'trie', { tag: 'verbe', word: 'trier', ipa: '/tʁi.je/', mean: 'to sort', ex: 'Le dimanche, je trie mes papiers.', exEn: 'On Sundays, I sort my papers.' }],
  [312, 'j\'enfile', 'j\'enfile', { tag: 'verbe', word: 'enfiler', ipa: '/ɑ̃.fi.le/', mean: 'to slip on (clothes)', ex: 'J\'enfile un pull et je sors.', exEn: 'I slip on a jumper and go out.' }],
  [365, 'piquer', 'piquer', { tag: 'verbe', word: 'piquer (familier)', ipa: '/pi.ke/', mean: 'to pinch, to steal (informal)', ex: 'Qui a piqué mon stylo ?', exEn: 'Who pinched my pen?' }],
  [442, 'râle', 'râle', { tag: 'verbe', word: 'râler', ipa: '/ʁa.le/', mean: 'to grumble, to moan', ex: 'Il râle toujours quand il pleut.', exEn: 'He always grumbles when it rains.' }],
  [446, 'grognon', 'grognon', { tag: 'adjectif', word: 'grognon, grognonne', ipa: '/ɡʁɔ.ɲɔ̃, ɡʁɔ.ɲɔn/', mean: 'grumpy', ex: 'Le bébé est grognon quand il a faim.', exEn: 'The baby is grumpy when he\'s hungry.' }],
  [486, 'j\'appartiens', 'j\'appartiens', { tag: 'verbe', word: 'appartenir à', ipa: '/a.paʁ.tə.niʁ/', mean: 'to belong to', ex: 'Ce vélo appartient à ma voisine.', exEn: 'This bike belongs to my neighbour.' }],
  [491, 'papoté', 'papoté', { tag: 'verbe', word: 'papoter', ipa: '/pa.pɔ.te/', mean: 'to chat, to natter', ex: 'On a papoté pendant une heure au café.', exEn: 'We chatted for an hour at the café.' }],
  [520, 'ralentit', 'ralentit', { tag: 'verbe', word: 'ralentir', ipa: '/ʁa.lɑ̃.tiʁ/', mean: 'to slow down', ex: 'Ralentis, on n\'est pas pressés !', exEn: 'Slow down, we\'re in no hurry!' }],
  [532, 'me', 'ressourcer', { tag: 'verbe', word: 'se ressourcer', ipa: '/sə ʁə.suʁ.se/', mean: 'to recharge, to get your energy back', ex: 'Je vais à la mer pour me ressourcer.', exEn: 'I go to the seaside to recharge.' }],
  [536, 'vidé', 'vidé', { tag: 'adjectif', word: 'vidé, vidée', ipa: '/vi.de/', mean: 'drained, worn out', ex: 'Après le déménagement, on était vidés.', exEn: 'After the move, we were drained.' }],
  [543, 'intentionnel', 'intentionnel', { tag: 'adjectif', word: 'intentionnel, intentionnelle', ipa: '/ɛ̃.tɑ̃.sjɔ.nɛl/', mean: 'intentional, deliberate', ex: 'Ce silence était intentionnel.', exEn: 'That silence was intentional.' }],
  [546, 'agitée', 'agitée', { tag: 'adjectif', word: 'agité, agitée', ipa: '/a.ʒi.te/', mean: 'restless, hectic', ex: 'Les enfants sont agités avant les vacances.', exEn: 'The children are restless before the holidays.' }],
  [678, 'douillet', 'douillet', { tag: 'adjectif', word: 'douillet, douillette', ipa: '/du.jɛ, du.jɛt/', mean: 'cosy, snug', ex: 'Ce petit café est vraiment douillet.', exEn: 'This little café is really cosy.' }],
];
fs.writeFileSync(dir + 'br.json', JSON.stringify(V.map(([i, a, b]) => [FR[i].replace(/ /g, ' '), a, b]), null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

// ---------- stories (chunk numbers) ----------
const S = [
  // ---------- 0–2 min: dense ----------
  { c: [0, 2], place: 'papier', beats: [
    { c: 0, w: 'Bonjour', do: 'title', text: 'The Cozy French', sub: 'ton petit coin tranquille', y: 330, mark: 'Cozy' },
    { c: 2, w: 'vrai', do: 'write', text: 'le français vrai', x: 960, y: 640, size: 90, color: '#b8552a' } ] },
  { c: [5, 10], place: 'papier', beats: [
    { c: 5, w: 'podcast', do: 'icons', y: 330, until: { c: 8, w: 'chaussons' }, items: [{ icon: 'x:headphones', label: 'un podcast', c: 5, w: 'podcast' }, { icon: 'amis', label: 'de vraies conversations', c: 7, w: 'conversations' }, { icon: 'cafe', label: 'une écoute facile', c: 7, w: 'écoute' }] },
    { c: 8, w: 'chaussons', do: 'draw', icon: 'k:chaussons', x: 960, y: 300, size: 260, label: 'garde tes chaussons !' },
    { c: 10, w: 'réveil', do: 'draw', icon: 'k:reveil', x: 560, y: 560, size: 200, label: 'le réveil' },
    { c: 10, w: 'réveil', do: 'arrow', from: [700, 560], to: [1200, 560], bend: -.15 },
    { c: 10, w: 'canapé', do: 'draw', icon: 'k:couverture', x: 1360, y: 560, size: 200, label: 'le canapé' } ] },
  { c: [16, 20], place: 'chambre', cast: [{ id: 'l', who: 'lea', x: 760 }], beats: [
    { c: 16, w: 'oreiller', do: 'draw', icon: 'k:oreiller', x: 1400, y: 320, size: 220, label: 'mon oreiller' },
    { c: 17, w: 'éteint', do: 'face', on: 'l', face: 'tired' }, { c: 17, w: 'couchée', do: 'zzz', on: 'l', d: 2.5 },
    { c: 19, w: 'besoin', do: 'say', on: 'l', text: 'Besoin d\'être un adulte aujourd\'hui ?' } ] },
  { c: [24, 30], place: 'papier', beats: [
    { c: 24, w: 'Écoute', do: 'tug', title: 'Mathieu contre la couverture', left: { label: 'Mathieu', icon: 'x:e-tired' }, right: { label: 'la couverture', icon: 'k:couverture' },
      steps: [{ v: -.4, c: 25, w: 'tire' }, { v: .8, c: 26, w: 'menton' }, { v: 0, c: 30, w: 'nul' }] },
    { c: 30, w: 'nul', do: 'stamp', text: 'Match nul !', x: 960, y: 640 } ] },
  { c: [34, 42], place: 'papier', beats: [
    { c: 34, w: 'spécialité', do: 'snooze', steps: [{ time: '7:00', text: '« Encore cinq minutes. »', c: 36, w: 'Encore' }, { time: '7:20', text: 'j\'ai encore le temps', c: 38, w: 'vingt' }, { time: '7:30', c: 41, w: 'trente' }], lateAt: { c: 42, w: 'retard' }, lateText: 'En retard !' } ] },
  { c: [47, 57], place: 'papier', beats: [
    { c: 47, w: 'matin', do: 'poll', q: 'Le matin, tu es plutôt…', items: [{ key: 'A', text: 'je me lève vite', c: 49 }, { key: 'B', text: 'je regarde mon téléphone', c: 50, w: 'reste' }, { key: 'C', text: 'je repousse le réveil', c: 51 }], comment: { text: 'C, surtout quand il pleut !', c: 54, w: 'surtout' } } ] },
  // ---------- after 2 min: one per anecdote ----------
  { c: [96, 107], place: 'papier', beats: [
    { c: 96, w: 'veux', do: 'clutter', title: 'La tête encombrée', items: ['k:pyjama', 'k:chaussette', 'k:manteau', 'k:carton', 'k:sac'], goal: { icon: 'soleil', label: 'la fenêtre' }, clearAt: { c: 107, w: 'Tu' }, label: 'dégager le passage' } ] },
  { c: [109, 117], place: 'papier', beats: [
    { c: 109, w: 'Lundi', do: 'wash', title: 'La lessive mentale', items: [{ text: '« enveloppe »', c: 109, w: 'enveloppe' }, { text: 'poster un courrier', c: 111, w: 'poster' }], doneAt: { c: 117, w: 'Programme' }, doneText: 'programme court !' } ] },
  { c: [123, 132], place: 'papier', beats: [
    { c: 123, w: 'Assieds-toi', do: 'text', text: '« Assieds-toi d\'abord. »', y: 200, size: 80, color: '#b8552a' },
    { c: 127, w: 'respiration', do: 'breathe', x: 600, y: 480 },
    { c: 128, w: 'Bonjour', do: 'note', text: '« Bonjour désastre. On réessaie. »', x: 1350, y: 480 } ] },
  { c: [139, 152], place: 'papier', beats: [
    { c: 139, w: 'réalité', do: 'curtains', x: 520, y: 400, rain: true, openAt: { c: 145, w: 'ouvre' }, items: [{ text: 'une goutte au balcon d\'en face', c: 146, w: 'pend' }, { text: 'quelqu\'un secoue une nappe', c: 147, w: 'secoue' }, { text: 'le monde est déjà là', c: 148, w: 'monde' }] },
    { c: 151, w: 'lumière', do: 'note', text: 'La lumière : moins effrayant.', x: 1450, y: 520 } ] },
  { c: [176, 190], place: 'papier', beats: [
    { c: 176, w: 'Sauf', do: 'feed', posts: [{ icon: 'k:gateau', text: 'Pâte à brioche à 6 h', c: 179, w: 'vidéo', likes: 3870 }, { icon: 'sport', text: '8 km déjà courus', c: 181, w: 'autre', likes: 12400 }], me: { icon: 'k:cuillere', text: 'J\'ai trouvé une cuillère.', c: 183, w: 'cuillère' }, downAt: { c: 188, w: 'levé' } } ] },
  { c: [244, 261], place: 'bureau', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
    { c: 244, w: 'ordinateur', do: 'work', on: 'm', d: 6 },
    { c: 245, w: 'heure', do: 'clock', x: 1500, y: 300, d: 3, turns: 2 },
    { c: 246, w: 'termine', do: 'say', on: 'm', text: '« Je termine ce message et je mange. »', until: { c: 249, w: 'Puis' } },
    { c: 253, w: 'appétit', do: 'say', on: 'm', text: '« Bon appétit ! »', until: { c: 257, w: 'envie' } },
    { c: 255, w: 'coincé', do: 'face', on: 'm', face: 'wow' },
    { c: 259, w: 'soupe', do: 'face', on: 'm', face: 'happy' },
    { c: 259, w: 'soupe', do: 'draw', icon: 'k:soupe', x: 1450, y: 560, size: 200, label: 'le reste de soupe' } ] },
  { c: [294, 311], place: 'papier', beats: [
    { c: 296, w: 'survécu', do: 'stamp', text: '« On a survécu »', x: 960, y: 200, until: { c: 299, w: 'sac' } },
    { c: 294, w: 'moment', do: 'draw', icon: 'k:cle', x: 960, y: 420, size: 200, until: { c: 299, w: 'sac' } },
    { c: 299, w: 'sac', do: 'draw', icon: 'k:sac', x: 600, y: 380, size: 260, label: 'mon sac sur le dos' },
    { c: 300, w: 'fatigué', do: 'battery', x: 1350, y: 380, from: 50, to: 5, d: 3, label: 'fatigué dans la tête' },
    { c: 306, w: 'décision', do: 'text', text: 'Une décision de moins.', x: 600, y: 650, size: 56 },
    { c: 308, w: 'Pieds', do: 'write', text: 'Pieds nus, la paix.', x: 1350, y: 650, size: 70 } ] },
  { c: [327, 335], place: 'papier', beats: [
    { c: 327, w: 'douche', do: 'drain', y: 440, title: 'Sous la douche chaude', items: [{ text: 'le rendez-vous de travers', c: 329, w: 'rendez-vous' }, { text: 'la remarque', c: 330, w: 'remarque' }], label: 'ça part avec l\'eau', labelAt: { c: 331, w: 'partir' } } ] },
  { c: [339, 355], place: 'papier', beats: [
    { c: 339, w: 'éteins', do: 'lamp', x: 600, offAt: { c: 339, w: 'plafonnier' }, onAt: { c: 345, w: 'allume' }, label: 'la petite lampe' },
    { c: 348, w: 'bougie', do: 'draw', icon: 'k:bougies', x: 1460, y: 280, size: 200, label: 'une bougie' },
    { c: 349, w: 'omelette', do: 'draw', icon: 'k:omelette', x: 1460, y: 560, size: 200, label: 'une omelette' } ] },
  { c: [385, 394], place: 'papier', cast: [{ id: 'l', who: 'lea', x: 640 }], beats: [
    { c: 386, w: 'panier', do: 'draw', icon: 'k:panier', x: 1420, y: 440, size: 260, label: 'le panier de linge' },
    { c: 390, w: 'courir', do: 'face', on: 'l', face: 'tired' },
    { c: 392, w: 'voix', do: 'whisper', on: 'l', text: '« Tu pourrais quand même plier les serviettes. »' } ] },
  { c: [419, 424], place: 'papier', beats: [
    { c: 419, w: 'livre', do: 'letter', to: 'Liste de courses', lines: [{ text: 'du pain', c: 419, w: 'liste' }, { text: 'des pommes', c: 420, w: 'grand-père' }, { text: 'le bon fromage', c: 421, w: 'bon' }], sign: 'Grand-père' } ] },
  { c: [433, 441], place: 'papier', beats: [
    { c: 433, w: 'salle', do: 'converge', center: { icon: 'k:table', label: 'une seule table' }, items: [{ icon: 'k:tartine', label: 'du pain', c: 434, w: 'pain' }, { icon: 'k:soupe', label: 'de la soupe', c: 434, w: 'soupe' }, { icon: 'k:verre', label: 'un fond de vin', c: 435, w: 'vin' }, { icon: 'telephone', label: 'le Wi-Fi', c: 437, w: 'Wi-Fi' }, { icon: 'k:sac', label: 'des histoires', c: 438, w: 'histoires' }] } ] },
  { c: [464, 480], place: 'papier', beats: [
    { c: 464, w: 'dimanche', do: 'call', x: 600, who: 'Grand-mère', icon: 'famille', sub: 'dimanche, 18 h', acceptAt: { c: 470, w: 'composé' } },
    { c: 472, w: 'plante', do: 'draw', icon: 'k:plante', x: 1420, y: 320, size: 220, label: 'ma plante' },
    { c: 474, w: 'fenêtre', do: 'note', text: '« Elle voit toujours la fenêtre ? »', x: 1420, y: 610 } ] },
  { c: [508, 513], place: 'papier', beats: [
    { c: 508, w: 'téléphone', do: 'hanger', x: 600, text: 'Ne pas déranger' },
    { c: 512, w: 'couverture', do: 'draw', icon: 'k:couverture', x: 1250, y: 330, size: 170, label: 'une couverture' },
    { c: 512, w: 'lampe', do: 'draw', icon: 'k:lampe', x: 1560, y: 330, size: 170, label: 'une lampe' },
    { c: 513, w: 'plante', do: 'draw', icon: 'k:plante', x: 1400, y: 590, size: 170, label: 'vue sur la fenêtre' } ] },
  { c: [527, 535], place: 'papier', beats: [
    { c: 528, w: 'casque', do: 'draw', icon: 'x:headphones', x: 430, y: 400, size: 260, label: 'mon casque' },
    { c: 527, w: 'moment', do: 'write', text: 'le temps d\'une chanson', x: 430, y: 160, size: 64 },
    { c: 529, w: 'playlist', do: 'burst', x: 430, y: 300, icons: ['♪', '♫', '♪'] },
    { c: 531, w: 'règle', do: 'battery', x: 1480, y: 420, from: 15, to: 95, d: 3, label: 'se ressourcer' } ] },
  { c: [547, 556], place: 'papier', beats: [
    { c: 547, w: 'carnet', do: 'letter', x: 700, y: 410, width: 900, to: 'Mon carnet', lines: [{ text: 'Aujourd\'hui,', c: 549 }, { text: 'j\'étais fatiguée, mais fière.', c: 550 }, { text: 'J\'ai dit à une amie qu\'elle me manquait.', c: 552, w: 'dit' }] },
    { c: 555, w: 'écrirais', do: 'note', text: '« C\'était dur, mais je n\'ai pas abandonné. »', x: 1480, y: 480, color: '#cfe2ea' } ] },
  { c: [704, 711], place: 'papier', beats: [
    { c: 704, w: 'chambre', do: 'poll', q: 'Quand le réveil sonne…', items: [{ key: 'A', text: 'je me lève vite', c: 706, w: 'lèves' }, { key: 'B', text: 'mon téléphone au lit', c: 707, w: 'téléphone' }, { key: 'C', text: 'je repousse le réveil', c: 708, w: 'repousses' }], comment: { text: 'B, et ce soir, je laisse mon téléphone dans l\'entrée.', c: 710 } } ] },
  { c: [718, 721], place: 'papier', beats: [
    { c: 718, w: 'tisane', do: 'draw', icon: 'k:tasses', x: 600, y: 380, size: 240, label: 'une tisane' },
    { c: 719, w: 'téléphone', do: 'battery', x: 1350, y: 380, from: 20, to: 100, d: 3, label: 'le téléphone charge' } ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
console.log('extras', X.length, 'vocab', V.length, 'stories', S.length);
