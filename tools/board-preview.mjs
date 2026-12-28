// Preview every explanation-board mode without a real episode.
//
// Builds a short fake episode in board-preview/ (git-ignored) with the real cozy-ep01/tools/build.mjs:
// silent audio, made-up word timings, one board per mode with sample content. So what you see is exactly
// what an episode renders — change a board in build.mjs, run this again, look.
//
// Usage (repo root):
//   node tools/board-preview.mjs                       → build, print the timeline (mode, bg, seconds) + board-preview/sfx-samples.mp3
//   node tools/board-preview.mjs --snapshot            → + one PNG per board (near its end) in board-preview/.hyperframes/…
//   node tools/board-preview.mjs --preview             → + open HyperFrames Studio to scrub through it
//   options: --modes match,gender (default all) · --bg liege|craie|carnet (default: rotate) · --scene laverie --lea vichy --mat jacquard
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = path.join(REPO, 'cozy-ep01'), DIR = path.join(REPO, 'board-preview');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const flag = k => args.includes('--' + k);

// sample content per mode (French on the board, as in a real episode)
const SAMPLES = {
  word: {},   // takes the vocab card inside the segment
  sketch: {},
  compare: { title: 'Tu ou vous ?', left: { head: 'tu', sub: 'familier', items: ['un ami', 'la famille', 'un enfant'] }, right: { head: 'vous', sub: 'poli', items: ['un inconnu', 'au travail', 'un client'] } },
  steps: { title: 'Faire un bon café', items: ['Moudre le café', "Chauffer l'eau", 'Verser doucement', 'Savourer !'] },
  conjug: { verb: 'parler', tense: 'présent', rows: [['je', 'parl|e'], ['tu', 'parl|es'], ['il / elle', 'parl|e'], ['nous', 'parl|ons'], ['vous', 'parl|ez'], ['ils / elles', 'parl|ent']], note: 'Verbe en -er : régulier !' },
  mindmap: { word: 'le café', icon: 'cafe', items: ['un expresso', 'un crème', 'une tasse', 'le comptoir', 'le serveur'] },
  quiz: { q: 'Comment dit-on « to stand someone up » ?', options: ['poser un lapin', 'poser une question', 'prendre un lapin'], answer: 0, explain: 'Il m’a posé un lapin hier soir.' },
  timeline: { title: 'La journée de Léa', items: [{ label: '7h', text: 'réveil' }, { label: '9h', text: 'au bureau' }, { label: '13h', text: 'déjeuner' }, { label: '19h', text: 'apéro' }] },
  truefalse: { q: 'On dit « bonjour » le soir.', answer: false, explain: 'Le soir, on dit « bonsoir ».' },
  fill: { sentence: 'Je ___ le bus tous les matins.', answer: 'prends', hint: 'verbe prendre', en: 'I take the bus every morning.' },
  mistake: { wrong: 'Je suis allé à la maison de mon ami.', right: 'Je suis allé chez mon ami.', note: 'chez + personne' },
  scale: { title: 'Content… ou ravi ?', low: 'un peu', high: 'très', items: ['content', 'heureux', 'ravi', 'aux anges'] },
  idiom: { expr: 'poser un lapin', literal: 'to put down a rabbit', meaning: 'to stand someone up', icon: 'rendezvous', ex: 'Il m’a posé un lapin hier.', exEn: 'He stood me up yesterday.' },
  order: { sentence: 'Nous allons parler lentement.', en: 'We are going to speak slowly.' },
  gender: { items: ['le problème', 'la plage', { text: "l'eau", g: 'f' }, 'un musée', 'une chaise', 'le silence'] },
  falsefriend: { word: 'la librairie', looks: 'library', means: 'bookshop', fr: 'la bibliothèque', ex: "J'achète mes livres à la librairie du coin.", exEn: 'I buy my books at the local bookshop.' },
  pronounce: { parts: ['beau', 'cou(p)'], ipa: '/bo.ku/', en: 'a lot', tip: 'Le « p » final ne se prononce pas.' },
  register: { items: ['bouffer', 'manger', 'se restaurer'], en: 'to eat' },
  match: { pairs: [['la boulangerie', 'the bakery'], ['la clochette', 'the little bell'], ['une chaise', 'a chair'], ['le quai', 'the platform']] },
  formula: { title: 'La négation', parts: ['sujet', 'ne', 'verbe', 'pas'], ex: ['Je', 'ne', 'mange', 'pas'], en: 'I am not eating.', note: "À l'oral, on oublie souvent le « ne » !" },
  transform: { title: 'Au passé composé', from: 'Je *mange* une crêpe.', to: "J'*ai mangé* une crêpe.", fromTag: 'présent', toTag: 'passé composé', label: 'avoir + participe', en: 'I ate a crêpe.' },
  family: { word: 'heureux', tag: 'adjectif', root: 'heur', items: [['nom', 'le bonheur', 'happiness'], ['adverbe', 'heureusement', 'luckily'], ['contraire', 'malheureux', 'unhappy']], note: 'Même racine : « heur » = la chance' },
  dodont: { title: 'Bien dormir', do: ['se coucher tôt', 'lire un livre', 'boire une tisane'], dont: ['regarder son téléphone', 'boire du café le soir'] },
  fact: { text: 'En France, il y a plus de mille fromages différents. Le général de Gaulle en parlait déjà !', number: '1 000', numberLabel: 'fromages différents', icon: 'repas', en: 'In France there are over a thousand different cheeses.' },
  connect: { title: 'Un connecteur : pourtant', left: 'Il pleuvait,', conn: 'pourtant', right: 'je suis allé me promener.', sense: '= mais, malgré ça (contraste)', en: 'It was raining, yet I went for a walk.', more: ['Je connais beaucoup de mots, *pourtant* j’ai du mal à parler.'] },
  starter: { title: 'À vous !', starters: ['Jusqu’à présent, je pensais que…', 'Maintenant, je me demande si…'], examples: [['je n’avais aucun sens de l’orientation.', 'j’avais besoin de pratiquer.'], ['j’étais nul en français.', 'je manque surtout d’expérience.']] },
  sort: { title: 'Ce que je sais / ce que j’imagine', left: { head: 'Je sais', sub: 'un fait', sym: '✓' }, right: { head: 'J’imagine', sub: 'une supposition', sym: '?' }, items: [{ text: 'Il a annulé le déjeuner.', side: 'l' }, { text: 'Il ne veut pas me voir.', side: 'r' }, { text: 'Sa fille est malade.', side: 'l' }, { text: 'Il ne m’aime pas.', side: 'r' }] },
  innervoice: { voice: 'Je vais tout oublier.', replies: ['J’ai mes idées sur une feuille.', 'Je ne pars pas de rien.', 'Je peux prendre un mot plus simple.', 'Je sais comment réagir.'] },
  rescue: { kit: 'en cas de trou', phrases: [{ text: 'Excusez-moi, je reprends mon idée.', when: 'si je perds le fil' }, { text: 'Je vais le dire autrement.', when: 'si un mot me manque' }] },
  between: { q: 'Alors, le dessin ?', left: 'Très bien !', right: 'J’ai tout raté.', items: ['Je suis content d’être inscrit', 'et un peu nerveux à l’idée de revenir.'], label: 'un peu de place entre les deux' },
  swap: { parts: ['Je n’ai pas pu', 'cette semaine,', 'je reprends', 'jeudi prochain.'], alts: [['Je n’ai pas eu le temps'], ['samedi,', 'ce mois-ci,'], ['je reviens', 'je m’y remets'], ['la semaine prochaine.', 'lundi.']], en: 'I couldn’t this week, I’m starting again next Thursday.' },
  precise: { vague: { q: 'Il y a souvent des heures supplémentaires ?', a: '« Ça dépend. »' }, sharp: { q: 'Mardi dernier, vous êtes rentrée chez vous à quelle heure ?', a: 'une vraie réponse' }, vagueAt: 0, sharpAt: 3, tip: 'un jour précis → une réponse précise' },
  anatomy: { title: 'Interrompre poliment', parts: [{ text: '« Je vous interromps un instant. »', role: 'j’annonce' }, { text: '« Il nous reste cinq minutes… »', role: 'j’explique pourquoi' }, { text: '« Vous pouvez passer le micro, s’il vous plaît ? »', role: 'je demande' }] },
  fork: { title: 'Un petit regret', start: 'un atelier de poterie', real: { head: 'ce que j’ai fait', text: 'J’ai demandé à trois copines.' }, other: { head: 'j’aurais mieux fait de…', text: '… me fier à mon jugement.' }, note: 'j’aurais mieux fait de + infinitif' },
  decode: { expr: 'Tu lui as *fichu la paix* ?', plain: 'Tu l’as *laissé tranquille* ?', en: 'Did you leave him alone?', ok: 'avec un ami', no: 'avec votre chef' },
  replay: { news: '« J’ai pris mon rendez-vous en français ! »', takes: [{ reply: '« Super ! Tu sais ce que tu devrais faire maintenant ? »', effect: 'Je voulais juste partager la bonne nouvelle…', ok: false }, { reply: '« Mais c’est génial ! Raconte ! »', effect: 'J’ai envie de repasser un coup de fil.', ok: true }] },
  inverse: { me: { head: 'ce que je me dis', text: 'Je suis un frère épouvantable.' }, flip: 'et si c’était elle ?', other: { head: 'ce que je lui dirais', text: 'C’est bon, je suis rentré, les valises aussi.' } },
  subtext: { said: 'On peut marcher jusqu’à la station suivante ?', saidBy: 'Léa demande', heard: { who: 'ce que Mathieu comprend', text: 'Elle ne veut pas marcher toute seule.' }, meant: { who: 'ce que Léa voulait dire', text: 'J’ai envie de rester encore un peu avec toi.' } },
  trait: { title: 'Un carnet, deux colonnes', left: { head: 'ce que je sais' }, right: { head: 'ce que j’imagine' }, items: [{ text: 'J’ai envoyé une proposition.', side: 'l' }, { text: 'Je n’ai pas eu de réponse.', side: 'l' }, { text: 'Ils trouvent mon idée ridicule.', side: 'r' }, { text: 'Je vais les déranger.', side: 'r' }], shiftAt: 3, more: '… et beaucoup d’autres choses' },
  niveaux: { items: [{ lvl: 'A2', text: 'Aujourd’hui, je suis *fatigué*.' }, { lvl: 'B1', text: 'Aujourd’hui, je me suis senti *dépassé* par tout ce que je devais faire.' }, { lvl: 'B2', text: 'Je me rends compte que *ce qui m’épuise le plus*, c’est cette impression de ne jamais en faire assez.' }] },
  remaining: { tasks: ['choisir le repas', 'regarder dans le frigo', 'décongeler le poisson', 'acheter le citron'], offer: 'Je m’occupe du dîner, qu’est-ce que tu veux que je fasse ?', left: 'tout ça reste à faire !' },
  moities: { said: 'Heureusement que je suis là pour organiser nos sorties, hein !', saidBy: 'Léa plaisante', hidden: 'J’aimerais que tu m’appelles aussi, des fois.', whole: 'Je plaisantais… à moitié.' },
  contourner: { word: 'se précipiter', sub: 'comment on dit, déjà ?', ways: ['partir très vite', 'courir', 'je suis en retard !'], tip: 'Essayez avec les mots que vous avez.' },
  touche: { items: [{ text: 'Ça m’est égal.', v: 4 }, { text: 'Ça m’embête un peu.', v: 40 }, { text: 'Ça me fait quelque chose.', v: 68 }, { text: 'Ça m’a vexé.', v: 92 }], note: 'Et j’ai quand même envie de continuer.' },
  coupure: { start: '« Samedi, je suis allée… »', cut: '« Ah, on ne dit pas… »', reply: '« Attends, laisse-moi juste finir. »', rest: '« … rendre visite à ma cousine. »' },
  trio: { title: 'Introverti, timide… ou fatigué ?', cols: [{ head: 'timide', say: '« J’ai envie de parler, mais je n’ose pas. »', help: 'du courage' }, { head: 'introverti', say: '« J’ai passé une super soirée. Demain, je reste seul. »', help: 'du calme' }, { head: 'crevé', say: '« J’ai très mal dormi. »', help: 'une bonne nuit' }] },
  sonde: { q: 'Si personne ne me jugeait, j’irais ?', cases: [{ name: 'la rencontre', ans: 'oui', so: 'J’avais peur.' }, { name: 'le mariage', ans: 'non', so: 'J’avais besoin de calme.' }], tip: 'à se demander quand on hésite' },
  // boards-kit.mjs (2026-12-23)
  iceberg: { top: '« Ça va, merci. »', items: ['Je dors mal en ce moment.', 'J’ai trop de travail.', 'J’aimerais en parler.'], topLabel: 'ce qu’on dit', label: 'ce qu’on ne dit pas' },
  balance: { title: 'Vivre à la campagne ?', left: { head: 'pour' }, right: { head: 'contre' }, items: [{ text: 'le calme', side: 'l' }, { text: 'les transports', side: 'r' }, { text: 'un loyer moins cher', side: 'l' }, { text: 'loin des amis', side: 'r' }, { text: 'un petit jardin', side: 'l' }], note: 'Finalement, ça penche vers le oui !' },
  montagne: { title: 'Parler sans avoir peur', items: ['écouter un podcast', 'répéter à voix haute', 'parler tout seul', 'commander un café'], goal: 'une vraie conversation !' },
  meteo: { items: [{ w: 'soleil', text: 'Je suis de bonne humeur.', mean: 'tout va bien' }, { w: 'brouillard', text: 'Je suis dans le flou.', mean: 'je ne sais pas trop' }, { w: 'orage', text: 'Il y a de l’orage dans l’air.', mean: 'une dispute arrive' }] },
  frequence: { items: [{ adv: 'toujours', n: 7, ex: 'le café du matin' }, { adv: 'souvent', n: 5, ex: 'le métro' }, { adv: 'parfois', n: 2, ex: 'le marché' }, { adv: 'rarement', n: 1, ex: 'le restaurant' }, { adv: 'jamais', n: 0, ex: 'le fast-food' }] },
  puzzle: { parts: [{ text: 'in', role: 'préfixe', sense: '= pas' }, { text: 'croy', role: 'racine', sense: 'croire' }, { text: 'able', role: 'suffixe', sense: '= qu’on peut' }], word: 'incroyable', en: 'unbelievable' },
  axe: { title: 'Imparfait ou passé composé ?', items: [{ text: 'Je *dormais*…', type: 'duree', x: 6, to: 48, tag: 'imparfait' }, { text: '… quand le téléphone *a sonné*.', type: 'point', x: 36, tag: 'passé composé' }, { text: 'Je *vais rappeler*.', type: 'point', x: 88, tag: 'futur proche' }] },
  francophonie: { en: 'breakfast · lunch · dinner', items: [{ pays: 'FR', text: 'le petit-déjeuner', note: 'puis déjeuner, dîner' }, { pays: 'QC', text: 'le déjeuner', note: 'puis dîner, souper' }, { pays: 'BE', text: 'le déjeuner' }, { pays: 'CH', text: 'le déjeuner' }] },
  texto: { items: [{ sms: 'slt', text: 'Salut !' }, { sms: 'tkt', text: 'T’inquiète.' }, { sms: 'jsp', text: 'Je ne sais pas.' }, { sms: 'a+', text: 'À plus tard !' }] },
  oral: { items: [{ ecrit: 'Je ne sais pas.', text: '« Chais pas. »' }, { ecrit: 'Il y a du monde.', text: '« Y a du monde. »' }, { ecrit: 'Tu as raison.', text: '« T’as raison. »' }], note: 'On l’entend partout, mais on ne l’écrit pas !' },
  liaison: { words: ['Un', 'petit', 'ami', 'et', 'elle'], links: [{ i: 1, s: 't' }, { i: 3, ok: false }], en: 'A boyfriend and her', note: 'Après « et », jamais de liaison !' },
  accent: { items: [{ l: 'é', name: 'accent aigu', ipa: '/e/', ex: 'un caf*é*' }, { l: 'è', name: 'accent grave', ipa: '/ɛ/', ex: 'la m*è*re' }, { l: 'ê', name: 'circonflexe', ipa: '/ɛ/', ex: 'la f*ê*te' }, { l: 'ç', name: 'cédille', ipa: '/s/', ex: 'le gar*ç*on' }] },
  intrus: { items: ['une fourchette', 'un couteau', 'une chaussette', 'une cuillère'], odd: 2, why: 'Une chaussette, ça ne va pas sur la table !' },
  devinette: { items: ['On me boit le matin.', 'Je suis noir et bien chaud.', 'Avec du lait, je deviens un crème.'], answer: 'le café', en: 'coffee', icon: 'cafe' },
  recette: { title: 'La recette d’une bonne amitié', items: [{ q: 'un kilo de', text: 'patience' }, { q: 'une pincée d’', text: 'humour' }, { q: 'beaucoup d’', text: 'écoute' }, { q: 'un peu de', text: 'temps' }], result: 'À partager sans modération !' },
  domino: { items: ['Je me couche tard.', 'Je dors mal.', 'Je rate mon réveil.'], end: 'Je suis en retard !' },
  position: { items: [{ prep: 'sur', ex: 'sur la boîte' }, { prep: 'sous', ex: 'sous la table' }, { prep: 'dans', ex: 'dans la boîte' }, { prep: 'devant', ex: 'devant la boîte' }, { prep: 'derrière', ex: 'derrière la boîte' }, { prep: 'entre', ex: 'entre les deux boîtes' }] },
  nombre: { n: '92', parts: [{ v: '4 × 20', text: 'quatre-vingt' }, { v: '12', text: 'douze' }], say: 'quatre-vingt-douze', others: [{ who: 'en Belgique', text: 'nonante-deux' }, { who: 'en Suisse', text: 'nonante-deux' }] },
  heure: { items: [{ t: '8:15', text: 'huit heures et quart' }, { t: '12:30', text: 'midi et demi' }, { t: '19:45', text: 'huit heures moins le quart', note: 'du soir' }] },
  pronom: { from: 'Je mange *la pomme*.', pron: 'la', rule: 'COD, féminin', to: 'Je *la* mange.', en: 'I eat it.', more: ['Je lis le livre. → Je *le* lis.', 'Je parle à Paul. → Je *lui* parle.'] },
  // boards-kit3.mjs (2026-12-23)
  certitude: { items: [{ text: 'C’est sûr et certain.', p: 100, mean: 'aucun doute' }, { text: 'Sans doute.', p: 75, mean: 'attention : probablement !' }, { text: 'Peut-être.', p: 50, mean: 'on verra' }, { text: 'Ça m’étonnerait.', p: 10, mean: 'je n’y crois pas' }] },
  loupe: { sentence: 'Il est *plutôt* sympa.', en: 'He is rather nice.', items: ['plutôt = assez', 'un peu moins fort que « très »', 'à ne pas confondre avec « plus tôt »'] },
  feu: { title: 'Dire non à son chef', items: [{ c: 'vert', text: 'Je suis désolée, je ne peux pas.' }, { c: 'orange', text: 'Non, pas ce soir.' }, { c: 'rouge', text: 'Laisse tomber !' }] },
  decision: { title: 'Tu ou vous ?', items: [{ q: 'C’est un enfant ?', oui: 'tu' }, { q: 'C’est un ami ou un proche ?', oui: 'tu' }], end: 'vous, c’est plus sûr !' },
  lettres: { word: 'dépaysement', clue: 'Ce qu’on ressent loin de chez soi.', show: [0, 4], en: 'change of scenery' },
  croises: { across: 'bonjour', down: 'soir', clueA: 'On le dit en arrivant.', clueD: 'Il commence vers dix-huit heures.' },
  podium: { title: 'Les fromages préférés de Mathieu', items: [{ text: 'le comté', note: 'dix-huit mois !' }, 'le camembert', 'le roquefort'] },
  camembert: { title: 'Mon dimanche', items: [{ text: 'dormir', p: 45 }, { text: 'manger', p: 25 }, { text: 'lire', p: 20 }, { text: 'faire du sport', p: 10 }], note: 'Dix pour cent, c’est déjà bien !' },
  jours: { items: [{ d: -2, text: 'J’*ai acheté* un billet.' }, { d: -1, text: 'J’*ai fait* ma valise.' }, { d: 0, text: 'Je *pars* !' }, { d: 1, text: 'Je *vais visiter* Lyon.' }, { d: 2, text: 'Je *rentrerai* tard.' }] },
  regions: { items: [{ r: 'paris', text: 'un pain au chocolat' }, { r: 'sudouest', text: 'une chocolatine' }, { r: 'nord', text: 'un petit pain' }, { r: 'alsace', text: 'un petit pain au chocolat' }], note: 'Et le débat n’est pas fini…' },
  corps: { items: [{ part: 'tete', text: 'avoir la tête dans les nuages', mean: 'être distrait' }, { part: 'coeur', text: 'avoir le cœur sur la main', mean: 'être généreux' }, { part: 'bras', text: 'baisser les bras', mean: 'abandonner' }, { part: 'pied', text: 'se lever du pied gauche', mean: 'être de mauvaise humeur' }] },
  immeuble: { items: [{ n: 0, text: 'la boulangerie' }, { n: 1, text: 'Madame Petit' }, { n: 3, text: 'Léa' }] },
  email: { items: [{ part: 'l’objet', text: 'Demande de rendez-vous', tip: 'court et clair' }, { part: 'la salutation', text: 'Madame, Monsieur,' }, { part: 'la demande', text: 'Je souhaiterais prendre rendez-vous la semaine prochaine.', tip: 'conditionnel = poli' }, { part: 'la formule finale', text: 'Bien cordialement, Léa Martin' }] },
  panneaux: { items: [{ s: 'interdit', text: 'Défense de fumer', mean: 'on n’a pas le droit' }, { s: 'danger', text: 'Attention à la marche', mean: 'regardez vos pieds !' }, { s: 'sortie', text: 'Sortie de secours', mean: 'en cas d’urgence' }] },
  roue: { verb: 'prendre', items: [{ text: 'prendre le train', en: 'to take the train' }, { text: 'prendre un café', en: 'to have a coffee' }, { text: 'prendre une décision', en: 'to make a decision' }, { text: 'prendre froid', en: 'to catch a cold' }, { text: 'prendre son temps', en: 'to take one’s time' }] },
  bd: { items: [{ icon: 'sommeil', text: 'Je dors profondément.', bubble: 'Zzz…' }, { icon: 'stress', text: 'Huit heures et demie !', bubble: 'Oh non !' }, { icon: 'travail', text: 'J’arrive en retard au bureau.', bubble: 'Désolé !' }] },
  contraires: { items: [{ a: 'bruyant', b: 'silencieux' }, { a: 'avare', b: 'généreux' }, { a: 'se souvenir', b: 'oublier' }] },
  homophones: { ipa: '/vɛʁ/', items: [{ text: 'vert', mean: 'la couleur' }, { text: 'un verre', mean: 'pour boire' }, { text: 'vers', mean: 'vers midi, vers la gare' }, { text: 'un ver', mean: 'dans la pomme !' }] },
  intonation: { items: [{ text: 'Tu viens ?', shape: 'monte', mean: 'une question' }, { text: 'Tu viens.', shape: 'descend', mean: 'une affirmation' }, { text: 'Tu viens !', shape: 'bosse', mean: 'une surprise' }] },
  retenir: { items: ['On dit *vous* à quelqu’un qu’on ne connaît pas.', 'On peut demander : « On se tutoie ? »', 'En cas de doute, on *écoute* l’autre.'] },
  // ---- kit 4 (boards-kit4.mjs) ----
  phrasetrain: { items: [{ text: 'Hier soir,', role: 'quand ?' }, { text: 'ma sœur', role: 'qui ?' }, { text: 'a préparé', role: 'verbe' }, { text: 'une tarte', role: 'quoi ?' }], en: 'Last night my sister made a tart.' },
  parapluie: { word: 'les transports', items: ['le métro', 'le bus', 'le tramway', 'le vélo'] },
  aimant: { word: 'prendre', items: ['une douche', 'le train', { text: 'une question', ok: false }, 'un café', { text: 'une erreur', ok: false }] },
  tiroirs: { items: [{ head: 'le matin', text: 'Je bois mon café sans téléphone.' }, { head: 'le midi', text: 'Je marche dix minutes dehors.' }, { head: 'le soir', text: 'J’écris trois lignes dans mon carnet.' }] },
  ballons: { items: ['le regard des autres', 'mes vieilles erreurs', 'la perfection'], keep: 'Ce que j’aime vraiment.' },
  pont: { left: 'Je n’ose pas parler.', right: 'Je parle avec plaisir !', items: ['écouter souvent', 'répéter à voix haute', 'parler cinq minutes'] },
  sablier: { items: [{ tag: 'depuis', text: 'J’habite ici depuis deux ans.', mean: 'et ça continue' }, { tag: 'pendant', text: 'J’ai attendu pendant une heure.', mean: 'c’est fini' }, { tag: 'il y a', text: 'Je suis arrivée il y a un mois.', mean: 'un moment du passé' }] },
  appel: { items: [{ who: 'l', text: 'Allô, bonjour ! C’est Léa.' }, { who: 'r', text: 'Ne quittez pas, je vous le passe.' }, { who: 'l', text: 'Merci, je patiente.' }, { who: 'r', text: 'Il est occupé. Un message ?' }] },
  fusee: { items: ['Je choisis une seule chose.', 'Je prépare tout la veille.', 'Je commence cinq minutes.'], goal: 'C’est lancé !' },
  graines: { items: [{ text: 'une page par jour', grow: '12 livres par an' }, { text: 'un mot nouveau', grow: 'une vraie conversation' }, { text: 'un « merci »', grow: 'une belle amitié' }] },
  boussole: { items: [{ d: 'N', text: 'continuer comme avant' }, { d: 'E', text: 'essayer autre chose' }, { d: 'O', text: 'demander conseil' }, { d: 'S', text: 'faire une pause' }], to: 'E' },
  engrenages: { items: ['Je dors mieux', 'J’ai plus d’énergie', 'Je bouge plus'], note: 'Un petit changement met tout en marche.' },
  thermometre: { items: [{ text: 'Je suis un peu agacée.', v: 25 }, { text: 'Ça commence à m’énerver.', v: 50 }, { text: 'Je suis en colère.', v: 75 }, { text: 'Je suis furieuse !', v: 100 }] },
  miroir: { left: { head: 'Elle dit', text: '« *Je* suis fatiguée, *mon* chat dort. »' }, right: { head: 'Il raconte', text: 'Elle dit qu’*elle* est fatiguée et que *son* chat dort.' }, items: [{ a: 'je', b: 'elle' }, { a: 'mon', b: 'son' }] },
  cle: { key: '-tion', rule: 'Les mots en *-tion* sont féminins : *la* situation, *une* question.', items: ['un bastion', 'un cation (en chimie)'] },
  ligne: { n: '6', items: [{ text: 'Réveil', sub: '7 h' }, { text: 'Petit-déjeuner', sub: '7 h 30' }, { text: 'Marche', sub: '8 h' }, { text: 'Bureau', sub: '9 h' }] },
  valise: { items: ['un bon livre', 'des chaussures confortables', 'ma curiosité', 'un carnet', 'du temps'], go: 'En route !' },
  cible: { items: [{ text: 'C’est bien.', ring: 3 }, { text: 'C’est très réussi.', ring: 1 }, { text: 'Ton dessin me touche, surtout la lumière.', ring: 0 }] },
  tirelire: { items: [{ text: 'un café à la maison', n: '+ 2 €' }, { text: 'le déjeuner préparé', n: '+ 9 €' }, { text: 'un trajet à vélo', n: '+ 4 €' }], total: '15 € par jour !' },
  rideau: { q: 'Comment dit-on « to miss someone » ?', answer: 'Tu me manques.', en: 'literally: you are missing to me' },
  // ---- kit 5 (boards-kit5.mjs) ----
  course: { items: [{ r: 'lievre', text: 'Trois heures le dimanche, puis plus rien.', v: 45 }, { r: 'tortue', text: 'Dix minutes, tous les jours.', v: 100 }] },
  poupees: { items: ['Je suis en retard.', 'Je me lève trop tard.', 'Je regarde mon téléphone la nuit.', 'J’ai peur de m’ennuyer.'] },
  declic: { before: 'Je dois parler sans aucune faute.', after: 'On me comprend, même avec des fautes !' },
  filtre: { items: ['les messages', 'les listes', 'les comparaisons', 'les « il faut »'], keep: 'Passer du temps ensemble.' },
  rythme: { items: [{ text: 'Demain matin,', syl: 4 }, { text: 'je prends le train', syl: 4 }, { text: 'pour Lyon.', syl: 2 }], en: 'Tomorrow morning I am taking the train to Lyon.' },
  vague: { items: ['Le stress arrive.', 'Il est très fort.', 'Je respire, il redescend.'] },
  machine: { rule: 'adjectif → adverbe', items: [{ a: 'lente', b: 'lente*ment*' }, { a: 'douce', b: 'douce*ment*' }, { a: 'heureuse', b: 'heureuse*ment*' }] },
  bouclier: { items: [{ a: '« Tu parles trop lentement ! »', b: '« Oui, je choisis mes mots. »' }, { a: '« Tu as un accent. »', b: '« Bien sûr, je viens d’ailleurs ! »' }] },
  ephemeride: { items: [{ day: 'lundi', text: 'J’écris une seule phrase.' }, { day: 'mardi', text: 'J’en écris deux.' }, { day: 'jeudi', text: 'J’ai rempli une page !' }] },
  enquete: { items: ['Il regarde sa montre.', 'Il répond « mmh, mmh ».', 'Il a déjà mis son manteau.'], answer: 'Il veut partir !' },
  // ---- kit 6 (boards-kit6.mjs) ----
  funambule: { left: 'Je veux tout contrôler.', right: 'Je laisse tout tomber.', center: 'Je fais de mon mieux.' },
  des: { items: ['Racontez votre matin.', 'Décrivez votre rue.', 'Parlez d’un bon repas.', 'Présentez un ami.'], pick: 2 },
  batterie: { start: 50, items: [{ text: 'une réunion de deux heures', n: -30 }, { text: 'un café avec une amie', n: 40 }, { text: 'une promenade au soleil', n: 30 }] },
  mur: { items: ['la peur de se tromper', 'le manque de temps', 'l’avis des autres'], behind: 'Le plaisir de parler !' },
  papillon: { items: ['J’écoute beaucoup.', 'Je répète, seul chez moi.', 'Je parle avec les autres !'] },
  aiguillage: { title: 'Être ou avoir ?', haut: 'avec être', bas: 'avec avoir', items: [{ text: 'partir', to: 'haut' }, { text: 'manger', to: 'bas' }, { text: 'venir', to: 'haut' }, { text: 'finir', to: 'bas' }, { text: 'rester', to: 'haut' }] },
  chateau: { items: ['le sport', 'le régime', 'les langues', 'se lever à 5 h', 'le journal'], lesson: 'Une seule chose à la fois.' },
  echo: { items: ['Je voudrais un café.', 'Avec plaisir !'], en: 'I would like a coffee. — With pleasure!' },
  passeport: { items: [{ lieu: 'Lyon', text: 'ma première quenelle' }, { lieu: 'Dakar', text: 'le thé chez Awa' }, { lieu: 'Québec', text: 'moins vingt degrés !' }, { lieu: 'Nice', text: 'un bain en avril' }] },
  pingpong: { items: ['Tu as passé un bon week-end ?', 'Oui, je suis allée au marché. Et toi ?', 'Moi, j’ai cuisiné. Tu aimes ça ?', 'Beaucoup ! Tu as fait quoi ?'] },
  // ---- kit 7 (boards-kit7.mjs) ----
  maison: { items: ['Écouter tous les jours.', 'Apprendre des phrases utiles.', 'Parler sans attendre la perfection.'] },
  noeud: { problem: 'Je suis débordée !', items: ['J’écris tout sur une feuille.', 'Je garde trois priorités.', 'Je demande de l’aide.'], result: 'Je respire mieux.' },
  itineraire: { items: [{ dir: 'droit', text: 'Allez tout droit.' }, { dir: 'gauche', text: 'Tournez à gauche.' }, { dir: 'rondpoint', text: 'Prenez le rond-point.' }, { dir: 'arrivee', text: 'Vous y êtes !' }] },
  vitesse: { title: 'On parle à quelle vitesse ?', items: [{ text: 'Je ne sais pas.', v: 15 }, { text: 'J’sais pas.', v: 55 }, { text: 'Chais pas !', v: 95 }] },
  coffre: { items: ['la patience', 'la curiosité', 'l’humour', 'le courage'] },
  sandwich: { items: [{ tag: 'merci', text: 'Merci pour ton travail, c’est clair.' }, { tag: 'à changer', text: 'La fin est un peu longue.' }, { tag: 'une idée', text: 'On pourrait couper une page.' }, { tag: 'encourager', text: 'Tu y es presque, continue !' }] },
  epeler: { word: 'Hélène', en: 'spelling a first name' },
  facture: { items: [{ text: 'regarder des vidéos', n: '1 h 30' }, { text: 'chercher mes clés', n: '20 min' }, { text: 'répondre aux messages', n: '50 min' }], total: '2 h 40' },
  bingo: { items: ['d’ailleurs', 'du coup', 'quand même', 'en fait', 'bref', 'tu vois'], hits: [{ i: 1 }, { i: 3 }, { i: 4 }] },
  palette: { items: [{ c: 'rouge', text: 'voir rouge', mean: 'être très en colère' }, { c: 'bleu', text: 'avoir une peur bleue', mean: 'avoir très peur' }, { c: 'rose', text: 'voir la vie en rose', mean: 'être optimiste' }] },
  animaux: { items: [{ a: 'chat', text: 'donner sa langue au chat', mean: 'ne pas trouver la réponse' }, { a: 'loup', text: 'avoir une faim de loup', mean: 'avoir très faim' }, { a: 'poule', text: 'avoir la chair de poule', mean: 'frissonner' }] },
  gourmand: { items: [{ f: 'salade', text: 'raconter des salades', mean: 'dire des mensonges' }, { f: 'gateau', text: 'la cerise sur le gâteau', mean: 'le petit plus' }, { f: 'poire', text: 'couper la poire en deux', mean: 'faire un compromis' }] },
  rumeur: { items: ['Léa a pris un jour de repos.', 'Léa est un peu malade.', 'Léa est à l’hôpital !', 'Léa a quitté le pays !!'] },
  tribunal: { cause: 'Faut-il se lever à cinq heures ?', items: [{ side: 'contre', text: 'On dort moins.' }, { side: 'pour', text: 'Tout est calme.' }, { side: 'contre', text: 'Le soir, on est épuisé.' }, { side: 'pour', text: 'On a du temps pour soi.' }], verdict: 'Ça dépend de vous !' },
  chrono: { q: 'Le contraire de « facile » ?', answer: 'difficile', en: 'difficult', sec: 5 },
  semaine: { items: [{ j: 0, m: 'matin', text: 'cours de français' }, { j: 1, m: 'soir', text: 'dîner avec Paul' }, { j: 3, m: 'midi', text: 'une marche au parc' }, { j: 5, m: 'matin', text: 'le marché' }, { j: 6, m: 'midi', text: 'rien du tout !' }] },
  appartement: { items: [{ p: 'entree', text: 'Je pose mes clés ici.' }, { p: 'salon', text: 'Je lis sur le canapé.' }, { p: 'cuisine', text: 'Je prépare le café.' }, { p: 'chambre', text: 'Pas de téléphone !' }] },
  cercle: { kind: 'vicieux', items: ['Je dors mal.', 'Je bois trop de café.', 'Je suis stressée.'] },
  volume: { high: '« Tu vas te tromper ! »', low: 'Et si j’essayais quand même ?' },
  arbre: { items: [{ r: 'mere', nom: 'Anne' }, { r: 'pere', nom: 'Marc' }, { r: 'soeur', nom: 'Julie' }, { r: 'grandmere', nom: 'Odette' }, { r: 'tante', nom: 'Claire' }, { r: 'cousin', nom: 'Hugo' }] },
  // ---- kit 8 (boards-kit8.mjs) ----
  telescope: { items: [{ when: 'dans cinq minutes', text: 'Je *vais partir*.' }, { when: 'demain', text: 'Je *vais voir* ma sœur.' }, { when: 'un jour', text: 'Je *vivrai* au bord de la mer.' }] },
  flash: { decor: ['Il pleuvait.', 'Je lisais tranquillement.', 'Tout le monde dormait.'], action: 'Quelqu’un a frappé !' },
  levier: { items: [{ si: 'Si tu as le temps,', alors: 'on *prendra* un café.' }, { si: 'Si j’étais riche,', alors: 'je *voyagerais* toujours.' }, { si: 'Si j’avais su,', alors: 'je *serais venue*.' }] },
  pince: { sujet: 'Je', verbe: 'comprends', neg: 'pas', suite: 'tout.', alts: ['plus', 'jamais', 'rien'], en: 'I don’t understand everything.' },
  comparer: { items: [{ a: 'le train', b: 'la voiture', rel: 'plus', text: 'Le train est *plus* rapide que la voiture.' }, { a: 'le bus', b: 'le taxi', rel: 'moins', text: 'Le bus est *moins* cher que le taxi.' }, { a: 'Léa', b: 'Mathieu', rel: 'aussi', text: 'Léa est *aussi* bavarde que Mathieu.' }] },
  accord: { items: [{ nom: 'une robe', adj: 'vert', fin: 'e' }, { nom: 'des sacs', adj: 'vert', fin: 's' }, { nom: 'des chaussures', adj: 'vert', fin: 'es' }] },
  ascenseur: { items: [{ text: 'T’as pas un stylo ?', tag: 'entre amis' }, { text: 'Tu peux me prêter un stylo ?', tag: 'avec un collègue' }, { text: 'Pourriez-vous me prêter un stylo ?', tag: 'poli' }, { text: 'Auriez-vous l’amabilité de me prêter un stylo ?', tag: 'très soutenu' }] },
  fleur: { word: 'le temps', items: ['prendre son temps', 'perdre son temps', 'gagner du temps', 'passer du temps', 'avoir le temps', 'à temps'] },
  piege: { wrong: 'Je suis froid.', right: 'J’ai froid.', en: 'I am cold.' },
  fantomes: { word: 'longtemps', mutes: [3, 7, 8], say: 'On entend : « lon-tan »' },
  grenouille: { items: ['in', 'cro', 'ya', 'ble'], word: 'incroyable', en: 'unbelievable' },
  fusion: { items: [{ a: 'à', b: 'le', c: 'au marché' }, { a: 'de', b: 'le', c: 'du pain' }, { a: 'à', b: 'les', c: 'aux enfants' }, { a: 'de', b: 'les', c: 'des voisins' }] },
  memory: { items: [{ a: 'se dépêcher', b: 'to hurry' }, { a: 'bavarder', b: 'to chat' }, { a: 'oublier', b: 'to forget' }] },
  bibliotheque: { heads: ['noms', 'verbes', 'adjectifs'], items: [{ text: 'la joie', to: 0 }, { text: 'rire', to: 1 }, { text: 'joyeux', to: 2 }, { text: 'le rire', to: 0 }, { text: 'sourire', to: 1 }, { text: 'drôle', to: 2 }, { text: 'l’humour', to: 0 }, { text: 'plaisanter', to: 1 }] },
  dictionnaire: { word: 'flâner', nature: 'verbe du 1er groupe', sens: ['Se promener sans but.', 'Prendre son temps, ne pas se presser.'], ex: 'On a flâné toute la journée.' },
  tapuscrit: { text: 'On n’apprend pas une langue en un jour, on l’apprend un jour après l’autre.', author: '— Léa' },
  gazette: { journal: 'Le Matin de Léa', head: 'Elle ose enfin commander en français !', items: ['Un café, un croissant et beaucoup de courage.', 'Le serveur a tout compris.', 'Elle promet de recommencer demain.'] },
  tuner: { items: [{ st: 'Info', text: '« Il est huit heures, voici les titres. »' }, { st: 'Météo', text: '« Des averses sur tout le pays. »' }, { st: 'Musique', text: '« Et maintenant, une chanson douce. »' }] },
  nuagemots: { items: [{ text: 'la fatigue', w: 2 }, { text: 'le repos', w: 3 }, { text: 'dormir', w: 2 }, { text: 'une sieste', w: 1 }, { text: 'souffler', w: 2 }, { text: 'une pause', w: 3 }, { text: 'le calme', w: 1 }, { text: 'ralentir', w: 2 }] },
  jackpot: { reels: [['Je voudrais', 'Je vais prendre', 'On peut avoir'], ['un café', 'une carafe d’eau', 'l’addition'], ['s’il vous plaît.', 'pour deux.', 'maintenant ?']] },
  piano: { items: ['Il', 'n’y', 'a', 'pas', 'de', 'quoi !'], en: 'You’re welcome!' },
  fuseaux: { items: [{ ville: 'Montréal', h: '7:30', text: 'On prend le petit-déjeuner.' }, { ville: 'Paris', h: '13:30', text: 'On déjeune.' }, { ville: 'Hanoï', h: '19:30', text: 'On dîne en famille.' }] },
  menu: { resto: 'Chez Gérard', items: [{ tag: 'entrée', text: 'une soupe à l’oignon', prix: '7 €' }, { tag: 'plat', text: 'un bœuf bourguignon', prix: '15 €' }, { tag: 'dessert', text: 'une tarte aux pommes', prix: '6 €' }] },
  panier: { items: [{ q: 'un kilo de', text: 'tomates' }, { q: 'un pot de', text: 'confiture' }, { q: 'une douzaine', text: 'd’œufs' }, { q: 'un litre de', text: 'lait' }, { q: 'une tranche', text: 'de jambon' }] },
  penderie: { items: [{ v: 'pull', text: 'un pull en laine' }, { v: 'robe', text: 'une robe d’été' }, { v: 'pantalon', text: 'un pantalon' }, { v: 'manteau', text: 'un manteau chaud' }, { v: 'chapeau', text: 'un chapeau de paille' }] },
  saisons: { items: [{ s: 'printemps', text: 'Je commence.' }, { s: 'ete', text: 'Je profite.' }, { s: 'automne', text: 'Je trie.' }, { s: 'hiver', text: 'Je me repose.' }] },
  photomaton: { items: [{ e: 'joie', text: 'Je suis aux anges !' }, { e: 'colere', text: 'Je suis furieux.' }, { e: 'surprise', text: 'Je n’en reviens pas.' }, { e: 'gene', text: 'Je suis mal à l’aise.' }] },
  plongee: { items: ['Je suis énervée.', 'En fait, je suis blessée.', 'J’avais besoin d’aide.', 'J’ai peur de déranger.'] },
  marelle: { items: ['J’écoute.', 'Je répète.', 'J’écris.', 'Je parle.', 'Je recommence.'] },
  phare: { items: ['ce que je sais déjà', 'qui peut m’aider', 'le premier petit pas'] },
  bouteille: { text: 'Chère moi dans un an, j’espère que tu parles français *sans avoir peur*.', from: '— Léa, janvier' },
  bocal: { items: ['la santé, la famille, les amis', 'le travail, la maison', 'les messages, les petites courses'] },
  goutte: { items: ['le réveil qui ne sonne pas', 'le bus en retard', 'la réunion trop longue'], drop: 'plus de café !' },
  plante: { items: [{ text: 'un mot gentil' }, { text: 'du temps' }, { text: 'les comparaisons', ok: false }, { text: 'un peu de curiosité' }] },
  ancre: { items: ['trop de travail', 'une mauvaise nouvelle', 'le doute'], ancre: 'Ma marche du matin.' },
  masque: { items: [{ dehors: '« Tout va bien ! »', dedans: 'Je suis épuisée.' }, { dehors: '« Ce n’est pas grave. »', dedans: 'Ça m’a fait de la peine.' }] },
  cocotte: { items: ['Je ne dis rien.', 'Je souris quand même.', 'Je dors mal.'], release: 'J’en parle à une amie.' },
  velo: { items: ['les sous-titres', 'le dictionnaire', 'mes notes'], result: 'Je comprends tout seul !' },
  lunettes: { flou: 'Il est nul, ce cours…', clair: 'J’étais *fatiguée*, ce jour-là.' },
  labyrinthe: { items: ['tout apprendre par cœur', 'changer d’appli chaque semaine', 'attendre d’être prêt'], sortie: 'Parler un peu chaque jour.' },
  rebond: { chute: 'J’ai raté mon examen.', rebond: 'J’ai compris comment travailler.' },
  constellation: { items: ['un cours de dessin', 'une rencontre', 'un vieux carnet', 'un voyage à Lyon', 'une idée'], nom: 'mon nouveau métier' },
  tricot: { items: ['lundi : dix minutes', 'mardi : dix minutes', 'mercredi : dix minutes', 'jeudi : dix minutes'], result: 'Une vraie habitude !' },
  avion: { items: ['Je décolle : l’enthousiasme.', 'Les turbulences : le doute.', 'Je vole : la routine.', 'J’atterris : le résultat.'] },
  orbite: { centre: 'moi', items: ['mes proches', 'mon travail', 'mes loisirs', 'mes projets'] },
  jongleur: { items: ['les enfants', 'le travail', 'le ménage', 'le sport', 'les amis'], lesson: 'Je pose une balle.' },
  cadeau: { items: ['On l’ouvre le matin.', 'Il fait du bruit.', 'Il sent bon.'], gift: 'le café', en: 'coffee' },
  ecluse: { items: ['J’attends.', 'Je respire.', 'Je laisse monter.'], result: 'Et je repars plus haut.' },
  ombre: { peur: 'Tout le monde va se moquer de mon accent !', realite: 'On m’a juste demandé d’où je venais.' },
  corde: { left: 'Je reste chez moi', right: 'Je sors', items: [{ text: 'Il pleut.', side: 'l' }, { text: 'Mes amis m’attendent.', side: 'r' }, { text: 'Je suis fatigué.', side: 'l' }, { text: 'Ça me fera du bien.', side: 'r' }, { text: 'J’ai promis !', side: 'r' }], win: 'r' },
  // ---- kit 9 (boards-kit9.mjs) ----
  tampon: { items: [{ art: 'le', text: 'problème' }, { art: 'la', text: 'plage' }, { art: 'l’', text: 'été' }, { art: 'les', text: 'vacances' }] },
  photocopieuse: { items: [{ un: 'un cheval', des: 'des chev*aux*' }, { un: 'un bijou', des: 'des bijou*x*' }, { un: 'un œil', des: 'des *yeux*' }] },
  cassette: { now: 'Je suis là !', items: ['Je viens de garer le vélo.', 'Je viens de finir mon cours.'] },
  motsmeles: { items: ['voyage', 'valise', 'billet', 'départ'] },
  bouches: { items: [{ s: 'u', ex: 'la r*u*e' }, { s: 'ou', ex: 'la r*ou*e' }, { s: 'i', ex: 'la v*i*e' }] },
  virelangue: { text: 'Les chaussettes de l’archiduchesse sont-elles sèches ?' },
  ponctuation: { phrase: 'Tu viens', items: [{ p: '?', text: 'Je pose une question.' }, { p: '!', text: 'Je suis pressée.' }, { p: '…', text: 'J’hésite un peu.' }] },
  ciseaux: { items: [{ court: 'appart', reste: 'ement', mean: 'l’endroit où on habite' }, { court: 'prof', reste: 'esseur', mean: 'la personne qui enseigne' }, { court: 'ordi', reste: 'nateur', mean: 'une machine pour travailler' }] },
  verlan: { items: [{ a: ['mé', 'chant'], b: 'chanmé', mean: 'génial (très familier)' }, { a: ['lou', 'che'], b: 'chelou', mean: 'bizarre' }] },
  interjections: { items: [{ mot: 'Bof !', sens: 'Ça ne me plaît pas trop.' }, { mot: 'Aïe !', sens: 'J’ai mal.' }, { mot: 'Oh là là !', sens: 'Je suis surprise.' }] },
  postale: { lieu: 'Annecy', text: 'Il fait beau, le lac est magnifique. On mange trop de fromage ! À bientôt.', de: 'Léa' },
  gomme: { text: '[Du coup,] je pense [en fait] que c’est [genre] une bonne idée.', note: 'Plus court, plus clair !' },
  montagnesrusses: { items: [{ text: 'J’ai compris un film !', h: 80 }, { text: 'Je n’ai rien compris au téléphone.', h: 10 }, { text: 'On m’a félicitée.', h: 95 }, { text: 'Je continue.', h: 55 }] },
  telecommande: { items: [{ b: 'pause', text: 'Je respire.' }, { b: 'muet', text: 'Je n’écoute pas les critiques.' }, { b: 'play', text: 'Je reprends doucement.' }] },
  notifs: { items: ['« T’es où ? »', '3 nouveaux messages', '« N’oublie pas la réunion ! »'], silence: 'Enfin, le silence.' },
  cerveau: { items: ['le travail', 'une chanson', 'la liste de courses', 'ce que j’ai dit hier'] },
  guirlande: { items: ['une phrase par jour', 'un film sans sous-titres', 'une recette en français', 'un appel à Léa', 'un poème'] },
  fourmis: { items: ['Moi, je cuisine.', 'Toi, tu ranges.', 'Lui, il porte.'], charge: 'le déménagement' },
  ricochet: { items: ['Je dis bonjour.', 'La voisine sourit.', 'On discute.', 'On devient amies.'] },
  boomerang: { envoi: 'un mot gentil', retour: 'un vrai sourire' },
  pansement: { blessure: '« C’est nul. »', items: ['« Je suis là. »', '« Prends ton temps. »', '« Tu as le droit d’être triste. »'] },
  sacados: { items: ['l’avis des autres', 'les vieux regrets', 'le « il faut »'], leger: 'Je marche plus léger.' },
  minuteur: { items: [{ t: '25 min', text: 'Je travaille.' }, { t: '5 min', text: 'Je fais une pause.' }, { t: '25 min', text: 'Je m’y remets.' }] },
  toile: { items: [{ text: 'écouter', v: 50, to: 85 }, { text: 'parler', v: 20, to: 65 }, { text: 'lire', v: 60, to: 90 }, { text: 'écrire', v: 30, to: 60 }, { text: 'oser', v: 15, to: 80 }], avant: 'en janvier', apres: 'aujourd’hui' },
  courbe: { items: [{ text: 'Tout est nouveau.', v: 10 }, { text: 'Ça va vite !', v: 60 }, { text: 'Le plateau.', v: 64 }, { text: 'Ça repart.', v: 95 }] },
  curseurs: { items: [{ text: 'travail', v: 60 }, { text: 'sommeil', v: 90 }, { text: 'écrans', v: 20 }, { text: 'amis', v: 70 }] },
  sondage: { q: 'Plutôt matin ou soir ?', items: [{ text: 'du matin', n: 35 }, { text: 'du soir', n: 50 }, { text: 'ça dépend', n: 15 }] },
  tapis: { items: [{ text: 'J’ai allé au marché.', ok: false }, { text: 'Je suis allée au marché.' }, { text: 'Je suis arrivée tôt.' }] },
  chapitres: { items: [{ text: 'Je découvre la ville.' }, { text: 'Je me sens seule.' }, { text: 'Je trouve ma bande.' }] },
  avent: { items: ['un appel à ma grand-mère', 'une balade sous la neige', 'un chocolat chaud', 'une lettre', 'un film de Noël', 'une sieste'] },
  // boards-kit10.mjs
  mixeur: { items: [{ a: 'français', b: 'anglais', mot: 'franglais' }, { a: 'courrier', b: 'électronique', mot: 'courriel', mean: 'un e-mail' }] },
  robot: { items: [{ ordre: 'Rang*e* ta chambre !', fait: 'Elle est rangée.' }, { ordre: 'Fai*s* du café !', fait: 'Il est prêt.' }, { ordre: 'Vien*s* ici !', fait: "J'arrive." }] },
  traducteur: { items: [{ en: 'I miss you.', mot: 'Je manque toi.', fr: 'Tu me manques.' }, { en: "I'm hot.", mot: 'Je suis chaud.', fr: "J'*ai* chaud." }, { en: 'It makes sense.', mot: 'Ça fait du sens.', fr: 'C’est logique.' }] },
  accordeon: { items: ['Je lis.', 'Je lis un roman.', 'Le soir, je lis un roman policier.', 'Le soir, je lis un roman policier au fond de mon lit.'] },
  balancoire: { items: ['Tantôt je suis motivée.', 'Tantôt je suis fatiguée.', 'Tantôt je sors.', 'Tantôt je reste au lit.'] },
  interphone: { items: [{ qui: 'ma voisine', dit: 'Bonjour, vous allez bien ?' }, { qui: 'mon ami', dit: 'Salut, monte !' }, { qui: 'le facteur', dit: 'Bonjour, je descends.' }] },
  repondeur: { items: [{ qui: 'Maman', h: '9 h 05', msg: 'Rappelle-moi quand tu peux.' }, { qui: 'Le dentiste', h: '11 h 30', msg: 'Votre rendez-vous est déplacé à jeudi.' }, { qui: 'Mathieu', h: '18 h', msg: "J'ai encore oublié mes clés chez toi." }] },
  departs: { items: [{ h: '8 h 12', dest: 'Lyon', etat: "à l'heure" }, { h: '9 h 40', dest: 'Bordeaux', etat: 'en retard' }, { h: '10 h 05', dest: 'Marseille', etat: 'supprimé' }] },
  distributeur: { items: [{ code: 'A1', text: 'Ça marche !' }, { code: 'A2', text: 'Pas de souci.' }, { code: 'B1', text: 'Avec plaisir.' }, { code: 'B2', text: 'Tant pis.' }] },
  chapeau: { items: ['un lapin', 'une idée', 'un vieux souvenir', 'un mot rare'] },
  peche: { items: ['une arête', 'un hameçon', 'mordre', 'patienter'] },
  clap: { items: ['Je suis allé au coiffeur.', 'Je suis allé à le coiffeur.', 'Je suis allé *chez le* coiffeur.'] },
  parachute: { items: [{ dur: "C'est raté.", doux: 'Ce n’est pas encore ça.' }, { dur: 'Tu as tort.', doux: 'Je ne suis pas sûre.' }, { dur: 'Tais-toi !', doux: 'Tu peux parler moins fort ?' }] },
  rayonsx: { items: [{ dit: 'Ça va.', pense: 'Je suis épuisé.' }, { dit: 'On verra.', pense: 'Probablement non.' }, { dit: 'C’est original…', pense: 'Je n’aime pas du tout.' }] },
  radar: { items: ["l'odeur du pain", 'un oiseau qui chante', 'le sourire du voisin', 'la lumière du soir'] },
  cardio: { items: [{ text: 'Je lis dans mon lit.', n: 58 }, { text: 'Je parle en public.', n: 110 }, { text: 'Je rate mon train !', n: 150 }] },
  aspirateur: { items: ['« Je suis trop vieille. »', '« Je suis nul en langues. »', '« On va se moquer de moi. »'], reste: "J'essaie, c'est tout." },
  oignon: { items: ['Je dis que tout va bien.', 'Je suis un peu énervé.', 'En fait, je suis triste.', "J'ai besoin de toi."] },
  marionnette: { items: ["l'avis des autres", 'la peur de rater', 'les habitudes'], libre: 'Je décide moi-même.' },
  grue: { items: ['dix minutes par jour', 'un petit carnet', 'une série en français', 'un vrai voyage'] },
  etoiles: { items: [{ text: 'la boulangerie du coin', n: 5 }, { text: 'le café de la gare', n: 2 }, { text: 'le petit hôtel', n: 4 }] },
  feucamp: { items: ['un but clair', 'une amie qui m’encourage', 'un peu de repos'], feu: 'Ma motivation revient !' },
  bougies: { items: [{ age: '6 ans', text: "J'apprends à lire." }, { age: '18 ans', text: 'Je quitte la maison.' }, { age: '30 ans', text: 'Je change de métier.' }, { age: '60 ans', text: "J'apprends le piano." }] },
  cerfvolant: { items: ['un compliment', 'une bonne nuit', 'un projet à deux', 'une victoire'] },
  tortue: { vite: 'Trois heures le lundi, puis plus rien.', lent: 'Dix minutes chaque jour.', fin: 'La régularité gagne.' },
  lunes: { items: ['Je comprends un mot.', 'Je comprends une phrase.', 'Je suis le film.', 'Je ris aux blagues !'] },
  oeuf: { items: ["J'y pense.", "J'en parle.", 'Je me prépare.'], eclos: 'Je me lance !' },
  volcan: { items: ['Il est en retard.', 'Il ne prévient pas.', 'Il rit.'], eruption: "J'en ai marre !" },
  chaussures: { items: [{ qui: 'moi', text: 'Il ne répond jamais.' }, { qui: 'lui', text: 'Je travaille de nuit.' }, { qui: 'sa mère', text: 'Il me manque aussi.' }] },
  halteres: { items: [{ kg: '1 mot', text: 'Je répète un mot.' }, { kg: '1 phrase', text: 'Je dis une phrase.' }, { kg: '5 min', text: 'Je parle cinq minutes.' }, { kg: '1 h', text: 'Je tiens une soirée.' }] },
};
const LINES = [
  ['lea', 'Alors, on regarde ça ensemble ?', 'So, shall we look at this together?'],
  ['mat', 'Oui, avec plaisir, vas-y.', 'Yes, gladly, go ahead.'],
  ['lea', 'Nos auditeurs posent souvent cette question.', 'It is a question our listeners often ask.'],
  ['mat', 'Et la réponse est plutôt simple.', 'And the answer is rather simple.'],
  ['lea', 'Il suffit de bien regarder le tableau.', 'You just have to look at the board.'],
  ['mat', 'On prend notre temps, sans stress.', 'We take our time, no stress.'],
  ['lea', 'Voilà, maintenant tout est clair.', "There, now it's all clear."],
];

