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
const SHD = 'rgba(40,30,88,.2)'; // the shadow of an upright thing: cool, and thrown to the lower right
// While the main map is being painted, LIVE collects what should move (life.js draws it every frame) and what people can walk behind.
let LIVE = null;

// ---- Small things ----
function tree(c, x, y, s, P, kind, v, a, bare) {
  if (LOOK === 'dio' && c.drawImage) return plantTree(c, x, y, s, P, kind, v, a, bare);
  ell(c, SHD, x + s * .35, y + s * .06, s * .5, s * .16);
  if (kind === 'pine') { c.fillStyle = P.trunk; c.fillRect(x - s * .06, y - s * .2, s * .12, s * .2); const col = shade(P.tree, v * .14); for (let i = 0; i < 3; i++) { const w = s * (.42 - i * .1), t = y - s * (.15 + i * .3); poly(c, col, x - w, t, x, t - s * .52, x + w, t); poly(c, 'rgba(0,0,0,.16)', x, t - s * .52, x + w, t, x + w * .1, t); } }
  else if (kind === 'cypress') { c.fillStyle = P.trunk; c.fillRect(x - s * .05, y - s * .2, s * .1, s * .2); ell(c, shade(P.tree, v * .12), x, y - s * .68, s * .2, s * .56); ell(c, 'rgba(255,255,255,.13)', x - s * .06, y - s * .75, s * .08, s * .4); }
  else { c.fillStyle = P.trunk; c.fillRect(x - s * .07, y - s * .35, s * .14, s * .35); const col = shade(P.tree2, v * .16 - .04); ell(c, col, x - s * .2, y - s * .5, s * .28); ell(c, col, x + s * .2, y - s * .5, s * .27); ell(c, shade(P.tree2, v * .16 + .05), x, y - s * .72, s * .33); ell(c, 'rgba(255,255,220,.2)', x - s * .1, y - s * .82, s * .15); }
}
function peak(c, x, y, w, h, P, snow, a) {
  if (LOOK === 'dio' && c.drawImage) return crag(c, x, y, w, h, P, snow, a);
  ell(c, SHD, x + w * .2, y, w * .75, w * .13);
  poly(c, shade(P.rock, .14), x - w * .6, y, x - w * .3, y - h * .5, x, y - h, x + w * .1, y - h * .4, x + w * .02, y);
  poly(c, shade(P.rock, -.26), x + w * .02, y, x + w * .1, y - h * .4, x, y - h, x + w * .34, y - h * .42, x + w * .62, y);
  if (snow) { poly(c, '#fbfdfb', x - w * .17, y - h * .72, x, y - h, x + w * .16, y - h * .74, x + w * .07, y - h * .66, x, y - h * .74, x - w * .08, y - h * .64); }
}
function mound(c, x, y, w, h, col, green) {
  if (LOOK === 'dio' && c.drawImage) return hillock(c, x, y, w, h, col, 0, green);
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * .6, y - h * 1.3, x + w * .5, y - h * 1.35, x + w, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.moveTo(x + w * .05, y - h * .98); c.bezierCurveTo(x + w * .55, y - h * .95, x + w * .8, y - h * .5, x + w, y); c.lineTo(x + w * .2, y); c.bezierCurveTo(x + w * .45, y - h * .4, x + w * .3, y - h * .8, x + w * .05, y - h * .98); c.fill();
}
function house(c, x, y, w, h, roof, wall) { cot(c, x, y, w, h, roof, wall); } // see folk.js
function hut(c, x, y, s, P, kind) { // kind: 1 round and thatched, 2 a hide tent; or whichever the place suggests
  if (LIVE) { LIVE.solid(x, y, s * .85, s * .75); LIVE.door(x, y); }
  const v = spin(x, y), w = P.wall, r = v > .8 ? shade(P.roof, .12) : v < .2 ? shade(P.roof, -.1) : P.roof; fall(c, x - s * .34, y - s * .04, x + s * .34, y + s * .06, s * .8);
  if (kind ? kind > 1 : v > .3 && v < .62) { // a hide tent, poles crossed at the top
    const T = y - s * .92, hide = v > .46 ? '#d9b98a' : '#c99a68'; line(c, '#6b4a2f', s * .05, x - s * .12, T - s * .13, x + s * .04, T + s * .1); line(c, '#6b4a2f', s * .05, x + s * .13, T - s * .12, x - s * .03, T + s * .1);
    poly(c, sunny(hide), x - s * .43, y, x - s * .02, T, x + s * .05, T, x + s * .12, y + s * .08, x - s * .2, y + s * .07); poly(c, dusky(hide), x + s * .12, y + s * .08, x + s * .03, T, x + s * .06, T, x + s * .44, y - s * .02);
    line(c, '#a8412c', s * .06, x - s * .29, y - s * .3, x - s * .19, y - s * .37, x - s * .1, y - s * .28, x, y - s * .35, x + s * .07, y - s * .26); poly(c, '#3b2a24', x - s * .1, y + s * .07, x - s * .01, y - s * .34, x + s * .1, y + s * .08); return;
  }
  poly(c, sunny(w), x - s * .35, y - s * .34, x + s * .06, y - s * .34, x + s * .06, y + s * .08, x - s * .2, y + s * .06, x - s * .35, y); poly(c, dusky(w), x + s * .06, y - s * .34, x + s * .35, y - s * .34, x + s * .35, y, x + s * .2, y + s * .06, x + s * .06, y + s * .08);
  for (const u of [-.27, .27]) line(c, '#7d5636', s * .045, x + s * u, y - s * .3, x + s * u, y + s * .03); c.fillStyle = '#3b2a24'; c.fillRect(x - s * .12, y - s * .25, s * .2, s * .32);
  const cap = (t, a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + s * a, y - s * t); c.quadraticCurveTo(x + s * a * .34, y - s * .58, x, y - s * 1.02); c.quadraticCurveTo(x + s * b * .34, y - s * .58, x + s * b, y - s * t); c.quadraticCurveTo(x + s * (a + b) / 2, y - s * (t - .16), x + s * a, y - s * t); c.fill(); };
  cap(.24, -.56, .56, dusky(r)); cap(.27, -.56, .14, sunny(r)); for (const [a, t] of [[-.36, .36], [-.18, .3], [.02, .27]]) line(c, 'rgba(70,40,30,.28)', s * .035, x + s * a, y - s * t + s * .1, x + s * a * .2, y - s * .74);
  line(c, 'rgba(255,240,190,.55)', s * .05, x - s * .49, y - s * .3, x - s * .16, y - s * .62); poly(c, shade(r, -.3), x - s * .1, y - s * .92, x + s * .1, y - s * .92, x + s * .05, y - s * 1.08, x - s * .05, y - s * 1.08);
}
function tower(c, x, y, w, h, col, cap) { // round, lit from the left
  if (LIVE) LIVE.solid(x, y, w, h);
  const r = w / 2, k = w * .13; fall(c, x - r, y, x + r, y + k * .4, h + (cap ? w * .6 : 0));
  const drum = (R, a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - R, y - b); c.lineTo(x - R, y - a); c.quadraticCurveTo(x, y - a + k * 2, x + R, y - a); c.lineTo(x + R, y - b); c.quadraticCurveTo(x, y - b + k * 2, x - R, y - b); c.closePath(); c.fill(); c.fillStyle = 'rgba(48,36,96,.27)'; c.beginPath(); c.moveTo(x + R * .22, y - b + k * .95); c.lineTo(x + R * .22, y - a + k * .95); c.quadraticCurveTo(x + R * .7, y - a + k * .7, x + R, y - a); c.lineTo(x + R, y - b); c.quadraticCurveTo(x + R * .7, y - b + k * .7, x + R * .22, y - b + k * .95); c.fill(); };
  drum(r, 0, h, sunny(col)); for (const [u, v] of [[-.28, .2], [.05, .34], [-.2, .5], [-.32, .74]]) line(c, 'rgba(70,45,50,.24)', .8, x + w * u - w * .09, y - h * v, x + w * u + w * .09, y - h * v + .3); c.fillStyle = w > 8 && cap ? '#ffe6a0' : '#4a3a44'; c.fillRect(x - w * .1, y - h * .7, w * .17, Math.min(h * .17, w * .42));
  if (cap) { drum(r * 1.14, h - w * .1, h + w * .06, sunny(shade(col, .08))); const T = y - h - w * 1.42; poly(c, sunny(cap), x - w * .72, y - h - w * .02, x, T, x + w * .16, y - h + w * .17, x - w * .3, y - h + w * .13); poly(c, dusky(cap), x + w * .16, y - h + w * .17, x, T, x + w * .72, y - h - w * .02, x + w * .5, y - h + w * .1); line(c, 'rgba(255,236,190,.5)', Math.min(1.1, w * .09), x - w * .6, y - h - w * .1, x - w * .05, T + w * .1); ell(c, '#ffd36b', x, T, w * .075); }
  else { drum(r * 1.16, h - w * .1, h + w * .12, sunny(shade(col, .06))); for (let i = -2; i < 3; i++) { c.fillStyle = i > 0 ? dusky(col) : sunny(shade(col, .12)); c.fillRect(x + i * w * .25 - w * .08, y - h - w * .3 + k * (1 - Math.abs(i) * .45), w * .16, w * .22); } }
}
const flag = (c, x, y, h, col) => { line(c, '#3a2c26', 1.3, x, y, x, y - h); ell(c, '#ffd36b', x, y - h - .8, 1.2); if (LIVE) return LIVE.flags.push([x, y, h, col]); poly(c, col, x, y - h, x + h * .56, y - h * .92, x + h * .42, y - h * .8, x + h * .54, y - h * .66, x, y - h * .6); poly(c, 'rgba(40,20,70,.22)', x, y - h * .76, x + h * .43, y - h * .8, x + h * .54, y - h * .66, x, y - h * .6); };
const smoke = (c, x, y, s, col = 'rgba(255,255,255,.38)') => { if (LIVE) return LIVE.smoke.push([x, y, s]); ell(c, col, x, y, s * .8); ell(c, col, x + s * .9, y - s * 1.3, s); ell(c, col, x + s * 2.3, y - s * 2.5, s * 1.25); };
function field(c, x, y, w, h, col, sk = .5) {
  c.save(); c.beginPath(); c.moveTo(x - w / 2 - h * sk / 2, y + h / 2); c.lineTo(x + w / 2 - h * sk / 2, y + h / 2); c.lineTo(x + w / 2 + h * sk / 2, y - h / 2); c.lineTo(x - w / 2 + h * sk / 2, y - h / 2); c.closePath(); c.fillStyle = col; c.fill(); c.clip();
  for (let i = -w; i < w; i += 4) { line(c, 'rgba(70,45,10,.26)', 1.3, x + i - h * sk / 2, y + h / 2, x + i + h * sk / 2, y - h / 2); } c.restore();
}
function boat(c, x, y, s, col, hull = '#7a4c2e') {
  const X = u => x + u * s, Y = v => y + v * s; poly(c, SHD, X(-.5), Y(.02), X(.6), Y(-.04), X(1.15), Y(.2), X(.2), Y(.24)); ell(c, 'rgba(255,255,255,.3)', x, Y(.08), s * .78, s * .13);
  c.fillStyle = hull; c.beginPath(); c.moveTo(X(-.68), Y(-.36)); c.quadraticCurveTo(X(-.52), Y(.14), X(-.2), Y(.14)); c.lineTo(X(.28), Y(.14)); c.quadraticCurveTo(X(.62), Y(.08), X(.78), Y(-.38)); c.quadraticCurveTo(X(.1), Y(-.08), X(-.68), Y(-.36)); c.fill();
  c.fillStyle = 'rgba(48,30,80,.3)'; c.beginPath(); c.moveTo(X(-.5), Y(-.02)); c.quadraticCurveTo(X(.1), Y(.1), X(.66), Y(-.08)); c.quadraticCurveTo(X(.5), Y(.12), X(.28), Y(.14)); c.lineTo(X(-.2), Y(.14)); c.quadraticCurveTo(X(-.42), Y(.13), X(-.5), Y(-.02)); c.fill();
  c.strokeStyle = '#e0b070'; c.lineWidth = s * .055; c.beginPath(); c.moveTo(X(-.67), Y(-.35)); c.quadraticCurveTo(X(.1), Y(-.07), X(.77), Y(-.37)); c.stroke();
  line(c, '#4a3326', s * .06, X(0), Y(-.14), X(0), Y(-1.3)); line(c, '#4a3326', s * .03, X(0), Y(-1.24), X(.76), Y(-.36)); line(c, '#4a3326', s * .03, X(0), Y(-1.24), X(-.64), Y(-.34));
  c.fillStyle = col; c.beginPath(); c.moveTo(X(-.06), Y(-1.14)); c.quadraticCurveTo(X(-.66), Y(-.82), X(-.52), Y(-.36)); c.quadraticCurveTo(X(-.28), Y(-.24), X(-.06), Y(-.3)); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,238,190,.34)'; c.beginPath(); c.moveTo(X(-.06), Y(-1.14)); c.quadraticCurveTo(X(-.66), Y(-.82), X(-.52), Y(-.36)); c.quadraticCurveTo(X(-.42), Y(-.7), X(-.06), Y(-1.14)); c.fill();
  poly(c, '#fff6e2', X(.06), Y(-1.12), X(.62), Y(-.38), X(.06), Y(-.28)); poly(c, 'rgba(60,44,110,.2)', X(.06), Y(-.62), X(.62), Y(-.38), X(.06), Y(-.28)); poly(c, col, X(0), Y(-1.34), X(.3), Y(-1.27), X(0), Y(-1.19));
}

