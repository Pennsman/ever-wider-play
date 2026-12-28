// Ever Wider: what stands in front of what. The map is one flat painting, and people, wheels, flags and smoke are drawn over it.
// So the painting is run a second time in "depth ink", where every standing thing is one flat colour that says where its foot is.
// From that we cut out the visible part of each standing thing, and lay it back over anybody who passes behind it.
let DEEP = null, AT = -1e9; // DEEP: told the foot of each thing as it is painted; AT: the foot of the thing being painted now
const level = b => { AT = b; if (DEEP) DEEP(b); };

const DEPTH = (() => {
  const CW = 200, CH = 200, STEP = 1.25, COL = 20, proto = CanvasRenderingContext2D.prototype, prop = k => Object.getOwnPropertyDescriptor(proto, k), FS = prop('fillStyle'), SS = prop('strokeStyle');
  let ink = null, scrs = null, used = null;
  const faint = v => typeof v === 'string' && v.startsWith('rgba') && parseFloat(v.slice(v.lastIndexOf(',') + 1)) < .5;
  const NEAR = new WeakMap(), near = img => { let n = NEAR.get(img); if (!n) { n = document.createElement('canvas'); n.width = img.width; n.height = img.height; n.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0); NEAR.set(img, n); } return n; }; // a copy kept in ordinary memory: reading it back from the graphics card each time is what costs
  // A canvas that ignores colour: solid shapes go down in the current depth, shadows and glows not at all
  function inkPot(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const d = cv.getContext('2d', { willReadFrequently: true }); scrs = [40, 72, 130, 260].map(n => { const v = document.createElement('canvas'); v.width = v.height = n; return v.getContext('2d', { willReadFrequently: true }); }); // the smaller the scrap paper, the quicker
    let f = '#000', s = '#000', on = false, col = '#000'; const ok = v => on && !faint(v) && d.globalAlpha >= .5;
    Object.defineProperty(d, 'fillStyle', { get: () => f, set: v => { f = v; } }); Object.defineProperty(d, 'strokeStyle', { get: () => s, set: v => { s = v; } });
    const flat = (name, stroke) => { d[name] = (...a) => { if (!ok(stroke ? s : f)) return; (stroke ? SS : FS).set.call(d, col); proto[name].apply(d, a); }; };
    flat('fill'); flat('fillRect'); flat('stroke', 1); flat('strokeRect', 1); d.fillText = d.strokeText = () => { };
    d.drawImage = (img, x, y, w, h) => { if (!on || d.globalAlpha < .5) return; const m = d.getTransform(), W = Math.max(1, Math.min(260, Math.ceil(w * m.a))), H = Math.max(1, Math.min(260, Math.ceil(h * m.d))), X = x * m.a + m.e, Y = y * m.d + m.f; if (X > cv.width || Y > cv.height || X + W < 0 || Y + H < 0) return; const scr = scrs.find(v => v.canvas.width >= Math.max(W, H)); scr.globalCompositeOperation = 'source-over'; scr.clearRect(0, 0, W, H); scr.drawImage(near(img), 0, 0, W, H); scr.globalCompositeOperation = 'source-atop'; scr.fillStyle = col; scr.fillRect(0, 0, W, H); proto.drawImage.call(d, scr.canvas, 0, 0, W, H, x, y, w, h); };
    return { cv, d, set(v) { on = v !== null; col = `rgb(${v || 0},0,0)`; }, wipe() { d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.setLineDash([]); d.clearRect(0, 0, cv.width, cv.height); } };
  }
  const mute = { solid() { }, door() { }, smoke: [], sails: [], wheels: [], beams: [], flags: [], fires: [], doors: {} };
  function build(M, m, i, j) {
    const ss = m.ss, w = Math.round(CW * ss), h = Math.round(CH * ss), X0 = i * w, Y0 = j * h, x0 = X0 / ss - m.W / 2, y0 = Y0 / ss - m.H / 2, lo = y0 - 15; if (!ink || ink.cv.width !== w || ink.cv.height !== h) ink = inkPot(w, h);
    const { d } = ink, was = LIVE, wasAt = AT; ink.wipe(); d.save(); d.setTransform(ss, 0, 0, ss, -x0 * ss, -y0 * ss); used = new Uint8Array(256); ink.set(null);
    DEEP = b => { if (b === null) return ink.set(null); const v = b < -1e4 ? 0 : Math.max(1, Math.min(255, Math.floor((b - lo) / STEP) + 1)); used[v] = 1; ink.set(v); }; LIVE = mute;
    try { paint(d, M, Object.keys(M.cells), { box: [x0, y0, x0 + CW, y0 + CH] }); } finally { DEEP = null; LIVE = was; AT = wasAt; for (const k of ['smoke', 'sails', 'wheels', 'beams', 'flags', 'fires']) mute[k].length = 0; d.restore(); }
    const px = d.getImageData(0, 0, w, h).data, lut = new Uint8Array(256); { let a = 0; for (let v = 0; v < 256; v++) { if (used[v]) a = v; lut[v] = a; } let b = 0; for (let v = 255; v >= 0; v--) { if (used[v]) b = v; if (b && b - v < v - lut[v]) lut[v] = b; } } // soft edges between two things belong to the nearer foot
    const cw = Math.round(COL * ss), nc = Math.ceil(w / cw), B = new Int32Array(256 * nc * 5); for (let q = 0; q < B.length; q += 5) { B[q] = B[q + 1] = 1e6; B[q + 2] = B[q + 3] = -1; }
    const id = new Uint8Array(w * h); for (let p = 0; p < id.length; p++) if (px[p * 4 + 3] >= 110) id[p] = lut[px[p * 4]];
    for (let y = 1; y < h - 1; y++) for (let x = 1, p = y * w + 1; x < w - 1; x++, p++) { const v = id[p]; if (!v) continue; const l = id[p - 1], r = id[p + 1], u = id[p - w], e = id[p + w]; if ((l === v) + (r === v) + (u === v) + (e === v) < 2) id[p] = Math.max(l !== v ? l : 0, r !== v ? r : 0) || v; } // a stray line of in-between colour joins its neighbour
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const v = id[p]; if (!v) continue; const q = (v * nc + (x / cw | 0)) * 5; if (x < B[q]) B[q] = x; if (y < B[q + 1]) B[q + 1] = y; if (x > B[q + 2]) B[q + 2] = x; if (y > B[q + 3]) B[q + 3] = y; B[q + 4]++; }
    const P = []; for (let v = 1; v < 256; v++) for (let c = 0; c < nc; c++) { const q = (v * nc + c) * 5; if (B[q + 4] > 7) P.push({ v, c, x: B[q], y: B[q + 1], w: B[q + 2] - B[q] + 1, h: B[q + 3] - B[q + 1] + 1 }); }
    const cols = Array.from({ length: nc }, () => []), C = { x0, y0, cols, cv: null, old: 0 }; if (!P.length) return C;
    P.sort((a, b) => b.h - a.h); let ax = 0, ay = 0, row = 0; const AW = 1024; for (const p of P) { if (ax + p.w + 1 > AW) { ax = 0; ay += row + 1; row = 0; } p.u = ax; p.t = ay; ax += p.w + 1; row = Math.max(row, p.h); }
    const cv = document.createElement('canvas'); cv.width = AW; cv.height = ay + row; const c = cv.getContext('2d'), I = c.createImageData(AW, cv.height), o = I.data;
    for (const p of P) for (let y = 0; y < p.h; y++) { let a = (p.y + y) * w + p.x, b = ((p.t + y) * AW + p.u) * 4 + 3; for (let x = 0; x < p.w; x++, a++, b += 4) if (id[a] === p.v) o[b] = px[a * 4 + 3]; }
    c.putImageData(I, 0, 0); c.globalCompositeOperation = 'source-atop';
    for (const p of P) { c.drawImage(m.cv, X0 + p.x, Y0 + p.y, p.w, p.h, p.u, p.t, p.w, p.h); cols[p.c].push({ b: lo + (p.v - 1) * STEP, x: x0 + p.x / ss, y: y0 + p.y / ss, w: p.w / ss, h: p.h / ss, u: p.u, t: p.t, W: p.w, H: p.h, cv, n: 0 }); }
    C.cv = cv; return C;
  }
  let stampNo = 0, lastAt = -1e9; const wipe = C => { if (C.cv) C.cv.width = 0; };
  return {
    rest: true, // false while the view is moving: that is no time for heavy work
    drop(m) { if (m.deep) for (const C of m.deep.values()) wipe(C); m.deep = null; },
    // Which parts of the painting are still right after some spaces were repainted
    carry(old, part) { if (!old) return null; const r = S * 3.4 + 8, px = part.map(pxk); for (const C of old.values()) if (C.old || px.some(([x, y]) => x + r > C.x0 && x - r < C.x0 + CW && y + r > C.y0 && y - r < C.y0 + CH)) C.old = 1; return old; },
    // want: the boxes about to be drawn. Makes what is missing, a little each frame
    ready(M, m, want, ms) {
      const D = m.deep || (m.deep = new Map()), w = Math.round(CW * m.ss) / m.ss, h = Math.round(CH * m.ss) / m.ss, need = new Map(), t0 = performance.now(); m.dw = w; m.dh = h;
      for (const [a, b, c, d] of want) for (let j = Math.floor((b + m.H / 2) / h); j <= Math.floor((d + m.H / 2) / h); j++) for (let i = Math.floor((a + m.W / 2) / w); i <= Math.floor((c + m.W / 2) / w); i++) { const k = i + '_' + j, C = D.get(k); if (!C || C.old) need.set(k, [i, j, C ? 0 : 1, (need.get(k) || [0, 0, 0, 0])[3] + 1]); else C.t = t0; }
      if (need.size && (ms > 20 || this.rest && t0 - lastAt > 70)) for (const [k, [i, j]] of [...need].sort((a, b) => b[1][2] - a[1][2] || b[1][3] - a[1][3])) { const C = build(M, m, i, j), was = D.get(k); if (was) wipe(was); C.t = t0; D.set(k, C); if (performance.now() - t0 > ms) break; }
      if (need.size) lastAt = performance.now();
      let now = 0; for (const C of D.values()) if (t0 - C.t < 50) now++; const most = Math.min(170, now * 2 + 14); // keep what is on show, and about as much again
      if (D.size > most) for (const [k, C] of [...D].sort((a, b) => a[1].t - b[1].t).slice(0, D.size - most)) if (t0 - C.t > 50) { wipe(C); D.delete(k); } stampNo++;
    },
    has(m, x, y) { return m.deep && m.deep.has(Math.floor((x + m.W / 2) / m.dw) + '_' + Math.floor((y + m.H / 2) / m.dh)); },
    // Everything painted that stands nearer than y and covers part of this box, each piece once a frame
    over(m, [a, b, c, d], y, put) {
      const D = m.deep, w = m.dw, h = m.dh; for (let j = Math.floor((b + m.H / 2) / h); j <= Math.floor((d + m.H / 2) / h); j++) for (let i = Math.floor((a + m.W / 2) / w); i <= Math.floor((c + m.W / 2) / w); i++) {
        const C = D.get(i + '_' + j); if (!C) continue; const n = C.cols.length, z = w / n; for (let q = Math.max(0, Math.floor((a - C.x0) / COL)); q <= Math.min(n - 1, Math.floor((c - C.x0) / COL)); q++) for (const p of C.cols[q]) if (p.b > y && p.n !== stampNo && p.x < c && p.x + p.w > a && p.y < d && p.y + p.h > b) { p.n = stampNo; put(p); }
      }
    },
    build,
  };
})();

