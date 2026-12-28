// Ever Wider: screen, input, panels, the zoom-out between ages.
{
const $ = id => document.getElementById(id), cv = $('map'), ctx = cv.getContext('2d', { alpha: false });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'everwider1';
let G = null, map = null, cam = { x: 0, y: 0, z: 1 }, sel = null, who = null, D = null, long = false, settle = false, cine = null, dirty = true, lens = [], hov = null, anim = [], pulse = null, arms = false, DIF = 3;

const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[k].map(([d, o = 1, w]) => `<path d="${d}" opacity="${o}" ${w ? `stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : 'fill="currentColor"'}/>`).join('')}</svg>`;
const dot = f => `<span class="dot" style="--c:${f === 'town' ? '#f3efdc' : CALL[f].col}">${ic(f)}</span>`;
const RN = ['food', 'goods', 'lore', 'might'], RC = ['#f0c94e', '#ff9160', '#b4a3ff', '#ff7a8c'];
const ys = (y, sign = true) => `<span class="y">${y.map((v, i) => v ? `<span style="color:${RC[i]}" title="${RN[i]}">${ic(RN[i])}${sign && v > 0 ? '+' : ''}${v}</span>` : '').join('') || '<span>No yield</span>'}</span>`;
const num = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : n >= 1e4 ? Math.round(n / 1e3) + ',000' : n.toLocaleString('en');
const pn = p => [p.name, `${p.name}'s line`, `House ${p.name}`, `The ${p.name}`, `The ${p.name} Company`, `The crew of the ${p.name}`][G.age]; // the same families, ages apart
const A = () => AGES[G.age], P = () => palOf(G.age), hi = a => alpha('#ffffff', a);
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function effText(e) {
  const o = [], s = sc(G), sg = v => (v > 0 ? '+' : '') + v;
  for (const k in e) { const v = e[k];
    if (['food', 'goods', 'lore'].includes(k)) o.push(`${sg(Math.round(v * s))} ${k}`);
    else if (k === 'might') o.push(`${sg(v)} might`); else if (k === 'claimFree') o.push(`settle ${pl(v, 'space')} free`);
    else if (k === 'buildFree') o.push(v === 1 ? 'one building free' : `${v} buildings free`); else if (k === 'hurt') o.push(`${v} health lost`);
    else if (k === 'luck') o.push(`${pc100(v)} chance: ${effText(e.win)}. If not: ${effText(e.lose)}`);
    else if (k === 'reveal') o.push('reveals land'); else if (k === 'moodAll') o.push(v > 0 ? 'everyone you know likes you more' : 'everyone you know likes you less');
    else if (k === 'moodOne') o.push(v > 0 ? `+${v} friendship` : `${v} friendship`);
    else if (k === 'start') { const n = AGES[0].b[v].toLowerCase(); o.push(`${/^(?!uni)[aeiou]/.test(n) ? 'an' : 'a'} ${n} stands beside your first hearth`); } else if (k === 'mark') o.push(`${v[0].replace(/^The /, 'the ')} stands near your home, a named place to hold`);
    else if (k === 'kin') o.push('a neighbour begins as a friend'); else if (k === 'foe') o.push('a neighbour begins as an enemy'); else if (k === 'winter') o.push('the first winters bite half as hard'); else if (k === 'boats') o.push('you can cross water once you settle'); else if (k === 'build') o.push(`building ${-v}% cheaper in the Hearth Age`);
    else if (k === 'home') o.push(`${both(Object.keys(v).map(t => GN[t]))} around your home`);
    else if (k === 'mv') o.push(`+${v} movement until the age ends`); else if (k === 'sight') o.push('see further'); else if (k === 'card') o.push('a discovery'); else if (k === 'party') o.push(v === 'war' ? G && G.age ? `a new ${A().party[1].toLowerCase()} joins you` : 'a party of hunters joins you' : 'a new party joins you'); else if (k === 'area') o.push('reveals the land where they were lost');
    else if (k === 'ground') o.push(byVal(v).map(([n, t]) => `everyone fights ${pc100(n)} stronger ${onGround(t)}`).join(', ') + ', for good');
    else if (k === 'fight') o.push('a fight'); else if (k === 'perm') o.push(permText(v)); }
  return o.join(', ');
}
const pc100 = v => `${Math.round(v * 100)}%`, both = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
const byVal = t => { const o = {}; for (const k in t) (o[t[k]] = o[t[k]] || []).push(k); return Object.keys(o).map(Number).sort((a, b) => b - a).map(v => [v, o[v]]); };
const GN = { grass: 'meadow', forest: 'forest', hill: 'hills', mtn: 'mountains', marsh: 'marsh', water: 'water', dry: 'drylands', snow: 'tundra' }, onGround = l => ((/forest|marsh|mtn/.test(l[0]) || G && G.age === 5 && l[0] === 'water') ? 'in ' : 'on ') + both(l.map(k => G && G.age === 5 && k === 'water' ? 'the Deep' : GN[k]));
function perkText(u) { // what a unique unit is good at
  const P = CARDS[u].p, o = P.t ? byVal(P.t).map(([v, l]) => `+${pc100(v)} ${onGround(l)}`) : [], add = (v, x) => { if (v) o.push(`+${pc100(v)} ${x}`); };
  for (const f in P.db || {}) { const n = A().b[f].toLowerCase(); add(P.db[f], `defending ${/^(?!uni)[aeiou]/.test(n) ? 'an' : 'a'} ${n}`); } add(P.d, 'defending'); add(P.own, 'on your own land'); add(P.coast, 'beside water'); add(P.seat, 'against seats'); add(P.fort, 'against forts'); add(P.band, 'against raiders'); add(P.unit, 'against travellers'); add(P.far, 'in faraway lands');
  if (P.mv) o.push(`+${P.mv} movement`); if (P.hp) o.push(`+${P.hp} health`); if (P.heal) o.push('heals anywhere'); if (P.loot) o.push('double loot'); return o.join(', ');
}
const partyKind = p => p.u === undefined ? A().party[p.kind === 'war' ? 1 : 0] : CARDS[p.u].n;
const why = (p, k, how) => edges(G, p, k, how).map(([v, x]) => `+${pc100(v)} ${x}`).join(', ');
const permText = v => v.mv ? `+${v.mv} movement until the age ends` : Object.keys(v).map(k => k[0] === '#' ? `everyone fights ${pc100(v[k])} stronger ${onGround([k.slice(1)])}` : ({ route: `routes pay ${v[k]} more`, might: `+${v[k]} might`, claim: `settling ${-v[k]}% cheaper`, build: `building ${-v[k]}% cheaper`, sight: `everyone sees ${v[k]} further` })[k] || `${A().b[k[0]].toLowerCase()} yields +${v[k]}`).join(', ') + ', for good';
const dueText = (e, a) => Cap(Object.keys(e).map(k => k === 'sight' ? `everyone sees ${e[k]} further for the whole age` : k === 'card' ? 'a free discovery' : k === 'claimFree' ? `${pl(e[k], 'space')} to settle free` : k === 'buildFree' ? `${pl(e[k], 'building')} free` : `one more unit: ${anA(AGES[a].party[e[k] === 'war' ? 1 : 0].toLowerCase())}`).join(', and ')); // what an objective brings when age a begins

// ---- Camera and drawing ----
let W = 0, H = 0, dpr = 1, fine = 2;
// A phone runs hot if every frame it can show is drawn. So: 60 a second at most while something is going on, 30 while the country just lives its life.
let last = 0, tick = 0, drawn = 0, awake = 0, gaps = [], ticks = [], camWas = '', camAt = -1e9; const wake = () => { awake = performance.now(); };
for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown']) addEventListener(e, wake, { passive: true, capture: true });
const lively = () => $('veil').hidden && (ptr.size || anim.length || pulse && performance.now() < pulse.t + 1500 || performance.now() - awake < 1200 || FX.busy()) || cine;
function due(t) {
  const raw = t - tick; tick = t; const gap = lively() ? 1000 / 60 : 1000 / 30, d = t - last; if (raw > 0 && raw < 200) { ticks.push(raw); if (ticks.length > 90) ticks.shift(); } if (d < gap - 3) return false;
  if (gap < 20 && d < 200) { gaps.push(t - drawn); if (gaps.length >= 40) { const mid = gaps.sort((a, b) => a - b)[20], best = [...ticks].sort((a, b) => a - b)[ticks.length >> 3]; gaps = []; if (mid > Math.max(22, best * 1.4) && Math.min(fine, devicePixelRatio) > 1.05) { fine = Math.max(1, Math.min(fine, devicePixelRatio) - .35); size(); } } } // still slow at 60: a slightly softer picture is better than a jerky one
  drawn = t; last = d > gap * 2 ? t : last + gap; return true;
}
function size() { dpr = Math.min(fine, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
addEventListener('resize', () => { size(); if (G) panels(); });
const scr = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2], wld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.y];
const homeZ = () => Math.max(.86, Math.min(1.5, Math.min(W, 1150) / 760));
function clampCam() { const b = Math.max(S * 1.75 * G.R, map ? Math.max(map.W, map.H) / 2 : 0); cam.z = Math.max(.32, Math.min(2.6, cam.z)); cam.x = Math.max(-b, Math.min(b, cam.x)); cam.y = Math.max(-b * .9, Math.min(b * .9, cam.y)); }
let known = null, MEMO = new Map(); const memo = (id, f) => { let v = MEMO.get(id); if (v === undefined) MEMO.set(id, v = f()); return v; }; // answers that hold until something in the game changes
const inView = (x, y, m = S * 1.2) => Math.abs(x - cam.x) < W / cam.z / 2 + m && Math.abs(y - cam.y) < H / cam.z / 2 + m, onShow = () => Object.keys(G.cells).filter(k => inView(...pxk(k)));
const forget = m => { if (!m) return; m.cv.width = m.cv.height = 0; DEPTH.drop(m); }; // phones are slow to give back the memory of a big picture unless told
// Regions of seven, always faintly there. Part of the painting, so they cost nothing to show
const seams = (c, near) => { const p = new Path2D(); for (const k in G.cells) if (G.cells[k].seen && near(k)) regionEdges(p, k, 1); c.lineCap = 'round'; c.strokeStyle = 'rgba(10,18,22,.13)'; c.lineWidth = 3.6; c.stroke(p); c.strokeStyle = 'rgba(255,250,230,.36)'; c.lineWidth = 1.5; c.stroke(p); c.lineCap = 'butt'; };
const rebake = () => { MEMO.clear(); const old = map; map = bake(G, W < 700 ? 1.5 : 2, true, map, true, seams); if (old && old.cv !== map.cv) forget(old); map.fx = null; { const now = new Set(Object.keys(G.cells).filter(k => G.cells[k].seen)); if (known && known.c === G.cells) FX.parted([...now].filter(k => !known.s.has(k)), G.age); known = { c: G.cells, s: now }; } map.folk = peopleOf(G, map.live); dirty = false; const near = nearLand(G); const kn = k => disc(k, 2).some(n => G.cells[n] && G.cells[n].seen); map.front = frontier(G).filter(([k]) => kn(k)); map.line = map.front.map(([k, i]) => { const [x, y] = pxk(k), a = CORN[i], b = CORN[(i + 1) % 6]; return [x + a[0] * S, y + a[1] * S, x + b[0] * S, y + b[1] * S]; }); map.names = []; for (const [k, i] of map.front) { const n = nbs(k)[i], o = nbs(n)[i]; if (map.names.length < 5 && !map.names.some(m => kd(m, o) < 9) && !(G.cells[o] && G.cells[o].seen)) map.names.push(o); } map.far = new Set(Object.keys(G.cells).filter(k => isFar(G, k, near))); };
function blit(m) { ctx.drawImage(m.cv, -m.W / 2, -m.H / 2, m.W, m.H); }
function frame(t) {
  requestAnimationFrame(frame); if (!due(t)) return; FX.paperFall();
  if (!G) return; if (cine) return cine(t); if (!$('start').hidden) return living(t); if (dirty) rebake(); roll();
  const cw = [cam.x, cam.y, cam.z].join(); if (cw !== camWas) { camWas = cw; camAt = t; } DEPTH.rest = t - camAt > 380 && !ptr.size; ROAM.moving = t - camAt < 380; // between two turns of the wheel is no time for heavy work
  const sh = FX.jolt(), hold = cam; if (sh) cam = { ...cam, x: cam.x + sh[0] / cam.z, y: cam.y + sh[1] / cam.z };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = P().fog; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); drawFog(ctx, G.age, cam.x, cam.y, (W + H) / cam.z); const calm = long || arms; blit(map); FX.play(ctx, 1); stir(t); if (!calm) FX.ground(ctx, G, map, t, view()); if (!calm) FX.air(ctx, G, map, t, view(), W, H, dpr);
  overlay(t); FX.play(ctx); cam = hold;
}
const view = (z = cam.z, x = cam.x, y = cam.y) => ({ x, y, z, w: W / z / 2, h: H / z / 2, still });
function stir(t, z = cam.z, x = cam.x, y = cam.y, M = G, m = map) { alive(ctx, M, m, still ? 9000 : t, view(z, x, y)); }
function overlay(t) {
  const c = ctx, acc = P().acc;
  if (settle) for (const k of memo('claim', () => Object.keys(G.cells).filter(k => canClaim(G, k)))) { const [x, y] = pxk(k); if (!inView(x, y)) continue; const q = still ? .5 : .5 + Math.sin(t / 420 - Math.hypot(x, y) / 60) * .5; hexPath(c, x, y, S * (.86 + q * .05)); c.fillStyle = alpha(acc, .14 + q * .16); c.fill(); c.strokeStyle = 'rgba(16,14,30,.5)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#fff8e2'; c.lineWidth = 2.4; c.stroke(); token(c, x, y, acc); }
  // The frontier: past this line, people get lost
  if (map.line && !long) { c.beginPath(); for (const [x, y, X, Y] of map.line) if (inView(x, y)) { c.moveTo(x, y); c.lineTo(X, Y); } c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(30,20,60,.45)'; c.stroke(); c.setLineDash([9, 11]); c.lineWidth = 2.6; c.strokeStyle = 'rgba(214,200,255,.8)'; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
  // Regions of seven: strong in the Long view, and clear round the space you chose
  if (long && G.age < LAST) regions(c);
  if (sel && !long && G.cells[sel] && G.cells[sel].own === 'p') { c.beginPath(); for (const [a, b] of rimOf(kidsOf(...UK(parentOf(sel))))) { c.moveTo(...a); c.lineTo(...b); } c.lineCap = 'round'; c.strokeStyle = 'rgba(10,16,20,.5)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = alpha(acc, .95); c.lineWidth = 2.6; c.stroke(); c.lineCap = 'butt'; }
  if (arms) heat(c);
  if (D && who) for (const k in D) { if (!D[k].prev || D[k].busy) continue; const [x, y] = pxk(k), far = map.far.has(k); hexPath(c, x, y, S * .86); c.fillStyle = far ? 'rgba(170,130,255,.24)' : hi(.13); c.fill(); c.strokeStyle = far ? 'rgba(205,185,255,.8)' : hi(.6); c.lineWidth = 1.5; c.stroke(); }
  if (D && who && hov && D[hov] && D[hov].prev) { const p = pathTo(D, hov).flatMap(k => pxk(k)); c.setLineDash([3, 9]); c.lineCap = 'round'; line(c, hi(1), 4.5, ...p); c.setLineDash([]); c.lineCap = 'butt'; }
  if (who) for (const k of nbs(K(who.q, who.r))) if (canAttack(G, who, k)) { const [x, y] = pxk(k); hexPath(c, x, y, S * .84); c.strokeStyle = '#ff5a5a'; c.lineWidth = 3; c.stroke(); }
  if (hov && G.cells[hov] && G.cells[hov].seen) { const [x, y] = pxk(hov); hexPath(c, x, y, S * .97); c.strokeStyle = hi(.75); c.lineWidth = 2; c.stroke(); }
  if (sel) { const [x, y] = pxk(sel); hexPath(c, x, y, S); c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,14,30,.5)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#fff8e2'; c.lineWidth = 3.4; c.stroke(); hexPath(c, x, y, S * (1.1 + (still ? 0 : Math.sin(t / 380) * .03))); c.strokeStyle = alpha(acc, .75); c.lineWidth = 2; c.stroke(); }
  // names
  c.textAlign = 'center'; const fs = Math.min(17, 13 / cam.z); c.font = `700 ${fs}px "Alegreya Sans", sans-serif`; c.lineJoin = 'round';
  const label = (x, y, s, col) => { c.strokeStyle = 'rgba(10,16,20,.82)'; c.lineWidth = fs * .3; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  if (cam.z > .55) for (const r of G.rivals) if (r.alive && r.met && G.cells[r.seat].seen) { const [x, y] = pxk(r.seat); plate(c, x, y - S * .98, r.name, r.col, Math.min(1.5, 1 / cam.z)); }
  if (cam.z > .78 && !long) { const put = []; for (const k in G.cells) { const e = G.cells[k]; if (!e.mark || !e.seen) continue; const [x, y] = pxk(k); if (!inView(x, y, S * 3)) continue; const Y = y + S * .78, w = c.measureText(e.mark.n).width / 2 + fs * .4; if (put.some(p => Math.abs(p[0] - x) < p[2] + w && Math.abs(p[1] - Y) < fs * 1.15)) continue; put.push([x, Y, w]); label(x, Y, e.mark.n, '#fff3cf'); } } // a name never prints over another
  for (const L of G.lost) if (L.st === 'out' && L.a === G.age && G.cells[K(L.q, L.r)] && G.cells[K(L.q, L.r)].seen) { const [x, y] = PX(L.q, L.r); cairn(c, x, y); if (cam.z > .6) label(x, y + S * .72, `${L.name}, last seen`, '#d9ccff'); }
  if (!long && cam.z > .4) { c.font = `700 ${fs * 1.15}px Eczar, Georgia, serif`; for (const k of map.names) { const [x, y] = pxk(k); label(x, y + 5, 'Faraway lands', '#c9b8ff'); } }
  // hearth smoke
  if (!still) { const [x, y] = [G.age ? 6 : -2, G.age ? -34 : -4]; for (let i = 0; i < 4; i++) { const f = (t / 3600 + i / 4) % 1; ell(c, `rgba(255,255,255,${.3 * (1 - f)})`, x + f * 13 + Math.sin(f * 7 + i) * 3, y - f * 46, 3 + f * 8); } }
  for (const b of G.bands) if (G.cells[K(b.q, b.r)].seen) { const [x, y] = PX(b.q, b.r); const wait = b.wait && gathering(G, b); if (wait) rally(c, x, y, b.name, t); drawBand(c, b, x, y, G.age, G.cells[K(b.q, b.r)].t === 'water', still ? 0 : t); c.globalAlpha = 1; }
  const spot = o => { let [x, y] = PX(o.q, o.r), k = K(o.q, o.r); const m = anim.find(a => a.id === o.id); if (m) { const f = (t - m.t0) / m.ms; if (f >= m.p.length - 1) anim = anim.filter(a => a !== m); else if (f >= 0) { const i = Math.floor(f), u = f - i, [a, b] = pxk(m.p[i]), [d, e] = pxk(m.p[i + 1]); x = a + (d - a) * u; y = b + (e - b) * u - Math.sin(u * Math.PI) * 5; k = m.p[u < .5 ? i : i + 1]; } } return [x, y, G.cells[k]]; };
  for (const u of G.units) { const [x, y, e] = spot(u); if (!e.seen) continue; if (gathering(G, u)) rally(c, x, y, Cap(uName(G, u)), t); drawUnit(c, u, rival(G, u.own).col, x, y, G.age, e.t === 'water', still ? 0 : t); c.globalAlpha = 1; }
  for (const u of G.raising || []) muster1(c, u, still ? 0 : t, acc, cam.z > .6 && !long ? label : null);
  for (const p of G.parties.slice().sort((a, b) => a.r - b.r)) { const [x, y, e] = spot(p); drawParty(c, { ...p, mv: GO.has(p.id) ? 1 : 0 }, x, y, G.age, e.t === 'water', still ? 0 : t, p === who, acc); }
  if (long && G.age < LAST) regionNames(c);
  if (arms) strengths(c, spot);
  if (pulse && t < pulse.t + 1500) { const f = (t - pulse.t) / 1500, [x, y] = pxk(pulse.k); if (f > 0) { hexPath(c, x, y, S * (1 + f * 1.3)); c.strokeStyle = alpha(pulse.c || '#ffffff', 1 - f); c.lineWidth = 6 * (1 - f) + 1; c.stroke(); } }
}
function rally(c, x, y, n, t) { // a neighbour's people, called up but not on the move yet
  c.lineWidth = 2.4; c.strokeStyle = '#ffd9c2'; c.setLineDash([5, 5]); c.lineDashOffset = still ? 0 : -t / 90; c.beginPath(); c.ellipse(x, y + 11, 21, 9, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
  if (cam.z > .6 && !long) { c.strokeStyle = 'rgba(10,16,20,.82)'; c.lineWidth = 4; c.strokeText(`${n}, gathering`, x, y + S * .8); c.fillStyle = '#ffd9c2'; c.fillText(`${n}, gathering`, x, y + S * .8); } c.globalAlpha = .6;
}
function muster1(c, u, t, acc, label) { // people still gathering: a tent and a fire, and the party itself only half there
  const [x, y] = pxk(u.k); ell(c, 'rgba(30,18,34,.26)', x - 12, y + 9, 17, 5); poly(c, '#efe0bf', x - 28, y + 8, x - 15, y - 15, x - 8, y + 10); poly(c, '#c9b184', x - 8, y + 10, x - 15, y - 15, x + 2, y + 5); poly(c, '#5a3b2c', x - 21, y + 9, x - 17, y - 5, x - 14, y + 9.4); line(c, '#6b4630', 1.6, x - 15, y - 14, x - 15, y - 21); poly(c, u.kind === 'war' ? '#d6455d' : acc, x - 15, y - 21, x - 6, y - 18, x - 15, y - 15);
  c.save(); c.globalAlpha = .55; drawParty(c, { ...u, mv: 0, hp: 9 }, x + 13, y + 4, G.age, false, t, false, acc); c.restore();
  c.lineWidth = 2.4; c.strokeStyle = '#fff8e2'; c.setLineDash([5, 5]); c.lineDashOffset = -t / 90; c.beginPath(); c.ellipse(x + 13, y + 15, 21, 9, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
  if (label) label(x, y - S * .62, `${pn(u)}, gathering`, '#fff3cf');
}
function token(c, x, y, acc) { ell(c, 'rgba(16,14,30,.45)', x + 1.5, y + 2.5, 12); ell(c, '#fff8e2', x, y, 11.5); ell(c, acc, x, y, 9.4); c.fillStyle = P().panel; c.fillRect(x - 5.6, y - 1.5, 11.2, 3); c.fillRect(x - 1.5, y - 5.6, 3, 11.2); }
const PLATE = {};
function plate(c, x, y, s, col, z) { // a neighbour's name on a strip of cloth in their own colour
  const id = G.age + s + col; let p = PLATE[id]; if (!p) { const v = document.createElement('canvas'), m = v.getContext('2d'), f = '700 14px Eczar, Georgia, serif', q = 3; m.font = f; const w = Math.ceil(m.measureText(s).width) + 30; v.width = w * q; v.height = 30 * q; m.scale(q, q); m.font = f; const b = (d, col) => { m.fillStyle = col; m.beginPath(); m.moveTo(2 + d, 4 + d); m.lineTo(w - 2 - d, 4 + d); m.lineTo(w - 8 - d, 14); m.lineTo(w - 2 - d, 24 - d); m.lineTo(2 + d, 24 - d); m.lineTo(8 + d, 14); m.closePath(); m.fill(); }; m.translate(1, 2.5); b(0, 'rgba(14,12,30,.4)'); m.translate(-1, -2.5); b(0, shade(col, -.62)); b(1.4, shade(col, .35)); b(2.6, shade(col, -.5)); m.fillStyle = 'rgba(255,255,255,.12)'; m.fillRect(11, 7.4, w - 22, 6); m.fillStyle = '#fffaf0'; m.textAlign = 'center'; m.fillText(s, w / 2, 19); p = PLATE[id] = { v, w }; }
  c.drawImage(p.v, x - p.w * z / 2, y - 14 * z, p.w * z, 30 * z);
}
function regionEdges(c, k, soft) { const p = parentOf(k), [x, y] = pxk(k); nbs(k).forEach((n, i) => { if (parentOf(n) === p || soft && !(G.cells[n] && G.cells[n].seen && k < n)) return; const a = CORN[i], b = CORN[(i + 1) % 6]; c.moveTo(x + a[0] * S, y + a[1] * S); c.lineTo(x + b[0] * S, y + b[1] * S); }); }
const known7 = () => memo('known7', () => { const ps = {}; for (const k in G.cells) if (G.cells[k].seen) ps[parentOf(k)] = 1; return ps; }), next7 = pk => memo('7' + pk, () => forecast(G, pk));
function regions(c) { // the Long View: what each region would become if the age turned now
  const ps = known7(), vis = onShow();
  for (const pk in ps) { const o = next7(pk); if (!o.own) continue; c.fillStyle = alpha(o.b && CALL[o.b] ? CALL[o.b].col : '#fff2c4', .3); for (const k of kidsOf(...UK(pk))) if (G.cells[k] && inView(...pxk(k))) { hexPath(c, ...pxk(k), S + .5); c.fill(); } }
  c.lineCap = 'round'; for (const [w, col] of [[8, 'rgba(8,14,18,.55)'], [3.4, '#fff']]) { c.beginPath(); for (const k of vis) if (ps[parentOf(k)]) regionEdges(c, k); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.lineCap = 'butt';
}
function regionNames(c) {
  const ps = known7(); c.lineJoin = 'round';
  for (const pk in ps) { const [x, y] = pxk(kidsOf(...UK(pk))[0]); if (!inView(x, y, S * 4)) continue; const o = next7(pk); if (o.n < 4) continue; const s = o.own ? title(o, G.age + 1) + (o.tier && o.b !== 'seat' ? `, rank ${o.tier}` : '') : o.mark ? o.mark.n : o.seen > 2 ? TERR[o.t].name : ''; if (!s) continue;
    if (!o.own && !o.mark) { c.font = '700 13px "Alegreya Sans", sans-serif'; c.textAlign = 'center'; c.strokeStyle = 'rgba(8,14,18,.75)'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(s, x, y + 4); c.fillStyle = 'rgba(255,250,232,.85)'; c.fillText(s, x, y + 4); continue; }
    c.font = '700 15px Eczar, Georgia, serif'; const w = c.measureText(s).width + 20; c.fillStyle = o.own ? P().panel : 'rgba(10,20,25,.6)'; c.beginPath(); c.roundRect(x - w / 2, y - 14, w, o.own ? 36 : 25, 6); c.fill(); c.fillStyle = o.b && CALL[o.b] ? CALL[o.b].col : '#fff6dc'; c.textAlign = 'center'; c.fillText(s, x, y + 4);
    if (o.work !== undefined) { const n = PROJECTS[o.work].n.replace(/^The /, 'with the '); c.font = '700 12px "Alegreya Sans", sans-serif'; c.strokeStyle = 'rgba(8,14,18,.8)'; c.lineWidth = 4; c.strokeText(n, x, y + 36); c.fillStyle = '#fff6dc'; c.fillText(n, x, y + 36); }
    if (o.own) for (let i = 0; i < 7; i++) { c.fillStyle = i < o.held ? P().acc : 'rgba(255,255,255,.25)'; c.fillRect(x - 31 + i * 9, y + 11, 7, 5); } }
}

// The military view: how well each space would hold, and how strong everyone is
const holds = k => memo('h' + k, () => { const w = shelter(G, k), D = guardOf(G, k).D; return { w, D, p: w || G.cells[k].b === 'seat' ? 1 : 1 - winP(threatOf(G).s, D) }; });
function heat(c) {
  for (const k of onShow()) { const e = G.cells[k]; if (!e.seen) continue; const [x, y] = pxk(k); hexPath(c, x, y, S * .97);
    if (e.own === 'p') { const p = holds(k).p; c.fillStyle = `hsla(${Math.round(4 + 146 * Math.max(0, Math.min(1, (p - .15) / .7)))},70%,45%,.5)`; } else if (typeof e.own === 'number') { const r = rival(G, e.own); c.fillStyle = alpha(r.col, .42); } else c.fillStyle = 'rgba(14,20,28,.42)'; c.fill(); }
}
function strengths(c, spot) {
  for (const k of onShow()) { const e = G.cells[k]; if (!e.seen || !e.own) continue; const [x, y] = pxk(k), z = cam.z < .6 ? 1.25 : 1; if (e.own === 'p') { if (e.b === 'seat') continue; const { w, p, D } = holds(k); badge(c, x, y + 20, D, p > .66 ? '#2c7a4b' : p > .4 ? '#a8741a' : '#a8323c', z); if (w) { c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.strokeRect(x - 15 * z, y + 8 * z, 30 * z, 1); } } else { const r = rival(G, e.own); badge(c, x, y + (e.rseat ? 6 : 14), memo('d' + k, () => defence(G, k)), shade(r.col, -.35), e.rseat ? 1.35 * z : z); } }
  const tag = (o, v, col, ink) => { const [x, y, e] = spot(o); if (e.seen) badge(c, x + 15, y - 24, v, col, 1.15, ink); };
  for (const u of G.units) tag(u, u.str, shade(rival(G, u.own).col, -.1)); for (const b of G.bands) if (G.cells[K(b.q, b.r)].seen) { const [x, y] = PX(b.q, b.r); badge(c, x + 15, y - 24, b.str, '#d6344a', 1.25); }
  for (const p of G.parties) tag(p, force(G, p), P().acc, '#14181c');
}
function armsPanel() {
  const T = threatOf(G), l = mine(G).filter(c => c.b !== 'seat').map(c => ({ c, k: K(c.q, c.r), d: guardOf(G, K(c.q, c.r)).D, w: shelter(G, K(c.q, c.r)) })), weak = l.filter(x => !x.w).sort((a, b) => a.d - b.d)[0], n = l.filter(x => !x.w && winP(T.s, x.d) > .5).length;
  const row = (col, x, v) => `<div class="g"><div><span><i class="sw" style="background:${col}"></i>${x}</span><b>${v}</b></div></div>`, met = G.rivals.filter(r => r.alive && r.met).sort((a, b) => b.str - a.str);
  return `<h2>Military view</h2><p>Numbers on land are what an attacker would face. Numbers over people are their own strength.</p>${row('#d6344a', `Strongest raid ${T.here ? 'in sight' : 'to expect'}: ${T.n}`, Math.round(T.s))}${weak ? row('#a8323c', `Your weakest space${n ? `. ${n} would likely fall` : ''}`, Math.round(weak.d)) : ''}${G.parties.filter(p => p.kind === 'war').map(p => row(P().acc, pn(p), Math.round(force(G, p)))).join('')}<div class="trial"><b>Neighbours</b>${met.length ? met.map(r => row(r.col, `${r.name}, ${moodWord(r).toLowerCase()}, ${pl(landOf(G, r).length, 'space')}`, Math.round(r.str))).join('') : '<span>Nobody met yet</span>'}</div><p id="hint">Forts guard the spaces beside them. So does a warband standing next door.${l.some(x => x.w) ? ' A white bar marks land where raiders always break.' : ''}</p><button class="plain" id="armsX">Back to goals</button>`;
}

// ---- Input ----
const ptr = new Map(); let moved = 0, pin = 0;
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch { } ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = ptr.size > 1 ? 99 : 0; pin = 0; });
cv.addEventListener('pointermove', e => {
  if (!G || cine) return; const l = ptr.get(e.pointerId);
  if (!l) { const k = pixHex(...wld(e.clientX, e.clientY)); hov = G.cells[k] ? k : null; return; }
  if (ptr.size === 1) { const dx = e.clientX - l[0], dy = e.clientY - l[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 7) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; cv.classList.add('drag'); clampCam(); } ptr.set(e.pointerId, [e.clientX, e.clientY]); }
  else { ptr.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pin); pin = d; }
});
const up = e => { const l = ptr.get(e.pointerId); ptr.delete(e.pointerId); cv.classList.remove('drag'); if (l && moved <= 7 && e.type === 'pointerup' && G && !cine && $('veil').hidden && $('start').hidden) click(pixHex(...wld(e.clientX, e.clientY))); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => hov = null);
function zoomAt(x, y, f) { const a = wld(x, y); cam.z *= f; clampCam(); const b = wld(x, y); cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; clampCam(); }
cv.addEventListener('wheel', e => { e.preventDefault(); if (G && !cine) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0014)); }, { passive: false });
addEventListener('keydown', e => {
  if (!G || cine || !$('start').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('veil').hidden) { if (/^[1-9]$/.test(e.key)) { const b = $('card').querySelectorAll('.opt,.disc')[e.key - 1]; if (b) b.click(); } if (e.key === 'Escape' && $('card').dataset.free) shut(); return; }
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  const k = e.key.toLowerCase();
  if (k === 'enter') end(); else if (k === 'n' || k === ' ') { e.preventDefault(); next(); } else if (k === 'e' && who) (who.way || isFar(G, K(who.q, who.r)) ? homeward : explore)(); else if (k === 'l') toggleLong(); else if (k === 'm') toggleArms(); else if (k === 'p' && sel && G.cells[sel].own === 'p') regionCard(parentOf(sel)); else if (k === 's') toggleSettle(); else if (k === 'escape') { sel = null; pickParty(null); settle = false; refresh(); }
  else if (e.key.startsWith('Arrow')) { e.preventDefault(); const s = 70 / cam.z; cam.x += (k === 'arrowright') * s - (k === 'arrowleft') * s; cam.y += (k === 'arrowdown') * s - (k === 'arrowup') * s; clampCam(); } else if (k === '+' || k === '=') zoomAt(W / 2, H / 2, 1.2); else if (k === '-') zoomAt(W / 2, H / 2, 1 / 1.2);
});

