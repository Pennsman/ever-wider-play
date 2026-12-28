// Ever Wider: the lands beyond the frontier, and neighbours who travel, settle and quarrel.
// No DOM in here either. Loaded after rules.js; the two call each other freely.

// ---- Beyond the frontier ----
// There is no edge to the world. Past the age's radius the land keeps generating as people walk into it,
// but anyone who ends a turn out there is on their own. Holding land pushes the frontier out by three spaces.
const EDGE = G => G.R + 14;
const noiseE = (G, g, q, r) => { const d = dist(q, r); return fbm(HX(q, r) * g.fq + 50, HY(q, r) * g.fq + 50, g.s) + .3 * Math.exp(-((d / (G.age > 2 ? 4.6 : 3.4)) ** 2)); };
const noiseM = (g, q, r) => fbm(HX(q, r) * g.fq + 90, HY(q, r) * g.fq + 20, g.s + 99);
function genOf(G) { // older saves have no stored thresholds, so measure them again
  if (G.gen) return G.gen;
  const g = { s: (G.seed ^ (G.age * 7919)) & 0xffffff, fq: [.34, .3, .25, .23, .24, .3][G.age] }, e = [], m = [], R = G.R;
  for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) { e.push(noiseE(G, g, q, r)); m.push(noiseM(g, q, r)); }
  e.sort((a, b) => a - b); m.sort((a, b) => a - b); const n = e.length, w = AGES[G.age].water;
  return G.gen = Object.assign(g, { w: e[Math.floor(n * w)], sw: e[Math.floor(n * (w + .07))], hl: e[Math.floor(n * .8)], mt: e[Math.floor(n * .925)], hi: m[Math.floor(n * .62)], lo: m[Math.floor(n * .17)] });
}
function terrainAt(G, q, r) {
  const g = genOf(G), e = noiseE(G, g, q, r) + (G.age ? 0 : .05), m = noiseM(g, q, r);
  const t = e < g.w ? 'water' : e >= g.mt ? 'mtn' : e >= g.hl ? 'hill' : m > g.hi ? (e < g.sw ? 'marsh' : 'forest') : m < g.lo && G.age ? 'dry' : 'grass';
  return G.age > 1 && t !== 'water' && Math.abs(r) >= G.R - 1 ? 'snow' : t;
}
function ensure(G, q, r, rad) { // make sure the world exists this far around a point
  if (dist(q, r) + rad <= G.R) return;
  for (let a = -rad; a <= rad; a++) for (let b = Math.max(-rad, -a - rad); b <= Math.min(rad, -a + rad); b++) {
    const k = K(q + a, r + b); if (G.cells[k] || dist(q + a, r + b) > EDGE(G)) continue;
    const c = G.cells[k] = { q: q + a, r: r + b, t: terrainAt(G, q + a, r + b), seen: 0, own: null }; if (c.t === 'water') continue;
    const u = rnd(G); if (u > .1) continue;
    const S = SITES.map((s, i) => i).filter(i => SITES[i].a === G.age && SITES[i].far && !(G.farUsed || []).includes(i));
    if (u < .03 && S.length) { const i = pick(G, S); (G.farUsed = G.farUsed || []).push(i); c.site = { s: i }; } else { const M = SITES.map((s, i) => i).filter(i => SITES[i].a === G.age && SITES[i].m && !(G.told || []).includes(i)); if (M.length) { const i = pick(G, M); (G.told = G.told || []).push(i); c.site = { s: i, far: 1 }; } else c.site = { c: pick(G, ['food', 'goods', 'lore']), far: 1 }; }
  }
}
const disc = (k, n) => { const [q, r] = UK(k), o = []; for (let a = -n; a <= n; a++) for (let b = Math.max(-n, -a - n); b <= Math.min(n, -a + n); b++) o.push(K(q + a, r + b)); return o; };
function nearLand(G) { const s = new Set(); for (const c of mine(G)) if (dist(c.q, c.r) > G.R - 3) disc(K(c.q, c.r), 3).forEach(k => s.add(k)); return s; }
const isFar = (G, k, near) => { const [q, r] = UK(k); return dist(q, r) > G.R && !(near || nearLand(G)).has(k); };
function frontier(G) { // the edges between home waters and everything else: [key, side]
  const near = nearLand(G), o = [], safe = new Set(near); disc('0,0', G.R).forEach(k => safe.add(k));
  for (const k of safe) if (dist(...UK(k)) >= G.R) nbs(k).forEach((n, i) => { if (!safe.has(n)) o.push([k, i]); });
  return o;
}
function farTurn(G) {
  const near = nearLand(G);
  if (has1(G, 'stars')) return;
  for (const p of G.parties.slice()) {
    const k = K(p.q, p.r);
    if (at(G, k).own === 'p') { if (p.way) { delete p.way; say(G, `${p.name} is home, and wayward no longer`, 'g'); } continue; }
    if (!isFar(G, k, near)) continue;
    if (!p.way) { p.way = 1; say(G, `${p.name} is wayward now`, 'l'); continue; }
    const u = rnd(G);
    if (u < .25) lose(G, p, 'gone');
    else if (u < .75) { if (--p.hp <= 0) lose(G, p, 'died'); else say(G, `The far lands hurt ${p.name}`, 'w'); }
  }
}
function lose(G, p, how) {
  if (spared(G, p)) return;
  G.parties = G.parties.filter(x => x !== p); const L = { id: G.uid++, name: p.name, kind: p.kind, a: G.age, a0: G.age, t: G.turn, q: p.q, r: p.r, steps: p.steps, how, st: 'out' };
  G.lost.push(L); log(G, `${p.name} went beyond the frontier and did not come back.`); G.queue.push({ type: 'lost', l: L.id });
  if (!G.parties.length) addParty(G, 'way').mv = 0;
}
const lostOf = (G, id) => G.lost.find(l => l.id === id);
function goHome(G, p) { // the shortest way back to your own land
  const D = reach(G, p), own = mine(G), d = k => { const [q, r] = UK(k); return Math.min(...own.map(c => dist(q, r, c.q, c.r))); }; let best, bv = d(K(p.q, p.r));
  for (const k in D) if (!D[k].busy && D[k].prev) { const v = d(k) + D[k].c * .01; if (v < bv) { bv = v; best = k; } }
  return best ? movePartyTo(G, p, best) : null;
}
// When an age turns, everyone lost out there gets one of three fates, in the part of the map where they vanished.
function fates(G, warlike) {
  const foes = [];
  for (const L of G.lost) {
    if (L.st !== 'out' && L.st !== 'camp') continue;
    const again = L.st === 'camp';[L.q, L.r] = UK(parentOf(K(L.q, L.r)));
    const u = rnd(G), f = again ? .15 : L.kind === 'war' || warlike ? .5 : .33;
    if (u < f && !foes.length && !G.rivals.some(r => r.name === L.name)) { L.st = 'foe'; foes.push({ name: L.name, target: K(L.q, L.r), seat: K(L.q, L.r), mood: -3 / .6, mem: 'lost', col: '#7c8796', size: 1, L }); }
    else if (!again && u < f + .33) { L.st = 'back'; L.at = 3 + Math.floor(rnd(G) * 4); }
    else L.st = 'camp';
  }
  return foes;
}
function placeCamps(G) {
  for (const L of G.lost) if (L.st === 'camp') {
    const o = cellsOf(G).filter(c => !c.own && !c.b && !c.mark && !(c.site && (c.site.l || named(c.site))) && c.t !== 'water' && dist(c.q, c.r) <= G.R && dist(c.q, c.r) > 1).sort((a, b) => dist(a.q, a.r, L.q, L.r) - dist(b.q, b.r, L.q, L.r))[0];
    if (o) { o.site = { l: L.id }; L.q = o.q; L.r = o.r; }
  }
}
const siteOf = (G, q) => q.l ? lostSite(lostOf(G, q.l)) : SITES[q.s];