// ---- Finding a way round ----
// Every standing thing has a foot: a short level line nobody can walk through. People go round the end of it.
function wayfinder(L, dry) {
  const G = new Map(), BX = 40, BY = 20; for (const w of L.walls) for (let i = Math.floor((w[0] - 2) / BX); i <= Math.floor((w[1] + 2) / BX); i++) { const k = i * 4096 + Math.floor(w[2] / BY); let l = G.get(k); if (!l) G.set(k, l = []); l.push(w); }
  const crosses = (ax, ay, bx, by) => { if (ay > by) [ax, ay, bx, by] = [bx, by, ax, ay]; if (by === ay) return 0; let n = 0; const i0 = Math.floor(Math.min(ax, bx) / BX), i1 = Math.floor(Math.max(ax, bx) / BX); for (let j = Math.floor(ay / BY); j <= Math.floor(by / BY); j++) for (let i = i0; i <= i1; i++) { const l = G.get(i * 4096 + j); if (l) for (const w of l) if (w[2] > ay && w[2] <= by) { const x = ax + (bx - ax) * (w[2] - ay) / (by - ay); if (x > w[0] - 1.5 && x < w[1] + 1.5) n++; } } return n; };
  const wet = (ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 9); for (let i = 1; i < n; i++) if (!dry(pixHex(ax + (bx - ax) * i / n, ay + (by - ay) * i / n))) return 1; return 0; }, dim = (x, y) => L.hid(x, y - 7, y), lost = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6); let h = 0; for (let i = 1; i < n; i++) if (dim(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) h++; return h > 2 && h > n * .25; }, free = (p, q) => !crosses(...p, ...q) && !wet(...p, ...q) && !lost(p, q); // lost: out of sight for too much of the way
  function seek(p, q) {
    const far = Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])), g = far > 130 ? 8 : 6, m = 44, X = Math.min(p[0], q[0]) - m, Y = Math.min(p[1], q[1]) - m, w = Math.ceil((Math.abs(p[0] - q[0]) + m * 2) / g) + 1, h = Math.ceil((Math.abs(p[1] - q[1]) + m * 2) / g) + 1, N = w * h, cost = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N), heap = [], land = new Int8Array(N);
    const px = n => X + n % w * g, py = n => Y + Math.floor(n / w) * g, ok = n => land[n] || (land[n] = dry(pixHex(px(n), py(n))) ? 1 : -1), est = n => Math.hypot(px(n) - q[0], py(n) - q[1]);
    const push = (n, c) => { const f = c + est(n); let i = heap.length; heap.push([f, n]); while (i) { const u = i - 1 >> 1; if (heap[u][0] <= f) break; heap[i] = heap[u]; i = u; } heap[i] = [f, n]; };
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return top[1]; };
    const by = (n, f) => { const i = n % w, j = Math.floor(n / w); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && i + a >= 0 && j + b >= 0 && i + a < w && j + b < h) f(n + a + b * w, a && b ? g * 1.414 : g); }, near = (z, f) => { const n = Math.round((z[1] - Y) / g) * w + Math.round((z[0] - X) / g); f(n); by(n, f); };
    near(p, n => { const c = Math.hypot(px(n) - p[0], py(n) - p[1]) + 260 * crosses(p[0], p[1], px(n), py(n)); if (c < cost[n]) { cost[n] = c; push(n, c); } }); const end = new Map(); near(q, n => end.set(n, Math.hypot(px(n) - q[0], py(n) - q[1]) + 260 * crosses(px(n), py(n), q[0], q[1]))); let best = 1e9, last = -1;
    while (heap.length) { if (heap[0][0] >= best) break; const n = pop(); if (shut[n]) continue; shut[n] = 1; if (end.has(n) && cost[n] + end.get(n) < best) { best = cost[n] + end.get(n); last = n; } by(n, (o, d) => { if (shut[o]) return; const c = cost[n] + d + 260 * crosses(px(n), py(n), px(o), py(o)) + (ok(o) < 0 ? 400 : 0) + (dim(px(o), py(o)) ? d * 1.6 : 0); if (c < cost[o]) { cost[o] = c; from[o] = n; push(o, c); } }); }
    if (last < 0) return [p, q]; const raw = [q]; for (let n = last; n >= 0; n = from[n]) raw.push([px(n), py(n)]); raw.push(p); raw.reverse(); const out = [p]; let i = 0; while (i < raw.length - 1) { let j = raw.length - 1; while (j > i + 1 && !free(raw[i], raw[j])) j--; out.push(raw[j]); i = j; } return out;
  }
  const route = (p, q) => { if (free(p, q)) return [p, q]; const k = [p[0].toFixed(1), p[1].toFixed(1), q[0].toFixed(1), q[1].toFixed(1)].join(), was = WAYS.get(k); if (was && was.every((z, i) => !i || !crosses(...was[i - 1], ...z) && !wet(...was[i - 1], ...z))) return was; const r = seek(p, q); if (WAYS.size > 4000) WAYS.clear(); WAYS.set(k, r); return r; };
  // Where a path still has to pass through something, whoever walks it slips out of sight for a step
  const slips = pts => { const o = []; let l = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], m = Math.hypot(c - a, d - b), n = Math.ceil(m / 3); for (let j = 0; j < n; j++) if (crosses(a + (c - a) * j / n, b + (d - b) * j / n, a + (c - a) * (j + 1) / n, b + (d - b) * (j + 1) / n)) o.push(l + m * (j + .5) / n); l += m; } return o; };
  return { crosses, route, slips };
}
const WAYS = new Map(), slip = (o, d) => { let g = 0; for (const x of o) { const v = 1 - (Math.abs(d - x) - 3) / 5; if (v > g) g = v; } return Math.min(1, g); };