const BG = ['liege', 'craie', 'carnet'];
const modes = (opt('modes') || Object.keys(SAMPLES).join(',')).split(',');
const bad = modes.filter(m => !SAMPLES[m]); if (bad.length) { console.error(`unknown mode ${bad.join(', ')} (have: ${Object.keys(SAMPLES).join(', ')})`); process.exit(1); }

// fake word timings: 0.42 s per word, 0.5 s between chunks
const words = [], chunks = []; let t = 0.5;
const say = (who, fr, en, extra = {}) => {
  for (const w of fr.split(/\s+/)) { words.push({ s: +t.toFixed(2), e: +(t + 0.38).toFixed(2), t: w.replace(/[\[\]]/g, '') }); t += 0.42; }
  t += 0.5; chunks.push({ who, fr, en, ...extra });
};
say('lea', 'Bonjour à tous, voici tous nos tableaux.', 'Hello everyone, here are all our boards.');
const vocab = [], plan = [];
modes.forEach((m, k) => {
  const bg = opt('bg') || BG[k % 3], s = t;
  LINES.forEach(([who, fr, en], i) => {
    let text = fr; const extra = {};
    if (i === 0) extra.board = { mode: m, bg, ...SAMPLES[m] };
    if (i === LINES.length - 1) extra.boardEnd = true;
    if (m === 'word' && i === 1) { text = 'Oui, on va [éviter] les pièges.'; vocab.push({ tag: 'verbe', word: 'éviter', ipa: '/e.vi.te/', mean: 'to avoid', ex: "J'évite le café le soir.", exEn: 'I avoid coffee in the evening.' }); }
    say(who, text, en, extra);
  });
  plan.push({ mode: m, bg, s, e: t });
  say(k % 2 ? 'lea' : 'mat', 'Très bien, on continue.', 'Very good, let us go on.');   // gap → next board is a new session
});
if (!vocab.length) { say('mat', 'Un dernier mot : [éviter].', 'One last word: to avoid.'); vocab.push({ tag: 'verbe', word: 'éviter', ipa: '/e.vi.te/', mean: 'to avoid', ex: "J'évite le café le soir.", exEn: 'I avoid coffee in the evening.' }); }
const audioEnd = +(t + 0.5).toFixed(2);

