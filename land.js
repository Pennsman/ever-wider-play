// Ever Wider: the land itself, for the painted look. Brushwork, trees, hills, mountains and clouds are painted once
// onto small canvases and stamped from there, so the country can be rich and still quick to repaint.
const WARM = '#ffe2a0', COOL = '#3a3272', SH = 'rgba(44,34,88,.27)', CUTS = {};
const lit = (col, k) => mix(col, WARM, k), dim = (col, k) => mix(col, COOL, k);
// One small painting, kept. The origin sits at ox, oy; q: canvas pixels per world unit
function cut(id, w, h, ox, oy, q, draw) {
  if (CUTS[id]) return CUTS[id]; const cv = document.createElement('canvas'); cv.width = Math.ceil(w * q); cv.height = Math.ceil(h * q); const c = cv.getContext('2d'); c.scale(q, q); c.translate(ox, oy); c.lineJoin = c.lineCap = 'round'; draw(c, seeded(id));
  return CUTS[id] = { cv, w, h, ox, oy };
}
let VIEW = null; // while only part of the map is repainted: [x0, y0, x1, y1], and stamps outside it are skipped
const press = (c, s, x, y, k = 1, l = k) => { if (VIEW && (x - s.ox * k > VIEW[2] || y - s.oy * l > VIEW[3] || x + (s.w - s.ox) * k < VIEW[0] || y + (s.h - s.oy) * l < VIEW[1])) return; c.drawImage(s.cv, x - s.ox * k, y - s.oy * l, s.w * k, s.h * l); };
const blob = (c, col, x, y, rx, ry, al) => { c.globalAlpha = al; press(c, cut('blob' + col, 64, 64, 32, 32, 1, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 32), h = toHex(col); [1, .86, .5, .16, 0].forEach((v, i) => g.addColorStop(i / 4, alpha(h, v))); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); }), x, y, rx / 32, ry / 32); c.globalAlpha = 1; };
const sweep = (x, y) => (Math.sin(x * .0067 + y * .0049 + 1) + .8 * Math.sin(y * .0083 - x * .0041 + 2.1) + .45 * Math.sin(x * .0142 - y * .0063)) / 2.1; // broad light and dark over the country, -1 to 1

