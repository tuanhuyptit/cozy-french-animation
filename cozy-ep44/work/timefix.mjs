// manual timing fixes after align.mjs (whisper merged repeated phrases). usage (in cozy-epNN/): node work/timefix.mjs
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync('assets/words.json', 'utf8'));
const T = [[696,270.46,270.62],[697,270.62,270.95],[698,270.95,271.05],[699,271.05,271.44],[700,271.95,272.3],[701,272.3,272.45],[702,272.45,272.9],[703,272.9,273.05],[704,273.05,273.6],[705,273.79,273.95],[706,273.95,274.15],[707,274.15,274.45],[708,274.74,275.05],[709,275.05,275.39],[710,275.65,275.8],[711,275.8,276.1],[712,276.1,276.2],[713,276.2,276.27],[714,276.27,276.38],[715,276.38,276.5],[716,276.75,277.56],
  [2469,1028.84,1028.98],[2470,1028.98,1029.6],[2471,1029.6,1029.7],[2472,1029.7,1030.04]];
const exp = { 696: 'la', 700: 'Perdre', 716: 'Voilà.', 2470: 'boulangerie,' };
for (const [i, t] of Object.entries(exp)) if (W[i].t !== t) throw new Error(`word ${i} is ${W[i].t}, expected ${t}`);
for (const [i, s, e] of T) { W[i].s = s; W[i].e = e; }
fs.writeFileSync('assets/words.json', JSON.stringify(W));
console.log('timefix', T.length);
