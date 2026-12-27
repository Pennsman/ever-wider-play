// Ever Wider: screen, input, panels, the zoom-out between ages.
{
const $ = id => document.getElementById(id), cv = $('map'), ctx = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'everwider1';
let G = null, map = null, cam = { x: 0, y: 0, z: 1 }, sel = null, who = null, D = null, long = false, settle = false, cine = null, dirty = true, lens = [], hov = null, anim = [], pulse = null, birds = [], arms = false, DIF = 3;

const IC = {
  food: '<path d="M12 21V9M12 9c0-3 2-5 2-6-3 1-4 3-2 6Zm0 4c-1-3-4-4-6-4 0 3 3 5 6 4Zm0 0c1-3 4-4 6-4 0 3-3 5-6 4Zm0 5c-1-3-4-4-6-4 0 3 3 5 6 4Zm0 0c1-3 4-4 6-4 0 3-3 5-6 4Z" fill="currentColor" stroke="currentColor"/>',
  goods: '<path d="M4 5h11l4 3-4 2v1H4Z M8.500 11h3.500v10H8.500Z" fill="currentColor"/>',
  lore: '<path d="M12 2l2.600 6.800L21.500 9l-5.500 4.300L18 20l-6-4-6 4 2-6.700L2.500 9l6.900-.2Z" fill="currentColor"/>',
  might: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5Z" fill="currentColor"/>',
  t: '<path d="M3 17c4-9 7 2 10-5s5-4 8-7" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><circle cx="4" cy="17" r="2.600" fill="currentColor"/><circle cx="20" cy="6" r="2.600" fill="currentColor"/>',
  town: '<path d="M2 21V11l5-4 5 4 0-6 5-3 5 3v16Z" fill="currentColor"/>',
};
IC.g = IC.food; IC.m = IC.goods; IC.l = IC.lore; IC.w = IC.might;
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const dot = f => `<span class="dot" style="background:${f === 'town' ? '#f3efdc' : CALL[f].col}">${ic(f)}</span>`;
const RN = ['food', 'goods', 'lore', 'might'], RC = ['#f0c94e', '#ff9160', '#b4a3ff', '#ff7a8c'];
const ys = (y, sign = true) => `<span class="y">${y.map((v, i) => v ? `<span style="color:${RC[i]}" title="${RN[i]}">${ic(RN[i])}${sign && v > 0 ? '+' : ''}${v}</span>` : '').join('') || '<span>No yield</span>'}</span>`;
const num = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : n >= 1e4 ? Math.round(n / 1e3) + ',000' : n.toLocaleString('en');
const pn = p => [p.name, `${p.name}'s line`, `House ${p.name}`, `The ${p.name}`][G.age]; // the same families, ages apart
const A = () => AGES[G.age], P = () => palOf(G.age), hi = a => alpha(P().pen || '#ffffff', a);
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
    else if (k === 'start') { const n = AGES[0].b[v].toLowerCase(); o.push(`${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n} stands beside your first hearth`); } else if (k === 'mark') o.push(`${v[0].replace(/^The /, 'the ')} stands near your home, a named place to hold`);
    else if (k === 'kin') o.push('a neighbour begins as a friend'); else if (k === 'foe') o.push('a neighbour begins as an enemy'); else if (k === 'winter') o.push('the first winters bite half as hard'); else if (k === 'boats') o.push('you can cross water in the Hearth Age'); else if (k === 'build') o.push(`building ${-v}% cheaper in the Hearth Age`);
    else if (k === 'home') o.push(`${both(Object.keys(v).map(t => GN[t]))} around your home`);
    else if (k === 'mv') o.push(`+${v} movement`); else if (k === 'sight') o.push('see further'); else if (k === 'card') o.push('a discovery'); else if (k === 'party') o.push(v === 'war' ? G && G.age ? `a new ${A().party[1].toLowerCase()} joins you` : 'a party of hunters joins you' : 'a new party joins you'); else if (k === 'area') o.push('reveals the land where they were lost');
    else if (k === 'ground') o.push(byVal(v).map(([n, t]) => `everyone fights ${pc100(n)} stronger ${onGround(t)}`).join(', ') + ', for good');
    else if (k === 'fight') o.push('a fight'); else if (k === 'perm') o.push(permText(v)); }
  return o.join(', ');
}
const pc100 = v => `${Math.round(v * 100)}%`, both = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
const byVal = t => { const o = {}; for (const k in t) (o[t[k]] = o[t[k]] || []).push(k); return Object.keys(o).map(Number).sort((a, b) => b - a).map(v => [v, o[v]]); };
const GN = { grass: 'meadow', forest: 'forest', hill: 'hills', mtn: 'mountains', marsh: 'marsh', water: 'water', dry: 'drylands', snow: 'tundra' }, onGround = l => (/forest|marsh|mtn/.test(l[0]) ? 'in ' : 'on ') + both(l.map(k => GN[k]));
function perkText(u) { // what a unique unit is good at
  const P = CARDS[u].p, o = P.t ? byVal(P.t).map(([v, l]) => `+${pc100(v)} ${onGround(l)}`) : [], add = (v, x) => { if (v) o.push(`+${pc100(v)} ${x}`); };
  for (const f in P.db || {}) { const n = A().b[f].toLowerCase(); add(P.db[f], `defending ${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`); } add(P.d, 'defending'); add(P.own, 'on your own land'); add(P.coast, 'beside water'); add(P.seat, 'against seats'); add(P.fort, 'against forts'); add(P.band, 'against raiders'); add(P.unit, 'against travellers'); add(P.far, 'in faraway lands');
  if (P.mv) o.push(`+${P.mv} movement`); if (P.hp) o.push(`+${P.hp} health`); if (P.heal) o.push('heals anywhere'); if (P.loot) o.push('double loot'); return o.join(', ');
}
const partyKind = p => p.u === undefined ? A().party[p.kind === 'war' ? 1 : 0] : CARDS[p.u].n;
const why = (p, k, how) => edges(G, p, k, how).map(([v, x]) => `+${pc100(v)} ${x}`).join(', ');
const permText = v => Object.keys(v).map(k => k[0] === '#' ? `everyone fights ${pc100(v[k])} stronger ${onGround([k.slice(1)])}` : ({ route: `routes pay ${v[k]} more`, might: `+${v[k]} might`, claim: `settling ${-v[k]}% cheaper`, build: `building ${-v[k]}% cheaper`, mv: `+${v[k]} movement`, sight: `everyone sees ${v[k]} further` })[k] || `${A().b[k[0]].toLowerCase()} yields +${v[k]}`).join(', ') + ', for good';

