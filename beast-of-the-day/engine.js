// Battle rules for Beast of the Day. No randomness: same moves always give the same result.
// Used by the page and by tools/pick-days.js (which plays out every matchup).
const ELEMENTS = ['flame', 'moss', 'stone', 'storm', 'tide']; // each one beats the next, tide beats flame
const strong = (a, b) => ELEMENTS[(ELEMENTS.indexOf(a) + 1) % 5] === b;

// kinds: hit (p = power), wind (next hit doubled), guard (block most of the reply, g = damage thrown back), heal
// extras on a hit: ache (damage every turn), crack (every later hit does more), rest (not twice in a row),
// drain (heal half), ifAche / ifCrack (bonus when the foe has that)
// The fifth move is the beast's signature: it works once per bout. Kinds found only there:
// hits (strikes several times, a guard only stops the first), pierce (goes through a guard), rage (adds half your lost health),
// payback (adds twice the damage you took last turn), recoil (hurts you too), bomb (lands two turns later), steal (takes the foe's wind-up or guard),
// pass (hands your ache and crack to the foe), skip (the foe loses its next turn), turn (changes the foe's element), sky (changes which element hits harder)
const BEASTS = {
  kettlehog: { name: 'Kettlehog', el: 'flame', hp: 62, loop: [0, 3, 2, 1], moves: [
    { n: 'Quill Jab', el: 'flame', p: 12 },
    { n: 'Boil Over', el: 'flame', p: 25, rest: 1 },
    { n: 'Slow Simmer', wind: 1 },
    { n: 'Scald', el: 'tide', p: 6, ache: 4 },
    { n: 'Blow the Lid', el: 'flame', p: 8, rage: 1, once: 1 }] },
  wickmoth: { name: 'Wickmoth', el: 'flame', hp: 56, loop: [1, 0, 3, 2], moves: [
    { n: 'Dust Flutter', el: 'storm', p: 11 },
    { n: 'Hot Wax', el: 'flame', p: 5, ache: 4 },
    { n: 'Flare Up', el: 'flame', p: 11, ifAche: 11 },
    { n: 'Snuff Out', guard: 9 },
    { n: 'Long Fuse', el: 'flame', bomb: 30, once: 1 }] },
  plotslug: { name: 'Plotslug', el: 'moss', hp: 68, loop: [0, 1, 3, 2], moves: [
    { n: 'Slime Trail', el: 'tide', p: 6, crack: 5 },
    { n: 'Bramble Hug', el: 'moss', p: 13 },
    { n: 'Compost', heal: 20 },
    { n: 'Overgrow', el: 'moss', p: 10, ifCrack: 10 },
    { n: 'Repot', el: 'moss', p: 5, turn: 'stone', once: 1 }] },
  logjaw: { name: 'Logjaw', el: 'moss', hp: 64, loop: [3, 2, 0, 1], moves: [
    { n: 'Chomp', el: 'moss', p: 13 },
    { n: 'Timber', el: 'stone', p: 25, rest: 1 },
    { n: 'Lie Still', guard: 11 },
    { n: 'Splinter', el: 'moss', p: 6, ache: 4 },
    { n: 'Death Roll', el: 'moss', p: 7, hits: 3, once: 1 }] },
  bricklebuck: { name: 'Bricklebuck', el: 'stone', hp: 66, loop: [3, 1, 0, 2], moves: [
    { n: 'Headbutt', el: 'stone', p: 14 },
    { n: 'Run-Up', wind: 1 },
    { n: 'Mortar Up', guard: 8 },
    { n: 'Loose Brick', el: 'stone', p: 7, crack: 5 },
    { n: 'Return to Sender', el: 'stone', p: 4, payback: 1, once: 1 }] },
  gravelgoose: { name: 'Gravelgoose', el: 'stone', hp: 62, loop: [0, 2, 1, 3], moves: [
    { n: 'Awful Honk', el: 'storm', p: 7, crack: 5 },
    { n: 'Rockslide', el: 'stone', p: 25, rest: 1 },
    { n: 'Hard Peck', el: 'stone', p: 12 },
    { n: 'Preen', heal: 19 },
    { n: 'Steal Your Lunch', el: 'stone', p: 10, steal: 1, once: 1 }] },
  umbrellark: { name: 'Umbrellark', el: 'storm', hp: 58, loop: [0, 2, 1, 3], moves: [
    { n: 'Spoke Stab', el: 'storm', p: 14 },
    { n: 'Open Up', guard: 11 },
    { n: 'Updraft', wind: 1 },
    { n: 'Drip Dry', el: 'tide', p: 11, drain: 1 },
    { n: 'Inside Out', el: 'storm', p: 6, pass: 1, once: 1 }] },
  squallster: { name: 'Squallster', el: 'storm', hp: 59, loop: [3, 1, 0, 2], moves: [
    { n: 'Crow', wind: 1 },
    { n: 'Spur Kick', el: 'storm', p: 13 },
    { n: 'Lightning Rod', el: 'storm', p: 25, rest: 1 },
    { n: 'Spin Vane', el: 'stone', p: 7, crack: 4 },
    { n: 'Wake-Up Call', el: 'storm', p: 5, skip: 1, once: 1 }] },
  beaconch: { name: 'Beaconch', el: 'tide', hp: 66, loop: [0, 3, 2, 1], moves: [
    { n: 'Foghorn', el: 'storm', p: 6, crack: 5 },
    { n: 'Hot Beam', el: 'flame', p: 14 },
    { n: 'Shell Up', guard: 9 },
    { n: 'Undertow', el: 'tide', p: 11, drain: 1 },
    { n: 'Full Beam', el: 'flame', p: 20, pierce: 1, once: 1 }] },
  bathtoad: { name: 'Bathtoad', el: 'tide', hp: 64, loop: [3, 0, 1, 2], moves: [
    { n: 'Duck Toss', el: 'tide', p: 12 },
    { n: 'Pull the Plug', el: 'tide', p: 25, rest: 1 },
    { n: 'Long Soak', heal: 20 },
    { n: 'Soap Eyes', el: 'moss', p: 6, ache: 4 },
    { n: 'Flood the Room', el: 'tide', p: 6, sky: 'tide', once: 1 }] },
  toastrich: { name: 'Toastrich', el: 'flame', hp: 60, loop: [1, 0, 2, 3], moves: [
    { n: 'Crumb Kick', el: 'moss', p: 11 },
    { n: 'Burnt Slice', el: 'flame', p: 6, ache: 4 },
    { n: 'Lever Down', wind: 1 },
    { n: 'Pop Up', el: 'flame', p: 25, rest: 1 },
    { n: 'Smoke Alarm', el: 'flame', p: 5, skip: 1, once: 1 }] },
  cactabby: { name: 'Cactabby', el: 'moss', hp: 61, loop: [2, 0, 1, 0], moves: [
    { n: 'Scratch Post', el: 'moss', p: 13 },
    { n: 'Needle Coat', guard: 13 },
    { n: 'Prickle', el: 'moss', p: 6, ache: 4 },
    { n: 'Catnap', heal: 18 },
    { n: 'Nine Needles', el: 'moss', p: 2, hits: 9, once: 1 }] },
  pyramole: { name: 'Pyramole', el: 'stone', hp: 67, loop: [0, 1, 3, 2], moves: [
    { n: 'Undermine', el: 'stone', p: 7, crack: 5 },
    { n: 'Cave In', el: 'stone', p: 11, ifCrack: 10 },
    { n: 'Sandstorm', el: 'storm', p: 11 },
    { n: 'Burrow', guard: 9 },
    { n: 'Tomb Collapse', el: 'stone', p: 34, recoil: 14, once: 1 }] },
  plugpug: { name: 'Plugpug', el: 'storm', hp: 59, loop: [3, 2, 1, 0], moves: [
    { n: 'Zap Lick', el: 'storm', p: 13 },
    { n: 'Charge Up', wind: 1 },
    { n: 'Short Out', el: 'storm', p: 10, ifAche: 11 },
    { n: 'Static Shed', el: 'storm', p: 5, ache: 4 },
    { n: 'Wet the Carpet', el: 'storm', p: 5, turn: 'tide', once: 1 }] },
  submarlin: { name: 'Submarlin', el: 'tide', hp: 63, loop: [3, 0, 2, 1], moves: [
    { n: 'Bill Lunge', el: 'tide', p: 14 },
    { n: 'Torpedo', el: 'flame', p: 25, rest: 1 },
    { n: 'Dive', guard: 9 },
    { n: 'Spring a Leak', el: 'tide', p: 6, crack: 5 },
    { n: 'Depth Charge', el: 'tide', bomb: 30, once: 1 }] },
};