// ---- Brushwork: one tile for each kind of ground ----
const BT = 512;
function brush(c, a, t, P) {
  const b = toHex(P[t]), s = cut('br' + a + t + b, BT, BT, 0, 0, 1.5, (c, R) => {
    c.fillStyle = b; c.fillRect(0, 0, BT, BT); const all = (x, y, m, f) => { for (const u of x < m ? [0, BT] : x > BT - m ? [0, -BT] : [0]) for (const v of y < m ? [0, BT] : y > BT - m ? [0, -BT] : [0]) f(x + u, y + v); };
    const go = (n, col, al, w, len, ang, bow = .1) => { for (let i = 0; i < n; i++) { const x = R() * BT, y = R() * BT, g = ang + (R() - .5) * .5, l = len * (.5 + R()), k = col[R() * col.length | 0], lw = w * (.5 + R()), u = Math.cos(g) * l, v = Math.sin(g) * l, o = (R() - .5) * l * bow * 4; c.strokeStyle = alpha(toHex(k), al * (.5 + R() * .5)); c.lineWidth = lw; all(x, y, l + lw + 4, (X, Y) => { c.beginPath(); c.moveTo(X - u, Y - v); c.quadraticCurveTo(X + v * .3 + o * .3, Y - u * .1 + o, X + u, Y + v); c.stroke(); }); } };
    const L = lit(b, .45), L2 = lit(b, .2), D = dim(b, .3), D2 = dim(b, .14);
    if (t === 'water' && a === 5) return starTile(c, R, go, all, b, BT);
    if (t === 'water') { go(150, [shade(b, .1), D2, mix(b, '#2fd0c0', .2)], .16, 17, 46, 0, .05); go(210, [shade(b, .26), mix(b, '#8ff0e0', .3)], .28, 1.5, 12, 0, .16); go(170, [dim(b, .4)], .26, 1.6, 13, 0, .16); go(46, ['#fff3cf'], .5, 1.2, 3.4, 0, .1); return; }
    go(170, [L2, D2, t === 'grass' ? mix(b, '#e8c84a', .35) : L2, mix(b, a === 1 ? '#d9743a' : '#4c9a6a', t === 'snow' ? .06 : .18)], .2, 20, 26, -.2); go(240, [L, D2, D, L2], .17, 6, 15, -.25); go(300, [L, D], .2, 2, 7, -.3);
    if (t === 'grass') { go(420, [D, dim(b, .42), L], .34, 1, 2.6, -1.45, .1); }
    else if (t === 'forest') { go(420, [D, dim(b, .5)], .3, 3.4, 3, .3); go(150, [L], .34, 1.5, 2, -.6); }
    else if (t === 'dry') { for (let y = 4; y < BT; y += 8 + R() * 6) { const p = R() * TAU, m = 2 + (R() * 3 | 0); for (const [k, o, al] of [[D, 0, .26], [L, 1.7, .4]]) { c.strokeStyle = alpha(toHex(k), al); c.lineWidth = 1.2; c.beginPath(); for (let x = -8; x <= BT + 8; x += 8) c.lineTo(x, y + o + Math.sin(x / BT * TAU * m + p) * 6 + Math.sin(x / BT * TAU * 7 + p) * 1.6); c.stroke(); } } }
    else if (t === 'snow') { go(90, ['#aebfe4'], .3, 9, 24, -.12); go(90, ['#ffffff'], .7, 6, 22, -.12); go(60, ['#fff0d0'], .5, 3, 12, -.12); }
    else if (t === 'marsh') { go(150, [mix(b, P.water, .5)], .28, 5, 15, 0, .04); go(260, [D, L], .3, 1.1, 3.4, -1.4); }
    else if (t === 'hill') { go(200, [D, L], .3, 1.3, 9, .5); go(240, [D], .3, 1, 2.4, -1.4); }
    else for (let i = 0; i < 260; i++) { const x = R() * BT, y = R() * BT, s = 1 + R() * 3.4; all(x, y, 6, (X, Y) => { ell(c, alpha(D, .5), X + 1, Y + .7, s, s * .6); ell(c, R() < .5 ? alpha(L, .8) : lit(P.rock, .1), X, Y, s * .85, s * .5); }); }
  });
  if (!s.pat) { s.pat = c.createPattern(s.cv, 'repeat'); s.pat.setTransform(new DOMMatrix().scale(1 / 1.5)); } return s.pat;
}
// A ragged dab of one colour, for letting one ground wander into the next
const dab = (col, n) => cut('dab' + n + col, 40, 40, 20, 20, 2, (c, R) => { for (let i = 0; i < 20; i++) { const g = R() * TAU, r = Math.sqrt(R()) * 13; ell(c, alpha(toHex(col), .3 + R() * .3), Math.cos(g) * r, Math.sin(g) * r * .8, 2 + R() * 5 * (1 - r / 20), 1.4 + R() * 3); } });
const LAYERS = ['dry', 'snow', 'grass', 'marsh', 'hill', 'forest', 'mtn'];
function sweeps(c, land, al = 1) {
  const xs = [...land].map(pxk); if (!xs.length) return; const [x0, y0, x1, y1] = [Math.min(...xs.map(p => p[0])) - S, Math.min(...xs.map(p => p[1])) - S, Math.max(...xs.map(p => p[0])) + S, Math.max(...xs.map(p => p[1])) + S];
  const u = 14, f = v => Math.floor(v / 280) * 280, X = f(x0), Y = f(y0), w = (f(x1) + 280 - X) / u, h = (f(y1) + 280 - Y) / u;
  const s = cut(['sweep', X, Y, w, h].join(), w, h, 0, 0, 1, c => { const d = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = sweep(X + (i + .5) * u, Y + (j + .5) * u), p = (j * w + i) * 4, m = v > 0 ? [255, 226, 140, v * 92] : [40, 40, 104, -v * 96]; for (let n = 0; n < 4; n++) d.data[p + n] = m[n]; } c.putImageData(d, 0, 0); });
  c.globalAlpha = al; c.drawImage(s.cv, X, Y, w * u, h * u); c.globalAlpha = 1;
}
function landscape(c, L, P, a, G) {
  const { wet, land, all } = G, D = L.loops(land), sand = lit(P.dry, .25);
  if (wet.size) {
    trace(c, L.loops(wet)); c.fillStyle = c.strokeStyle = brush(c, a, 'water', P); c.lineWidth = 3; c.fill(); c.stroke(); c.save(); c.clip();
    const deeps = [...wet].filter(k => nbs(k).every(n => wet.has(n) || !all.has(n))); for (const k of deeps) { const [x, y] = pxk(k); blob(c, dim(shade(P.water, -.45), .2), x, y, S * 1.9, S * 1.7, .8); } if (a < 5) for (const k of deeps) { const [x, y] = pxk(k); // the high seas: darker, with a swell on them
      c.strokeStyle = alpha(mix(P.water, '#d8f4f2', .6), .62); c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const X = x + (hash(k, 300 + i) - .5) * S * 1.1 - 9, Y = y + (i - 1) * S * .5 + (hash(k, 310 + i) - .5) * 9; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 4.5, Y - 6, X + 9, Y); c.quadraticCurveTo(X + 13.5, Y - 6, X + 18, Y); c.stroke(); } }
    trace(c, D); for (const [w, col, al] of [[98, .26, .18], [74, .38, .2], [53, .52, .24], [35, .68, .28], [21, .9, .36]].map(([w, k, al]) => [w, mix(P.water, a === 5 ? '#8f8aff' : '#8fe6cb', k), al])) { c.strokeStyle = alpha(col, al); c.lineWidth = w; c.stroke(); }
    trace(c, D.map(l => inset(l, -15))); c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 1.2; c.setLineDash([16, 9, 5, 12]); c.stroke(); trace(c, D.map(l => inset(l, -10))); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.setLineDash([26, 6, 11, 5]); c.stroke(); c.setLineDash([]);
    c.translate(1, 3); trace(c, D); c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 13.5; c.stroke(); c.strokeStyle = dim(sand, .22); c.lineWidth = 11; c.stroke(); c.strokeStyle = sand; c.lineWidth = 8.4; c.stroke(); c.restore();
  }
  c.save(); c.translate(.6, 4); trace(c, D); c.fillStyle = dim(shade(P.hill, -.3), .3); c.fill(); c.restore();
  trace(c, D); c.save(); c.clip(); for (const k of land) { const [x, y] = pxk(k); hexPath(c, x, y, S * .9); c.fillStyle = P[L.T[k]]; c.fill(); }
  const gs = comps([...land], k => L.T[k]).map(g => ({ g, l: L.loops(g.set) })).sort((p, q) => LAYERS.indexOf(p.g.id) - LAYERS.indexOf(q.g.id));
  for (const { g, l } of gs) { trace(c, l); c.fillStyle = c.strokeStyle = brush(c, a, g.id, P); c.lineWidth = 1.5; c.fill(); c.stroke(); }
  for (const { g, l } of gs) for (const o of l) for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length], id = vid(p), dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1; if (!land.has(pixHex(p[0] + dx / 2 + dy / m * 12, p[1] + dy / 2 - dx / m * 12))) continue; const R = seeded(id, 17); for (let j = 0; j < 2; j++) { const t = (j + R()) / 2, d = R() * 12 - 5, s = .55 + R() * .5; press(c, dab(P[g.id], R() * 3 | 0), p[0] + dx * t + dy / m * d, p[1] + dy * t - dx / m * d, s, s); } }
  for (const k of land) {
    const [x, y] = pxk(k), t = L.T[k], R = seeded(k, 31);
    if (t === 'forest') blob(c, dim(P.tree, .35), x + 3, y + 5, S * 1.12, S * 1.05, .6); else if (t === 'mtn') { blob(c, dim(P.rock, .45), x + 8, y + 9, S * 1.25, S * 1.1, .5); } else if (t === 'hill') { blob(c, lit(P.hill, .6), x - 10, y - 10, S, S * .8, .45); blob(c, dim(P.hill, .5), x + 13, y + 15, S, S * .75, .42); }
    for (let i = 0; i < 4; i++) { const w = 9 + R() * 17, u = R() < .55; blob(c, u ? lit(P[t], .5) : dim(P[t], .3), x + (R() - .5) * S * 2, y + (R() - .5) * S * 1.9, w * 1.4, w * .55, u ? .36 : .3); }
  }
  sweeps(c, land);
  trace(c, D); c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,240,190,.4)'; c.stroke(); c.restore();
}

