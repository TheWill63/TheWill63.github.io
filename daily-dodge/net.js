// Online play. Both phones run the whole match and only send each other button presses. Each one guesses what the other
// player is doing, and when the real presses arrive and the guess was wrong, it rewinds and replays the last few frames.
// What you see never snaps after a rewind: the picture slides over to the corrected spot (shown()).
// Player 1's phone is the referee: every two seconds it sends the exact state, so the two can never drift apart.
(function (root) {
const DELAY = 2, AHEAD = 20, KEEP = 200, CHECK = 120, STEP = 1000 / 60, EASE = .87;
const BITS = ['l', 'r', 'jump', 'aim', 'jumpP', 'dashP', 'grabP', 'swapP'], HELD = 15;
const enc = k => { let b = 0; BITS.forEach((n, i) => { if (k[n]) b |= 1 << i; }); const t = k.thr; return [b, t ? [t.spin || 0, t.x === undefined ? null : +t.x.toFixed(3), t.x === undefined ? null : +t.y.toFixed(3)] : 0]; };
const dec = v => { const k = {}; BITS.forEach((n, i) => { k[n] = !!(v[0] >> i & 1); }); k.thr = v[1] ? v[1][1] === null ? { spin: v[1][0] } : { spin: v[1][0], x: v[1][1], y: v[1][2] } : null; return k; };
const ok = v => Array.isArray(v) && Number.isInteger(v[0]) && (v[1] === 0 || Array.isArray(v[1]) && [-1, 0, 1].includes(v[1][0]) && [1, 2].every(i => v[1][i] === null || Number.isFinite(v[1][i])));
class Session {
  constructor(o) { Object.assign(this, { core: o.core, g: o.g, me: o.me, send: o.send, byId: o.byId, round: o.round || 0, now: o.now || (() => performance.now()) }); this.f = 0; this.mine = []; this.theirs = []; this.used = []; this.states = new Map(); this.last = DELAY - 1; this.acked = DELAY - 1; this.back = Infinity; this.adv = 0; this.theirAdv = 0; this.lead = 0; this.sent = 0; this.pending = null; this.rewinds = 0; this.fixes = 0; this.stalls = 0; this.off = new Map(); this.wasOff = new Map(); this.still = true;
    this.delay = DELAY; this.vote = 0; this.rtt = 0; this.shaky = 0; this.echo = null; this.pushed = -1e9; for (let i = 0; i < DELAY; i++) this.mine[i] = this.theirs[i] = [0, 0]; }
  guess(f) { return this.theirs[f] || [(this.theirs[this.last] || [0])[0] & HELD, 0]; }
  sim(f, out, old) { const t = this.guess(f); this.used[f] = t; this.states.set(f, this.core.copy(this.g)); const a = dec(this.mine[f]), b = dec(t); this.core.step(this.g, this.me ? b : a, this.me ? a : b); for (const e of this.g.ev) out.push(Object.assign({ at: f, old }, e)); }
  // One 60th of a second. "used" says whether the presses went in; if not, keep them for the next call.
  tick(k) {
    const out = [], was = this.spots(); this.settle(out); this.slide(was); this.wasOff = new Map(this.off);
    if (this.f - this.last > AHEAD) { this.stalls++; this.still = true; return { ev: out, used: false, waited: true }; }
    const slot = this.f + this.delay, held = this.mine[this.mine.length - 1][0] & HELD; while (this.mine.length < slot) this.mine.push([held, 0]); const used = this.mine.length === slot; if (used) this.mine.push(enc(k));
    this.sim(this.f, out, false); this.f++; this.still = false; this.states.delete(this.f - KEEP); for (const [id, o] of this.off) { o[0] *= EASE; o[1] *= EASE; if (Math.abs(o[0]) + Math.abs(o[1]) < .2) this.off.delete(id); } this.referee(); if (this.f % 60 === 0) this.tune(); return { ev: out, used };
  }
  // How fast this phone's clock should run. The one that is ahead slows down a touch and the other speeds up, instead of ever skipping a beat.
  rate() { const m = Math.abs(this.lead) > 5 ? .12 : .035; return 1 - Math.max(-m, Math.min(m, this.lead * .015)); }
  // On a slow connection presses go in a few frames later, so there is less to guess.
  tune() { const way = (this.rtt / 2 + this.shaky) / STEP, want = way < 2.6 ? 2 : way < 5 ? 3 : 4; if (want === this.delay) this.vote = 0; else if (++this.vote > 1) { this.delay += Math.sign(want - this.delay); this.vote = 0; } }
  things() { return [...this.g.p.map(p => ['p' + p.i, p]), ...this.g.balls.map(b => ['b' + b.id, b])]; }
  spots() { return this.back < this.f || this.pending ? new Map(this.things().map(([id, o]) => [id, [o.x, o.y]])) : null; }
  slide(was) { if (!was) return; for (const [id, o] of this.things()) { const w = was.get(id); if (!w) continue; const c = this.off.get(id) || [0, 0], x = c[0] + w[0] - o.x, y = c[1] + w[1] - o.y; if (Math.hypot(x, y) > 80) this.off.delete(id); else if (x || y) this.off.set(id, [x, y]); } }
  shown() { const n = this.core.copy(this.g), no = [0, 0]; for (const [id, o] of [...n.p.map(p => ['p' + p.i, p]), ...n.balls.map(b => ['b' + b.id, b])]) { const a = this.off.get(id) || no, b = this.wasOff.get(id) || no; if (this.still || o.px === undefined) { o.x += a[0]; o.y += a[1]; o.px = o.x; o.py = o.y; } else { o.px += b[0]; o.py += b[1]; o.x += a[0]; o.y += a[1]; } } return n; }
  settle(out) {
    if (this.pending && this.pending.f <= this.f && this.last >= this.pending.f - 1) { const p = this.pending, s = this.states.get(p.f) || (p.f === this.f ? this.g : null); this.pending = null; if (s && this.back >= p.f && !same(this.core.pack(s), p.s)) { this.states.set(p.f, this.core.unpack(p.s, this.byId)); this.back = p.f; this.fixes++; if (p.f === this.f) this.g = this.core.copy(this.states.get(p.f)); } }
    if (this.back < this.f) { this.rewinds++; const to = this.f, s = this.states.get(this.back); if (s) { this.g = this.core.copy(s); for (let f = this.back; f < to; f++) this.sim(f, out, true); } } this.back = Infinity;
  }
  referee() { if (this.me) return; const f = Math.floor((this.last + 1) / CHECK) * CHECK; if (f > this.sent && f < this.f && this.back === Infinity && this.states.has(f)) { this.sent = f; this.send({ k: 's', n: this.round, f, s: this.core.pack(this.states.get(f)) }); } }
  push() { const s = this.acked + 1, t = this.now(); if (t - this.pushed < 12) return; this.pushed = t; const m = { k: 'i', n: this.round, s, v: this.mine.slice(s), f: this.f, a: this.adv, ack: this.last, t: Math.round(t) }; if (this.echo) { m.e = this.echo[0]; m.h = Math.round(t - this.echo[1]); } this.send(m); } // call once per screen refresh
  get(m) {
    if (m.n !== this.round) return;
    if (m.k === 's') { if (this.me && Number.isInteger(m.f) && m.s && (!this.pending || m.f > this.pending.f)) this.pending = m; return; }
    if (m.k !== 'i' || !Array.isArray(m.v) || !Number.isInteger(m.s) || m.v.length > 400 || !m.v.every(ok)) return;
    this.acked = Math.max(this.acked, Math.min(m.ack | 0, this.mine.length - 1)); if (m.f >= (this.seenF || 0)) { this.seenF = m.f; this.adv = this.f - m.f; this.theirAdv = +m.a || 0; this.lead += ((this.adv - this.theirAdv) / 2 - this.lead) * .08;
      const t = this.now(); this.echo = [m.t, t]; if (Number.isFinite(m.e)) { const r = Math.max(0, Math.min(2000, t - m.e - (+m.h || 0))); if (!this.rtt) this.rtt = r; this.shaky += (Math.abs(r - this.rtt) - this.shaky) * .05; this.rtt += (r - this.rtt) * .05; } }
    if (m.s > this.last + 1) return; m.v.forEach((v, i) => { const f = m.s + i; if (f <= this.last) return; this.theirs[f] = v; this.last = f; if (f < this.f && JSON.stringify(this.used[f]) !== JSON.stringify(v)) this.back = Math.min(this.back, f); });
  }
  result() { if (this.back < Infinity) return -1; const f = this.last + 1, s = f >= this.f ? this.g : this.states.get(f); return s && s.over >= 0 ? s.over : -1; } // the winner, once both players' real presses are in
}
const same = (a, b) => { const c = o => JSON.stringify(o, (k, v) => ['px', 'py', 'trailT', 'ev', 'spin'].includes(k) ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v); return c(a) === c(b); };
const api = { Session, DELAY };
if (typeof module !== 'undefined') module.exports = api; else root.Net = api;
})(this);
