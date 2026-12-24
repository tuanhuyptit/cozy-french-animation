// Resting mouths for Léa & Mathieu: what the mouth looks like while they are NOT talking (they listen, pause, wave goodbye).
//   sourire (default, soft smile) · large (warm, teasing) · grin (greetings, end screen, happy emotes, jokes) · oh (surpris) · moue (gene, triste, fatigue)
// While someone talks the state is "parle": the old .mouth ellipse flaps with the words (build.mjs).
// Shapes: mouthSVG in ../demo-animation-style.html, switched by data-m on #talk-lea / #talk-mat.
const GREET = /(^|[^a-zà-ÿ])(bonjour|bienvenue|salut|coucou|à demain|à bientôt|à la prochaine|merci (de|d'|pour|à tous))/i;
const FACE = { rire: 'grin', idee: 'grin', coeur: 'grin', surpris: 'oh', gene: 'moue', triste: 'moue', fatigue: 'moue' };

// → { lea: [[t, state], …], mat: […] }, one entry per change. outro = start of the closing screens (0 = none)
export function mouthTrack({ words, chunks, emotes, EMO_D, outro, extra = [] }) {
  const GAP = 0.35, out = {};   // pauses shorter than GAP keep the talking mouth (no flicker between words)
  const moods = [...emotes.filter(e => FACE[e.type]).map(e => ({ who: e.who, s: e.t, e: e.t + EMO_D, v: FACE[e.type] })),
    ...chunks.filter(c => GREET.test(c.fr.replace(/[\[\]]/g, '').replace(/’/g, "'"))).flatMap(c => ['lea', 'mat'].map(who => ({ who, s: c.s, e: c.e + 1.2, v: 'grin' }))),
    ...(outro ? ['lea', 'mat'].map(who => ({ who, s: outro, e: Infinity, v: 'grin' })) : []), ...extra];   // extra = listener reactions (listener.mjs)
  for (const who of ['lea', 'mat']) {
    const talk = [];
    words.filter(w => w.who === who).sort((a, b) => a.s - b.s).forEach(w => {
      const e = w.s + Math.min(w.e - w.s, 0.08 * w.t.length + 0.08), l = talk[talk.length - 1];   // same length as the flaps in build.mjs
      if (l && w.s - l[1] < GAP) l[1] = Math.max(l[1], e); else talk.push([w.s, e]);
    });
    const mine = moods.filter(m => m.who === who);
    const state = t => talk.some(([a, b]) => t >= a && t < b) ? 'parle' : (mine.find(m => t >= m.s && t < m.e) || { v: 'sourire' }).v;
    out[who] = [];
    [...new Set([0, ...talk.flat(), ...mine.flatMap(m => [m.s, m.e])])].filter(Number.isFinite).sort((a, b) => a - b).forEach(t => {
      const v = state(t), l = out[who][out[who].length - 1]; if (!l || l[1] !== v) out[who].push([+Math.max(0, t).toFixed(3), v]);
    });
  }
  return out;
}
