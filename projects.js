// Ever Wider: how hard the world pushes back, and the great works a whole region can raise.
// No DOM in here. Loaded after rules.js and peoples.js; they call each other freely.

// ---- Difficulty ----
// Level 2 is the game as it was first balanced, so its numbers must stay neutral.
// every/from/cap/num: roaming raiders (turns between, first turn, most at once, how many come). band: raider strength.
// str: neighbours' strength. inc: what their land yields, against what yours would. raid: how often hostile neighbours attack. hits: spaces one band can strike.
// Neighbours. They pay what you pay, see folkTurn. room: how far from home they go. crowd: they settle right beside you.
// crew: extra parties of theirs on the road. home: chance that a space they begin the age with is built on.
// fort: how much each rank of a fort of theirs adds to the land round it. watch: chance to send out guards when your warbands come near. back: chance they come to retake what you took.
// feud: how often they fight each other. near: raiders set out from their closest land. seize: chance that raiders of theirs keep a built space they win.
// take: share of your stores a raid carries off. turn: chance a turn that an unfriendly neighbour turns on you. trial: how much the age's great test asks.
const DIFF = [null,
  { n: 'Gentle', x: 'Raiders are rare and weak, and neighbours keep to themselves. A game about building.', every: 10, from: 9, cap: 1, num: 1, band: .75, str: .8, inc: 0.55, room: 0, crowd: 0, crew: 0, home: 0.5, fort: 0, watch: 0, back: 0, feud: .5, near: 0, seize: 0, raid: .5, hits: 1, take: 0, turn: 0, trial: 0.8, hurt: 1 },
  { n: 'Steady', x: 'Now and then somebody tests your borders. Neighbours live off a little less than you do.', every: 7, from: 6, cap: 2, num: 1, band: 1, str: 1, inc: 0.8, room: 0, crowd: 0, crew: 0, home: 0.6, fort: 0, watch: 0, back: 0, feud: 1, near: 0, seize: 0, raid: 1, hits: 1, take: 0, turn: 0, trial: 1, hurt: 1 },
  { n: 'Restless', x: 'Raiders come often. Neighbours earn as much from their land as you do from yours, guard it well, and those you ignore may turn on you.', every: 4, from: 4, cap: 3, num: 1, band: 1.3, str: 1.2, inc: 1, room: 1, crowd: 0, crew: 1, home: 0.7, fort: .1, watch: .35, back: .4, feud: 1.4, near: 1, seize: .25, raid: 2, hits: 2, take: .1, turn: .035, trial: 1.1, hurt: 1 },
  { n: 'Harsh', x: 'Raiders come in pairs. Neighbours earn a third more than you, settle right beside you, wall themselves in, and come back for what you take.', every: 4, from: 4, cap: 4, num: 2, band: 1.6, str: 1.4, inc: 1.3, room: 1, crowd: 1, crew: 1, home: 0.8, fort: .15, watch: .6, back: .65, feud: 1.7, near: 1, seize: .5, raid: 2.8, hits: 2, take: .17, turn: .06, trial: 1.15, hurt: 2 },
  { n: 'Merciless', x: 'Neighbours earn far more than you, race you for every space, and keep whatever they can seize.', every: 3, from: 3, cap: 6, num: 2, band: 2, str: 1.7, inc: 1.7, room: 2, crowd: 1, crew: 2, home: 0.9, fort: .2, watch: .85, back: .9, feud: 2, near: 1, seize: .75, raid: 4, hits: 3, take: .25, turn: .1, trial: 1.25, hurt: 2 },
];
const difOf = G => DIFF[G.dif] || DIFF[2];
function trialFor(G, T) { // the same test, asking for more or less. Small counts, such as friends, stay as they are
  const m = difOf(G).trial * (has1(G, 'frost') ? .75 : 1); if (m === 1) return T;
  const f = ([x, k, n]) => { if (n < 6) return [x, k, n]; const v = Math.round(n * m); return [x.replace(String(n), v), k, v]; };
  return { ...T, a: f(T.a), b: f(T.b) };
}
function turnOnYou(G, r) { // on harder levels, people you never made friends with decide to help themselves
  const D = difOf(G); if (!D.turn || !r.met || r.route || r.mood <= -2 || r.mood > (G.dif > 4 ? 1 : 0) || G.turn < 4 || rnd(G) >= D.turn) return;
  r.mood = -3; say(G, `The ${r.name} have turned against you`, 'w'); log(G, `${Cap(rivalName(G, r))} turned against us. We had given them no reason not to.`);
}