// ---- Camera and drawing ----
let W = 0, H = 0, dpr = 1;
function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
addEventListener('resize', () => { size(); if (G) panels(); });
const scr = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2], wld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.y];
const homeZ = () => Math.max(.86, Math.min(1.5, Math.min(W, 1150) / 760));
function clampCam() { const b = map ? Math.max(map.W, map.H) / 2 : S * 1.75 * G.R; cam.z = Math.max(.32, Math.min(2.6, cam.z)); cam.x = Math.max(-b, Math.min(b, cam.x)); cam.y = Math.max(-b * .9, Math.min(b * .9, cam.y)); }
const rebake = () => { map = bake(G, W < 700 ? 1.5 : 2, true, map, true); map.folk = peopleOf(G, map.live); dirty = false; const near = nearLand(G); const kn = k => disc(k, 2).some(n => G.cells[n] && G.cells[n].seen); map.front = frontier(G).filter(([k]) => kn(k)); map.names = []; for (const [k, i] of map.front) { const n = nbs(k)[i], o = nbs(n)[i]; if (map.names.length < 5 && !map.names.some(m => kd(m, o) < 9) && !(G.cells[o] && G.cells[o].seen)) map.names.push(o); } { const p = new Path2D(), on = {}; for (const k in G.cells) if (G.cells[k].seen) on[parentOf(k)] = 1; for (const k in G.cells) if (on[parentOf(k)] && G.cells[k].seen) flowerEdges(p, k, 1); map.fl = p; } map.far = new Set(Object.keys(G.cells).filter(k => isFar(G, k, near))); };
function blit(m) { ctx.drawImage(m.cv, -m.W / 2, -m.H / 2, m.W, m.H); }
function frame(t) {
  requestAnimationFrame(frame);
  if (!G) return; if (cine) return cine(t); if (dirty) rebake();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = P().fog; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); drawFog(ctx, G.age, cam.x, cam.y, (W + H) / cam.z); blit(map); stir(t);
  overlay(t);
}
function stir(t, z = cam.z, x = cam.x, y = cam.y) { alive(ctx, G, map, still ? 9000 : t, { x, y, z, w: W / z / 2, h: H / z / 2, still }); }
function overlay(t) {
  const c = ctx, acc = P().acc;
  if (settle) for (const k in G.cells) if (canClaim(G, k)) { const [x, y] = pxk(k); hexPath(c, x, y, S * .84); c.fillStyle = hi(.16); c.fill(); c.setLineDash([6, 5]); c.strokeStyle = hi(1); c.lineWidth = 2.4; c.stroke(); c.setLineDash([]); c.fillStyle = hi(1); c.fillRect(x - 7, y - 1.6, 14, 3.2); c.fillRect(x - 1.6, y - 7, 3.2, 14); }
  // The frontier: past this line, people get lost
  if (map.front && !long) { c.beginPath(); for (const [k, i] of map.front) { const [x, y] = pxk(k), a = CORN[i], b = CORN[(i + 1) % 6]; c.moveTo(x + a[0] * S, y + a[1] * S); c.lineTo(x + b[0] * S, y + b[1] * S); } c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(30,20,60,.45)'; c.stroke(); c.setLineDash([9, 11]); c.lineWidth = 2.6; c.strokeStyle = 'rgba(214,200,255,.8)'; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
  // Flowers of seven: always faintly there, strong in the Long view, and clear round the space you chose
  if (map.fl && !(long && G.age < 3)) { c.lineCap = 'round'; c.strokeStyle = 'rgba(10,18,22,.13)'; c.lineWidth = 3.6; c.stroke(map.fl); c.strokeStyle = 'rgba(255,250,230,.36)'; c.lineWidth = 1.5; c.stroke(map.fl); c.lineCap = 'butt'; }
  if (long && G.age < 3) flowers(c);
  if (sel && !long && G.cells[sel] && G.cells[sel].own === 'p') { c.beginPath(); for (const [a, b] of rimOf(kidsOf(...UK(parentOf(sel))))) { c.moveTo(...a); c.lineTo(...b); } c.lineCap = 'round'; c.strokeStyle = 'rgba(10,16,20,.5)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = alpha(acc, .95); c.lineWidth = 2.6; c.stroke(); c.lineCap = 'butt'; }
  if (arms) heat(c);
  if (D && who) for (const k in D) { if (!D[k].prev || D[k].busy) continue; const [x, y] = pxk(k), far = map.far.has(k); hexPath(c, x, y, S * .86); c.fillStyle = far ? 'rgba(170,130,255,.24)' : hi(.13); c.fill(); c.strokeStyle = far ? 'rgba(205,185,255,.8)' : hi(.6); c.lineWidth = 1.5; c.stroke(); }
  if (D && who && hov && D[hov] && D[hov].prev) { const p = pathTo(D, hov).flatMap(k => pxk(k)); c.setLineDash([3, 9]); c.lineCap = 'round'; line(c, hi(1), 4.5, ...p); c.setLineDash([]); c.lineCap = 'butt'; }
  if (who) for (const k of nbs(K(who.q, who.r))) if (canAttack(G, who, k)) { const [x, y] = pxk(k); hexPath(c, x, y, S * .84); c.strokeStyle = '#ff5a5a'; c.lineWidth = 3; c.stroke(); }
  if (hov && G.cells[hov] && G.cells[hov].seen) { const [x, y] = pxk(hov); hexPath(c, x, y, S * .97); c.strokeStyle = hi(.75); c.lineWidth = 2; c.stroke(); }
  if (sel) { const [x, y] = pxk(sel); hexPath(c, x, y, S); c.strokeStyle = hi(1); c.lineWidth = 3.6; c.stroke(); }
  // names
  c.textAlign = 'center'; const fs = Math.min(17, 13 / cam.z); c.font = `700 ${fs}px "Alegreya Sans", sans-serif`; c.lineJoin = 'round';
  const label = (x, y, s, col) => { c.strokeStyle = 'rgba(10,16,20,.82)'; c.lineWidth = fs * .3; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  if (cam.z > .55) for (const r of G.rivals) if (r.alive && r.met && G.cells[r.seat].seen) { const [x, y] = pxk(r.seat); label(x, y - S * .86, r.name, shade(r.col, .55)); }
  if (cam.z > .78 && !long) for (const k in G.cells) { const e = G.cells[k]; if (e.mark && e.seen) { const [x, y] = pxk(k); label(x, y + S * .78, e.mark.n, '#fff3cf'); } }
  for (const L of G.lost) if (L.st === 'out' && L.a === G.age && G.cells[K(L.q, L.r)] && G.cells[K(L.q, L.r)].seen) { const [x, y] = PX(L.q, L.r); cairn(c, x, y); if (cam.z > .6) label(x, y + S * .72, `${L.name}, last seen`, '#d9ccff'); }
  if (!long && cam.z > .4) { c.font = `700 ${fs * 1.15}px Eczar, Georgia, serif`; for (const k of map.names) { const [x, y] = pxk(k); label(x, y + 5, 'Faraway lands', '#c9b8ff'); } }
  // hearth smoke
  if (!still) { const [x, y] = [G.age ? 6 : -2, G.age ? -34 : -4]; for (let i = 0; i < 4; i++) { const f = (t / 3600 + i / 4) % 1; ell(c, `rgba(255,255,255,${.3 * (1 - f)})`, x + f * 13 + Math.sin(f * 7 + i) * 3, y - f * 46, 3 + f * 8); } }
  for (const b of G.bands) if (G.cells[K(b.q, b.r)].seen) { const [x, y] = PX(b.q, b.r); drawBand(c, b, x, y, G.age, G.cells[K(b.q, b.r)].t === 'water', still ? 0 : t); }
  const spot = o => { let [x, y] = PX(o.q, o.r), k = K(o.q, o.r); const m = anim.find(a => a.id === o.id); if (m) { const f = (t - m.t0) / m.ms; if (f >= m.p.length - 1) anim = anim.filter(a => a !== m); else if (f >= 0) { const i = Math.floor(f), u = f - i, [a, b] = pxk(m.p[i]), [d, e] = pxk(m.p[i + 1]); x = a + (d - a) * u; y = b + (e - b) * u - Math.sin(u * Math.PI) * 5; k = m.p[u < .5 ? i : i + 1]; } } return [x, y, G.cells[k]]; };
  for (const u of G.units) { const [x, y, e] = spot(u); if (e.seen) drawUnit(c, u, rival(G, u.own).col, x, y, G.age, e.t === 'water', still ? 0 : t); }
  for (const p of G.parties.slice().sort((a, b) => a.r - b.r)) { const [x, y, e] = spot(p); drawParty(c, { ...p, mv: GO.has(p.id) ? 1 : 0 }, x, y, G.age, e.t === 'water', still ? 0 : t, p === who, acc); }
  if (long && G.age < 3) flowerNames(c);
  if (arms) strengths(c, spot);
  if (pulse && t < pulse.t + 1500) { const f = (t - pulse.t) / 1500, [x, y] = pxk(pulse.k); if (f > 0) { hexPath(c, x, y, S * (1 + f * 1.3)); c.strokeStyle = alpha(pulse.c || '#ffffff', 1 - f); c.lineWidth = 6 * (1 - f) + 1; c.stroke(); } }
  if (!still) { // a few birds
    if (birds.length < 2 && Math.random() < .002) birds.push({ x: cam.x - W / cam.z * .6, y: cam.y + (Math.random() - .5) * H / cam.z * .7, t }); birds = birds.filter(b => t - b.t < 22000);
    for (const b of birds) for (let i = 0; i < 5; i++) { const X = b.x + (t - b.t) * .07 - Math.abs(i - 2) * 13, Y = b.y + (i - 2) * 11, w = Math.sin(t / 130 + i) * 3.4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(X - 5, Y - w); c.lineTo(X, Y); c.lineTo(X - 5 + 10, Y - w); c.stroke(); }
  }
}
function flowerEdges(c, k, soft) { const p = parentOf(k), [x, y] = pxk(k); nbs(k).forEach((n, i) => { if (parentOf(n) === p || soft && !(G.cells[n] && G.cells[n].seen && k < n)) return; const a = CORN[i], b = CORN[(i + 1) % 6]; c.moveTo(x + a[0] * S, y + a[1] * S); c.lineTo(x + b[0] * S, y + b[1] * S); }); }
function flowers(c) { // the Long View: what each flower would become if the age turned now
  const ps = {}; for (const k in G.cells) if (G.cells[k].seen) ps[parentOf(k)] = 1;
  for (const pk in ps) { const o = forecast(G, pk); if (!o.own) continue; c.fillStyle = alpha(o.b && CALL[o.b] ? CALL[o.b].col : '#fff2c4', .3); for (const k of kidsOf(...UK(pk))) if (G.cells[k]) { hexPath(c, ...pxk(k), S + .5); c.fill(); } }
  c.lineCap = 'round'; for (const [w, col] of [[8, 'rgba(8,14,18,.55)'], [3.4, '#fff']]) { c.beginPath(); for (const k in G.cells) if (ps[parentOf(k)]) flowerEdges(c, k); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.lineCap = 'butt';
}
function flowerNames(c) {
  const ps = {}; for (const k in G.cells) if (G.cells[k].seen) ps[parentOf(k)] = 1; c.lineJoin = 'round';
  for (const pk in ps) { const o = forecast(G, pk), [x, y] = pxk(kidsOf(...UK(pk))[0]); if (o.n < 4) continue; const s = o.own ? title(o, G.age + 1) + (o.tier && o.b !== 'seat' ? `, rank ${o.tier}` : '') : o.mark ? o.mark.n : o.seen > 2 ? TERR[o.t].name : ''; if (!s) continue;
    if (!o.own && !o.mark) { c.font = '700 13px "Alegreya Sans", sans-serif'; c.textAlign = 'center'; c.strokeStyle = 'rgba(8,14,18,.75)'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(s, x, y + 4); c.fillStyle = 'rgba(255,250,232,.85)'; c.fillText(s, x, y + 4); continue; }
    c.font = '700 15px Eczar, Georgia, serif'; const w = c.measureText(s).width + 20; c.fillStyle = o.own ? P().panel : 'rgba(10,20,25,.6)'; c.beginPath(); c.roundRect(x - w / 2, y - 14, w, o.own ? 36 : 25, 6); c.fill(); c.fillStyle = o.b && CALL[o.b] ? CALL[o.b].col : '#fff6dc'; c.textAlign = 'center'; c.fillText(s, x, y + 4);
    if (o.work !== undefined) { const n = PROJECTS[o.work].n.replace(/^The /, 'with the '); c.font = '700 12px "Alegreya Sans", sans-serif'; c.strokeStyle = 'rgba(8,14,18,.8)'; c.lineWidth = 4; c.strokeText(n, x, y + 36); c.fillStyle = '#fff6dc'; c.fillText(n, x, y + 36); }
    if (o.own) for (let i = 0; i < 7; i++) { c.fillStyle = i < o.held ? P().acc : 'rgba(255,255,255,.25)'; c.fillRect(x - 31 + i * 9, y + 11, 7, 5); } }
}

// The military view: how well each space would hold, and how strong everyone is
function heat(c) {
  const T = threatOf(G).s; for (const k in G.cells) { const e = G.cells[k]; if (!e.seen) continue; const [x, y] = pxk(k); hexPath(c, x, y, S * .97);
    if (e.own === 'p') { const p = shelter(G, k) || e.b === 'seat' ? 1 : 1 - winP(T, guardOf(G, k).D); c.fillStyle = `hsla(${Math.round(4 + 146 * Math.max(0, Math.min(1, (p - .15) / .7)))},70%,45%,.5)`; } else if (typeof e.own === 'number') { const r = rival(G, e.own); c.fillStyle = alpha(r.col, .42); } else c.fillStyle = 'rgba(14,20,28,.42)'; c.fill(); }
}
function strengths(c, spot) {
  for (const k in G.cells) { const e = G.cells[k]; if (!e.seen || !e.own) continue; const [x, y] = pxk(k), z = cam.z < .6 ? 1.25 : 1; if (e.own === 'p') { const w = shelter(G, k), p = e.b === 'seat' || w ? 1 : 1 - winP(threatOf(G).s, guardOf(G, k).D); if (e.b === 'seat') continue; badge(c, x, y + 20, guardOf(G, k).D, p > .66 ? '#2c7a4b' : p > .4 ? '#a8741a' : '#a8323c', z); if (w) { c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.strokeRect(x - 15 * z, y + 8 * z, 30 * z, 1); } } else { const r = rival(G, e.own); badge(c, x, y + (e.rseat ? 6 : 14), defence(G, k), shade(r.col, -.35), e.rseat ? 1.35 * z : z); } }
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
  if (k === 'enter') end(); else if (k === 'n' || k === ' ') { e.preventDefault(); next(); } else if (k === 'e' && who) (who.way || isFar(G, K(who.q, who.r)) ? homeward : explore)(); else if (k === 'l') toggleLong(); else if (k === 'm') toggleArms(); else if (k === 'p' && sel && G.cells[sel].own === 'p') flowerCard(parentOf(sel)); else if (k === 's') toggleSettle(); else if (k === 'escape') { sel = null; pickParty(null); settle = false; refresh(); }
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
  if (long && !who && c.own === 'p') return flowerCard(parentOf(k));
  if (p && p !== who) { pickParty(p); sel = null; refresh(); return; }
  if (!c.seen) { sel = null; pickParty(null); return refresh(); }
  if (!(who && canAttack(G, who, k))) { if (!(who && typeof c.own === 'number' && kd(K(who.q, who.r), k) <= 1)) pickParty(null); }
  sel = sel === k ? null : k; lens = []; if (sel && W <= 820) { const [x, y] = pxk(sel); if (scr(x, y)[1] > H * .4) { cam.y = y + H * .2 / cam.z; clampCam(); } } refresh();
}
let GO = new Set(); // parties that can still walk somewhere
function spent(p) { if (!canGo(G, p) && !canStrike(G, p)) setTimeout(() => { if (who === p && !G.queue.length && $('veil').hidden) next(true); }, 380); }
function pickParty(p) { who = p; D = p && p.mv > 0 ? reach(G, p) : null; }
function look(k, z) { const [x, y] = pxk(k); cam.x = x; cam.y = y; if (z) cam.z = z; clampCam(); }
function animate(p, path) { if (path && path.length > 1 && !still) anim = anim.filter(a => a.id !== p.id).concat({ id: p.id, p: path, t0: performance.now(), ms: Math.min(150, 520 / path.length) }); }
function walk(p, k) { const path = movePartyTo(G, p, k); animate(p, path); sel = null; after(); if (G.parties.includes(p)) pickParty(p); spent(p); refresh(); }
function explore() { if (!who || !canGo(G, who)) return; const p = who; const path = exploreMove(G, p); if (!path) return toast('Nothing left to explore on this side of the frontier', 't'); animate(p, path); after(); pickParty(G.parties.includes(p) ? p : null); spent(p); refresh(); }
function homeward() { const p = who, path = goHome(G, p); if (!path) return toast('No way closer to home this turn', 'g'); animate(p, path); after(); pickParty(G.parties.includes(p) ? p : null); refresh(); }
function next(quiet) { const l = G.parties.filter(p => canGo(G, p)), i = l.indexOf(who), p = l[(i + 1) % l.length]; if (p && p !== who) { pickParty(p); sel = null; const [x, y] = scr(...PX(p.q, p.r)); if (x < 80 || y < 100 || x > W - 80 || y > H - 150) look(K(p.q, p.r)); } else if (!p) { pickParty(null); } refresh(); }
function toggleLong() { if (G.age > 2) return; long = !long; arms = false; refresh(); }
function toggleArms() { arms = !arms; long = false; refresh(); }
function toggleSettle() { settle = !settle; if (settle) { pickParty(null); sel = null; } refresh(); }
function doClaim(k) { if (claim(G, k)) { cheer(k, 3); pulse = { k, t: performance.now(), c: P().acc }; if (settle && !G.free.claim && G.res.food < claimCost(G)) settle = false; after(); refresh(); return true; } toast(`Settling costs ${claimCost(G)} food`, 'g'); }
function after() { goalCheck(G); dirty = true; toasts(); if (who && !G.parties.includes(who)) pickParty(null); save(); pump(); }

// ---- Panels ----
function refresh() { if (who) pickParty(G.parties.includes(who) ? who : null); panels(); }
function theme() { const p = P(), r = document.documentElement.style; r.setProperty('--panel', p.panel); r.setProperty('--panel2', p.panel2); r.setProperty('--ink', p.ink); r.setProperty('--acc', p.acc); r.setProperty('--fog', p.fog); }
function panels() {
  GO = new Set(G.parties.filter(p => canGo(G, p)).map(p => p.id)); const st = p => p.way ? 'Wayward' : GO.has(p.id) ? 'Can move' : canStrike(G, p) ? 'Can attack' : 'Done';
  const a = A(), inc = income(G), need = loreNeed(G), win = winterCost(G), f = inc.food - win;
  $('agename').textContent = a.name; $('agesub').textContent = `${a.stages[G.stage][0]}, ${a.unit} ${G.turn}${isWinter(G) ? ' (winter)' : ''}`;
  $('res').innerHTML = `<span class="r" title="Food: settles new spaces" style="color:${RC[0]}">${ic('food')}${Math.floor(G.res.food)}<small class="${f < 0 ? 'bad' : ''}">${f >= 0 ? '+' : ''}${f}</small></span><span class="r" title="Goods: build and recruit" style="color:${RC[1]}">${ic('goods')}${Math.floor(G.res.goods)}<small>+${inc.goods}</small></span><span class="r" title="Lore: fills toward the next discovery" style="color:${RC[2]}">${ic('lore')}${Math.floor(G.res.lore)}<i><u style="width:${Math.min(100, G.res.lore / need * 100)}%"></u></i><small>of ${need}, +${inc.lore}</small></span><span class="r" title="Might: strength of your parties and borders" style="color:${RC[3]}">${ic('might')}${might(G)}</span>`;
  const gs = goals(G), T = trialOf(G), left = T.at - G.turn, ok = canTurnAge(G), late = G.ready && !ok, m = v => Math.floor(metric(G, v));
  $('goals').innerHTML = arms ? armsPanel() : `<h2>${G.age < 3 ? `Toward the ${AGES[G.age + 1].name}` : 'Choose your ending'}</h2><p>${G.age < 3 ? `Any three of these. ${gs.filter(g => g.ok).length} done.` : G.trialDone ? 'Reach any one of these.' : `Reach any one of these. Endings open after ${T.n.replace(/^The /, 'the ')}.`}</p>` + gs.map(g => `<div class="g ${g.ok ? 'ok' : ''}"><div><span>${g.x}</span><b>${g.ok ? 'Done' : `${Math.floor(g.v)}/${g.n}`}</b></div><i><u style="width:${Math.min(100, g.v / g.n * 100)}%"></u></i></div>`).join('')
    + (G.trialDone ? '' : `<div class="trial"><b>${T.n} comes in ${pl(left, a.unit)}</b>${[T.a, T.b].map(x => `<span class="${m(x[1]) >= x[2] ? 'ok' : ''}">${x[0]} (${m(x[1])})</span>`).join('or')}</div>`)
    + projPanel()
    + (giftOf(G) ? `<div class="trial gifted"><b>${giftOf(G).n}</b><span>${giftOf(G).d}</span></div>` : '')
    + (ok || late ? `<button class="go" id="turnB">Turn the age</button>` : `<p id="hint">${hint()}</p>`);
  if ($('turnB')) $('turnB').onclick = turning; if ($('armsX')) $('armsX').onclick = toggleArms; $('goals').querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { look(heart(b.dataset.pk)); flowerCard(b.dataset.pk); });
  $('crew').innerHTML = G.parties.map(p => `<button class="p ${p === who ? 'on' : ''} ${GO.has(p.id) || canStrike(G, p) ? '' : 'done'}" data-p="${p.id}" aria-label="${pn(p)}, ${p.way ? 'wayward, ' : ''}${GO.has(p.id) ? 'can move' : canStrike(G, p) ? 'can attack' : 'done'}"><canvas width="72" height="72"></canvas><span>${pn(p)}<small>${st(p)}</small></span></button>`).join('');
  $('crew').querySelectorAll('.p').forEach(b => { const p = G.parties.find(p => p.id == b.dataset.p), c = b.firstChild.getContext('2d'); c.scale(1.9, 1.9); drawParty(c, { ...p, mv: 0, hp: 9 }, 19, 23, G.age, G.age === 3 && G.cells[K(p.q, p.r)].t === 'water', 0, false, P().acc); b.onclick = () => { pickParty(p); sel = null; look(K(p.q, p.r)); refresh(); }; });
  const cw = recruitCost(G, 'way'), cr = recruitCost(G, 'war'), cc = claimCost(G);
  $('acts').innerHTML = `<button class="a ${settle ? 'on' : ''}" id="aS" ${!G.free.claim && G.res.food < cc ? 'disabled' : ''}>Settle<small>${G.free.claim ? `${G.free.claim} free` : ic('food') + cc}</small></button><button class="a" id="aW" ${G.res.goods < cw ? 'disabled' : ''}>${a.party[0]}<small>${ic('goods')}${cw}</small></button><button class="a" id="aR" ${!G.age && G.res.goods < cr ? 'disabled' : ''}>${G.age ? 'Muster' : a.party[1]}<small>${ic('goods')}${cr}</small></button>${G.age < 3 ? `<button class="a ${long ? 'on' : ''}" id="aL">Long view<small>${long ? 'Showing' : 'See ahead'}</small></button>` : ''}<button class="a ${arms ? 'on' : ''}" id="aM">Military<small>${arms ? 'Showing' : 'Strengths'}</small></button>`;
  $('aS').onclick = toggleSettle; if ($('aL')) $('aL').onclick = toggleLong; $('aM').onclick = toggleArms;
  $('aW').onclick = () => rec('way'); $('aR').onclick = () => G.age ? muster() : rec('war');
  $('endT').textContent = `End ${a.unit}`; const mv = GO.size; const nr = nearLand(G), risk = G.parties.filter(p => p.way && isFar(G, K(p.q, p.r), nr)).length; $('endS').textContent = risk ? `${risk} wayward, at risk` : mv ? `${mv} can still move` : 'Everyone has moved';
  inspector();
}
function muster() { // the ordinary warband, the unit from the last age, the unit from this one, and what could still be learned
  const S0 = 4 * Math.sqrt(sc(G)) + might(G) * .5, row = (u, tag) => { const cost = recruitCost(G, 'war', u); return { f: u === undefined ? 'w' : CARDS[u].f, u, b: `${u === undefined ? A().party[1] : CARDS[u].n}, ${cost} goods`, s: `Strength ${Math.round(S0 * corpsStr(G, u))}. ${tag}`, off: G.res.goods < cost, go: () => rec('war', u) }; };
  const L = corpsNow(G), now = L.find(u => CARDS[u].a === G.age), g = {}; for (const t in GN) { const v = Math.min(.75, mod(G, '#' + t)); if (v) g[t] = Math.round(v * 100) / 100; }
  const list = corpsList(G).map(u => { const q = CARDS[u].q.map(([x, r]) => [x, need(G, r), r.n || 1]); return { u, q, ok: q.every(([, v, n]) => v >= n) }; }).sort((a, b) => b.ok - a.ok || CARDS[a.u].r - CARDS[b.u].r);
  modal({ free: 1, h: 'Muster', x: G.parties.filter(p => p.kind === 'war').length ? '' : 'Nobody is under arms.', opts: [row(undefined, 'No special skills'), ...L.map(u => row(u, CARDS[u].a === G.age ? perkText(u) : `${perkText(u)}. From the ${AGES[CARDS[u].a].name}`))],
    foot: `<div class="fl"><b>Ground you know.</b> ${Object.keys(g).length ? `Everyone fights ${byVal(g).map(([v, l]) => `${pc100(v)} stronger ${onGround(l)}`).join(', ')}.` : 'None yet. Discoveries, finds and events can teach your people to fight on certain ground.'}</div>`
      + (now !== undefined ? '' : `<h3>Unique units of the ${A().name}</h3><p>You can learn one of these this age. When your country is ready for one, it can turn up in a discovery.</p><div class="corps">${list.map(({ u, q, ok }) => `<div class="cu ${ok ? 'ok' : ''}"><canvas data-u="${u}"></canvas><span><b>${CARDS[u].n}</b><small>${perkText(u)}</small>${q.map(([x, v, n]) => `<small class="q ${v >= n ? 'ok' : ''}">${v >= n ? '✓' : '○'} ${x}${n > 1 ? ` (${v}/${n})` : ''}</small>`).join('')}</span></div>`).join('')}</div>`), go: 'Back', then: refresh, wire: portraits });
}
function portraits(c) { c.querySelectorAll('canvas[data-u]').forEach(v => { v.width = v.height = 128; const x = v.getContext('2d'); x.scale(2.3, 2.3); drawParty(x, { u: +v.dataset.u, kind: 'war', id: +v.dataset.u, mv: 0, hp: 9 }, 25, 33, G.age, false, 0, false, P().acc); }); }
function rec(k, u) { const p = recruit(G, k, u); if (p) { toast(`${pn(p)} joins you, and can move next ${A().unit}`, k === 'war' ? 'w' : 't'); after(); refresh(); } }
function hint() {
  const mv = GO.size;
  if (G.age === 0 && G.turn === 1) return mv ? 'Choose a person at the bottom, then a pale space to walk to. "?" marks something to find.' : G.free.claim || G.res.food >= claimCost(G) ? 'You have food. Press Settle and choose a space with a plus sign.' : 'Select one of your own spaces to build on it.';
  if (G.age === 0 && G.turn < 5 && !G.built) return 'You have goods to spend. Select a space you hold and build something.';
  if (G.age === 0 && G.turn === 5) return 'Try the Long view. It shows how your spaces will fold together when the age ends.';
  if (G.parties.some(p => p.way)) return 'Someone is wayward. End a turn on your own land to bring them back to themselves.';
  if (G.bands.some(b => G.cells[K(b.q, b.r)].seen)) return 'Raiders in sight. The Military view shows which spaces would hold. Stand in their way, or build a fort nearby.';
  if (readyFlowers(G).length) return 'A flower is finished. Choose any space in it, then Flower project.';
  if (G.free.claim) return `${pl(G.free.claim, 'space')} can be settled free.`; if (G.free.build) return `Your next ${G.free.build > 1 ? G.free.build + ' buildings are' : 'building is'} free.`;
  if (G.age === 1 && G.turn < 4) return 'Your old footpaths are roads now. They cost half the movement.';
  if (G.age && G.turn < 8 && !corpsNow(G).some(u => CARDS[u].a === G.age)) return G.corpsTold && G.corpsTold.length ? 'Your country is ready for a unique unit. Look for it in your next discovery.' : 'Open Muster to see which unique units your land could raise, and what each one needs.';
  if (G.age === 2 && G.turn < 4) return 'A Host can take land from neighbours. Take a royal seat and the whole kingdom follows.';
  if (G.age === 3 && G.turn < 4) return 'Expeditions cross open sea, and you can settle any shore they are standing beside.';
  return mv ? 'Press E or "Explore for me" to send the selected party ahead.' : '';
}
function inspector() {
  const el = $('ins'), keep = el.scrollTop; el.hidden = !(sel || who); if (el.hidden) return; if (W <= 820) $('goals').classList.add('shut');
  el.classList.toggle('slim', !sel);
  if (!sel) {
    const p = who, war = p.kind === 'war', far = isFar(G, K(p.q, p.r)), out = far || p.way, foe = G.rivals.find(r => r.alive && r.met && nbs(K(p.q, p.r)).some(k => G.cells[k] && G.cells[k].own === r.id));
    el.innerHTML = `<button class="x" aria-label="Close">×</button><div class="in"><h2>${pn(p)}</h2><p class="sub">${partyKind(p)}. ${p.steps} steps walked. ${p.hp < maxHp(p) ? 'Hurt; heals on your own land.' : ''}</p><div class="y"><span>${Math.max(0, Math.round(p.mv * 10) / 10)} movement</span><span style="color:${RC[3]}">${ic('might')}${Math.round(force(G, p))}</span></div>${p.u === undefined ? '' : `<p class="perk">${perkText(p.u)}</p>`}
    ${out ? `<div class="fl way">${p.way ? far ? '<b>Wayward, in faraway lands.</b> End this turn out here and there is a 25% chance they are lost for good and a 50% chance they are hurt.' : '<b>Wayward.</b> They move 1 less until they end a turn on your own land.' : has1(G, 'stars') ? '<b>Faraway lands.</b> The star can see them. They will not get lost.' : '<b>Faraway lands.</b> End a turn here and they become wayward.'}</div>` : ''}${GO.has(p.id) ? `<button class="go" id="ex">${out ? 'Head home' : 'Explore for me'}</button>` : `<p class="sub">${p.mv <= 0 ? 'No movement left this turn.' : canStrike(G, p) ? 'Too little movement left to walk on, but they can still attack.' : 'Too little movement left to enter any space beside them.'}</p>`}${foe ? `<button class="opt" id="talk">${dot('t')}<span><b>Speak with ${foe.name}</b><small>${moodWord(foe)}</small></span><span></span></button>` : ''}${GO.has(p.id) ? `<button class="plain" id="hold">Stay here</button>` : ''}<p class="sub">Every step wears a path. Well-worn paths become roads in the next age.</p></div>`;
    if ($('ex')) $('ex').onclick = out ? homeward : explore; if ($('hold')) $('hold').onclick = () => { p.mv = 0; next(); }; if ($('talk')) $('talk').onclick = () => { sel = G.cells[foe.seat].seen ? foe.seat : nbs(K(p.q, p.r)).find(k => G.cells[k] && G.cells[k].own === foe.id); lens = []; refresh(); };
  } else {
    const c = G.cells[sel], r = typeof c.own === 'number' ? rival(G, c.own) : null;
    el.innerHTML = `<button class="x" aria-label="Close">×</button><canvas id="vg"></canvas><div class="in">${r ? rivalPanel(c, r) : cellPanel(c)}</div>`;
    drawLens(c); r ? wireRival(c, r) : wireCell(c);
  }
  el.querySelector('.x').onclick = () => { sel = null; pickParty(null); refresh(); }; el.scrollTop = keep;
}
// The lens looks down through the ages: each space, then the seven it was made from.
function drawLens(c) {
  const v = $('vg'), can = G.age > 0 && G.hist.length && kidsOf(...UK(sel)).some(k => G.hist[G.age - 1].cells[k] && G.hist[G.age - 1].cells[k].seen);
  let M = G, key = sel; const dig = [...lens]; let lv = 0; while (dig.length) { key = dig.shift(); lv++; } if (lv) M = G.hist[G.age - lv];
  v.style.height = lv ? '208px' : ''; const view = lv ? vignette(v, M, [key, ...nbs(key)], .86, { nosite: 1 }) : vignette(v, G, [sel, ...nbs(sel)], 1.2);
  const more = M.age > 0 && (lv ? true : can), t = $('lensT'); if (t) t.innerHTML = lv ? `<b>Looking down into the ${AGES[M.age].name}.</b> These seven spaces are one space of the ${AGES[M.age + 1].name}.${more ? ' Choose one to go deeper.' : ' This is where it started.'}` : can ? '<b>Look within.</b> See the spaces this one was made from.' : '';
  v.className = more ? 'dive' : ''; const go = e => { if (!more) { lens = []; return drawLens(c); } let k = key; if (lv && e) { const b = v.getBoundingClientRect(), wx = (e.clientX - b.left - view.w / 2) / view.z + view.x, wy = (e.clientY - b.top - view.h / 2) / view.z + view.y; k = pixHex(wx, wy); if (!M.cells[k] || !M.cells[k].seen) k = key; } lens.push(kidsOf(...UK(k))[0]); drawLens(c); };
  v.onclick = go; if (t) { t.hidden = !t.innerHTML; t.onclick = () => go(); }
}
const cellTitle = c => { if (c.b === 'seat') return `${A().stages[G.stage][0]} of ${G.clan}`; if (c.name && c.b === 'town') return `${c.name} quarter`; if (c.b) { const n = c.pair ? PAIR[c.pair][0] : c.b === 'town' ? A().b.town : A().b[c.b]; return c.who ? `${c.who}'s ${n.replace(/^The /, '')}` : n; } return c.mark ? c.mark.n : TERR[c.t].name; };
function flowerNote(c) {
  if (G.age > 2) return ''; const o = forecast(G, parentOf(K(c.q, c.r))); if (o.n < 4) return ''; const nx = AGES[G.age + 1].name;
  return `<div class="fl">In the ${nx} this flower of seven ${o.own ? `becomes <b>${title(o, G.age + 1)}</b>${o.b && o.b !== 'seat' ? `, rank ${o.tier}` : ''}.` : o.mark ? `is wild land around <b>${o.mark.n}</b>.` : 'is open land. Hold two of its spaces to keep it.'}<div class="pips">${Array.from({ length: 7 }, (_, i) => `<i class="${i < o.held ? 'on' : ''}"></i>`).join('')}</div>${o.whole ? 'All seven held: it will yield more.' : o.own ? 'Hold all seven and it yields more. Mix two callings to fuse them, three to grow a town.' : ''}</div>`;
}
function cellPanel(c) {
  const own = c.own === 'p', k = K(c.q, c.r), how = canClaim(G, k), y = cellY(G, c);
  let s = `<div><h2>${cellTitle(c)}</h2><p class="sub">${[cellTitle(c) === TERR[c.t].name ? (own ? 'Yours, nothing built yet' : 'Unsettled') : TERR[c.t].name, c.b && c.b !== 'seat' ? `rank ${c.tier}` : '', c.whole ? 'whole flower' : '', c.mark && c.b ? c.mark.n : '', c.folk ? `once ${c.folk} land` : '', map && map.far.has(k) ? 'faraway land' : ''].filter(Boolean).join(', ')}</p></div>${ys(y)}<button id="lensT" class="fl"></button>`;
  if (how) { const cost = Math.round(claimCost(G) * (how === 2 ? 1.5 : 1)); s += `<button class="go" id="cl" ${!G.free.claim && G.res.food < cost ? 'disabled' : ''}>${how === 2 ? 'Found a colony' : 'Settle here'}, ${G.free.claim ? 'free' : cost + ' food'}</button>`; }
  else if (!own) s += `<p class="sub">Settle spaces that touch your own${G.age === 3 ? ', or any shore beside one of your parties' : ''}.</p>`;
  if (own && c.b !== 'seat') {
    const o = CK.filter(f => canBuild(G, c, f)).map(f => { const n = bY(G, c, f, (c.b ? c.tier : 0) + 1), was = c.b ? bY(G, c, f, c.tier) : [0, 0, 0, 0], d = n.map((v, i) => v - was[i]); return { f, d, fit: fit(G, c, f), cost: buildCost(G, c, f) }; }), mx = Math.max(...o.map(x => x.fit.length));
    s += o.map(x => `<button class="opt ${!c.b && x.fit.length && x.fit.length === mx ? 'best' : ''}" data-b="${x.f}" ${(!G.free.build || c.b) && G.res.goods < x.cost ? 'disabled' : ''}>${dot(x.f)}<span><b>${c.b ? 'Improve to rank ' + (c.tier + 1) : A().b[x.f]}</b><small>${ys(x.d)}${x.fit.length && !c.b ? Cap(x.fit.join(', ')) : ''}</small></span><span class="c">${G.free.build && !c.b ? 'Free' : ic('goods') + x.cost}</span></button>`).join('');
    if (c.b && c.b !== 'town') s += `<button class="plain" id="clr">Clear this space</button>`;
  }
  if (arms && own && c.b !== 'seat') { const g = guardOf(G, k), T = threatOf(G), w = shelter(G, k), r = Math.round; s += `<div class="fl"><b>Holds at ${r(g.D)}:</b> ${[`open land ${r(g.land * g.m)}`, g.fort ? `forts ${r(g.fort * g.m)}` : '', g.might ? `your might ${r(g.might * g.m)}` : '', g.help ? `${g.g.name} next door ${r(g.help * g.m)}` : ''].filter(Boolean).join(', ')}. ${w ? `Raiders always break on ${low(w.n)}.` : `${T.n}, strength ${r(T.s)}, would win here ${r(winP(T.s, g.D) * 100)}% of the time.`}</div>`; }
  if (c.relic && own) s += `<div class="fl"><b>${PROJECTS[c.relic.i].n}</b> still stands here, from the ${AGES[G.age - 1].name}. ${projText(c.relic.i)}. It lasts until this age ends.</div>`;
  if (own) s += projBtn(parentOf(k));
  return s + flowerNote(c);
}
function wireCell(c) { const k = K(c.q, c.r); if ($('pj')) $('pj').onclick = () => flowerCard(parentOf(k)); if ($('cl')) $('cl').onclick = () => doClaim(k); if ($('clr')) $('clr').onclick = () => { clearCell(G, k); after(); refresh(); }; $('ins').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { if (build(G, k, b.dataset.b)) { cheer(k, 6); pulse = { k, t: performance.now(), c: CALL[b.dataset.b].col }; after(); refresh(); } }); }
const moodWord = r => r.mood >= 6 ? 'Sworn friends' : r.mood >= 4 ? 'Friends' : r.mood >= 1 ? 'Friendly' : r.mood > -2 ? 'Wary' : r.mood > -4 ? 'Hostile' : 'Bitter enemies';
const MEM = { lost: 'Their ancestors were yours, once.', kin: 'You walked together, before either of you had a home.', raid: 'They remember what was taken.', route: 'The road between you is older than anyone alive.', friend: 'Your grandparents were friends.', gift: 'They remember a gift.' };
function rivalPanel(c, r) {
  const n = nearestTo(r), C = dealCosts(G, r), k = K(c.q, c.r), at1 = who && canAttack(G, who, k) ? who : G.parties.find(p => canAttack(G, p, k));
  let s = `<div><h2>${Cap(rivalName(G, r))}</h2><p class="sub">${moodWord(r)} (${r.mood > 0 ? '+' : ''}${r.mood}). ${MEM[r.mem] || ''} Strength ${Math.round(r.str)}, ${pl(landOf(G, r).length, 'space')}, ${(l => `${pl(l.length, 'building')}${(n => n ? `, ${pl(n, 'fort')}` : '')(l.filter(c => c.b === 'w').length)}`)(landOf(G, r).filter(c => c.b && !c.rseat && c.seen))} seen.${r.feud && rival(G, r.feud.id).met ? ` At war with the ${rival(G, r.feud.id).name}.` : ''}</p></div>`;
  { const d = standOf(G, r, k); if (d.fort || d.g) s += `<div class="fl"><b>Holds at ${Math.round(d.D)}:</b> ${[`their strength ${Math.round(d.base)}`, d.fort ? `forts ${Math.round(d.fort)}` : '', d.g ? `${UNITS.guard.n[G.age]} ${Math.round(d.g.str)}` : ''].filter(Boolean).join(', ')}.</div>`; }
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
function wireRival(c, r) { $('ins').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { deal(G, r.id, b.dataset.d); after(); refresh(); }); if ($('atk')) $('atk').onclick = () => { const k = K(c.q, c.r), p = who && canAttack(G, who, k) ? who : G.parties.find(p => canAttack(G, p, k)); const won = attack(G, p, k); pulse = { k, t: performance.now(), c: won ? '#ffffff' : '#d6455d' }; after(); refresh(); }; }

// ---- Flower projects ----
function projText(i) { // everything it does, in the age it is being read in
  const P = PROJECTS[i], e = P.e || {}, B = f => A().b[f].replace(/s$/, ''), y = projY(G, i), o = []; const g = y.map((v, j) => v ? `+${v} ${RN[j]}` : '').filter(Boolean); if (g.length) o.push(g.join(', ') + (y[3] && g.length === 1 ? '' : ` each ${A().unit}`));
  const T = { winter: () => G.age ? '' : 'winters bite half as hard', build: v => `building costs ${-v}% less`, claim: v => `settling costs ${-v}% less`, route: v => `trade routes pay ${v} more`, calm: () => 'roaming raiders come half as often', crew: v => `new parties cost ${-v}% less`, kind: v => `gifts win ${v} more friendship`, wall: v => `all your land defends ${pc100(v)} better`, war: v => `mustering costs ${-v}% less`, drill: () => 'your fighters have 1 more health', learn: v => `discoveries need ${-v}% less lore`, heal: () => 'your people heal anywhere', mv: v => `everyone moves ${v} further`, sight: v => `everyone sees ${v} further` };
  for (const k in e) { const x = T[k] ? T[k](e[k]) : k[1] === 'Y' ? `each ${B(k[0])} gives ${e[k]} more ${RN[MAIN[k[0]]]}` : ''; if (x) o.push(x); } if (P.safe) o.push('raiders always break on this land'); return Cap(o.join(', '));
}
function flowerState(pk) { const l = flowerOf(G, pk), held = l.filter(c => c && c.own === 'p').length, bare = covering(l), p = projAt(G, pk); return { l, held, bare, p, off: l.some(c => !c), ready: !p && held === 7 && !bare, can: !p && held === 7 && !bare ? projList(G, pk).filter(o => o.ok).length : 0 }; }
function projBtn(pk) {
  const f = flowerState(pk), P = f.p && PROJECTS[f.p.i]; if (f.off) return '';
  const s = f.p ? isDone(f.p) ? f.held === 7 ? 'Finished, and at work' : 'Idle until the whole flower is yours again' : `${f.p.paid} of ${f.p.of} payments made` : f.ready ? f.can ? `${pl(f.can, 'project')} can start here` : 'Finished flower. See what the projects need' : [f.held < 7 ? `settle ${7 - f.held} more` : '', f.bare ? `build on ${f.bare} more` : ''].filter(Boolean).join(', ').replace(/^./, x => x.toUpperCase()) + ' to begin one';
  return `<button class="opt ${f.can ? 'best' : ''}" id="pj">${dot(P ? P.f : 'm')}<span><b>${P ? P.n : 'Flower project'}</b><small>${s}</small></span><span></span></button>`;
}
function projPanel() { // in the goals panel: what is being paid for, and what could be begun
  const w = underWay(G), r = readyFlowers(G); if (!w.length && !r.length) return '';
  return `<div class="trial"><b>Projects</b>${w.map(c => { const P = PROJECTS[c.proj.i], no = projHalt(G, c); return `<button class="g pj" data-pk="${parentOf(K(c.q, c.r))}"><div><span>${P.n}</span><b>${c.proj.paid}/${c.proj.of}</b></div><i><u style="width:${c.proj.paid / c.proj.of * 100}%"></u></i><small>${no === 'land' ? 'Stopped: hold the whole flower' : no ? `Waiting for ${P.pay[1]} ${P.pay[0]}` : `${P.pay[1]} ${P.pay[0]} each ${A().unit}`}</small></button>`; }).join('')}${r.length ? `<button class="g pj" data-pk="${r[0]}"><div><span>${r.length > 1 ? `${r.length} finished flowers are` : 'A finished flower is'} ready</span><b>Choose</b></div></button>` : ''}</div>`;
}
function flowerCard(pk) {
  const f = flowerState(pk), keys = kidsOf(...UK(pk)).filter(k => G.cells[k]), o = G.age < 3 ? forecast(G, pk) : null, next = o && o.own ? `In the ${AGES[G.age + 1].name} it becomes <b>${title(o, G.age + 1)}</b>${o.b && o.b !== 'seat' ? `, rank ${o.tier}` : ''}.` : '', P = f.p && PROJECTS[f.p.i];
  const pips = `<div class="pips">${Array.from({ length: 7 }, (_, i) => `<i class="${i < f.held ? 'on' : ''}"></i>`).join('')}</div>`, L = f.p ? [] : projList(G, pk);
  const state = P ? isDone(f.p) ? `<b>${P.n}</b> stands here. ${projText(f.p.i)}.${f.held < 7 ? ' It is idle until the whole flower is yours again.' : ''}` : `<b>${P.n}</b> is being built: ${f.p.paid} of ${f.p.of} payments of ${P.pay[1]} ${P.pay[0]} made. ${projText(f.p.i)}.`
    : f.ready ? 'All seven spaces are yours and built on. This flower can hold one project.' : `A project needs a finished flower: all seven spaces yours, with something built on every space of land. Still to do: ${[f.held < 7 ? `settle ${7 - f.held}` : '', f.bare ? `build on ${f.bare}` : ''].filter(Boolean).join(', ')}.`;
  const last = G.age < 3 ? `A finished project comes with the flower into the ${AGES[G.age + 1].name}, and lasts until that age ends.${P && !isDone(f.p) ? ' If this age ends first, the work is lost.' : ''}` : '';
  modal({ keys, zoom: .82, free: 1, h: P ? P.n : 'Flower project', x: P ? P.x : '', html: `<div class="fl">${state}${pips}${next}</div>`, go: 'Back to the map', then: refresh, foot: last ? `<p class="dimp">${last}</p>` : '',
    opts: P ? undefined : L.map(({ i, P, q, used, of, ok, rich }) => ({ f: P.f, b: P.n, off: !ok || !rich, s: `${projText(i)}<em class="pay">${ic(P.pay[0])}${P.pay[1]} ${P.pay[0]} each ${A().unit}, for ${of} ${A().unit}s${of < P.pay[2] ? ' (one fewer: an older work stands here)' : ''}</em>${used ? '<span class="q">Already begun in another flower</span>' : q.map(([x, v, n]) => `<span class="q ${v >= n ? 'ok' : ''}">${v >= n ? '✓' : '○'} ${x}${n > 1 ? ` (${v}/${n})` : ''}</span>`).join('') + (ok && !rich ? `<span class="q">Not enough ${P.pay[0]} for the first payment</span>` : '')}`, go: () => { if (startProject(G, pk, i)) { cheer(heart(pk), 6); pulse = { k: heart(pk), t: performance.now(), c: CALL[P.f].col }; toast(`Work begins on ${low(P.n)}`, P.f); } after(); refresh(); } })) });
}
function difRow() { return `<div class="dif" role="radiogroup" aria-label="Difficulty">${DIFF.map((d, i) => i ? `<button role="radio" data-dif="${i}" aria-checked="${i === DIF}">${i}<small>${d.n}</small></button>` : '').join('')}</div>`; }
function difCard() { DIF = G.dif || 2; const go = () => modal({ free: 1, h: 'Difficulty', html: `${difRow()}<p>${DIFF[DIF].x}</p><p class="dimp">Changes, from now on, how strong raiders are, how eagerly neighbours settle, build, defend and attack, and what the age’s great test asks for.</p>`, go: 'Done', then: () => { after(); refresh(); }, wire: c => c.querySelectorAll('[data-dif]').forEach(b => b.onclick = () => { DIF = G.dif = +b.dataset.dif; go(); $('card').querySelector('[aria-checked=true]').focus(); }) }); go(); }

// Bands standing on open ground are fought by walking into them.
const _click = click; click = k => { const b = G.bands.find(b => K(b.q, b.r) === k && G.cells[k].seen); if (b && who && canAttack(G, who, k)) { const p = who, pc = Math.round(winP(force(G, p, k, 'band'), b.str) * 100); return modal({ keys: [k, ...nbs(k)], h: `${b.name}, one space away`, x: `${p.name} has a ${pc}% chance of breaking them.`, free: 1, opts: [{ f: 'w', b: 'Attack', s: [`${pc}% to win`, why(p, k, 'band')].filter(Boolean).join('. '), go: () => { attack(G, p, k); after(); refresh(); } }, { f: 'g', b: 'Not today', s: '', go: () => refresh() }] }); } if (b && !who) { toast(`${b.name}, strength ${Math.round(b.str)}`, 'w'); } if (!b && !settle) { const u = unitAt(G, k); if (u && G.cells[k].seen && u.kind !== 'guard') return unitCard(u); } _click(k); };
function unitCard(u) {
  const r = rival(G, u.own), k = K(u.q, u.r), T = UNITS[u.kind], S = sc(G), p = byUnit(G, u), f = [who, ...G.parties].find(p => p && p.mv > 0 && kd(K(p.q, p.r), k) <= 1), pc = f ? Math.round(winP(force(G, f, k, 'unit'), u.str) * 100) : 0, foe = u.kind === 'war' && r.feud && rival(G, r.feud.id);
  const go = (w, q) => () => { unitDeal(G, u, w, q); after(); refresh(); }, o = [];
  if (p && u.kind === 'scout' && !u.done) o.push({ f: 'l', b: 'Trade maps', s: r.mood < 0 ? 'They do not trust you enough' : `Shows the way to their home, +${Math.round(3 * S)} lore, +1 friendship`, off: r.mood < 0, go: go('maps') });
  if (p && u.kind === 'settle') o.push({ f: 't', b: 'Pay them to turn back', s: r.mood < 0 ? 'They do not trust you enough' : `${turnCost(G)} goods. This land stays open`, off: r.mood < 0 || G.res.goods < turnCost(G), go: go('turn') });
  if (f) o.push({ f: 'w', b: u.kind === 'war' ? 'Attack them' : 'Rob them', s: `${pc}% to win ${Math.round(T.loot * S * (skill(f).loot ? 2 : 1))} goods. -3 friendship, and they will remember${(w => w ? `. ${w}` : '')(why(f, k, 'unit'))}`, go: go('rob', f) });
  o.push({ f: 'g', b: 'Let them pass', s: '', go: refresh });
  modal({ keys: [k, ...nbs(k)], h: Cap(uName(G, u)), x: (foe && foe.met ? `On their way to take land from the ${foe.name}.` : T.x) + (p ? '' : ' Bring a party beside them to talk.'), free: 1, opts: o, then: refresh, wire: c => { const v = c.firstChild, x = v.getContext('2d'), [X, Y] = pxk(k); x.save(); drawUnit(x, u, r.col, X, Y, G.age, G.cells[k].t === 'water', 0); x.restore(); } });
}

function toast(x, f) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = (f ? dot(f) : '') + '<span></span>'; e.lastChild.textContent = x; $('toasts').append(e); while ($('toasts').children.length > 4) $('toasts').firstChild.remove(); setTimeout(() => e.remove(), 4200); }
function toasts() { G.toasts.splice(0).forEach(t => toast(t.x, t.f)); if (G.alarm) { pulse = { k: G.alarm, t: performance.now(), c: '#d6455d' }; delete G.alarm; } }

// ---- Dialogs ----
let onShut = null;
function modal(o) {
  if (o.opts && !o.free && o.opts.length && o.opts.every(p => p.off || p.go2)) o.opts.push({ f: 'g', b: 'Let it pass', s: 'You cannot afford any of the others', go: done }); // never a question with no answer
  const c = $('card'); c.className = o.wide ? 'wide' : ''; c.dataset.free = o.free ? 1 : '';
  c.innerHTML = `${o.keys ? '<canvas></canvas>' : ''}<div class="in"><h2>${o.h}</h2>${o.x ? `<p>${o.x}</p>` : ''}${o.html || ''}${o.opts ? `<div class="opts">${o.opts.map((p, i) => p.go2 ? '' : `<button class="opt" data-i="${i}" ${p.off ? 'disabled' : ''}>${p.f ? dot(p.f) : '<span></span>'}<span><b>${p.b}</b><small>${p.s || ''}</small></span><span></span></button>`).join('')}</div>` : ''}${o.foot || ''}${o.go ? `<button class="go" id="mgo">${o.go}</button>` : ''}</div>`;
  $('veil').hidden = false; if (o.keys) { vignette(c.firstChild, o.M || G, o.keys, o.zoom || 1.5, { nosite: 1 }); }
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { shut(1); o.opts[b.dataset.i].go(); }); if (o.go) $('mgo').onclick = () => { shut(1); o.then && o.then(); };
  onShut = o.then; if (o.wire) o.wire(c); $('veil').scrollTop = 0; c.focus({ preventScroll: true });
}
function shut(q) { $('veil').hidden = true; if (!q && onShut) onShut(); onShut = null; cv.focus({ preventScroll: true }); }
const area = k => [k, ...nbs(k), ...nbs(k).flatMap(nbs)].filter((v, i, a) => a.indexOf(v) === i);
const optsOf = (list, ctx, pre) => list.map(o => ({ f: o[2], b: o[0], s: Cap(effText(o[1])), off: !effCost(G, o[1]), go: () => { if (pre) pre(o); choose(G, o, ctx); done(); } }));
function done() { after(); refresh(); }
function pump() {
  if (!$('veil').hidden || cine || !G.queue.length) return;
  const q = G.queue.shift(), seat = area('0,0');
  if (q.type === 'cards') {
    const d = q.d || drawCards(G); if (!d.length) return pump();
    modal({ h: 'A discovery', x: `${d.length > 3 ? 'Four' : 'Three'} ideas are close. You can hold on to one.`, html: `<div class="cards">${d.map((i, j) => { const c = CARDS[i]; if (c.u) return `<button class="disc unit" data-c="${i}" style="background:${CALL[c.f].col}"><canvas data-u="${i}"></canvas><b>${c.n}</b><span>${perkText(i)}</span><i>${c.x}</i><em>Unique unit. The first joins you free</em></button>`; return `<button class="disc" data-c="${i}" style="background:${CALL[c.f].col}">${ic(c.f)}<b>${c.n}</b><span>${c.e.food ? c.d.replace('12 food', Math.round(12 * sc(G)) + ' food') : c.d}</span><em>${CALL[c.f].name}</em></button>`; }).join('')}</div><p>Two discoveries of one kind become a lasting tradition when the age ends.</p>`, wire: c => { portraits(c); c.querySelectorAll('.disc').forEach(b => b.onclick = () => { shut(1); takeCard(G, +b.dataset.c); done(); }); } });
    q.d = d; G.pend = q; save(); return;
  }
  G.pend = q;
  if (q.type === 'event') { const e = EVENTS[q.i], fill = s => Cap(s.replace(/\{(\w+)\}/g, (_, k) => q.v[k]).replace(/([.!?] )the far valley/g, '$1The far valley')); modal({ keys: seat, h: fill(e.n), x: fill(e.x), opts: optsOf(e.o.map(([n, ...z]) => [fill(n), ...z]), {}) }); }
  else if (q.type === 'site') { const s = siteOf(G, q), p = G.parties.find(p => p.id === q.p); modal({ keys: area(q.k), h: s.m ? q.n : G.cells[q.k].mark.n, x: s.x.replace(/\{who\}/g, q.who), opts: siteOpts(G, q).map(o => ({ ...optsOf([[o[0].replace(/\{who\}/g, q.who), ...o.slice(1)]], { p: q.p, small: s.m })[0], s: o[1].fight ? `${p ? Math.round(winP(force(G, p, K(p.q, p.r), 'site') * 1.15, o[1].fight) * 100) : 40}% to win: ${effText(o[1].win)}` : Cap(effText(o[1])) })), html: s.m ? '' : '<p>This place keeps its name in every age to come.</p>' }); }
  else if (q.type === 'contact') { const r = rival(G, q.id); modal({ keys: area(q.k || r.seat), h: r.name, x: contactText(G, r), opts: contactOpts(G, r).map(o => ({ f: o[2], b: o[0], s: Cap(effText(o[1])), off: !effCost(G, o[1]), go: () => { const e = { ...o[1] }, m = e.moodOne; delete e.moodOne; mood(r, m); apply(G, e, o[2]); done(); } })) }); }
  else if (q.type === 'far') modal({ keys: area(K(...(p => [p.q, p.r])(G.parties.find(p => p.name === q.who) || { q: 0, r: 0 }))), h: 'Beyond the frontier', x: `${q.who} has crossed into faraway lands. Nothing stops anyone from going further. Coming back is the hard part.`, html: `<div class="fl"><b>End a turn out here</b> and a party becomes wayward: 1 slower, until they end a turn on your own land.</div><div class="fl"><b>Wayward, and still out here</b> at the end of a turn: 25% lost for good, 50% hurt.</div><p>Finds are richer out here, and what you see still counts. Settle land near the frontier to push it outward.</p>`, go: 'Understood', then: done });
  else if (q.type === 'lost') { const L = lostOf(G, q.l); modal({ keys: area(K(L.q, L.r)), h: `${pn(L)} did not come back`, x: L.how === 'died' ? 'The last of them fell somewhere past the edge of the map. Someone at home still sets out a bowl.' : 'One evening there was smoke past the edge of the map. The next evening there was not.', html: `<p>${G.age < 3 ? 'Nobody knows what became of them. A later age might.' : 'A light is kept in the harbour window, in case.'}</p>`, go: 'Remember the name', then: done }); }
  else if (q.type === 'back') { const L = lostOf(G, q.l), n = G.age - L.a0; modal({ keys: seat, h: `${L.name}'s people come home`, x: `A column of strangers at the gate, sunburnt, speaking your language with old words in it. The one in front holds a walking stick. It belonged to ${L.name}, who went beyond the frontier in the ${AGES[L.a0].name}${n > 1 ? `, ${n} ages ago` : ''}.`, opts: optsOf(backOpts(L), { name: L.name, q: L.q, r: L.r }) }); }
  else if (q.type === 'plea') { const f = rival(G, q.by), e = rival(G, q.vs); if (!f.alive || !e.alive) return pump(); modal({ keys: area(G.cells[f.seat].seen ? f.seat : '0,0'), h: `The ${f.name} ask for help`, x: `The ${e.name} are at their border. The messenger has not slept, and is trying hard not to look at your food.`, opts: PLEA.map(o => ({ f: o[2], b: o[0], s: Cap([effText(o[1]), o[5] ? '' : 'ends the war', `${f.name} ${o[3] > 0 ? '+' : ''}${o[3]} friendship`, o[4] ? `${e.name} ${o[4] > 0 ? '+' : ''}${o[4]}` : ''].filter(Boolean).join(', ')), off: !effCost(G, o[1]), go: () => { answer(G, q, o); done(); } })) }); }
  else if (q.type === 'stage') modal({ keys: seat, h: `You are ${/^[AEIOU]/.test(A().stages[q.s][0]) ? 'an' : 'a'} ${A().stages[q.s][0].toLowerCase()} now`, x: ['', 'More roofs than you can count without pointing. A new party is ready to travel, and your next building is free.', 'Strangers ask for you by name. Your next building is free.'][q.s], go: 'Good', then: done });
  else if (q.type === 'proj') { const P = PROJECTS[q.i]; modal({ keys: kidsOf(...UK(parentOf(q.k))), zoom: .82, h: `${P.n} is finished`, x: P.x, html: `<div class="fl"><b>From now on:</b> ${low(projText(q.i))}.${G.age < 3 ? ` It will still be standing in the ${AGES[G.age + 1].name}.` : ''}</div>`, go: 'Good', then: done }); cheer(q.k, 9); }
  else if (q.type === 'trial') { const T = trialOf(G); modal({ keys: seat, h: T.n, x: q.ok ? T.win : T.lose, html: `<p>${q.ok ? Cap(effText(T.good)) + '.' : has1(G, 'frost') ? 'It took half the food. It could not take the land.' : `You lost ${pl(trialLoss(G), 'space')} at the edge, and half the food.`}${G.age === 3 ? ' It strained every friendship by 2. The endings are open now.' : ''}</p>`, go: q.ok ? 'Onward' : 'Bury them, and go on', then: done }); }
  else if (q.type === 'ready') modal({ keys: seat, h: q.late ? 'The world will not wait' : `The ${AGES[G.age + 1].name} is close`, x: q.late ? 'Others have found the new metal first. The age is ending, whether you are finished or not.' : 'You can turn the age now. Or stay a while: everything you finish before it ends is folded into what comes next. Open the Long view to see how.' + (underWay(G).length ? ' Unfinished projects will be lost.' : ''), opts: [{ f: 'l', b: 'Turn the age', s: 'Zoom out', go: turning }, ...(q.late ? [] : [{ f: 'g', b: 'Stay a while', s: 'The button waits in the goals panel', go: done }])] });
  else if (q.type === 'end') { G.pend = null; finale(); return; }
  save();
}

