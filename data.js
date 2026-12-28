// Ever Wider: all written content and tuning numbers. No logic here.
// Callings (the five things a people can be good at): g grow, m make, t trade, w war, l lore.

const CALL = {
  g: { name: 'Growing', col: '#e3b341', who: 'Growers', adj: 'Patient', perk: 'Settling costs less, and three spaces are settled free' },
  m: { name: 'Making', col: '#e2703a', who: 'Makers', adj: 'Clever', perk: 'Building costs less, and the first two buildings are free' },
  t: { name: 'Trading', col: '#35b0a7', who: 'Wayfarers', adj: 'Far-walking', perk: 'Trade routes pay more, and you start with an extra wayfarer' },
  w: { name: 'Fighting', col: '#d6455d', who: 'Raiders', adj: 'Fierce', perk: 'Might grows, and you start with an extra warband' },
  l: { name: 'Lore', col: '#9a86e8', who: 'Keepers', adj: 'Dreaming', perk: 'Discoveries come sooner, and you start with one' },
};
const CK = ['g', 'm', 't', 'w', 'l'];

// R: how many spaces from home to the frontier. near: neighbours close by. folk: all of them, the rest further out. sites: things to find.
const AGES = [
  {
    name: 'Hearth Age', unit: 'season', R: 14, water: .33, scale: 1, cost: 1.15, near: 4, folk: 7, sites: 80,
    stages: [['Homestead', 0], ['Compound', 9], ['Village', 17]], people: 9,
    rival: n => `the ${n} family`, party: ['Wayfarer', 'Hunters'],
    b: { g: 'Garden', m: "Knapper's yard", t: 'Swap ground', w: 'Palisade', l: 'Story circle', town: 'Hamlet', seat: 'The Hearth' },
    intro: ['One fire', 'Everything you know fits between the trees and the water. Walk it. Name it. Feed the fire.'],
    pal: { grass: '#8fb850', forest: '#5f9648', hill: '#b5a95a', mtn: '#9a9a8c', marsh: '#7ea26b', water: '#3f9bb0', dry: '#d3bd76', snow: '#e4ebe6', tree: '#2f6b3c', tree2: '#4b8a3f', trunk: '#5b4128', rock: '#87877c', roof: '#b9803f', wall: '#e8d5a5', fog: '#23433f', fog2: '#2e554f', road: '#c9a869', acc: '#ffb545', panel: '#142b28', panel2: '#1e3d38', ink: '#f3efdc' },
  },
  {
    name: 'Bronze Age', unit: 'year', R: 15, water: .34, scale: 1.7, cost: 2.5, near: 4, folk: 7, sites: 88,
    stages: [['Town', 0], ['Tribe', 20], ['City-state', 32]], people: 160,
    rival: n => `the ${n} tribe`, party: ['Caravan', 'Warband'],
    b: { g: 'Terraced fields', m: 'Foundry', t: 'Market', w: 'Hill fort', l: 'Temple', town: "Founders' town", seat: 'The High Town' },
    intro: ['The next valley', 'The whole of your village is a pocket of hills now. Smoke rises from fires that are not yours.'],
    pal: { grass: '#c2b254', forest: '#7d9147', hill: '#c98f4e', mtn: '#a2795f', marsh: '#94a05c', water: '#2a9d96', dry: '#e2bd70', snow: '#efe6d2', tree: '#4d6b33', tree2: '#6f8638', trunk: '#5a3b22', rock: '#8d654c', roof: '#b04a2e', wall: '#f0d9ab', fog: '#4a2620', fog2: '#5f332a', road: '#ecd29a', acc: '#4fd6c4', panel: '#33190f', panel2: '#4a271a', ink: '#fbeed8' },
  },
  {
    name: 'Iron Age', unit: 'decade', R: 16, water: .40, scale: 2.7, cost: 4.8, near: 5, folk: 8, sites: 92,
    stages: [['Chiefdom', 0], ['Kingdom', 24], ['High Kingdom', 42]], people: 5200,
    rival: n => `the Kingdom of ${n}`, party: ['Envoys', 'Host'],
    b: { g: 'Manor farms', m: 'Guild town', t: 'Fair', w: 'Castle', l: 'Abbey', town: 'Old city', seat: 'The Royal City' },
    intro: ['The continent opens', 'What took your grandmothers a lifetime to cross is a morning on the map. Beyond it, crowns.'],
    pal: { grass: '#7fa063', forest: '#41705a', hill: '#8f9070', mtn: '#74808c', marsh: '#66877a', water: '#33618f', dry: '#bfb489', snow: '#eef3f6', tree: '#234a42', tree2: '#356153', trunk: '#3d3430', rock: '#66727e', roof: '#a32f3c', wall: '#dcd8ce', fog: '#262c40', fog2: '#343b54', road: '#d9cdb0', acc: '#ff6b62', panel: '#1b2034', panel2: '#2a3150', ink: '#eef0f6' },
  },
  {
    name: 'Age of Sail', unit: 'generation', R: 17, water: .535, scale: 4, cost: 8.5, near: 5, folk: 8, sites: 96,
    stages: [['Crown', 0], ['Empire', 30], ['Nation', 52]], people: 610000,
    rival: n => `the Empire of ${n}`, party: ['Expedition', 'Armada'],
    b: { g: 'Breadbasket', m: 'Manufactory', t: 'Trading port', w: 'Star fort', l: 'Academy', town: 'Great city', seat: 'The Capital' },
    intro: ['The edge of the chart', 'Your kingdom is one coast among many. The rest of the page is blank.'],
    pal: { grass: '#c9d08a', forest: '#8fb07a', hill: '#d9bf86', mtn: '#b39d88', marsh: '#a9bd91', water: '#1f6f8b', dry: '#ecd49a', snow: '#f8f6ee', tree: '#4c7a5a', tree2: '#6b9466', trunk: '#5b4a3a', rock: '#96816e', roof: '#c23b4a', wall: '#fff4dc', fog: '#0e3a4d', fog2: '#175068', road: '#a8654a', acc: '#ffd24a', panel: '#0b2d3d', panel2: '#154556', ink: '#f6f3e4' },
  },
  {
    name: 'Age of Steam', unit: 'year', R: 17, water: .36, scale: 6, cost: 14.5, near: 5, folk: 8, sites: 80,
    stages: [['Nation', 0], ['Union', 34], ['Great Union', 58]], people: 21000000,
    rival: n => `the Republic of ${n}`, party: ['Survey train', 'Regiment'],
    b: { g: 'Machine farm', m: 'Ironworks', t: 'Railway station', w: 'Iron fort', l: 'University', town: 'Old quarter', seat: 'The Metropolis' },
    intro: ['The first whistle', 'Your empire is a suburb now. Somebody has put a kettle on wheels, and nothing is far away any more.'],
    pal: { grass: '#c0b268', forest: '#94854a', hill: '#c09a68', mtn: '#97888c', marsh: '#93996a', water: '#3a7583', dry: '#e2c48e', snow: '#f3ede6', tree: '#a5512c', tree2: '#cf8a35', trunk: '#4d3a34', rock: '#7f7078', roof: '#7a4a52', wall: '#f0d3ae', fog: '#3b2c36', fog2: '#533f49', road: '#7d6a66', acc: '#ff9f6e', panel: '#291b23', panel2: '#3f2a34', ink: '#f9eee2' },
  },
  {
    name: 'Age of Stars', unit: 'voyage', R: 17, water: .56, scale: 9, cost: 24, near: 5, folk: 8, sites: 80,
    stages: [['World', 0], ['League of Worlds', 36], ['Constellation', 60]], people: 1900000000,
    rival: n => `the ${n} worlds`, party: ['Starship', 'Star Guard'],
    b: { g: 'Garden dome', m: 'Star foundry', t: 'Sky harbour', w: 'Shield tower', l: 'Observatory', town: 'Home quarter', seat: 'The First City' },
    ter: { water: 'The Deep', grass: 'Glowing meadow', forest: 'Violet forest', hill: 'Coral hills', marsh: 'Mist pools', dry: 'Golden dunes', snow: 'Starlit ice' },
    intro: ['The dark between', 'Every road you ever walked is on one small, bright world. Around it, everything else has been waiting.'],
    pal: { grass: '#74c9a4', forest: '#6f78c8', hill: '#d498bd', mtn: '#8f8cc4', marsh: '#6fb4b6', water: '#1b1a52', dry: '#f0c79c', snow: '#eaf0ff', tree: '#5f4fae', tree2: '#b46fd0', trunk: '#54437a', rock: '#7a76ac', roof: '#38b2c4', wall: '#f5f0ff', fog: '#100f30', fog2: '#25235c', road: '#ffe0a0', acc: '#ffe07a', panel: '#13122f', panel2: '#232152', ink: '#f3f0ff' },
  },
];
// The last age is where the story ends; the others turn into the next one.
const LAST = AGES.length - 1, terName = (a, t) => (AGES[a].ter || {})[t] || TERR[t].name;