// What a find offers. Meetings beyond the frontier are worth more, and some gifts from the walk raise them too.
function siteOpts(G, q) {
  const T = siteOf(G, q), k = T.m ? (has1(G, 'names') ? 1.5 : 1) * (q.far ? has1(G, 'stars') ? 4 : 2 : 1) : 1; if (k === 1) return T.o;
  const up = e => { const o = { ...e }; for (const r of ['food', 'goods', 'lore']) if (o[r] > 0) o[r] *= k; if (o.win) o.win = up(o.win); if (o.lose) o.lose = up(o.lose); return o; };
  return T.o.map(([n, e, ...z]) => [n, up(e), ...z]);
}

// ---- Neighbours on the move ----
const PACE = [1, 1, 2, 2];
// What a neighbour lives on. Their land feeds them the way yours feeds you, and settling, building and units cost them what they cost you.
// Only DIFF.inc differs: how much they get out of the same land. They keep no hand of discoveries: each one they pay for makes them stronger and better at everything.
const storeOf = (G, r) => r.res || (r.res = { food: Math.round(10 * sc(G)), goods: Math.round(10 * sc(G)), lore: 0 });
const robbed = (G, r, f, g) => { const s = storeOf(G, r); s.food = Math.max(0, s.food - f); s.goods = Math.max(0, s.goods - g); };
const SUIT = { g: ['grass', 'marsh'], m: ['hill', 'forest', 'mtn'], t: [], l: [], w: [] };
function cellBy(G, c) { // food, goods, lore
  const y = [...terY(G, c, 1)], a = G.age, t = c.tier, s = RANKUP[a] * t, x = SUIT[c.b] && SUIT[c.b].includes(c.t) ? 1 : 0; y[0]--;
  if (c.rseat) { y[0] += SEAT[0] + a * 3; y[1] += SEAT[1] + a * 2; y[2] += SEAT[2] + a; } else if (c.b === 'g') y[0] += s + 1 + x; else if (c.b === 'm') y[1] += s + x; else if (isDock(c)) dockY(G, c, t).slice(0, 3).forEach((v, i) => y[i] += v); else if (c.b === 't') { y[1] += Math.ceil(RANKUP[a] / 2) * t; y[2] += Math.floor(RANKUP[a] / 2) * t; } else if (c.b === 'l') y[2] += s; else if (c.b === 'town') for (let i = 0; i < 3; i++) y[i] += t + 1;
  if (c.mark) y[2] += c.mark.lv; return y;
}
const armsOf = (G, r) => G.units.filter(u => u.own === r.id).length + G.bands.filter(b => b.own === r.id).length;
function incomeBy(G, r) {
  const own = landOf(G, r), n = armsOf(G, r), f = difOf(G).inc * (1 + .2 * G.age + .06 * (r.wit || 0)), y = [0, 0, 0]; for (const c of own) cellBy(G, c).forEach((v, i) => y[i] += v);
  if (r.route) y[1] += routePay(G, r); return [y[0] * f - n, y[1] * f - n, y[2] * f - regionsOf(own)];
}
const claimBy = (G, r, n) => (5 + CROWD * Math.max(0, n - (r.start || 1))) * cs(G);
const buildBy = (G, r, c) => c.b ? upCost(G, c) : newCost(G.age, r.made || 0);
const unitBy = (G, r, kind) => (kind === 'war' || kind === 'guard' ? 11 : 9) * cs(G) * (1 + .3 * Math.max(0, armsOf(G, r) - 2));
const gathering = (G, o) => (o.born ?? o.wait) === G.turn - 1; // called up at the end of last turn, on the move from the next one
const landOf = (G, r) => cellsOf(G).filter(c => c.own === r.id);
const unitAt = (G, k) => G.units.find(u => K(u.q, u.r) === k);
const taken = (G, k) => G.parties.some(p => K(p.q, p.r) === k) || G.bands.some(b => K(b.q, b.r) === k) || !!unitAt(G, k);
const uName = (G, u) => `${rival(G, u.own).name} ${UNITS[u.kind].n[G.age]}`;
const news = (G, k, x, f) => { if (at(G, k).seen) { say(G, x, f); log(G, x + '.'); } };
function settleBy(G, r, c, quiet) {
  if (c.site) { if (named(c.site)) { const T = SITES[c.site.s]; c.mark = { n: T.n.replace('{who}', r.name), i: T.i, lv: 1 }; if (!quiet) news(G, K(c.q, c.r), `The ${r.name} found ${c.mark.n.replace(/^The /, 'the ')} first`, 't'); } if (!c.site.l) delete c.site; }
  c.own = r.id;
  if (c.seen && !r.met) meet(G, r, K(c.q, c.r));
}
function meet(G, r, k) { r.met = 1; if (has1(G, 'tongue')) mood(r, 2); G.queue.push({ type: 'contact', id: r.id, k }); log(G, `Met ${rivalName(G, r)}.`); }
const lure = (G, r, c) => { const y = terY(G, c, 1), k = K(c.q, c.r); return (c.t === 'water' ? -1.5 : 0) + y[0] + y[1] + y[2] + (c.t === 'mtn' ? -1.5 : 0) + (nbs(k).some(n => at(G, n) && at(G, n).t === 'water') ? .7 : 0) - kd(k, r.seat) * .3 + rnd(G) * 1.6; };
// Growing outward one space at a time
function expand(G, r, old) { // old: land they already had when the age began
  const own = landOf(G, r), seen = {}; let best, bv = -99;
  for (const c of own) for (const k of nbs(K(c.q, c.r))) {
    const d = at(G, k); if (!d || seen[k]) continue; seen[k] = 1;
    if (d.own || d.t === 'water' && !coastal(G, k, 1) || dist(d.q, d.r) > G.R || dist(d.q, d.r) < 3 || kd(k, r.seat) > 4 + G.age * 1.5 + difOf(G).room || d.site && d.site.l || taken(G, k)) continue;
    const v = lure(G, r, d) - (named(d.site) ? 2 : 0); if (v > bv) { bv = v; best = d; }
  }
  if (!best) return false;
  settleBy(G, r, best); if (old && rnd(G) < difOf(G).home) { best.b = best.t === 'water' ? 't' : rnd(G) < .5 ? r.fam : pick(G, CK); best.tier = 1 + (G.age && rnd(G) < .5 ? 1 : 0); } return best;
}
// A place far enough away to need settlers
function homestead(G, r) {
  const own = landOf(G, r), far = (G.age > 2 ? 8 : 4 + G.age) + difOf(G).room, me = mine(G); let best, bv = -99;
  const o = shuffle(G, cellsOf(G).filter(c => !c.own && c.t !== 'water' && c.t !== 'mtn' && !c.site && dist(c.q, c.r) <= G.R && dist(c.q, c.r) > 3 && kd(K(c.q, c.r), r.seat) <= far + 3)).slice(0, 30);
  for (const c of o) { const k = K(c.q, c.r), n = Math.min(...own.map(x => dist(x.q, x.r, c.q, c.r))); if (n < 2 || n > far || !difOf(G).crowd && me.some(x => dist(x.q, x.r, c.q, c.r) < 2) || taken(G, k)) continue; const v = lure(G, r, c); if (v > bv) { bv = v; best = k; } }
  return best;
}
function send(G, r, kind, to) {
  const cost = kind === 'settle' ? 0 : unitBy(G, r, kind), S = storeOf(G, r); if (S.goods < cost) return;
  const o = landOf(G, r).filter(c => !taken(G, K(c.q, c.r))).sort((a, b) => kd(K(a.q, a.r), to) - kd(K(b.q, b.r), to)), c = kind === 'trade' || kind === 'scout' ? o.find(c => c.rseat) || o[0] : o[0]; if (!c) return;
  const u = { id: G.uid++, own: r.id, kind, q: c.q, r: c.r, to, str: r.str * UNITS[kind].str, t: 0, born: G.turn }; S.goods -= cost; G.units.push(u); return u;
}
function route2(G, u) { // breadth-first path to the unit's goal
  const s = K(u.q, u.r), prev = { [s]: null }, q = [s];
  for (let i = 0; i < q.length && q.length < 700; i++) {
    const k = q[i]; if (k === u.to) { const p = []; for (let x = k; x; x = prev[x]) p.unshift(x); return p; }
    for (const n of nbs(k)) { const c = at(G, n); if (!c || prev[n] !== undefined || c.t === 'water' && !G.age || dist(c.q, c.r) > G.R + 1 || n !== u.to && (taken(G, n) || c.b === 'seat')) continue; prev[n] = k; q.push(n); }
  }
}
const wanderTo = (G, r) => { const near = rnd(G) < .5 ? mine(G).filter(c => c.b !== 'seat') : [], c = near.length ? pick(G, near) : null, o = cellsOf(G).filter(x => !x.own && x.t !== 'water' && dist(x.q, x.r) <= G.R && (c ? dist(x.q, x.r, c.q, c.r) < 3 : kd(K(x.q, x.r), r.seat) < 7)); return o.length ? K(pick(G, o).q, pick(G, o).r) : r.seat; };
function warTarget(G, r, foe) { const S = UK(r.seat), o = landOf(G, foe).filter(c => !c.rseat); return o.length > 2 ? K(...(c => [c.q, c.r])(o.sort((a, b) => dist(a.q, a.r, ...S) - dist(b.q, b.r, ...S))[0])) : null; }

