// Ever Wider: how hard the world pushes back, and the great works a finished flower can raise.
// No DOM in here. Loaded after rules.js and peoples.js; they call each other freely.

// ---- Difficulty ----
// Level 2 is the game as it was first balanced, so its numbers must stay neutral.
// every/from/cap/num: roaming raiders (turns between, first turn, most at once, how many come). band: raider strength.
// str/grow: neighbours' strength, and how fast they spread. raid: how often hostile neighbours attack. hits: spaces one band can strike.
// Neighbours. grow/size/room: how fast they settle, how much land they want, how far from home they go. crowd: they settle right beside you.
// crew: extra parties of theirs on the road. home: chance a new space of theirs is built on at once. work: chance a turn that they build or improve.
// fort: how much each rank of a fort of theirs adds to the land round it. watch: chance to send out guards when your warbands come near. back: chance they come to retake what you took.
// feud: how often they fight each other. near: raiders set out from their closest land. seize: chance that raiders of theirs keep a built space they win.
// take: share of your stores a raid carries off. turn: chance a turn that an unfriendly neighbour turns on you. trial/lose: the age's great test.
const DIFF = [null,
  { n: 'Gentle', x: 'Raiders are rare and weak, and neighbours keep to themselves. A game about building.', every: 10, from: 9, cap: 1, num: 1, band: .75, str: .8, grow: .55, size: .75, room: 0, crowd: 0, crew: 0, home: .2, work: 0, fort: 0, watch: 0, back: 0, feud: .5, near: 0, seize: 0, raid: .5, hits: 1, take: 0, turn: 0, trial: .8, lose: -1, hurt: 1 },
  { n: 'Steady', x: 'Now and then somebody tests your borders. Neighbours spread slowly.', every: 7, from: 6, cap: 2, num: 1, band: 1, str: 1, grow: 1, size: 1, room: 0, crowd: 0, crew: 0, home: .3, work: 0, fort: 0, watch: 0, back: 0, feud: 1, near: 0, seize: 0, raid: 1, hits: 1, take: 0, turn: 0, trial: 1, lose: 0, hurt: 1 },
  { n: 'Restless', x: 'Raiders come often. Neighbours build, guard their land and claim more of the map, and those you ignore may turn on you.', every: 4, from: 4, cap: 3, num: 1, band: 1.3, str: 1.2, grow: 1.5, size: 1.2, room: 1, crowd: 0, crew: 1, home: .45, work: .28, fort: .1, watch: .35, back: .4, feud: 1.4, near: 1, seize: .25, raid: 2, hits: 2, take: .1, turn: .035, trial: 1.15, lose: 0, hurt: 1 },
  { n: 'Harsh', x: 'Raiders come in pairs. Neighbours settle right beside you, wall themselves in, and come back for what you take.', every: 4, from: 4, cap: 4, num: 2, band: 1.6, str: 1.4, grow: 2, size: 1.4, room: 1, crowd: 1, crew: 1, home: .6, work: .42, fort: .15, watch: .6, back: .65, feud: 1.7, near: 1, seize: .5, raid: 2.8, hits: 2, take: .17, turn: .06, trial: 1.3, lose: 1, hurt: 2 },
  { n: 'Merciless', x: 'Neighbours race you for every space, build as fast as you do, and keep whatever they can seize.', every: 3, from: 3, cap: 6, num: 2, band: 2, str: 1.7, grow: 2.7, size: 1.6, room: 2, crowd: 1, crew: 2, home: .75, work: .6, fort: .2, watch: .85, back: .9, feud: 2, near: 1, seize: .75, raid: 4, hits: 3, take: .25, turn: .1, trial: 1.5, lose: 2, hurt: 2 },
];
const difOf = G => DIFF[G.dif] || DIFF[2];
const trialLoss = G => Math.max(1, 2 + G.age + difOf(G).lose);
function trialFor(G, T) { // the same test, asking for more or less. Small counts, such as friends, stay as they are
  const m = difOf(G).trial; if (m === 1) return T;
  const f = ([x, k, n]) => { if (n < 6) return [x, k, n]; const v = Math.round(n * m); return [x.replace(String(n), v), k, v]; };
  return { ...T, a: f(T.a), b: f(T.b) };
}
function turnOnYou(G, r) { // on harder levels, people you never made friends with decide to help themselves
  const D = difOf(G); if (!D.turn || !r.met || r.route || r.mood <= -2 || r.mood > (G.dif > 4 ? 1 : 0) || G.turn < 4 || rnd(G) >= D.turn) return;
  r.mood = -3; say(G, `The ${r.name} have turned against you`, 'w'); log(G, `${Cap(rivalName(G, r))} turned against us. We had given them no reason not to.`);
}

