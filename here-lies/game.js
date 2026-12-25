{
'use strict';
const C = window.Core, { T, GY, N } = C, DAYS = window.DAYS, $ = id => document.getElementById(id);
const URL_ = /github\.io$/.test(location.hostname) ? location.origin + location.pathname : 'https://thewill63.github.io/here-lies/';
const PRACTICE = 5; // the last levels in days.js are kept for practice
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LIVES = Infinity; // deaths allowed on the daily level. 1 makes it one life a day
const KINDS = ['pit', 'spike', 'top', 'roll', 'arrow', 'flail', 'crush', 'left', 'gate'];
const WORDS = { pit: 'It was just a hole', spike: 'Spikes. Of course', top: 'Jumped too high', roll: 'Rolled by a barrel', arrow: 'Arrow to the face', flail: 'Bad swing timing', crush: 'Felt flat', left: 'I walked away', gate: 'Worth it' };

// ---------- saved on this device ----------
const mem = {};
const save = (k, v) => { mem[k] = v; try { localStorage.setItem('herelies-' + k, JSON.stringify(v)); } catch (e) {} };
const load = k => { if (k in mem) return mem[k]; try { return JSON.parse(localStorage.getItem('herelies-' + k)); } catch (e) { return null; } };
const now = new Date(), day = Math.max(1, Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(2026, 11, 24)) / 864e5) + 1);
const DATA = DAYS[(day - 1) % (DAYS.length - PRACTICE)];

