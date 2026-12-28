// Ever Wider: light and weather over the map, and the small answers the world gives when something happens.
// Looks only: nothing here reads chance from the game or changes it. Soft shapes are painted once and stamped, so a frame stays cheap.

// Icons, as layers of [path, opacity, line width]. The panels, the medallions and the numbers that float up all share them.
const GLYPH = {
  food: [['M12 22V8', 1, 1.8], ['M12 8.500C9.800 6.800 9.800 3.800 12 1.500c2.200 2.300 2.200 5.300 0 7Z'], ['M11.300 13.200C7.900 13 5.800 10.800 5.600 7.400c3.500.2 5.600 2.400 5.700 5.800Zm0 5.600c-3.400-.2-5.500-2.400-5.700-5.800 3.500.2 5.600 2.400 5.700 5.800Z'], ['M12.700 13.200c3.400-.2 5.500-2.400 5.700-5.800-3.500.2-5.600 2.400-5.700 5.800Zm0 5.600c3.400-.2 5.500-2.400 5.700-5.800-3.500.2-5.600 2.400-5.700 5.800Z', .72]],
  goods: [['M10.300 9.600h3.400L14.300 22H9.700Z', .72], ['M4 3.600h10.200c3 0 5.200 1.400 6.300 4.200l-4.300-.6v2.900H4c-.9 0-1.500-.6-1.500-1.500V5.100c0-.9.600-1.500 1.500-1.500Z']],
  lore: [['M12 1.500l2.900 7.600L23 9.300l-6.400 5 2.200 7.900L12 17.700Z', .72], ['M12 1.500 9.100 9.100 1 9.300l6.400 5-2.200 7.900L12 17.700Z']],
  might: [['M12 1.800l8.800 3v6.400c0 5.300-3.600 9.300-8.800 11.200Z', .72], ['M12 1.800 3.200 4.800v6.400c0 5.300 3.600 9.300 8.800 11.200Z']],
  t: [['M4.500 18.500C8 9.500 11 19 14 12.500s3-6.500 5.500-7', .8, 2.6], ['M4.500 15.200a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm15-12a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z']],
  town: [['M9 21.500V9.200L13.500 5.500 18 9.200v12.300Z', 1], ['M1.500 21.500v-8.300L5.200 10 8.900 13.200v8.300Zm16.600 0v-6.300l2.300-2 2.300 2v6.300Z', .72], ['M13.500 5.500V1.200l4 1.500-4 1.500', 1]],
  settle: [['M6.500 2v20', 1, 2.2], ['M7.500 2.800c3.500-1.800 6 1.700 12 0l-2.700 4.500 2.700 4.500c-6 1.700-8.500-1.800-12 0Z'], ['M2.500 22h11', .72, 2]],
  way: [['M16.800 6.500 19.500 22', .72, 1.700], ['M10.500 1.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400Z'], ['M8.300 8h4.600l3.800 4.200-1.500 1.300-2.700-2 .6 4 2.600 6.500h-2.700l-2.500-5-2.800 5H5l3.100-7.300Z']],
  war: [['M4.500 21.500 16.800 5.800', 1, 2.300], ['M21.500 1.500l-1.800 7.600-5.200-4.200Z'], ['M3 6.500 6 4l3.500 3.500M14.500 15.500l6 6', .72, 2.300]],
  long: [['M12 8.200l3.300 1.900v3.800L12 15.800l-3.300-1.900v-3.800Z'], ['M12 1l3 1.700v3.500L12 8 9 6.200V2.700Zm0 15 3 1.800v3.500L12 23l-3-1.700v-3.500ZM5.200 4.900l3 1.700v3.500l-3 1.800-3-1.800V6.600Zm13.600 0 3 1.700v3.500l-3 1.800-3-1.800V6.600ZM5.200 12.100l3 1.800v3.500l-3 1.700-3-1.700v-3.500Zm13.600 0 3 1.800v3.500l-3 1.700-3-1.700v-3.500Z', .66]],
  arms: [['M4 3.500 18 18.500', 1, 2.400], ['M20 3.500 6 18.500', .72, 2.400], ['M14.500 20.500l5.500-5.500M19 19l2.500 2.500', 1, 2.300], ['M9.500 20.500 4 15M5 19l-2.500 2.500', .72, 2.300]],
  sun: [['M12 6.800a5.200 5.200 0 1 1 0 10.400 5.200 5.200 0 0 1 0-10.400Z'], ['M12 1v3M12 20v3M1 12h3M20 12h3M4.200 4.200l2.200 2.200M17.600 17.600l2.200 2.200M19.800 4.200l-2.200 2.200M6.400 17.600l-2.200 2.200', .72, 2.200]],
};
GLYPH.g = GLYPH.food; GLYPH.m = GLYPH.goods; GLYPH.l = GLYPH.lore; GLYPH.w = GLYPH.might;