// ---- Trees ----
const WOODS = [{ round: ['oak', 'oak', 'birch', 'bush'], pine: ['pine', 'spruce'] }, { round: ['olive', 'oak'], cypress: ['cypress', 'cypress', 'stone'] }, { round: ['oak', 'birch'], pine: ['spruce', 'pine', 'spruce', 'larch'] }, { round: ['oak', 'poplar', 'oak', 'bush'] }, { round: ['oak', 'poplar', 'birch', 'bush'], pine: ['larch', 'spruce'] }, { round: ['oak', 'olive', 'bush'], pine: ['larch', 'pine'] }];
function crown(c, s, B, col, R, k = 1) {
  const g = (f, o, q) => { c.fillStyle = f; c.beginPath(); for (const [x, y, r] of B) { const X = (x + o) * s, Y = (y + o * 1.2) * s; c.moveTo(X + r * q * s, Y); c.arc(X, Y, r * q * s, 0, TAU); } c.fill(); };
  g(dim(shade(col, -.2), .5), 0, 1.05); g(dim(col, .12), -.028, .9); g(lit(col, .2 * k), -.075, .68); g(lit(col, .46 * k), -.11, .36);
  for (let i = 0; i < 26; i++) { const [x, y, r] = B[R() * B.length | 0], h = R() * TAU, m = Math.sqrt(R()) * r * .85, X = x + Math.cos(h) * m, Y = y + Math.sin(h) * m; ell(c, Math.cos(h) + Math.sin(h) < .1 ? alpha(lit(col, .62), .6) : alpha(dim(shade(col, -.2), .4), .45), X * s, Y * s, s * .03, s * .021); }
}
function growTree(c, s, kind, P, v, R) {
  const cold = P.tree2 === COLD.tree2 || P.tree === '#7d9aa0', T = toHex(shade(P.tree, v * .13)), T2 = toHex(shade(P.tree2, v * .14)), bark = dim(P.trunk, .1), stem = (w, h, col = bark) => { poly(c, col, -s * w, 0, -s * w * .6, -s * h, s * w * .6, -s * h, s * w, 0); poly(c, alpha(COOL, .4), s * w * .15, 0, s * w * .1, -s * h, s * w * .6, -s * h, s * w, 0); };
  if (kind === 'pine' || kind === 'spruce' || kind === 'larch') {
    const W = kind === 'spruce' ? .3 : .4, H = kind === 'spruce' ? 1.32 : 1.14, col = kind === 'larch' ? mix(T, '#d9a63a', .55) : T, n = kind === 'spruce' ? 5 : 4; stem(.06, .3);
    for (let i = 0; i < n; i++) { const t = i / n, w = s * W * (1 - t * .78), y = -s * (.12 + t * (H - .3)), h = s * (H * .44 - t * .1), z = 5, L = [], Q = []; for (let j = 0; j <= z; j++) { const u = j / z; L.push(-w * (1 - u), y + (j % 2 ? -s * .035 : s * .02) + u * s * .05); Q.push(w * u, y + (j % 2 ? s * .02 : -s * .035) + (1 - u) * s * .05); }
      poly(c, alpha(dim(shade(col, -.35), .5), .55), -w * .86, y + s * .06, 0, y - h * .4, w * .92, y + s * .06); poly(c, dim(shade(col, -.1), .42), 0, y - h, ...Q); poly(c, lit(col, .1 + t * .2), 0, y - h, ...L, s * .05, y + s * .05); poly(c, lit(col, .4 + t * .15), 0, y - h, -w * .8, y - s * .01, -w * .42, y - h * .3);
      if (cold) { poly(c, '#ffffff', 0, y - h, -w * .85, y - s * .03, -w * .3, y - h * .34); poly(c, '#c3cdee', 0, y - h, w * .5, y - h * .28, w * .1, y - h * .4); } }
  } else if (kind === 'cypress' || kind === 'poplar') {
    const col = kind === 'poplar' ? T2 : T, w = kind === 'poplar' ? .23 : .19, f = (k, m, o) => { c.fillStyle = k; c.beginPath(); c.moveTo(o * s, -s * 1.3); c.bezierCurveTo((o - w * m * 1.1) * s, -s * .86, (o - w * m * 1.35) * s, -s * .2, o * s, -s * .1); c.bezierCurveTo((o + w * m * 1.35) * s, -s * .2, (o + w * m * 1.1) * s, -s * .86, o * s, -s * 1.3); c.fill(); };
    stem(.05, .2); f(dim(shade(col, -.18), .45), 1, 0); f(dim(col, .05), .72, -.035); f(lit(col, .36), .32, -.075); for (let i = 0; i < 12; i++) { const y = -s * (.25 + R() * .85), x = (R() - .5) * s * w; line(c, x < 0 ? alpha(lit(col, .6), .6) : alpha(dim(shade(col, -.3), .5), .5), s * .025, x, y, x + s * .01, y - s * .1); }
  } else if (kind === 'stone') { stem(.045, .8); line(c, bark, s * .04, 0, -s * .55, -s * .2, -s * .82); line(c, bark, s * .04, 0, -s * .6, s * .2, -s * .82); crown(c, s, [[-.3, -.86, .15], [-.1, -.95, .19], [.14, -.94, .19], [.32, -.85, .14], [0, -.85, .16]], T2, R); }
  else if (kind === 'palm') { c.strokeStyle = bark; c.lineWidth = s * .08; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .02, -s * .5, s * .14, -s * .92); c.stroke(); for (const [u, v] of [[.5, .12], [.42, .34], [.12, .4], [-.5, .16], [-.36, .34], [-.4, -.14], [.4, -.16], [.02, -.26]]) { const x = s * .14, y = -s * .92; c.fillStyle = u > .1 ? dim(T2, .35) : lit(T2, .3); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * s * .5, y + v * s * .2 - s * .2, x + u * s, y + v * s); c.quadraticCurveTo(x + u * s * .5, y + v * s * .2 - s * .04, x, y); c.fill(); } }
  else {
    const B = { oak: [[-.24, -.5, .24], [.24, -.48, .23], [0, -.52, .27], [-.12, -.76, .24], [.14, -.74, .23], [0, -.92, .17]], birch: [[-.12, -.5, .18], [.12, -.48, .18], [0, -.72, .21], [.03, -.96, .14]], olive: [[-.3, -.5, .19], [.3, -.48, .18], [-.1, -.64, .22], [.14, -.62, .21]], bush: [[-.2, -.24, .22], [.2, -.23, .21], [0, -.4, .24]] }[kind];
    if (kind === 'birch') { stem(.045, .5, '#efe6d6'); for (let i = 1; i < 4; i++) line(c, 'rgba(70,56,70,.6)', s * .018, -s * .03, -s * i * .1, 0, -s * i * .1); } else if (kind === 'olive') { c.lineCap = 'round'; line(c, bark, s * .1, 0, 0, -s * .04, -s * .22, -s * .16, -s * .45); line(c, bark, s * .07, -s * .03, -s * .2, s * .14, -s * .45); } else if (kind === 'oak') stem(.08, .45);
    crown(c, s, B, kind === 'birch' ? mix(T2, '#c9c23e', .42) : kind === 'olive' ? mix(T2, '#b9bf94', .42) : v > .55 ? mix(T2, '#a6a83a', .3) : T2, R, cold ? .6 : 1);
    if (cold) for (const [x, y, r] of B) if (y < -.6 || kind === 'bush') { ell(c, '#ffffff', (x - .05) * s, (y - r * .55) * s, r * s * .62, r * s * .34); ell(c, 'rgba(180,192,232,.8)', (x + r * .3) * s, (y - r * .32) * s, r * s * .36, r * s * .16); }
  }
}
function plantTree(c, x, y, s, P, kind, v, a = 0, bare) {
  const set = (WOODS[a] || WOODS[0])[kind], sp = set ? set[Math.floor(Math.abs(v) * 971) % set.length] : kind === 'round' ? 'oak' : kind, z = [10, 14, 19, 25, 34].find(n => n >= s * .93) || 46, b = Math.max(-1, Math.min(1, Math.round(v * 2) / 2));
  if (!bare) treeShade(c, x, y, s); press(c, cut(['tree', sp, z, b, P.tree, P.tree2, P.trunk].join(), z * 1.5, z * 1.6, z * .75, z * 1.5, 2.6, (c, R) => growTree(c, z, sp, P, b, R)), x, y, s / z);
}
const treeShade = (c, x, y, s) => { c.globalAlpha = .62; press(c, cut('tshade', 60, 26, 14, 9, 2, c => { c.shadowColor = SH; c.shadowBlur = 5; c.shadowOffsetX = 400; c.fillStyle = '#000'; c.translate(-200, 0); c.save(); c.rotate(.24); c.beginPath(); c.ellipse(16, 0, 19, 5.4, 0, 0, TAU); c.fill(); c.restore(); }), x, y, s / 27); c.globalAlpha = 1; };

