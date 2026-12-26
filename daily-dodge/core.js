// The fight itself: movement, ball flight, hits, catches and the rival's brain. Runs at 60 steps a second, no drawing.
(function (root) {
const W = 320, MID = 160, HAND = 22, TALL = 34, WIDE = 8;
const T = { run: 2.3, jump: 5.1, g: .27, dash: 5, dashT: 13, dashCd: 38, catchT: 18, catchRec: 13, perfect: 6, inv: 55, clock: 300, speed: 4.6, ballG: .045, hearts: 5 };
// Phones round Math.sin and friends differently, which would slowly pull an online match apart. These use only + - * / and sqrt, which are identical everywhere.
const PI = Math.PI, hypot = (x, y) => Math.sqrt(x * x + y * y);
const sin = a => { a -= Math.round(a / (2 * PI)) * 2 * PI; if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a; const q = a * a; return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156)))))); };
const cos = a => sin(a + PI / 2);
const atan = z => { let k = 1; for (let i = 0; i < 3; i++) { z = z / (1 + Math.sqrt(1 + z * z)); k *= 2; } const q = z * z; return k * z * (1 - q * (1 / 3 - q * (1 / 5 - q * (1 / 7 - q * (1 / 9 - q / 11))))); };
const atan2 = (y, x) => x > 0 ? atan(y / x) : x < 0 ? atan(y / x) + (y < 0 ? -PI : PI) : y > 0 ? PI / 2 : y < 0 ? -PI / 2 : 0;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const has = (b, t) => b.def.tr.includes(t) || b.mix === t;
const PAINT = ['superb', 'redlight', 'triplets', 'snow', 'bee']; // what Color Palette can turn into

