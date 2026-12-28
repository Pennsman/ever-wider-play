// Ever Wider: world generation, turn rules and the condensing of one age into the next.
// No DOM in here, so a whole game can be simulated from Node (see sim.js).

const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const K = (q, r) => q + ',' + r;
const UK = k => k.split(',').map(Number);
const dist = (a, b, c = 0, d = 0) => (Math.abs(a - c) + Math.abs(b - d) + Math.abs(a + b - c - d)) / 2;
const kd = (a, b) => { const [q, r] = UK(a), [s, t] = UK(b); return dist(q, r, s, t); };
const nbs = k => { const [q, r] = UK(k); return DIRS.map(d => K(q + d[0], r + d[1])); };
const EK = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const HX = (q, r) => Math.sqrt(3) * (q + r / 2), HY = (q, r) => 1.5 * r;

// ---- Seven into one ----
// Seven child hexes (a centre and its ring) tile the plane as a larger, slightly turned hex grid.
const kidsOf = (P, Q) => { const q = 2 * P - Q, r = P + 3 * Q; return [K(q, r), ...DIRS.map(d => K(q + d[0], r + d[1]))]; };
const parentOf = k => {
  const [q, r] = UK(k);
  for (const d of [[0, 0], ...DIRS]) {
    const a = q - d[0], b = r - d[1];
    if ((3 * a + b) % 7 === 0 && (2 * b - a) % 7 === 0) return K((3 * a + b) / 7, (2 * b - a) / 7);
  }
};

function rnd(G) { // mulberry32, state kept in the save
  let t = G.rs = (G.rs + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
const shuffle = (G, a) => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.floor(rnd(G) * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
function noise(x, y, s) {
  const h = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = t => t * t * (3 - 2 * t);
  const a = h(X, Y), b = h(X + 1, Y), c = h(X, Y + 1), d = h(X + 1, Y + 1);
  return a + (b - a) * f(u) + (c - a) * f(v) + (a - b - c + d) * f(u) * f(v);
}
const fbm = (x, y, s) => (noise(x, y, s) * 4 + noise(x * 2, y * 2, s + 7) * 2 + noise(x * 4, y * 4, s + 13)) / 7;

const sc = G => AGES[G.age].scale, cs = G => AGES[G.age].cost;
const cellsOf = G => Object.values(G.cells);
const at = (G, k) => G.cells[k];
const mine = G => cellsOf(G).filter(c => c.own === 'p');
const mod = (G, k) => (G.mods[k] || 0) + (G.perm[k] || 0) + (G.pm && G.pm[k] || 0); // this age, for good, and from finished projects
const tally = (G, f, n = 1) => { G.tally[f] += n; };
const log = (G, x) => { G.log.push({ a: G.age, t: G.turn, x }); if (G.log.length > 320) G.log.splice(0, 20); };
const say = (G, x, f) => { G.toasts.push({ x, f }); };
const rivalName = (G, r) => AGES[G.age].rival(r.name);
const Cap = s => s[0].toUpperCase() + s.slice(1);
const rival = (G, id) => G.rivals.find(r => r.id === id);

const has1 = (G, id) => G.gift === id; // the gift carried out of the Nomadic Age (tale.js)
function newGame(seed, clan, founder, tale, dif = 2) {
  const G = {
    v: 1, dif, seed, rs: seed | 0, clan, age: 0, turn: 1, cells: {}, trail: {}, road: {}, res: { food: 12, goods: 10, lore: 0 },
    parties: [], rivals: [], bands: [], units: [], lost: [], mods: {}, perm: {}, tally: { g: 0, m: 0, t: 0, w: 0, l: 0 }, lvl: { g: 0, m: 0, t: 0, w: 0, l: 0 }, trad: { g: 0, m: 0, t: 0, w: 0, l: 0 },
    chars: [], taken: [], ageCards: [], used: [], free: { claim: 0, build: 0 }, log: [], hist: [], queue: [], toasts: [], roadName: null, sworn: [], heroes: [], stage: 0, uid: 1, done: [],
    corps: {}, built: 0, held0: 1, trialDone: 0, over: null, roads: [], names: [],
  };
  G.heroes = shuffle(G, NAMES);
  G.names = shuffle(G, FOLK); G.test = Math.floor(rnd(G) * TRIALS[0].length);
  if (tale) { G.gift = tale.gift; G.home = tale.home; G.valley = tale.valley; G.song = tale.song; G.heroes = G.heroes.filter(n => !tale.names.includes(n)); const g = giftOf(G); if (g.perm) Object.assign(G.perm, g.perm); if (g.id === 'stars') G.farSeen = 1; }
  makeWorld(G, {});
  const F = FOUNDERS[founder ?? Math.abs(seed) % 4];
  G.founder = F.name;
  if (founder !== null && founder !== undefined) { tally(G, F.f, 2); apply(G, F.eff.mv ? { perm: { mv: 1 } } : F.eff); } // only for walks begun when this was a choice
  if (tale) { tally(G, giftOf(G).f, 1); tale.eff.forEach(([e, f, name]) => apply(G, e, f, { name })); G.held0 = mine(G).length; if (tale.gift === 'ghosts') G.queue.push({ type: 'cards' }); G.toasts = []; }
  log(G, `The ${clan} family lit a fire and stayed. ${F.name} chose the spot.`);
  return G;
}

// Builds the current age's map. `core` holds cells condensed from the last age; everything else is new land.
function makeWorld(G, core, oldRivals = []) {
  const A = AGES[G.age], R = A.R;
  for (let tries = 0; ; tries++) {
    const s = (G.seed ^ (G.age * 7919 + tries * 104729)) & 0xffffff, fq = [.34, .3, .25, .23, .24, .3][G.age];
    const cells = {}, fresh = [];
    for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) {
      const k = K(q, r);
      if (core[k]) { cells[k] = core[k]; continue; }
      const d = dist(q, r), g = { s, fq };
      const c = cells[k] = { q, r, t: 'grass', seen: 0, own: null };
      fresh.push([noiseE(G, g, q, r) - (G.age > 2 && d > R - 1 ? .06 : 0), noiseM(g, q, r), c]);
    }
    fresh.sort((a, b) => a[0] - b[0]);
    const n = fresh.length, w = Math.floor(n * A.water), mt = Math.floor(n * (1 - .075)), hl = Math.floor(n * (1 - .2));
    const wet = fresh.map(f => f[1]).sort((a, b) => a - b), hi = wet[Math.floor(n * .62)], lo = wet[Math.floor(n * .17)], E = i => fresh[Math.min(n - 1, i)][0];
    G.gen = { s, fq, w: E(w), sw: E(Math.floor(w + n * .07)), hl: E(hl), mt: E(mt), hi, lo };
    for (const k in core) cells[k] = core[k]; // whatever was seen beyond the old frontier
    fresh.forEach(([e, m, c], i) => {
      c.t = i < w ? 'water' : i >= mt ? 'mtn' : i >= hl ? 'hill' : m > hi ? (i < w + n * .07 ? 'marsh' : 'forest') : m < lo && G.age ? 'dry' : 'grass';
      if (G.age > 1 && c.t !== 'water' && Math.abs(c.r) >= R - (G.age > 2 ? 1 : 0) - (m > hi ? 1 : 0)) c.t = 'snow';
    });
    G.cells = cells; G.R = R;
    const seat = cells['0,0'];
    if (!G.age) { seat.t = 'grass'; valley(G, cells); }
    seat.own = 'p'; seat.b = 'seat'; seat.tier = 1; seat.seen = 1;

    const walk = walkable(G); if (!G.age && Object.keys(walk).length < 300) continue;

    // Neighbours. Survivors of the last age keep their name, their direction and their memory, and the nearest stay nearest.
    const rings = [[], []], more = oldRivals.filter(o => o.target).length;
    oldRivals.slice().sort((a, b) => kd(a.seat, '0,0') - kd(b.seat, '0,0')).forEach(o => { const [q, r] = UK(o.seat); rings[rings[0].length < A.near ? 0 : 1].push([Math.atan2(HY(q, r), HX(q, r)), o]); });
    ringOut(G, rings[0], A.near); ringOut(G, rings[1], A.folk + more - A.near);
    G.rivals = []; seatFolk(G, rings[0].slice(0, A.near), HOME[G.age], walk); seatFolk(G, rings[1].slice(0, A.folk + more - A.near), HOME[G.age] + 5, walk);
    if (G.rivals.length < A.folk - 1 && tries < 12) continue;

    // Things to find
    const M = shuffle(G, SITES.filter(x => x.a === G.age && x.m));
    placeFinds(G, walk, shuffle(G, SITES.filter(x => x.a === G.age && !x.far && !x.m)).slice(0, 16), M, A.sites, G.age ? 3 : 1);
    G.told = SITES.map((x, i) => i).filter(i => SITES[i].a === G.age && SITES[i].m && !M.includes(SITES[i])); // stories already on this map
    break;
  }
  placeCamps(G);
  if (!G.age) {
    reveal(G, 0, 0, 2);
    [0, 1].forEach(() => addParty(G, 'way'));
  }
}

// Which land can be walked to from home?
function walkable(G) {
  const C = G.cells, walk = { '0,0': 1 }, st = ['0,0'];
  while (st.length) for (const k of nbs(st.pop())) if (C[k] && !walk[k] && (C[k].t !== 'water' || G.age)) { walk[k] = 1; st.push(k); }
  return walk;
}
const HOME = [5, 6, 7, 7, 7, 7]; // the closest a neighbour starts
function ringOut(G, slots, n) { // directions for neighbours nobody has met yet, well apart from the others in their ring
  for (let g = 0; slots.length < n && g < 200; g++) {
    const a = (rnd(G) * 2 - 1) * Math.PI;
    if (slots.every(s => Math.abs(Math.atan2(Math.sin(a - s[0]), Math.cos(a - s[0]))) > (g < 120 ? .9 : .5))) slots.push([a, null]);
  }
}
function seatFolk(G, slots, far, walk) { // slots: [direction, who they were in the last age]
  const cells = G.cells, rivals = G.rivals, fresh = [];
  for (const [a, o] of slots) {
    let best, bv = 1e9;
    for (const c of Object.values(cells)) {
      const k = K(c.q, c.r), d = dist(c.q, c.r);
      if (d < far || d > G.R - 1 || c.t === 'water' || c.t === 'mtn' || c.own || c.seen || !walk[k]) continue;
      if (rivals.some(v => kd(v.seat, k) < 5)) continue;
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(HY(c.q, c.r), HX(c.q, c.r)) - a), Math.cos(Math.atan2(HY(c.q, c.r), HX(c.q, c.r)) - a)));
      const v = o && o.target ? kd(o.target, k) : da * 4 + Math.abs(d - far - 1) * .4;
      if (v < bv) { bv = v; best = c; }
    }
    if (!best) { if (o && o.L) o.L.st = 'camp'; continue; }
    const rel = o && o.size || 1, r = {
      id: G.uid++, name: o ? o.name : G.names.pop() || 'Aru', col: o ? o.col : FCOL[(rivals.length * 3 + G.age * 2 + 1) % FCOL.length], seat: K(best.q, best.r),
      mood: o ? Math.max(-5, Math.min(3, Math.round(o.mood * .6))) : 0, str: [5, 13, 30, 66, 128, 235][G.age] * (.8 + rnd(G) * .45) * Math.max(.85, Math.min(1.3, .8 + .2 * rel)) * difOf(G).str, start: Math.round([1, 5, 8, 11, 13, 15][G.age] * Math.max(.6, Math.min(1.7, rel))), met: 0, route: null, alive: 1, raided: 0,
      fam: pick(G, CK), mem: o ? o.mem : null,
    };
    if (!o) for (let i = 0; i < FCOL.length && rivals.some(v => v.col === r.col); i++) r.col = FCOL[(FCOL.indexOf(r.col) + 1) % FCOL.length];
    best.own = r.id; best.b = 'town'; best.tier = Math.min(2, 1 + (G.age > 1)); best.rseat = 1;
    rivals.push(r); fresh.push(r);
  }
  for (let i = 0; i < 14; i++) fresh.forEach(r => { if (i < r.start) expand(G, r, 1); });
}
function placeFinds(G, walk, T, M, left, min) { // named places first, then small stories, then things simply lying about
  const spots = [], some = Math.round(left * .6);
  for (const c of shuffle(G, cellsOf(G).filter(c => !c.own && !c.seen && !c.site && walk[K(c.q, c.r)] && c.t !== 'water' && dist(c.q, c.r) > min && dist(c.q, c.r) < G.R))) {
    if (spots.length >= left) break;
    const k = K(c.q, c.r); if (spots.some(s => kd(s, k) < 2)) continue;
    if (T.length && (T[T.length - 1].i !== 'den' || dist(c.q, c.r) > 4)) c.site = { s: SITES.indexOf(T.pop()) };
    else if (M.length && spots.length < some) c.site = { s: SITES.indexOf(M.pop()) }; // the rest of the stories wait beyond the frontier
    else c.site = { c: pick(G, ['food', 'goods', 'lore']) };
    spots.push(k);
  }
}
// A game saved when the world was smaller gets the new land, neighbours and finds, past everything it already had.
function widen(G) {
  const A = AGES[G.age], R0 = G.R; if (G.over || !(R0 < A.R)) return false;
  genOf(G); G.R = A.R; const ring = [];
  for (const k of disc('0,0', G.R)) {
    const [q, r] = UK(k); let c = at(G, k); if (!c) c = G.cells[k] = { q, r, t: terrainAt(G, q, r), seen: 0, own: null }; else if (!c.seen && !c.own && c.t === 'snow') c.t = terrainAt(G, q, r);
    if (dist(q, r) <= R0) ring.push([c, c.seen, c.own]);
  }
  const who = [...G.rivals, ...G.sworn, ...G.hist.flatMap(h => h.rivals || [])].map(r => r.name); G.names.unshift(...FOLK.filter(n => !G.names.includes(n) && !who.includes(n)));
  ring.forEach(([c]) => { c.seen = 1; c.own = c.own || -1; }); // nothing new appears inside the old frontier
  const walk = walkable(G), old = new Set(cellsOf(G).map(c => c.site && c.site.s)), named1 = cellsOf(G).filter(c => c.mark).map(c => c.mark.n), told = G.told = G.told || [];
  if (G.rivals.length < A.folk) { const slots = []; ringOut(G, slots, A.folk - G.rivals.length); seatFolk(G, slots, R0 + 1, walk); }
  const M = shuffle(G, SITES.filter((x, i) => x.a === G.age && x.m && !told.includes(i) && !old.has(i))), T = shuffle(G, SITES.filter((x, i) => x.a === G.age && !x.m && !x.far && !old.has(i) && !named1.some(n => n.endsWith(x.n.replace('{who}', '').trim())))).slice(0, 7);
  placeFinds(G, walk, T, M, Math.round(A.sites * .6), R0); SITES.forEach((x, i) => { if (x.a === G.age && x.m && !M.includes(x) && !told.includes(i)) told.push(i); });
  ring.forEach(([c, s, o]) => { c.seen = s; c.own = o; }); const near = nearLand(G); G.parties.forEach(p => { if (p.way && !isFar(G, K(p.q, p.r), near)) delete p.way; }); return true;
}