// ---------- words are public, so keep them clean ----------
const BAD = /fuck|shit|cunt|nigg|fagg|^fags?$|retard|^rap(e|ed|ist)|bitch|whore|^slut|^kys$|nazi|hitler|penis|^dick|^cocks?$|pussy|asshole/;
const leet = { '@': 'a', 4: 'a', 1: 'i', '!': 'i', 3: 'e', 0: 'o', $: 's', 5: 's' };
function rude(s) { // word by word, so "this hit me" is fine; letters spaced out one by one are joined first
  const w = String(s).toLowerCase().replace(/[@41!30$5]/g, c => leet[c]).replace(/'/g, '').split(/[^a-z]+/).filter(Boolean); return w.some(x => BAD.test(x)) || (w.length > 2 && w.every(x => x.length === 1) && BAD.test(w.join('')));
}
const clean = (s, n) => { s = String(s == null ? '' : s).replace(/[^\x20-\x7e]/g, '').trim().slice(0, n); return rude(s) ? 'Censored' : s; };

// ---------- graves: robots, this device, friends' links, and the shared list ----------
let L = null, graves = [], shared = new Map(), live = null, mode = 'title', practice = 0, race = false, run = null;
const robots = DATA.g.filter((g, i) => i % 2 === 0).slice(0, 5).map((g, i) => ({ id: 'r' + i, n: 'Robot ' + (i + 1), x: g[0], c: g[1], w: WORDS[g[1]], bot: 1 }));
const whole = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const tidy = (id, g) => ({ id: String(id), n: clean(g.n, 12) || 'Nobody', w: clean(g.w, 32), x: Math.max(40, Math.min(9999, Number(g.x) || 40)), c: KINDS.includes(g.c) ? g.c : 'pit', win: !!g.win, me: !!g.me, d: Math.max(0, Math.min(9999, Math.floor(Number(g.d) || 0))), k: Math.max(0, Math.min(999, Math.floor(Number(g.k) || 0))), hide: !!g.win && !(Number(g.d) > 0), b: whole(g.b, 1e6), q: whole(g.q, 3), gp: /^[0-9a-z]{20,20000}$/.test(g.gp) ? g.gp : '' });
function gather() {
  const mine = run && !run.done && !race ? run.xs.slice(-6).map((x, i) => ({ id: 'm' + i, n: 'You', w: '', x, me: 1, temp: 1 })) : [];
  if (practice) { graves = mine; place(); return; }
  const m = new Map(); for (const g of load('friends3-' + day) || []) m.set(g.id, tidy(g.id, g));
  for (const [id, g] of shared) m.set(id, g);
  const r = load('run3-' + day); if (r && r.done) m.set(r.id, Object.assign(tidy(r.id, r), { me: true }));
  graves = robots.concat([...m.values()], mine); place();
}
function place() { // stand each stone on real ground, never over a pit
  if (!L) return; const gs = L.solids.filter(s => s.ground);
  for (const g of graves) {
    let h = 0; for (const c of g.id) h = h * 31 + c.charCodeAt(0) >>> 0; g.h = h; let x = g.x + (h % 9) - 4, best = 1e9, bx = x;
    for (const s of gs) { const q = Math.max(s.x + 2, Math.min(s.x + s.w - 15, x)), d = Math.abs(q - x); if (d < best) { best = d; bx = q; } }
    g.gx = bx; g.gy = GY; for (const s of L.solids) if (!s.ground && bx + 6 > s.x && bx + 6 < s.x + s.w && s.y < g.gy) g.gy = s.y;
  }
  $('track').querySelectorAll('i').forEach(e => e.remove());
  for (const g of graves) if (!g.hide) { const i = document.createElement('i'); i.className = g.me ? 'me' : g.bot ? '' : 'hu'; i.style.left = pos(g.x) + '%'; $('track').append(i); }
}
const pos = x => Math.max(0, Math.min(99, (x - 40) / (L.finish - 40) * 100));
const HARD = ['easy', 'an easy one', 'a tough one', 'a brutal one'];
const people = () => graves.filter(g => !g.bot && !g.temp);
const plural = n => n + (n === 1 ? ' death' : ' deaths');
function counts() {
  const p = people(), win = p.filter(g => g.win).length;
  $('count').textContent = p.length ? `Day ${day}, ${HARD[DATA.l]}. ${win} of ${p.length} players finished so far.` : `Day ${day}, ${HARD[DATA.l]}. Nobody has finished it yet.`;
  const k = load('streak'); $('streak').textContent = k && k.n > 1 && k.last >= day - 1 ? `You're on a ${k.n} day streak.` : '';
  if (mode === 'over') result();
}

// A result message carries its own grave, so a friend can add it without an account
function encode(r) { const s = [day, Math.round(r.x), KINDS.indexOf(r.c), r.win ? 1 : 0, r.n, r.w, r.id.slice(0, 6), r.d, r.k, r.b || 0, r.q || 0].join('\t'); let b = 1n; for (const c of s) b = b * 128n + BigInt(c.charCodeAt(0)); return 'grave-' + b.toString(36); }
function decode(t) {
  const m = /grave-([0-9a-z]{8,200})/.exec(t || ''); if (!m) return null;
  let b = 0n, s = ''; for (const c of m[1]) b = b * 36n + BigInt(parseInt(c, 36)); while (b > 1n) { s = String.fromCharCode(Number(b % 128n)) + s; b /= 128n; }
  const p = s.split('\t'); return p.length === 11 && +p[0] > 0 ? { day: +p[0], x: +p[1], c: KINDS[+p[2]], win: p[3] === '1', n: p[4], w: p[5], id: 'f' + p[6].replace(/\W/g, ''), d: +p[7], k: +p[8], b: +p[9], q: +p[10] } : null;
}
function addFriend(t) {
  const g = decode(t); if (!g) return 'No grave found in that message.';
  if (g.day !== day) return `That grave is from day ${g.day}. Today is day ${day}.`;
  const mine = load('run3-' + day); if (mine && mine.id && 'f' + mine.id.slice(0, 6) === g.id) return 'That one is yours.';
  const a = (load('friends3-' + day) || []).filter(q => q.id !== g.id), q = tidy(g.id, g); a.push(q); save('friends3-' + day, a); gather(); counts();
  return q.win ? `${q.n} finished with ${plural(q.d)}.` : `${q.n} is buried here now.`;
}
let noteT; const note = s => { $('note').textContent = s; clearTimeout(noteT); noteT = setTimeout(() => $('note').textContent = '', 3200); };
function fromHash() { if (/grave-/.test(location.hash)) { const s = addFriend(location.hash); note(s); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } }

let chain = Promise.resolve();
const col = () => live.collection(`graves/v3d${day}/stones`);
function push(r) { if (!live) return; chain = chain.then(() => col().doc(r.id).set({ n: r.n, w: r.w, x: Math.round(r.x), c: r.c, win: !!r.win, d: r.d, k: r.k, b: r.b || 0, q: r.q || 0, gp: r.gp || '' })).then(() => { r.sent = 1; save('run3-' + day, r); liveText(true); }).catch(() => liveText(false)); }
const liveText = ok => $('live').textContent = ok ? 'Your grave is up for everyone who plays here.' : 'Your grave is only on this device for now. Your result message carries it, so friends who open it will see your stone.';
async function connect() {
  liveText(false); try { live = window.claude && await window.claude.use('db'); } catch (e) {} if (!live) return;
  col().limit(1000).onSnapshot(s => { shared = new Map(s.docs.map(d => [d.id, tidy(d.id, d.data() || {})])); if (!practice) gather(); counts(); }, () => {});
  const r = load('run3-' + day); if (r && r.done) r.sent ? liveText(true) : push(r);
}

// ---------- sound ----------
let ac, muted = !!load('muted');
function beep(f, f2, d, type, v) { if (muted || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} };
const muteText = () => $('mute').textContent = muted ? 'Sound off' : 'Sound on';
$('mute').onclick = e => { muted = !muted; save('muted', muted); muteText(); e.target.blur(); }; muteText();

// ---------- input ----------
const key = { l: 0, r: 0, j: 0 }; let paused = false;
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || mode !== 'play' || e.target.tagName === 'INPUT') return; e.preventDefault(); key[k] = 1; paused = false; });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) key[k] = 0; });
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !document.body.classList.contains('touch')) { document.body.classList.add('touch'); size(); } if (mode === 'play') paused = false; });
const touches = new Map();
function pads() {
  key.l = key.r = key.j = 0; const d = $('dirs').getBoundingClientRect();
  for (const t of touches.values()) if (t.j) key.j = 1; else if (t.x < d.left + d.width / 2) key.l = 1; else key.r = 1;
  $('bl').className = key.l ? 'on' : ''; $('br').className = key.r ? 'on' : ''; $('jump').className = key.j ? 'on' : '';
}
for (const id of ['dirs', 'jump']) {
  const el = $(id), up = e => { touches.delete(e.pointerId); pads(); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} touches.set(e.pointerId, { x: e.clientX, j: id === 'jump' }); pads(); });
  el.addEventListener('pointermove', e => { const t = touches.get(e.pointerId); if (t) { t.x = e.clientX; pads(); } });
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}
$('pad').addEventListener('touchstart', e => e.preventDefault(), { passive: false }); addEventListener('contextmenu', e => { if (mode === 'play') e.preventDefault(); });
const rest = () => { if (mode === 'play') { paused = true; touches.clear(); pads(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); }); addEventListener('blur', rest);