// ---- Projects ----
// One for each region of seven that is held whole, and each only once. pay: resource, amount each turn, number of payments.
// y: food, goods, lore, might each turn, times the scale of the age it stands in, so it keeps its worth in the next one.
// e: standing effects, read through mod(). 'g>2': 1 means every growing building also gives 1 lore; '@water>1' the same for every space of water.
// now: what happens once, when it is finished. safe: raiders always break on this region.
// Always add at the end: saved games remember projects by their number.
const PROJECTS = [
  // Hearth
  { a: 0, f: 'g', art: 'hall', n: 'The smokehouse', x: 'Everything goes in. It comes out brown, and lasts until spring.', pay: ['goods', 9, 3], y: [3, 0, 0, 0], e: { larder: 1, gY: 1 } },
  { a: 0, f: 'm', art: 'kiln', n: 'The long kiln', x: 'It takes four people to feed it and one to tell them they are doing it wrong.', pay: ['goods', 10, 3], y: [0, 3, 0, 0], e: { build: -30 } },
  { a: 0, f: 't', art: 'dock', n: 'The river landing', x: 'A flat place to put things down. It is surprising how much follows from that.', pay: ['goods', 9, 3], y: [0, 4, 0, 0], e: { boats: 1, '@water>0': 1 } },
  { a: 0, f: 'w', art: 'tower', n: 'The watch-fires', x: 'Somebody is always awake now. They would like you to know that.', pay: ['goods', 8, 3], y: [0, 0, 0, 5], e: { calm: 1, sight: 1 } },
  { a: 0, f: 'l', art: 'stones', n: 'The standing stones', x: 'Nobody will remember why they were put there. Everybody will come to look.', pay: ['goods', 10, 3], y: [0, 0, 5, 0], e: { markY: 2 } },
  { a: 0, f: 't', art: 'hall', n: 'The longhouse', x: 'One roof, nine families, and a rule about singing.', pay: ['food', 11, 3], y: [0, 0, 2, 0], e: { crew: -40, kind: 1 }, now: { party: 'way', claimFree: 2 } },
  { a: 0, f: 'w', art: 'wall', n: 'The great stockade', x: 'Two hundred trees, standing closer together than they used to.', pay: ['goods', 8, 4], y: [0, 0, 0, 4], e: { wall: .3 }, safe: 1 },
  { a: 0, f: 'm', art: 'mine', n: 'The flint pit', x: 'The good stone is always one arm further down.', pay: ['goods', 10, 3], y: [0, 2, 0, 0], e: { 'm>3': 1, '@hill>1': 1, '@mtn>1': 1 } },
  // Bronze
  { a: 1, f: 'w', art: 'hall', n: 'The barracks', x: 'Beds in rows. Boots in rows. Opinions kept to oneself.', pay: ['goods', 24, 3], y: [0, 0, 0, 0], e: { rally: 1, wstr: 5, war: -20 } },
  { a: 1, f: 'l', art: 'dome', n: 'The library', x: 'Four thousand tablets, and one of them is overdue.', pay: ['goods', 25, 4], y: [0, 0, 3, 0], e: { learn: -25 }, now: { card: 1 } },
  { a: 1, f: 'w', art: 'wall', n: 'The ring wall', x: 'You can walk all the way around it in an hour. Raiders have tried.', pay: ['goods', 20, 4], y: [0, 0, 0, 4], e: { wall: .4, 'w>3': 1 }, safe: 1 },
  { a: 1, f: 'l', art: 'stones', n: 'The pilgrim shrine', x: 'It is a very long way up. That turns out to be most of the point.', pay: ['goods', 22, 4], y: [0, 0, 4, 0], e: { heal: 1, markY: 3 } },
  { a: 1, f: 'g', art: 'dock', n: 'The great canal', x: 'Water, going where it was told. The old people find it unsettling.', pay: ['goods', 22, 4], y: [3, 0, 0, 0], e: { gY: 1, 'g>1': 1, claim: -20 } },
  { a: 1, f: 't', art: 'hall', n: 'The caravanserai', x: 'Forty camels, thirty languages, one well.', pay: ['goods', 24, 4], y: [0, 4, 0, 0], e: { route: 4, mv: 1 } },
  { a: 1, f: 'm', art: 'kiln', n: 'The bronze works', x: 'You can see the glow from the next valley. The next valley has complained.', pay: ['goods', 26, 3], y: [0, 3, 0, 0], e: { mY: 2, 'm>3': 1 } },
  // Iron
  { a: 2, f: 'w', art: 'hall', n: 'The royal armoury', x: 'Nine hundred helmets, in three sizes, none of them yours.', pay: ['goods', 46, 3], y: [0, 0, 0, 3], e: { rally: 1, wstr: 10, war: -25 } },
  { a: 2, f: 'l', art: 'dome', n: 'The university', x: 'It was founded to settle an argument. It has not.', pay: ['goods', 52, 4], y: [0, 0, 3, 0], e: { learn: -20, lY: 3 }, now: { card: 1 } },
  { a: 2, f: 'l', art: 'spire', n: 'The cathedral', x: 'The people who began it knew they would not see it finished. They argued about the windows anyway.', pay: ['goods', 50, 5], y: [0, 0, 7, 0], e: { kind: 1, markY: 4 } },
  { a: 2, f: 'g', art: 'mill', n: 'The great mills', x: 'They turn all night. You stop hearing it after a year, and then you miss it if it stops.', pay: ['goods', 46, 4], y: [4, 0, 0, 0], e: { gY: 1, 'g>1': 2 } },
  { a: 2, f: 'm', art: 'spire', n: 'The guildhall', x: 'Every trade has a table. The bakers have the one near the fire.', pay: ['goods', 48, 4], y: [0, 4, 0, 0], e: { build: -35, mY: 1 }, now: { buildFree: 2 } },
  { a: 2, f: 'w', art: 'wall', n: 'The curtain wall', x: 'It has nine gates, and eight of them are to make you tired.', pay: ['goods', 42, 4], y: [0, 0, 0, 4], e: { wall: .5, 'w>3': 2 }, safe: 1 },
  { a: 2, f: 't', art: 'hall', n: 'The staple house', x: 'All the wool in the kingdom goes through one door. Somebody stands beside the door.', pay: ['goods', 48, 4], y: [0, 4, 0, 0], e: { route: 5, tY: 3 } },
  { a: 2, f: 'm', art: 'mine', n: 'The deep mine', x: 'The miners leave a piece of bread at the bottom. They will not say for whom.', pay: ['goods', 48, 4], y: [0, 4, 0, 0], e: { '@hill>1': 3, '@mtn>1': 3 } },
  // Sail
  { a: 3, f: 'w', art: 'hall', n: 'The grand arsenal', x: 'It can finish a warship in a day. It has asked, politely, for a war.', pay: ['goods', 100, 3], y: [0, 0, 0, 4], e: { rally: 1, wstr: 20, war: -40, drill: 1 } },
  { a: 3, f: 'l', art: 'dome', n: 'The observatory', x: 'On clear nights you can see the moons of other worlds. On cloudy nights there is gin.', pay: ['goods', 110, 4], y: [0, 0, 5, 0], e: { learn: -25, lY: 4, sight: 1 }, now: { card: 1 } },
  { a: 3, f: 't', art: 'spire', n: 'The exchange', x: 'People shout numbers in it all day, and somewhere, because of that, there is tea.', pay: ['goods', 115, 4], y: [0, 6, 0, 0], e: { route: 9, tY: 3 } },
  { a: 3, f: 'g', art: 'glass', n: 'The botanical garden', x: 'One of everything, labelled, and a great many small signs about the grass.', pay: ['goods', 100, 4], y: [4, 0, 0, 0], e: { gY: 2, 'g>2': 3 } },
  { a: 3, f: 't', art: 'light', n: 'The great lighthouse', x: 'The keeper has not spoken to anyone in six years, and has never been happier.', pay: ['goods', 100, 4], y: [0, 3, 0, 0], e: { mv: 1, '@water>1': 2 } },
  { a: 3, f: 'w', art: 'wall', n: 'The sea fortress', x: 'It has never been attacked. Nobody has ever looked at it and thought of attacking it.', pay: ['goods', 95, 4], y: [0, 0, 0, 7], e: { wall: .6, 'w>3': 4 }, safe: 1 },
  { a: 3, f: 'm', art: 'mine', n: 'The steam works', x: 'It does the work of four hundred horses, and is nearly as easy to frighten.', pay: ['goods', 115, 4], y: [0, 5, 0, 0], e: { mY: 5, build: -20 } },
  { a: 3, f: 'l', art: 'spire', n: 'The parliament', x: 'Six hundred people who agree on nothing, in a room that was built for four hundred.', pay: ['goods', 115, 5], y: [5, 5, 5, 5], e: { kind: 1, learn: -15 } },
  // Added later
  { a: 0, f: 'l', art: 'map', n: 'The map house', x: 'Everyone who comes home adds a line to the hide. Two of the rivers are the same river.', pay: ['goods', 8, 3], y: [0, 0, 0, 0], e: { maps: 2 }, now: { reveal: 6 } },
  { a: 0, f: 'l', art: 'shrine', n: 'The shrine', x: 'The first of everything is left here. Something in the night is very grateful for the turnips.', pay: ['goods', 10, 3], y: [0, 0, 0, 0], e: { 'g>2': 1 } },
  { a: 1, f: 'w', art: 'stable', n: 'The stables', x: 'A hundred horses, all of them named after somebody’s uncle.', pay: ['goods', 24, 3], y: [0, 0, 0, 3], e: { wmv: 1 } },
  { a: 2, f: 'w', art: 'stable', n: 'The royal stables', x: 'The horses eat better than the grooms, and have been told so.', pay: ['goods', 46, 3], y: [0, 0, 0, 5], e: { wmv: 1, war: -15 } },
  // The last two ages
  { a: 4, f: 't', art: 'spire', n: 'The central station', x: 'Forty platforms and one clock. Half of the marriages in the country began underneath the clock.', pay: ['goods', 195, 4], y: [0, 6, 0, 0], e: { route: 12, mv: 1 } },
  { a: 4, f: 'm', art: 'mine', n: 'The great dynamo', x: 'It lights nine cities. It is the only thing in the building that is not frightened of the foreman.', pay: ['goods', 200, 4], y: [0, 6, 0, 0], e: { mY: 7, build: -20 } },
  { a: 4, f: 'g', art: 'glass', n: 'The glasshouse', x: 'Bananas, in the snow. People come in to look at the bananas, and stay for the warm.', pay: ['goods', 175, 4], y: [5, 0, 0, 0], e: { gY: 4, 'g>2': 4 } },
  { a: 4, f: 'l', art: 'dome', n: 'The natural history museum', x: 'Gerald stands in the hall. He is ninety feet long, and children write him letters.', pay: ['goods', 190, 4], y: [0, 0, 6, 0], e: { learn: -25, lY: 5 }, now: { card: 1 } },
  { a: 4, f: 'w', art: 'wall', n: 'The iron line', x: 'Forty miles of steel doors, and somebody whose whole job is the oil can.', pay: ['goods', 165, 4], y: [0, 0, 0, 8], e: { wall: .6, 'w>3': 7 }, safe: 1 },
  { a: 4, f: 'w', art: 'hall', n: 'The proving ground', x: 'Things are blown up here, on purpose, by people with clipboards.', pay: ['goods', 175, 3], y: [0, 0, 0, 5], e: { rally: 1, wstr: 32, war: -40, drill: 1 } },
  { a: 4, f: 'l', art: 'light', n: 'The radio tower', x: 'On the first night it played one song, and nine million people were quiet at the same time.', pay: ['goods', 185, 4], y: [0, 0, 4, 0], e: { kind: 1, sight: 1, lY: 3 }, now: { moodAll: 1 } },
  { a: 5, f: 't', art: 'spire', n: 'The sky ladder', x: 'It goes up from the harbour, and it does not come down. The view from the ninth day is said to be very good.', pay: ['goods', 330, 4], y: [0, 7, 0, 0], e: { mv: 2, '@water>1': 5 } },
  { a: 5, f: 'm', art: 'mine', n: 'The star forge', x: 'You put in a small dead star, and take out a spoon. They are extremely good spoons.', pay: ['goods', 345, 4], y: [0, 8, 0, 0], e: { mY: 10, build: -20 } },
  { a: 5, f: 'g', art: 'glass', n: 'The ark garden', x: 'Two of everything, and nineteen of the bees, because the bees insisted.', pay: ['goods', 300, 4], y: [6, 0, 0, 0], e: { gY: 6, 'g>2': 6 } },
  { a: 5, f: 'l', art: 'dome', n: 'The mind of the world', x: 'It was asked for the meaning of life. It asked for a moment, a window, and a cat.', pay: ['goods', 340, 4], y: [0, 0, 8, 0], e: { learn: -30, lY: 7 }, now: { card: 1 } },
  { a: 5, f: 'w', art: 'wall', n: 'The aurora shield', x: 'Green light, from horizon to horizon. Children fall asleep under it, and rockets give up.', pay: ['goods', 290, 4], y: [0, 0, 0, 10], e: { wall: .7, 'w>3': 11 }, safe: 1 },
  { a: 5, f: 'w', art: 'hall', n: 'The star dock', x: 'The ships here are grown and not built. They like to be read to.', pay: ['goods', 300, 3], y: [0, 0, 0, 6], e: { rally: 1, wstr: 55, war: -40, drill: 1 } },
  { a: 5, f: 'l', art: 'shrine', n: 'The first fire', x: 'They found it under The First City: a ring of nineteen stones, and ash. Somebody lit it again. Nobody has let it go out.', pay: ['goods', 330, 5], y: [7, 7, 7, 7], e: { kind: 1, learn: -15 } },
];
// A region's own work is kept on its middle space, as proj { i, paid, of }. One finished in the last age is kept on the
// space its region folded into, as relic { i }. When the next age ends, a relic is only a memory.
const heart = pk => kidsOf(...UK(pk))[0];
const regionOf = (G, pk) => kidsOf(...UK(pk)).map(k => at(G, k));
const isWhole = l => l.every(c => c && c.own === 'p');
const isDone = p => !!p && p.paid >= p.of;
const projAt = (G, pk) => { const c = at(G, heart(pk)); return c && c.proj; };
const working = (G, c) => c.own === 'p' && isDone(c.proj) && isWhole(regionOf(G, parentOf(K(c.q, c.r))));
const standing = G => mine(G).flatMap(c => [...(working(G, c) ? [[c.proj.i, c]] : []), ...(c.relic ? [[c.relic.i, c]] : [])]);
const projY = (G, i) => PROJECTS[i].y.map(v => Math.round(v * sc(G)));
const GROWS = { wstr: 1, maps: 1 }; // these keep pace when a work is carried into a bigger age
const projE = (G, i) => { const P = PROJECTS[i], e = { ...P.e }; for (const k in e) if (GROWS[k]) e[k] = Math.round(e[k] * sc(G) / AGES[P.a].scale); return e; };
function projGain(G, i) { // what it would bring each turn with the country as it is today: food, goods, lore, might
  const o = projY(G, i), e = projE(G, i), me = mine(G); let live = 0;
  for (const k in e) { const m = /^(\w)Y$/.exec(k), t = /^@(\w+)>(\d)$/.exec(k), b = /^(\w)>(\d)$/.exec(k);
    if (k === 'markY') { live = 1; o[2] += e[k] * me.filter(c => c.mark).length; } else if (k === 'route') { live = 1; o[1] += e[k] * G.rivals.filter(r => r.alive && r.route).length; }
    else if (m || t || b) { live = 1; o[m ? MAIN[m[1]] : +(t || b)[2]] += e[k] * me.filter(c => t ? c.t === t[1] : c.b === (m || b)[1]).length; } }
  return live ? o : null;
}
function musterAt(G) { // fighters gather at the newest barracks, or at home
  const l = standing(G).filter(([i]) => (PROJECTS[i].e || {}).rally).sort((a, b) => PROJECTS[b[0]].a - PROJECTS[a[0]].a)[0]; return l ? K(l[1].q, l[1].r) : '0,0';
}
function projSync(G) { // gather every standing effect in one place, for mod()
  const m = {}; for (const [i] of standing(G)) { const e = projE(G, i); for (const k in e) m[k] = (m[k] || 0) + e[k]; }
  const was = G.pm || {}, up = k => Math.max(0, (m[k] || 0) - (was[k] || 0)); G.pm = m; G.parties.forEach(p => { p.mv += up('mv') + (p.kind === 'war' ? up('wmv') : 0); });
  G.parties.forEach(p => { if (p.kind !== 'war') return; if (m.drill) { if (!p.drill) p.hp++; p.drill = 1; } else if (p.drill) { delete p.drill; p.hp = Math.min(p.hp, maxHp(p)); } });
}
const begun = (G, i) => cellsOf(G).some(c => c.proj && c.proj.i === i);
function projList(G, pk) { // everything this age could raise here, what can be paid for first
  const l = regionOf(G, pk), free = isWhole(l) && !projAt(G, pk), old = l.some(c => c && c.relic);
  return PROJECTS.map((P, i) => [P, i]).filter(([P]) => P.a === G.age).map(([P, i]) => { const used = begun(G, i); return { i, P, used, of: Math.max(2, P.pay[2] - (old ? 1 : 0)), ok: free && !used, rich: G.res[P.pay[0]] >= P.pay[1] }; }).sort((a, b) => b.ok - a.ok || b.rich - a.rich || CK.indexOf(a.P.f) - CK.indexOf(b.P.f));
}
function startProject(G, pk, i) { // the first payment is made at once, and one more at the end of every turn
  const o = projList(G, pk).find(o => o.i === i); if (!o || !o.ok || !o.rich) return false;
  const [r, n] = o.P.pay; G.res[r] -= n; at(G, heart(pk)).proj = { i, paid: 1, of: o.of }; tally(G, o.P.f, 1); log(G, `Work began on ${low(o.P.n)}.`); return true;
}
const low = n => n.replace(/^The /, 'the ');
const underWay = G => cellsOf(G).filter(c => c.proj && !isDone(c.proj));
const projHalt = (G, c) => !isWhole(regionOf(G, parentOf(K(c.q, c.r)))) ? 'land' : G.res[PROJECTS[c.proj.i].pay[0]] < PROJECTS[c.proj.i].pay[1] ? 'pay' : '';
function projTurn(G) {
  for (const c of underWay(G)) {
    const P = PROJECTS[c.proj.i], [r, n] = P.pay, no = projHalt(G, c);
    if (no) { say(G, no === 'land' ? `${P.n}: work has stopped until the whole region is yours again` : `${P.n}: no ${r} for this turn's payment. The work waits`, P.f); continue; }
    G.res[r] -= n; if (++c.proj.paid < c.proj.of) continue;
    c.proj.t = G.turn; tally(G, P.f, 2); log(G, `Finished ${low(P.n)}.`); G.queue.push({ type: 'proj', i: c.proj.i, k: K(c.q, c.r) }); projSync(G); if (P.now) apply(G, P.now, null);
  }
}
function projTold(G) { // say so once when a region is ready for one
  const T = G.projTold = G.projTold || [], s = {}; mine(G).forEach(c => { const p = parentOf(K(c.q, c.r)); s[p] = (s[p] || 0) + 1; });
  for (const pk in s) if (s[pk] === 7 && !T.includes(pk) && !projAt(G, pk) && projList(G, pk).some(o => o.ok)) { T.push(pk); say(G, 'A whole region is yours, and ready for a project', 'm'); }
}
const readyRegions = G => [...new Set(mine(G).map(c => parentOf(K(c.q, c.r))))].filter(pk => !projAt(G, pk) && projList(G, pk).some(o => o.ok));
function shelter(G, k) { // the wall, if any, that raiders would break on here
  const f = projAt(G, parentOf(k)); if (isDone(f) && PROJECTS[f.i].safe && isWhole(regionOf(G, parentOf(k)))) return PROJECTS[f.i];
  const c = at(G, k); return c && c.own === 'p' && c.relic && PROJECTS[c.relic.i].safe ? PROJECTS[c.relic.i] : null;
}
// Battles fought and won. The sounds listen to this.
const did = (G, k) => { G.did = G.did || {}; G.did[k] = (G.did[k] || 0) + 1; };
