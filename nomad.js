// Ever Wider: the Nomadic Age on screen. A family walks out of the ice, from sign to sign, until it finds a place to stop.
// The words and what they do are in tale.js; ui.js starts the walk and takes over again when the first fire is lit.

const X0 = -12, STEP = 5; // the walk runs left to right, five spaces between stops
const nodeAt = (seed, i, j) => { // where stop i (0 is the start), choice j, stands on the map
  if (!i) return '-12,0'; const r = [-3, 0, 3][j] + (hash('n' + seed + i, j) < .35 && j === 1 ? (i % 2 ? 1 : -1) : 0), X = X0 + i * STEP + (hash('x' + seed + i, j) - .5) * 1.4; return K(Math.round(X - r / 2), r);
};
function walkMap(seed, D) { // tundra on the left, green valleys on the right
  const cells = {}, s = seed & 0xffff;
  for (let r = -7; r <= 7; r++) for (let X = -17; X <= 18; X++) {
    const q = X - Math.floor(r / 2), f = (X + 14 + (fbm(X * .4 + 9, r * .4, s) - .5) * 5) / 28, e = fbm(X * .33, r * .33 + 40, s + 5), m = fbm(X * .37 + 70, r * .37, s + 9), out = Math.abs(r) > 4;
    cells[K(q, r)] = { q, r, seen: 1, t: f < .47 ? (e > .66 ? 'mtn' : e < .3 ? 'water' : 'snow') : f < .62 ? (e > .64 ? 'mtn' : e > .54 ? 'hill' : m > .56 ? 'snow' : 'dry') : f < .8 ? (e > .62 ? 'hill' : m > .58 ? 'forest' : m > .44 ? 'grass' : 'dry') : e < .36 && out ? 'water' : e > .64 ? 'hill' : m > .53 ? 'forest' : m < .34 ? 'marsh' : 'grass' };
  }
  const put = (i, list) => list.forEach((o, j) => { const c = cells[nodeAt(seed, i, j)]; if (c.t === 'mtn' || c.t === 'water') c.t = i < 3 ? 'snow' : 'grass'; c.mark = { n: o.pl || o.n, i: o.i, lv: 1 }; });
  D.stops.forEach((l, a) => put(a + 1, l)); put(4, D.valleys); const st = cells['-12,0']; st.t = 'snow';
  D.valleys.forEach((v, j) => { const o = nbs(nodeAt(seed, 4, j)); let n = 0; for (const t in v.e.home) for (let i = 0; i < v.e.home[t] && n < 6; i++) cells[o[n++]].t = t; });
  return { age: 0, R: 0, cells, trail: {}, road: {}, rivals: [], stage: 0 };
}
const DAWN = [[0, '#4a5c9c'], [1, '#7f7cb6'], [2, '#e0a99c'], [3, '#ffe6bd'], [4, '#6a63ab'], [5, '#fff0d2']];
const LOOKERS = [{ col: '#7b6a9a', id: 4, hat: 'hood', robe: 1, it: 'staff' }, { col: '#c9743a', id: 1, hat: 'scarf', it: 'pot' }, { col: '#a8473a', id: 2, hat: 'leaf', it: 'spear' }, { col: '#3f7fa8', id: 3, hat: 'straw', it: 'staff' }];