function click(k) {
  const c = G.cells[k]; if (!c) return;
  if (settle && canClaim(G, k)) { doClaim(k); return; }
  const p = G.parties.find(p => K(p.q, p.r) === k);
  if (who && p !== who) {
    if (D && D[k] && D[k].prev && !D[k].busy) return walk(who, k);
    if (c.rseat && D && !canAttack(G, who, k)) { const n = nbs(k).filter(x => D[x] && !D[x].busy).sort((a, b) => D[a].c - D[b].c)[0]; if (n) { const w = who; if (D[n].prev) walk(w, n); if (c.seen) { sel = k; lens = []; refresh(); } return; } }
  }
  if (long && !who && c.own === 'p') return regionCard(parentOf(k));
  if (p && p !== who) { SFX.play('select'); pickParty(p); sel = null; refresh(); return; }
  if (!c.seen) { sel = null; pickParty(null); return refresh(); }
  if (!(who && canAttack(G, who, k))) { if (!(who && typeof c.own === 'number' && kd(K(who.q, who.r), k) <= 1)) pickParty(null); }
  sel = sel === k ? null : k; SFX.play('select', { gain: .6 }); lens = []; if (sel && W <= 820) { const [x, y] = pxk(sel); if (scr(x, y)[1] > H * .4) { cam.y = y + H * .2 / cam.z; clampCam(); } } refresh();
}
let GO = new Set(); // parties that can still walk somewhere
function spent(p) { if (!canGo(G, p) && !canStrike(G, p)) setTimeout(() => { if (who === p && !G.queue.length && $('veil').hidden) next(true); }, 380); }
function pickParty(p) { who = p; D = p && p.mv > 0 ? reach(G, p) : null; }
function look(k, z) { const [x, y] = pxk(k); cam.x = x; cam.y = y; if (z) cam.z = z; clampCam(); }
function animate(p, path) { if (path && path.length > 1 && G.parties.includes(p)) SFX.play(G.cells[path[path.length - 1]].t === 'water' ? 'sail' : 'step', { n: path.length - 1, gap: Math.min(150, 520 / path.length) / 1000 }); if (path && path.length > 1 && !still) anim = anim.filter(a => a.id !== p.id).concat({ id: p.id, p: path, t0: performance.now(), ms: Math.min(150, 520 / path.length) }); }
const halted = path => { if (path && path.stop) toast(path.stop === 'water' ? 'No boat of yours can go out there. They stopped short.' : 'The way ahead is held. They stopped short.', 't'); };
function walk(p, k) { const path = movePartyTo(G, p, k); animate(p, path); halted(path); sel = null; after(); if (G.parties.includes(p)) pickParty(p); spent(p); refresh(); }
function explore() { if (!who || !canGo(G, who)) return; const p = who; const path = exploreMove(G, p); if (!path) return toast('Nothing left to explore on this side of the frontier', 't'); animate(p, path); halted(path); after(); pickParty(G.parties.includes(p) ? p : null); spent(p); refresh(); }
function homeward() { const p = who, path = goHome(G, p); if (!path) return toast('No way closer to home this turn', 'g'); animate(p, path); halted(path); after(); pickParty(G.parties.includes(p) ? p : null); refresh(); }
function next(quiet) { const l = G.parties.filter(p => canGo(G, p)), i = l.indexOf(who), p = l[(i + 1) % l.length]; if (p && p !== who) { pickParty(p); sel = null; const [x, y] = scr(...PX(p.q, p.r)); if (x < 80 || y < 100 || x > W - 80 || y > H - 150) look(K(p.q, p.r)); } else if (!p) { pickParty(null); } refresh(); }
function toggleLong() { if (G.age >= LAST) return; long = !long; arms = false; SFX.play('longview', { on: long }); refresh(); }
function toggleArms() { arms = !arms; long = false; SFX.play('military', { on: arms }); refresh(); }
function toggleSettle() { settle = !settle; if (settle) { pickParty(null); sel = null; } refresh(); }
const panOf = k => Math.max(-.7, Math.min(.7, (scr(...pxk(k))[0] / W * 2 - 1) * .7));
function doClaim(k) { const r0 = { ...G.res }; if (claim(G, k)) { SFX.play('settle', { pan: panOf(k) }); cheer(k, 3); FX.settled(k, P().bord || P().acc, G.age); paid(k, r0); if (settle && !G.free.claim && G.res.food < claimCost(G)) settle = false; after(); refresh(); return true; } SFX.play('error'); toast(`Settling costs ${claimCost(G)} food`, 'g'); }
function after() { goalCheck(G); dirty = true; toasts(); if (who && !G.parties.includes(who)) pickParty(null); save(); pump(); }

