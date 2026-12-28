// Ever Wider: the looks. Same world, same rules, three ways of drawing it.
// A look brings its own colours, its own ground, its own trees and hills, and a pen every building is drawn with.
const PEN = {}, rgbOf = s => { if (PEN[s]) return PEN[s]; let v; if (s[0] === '#') { const h = s.length === 4 ? s.replace(/[0-9a-f]/gi, x => x + x) : s, n = parseInt(h.slice(1), 16); v = [n >> 16, n >> 8 & 255, n & 255, 1]; } else { v = s.match(/[\d.]+/g).map(Number); if (v.length < 4) v.push(1); } return PEN[s] = v; };
const hex = v => '#' + v.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const toHex = s => hex(rgbOf(s));
const mix = (a, b, t) => { const x = rgbOf(a), y = rgbOf(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };

// A stand-in for the canvas context: recolours every shape, and finishes it the way the look wants.
class Pen {
  constructor(c, map, end) { this.c = c; this.map = map; this.end = end; this.f = '#000'; this.s = '#000'; this.p = new Path2D(); this.memo = {}; }
  set fillStyle(v) { this.f = v; } get fillStyle() { return this.f; } set strokeStyle(v) { this.s = v; } get strokeStyle() { return this.s; }
  col(v, kind) { return typeof v !== 'string' ? v : this.memo[kind + v] || (this.memo[kind + v] = this.map(v, kind)); }
  beginPath() { this.p = new Path2D(); }
  fill() { this.end(this.c, this.p, this.f, this.col(this.f, 'f')); }
  stroke() { this.c.strokeStyle = this.col(this.s, 's'); this.c.stroke(this.p); }
  fillRect(x, y, w, h) { const p = new Path2D(); p.rect(x, y, w, h); this.end(this.c, p, this.f, this.col(this.f, 'f')); }
  clip() { this.c.clip(this.p); }
  strokeRect(x, y, w, h) { this.c.strokeStyle = this.col(this.s, 's'); this.c.strokeRect(x, y, w, h); }
  fillText(...a) { this.c.fillStyle = this.f; this.c.fillText(...a); }
}
for (const m of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'closePath']) Pen.prototype[m] = function (...a) { this.p[m](...a); };
for (const m of ['save', 'restore', 'translate', 'scale', 'rotate', 'setLineDash']) Pen.prototype[m] = function (...a) { this.c[m](...a); };
for (const p of ['lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'font', 'textAlign']) Object.defineProperty(Pen.prototype, p, { get() { return this.c[p]; }, set(v) { this.c[p] = v; } });
const nearest = (v, list) => { let b = list[0], d = 1e9; for (const p of list) { const q = rgbOf(p), e = (q[0] - v[0]) ** 2 * .9 + (q[1] - v[1]) ** 2 * 1.2 + (q[2] - v[2]) ** 2 * .8; if (e < d) { d = e; b = p; } } return b; };

const LOOKS = {
  dio: {
    n: 'Painted country', x: 'A model landscape in daylight. Thick brushwork, soft edges, deep water. Closest to what you have been playing, finished properly.',
    pal: [{ grass: '#93b94f', forest: '#5d9447', water: '#3795ab', hill: '#b9a85a' }, { grass: '#c3b254', water: '#2a9891' }, { grass: '#7fa263', water: '#336391' }, { water: '#1f708c' }],
    cold: { grass: '#dbe6e0', forest: '#b4cbbd', hill: '#d6d6c6', marsh: '#bccfc6', water: '#6aa9ba', tree2: '#6f9a86', tree: '#4a7566', road: '#b39a6c' },
    pen: c => c,
    ground: (c, L, P, a, G) => landscape(c, L, P, a, G),
    tree: (c, x, y, s, P, kind, v, a, bare) => tree(c, x, y, s, P, kind, v, a, bare), peak: (c, x, y, w, h, P, sn, a) => peak(c, x, y, w, h, P, sn, a), mound: (c, x, y, w, h, P, v) => mound(c, x, y, w, h, shade(P.hill, v), P.tree2),
    fog: unknown,
    veil(c, a, P, ks, seen) { fray(c, ks, seen); banks(c, a, ks, seen); },
  },
  ink: {
    n: 'By their own hand', x: 'Each age draws its own map. Ochre on hide, then black-figure clay, then painted vellum, then an engraved sea chart. Turning the age changes the artist too.',
    pal: [
      { grass: '#d6b181', forest: '#b98e58', hill: '#c79a5f', mtn: '#c7ab87', marsh: '#ab9f74', water: '#7f9a9c', dry: '#e4c290', snow: '#efe5d5', tree: '#3d2418', tree2: '#8f3f20', trunk: '#3d2418', rock: '#ead8b8', roof: '#a8401f', wall: '#f0dfc0', road: '#8e3a1b', fog: '#cba679', fog2: '#b98f62', acc: '#e8622c', bord: '#b5310f', pen: '#33190f', panel: '#2b1a12', panel2: '#432a1c', ink: '#f7e8d0' },
      { grass: '#d2773f', forest: '#b4592a', hill: '#c86a32', mtn: '#ba5a2c', marsh: '#a8653c', water: '#241612', dry: '#e09052', snow: '#eecfa6', tree: '#231510', tree2: '#231510', trunk: '#231510', rock: '#231510', roof: '#2a1812', wall: '#f2d3a4', road: '#f6dfb8', fog: '#dfb389', fog2: '#c99a6d', acc: '#f39a55', bord: '#fff0d2', pen: '#1d100b', panel: '#241611', panel2: '#3d261c', ink: '#fbe8cf' },
      { grass: '#dde0ae', forest: '#a5c08a', hill: '#e4d09a', mtn: '#dccfb8', marsh: '#b4cba6', water: '#4a78ba', dry: '#f1e0ae', snow: '#f8f3e8', tree: '#2f6b4a', tree2: '#418457', trunk: '#5b3b26', rock: '#ece3d0', roof: '#c2392b', wall: '#faf2de', road: '#b98a3c', fog: '#f0e4c6', fog2: '#dccaa0', acc: '#eab63e', bord: '#c8281c', pen: '#2b1c18', panel: '#1f2a52', panel2: '#2f3d70', ink: '#f7eed6' },
      { grass: '#e7ebcf', forest: '#cfdfbd', hill: '#f0e4c2', mtn: '#e8e2d2', marsh: '#d2dfca', water: '#c3dde2', dry: '#f5ebcf', snow: '#fafaf4', tree: '#3a6e74', tree2: '#5d8c80', trunk: '#2f5560', rock: '#f5f1e2', roof: '#d0553f', wall: '#fcf8ea', road: '#c4513b', fog: '#f0f1e4', fog2: '#cddbd5', acc: '#ffce54', bord: '#c4332a', pen: '#14384a', panel: '#14384a', panel2: '#215069', ink: '#f5f5e8' }],
    chill: ['#fff8ee', .55],
    pig: [['#33190f', '#a8401f', '#d08a3a', '#f0dfc0', '#8e6a48', '#5c5048'], ['#1d100b', '#f2d3a4', '#c9602c', '#7a2f18', '#d9a878'], ['#2b1c18', '#c2392b', '#3a63ad', '#418457', '#eab63e', '#faf2de', '#cdbd9c', '#9a6a3a', '#a9a294', '#857d74'], ['#14384a', '#d0553f', '#f0c04e', '#7fae9a', '#fcf8ea', '#8fb3bd', '#d9cfae']],
    pen(c, a, P) {
      const pg = this.pig[a];
      return new Pen(c, (v, kind) => { const r = rgbOf(v); if (r[3] < 1) return r[0] + r[1] + r[2] < 330 ? `rgba(${rgbOf(P.pen).slice(0, 3).join()},${r[3] * (a === 1 ? .8 : .6)})` : v; if (kind === 's') return r[0] + r[1] + r[2] < 330 ? P.pen : nearest(r, pg); return a === 0 || a === 1 ? nearest(r, pg) : mix(nearest(r, pg), hex(r), .28); },
        (c, p, raw, col) => { c.fillStyle = col; c.fill(p); if (typeof raw === 'string' && rgbOf(raw)[3] === 1) { c.save(); c.setLineDash([]); c.strokeStyle = a === 1 && col === P.pen ? P.wall : P.pen; c.lineWidth = [1.3, 1, .95, .8][a]; c.globalAlpha *= .9; c.stroke(p); c.restore(); } });
    },
    ground(c, L, P, a, G) {
      const { wet, wide, land } = G; const pen = a === 1 ? P.wall : P.pen;
      if (wet.size) { trace(c, L.loops(wet)); c.fillStyle = c.strokeStyle = P.water; c.lineWidth = 1.5; c.fill(); c.stroke(); c.save(); c.clip(); const V = L.loops(wide); // water-lines, following the whole shore
        [.13, .27, .43, .62].forEach((d, i) => { trace(c, V.map(l => inset(l, d * S))); c.strokeStyle = alpha(a === 1 ? P.wall : a === 2 ? '#eef4ff' : a === 0 ? '#f0e2c8' : P.pen, [.75, .5, .32, .18][i]); c.lineWidth = [2.4, 1.6, 1.4, 1][a]; if (a === 0) c.setLineDash([9, 5]); c.stroke(); c.setLineDash([]); }); c.restore(); }
      const D = L.loops(land); for (const k of land) { const [x, y] = pxk(k); hexPath(c, x, y, S * .9); c.fillStyle = P[L.T[k]]; c.fill(); }
      for (const g of comps([...land], k => L.T[k])) { const l = L.loops(g.set), b = P[g.id]; trace(c, l); c.fillStyle = c.strokeStyle = b; c.lineWidth = 1.4; c.fill(); c.stroke(); c.save(); c.clip(); // pigment pools at the edge of a wash
        for (const [w, al] of [[16, .14], [8, .2], [3, .3]]) { c.strokeStyle = alpha(hex(rgbOf(shade(b, -.3))), al); c.lineWidth = w; c.stroke(); } for (const k of g.cells) { const [x, y] = pxk(k), R = seeded(k, 31); for (let i = 0; i < 5; i++) { c.globalAlpha = .1; ell(c, i % 2 ? '#ffffff' : P.pen, x + (R() - .5) * S * 1.9, y + (R() - .5) * S * 1.8, 8 + R() * 15, 5 + R() * 9); } c.globalAlpha = .3; for (let i = 0; i < (a === 0 ? 14 : 6); i++) ell(c, P.pen, x + (R() - .5) * S * 2, y + (R() - .5) * S * 2, .5 + R() * .5); c.globalAlpha = 1;
          if (g.id === 'dry' || g.id === 'marsh') for (let i = 0; i < 4; i++) { const X = x + (R() - .5) * S * 1.4, Y = y + (R() - .5) * S * 1.3; line(c, alpha(P.pen, .4), 1, X - 7, Y, X + 7, Y); } } c.restore(); if (a > 1) { trace(c, l); c.strokeStyle = alpha(P.pen, .22); c.lineWidth = .8; c.stroke(); } }
      trace(c, D); c.save(); c.clip(); sweeps(c, land, .55); c.restore(); trace(c, D); c.strokeStyle = pen; c.lineWidth = [3, 2.6, 2, 1.5][a]; c.stroke(); if (a === 3) for (const l of D) for (let i = 0; i < l.length; i++) { const p = l[i], n = l[(i + 1) % l.length]; for (const t of [0, .33, .66]) { const x = p[0] + (n[0] - p[0]) * t, y = p[1] + (n[1] - p[1]) * t, m = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, ox = (n[1] - p[1]) / m; line(c, alpha(P.pen, .5), .8, x, y, x + (ox > 0 ? 7 : -7), y); } }
    },
    tree(c, x, y, s, P, kind, v, a) {
      const k = P.pen; if (a === 0) { c.lineCap = 'round'; line(c, k, s * .1, x, y, x, y - s * .85); for (const [h, w] of [[.35, .34], [.55, .28], [.74, .2]]) { line(c, v > 0 ? k : P.tree2, s * .085, x - s * w, y - s * (h + w * .7), x, y - s * h, x + s * w, y - s * (h + w * .7)); } c.lineCap = 'butt'; }
      else if (a === 1) { if (kind === 'round') { line(c, k, s * .09, x, y, x, y - s * .5); ell(c, k, x, y - s * .66, s * .33, s * .36); line(c, P.wall, .9, x, y - s * .4, x, y - s * .9); for (const h of [.55, .7]) line(c, P.wall, .8, x - s * .15, y - s * (h + .12), x, y - s * h, x + s * .15, y - s * (h + .12)); } else { ell(c, k, x, y - s * .55, s * .19, s * .55); line(c, P.wall, .9, x, y - s * .2, x, y - s * .95); } }
      else { const g = v > .2 ? P.tree2 : P.tree; line(c, a === 2 ? P.trunk : k, s * .1, x, y, x, y - s * .4); c.beginPath(); if (kind === 'pine' && a === 2) { c.moveTo(x - s * .32, y - s * .25); c.quadraticCurveTo(x - s * .08, y - s * .7, x, y - s * 1.1); c.quadraticCurveTo(x + s * .08, y - s * .7, x + s * .32, y - s * .25); c.quadraticCurveTo(x, y - s * .15, x - s * .32, y - s * .25); } else { c.arc(x - s * .17, y - s * .5, s * .2, Math.PI * .4, Math.PI * 1.45); c.arc(x, y - s * .74, s * .22, Math.PI * 1.1, Math.PI * 1.95); c.arc(x + s * .18, y - s * .5, s * .2, Math.PI * 1.5, Math.PI * .6); c.closePath(); } c.fillStyle = a === 2 ? mix(g, P.forest, .25) : mix(P.forest, g, .3); c.fill(); c.strokeStyle = k; c.lineWidth = a === 2 ? 1 : .8; c.stroke(); for (let i = 0; i < 3; i++) line(c, alpha(k, .7), .8, x + s * (.05 + i * .09), y - s * .34, x + s * (.1 + i * .08), y - s * .6); if (a === 3) line(c, alpha(k, .5), .8, x + s * .05, y, x + s * .55, y); }
    },
    peak(c, x, y, w, h, P, sn, a) {
      const k = P.pen, L = x - w * .58, Q = x + w * .6; if (a === 1) { poly(c, k, L, y, x, y - h, Q, y); for (const t of [.25, .5]) line(c, P.wall, 1.3, L + w * t, y - 2, x, y - h * (1 - t), Q - w * t, y - 2); return; }
      poly(c, P.rock, L, y, x - w * .28, y - h * .55, x, y - h, x + w * .26, y - h * .5, Q, y); if (a === 0) { poly(c, '#fbf3e2', x - w * .16, y - h * .7, x, y - h, x + w * .16, y - h * .7, x, y - h * .8); c.lineCap = 'round'; }
      else { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w * .26, y - h * .5); c.lineTo(Q, y); c.lineTo(x + w * .1, y); c.lineTo(x - w * .04, y - h * .45); c.closePath(); c.fillStyle = alpha(k, a === 2 ? .2 : .1); c.fill(); for (let i = 1; i < 7; i++) { const t = i / 7, X = x + w * .56 * t, Y = y - h * (1 - t * .98); line(c, alpha(k, .75), .8, X, Y, X - w * .1, Y + h * (.34 - t * .26)); } }
      line(c, k, [2.6, 1, 1.4, 1.1][a], L, y, x - w * .28, y - h * .55, x, y - h, x + w * .26, y - h * .5, Q, y); c.lineCap = 'butt';
    },
    mound(c, x, y, w, h, P, v, a) { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * .6, y - h * 1.3, x + w * .5, y - h * 1.35, x + w, y); c.fillStyle = shade(P.hill, v + .08); c.fill(); c.strokeStyle = P.pen; c.lineWidth = [2.2, 1.6, 1.2, .9][a]; c.stroke(); if (a === 1) { c.beginPath(); c.moveTo(x - w * .6, y); c.bezierCurveTo(x - w * .3, y - h * .8, x + w * .3, y - h * .8, x + w * .6, y); c.stroke(); } else for (let i = 0; i < 5; i++) { const t = .2 + i * .15; line(c, alpha(P.pen, .55), .9, x + w * t, y - h * (1 - t * t) * .92, x + w * (t + .06), y - h * (1 - t * t) * .45); } },
    fog(c, a, P, r, wrap) {
      for (let i = 0; i < 1500; i++) { const x = r() * FT, y = r() * FT; ell(c, r() < .5 ? alpha(P.fog2, .5) : 'rgba(255,255,255,.22)', x, y, .6 + r() * 1.6, .5 + r()); } for (let i = 0; i < 26; i++) { const x = r() * FT, y = r() * FT, s = 60 + r() * 130; wrap(() => { const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, alpha(P.fog2, .28)); g.addColorStop(1, alpha(P.fog2, 0)); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); }); }
      if (a === 3) return rhumb(c, P, wrap, '#b9ccc9', '#a3bdbd');
      const col = alpha(hex(rgbOf(shade(P.fog2, -.12))), .55); c.lineCap = 'round';
      if (a === 0) for (let i = 0; i < 26; i++) { const x = r() * FT, y = r() * FT, k = i % 3; wrap(() => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); if (k === 0) for (let t = 0; t < 14; t += .3) c.lineTo(x + Math.cos(t) * t * 1.6, y + Math.sin(t) * t * 1.6); else if (k === 1) { c.moveTo(x - 20, y); c.quadraticCurveTo(x, y - 12, x + 20, y - 2); c.moveTo(x - 16, y); c.lineTo(x - 18, y + 14); c.moveTo(x - 9, y - 2); c.lineTo(x - 8, y + 13); c.moveTo(x + 10, y - 5); c.lineTo(x + 9, y + 12); c.moveTo(x + 17, y - 3); c.lineTo(x + 19, y + 12); c.moveTo(x + 20, y - 3); c.lineTo(x + 30, y - 12); c.lineTo(x + 26, y - 22); c.moveTo(x + 30, y - 12); c.lineTo(x + 38, y - 20); } else for (let j = 0; j < 4; j++) { c.moveTo(x + j * 9, y); c.lineTo(x + j * 9 + 2, y + 18); } c.stroke(); }); }
      else if (a === 1) for (let y = 60; y < FT; y += 240) for (let x = 0; x < FT; x += 40) line(c, col, 3.4, x, y + 30, x, y, x + 30, y, x + 30, y + 22, x + 12, y + 22, x + 12, y + 11, x + 20, y + 11, x + 20, y + 11), line(c, col, 3.4, x, y + 30, x + 40, y + 30);
      else for (let i = 0; i < 15; i++) { const x = r() * FT, y = r() * FT, g = r() * TAU, q = 1 + r() * .6; wrap(() => { c.save(); c.translate(x, y); c.rotate(g); c.scale(q, q); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, 0); c.bezierCurveTo(-30, -40, 0, 40, 30, 0); for (let t = 0; t < 9; t += .3) c.lineTo(40 + Math.cos(t + 3.1) * (11 - t), Math.sin(t + 3.1) * (11 - t)); c.stroke(); for (const [u, v] of [[-38, -20], [-18, 6], [4, 20], [18, 4]]) ell(c, col, u, v, 6, 3); c.restore(); }); } c.lineCap = 'butt';
    },
    veil: (c, a, P, ks, seen) => fray(c, ks, seen),
  },
  pap: {
    n: 'Paper lantern', x: 'Cut paper stacked in layers at dusk, lit from inside by your own people. Wild country stays dim. Every space you build glows, so the map gets brighter as you grow.',
    pal: [
      { grass: '#4f8f70', forest: '#357562', hill: '#8f9560', mtn: '#74879a', marsh: '#4a7c78', water: '#1f5a70', dry: '#b9a066', snow: '#bccfd4', tree: '#1f594d', tree2: '#46906a', trunk: '#38302e', rock: '#8c9cac', roof: '#dd7a3e', wall: '#ffdf9a', road: '#ecc880', dusk: '#8596c4', fog: '#16303c', fog2: '#1f4352', panel: '#10242e', panel2: '#1b3b4a', acc: '#ffb84d', ink: '#f6f0dc' },
      { grass: '#b67c50', forest: '#83604c', hill: '#cf915c', mtn: '#94616e', marsh: '#8a735e', water: '#30457a', dry: '#dcab6b', snow: '#e0d3cc', tree: '#5f434c', tree2: '#94694c', trunk: '#3a2830', rock: '#a87782', roof: '#d64e33', wall: '#ffd99a', road: '#f6d59a', dusk: '#9a86bd', fog: '#2a1c3c', fog2: '#3b2a52', panel: '#221532', panel2: '#38274f', acc: '#ff9f5e', ink: '#fbeddc' },
      { grass: '#5f8796', forest: '#3d6178', hill: '#8690a0', mtn: '#8f98b4', marsh: '#527a87', water: '#22376a', dry: '#ada499', snow: '#d8dfec', tree: '#294660', tree2: '#4d738a', trunk: '#2c2c3c', rock: '#a0a9c4', roof: '#c03a54', wall: '#ffe0a6', road: '#e8d8ba', dusk: '#8b93c9', fog: '#151b36', fog2: '#20294d', acc: '#ff8474', panel: '#12172e', panel2: '#20294a', ink: '#eef0fa' },
      { grass: '#84b498', forest: '#51927f', hill: '#deb37d', mtn: '#c89080', marsh: '#6fa89a', water: '#144f66', dry: '#f0ce90', snow: '#f2ecdc', tree: '#2f7067', tree2: '#5b9c89', trunk: '#4b3a34', rock: '#d8a592', roof: '#e45a43', wall: '#ffeab8', road: '#f8db9f', dusk: '#86a0c0', fog: '#0a2b3b', fog2: '#134154', acc: '#ffd24a', panel: '#082330', panel2: '#134052', ink: '#f6f3e4' }],
    chill: ['#cfdee8', .5],
    pen(c, a, P) { const dusk = P.water, lit = [], pen = new Pen(c, v => { const r = rgbOf(v); return r[3] < 1 ? v : mix(v, dusk, .08); }, (c, p, raw, col) => { if (raw === '#3b2a24' || raw === '#ffe6a0') lit.push([p, c.getTransform()]); if (typeof raw === 'string' && rgbOf(raw)[3] === 1) { c.save(); c.translate(1.5, 2.2); c.fillStyle = 'rgba(8,10,30,.3)'; c.fill(p); c.restore(); } c.fillStyle = col; c.fill(p); }); pen.lit = lit; return pen; },
    ground(c, L, P, a, G) {
      const { wet, wide, land, all } = G, sheet = (l, col, d) => { trace(c, l); c.save(); c.translate(d * .5, d); c.fillStyle = 'rgba(6,8,28,.34)'; c.fill(); c.restore(); if (d > 3) { c.save(); c.translate(d * .9, d * 1.9); c.fillStyle = 'rgba(6,8,28,.14)'; c.fill(); c.restore(); } c.fillStyle = col; c.fill(); c.strokeStyle = shade(col, .2); c.lineWidth = 1.1; c.stroke(); };
      if (wet.size) { trace(c, L.loops(wet)); c.fillStyle = c.strokeStyle = shade(P.water, .1); c.lineWidth = 1.5; c.fill(); c.stroke(); c.save(); c.clip(); const V = L.loops(wide), deep = new Set([...wide].filter(k => nbs(k).every(n => wide.has(n) || !all.has(n)))), cut = (l, v) => { trace(c, l); c.save(); c.clip(); c.fillStyle = shade(P.water, v - .2); c.fill(); c.translate(3, 5); trace(c, l); c.fillStyle = shade(P.water, v); c.fill(); c.restore(); }; cut(V.map(l => inset(l, .4 * S)), -.05); if (deep.size) cut(L.loops(deep).map(l => inset(l, .02 * S)), -.2); c.restore(); }
      const D = L.loops(land); sheet(D, P.grass, 7);
      const gs = comps([...land], k => L.T[k]), of = t => gs.filter(g => g.id === t);
      for (const t of ['marsh', 'dry', 'snow']) for (const g of of(t)) sheet(L.loops(g.set).map(l => inset(l, 1.5)), P[t], 1.6);
      for (const g of of('forest')) { const l = L.loops(g.set); sheet(l.map(q => inset(q, 1)), P.forest, 3); sheet(l.map(q => inset(q, S * .24)), shade(P.forest, .07), 2.4); }
      for (const g of of('hill')) { const l = L.loops(g.set); [[.03, 0, 3.5], [.24, .08, 3.2], [.46, .16, 3]].forEach(([d, v, h]) => sheet(l.map(q => inset(q, S * d)), shade(P.hill, v), h)); }
      for (const g of of('mtn')) { const l = L.loops(g.set); [[.0, -.12, 4], [.18, -.02, 4], [.38, .1, 4]].forEach(([d, v, h]) => sheet(l.map(q => inset(q, S * d)), shade(P.mtn, v), h)); }
      trace(c, D); c.save(); c.clip(); sweeps(c, land, .5); c.restore(); const K9 = [...land]; for (const k of K9) { const [x, y] = pxk(k), R = seeded(k, 31); for (let i = 0; i < 7; i++) { const X = x + (R() - .5) * S * 2, Y = y + (R() - .5) * S * 1.8, g = R() * 3; line(c, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,20,.07)', 1, X, Y, X + Math.cos(g) * 6, Y + Math.sin(g) * 6); } }
    },
    tree(c, x, y, s, P, kind, v) {
      const sh = f => { c.save(); c.translate(s * .12, s * .13); f('rgba(6,8,28,.3)'); c.restore(); }, col = shade(kind === 'round' ? P.tree2 : P.tree, v * .13 + .04), dk = shade(kind === 'round' ? P.tree2 : P.tree, v * .13 - .16);
      line(c, P.trunk, s * .1, x, y, x, y - s * .4);
      if (kind === 'round') { sh(k => ell(c, k, x, y - s * .6, s * .32, s * .4)); ell(c, col, x, y - s * .6, s * .32, s * .4); c.beginPath(); c.ellipse(x, y - s * .6, s * .32, s * .4, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fillStyle = dk; c.fill(); }
      else { const w = kind === 'pine' ? .36 : .2; sh(k => poly(c, k, x - s * w, y - s * .16, x, y - s * 1.1, x + s * w, y - s * .16)); poly(c, col, x - s * w, y - s * .16, x, y - s * 1.1, x, y - s * .16); poly(c, dk, x + s * w, y - s * .16, x, y - s * 1.1, x, y - s * .16); }
    },
    peak(c, x, y, w, h, P, sn) { poly(c, 'rgba(6,8,28,.3)', x - w * .46, y + 5, x + 5, y - h + 6, x + w * .68, y + 5); poly(c, shade(P.rock, .16), x - w * .56, y, x, y - h, x + w * .08, y); poly(c, shade(P.rock, -.2), x + w * .08, y, x, y - h, x + w * .58, y); if (sn) { poly(c, '#fbfbff', x - w * .17, y - h * .7, x, y - h, x + w * .02, y - h * .66); poly(c, '#cdd5ea', x + w * .02, y - h * .66, x, y - h, x + w * .175, y - h * .7); } },
    mound() { }, // hills are their own stacked layers here
    fog(c, a, P, r, wrap) { for (let i = 0; i < 34; i++) { const x = r() * FT, y = i / 34 * FT, w = 60 + r() * 90, f = i % 2 ? P.fog2 : mix(P.fog, P.fog2, .5); wrap(() => { const p = new Path2D(); for (const [u, v, q] of [[-.6, 0, .3], [-.2, -.14, .42], [.28, -.06, .36], [.66, .02, .24]]) { p.moveTo(x + u * w + q * w, y + v * w); p.arc(x + u * w, y + v * w, q * w, 0, TAU); } p.rect(x - w * .6, y, w * 1.26, w * .26); c.save(); c.translate(4, 8); c.fillStyle = 'rgba(3,4,18,.2)'; c.fill(p); c.restore(); c.fillStyle = f; c.fill(p); }); } },
    veil(c, a, P, ks) { for (const ps of [0, 1]) for (const k of ks) { const [x, y] = pxk(k), R = seeded(k, 8); c.fillStyle = ps ? P.fog2 : 'rgba(4,6,24,.3)'; c.beginPath(); for (let i = 0; i < 6; i++) { const g = i * TAU / 6 + R() * .5, r = S * (.5 + R() * .16), X = x + Math.cos(g) * S * .62 + (ps ? 0 : 4), Y = y + Math.sin(g) * S * .62 + (ps ? 0 : 7); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); } for (const k of ks) { const [x, y] = pxk(k), R = seeded(k, 12); ell(c, P.fog2, x, y, S * .95); for (let i = 0; i < 2; i++) { const X = x + (R() - .5) * S, Y = y + (R() - .5) * S * .8, r = S * (.3 + R() * .25); c.strokeStyle = alpha(shade(P.fog2, .12).replace(/^rgb.*/, m => toHex(m)), .8); c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, r, Math.PI * 1.05, Math.PI * 1.8); c.stroke(); } } },
    light(c, M, list, P, land, q) { // dusk first, then lamplight spilling across joined spaces
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = P.dusk; for (const k of land) { const [x, y] = pxk(k); hexPath(c, x, y, S * 1.0); c.fill(); }  c.globalCompositeOperation = 'lighter'; for (const [k, e] of list) if (e.b || e.own === 'p') { const [x, y] = pxk(k), big = e.b === 'seat', r = S * (big ? 3 : e.b ? 1.45 + (e.tier || 1) * .15 : 1.1), al = big ? .5 : e.b ? .34 : .1, g = c.createRadialGradient(x, y + 2, 2, x, y + 2, r), col = e.own === 'p' || !e.b ? '#ff9a3c' : mix('#ff9a3c', (M.rivals.find(z => z.id === e.own) || { col: '#ff9a3c' }).col, .5); g.addColorStop(0, alpha(col, al)); g.addColorStop(.5, alpha(col, al * .4)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
      c.save(); for (const [p, m] of q.lit) { c.setTransform(m); c.fillStyle = c.strokeStyle = '#fff0a8'; c.fill(p); c.globalAlpha = .28; c.lineWidth = 3.5; c.stroke(p); c.globalAlpha = 1; } c.restore(); // every door is open and every lamp is lit
    },
  },
};
function rhumb(c, P, wrap, d, l) { for (const [X, Y] of [[FT * .25, FT * .25], [FT * .75, FT * .75]]) for (const [u, v] of [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]]) wrap(() => line(c, alpha(P.fog2, .8), 1.2, X - u * FT, Y - v * FT, X + u * FT, Y + v * FT)); for (const [X, Y] of [[FT * .25, FT * .25], [FT * .75, FT * .75]]) for (let i = 0; i < 8; i++) { const g = i * TAU / 8, r = i % 2 ? 26 : 44; poly(c, i % 2 ? d : l, X, Y, X + Math.cos(g - .28) * 11, Y + Math.sin(g - .28) * 11, X + Math.cos(g) * r, Y + Math.sin(g) * r, X + Math.cos(g + .28) * 11, Y + Math.sin(g + .28) * 11); } }

let LOOK = 'dio'; const LK = () => LOOKS[LOOK], PALS = {};
const palOf = a => PALS[LOOK + a] || (PALS[LOOK + a] = { ...AGES[a].pal, ...LK().pal[a] });
function coldPal(a) { const id = LOOK + 'w' + a; if (PALS[id]) return PALS[id]; const P = { ...palOf(a) }; if (LK().cold) Object.assign(P, LK().cold); else for (const k of ['grass', 'forest', 'hill', 'marsh', 'dry', 'mtn']) P[k] = mix(P[k], ...LK().chill); return PALS[id] = P; }
const KINDS = [['round', 'pine'], ['cypress', 'round'], ['pine', 'pine'], ['round', 'round']];

const bend = (A, B, e) => { const [x1, y1] = pxk(A), [x2, y2] = pxk(B), R = seeded(e); return [x1, y1 + 4, (x1 + x2) / 2 + (R() - .5) * 14, (y1 + y2) / 2 + 4 + (R() - .5) * 14, x2, y2 + 4]; }; // how a road curves, for the painter and for whoever walks it
// ---- Painting a map. M: {age, cells, trail, road, rivals, R}; keys: which cells to paint ----
function paint(c, M, keys, o = {}) {
  const a = M.age, z = LOOK, dio = z === 'dio', K9 = LK(), P = M.res && isWinter(M) ? coldPal(a) : palOf(a), C = M.cells, list = keys.map(k => [k, C[k]]).filter(e => e[1] && (e[1].seen || o.all)).sort((p, q) => p[1].r - q[1].r || p[1].q - q[1].q), ks = list.map(e => e[0]), has = new Set(ks);
  const box = o.box, by = (k, m) => { if (!box) return true; const [x, y] = pxk(k); return x > box[0] - m && x < box[2] + m && y > box[1] - m && y < box[3] + m + 30; }; // box: only what stands in or near it, for depth.js
  const some = o.near && ks.some(k => !o.near(k)), L = box ? 0 : layout(ks, C, o.all), q = K9.pen(c, a, P), items = [], put = (y, f) => items.push([y, items.length, f]); c.lineJoin = 'round';
  const wet = new Set(ks.filter(k => C[k].t === 'water')), wide = new Set(wet); for (const k of wet) for (const n of nbs(k)) if (!has.has(n)) wide.add(n);
  const same = (p, r) => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) < 1;
  const only = s => some ? new Set([...s].filter(o.near)) : s; // repainting a corner of the map only needs the ground around it
  if (!box) K9.ground(c, L, P, a, { wet: only(wet), wide: only(wide), land: only(new Set(ks.filter(k => C[k].t !== 'water'))), all: has }, o);
  // Corner marks: enough to count spaces by, without drawing the grid back in
  if (!box) { const done = {}; c.beginPath(); for (const k of ks) for (let i = 0; i < 6; i++) { const p = crn(k, i), id = vid(p); if (done[id]) continue; done[id] = 1; const u = CORN[i]; for (const g of [0, TAU / 3, -TAU / 3]) { const X = u[0] * Math.cos(g) - u[1] * Math.sin(g), Y = u[0] * Math.sin(g) + u[1] * Math.cos(g); c.moveTo(p[0], p[1]); c.lineTo(p[0] + X * 5, p[1] + Y * 5); } } c.strokeStyle = z === 'pap' ? 'rgba(255,255,255,.2)' : z === 'ink' ? alpha(a === 1 ? '#fff0d2' : P.pen, .3) : 'rgba(20,30,20,.24)'; c.lineWidth = 1.2; c.stroke(); }
  // Joined works, on the ground
  const groups = comps(ks, k => bgroup(C[k])), mate = {}; for (const g of groups) { g.f = C[g.cells[0]].b === 'seat' ? 'town' : C[g.cells[0]].b; g.wat = C[g.cells[0]].t === 'water'; g.n = Math.max(...g.cells.map(k => C[k].tier || 1)); g.chief = g.cells.slice().sort((x, y) => (C[y].tier || 1) - (C[x].tier || 1) || kd(x, '0,0') - kd(y, '0,0') || (x < y ? -1 : 1))[0]; for (const k of g.cells) mate[k] = g; if (box) continue; if (g.wat) planks(q, g, P); else if (g.f === 'g') fields(q, g, a, P, z); else if (!(g.f === 'w' && a === 3)) paving(q, g, a, P, z, g.f); }
  // Footpaths and roads
  c.lineCap = 'round';
  const seg = (e, f) => { const [A, B] = e.split('|'); if (!has.has(A) || !has.has(B)) return; f(...bend(A, B, e), C[A].t === 'water' || C[B].t === 'water'); };
  const curve = (x1, y1, mx, my, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke(); }, foam = z === 'ink' && a === 3 ? P.pen : '#ffffff';
  if (!box) for (const e in M.trail || {}) { const n = M.trail[e]; if (M.road && M.road[e]) continue; seg(e, (x1, y1, mx, my, x2, y2, w) => { c.setLineDash(w ? [2, 9] : n >= 3 ? [] : n === 2 ? [7, 5] : [2, 8]); c.strokeStyle = w ? alpha(foam, .5) : alpha(P.road, n >= 3 ? .85 : .7); c.lineWidth = w ? 2 : Math.min(5.5, 1.6 + n * .8); curve(x1, y1, mx, my, x2, y2); }); }
  c.setLineDash([]);
  const RD = box ? [] : Object.keys(M.road || {}); if (dio) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) return; c.strokeStyle = 'rgba(44,34,88,.22)'; c.lineWidth = 10; curve(x1 + 2, y1 + 2.6, mx + 2, my + 2.6, x2 + 2, y2 + 2.6); });
  for (const ps of [0, 1, 2]) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) { if (ps) return; c.setLineDash([9, 7]); c.strokeStyle = alpha(foam, .75); c.lineWidth = 2.6; } else { c.setLineDash(ps === 2 ? [2.5, 6] : []); c.strokeStyle = ps === 0 ? (z === 'ink' ? P.pen : shade(P.road, -.45)) : ps === 1 ? P.road : shade(P.road, -.2); c.lineWidth = [z === 'ink' ? 7.4 : 9, z === 'ink' ? 5.4 : 6.4, 1.6][ps]; } curve(x1, y1, mx, my, x2, y2); });
  c.setLineDash([]); if (dio) for (const e of RD) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (w) return; c.strokeStyle = alpha(lit(P.road, .7), .6); c.lineWidth = 1.6; curve(x1 - 1.4, y1 - 2, mx - 1.4, my - 2, x2 - 1.4, y2 - 2); }); c.lineCap = 'butt';
  // Borders run round a whole country, not round each space
  const borders = thin => { for (const g of comps(ks, k => C[k].own === undefined || C[k].own === null || C[k].own === 0 && !M.rivals.some(r => r.id === 0) ? null : 'o' + C[k].own)) { const own = C[g.cells[0]].own, col = own === 'p' ? P.bord || P.acc : (M.rivals.find(r => r.id === own) || { col: '#888888' }).col, l = yard(g.set, S * .05, .2).map(soften); trace(c, l.map(v => inset(v, 5))); c.strokeStyle = alpha(col, .2); c.lineWidth = 10; if (!thin) c.stroke(); trace(c, l); c.strokeStyle = z === 'ink' ? alpha(P.pen, .55) : 'rgba(10,14,20,.45)'; c.lineWidth = 6; if (!thin) c.stroke(); c.strokeStyle = col; c.lineWidth = 3.2; if (z === 'ink' && a !== 1) c.setLineDash([11, 4]); c.stroke(); c.setLineDash([]); } };
  if (!o.noborder && !box) borders();
  // Trees keep off the roads, and off any path worn deep enough to be one
  const tracks = new Set(); for (const [e, n] of [...Object.keys(M.road || {}).map(e => [e, 9]), ...Object.entries(M.trail || {})]) if (n >= 3) seg(e, (x1, y1, mx, my, x2, y2, w) => { if (!w) for (let i = 0; i <= 14; i++) { const t = i / 14, m = 1 - t; tracks.add(Math.round((m * m * x1 + 2 * m * t * mx + t * t * x2) / 6) + '_' + Math.round((m * m * y1 + 2 * m * t * my + t * t * y2) / 6)); } }); const onTrack = (x, y) => { const i = Math.round(x / 6), j = Math.round(y / 6); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) if (tracks.has(i + u + '_' + (j + v))) return true; return false; };
  // Nature. Woods, ranges and hills run on across the seams between their spaces
  const d = [1.45, .95, .8, .62][a], kinds = KINDS[a], few = z === 'ink' ? .72 : 1, big = z === 'ink' ? 1.18 : 1, wild = k => !C[k].b;
  const plant = (X, Y, s, kind, v) => { if (onTrack(X, Y)) return; if (LIVE) { LIVE.solid(X, Y, s * .6, s * .7); LIVE.solid(X, Y, s * .25, s); } if (dio) { v = Math.max(-1, Math.min(1, v * .7 + sweep(X, Y) * .8)); put(-1e5, () => treeShade(c, X, Y, s)); } put(Y, () => K9.tree(c, X, Y, s * big, P, kind, v, a, dio)); }, hump = (X, Y, w, h, v) => { if (LIVE && z !== 'pap') { LIVE.solid(X, Y, w * 1.7, h * .5); LIVE.solid(X, Y, w, h * .95); } if (dio) { w *= 1.18; h *= 1.22; put(-1e5, () => hillShade(c, X, Y, w, h)); } put(Y, () => K9.mound(c, X, Y, w, h, P, v, a)); }, rise = (X, Y, w, h, sn) => { if (LIVE) for (const t of [.25, .5, .75, .95]) LIVE.solid(X, Y, w * 1.15 * (1.1 - t), h * t); if (dio) { w *= 1.2; h *= 1.22; } if (dio) put(-1e5, () => peakShade(c, X, Y, w, h)); put(Y, () => K9.peak(c, X, Y, w, h, P, sn, a)); };
  for (const [k, e] of list) {
    if (!by(k, 60)) continue; const [x, y] = pxk(k), R = seeded(k), t = e.t, busy = !!(e.b || e.wip || e.mark || e.site), g = mate[k], N = nbs(k), open = i => !(g && g.set.has(N[i])); // open: no neighbour of our own kind on that side
    const ring = m => { const out = []; for (let i = 0; i < m; i++) { const h = R() * TAU, r = (busy ? .74 + R() * .14 : Math.sqrt(R()) * .84) * S, side = Math.round(h / (TAU / 6)) % 6; if (busy && !open(side)) continue; out.push([x + Math.cos(h) * r * .9, y + Math.sin(h) * r * .86 + 5]); } return out; }, one = () => ring(1)[0] || [x, y - S * .8];
    if (dio && t !== 'mtn' && t !== 'hill') {
      if (t === 'forest') { const n = Math.round((busy ? 8 : 24) / d ** 1.3), m = [ring(1)[0], ring(1)[0]]; ring(n).forEach(([X, Y], i) => { const g = !busy && i % 3 && m[i % 2]; if (g) { X += (g[0] - X) * .3; Y += (g[1] - Y) * .3; } plant(X, Y, (12 + R() ** 1.4 * 15) * d, R() < .6 ? kinds[0] : kinds[1], R() * 2 - 1); }); }
      else if (t === 'marsh') { for (let i = 0; i < 4; i++) { const [X, Y] = one(); pool(c, X, Y - 3, 8 + R() * 6, P); } ring(busy ? 6 : 11).forEach(([X, Y], i) => put(Y, () => reeds(c, X, Y, 11 * d, P, i))); if (!busy && R() < .5) { const [X, Y] = one(); plant(X, Y, 15 * d, 'round', R() * 2 - 1); } }
      else if (t === 'dry') { dunes(c, x, y, k, P, a, busy, ring); if (!busy && a % 2 && R() < .4) { const [X, Y] = one(); plant(X, Y, 21 * d, 'palm', R()); } }
      else if (t === 'snow') { ring(5).forEach(([X, Y]) => drift(c, X, Y, 8 + R() * 9)); ring(5).forEach(([X, Y]) => { const s = (12 + R() * 7) * d; put(-1e5, () => treeShade(c, X, Y, s)); put(Y, () => K9.tree(c, X, Y, s, { ...P, tree: '#7d9aa0' }, 'pine', R(), a, 1)); }); }
      else if (t === 'grass') { meadow(c, x, y, k, P, a, busy, ring); if (!busy) { const n = R() < .5 ? 1 + (R() * 3 | 0) : 0; if (n) { const [X, Y] = one(); for (let i = 0; i < n; i++) plant(X + i * 9 - 6, Y + (i % 2) * 6, (12 + R() * 9) * d, R() < .75 ? 'round' : kinds[0], R() * 2 - 1); } } }
      else if (a === 3 && !busy && R() < .05) { ell(q, '#16475a', x, y, 13, 6); poly(q, '#16475a', x + 10, y, x + 20, y - 8, x + 18, y + 1); smoke(q, x - 6, y - 9, 1.6); }
    }
    else if (t === 'forest') ring(((busy ? 7 : 10) / d + 1) * few | 0).forEach(([X, Y]) => plant(X, Y, (17 + R() * 7) * d, R() < .6 ? kinds[0] : kinds[1], R() * 2 - 1));
    else if (t === 'mtn') { if (busy) { if (open(4)) rise(x - 16, y - 12, 26, 26, 1); if (open(5)) rise(x + 15, y - 14, 26, 30, 1); } else if (a < 3 || dio) { const m = a < 3 ? 1 : .86; rise(x + 8, y - 4, 42 * m, (42 + R() * 9) * m, 1); rise(x - 13, y + 10, 38 * m, (33 + R() * 8) * m, a !== 1); rise(x + 14, y + 20, 28 * m, 20 * m, 0); } else [[8, -14, 26, 28], [-14, -4, 26, 30], [16, 5, 28, 30], [-6, 16, 28, 26]].forEach(([u, v, w, h]) => rise(x + u, y + v, w, h, 1)); }
    else if (t === 'hill') { if (!busy) { hump(x + 11, y - 5, 22, 15, -.04); hump(x - 11, y + 8, 23, 17, .06); hump(x + 13, y + 20, 18, 11, .1); } else { if (open(4)) hump(x - 17, y - 13, 15, 10, .06); if (open(5)) hump(x + 17, y - 14, 15, 10, .06); } ring(2).forEach(([X, Y]) => plant(X, Y, 11 * d, kinds[0], 0)); }
    else if (t === 'marsh') { for (let i = 0; i < 3; i++) { const [X, Y] = one(); ell(c, alpha(P.water, .55), X, Y - 3, 11, 4.5); } ring(9).forEach(([X, Y]) => put(Y, () => { line(c, z === 'ink' ? P.pen : shade(P.tree, .1), 1.3, X, Y, X + 1.5, Y - 9 * d); ell(c, z === 'ink' ? P.pen : '#7a4f2e', X + 1.6, Y - 9 * d, 1.2, 2.6); })); }
    else if (t === 'dry') { for (let i = 0; i < 4; i++) { const [X, Y] = one(); c.strokeStyle = z === 'ink' ? alpha(P.pen, .5) : shade(P.dry, -.18); c.lineWidth = 1.4; c.beginPath(); c.moveTo(X - 12, Y); c.quadraticCurveTo(X, Y - 6, X + 12, Y); c.stroke(); } }
    else if (t === 'snow') { ring(4).forEach(([X, Y]) => put(Y, () => K9.tree(c, X, Y, 14 * d * big, { ...P, tree: '#7d9aa0' }, 'pine', R(), a))); }
    else if (t === 'grass') { ring(busy ? 3 : 7).forEach(([X, Y]) => { const h = z === 'ink' ? alpha(P.pen, .55) : shade(P.grass, R() < .5 ? -.2 : .2); line(c, h, 1.2, X - 2, Y, X - 3.4, Y - 5 * d); line(c, h, 1.2, X, Y, X, Y - 6.5 * d); line(c, h, 1.2, X + 2, Y, X + 3.4, Y - 5 * d); }); if (z !== 'ink' && R() < .55) ring(3).forEach(([X, Y]) => ell(c, a === 0 ? ['#fff3b8', '#f3a7b9', '#ffffff'][R() * 3 | 0] : shade(P.grass, .4), X, Y, 1.5)); if (!busy && R() < .4) { const [X, Y] = one(); plant(X, Y, 19 * d, kinds[0], R()); } }
    else if (t === 'water') { if (z !== 'ink') { c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const [X, Y] = one(); c.beginPath(); c.moveTo(X - 7, Y - 3); c.quadraticCurveTo(X - 3.5, Y - 7, X, Y - 3); c.quadraticCurveTo(X + 3.5, Y - 7, X + 7, Y - 3); c.stroke(); } } if (a === 3 && !busy && R() < .05) { ell(q, '#16475a', x, y, 13, 6); poly(q, '#16475a', x + 10, y, x + 20, y - 8, x + 18, y + 1); smoke(q, x - 6, y - 9, 1.6); } }
    for (let i = 0; i < 3; i++) { const n = N[i]; if (!has.has(n) || g && mate[n] === g) continue; const u = C[n].t, [X2, Y2] = pxk(n), mx = (x + X2) / 2, my = (y + Y2) / 2, dx = (X2 - x) / S / 1.73, dy = (Y2 - y) / S / 1.73, r = seeded(EK(k, n), 4), free = wild(k) && wild(n);
      if (t === 'forest' && u === 'forest') for (const v of free ? [-.36, -.1, .14, .38] : [-.3, .3]) if (r() < few + .1) plant(mx - dy * S * v + (r() - .5) * 12, my + dx * S * v + (r() - .5) * 12 + 5, (17 + r() * 7) * d, r() < .6 ? kinds[0] : kinds[1], r() * 2 - 1);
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
  if (K9.light) K9.light(c, M, list, P, ks, q);
  if (!o.nosite) for (const [k, e] of list) if (e.site) { const [x, y] = pxk(k); ell(c, 'rgba(0,0,0,.25)', x + 1, y + 11, 9, 3); ell(c, P.acc, x, y - 2, 10.5); ell(c, P.panel, x, y - 2, 8.4); c.fillStyle = P.acc; c.font = '700 14px Eczar, Georgia, serif'; c.textAlign = 'center'; c.fillText('?', x, y + 3); }
  if (!o.noborder) { c.globalAlpha = .4; borders(1); c.globalAlpha = 1; }
}