// How long every age lasts. Its trial comes when the last turn ends: pass it and the age turns, fail it and the story is over.
const SPAN = 12;
// What a people's first home gives each turn: food, goods, lore
const SEAT = [6, 5, 3], CROWD = .8; // and how much dearer each new space is than the last

// What each rank of a building adds, age by age, and what a dock is called. The sea's own names are for water with land beside it, and water without.
const RANKUP = [2, 2, 3, 4, 5, 6], FORT = [2, 2, 3, 3, 4, 4], DOCK = ['Canoe dock', 'Dock', 'Dock', 'Dockyard', 'Steam dock', 'Star dock'], SEAS = a => a > 4 ? ['Near space', 'The Deep'] : ['Coastal water', 'High seas'], OUT = a => a > 4 ? 'in the Deep' : 'on the high seas';
const PAYBACK = 5; // improving a building earns back its price in this many turns
const bName = (a, f, t) => f === 't' && t === 'water' ? DOCK[a] : AGES[a].b[f];

const TERR = {
  grass: { name: 'Meadow', y: [2, 0, 0], c: 1 }, forest: { name: 'Forest', y: [1, 1, 0], c: 1.5 },
  hill: { name: 'Hills', y: [0, 2, 0], c: 1.5 }, mtn: { name: 'Mountain', y: [0, 1, 1], c: 3 },
  marsh: { name: 'Marsh', y: [1, 0, 1], c: 2 }, water: { name: 'Water', y: [2, 0, 0], c: 1.5 },
  dry: { name: 'Drylands', y: [1, 1, 0], c: 1 }, snow: { name: 'Tundra', y: [0, 1, 1], c: 1.5 },
};

// When two callings share a region, they fuse into something neither could be alone.
const PAIR = {
  gm: ['Millers', 'food and goods from the same yard'], gt: ['Granary market', 'surplus finds a buyer'],
  gw: ['Hearthguard', 'farmers who drill at dusk'], gl: ['Herb keepers', 'old remedies, written down'],
  mt: ['Shipwrights', 'things made here travel far'], mw: ['Armourers', 'every smith knows a soldier'],
  ml: ['Artisans', 'craft that people cross valleys to see'], tw: ['Toll-takers', 'nobody passes without paying'],
  tl: ['Pilgrim road', 'travellers bring stories and coin'], wl: ['Oath temple', 'warriors swear here first'],
};

const NAMES = ['Mira', 'Tolan', 'Ysa', 'Bram', 'Oda', 'Kesh', 'Linn', 'Joram', 'Sefa', 'Ruk', 'Anwe', 'Dorrin', 'Pell', 'Hesta', 'Orrin', 'Tamsa', 'Vey', 'Ilo'];
const CLANS = ['Alder', 'Fenn', 'Marrow', 'Hollin', 'Tarn', 'Wick', 'Sorrel', 'Harrow', 'Lark', 'Brindle'];
const FOLK = ['Vael', 'Oru', 'Tesk', 'Hadra', 'Imber', 'Quill', 'Sarn', 'Belloc', 'Nym', 'Koro', 'Drusk', 'Ostia', 'Pask', 'Elu', 'Gorran', 'Thal', 'Ysolt', 'Marrow', 'Fenn', 'Cade', 'Iskra', 'Oban', 'Lirra', 'Tarn', 'Weir', 'Juno', 'Halk', 'Sorrel', 'Brae', 'Ember', 'Rook', 'Dovar'];
const FCOL = ['#c2504f', '#7b6ad0', '#d98a2b', '#2f8f6b', '#b0508f', '#4f7fc4', '#8c7a3a', '#5d6b78', '#3f8f9e', '#a5623c'];

const FOUNDERS = [
  { f: 'l', name: 'The grandmother', text: 'She knows which stars mean frost.', eff: { lore: 5 }, note: '5 lore, leans toward lore' },
  { f: 'm', name: 'The potter', text: 'Clay under the nails, always.', eff: { goods: 8 }, note: '8 goods, leans toward making' },
  { f: 'w', name: 'The hunter', text: 'Sleeps lightly. Eats well.', eff: { might: 3 }, note: '3 might, leans toward fighting' },
  { f: 't', name: 'The wanderer', text: 'Has already seen the far bank.', eff: { mv: 1 }, note: '+1 movement, leans toward trading' },
];

// Discoveries. e: effects while this age lasts. gY..lY add to every building of that calling.
const CARDS = [
  // Hearth
  { a: 0, f: 'g', n: 'Seed saving', d: 'Each Garden gives 1 more food', e: { gY: 1 } },
  { a: 0, f: 'g', n: 'Tame goats', d: 'Settling costs 20% less', e: { claim: -20 } },
  { a: 0, f: 'g', n: 'Smoked meat', d: '12 food now, and winters bite half as hard', e: { food: 12, winter: 1 } },
  { a: 0, f: 'm', n: 'Fired clay', d: "Each Knapper's yard gives 1 more goods", e: { mY: 1 } },
  { a: 0, f: 'm', n: 'The lashed joint', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 0, f: 't', n: 'Hollow-log boats', d: 'Your people can cross coastal water', e: { boats: 1 } },
  { a: 0, f: 't', n: 'Marked trees', d: 'Everyone moves 1 further', e: { mv: 1 } },
  { a: 0, f: 't', n: 'Shell counting', d: 'Trade routes pay 1 more', e: { route: 1 } },
  { a: 0, f: 'w', n: 'Spear and sinew', d: '4 might', e: { might: 4 } },
  { a: 0, f: 'w', n: 'Night watch', d: 'Each Palisade gives 1 more might', e: { wY: 1 } },
  { a: 0, f: 'l', n: 'The long song', d: 'Each Story circle gives 1 more lore', e: { lY: 1 } },
  { a: 0, f: 'l', n: 'Star names', d: 'Everyone sees 1 further', e: { sight: 1 } },
  // Bronze
  { a: 1, f: 'g', n: 'The ox plough', d: 'Each Terraced field gives 1 more food', e: { gY: 1 } },
  { a: 1, f: 'g', n: 'Canal digging', d: 'Settling costs 20% less', e: { claim: -20 } },
  { a: 1, f: 'm', n: 'Lost-wax casting', d: 'Each Foundry gives 1 more goods', e: { mY: 1 } },
  { a: 1, f: 'm', n: 'Standard bricks', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 1, f: 't', n: 'Clay tokens', d: 'Each Market gives 1 more goods', e: { tY: 1 } },
  { a: 1, f: 't', n: 'The spoked wheel', d: 'Everyone moves 1 further', e: { mv: 1 } },
  { a: 1, f: 't', n: 'Sealed jars', d: 'Trade routes pay 2 more', e: { route: 2 } },
  { a: 1, f: 'w', n: 'Leaf-blade swords', d: '6 might', e: { might: 6 } },
  { a: 1, f: 'w', n: 'War drums', d: 'Each Hill fort gives 1 more might', e: { wY: 1 } },
  { a: 1, f: 'l', n: 'Pressed letters', d: 'Each Temple gives 1 more lore', e: { lY: 1 } },
  { a: 1, f: 'l', n: 'Royal genealogies', d: '2 friendship with every people you have met', e: { moodAll: 2 } },
  // Iron
  { a: 2, f: 'g', n: 'Three-field rotation', d: 'Each Manor farm gives 1 more food', e: { gY: 1 } },
  { a: 2, f: 'g', n: 'Land charters', d: 'Settling costs 20% less', e: { claim: -20 } },
  { a: 2, f: 'm', n: 'Bloomery steel', d: 'Each Guild town gives 1 more goods', e: { mY: 1 } },
  { a: 2, f: 'm', n: 'Master builders', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 2, f: 't', n: 'Letters of credit', d: 'Trade routes pay 3 more', e: { route: 3 } },
  { a: 2, f: 't', n: 'Post riders', d: 'Everyone moves 1 further', e: { mv: 1 } },
  { a: 2, f: 't', n: 'Coined silver', d: 'Each Fair gives 1 more goods', e: { tY: 1 } },
  { a: 2, f: 'w', n: 'The stirrup', d: '9 might', e: { might: 9 } },
  { a: 2, f: 'w', n: 'Concentric walls', d: 'Each Castle gives 1 more might', e: { wY: 1 } },
  { a: 2, f: 'l', n: 'Illuminated books', d: 'Each Abbey gives 1 more lore', e: { lY: 1 } },
  { a: 2, f: 'l', n: 'Royal marriages', d: '2 friendship with every people you have met', e: { moodAll: 2 } },
  // Sail
  { a: 3, f: 'g', n: 'Crop exchange', d: 'Each Breadbasket gives 2 more food', e: { gY: 2 } },
  { a: 3, f: 'g', n: 'Homestead acts', d: 'Settling costs 25% less', e: { claim: -25 } },
  { a: 3, f: 'm', n: 'Interchangeable parts', d: 'Each Manufactory gives 2 more goods', e: { mY: 2 } },
  { a: 3, f: 'm', n: 'The steam pump', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 3, f: 't', n: 'Joint-stock company', d: 'Trade routes pay 4 more', e: { route: 4 } },
  { a: 3, f: 't', n: 'The sea clock', d: 'Everyone moves 2 further', e: { mv: 2 } },
  { a: 3, f: 't', n: 'Bonded warehouses', d: 'Each Trading port gives 2 more goods', e: { tY: 2 } },
  { a: 3, f: 'w', n: 'Ships of the line', d: '14 might', e: { might: 14 } },
  { a: 3, f: 'w', n: 'Officer schools', d: 'Each Star fort gives 2 more might', e: { wY: 2 } },
  { a: 3, f: 'l', n: 'The printing house', d: 'Each Academy gives 2 more lore', e: { lY: 2 } },
  { a: 3, f: 'l', n: 'Open embassies', d: '2 friendship with every power you have met', e: { moodAll: 2 } },
  { a: 3, f: 'l', n: 'The telescope', d: 'Everyone sees 1 further', e: { sight: 1 } },
];