// ---- Panels ----
function refresh() { MEMO.clear(); if (who) pickParty(G.parties.includes(who) ? who : null); panels(); }
function theme() { const p = P(), r = document.documentElement.style; r.setProperty('--panel', p.panel); r.setProperty('--panel2', p.panel2); r.setProperty('--ink', p.ink); r.setProperty('--acc', p.acc); r.setProperty('--fog', p.fog); Object.assign(document.documentElement.dataset, { age: G.age }); }
function panels() {
  GO = new Set(G.parties.filter(p => canGo(G, p)).map(p => p.id)); const st = p => p.way ? 'Wayward' : GO.has(p.id) ? 'Can move' : canStrike(G, p) ? 'Can attack' : 'Done';
  const a = A(), inc = income(G), need = loreNeed(G), win = winterCost(G), f = inc.food - win;
  $('agename').textContent = a.name; $('agesub').textContent = `${a.stages[G.stage][0]}, ${a.unit} ${G.turn} of ${ageLen(G)}${isWinter(G) ? ' (winter)' : ''}`;
  const chip = (i, tip, rest) => `<span class="r" data-r="${RN[i]}" data-tip="${tip}" style="--c:${RC[i]}"><span class="gem">${ic(RN[i])}</span><b class="n">${i < 3 ? Math.floor(G.res[RN[i]]) : might(G)}</b>${rest}</span>`;
  const up = upkeep(G), rate = v => `<small class="${v < 0 ? 'bad' : ''}">${sgn(v)}</small>`, less = (v, n, w) => `Your land gives ${v + n}, ${w} ${n === 1 ? 'takes' : 'take'} ${n}`;
  $('res').innerHTML = chip(0, `Food settles new spaces. ${less(inc.food, up.units, pl(up.units, 'unit'))}${win ? `, winter takes ${win}` : ''}`, rate(f)) + chip(1, `Goods build and recruit. ${less(inc.goods, up.units, pl(up.units, 'unit'))}`, rate(inc.goods)) + chip(2, `Lore fills toward the next discovery. ${less(inc.lore, up.regions, pl(up.regions, 'region'))}`, `<i><u style="width:${Math.min(100, G.res.lore / need * 100)}%"></u></i><small>of ${need},</small>${rate(inc.lore)}`) + chip(3, 'Might is the strength of your parties and borders', ''); tally2();
  const gs = goals(G), T = trialOf(G), left = ageLen(G) - G.turn + 1, m = v => Math.floor(metric(G, v));
  $('goals').innerHTML = arms ? armsPanel() : `<h2>${T.n}</h2><p class="doom">${left === 1 ? `Comes when this ${a.unit} ends.` : `Comes in ${pl(left, a.unit)}.`} ${G.age < LAST ? `Meet one of these and the ${AGES[G.age + 1].name} begins.` : 'Meet one of these and your story is complete.'} Meet neither, and it ends there.</p><div class="trial test">${[T.a, T.b].map(x => `<span class="${m(x[1]) >= x[2] ? 'ok' : ''}"><b>${m(x[1]) >= x[2] ? '✓' : '○'}</b> ${x[0]} <em>${m(x[1])}/${x[2]}</em></span>`).join('<i>or</i>')}</div>${canTurnAge(G) ? '' : (h => h ? `<p id="hint">${h}</p>` : '')(hint())}<h3>Objectives <small>${gs.filter(g => g.ok).length} of ${gs.length}, ${G.age < LAST ? `paid when the ${AGES[G.age + 1].name} begins` : 'for a bonus'}</small></h3>` + gs.map(g => `<div class="g ${g.ok ? 'ok' : ''}"><div><span>${g.x}</span><b>${g.ok ? 'Done' : `${Math.floor(g.v)}/${g.n}`}</b></div><i><u style="width:${g.ok ? 100 : Math.min(100, g.v / g.n * 100)}%"></u></i><small>${G.age < LAST ? dueText(g.r, G.age + 1) : Cap(effText(g.r))}</small></div>`).join('')
    + projPanel()
    + (giftOf(G) ? `<div class="trial gifted"><b>${giftOf(G).n}</b><span>${giftOf(G).d}</span></div>` : '')
    + (canTurnAge(G) ? `<button class="go" id="turnB">Turn the age</button>` : '');
  if ($('turnB')) $('turnB').onclick = turning; if ($('armsX')) $('armsX').onclick = toggleArms; $('goals').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { look(heart(b.dataset.pk)); regionCard(b.dataset.pk); });
  $('crew').innerHTML = G.parties.map(p => `<button class="p ${p === who ? 'on' : ''} ${GO.has(p.id) || canStrike(G, p) ? '' : 'done'}" data-p="${p.id}" aria-label="${pn(p)}, ${p.way ? 'wayward, ' : ''}${GO.has(p.id) ? 'can move' : canStrike(G, p) ? 'can attack' : 'done'}"><canvas width="72" height="72"></canvas><span>${pn(p)}<small>${st(p)}</small></span></button>`).join('') + (G.raising || []).map(u => `<button class="p wait" data-w="${u.id}" aria-label="${pn(u)}, gathering, ready next ${a.unit}"><canvas width="72" height="72"></canvas><span>${pn(u)}<small>Next ${a.unit}</small></span></button>`).join('');
  $('crew').querySelectorAll('.wait').forEach(b => { const u = G.raising.find(u => u.id == b.dataset.w), c = b.firstChild.getContext('2d'); c.scale(1.9, 1.9); drawParty(c, { ...u, mv: 0, hp: 9 }, 19, 23, G.age, false, 0, false, P().acc); b.onclick = () => look(u.k); });
  $('crew').querySelectorAll('[data-p]').forEach(b => { const p = G.parties.find(p => p.id == b.dataset.p), c = b.firstChild.getContext('2d'); c.scale(1.9, 1.9); drawParty(c, { ...p, mv: 0, hp: 9 }, 19, 23, G.age, G.age > 2 && G.cells[K(p.q, p.r)].t === 'water', 0, false, P().acc); b.onclick = () => { pickParty(p); sel = null; look(K(p.q, p.r)); refresh(); }; });
  const cw = recruitCost(G, 'way'), cr = recruitCost(G, 'war'), cc = claimCost(G);
  $('acts').innerHTML = `<button class="a ${settle ? 'on' : ''}" id="aS" ${!G.free.claim && G.res.food < cc ? 'disabled' : ''}>${ic('settle')}<span>Settle<small>${G.free.claim ? `${G.free.claim} free` : ic('food') + cc}</small></span></button><button class="a" id="aW" ${G.res.goods < cw ? 'disabled' : ''}>${ic('way')}<span>${a.party[0]}<small>${ic('goods')}${cw}</small></span></button><button class="a" id="aR" ${!G.age && G.res.goods < cr ? 'disabled' : ''}>${ic('war')}<span>${G.age ? 'Muster' : a.party[1]}<small>${ic('goods')}${cr}</small></span></button>${G.age < LAST ? `<button class="a ${long ? 'on' : ''}" id="aL">${ic('long')}<span>Long view<small>${long ? 'Showing' : 'See ahead'}</small></span></button>` : ''}<button class="a ${arms ? 'on' : ''}" id="aM">${ic('arms')}<span>Military<small>${arms ? 'Showing' : 'Strengths'}</small></span></button>`;
  $('aS').onclick = toggleSettle; if ($('aL')) $('aL').onclick = toggleLong; $('aM').onclick = toggleArms;
  $('aW').onclick = () => rec('way'); $('aR').onclick = () => G.age ? muster() : rec('war');
  $('endT').textContent = `End ${a.unit}`; const mv = GO.size; $('end').classList.toggle('ready', !mv); const nr = nearLand(G), risk = G.parties.filter(p => p.way && isFar(G, K(p.q, p.r), nr)).length; $('endS').textContent = risk ? `${risk} wayward, at risk` : mv ? `${mv} can still move` : 'Everyone has moved';
  inspector();
}
// Resource numbers count up or down to where they are going, and say by how much
const COUNT = { of: null, v: {}, go: {}, d: {} };
function tally2() {
  const t = performance.now(); if (COUNT.of !== G.cells) { COUNT.of = G.cells; COUNT.go = {}; COUNT.d = {}; RN.forEach((n, i) => COUNT.v[n] = i < 3 ? Math.floor(G.res[n]) : might(G)); }
  RN.forEach((n, i) => { const to = i < 3 ? Math.floor(G.res[n]) : might(G), el = $('res').querySelector(`[data-r=${n}]`), g = COUNT.go[n], end = g ? g.to : COUNT.v[n]; if (to !== end) { const d = COUNT.d[n]; COUNT.d[n] = { v: to - end + (d && t - d.t < 500 ? d.v : 0), t }; if (still || document.hidden) { COUNT.v[n] = to; delete COUNT.go[n]; } else COUNT.go[n] = { from: COUNT.v[n], to, t }; }
    const d = COUNT.d[n]; if (d && d.v && t - d.t < 1500) { el.classList.add(d.v > 0 ? 'up' : 'dn'); el.style.setProperty('--at', `${Math.round(d.t - t)}ms`); el.insertAdjacentHTML('beforeend', `<em aria-hidden="true">${sgn(d.v)}</em>`); } }); roll();
}
function roll() { const t = performance.now(); for (const n in COUNT.go) { const g = COUNT.go[n], f = Math.min(1, (t - g.t) / 650), v = COUNT.v[n] = Math.round(g.from + (g.to - g.from) * (1 - (1 - f) ** 3)), el = $('res').querySelector(`[data-r=${n}] .n`); if (el) el.textContent = v; if (f >= 1) delete COUNT.go[n]; } }
function muster() { // the ordinary warband, the unit from the last age, the unit from this one, and what could still be learned
  const S0 = 4 * Math.sqrt(sc(G)) + might(G) * .5, row = (u, tag) => { const cost = recruitCost(G, 'war', u); return { f: u === undefined ? 'w' : CARDS[u].f, u, b: `${u === undefined ? A().party[1] : CARDS[u].n}, ${cost} goods`, s: `Strength ${Math.round(S0 * corpsStr(G, u))}. ${tag}`, off: G.res.goods < cost, go: () => rec('war', u) }; };
  const L = corpsNow(G), now = L.find(u => CARDS[u].a === G.age), g = {}; for (const t in GN) { const v = Math.min(.75, mod(G, '#' + t)); if (v) g[t] = Math.round(v * 100) / 100; }
  const list = corpsList(G).map(u => { const q = CARDS[u].q.map(([x, r]) => [x, need(G, r), r.n || 1]); return { u, q, ok: q.every(([, v, n]) => v >= n) }; }).sort((a, b) => b.ok - a.ok || CARDS[a.u].r - CARDS[b.u].r);
  modal({ free: 1, h: 'Muster', x: [G.parties.filter(p => p.kind === 'war').length ? '' : 'Nobody is under arms.', (c => c.b === 'seat' ? '' : `New units gather at ${low(PROJECTS[(c.proj && (PROJECTS[c.proj.i].e || {}).rally ? c.proj : c.relic).i].n)}.`)(G.cells[musterAt(G)])].filter(Boolean).join(' '), opts: [row(undefined, 'No special skills'), ...L.map(u => row(u, CARDS[u].a === G.age ? perkText(u) : `${perkText(u)}. From the ${AGES[CARDS[u].a].name}`))],
    foot: `<div class="fl"><b>Upkeep.</b> Every unit costs 1 food and 1 goods each ${A().unit}.</div><div class="fl"><b>Ground you know.</b> ${Object.keys(g).length ? `Everyone fights ${byVal(g).map(([v, l]) => `${pc100(v)} stronger ${onGround(l)}`).join(', ')}.` : 'None yet. Discoveries, finds and events can teach your people to fight on certain ground.'}</div>`
      + (now !== undefined ? '' : `<h3>Unique units of the ${A().name}</h3><p>You can learn one of these this age. When your country is ready for one, it can turn up in a discovery.</p><div class="corps">${list.map(({ u, q, ok }) => `<div class="cu ${ok ? 'ok' : ''}"><canvas data-u="${u}"></canvas><span><b>${CARDS[u].n}</b><small>${perkText(u)}</small>${q.map(([x, v, n]) => `<small class="q ${v >= n ? 'ok' : ''}">${v >= n ? '✓' : '○'} ${x}${n > 1 ? ` (${v}/${n})` : ''}</small>`).join('')}</span></div>`).join('')}</div>`), go: 'Back', then: refresh, wire: portraits });
}
function portraits(c) { c.querySelectorAll('canvas[data-u]').forEach(v => { v.width = v.height = 128; const x = v.getContext('2d'); x.scale(2.3, 2.3); drawParty(x, { u: +v.dataset.u, kind: 'war', id: +v.dataset.u, mv: 0, hp: 9 }, 25, 33, G.age, false, 0, false, P().acc); }); }
function rec(k, u) { const p = recruit(G, k, u); if (p) { SFX.play(k === 'war' ? 'muster' : 'step'); toast(`${pn(p)} ${G.age === 1 || !G.age ? 'is' : 'are'} gathering, ready next ${A().unit}`, k === 'war' ? 'w' : 't'); after(); refresh(); } }
function hint() {
  const mv = GO.size;
  if (G.age === 0 && G.turn === 1) return mv ? 'Choose a person at the bottom, then a pale space to walk to. "?" marks something to find.' : G.free.claim || G.res.food >= claimCost(G) ? 'You have food. Press Settle and choose a space with a plus sign.' : 'Select one of your own spaces to build on it.';
  if (G.age === 0 && G.turn < 5 && !G.built) return 'You have goods to spend. Select a space you hold and build something.';
  if (G.age === 0 && G.turn === 5) return 'Try the Long view. It shows how your spaces will fold together when the age ends.';
  { const T = trialOf(G), left = ageLen(G) - G.turn + 1, i = income(G); if (left < 5 && !trialMet(G, T.a) && !trialMet(G, T.b)) return `${T.n} is close, and you are not ready. Put everything into one of the two ways through.`;
    if (i.goods < 0 && G.res.goods < -i.goods * 2) return 'Your units use more goods than you make. When the goods run out, one of them goes home.'; if (i.lore < 0) return 'You live in more regions than your lore can hold together. Discoveries stop until you make more lore.'; }
  if (G.parties.some(p => p.way)) return 'Someone is wayward. End a turn on your own land to bring them back to themselves.';
  if (G.bands.some(b => G.cells[K(b.q, b.r)].seen)) return 'Raiders in sight. The Military view shows which spaces would hold. Stand in their way, or build a fort nearby.';
  if (readyRegions(G).length) return 'A whole region is yours. Choose any space in it, then Region project.';
  if (G.free.claim) return `${pl(G.free.claim, 'space')} can be settled free.`; if (G.free.build) return `Your next ${G.free.build > 1 ? G.free.build + ' buildings are' : 'building is'} free.`;
  if (G.age === 1 && G.turn < 4) return 'Your old footpaths are roads now. They cost half the movement.';
  if (G.age && G.turn < 8 && !corpsNow(G).some(u => CARDS[u].a === G.age)) return G.corpsTold && G.corpsTold.length ? 'Your country is ready for a unique unit. Look for it in your next discovery.' : 'Open Muster to see which unique units your land could raise, and what each one needs.';
  if (G.age === 2 && G.turn < 4) return 'A Host can take land from neighbours. Take a royal seat and the whole kingdom follows.';
  if (G.age === 4 && G.turn < 4) return 'Your parties move faster than ever, and any shore beside them can be settled.';
  if (G.age === 5 && G.turn < 4) return 'Starships cross the Deep, and you can settle any world they are standing beside.';
  if (G.age === 3 && G.turn < 4) return 'Expeditions cross open sea, and you can settle any shore they are standing beside.';
  return mv ? 'Press E or "Explore for me" to send the selected party ahead.' : '';
}
function inspector() {
  const el = $('ins'), keep = el.scrollTop; el.hidden = !(sel || who); if (el.hidden) return; if (W <= 820) $('goals').classList.add('shut');
  el.classList.toggle('slim', !sel);
  if (!sel) {
    const p = who, war = p.kind === 'war', far = isFar(G, K(p.q, p.r)), out = far || p.way, foe = G.rivals.find(r => r.alive && r.met && nbs(K(p.q, p.r)).some(k => G.cells[k] && G.cells[k].own === r.id));
    el.innerHTML = `<button class="x" aria-label="Close">×</button><div class="in"><h2>${pn(p)}</h2><p class="sub">${partyKind(p)}. ${p.steps} steps walked. ${p.hp < maxHp(p) ? 'Hurt; heals on your own land.' : ''}</p><div class="y"><span>${Math.max(0, Math.round(p.mv * 10) / 10)} movement</span><span style="color:${RC[3]}">${ic('might')}${Math.round(force(G, p))}</span></div>${p.u === undefined ? '' : `<p class="perk">${perkText(p.u)}</p>`}
    ${!out && isSea(G, G.cells[K(p.q, p.r)]) ? (z => `<div class="fl ${z ? '' : 'way'}"><b>${Cap(OUT(G.age))}.</b> ${z ? `Safe here: ${z}.` : `End this turn out here and there is a ${Math.round(STORM[G.age] * 100)}% chance that a storm hurts them. ${SEAS(G.age)[0]} is safe.`}</div>`)(seaSafe(G, p)) : ''}${out ? `<div class="fl way">${p.way ? far ? '<b>Wayward, in faraway lands.</b> End this turn out here and there is a 25% chance they are lost for good and a 50% chance they are hurt.' : '<b>Wayward.</b> They move 1 less until they end a turn on your own land.' : has1(G, 'stars') ? '<b>Faraway lands.</b> The star can see them. They will not get lost.' : '<b>Faraway lands.</b> End a turn here and they become wayward.'}</div>` : ''}${GO.has(p.id) ? `<button class="go" id="ex">${out ? 'Head home' : 'Explore for me'}</button>` : `<p class="sub">${p.mv <= 0 ? 'No movement left this turn.' : canStrike(G, p) ? 'Too little movement left to walk on, but they can still attack.' : 'Too little movement left to enter any space beside them.'}</p>`}${foe ? `<button class="opt" id="talk">${dot('t')}<span><b>Speak with ${foe.name}</b><small>${moodWord(foe)}</small></span><span></span></button>` : ''}${GO.has(p.id) ? `<button class="plain" id="hold">Stay here</button>` : ''}<p class="sub">Every step wears a path. Well-worn paths become roads in the next age.</p></div>`;
    if ($('ex')) $('ex').onclick = out ? homeward : explore; if ($('hold')) $('hold').onclick = () => { p.mv = 0; next(); }; if ($('talk')) $('talk').onclick = () => { sel = G.cells[foe.seat].seen ? foe.seat : nbs(K(p.q, p.r)).find(k => G.cells[k] && G.cells[k].own === foe.id); lens = []; refresh(); };
  } else {
    const c = G.cells[sel], r = typeof c.own === 'number' ? rival(G, c.own) : null;
    el.innerHTML = `<button class="x" aria-label="Close">×</button><canvas id="vg" hidden></canvas><div class="in">${r ? rivalPanel(c, r) : cellPanel(c)}</div>`;
    drawLens(c); r ? wireRival(c, r) : wireCell(c);
  }
  el.querySelector('.x').onclick = () => { sel = null; pickParty(null); refresh(); }; el.scrollTop = keep;
}
// The lens looks down through the ages: each space, then the seven it was made from.
function drawLens(c) {
  const v = $('vg'), can = G.age > 0 && G.hist.length && kidsOf(...UK(sel)).some(k => G.hist[G.age - 1].cells[k] && G.hist[G.age - 1].cells[k].seen);
  let M = G, key = sel; const dig = [...lens]; let lv = 0; while (dig.length) { key = dig.shift(); lv++; } if (lv) M = G.hist[G.age - lv];
  v.hidden = !lv; const view = lv && vignette(v, M, [key, ...nbs(key)], .86, { nosite: 1 }); if (lv) gild(v); // a picture only when asked for: the map already shows the space
  const more = M.age > 0 && (lv ? true : can), t = $('lensT'); if (t) t.innerHTML = lv ? `<b>Looking down into the ${AGES[M.age].name}.</b> These seven spaces are one space of the ${AGES[M.age + 1].name}.${more ? ' Choose one in the picture to go deeper.' : ' This is where it started.'} <b>Put the picture away.</b>` : can ? '<b>Look within</b>' : ''; if (t) { t.title = 'See the spaces this one was made from'; t.classList.toggle('open', !!lv); }
  v.className = more ? 'dive' : ''; const go = e => { if (!more) { lens = []; return drawLens(c); } let k = key; if (lv && e) { const b = v.getBoundingClientRect(), wx = (e.clientX - b.left - view.w / 2) / view.z + view.x, wy = (e.clientY - b.top - view.h / 2) / view.z + view.y; k = pixHex(wx, wy); if (!M.cells[k] || !M.cells[k].seen) k = key; } lens.push(kidsOf(...UK(k))[0]); drawLens(c); };
  v.onclick = go; if (t) { t.hidden = !t.innerHTML; t.onclick = () => { if (!lv) return go(); lens = []; drawLens(c); }; }
}
const cellTitle = c => { if (c.b === 'seat') return `${A().stages[G.stage][0]} of ${G.clan}`; if (c.name && c.b === 'town') return `${c.name} quarter`; if (c.b) { const n = c.pair ? PAIR[c.pair][0] : bName(G.age, c.b, c.t); return c.who ? `${c.who}'s ${n.replace(/^The /, '')}` : n; } return c.mark ? c.mark.n : groundName(G, c); };
function regionNote(c) {
  if (G.age >= LAST) return ''; const o = forecast(G, parentOf(K(c.q, c.r))); if (o.n < 4) return ''; const nx = AGES[G.age + 1].name;
  return `<div class="fl">In the ${nx} this region of seven spaces ${o.own ? `becomes <b>${title(o, G.age + 1)}</b>${o.b && o.b !== 'seat' ? `, rank ${o.tier}` : ''}.` : o.mark ? `is wild land around <b>${o.mark.n}</b>.` : 'is open land. Hold two of its spaces to keep it.'}<div class="pips">${Array.from({ length: 7 }, (_, i) => `<i class="${i < o.held ? 'on' : ''}"></i>`).join('')}</div>${o.whole ? 'All seven held: it will yield more.' : o.own ? 'Hold all seven and it yields more. Mix two callings to fuse them, three to grow a town.' : ''}</div>`;
}
function cardNow(i) { // what a discovery would change today, in numbers
  const c = CARDS[i], e = c.e, o = [], y = [0, 0, 0, 0], ps = G.parties, best = ps.reduce((m, p) => Math.max(m, force(G, p)), 0), drop1 = (k, v, f) => { const a = f(); G.mods[k] = (G.mods[k] || 0) + v; const b = f(); G.mods[k] -= v; return [a, b]; };
  if (c.u) { const s = 4 * Math.sqrt(sc(G)) + might(G) * .5 + mod(G, 'wstr'); { const n = Math.round(s * corpsStr(G, i)), m = Math.round(s), w = G.age ? anA(A().party[1].toLowerCase()) : 'ordinary hunters'; return n === m ? `Strength ${n}, as strong as ${w} before the ground counts` : `Strength ${n}, where ${w} would have ${m}`; } }
  for (const k in e) { const v = e[k], f = k[0], l = mine(G);
    if (/^[gmtwl]Y$/.test(k)) { const n = l.filter(c => c.b === f).length; if (n) y[MAIN[f]] += v * n; o.push(n ? `from ${n} ${n > 1 ? A().b[f].toLowerCase().replace(/([^s])$/, '$1s') : A().b[f].toLowerCase()}` : `Nothing yet: you have no ${A().b[f].toLowerCase()}`); }
    else if (k === 'route') { const n = G.rivals.filter(r => r.alive && r.route).length; y[1] += v * n; o.push(n ? `from ${pl(n, 'route')}` : 'Nothing yet: you have no trade routes'); }
    else if (k === 'claim') { const [a, b] = drop1(k, v, () => claimCost(G)); o.push(`Your next space costs ${b} food, not ${a}`); }
    else if (k === 'build') { const [a, b] = drop1(k, v, () => buildCost(G, {}, 'g')); o.push(`Your next building costs ${b} goods, not ${a}`); }
    else if (k === 'might') y[3] += v; else if (RK.includes(k)) y[RK.indexOf(k)] += Math.round(v * sc(G));
    else if (k === 'mv') o.push(`${pl(ps.length, 'unit')} ${ps.length > 1 ? 'go' : 'goes'} ${v} further each ${A().unit}, until the age ends`); else if (k === 'sight') o.push(`${pl(ps.length, 'unit')} ${ps.length > 1 ? 'see' : 'sees'} ${v} further`);
    else if (k === 'boats') o.push(`Opens ${pl(cellsOf(G).filter(c => c.seen && c.t === 'water' && (has1(G, 'boats') || !isSea(G, c))).length, 'space')} of ${has1(G, 'boats') ? '' : 'coastal '}water you know`);
    else if (k === 'moodAll') { const n = G.rivals.filter(r => r.met && r.alive).length; o.push(n ? `${pl(n, 'people')} ${v} friendlier` : 'Nothing yet: you have met nobody'); }
    else if (k === 'ground') for (const [n, t] of byVal(v)) o.push(`Your strongest unit has ${Math.round(best * (1 + n))} ${onGround(t)}, not ${Math.round(best)}`); }
  return (y.some(v => v) ? ys(y) : '') + o.map(x => `<span>${x}</span>`).join('');
}
const pays = x => { const n = x.d.reduce((s, v) => s + v, 0); return n > 0 ? ` <span class="pb">earns it back in ${pl(Math.max(1, Math.round(x.cost / n)), A().unit)}</span>` : ''; };
function seaNote(c, own) { // what this water is good for
  if (c.t !== 'water') return ''; const [near, far] = SEAS(G.age), storm = Math.round(STORM[G.age] * 100);
  if (isSea(G, c)) { const safe = harbour(G, K(c.q, c.r)); return `<div class="fl"><b>${far}.</b> ${G.age ? G.age > 2 ? 'Fast to cross.' : 'Slow to cross.' : has1(G, 'boats') ? 'Your boats can cross it.' : 'No boat of this age can cross it.'} Too far out to build on. ${has1(G, 'boats') || !G.age ? '' : safe ? 'A dock close by makes it safe to stop here.' : `A party that ends its turn here has a ${storm}% chance of being hurt by a storm, unless one of your docks is within 2 spaces.`}</div>`; }
  if (typeof c.own === 'number') return ''; const n = worked(G, own ? c : { ...c, own: 'p' }).length;
  return `<div class="fl"><b>${c.b ? DOCK[G.age] : near}.</b> ${c.b ? `Works ${n ? pl(n, 'building') : 'nothing yet: put buildings'} beside it, and keeps parties safe from storms for 2 spaces around.` : `Safe to stop in. A dock here ${n ? `would work ${pl(n, "building")} beside it` : 'works the buildings beside it, and you have none there yet'}.`}${c.b || own ? ' For each one it yields the same thing, 1 for every rank of the building, and 1 more for each rank of the dock after the first. Trade buildings give it both goods and lore, at no extra cost.' : ''}</div>`;
}
function cellPanel(c) {
  const own = c.own === 'p', k = K(c.q, c.r), how = canClaim(G, k), y = cellY(G, c), w = own && c.wip, soon = `ready next ${A().unit}`, gain = f => { const n = bY(G, c, f, (c.b ? c.tier : 0) + 1), was = c.b ? bY(G, c, f, c.tier) : [0, 0, 0, 0]; return n.map((v, i) => v - was[i]); };
  let s = `<div><h2>${w && !w.up ? bName(G.age, w.f, c.t) : cellTitle(c)}</h2><p class="sub">${[w ? w.up ? 'Being improved' : 'Being built' : '', !w && cellTitle(c) === groundName(G, c) ? (own ? 'Yours, nothing built yet' : 'Unsettled') : groundName(G, c), c.b && c.b !== 'seat' ? `rank ${c.tier}` : '', c.whole ? 'whole region' : '', c.mark && (c.b || w) ? c.mark.n : '', c.folk ? `once ${c.folk} land` : '', map && map.far.has(k) ? 'faraway land' : ''].filter(Boolean).map((x, i) => i ? x[0].toLowerCase() === x[0] || x === (c.mark || {}).n ? x : x.toLowerCase() : x).join(', ')}</p></div><div class="yr">${ys(y)}<button id="lensT" class="fl"></button></div>`;
  if (how) { const cost = Math.round(claimCost(G) * (how === 2 ? 1.5 : 1)); s += `<button class="go" id="cl" ${!G.free.claim && G.res.food < cost ? 'disabled' : ''}>${how === 2 ? 'Found a colony' : 'Settle here'}, ${G.free.claim ? 'free' : cost + ' food'}</button>${mine(G).some(m => parentOf(K(m.q, m.r)) === parentOf(k)) ? '' : `<p class="sub">Your first space in this region: 1 more lore each ${A().unit}.</p>`}`; }
  else if (!own) s += `<p class="sub">Settle spaces that touch your own${G.age > 2 ? ', or any shore beside one of your parties' : ''}.</p>`;
  if (w) s += `<div class="fl wip">${dot(w.f)}<span><b>${w.up ? `Rank ${c.tier + 1}` : bName(G.age, w.f, c.t)}, ${soon}</b>${ys(gain(w.f))}</span></div>`;
  else if (own && c.b !== 'seat') {
    const o = CK.filter(f => canBuild(G, c, f)).map(f => ({ f, d: gain(f), fit: fit(G, c, f), cost: buildCost(G, c, f) })), mx = Math.max(...o.map(x => x.fit.length)), free = G.free.build && !c.b, no = x => !free && G.res.goods < x.cost ? 'disabled' : '', top = o.filter(x => mx && x.fit.length === mx);
    if (c.b) s += o.map(x => `<button class="opt" data-b="${x.f}" ${no(x)}>${dot(x.f)}<span><b>Improve to rank ${c.tier + 1}</b><small>${ys(x.d)}${pays(x)}</small></span><span class="c">${ic('goods') + x.cost}</span></button>`).join('');
    else if (o.length) s += `<div class="bs"><div class="bc ${no(o[0]) ? 'bad' : ''}"><b>Build</b><span>${free ? 'Free' : ic('goods') + o[0].cost}</span></div>${o.map(x => `<button class="${top.includes(x) ? 'best' : ''}" data-b="${x.f}" ${no(x)} title="${Cap(x.fit.join(', ') || CALL[x.f].name)}"><span>${dot(x.f)}${ys(x.d)}</span><b>${bName(G.age, x.f, c.t)}</b></button>`).join('')}</div>${top.length ? `<p class="why">Best fit: ${top.slice(0, 2).map(x => `<b>${A().b[x.f]}</b> (${x.fit.join(', ')})`).join(', ')}</p>` : ''}`;
  }
  s += seaNote(c, own); if (own && !w && c.b !== 'seat') { const f = c.b && c.tier < 3 && c.b, d = f ? dockAdds(G, c, f) : null; if (d && d.some(v => v)) s += `<p class="why">Improving it also gives the dock next door ${ys(d)}</p>`; }
  if (arms && own && c.b !== 'seat') { const g = guardOf(G, k), T = threatOf(G), w = shelter(G, k), r = Math.round; s += `<div class="fl"><b>Holds at ${r(g.D)}:</b> ${[`open land ${r(g.land * g.m)}`, g.fort ? `forts ${r(g.fort * g.m)}` : '', g.might ? `your might ${r(g.might * g.m)}` : '', g.help ? `${g.g.name} next door ${r(g.help * g.m)}` : ''].filter(Boolean).join(', ')}. ${w ? `Raiders always break on ${low(w.n)}.` : `${T.n}, strength ${r(T.s)}, would win here ${r(winP(T.s, g.D) * 100)}% of the time.`}</div>`; }
  if (c.relic && own) s += `<div class="fl"><b>${PROJECTS[c.relic.i].n}</b> still stands here, from the ${AGES[G.age - 1].name}. ${projText(c.relic.i)}. It lasts until this age ends.</div>`;
  const pj = own ? projBtn(parentOf(k)) : ''; s += pj || regionNote(c);
  if (own && c.b && !w && c.b !== 'seat' && c.b !== 'town') s += `<button class="plain" id="clr">Clear this space</button>`;
  return s;
}
function wireCell(c) { const k = K(c.q, c.r); if ($('pj')) $('pj').onclick = () => regionCard(parentOf(k)); if ($('cl')) $('cl').onclick = () => doClaim(k); if ($('clr')) $('clr').onclick = () => { if (clearCell(G, k)) SFX.play('clear', { pan: panOf(k) }); after(); refresh(); }; $('ins').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const r0 = { ...G.res }, was = FX.grab(map, k); if (build(G, k, b.dataset.b)) { SFX.play('build_' + b.dataset.b, { pan: panOf(k) }); cheer(k, 6); paid(k, r0); after(); if (dirty) rebake(); FX.risen(map, k, was, CALL[b.dataset.b].col, G.age); refresh(); } }); }
const RK = ['food', 'goods', 'lore'], sgn = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v);
function paid(k, r0, wait = 0) { const [x, y] = pxk(k), l = RK.map((r, i) => [r, Math.round(G.res[r]) - Math.round(r0[r]), RC[i]]).filter(v => v[1]).map(([r, v, c]) => [r, sgn(v), c]); FX.gain(x, y - 22, l, { wait, z: Math.max(1, 1 / cam.z), ms: 2100 }); }
function harvest() { // what each space gave, rising from the middle of the country outward
  if (still || long || arms || cam.z < .5 || !$('veil').hidden || cine) return; const l = mine(G).map(c => [PX(c.q, c.r), cellY(G, c)]).filter(([p]) => (([x, y]) => x > 30 && x < W - 30 && y > 90 && y < H - 110)(scr(...p))).sort((a, b) => Math.hypot(...a[0]) - Math.hypot(...b[0])).slice(0, 40);
  l.forEach(([p, y], i) => { const v = y.slice(0, 3), b = v.indexOf(Math.max(...v)); if (v[b] > 0) FX.gain(p[0], p[1] - 6, [[RK[b], '+' + Math.round(v[b]), RC[b]]], { wait: 60 + Math.hypot(...p) * 1.1 + i * 6, ms: 1250, z: .84 }); });
}
const moodWord = r => r.mood >= 6 ? 'Sworn friends' : r.mood >= 4 ? 'Friends' : r.mood >= 1 ? 'Friendly' : r.mood > -2 ? 'Wary' : r.mood > -4 ? 'Hostile' : 'Bitter enemies';
const MEM = { lost: 'Their ancestors were yours, once.', kin: 'You walked together, before either of you had a home.', raid: 'They remember what was taken.', route: 'The road between you is older than anyone alive.', friend: 'Your grandparents were friends.', gift: 'They remember a gift.' };
function rivalPanel(c, r) {
  const n = nearestTo(r), C = dealCosts(G, r), k = K(c.q, c.r), at1 = who && canAttack(G, who, k) ? who : G.parties.find(p => canAttack(G, p, k));
  let s = `<div><h2>${Cap(rivalName(G, r))}</h2><p class="sub">${moodWord(r)} (${r.mood > 0 ? '+' : ''}${r.mood}). ${MEM[r.mem] || ''} Strength ${Math.round(r.str)}, ${pl(landOf(G, r).length, 'space')}, ${(l => `${pl(l.length, 'building')}${(n => n ? `, ${pl(n, 'fort')}` : '')(l.filter(c => c.b === 'w').length)}`)(landOf(G, r).filter(c => c.b && !c.rseat && c.seen))} seen.${r.feud && rival(G, r.feud.id).met ? ` At war with the ${rival(G, r.feud.id).name}.` : ''}</p></div>`;
  { const d = standOf(G, r, k); if (d.fort || d.g) s += `<div class="fl"><b>Holds at ${Math.round(d.D)}:</b> ${[`their strength ${Math.round(d.base)}`, d.fort ? `forts ${Math.round(d.fort)}` : '', d.g ? `${UNITS.guard.n[G.age]}${K(d.g.q, d.g.r) === k ? '' : ' next door'} ${Math.round(d.g.str)}` : ''].filter(Boolean).join(', ')}.</div>`; }
  { const y = incomeBy(G, r).map(Math.round), n = armsOf(G, r); s += `<div class="fl"><b>Each ${A().unit} they gain</b> ${ys([...y, 0]).replace(/\+-/g, '-')}<small class="dimp">${n ? `after supplying ${pl(n, 'unit')}` : 'with no units to supply'}. They pay for land, buildings and units as you do.</small></div>`; if (c.wip) s += `<div class="fl wip">${dot(c.wip.f)}<span><b>${c.wip.up ? `Being raised to rank ${c.tier + 1}` : `Building ${anA(A().b[c.wip.f])}`}, ready next ${A().unit}</b></span></div>`; }
  if (r.route) s += `<div class="fl">Trade route, ${r.route.len} spaces: <b>${routePay(G, r)} goods</b> and ${1 + G.age} lore each ${A().unit}.</div>`;
  if (n) s += `<button class="opt" data-d="gift" ${G.res.food < C.gift || r.gifted === G.turn ? 'disabled' : ''}>${dot('g')}<span><b>Bring a gift</b><small>${r.gifted === G.turn ? 'Already given this ' + A().unit : `+${kindness(G, r)} friendship`}</small></span><span class="c">${ic('food')}${C.gift}</span></button>`
    + (r.route ? '' : `<button class="opt" data-d="route" ${G.res.goods < C.route || r.mood < 1 ? 'disabled' : ''}>${dot('t')}<span><b>Open a trade route</b><small>${r.mood < 1 ? 'Needs friendship 1' : 'Pays every turn, and wears a road'}</small></span><span class="c">${ic('goods')}${C.route}</span></button>`)
    + `<button class="opt" data-d="oath" ${G.res.lore < C.oath || !oathOk(G, r) ? 'disabled' : ''}>${dot('l')}<span><b>Become one people</b><small>${!oathOk(G, r) ? `Needs friendship ${oathAt(G)}${has1(G, 'drum') ? '' : ' and a route'}` : 'Their land joins yours'}</small></span><span class="c">${ic('lore')}${C.oath}</span></button>`;
  else s += `<p class="sub">Move one of your parties beside them to talk, trade or fight.</p>`;
  if (at1) s += `<button class="opt" id="atk">${dot('w')}<span><b>${G.age ? c.rseat ? 'Storm the seat' : 'Take this land' : 'Raid them'} with ${pn(at1)}</b><small>${G.age ? c.rseat ? 'Win, and all their land is yours' : 'Win, and this space is yours' : c.rseat ? 'Win food and goods. A second win takes everything they hold. They will remember for ages.' : 'Win food and goods, and drive them off this space. They will remember for ages.'}${(w => w ? `<br>${w}` : '')(why(at1, k, 'land'))}</small></span><span class="c">${Math.round(winP(force(G, at1, k, 'land'), defence(G, k)) * 100)}%</span></button>`;
  else if (n && G.age) s += `<p class="sub">Only a ${A().party[1].toLowerCase()} can take land.</p>`;
  return s;
}
const nearestTo = r => G.parties.find(p => nbs(K(p.q, p.r)).concat(K(p.q, p.r)).some(k => G.cells[k] && G.cells[k].own === r.id));
function wireRival(c, r) { $('ins').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { SFX.play(deal(G, r.id, b.dataset.d) ? b.dataset.d : 'error'); after(); refresh(); }); if ($('atk')) $('atk').onclick = () => { const k = K(c.q, c.r), p = who && canAttack(G, who, k) ? who : G.parties.find(p => canAttack(G, p, k)); const r0 = { ...G.res }, won = attack(G, p, k); SFX.play(won ? 'win' : 'lose', { pan: panOf(k) }); FX.clash(k, won); paid(k, r0, 700); after(); refresh(); }; }