// day = { me, foe, extra (added foe health), sky (element that hits harder today, or null) }
const side = (id, extra = 0) => ({ id, el: BEASTS[id].el, hp: BEASTS[id].hp + extra, max: BEASTS[id].hp + extra,
  ache: 0, crack: 0, wind: 0, guard: 0, last: -1, spent: 0, took: 0, skip: 0, bomb: null });
const newBout = day => ({ day, me: side(day.me), foe: side(day.foe, day.extra), sky: day.sky, turn: 0, over: null });
const canUse = (s, i) => { const m = BEASTS[s.id].moves[i]; return !(m.rest && s.last === i) && !(m.once && s.spent); };
// The foe plays its loop, with its signature once as its third move. A foe never uses a skip: losing your own turn is no fun.
const PLANS = {};
const plan = id => PLANS[id] ??= (() => { const { loop, moves } = BEASTS[id], open = [...loop]; if (moves[4] && !moves[4].skip) open.splice(2, 0, 4); return { open, loop }; })();
const foeMove = (b, ahead = 0) => { const { open, loop } = plan(b.foe.id), t = b.turn + ahead; return t < open.length ? open[t] : loop[(t - open.length) % loop.length]; };

const matchup = (a, el) => strong(a, el) ? 1.5 : strong(el, a) ? 0.5 : 1;
function damage(from, to, m, sky) {
  if (!m.p) return 0;
  let d = m.p + (m.ifAche && to.ache ? m.ifAche : 0) + (m.ifCrack && to.crack ? m.ifCrack : 0)
    + (m.rage ? Math.floor((from.max - from.hp) / 2) : 0) + (m.payback ? from.took * 2 : 0);
  d *= matchup(m.el, to.el);
  if (sky === m.el) d *= 1.25;
  if (from.wind) d *= 2;
  d = Math.round(d) + to.crack;
  const shut = to.guard && !m.pierce && !m.steal, n = m.hits || 1;
  return (shut ? Math.floor(d * 0.3) : d) + d * (n - 1);
}
const landing = (to, sky) => Math.round(to.bomb.p * matchup(to.bomb.el, to.el) * (sky === to.bomb.el ? 1.25 : 1)) + to.crack;