// ---- Unique units ----
// One can be learned in each age from the Bronze Age on, as a discovery. q: what your country must already look like.
// r: how hard that is (1 to 3); harder ones are a little better. p: what they are good at. l: how they look.
// p.t ground they are strong on, d defending anywhere, db defending at a building, seat/fort/band/unit against those,
// own on your land, coast beside water, far past the frontier, and mv, hp, heal, loot.
const OPEN = ['grass', 'dry'], HIGH = ['hill', 'mtn'];
const CORPS = [
  // Bronze
  [1, 'g', 1, 'Hill slingers', 'They grew up keeping wolves off goats. You are larger than a wolf, and slower.', [['Hold 3 hills', { t: ['hill'], n: 3 }]], { t: { hill: .3 }, d: .1 }, { col: '#b5763a', hat: 'straw', it: 'staff' }],
  [1, 't', 1, 'Forest runners', 'Nobody has ever heard them arrive. Several people have heard them leave.', [['Hold 4 forests', { t: ['forest'], n: 4 }]], { t: { forest: .25 }, mv: 1 }, { col: '#5f7f3f', hat: 'leaf', it: 'bow' }],
  [1, 'm', 2, 'Bronze shields', 'One shield covers half of its owner and half of the person to the left. This takes a great deal of trust.', [['A Foundry with a Hill fort beside it', { b: 'm', by: 'w' }]], { d: .4, own: .2, hp: 1 }, { col: '#c98a3a', hat: 'helm', it: 'spear' }],
  [1, 't', 2, 'Charioteers', 'The horses have names. The drivers are introduced second.', [['A Market on a road or worn path', { b: 't', by: 'path' }], ['Hold 5 meadows or drylands', { t: OPEN, n: 5 }]], { t: { grass: .35, dry: .35 }, mv: 1 }, { col: '#c2504f', hat: 'helm', it: 'spear', ride: 'chariot' }],
  [1, 't', 2, 'Sea reavers', 'They call it trading. The other side is usually asleep.', [['2 Markets beside water, or Docks', { b: 't', by: 'water', n: 2 }]], { t: { water: .4 }, coast: .3, loot: 1 }, { col: '#2a7f96', hat: 'scarf', it: 'axe' }],
  [1, 'l', 3, 'Warrior monks', 'They will fight you, and then they will ask how you are feeling about it.', [['A Temple on a mountain, with a Hill fort beside it', { b: 'l', t: ['mtn'], by: 'w' }]], { t: { mtn: .5 }, db: { l: .5 }, d: .2, heal: 1 }, { col: '#d9792b', hat: 'none', robe: 1, it: 'staff' }],
  [1, 'w', 3, 'The Palace Guard', 'Chosen for height, loyalty, and the ability to not laugh.', [['A Hill fort of rank 3 beside your High Town', { b: 'w', by: 'seat', rank: 3 }], ['Hold 2 named places', { mark: 1, n: 2 }]], { own: .4, seat: .4, hp: 1 }, { col: '#8b3aa0', hat: 'helm', it: 'spear', cape: 1 }],
  // Iron
  [2, 'g', 1, 'Longbowmen', 'Practice is on Sundays. It is not optional, and neither is Sunday.', [['Hold 6 forests', { t: ['forest'], n: 6 }]], { t: { forest: .3 }, d: .2 }, { col: '#4d7a4a', hat: 'hood', it: 'bow' }],
  [2, 'm', 1, 'Guild pikemen', 'Bakers, mostly. Eleven bakers in a row with pikes are a wall.', [['A Guild town of rank 2', { b: 'm', rank: 2 }]], { d: .3, band: .25 }, { col: '#7b6a9a', hat: 'cap', it: 'spear' }],
  [2, 'g', 2, 'Knights', 'Each one costs a village. Each one mentions this.', [['Manor farms with a Castle beside them', { b: 'g', by: 'w' }], ['Hold 6 meadows or drylands', { t: OPEN, n: 6 }]], { t: { grass: .4, dry: .4 }, mv: 1 }, { col: '#a32f3c', hat: 'helm', it: 'spear', ride: 'horse' }],
  [2, 'm', 2, 'Siege engineers', 'They look at your castle the way a cook looks at a crab.', [['A Guild town on hills or a mountain', { b: 'm', t: HIGH }], ['2 Castles', { b: 'w', n: 2 }]], { seat: .6, fort: .6 }, { col: '#8a7350', hat: 'cap', it: 'hammer', ride: 'cart' }],
  [2, 't', 2, 'The Pilgrim Guard', 'They have walked every road twice, once in each direction, being nice to people.', [['An Abbey on a road or worn path', { b: 'l', by: 'path' }], ['Trade with, or rule, 2 neighbours', { m: 'routes', n: 2 }]], { unit: .3, band: .3, far: .4, heal: 1, mv: 1 }, { col: '#e9e2cf', hat: 'hood', robe: 1, it: 'staff' }],
  [2, 'w', 3, 'Wardens of the Pass', 'There are two ways through the mountains. One of them is asking politely.', [['A Castle on a mountain, near a named place', { b: 'w', t: ['mtn'], by: 'mark' }]], { t: { mtn: .5, hill: .35, snow: .35 }, d: .2, hp: 1 }, { col: '#4a6078', hat: 'hood', it: 'axe', cape: 1 }],
  [2, 'l', 3, 'The Abbey Knights', 'Vows of poverty, obedience, and very good armour.', [['An Abbey of rank 2 with a Castle beside it', { b: 'l', by: 'w', rank: 2 }], ['Hold 4 named places', { mark: 1, n: 4 }]], { t: { grass: .2, dry: .2 }, db: { l: .5 }, seat: .4, mv: 1, heal: 1 }, { col: '#f1ede0', hat: 'helm', it: 'sword', ride: 'horse' }],
  // Sail
  [3, 't', 1, 'Marines', 'Half sailor, half soldier. The halves do not speak.', [['3 Trading ports or Dockyards', { b: 't', n: 3 }]], { t: { water: .2 }, coast: .35 }, { col: '#c23b4a', hat: 'cap', it: 'gun' }],
  [3, 'g', 1, 'Trailblazers', 'Sent to find a way through the woods. Came back with three, and a recipe.', [['Hold 7 forests or marshes', { t: ['forest', 'marsh'], n: 7 }]], { t: { forest: .35, marsh: .35 }, mv: 1 }, { col: '#5d7a4a', hat: 'tri', it: 'gun' }],
  [3, 'm', 2, 'Grenadiers', 'Tall hats, short fuses.', [['A Manufactory of rank 2 with a Star fort beside it', { b: 'm', by: 'w', rank: 2 }]], { fort: .5, seat: .45, hp: 1 }, { col: '#3f5fa8', hat: 'helm', it: 'gun' }],
  [3, 'g', 2, 'Dragoons', 'They ride to the battle, get off, and are insulted if you ask why.', [['A Breadbasket with a Star fort beside it', { b: 'g', by: 'w' }], ['Hold 8 meadows or drylands', { t: OPEN, n: 8 }]], { t: { grass: .4, dry: .4 }, mv: 1 }, { col: '#2f8f6b', hat: 'tri', it: 'gun', ride: 'horse' }],
  [3, 't', 2, 'Privateers', 'Pirates with paperwork.', [['2 Dockyards', { b: 't', t: ['water'], n: 2 }], ['Trade with, or rule, 3 neighbours', { m: 'routes', n: 3 }]], { t: { water: .4 }, unit: .5, band: .4, loot: 1 }, { col: '#26303c', hat: 'tri', it: 'sword' }],
  [3, 'w', 3, 'The Grand Fleet', 'When it leaves harbour the tide seems to go with it.', [['2 Trading ports with a Star fort beside each', { b: 't', by: 'w', n: 2 }], ['Hold 8 spaces of water', { t: ['water'], n: 8 }]], { t: { water: .6 }, coast: .4, mv: 1, hp: 1 }, { col: '#e0a92b', hat: 'tri', it: 'sword', cape: 1 }],
  [3, 'l', 3, 'The Hearth Guard', 'Their oath is in a language nobody speaks any more. It is mostly about keeping a fire lit.', [['A Star fort of rank 3 beside the Capital', { b: 'w', by: 'seat', rank: 3 }], ['Hold 5 named places', { mark: 1, n: 5 }]], { own: .5, seat: .5, d: .2, hp: 1, heal: 1 }, { col: '#ff9a3c', hat: 'helm', it: 'spear', cape: 1 }],
];