// ---- Region projects ----
function projText(i, fresh) { // everything it does, in the age it is being read in. fresh: with what happens when it is finished
  const P = PROJECTS[i], e = projE(G, i), B = f => A().b[f].replace(/s$/, ''), y = projY(G, i), o = []; const g = y.map((v, j) => v ? `+${v} ${RN[j]}` : '').filter(Boolean); if (g.length) o.push(g.join(', ') + (y[3] && g.length === 1 ? '' : ` each ${A().unit}`));
  const T = { larder: () => G.age ? '' : 'winters cost no extra food', build: v => `building costs ${-v}% less`, claim: v => `settling costs ${-v}% less`, route: v => `trade routes pay ${v} more`, calm: () => 'roaming raiders come half as often', crew: v => `new parties cost ${-v}% less`, kind: v => `gifts win ${v} more friendship`, wall: v => `all your land defends ${pc100(v)} better`, war: v => `mustering costs ${-v}% less`, drill: () => 'your fighters have 1 more health', learn: v => `discoveries need ${-v}% less lore`, heal: () => 'your people heal anywhere', mv: v => `everyone moves ${v} further`, sight: v => `everyone sees ${v} further`,
    rally: () => 'military units gather here instead of at home', wstr: v => `military units have ${v} more strength`, wmv: v => `military units move ${v} further`, maps: v => `every new space you settle gives ${v} lore`, markY: v => `named places give ${v} more lore`, boats: () => G.age ? 'water costs less to cross' : 'your people can cross coastal water' };
  for (const k in e) { const v = e[k], [l, j] = k.split('>'), x = T[k] ? T[k](v) : k[1] === 'Y' ? `each ${B(k[0])} gives ${v} more ${RN[MAIN[k[0]]]}` : j === undefined ? '' : l[0] === '@' ? `each space of ${GN[l.slice(1)]} gives ${v} more ${RN[j]}` : `each ${B(l)} also gives ${v} ${RN[j]}`; if (x) o.push(x); }
  if (P.safe) o.push('raiders always break on this land'); return Cap(o.join(', ')) + (fresh && P.now ? `. When finished: ${effText(P.now)}` : '');
}
function regionState(pk) { const l = regionOf(G, pk), held = l.filter(c => c && c.own === 'p').length, p = projAt(G, pk), ready = !p && held === 7; return { l, held, p, off: l.some(c => !c), ready, can: ready ? projList(G, pk).filter(o => o.ok).length : 0 }; }
function projBtn(pk) {
  const f = regionState(pk), P = f.p && PROJECTS[f.p.i]; if (f.off) return '';
  const s = f.p ? isDone(f.p) ? f.held === 7 ? 'Finished, and at work' : 'Idle until the whole region is yours again' : `${f.p.paid} of ${f.p.of} payments made` : f.ready ? f.can ? `${pl(f.can, 'project')} can start here` : 'Every project of this age has been begun' : `Settle ${7 - f.held} more to start one`;
  const o = G.age < LAST ? forecast(G, pk) : null, next = o && o.own ? `<small>${AGES[G.age + 1].name}: <i>${title(o, G.age + 1)}</i>${o.b && o.b !== 'seat' ? `, rank ${o.tier}` : ''}</small>` : '';
  return `<button class="opt ${f.can ? 'best' : ''}" id="pj">${dot(P ? P.f : 'm')}<span><b>${P ? P.n : 'Region project'}</b><small>${s}</small>${next}</span><span class="c">${f.p ? '' : `${f.held}/7`}</span></button>`;
}
function projPanel() { // in the goals panel: what is being paid for, and what could be begun
  const w = underWay(G), r = readyRegions(G); if (!w.length && !r.length) return '';
  return `<div class="trial"><b>Projects</b>${w.map(c => { const P = PROJECTS[c.proj.i], no = projHalt(G, c); return `<button class="g pj" data-pk="${parentOf(K(c.q, c.r))}"><div><span>${P.n}</span><b>${c.proj.paid}/${c.proj.of}</b></div><i><u style="width:${c.proj.paid / c.proj.of * 100}%"></u></i><small>${no === 'land' ? 'Stopped: hold the whole region' : no ? `Waiting for ${P.pay[1]} ${P.pay[0]}` : `${P.pay[1]} ${P.pay[0]} each ${A().unit}`}</small></button>`; }).join('')}${r.length ? `<button class="g pj" data-pk="${r[0]}"><div><span>${r.length > 1 ? `${r.length} whole regions are` : 'A whole region is'} ready</span><b>Choose</b></div></button>` : ''}</div>`;
}
function regionCard(pk) {
  const f = regionState(pk), keys = kidsOf(...UK(pk)).filter(k => G.cells[k]), o = G.age < LAST ? forecast(G, pk) : null, next = o && o.own ? `In the ${AGES[G.age + 1].name} it becomes <b>${title(o, G.age + 1)}</b>${o.b && o.b !== 'seat' ? `, rank ${o.tier}` : ''}.${o.b === 'seat' ? '' : ` ${f.held < 7 ? 'Hold all seven and it yields more. ' : ''}Mix two callings to fuse them, three to grow a town.`}` : '', P = f.p && PROJECTS[f.p.i];
  const pips = `<div class="pips">${Array.from({ length: 7 }, (_, i) => `<i class="${i < f.held ? 'on' : ''}"></i>`).join('')}</div>`, L = f.p ? [] : projList(G, pk);
  const state = P ? isDone(f.p) ? `<b>${P.n}</b> stands here. ${projText(f.p.i)}.${f.held < 7 ? ' It is idle until the whole region is yours again.' : ''}` : `<b>${P.n}</b> is being built: ${f.p.paid} of ${f.p.of} payments of ${P.pay[1]} ${P.pay[0]} made. ${projText(f.p.i)}.`
    : f.ready ? 'All seven spaces are yours. This region can carry one project.' : `A project needs a whole region: all seven spaces yours. Nothing has to be built on them. Settle ${7 - f.held} more.`;
  const last = G.age < LAST ? `A finished project comes with the region into the ${AGES[G.age + 1].name}, and lasts until that age ends.${P && !isDone(f.p) ? ' If this age ends first, the work is lost.' : ''}` : '';
  modal({ keys, zoom: .82, free: 1, h: P ? P.n : 'Region project', x: P ? P.x : '', html: `<div class="fl">${state}${pips}${next}</div>`, go: 'Back to the map', then: refresh, foot: last ? `<p class="dimp">${last}</p>` : '',
    opts: P ? undefined : L.map(({ i, P, used, of, ok, rich }) => ({ f: P.f, b: P.n, off: !ok || !rich, s: `${projText(i, 1)}<em class="pay">${ic(P.pay[0])}${P.pay[1]} ${P.pay[0]} each ${A().unit}, for ${of} ${A().unit}s${of < P.pay[2] ? ' (one fewer: an older work stands here)' : ''}</em>${used ? '<span class="q">Already begun in another region</span>' : (g => g ? `<span class="q gain">With what you hold today: ${ys(g)}</span>` : '')(projGain(G, i))}${ok && !rich ? `<span class="q">Not enough ${P.pay[0]} for the first payment</span>` : ''}`, go: () => { if (startProject(G, pk, i)) { SFX.play('project_start'); cheer(heart(pk), 6); FX.risen(map, heart(pk), null, CALL[P.f].col, G.age); toast(`Work begins on ${low(P.n)}`, P.f); } after(); refresh(); } })) });
}
function difRow() { return `<div class="dif" role="radiogroup" aria-label="Difficulty">${DIFF.map((d, i) => i ? `<button role="radio" data-dif="${i}" aria-checked="${i === DIF}">${i}<small>${d.n}</small></button>` : '').join('')}</div>`; }
function difCard() { DIF = G.dif || 2; const go = () => modal({ free: 1, h: 'Difficulty', html: `${difRow()}<p>${DIFF[DIF].x}</p><p class="dimp">Changes, from now on, how strong raiders are, how much neighbours earn from their land, how they defend and attack, and what the age’s great test asks for.</p>`, go: 'Done', then: () => { after(); refresh(); }, wire: c => c.querySelectorAll('[data-dif]').forEach(b => b.onclick = () => { DIF = G.dif = +b.dataset.dif; go(); $('card').querySelector('[aria-checked=true]').focus(); }) }); go(); }