function settleSpan(G) {
  if (G.done || G.over) return false; G.done = []; G.trialDone = 0; G.ready = 0; G.len = Math.max(SPAN, G.turn + 5); G.queue = G.queue.filter(q => q.type !== 'ready'); if (G.pend && G.pend.type === 'ready') G.pend = null; return true;
}

// The first home is always kind: some meadow, some trees, water close by, no cliffs at the door.
function valley(G, cells) {
  const near = d => Object.values(cells).filter(c => dist(c.q, c.r) === d), one = shuffle(G, near(1)), two = shuffle(G, near(2));
  [...one, ...two].forEach(c => { if (c.t === 'mtn') c.t = rnd(G) < .5 ? 'forest' : 'hill'; });
  const want = (list, t, n) => { for (const c of list) if (c.t !== 'water' && c.t !== 'forest' && list.filter(x => x.t === t).length < n) c.t = t; };
  one.forEach((c, i) => { if (c.t === 'water' && i % 2) c.t = 'grass'; });
  one.slice(0, 3).forEach(c => c.t = 'grass'); if (!one.some(c => c.t === 'forest')) one[3].t = 'forest'; if (!one.some(c => c.t === 'hill')) one[4].t = 'hill';
  if (![...one, ...two].some(c => c.t === 'water')) { const w = two[0]; w.t = 'water'; nbs(K(w.q, w.r)).forEach(k => { if (cells[k] && dist(cells[k].q, cells[k].r) >= 2) cells[k].t = 'water'; }); }
  want(two, 'grass', 4);
  const set = new Set(); for (const t in G.home || {}) { // the valley the walk ended in
    const deep = t === 'water' || t === 'mtn', o = shuffle(G, two).concat(deep ? [] : shuffle(G, one).slice(0, 3)).filter(c => c.t !== t && !set.has(c)); o.slice(0, Math.max(0, G.home[t] - [...one, ...two].filter(c => c.t === t).length)).forEach(c => { c.t = t; }); [...one, ...two].forEach(c => { if (c.t === t) set.add(c); });
  }
}

function hero(G) { const h = G.heroes.shift(); G.heroes.push(h); return h; }
const roomBy = (G, k) => [k, ...nbs(k)].find(x => at(G, x) && at(G, x).t !== 'water' && (!at(G, x).own || at(G, x).own === 'p') && !G.parties.some(p => K(p.q, p.r) === x) && !(G.raising || []).some(u => u.k === x)) || k;
function addParty(G, kind, k = '0,0', name, u) {
  const [q, r] = UK(roomBy(G, k)), p = { id: G.uid++, kind, q, r, hp: 3, name: name || hero(G), steps: 0 }; if (u !== undefined && u !== null) { p.u = u; } if (has1(G, 'whole')) p.tough = 1; p.hp = maxHp(p);
  p.mv = maxMv(G, p); G.parties.push(p); reveal(G, q, r, 1); return p;
}
// Speed: what an age teaches is forgotten when it ends. What a project adds lasts as long as the project stands. A unit's own horses come on top.
const haste = (G, k) => (G.mods[k] || 0) + (G.pm && G.pm[k] || 0), swift = (G, p) => haste(G, 'mv') + (p.kind === 'war' ? haste(G, 'wmv') : 0);
function quicken(G, f) { const was = G.parties.map(p => [p, maxMv(G, p)]); f(); for (const [p, m] of was) if (G.parties.includes(p)) p.mv += Math.max(0, maxMv(G, p) - m); }
const maxMv = (G, p) => 3 + swift(G, p) - (p.kind === 'war' ? 1 : 0) + (G.age > 2 ? 1 : 0) - (p.way ? 1 : 0) + (skill(p).mv || 0);
const might = G => Math.round(mod(G, 'might') + G.lvl.w * 2 * sc(G) + mine(G).reduce((s, c) => s + cellY(G, c)[3], 0));
// Unique units. p.u is the discovery that taught them; the one from the age before still serves, with half its extra strength.
const skill = p => p.u === undefined ? {} : CARDS[p.u].p, maxHp = p => 3 + (skill(p).hp || 0) + (p.tough || 0) + (p.drill || 0);
const CSTR = [1, 1.05, 1.12, 1.2], corpsStr = (G, u) => u === undefined || u === null ? 1 : 1 + (CSTR[CARDS[u].r] - 1) * (CARDS[u].a === G.age ? 1 : .5);
const corpsNow = G => { const c = G.corps || (G.corps = {}), o = []; for (const a of [G.age - 1, G.age]) if (c[a] !== undefined) o.push(c[a]); return o; }; // who can be mustered besides the ordinary warband
const has = (c, f) => c.b === f || !!c.pair && c.pair.includes(f);
function need(G, q) { // how far along one requirement is
  if (q.m) return Math.min(q.n, metric(G, q.m)); let n = 0;
  for (const c of mine(G)) {
    if (q.b && !has(c, q.b) || q.t && !q.t.includes(c.t) || q.rank && c.tier < q.rank || q.mark && !c.mark) continue;
    if (q.by) { const k = K(c.q, c.r), N = nbs(k).map(x => at(G, x)).filter(Boolean);
      if (!(q.by === 'path' ? hasPath(G, k) : q.by === 'water' ? c.t === 'water' || N.some(x => x.t === 'water') : q.by === 'mark' ? c.mark || N.some(x => x.mark && x.seen) : N.some(x => x.own === 'p' && has(x, q.by)) || q.b !== q.by && !!c.pair && c.pair.includes(q.by))) continue; }
    n++;
  }
  return Math.min(q.n || 1, n);
}
const corpsReady = (G, u) => CARDS[u].q.every(([, q]) => need(G, q) >= (q.n || 1));
const corpsList = G => CARDS.map((c, i) => i).filter(i => CARDS[i].u && CARDS[i].a === G.age);
function corpsCheck(G) { // say so once when a new unit comes within reach
  if (!G.age || corpsNow(G).some(u => CARDS[u].a === G.age)) return; const s = G.corpsTold = G.corpsTold || [], n = corpsList(G).filter(i => !s.includes(i) && corpsReady(G, i)); if (!n.length) return;
  s.push(...n); say(G, `Within reach, at a coming discovery: ${n.map(i => CARDS[i].n).join(', ')}`, CARDS[n[0]].f);
}
// Everything that helps this party in a fight on space k. how: band, land, unit, site, or guard when defending.
function edges(G, p, k, how) {
  const c = at(G, k), T = terName(G.age, c.t).toLowerCase(), o = [], P = skill(p), add = (v, x) => { if (v) o.push([v, x]); };
  add(Math.min(.75, mod(G, '#' + c.t)), `${T} training`); add(P.t && P.t[c.t], T);
  if (P.coast && c.t !== 'water' && nbs(k).some(n => at(G, n) && at(G, n).t === 'water')) add(P.coast, 'by the water');
  if (how === 'guard') { add(P.d, 'defending'); for (const f in P.db || {}) if (has(c, f)) add(P.db[f], AGES[G.age].b[f].toLowerCase()); }
  if (c.own === 'p') add(P.own, 'your own land'); if (P.far && isFar(G, k)) add(P.far, 'faraway lands');
  if (has1(G, 'storm') && how !== 'guard') add(.25, 'the storm in you');
  if (how === 'band') add(P.band, 'against raiders'); if (how === 'guard') add(P.band, 'against raiders'); if (how === 'unit') add(P.unit, 'against travellers');
  if (how === 'land') { if (c.rseat) add(P.seat, 'against seats'); else if (c.b === 'w') add(P.fort, 'against forts'); }
  return o;
}
const force = (G, p, k, how) => (p.kind === 'war' ? (4 * Math.sqrt(sc(G)) + might(G) * .5) * corpsStr(G, p.u) + mod(G, 'wstr') : 2 * sc(G) + might(G) * .25) * (k ? 1 + edges(G, p, k, how).reduce((s, e) => s + e[0], 0) : 1);
const winP = (a, d) => 1 / (1 + (d / Math.max(.1, a)) ** 2.4);

