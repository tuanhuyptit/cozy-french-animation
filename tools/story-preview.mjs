// Try story cutaways (episode.json "stories", engine in cozy-ep01/tools/story.mjs) on a real stretch of an episode
// without building the whole 20 minutes: cuts the voice + chunks, builds with the real cozy-ep01/tools/build.mjs.
//
// Usage (repo root):
//   node tools/story-preview.mjs [preset] [--snapshot] [--preview]
//   --scene=<name> = draw the desk in another scene (try a new background)
//   presets: force (force mentale kit, ep37) · pensees (pensées kit, ep35) · silence (silence kit, ep36) · sante (habitudes saines kit, ep34) · maison (maison kit, ep32) · intro (ep17 first 2 min, the "hook" density) · guitar (ep17 Mathieu's guitar story) · kit (feelings & games beats, ep26 kit) · day (a day of feelings beats, ep27 kit) · calm (calm kit beats, ep29) · gaze (regard des autres kit, ep30)
// Chunk numbers in the presets are the episode's own (as in its episode.json); the tool shifts them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = path.join(REPO, 'cozy-ep01'), DIR = path.join(REPO, 'story-preview');
const args = process.argv.slice(2), flag = k => args.includes('--' + k);

const PRESETS = {
  intro: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, w: 'Bienvenue', do: 'title', text: 'The Cozy French', sub: 'votre petit rendez-vous du français', y: 300, mark: 'Cozy' },
      { c: 4, w: 'conversations', do: 'icons', y: 620, items: [{ icon: 'amis', label: 'conversations', c: 4, w: 'conversations' }, { icon: 'cafe', label: 'chaleureuses', c: 5, w: 'chaleureuses' }] },
    ] },
    { c: [10, 13], place: 'papier', beats: [
      { c: 10, w: 'maison', do: 'draw', id: 'd1', icon: 'x:home', x: 480, y: 360, size: 220, label: 'à la maison' },
      { c: 11, w: 'transports', do: 'draw', id: 'd2', icon: 'voiture', x: 960, y: 360, size: 300, label: 'dans les transports' },
      { c: 12, w: 'café', do: 'draw', id: 'd3', icon: 'cafe', x: 1440, y: 360, size: 300, label: 'votre café' },
      { c: 13, w: 'installez', do: 'write', text: 'Installez-vous confortablement…', x: 960, y: 640, size: 84, color: '#b8552a' },
    ] },
    { c: [19, 20], place: 'chambre', cast: [{ id: 'm', who: 'mat', x: 760 }], beats: [
      { c: 19, w: 'lundi', do: 'calendar', labels: ['LUN', 'MAR', 'MER', 'JEU', 'VEN'], d: 2.4, x: 1650, y: 330 },
      { c: 19, w: 'lundi', do: 'face', on: 'm', face: 'star' }, { c: 19, w: 'lundi', do: 'bob', on: 'm', d: 2.6 },
      { c: 19, w: 'discipliné', do: 'stamp', text: 'Discipliné !', x: 1150, y: 260, color: '#6f8e6b' },
      { c: 20, w: 'vendredi', do: 'circle', x: 1650, y: 335, rx: 120, ry: 110 },
      { c: 20, w: 'vendredi', do: 'face', on: 'm', face: 'tired' }, { c: 20, w: 'vendredi', do: 'droop', on: 'm' }, { c: 20, w: 'vendredi', do: 'zzz', on: 'm', d: 2.5 },
    ] },
    { c: [23, 27], place: 'papier', beats: [
      { c: 23, do: 'list', title: 'Le lundi, je veux…', x: 680, y: 400, items: [
        { text: 'travailler efficacement', icon: 'travail', c: 24, w: 'travailler' }, { text: 'faire du sport', icon: 'sport', c: 24, w: 'sport' },
        { text: 'lire davantage', icon: 'lecture', c: 25, w: 'lire' }, { text: 'prendre soin de moi', icon: 'sante', c: 25, w: 'soin' }] },
      { c: 26, w: 'jours', do: 'arrow', from: [1090, 330], to: [1300, 380], bend: -.25 },
      { c: 26, w: 'jours', do: 'battery', from: 100, to: 6, d: 3.4, x: 1500, y: 380, label: "l'enthousiasme" },
      { c: 27, w: 'disparaître', do: 'draw', icon: 'x:e-tired', x: 1500, y: 600, size: 140 },
    ] },
    { c: [37, 48], place: 'bureau', cast: [{ id: 'm', who: 'mat', x: 640 }], beats: [
      { c: 37, w: 'Depuis', do: 'flap', title: 'À FAIRE', lines: ['RANGER', '2 SEMAINES'], x: 1500, y: 230, until: { c: 39 } },
      { c: 38, w: 'documents', do: 'pile', n: 8, d: 3.2, x: 1380, y: 600 },
      { c: 40, w: 'soir', do: 'sky', d: 3, n: 3 },
      { c: 41, w: 'rentre', do: 'face', on: 'm', face: 'tired' },
      { c: 42, w: 'petite', do: 'whisper', on: 'm', text: '« Tu as travaillé toute la journée… »', until: { c: 44 } },
      { c: 44, do: 'whisper', on: 'm', text: '« Fais ça demain. »', until: { c: 45 } },
      { c: 45, w: 'demain', do: 'face', on: 'm', face: 'wow' },
      { c: 45, w: 'demain', do: 'pile', n: 5, d: 1.4, x: 1380, y: 472 },
      { c: 47, w: 'argument', do: 'dream', icons: ['sommeil', 'telephone'], label: 'un nouvel argument !', x: 1250, y: 260 },
      { c: 48, w: 'créative', do: 'face', on: 'm', face: 'sad' },
    ] },
    { c: [51, 59], place: 'papier', beats: [
      { c: 51, w: 'discipline', do: 'title', text: 'La discipline mentale', y: 260, id: 't', mark: 'mentale' },
      { c: 53, w: 'habitudes', do: 'icons', y: 580, id: 'i', items: [{ icon: 'b:calendar', label: 'nos habitudes', c: 53, w: 'habitudes' }, { icon: 'b:search', label: 'notre attention', c: 54, w: 'attention' }, { icon: 'b:question', label: 'nos décisions', c: 54, w: 'décisions' }] },
      { c: 57, w: 'travailler', do: 'hide', ids: ['i'] },
      { c: 57, w: 'travailler', do: 'text', text: 'travailler sans arrêt ?', y: 480, size: 60 },
      { c: 58, w: 'machines', do: 'text', text: 'devenir des machines ?', y: 570, size: 60 },
      { c: 59, w: 'Absolument', do: 'stamp', text: 'Absolument pas !', x: 960, y: 690 },
    ] },
  ], drop: [12, 24] },   // chunks whose illustration bubble falls inside a story
  // the feelings & games kit (ep26) on neutral ep17 audio — layout check only
  kit: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'cards', y: 400, pick: 1, items: [{ text: 'Action', sub: 'un petit défi' }, { text: 'Vérité', sub: 'une question' }] } ] },
    { c: [8, 13], place: 'papier', beats: [
      { c: 8, do: 'meter', title: 'Mon stress', low: 'calme', high: 'à bout', x: 560, y: 400, steps: [{ v: 20, text: 'ça va' }, { v: 60, c: 10, text: 'un peu tendue' }, { v: 95, c: 12, text: 'à bout !' }] },
      { c: 9, do: 'notif', x: 1430, y: 420, app: 'Mail', title: 'Autorisation photo', text: "C'est bon pour la photo !", time: '15:00', buzz: 2 } ] },
    { c: [19, 22], place: 'papier', beats: [
      { c: 19, do: 'announce', title: 'Gare du petit-déjeuner', y: 360, lines: ['Les tartines de huit heures', 'arrivent avec un léger retard.', 'Merci de votre patience.'] } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'status', title: 'Info trafic · Nantes', y: 400, items: [{ line: 'M', text: 'la ligne du marché', state: 'ok' }, { line: 'A', text: 'vers mes amis', state: 'slow', label: '⚠ 3 heures' }, { line: 'B', text: 'cartons → bouilloire', state: 'stop' }] } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'voice', who: 'Léa', dur: '0:12', x: 960, y: 300, d: 4, text: 'Je me sens un peu seule ce soir.' },
      { c: 40, do: 'voice', me: true, who: 'Mon amie', dur: '1:02', x: 1000, y: 620, d: 4 } ] },
    { c: [45, 50], place: 'papier', beats: [
      { c: 45, do: 'mixed', title: 'Doux-amer', y: 360, left: { label: 'heureux' }, right: { label: 'un peu triste' } } ] },
    { c: [53, 58], place: 'papier', beats: [
      { c: 53, do: 'karaoke', y: 400, lines: [{ text: 'Ces six chaises', c: 53 }, { text: 'sont chez Serge.', c: 55 }, { text: 'Ces six chaises sont chez Serge.', c: 57 }] } ] },
  ], drop: [12, 24] },
  // the "a day of feelings" kit (ep27) on neutral ep17 audio — layout check only
  day: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'pocket', x: 560, label: 'le petit mot', checks: [{}, { c: 3 }, { c: 4 }] },
      { c: 2, do: 'letter', x: 1340, y: 400, width: 640, to: 'Chère amie,', lines: ['Je suis heureuse pour toi.', 'Tu vas me manquer.'], sign: 'Léa' } ] },
    { c: [8, 13], place: 'papier', beats: [
      { c: 8, do: 'moodline', title: 'Ma journée', y: 380, low: 'pas terrible', high: 'super', points: [{ label: '7h', v: 70, text: 'j\'ai hâte' }, { label: '11h', v: 35 }, { label: '12h', v: 15, text: 'dépassée', c: 10 }, { label: '14h', v: 60, c: 11 }, { label: '19h', v: 80, text: 'soulagée', c: 12 }] } ] },
    { c: [19, 22], place: 'papier', beats: [
      { c: 19, do: 'unveil', icon: 'k:bolpenche', cover: 'cloche', label: 'mon premier bol', revealAt: { c: 21 }, x: 620 },
      { c: 19, do: 'vs', x: 1350, y: 380, left: { icon: 'k:chaussure', label: 'ville' }, right: { icon: 'k:basket', label: 'basket', c: 20 } } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'swarm', center: { icon: 'x:laptop', label: 'moi' }, title: 'Dans l\'ordre :', orderAt: { c: 28 }, items: [{ icon: 'x:mail', text: 'un lien' }, { icon: 'k:dossier', text: 'des pièces jointes' }, { icon: 'k:cle', text: 'une clé « finale »' }, { icon: 'x:question', text: 'des questions' }, { icon: 'k:photo', text: 'les photos' }] } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'window', lit: [1, 2], litAt: { c: 39 }, msg: { text: 'Je suis en bas !', c: 38 }, label: 'la cuisine', y: 420 } ] },
    { c: [45, 50], place: 'papier', beats: [
      { c: 45, do: 'call', who: 'Mamie', x: 330, acceptAt: { c: 47 }, color: '#8fae8b' },
      { c: 46, do: 'tug', x: 1180, y: 380, width: 600, title: 'Partagé', left: { label: 'déçu', icon: 'x:e-sad' }, right: { label: 'fier', icon: 'x:e-star' }, steps: [{ v: -.7, c: 47 }, { v: .6, c: 49 }] } ] },
  ], drop: [12, 24] },
  calm: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'wall', ballLabel: 'une remarque', wallLabel: 'la réaction', label: 'Le mur a disparu !', bounces: 2, vanishAt: { c: 4 } } ] },
    { c: [8, 13], place: 'papier', beats: [
      { c: 8, do: 'glass', x: 560, label: 'L\'eau bouge… et reste dans le verre.', pushes: [{ c: 9 }, { c: 11, s: 1.4 }] },
      { c: 8, do: 'breathe', x: 1380, y: 400, title: 'Une respiration', size: 320, label: 'avant de répondre' } ] },
    { c: [19, 22], place: 'papier', beats: [
      { c: 19, do: 'roots', x: 620, label: 'par beau temps', rootLabel: 'ce qui tient', windAt: { c: 20 } },
      { c: 19, do: 'pause', x: 1360, y: 380, width: 640, text: 'une seconde…', after: 'Je vais le dire autrement.', pauseAt: { c: 20 }, playAt: { c: 22 } } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'noise', title: 'Tout le monde parle en même temps', items: ['C\'est les vis !', 'Laisse, je fais !', 'Non, tourne-la !', 'Elle hésite…'], calm: { text: 'Le pied est monté à l\'envers.', c: 28 } } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'lid', title: 'Garder tout pour soi', steps: [{ text: '« Oui, ça va. »' }, { text: 'une tâche de plus', c: 39 }, { text: 'encore une…', c: 40 }], popAt: { c: 41 }, popText: 'le placard !' } ] },
    { c: [45, 50], place: 'papier', beats: [
      { c: 45, do: 'draw', icon: 'k:table', x: 300, y: 300, size: 220, label: 'table' }, { c: 45, do: 'draw', icon: 'k:vis', x: 560, y: 300, size: 220, label: 'vis' },
      { c: 46, do: 'draw', icon: 'k:placard', x: 820, y: 300, size: 220, label: 'placard' }, { c: 46, do: 'draw', icon: 'k:soupe', x: 1080, y: 300, size: 220, label: 'soupe' },
      { c: 47, do: 'draw', icon: 'k:bus', x: 1340, y: 300, size: 220, label: 'bus' }, { c: 47, do: 'draw', icon: 'k:verre', x: 1600, y: 300, size: 220, label: 'verre' },
      { c: 48, do: 'draw', icon: 'k:agenda', x: 430, y: 600, size: 220, label: 'agenda' }, { c: 48, do: 'draw', icon: 'k:fromage', x: 760, y: 600, size: 220, label: 'fromage' },
      { c: 49, do: 'draw', icon: 'k:balle', x: 1090, y: 600, size: 220, label: 'balle' }, { c: 49, do: 'draw', icon: 'k:recu', x: 1420, y: 600, size: 220, label: 'reçu' } ] },
  ], drop: [12, 24] },
  discipline: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'habitloop', title: 'La boucle de l\'habitude', cue: { text: 'les clés tombent', icon: 'x:home' }, routine: { text: 'des vidéos', icon: 'telephone', c: 2 }, reward: { text: 'un peu de calme', icon: 'x:e-happy', c: 3 }, swap: { text: 'un petit tour', icon: 'nature', c: 4 }, label: 'même signal, même récompense' } ] },
    { c: [8, 13], place: 'papier', beats: [
      { c: 8, do: 'streak', title: 'Ma guitare', marks: [{ v: 'ok', text: 'trois minutes' }, { v: 'ok', c: 9 }, { v: 'x', c: 10, text: 'je rattraperai samedi…' }, { v: 'rest', c: 11 }, { v: 'ok', c: 12, text: 'je reprends' }, { v: 'ok', c: 13 }], label: 'on revient' } ] },
    { c: [19, 23], place: 'papier', beats: [
      { c: 19, do: 'growth', title: 'Un pour cent', flat: 'sans rien changer', steps: [{ c: 19, text: 'mardi : les chaussures' }, { c: 20, text: 'mercredi : le square' }, { c: 21 }, { c: 22, text: 'jeudi : encore' }, { c: 23 }], end: 'un peu mieux' } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'sprout', title: 'La régularité', steps: [{ c: 25, text: 'lundi' }, { c: 26, text: 'mardi' }, { c: 27, text: 'mercredi' }], label: 'petit à petit' },
    ] },
    { c: [31, 34], place: 'papier', beats: [
      { c: 31, do: 'handoff', title: 'Le Mathieu du soir…', item: { icon: 'k:cle', label: 'la clé de la cave' }, handAt: { c: 32 }, thanksAt: { c: 33 }, label: 'quel cadeau !' } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'focus', title: 'Ma semaine', items: [{ text: 'l\'album photo' }, { text: 'le vélo', keep: true, icon: 'sport' }, { text: 'le tabouret', c: 38 }, { text: 'la cuisine de ma sœur', keep: true, c: 38 }, { text: 'trois tutos', c: 39 }], sortAt: { c: 41 }, label: 'deux choses, pas plus' } ] },
  ], drop: [12, 24] },
  silence: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'gap', title: 'Le blanc', say: 'Voici mon texte pour la campagne.', fills: [{ text: 'ou alors…', c: 2 }, { text: 'un autre titre ?', c: 2 }, { text: '« Ensemble, autrement »', c: 3 }], waitAt: { c: 4 }, reply: { text: 'Garde le titre.', who: 'ma collègue', c: 5 } } ] },
    { c: [8, 12], place: 'papier', beats: [
      { c: 8, do: 'shield', title: 'Ma soirée', items: ['avec quoi ?', { text: 'jusqu\'à quelle heure ?', c: 9 }, { text: 'pourquoi ?', c: 11 }, { text: 'et demain ?', c: 12 }], raiseAt: { c: 10 }, label: 'Ce soir, je ne suis pas disponible.' } ] },
    { c: [19, 23], place: 'papier', beats: [
      { c: 19, do: 'fire', title: 'Une petite dispute', logs: ['« toujours »', { text: 'Pour information…', c: 20 }, { text: 'réponse', c: 21 }], outAt: { c: 22 }, outText: 'une bûche de moins…' } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'seedling', title: 'Un projet tout neuf', steps: ['un croquis', { text: 'la tasse', c: 26 }, { text: 'la cuillère', c: 27 }], showAt: { c: 28 }, showText: 'le citron !' } ] },
    { c: [31, 35], place: 'papier', beats: [
      { c: 31, do: 'hum', source: 'le frigo', stopAt: { c: 32 }, quiet: 'silence…', after: [{ text: 'la pluie', icon: 'pluie', c: 33 }, { text: 'une gorgée', icon: 'cafe', c: 34 }] } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'draft', to: 'Dîner samedi 🧀', msgs: [{ who: 'Julien', text: 'Mathieu répond toujours après trois jours…' }], text: 'Pour information, j\'avais confirmé l\'heure la veille.', saveAt: { c: 40 }, reply: { who: 'Inès', text: 'Qui apporte le pain ?', c: 41 } } ] },
  ], drop: [12, 24] },
  force: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'remote', title: 'La télécommande', holder: 'un collègue', channels: [{ text: 'bonne journée', icon: 'soleil' }, { text: '« un peu brouillon »', icon: 'pluie', c: 2 }, { text: 'journée ratée', icon: 'x:e-sad', c: 3 }], takeAt: { c: 4 }, mine: { text: 'deux chiffres à légender', icon: 'travail' }, label: 'garde la télécommande' } ] },
    { c: [8, 12], place: 'papier', beats: [
      { c: 8, do: 'honk', title: 'Dans les bouchons', honks: ['il klaxonne', { text: 'je râle', c: 9 }, { text: 'encore !', c: 10 }], letAt: { c: 11 }, exit: 'ma marge de manœuvre' } ] },
    { c: [15, 19], place: 'papier', beats: [
      { c: 15, do: 'pie', title: 'Une seule pizza ?', slices: ['mon ami', { text: 'une collègue', c: 16 }, { text: 'ma cousine', c: 17 }], moreAt: { c: 18 }, moreText: 'il reste de la place à table' } ] },
    { c: [22, 26], place: 'papier', beats: [
      { c: 22, do: 'seats', title: 'Dire oui à tout', chairs: 6, guests: ['le canapé', { text: 'le dîner', c: 23 }, { text: 'les cartons', c: 23 }, { text: 'un café', c: 24 }], keepAt: { c: 25 }, keepText: 'moi', label: 'garde une chaise pour toi' } ] },
    { c: [29, 33], place: 'papier', beats: [
      { c: 29, do: 'detour', title: 'Un détour', goal: 'le poste', blockAt: { c: 30 }, block: 'refus', signs: [{ text: 'un retour', c: 31 }, { text: 'trois exemples', c: 32 }], endText: 'la route continue' } ] },
    { c: [36, 40], place: 'papier', beats: [
      { c: 36, do: 'oven', title: 'Le gâteau', items: [{ text: 'un manuel', icon: 'lecture' }, { text: 'une appli', icon: 'x:smartphone', c: 37 }, { text: 'un beau carnet', icon: 'k:carnet', c: 37 }], bakeAt: { c: 38 }, waitText: 'du temps au four…', doneAt: { c: 40 } } ] },
    { c: [43, 47], place: 'papier', beats: [
      { c: 43, do: 'steer', title: 'Qui tient le volant ?', riders: ['la tristesse', { text: 'la jalousie', face: 'x:e-angry', c: 44 }, { text: 'la frustration', face: 'x:e-tired', c: 45 }], song: { text: 'elle choisit une chanson', c: 46 }, label: 'les mains sur le volant' } ] },
    { c: [50, 54], place: 'papier', beats: [
      { c: 50, do: 'tent', title: 'Ne pas planter sa tente', steps: ['pourquoi moi ?', { text: 'toujours moi…', c: 51 }, { text: 'c\'est injuste', c: 52 }], leaveAt: { c: 53 }, leaveText: 'triste un après-midi, pas plus' } ] },
  ], drop: [12, 24] },
  // stress kit (ep47): spiral · shrink · load — on ep17's audio
  stress: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 6], place: 'papier', beats: [
      { c: 1, do: 'spiral', title: 'Le stress du stress', steps: ['je rougis', { text: 'je m’en rends compte', c: 2 }, { text: 'j’ai honte', c: 3 }, { text: 'je rougis encore plus', c: 4 }], label: 'une deuxième difficulté' } ] },
    { c: [9, 16], place: 'papier', beats: [
      { c: 9, do: 'shrink', title: 'Un film complet', items: ['la salle vide', { text: 'pas de chaises', c: 10 }, { text: 'l’événement annulé', c: 11 }, { text: 'la honte…', c: 12 }], ask: { text: '« Qu’est-ce qui manque ? »', c: 13 }, real: { text: 'un code', icon: 'k:placard', c: 14 }, realLabel: 'quatre chiffres' } ] },
    { c: [25, 32], place: 'papier', beats: [
      { c: 25, do: 'load', title: 'Ce qu’elle devait porter', items: ['le travail', { text: 'son père', c: 26 }, { text: 'les messages', c: 27 }, { text: 'les rendez-vous', c: 28 }], shareAt: { c: 30 }, share: [{ text: 'sa famille', icon: 'famille' }, { text: 'ses proches', icon: 'amis' }], endText: 'les tâches réparties ✓' } ] },
  ], drop: [12, 24] },
  // lock-in kit (ep58): crossing · sidequest · rummage · reschedule · recorder — on ep17's audio
  lockin: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'crossing', title: 'Traverser la rue', from: { text: 'le café', icon: 'cafe' }, to: { text: 'la fleuriste', icon: 'k:jardin' }, hesitate: ['un deuxième café…', { text: 'pas maintenant', c: 2 }], crossAt: { c: 4 }, crossText: 'j\'y vais ✓' } ] },
    { c: [8, 14], place: 'papier', beats: [
      { c: 8, do: 'sidequest', title: 'Partir dans tous les sens', goal: { text: 'enregistrer le quartier', icon: 'musique' }, steps: [{ text: 'bleue ou verte ?', time: '9 h 10' }, { text: 'il manque un accent', c: 9, time: '9 h 40' }, { text: 'je refais l\'affiche', c: 10, time: '10 h 30' }, { text: 'et l\'autre aussi', c: 11, time: '11 h 20' }], lookAt: { c: 13 }, lookText: 'presque midi !' } ] },
    { c: [18, 24], place: 'papier', beats: [
      { c: 18, do: 'rummage', title: 'Au gymnase', items: [{ text: 'ma gourde', icon: 'k:gourde' }, { text: 'une chaussette', icon: 'k:chaussette', c: 19 }, { text: 'mes clés', icon: 'k:clef', c: 20 }], invite: { text: '« Tu viens ? Il nous manque quelqu\'un. »', c: 22 }, inviteText: 'j\'ai une place ✓' } ] },
    { c: [27, 33], place: 'papier', beats: [
      { c: 27, do: 'reschedule', title: 'Le mercredi… de préférence', item: 'la mission', itemSub: '9 h – 12 h', note: 'de préférence ?', noteAt: { c: 28 }, moveAt: { c: 30 }, keep: { text: 'mon projet', icon: 'musique' } } ] },
    { c: [38, 46], place: 'papier', beats: [
      { c: 38, do: 'recorder', title: 'Les bruits du quartier', sounds: [{ text: 'le rideau en métal', icon: 'b:question' }, { text: 'les caisses', icon: 'courses', c: 40 }, { text: 'le sécateur', icon: 'k:jardin', c: 43 }] } ] },
  ], drop: Array.from({ length: 65 }, (_, i) => i) },
  // « s'en faire moins » kit (ep66): souvenir · remarque · grille · girouette · fanfare · dehors · regards — on ep17's audio
  moinssoucis: { ep: 'cozy-ep17', c: [0, 60], stories: [
    { c: [1, 8], place: 'papier', beats: [{ c: 1, do: 'souvenir', left: { name: 'Mathieu', icon: 'k:tarte', text: 'cette phrase…' }, right: { name: 'Léa', icon: 'k:moustique', text: 'les moustiques' }, monthsAt: { c: 3 }, fadeAt: { c: 4 }, replays: [{ c: 4 }, { c: 5 }, { c: 7 }] }] },
    { c: [10, 16], place: 'papier', beats: [{ c: 10, do: 'remarque', icon: 'k:vase', remark: '« Qu’est-ce que c’est laid ! »', by: 'une inconnue', remarkAt: { c: 11 }, flaws: [{ text: 'de travers', c: 12 }, { text: 'orange', c: 13 }], backAt: { c: 15 }, backText: 'moi, je l’adore' }] },
    { c: [18, 23], place: 'papier', beats: [{ c: 18, do: 'grille', fewAt: { c: 19 }, allAt: { c: 21 } }] },
    { c: [25, 31], place: 'papier', beats: [{ c: 25, do: 'girouette', winds: [{ text: 'Des fruits de mer ?', c: 26 }, { text: 'Une pizzeria ?', c: 28 }], stopAt: { c: 30 }, stopText: 'des moules-frites !' }] },
    { c: [33, 39], place: 'papier', beats: [{ c: 33, do: 'fanfare', stopAt: { c: 36 }, soloAt: { c: 37 }, name: 'Bernard' }] },
    { c: [41, 48], place: 'papier', beats: [{ c: 41, do: 'dehors', passes: [{ c: 42 }, { c: 43 }], countAt: { c: 45 }, joinAt: { c: 47 } }] },
    { c: [50, 57], place: 'papier', beats: [{ c: 50, do: 'regards', left: { icon: 'x:clock', text: 'ta montre', think: 'Est-ce que je l’ennuie ?', c: 51 }, right: { icon: 'x:microphone', text: 'le voyant rouge', think: 'Est-ce que ça enregistre ?', blink: true, c: 53 }, missText: 'Personne ne juge personne.' }] },
  ], drop: Array.from({ length: 61 }, (_, i) => i) },
  // « la vie est simple » kit (ep64): ponctu · raccompagne · memebruit · descente · rayon · creneau — on ep17's audio
  simple: { ep: 'cozy-ep17', c: [0, 48], stories: [
    { c: [1, 7], place: 'papier', beats: [{ c: 1, do: 'ponctu', text: 'Pas de problème', tries: [{ mark: '.', says: 'j’ai un problème', face: 'x:e-angry', c: 2 }, { mark: '!', says: 'beaucoup trop content', face: 'x:e-joy', c: 4 }, { mark: '', says: 'un peu froid…', face: 'x:e-neutral', c: 5 }], sendAt: { c: 7 } }] },
    { c: [9, 15], place: 'papier', beats: [{ c: 9, do: 'raccompagne', trips: [{ c: 10 }, { c: 12 }, { c: 14, text: 'et on repart !' }], courier: [{ c: 10 }, { c: 12 }, { c: 14 }] }] },
    { c: [17, 22], place: 'papier', beats: [{ c: 17, do: 'memebruit', left: { icon: 'k:congelateur', label: 'un congélateur' }, right: { icon: 'k:papa', label: 'leur père', c: 19 }, sound: 'rrrr…', eqAt: { c: 21 } }] },
    { c: [24, 31], place: 'papier', beats: [{ c: 24, do: 'descente', goAt: { c: 26 }, crashAt: { c: 28 }, crashText: 'BADABOUM !', scarAt: { c: 30 } }] },
    { c: [33, 38], place: 'papier', beats: [{ c: 33, do: 'rayon', items: [{ icon: 'k:cafetiere', price: '39 €', name: 'elle fait du café', stars: 2 }, { icon: 'k:cafetiere2', price: '45 €', name: 'avec un petit écran', stars: 4 }], hesitate: [{ c: 35 }, { c: 36 }], pick: 0, pickAt: { c: 37 }, pickText: 'trois semaines !' }] },
    { c: [40, 46], place: 'papier', beats: [{ c: 40, do: 'creneau', tries: [{ c: 41 }, { c: 42 }, { c: 43, text: 'ça va rentrer…' }], giveUpAt: { c: 45 } }] },
  ], drop: Array.from({ length: 49 }, (_, i) => i) },
  // « moins, mais mieux » kit (ep62): rame · enface · defile · moitie · vases · housse · plateau — on ep17's audio
  moins: { ep: 'cozy-ep17', c: [0, 56], stories: [
    { c: [1, 7], place: 'papier', beats: [{ c: 1, do: 'rame', panel: '4 min', song: true, sitAt: { c: 1, w: 1 }, trains: [{ c: 2 }, { c: 5, text: 'et je regarde ma montre' }] }] },
    { c: [9, 15], place: 'papier', beats: [{ c: 9, do: 'enface', left: { name: 'Léa', text: 'Il a raté son métro.', c: 10 }, right: { name: 'Mathieu', text: 'Elle est déjà partie.', c: 11 }, distAt: { c: 12 }, meetAt: { c: 14 }, meetText: 'on se donne une deuxième chance ?' }] },
    { c: [17, 22], place: 'papier', beats: [{ c: 17, do: 'defile', driver: 'Mamie', bandAt: { c: 19 }, distAt: { c: 21 } }] },
    { c: [24, 31], place: 'papier', beats: [{ c: 24, do: 'moitie', who: 'Mamie', line: ['J’ai croisé une dame', 'à la pharmacie,', 'une histoire', 'de voiture…', 'je lui ai dit oui.'], tasks: [{ text: 'les couverts', icon: 'k:cuillere', c: 25 }, { text: 'le saladier', icon: 'k:saladier', c: 27 }], stopAt: { c: 30 } }] },
    { c: [33, 38], place: 'papier', beats: [{ c: 33, do: 'vases', left: { name: 'toi', v: 60 }, right: { name: 'les autres', v: 30 }, steps: [{ l: 20, r: 80, text: 'qui va faire le reste ?', c: 35 }] }] },
    { c: [40, 46], place: 'papier', beats: [{ c: 40, do: 'housse', text: 'pour la fête', lateText: 'une heure du matin…', lateAt: { c: 42 }, wearAt: { c: 44 }, wearText: 'elle l’a mise !' }] },
    { c: [48, 53], place: 'papier', beats: [{ c: 48, do: 'plateau', n: 37, bad: 12, badAt: { c: 51 }, badText: '12 ne ferment pas…', goal: 'pour 120 personnes' }] },
  ], drop: Array.from({ length: 57 }, (_, i) => i) },
  // « tenir un journal » kit (ep63): journal · tabouret · relecture · gobelet · polar · relais · enveloppe · stylo · comte — on ep17's audio
  journal: { ep: 'cozy-ep17', c: [0, 62], stories: [
    { c: [1, 8], place: 'papier', beats: [{ c: 1, do: 'journal', date: 'Jeudi', lines: ['Aujourd’hui, je suis allé travailler.', 'J’ai mangé des pâtes.'], right: '(vide)', addDate: 'Aujourd’hui', adds: ['J’aurais bien aimé un merci.'], gapAt: { c: 7 } }] },
    { c: [10, 17], place: 'papier', beats: [{ c: 10, do: 'tabouret', takeAt: { c: 12 }, say: '« Laissez, je le prends. »', backAt: { c: 14 }, grumpAt: { c: 15 }, grumpText: 'à cause de tout le monde !', chairAt: { c: 16 }, chairText: 'On échange ?' }] },
    { c: [19, 25], place: 'papier', beats: [{ c: 19, do: 'relecture', items: ['un remplacement', 'une visite', 'un spectacle'], headAt: { c: 23 }, paperAt: { c: 24 } }] },
    { c: [27, 31], place: 'papier', beats: [{ c: 27, do: 'gobelet', say: '« Je n’ai pas d’idée. »', hideAt: { c: 28 }, throwAt: { c: 30 }, binText: 'avec mon gobelet' }] },
    { c: [33, 38], place: 'papier', beats: [{ c: 33, do: 'polar', title: 'Meurtre au camping des Pins', miss: 'Miss Camping', losses: [{ c: 35 }, { c: 36 }, { c: 37 }] }] },
    { c: [40, 45], place: 'papier', beats: [{ c: 40, do: 'relais', turnAt: { c: 41 }, otherAt: { c: 43 }, shout: '« Mais passe la balle ! »', shoutAt: { c: 44 } }] },
    { c: [47, 51], place: 'papier', beats: [{ c: 47, do: 'enveloppe', text: ['« Ce que je n’ose pas dire', 'à voix haute, c’est… »'], sealAt: { c: 50 }, sealText: 'entre toi et l’enveloppe' }] },
    { c: [53, 57], place: 'papier', beats: [{ c: 53, do: 'stylo', peekAt: { c: 55 }, turnAt: { c: 57 } }] },
    { c: [59, 62], place: 'papier', beats: [{ c: 59, do: 'comte', wait: 'l’eau chauffe…', text: 'la moitié du comté !' }] },
  ], drop: Array.from({ length: 63 }, (_, i) => i) },
  // « bien comme on est » kit (ep61): titres · etagere · petanque · mealprep · coulisse · tremble · enorme · croute — on ep17's audio
  bien: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [{ c: 1, do: 'titres', items: ['Comment atteindre ses objectifs', 'Comment reprendre sa vie en main', 'Comment faire de 2027 la meilleure année'], freeAt: { c: 5 }, freeText: 'le droit de ne rien améliorer' }] },
    { c: [7, 12], place: 'papier', beats: [{ c: 7, do: 'etagere', tiltAt: { c: 9 }, note: 'à refaire', noteAt: { c: 10 }, okText: 'elle tient !', okAt: { c: 12 } }] },
    { c: [14, 21], place: 'papier', beats: [{ c: 14, do: 'petanque', title: 'Vingt ans de pétanque', throws: [{}, {}], quote: { text: '« Moi, je viens pour discuter. »', c: 18 }, fetchAt: { c: 19 } }] },
    { c: [23, 29], place: 'papier', beats: [{ c: 23, do: 'mealprep', title: 'Les repas de la semaine', shotAt: { c: 24 }, outAt: { c: 25 }, guiltAt: { c: 26 }, nextAt: { c: 27 } }] },
    { c: [31, 36], place: 'papier', beats: [{ c: 31, do: 'coulisse', line: '« … le pigeon… »', laughAt: { c: 33 }, wishAt: { c: 35 }, wish: 'j’aurais aimé être là-haut' }] },
    { c: [38, 44], place: 'papier', beats: [{ c: 38, do: 'tremble', phrase: '« Bonsoir à tous et merci d’être venus. »', shakeAt: { c: 39 }, shakeText: 'ma voix tremble…', doneAt: { c: 41 }, doneText: 'phrase finie !', other: { who: 'ma collègue', text: '« Où est la prise ? »', icon: 'x:laptop', c: 43 } }] },
    { c: [46, 53], place: 'papier', beats: [{ c: 46, do: 'enorme', big: 'Est-ce que je suis vraiment faite pour ça ?', growAt: { c: 47 }, sizeAt: { c: 49 }, backAt: { c: 51 }, back: 'Pourquoi un subjonctif ici ?' }] },
    { c: [55, 62], place: 'papier', beats: [{ c: 55, do: 'croute', cutAt: { c: 56 }, hearAt: { c: 59 } }] },
  ], drop: Array.from({ length: 65 }, (_, i) => i) },
  // « 1 % » kit (ep60): samelife · affiche · stylos · quiproquo · attente · micro · paralleles — on ep17's audio
  onepct: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [{ c: 1, do: 'samelife', title: 'Exactement la même vie', items: [{ text: 'mon travail', icon: 'travail' }, { text: 'mon salaire', icon: 'argent' }, { text: 'mon appart', icon: 'x:home' }, { text: 'mes problèmes', icon: 'stress' }], changeAt: { c: 4 }, change: 'ma façon de penser' }] },
    { c: [7, 14], place: 'papier', beats: [{ c: 7, do: 'affiche', head: 'Ateliers de la médiathèque', word: 'GRATUIT', farAt: { c: 8 }, farText: 'lisible, de l’autre côté de la rue ?', missAt: { c: 10 }, lines: [{ text: 'sans payer', c: 11 }, 'sans réserver', 'sans carte'], addAt: { c: 13 } }] },
    { c: [16, 23], place: 'papier', beats: [{ c: 16, do: 'stylos', title: 'Mes notes', text: 'Mobilité des équipes', underAt: { c: 18 }, tinyAt: { c: 19 }, tinyLabel: 'un tout petit « ? »', foundAt: { c: 21 } }] },
    { c: [25, 32], place: 'papier', beats: [{ c: 25, do: 'quiproquo', word: '« la mobilité des équipes »', groups: [{ text: 'louer un minibus', icon: 'k:bus' }, { text: 'changer de collègues', icon: 'amis' }, { text: 'des tables pliantes', icon: 'k:table' }], realAt: { c: 30 }, real: 2 }] },
    { c: [34, 40], place: 'papier', beats: [{ c: 34, do: 'attente', title: 'Sans rien dire…', waitAt: { c: 35 }, d: 4, dateAt: { c: 38 }, date: 'fin du mois ✓' }] },
    { c: [42, 50], place: 'papier', beats: [{ c: 42, do: 'micro', title: 'Réunion publique', blah: ['Je serai très brève…', 'mon beau-frère…', 'sa première voiture…'], cut: '« Vous pouvez passer le micro ? »', cutAt: { c: 46 }, cutOk: true, passAt: { c: 48 }, passText: 'merci !' }] },
    { c: [52, 58], place: 'papier', beats: [{ c: 52, do: 'paralleles', title: 'Tous les mardis', rows: [{ name: 'Paul', sub: 'son cours du soir', icon: 'k:velo', end: 'il forme des jeunes' }, { name: 'moi', sub: '« allez, reste ! »', icon: 'repas', end: 'des frites à 22 h 30' }], endAt: { c: 56 } }] },
  ], drop: Array.from({ length: 65 }, (_, i) => i) },
  // réinvention kit (ep59): sticker · seatpick · coats · dancemirror — on ep17's audio
  reinvent: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 6], place: 'papier', beats: [
      { c: 1, do: 'sticker', title: 'Une étiquette', text: 'Je ne suis pas du genre à partir au dernier moment', peelAt: { c: 3 }, offAt: { c: 5 }, under: '… parfois, si !', offText: 'décollée ✓', note: 'Il faut prévenir les gens !', noteAt: { c: 4 } } ] },
    { c: [9, 14], place: 'papier', beats: [
      { c: 9, do: 'seatpick', title: 'Dimanche, Rouen', price: '19 €', q: '« Côté fenêtre ou côté couloir ? »', qAt: { c: 10 }, pickAt: { c: 12 }, pickText: 'je viens ✓' } ] },
    { c: [17, 22], place: 'papier', beats: [
      { c: 17, do: 'coats', title: 'Pendant qu\'on chantait…', n: 7, countAt: { c: 18 }, every: .6, missAt: { c: 21 }, missText: 'raté, le gâteau' } ] },
    { c: [25, 32], place: 'papier', beats: [
      { c: 25, do: 'dancemirror', title: 'Premier cours de danse', steps: [{ text: 'quel pied avance ?', dir: 'l' }, { text: 'tout le monde à gauche…', c: 27, dir: 'l' }, { text: '… sauf moi', c: 28, dir: 'r' }], retryAt: { c: 30 }, retryText: 'la 2e fois ✓' } ] },
  ], drop: Array.from({ length: 65 }, (_, i) => i) },
  // neuroplasticité kit (ep46): pathway · autopilot · inflate · boxed · keys — on ep17's audio
  rewire: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 6], place: 'papier', beats: [
      { c: 1, do: 'pathway', title: 'Un nouveau chemin', steps: [{ text: 'la première fois…', c: 2 }, { c: 3 }, { text: 'ça devient familier', c: 5 }], endText: 'plus naturel' } ] },
    { c: [9, 14], place: 'papier', beats: [
      { c: 9, do: 'autopilot', title: 'Mon cerveau rentre à ma place', from: 'le travail', to: 'chez moi', stop: { icon: 'k:croissant', label: 'ma boulangerie' }, think: 'ma liste de courses…', goAt: { c: 10 }, oopsAt: { c: 13 } } ] },
    { c: [17, 22], place: 'papier', beats: [
      { c: 17, do: 'inflate', title: 'Fait ou supposition ?', fact: 'Il a annulé le déjeuner.', guess: 'Il ne veut pas me voir.', guessAt: { c: 18 }, steps: [{ c: 19 }], certAt: { c: 20 }, popAt: { c: 22 } } ] },
    { c: [25, 30], place: 'papier', beats: [
      { c: 25, do: 'boxed', title: 'Se mettre dans une case', label: 'je suis timide', shakes: [{ c: 26 }], openAt: { c: 27 }, others: [{ text: 'à l\'aise avec mes amis', c: 28 }, { text: 'curieux', c: 29 }, 'drôle'], endText: 'pas seulement ça' } ] },
    { c: [33, 40], place: 'papier', beats: [
      { c: 33, do: 'keys', title: 'Répéter la même erreur', reps: [{ c: 34 }, { c: 35 }, { c: 36 }], slowAt: { c: 38 }, endText: 'la qualité compte' } ] },
  ], drop: [12, 24] },
  // growth kit (ep43): yet · brain · petitpas · toise · iceberg · lesson · zone · reframe — on ep17's audio
  growth: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 4], place: 'papier', beats: [
      { c: 1, do: 'yet', title: 'Un tout petit mot', after: 'jouer du piano.', yetAt: { c: 2 }, more: ['Je ne cuisine pas|très bien.', { before: 'Je ne parle pas', after: 'très bien français.', c: 3 }], yesText: 'ce n\'est pas fermé' } ] },
    { c: [6, 10], place: 'papier', beats: [
      { c: 6, do: 'brain', title: 'Comme un muscle', steps: ['j\'essaie', { text: 'je me trompe', c: 7 }, { text: 'je recommence', c: 8 }], endText: 'ça devient naturel' } ] },
    { c: [12, 16], place: 'papier', beats: [
      { c: 12, do: 'petitpas', title: 'Un petit pas', steps: ['10 min de marche', { text: '20 minutes', c: 13 }, { text: 'courir un peu', c: 14 }, { text: '10 km', c: 15 }], goal: 'objectif !' } ] },
    { c: [18, 22], place: 'papier', beats: [
      { c: 18, do: 'toise', title: 'Moi, il y a un an', others: 'il parle parfaitement', crossAt: { c: 18 }, marks: [{ text: 'il y a un an', c: 19 }, { text: 'il y a six mois', c: 20 }, { text: 'aujourd\'hui', c: 21 }], gainText: 'le chemin parcouru' } ] },
    { c: [24, 29], place: 'papier', beats: [
      { c: 24, do: 'iceberg', title: 'Le résultat… et le chemin', tip: 'il parle très bien', diveAt: { c: 25 }, under: 'ce qu\'on ne voit pas', items: ['cinq heures par jour', { text: 'un an en France', c: 26 }, { text: 'beaucoup d\'erreurs', c: 27 }, { text: 'des jours sans motivation', c: 28 }] } ] },
    { c: [31, 36], place: 'papier', beats: [
      { c: 31, do: 'lesson', title: 'Apprendre de ses erreurs', items: [{ err: 'une soupe trop salée', learn: 'goûter avant d\'ajouter du sel', icon: 'repas', flipAt: { c: 32 } }, { err: 'des pâtes collées', learn: 'surveiller la cuisson', c: 33, flipAt: { c: 35 } }] } ] },
    { c: [38, 43], place: 'papier', beats: [
      { c: 38, do: 'zone', title: 'Sortir de sa zone de confort', steps: ['commander un café', { text: 'poser une question', c: 39 }, { text: 'une nouvelle recette', c: 41 }], endText: 'petit à petit' } ] },
    { c: [45, 50], place: 'papier', beats: [
      { c: 45, do: 'reframe', title: 'La petite voix', pairs: [{ from: '« Tu es nul. »', to: 'Je suis en train d\'apprendre.', toAt: { c: 46 } }, { from: '« Tu n\'y arriveras jamais. »', to: 'Pas encore… mais bientôt.', c: 47, toAt: { c: 48 } }] } ] },
  ], drop: [12, 24] },
  // pensées kit (ep35): rewind (ressasser) + tabs (perdre / reprendre le fil) on ep35's own audio; film / inspect / triage are in cozy-ep35/work/stories.json
  pensees: { ep: 'cozy-ep35', c: [200, 302], stories: [{"c": [204, 216], "place": "papier", "tag": "Mathieu|repasser la scène", "beats": [{"c": 204, "w": "reprends", "do": "rewind", "quote": "Pas mal.", "who": "— ma sœur", "stress": "Pas", "replays": [{"stress": "Pas", "c": 205, "w": "scène"}, {"c": 206, "w": "changé"}, {"stress": "mal", "c": 208, "w": "ton"}], "question": "Est-ce que je peux sortir le pain cinq minutes plus tôt ?", "stopAt": {"c": 211, "w": "noter"}}]}, {"c": [280, 300], "place": "papier", "tag": "Mathieu|mercredi", "beats": [{"c": 280, "w": "mail", "do": "tabs", "y": 440, "tabs": [{"text": "un mail pour l'association", "short": "Nouveau mail", "icon": "x:mail", "c": 280, "w": "mail"}, {"text": "le nom de la salle ?", "short": "salle", "icon": "x:question", "c": 283, "w": "chercher"}, {"text": "un article sur les loutres", "short": "Les loutres", "icon": "nature", "c": 286, "w": "loutres"}, {"text": "Mais… qu'est-ce que je fais là ?", "short": "???", "icon": "x:e-wow", "c": 290, "w": "adresse"}], "note": {"text": "Finir le mail sur la salle", "c": 294, "w": "Finir"}, "backAt": {"c": 300, "w": "reprendre"}, "backText": "on reprend le fil ✓"}]}] },
  sante: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'route', title: 'Mon tour de midi', stops: [{ label: 'le square', icon: 'nature' }, { label: 'les quais', c: 2 }, { label: 'la boulangerie', icon: 'repas', c: 3 }], crossAt: { c: 4 }, crossText: 'trop ambitieux',
        short: { label: 'la boîte aux lettres', icon: 'x:mail', c: 4 }, label: 'le tour de la boîte aux lettres' } ] },
    { c: [8, 12], place: 'papier', beats: [
      { c: 8, do: 'lids', title: 'Huit boîtes, des couvercles…', boxes: [{}, {}, {}, { sticker: 'feutres' }, {}, {}], tries: [{ box: 0, fit: 'big', text: 'trop grand' }, { box: 1, fit: 'small', c: 9, text: 'trop petit' }, { box: 4, fit: true, c: 10, text: 'presque compatible…' }], label: 'une boîte qui ferme' } ] },
    { c: [19, 23], place: 'papier', beats: [
      { c: 19, do: 'thread', title: 'Reprendre le fil', days: [{ v: 'ok', text: 'lundi : mon tour' }, { v: 'ok', c: 20 }, { v: 'gap', c: 21, text: 'mardi : il pleut' }, { v: 'ok', c: 22, text: 'mercredi : je prends mes clés' }, { v: 'ok', c: 23 }], label: 'c\'est tout' } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'fallback', title: 'Ma version courte', long: { text: 'le grand parcours', icon: 'nature', sub: 'trente minutes' }, short: { text: 'la boîte aux lettres', icon: 'x:mail', sub: 'aller-retour', c: 26 }, tiredAt: { c: 27 }, doneAt: { c: 28 } } ] },
    { c: [31, 34], place: 'papier', beats: [
      { c: 31, do: 'unplug', title: 'Décrocher', pings: ['un mail', { text: 'le dossier', icon: 'travail' }, 'un message'], pullAt: { c: 32 }, relapseAt: { c: 33 }, after: { icon: 'cafe', text: 'une tisane', c: 34 } } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'buffer', title: 'Une marge de manœuvre', blocks: ['café', { text: 'douche', c: 38 }, { text: 'trajet', size: 1.4, c: 38 }], deadline: '9 h', margin: 'marge', delay: { text: 'bus en retard', after: 1, c: 40 }, tight: true } ] },
  ], drop: [12, 24] },
  routine: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 4], place: 'papier', beats: [
      { c: 1, do: 'alarm', x: 560, time: '6:45', rings: [{ c: 1 }, { c: 2 }], offAt: { c: 3 }, label: 'je coupe le réveil' },
      { c: 2, do: 'toaster', x: 1400, popAt: { c: 4 }, label: 'le pain saute !' } ] },
    { c: [8, 12], place: 'papier', beats: [
      { c: 8, do: 'pomodoro', x: 560, title: 'La technique Pomodoro', breakAt: { c: 11 } },
      { c: 8, do: 'fridge', x: 1400, items: [{ icon: 'k:omelette', label: 'des œufs' }, { icon: 'k:poireau', label: 'un poireau', c: 9 }, { icon: 'k:bocal', label: 'Monsieur Bulle', c: 10 }], openAt: { c: 8 } } ] },
    { c: [19, 23], place: 'papier', beats: [
      { c: 19, do: 'daycycle', title: 'Notre journée', steps: [{ h: 6.75, label: '6 h 45', text: 'le réveil', c: 19 }, { h: 12, label: 'midi', text: 'le déjeuner', c: 20 }, { h: 15, label: '15 h', text: 'le coup de barre', c: 21 }, { h: 18.5, label: '18 h 30', text: 'je rentre à pied', c: 22 }, { h: 21.5, label: '21 h 30', text: 'la petite lampe', c: 23 }] } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'lamp', x: 620, offAt: { c: 26 }, onAt: { c: 27 }, label: 'la petite lampe' },
      { c: 25, do: 'draw', icon: 'k:reveil', x: 1300, y: 260, size: 200 }, { c: 25, do: 'draw', icon: 'k:tartine', x: 1560, y: 260, size: 200 },
      { c: 26, do: 'draw', icon: 'k:oreiller', x: 1300, y: 470, size: 200 }, { c: 26, do: 'draw', icon: 'k:pyjama', x: 1560, y: 470, size: 200 },
      { c: 27, do: 'draw', icon: 'k:chaussette', x: 1300, y: 680, size: 180 }, { c: 27, do: 'draw', icon: 'k:gourde', x: 1560, y: 680, size: 180 } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'seek', title: 'Où est mon pyjama ?', items: [{ icon: 'k:chaussons', label: 'les chaussons' }, { icon: 'k:carnet', label: 'le carnet' }, { icon: 'k:oreiller', label: 'le bon oreiller' }, { icon: 'k:plante', label: 'la plante' }], target: 2, steps: [{ c: 38 }, { c: 39 }, { c: 40 }], foundAt: { c: 41 }, label: 'sous le bon oreiller !' } ] },
  ], drop: [12, 24] },
  maison: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 4], place: 'papier', beats: [
      { c: 1, do: 'snooze', x: 560, steps: [{ time: '7:00', text: '« Encore cinq minutes… »' }, { time: '7:20', c: 2 }, { time: '7:30', c: 3 }], lateAt: { c: 4 }, lateText: 'En retard !' },
      { c: 2, do: 'hanger', x: 1450, text: 'Ne pas déranger', back: 'Bienvenue', flipAt: { c: 4 } } ] },
    { c: [8, 12], place: 'papier', beats: [
      { c: 8, do: 'poll', q: 'Le matin, tu es plutôt…', items: [{ text: 'je me lève vite' }, { text: 'je regarde mon téléphone', c: 9 }, { text: 'je repousse le réveil', c: 10 }], pick: 2, pickAt: { c: 11 }, comment: { text: 'C, surtout quand il pleut !', c: 12 } } ] },
    { c: [19, 23], place: 'papier', beats: [
      { c: 19, do: 'clutter', title: 'La tête encombrée', items: ['k:pyjama', 'k:chaussette', 'k:sac', 'k:carton', 'k:couverture'], goal: { icon: 'soleil', label: 'la fenêtre' }, clearAt: { c: 22 }, label: 'dégager le passage' } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'curtains', x: 500, rain: true, openAt: { c: 26 }, items: [{ text: 'un toit mouillé', c: 27 }, { text: 'le monde est déjà là', c: 28 }] },
      { c: 25, do: 'wash', x: 1450, title: 'La lessive mentale', items: ['le mail', { text: 'le pain', c: 26 }, { text: 'l\'enveloppe', c: 27 }], doneAt: { c: 28 }, doneText: 'c\'est noté' } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'feed', posts: [{ icon: 'k:gateau', text: 'Brioche maison à 6 h', likes: 3870 }, { icon: 'sport', text: '8 km avant le café', c: 38 }, { icon: 'k:plante', text: 'Ma routine parfaite', c: 39 }], me: { icon: 'k:cuillere', text: 'J\'ai trouvé une cuillère.', c: 40 }, downAt: { c: 41 } } ] },
    { c: [45, 47], place: 'papier', beats: [
      { c: 45, do: 'drain', title: 'Sous la douche', items: ['le rendez-vous raté', { text: 'la remarque', c: 46 }], label: 'ça part avec l\'eau', labelAt: { c: 47 } } ] },
    { c: [49, 53], place: 'papier', beats: [
      { c: 49, do: 'converge', center: { icon: 'k:soupe', label: 'une seule table' }, items: [{ icon: 'travail', label: 'le bureau', c: 50 }, { icon: 'k:sac', label: 'l\'école', c: 51 }, { icon: 'telephone', label: 'le Wi-Fi', c: 52 }, { icon: 'k:assiette', c: 53 }] } ] },
  ], drop: [12, 24] },
  gaze: { ep: 'cozy-ep17', c: [0, 64], stories: [
    { c: [1, 5], place: 'papier', beats: [
      { c: 1, do: 'spotlight', label: 'J\'arrive en retard…', eyes: 5, dimAt: { c: 4 }, others: ['Mon téléphone ?', 'Ce mail…', 'Les bougies !', 'J\'ai faim.', 'Il pleut ?'] } ] },
    { c: [8, 13], place: 'papier', beats: [
      { c: 8, do: 'zoomout', icon: 'x:e-worried', label: 'Toute la soirée… depuis mon coude', tag: 'mon coude', center: { icon: 'b:heart', label: 'les bougies' }, items: [{ icon: 'amis', label: 'des amis' }, { icon: 'musique' }], outAt: { c: 10 } } ] },
    { c: [19, 22], place: 'papier', beats: [
      { c: 19, do: 'eggs', title: 'Marcher sur des œufs', steps: [{ c: 19 }, { c: 20 }, { c: 21 }, { c: 22 }], label: 'chaque mot… avec précaution' } ] },
    { c: [25, 29], place: 'papier', beats: [
      { c: 25, do: 'brush', x: 640, items: [{ text: '« trop de blagues »', off: 9 }, { text: '« on perd ton idée »', off: 0 }, { text: 'la poussière', off: 1 }], strokes: [{ c: 26 }, { c: 27 }, { c: 28 }], label: 'laisser glisser' },
      { c: 25, do: 'tally', x: 1400, y: 380, title: 'Mes essais', marks: [{ c: 25, text: 'une question' }, { c: 26, text: 'un bonjour' }, { c: 27 }, { c: 28, text: 'un commentaire' }, { c: 29 }, { c: 29, w: 2 }], label: 'j\'ai essayé !' } ] },
    { c: [37, 42], place: 'papier', beats: [
      { c: 37, do: 'scroll', title: 'La version longue', lines: ['Alors, depuis le mois de mars…', { text: 'les horaires ont changé…', c: 38 }, { text: 'et puis en avril…', c: 39 }, { text: 'sans parler du bus…', c: 40 }], cutAt: { c: 41 }, keep: '« On pourrait commencer plus tôt ? »' } ] },
  ], drop: [12, 24] },
  map: { ep: 'cozy-ep17', c: [26, 36], stories: [
    { c: [28, 31], place: 'carte', beats: [
      { c: 28, w: 'beaucoup', do: 'map', title: 'beaucoup de personnes…', x: 900, y: 400, route: false, pins: [
        { city: 'Paris', c: 28, w: 'beaucoup' }, { city: 'Lille', c: 28, w: 'personnes' }, { city: 'Bordeaux', c: 29, w: 'connaissent' }, { city: 'Lyon', c: 29, w: 'cette' }, { city: 'Marseille', c: 29, w: 'situation' }] },
      { c: 30, w: 'programme', do: 'note', text: 'Un beau programme !', x: 1500, y: 300 },
      { c: 31, w: 'mal', do: 'stamp', text: 'Pas facile…', x: 1500, y: 520 },
    ] },
  ], drop: [] },
  guitar: { ep: 'cozy-ep17', c: [178, 216], stories: [
    { c: [184, 187], place: 'chambre', tag: 'Souvenir|Mathieu, étudiant', cast: [{ id: 'm', who: 'mat', x: 860, outfit: '#8fae8b' }], beats: [
      { c: 185, w: 'guitare', do: 'hold', on: 'm', prop: 'guitar' },
      { c: 186, w: 'tellement', do: 'face', on: 'm', face: 'star' }, { c: 186, w: 'tellement', do: 'burst', on: 'm' },
      { c: 186, w: 'tellement', do: 'bob', on: 'm', d: 4 }, { c: 186, w: 'tellement', do: 'work', on: 'm', d: 4 },
      { c: 187, w: 'tous', do: 'sky', d: 3.6, n: 4 },
      { c: 187, w: 'tous', do: 'calendar', labels: ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'], d: 3.6, x: 1730, y: 320 },
    ] },
    { c: [192, 204], place: 'chambre', tag: 'Souvenir|Mathieu, étudiant', cast: [{ id: 'm', who: 'mat', x: 860, outfit: '#8fae8b', face: 'flat' }], beats: [
      { c: 192, do: 'hold', on: 'm', prop: 'guitar' },
      { c: 192, w: 'relation', do: 'heart', label: '« C\'est compliqué »', x: 1180, y: 330, until: { c: 196 } },
      { c: 193, w: 'trois', do: 'icons', y: 300, items: [{ icon: 'Do', label: 'accord 1' }, { icon: 'Sol', label: 'accord 2' }, { icon: 'Ré', label: 'accord 3' }], until: { c: 197 } },
      { c: 196, do: 'calendar', labels: ['Sem. 1', 'Sem. 2', 'Sem. 3', 'Sem. 4'], d: 1.6, x: 1730, y: 320 },
      { c: 198, w: 'répéter', do: 'work', on: 'm', d: 3.6 }, { c: 198, w: 'répéter', do: 'wheel', value: '×99', label: 'encore et encore', d: 3.2, size: 120, x: 460, y: 300 },
      { c: 198, w: 'mêmes', do: 'face', on: 'm', face: 'tired' }, { c: 198, w: 'mêmes', do: 'band', on: 'm' }, { c: 198, w: 'mêmes', do: 'droop', on: 'm' },
      { c: 200, w: 'moins', do: 'stamp', text: 'En vrai', x: 600, y: 520 },
      { c: 201, w: 'imaginé', do: 'dream', icon: 'musique', label: 'Dans ma tête…', x: 1320, y: 290 },
    ] },
  ], drop: [185, 188, 193] },
};
const name = args.find(a => !a.startsWith('--')) || 'intro', PR = PRESETS[name];
if (!PR) { console.error(`unknown preset ${name} (have: ${Object.keys(PRESETS).join(', ')})`); process.exit(1); }
const SRC = path.join(REPO, PR.ep), [C0, C1] = PR.c;