// A small made-up country, the same in every look, for comparing them side by side
function sampler(a) {
  const cells = {}, t = { '0,0': 'grass', '1,0': 'grass', '0,1': 'grass', '-1,1': 'grass', '-1,0': 'dry', '0,-1': 'hill', '1,-1': 'grass', '2,-1': 'grass', '2,0': 'grass', '1,1': 'forest', '0,2': 'forest', '-1,2': 'grass', '-2,2': 'grass', '-2,1': 'water', '-2,0': 'grass', '-1,-1': 'mtn', '0,-2': 'mtn', '1,-2': 'forest', '2,-2': 'forest' }, b = { '0,0': 'seat', '1,0': 'town', '-1,1': 'g', '0,1': 'g', '-1,2': 'g', '2,-1': 'w', '1,-1': 'w', '-1,0': 't', '-2,1': 't', '-2,0': 'm' };
  for (const k of disc('0,0', 5)) { const [q, r] = UK(k), h = hash(k, 21), n = kd(k, '0,0'); cells[k] = { q, r, seen: 1, t: t[k] || (q < -2 || q + r < -3 && q < 0 ? 'water' : q > 2 && r < 0 ? (h < .55 ? 'mtn' : 'hill') : r > 2 ? (h < .3 ? 'marsh' : q > 0 ? 'water' : 'grass') : h < .5 ? 'forest' : h < .8 ? 'grass' : 'hill'), ...(b[k] ? { b: b[k], tier: k === '2,-1' || k === '0,1' ? 2 : 1 } : {}), ...(n < 2 || b[k] || k === '0,-1' ? { own: 'p' } : {}) }; }
  const road = {}, trail = {}; for (const [x, y] of [['0,0', '-1,0'], ['0,0', '1,-1'], ['0,0', '0,1'], ['0,1', '0,2'], ['0,2', '1,2']]) (a ? road : trail)[EK(x, y)] = 4;
  return { age: a, R: 4, cells, road, trail, rivals: [], stage: a ? 1 : 0 };
}
