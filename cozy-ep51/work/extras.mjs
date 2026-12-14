// en1.src + extras (looked up by text in chunks3.json) → en.txt, br.json, vocab.full.json, stories.json
// usage (in cozy-ep51/): sh work/rebuild.sh
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const C = JSON.parse(fs.readFileSync(dir + 'chunks3.json', 'utf8'));
const WJ = JSON.parse(fs.readFileSync(dir + '../assets/words.json', 'utf8'));
const EN = fs.readFileSync(dir + 'en1.src', 'utf8').split('\n').filter(Boolean);
if (EN.length !== C.length) throw new Error(`en ${EN.length} != chunks ${C.length}`);
const n = s => s.replace(/[\s ]+/g, ' ').trim();
const FR = C.map(c => n(c.ws.map(k => WJ[k].t).join(' ')));
// unique chunk lookup by text
const F = s => { const hits = FR.map((f, i) => f.includes(n(s)) ? i : -1).filter(i => i >= 0); if (hits.length !== 1) throw new Error(`F("${s}"): ${hits.length} hits ${hits.join(',')}`); return hits[0]; };
const J = o => 'B=' + JSON.stringify(o);
const X = [
  ['J\'ai failli mentir', 'e=gene'], ['« Ah, vous revenez ! »', 'e=surpris'], ['Tu vas devoir nous raconter', 'e=rire'],
  ['Ça se reconnaissait, ta tasse', 'e=rire'], ['de plus en plus gênant', 'e=gene'], ['C\'est tout ?', 'e=surpris'],
  ['de lui parler de la tasse', 'e=rire'], ['de n\'avoir rien mené au bout', 'e=triste'], ['Rien ?', 'e=question'],
  ['voir les amis, finir les projets', 'i=amis:les amis'],
  ['Dit comme ça, ça semble un peu chargé', 'e=gene'],
  ['Tu voudrais faire un bilan plus positif', J({ mode: 'word', bg: 'liege', note: '= regarder toute l\'année : ce qui a marché et ce qui a moins marché', icon: 'temps' })], ['Plus complet.', ''], ['Même s\'il reste des choses décevantes', 'BE'],
  ['J\'étais content de ces journées', 'e=coeur'], ['reprendre l\'espagnol', 'i=etudes:l\'espagnol'],
  ['Tu n\'en as plus envie', 'e=surpris'], ['Mmh… Je ne sais pas', 'e=question'],
  ['C\'est un peu inconfortable', 'e=gene'], ['Tu viens de me donner plusieurs raisons', 'e=idee'],
  ['quand je pense à la natation', 'i=sport:la natation'], ['Beaucoup moins raisonnable', 'e=rire'],
  ['Elle aurait peut-être même aimé ça', 'e=idee'],
  ['de regarder pourquoi on s\'est arrêté', J({ mode: 'mindmap', bg: 'carnet', word: 'Pourquoi j\'ai arrêté ?', items: [{ text: 'l\'horaire ?', at: 4 }, { text: 'le prix ?', at: 5 }, { text: 'le trajet ?', at: 5 }, { text: 'seul ou en groupe ?', at: 6 }] })], ['qu\'on aurait préféré un groupe', 'BE'],
  ['Et on peut vérifier ce qui manque vraiment', J({ mode: 'compare', bg: 'craie', title: 'Reprendre après une pause', left: { head: 'revoir un point', sub: 'nécessaire', items: [{ text: 'demander au professeur par quoi reprendre', at: 2 }] }, right: { head: 'dix chapitres', sub: 'une punition', items: [{ text: 'on a l\'impression d\'être sérieux…', at: 6 }, { text: '… puis on n\'ouvre plus rien', at: 7 }] } })], ['Jusqu\'au moment où je n\'ouvre plus rien', 'BE'],
  ['Ça semble assez pessimiste, non', 'e=question'], ['un rendez-vous qui bouge', 'i=rendezvous:un rendez-vous'],
  ['Oui, mais là, je vois un problème', 'e=question'],
  ['Je ne peux pas avancer le calendrier', 'i=temps:le calendrier'], ['avant les fêtes', 'i=hiver:les fêtes'],
  ['Si je te demande comment va le dessin', J({ mode: 'between', bg: 'liege', q: 'Alors, comment va le dessin ?', left: 'Très bien !', right: 'J\'ai tout raté.', items: [{ text: 'Je suis content d\'être inscrit…', at: 7 }, { text: '… et un peu nerveux à l\'idée de revenir.', at: 8 }], label: 'un peu de place entre les deux' })], ['mais c\'est ce qui se passe', 'BE'],
  ['Je sais que j\'ai ce réflexe', 'e=gene'], ['Un peu. Je te raconte', 'e=rire'],
  ['Merci. Je n\'aurais pas la réponse', 'e=rire'], ['Si tu n\'es pas allée nager', 'i=sport:nager'],
  ['C\'est une phrase assez utile', J({ mode: 'swap', bg: 'craie', title: 'Une phrase utile… et ses variantes', parts: ['Je n\'ai pas pu', 'cette semaine,', 'je reprends', 'jeudi prochain.'], alts: [[], ['samedi,'], ['je reviens'], ['la semaine prochaine.']], altAt: [3], en: 'I couldn\'t this week, I\'m starting again next Thursday.' })], ['pour un cours de français aussi', 'BE'],
  ['Oui. Ou : « J\'ai arrêté', J({ mode: 'word', word: 's\'y remettre', tag: 'expression', ipa: '/si ʁə.mɛtʁ/', mean: 'to get back into it', ex: 'J\'ai arrêté le piano, mais je vais m\'y remettre.', exEn: 'I stopped the piano, but I\'m going to get back into it.', note: '= recommencer une activité qu\'on avait laissée de côté' })], ['je vais réussir toute mon année', 'BE'],
  ['mes débuts au travail', 'i=travail:le travail'], ['un proche à aider', 'i=famille:un proche'],
  ['encore avoir besoin de soutien', 'e=coeur'], ['Pas si tu es devenue une sportive', 'e=rire'],
  ['Essayez de le dire avec une phrase simple', J({ mode: 'starter', bg: 'liege', title: 'À vous ! En 2027…', starters: ['J\'aimerais reprendre…', 'parce que…'], examples: [{ lines: ['la natation', 'j\'aime me sentir bien dans l\'eau.'], at: 3 }, { lines: ['le dessin', 'j\'aime prendre le temps de regarder les choses.'], at: 5 }] })], ['de regarder les choses. »', 'BE'],
];
const extra = Array(C.length).fill('');
for (const [s, e] of X) { const i = F(s); extra[i] = (extra[i] + ' ' + e).trim(); }
fs.writeFileSync(dir + 'en.txt', EN.map((e, i) => e + '|' + extra[i]).join('\n') + '\n');