// st: {seed, clan, f, picks, at}. E: what ui.js lends us {cv, ctx, still, effText, dot, save, done}
function wander(st, E) {
  const D = deal3(st.seed), M = walkMap(st.seed, D), map = bake(M, innerWidth < 700 ? 1.5 : 2, false), el = document.getElementById('walk'), panel = el.querySelector('#walkP'), song = el.querySelector('#song'), head = el.querySelector('#leg'), c = E.ctx, front = leader(st.seed, st.f), lead = LEADS[front];
  const mistC = document.createElement('canvas'), mc = mistC.getContext('2d'), skyC = document.createElement('canvas'), sk = skyC.getContext('2d'), cam = { x: 0, y: 0, z: 1 }, goal = { x: 0, y: 0, z: 1 }; let go = null, hot = -1, first = 1, live = true, near = null;
  const fill = (s, who) => s.replace(/\{lead\}/g, lead).replace(/\{who\}/g, who).replace(/^the /, 'The ').replace(/([.!?] )the (?=grandmother|potter|hunter|wanderer)/g, '$1The ');
  const listAt = n => n < 3 ? D.stops[n] : n < 4 ? D.valleys : trail3(D, st.picks);
  const night = () => st.picks.length === 4; // three guests, one place at the fire
  const xy = (i, j) => { if (i === 5) { const [x, y] = xy(4, choice(3)), [a, b] = [[-118, -58], [122, -34], [-20, 104]][j]; return [x + a, y + b]; } const [x, y] = pxk(nodeAt(st.seed, i, j)); return [x, y]; }, camp = (i, j) => { const [x, y] = xy(i, j); return i ? [x - 4, y + 27] : [x, y + 6]; };
  const choice = i => { const p = st.picks[i]; return Array.isArray(p) ? p[0] : p; };
  const path = () => { const o = [camp(0, 0)]; st.picks.slice(0, 4).forEach((p, i) => o.push(camp(i + 1, choice(i)))); if (!night() && st.at !== null && st.at !== undefined) o.push(camp(st.picks.length + 1, st.at)); return o; };
  const curve = (a, b, u) => { const k = Math.sin(a[0] * 7 + b[1]) * 34, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + k, v = 1 - u; return [v * v * a[0] + 2 * u * v * mx + u * u * b[0], v * v * a[1] + 2 * u * v * my + u * u * b[1]]; };
  const cast = () => { // who is walking: the leader in front, and whoever has joined
    const o = [{ ...LOOKERS[front], big: 1 }, { col: '#8a5a34', id: 5, it: 'pack' }, { col: '#c7a566', id: 6, it: 'basket' }, { beast: 'dog' }, { col: '#6f7f4a', id: 0, kid: 1 }, { col: '#a8473a', id: 7, it: 'sack' }, { col: '#c9743a', id: 9, kid: 1 }];
    st.picks.forEach((p, a) => { if (!Array.isArray(p)) return; const e = D.stops[a][p[0]].o[p[1]][1]; if (e.party === 'way') o.splice(1, 0, { col: '#d98a3a', id: 11, hat: 'hood', it: 'staff' }); if (e.party === 'war') o.splice(1, 0, { col: '#5d6b78', id: 14, hat: 'hood', it: 'spear', kid: 1 }); }); return o;
  };
  let folk = cast();

  // ---- Drawing ----
  function free() { // the part of the screen that the words leave open
    const W = innerWidth, H = innerHeight, top = panel.offsetTop; return { x: 14, y: 62, w: W - 28, h: Math.max(140, (panel.hidden ? H - 90 : top) - 78) };
  }
  function aim() {
    const n = st.picks.length, pts = []; let one = null;
    if (n === 5 || night() && st.at !== null) one = xy(4, choice(3)); else if (st.at !== null && st.at !== undefined) one = xy(n + 1, st.at); else { pts.push(camp(n, n ? choice(n - 1) : 0)); for (let j = 0; j < 3; j++) pts.push(xy(n + 1, j)); }
    const f = free(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    if (one) { goal.z = Math.min(2.1, Math.max(1, f.h / 175)); goal.x = one[0]; goal.y = one[1] + 8; }
    else { const w = Math.max(...xs) - Math.min(...xs) + 130, h = Math.max(...ys) - Math.min(...ys) + 120; goal.z = Math.max(.42, Math.min(1.9, f.w / w, f.h / h)); goal.x = (Math.max(...xs) + Math.min(...xs)) / 2; goal.y = (Math.max(...ys) + Math.min(...ys)) / 2 + 2; }
    goal.x -= (f.x + f.w / 2 - innerWidth / 2) / goal.z; goal.y -= (f.y + f.h / 2 - innerHeight / 2) / goal.z; if (first || E.still) Object.assign(cam, goal); first = 0;
  }
  const at = u => { const p = path(); if (!go || night()) return p[p.length - 1]; return curve(p[p.length - 2], p[p.length - 1], u); };
  function scene(t, o = {}) {
    const W = innerWidth, H = innerHeight, dpr = E.cv.width / W, P = palOf(0), pr = Math.min(5, st.picks.length + (st.at !== null && st.at !== undefined ? (go ? go.u : 1) : 0));
    if (!o.cam) for (const k of ['x', 'y', 'z']) cam[k] += (goal[k] - cam[k]) * (E.still ? 1 : .055); const V = o.cam || cam;
    const view = x => { x.translate(W / 2, H / 2); x.scale(V.z, V.z); x.translate(-V.x, -V.y); };
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = P.fog; c.fillRect(0, 0, W, H); view(c); c.drawImage(map.cv, -map.W / 2, -map.H / 2, map.W, map.H);
    const pts = path(), end = pts.length - 1;
    // the trodden way
    c.lineCap = 'round'; c.setLineDash([1, 7]); for (let i = 1; i <= end; i++) { const m = go && !night() && i === end ? go.u : 1; if (!m) continue; for (const [w, col, d] of [[3.6, 'rgba(20,24,44,.5)', 1], [2.4, 'rgba(255,255,255,.85)', 0]]) { c.beginPath(); for (let u = 0; u <= 20; u++) { const [x, y] = curve(pts[i - 1], pts[i], u / 20 * m); c[u ? 'lineTo' : 'moveTo'](x, y + 2 + d); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); } } c.setLineDash([]); c.lineCap = 'butt';
    // night, giving way to morning
    let k = 0; while (k < DAWN.length - 2 && DAWN[k + 1][0] <= pr) k++; const sky = mix(DAWN[k][1], DAWN[k + 1][1], Math.min(1, pr - DAWN[k][0]));
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = sky; c.fillRect(0, 0, W, H); c.restore();
    if (!o.cam || go) guests(t, pts); people(t, pts);
    mist(t, view, pr, P, dpr, pts, V);
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); { const a = Math.max(0, 1 - pr / 2.4, 1 - Math.abs(pr - 4.1) / .9); if (a) aurora(t, W, H, a); } if (pr < 3.2 && !E.still) snow(t, W, H, 1 - pr / 3.2); if (LOOK === 'dio') { const dawn = Math.max(0, Math.min(1, (pr - 1.7) / 1.1)) * Math.min(1, Math.abs(pr - 4.1) / .7); if (dawn) { c.globalAlpha = dawn * .55; FX.sun(c, W, H, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = dawn * (.27 + (E.still ? 0 : Math.sin(t / 4100) * .12)); const r = Math.max(W, H) * 1.05; c.drawImage(FX.rays(), 0, 0, r, r); } } c.restore();
    if (!o.cam) signs(t);
  }
  function mist(t, view, pr, P, dpr, pts, V) { // what nobody has seen yet, and what is already being forgotten
    const W = innerWidth, H = innerHeight, q = .5; if (mistC.width !== Math.ceil(W * q)) { mistC.width = Math.ceil(W * q); mistC.height = Math.ceil(H * q); } else if (mistC.height !== Math.ceil(H * q)) mistC.height = Math.ceil(H * q);
    mc.setTransform(q, 0, 0, q, 0, 0); mc.globalCompositeOperation = 'source-over'; mc.clearRect(0, 0, W, H); mc.save(); view(mc); mc.fillStyle = pr < 3 ? mix('#141c3c', P.fog, pr / 3) : P.fog; mc.fillRect(-4000, -3000, 8000, 6000); const tt = E.still ? 9000 : t; if (LOOK !== 'ink') for (let i = 0; i < 16; i++) { const x = ((hash('mi', i) * 2400 + tt * (.008 + i % 3 * .003)) % 2400) - 1200 + V.x * .35, y = (hash('mi', i + 40) - .5) * 1100 + V.y * .35; mc.globalAlpha = pr < 3 ? .1 + pr * .02 : .1; FX.put(mc, FX.cloud(i % 3), x, y, 720, 400); } mc.globalAlpha = 1;
    mc.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, a) => { const g = mc.createRadialGradient(x, y, r * .25, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); mc.fillStyle = g; mc.fillRect(x - r, y - r, r * 2, r * 2); }, w = i => Math.sin(t / 1700 + i * 2) * 6;
    const gw = go && !night() ? go : null; pts.forEach((p, i) => { if (i < pts.length - 1 || !gw) hole(p[0], p[1] - 12, 165 + w(i), i < pts.length - 2 ? .72 : 1); if (i) for (const u of [.33, .66]) if (i < pts.length - 1 || !gw || gw.u > u) hole(...curve(pts[i - 1], p, u), 120, .8); }); const h = at(gw ? gw.u : 1); hole(h[0], h[1], 170, 1);
    const n = st.picks.length; if (st.at === null || st.at === undefined) { if (n < 5) for (let j = 0; j < 3; j++) { const [x, y] = xy(n + 1, j); hole(x, y, (hot === j ? 128 : 108) + w(j + 3), .97); hole((x * .6 + pts[pts.length - 1][0] * .4), (y * .6 + pts[pts.length - 1][1] * .4), 95, .45); } } else if (gw) hole(...xy(n + 1, st.at), 125, .97);
    mc.restore(); c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(mistC, 0, 0, W, H); c.restore();
  }
  function people(t, pts) {
    const it = [], z = 1.45, s = TALL[0], tt = E.still ? 0 : t, p = pts[pts.length - 1];
    if (go && !night()) { const a = pts[pts.length - 2], len = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1; folk.forEach((o, i) => { const u = Math.max(0, go.u * (1 + .5 * folk.length * 12 / len) - i * 12.5 / len); const v = Math.min(1, u), [x, y] = curve(a, p, v), [x2] = curve(a, p, Math.min(1, v + .02)); it.push([o, x, y + (i % 2 ? 4 : -2), u > 0 && u < 1 ? 'walk' : 'idle', x2 >= x ? 1 : -1, tt / 620 + i * .37]); }); }
    else { folk.forEach((o, i) => { const g = (i + .5) / folk.length * TAU + .5, r = 23; it.push([o, p[0] + Math.cos(g) * r, p[1] + Math.sin(g) * r * .52 + 3, i % 3 === 1 ? 'sit' : i % 3 ? 'talk' : 'idle', Math.cos(g) > 0 ? -1 : 1, tt / 2600 + i * .3]); }); }
    const fire = (!go || night()) && [p[0], p[1] + 3];
    if (fire) { c.save(); c.globalCompositeOperation = 'lighter'; const R = 1 + Math.sin(tt / 130) * .04 + Math.sin(tt / 53) * .025; c.globalAlpha = .5; FX.put(c, FX.glow('#ff8a34'), fire[0], fire[1], 250 * R, 190 * R); c.globalAlpha = .75; FX.put(c, FX.glow('#ffb45a'), fire[0], fire[1] - 3, 92 * R); c.restore(); it.push([null, fire[0], fire[1]]); }
    it.sort((a, b) => a[2] - b[2]); for (const [o, x, y, pose, d, f] of it) {
      if (!o) { ell(c, '#3a2a22', x, y, 8, 3); const w = Math.sin(tt / 90) * 1.4; poly(c, '#ff8c3a', x - 5, y, x + w, y - 15 - w, x + 5, y); poly(c, '#ffe08a', x - 2.6, y, x + w * .6, y - 8, x + 2.6, y); for (let j = 0; j < 11 && !E.still; j++) { const u = (t / (1900 + j * 130) + j / 11) % 1; c.globalAlpha = (1 - u) * Math.min(1, u * 8); FX.put(c, FX.glow('#ffb24a'), x + Math.sin(u * 8 + j * 2) * (4 + u * 9) + u * 8, y - 10 - u * 58, 5.5 - u * 3); } c.globalAlpha = 1; continue; }
      const sp = o.beast ? beastS(0, s * 1.3, o.beast, pose === 'walk' ? f * 1.4 : 0, null, d) : folkS(0, +(s * z * (o.kid ? .68 : o.big ? 1.12 : 1)).toFixed(1), o, pose, f, pose === 'sit' ? null : o.it, d); stamp(c, sp, x, y);
    }
  }
  function aurora(t, W, H, a) { // painted small and stretched, so the curtains have no edges
    const q = 1 / 12, w = Math.ceil(W * q) + 4, h0 = Math.ceil(H * .5 * q); if (skyC.width !== w || skyC.height !== h0) { skyC.width = w; skyC.height = h0; } else sk.clearRect(0, 0, w, h0); sk.globalCompositeOperation = 'lighter'; const tt = E.still ? 0 : t;
    [['#2fd6a0', 0], ['#5a7cff', 1.7], ['#c46cff', 3.1]].forEach(([col, o], i) => { for (let k = 0; k < w; k++) { const x = (k - 2) / q, y = (H * (.05 + i * .035) + Math.sin(x / 210 + tt / 4200 + o) * 34 + Math.sin(x / 83 - tt / 3100 + o) * 13) * q, h = (90 + Math.sin(x / 57 + tt / 1700 + o) * 42) * q, g = sk.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, alpha(col, 0)); g.addColorStop(.3, alpha(col, .24 * a)); g.addColorStop(1, alpha(col, 0)); sk.fillStyle = g; sk.fillRect(k, y, 1, h); } });
    c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(skyC, -2 / q, 0, w / q, h0 / q); c.globalCompositeOperation = 'source-over';
  }
  function snow(t, W, H, a) { c.fillStyle = '#ffffff'; for (let i = 0; i < 130; i++) { const v = 1 + i % 4 * .5 + (i % 17 === 0 ? 2.2 : 0), x = (hash('fl', i) * W * 1.3 - t * .012 * v + Math.sin(t / 1300 + i) * 14) % W, y = (hash('fl', i + 300) * H + t * .022 * v) % H; c.globalAlpha = a * (.35 + v * .2); if (v > 3) FX.put(c, FX.glow('#ffffff'), (x + W) % W, y, 15 + v * 3); else ell(c, '#ffffff', (x + W) % W, y, .7 + v * .42); } c.globalAlpha = 1; }
  // What follows. One light for each stop, keeping its distance down the path; a little nearer every time. On the last night they stand around the camp.
  function guests(t, pts) {
    const L = trail3(D, st.picks), n = st.picks.length, tt = E.still ? 0 : t; if (!L.length) return;
    L.forEach((g, i) => {
      let x, y, a = 1, z = 1; const col = CALL[g.f].col;
      if (n === 5) { if (choice(4) !== i) return; [x, y] = pts[pts.length - 1]; x += 40; y -= 26; z = 1.35; }
      else if (night()) { [x, y] = xy(5, i); if (!go && st.at === null) return; const u = go ? go.u : 1, e = u * u * (3 - 2 * u), p = pts[pts.length - 1]; if (st.at === i) { x += (p[0] + 40 - x) * e; y += (p[1] - 26 - y) * e; z = 1.35; } else { x += (x - p[0]) * e * .7; y += (y - p[1]) * e * .7; a = 1 - e; } }
      else { const k = pts.length - 1, u = Math.max(.08 + i * .1, k + (go ? go.u - 1 : 0) - [.42, .62, .84][L.length - 1 - i] / (1 + n * .12)); const s = Math.min(k - 1, Math.floor(u)); [x, y] = curve(pts[s], pts[s + 1], u - s); x += (i - 1) * 13; y += Math.sin(tt / 1400 + i * 2) * 4 - 16; z = .8; }
      if (a <= 0) return; const R = 34 * z + Math.sin(tt / 480 + i * 2) * 3; c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; const G2 = c.createRadialGradient(x, y, 1, x, y, R); G2.addColorStop(0, alpha(col, .75)); G2.addColorStop(.35, alpha(col, .28)); G2.addColorStop(1, alpha(col, 0)); c.fillStyle = G2; c.fillRect(x - R, y - R, R * 2, R * 2); c.restore();
      c.save(); c.globalAlpha = a; if (z > .9) { c.translate(x, y); c.scale(z, z); landmark(c, 0, 0, g.i, palOf(0), 1); } else { const b = Math.sin(tt / 900 + i * 2.6) > .96 ? .3 : 1; for (const d of [-3.4, 3.4]) { c.fillStyle = '#fffbe6'; c.beginPath(); c.ellipse(x + d, y, 1.9, 1.9 * b, 0, 0, TAU); c.fill(); } } c.restore();
    });
  }
  function signs(t) { // the places you could walk to, glowing through the mist
    const n = st.picks.length; if (n > 4 || st.at !== null && st.at !== undefined) return; const list = listAt(n), W = innerWidth, dp = E.cv.width / W; near = [];
    list.forEach((o, j) => { const [x, y] = xy(n + 1, j), col = night() ? CALL[o.f].col : '#ffd98a', on = hot === j, R = (on ? 52 : 40) + (E.still ? 0 : Math.sin(t / 500 + j * 2) * 4); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - 2, 6, x, y - 2, R); g.addColorStop(0, alpha(col, on ? .5 : .3)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R - 2, R * 2, R * 2); c.globalAlpha = (on ? .75 : .42) + (E.still ? 0 : Math.sin(t / 700 + j * 2.2) * .1); FX.put(c, FX.glow(col), x, y - 44, on ? 46 : 34, on ? 260 : 200); c.restore();
      c.save(); c.translate(x, y); c.scale(on ? 1.5 : 1.3, on ? 1.5 : 1.3); landmark(c, 0, 0, o.i, palOf(0), 1); c.restore();
      c.strokeStyle = alpha(col, on ? 1 : .75); c.lineWidth = (on ? 3 : 1.8) / cam.z; c.beginPath(); c.ellipse(x, y + 9, 25, 12, 0, 0, TAU); c.stroke();
      const X = (x - cam.x) * cam.z + W / 2, Y = (y - cam.y) * cam.z + innerHeight / 2; near.push([X, Y]); c.save(); c.setTransform(dp, 0, 0, dp, 0, 0); c.font = `700 ${W < 700 ? 14 : 18}px Eczar, Georgia, serif`; c.lineJoin = 'round'; const s = o.pl || o.n, w = c.measureText(s).width / 2, LX = Math.max(w + 8, Math.min(W - w - 8, X)), LY = Y + 34 * cam.z; c.textAlign = 'center'; c.strokeStyle = 'rgba(8,12,28,.85)'; c.lineWidth = 5; c.strokeText(s, LX, LY); c.fillStyle = on ? '#fff' : '#ffeecb'; c.fillText(s, LX, LY); c.restore(); });
  }
  function frame(t) { if (go) { go.t0 = go.t0 || t; go.u = Math.min(1, (t - go.t0) / go.ms); if (go.u >= 1) { go = null; arrive(); } } scene(t); }

  // ---- Words ----
  function show(html, wide) {
    panel.innerHTML = html; panel.className = wide ? 'wide' : ''; panel.hidden = false; panel.scrollTop = 0; hot = -1;
    head.innerHTML = `<b>Nomadic Age</b><span>${LEGS[Math.min(4, st.picks.length)]}</span><span class="way" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= st.picks.length ? 'on' : ''}"></i>`).join('')}</span>`; const T = lines(); song.innerHTML = T.map(x => `<p>${x}</p>`).join('');
    panel.querySelectorAll('[data-j]').forEach(b => { const j = +b.dataset.j; b.onmouseenter = b.onfocus = () => { hot = j; }; b.onmouseleave = () => { hot = -1; }; }); aim(); panel.focus({ preventScroll: true });
  }
  const lines = () => { const l = st.picks.map((p, i) => i < 3 ? D.stops[i][p[0]].o[p[1]][3].replace(/\{who\}/g, D.names[i]) : i < 4 ? D.valleys[p].s : trail3(D, st.picks)[p].s); return l; };
  const behind = () => { // the build-up: what has started to follow, and what was already there
    const L = trail3(D, st.picks), n = L.length; if (!n) return ''; const g = L[n - 1];
    return `<div class="behind"><span class="dots">${L.map(g => E.dot(g.f)).join('')}</span><p>${g.tr} ${n === 1 ? 'Something is following you.' : n === 2 ? 'That makes two of them.' : 'There are three of them now, and they are getting closer.'}</p></div>`;
  };
  function crossroads() {
    const n = st.picks.length, l = listAt(n); SFX.play('snow_wind', { delay: n ? .6 : 0 });
    if (n === 4) show(`<h2>${SINCE[4]}</h2><p>${LASTNIGHT}</p><p class="ask">Who do you let in? What it gives you goes with your people through every age.</p><div class="omens">${l.map((g, j) => `<button class="disc" data-j="${j}" style="--c:${CALL[g.f].col};--n:${j}"><span class="em">${E.ic(g.f)}</span><small>${g.pl}</small><i>${g.om}</i><b>${g.n}</b><span>${g.d}</span></button>`).join('')}</div>`, 1);
    else show(`<h2>${n ? SINCE[n] : OPENING[0]}</h2>${n ? n < 4 ? behind() : '' : `<p>${OPENING[1]}</p>`}<p class="ask">${n < 3 ? 'Something ahead, three ways. Where do you walk?' : 'Three valleys, green to the edges. Where do you stop walking?'}</p><div class="ways">${l.map((s, j) => `<button class="opt" data-j="${j}"><span class="dots">${(n < 3 ? [...new Set(s.o.map(o => o[2]))] : [s.f]).map(E.dot).join('')}</span><span><b>${s.n}</b><small>${s.om}</small>${n === 3 ? `<small class="gain">${E.effText(s.e)}</small>` : ''}</span></button>`).join('')}</div>`, 1);
    panel.querySelectorAll('[data-j]').forEach(b => b.onclick = () => walk(+b.dataset.j));
  }
  function walk(j) { st.at = j; E.save(st); hot = -1; if (E.still) return arrive(); SFX.play('nomad_step'); panel.hidden = true; go = { u: 0, ms: 3000, t0: 0 }; aim(); }
  function arrive() {
    const n = st.picks.length, o = listAt(n)[st.at], who = D.names[n];
    if (n === 4) { show(`<h2>${o.pl}</h2><p>${fill(o.x, who)}</p><div class="fl gift">${E.dot(o.f)}<span><b>${o.n}</b>${o.d}.</span></div><button class="go" id="wgo">Carry it with you</button>`); panel.querySelector('#wgo').onclick = () => take(st.at); }
    else if (n < 3) { show(`<h2>${o.n}</h2><p>${fill(o.x, who)}</p><div class="opts">${o.o.map((x, i) => `<button class="opt" data-o="${i}">${E.dot(x[2])}<span><b>${fill(x[0], who)}</b><small>${E.effText(x[1])}</small></span></button>`).join('')}</div>`); panel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => take([st.at, +b.dataset.o])); }
    else { show(`<h2>${o.n}</h2><p>${o.x}</p><div class="fl">${E.effText(o.e)}</div><button class="go" id="wgo">Stop here</button>`); panel.querySelector('#wgo').onclick = () => take(st.at); }
  }
  function take(p) { SFX.play('nomad_choose'); st.picks.push(p); st.at = null; folk = cast(); E.save(st); next(); }
  function next() {
    if (st.picks.length < 5) return crossroads(); const T = taleOf(st.seed, st.f, st.picks), g = GIFTS.find(g => g.id === T.gift);
    show(`<h2>The song of the ${st.clan} family</h2><div class="verse">${T.song.map(x => `<p>${x}</p>`).join('')}</div><div class="fl gift">${E.dot(g.f)}<span><b>${g.n}</b>${g.d}.</span></div><button class="go" id="wgo">Light the first fire</button>`); song.innerHTML = '';
    panel.querySelector('#wgo').onclick = () => { if (!live) return; live = false; el.hidden = true; off(); E.done(T, scene, () => ({ ...cam }), xy(4, choice(3))); };
  }
  const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || panel.hidden) return; const b = panel.querySelectorAll('[data-j],[data-o]')[e.key - 1]; if (b) b.click(); };
  const tap = e => { if (go) { SFX.stop('nomad_step'); go.t0 = -1e9; return; } if (!near || panel.hidden || st.at !== null && st.at !== undefined) return; const j = near.findIndex(p => Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 46); const b = j >= 0 && panel.querySelector(`[data-j="${j}"]`); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); hot = j; } };
  const rs = () => { if (live) aim(); }; function off() { removeEventListener('keydown', key); E.cv.removeEventListener('pointerup', tap); removeEventListener('resize', rs); }
  addEventListener('keydown', key); E.cv.addEventListener('pointerup', tap); addEventListener('resize', rs);
  el.hidden = false; if (st.at === undefined) st.at = null; st.at !== null ? arrive() : next(); return frame;
}