// Bands standing on open ground are fought by walking into them.
const _click = click; click = k => { const b = G.bands.find(b => K(b.q, b.r) === k && G.cells[k].seen); if (b && who && canAttack(G, who, k)) { const p = who, pc = Math.round(winP(force(G, p, k, 'band'), b.str) * 100); return modal({ keys: [k, ...nbs(k)], h: `${b.name}, one space away`, x: `${p.name} has a ${pc}% chance of breaking them.`, free: 1, opts: [{ f: 'w', b: 'Attack', s: [`${pc}% to win`, why(p, k, 'band')].filter(Boolean).join('. '), go: () => { const r0 = { ...G.res }, won = attack(G, p, k); SFX.play(won ? 'win' : 'lose', { pan: panOf(k) }); FX.clash(k, won); paid(k, r0, 700); after(); refresh(); } }, { f: 'g', b: 'Not today', s: '', go: () => refresh() }] }); } if (b && !who) { toast(`${b.name}, strength ${Math.round(b.str)}`, 'w'); } if (!b && !settle) { const u = unitAt(G, k); if (u && G.cells[k].seen && u.kind !== 'guard') return unitCard(u); } _click(k); };
function unitCard(u) {
  const r = rival(G, u.own), k = K(u.q, u.r), T = UNITS[u.kind], S = sc(G), p = byUnit(G, u), f = [who, ...G.parties].find(p => p && p.mv > 0 && kd(K(p.q, p.r), k) <= 1), pc = f ? Math.round(winP(force(G, f, k, 'unit'), u.str) * 100) : 0, foe = u.kind === 'war' && r.feud && rival(G, r.feud.id);
  const go = (w, q) => () => { const r0 = { ...G.res }, n0 = (G.did || {}).win || 0, ok = unitDeal(G, u, w, q); SFX.play(!ok ? 'error' : w === 'maps' ? 'lore' : w === 'turn' ? 'coin' : ((G.did || {}).win || 0) > n0 ? 'win' : 'lose'); if (w === 'rob') FX.clash(k, !G.units.includes(u)); paid(k, r0, w === 'rob' ? 700 : 0); after(); refresh(); }, o = [];
  if (p && u.kind === 'scout' && !u.done) o.push({ f: 'l', b: 'Trade maps', s: r.mood < 0 ? 'They do not trust you enough' : `Shows the way to their home, +${Math.round(3 * S)} lore, +1 friendship`, off: r.mood < 0, go: go('maps') });
  if (p && u.kind === 'settle') o.push({ f: 't', b: 'Pay them to turn back', s: r.mood < 0 ? 'They do not trust you enough' : `${turnCost(G)} goods. This land stays open`, off: r.mood < 0 || G.res.goods < turnCost(G), go: go('turn') });
  if (f) o.push({ f: 'w', b: u.kind === 'war' ? 'Attack them' : 'Rob them', s: `${pc}% to win ${Math.round(T.loot * S * (skill(f).loot ? 2 : 1))} goods. -3 friendship, and they will remember${(w => w ? `. ${w}` : '')(why(f, k, 'unit'))}`, go: go('rob', f) });
  o.push({ f: 'g', b: 'Let them pass', s: '', go: refresh });
  modal({ keys: [k, ...nbs(k)], h: Cap(uName(G, u)), x: (foe && foe.met ? `On their way to take land from the ${foe.name}.` : T.x) + (gathering(G, u) ? ` Still gathering: they set out next ${A().unit}.` : '') + (p ? '' : ' Bring a party beside them to talk.'), free: 1, opts: o, then: refresh, wire: c => { const v = c.firstChild, x = v.getContext('2d'), [X, Y] = pxk(k); x.save(); drawUnit(x, u, r.col, X, Y, G.age, G.cells[k].t === 'water', 0); x.restore(); } });
}