function flight(def, mix) { // how a ball leaves the hand
  const h = t => def.tr.includes(t) || mix === t; let sp = T.speed * (def.sp || 1), g = T.ballG, r = 11 * (def.size || 1);
  if (h('comeback')) { sp *= 1.2; g = 0; } if (h('bowling')) { g = .17; r *= 1.12; } if (h('rocket')) { sp *= .42; g = 0; } if (h('balloon')) { sp *= .62; g = 0; r *= 1.45; }
  if (h('bee')) { sp *= .88; g = 0; } if (h('magnet')) { sp *= .85; g = 0; } if (h('snow')) { sp *= .9; g = Math.min(g, .03); } if (h('tennis')) sp *= 1.15; if (h('superb')) g = Math.max(g, .09); if (h('banana')) { g = .1; sp *= .95; } if (h('redlight')) g = Math.min(g, .02);
  if (h('hole')) { sp *= .95; g = 0; } if (h('copycat')) { sp *= .88; g = 0; } if (h('wrap')) { sp *= 1.1; g = 0; } if (h('egg')) g = .07; if (h('moon')) g = Math.min(g, .025);
  return { sp, g, r };
}
function ball(def, x, id) { const f = flight(def); return { id, def, x, y: -f.r, vx: 0, vy: 0, r: f.r, r0: f.r, g: f.g, live: -1, by: -1, t: 0, spin: 0, held: -1, n: 0, dodged: false }; }
function fighter(i, hp) { return { i, x: i ? 260 : 60, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, hp, max: hp, hold: null, dash: 0, dashDir: 1, dashCd: 0, grab: 0, rec: 0, inv: 0, hurt: 0, wind: 0, aim: null, thrown: 0, clock: 0, run: 0, taken: 0, buf: 0, coy: 0, dbuf: 0, gbuf: 0, got: -99, spin: 0, dizzy: 0, pend: null, pendT: 0, kit: null, at: 0, swapCd: 0, sbuf: 0 }; }
function create(o) {
  const g = { t: 0, stop: 0, p: [fighter(0, o.hp0 || T.hearts), fighter(1, o.hp1 || T.hearts)], balls: [Object.assign(ball(o.ballA, 100, 1), { home: 0 }), Object.assign(ball(o.ballB, 220, 2), { home: 1 })], ice: [], ev: [], over: -1, overT: 0, uid: 2, seed: (o.rand ? o.rand() * 1e9 : o.seed || 1) >>> 0, moon: 0, wind0: o.wind0 || 5, wind1: o.wind1 || 26, late: o.late || 0, wait: null };
  g.p[0].kit = o.kit0 || null; g.p[1].kit = o.kit1 || null; if (o.pow1 > 1) g.p[1].pow = o.pow1; return g;
}
const rnd = g => { g.seed = (g.seed + 0x6D2B79F5) >>> 0; let t = g.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ev = (g, k, d) => g.ev.push(Object.assign({ k }, d));
// Spin: 1 is topspin (dips hard, then skips on low), -1 is backspin (floats, then hops back toward the thrower). heat comes from perfect catches.
const pace = (b, spin) => flight(b.def, b.mix).sp * (spin > 0 ? 1.06 : spin < 0 ? .93 : 1) * (1 + .15 * (b.heat || 0));
function arm(g, p, b, a, spin = 0) { // puts ball b in flight from p's hand with speed a
  const f = flight(b.def, b.mix), q = g.p[1 - p.i], fast = (g.t > 4500 ? 1.3 : 1) * (p.pow || 1), r = has(b, 'snow') ? b.r0 * .65 : b.r0;
  Object.assign(b, { held: -1, live: p.i, by: p.i, t: 0, n: 0, r, g: f.g, x: p.x + p.face * 10, y: p.y - Math.max(HAND, has(b, 'balloon') ? r + 8 : 0), vx: a.x * fast, vy: a.y * fast, dodged: false, air: p.y < -4, stopped: 0, fuse: 0, sp: pace(b, spin) * fast, spun: spin, cv: (spin > 0 ? .085 : spin < 0 ? -.034 : 0) * (f.sp / T.speed) * (f.sp / T.speed) * (has(b, 'balloon') || has(b, 'banana') ? .35 : 1), kick: false, split: false, wall: false, back: false, up: false, chick: 0, pull: 0, wraps: 0, ported: false, slip: false, safe: 0, qy: q.y,
    turn: clamp(q.x + p.face * 30, 24, W - 24), rise: q.x - p.face * 66 });
}
// A plain tap throws straight at where they are right now. It tries a fan of angles with the real ball and keeps the best one, so every trick and mix can reach.
function autoAim(g, p, b, spin = 0) {
  const q = g.p[1 - p.i], sp = pace(b, spin), ty = q.y - TALL / 2; let best = null;
  const test = deg => { const a = { x: cos(deg * Math.PI / 180) * sp * p.face, y: sin(deg * Math.PI / 180) * sp }, c = Object.assign({}, b, { sim: true }); arm(g, p, c, a, spin); let near = 1e9;
    for (let i = 0; i < 130 && c.live >= 0; i++) { fly(g, c); const d = Math.max(0, hypot(c.x - q.x, c.y - ty) - 3) + i * .12; if (d < near) near = d; if (c.fuse) break; } near += Math.abs(deg) * .03; if (!best || near < best.near) best = { near, deg, a }; };
  for (let d = -66; d <= 36; d += 3) test(d); const m = best.deg; test(m - 1.5); test(m + 1.5); return best.a;
}
function launch(g, p) {
  const b = p.hold; if (!b) return; const sp = pace(b, p.spin); let a = p.aim;
  if (a) { const m = hypot(a.x, a.y) || 1; a = { x: a.x / m * sp, y: a.y / m * sp }; if (a.x * p.face < sp * .25) a.x = p.face * sp * .25; } else a = autoAim(g, p, b, p.spin);
  arm(g, p, b, a, p.spin); p.hold = null; p.aim = null; p.thrown = 14; if (has(b, 'moon')) g.moon = 200; if (has(b, 'dizzy')) g.p[1 - p.i].dizzy = 110; ev(g, 'throw', { i: p.i, x: b.x, y: b.y, heat: b.heat || 0 });
}
function die(g, b, quiet) { // no longer dangerous
  if (b.sim) { b.live = -1; return; }
  if (b.clone) { b.gone = true; ev(g, 'puff', { x: b.x, y: b.y }); return; }
  if (has(b, 'ice') && b.live >= 0) { g.ice.push({ x: b.x, t: 420 }); ev(g, 'ice', { x: b.x }); }
  b.live = -1; b.chick = b.pull = 0; b.heat = 0; b.spun = 0; b.g = .2; b.r = b.r0; b.stopped = 0; if (!quiet) ev(g, 'bounce', { x: b.x, y: b.y });
}
function blow(g, b) {
  if (b.sim) { b.live = -1; return; }
  const o = b.live, q = g.p[1 - o]; ev(g, 'boom', { x: b.x, y: b.y }); b.fuse = 0;
  if (hypot(q.x - b.x, q.y - 14 - b.y) < 42 && !q.dash && !q.inv) hurt(g, q, Math.sign(q.x - b.x) || 1, b);
  die(g, b, true); if (b.gone) return; b.vy = -3.4; b.vx = (rnd(g) - .5) * 2.5;
}
function fly(g, b) { // one step of a live ball
  const o = b.live, dir = o ? -1 : 1, q = g.p[1 - o]; b.t++;
  if (b.fuse) { if (--b.fuse <= 0) blow(g, b); return; }
  if (b.stopped > 0) { if (--b.stopped === 0) { const dx = q.x - b.x, dy = q.y - TALL / 2 - b.y, m = hypot(dx, dy) || 1, s = Math.max(5.6, b.sp * 1.25); b.vx = dx / m * s; b.vy = dy / m * s; b.g = b.cv = 0; if (!b.sim) ev(g, 'go', { x: b.x, y: b.y }); } return; }
  if (b.safe > 0) b.safe--;
  if (b.chick) { if (--b.chick <= 0) { die(g, b); return; } b.vx += clamp(Math.sign(q.x - b.x) * 1.6 - b.vx, -.13, .13); b.x += b.vx; b.y = -b.r; return; }
  if (b.pull) { if (--b.pull <= 0) { b.vy = -2; die(g, b, true); if (!b.sim) ev(g, 'puff', { x: b.x, y: b.y }); return; } b.spin += .3; if (!b.sim) { if (!q.dash && !q.hurt) q.x += clamp(b.x - q.x, -1, 1) * 1.4; for (const c of g.balls) if (c !== b && c.live < 0 && c.held < 0) c.vx += Math.sign(b.x - c.x) * .12; } return; }
  if (has(b, 'hole') && (b.x - MID) * dir > 16 && ((b.x - q.x) * dir > -40 || b.t > 60)) { b.pull = 120; b.vx = b.vy = 0; if (!b.sim) ev(g, 'pull', { x: b.x, y: b.y }); return; }
  if (has(b, 'copycat')) { b.y += q.y - b.qy; b.qy = q.y; }
  if (has(b, 'redlight') && b.t === 17) { b.stopped = 26; if (!b.sim) ev(g, 'halt', { x: b.x, y: b.y }); return; }
  if (has(b, 'rocket') && b.stopped === 0) { const s = hypot(b.vx, b.vy); if (s < 8.5) { b.vx *= 1.055; b.vy *= 1.055; } }
  if (has(b, 'comeback')) { if (!b.back && (b.x - b.turn) * dir > 0) b.back = true; if (b.back && b.vx * dir > -b.sp) { b.vx -= dir * .42; if (b.vx * dir <= 0) { const n = Math.max(20, Math.abs(b.x - g.p[o].x) / b.sp); b.vy = clamp((-HAND - b.y) / n, -1, 1); } } }
  if (has(b, 'banana') && !b.up && (b.x - b.rise) * dir > 0) { b.up = true; b.g = -.05; b.vy = -Math.abs(b.sp) * .3; }
  if (has(b, 'snow')) b.r = Math.min(b.r0 * 1.8, b.r + .24);
  if (has(b, 'triplets') && !b.clone && !b.split && b.t === 13) { b.split = true; if (!b.sim) { for (const s of [-1, 1]) { const c = Object.assign({}, b, { id: ++g.uid, clone: true, vy: b.vy + s * 1.05 }); g.balls.push(c); } ev(g, 'split', { x: b.x, y: b.y }); } }
  if (has(b, 'shadow') && !b.clone && !b.split && b.t === 8) { b.split = true; if (!b.sim) { g.balls.push(Object.assign({}, b, { id: ++g.uid, clone: true, fake: true, vy: b.vy + (rnd(g) < .5 ? -1 : 1) * 1.15 })); ev(g, 'split', { x: b.x, y: b.y }); } }
  if (has(b, 'portal') && !b.ported && (b.x - MID) * dir > 0) { b.ported = true; if (!b.sim) ev(g, 'wrap', { x: b.x, y: b.y }); b.x = b.px = dir > 0 ? W - 16 : 16; b.y = b.py = -92; b.vx = b.vy = 0; b.stopped = 26; if (!b.sim) ev(g, 'halt', { x: b.x, y: b.y }); return; }
  if (has(b, 'magnet') && (q.x - b.x) * Math.sign(b.vx) > 14) { const a = atan2(b.vy, b.vx), w = atan2(q.y - TALL / 2 - b.y, q.x - b.x); let d = w - a; d = atan2(sin(d), cos(d)); const n = a + clamp(d, -.035, .035), s = hypot(b.vx, b.vy); b.vx = cos(n) * s; b.vy = sin(n) * s; }
  b.vy += b.g + b.cv; b.x += b.vx; b.y += b.vy;
  if (has(b, 'bee')) b.y += cos(b.t * .26) * 4.4; if (has(b, 'balloon')) b.y += sin(b.t * .11) * .9;
  b.spin += b.spun ? b.spun * dir * .55 : b.vx * .07;
  if (b.y > -b.r) { b.y = -b.r;
    if (has(b, 'superb') && b.n < 3) { b.n++; b.vy = -Math.max(3.1, Math.abs(b.vy) * .95); if (!b.sim) ev(g, 'bounce', { x: b.x, y: b.y }); }
    else if (has(b, 'bowling')) { if (b.vy > 1 && !b.sim) ev(g, 'bounce', { x: b.x, y: b.y }); b.vy = 0; b.g = .17; b.cv = 0; if (b.spun < 0) b.vx = dir * Math.max(-3, b.vx * dir - .07); else b.vx = dir * Math.max(b.spun ? 5.4 : 3, Math.abs(b.vx) * .99) * Math.sign(b.vx * dir || 1); }
    else if (has(b, 'banana') || has(b, 'bee')) b.vy = Math.min(0, b.vy);
    else if (has(b, 'balloon') && !has(b, 'bomb')) b.vy = -Math.abs(b.vy) * .6 - .25;
    else if (has(b, 'tennis') && b.n < 1) { b.n++; b.vy = -2.6; }
    else if (has(b, 'bomb')) { b.fuse = 24; b.vx = b.vy = 0; if (!b.sim) ev(g, 'fuse', { x: b.x, y: b.y }); return; }
    else if (has(b, 'egg')) { b.chick = 190; b.r = 7; b.y = -7; b.vx = 0; b.vy = 0; b.spin = 0; b.spun = 0; if (!b.sim) ev(g, 'hatch', { x: b.x, y: b.y }); return; }
    else if (b.spun && !b.kick) { b.kick = true; if (b.spun > 0) { b.vy = -1.7; b.vx *= 1.12; b.cv = .02; } else { b.vy = -2.7; b.vx = -dir * 2.5; b.cv = 0; b.g = Math.max(b.g, .09); } if (!b.sim) ev(g, 'bounce', { x: b.x, y: b.y }); }
    else { b.vy = -Math.abs(b.vy) * .5 - .8; b.vx *= .55; die(g, b); return; } }
  if (has(b, 'wrap') && b.wraps < 2 && (b.x < 0 || b.x > W)) { b.wraps++; b.x = b.x > W ? 0 : W; b.vy = 0; b.y = clamp(b.y, -40, -14); if (!b.sim) ev(g, 'wrap', { x: b.x, y: b.y }); return; }
  if (!has(b, 'wrap') || b.wraps > 1 ? b.x < b.r || b.x > W - b.r : false) { b.x = clamp(b.x, b.r, W - b.r);
    if ((has(b, 'tennis') || has(b, 'superb')) && !b.wall) { b.wall = true; b.vx *= -.92; if (!b.sim) ev(g, 'bounce', { x: b.x, y: b.y }); }
    else { b.vx *= -.4; if (has(b, 'bomb')) { b.fuse = 14; b.vx = b.vy = 0; if (!b.sim) ev(g, 'fuse', { x: b.x, y: b.y }); return; } die(g, b); return; } }
  if (b.y < -300) b.vy = Math.abs(b.vy) + .5;
  if (b.t > 420) die(g, b);
}
function touching(b, p) { const nx = clamp(b.x, p.x - WIDE, p.x + WIDE), ny = clamp(b.y, p.y - TALL, p.y), r = b.r * .72; const dx = b.x - nx, dy = b.y - ny; return dx * dx + dy * dy < r * r; }
function hurt(g, p, dir, b) {
  if (b && has(b, 'thief') && b.by === 1 - p.i) { const o = g.p[b.by]; if (o.hp < o.max) { o.hp++; ev(g, 'steal', { i: o.i, x: o.x, y: o.y - 40 }); } }
  p.hp--; p.taken++; p.inv = T.inv; p.hurt = 22; p.vx = dir * 2.6; p.vy = -2.4; p.wind = 0; p.grab = p.rec = 0; g.stop = 7;
  ev(g, 'hit', { i: p.i, x: p.x, y: p.y - 18, air: b && b.air }); if (p.hp <= 0 && g.over < 0) { g.over = 1 - p.i; ev(g, 'ko', { i: p.i }); }
}
function take(g, p, b) { b.held = p.i; b.live = -1; b.r = b.r0; b.chick = b.pull = 0; if (has(b, 'potato') && !b.pot) { b.pot = 280; } b.wall = false; b.fuse = b.stopped = 0; b.vx = b.vy = 0; p.hold = b; p.clock = T.clock; p.got = g.t; b.rest = 0; p.gbuf = 0; if (has(b, 'palette')) { const l = PAINT.filter(t => t !== b.mix); b.mix = l[Math.floor(rnd(g) * l.length)]; } }

// In endless and against a friend each player brings up to three balls (kit) and can turn the one they're holding into the next.
const upNext = p => !p.kit || p.kit.length < 2 ? -1 : (p.at + 1) % p.kit.length, canSwap = p => !!p.hold && p.hold.home === p.i && upNext(p) >= 0; // only your own ball changes, never one your rival brought
function swap(g, p) { const b = p.hold, n = upNext(p); if (!canSwap(p)) return; const from = b.def.id; p.at = n; p.sbuf = 0; p.swapCd = 12; b.def = p.kit[n]; b.mix = undefined; b.pot = 0; if (has(b, 'palette')) b.mix = PAINT[Math.floor(rnd(g) * PAINT.length)]; const f = flight(b.def, b.mix); b.r = b.r0 = f.r; b.g = f.g; ev(g, 'swap', { i: p.i, x: p.x + p.face * 19, y: p.y - 15, from, to: b.def.id }); }
function press(p, k) { if (k.swapP) p.sbuf = 9; if (k.jumpP) p.buf = 7; if (k.dashP) p.dbuf = 9; if (k.grabP) p.gbuf = 7; if (k.thr && p.hold && !p.wind) { p.pend = k.thr; p.pendT = 16; } } // presses are remembered for a moment, so one made during a hit or a roll still counts
function stepFighter(g, p, k) {
  const ground = p.y >= 0, lo = p.i ? MID + 9 : 10, hi = p.i ? W - 10 : MID - 9;
  for (const n of ['dashCd', 'inv', 'hurt', 'thrown', 'rec', 'buf', 'coy', 'dbuf', 'gbuf', 'swapCd', 'sbuf']) if (p[n] > 0) p[n]--;
  const down = p.hp <= 0; if (down || p.hurt > 6) k = {};
  if (p.dizzy > 0) { p.dizzy--; k = Object.assign({}, k, { l: k.r, r: k.l }); }
  press(p, k); if (ground) p.coy = 6; if (!p.hold || p.pendT-- <= 0) p.pend = null;
  if (p.grab > 0 && --p.grab === 0) p.rec = T.catchRec;
  let slip = false; if (ground) for (const z of g.ice) if (Math.abs(z.x - p.x) < 34) slip = true;
  if (p.dash > 0) { p.dash--; p.vx = p.dashDir * T.dash; p.vy = Math.min(p.vy, 0); if (p.dash === 0) p.vx *= .4; }
  else {
    const want = ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * T.run * (p.grab || p.rec ? .3 : p.wind || k.aim ? .45 : 1), acc = slip ? .055 : ground ? .5 : .31;
    p.vx += clamp(want - p.vx, -acc, acc);
    if (p.buf && p.coy && !p.grab) { p.vy = -T.jump; p.buf = p.coy = 0; ev(g, 'jump', { i: p.i, x: p.x }); }
    p.vy += T.g * (g.moon ? .42 : 1); if (!k.jump && p.vy < -2.2 && !p.hurt) p.vy = -2.2;
    if (p.dbuf && !p.dashCd && !p.grab && !p.wind) { p.dbuf = 0; p.dash = T.dashT; p.dashCd = T.dashT + T.dashCd; p.dashDir = k.l ? -1 : k.r ? 1 : -p.face; p.vy = 0; ev(g, 'dash', { i: p.i, x: p.x, y: p.y }); }
  }
  p.x += p.vx; p.y += p.vy; if (p.y >= 0) { if (p.vy > 2.5) ev(g, 'land', { x: p.x }); p.y = 0; p.vy = 0; }
  if (p.x < lo || p.x > hi) { p.x = clamp(p.x, lo, hi); p.vx = 0; }
  p.run += Math.abs(p.vx);
  if (down) { if (p.hold) { const b = p.hold; p.hold = null; b.held = -1; b.g = .2; } return; }
  if (p.hold && p.sbuf && !p.swapCd && !p.wind) swap(g, p);
  if (p.hold) {
    if (p.wind > 0) { if (--p.wind === 0) launch(g, p); }
    else { p.clock--; const go = p.pend || (p.clock <= 0 ? {} : null); if (go && !p.dash) { p.aim = go.x !== undefined ? go : null; p.spin = go.spin || 0; p.pend = null; p.wind = p.i ? g.wind1 : g.wind0; ev(g, 'wind', { i: p.i }); } }
  } else if (p.gbuf && !p.grab && !p.rec && !p.dash) { p.gbuf = 0; p.grab = T.catchT; ev(g, 'grab', { i: p.i }); }
}
function contact(g, b, q) { // a live ball meets the player it was thrown at
  const me = g.p[1 - q.i]; if (b.fake) { b.gone = true; ev(g, 'puff', { x: b.x, y: b.y }); return; }
  if (q.grab > 0 && has(b, 'soap') && !b.slip) { Object.assign(b, { slip: true, safe: 16, vx: 0, vy: -4.1, g: .17, cv: 0, chick: 0, stopped: 0 }); q.grab = 0; q.rec = 0; ev(g, 'slip', { i: q.i, x: b.x, y: b.y }); }
  else if (q.grab > 0) { const perfect = q.grab >= T.catchT - T.perfect; b.heat = perfect ? Math.min(3, (b.heat || 0) + 1) : 0; ev(g, 'catch', { i: q.i, x: b.x, y: b.y, perfect, heat: b.heat }); g.stop = 9; q.grab = 0; q.thrown = 0; me.hp--; me.taken++; me.hurt = 14; me.inv = Math.max(me.inv, 40);
    if (b.clone) b.gone = true; else if (!q.hold) take(g, q, b); if (me.hp <= 0) { g.over = q.i; ev(g, 'ko', { i: me.i }); } }
  else if (q.dash > 0) { if (!b.dodged) { b.dodged = true; ev(g, 'dodge', { i: q.i, x: q.x, y: q.y }); } }
  else if (!q.inv) { hurt(g, q, Math.sign(b.vx) || 1, b); if (has(b, 'ice')) { g.ice.push({ x: q.x, t: 300 }); } b.vx *= -.35; b.vy = -2.4; const ic = has(b, 'ice'); if (ic) { b.live = -1; } die(g, b, true); }
}
// Online, a press takes a few frames to count, so a catch that looked right on screen would come in just too late. The game holds
// still for that moment when a ball lands, and a catch or a roll pressed during it still counts.
function rescue(g, k) {
  const w = g.wait, q = g.p[w.i], b = g.balls.find(o => o.id === w.id); if (q.dizzy > 0) k = Object.assign({}, k, { l: k.r, r: k.l });
  if (q.gbuf && !q.hold && !q.rec) { q.gbuf = 0; q.grab = T.catchT; g.stop = 0; ev(g, 'grab', { i: q.i }); }
  else if (q.dbuf && !q.dashCd && !q.wind) { q.dbuf = 0; q.dash = T.dashT; q.dashCd = T.dashT + T.dashCd; q.dashDir = k.l ? -1 : k.r ? 1 : -q.face; q.vy = 0; g.stop = 0; ev(g, 'dash', { i: q.i, x: q.x, y: q.y }); }
  if (g.stop > 0) return; g.wait = null; contact(g, b, q); if (q.hurt) g.stop = 4; g.balls = g.balls.filter(o => !o.gone);
}
function step(g, a, b) {
  g.ev.length = 0; for (const o of [...g.p, ...g.balls]) { o.px = o.x; o.py = o.y; } if (g.stop > 0) { g.stop--; [a, b].forEach((k, i) => { if (k) press(g.p[i], k); }); if (g.wait) rescue(g, (g.wait.i ? b : a) || {}); return; } g.t++; if (g.over >= 0) g.overT++;
  stepFighter(g, g.p[0], a || {}); stepFighter(g, g.p[1], b || {});
  if (g.moon > 0) g.moon--;
  for (const b of g.balls) if (b.pot > 0 && g.over < 0 && --b.pot === 0) { // hot potato goes off, wherever it is
    if (b.held >= 0) { g.p[b.held].hold = null; g.p[b.held].wind = 0; } ev(g, 'boom', { x: b.x, y: b.y }); for (const p of g.p) if (p.hp > 0 && !p.inv && !p.dash && hypot(p.x - b.x, p.y - 16 - b.y) < 44) hurt(g, p, Math.sign(p.x - b.x) || -p.face, null);
    b.held = b.live = -1; b.heat = b.spun = b.stopped = b.fuse = 0; b.g = .2; b.r = b.r0; b.vy = -3.6; b.vx = (rnd(g) - .5) * 2.5; if (b.clone) b.gone = true; }
  for (const z of g.ice) z.t--; g.ice = g.ice.filter(z => z.t > 0);
  for (const b of g.balls.slice()) {
    if (b.held >= 0) { const p = g.p[b.held]; b.x = p.x + p.face * 10; b.y = p.y - HAND; b.spin = 0; continue; }
    if (b.live >= 0) {
      const o = b.live, q = g.p[1 - o], me = g.p[o]; fly(g, b); if (b.gone || b.live < 0 || b.fuse) continue;
      if (g.over < 0 && !b.safe && touching(b, q)) {
        if (g.late && !b.fake && !q.grab && !q.dash && !q.inv) { if (!g.wait) { g.wait = { i: q.i, id: b.id }; g.stop = g.late; } } else contact(g, b, q);
      } else if (has(b, 'comeback') && b.vx * me.face < 0 && !me.hold && !b.clone && touching(b, me)) { take(g, me, b); ev(g, 'home', { i: o }); }
    } else {
      b.rest = (b.rest || 0) + 1; if (b.rest > 480) { b.rest = 0; b.vx = b.x < MID ? 4.5 : -4.5; } // left lying around, so it rolls over to the other side
      b.vy += g.moon ? .09 : .2; b.x += b.vx; b.y += b.vy; b.spin += b.vx * .1;
      if (b.y > -b.r) { b.y = -b.r; if (b.vy > 1.4) { b.vy *= -.5; ev(g, 'tap', { x: b.x }); } else b.vy = 0; b.vx *= .975; }
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .6 + .2; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .6 - .2; }
      b.wall = false; if (g.over < 0) for (const p of g.p) if (!p.hold && p.hp > 0 && !p.wind && !p.hurt && b.y > -52 && Math.abs(b.x - p.x) < 9 + b.r && b.y > p.y - TALL - 4 && b.y - b.r < p.y + 2) { take(g, p, b); ev(g, 'pick', { i: p.i }); break; }
    }
  }
  const L = g.balls.filter(b => b.live >= 0 && !b.fuse && !b.gone && !b.fake); for (const a of L) for (const b of L) if (a.live === 0 && b.live === 1 && hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * .85) { // two throws meet in midair
    ev(g, 'clash', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); for (const o of [a, b]) { o.vx *= -.35; o.vy = -2.2; die(g, o, true); } }
  g.balls = g.balls.filter(b => !b.gone);
}