// project skeleton (same files as tools/new-episode.mjs) — tools are copied fresh every run so build.mjs edits show up
fs.mkdirSync(path.join(DIR, 'assets'), { recursive: true }); fs.mkdirSync(path.join(DIR, 'compositions'), { recursive: true });
fs.rmSync(path.join(DIR, 'tools'), { recursive: true, force: true }); fs.mkdirSync(path.join(DIR, 'tools'));
for (const f of fs.readdirSync(path.join(TEMPLATE, 'tools'))) fs.copyFileSync(path.join(TEMPLATE, 'tools', f), path.join(DIR, 'tools', f));
for (const f of ['AGENTS.md', 'CLAUDE.md', 'hyperframes.json']) fs.copyFileSync(path.join(TEMPLATE, f), path.join(DIR, f));
const pkg = JSON.parse(fs.readFileSync(path.join(TEMPLATE, 'package.json'), 'utf8')); pkg.name = 'board-preview';
fs.writeFileSync(path.join(DIR, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
fs.writeFileSync(path.join(DIR, 'meta.json'), JSON.stringify({ id: 'board-preview', name: 'board-preview' }, null, 2) + '\n');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(audioEnd), '-q:a', '9', path.join(DIR, 'assets/voice.mp3')]);
fs.writeFileSync(path.join(DIR, 'assets/words.json'), JSON.stringify(words));
fs.writeFileSync(path.join(DIR, 'episode.json'), JSON.stringify({
  scene: opt('scene') || 'cafe', lea: opt('lea') || 'pull', mat: opt('mat') || 'denim', decor: [],
  audio: 'assets/voice.mp3', audioEnd, chunks, vocab }, null, 1));

