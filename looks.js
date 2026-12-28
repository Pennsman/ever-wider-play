// Ever Wider: painting a map: colours for each age, and what goes where on the canvas.
const PEN = {}, rgbOf = s => { if (PEN[s]) return PEN[s]; let v; if (s[0] === '#') { const h = s.length === 4 ? s.replace(/[0-9a-f]/gi, x => x + x) : s, n = parseInt(h.slice(1), 16); v = [n >> 16, n >> 8 & 255, n & 255, 1]; } else { v = s.match(/[\d.]+/g).map(Number); if (v.length < 4) v.push(1); } return PEN[s] = v; };
const hex = v => '#' + v.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const toHex = s => hex(rgbOf(s));
const mix = (a, b, t) => { const x = rgbOf(a), y = rgbOf(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };

// The painted country: small changes to each age's own colours, and what winter does to them
const PAINT = [{ grass: '#93b94f', forest: '#5d9447', water: '#3795ab', hill: '#b9a85a' }, { grass: '#c3b254', water: '#2a9891' }, { grass: '#7fa263', water: '#336391' }, { water: '#1f708c' }], COLD = { grass: '#dbe6e0', forest: '#b4cbbd', hill: '#d6d6c6', marsh: '#bccfc6', water: '#6aa9ba', tree2: '#6f9a86', tree: '#4a7566', road: '#b39a6c' }, PALS = {};
const palOf = a => PALS[a] || (PALS[a] = { ...AGES[a].pal, ...PAINT[a] }), coldPal = a => PALS['w' + a] || (PALS['w' + a] = { ...palOf(a), ...COLD });
function rhumb(c, P, wrap, d, l) { for (const [X, Y] of [[FT * .25, FT * .25], [FT * .75, FT * .75]]) for (const [u, v] of [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]]) wrap(() => line(c, alpha(P.fog2, .8), 1.2, X - u * FT, Y - v * FT, X + u * FT, Y + v * FT)); for (const [X, Y] of [[FT * .25, FT * .25], [FT * .75, FT * .75]]) for (let i = 0; i < 8; i++) { const g = i * TAU / 8, r = i % 2 ? 26 : 44; poly(c, i % 2 ? d : l, X, Y, X + Math.cos(g - .28) * 11, Y + Math.sin(g - .28) * 11, X + Math.cos(g) * r, Y + Math.sin(g) * r, X + Math.cos(g + .28) * 11, Y + Math.sin(g + .28) * 11); } }

const KINDS = [['round', 'pine'], ['cypress', 'round'], ['pine', 'pine'], ['round', 'round'], ['round', 'pine'], ['pine', 'round']];