// ---- Hills and mountains ----
function hillShade(c, x, y, w, h) { blob(c, '#3c3078', x + w * .42, y + h * .06, w * 1.28, h * .62, .42); }
function hillock(c, x, y, w, h, col, seedv, green) {
  const n = Math.floor(Math.abs(x * 7.3 + y * 3.1)) % 4, b = toHex(col), W = 24, H = 17;
  press(c, cut(['hill', n, b, green].join(), 60, 32, 30, 25, 3, (c, R) => {
    const j = (R() - .5) * 6, dome = m => { c.beginPath(); c.moveTo(-W * m, 3); c.bezierCurveTo(-W * m * .72, -H * 1.1 * m, (-5 + j) * m, -H * 1.42 * m, (7 + j) * m, -H * .96 * m); c.bezierCurveTo((13 + j * .5) * m, -H * .72 * m, W * .8 * m, -H * .3 * m, W * 1.08 * m, 3); c.closePath(); };
    const g = c.createLinearGradient(-15, -17, 19, 6); g.addColorStop(0, lit(b, .62)); g.addColorStop(.34, lit(b, .22)); g.addColorStop(.6, b); g.addColorStop(1, dim(shade(b, -.12), .42)); c.fillStyle = g; dome(1); c.fill(); c.save(); c.clip();
    c.fillStyle = alpha(COOL, .17); c.beginPath(); c.moveTo(7 + j, -H); c.bezierCurveTo(3 + j, -9, 9 + j, -4, 3, 5); c.lineTo(34, 5); c.lineTo(24, -H); c.fill();
    for (let i = 0; i < 46; i++) { const X = (R() - .5) * 48, Y = 2 - R() * 21, dk = X > 4; line(c, dk ? alpha(dim(shade(b, -.2), .5), .5) : alpha(i % 3 ? toHex(shade(b, -.24)) : lit(b, .8), .5), .9, X, Y, X + 1 + X * .05, Y - 2.6); } if (green) for (let i = 0; i < 9; i++) { const X = (R() - .5) * 40, Y = -R() * 13; ell(c, alpha(X > 4 ? dim(green, .35) : lit(green, .2), .55), X, Y, 2 + R() * 4, 1 + R() * 1.6); }
     c.restore();
    c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, -5, 0, 4); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = f; c.fillRect(-30, -5, 60, 14);
  }), x, y + 2, w / W, h / H * .95);
}
function peakShade(c, x, y, w, h) { press(c, cut('pshade', 110, 50, 34, 14, 2, c => { c.shadowColor = SH; c.shadowBlur = 7; c.shadowOffsetX = 600; c.translate(-300, 0); poly(c, '#000', -26, 0, 24, -4, 58, 14, 44, 20, 14, 12); }), x, y, w / 42, h / 40); }
function crag(c, x, y, w, h, P, snow, a = 0) {
  const n = Math.floor(Math.abs(x * 5.7 + y * 9.1)) % 6, W = 44, H = 46;
  press(c, cut(['peak', n, P.rock, P.snow, P.mtn, snow ? 1 : 0].join(), 64, 58, 32, 52, 3, (c, R) => {
    const r = P.rock, j = () => R() - .5, top = [j() * 5, -H], L = [[-W * .63, 2], [-W * (.47 + j() * .06), -H * .22], [-W * (.36 + j() * .05), -H * (.4 + j() * .06)], [-W * (.2 + j() * .05), -H * (.62 + j() * .07)], [-W * .09, -H * (.86 + j() * .05)]], Q = [[W * .08, -H * (.85 + j() * .06)], [W * (.2 + j() * .05), -H * (.66 + j() * .08)], [W * (.33 + j() * .05), -H * (.43 + j() * .08)], [W * (.48 + j() * .05), -H * .2], [W * .65, 2]];
    const M = [[top[0] + W * .05, -H * .82], [top[0] - W * .02, -H * .62], [W * (.11 + j() * .06), -H * .4], [W * .02 + j() * 4, -H * .2], [W * .12, 3]], flat = p => p.flat();
    let g = c.createLinearGradient(-6, -H, -10, 2); g.addColorStop(0, lit(r, .5)); g.addColorStop(.55, lit(r, .26)); g.addColorStop(1, mix(r, P.mtn, .6)); poly(c, g, ...flat(L), ...top, ...flat(M));
    g = c.createLinearGradient(6, -H, 14, 2); g.addColorStop(0, dim(shade(r, -.16), .5)); g.addColorStop(.6, dim(shade(r, -.05), .4)); g.addColorStop(1, dim(P.mtn, .16)); poly(c, g, ...top, ...flat(Q), ...flat(M.slice().reverse()));
    for (let i = 0; i < 3; i++) { const p = L[3 - i], u = p[0] + 2, v = p[1] + 3, l = H * (.2 + R() * .14); poly(c, alpha(dim(r, .7), .34), u, v, u + 5 + R() * 3, v + l * .5, u + 1 + R() * 4, v + l * 1.25, u - 2.4, v + l * .7); poly(c, alpha(lit(r, .85), .45), u, v, u - 2.4, v + l * .7, u - 6 - R() * 2, v + l * .9); }
    for (let i = 0; i < 3; i++) { const p = Q[1 + i], u = p[0] - 2, v = p[1] + 2, l = H * (.17 + R() * .1); poly(c, alpha(lit(r, .3), .3), u, v, u - 5 - R() * 3, v + l * .9, u - 1, v + l * 1.2); poly(c, alpha(dim(shade(r, -.3), .7), .35), u, v, u - 1, v + l * 1.2, u + 5, v + l); }
    for (let i = 0; i < 9; i++) { const X = -W * .4 + R() * W * .75, Y = -H * R() * .4; line(c, alpha(X < 3 ? dim(r, .6) : dim(shade(r, -.4), .6), .35), .8, X, Y, X + 4 + R() * 4, Y + 1.6); }
    if (snow) { const s = [.52, .6, .44, .56][n % 4] * H, zig = (x0, x1, y0, k) => { const o = []; for (let i = 0; i <= k; i++) { const u = i / k; o.push(x0 + (x1 - x0) * u, y0 + (i % 2 ? 5 + R() * 3 : -1 - R() * 2)); } return o; }; c.save(); c.beginPath(); for (const p of [...L, top, ...Q]) c.lineTo(...p); c.closePath(); c.clip(); const wl = W * .27, wr = W * .31, b = -H + s * .72; poly(c, '#fffaee', ...top, M[0][0], M[0][1], M[1][0], b + 3, ...zig(M[1][0], -wl - 4, b, 4), -W * .3, -H); poly(c, '#aebbe6', ...top, M[0][0], M[0][1], M[1][0], b + 3, ...zig(M[1][0], wr + 4, b - 1, 4), W * .3, -H); poly(c, 'rgba(150,164,214,.55)', -W * .12, -H * .82, -W * .05, -H * .7, -W * .12, b + 2, -W * .16, b); c.restore(); }
    c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...L[1]); for (const p of [L[2], L[3], L[4], top]) c.lineTo(...p); c.stroke();
    c.globalCompositeOperation = 'destination-out'; g = c.createLinearGradient(0, -8, 0, 4); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); c.fillStyle = g; c.fillRect(-32, -8, 64, 14);
  }), x, y + 1, w / 42, h / H);
}