execFileSync(process.execPath, [path.join(DIR, 'tools/build.mjs')], { cwd: DIR, stdio: 'inherit' });
// every sound effect once, 1.2 s apart → board-preview/sfx-samples.mp3 (to listen to the set on its own)
const { renderSfx, SFX_KINDS } = await import(path.join(DIR, 'tools/sfx.mjs'));
renderSfx(SFX_KINDS.map((k, i) => ({ t: 0.3 + i * 1.2, k })), 0.3 + SFX_KINDS.length * 1.2 + 0.5, path.join(DIR, 'sfx-samples.wav'), path.join(DIR, 'sfx-samples.mp3'));
console.log(`sound effects: ${SFX_KINDS.join(' · ')} → board-preview/sfx-samples.mp3`);
console.log('\nboards (mode · bg · start–end s · snapshot at):');
for (const p of plan) console.log(`  ${p.mode.padEnd(12)} ${p.bg.padEnd(7)} ${p.s.toFixed(1).padStart(6)}–${p.e.toFixed(1).padEnd(6)} @ ${(p.e - 0.4).toFixed(1)}`);
const npx = a => execFileSync('npx', ['--yes', `hyperframes@${pkg.scripts.render.match(/hyperframes@([\d.]+)/)[1]}`, ...a], { cwd: DIR, stdio: 'inherit' });
if (flag('snapshot')) npx(['snapshot', '--at', plan.map(p => (p.e - 0.4).toFixed(2)).join(',')]);
if (flag('preview')) npx(['preview', '--background']);