// ---------- screen ----------
const cv = $('cv'), c = cv.getContext('2d'); let W = 216, H = 288, K = 3, cam = 0, camY = 0;
function size() {
  const r = $('stage').getBoundingClientRect(); if (!r.width || !r.height) return; const a = r.width / r.height;
  W = Math.round(Math.max(216, Math.min(420, 236 * a))); H = Math.round(W / a); K = Math.max(1, Math.round(r.width * (devicePixelRatio || 1) / W));
  cv.width = W * K; cv.height = H * K; camY = (H < 200 ? 236 : 276) - H; if (mode === 'title') camY = GY + 14 - Math.round(($('title').querySelector('.foot').getBoundingClientRect().top - r.top) * W / r.width); c.imageSmoothingEnabled = false;
}
const ro = new ResizeObserver(size); ro.observe($('stage'));

// ---------- drawing ----------
// All art lives in art.png, one sheet. name: [x, y, w, h] on the sheet. tools/art.py draws the labelled guide.
const ART = { stand: [0, 0, 16, 16], run1: [16, 0, 16, 16], run2: [32, 0, 16, 16], run3: [48, 0, 16, 16], run4: [64, 0, 16, 16], jump: [80, 0, 16, 16],
  top: [0, 16, 16, 16], top2: [16, 16, 16, 16], dirt: [32, 16, 16, 16], dirt2: [48, 16, 16, 16], bow: [64, 16, 16, 16], coin: [80, 16, 16, 16], weak: [96, 16, 16, 16], block: [112, 16, 16, 16], chain: [128, 16, 16, 16],
  spikes: [0, 32, 16, 16], topspikes: [16, 32, 16, 16], arrow: [32, 32, 16, 16], barrel1: [48, 32, 16, 16], barrel2: [64, 32, 16, 16], spring: [80, 32, 32, 16], springup: [112, 32, 32, 16],
  ball: [0, 48, 32, 32], stoneA: [32, 48, 16, 24], stoneB: [48, 48, 16, 24], mine: [64, 48, 16, 24], robot: [80, 48, 16, 24], raft: [96, 48, 48, 16], head: [144, 48, 32, 32], pole: [96, 80, 32, 16],
  exit: [0, 80, 32, 48], flag0: [32, 80, 32, 48], flag1: [64, 80, 32, 48], far: [0, 128, 256, 96], near: [0, 224, 256, 64] };