// Ground your people have learned to fight on. From a discovery it lasts the age; from a place or an event, for good.
CARDS.push(
  { a: 0, f: 'w', n: 'Deer-trail hunting', d: 'Everyone fights 30% stronger in forest and marsh', e: { ground: { forest: .3, marsh: .3 } } },
  { a: 1, f: 'w', n: 'High-ground drill', d: 'Everyone fights 30% stronger on hills and mountains', e: { ground: { hill: .3, mtn: .3 } } },
  { a: 1, f: 't', n: 'Ramming prows', d: 'Everyone fights 40% stronger on water', e: { ground: { water: .4 } } },
  { a: 2, f: 'w', n: 'Winter marches', d: 'Everyone fights 30% stronger in forest and tundra', e: { ground: { forest: .3, snow: .3 } } },
  { a: 2, f: 'g', n: 'Open-field drill', d: 'Everyone fights 30% stronger on meadow and drylands', e: { ground: { grass: .3, dry: .3 } } },
  { a: 3, f: 'w', n: 'Line of battle', d: 'Everyone fights 40% stronger on water', e: { ground: { water: .4 } } },
  { a: 3, f: 'l', n: 'Survey maps', d: 'Everyone fights 25% stronger on hills, mountains and in forest', e: { ground: { hill: .25, mtn: .25, forest: .25 } } },
  ...CORPS.map(([a, f, r, n, x, q, p, l]) => ({ a, f, n, d: '', e: {}, u: 1, r, x, q, p, l })),
);

// ---- The last two ages. Always added at the end: saved games remember discoveries by their number. ----
CARDS.push(
  // Steam
  { a: 4, f: 'g', n: 'The steam plough', d: 'Each Machine farm gives 3 more food', e: { gY: 3 } },
  { a: 4, f: 'g', n: 'Tinned peaches', d: 'Settling costs 25% less', e: { claim: -25 } },
  { a: 4, f: 'm', n: 'The assembly line', d: 'Each Ironworks gives 3 more goods', e: { mY: 3 } },
  { a: 4, f: 'm', n: 'Steel frames', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 4, f: 't', n: 'The telegraph', d: 'Trade routes pay 6 more', e: { route: 6 } },
  { a: 4, f: 't', n: 'The night express', d: 'Everyone moves 2 further', e: { mv: 2 } },
  { a: 4, f: 't', n: 'Department stores', d: 'Each Railway station gives 3 more goods', e: { tY: 3 } },
  { a: 4, f: 'w', n: 'Ironclads', d: '24 might', e: { might: 24 } },
  { a: 4, f: 'w', n: 'Reinforced concrete', d: 'Each Iron fort gives 3 more might', e: { wY: 3 } },
  { a: 4, f: 'l', n: 'Electric light', d: 'Each University gives 3 more lore', e: { lY: 3 } },
  { a: 4, f: 'l', n: 'Picture postcards', d: '2 friendship with every power you have met', e: { moodAll: 2 } },
  { a: 4, f: 'l', n: 'The hot-air balloon', d: 'Everyone sees 1 further', e: { sight: 1 } },
  { a: 4, f: 'w', n: 'Mountain railways', d: 'Everyone fights 30% stronger on hills and mountains', e: { ground: { hill: .3, mtn: .3 } } },
  { a: 4, f: 'g', n: 'Field telephones', d: 'Everyone fights 30% stronger on meadow and drylands', e: { ground: { grass: .3, dry: .3 } } },
  // Stars
  { a: 5, f: 'g', n: 'Moon wheat', d: 'Each Garden dome gives 4 more food', e: { gY: 4 } },
  { a: 5, f: 'g', n: 'Pocket atmospheres', d: 'Settling costs 25% less', e: { claim: -25 } },
  { a: 5, f: 'm', n: 'Kindly robots', d: 'Each Star foundry gives 4 more goods', e: { mY: 4 } },
  { a: 5, f: 'm', n: 'Houses that build themselves', d: 'Building costs 20% less', e: { build: -20 } },
  { a: 5, f: 't', n: 'The star roads', d: 'Trade routes pay 9 more', e: { route: 9 } },
  { a: 5, f: 't', n: 'Folded space', d: 'Everyone moves 2 further', e: { mv: 2 } },
  { a: 5, f: 't', n: 'Duty-free moons', d: 'Each Sky harbour gives 4 more goods', e: { tY: 4 } },
  { a: 5, f: 'w', n: 'The shield song', d: '40 might', e: { might: 40 } },
  { a: 5, f: 'w', n: 'Lanterns on the border', d: 'Each Shield tower gives 4 more might', e: { wY: 4 } },
  { a: 5, f: 'l', n: 'Thinking machines', d: 'Each Observatory gives 4 more lore', e: { lY: 4 } },
  { a: 5, f: 'l', n: 'Whale-song grammar', d: '2 friendship with everyone you have met', e: { moodAll: 2 } },
  { a: 5, f: 'l', n: 'The long lens', d: 'Everyone sees 1 further', e: { sight: 1 } },
  { a: 5, f: 'w', n: 'Drill without a floor', d: 'Everyone fights 40% stronger in the Deep', e: { ground: { water: .4 } } },
  { a: 5, f: 'g', n: 'Alien woodcraft', d: 'Everyone fights 30% stronger in forest and marsh', e: { ground: { forest: .3, marsh: .3 } } },
);
const LATE_CORPS = [
  [4, 't', 1, 'The Railway Rifles', 'They have never been late for a battle. They have occasionally been carried past one.', [['2 Railway stations on a road or worn path', { b: 't', by: 'path', n: 2 }]], { own: .3, mv: 1 }, { col: '#7a4a52', hat: 'cap', it: 'gun' }],
  [4, 'g', 1, 'The Potato Battalion', 'Every one of them was a farmer last week. They have brought their own spades, and dug in before anyone asked.', [['3 Machine farms', { b: 'g', n: 3 }]], { d: .4, t: { grass: .15 } }, { col: '#8a7a4a', hat: 'straw', it: 'gun' }],
  [4, 'm', 2, 'The Sappers', 'If they are running, it is a good idea to run with them.', [['An Ironworks of rank 2 with an Iron fort beside it', { b: 'm', by: 'w', rank: 2 }]], { fort: .6, seat: .5, hp: 1 }, { col: '#5a6a74', hat: 'cap', it: 'hammer' }],
  [4, 't', 2, 'The Bicycle Corps', 'Silent, swift, and helpless on gravel.', [['Hold 9 meadows or drylands', { t: OPEN, n: 9 }], ['Trade with, or rule, 3 neighbours', { m: 'routes', n: 3 }]], { t: { grass: .4, dry: .4 }, mv: 1 }, { col: '#3f7a6a', hat: 'cap', it: 'gun', ride: 'cycle' }],
  [4, 'l', 2, 'The Signal Corps', 'They know what you are about to do. You told them, just now, on what you thought was a private line.', [['2 Universities', { b: 'l', n: 2 }]], { unit: .4, band: .4, far: .4, d: .15 }, { col: '#c79a3a', hat: 'cap', it: 'staff' }],
  [4, 'w', 3, 'The Landships', 'It is a shed, on wheels, with a temper. There are four people in it, and none of them can hear the others.', [['2 Ironworks with an Iron fort beside each', { b: 'm', by: 'w', n: 2 }]], { t: { grass: .4, dry: .4, hill: .25 }, fort: .4, hp: 2 }, { col: '#6b6a5a', hat: 'cap', it: 'gun', ride: 'tank' }],
  [4, 'w', 3, 'The Sky Lancers', 'They fight from balloons, in scarves. There is no need for the scarves.', [['An Iron fort on a mountain or hills, near a named place', { b: 'w', t: HIGH, by: 'mark' }], ['Hold 5 named places', { mark: 1, n: 5 }]], { t: { mtn: .5, hill: .5 }, unit: .3, mv: 1, heal: 1 }, { col: '#c2504f', hat: 'scarf', it: 'spear', cape: 1, ride: 'balloon' }],
  [5, 't', 1, 'The Comet Riders', 'You do not steer a comet. You make suggestions.', [['3 Sky harbours', { b: 't', n: 3 }]], { t: { water: .3 }, mv: 1 }, { col: '#38b2c4', hat: 'glass', it: 'spear' }],
  [5, 'g', 1, 'The Gardeners', 'They would much rather be pruning. This is what makes them frightening.', [['Hold 7 forests or marshes', { t: ['forest', 'marsh'], n: 7 }]], { t: { forest: .4, marsh: .4 }, heal: 1 }, { col: '#4f9a6a', hat: 'glass', it: 'staff' }],
  [5, 'm', 2, 'The Tin Hundred', 'There are a hundred and six of them. It seemed unkind to correct the sign.', [['A Star foundry of rank 3', { b: 'm', rank: 3 }]], { d: .3, fort: .35, hp: 2 }, { col: '#9aa6b8', hat: 'glass', it: 'hammer' }],
  [5, 'l', 2, 'The Whale Singers', 'They have never fired a shot. The whales have never needed them to.', [['An Observatory with a Sky harbour beside it', { b: 'l', by: 't' }], ['Hold 9 spaces of the Deep', { t: ['water'], n: 9 }]], { t: { water: .6 }, unit: .3, heal: 1 }, { col: '#8f7ad8', hat: 'none', robe: 1, it: 'staff' }],
  [5, 't', 2, 'The Free Captains', 'Forty ships, forty flags, one insurance policy.', [['Trade with, or rule, 4 neighbours', { m: 'routes', n: 4 }], ['2 Star docks', { b: 't', t: ['water'], n: 2 }]], { coast: .4, band: .5, unit: .4, loot: 1 }, { col: '#e0862b', hat: 'tri', it: 'sword', cape: 1 }],
  [5, 'w', 3, 'The Lantern Fleet', 'When they come over the horizon, people think that it is morning.', [['2 Sky harbours with a Shield tower beside each', { b: 't', by: 'w', n: 2 }]], { t: { water: .5 }, seat: .4, mv: 1, hp: 1 }, { col: '#ffd24a', hat: 'glass', it: 'sword', cape: 1 }],
  [5, 'l', 3, 'The First Family', 'Nineteen of them, always nineteen, in old furs, carrying one coal in a clay pot. No one has ever got past them.', [['A Shield tower of rank 3 beside The First City', { b: 'w', by: 'seat', rank: 3 }], ['Hold 6 named places', { mark: 1, n: 6 }]], { own: .6, seat: .5, d: .3, hp: 2, heal: 1 }, { col: '#ff9a3c', hat: 'hood', it: 'spear', cape: 1 }],
];
CARDS.push(...LATE_CORPS.map(([a, f, r, n, x, q, p, l]) => ({ a, f, n, d: '', e: {}, u: 1, r, x, q, p, l })));

