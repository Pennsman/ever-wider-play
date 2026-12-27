// Ever Wider: the blending layer. Works out which neighbouring spaces belong together and draws
// each group as one shape: one wood, one coastline, one run of fields, one ring of walls.
const hash = (s, n = 0) => seeded(s, n)();
const comps = (keys, id) => { // touching cells with the same id, as groups
  const by = {}, seen = {}, out = []; for (const k of keys) { const v = id(k); if (v !== null && v !== undefined && v !== false) by[k] = v; }
  for (const k in by) { if (seen[k]) continue; const g = { id: by[k], cells: [], set: new Set() }, st = [k]; seen[k] = 1; while (st.length) { const a = st.pop(); g.cells.push(a); g.set.add(a); for (const n of nbs(a)) if (!seen[n] && by[n] === g.id) { seen[n] = 1; st.push(n); } } out.push(g); }
  return out;
};
const crn = (k, i) => { const [x, y] = pxk(k), c = CORN[(i + 6) % 6]; return [x + c[0] * S, y + c[1] * S]; };
const vid = p => Math.round(p[0] * 2) + '_' + Math.round(p[1] * 2);
// The land as drawn: hex corners slide and edges wander, but every edge is shared by the two spaces beside it, so nothing gaps.
function layout(keys, C, all) {
  const T = {}, V = {}, E = {}; for (const k of keys) if (C[k] && (C[k].seen || all)) T[k] = C[k].t;
  const corner = (k, i) => {
    i = (i + 6) % 6; const p = crn(k, i), id = vid(p); if (V[id]) return V[id];
    const tr = [k, ...(n => [n[(i + 5) % 6], n[i]])(nbs(k))], t = tr.map(x => T[x]); let q = p;
    const ends = [[0, 1, 2], [1, 2, 0], [0, 2, 1]].filter(([a, b]) => t[a] !== t[b]).map(([, , z]) => { const c = pxk(tr[z]); return [2 * p[0] - c[0], 2 * p[1] - c[1]]; });
    if (ends.length === 2) q = [p[0] * .45 + (ends[0][0] + ends[1][0]) * .275, p[1] * .45 + (ends[0][1] + ends[1][1]) * .275];
    return V[id] = [q[0] + (hash(id) - .5) * 9, q[1] + (hash(id, 3) - .5) * 9];
  };
  const edge = (k, i) => { // points from corner i up to, not including, corner i+1
    const n = nbs(k)[i], a = corner(k, i), b = corner(k, i + 1), id = EK(k, n), fw = k < n; let m = E[id];
    if (!m) { const [x1, y1] = pxk(fw ? k : n), [x2, y2] = pxk(fw ? n : k), l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l, s = fw ? [a, b] : [b, a]; m = E[id] = [.33, .67].map((t, j) => { const h = (hash(id, j + 1) - .5) * 11; return [s[0][0] + (s[1][0] - s[0][0]) * t + u * h, s[0][1] + (s[1][1] - s[0][1]) * t + v * h]; }); }
    return fw ? [a, m[0], m[1]] : [a, m[1], m[0]];
  };
  return { T, loops: set => chain(set, edge) };
}
// Walk the outside of a group. Travel is clockwise on screen, so the inside is always on the right.
function chain(set, edge) {
  const next = {}, out = []; for (const k of set) nbs(k).forEach((n, i) => { if (!set.has(n)) next[vid(crn(k, i))] = [k, i]; });
  for (const s in next) { if (!next[s]) continue; const loop = []; let v = s; while (next[v]) { const [k, i] = next[v]; next[v] = 0; loop.push(...edge(k, i)); v = vid(crn(k, i + 1)); } if (loop.length > 2) out.push(loop); }
  return out;
}
const inset = (l, d) => l.map((p, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1; return [p[0] - y / m * d, p[1] + x / m * d]; });
function trace(c, loops) { c.beginPath(); for (const l of loops) { const n = l.length, m = i => [(l[i % n][0] + l[(i + 1) % n][0]) / 2, (l[i % n][1] + l[(i + 1) % n][1]) / 2]; c.moveTo(...m(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...l[i % n], ...m(i)); c.closePath(); } }
// The outline of something built: true to the hexes, pulled in by d, with the notches between joined spaces filled out by f.
function yard(set, d, f = .3) {
  return chain(set, (k, i) => {
    const n = nbs(k), p = crn(k, i), out = set.has(n[(i + 5) % 6]); // corner i of the edge facing neighbour i
    const c = pxk(out ? n[i] : k), x = c[0] - p[0], y = c[1] - p[1], l = Math.hypot(x, y); // toward the outside cell at a notch, else toward our own middle
    const v = out ? f * S - d * 1.15 : d * 1.15; return [Object.assign([p[0] + x / l * v, p[1] + y / l * v], { i, k, notch: out })];
  });
}
const soften = l => l.flatMap((p, i) => { const b = l[(i + 1) % l.length]; return [[p[0] * .72 + b[0] * .28, p[1] * .72 + b[1] * .28], [p[0] * .28 + b[0] * .72, p[1] * .28 + b[1] * .72]]; });
const joins = g => g.cells.flatMap(k => nbs(k).slice(0, 3).flatMap((n, i) => g.set.has(n) ? [[k, n, i]] : []));
const bgroup = e => !e || !e.b ? null : (e.own === undefined ? '-' : e.own) + (e.b === 'seat' ? 'town' : e.b) + (e.t === 'water' ? '~' : '');

// ---- What a group shares, lying on the ground ----
function fields(c, g, a, P, z) {
  if (z === 'dio') return acres(c, g, a, P);
  const L = yard(g.set, S * .12, .42).map(soften), hue = z === 'ink' ? [P.dry, shade(P.dry, -.1), P.grass, shade(P.roof, .55)] : ['#dcb84a', '#a9bf4d', '#c98d3a', '#e3c766'].map(h => z === 'pap' ? mix(h, P.grass, .3) : h);
  c.save(); if (z === 'dio') { trace(c, L); c.save(); c.translate(0, 2.5); c.fillStyle = 'rgba(30,25,10,.3)'; c.fill(); c.restore(); } trace(c, L); c.fillStyle = hue[0]; c.fill(); c.clip();
  const xs = g.cells.map(pxk), x0 = Math.min(...xs.map(p => p[0])) - S, x1 = Math.max(...xs.map(p => p[0])) + S, y0 = Math.min(...xs.map(p => p[1])) - S, y1 = Math.max(...xs.map(p => p[1])) + S, near = (x, y) => xs.some(p => Math.hypot(p[0] - x, p[1] - y) < S * 1.45), line2 = z === 'ink' ? alpha(P.pen, .5) : 'rgba(70,45,10,.24)';
  if (a === 1) { // terraces follow the whole outline, so joined fields step together
    [.02, .2, .38, .56].forEach((d, i) => { trace(c, L.map(l => inset(l, d * S))); if (d < .5 || g.cells.length > 2) { c.fillStyle = hue[[0, 1, 3, 2][i]]; c.fill(); } c.strokeStyle = z === 'ink' ? alpha(P.pen, .7) : 'rgba(90,50,20,.45)'; c.lineWidth = 1.7; c.stroke(); });
  } else {
    const H = [26, 0, 19, 23][a], sk = .32; for (let r = Math.floor(y0 / H) - 1; r * H < y1 + H; r++) { const y = r * H; let x = Math.floor((x0 - 60) / 400) * 400 + hash('r' + r) * 20; for (let j = 0; x < x1 + 60; j++) { const id = 'f' + r + '_' + Math.round(x), w = [34, 0, 20, 34][a] + hash(id) * 20; if (near(x + w / 2 + y * 0, y + H / 2)) { const col = hue[hash(id, 2) * 4 | 0], s = H * sk; poly(c, col, x, y + H, x + s, y, x + w + s, y, x + w, y + H); if (hash(id, 3) < .5) for (let u = 4; u < w; u += a ? 4.2 : 6.4) line(c, line2, 1.1, x + u, y + H, x + u + s, y); else for (let v = 3.5; v < H; v += a ? 4 : 6) line(c, line2, 1.1, x, y + v, x + w + s, y + v); line(c, z === 'ink' ? alpha(P.pen, .75) : z === 'pap' ? 'rgba(20,30,40,.35)' : alpha(P.tree2, .8), a === 2 ? 2.4 : 1.4, x, y + H, x + s, y, x + w + s, y); } x += w; } }
  }
  c.restore(); trace(c, L); c.strokeStyle = z === 'ink' ? P.pen : a === 0 ? '#7a5534' : a === 1 ? shade(P.rock, .1) : shade(P.tree, .05); c.lineWidth = a === 2 ? 3.4 : 2.4; if (a === 0) c.setLineDash([4, 2]); c.stroke(); c.setLineDash([]);
}
function paving(c, g, a, P, z, f) {
  const L = yard(g.set, S * (f === 'town' ? .1 : .17), .36).map(soften), col = z === 'ink' ? mix(P.wall, P.dry, .5) : f === 'l' ? mix(P.grass, '#f6eec2', .32) : f === 'm' ? mix(P.dry, P.rock, .45) : f === 'w' ? mix(P.dry, P.hill, .4) : mix(P.dry, P.wall, .35);
  const J = L.map(l => l.map(p => { const h = vid(p); return [p[0] + (hash(h, 5) - .5) * 9, p[1] + (hash(h, 6) - .5) * 8]; })); c.save(); c.fillStyle = col; // trodden ground, thinning out at its edge
  if (z !== 'ink') for (const d of [-7, -4, -1]) { trace(c, J.map(l => inset(l, d))); c.globalAlpha = .24; c.fill(); } trace(c, J); c.globalAlpha = a === 0 ? .7 : .85; c.fill(); c.clip(); c.globalAlpha = 1;
  for (const k of g.cells) { const [x, y] = pxk(k), R = seeded(k, 77), dk = z === 'ink' ? alpha(P.pen, .35) : 'rgba(60,40,20,.16)'; if (f === 't' || f === 'town' && a || f === 'w' && a > 1) for (let i = 0; i < 26; i++) { const X = x + (R() - .5) * S * 2, Y = y + (R() - .5) * S * 2; if (z === 'dio') { const w = 2.6 + R() * 2.2, k = R(); ell(c, 'rgba(58,44,92,.3)', X + .7, Y + .8, w, w * .56); ell(c, mix(col, k < .5 ? '#fff2cf' : P.rock, .2 + k * .22), X, Y, w, w * .54); continue; } c.strokeStyle = dk; c.lineWidth = 1; c.strokeRect(X, Y, 5 + R() * 4, 3.4); } else for (let i = 0; i < 12; i++) ell(c, i % 3 ? dk : 'rgba(255,245,215,.22)', x + (R() - .5) * S * 2, y + (R() - .5) * S * 1.9, 2 + R() * 6, 1 + R() * 2); }
  if (z === 'dio') { for (const k of g.cells) { const [x, y] = pxk(k); blob(c, '#fff0c0', x - S * .35, y - S * .4, S * .95, S * .8, .36); blob(c, '#43306e', x + S * .5, y + S * .55, S * .8, S * .6, .2); } }
  c.restore(); if (z === 'ink') { trace(c, J); c.strokeStyle = alpha(P.pen, .6); c.lineWidth = 1.2; c.stroke(); }
}
// Fields in the painted country: ripe wheat, green shoots, and ploughland, under low sun
const CROPS = [['#edc044', '#fff0a0', '#a8702a'], ['#e0a838', '#ffe08a', '#96602c'], ['#aebf4c', '#e6ec90', '#6b8a3a'], ['#a8683c', '#dba068', '#663c34'], ['#c9b04a', '#f2e07c', '#8a7430'], ['#f0d068', '#fff4bc', '#b88434']];
function acres(c, g, a, P) {
  const L = yard(g.set, S * .12, .42).map(soften), xs = g.cells.map(pxk), x0 = Math.min(...xs.map(p => p[0])) - S, x1 = Math.max(...xs.map(p => p[0])) + S, y0 = Math.min(...xs.map(p => p[1])) - S, y1 = Math.max(...xs.map(p => p[1])) + S, near = (x, y) => xs.some(p => Math.hypot(p[0] - x, p[1] - y) < S * 1.5);
  const rows = (n, l, d, w, X, Y) => { for (const [col, o] of [[d, .9], [l, -.5]]) { c.strokeStyle = alpha(col, .46); c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const p = X(i), q = Y(i); c.moveTo(p[0] + o, p[1] + o * .6); c.lineTo(q[0] + o, q[1] + o * .6); } c.stroke(); } };
  c.save(); c.translate(3, 4); trace(c, L); c.fillStyle = SH; c.fill(); c.restore(); c.save(); trace(c, L); c.fillStyle = CROPS[0][0]; c.fill(); c.clip();
  if (a === 1) [.02, .2, .38, .56].forEach((d, i) => { const l = L.map(q => inset(q, d * S)), k = CROPS[[0, 2, 5, 1][i]]; if (d > .5 && g.cells.length < 3) return; c.save(); c.translate(1.6, 3); trace(c, l); c.strokeStyle = alpha(COOL, .4); c.lineWidth = 4; c.stroke(); c.restore(); trace(c, l); c.fillStyle = k[0]; c.fill(); c.strokeStyle = lit(P.rock, .5); c.lineWidth = 2; c.stroke(); for (const [e, col] of [[4, k[2]], [6.5, k[1]], [9.5, k[2]], [12, k[1]]]) { trace(c, l.map(q => inset(q, e))); c.strokeStyle = alpha(col, .55); c.lineWidth = 1.1; c.setLineDash([3, 1.6]); c.stroke(); c.setLineDash([]); } });
  else {
    const H = [31, 0, 21, 24][a], sk = .32, s = H * sk, Z = a ? 1 : 1.6; for (let r = Math.floor(y0 / H) - 1; r * H < y1 + H; r++) { const y = r * H; let x = Math.floor((x0 - 60) / 400) * 400 + hash('r' + r) * 20; for (let j = 0; x < x1 + 60; j++) { const id = 'f' + r + '_' + Math.round(x), w = [40, 0, 24, 34][a] + hash(id) * 20; if (near(x + w / 2, y + H / 2)) {
      const k = CROPS[[0, 0, 1, 1, 2, 3, 4, 5][hash(id, 2) * 8 | 0]], u = x, v = y; poly(c, k[0], u, v + H, u + s, v, u + w + s, v, u + w, v + H);
      if (hash(id, 3) < .55) rows(Math.floor(w / 3.6 / Z), k[1], k[2], 1.2 * Z, i => [u + 2 + i * 3.6 * Z, v + H], i => [u + 2 + i * 3.6 * Z + s, v]); else rows(Math.floor(H / 3.4 / Z), k[1], k[2], 1.1 * Z, i => [u + s * (1 - (i * 3.4 * Z + 2) / H), v + 2 + i * 3.4 * Z], i => [u + w + s * (1 - (i * 3.4 * Z + 2) / H), v + 2 + i * 3.4 * Z]);
      line(c, alpha(COOL, .4), 2.4, u + 1.4, v + H, u + s + 1.4, v + 1.2, u + w + s, v + 1.2); line(c, mix(P.grass, '#5d8a3a', .45), a === 2 ? 2.8 : 1.8, u, v + H, u + s, v, u + w + s, v); if (k === CROPS[0] && hash(id, 5) < .5) for (let i = 0; i < 3; i++) { const X = u + 7 + i * 8, Y = v + H * .62; ell(c, alpha(COOL, .35), X + 2, Y + 1, 3, 1.2); poly(c, '#c98a2e', X - 2, Y + 1, X - .6, Y - 3, X + .8, Y - 3, X + 2, Y + 1); poly(c, '#ffe693', X - 2.4, Y - 4.6, X, Y - 2.4, X + 1.6, Y - 5); }
    } x += w; } }
  }
  for (const [x, y] of xs) { blob(c, '#fff0b0', x - S * .4, y - S * .45, S * .9, S * .7, .34); blob(c, '#43306e', x + S * .55, y + S * .55, S * .8, S * .6, .24); }
  c.restore(); c.save(); c.translate(.8, 1.4); trace(c, L); c.strokeStyle = alpha(COOL, .45); c.lineWidth = 3.4; c.stroke(); c.restore(); trace(c, L); c.strokeStyle = [ '#8a6038', lit(P.rock, .4), dim(P.tree2, .1), dim(P.tree2, .05)][a]; c.lineWidth = a === 2 ? 3.6 : 2.6; if (a === 0) c.setLineDash([4, 1.6]); c.stroke(); c.setLineDash([]);
  if (a > 1) for (const l of L) l.forEach((p, i) => { if (i % 2) return; const k = 2.2 + hash(vid(p), 4) * 1.5; ell(c, dim(P.tree, .3), p[0] + .6, p[1] + .6, k * 1.2, k); ell(c, lit(P.tree2, .12), p[0] - .2, p[1] - .6, k, k * .78); ell(c, lit(P.tree2, .5), p[0] - .8, p[1] - 1.2, k * .45, k * .34); });
}
function planks(c, g, P) { for (const [k, n] of joins(g)) { const [x1, y1] = pxk(k), [x2, y2] = pxk(n); line(c, 'rgba(10,30,45,.35)', 13, x1, y1 + 10, x2, y2 + 10); line(c, '#8b6440', 11, x1, y1 + 5, x2, y2 + 5); line(c, '#b58a5a', 9, x1, y1 + 4, x2, y2 + 4); c.setLineDash([1.4, 5]); line(c, 'rgba(60,35,15,.5)', 9, x1, y1 + 4, x2, y2 + 4); c.setLineDash([]); } }