const sails = (c, X, Y, r, m = 1) => { ell(c, '#4a3326', X, Y, 1.6 * m); for (let i = 0; i < 4; i++) { const g = i * TAU / 4 + r, u = Math.cos(g) * m, v = Math.sin(g) * m; line(c, '#4a3326', 1.2 * m, X, Y, X + u * 15, Y + v * 15); poly(c, i % 2 ? '#fff3d6' : '#f2dcb4', X + u * 4, Y + v * 4, X + u * 15, Y + v * 15, X + u * 15 - v * 4.4, Y + v * 15 + u * 4.4, X + u * 4 - v * 4.4, Y + v * 4 + u * 4.4); line(c, 'rgba(90,60,50,.55)', .7 * m, X + u * 4 - v * 2.2, Y + v * 4 + u * 2.2, X + u * 15 - v * 2.2, Y + v * 15 + u * 2.2); } };
const blaze = (c, x, y, s) => { if (LIVE) return LIVE.fires.push([x, y, s]); poly(c, '#ff8c3a', x - s * .33, y, x, y - s, x + s * .33, y); poly(c, '#ffd86a', x - s * .16, y, x, y - s * .55, x + s * .16, y); };
// Buildings, named places and people on the move are in folk.js

// ---- The map ----
function landmark2(c, x, y, e, P) { const on = LIVE; LIVE = null; c.save(); c.translate(x - 25, y - 14); c.scale(.55, .55); landmark(c, 0, 0, e.mark.i, P, 1); c.restore(); LIVE = on; }

