// Build the HyperFrames composition for one episode.
// Inputs : episode.json (scene, outfits, subtitle chunks, vocab) + assets/words.json (word timestamps)
// Art    : characters + scenes are taken from ../demo-animation-style.html (single source of truth)
// Output : index.html + compositions/talk.html
// Usage  : node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { STAGING } from './staging.mjs';
import { OUTRO_CSS, OUTRO_HTML, outroRuntime } from './bookends.mjs';
import { mouthTrack } from './mouths.mjs';
import { listenerPlan } from './listener.mjs';
import { KIT as KIT2, KIT_FX, KIT_SND, KIT_CSS } from './boards-kit.mjs';   // 20 more board modes (2026-12-23)
import { KIT3, KIT3_CSS } from './boards-kit3.mjs';   // + 20 (same day, second batch)
import { KIT4, KIT4_FX, KIT4_SND, KIT4_CSS } from './boards-kit4.mjs';   // + 20 with a moving object (2026-12-24)
import { KIT5, KIT5_FX, KIT5_SND, KIT5_CSS } from './boards-kit5.mjs';   // + 10 (same day)
import { KIT6, KIT6_FX, KIT6_SND, KIT6_CSS } from './boards-kit6.mjs';   // + 10 (same day)
import { KIT7, KIT7_FX, KIT7_SND, KIT7_CSS } from './boards-kit7.mjs';   // + 20 (2026-12-25)
import { KIT8, KIT8_FX, KIT8_SND, KIT8_CSS } from './boards-kit8.mjs';   // + 50 (2026-12-24)
import { KIT9, KIT9_FX, KIT9_SND, KIT9_CSS } from './boards-kit9.mjs';   // + 30 (same day)
import { KIT10, KIT10_FX, KIT10_SND, KIT10_CSS } from './boards-kit10.mjs';   // + 30 (2026-12-28)
const KIT = { ...KIT2, ...KIT3, ...KIT4, ...KIT5, ...KIT6, ...KIT7, ...KIT8, ...KIT9, ...KIT10 };
import { renderSfx } from './sfx.mjs';
import { buildStories } from './story.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ART  = path.resolve(ROOT, '../demo-animation-style.html');
const EP   = JSON.parse(fs.readFileSync(path.join(ROOT, 'episode.json'), 'utf8'));
const W    = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/words.json'), 'utf8'));

/* ---------- seeded random (deterministic art + motion) ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}

/* ---------- load art from the demo ---------- */
const src = fs.readFileSync(ART, 'utf8');
const a = src.indexOf('const knit=');
const b = src.lastIndexOf('/* ============================================================', src.indexOf('   TIMELINE'));
const sandbox = { Math: Object.create(Math), TOTAL: 60, document: { querySelectorAll: () => [] } };
sandbox.Math.random = mulberry32(7);
vm.createContext(sandbox);
vm.runInContext(`
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const rep=d=>Math.ceil(TOTAL/d)+1;
  ${src.slice(a, b)}
  this.leaSVG=leaSVG; this.matSVG=matSVG; this.SCENES=SCENES; this.EMO_TYPES=EMO_TYPES; this.ILLUS=ILLUS; this.bubbleSVG=bubbleSVG; this.GEST_ELBOW=GEST_ELBOW; this.WALK_GEST_KEYS=WALK_GEST_KEYS; this.DECOR=DECOR; this.withDecor=withDecor; this.OUT_LEA=OUT_LEA; this.OUT_MAT=OUT_MAT;`, sandbox);
// fabric patterns (stripes, gingham, pois, check, cord…) live in the demo's hidden <defs>
const PATTERNS = (src.slice(src.indexOf('<svg width="0" height="0"'), src.indexOf('</defs></svg>')).match(/<pattern[\s\S]*?<\/pattern>/g) || []).join('\n      ');
// emote runtime (EMO_FACE, EMO_ANIM, emoteTL) is copied verbatim into the video script
const EMO_RUNTIME = src.slice(src.indexOf('/* EMOTE-RUNTIME-START'), src.indexOf('/* EMOTE-RUNTIME-END */'));
const ILLUS_RUNTIME = src.slice(src.indexOf('/* ILLUS-RUNTIME-START'), src.indexOf('/* ILLUS-RUNTIME-END */'));
const GEST_RUNTIME = src.slice(src.indexOf('/* GEST-RUNTIME-START'), src.indexOf('/* GEST-RUNTIME-END */'));
const SIP_RUNTIME = src.slice(src.indexOf('/* SIP-RUNTIME-START'), src.indexOf('/* SIP-RUNTIME-END */'));
const WALK_RUNTIME = src.slice(src.indexOf('/* WALK-RUNTIME-START'), src.indexOf('/* WALK-RUNTIME-END */'));
if (!sandbox.SCENES[EP.scene]) throw new Error(`unknown scene "${EP.scene}" (have: ${Object.keys(sandbox.SCENES).join(', ')})`);
// staging (sit at a table / walk side by side) follows the scene; its specific parts live in tools/staging.mjs
const WALK = !!sandbox.SCENES[EP.scene].walk, STAGE = STAGING[WALK ? 'walk' : 'sit'];
// table decor (sit only): EP.decor = ["drapeau", "macarons", "boule"] → slots left / right / centre (centre skipped in busy scenes)
const DECOR = WALK ? [] : (EP.decor || []);
DECOR.forEach(d => { if (!sandbox.DECOR[d]) throw new Error(`unknown decor "${d}" (have: ${Object.keys(sandbox.DECOR).join(', ')})`); });
const sceneSVG = sandbox.withDecor(sandbox.SCENES[EP.scene].html(), DECOR, sandbox.SCENES[EP.scene].busy);
const leaSVG = sandbox.leaSVG(EP.lea, WALK).replace(/<div class="name">[^<]*<\/div>/, '');
const matSVG = sandbox.matSVG(EP.mat, WALK).replace(/<div class="name">[^<]*<\/div>/, '');

// handwriting on signs / blackboards: SVG font-family attributes are not seen by the HyperFrames font loader → embed our own Caveat (same file as story.mjs)
const HAND_CSS = /Caveat/.test(sceneSVG + leaSVG + matSVG) ? `
    @font-face{font-family:"Caveat";src:url(data:font/woff2;base64,${fs.readFileSync(new URL('../../brand/fonts/Caveat-700-latin.woff2', import.meta.url)).toString('base64')}) format("woff2");font-weight:700;font-display:block}` : '';