let sheet = null;
function useArt(src, ok, bad) { const m = new Image(); m.onload = () => { if (m.width !== 256 || m.height !== 288) return bad && bad(`That picture is ${m.width} by ${m.height}. The sheet has to stay 256 by 288.`); sheet = m; if (ok) ok(); }; m.onerror = () => bad && bad('That file is not a picture I can open.'); m.src = src; }
const A = (n, x, y, w, h) => { const a = ART[n]; if (!sheet) return; w = Math.min(a[2], w || a[2]); h = Math.min(a[3], h || a[3]); if (w > 0 && h > 0) c.drawImage(sheet, a[0], a[1], w, h, Math.round(x), Math.round(y), w, h); };
const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
const rnd = n => { n = Math.imul(n ^ 0x5bd1e995, 0x2c1b3c6d); n ^= n >>> 15; return ((Math.imul(n, 0x297a2d39) >>> 0) % 1000) / 1000; };
function sky(t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f8fe0'); g.addColorStop(.6, '#8fcdf2'); g.addColorStop(1, '#dff1ee'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const mx = Math.round(W * .8), my = Math.round(H * (H > W ? .3 : .28)); c.fillStyle = '#ffe58a'; for (let y = -15; y <= 15; y++) { const w = Math.floor(Math.sqrt(225 - y * y)); c.fillRect(mx - w, my + y, w * 2, 1); }
  for (let i = 0; i < 6; i++) { const span = W + 120, x = ((rnd(i) * span + (calm ? 0 : t * .04) - cam * .07) % span + span) % span - 70, y = H * (.1 + rnd(i + 40) * .36), w = 30 + rnd(i + 80) * 26; R(x, y, w, 7, '#ffffff'); R(x + 7, y - 5, w * .5, 5, '#ffffff'); R(x + w * .45, y - 3, w * .35, 3, '#ffffff'); R(x + 3, y + 6, w - 3, 2, '#cfe6f5'); }
  const base = GY - camY; for (const [n, s, up] of [['far', .15, 106], ['near', .45, 60]]) for (let x = -(((cam * s) % 256 + 256) % 256); x < W; x += 256) A(n, x, base - up);
  R(0, base + 4, W, 200, '#3f7f58');
}
function soil(x, y, w, h) { // tiles stay lined up with the world, so ground pieces join cleanly
  x = Math.round(x); for (let i = Math.max(0, Math.floor(-x / 16)); i * 16 < w && x + i * 16 < W; i++) { const q = Math.round(x + cam) + i * 16, px = x + i * 16, pw = Math.min(16, w - i * 16); A(rnd(q) > .8 ? 'top2' : 'top', px, y, pw); for (let k = 16; k < h; k += 16) A(rnd(q * 7 + k) > .85 ? 'dirt2' : 'dirt', px, y + k, pw, h - k); }
  R(x, y + 3, 1, h - 3, '#4a2f28'); R(x + w - 1, y + 3, 1, h - 3, '#4a2f28');
}
const row = (n, x, y, w) => { for (let i = 0; i < w; i += 16) A(n, x + i, y, w - i); };
const stone = (x, y, g) => A(g.me ? 'mine' : g.bot ? 'robot' : g.h % 3 === 1 ? 'stoneB' : 'stoneA', Math.round(x) - 1, y - 23);
function thing(n, i, S) {
  const e = S.e, b = C.box(n, e, i, S.t), x = Math.round(b.x - cam), y = Math.round(b.y - camY), w = b.w, h = b.h, s = e[i];
  if (n.k === 'flail') { const cx = n.cx - cam, cy = n.cy - camY; if (cx < -60 || cx > W + 60) return; for (let k = 0; k < 4; k++) A('chain', cx + (x + 6 - cx) * k / 4 - 8, cy + (y + 6 - cy) * k / 4 - 8); A('ball', x + 6 - 16, y + 6 - 16); return; }
  if (x > W + 80 || x + w < -80) return;
  switch (n.k) {
    case 'fall': if (s < 2 || e[i + 3] < 130) row('weak', x + (s === 1 && !calm ? (S.t % 4 < 2 ? 1 : -1) : 0), y, w); break;
    case 'plat': A('raft', x - 4, y); break;
    case 'spike': row('spikes', x, y - 5, w); break;
    case 'top': R(x + 6, y - 200, 2, 194, '#4f321f'); R(x + w - 8, y - 200, 2, 194, '#4f321f'); row('block', x, y - 16, w); row('topspikes', x, y, w); break;
    case 'roll': A((x + cam) % 24 < 12 ? 'barrel1' : 'barrel2', x - 1, y - 1); break;
    case 'arrow': if (b.kill) A('arrow', x, y - 6); break;
    case 'coin': if (!s) A('coin', x - 3, y - 3 + (calm ? 0 : S.t % 60 < 30 ? 0 : 1)); break;
    case 'spring': A(s ? 'springup' : 'spring', x, y - 10); break;
    case 'crush': for (let k = h - 40; k > -80; k -= 16) A('pole', x - 6, y + k); A('head', x - 6, y + h - 32); R(x, GY - camY, w, 2, '#2f6b35'); break;
    case 'gate': A('exit', x - 4, y - 14); break;
  }
}
function rail(n) { if (n.k !== 'plat') return; const x = n.x + n.w / 2 - cam, y = n.y + 5 - camY, d = Math.abs(n.rx + n.ry); if (x > W + 20 || x + n.rx < -20) return; for (let k = 0; k <= d; k += 8) R(x + (n.rx ? k : 0), y - (n.ry ? k : 0), 2, 2, '#ffffff'); }
const FONT = '600 8px "Pixelify Sans",system-ui,sans-serif';
function label(x, y, lines, bg, fg) { lines = lines.map(l => l.replace(/f(?=[fil])/g, 'f\u200c')); c.font = FONT; const w = Math.ceil(Math.max(...lines.map(l => c.measureText(l).width))) + 10, h = lines.length * 10 + 5; x = Math.round(Math.max(3, Math.min(W - w - 3, x - w / 2))); R(x, y - h, w, h, bg); c.fillStyle = fg; c.textBaseline = 'top'; lines.forEach((l, i) => c.fillText(l, x + 5, y - h + 3 + i * 10)); }
let parts = [], shake = 0;
const puff = (x, y, n, cols) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 3.4, vy: -Math.random() * 3.4, t: 26 + Math.random() * 22, c: cols[i % cols.length] }); };
function draw(S) {
  c.setTransform(K, 0, 0, K, 0, 0); sky(S.t); const sh = shake > 0 && !calm ? Math.round((Math.random() - .5) * shake) : 0; if (sh) c.translate(sh, 0);
  if (mode === 'title') { // plain ground: the title never gives the level away
    soil(-600 - cam, GY - camY, 1600, 320); graves.slice(0, 7).forEach((g, i) => stone(20 + i * 47 + g.h % 17 - cam * .999, GY - camY, g));
    A('stand', W * .2, GY - camY - 16); return;
  }
  for (const p of L.pits) { const x = Math.round(p[0] - cam); if (x < W && p[1] > cam) { R(x, GY - camY + 4, p[1] - p[0], 200, '#2a1b26'); R(x, GY - camY + 4, p[1] - p[0], 5, '#3a2630'); } }
  for (const s of L.solids) { const x = Math.round(s.x - cam); if (x > W || x + s.w < 0) continue; if (s.ground) { const q = s.x ? 0 : 400; soil(x - q, GY - camY, s.w + q, 160); } else for (let k = 0; k < s.h && k < 176; k += 16) row('block', x, s.y - camY + k, s.w); }
  for (const b of L.bows || []) A('bow', b - cam, GY - 16 - camY);
  L.flags.forEach((f, i) => A(S.cp > i ? 'flag1' : 'flag0', f - cam - 6, GY - 48 - camY)); L.ents.forEach(rail);
  let near = null, nd = 34; const fx = mode === 'walk' ? cam + W / 2 : S.x + 16;
  for (const g of graves) if (!g.hide && g.gx > cam - 20 && g.gx < cam + W + 20) { stone(g.gx - cam, g.gy - camY, g); const d = Math.abs(g.gx + 7 - fx) - (g.bot ? 0 : 6); if (d < nd) { nd = d; near = g; } }
  L.ents.forEach((n, i) => thing(n, i * N, S));
  if (mode === 'play' && !S.dead && !S.win) { const f = !S.g ? 'jump' : Math.abs(S.vx) > .3 ? 'run' + ((Math.floor(S.x / 7) & 3) + 1) : 'stand'; c.save(); c.translate(Math.round(S.x + 4 - cam), Math.round(S.y - 2 - camY)); if (S.face < 0) c.scale(-1, 1); A(f, -8, 0); c.restore(); }
  if (race && mode === 'play' && ghost) { const k = Math.floor(run.f / 3) * 5, g = ghost.gp.substr(k, 5); if (g.length === 5) { const gx = parseInt(g.slice(0, 3), 36), gy = parseInt(g.slice(3), 36) - 100, nx = parseInt(ghost.gp.substr(k + 5, 3) || g.slice(0, 3), 36); c.save(); c.globalAlpha = .5; c.translate(gx + 4 - Math.round(cam), gy - 2 - camY); if (nx < gx) c.scale(-1, 1); A(nx === gx ? 'stand' : 'run' + ((Math.floor(gx / 7) & 3) + 1), -8, 0); c.restore(); if (Math.abs(gx - S.x) > 24) label(gx + 4 - cam, gy - 8 - camY, [ghost.me ? 'Your best' : ghost.n], '#33498a', '#fff6dc'); } }
  if (mode === 'play' && !race && L.coins) for (let i = 0; i < 3; i++) { c.globalAlpha = S.got >> i & 1 ? 1 : .3; A('coin', 5 + i * 14, 30 * W / cv.clientWidth + 14); c.globalAlpha = 1; }
  for (const p of parts) R(p.x - cam, p.y - camY, 2, 2, p.c);
  if (near && !race && mode !== 'over' && !near.temp) { const top = near.gy - camY - (mode === 'walk' ? 26 : 62); label(near.gx + 7 - cam, top, [near.k > 1 ? `${near.n} died here ${near.k} times` : near.n].concat(near.w ? [near.w] : []), near.bot ? '#33498a' : '#fff6dc', near.bot ? '#fff6dc' : '#1b1e36'); }
  if (paused && mode === 'play') { R(0, 0, W, H, '#1b1e36aa'); label(W / 2, H / 2, ['Paused. Press anything to go on.'], '#fff6dc', '#1b1e36'); }
}