// Places to find. {who} is whoever got there first; the place keeps their name in every later age.
// Each option: [label, effects, calling]. Resource numbers are multiplied by the age's scale.
const SITES = [
  { a: 0, n: "{who}'s Flint", i: 'rock', x: 'A cliff has split, and the inside is black glass. It takes an edge like nothing you have held.', o: [['Knap tools', { goods: 7 }, 'm'], ['Knap spearheads', { might: 2, goods: 2 }, 'w']] },
  { a: 0, n: "{who}'s Spring", i: 'spring', x: 'Warm water, rising out of cold stone. Deer stand in it as if they were invited.', o: [['Bathe and tell stories', { lore: 5 }, 'l'], ['Hunt the deer', { food: 9 }, 'w']] },
  { a: 0, n: 'The Painted Cave', i: 'cave', x: 'Handprints. Dozens. Some are smaller than any child of yours.', o: [['Add your own hands', { lore: 6 }, 'l'], ['Scrape the ochre to trade', { goods: 8 }, 't']] },
  { a: 0, n: "{who}'s Barley", i: 'grain', x: 'A slope of tall grass, heavy at the tips. {who} chews one and stops walking.', o: [['Carry seed home', { food: 5, claimFree: 1 }, 'g'], ['Eat well today', { food: 11 }, 'g']] },
  { a: 0, n: 'The Honey Oak', i: 'tree', x: 'The whole tree hums.', o: [['Smoke them out', { food: 8, goods: 2 }, 'g'], ['Learn how they build', { goods: 4, lore: 3 }, 'm']] },
  { a: 0, n: 'The Whale Bones', i: 'bones', x: 'Ribs taller than huts, and no sea in sight. Nobody has an explanation. Everybody has a theory.', o: [['Build with them', { goods: 8 }, 'm'], ['Leave them standing', { lore: 6 }, 'l']] },
  { a: 0, n: "{who}'s Lookout", i: 'view', x: 'From up here the river is a thread, and there is smoke where there should be none.', o: [['Map what you see', { reveal: 4 }, 't'], ['Watch the smoke', { reveal: 2, might: 1 }, 'w'], ['Learn to use the high ground', { ground: { hill: .15 } }, 'w']] },
  { a: 0, n: 'The Wolf Rocks', i: 'den', x: 'Yellow eyes, four pairs. Behind them, something small is whimpering.', o: [['Drive them off', { fight: 4, win: { food: 8, might: 2 } }, 'w'], ['Leave meat. Come back tomorrow.', { food: -4, sight: 1 }, 'g'], ['Watch how they hunt', { ground: { forest: .15 } }, 'w']] },

  { a: 1, n: 'The Green Seam', i: 'rock', x: 'The hillside weeps green after rain. The smiths have been looking for this for two generations.', o: [['Open a mine', { goods: 8 }, 'm'], ['Arm the young', { might: 4 }, 'w']] },
  { a: 1, n: 'The Standing Stones', i: 'stones', x: 'Eleven stones, one gap. At midsummer the sun comes up through the gap.', o: [['Keep the calendar', { lore: 7 }, 'l'], ['Hold a fair here', { goods: 6, moodAll: 1 }, 't']] },
  { a: 1, n: "{who}'s Horses", i: 'herd', x: 'They run when you run. They stop when you stop. This goes on all afternoon.', o: [['Ride them', { mv: 1 }, 't'], ['Yoke them', { food: 10 }, 'g'], ['Learn to fight from their backs', { ground: { grass: .15, dry: .15 } }, 'w']] },
  { a: 1, n: 'The Salt Pans', i: 'salt', x: 'White to the horizon. Whoever holds this decides who eats meat in winter.', o: [['Trade it fairly', { goods: 7, moodAll: 1 }, 't'], ['Fence it', { goods: 12, moodAll: -1 }, 'w']] },
  { a: 1, n: 'The Drowned Village', i: 'ruin', x: 'Roof posts, just under the water. They built the way your great-grandparents did.', o: [['Learn why they left', { lore: 7 }, 'l'], ['Salvage the bronze', { goods: 9 }, 'm'], ['Learn the ways through the reeds', { ground: { marsh: .25, water: .1 } }, 'w']] },
  { a: 1, n: "{who}'s Vineyard", i: 'grain', x: 'Wild grapes on a warm wall. The birds that eat them fly crooked.', o: [['Press the grapes', { food: 5, goods: 5 }, 'g'], ['Pour the first cup for strangers', { moodAll: 2 }, 't']] },
  { a: 1, n: "The Robbers' Den", i: 'den', x: 'A camp with too many good cloaks for the number of men in it.', o: [['Attack before dawn', { fight: 8, win: { goods: 13, might: 2 } }, 'w'], ['Hire them', { goods: -5, might: 4 }, 'w']] },

  { a: 2, n: 'The Red Mountain', i: 'rock', x: 'Compass needles spin here. The whole mountain is ore.', o: [['Charter the guilds', { goods: 9 }, 'm'], ['Forge for the host', { might: 6 }, 'w']] },
  { a: 2, n: 'The Buried Library', i: 'ruin', x: 'Shelves in the sand, and the scrolls still roll open. One margin note reads: do not trust the king.', o: [['Copy everything', { lore: 8 }, 'l'], ['Sell the maps', { goods: 6, reveal: 4 }, 't']] },
  { a: 2, n: 'The Amber Coast', i: 'salt', x: 'After storms the beach glows. Children here use a fortune as skipping stones.', o: [['Buy at a fair price', { goods: 7, lore: 3 }, 't'], ['Claim the beach', { claimFree: 2 }, 'g']] },
  { a: 2, n: 'The Lost Legion', i: 'stones', x: 'Four hundred helmets in a neat row. Whoever they were, they stopped here and took them off.', o: [['Take up the helmets', { might: 6 }, 'w'], ['Settle where they settled', { claimFree: 2 }, 'g']] },
  { a: 2, n: "{who}'s Pass", i: 'view', x: 'Everyone said the range had no way through. {who} is standing in it.', o: [['Cut a road', { mv: 1 }, 't'], ['Build a gate', { might: 5 }, 'w'], ['Winter there, and learn it', { ground: { mtn: .25 } }, 'w']] },
  { a: 2, n: 'The Weeping Saint', i: 'cave', x: 'Water runs from the statue every spring. The mason who carved it says he did not plan that.', o: [['Open it to pilgrims', { lore: 5, goods: 4 }, 'l'], ['Host the peace here', { moodAll: 2 }, 'l']] },
  { a: 2, n: "The Pretender's Tower", i: 'den', x: 'A man here claims your throne, and he has the nose for it.', o: [['Storm the tower', { fight: 15, win: { goods: 12, lore: 6 } }, 'w'], ['Offer him a title', { goods: -5, might: 4, lore: 3 }, 't']] },

  { a: 3, n: 'The Clove Islands', i: 'tree', x: 'You can smell them a day before you see them.', o: [['Sign a trade treaty', { goods: 10, moodAll: 1 }, 't'], ['Plant them at home', { food: 11 }, 'g']] },
  { a: 3, n: "{who}'s Volcano", i: 'view', x: 'The crew votes, unanimously, to go no closer. {who} has already left with a notebook.', o: [['Chart the coast', { reveal: 6 }, 't'], ['Publish the notebook', { lore: 9 }, 'l'], ['Train on the slopes', { ground: { mtn: .25, hill: .1 } }, 'w']] },
  { a: 3, n: 'The Tortoise Shore', i: 'bones', x: 'Every island has the same bird, and on every island its beak is different. This bothers someone aboard a great deal.', o: [['Let them be bothered', { lore: 11 }, 'l'], ['Restock and sail', { food: 9, mv: 1 }, 't']] },
  { a: 3, n: 'The Narrow Isthmus', i: 'salt', x: 'Two oceans, and a walk of one day between them.', o: [['Dig', { goods: -4, mv: 2 }, 'm'], ['Fortify it', { might: 9 }, 'w']] },
  { a: 3, n: 'The Sunken Temple', i: 'ruin', x: 'The columns match the ones in your own oldest quarter. Exactly.', o: [['Raise a column', { lore: 9 }, 'l'], ['Dive for the gold', { goods: 11 }, 'm']] },
  { a: 3, n: 'The Free Port', i: 'spring', x: 'No flag, eleven languages, excellent soup.', o: [['Recognise it', { moodAll: 2, goods: 4 }, 't'], ['Recruit there', { might: 6, goods: 4 }, 'w']] },
  { a: 3, n: "The Corsairs' Cove", i: 'den', x: 'Nine hulls, no colours. They have seen you too.', o: [['Burn the fleet', { fight: 24, win: { goods: 16, might: 5 } }, 'w'], ['Sell them pardons', { goods: 5, might: 4 }, 't'], ['Learn how they do it', { ground: { water: .2 } }, 'w']] },

  // Only ever found beyond the frontier
  { a: 0, far: 1, n: 'The Endless Herd', i: 'herd', x: 'It takes the whole day to walk past you. {who} stops counting at dusk, and it is still going.', o: [['Follow it a little way', { food: 22 }, 'w'], ['Drive some of them home', { food: 9, claimFree: 2 }, 'g']] },
  { a: 0, far: 1, n: 'The Sky Stone', i: 'rock', x: 'It fell from somewhere. The ground around it is glass, and it sings when struck.', o: [['Break off a piece', { goods: 18 }, 'm'], ['Listen', { lore: 13 }, 'l']] },
  { a: 1, far: 1, n: 'The Unlocked City', i: 'ruin', x: 'Streets, wells, a thousand doors, all open. The bread ovens have been swept.', o: [['Take what they left', { goods: 20 }, 'm'], ['Copy the walls', { lore: 15 }, 'l']] },
  { a: 1, far: 1, n: "{who}'s River of Tin", i: 'rock', x: 'Grey pebbles, everywhere, for a day’s walk. The smiths back home will weep.', o: [['Load every animal', { goods: 21 }, 't'], ['Arm the caravans', { might: 9 }, 'w']] },
  { a: 2, far: 1, n: 'The Last Wall', i: 'stones', x: 'It runs from one horizon to the other. Whatever it was keeping out, or in, there is a gate, and the gate is ajar.', o: [['Study the masonry', { lore: 18 }, 'l'], ['Take the garrison’s arms', { might: 13 }, 'w'], ['Walk its whole length', { ground: { hill: .2, mtn: .2 } }, 'w']] },
  { a: 2, far: 1, n: 'The Market at the End', i: 'salt', x: 'Traders from places that are not on your maps, selling things you have no word for.', o: [['Buy one of everything', { goods: 20, lore: 5 }, 't'], ['Bring the seeds home', { food: 24 }, 'g']] },
  { a: 3, far: 1, n: 'The Ice Lights', i: 'view', x: 'Green curtains, the height of the sky. The compass gives up. {who} does not.', o: [['Winter here and measure', { lore: 24 }, 'l'], ['Name the passage', { mv: 2 }, 't']] },
  { a: 3, far: 1, n: 'The Unclaimed Shore', i: 'tree', x: 'No smoke, no sails, no footprints. The charts will need another sheet.', o: [['Send for settlers', { claimFree: 5 }, 'g'], ['Load the timber', { goods: 26 }, 'm']] },

  // Places that teach you to fight on their ground
  { a: 0, n: 'The Reed Maze', i: 'spring', x: 'The reeds close behind you. {who} walks in at noon and walks out at dusk, somewhere else, pleased.', o: [['Learn the way through', { ground: { marsh: .25 } }, 'w'], ['Cut reeds for roofs', { goods: 7 }, 'm']] },
  { a: 1, n: 'The Goat Stair', i: 'view', x: 'Steps, going up a cliff, far too small for people. The goats look down with something like pity.', o: [['Practise until it is easy', { ground: { mtn: .15, hill: .1 } }, 'w'], ['Follow the goats', { food: 6, reveal: 3 }, 'g']] },
  { a: 2, n: 'The Frozen Camp', i: 'stones', x: 'Tents, still standing, stiff as boards. They were ready for everything except the cold.', o: [['Learn from their mistakes', { ground: { snow: .3, forest: .1 } }, 'w'], ['Take the good tents', { goods: 9 }, 'm']] },
  { a: 3, n: 'The Storm Shelf', i: 'salt', x: 'Every ship in the world goes around this water. {who} would like to know why, from the inside.', o: [['Drill the fleet here', { ground: { water: .2 } }, 'w'], ['Mark it on every chart, and sell them', { goods: 11 }, 't']] },
];