const V = [
  ['Le même intervenant', 'intervenant', 'intervenant', { tag: 'nom masculin', word: 'un intervenant, une intervenante', ipa: '/œ̃ ɛ̃.tɛʁ.və.nɑ̃/', mean: 'an instructor, a speaker (in a workshop)', ex: 'L\'intervenante du stage est très patiente.', exEn: 'The workshop instructor is very patient.' }],
  ['C\'est ça qui m\'agace', 'm\'agace', 'm\'agace', { tag: 'verbe', word: 'agacer (qqn)', ipa: '/a.ɡa.se/', mean: 'to annoy, to irritate', ex: 'Ce bruit m\'agace depuis ce matin.', exEn: 'That noise has been annoying me since this morning.' }],
  ['faire un bilan plus positif', 'bilan', 'bilan', { tag: 'nom masculin', word: 'un bilan (faire le bilan)', ipa: '/œ̃ bi.lɑ̃/', mean: 'a review, a stocktake (of a period)', ex: 'En décembre, je fais le bilan de mon année.', exEn: 'In December, I review my year.' }],
  ['tu t\'es investi', 't\'es', 'investi', { tag: 'verbe', word: 's\'investir (dans)', ipa: '/sɛ̃.vɛs.tiʁ/', mean: 'to put a lot of yourself into, to get involved in', ex: 'Il s\'investit beaucoup dans son club de foot.', exEn: 'He puts a lot into his football club.' }],
  ['Elle était enthousiaste', 'enthousiaste', 'enthousiaste', { tag: 'adjectif', word: 'enthousiaste', ipa: '/ɑ̃.tu.zjast/', mean: 'enthusiastic', ex: 'Les enfants sont enthousiastes à l\'idée de partir.', exEn: 'The children are excited about going away.' }],
  ['de me convaincre pendant une heure', 'me', 'convaincre', { tag: 'verbe', word: 'se convaincre (de)', ipa: '/sə kɔ̃.vɛ̃kʁ/', mean: 'to convince yourself', ex: 'J\'essaie de me convaincre que tout va bien.', exEn: 'I\'m trying to convince myself that everything is fine.' }],
  ['J\'avais écarté cette option', 'écarté', 'écarté', { tag: 'verbe', word: 'écarter (une option)', ipa: '/e.kaʁ.te/', mean: 'to rule out, to set aside', ex: 'On a écarté l\'idée de partir en voiture.', exEn: 'We ruled out the idea of going by car.' }],
  ['On s\'attend parfois', 's\'attend', 's\'attend', { tag: 'verbe', word: 's\'attendre à', ipa: '/sa.tɑ̃dʁ a/', mean: 'to expect', ex: 'Je ne m\'attendais pas à te voir ici !', exEn: 'I didn\'t expect to see you here!' }],
  ['Pas pour qu\'il te surveille', 'surveille', 'surveille', { tag: 'verbe', word: 'surveiller', ipa: '/syʁ.ve.je/', mean: 'to keep an eye on, to watch over', ex: 'Tu peux surveiller la soupe deux minutes ?', exEn: 'Can you keep an eye on the soup for two minutes?' }],
  ['tu pourras ajuster', 'ajuster', 'ajuster', { tag: 'verbe', word: 'ajuster', ipa: '/a.ʒys.te/', mean: 'to adjust', ex: 'On ajustera le programme après la première semaine.', exEn: 'We\'ll adjust the plan after the first week.' }],
  ['de faire un compte rendu', 'compte', 'rendu', { tag: 'nom masculin', word: 'un compte rendu', ipa: '/œ̃ kɔ̃t ʁɑ̃.dy/', mean: 'a report, an account', ex: 'Elle envoie un compte rendu après chaque réunion.', exEn: 'She sends a report after every meeting.' }],
  ['j\'ai ce réflexe', 'réflexe', 'réflexe', { tag: 'nom masculin', word: 'un réflexe', ipa: '/œ̃ ʁe.flɛks/', mean: 'a reflex, an automatic habit', ex: 'J\'ai le réflexe de regarder mon téléphone.', exEn: 'I automatically check my phone.' }],
  ['à une époque où', 'époque', 'époque', { tag: 'nom féminin', word: 'une époque', ipa: '/yn e.pɔk/', mean: 'a time, a period (of life)', ex: 'À cette époque, j\'habitais à Lyon.', exEn: 'At that time, I lived in Lyon.' }],
  ['Ce serait dur d\'exiger', 'd\'exiger', 'd\'exiger', { tag: 'verbe', word: 'exiger (qqch de qqn)', ipa: '/ɛɡ.zi.ʒe/', mean: 'to demand, to require', ex: 'Le patron exige beaucoup de ses employés.', exEn: 'The boss demands a lot from his staff.' }],
  ['besoin de soutien', 'soutien', 'soutien', { tag: 'nom masculin', word: 'le soutien', ipa: '/lə su.tjɛ̃/', mean: 'support', ex: 'Merci pour ton soutien pendant ces semaines difficiles.', exEn: 'Thanks for your support during these hard weeks.' }],
];
const BR = [];
for (const [s, a, b] of V) { F(s); BR.push([s, a, b]); }
fs.writeFileSync(dir + 'br.json', JSON.stringify(BR, null, 1));
fs.writeFileSync(dir + 'vocab.full.json', JSON.stringify(V.map(x => x[3]), null, 1));

