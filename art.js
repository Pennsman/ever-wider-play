// Ever Wider: everything painted on canvas. World units: one hex has radius S.
const S = 40, TAU = Math.PI * 2;
const PX = (q, r) => [S * HX(q, r), S * HY(q, r)];
const pxk = k => PX(...UK(k));
const pixHex = (x, y) => { // world point to hex key
  const q = (Math.sqrt(3) / 3 * x - y / 3) / S, r = 2 / 3 * y / S, s = -q - r; let a = Math.round(q), b = Math.round(r), c = Math.round(s);
  const da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s); if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c; return K(a, b);
};
const CORN = [0, 1, 2, 3, 4, 5].map(i => { const a = TAU * (i / 6) - TAU / 12; return [Math.cos(a), Math.sin(a)]; });
// Edge i (corner i to i+1) faces DIRS[i]: E, SE, SW, W, NW, NE
function seeded(k, n = 0) { let h = 2166136261 ^ n; for (const c of k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
const shCache = {};
function shade(hex, v) { // v>0 lighter, v<0 darker
  const id = hex + v.toFixed(2); if (shCache[id]) return shCache[id];
  if (hex[0] !== '#') return shCache[id] = shade(toHex(hex), v);
  const n = parseInt(hex.slice(1), 16), t = v > 0 ? 255 : 0, a = Math.abs(v), f = c => Math.round(c + (t - c) * a);
  return shCache[id] = `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
const alpha = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function hexPath(c, x, y, s) { c.beginPath(); CORN.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); c.closePath(); }
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.closePath(); c.fill(); };
const ell = (c, col, x, y, a, b = a) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.stroke(); };
const SHD = 'rgba(12,20,30,.24)';
// While the main map is being painted, LIVE collects what should move (life.js draws it every frame) and what people can walk behind.
let LIVE = null;

// ---- Small things ----
function tree(c, x, y, s, P, kind, v) {
  ell(c, SHD, x + s * .35, y + s * .06, s * .5, s * .16);
  if (kind === 'pine') { c.fillStyle = P.trunk; c.fillRect(x - s * .06, y - s * .2, s * .12, s * .2); const col = shade(P.tree, v * .14); for (let i = 0; i < 3; i++) { const w = s * (.42 - i * .1), t = y - s * (.15 + i * .3); poly(c, col, x - w, t, x, t - s * .52, x + w, t); poly(c, 'rgba(0,0,0,.16)', x, t - s * .52, x + w, t, x + w * .1, t); } }
  else if (kind === 'cypress') { c.fillStyle = P.trunk; c.fillRect(x - s * .05, y - s * .2, s * .1, s * .2); ell(c, shade(P.tree, v * .12), x, y - s * .68, s * .2, s * .56); ell(c, 'rgba(255,255,255,.13)', x - s * .06, y - s * .75, s * .08, s * .4); }
  else { c.fillStyle = P.trunk; c.fillRect(x - s * .07, y - s * .35, s * .14, s * .35); const col = shade(P.tree2, v * .16 - .04); ell(c, col, x - s * .2, y - s * .5, s * .28); ell(c, col, x + s * .2, y - s * .5, s * .27); ell(c, shade(P.tree2, v * .16 + .05), x, y - s * .72, s * .33); ell(c, 'rgba(255,255,220,.2)', x - s * .1, y - s * .82, s * .15); }
}
function peak(c, x, y, w, h, P, snow) {
  ell(c, SHD, x + w * .2, y, w * .75, w * .13);
  poly(c, shade(P.rock, .14), x - w * .6, y, x - w * .3, y - h * .5, x, y - h, x + w * .1, y - h * .4, x + w * .02, y);
  poly(c, shade(P.rock, -.26), x + w * .02, y, x + w * .1, y - h * .4, x, y - h, x + w * .34, y - h * .42, x + w * .62, y);
  if (snow) { poly(c, '#fbfdfb', x - w * .17, y - h * .72, x, y - h, x + w * .16, y - h * .74, x + w * .07, y - h * .66, x, y - h * .74, x - w * .08, y - h * .64); }
}
function mound(c, x, y, w, h, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * .6, y - h * 1.3, x + w * .5, y - h * 1.35, x + w, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.moveTo(x + w * .05, y - h * .98); c.bezierCurveTo(x + w * .55, y - h * .95, x + w * .8, y - h * .5, x + w, y); c.lineTo(x + w * .2, y); c.bezierCurveTo(x + w * .45, y - h * .4, x + w * .3, y - h * .8, x + w * .05, y - h * .98); c.fill();
}
function house(c, x, y, w, h, roof, wall) {
  if (LIVE) { LIVE.solid(x, y, w * 1.1, h); LIVE.door(x, y); }
  poly(c, SHD, x + w * .5, y, x + w * .95, y - h * .15, x + w * .95, y - h * .5, x + w * .5, y - h * .6);
  c.fillStyle = wall; c.fillRect(x - w * .5, y - h * .55, w, h * .55);
  c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + w * .08, y - h * .55, w * .42, h * .55);
  poly(c, roof, x - w * .62, y - h * .5, x - w * .28, y - h * 1.08, x + w * .28, y - h * 1.08, x + w * .62, y - h * .5);
  poly(c, 'rgba(255,255,255,.18)', x - w * .62, y - h * .5, x - w * .28, y - h * 1.08, x + w * .02, y - h * 1.08, x - w * .16, y - h * .5);
  c.fillStyle = '#3b2a24'; c.fillRect(x - w * .1, y - h * .32, w * .2, h * .32);
}
function hut(c, x, y, s, P) {
  if (LIVE) { LIVE.solid(x, y, s * .85, s * .75); LIVE.door(x, y); }
  ell(c, SHD, x + s * .3, y, s * .6, s * .17); c.fillStyle = P.wall; c.fillRect(x - s * .36, y - s * .34, s * .72, s * .34); ell(c, P.wall, x, y, s * .36, s * .1);
  c.fillStyle = '#3b2a24'; c.fillRect(x - s * .1, y - s * .28, s * .2, s * .3);
  c.fillStyle = P.roof; c.beginPath(); c.moveTo(x - s * .54, y - s * .28); c.quadraticCurveTo(x - s * .16, y - s * .6, x, y - s * .98); c.quadraticCurveTo(x + s * .16, y - s * .6, x + s * .54, y - s * .28); c.quadraticCurveTo(x, y - s * .14, x - s * .54, y - s * .28); c.fill();
  c.fillStyle = 'rgba(255,240,200,.22)'; c.beginPath(); c.moveTo(x - s * .54, y - s * .28); c.quadraticCurveTo(x - s * .16, y - s * .6, x, y - s * .98); c.quadraticCurveTo(x - s * .06, y - s * .5, x - s * .16, y - s * .22); c.fill();
}
function tower(c, x, y, w, h, col, cap) {
  if (LIVE) LIVE.solid(x, y, w, h);
  poly(c, SHD, x + w * .5, y, x + w * 1.1, y - h * .1, x + w * 1.1, y - h * .45, x + w * .5, y - h * .55);
  c.fillStyle = col; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + w * .08, y - h, w * .42, h); c.fillStyle = 'rgba(30,20,30,.75)'; c.fillRect(x - w * .1, y - h * .72, w * .16, h * .16);
  if (cap) { poly(c, cap, x - w * .68, y - h, x, y - h - w * 1.25, x + w * .68, y - h); poly(c, 'rgba(0,0,0,.2)', x, y - h - w * 1.25, x + w * .68, y - h, x + w * .12, y - h); }
  else { c.fillStyle = col; for (let i = -1; i < 2; i++) c.fillRect(x + i * w * .38 - w * .13, y - h - w * .22, w * .26, w * .24); }
}
const flag = (c, x, y, h, col) => { line(c, '#3a2c26', 1.3, x, y, x, y - h); if (LIVE) return LIVE.flags.push([x, y, h, col]); poly(c, col, x, y - h, x + h * .5, y - h * .82, x, y - h * .62); };
const smoke = (c, x, y, s, col = 'rgba(255,255,255,.38)') => { if (LIVE) return LIVE.smoke.push([x, y, s]); ell(c, col, x, y, s * .8); ell(c, col, x + s * .9, y - s * 1.3, s); ell(c, col, x + s * 2.3, y - s * 2.5, s * 1.25); };
function field(c, x, y, w, h, col, sk = .5) {
  c.save(); c.beginPath(); c.moveTo(x - w / 2 - h * sk / 2, y + h / 2); c.lineTo(x + w / 2 - h * sk / 2, y + h / 2); c.lineTo(x + w / 2 + h * sk / 2, y - h / 2); c.lineTo(x - w / 2 + h * sk / 2, y - h / 2); c.closePath(); c.fillStyle = col; c.fill(); c.clip();
  for (let i = -w; i < w; i += 4) { line(c, 'rgba(70,45,10,.26)', 1.3, x + i - h * sk / 2, y + h / 2, x + i + h * sk / 2, y - h / 2); } c.restore();
}
function boat(c, x, y, s, col, hull = '#6b452c') {
  ell(c, 'rgba(255,255,255,.25)', x, y + s * .06, s * .75, s * .14);
  c.fillStyle = hull; c.beginPath(); c.moveTo(x - s * .6, y - s * .2); c.quadraticCurveTo(x, y + s * .3, x + s * .66, y - s * .28); c.lineTo(x + s * .5, y - s * .1); c.lineTo(x - s * .5, y - s * .1); c.fill(); c.fillRect(x - s * .5, y - s * .16, s, s * .12);
  line(c, '#3a2c26', s * .06, x, y - s * .1, x, y - s * 1.15); c.fillStyle = col; c.beginPath(); c.moveTo(x + s * .04, y - s * 1.1); c.quadraticCurveTo(x + s * .75, y - s * .7, x + s * .5, y - s * .24); c.lineTo(x + s * .04, y - s * .24); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x - s * .05, y - s * .98); c.quadraticCurveTo(x - s * .12, y - s * .5, x - s * .48, y - s * .24); c.lineTo(x - s * .05, y - s * .24); c.fill();
}

const sails = (c, X, Y, r) => { for (let i = 0; i < 4; i++) { const g = i * TAU / 4 + r, u = Math.cos(g), v = Math.sin(g); line(c, '#4a3326', 1.2, X, Y, X + u * 14, Y + v * 14); line(c, 'rgba(255,255,255,.8)', 3, X + u * 5, Y + v * 5, X + u * 13, Y + v * 13); } };
const blaze = (c, x, y, s) => { if (LIVE) return LIVE.fires.push([x, y, s]); poly(c, '#ff8c3a', x - s * .33, y, x, y - s, x + s * .33, y); poly(c, '#ffd86a', x - s * .16, y, x, y - s * .55, x + s * .16, y); };
// ---- Buildings: five callings across four ages ----
function building(c, x, y, a, cell, P, R) {
  const f = cell.b, n = cell.tier || 1, st = cell.own === 'p' ? P.acc : '#8a8a92', stone = ['#a99c86', '#c9a477', '#aeb4bd', '#e9dcc0'][a], wood = '#8a5d38';
  const homes = (list, s) => list.slice(0, n * 2 + (a > 1 ? 1 : 0)).forEach(([u, v]) => a === 0 ? hut(c, x + u, y + v, s * 1.35, P) : house(c, x + u, y + v, s, s * 1.05, R() < .25 ? shade(P.roof, .16) : P.roof, P.wall));
  if (cell.whole) { c.save(); c.globalAlpha = .5; ell(c, shade(P.dry, .1), x, y + 3, 30, 24); c.restore(); }
  if (f === 'g') {


    if (a === 0) hut(c, x + 14, y + 16, 17 + n, P);
    else if (a === 1) { for (let i = 0; i < n; i++) { const X = x + 16 - i * 13, Y = y + 17 - i * 2; ell(c, P.wall, X, Y - 1, 6, 3); c.fillStyle = P.wall; c.fillRect(X - 6, Y - 13, 12, 12); ell(c, P.roof, X, Y - 13, 7.5, 5); } }
    else { house(c, x - 12, y + 18, 14, 13, P.roof, P.wall); const X = x + 13, Y = y + 18; poly(c, P.wall, X - 6, Y, X - 4, Y - 20, X + 4, Y - 20, X + 6, Y); poly(c, P.roof, X - 6, Y - 20, X, Y - 28, X + 6, Y - 20); if (LIVE) { LIVE.solid(X, Y, 11, 26); LIVE.door(X, Y); LIVE.sails.push([X, Y - 19]); } else sails(c, X, Y - 19, .5); if (n > 2) house(c, x + 1, y - 8, 12, 12, P.roof, P.wall); }
  } else if (f === 'm') {
    if (a === 0) { homes([[-14, 2], [14, -6], [0, -12]], 13); ell(c, '#7c6a58', x + 8, y + 12, 10, 5); ell(c, '#ff9b3d', x + 8, y + 11, 4, 2.4); for (let i = 0; i < 3 + n; i++) poly(c, '#4a4f55', x - 12 + i * 4, y + 17, x - 10 + i * 4, y + 10, x - 8 + i * 4, y + 17); smoke(c, x + 9, y + 2, 2.6); }
    else if (a === 1) { homes([[-17, -5], [17, -6], [-14, 18]], 13); ell(c, SHD, x + 6, y + 10, 16, 5); c.fillStyle = '#a5673f'; c.beginPath(); c.moveTo(x - 11, y + 9); c.quadraticCurveTo(x - 9, y - 12, x + 1, y - 12); c.quadraticCurveTo(x + 11, y - 12, x + 13, y + 9); c.fill(); ell(c, '#ffb14a', x + 1, y + 5, 5, 4.5); tower(c, x + 9, y - 2, 6, 18, '#8f5637'); smoke(c, x + 9, y - 25, 3.4); }
    else if (a === 2) { homes([[-18, -6], [0, -10], [18, -5], [-19, 13], [18, 15], [0, 18], [8, 4]], 14); tower(c, x + 6, y + 4, 6, 22, '#7d7680'); smoke(c, x + 6, y - 22, 3.2); }
    else { [[-15, 4], [6, 10], [10, -8]].slice(0, n + 1).forEach(([u, v]) => { if (LIVE) { LIVE.solid(x + u + 1, y + v + 1, 24, 17); LIVE.door(x + u - 2, y + v + 2); } c.fillStyle = '#c4705a'; c.fillRect(x + u - 11, y + v - 11, 24, 12); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + u + 3, y + v - 11, 10, 12); for (let i = 0; i < 3; i++) poly(c, '#7d4a45', x + u - 11 + i * 8, y + v - 11, x + u - 11 + i * 8, y + v - 17, x + u - 3 + i * 8, y + v - 11); c.fillStyle = '#ffe6a0'; for (let i = 0; i < 4; i++) c.fillRect(x + u - 8 + i * 5, y + v - 7, 2.6, 3); tower(c, x + u - 7, y + v - 13, 4.4, 17, '#a4574a'); smoke(c, x + u - 7, y + v - 34, 3); }); }
  } else if (f === 't') {
    const wat = cell.t === 'water', aw = (X, Y, s, col) => { c.fillStyle = P.wall; c.fillRect(X - s * .45, Y - s * .5, s * .9, s * .5); for (let i = 0; i < 4; i++) poly(c, i % 2 ? '#fff4dc' : col, X - s * .6 + i * s * .3, Y - s * .42, X - s * .42 + i * s * .22, Y - s * .9, X - s * .2 + i * s * .22, Y - s * .9, X - s * .3 + i * s * .3, Y - s * .42); };
    const cs = ['#d6455d', '#35b0a7', '#e3a33a', '#7b6ad0'];
    if (wat || a === 3) { const q = '#a37a4e'; poly(c, shade(q, -.25), x - 28, y + 9, x + 14, y + 9, x + 14, y + 13, x - 28, y + 13); poly(c, q, x - 26, y + 1, x + 16, y + 1, x + 14, y + 9, x - 28, y + 9); for (let i = 0; i < n + 1; i++) (a === 3 ? house : aw)(c, x - 19 + i * 13, y + 4, 12, a === 3 ? 13 : cs[i], P.roof, P.wall); boat(c, x + 17, y + 22, 16 + a, cs[1]); if (n > 1) boat(c, x - 14, y + 26, 14 + a, cs[0]); if (n > 2) boat(c, x + 20, y - 12, 13, cs[2]); }
    else if (a === 0) { [[-10, 2], [11, -4], [2, 16]].slice(0, n + 1).forEach(([u, v], i) => { ell(c, SHD, x + u + 3, y + v, 11, 3.5); line(c, wood, 1.7, x + u - 9, y + v, x + u - 9, y + v - 14); line(c, wood, 1.7, x + u + 9, y + v, x + u + 9, y + v - 14); poly(c, cs[i], x + u - 12, y + v - 13, x + u - 8, y + v - 19, x + u + 10, y + v - 19, x + u + 12, y + v - 13); ell(c, '#c98d3a', x + u - 3, y + v - 2, 3.4, 3); ell(c, '#b0623f', x + u + 4, y + v - 2, 3, 3.6); }); }
    else { homes([[-19, -9], [19, -9], [0, -15]], 13); [[-13, 6], [5, 2], [15, 15], [-5, 19]].slice(0, n + 1).forEach(([u, v], i) => aw(x + u, y + v, 16, cs[i])); }
  } else if (f === 'w') {
    const hd = cell.chief; // walls belong to the whole group (see blend.js); this is what stands inside them
    if (a === 0) { if (hd) { hut(c, x - 5, y + 6, 22, P); if (n > 1) hut(c, x + 14, y + 9, 15, P); flag(c, x + 8, y + 1, 27, st); } else { hut(c, x - 9, y + 2, 15, P); hut(c, x + 9, y + 11, 15, P); if (n > 1) hut(c, x + 8, y - 6, 14, P); } }
    else if (a === 3) { house(c, x - 7, y + 4, 13, 12, P.roof, P.wall); house(c, x + 8, y + 8, 12, 11, P.roof, P.wall); if (n > 1) house(c, x - 5, y + 14, 12, 10, P.roof, P.wall); if (hd) flag(c, x + 1, y + 1, 26, st); }
    else if (hd) { const h = (a === 1 ? 20 : 25) + n * 2; if (n > 1) house(c, x - 14, y + 8, 12, 12, P.roof, P.wall); tower(c, x + 7, y + 7, 9, h * .72, stone, a === 2 ? P.roof : 0); tower(c, x, y + 9, 14, h, stone, a === 2 ? P.roof : 0); flag(c, x, y - h + 6 - (a === 2 ? 15 : 0), 15, st); }
    else { house(c, x - 9, y + 1, 13, 12, P.roof, P.wall); house(c, x + 9, y + 7, 13, 12, P.roof, P.wall); if (n > 1) tower(c, x - 2, y + 13, 8, 17, stone, a === 2 ? P.roof : 0); }
  } else if (f === 'l') {
    if (a === 0) { if (cell.chief) { ell(c, '#6b4a32', x, y + 5, 8, 4); blaze(c, x, y + 5, 15); } else { poly(c, '#aaa594', x - 5, y + 7, x - 3.5, y - 13, x + 3, y - 15, x + 5, y + 7); poly(c, 'rgba(0,0,0,.2)', x + 1, y + 7, x + 1, y - 14.5, x + 3, y - 15, x + 5, y + 7); line(c, '#8a4a2c', 1.5, x - 2, y - 7, x + 1, y - 9, x + 2, y - 5, x - 2, y - 2); } }
    else if (a === 1) { if (LIVE) { LIVE.solid(x, y + 17, 46, 9); LIVE.solid(x, y + 8, 34, 9); LIVE.solid(x, y - 1, 22, 20); LIVE.door(x, y + 18); } ell(c, SHD, x + 5, y + 17, 27, 6); for (let i = 0; i < 3 + (n > 1); i++) { const w = 25 - i * 6, Y = y + 17 - i * 9; poly(c, shade(stone, .1), x - w, Y, x - w + 2, Y - 9, x + w - 2, Y - 9, x + w, Y); poly(c, 'rgba(0,0,0,.16)', x + w * .3, Y, x + w * .3, Y - 9, x + w - 2, Y - 9, x + w, Y); } poly(c, '#e9c98d', x - 4, y + 17, x - 2.5, y - 10, x + 2.5, y - 10, x + 4, y + 17); const T = y - 10 - (n > 1 ? 9 : 0); c.fillStyle = '#fff1d2'; for (let i = -1; i < 2; i++) c.fillRect(x + i * 5 - 1.4, T - 9, 2.8, 9); poly(c, P.roof, x - 10, T - 9, x, T - 16, x + 10, T - 9); if (n > 2) ell(c, P.acc, x, T - 19, 3); }
    else if (a === 2) { homes([[-20, -5], [20, -6], [-19, 16]].slice(0, n), 12); const w = '#e6e2d8'; house(c, x + 5, y + 15, 28, 24, '#4d6d8f', w); tower(c, x - 12, y + 15, 11, 31, w, '#4d6d8f'); if (n > 1) tower(c, x + 18, y + 15, 9, 24, w, '#4d6d8f'); ell(c, '#ffd36b', x + 4, y + 3, 3.6); ell(c, '#d6455d', x + 4, y + 3, 1.8); line(c, '#ffd36b', 1.4, x - 12, y - 30, x - 12, y - 37); line(c, '#ffd36b', 1.4, x - 14.5, y - 34, x - 9.5, y - 34); }
    else { if (LIVE) { LIVE.solid(x, y + 15, 50, 16); LIVE.solid(x, y + 15, 20, 38); LIVE.door(x, y + 16); } ell(c, SHD, x + 4, y + 15, 28, 6); c.fillStyle = '#fff6e2'; c.fillRect(x - 25, y, 50, 15); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 8, y, 17, 15); c.fillStyle = '#8a7b70'; for (let i = 0; i < 9; i++) c.fillRect(x - 22 + i * 5.3, y + 4, 2, 9); poly(c, '#fff6e2', x - 12, y, x, y - 8, x + 12, y); c.fillStyle = '#f3e6c8'; c.fillRect(x - 9, y - 14, 18, 9); c.fillStyle = '#3f9d8c'; c.beginPath(); c.arc(x, y - 13, 10, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(x - 3, y - 14, 5, Math.PI, 0); c.fill(); line(c, '#ffd24a', 1.6, x, y - 23, x, y - 30); if (n > 1) { tower(c, x - 22, y + 15, 7, 24, '#fff6e2', '#3f9d8c'); tower(c, x + 22, y + 15, 7, 24, '#fff6e2', '#3f9d8c'); } }
  } else if (f === 'town') {
    const L = [[-20, -9], [-6, -14], [9, -12], [21, -5], [-23, 5], [21, 10], [-14, 16], [2, 19], [15, 21]].slice(0, 5 + n * 2 - (a ? 0 : 2));
    L.sort((p, q) => p[1] - q[1]).forEach(([u, v], i) => a === 0 ? hut(c, x + u, y + v, 16, P) : house(c, x + u, y + v, 11, 11 + (i % 3) * 2, i % 3 === 1 ? shade(P.roof, .2) : P.roof, P.wall));
    if (a === 0) { ell(c, '#ff9b3d', x + 1, y + 5, 4, 2.5); smoke(c, x + 2, y, 2.4); } else { tower(c, x, y + 8, 9, 20 + a * 3, stone, a > 1 ? P.roof : 0); flag(c, x, y - 12 - a * 3 - (a > 1 ? 11 : 0), 13, cell.col || st); }
  } else if (f === 'seat') {
    if (a === 0) { ell(c, '#c4ab74', x, y + 5, 29, 19); hut(c, x - 15, y - 4, 24, P); if (n > 1) hut(c, x + 16, y - 6, 21, P); if (n > 2) { hut(c, x + 1, y - 13, 19, P); hut(c, x - 19, y + 13, 19, P); } house(c, x + 15, y + 15, 25, 18, P.roof, P.wall); ell(c, '#6b4a32', x - 3, y + 15, 7, 3.5); blaze(c, x - 3, y + 15, 15); }
    else {
      const w = stone, wl = shade(P.rock, .3); ell(c, SHD, x + 5, y + 10, 34, 22); poly(c, wl, x - 31, y - 6, x - 14, y - 19, x + 14, y - 19, x + 31, y - 6, x + 31, y + 2, x - 31, y + 2); ell(c, shade(P.dry, .05), x, y + 2, 28, 17);
      [[-17, -4], [-5, -9], [9, -8], [19, -2], [-20, 7], [19, 9], [-9, 14], [7, 15]].forEach(([u, v], i) => house(c, x + u, y + v, 11, 12, i % 3 === 1 ? shade(P.roof, .2) : P.roof, P.wall));
      if (a === 3) { c.fillStyle = '#fff6e2'; c.fillRect(x - 12, y - 9, 24, 14); c.fillStyle = '#f3e6c8'; c.fillRect(x - 8, y - 17, 16, 9); c.fillStyle = '#e0a92e'; c.beginPath(); c.arc(x, y - 16, 9, Math.PI, 0); c.fill(); flag(c, x, y - 24, 16, P.acc); }
      else { tower(c, x, y + 5, 15, 30, w, a === 2 ? P.roof : 0); tower(c, x - 9, y + 6, 7, 20, w, a === 2 ? P.roof : 0); flag(c, x, y - 27 - (a === 2 ? 17 : 0), 17, P.acc); }
      c.fillStyle = wl; c.beginPath(); c.moveTo(x - 31, y - 1); c.quadraticCurveTo(x - 24, y + 24, x, y + 25); c.quadraticCurveTo(x + 24, y + 24, x + 31, y - 1); c.lineTo(x + 31, y + 8); c.quadraticCurveTo(x + 22, y + 33, x, y + 33); c.quadraticCurveTo(x - 22, y + 33, x - 31, y + 8); c.fill();
      c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.moveTo(x + 8, y + 24.5); c.quadraticCurveTo(x + 26, y + 20, x + 31, y - 1); c.lineTo(x + 31, y + 8); c.quadraticCurveTo(x + 24, y + 30, x + 8, y + 32.6); c.fill();
      tower(c, x - 30, y + 8, 9, 17, w, a === 2 ? P.roof : 0); tower(c, x + 30, y + 8, 9, 17, w, a === 2 ? P.roof : 0); c.fillStyle = '#3b2a24'; c.beginPath(); c.arc(x, y + 30, 4.6, Math.PI, 0); c.rect(x - 4.6, y + 30, 9.2, 3); c.fill();
    }
  }
}
function landmark(c, x, y, i, P, lv) {
  const g = '#ffe08a';
  if (i === 'rock') { poly(c, '#3e4650', x - 14, y + 7, x - 9, y - 9, x - 2, y - 13, x + 3, y + 7); poly(c, '#2c323a', x + 1, y + 7, x + 4, y - 6, x + 11, y - 9, x + 15, y + 7); poly(c, '#8fa3b0', x - 9, y - 9, x - 2, y - 13, x - 5, y - 1); }
  else if (i === 'spring') { ell(c, '#d8d2c0', x, y + 3, 16, 9); ell(c, '#57c4cf', x, y + 3, 12, 6); ell(c, 'rgba(255,255,255,.6)', x - 4, y + 1, 4, 1.6); smoke(c, x + 1, y - 5, 2.4, 'rgba(255,255,255,.5)'); }
  else if (i === 'cave') { mound(c, x, y + 9, 19, 19, P.rock); c.fillStyle = '#231c22'; c.beginPath(); c.ellipse(x - 1, y + 9, 8, 13, 0, Math.PI, 0); c.fill(); ell(c, '#d6603c', x + 11, y, 1.8); ell(c, '#d6603c', x + 9, y - 4, 1.4); }
  else if (i === 'grain') { for (let j = 0; j < 9; j++) { const X = x - 13 + j * 3.3; line(c, '#c79a2c', 1.4, X, y + 9, X + 2, y - 7); ell(c, '#efc651', X + 2.4, y - 9, 1.9, 4); } }
  else if (i === 'tree') { tree(c, x, y + 11, 32, P, 'round', .5); ell(c, g, x - 5, y - 9, 2); ell(c, g, x + 6, y - 12, 1.8); }
  else if (i === 'bones') { c.lineCap = 'round'; for (let j = 0; j < 5; j++) { c.strokeStyle = '#fbf5e4'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 13 + j * 6, y + 8); c.quadraticCurveTo(x - 20 + j * 6, y - 9, x - 8 + j * 6, y - 14 + Math.abs(j - 2)); c.stroke(); } c.lineCap = 'butt'; }
  else if (i === 'view') { peak(c, x, y + 10, 28, 24, P, 0); flag(c, x, y - 13, 13, '#d6455d'); }
  else if (i === 'den') { mound(c, x, y + 9, 20, 15, '#5a4f52'); ell(c, '#1d171c', x, y + 6, 8, 5); ell(c, '#ffcf3a', x - 3, y + 5, 1.5); ell(c, '#ffcf3a', x + 3, y + 5, 1.5); }
  else if (i === 'stones') { [[-13, 13], [-5, 17], [4, 17], [12, 13]].forEach(([u, h]) => { poly(c, '#b9b6ad', x + u - 3, y + 8, x + u - 2, y + 8 - h, x + u + 2, y + 7 - h, x + u + 3, y + 8); poly(c, 'rgba(0,0,0,.22)', x + u + .6, y + 8, x + u + .8, y + 8 - h, x + u + 2, y + 7 - h, x + u + 3, y + 8); }); }
  else if (i === 'herd') { [[-9, 4], [6, -2], [8, 9]].forEach(([u, v]) => { const X = x + u, Y = y + v; ell(c, '#7a4a2c', X, Y - 6, 7, 3.6); poly(c, '#7a4a2c', X + 5, Y - 8, X + 9, Y - 14, X + 12, Y - 12, X + 8, Y - 5); for (const l of [-5, -2, 3, 5]) line(c, '#5a3420', 1.5, X + l, Y - 4, X + l, Y + 1); }); }
  else if (i === 'salt') { [[-9, 6, 8], [5, 8, 9], [0, 0, 6]].forEach(([u, v, s]) => { poly(c, '#fdfdfb', x + u - s, y + v, x + u, y + v - s * 1.1, x + u + s, y + v); poly(c, '#c9d6dc', x + u, y + v - s * 1.1, x + u + s, y + v, x + u + s * .2, y + v); }); }
  else if (i === 'ruin') { c.fillStyle = '#d9cfb8'; [[-12, 16], [-4, 21], [5, 11], [12, 18]].forEach(([u, h]) => { c.fillRect(x + u - 2, y + 8 - h, 4.4, h); c.fillRect(x + u - 3.2, y + 7 - h, 6.8, 2.6); }); c.fillRect(x - 15, y - 15, 14, 3); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x - 17, y + 8, 34, 2.5); }
  if (lv > 1) { for (let j = 0; j < Math.min(3, lv - 1); j++) ell(c, g, x - 5 * (lv - 2) / 2 + j * 5, y + 14, 1.8); }
}

// ---- The map ----
function landmark2(c, x, y, e, P) { const on = LIVE; LIVE = null; c.save(); c.translate(x - 25, y - 14); c.scale(.55, .55); landmark(c, 0, 0, e.mark.i, P, 1); c.restore(); LIVE = on; }

// The unknown has no edge either: one tile of it, repeated forever.
const FOG = {}, FT = 1200;
function fogTile(a) {
  const id = LOOK + a; if (FOG[id]) return FOG[id]; const cv = document.createElement('canvas'); cv.width = cv.height = FT; const c = cv.getContext('2d'), P = palOf(a), r = seeded('fog' + id); c.fillStyle = P.fog; c.fillRect(0, 0, FT, FT);
  LK().fog(c, a, P, r, f => { for (const u of [-FT, 0, FT]) for (const v of [-FT, 0, FT]) { c.save(); c.translate(u, v); f(); c.restore(); } });
  return FOG[id] = cv;
}
function drawFog(c, a, x = 0, y = 0, r = 6000) { c.fillStyle = c.createPattern(fogTile(a), 'repeat'); c.fillRect(x - r, y - r, r * 2, r * 2); }
// What each space looks like, as a string. Joined works share a fate: change one and the whole group is redrawn.
function looksLike(M, keys) {
  const s = {}, C = M.cells, near = M.lost ? nearLand(M) : null; for (const k of keys) { const e = C[k]; s[k] = e.seen ? [e.t, e.b, e.tier, e.own, e.ruin ? 1 : 0, e.mark ? e.mark.i + (e.mark.lv || '') : '', e.site ? 1 : 0, e.proj ? 'p' + e.proj.i + '.' + e.proj.paid + (working(M, e) ? '!' : '') : '', e.relic ? 'r' + e.relic.i : '', near && isFar(M, k, near) ? 1 : 0].join() : ''; }
  for (const o of [M.trail, M.road]) for (const e in o || {}) { const [a, b] = e.split('|'), v = '/' + e + o[e]; if (s[a]) s[a] += v; if (s[b]) s[b] += v; }
  for (const g of comps(keys, k => C[k].seen ? bgroup(C[k]) : null)) if (g.cells.length > 1) { const v = '#' + g.cells.map(k => k + C[k].tier).sort().join(';'); for (const k of g.cells) s[k] += v; }
  return s;
}
// Render a whole age to an offscreen canvas. Its centre is the world origin. Given the last one, only what changed is repainted.
function bake(M, ss, bg = true, last, alive) {
  let X = Math.sqrt(3) * (M.R + .5), Y = 1.5 * (M.R + .5); for (const k in M.cells) if (M.cells[k].seen) { const e = M.cells[k]; X = Math.max(X, Math.abs(HX(e.q, e.r)) + 1.8); Y = Math.max(Y, Math.abs(HY(e.q, e.r)) + 1.8); }
  X = Math.ceil(X / 4) * 4; Y = Math.ceil(Y / 4) * 4; const W = Math.ceil(S * X * 2 + 260), H = Math.ceil(S * Y * 2 + 280); ss = Math.min(ss, Math.sqrt(16e6 / W / H)); const keys = Object.keys(M.cells), sig = looksLike(M, keys), all = [LOOK, M.age, M.stage, M.res && isWinter(M), W, H, alive].join();
  let cv, c, part = null;
  if (last && last.all === all) { part = keys.filter(k => sig[k] !== last.sig[k]); if (!part.length) return Object.assign(last, { sig }); cv = last.cv; } else { cv = document.createElement('canvas'); cv.width = W * ss; cv.height = H * ss; }
  c = cv.getContext('2d'); c.save();
  if (part) { const r = S * 3.4, f = v => Math.floor(v * ss); c.beginPath(); for (const k of part) { const [x, y] = pxk(k), a = f(x - r + W / 2), b = f(y - r + H / 2); c.rect(a, b, f(x + r + W / 2) - a, f(y + r + H / 2) - b); } c.clip(); c.clearRect(0, 0, cv.width, cv.height); }
  c.scale(ss, ss); c.translate(W / 2, H / 2); LIVE = alive ? liveLayer(W, H) : null; paint(c, M, keys); const live = LIVE; LIVE = null;
  if (bg && M.lost) { const near = nearLand(M); for (const k of keys) if (M.cells[k].seen && isFar(M, k, near)) { const [x, y] = pxk(k); hexPath(c, x, y, S + .6); c.fillStyle = 'rgba(34,26,66,.3)'; c.fill(); } }
  if (bg) LK().veil(c, M.age, palOf(M.age), keys.filter(k => !M.cells[k].seen && nbs(k).some(n => M.cells[n] && M.cells[n].seen)));
  c.restore(); return { cv, W, H, ss, sig, all, live };
}
// A small picture of a few cells, fitted into a canvas element
function vignette(el, M, keys, zoom = 1, o = {}) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = el.clientWidth || 260, h = el.clientHeight || 150; el.width = w * dpr; el.height = h * dpr; const c = el.getContext('2d'), P = palOf(M.age); c.fillStyle = P.fog2; c.fillRect(0, 0, el.width, el.height);
  const [x, y] = pxk(keys[0]), z = zoom * Math.min(w / (S * 4.6), h / (S * 4.4)); c.setTransform(dpr * z, 0, 0, dpr * z, dpr * w / 2, dpr * h / 2); c.translate(-x, -y); paint(c, M, keys, o); return { x, y, z, w, h };
}

// ---- People ----
const SKIN = ['#e8b98f', '#b97a50', '#8a5636', '#d79c6c'];
function person(c, x, y, s, col, id, war) {
  const sk = SKIN[id % 4], hr = ['#3a2620', '#6e4528', '#1f1a1c', '#a8622e'][(id * 3) % 4];
  poly(c, col, x - s * .28, y, x - s * .15, y - s * .56, x + s * .15, y - s * .56, x + s * .28, y); poly(c, 'rgba(0,0,0,.2)', x + s * .03, y, x + s * .03, y - s * .56, x + s * .15, y - s * .56, x + s * .28, y);
  ell(c, hr, x, y - s * .76, s * .21, s * .22); ell(c, sk, x + s * .03, y - s * .71, s * .155, s * .17);
  if (war) { line(c, '#5a3b22', s * .05, x + s * .33, y + s * .02, x + s * .33, y - s * 1.1); poly(c, '#e3e8ec', x + s * .26, y - s * 1.06, x + s * .33, y - s * 1.28, x + s * .4, y - s * 1.06); ell(c, '#d8b24a', x - s * .22, y - s * .3, s * .16, s * .2); ell(c, '#8d3b2f', x - s * .22, y - s * .3, s * .09, s * .12); }
  else line(c, '#5a3b22', s * .055, x + s * .3, y, x + s * .26, y - s * .82);
}
function drawParty(c, p, x, y, a, water, t, sel, col) {
  const bob = sel ? Math.abs(Math.sin(t / 260)) * 3 : 0; ell(c, 'rgba(0,0,0,.32)', x, y + 10, 14, 5);
  if (sel) { c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(x, y + 10, 18 + Math.sin(t / 260) * 1.5, 7.5, 0, 0, TAU); c.stroke(); }
  y -= bob; const war = p.kind === 'war';
  const U = p.u !== undefined && CARDS[p.u].l;
  if (water) { boat(c, x, y + 12 + Math.sin(t / 500 + p.id) * 1.2, 24 + a * 1.5, U ? U.col : war ? '#d6455d' : col); if (U) flag(c, x - 14, y + 7, 24, col); }
  else if (U) corpsArt(c, U, x, y, a, t, col, p.id);
  else if (a === 0) person(c, x, y + 10, 27, war ? '#a8473a' : p.id % 2 ? '#3f7fa8' : '#d98a3a', p.id, war);
  else { const s = 19; person(c, x - 8, y + 7, s, war ? '#8d2f3a' : '#e0913a', p.id + 1, war); person(c, x + 8, y + 7, s, war ? '#8d2f3a' : '#3f7fa8', p.id + 2, war); person(c, x, y + 11, s + 2, war ? '#b33b47' : col, p.id, war); flag(c, x - 13, y + 8, 30, col); }
  if (p.way) { c.strokeStyle = '#c9b8ff'; c.lineWidth = 2; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(x, y + 10 + bob, 20, 8, 0, 0, TAU); c.stroke(); c.setLineDash([]); ell(c, '#2b2150', x - 15, y - 17, 7.4); c.save(); c.translate(x - 15, y - 17); c.rotate(.7 + Math.sin(t / 420) * .9); poly(c, '#ff7a8c', -2, 0, 0, -6, 2, 0); poly(c, '#fff', -2, 0, 0, 6, 2, 0); c.restore(); }
  const hm = maxHp(p); for (let i = 0; i < hm && p.hp < hm; i++) ell(c, i < p.hp ? '#ff6b62' : 'rgba(0,0,0,.45)', x - (hm - 1) * 3 + i * 6, y + 19, 2.3);
  if (p.mv > 0) { ell(c, 'rgba(0,0,0,.4)', x + 14, y - 16, 4.6); ell(c, '#fff', x + 14, y - 16, 3.2); }
}
// Unique units: three of them under their own colours, drawn with the same hand as the people on the map
function corpsArt(c, U, x, y, a, t, col, id) {
  const pose = { bow: 'aim', sword: 'fight', axe: 'fight', hammer: 'work' }[U.it] || 'walk', f = pose === 'walk' ? 0 : pose === 'aim' ? .5 : .32;
  const one = (dx, dy, s, i, sit) => { c.save(); c.translate(x + dx, y + dy); if (U.cape) poly(c, shade(U.col, -.35), -s * .1, -s * .7, -s * .4, -s * .06, s * .06, -s * .1); figure(c, a, s, { col: i ? shade(U.col, -.14) : U.col, id: id + i, hat: U.hat, robe: U.robe }, sit ? 'sit' : pose, f, U.it); if (sit && U.it) line(c, '#5a3b22', 1.4, s * .2, -s * .1, s * .34, -s * 1.15); c.restore(); };
  const ride = (dx, dy, s, i) => { c.save(); c.translate(x + dx, y + dy); beast(c, a, s, 'horse', 0); c.restore(); one(dx - 1, dy - s * .52, s * .86, i, 1); };
  c.save(); c.lineJoin = c.lineCap = 'round'; flag(c, x - 15, y + 8, 32, col);
  if (U.ride === 'horse') { ride(-7, 3, 20, 1); ride(7, 11, 23, 0); }
  else if (U.ride) { const s = 22, ch = U.ride === 'chariot'; c.save(); c.translate(x - 7, y + 11); if (ch) { c.save(); c.translate(17, 0); beast(c, a, s, 'horse', 0); c.restore(); } cart(c, a, s, 0, ch ? '' : 'cover'); c.restore(); if (ch) one(-7, 1, 19, 0, 1); else { one(9, 6, 19, 1); one(14, 12, 21, 0); } }
  else { one(-8, 6, 20, 1); one(9, 6, 20, 2); one(1, 11, 23, 0); }
  c.restore();
}
function drawBand(c, b, x, y, a, water, t) {
  ell(c, 'rgba(0,0,0,.35)', x, y + 10, 15, 5); const j = Math.sin(t / 180) * 1.2;
  if (water) return boat(c, x, y + 12, 27, '#26262e', '#2e2226');
  if (a === 0 && b.own === 'wild') { [[-7, 4], [7, 9]].forEach(([u, v]) => { const X = x + u, Y = y + v + j; ell(c, '#4b4f58', X, Y - 5, 8.5, 4.2); poly(c, '#4b4f58', X + 5, Y - 7, X + 8, Y - 14, X + 11, Y - 10, X + 15, Y - 7, X + 9, Y - 4); poly(c, '#4b4f58', X - 7, Y - 7, X - 14, Y - 11, X - 8, Y - 4); for (const l of [-6, -3, 4, 6]) line(c, '#3a3d45', 1.8, X + l, Y - 3, X + l, Y + 2); ell(c, '#ffd23a', X + 9, Y - 9.5, 1); }); return; }
  person(c, x - 8, y + 7 + j, 19, shade(b.col, -.2), 1, 1); person(c, x + 8, y + 7 - j, 19, shade(b.col, -.2), 2, 1); person(c, x, y + 11, 22, b.col, 3, 1);
}

// Other peoples on the road, always over a disc of their own colour
function drawUnit(c, u, col, x, y, a, water, t) {
  ell(c, 'rgba(8,12,18,.5)', x, y + 10, 18, 7.5); ell(c, col, x, y + 10, 15.5, 6); const dk = shade(col, -.25), lt = shade(col, .2), j = Math.sin(t / 420 + u.id) * .8;
  if (water) { boat(c, x, y + 12 + j, u.kind === 'war' || u.kind === 'guard' ? 28 : 23, col); return; }
  if (u.kind === 'war') { person(c, x - 9, y + 7, 18, dk, u.id, 1); person(c, x + 9, y + 7, 18, dk, u.id + 1, 1); person(c, x, y + 11, 21, col, u.id + 2, 1); flag(c, x - 2, y - 8, 17, col); }
  else if (u.kind === 'guard') { person(c, x - 8, y + 9, 20, col, u.id, 1); person(c, x + 8, y + 9, 20, col, u.id + 1, 1); }
  else if (u.kind === 'scout') { person(c, x, y + 10 + j, 24, col, u.id); flag(c, x + 7, y + 8, 27, lt); }
  else if (u.kind === 'trade') { const X = x + 5, Y = y + 4; for (const l of [-7, -4, 4, 7]) line(c, '#5d4634', 2, X + l, Y, X + l, Y + 8); ell(c, '#8a6a4c', X, Y - 1, 10.5, 5); poly(c, '#8a6a4c', X + 7, Y - 2, X + 12, Y - 12, X + 18, Y - 9, X + 12, Y); ell(c, lt, X - 2, Y - 7, 6.5, 5); ell(c, '#e6c069', X - 5, Y - 4, 4, 3.4); person(c, x - 11, y + 11, 20, col, u.id); }
  else { if (a) { const X = x + 7, Y = y + 2; poly(c, '#7a5638', X - 10, Y, X + 11, Y, X + 9, Y + 6, X - 8, Y + 6); c.fillStyle = '#efe3c4'; c.beginPath(); c.ellipse(X, Y, 9.5, 10, 0, Math.PI, TAU); c.fill(); for (const l of [-6, 7]) { ell(c, '#3b2a1e', X + l, Y + 7, 3.8); ell(c, '#a88058', X + l, Y + 7, 1.8); } } else person(c, x + 8, y + 7, 19, lt, u.id + 1); person(c, x - 9, y + 9, 20, col, u.id); person(c, x - 1, y + 12, 13, dk, u.id + 2); }
}
function cairn(c, x, y) { ell(c, 'rgba(0,0,0,.35)', x, y + 10, 12, 4); [[0, 7, 10, 5], [-1, 1, 7.5, 4], [1, -4, 5.5, 3.2], [0, -8, 3.5, 2.4]].forEach(([u, v, w, h], i) => { ell(c, i % 2 ? '#a9a6b8' : '#8d8a9e', x + u, y + v, w, h); ell(c, 'rgba(255,255,255,.3)', x + u - 1, y + v - 1, w * .6, h * .4); }); }
