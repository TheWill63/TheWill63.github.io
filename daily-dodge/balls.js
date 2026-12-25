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
  { id: 'banana', name: 'Banana', adj: 'Swooping', noun: 'Banana', col: '#ffd83d', blurb: 'Skims the floor, then swoops up at the last second.', quest: ['perfect', 1] },
  { id: 'redlight', name: 'Red Light', adj: 'Stop-and-go', noun: 'Red Light', col: '#d8322a', blurb: 'Stops in midair, then goes wherever you went.', quest: ['fast', 3] },
  { id: 'rocket', name: 'Slow Burn', adj: 'Burning', noun: 'Slow Burn', col: '#ff6b2c', blurb: 'Leaves slowly. Does not arrive slowly.', quest: ['run', 3] },
  { id: 'snow', name: 'Snowball', adj: 'Growing', noun: 'Snowball', col: '#eef6ff', blurb: 'Gets bigger the further it flies.', quest: ['streak', 5] },
  { id: 'balloon', name: 'Balloon', adj: 'Floating', noun: 'Balloon', col: '#ef6aa8', blurb: 'Drifts over so slowly it messes up your timing.', quest: ['catch', 20] },
  { id: 'bee', name: 'Bumblebee', adj: 'Buzzing', noun: 'Bumblebee', col: '#f5b61f', blurb: 'Zigzags up and down the whole way.', quest: ['lasthp', 1] },
  { id: 'ice', name: 'Ice Ball', adj: 'Frozen', noun: 'Ice Ball', col: '#8fdcf5', blurb: 'Freezes the floor where it lands.', quest: ['dodge', 25] },
  { id: 'magnet', name: 'Magnet', adj: 'Magnetic', noun: 'Magnet', col: '#c4343c', blurb: 'Bends toward you. Dodge late.', quest: ['ko', 15] },
  { id: 'bomb', name: 'Cherry Bomb', adj: 'Exploding', noun: 'Cherry Bomb', col: '#a51f3a', blurb: 'Lands, waits a beat, blows up.', quest: ['run', 5] },
  { id: 'tennis', name: 'Backhand', adj: 'Rebounding', noun: 'Backhand', col: '#cfe23a', blurb: 'Comes off the back wall still live.', quest: ['streak', 10] },
];
for (const b of BASE) { b.tr = [b.id]; b.art = 'ball_' + b.id; }
const NO = ['comeback+rocket', 'comeback+bowling', 'comeback+tennis', 'comeback+superb', 'comeback+redlight', 'comeback+magnet', 'comeback+balloon', 'comeback+banana', 'bowling+balloon', 'bowling+banana', 'bowling+bee', 'bowling+magnet', 'bowling+rocket',
  'balloon+rocket', 'banana+balloon', 'banana+bee', 'banana+magnet', 'balloon+redlight', 'magnet+bee', 'balloon+snow', 'superb+rocket', 'banana+rocket', 'banana+snow', 'banana+bomb', 'banana+superb'];
const bad = (a, b) => NO.includes(a + '+' + b) || NO.includes(b + '+' + a);
const SIZES = [{ k: 'Mini ', r: .72, sp: 1.12 }, { k: '', r: 1, sp: 1 }, { k: 'Jumbo ', r: 1.5, sp: .88 }];
const QUESTS = [['catch', 15], ['dodge', 20], ['hit', 40], ['airhit', 12], ['ko', 12], ['run', 4], ['perfect', 2], ['lasthp', 1], ['fast', 4], ['streak', 4], ['streak', 7]];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Every allowed pair in every size, shuffled once with a fixed seed, so day 16 onward never repeats until they run out.
const MIXES = (() => {
  const out = [];
  for (let i = 0; i < BASE.length; i++) for (let j = i + 1; j < BASE.length; j++) if (!bad(BASE[i].id, BASE[j].id))
    SIZES.forEach((s, k) => { const [a, b] = (i + j + k) % 2 ? [BASE[i], BASE[j]] : [BASE[j], BASE[i]];
      out.push({ id: `${a.id}-${b.id}-${k}`, name: s.k + a.adj + ' ' + b.noun, blurb: `${a.blurb} Mixed with: ${b.blurb.charAt(0).toLowerCase() + b.blurb.slice(1)}`, tr: [a.id, b.id], art: b.art, tint: a.col, size: s.r, sp: s.sp }); });
  const r = rng(63); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  out.forEach((b, i) => { b.quest = QUESTS[(i * 7 + 3) % QUESTS.length]; });
  return out;
})();
const DAILY = [...BASE, ...MIXES];
const START = [2026, 11, 24];
const dayNumber = (d = new Date()) => Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(...START)) / 864e5) + 1);
const ballOfDay = n => DAILY[(n - 1) % DAILY.length];
// Easier early in the week, hardest on Saturday.
const skillOfDay = n => [.5, .3, .35, .42, .5, .58, .66][new Date(START[0], START[1], START[2] + n - 1).getDay()];
const byId = id => id === 'rubber' ? RED : DAILY.find(b => b.id === id);
const questText = ([k, n]) => ({ streak: `Play ${n} days in a row`, catch: `Catch ${n} balls`, dodge: `Dodge through ${n} balls`, hit: `Land ${n} hits`, airhit: `Land ${n} hits from the air`, ko: `Beat ${n} rivals`, run: `Beat ${n} rivals in one endless run`,
  perfect: n > 1 ? `Beat ${n} rivals without getting hit` : 'Beat a rival without getting hit', lasthp: 'Beat a rival on your last heart', fast: `Beat ${n} rivals in under 25 seconds each` })[k];
const api = { RED, BASE, DAILY, MIXES, rng, dayNumber, ballOfDay, skillOfDay, byId, questText };
if (typeof module !== 'undefined') module.exports = api; else root.Balls = api;
})(this);
