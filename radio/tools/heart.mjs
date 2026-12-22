// A paper heart torn in 4 pieces with golden seams (kintsugi) — shared by the scene « cuisine » and the explainer board « coeur ».
// Drawn around 0,0 in a -60..60 box. Pieces carry class + data-dx/dy/r: where they lie while the heart is broken.
const HEART = 'M0 50 C-62 8 -58 -44 -26 -44 C-9 -44 0 -32 0 -22 C0 -32 9 -44 26 -44 C58 -44 62 8 0 50Z';
const CUT = ['-70,-60 0,-60 0,-22 -7,-6 -28,3 -70,-8', '0,-60 70,-60 70,2 28,-3 6,8 -7,-6 0,-22', '-70,-8 -28,3 -7,-6 6,8 -5,24 0,60 -70,60', '70,2 28,-3 6,8 -5,24 0,60 70,60'];
export const SHARD_OFF = [[-20, -12, -16], [22, -10, 14], [-18, 14, 12], [20, 16, -15]];   // top-left, top-right, bottom-left, bottom-right
const SEAMS = ['M0 -22 L-7 -6 L6 8 L-5 24 L0 49', 'M-7 -6 L-28 3 L-46 -6', 'M6 8 L28 -3 L45 1'];
// pre = prefix of the ids (pieces pre+0…3, seams pre+s0…2); scale(k) comes from the caller's <g>
export const heartSVG = (pre, cls = { shard: 'shard', seam: 'seamDraw' }, fill = '#d9604f') => `<defs>${CUT.map((p, i) => `<clipPath id="${pre}c${i}"><polygon points="${p}"/></clipPath>`).join('')}</defs>
 ${CUT.map((_, i) => `<g class="${cls.shard}" id="${pre}${i}" data-dx="${SHARD_OFF[i][0]}" data-dy="${SHARD_OFF[i][1]}" data-r="${SHARD_OFF[i][2]}" style="--dx:${SHARD_OFF[i][0]}px;--dy:${SHARD_OFF[i][1]}px;--r:${SHARD_OFF[i][2]}deg"><g clip-path="url(#${pre}c${i})"><path d="${HEART}" fill="${fill}" stroke="#3a2e28" stroke-width="3.5"/><path d="M-38 -22 C-36 -32 -28 -35 -20 -34" stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g></g>`).join('')}
 ${SEAMS.map((d, i) => `<path class="${cls.seam}" id="${pre}s${i}" pathLength="100" d="${d}" stroke="#f0b93c" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`;
