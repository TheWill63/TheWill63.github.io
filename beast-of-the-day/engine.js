// Battle rules for Beast of the Day. No randomness: same moves always give the same result.
// Used by the page and by tools/pick-days.js (which plays out every matchup).
const ELEMENTS = ['flame', 'moss', 'stone', 'storm', 'tide']; // each one beats the next, tide beats flame
const strong = (a, b) => ELEMENTS[(ELEMENTS.indexOf(a) + 1) % 5] === b;

// kinds: hit (p = power), wind (next hit doubled), guard (block most of the reply, g = damage thrown back), heal
// extras on a hit: ache (damage every turn), crack (every later hit does more), rest (not twice in a row),
// drain (heal half), ifAche / ifCrack (bonus when the foe has that)
const BEASTS = {
  kettlehog: { name: 'Kettlehog', el: 'flame', hp: 62, loop: [0, 3, 2, 1], moves: [
    { n: 'Quill Jab', el: 'flame', p: 12 },
    { n: 'Boil Over', el: 'flame', p: 25, rest: 1 },
    { n: 'Slow Simmer', wind: 1 },
    { n: 'Scald', el: 'tide', p: 6, ache: 4 }] },
  wickmoth: { name: 'Wickmoth', el: 'flame', hp: 56, loop: [1, 0, 3, 2], moves: [
    { n: 'Dust Flutter', el: 'storm', p: 11 },
    { n: 'Hot Wax', el: 'flame', p: 5, ache: 4 },
    { n: 'Flare Up', el: 'flame', p: 11, ifAche: 11 },
    { n: 'Snuff Out', guard: 9 }] },
  plotslug: { name: 'Plotslug', el: 'moss', hp: 68, loop: [0, 1, 3, 2], moves: [
    { n: 'Slime Trail', el: 'tide', p: 6, crack: 5 },
    { n: 'Bramble Hug', el: 'moss', p: 13 },
    { n: 'Compost', heal: 20 },
    { n: 'Overgrow', el: 'moss', p: 10, ifCrack: 10 }] },
  logjaw: { name: 'Logjaw', el: 'moss', hp: 64, loop: [3, 2, 0, 1], moves: [
    { n: 'Chomp', el: 'moss', p: 13 },
    { n: 'Timber', el: 'stone', p: 25, rest: 1 },
    { n: 'Lie Still', guard: 11 },
    { n: 'Splinter', el: 'moss', p: 6, ache: 4 }] },
  bricklebuck: { name: 'Bricklebuck', el: 'stone', hp: 66, loop: [3, 1, 0, 2], moves: [
    { n: 'Headbutt', el: 'stone', p: 14 },
    { n: 'Run-Up', wind: 1 },
    { n: 'Mortar Up', guard: 8 },
    { n: 'Loose Brick', el: 'stone', p: 7, crack: 5 }] },
  gravelgoose: { name: 'Gravelgoose', el: 'stone', hp: 62, loop: [0, 2, 1, 3], moves: [
    { n: 'Awful Honk', el: 'storm', p: 7, crack: 5 },
    { n: 'Rockslide', el: 'stone', p: 25, rest: 1 },
    { n: 'Hard Peck', el: 'stone', p: 12 },
    { n: 'Preen', heal: 19 }] },
  umbrellark: { name: 'Umbrellark', el: 'storm', hp: 58, loop: [0, 2, 1, 3], moves: [
    { n: 'Spoke Stab', el: 'storm', p: 14 },
    { n: 'Open Up', guard: 11 },
    { n: 'Updraft', wind: 1 },
    { n: 'Drip Dry', el: 'tide', p: 11, drain: 1 }] },
  squallster: { name: 'Squallster', el: 'storm', hp: 59, loop: [3, 1, 0, 2], moves: [
    { n: 'Crow', wind: 1 },
    { n: 'Spur Kick', el: 'storm', p: 13 },
    { n: 'Lightning Rod', el: 'storm', p: 25, rest: 1 },
    { n: 'Spin Vane', el: 'stone', p: 7, crack: 4 }] },
  beaconch: { name: 'Beaconch', el: 'tide', hp: 66, loop: [0, 3, 2, 1], moves: [
    { n: 'Foghorn', el: 'storm', p: 6, crack: 5 },
    { n: 'Hot Beam', el: 'flame', p: 14 },
    { n: 'Shell Up', guard: 9 },
    { n: 'Undertow', el: 'tide', p: 11, drain: 1 }] },
  bathtoad: { name: 'Bathtoad', el: 'tide', hp: 64, loop: [3, 0, 1, 2], moves: [
    { n: 'Duck Toss', el: 'tide', p: 12 },
    { n: 'Pull the Plug', el: 'tide', p: 25, rest: 1 },
    { n: 'Long Soak', heal: 20 },
    { n: 'Soap Eyes', el: 'moss', p: 6, ache: 4 }] },
  toastrich: { name: 'Toastrich', el: 'flame', hp: 60, loop: [1, 0, 2, 3], moves: [
    { n: 'Crumb Kick', el: 'moss', p: 11 },
    { n: 'Burnt Slice', el: 'flame', p: 6, ache: 4 },
    { n: 'Lever Down', wind: 1 },
    { n: 'Pop Up', el: 'flame', p: 25, rest: 1 }] },
  cactabby: { name: 'Cactabby', el: 'moss', hp: 61, loop: [2, 0, 1, 0], moves: [
    { n: 'Scratch Post', el: 'moss', p: 13 },
    { n: 'Needle Coat', guard: 13 },
    { n: 'Prickle', el: 'moss', p: 6, ache: 4 },
    { n: 'Catnap', heal: 18 }] },
  pyramole: { name: 'Pyramole', el: 'stone', hp: 67, loop: [0, 1, 3, 2], moves: [
    { n: 'Undermine', el: 'stone', p: 7, crack: 5 },
    { n: 'Cave In', el: 'stone', p: 11, ifCrack: 10 },
    { n: 'Sandstorm', el: 'storm', p: 11 },
    { n: 'Burrow', guard: 9 }] },
  plugpug: { name: 'Plugpug', el: 'storm', hp: 59, loop: [3, 2, 1, 0], moves: [
    { n: 'Zap Lick', el: 'storm', p: 13 },
    { n: 'Charge Up', wind: 1 },
    { n: 'Short Out', el: 'storm', p: 10, ifAche: 11 },
    { n: 'Static Shed', el: 'storm', p: 5, ache: 4 }] },
  submarlin: { name: 'Submarlin', el: 'tide', hp: 63, loop: [3, 0, 2, 1], moves: [
    { n: 'Bill Lunge', el: 'tide', p: 14 },
    { n: 'Torpedo', el: 'flame', p: 25, rest: 1 },
    { n: 'Dive', guard: 9 },
    { n: 'Spring a Leak', el: 'tide', p: 6, crack: 5 }] },
};