function toast(x, f) { const e = document.createElement('div'); e.className = 'toast'; if (f) e.style.setProperty('--c', f === 'town' ? '#f3efdc' : CALL[f].col); e.innerHTML = (f ? dot(f) : '') + '<span></span>'; e.lastChild.textContent = x; $('toasts').append(e); while ($('toasts').children.length > 4) $('toasts').firstChild.remove(); setTimeout(() => e.classList.add('bye'), 3900); setTimeout(() => e.remove(), 4200); }
function toasts() { G.toasts.splice(0).forEach(t => { toast(t.x, t.f); SFX.tell(t.x); }); if (G.alarm) { pulse = { k: G.alarm, t: performance.now(), c: '#d6455d' }; FX.struck(G.alarm); delete G.alarm; } }

// ---- Dialogs ----
let onShut = null;
function modal(o) {
  if (o.opts && !o.free && o.opts.length && o.opts.every(p => p.off || p.go2)) o.opts.push({ f: 'g', b: 'Let it pass', s: 'You cannot afford any of the others', go: done }); // never a question with no answer
  const c = $('card'); c.className = [o.wide && 'wide', o.k, o.keys && 'pic'].filter(Boolean).join(' '); c.dataset.free = o.free ? 1 : '';
  c.innerHTML = `${o.keys ? '<canvas></canvas>' : ''}<div class="in"><h2>${o.h}</h2>${o.x ? `<p>${o.x}</p>` : ''}${o.html || ''}${o.opts ? `<div class="opts">${o.opts.map((p, i) => p.go2 ? '' : `<button class="opt" data-i="${i}" ${p.off ? 'disabled' : ''}>${p.f ? dot(p.f) : '<span></span>'}<span><b>${p.b}</b><small>${p.s || ''}</small></span><span></span></button>`).join('')}</div>` : ''}${o.foot || ''}${o.go ? `<button class="go" id="mgo">${o.go}</button>` : ''}</div>`;
  $('veil').hidden = false; if (o.keys) { vignette(c.firstChild, o.M || G, o.keys, o.zoom || 1.5, { nosite: 1 }); gild(c.firstChild); }
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { shut(1); o.opts[b.dataset.i].go(); }); if (o.go) $('mgo').onclick = () => { shut(1); o.then && o.then(); };
  if (o.free) SFX.play('open'); onShut = o.then; if (o.wire) o.wire(c); $('veil').scrollTop = 0; c.focus({ preventScroll: true });
}
function gild(v) { ; const x = v.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(FX.wash(0), 0, 0, v.width, v.height); x.restore(); } // the same sun falls on the pictures
function shut(q) { if (!q) SFX.play('close'); $('veil').hidden = true; if (!q && onShut) onShut(); onShut = null; cv.focus({ preventScroll: true }); }
const area = k => [k, ...nbs(k), ...nbs(k).flatMap(nbs)].filter((v, i, a) => a.indexOf(v) === i);
const optsOf = (list, ctx, pre) => list.map(o => ({ f: o[2], b: o[0], s: Cap(effText(o[1])), off: !effCost(G, o[1]), go: () => { if (pre) pre(o); choose(G, o, ctx); done(); } }));
function done() { after(); refresh(); }
function pump() {
  if (!$('veil').hidden || cine || !G.queue.length) return;
  const q = G.queue.shift(), seat = area('0,0');
  if (q.type === 'cards') {
    const d = q.d || drawCards(G); if (!d.length) return pump(); SFX.card(q);
    const hold = f => G.ageCards.filter(i => CARDS[i].f === f).length, tie = i => `<em class="now"><small>With what you hold today</small>${cardNow(i)}</em>`;
    modal({ k: 'deal', h: 'A discovery', x: `${d.length > 3 ? 'Four' : 'Three'} ideas are close. You can hold on to one.`, html: `<div class="held"><b>Found this age</b>${CK.map(f => `<span class="${hold(f) ? '' : 'none'}" title="${CALL[f].name}" aria-label="${CALL[f].name}: ${hold(f)}">${dot(f)}${hold(f)}</span>`).join('')}</div><div class="cards">${d.map((i, j) => { const c = CARDS[i]; if (c.u) return `<button class="disc unit" data-c="${i}" style="--c:${CALL[c.f].col};--n:${j}"><span class="em"><canvas data-u="${i}"></canvas></span><b>${c.n}</b><span>${perkText(i)}</span><i>${c.x}</i><span class="free">Unique unit. The first joins you free</span>${tie(i)}</button>`; return `<button class="disc" data-c="${i}" style="--c:${CALL[c.f].col};--n:${j}"><span class="em">${ic(c.f)}</span><b>${c.n}</b><span>${c.e.food ? c.d.replace('12 food', Math.round(12 * sc(G)) + ' food') : c.d}</span>${tie(i)}</button>`; }).join('')}</div>${G.age < LAST ? '<p>When the age ends, every pair of one kind becomes a tradition: all you build of that kind yields 1 more, for good.</p>' : ''}`, wire: c => { portraits(c); c.querySelectorAll('.disc').forEach(b => b.onclick = () => { shut(1); takeCard(G, +b.dataset.c); FX.idea('0,0', CARDS[b.dataset.c].f); SFX.play('lore'); done(); }); } });
    q.d = d; G.pend = q; save(); return;
  }
  G.pend = q; SFX.card(q);
  if (q.type === 'event') { const e = EVENTS[q.i], fill = s => Cap(s.replace(/\{(\w+)\}/g, (_, k) => q.v[k]).replace(/([.!?] )the far valley/g, '$1The far valley')); modal({ keys: seat, h: fill(e.n), x: fill(e.x), opts: optsOf(e.o.map(([n, ...z]) => [fill(n), ...z]), {}) }); }
  else if (q.type === 'site') { const s = siteOf(G, q), p = G.parties.find(p => p.id === q.p); modal({ keys: area(q.k), h: s.m ? q.n : G.cells[q.k].mark.n, x: s.x.replace(/\{who\}/g, q.who), opts: siteOpts(G, q).map(o => ({ ...optsOf([[o[0].replace(/\{who\}/g, q.who), ...o.slice(1)]], { p: q.p, small: s.m })[0], s: o[1].fight ? `${p ? Math.round(winP(force(G, p, K(p.q, p.r), 'site') * 1.15, o[1].fight) * 100) : 40}% to win: ${effText(o[1].win)}` : Cap(effText(o[1])) })), html: s.m ? '' : '<p>This place keeps its name in every age to come.</p>' }); }
  else if (q.type === 'contact') { const r = rival(G, q.id); modal({ keys: area(q.k || r.seat), h: r.name, x: contactText(G, r), opts: contactOpts(G, r).map(o => ({ f: o[2], b: o[0], s: Cap(effText(o[1])), off: !effCost(G, o[1]), go: () => { const e = { ...o[1] }, m = e.moodOne; delete e.moodOne; mood(r, m); apply(G, e, o[2]); done(); } })) }); }
  else if (q.type === 'far') modal({ keys: area(K(...(p => [p.q, p.r])(G.parties.find(p => p.name === q.who) || { q: 0, r: 0 }))), h: 'Beyond the frontier', x: `${q.who} has crossed into faraway lands. Nothing stops anyone from going further. Coming back is the hard part.`, html: `<div class="fl"><b>End a turn out here</b> and a party becomes wayward: 1 slower, until they end a turn on your own land.</div><div class="fl"><b>Wayward, and still out here</b> at the end of a turn: 25% lost for good, 50% hurt.</div><p>Finds are richer out here, and what you see still counts. Settle land near the frontier to push it outward.</p>`, go: 'Understood', then: done });
  else if (q.type === 'lost') { const L = lostOf(G, q.l); modal({ keys: area(K(L.q, L.r)), h: `${pn(L)} did not come back`, x: L.how === 'died' ? 'The last of them fell somewhere past the edge of the map. Someone at home still sets out a bowl.' : 'One evening there was smoke past the edge of the map. The next evening there was not.', html: `<p>${G.age < LAST ? 'Nobody knows what became of them. A later age might.' : 'A light is kept in the harbour window, in case.'}</p>`, go: 'Remember the name', then: done }); }
  else if (q.type === 'back') { const L = lostOf(G, q.l), n = G.age - L.a0; modal({ keys: seat, h: `${L.name}'s people come home`, x: `A column of strangers at the gate, sunburnt, speaking your language with old words in it. The one in front holds a walking stick. It belonged to ${L.name}, who went beyond the frontier in the ${AGES[L.a0].name}${n > 1 ? `, ${n} ages ago` : ''}.`, opts: optsOf(backOpts(L), { name: L.name, q: L.q, r: L.r }) }); }
  else if (q.type === 'plea') { const f = rival(G, q.by), e = rival(G, q.vs); if (!f.alive || !e.alive) return pump(); modal({ keys: area(G.cells[f.seat].seen ? f.seat : '0,0'), h: `The ${f.name} ask for help`, x: `The ${e.name} are at their border. The messenger has not slept, and is trying hard not to look at your food.`, opts: PLEA.map(o => ({ f: o[2], b: o[0], s: Cap([effText(o[1]), o[5] ? '' : 'ends the war', `${f.name} ${o[3] > 0 ? '+' : ''}${o[3]} friendship`, o[4] ? `${e.name} ${o[4] > 0 ? '+' : ''}${o[4]}` : ''].filter(Boolean).join(', ')), off: !effCost(G, o[1]), go: () => { answer(G, q, o); done(); } })) }); }
  else if (q.type === 'stage') modal({ keys: seat, h: `You are ${/^[AEIOU]/.test(A().stages[q.s][0]) ? 'an' : 'a'} ${A().stages[q.s][0].toLowerCase()} now`, x: ['', 'More roofs than you can count without pointing. A new party is ready to travel, and your next building is free.', 'Strangers ask for you by name. Your next building is free.'][q.s], go: 'Good', then: done, k: 'gold' });
  else if (q.type === 'proj') { const P = PROJECTS[q.i]; modal({ keys: kidsOf(...UK(parentOf(q.k))), zoom: .82, h: `${P.n} is finished`, x: P.x, html: `<div class="fl"><b>From now on:</b> ${low(projText(q.i))}.${G.age < LAST ? ` It will still be standing in the ${AGES[G.age + 1].name}.` : ''}</div>`, go: 'Good', then: done, k: 'gold' }); cheer(q.k, 9); FX.glory(q.k, PROJECTS[q.i].f); }
  else if (q.type === 'goal') { const g = GOALS[G.age].find(g => g[0] === q.m); modal({ keys: seat, h: 'Objective met', x: `${q.x}.`, html: q.next ? `<div class="fl"><b>When the ${AGES[G.age + 1].name} begins:</b> ${dueText(g[4], G.age + 1).replace(/^./, x => x.toLowerCase())}.</div>` : G.age < LAST ? '' : `<div class="fl"><b>Your bonus:</b> ${effText(g[4])}.</div>`, go: 'Good', then: done, k: 'gold' }); }
  else if (q.type === 'trial') { const T = trialOf(G), more = G.age < LAST; modal({ keys: seat, h: T.n, x: q.ok ? T.win : T.lose, html: q.ok ? `<p>${Cap(effText(T.good))}.</p>${more ? `<p>The ${A().name} is over. The ${AGES[G.age + 1].name} begins.${underWay(G).length ? ' Unfinished projects are left behind.' : ''}</p>` : '<p>You came through the last trial. Whatever happens now, somebody will remember.</p>'}` : `<p>You had ${[T.a, T.b].map(x => `${Math.floor(metric(G, x[1]))} of ${x[2]} (${x[0][0].toLowerCase() + x[0].slice(1)})`).join(', and ')}. Neither was enough. The ${G.clan} people do not see the next age.</p>`, go: q.ok ? more ? `Enter the ${AGES[G.age + 1].name}` : 'Look back' : 'Let the fire go out', then: q.ok && more ? turning : done, k: q.ok ? 'gold' : '' }); }
  else if (q.type === 'end') { G.pend = null; finale(); return; }
  save();
}

