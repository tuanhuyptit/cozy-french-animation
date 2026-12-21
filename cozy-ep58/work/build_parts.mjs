import fs from 'node:fs';
import path from 'node:path';

const C = JSON.parse(fs.readFileSync('work/chunks.json', 'utf8'));
const E = [
  ...JSON.parse(fs.readFileSync('work/en_part1.json', 'utf8')),
  ...JSON.parse(fs.readFileSync('work/en_part2.json', 'utf8')),
  ...JSON.parse(fs.readFileSync('work/en_part3.json', 'utf8')),
];

if (C.length !== E.length) throw new Error(`Length mismatch: ${C.length} vs ${E.length}`);

// 14 vocab wraps (B1–B2, zero repeats from ep01..57)
const VOCAB_WRAPS = [
  [9, 'apparemment,', '[apparemment,]'],
  [48, 'nuancer', '[nuancer]'],
  [61, 'engager la conversation', '[engager la conversation]'],
  [106, 'gênée', '[gênée]'],
  [160, 'passes un entretien', '[passes un entretien]'],
  [213, 'désormais…', '[désormais…]'],
  [236, "partager l'addition.", "[partager l'addition.]"],
  [255, 'lâcher prise,', '[lâcher prise,]'],
  [293, 'spontanée,', '[spontanée,]'],
  [325, 'sans hésiter.', '[sans hésiter.]'],
  [385, 'carrément', '[carrément]'],
  [437, 'débarrassé.', '[débarrassé.]'],
  [449, 'préciser', '[préciser]'],
  [470, 'Comme quoi,', '[Comme quoi,]'],
];

// 8 explanation boards (8 distinct modes, rotating bg: liege / craie / carnet)
const BOARDS = {
  129: {
    board: {
      mode: 'compare',
      bg: 'liege',
      title: 'Les consignes données aux autres',
      left: {
        head: "Ce qu'elle croyait",
        sub: 'répété 15 fois',
        items: [
          { text: '« Ça m’agace la veille »', at: 1 },
          { text: '« Elle va dire non »', at: 3 },
        ],
      },
      right: {
        head: 'Ce que Léa voulait',
        sub: 'en réalité',
        items: [
          { text: '« Continue à me proposer »', at: 5 },
          { text: '« Même si je refuse souvent »', at: 7 },
        ],
      },
    },
  },
  136: { boardEnd: true },

  196: {
    board: {
      mode: 'innervoice',
      bg: 'craie',
      voice: 'Si personne ne remarque, personne ne verra si j’échoue.',
      replies: [
        { text: 'Essayer ≠ contrat à vie', at: 3 },
        { text: 'On peut tester sans pression', at: 5 },
      ],
      end: 'Se donner le droit',
    },
  },
  202: { boardEnd: true },

  244: {
    board: {
      mode: 'between',
      bg: 'carnet',
      q: 'Quel rôle jouer avec ses amis ?',
      left: 'Tout gérer seule',
      right: 'Ne plus être appelée',
      items: [
        { text: 'Dire qu’on en a assez', at: 3 },
        { text: 'Laisser les autres organiser', at: 7 },
      ],
      label: 'entre les deux',
    },
  },
  253: { boardEnd: true },

  310: {
    board: {
      mode: 'sort',
      bg: 'liege',
      title: 'Pas envie ou pas oser ?',
      left: { head: 'Pas envie', sub: 'même seul(e)', sym: '✗' },
      right: { head: 'Pas oser', sub: 'regard des autres', sym: '?' },
      items: [
        { text: 'Camping en décembre', side: 'l', at: 1 },
        { text: 'La chemise bleue', side: 'r', at: 2 },
        { text: 'Parler français', side: 'r', at: 4 },
      ],
    },
  },
  314: { boardEnd: true },

  350: {
    board: {
      mode: 'sketch',
      bg: 'carnet',
      title: 'En situation : parler français au travail',
    },
  },
  358: { boardEnd: true },

  367: {
    board: {
      mode: 'rescue',
      bg: 'craie',
      title: 'Répondre sans s’excuser',
      kit: 'en 5 secondes',
      phrases: [
        { text: 'Depuis ce matin.', when: 'répondre simplement', at: 1 },
        { text: 'Tu disais quoi pour la réunion ?', when: 'revenir au sujet', at: 2 },
        { text: 'J’en ai envie.', when: 'si la personne insiste', at: 6 },
      ],
    },
  },
  374: { boardEnd: true },

  427: {
    board: {
      mode: 'starter',
      bg: 'liege',
      title: 'Nuancer sa phrase',
      starters: ['J’ai du mal à…'],
      examples: [
        { lines: ['…faire le premier pas.'], at: 2 },
        { lines: ['…raconter quelque chose de drôle.'], at: 5 },
      ],
    },
  },
  434: { boardEnd: true },

  439: {
    board: {
      mode: 'steps',
      bg: 'carnet',
      title: 'Le défi des 7 jours',
      items: [
        { text: 'Choisir une histoire drôle', at: 0 },
        { text: '« Il faut que je te raconte un truc »', at: 2 },
        { text: 'La raconter une deuxième fois', at: 5 },
        { text: 'Voir ce qui change', at: 7 },
      ],
    },
  },
  446: { boardEnd: true },
};