// day = { me, foe, extra (added foe health), sky (element that hits harder today, or null) }
const side = (id, extra = 0) => ({ id, hp: BEASTS[id].hp + extra, max: BEASTS[id].hp + extra,
  ache: 0, crack: 0, wind: 0, guard: 0, last: -1 });
const newBout = day => ({ day, me: side(day.me), foe: side(day.foe, day.extra), turn: 0, over: null });
const canUse = (s, i) => !(BEASTS[s.id].moves[i].rest && s.last === i);
const foeMove = (b, ahead = 0) => { const l = BEASTS[b.foe.id].loop; return l[(b.turn + ahead) % l.length]; };

function damage(from, to, m, sky) {
  if (!m.p) return 0;
  const el = BEASTS[to.id].el;
  let d = m.p + (m.ifAche && to.ache ? m.ifAche : 0) + (m.ifCrack && to.crack ? m.ifCrack : 0);
  if (strong(m.el, el)) d *= 1.5; else if (strong(el, m.el)) d *= 0.5;
  if (sky === m.el) d *= 1.25;
  if (from.wind) d *= 2;
  d = Math.round(d) + to.crack;
  return to.guard ? Math.floor(d * 0.3) : d;
}

function act(from, to, i, sky) {
  const m = BEASTS[from.id].moves[i], ev = { move: m, dmg: 0, heal: 0, back: 0, blocked: false };
  from.guard = 0; // own guard ends when you next act
  if (m.p) {
    ev.dmg = damage(from, to, m, sky);
    from.wind = 0;
    to.hp = Math.max(0, to.hp - ev.dmg);
    if (to.guard) { ev.blocked = true; ev.back = to.guard; from.hp = Math.max(0, from.hp - to.guard); to.guard = 0; }
    if (m.ache) to.ache = Math.min(8, to.ache + m.ache);
    if (m.crack) to.crack = Math.min(10, to.crack + m.crack);
    if (m.drain) ev.heal = Math.ceil(ev.dmg / 2);
  }
  if (m.wind) from.wind = 1;
  if (m.guard) from.guard = m.guard;
  if (m.heal) ev.heal = m.heal;
  ev.heal = Math.min(ev.heal, from.max - from.hp);
  if (from.hp > 0) from.hp += ev.heal; else ev.heal = 0;
  from.last = i;
  return ev;
}

// Plays one full turn. Returns a new bout and what happened, in order.
function play(b, i) {
  const n = { day: b.day, me: { ...b.me }, foe: { ...b.foe }, turn: b.turn, over: null }, log = [];
  const snap = () => ({ me: { ...n.me }, foe: { ...n.foe } });
  const ended = () => { if (n.foe.hp <= 0) n.over = 'won'; else if (n.me.hp <= 0) n.over = 'lost'; return n.over; };
  log.push({ who: 'me', ...act(n.me, n.foe, i, b.day.sky), after: snap() });
  if (!ended()) { log.push({ who: 'foe', ...act(n.foe, n.me, foeMove(b), b.day.sky), after: snap() }); ended(); }
  if (!n.over && (n.me.ache || n.foe.ache)) {
    n.foe.hp = Math.max(0, n.foe.hp - n.foe.ache); if (n.foe.hp) n.me.hp = Math.max(0, n.me.hp - n.me.ache);
    log.push({ who: 'ache', after: snap() }); ended();
  }
  n.turn++;
  return { bout: n, log };
}
if (typeof module !== 'undefined') module.exports = { BEASTS, ELEMENTS, strong, newBout, canUse, foeMove, damage, play };