function reveal(G, q, r, rad) {
  let n = 0; ensure(G, q, r, rad + 1);
  for (let a = -rad; a <= rad; a++) for (let b = Math.max(-rad, -a - rad); b <= Math.min(rad, -a + rad); b++) {
    const c = at(G, K(q + a, r + b)); if (!c) continue;
    if (!c.seen) { c.seen = 1; n++; }
    if (typeof c.own === 'number') { const v = rival(G, c.own); if (v && !v.met) meet(G, v, K(c.q, c.r)); }
  }
  return n;
}
const sightOf = (G, p) => 1 + mod(G, 'sight') + (['hill', 'mtn'].includes(at(G, K(p.q, p.r)).t) ? 1 : 0) + (G.age > 2 && at(G, K(p.q, p.r)).t === 'water' ? 1 : 0);

// ---- Yields ----
const hasPath = (G, k) => nbs(k).some(n => G.road[EK(k, n)] || (G.trail[EK(k, n)] || 0) >= 2);
// Water with land beside it is coast; the rest is high seas. Players only go by the land they know of (all = 1 asks the map itself).
const coastal = (G, k, all) => nbs(k).some(n => { const e = at(G, n); return e && e.t !== 'water' && (all || e.seen); });
const isSea = (G, c, all) => c.t === 'water' && c.q !== undefined && !coastal(G, K(c.q, c.r), all);
const groundName = (G, c) => c.t === 'water' ? SEAS(G.age)[isSea(G, c) ? 1 : 0] : terName(G.age, c.t);
const terY = (G, c, all) => isSea(G, c, all) ? [1, 1, 0] : TERR[c.t].y;
const isDock = c => c.b === 't' && c.t === 'water';
// A dock works every building beside it: that building's kind of yield, 1 for each rank of either beyond the first of the two
const worked = (G, c) => c.q === undefined ? [] : nbs(K(c.q, c.r)).map(k => at(G, k)).filter(n => n && n.b && n.own === c.own && !isDock(n));
const brings = b => b === 't' ? [1, 2] : [MAIN[b] ?? 1]; // which yields a building hands to a dock: trade deals in two
function dockY(G, c, tier) { const y = [0, 0, 0, 0]; for (const n of worked(G, c)) for (const j of brings(n.b)) y[j] += (n.tier || 1) + tier - 1; return y; }
function dockAdds(G, c, f) { // what docks next door would gain if f went up a rank here: [food, goods, lore, might]
  const y = [0, 0, 0, 0]; if (c.t !== 'water') for (const k of nbs(K(c.q, c.r))) { const n = at(G, k); if (n && isDock(n) && n.own === c.own) for (const j of brings(f)) y[j] += c.b ? 1 : n.tier; } return y;
}
function fit(G, c, f) { // reasons a building belongs here
  const k = K(c.q, c.r), N = nbs(k).map(x => at(G, x)).filter(Boolean), o = [];
  const wat = N.some(n => n.t === 'water');
  if (f === 'g') { if (['grass', 'marsh'].includes(c.t)) o.push('good soil'); if (wat) o.push('near water'); }
  if (f === 'm') { if (['hill', 'forest', 'mtn'].includes(c.t)) o.push('raw material here'); if (N.some(n => n.own === 'p' && n.b === 'm')) o.push('beside other makers'); }
  if (f === 't' && c.t !== 'water') { if (wat || c.t === 'water') o.push('on the water'); if (hasPath(G, k)) o.push('on a worn path'); }
  if (f === 'w') { if (['hill', 'mtn'].includes(c.t)) o.push('high ground'); if (N.some(n => typeof n.own === 'number')) o.push('on the border'); }
  if (f === 'l') { if (c.mark || N.some(n => n.mark && n.seen)) o.push('near a named place'); if (N.some(n => n.t === 'mtn')) o.push('under a mountain'); }
  if (has1(G, 'river') && (wat || c.t === 'water')) o.push('the river’s bargain');
  if (has1(G, 'many') && N.some(n => n.own === 'p' && n.b === f)) o.push('many hands');
  return o;
}
function bY(G, c, f, tier) { // yield of a building alone: [food, goods, lore, might]
  const y = [0, 0, 0, 0], extra = fit(G, c, f).length + mod(G, f + 'Y') + G.trad[f], s = rankAdds(G.age, f) * tier;
  if (f === 'g') y[0] = s + 1 + extra;
  if (f === 'm') y[1] = s + extra;
  if (f === 't') { if (c.t === 'water') { dockY(G, c, tier).forEach((v, i) => y[i] = v); y[1] += extra; } else { y[1] = Math.ceil(RANKUP[G.age] / 2) * tier + extra; y[2] = Math.floor(RANKUP[G.age] / 2) * tier; } }
  if (f === 'w') y[3] = s + 1 + extra;
  if (f === 'l') y[2] = s + extra;
  if (f === 'town') for (let i = 0; i < 4; i++) y[i] = tier + 1 + (G.age > 1 ? 1 : 0);
  if (f === 'seat') { y[0] = SEAT[0] + G.stage * 2 + G.age * 3; y[1] = SEAT[1] + G.stage + G.age * 2; y[2] = SEAT[2] + G.stage + G.age; y[3] = 1 + G.stage + G.age * 2; }
  if (MAIN[f] !== undefined && tier) for (let j = 0; j < 4; j++) y[j] += mod(G, f + '>' + j); // what finished projects add
  if (tier === 3 && has1(G, 'master') && MAIN[f] !== undefined) y[MAIN[f]] += 3;
  return y;
}
const MAIN = { g: 0, m: 1, t: 1, w: 3, l: 2 };
function cellY(G, c) {
  const y = [...terY(G, c), 0]; y[0] -= 1; for (let j = 0; j < 4; j++) y[j] += mod(G, '@' + c.t + '>' + j);
  if (c.b) bY(G, c, c.b, c.tier).forEach((v, i) => y[i] += v);
  if (c.pair) for (const f of c.pair) y[MAIN[f]] += 2;
  if (c.whole) y[c.b && MAIN[c.b] !== undefined ? MAIN[c.b] : 0] += 2;
  if (c.proj && working(G, c)) projY(G, c.proj.i).forEach((v, i) => y[i] += v); if (c.relic && c.own === 'p') projY(G, c.relic.i).forEach((v, i) => y[i] += v);
  if (c.mark) y[2] += c.mark.lv + (has1(G, 'names') ? 2 : 0) + mod(G, 'markY');
  if (G.gift) {
    if (has1(G, 'herd') && !c.b && OPEN.includes(c.t)) y[0]++;
    if (has1(G, 'frost') && ['marsh', 'mtn', 'snow'].includes(c.t)) y[0]++;
    if (has1(G, 'stone') && HIGH.includes(c.t)) y[1]++;
  }
  return y;
}
const routePay = (G, r) => r.route ? Math.round(2 + r.route.len / 3 + mod(G, 'route') + G.lvl.t * (1 + G.age * .5) + (r.route.road ? 1 : 0) + G.age * 2) : 0;
const regionsOf = l => new Set(l.map(c => parentOf(K(c.q, c.r)))).size;
const upkeep = G => ({ units: G.parties.length, regions: regionsOf(mine(G)) }); // every unit eats 1 food and uses 1 goods a turn, every region you live in takes 1 lore to hold together
function income(G) {
  const y = [0, 0, 0, 0]; let trade = 0;
  for (const c of mine(G)) { const v = cellY(G, c); v.forEach((x, i) => y[i] += x); if (c.b === 't') trade += bY(G, c, 't', c.tier)[1]; }
  for (const r of G.rivals) if (r.alive && r.route) { const p = routePay(G, r); y[1] += p; y[2] += 1 + G.age; trade += p; }
  if (has1(G, 'roots')) { const n = metric(G, 'whole') * wholePay(G); y[0] += n; y[1] += n; }
  const u = upkeep(G); y[0] -= u.units; y[1] -= u.units; y[2] -= u.regions;
  return { food: y[0], goods: y[1], lore: y[2], trade };
}
const wholePay = G => Math.round(3 * sc(G));
const winterCost = G => isWinter(G) && !has1(G, 'frost') && !mod(G, 'larder') ? Math.round(mine(G).length * (mod(G, 'winter') ? .4 : .8)) : 0;
const isWinter = G => G.age === 0 && G.turn % 4 === 0;

// ---- Costs ----
const pct = v => Math.max(.35, 1 + v / 100);
const claimCost = G => Math.round((5 + CROWD * Math.max(0, mine(G).length - G.held0)) * cs(G) * pct(mod(G, 'claim') - 6 * G.lvl.g));
const NEWB = [1, 1.35, 1.8, 2.3, 2.8, 3.4], newCost = (a, n) => (7 + .7 * n) * NEWB[a], rankAdds = (a, f) => f === 'w' ? FORT[a] : RANKUP[a], upCost = (G, c) => PAYBACK * (isDock(c) ? Math.max(2, worked(G, c).length) : rankAdds(G.age, c.b)); // a new building gets dearer with each one you add. A higher rank never does
const buildCost = (G, c, f) => Math.round((c.b ? upCost(G, c) * (has1(G, 'kiln') ? .6 : 1) : newCost(G.age, G.built)) * pct(mod(G, 'build') - 6 * G.lvl.m));
const recruitCost = (G, kind, u) => Math.round((kind === 'war' ? 11 : 9) * (u === undefined || u === null ? 1 : 1 + .1 * CARDS[u].r) * cs(G) * (1 + .3 * Math.max(0, G.parties.length + (G.raising || []).length - 2)) * pct(mod(G, 'crew') + (kind === 'war' ? mod(G, 'war') : 0)));
const loreNeed = G => Math.round((10 + 6 * G.ageCards.length) * cs(G) * pct(-6 * G.lvl.l - (has1(G, 'dream') ? 10 : 0) + mod(G, 'learn')));