// ---- Projects ----
// One for each flower of seven that is held whole and built over. pay: resource, amount each turn, number of payments.
// y: food, goods, lore, might each turn, times the scale of the age it stands in, so it keeps its worth in the next one.
// e: standing effects, read through mod(). safe: raiders always break on this flower.
// q: needs, each [words, test]. In a test, `in` looks inside the flower; anything else looks at the whole country.
// Always add at the end: saved games remember projects by their number.
const PROJECTS = [
  // Hearth
  { a: 0, f: 'g', art: 'hall', n: 'The smokehouse', x: 'Everything goes in. It comes out brown, and lasts until spring.', pay: ['goods', 9, 3], y: [3, 0, 0, 0], e: { winter: 1 }, q: [['3 Gardens in the flower', { in: { b: 'g' }, n: 3 }]] },
  { a: 0, f: 'm', art: 'kiln', n: 'The long kiln', x: 'It takes four people to feed it and one to tell them they are doing it wrong.', pay: ['goods', 10, 3], y: [0, 2, 0, 0], e: { build: -15 }, q: [["2 Knapper's yards in the flower", { in: { b: 'm' }, n: 2 }]] },
  { a: 0, f: 't', art: 'dock', n: 'The river landing', x: 'A flat place to put things down. It is surprising how much follows from that.', pay: ['goods', 10, 3], y: [0, 3, 0, 0], e: { route: 1 }, q: [['2 spaces of water in the flower', { in: { t: ['water'] }, n: 2 }]] },
  { a: 0, f: 'w', art: 'tower', n: 'The watch-fires', x: 'Somebody is always awake now. They would like you to know that.', pay: ['goods', 9, 3], y: [0, 0, 0, 4], e: { calm: 1 }, q: [['Have fought a battle', { did: 'fight', n: 1 }]] },
  { a: 0, f: 'l', art: 'stones', n: 'The standing stones', x: 'Nobody will remember why they were put there. Everybody will come to look.', pay: ['goods', 12, 4], y: [0, 0, 4, 0], q: [['A named place in the flower', { in: { mark: 1 }, n: 1 }]] },
  { a: 0, f: 't', art: 'hall', n: 'The longhouse', x: 'One roof, nine families, and a rule about singing.', pay: ['food', 12, 3], y: [0, 0, 1, 0], e: { crew: -25, kind: 1 }, q: [['The flower around your Hearth', { in: { b: 'seat' }, n: 1 }], ['Have met 2 neighbours', { m: 'met', n: 2 }]] },
  { a: 0, f: 'w', art: 'wall', n: 'The great stockade', x: 'Two hundred trees, standing closer together than they used to.', pay: ['goods', 9, 4], y: [0, 0, 0, 2], e: { wall: .15 }, safe: 1, q: [['3 Palisades in the flower', { in: { b: 'w' }, n: 3 }]] },
  { a: 0, f: 'm', art: 'mine', n: 'The flint pit', x: 'The good stone is always one arm further down.', pay: ['goods', 10, 3], y: [0, 4, 0, 0], q: [['3 hills or mountains in the flower', { in: { t: HIGH }, n: 3 }]] },
  // Bronze
  { a: 1, f: 'w', art: 'hall', n: 'The barracks', x: 'Beds in rows. Boots in rows. Opinions kept to oneself.', pay: ['goods', 25, 4], y: [0, 0, 0, 2], e: { war: -30, drill: 1 }, q: [['Have fought a battle', { did: 'fight', n: 1 }]] },
  { a: 1, f: 'l', art: 'dome', n: 'The library', x: 'Four thousand tablets, and one of them is overdue.', pay: ['goods', 25, 4], y: [0, 0, 2, 0], e: { learn: -20 }, q: [['Make 3 discoveries this age', { m: 'cards', n: 3 }]] },
  { a: 1, f: 'w', art: 'wall', n: 'The ring wall', x: 'You can walk all the way around it in an hour. Raiders have tried.', pay: ['goods', 20, 5], y: [0, 0, 0, 3], e: { wall: .25 }, safe: 1, q: [['Nothing but Hill forts in the flower', { only: 'w' }]] },
  { a: 1, f: 'l', art: 'stones', n: 'The mountain shrine', x: 'It is a very long way up. That turns out to be most of the point.', pay: ['goods', 24, 4], y: [0, 0, 4, 0], e: { heal: 1 }, q: [['3 mountains in the flower', { in: { t: ['mtn'] }, n: 3 }]] },
  { a: 1, f: 'g', art: 'dock', n: 'The great canal', x: 'Water, going where it was told. The old people find it unsettling.', pay: ['goods', 22, 4], y: [5, 0, 0, 0], e: { claim: -15 }, q: [['2 Terraced fields in the flower', { in: { b: 'g' }, n: 2 }], ['Water in the flower', { in: { t: ['water'] }, n: 1 }]] },
  { a: 1, f: 't', art: 'hall', n: 'The caravanserai', x: 'Forty camels, thirty languages, one well.', pay: ['goods', 26, 4], y: [0, 2, 0, 0], e: { route: 2, mv: 1 }, q: [['A road or worn path in the flower', { in: { path: 1 }, n: 1 }], ['Trade with, or rule, a neighbour', { m: 'routes', n: 1 }]] },
  { a: 1, f: 'm', art: 'kiln', n: 'The bronze works', x: 'You can see the glow from the next valley. The next valley has complained.', pay: ['goods', 26, 3], y: [0, 2, 0, 0], e: { mY: 1 }, q: [['2 Foundries of rank 2 in the flower', { in: { b: 'm', rank: 2 }, n: 2 }]] },
  // Iron
  { a: 2, f: 'w', art: 'hall', n: 'The royal armoury', x: 'Nine hundred helmets, in three sizes, none of them yours.', pay: ['goods', 50, 4], y: [0, 0, 0, 5], e: { war: -20 }, q: [['Have won 4 battles', { did: 'win', n: 4 }]] },
  { a: 2, f: 'l', art: 'dome', n: 'The university', x: 'It was founded to settle an argument. It has not.', pay: ['goods', 55, 4], y: [0, 0, 2, 0], e: { learn: -20, lY: 1 }, q: [['An Abbey of rank 2 in the flower', { in: { b: 'l', rank: 2 }, n: 1 }], ['Make 4 discoveries this age', { m: 'cards', n: 4 }]] },
  { a: 2, f: 'l', art: 'spire', n: 'The cathedral', x: 'The people who began it knew they would not see it finished. They argued about the windows anyway.', pay: ['goods', 60, 5], y: [0, 0, 5, 0], e: { kind: 1 }, q: [['A named place in the flower', { in: { mark: 1 }, n: 1 }], ['Hold 4 named places', { m: 'marks', n: 4 }]] },
  { a: 2, f: 'g', art: 'mill', n: 'The great mills', x: 'They turn all night. You stop hearing it after a year, and then you miss it if it stops.', pay: ['goods', 48, 4], y: [3, 0, 0, 0], e: { gY: 1 }, q: [['Nothing but Manor farms in the flower', { only: 'g' }]] },
  { a: 2, f: 'm', art: 'spire', n: 'The guildhall', x: 'Every trade has a table. The bakers have the one near the fire.', pay: ['goods', 50, 4], y: [0, 3, 0, 0], e: { build: -20 }, q: [['3 different callings in the flower', { kinds: 1, n: 3 }]] },
  { a: 2, f: 'w', art: 'wall', n: 'The curtain wall', x: 'It has nine gates, and eight of them are to make you tired.', pay: ['goods', 42, 5], y: [0, 0, 0, 3], e: { wall: .3 }, safe: 1, q: [['3 Castles in the flower', { in: { b: 'w' }, n: 3 }]] },
  { a: 2, f: 't', art: 'hall', n: 'The staple house', x: 'All the wool in the kingdom goes through one door. Somebody stands beside the door.', pay: ['goods', 50, 4], y: [0, 2, 0, 0], e: { route: 3, tY: 1 }, q: [['A Fair in the flower', { in: { b: 't' }, n: 1 }], ['Trade with, or rule, 2 neighbours', { m: 'routes', n: 2 }]] },
  { a: 2, f: 'm', art: 'mine', n: 'The deep mine', x: 'The miners leave a piece of bread at the bottom. They will not say for whom.', pay: ['goods', 52, 4], y: [0, 6, 0, 0], q: [['3 hills or mountains in the flower', { in: { t: HIGH }, n: 3 }]] },
  // Sail
  { a: 3, f: 'w', art: 'hall', n: 'The grand arsenal', x: 'It can finish a warship in a day. It has asked, politely, for a war.', pay: ['goods', 110, 4], y: [0, 0, 0, 6], e: { war: -30, drill: 1 }, q: [['Have won 6 battles', { did: 'win', n: 6 }]] },
  { a: 3, f: 'l', art: 'dome', n: 'The observatory', x: 'On clear nights you can see the moons of other worlds. On cloudy nights there is gin.', pay: ['goods', 110, 4], y: [0, 0, 3, 0], e: { learn: -20, sight: 1 }, q: [['2 hills or mountains in the flower', { in: { t: HIGH }, n: 2 }]] },
  { a: 3, f: 't', art: 'spire', n: 'The exchange', x: 'People shout numbers in it all day, and somewhere, because of that, there is tea.', pay: ['goods', 130, 4], y: [0, 4, 0, 0], e: { route: 4 }, q: [['Trade with, or rule, 3 neighbours', { m: 'routes', n: 3 }]] },
  { a: 3, f: 'g', art: 'glass', n: 'The botanical garden', x: 'One of everything, labelled, and a great many small signs about the grass.', pay: ['goods', 100, 4], y: [3, 0, 2, 0], e: { gY: 1 }, q: [['4 kinds of ground in the flower', { ground: 1, n: 4 }]] },
  { a: 3, f: 't', art: 'light', n: 'The great lighthouse', x: 'The keeper has not spoken to anyone in six years, and has never been happier.', pay: ['goods', 100, 4], y: [0, 3, 0, 0], e: { mv: 1 }, q: [['3 spaces of water in the flower', { in: { t: ['water'] }, n: 3 }]] },
  { a: 3, f: 'w', art: 'wall', n: 'The sea fortress', x: 'It has never been attacked. Nobody has ever looked at it and thought of attacking it.', pay: ['goods', 95, 5], y: [0, 0, 0, 5], e: { wall: .35 }, safe: 1, q: [['Nothing but Star forts in the flower', { only: 'w' }]] },
  { a: 3, f: 'm', art: 'mine', n: 'The steam works', x: 'It does the work of four hundred horses, and is nearly as easy to frighten.', pay: ['goods', 120, 4], y: [0, 3, 0, 0], e: { mY: 2 }, q: [['2 Manufactories of rank 2 in the flower', { in: { b: 'm', rank: 2 }, n: 2 }]] },
  { a: 3, f: 'l', art: 'spire', n: 'The parliament', x: 'Six hundred people who agree on nothing, in a room that was built for four hundred.', pay: ['goods', 120, 5], y: [2, 2, 2, 2], e: { kind: 1, learn: -10 }, q: [['The flower around your Capital', { in: { b: 'seat' }, n: 1 }], ['Have 2 friendly powers', { m: 'friends', n: 2 }]] },
];
// A flower's own work is kept on its middle space, as proj { i, paid, of }. One finished in the last age is kept on the
// space its flower folded into, as relic { i }. When the next age ends, a relic is only a memory.
const heart = pk => kidsOf(...UK(pk))[0];
const flowerOf = (G, pk) => kidsOf(...UK(pk)).map(k => at(G, k));
const isWhole = l => l.every(c => c && c.own === 'p');
const covering = l => l.filter(c => c && c.own === 'p' && !c.b && c.t !== 'water').length; // spaces still waiting for a building
const isDone = p => !!p && p.paid >= p.of;
const projAt = (G, pk) => { const c = at(G, heart(pk)); return c && c.proj; };
const working = (G, c) => c.own === 'p' && isDone(c.proj) && isWhole(flowerOf(G, parentOf(K(c.q, c.r))));
const standing = G => mine(G).flatMap(c => [...(working(G, c) ? [[c.proj.i, c]] : []), ...(c.relic ? [[c.relic.i, c]] : [])]);
const projY = (G, i) => PROJECTS[i].y.map(v => Math.round(v * sc(G)));
function projSync(G) { // gather every standing effect in one place, for mod()
  const m = {}; for (const [i] of standing(G)) for (const k in PROJECTS[i].e || {}) m[k] = (m[k] || 0) + PROJECTS[i].e[k];
  const mv = (m.mv || 0) - ((G.pm || {}).mv || 0); G.pm = m; if (mv > 0) G.parties.forEach(p => { p.mv += mv; });
  G.parties.forEach(p => { if (p.kind !== 'war') return; if (m.drill) { if (!p.drill) p.hp++; p.drill = 1; } else if (p.drill) { delete p.drill; p.hp = Math.min(p.hp, maxHp(p)); } });
}
function projNeed(G, l, q) { // how far along one requirement is, for this flower
  if (q.did) return Math.min(q.n, (G.did || {})[q.did] || 0);
  if (q.m) return Math.min(q.n, metric(G, q.m));
  if (q.only) { const o = l.filter(c => c && c.t !== 'water' && c.b !== 'seat'); return o.length && l.every(c => !c || c.b === 'seat' || !c.b && c.t === 'water' || has(c, q.only)) ? 1 : 0; }
  if (q.kinds) return Math.min(q.n, new Set(l.flatMap(c => !c || !c.b || !CALL[c.b] ? [] : [c.b, ...(c.pair || '')])).size);
  if (q.ground) return Math.min(q.n, new Set(l.filter(Boolean).map(c => c.t)).size);
  const t = q.in; return Math.min(q.n, l.filter(c => c && (!t.b || has(c, t.b)) && (!t.t || t.t.includes(c.t)) && (!t.rank || c.tier >= t.rank) && (!t.mark || c.mark) && (!t.path || hasPath(G, K(c.q, c.r)))).length);
}
const begun = (G, i) => cellsOf(G).some(c => c.proj && c.proj.i === i);
function projList(G, pk) { // everything this age could raise here, best chances first
  const l = flowerOf(G, pk), whole = isWhole(l), bare = whole ? covering(l) : 0, old = l.some(c => c && c.relic);
  return PROJECTS.map((P, i) => [P, i]).filter(([P]) => P.a === G.age).map(([P, i]) => {
    const q = P.q.map(([x, t]) => [x, projNeed(G, l, t), t.n || 1]), met = q.every(([, v, n]) => v >= n), used = begun(G, i), of = Math.max(2, P.pay[2] - (old ? 1 : 0));
    return { i, P, q, met, used, of, ok: met && whole && !bare && !used && !projAt(G, pk), rich: G.res[P.pay[0]] >= P.pay[1] };
  }).sort((a, b) => b.ok - a.ok || a.used - b.used || b.met - a.met);
}
function startProject(G, pk, i) { // the first payment is made at once, and one more at the end of every turn
  const o = projList(G, pk).find(o => o.i === i); if (!o || !o.ok || !o.rich) return false;
  const [r, n] = o.P.pay; G.res[r] -= n; at(G, heart(pk)).proj = { i, paid: 1, of: o.of }; tally(G, o.P.f, 1); log(G, `Work began on ${low(o.P.n)}.`); return true;
}
const low = n => n.replace(/^The /, 'the ');
const underWay = G => cellsOf(G).filter(c => c.proj && !isDone(c.proj));
const projHalt = (G, c) => !isWhole(flowerOf(G, parentOf(K(c.q, c.r)))) ? 'land' : G.res[PROJECTS[c.proj.i].pay[0]] < PROJECTS[c.proj.i].pay[1] ? 'pay' : '';
function projTurn(G) {
  for (const c of underWay(G)) {
    const P = PROJECTS[c.proj.i], [r, n] = P.pay, no = projHalt(G, c);
    if (no) { say(G, no === 'land' ? `${P.n}: work has stopped until the whole flower is yours again` : `${P.n}: no ${r} for this turn's payment. The work waits`, P.f); continue; }
    G.res[r] -= n; if (++c.proj.paid < c.proj.of) continue;
    c.proj.t = G.turn; tally(G, P.f, 2); log(G, `Finished ${low(P.n)}.`); G.queue.push({ type: 'proj', i: c.proj.i, k: K(c.q, c.r) }); projSync(G);
  }
}
function projTold(G) { // say so once when a flower is ready for one
  const T = G.projTold = G.projTold || [], s = {}; mine(G).forEach(c => { const p = parentOf(K(c.q, c.r)); s[p] = (s[p] || 0) + 1; });
  for (const pk in s) if (s[pk] === 7 && !T.includes(pk) && !projAt(G, pk) && projList(G, pk).some(o => o.ok)) { T.push(pk); say(G, 'A finished flower is ready for a project', 'm'); }
}
const readyFlowers = G => [...new Set(mine(G).map(c => parentOf(K(c.q, c.r))))].filter(pk => !projAt(G, pk) && projList(G, pk).some(o => o.ok));
function shelter(G, k) { // the wall, if any, that raiders would break on here
  const f = projAt(G, parentOf(k)); if (isDone(f) && PROJECTS[f.i].safe && isWhole(flowerOf(G, parentOf(k)))) return PROJECTS[f.i];
  const c = at(G, k); return c && c.own === 'p' && c.relic && PROJECTS[c.relic.i].safe ? PROJECTS[c.relic.i] : null;
}
const did = (G, k) => { G.did = G.did || {}; G.did[k] = (G.did[k] || 0) + 1; };