// What a harder world has them do besides: build, stand guard, and come back for their own
const fortBy = (G, r, k) => Math.max(0, ...[k, ...nbs(k)].map(n => at(G, n)).filter(x => x && x.own === r.id && x.b === 'w').map(x => x.tier));
const guardBy = (G, r, k) => G.units.find(u => u.own === r.id && u.kind === 'guard' && !gathering(G, u) && kd(K(u.q, u.r), k) <= 1);
// You won space k. Guards standing on it are gone. Guards who only helped from next door are worn down, and hold where they stand
function guardLost(G, g, k) {
  const here = K(g.q, g.r), n = Cap(uName(G, g)); if (here === k) { drop(G, g); say(G, `${n} were beaten and scattered`, 'w'); log(G, `${n} fell with the land they stood on.`); return; }
  g.str *= .6; g.to = here; say(G, `${n} came to help and were bloodied. They still hold the next space`, 'w'); log(G, `${n} lost people helping next door, and still stand.`);
}
function standOf(G, r, k) { // their strength on a space of theirs, and where it comes from
  const c = at(G, k), base = r.str * (c.rseat ? (G.age ? 1.55 : 1) : .85), g = guardBy(G, r, k), fort = base * difOf(G).fort * fortBy(G, r, k); return { D: base + fort + (g ? g.str : 0), base, fort, g };
}
function workBy(G, r, keep = 0) { // one building paid for, or improved. It stands a turn later. Whoever sees trouble coming builds forts first
  const S = storeOf(G, r), own = landOf(G, r).filter(c => !c.rseat && !c.wip), wary = r.feud || r.mood < 0, max = G.age ? 3 : 2, wet = own.filter(c => !c.b && c.t === 'water' && dockY(G, c, 1).some(v => v)), bare = own.filter(c => !c.b && c.t !== 'water'), low1 = own.filter(c => c.b && c.b !== 'town' && c.tier < max);
  const forts = own.filter(c => c.b === 'w').length, open = c => nbs(K(c.q, c.r)).filter(n => at(G, n) && at(G, n).own !== r.id).length, inc = incomeBy(G, r), poor = inc[0] < 9 * sc(G) ? 'g' : inc[1] < 7 * sc(G) ? 'm' : inc[2] < 3 * sc(G) ? 'l' : null; let c, f;
  if (wet.length && rnd(G) < .3) { f = 't'; c = pick(G, wet); }
  else if (bare.length && (!low1.length || rnd(G) < .6)) {
    const fort = !poor && forts < own.length * (wary ? .3 : .15); f = fort ? 'w' : poor && rnd(G) < .75 ? poor : rnd(G) < .5 ? r.fam : pick(G, CK); c = fort ? bare.sort((p, q) => open(q) - open(p))[0] : bare.find(c => SUIT[f].includes(c.t)) || pick(G, bare);
  } else if (low1.length) c = low1.find(c => c.b === poor) || pick(G, low1); else return false;
  const cost = buildBy(G, r, c); if (S.goods < cost + keep) return false; S.goods -= cost; if (!c.b) r.made = (r.made || 0) + 1; c.wip = c.b ? { f: c.b, up: 1, by: r.id } : { f, by: r.id }; delete c.ruin;
  if (c.seen && r.met && c.wip.f === 'w' && mine(G).some(m => dist(m.q, m.r, c.q, c.r) <= 3)) say(G, `The ${r.name} are ${c.b ? 'strengthening' : 'raising'} ${anA(AGES[G.age].b.w)} near you`, 'w'); return true;
}
const anA = n => { n = n.toLowerCase().replace(/s$/, ''); return (/^(?!uni)[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
function finishBy(G, r) { // what they paid for last turn stands now
  for (const c of landOf(G, r)) if (c.wip) { const { f, up, by } = c.wip; delete c.wip; if (by !== r.id || !c.b !== !up) continue; if (up) c.tier++; else { c.b = f; c.tier = 1; }
    r.str += [.08, .22, .5, 1.1, 2, 3.6][G.age] * (f === 'w' ? 1.5 : 1); r.works = (r.works || 0) + 1; if (c.seen && r.met) log(G, `The ${r.name} ${up ? 'strengthened' : 'raised'} ${anA(bName(G.age, f, c.t))}.`); }
}
function earnBy(G, r) { // the turn's income, and what happens when it is not enough
  const S = storeOf(G, r), y = incomeBy(G, r); S.food += y[0]; S.goods += y[1]; S.lore = Math.max(0, S.lore + y[2]);
  if (S.food < 0) { S.food = 0; const [a, b] = UK(r.seat), c = landOf(G, r).filter(c => !c.b && !c.wip).sort((x, z) => dist(z.q, z.r, a, b) - dist(x.q, x.r, a, b))[0]; if (c) { c.own = null; if (r.met) news(G, K(c.q, c.r), `Hunger: the ${r.name} have given up a space`, 'g'); } }
  if (S.goods < 0) { S.goods = 0; const u = G.units.filter(u => u.own === r.id).pop(); if (u) drop(G, u); }
  const need = (10 + 6 * (r.wit || 0)) * cs(G); if (S.lore >= need) { S.lore -= need; r.wit = (r.wit || 0) + 1; r.str += [.7, 2.4, 5.5, 12, 23, 42][G.age] * difOf(G).str; }
}
function nearFoe(G, r) { // the space of theirs that one of your warbands is closest to
  const own = landOf(G, r); let best, bd = 3; for (const p of G.parties) if (p.kind === 'war' || !G.age && r.mood < 0) for (const c of own) { const d = dist(p.q, p.r, c.q, c.r); if (d < bd) { bd = d; best = K(c.q, c.r); } } return best;
}
function raidBy(G, r, to) { // they call up raiders, for what a warband costs. They are seen a turn before they strike
  const cost = unitBy(G, r, 'war'), S = storeOf(G, r); if (S.goods < cost) return null; S.goods -= cost;
  let s = r.seat; if (difOf(G).near) { const T = to ? [at(G, to)] : mine(G).filter(c => c.b !== 'seat'), o = landOf(G, r).filter(c => !G.bands.some(b => K(b.q, b.r) === K(c.q, c.r))), d = c => Math.min(...T.map(t => dist(t.q, t.r, c.q, c.r))); if (T.length && o.length) { const c = o.map(c => [d(c), c]).sort((a, b) => a[0] - b[0])[0][1]; s = K(c.q, c.r); } }
  const [q, z] = UK(s), b = { id: G.uid++, own: r.id, q, r: z, str: r.str * .68, name: `${r.name} raiders`, col: r.col }; b.wait = G.turn; if (to) b.to = to; G.bands.push(b);
  if (r.met && at(G, s).seen) say(G, to ? `The ${r.name} are coming for the land you took` : `${r.name} raiders are gathering at the border`, 'w'); return b;
}

function folkTurn(G) {
  const a = G.age, Z = difOf(G);
  for (const r of G.rivals) if (r.alive) {
    const my = () => G.units.filter(u => u.own === r.id), cap = (a ? 2 : 1) + Z.crew, S = storeOf(G, r);
    finishBy(G, r); earnBy(G, r);
    for (let i = 0; i < 3 && G.turn >= (r.hold || 0); i++) { // settle while there is food for it: next door, or by sending settlers further off for half as much again
      const n = landOf(G, r).length, cost = claimBy(G, r, n); if (S.food < cost + 2) break; const to = my().length < cap && rnd(G) < .35 && homestead(G, r);
      if (to) { if (S.food < cost * 1.5 || !send(G, r, 'settle', to)) break; S.food -= cost * 1.5; } else if (expand(G, r)) S.food -= cost; else break;
    }
    if (Z.watch) { const g = my().find(u => u.kind === 'guard'), k = r.met && (r.mood < 0 || r.stung > G.turn - 6) && nearFoe(G, r); if (g) { if (k) { g.to = k; g.t = 0; } else if (g.t > 3) { if (at(G, K(g.q, g.r)).seen) say(G, `${Cap(uName(G, g))} have gone home`, 'w'); drop(G, g); } } else if (k && rnd(G) < Z.watch) { const u = send(G, r, 'guard', k); if (u && at(G, K(u.q, u.r)).seen) say(G, `The ${r.name} have sent out ${UNITS.guard.n[a]}`, 'w'); } }
    for (let i = 0; i < 2; i++) if (!workBy(G, r, r.met && r.mood <= -2 ? unitBy(G, r, 'war') : 0)) break; // whoever means to raid saves up for it
    // Quarrels between neighbours flare up and burn out
    if (r.feud && (G.turn > r.feud.t + 10 || !rival(G, r.feud.id).alive)) delete r.feud;
    if (!r.feud && a && G.turn > 4 && rnd(G) < (.03 + .012 * a + (r.fam === 'w' ? .03 : 0)) * Z.feud) {
      const f = G.rivals.filter(x => x !== r && x.alive).sort((x, y) => kd(x.seat, r.seat) - kd(y.seat, r.seat))[0];
      if (f) { r.feud = { id: f.id, t: G.turn }; if (r.met && f.met) { say(G, `The ${r.name} are marching on the ${f.name}`, 'w'); log(G, `The ${r.name} went to war with the ${f.name}.`); if ((f.mood >= 2 || r.mood >= 2) && G.turn > (G.plea || -9) + 7) { G.plea = G.turn; const hurtOne = f.mood >= r.mood; G.queue.push({ type: 'plea', by: hurtOne ? f.id : r.id, vs: hurtOne ? r.id : f.id }); } } }
    }
    if (my().length < cap && rnd(G) < .3) {
      const foe = r.feud && rival(G, r.feud.id), t = foe && warTarget(G, r, foe);
      if (t && !my().some(u => u.kind === 'war')) send(G, r, 'war', t);
      else if (r.route && !my().some(u => u.kind === 'trade')) send(G, r, 'trade', '0,0');
      else if (!my().some(u => u.kind === 'scout')) send(G, r, 'scout', wanderTo(G, r));
    }
  }
  for (const u of G.units.slice()) if (G.units.includes(u)) unitMove(G, u);
}
const drop = (G, u) => { G.units = G.units.filter(x => x !== u); };
function unitMove(G, u) {
  const r = rival(G, u.own), S = sc(G); u.path = [K(u.q, u.r)]; if (u.born === G.turn) return; if (++u.t > (u.kind === 'scout' ? 9 : 16)) return drop(G, u);
  const P = route2(G, u); if (!P) { if (u.kind === 'scout') u.to = wanderTo(G, r); else if (u.t > 3) drop(G, u); return; }
  for (let i = 1; i <= PACE[G.age] && i < P.length; i++) {
    const k = P[i], c = at(G, k);
    if (u.kind === 'trade' && (c.b === 'seat' || c.own === 'p' && c.b === 't')) { const n = Math.round(4 * S); G.res.goods += n; storeOf(G, r).goods += n; say(G, `${Cap(uName(G, u))} arrived: ${n} goods`, 't'); return drop(G, u); }
    if (u.kind === 'war' && c.own === r.feud?.id && k === u.to) return strike(G, u, r, c, k);
    if (taken(G, k)) break;
    u.q = c.q; u.r = c.r; u.path.push(k);
    if (!r.met && c.seen && (c.own === 'p' || nbs(k).some(n => at(G, n) && at(G, n).own === 'p') || G.parties.some(p => kd(K(p.q, p.r), k) <= 2))) meet(G, r, k);
    if (u.kind === 'scout' && c.site && !c.site.l && !c.own && (!named(c.site) || rnd(G) < .3)) { if (!named(c.site)) { news(G, k, `The ${r.name} reached a find before you`, 't'); delete c.site; } else { settleBy(G, r, c); c.own = null; } break; }
    if (u.kind === 'settle' && k === u.to) {
      if (c.own) { u.to = homestead(G, r) || r.seat; if (u.to === r.seat) drop(G, u); return; }
      settleBy(G, r, c);
      if (mine(G).some(m => dist(m.q, m.r, c.q, c.r) <= 4)) news(G, k, `The ${r.name} have settled nearby`, 'g'); return drop(G, u);
    }
    if (u.kind === 'scout' && k === u.to) { u.to = u.t > 5 ? r.seat : wanderTo(G, r); break; }
  }
}
function strike(G, u, r, c, k) {
  const f = rival(G, c.own), win = rnd(G) < winP(u.str, f.str * .7 * (1 + difOf(G).fort * fortBy(G, f, k))), told = r.met && f.met; drop(G, u);
  if (win) { delete c.wip; c.own = r.id; if (c.b && --c.tier <= 0) { c.b = null; c.tier = 0; c.ruin = 1; } f.str *= .96; r.str *= 1.02; } else r.str *= .95;
  if (told) news(G, k, win ? `The ${r.name} took land from the ${f.name}` : `The ${f.name} threw back the ${r.name}`, 'w');
  if (rnd(G) < .35) delete r.feud;
}
// A friend at war asks what you will do. Options: [label, effects, calling, friend's mood, enemy's mood, friend's strength]
const PLEA = [
  ['Send grain and tools', { food: -4, goods: -4 }, 'g', 2, -1, 1.12],
  ['Send your own fighters', { food: -6 }, 'w', 3, -3, 1.3],
  ['Sell blades to both', { goods: 9 }, 'm', -1, -1, 1],
  ['Offer your house for talks', { lore: -4 }, 'l', 1, 1, 0],
  ['Stay out of it', {}, 't', -1, 0, 1],
];
function answer(G, q, o) {
  const f = rival(G, q.by), e = rival(G, q.vs); mood(f, o[3]); mood(e, o[4]); apply(G, o[1], o[2]);
  if (o[5]) f.str *= o[5]; else { delete f.feud; delete e.feud; G.units = G.units.filter(u => u.kind !== 'war' || u.own !== f.id && u.own !== e.id); log(G, `The ${f.name} and the ${e.name} made peace under our roof.`); }
}

// ---- Dealing with people you meet on the road ----
const byUnit = (G, u) => G.parties.find(p => kd(K(p.q, p.r), K(u.q, u.r)) <= 1);
const turnCost = G => Math.round(4 * cs(G));
function unitDeal(G, u, what, p) {
  const r = rival(G, u.own), S = sc(G); if (!r.met) r.met = 1;
  if (what === 'maps') { if (u.done || r.mood < 0) return false; u.done = 1; reveal(G, ...UK(r.seat), 2); reveal(G, u.q, u.r, 2); G.res.lore += Math.round(3 * S); mood(r, 1); tally(G, 'l', .5); tally(G, 't', .5); say(G, `The ${r.name} drew you the way to their home`, 'l'); return true; }
  if (what === 'turn') { if (r.mood < 0 || G.res.goods < turnCost(G)) return false; G.res.goods -= turnCost(G); storeOf(G, r).goods += turnCost(G); r.hold = G.turn + 3; tally(G, 't', .5); say(G, `The ${r.name} settlers turned back, well paid`, 't'); drop(G, u); return true; }
  if (what === 'rob') {
    if (!p || p.mv <= 0) return false; p.mv = 0; const win = rnd(G) < winP(force(G, p, K(u.q, u.r), 'unit'), u.str); did(G, 'fight'); if (win) did(G, 'win'); mood(r, -3); remember(r, 'raid'); tally(G, 'w', 1.5);
    if (win) { scar(G); const n = Math.round(UNITS[u.kind].loot * S * (skill(p).loot ? 2 : 1)); G.res.goods += n; robbed(G, r, 0, n); if (u.kind === 'war' || u.kind === 'guard') r.str *= .93; drop(G, u); say(G, `${p.name} took ${n} goods from the ${r.name}`, 'w'); log(G, `${p.name} robbed the ${r.name} on the road.`); } else { say(G, `The ${r.name} fought ${p.name} off`, 'w'); hurt(G, p, 1); }
    return true;
  }
}