const nearParty = (G, k) => G.parties.find(p => kd(K(p.q, p.r), k) <= 1);
function canClaim(G, k) {
  const c = at(G, k); if (!c || !c.seen || c.own || G.bands.some(b => K(b.q, b.r) === k) || unitAt(G, k)) return 0;
  if (nbs(k).some(n => at(G, n) && at(G, n).own === 'p')) return 1;
  return G.age > 2 && c.t !== 'water' && nearParty(G, k) ? 2 : 0; // 2: a colony across the sea
}
function claim(G, k) {
  const how = canClaim(G, k); if (!how) return false;
  const cost = Math.round(claimCost(G) * (how === 2 ? 1.5 : 1));
  if (G.free.claim > 0) G.free.claim--; else if (G.res.food >= cost) { G.res.food -= cost; if (has1(G, 'seed') && !(G.seeds = ((G.seeds || 0) + 1) % 3)) { G.free.claim++; say(G, 'The seeds take: settle one space free', 'g'); } } else return false;
  const c = at(G, k); c.own = 'p'; G.res.lore += mod(G, 'maps'); reveal(G, c.q, c.r, 1); tally(G, how === 2 ? 't' : 'g', how === 2 ? 1 : .25);
  if (how === 2) { G.colonies = (G.colonies || 0) + 1; if (G.colonies === 1) log(G, 'Founded a first colony over the water.'); }
  stageCheck(G); return true;
}
function canBuild(G, c, f) {
  if (!c || c.own !== 'p' || c.b === 'seat' || c.b === 'town' || c.wip) return false;
  if (c.t === 'water' && (f !== 't' || isSea(G, c))) return false; // docks, and only where there is a shore
  if (c.b && c.b !== f) return false;
  return !c.b || c.tier < 3;
}
function build(G, k, f) {
  const c = at(G, k); if (!canBuild(G, c, f)) return false;
  const cost = buildCost(G, c, f);
  if (G.free.build > 0 && !c.b) G.free.build--; else if (G.res.goods >= cost) G.res.goods -= cost; else return false;
  if (c.b) c.wip = { f, up: 1 }; else { c.wip = { f }; G.built++; } return true; // paid for now, standing when the next turn starts
}
function finishWork(G) { // what was paid for last turn: buildings stand, new parties are ready to walk
  for (const c of cellsOf(G)) if (c.wip && !(c.wip.by && c.wip.by === c.own)) { // neighbours finish their own, see folkTurn
    const { f, up, by } = c.wip; if (by) { delete c.wip; continue; } const k = K(c.q, c.r); delete c.wip; if (!canBuild(G, c, f) || !c.b !== !up) { say(G, 'A building was lost before it was finished', 'm'); continue; }
    if (up) c.tier++; else { c.b = f; c.tier = 1; c.who = c.who || hero(G); }
    tally(G, f, 1); if (f === 't') wearPath(G, k, '0,0', 2);
  }
  const L = G.raising || []; G.raising = []; for (const u of L) { const p = addParty(G, u.kind, u.k, u.name, u.u); p.id = u.id; if (u.kind === 'war') tally(G, 'w', 1); else tally(G, 't', .5); }
}
function clearCell(G, k) { const c = at(G, k); if (c.own === 'p' && c.b && !c.wip && c.b !== 'seat' && c.b !== 'town') { c.b = null; c.tier = 0; c.pair = null; return true; } }
function recruit(G, kind, u) {
  const cost = recruitCost(G, kind, u); if (G.res.goods < cost) return null;
  G.res.goods -= cost; const p = { id: G.uid++, kind, name: hero(G), k: roomBy(G, kind === 'war' ? musterAt(G) : '0,0') }; if (u !== undefined && u !== null) p.u = u; (G.raising = G.raising || []).push(p); return p; // they gather this turn
}

// ---- Movement ----
function stepCost(G, a, b) {
  if (G.road[EK(a, b)]) return .5;
  const c = at(G, b), w = G.trail[EK(a, b)] || 0;
  let v = TERR[c.t].c;
  if (c.t === 'water') { const deep = isSea(G, c); if (!G.age && (!mod(G, 'boats') || deep && !has1(G, 'boats'))) return 99; v = has1(G, 'boats') ? .7 : deep ? G.age > 2 ? .7 : 2 : G.age > 2 || mod(G, 'boats') ? 1 : 1.5; if (G.perm.sea) v = Math.max(.7, v * .8); }
  else if (has1(G, 'walk')) v = c.t === 'mtn' ? 1.5 : 1;
  return w >= (has1(G, 'road') ? 1 : 3) ? Math.min(v, .75) : v;
}
const enterable = (G, k) => { const c = at(G, k); if (!c || G.bands.some(b => K(b.q, b.r) === k)) return false; if (typeof c.own === 'number') { const r = rival(G, c.own); return r.mood > -2 && !c.rseat; } return true; };
function reach(G, p) {
  ensure(G, p.q, p.r, Math.ceil(p.mv / .7) + 1);
  const s = K(p.q, p.r), D = { [s]: { c: 0 } }, open = [s];
  while (open.length) {
    open.sort((a, b) => D[b].c - D[a].c); const k = open.pop();
    for (const n of nbs(k)) {
      const c0 = at(G, n), dark = c0 && !c0.seen; // unexplored: always 1, and nothing about it is given away
      if (!dark && !enterable(G, n)) continue;
      const sC = dark ? 1 : stepCost(G, k, n); if (sC > 50) continue;
      let c = D[k].c + sC; if (c > p.mv + .01) { if (k === s && p.mv >= maxMv(G, p)) c = p.mv; else continue; }
      if (!D[n] || c < D[n].c - .001) { D[n] = { c, prev: k }; if (!open.includes(n)) open.push(n); }
    }
  }
  for (const k in D) if (k !== s && (G.parties.some(o => o !== p && K(o.q, o.r) === k) || at(G, k).seen && unitAt(G, k))) D[k].busy = 1;
  return D;
}
const canGo = (G, p) => { if (p.mv <= 0) return false; const D = reach(G, p); return Object.keys(D).some(k => D[k].prev && !D[k].busy); }; // enough movement left to end up somewhere else
const canStrike = (G, p) => p.mv > 0 && nbs(K(p.q, p.r)).some(k => canAttack(G, p, k) && at(G, k).seen && (G.bands.some(b => K(b.q, b.r) === k) || rival(G, at(G, k).own).mood <= -2)); // an enemy within arm's reach
function pathTo(D, k) { const o = []; while (k && D[k]) { o.unshift(k); k = D[k].prev; } return o; }
function movePartyTo(G, p, k) {
  const D = reach(G, p); if (!D[k] || D[k].busy || !D[k].prev) return null;
  const path = pathTo(D, k), done = [path[0]], dark = new Set(path.filter(n => !at(G, n).seen)), full = n => G.parties.some(o => o !== p && K(o.q, o.r) === n) || unitAt(G, n); let found = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], c = at(G, b);
    if (dark.has(b) && (!enterable(G, b) || stepCost(G, a, b) > 50 || i === path.length - 1 && full(b))) { // it turns out nobody can go there: stop short, on the last space with room
      done.stop = c.t === 'water' && stepCost(G, a, b) > 50 ? 'water' : 'held'; if (!c.seen) found += reveal(G, c.q, c.r, 0);
      while (done.length > 1 && full(done[done.length - 1])) done.pop(); const e = done[done.length - 1]; [p.q, p.r] = UK(e); p.at = D[e].c; break;
    }
    G.trail[EK(a, b)] = (G.trail[EK(a, b)] || 0) + 1; p.steps++;
    [p.q, p.r] = UK(b); done.push(b); p.mv = Math.max(0, p.mv0 !== undefined ? p.mv : p.mv); p.at = D[b].c;
    found += reveal(G, p.q, p.r, sightOf(G, p));
    if (c.site && !full(b)) { useSite(G, p, c); break; }
  }
  p.mv = Math.max(0, p.mv - p.at); if (p.mv < .5) p.mv = 0; delete p.at;
  if (found) tally(G, 't', found * .01);
  if (!G.farSeen && isFar(G, K(p.q, p.r))) { G.farSeen = 1; G.queue.push({ type: 'far', who: p.name }); }
  return done;
}
function useSite(G, p, c) {
  const s = c.site; delete c.site; p.mv = 0; if (p.at !== undefined) p.at = 0;
  if (s.c) {
    const n = Math.round((3 + rnd(G) * 3) * sc(G) * (s.far ? has1(G, 'stars') ? 5 : 2.5 : 1) * (has1(G, 'names') ? 1.5 : 1)); G.res[s.c] += n; tally(G, 't', .1);
    const w = { food: ['Berries, and nobody guarding them', 'A herd on open ground', 'Fallow orchards', 'A drifting grain barge', 'A siding full of apples', 'A field of floating melons'], goods: ['Good driftwood', 'An abandoned kiln', 'A wrecked wagon', 'Salvage on the tide', 'A crate off the back of a train', 'A cold, quiet wreck'], lore: ['Marks on a stone', 'A hermit with opinions', 'A monk who remembers maps', 'A logbook in a barrel', 'A box of glass photographs', 'A probe with a full memory'] }[s.c][G.age];
    say(G, `${w}: ${n} ${s.c}`, { food: 'g', goods: 'm', lore: 'l' }[s.c]); return;
  }
  const T = siteOf(G, s);
  if (T.m) { const n = T.n.replace('{who}', p.name); tally(G, 't', .1); G.queue.push({ type: 'site', s: s.s, far: s.far, n, k: K(c.q, c.r), p: p.id, who: p.name }); log(G, `${p.name} and ${n.replace(/^(The|A|An) /, x => x.toLowerCase())}.`); return; }
  if (s.l) lostOf(G, s.l).st = 'found'; c.mark = { n: T.name || T.n.replace('{who}', p.name), i: T.i, lv: s.l || T.far ? 2 : 1 };
  G.queue.push({ type: 'site', s: s.s, l: s.l, k: K(c.q, c.r), p: p.id, who: p.name });
  log(G, `${p.name} found ${c.mark.n.replace(/^The /, 'the ')}.`);
}
function exploreMove(G, p) { // walk toward the nearest unknown or unclaimed find
  const D = reach(G, p), near = nearLand(G), F = k => isFar(G, k, near); let best, bv = -1e9, goals;
  for (const k in D) {
    if (D[k].busy || !D[k].prev || F(k)) continue; // nobody is sent past the frontier without being told to go
    const c = at(G, k); let v = 0;
    if (c.site && c.seen) v += 9;
    for (const n of nbs(k)) { const d = at(G, n); if (d && !d.seen && dist(d.q, d.r) <= G.R) v += 1.2; }
    if (!v) { let m = 99; goals = goals || cellsOf(G).filter(e => dist(e.q, e.r) <= G.R && !(e.t === 'water' && !G.age && (!mod(G, 'boats') || !has1(G, 'boats') && isSea(G, e, 1))) && (e.seen ? e.site : nbs(K(e.q, e.r)).some(n => at(G, n) && at(G, n).seen))); for (const e of goals) m = Math.min(m, dist(c.q, c.r, e.q, e.r)); if (m === 99) continue; v = -m; }
    v += rnd(G) * .5; if (v > bv) { bv = v; best = k; }
  }
  return best ? movePartyTo(G, p, best) : null;
}
function wearPath(G, a, b, n) { // people wear their own way between two places
  const D = { [a]: { c: 0 } }, open = [a];
  while (open.length) {
    open.sort((x, y) => D[y].c - D[x].c); const k = open.pop(); if (k === b) break;
    for (const m of nbs(k)) { const c = at(G, m); if (!c) continue; let s = stepCost(G, k, m); if (s > 50) s = 4; s += c.seen ? 0 : 1; if (!D[m] || D[k].c + s < D[m].c) { D[m] = { c: D[k].c + s, prev: k }; if (!open.includes(m)) open.push(m); } }
  }
  const P = pathTo(D, b); for (let i = 1; i < P.length; i++) { const e = EK(P[i - 1], P[i]); G.trail[e] = (G.trail[e] || 0) + n; }
  return P;
}