// ---- What a group shares, standing up. Everything goes into one list sorted from back to front ----
function awning(c, X, Y, s, col, P) { c.fillStyle = P.wall; c.fillRect(X - s * .45, Y - s * .5, s * .9, s * .5); for (let i = 0; i < 4; i++) poly(c, i % 2 ? '#fff4dc' : col, X - s * .6 + i * s * .3, Y - s * .42, X - s * .42 + i * s * .22, Y - s * .9, X - s * .2 + i * s * .22, Y - s * .9, X - s * .3 + i * s * .3, Y - s * .42); }
function rampart(g, a, n, P, put, c, col) {
  const stone = ['#8a5d38', '#c9a477', '#aeb4bd', '#e9dcc0'][a], rings = yard(g.set, S * .15, .4);
  if (a === 3) { // a star fort grows points, not more forts
    const star = rings.map(l => l.flatMap((p, i) => { const b = l[(i + 1) % l.length], o = pxk(p.k), e = p.notch ? 1 : 1.12, x = o[0] + (p[0] - o[0]) * e, y = o[1] + (p[1] - o[1]) * e, mx = (p[0] + b[0]) / 2, my = (p[1] + b[1]) / 2, dx = b[0] - p[0], dy = b[1] - p[1], m = Math.hypot(dx, dy); return [[x, y], [mx - dy / m * 8, my + dx / m * 8]]; }));
    const go = (d, col, y = 0) => { c.beginPath(); for (const l of star) { const q = d ? inset(l, d) : l; q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + y)); c.closePath(); } c.fillStyle = col; c.fill(); };
    put(-1e6, () => { go(0, LOOK === 'dio' ? SH : 'rgba(20,30,30,.35)', 9); go(0, '#8d7f6a', 4); go(0, stone); go(5, shade('#e9dcc0', -.16)); go(7.5, mix('#93a869', P.grass, .4)); if (LOOK === 'dio') { c.save(); c.clip(); for (const k of g.cells) { const [x, y] = pxk(k), R = seeded(k, 78); blob(c, '#fff0b0', x - 14, y - 16, S, S * .8, .4); blob(c, '#43306e', x + 18, y + 20, S * .9, S * .7, .22); for (let i = 0; i < 9; i++) blob(c, i % 2 ? '#5f8048' : '#d6da8c', x + (R() - .5) * S * 1.8, y + (R() - .5) * S * 1.7, 9 + R() * 9, 3 + R() * 3, .32); } c.restore(); } }); return;
  }
  const H = [15, 11, 15][a] + n, segs = []; let gate = null;
  for (const l of rings) l.forEach((p, i) => { const b = l[(i + 1) % l.length], s = { p, b, y: Math.max(p[1], b[1]), front: b[0] < p[0] - 1 }; segs.push(s); if (s.front && (!gate || p[1] + b[1] > gate.p[1] + gate.b[1] + 1)) gate = s; });
  if (LOOK === 'dio') put(-9e4, () => { const t = H * 1.5; c.save(); c.fillStyle = 'rgba(44,34,88,.2)'; for (const m of [.62, 1]) { c.beginPath(); for (const { p, b } of segs) { const w = [p, b, [b[0] + t * .6 * m, b[1] + t * .24 * m], [p[0] + t * .6 * m, p[1] + t * .24 * m]]; const r = (b[0] - p[0]) * .24 - (b[1] - p[1]) * .6 > 0 ? w : w.reverse(); r.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...v)); c.closePath(); } c.fill(); } c.restore(); });
  if (LIVE) for (const { p, b } of segs) for (let i = 0; i < 8; i++) { const t = (i + .5) / 8; if (a || !gate || p !== gate.p || t < .3 || t > .7) LIVE.solid(p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t, 6, H); }
  for (const s of segs) put(s.y - (s.front ? 1 : 6), c => { const { p, b } = s, dx = b[0] - p[0], dy = b[1] - p[1], m = Math.hypot(dx, dy);
    if (a === 0) { const k = Math.round(m / 7.6); for (let i = 0; i < k; i++) { const t = i / k; if (s === gate && t > .32 && t < .68) continue; const X = p[0] + dx * t, Y = p[1] + dy * t, h = H * (s.front ? .56 : 1) + (i % 2) * 2.5; line(c, shade(stone, s.front ? .1 - (i % 3) * .06 : -.16), 6.6, X, Y, X, Y - h); if (LOOK === 'dio') { line(c, 'rgba(255,226,160,.38)', 1.8, X - 2.2, Y - 1, X - 2.2, Y - h); line(c, 'rgba(58,50,114,.4)', 1.8, X + 2.4, Y, X + 2.4, Y - h); } poly(c, shade(stone, .32), X - 3.3, Y - h, X, Y - h - 5, X + 3.3, Y - h); } if (s !== gate) { const v = H * (s.front ? .3 : .55); line(c, '#5d3d24', 2, p[0], p[1] - v, b[0], b[1] - v); } }
    else { poly(c, SHD, p[0], p[1], b[0], b[1], b[0] + 5, b[1] + 3, p[0] + 5, p[1] + 3); poly(c, shade(stone, s.front ? dx + dy < -m * .9 ? .04 : -.1 : -.26), p[0], p[1], b[0], b[1], b[0], b[1] - H, p[0], p[1] - H); line(c, shade(stone, .22), 3.4, p[0], p[1] - H, b[0], b[1] - H); const k = Math.round(m / 6); for (let i = 0; i < k; i++) { const t = (i + .5) / k, X = p[0] + dx * t, Y = p[1] + dy * t - H; c.fillStyle = shade(stone, .16); c.fillRect(X - 1.7, Y - 4.6, 3.4, 4); } if (LOOK === 'dio') { poly(c, 'rgba(58,50,114,.2)', p[0], p[1], b[0], b[1], b[0], b[1] - H * .4, p[0], p[1] - H * .4); line(c, 'rgba(255,240,200,.75)', 1.1, p[0], p[1] - H - 1.3, b[0], b[1] - H - 1.3); } if (s.front) for (let i = 0; i < 5; i++) { const t = .12 + i * .19, y = p[1] + dy * t - H * (.3 + (i % 2) * .32); line(c, 'rgba(40,30,30,.2)', 1.1, p[0] + dx * t - 2.5, y, p[0] + dx * t + 2.5, y); }
      if (s === gate) { const X = (p[0] + b[0]) / 2, Y = (p[1] + b[1]) / 2; c.fillStyle = shade(stone, .1); c.fillRect(X - 8, Y - H - 4, 16, H + 5); c.fillStyle = '#3b2a24'; c.beginPath(); c.arc(X, Y - 6, 4.6, Math.PI, 0); c.rect(X - 4.6, Y - 6, 9.2, 7); c.fill(); } } });
  if (a) for (const l of rings) for (const p of l) if (!p.notch && (p.i % 2 === 0 || n > 2)) put(p[1] + 1, c => tower(c, p[0], p[1] + 2, 9, H + 7, stone, a === 2 && n > 1 ? P.roof : 0));
}
function stones(g, n, put) { for (const l of yard(g.set, S * .24, .42)) { const pts = []; l.forEach((p, i) => { const b = l[(i + 1) % l.length], d = Math.hypot(b[0] - p[0], b[1] - p[1]), m = Math.max(1, Math.round(d / (29 - n * 2))); for (let j = 0; j < m; j++) pts.push([p[0] + (b[0] - p[0]) * j / m, p[1] + (b[1] - p[1]) * j / m]); }); pts.forEach(([X, Y], i) => g.cells.some(k => { const [x, y] = pxk(k); return Math.abs(X - x) < 11 && Y > y && Y < y + S; }) || put(Y, c => menhir(c, X, Y, 10.5, 19 + n * 2.5 + hash('st' + i) * 7, '#aaa594'))); } }
// Something real stands on the seam between two joined spaces
function seam(f, a, k, n, i, P, put, tier) {
  const [x1, y1] = pxk(k), [x2, y2] = pxk(n), x = (x1 + x2) / 2, y = (y1 + y2) / 2, R = seeded(EK(k, n), 9), cs = ['#d6455d', '#35b0a7', '#e3a33a', '#7b6ad0'], home = (u, v, s) => { const r = R() < .3 ? shade(P.roof, .16) : P.roof; put(y + v, c => house(c, x + u, y + v, s, s * 1.05, r, P.wall)); };
  if (a === 0) { // one yard running into the next: something the two houses share, never another house
    const Y = y + 10; if (f === 'g') put(Y, c => R() < .5 ? hay(c, x, Y, 7) : LK().tree(c, x, Y, 27, P, 'round', R(), a)); else if (f === 'm') put(Y, c => logs(c, x, Y, 5)); else if (f === 'w') put(Y, c => { soft(c, x, Y, 7); line(c, '#8a5d38', 3.4, x, Y, x, Y - 18); line(c, '#8a5d38', 2.6, x - 7, Y - 13, x + 7, Y - 13); ell(c, '#d9ab45', x, Y - 11, 4.4, 5.6); ell(c, '#e6c270', x, Y - 20, 3, 3.2); });
    else if (f === 'l') for (const s of [-1, 1]) put(y + 5 + s * 12, c => menhir(c, x + s * 3, y + 5 + s * 12, 8, 17)); else if (f === 'town') put(Y, c => { for (const u of [-15, 0, 15]) line(c, '#7d5636', 2.2, x + u, Y + u * .1, x + u, Y - 10 + u * .1); for (const v of [3, 7]) line(c, '#a87b4e', 1.7, x - 16, Y - v - 1.6, x + 16, Y - v + 1.6); });
    if (f !== 't') return;
  }
  if (f === 'g') { if (R() < .55) put(y + 6, c => { ell(c, SHD, x + 3, y + 7, 9, 3); mound(c, x, y + 7, 7, 10, '#e2bd55'); line(c, 'rgba(110,70,20,.4)', 1.2, x - 4, y + 1, x + 4, y + 2); }); else put(y + 6, c => LK().tree(c, x, y + 8, 19, P, 'round', R(), a)); }
  else if (f === 'm') { if (a === 3) put(y + 9, c => { const w = i === 0 ? 34 : 24; c.fillStyle = '#b5614f'; c.fillRect(x - w / 2, y - 5, w, 14); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + w * .1, y - 5, w * .4, 14); for (let j = 0; j < w / 8 - .5; j++) poly(c, '#7d4a45', x - w / 2 + j * 8, y - 5, x - w / 2 + j * 8, y - 12, x - w / 2 + j * 8 + 8, y - 5); c.fillStyle = '#ffe6a0'; for (let j = 0; j < w / 6 - 1; j++) c.fillRect(x - w / 2 + 3 + j * 6, y, 3, 3.4); }); else { home(-7, 0, 12); home(8, 7, 12); put(y + 12, c => { for (let j = 0; j < 4; j++) ell(c, j % 2 ? '#7d5a3c' : '#94704c', x - 6 + j * 3.4, y + 13 - (j === 1 || j === 2 ? 3 : 0), 2.4); }); } }
  else if (f === 't') { put(y + 2, c => { if (a) awning(c, x - 6, y + 2, 14, cs[R() * 4 | 0], P); else { ell(c, '#c98d3a', x, y, 11, 5.6); ell(c, '#b0623f', x - 3, y - 3, 4.2, 4.6); ell(c, '#efe0b8', x + 5, y - 1, 3.6, 3.6); } }); put(y + 11, c => { if (a) awning(c, x + 8, y + 12, 14, cs[R() * 4 | 0], P); });
    put(Math.max(y1, y2) + 24, c => { const Y1 = y1 - 21, Y2 = y2 - 21; c.strokeStyle = '#5a4632'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, Y1); c.quadraticCurveTo(x, (Y1 + Y2) / 2 + 14, x2, Y2); c.stroke(); for (let j = 1; j < 8; j++) { const t = j / 8, X = (1 - t) ** 2 * x1 + 2 * t * (1 - t) * x + t * t * x2, Y = (1 - t) ** 2 * Y1 + 2 * t * (1 - t) * ((Y1 + Y2) / 2 + 14) + t * t * Y2; poly(c, cs[j % 4], X - 2.6, Y, X + 2.6, Y, X, Y + 5.4); } }); }
  else if (f === 'l') { const dx = (x2 - x1) / S, dy = (y2 - y1) / S; for (const s of [-1, 1]) for (const t of [-.3, 0, .3]) { const X = x + dx * S * t - dy * 6 * s, Y = y + 5 + dy * S * t + dx * 6 * s; if (a === 2) { if (!t) put(Y, c => LK().tree(c, X, Y, 15, P, 'cypress', 0, a)); } else put(Y, c => { ell(c, SHD, X + 2, Y, 4, 1.6); c.fillStyle = '#fff1d2'; c.fillRect(X - 1.7, Y - 11, 3.4, 11); c.fillRect(X - 2.8, Y - 12.6, 5.6, 2.2); }); } }
  else if (f === 'w') { for (const [u, v] of [[-8, 1], [7, 8]]) put(y + v, c => { ell(c, SHD, x + u + 3, y + v, 9, 3); poly(c, '#e8dcc2', x + u - 8, y + v, x + u, y + v - 12, x + u + 8, y + v); poly(c, 'rgba(0,0,0,.18)', x + u, y + v - 12, x + u + 8, y + v, x + u + 2, y + v); poly(c, '#3b2a24', x + u - 2, y + v, x + u, y + v - 6, x + u + 2, y + v); }); }
  else if (f === 'town') { home(-9, -6, 11); home(6, -1, 12); home(-3, 8, 12); if (tier > 1) home(12, 9, 10); }
}
