// Here Lies: physics, obstacles and level builder. Rule: nothing is hidden. Every danger is on
// screen before you reach it, and anything that moves repeats the same loop forever. No drawing here, so the same
// code runs in the page and in the robot tester (tools/bake.js).
(function (root) {
'use strict';
const T = 16, GY = 208, PW = 8, PH = 14, N = 4; // N numbers of state per trap: phase, timer, dx, dy
const RUN = 1.7, ACC = .26, JUMP = -4.35, GUP = .2, GDN = .3, VMAX = 5;

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- level builder ----------
function builder(seed) {
  const r = rng(seed), L = { solids: [], ents: [], flags: [], marks: [], coins: [], bows: [] };
  let c = 0, seg = 0;                                   // cursor and start of ground piece, in tiles
  const b = {
    L, r, int: (a, z) => a + Math.floor(r() * (z - a + 1)), pick: a => a[Math.floor(r() * a.length)],
    get c() { return c; },
    g(n) { c += n; },
    end() { if (c > seg) L.solids.push({ x: seg * T, y: GY, w: (c - seg) * T, h: 96, ground: 1 }); seg = c; },
    pit(n) { b.end(); c += n; seg = c; },
    block(x, up, w, h) { L.solids.push({ x: x * T, y: GY - up * T, w: w * T, h: h * T }); },
    pillar(x, up, w) { L.solids.push({ x: x * T, y: GY - up * T, w: w * T, h: up * T + 80, pillar: 1 }); },
    ent(e) { L.ents.push(e); return e; },
    spikes(x, w, up) { b.ent({ k: 'spike', x: x * T, y: GY - (up || 0) * T - 11, w: w * T, h: 11 }); },
    coin(x, up) { L.coins.push({ k: 'coin', x: Math.round(x * T) - 5, y: GY - Math.round(up * T) - 5, w: 10, h: 10 }); },   // a tempting spot: one per section is used
  };
  return b;
}

// Each piece is one skill. d is how hard: 0 early in the level, 1 in the middle, 2 at the end.
const P = {
  gaps(b, d) { b.g(1); for (let i = 0; i < 2 + d; i++) { b.pit(d ? 3 : b.int(2, 3)); b.g(d === 2 ? 1 : 2); if (i === 1) b.coin(b.c - (d === 2 ? 2.5 : 3.5), 3.1); } b.g(1); },
  spikes(b, d) { b.g(1); for (let i = 0; i < 2 + d; i++) { const w = d === 2 ? b.int(2, 3) : b.int(1, 2); b.spikes(b.c, w); if (i === 1) b.coin(b.c + w / 2, 1.3); b.g(w + (d === 2 ? 2 : 3)); } },
  pillars(b, d) {
    b.g(1); const n = 3 + d, ups = [0, 1, 2, 1, 0, 1, 2]; let x = b.c + 2, o = b.int(0, 2);
    for (let i = 0; i < n; i++) { const w = d === 2 ? 1 : 2; b.pillar(x, ups[o + i], w); if (i === 1) b.coin(x + w / 2, ups[o + i] + 2.9); x += w + (d ? b.int(2, 3) : 2); }
    b.pit(x - b.c); b.g(1);
  },
  crumble(b, d) {
    b.g(1); const n = 2 + d; let x = b.c + 2;
    for (let i = 0; i < n; i++) { b.ent({ k: 'fall', x: x * T, y: GY - (i % 2) * 12, w: 2 * T, h: 9, delay: d === 2 ? 14 : 20 }); if (i === 1) b.coin(x - 1, 2.9); x += 2 + (d ? b.int(2, 3) : 2); }
    b.pit(x - b.c); b.g(1);
  },
  crushers(b, d) {
    b.g(2); const st = b.pick([28, 40, 55]);
    for (let i = 0; i < 2 + d; i++) { b.ent({ k: 'crush', x: b.c * T, y: GY - 150, w: 20, h: 100, drop: 50, ph: i * st, per: d === 2 ? 96 : 116 }); if (i === 1) b.coin(b.c + .6, 2.5); b.g(d ? 3 : 4); }
  },
  ferry(b, d) {
    b.g(1); const x = b.c, two = d > 0, run = b.int(4, 5) * T, per = d === 2 ? 170 : 210;
    b.ent({ k: 'plat', x: x * T + 6, y: GY, w: 40, h: 10, rx: run, ry: 0, per, ph: b.int(0, 9) * 20 });
    let w = 3 + run / T + 1;
    if (two) { b.ent({ k: 'plat', x: (x + w) * T + 10, y: GY - 14, w: 40, h: 10, rx: run, ry: 0, per, ph: b.int(0, 9) * 20 }); w += 3 + run / T + 1; }
    b.coin(x + w / 2, 3); b.pit(w); b.g(1);
  },
  lift(b, d) { // ride up, hop along the high ledge, drop back down
    b.g(1); const x = b.c; b.ent({ k: 'plat', x: (x + 2) * T, y: GY + 4, w: 40, h: 10, rx: 0, ry: -4 * T, per: d === 2 ? 150 : 190, ph: b.int(0, 9) * 20 }); b.pit(6);
    const w = 5 + d; b.pillar(x + 6, 4, w); if (d) b.spikes(x + 8, d, 4); b.coin(x + 8 + d / 2, 6.6); b.g(w + 1);
  },
  arrows(b, d) { // the crossbow is in plain sight at the far end
    b.g(1); const x = b.c, len = 8, per = d === 2 ? 84 : 110; b.g(3); if (d) { b.pit(2); b.g(len - 5); } else b.g(len - 3);
    b.ent({ k: 'arrow', x: b.c * T - 14, y: GY - 14, w: 14, h: 5, v: 1.9, range: (b.c - x) * T, per, ph: b.int(0, 5) * 15 });
    if (d === 2) b.ent({ k: 'arrow', x: b.c * T - 14, y: GY - 14, w: 14, h: 5, v: 1.9, range: (b.c - x) * T, per: per, ph: 34, extra: 1 });
    b.block(b.c, 1, 1, 1); b.coin(x + 4, 2.8); L_bow(b); b.g(2);
  },
  flail(b, d) {
    b.g(3); for (let i = 0; i < 1 + (d > 0); i++) { b.ent({ k: 'flail', cx: b.c * T + 8, cy: GY - 44, r: 36, x: b.c * T + 8, y: GY - 44, w: 12, h: 12, per: d === 2 ? 130 : 165, ph: b.int(0, 7) / 8, dir: b.pick([1, -1]) }); const q = L_last(b); b.ent(Object.assign({}, q, { ph: q.ph + .5 })); if (!i) b.coin(b.c + .5, 2.4); b.g(5); }
  },
  barrels(b, d) {
    b.g(1); const x = b.c, w = 7; b.block(x, 1, 1, 1); b.block(x + w + 1, 1, 1, 1);
    b.ent({ k: 'roll', x: (x + 1) * T, y: GY - 14, w: 14, h: 14, rx: w * T - 14, ry: 0, per: d === 2 ? 130 : 170, ph: b.int(0, 5) * 20 });
    if (d === 2) b.spikes(x + 4, 1); b.coin(x + 4.5, 2.9); b.g(w + 3);
  },
  spring(b, d) {
    b.g(1); const x = b.c; b.pillar(x + 2, 0, 2); b.ent({ k: 'spring', x: (x + 2) * T, y: GY - 6, w: 2 * T, h: 6 }); b.pit(6);
    const w = 4 + d; b.pillar(x + 6, 4, w); if (d) b.spikes(x + 6 + w - 2, 1, 4); b.coin(x + 3, 5.6); b.g(w); if (d === 2) { b.pit(3); } b.g(2);
  },
  squeeze(b, d) { // short hops only: spikes above as well as below
    b.g(2); const x = b.c, n = 2 + (d > 0), gap = d === 2 ? 3 : 4; for (let i = 0; i < n; i++) b.spikes(x + 1 + i * gap, 1);
    b.ent({ k: 'top', x: x * T, y: GY - 62, w: (n * gap) * T, h: 12 }); b.coin(x + 1.5 + gap, 1.5); b.g(n * gap + 1);
  },
};
// The last third of a hard day mixes two skills at once.
const MIX = {
  volley(b) { // hop pillars while a crossbow shoots across them
    b.g(1); const x = b.c; for (let i = 0; i < 3; i++) b.pillar(x + 2 + i * 4, 0, 2); b.pit(14); b.g(1);
    b.ent({ k: 'arrow', x: b.c * T - 14, y: GY - 14, w: 14, h: 5, v: 1.9, range: 15 * T, per: 105, ph: b.int(0, 6) * 15 }); b.block(b.c, 1, 1, 1); b.coin(x + 5, 3); L_bow(b); b.g(2);
  },
  press(b) { // crushers with spikes between them
    b.g(1); for (let i = 0; i < 3; i++) { b.ent({ k: 'crush', x: b.c * T + 6, y: GY - 150, w: 20, h: 100, drop: 50, ph: i * b.pick([34, 50]), per: 110 }); b.g(2); if (i < 2) { b.spikes(b.c + 1, 1); if (i) b.coin(b.c + 1.5, 1.5); b.g(3); } } b.g(1);
  },
  ferryflail(b) { // duck and jump a spiked ball while riding
    b.g(1); const x = b.c, run = 7 * T; b.ent({ k: 'plat', x: x * T + 6, y: GY, w: 40, h: 10, rx: run, ry: 0, per: 260, ph: b.int(0, 12) * 20 });
    b.ent({ k: 'flail', cx: (x + 5.5) * T, cy: GY - 48, r: 34, x: (x + 5.5) * T, y: GY - 48, w: 12, h: 12, per: 140, ph: b.int(0, 7) / 8, dir: b.pick([1, -1]) }); b.coin(x + 5.5, 3); b.pit(11); b.g(1);
  },
  climb(b) { // crumbling planks up to a spiked ledge
    b.g(1); const x = b.c; for (let i = 0; i < 3; i++) b.ent({ k: 'fall', x: (x + 2 + i * 4) * T, y: GY - i * 24, w: 2 * T, h: 9, delay: 15 });
    b.pillar(x + 14, 4, 6); b.spikes(x + 16, 2, 4); b.coin(x + 17, 5.4); b.pit(14); b.g(8);
  },
  gauntlet(b) { // spiked balls swinging over spikes
    b.g(3); for (let i = 0; i < 2; i++) { const q = { k: 'flail', cx: b.c * T + 8, cy: GY - 48, r: 34, x: b.c * T + 8, y: GY - 48, w: 12, h: 12, per: 170, ph: b.int(0, 7) / 8, dir: i ? 1 : -1 }; b.ent(q); b.ent(Object.assign({}, q, { ph: q.ph + .5 })); b.spikes(b.c, 1); if (i) b.coin(b.c + .5, 3); b.g(6); }
  },
  bridge(b) { // planks that drop fast, with a crossbow at the end
    b.g(1); const x = b.c; for (let i = 0; i < 4; i++) b.ent({ k: 'fall', x: (x + 1 + i * 3) * T, y: GY, w: 2 * T, h: 9, delay: 16 }); b.pit(13); b.g(1);
    b.ent({ k: 'arrow', x: b.c * T - 14, y: GY - 14, w: 14, h: 5, v: 1.9, range: 14 * T, per: 125, ph: b.int(0, 6) * 18 }); b.block(b.c, 1, 1, 1); b.coin(x + 5, 3); L_bow(b); b.g(2);
  },
};
const L_last = b => b.L.ents[b.L.ents.length - 1];
function L_bow(b) { b.L.bows.push(b.c * T); }
const EASY = ['gaps', 'spikes', 'pillars', 'crumble', 'crushers', 'flail', 'barrels', 'ferry'],
  ALL = ['gaps', 'spikes', 'pillars', 'crumble', 'crushers', 'ferry', 'lift', 'arrows', 'flail', 'barrels', 'spring', 'squeeze'];

const MIXES = Object.keys(MIX), TIERS = [[0, 1, 1], [1, 1, 2], [1, 2, 3], [2, 2, 3]];
function build(seed, level, picks) { // level: 0 practice, 1 easy day, 2 normal, 3 hard
  const b = builder(seed), L = b.L, used = {}, tier = TIERS[level]; b.g(8);
  const put = d => { const list = d === 3 ? MIXES : d ? ALL : EASY; let k, n = 0; do k = b.pick(list); while (used[k] && n++ < 60); used[k] = 1; L.marks.push({ x: b.c * T, k, d }); (P[k] || MIX[k])(b, d); b.g(2); };
  for (let s = 0; s < 3; s++) {
    const from = L.coins.length; for (let i = 0; i < 3; i++) put(tier[s]);
    const own = L.coins.splice(from), q = own[((picks && picks[s]) || 0) % own.length]; L.coins.push(q); b.ent(q);
    if (s < 2) { b.g(2); L.flags.push(b.c * T); b.g(3); }
  }
  b.g(3); const gx = b.c * T; b.ent({ k: 'gate', x: gx, y: GY - 34, w: 24, h: 34 });
  L.finish = gx; b.g(10); b.end(); L.w = b.c * T; L.seed = seed;
  L.pits = []; const gs = L.solids.filter(s => s.ground);
  for (let i = 1; i < gs.length; i++) L.pits.push([gs[i - 1].x + gs[i - 1].w, gs[i].x]);
  return L;
}

// ---------- simulation, 60 steps a second ----------
function start(L, cp) { // cp: 0 is the start, 1 and 2 are the flags
  return { t: 0, x: cp ? L.flags[cp - 1] : 40, y: GY - PH, vx: 0, vy: 0, g: 1, coy: 0, buf: 0, jh: 0, face: 1, sp: 0, cp: cp || 0, got: 0, maxx: 40, dead: '', win: 0, e: new Float64Array(L.ents.length * N) };
}
function clone(s) { const c = Object.assign({}, s); c.e = s.e.slice(); return c; }
const hit = (x, y, w, h, a, b, c, d) => x < a + c && x + w > a && y < b + d && y + h > b;
const tri = (n, t) => { const p = ((t + n.ph) % n.per) / n.per * 2; return p < 1 ? p : 2 - p; };

// Where an obstacle is at time t: fills o with its box, whether it is solid, and whether it kills
const o = { x: 0, y: 0, w: 0, h: 0, solid: 0, kill: 0 };
function box(n, e, i, t) {
  o.x = n.x; o.y = n.y; o.w = n.w; o.h = n.h; o.solid = 0; o.kill = 0;
  switch (n.k) {
    case 'fall': o.y += e[i + 3]; o.solid = e[i] < 2; break;
    case 'plat': { const q = tri(n, t); o.x += n.rx * q; o.y += n.ry * q; o.solid = 1; break; }
    case 'roll': o.x += n.rx * tri(n, t); o.kill = 1; break;
    case 'spike': case 'top': o.kill = 1; break;
    case 'arrow': { const q = n.v * ((t + n.ph) % n.per); o.x -= q; o.kill = q < n.range - n.w; break; }
    case 'flail': { const a = (t / n.per * n.dir + n.ph) * Math.PI * 2; o.x = n.cx + Math.cos(a) * n.r - 6; o.y = n.cy + Math.sin(a) * n.r - 6; o.kill = 1; break; }
    case 'crush': { const q = (t + n.ph) % n.per; o.y += q < n.per - 60 ? 0 : q < n.per - 52 ? n.drop * (q - n.per + 61) / 8 : q < n.per - 32 ? n.drop : n.drop * (n.per - 1 - q) / 32; o.kill = 1; break; }
  }
  return o;
}
function step(L, S, dir, jump, margin) {
  if (S.dead || S.win) return;
  margin = margin || 0; const E = L.ents, e = S.e;
  for (let j = 0; j < E.length; j++) {
    const n = E[j], i = j * N;
    if (n.k === 'fall') {
      if (!e[i] && S.g && S.x < n.x + n.w && S.x + PW > n.x && Math.abs(S.y + PH - n.y) < 1) e[i] = 1;
      if (e[i] === 1 && ++e[i + 1] > n.delay) { e[i] = 2; e[i + 1] = 0; }
      else if (e[i] === 2) { e[i + 3] = Math.min(140, e[i + 3] + 4); if (++e[i + 1] > 110) e[i] = e[i + 1] = e[i + 3] = 0; }   // grows back
    } else if (n.k === 'spring') { if (e[i] > 0) e[i]--; }
    else if (n.k === 'plat' && S.g && Math.abs(n.x - S.x) < 260) {   // ride along
      box(n, e, i, S.t); const ox = o.x, oy = o.y; if (S.x < ox + n.w && S.x + PW > ox && Math.abs(S.y + PH - oy) < 1.5) { box(n, e, i, S.t + 1); S.x += o.x - ox; S.y = o.y - PH; }
    }
  }
  S.t++;
  if (dir) { S.face = dir; S.vx += dir * ACC * (S.vx * dir < 0 ? 2 : 1); if (S.vx > RUN) S.vx = RUN; if (S.vx < -RUN) S.vx = -RUN; }
  else S.vx = Math.abs(S.vx) < .3 ? 0 : S.vx - Math.sign(S.vx) * .3;
  S.coy = S.g ? 6 : S.coy - 1; S.buf = jump && !S.jh ? 7 : S.buf - 1;
  if (S.buf > 0 && S.coy > 0) { S.vy = JUMP; S.buf = 0; S.coy = 0; S.g = 0; }
  if (!jump && S.jh && S.vy < -1.6 && !S.sp) S.vy = -1.6;
  S.jh = jump ? 1 : 0; if (S.vy >= 0) S.sp = 0;
  S.vy = Math.min(VMAX, S.vy + (S.vy < 0 && jump && !S.sp ? GUP : GDN));
  const mx = S.vx; S.x += mx; if (S.x < 0) { S.x = 0; S.vx = 0; }
  const sol = L.solids, near = s => s.x < S.x + 40 && s.x + s.w > S.x - 40;
  for (let j = 0; j < sol.length; j++) { const s = sol[j]; if (near(s) && hit(S.x, S.y, PW, PH - .01, s.x, s.y, s.w, s.h)) { if (S.vy >= 0 && S.y + PH - s.y < 3) { S.y = s.y - PH; continue; } if (mx > 0) S.x = s.x - PW; else if (mx < 0) S.x = s.x + s.w; S.vx = 0; } }
  const was = S.y; S.y += S.vy; S.g = 0;
  for (let j = 0; j < sol.length; j++) {
    const s = sol[j]; if (!near(s) || !hit(S.x, S.y, PW, PH, s.x, s.y, s.w, s.h)) continue;
    if (S.vy >= 0 && was + PH <= s.y + 7) { S.y = s.y - PH; S.vy = 0; S.g = 1; } else if (S.vy < 0 && was >= s.y + s.h - 7) { S.y = s.y + s.h; S.vy = 0; }
  }
  for (let j = 0; j < E.length; j++) {
    const n = E[j], i = j * N; if (Math.abs(n.x - S.x) > 340) continue; box(n, e, i, S.t);
    if (o.solid && S.vy >= 0 && was + PH <= o.y + 5 && hit(S.x, S.y, PW, PH, o.x, o.y, o.w, o.h)) { S.y = o.y - PH; S.vy = 0; S.g = 1; }   // platforms: you can jump up through them
    if (n.k === 'spring' && S.vy >= 0 && hit(S.x, S.y, PW, PH, n.x + 2, n.y, n.w - 4, n.h)) { S.vy = -7.7; S.sp = 1; S.g = 0; S.coy = 0; e[i] = 14; }
    if (n.k === 'coin' && !e[i] && hit(S.x, S.y, PW, PH, n.x, n.y, n.w, n.h)) { e[i] = 1; S.got |= 1 << L.coins.indexOf(n); }
    if (n.k === 'gate' && hit(S.x, S.y, PW, PH, n.x + 6, n.y, n.w - 6, n.h)) { S.win = 1; S.maxx = L.finish; return; }
    if (o.kill && hit(S.x + 1, S.y + 1, PW - 2, PH - 2, o.x + 2 - margin, o.y + 2 - margin, o.w - 4 + 2 * margin, o.h - 2 + 2 * margin)) { S.dead = n.k; return; }
  }
  for (let k = S.cp; k < L.flags.length; k++) if (S.g && S.x >= L.flags[k] - 4) S.cp = k + 1;
  if (S.y > GY + 60) S.dead = 'pit';
  if (S.x > S.maxx) S.maxx = S.x;
}
const progress = (L, S) => S.win ? 100 : Math.max(0, Math.min(99, Math.floor((S.maxx - 40) / (L.finish - 40) * 100)));

root.Core = { T, GY, PW, PH, N, build, start, step, clone, box, o, progress, rng, P, MIX };
})(typeof module !== 'undefined' ? module.exports : window);
