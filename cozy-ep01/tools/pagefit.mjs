// Paper pages ("place": "papier", no cast) that are never empty and never leave a lone small drawing in a corner.
//   1) pageWindows: the page opens when its first element appears (not at the start of the sentence). Back-to-back pages: the previous one stays until then.
//   2) pageFit: pages made only of simple elements (SIZE below) are framed like a camera: what is on the page now is centred and enlarged,
//      and the frame widens as the next elements arrive. Pages with kit beats (big self-contained drawings) keep their own layout.
// story "layout": "fixe" turns both off for one page.
const SAFE = { x: 960, right: 1730, y: 425, w: 1560, h: 660 }, MAX = 1.6, LEAD = 0.25, GROUP = 1;      // clear of the logo (top right) and the subtitle box
const isPaper = st => (st.place || 'papier') === 'papier' && !(st.cast || []).length && st.layout !== 'fixe';
const len = s => String(s ?? '').length;

// element → list of { x, y, w, h, at? } (centre + estimated size in px, same fonts as the css in story.mjs)
const SIZE = {
  title: b => [{ x: b.x ?? 960, y: b.y ?? 380, w: Math.max(600, len(b.text) * 50, len(b.sub) * 22), h: 170 + (b.sub ? 60 : 0) }],
  text: b => { const z = b.size ?? 64, w = len(b.text) * z * 0.56; return [{ x: b.x ?? 960, y: b.y ?? 400, w: Math.min(1500, w), h: z * 1.2 * Math.ceil(w / 1500) }]; },
  write: b => { const z = b.size ?? 80; return [{ x: b.x ?? 960, y: b.y ?? 400, w: len(b.text) * z * 0.42, h: z * 1.2 }]; },
  draw: b => { const z = b.size ?? 260; return [{ x: b.x ?? 960, y: b.y ?? 400, w: Math.max(z, len(b.label) * 20 + 50), h: z + (b.label ? 70 : 0) }]; },
  list: b => { const n = b.items.length, w = Math.max(len(b.title) * 27, ...b.items.map(i => len(i.text) * 23 + 62 + (i.icon ? 88 : 0))) + 96; return [{ x: b.x ?? 960, y: b.y ?? 380, w, h: 52 + (b.title ? 84 : 0) + n * 76 }]; },
  battery: b => [{ x: b.x ?? 1500, y: b.y ?? 300, w: Math.max(300, len(b.label) * 20), h: 215 }],
  stamp: b => [{ x: b.x ?? 960, y: b.y ?? 420, w: len(b.text) * 47 + 90, h: 170 }],
  note: b => [{ x: b.x ?? 1400, y: b.y ?? 300, w: Math.min(420, len(b.text) * 20 + 80), h: 80 + 46 * Math.ceil(len(b.text) / 17) }],
  icons: b => { const n = b.items.length, gap = Math.min(330, 1500 / n), ws = b.items.map(i => Math.max(214, len(i.label) * 18.5 + 44)), xs = [0];   // same placing as the "icons" beat
    for (let i = 1; i < n; i++) xs.push(xs[i - 1] + Math.max(gap, (ws[i - 1] + ws[i]) / 2 + 30)); const x0 = 960 - (xs[n - 1] + (ws[n - 1] - ws[0]) / 2) / 2;
    return b.items.map((it, i) => ({ x: x0 + xs[i], y: (b.y ?? 380) + (i % 2 ? -30 : 20), w: ws[i], h: 250, it, i })); },
  arrow: b => { const [x1, y1] = b.from, [x2, y2] = b.to; return [{ x: (x1 + x2) / 2, y: (y1 + y2) / 2, w: Math.abs(x2 - x1) + 60, h: Math.abs(y2 - y1) + 90 }]; },
  circle: b => [{ x: b.x, y: b.y - (b.label ? 35 : 0), w: (b.rx ?? 160) * 2 + 20, h: (b.ry ?? 90) * 2 + (b.label ? 80 : 20) }],
  underline: b => [{ x: b.x, y: b.y, w: b.width ?? 400, h: 24 }],
};
const itemT = (T, b, it, t, i) => (it.c !== undefined || it.w !== undefined ? T({ c: it.c ?? b.c, w: it.w }) : t + i * 0.45);
const firstT = (T, st) => Math.min(...(st.beats || []).filter(b => !['hide', 'zoom'].includes(b.do)).map(b => (b.do === 'icons' ? Math.min(...b.items.map((it, i) => itemT(T, b, it, T(b), i))) : T(b))));

// base = [{ s, e }] at the sentence limits; T(k, beat) = time of a beat
export function pageWindows(list, base, T) {
  const w = base.map(x => ({ ...x }));
  list.forEach((st, k) => {
    if (!isPaper(st) || !(st.beats || []).length) return;
    const s = Math.min(firstT(b => T(k, b), st) - LEAD, base[k].e - 1); if (!(s > base[k].s + 0.1)) return;
    w[k].s = +s.toFixed(3);
    const p = base.map((x, i) => [x, i]).filter(([x, i]) => i !== k && x.e <= base[k].s + 0.01).sort((a, b) => b[0].e - a[0].e)[0];
    if (p && base[k].s - p[0].e < 1.2) w[p[1]].e = w[k].s;          // no flash of the table between two pages
  });
  return w;
}

// → [{ t, d, s, x, y }] camera poses of the page content (transform-origin 0 0), or null when the page keeps its own layout
export function pageFit(st, T, IN, OUT) {
  if (!isPaper(st) || !(st.beats || []).length || !st.beats.every(b => b.do === 'hide' || SIZE[b.do])) return null;
  const el = [];
  st.beats.forEach(b => { if (b.do === 'hide') return; const t = T(b), end = b.until ? T(b.until) : Infinity;
    SIZE[b.do](b).forEach(r => el.push({ ...r, id: b.id, a: r.it ? itemT(T, b, r.it, t, r.i) : t, z: end })); });
  st.beats.filter(b => b.do === 'hide').forEach(h => { const t = T(h); el.forEach(e => { if (e.id && (h.ids || []).includes(e.id) && e.a < t) e.z = Math.min(e.z, t); }); });
  const times = [...new Set(el.flatMap(e => [e.a, e.z]))].filter(t => t < OUT - 0.4).sort((a, b) => a - b), poses = []; let last = -9;
  for (const t of times) {
    if (poses.length && t - last < GROUP) continue;                    // elements that come together share one move
    const on = el.filter(e => e.a <= t + GROUP && e.z > t + 0.05); if (!on.length) continue;
    const x1 = Math.min(...on.map(e => e.x - e.w / 2)), x2 = Math.max(...on.map(e => e.x + e.w / 2)), y1 = Math.min(...on.map(e => e.y - e.h / 2)), y2 = Math.max(...on.map(e => e.y + e.h / 2));
    const s = Math.min(MAX, SAFE.w / (x2 - x1), SAFE.h / (y2 - y1)), p = { s, x: Math.min(SAFE.x, SAFE.right - s * (x2 - x1) / 2) - s * (x1 + x2) / 2, y: SAFE.y - s * (y1 + y2) / 2 }, q = poses[poses.length - 1];
    if (q && Math.abs(p.s / q.s - 1) < 0.05 && Math.hypot(p.x - q.x, p.y - q.y) < 45) continue;   // not worth a move
    const d = q ? 0.6 : 0, at = q ? Math.max(q.t + q.d, t - 0.35) : IN; last = t;
    poses.push({ t: +at.toFixed(3), d, s: +s.toFixed(4), x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
  }
  return poses.length ? poses : null;
}