// ---- The turning of an age ----
const ROT = Math.atan2(1.5, 2.5 * Math.sqrt(3)), RT7 = Math.sqrt(7), ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
let capNow = '';
function cap(x, big, sub = '') { // words that arrive a letter at a time
  const id = x + (big || ''); if (id === capNow) return; capNow = id; let i = 0; const e = $('cap'); e.className = big ? 'big' : ''; e.innerHTML = x ? `<span class="sr">${x}</span><span aria-hidden="true">${x.split(' ').map(w => `<span class="w">${[...w].map(c => `<i style="--i:${i++}">${c}</i>`).join('')}</span>`).join(' ')}</span>${sub ? `<small style="--i:${i + 4}">${sub}</small>` : ''}` : '';
}
function play(ms, draw, then) { $('cine').classList.remove('lit'); let t0 = 0, over = false; const fin = () => { if (over) return; over = true; cine = null; $('cine').hidden = true; cap(''); then(); }; $('cine').hidden = false; cap(''); $('skip').onclick = () => { ['age_turn', 'ending', 'first_fire'].forEach(x => SFX.stop(x, .4)); fin(); }; if (still) ms = Math.min(ms, 1200); cine = t => { t0 = t0 || t; const f = (t - t0) / ms; if (f >= 1) return fin(); draw(f, t); }; }
function turning() {
  if (!canTurnAge(G)) return; shut(1); G.pend = null; G.queue = []; sel = null; pickParty(null); settle = long = false; $('hud').hidden = true; FX.clear();
  const M0 = { age: G.age, R: G.R, cells: G.cells, trail: G.trail, road: G.road, rivals: G.rivals, stage: G.stage }, oldKeys = Object.keys(G.cells).filter(k => G.cells[k].seen), old = bake(M0, W < 700 ? 1.5 : 2, false), P0 = P(), cam0 = { ...cam }, name0 = A().name;
  const own = oldKeys.filter(k => forecast(G, parentOf(k)).own), L = turnAge(G); forget(map); map = null; L.name0 = name0; G.ledger = L; SFX.play('age_turn', { age: G.age }); theme(); rebake(); dirty = false; save(); const z1 = homeZ();
  // Every region that lives on is cut into its seven spaces, once, so they can fold
  const seen0 = new Set(oldKeys), F = [...new Set(own.map(parentOf))].map(pk => ({ c: pxk(heart(pk)), k: kidsOf(...UK(pk)).filter(k => seen0.has(k)) })), tq = Math.min(old.ss, 1.6), tw = Math.ceil(S * 2.1 * tq), cols = Math.max(1, Math.floor(4000 / tw)), sheet = document.createElement('canvas'), sc2 = sheet.getContext('2d'); let n = 0;
  sheet.width = cols * tw; sheet.height = Math.ceil(own.length / cols + 1) * tw; for (const f of F) f.k = f.k.map(k => { const [x, y] = pxk(k), sx = n % cols * tw, sy = Math.floor(n / cols) * tw; n++; sc2.save(); sc2.setTransform(tq, 0, 0, tq, sx + tw / 2, sy + tw / 2); hexPath(sc2, 0, 0, S * 1.02); sc2.clip(); sc2.drawImage(old.cv, -old.W / 2 - x, -old.H / 2 - y, old.W, old.H); sc2.restore(); sc2.setTransform(tq, 0, 0, tq, sx + tw / 2, sy + tw / 2); hexPath(sc2, 0, 0, S * .985); sc2.strokeStyle = 'rgba(255,244,214,.75)'; sc2.lineWidth = 1.6; sc2.stroke(); return [x, y, sx, sy]; });
  const far = Math.max(S * 4, ...F.map(f => Math.hypot(...f.c))), RM = Math.max(far * 1.15, Math.hypot(W, H) / 2 / z1 * RT7 * 1.06), T0 = .33, TW = .36, PW = 1.7, hit = d => T0 + TW * (d / RM) ** (1 / PW), wave = f => RM * Math.max(0, (f - T0) / TW) ** PW; for (const f of F) f.t = hit(Math.hypot(...f.c)); F.sort((a, b) => b.t - a.t);
  const gold = FX.glow('#ffe2a0'), halo = FX.halo('#ffcf7a'), ray = FX.burst('#ffdf9a'), acc0 = P0.acc, hexes = new Path2D(), edges = new Path2D(); for (const k of own) { const [x, y] = pxk(k); CORN.forEach(([a, b], i) => hexes[i ? 'lineTo' : 'moveTo'](x + a * (S + .5), y + b * (S + .5))); hexes.closePath(); } for (const pk of new Set(oldKeys.map(parentOf))) for (const [a, b] of rimOf(kidsOf(...UK(pk)))) { edges.moveTo(...a); edges.lineTo(...b); }
  play(11000, (f, t) => {
    const a = ease(f / .17), zoom = ease((f - .22) / .62), c = ctx, full = () => c.setTransform(dpr, 0, 0, dpr, 0, 0), R = wave(f), swept = f > T0 + TW; full(); c.globalAlpha = 1; c.fillStyle = swept ? P().fog : P0.fog; c.fillRect(0, 0, W, H);
    const zA = cam0.z + (homeZ() * .82 - cam0.z) * a, zS = zA * RT7, z = Math.exp(Math.log(zS) + (Math.log(z1) - Math.log(zS)) * zoom); // in new-world units
    const space = () => { full(); c.translate(W / 2, H / 2); c.rotate(ROT * (1 - zoom)); c.scale(z, z); }, past = () => { space(); c.rotate(-ROT); c.scale(1 / RT7, 1 / RT7); c.translate(-cam0.x * (1 - a), -cam0.y * (1 - a)); };
    if (!swept) {
      past(); drawFog(c, M0.age, cam0.x * (1 - a), cam0.y * (1 - a), (W + H) / z * RT7); blit(old); const g = ease((f - .07) / .13), dim = ease((f - .1) / .2);
      full(); c.globalAlpha = dim * .42; c.fillStyle = '#1c1640'; c.fillRect(0, 0, W, H); past(); c.globalAlpha = 1; // the old light goes down, and the regions take over
      if (g) { c.globalAlpha = g * (.2 + Math.sin(t / 260) * .05); c.fillStyle = acc0; c.fill(hexes); c.globalAlpha = g; c.lineCap = 'round'; for (const [w, col] of [[13, alpha(acc0, .3)], [7, 'rgba(24,16,40,.45)'], [3.4, '#fff6d8']]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(edges); } c.lineCap = 'butt'; c.globalAlpha = 1; }
      for (const q of F) { const u = (f - q.t + .15) / .15; if (u <= 0) continue; const e = ease(u), [X, Y] = q.c; if (u > 1.5) continue;
        c.fillStyle = mix('#2a1e4a', '#ffcf7a', Math.min(1, e * .8)); c.globalAlpha = Math.min(1, u * 5); for (const [x, y] of q.k) { hexPath(c, x, y, S + .8); c.fill(); }
        for (let i = q.k.length - 1; i >= 0; i--) { const [x, y, sx, sy] = q.k[i], v = ease(u * 1.35 - (i ? (i - 1) * .05 : 0)), s = S * 2.1 * (1 + Math.sin(v * Math.PI) * .16 - v * .4), lift = Math.sin(v * Math.PI) * 20; c.save(); c.translate(X + (x - X) * (1 - v), Y + (y - Y) * (1 - v)); c.rotate(v * v * (i ? 1.05 : 0)); c.globalAlpha = .3 * (1 - v); c.fillStyle = '#140c30'; hexPath(c, 8 + lift * .5, 6 + lift * .7, s * .46); c.fill(); c.globalAlpha = 1 - ease((v - .72) / .28); c.drawImage(sheet, sx, sy, tw, tw, -s / 2, -s / 2 - lift, s, s); c.restore(); }
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = u < 1 ? e ** 4 * .8 : .8 * (1.5 - u) * 2; FX.put(c, gold, X, Y, S * (3 + e * 5)); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    }
    if (f > T0) { const r = R / RT7; space(); c.save(); if (!swept) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); } drawFog(c, G.age, 0, 0, (W + H) / z); blit(map); stir(t, z, 0, 0); FX.ground(c, G, map, t, view(z, 0, 0)); if (swept) FX.air(c, G, map, t, view(z, 0, 0), W, H, dpr); c.restore();
      space(); c.globalCompositeOperation = 'lighter'; const d = r * 2 / .955; if (!swept) { c.globalAlpha = 1; FX.put(c, halo, 0, 0, d); c.globalAlpha = .3 * Math.min(1, r / S / 5); FX.put(c, halo, 0, 0, d * .82); }
      const b = Math.max(0, 1 - (f - T0) / .3); if (b) { c.rotate(t / 5000); c.globalAlpha = b * .55; FX.put(c, ray, 0, 0, S * 16 * (1.3 - b * .5)); c.globalAlpha = b * .7; FX.put(c, gold, 0, 0, S * 8 * b); } c.globalCompositeOperation = 'source-over'; }
    full(); // rising through the cloud, then one long sweep of light over the new country
    const up = (f - .2) / .42; if (up > 0 && up < 1) for (let i = 0; i < 11; i++) { const g = i * 2.4 + .4, v = up * 1.5 - hash('up', i) * .5; if (v <= 0 || v >= 1) continue; const q = 2.6 - v * 1.9, D = Math.max(W, H) * (.36 + hash('uq', i) * .3) * q; c.globalAlpha = Math.sin(v * Math.PI) * .6; FX.put(c, FX.cloud(i % 3), W / 2 + Math.cos(g) * D, H / 2 + Math.sin(g) * D * .72, 760 * q, 440 * q); }
    const sw = (f - .7) / .22; if (sw > 0 && sw < 1) { const x = -W * .5 + sw * W * 2, g = c.createLinearGradient(x - W * .3, 0, x + W * .3, H * .35); g.addColorStop(0, 'rgba(255,226,160,0)'); g.addColorStop(.5, 'rgba(255,236,190,.26)'); g.addColorStop(1, 'rgba(255,226,160,0)'); c.globalAlpha = Math.sin(sw * Math.PI); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 1;
    f < .15 ? cap(`The ${name0} ends`) : f < .5 ? cap('Seven spaces become one') : f < .64 ? cap('') : cap(`The ${A().name}`, 'big', `${L.from.know} spaces became ${L.to.know}`); $('cine').classList.toggle('lit', f > .64);
  }, () => { forget(old); sheet.width = 0; cam = { x: 0, y: 0, z: z1 }; $('hud').hidden = false; refresh(); ledger(L); });
}
function ledger(L) {
  const FM = { lost: 'Descended from your own lost ones. They still ask why nobody came.', raid: 'You raided them. They have not forgotten, and neither have their children.', route: 'Your trade route holds. They meet you as friends.', friend: 'You were good neighbours. It still counts.', gift: 'They kept the bowl your gift came in.', met: 'You passed each other by. They know your smoke, not your name.', joined: 'They joined you freely. Their quarter keeps its own festivals.', taken: 'You took them in by force. Their quarter keeps its own songs.' };
  const it = []; const ch = L.ch, C1 = CALL[ch.p], C2 = CALL[ch.s];
  it.push(`${dot(ch.p)}<span><small>Mostly ${C1.name.toLowerCase()}, then ${C2.name.toLowerCase()}</small><b>You are ${charName(ch)}</b>${C1.perk}.</span>`);
  if (giftOf(G)) it.push(`${dot(giftOf(G).f)}<span><small>Carried since the long walk</small><b>${giftOf(G).n}</b>${giftOf(G).d}.</span>`);
  (L.works || []).forEach(w => it.push(`${dot(PROJECTS[w.i].f)}<span><small>Built by the ${L.name0}</small><b>${PROJECTS[w.i].n} still stands</b>${projText(w.i)}, until this age ends.</span>`));
  (L.dues || []).forEach(d => it.push(`${dot({ sight: 't', claimFree: 'g', card: 'l', buildFree: 'm', party: 'w' }[Object.keys(d.r)[0]])}<span><small>Objective met by the ${L.name0}</small><b>${dueText(d.r, G.age)}</b>Yours from the first ${A().unit}.</span>`));
  if (L.road) it.push(`${dot('t')}<span><small>${L.road.steps} footsteps between the fire and everywhere else</small><b>${L.road.n}</b>${pl(L.road.edges, 'stretch').replace('stretchs', 'stretches')} of road, at half the movement. Every route pays 1 more.</span>`);
  if (L.sea) it.push(`${dot('t')}<span><small>Things made and sold beside the water</small><b>A people of boats</b>Your parties cross water faster from now on.</span>`);
  L.trad.forEach(t => it.push(`${dot(t.f)}<span><small>${t.from.join(', ')}</small><b>A tradition of ${CALL[t.f].name.toLowerCase()}</b>Everything you build for it yields ${t.n} more, for good.</span>`));
  L.led.slice(0, 6).forEach(l => it.push(`${dot(l.f && (CALL[l.f] || l.f === 'town') ? l.f : 'g')}<span><small>${Cap(l.from)}</small><b>${l.to}${l.tier ? `, rank ${l.tier}` : ''}</b>${(n => n ? FM[n.mem] : l.why)(L.folk.find(f => l.to === `${f.name} quarter` && /joined|taken/.test(f.mem)))}</span>`));
  L.folk.filter(f => !L.led.slice(0, 6).some(l => l.to === `${f.name} quarter`)).forEach(f => it.push(`${dot(f.mem === 'raid' || f.mem === 'taken' ? 'w' : 't')}<span><small>The ${f.name} of the ${L.name0}</small><b>${f.mem === 'joined' || f.mem === 'taken' ? `${f.name} quarter` : Cap(A().rival(f.name))}</b>${FM[f.mem]}${f.n > 3 ? ` They grew to ${f.n} spaces, and carry that weight with them.` : ''}</span>`));
  L.lost.slice(0, 3).forEach(l => it.push(`${dot('l')}<span><small>Lost beyond the frontier</small><b>${l.name}</b>No one knows what became of them. The far lands have had a long time to decide.</span>`));
  modal({ wide: 1, k: 'gold', h: `What the ${L.name0} left behind`, html: `<div class="num"><div><span class="big">${L.from.know} → ${L.to.know}</span>known spaces</div><div><span class="big">${L.from.held} → ${L.to.held}</span>held spaces</div><div><span class="big">${num(people(G))}</span>people</div></div><div class="led">${it.map((x, i) => `<div class="li" style="animation-delay:${i * .12}s">${x}</div>`).join('')}</div>`, go: `Enter the ${A().name}`, then: () => { G.ledger = null; modal({ keys: area('0,0'), zoom: .95, h: A().intro[0], x: A().intro[1], html: `<p>${['', 'Your people are <b>caravans</b> and <b>warbands</b> now, and either can cross water. Trade routes reach whole tribes. Twice in this age you will be asked to make a law, and laws last. Open <b>Muster</b> to see the unique units your land could raise.', 'Kingdoms push their borders outward every decade. A <b>host</b> can take land from them, one space at a time, or the crown itself. The next ruler and a great charter are yours to decide.', 'Most of this map is sea. <b>Expeditions</b> can found colonies on any shore. The nation you build here will carry its name into the age of engines.', 'There are engines now. Railways run where your roads were, and everything costs more and does more. Learn a new unique unit, and put a whole region to work on something enormous.', 'The dark between the worlds is <b>the Deep</b>. <b>Starships</b> cross it, and can settle any shore. This is the last age. Come through its trial and your story is complete. The objective you take furthest gives it its name.'][G.age]}</p>`, go: 'Look around', then: done }); } });
}

