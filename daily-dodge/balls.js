// Balls, the daily schedule and side quests. No drawing in here.
(function (root) {
const RED = { id: 'rubber', name: 'Red Rubber', blurb: 'Flies straight. No tricks.', tr: [], art: 'ball_rubber' };
// tr = trait ids that core.js knows how to fly. adj = the word used when the ball is mixed with another.
const BASE = [
  { id: 'comeback', name: 'Comeback', adj: 'Returning', noun: 'Comeback', col: '#e8912d', blurb: 'Turns around and flies home. Watch your back.', quest: ['streak', 3] },
  { id: 'bowling', name: 'Gutterball', adj: 'Heavy', noun: 'Gutterball', col: '#3b3357', blurb: 'Drops fast, then keeps rolling. Jump it.', quest: ['airhit', 8] },
  { id: 'triplets', name: 'Triplets', adj: 'Triple', noun: 'Triplets', col: '#f2c230', blurb: 'Splits into three halfway over.', quest: ['catch', 12] },
  { id: 'ghost', name: 'Peekaboo', adj: 'Vanishing', noun: 'Peekaboo', col: '#c9d6ee', blurb: 'Disappears in the middle of its flight.', quest: ['dodge', 15] },
  { id: 'superb', name: 'Superbounce', adj: 'Bouncy', noun: 'Superbounce', col: '#4cc24a', blurb: 'Stays live for three bounces.', quest: ['hit', 30] },
  { id: 'thief', name: 'Pickpocket', adj: 'Thieving', noun: 'Pickpocket', col: '#7a4fa3', blurb: 'Steals the heart it knocks out of you and gives it to the thrower.', quest: ['hit', 25] },
  { id: 'banana', name: 'Banana', adj: 'Swooping', noun: 'Banana', col: '#ffd83d', blurb: 'Skims the floor, then swoops up at the last second.', quest: ['perfect', 1] },
  { id: 'egg', name: 'Bad Egg', adj: 'Hatching', noun: 'Bad Egg', col: '#f4ead2', blurb: 'Miss with it and it hatches. The chick is not friendly.', quest: ['airhit', 10] },
  { id: 'redlight', name: 'Red Light', adj: 'Stop-and-go', noun: 'Red Light', col: '#d8322a', blurb: 'Stops in midair, then goes wherever you went.', quest: ['fast', 3] },
  { id: 'lights', name: 'Lights Out', adj: 'Pitch-black', noun: 'Lights Out', col: '#2a2350', blurb: 'The gym goes dark until it lands.', quest: ['ko', 10] },
  { id: 'rocket', name: 'Slow Burn', adj: 'Burning', noun: 'Slow Burn', col: '#ff6b2c', blurb: 'Leaves slowly. Does not arrive slowly.', quest: ['run', 3] },
  { id: 'moon', name: 'Moon Rock', adj: 'Lunar', noun: 'Moon Rock', col: '#b9bccb', blurb: 'Throwing it turns the gravity down for everyone.', quest: ['airhit', 15] },
  { id: 'snow', name: 'Snowball', adj: 'Growing', noun: 'Snowball', col: '#eef6ff', blurb: 'Gets bigger the further it flies.', quest: ['streak', 5] },
  { id: 'potato', name: 'Hot Potato', adj: 'Ticking', noun: 'Hot Potato', col: '#c98a4b', blurb: 'Starts ticking when it is picked up. Get rid of it.', quest: ['fast', 2] },
  { id: 'balloon', name: 'Balloon', adj: 'Floating', noun: 'Balloon', col: '#ef6aa8', blurb: 'Drifts over so slowly it messes up your timing.', quest: ['catch', 20] },
  { id: 'hole', name: 'Black Hole', adj: 'Collapsing', noun: 'Black Hole', col: '#160f24', blurb: 'Stops in front of you and pulls. Run.', quest: ['dodge', 30] },
  { id: 'bee', name: 'Bumblebee', adj: 'Buzzing', noun: 'Bumblebee', col: '#f5b61f', blurb: 'Zigzags up and down the whole way.', quest: ['lasthp', 1] },
  { id: 'copycat', name: 'Copycat', adj: 'Copying', noun: 'Copycat', col: '#f08a4a', blurb: 'Goes up when you jump. Jumping will not save you.', quest: ['perfect', 2] },
  { id: 'ice', name: 'Ice Ball', adj: 'Frozen', noun: 'Ice Ball', col: '#8fdcf5', blurb: 'Freezes the floor where it lands.', quest: ['dodge', 25] },
  { id: 'soap', name: 'Soap', adj: 'Slippery', noun: 'Soap', col: '#a8e6d9', blurb: 'Slips out of your hands. You have to catch it twice.', quest: ['catch', 25] },
  { id: 'magnet', name: 'Magnet', adj: 'Magnetic', noun: 'Magnet', col: '#c4343c', blurb: 'Bends toward you. Dodge late.', quest: ['ko', 15] },
  { id: 'wrap', name: 'Wraparound', adj: 'Wrapping', noun: 'Wraparound', col: '#3fa7e0', blurb: 'Leaves through one wall and comes back through the other.', quest: ['run', 4] },
  { id: 'bomb', name: 'Cherry Bomb', adj: 'Exploding', noun: 'Cherry Bomb', col: '#a51f3a', blurb: 'Lands, waits a beat, blows up.', quest: ['run', 5] },
  { id: 'dizzy', name: 'Dizzy', adj: 'Dizzying', noun: 'Dizzy', col: '#e65fb0', blurb: 'Your left and right swap while it is coming at you.', quest: ['lasthp', 2] },
  { id: 'tennis', name: 'Backhand', adj: 'Rebounding', noun: 'Backhand', col: '#cfe23a', blurb: 'Comes off the back wall still live.', quest: ['streak', 10] },
];
for (const b of BASE) { b.tr = [b.id]; b.art = 'ball_' + b.id; }
const NO = ['comeback+rocket', 'comeback+bowling', 'comeback+tennis', 'comeback+superb', 'comeback+redlight', 'comeback+magnet', 'comeback+balloon', 'comeback+banana', 'bowling+balloon', 'bowling+banana', 'bowling+bee', 'bowling+magnet', 'bowling+rocket',
  'balloon+rocket', 'banana+balloon', 'banana+bee', 'banana+magnet', 'balloon+redlight', 'magnet+bee', 'balloon+snow', 'superb+rocket', 'banana+rocket', 'banana+snow', 'banana+bomb', 'banana+superb', 'balloon+thief'];
const bad = (a, b) => NO.includes(a + '+' + b) || NO.includes(b + '+' + a);
// These change the rules rather than the flight, so any of them mixes with any of the original flights. The other new ones only show up on their own.
const RULES = ['thief', 'lights', 'moon', 'potato', 'soap', 'dizzy'], SOLO = ['egg', 'hole', 'copycat', 'wrap'];
const pairs = (a, b) => !SOLO.includes(a) && !SOLO.includes(b) && !(RULES.includes(a) && RULES.includes(b)) && !(a === 'potato' && b === 'bomb' || a === 'bomb' && b === 'potato') && !bad(a, b);
const SIZES = [{ k: 'Mini ', r: .72, sp: 1.12 }, { k: '', r: 1, sp: 1 }, { k: 'Jumbo ', r: 1.5, sp: .88 }];
const QUESTS = [['catch', 15], ['dodge', 20], ['hit', 40], ['airhit', 12], ['ko', 12], ['run', 4], ['perfect', 2], ['lasthp', 1], ['fast', 4], ['streak', 4], ['streak', 7]];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Every allowed pair in every size, shuffled once with a fixed seed, so day 26 onward never repeats until they run out.
const MIXES = (() => {
  const out = [];
  for (let i = 0; i < BASE.length; i++) for (let j = i + 1; j < BASE.length; j++) if (pairs(BASE[i].id, BASE[j].id))
    SIZES.forEach((s, k) => { const [a, b] = (i + j + k) % 2 ? [BASE[i], BASE[j]] : [BASE[j], BASE[i]];
      out.push({ id: `${a.id}-${b.id}-${k}`, name: s.k + a.adj + ' ' + b.noun, blurb: `${a.blurb} Mixed with: ${b.blurb.charAt(0).toLowerCase() + b.blurb.slice(1)}`, tr: [a.id, b.id], art: b.art, tint: a.col, size: s.r, sp: s.sp }); });
  const r = rng(63); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  out.forEach((b, i) => { b.quest = QUESTS[(i * 7 + 3) % QUESTS.length]; });
  return out;
})();
// Balls Will drew himself. Each has its own picture (assets/ball_<id>.png) and one or more traits from core.js.
// day = the day it is the daily ball. Everything planned for that day or later moves back one, so only ever use days that haven't happened yet.
// { id: 'pizza', name: 'Pizza', col: '#e8912d', blurb: '...', tr: ['bee', 'thief'], size: 1, sp: 1, quest: ['catch', 15], day: 12 },
const DRAWN = [
  { id: 'shadow', name: 'Shadow', col: '#4a4358', blurb: 'Throws a fake along with it. The fake has no eyes.', tr: ['shadow'], quest: ['dodge', 20], day: 4 },
  { id: 'portal', name: 'Portal', col: '#f08a3c', blurb: 'Goes in one portal and comes out of another behind you.', tr: ['portal'], quest: ['airhit', 10], day: 6 },
  { id: 'palette', name: 'Color Palette', col: '#ecc296', blurb: 'Changes color every time it is picked up. Each color is a different trick.', tr: ['palette'], quest: ['catch', 20], day: 8 },
];
const FIRST = ['comeback', 'bowling', 'triplets', 'ghost', 'superb', 'redlight', 'moon', 'snow', 'soap']; // the ones Will has drawn come up before the stand-ins
for (const b of DRAWN) { b.art = 'ball_' + b.id; b.quest = b.quest || QUESTS[DRAWN.indexOf(b) % QUESTS.length]; }
const DAILY = [...FIRST.map(id => BASE.find(b => b.id === id)), ...BASE.filter(b => !FIRST.includes(b.id)), ...MIXES];
for (const b of [...DRAWN].sort((a, b) => a.day - b.day)) DAILY.splice(b.day - 1, 0, b);
const START = [2026, 11, 24];
const dayNumber = (d = new Date()) => Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(...START)) / 864e5) + 1);
const ballOfDay = n => DAILY[(n - 1) % DAILY.length];
// Easier early in the week, hardest on Saturday.
const skillOfDay = n => [.6, .4, .45, .52, .6, .68, .76][new Date(START[0], START[1], START[2] + n - 1).getDay()];
const byId = id => id === 'rubber' ? RED : DAILY.find(b => b.id === id);
const questText = ([k, n]) => ({ streak: `Play ${n} days in a row`, catch: `Catch ${n} balls`, dodge: `Dodge through ${n} balls`, hit: `Land ${n} hits`, airhit: `Land ${n} hits from the air`, ko: `Beat ${n} rivals`, run: `Beat ${n} rivals in one endless run`,
  perfect: n > 1 ? `Beat ${n} rivals without getting hit` : 'Beat a rival without getting hit', lasthp: n > 1 ? `Beat ${n} rivals on your last heart` : 'Beat a rival on your last heart', fast: `Beat ${n} rivals in under 25 seconds each` })[k];
const api = { RED, BASE, DRAWN, DAILY, MIXES, rng, dayNumber, ballOfDay, skillOfDay, byId, questText };
if (typeof module !== 'undefined') module.exports = api; else root.Balls = api;
})(this);