const FX = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, SP = {}, now = () => performance.now(), ez = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), out = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
  const back = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; // overshoots, then settles
  const spr = (id, w, h, f) => { if (SP[id]) return SP[id]; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); return SP[id] = cv; };
  const rad = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const glow = col => spr('g' + col, 128, 128, c => rad(c, 64, 64, 64, [[0, alpha(col, 1)], [.18, alpha(col, .62)], [.45, alpha(col, .2)], [.75, alpha(col, .05)], [1, alpha(col, 0)]]));
  const puff = (col, i = 0) => spr('p' + col + i, 96, 96, c => { const R = seeded('puff', i); for (let j = 0; j < 9; j++) { const g = R() * TAU, r = 6 + R() * 16; rad(c, 48 + Math.cos(g) * r, 48 + Math.sin(g) * r, 17 + R() * 10, [[0, alpha(col, .5)], [.5, alpha(col, .26)], [1, alpha(col, 0)]]); } });
  const CW = 512, CH = 300;
  const mass = (c, i) => { const R = seeded('cloud', i + 3); c.setTransform(1, 0, 0, .8, 0, 34); for (let j = 0; j < 34; j++) { const u = R() * 2 - 1, r = (1 - u * u * .75) * 74 * (.6 + R() * .5); rad(c, CW / 2 + u * 176, 150 + (R() - .62) * 74 * (1 - u * u) + 14, r, [[0, 'rgba(255,255,255,.62)'], [.55, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]); } c.setTransform(1, 0, 0, 1, 0, 0); };
  const cloud = i => spr('c' + i, CW, CH, c => { mass(c, i); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(120, 30, 330, 280); g.addColorStop(0, '#fffaf0'); g.addColorStop(.5, '#fbe9d6'); g.addColorStop(1, '#a9a6d2'); c.fillStyle = g; c.fillRect(0, 0, CW, CH); });
  const gloom = i => spr('s' + i, CW / 2, CH / 2, c => { c.scale(.5, .5); c.drawImage(cloud(i), 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2c2a5e'; c.fillRect(0, 0, CW, CH); });
  const glint = (col = '#ffffff') => spr('i' + col, 48, 48, c => { rad(c, 24, 24, 10, [[0, alpha(col, 1)], [.3, alpha(col, .5)], [1, alpha(col, 0)]]); c.fillStyle = col; for (const [a, b] of [[21, 1.5], [1.5, 21]]) { c.beginPath(); c.moveTo(24 - a, 24); c.quadraticCurveTo(24, 24, 24, 24 - b); c.quadraticCurveTo(24, 24, 24 + a, 24); c.quadraticCurveTo(24, 24, 24, 24 + b); c.quadraticCurveTo(24, 24, 24 - a, 24); c.fill(); } });
  const halo = col => spr('h' + col, 512, 512, c => { rad(c, 256, 256, 256, [[0, alpha(col, 0)], [.7, alpha(col, 0)], [.86, alpha(col, .2)], [.945, alpha(col, .75)], [.96, '#ffffff'], [.972, alpha(col, .6)], [1, alpha(col, 0)]]); });
  const burst = col => spr('b' + col, 512, 512, c => { const R = seeded('burst'); c.translate(256, 256); for (let i = 0; i < 26; i++) { const g = i / 26 * TAU + R() * .16, w = .035 + R() * .06, r = 170 + R() * 86, L = c.createRadialGradient(0, 0, 10, 0, 0, r); L.addColorStop(0, alpha(col, .5)); L.addColorStop(1, alpha(col, 0)); c.fillStyle = L; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(g - w) * r, Math.sin(g - w) * r); c.lineTo(Math.cos(g + w) * r, Math.sin(g + w) * r); c.fill(); } });
  // Morning gold from the upper left, evening blue to the lower right. Painted tiny and stretched over the screen.
  const wash = cold => spr('w' + cold, 96, 96, c => { const a = c.createRadialGradient(4, 0, 4, 4, 0, 92); a.addColorStop(0, cold ? 'rgba(226,240,255,.34)' : 'rgba(255,206,128,.24)'); a.addColorStop(.45, cold ? 'rgba(214,232,255,.11)' : 'rgba(255,196,110,.08)'); a.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = a; c.fillRect(0, 0, 96, 96); const b = c.createRadialGradient(18, 12, 62, 18, 12, 122); b.addColorStop(0, 'rgba(38,34,96,0)'); b.addColorStop(1, 'rgba(38,34,96,.4)'); c.fillStyle = b; c.fillRect(0, 0, 96, 96); });
  const sun = (c, W, H, cold) => { c.drawImage(wash(cold ? 1 : 0), 0, 0, W, H); };
  const rays = () => spr('rays', 256, 256, c => { const R = seeded('rays', 4); c.translate(-20, -26); for (let i = 0; i < 6; i++) { const g = .34 + i * .19 + R() * .07, w = .03 + R() * .05, L = c.createRadialGradient(0, 0, 30, 0, 0, 310); L.addColorStop(0, 'rgba(255,232,176,.26)'); L.addColorStop(.5, 'rgba(255,226,160,.13)'); L.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = L; for (const m of [1, .8, .6, .4, .2]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(g - w * m) * 340, Math.sin(g - w * m) * 340); c.lineTo(Math.cos(g + w * m) * 340, Math.sin(g + w * m) * 340); c.fill(); } } });
  const put = (c, s, x, y, w, h = w) => c.drawImage(s, x - w / 2, y - h / 2, w, h);

  // ---- What the map gives the weather to work with, worked out when the map is painted ----
  function scan(G) {
    const o = { water: [], leaf: [], ember: [], edge: [], n: 0 }, C = G.cells;
    for (const k in C) { const e = C[k], [x, y] = pxk(k), h = hash(k, 91);
      if (!e.seen) { if (nbs(k).some(n => C[n] && C[n].seen)) o.edge.push([x, y, h]); continue; }
      o.n++; if (e.t === 'water') o.water.push([x, y, h]); else if (e.t === 'forest' && h < .42) o.leaf.push([x, y, h / .42]); if (e.b === 'm' || e.b === 'seat') o.ember.push([x, y, h]); }
    return o;
  }
  const wrapAll = (V, pw, ph, mx, my, t, vx, vy, n, f) => { const x0 = V.x - V.w - mx, x1 = V.x + V.w + mx, y0 = V.y - V.h - my, y1 = V.y + V.h + my; for (let i = 0; i < n; i++) { const X = hash('sky', i) * pw + t * vx, Y = ((i + hash('sky', i + 50) * .7) / n) * ph + t * vy; for (let x = X + Math.floor((x0 - X) / pw + 1) * pw; x < x1; x += pw) for (let y = Y + Math.floor((y0 - Y) / ph + 1) * ph; y < y1; y += ph) f(x, y, i); } };

  // Clouds, mist and light are soft and very large, and painting them full size was most of the work of a frame.
  // They are gathered on a small sheet, a quarter of the size each way, and laid over the picture once.
  const SHEET = {}, sheet = (n, W, H) => { const w = Math.max(8, Math.ceil(W / 4)), h = Math.max(8, Math.ceil(H / 4)), c = SHEET[n] || (SHEET[n] = document.createElement('canvas').getContext('2d')); if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); return c; };
  // Under the people: mist at the edge of what is known, sun on water, and the shadows of clouds
  function ground(c, G, map, t, V) {
    if (still) t = 40000; const L = map.fx || (map.fx = scan(G)), base = c.globalAlpha, P = palOf(G.age), inV = (x, y, m) => x > V.x - V.w - m && x < V.x + V.w + m && y > V.y - V.h - m && y < V.y + V.h + m;
    const fog = puff(mix(P.fog, '#ffffff', .16)); let i = 0;
    const s = sheet('low', V.w * 2 * V.z, V.h * 2 * V.z), sw = s.canvas.width / V.w / 2, sh = s.canvas.height / V.h / 2, flat = !c.getTransform().b, q = flat ? s : c, b1 = flat ? 1 : base; if (flat) s.setTransform(sw, 0, 0, sh, (V.w - V.x) * sw, (V.h - V.y) * sh); // a turning view is painted the long way
    for (const [x, y, h] of L.edge) if (inV(x, y, 110)) { const g = h * TAU + t / 9000, m = 150 + Math.sin(t / 3800 + h * 9) * 22; q.globalAlpha = b1 * (.42 + Math.sin(t / 5200 + h * 20) * .13); put(q, fog, x + Math.cos(g) * 13, y + Math.sin(g * 1.3) * 9, m * 1.2, m * .82); }
    wrapAll(V, 2300, 1500, 420, 260, t, .011, .0036, 4, (x, y, i) => { q.globalAlpha = b1 * .27; put(q, gloom(i % 3), x, y, 760 + i * 60, 420 + i * 30); });
    c.globalAlpha = base; if (flat) c.drawImage(s.canvas, V.x - V.w, V.y - V.h, V.w * 2, V.h * 2);
    if (V.z > .5) { const s = glint(); for (const [x, y, h] of L.water) if (inV(x, y, 40)) for (i = 0; i < 3; i++) { const T = t / 2600 + h * 7 + i * .37, n = Math.floor(T), u = (T - n) * 3.4; if (u > 1) continue; const q = Math.sin(u * Math.PI), z = 5 + q * 9; c.globalAlpha = base * q * .85; put(c, s, x + (hash('gl' + i, n + (h * 999 | 0)) - .5) * S * 1.35, y + (hash('gm' + i, n + (h * 999 | 0)) - .5) * S * 1.2, z * 1.25, z); } }
    c.globalAlpha = base;
  }
  // Over the people: leaves, embers, birds, high cloud and the light itself
  let flocks = [];
  function air(c, G, map, t, V, W, H, dpr) {
    const L = map.fx || (map.fx = scan(G)), base = c.globalAlpha, a = G.age, cold = isWinter(G), tt = still ? 40000 : t, inV = (x, y, m) => x > V.x - V.w - m && x < V.x + V.w + m && y > V.y - V.h - m && y < V.y + V.h + m;
    if (!still) {
      if (!cold && V.z > .5) for (const [x, y, h] of L.leaf) if (inV(x, y, 60)) { const u = (t / (6200 + h * 2600) + h * 5) % 1, X = x - 14 + u * 62 + Math.sin(u * 9 + h * 7) * 9, Y = y - 22 + u * 46 + Math.sin(u * 14) * 3; c.save(); c.globalAlpha = base * Math.min(1, u * 8, (1 - u) * 4) * .95; c.translate(X, Y); c.rotate(u * 9 + h * 6); c.scale(1, .35 + Math.abs(Math.sin(t / 260 + h * 40)) * .65); c.fillStyle = [['#e9c14e', '#d98a3a', '#a9c25a'], ['#d8a53a', '#b9682e', '#c9c05a'], ['#c8503a', '#e0913a', '#d8b24a'], ['#f3b9c4', '#fff0ea', '#e9a9b8']][era(a)][h * 97 % 3 | 0]; c.beginPath(); c.moveTo(-3.4, 0); c.quadraticCurveTo(0, -3.2, 3.6, 0); c.quadraticCurveTo(0, 3.2, -3.4, 0); c.fill(); c.restore(); }
      if (V.z > .6) { const g = glow('#ffb24a'); for (const [x, y, h] of L.ember) if (inV(x, y, 60)) for (let j = 0; j < 4; j++) { const u = (t / (2600 + j * 420) + h * 3 + j * .27) % 1; c.globalAlpha = base * Math.min(1, u * 7) * (1 - u) * .95; put(c, g, x + (hash('em', j + (h * 99 | 0)) - .5) * 26 + Math.sin(u * 7 + j) * 5 + u * 12, y - 8 - u * 46, 6.5 - u * 3); } }
      flock(c, a, t, V);
    }
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    { const s = sheet('high', W, H), k = s.canvas.width / W, l = s.canvas.height / H; s.setTransform(k, 0, 0, l, 0, 0); // clouds sit nearer than the ground, so they slide a little faster, and keep to the rim of the view
      const far = Math.max(0, Math.min(1, (1.5 - V.z) / .9)); if (far) wrapAll(V, 2300, 1500, 700, 420, tt, .011, .0036, 4, (x, y, i) => { const X = (x - V.x) * V.z * 1.16 + W / 2 - 90, Y = (y - V.y) * V.z * 1.16 + H / 2 - 120, d = Math.max(Math.abs(X / W - .5), Math.abs(Y / H - .5)) * 2, al = ez((d - .5) / .6) * (.34 + far * .4); if (al < .02) return; s.globalAlpha = al; put(s, cloud(i % 3), X, Y, (620 + i * 50) * V.z * 1.1, (340 + i * 26) * V.z * 1.1); });
      s.globalAlpha = .82; sun(s, W, H, cold); if (!cold) { s.globalAlpha = (.12 + Math.sin(tt / 5300) * .04) * (.3 + .7 * Math.min(1, L.n / 90)); s.globalCompositeOperation = 'lighter'; const r = Math.max(W, H * 1.1) * .95; s.drawImage(rays(), 0, 0, r, r); s.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = base; c.drawImage(s.canvas, 0, 0, W, H);
    }
    if (!still) motes(c, a, t, V, W, H, base, cold); c.restore(); c.globalAlpha = base;
  }
  function motes(c, a, t, V, W, H, base, cold) { // dust in the sun, fireflies at dusk, big flakes in winter: a loose layer in front of everything
    const n = cold ? 34 : 16, s = glow(cold ? '#ffffff' : '#fff2c4');
    for (let i = 0; i < n; i++) { const d = .5 + i % 5 * .22, h = hash('mo', i), x = ((h * W * 1.4 + t * .009 * d + Math.sin(t / 2300 + i) * 22 - V.x * V.z * .22 * d) % (W + 60) + W + 60) % (W + 60) - 30, y = ((hash('mo', i + 200) * H * 1.3 + (cold ? t * .03 * d : -t * .004 * d + Math.sin(t / 1900 + i * 2) * 16) - V.y * V.z * .22 * d) % (H + 60) + H + 60) % (H + 60) - 30, k = cold ? .8 : .2 + .8 * Math.max(0, Math.sin(t / 1500 + i * 2.4)) ** 2; c.globalAlpha = base * k * (cold ? .8 : .75) * (cold ? 1 : .4 + .6 * (1 - y / H)); put(c, s, x, y, (cold ? 7 : 5.5) + d * 6); }
  }
  const FLY = [['#4a4238', 5], ['#5b3b2c', 6], ['#2c3346', 7], ['#ffffff', 6], ['#3a3038', 7], ['#e8e2ff', 7]];
  function flock(c, a, t, V) {
    flocks = flocks.filter(b => t - b.t < 40000 && t >= b.t); if (flocks.length < 2 && Math.random() < .004) flocks.push({ x: V.x - V.w - 60, y: V.y + (Math.random() * 1.3 - .75) * V.h, t, v: .055 + Math.random() * .025, g: Math.random() * .24 - .06, s: Math.random() * 9 });
    const [col, n] = FLY[a];
    for (const b of flocks) { const u = (t - b.t) * b.v, wing = i => { const f = Math.sin(t / (150 + i % 3 * 14) + i * 1.9 + b.s); return t / 1000 % 9 > 6.5 ? .25 : f; }; if (b.x + u > V.x + V.w + 200) { b.t = -1e9; continue; }
      const at = i => { const w = i % 2 ? 1 : -1, r = Math.ceil(i / 2); return [b.x + u - r * 14 + Math.sin(t / 900 + i) * 2.4, b.y + u * b.g + w * r * 9 + Math.sin(t / 700 + i * 2) * 2]; };
      c.fillStyle = 'rgba(30,28,70,.16)'; for (let i = 0; i < n; i++) { const [x, y] = at(i); c.beginPath(); c.ellipse(x + 44, y + 58, 6, 2.2, 0, 0, TAU); c.fill(); }
      c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = at(i), f = wing(i) * 5.2; c.moveTo(x + 4.6, y); c.quadraticCurveTo(x + 1, y - 1.6, x - 5, y - .4); c.quadraticCurveTo(x, y + 1.8, x + 4.6, y); for (const w of [1, -1]) { c.moveTo(x + 2, y); c.quadraticCurveTo(x + .5, y - f * .7 + w * 3.4, x - 3.6, y - f + w * 8); c.quadraticCurveTo(x - 1.4, y - f * .4 + w * 3, x - 1.6, y); } } c.fill(); }
  }

  // ---- Answers: short-lived things on the map ----
  let L = [], jolt0 = 0, joltA = 0; const add = (ms, draw, o = {}) => { L.push({ ms, draw, t0: now() + (o.wait || 0), low: o.low }); if (L.length > 90) L.splice(0, L.length - 90); };
  function play(c, low) { if (!L.length) return; const t = now(), base = c.globalAlpha; for (const e of L) { if (!!e.low !== !!low || t < e.t0) continue; const u = (t - e.t0) / e.ms; if (u >= 1) { e.off = 1; continue; } c.save(); e.draw(c, u, t); c.restore(); } if (!low) L = L.filter(e => !e.off); c.globalAlpha = base; }
  const shake = a => { if (still) return; jolt0 = now(); joltA = a; }, jolt = () => { const u = (now() - jolt0) / 520; if (u >= 1 || !joltA) return null; const k = joltA * (1 - u) ** 2; return [Math.sin(u * 46) * k, Math.cos(u * 37) * k * .7]; };
  const dust = (x, y, col, n, r, ms = 900, o) => add(ms, (c, u) => { const e = out(u); for (let i = 0; i < n; i++) { const g = i / n * TAU + .4, d = r * e * (.7 + hash('du', i) * .5), z = (16 + hash('dv', i) * 14) * (.6 + e); c.globalAlpha = (1 - u) * .8; put(c, puff(col, i % 3), x + Math.cos(g) * d, y + Math.sin(g) * d * .5 - e * 7 * hash('dw', i), z * 1.3, z); } }, o);
  const spark = (x, y, col, n, r, ms = 620, o) => add(ms, (c, u) => { c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha = 1 - u * u; c.lineWidth = 2 * (1 - u) + .4; c.beginPath(); for (let i = 0; i < n; i++) { const g = -Math.PI * hash('sp', i + n) + (hash('sq', i) - .5) * .6, v = r * (.5 + hash('sr', i) * .7), p = w => [x + Math.cos(g) * v * w, y + Math.sin(g) * v * w + w * w * r * .75]; c.moveTo(...p(Math.max(0, out(u) - .12))); c.lineTo(...p(out(u))); } c.stroke(); }, o);
  const ring = (x, y, col, r, ms = 1100, o, w = 5) => add(ms, (c, u) => { const e = out(u); c.globalAlpha = (1 - u) ** 1.4; c.strokeStyle = col; c.lineWidth = w * (1 - u) + .6; c.beginPath(); c.ellipse(x, y, r * e + 4, (r * e + 4) * .62, 0, 0, TAU); c.stroke(); }, o);
  const flash = (x, y, col, r, ms = 500, o) => add(ms, (c, u) => { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - u) ** 1.6; put(c, glow(col), x, y, r * 2 * (.6 + out(u) * .5)); }, o);
  const path = {}, glyph = (c, k, x, y, s, col) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.fillStyle = c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; const b = c.globalAlpha; (path[k] || (path[k] = GLYPH[k].map(([d, o = 1, w]) => [new Path2D(d), o, w]))).forEach(([p, o, w]) => { c.globalAlpha = b * o; if (w) { c.lineWidth = w; c.stroke(p); } else c.fill(p); }); c.restore(); };
  // A number with its icon, painted once: [[icon, text, colour], ...]
  function tag(list) { const id = 'tag' + list.flat().join('|'); if (SP[id]) return SP[id]; const q = 3, m = document.createElement('canvas').getContext('2d'), f = '800 15px "Alegreya Sans", "Segoe UI", sans-serif'; m.font = f; const ws = list.map(l => m.measureText(l[1]).width + 24), w = ws.reduce((a, b) => a + b, 0) + 10; return SP[id] = Object.assign(spr(id, w * q, 26 * q, c => { c.scale(q, q); c.font = f; c.lineJoin = 'round'; let x = 6; list.forEach(([k, s, col], i) => { c.shadowColor = 'rgba(12,10,28,.9)'; c.shadowBlur = 5 * q / 2; glyph(c, k, x + 8, 13, 16, col); c.shadowBlur = 0; c.strokeStyle = 'rgba(14,12,30,.9)'; c.lineWidth = 4; c.strokeText(s, x + 18, 18.2); glyph(c, k, x + 8, 13, 16, col); c.fillStyle = '#fffaf0'; c.fillText(s, x + 18, 18.2); x += ws[i]; }); }), { w, h: 26 }); }
  let lastG = [0, 0, 0, 0];
  function gain(x, y, list, o = {}) { if (!list.length) return; const s = tag(list), z = o.z || 1; if (!o.wait) { const n = now() - lastG[2] < 1300 && lastG[0] === x && lastG[1] === y ? lastG[3] + 1 : 0; lastG = [x, y, now(), n]; y -= n % 4 * 22 * z; } add(o.ms || 1700, (c, u) => { const e = out(u * 1.5), p = Math.min(1, u * 7); c.globalAlpha = Math.min(1, (1 - u) * 3); put(c, s, x, y - 12 - e * 24, s.w * z * (.6 + back(p) * .4), s.h * z * (.6 + back(p) * .4)); }, o); }

  // ---- The moments themselves ----
  const DUST = ['#e9dcb0', '#ecc48c', '#ddd6c6', '#f0e2bd', '#d8c4b4', '#d8d0ff'];
  function settled(k, col, a) { // a flag goes in, the ground answers
    const [x, y] = pxk(k); ring(x, y + 8, '#ffffff', S * 1.5, 1000, { wait: still ? 0 : 170 }, 4); ring(x, y + 8, col, S * 1.15, 900, { wait: still ? 0 : 260 }, 7); if (still) return;
    add(900, (c, u) => { hexPath(c, x, y, S * (.4 + .6 * out(u * 1.6))); c.globalAlpha = .5 * (1 - u); c.fillStyle = col; c.fill(); }, { low: 1, wait: 120 }); dust(x, y + 10, DUST[a], 10, 34, 1000, { wait: 150 });
    add(3000, (c, u) => { const d = Math.min(1, u * 16), Y = y + 8 - (1 - d * d) * 70, w = d < 1 ? 0 : Math.exp(-(u - .06) * 18) * Math.sin(u * 160) * .16, T = u * 11; c.globalAlpha = Math.min(1, (1 - u) * 6); c.translate(x, Y); c.rotate(w); c.lineCap = 'round'; line(c, 'rgba(20,14,30,.55)', 4.4, 0, 0, 0, -38); line(c, '#8a5a34', 2.4, 0, 0, 0, -38); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(0, -39.5, 2.4, 0, TAU); c.fill(); const g = i => Math.sin(T - i * 1.1) * 1.9 * i / 3; c.beginPath(); c.moveTo(1, -37); c.bezierCurveTo(9, -40 + g(1), 15, -33 + g(2), 25, -35 + g(3)); c.lineTo(20, -28 + g(2.5)); c.lineTo(25, -21 + g(3)); c.bezierCurveTo(15, -19 + g(2), 9, -26 + g(1), 1, -23); c.closePath(); c.fillStyle = col; c.strokeStyle = 'rgba(20,14,30,.5)'; c.lineWidth = 1.4; c.stroke(); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(1, -37, 5, 14); });
  }
  // The new building, cut out of the map by comparing before and after, so it can spring up out of its own dust
  const BW = S * 2.5, BH = S * 3.4, BY = S * 2.25;
  function grab(map, k) { if (still || !map) return null; const [x, y] = pxk(k), q = map.ss, cv = document.createElement('canvas'), w = cv.width = Math.round(BW * q), h = cv.height = Math.round(BH * q); cv.getContext('2d', { willReadFrequently: true }).drawImage(map.cv, Math.round((x - BW / 2 + map.W / 2) * q), Math.round((y - BY + map.H / 2) * q), w, h, 0, 0, w, h); return cv; }
  function risen(map, k, was, col, a) {
    const [x, y] = pxk(k); if (was) { const up = grab(map, k); if (up && up.width === was.width) { const c0 = was.getContext('2d'), c1 = up.getContext('2d'), A = c0.getImageData(0, 0, was.width, was.height), B = c1.getImageData(0, 0, was.width, was.height), p = A.data, q = B.data, w = was.width, h = was.height, cx = w / 2, ky = BY / BH * h, R = S * map.ss; for (let i = 0; i < p.length; i += 4) { const X = (i / 4 % w - cx) / R, Y = ((i / 4 / w | 0) - ky) / R, d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]), fade = Math.max(0, Math.min(1, (1.16 - Math.max(Math.abs(X), Y, -Y * .55)) * 6)); const m = Math.min(1, d / 40) * fade; p[i + 3] *= m; q[i + 3] *= m; } c0.putImageData(A, 0, 0); c1.putImageData(B, 0, 0);
      add(760, (c, u) => { const v = (u - .3) / .7, b = v <= 0 ? 0 : back(v); if (v < .55) { c.globalAlpha = v <= 0 ? 1 : 1 - v / .55; c.drawImage(was, x - BW / 2, y - BY, BW, BH); } if (v <= 0) return; c.globalAlpha = 1; const f = y + 22, sy = b, sx = 1 + (1 - b) * .16; c.translate(x, f); c.scale(sx, sy); c.drawImage(up, -BW / 2, y - BY - f, BW, BH); }, { low: 1 }); } }
    ring(x, y + 10, col, S * 1.35, 900, { wait: 260 }, 6); if (still) return;
    [0, 150, 300].forEach((w, i) => { spark(x + [-9, 8, 0][i], y - 4 - i * 5, '#ffe08a', 9, 30, 520, { wait: w }); flash(x + [-9, 8, 0][i], y - 4 - i * 5, '#ffd27a', 20, 260, { wait: w }); }); dust(x, y + 14, DUST[a], 12, 36, 1100, { wait: 60 }); dust(x, y + 4, '#ffffff', 6, 22, 800, { wait: 260 });
  }
  function struck(k) { // raiders got through
    const [x, y] = pxk(k); shake(9); flash(x, y, '#ff5a3c', 90, 700); flash(x, y, '#fff2d0', 46, 320); ring(x, y + 6, '#ff6a55', S * 2, 900, {}, 8); if (still) return; spark(x, y, '#ffb24a', 18, 48, 800); dust(x, y + 8, '#8d7566', 12, 42, 1300);
    add(420, (c, u) => { c.lineCap = 'round'; c.globalAlpha = 1 - u; for (let i = -1; i < 2; i++) { const e = out(u * 2); line(c, '#fff6e0', 5 * (1 - u), x + 24 + i * 11, y - 26, x + 24 + i * 11 - 44 * e, y - 26 + 50 * e); } });
    const s = puff('#3a3238'), g = glow('#ff8a3c'); add(15000, (c, u, t) => { const f = Math.min(1, u * 45, (1 - u) * 3); c.globalAlpha = f * (.5 + Math.sin(t / 110) * .12); c.globalCompositeOperation = 'lighter'; put(c, g, x, y + 4, 40, 26); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 9; i++) { const v = (t / 3600 + i / 9) % 1; c.globalAlpha = f * .85 * Math.min(1, v * 6) * (1 - v); put(c, s, x + v * v * 44 + Math.sin(v * 7 + i) * 5, y - 2 - v * 78, 18 + v * 40); } });
  }
  function clash(k, won) { // two blades meet, and one side is left standing
    const [x, y] = pxk(k), Y = y - 16; shake(won ? 5 : 7); flash(x, Y, won ? '#ffe08a' : '#ff6a55', 70, 520, { wait: 150 }); spark(x, Y, '#fff0b8', 16, 44, 700, { wait: 160 }); ring(x, y + 8, won ? '#ffe08a' : '#d6455d', S * 1.8, 1000, { wait: 170 }, 7);
    if (won && !still) { const b = burst('#ffd86a'); add(1900, (c, u, t) => { c.translate(x, Y); c.rotate(t / 2600); c.globalAlpha = Math.min(1, u * 6) * (1 - u) * .9; c.globalCompositeOperation = 'lighter'; put(c, b, 0, 0, 170 * back(Math.min(1, u * 4))); }, { wait: 170 }); } else dust(x, y + 8, '#6d6068', 12, 40, 1400, { wait: 180 });
    add(1900, (c, u) => { const q = out(u * 9), f = u > .1 ? Math.sin(u * 60) * Math.exp(-u * 12) * .12 : 0, dn = won ? 0 : ez((u - .3) / .5); c.globalAlpha = Math.min(1, (1 - u) * 4); for (const d of [-1, 1]) { c.save(); c.translate(x + d * (1 - q) * 60, Y + (d > 0 ? dn * 24 : 0)); c.rotate(d * (.78 + f + (d > 0 ? dn * 1.1 : 0))); c.lineCap = 'round'; for (const [w, col] of [[7.4, 'rgba(18,14,30,.8)'], [4.4, '#f4f0e6']]) line(c, col, w, 0, -24, 0, 12); line(c, '#b9b6c6', 1.2, d, -22, d, 10); line(c, 'rgba(18,14,30,.8)', 6, -7, 13, 7, 13); line(c, '#e3b341', 3.4, -7, 13, 7, 13); line(c, '#8a5a34', 4, 0, 14, 0, 21); c.restore(); } });
  }
  function idea(k, f) { const [x, y] = pxk(k), col = CALL[f].col; ring(x, y, col, S * 2.4, 1500, {}, 7); if (still) return; const b = burst(col); add(2600, (c, u, t) => { const Y = y - 26 - out(u) * 34, q = back(Math.min(1, u * 5)), al = Math.min(1, (1 - u) * 3); c.save(); c.translate(x, Y); c.rotate(t / 1900); c.globalAlpha = al * .85; c.globalCompositeOperation = 'lighter'; put(c, b, 0, 0, 150 * q); c.restore(); c.globalAlpha = al; c.fillStyle = 'rgba(16,12,32,.55)'; c.beginPath(); c.arc(x, Y + 1.5, 18.5 * q, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, Y, 16 * q, 0, TAU); c.fill(); c.strokeStyle = '#fff2c8'; c.lineWidth = 2; c.stroke(); glyph(c, f, x, Y, 19 * q, '#1c1622'); }); }
  function glory(k, f) { // a great work stands finished
    const [x, y] = pxk(k), col = CALL[f].col, b = burst('#ffd86a'), g = glow('#ffd86a'); [0, 260, 520].forEach((w, i) => ring(x, y + 6, i === 1 ? col : '#ffe08a', S * (2.2 + i * .8), 1700, { wait: w }, 9)); if (!still) add(4600, (c, u, t) => { const f = Math.min(1, u * 5) * Math.min(1, (1 - u) * 2.4); c.globalCompositeOperation = 'lighter'; c.globalAlpha = f * .75; put(c, g, x, y - 110, 74, 420); put(c, g, x, y - 60, 40, 330); c.globalAlpha = f * .8; c.translate(x, y - 14); c.rotate(t / 3400); put(c, b, 0, 0, 330); }); confetti(col, 110);
  }
  function parted(keys, a) { // fog drawing back from land nobody had seen
    if (still || !keys.length) return; const P = palOf(a), s = puff(P.fog), s2 = puff(mix(P.fog, '#ffffff', .22), 1), l = keys.slice(0, 90).map(k => [...pxk(k), hash(k, 17)]), cx = l.reduce((v, p) => v + p[0], 0) / l.length, cy = l.reduce((v, p) => v + p[1], 0) / l.length;
    add(1500, (c, u) => { for (const [x, y, h] of l) { const v = Math.min(1, Math.max(0, u * 1.35 - h * .35)), e = ez(v), g = Math.atan2(y - cy, x - cx) + (h - .5), d = e * 46; if (v >= 1) continue; c.globalAlpha = (1 - e) * .95; put(c, s, x + Math.cos(g) * d, y + Math.sin(g) * d * .8, 150 + e * 70, 124 + e * 50); c.globalAlpha = (1 - e) * .5; put(c, s2, x + Math.cos(g + .7) * d * 1.3, y + Math.sin(g + .7) * d, 100 + e * 60, 80 + e * 44); } });
  }

  // ---- Paper in the air, in front of everything, cards included ----
  let top = null, bits = [];
  function confetti(col, n = 90) { if (still) return; const W = innerWidth, H = innerHeight, C = [col, '#ffd86a', '#fff3d2', shade(col, .3), shade(col, -.2)], t = now(); if (!top) { top = document.createElement('canvas'); top.id = 'paper'; top.setAttribute('aria-hidden', 'true'); document.body.append(top); } top.width = W; top.height = H; top.hidden = false; for (let i = 0; i < n; i++) { const l = i % 2; bits.push({ x: l ? -10 : W + 10, y: H * (.42 + Math.random() * .2), vx: (l ? 1 : -1) * (.24 + Math.random() * .62) * Math.min(1, W / 900 + .25), vy: -.55 - Math.random() * .62, g: Math.random() * 6, w: 5 + Math.random() * 6, col: C[i % 5], t: t + Math.random() * 380, r: Math.random() < .25 }); } }
  function paperFall() { if (!bits.length) return; const c = top.getContext('2d'), t = now(), W = top.width, H = top.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); bits = bits.filter(b => { const u = t - b.t; if (u < 0) return true; const d = 1 - Math.exp(-u / 900), x = b.x + b.vx * 900 * d + Math.sin(u / 340 + b.g) * 14, y = b.y + b.vy * 900 * d + Math.max(0, u - 240) * .13; if (u > 4600 || y > H + 20) return false; c.globalAlpha = Math.min(1, (4600 - u) / 700); c.setTransform(1, 0, 0, 1, x, y); c.rotate(u / 420 + b.g); c.scale(1, Math.cos(u / 130 + b.g)); c.fillStyle = b.col; if (b.r) { c.beginPath(); c.arc(0, 0, b.w * .5, 0, TAU); c.fill(); } else c.fillRect(-b.w / 2, -b.w * .32, b.w, b.w * .64); return true; }); if (!bits.length) top.hidden = true; }
  const busy = () => !!bits.length || L.some(e => e.ms < 5000); // slow smoke does not count
  const clear = () => { L = []; bits = []; flocks = []; if (top) top.hidden = true; };
  return { still, ground, air, play, scan, settled, grab, risen, struck, clash, idea, glory, parted, gain, shake, jolt, confetti, paperFall, busy, clear, glow, puff, cloud, halo, burst, wash, sun, rays, glint, put, ring, flash, dust, spark, back, out };
})();