/* ---------- align subtitle chunks to word timestamps ---------- */
const norm = s => s.toLowerCase().replace(/[^a-zà-ÿœæç']/g, '');
let wi = 0; const words = [];
const chunks = EP.chunks.map((c, ci) => {
  const toks = []; let inVocab = false;
  for (let raw of c.fr.split(/[ \t\n]+/)) {   // NBSP stays inside a token
    const open = raw.startsWith('['), close = raw.endsWith(']');
    raw = raw.replace(/[\[\]]/g, '');
    if (open) inVocab = true;
    const w = W[wi++];
    if (!w || norm(w.t) !== norm(raw)) throw new Error(`chunk ${ci}: "${raw}" vs transcript "${w && w.t}"`);
    const tok = { t: raw, s: w.s, e: w.e, v: inVocab, id: `w${words.length}` };
    toks.push(tok); words.push({ ...tok, who: c.who });
    if (close) inVocab = false;
  }
  return { ...c, toks, s: toks[0].s, e: toks[toks.length - 1].e };
});
// subtitle length limit: one line each, same font size everywhere
const SUB_FR = 50, SUB_EN = 56, tooLong = [];
chunks.forEach((c, i) => {
  const fr = c.toks.map(t => t.t).join(' ');
  if (fr.length > SUB_FR) tooLong.push(`  chunk ${i} fr ${fr.length}/${SUB_FR}: ${fr}`);
  if (c.en.length > SUB_EN) tooLong.push(`  chunk ${i} en ${c.en.length}/${SUB_EN}: ${c.en}`);
});
if (tooLong.length) throw new Error(`${tooLong.length} subtitle line(s) too long — split the chunk or shorten the English:\n${tooLong.join('\n')}`);
chunks.forEach((c, i) => {
  const next = chunks[i + 1];
  c.show = Math.max(0, c.s - 0.12);
  c.hide = next ? Math.min(Math.max(next.s - 0.12, c.show + 0.3), c.e + 1.2) : c.e + 0.6;
});
// vocab cards: one per bracketed group, in order
const vocabStarts = []; chunks.forEach(c => c.toks.forEach((t, i) => { if (t.v && !(i && c.toks[i - 1].v)) vocabStarts.push(t.s); }));
if (vocabStarts.length !== EP.vocab.length) throw new Error(`vocab groups ${vocabStarts.length} != vocab entries ${EP.vocab.length}`);
vocabStarts.forEach((s, i) => { if (i && s - vocabStarts[i - 1] < 3) console.warn(`warning: vocab ${i - 1} → ${i} only ${(s - vocabStarts[i - 1]).toFixed(1)}s apart (card shows < 3 s); pick another word`); });
const RECAP_AT = Math.max(EP.audioEnd, chunks[chunks.length - 1].hide, vocabStarts[vocabStarts.length - 1] + 4.8) + 0.2;
chunks[chunks.length - 1].hide = RECAP_AT - 0.1;
const cards = EP.vocab.map((v, i) => {
  const s = vocabStarts[i] - 0.05, next = vocabStarts[i + 1];
  const e = next ? Math.min(s + 4.6, next - 0.15) : Math.min(s + 4.6, RECAP_AT - 0.1);
  return { ...v, s, d: e - s };
});
// speaker turns
const turns = [];
chunks.forEach(c => { const l = turns[turns.length - 1]; if (l && l.who === c.who) l.e = c.e; else turns.push({ who: c.who, s: c.s, e: c.e }); });

// emotes: chunk.emote = the speaker's reaction while saying it, chunk.react = the listener's reaction near its end
const EMO_D = 2.6, EMO_OK = Object.keys(sandbox.EMO_TYPES), emotes = [];
chunks.forEach((c, i) => {
  const other = c.who === 'lea' ? 'mat' : 'lea';
  if (c.emote) emotes.push({ who: c.who, type: c.emote, t: c.s + 0.15, ci: i });
  if (c.react) emotes.push({ who: other, type: c.react, t: Math.max(c.s + 0.4, c.e - 0.5), ci: i });
});
emotes.sort((a, b) => a.t - b.t);
const lastEmo = {};
emotes.forEach(e => {
  if (!EMO_OK.includes(e.type)) throw new Error(`chunk ${e.ci}: unknown emote "${e.type}" (have: ${EMO_OK.join(', ')})`);
  if (lastEmo[e.who] !== undefined && e.t < lastEmo[e.who] + EMO_D + 0.3) throw new Error(`chunk ${e.ci}: ${e.who} emote starts before the previous one ends (keep ≥ 3 s apart per character)`);
  if (e.t + EMO_D > RECAP_AT) throw new Error(`chunk ${e.ci}: emote runs into the recap`);
  lastEmo[e.who] = e.t;
});

// illustration bubbles: chunk.illus = type, chunk.label = French caption (optional; default from the library)
const BUB_D = 3.8, bubs = [];
chunks.forEach((c, i) => {
  if (!c.illus) return;
  if (!sandbox.ILLUS[c.illus]) throw new Error(`chunk ${i}: unknown illus "${c.illus}" (have: ${Object.keys(sandbox.ILLUS).join(', ')})`);
  bubs.push({ type: c.illus, label: c.label ?? sandbox.ILLUS[c.illus].fr, who: c.who, t: c.s + 0.1, ci: i });
});
bubs.forEach((b, i) => {
  const clash = cards.find(c => b.t < c.s + c.d + 0.3 && b.t + BUB_D > c.s - 0.3);
  if (clash) throw new Error(`chunk ${b.ci}: illustration "${b.type}" overlaps the vocab card "${clash.word}" (same spot on screen) — move it to another chunk`);
  if (i && b.t < bubs[i - 1].t + BUB_D + 6) throw new Error(`chunk ${b.ci}: illustration only ${(b.t - bubs[i - 1].t).toFixed(1)}s after the previous one (keep ≥ 10 s apart)`);
  if (b.t + BUB_D > RECAP_AT) throw new Error(`chunk ${b.ci}: illustration runs into the recap`);
});

// explanation board: chunk.board = { mode, bg?, … } opens a segment, chunk.boardEnd closes it. Characters shrink to the bottom corners.
//   bg (background + entrance): liege = cork/wood pinboard (fades in) · craie = school chalkboard (drops from the top, chalk lettering)
//                               · carnet = open lined notebook (slides up from below, blue ink + washi tape). Default: EP.boardBg || 'liege'.
//   word    = the expression pinned on paper (taken from the first vocab card inside the segment unless overridden) + sticky note + optional illustration
//   sketch  = role-play: every line of the segment is pinned as a speech bubble (pages of 4)
//   compare = two columns side by side (tu / vous, savoir / connaître): { title, left:{head, sub?, items:[…]}, right:{…} }
//   steps   = numbered steps appearing one by one (recipe, routine, how-to): { title, items:[…] } (≤ 6)
//   conjug  = conjugation table: { verb, tense, rows:[["je","parl|e"], …], note? } — text after "|" is the highlighted ending
//   mindmap = a word in the middle with related words branching out: { word, icon?, items:[…] } (≤ 6)
//   quiz    = question + 2–4 options, the right one lights up: { q, options:[…], answer: index, reveal?: chunk offset, explain? }
//   timeline  = events on a time line, left → right (a day, a story, passé composé): { title?, items:[{ "label": "8h", "text": "…" }, …] } (2–6)
//   truefalse = « Vrai ou faux ? »: a statement, then a VRAI / FAUX stamp slams on it: { q, answer: true|false, reveal?, explain? }
//   fill      = gap sentence, the missing word drops in: { title?, sentence: "Je ___ au marché.", answer: "vais", hint?, en?, reveal? }
//   mistake   = common mistake: wrong sentence gets struck out, the right one slides in: { title?, wrong, right, rightAt?: chunk offset, note? }
//   scale     = nuance scale from weak to strong (content → heureux → ravi): { title?, low?, high?, items:[…] } (2–6)
//   idiom     = « expression imagée »: word-for-word vs real meaning, an arrow between: { expr, literal, meaning, icon?, tag?, ex?, exEn?, meaningAt?: chunk offset }
//   order     = « Remets dans l'ordre ! »: shuffled word tiles, then the sentence builds word by word: { title?, sentence (3–9 words), en?, reveal? }
//   gender      = « Masculin ou féminin ? »: nouns drop into a le / la column: { title?, items:["le problème", "la plage", { "text": "l'eau", "g": "f" }, …] } (2–10, ≤ 5 per side; g from le/un/la/une, else "g")
//   falsefriend = « Faux ami ! »: the English look-alike gets struck out, the real meaning comes in: { word, looks, means, fr?, ex?, exEn?, meaningAt?: chunk offset }
//   pronounce   = syllables one by one, IPA, silent letters fade + « muet », then the syllables pulse in rhythm: { word?, parts:["beau","cou(p)"], ipa, en?, tip?, title? } — "(…)" = silent letters
//   register    = staircase familier → courant → soutenu: { title?, items:[fam, courant, soutenu] (exactly 3), en?, subs?:[3 small captions] }
//   match       = « Relie les paires ! »: French left, English right (shuffled), lines draw at the reveal: { title?, pairs:[["la boulangerie","the bakery"], …] (2–5), reveal? }
//   formula     = sentence pattern as coloured blocks joined by « + », then an example drops under each block:
//                 { title?, parts:["sujet","ne","verbe","pas"] (2–6), ex?: ["Je","ne","mange","pas"] (same length) | "Je ne mange pas.", en?, note?, exAt?: chunk offset }
//   transform   = « avant → après »: one sentence becomes another (tense, negation, tu → vous…), *stars* mark what changes:
//                 { title?, from, to, label?, fromTag?, toTag?, en?, changeAt?: chunk offset }
//   family      = « Famille de mots »: a root word on top, a tree draws down to 2–5 related words:
//                 { word, tag?, root?: "heur" (highlighted in every word), items:[["nom","le bonheur","happiness"?], …] or { tag, text, en?, at? }, note? }
//   dodont      = « À faire / À éviter »: ✓ column and ✗ column, items alternate: { title?, do:[…] (1–4), dont:[…] (1–4), doHead?, dontHead? }
//   fact        = « Le saviez-vous ? » culture postcard: message on the left, stamp + postmark + illustration on the right:
//                 { title?, text, number?: "400", numberLabel?: "fromages", icon?, stamp?: "FRANCE", en?, textAt?: chunk offset }
//   connect     = « un connecteur » (2026-12-12, ep46): two halves of a sentence + the connector that links them stamps in between:
//                 { title?, left: "Il pleuvait,", conn: "pourtant", right: "je suis allé me promener.", sense?: "= et pourtant… (contraste)", en?, connAt?: chunk offset,
//                   more?: [ "Je connais beaucoup de mots, *pourtant* j'ai du mal…" | { text, at } ] (0–2, *…* = highlighted connector) }
//   starter     = « À vous ! » sentence starters (ep46): 1–3 cards on the left, the example endings written on the right (next example replaces the previous):
//                 { title?, starters: ["Jusqu'à présent, je pensais que…", "Maintenant, je me demande si…"], examples: [ { lines: ["…", "…"], at? } | ["…","…"] ] (1–3, one line per starter) }
//   sort        = « Ce que je sais / ce que j'imagine » (ep46): items pop in the middle then fly into the left or right tray (✓ / ? marks):
//                 { title?, left: { head, sub?, sym? }, right: { head, sub?, sym? }, items: [ { text, side: "l"|"r", at? } ] (2–8, ≤ 4 a side) }
//   innervoice  = « Répondre à la petite voix » (2026-12-12, ep47): the catastrophic inner voice in a shaking lilac thought bubble (left);
//                 calm answers slide in on the right (✓ stamps), and with each answer the bubble shrinks and fades a little:
//                 { title?, voice: "Je vais tout oublier.", voiceLabel?: "la petite voix", replies: [ "J'ai mes notes." | { text, at } ] (1–4), end?: "stamp text", endAt?: chunk offset }
//   rescue      = « Phrases de secours » (ep47): a first-aid kit pops in, its lid flips open, and 1–4 phrase cards fly out of it to the right:
//                 { title?, kit?: "label under the kit", phrases: [ "Je vais le dire autrement." | { text, when?: "si je perds le fil", at } ] (1–4) }
//   between     = « Entre les deux » (2026-12-14, ep51): a question, two extreme answers at both ends of a line, then the honest
//                 in-between answer(s) rise in the middle (✓) while the extremes dim + get a ✗:
//                 { title?, q?: "Alors, le dessin ?", left: "Très bien !", right: "J'ai tout raté.", items: [ "…" | { text, at } ] (1–3), label?: "small caption under the line" }
//   swap        = « Une phrase, plein de variantes » (ep51): a model sentence as coloured blocks; the alternatives fill a substitution table
//                 under each block, row by row: { title?, parts: ["Je n'ai pas pu", "cette semaine,", "je reprends", "jeudi prochain."] (2–5),
//                 alts: [[], ["samedi,"], ["je reviens"], ["lundi."]] (one array per part, 0–3 each), altAt?: [chunk offset per row], en?, note? }
//   trust       = « cercles de confiance » (2026-12-14, ep50): concentric rings (rings[0] = the centre disc, e.g. « moi »), ring labels pop;
//                 each item = a dot stamps on its ring, a dashed leader is drawn to a chip in the right column:
//                 { title?, rings: ["moi", "ma sœur", "mes collègues"] (2–4, inside → out), items: [ { text, ring: index, at? } ] (1–6), note?, noteAt?: chunk offset }
//   tone        = « Clair, mais pas froid » (ep50): a bar from « trop froid » (icy, left) to « trop flou » (fog, right) with a green sweet-spot zone;
//                 each reply card rises with a number and its pin drops on the bar at v (0–100); same: true = the same answer again (pin ×2):
//                 { title?, low?: "trop froid", high?: "trop flou", zone?: "clair et aimable", items: [ { text, v, at?, same? } ] (1–4) }
//   precise     = « Une question floue… ou précise ? » (2026-12-22, ep60): a blurry question card gets a foggy answer (✗), the precise one comes into focus and gets
//                 a real answer (✓): { title?, vague: { q, a?, note? }, sharp: { q, a?, note? }, vagueAt?, sharpAt?: chunk offsets (the earlier one shows first), tip? }
//   anatomy     = « L'anatomie d'une phrase » (ep60): what each part of a polite request DOES: each row = the words, a drawn arrow, its role:
//                 { title?, parts: [ { text, role, at? } ] (2–4), en? }
//   fork        = « Ce que j'ai fait / ce que j'aurais mieux fait de faire » (ep60): one start, a road that splits: solid = what really happened, dashed = the other choice:
//                 { title?, start, real: { head, text }, other: { head, text }, realAt?, otherAt?, note? } — regrets, conditionnel passé, two options
//   decode      = « En clair » (2026-12-22, ep61): a colloquial sentence is decoded into plain French, then where it is fine to say it ✓ / better not ✗:
//                 { title?, expr (*…* = highlighted), plain (*…*), en?, plainAt?, ok?, no?, useAt? }
//   replay      = « On rejoue la scène » (ep61): the same piece of news gets two different replies, each with its effect on the other person:
//                 { title?, news, takes: [ { head?, reply, effect, ok: bool, at?, effectAt? } ] (2) } — react to good news, polite vs clumsy answers
//   inverse     = « Et si c'était l'autre ? » (ep61): what I tell myself → a drawn arrow « … » → what I would say to someone I love in the same situation:
//                 { title?, me: { head, text }, other: { head, text }, meAt?, flip: text, flipAt?, otherAt?, note?, noteAt? }
//   subtext     = « Ce qu'on dit… ce qu'on veut dire » (2026-12-22, ep62): the sentence said on top, then what the other understood ✗ and what was really meant ♥:
//                 { title?, said, saidBy?, heard: { who, text }, meant: { who, text }, saidAt?, heardAt?, meantAt?, note?, noteAt? }
//   remaining   = « Et il reste quoi ? » (ep62): an offer of help, and the pile of invisible tasks it leaves (or not) to the other person:
//                 { title?, tasks: [text | {text, at}] (2–6), offer, offerAt?, left: text, leftAt?, done?: [indices ticked by the offer] }
//   moities     = « La moitié qu'on dit… » (2026-12-22, ep64): a sentence said as a joke / the half nobody hears, then both halves put together ✓:
//                 { title?, said, saidBy?, hidden, hiddenBy?, whole?, saidAt?, askAt?, hiddenAt?, wholeAt? }
//   contourner  = « Un mot vous manque ? » (ep64): the word you cannot find is blocked ✗, the simple words you already have get you there ✓:
//                 { title?, word, sub?, blockAt?, ways: [text | {text, at}] (1–4), tip?, tipAt? }
//   trait       = « Ce que je sais / ce que j'imagine » in a notebook (2026-12-22, ep63): two handwritten columns split by a red ruler line; shiftAt = the line has to move left:
//                 { title?, left: { head, sub? }, right: { head, sub? }, items: [{ text, side: "l"|"r", at }] (2–6, ≤ 3 a side), shiftAt?, more?, moreAt? }
//   niveaux     = « La même idée, trois niveaux » (ep63): the same thought said at A2, B1, B2, each card longer and more precise:
//                 { title?, items: [{ lvl: "A2", text (*…* highlighted), at }] (2–3), note?, noteAt? }
//   touche      = « Ça me touche… ou pas ? » (2026-12-23, ep66): sentences pinned on a scale from « rien » to « beaucoup », the heart grows with each one:
//                 { title?, low?: "ça ne me fait rien", high?: "ça me fait mal", items: [{text, v: 0–100, at}] (2–5), note?, noteAt? }
//   coupure     = « Garder la parole » (ep66): my sentence is cut by an interruption ✂, a polite reply, then my sentence goes on to its end ✓:
//                 { title?, start, cut, cutBy?, reply, rest, cutAt?, replyAt?, restAt? }
//   trio        = three things people mix up, side by side (2026-12-23, ep65): head, the sentence that gives it away, what helps ✓:
//                 { title?, cols: [{ head, say, help?, at?, sayAt?, helpAt? }] (3), note?, noteAt? }
//   sonde       = « La question à se poser » (ep65): one question, 2 situations answered oui / non, each with its conclusion:
//                 { title?, q, qAt?, cases: [{ name, ans: "oui" | "non", so, at?, ansAt?, soAt? }] (2), tip?, tipAt? }
// Item = "text" (appears automatically, evenly spread over the segment) or { "text": "…", "at": n } (appears with the n-th chunk of the segment, 0 = first).
// segments less than 1.5 s apart share one board session (characters stay in the corners; the session keeps the first segment's bg).
const BOARD_BG = ['liege', 'craie', 'carnet'], BOARD_MODES = ['word', 'sketch', 'compare', 'steps', 'conjug', 'mindmap', 'quiz', 'timeline', 'truefalse', 'fill', 'mistake', 'scale', 'idiom', 'order', 'gender', 'falsefriend', 'pronounce', 'register', 'match', 'formula', 'transform', 'family', 'dodont', 'fact', 'connect', 'starter', 'sort', 'innervoice', 'rescue', 'between', 'swap', 'trust', 'tone', 'precise', 'anatomy', 'fork', 'decode', 'replay', 'inverse', 'trait', 'niveaux', 'subtext', 'remaining', 'moities', 'contourner', 'trio', 'sonde', 'touche', 'coupure', ...Object.keys(KIT)];   // … + boards-kit.mjs (iceberg, balance, montagne, …): options documented there; + boards-kit3.mjs (certitude, loupe, feu, …)
const segs = []; let curSeg = null;
chunks.forEach((c, i) => {
  if (c.board) { if (curSeg) throw new Error(`chunk ${i}: board opens before chunk ${curSeg.a}'s board is closed`); curSeg = { ...c.board, a: i }; }
  if (c.boardEnd) { if (!curSeg) throw new Error(`chunk ${i}: boardEnd without board`); curSeg.b = i; segs.push(curSeg); curSeg = null; }
});
if (curSeg) throw new Error(`chunk ${curSeg.a}: board never closed (add "boardEnd": true)`);
const itemText = it => typeof it === 'string' ? it : (it && it.text) || '';
segs.forEach(sg => {
  sg.s = chunks[sg.a].show; sg.e = chunks[sg.b].hide;
  const where = `chunk ${sg.a}`;
  if (!BOARD_MODES.includes(sg.mode)) throw new Error(`${where}: board.mode must be one of ${BOARD_MODES.join(', ')}`);
  sg.bg = sg.bg || EP.boardBg || 'liege';
  if (!BOARD_BG.includes(sg.bg)) throw new Error(`${where}: board.bg must be one of ${BOARD_BG.join(', ')}`);
  if (sg.icon && !sandbox.ILLUS[sg.icon]) throw new Error(`${where}: unknown board icon "${sg.icon}"`);
  const chunkT = n => { if (!(n >= 0 && sg.a + n <= sg.b)) throw new Error(`${where}: "at": ${n} is outside the segment (0–${sg.b - sg.a})`); return chunks[sg.a + n].show + 0.1; };
  // times for a list of items: explicit "at" wins, the others are spread evenly between t0 and t1
  sg.times = (items, t0, t1) => items.map((it, i) => it && typeof it === 'object' && it.at !== undefined ? chunkT(it.at)
    : items.length === 1 ? t0 : t0 + i * (Math.max(t0, t1) - t0) / (items.length - 1));
  const need = (k, test, msg) => { if (!test(sg[k])) throw new Error(`${where}: ${sg.mode} board needs ${msg}`); };
  if (sg.mode === 'word') {
    const vi = cards.findIndex(cd => cd.s >= sg.s - 0.1 && cd.s <= sg.e);
    const v = vi >= 0 ? EP.vocab[vi] : {};
    for (const k of ['tag', 'word', 'ipa', 'mean', 'ex', 'exEn']) if (sg[k] === undefined) sg[k] = v[k] || '';
    if (!sg.word) throw new Error(`${where}: word board needs a vocab group inside it or board.word`);
  } else if (sg.mode === 'sketch') sg.lines = chunks.slice(sg.a, sg.b + 1).reduce((acc, c) => {   // one bubble per sentence: glue a same-speaker chunk that continues an unfinished one
    const text = c.toks.map(t => t.t).join(' '), l = acc[acc.length - 1];
    if (l && l.who === c.who && !/[.?!…"»]$/.test(l.text)) l.text += ' ' + text; else acc.push({ who: c.who, text, s: c.show });
    return acc;
  }, []);
  else if (sg.mode === 'compare') { need('left', x => x && x.head, 'left.head'); need('right', x => x && x.head, 'right.head'); }
  else if (sg.mode === 'steps') { need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, '2–6 items'); }
  else if (sg.mode === 'conjug') { need('verb', Boolean, 'verb'); need('rows', x => Array.isArray(x) && x.length >= 2 && x.length <= 8 && x.every(r => Array.isArray(r) && (r.length === 2 || r.length === 3)), 'rows: [["je","parl|e"], …] (2–8)'); }
  else if (sg.mode === 'mindmap') { need('word', Boolean, 'word'); need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, '2–6 items'); }
  else if (sg.mode === 'quiz') {
    need('q', Boolean, 'q (the question)'); need('options', x => Array.isArray(x) && x.length >= 2 && x.length <= 4, '2–4 options');
    need('answer', x => Number.isInteger(x) && x >= 0 && x < sg.options.length, 'answer (index of the right option, 0 = first)');
  }
  else if (sg.mode === 'timeline') { need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, '2–6 items'); }
  else if (sg.mode === 'truefalse') { need('q', Boolean, 'q (the statement)'); need('answer', x => typeof x === 'boolean', 'answer: true or false'); }
  else if (sg.mode === 'fill') { need('sentence', x => typeof x === 'string' && x.split('___').length === 2, 'sentence with exactly one ___'); need('answer', Boolean, 'answer'); }
  else if (sg.mode === 'mistake') { need('wrong', Boolean, 'wrong'); need('right', Boolean, 'right'); if (sg.rightAt !== undefined) chunkT(sg.rightAt); }
  else if (sg.mode === 'scale') { need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, '2–6 items'); }
  else if (sg.mode === 'idiom') {
    need('expr', Boolean, 'expr (the expression)'); need('literal', Boolean, 'literal (word-for-word English)'); need('meaning', Boolean, 'meaning (what it really means)');
    if (sg.meaningAt !== undefined) chunkT(sg.meaningAt);
  }
  else if (sg.mode === 'order') {
    sg.words = String(sg.sentence || '').trim().split(/\s+/).filter(Boolean);
    need('words', x => x.length >= 3 && x.length <= 9, 'sentence of 3–9 words');
    // shuffle seeded by the sentence (same build every time); at most a third of the words may stay in place
    const r = mulberry32([...sg.sentence].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0);
    let p;
    do { p = sg.words.map((_, i) => i); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } }
    while (p.filter((v, i) => v === i).length > p.length / 3);
    sg.perm = p;   // tile j shows word perm[j]
  }
  else if (sg.mode === 'gender') {
    need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 10, '2–10 items');
    sg.items = sg.items.map((it, i) => {
      const text = itemText(it).trim(), art = (text.match(/^(l'|l’|les|le|une|un|la|des)(?=[\s'’]|$)\s*|^(l'|l’)/i) || [''])[0];
      const o = it && typeof it === 'object' ? it : {}, g = o.g || ({ le: 'm', un: 'm', la: 'f', une: 'f' })[art.trim().toLowerCase()];
      if (g !== 'm' && g !== 'f') throw new Error(`${where}: gender item ${i} "${text}" needs "g": "m" or "f" (article ${art.trim() || 'missing'})`);
      return { text, art: art.trim(), noun: text.slice(art.length), g, ...(o.at !== undefined && { at: o.at }) };
    });
    for (const g of ['m', 'f']) if (sg.items.filter(it => it.g === g).length > 5) throw new Error(`${where}: gender board fits at most 5 ${g === 'm' ? 'masculine' : 'feminine'} nouns`);
  }
  else if (sg.mode === 'falsefriend') {
    need('word', Boolean, 'word (the French word)'); need('looks', Boolean, 'looks (the English look-alike)'); need('means', Boolean, 'means (what it really means)');
    if (sg.meaningAt !== undefined) chunkT(sg.meaningAt);
  }
  else if (sg.mode === 'pronounce') {
    need('parts', x => Array.isArray(x) && x.length >= 1 && x.length <= 6 && x.every(v => typeof v === 'string' && v), 'parts: syllables ["beau","cou(p)"] (1–6)');
    need('ipa', Boolean, 'ipa');
    sg.word = sg.word || sg.parts.join('').replace(/[()]/g, '');
  }
  else if (sg.mode === 'register') {
    need('items', x => Array.isArray(x) && x.length === 3, 'items: exactly 3 (familier, courant, soutenu)');
    if (sg.subs !== undefined) need('subs', x => Array.isArray(x) && x.length === 3, 'subs: 3 captions');
  }
  else if (sg.mode === 'match') {
    need('pairs', x => Array.isArray(x) && x.length >= 2 && x.length <= 5 && x.every(r => Array.isArray(r) && r.length === 2), 'pairs: [["fr","en"], …] (2–5)');
    // English column shuffled, seeded by the pairs; no pair may stay on its own row
    const n = sg.pairs.length, r = mulberry32([...JSON.stringify(sg.pairs)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0);
    let p;
    do { p = sg.pairs.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } }
    while (p.some((v, i) => v === i));
    sg.perm = p;   // right row j shows the English of pair perm[j]
  }
  else if (sg.mode === 'formula') {
    need('parts', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, 'parts: 2–6 blocks ["sujet","verbe",…]');
    if (Array.isArray(sg.ex) && sg.ex.length !== sg.parts.length) throw new Error(`${where}: formula ex must have one word per part (${sg.parts.length})`);
    if (sg.exAt !== undefined) chunkT(sg.exAt);
  }
  else if (sg.mode === 'transform') { need('from', Boolean, 'from (the sentence before)'); need('to', Boolean, 'to (the sentence after)'); if (sg.changeAt !== undefined) chunkT(sg.changeAt); }
  else if (sg.mode === 'family') {
    need('word', Boolean, 'word (the root word)');
    need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 5, 'items: 2–5 [["nom","le bonheur"], …]');
    sg.items = sg.items.map((it, i) => {
      const o = Array.isArray(it) ? { tag: it[0], text: it[1], en: it[2] } : it;
      if (!o || !o.text) throw new Error(`${where}: family item ${i} needs a word (["tag","word"] or { tag, text })`);
      return o;
    });
  }
  else if (sg.mode === 'dodont') {
    need('do', x => Array.isArray(x) && x.length >= 1 && x.length <= 4, 'do: 1–4 items');
    need('dont', x => Array.isArray(x) && x.length >= 1 && x.length <= 4, 'dont: 1–4 items');
  }
  else if (sg.mode === 'fact') { need('text', Boolean, 'text (the fact)'); if (sg.icon === undefined) sg.icon = ''; if (sg.textAt !== undefined) chunkT(sg.textAt); }
  else if (sg.mode === 'connect') {
    need('left', Boolean, 'left (first half)'); need('conn', Boolean, 'conn (the connector)'); need('right', Boolean, 'right (second half)');
    if (sg.connAt !== undefined) chunkT(sg.connAt);
    if (sg.more !== undefined) need('more', x => Array.isArray(x) && x.length <= 2, 'more: 0–2 extra examples');
  }
  else if (sg.mode === 'starter') {
    need('starters', x => Array.isArray(x) && x.length >= 1 && x.length <= 3, 'starters: 1–3 sentence starts');
    need('examples', x => Array.isArray(x) && x.length >= 1 && x.length <= 3, 'examples: 1–3');
    sg.examples = sg.examples.map((e, i) => { const o = Array.isArray(e) ? { lines: e } : e;
      if (!o || !Array.isArray(o.lines) || o.lines.length !== sg.starters.length) throw new Error(`${where}: starter example ${i} needs one line per starter (${sg.starters.length})`); return o; });
  }
  else if (sg.mode === 'sort') {
    need('left', x => x && x.head, 'left.head'); need('right', x => x && x.head, 'right.head');
    need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 8 && x.every(it => it && it.text && (it.side === 'l' || it.side === 'r')), 'items: 2–8 { text, side: "l"|"r" }');
    for (const sd of ['l', 'r']) if (sg.items.filter(it => it.side === sd).length > 4) throw new Error(`${where}: sort board fits at most 4 items a side`);
  }
  else if (sg.mode === 'innervoice') {
    need('voice', Boolean, 'voice (what the inner voice says)');
    need('replies', x => Array.isArray(x) && x.length >= 1 && x.length <= 4, 'replies: 1–4 calm answers');
    if (sg.endAt !== undefined) chunkT(sg.endAt);
  }
  else if (sg.mode === 'rescue') need('phrases', x => Array.isArray(x) && x.length >= 1 && x.length <= 4, 'phrases: 1–4 rescue phrases');
  else if (sg.mode === 'between') {
    need('left', Boolean, 'left (one extreme)'); need('right', Boolean, 'right (the other extreme)');
    need('items', x => Array.isArray(x) && x.length >= 1 && x.length <= 3, 'items: 1–3 in-between answers');
  }
  else if (sg.mode === 'swap') {
    need('parts', x => Array.isArray(x) && x.length >= 2 && x.length <= 5, 'parts: 2–5 blocks');
    need('alts', x => Array.isArray(x) && x.length === sg.parts.length && x.every(a => Array.isArray(a) && a.length <= 3), 'alts: one array (0–3) per part');
    sg.nRows = Math.max(...sg.alts.map(a => a.length));
    if (!sg.nRows) throw new Error(`${where}: swap board needs at least one alternative`);
    if (sg.altAt !== undefined) need('altAt', x => Array.isArray(x) && x.length === sg.nRows, 'altAt: one chunk offset per row');
  }
  else if (sg.mode === 'trust') {
    need('rings', x => Array.isArray(x) && x.length >= 2 && x.length <= 4, 'rings: 2–4 labels (inside → out)');
    need('items', x => Array.isArray(x) && x.length >= 1 && x.length <= 6 && x.every(it => it && it.text && it.ring >= 0 && it.ring < sg.rings.length), 'items: 1–6 { text, ring: index into rings }');
    if (sg.noteAt !== undefined) chunkT(sg.noteAt);
  }
  else if (sg.mode === 'tone') need('items', x => Array.isArray(x) && x.length >= 1 && x.length <= 4 && x.every(it => it && it.text && it.v >= 0 && it.v <= 100), 'items: 1–4 { text, v: 0–100 }');
  else if (sg.mode === 'precise') { for (const k of ['vague', 'sharp']) need(k, x => x && x.q, k + ': { q, a? }'); if (sg.vagueAt !== undefined) chunkT(sg.vagueAt); if (sg.sharpAt !== undefined) chunkT(sg.sharpAt); }
  else if (sg.mode === 'anatomy') need('parts', x => Array.isArray(x) && x.length >= 2 && x.length <= 4 && x.every(it => it && it.text && it.role), 'parts: 2–4 { text, role }');
  else if (sg.mode === 'fork') { need('start', x => !!x, 'start'); for (const k of ['real', 'other']) need(k, x => x && x.head && x.text, k + ': { head, text }'); if (sg.realAt !== undefined) chunkT(sg.realAt); if (sg.otherAt !== undefined) chunkT(sg.otherAt); }
  else if (sg.mode === 'decode') { need('expr', x => !!x, 'expr'); need('plain', x => !!x, 'plain'); for (const k of ['plainAt', 'useAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'replay') { need('news', x => !!x, 'news'); need('takes', x => Array.isArray(x) && x.length === 2 && x.every(it => it && it.reply && it.effect), 'takes: 2 { reply, effect, ok }'); sg.takes.forEach(x => { if (x.effectAt !== undefined) chunkT(x.effectAt); }); }
  else if (sg.mode === 'inverse') { for (const k of ['me', 'other']) need(k, x => x && x.head && x.text, k + ': { head, text }'); for (const k of ['meAt', 'flipAt', 'otherAt', 'noteAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'subtext') { need('said', x => !!x, 'said'); for (const k of ['heard', 'meant']) need(k, x => x && x.who && x.text, k + ': { who, text }'); for (const k of ['saidAt', 'heardAt', 'meantAt', 'noteAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'touche') { need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 5 && x.every(i => i.text && i.v >= 0 && i.v <= 100), 'items (2–5, each {text, v: 0–100})'); if (sg.noteAt !== undefined) chunkT(sg.noteAt); }
  else if (sg.mode === 'coupure') { for (const k of ['start', 'cut', 'reply', 'rest']) need(k, x => !!x, k); for (const k of ['cutAt', 'replyAt', 'restAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'trio') { need('cols', x => Array.isArray(x) && x.length === 3 && x.every(c => c.head && c.say), 'cols: 3 × { head, say, help? }'); for (const c of sg.cols) for (const a of ['at', 'sayAt', 'helpAt']) if (c[a] !== undefined) chunkT(c[a]); if (sg.noteAt !== undefined) chunkT(sg.noteAt); }
  else if (sg.mode === 'sonde') { need('q', x => !!x, 'q'); need('cases', x => Array.isArray(x) && x.length === 2 && x.every(c => c.name && ['oui', 'non'].includes(c.ans) && c.so), 'cases: 2 × { name, ans: "oui"|"non", so }'); for (const c of sg.cases) for (const a of ['at', 'ansAt', 'soAt']) if (c[a] !== undefined) chunkT(c[a]); for (const a of ['qAt', 'tipAt']) if (sg[a] !== undefined) chunkT(sg[a]); }
  else if (sg.mode === 'moities') { need('said', x => !!x, 'said'); need('hidden', x => !!x, 'hidden'); for (const k of ['saidAt', 'askAt', 'hiddenAt', 'wholeAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'contourner') { need('word', x => !!x, 'word'); need('ways', x => Array.isArray(x) && x.length >= 1 && x.length <= 4, 'ways (1–4)'); for (const k of ['blockAt', 'tipAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'trait') { for (const k of ['left', 'right']) need(k, x => x && x.head, k + '.head'); need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 6 && x.every(i => i && i.text && 'lr'.includes(i.side)) && ['l', 'r'].every(d => x.filter(i => i.side === d).length <= 3), 'items (2–6, ≤ 3 a side): { text, side: l|r }'); for (const k of ['shiftAt', 'moreAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (sg.mode === 'niveaux') { need('items', x => Array.isArray(x) && x.length >= 2 && x.length <= 3 && x.every(i => i && i.text && i.lvl), 'items: 2–3 { lvl, text }'); if (sg.noteAt !== undefined) chunkT(sg.noteAt); }
  else if (sg.mode === 'remaining') { need('tasks', x => Array.isArray(x) && x.length >= 2 && x.length <= 6, 'tasks (2–6)'); need('offer', x => !!x, 'offer'); need('left', x => !!x, 'left'); for (const k of ['offerAt', 'leftAt']) if (sg[k] !== undefined) chunkT(sg[k]); }
  else if (KIT[sg.mode]) { KIT[sg.mode].check(sg, need, chunkT); for (const n of KIT[sg.mode].icons ? KIT[sg.mode].icons(sg) : []) if (!sandbox.ILLUS[n]) throw new Error(`${where}: unknown icon "${n}" (have: ${Object.keys(sandbox.ILLUS).join(', ')})`); }
  // answer time for quiz-like modes: chunk "reveal" (offset in the segment) or the last chunk, never before the question had time to be read
  sg.revealAt = (minR, what) => {
    const R = sg.reveal !== undefined ? Math.max(minR, sg.times([{ at: sg.reveal }])[0]) : Math.max(minR, chunks[sg.b].show + 0.2);
    if (R > sg.e - 0.5) console.warn(`warning: ${where}: ${what} shows only ${(sg.e - R).toFixed(1)} s before the board closes — add "reveal" or lengthen the segment`);
    return R;
  };
});
const sessions = [];
segs.forEach(sg => { const l = sessions[sessions.length - 1]; if (l && sg.s - l.e < 1.5) { l.e = sg.e; l.segs.push(sg); } else sessions.push({ s: sg.s, e: sg.e, bg: sg.bg, segs: [sg] }); });
// when each segment's content starts (after the background has come in) + what appears when
const BG_IN_D = { liege: 0.15, craie: 0.6, carnet: 0.55 };
sessions.forEach(ss => ss.segs.forEach((sg, j) => {
  sg.t0 = j ? sg.s : ss.s + BG_IN_D[ss.bg];
  const t0 = sg.t0, end = Math.max(t0 + 1.5, sg.e - 1.4), rv = sg.rv = [];   // rv: [element suffix, time, effect]
  if (KIT[sg.mode]) rv.push(...KIT[sg.mode].reveal(sg, t0, end));
  else if (sg.mode === 'compare') {
    rv.push(['t', t0, 'drop'], ['L', t0 + 0.35, 'pop'], ['vs', t0 + 0.6, 'stamp'], ['R', t0 + 0.8, 'pop']);
    const L = sg.left.items || [], R = sg.right.items || [], seq = [];
    for (let i = 0; i < Math.max(L.length, R.length); i++) { if (L[i] !== undefined) seq.push(['L' + i, L[i]]); if (R[i] !== undefined) seq.push(['R' + i, R[i]]); }
    sg.times(seq.map(x => x[1]), t0 + 1.4, end).forEach((t, i) => rv.push([seq[i][0], t, 'slide']));
  } else if (sg.mode === 'steps') {
    rv.push(['t', t0, 'drop']);
    sg.times(sg.items, t0 + 0.7, end).forEach((t, i) => { rv.push(['i' + i, t, 'slide']); if (i) rv.push(['i' + (i - 1), t, 'dim']); });
  } else if (sg.mode === 'conjug') {
    rv.push(['h', t0, 'drop']);
    const ts = sg.times(sg.rows.map(r => r[2] !== undefined ? { at: r[2] } : ''), t0 + 0.7, Math.min(end, t0 + 0.7 + 0.45 * sg.rows.length));
    ts.forEach((t, i) => rv.push(['c' + i, t, 'pop']));
    if (sg.note) rv.push(['n', Math.max(...ts) + 0.8, 'pop']);
  } else if (sg.mode === 'mindmap') {
    rv.push(['c', t0, 'pop']);
    sg.times(sg.items, t0 + 0.8, end).forEach((t, i) => rv.push(['l' + i, t, 'draw'], ['n' + i, t + 0.3, 'pop']));
  } else if (sg.mode === 'quiz') {
    rv.push(['q', t0, 'drop']);
    sg.options.forEach((o, i) => rv.push(['o' + i, t0 + 0.6 + i * 0.3, 'pop']));
    const R = sg.revealAt(t0 + 0.6 + sg.options.length * 0.3 + 1, 'quiz answer');
    sg.options.forEach((o, i) => rv.push(i === sg.answer ? ['ok' + i, R, 'fade'] : ['o' + i, R, 'dim']));
    rv.push(['tick', R + 0.1, 'stamp']);
    if (sg.explain) rv.push(['x', R + 0.6, 'pop']);
  } else if (sg.mode === 'timeline') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['ln', t0 + 0.4, 'draw']);
    sg.times(sg.items, t0 + 1.0, end).forEach((t, i) => rv.push(['d' + i, t, 'pop'], ['i' + i, t + 0.15, 'rise']));
  } else if (sg.mode === 'truefalse') {
    rv.push(['q', t0, 'drop'], ['v', t0 + 0.6, 'pop'], ['f', t0 + 0.85, 'pop']);
    const R = sg.revealAt(t0 + 2.2, 'vrai/faux answer');
    rv.push([sg.answer ? 'f' : 'v', R, 'dim'], ['s', R, 'stamp']);
    if (sg.explain) rv.push(['x', R + 0.7, 'pop']);
  } else if (sg.mode === 'fill') {
    rv.push(['t', t0, 'drop'], ['c', t0 + 0.35, 'pop']);
    if (sg.hint) rv.push(['h', t0 + 1.2, 'pop']);
    const R = sg.revealAt(t0 + (sg.hint ? 2.4 : 1.8), 'fill answer');
    rv.push(['a', R, 'stamp']);
    if (sg.en) rv.push(['e', R + 0.6, 'fade']);
  } else if (sg.mode === 'mistake') {
    rv.push(['t', t0, 'drop'], ['w', t0 + 0.4, 'pop']);
    const Rt = sg.rightAt !== undefined ? Math.max(t0 + 1.8, sg.times([{ at: sg.rightAt }])[0]) : Math.max(t0 + 1.8, (t0 + end) / 2);
    rv.push(['k', Rt - 0.6, 'strike'], ['wx', Rt - 0.6, 'stamp'], ['w', Rt - 0.2, 'dim'], ['r', Rt, 'slide'], ['rx', Rt + 0.3, 'stamp']);
    if (sg.note) rv.push(['n', Rt + 0.9, 'pop']);
  } else if (sg.mode === 'scale') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['bar', t0 + 0.4, 'strike'], ['lo', t0 + 0.8, 'fade'], ['hi', t0 + 0.9, 'fade']);
    sg.times(sg.items, t0 + 1.3, end).forEach((t, i) => rv.push(['i' + i, t, 'rise']));
  } else if (sg.mode === 'idiom') {
    rv.push(['h', t0, 'drop'], ['l', t0 + 0.7, 'pop']);
    const Mt = sg.meaningAt !== undefined ? Math.max(t0 + 2, sg.times([{ at: sg.meaningAt }])[0]) : Math.max(t0 + 2, (t0 + end) / 2);
    rv.push(['ar', Mt - 0.45, 'draw'], ['m', Mt, 'pop']);
    if (sg.ex) rv.push(['x', Mt + 0.9, 'rise']);
  } else if (sg.mode === 'order') {
    const n = sg.words.length;
    rv.push(['t', t0, 'drop']);
    sg.perm.forEach((w, j) => rv.push(['s' + j, t0 + 0.4 + j * 0.12, 'pop']));
    rv.push(['row', t0 + 0.5 + n * 0.12, 'fade']);
    const R = sg.revealAt(t0 + 0.6 + n * 0.12 + 1.5, 'order answer'), step = Math.min(0.45, Math.max(0.22, (sg.e - 1 - R) / n));
    sg.words.forEach((w, i) => { const j = sg.perm.indexOf(i); rv.push(['s' + j, R + i * step, 'dim'], ['a' + i, R + i * step, 'drop']); });
    if (sg.en) rv.push(['e', R + n * step + 0.3, 'fade']);
  } else if (sg.mode === 'gender') {
    rv.push(['t', t0, 'drop'], ['M', t0 + 0.4, 'pop'], ['F', t0 + 0.6, 'pop']);
    sg.times(sg.items, t0 + 1.3, end).forEach((t, i) => rv.push(['i' + i, t, sg.items[i].g === 'm' ? 'slideL' : 'slide']));
  } else if (sg.mode === 'falsefriend') {
    rv.push(['h', t0, 'drop'], ['l', t0 + 0.7, 'pop']);
    const Mt = sg.meaningAt !== undefined ? Math.max(t0 + 2.4, sg.times([{ at: sg.meaningAt }])[0]) : Math.max(t0 + 2.4, (t0 + end) / 2);
    rv.push(['k', Mt - 0.7, 'strike'], ['lx', Mt - 0.7, 'stamp'], ['m', Mt, 'pop'], ['mx', Mt + 0.3, 'stamp']);
    if (sg.fr) rv.push(['f', Mt + 0.9, 'fade']);
    if (sg.ex) rv.push(['x', Mt + 1.3, 'rise']);
  } else if (sg.mode === 'pronounce') {
    const n = sg.parts.length, R = t0 + 0.6 + n * 0.45 + 0.3;
    rv.push(['t', t0, 'drop']);
    sg.parts.forEach((p, i) => rv.push(['p' + i, t0 + 0.6 + i * 0.45, 'rise']));
    rv.push(['ipa', R, 'pop']);
    if (sg.en) rv.push(['e', R + 0.3, 'fade']);
    sg.parts.forEach((p, i) => { if (/\(/.test(p)) rv.push(['m' + i, R + 0.7, 'dim'], ['u' + i, R + 0.8, 'pop']); });
    const B = Math.min(R + 1.6, sg.e - 1 - n * 0.5);
    sg.parts.forEach((p, i) => rv.push(['p' + i, Math.max(R + 0.9, B) + i * 0.5, 'pulse']));
    if (sg.tip) rv.push(['n', Math.max(R + 0.9, B) + n * 0.5 + 0.2, 'pop']);
  } else if (sg.mode === 'register') {
    rv.push(['t', t0, 'drop']);
    if (sg.en) rv.push(['e', t0 + 0.4, 'fade']);
    sg.times(sg.items, t0 + 0.9, end).forEach((t, i) => rv.push(['s' + i, t, 'rise'], ['w' + i, t + 0.25, 'pop']));
  } else if (sg.mode === 'match') {
    const n = sg.pairs.length;
    rv.push(['t', t0, 'drop']);
    for (let i = 0; i < n; i++) rv.push(['L' + i, t0 + 0.5 + i * 0.15, 'slide'], ['R' + i, t0 + 0.6 + i * 0.15, 'slideL']);
    const R = sg.revealAt(t0 + 0.6 + n * 0.15 + 1.8, 'match answer'), step = Math.min(0.6, Math.max(0.3, (sg.e - 1 - R) / n));
    for (let i = 0; i < n; i++) { const j = sg.perm.indexOf(i), t = R + i * step; rv.push(['l' + i, t, 'draw'], ['oL' + i, t + 0.3, 'fade'], ['oR' + j, t + 0.3, 'fade']); }
  } else if (sg.mode === 'formula') {
    const n = sg.parts.length;
    rv.push(['t', t0, 'drop']);
    sg.parts.forEach((p, i) => { if (i) rv.push(['p' + i, t0 + 0.4 + i * 0.4, 'fade']); rv.push(['b' + i, t0 + 0.5 + i * 0.4, 'pop']); });
    const built = t0 + 0.5 + n * 0.4 + 0.5;
    const E = sg.exAt !== undefined ? Math.max(built, sg.times([{ at: sg.exAt }])[0]) : Math.max(built, Math.min((t0 + end) / 2, sg.e - 2 - n * 0.3));
    if (Array.isArray(sg.ex)) sg.ex.forEach((w, i) => rv.push(['e' + i, E + i * 0.3, 'drop']));
    else if (sg.ex) rv.push(['x', E, 'rise']);
    const after = E + (Array.isArray(sg.ex) ? n * 0.3 : 0.4) + 0.3;
    if (sg.en) rv.push(['en', after, 'fade']);
    if (sg.note) rv.push(['n', after + 0.5, 'pop']);
  } else if (sg.mode === 'transform') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['f', t0 + 0.4, 'pop']);
    const Mt = sg.changeAt !== undefined ? Math.max(t0 + 2, sg.times([{ at: sg.changeAt }])[0]) : Math.max(t0 + 2, (t0 + end) / 2);
    rv.push(['ar', Mt - 0.5, 'draw']);
    if (sg.label) rv.push(['l', Mt - 0.25, 'stamp']);
    rv.push(['o', Mt, 'rise']);
    if (sg.en) rv.push(['e', Mt + 0.8, 'fade']);
  } else if (sg.mode === 'family') {
    rv.push(['r', t0, 'pop']);
    sg.times(sg.items, t0 + 0.8, end).forEach((t, i) => rv.push(['l' + i, t, 'draw'], ['c' + i, t + 0.35, 'rise']));
    if (sg.note) rv.push(['n', Math.max(...sg.times(sg.items, t0 + 0.8, end)) + 1, 'pop']);
  } else if (sg.mode === 'dodont') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['H0', t0 + 0.35, 'pop'], ['H1', t0 + 0.6, 'pop']);
    const seq = [];
    for (let i = 0; i < Math.max(sg.do.length, sg.dont.length); i++) { if (sg.do[i] !== undefined) seq.push(['D' + i, sg.do[i]]); if (sg.dont[i] !== undefined) seq.push(['N' + i, sg.dont[i]]); }
    sg.times(seq.map(x => x[1]), t0 + 1.3, end).forEach((t, i) => rv.push([seq[i][0], t, seq[i][0][0] === 'D' ? 'slide' : 'slideL'], [seq[i][0] + 'x', t + 0.2, 'stamp']));
  } else if (sg.mode === 'fact') {
    rv.push(['c', t0, 'drop'], ['s', t0 + 0.5, 'stamp'], ['pm', t0 + 0.8, 'fade']);
    if (sg.icon) rv.push(['i', t0 + 1.0, 'pop']);
    const T = sg.textAt !== undefined ? Math.max(t0 + 1.2, sg.times([{ at: sg.textAt }])[0]) : t0 + 1.2;
    if (sg.number) rv.push(['num', T, 'stamp'], ['num', T + 0.5, 'pulse']);
    rv.push(['x', T + (sg.number ? 0.8 : 0), 'fade']);
    if (sg.en) rv.push(['e', T + (sg.number ? 0.8 : 0) + 0.9, 'fade']);
  } else if (sg.mode === 'connect') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['l', t0 + 0.4, 'slide'], ['r', t0 + 0.8, 'slideL']);
    const C = sg.connAt !== undefined ? Math.max(t0 + 1.6, sg.times([{ at: sg.connAt }])[0]) : t0 + 1.8;
    rv.push(['c', C, 'stamp'], ['lk', C + 0.3, 'draw']);
    if (sg.sense) rv.push(['s', C + 0.8, 'pop']);
    if (sg.en) rv.push(['e', C + 1.1, 'fade']);
    (sg.more || []).length && sg.times(sg.more, C + 2.2, Math.max(C + 2.2, end)).forEach((t, i) => rv.push(['x' + i, t, 'rise']));
  } else if (sg.mode === 'starter') {
    rv.push(['t', t0, 'drop']);
    sg.starters.forEach((st, i) => rv.push(['s' + i, t0 + 0.5 + i * 0.5, 'slide']));
    const base = t0 + 0.6 + sg.starters.length * 0.5;
    const ts = sg.times(sg.examples, base + 0.6, Math.max(base + 0.6, end - 1));
    ts.forEach((t, j) => { t = Math.max(t, base + 0.4); if (j) sg.starters.forEach((_, i) => rv.push(['e' + (j - 1) + '_' + i, t - 0.35, 'out']));
      sg.starters.forEach((_, i) => rv.push(['e' + j + '_' + i, t + i * 0.9, 'write'])); });
  } else if (sg.mode === 'sort') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['L', t0 + 0.4, 'pop'], ['R', t0 + 0.6, 'pop']);
    sg.times(sg.items, t0 + 1.4, end).forEach((t, i) => rv.push(['i' + i, t, sg.items[i].side === 'l' ? 'sortL' : 'sortR'], ['m' + i, t + 0.75, 'stamp']));
  } else if (sg.mode === 'innervoice') {
    rv.push(['t', t0, 'drop'], ['v', t0 + 0.4, 'pop'], ['v', t0 + 1.0, 'shake']);
    const ts = sg.times(sg.replies, t0 + 2.2, end).map(t => Math.max(t, t0 + 1.8));
    ts.forEach((t, i) => rv.push(['r' + i, t, 'slideL'], ['rk' + i, t + 0.3, 'stamp'], ['v', t + 0.25, 'shrink' + (i + 1)]));
    if (sg.end) rv.push(['x', sg.endAt !== undefined ? Math.max(ts.at(-1) + 0.8, sg.times([{ at: sg.endAt }])[0]) : Math.min(ts.at(-1) + 1.4, Math.max(ts.at(-1) + 0.8, sg.e - 1.2)), 'stamp']);
  } else if (sg.mode === 'rescue') {
    rv.push(['t', t0, 'drop'], ['b', t0 + 0.35, 'pop'], ['lid', t0 + 1.0, 'lid']);
    if (sg.kit) rv.push(['kl', t0 + 0.7, 'fade']);
    sg.times(sg.phrases, t0 + 1.5, end).forEach((t, i) => rv.push(['p' + i, Math.max(t, t0 + 1.4), 'flyout']));
  } else if (sg.mode === 'between') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    let t = t0 + 0.4;
    if (sg.q) { rv.push(['q', t, 'pop']); t += 0.7; }
    rv.push(['ln', t, 'draw'], ['L', t + 0.2, 'slide'], ['R', t + 0.5, 'slideL']);
    const ts = sg.times(sg.items, t + 1.6, end).map(x => Math.max(x, t + 1.4));
    rv.push(['L', ts[0] - 0.3, 'dim'], ['R', ts[0] - 0.3, 'dim'], ['Lx', ts[0] - 0.2, 'stamp'], ['Rx', ts[0] - 0.1, 'stamp'], ['ar', ts[0] - 0.1, 'draw']);
    ts.forEach((x, i) => rv.push(['i' + i, x, 'rise'], ['k' + i, x + 0.3, 'stamp']));
    if (sg.label) rv.push(['lb', ts.at(-1) + 0.8, 'fade']);
  } else if (sg.mode === 'trust') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    sg.rings.forEach((r, i) => rv.push(['r' + i, t0 + 0.3 + i * 0.35, i ? 'draw' : 'pop'], ['rl' + i, t0 + 0.5 + i * 0.35, 'pop']));
    const ts = sg.times(sg.items, t0 + 0.9 + sg.rings.length * 0.35, end).map(x => Math.max(x, t0 + 0.6 + sg.rings.length * 0.35));
    ts.forEach((x, i) => rv.push(['d' + i, x, 'stamp'], ['ld' + i, x + 0.15, 'draw'], ['i' + i, x + 0.35, 'slideL']));
    if (sg.note) rv.push(['n', sg.noteAt !== undefined ? Math.max(ts.at(-1) + 0.8, sg.times([{ at: sg.noteAt }])[0]) : Math.min(ts.at(-1) + 1.2, Math.max(ts.at(-1) + 0.8, sg.e - 1.2)), 'pop']);
  } else if (sg.mode === 'tone') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    rv.push(['bar', t0 + 0.3, 'fade'], ['lo', t0 + 0.5, 'slide'], ['hi', t0 + 0.6, 'slideL'], ['z', t0 + 0.9, 'pop']);
    sg.times(sg.items, t0 + 1.6, end).map(x => Math.max(x, t0 + 1.4)).forEach((x, i) => rv.push(['i' + i, x, 'rise'], ['p' + i, x + 0.35, 'drop'], ['k' + i, x + 0.7, 'stamp']));
  } else if (sg.mode === 'subtext') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const E = at(sg.saidAt, t0 + 0.5), H = at(sg.heardAt, E + 1.4), M = at(sg.meantAt, H + 1.8);
    rv.push(['t', t0, 'drop'], ['s', E, 'stamp'], ['la', H - 0.2, 'draw'], ['H', H + 0.1, 'slide'], ['kh', H + 0.8, 'stamp'], ['ra', M - 0.2, 'draw'], ['M', M + 0.1, 'slideL'], ['km', M + 0.8, 'stamp']);
    if (sg.note) rv.push(['n', at(sg.noteAt, M + 1.4), 'pop']);
  } else if (sg.mode === 'touche') {
    const Tm = sg.times(sg.items, t0 + 0.8, end);
    rv.push(['t', t0, 'drop'], ['b', t0 + 0.3, 'pop']);
    Tm.forEach((x, i) => rv.push(['y' + i, x, 'slideL'], ['p' + i, x + 0.35, 'stamp'], ['h' + i, x + 0.35, 'pop'])); if (sg.note) rv.push(['n', sg.noteAt !== undefined ? sg.times([{ at: sg.noteAt }])[0] : Tm.at(-1) + 1.4, 'pop']);
  } else if (sg.mode === 'coupure') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const C = at(sg.cutAt, t0 + 1.6), A = at(sg.replyAt, C + 1.6), R = at(sg.restAt, A + 1.6);
    rv.push(['t', t0, 'drop'], ['s', t0 + 0.4, 'slide'], ['c', C, 'stamp'], ['x', C + 0.2, 'pop'], ['a', A, 'slideL'], ['l', R - 0.1, 'draw'], ['r', R + 0.2, 'slideL'], ['k', R + 1, 'stamp']);
  } else if (sg.mode === 'trio') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d, D = Math.max(1.2, (sg.e - t0 - 1) / 3.6);
    if (sg.title) rv.push(['t', t0, 'drop']);
    let last = t0 + 0.4; sg.cols.forEach((c, i) => { const a = at(c.at, i ? Math.max(last, t0 + 0.6 + i * D * (c.at !== undefined ? 0 : 1)) : t0 + 0.5), y = at(c.sayAt, a + 0.6), h = at(c.helpAt, y + 1); rv.push(['c' + i, a, 'pop'], ['s' + i, y, 'fade']); if (c.help) rv.push(['h' + i, h, 'stamp']); last = a + 0.3; });
    if (sg.note) rv.push(['n', at(sg.noteAt, last + 1.6), 'pop']);
  } else if (sg.mode === 'sonde') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d, Q = at(sg.qAt, t0 + 0.4);
    rv.push(['t', t0, 'drop'], ['q', Q, 'pop']); let last = Q + 0.6;
    sg.cases.forEach((c, i) => { const a = at(c.at, last + 0.6), y = at(c.ansAt, a + 0.7), z = at(c.soAt, y + 0.8); rv.push(['c' + i, a, i ? 'slideL' : 'slide'], ['a' + i, y, 'stamp'], ['r' + i, z - 0.2, 'draw'], ['s' + i, z, 'rise']); last = z; });
    if (sg.tip) rv.push(['n', at(sg.tipAt, last + 1), 'pop']);
  } else if (sg.mode === 'moities') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const D = at(sg.saidAt, t0 + 0.6), Q = at(sg.askAt, D + 1), H = at(sg.hiddenAt, Q + 1.6);
    rv.push(['t', t0, 'drop'], ['D', D, 'slide'], ['Q', Q, 'slideL'], ['cv', Q + 0.1, 'fade'], ['H', H, 'focus'], ['kh', H + 0.6, 'stamp']);
    if (sg.whole) rv.push(['w', at(sg.wholeAt, H + 2), 'pop']);
  } else if (sg.mode === 'contourner') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const B = at(sg.blockAt, t0 + 1.4), W = sg.times(sg.ways, B + 0.8, end).map(x => Math.max(x, B + 0.5));
    rv.push(['t', t0, 'drop'], ['wd', t0 + 0.4, 'pop'], ['bk', B, 'stamp'], ['ar', W[0] - 0.4, 'draw']);
    W.forEach((x, i) => rv.push(['y' + i, x, 'slideL'], ['k' + i, x + 0.5, 'stamp'])); if (sg.tip) rv.push(['n', at(sg.tipAt, W.at(-1) + 1.2), 'pop']);
  } else if (sg.mode === 'trait') {
    const A = sg.times(sg.items, t0 + 1.6, end).map(x => Math.max(x, t0 + 1.2));
    rv.push(['t', t0, 'drop'], ['pg', t0 + 0.2, 'fade'], ['ln', t0 + 0.6, 'draw'], ['hl', t0 + 0.9, 'pop'], ['hr', t0 + 1.1, 'pop']);
    sg.items.forEach((x, i) => rv.push(['i' + i, A[i], x.side === 'l' ? 'slide' : 'slideL'], ['k' + i, A[i] + 0.4, 'stamp']));
    if (sg.shiftAt !== undefined) { const S = Math.max(t0 + 2.4, sg.times([{ at: sg.shiftAt }])[0]); rv.push(['gr', S, 'shiftL']); if (sg.more) rv.push(['mo', sg.moreAt !== undefined ? Math.max(S + 0.6, sg.times([{ at: sg.moreAt }])[0]) : S + 0.8, 'pop']); }
  } else if (sg.mode === 'niveaux') {
    const A = sg.times(sg.items, t0 + 0.7, end).map(x => Math.max(x, t0 + 0.5)); rv.push(['t', t0, 'drop']);
    A.forEach((x, i) => { rv.push(['c' + i, x, 'rise'], ['b' + i, x + 0.25, 'stamp']); if (i) rv.push(['a' + i, x - 0.25, 'draw']); });
    if (sg.note) rv.push(['n', sg.noteAt !== undefined ? Math.max(t0 + 1.4, sg.times([{ at: sg.noteAt }])[0]) : A.at(-1) + 1.4, 'pop']);
  } else if (sg.mode === 'remaining') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const A = sg.times(sg.tasks, t0 + 0.8, end), O = at(sg.offerAt, t0 + 2), L = at(sg.leftAt, O + 1.6);
    rv.push(['t', t0, 'drop']); sg.tasks.forEach((_, i) => rv.push(['i' + i, A[i], 'slide']));
    rv.push(['o', O, 'pop']); (sg.done || []).forEach((q, j) => rv.push(['d' + q, O + 0.8 + j * 0.2, 'stamp'])); rv.push(['br', L - 0.2, 'draw'], ['l', L, 'stamp']);
  } else if (sg.mode === 'decode') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const E = t0 + 0.5, Pl = at(sg.plainAt, E + 1.4), U = at(sg.useAt, Pl + 1.6);
    rv.push(['t', t0, 'drop'], ['x', E, 'stamp'], ['ar', Pl - 0.2, 'draw'], ['p', Pl + 0.1, 'pop']);
    if (sg.en) rv.push(['e', Pl + 0.8, 'fade']); if (sg.ok) rv.push(['ok', U, 'slide']); if (sg.no) rv.push(['no', U + 0.6, 'slideL']);
  } else if (sg.mode === 'replay') {
    const A = sg.times(sg.takes, t0 + 1, end); rv.push(['t', t0, 'drop'], ['nw', t0 + 0.4, 'pop']);
    sg.takes.forEach((x, i) => { const a = Math.max(A[i], t0 + 0.9), f = x.effectAt !== undefined ? Math.max(a + 1, sg.times([{ at: x.effectAt }])[0]) : a + 2; rv.push(['h' + i, a, 'stamp'], ['r' + i, a + 0.3, 'slide'], ['l' + i, f - 0.3, 'draw'], ['f' + i, f, 'slideL'], ['k' + i, f + 0.6, 'stamp']); });
  } else if (sg.mode === 'inverse') {
    const at = (n, d) => n !== undefined ? Math.max(d, sg.times([{ at: n }])[0]) : d;
    const M = at(sg.meAt, t0 + 0.5), F = at(sg.flipAt, M + 1.2), O = at(sg.otherAt, F + 1.4);
    rv.push(['t', t0, 'drop'], ['M', M, 'slide'], ['ar', F, 'draw'], ['fl', F + 0.3, 'pop'], ['O', O, 'slideL'], ['k', O + 0.6, 'stamp']);
    if (sg.note) rv.push(['n', at(sg.noteAt, O + 1.4), 'pop']);
  } else if (sg.mode === 'precise') {
    rv.push(['t', t0, 'drop']);
    const V = Math.max(t0 + 0.6, sg.vagueAt !== undefined ? sg.times([{ at: sg.vagueAt }])[0] : t0 + 0.6), S = Math.max(t0 + 0.6, sg.sharpAt !== undefined ? sg.times([{ at: sg.sharpAt }])[0] : (t0 + end) / 2);
    [['v', V, 'pop', sg.vague], ['s', S, 'focus', sg.sharp]].forEach(([k, t, fx, o]) => { rv.push([k + 'q', t, fx]); if (o.a) rv.push([k + 'l', t + 1.3, 'draw'], [k + 'a', t + 1.5, 'slideL'], [k + 'k', t + 2.1, 'stamp']); });
    if (sg.tip) rv.push(['n', Math.max(V, S) + 2.8, 'pop']);
  } else if (sg.mode === 'anatomy') {
    rv.push(['t', t0, 'drop']);
    const ts = sg.times(sg.parts, t0 + 0.6, end).map(x => Math.max(x, t0 + 0.4));
    ts.forEach((x, i) => rv.push(['n' + i, x, 'stamp'], ['p' + i, x + 0.1, 'slide'], ['l' + i, x + 0.6, 'draw'], ['r' + i, x + 0.8, 'slideL']));
    if (sg.en) rv.push(['en', ts.at(-1) + 1.3, 'fade']);
  } else if (sg.mode === 'fork') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    const R0 = t0 + 1.2, A = sg.realAt !== undefined ? Math.max(R0, sg.times([{ at: sg.realAt }])[0]) : R0, O = sg.otherAt !== undefined ? Math.max(R0, sg.times([{ at: sg.otherAt }])[0]) : Math.max(R0, (t0 + end) / 2);
    rv.push(['s', t0 + 0.3, 'pop'], ['tr', t0 + 0.7, 'draw'], ['ra', A, 'draw'], ['A', A + 0.35, 'slideL'], ['rb', O, 'fade'], ['B', O + 0.35, 'slideL']);
    if (sg.note) rv.push(['n', Math.max(A, O) + 1.2, 'pop']);
  } else if (sg.mode === 'swap') {
    if (sg.title) rv.push(['t', t0, 'drop']);
    sg.parts.forEach((p, i) => { if (i) rv.push(['p' + i, t0 + 0.4 + i * 0.4, 'fade']); rv.push(['b' + i, t0 + 0.5 + i * 0.4, 'pop']); });
    const built = t0 + 0.6 + sg.parts.length * 0.4;
    if (sg.en) rv.push(['en', built, 'fade']);
    const rows = Array.from({ length: sg.nRows }, (_, r) => sg.altAt ? { at: sg.altAt[r] } : 'row');
    const ts = sg.times(rows, built + 1.0, end).map(x => Math.max(x, built + 0.8));
    ts.forEach((x, r) => sg.alts.forEach((a, i) => { if (a[r] !== undefined) rv.push(['a' + i + '_' + r, x + i * 0.18, 'drop']); }));
    if (sg.note) rv.push(['n', ts.at(-1) + 0.9, 'pop']);
  }
}));
cards.forEach(c => { c.hidden = sessions.some(ss => c.s >= ss.s - 0.3 && c.s <= ss.e + 0.3); });
bubs.forEach(b => { const ss = sessions.find(ss => b.t < ss.e + 0.6 && b.t + BUB_D > ss.s - 0.4); if (ss) throw new Error(`chunk ${b.ci}: illustration "${b.type}" overlaps the board at ${ss.s.toFixed(1)}–${ss.e.toFixed(1)}s — move or drop it`); });
if (sessions.length && sessions[sessions.length - 1].e + 0.8 > RECAP_AT) throw new Error('board runs into the recap');