const RED = '#c8553d', BLUE = '#2f4d7a', GREEN = '#4f7a4b';
const S = [
  // ---- 0–2 min: dense hook ----
  { c: [F('J\'ai failli mentir'), F('J\'ai hésité à mettre non')], place: 'papier', beats: [
    { c: F('J\'ai failli mentir'), w: 'J\'ai', do: 'form', head: 'Inscription — Atelier dessin', q: 'Avez-vous déjà pratiqué cette activité ?', y: 420,
      hover: [{ c: F('Il y avait une case'), w: 'case' }, { c: F('J\'ai hésité à mettre non'), w: 'hésité' }, { c: F('J\'ai hésité à mettre non'), w: 'non.' }], pick: 0 },
  ] },
  { c: [F('Tu avais disparu combien'), F('Avant même que j\'aie fini')], place: 'papier', beats: [
    { c: F('Tu avais disparu combien'), w: 'Tu', do: 'title', text: 'Disparu… combien de temps ?', y: 190, mark: 'Disparu' },
    { c: F('reconnaisse mon prénom'), w: 'prénom', do: 'draw', icon: 'x:e-wow', x: 480, y: 470, label: 'il reconnaît mon prénom' },
    { c: F('« Ah, vous revenez ! »'), w: 'Ah,', do: 'stamp', text: 'Vous revenez !', x: 1420, y: 470, color: GREEN },
    { c: F('Avant même que j\'aie fini'), w: 'formulaire.', do: 'write', text: 'avant la fin du formulaire', x: 1420, y: 680, size: 46, color: BLUE },
  ] },
  { c: [F('Bonjour à toutes'), F('de revenir à quelque chose qui nous plaît')], place: 'papier', beats: [
    { c: F('Bonjour à toutes'), w: 'Bonjour', do: 'title', text: 'Bienvenue sur The Cozy French', y: 190, mark: 'Cozy' },
    { c: F('de ce qu\'on aimerait reprendre'), w: 'reprendre', do: 'icons', y: 450, items: [{ icon: 'x:pencil', label: 'le dessin' }, { icon: 'sport', label: 'le sport', c: F('en deux mille vingt-sept'), w: 'deux' }, { icon: 'lecture', label: 'une langue', c: F('en deux mille vingt-sept'), w: 'vingt-sept.' }] },
    { c: F('Et de ce qui nous retient'), w: 'retient', do: 'write', text: 'Et ce qui nous retient…', x: 960, y: 690, size: 56, color: RED },
  ] },
  { c: [F('Prenez votre temps'), F('après une longue pause')], place: 'papier', beats: [
    { c: F('Prenez votre temps'), w: 'Prenez', do: 'clock', x: 480, y: 400, d: 3 },
    { c: F('Si une expression vous échappe'), w: 'restez', do: 'write', text: 'restez avec nous !', x: 480, y: 660, size: 52, color: BLUE },
    { c: F('vous pouvez vous abonner'), w: 'abonner', do: 'stamp', text: 'Abonnez-vous !', x: 1430, y: 340, color: RED },
    { c: F('après une longue pause'), w: 'pause', do: 'draw', icon: 'b:heart', x: 1430, y: 600, label: 'même après une longue pause' },
  ] },
  { c: [F('J\'avais vu une affiche'), F('qu\'il allait se souvenir de moi')], place: 'papier', beats: [
    { c: F('J\'avais vu une affiche'), w: 'affiche', do: 'note', text: 'Atelier dessin — janvier', x: 480, y: 380, rot: -3 },
    { c: F('J\'avais vu une affiche'), w: 'médiathèque', do: 'write', text: 'à la médiathèque', x: 480, y: 640, size: 52, color: BLUE },
    { c: F('qu\'il allait se souvenir de moi'), w: 'souvenir', do: 'dream', icon: 'x:e-sad', label: '« celui qui a arrêté »', x: 1500, y: 440 },
  ] },
  { c: [F('Non. J\'étais venu à quelques séances'), F('que je ne comprendrais plus rien')], place: 'papier', beats: [
    { c: F('Non. J\'étais venu à quelques séances'), w: 'séances', do: 'streak', title: 'Mes samedis à l\'atelier', y: 380, days: ['sam.', 'sam.', 'sam.', 'sam.', 'sam.'], counter: 'série',
      marks: [{ v: 'ok', c: F('Non. J\'étais venu à quelques séances'), w: 'quelques' }, { v: 'ok', c: F('Non. J\'étais venu à quelques séances'), w: 'séances' }, { v: 'x', text: 'une rencontre', c: F('Au début, j\'avais raté un samedi'), w: 'raté' }, { v: 'x', text: 'absent aussi', c: F('Le suivant, j\'étais absent'), w: 'absent' }, { v: 'x', c: F('que le groupe avait dû avancer'), w: 'avancer' }] },
    { c: F('que je ne comprendrais plus rien'), w: 'comprendrais', do: 'stamp', text: 'trop tard ?', x: 960, y: 690, color: RED },
  ] },
  { c: [F('Dans ma tête,'), F('Sans explication, pas toujours')], place: 'papier', beats: [
    { c: F('Dans ma tête,'), w: 'tête', do: 'dream', icons: ['x:e-star', 'x:e-cool', 'x:e-happy'], label: 'des visages parfaits', x: 520, y: 400 },
    { c: F('je savais à peine faire une tasse'), w: 'savais', do: 'easel', x: 1400, y: 420, strokes: [{ c: F('je savais à peine faire une tasse'), w: 'peine' }, { c: F('je savais à peine faire une tasse'), w: 'tasse.' }], caption: 'tasse ?', captionAt: { c: F('Ça se reconnaissait, ta tasse'), w: 'reconnaissait' } },
  ] },
  // ---- after 2 min ----
  { c: [F('Oui. Je préparais déjà'), F('Lui voulait savoir dans quel groupe')], place: 'papier', beats: [
    { c: F('Oui. Je préparais déjà'), w: 'préparais', do: 'excuse', head: 'Mon explication', who: 'l\'intervenant', lines: [{ text: 'mon absence, parce que…', c: F('une explication assez longue'), w: 'explication' }, { text: 'mon travail…', c: F('avec mon travail, les week-ends'), w: 'travail,' }, { text: 'les week-ends chargés…', c: F('avec mon travail, les week-ends'), w: 'chargés' }, { text: 'toute mon année…', c: F('Et le monsieur m\'a simplement dit'), w: 'monsieur' }],
      reply: { text: 'Le matin ou l\'après-midi ?', c: F('Puis il m\'a demandé si je préférais'), w: 'préférais' }, endText: 'C\'est tout.', endAt: { c: F('C\'est tout.'), w: 'tout.' } },
  ] },
  { c: [F('J\'avais décidé d\'y aller avant le travail'), F('sans vraiment l\'essayer')], place: 'papier', beats: [
    { c: F('J\'avais décidé d\'y aller avant le travail'), w: 'J\'avais', do: 'slots', head: 'Piscine municipale', icon: 'sport', y: 420, x: 1555, width: 620,
      items: [{ text: 'avant le travail', c: F('J\'avais décidé d\'y aller avant le travail'), w: 'avant', v: 'x', mark: { c: F('Puis un matin, j\'avais mal dormi'), w: 'mal' } },
        { text: 'jeudi soir', c: F('Si. Le jeudi soir.'), w: 'jeudi', v: '?', mark: { c: F('J\'avais écarté cette option'), w: 'écarté' } }],
      endText: 'jamais essayé !', endAt: { c: F('sans vraiment l\'essayer'), w: 'essayer.' } },
  ] },
  { c: [F('Probablement savoir que je pouvais revenir'), F('de réparation avant de pouvoir revenir')], place: 'papier', beats: [
    { c: F('Probablement savoir que je pouvais revenir'), w: 'revenir', do: 'load', title: 'Avant de pouvoir revenir…', meter: 'mes devoirs', y: 420,
      items: [{ text: 'dessiner deux heures', c: F('pendant deux heures'), w: 'heures' }, { text: 'ne pas être le moins bon', c: F('pour ne pas être le moins bon'), w: 'moins' }, { text: 'des devoirs', c: F('Tu t\'étais ajouté des devoirs'), w: 'devoirs' }, { text: 'je repousse…', c: F('je repoussais encore'), w: 'repoussais' }, { text: 'tout un programme', c: F('J\'avais tout un programme'), w: 'programme' }] },
  ] },
  { c: [F('Peut-être d\'un moment précis'), F('je peux rester longtemps dans ce plus tard')], place: 'papier', beats: [
    { c: F('Peut-être d\'un moment précis'), w: 'moment', do: 'later', title: 'Une pause… ou « plus tard » ?', pause: '« Je ne peux pas samedi »', back: 'la semaine prochaine', pauseAt: { c: F('Dire « je ne peux pas samedi'), w: 'samedi' }, backAt: { c: F('je reviens la semaine prochaine'), w: 'reviens' }, laterAt: { c: F('Si je dis juste « plus tard »'), w: 'tard' } },
  ] },
  { c: [F('Oui. Mais j\'aime aussi les grands débuts'), F('il est trop tard.')], place: 'papier', beats: [
    { c: F('Oui. Mais j\'aime aussi les grands débuts'), w: 'débuts', do: 'yearbar', title: 'Mon année 2027', y: 440,
      marks: [{ text: 'le premier janvier', m: 0, c: F('J\'aime le premier janvier'), w: 'premier' }, { text: 'le 2 janvier : rien ?', m: .3, c: F('que si je ne fais rien le deux janvier'), w: 'rien' }, { text: 'je commence le 18 !', m: .58, c: F('Et si tu commences le dix-huit'), w: 'dix-huit' }],
      spans: [{ from: 0, to: .25, text: 'la première semaine', c: F('que la première semaine'), w: 'semaine' }, { from: 0, to: 12, text: 'toute l\'année', c: F('de toute l\'année.'), w: 'l\'année.' }] },
  ] },
  { c: [F('Quand je pense à un nouveau départ'), F('je pourrais enfin reprendre plein de choses')], place: 'papier', beats: [
    { c: F('Quand je pense à un nouveau départ'), w: 'départ', do: 'title', text: 'Redevenir celui que j\'étais ?', y: 190, mark: 'Redevenir' },
    { c: F('Quand j\'avais moins de responsabilités'), w: 'responsabilités', do: 'vs', left: { icon: 'x:e-cool', label: 'avant : « oui, demain ! »' }, right: { icon: 'x:calendar', label: 'aujourd\'hui : l\'agenda' }, mid: '≠' },
    { c: F('que si je retrouvais cette énergie'), w: 'énergie', do: 'battery', from: 100, to: 100, x: 960, y: 680, d: 2, label: 'cette énergie-là ?' },
  ] },
  { c: [F('Tu me montreras un dessin'), F('On peut commencer comme ça')], place: 'papier', beats: [
    { c: F('Tu me montreras un dessin'), w: 'montreras', do: 'easel', strokes: [{ c: F('Tu me montreras un dessin'), w: 'dessin' }, { c: F('après ta première séance'), w: 'séance' }], caption: 'c\'est une tasse !', captionAt: { c: F('ce que c\'est avant de donner ton avis'), w: 'c\'est' } },
  ] },
];
fs.writeFileSync(dir + 'stories.json', JSON.stringify(S, null, 1));