// ---- The end: back down through every age to the first fire ----
function finale() {
  if (G.over === 'fall') { save(); $('hud').hidden = true; sel = null; pickParty(null); FX.clear(); refresh(); return credits(); }
  save(); $('hud').hidden = true; sel = null; pickParty(null); settle = false; const all = [...G.hist, { age: G.age, R: G.R, cells: G.cells, trail: G.trail, road: G.road, rivals: G.rivals, stage: G.stage }], B = all.map((m, i) => bake(m, i === all.length - 1 ? 1.5 : 1.25, i === all.length - 1)), n = all.length - 1, z0 = Math.min(W, H) / (S * 34);
  FX.clear(); SFX.play('ending', { age: n }); play(1500 + 4200 * (n + 1), (f, tt) => {
    const p = f * (n + 1.35), t = Math.max(0, Math.min(n, p - .45)), i = Math.floor(t), u = ease((t - i - .15) / .85), d = i + u, c = ctx; // d ages down from the surface
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = palOf(n).fog; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.rotate(ROT * d); c.scale(z0 * RT7 ** d * (1 + .5 * d / (n || 1)), z0 * RT7 ** d * (1 + .5 * d / (n || 1)));
    for (let j = 0; j <= n; j++) { const al = j === 0 ? 1 : ease((d - j + .72) / .6); if (al <= 0) break; if (j < Math.floor(d) - 1) continue; c.save(); c.rotate(-ROT * j); c.scale(RT7 ** -j, RT7 ** -j); c.globalAlpha = al; if (!j) drawFog(c, n, 0, 0, 9000); blit(B[n - j]); c.restore(); } c.globalAlpha = 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); { c.drawImage(FX.wash(0), 0, 0, W, H); const du = Math.sin(u * Math.PI) * (d < n ? 1 : 0); if (du > .02) for (let i = 0; i < 8; i++) { const g = i * 2.4 + Math.floor(t), q = .7 + u * 2.2, D = Math.max(W, H) * (.2 + hash('dn', i) * .16) * q; c.globalAlpha = du * .5; FX.put(c, FX.cloud(i % 3), W / 2 + Math.cos(g) * D, H / 2 + Math.sin(g) * D * .72, 620 * q, 360 * q); } c.globalAlpha = 1; } // falling through cloud between one age and the next
    const near = ease((d - n + .5) / .5) * (n ? 1 : f); if (near > 0) { const q = still ? 1 : 1 + Math.sin(tt / 110) * .05 + Math.sin(tt / 47) * .03; c.globalCompositeOperation = 'lighter'; c.globalAlpha = near * .9; FX.put(c, FX.glow('#ff9a3c'), W / 2, H / 2, Math.min(W, H) * 1.1 * q); c.globalAlpha = near; FX.put(c, FX.glow('#ffe0a0'), W / 2, H / 2, Math.min(W, H) * .34 * q); if (!still) for (let i = 0; i < 36; i++) { const v = (tt / (2400 + hash('fe', i) * 2600) + hash('ff', i)) % 1; c.globalAlpha = near * (1 - v) * Math.min(1, v * 6); FX.put(c, FX.glow('#ffb85a'), W / 2 + (hash('fg', i) - .5) * 160 * (1 + v) + Math.sin(v * 8 + i) * 18, H / 2 - v * H * .55, 13 - v * 8); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    const j = Math.round(d); j >= n ? cap('And under all of it, one fire') : j === 0 ? cap(DEST[G.over][0], 'big') : cap(`The ${AGES[n - j].name}, and ${charName(G.chars[n - j])}`);
  }, () => { if (G.over !== 'time') { SFX.stop('ending', .8); SFX.play('victory'); } credits(); });
}
function credits() {
  const lost = G.over === 'fall', worth = 7 ** G.age; if (!lost) FX.confetti(P().acc, 150);
  const E = DEST[G.over], first = Object.values(G.hist[0] ? G.hist[0].cells : G.cells).find(c => c.mark && c.seen), old = mine(G).filter(c => c.who || c.mark || c.folk).length;
  modal({ wide: 1, k: lost ? '' : 'gold', M: G.hist[0] || G, keys: area('0,0'), zoom: .95, h: E[0], x: lost ? `${trialOf(G).n} was the end of the ${G.clan} people, in the ${A().name}. ${E[1]}` : `${E[1]} The ${G.clan} fire is still burning, in a small room in the middle of the capital. ${G.founder} chose the spot.${(l => l.length ? ` You also reached ${both(l)}.` : '')((G.done || []).filter(m => m !== G.over).map(m => DEST[m][0]))}`, html: `<div class="num"><div><span class="big">${num(people(G))}</span>people</div><div><span class="big">${mine(G).length}</span>spaces held${worth > 1 ? `, each worth ${worth} of your first` : ''}</div><div><span class="big">${old}</span>places still tied to an ancestor</div>${G.lost.length ? `<div><span class="big">${G.lost.length}</span>lost beyond the frontier</div>` : ''}</div><div class="led">${giftOf(G) ? `<div class="li">${dot(giftOf(G).f)}<span><small>Nomadic Age</small><b>${giftOf(G).n}</b>${giftOf(G).s}</span></div>` : ''}${G.chars.map((c, i) => `<div class="li">${dot(c.p)}<span><small>${AGES[i].name}</small><b>${Cap(charName(c))}</b></span></div>`).join('')}${(() => { const c = charOf(G.tally); return `<div class="li">${dot(c.p)}<span><small>${AGES[G.age].name}</small><b>${Cap(charName(c))}</b></span></div>`; })()}${G.roads.length ? `<div class="li">${dot('t')}<span><small>First worn by foot in the ${AGES[G.roads[0].a - 1].name}</small><b>${G.roads[0].n}</b></span></div>` : ''}${first ? `<div class="li">${dot('l')}<span><small>Found in the Hearth Age, still on the map</small><b>${first.mark.n}</b></span></div>` : ''}</div>`, opts: [lost ? null : { f: 'l', b: 'Fall through the ages again', s: 'From the whole chart down to the first fire', go: finale }, { f: 't', b: 'Read the chronicle', s: 'Everything that happened', go: () => chron(credits) }, { f: 'g', b: 'Light a new fire', s: 'Start a different family', go: fresh }].filter(Boolean) });
}
function chron(then) { let a = -1; modal({ free: 1, h: `The chronicle of ${G.clan}`, html: `<div class="log">${G.song ? `<h3>Nomadic Age</h3>${G.song.map(x => `<p>${x}</p>`).join('')}` : ''}${G.log.map(l => (l.a !== a ? (a = l.a, `<h3>${AGES[l.a].name}</h3>`) : '') + `<p>${Cap(AGES[l.a].unit)} ${l.t}. ${l.x}</p>`).join('')}</div>${G.laws ? `<div class="fl">${G.laws.map(l => l.x).join('<br>')}</div>` : ''}`, go: 'Close', then: then || refresh }); }
// Sound: two sliders and a switch, shown in the menu
const soundBox = () => `<div class="fl snd"><b>Sound</b><button class="plain" id="sMute" aria-pressed="${SFX.mute}">${SFX.mute ? 'Turn sound on' : 'Turn sound off'}</button><label>Effects<input type="range" id="sV" min="0" max="1" step=".05" value="${SFX.vol}"></label><label>Background<input type="range" id="sA" min="0" max="1" step=".05" value="${SFX.ambVol}"></label></div>`;
function wireSound() { $('sMute').onclick = () => { SFX.mute = !SFX.mute; $('sMute').textContent = SFX.mute ? 'Turn sound on' : 'Turn sound off'; $('sMute').setAttribute('aria-pressed', SFX.mute); if (!SFX.mute) SFX.play('click'); }; $('sV').oninput = e => { SFX.vol = +e.target.value; }; $('sV').onchange = () => SFX.play('coin'); $('sA').oninput = e => { SFX.ambVol = +e.target.value; }; }
function menu() {
  modal({ free: 1, h: 'Ever Wider', wire: wireSound, html: `${soundBox()}${giftOf(G) ? `<div class="fl gift">${dot(giftOf(G).f)}<span><b>${giftOf(G).n}.</b> ${giftOf(G).d}, in every age.</span></div>` : ''}<div class="fl"><b>How it works.</b> Food settles land. Goods build and recruit; the work is finished when the next ${A().unit} starts. Lore brings discoveries. Might wins fights and holds borders.</div><div class="fl"><b>Upkeep.</b> Each unit costs 1 food and 1 goods every turn. Each region you live in costs 1 lore every turn. Without food, a family leaves. Without goods, a unit goes home. Without lore, discoveries stop.</div><div class="fl"><b>Ages and trials.</b> Every age lasts ${SPAN} turns and ends with a trial you can see coming. Meet either of its two demands and the next age begins. Meet neither and your people end there. Objectives are never required. Each one you meet pays a bonus when the next age begins: a discovery, spaces to settle, buildings, a unit or longer sight.</div><div class="fl"><b>The sea.</b> Water beside land is coastal: safe, easy to settle, and the only place for docks. A dock works every building beside it. For each one it yields the same thing, 1 for every rank of the building, and 1 more for each rank of the dock after the first. Trade buildings give it both goods and lore, at no extra cost. Beyond the coast are the high seas, where nothing can be built and a storm can hurt any party that ends its turn there.</div><div class="fl"><b>Speed.</b> What discoveries, laws and finds add lasts until the age ends. What a project adds comes with it into the next age.</div><div class="fl"><b>Improving.</b> A higher rank costs ${PAYBACK} turns of what it adds. It also makes a fort shield the spaces round it better, and counts toward a higher rank in the next age.</div><div class="fl"><b>Fighting.</b> You always see your chance before you attack. Ground only helps people who have learned it, from discoveries, finds and events. From the Bronze Age you can learn one unique unit in each age, and muster it in the next age too. A warband helps defend the spaces beside it.</div><div class="fl"><b>Projects.</b> Hold all seven spaces of a region and it can carry one project. Nothing has to be built there first. You pay a set amount each turn until it is done, and each project can be raised only once. It comes with you into the next age.</div><div class="fl"><b>The frontier.</b> The world has no edge. Past the dashed line, a party that ends its turn becomes wayward and may be lost. Settling nearby pushes the line outward. The lost are remembered.</div><div class="fl"><b>Neighbours.</b> They live by your rules: their land pays for what they settle, build and send out, and it takes them a turn to get it ready. Take their land or rob them and they slow down. Choose anyone on the road to see who they are. When an age ends, every region of seven spaces becomes one space, made from what you built there. The Long view shows it early.</div><div class="fl"><b>Keys.</b> N next party, E explore, S settle, L long view, M military view, P region project, Enter end turn, arrows and + or − to move the map.</div>`, opts: [{ f: 'w', b: 'Difficulty', s: `Now: ${G.dif || 2} of 5, ${difOf(G).n}`, go: difCard }, { f: 't', b: 'The chronicle', s: 'What has happened so far', go: () => chron() }, { f: 'w', b: 'Start over', s: 'This family’s story will be erased', go: () => modal({ free: 1, h: 'Start over?', x: 'This story will be gone for good.', opts: [{ f: 'w', b: 'Yes, start over', go: fresh }, { f: 'g', b: 'Keep playing', go: refresh }] }) }], go: 'Back to the map', then: refresh });
}
$('menuB').onclick = menu; $('agebox').onclick = () => { if (W > 820) return look('0,0'); const g = $('goals'); g.classList.toggle('shut'); if (!g.classList.contains('shut')) { sel = null; pickParty(null); $('ins').hidden = true; } };
// Small notes beside whatever the pointer or the keyboard is on
{ const tip = $('tip'); let on = null; const show = e => { const b = e.target.closest && e.target.closest('[data-tip]'); if (b === on) return; on = b; tip.hidden = !b; if (!b) return; tip.textContent = b.dataset.tip; const r = b.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(W - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = r.bottom + 10 + 'px'; }; addEventListener('pointerover', e => { if (e.pointerType === 'mouse') show(e); }); addEventListener('focusin', show); addEventListener('pointerdown', () => { on = null; tip.hidden = true; }); }
function opened(work, crew) { // the turn starts with what was paid for in the last one
  const done = work.filter(([k, w]) => G.cells[k].own === 'p' && G.cells[k].b === w.f), P1 = G.parties.filter(p => crew.includes(p.id)); if (done.length) { rebake(); done.forEach(([k, w, was]) => { if (was) FX.risen(map, k, was, CALL[w.f].col, G.age); cheer(k, 4); }); SFX.play('upgrade'); const [, w] = done[0]; toast(done.length > 1 ? `${done.length} buildings finished` : w.up ? `${A().b[w.f]} improved to rank ${G.cells[done[0][0]].tier}` : `${A().b[w.f]} finished`, w.f); }
  if (P1.length) { P1.forEach(p => FX.settled(K(p.q, p.r), P().acc, G.age)); toast(P1.length > 1 ? `${P1.length} new parties are ready` : `${pn(P1[0])} ${G.age > 1 ? 'are' : 'is'} ready to move`, P1[0].kind === 'war' ? 'w' : 't'); }
}
function end() { if (!$('veil').hidden || cine) return; if (G.queue.length) return pump(); if (canTurnAge(G)) return turning(); sel = null; settle = false; const w = who; const inView = k => (([x, y]) => x > -60 && x < W + 60 && y > 0 && y < H + 60)(scr(...pxk(k))), work = Object.keys(G.cells).filter(k => G.cells[k].wip && G.cells[k].own === 'p').map((k, i) => [k, { ...G.cells[k].wip }, i < 10 && inView(k) ? FX.grab(map, k) : null]), crew = (G.raising || []).map(u => u.id); const sb = SFX.snap(G); endTurn(G); SFX.news(sb, G); harvest(); G.units.forEach(u => animate(u, u.path)); after(); opened(work, crew); pickParty(w && G.parties.includes(w) ? w : null); if ($('veil').hidden && !cine) next(); refresh(); }
$('end').onclick = end;

// ---- Saving and starting ----
function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { } }
function load() { try { const g = JSON.parse(localStorage.getItem(KEY)); return g && g.v === 1 && (g.walk ? g.walk.picks : g.cells) ? g : null; } catch { return null; } }
function enter(g, isNew) {
  G = g; theme(); size(); $('toasts').textContent = ''; dirty = true; G.units = G.units || []; G.lost = G.lost || []; G.corps = G.corps || {}; if (settleSpan(G)) toast(`Ages now last a set time. This one ends after ${A().unit} ${ageLen(G)}`, 'l'); if (widen(G)) toast('The land goes on further than anyone thought', 't'); if (SHOW) for (const id in SHOW.L) forget(SHOW.L[id].m); forget(map); map = null; anim = []; lens = []; cam = { x: 0, y: 0, z: homeZ() }; $('start').hidden = true; SHOW = null; known = null; FX.clear(); $('goals').classList.remove('shut'); if (G.over) return finale(); $('hud').hidden = false; pickParty(null); sel = null; refresh();
  if (isNew) modal({ keys: area('0,0'), zoom: .95, h: A().intro[0], x: A().intro[1], html: `<p>Walk and explore. Settle spaces with <b>food</b> and build on them with <b>goods</b>. The age lasts ${SPAN} seasons and ends with a trial. Be ready for it, or the story ends there. If you come through, everything here folds into the middle of a much bigger map, so where you build, how you walk and who you befriend all come with you.</p>`, go: 'Begin', then: () => { next(); done(); } });
  else if (G.ledger) ledger(G.ledger); else { if (G.pend) { G.queue.unshift(G.pend); G.pend = null; } pump(); }
}
// Once a dialog's effects are applied, it must not come back on reload.
const _after = after; after = () => { if ($('veil').hidden) G.pend = null; _after(); };
// The Nomadic Age: nomad.js runs the walk, and hands back a beginning
function setOut(st) {
  const keep = s => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, clan: s.clan, age: 0, walk: s })); } catch { } }; keep(st); $('start').hidden = true; SHOW = null; FX.clear(); $('hud').hidden = true; size();
  st = mendWalk(st); keep(st);
  cine = wander(st, { cv, ctx, still, effText: e => Cap(effText(e)), dot, ic, save: keep, done: (T, scene, camOf, [x, y]) => {
    G = newGame(st.seed, st.clan, st.f, T, st.dif || 2); theme(); map = null; anim = []; rebake(); save(); const a = camOf(), z1 = homeZ();
    SFX.play('first_fire'); play(6200, (f, t) => {
      const u = ease(f / .5), w = ease((f - .3) / .22) * (1 - ease((f - .54) / .3)), c = ctx;
      if (f < .53) scene(t, { cam: { x: a.x + (x - a.x) * u, y: a.y + (y + 22 - a.y) * u, z: a.z * (3.4 / a.z) ** u } });
      else { const z = z1 * (1 + 1.7 * (1 - ease((f - .53) / .47))); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = P().fog; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.scale(z, z); drawFog(c, 0, 0, 0, (W + H) / z); blit(map); stir(t, z, 0, 0); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = w; const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, '#fff6d8'); g.addColorStop(.5, '#ffc766'); g.addColorStop(1, '#d9702f'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      f < .36 ? cap('They put down everything they were carrying') : f < .6 ? cap('') : cap('The Hearth Age', 'big', 'One fire, and everyone around it');
    }, () => { enter(G, true); save(); });
  } });
}
function fresh() { try { localStorage.removeItem(KEY); } catch { } G = null; shut(1); start(); }
// Behind the title: one country, living through every age in turn
let SHOW = null;
function showcase(clan, seed, at) {
  G = newGame(seed, clan, null); theme(); size(); map = null; dirty = true; const C = G.cells, R = seeded('show' + seed); for (const k in C) { const c = C[k]; c.seen = kd(k, '0,0') < 8 ? 1 : 0; delete c.site; }
  const plan = ['town', 'g', 'g', 'm', 't', 'l'], near = Object.keys(C).filter(k => typeof C[k].own !== 'number').sort((a, b) => kd(a, '0,0') - kd(b, '0,0') || hash(a) - hash(b)); near.forEach(k => { const c = C[k], d = kd(k, '0,0'); if (!d || d > 4 || R() < [0, 0, .1, .4, .75][d]) return; c.own = 'p'; if (c.t === 'water' || c.t === 'mtn' && R() < .5) return; if (c.b) return; const nb = nbs(k).map(n => C[n] && C[n].b).filter(b => b && b !== 'seat' && b !== 'town'); c.b = d === 1 ? plan[(R() * 6) | 0] : nb.length && R() < .5 ? nb[0] : ['g', 'g', 'm', 't', 'w', 'l'][R() * 6 | 0]; c.tier = 1 + (R() * 3 | 0); c.who = 'Mira'; });
  const way = {}; for (const k of near) if (C[k].b && kd(k, '0,0') < 4) { const n = nbs(k).filter(n => C[n] && C[n].b && kd(n, '0,0') < kd(k, '0,0'))[0]; if (n) way[EK(k, n)] = 4; } G.trail = {}; G.road = way; G.stage = 2; G.bands = []; G.rivals.forEach(r => { r.met = 1; r.route = null; });
  if (SHOW) for (const id in SHOW.L) forget(SHOW.L[id].m);
  SHOW = { at, i: 0, L: {}, t0: 0, wave: 0, next: null };
}
function scenery(a) { const id = a; if (SHOW.L[id]) return SHOW.L[id]; const M = { ...G, age: a, trail: a ? {} : G.road, road: a ? G.road : {}, turn: a ? G.turn : 1 }, m = bake(M, W < 700 ? 1.3 : 1.6, true, null, true); m.folk = peopleOf(M, m.live); return SHOW.L[id] = { M, m }; }
function living(t) {
  if (!SHOW) return; const s = SHOW; s.t0 = s.t0 || t; const now = scenery(s.at), c = ctx, wide = W > 820, z = (wide ? Math.max(1.12, W / 1150) : .92) * (1 + (still ? 0 : Math.sin(t / 17000) * .05)), x = (wide ? -W * .2 : 0) / z + (still ? 0 : Math.sin(t / 13000) * 26), y = (wide ? 0 : H * .2) / z + (still ? 0 : Math.cos(t / 15000) * 16);
  if (!still && !s.next && t - s.t0 > 13000) { s.next = scenery((s.at + 1) % AGES.length); s.wave = 0; }
  const one = ({ M, m }) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = palOf(M.age).fog; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y); drawFog(c, M.age, x, y, (W + H) / z); blit(m); const V = view(z, x, y); stir(t, z, x, y, M, m); FX.ground(c, M, m, t, V); FX.air(c, M, m, t, V, W, H, dpr); };
  one(now); if (s.next) { s.wave = s.wave || t; const u = (t - s.wave) / 3400, X = W / 2 - x * z, Y = H / 2 - y * z, D = Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y)) * 1.08, r = D * Math.max(0, u) ** 1.8; c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); c.arc(X, Y, r, 0, TAU); c.clip(); one(s.next); c.restore(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'lighter'; FX.put(c, FX.halo('#ffcf7a'), X, Y, r * 2 / .955); c.globalAlpha = Math.max(0, 1 - u * 2); FX.put(c, FX.glow('#ffe2a0'), X, Y, 420 * z * (.4 + u)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (u >= 1) { s.at = (s.at + 1) % 4; s.next = null; s.t0 = t; } }
}
function start() {
  const sv = load(), R = () => Math.random() * 1e6 | 0; let clan = CLANS[R() % CLANS.length], seed = R();
  $('start').hidden = false; $('hud').hidden = true; FX.clear(); const demo = () => showcase(clan, seed, sv && !sv.walk ? sv.age : 0);
  demo(); const draw = () => {
    $('startBox').innerHTML = `${sv ? `<button class="go hero" id="cont">${ic('sun')}<span>Continue ${sv.clan}<small>${sv.walk ? 'Nomadic Age' : AGES[sv.age].name}</small></span></button>` : ''}<div class="row"><button class="${sv ? 'plain' : 'go hero'}" id="beg">${sv ? '' : ic('way')}<span>Set out as ${clan}</span></button><button class="plain" id="roll">Another family</button></div><div class="lab">Difficulty for a new family</div>${difRow()}<p id="difx">${DIFF[DIF].x}</p>${sv ? '<p>Starting a new family replaces the saved one.</p>' : ''}`;
    $('startBox').querySelectorAll('[data-dif]').forEach(b => b.onclick = () => { DIF = +b.dataset.dif; try { localStorage.setItem('everwider-dif', DIF); } catch { } draw(); $('startBox').querySelector('[aria-checked=true]').focus(); });
    $('roll').onclick = () => { clan = CLANS[(CLANS.indexOf(clan) + 1) % CLANS.length]; seed = R(); demo(); draw(); };
    $('beg').onclick = () => setOut({ seed, clan, f: null, dif: DIF, picks: [], at: null }); if (sv) $('cont').onclick = () => sv.walk ? setOut(sv.walk) : enter(sv);
  }; draw();
}
window.EW = { get G() { return G; }, enter, turning, finale, refresh, set cam(v) { cam = v; }, set long(v) { long = v; }, set arms(v) { arms = v; }, regionCard };
try { const d = +localStorage.getItem('everwider-dif'); if (DIFF[d]) DIF = d; } catch { }
SFX.buttons(); $('end').dataset.hush = ''; $('skip').dataset.hush = '';
SFX.watch(() => { const w = !$('walk').hidden; if (!G || !G.cells) return { walk: w }; const at = k => G.cells[k] && G.cells[k].seen; return { age: w ? 0 : G.age, walk: w, winter: isWinter(G), zoom: cam.z, quiet: !!cine && !w, war: $('start').hidden && G.bands.some(b => at(K(b.q, b.r))), coast: !w && disc(pixHex(cam.x, cam.y), 3).some(k => at(k) && G.cells[k].t === 'water') }; });
size(); start(); SFX.play('title'); requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; });
}