// ---- Dealing with neighbours ----
const dealCosts = (G, r) => ({ gift: Math.round(6 * cs(G) * (1 + Math.max(0, r ? r.mood : 0) * .25)), route: Math.round(9 * cs(G)), oath: Math.round(12 * cs(G)) });
const kindness = (G, r) => (r.mood >= 3 ? 1 : 2) + (has1(G, 'tongue') ? 1 : 0) + mod(G, 'kind'); // what a gift is worth
const oathAt = G => has1(G, 'drum') ? 4 : 5, oathOk = (G, r) => r.mood >= oathAt(G) && (r.route || has1(G, 'drum'));
const mood = (r, n) => { r.mood = Math.max(-6, Math.min(6, r.mood + (n || 0))); if (r.mood <= -2) r.route = null; };
const remember = (r, x) => { r.mem = x; };
function deal(G, id, what) {
  const r = rival(G, id), C = dealCosts(G, r);
  if (what === 'gift') { if (G.res.food < C.gift || r.gifted === G.turn) return 0; G.res.food -= C.gift; storeOf(G, r).food += C.gift; r.gifted = G.turn; mood(r, kindness(G, r)); tally(G, 't', .5); remember(r, 'gift'); say(G, `${Cap(rivalName(G, r))} will remember the gift`, 't'); }
  if (what === 'route') {
    if (G.res.goods < C.route || r.mood < 1 || r.route) return 0; G.res.goods -= C.route;
    const P = wearPath(G, r.seat, '0,0', 3); r.route = { len: P.length - 1, path: P, road: P.slice(1).filter((k, i) => G.road[EK(P[i], k)]).length > 1 };
    P.forEach(k => at(G, k).seen = 1); mood(r, 1); tally(G, 't', 1.5); remember(r, 'route');
    log(G, `Opened a trade route to ${rivalName(G, r)}, ${P.length - 1} spaces long.`);
  }
  if (what === 'oath') { if (G.res.lore < C.oath || !oathOk(G, r)) return 0; G.res.lore -= C.oath; tally(G, 'l', 3); absorb(G, r, 'oath'); }
  return 1;
}
function absorb(G, r, how) {
  const n = cellsOf(G).filter(c => c.own === r.id); n.forEach(c => { delete c.wip; c.own = 'p'; c.folk = r.name; c.seen = 1; if (c.rseat) { delete c.rseat; c.name = r.name; } });
  G.held0 += n.length; r.alive = 0; r.route = null; G.sworn.push({ name: r.name, how, a: G.age, n: n.length });
  G.bands = G.bands.filter(b => b.own !== r.id); G.units = G.units.filter(u => u.own !== r.id);
  log(G, how === 'oath' ? `${Cap(rivalName(G, r))} joined us by their own choice.` : `${Cap(rivalName(G, r))} fell, and ${n.length > 1 ? n.length + ' spaces' : 'their camp'} came under us.`);
  say(G, `${r.name} is yours: ${n.length} space${n.length > 1 ? 's' : ''}`, how === 'oath' ? 'l' : 'w'); stageCheck(G);
}
function defence(G, k) { // what an attacker faces on this space
  const c = at(G, k), b = G.bands.find(b => K(b.q, b.r) === k); if (b) return b.str;
  const r = rival(G, c.own); return r ? standOf(G, r, k).D : 0;
}
function canAttack(G, p, k) { const c = at(G, k); if (!c || p.mv <= 0 || kd(K(p.q, p.r), k) !== 1 || p.hp <= 0) return false; return !!G.bands.find(b => K(b.q, b.r) === k) || typeof c.own === 'number' && (p.kind === 'war' || !G.age); }
const scar = G => { if (has1(G, 'scars')) G.perm.might = (G.perm.might || 0) + [1, 1, 2, 3, 5, 8][G.age]; };
function spared(G, p) { // the ones who walk behind bring one person home in every age
  if (!has1(G, 'ghosts') || G.ghostAge === G.age) return false;
  G.ghostAge = G.age; p.hp = 1; p.mv = 0; delete p.way;[p.q, p.r] = UK(roomBy(G, '0,0')); say(G, `Someone walked ${p.name} home, and did not stay to be thanked`, 'l'); log(G, `${p.name} should have died, and was brought home by the ones who walk behind.`); return true;
}
function hurt(G, p, n) { p.hp -= n; if (p.hp <= 0) { if (spared(G, p)) return; if (isFar(G, K(p.q, p.r))) return lose(G, p, 'died'); G.parties = G.parties.filter(x => x !== p); log(G, `${p.name} did not come home.`); say(G, `${p.name} did not come home`, 'w'); if (!G.parties.length) addParty(G, 'way').mv = 0; } }
function attack(G, p, k) {
  const c = at(G, k), b = G.bands.find(b => K(b.q, b.r) === k), P = winP(force(G, p, k, b ? 'band' : 'land'), defence(G, k)), win = rnd(G) < P, S = sc(G) * (skill(p).loot ? 2 : 1); p.mv = 0; did(G, 'fight'); if (win) did(G, 'win');
  if (b) {
    if (win) { scar(G); G.bands = G.bands.filter(x => x !== b); tally(G, 'w', 1); G.res.goods += Math.round(4 * S); say(G, `${p.name} broke the raiders: ${Math.round(4 * S)} goods`, 'w'); if (rnd(G) > P) hurt(G, p, 1); }
    else { hurt(G, p, 2); b.str *= .75; say(G, 'The raiders held', 'w'); }
    return win;
  }
  const r = rival(G, c.own), was = r.mood; mood(r, -4); r.route = null; remember(r, 'raid');
  if (was >= 0) G.rivals.forEach(o => { if (o !== r && o.met && o.alive) mood(o, -1); });
  if (!win) { hurt(G, p, 2); r.str *= .92; tally(G, 'w', 1); say(G, `${Cap(rivalName(G, r))} threw ${p.name} back`, 'w'); return false; }
  scar(G); if (rnd(G) > P + .15) hurt(G, p, 1);
  { const g = guardBy(G, r, k), Z = difOf(G); if (g) guardLost(G, g, k); r.stung = G.turn; if (G.age && !c.rseat && Z.back && rnd(G) < Z.back) r.want = { k, t: G.turn + 2 }; }
  if (!G.age) {
    r.raided++; const f = Math.round(7 + rnd(G) * 4), g = Math.round(8 + rnd(G) * 5); G.res.food += f; G.res.goods += g; robbed(G, r, f, g); r.str *= .8; tally(G, 'w', 3);
    say(G, `Raid: ${f} food, ${g} goods`, 'w'); log(G, `${p.name} raided ${rivalName(G, r)} and came back heavy.`);
    if (c.rseat) { if (r.raided >= 2) absorb(G, r, 'force'); } else { c.own = null; delete c.wip; if (c.b) { c.b = null; c.tier = 0; c.ruin = 1; } }
  } else if (c.rseat) { tally(G, 'w', 4); G.res.goods += Math.round(12 * S); absorb(G, r, 'force'); }
  else { delete c.wip; c.own = 'p'; c.folk = r.name; G.held0++; r.str *= .95; tally(G, 'w', 1.5); G.res.goods += Math.round(3 * S); reveal(G, c.q, c.r, 1); say(G, `${p.name} took ground from ${r.name}`, 'w'); stageCheck(G); }
  return true;
}

// ---- Effects from cards, events and places ----
function apply(G, e, f, ctx = {}) {
  const S = sc(G);
  for (const k in e) {
    const v = e[k];
    if (k === 'food' || k === 'goods' || k === 'lore') G.res[k] = Math.max(0, G.res[k] + Math.round(v * S));
    else if (k === 'claimFree') G.free.claim += v; else if (k === 'buildFree') G.free.build += v;
    else if (k === 'hurt') { const p = G.parties.find(p => p.id === ctx.p); if (p) hurt(G, p, v); }
    else if (k === 'luck') { const ok = rnd(G) < v, w = ok ? e.win : e.lose, got = ['food', 'goods', 'lore'].filter(r => w[r]).map(r => `${w[r] > 0 ? '+' : ''}${Math.round(w[r] * S)} ${r}`).join(', '); say(G, (ok ? 'It paid off' : 'It did not go to plan') + (got ? `: ${got}` : ''), f); apply(G, w, null, ctx); }
    else if (k === 'home') continue; // already in the ground, see valley()
    else if (k === 'start') { const o = nbs('0,0').map(n => at(G, n)).filter(c => c.t !== 'water' && !c.own).sort((a, b) => fit(G, b, v).length - fit(G, a, v).length)[0]; if (o) { Object.assign(o, { own: 'p', b: v, tier: 1, who: hero(G) }); reveal(G, o.q, o.r, 1); } }
    else if (k === 'mark') { const o = shuffle(G, disc('0,0', 2)).map(n => at(G, n)).filter(c => c.t !== 'water' && !c.own && !c.mark).sort((a, b) => dist(b.q, b.r) - dist(a.q, a.r))[0]; if (o) { delete o.site; o.mark = { n: v[0], i: v[1], lv: 1 }; } }
    else if (k === 'kin' || k === 'foe') { const r = G.rivals.filter(r => !r.met).sort((a, b) => kd(a.seat, '0,0') - kd(b.seat, '0,0'))[0]; if (r) { r.met = 1; mood(r, k === 'kin' ? 3 : -3); r.mem = k === 'kin' ? 'kin' : 'raid'; reveal(G, ...UK(r.seat), 1); log(G, k === 'kin' ? `${Cap(rivalName(G, r))} had settled nearby. We knew each other from the walk.` : `${Cap(rivalName(G, r))} had settled nearby, and had not forgotten us.`); } }
    else if (k === 'moodAll') G.rivals.forEach(r => { if (r.met && r.alive) mood(r, v); });
    else if (k === 'reveal') for (let i = 0; i < v; i++) { const o = cellsOf(G).filter(c => !c.seen && dist(c.q, c.r) <= G.R && nbs(K(c.q, c.r)).some(n => at(G, n) && at(G, n).seen)); if (o.length) { const c = pick(G, o); reveal(G, c.q, c.r, 1); } }
    else if (k === 'party') addParty(G, v, '0,0', ctx.name);
    else if (k === 'area') reveal(G, ctx.q, ctx.r, v);
    else if (k === 'ground') { const M = ctx.age ? G.mods : G.perm; for (const t in v) M['#' + t] = (M['#' + t] || 0) + v[t]; }
    else if (k === 'card') G.queue.push({ type: 'cards', free: 1 });
    else if (k === 'perm') for (const j in v) if (j === 'mv') apply(G, { mv: v[j] }); else G.perm[j] = (G.perm[j] || 0) + v[j];
    else if (k === 'fight') {
      const p = G.parties.find(p => p.id === ctx.p), P = p ? winP(force(G, p, K(p.q, p.r), 'site') * 1.15, v) : .4;
      if (rnd(G) < P) { say(G, 'They ran. You did not.', 'w'); apply(G, e.win, f, ctx); } else { say(G, 'It went badly', 'w'); if (p) hurt(G, p, 1); }
    } else if (k !== 'win' && k !== 'lose') { quicken(G, () => G.mods[k] = (G.mods[k] || 0) + v); if (k === 'sight') G.parties.forEach(p => reveal(G, p.q, p.r, sightOf(G, p))); }
  }
  if (f) tally(G, f, ctx.small ? .35 : 1);
}
function choose(G, opt, ctx) { if (opt) apply(G, opt[1], opt[2], ctx); if (opt && opt[3]) { log(G, opt[3]); (G.laws = G.laws || []).push({ a: G.age, x: opt[3] }); } goalCheck(G); }
const effCost = (G, e) => ['food', 'goods', 'lore'].every(k => !(e[k] < 0) || G.res[k] >= -Math.round(e[k] * sc(G)));
function drawCards(G) {
  const pool = shuffle(G, CARDS.map((c, i) => i).filter(i => !CARDS[i].u && CARDS[i].a === G.age && !G.ageCards.includes(i)));
  const top = CK.slice().sort((a, b) => G.tally[b] - G.tally[a])[0], i = pool.findIndex(x => CARDS[x].f === top);
  if (i > 0) pool.unshift(...pool.splice(i, 1)); // one offer always suits who you are becoming
  const out = []; for (const x of pool) if (out.length < 3 + has1(G, 'dream') && (out.length < 1 || CARDS[x].f !== CARDS[out[0]].f || pool.length < 4)) out.push(x);
  if (G.age && corpsNow(G).every(u => CARDS[u].a !== G.age)) { // at most one unit among them, and not the same one twice running if there is another
    let L = corpsList(G).filter(i => corpsReady(G, i)); if (L.length > 1) L = L.filter(i => i !== G.corpsLast);
    if (L.length) { const w = L.flatMap(i => Array(CARDS[i].r).fill(i)), u = G.corpsLast = pick(G, w); if (out.length > 2 + has1(G, 'dream')) out.pop(); out.push(u); }
  }
  return shuffle(G, out);
}
function takeCard(G, i) { const c = CARDS[i]; G.ageCards.push(i); G.taken.push(i);
  if (c.u) { (G.corps = G.corps || {})[G.age] = i; addParty(G, 'war', musterAt(G), null, i); tally(G, 'w', .5); say(G, `The first ${c.n.replace(/^The /, '')} have sworn in`, 'w'); }
  apply(G, c.e, null, { age: 1 }); tally(G, c.f, 1.5); log(G, `Discovered ${c.n.toLowerCase()}.`); goalCheck(G); }