// ---- What lives on the ground ----
function meadow(c, x, y, k, P, a, busy, spots) {
  const R = seeded(k, 61), b = P.grass, tuft = (n, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const [X, Y] of spots(n)) for (const u of [-2.2, -.8, .8, 2.2]) { c.moveTo(X + u, Y); c.quadraticCurveTo(X + u * 1.1, Y - 3.5, X + u * 1.9, Y - 5.5 + Math.abs(u)); } c.stroke(); };
  tuft(busy ? 3 : 5, alpha(dim(shade(b, -.12), .22), .7), 1); tuft(busy ? 2 : 4, alpha(lit(b, .5), .8), 1);
  if (b !== COLD.grass && R() < (busy ? .3 : .62)) { const set = [['#fff6d0', '#f7b3c6', '#ffffff', '#f4cf4a'], ['#e0563a', '#f6d36a', '#fff1d2'], ['#c7b5ea', '#ffffff', '#e9d36a'], ['#fff3c0', '#f0948a', '#ffffff']][era(a)], col = set[R() * set.length | 0], [[X, Y]] = spots(1).concat([[x, y - S * .7]]), n = 9 + R() * 9; for (let i = 0; i < n; i++) { const g = R() * TAU, r = Math.sqrt(R()) * 15, u = X + Math.cos(g) * r * 1.3, v = Y + Math.sin(g) * r * .6, m = 1 + R() * .7; ell(c, 'rgba(44,40,70,.25)', u + .8, v + .9, m, m * .6); ell(c, i % 4 ? col : lit(col, .4), u, v, m, m * .85); } }
  if (R() < .22) for (const [X, Y] of spots(1)) stone(c, X, Y, 3 + R() * 2.4, P);
}
function stone(c, x, y, s, P) { ell(c, SH, x + s * .8, y + s * .2, s * 1.4, s * .5); const r = lit(P.rock, .12); poly(c, dim(r, .35), x - s, y, x - s * .7, y - s * .7, x + s * .2, y - s, x + s, y - s * .3, x + s * .9, y + s * .2); poly(c, lit(r, .4), x - s, y, x - s * .7, y - s * .7, x + s * .2, y - s, x + s * .1, y - s * .3, x - s * .4, y + s * .1); }
function dunes(c, x, y, k, P, a, busy, spots) {
  const R = seeded(k, 62), b = P.dry; for (const [X, Y] of spots(busy ? 2 : 5)) { const w = 13 + R() * 12, h = w * .36; c.fillStyle = alpha(dim(shade(b, -.1), .4), .42); c.beginPath(); c.moveTo(X - w * .2, Y - h); c.quadraticCurveTo(X + w * .5, Y - h * .4, X + w, Y + 2); c.quadraticCurveTo(X + w * .3, Y + h * .4, X - w * .1, Y + h * .1); c.quadraticCurveTo(X + w * .2, Y - h * .4, X - w * .2, Y - h); c.fill(); c.fillStyle = alpha(lit(b, .8), .55); c.beginPath(); c.moveTo(X - w, Y + 1); c.quadraticCurveTo(X - w * .6, Y - h * .9, X - w * .2, Y - h); c.quadraticCurveTo(X + w * .2, Y - h * .4, X - w * .1, Y + h * .1); c.quadraticCurveTo(X - w * .5, Y - h * .1, X - w, Y + 1); c.fill(); }
  if (R() < .6) for (const [X, Y] of spots(1)) { c.strokeStyle = alpha(dim(shade(b, -.3), .4), .55); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 5; i++) { const g = i * TAU / 5 + R(), l = 6 + R() * 6, u = X + Math.cos(g) * l, v = Y + Math.sin(g) * l * .55; c.moveTo(X, Y); c.lineTo(u, v); c.lineTo(u + Math.cos(g + .7) * 5, v + Math.sin(g + .7) * 3); c.moveTo(u, v); c.lineTo(u + Math.cos(g - .7) * 5, v + Math.sin(g - .7) * 3); } c.stroke(); }
  for (const [X, Y] of spots(2)) if (R() < .5) stone(c, X, Y, 2.4 + R() * 2.4, P); else { c.strokeStyle = mix(P.tree2, b, .35); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(X, Y); c.lineTo(X + (i - 2.5) * 1.7, Y - 5 + Math.abs(i - 2.5)); } c.stroke(); }
}
function pool(c, x, y, s, P) { ell(c, alpha(dim(shade(P.marsh, -.3), .3), .6), x, y, s * 1.12, s * .5); ell(c, toHex(shade(P.water, -.05)), x, y + .8, s, s * .42); ell(c, alpha(mix(P.water, '#d8f6e2', .55), .75), x - s * .2, y + s * .12, s * .62, s * .2); line(c, 'rgba(255,255,255,.7)', 1, x - s * .5, y + .6, x - s * .1, y + .6); for (const [u, v] of [[.4, -.05], [.6, .12], [.28, .2]]) ell(c, lit(P.tree2, .25), x + s * u, y + s * v, 1.9, 1); }
function reeds(c, x, y, h, P, i) { c.lineCap = 'round'; for (const [u, l, t] of [[-2.4, .8, -2], [0, 1.1, .8], [2, .9, 2.6], [3.4, .6, 4]]) { c.strokeStyle = u < 0 ? lit(P.tree2, .4) : dim(P.tree, .1); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x + u, y); c.quadraticCurveTo(x + u, y - h * l * .6, x + u + t, y - h * l); c.stroke(); } c.lineCap = 'butt'; if (i % 3) { ell(c, '#6d3f28', x + .8, y - h * 1.12, 1.4, 3); ell(c, '#b5764a', x + .4, y - h * 1.16, .5, 2); } }
function drift(c, x, y, w) { blob(c, '#7886ce', x + w * .3, y + w * .16, w * 1.5, w * .5, .5); blob(c, '#ffffff', x - w * .1, y - w * .05, w * 1.5, w * .46, 1); }