// ---- The turning of an age ----
const ROT = Math.atan2(1.5, 2.5 * Math.sqrt(3)), RT7 = Math.sqrt(7), ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function play(ms, draw, then) { let t0 = 0, over = false; const fin = () => { if (over) return; over = true; cine = null; $('cine').hidden = true; then(); }; $('cine').hidden = false; $('cap').textContent = ''; $('skip').onclick = fin; if (still) ms = Math.min(ms, 1200); cine = t => { t0 = t0 || t; const f = (t - t0) / ms; if (f >= 1) return fin(); draw(f, t); }; }
function turning() {
  if (G.age > 2 || !(canTurnAge(G) || G.ready)) return; shut(1); G.pend = null; G.queue = []; sel = null; pickParty(null); settle = long = false; $('hud').hidden = true;
  const M0 = { age: G.age, R: G.R, cells: G.cells, trail: G.trail, road: G.road, rivals: G.rivals, stage: G.stage }, oldKeys = Object.keys(G.cells).filter(k => G.cells[k].seen), old = bake(M0, W < 700 ? 1.5 : 2, false), fog0 = P().fog, cam0 = { ...cam }, name0 = A().name;
  const own = oldKeys.filter(k => forecast(G, parentOf(k)).own), L = turnAge(G); map = null; L.name0 = name0; G.ledger = L; theme(); rebake(); dirty = false; save(); const z1 = homeZ();
  play(8200, (f, t) => {
    const a = ease(f / .2), zoom = ease((f - .3) / .62), c = ctx, mix = ease((f - .42) / .3); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = fog0; c.fillRect(0, 0, W, H); if (mix) { c.globalAlpha = mix; c.fillStyle = P().fog; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    const zA = cam0.z + (homeZ() * .82 - cam0.z) * a, zS = zA * RT7, z = Math.exp(Math.log(zS) + (Math.log(z1) - Math.log(zS)) * zoom); // in new-world units
    c.translate(W / 2, H / 2); c.rotate(ROT * (1 - zoom)); c.scale(z, z);
    const cx = cam0.x * (1 - a), cy = cam0.y * (1 - a);
    if (mix) { c.globalAlpha = mix; drawFog(c, G.age, 0, 0, (W + H) / z); blit(map); stir(t, z, 0, 0); c.globalAlpha = 1; }
    c.save(); c.rotate(-ROT); c.scale(1 / RT7, 1 / RT7); c.translate(-cx, -cy); c.globalAlpha = 1 - ease((f - .5) / .24); if (c.globalAlpha > .01) { blit(old);
      const g = ease((f - .12) / .16); if (g) { c.globalAlpha *= g; c.lineCap = 'round'; c.fillStyle = alpha(palOf(M0.age).acc, .26); for (const k of own) { const [x, y] = pxk(k); hexPath(c, x, y, S + .5); c.fill(); } for (const [w, col] of [[10, 'rgba(10,16,20,.5)'], [4.5, '#fff6d8']]) { c.beginPath(); for (const k of oldKeys) flowerEdges(c, k); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.lineCap = 'butt'; } }
    c.restore(); c.globalAlpha = 1;
    $('cap').textContent = f < .14 ? `The ${name0} ends` : f < .46 ? 'Seven spaces become one' : f < .74 ? `${L.from.know} spaces become ${L.to.know}` : `The ${A().name}`;
  }, () => { cam = { x: 0, y: 0, z: z1 }; $('hud').hidden = false; refresh(); ledger(L); });
}
function ledger(L) {
  const FM = { lost: 'Descended from your own lost ones. They still ask why nobody came.', raid: 'You raided them. They have not forgotten, and neither have their children.', route: 'Your trade route holds. They meet you as friends.', friend: 'You were good neighbours. It still counts.', gift: 'They kept the bowl your gift came in.', met: 'You passed each other by. They know your smoke, not your name.', joined: 'They joined you freely. Their quarter keeps its own festivals.', taken: 'You took them in by force. Their quarter keeps its own songs.' };
  const it = []; const ch = L.ch, C1 = CALL[ch.p], C2 = CALL[ch.s];
  it.push(`${dot(ch.p)}<span><small>Mostly ${C1.name.toLowerCase()}, then ${C2.name.toLowerCase()}</small><b>You are ${charName(ch)}</b>${C1.perk}.</span>`);
  if (giftOf(G)) it.push(`${dot(giftOf(G).f)}<span><small>Carried since before the first fire</small><b>${giftOf(G).n}</b>${giftOf(G).d}.</span>`);
  (L.works || []).forEach(w => it.push(`${dot(PROJECTS[w.i].f)}<span><small>Built by the ${L.name0}</small><b>${PROJECTS[w.i].n} still stands</b>${projText(w.i)}, until this age ends.</span>`));
  if (L.road) it.push(`${dot('t')}<span><small>${L.road.steps} footsteps between the fire and everywhere else</small><b>${L.road.n}</b>${pl(L.road.edges, 'stretch').replace('stretchs', 'stretches')} of road, at half the movement. Every route pays 1 more.</span>`);
  if (L.sea) it.push(`${dot('t')}<span><small>Things made and sold beside the water</small><b>A people of boats</b>Your parties cross water faster from now on.</span>`);
  L.trad.forEach(t => it.push(`${dot(t.f)}<span><small>${t.from.join(', ')}</small><b>A tradition of ${CALL[t.f].name.toLowerCase()}</b>Everything you build for it yields ${t.n} more, for good.</span>`));
  L.led.slice(0, 6).forEach(l => it.push(`${dot(l.f && (CALL[l.f] || l.f === 'town') ? l.f : 'g')}<span><small>${Cap(l.from)}</small><b>${l.to}${l.tier ? `, rank ${l.tier}` : ''}</b>${(n => n ? FM[n.mem] : l.why)(L.folk.find(f => l.to === `${f.name} quarter` && /joined|taken/.test(f.mem)))}</span>`));
  L.folk.filter(f => !L.led.slice(0, 6).some(l => l.to === `${f.name} quarter`)).forEach(f => it.push(`${dot(f.mem === 'raid' || f.mem === 'taken' ? 'w' : 't')}<span><small>The ${f.name} of the ${L.name0}</small><b>${f.mem === 'joined' || f.mem === 'taken' ? `${f.name} quarter` : Cap(A().rival(f.name))}</b>${FM[f.mem]}${f.n > 3 ? ` They grew to ${f.n} spaces, and carry that weight with them.` : ''}</span>`));
  L.lost.slice(0, 3).forEach(l => it.push(`${dot('l')}<span><small>Lost beyond the frontier</small><b>${l.name}</b>No one knows what became of them. The far lands have had a long time to decide.</span>`));
  modal({ wide: 1, h: `What the ${L.name0} left behind`, html: `<div class="num"><div><span class="big">${L.from.know} → ${L.to.know}</span>known spaces</div><div><span class="big">${L.from.held} → ${L.to.held}</span>held spaces</div><div><span class="big">${num(people(G))}</span>people</div></div><div class="led">${it.map((x, i) => `<div class="li" style="animation-delay:${i * .12}s">${x}</div>`).join('')}</div>`, go: `Enter the ${A().name}`, then: () => { G.ledger = null; modal({ keys: area('0,0'), zoom: .95, h: A().intro[0], x: A().intro[1], html: `<p>${['', 'Your people are <b>caravans</b> and <b>warbands</b> now, and either can cross water. Trade routes reach whole tribes. Twice in this age you will be asked to make a law, and laws last. Open <b>Muster</b> to see the unique units your land could raise.', 'Kingdoms push their borders outward every decade. A <b>host</b> can take land from them, one space at a time, or the crown itself. The next ruler and a great charter are yours to decide.', 'Most of this map is sea. <b>Expeditions</b> can found colonies on any shore. There are five endings. They open once the Great War has passed, and what your ancestors were good at puts some of them much closer.'][G.age]}</p>`, go: 'Look around', then: done }); } });
}

// ---- The end: back down through every age to the first fire ----
function finale() {
  save(); $('hud').hidden = true; sel = null; pickParty(null); settle = false; const all = [...G.hist, { age: G.age, R: G.R, cells: G.cells, trail: G.trail, road: G.road, rivals: G.rivals, stage: G.stage }], B = all.map((m, i) => bake(m, i === all.length - 1 ? 1.5 : 1.25, i === all.length - 1)), n = all.length - 1, z0 = Math.min(W, H) / (S * 34);
  play(1500 + 4200 * (n + 1), f => {
    const p = f * (n + 1.35), t = Math.max(0, Math.min(n, p - .45)), i = Math.floor(t), u = ease((t - i - .15) / .85), d = i + u, c = ctx; // d ages down from the surface
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = palOf(n).fog; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.rotate(ROT * d); c.scale(z0 * RT7 ** d * (1 + .5 * d / (n || 1)), z0 * RT7 ** d * (1 + .5 * d / (n || 1)));
    for (let j = 0; j <= n; j++) { const al = j === 0 ? 1 : ease((d - j + .72) / .6); if (al <= 0) break; if (j < Math.floor(d) - 1) continue; c.save(); c.rotate(-ROT * j); c.scale(RT7 ** -j, RT7 ** -j); c.globalAlpha = al; if (!j) drawFog(c, n, 0, 0, 9000); blit(B[n - j]); c.restore(); } c.globalAlpha = 1;
    const j = Math.round(d); $('cap').textContent = j >= n ? 'And under all of it, one fire' : j === 0 ? DEST[G.over][0] : `The ${AGES[n - j].name}, and ${charName(G.chars[n - j])}`;
  }, credits);
}
function credits() {
  const E = DEST[G.over], first = Object.values(G.hist[0] ? G.hist[0].cells : G.cells).find(c => c.mark && c.seen), old = mine(G).filter(c => c.who || c.mark || c.folk).length;
  modal({ wide: 1, M: G.hist[0] || G, keys: area('0,0'), zoom: .95, h: E[0], x: `${E[1]} The ${G.clan} fire is still burning, in a small room in the middle of the capital. ${G.founder} chose the spot.`, html: `<div class="num"><div><span class="big">${num(people(G))}</span>people</div><div><span class="big">${mine(G).length}</span>spaces held, each worth 343 of your first</div><div><span class="big">${old}</span>places still tied to an ancestor</div>${G.lost.length ? `<div><span class="big">${G.lost.length}</span>lost beyond the frontier</div>` : ''}</div><div class="led">${giftOf(G) ? `<div class="li">${dot(giftOf(G).f)}<span><small>Nomadic Age</small><b>${giftOf(G).n}</b>${giftOf(G).s}</span></div>` : ''}${G.chars.map((c, i) => `<div class="li">${dot(c.p)}<span><small>${AGES[i].name}</small><b>${Cap(charName(c))}</b></span></div>`).join('')}${(() => { const c = charOf(G.tally); return `<div class="li">${dot(c.p)}<span><small>${AGES[G.age].name}</small><b>${Cap(charName(c))}</b></span></div>`; })()}${G.roads.length ? `<div class="li">${dot('t')}<span><small>First worn by foot in the ${AGES[G.roads[0].a - 1].name}</small><b>${G.roads[0].n}</b></span></div>` : ''}${first ? `<div class="li">${dot('l')}<span><small>Found in the Hearth Age, still on the map</small><b>${first.mark.n}</b></span></div>` : ''}</div>`, opts: [{ f: 'l', b: 'Fall through the ages again', s: 'From the whole chart down to the first fire', go: finale }, { f: 't', b: 'Read the chronicle', s: 'Everything that happened', go: () => chron(credits) }, { f: 'g', b: 'Light a new fire', s: 'Start a different family', go: fresh }] });
}
function chron(then) { let a = -1; modal({ free: 1, h: `The chronicle of ${G.clan}`, html: `<div class="log">${G.song ? `<h3>Nomadic Age</h3>${G.song.map(x => `<p>${x}</p>`).join('')}` : ''}${G.log.map(l => (l.a !== a ? (a = l.a, `<h3>${AGES[l.a].name}</h3>`) : '') + `<p>${Cap(AGES[l.a].unit)} ${l.t}. ${l.x}</p>`).join('')}</div>${G.laws ? `<div class="fl">${G.laws.map(l => l.x).join('<br>')}</div>` : ''}`, go: 'Close', then: then || refresh }); }
function wear(id) { LOOK = id; try { localStorage.setItem('everwider-look', id); } catch { } if (G) theme(); dirty = true; }
let shown = null;
function looks(then) { // three ways to draw the same country, side by side, in any age
  const at = shown ?? (G ? G.age : 0), back = then || refresh;
  modal({ wide: 1, free: 1, h: 'Choose a look', html: `<div class="tabs" role="group" aria-label="Age">${AGES.map((a, i) => `<button data-a="${i}" aria-pressed="${i === at}">${a.name}</button>`).join('')}</div><div class="looks">${Object.keys(LOOKS).map(id => `<button class="look" data-l="${id}" aria-pressed="${id === LOOK}"><canvas></canvas><b>${LOOKS[id].n}</b><span>${LOOKS[id].x}</span><em>${id === LOOK ? 'In use' : 'Use this one'}</em></button>`).join('')}</div>`, go: 'Done', then: () => { shown = null; back(); }, wire: c => {
    const now = LOOK, M = sampler(at); c.querySelectorAll('.look').forEach(b => { LOOK = b.dataset.l; vignette(b.firstChild, M, Object.keys(M.cells).sort((p, q) => kd(p, '0,0') - kd(q, '0,0')), .74, {}); b.onclick = () => { wear(b.dataset.l); looks(then); }; }); LOOK = now;
    c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { shown = +b.dataset.a; looks(then); }); } });
}
function menu() {
  modal({ free: 1, h: 'Ever Wider', html: `${giftOf(G) ? `<div class="fl gift">${dot(giftOf(G).f)}<span><b>${giftOf(G).n}.</b> ${giftOf(G).d}, in every age.</span></div>` : ''}<div class="fl"><b>How it works.</b> Food settles land. Goods build and recruit. Lore brings discoveries. Might wins fights and holds borders.</div><div class="fl"><b>Fighting.</b> You always see your chance before you attack. Ground only helps people who have learned it, from discoveries, finds and events. From the Bronze Age you can learn one unique unit in each age, and muster it in the next age too. A warband helps defend the spaces beside it.</div><div class="fl"><b>Projects.</b> Hold all seven spaces of a flower, build on every space of land in it, and it can hold one project. You pay a set amount each turn until it is done. It comes with you into the next age.</div><div class="fl"><b>The frontier.</b> The world has no edge. Past the dashed line, a party that ends its turn becomes wayward and may be lost. Settling nearby pushes the line outward. The lost are remembered.</div><div class="fl"><b>Neighbours.</b> They explore, trade, settle and fight each other. Choose anyone on the road to see who they are. When an age ends, every flower of seven spaces becomes one space, made from what you built there. The Long view shows it early.</div><div class="fl"><b>Keys.</b> N next party, E explore, S settle, L long view, M military view, P flower project, Enter end turn, arrows and + or − to move the map.</div>`, opts: [{ f: 'w', b: 'Difficulty', s: `Now: ${G.dif || 2} of 5, ${difOf(G).n}`, go: difCard }, { f: 'm', b: 'Choose a look', s: `Now: ${LK().n}. Three ways to draw the world`, go: () => looks() }, { f: 't', b: 'The chronicle', s: 'What has happened so far', go: () => chron() }, { f: 'w', b: 'Start over', s: 'This family’s story will be erased', go: () => modal({ free: 1, h: 'Start over?', x: 'This story will be gone for good.', opts: [{ f: 'w', b: 'Yes, start over', go: fresh }, { f: 'g', b: 'Keep playing', go: refresh }] }) }], go: 'Back to the map', then: refresh });
}
$('menuB').onclick = menu; $('agebox').onclick = () => { if (W > 820) return look('0,0'); const g = $('goals'); g.classList.toggle('shut'); if (!g.classList.contains('shut')) { sel = null; pickParty(null); $('ins').hidden = true; } };
function end() { if (!$('veil').hidden || cine) return; if (G.queue.length) return pump(); sel = null; settle = false; const w = who; endTurn(G); G.units.forEach(u => animate(u, u.path)); after(); pickParty(w && G.parties.includes(w) ? w : null); if ($('veil').hidden && !cine) next(); refresh(); }
$('end').onclick = end;

// ---- Saving and starting ----
function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { } }
function load() { try { const g = JSON.parse(localStorage.getItem(KEY)); return g && g.v === 1 && (g.walk ? g.walk.picks : g.cells) ? g : null; } catch { return null; } }
function enter(g, isNew) {
  G = g; theme(); size(); $('toasts').textContent = ''; dirty = true; G.units = G.units || []; G.lost = G.lost || []; G.corps = G.corps || {}; map = null; anim = []; lens = []; cam = { x: 0, y: 0, z: homeZ() }; $('start').hidden = true; $('goals').classList.remove('shut'); if (G.over) return finale(); $('hud').hidden = false; pickParty(null); sel = null; refresh();
  if (isNew) modal({ keys: area('0,0'), zoom: .95, h: A().intro[0], x: A().intro[1], html: '<p>Walk and explore. Settle spaces with <b>food</b> and build on them with <b>goods</b>. When this age ends, everything here folds into the middle of a much bigger map, so where you build, how you walk and who you befriend all come with you.</p>', go: 'Begin', then: () => { next(); done(); } });
  else if (G.ledger) ledger(G.ledger); else { if (G.pend) { G.queue.unshift(G.pend); G.pend = null; } pump(); }
}
// Once a dialog's effects are applied, it must not come back on reload.
const _after = after; after = () => { if ($('veil').hidden) G.pend = null; _after(); };
// The Nomadic Age: nomad.js runs the walk, and hands back a beginning
function setOut(st) {
  const keep = s => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, clan: s.clan, age: 0, walk: s })); } catch { } }; keep(st); $('start').hidden = true; $('hud').hidden = true; size();
  st = mendWalk(st); keep(st);
  cine = wander(st, { cv, ctx, still, effText: e => Cap(effText(e)), dot, save: keep, done: (T, scene, camOf, [x, y]) => {
    G = newGame(st.seed, st.clan, st.f, T, st.dif || 2); theme(); map = null; anim = []; rebake(); save(); const a = camOf(), z1 = homeZ();
    play(6200, (f, t) => {
      const u = ease(f / .5), w = ease((f - .3) / .22) * (1 - ease((f - .54) / .3)), c = ctx;
      if (f < .53) scene(t, { cam: { x: a.x + (x - a.x) * u, y: a.y + (y + 22 - a.y) * u, z: a.z * (3.4 / a.z) ** u } });
      else { const z = z1 * (1 + 1.7 * (1 - ease((f - .53) / .47))); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = P().fog; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.scale(z, z); drawFog(c, 0, 0, 0, (W + H) / z); blit(map); stir(t, z, 0, 0); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = w; const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, '#fff6d8'); g.addColorStop(.5, '#ffc766'); g.addColorStop(1, '#d9702f'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      $('cap').textContent = f < .36 ? 'They put down everything they were carrying' : f < .62 ? '' : 'The Hearth Age';
    }, () => { enter(G, true); save(); });
  } });
}
function fresh() { try { localStorage.removeItem(KEY); } catch { } G = null; shut(1); start(); }
function start() {
  const sv = load(), R = () => Math.random() * 1e6 | 0; let clan = CLANS[R() % CLANS.length], seed = R();
  $('start').hidden = false; $('hud').hidden = true; const demo = () => { G = newGame(seed, clan, null); theme(); size(); dirty = true; map = null; cam = { x: W > 820 ? -W * .2 / 1.2 : 0, y: 0, z: 1.2 }; };
  demo(); const draw = () => {
    $('startBox').innerHTML = `${sv ? `<button class="go" id="cont">Continue ${sv.clan}, ${sv.walk ? 'Nomadic Age' : AGES[sv.age].name}</button>` : ''}<div class="row"><button class="${sv ? 'plain' : 'go'}" id="beg">Set out as ${clan}</button><button class="plain" id="roll">Another family</button><button class="plain" id="lk">Choose a look</button></div><div class="lab">Difficulty for a new family</div>${difRow()}<p id="difx">${DIFF[DIF].x}</p>${sv ? '<p>Starting a new family replaces the saved one.</p>' : ''}`;
    $('startBox').querySelectorAll('[data-dif]').forEach(b => b.onclick = () => { DIF = +b.dataset.dif; try { localStorage.setItem('everwider-dif', DIF); } catch { } draw(); $('startBox').querySelector('[aria-checked=true]').focus(); });
    $('roll').onclick = () => { clan = CLANS[(CLANS.indexOf(clan) + 1) % CLANS.length]; seed = R(); demo(); draw(); };
    $('lk').onclick = () => looks(() => $('lk').focus()); $('beg').onclick = () => setOut({ seed, clan, f: null, dif: DIF, picks: [], at: null }); if (sv) $('cont').onclick = () => sv.walk ? setOut(sv.walk) : enter(sv);
  }; draw();
}
window.EW = { wear, looks, get G() { return G; }, enter, turning, finale, refresh, set cam(v) { cam = v; }, set long(v) { long = v; }, set arms(v) { arms = v; }, flowerCard };
try { const l = localStorage.getItem('everwider-look'); if (LOOKS[l]) LOOK = l; const d = +localStorage.getItem('everwider-dif'); if (DIFF[d]) DIF = d; } catch { }
size(); start(); requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; });
}