// Turn events. at: fixed turn, else drawn at random. if: legacy condition (calling led an earlier age).
const EVENTS = [
  { a: 0, n: 'The quarrel', x: '{hero} and {hero2} have not spoken in three days. It is about a pot. It is not about a pot.', o: [['Give them each a fire to tend', { claimFree: 1 }, 'g'], ['Make them hunt together', { food: 7 }, 'w'], ['Tell the story of the two rivers', { lore: 5 }, 'l']] },
  { a: 0, n: 'A stranger at dusk', x: 'She carries a drum and no food. She is not afraid of you, which is interesting.', o: [['Feed her', { food: -4, lore: 7 }, 'l'], ['Ask what lies beyond', { reveal: 3 }, 't'], ['Put her to work', { goods: 6 }, 'm']] },
  { a: 0, n: 'The good autumn', x: 'More nuts than baskets. More fish than smoke.', o: [['Weave more baskets', { goods: 7 }, 'm'], ['Send some to the neighbours', { food: -3, moodAll: 2 }, 't'], ['Feast', { food: 5, lore: 3 }, 'g']] },
  { a: 0, n: 'First words', x: 'The youngest has made up a mark for each person in the family. Yours has very large ears.', o: [['Teach the marks to everyone', { lore: 6 }, 'l'], ['Mark the tools with them', { goods: 6 }, 'm'], ['Mark the borders with them', { might: 2 }, 'w']] },

  { a: 1, at: 3, n: 'The law of blood', x: 'A man is dead in the market. Both families are standing outside your door, and they are waiting to learn what kind of place this is.', o: [['A price is paid in goods', { perm: { route: 1 } }, 't', 'Law: the blood price. Routes pay 1 more for good.'], ['A life for a life', { perm: { might: 4 } }, 'w', 'Law: a life for a life. 4 might for good.'], ['The elders decide, and explain', { perm: { lY: 1 } }, 'l', 'Law: the open court. Lore buildings give 1 more for good.']] },
  { a: 1, at: 9, n: 'The law of land', x: 'Your village had no fences. The town has nothing else. Who owns the field?', o: [['Whoever works it', { perm: { gY: 1 } }, 'g', 'Law: the worked field. Food buildings give 1 more for good.'], ['Whoever improves it', { perm: { mY: 1 } }, 'm', 'Law: the improved field. Craft buildings give 1 more for good.'], ['Whoever can hold it', { perm: { wY: 1 } }, 'w', 'Law: the held field. Forts give 1 more might for good.']] },
  { a: 1, if: 'w', n: 'Old habits', x: 'Your grandparents took what they wanted from the next fire over. Now the young ask when it will be their turn.', o: [['Now', { might: 4 }, 'w'], ['Guard the caravans instead', { goods: 9 }, 't'], ['Write the raids into a poem', { lore: 7 }, 'l']] },
  { a: 1, if: 'm', n: 'The copied pot', x: 'Three valleys away, someone is selling pots with your family mark on them. They are not bad.', o: [['Hire the forger', { goods: 9 }, 'm'], ['Make the mark a seal', { goods: 4, moodAll: 1 }, 't'], ['Smash them', { might: 3 }, 'w']] },
  { a: 1, if: 'l', n: 'The song is wrong', x: 'Two temples sing the founding song with different endings. In one of them, {hero} dies.', o: [['Write down one version', { goods: 6 }, 'm'], ['Write down both', { lore: 8 }, 'l'], ['Ask the neighbours how they sing it', { moodAll: 2 }, 't']] },
  { a: 1, n: 'The flood year', x: 'The river takes the lower fields and leaves behind a hand of black mud.', o: [['Plant in it', { food: 9 }, 'g'], ['Raise the banks', { goods: 7 }, 'm'], ['Move uphill', { claimFree: 2 }, 'g']] },
  { a: 1, n: 'Copper and tin', x: '{foe} has the tin. You have the copper. Neither of you has said so out loud.', o: [['Say so out loud', { moodAll: 2 }, 't'], ['Find your own tin', { reveal: 4 }, 't'], ['Take theirs quietly', { goods: 11, moodAll: -1 }, 'w']] },

  { a: 2, at: 4, n: 'The empty throne', x: 'The old ruler has died and left two heirs: {hero}, who is loved, and {hero2}, who is right.', o: [['Crown the one who is loved', { perm: { claim: -10 } }, 'g', 'The beloved crown. Settling is 10% cheaper for good.'], ['Crown the one who is right', { perm: { build: -10 } }, 'm', 'The careful crown. Building is 10% cheaper for good.'], ['Let the host acclaim', { perm: { might: 8 } }, 'w', 'The acclaimed crown. 8 might for good.']] },
  { a: 2, at: 11, n: 'The great charter', x: 'The lords have ridden in together, which they never do. They have brought a document and a very steady pen.', o: [['Sign', { perm: { tY: 1, mY: 1 } }, 't', 'The charter. Trade and craft buildings give 1 more for good.'], ['Sign, and add the commons', { perm: { gY: 1, lY: 1 } }, 'l', 'The wide charter. Food and lore buildings give 1 more for good.'], ['Close the gates', { perm: { might: 7, wY: 1 } }, 'w', 'The torn charter. 7 might, and forts give 1 more, for good.']] },
  { a: 2, if: 'w', n: 'The raider kings', x: 'A foreign chronicle calls you "the wolves out of the small hills." The court is delighted.', o: [['Put a wolf on the banner', { might: 7 }, 'w'], ['Send the author a gift', { moodAll: 2 }, 't'], ['Commission a better chronicle', { lore: 9 }, 'l']] },
  { a: 2, if: 't', n: 'The oldest road', x: '{road} is cracking. It was a footpath once. Someone has found the stone where the first walker rested.', o: [['Pave it again', { mv: 1 }, 'm'], ['Toll it', { goods: 12 }, 't'], ['Build a shrine at the stone', { lore: 9 }, 'l']] },
  { a: 2, if: 'g', n: "The founders' barley", x: 'One field near the capital still grows the first grain. The yield is terrible. Nobody will plough it up.', o: [['Protect it', { lore: 8 }, 'l'], ['Cross it with the new wheat', { food: 14 }, 'g'], ['Brew something royal', { goods: 9 }, 't']] },
  { a: 2, n: 'The travelling scholar', x: 'She has walked through six kingdoms and has a list of what each one does badly. Yours is short, but pointed.', o: [['Read the list', { lore: 9 }, 'l'], ['Read the others', { goods: 6, reveal: 3 }, 't'], ['Hire her', { goods: -4, card: 1 }, 'l']] },
  { a: 2, n: 'Border stones', x: 'Every spring the border stones of {foe} are a little closer. The stones do not have legs.', o: [['Move them back at night', { claimFree: 2 }, 'g'], ['Post archers', { might: 6 }, 'w'], ['Propose a shared market', { goods: 5, moodAll: 2 }, 't']] },

  { a: 3, at: 4, n: 'The constitution', x: 'A crowded, hot room. They have agreed on everything except the first sentence.', o: [['"We, who trade freely"', { perm: { route: 3, tY: 1 } }, 't', 'A nation of merchants. Routes pay 3 more, ports 1 more.'], ['"We, who know"', { perm: { lY: 2 } }, 'l', 'A nation of letters. Academies give 2 more lore.'], ['"We, who stand ready"', { perm: { might: 14 } }, 'w', 'A nation in arms. 14 might.'], ['"We, who feed each other"', { perm: { gY: 2 } }, 'g', 'A commonwealth. Breadbaskets give 2 more food.']] },
  { a: 3, if: 'm', n: 'The first workshop', x: 'Engineers digging a foundation have found a yard of flint chips, deep down. The foreman has stopped the work without asking anyone.', o: [['Build the museum here', { lore: 12 }, 'l'], ['Build the mill beside it', { goods: 13 }, 'm'], ['Put a chip in every ship', { mv: 1 }, 't']] },
  { a: 3, if: 'w', n: 'The long memory', x: 'The admiralty still sings a raiding song from the first village. Ambassadors have asked about the lyrics.', o: [['Sing louder', { might: 11 }, 'w'], ['Change the lyrics', { moodAll: 2 }, 't'], ['Print them, with notes', { lore: 11 }, 'l']] },
  { a: 3, if: 'l', n: 'The map of everything', x: 'The academy wants to print one map with every place your people have ever named.', o: [['Pay for it', { goods: -4, card: 1 }, 'l'], ['Sell subscriptions', { goods: 12 }, 't'], ['Send surveyors first', { reveal: 7 }, 't']] },
  { a: 3, n: 'A message in a bottle', x: 'It is from {hero}, who has been missing for a generation. It gives a latitude and says: bring seeds.', o: [['Bring seeds', { claimFree: 3 }, 'g'], ['Bring cannon', { might: 9 }, 'w'], ['Bring a mapmaker', { reveal: 7 }, 't']] },
  { a: 3, n: 'The two inventors', x: 'They arrived an hour apart with the same machine. Each accuses the other of time travel.', o: [['Patent both', { goods: 12 }, 'm'], ['Make them share a chair', { lore: 12 }, 'l'], ['Classify it', { might: 9 }, 'w']] },
  { a: 3, n: 'Dinner with {foe}', x: 'Eleven courses. At the eighth, their minister slides a map across the table with one line drawn on it.', o: [['Agree to the line', { moodAll: 2 }, 't'], ['Move the line', { claimFree: 3 }, 'g'], ['Fold the map into a boat', { lore: 9, might: 3 }, 'l']] },

  { a: 0, n: 'The hiding game', x: 'The children have been playing it all summer. This morning nobody can find any of them, and they are all within ten steps.', o: [['Ask them to teach the hunters', { ground: { forest: .15 } }, 'w'], ['Have them guard the stores', { food: 7 }, 'g'], ['Make up a song about it', { lore: 5 }, 'l']] },
  { a: 1, n: 'The shepherds know', x: 'Raiders tried the high pastures and came down much faster than they went up. The shepherds would rather not discuss it.', o: [['Have the shepherds train your warbands', { ground: { hill: .2 } }, 'w'], ['Give them the pastures', { claimFree: 2 }, 'g'], ['Buy a great deal of cheese', { food: 9 }, 't']] },
  { a: 2, n: 'The outlaw in the wood', x: 'Nobody has caught her in nine years. She has sent a letter. She is tired, and would like a house.', o: [['Pardon her. She trains the host.', { ground: { forest: .2 } }, 'w'], ['Pardon her. She tells her story.', { lore: 9 }, 'l'], ['A house costs money. She has some.', { goods: 9 }, 't']] },
  { a: 3, n: 'The admiral and the general', x: 'Each believes the other arm of service is decorative. They have been seated together.', o: [['Side with the admiral', { ground: { water: .2 } }, 'w'], ['Side with the general', { ground: { grass: .2, dry: .2 } }, 'w'], ['Seat them further apart', { lore: 9 }, 'l']] },
];