// Endless: how good rival number n + 1 is. They learn until 12. After that they also get hearts, harder throws and three balls of their own.
function level(n) { const x = Math.max(0, n - 11), skill = x ? Math.min(1.15, .95 + x * .012) : Math.min(.95, .22 + n * .07); return { skill, hp1: Math.min(7, 3 + Math.floor((x + 4) / 5)), pow1: 1 + Math.min(.45, x * .02), balls: x ? 3 : 1, wind1: Math.max(12, Math.round(32 - 14 * skill - x * .2)) }; }
// The rival. It only gets the same buttons you do. skill runs 0 to 1.
function brain(skill, rand) { return { skill, rand, seen: new Map(), throwAt: 0, spot: 0, spotT: 0, jumpHold: 0, hop: false }; }
function when(g, b, p) { const c = Object.assign({}, b, { sim: true }); for (let i = 1; i < 34; i++) { fly(g, c); if (c.live < 0) return null; if (c.fuse) return hypot(p.x - c.x, p.y - 14 - c.y) < 48 ? { n: i + c.fuse, y: c.y, x: c.x, boom: true } : null; if (touching(c, p)) return { n: i, y: c.y, x: c.x }; } return null; }
const hidden = b => b.live >= 0 && !b.pull && !b.chick && has(b, 'ghost') && b.t > 9 && b.t < 27;
function think(g, i, m) { const k = plan(g, i, m), d = g.p[i].dizzy; if (d > 1 && d < 80 + 25 * m.skill) [k.l, k.r] = [k.r, k.l]; return k; } // it takes the rival a moment to notice it's dizzy
function plan(g, i, m) {
  const p = g.p[i], q = g.p[1 - i], s = m.skill, R = m.rand, k = { l: false, r: false, jump: m.jumpHold > 0 }; if (m.jumpHold > 0) m.jumpHold--;
  if (g.over >= 0) return k; const side = i ? 1 : -1; let gx = null, busy = false, flee = null;
  for (const b of g.balls) if (b.live === 1 - i) {
    const key = b.id + ':' + g.t0; let e = m.seen.get(b.id);
    if (!e || b.t < e.last) { const x = R(); e = { at: g.t + Math.round(22 - 12 * s + R() * 8), move: R() > .42 + .5 * s ? 'none' : p.hold ? (x < .5 ? 'dash' : 'jump') : x < .34 ? 'grab' : x < .7 ? 'dash' : 'jump', late: Math.round((R() - .5) * (b.spun || has(b, 'lights') ? 18 : 8) * (1 - s)), tight: R() < (s - .35) * .8 }; if (b.spun && R() < .22 * (1 - s)) e.move = 'none'; m.seen.set(b.id, e); }
    e.last = b.t; if (g.t < e.at || e.move === 'none' || hidden(b)) continue;
    if (b.pull) { flee = p.x > b.x ? 'r' : 'l'; k[flee] = true; if (Math.abs(p.x - b.x) < 30 || Math.abs(p.x - (i ? W - 10 : 10)) < 4 && Math.abs(p.x - b.x) < 40) k.dashP = true; continue; }
    const h = when(g, b, p); if (!h) continue; busy = true; const n = h.n + e.late;
    if (h.boom) { if (p.x > h.x) k.r = true; else k.l = true; if (n < 9) k.dashP = true; }
    else if (e.move === 'grab' && !p.hold) { if (n <= (e.tight ? 4 : 9)) k.grabP = true; }
    else if (e.move === 'jump' && h.y > -22 && p.y >= 0) { if (n <= 13) { k.jumpP = k.jump = true; m.jumpHold = 14; } }
    else if (n <= 7) { k.dashP = true; if (b.vx > 0) k.l = true; else k.r = true; }
  }
  if (busy) return k;
  if (!p.hold) {
    let best = null; for (const b of g.balls) if (b.live < 0 && b.held < 0 && (i ? b.x > MID - 4 : b.x < MID + 4)) if (!best || Math.abs(b.x - p.x) < Math.abs(best.x - p.x)) best = b;
    if (best) gx = best.x; m.throwAt = 0; m.picked = false;
  } else if (!p.wind) {
    if (!m.throwAt) { m.throwAt = g.t + Math.round((30 + R() * 80) * (1.35 - .6 * s)); if (p.hold.pot) m.throwAt = Math.min(m.throwAt, g.t + 20 + Math.round(R() * 45)); m.hop = R() < .35; m.spin = R() < s * .65 ? (R() < .5 ? 1 : -1) : 0; }
    if (!m.picked) { m.picked = true; m.swaps = canSwap(p) ? Math.floor(R() * p.kit.length) : 0; m.swapAt = g.t + 8 + Math.round(R() * 12); }
    if (m.swaps > 0 && canSwap(p) && g.t >= m.swapAt) { k.swapP = true; m.swaps--; m.swapAt = g.t + 16; }
    if (g.t >= m.throwAt && !(m.swaps > 0)) {
      if (m.hop && p.y >= 0) { k.jumpP = k.jump = true; m.jumpHold = 16; m.hop = false; m.throwAt = g.t + 3; }
      else { const a = autoAim(g, p, p.hold, m.spin), er = (R() - .5) * (.3 - .22 * s), lead = s > .45 ? q.vx * .5 * (s - .3) : 0, ax = a.x + lead; k.thr = { x: ax * cos(er) - a.y * sin(er), y: ax * sin(er) + a.y * cos(er), spin: m.spin }; }
    }
  }
  if (gx === null) { if (g.t > m.spotT) { m.spotT = g.t + 30 + R() * 60; m.spot = MID + side * (45 + R() * 95); } gx = m.spot; }
  if (flee) { k.l = flee === 'l'; k.r = !k.l; } else if (Math.abs(gx - p.x) > 5) { if (gx > p.x) k.r = true; else k.l = true; }
  return k;
}
function copy(g) { const n = Object.assign({}, g, { ev: [], ice: g.ice.map(z => Object.assign({}, z)) }); n.balls = g.balls.map(b => Object.assign({}, b)); n.p = g.p.map(p => Object.assign({}, p, { hold: p.hold ? n.balls[g.balls.indexOf(p.hold)] : null })); return n; }
// The same match seen from the other side, so the player on the right also plays from the left.
function mirror(g) { const n = copy(g), o = i => i < 0 ? i : 1 - i, f = e => { e.x = W - e.x; e.vx = -e.vx; if (e.px !== undefined) e.px = W - e.px; }; n.p.reverse(); for (const p of n.p) { f(p); p.i = 1 - p.i; p.face = -p.face; p.dashDir = -p.dashDir; } for (const b of n.balls) { f(b); b.live = o(b.live); b.held = o(b.held); b.home = 1 - b.home; b.by = o(b.by); b.spin = -b.spin; } for (const z of n.ice) z.x = W - z.x; n.over = o(n.over); return n; }
const pack = g => { const n = copy(g); for (const p of n.p) { p.hold = p.hold ? n.balls.indexOf(p.hold) : -1; if (p.kit) p.kit = p.kit.map(d => d.id); } for (const b of n.balls) b.def = b.def.id; return n; };
const unpack = (o, byId) => { const n = JSON.parse(JSON.stringify(o)); for (const b of n.balls) b.def = byId(b.def); for (const p of n.p) { p.hold = p.hold >= 0 ? n.balls[p.hold] : null; if (p.kit) p.kit = p.kit.map(byId); } return n; };
function path(g, p, aim, spin = 0) { const b = p.hold; if (!b) return []; const c = Object.assign({}, b, { sim: true }), sp = pace(b, spin); let a = aim; if (a) { const m = hypot(a.x, a.y) || 1; a = { x: p.face * Math.max(a.x * p.face / m * sp, sp * .25), y: a.y / m * sp }; } else a = autoAim(g, p, b, spin); arm(g, p, c, a, spin); const out = []; for (let i = 0; i < (spin ? 44 : 26) && c.live >= 0; i++) { fly(g, c); if (i % 3 === 2) out.push([c.x, c.y]); } return out; }
const api = { sin, cos, atan2, path, copy, mirror, pack, unpack, W, MID, T, HAND, TALL, create, step, brain, think, has, hidden, flight, autoAim, upNext, canSwap, level };
if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