// ---- Goals ----
function metric(G, m) {
  switch (m) {
    case 'know': return cellsOf(G).filter(c => c.seen).length;
    case 'hold': return mine(G).length;
    case 'cards': return G.ageCards.length;
    case 'met': return G.rivals.filter(r => r.met || !r.alive).length;
    case 'dealt': return G.rivals.filter(r => r.raided || r.route || r.mood >= 4 || !r.alive).length;
    case 'friends': return G.rivals.filter(r => r.alive && r.met && r.mood >= 4 || !r.alive && G.sworn.some(s => s.name === r.name && s.how === 'oath')).length;
    case 'allies': return G.rivals.filter(r => r.alive && r.route && r.mood >= 6).length + G.sworn.filter(s => s.a === G.age && s.how === 'oath').length;
    case 'routes': return G.rivals.filter(r => r.route || !r.alive).length;
    case 'sworn': return G.sworn.filter(s => s.a === G.age).length;
    case 'might': return might(G);
    case 'marks': return mine(G).filter(c => c.mark).length;
    case 'tradeInc': return Math.round(income(G).trade);
    case 'loreInc': return income(G).lore;
    case 'whole': { const s = {}; mine(G).forEach(c => { const p = parentOf(K(c.q, c.r)); s[p] = (s[p] || 0) + 1; }); return Object.values(s).filter(n => n === 7).length; }
    case 'food': case 'goods': return Math.floor(G.res[m]);
  }
}
const goals = G => GOALS[G.age].map(([m, x, n, more, r]) => { const v = metric(G, m), had = (G.done || []).includes(m); if (more && G.from && G.from[m] !== undefined) n = Math.max(n, G.from[m] + more); return { m, x: x.replace('{n}', n), n, v, r, ok: had || v >= n }; }); // none is needed. Each pays a bonus once, when the next age begins, and stays done
const goalsFrom = G => { G.from = {}; GOALS[G.age].forEach(([m, , , more]) => { if (more) G.from[m] = metric(G, m); }); }; // what an age hands you never finishes its goals for you
const ageLen = G => G.len || SPAN, canTurnAge = G => G.age < LAST && !!G.ready && !G.over;
function goalCheck(G) {
  if (G.over) return; projSync(G); corpsCheck(G); projTold(G);
  G.done = G.done || []; for (const g of goals(G)) if (g.ok && !G.done.includes(g.m)) { G.done.push(g.m); if (G.age < LAST) (G.owed = G.owed || []).push(g.m); else apply(G, g.r, null); G.queue.push({ type: 'goal', m: g.m, x: g.x, next: G.age < LAST ? 1 : 0 }); log(G, `Objective met: ${low(g.x)}.`); }
}
function stageCheck(G) {
  const S = AGES[G.age].stages, n = mine(G).length;
  while (G.stage < 2 && n >= S[G.stage + 1][1]) {
    G.stage++; G.free.build++; G.queue.push({ type: 'stage', s: G.stage }); log(G, `The ${S[G.stage - 1][0].toLowerCase()} became ${/^[AEIOU]/.test(S[G.stage][0]) ? 'an' : 'a'} ${S[G.stage][0].toLowerCase()}.`);
    if (G.stage === 1) addParty(G, 'way');
  }
}
const people = G => { const n = mine(G).reduce((s, c) => s + 1 + (c.tier || 0) * .7, 0); return Math.round(AGES[G.age].people * n / (G.age ? 1 : 1.6)); };

