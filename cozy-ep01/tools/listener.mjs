// What the LISTENER does with the face while the other one talks. All automatic, from the text + emotes (seeded, so a rebuild is identical):
//   brows  raised when the other asks a question or says something striking, now and then a tiny lift in a long turn
//   gaze   eyes go to the speaker when a turn starts, short look down / away while thinking, then back
//   moods  bigger closed smile ("large") when the other is warm or teasing, open grin at a joke, no smile at sad news ("moue")
// Never while that person talks or has an emote of their own.
const STRIKING = /(incroyable|dangereu|imagine|figure-toi|tu sais quoi|jamais|surprenant|étonnant|catastrophe|sérieusement|énorme)/i;
const WARM = /(pauvre (mathieu|léa)|bravo|félicitations|merci|génial|super|magnifique|adorable|t'intéresser|avec plaisir)/i;

export function listenerPlan({ chunks, turns, emotes, EMO_D, sips = [], RECAP_AT, walk, mulberry32 }) {
  const R = mulberry32(77), brows = [], gaze = [], moods = [], other = w => (w === 'lea' ? 'mat' : 'lea');
  const ownEmote = (who, a, b) => emotes.some(e => e.who === who && a < e.t + EMO_D + 0.2 && b > e.t - 0.2);
  const talks = (who, a, b) => turns.some(t => t.who === who && a < t.e && b > t.s);
  // cut a reaction short when the listener starts to talk; drop it when too little is left
  const fit = (who, t, d, min) => { const n = turns.find(x => x.who === who && x.s >= t); const e = Math.min(t + d, n ? n.s - 0.05 : RECAP_AT - 0.3);
    return e - t >= min && !talks(who, t, e) && !ownEmote(who, t, e) ? +(e - t).toFixed(3) : 0; };
  const brow = (who, t, y, d, min = 0.45) => { const k = fit(who, t, d, min); if (k && !brows.some(b => b.who === who && t < b.t + b.d + 0.8 && t + k > b.t - 0.8)) brows.push({ who, t: +t.toFixed(3), d: k, y }); };
  const mood = (who, t, d, v) => { const k = fit(who, t, d, 0.6); if (k) moods.push({ who, s: t, e: t + k, v }); };

  chunks.forEach(c => {
    const L = other(c.who), last = c.toks[c.toks.length - 1], txt = c.toks.map(t => t.t).join(' ').replace(/’/g, "'");
    if (/\?/.test(last.t)) brow(L, Math.max(c.s + 0.2, last.s - 0.35), -10, 1.6);
    else { const k = c.toks.find(t => STRIKING.test(t.t)); if (k) brow(L, k.s + 0.15, -8, 1.2); }
    if (c.emote === 'rire') mood(L, Math.max(c.s + 0.3, c.e - 0.9), 2.4, 'grin');
    else if (c.emote === 'coeur' || c.emote === 'idee' || WARM.test(txt)) mood(L, c.s + 0.5, 2.6, 'large');
    else if (c.emote === 'triste') mood(L, c.s + 0.3, 2.6, 'moue');
  });
  turns.forEach(t => {
    const L = other(t.who); if (walk && L === 'mat') return;            // walking: Mathieu looks at the road
    gaze.push({ who: L, t: +Math.max(0, t.s + 0.12).toFixed(3), x: 3.2, y: 0 });   // +x = towards the other one (both are drawn facing each other)
    let n = t.s + 3.5 + R() * 3;
    while (n < t.e - 1.8) {
      const d = 0.7 + R() * 0.5, away = R() < 0.5;
      if (!ownEmote(L, n, n + d) && !brows.some(b => b.who === L && n < b.t + b.d + 0.2 && n + d > b.t - 0.2)) {
        gaze.push({ who: L, t: +n.toFixed(3), x: away ? -2.6 : 1, y: away ? -1.2 : 3 }, { who: L, t: +(n + d).toFixed(3), x: 3.2, y: 0 });
        if (R() < 0.6) brow(L, n + d + 0.3, -5, 0.9);
      }
      n += d + 4.5 + R() * 4;
    }
    gaze.push({ who: L, t: +(t.e + 0.1).toFixed(3), x: 0, y: 0 });
  });
  gaze.sort((a, b) => a.t - b.t); brows.sort((a, b) => a.t - b.t);
  return { brows, gaze, moods };
}