/* ---------- story cutaways (episode.json "stories", see tools/story.mjs) ---------- */
const STORY = buildStories(EP.stories, { chunks, ILLUS: sandbox.ILLUS, OUT_LEA: sandbox.OUT_LEA, OUT_MAT: sandbox.OUT_MAT, lea: EP.lea, mat: EP.mat, root: ROOT
  });
STORY.wins.forEach(w => {
  const ss = sessions.find(ss => w.s < ss.e + 0.8 && w.e > ss.s - 0.8); if (ss) throw new Error(`story ${w.k} overlaps the board at ${ss.s.toFixed(1)}–${ss.e.toFixed(1)}s`);
  const b = bubs.find(b => b.t < w.e && b.t + BUB_D > w.s); if (b) throw new Error(`chunk ${b.ci}: illustration "${b.type}" falls inside story ${w.k} — drop it (the story shows it)`);
  if (w.e > RECAP_AT - 0.3) throw new Error(`story ${w.k} runs into the recap`);
});

// listener sips coffee now and then (every ~35–70 s each, while the other talks ≥ 4.5 s, not on the board, not during an emote)
const sips = [], sR = mulberry32(33);
if (STAGE.sips) ['lea', 'mat'].forEach(who => {
  let next = 15 + sR() * 25;
  turns.filter(t => t.who !== who && t.e - t.s >= 4.5).forEach(t => {
    const st = t.s + 0.8;
    if (st < next || st + 2.6 > t.e) return;
    if (emotes.some(e => e.who === who && e.t < st + 2.8 && e.t + EMO_D > st - 0.3)) return;
    if (sessions.some(ss => st < ss.e + 0.8 && st + 2.6 > ss.s - 0.5)) return;
    sips.push({ who, t: +st.toFixed(3) }); next = st + 35 + sR() * 35;
  });
});

const END = Math.max(EP.audioEnd, chunks[chunks.length - 1].hide);
const RECAP = RECAP_AT, RECAP_D = cards.length > 8 ? 7 : 5;
// channel outro (end screen after the recap, tools/bookends.mjs); episode.json "outro": false turns it off. No intro (owner's call).
const OUTRO_ON = EP.outro !== false;
const OUTRO = +(RECAP + RECAP_D).toFixed(2), OUTRO_D = OUTRO_ON ? 20 : 0;
const TOTAL = +(OUTRO + OUTRO_D).toFixed(2);
// resting mouths: a soft smile while listening, a grin for greetings and the end screen (tools/mouths.mjs)
const LISTEN = listenerPlan({ chunks, turns, emotes, EMO_D, RECAP_AT, walk: WALK, mulberry32 });   // brows, eyes and smiles of the one who listens
const MOUTH = mouthTrack({ words, chunks, emotes, EMO_D, outro: OUTRO_ON ? RECAP : 0, extra: LISTEN.moods });
// name tags: shown while someone talks, except while their emote symbol is up (same spot above the head); no flashes under 1.2 s
const TAGS = turns.flatMap(t => {
  let iv = [[t.s - 0.2, t.e + 0.15]];
  emotes.filter(e => e.who === t.who).forEach(e => { const a = e.t - 0.25, z = e.t + EMO_D + 0.05; iv = iv.flatMap(([s, x]) => (z <= s || a >= x ? [[s, x]] : [[s, a], [z, x]].filter(([p, q]) => q > p))); });
  return iv.filter(([s, x]) => x - s >= 1.2 || (s === t.s - 0.2 && x === t.e + 0.15)).map(([s, x]) => [t.who, +Math.max(0, s).toFixed(2), +x.toFixed(2)]);
});
const f = n => (+n).toFixed(3);