// Emotes & reactions (natural, ≥ 3s apart per character)
const EMOTES = {
  2: { emote: 'question' },
  18: { emote: 'rire', react: 'rire' },
  27: { emote: 'surpris' },
  40: { emote: 'rire' },
  58: { emote: 'rire' },
  64: { react: 'rire' },
  82: { emote: 'surpris' },
  90: { emote: 'rire' },
  104: { emote: 'idee' },
  115: { emote: 'surpris' },
  122: { emote: 'surpris' },
  146: { emote: 'surpris' },
  156: { emote: 'gene' },
  170: { emote: 'rire' },
  182: { emote: 'rire' },
  190: { emote: 'question' },
  205: { emote: 'gene' },
  215: { emote: 'question' },
  235: { emote: 'surpris' },
  240: { emote: 'triste' },
  264: { emote: 'gene' },
  271: { emote: 'surpris' },
  290: { emote: 'surpris' },
  300: { emote: 'fatigue' },
  308: { emote: 'rire' },
  319: { emote: 'surpris' },
  340: { emote: 'idee' },
  360: { emote: 'gene' },
  387: { emote: 'rire' },
  393: { emote: 'coeur' },
  417: { emote: 'rire' },
  426: { emote: 'rire' },
  450: { emote: 'surpris' },
  461: { emote: 'surpris' },
  475: { emote: 'rire' },
  484: { emote: 'coeur' },
};

// Illustration bubbles (strictly outside stories, boards, and vocab cards, ≥ 10s apart)
const ILLUS = {
  34: { illus: 'etudes', label: 'le français vrai' },
  67: { illus: 'voyage', label: 'partir au dernier moment' },
  145: { illus: 'travail', label: 'les photocopies' },
  165: { illus: 'cafe', label: 'au café' },
  208: { illus: 'sante', label: 'prendre soin de soi' },
  260: { illus: 'telephone', label: 'prendre des nouvelles' },
  306: { illus: 'nature', label: 'le camping en décembre' },
  335: { illus: 'amis', label: 'en français' },
  414: { illus: 'lecture', label: 'la phrase du début' },
  455: { illus: 'coeur', label: 'The Cozy French' },
};
// Fix: coeur is not an ILLUS name! Use amis or cafe or lecture or musique. Let's use 'etudes' or 'musique' -> 'lecture' already used, let's use 'amis' at 455 and 'travail' at 335? Even simpler: 'cafe' at 485! Let's check 455 -> 'etudes' or omit 455 and put 'cafe' at 485.
delete ILLUS[455];
ILLUS[485] = { illus: 'cafe', label: 'un café après' };

const chunks = C.map((c, i) => {
  let fr = c.fr;
  const vw = VOCAB_WRAPS.find(v => v[0] === i);
  if (vw) {
    if (!fr.includes(vw[1])) throw new Error(`Vocab wrap failed at chunk ${i}: "${vw[1]}" not in "${fr}"`);
    fr = fr.replace(vw[1], vw[2]);
  }
  const obj = { who: c.who, fr, en: E[i] };
  if (BOARDS[i]) Object.assign(obj, BOARDS[i]);
  if (EMOTES[i]) Object.assign(obj, EMOTES[i]);
  if (ILLUS[i]) Object.assign(obj, ILLUS[i]);
  return obj;
});

fs.mkdirSync('work/parts', { recursive: true });
for (const f of fs.readdirSync('work/parts')) fs.unlinkSync(path.join('work/parts', f));
const SIZE = 60;
let part = 1;
for (let i = 0; i < chunks.length; i += SIZE) {
  const fn = path.join('work/parts', String(part++).padStart(2, '0') + '.json');
  fs.writeFileSync(fn, JSON.stringify(chunks.slice(i, i + SIZE), null, 2) + '\n');
}
console.log(`Wrote ${part - 1} parts (${chunks.length} chunks)`);