function act(b, from, to, i) {
  const m = BEASTS[from.id].moves[i], ev = { move: m, dmg: 0, heal: 0, back: 0, blocked: false };
  from.guard = 0; // own guard ends when you next act
  if (m.p) {
    ev.dmg = damage(from, to, m, b.sky);
    from.wind = 0;
    to.hp = Math.max(0, to.hp - ev.dmg); to.took = ev.dmg;
    if (m.steal) { if (to.wind) from.wind = 1; if (to.guard) from.guard = to.guard; to.wind = to.guard = 0; }
    if (to.guard) { if (!m.pierce) { ev.blocked = true; ev.back = to.guard; } to.guard = 0; }
    if (m.recoil) ev.back += m.recoil;
    from.hp = Math.max(0, from.hp - ev.back);
    if (m.ache) to.ache = Math.min(8, to.ache + m.ache);
    if (m.crack) to.crack = Math.min(10, to.crack + m.crack);
    if (m.pass) { to.ache = Math.min(8, to.ache + from.ache); to.crack = Math.min(10, to.crack + from.crack); from.ache = from.crack = 0; }
    if (m.turn) to.el = m.turn;
    if (m.sky) b.sky = m.sky;
    if (m.skip) to.skip = 1;
    if (m.drain) ev.heal = Math.ceil(ev.dmg / 2);
  }
  if (m.bomb) to.bomb = { p: m.bomb, el: m.el, left: 3 };
  if (m.wind) from.wind = 1;
  if (m.guard) from.guard = m.guard;
  if (m.heal) ev.heal = m.heal;
  if (m.once) from.spent = 1;
  ev.heal = Math.min(ev.heal, from.max - from.hp);
  if (from.hp > 0) from.hp += ev.heal; else ev.heal = 0;
  from.last = i;
  return ev;
}

// Plays one full turn. Returns a new bout and what happened, in order.
function play(b, i) {
  const copy = s => ({ ...s, bomb: s.bomb && { ...s.bomb } });
  const n = { day: b.day, me: copy(b.me), foe: copy(b.foe), sky: b.sky, turn: b.turn, over: null }, log = [];
  const snap = () => ({ me: copy(n.me), foe: copy(n.foe) });
  const ended = () => { if (n.foe.hp <= 0) n.over = 'won'; else if (n.me.hp <= 0) n.over = 'lost'; return n.over; };
  n.foe.took = 0;
  log.push({ who: 'me', ...act(n, n.me, n.foe, i), after: snap() });
  n.me.took = 0;
  if (!ended()) {
    if (n.foe.skip) { n.foe.skip = 0; n.foe.guard = 0; log.push({ who: 'foe', skipped: true, after: snap() }); }
    else { log.push({ who: 'foe', ...act(n, n.foe, n.me, foeMove(b)), after: snap() }); ended(); }
  }
  for (const w of ['foe', 'me']) if (!n.over && n[w].bomb && --n[w].bomb.left === 0) {
    const dmg = landing(n[w], n.sky), el = n[w].bomb.el; n[w].hp = Math.max(0, n[w].hp - dmg); n[w].bomb = null;
    log.push({ who: 'bomb', on: w, el, dmg, after: snap() }); ended();
  }
  if (!n.over && (n.me.ache || n.foe.ache)) {
    n.foe.hp = Math.max(0, n.foe.hp - n.foe.ache); if (n.foe.hp) n.me.hp = Math.max(0, n.me.hp - n.me.ache);
    log.push({ who: 'ache', after: snap() }); ended();
  }
  n.turn++;
  return { bout: n, log };
}
if (typeof module !== 'undefined') module.exports = { BEASTS, ELEMENTS, strong, newBout, canUse, foeMove, damage, play };