// The unknown has no edge either: one tile of it, repeated forever.
const FOG = {}, FT = 1440;
function fogTile(a) {
  const id = LOOK + a; if (FOG[id]) return FOG[id]; const cv = document.createElement('canvas'); cv.width = cv.height = FT; const c = cv.getContext('2d'), P = palOf(a), r = seeded('fog' + id); c.fillStyle = P.fog; c.fillRect(0, 0, FT, FT);
  LK().fog(c, a, P, r, f => { for (const u of [-FT, 0, FT]) for (const v of [-FT, 0, FT]) { c.save(); c.translate(u, v); f(); c.restore(); } });
  return FOG[id] = cv;
}
function drawFog(c, a, x = 0, y = 0, r = 6000) { c.fillStyle = c.createPattern(fogTile(a), 'repeat'); c.fillRect(x - r, y - r, r * 2, r * 2); }
// What each space looks like, as a string. Joined works share a fate: change one and the whole group is redrawn.
function looksLike(M, keys) {
  const s = {}, C = M.cells, near = M.lost ? nearLand(M) : null; for (const k of keys) { const e = C[k]; s[k] = e.seen ? [e.t, e.b, e.tier, e.own, e.ruin ? 1 : 0, e.wip ? 'w' + e.wip.f + (e.wip.up || '') : '', e.mark ? e.mark.i + (e.mark.lv || '') : '', e.site ? 1 : 0, e.proj ? 'p' + e.proj.i + '.' + e.proj.paid + (working(M, e) ? '!' : '') : '', e.relic ? 'r' + e.relic.i : '', near && isFar(M, k, near) ? 1 : 0].join() : ''; }
  for (const o of [M.trail, M.road]) for (const e in o || {}) { const [a, b] = e.split('|'), v = '/' + e + o[e]; if (s[a]) s[a] += v; if (s[b]) s[b] += v; }
  for (const g of comps(keys, k => C[k].seen ? bgroup(C[k]) : null)) if (g.cells.length > 1) { const v = '#' + g.cells.map(k => k + C[k].tier).sort().join(';'); for (const k of g.cells) s[k] += v; }
  return s;
}
// Render a whole age to an offscreen canvas. Its centre is the world origin. Given the last one, only what changed is repainted.
function bake(M, ss, bg = true, last, alive, over) {
  const near = Math.min(M.R, 9) + .5; let X = Math.sqrt(3) * near, Y = 1.5 * near; // only as big as what has been seen: a smaller picture is a sharper one
  for (const k in M.cells) if (M.cells[k].seen) { const e = M.cells[k]; X = Math.max(X, Math.abs(HX(e.q, e.r)) + 1.8); Y = Math.max(Y, Math.abs(HY(e.q, e.r)) + 1.8); }
  X = Math.ceil(X / 6) * 6; Y = Math.ceil(Y / 6) * 6; const W = Math.ceil(S * X * 2 + 260), H = Math.ceil(S * Y * 2 + 280); ss = Math.min(ss, Math.sqrt((innerWidth < 700 ? 12e6 : 16e6) / W / H)); const keys = Object.keys(M.cells), sig = looksLike(M, keys), kin = [LOOK, M.age, M.stage, M.res && isWinter(M), ss, alive].join(), all = [kin, W, H].join();
  let cv, c, part = null, deep = null;
  if (last && last.all === all) { part = keys.filter(k => sig[k] !== last.sig[k]); if (!part.length) return Object.assign(last, { sig }); cv = last.cv; deep = DEPTH.carry(last.deep, part); } else if (last && last.kin === kin && W >= last.W && H >= last.H && (W - last.W) * ss % 2 === 0 && (H - last.H) * ss % 2 === 0) { // the known world grew: same picture, bigger sheet
    part = keys.filter(k => sig[k] !== last.sig[k]); cv = document.createElement('canvas'); cv.width = W * ss; cv.height = H * ss; cv.getContext('2d').drawImage(last.cv, (W - last.W) * ss / 2, (H - last.H) * ss / 2); if (!part.length) part = [keys[0]]; } else { cv = document.createElement('canvas'); cv.width = W * ss; cv.height = H * ss; }
  c = cv.getContext('2d'); c.save();
  if (part) { const r = S * 3.4, f = v => Math.floor(v * ss); c.beginPath(); for (const k of part) { const [x, y] = pxk(k), a = f(x - r + W / 2), b = f(y - r + H / 2); c.rect(a, b, f(x + r + W / 2) - a, f(y + r + H / 2) - b); } c.clip(); c.clearRect(0, 0, cv.width, cv.height); const px = part.map(pxk); VIEW = [Math.min(...px.map(p => p[0])) - r - 2, Math.min(...px.map(p => p[1])) - r - 2, Math.max(...px.map(p => p[0])) + r + 2, Math.max(...px.map(p => p[1])) + r + 2]; }
  c.scale(ss, ss); c.translate(W / 2, H / 2); const near1 = k => { if (!VIEW) return true; const [x, y] = pxk(k); return x > VIEW[0] - S * 3 && x < VIEW[2] + S * 3 && y > VIEW[1] - S * 3 && y < VIEW[3] + S * 3; }; LIVE = alive ? liveLayer(W, H) : null; paint(c, M, keys, part ? { near: near1 } : {}); const live = LIVE; LIVE = null;
  if (bg && M.lost) { const near = nearLand(M); for (const k of keys) if (M.cells[k].seen && isFar(M, k, near)) { const [x, y] = pxk(k); hexPath(c, x, y, S + .6); c.fillStyle = 'rgba(48,34,104,.26)'; c.fill(); } }
  if (bg) { const seen = k => M.cells[k] && M.cells[k].seen; LK().veil(c, M.age, palOf(M.age), [...new Set(keys.filter(seen).flatMap(nbs).filter(k => !seen(k)))], seen); }
  if (over) over(c, near1); VIEW = null; c.restore(); return { cv, W, H, ss, sig, kin, all, live, deep };
}
// A small picture of a few cells, fitted into a canvas element
function vignette(el, M, keys, zoom = 1, o = {}) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = el.clientWidth || 260, h = el.clientHeight || 150; el.width = w * dpr; el.height = h * dpr; const c = el.getContext('2d'), P = palOf(M.age); c.fillStyle = P.fog2; c.fillRect(0, 0, el.width, el.height);
  const [x, y] = pxk(keys[0]), z = zoom * Math.min(w / (S * 4.6), h / (S * 4.4)); c.setTransform(dpr * z, 0, 0, dpr * z, dpr * w / 2, dpr * h / 2); c.translate(-x, -y); paint(c, M, keys, o); return { x, y, z, w, h };
}

function cairn(c, x, y) { ell(c, 'rgba(0,0,0,.35)', x, y + 10, 12, 4); [[0, 7, 10, 5], [-1, 1, 7.5, 4], [1, -4, 5.5, 3.2], [0, -8, 3.5, 2.4]].forEach(([u, v, w, h], i) => { ell(c, i % 2 ? '#a9a6b8' : '#8d8a9e', x + u, y + v, w, h); ell(c, 'rgba(255,255,255,.3)', x + u - 1, y + v - 1, w * .6, h * .4); }); }