// ---------- game flow ----------
let S, acc = 0, lastT = 0, after = 0;
const aim = () => Math.min(L.w - W, S.x - W * (W > H ? .36 : .25));
const show = m => { mode = m; document.body.classList.toggle('play', m === 'play'); $('title').hidden = m !== 'title'; $('over').hidden = m !== 'over'; $('walk').hidden = m !== 'walk'; $('hud').hidden = m !== 'play'; $('fill').style.width = 0; size(); };
// run is today's attempt: d deaths, xs where, cp last flag, f frames played, p best percent
const keep = () => { run.cp = S.cp; run.p = Math.max(run.p, C.progress(L, S)); if (!practice && !race) save('run3-' + day, run); };
const secs = f => f < 3600 ? (f / 60).toFixed(2) + 's' : Math.floor(f / 3600) + 'm ' + (f % 3600 / 60).toFixed(1) + 's';
const hud = () => $('pct').textContent = race ? secs(run.f) : plural(run.d);
const fresh = () => ({ id: newId(), d: 0, xs: [], cp: 0, f: 0, p: 0, got: 0, c: 'left', n: '', w: '' });
let path = null, ghost = null; // path: where the knight was, 20 times a second, 5 characters each
const mark = () => { if (path && run.f % 3 === 0) { path += Math.max(0, Math.round(S.x)).toString(36).padStart(3, '0') + Math.max(0, Math.min(1295, Math.round(S.y) + 100)).toString(36).padStart(2, '0'); if (path.length > 19000) path = null; } };
const newPath = () => { path = ''; const x = Math.round(S.x).toString(36).padStart(3, '0'); path += x + (Math.round(S.y) + 100).toString(36).padStart(2, '0'); };
function open_(p) { practice = p; race = false; const q = p ? DAYS[DAYS.length - p] : DATA; L = C.build(q.s, q.l, q.q); run = (!p && load('run3-' + day)) || fresh(); S = C.start(L, run.cp); parts = []; after = 0; cam = 0; gather(); }
function begin(p) { wake(); if (p !== practice || p) open_(p); if (!p && run.done) return finish(); spawn(); play(); }
function play() { if (run.f) path = null; else newPath(); acc = 0; paused = false; touches.clear(); key.l = key.r = key.j = 0; keep(); if (document.activeElement) document.activeElement.blur(); $('again').hidden = !race; $('mute').hidden = race; show('play'); hud(); cam = aim(); }
const fastest = () => people().filter(g => g.win && g.b && g.gp).sort((a, b) => a.b - b.b)[0] || null;
function startRace() { wake(); if (!race) { open_(0); ghost = fastest(); } race = true; run = Object.assign(fresh(), { got: 7 }); spawn(); play(); }
function spawn() { S = C.start(L, run.cp); S.got = run.got; L.coins.forEach((q, i) => { if (run.got >> i & 1) S.e[L.ents.indexOf(q) * N] = 1; }); parts = []; after = 0; gather(); cam = aim(); }
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
function tick() {
  if (after) { after--; parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .16; p.t--; }); parts = parts.filter(p => p.t > 0); shake *= .88; if (after === 1) ended(); return; }
  const g = S.g, vy = S.vy, cp = S.cp; run.f++; C.step(L, S, key.r - key.l, key.j); mark(); if (race && run.f % 6 === 0) hud();
  if (S.got !== run.got) { run.got = S.got; keep(); beep(880, 1320, .14); puff(S.x + 4, S.y + 4, 10, ['#f3c64b', '#fff6dc']); }
  if (S.g && Math.abs(S.vx) > 1.5 && S.t % 14 === 0) puff(S.x + 4, S.y + 13, 1, ['#d9c9a3']);
  if (g && !S.g && S.vy < -3) beep(260, 520, .12); if (S.sp && vy >= 0) beep(200, 900, .3); if (!g && S.g && vy > 2) { beep(120, 70, .07, 'triangle', .08); puff(S.x + 4, S.y + 13, 4, ['#86c95a', '#4f9a48']); }
  if (S.cp > cp) { beep(520, 780, .16); note(S.cp === 1 ? 'Checkpoint' : 'Last checkpoint'); if (!run.done) keep(); }
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .16; p.t--; }); parts = parts.filter(p => p.t > 0);
  cam += (aim() - cam) * .16;
  if (S.t % 10 === 0) $('fill').style.width = pos(S.x) + '%';
  if (S.t % 120 === 0) keep();
  if (S.dead) { run.d++; run.xs.push(Math.round(S.x)); run.c = S.dead; run.p = Math.max(run.p, C.progress(L, S)); keep(); hud(); shake = 6; after = 22; beep(420, 40, .5, 'sawtooth', .08); puff(S.x + 4, Math.min(S.y + 6, GY + 40), 26, ['#e0483a', '#fff6dc', '#8b95ad']); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
  if (S.win) { after = 50; [0, 120, 240, 380].forEach((d, i) => setTimeout(() => beep([392, 494, 587, 784][i], [392, 494, 587, 784][i], .2), d)); puff(S.x + 10, S.y, 24, ['#fff6dc', '#86c95a']); }
}
function ended() {
  after = 0;
  if (S.dead && (practice || run.d < LIVES)) return spawn();
  if (practice) { const n = practice % PRACTICE + 1; note(`Finished with ${plural(run.d)}. Next practice level.`); open_(n); spawn(); newPath(); hud(); return; }
  if (race) return raced();
  close_(!!S.win);
}
function raced() { const f = run.f, p = path; open_(0); const r = run, best = !r.b || f < r.b, beat = ghost && !ghost.me && f < ghost.b; if (best) { r.b = f; r.gp = p || ''; save('run3-' + day, r); push(r); gather(); } finish(); note(beat ? `${secs(f)}. You beat ${ghost.n}!` : best ? `${secs(f)}. New best.` : `${secs(f)}. Your best is ${secs(r.b)}.`); }
function close_(win) { // the stone goes where you died most
  let k = 0, x = Math.round(S.x); for (const a of run.xs) { const n = run.xs.filter(b => Math.abs(a - b) < 20).length; if (n > k) { k = n; x = a; } }
  Object.assign(run, { x, k, win, p: win ? 100 : run.p, c: win ? 'gate' : run.c, t: Math.round(run.f / 60), b: win ? run.f : 0, gp: win && path ? path : '', q: [0, 1, 2].filter(i => run.got >> i & 1).length, done: 1, n: load('name') || 'Nobody', w: WORDS[win ? 'gate' : run.c] }); save('run3-' + day, run); try { localStorage.setItem('daily-done-here-lies', [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(v => String(v).padStart(2, '0')).join('-')); } catch (e) {}
  if (win) { const k = load('streak'); if (!k || k.last !== day) save('streak', { last: day, n: k && k.last === day - 1 ? k.n + 1 : 1 }); } push(run); gather(); finish();
}
function finish() {
  if (practice) open_(0); const r = run; show('over'); const ask = !r.carved; $('carve').hidden = !ask; $('done').hidden = ask; $('over').scrollTop = 0;
  if (ask) { $('ch').textContent = r.win ? 'You made it' : 'Here lies'; $('lwl').textContent = r.win ? 'Words for the rest' : 'Last words'; $('nm').value = load('name') || ''; $('lw').value = ''; $('lw').placeholder = r.w; } else result();
}
$('carve').onsubmit = e => { e.preventDefault(); if (rude($('nm').value) || rude($('lw').value)) return note('Everyone sees this, so keep it clean.'); const r = run; r.n = clean($('nm').value, 12) || 'Nobody'; r.w = clean($('lw').value, 32) || r.w; r.carved = 1; save('name', r.n); save('run3-' + day, r); document.activeElement.blur(); beep(180, 90, .15, 'triangle', .1); push(r); gather(); finish(); counts(); };
const clock = t => t < 60 ? t + 's' : Math.floor(t / 60) + 'm ' + t % 60 + 's';
function result() {
  const r = run; if (!r || !r.carved) return; $('dh').textContent = r.win ? 'Made it out' : 'Here lies'; $('dn').textContent = r.n; $('dp').textContent = r.win ? `Day ${day}: ${plural(r.d)}, ${r.q} of 3 coins, ${clock(r.t)}` : `Reached ${r.p}% on day ${day} with ${plural(r.d)}`; $('dw').textContent = '"' + r.w + '"';
  const f = fastest(); $('race').textContent = f && !f.me ? `Race ${f.n}'s ghost` : 'Race my best run'; $('race').hidden = !r.win; board(r);
  $('strip').replaceChildren(...graves.filter(g => !g.hide).map(g => { const i = document.createElement('i'); i.className = g.me ? 'me' : g.bot ? '' : 'hu'; i.style.left = pos(g.x) + '%'; return i; }));
  const p = people(), win = p.filter(g => g.win).length; $('stat').textContent = p.length < 2 ? 'Stones mark where each player died most. Red is you, grey ones are robots.' : `${win} of ${p.length} players finished today. Stones mark where each died most. Red is you, grey ones are robots.`;
}
function board(r) { // fewest deaths first, then fastest run; your row always shows
  const p = people().sort((a, b) => b.win - a.win || a.d - b.d || (a.b || 1e9) - (b.b || 1e9)), me = p.findIndex(g => g.me), top = p.slice(0, 5); if (me > 4) top.push(p[me]);
  $('board').hidden = !top.length; $('rows').replaceChildren(...top.map(g => { const t = document.createElement('tr'); if (g.me) t.className = 'me'; for (const v of [p.indexOf(g) + 1, g.n, g.win ? g.d : g.d + ', not done', g.b ? secs(g.b) : '', g.q]) { const d = document.createElement('td'); d.textContent = v; t.append(d); } return t; }));
}
$('race').onclick = $('again').onclick = e => { e.target.blur(); startRace(); };
addEventListener('keydown', e => { if (e.code === 'KeyR' && race && mode === 'play' && !after) startRace(); });
$('copy').onclick = async () => {
  const r = run, seg = Array(10).fill(0); for (const x of r.xs) seg[Math.min(9, Math.floor(pos(x) / 10))]++;
  const bar = seg.map((n, i) => !r.win && i > r.p / 10 ? '⬛' : n > 4 ? '🟥' : n > 1 ? '🟧' : n ? '🟨' : '🟩').join('') + (r.win ? '🏰' : '🪦');
  const s = `Here Lies, day ${day}\n${r.win ? `${r.n} made it: ${plural(r.d)}, ${clock(r.t)} ${'🪙'.repeat(r.q)}` : `Here lies ${r.n}. Reached ${r.p}% with ${plural(r.d)}.`}\n${bar}\n"${r.w}"\n${URL_}#${encode(r)}`;
  let ok = false; try { await navigator.clipboard.writeText(s); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (x) {} t.remove(); } note(ok ? 'Copied. Paste it to a friend.' : 'Copying is blocked in this browser.');
};
// #art opens a way to try your own sheet. It only changes this device.
const artErr = m => note(m), mine = load('art');
useArt(mine || 'art.png', null, () => useArt('art.png'));
const artPanel = () => { $('art').hidden = location.hash !== '#art'; }; addEventListener('hashchange', artPanel); artPanel();
$('artf').onchange = e => { const f = e.target.files[0]; if (!f) return; const q = new FileReader(); q.onload = () => useArt(q.result, () => { save('art', q.result); note('Your art is in. Try the practice level.'); }, artErr); q.readAsDataURL(f); e.target.value = ''; };
$('artx').onclick = () => { save('art', null); useArt('art.png'); note('Back to the game art.'); };
$('go').onclick = () => begin(0); $('prac').onclick = $('prac2').onclick = () => begin(practice || 1);
$('stop').onclick = () => close_(false);
$('paste').onclick = () => { $('pf').hidden = !$('pf').hidden; if (!$('pf').hidden) $('pt').focus(); };
$('pf').onsubmit = e => { e.preventDefault(); note(addFriend($('pt').value)); $('pt').value = ''; };
$('walkb').onclick = () => { S = C.start(L); parts = []; const r = run; cam = Math.max(0, Math.min(L.w - W, r.x - W / 2)); show('walk'); };
$('back').onclick = () => { show('over'); result(); };
let drag = null; cv.addEventListener('pointerdown', e => { if (mode === 'walk') drag = { x: e.clientX, cam }; });
addEventListener('pointermove', e => { if (drag && mode === 'walk') cam = Math.max(0, Math.min(L.w - W, drag.cam - (e.clientX - drag.x) * W / cv.clientWidth)); }); addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
const quit = document.createElement('button'); quit.id = 'quit'; quit.textContent = 'Quit'; quit.style.cssText = 'pointer-events:auto;min-height:44px;padding:4px 10px;font-size:14px;background:#1b1e36cc;color:var(--bone);box-shadow:none'; $('hud').append(quit);
quit.onclick = () => { keep(); if (practice || race) open_(0); if (run.done) finish(); else { show('title'); titleText(); } };
function titleText() { const r = run, going = r.d > 0 || r.cp > 0; $('go').textContent = r.done ? 'See my result' : going ? 'Keep going' : "Play today"; $('stop').hidden = r.done || !going; $('keys').textContent = document.body.classList.contains('touch') ? 'Hold Jump longer to jump higher.' : 'Arrow keys or A and D to run. Space to jump, hold for higher.'; counts(); size(); }
setInterval(() => { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n, h = Math.floor(m / 36e5); $('next').textContent = `Next quest in ${h}h ${Math.floor(m / 6e4) % 60}m`; if (n.getDate() !== now.getDate() && mode !== 'play') location.reload(); }, 1000);
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(100, t - lastT || 0); lastT = t; 
  if (mode === 'play' && !paused) { acc += dt; while (acc >= 1000 / 60 && mode === 'play') { acc -= 1000 / 60; tick(); } } else if (mode === 'title' && !calm) cam = (Math.sin(t / 9000) + 1) * 40;
  draw(S);
}
open_(0); show('title'); titleText(); size(); document.fonts && document.fonts.ready.then(size); fromHash(); addEventListener('hashchange', fromHash); requestAnimationFrame(frame); connect();
window.HL = { view(l, x) { L = l; S = C.start(L); S.x = x; S.t = 40; graves = []; show("play"); cam = aim(); draw(S); }, get S() { return S; }, get L() { return L; }, get mode() { return mode; }, tick, draw: () => draw(S), key, encode, decode, begin };
}