// One foreseeable trial per age. Two ways through; both visible from the start.
const TRIAL = [
  { n: 'The Long Winter', x: 'The geese left a month early. The oldest have seen this once before.', a: ['Store 70 food', 'food', 70], b: ['Have 2 friends among the neighbours', 'friends', 2], good: { lore: 8, claimFree: 2 }, win: 'The snow reached the roofs and the fire never went out. Children born this spring are given longer names.', lose: 'The snow reached the roofs. Two hearths at the edge of the clearing did not see the thaw.', f: 'g' },
  { n: 'The Horde', x: 'Dust in the east, for nine days now.', a: ['Reach 30 might', 'might', 30], b: ['Hold 100 goods for tribute', 'goods', 100], good: { goods: 10, claimFree: 2 }, win: 'They looked at your walls, or your gifts, for a long time. Then they went around.', lose: 'They came through the outer fields in one morning. The outer fields are not yours any more.', f: 'w' },
  { n: 'The Grey Sickness', x: 'A port to the south has closed its gates from the inside.', a: ['Earn 34 lore a turn', 'loreInc', 34], b: ['Store 380 food for quarantine', 'food', 380], good: { lore: 12, claimFree: 2 }, win: 'The gates closed, the bread came over the walls in baskets, and the bells stayed quiet.', lose: 'For a year the bells did not stop. Some villages have only a name left.', f: 'l' },
  { n: 'The Great War', x: 'Every embassy in the city has its lamps lit tonight.', a: ['Reach 105 might', 'might', 105], b: ['Have 3 friendly powers', 'friends', 3], good: { goods: 14, moodAll: 1 }, win: 'It ended at a table, and the table was yours.', lose: 'It ended. The new borders were drawn by other people.', f: 'w' },
  { n: 'The Iron War', x: 'All the railway timetables in the world have been cleared for August.', a: ['Reach 170 might', 'might', 170], b: ['Have 3 friendly powers', 'friends', 3], good: { goods: 16, claimFree: 2 }, win: 'On the first night both sides sang the same song, from two different ditches. In the morning nobody could be made to go on.', lose: 'It was to be over by winter. The outer towns are names on a wall now, in very small letters.', f: 'w' },
  { n: 'The Fading', x: 'The oldest star in the sky has gone the colour of an ember. It is the one that everybody orbits.', a: ['Earn 110 lore a turn, and learn how to mend it', 'loreInc', 110], b: ['Hold 1100 goods, and build another', 'goods', 1100], good: { lore: 20, moodAll: 1 }, win: 'Somebody remembered how it is done. You take a coal, and you cup your hands around it, and you blow, very gently. It caught.', lose: 'It went out in the evening, like any fire. The outer worlds were dark by morning.', f: 'l' },
];

