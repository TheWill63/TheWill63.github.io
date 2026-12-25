// Online play. Both phones run the whole match and only send each other button presses. Each one guesses what the other
// player is doing, and when the real presses arrive and the guess was wrong, it rewinds and replays the last few frames.
// Player 1's phone is the referee: twice a second it sends the exact state, so the two can never drift apart.
(function (root) {
const DELAY = 2, AHEAD = 14, KEEP = 150;
const BITS = ['l', 'r', 'jump', 'aim', 'jumpP', 'dashP', 'grabP'], HELD = 15;
const enc = k => { let b = 0; BITS.forEach((n, i) => { if (k[n]) b |= 1 << i; }); const t = k.thr; return [b, t ? [t.spin || 0, t.x === undefined ? null : +t.x.toFixed(3), t.x === undefined ? null : +t.y.toFixed(3)] : 0]; };
const dec = v => { const k = {}; BITS.forEach((n, i) => { k[n] = !!(v[0] >> i & 1); }); k.thr = v[1] ? v[1][1] === null ? { spin: v[1][0] } : { spin: v[1][0], x: v[1][1], y: v[1][2] } : null; return k; };
const ok = v => Array.isArray(v) && Number.isInteger(v[0]) && (v[1] === 0 || Array.isArray(v[1]) && [-1, 0, 1].includes(v[1][0]) && [1, 2].every(i => v[1][i] === null || Number.isFinite(v[1][i])));
class Session {
  constructor(o) { Object.assign(this, { core: o.core, g: o.g, me: o.me, send: o.send, byId: o.byId, round: o.round || 0 }); this.f = 0; this.mine = []; this.theirs = []; this.used = []; this.states = new Map(); this.last = DELAY - 1; this.acked = DELAY - 1; this.back = Infinity; this.adv = 0; this.theirAdv = 0; this.wait = 0; this.stalled = 0; this.sent = 0; this.pending = null; this.rewinds = 0; this.fixes = 0; for (let i = 0; i < DELAY; i++) this.mine[i] = this.theirs[i] = [0, 0]; }
  guess(f) { return this.theirs[f] || [(this.theirs[this.last] || [0])[0] & HELD, 0]; }
  sim(f, out, old) { const t = this.guess(f); this.used[f] = t; this.states.set(f, this.core.copy(this.g)); const a = dec(this.mine[f]), b = dec(t); this.core.step(this.g, this.me ? b : a, this.me ? a : b); for (const e of this.g.ev) out.push(Object.assign({ at: f, old }, e)); }
  // One 60th of a second. Returns null when it has to wait for the other player (keep the presses and try again).
  tick(k) {
    const out = []; this.settle(out);
    if (this.f - this.last > AHEAD) { this.stalled++; if (this.stalled % 6 === 0) this.push(); return out.length ? { ev: out, waited: true } : null; }
    this.stalled = 0; if (this.wait > 0) this.wait--; else if ((this.adv - this.theirAdv) / 2 > 1) { this.wait = 10; this.push(); return out.length ? { ev: out, waited: true } : null; }
    this.mine[this.f + DELAY] = enc(k); this.sim(this.f, out, false); this.f++; this.push(); this.states.delete(this.f - KEEP); this.referee(); return { ev: out };
  }
  settle(out) {
    if (this.pending && this.pending.f <= this.f && this.last >= this.pending.f - 1) { const p = this.pending, s = this.states.get(p.f) || (p.f === this.f ? this.g : null); this.pending = null; if (s && this.back >= p.f && !same(this.core.pack(s), p.s)) { this.states.set(p.f, this.core.unpack(p.s, this.byId)); this.back = p.f; this.fixes++; if (p.f === this.f) this.g = this.core.copy(this.states.get(p.f)); } }
    if (this.back < this.f) { this.rewinds++; const to = this.f, s = this.states.get(this.back); if (s) { this.g = this.core.copy(s); for (let f = this.back; f < to; f++) this.sim(f, out, true); } } this.back = Infinity;
  }
  referee() { if (this.me) return; const f = Math.floor((this.last + 1) / 30) * 30; if (f > this.sent && f < this.f && this.back === Infinity && this.states.has(f)) { this.sent = f; this.send({ k: 's', n: this.round, f, s: this.core.pack(this.states.get(f)) }); } }
  push() { const s = this.acked + 1; this.send({ k: 'i', n: this.round, s, v: this.mine.slice(s), f: this.f, a: this.adv, ack: this.last }); }
  get(m) {
    if (m.n !== this.round) return;
    if (m.k === 's') { if (this.me && Number.isInteger(m.f) && m.s && (!this.pending || m.f > this.pending.f)) this.pending = m; return; }
    if (m.k !== 'i' || !Array.isArray(m.v) || !Number.isInteger(m.s) || m.v.length > 400 || !m.v.every(ok)) return;
    this.acked = Math.max(this.acked, Math.min(m.ack | 0, this.f + DELAY)); if (m.f >= (this.seenF || 0)) { this.seenF = m.f; this.adv = this.f - m.f; this.theirAdv = +m.a || 0; }
    if (m.s > this.last + 1) return; m.v.forEach((v, i) => { const f = m.s + i; if (f <= this.last) return; this.theirs[f] = v; this.last = f; if (f < this.f && JSON.stringify(this.used[f]) !== JSON.stringify(v)) this.back = Math.min(this.back, f); });
  }
  result() { if (this.back < Infinity) return -1; const f = this.last + 1, s = f >= this.f ? this.g : this.states.get(f); return s && s.over >= 0 ? s.over : -1; } // the winner, once both players' real presses are in
}
const same = (a, b) => { const c = o => JSON.stringify(o, (k, v) => ['px', 'py', 'trailT', 'ev', 'spin'].includes(k) ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v); return c(a) === c(b); };
const api = { Session, DELAY };
if (typeof module !== 'undefined') module.exports = api; else root.Net = api;
})(this);