// ---- Fog ----
const SKY = [['#7fa99c', '#dfe8c8', '#2c5551'], ['#b98468', '#ffdcae', '#5a3028'], ['#8794bd', '#f3e6ea', '#3a4468'], ['#7fb0b2', '#f6eed2', '#1d5466'], ['#a08c8c', '#f6d9b8', '#4a3640'], ['#5f56a8', '#e2b4e6', '#1c1850']]; // mid, sunlit top, underside
function cloud(a, n, far) {
  const f0 = palOf(a).fog, q = v => far ? mix(v, f0, .52) : v, [m, l, u] = SKY[a].map(q); return cut('cloud' + a + n + !!far, 150, 92, 75, 54, 1, (c, R) => {
    const B = [], z = 4 + n % 2; for (let i = 0; i < z; i++) { const t = i / (z - 1) * 2 - 1, r = (1 - t * t * .3) * (20 + R() * 10); B.push([t * 36, 8 - r * .5 + (R() - .5) * 5, r]); } B.push([(R() - .5) * 40, -15 - R() * 6, 17 + R() * 7]);
    const go = (col, dx, dy, q, al, h) => { for (const [x, y, r] of B) { const X = x + dx * r, Y = y + dy * r, e = r * q, g = c.createRadialGradient(X, Y, e * h, X, Y, e); g.addColorStop(0, alpha(toHex(col), al)); g.addColorStop(.6, alpha(toHex(col), al * .42)); g.addColorStop(1, alpha(toHex(col), 0)); c.fillStyle = g; c.fillRect(X - e, Y - e, e * 2, e * 2); } };
    go(u, .12, .24, 1.36, .95, .3); go(m, 0, 0, 1.12, .8, .5); go(mix(m, l, .45), -.14, -.24, .86, .5, .2); go(l, -.24, -.44, .62, .5, 0);
    c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, -2, 0, 34); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = f; c.fillRect(-75, -2, 150, 42);
  });
}
const rub = n => cut('rub' + n, 80, 80, 40, 40, 1.5, (c, R) => { const g = c.createRadialGradient(0, 0, 6, 0, 0, 30); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-40, -40, 80, 80); for (let i = 0; i < 22; i++) { const h = R() * TAU, r = 12 + R() * 15, s = 2 + R() * 4; c.save(); c.translate(Math.cos(h) * r, Math.sin(h) * r); c.rotate(h + 1.2); ell(c, `rgba(0,0,0,${.2 + R() * .35})`, 0, 0, s * 1.6, s * .6); c.restore(); } });
// The painting stops where knowledge does: rub the edge of the land away in ragged strokes
function fray(c, ks, seen) {
  c.save(); c.globalCompositeOperation = 'destination-out';
  for (const k of ks) { const [x, y] = pxk(k), R = seeded(k, 9); c.globalAlpha = .96; press(c, rub(0), x, y, 1.12); nbs(k).forEach((n, i) => { if (!seen(n)) return; const g = i * TAU / 6, u = Math.cos(g), v = Math.sin(g); for (const t of [-.5, -.17, .17, .5]) { const d = S * (.6 + R() * .2), w = t * S + (R() - .5) * 8; c.globalAlpha = .75 + R() * .25; press(c, rub(R() * 4 | 0), x + u * d - v * w, y + v * d + u * w, .52 + R() * .26); } }); }
  c.restore();
}
function banks(c, a, ks, seen) { // cloud lies along the edge of the known, thick outside and thin over the land
  c.save(); const l = []; for (const k of ks) { const [x, y] = pxk(k), R = seeded(k, 8); nbs(k).forEach((n, i) => { if (!seen(n)) return; const g = i * TAU / 6, u = Math.cos(g), v = Math.sin(g), big = .92 + .34 * sweep(x * 3.1 + u * 90, y * 3.1 + v * 90); for (const [d, w, s, al] of [[.08, 0, .95, .6], [.55, 0, .74, .9], [.8, -.32, .4, .72], [.8, .3, .43, .72]]) { const e = d + (R() - .5) * .16, f = w + (R() - .5) * .2; l.push([x + (u * e - v * f) * S, y + (v * e + u * f) * S + 5, s * big * (.82 + R() * .4), al * (.7 + R() * .3), R() * 5 | 0, d]); } }); }
  l.sort((p, q) => (p[5] > .3) - (q[5] > .3) || p[1] - q[1] || p[0] - q[0]); for (const [x, y, s, al, n, d] of l) { c.globalAlpha = al; press(c, cloud(a, n, d < .3), x, y, s, s * .84); }
  c.restore();
}
// Four kinds of unknown: pinewoods in mist, a sea of dunes, ranges in cloud, a chart with nothing on it yet
function unknown(c, a, P, r, wrap) {
  if (a > 3) return lateUnknown(c, a, P, r, wrap);
  const [m, l, u] = SKY[a], rows = [12, 15, 12, 0][era(a)], amp = [26, 34, 30][era(a)];
  if (a > 2) {
    for (let i = 0; i < 40; i++) { const x = r() * FT, y = r() * FT, w = 120 + r() * 200, d = i % 2; wrap(() => { const g = c.createRadialGradient(0, 0, 0, 0, 0, w); c.save(); c.translate(x, y); c.scale(1, .5); g.addColorStop(0, alpha(d ? '#3a93a0' : '#06283a', .2)); g.addColorStop(1, alpha(d ? '#3a93a0' : '#06283a', 0)); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); }); }
    rhumb(c, P, wrap, '#2f7f92', '#7cc0bf'); c.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const x = r() * FT, y = r() * FT, w = 9 + r() * 15, al = .1 + r() * .2; wrap(() => { c.strokeStyle = alpha('#9adcd6', al); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .5, y - w * .4, x, y); c.quadraticCurveTo(x + w * .5, y - w * .4, x + w, y); c.stroke(); }); }
    c.lineCap = 'butt'; return;
  }
  const R = []; for (let i = 0; i < rows; i++) R.push({ y: (i + .5) / rows * FT, k: [1 + (r() * 2 | 0), 3 + (r() * 3 | 0), 7 + (r() * 5 | 0)], p: [r() * TAU, r() * TAU, r() * TAU], t: r() });
  const at = (w, x) => { const f = j => Math.sin(x / FT * TAU * w.k[j] + w.p[j]); return a === 1 ? amp * (f(0) + .5 * Math.abs(f(1)) * 1.6) : a === 2 ? amp * (.6 * f(0) + 1.5 * (1 - Math.abs(f(1))) ** 1.6 + .5 * (1 - Math.abs(f(2))) ** 2) : amp * (f(0) + .5 * f(1) + .14 * f(2)); };
  for (const v of [-FT, 0, FT]) for (const w of R) {
    const y = w.y + v; if (y < -200 || y > FT + 160) continue; const pts = []; for (let x = -8; x <= FT + 8; x += 6) pts.push([x, y - at(w, x)]);
    const body = mix(P.fog, m, .2 + w.t * .1), g = c.createLinearGradient(0, y - amp * 2, 0, y + FT / rows * .95); g.addColorStop(0, body); g.addColorStop(.4, mix(P.fog, body, .55)); g.addColorStop(1, alpha(toHex(P.fog), 0));
    if (a === 0) for (let x = 0; x < FT; x += 7 + hash('t' + x + w.y) * 13) { const h = 11 + hash('h' + x + w.y) * 17, Y = y - at(w, x) + 3; for (const o of [0, FT, -FT]) if (x + o > -20 && x + o < FT + 20) { poly(c, body, x + o - h * .24, Y, x + o, Y - h, x + o + h * .24, Y); poly(c, alpha(l, .07), x + o - h * .24, Y, x + o, Y - h, x + o, Y); } }
    c.beginPath(); for (const p of pts) c.lineTo(...p); c.lineTo(FT + 8, y + 220); c.lineTo(-8, y + 220); c.closePath(); c.fillStyle = g; c.fill();
    if (a) { c.beginPath(); for (const p of pts) c.lineTo(...p); c.strokeStyle = alpha(l, a === 1 ? .2 : .16); c.lineWidth = 2; c.stroke(); }
    if (a === 1) for (let j = 1; j < 4; j++) { c.beginPath(); for (const [x, Y] of pts) c.lineTo(x, Y + j * 11 + Math.sin(x / FT * TAU * 5 + j) * 4); c.strokeStyle = alpha(l, .05); c.lineWidth = 1.3; c.stroke(); }
  }
  for (let i = 0; i < 26; i++) { const x = r() * FT, y = r() * FT, s = .9 + r() * 1.7, n = i % 5, al = .1 + r() * .2; wrap(() => { c.globalAlpha = al; press(c, cloud(a, n, 1), x, y, s * 1.6, s * .8); c.globalAlpha = 1; }); }
}