/* ---------- talk.html ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// subtitle box: fixed width, fixed font size (44px) for French and English, speaker tag on the top-left edge.
// Every chunk must fit one line: French ≤ SUB_FR chars, English ≤ SUB_EN chars (checked when aligning chunks).
const subsHTML = chunks.map((c, i) => `
    <div id="sub${i}" class="clip subWrap" data-start="${f(c.show)}" data-duration="${f(c.hide - c.show)}" data-track-index="3">
      <div class="subBox"><div class="subWho ${c.who}">${c.who === 'lea' ? 'Léa' : 'Mathieu'}</div><div class="subFr">${c.toks.map(t => `<span class="w${t.v ? ' vocab' : ''}" id="${t.id}">${t.v ? '<i class="ul"></i>' : ''}<b class="tx">${esc(t.t)}</b></span>`).join(' ')}</div><div class="subEn">${esc(c.en)}</div></div>
    </div>`).join('');
const cardsHTML = () => cards.map((c, i) => c.hidden ? '' : `
    <div id="card${i}" class="clip cardWrap" data-start="${f(c.s)}" data-duration="${f(c.d + (WALK && !c.fade ? 0.6 : 0))}" data-track-index="4">
      <div class="card"><span class="tag">${esc(c.tag)}</span><div class="word">${esc(c.word)}</div><div class="ipa">${esc(c.ipa)}</div>
      <div class="mean">${esc(c.mean)}</div><div class="ex">${esc(c.ex)}<i>${esc(c.exEn)}</i></div></div>
    </div>`).join('');
// board backgrounds (only the ones this episode uses are emitted)
const boardRnd = mulberry32(11), BR = (a, b, d = 0) => (a + boardRnd() * (b - a)).toFixed(d);
const BOARD_SVG = {
  liege: () => `
  <rect width="1920" height="1080" fill="#7a4c33"/><rect x="0" y="0" width="1920" height="1080" fill="none" stroke="#5e3825" stroke-width="18"/>
  <rect x="44" y="34" width="1832" height="1012" rx="12" fill="#c9965f"/>
  <g fill="#a87542" opacity=".55">${Array.from({ length: 520 }, () => `<ellipse cx="${BR(60, 1860)}" cy="${BR(50, 1030)}" rx="${BR(1.5, 4.5, 1)}" ry="${BR(1, 3, 1)}"/>`).join('')}</g>
  <g fill="#e2b77f" opacity=".5">${Array.from({ length: 260 }, () => `<circle cx="${BR(60, 1860)}" cy="${BR(50, 1030)}" r="${BR(1, 3, 1)}"/>`).join('')}</g>
  <rect x="44" y="34" width="1832" height="1012" rx="12" fill="none" stroke="#00000030" stroke-width="10"/>`,
  craie: () => `
  <rect width="1920" height="1080" fill="#e9dcc3"/>
  <rect x="26" y="20" width="1868" height="1040" rx="14" fill="#8a5a3c"/><rect x="26" y="20" width="1868" height="1040" rx="14" fill="none" stroke="#6e4630" stroke-width="6"/>
  <rect x="54" y="46" width="1812" height="988" rx="6" fill="#2f4a3e"/>
  <g fill="#ffffff">${Array.from({ length: 34 }, () => `<ellipse cx="${BR(120, 1800)}" cy="${BR(90, 990)}" rx="${BR(80, 260)}" ry="${BR(20, 70)}" opacity="${BR(0.012, 0.03, 3)}" transform="rotate(${BR(-12, 12)} 960 540)"/>`).join('')}</g>
  <g stroke="#ffffff" stroke-width="3" fill="none" opacity=".07" stroke-linecap="round">${Array.from({ length: 10 }, () => { const x = +BR(120, 1600), y = +BR(110, 980); return `<path d="M${x} ${y} q40 -18 80 0 t80 0 t80 0"/>`; }).join('')}</g>
  <rect x="54" y="46" width="1812" height="988" rx="6" fill="none" stroke="#00000040" stroke-width="10"/>
  <rect x="300" y="1022" width="1320" height="22" rx="6" fill="#6e4630"/><rect x="760" y="1012" width="70" height="14" rx="6" fill="#f4f1e8"/><rect x="860" y="1014" width="44" height="12" rx="5" fill="#f3c96b"/><rect x="1100" y="1008" width="110" height="20" rx="4" fill="#b98d6a"/><rect x="1104" y="1002" width="102" height="8" rx="3" fill="#3a2e28"/>`,
  carnet: () => `
  <rect width="1920" height="1080" fill="#b98d6a"/>${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${40 + i * 80} C600 ${30 + i * 80} 1300 ${55 + i * 80} 1920 ${40 + i * 80}" stroke="#a57a59" stroke-width="4" fill="none"/>`).join('')}
  <rect x="96" y="40" width="1740" height="1030" rx="10" fill="#00000026" transform="translate(10 12)"/>
  <rect x="96" y="40" width="1740" height="1030" rx="10" fill="#fffdf6"/>
  <g stroke="#9cb9d8" stroke-width="2.5">${Array.from({ length: 17 }, (_, i) => `<line x1="96" y1="${150 + i * 54}" x2="1836" y2="${150 + i * 54}"/>`).join('')}</g>
  <line x1="300" y1="40" x2="300" y2="1070" stroke="#e08a8a" stroke-width="3"/>
  <g>${Array.from({ length: 30 }, (_, i) => `<circle cx="${140 + i * 57}" cy="70" r="11" fill="#b98d6a"/><path d="M${140 + i * 57} 70 v-48" stroke="#8a8f96" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>
  <circle cx="1560" cy="740" r="70" fill="none" stroke="#b98d6a" stroke-width="10" opacity=".22"/>`,
};
const usedBG = [...new Set(sessions.map(ss => ss.bg))];
const boardBG = usedBG.map(bg => `<div class="bbg" id="bbg-${bg}"><svg viewBox="0 0 1920 1080" width="1920" height="1080" style="position:absolute;inset:0">${BOARD_SVG[bg]()}</svg></div>`).join('');
const NAME = { lea: 'Léa', mat: 'Mathieu' }, LETTERS = 'ABCD';
const titleHTML = (sg, k, def) => (sg.title || def) ? `<div class="btitle pc rv" id="bs${k}_t"><i class="pin"></i>${esc(sg.title || def)}</div>` : '';
const ending = s => { const [a, b] = String(s).split('|'); return esc(a) + (b !== undefined ? `<em>${esc(b)}</em>` : ''); };
const MODE_HTML = {
  word: (sg, k) => `
        <div class="bpaper pc"><i class="pin"></i><span class="tag">${esc(sg.tag)}</span><div class="bword">${esc(sg.word)}</div><div class="bipa">${esc(sg.ipa)}</div>
          <div class="bmean">${esc(sg.mean)}</div>${sg.ex ? `<div class="bex">${esc(sg.ex)}<i>${esc(sg.exEn)}</i></div>` : ''}</div>
        ${sg.icon ? `<div class="bpola pc"><i class="pin y"></i><svg viewBox="0 0 300 200" width="360" height="240"><g filter="url(#pencil)">${sandbox.ILLUS[sg.icon].svg}</g></svg></div>` : ''}
        ${sg.note ? `<div class="bnote pc${sg.icon ? '' : ' solo'}"><i class="pin"></i>${esc(sg.note)}</div>` : ''}`,
  sketch: (sg, k) => `
        <div class="btitle pc"><i class="pin"></i>${esc(sg.title || 'En situation')}</div>
        ${sg.lines.map((l, j) => `<div class="bl pc ${l.who}" id="bseg${k}l${j}" style="top:${196 + (j % 4) * 168}px"><i class="pin"></i><b>${NAME[l.who]}</b>${esc(l.text)}</div>`).join('')}`,
  compare: (sg, k) => {
    const col = (side, c) => `<div class="bcol ${side}"><div class="bch pc rv" id="bs${k}_${side}"><i class="pin"></i><div class="bchh">${esc(c.head)}</div>${c.sub ? `<div class="bchs">${esc(c.sub)}</div>` : ''}</div>
          ${(c.items || []).map((it, i) => `<div class="bci rv" id="bs${k}_${side}${i}">${esc(itemText(it))}</div>`).join('')}</div>`;
    return `
        ${sg.title ? `<div class="btitle pc rv" id="bs${k}_t"><i class="pin"></i>${esc(sg.title)}</div>` : ''}
        ${col('L', sg.left)}<div class="bvs rv" id="bs${k}_vs">${esc(sg.vs || 'VS')}</div>${col('R', sg.right)}`;
  },
  steps: (sg, k) => `
        ${sg.title ? `<div class="btitle pc rv" id="bs${k}_t"><i class="pin"></i>${esc(sg.title)}</div>` : ''}
        <div class="bsteps${sg.items.length > 4 ? ' many' : ''}">${sg.items.map((it, i) => `<div class="bstep pc rv" id="bs${k}_i${i}"><b>${i + 1}</b><span>${esc(itemText(it))}</span></div>`).join('')}</div>`,
  conjug: (sg, k) => {
    const half = Math.ceil(sg.rows.length / 2);
    return `
        <div class="bcjh pc rv" id="bs${k}_h"><i class="pin"></i><span class="bcjv">${esc(sg.verb)}</span>${sg.tense ? `<span class="tag">${esc(sg.tense)}</span>` : ''}</div>
        <div class="bcjg" style="grid-template-rows:repeat(${half},auto)">${sg.rows.map((r, i) => `<div class="bcjc pc rv" id="bs${k}_c${i}"><span class="bcjp">${esc(r[0])}</span> ${ending(r[1])}</div>`).join('')}</div>
        ${sg.note ? `<div class="bnote pc bcjn rv" id="bs${k}_n"><i class="pin"></i>${esc(sg.note)}</div>` : ''}`;
  },
  mindmap: (sg, k) => {
    const n = sg.items.length, CX = 960, CY = 430;
    const pos = sg.items.map((_, i) => { const a = (-90 + 180 / n + i * 360 / n) * Math.PI / 180; return [Math.round(CX + 480 * Math.cos(a)), Math.round(CY + 255 * Math.sin(a))]; });
    return `
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080">${pos.map(([x, y], i) => `<line class="rv" id="bs${k}_l${i}" x1="${CX}" y1="${CY}" x2="${x}" y2="${y}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</svg>
        <div class="bmmc pc rv" id="bs${k}_c">${sg.icon ? `<svg viewBox="0 0 300 200" width="150" height="100"><g filter="url(#pencil)">${sandbox.ILLUS[sg.icon].svg}</g></svg>` : ''}<div>${esc(sg.word)}</div></div>
        ${pos.map(([x, y], i) => `<div class="bmmn rv" id="bs${k}_n${i}" style="left:${x}px;top:${y}px"><div class="pc">${esc(itemText(sg.items[i]))}</div></div>`).join('')}`;
  },
  quiz: (sg, k) => `
        <div class="bq pc rv" id="bs${k}_q"><i class="pin"></i><b>?</b>${esc(sg.q)}</div>
        <div class="bopts${sg.options.length > 2 ? '' : ' two'}">${sg.options.map((o, i) => `<div class="bo pc rv" id="bs${k}_o${i}"><i class="okl rv" id="bs${k}_ok${i}"></i><b class="lt">${LETTERS[i]}</b><span>${esc(itemText(o))}</span>${i === sg.answer ? `<span class="btick rv" id="bs${k}_tick">✓</span>` : ''}</div>`).join('')}</div>
        ${sg.explain ? `<div class="bnote pc bqx rv" id="bs${k}_x"><i class="pin"></i>${esc(sg.explain)}</div>` : ''}`,
  timeline: (sg, k) => {
    const n = sg.items.length, X0 = 360, X1 = 1560, xs = sg.items.map((_, i) => Math.round(X0 + (n === 1 ? 0.5 : i / (n - 1)) * (X1 - X0)));
    const w = Math.min(360, Math.floor((X1 - X0) / (n - 1)) - 20);
    return `
        ${titleHTML(sg, k)}
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080"><line class="rv btll" id="bs${k}_ln" x1="${X0 - 70}" y1="400" x2="${X1 + 70}" y2="400" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
        ${sg.items.map((it, i) => `<div class="btld rv" id="bs${k}_d${i}" style="left:${xs[i]}px"><b></b>${it.label ? `<span>${esc(it.label)}</span>` : ''}</div>
        <div class="btli pc rv${n > 4 ? ' sm' : ''}" id="bs${k}_i${i}" style="left:${xs[i] - w / 2}px;width:${w}px;top:${i % 2 && n > 3 ? 600 : 470}px">${esc(itemText(it))}</div>`).join('')}`;
  },
  truefalse: (sg, k) => `
        <div class="btf pc rv" id="bs${k}_q"><i class="pin"></i><div class="btfh">Vrai ou faux ?</div>${esc(sg.q)}
          <div class="btfs ${sg.answer ? 'ok' : 'no'} rv" id="bs${k}_s"><span>${sg.answer ? 'VRAI ✓' : 'FAUX ✗'}</span></div></div>
        <div class="btfo ok pc rv" id="bs${k}_v">Vrai</div><div class="btfo no pc rv" id="bs${k}_f">Faux</div>
        ${sg.explain ? `<div class="bnote pc bqx btfx rv" id="bs${k}_x"><i class="pin"></i>${esc(sg.explain)}</div>` : ''}`,
  fill: (sg, k) => {
    const [a, b] = sg.sentence.split('___');
    return `
        ${titleHTML(sg, k, 'Complète la phrase !')}
        <div class="bfill pc rv" id="bs${k}_c"><i class="pin"></i>${esc(a)}<span class="bblank" style="min-width:${Math.max(4, sg.answer.length) * 0.62 + 1}em"><span class="bans rv" id="bs${k}_a">${esc(sg.answer)}</span></span>${esc(b)}
          ${sg.en ? `<div class="bfen rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}</div>
        ${sg.hint ? `<div class="bnote pc bfh rv" id="bs${k}_h"><i class="pin"></i>${esc(sg.hint)}</div>` : ''}`;
  },
  mistake: (sg, k) => `
        ${titleHTML(sg, k, 'Attention, erreur fréquente !')}
        <div class="bmk w pc rv" id="bs${k}_w"><i class="bmkx rv" id="bs${k}_wx">✗</i><span>${esc(sg.wrong)}<i class="bstrike rv" id="bs${k}_k"></i></span></div>
        <div class="bmk r pc rv" id="bs${k}_r"><i class="bmkx rv" id="bs${k}_rx">✓</i><span>${esc(sg.right)}</span></div>
        ${sg.note ? `<div class="bnote pc bmkn rv" id="bs${k}_n"><i class="pin"></i>${esc(sg.note)}</div>` : ''}`,
  scale: (sg, k) => {
    const n = sg.items.length, X0 = 470, X1 = 1450;
    return `
        ${titleHTML(sg, k)}
        <div class="bscbar rv" id="bs${k}_bar"></div>
        <div class="bsclab lo rv" id="bs${k}_lo">${esc(sg.low || '−')}</div><div class="bsclab hi rv" id="bs${k}_hi">${esc(sg.high || '+')}</div>
        ${sg.items.map((it, i) => `<div class="bsci rv" id="bs${k}_i${i}" style="left:${Math.round(X0 + i / (n - 1) * (X1 - X0))}px"><div class="pc" style="font-size:${Math.round(32 + 20 * i / (n - 1))}px">${esc(itemText(it))}</div><b></b></div>`).join('')}`;
  },
};
const TILT = [-4, 3, -2, 4, -3, 2, -5, 3, -1];
Object.assign(MODE_HTML, {
  idiom: (sg, k) => `
        <div class="bidh pc rv" id="bs${k}_h"><i class="pin"></i><span class="tag">${esc(sg.tag || 'expression')}</span><div class="bidx">${esc(sg.expr)}</div></div>
        <div class="bidc l pc rv" id="bs${k}_l"><i class="pin y"></i><div class="bidk">Mot à mot</div>${sg.icon ? `<svg viewBox="0 0 300 200" width="270" height="180"><g filter="url(#pencil)">${sandbox.ILLUS[sg.icon].svg}</g></svg>` : ''}<div class="bidt">“${esc(sg.literal)}”</div></div>
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080"><path class="rv bida" id="bs${k}_ar" d="M880 450 C930 370 990 370 1040 450 M1040 450 l-34 -10 M1040 450 l0 -36" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
        <div class="bidc m pc rv" id="bs${k}_m"><i class="pin"></i><div class="bidk">En vrai</div><div class="bidt">${esc(sg.meaning)}</div></div>
        ${sg.ex ? `<div class="bidex pc rv" id="bs${k}_x">${esc(sg.ex)}${sg.exEn ? `<i>${esc(sg.exEn)}</i>` : ''}</div>` : ''}`,
  order: (sg, k) => `
        ${titleHTML(sg, k, "Remets dans l'ordre !")}
        <div class="bortiles">${sg.perm.map((w, j) => `<div class="bort pc rv" id="bs${k}_s${j}" style="transform:rotate(${TILT[j % TILT.length]}deg)">${esc(sg.words[w])}</div>`).join('')}</div>
        <div class="borrow pc rv" id="bs${k}_row"><div class="borws">${sg.words.map((w, i) => `<span class="borslot"><b class="rv" id="bs${k}_a${i}">${esc(w)}</b></span>`).join('')}</div>
          ${sg.en ? `<div class="borren rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}</div>`,
  gender: (sg, k) => {
    const col = (g, head, sub) => { const its = sg.items.map((it, i) => [it, i]).filter(([it]) => it.g === g);
      return `<div class="bgcol ${g}"><div class="bgh pc rv" id="bs${k}_${g === 'm' ? 'M' : 'F'}"><i class="pin"></i><div class="bgk">${head}</div><div class="bgs">${sub}</div></div>
          ${its.map(([it, i]) => `<div class="bgi pc rv" id="bs${k}_i${i}">${it.art ? `<em>${esc(it.art)}</em>${/['’]$/.test(it.art) ? '' : ' '}` : ''}${esc(it.noun)}</div>`).join('')}</div>`; };
    return `
        ${titleHTML(sg, k, 'Masculin ou féminin ?')}
        ${col('m', 'Masculin', 'le · un')}${col('f', 'Féminin', 'la · une')}`;
  },
  falsefriend: (sg, k) => `
        <div class="bidh pc rv" id="bs${k}_h"><i class="pin"></i><span class="tag bfft">faux ami !</span><div class="bidx">${esc(sg.word)}</div></div>
        <div class="bffc l pc rv" id="bs${k}_l"><i class="pin y"></i><div class="bidk">On croit…</div><div class="bffw"><span>${esc(sg.looks)}<i class="bstrike rv" id="bs${k}_k"></i></span></div>
          <i class="bmkx bffx no rv" id="bs${k}_lx">✗</i>${sg.fr ? `<div class="bfffr rv" id="bs${k}_f">“${esc(sg.looks)}” = <b>${esc(sg.fr)}</b></div>` : ''}</div>
        <div class="bffc m pc rv" id="bs${k}_m"><i class="pin"></i><div class="bidk">En vrai</div><div class="bffw">${esc(sg.means)}</div><i class="bmkx bffx ok rv" id="bs${k}_mx">✓</i></div>
        ${sg.ex ? `<div class="bidex pc rv" id="bs${k}_x">${esc(sg.ex)}${sg.exEn ? `<i>${esc(sg.exEn)}</i>` : ''}</div>` : ''}`,
  pronounce: (sg, k) => {
    const syl = (p, i) => esc(p).replace(/\(([^)]*)\)/g, `<s class="bpm" id="bs${k}_m${i}">$1</s>`);
    const fs = Math.max(60, Math.min(110, Math.floor(1100 / Math.max(4, sg.parts.join('').length * 0.62 + sg.parts.length))));
    return `
        ${titleHTML(sg, k, 'Comment ça se prononce ?')}
        <div class="bpw">${sg.parts.map((p, i) => `${i ? '<b class="bpdot">·</b>' : ''}<div class="bpcell"><div class="bps pc rv" id="bs${k}_p${i}" style="font-size:${fs}px">${syl(p, i)}</div>${/\(/.test(p) ? `<span class="bpmu rv" id="bs${k}_u${i}">muet</span>` : ''}</div>`).join('')}</div>
        <div class="bpipa pc rv" id="bs${k}_ipa">${esc(sg.ipa)}${sg.en ? `<i class="rv" id="bs${k}_e">${esc(sg.en)}</i>` : ''}</div>
        ${sg.tip ? `<div class="bnote pc bpn rv" id="bs${k}_n"><i class="pin"></i>${esc(sg.tip)}</div>` : ''}`;
  },
  register: (sg, k) => {
    const LAB = ['Familier', 'Courant', 'Soutenu'], SUB = sg.subs || ['entre amis', 'tous les jours', 'à l’écrit, au travail'];
    return `
        ${titleHTML(sg, k, 'Familier, courant ou soutenu ?')}
        ${sg.en ? `<div class="brgen rv" id="bs${k}_e">= ${esc(sg.en)}</div>` : ''}
        ${sg.items.map((it, i) => `<div class="brgs r${i} rv" id="bs${k}_s${i}"><b>${LAB[i]}</b><span>${esc(SUB[i])}</span></div>
        <div class="brgw r${i} pc rv" id="bs${k}_w${i}">${esc(itemText(it))}</div>`).join('')}`;
  },
  match: (sg, k) => {
    const n = sg.pairs.length, Y0 = n > 4 ? 200 : 230, DY = n > 4 ? 112 : 124, y = i => Y0 + i * DY + 44;
    return `
        ${titleHTML(sg, k, 'Relie les paires !')}
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080">${sg.pairs.map((_, i) => { const j = sg.perm.indexOf(i);
          return `<path class="rv bmatl" id="bs${k}_l${i}" d="M884 ${y(i)} C960 ${y(i)} 960 ${y(j)} 1036 ${y(j)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }).join('')}</svg>
        ${sg.pairs.map(([fr], i) => `<div class="bmat L pc rv" id="bs${k}_L${i}" style="top:${Y0 + i * DY}px"><i class="okl rv" id="bs${k}_oL${i}"></i><span>${esc(fr)}</span><b></b></div>`).join('')}
        ${sg.perm.map((pi, j) => `<div class="bmat R pc rv" id="bs${k}_R${j}" style="top:${Y0 + j * DY}px"><i class="okl rv" id="bs${k}_oR${j}"></i><b></b><span>${esc(sg.pairs[pi][1])}</span></div>`).join('')}`;
  },
  formula: (sg, k) => {
    const n = sg.parts.length, exA = Array.isArray(sg.ex);
    return `
        ${titleHTML(sg, k, 'La structure')}
        <div class="bfrow${n > 4 ? ' many' : ''}">${sg.parts.map((p, i) => `${i ? `<b class="bfplus rv" id="bs${k}_p${i}">+</b>` : ''}<div class="bfcol c${i % 4}"><div class="bfb rv" id="bs${k}_b${i}">${esc(itemText(p))}</div>${exA ? `<div class="bfe rv" id="bs${k}_e${i}">${esc(sg.ex[i] || '·')}</div>` : ''}</div>`).join('')}</div>
        ${!exA && sg.ex ? `<div class="bfex pc rv" id="bs${k}_x">${esc(sg.ex)}</div>` : ''}
        ${sg.en ? `<div class="bfen2${exA ? '' : ' lo'} rv" id="bs${k}_en">${esc(sg.en)}</div>` : ''}
        ${sg.note ? `<div class="bnote pc bfn rv" id="bs${k}_n"><i class="pin"></i>${esc(sg.note)}</div>` : ''}`;
  },
  transform: (sg, k) => {
    const hl = s => esc(String(s)).replace(/\*([^*]+)\*/g, '<em>$1</em>'), y = sg.title ? 0 : -40;
    return `
        ${titleHTML(sg, k)}
        <div class="btrc a pc rv" id="bs${k}_f" style="top:${200 + y}px"><i class="pin"></i>${sg.fromTag ? `<span class="tag">${esc(sg.fromTag)}</span>` : ''}<div class="btrs">${hl(sg.from)}</div></div>
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080"><path class="rv btra" id="bs${k}_ar" d="M960 ${355 + y} C930 ${395 + y} 990 ${425 + y} 960 ${470 + y} M960 ${470 + y} l-24 -24 M960 ${470 + y} l24 -24" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
        ${sg.label ? `<div class="btrl rv" id="bs${k}_l" style="top:${380 + y}px"><span>${esc(sg.label)}</span></div>` : ''}
        <div class="btrc b pc rv" id="bs${k}_o" style="top:${500 + y}px"><i class="pin y"></i>${sg.toTag ? `<span class="tag">${esc(sg.toTag)}</span>` : ''}<div class="btrs">${hl(sg.to)}</div>
          ${sg.en ? `<div class="btren rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}</div>`;
  },
  family: (sg, k) => {
    const n = sg.items.length, X0 = n > 3 ? 470 : 560, X1 = 1920 - X0, xs = sg.items.map((_, i) => Math.round(X0 + i / (n - 1) * (X1 - X0)));
    const w = Math.min(380, Math.floor((X1 - X0) / (n - 1)) - 24);
    const root = s => { const t = esc(s); if (!sg.root) return t; const i = t.toLowerCase().indexOf(sg.root.toLowerCase()); return i < 0 ? t : t.slice(0, i) + `<em>${t.slice(i, i + sg.root.length)}</em>` + t.slice(i + sg.root.length); };
    return `
        <div class="bfmr pc rv" id="bs${k}_r"><i class="pin"></i><span class="tag">${esc(sg.tag || 'famille de mots')}</span><div class="bfmw">${root(sg.word)}</div></div>
        <svg class="bmml" viewBox="0 0 1920 1080" width="1920" height="1080">${xs.map((x, i) => `<path class="rv bfml" id="bs${k}_l${i}" d="M960 300 V350 H${x} V410" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</svg>
        ${sg.items.map((it, i) => `<div class="bfmc pc rv${n > 4 ? ' sm' : ''}" id="bs${k}_c${i}" style="left:${xs[i] - w / 2}px;width:${w}px">${it.tag ? `<div class="bfmt">${esc(it.tag)}</div>` : ''}<div class="bfmx">${root(it.text)}</div>${it.en ? `<div class="bfme">${esc(it.en)}</div>` : ''}</div>`).join('')}
        ${sg.note ? `<div class="bnote pc bfmn rv" id="bs${k}_n"><i class="pin"></i>${esc(sg.note)}</div>` : ''}`;
  },
  dodont: (sg, k) => {
    const col = (side, head, sym, items, key) => `<div class="bdcol ${side}"><div class="bdh pc rv" id="bs${k}_H${side === 'L' ? 0 : 1}"><i class="pin"></i><b class="bdi">${sym}</b>${esc(head)}</div>
          ${items.map((it, i) => `<div class="bdit pc rv" id="bs${k}_${key}${i}"><b class="bdi rv" id="bs${k}_${key}${i}x">${sym}</b><span>${esc(itemText(it))}</span></div>`).join('')}</div>`;
    return `
        ${titleHTML(sg, k)}
        ${col('L', sg.doHead || 'À faire', '✓', sg.do, 'D')}${col('R', sg.dontHead || 'À éviter', '✗', sg.dont, 'N')}`;
  },
  fact: (sg, k) => `
        <div class="bpost rv" id="bs${k}_c"><div class="bpostin pc">
          <div class="bpl"><div class="bpt">${esc(sg.title || 'Le saviez-vous ?')}</div>
            ${sg.number ? `<div class="bpnum rv" id="bs${k}_num">${esc(String(sg.number))}${sg.numberLabel ? `<small>${esc(sg.numberLabel)}</small>` : ''}</div>` : ''}
            <div class="bptx rv" id="bs${k}_x">${esc(sg.text)}</div>${sg.en ? `<div class="bpen rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}</div>
          <div class="bpr"><div class="bpst rv" id="bs${k}_s"><span><b>✦</b>${esc(sg.stamp || 'FRANCE')}</span></div>
            <svg class="bppm rv" id="bs${k}_pm" viewBox="0 0 320 140" width="320" height="140"><circle cx="70" cy="70" r="54" fill="none" stroke-width="5"/><circle cx="70" cy="70" r="42" fill="none" stroke-width="2"/>
              <text x="70" y="66" text-anchor="middle" font-size="20" font-weight="800">PARIS</text><text x="70" y="90" text-anchor="middle" font-size="14" font-weight="800">LA POSTE</text>
              ${[40, 62, 84, 106].map(y => `<path d="M130 ${y} q20 -10 40 0 t40 0 t40 0 t40 0" fill="none" stroke-width="5"/>`).join('')}</svg>
            ${sg.icon ? `<div class="bpic rv" id="bs${k}_i"><svg viewBox="0 0 300 200" width="330" height="220"><g filter="url(#pencil)">${sandbox.ILLUS[sg.icon].svg}</g></svg></div>`
              : `<div class="bpad"><i></i><i></i><i></i></div>`}</div>
        </div></div>`,
  connect: (sg, k) => {
    const hl = s => esc(String(s)).replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return `
        ${titleHTML(sg, k)}
        <div class="bcnrow${sg.title ? '' : ' hi'}"><div class="bcnh pc rv" id="bs${k}_l"><i class="pin"></i>${esc(sg.left)}</div>
          <div class="bcnc"><svg class="bcnk" viewBox="0 0 300 60" width="300" height="60"><path class="rv" id="bs${k}_lk" d="M6 30 C80 -4 220 64 294 30" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg><b class="rv" id="bs${k}_c">${esc(sg.conn)}</b></div>
          <div class="bcnh pc rv" id="bs${k}_r"><i class="pin y"></i>${esc(sg.right)}</div></div>
        ${sg.sense ? `<div class="bcns rv" id="bs${k}_s">${esc(sg.sense)}</div>` : ''}
        ${sg.en ? `<div class="bcne rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}
        ${(sg.more || []).map((m, i) => `<div class="bcnx pc rv" id="bs${k}_x${i}" style="top:${sg.title ? 640 + i * 110 : 600 + i * 110}px">${hl(itemText(m))}</div>`).join('')}`;
  },
  starter: (sg, k) => `
        ${titleHTML(sg, k, 'À vous !')}
        ${sg.starters.map((st, i) => `<div class="bsts pc rv" id="bs${k}_s${i}" style="top:${210 + i * 190}px"><i class="pin${i % 2 ? ' y' : ''}"></i>${esc(itemText(st))}</div>
          ${sg.examples.map((ex, j) => `<div class="bste rv" id="bs${k}_e${j}_${i}" style="top:${232 + i * 190}px">${esc(ex.lines[i])}</div>`).join('')}`).join('')}`,
  sort: (sg, k) => {
    const col = (side, o, def) => { const its = sg.items.map((it, i) => [it, i]).filter(([it]) => it.side === side);
      return `<div class="bsoc ${side}"><div class="bsoh pc rv" id="bs${k}_${side === 'l' ? 'L' : 'R'}"><i class="pin${side === 'l' ? '' : ' y'}"></i><b class="bsoi">${esc(o.sym || def)}</b><div><div class="bsohh">${esc(o.head)}</div>${o.sub ? `<div class="bsohs">${esc(o.sub)}</div>` : ''}</div></div>
          ${its.map(([it, i]) => `<div class="bsoit pc rv" id="bs${k}_i${i}"><span>${esc(it.text)}</span><b class="bsoi sm rv" id="bs${k}_m${i}">${esc(o.sym || def)}</b></div>`).join('')}</div>`; };
    return `
        ${titleHTML(sg, k)}
        ${col('l', sg.left, '✓')}${col('r', sg.right, '?')}`;
  },
  innervoice: (sg, k) => `
        ${titleHTML(sg, k, 'Répondre à la petite voix')}
        <div class="bivv rv" id="bs${k}_v"><div class="bivb"><span class="bivl">${esc(sg.voiceLabel || 'la petite voix')}</span><div class="bivt">« ${esc(sg.voice)} »</div></div><i class="bivd a"></i><i class="bivd b"></i></div>
        <div class="bivr${sg.replies.length > 3 ? ' many' : ''}">${sg.replies.map((r, i) => `<div class="bivc pc rv" id="bs${k}_r${i}"><b class="bivk rv" id="bs${k}_rk${i}">✓</b><span>${esc(itemText(r))}</span></div>`).join('')}</div>
        ${sg.end ? `<div class="bive rv" id="bs${k}_x">${esc(sg.end)}</div>` : ''}`,
  rescue: (sg, k) => `
        ${titleHTML(sg, k, 'Phrases de secours')}
        <div class="brsk rv" id="bs${k}_b"><svg viewBox="0 0 380 300" width="380" height="300"><g filter="url(#pencil)">
          <rect x="28" y="118" width="324" height="164" rx="22" fill="#d9483b" stroke="#3a2e28" stroke-width="6"/>
          <rect x="160" y="150" width="60" height="104" rx="8" fill="#fffaf0"/><rect x="138" y="172" width="104" height="60" rx="8" fill="#fffaf0"/>
          <path d="M40 262 H340" stroke="#b23a2f" stroke-width="6" opacity=".6"/>
          <g id="bs${k}_lid"><path d="M142 92 V66 q0 -18 18 -18 h60 q18 0 18 18 V92" fill="none" stroke="#3a2e28" stroke-width="10"/>
            <rect x="20" y="88" width="340" height="44" rx="18" fill="#c43c31" stroke="#3a2e28" stroke-width="6"/><path d="M48 104 H332" stroke="#e8776a" stroke-width="5" stroke-linecap="round"/></g></g></svg>
          ${sg.kit ? `<div class="brskl rv" id="bs${k}_kl">${esc(sg.kit)}</div>` : ''}</div>
        <div class="brsr${sg.phrases.length > 3 ? ' many' : ''}">${sg.phrases.map((p, i) => `<div class="brsp pc rv" id="bs${k}_p${i}">${p && p.when ? `<small>${esc(p.when)}</small>` : ''}<span>« ${esc(itemText(p))} »</span></div>`).join('')}</div>`,
});
MODE_HTML.between = (sg, k) => `
        ${titleHTML(sg, k, 'Entre les deux')}
        ${sg.q ? `<div class="bbtq pc rv" id="bs${k}_q">« ${esc(sg.q)} »</div>` : ''}
        <svg class="bbtl" viewBox="0 0 1600 60" width="1600" height="60"><path class="rv" id="bs${k}_ln" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M20 30 H1580" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/></svg>
        <div class="bbte l pc rv" id="bs${k}_L">« ${esc(sg.left)} »<b class="bbtx rv" id="bs${k}_Lx">✗</b></div>
        <div class="bbte r pc rv" id="bs${k}_R">« ${esc(sg.right)} »<b class="bbtx rv" id="bs${k}_Rx">✗</b></div>
        <svg class="bbta" viewBox="0 0 900 80" width="900" height="80"><path class="rv" id="bs${k}_ar" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M40 14 Q250 70 400 62 M400 62 l-26 -14 M400 62 l-24 14 M860 14 Q650 70 500 62 M500 62 l26 -14 M500 62 l24 14" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/></svg>
        <div class="bbtm${sg.items.length > 2 ? ' many' : ''}">${sg.items.map((it, i) => `<div class="bbti pc rv" id="bs${k}_i${i}"><b class="bbtk rv" id="bs${k}_k${i}">✓</b><span>${esc(itemText(it))}</span></div>`).join('')}</div>
        ${sg.label ? `<div class="bbtlb rv" id="bs${k}_lb">${esc(sg.label)}</div>` : ''}`;
MODE_HTML.trust = (sg, k) => {
  const n = sg.rings.length, CX = 760, CY = 490, R0 = 78, RX = i => i ? Math.round(R0 + i * (270 / (n - 1))) : R0, RY = i => Math.round(RX(i) * .76);
  const COL = ['#c8553d', '#b5832a', '#4f7a4b', '#2f4d7a'];
  const rowY = i => (sg.items.length > 4 ? 250 : 290) + i * (sg.items.length > 4 ? 88 : 104);
  const dot = (it, i) => { const ry = RY(it.ring), rx = RX(it.ring), y = rowY(i); const sn = Math.max(-.92, Math.min(.92, (y - CY) / ry)); return [Math.round(CX + rx * Math.sqrt(1 - sn * sn)), Math.round(CY + ry * sn)]; };
  return `
        ${titleHTML(sg, k, 'Cercles de confiance')}
        <svg class="btrs" viewBox="0 0 1920 1080" width="1920" height="1080">${sg.rings.map((r, i) => i ? `<ellipse class="rv" id="bs${k}_r${i}" cx="${CX}" cy="${CY}" rx="${RX(i)}" ry="${RY(i)}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="${COL[i]}" stroke-width="6"/>` : '').join('')}
          ${sg.items.map((it, i) => { const [x, y] = dot(it, i); return `<path class="rv" id="bs${k}_ld${i}" d="M${x} ${y} L1150 ${rowY(i)}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" fill="none" stroke="${COL[it.ring]}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}</svg>
        <div class="btrc rv" id="bs${k}_r0" style="left:${CX}px;top:${CY}px;width:${R0 * 2}px;height:${R0 * 2}px"></div>
        ${sg.rings.map((r, i) => `<div class="btrl${i ? '' : ' c'} rv" id="bs${k}_rl${i}" style="left:${CX}px;top:${i ? CY - RY(i) : CY}px;${i ? `border-color:${COL[i]}` : ''}">${esc(r)}</div>`).join('')}
        ${sg.items.map((it, i) => { const [x, y] = dot(it, i); return `<i class="btrd rv" id="bs${k}_d${i}" style="left:${x}px;top:${y}px;background:${COL[it.ring]}"></i>
          <div class="btri pc rv" id="bs${k}_i${i}" style="top:${rowY(i)}px;border-left-color:${COL[it.ring]}${sg.items.length > 4 ? ';font-size:30px;padding:8px 22px' : ''}">${esc(it.text)}</div>`; }).join('')}
        ${sg.note ? `<div class="btrn pc rv" id="bs${k}_n"><i class="pin y"></i>${esc(sg.note)}</div>` : ''}`;
};
MODE_HTML.tone = (sg, k) => {
  const X = v => Math.round(280 + v * 13.6), first = {};
  const lab = sg.items.map((it, i) => { if (it.same) { const j = sg.items.findIndex((o, jj) => jj < i && o.text.replace(/^«\s*|\s*»$/g, '').toLowerCase().includes(it.text.replace(/^«\s*|\s*»$/g, '').replace(/^vraiment,\s*/i, '').toLowerCase().slice(0, 18))); return j >= 0 ? (j + 1) + ' ×2' : String(i + 1); } return String(i + 1); });
  return `
        ${titleHTML(sg, k, 'Clair, mais pas froid')}
        <div class="btnb rv" id="bs${k}_bar"><div class="btnz" style="left:${X(35) - 280}px;width:${X(65) - X(35)}px"></div></div>
        <div class="btne l rv" id="bs${k}_lo">❄ ${esc(sg.low || 'trop froid')}</div><div class="btne r rv" id="bs${k}_hi">${esc(sg.high || 'trop flou')} ☁</div>
        <div class="btnzl rv" id="bs${k}_z" style="left:${X(50)}px">${esc(sg.zone || 'clair et aimable')}</div>
        ${sg.items.map((it, i) => `<div class="btnp rv" id="bs${k}_p${i}" style="left:${X(it.v)}px;${it.same ? 'top:246px' : ''}"><b>${esc(lab[i])}</b></div>
          <div class="btni pc rv" id="bs${k}_i${i}" style="top:${430 + i * (sg.items.length > 3 ? 92 : 108)}px"><b class="btnn">${esc(lab[i])}</b><span>${esc(it.text)}</span><b class="btnk ${it.v >= 30 && it.v <= 70 ? 'ok' : 'no'} rv" id="bs${k}_k${i}">${it.v >= 30 && it.v <= 70 ? '✓' : '✗'}</b></div>`).join('')}`;
};
MODE_HTML.swap = (sg, k) => `
        ${titleHTML(sg, k, 'Une phrase, plein de variantes')}
        <div class="bswr${sg.parts.join(' ').length > 48 ? ' sm' : ''}">${sg.parts.map((p, i) => `${i ? `<b class="bswp rv" id="bs${k}_p${i}">+</b>` : ''}<div class="bswc"><div class="bswb c${i % 5} rv" id="bs${k}_b${i}">${esc(p)}</div>
          ${sg.alts[i].map((a, r) => `<div class="bswa c${i % 5} rv" id="bs${k}_a${i}_${r}">${esc(a)}</div>`).join('')}</div>`).join('')}</div>
        ${sg.en ? `<div class="bswe rv" id="bs${k}_en">${esc(sg.en)}</div>` : ''}
        ${sg.note ? `<div class="bswn pc rv" id="bs${k}_n"><i class="pin y"></i>${esc(sg.note)}</div>` : ''}`;
const nbq = x => esc(String(x).replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1'));   // French quotes / ? ! never alone on a line
const hl61 = s => esc(s).replace(/\*([^*]+)\*/g, '<b class="b61h">$1</b>');
MODE_HTML.touche = (sg, k) => { const n = sg.items.length, H = Math.min(92, 400 / n), X = v => 300 + v * 13.2, HC = v => `hsl(${8 + (100 - v) * .3},${30 + v * .4}%,${62 - v * .14}%)`; return `
        ${titleHTML(sg, k, 'Ça me touche… ou pas ?')}
        <div class="b66b rv" id="bs${k}_b"><i></i><span style="left:0">${esc(sg.low || 'ça ne me fait rien')}</span><span style="right:0;text-align:right">${esc(sg.high || 'ça me fait mal')}</span></div>
        ${sg.items.map((x, i) => `<div class="b66p rv" id="bs${k}_p${i}" style="left:${X(x.v)}px"><b style="background:${HC(x.v)}">${i + 1}</b></div>`).join('')}
        ${sg.items.map((x, i) => `<div class="b66y pc rv" id="bs${k}_y${i}" style="top:${322 + i * H}px;height:${H - 14}px"><b style="background:${HC(x.v)}">${i + 1}</b><span>${esc(x.text)}</span></div><div class="b66h rv" id="bs${k}_h${i}" style="top:${322 + i * H}px;height:${H - 14}px"><svg viewBox="-20 -20 40 40" width="${30 + x.v * .5}" height="${30 + x.v * .5}"><path d="M0 16 C-26 -2 -14 -20 0 -8 C14 -20 26 -2 0 16Z" fill="${HC(x.v)}" stroke="var(--ink)" stroke-width="2"/></svg></div>`).join('')}
        ${sg.note ? `<div class="b66n rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`; };
MODE_HTML.coupure = (sg, k) => `
        ${titleHTML(sg, k, 'Garder la parole')}
        <div class="b66s pc rv" id="bs${k}_s"><small>je parle</small><span>${esc(sg.start)}</span></div>
        <div class="b66c pc rv" id="bs${k}_c"><small>${esc(sg.cutBy || 'on me coupe la parole')}</small><span>${esc(sg.cut)}</span></div><div class="b66x rv" id="bs${k}_x">✂</div>
        <div class="b66a pc rv" id="bs${k}_a"><small>je garde la parole, poliment</small><span>${esc(sg.reply)}</span></div>
        <svg class="b66l" viewBox="0 0 90 150" width="90" height="150"><path class="rv" id="bs${k}_l" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M44 6 C20 50 64 80 44 138 M44 138 l-22 -24 M44 138 l24 -22"/></svg>
        <div class="b66r pc rv" id="bs${k}_r"><small>et je finis ma phrase</small><span>${esc(sg.rest)}</span><b class="rv" id="bs${k}_k">✓</b></div>`;
MODE_HTML.trio = (sg, k) => `
        ${titleHTML(sg, k, '')}
        ${sg.cols.map((c, i) => `<div class="b65c n${i} pc rv" id="bs${k}_c${i}" style="left:${230 + i * 500}px"><b>${esc(c.head)}</b><span class="rv" id="bs${k}_s${i}">${esc(c.say)}</span>${c.help ? `<em class="rv" id="bs${k}_h${i}">${esc(c.help)}</em>` : ''}</div>`).join('')}
        ${sg.note ? `<div class="b65n rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`;
MODE_HTML.sonde = (sg, k) => `
        ${titleHTML(sg, k, 'La question à se poser')}
        <div class="b65q pc rv" id="bs${k}_q">« ${esc(sg.q)} »</div>
        ${sg.cases.map((c, i) => `<div class="b65k pc rv" id="bs${k}_c${i}" style="left:${i ? 990 : 330}px">${esc(c.name)}<i class="${c.ans} rv" id="bs${k}_a${i}">${c.ans === 'oui' ? 'Oui' : 'Non'}</i></div>
        <svg class="b65a" style="left:${i ? 1230 : 570}px" viewBox="0 0 60 70" width="60" height="70"><path class="rv" id="bs${k}_r${i}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M30 6 V58 M30 58 l-18 -20 M30 58 l18 -20"/></svg>
        <div class="b65s ${c.ans} pc rv" id="bs${k}_s${i}" style="left:${i ? 990 : 330}px">${esc(c.so)}</div>`).join('')}
        ${sg.tip ? `<div class="b65n rv" id="bs${k}_n">${esc(sg.tip)}</div>` : ''}`;
MODE_HTML.moities = (sg, k) => `
        ${titleHTML(sg, k, 'La moitié qu\'on dit… et l\'autre')}
        <div class="b64h l pc rv" id="bs${k}_D"><small>${esc(sg.saidBy || 'ce qu\'on dit')}</small><span>« ${esc(sg.said)} »</span></div>
        <div class="b64h r rv" id="bs${k}_Q"><small>${esc(sg.hiddenBy || 'ce qu\'on ne dit pas')}</small><em class="rv" id="bs${k}_cv">?</em></div>
        <div class="b64h r on pc rv" id="bs${k}_H"><small>${esc(sg.hiddenBy || 'ce qu\'on ne dit pas')}</small><span>${esc(sg.hidden)}</span><b class="rv" id="bs${k}_kh">♥</b></div>
        ${sg.whole ? `<div class="b64w pc rv" id="bs${k}_w"><b>✓</b>${esc(sg.whole)}</div>` : ''}`;
MODE_HTML.contourner = (sg, k) => { const n = sg.ways.length, H = Math.min(128, 420 / n), Y = 196 + (420 - n * H) / 2; return `
        ${titleHTML(sg, k, 'Un mot vous manque ?')}
        <div class="b64b pc rv" id="bs${k}_wd"><span>${esc(sg.word)}</span>${sg.sub ? `<small>${esc(sg.sub)}</small>` : ''}<b class="rv" id="bs${k}_bk">✗</b></div>
        <svg class="b64a" viewBox="0 0 230 160" width="230" height="160"><path class="rv" id="bs${k}_ar" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M10 90 C60 -10 150 0 208 72 M208 72 l-8 -38 M208 72 l-38 -6"/></svg>
        ${sg.ways.map((x, i) => `<div class="b64y pc rv" id="bs${k}_y${i}" style="top:${Y + i * H}px;height:${H - 20}px"><span>${esc(x.text || x)}</span><b class="rv" id="bs${k}_k${i}">✓</b></div>`).join('')}
        ${sg.tip ? `<div class="b64n rv" id="bs${k}_n">${esc(sg.tip)}</div>` : ''}`; };
MODE_HTML.trait = (sg, k) => { const row = { l: 0, r: 0 }; const it = sg.items.map((x, i) => ({ ...x, i, y: 306 + row[x.side]++ * 112 })); const card = x => `<div class="b63i ${x.side} rv" id="bs${k}_i${x.i}" style="top:${x.y}px"><b class="rv" id="bs${k}_k${x.i}">${x.side === 'l' ? '✓' : '?'}</b><span>${esc(x.text)}</span></div>`; return `
        ${titleHTML(sg, k, 'Deux colonnes')}
        <div class="b63p pc rv" id="bs${k}_pg"></div>
        <div class="b63h rv" id="bs${k}_hl" style="left:300px">${esc(sg.left.head)}${sg.left.sub ? `<small>${esc(sg.left.sub)}</small>` : ''}</div>${it.filter(x => x.side === 'l').map(card).join('')}
        <div id="bs${k}_gr" style="position:absolute;left:0;top:0"><svg class="b63l" viewBox="0 0 20 470" width="20" height="470"><path class="rv" id="bs${k}_ln" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M10 4 C14 160 6 300 10 466"/></svg>
          <div class="b63h rv" id="bs${k}_hr" style="left:1090px">${esc(sg.right.head)}${sg.right.sub ? `<small>${esc(sg.right.sub)}</small>` : ''}</div>${it.filter(x => x.side === 'r').map(card).join('')}
          ${sg.more ? `<div class="b63m rv" id="bs${k}_mo" style="top:${306 + row.r * 112 + 6}px">${esc(sg.more)}</div>` : ''}</div>`; };
MODE_HTML.niveaux = (sg, k) => { const hs = sg.items.map(x => x.text.replace(/\*/g, '').length > 62 ? 148 : 100); let y = 198; const G = 30; return `
        ${titleHTML(sg, k, 'La même idée, trois niveaux')}
        ${sg.items.map((x, i) => { const top = y; y += hs[i] + G; return `<div class="b63v pc v${i} rv" id="bs${k}_c${i}" style="left:${330 + i * 40}px;top:${top}px;height:${hs[i]}px;width:${1270 - i * 20}px"><span>« ${hl61(x.text)} »</span></div>
        <b class="b63b v${i} rv" id="bs${k}_b${i}" style="left:${240 + i * 40}px;top:${top + hs[i] / 2 - 56}px">${esc(x.lvl)}</b>${i ? `<svg class="b63a" viewBox="0 0 60 60" width="50" height="50" style="left:${262 + i * 40}px;top:${top - G - 12}px"><path class="rv" id="bs${k}_a${i}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M30 4 V52 M30 52 l-16 -16 M30 52 l16 -16"/></svg>` : ''}`; }).join('')}
        ${sg.note ? `<div class="b63n rv" id="bs${k}_n" style="top:${y - 4}px">${esc(sg.note)}</div>` : ''}`; };
MODE_HTML.subtext = (sg, k) => `
        ${titleHTML(sg, k, 'Ce qu\'on dit… ce qu\'on veut dire')}
        <div class="b62s pc rv" id="bs${k}_s">${sg.saidBy ? `<small>${esc(sg.saidBy)}</small>` : ''}<span>« ${esc(sg.said)} »</span></div>
        <svg class="b62a" viewBox="0 0 1000 90" width="1000" height="90"><path class="rv" id="bs${k}_la" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M400 6 C330 16 210 20 180 80 M180 80 l-14 -30 M180 80 l30 -16"/><path class="rv" id="bs${k}_ra" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M600 6 C670 16 790 20 820 80 M820 80 l14 -30 M820 80 l-30 -16"/></svg>
        <div class="b62c l pc rv" id="bs${k}_H"><small>${esc(sg.heard.who)}</small><span>${esc(sg.heard.text)}</span><b class="rv no" id="bs${k}_kh">✗</b></div>
        <div class="b62c r pc rv" id="bs${k}_M"><small>${esc(sg.meant.who)}</small><span>${esc(sg.meant.text)}</span><b class="rv ok" id="bs${k}_km">♥</b></div>
        ${sg.note ? `<div class="b62n rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`;
MODE_HTML.remaining = (sg, k) => { const n = sg.tasks.length, H = Math.min(92, 480 / n); return `
        ${titleHTML(sg, k, 'Et il reste quoi ?')}
        ${sg.tasks.map((x, i) => `<div class="b62i pc rv" id="bs${k}_i${i}" style="top:${180 + i * H}px;height:${H - 14}px"><u></u>${esc(x.text || x)}${(sg.done || []).includes(i) ? `<b class="rv" id="bs${k}_d${i}">✓</b>` : ''}</div>`).join('')}
        <div class="b62o pc rv" id="bs${k}_o"><span>« ${esc(sg.offer)} »</span></div>
        <svg class="b62b" viewBox="0 0 60 400" width="60" height="${n * H - 14}" preserveAspectRatio="none"><path class="rv" id="bs${k}_br" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M6 6 C40 6 28 190 54 200 C28 210 40 394 6 394"/></svg>
        <div class="b62l rv" id="bs${k}_l">${esc(sg.left)}</div>`; };
MODE_HTML.decode = (sg, k) => `
        ${titleHTML(sg, k, 'En clair…')}
        <div class="b61x pc rv" id="bs${k}_x"><small>familier</small><span>« ${hl61(sg.expr)} »</span></div>
        <svg class="b61a" viewBox="0 0 80 74" width="80" height="74"><path class="rv" id="bs${k}_ar" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M40 6 V64 M40 64 l-20 -18 M40 64 l20 -18"/></svg>
        <div class="b61p pc rv" id="bs${k}_p"><small>en clair</small><span>« ${hl61(sg.plain)} »</span></div>
        ${sg.en ? `<div class="b61e rv" id="bs${k}_e">${esc(sg.en)}</div>` : ''}
        ${sg.ok ? `<div class="b61u l pc rv" id="bs${k}_ok"><b class="ok">✓</b>${esc(sg.ok)}</div>` : ''}${sg.no ? `<div class="b61u r pc rv" id="bs${k}_no"><b class="no">✗</b>${esc(sg.no)}</div>` : ''}`;
MODE_HTML.replay = (sg, k) => `
        ${titleHTML(sg, k, 'On rejoue la scène')}
        <div class="b61n pc rv" id="bs${k}_nw">${esc(sg.news)}</div>
        ${sg.takes.map((x, i) => { const Y = 315 + i * 195; return `<div class="b61h2 rv ${x.ok ? 'ok' : 'no'}" id="bs${k}_h${i}" style="top:${Y - 30}px">${esc(x.head || `prise ${i + 1}`)}</div>
        <div class="b61r pc rv ${x.ok ? 'ok' : 'no'}" id="bs${k}_r${i}" style="top:${Y}px">${esc(x.reply)}</div>
        <svg class="b61l" style="top:${Y + 45}px" viewBox="0 0 90 60" width="90" height="60"><path class="rv" id="bs${k}_l${i}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M4 30 H80 M80 30 l-20 -16 M80 30 l-20 16"/></svg>
        <div class="b61f pc rv" id="bs${k}_f${i}" style="top:${Y}px"><span>${esc(x.effect)}</span><b class="rv ${x.ok ? 'ok' : 'no'}" id="bs${k}_k${i}">${x.ok ? '✓' : '✗'}</b></div>`; }).join('')}`;
MODE_HTML.inverse = (sg, k) => `
        ${titleHTML(sg, k, 'Et si c\'était l\'autre ?')}
        <div class="b61c m pc rv" id="bs${k}_M"><small>${esc(sg.me.head)}</small><span>« ${esc(sg.me.text)} »</span></div>
        <svg class="b61v" viewBox="0 0 260 110" width="260" height="110"><path class="rv" id="bs${k}_ar" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M10 84 C60 6 190 6 244 78 M244 78 l-34 -8 M244 78 l4 -34"/></svg>
        ${sg.flip ? `<div class="b61w rv" id="bs${k}_fl">${esc(sg.flip)}</div>` : ''}
        <div class="b61c o pc rv" id="bs${k}_O"><small>${esc(sg.other.head)}</small><span>« ${esc(sg.other.text)} »</span><b class="rv ok" id="bs${k}_k">✓</b></div>
        ${sg.note ? `<div class="b61q rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`;
MODE_HTML.precise = (sg, k) => { const row = (o, c, ok) => `
        <div class="bprq ${c} pc rv" id="bs${k}_${c}q">${o.note ? `<small>${esc(o.note)}</small>` : ''}<span>${nbq('« ' + o.q + ' »')}</span></div>
        ${o.a ? `<svg class="bprl ${c}" viewBox="0 0 120 60" width="120" height="60"><path class="rv" id="bs${k}_${c}l" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M6 30 H108 M108 30 l-24 -18 M108 30 l-24 18"/></svg>
        <div class="bpra ${c} pc rv" id="bs${k}_${c}a"><span>${nbq(o.a)}</span><b class="rv ${ok ? 'ok' : 'no'}" id="bs${k}_${c}k">${ok ? '✓' : '✗'}</b></div>` : ''}`;
  return `
        ${titleHTML(sg, k, 'Une question floue… ou précise ?')}${row(sg.vague, 'v', false)}${row(sg.sharp, 's', true)}
        ${sg.tip ? `<div class="bprn rv" id="bs${k}_n">${esc(sg.tip)}</div>` : ''}`; };
MODE_HTML.anatomy = (sg, k) => { const n = sg.parts.length, H = n > 3 ? 112 : 136, Y = n > 3 ? 190 : 210; return `
        ${titleHTML(sg, k, 'L\'anatomie d\'une phrase')}
        ${sg.parts.map((p, i) => `<b class="bann c${i} rv" id="bs${k}_n${i}" style="top:${Y + i * H + 20}px">${i + 1}</b>
        <div class="banp pc c${i} rv" id="bs${k}_p${i}" style="top:${Y + i * H}px;height:${H - 22}px">${nbq(p.text)}</div>
        <svg class="banl" style="top:${Y + i * H + (H - 22) / 2 - 20}px" viewBox="0 0 90 40" width="90" height="40"><path class="rv" id="bs${k}_l${i}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M4 20 H80 M80 20 l-18 -14 M80 20 l-18 14"/></svg>
        <div class="banr c${i} rv" id="bs${k}_r${i}" style="top:${Y + i * H}px;height:${H - 22}px">${esc(p.role)}</div>`).join('')}
        ${sg.en ? `<div class="bane rv" id="bs${k}_en" style="top:${Y + n * H + 6}px">${esc(sg.en)}</div>` : ''}`; };
MODE_HTML.fork = (sg, k) => `
        ${titleHTML(sg, k)}
        <div class="bfks pc rv" id="bs${k}_s">${esc(sg.start)}</div>
        <svg class="bfkr" viewBox="0 0 440 440" width="440" height="440"><path class="rv tr" id="bs${k}_tr" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M10 220 H150"/>
          <path class="rv ra" id="bs${k}_ra" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1" d="M150 220 C260 220 230 90 412 90 M418 90 l-30 -22 M418 90 l-30 22"/>
          <g class="rv rb" id="bs${k}_rb"><path stroke-dasharray="20 18" d="M150 220 C260 220 230 350 396 350"/><path d="M418 350 l-30 -22 M418 350 l-30 22"/></g></svg>
        <div class="bfkc a pc rv" id="bs${k}_A"><small>${esc(sg.real.head)}</small>${nbq(sg.real.text)}</div>
        <div class="bfkc b pc rv" id="bs${k}_B"><small>${esc(sg.other.head)}</small>${nbq(sg.other.text)}</div>
        ${sg.note ? `<div class="bfkn rv" id="bs${k}_n">${esc(sg.note)}</div>` : ''}`;
const boardHTML = segs.map((sg, k) => `
      <div class="bseg th-${(sessions.find(ss => ss.segs.includes(sg)) || sg).bg} m-${sg.mode}" id="bseg${k}">${KIT[sg.mode] ? KIT[sg.mode].html(sg, k, n => sandbox.ILLUS[n].svg) : MODE_HTML[sg.mode](sg, k)}
      </div>`).join('');
const bubsHTML = () => bubs.map((b, i) => `
    <div id="bub${i}" class="clip bubWrap" data-start="${f(b.t)}" data-duration="${f(BUB_D)}" data-track-index="7"${WALK ? ` style="left:${640 + (b.dir < 0 ? 460 : -460)}px"` : ''}>${sandbox.bubbleSVG(b.type, esc(b.label), WALK ? b.side : b.who)}</div>`).join('');
// channel badge (top right): repo brand/logo.png, embedded so the sub-composition needs no asset path
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, '..', 'brand', 'logo.png')).toString('base64');
// hand gestures while talking. The free (outer) arm takes one of 9 poses drawn in demo-animation-style.html (ARM_UP),
// animated by gestTL (GEST-RUNTIME block of the demo, copied verbatim into the video):
//   beat (fist, ticks on each word) · palm (palm up, slow bob) · up (open hand, wave) · point (towards the other person) · think (hand to chin)
//   wave (hello / goodbye) · shrug (« je sais pas », « bof ») · count (fingers 1→2→3: « d'abord », « deux choses ») · scratch (scratches head: « euh », « comment dire »)
// 1) actions triggered by what is said (or forced with chunk.act) are placed first, on the trigger word;
// 2) the random talking gestures fill the rest: "tu/toi/ton…" → more point, a question → more think; never the same pose twice in a row,
//    random length 1.6–3 s, random rests (and sometimes no gesture at all), always starting on a word.
// Head nods (nodTL): the speaker nods on « oui / exactement / voilà… », the listener nods now and then (or on chunk.act = "nod").
const POSES = ['beat', 'palm', 'up', 'point', 'think', 'wave', 'shrug', 'count', 'scratch', ...(WALK ? sandbox.WALK_GEST_KEYS : [])];
const ACT_OK = [...POSES, 'nod', 'none'];
const flat = s => s.toLowerCase().replace(/[’]/g, "'").replace(/[^a-zà-ÿœæç'\- ]/g, ' ').replace(/\s+/g, ' ').trim();
const AUTO_ACT = {
  wave: ['bonjour', 'salut', 'coucou', 'bonsoir', 'au revoir', 'à bientôt', 'à demain', 'à la prochaine', 'bienvenue', 'ciao', 'bisous', 'bonne soirée', 'bonne journée', 'bonne semaine'],
  count: ["d'abord", 'premièrement', 'deuxièmement', 'troisièmement', 'en premier', 'premier point', 'deux choses', 'trois choses', 'plusieurs choses', 'primo'],
  shrug: ['je sais pas', 'je ne sais pas', 'sais pas trop', "j'en sais rien", 'aucune idée', 'bof', 'ça dépend', 'peut-être', 'qui sait', "je m'en fiche", 'pourquoi pas'],
  scratch: ['euh', 'hmm', 'bah', 'comment dire', 'je me demande', 'bonne question', "j'hésite", 'voyons voir'],
};
Object.assign(AUTO_ACT, STAGE.autoActs);
const AUTO_GAP = { wave: 20, count: 30, shrug: 30, scratch: 30 }, ACT_D = { wave: 2.0, shrug: 1.8, count: 2.8, scratch: 1.9 };
const NOD_START = ['oui', 'exactement', 'voilà', 'tout à fait', "d'accord", 'carrément', 'absolument', 'bien sûr', "c'est vrai", 'effectivement', 'évidemment', 'ah oui', 'mais oui', 'ouais'];
function findPhrase(c, list) {                 // → index of the token where the first listed phrase starts
  let str = ' '; const starts = [];
  c.toks.forEach((t, i) => { starts.push([str.length, i]); str += flat(t.t) + ' '; });
  for (const p of list) { const k = str.indexOf(' ' + p + ' '); if (k >= 0) { let ti = 0; for (const [o, i] of starts) if (o <= k + 1) ti = i; return ti; } }
  return -1;
}
const turnOf = (who, t) => turns.find(x => x.who === who && x.s <= t + 0.01 && x.e >= t - 0.01);
const gR = mulberry32(21), gests = [], lastPose = {}, lastAuto = {};
chunks.forEach((c, ci) => {
  if (c.act !== undefined && !ACT_OK.includes(c.act)) throw new Error(`chunk ${ci}: unknown act "${c.act}" (have: ${ACT_OK.join(', ')})`);
  if (c.act === 'none' || c.act === 'nod') return;
  let pose = c.act, ti = 0;
  if (!pose) for (const p of Object.keys(AUTO_ACT)) { const i = findPhrase(c, AUTO_ACT[p]); if (i >= 0) { pose = p; ti = i; break; } }
  if (!pose) return;
  const t0 = c.toks[ti].s, key = c.who + pose, tn = turnOf(c.who, t0);
  if (!c.act && lastAuto[key] !== undefined && t0 - lastAuto[key] < (AUTO_GAP[pose] ?? 25)) return;
  const d = Math.min(ACT_D[pose] || 2.2, (tn ? tn.e : c.e) - t0 + 0.4);
  if (d < (c.act ? 1.0 : 1.2)) return;
  if (gests.some(g => g.who === c.who && t0 < g.t + g.d + 0.3 && t0 + d > g.t - 0.3)) return;
  const tw = words.filter(w => w.who === c.who && w.s > t0 + 0.35 && w.s < t0 + d - 0.4);
  gests.push({ who: c.who, pose, t: t0, d, b: tw.map(w => +w.s.toFixed(3)), auto: true });
  lastAuto[key] = t0;
});
const fixed = gests.slice();
turns.forEach(t => {
  if (t.e - t.s < 2.2) return;
  const tw = words.filter(w => w.who === t.who && w.s >= t.s && w.s <= t.e);
  let next = t.s + 0.2 + gR() * 0.8;
  tw.forEach(w => {
    if (w.s < next) return;
    const blk = fixed.find(g => g.who === t.who && w.s < g.t + g.d + 1.5 && w.s + 3.2 > g.t);
    if (blk) { next = blk.t + blk.d + 1.5; return; }
    if (gR() < 0.25) { next = w.s + 1.5; return; }
    const d = Math.min(1.6 + gR() * 1.4, t.e - w.s - 0.2); if (d < 1.3) return;
    const win = tw.filter(x => x.s >= w.s && x.s < w.s + d), txt = ' ' + win.map(x => x.t.toLowerCase()).join(' ') + ' ';
    const ch = chunks.find(c => c.who === t.who && c.s <= w.s + 0.01 && c.e >= w.s - 0.01);
    let pool = STAGE.talkPool(txt, !!(ch && (/\?$/.test(ch.toks[ch.toks.length - 1].t) || ch.emote === 'question')));
    pool = pool.filter(x => x !== lastPose[t.who]);
    const pose = pool[Math.floor(gR() * pool.length)]; lastPose[t.who] = pose;
    const beats = win.filter((x, i, arr) => !i || x.s - arr[i - 1].s >= 0.28).map(x => +x.s.toFixed(3)).filter(s => s > w.s + 0.35 && s < w.s + d - 0.4);
    gests.push({ who: t.who, pose, t: w.s, d, b: beats });
    next = w.s + d + 2.2 + gR() * 3;
  });
});
gests.sort((x, y) => x.t - y.t);

// head nods
const nods = [], nR = mulberry32(55);
const addNod = (who, t) => { if (t + 0.8 < RECAP_AT && !nods.some(n => n.who === who && Math.abs(n.t - t) < 4)) nods.push({ who, t: +t.toFixed(3) }); };
chunks.forEach((c, i) => {
  const other = c.who === 'lea' ? 'mat' : 'lea';
  if (c.act === 'nod') addNod(other, c.s + 0.3);
  else if (findPhrase(c, NOD_START) === 0) addNod(c.who, c.s + 0.02);
});
['lea', 'mat'].forEach(who => {
  let next = 6 + nR() * 10;
  turns.filter(t => t.who !== who && t.e - t.s >= 5).forEach(t => {
    words.filter(w => w.who === t.who && w.s > t.s + 1.2 && w.s < t.e - 1).forEach(w => {
      if (w.s < next) return;
      if (sips.some(sp => sp.who === who && w.s < sp.t + 2.6 && w.s + 1 > sp.t - 0.3)) return;
      if (emotes.some(e => e.who === who && w.s < e.t + EMO_D && w.s + 1 > e.t)) return;
      addNod(who, w.s); next = w.s + 14 + nR() * 14;
    });
  });
});
nods.sort((x, y) => x.t - y.t);

// staging-specific timing (walk: head turns, listener hand in pocket, camera pans + which side cards/bubbles drop on)
const STAGE_DATA = STAGE.plan({ chunks, turns, gests, cards, bubs, sessions: [...sessions, ...STORY.wins], emotes, EMO_D, BUB_D, RECAP, mulberry32, camera: EP.camera });

const NAMES = `<div id="names"><div id="name-lea" class="nameTag">Léa</div><div id="name-mat" class="nameTag">Mathieu</div></div>`;
const talk = `<template>
  <style>${HAND_CSS}
    #talk{position:absolute;inset:0;overflow:hidden;background:#f3e3c8;font-family:Nunito,sans-serif}
    #talk-world{position:absolute;inset:0;transform-origin:50% 60%}
    #talk-scene,#talk-scene svg.bg{position:absolute;inset:0;width:1920px;height:1080px}
    .charBox svg{position:absolute;inset:0;width:360px;height:480px;overflow:visible}
    #talk-pair{position:absolute;inset:0}
    .charBox .vis{opacity:1} .charBox .vis .v{visibility:hidden}
    .charBox:not([data-m="parle"]) :is(.mouth,.fx-smile,.fx-o){visibility:hidden}
    .charBox[data-m="sourire"] .vis .v-sourire,.charBox[data-m="large"] .vis .v-large,.charBox[data-m="grin"] .vis .v-grin,.charBox[data-m="oh"] .vis .v-oh,.charBox[data-m="moue"] .vis .v-moue{visibility:visible}
    .nameTag{position:absolute;top:196px;width:fit-content;font:800 30px Nunito;color:#fffaf0;background:#3a2e28;padding:6px 20px;border-radius:30px;opacity:0}
    ${STAGE.css}
    ${[['lea', sandbox.OUT_LEA[EP.lea]], ['mat', sandbox.OUT_MAT[EP.mat]]].filter(([, o]) => o.tall).map(([w]) => `#name-${w}{margin-top:-46px}`).join(' ')}
    #talk-grain{position:absolute;inset:0;pointer-events:none;opacity:.22;mix-blend-mode:multiply;
      background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='320'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3  0 0 0 0 .22  0 0 0 0 .15  0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
    .subWrap{position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center}
    .subBox{--fs:44px;position:relative;box-sizing:border-box;width:1500px;background:#fffdf7;border:5px solid #3a2e28;border-radius:26px;padding:30px 46px 22px;box-shadow:0 9px 0 #3a2e28;text-align:center}
    .subWho{position:absolute;left:30px;top:-25px;font:800 26px/1 Nunito;color:#3a2e28;background:#f3c96b;border:4px solid #3a2e28;border-radius:30px;padding:6px 20px}
    .subWho.mat{background:#bcd6ea}
    .subFr{font:800 var(--fs)/1.3 Nunito;color:#b3a698}
    .subFr .w{display:inline-block;position:relative}
    .subFr .ul{position:absolute;left:0;right:0;bottom:4px;height:10px;background:#d9774b55;border-radius:6px;transform-origin:left center}
    .subFr .tx{position:relative;font-weight:inherit}
    .subEn{font:800 var(--fs)/1.3 Nunito;color:#5d7fa0;margin-top:10px;padding-top:10px;border-top:3px dashed #e6dccd}
    .cardWrap{position:absolute;left:690px;top:64px;width:540px}
    .bubWrap{position:absolute;left:640px;top:56px;width:640px;height:420px}
    .card{background:#fffaf0;border-radius:30px;padding:28px 34px;box-shadow:0 14px 0 #0000001a;border:4px solid #3a2e28}
    .card .tag{display:inline-block;font:800 26px Nunito;letter-spacing:.08em;text-transform:uppercase;background:#f3c96b;color:#3a2e28;padding:4px 14px;border-radius:20px}
    .card .word{font:700 58px 'Playfair Display',serif;color:#b8552a;margin:12px 0 2px}
    .card .ipa{font:600 28px 'Noto Sans',Nunito,sans-serif;color:#6f5f52}
    .card .mean{font:800 34px Nunito;color:#3a2e28;margin-top:14px}
    .card .ex{font:600 28px/1.35 Nunito;color:#3a2e28;margin-top:14px;padding-top:14px;border-top:3px dashed #e3d4c1}
    .card .ex i{color:#6f5f52;display:block;font-style:normal;margin-top:4px}
    #board{position:absolute;inset:0}
    .bbg{position:absolute;inset:0;opacity:0}
    .bseg{position:absolute;inset:0;opacity:0;color:var(--ink);
      --paper:#fffaf0;--ink:#3a2e28;--acc:#b8552a;--acc2:#3f6b8a;--mut:#6f5f52;--line:#e3d4c1;--tag:#f3c96b;--note:#f3c96b;--lea:#fde3cf;--mat:#dbe8f3;--ok:#e1f0d6;--okc:#4f8a4a;--bad:#c8443a;--sh:0 14px 0 #0000002a;--bc:#3a2e28}
    .bseg.th-craie{--paper:#ffffff0d;--ink:#f4f1e8;--acc:#f6d77a;--acc2:#a9d3ea;--mut:#c9d8cf;--line:#ffffff55;--tag:#ffffff22;--note:#ffffff12;--lea:#ffffff10;--mat:#ffffff10;--ok:#9fd38a33;--okc:#c3eeb0;--bad:#f5a092;--sh:none;--bc:#f4f1e8bb;filter:url(#chalk)}
    .bseg.th-carnet{--paper:#fffdf8;--ink:#26324f;--acc:#c8443a;--acc2:#2f5f9e;--mut:#5b6b8c;--line:#26324f33;--tag:#f7e26b;--note:#f7e26b;--lea:#ffe6d6;--mat:#dfeaf7;--ok:#e3f2d8;--okc:#3f7f3a;--bad:#c8443a;--sh:0 6px 0 #26324f1f;--bc:#26324f}
    .pc{background:var(--paper);box-shadow:var(--sh)}
    .th-craie .pc{border:3px dashed var(--bc);border-radius:18px}
    .th-carnet .pc{border:3px solid var(--bc);border-radius:10px}
    .rv{opacity:0} .bmml line.rv{opacity:1}
    .pin{position:absolute;left:50%;top:-14px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#c8463a;box-shadow:0 4px 0 #0003,inset -4px -4px 0 #0002;z-index:2}
    .pin.y{background:#e9b44c}
    .th-craie .pin{display:none}
    .th-carnet .pin{width:120px;height:32px;margin-left:-60px;top:-18px;border-radius:3px;background:#f3c96bb8;box-shadow:none;transform:rotate(-3deg)}
    .th-carnet .pin.y{background:#a9d3eab8}
    .tag{display:inline-block;font:800 26px Nunito;letter-spacing:.08em;text-transform:uppercase;background:var(--tag);color:var(--ink);padding:4px 14px;border-radius:20px}
    .bpaper{position:absolute;left:350px;top:96px;width:700px;padding:34px 44px 38px;transform:rotate(-1.5deg)}
    .bword{font:700 76px/1.1 'Playfair Display',serif;color:var(--acc);margin:14px 0 6px}
    .bipa{font:600 32px 'Noto Sans',Nunito,sans-serif;color:var(--mut)}
    .bmean{font:800 40px Nunito;color:var(--ink);margin-top:18px}
    .bex{font:600 32px/1.35 Nunito;color:var(--ink);margin-top:20px;padding-top:18px;border-top:3px dashed var(--line)}
    .bex i{display:block;font-style:normal;color:var(--mut);margin-top:6px}
    .bpola{position:absolute;left:1130px;top:80px;padding:22px 22px 54px;transform:rotate(3deg)}
    .th-craie .bpola{background:#fffaf0;filter:none}
    .bnote{position:absolute;left:1150px;top:470px;width:360px;min-height:200px;background:var(--note);padding:40px 30px 30px;font:800 36px/1.3 Nunito;color:var(--ink);transform:rotate(-3deg)}
    .bnote.solo{top:200px}
    .btitle{position:absolute;left:50%;top:70px;transform:translateX(-50%) rotate(-1deg);padding:16px 44px;font:700 46px 'Playfair Display',serif;color:var(--acc);white-space:nowrap}
    .bl{position:absolute;max-width:900px;padding:16px 32px 18px;border-radius:26px;border:4px solid var(--bc);font:800 36px/1.25 Nunito;color:var(--ink);opacity:0}
    .bl b{display:block;font:800 22px Nunito;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-bottom:2px}
    .bl.lea{left:360px;background:var(--lea)} .bl.mat{right:360px;background:var(--mat)}
    /* compare */
    .bcol{position:absolute;top:200px;width:540px;display:flex;flex-direction:column;gap:16px}
    .bcol.L{left:370px} .bcol.R{left:1010px}
    .bch{position:relative;padding:22px 30px 18px;text-align:center;border-radius:18px}
    .bchh{font:700 64px/1.05 'Playfair Display',serif;color:var(--acc)} .bcol.R .bchh{color:var(--acc2)}
    .bchs{font:800 26px Nunito;color:var(--mut);margin-top:6px;letter-spacing:.04em}
    .bci{font:800 34px/1.25 Nunito;color:var(--ink);padding:6px 10px 6px 50px;position:relative}
    .bci::before{content:"";position:absolute;left:12px;top:20px;width:18px;height:18px;border-radius:50%;background:var(--acc)}
    .bcol.R .bci::before{background:var(--acc2)}
    .bvs{position:absolute;left:910px;top:232px;width:100px;height:100px;border-radius:50%;background:var(--tag);color:var(--ink);font:800 38px/100px Nunito;text-align:center;box-shadow:var(--sh)}
    /* steps */
    .bsteps{position:absolute;left:420px;top:190px;width:1080px;display:flex;flex-direction:column;gap:18px}
    .bstep{display:flex;align-items:center;gap:26px;padding:16px 30px;border-radius:18px;font:800 38px/1.2 Nunito;color:var(--ink)}
    .bstep b{flex:none;width:64px;height:64px;border-radius:50%;background:var(--acc);color:#fffaf0;font:800 36px/64px Nunito;text-align:center}
    .th-craie .bstep b{background:none;border:3px solid var(--acc);color:var(--acc);line-height:58px}
    .bsteps.many{gap:12px} .bsteps.many .bstep{padding:10px 26px;font-size:32px} .bsteps.many .bstep b{width:54px;height:54px;line-height:54px;font-size:30px}
    /* conjugation */
    .bcjh{position:absolute;left:50%;top:72px;transform:translateX(-50%) rotate(-1deg);padding:18px 46px;display:flex;align-items:center;gap:26px;white-space:nowrap}
    .bcjv{font:700 60px 'Playfair Display',serif;color:var(--acc)}
    .bcjg{position:absolute;left:400px;top:230px;width:1120px;display:grid;grid-auto-flow:column;grid-template-columns:1fr 1fr;gap:18px 34px}
    .bcjc{padding:16px 30px;border-radius:16px;font:800 42px Nunito;color:var(--ink)}
    .bcjp{color:var(--mut);font-weight:700}
    .bcjc em{font-style:normal;color:var(--acc);border-bottom:6px solid var(--tag)}
    .bcjn{left:1240px;top:560px;width:330px;min-height:0;font-size:30px;padding:34px 26px 24px}
    /* mind map */
    .bmml{position:absolute;inset:0} .bmml line{stroke:var(--ink);stroke-width:6;stroke-linecap:round;opacity:.85}
    .bmmc{position:absolute;left:960px;top:430px;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:700 50px/1.1 'Playfair Display',serif;color:var(--acc);border:5px solid var(--bc)}
    .bmmn{position:absolute;width:0;height:0}
    .th-craie .bmmc,.th-craie .bmmn>div{background:#34503f;border-radius:50%} .th-craie .bmmn>div{border-radius:40px}
    .th-liege .bmmn>div,.th-liege .bmmc{background:#fffaf0}
    .bmmn>div{position:absolute;left:0;top:0;transform:translate(-50%,-50%);white-space:nowrap;padding:14px 28px;border-radius:40px;border:4px solid var(--bc);font:800 36px Nunito;color:var(--ink)}
    /* quiz */
    .bq{position:absolute;left:50%;top:80px;transform:translateX(-50%) rotate(-1deg);width:1180px;padding:28px 40px 28px 120px;font:800 44px/1.25 Nunito;color:var(--ink);border-radius:20px}
    .bq b{position:absolute;left:30px;top:50%;margin-top:-36px;width:72px;height:72px;border-radius:50%;background:var(--acc);color:#fffaf0;font:700 54px/72px 'Playfair Display',serif;text-align:center}
    .th-craie .bq b{background:none;border:3px solid var(--acc);color:var(--acc)}
    .bopts{position:absolute;left:370px;top:300px;width:1180px;display:grid;grid-template-columns:1fr 1fr;gap:22px 30px}
    .bopts.two{top:330px}
    .bo{position:relative;display:flex;align-items:center;gap:22px;padding:22px 30px;border-radius:20px;font:800 38px/1.2 Nunito;color:var(--ink);min-height:96px}
    .bo .lt{position:relative;z-index:1;flex:none;width:58px;height:58px;border-radius:14px;background:var(--tag);font:800 32px/58px Nunito;text-align:center;color:var(--ink)}
    .bo span{position:relative;z-index:1}
    .okl{position:absolute;inset:-4px;border-radius:20px;background:var(--ok);border:5px solid var(--okc)}
    .btick{position:absolute!important;right:22px;top:50%;margin-top:-34px;width:68px;height:68px;border-radius:50%;background:var(--okc);color:#fffaf0;font:800 44px/68px Nunito;text-align:center}
    .btll{stroke-width:8}
    .btld{position:absolute;top:400px;width:0;height:0}
    .btld b{position:absolute;left:-20px;top:-20px;width:40px;height:40px;border-radius:50%;background:var(--acc);border:5px solid var(--bc);box-sizing:border-box}
    .btld span{position:absolute;left:0;top:-96px;transform:translateX(-50%);white-space:nowrap;font:700 54px 'Playfair Display',serif;color:var(--acc)}
    .btli{position:absolute;padding:20px 18px;border-radius:16px;text-align:center;font:800 40px/1.2 Nunito;color:var(--ink);box-sizing:border-box}
    .btli.sm{font-size:34px;padding:16px 12px}
    .btli::before{content:"";position:absolute;left:50%;top:-34px;height:28px;border-left:4px dashed var(--bc)}
    .btf{position:absolute;left:50%;top:150px;transform:translateX(-50%) rotate(-1deg);width:1080px;padding:36px 50px 44px;text-align:center;font:800 50px/1.25 Nunito;color:var(--ink);border-radius:20px;box-sizing:border-box}
    .btfh{font:700 40px 'Playfair Display',serif;color:var(--acc);margin-bottom:14px}
    .btfs{position:absolute;right:-60px;top:-50px}
    .btfs>span{display:block;padding:10px 28px;border:8px solid currentColor;border-radius:14px;font:800 64px Nunito;letter-spacing:.06em;transform:rotate(12deg);background:var(--paper);white-space:nowrap}
    .btfs.ok{color:var(--okc)} .btfs.no{color:var(--bad)}
    .btfo{position:absolute;top:500px;width:300px;padding:20px 0;border-radius:60px;text-align:center;font:800 46px Nunito;border:5px solid currentColor}
    .btfo.ok{left:590px;color:var(--okc)} .btfo.no{left:1030px;color:var(--bad)}
    .btfx{top:650px}
    .bfill{position:absolute;left:50%;top:250px;transform:translateX(-50%) rotate(-1deg);max-width:1240px;padding:44px 56px 48px;text-align:center;font:800 58px/1.5 Nunito;color:var(--ink);border-radius:20px;white-space:nowrap}
    .bblank{display:inline-block;position:relative;height:1.1em;vertical-align:-0.2em;margin:0 .2em;border-bottom:6px solid var(--acc)}
    .bans{position:absolute;left:0;right:0;bottom:4px;text-align:center;color:var(--acc);line-height:1.1}
    .bfen{font:600 34px Nunito;color:var(--mut);margin-top:16px;white-space:normal}
    .bfh{left:1300px;top:500px;width:320px;min-height:0;font-size:30px;padding:34px 26px 24px}
    .bmk{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:28px;padding:26px 44px 26px 30px;border-radius:20px;font:800 50px/1.25 Nunito;color:var(--ink);white-space:nowrap}
    .bmk.w{top:220px} .bmk.r{top:420px}
    .bmk span{position:relative}
    .bmkx{flex:none;width:72px;height:72px;border-radius:50%;font:800 48px/72px Nunito;font-style:normal;text-align:center;color:#fffaf0}
    .bmk.w .bmkx{background:var(--bad)} .bmk.r .bmkx{background:var(--okc)}
    .bmk.r{border-color:var(--okc)} .th-liege .bmk.r,.th-carnet .bmk.r{box-shadow:var(--sh),0 0 0 6px var(--ok)}
    .bstrike{position:absolute;left:-10px;right:-10px;top:52%;height:8px;border-radius:4px;background:var(--bad);transform-origin:left center}
    .bmkn{left:50%;top:640px;width:auto;max-width:1000px;min-height:0;transform:translateX(-50%) rotate(-1.5deg);font-size:32px;padding:30px 36px 24px}
    .bscbar{position:absolute;left:380px;top:600px;width:1160px;height:26px;border-radius:13px;background:linear-gradient(90deg,var(--acc2),var(--acc));transform-origin:left center}
    .bscbar::after{content:"";position:absolute;right:-30px;top:-17px;border:30px solid transparent;border-left:40px solid var(--acc);border-right:0}
    .bsclab{position:absolute;top:650px;font:800 30px Nunito;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}
    .bsclab.lo{left:380px} .bsclab.hi{left:1540px;transform:translateX(-100%)}
    .bsci{position:absolute;top:613px;width:0;height:0}
    .bsci>div{position:absolute;left:0;bottom:60px;transform:translateX(-50%);white-space:nowrap;padding:12px 26px;border-radius:16px;font-family:Nunito;font-weight:800;color:var(--ink)}
    .bsci b{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:var(--paper);border:5px solid var(--bc);box-sizing:border-box}
    .bsci>div::after{content:"";position:absolute;left:50%;bottom:-38px;height:30px;border-left:4px dashed var(--bc)}
    /* idiom */
    .bmml path.rv{opacity:1}
    .bidh{position:absolute;left:50%;top:66px;transform:translateX(-50%) rotate(-1deg);padding:20px 54px 24px;text-align:center;white-space:nowrap}
    .bidx{font:700 76px/1.1 'Playfair Display',serif;color:var(--acc);margin-top:8px}
    .bidc{position:absolute;top:300px;width:470px;padding:34px 34px 30px;text-align:center;box-sizing:border-box;border-radius:14px}
    .bidc.l{left:390px;transform:rotate(-2.5deg)} .bidc.m{left:1060px;transform:rotate(2deg)}
    .th-liege .bidc.m,.th-carnet .bidc.m{box-shadow:var(--sh),0 0 0 6px var(--ok)}
    .bidk{font:800 24px Nunito;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin-bottom:10px}
    .bidc.m .bidk{color:var(--okc)}
    .bidt{font:800 40px/1.25 Nunito;color:var(--mut);font-style:italic}
    .bidc.m .bidt{font-size:46px;color:var(--acc2);font-style:normal}
    .bida{stroke:var(--acc);stroke-width:8;fill:none;stroke-linecap:round;stroke-linejoin:round}
    .th-liege .bida{stroke:#fffaf0}
    .bidex{position:absolute;left:50%;top:638px;transform:translateX(-50%) rotate(-1deg);width:max-content;max-width:1300px;box-sizing:border-box;padding:22px 44px;font:700 36px/1.3 Nunito;color:var(--ink);text-align:center;border-radius:16px}
    .bidex i{display:block;font-style:normal;font-weight:600;color:var(--mut);font-size:30px;margin-top:4px}
    /* order */
    .bortiles{position:absolute;left:50%;top:220px;transform:translateX(-50%);width:1300px;display:flex;flex-wrap:wrap;justify-content:center;gap:28px 34px}
    .bort{padding:14px 32px;border-radius:14px;font:800 50px Nunito;color:var(--ink);border:4px solid var(--bc)}
    .bort:nth-child(3n+1){background:var(--lea)} .bort:nth-child(3n+2){background:var(--mat)} .bort:nth-child(3n){background:var(--note)}
    .th-craie .bort{background:#ffffff10}
    .borrow{position:absolute;left:50%;top:500px;transform:translateX(-50%) rotate(-1deg);width:max-content;max-width:1400px;box-sizing:border-box;padding:34px 46px 30px;border-radius:20px;text-align:center}
    .borws{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 20px}
    .borslot{display:inline-block;min-width:60px;padding:4px 10px 2px;border-bottom:6px dashed var(--mut);font:800 54px Nunito;color:var(--acc);white-space:nowrap}
    .borslot b{display:inline-block}
    /* gender */
    .bgcol{position:absolute;top:200px;width:500px;display:flex;flex-direction:column;align-items:center;gap:16px}
    .bgcol.m{left:400px} .bgcol.f{left:1020px}
    .bgh{width:100%;box-sizing:border-box;padding:18px 20px 14px;text-align:center;border-radius:18px;border-top:12px solid var(--acc2)}
    .bgcol.f .bgh{border-top-color:var(--acc)}
    .bgk{font:700 54px/1.05 'Playfair Display',serif;color:var(--acc2)} .bgcol.f .bgk{color:var(--acc)}
    .bgs{font:800 28px Nunito;color:var(--mut);letter-spacing:.08em;margin-top:4px}
    .bgi{padding:10px 30px;border-radius:40px;font:800 40px Nunito;color:var(--ink);white-space:nowrap}
    .bgi em{font-style:normal;color:var(--acc2)} .bgcol.f .bgi em{color:var(--acc)}
    .bgcol.m .bgi{border:4px solid var(--acc2)} .bgcol.f .bgi{border:4px solid var(--acc)}
    /* false friend */
    .bfft{background:var(--bad)!important;color:#fffaf0!important}
    .bffc{position:absolute;top:300px;width:470px;min-height:250px;padding:34px 34px 30px;text-align:center;box-sizing:border-box;border-radius:14px}
    .bffc.l{left:390px;transform:rotate(-2.5deg)} .bffc.m{left:1060px;transform:rotate(2deg)}
    .th-liege .bffc.m,.th-carnet .bffc.m{box-shadow:var(--sh),0 0 0 6px var(--ok)}
    .bffc.m .bidk{color:var(--okc)}
    .bffw{font:800 52px/1.2 Nunito;color:var(--ink);margin-top:14px}
    .bffc.l .bffw{color:var(--mut)} .bffw span{position:relative;display:inline-block}
    .bffx{position:absolute;right:-26px;top:-26px}
    .bffx.no{background:var(--bad)} .bffx.ok{background:var(--okc)}
    .bfffr{font:700 32px Nunito;color:var(--mut);margin-top:22px;padding-top:16px;border-top:3px dashed var(--line)}
    .bfffr b{color:var(--acc2)}
    /* pronounce */
    .bpw{position:absolute;left:50%;top:230px;transform:translateX(-50%);display:flex;align-items:flex-start;gap:14px;white-space:nowrap}
    .bpcell{display:flex;flex-direction:column;align-items:center;gap:14px}
    .bps{padding:14px 34px 18px;border-radius:20px;font-family:'Playfair Display',serif;font-weight:700;color:var(--acc);line-height:1.1}
    .bps s{text-decoration:none;display:inline-block}
    .bpdot{font:800 80px/1.4 Nunito;color:var(--mut)}
    .bpmu{font:800 24px Nunito;letter-spacing:.1em;text-transform:uppercase;color:var(--paper);background:var(--mut);padding:4px 14px;border-radius:14px}
    .th-craie .bpmu{color:#2f4a3e;background:var(--mut)}
    .bpipa{position:absolute;left:50%;top:470px;transform:translateX(-50%) rotate(-1deg);padding:18px 50px 20px;border-radius:18px;text-align:center;font:600 64px 'Noto Sans',Nunito,sans-serif;color:var(--acc2);white-space:nowrap}
    .bpipa i{display:block;font:700 32px Nunito;font-style:normal;color:var(--mut);margin-top:4px}
    .bpn{left:50%;top:650px;width:auto;max-width:1000px;min-height:0;transform:translateX(-50%) rotate(-1.5deg);font-size:32px;padding:30px 36px 24px}
    /* register */
    .brgen{position:absolute;left:50%;top:196px;transform:translateX(-50%);font:800 36px Nunito;color:var(--mut)}
    .brgs{position:absolute;width:340px;bottom:300px;box-sizing:border-box;padding:22px 16px 0;text-align:center;border-radius:14px 14px 0 0;background:var(--paper);border:5px solid var(--bc);border-bottom:none;box-shadow:var(--sh)}
    .brgs b{display:block;font:800 30px Nunito;letter-spacing:.1em;text-transform:uppercase;color:var(--ink)}
    .brgs span{display:block;font:700 26px Nunito;color:var(--mut);margin-top:6px}
    .brgs::before{content:"";position:absolute;left:-5px;right:-5px;top:-5px;height:14px;border-radius:14px 14px 0 0}
    .brgs.r0{left:420px;height:130px} .brgs.r1{left:790px;height:220px} .brgs.r2{left:1160px;height:310px}
    .brgs.r0::before{background:var(--acc2)} .brgs.r1::before{background:var(--okc)} .brgs.r2::before{background:var(--acc)}
    .brgw{position:absolute;width:340px;box-sizing:border-box;padding:16px 10px;text-align:center;border-radius:18px;font:700 48px/1.15 'Playfair Display',serif;color:var(--ink)}
    .brgw.r0{left:420px;top:530px;color:var(--acc2)} .brgw.r1{left:790px;top:440px;color:var(--okc)} .brgw.r2{left:1160px;top:350px;color:var(--acc)}
    /* match */
    .bmatl{stroke:var(--acc);stroke-width:7;fill:none;stroke-linecap:round}
    .th-liege .bmatl{stroke:#fffaf0}
    .bmat{position:absolute;width:440px;height:88px;box-sizing:border-box;display:flex;align-items:center;padding:0 34px;border-radius:18px;font:800 38px Nunito;color:var(--ink)}
    .bmat.L{left:444px;justify-content:flex-end;text-align:right} .bmat.R{left:1036px}
    .bmat span{position:relative;z-index:1;white-space:nowrap}
    .bmat.R span{color:var(--acc2)}
    .bmat b{position:absolute;z-index:1;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:var(--acc);border:4px solid var(--bc);box-sizing:border-box}
    .bmat.L b{right:-11px} .bmat.R b{left:-11px}
    .bmat .okl{border-radius:18px}
    /* formula */
    .bfrow{position:absolute;left:50%;top:230px;transform:translateX(-50%);display:flex;align-items:flex-start;gap:20px;white-space:nowrap}
    .bfcol{display:flex;flex-direction:column;align-items:center;gap:30px}
    .bfcol.c0{--fc:var(--acc)} .bfcol.c1{--fc:var(--acc2)} .bfcol.c2{--fc:var(--okc)} .bfcol.c3{--fc:#8a5a7a}
    .th-craie .bfcol.c3{--fc:#e7b8d9}
    .bfb{padding:22px 36px;border-radius:18px;font:800 46px Nunito;color:#fffaf0;background:var(--fc);box-shadow:var(--sh)}
    .th-craie .bfb{background:none;color:var(--fc);border:4px solid var(--fc)}
    .bfplus{font:800 64px/1 Nunito;color:var(--mut);margin-top:18px}
    .bfe{font:800 54px Nunito;color:var(--fc);padding:2px 12px;border-bottom:7px solid var(--fc)}
    .bfrow.many{gap:14px} .bfrow.many .bfb{font-size:36px;padding:18px 24px} .bfrow.many .bfe{font-size:42px} .bfrow.many .bfplus{font-size:50px}
    .bfex{position:absolute;left:50%;top:430px;transform:translateX(-50%) rotate(-1deg);padding:24px 50px;border-radius:18px;font:800 54px Nunito;color:var(--ink);white-space:nowrap}
    .bfen2{position:absolute;left:0;right:0;top:470px;text-align:center;font:600 36px Nunito;color:var(--mut)} .bfen2.lo{top:580px}
    .bfn{left:50%;top:640px;width:auto;max-width:1000px;min-height:0;transform:translateX(-50%) rotate(-1.5deg);font-size:32px;padding:30px 36px 24px}
    /* transform */
    .btrc{position:absolute;left:50%;transform:translateX(-50%) rotate(-1deg);width:max-content;max-width:1300px;box-sizing:border-box;padding:26px 54px 28px;border-radius:20px;text-align:center}
    .btrc.b{transform:translateX(-50%) rotate(1deg)}
    .th-liege .btrc.b,.th-carnet .btrc.b{box-shadow:var(--sh),0 0 0 6px var(--ok)}
    .btrs{font:800 56px/1.25 Nunito;color:var(--ink);margin-top:6px;white-space:nowrap}
    .btrc.a .btrs{color:var(--mut)} .btrc.a em{font-style:normal;color:var(--acc2);border-bottom:6px dashed var(--acc2)}
    .btrc.b em{font-style:normal;color:var(--acc);border-bottom:7px solid var(--tag)}
    .btren{font:600 34px Nunito;color:var(--mut);margin-top:12px}
    .btra{stroke:var(--acc);stroke-width:9;fill:none;stroke-linecap:round;stroke-linejoin:round}
    .th-liege .btra{stroke:#fffaf0}
    .btrl{position:absolute;left:1010px}
    .btrl span{display:inline-block;padding:8px 24px;border-radius:30px;background:var(--tag);font:800 30px Nunito;color:var(--ink);letter-spacing:.04em;white-space:nowrap;transform:rotate(-3deg)}
    .th-craie .btrl span{background:none;border:3px solid var(--acc);color:var(--acc)}
    /* family */
    .bfmr{position:absolute;left:50%;top:84px;transform:translateX(-50%) rotate(-1deg);padding:20px 56px 22px;text-align:center;white-space:nowrap;border-radius:18px}
    .bfmw{font:700 72px/1.1 'Playfair Display',serif;color:var(--acc);margin-top:8px}
    .bfmw em,.bfmx em{font-style:normal;background:var(--tag);border-radius:6px}
    .th-craie .bfmw em,.th-craie .bfmx em{background:none;border-bottom:6px solid var(--acc)}
    .bfml{stroke:var(--ink);stroke-width:6;fill:none;stroke-linecap:round;stroke-linejoin:round;opacity:.85}
    .th-liege .bfml{stroke:#fffaf0;opacity:1}
    .bfmc{position:absolute;top:410px;box-sizing:border-box;padding:18px 16px 20px;border-radius:18px;text-align:center}
    .bfmt{font:800 24px Nunito;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
    .bfmx{font:700 48px/1.15 'Playfair Display',serif;color:var(--acc2);margin-top:6px}
    .bfme{font:600 28px Nunito;color:var(--mut);margin-top:8px}
    .bfmc.sm .bfmx{font-size:40px} .bfmc.sm .bfme{font-size:24px}
    .bfmn{left:50%;top:650px;width:auto;max-width:1000px;min-height:0;transform:translateX(-50%) rotate(-1.5deg);font-size:32px;padding:30px 36px 24px}
    /* do / don't */
    .bdcol{position:absolute;top:190px;width:560px;display:flex;flex-direction:column;gap:18px}
    .bdcol.L{left:360px} .bdcol.R{left:1000px}
    .bdh{position:relative;display:flex;align-items:center;justify-content:center;gap:20px;padding:22px 30px;border-radius:18px;font:700 54px 'Playfair Display',serif;color:var(--okc)}
    .bdcol.R .bdh{color:var(--bad)}
    .bdi{flex:none;width:58px;height:58px;border-radius:50%;background:var(--okc);color:#fffaf0;font:800 36px/58px Nunito;text-align:center}
    .bdcol.R .bdi{background:var(--bad)}
    .th-craie .bdcol .bdi{background:none;border:3px solid var(--okc);color:var(--okc);line-height:52px} .th-craie .bdcol.R .bdi{border-color:var(--bad);color:var(--bad)}
    .bdit{display:flex;align-items:center;gap:22px;padding:16px 26px;border-radius:16px;font:800 36px/1.2 Nunito;color:var(--ink)}
    .bdit .bdi{width:48px;height:48px;font-size:30px;line-height:48px}
    .th-craie .bdit .bdi{line-height:42px}
    .bdcol.L .bdit{border-left:10px solid var(--okc)} .bdcol.R .bdit{border-left:10px solid var(--bad)}
    /* fact postcard */
    .bpost{position:absolute;left:50%;top:96px;width:1240px;height:640px;margin-left:-620px;transform:rotate(-1.5deg)}
    .bpostin{position:absolute;inset:0;display:flex;border-radius:10px;padding:46px 40px 40px 56px;box-sizing:border-box}
    .th-liege .bpostin{background:#fffaf0}
    .bpl{flex:1;padding-right:44px;border-right:4px solid var(--line)}
    .bpt{font:700 56px 'Playfair Display',serif;font-style:italic;color:var(--acc)}
    .bpnum{font:700 110px/1 'Playfair Display',serif;color:var(--acc2);margin:22px 0 4px;transform-origin:left center}
    .bpnum small{display:block;font:800 32px Nunito;color:var(--mut);margin-top:6px}
    .bptx{font:700 38px/1.35 Nunito;color:var(--ink);margin-top:22px}
    .bpen{font:600 30px/1.3 Nunito;color:var(--mut);margin-top:16px}
    .bpr{position:relative;width:380px;flex:none}
    .bpst{position:absolute;right:0;top:0;transform:rotate(4deg)}
    .bpst>span{display:flex;flex-direction:column;align-items:center;justify-content:center;width:150px;height:180px;box-sizing:border-box;background:var(--acc2);border:10px dotted var(--paper);outline:4px solid var(--acc2);color:#fffaf0;font:800 22px Nunito;letter-spacing:.12em}
    .bpst b{font-size:64px;line-height:1;margin-bottom:12px;color:var(--tag)}
    .th-craie .bpst>span{background:none;border-color:var(--acc2);color:var(--acc2)}
    .bppm{position:absolute;left:-60px;top:110px;stroke:var(--mut);fill:var(--mut);font-family:Nunito;opacity:.7}
    .bppm.rv{opacity:0}
    .bpic{position:absolute;left:30px;bottom:10px;padding:16px 16px 40px;background:#fffaf0;box-shadow:var(--sh);transform:rotate(-3deg)}
    .bpad{position:absolute;left:20px;right:0;bottom:40px;display:flex;flex-direction:column;gap:64px}
    .bpad i{display:block;border-bottom:4px solid var(--line)}
    /* connect (ep46) */
    .bcnrow{position:absolute;left:300px;right:300px;top:250px;display:flex;align-items:center;justify-content:center;gap:0}
    .bcnrow.hi{top:200px}
    .bcnh{position:relative;width:500px;box-sizing:border-box;padding:34px 30px;border-radius:18px;font:800 42px/1.25 Nunito;color:var(--ink);text-align:center}
    .bcnc{position:relative;width:300px;height:160px;display:flex;align-items:center;justify-content:center}
    .bcnc b{position:relative;z-index:1;padding:10px 26px;border-radius:40px;background:var(--acc);color:#fffaf0;font:700 50px 'Playfair Display',serif;font-style:italic;white-space:nowrap;box-shadow:var(--sh)}
    .th-craie .bcnc b{background:none;border:4px solid var(--acc);color:var(--acc)}
    .bcnk{position:absolute;left:0;top:50px} .bcnk path{fill:none;stroke:var(--acc);stroke-width:6;stroke-linecap:round;opacity:1}
    .bcns{position:absolute;left:0;right:0;top:470px;text-align:center;font:700 40px 'Playfair Display',serif;font-style:italic;color:var(--acc2)}
    .bcnrow.hi~.bcns{top:420px}
    .bcne{position:absolute;left:0;right:0;top:536px;text-align:center;font:600 32px Nunito;color:var(--mut)}
    .bcnrow.hi~.bcne{top:486px}
    .bcnx{position:absolute;left:50%;transform:translateX(-50%);padding:16px 36px;border-radius:16px;font:700 36px Nunito;color:var(--ink);white-space:nowrap}
    .bcnx em{font-style:normal;color:var(--acc);border-bottom:5px solid var(--tag)}
    /* starter (ep46) */
    .bsts{position:absolute;left:300px;width:640px;box-sizing:border-box;padding:30px 34px;border-radius:16px;font:800 40px/1.25 Nunito;color:var(--acc2);transform:rotate(-1deg)}
    .bste{position:absolute;left:990px;width:640px;font:700 44px/1.25 'Playfair Display',serif;font-style:italic;color:var(--ink);clip-path:inset(0 100% 0 0)}
    .bste::after{content:'';display:block;margin-top:10px;border-bottom:4px dashed var(--line)}
    /* sort (ep46) */
    .bsoc{position:absolute;top:190px;width:580px;display:flex;flex-direction:column;gap:16px}
    .bsoc.l{left:330px} .bsoc.r{left:1010px}
    .bsoh{position:relative;display:flex;align-items:center;gap:22px;padding:20px 28px;border-radius:18px}
    .bsohh{font:700 50px/1.1 'Playfair Display',serif;color:var(--okc)} .bsoc.r .bsohh{color:var(--acc2)}
    .bsohs{font:800 26px Nunito;color:var(--mut);margin-top:4px}
    .bsoi{flex:none;width:70px;height:70px;border-radius:50%;background:var(--okc);color:#fffaf0;font:900 44px/70px Nunito;text-align:center}
    .bsoc.r .bsoi{background:var(--acc2)}
    .th-craie .bsoi{background:none;border:3px solid var(--okc);color:var(--okc);line-height:64px} .th-craie .bsoc.r .bsoi{border-color:var(--acc2);color:var(--acc2)}
    .bsoit{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px 24px 16px 28px;border-radius:16px;font:800 34px/1.2 Nunito;color:var(--ink)}
    .bsoc.l .bsoit{border-left:10px solid var(--okc)} .bsoc.r .bsoit{border-left:10px solid var(--acc2)}
    .bsoi.sm{width:46px;height:46px;font-size:28px;line-height:46px} .th-craie .bsoi.sm{line-height:40px}
    /* innervoice + rescue (ep47) */
    .bivv{position:absolute;left:230px;top:250px;width:640px;transform-origin:50% 50%}
    .bivb{position:relative;padding:40px 46px 48px;border-radius:80px;background:#ece4f2;border:5px solid #7d6b92;box-shadow:var(--sh);text-align:center}
    .th-craie .bivb{background:#ffffff14;border:4px dashed #d9c9ea;box-shadow:none} .th-carnet .bivb{box-shadow:0 6px 0 #26324f1f}
    .bivl{display:inline-block;margin-bottom:14px;padding:4px 16px;border-radius:20px;background:#7d6b92;color:#fffaf0;font:800 24px Nunito;letter-spacing:.08em;text-transform:uppercase}
    .th-craie .bivl{background:#d9c9ea;color:#2f4a3e}
    .bivt{font:italic 800 46px/1.25 Nunito;color:var(--ink)}
    .bivd{position:absolute;border-radius:50%;background:#ece4f2;border:5px solid #7d6b92} .th-craie .bivd{background:#ffffff14;border:4px dashed #d9c9ea}
    .bivd.a{left:110px;bottom:-56px;width:44px;height:44px} .bivd.b{left:70px;bottom:-104px;width:26px;height:26px}
    .bivr{position:absolute;left:960px;top:200px;width:720px;display:flex;flex-direction:column;gap:24px} .bivr.many{gap:16px;top:186px}
    .bivc{position:relative;display:flex;align-items:center;gap:22px;padding:20px 30px;border-radius:18px;font:800 38px/1.22 Nunito;color:var(--ink);border-left:12px solid var(--okc)}
    .bivr.many .bivc{font-size:34px;padding:16px 28px}
    .bivk{flex:none;width:54px;height:54px;border-radius:50%;background:var(--okc);color:#fffaf0;font:900 32px/54px Nunito;text-align:center}
    .th-craie .bivk{background:none;border:4px solid var(--okc);color:var(--okc);line-height:46px}
    .bive{position:absolute;left:50%;top:650px;transform:translateX(-50%) rotate(-2deg);padding:12px 34px;border:6px solid var(--okc);border-radius:16px;color:var(--okc);font:900 46px Nunito;white-space:nowrap;letter-spacing:.02em}
    .brsk{position:absolute;left:300px;top:250px;width:380px;text-align:center}
    .brskl{margin-top:8px;font:700 36px 'Playfair Display',serif;font-style:italic;color:var(--acc)}
    .brsr{position:absolute;left:800px;top:200px;width:860px;display:flex;flex-direction:column;gap:26px} .brsr.many{gap:18px;top:186px}
    .brsp{position:relative;padding:22px 34px;border-radius:18px;font:800 40px/1.22 Nunito;color:var(--ink);border-left:14px solid #d9483b}
    .brsr.many .brsp{font-size:36px;padding:16px 30px}
    .brsp small{display:block;margin-bottom:6px;font:700 26px Nunito;color:var(--mut);letter-spacing:.02em}
    /* trust + tone (ep50) */
    .btrs{position:absolute;left:0;top:0;pointer-events:none;overflow:visible} .btrs .rv{opacity:1}
    .btrc{position:absolute;transform:translate(-50%,-50%);border-radius:50%;background:#c8553d22;border:6px solid #c8553d}
    .th-craie .btrc{background:none}
    .btrl{position:absolute;transform:translate(-50%,-50%);padding:4px 18px;border-radius:20px;background:var(--paper);border:4px solid var(--ink);font:800 30px Nunito;color:var(--ink);white-space:nowrap}
    .btrl.c{border:none;background:none;font-size:36px;color:#c8553d} .th-craie .btrl{background:#2f4a3c}
    .btrd{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:4px solid var(--ink)}
    .btri{position:absolute;left:1150px;transform:translateY(-50%);padding:12px 26px;border-radius:14px;border-left:12px solid;font:800 34px/1.2 Nunito;color:var(--ink);white-space:nowrap}
    .btrn{position:absolute;left:110px;top:540px;width:330px;padding:22px 26px;font:800 30px/1.25 Nunito;color:var(--ink);transform:rotate(-2deg)}
    .btnb{position:absolute;left:280px;top:300px;width:1360px;height:34px;border-radius:17px;background:linear-gradient(90deg,#8fc3e3,#e9f1ea 30%,#e9f1ea 70%,#b9bcc2);border:4px solid var(--ink)}
    .btnz{position:absolute;top:-10px;height:46px;border-radius:12px;background:#5f8a4a55;border:4px solid var(--okc)}
    .btne{position:absolute;top:350px;font:800 34px Nunito;white-space:nowrap} .btne.l{left:250px;color:#3f7fae} .btne.r{right:250px;color:#7a7f88}
    .th-craie .btne.l{color:#a9d3ea} .th-craie .btne.r{color:#c9ccd2}
    .btnzl{position:absolute;top:355px;transform:translateX(-50%);font:700 italic 32px 'Playfair Display',serif;color:var(--okc);white-space:nowrap}
    .btnp{position:absolute;top:292px;width:0;height:0}
    .btnp b{position:absolute;left:0;top:0;transform:translate(-50%,-100%);padding:2px 12px;border-radius:12px;background:var(--acc);color:#fffaf0;font:900 28px Nunito;white-space:nowrap}
    .btnp b::after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-8px;border:8px solid transparent;border-top-color:var(--acc)}
    .btni{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:20px;padding:14px 30px;border-radius:16px;font:800 36px/1.2 Nunito;color:var(--ink);white-space:nowrap}
    .btnn{flex:none;padding:0 12px;min-width:44px;height:48px;border-radius:24px;background:var(--acc);color:#fffaf0;font:900 28px/48px Nunito;text-align:center}
    .btnk{flex:none;width:52px;height:52px;border-radius:50%;color:#fffaf0;font:900 30px/52px Nunito;text-align:center} .btnk.ok{background:var(--okc)} .btnk.no{background:var(--bad)}
${KIT_CSS}${KIT3_CSS}${KIT4_CSS}${KIT5_CSS}${KIT6_CSS}${KIT7_CSS}${KIT8_CSS}${KIT9_CSS}${KIT10_CSS}
    /* touche + coupure (ep66) */
    .b66b{position:absolute;left:300px;top:206px;width:1320px;height:96px} .b66b i{position:absolute;left:0;right:0;top:20px;height:24px;border-radius:12px;border:4px solid var(--ink);background:linear-gradient(90deg,#cfd6d4,#f0c9a0 45%,#c8332c)} .b66b span{position:absolute;top:58px;font:700 italic 32px 'Playfair Display',serif;color:var(--mut);white-space:nowrap}
    .b66p{position:absolute;top:196px;width:0} .b66p b{position:absolute;left:-29px;top:2px} .b66p b,.b66y b{width:58px;height:58px;border-radius:50%;border:4px solid var(--ink);box-sizing:border-box;color:#fffaf0;font:900 32px/50px Nunito;text-align:center;text-shadow:0 1px 3px #0008}
    .b66y{position:absolute;left:500px;width:800px;box-sizing:border-box;padding:0 28px;border-radius:18px;display:flex;align-items:center;gap:26px;font:800 40px/1.1 Nunito;color:var(--ink)} .b66h{position:absolute;left:1330px;width:120px;display:flex;align-items:center;justify-content:center}
    .b66n{position:absolute;left:0;right:0;top:736px;text-align:center;font:700 italic 38px 'Playfair Display',serif;color:var(--acc)}
    .b66s,.b66c,.b66a,.b66r{position:absolute;box-sizing:border-box;padding:18px 34px;border-radius:22px;color:var(--ink);display:flex;flex-direction:column;justify-content:center;gap:6px;height:150px} .b66s small,.b66c small,.b66a small,.b66r small{font:700 italic 28px 'Playfair Display',serif;color:var(--mut)} .b66s span,.b66c span,.b66a span,.b66r span{font:800 40px/1.12 Nunito}
    .b66s{left:230px;top:190px;width:660px;border-right:7px dashed #c8553d;border-radius:22px 0 0 22px} .b66c{left:960px;top:190px;width:730px;border-left:14px solid #c8553d} .b66x{position:absolute;left:880px;top:216px;width:90px;height:90px;border-radius:50%;background:#c8553d;color:#fffaf0;font:900 52px/90px Nunito;text-align:center}
    .b66a{left:430px;top:372px;width:1060px;border-left:14px solid #d9a441} .b66l{position:absolute;left:290px;top:356px} .b66l path{fill:none;stroke:#4f7a4b;stroke-width:9;stroke-linecap:round;stroke-linejoin:round} .b66l path.rv{opacity:1}
    .b66r{left:230px;top:552px;width:1100px;border-left:14px solid #4f7a4b} .b66r b{position:absolute;right:24px;top:36px;color:#4f7a4b;font:900 72px/1 Nunito}
    /* trio + sonde (ep65) */
    .b65c{position:absolute;top:186px;width:460px;height:410px;box-sizing:border-box;padding:28px 28px 24px;border-radius:24px;border-top:16px solid var(--acc);display:flex;flex-direction:column;align-items:center;text-align:center;color:var(--ink)} .b65c.n1{border-top-color:var(--acc2)} .b65c.n2{border-top-color:#4f7a4b}
    .b65c b{font:700 54px/1.1 'Playfair Display',serif;color:var(--acc)} .b65c.n1 b{color:var(--acc2)} .b65c.n2 b{color:#4f7a4b} .b65c span{flex:1;display:flex;align-items:center;font:800 38px/1.22 Nunito} .b65c em{font:900 32px/1.15 Nunito;padding:12px 22px;border-radius:14px;background:var(--ok);color:var(--okc)}
    .b65n{position:absolute;left:0;right:0;top:624px;text-align:center;font:700 italic 40px 'Playfair Display',serif;color:var(--acc)}
    .b65q{position:absolute;left:330px;top:180px;width:1260px;box-sizing:border-box;padding:24px 30px;border-radius:22px;text-align:center;font:800 44px/1.2 Nunito;color:var(--ink)}
    .b65k{position:absolute;top:312px;width:600px;height:104px;box-sizing:border-box;padding:0 160px 0 30px;border-radius:18px;display:flex;align-items:center;font:800 38px/1.12 Nunito;color:var(--ink)} .b65k i{position:absolute;right:20px;top:18px;padding:8px 22px;border-radius:14px;font:900 40px/1.25 Nunito;color:#fffaf0;background:#c8553d} .b65k i.oui{background:#4f7a4b}
    .b65a{position:absolute;top:424px} .b65a path{fill:none;stroke:var(--mut);stroke-width:8;stroke-linecap:round;stroke-linejoin:round} .b65a path.rv{opacity:1}
    .b65s{position:absolute;top:502px;width:600px;height:104px;box-sizing:border-box;padding:0 26px;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;font:900 40px/1.12 Nunito;color:var(--acc)}
    /* moities + contourner (ep64) */
    .b64h{position:absolute;top:190px;width:700px;height:270px;box-sizing:border-box;padding:24px 40px;display:flex;flex-direction:column;justify-content:center;gap:12px;color:var(--ink)} .b64h small{font:700 italic 32px 'Playfair Display',serif;color:var(--acc)} .b64h span{font:800 44px/1.2 Nunito}
    .b64h.l{left:250px;border-radius:26px 0 0 26px;border-right:6px dashed var(--mut)} .b64h.r{left:970px;border-radius:0 26px 26px 0;border:5px dashed var(--mut)} .b64h.r small{color:var(--mut)} .b64h.r em{font:900 130px/1 Nunito;color:var(--mut);text-align:center} .b64h.r.on{border:0;border-left:6px dashed #4f7a4b} .b64h.r.on small{color:#4f7a4b}
    .b64h b{position:absolute;right:-22px;top:-24px;width:66px;height:66px;border-radius:50%;background:#c8553d;color:#fffaf0;font:900 38px/66px Nunito;text-align:center}
    .b64w{position:absolute;left:360px;top:506px;width:1200px;box-sizing:border-box;padding:20px 34px;border-radius:22px;border-left:14px solid #4f7a4b;font:800 40px/1.2 Nunito;color:var(--ink);text-align:center} .b64w b{color:#4f7a4b;margin-right:18px}
    .b64b{position:absolute;left:230px;top:300px;width:560px;height:190px;box-sizing:border-box;padding:18px;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--ink)} .b64b span{font:900 58px/1.1 Nunito} .b64b small{font:700 italic 32px 'Playfair Display',serif;color:var(--mut)}
    .b64b b{position:absolute;right:-30px;top:-34px;width:88px;height:88px;border-radius:50%;background:#c8553d;color:#fffaf0;font:900 52px/88px Nunito;text-align:center}
    .b64a{position:absolute;left:806px;top:290px} .b64a path{fill:none;stroke:var(--mut);stroke-width:9;stroke-linecap:round;stroke-linejoin:round} .b64a path.rv{opacity:1}
    .b64y{position:absolute;left:1050px;width:640px;box-sizing:border-box;padding:0 76px 0 30px;border-radius:18px;border-left:14px solid #4f7a4b;display:flex;align-items:center;font:800 40px/1.12 Nunito;color:var(--ink)} .b64y b{position:absolute;right:22px;color:#4f7a4b;font:900 52px/1 Nunito}
    .b64n{position:absolute;left:0;right:0;top:622px;text-align:center;font:700 italic 38px 'Playfair Display',serif;color:var(--acc)}
    /* trait + niveaux (ep63) */
    .b63p{position:absolute;left:240px;top:168px;width:1440px;height:492px;border-radius:14px}
    .b63h{position:absolute;top:190px;width:520px;font:900 44px/1.1 'Playfair Display',serif;color:var(--acc)} .b63h small{display:block;font:700 28px Nunito;color:var(--mut)}
    .b63l{position:absolute;left:1000px;top:180px} .b63l path,.b63a path{fill:none;stroke:#c8443a;stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:1} .b63a{position:absolute} .b63a path{stroke:var(--mut)}
    .b63i{position:absolute;display:flex;align-items:center;gap:18px;height:96px;font:800 36px/1.14 Nunito;color:var(--ink)} .b63i.l{left:296px;width:470px} .b63i.r{left:1050px;width:560px}
    .b63i b{flex:none;width:50px;height:50px;border-radius:50%;background:#4f7a4b;color:#fffaf0;font:900 30px/50px Nunito;text-align:center} .b63i.r b{background:#7a66a0}
    .b63m{position:absolute;left:1066px;width:760px;font:700 italic 38px 'Playfair Display',serif;color:var(--mut)}
    .b63v{position:absolute;box-sizing:border-box;padding:0 40px 0 76px;border-radius:20px;display:flex;align-items:center;font:800 37px/1.22 Nunito;color:var(--ink)}
    .b63b{position:absolute;width:112px;height:112px;border-radius:50%;border:6px solid #fffaf0;box-sizing:border-box;color:#fffaf0;font:900 44px/100px Nunito;text-align:center} .b63b.v0{background:#4f7a4b} .b63b.v1{background:#c98a2c} .b63b.v2{background:#c8443a}
    .b63n{position:absolute;left:0;right:0;text-align:center;font:700 italic 38px 'Playfair Display',serif;color:var(--acc)}
    /* subtext + remaining (ep62) */
    .b62s small,.b62c small{display:block;font:700 italic 30px 'Playfair Display',serif;color:var(--acc);margin-bottom:4px}
    .b62s{position:absolute;left:380px;top:170px;width:1160px;box-sizing:border-box;padding:14px 34px 18px;border-radius:18px;text-align:center;font:800 46px/1.2 Nunito;color:var(--ink);border-left:14px solid #5b7398}
    .b62a{position:absolute;left:460px;top:322px} .b62a path,.b62b path{fill:none;stroke:var(--mut);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:1}
    .b62c{position:absolute;top:416px;width:700px;min-height:160px;box-sizing:border-box;padding:20px 34px;border-radius:20px;font:800 40px/1.2 Nunito;color:var(--ink)} .b62c.l{left:220px;border-left:14px solid #c8553d} .b62c.r{left:1000px;border-left:14px solid #4f7a4b}
    .b62c b{position:absolute;right:-20px;top:-22px;width:60px;height:60px;border-radius:50%;color:#fffaf0;font:900 34px/60px Nunito;text-align:center} .b62c b.no{background:#c8553d} .b62c b.ok{background:#4f7a4b}
    .b62n{position:absolute;left:0;right:0;top:606px;text-align:center;font:700 italic 42px 'Playfair Display',serif;color:var(--acc)}
    .b62i{position:absolute;left:210px;width:640px;box-sizing:border-box;padding:0 26px;border-radius:14px;display:flex;align-items:center;gap:22px;font:800 36px/1.1 Nunito;color:var(--ink)} .b62i u{flex:none;width:34px;height:34px;border:5px solid #c8553d;border-radius:8px} .b62i b{position:absolute;left:24px;font:900 46px/1 Nunito;color:#4f7a4b}
    .b62b{position:absolute;left:866px;top:180px} .b62o{position:absolute;left:1000px;top:190px;width:700px;box-sizing:border-box;padding:24px 34px;border-radius:26px;font:800 40px/1.22 Nunito;color:var(--ink);border-left:14px solid #5b7398}
    .b62l{position:absolute;left:1000px;width:700px;top:460px;text-align:center;font:900 54px/1.12 Nunito;color:var(--acc)}
    /* decode + replay + inverse (ep61) */
    .b61x small,.b61p small,.b61c small{display:block;font:700 italic 30px 'Playfair Display',serif;color:var(--acc);margin-bottom:4px}
    .b61h{background:linear-gradient(transparent 58%,#f7d46a 58%);font-weight:900;color:#3a2e28}
    .th-craie .b61h{background:none;color:#ffd975;text-decoration:underline;text-decoration-thickness:5px;text-underline-offset:9px}
    .b61x,.b61p{position:absolute;left:360px;width:1200px;box-sizing:border-box;padding:12px 32px 16px;border-radius:18px;text-align:center;font:800 48px/1.2 Nunito;color:var(--ink)} .b61x{top:185px;border-left:14px solid #d9774b} .b61p{top:385px;border-left:14px solid var(--okc)}
    .b61a{position:absolute;left:920px;top:308px} .b61a path,.b61l path,.b61v path{fill:none;stroke:var(--mut);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:1}
    .b61e{position:absolute;left:0;right:0;top:534px;text-align:center;font:600 32px Nunito;color:var(--mut)}
    .b61u{position:absolute;top:596px;width:560px;box-sizing:border-box;padding:16px 26px;border-radius:16px;display:flex;align-items:center;gap:20px;font:800 36px/1.15 Nunito;color:var(--ink)} .b61u.l{left:360px} .b61u.r{left:1000px}
    .b61u b,.b61f b,.b61c b{flex:none;width:58px;height:58px;border-radius:50%;color:#fffaf0;font:900 34px/58px Nunito;text-align:center} .b61u b.ok,.b61f b.ok,.b61c b.ok{background:#4f7a4b} .b61u b.no,.b61f b.no{background:#c8553d}
    .b61n{position:absolute;left:310px;top:165px;width:1300px;box-sizing:border-box;padding:14px 30px;border-radius:16px;text-align:center;font:800 38px/1.2 Nunito;color:var(--ink);border-left:14px solid #5b7398}
    .b61h2{position:absolute;left:170px;z-index:2;padding:2px 20px;border-radius:12px;font:900 28px/40px Nunito;color:#fffaf0} .b61h2.ok{background:#4f7a4b} .b61h2.no{background:#c8553d}
    .b61r{position:absolute;left:150px;width:850px;height:150px;box-sizing:border-box;padding:18px 32px 10px;border-radius:18px;display:flex;align-items:center;font:800 36px/1.2 Nunito;color:var(--ink)} .b61r.no{border-left:14px solid #c8553d} .b61r.ok{border-left:14px solid #4f7a4b}
    .b61l{position:absolute;left:1014px} .b61f{position:absolute;left:1118px;width:640px;height:150px;box-sizing:border-box;padding:10px 36px;border-radius:18px;display:flex;align-items:center;font:800 34px/1.2 Nunito;color:var(--ink)} .b61f b{position:absolute;right:-22px;top:-22px}
    .b61c{position:absolute;top:290px;width:640px;min-height:220px;box-sizing:border-box;padding:24px 34px;border-radius:20px;font:800 42px/1.22 Nunito;color:var(--ink)} .b61c.m{left:150px;border-left:14px solid #c8553d} .b61c.o{left:1130px;border-left:14px solid #4f7a4b} .b61c b{position:absolute;right:-22px;top:-22px}
    .b61v{position:absolute;left:830px;top:300px} .b61w{position:absolute;left:800px;width:320px;top:420px;text-align:center;font:700 italic 36px/1.15 'Playfair Display',serif;color:var(--acc)}
    .b61q{position:absolute;left:0;right:0;top:580px;text-align:center;font:700 italic 42px 'Playfair Display',serif;color:var(--acc)}
    /* precise + anatomy + fork (ep60) */
    .bprq{position:absolute;left:150px;width:800px;min-height:150px;box-sizing:border-box;padding:18px 32px;border-radius:18px;font:800 40px/1.22 Nunito;color:var(--ink);display:flex;flex-direction:column;justify-content:center}
    .bprq small,.bfkc small{display:block;font:700 italic 28px 'Playfair Display',serif;color:var(--acc);margin-bottom:6px}
    .bprq.v,.bpra.v{top:205px} .bprq.s,.bpra.s{top:430px} .bprq.v{border-left:14px solid #9aa0a8} .bprq.s{border-left:14px solid var(--okc)}
    .bprq.v span{filter:blur(2.2px);opacity:.75}
    .bprl{position:absolute;left:970px} .bprl.v{top:250px} .bprl.s{top:475px} .bprl path,.banl path{fill:none;stroke:var(--mut);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:1}
    .bpra{position:absolute;left:1110px;width:600px;min-height:150px;box-sizing:border-box;padding:18px 40px 18px 32px;border-radius:18px;font:800 38px/1.22 Nunito;color:var(--ink);display:flex;align-items:center}
    .bpra b{position:absolute;right:-24px;top:-26px;width:62px;height:62px;border-radius:50%;color:#fffaf0;font:900 36px/62px Nunito;text-align:center} .bpra b.ok{background:#4f7a4b} .bpra b.no{background:#c8553d}
    .bprn,.bfkn{position:absolute;left:0;right:0;top:625px;text-align:center;font:700 italic 38px 'Playfair Display',serif;color:var(--acc)}
    .bann{position:absolute;left:150px;width:64px;height:64px;border-radius:50%;color:#fffaf0;font:900 36px/64px Nunito;text-align:center}
    .banp{position:absolute;left:240px;width:880px;box-sizing:border-box;padding:0 32px;border-radius:16px;display:flex;align-items:center;font:800 37px/1.2 Nunito;color:var(--ink);border-left:14px solid}
    .banl{position:absolute;left:1138px}
    .banr{position:absolute;left:1246px;width:480px;display:flex;align-items:center;font:700 italic 40px/1.15 'Playfair Display',serif}
    .bann.c0{background:#2f5f9e} .bann.c1{background:#b5832a} .bann.c2{background:#4f7a4b} .bann.c3{background:#c8553d}
    .banp.c0{border-left-color:#2f5f9e} .banp.c1{border-left-color:#b5832a} .banp.c2{border-left-color:#4f7a4b} .banp.c3{border-left-color:#c8553d}
    .banr.c0{color:#2f5f9e} .banr.c1{color:#b5832a} .banr.c2{color:#4f7a4b} .banr.c3{color:#c8553d} .th-craie .banr{filter:brightness(1.8)}
    .bane{position:absolute;left:0;right:0;text-align:center;font:600 32px Nunito;color:var(--mut)}
    .bfks{position:absolute;left:150px;top:335px;width:390px;min-height:150px;box-sizing:border-box;padding:18px 26px;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 38px/1.2 Nunito;color:var(--ink)}
    .bfkr{position:absolute;left:545px;top:190px} .bfkr path{fill:none;stroke-width:14;stroke-linecap:round;stroke-linejoin:round} .bfkr path.rv{opacity:1} .bfkr .tr{stroke:var(--mut)} .bfkr .ra{stroke:var(--acc)} .bfkr .rb path{stroke:var(--okc)}
    .bfkc{position:absolute;left:1000px;width:740px;min-height:150px;box-sizing:border-box;padding:18px 32px;border-radius:18px;font:800 38px/1.22 Nunito;color:var(--ink)} .bfkc.a{top:195px;border-left:14px solid var(--acc)} .bfkc.b{top:455px;border-left:14px solid var(--okc)} .bfkc.b small{color:var(--okc)}
    /* between + swap (ep51) */
    .bbtq{position:absolute;left:50%;top:190px;transform:translateX(-50%);padding:18px 40px;border-radius:40px;font:italic 800 42px Nunito;color:var(--ink);white-space:nowrap}
    .bbtl path.rv,.bbta path.rv{opacity:1}
    .bbtl{position:absolute;left:160px;top:400px;color:var(--mut)} .bbta{position:absolute;left:510px;top:440px;color:var(--okc)}
    .bbte{position:absolute;top:318px;padding:18px 30px;border-radius:18px;font:800 38px Nunito;color:var(--ink);white-space:nowrap}
    .bbte.l{left:120px;border-left:12px solid var(--acc2)} .bbte.r{right:120px;border-right:12px solid var(--acc2)}
    .bbtx{position:absolute;top:-30px;width:58px;height:58px;border-radius:50%;background:var(--acc2);color:#fffaf0;font:900 34px/58px Nunito;text-align:center}
    .bbte.l .bbtx{right:-24px} .bbte.r .bbtx{left:-24px}
    .th-craie .bbtx{background:none;border:4px solid var(--acc2);color:var(--acc2);line-height:50px}
    .bbtm{position:absolute;left:50%;top:520px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:18px;width:1200px} .bbtm.many{gap:12px;top:505px}
    .bbti{display:flex;align-items:center;gap:20px;padding:18px 34px;border-radius:18px;font:800 40px/1.2 Nunito;color:var(--ink);border-bottom:8px solid var(--okc)}
    .bbtm.many .bbti{font-size:34px;padding:12px 28px}
    .bbtk{flex:none;width:52px;height:52px;border-radius:50%;background:var(--okc);color:#fffaf0;font:900 30px/52px Nunito;text-align:center}
    .th-craie .bbtk{background:none;border:4px solid var(--okc);color:var(--okc);line-height:44px}
    .bbtlb{position:absolute;left:50%;top:350px;transform:translateX(-50%);font:700 30px 'Playfair Display',serif;font-style:italic;color:var(--okc);white-space:nowrap}
    .bswr{position:absolute;left:50%;top:230px;transform:translateX(-50%);display:flex;align-items:flex-start;gap:14px}
    .bswc{display:flex;flex-direction:column;align-items:stretch;gap:14px}
    .bswp{font:900 46px/84px Nunito;color:var(--mut)}
    .bswb{padding:16px 26px;border-radius:16px;font:900 42px/52px Nunito;color:#fffaf0;white-space:nowrap;text-align:center;box-shadow:var(--sh)}
    .bswa{padding:10px 22px;border-radius:14px;font:800 36px/44px Nunito;white-space:nowrap;text-align:center;border:4px dashed currentColor;background:#fffaf0cc}
    .bswr.sm .bswb{font-size:36px;padding:14px 20px} .bswr.sm .bswa{font-size:31px;padding:8px 16px}
    .bswb.c0{background:#2f4d7a}.bswb.c1{background:#c8553d}.bswb.c2{background:#4f7a4b}.bswb.c3{background:#b5832a}.bswb.c4{background:#7d6b92}
    .bswa.c0{color:#2f4d7a}.bswa.c1{color:#c8553d}.bswa.c2{color:#4f7a4b}.bswa.c3{color:#b5832a}.bswa.c4{color:#7d6b92}
    .th-craie .bswb{box-shadow:none} .th-craie .bswa{background:none;filter:brightness(1.7)}
    .bswe{position:absolute;left:50%;top:660px;transform:translateX(-50%);font:600 32px Nunito;color:var(--mut);white-space:nowrap}
    .bswn{position:absolute;right:170px;top:600px;width:440px;padding:24px 28px;font:800 32px/1.25 Nunito;color:var(--ink);transform:rotate(2deg)}
    .borren{font:600 34px Nunito;color:var(--mut);margin-top:18px;white-space:nowrap}
    .bqx{left:50%;top:610px;width:auto;max-width:1100px;min-height:0;transform:translateX(-50%) rotate(-1.5deg);font-size:32px;padding:30px 36px 24px}
    #talk-badge{position:absolute;right:40px;top:34px;width:132px;height:132px;filter:drop-shadow(0 4px 8px #0004)}
    .cntBox{position:relative;width:18px;height:36px} .cnt{position:absolute;left:0;top:0}
    #recap{position:absolute;inset:0;opacity:0;background:#f6eddc;display:flex;flex-direction:column;align-items:center;justify-content:center}
    #recap h2{font:700 72px 'Playfair Display',serif;color:#3a2e28;margin:0 0 40px;opacity:0}
    #recap .grid{display:grid;grid-template-columns:repeat(2,640px);gap:28px}
    #recap .it{background:#fffaf0;border:4px solid #3a2e28;border-radius:24px;padding:22px 30px;font:800 36px Nunito;color:#d9774b;opacity:0}
    #recap .it small{display:block;font:600 26px Nunito;color:#3a2e28;margin-top:4px}
    #recap.many h2{font-size:60px;margin-bottom:30px}
    #recap.many .grid{grid-template-columns:repeat(3,540px);gap:20px}
    #recap.many .it{padding:14px 24px;font-size:30px;border-radius:20px}
    #recap.many .it small{font-size:22px}${OUTRO_ON ? OUTRO_CSS : ''}${STORY.css}
  </style>
  <div id="talk" data-composition-id="talk" data-width="1920" data-height="1080">
    <svg width="0" height="0" style="position:absolute"><defs>
      <filter id="pencil" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="w"/>
        <feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="9" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 .22  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .7 -.2" result="nc"/>
        <feComposite in="nc" in2="d" operator="in" result="nm"/>
        <feMerge><feMergeNode in="d"/><feMergeNode in="nm"/></feMerge>
      </filter>
      ${PATTERNS}
      <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.8 1.15" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in" result="c"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="8" result="w"/>
        <feDisplacementMap in="c" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs></svg>
    <div id="talk-world" data-layout-ignore>
      <div id="talk-scene">${sceneSVG}</div>
      <div id="board" data-layout-ignore>${boardBG}${boardHTML}</div>${OUTRO_ON ? OUTRO_HTML(LOGO) : ''}
      <div id="talk-pair" data-layout-ignore><div class="charBox" id="talk-lea">${leaSVG}</div>
      <div class="charBox" id="talk-mat">${matSVG}</div>${WALK ? NAMES : ''}</div>${WALK ? '' : NAMES}
    </div>
    ${STORY.html}
    <div id="talk-grain" data-layout-ignore></div>
    <img id="talk-badge" src="${LOGO}" alt="The Cozy French">
    ${cardsHTML()}
    ${bubsHTML()}
    ${subsHTML}
    <div id="recap" class="clip${cards.length > 8 ? ' many' : ''}" data-start="${f(RECAP)}" data-duration="${f(RECAP_D + (OUTRO_ON ? 0.6 : 0))}" data-track-index="6">
      <h2 id="recap-title">Aujourd'hui, on a appris…</h2>
      <div class="grid">${cards.map((c, i) => `<div class="it" id="recap-it${i}">${esc(c.word)}<small>${esc(c.mean)}</small></div>`).join('')}</div>
    </div>
  </div>
  <script>
  (function(){
    const TOTAL=${TOTAL}, RECAP=${f(RECAP)};
    const LISTEN=${JSON.stringify({ brows: LISTEN.brows, gaze: LISTEN.gaze })};
    const MOUTH=${JSON.stringify(MOUTH)}, TAGS=${JSON.stringify(TAGS)};
    const WORDS=${JSON.stringify(words.map(w => ({ id: w.id, s: +f(w.s), e: +f(w.e), v: w.v, who: w.who, n: w.t.length })))};
    const TURNS=${JSON.stringify(turns.map(t => ({ who: t.who, s: +f(t.s), e: +f(t.e) })))};
    const WALK=${WALK}, SWAY=${STAGE.sway};
    const CARDS=${JSON.stringify(cards.map(c => ({ s: +f(c.s), d: +f(c.d), h: c.hidden ? 1 : 0, dir: c.dir || 0, fade: c.fade ? 1 : 0 })))};
    const SESS=${JSON.stringify(sessions.map(ss => ({ s: +f(ss.s), e: +f(ss.e), bg: ss.bg, segs: ss.segs.map(sg => ({ s: +f(sg.s), e: +f(sg.e), t0: +f(sg.t0), mode: sg.mode, lines: sg.lines ? sg.lines.map(l => +f(l.s)) : undefined, rv: sg.rv.map(([id, t, fx]) => [id, +f(t), fx]) })) })))};
    const SUBS=${JSON.stringify(chunks.map(c => ({ s: +f(c.show), d: +f(c.hide - c.show) })))};
    const BUBS=${JSON.stringify(bubs.map(b => ({ type: b.type, who: WALK ? b.side : b.who, t: +f(b.t) })))};
    const GESTS=${JSON.stringify(gests.map(g => ({ who: g.who, p: g.pose, t: +f(g.t), d: +f(g.d), b: g.b })))};
    const SIPS=${JSON.stringify(sips)}, ELB=${JSON.stringify(sandbox.GEST_ELBOW)}, NODS=${JSON.stringify(nods)};
    const EMOTES=${JSON.stringify(emotes.map(e => ({ who: e.who, type: e.type, t: +f(e.t) })))};
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
    const R=mulberry32(42), rnd=(a,b)=>a+R()*(b-a), rep=d=>Math.ceil(TOTAL/d)+1;
    const q=s=>Array.from(document.querySelectorAll(s));
    const tl=gsap.timeline({paused:true});

    // ---- scene ambience (${EP.scene}) ----
    q('#talk-scene .star').forEach(s=>tl.fromTo(s,{opacity:1},{opacity:.2,duration:rnd(.6,1.4),yoyo:true,repeat:rep(.6),ease:'sine.inOut'},rnd(0,2)));
    q('#talk-scene .drop').forEach(d=>tl.fromTo(d,{y:-60},{y:470,duration:rnd(.8,1.3),ease:'none',repeat:rep(.8)},rnd(0,1.2)));
    q('#talk-scene .glow,#lampglow,#glow,#sunglow,#beam').forEach(g=>tl.fromTo(g,{opacity:.6},{opacity:.4,duration:2.2,yoyo:true,repeat:rep(2.2),ease:'sine.inOut'},0));
    q('#talk-scene .curtain').forEach(c=>tl.fromTo(c,{skewX:0},{skewX:1.2,transformOrigin:'50% 0%',duration:3,yoyo:true,repeat:rep(3),ease:'sine.inOut'},0));
    q('#leaves,#canopy').forEach(l=>tl.fromTo(l,{rotation:0},{rotation:2,transformOrigin:l.dataset.pivot==='top'?'50% 0%':'50% 100%',duration:2.2,yoyo:true,repeat:rep(2.2),ease:'sine.inOut'},0));
    q('#clouds').forEach(c=>tl.fromTo(c,{x:0},{x:-400,duration:TOTAL,ease:'none'},0));
    q('#talk-scene .leaf').forEach(l=>tl.fromTo(l,{y:-30,x:0,rotation:0},{y:rnd(650,800),x:rnd(-180,180),rotation:rnd(-400,400),duration:rnd(5,8),ease:'sine.inOut',repeat:rep(5)},rnd(0,6)));
    q('#talk-scene .mote').forEach(m=>tl.fromTo(m,{y:0,opacity:0},{y:rnd(-80,-160),opacity:.9,duration:rnd(4,6),yoyo:true,repeat:rep(4),ease:'sine.inOut'},rnd(0,3)));
    q('#talk-scene .bulbg').forEach(b=>tl.fromTo(b,{opacity:.25},{opacity:.08,duration:rnd(.8,1.6),yoyo:true,repeat:rep(.8)},rnd(0,2)));
    q('#talk-scene .bird').forEach((b,i)=>tl.fromTo(b,{x:0,y:0},{x:2300,y:-80,duration:16,ease:'none',repeat:rep(16)},i*.5));
    q('#talk-scene .snow').forEach(s=>tl.fromTo(s,{y:0,x:0},{y:rnd(380,420),x:rnd(-40,40),duration:rnd(4,7),ease:'none',repeat:rep(4)},rnd(0,4)));
    q('#talk-scene .flame').forEach((fl,i)=>tl.fromTo(fl,{scaleY:1,scaleX:1},{scaleY:rnd(.75,.9),scaleX:rnd(1.05,1.12),transformOrigin:'50% 100%',duration:rnd(.25,.4),yoyo:true,repeat:rep(.25),ease:'sine.inOut'},i*.1));
    q('#hillsfar').forEach(h=>tl.fromTo(h,{x:0},{x:-800,duration:24,ease:'none',repeat:rep(24)},0));
    q('#hills').forEach(h=>tl.fromTo(h,{x:0},{x:-800,duration:9,ease:'none',repeat:rep(9)},0));
    q('#poles').forEach(p=>tl.fromTo(p,{x:0},{x:-600,duration:1.6,ease:'none',repeat:rep(1.6)},0));
    q('#talk-scene .ripple').forEach(r=>tl.fromTo(r,{scaleX:1,opacity:.6},{scaleX:rnd(1.3,1.8),opacity:.15,transformOrigin:'50% 50%',duration:rnd(1.2,2.2),yoyo:true,repeat:rep(1.2),ease:'sine.inOut'},rnd(0,2)));
    q('#talk-scene .flag').forEach(fl=>tl.fromTo(fl,{rotation:-6},{rotation:6,transformOrigin:'50% 0%',duration:rnd(.9,1.4),yoyo:true,repeat:rep(.9),ease:'sine.inOut'},rnd(0,1)));
    q('#talk-scene .wave').forEach(w=>tl.fromTo(w,{x:0,opacity:.9},{x:rnd(-30,-60),opacity:.3,duration:rnd(1.6,2.6),yoyo:true,repeat:rep(1.6),ease:'sine.inOut'},rnd(0,2)));
    q('#talk-scene .boat').forEach(b=>{ tl.fromTo(b,{rotation:-3,y:0},{rotation:3,y:-6,transformOrigin:'50% 100%',duration:1.8,yoyo:true,repeat:rep(1.8),ease:'sine.inOut'},0); tl.fromTo(b,{x:0},{x:-260,duration:TOTAL,ease:'none'},0); });
    q('#talk-scene .lav').forEach(l=>tl.fromTo(l,{rotation:-5},{rotation:5,transformOrigin:'50% 100%',duration:rnd(1.4,2),yoyo:true,repeat:rep(1.4),ease:'sine.inOut'},rnd(0,1)));
    q('#talk-scene .firefly').forEach(fl=>{ tl.fromTo(fl,{x:0,y:0},{x:rnd(-60,60),y:rnd(-50,30),duration:rnd(2.5,4),yoyo:true,repeat:rep(2.5),ease:'sine.inOut'},rnd(0,2)); tl.fromTo(fl,{opacity:.1},{opacity:1,duration:rnd(.5,1),yoyo:true,repeat:rep(.5),ease:'sine.inOut'},rnd(0,2)); });
    q('#talk-scene .fanion').forEach(p=>{ const F=p.dataset.wave.split('|'), s=gsap.timeline({repeat:rep(1.2)});
      F.forEach((d,i)=>s.fromTo(p,{attr:{d}},{attr:{d:F[(i+1)%F.length]},duration:.3,ease:'none',immediateRender:false})); tl.add(s,0); });
    q('#talk-scene .gflake').forEach(fl=>tl.fromTo(fl,{y:0,x:0},{y:rnd(22,36),x:rnd(-6,6),duration:rnd(2.5,4.5),yoyo:true,repeat:rep(2.5),ease:'sine.inOut'},rnd(0,2)));
    q('#talk-scene .cflame').forEach((fl,i)=>tl.fromTo(fl,{scaleY:1,scaleX:1},{scaleY:rnd(.78,.88),scaleX:rnd(1.06,1.14),transformOrigin:'50% 100%',duration:rnd(.25,.4),yoyo:true,repeat:rep(.25),ease:'sine.inOut'},i*.1));
    q('#talk-scene .tige').forEach(g=>tl.fromTo(g,{rotation:-3},{rotation:3,transformOrigin:'50% 100%',duration:rnd(1.6,2.4),yoyo:true,repeat:rep(1.6),ease:'sine.inOut'},rnd(0,1)));
    q('#talk-scene .vapeur').forEach((v,i)=>tl.fromTo(v,{y:0,opacity:0},{y:-30,opacity:.75,duration:2,ease:'sine.out',repeat:rep(2)},i*.65));
    q('#talk-scene .metro').forEach(m=>tl.fromTo(m,{rotation:-22},{rotation:22,svgOrigin:'442 318',duration:.5,yoyo:true,repeat:rep(.5),ease:'sine.inOut'},0));
    q('#talk-scene .spin').forEach(r=>tl.fromTo(r,{rotation:0},{rotation:360,transformOrigin:'50% 50%',duration:1.8,ease:'none',repeat:rep(1.8)},0));
    q('#talk-scene .sweep').forEach(o=>tl.fromTo(o,{rotation:-30},{rotation:30,svgOrigin:o.dataset.o,duration:5,yoyo:true,repeat:rep(5),ease:'sine.inOut'},0));
    q('#talk-scene .orbit').forEach(o=>{ const p=+o.dataset.p; tl.fromTo(o,{rotation:0},{rotation:360,svgOrigin:o.dataset.o,duration:p,ease:'none',repeat:rep(p)},0); });
    q('#talk-scene .rame').forEach(el=>{ tl.set(el,{x:2000},0); const s=gsap.timeline({repeat:rep(70),repeatDelay:44}); s.fromTo(el,{x:2000},{x:-4,duration:4.5,ease:'power2.out'}); s.to(el,{x:-2100,duration:4.5,ease:'power2.in'},'+=17'); tl.add(s,6); });   // metro train pulls in, waits, leaves (~70 s cycle)
    q('#talk-scene .creneau').forEach(el=>{ tl.set(el,{x:640,y:30},0); const s=gsap.timeline({repeat:rep(32),repeatDelay:9}); s.set(el,{x:640,y:30,rotation:0}); s.to(el,{x:-90,y:30,duration:4,ease:'power2.out'}); s.to(el,{x:26,y:12,rotation:-4,duration:2,ease:'sine.inOut'},'+=.8'); s.to(el,{x:-34,y:24,rotation:3,duration:1.6,ease:'sine.inOut'},'+=.6'); s.to(el,{x:34,y:9,rotation:-3,duration:1.8,ease:'sine.inOut'},'+=.6'); s.to(el,{x:-30,y:16,rotation:2,duration:1.5,ease:'sine.inOut'},'+=.5'); s.to(el,{x:22,y:6,rotation:-2,duration:1.5,ease:'sine.inOut'},'+=.5'); s.to(el,{x:-60,y:30,rotation:0,duration:1.6,ease:'sine.inOut'},'+=3'); s.to(el,{x:-660,duration:3.4,ease:'power2.in'},'+=.3'); tl.add(s,3); });   // the little red car that never manages to park (ep64, ~40 s)
    q('#talk-scene .livreur').forEach(el=>{ tl.set(el,{x:-520},0); tl.fromTo(el,{x:-520},{x:520,duration:6.5,ease:'none',immediateRender:false,repeat:rep(38),repeatDelay:31.5},14); tl.fromTo(el,{y:0},{y:-4,duration:.4,yoyo:true,ease:'sine.inOut',repeat:rep(.4)},0); });   // delivery rider
    q('#talk-scene .pigeon').forEach(el=>{ const s=gsap.timeline({repeat:rep(11),repeatDelay:0}); s.set(el,{x:0,rotation:0,transformOrigin:'40% 90%'}); [1,1.5,2,6,6.5].forEach(t=>s.to(el,{rotation:26,duration:.2,yoyo:true,repeat:1,ease:'sine.inOut'},t)); s.to(el,{x:26,duration:.8,ease:'sine.inOut'},4); s.to(el,{x:0,duration:.8,ease:'sine.inOut'},9); s.set(el,{x:0},11); tl.add(s,1); });   // pigeon pecking (ep66, 11 s cycle)
    q('#talk-scene [data-va]').forEach(el=>{ const [dx,dy,d,t]=el.dataset.va.split(',').map(Number); tl.fromTo(el,{x:0,y:0},{x:dx,y:dy,duration:d,yoyo:true,repeat:rep(d),ease:'sine.inOut'},t||0); });   // back and forth: bees, balloons, skaters… (scenes 67–86)
    q('#talk-scene .decolle').forEach(el=>{ tl.set(el,{x:0,y:0,rotation:0},0); const s=gsap.timeline({repeat:rep(48),repeatDelay:30}); s.set(el,{x:0,y:0,rotation:0}); s.to(el,{x:760,duration:7,ease:'power2.in'}); s.to(el,{rotation:-13,duration:1.2,ease:'sine.inOut'},5.8); s.to(el,{x:2500,y:-520,duration:10,ease:'none'},7); s.set(el,{x:0,y:0,rotation:0},18); tl.add(s,5); });   // plane taking off (~48 s cycle)
    q('#talk-scene .fete').forEach((el,i)=>{ const d=[.42,.5,.46][i%3]; tl.fromTo(el,{y:0,rotation:-7},{y:-7,rotation:7,transformOrigin:'50% 100%',duration:d,yoyo:true,repeat:rep(d),ease:'sine.inOut'},(i%4)*.13); });   // party silhouettes across the street (ep65)
    q('#talk-scene .discolum').forEach((el,i)=>tl.fromTo(el,{fill:['#ffd66e','#f39a8c','#9fd0e8'][i%3]},{fill:['#ffc49a','#c9a3dc','#a9dcb4'][i%3],duration:1.6,yoyo:true,repeat:rep(1.6),ease:'sine.inOut'},i*.4));   // coloured party light
    q('#talk-scene .araignee').forEach(el=>{ tl.set(el,{y:-210},0); const s=gsap.timeline({repeat:rep(34),repeatDelay:14}); s.fromTo(el,{y:-210},{y:0,duration:5,ease:'sine.inOut'}); s.to(el,{y:-26,duration:1.2,yoyo:true,repeat:5,ease:'sine.inOut'}); s.to(el,{y:-210,duration:3.4,ease:'power1.in'},'+=1'); tl.add(s,2); });   // the little spider on its thread
    q('#talk-scene .shoot').forEach((el,i)=>{ const s=gsap.timeline({repeat:rep(9),repeatDelay:8.1}); s.fromTo(el,{x:0,y:0,opacity:1},{x:-150,y:100,opacity:0,duration:.9,ease:'power1.in'}); s.set(el,{opacity:0}); tl.set(el,{opacity:0},0); tl.add(s,3+i*4); });
    q('#talk-scene .clockhand').forEach((h,i)=>tl.fromTo(h,{rotation:i?0:120},{rotation:i?360:150,transformOrigin:'50% 100%',duration:i?60:TOTAL,ease:'none',repeat:i?rep(60):0},0));
    q('#talk-scene [data-roll]').forEach(el=>{ const [w,v]=el.dataset.roll.split(',').map(Number); tl.fromTo(el,{x:0},{x:-w,duration:w/v,ease:'none',repeat:rep(w/v)},0); });

    // ---- characters idle ----
    ['#talk-lea','#talk-mat'].forEach((c,i)=>{
      tl.fromTo(c+' .breath',{y:0},{y:-3,duration:1.6,yoyo:true,repeat:rep(1.6),ease:'sine.inOut'},i*.5);
      for(let b=1.5+i;b<TOTAL;b+=3.3+i*.7) tl.fromTo(c+' .eye',{scaleY:1},{scaleY:.1,transformOrigin:'50% 50%',duration:.07,yoyo:true,repeat:1,immediateRender:false},b);
      q(c+' .steam').forEach((s,j)=>tl.fromTo(s,{y:0,opacity:0},{y:-40,opacity:.8,duration:2.2,repeat:rep(2.2),ease:'sine.out'},i*.7+j*1.1));
    });
    ${STAGE_DATA.cam ? '' : "tl.fromTo('#talk-world',{scale:1},{scale:1.05,duration:RECAP,ease:'none'},0);"}

    // ---- who is speaking ----
    tl.set(['#talk-lea .head','#talk-mat .head'],{rotation:0,transformOrigin:'50% 95%'},0);
    tl.set('.nameTag',{opacity:0,y:0},0);
    // SVG pivots are set once here and never passed again (re-passing svgOrigin makes GSAP shift x/y to compensate → drift)
    tl.set(['#talk-lea .sway','#talk-mat .sway'],{svgOrigin:'180 431'},0);
    tl.set(['#talk-lea .gest','#talk-mat .gest'],{svgOrigin:'257 286'},0);
    Object.keys(ELB).forEach(p=>{ const e=q('#talk-lea .g-'+p+' .fore,#talk-mat .g-'+p+' .fore'); if(e.length) tl.set(e,{svgOrigin:ELB[p].join(' ')},0); });   // walk-only poses are absent when sitting
    tl.set(['#talk-lea .cupTilt','#talk-mat .cupTilt'],{svgOrigin:'234 384'},0);
    TAGS.forEach(([who,s,e])=>{ tl.to('#name-'+who,{opacity:1,y:-6,duration:.2},s); tl.to('#name-'+who,{opacity:0,y:0,duration:.2},e); });
    ['lea','mat'].forEach(who=>MOUTH[who].forEach(([t,v])=>tl.set('#talk-'+who,{attr:{'data-m':v}},t)));   // resting mouth ↔ talking mouth
    // listener: eyebrows + eyes (tools/listener.mjs)
    LISTEN.brows.forEach(o=>{ const e='#talk-'+o.who+' .brow'; tl.to(e,{y:o.y,duration:.18,ease:'back.out(2)'},o.t); tl.to(e,{y:0,duration:.25,ease:'sine.inOut'},o.t+o.d-.25); });
    LISTEN.gaze.forEach(o=>tl.to('#talk-'+o.who+' .gaze',{x:o.x,y:o.y,duration:.16,ease:'power2.out'},o.t));
    TURNS.forEach(t=>{
      const c='#talk-'+t.who;
      tl.to(c+' .head',{rotation:3,duration:.5,ease:'sine.out'},t.s-.2);
      tl.to(c+' .head',{rotation:0,duration:.5},t.e+.15);
      // gentle body sway while talking (pivot at the seat)
      const L=Math.max(t.e-t.s,1), k=Math.max(1,Math.round(L/1.8)), amp=(R()<.5?-1:1)*rnd(1.1,1.8);
      if(SWAY) tl.fromTo(c+' .sway',{rotation:0},{rotation:amp,duration:L/(2*k),yoyo:true,repeat:2*k-1,ease:'sine.inOut',immediateRender:false},t.s);
    });
    // ---- hand gestures + nods (gestTL / nodTL from the demo's GEST-RUNTIME) ----
    ${GEST_RUNTIME}
    GESTS.forEach(g=>gestTL(tl,'#talk-'+g.who,{p:g.p,t:g.t,d:g.d,b:g.b}));
    NODS.forEach(n=>nodTL(tl,'#talk-'+n.who,n.t));
    ${WALK ? `// ---- walking (WALK-RUNTIME from the demo + tools/staging.mjs) ----
    ${WALK_RUNTIME}${STAGE.runtime(STAGE_DATA, f)}` : STAGE.runtime(STAGE_DATA, f)}
    // ---- listener sips coffee now and then (sipTL from the demo's SIP-RUNTIME) ----
    ${SIP_RUNTIME}
    SIPS.forEach(sp=>sipTL(tl,'#talk-'+sp.who,sp.t));

    // ---- mouths + word highlight ----
    tl.set('.subFr .ul',{scaleX:0},0);
    WORDS.forEach(w=>{
      const m='#talk-'+w.who+' .mouth', len=Math.min(w.e-w.s, .08*w.n+.08);
      const flaps=Math.max(1,Math.round(len/.2)), fd=len/flaps/2;
      for(let k=0;k<flaps;k++) tl.fromTo(m,{scaleY:1},{scaleY:2.4+R()*1.8,transformOrigin:'50% 0%',duration:fd,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},w.s+k*fd*2);
      tl.to('#'+w.id,{color:w.v?'#b8552a':'#3a2e28',duration:.1},w.s);
      if(w.v) tl.to('#'+w.id+' .ul',{scaleX:1,duration:.35,ease:'power2.out'},w.s);
    });
    SUBS.forEach((s,i)=>tl.fromTo('#sub'+i+' .subBox',{y:26,opacity:0},{y:0,opacity:1,duration:.25,ease:'back.out(2)'},s.s));

    // ---- emotes ----
    ${EMO_RUNTIME}
    EMOTES.forEach(e=>emoteTL(tl,'#talk-'+e.who,e.type,e.t,${EMO_D}));

    // ---- illustration bubbles ----
    ${ILLUS_RUNTIME}
    BUBS.forEach((b,i)=>bubbleTL(tl,'#bub'+i,b.type,b.who,b.t,${BUB_D}));

    // ---- explanation board ----
    let segK=0;
    const CORNER=${JSON.stringify(STAGE.corner)}, BASE=${STAGE.base};
    // background entrance / exit: liege fades in, craie drops from the top, carnet slides up from below
    const BG_IN={liege:[{opacity:0,scale:1.06,y:0,rotation:0},{opacity:1,scale:1,duration:.5,ease:'power2.out'}],
      craie:[{opacity:1,y:-1120,scale:1,rotation:0},{y:0,duration:.75,ease:'back.out(1.1)'}],
      carnet:[{opacity:1,y:1120,rotation:5,scale:1},{y:0,rotation:0,duration:.7,ease:'power3.out'}]};
    const BG_OUT={liege:{opacity:0,duration:.45,ease:'power2.in'},craie:{y:-1120,duration:.5,ease:'power2.in'},carnet:{y:1120,rotation:-4,duration:.5,ease:'power2.in'}};
    // reveal effects for the new board modes (each element starts hidden via .rv)
    const FX={${KIT_FX}${KIT4_FX}${KIT5_FX}${KIT6_FX}${KIT7_FX}${KIT8_FX}${KIT9_FX}${KIT10_FX}
      pop:(e,t)=>tl.fromTo(e,{opacity:0,scale:.6},{opacity:1,scale:1,duration:.38,ease:'back.out(2.2)',immediateRender:false},t),
      drop:(e,t)=>tl.fromTo(e,{opacity:0,y:-50},{opacity:1,y:0,duration:.45,ease:'back.out(1.7)',immediateRender:false},t),
      slide:(e,t)=>tl.fromTo(e,{opacity:0,x:-46},{opacity:1,x:0,duration:.42,ease:'power2.out',immediateRender:false},t),
      stamp:(e,t)=>tl.fromTo(e,{opacity:0,scale:2.2,rotation:-20},{opacity:1,scale:1,rotation:0,duration:.35,ease:'back.out(1.6)',immediateRender:false},t),
      draw:(e,t)=>tl.fromTo(e,{strokeDashoffset:1},{strokeDashoffset:0,duration:.45,ease:'power2.out',immediateRender:false},t),
      fade:(e,t)=>tl.fromTo(e,{opacity:0},{opacity:1,duration:.3,immediateRender:false},t),
      dim:(e,t)=>tl.fromTo(e,{opacity:1},{opacity:.42,duration:.35,immediateRender:false},t),
      rise:(e,t)=>tl.fromTo(e,{opacity:0,y:36},{opacity:1,y:0,duration:.42,ease:'back.out(1.8)',immediateRender:false},t),
      strike:(e,t)=>tl.fromTo(e,{opacity:1,scaleX:0},{scaleX:1,duration:.4,ease:'power2.out',immediateRender:false},t),
      slideL:(e,t)=>tl.fromTo(e,{opacity:0,x:46},{opacity:1,x:0,duration:.42,ease:'power2.out',immediateRender:false},t),
      pulse:(e,t)=>tl.fromTo(e,{scale:1},{scale:1.14,duration:.18,yoyo:true,repeat:1,ease:'sine.inOut',immediateRender:false},t),
      out:(e,t)=>tl.to(e,{opacity:0,duration:.3,immediateRender:false},t),
      write:(e,t)=>tl.fromTo(e,{opacity:1,clipPath:'inset(0% 100% 0% 0%)'},{opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.85,ease:'none',immediateRender:false},t),
      focus:(e,t)=>tl.fromTo(e,{opacity:0,filter:'blur(16px)',scale:1.08},{opacity:1,filter:'blur(0px)',scale:1,duration:.9,ease:'power2.out',immediateRender:false},t),
      shake:(e,t)=>tl.fromTo(e,{x:0},{x:12,duration:.06,yoyo:true,repeat:9,ease:'none',immediateRender:false},t),
      shiftL:(e,t)=>tl.fromTo(e,{x:0},{x:-190,duration:.7,ease:'back.out(1.3)',immediateRender:false},t),
      shrink1:(e,t)=>tl.to(e,{scale:.88,opacity:.86,duration:.45,ease:'power2.inOut',immediateRender:false},t),
      shrink2:(e,t)=>tl.to(e,{scale:.77,opacity:.72,duration:.45,ease:'power2.inOut',immediateRender:false},t),
      shrink3:(e,t)=>tl.to(e,{scale:.67,opacity:.6,duration:.45,ease:'power2.inOut',immediateRender:false},t),
      shrink4:(e,t)=>tl.to(e,{scale:.58,opacity:.5,duration:.45,ease:'power2.inOut',immediateRender:false},t),
      lid:(e,t)=>tl.fromTo(e,{rotation:0},{rotation:-34,svgOrigin:'20 132',duration:.45,ease:'back.out(2)',immediateRender:false},t),
      flyout:(e,t)=>tl.fromTo(e,{opacity:0,x:-520,y:120,scale:.3,rotation:-12},{opacity:1,x:0,y:0,scale:1,rotation:0,duration:.6,ease:'back.out(1.3)',immediateRender:false},t),
      sortL:(e,t)=>{tl.fromTo(e,{opacity:0,x:340,y:-80,scale:.7,rotation:6},{opacity:1,scale:1.05,duration:.25,ease:'back.out(2)',immediateRender:false},t);tl.to(e,{x:0,y:0,scale:1,rotation:0,duration:.45,ease:'power2.inOut',immediateRender:false},t+.25);},
      sortR:(e,t)=>{tl.fromTo(e,{opacity:0,x:-340,y:-80,scale:.7,rotation:-6},{opacity:1,scale:1.05,duration:.25,ease:'back.out(2)',immediateRender:false},t);tl.to(e,{x:0,y:0,scale:1,rotation:0,duration:.45,ease:'power2.inOut',immediateRender:false},t+.25);},
    };
    SESS.forEach(ss=>{
      const a=ss.s-.3, b=ss.e-.1, bg='#bbg-'+ss.bg, I=BG_IN[ss.bg];
      tl.fromTo(bg,I[0],{...I[1],opacity:1,immediateRender:false},a);
      tl.fromTo(bg,{opacity:1,y:0,rotation:0,scale:1},{...BG_OUT[ss.bg],immediateRender:false},b);
      tl.set(bg,{opacity:0,y:0,rotation:0},b+.55);
      tl.to('#names',{opacity:0,duration:.2},a); tl.to('#names',{opacity:1,duration:.3},b+.5);
      ['lea','mat'].forEach(w=>{
        tl.fromTo('#talk-'+w,{x:0,y:0,scale:BASE,transformOrigin:'50% 90%'},{x:CORNER[w].x,y:CORNER[w].y,scale:CORNER[w].s,transformOrigin:'50% 90%',duration:.7,ease:'power2.inOut',immediateRender:false},a);
        tl.to('#talk-'+w,{x:0,y:0,scale:BASE,duration:.7,ease:'power2.inOut'},b);
      });
      ss.segs.forEach((sg,j)=>{
        const k=segK++, el='#bseg'+k, t0=sg.t0, last=j===ss.segs.length-1;
        tl.fromTo(el,{opacity:0},{opacity:1,duration:.3,immediateRender:false},t0);
        tl.to(el,{opacity:0,duration:.3},last?b+.45:ss.segs[j+1].s-.35);
        if(sg.mode==='word'){
          tl.fromTo(el+' .bpaper',{y:-70,rotation:-7},{y:0,rotation:-1.5,duration:.55,ease:'back.out(1.7)',immediateRender:false},t0);
          if(q(el+' .bpola').length) tl.fromTo(el+' .bpola',{scale:.6,opacity:0,rotation:10},{scale:1,opacity:1,rotation:3,duration:.5,ease:'back.out(2)',immediateRender:false},t0+.6);
          if(q(el+' .bnote').length) tl.fromTo(el+' .bnote',{scale:.6,opacity:0,rotation:-12},{scale:1,opacity:1,rotation:-3,duration:.5,ease:'back.out(2)',immediateRender:false},t0+1.1);
          if(q(el+' .bex').length) tl.fromTo(el+' .bex',{opacity:0,y:12},{opacity:1,y:0,duration:.4,immediateRender:false},t0+1.6);
        } else if(sg.mode==='sketch'){
          tl.fromTo(el+' .btitle',{y:-50,opacity:0},{y:0,opacity:1,duration:.45,ease:'back.out(1.7)',immediateRender:false},t0);
          sg.lines.forEach((ls,i)=>{
            const t=Math.max(ls,t0+.3);
            tl.fromTo(el+'l'+i,{opacity:0,y:24,scale:.92},{opacity:1,y:0,scale:1,duration:.35,ease:'back.out(2)',immediateRender:false},t);
            if(i%4===0&&i) for(let p=i-4;p<i;p++) tl.to(el+'l'+p,{opacity:0,y:-16,duration:.25},t-.3);
          });
        } else sg.rv.forEach(([id,t,fx])=>{ const [n,v]=fx.split(':'); FX[n]('#bs'+k+'_'+id,t,v); });
      });
    });

    // ---- vocab cards ----
    CARDS.forEach((c,i)=>{ if(c.h) return;
      const el='#card'+i+' .card';
      if(WALK){ walkCardTL(tl,el,c.s-.1,c.s+c.d,c.dir,c.fade); tl.fromTo('#card'+i+' .ex',{opacity:0,y:10},{opacity:1,y:0,duration:.4},c.s+.7); return; }
      tl.fromTo(el,{y:-80,opacity:0,rotation:3},{y:0,opacity:1,rotation:-1.5,duration:.5,ease:'back.out(1.7)'},c.s);
      tl.fromTo('#card'+i+' .ex',{opacity:0,y:10},{opacity:1,y:0,duration:.4},c.s+.5);
      tl.to(el,{y:-50,opacity:0,duration:.3,ease:'power2.in'},c.s+c.d-.35);
    });

    // ---- recap ----
    tl.fromTo('#recap',{opacity:0},{opacity:1,duration:.5},RECAP);
    tl.fromTo('#recap-title',{y:30,opacity:0},{y:0,opacity:1,duration:.6,ease:'back.out(2)'},RECAP+.2);
    q('#recap .it').forEach((it,i)=>tl.fromTo(it,{y:30,opacity:0},{y:0,opacity:1,duration:.4,ease:'back.out(2)'},RECAP+.7+i*Math.min(.35,${(RECAP_D - 2) / Math.max(1, cards.length)})));
    ${OUTRO_ON ? outroRuntime({ OUT: OUTRO, RECAP: f(RECAP), D: OUTRO_D, walk: WALK }) : ''}

    ${STORY.js}
    window.__timelines=window.__timelines||{};
    window.__timelines["talk"]=tl;
  })();
  </script>
</template>
`;
fs.writeFileSync(path.join(ROOT, 'compositions/talk.html'), talk);

/* ---------- index.html ---------- */
/* ---------- sound effects (tools/sfx.mjs) ----------
   One mixed track under the voice: boards (background in/out + each reveal), vocab cards, illustration bubbles, recap.
   episode.json "sfx": false turns it off, "sfxVolume" (default 0.35) sets the level. */
const SFX_ON = EP.sfx !== false, sfxEv = [];
if (SFX_ON) {
  const FX_SND = { pop: 'pop', focus: 'whoosh', drop: 'tap', slide: 'swish', slideL: 'swish', shiftL: 'scribble', stamp: 'stamp', draw: 'scribble', strike: 'scribble', rise: 'rise', pulse: 'tick', write: 'scribble', sortL: 'swish', sortR: 'swish', shake: 'tick', lid: 'click', flyout: 'swish', ...KIT_SND, ...KIT4_SND, ...KIT5_SND, ...KIT6_SND, ...KIT7_SND, ...KIT8_SND, ...KIT9_SND, ...KIT10_SND };
  const GOOD = { quiz: ['tick'], fill: ['a'], mistake: ['rx'], falsefriend: ['mx'], match: [] }, BAD = { mistake: ['wx'], falsefriend: ['lx'] };
  const BG_SND = { liege: 'paper', craie: 'thud', carnet: 'whoosh' };
  sfxEv.push(...STORY.sfx);
  sessions.forEach(ss => {
    sfxEv.push({ t: ss.s - 0.3, k: BG_SND[ss.bg] }, { t: ss.e - 0.1, k: 'whoosh' });
    ss.segs.forEach(sg => {
      const t0 = sg.t0;
      if (sg.mode === 'word') sfxEv.push({ t: t0, k: 'tap' }, { t: t0 + 0.6, k: 'pop' }, { t: t0 + 1.1, k: 'pop' });
      else if (sg.mode === 'sketch') { sfxEv.push({ t: t0, k: 'tap' }); sg.lines.forEach(l => sfxEv.push({ t: Math.max(l.s, t0 + 0.3), k: 'pop' })); }
      else sg.rv.forEach(([id, t, fx]) => {
        if (sg.mode === 'truefalse' && id === 's') return sfxEv.push({ t, k: 'stamp' }, { t: t + 0.05, k: sg.answer ? 'ding' : 'buzz' });
        if (sg.mode === 'match' && /^oL/.test(id)) return sfxEv.push({ t, k: 'ding' });
        const kit = KIT[sg.mode] || {}, bads = kit.bads ? kit.bads(sg) : kit.bad || [];
        if ((kit.goods ? kit.goods(sg) : kit.good || []).includes(id)) return sfxEv.push({ t, k: 'ding' });
        if (bads.includes(id)) return sfxEv.push({ t, k: 'buzz' });
        if ((GOOD[sg.mode] || []).includes(id)) return sfxEv.push({ t, k: 'ding' });
        if ((BAD[sg.mode] || []).includes(id)) return sfxEv.push({ t, k: 'buzz' });
        const snd = FX_SND[fx.split(':')[0]]; if (snd) sfxEv.push({ t, k: snd });
      });
    });
  });
  cards.forEach(c => { if (!c.hidden) sfxEv.push({ t: c.s, k: 'card' }); });
  bubs.forEach(b => sfxEv.push({ t: b.t, k: 'pop' }));
  sfxEv.push({ t: RECAP + 0.2, k: 'chime' });
  cards.forEach((c, i) => sfxEv.push({ t: RECAP + 0.7 + i * Math.min(0.35, (RECAP_D - 2) / Math.max(1, cards.length)), k: 'tick' }));
}
if (SFX_ON && OUTRO_ON) sfxEv.push({ t: OUTRO + 0.1, k: 'swish' }, { t: OUTRO + 0.45, k: 'chime' }, { t: OUTRO + 0.9, k: 'card' }, { t: OUTRO + 1.15, k: 'card' }, { t: OUTRO + 1.6, k: 'stamp' }, { t: OUTRO + 2.0, k: 'pop' });
const sfxN = SFX_ON ? renderSfx(sfxEv, TOTAL, path.join(ROOT, 'assets/sfx.wav'), path.join(ROOT, 'assets/sfx.mp3'), 1) : 0;

const index = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }
      body { font-family: "Nunito", sans-serif; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div id="talk" data-composition-id="talk" data-composition-src="compositions/talk.html"
           data-start="0" data-duration="${TOTAL}" data-track-index="1" data-track-kind="graphics"
           data-width="1920" data-height="1080"></div>
      <audio id="voice" src="${EP.audio}" data-start="0" data-duration="${f(EP.audioEnd)}" data-track-index="2" data-volume="1" data-fade-out="0.3"></audio>${SFX_ON ? `
      <audio id="sfx" src="assets/sfx.mp3" data-start="0" data-duration="${TOTAL}" data-track-index="5" data-volume="${EP.sfxVolume ?? 0.35}"></audio>` : ''}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), index);

console.log(`built (${WALK ? 'walk' : 'sit'}): ${gests.length} gestures (${POSES.map(p => p + ' ' + gests.filter(g => g.pose === p).length).join(', ')}), ${nods.length} nods, ${sips.length} sips, ${chunks.length} subtitle chunks, ${words.length} words, ${cards.length} cards, ${emotes.length} emotes, ${bubs.length} illustrations, ${turns.length} turns, ${sfxN} sounds, total ${TOTAL}s`);