// ---- The turn ----
function endTurn(G) {
  if (G.over) return; projSync(G); const Z = difOf(G);
  const inc = income(G), S = sc(G);
  const f = inc.food - winterCost(G);
  G.res.food += f; G.res.goods += inc.goods; G.res.lore += inc.lore;
  if (G.res.food < 0) {
    G.res.food = 0; const c = mine(G).filter(c => !c.b && !c.wip).sort((a, b) => dist(b.q, b.r) - dist(a.q, a.r))[0];
    if (c && !has1(G, 'frost')) { c.own = null; say(G, 'Hunger: a family left the edge of your land', 'g'); log(G, 'A hungry season. One household walked away.'); }
  }
  if (G.res.goods < 0) { // nothing to equip them with: one unit goes home, fighters first
    G.res.goods = 0; const l = G.parties.filter(p => p.kind === 'war'), p = (l.length ? l : G.parties).slice(-1)[0];
    if (G.parties.length > 1) { G.parties = G.parties.filter(x => x !== p); say(G, `No goods left to supply ${p.name}, who went home`, 'm'); log(G, `${p.name} went unsupplied, and went home.`); }
  }
  G.res.lore = Math.max(0, G.res.lore);
  projTurn(G);
  // Neighbours
  for (const r of G.rivals) if (r.alive) {
    const border = cellsOf(G).some(c => c.own === r.id && nbs(K(c.q, c.r)).some(n => at(G, n) && at(G, n).own === 'p'));
    if (G.turn % 6 === 0 && !(has1(G, 'drum') && r.mood > 0)) { if (r.mood > 0 && !r.route) mood(r, -1); else if (r.mood < -1 && r.mood > -5) mood(r, 1); if (border && G.age > 1 && r.mood < 3 && !r.route) mood(r, -1); }
    turnOnYou(G, r);
    if (r.met && r.mood <= -2 && G.bands.length < Z.cap + 1 && rnd(G) < (.1 + .02 * G.age) * Z.raid) raidBy(G, r);
  }
  for (const r of G.rivals) if (r.want && G.turn >= r.want.t) { const k = r.want.k; delete r.want; if (r.alive && r.mood < 0 && at(G, k).own === 'p') raidBy(G, r, k); } // back for what you took
  folkTurn(G);
  if (G.turn > Z.from && G.turn % Z.every === 0 && G.bands.length < Z.cap && !has1(G, 'wolf') && !(mod(G, 'calm') && G.turn % (Z.every * 2))) wild(G, Z.num);
  if (has1(G, 'house') && G.turn % 5 === 0) { G.free.build++; say(G, 'The hammering again: one new building is free', 'm'); }
  G.bands.slice().forEach(b => bandMove(G, b)); G.bands.slice().forEach(b => G.bands.includes(b) && bandMove(G, b));

  farTurn(G); seaTurn(G);

  if (G.turn >= ageLen(G)) { finishWork(G); goalCheck(G); return judge(G); }
  G.turn++; finishWork(G);
  G.lost.forEach(L => { if (L.st === 'back' && G.turn >= L.at) { L.st = 'home'; G.queue.push({ type: 'back', l: L.id }); } });
  G.parties.forEach(p => { p.mv = maxMv(G, p); if ((skill(p).heal || has1(G, 'whole') || mod(G, 'heal') || at(G, K(p.q, p.r)).own === 'p') && p.hp < maxHp(p)) p.hp++; });
  while (G.res.lore >= loreNeed(G) && G.ageCards.length + G.queue.filter(q => q.type === 'cards').length < CARDS.filter(c => c.a === G.age && !c.u).length) { G.res.lore -= loreNeed(G); G.queue.push({ type: 'cards' }); break; }
  drawEvent(G); stageCheck(G); goalCheck(G);
}
// The high seas: fast once you have ships for it, and never safe to spend the night on
const STORM = [.35, .35, .3, .2, .15, .15];
const harbour = (G, k) => disc(k, 2).some(n => { const e = at(G, n); return e && e.own === 'p' && isDock(e); });
const seaSafe = (G, p, k = K(p.q, p.r)) => has1(G, 'boats') ? 'the reed-boat people' : skill(p).t && skill(p).t.water || skill(p).coast ? 'a crew that knows the sea' : at(G, k).own === 'p' ? 'your own waters' : harbour(G, k) ? 'a dock close by' : '';
function seaTurn(G) {
  for (const p of G.parties.slice()) { const k = K(p.q, p.r); if (!isSea(G, at(G, k)) || isFar(G, k) || seaSafe(G, p) || rnd(G) >= STORM[G.age]) continue; say(G, `${G.age > 4 ? 'A star storm' : 'A storm'} caught ${p.name} ${OUT(G.age)}`, 't'); hurt(G, p, 1); }
}
const trialMet = (G, x) => metric(G, x[1]) >= x[2];
function judge(G) { // the age is over. Its trial decides whether there is another one
  const T = trialOf(G), ok = trialMet(G, T.a) || trialMet(G, T.b); G.trialDone = 1; log(G, `${T.n} came. ${ok ? 'We held.' : 'We did not.'}`);
  if (ok) { apply(G, T.good, T.f); tally(G, T.f, 1); if (G.age < LAST) G.ready = 1; else { const g = goals(G).filter(g => g.ok).sort((a, b) => b.v / b.n - a.v / a.n)[0]; G.over = g ? g.m : 'time'; } } else G.over = 'fall';
  G.queue.push({ type: 'trial', ok }); if (G.over) G.queue.push({ type: 'end' });
}
const trialOf = G => trialFor(G, TRIALS[G.age][G.test || 0] || TRIAL[G.age]);
function drawEvent(G) {
  const E = EVENTS.map((e, i) => [e, i]).filter(([e, i]) => e.a === G.age && !G.used.includes(i));
  const big = e => e.at || e.k, n = G.used.filter(i => EVENTS[i].a === G.age && big(EVENTS[i])).length, B = E.filter(([e]) => big(e));
  let x = n < TURNS[G.age].length && G.turn >= TURNS[G.age][n] && B.length ? pick(G, B) : null;
  if (!x && G.turn % 3 === 2) { const o = E.filter(([e]) => !big(e) && (!e.if || G.chars.some(c => c.p === e.if || c.s === e.if))); const leg = o.filter(([e]) => e.if); x = leg.length && rnd(G) < .5 ? pick(G, leg) : o.length ? pick(G, o) : null; }
  if (!x) return;
  G.used.push(x[1]);
  const met = G.rivals.filter(r => r.met && r.alive), far = met.slice().sort((a, b) => a.mood - b.mood)[0];
  const gone = EVENTS[x[1]].n === 'A message in a bottle' && G.lost.find(l => l.st === 'out' || l.st === 'camp');
  G.queue.push({ type: 'event', i: x[1], v: { hero: gone ? gone.name : G.heroes[0], hero2: G.heroes[1], foe: far ? far.name : 'the far valley', road: G.roads.length ? G.roads[G.roads.length - 1].n : 'The first road' } });
}
function wild(G, n) {
  const S = [4, 9, 19, 36, 66, 118][G.age], N = ['Wolves', 'Bandits', 'Free company', 'Corsairs', 'Train robbers', 'Star pirates'][G.age];
  const o = cellsOf(G).filter(c => !c.seen && !c.own && (c.t !== 'water' || G.age === 3 || G.age === 5) && dist(c.q, c.r) < G.R); if (!o.length) return;
  const me = mine(G), by = o.filter(c => { const d = Math.min(...me.map(m => dist(m.q, m.r, c.q, c.r))); return d > 1 && d < 8; }); // close enough to matter
  for (let i = 0; i < n; i++) { const c = pick(G, by.length ? by : o); G.bands.push({ id: G.uid++, own: 'wild', q: c.q, r: c.r, str: S * (.8 + G.turn * .02) * difOf(G).band, name: N, col: '#2b2b33' }); }
}
function guardOf(G, k) { // what raiders face on one of your spaces, and where it comes from
  const S = sc(G), fort = Math.max(0, ...[k, ...nbs(k)].map(n => at(G, n)).filter(x => x && x.own === 'p' && (x.b === 'w' || x.b === 'town')).map(x => x.tier + 1));
  const F = p => force(G, p, k, 'guard'), g = G.parties.filter(p => p.kind === 'war' && kd(K(p.q, p.r), k) === 1).sort((x, y) => F(y) - F(x))[0]; // a warband next door comes to help
  const m = (has1(G, 'wall') ? 1.5 : 1) * (1 + mod(G, 'wall')), D = ((2 + fort * 1.6) * S * .9 + might(G) * .25 + (g ? F(g) * .5 : 0)) * m;
  return { D, g, m, land: 1.8 * S, fort: fort * 1.44 * S, might: might(G) * .25, help: g ? F(g) * .5 : 0 };
}
function threatOf(G) { // the strongest raid that is out there now, or could be soon
  const wild = [4, 9, 19, 36, 66, 118][G.age] * (.8 + G.turn * .02) * difOf(G).band, o = [{ s: wild, n: ['Wolves', 'Bandits', 'A free company', 'Corsairs', 'Train robbers', 'Star pirates'][G.age] }];
  G.rivals.forEach(r => { if (r.alive && r.met && r.mood <= -2) o.push({ s: r.str * .68, n: `${r.name} raiders`, r: r.id }); }); G.bands.forEach(b => { if (at(G, K(b.q, b.r)).seen) o.push({ s: b.str, n: b.name, here: 1 }); });
  return o.sort((a, b) => b.s - a.s)[0];
}
function bandMove(G, b) {
  if (b.wait === G.turn) return;
  const k = K(b.q, b.r); let tgt, bd = 99;
  for (const c of mine(G)) { if (c.b === 'seat') continue; const d = dist(c.q, c.r, b.q, b.r); if (d < bd) { bd = d; tgt = c; } }
  if (b.to) { const t = at(G, b.to); if (t && t.own === 'p' && t.b !== 'seat') tgt = t; else delete b.to; }
  if (!tgt) return;
  const nx = nbs(k).filter(n => at(G, n) && !G.bands.some(x => x !== b && K(x.q, x.r) === n) && !(at(G, n).b === 'seat' && at(G, n).own === 'p')).sort((x, y) => kd(x, K(tgt.q, tgt.r)) - kd(y, K(tgt.q, tgt.r)))[0]; if (!nx) return;
  const c = at(G, nx), p = G.parties.find(p => K(p.q, p.r) === nx), S = sc(G);
  if (p) { // someone is standing in the way
    did(G, 'fight'); if (rnd(G) < winP(force(G, p, nx, 'guard') * 1.2, b.str)) { did(G, 'win'); scar(G); G.bands = G.bands.filter(x => x !== b); tally(G, 'w', 1); say(G, `${p.name} stopped ${b.name.toLowerCase()} on the road`, 'w'); } else { hurt(G, p, difOf(G).hurt); say(G, `${b.name} pushed ${p.name} aside`, 'w'); b.str *= .8; }
    return;
  }
  if (c.own === 'p') {
    const { D, g } = guardOf(G, nx), Z = difOf(G), W = shelter(G, nx), broke = rnd(G) < winP(b.str, D) && !W; did(G, 'fight');
    if (broke && (b.hits = (b.hits || Z.hits) - 1) > 0) b.str *= .75; else G.bands = G.bands.filter(x => x !== b); // on harder levels a band that wins comes on again
    if (broke) {
      const cut = v => has1(G, 'wall') ? 0 : Math.min(v, Math.max(Math.round(6 * S), Math.round(v * Z.take))), lost = cut(G.res.goods), eat = Z.take && !has1(G, 'wall') ? Math.round(G.res.food * Z.take) : 0; G.res.goods -= lost; G.res.food -= eat; if (typeof b.own === 'number') { const s = storeOf(G, rival(G, b.own)); s.goods += lost; s.food += eat; }
      if (typeof b.own === 'number' && Z.seize && c.b !== 'town' && nbs(nx).some(n => at(G, n) && at(G, n).own === b.own) && (b.to === nx || rnd(G) < Z.seize)) { // they mean to stay
        if (c.wip) { delete c.wip; say(G, 'A building was lost before it was finished', 'm'); } c.own = b.own; if (c.b && c.tier > 1) c.tier--; delete c.who; log(G, `The ${rival(G, b.own).name} kept what they took.`); say(G, `The ${rival(G, b.own).name} hold it now`, 'w');
      } else if (c.b === 'town' || !c.b) { if (!c.b && G.age && typeof b.own === 'number') c.own = nbs(nx).some(n => at(G, n) && at(G, n).own === b.own) ? b.own : null; } else if (--c.tier <= 0) { c.b = null; c.tier = 0; c.pair = null; c.ruin = 1; }
      say(G, `${b.name} struck${c.who ? ` ${c.who}'s land` : ''} and took ${lost || eat ? [lost && `${lost} goods`, eat && `${eat} food`].filter(Boolean).join(' and ') : 'nothing'}`, 'w'); log(G, `${b.name} came over the ridge. ${lost || eat ? `${[lost && `${lost} goods`, eat && `${eat} food`].filter(Boolean).join(' and ')} lost.` : 'They carried nothing away.'}`); G.alarm = nx; if (g && rnd(G) < .5) hurt(G, g, 1);
    } else { did(G, 'win'); tally(G, 'w', .5); say(G, W ? `${b.name} broke on ${low(W.n)}` : g ? `${g.name} helped drive off ${b.name.toLowerCase()}` : `${b.name} were driven off`, 'w'); }
    return;
  }
  [b.q, b.r] = UK(nx);
}

// ---- Condensing: what a region of seven becomes ----
const PLUR = { g: ['garden', 'gardens'], m: ["knapper's yard", "knappers' yards"], t: ['swap ground', 'swap grounds'], w: ['palisade', 'palisades'], l: ['story circle', 'story circles'] };
const bLabel = (a, f, n) => { if (!a) return PLUR[f][n > 1 ? 1 : 0]; const s = AGES[a].b[f].toLowerCase(); return n > 1 && !/s$/.test(s) ? s.replace(/y$/, 'ie') + 's' : s; };
function forecast(G, pk) {
  const [P, Q] = UK(pk), kids = kidsOf(P, Q).map(k => at(G, k)).filter(Boolean).map(c => c.wip && c.own === 'p' ? { ...c, b: c.wip.f, tier: c.b ? c.tier + 1 : 1 } : c); // work under way counts as done
  const own = kids.filter(c => c.own === 'p'), pts = { g: 0, m: 0, t: 0, w: 0, l: 0 }, cnt = { g: 0, m: 0, t: 0, w: 0, l: 0 }; let town = 0;
  own.forEach(c => { if (c.b === 'town') town += c.tier; else if (c.b && c.b !== 'seat') { pts[c.b] += c.tier; cnt[c.b]++; if (c.pair) c.pair.split('').forEach(f => pts[f] += .5); } });
  const tc = {}; kids.forEach(c => tc[c.t] = (tc[c.t] || 0) + (c.t === 'water' ? .8 : 1));
  const t = Object.keys(tc).sort((a, b) => tc[b] - tc[a])[0], water = kids.filter(c => c.t === 'water').length;
  const o = { pk, t, n: kids.length, seen: kids.filter(c => c.seen).length, held: own.length, whole: own.length === 7, seat: kids.some(c => c.b === 'seat' && c.own === 'p') };
  o.own = o.seat || own.length >= 2 || own.some(c => c.b);
  const marks = kids.filter(c => c.mark && c.seen).sort((a, b) => b.mark.lv - a.mark.lv); if (marks[0]) o.mark = { ...marks[0].mark, lv: Math.min(4, marks[0].mark.lv + (own.includes(marks[0]) ? 1 : 0)) };
  const folk = own.find(c => c.name && c.folk); if (folk) o.folk = folk.folk;
  if (!o.own) return o;
  const ord = CK.filter(f => pts[f]).sort((a, b) => pts[b] - pts[a] || G.tally[b] - G.tally[a]), sum = CK.reduce((s, f) => s + pts[f], 0);
  const dk = own.filter(isDock).length; o.parts = ord.map(f => f === 't' && dk ? [cnt.t - dk && `${cnt.t - dk} ${bLabel(G.age, f, cnt.t - dk)}`, `${dk} ${low(DOCK[G.age])}${dk > 1 ? 's' : ''}`].filter(Boolean).join(', ') : `${cnt[f]} ${bLabel(G.age, f, cnt[f])}`); if (town) o.parts.unshift(folk ? `the seat of ${folk.folk}` : 'an old town');
  if (o.seat) { o.b = 'seat'; o.tier = 1; }
  else if (town && town * 2 >= sum || ord.length >= 3 && sum >= 4) { o.b = 'town'; o.tier = Math.min(3, Math.max(town ? 2 : 1, Math.floor((sum + town * 2) / 4))); }
  else if (sum) {
    o.b = ord[0]; o.tier = sum >= 6 ? 3 : sum >= 3 ? 2 : 1;
    if (ord[1]) o.pair = CK.filter(f => f === ord[0] || f === ord[1]).join('');
  } else if (own.length >= 4) { o.b = water >= 3 ? 't' : ['forest', 'hill', 'mtn'].includes(t) ? 'm' : 'g'; o.tier = 1; o.parts = [`${own.length} settled spaces`]; o.wild = 1; }
  if (o.b === 't' || o.b === 'm' || o.pair && /[mt]/.test(o.pair)) o.sea = water >= 2;
  const big = own.filter(c => c.who).sort((a, b) => (b.tier || 0) - (a.tier || 0))[0]; if (big) o.who = big.who;
  const h = kids.find(c => c.proj); if (h && h.own === 'p') o[isDone(h.proj) ? 'work' : 'unfinished'] = h.proj.i;
  return o;
}
const title = (o, age) => {
  if (o.seat) return AGES[age].b.seat; if (!o.b) return o.mark ? o.mark.n : 'Open land';
  if (o.b === 'town') return o.folk ? `${o.folk} quarter` : AGES[age].b.town;
  return o.pair ? PAIR[o.pair][0] : bName(age, o.b, o.t);
};

function charOf(T) { const o = CK.slice().sort((a, b) => T[b] - T[a]); return { p: o[0], s: o[1] }; }
const charName = c => `the ${CALL[c.s].adj} ${CALL[c.p].who}`;

function turnAge(G) {
  if (G.age >= LAST) return null; finishWork(G);
  const old = { age: G.age, R: G.R, cells: G.cells, trail: G.trail, road: G.road, rivals: G.rivals, turn: G.turn, people: people(G), stage: G.stage };
  const led = [], core = {}, par = {};
  Object.keys(G.cells).forEach(k => { const p = parentOf(k); par[p] = (par[p] || 0) + 1; });
  const F = {};
  for (const pk in par) if (par[pk] >= 4) F[pk] = forecast(G, pk);
  const nextAge = G.age + 1;
  let sea = 0; const works = [];
  for (const pk in F) {
    const o = F[pk], [q, r] = UK(pk), c = core[pk] = { q, r, t: o.seat && o.t === 'water' ? 'grass' : o.t, seen: o.seen >= 3 || o.own ? 1 : 0, own: o.own ? 'p' : null };
    if (o.mark) c.mark = o.mark;
    if (o.b) { c.b = o.b; c.tier = o.tier; if (o.pair) c.pair = o.pair; if (o.who) c.who = o.who; if (o.folk) c.folk = c.name = o.folk; }
    if (c.t === 'water' && c.b && c.b !== 't') c.t = 'grass';
    if (o.whole) c.whole = 1; if (o.work !== undefined) { c.relic = { i: o.work }; works.push({ i: o.work, k: pk }); }
    if (o.sea && (o.pair === 'mt' || o.b === 't')) sea++;
    if (o.own && !o.seat && (o.b || o.whole)) led.push({ k: pk, f: o.b === 'town' ? 'town' : o.b, w: (o.tier || 0) * 2 + (o.pair ? 1 : 0) + (o.whole ? 1 : 0) + (o.folk ? 3 : 0), from: o.parts && o.parts.length ? o.parts.join(', ') : `${o.held} spaces`, to: title(o, nextAge), why: o.b === 'town' ? 'A bit of everything, so everyone came' : o.pair ? Cap(PAIR[o.pair][1]) : o.whole ? 'All seven held, so it yields more' : '', tier: o.tier, whole: o.whole });
  }
  led.sort((a, b) => b.w - a.w);

  // Footprints between two regions become a road between two spaces.
  const cross = {}; let steps = 0;
  const add = (e, n) => { const [a, b] = e.split('|'), A = parentOf(a), B = parentOf(b); if (A !== B && core[A] && core[B]) cross[EK(A, B)] = (cross[EK(A, B)] || 0) + n; };
  for (const e in G.trail) { add(e, G.trail[e]); steps += G.trail[e]; } for (const e in G.road) add(e, 4);
  const road = {}; for (const e in cross) if (cross[e] >= 3) road[e] = 1;
  const seen = { '0,0': 0 }, qd = ['0,0']; let end = '0,0', len = 0;
  while (qd.length) { const k = qd.shift(); for (const n of nbs(k)) if (road[EK(k, n)] && seen[n] === undefined) { seen[n] = seen[k] + 1; qd.push(n); if (seen[n] > len || seen[n] === len && core[n].mark) { len = seen[n]; end = n; } } }
  let roadL = null;
  if (len >= 2) { const m = core[end].mark, n = m ? `${m.n} Road` : `${(G.parties.slice().sort((a, b) => b.steps - a.steps)[0] || { name: G.clan }).name}'s Road`; G.roads.push({ n, a: nextAge, len }); G.perm.route = (G.perm.route || 0) + 1; roadL = { n, len, steps, edges: Object.keys(road).length }; log(G, `Footpaths became ${n.replace(/^The/, 'the')}.`); }

  // Who we were becomes what we are.
  const ch = charOf(G.tally); ch.a = G.age; ch.T = { ...G.tally }; G.chars.push(ch); G.lvl[ch.p] += 2; G.lvl[ch.s] += 1;
  const trad = []; CK.forEach(f => { const c = G.ageCards.filter(i => CARDS[i].f === f); if (c.length >= 2) { const n = Math.floor(c.length / 2); G.trad[f] += n; trad.push({ f, n, from: c.map(i => CARDS[i].n) }); } });
  const folkL = [];
  const alive = G.rivals.filter(r => r.alive);
  alive.forEach(r => { r.mem = r.raided || r.mem === 'raid' ? 'raid' : r.route ? 'route' : r.mood >= 3 ? 'friend' : r.mem === 'gift' ? 'gift' : r.mem === 'lost' ? 'lost' : r.met ? 'met' : null; if (r.mem) folkL.push({ name: r.name, col: r.col, was: old.age, mem: r.mem, n: landOf(G, r).length }); });
  const avg = alive.reduce((s, r) => s + (r.size = landOf(G, r).length), 0) / (alive.length || 1), old2 = alive.filter(r => r.met).map(r => ({ ...r, seat: parentOf(r.seat), size: r.size / avg }));
  G.sworn.filter(s => s.a === G.age).forEach(s => folkL.push({ name: s.name, mem: s.how === 'oath' ? 'joined' : 'taken' }));

  for (const k in G.cells) if (!G.cells[k].seen && dist(G.cells[k].q, G.cells[k].r) > G.R) delete G.cells[k];
  G.hist.push(old); const keepU = p => p && p.u !== undefined && CARDS[p.u].a === old.age ? p.u : undefined, nWar = G.parties.filter(p => p.kind === 'war').sort((a, b) => (keepU(b) !== undefined) - (keepU(a) !== undefined)).map(p => ({ ...p, u: keepU(p) })), nWay = G.parties.filter(p => p.kind === 'way');
  const carry = { food: Math.min(G.res.food, 40 * sc(G)) * .5, goods: Math.min(G.res.goods, 40 * sc(G)) * .5, lore: Math.min(G.res.lore, loreNeed(G)) * .5 }, spare = { claim: 1 + Math.min(4, G.free.claim), build: 1 + Math.min(3, G.free.build) };
  if (sea) G.perm.sea = 1;
  log(G, `The ${AGES[G.age].name} ended. They called us ${charName(ch)}.`);
  Object.assign(G, { age: nextAge, turn: 1, trail: {}, road, bands: [], units: [], gen: null, plea: 0, projTold: [], corpsTold: [], corpsLast: null, mods: {}, tally: { g: 0, m: 0, t: 0, w: 0, l: 0 }, ageCards: [], stage: 0, built: 0, trialDone: 0, test: Math.floor(rnd(G) * TRIALS[nextAge].length), ready: 0, queue: [], toasts: [], free: spare, done: [], len: 0 });
  G.tally[ch.p] = 2; G.tally[ch.s] = 1; // habits carry over, but can be outgrown
  G.parties = [];
  const lostL = G.lost.filter(l => l.st === 'out').map(l => ({ name: l.name, kind: l.kind }));
  makeWorld(G, core, [...fates(G, ch.p === 'w'), ...old2]); for (const pk in core) { const c = at(G, pk); if (c && c.b && isSea(G, c, 1)) c.t = 'grass'; } // a harbour that woke up far from any shore gets an island of its own
  G.held0 = mine(G).length; projSync(G);
  G.res = { food: Math.round(carry.food + 8 * sc(G)), goods: Math.round(carry.goods + 8 * sc(G)), lore: Math.round(carry.lore) };
  for (const c of mine(G)) reveal(G, c.q, c.r, 1);
  const line = p => p && p.name;
  addParty(G, 'way', '0,0', line(nWay[0])); addParty(G, 'way', '0,0', line(nWay[1]));
  if (nWar.length || ch.p === 'w') addParty(G, 'war', '0,0', line(nWar[0]), nWar[0] && nWar[0].u);
  if (ch.p === 'w' && nWar[1]) addParty(G, 'war', '0,0', line(nWar[1]), nWar[1].u);
  if (ch.p === 't') addParty(G, 'way'); if (ch.p === 'g') G.free.claim += 3; if (ch.p === 'm') G.free.build += 2; if (ch.p === 'l') G.queue.push({ type: 'cards' });
  if (has1(G, 'ghosts')) G.queue.push({ type: 'cards' });
  const dues = GOALS[old.age].filter(g => (G.owed || []).includes(g[0])).map(g => ({ m: g[0], r: g[4] })); G.owed = []; dues.forEach(d => apply(G, d.r, null)); // what the last age's objectives earned
  G.stage = 0; stageCheckQuiet(G); goalsFrom(G);
  return { led, works, dues, lost: lostL, road: roadL, ch, trad, folk: folkL, sea, from: { held: Object.values(old.cells).filter(c => c.own === 'p').length, know: Object.values(old.cells).filter(c => c.seen).length }, to: { held: G.held0, know: Object.values(core).filter(c => c.seen).length } };
}
function stageCheckQuiet(G) { const S = AGES[G.age].stages, n = mine(G).length; while (G.stage < 2 && n >= S[G.stage + 1][1]) G.stage++; }
function contactText(G, r) {
  const n = Cap(rivalName(G, r)), first = !G.age;
  return ({
    raid: `${n} already know your name. They say it the way you say "winter". Someone in their grandparents' time watched your people come over the ridge.`,
    route: `${n} meet you with open gates. The road between you is older than anyone in the room.`,
    friend: `${n} greet you in your own dialect, slightly out of date. Your grandparents were friends.`,
    gift: `${n} bring out a cracked bowl. You gave it to them, a long time ago. It was full.`,
    lost: `They have your eyes. ${n} are descended from the ones who went beyond the frontier and were never looked for. They kept count of the years.`,
    kin: `${n} remember the walk. They ask whether you still have the old drum.`,
    met: `${n}. Your grandparents knew of them, and no more than that.`,
  })[r.mem] || (first ? `Another fire. Another family around it. ${n} have stopped eating to look at you.` : `${n}. Nobody at home has ever heard of them. From their faces, that goes both ways.`);
}
// The first moment with strangers: one kind way, one curious way, and your spears. Which ones depends on who they are.
const KIND = [['Bring something to eat', { food: -3, moodOne: 2 }, 't'], ['Mend something of theirs', { goods: -3, moodOne: 2 }, 'm'], ['Hold out both empty hands', { reveal: 2, moodOne: 1 }, 't'], ['Send the children over first', { lore: 2, moodOne: 1 }, 'g'], ['Give them your second-best cloak', { goods: -5, moodOne: 3 }, 't'], ['Ask to share their fire, and bring the wood', { food: -2, lore: 3, moodOne: 1 }, 'g'], ['Admire the dog', { moodOne: 2 }, 'g']];
const CURIOUS = [['Trade stories', { lore: 4, moodOne: 1 }, 'l'], ['Compare maps, in the dirt', { reveal: 4, moodOne: 1 }, 't'], ['Learn to say hello properly', { lore: 3, moodOne: 2 }, 'l'], ['Ask what they are afraid of', { lore: 5, moodOne: 1 }, 'l'], ['Swap one thing each, without looking', { goods: 5, moodOne: 1 }, 'm'], ['Ask them how they make that', { goods: 3, lore: 3 }, 'm'], ['Tell the joke about the goat', { lore: 2, moodOne: 2 }, 'l']];
const contactOpts = (G, r) => { const h = r ? (r.id * 7 + G.seed + G.age * 5) >>> 0 : 0; return [...(r && r.mem === 'lost' ? [['Say their name aloud, and apologise', { goods: -5, moodOne: 4 }, 'l']] : []), KIND[h % KIND.length], CURIOUS[(h >>> 3) % CURIOUS.length], ['Let them see your spears', { might: 1, goods: 5, moodOne: -2 }, 'w']]; };