const bend = (A, B, e) => { const [x1, y1] = pxk(A), [x2, y2] = pxk(B), R = seeded(e); return [x1, y1 + 4, (x1 + x2) / 2 + (R() - .5) * 14, (y1 + y2) / 2 + 4 + (R() - .5) * 14, x2, y2 + 4]; }; // how a road curves, for the painter and for whoever walks it
// ---- Painting a map. M: {age, cells, trail, road, rivals, R}; keys: which cells to paint ----
function paint(c, M, keys, o = {}) {
  const a = M.age, P = M.res && isWinter(M) ? coldPal(a) : palOf(a), C = M.cells, list = keys.map(k => [k, C[k]]).filter(e => e[1] && (e[1].seen || o.all)).sort((p, q) => p[1].r - q[1].r || p[1].q - q[1].q), ks = list.map(e => e[0]), has = new Set(ks);
  const box = o.box, by = (k, m) => { if (!box) return true; const [x, y] = pxk(k); return x > box[0] - m && x < box[2] + m && y > box[1] - m && y < box[3] + m + 30; }; // box: only what stands in or near it, for depth.js
  const some = o.near && ks.some(k => !o.near(k)), L = box ? 0 : layout(ks, C, o.all), q = c, items = [], put = (y, f) => items.push([y, items.length, f]); c.lineJoin = 'round';
  const wet = new Set(ks.filter(k => C[k].t === 'water')), wide = new Set(wet); for (const k of wet) for (const n of nbs(k)) if (!has.has(n)) wide.add(n);
  const same = (p, r) => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) < 1;
  const only = s => some ? new Set([...s].filter(o.near)) : s; // repainting a corner of the map only needs the ground around it
  if (!box) landscape(c, L, P, a, { wet: only(wet), wide: only(wide), land: only(new Set(ks.filter(k => C[k].t !== 'water'))), all: has }, o);
  // Corner marks: enough to count spaces by, without drawing the grid back in
  if (!box) { const done = {}; c.beginPath(); for (const k of ks) for (let i = 0; i < 6; i++) { const p = crn(k, i), id = vid(p); if (done[id]) continue; done[id] = 1; const u = CORN[i]; for (const g of [0, TAU / 3, -TAU / 3]) { const X = u[0] * Math.cos(g) - u[1] * Math.sin(g), Y = u[0] * Math.sin(g) + u[1] * Math.cos(g); c.moveTo(p[0], p[1]); c.lineTo(p[0] + X * 5, p[1] + Y * 5); } } c.strokeStyle = 'rgba(20,30,20,.24)'; c.lineWidth = 1.2; c.stroke(); }
  // Joined works, on the ground
  const groups = comps(ks, k => bgroup(C[k])), mate = {}; for (const g of groups) { g.f = C[g.cells[0]].b === 'seat' ? 'town' : C[g.cells[0]].b; g.wat = C[g.cells[0]].t === 'water'; g.n = Math.max(...g.cells.map(k => C[k].tier || 1)); g.chief = g.cells.slice().sort((x, y) => (C[y].tier || 1) - (C[x].tier || 1) || kd(x, '0,0') - kd(y, '0,0') || (x < y ? -1 : 1))[0]; for (const k of g.cells) mate[k] = g; if (box) continue; if (g.wat) planks(q, g, P); else if (g.f === 'g') acres(q, g, a, P); else if (!(g.f === 'w' && a > 2)) paving(q, g, a, P, g.f); }
  // Footpaths and roads
  c.lineCap = 'round';
  const seg = (e, f) => { const [A, B] = e.split('|'); if (!has.has(A) || !has.has(B)) return; f(...bend(A, B, e), C[A].t === 'water' || C[B].t === 'water'); };
  const curve = (x1, y1, mx, my, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke(); };
  if (!box) for (const e in M.trail || {}) { const n = M.trail[e]; if (M.road && M.road[e]) continue; seg(e, (x1, y1, mx, my, x2, y2, w) => { c.setLineDash(w ? [2, 9] : n >= 3 ? [] : n === 2 ? [7, 5] : [2, 8]); c.strokeStyle = w ? alpha('#ffffff', .5) : alpha(P.road, n >= 3 ? .85 : .7); c.lineWidth = w ? 2 : Math.min(5.5, 1.6 + n * .8); curve(x1, y1, mx, my, x2, y2); }); }
  c.setLineDash([]);
  const RD = box ? [] : Object.keys(M.road || {}); for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) return; c.strokeStyle = 'rgba(44,34,88,.22)'; c.lineWidth = 10; curve(x1 + 2, y1 + 2.6, mx + 2, my + 2.6, x2 + 2, y2 + 2.6); });
  for (const ps of [0, 1, 2]) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) { if (ps) return; c.setLineDash([9, 7]); c.strokeStyle = alpha('#ffffff', .75); c.lineWidth = 2.6; } else { c.setLineDash(ps === 2 ? [2.5, 6] : []); c.strokeStyle = ps === 0 ? (shade(P.road, -.45)) : ps === 1 ? P.road : shade(P.road, -.2); c.lineWidth = [9, 6.4, 1.6][ps]; } curve(x1, y1, mx, my, x2, y2); });
  c.setLineDash([]); for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) return; c.strokeStyle = alpha(lit(P.road, .7), .6); c.lineWidth = 1.6; curve(x1 - 1.4, y1 - 2, mx - 1.4, my - 2, x2 - 1.4, y2 - 2); }); c.lineCap = 'butt';
  if (a === 4) for (const [d, col, w] of [[[1.7, 3.7], '#54413c', 8.4], [[], '#d8d4d8', 5], [[], shade(P.road, -.12), 2.8], [[1.7, 3.7], '#54413c', 2.8]]) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w0) => { if (w0) return; c.setLineDash(d); c.strokeStyle = col; c.lineWidth = w; curve(x1, y1, mx, my, x2, y2); }); // rails
  if (a === 5) for (const [col, w] of [[alpha('#9df0ea', .35), 11], ['#fff6d0', 1.6]]) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w0) => { if (w0) return; c.strokeStyle = col; c.lineWidth = w; curve(x1, y1, mx, my, x2, y2); }); // roads of light
  c.setLineDash([]);
  // Borders run round a whole country, not round each space
  const borders = thin => { for (const g of comps(ks, k => C[k].own === undefined || C[k].own === null || C[k].own === 0 && !M.rivals.some(r => r.id === 0) ? null : 'o' + C[k].own)) { const own = C[g.cells[0]].own, col = own === 'p' ? P.acc : (M.rivals.find(r => r.id === own) || { col: '#888888' }).col, l = yard(g.set, S * .05, .2).map(soften); trace(c, l.map(v => inset(v, 5))); c.strokeStyle = alpha(col, .2); c.lineWidth = 10; if (!thin) c.stroke(); trace(c, l); c.strokeStyle = 'rgba(10,14,20,.45)'; c.lineWidth = 6; if (!thin) c.stroke(); c.strokeStyle = col; c.lineWidth = 3.2; ; c.stroke(); c.setLineDash([]); } };
  if (!o.noborder && !box) borders();
  // Trees keep off the roads, and off any path worn deep enough to be one
  const tracks = new Set(); for (const [e, n] of [...Object.keys(M.road || {}).map(e => [e, 9]), ...Object.entries(M.trail || {})]) if (n >= 3) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (!w) for (let i = 0; i <= 14; i++) { const t = i / 14, m = 1 - t; tracks.add(Math.round((m * m * x1 + 2 * m * t * mx + t * t * x2) / 6) + '_' + Math.round((m * m * y1 + 2 * m * t * my + t * t * y2) / 6)); } }); const onTrack = (x, y) => { const i = Math.round(x / 6), j = Math.round(y / 6); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) if (tracks.has(i + u + '_' + (j + v))) return true; return false; };
  // Nature. Woods, ranges and hills run on across the seams between their spaces
  const d = [1.45, .95, .8, .62][era(a)], kinds = KINDS[a], wild = k => !C[k].b;
  const plant = (X, Y, s, kind, v) => { if (onTrack(X, Y)) return; if (LIVE) { LIVE.solid(X, Y, s * .6, s * .7); LIVE.solid(X, Y, s * .25, s); } { v = Math.max(-1, Math.min(1, v * .7 + sweep(X, Y) * .8)); put(-1e5, () => treeShade(c, X, Y, s)); } put(Y, () => tree(c, X, Y, s, P, kind, v, a, 1)); }, hump = (X, Y, w, h, v) => { if (LIVE) { LIVE.solid(X, Y, w * 1.7, h * .5); LIVE.solid(X, Y, w, h * .95); } { w *= 1.18; h *= 1.22; put(-1e5, () => hillShade(c, X, Y, w, h)); } put(Y, () => mound(c, X, Y, w, h, shade(P.hill, v), P.tree2)); }, rise = (X, Y, w, h, sn) => { if (LIVE) for (const t of [.25, .5, .75, .95]) LIVE.solid(X, Y, w * 1.15 * (1.1 - t), h * t); { w *= 1.2; h *= 1.22; } put(-1e5, () => peakShade(c, X, Y, w, h)); put(Y, () => peak(c, X, Y, w, h, P, sn, a)); };
  for (const [k, e] of list) {
    if (!by(k, 60)) continue; const [x, y] = pxk(k), R = seeded(k), t = e.t, busy = !!(e.b || e.wip || e.mark || e.site), g = mate[k], N = nbs(k), open = i => !(g && g.set.has(N[i])); // open: no neighbour of our own kind on that side
    const ring = m => { const out = []; for (let i = 0; i < m; i++) { const h = R() * TAU, r = (busy ? .74 + R() * .14 : Math.sqrt(R()) * .84) * S, side = Math.round(h / (TAU / 6)) % 6; if (busy && !open(side)) continue; out.push([x + Math.cos(h) * r * .9, y + Math.sin(h) * r * .86 + 5]); } return out; }, one = () => ring(1)[0] || [x, y - S * .8];
    if (t !== 'mtn' && t !== 'hill') {
      if (t === 'forest') { const n = Math.round((busy ? 8 : 24) / d ** 1.3), m = [ring(1)[0], ring(1)[0]]; ring(n).forEach(([X, Y], i) => { const g = !busy && i % 3 && m[i % 2]; if (g) { X += (g[0] - X) * .3; Y += (g[1] - Y) * .3; } plant(X, Y, (12 + R() ** 1.4 * 15) * d, R() < .6 ? kinds[0] : kinds[1], R() * 2 - 1); }); }
      else if (t === 'marsh') { for (let i = 0; i < 4; i++) { const [X, Y] = one(); pool(c, X, Y - 3, 8 + R() * 6, P); } ring(busy ? 6 : 11).forEach(([X, Y], i) => put(Y, () => reeds(c, X, Y, 11 * d, P, i))); if (!busy && R() < .5) { const [X, Y] = one(); plant(X, Y, 15 * d, 'round', R() * 2 - 1); } }
      else if (t === 'dry') { dunes(c, x, y, k, P, a, busy, ring); if (!busy && a % 2 && R() < .4) { const [X, Y] = one(); plant(X, Y, 21 * d, 'palm', R()); } }
      else if (t === 'snow') { ring(5).forEach(([X, Y]) => drift(c, X, Y, 8 + R() * 9)); ring(5).forEach(([X, Y]) => { const s = (12 + R() * 7) * d; put(-1e5, () => treeShade(c, X, Y, s)); put(Y, () => tree(c, X, Y, s, { ...P, tree: '#7d9aa0' }, 'pine', R(), a, 1)); }); }
      else if (t === 'grass') { meadow(c, x, y, k, P, a, busy, ring); if (!busy) { const n = R() < .5 ? 1 + (R() * 3 | 0) : 0; if (n) { const [X, Y] = one(); for (let i = 0; i < n; i++) plant(X + i * 9 - 6, Y + (i % 2) * 6, (12 + R() * 9) * d, R() < .75 ? 'round' : kinds[0], R() * 2 - 1); } } }
      else if (a > 2 && !busy && R() < .05) { ell(q, '#16475a', x, y, 13, 6); poly(q, '#16475a', x + 10, y, x + 20, y - 8, x + 18, y + 1); smoke(q, x - 6, y - 9, 1.6); }
    }
    else if (t === 'mtn') { if (busy) { if (open(4)) rise(x - 16, y - 12, 26, 26, 1); if (open(5)) rise(x + 15, y - 14, 26, 30, 1); } else { const m = a < 3 ? 1 : .86; rise(x + 8, y - 4, 42 * m, (42 + R() * 9) * m, 1); rise(x - 13, y + 10, 38 * m, (33 + R() * 8) * m, a !== 1); rise(x + 14, y + 20, 28 * m, 20 * m, 0); } }
    else if (t === 'hill') { if (!busy) { hump(x + 11, y - 5, 22, 15, -.04); hump(x - 11, y + 8, 23, 17, .06); hump(x + 13, y + 20, 18, 11, .1); } else { if (open(4)) hump(x - 17, y - 13, 15, 10, .06); if (open(5)) hump(x + 17, y - 14, 15, 10, .06); } ring(2).forEach(([X, Y]) => plant(X, Y, 11 * d, kinds[0], 0)); }
    for (let i = 0; i < 3; i++) { const n = N[i]; if (!has.has(n) || g && mate[n] === g) continue; const u = C[n].t, [X2, Y2] = pxk(n), mx = (x + X2) / 2, my = (y + Y2) / 2, dx = (X2 - x) / S / 1.73, dy = (Y2 - y) / S / 1.73, r = seeded(EK(k, n), 4), free = wild(k) && wild(n);
      if (t === 'forest' && u === 'forest') for (const v of free ? [-.36, -.1, .14, .38] : [-.3, .3]) if (r() < 1.1) plant(mx - dy * S * v + (r() - .5) * 12, my + dx * S * v + (r() - .5) * 12 + 5, (17 + r() * 7) * d, r() < .6 ? kinds[0] : kinds[1], r() * 2 - 1);
      if (!free) continue;
      if (t === 'mtn' && u === 'mtn') { rise(mx - 4, my + 6, 36, 34 + r() * 8, 1); if (r() < .6) rise(mx + 12, my + 13, 24, 18, 0); }
      else if (t === 'hill' && u === 'hill') hump(mx, my + 7, 21 + r() * 5, 13 + r() * 5, r() * .12 - .02);
      else if (t === 'mtn' && u === 'hill' || t === 'hill' && u === 'mtn') { hump(mx, my + 8, 17, 12, -.02); rise(mx + 5, my + 2, 22, 17, 0); }
      else if ((t === 'forest') !== (u === 'forest') && t !== 'water' && u !== 'water' && u !== 'mtn' && t !== 'mtn') { const w = t === 'forest' ? 1 : -1; for (const v of [-.26, .22]) if (r() < .7) plant(mx - dy * S * v + dx * w * 7, my + dx * S * v + dy * w * 7 + 5, (10 + r() * 6) * d, kinds[1], r()); } }
  }
  // The great works of whole regions
  for (const [k, e] of list) if (e.own === 'p' && (e.proj || e.relic) && by(k, 230)) {
    const [x, y] = pxk(k); if (isDone(e.proj) && PROJECTS[e.proj.i].safe && working(M, e)) { const l = kidsOf(...UK(parentOf(k))); if (l.every(n => has.has(n))) { const E = rimOf(l), my = p => p[0][1] + p[1][1]; put(y - 60, () => wallRound(q, E.filter(p => my(p) / 2 <= y), a, P)); put(y + 48, () => wallRound(q, E.filter(p => my(p) / 2 > y), a, P)); } }
    if (e.relic && PROJECTS[e.relic.i].safe) { const E = rimOf([k]); put(y - 30, () => wallRound(q, E.filter(p => (p[0][1] + p[1][1]) / 2 <= y), a, P)); put(y + 24, () => wallRound(q, E.filter(p => (p[0][1] + p[1][1]) / 2 > y), a, P)); }
    put(y - 11, () => placeWorks(q, x, y, e, P, a));
  }
  // Works, standing up
  for (const g of groups) { if (box && !g.cells.some(k => by(k, 60))) continue; const rv = typeof C[g.chief].own === 'number' ? M.rivals.find(r => r.id === C[g.chief].own) : null; if (g.f === 'w') rampart(g, a, g.n, P, put, q, rv && rv.col); if (g.f === 'l' && a === 0) stones(g, g.n, put); for (const [k, n, i] of joins(g)) if (!g.wat) seam(g.f, a, k, n, i, P, put, Math.min(C[k].tier || 1, C[n].tier || 1)); }
  for (const [k, e] of list) {
    if (!by(k, 60)) continue; const [x, y] = pxk(k), R = seeded(k, 5), rv = typeof e.own === 'number' ? M.rivals.find(r => r.id === e.own) : null;
    put(y + 9, () => {
      if (e.ruin && !e.b && !e.wip) { line(q, '#3b2f2b', 3, x - 8, y + 8, x - 8, y - 4); line(q, '#3b2f2b', 3, x + 4, y + 9, x + 5, y - 1); line(q, '#3b2f2b', 2.4, x - 9, y - 1, x + 9, y + 5); }
      if (e.b) building(q, x, y, a, { ...e, whole: 0, chief: mate[k].chief === k, tier: e.b === 'seat' ? 1 + (M.stage || 0) : e.tier, col: rv && rv.col }, P, R);
      if (e.wip) { level(y + 13); if (a) scaffold(q, x, y, e, P, a); else { q.save(); q.translate(x, y); q.scale(1.35, 1.35); scaffold(q, 0, 0, e, P, a); q.restore(); } }
      if (e.mark) level(e.b ? y - 8 : y + 9); if (e.mark) e.b ? landmark2(q, x, y, e, P) : landmark(q, x, y, e.mark.i, P, e.mark.lv);
    });
  }
  items.sort((p, r) => p[0] - r[0] || p[1] - r[1]); for (const i of items) { level(i[0]); i[2](q); }
  if (box) { for (const [k, e] of list) if (e.site && by(k, 60)) { const [x, y] = pxk(k); level(y + 11); ell(c, P.acc, x, y - 2, 10.5); } return; } level(-1e9);
  if (!o.nosite) for (const [k, e] of list) if (e.site) { const [x, y] = pxk(k); ell(c, 'rgba(0,0,0,.25)', x + 1, y + 11, 9, 3); ell(c, P.acc, x, y - 2, 10.5); ell(c, P.panel, x, y - 2, 8.4); c.fillStyle = P.acc; c.font = '700 14px Eczar, Georgia, serif'; c.textAlign = 'center'; c.fillText('?', x, y + 3); }
  if (!o.noborder) { c.globalAlpha = .4; borders(1); c.globalAlpha = 1; }
}