const EP = JSON.parse(fs.readFileSync(path.join(SRC, 'episode.json'), 'utf8'));
const W = JSON.parse(fs.readFileSync(path.join(SRC, 'assets/words.json'), 'utf8'));
let wi = 0, vi = 0; const span = [];
EP.chunks.forEach(c => { const n = c.fr.replace(/[\[\]]/g, '').split(/[ \t\n]+/).length, nv = (c.fr.match(/\[/g) || []).length; span.push({ w0: wi, n, v0: vi, nv }); wi += n; vi += nv; });
const first = span[C0], last = span[C1];
const T0 = Math.max(0, +(W[first.w0].s - 0.4).toFixed(2)), T1 = +(W[last.w0 + last.n - 1].e + 0.6).toFixed(2);
const words = W.slice(first.w0, last.w0 + last.n).map(w => ({ ...w, s: +(w.s - T0).toFixed(2), e: +(w.e - T0).toFixed(2) }));
const chunks = EP.chunks.slice(C0, C1 + 1).map((c, k) => { const o = { ...c }; if (PR.drop.includes(C0 + k)) { delete o.illus; delete o.label; delete o.emote; delete o.react; } return o; });
const shift = o => JSON.parse(JSON.stringify(o), (k, v) => (k === 'c' && typeof v === 'number') ? v - C0 : (k === 'c' && Array.isArray(v)) ? v.map(x => x - C0) : v);

fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(DIR, 'assets'), { recursive: true }); fs.mkdirSync(path.join(DIR, 'compositions')); fs.mkdirSync(path.join(DIR, 'tools'));
for (const f of fs.readdirSync(path.join(TEMPLATE, 'tools'))) fs.copyFileSync(path.join(TEMPLATE, 'tools', f), path.join(DIR, 'tools', f));
for (const f of ['AGENTS.md', 'CLAUDE.md', 'hyperframes.json', 'package.json']) fs.copyFileSync(path.join(TEMPLATE, f), path.join(DIR, f));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(T0), '-to', String(T1), '-i', path.join(SRC, 'assets/voice.mp3'), '-q:a', '4', path.join(DIR, 'assets/voice.mp3')]);
fs.writeFileSync(path.join(DIR, 'assets/words.json'), JSON.stringify(words));
fs.writeFileSync(path.join(DIR, 'episode.json'), JSON.stringify({
  scene: args.find(a => a.startsWith('--scene='))?.slice(8) ?? EP.scene, lea: EP.lea, mat: EP.mat, decor: EP.decor, audio: 'assets/voice.mp3', audioEnd: +(T1 - T0).toFixed(2),
  outro: false, chunks, vocab: EP.vocab.slice(first.v0, last.v0 + last.nv), stories: shift(PR.stories),
}, null, 1));
execFileSync(process.execPath, [path.join(DIR, 'tools/build.mjs')], { cwd: DIR, stdio: 'inherit' });
console.log(`story preview "${name}": ${PR.ep} ${T0}–${T1}s (${(T1 - T0).toFixed(1)} s), ${PR.stories.length} stories`);

const pkg = JSON.parse(fs.readFileSync(path.join(TEMPLATE, 'package.json'), 'utf8'));
const npx = a => execFileSync('npx', ['--yes', `hyperframes@${pkg.scripts.render.match(/hyperframes@([\d.]+)/)[1]}`, ...a], { cwd: DIR, stdio: 'inherit' });
if (flag('snapshot')) {
  // one frame 2 s into each story, one in the middle, one near its end
  const ws = JSON.parse(fs.readFileSync(path.join(DIR, 'episode.json'), 'utf8')).stories;
  let w2 = 0; const st = chunks.map(c => { const n = c.fr.replace(/[\[\]]/g, '').split(/[ \t\n]+/).length, s = words[w2].s, e = words[w2 + n - 1].e; w2 += n; return { s, e }; });
  npx(['snapshot', '--at', ws.flatMap(s => [st[s.c[0]].s + 2.2, (st[s.c[0]].s + st[s.c[1]].e) / 2, st[s.c[1]].e - 0.3]).map(x => x.toFixed(2)).join(',')]);
}
if (flag('preview')) npx(['preview', '--background', '--no-open']);