// Objectives: what is counted, its name, how many, how many more than you began the age with, and what meeting it brings. None is needed. In the last age they name the ending.
const GOALS = [
  [['know', 'Explore 170 spaces', 170, 0, { perm: { sight: 1 } }], ['hold', 'Hold 20 spaces', 20, 0, { perm: { gY: 1 } }], ['cards', 'Make 3 discoveries', 3, 0, { perm: { lY: 1 } }], ['dealt', 'Settle matters with 2 neighbours', 2, 0, { perm: { route: 1 } }], ['whole', 'Hold a whole region of 7 spaces', 1, 0, { perm: { mY: 1 } }]],
  [['know', 'Explore 260 spaces', 260, 0, { perm: { claim: -10 } }], ['hold', 'Hold 32 spaces', 32, 0, { perm: { gY: 1 } }], ['cards', 'Make 5 discoveries', 5, 0, { perm: { lY: 1 } }], ['routes', 'Trade with, or rule, 2 neighbours', 2, 0, { perm: { route: 2 } }], ['might', 'Reach 35 might', 35, 0, { perm: { might: 4 } }]],
  [['know', 'Explore 330 spaces', 330, 0, { perm: { mv: 1 } }], ['hold', 'Hold 42 spaces', 42, 0, { perm: { mY: 1 } }], ['cards', 'Make 5 discoveries', 5, 0, { perm: { lY: 1 } }], ['sworn', 'Bring a kingdom under your crown', 1, 0, { perm: { might: 8 } }], ['marks', 'Hold {n} named places', 5, 2, { perm: { tY: 1 } }]],
  [['know', 'Explore 380 spaces', 380, 0, { perm: { sight: 1 } }], ['hold', 'Hold 52 spaces', 52, 0, { perm: { gY: 2 } }], ['cards', 'Make 6 discoveries', 6, 0, { perm: { lY: 2 } }], ['tradeInc', 'Earn 160 goods a turn from trade', 160, 0, { perm: { route: 4 } }], ['sworn', 'Bring an empire under your flag', 1, 0, { perm: { might: 14 } }]],
  [['know', 'Explore 420 spaces', 420, 0, { perm: { mv: 1 } }], ['hold', 'Hold 58 spaces', 58, 0, { perm: { mY: 3 } }], ['cards', 'Make 6 discoveries', 6, 0, { perm: { lY: 3 } }], ['whole', 'Hold 4 whole regions of 7 spaces', 4, 0, { perm: { build: -10 } }], ['marks', 'Hold {n} named places', 6, 2, { perm: { tY: 3 } }]],
  [['sworn', 'Dominion: bring 2 powers under your flag', 2, 0, { might: 40 }], ['tradeInc', 'Commerce: earn 420 goods a turn from trade', 420, 0, { goods: 25 }], ['cards', 'Enlightenment: make 6 discoveries', 6, 0, { food: 25 }], ['allies', 'Concord: 3 powers as full allies with a trade route', 3, 0, { moodAll: 2 }], ['hold', 'Commonwealth: hold 66 spaces', 66, 0, { goods: 25 }]],
];
const DEST = {
  sworn: ['Dominion', 'No world on the chart turns without your leave.'],
  tradeInc: ['Commerce', 'There is no harbour among the stars where your coin is counted twice.'],
  cards: ['Enlightenment', 'The lamps in the observatory have not gone out in a thousand years.'],
  allies: ['Concord', 'Four flags fly beside yours, and none of them is lower.'],
  hold: ['Commonwealth', 'From the first fire to the farthest star, it is one country.'],
  time: ['The long evening', 'Others will write the next chapter. They will need your maps to do it.'],
  fall: ['The fire goes out', 'Somebody else will find the hearthstones, a long time from now, and wonder who sat here.'],
};

// People you can meet on the road. str: share of their people's strength, loot: goods for robbing them.
const UNITS = {
  settle: { n: ['family on the move', 'settlers', 'settlers', 'colonists', 'homesteaders', 'pilgrim ship'], str: .35, loot: 6, x: 'Everything they own is on their backs. They are looking for somewhere to stop.' },
  trade: { n: ['traders', 'caravan', 'merchants', 'merchant ships', 'goods train', 'star traders'], str: .45, loot: 10, x: 'Bound for your home with goods to sell. Every arrival pays you.' },
  scout: { n: ['wanderer', 'riders', 'envoys', 'explorers', 'surveyors', 'starfarers'], str: .3, loot: 3, x: 'Seeing what there is to see. They will pick up any find they reach before you.' },
  war: { n: ['fighters', 'warband', 'host', 'war fleet', 'regiment', 'star fleet'], str: .7, loot: 7, x: 'On their way to someone else’s land. Not yours, today.' },
  guard: { n: ['watch', 'guards', 'garrison', 'garrison', 'garrison', 'star guard'], str: .4, loot: 3, x: 'Sent out to stand on their own land for as long as your fighters are near it.' },
};

// Remains of someone lost beyond the frontier in an earlier age
const NOTES = [
  'Day nine: we can still see the smoke from home. Day ten: we cannot.',
  'Whoever finds this, the berries by the split rock are fine. The other ones are not.',
  'We are not lost. We know exactly where we are. It is home that has moved.',
  'It is beautiful here. Nobody will believe how beautiful. Tell them anyway.',
];
const lostSite = L => ({
  n: '{who}', name: `${L.name}'s Last Camp`, i: 'stones',
  x: `A ring of stones, ${2 + L.steps % 5} cold hearths, and ${['a strip of bark', 'a clay tablet', 'a folded letter', 'a logbook', 'a roll of film', 'a small recorder, still running,'][L.a0]} wrapped against the ${L.a0 > 4 ? 'dust' : 'rain'}. ${L.name} left home in the ${AGES[L.a0].name} and was never seen again. “${NOTES[L.id % NOTES.length]}”`,
  o: [['Read every word aloud', { lore: 9 }, 'l'], ['Follow the last page', { reveal: 7 }, 't'], ['Finish what they started', { claimFree: 3 }, 'g']],
});
const backOpts = L => [['Give them a fire of their own', { party: L.kind, lore: 3 }, 't'], ['Ask what is out there', { area: 4, lore: 6 }, 'l'], ['Plant the seeds they carried', { food: 8, claimFree: 2 }, 'g']];

if (typeof module !== 'undefined') module.exports = {};
