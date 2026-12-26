{
const $ = i => document.getElementById(i), B = Balls, C = Core, cv = $('c'), out = cv.getContext('2d'), low = document.createElement('canvas'), c = low.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- saved progress (this device only) ----------
const KEY = 'dailydodge1', blank = () => ({ owned: {}, streak: 0, last: 0, days: {}, quest: null, kit: null, best: 0, mute: false, shift: 0, knows: false, coins: 0, hats: {}, hat: '', cols: {}, col: 'red' });
let S = blank(); try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (S.quest && !B.byId(S.quest.id)) S.quest = null; if (!HATS.some(h => h.id === S.hat)) S.hat = ''; if (!COLORS.some(c => c.id === S.col)) S.col = 'red';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
// Tells the games home page (same site) that today's round is finished.
function markDone() { const d = S.days[B.dayNumber()]; if (S.shift || !d || !(d.won || d.tries.length >= TRIES)) return; const t = new Date(), z = n => String(n).padStart(2, '0'); try { localStorage.setItem('daily-done-daily-dodge', `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`); } catch (e) {} }
const today = () => S.shift || B.dayNumber(), TRIES = 3;
const owns = id => id === 'rubber' || !!S.owned[id];
// The balls you bring to endless and to a friend, up to three. Empty slots fill up with whatever you own.
function fill() { const all = ['rubber', ...Object.keys(S.owned)].filter(id => B.byId(id) && owns(id)), k = Array.isArray(S.kit) ? S.kit : [S.equip]; S.kit = [...new Set([...k.filter(id => all.includes(id)), ...all.reverse()])].slice(0, 3); } fill();
const kit = () => S.kit.map(B.byId), slot = (i, id) => { const j = S.kit.indexOf(id); if (j >= 0) { if (i < S.kit.length) [S.kit[i], S.kit[j]] = [S.kit[j], S.kit[i]]; } else S.kit[i] = id; save(); };

// ---------- pictures and sounds ----------
const pic = {}, url = {}, mine = {}, buf = {}; let ac = null, song = null;
const DB = { open: () => new Promise((ok, no) => { const r = indexedDB.open('dailydodge-art', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, fn) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); } };
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function framesOf(a, im) { return im.width / im.height * a.h / a.w; }
async function setPic(a, blob) { // blob from the site or from the player's own files
  const u = URL.createObjectURL(blob); let im; try { im = await loadImg(u); } catch (e) { throw Error('is not a picture I can open'); }
  const n = framesOf(a, im); if (Math.abs(n - Math.round(n)) > .02 || n < .98) throw Error(`is ${im.width} by ${im.height}. It needs to be ${a.w} by ${a.h} per frame, or a multiple of that`);
  pic[a.id] = { im, n: Math.max(1, Math.round(n)), w: a.w, h: a.h }; url[a.id] = u; tints.clear();
  if (a.id.startsWith('hero_')) paint.clear();
}
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
function recolor(im, tones) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0);
  try { const d = x.getImageData(0, 0, k.width, k.height), p = d.data, m = SWAP.map(([a], i) => [hex(a), hex(tones[i])]); for (let i = 0; i < p.length; i += 4) for (const [a, b] of m) if (Math.abs(p[i] - a[0]) + Math.abs(p[i + 1] - a[1]) + Math.abs(p[i + 2] - a[2]) < 9) { p[i] = b[0]; p[i + 1] = b[1]; p[i + 2] = b[2]; break; } x.putImageData(d, 0, 0); } catch (e) {} return k; }
async function stock(a) { const ext = a.opt ? SHIPPED[a.id] : 'png'; if (!ext) { delete pic[a.id]; delete url[a.id]; delete buf[a.id]; raw.delete(a.id); return; } const r = await fetch(`assets/${a.id}.${ext}`); if (!r.ok) throw Error('missing ' + a.id); const b = await r.blob(); if (a.sound) { delete buf[a.id]; raw.set(a.id, b); } else await setPic(a, b); }
const paint = new Map(); // the player art in each color, made the first time it's needed
function heroPic(n, col) { const P = pic['hero_' + n]; if (!P || col === 'red') return P; const k = col + n; if (!paint.has(k)) paint.set(k, Object.assign({}, P, { im: recolor(P.im, COLORS.find(c => c.id === col).tones) })); return paint.get(k); }
const raw = new Map(), tints = new Map(), ALL = [...ASSETS, ...SOUNDS];
async function loadAll() {
  await Promise.all(ALL.map(a => stock(a).catch(e => console.warn(a.id, e.message))));
  try { const ks = await DB.run('readonly', s => s.getAllKeys()); for (const k of ks || []) { const a = ALL.find(x => x.id === k); if (!a) continue; const b = await DB.run('readonly', s => s.get(k)); if (a.sound) raw.set(k, b); else await setPic(a, b); mine[k] = true; } } catch (e) {}
  icons();
}
function icons() { $('ij').src = url.ui_jump || ''; $('id').src = url.ui_dodge || ''; actIcon = null; if (url.ui_logo) { $('logo').replaceChildren(Object.assign(new Image(), { src: url.ui_logo, alt: 'Daily Dodge', style: `--w:${pic.ui_logo ? pic.ui_logo.im.width : 240}` })); } hpShown = ''; }
let actIcon = null, hpShown = '';

function wake() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } } if (ac.state !== 'running') ac.resume(); }
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
function tone(f, t, d, type, v, to) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); }
let hiss = null; function noise(d, v, fr) { if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = hiss.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), n = ac.currentTime; s.buffer = hiss; f.type = 'lowpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); s.connect(f).connect(g).connect(ac.destination); s.start(n); s.stop(n + d); }
const SYN = { throw: () => noise(.13, .3, 2400), hit: () => { tone(210, 0, .16, 'square', .16, 60); noise(.1, .5, 1400); }, catch: () => { noise(.05, .5, 3000); tone(520, .02, .09, 'triangle', .3); tone(780, .1, .16, 'triangle', .3); }, bounce: () => tone(170, 0, .08, 'sine', .3, 90), jump: () => tone(260, 0, .1, 'triangle', .14, 430), dodge: () => noise(.16, .16, 900), swap: () => { tone(420, 0, .06, 'triangle', .22, 640); tone(840, .05, .08, 'triangle', .2); }, windup: () => tone(700, 0, .06, 'square', .05), boom: () => { noise(.5, .8, 700); tone(110, 0, .4, 'sine', .5, 35); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .2, 'square', .1)), lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * .16, .24, 'triangle', .22)), unlock: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .07, .25, 'triangle', .22)) };
async function getBuf(id) { if (!buf[id] && raw.has(id)) buf[id] = await ac.decodeAudioData(await raw.get(id).arrayBuffer()); return buf[id]; }
function snd(n) { if (S.mute || !ac) return; const id = 'snd_' + n; if (raw.has(id)) getBuf(id).then(b => { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); }).catch(() => {}); else SYN[n] && SYN[n](); }
function music(on) { if (song) { try { song.stop(); } catch (e) {} song = null; } if (on && !S.mute && ac && raw.has('snd_music')) getBuf('snd_music').then(b => { if (song || mode === 'demo') return; song = ac.createBufferSource(); const g = ac.createGain(); g.gain.value = .5; song.buffer = b; song.loop = true; song.connect(g).connect(ac.destination); song.start(); }).catch(() => {}); }

// ---------- a match ----------
let G = null, ai0 = null, ai1 = null, mode = 'demo', info = {}, fx = [], shake = 0, paused = false, clock = 0, said = 0;
const K = { l: false, r: false, jump: false }; let jumpP = false, dashP = false, grabP = false, swapP = false, thr = null, aiming = null;
let online = null; // the online match, when there is one (online.js)
// What each fighter wears. The daily rival is a mirror of you, so it copies your hat. Endless rivals show off hats from the shop.
let wear = [{}, {}]; const mine2 = () => ({ hat: S.hat, col: S.col }), other = c => S.col === 'blue' ? 'red' : c || 'blue';
function dress(m, o) { const r = B.rng(o.seed + 5), h = m === 'endless' ? r() < .7 ? HATS[Math.floor(r() * HATS.length)].id : '' : S.hat; wear = [mine2(), o.foe ? { hat: o.foe.hat, col: o.foe.col === S.col ? other() : o.foe.col } : { hat: h, col: other() }]; }
function start(m, o) {
  dress(m, o);
  mode = m; info = o; const r = B.rng(o.seed); G = C.create({ ballA: o.a, ballB: o.b, hp0: o.hp0, hp1: o.hp1, rand: r, kit0: o.kit, kit1: o.kit1, pow1: o.pow1, wind1: o.wind1 || Math.round(32 - 14 * o.skill) });
  ai1 = C.brain(o.skill, r); ai0 = m === 'demo' ? C.brain(.6, r) : null; if (o.hp0 && m === 'endless') G.p[0].max = 5; fx = []; paused = false; said = 0; clock = 0; aiming = thr = null; jumpP = dashP = grabP = swapP = false; K.l = K.r = K.jump = false; dark = 0;
  document.body.classList.toggle('play', m !== 'demo'); $('hud').hidden = m === 'demo'; if (m !== 'demo') { show(null); if (!song) music(true); say(o.say || 'Dodge!', 1000); } else music(false); size();
}
const demo = () => { const b = B.ballOfDay(today()); start('demo', { a: b, b, seed: 7 + Math.floor(Math.random() * 999), skill: .6 }); };
let sayT = 0; function say(t, ms) { $('msg').textContent = t; $('msg').hidden = false; clearTimeout(sayT); sayT = setTimeout(() => { $('msg').hidden = true; }, ms); }
const add = (k, x, y, o) => fx.push(Object.assign({ k, x, y, t: 0 }, o));
function tick() {
  if (online) return online.tick();
  const p = G.p[0]; let a; if (ai0) a = C.think(G, 0, ai0); else { a = { l: K.l, r: K.r, jump: K.jump, jumpP, dashP, grabP, swapP, thr, aim: steady() }; if (G.stop <= 0) { jumpP = dashP = grabP = swapP = false; if (p.hold && !p.wind) thr = null; } }
  C.step(G, a, G.stop > 0 ? null : C.think(G, 1, ai1)); if (!p.hold) thr = null; const live = mode !== 'demo', q = live ? snd : () => {};
  for (const e of G.ev) show1(e, live, q);
  if (G.over >= 0 && G.overT > 85) { if (mode === 'demo') demo(); else finish(); }
}
function show1(e, live, q) { // sounds, dust and words for one thing that happened
  switch (e.k) {
    case 'throw': q('throw'); if (live && e.i && G.p[0].dizzy > 100) say('Dizzy!', 800); break; case 'wind': if (e.i) q('windup'); break; case 'jump': if (!e.i) q('jump'); add('fx_puff', e.x, -4, { s: .5 }); break; case 'land': add('fx_puff', e.x, -4, { s: .5 }); break;
    case 'dash': q('dodge'); add('fx_puff', e.x, e.y - 8, { s: .8 }); break; case 'bounce': q('bounce'); add('fx_puff', e.x, e.y + 5, { s: .4 }); break; case 'puff': add('fx_puff', e.x, e.y, { s: .6 }); break;
    case 'hit': q('hit'); add('fx_hit', e.x, e.y, { s: 1.5 }); shake = 7; if (live && e.i) { quest('hit', 1); if (e.air) quest('airhit', 1); } break;
    case 'catch': q('catch'); if (e.perfect && live && !S.mute && ac && !raw.has('snd_catch')) tone(880 + e.heat * 220, .16, .22, 'triangle', .25); add('fx_hit', e.x, e.y, { s: e.perfect ? 1.8 : 1 }); shake = 5; if (live) { say(e.i ? e.perfect ? 'They caught it. It\'s hot!' : 'They caught it!' : e.perfect ? ['Perfect!', 'Perfect! x2', 'Perfect! x3'][e.heat - 1] : 'Caught it!', 900); if (!e.i) quest('catch', 1); } break;
    case 'clash': q('hit'); add('fx_hit', e.x, e.y, { s: 1.4 }); shake = 6; if (live) say('Clash!', 800); break;
    case 'dodge': if (live && !e.i) quest('dodge', 1); break; case 'boom': q('boom'); add('fx_boom', e.x, e.y - 6, { s: 1.2 }); shake = 9; break; case 'ko': if (live && !online) say(e.i ? 'You got them!' : 'You\'re out!', 1500); break;
    case 'steal': q('unlock'); add('ui_heart', e.x, e.y, { rise: 40 }); if (live) say(e.i ? 'They stole a heart!' : 'Heart stolen!', 900); break; case 'hatch': q('bounce'); add('fx_puff', e.x, e.y, { s: 1 }); break; case 'slip': q('bounce'); add('fx_puff', e.x, e.y, { s: .8 }); if (live && !e.i) say('Slipped! Again!', 700); break;
    case 'swap': q('swap'); burst(e.x, e.y, [colOf(e.from), colOf(e.to), '#fffaee']); break;
    case 'pull': q('windup'); break; case 'wrap': q('dodge'); add('fx_puff', e.x, e.y, { s: .8 }); break; } }
function finish() {
  const p = G.p[0], won = G.over === 0, secs = G.t / 60, m = mode, o = info;
  if (won) { quest('ko', 1); if (!p.taken) quest('perfect', 1); if (p.hp === 1) quest('lasthp', 1); if (secs < 25) quest('fast', 1); }
  if (m === 'daily') { const d = S.days[o.day] || (S.days[o.day] = { tries: [], won: false }); d.tries.push(won ? p.hp : 0); if (won) { d.won = true; d.time = Math.round(secs); S.owned[o.a.id] = o.day; fill(); }
    if (S.last !== o.day) { S.streak = S.last === o.day - 1 ? S.streak + 1 : 1; S.last = o.day; quest('streak'); } save(); markDone(); snd(won ? 'win' : 'lose'); demo(); dailyOver(o.day); }
  else if (m === 'endless') { if (won) { const n = o.n + 1; quest('run', n); if (n > S.best) S.best = n; const pay = 8 + 2 * n + (p.taken ? 0 : 5); S.coins += pay; save(); snd('win'); rival(n, Math.min(5, p.hp + 1), o.coins + pay); } else { snd('lose'); demo(); endlessOver(o.n, o.a, o.coins); } }
  else { snd(won ? 'win' : 'lose'); demo(); sheet(o.a, won ? 'You win' : 'You lose', `That fight took ${Math.round(secs)} seconds.`, '', [['Again', 'go', () => test(o.a, o.skill)], ['Workshop', '', () => openWork()]]); }
}
const test = (b, k) => start('test', { a: b, b, seed: Date.now() % 1e6, skill: k });
function rival(n, hp, coins = 0) { const r = B.rng(Date.now() % 1e9 + n), v = C.level(n), kit1 = [...B.DAILY].map(b => [r(), b]).sort((a, b) => a[0] - b[0]).slice(0, v.balls).map(x => x[1]); start('endless', { n, coins, a: kit()[0], kit: kit(), b: kit1[0], kit1, hp0: hp, hp1: v.hp1, pow1: v.pow1, wind1: v.wind1, skill: v.skill, seed: Math.floor(r() * 1e9), say: `Rival ${n + 1}` }); if (n) add('ui_coin', G.p[0].x, -56, { rise: 60 }); }

// ---------- side quests ----------
const goal = b => b.quest[1];
function quest(k, n) { const q = S.quest; if (!q || mode === 'test' && !info.count) return; const b = B.byId(q.id); if (b.quest[0] !== k) return;
  q.n = k === 'streak' ? S.streak : k === 'run' ? Math.max(q.n, n) : q.n + n; if (q.n >= goal(b)) { S.owned[b.id] = today(); fill(); S.quest = null; snd('unlock'); toast(`Side quest done. ${b.name} is in your locker.`); } save(); }
let toastT = 0; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 3800); }
function takeQuest(b) { S.quest = { id: b.id, n: b.quest[0] === 'streak' ? S.streak : 0 }; save(); if (b.quest[0] === 'streak') { const m = mode; mode = 'demo'; quest('streak'); mode = m; } }

// ---------- screens ----------
const SHEETS = ['title', 'pre', 'over', 'paused', 'locker', 'work', 'vs', 'shop']; function show(id) { for (const s of SHEETS) $(s).hidden = s !== id; if (id) $(id).scrollTop = 0; }
function ballPic(k, b) { k.width = k.height = 24; drawBall(k.getContext('2d'), b, 12, 12, 11, 0); }
// A 12 pixel version of a ball for the next-ball icon: each 2 by 2 block takes its most common color, inside a fresh black outline.
function mini(k, b) { const f = document.createElement('canvas'); ballPic(f, b); const a = new Uint32Array(f.getContext('2d').getImageData(0, 0, 24, 24).data.buffer); k.width = k.height = 12; const x = k.getContext('2d'), d = x.createImageData(12, 12), o = new Uint32Array(d.data.buffer), all = {}; for (const v of a) if (v >>> 24 > 99 && v & 0xffffff) all[v] = (all[v] || 0) + 1; const main = +Object.keys(all).sort((p, q) => all[q] - all[p])[0] || 0xff000000;
  for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const r = Math.hypot(i - 5.5, j - 5.5); if (r > 6) continue; if (r > 5) { o[j * 12 + i] = 0xff000000; continue; } const n = {}; for (const q of [0, 1, 24, 25]) { const v = a[j * 48 + i * 2 + q]; if (v >>> 24 > 99 && v & 0xffffff) n[v] = (n[v] || 0) + 1; } const m = Object.keys(n).sort((p, q) => n[q] - n[p])[0]; o[j * 12 + i] = m ? +m : main; } x.putImageData(d, 0, 0); }
function home() { if (mode !== 'demo') demo(); const n = today(), b = B.ballOfDay(n), d = S.days[n]; $('tday').textContent = `Day ${n}`; $('tname').textContent = b.name; $('tblurb').textContent = b.blurb; ballPic($('tball'), b);
  const done = d && (d.won || d.tries.length >= TRIES); $('play').textContent = done ? 'See today\'s result' : d ? `Try ${d.tries.length + 1} of ${TRIES}` : 'Fight for this ball'; $('bend').textContent = S.best ? `Endless (best ${S.best})` : 'Endless'; show('title'); }
const HOW = () => touch ? [['ui_throw', 'Tap to throw, or hold and drag to aim'], ['ui_catch', 'Empty hands: tap right before the ball hits. It costs them a heart. Perfect timing sets the ball on fire'], ['ui_throw', 'Spin: hold Throw and lean. Forward dips and skips on, back floats and hops back'], ['ui_dodge', 'Roll straight through a ball']]
  : [['ui_throw', 'Click to throw where you point, or press J'], ['ui_catch', 'Empty hands: click or J right before it hits. It costs them a heart. Perfect timing sets the ball on fire'], ['ui_throw', 'Spin: hold the throw and lean with A or D. Forward dips and skips on, back floats and hops back'], ['ui_dodge', 'S or K rolls straight through a ball'], ['ui_jump', 'A and D to move, W or Space to jump']];
function pre(top, b, blurb, go) { $('ptop').textContent = top; $('pname').textContent = b.name; $('pblurb').textContent = blurb; ballPic($('pball'), b); $('how').replaceChildren(...HOW().flatMap(([i, t]) => [Object.assign(new Image(), { src: url[i] || '', alt: '', className: 'i24' }), Object.assign(document.createElement('span'), { textContent: t })])); $('fight').onclick = go; show('pre'); }
$('play').onclick = () => { const n = today(), b = B.ballOfDay(n), d = S.days[n]; if (d && (d.won || d.tries.length >= TRIES)) return dailyOver(n); const t = d ? d.tries.length : 0;
  pre(`Day ${n}, try ${t + 1} of ${TRIES}`, b, b.blurb, () => start('daily', { day: n, a: b, b, seed: n * 101 + t, skill: B.skillOfDay(n) })); };
$('bend').onclick = () => { const b = kit()[0]; pre('Endless', b, `${S.kit.length > 1 ? `You bring ${names()}. ${touch ? 'Swap' : 'Shift or right click'} changes your own ball while you hold it.` : 'You bring this ball.'} Rivals keep getting better. Each win gives a heart back.`, () => rival(0, 5)); };
const names = () => kit().map(b => b.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
$('pback').onclick = home; $('block').onclick = () => openLocker(); $('bshop').onclick = () => openShop(); $('bwork').onclick = () => openWork(); for (const b of document.querySelectorAll('.back')) b.onclick = home;
function sheet(b, h, t, n, btns) { ballPic($('oball'), b); $('otitle').textContent = h; $('otext').textContent = t; $('onext').textContent = n; $('obtns').replaceChildren(...btns.map(([t, k, f]) => { const e = document.createElement('button'); e.textContent = t; e.className = k; e.onclick = () => f(e); return e; })); show('over'); }
const hearts = n => '❤️'.repeat(n) + '🖤'.repeat(5 - n), mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function dailyOver(n) { const d = S.days[n], b = B.ballOfDay(n), left = TRIES - d.tries.length, copy = ['Copy result', 'gold', e => { const t = `Daily Dodge, day ${n}: ${b.name}\n${d.won ? `Won it on try ${d.tries.length} in ${mmss(d.time)}` : 'It got away'}\n${d.tries.map(hearts).join('\n')}`; navigator.clipboard.writeText(t).then(() => { e.textContent = 'Copied'; }, () => { e.textContent = 'Couldn\'t copy'; }); }];
  if (d.won) sheet(b, `You won ${b.name}`, `Try ${d.tries.length}, ${d.tries[d.tries.length - 1]} of 5 hearts left, ${mmss(d.time)}.`, `${S.streak > 1 ? `${S.streak} days in a row. ` : ''}A new ball shows up at midnight.`, [copy, ['Use it in endless', 'go', () => { slot(0, b.id); $('bend').onclick(); }], ['Home', '', home]]);
  else if (left > 0) sheet(b, 'Knocked out', `${left} ${left > 1 ? 'tries' : 'try'} left to win ${b.name}.`, '', [['Go again', 'go', () => $('play').onclick()], ['Home', '', home]]);
  else sheet(b, 'It got away', `You can still earn ${b.name} with its side quest: ${B.questText(b.quest).toLowerCase()}.`, 'A new ball shows up at midnight.', [owns(b.id) || S.quest?.id === b.id ? copy : ['Start the side quest', 'go', () => { takeQuest(b); openLocker(b.id); }], ...(owns(b.id) || S.quest?.id === b.id ? [] : [copy]), ['Home', '', home]]); }
function endlessOver(n, b, coins = 0) { sheet(b, n === 1 ? '1 rival beaten' : `${n} rivals beaten`, `${coins ? `You earned ${coins} coins and have ${S.coins}. ` : ''}Your best run is ${S.best}.`, S.quest ? `Side quest: ${B.questText(B.byId(S.quest.id).quest)}. ${S.quest.n} so far.` : '', [['Run it back', 'go', () => rival(0, 5)], ['Shop', 'gold', () => openShop()], ['Home', '', home]]); }
let sel = null;
function openLocker(id) { sel = id || sel || S.kit[0]; const n = Math.min(today(), B.DAILY.length), list = [B.RED, ...B.DAILY.slice(0, n)], have = list.filter(b => owns(b.id)).length; $('lcount').textContent = `You have ${have} of the ${list.length} balls so far. ${B.DAILY.length >= list.length ? `${B.DAILY.length + 1 - list.length} more on the way.` : ''}`;
  $('grid').replaceChildren(...list.map((b, i) => { const e = document.createElement('button'), k = document.createElement('canvas'); ballPic(k, b); e.className = 'lk' + (owns(b.id) ? '' : ' no') + (S.kit.includes(b.id) ? ' eq' : '') + (sel === b.id ? ' sel' : ''); e.append(k, Object.assign(document.createElement('span'), { textContent: b.name })); if (S.kit.includes(b.id)) e.append(Object.assign(document.createElement('i'), { textContent: S.kit.indexOf(b.id) + 1 })); e.onclick = () => { sel = b.id; const y = $('locker').scrollTop; openLocker(b.id); $('locker').scrollTop = y; }; return e; }));
  const b = B.byId(sel) || B.RED, i = B.DAILY.indexOf(b) + 1, D = $('dbody'), el = (t, x, k) => Object.assign(document.createElement(t), { textContent: x, className: k || '' }), out = [el('h3', b.name), el('p', b.blurb)]; const btn = (t, k, f) => { const e = el('button', t, k); e.onclick = f; return e; };
  if (owns(b.id)) { const row = el('div', '', 'slots'); [0, 1, 2].forEach(i => { const e = el('button', '', S.kit[i] === b.id ? 'eq' : ''), k = document.createElement('canvas'), d = B.byId(S.kit[i]); if (d) ballPic(k, d); else k.width = k.height = 24; e.append(k, el('span', d ? `Ball ${i + 1}` : 'Empty')); e.setAttribute('aria-label', d ? `Ball ${i + 1}: ${d.name}` : `Ball ${i + 1}: empty`); e.disabled = !d; e.onclick = () => { slot(i, b.id); openLocker(b.id); }; row.append(e); }); out.push(row, el('p', S.kit.length < 3 ? 'Your balls for endless and friends. Win more to fill all three.' : `Your three for endless and friends. Tap a slot to put ${b.name} there.`, 'tip')); }
  else { const d = S.days[today()], open = b === B.ballOfDay(today()) && !(d && d.tries.length >= TRIES); if (open) out.push(btn('Fight for it today', 'go', () => $('play').onclick())); else { out.push(el('p', `Side quest: ${B.questText(b.quest)}.`)); if (S.quest?.id === b.id) { const bar = el('div', '', 'bar'), f = document.createElement('i'); f.style.width = Math.min(100, S.quest.n / goal(b) * 100) + '%'; bar.append(f); out.push(bar, el('p', `${S.quest.n} of ${goal(b)}`)); } else out.push(btn(S.quest ? `Switch to this quest (drops ${B.byId(S.quest.id).name})` : 'Start this side quest', 'go', () => { takeQuest(b); openLocker(b.id); })); } }
  D.replaceChildren(...out); show('locker'); }

// ---------- shop ----------
let want = null; // what you're looking at: ['hat', id] or ['col', id]
const has1 = (k, i) => k === 'hat' ? !i.id || !!S.hats[i.id] : !i.cost || !!S.cols[i.id], coin = n => { const e = document.createElement('small'); e.append(Object.assign(new Image(), { src: url.ui_coin || '', alt: '' }), String(n)); return e; };
function portrait(k, d) { k.width = 48; k.height = 64; const x = k.getContext('2d'); x.translate(24, 60); figure(x, heroPic('idle', d.col), 'idle', 0, d.hat); }
function openShop(pick) {
  const top = $('shop').hidden ? 0 : $('shop').scrollTop; want = pick || ['hat', S.hat || HATS[0].id]; const [k, id] = want, list = k === 'hat' ? HATS : COLORS, it = list.find(i => i.id === id) || HATS[0], on = k === 'hat' ? S.hat === it.id : S.col === it.id;
  $('scoins').replaceChildren(Object.assign(new Image(), { src: url.ui_coin || '', alt: 'Coins' }), String(S.coins)); portrait($('sme'), { hat: k === 'hat' ? it.id : S.hat, col: k === 'col' ? it.id : S.col });
  const tile = (k, i) => { const e = document.createElement('button'), v = document.createElement('canvas'); v.width = v.height = 24; if (k === 'hat') { const P = pic['hat_' + i.id]; if (P) put(v.getContext('2d'), P, 0, 0, 0); } else { const x = v.getContext('2d'); i.tones.forEach((t, n) => { x.fillStyle = t; x.fillRect(n % 2 ? 12 : 3, n > 1 ? 12 : 3, 9, 9); }); }
    const worn = k === 'hat' ? S.hat === i.id : S.col === i.id; e.className = 'lk' + (worn ? ' eq' : '') + (want[0] === k && want[1] === i.id ? ' sel' : ''); e.append(v, Object.assign(document.createElement('span'), { textContent: i.name }), has1(k, i) ? Object.assign(document.createElement('small'), { textContent: worn ? 'Wearing' : 'Yours' }) : coin(i.cost)); e.onclick = () => openShop([k, i.id]); return e; };
  $('shats').replaceChildren(...HATS.map(i => tile('hat', i))); $('scols').replaceChildren(...COLORS.map(i => tile('col', i)));
  const b = document.createElement('button'), own = has1(k, it), short = it.cost - S.coins; b.className = own && on ? '' : 'go'; b.textContent = own ? on ? k === 'hat' ? 'Take it off' : 'You\'re wearing this' : 'Wear it' : short > 0 ? `${short} more ${short === 1 ? 'coin' : 'coins'} to go` : `Buy for ${it.cost} coins`; b.disabled = !own && short > 0;
  b.onclick = () => { if (!own) { if (S.coins < it.cost) return; S.coins -= it.cost; S[k === 'hat' ? 'hats' : 'cols'][it.id] = 1; snd('unlock'); } if (k === 'hat') S.hat = own && on ? '' : it.id; else S.col = it.id; save(); if (mode === 'demo') dress('demo', { seed: 1 }); openShop([k, it.id]); };
  $('sbody').replaceChildren(Object.assign(document.createElement('h3'), { textContent: it.name }), b); if ($('shop').hidden) show('shop'); $('shop').scrollTop = top;
}

// ---------- workshop ----------
$('wball').replaceChildren(...[B.RED, ...B.DAILY].map((b, i) => Object.assign(document.createElement('option'), { value: b.id, textContent: i ? `Day ${i}: ${b.name}` : b.name })));
$('wfight').onclick = () => test(B.byId($('wball').value), $('wskill').value / 100);
$('wgo').onclick = () => { const n = Math.round(+$('wday').value); if (!(n >= 1)) return; S.shift = n === B.dayNumber() ? 0 : Math.min(n, 9999); save(); demo(); home(); toast(`Pretending it is day ${today()}.`); };
let sure = 0; $('wreset').onclick = () => { if (Date.now() - sure > 4000) { sure = Date.now(); $('wreset').textContent = 'Tap again to erase'; setTimeout(() => { $('wreset').textContent = 'Erase my progress'; }, 4000); return; } sure = 0; S = blank(); save(); demo(); home(); };
let target = null; const pick = a => { target = a; $('wfile').accept = a ? a.sound ? 'audio/*' : 'image/png,image/webp,image/gif' : 'image/*,audio/*'; $('wfile').multiple = !a; $('wfile').value = ''; $('wfile').click(); };
$('wbatch').onclick = () => pick(null);
$('wfile').onchange = async () => { const fs = [...$('wfile').files], bad = []; let ok = 0; for (const f of fs) { const stem = f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[ -]+/g, '_'), a = target || ALL.find(x => x.id === stem); if (!a) { bad.push(`${f.name} doesn't match any name in the list`); continue; }
    try { if (a.sound) { if (!ac) wake(); await ac.decodeAudioData(await f.arrayBuffer()).catch(() => { throw Error('is not a sound I can play'); }); raw.set(a.id, f); delete buf[a.id]; } else await setPic(a, f); mine[a.id] = true; ok++; await DB.run('readwrite', s => s.put(f, a.id)).catch(() => bad.push(`${f.name} works now but this browser won't remember it`)); } catch (e) { bad.push(`${f.name} ${e.message}`); } }
  icons(); files(); $('wmsg').textContent = [ok ? `${ok} ${ok > 1 ? 'files' : 'file'} loaded.` : '', ...bad.map(t => t + '.')].join(' '); };
const drop = async a => { delete mine[a.id]; await DB.run('readwrite', s => s.delete(a.id)).catch(() => {}); if (a.id.startsWith('rival_') || a.opt) { delete pic[a.id]; delete url[a.id]; raw.delete(a.id); delete buf[a.id]; } await stock(a).catch(() => {}); };
$('wclear').onclick = async () => { for (const a of ALL) if (mine[a.id]) await drop(a); icons(); files(); $('wmsg').textContent = 'Back to the stand-ins.'; };
function files() { const out = []; let g = ''; for (const a of ALL) { if (a.group !== g) { g = a.group; out.push(Object.assign(document.createElement('h3'), { textContent: g })); }
    const r = document.createElement('div'), pv = document.createElement('div'), t = document.createElement('div'), bs = document.createElement('div'), P = pic[a.id]; r.className = 'as' + (mine[a.id] ? ' mine' : ''); pv.className = 'pv'; bs.className = 'btns';
    if (P) { const k = document.createElement('canvas'); k.width = a.w * 2; k.height = a.h * 2; k.dataset.id = a.id; const x = k.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(P.im, 0, 0, P.im.width / P.n, P.im.height, 0, 0, k.width, k.height); pv.append(k); }
    const mk = (e, x, k) => Object.assign(document.createElement(e), { textContent: x, className: k || '' }); t.append(mk('b', a.id + (a.sound ? '' : '.png')), mk('p', a.sound ? 'MP3 or WAV' : `${a.w} x ${a.h}${a.frames > 1 ? `, ${a.frames} frames` : ''}`, 'sz'), mk('p', a.what));
    const b1 = mk('button', mine[a.id] ? 'Change' : 'Load mine'); b1.onclick = () => pick(a); bs.append(b1); if (mine[a.id]) { const b2 = mk('button', 'Remove'); b2.onclick = async () => { await drop(a); icons(); files(); }; bs.append(b2); } if (a.sound && a.id !== 'snd_music') { const b3 = mk('button', 'Play'); b3.onclick = () => snd(a.id.slice(4)); bs.append(b3); }
    r.append(pv, t, bs); out.push(r); } $('alist').replaceChildren(...out); }
$('reds').textContent = SWAP.map(s => s[0]).join(', ');
function openWork() { $('wday').value = today(); files(); show('work'); }

// ---------- controls ----------
let touch = matchMedia('(pointer:coarse)').matches; const setTouch = v => { if (touch !== v) { touch = v; document.body.classList.toggle('touch', v); size(); } }; document.body.classList.toggle('touch', touch);
addEventListener('pointerdown', e => setTouch(e.pointerType !== 'mouse'), true);
// Holding the throw button (or dragging) makes it a set-up throw: leaning forward adds topspin, leaning back adds backspin. A quick tap is always flat.
const steady = () => !!aiming && !!G.p[0].hold && (!!aiming.v || performance.now() - aiming.at > 170), lean = () => steady() ? K.r ? 1 : K.l ? -1 : 0 : 0;
let leaned = 0, leanedAt = -1e9; // both thumbs often lift together, so a lean let go just before the throw still counts
const release = v => { const n = performance.now() - aiming.at, spin = lean() || (steady() && performance.now() - leanedAt < 130 ? leaned : 0); thr = aiming.soft && !v && n < 160 ? null : Object.assign({ spin }, v || {}); aiming = null; };
const act = () => { if (G.p[0].hold) aiming = { id: 'key', v: null, soft: fresh(), at: performance.now() }; else grabP = true; };
const D = $('dirs'), dirs = new Map(); const setDirs = () => { if (K.l || K.r) { leaned = K.r ? 1 : -1; leanedAt = performance.now(); } K.l = K.r = false; for (const v of dirs.values()) K[v] = true; $('L').classList.toggle('on', K.l); $('R').classList.toggle('on', K.r); };
const dirAt = e => { const r = D.getBoundingClientRect(); dirs.set(e.pointerId, e.clientX < r.left + r.width / 2 ? 'l' : 'r'); setDirs(); };
const grabPointer = (e, el) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} };
D.onpointerdown = e => { grabPointer(e, D); dirAt(e); }; D.onpointermove = e => { if (dirs.has(e.pointerId)) dirAt(e); }; D.onpointerup = D.onpointercancel = e => { dirs.delete(e.pointerId); setDirs(); };
const hold = (id, dn, up) => { const el = $(id); el.onpointerdown = e => { grabPointer(e, el); el.classList.add('on'); dn(e); }; el.onpointerup = el.onpointercancel = e => { el.classList.remove('on'); up && up(e); }; };
hold('J', () => { jumpP = K.jump = true; }, () => { K.jump = false; }); hold('D', () => { dashP = true; }); hold('N', () => { swapP = true; });
const A = $('act'); const fresh = () => G.t - G.p[0].got < 11; // a catch press that lands just after picking a ball up must not throw it away
hold('act', e => { if (G.p[0].hold) aiming = { id: e.pointerId, x: e.clientX, y: e.clientY, v: null, soft: fresh(), at: performance.now() }; else grabP = true; }, e => { if (aiming && aiming.id === e.pointerId) { if (e.type === 'pointercancel') aiming = null; else release(aiming.v); } $('knob').hidden = true; });
A.onpointermove = e => { if (!aiming || aiming.id !== e.pointerId) return; const x = e.clientX - aiming.x, y = e.clientY - aiming.y, m = Math.hypot(x, y); aiming.v = m > 22 ? { x: Math.max(x, m * .15), y } : null; const k = Math.min(1, 44 / (m || 1)); $('knob').hidden = m <= 22; $('knob').style.transform = `translate(${x * k}px,${y * k}px)`; };
// While a match is on, nothing on the page may scroll, zoom or bounce under a thumb.
document.addEventListener('touchmove', e => { if (document.body.classList.contains('play') && !e.target.closest?.('.sheet') && e.cancelable) e.preventDefault(); }, { passive: false }); for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
$('pad').addEventListener('touchstart', e => e.preventDefault(), { passive: false }); $('pad').addEventListener('contextmenu', e => e.preventDefault());
const world = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW - ox, y: (e.clientY - r.top) / r.height * VH - oy }; };
const mouseAim = e => { const p = G.p[0], w = world(e); return { x: Math.max(6, w.x - p.x - 10), y: w.y - p.y + C.HAND }; };
cv.onpointerdown = e => { if (mode === 'demo' || e.pointerType !== 'mouse') return; if (e.button === 2) { if (C.canSwap(G.p[0])) swapP = true; else dashP = true; return; } if (G.p[0].hold) aiming = { id: e.pointerId, v: mouseAim(e), at: performance.now(), mouse: true }; else grabP = true; };
cv.onpointermove = e => { if (aiming && aiming.id === e.pointerId) aiming.v = mouseAim(e); }; cv.onpointerup = e => { if (aiming && aiming.id === e.pointerId) release(aiming.v); }; cv.oncontextmenu = e => e.preventDefault();
const KEYS = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump' };
addEventListener('keydown', e => { if (mode === 'demo' || e.target.closest?.('input,select')) return; if (e.code === 'Escape') return pause($('paused').hidden); if (paused) return; const k = KEYS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { K[k] = true; if (k === 'jump') jumpP = true; } } else if (!e.repeat && /^Shift/.test(e.code) && C.canSwap(G.p[0])) swapP = true; else if (!e.repeat && (/^Shift/.test(e.code) || ['KeyK', 'KeyS', 'ArrowDown'].includes(e.code))) { e.preventDefault(); dashP = true; } else if (!e.repeat && (e.code === 'KeyJ' || e.code === 'KeyX')) act(); });
addEventListener('keyup', e => { if ((e.code === 'KeyJ' || e.code === 'KeyX') && aiming?.id === 'key') release(null); const k = KEYS[e.code]; if (k) { if (k !== 'jump') { leaned = k === 'r' ? 1 : -1; leanedAt = performance.now(); } K[k] = false; } });
function pause(v) { if (mode === 'demo') return; paused = v && !online; $('ptitle').textContent = online ? 'Still playing' : 'Paused'; $('pnote').textContent = mode === 'daily' ? 'Quitting uses up this try.' : online ? 'Your friend can still hit you while this is open.' : ''; $('mute').textContent = S.mute ? 'Sound off' : 'Sound on'; show(v ? 'paused' : null); music(!v); dirs.clear(); setDirs(); K.jump = false; aiming = null; }
$('pause').onclick = () => { pause(true); $('pause').blur(); }; $('resume').onclick = () => pause(false); $('mute').onclick = () => { S.mute = !S.mute; save(); $('mute').textContent = S.mute ? 'Sound off' : 'Sound on'; };
$('quit').onclick = () => { if (online) online.leave(); else if (mode === 'daily') { G.over = 1; paused = false; finish(); } else if (mode === 'endless') { const { n, a, coins } = info; demo(); endlessOver(n, a, coins); } else { demo(); openWork(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'demo' && !paused && !online) pause(true); });

// ---------- drawing ----------
// One pixel size for everything: the court is drawn small, where 1 is one pixel of the art, and then the whole picture is blown up by a whole number.
let ox = 0, oy = 0, VW = 1, VH = 1, dpr = 1, zoom = 1;
function size() { dpr = Math.min(3, devicePixelRatio || 1); const w = cv.clientWidth * dpr, h = cv.clientHeight * dpr; if (!w || !h) return;
  // How many screen pixels one art pixel gets. A fight fills the screen with the court. Menus use a smaller pixel, court included, so they stay a normal size on a big screen.
  const fit = Math.min(w / 320, h / 190), least = w / 480, whole = Math.max(1, Math.floor(fit * .8), Math.ceil(least)), menu = Math.max(Math.round((touch ? 1.1 : 1.4) * dpr), dpr < 1 ? 1 : 2, Math.ceil(h / 640)), s = mode === 'demo' ? touch && h > w ? fit : Math.min(fit, menu) : !touch && whole <= fit ? whole : Math.max(fit, least); VW = Math.round(w / s); VH = Math.round(h / s); zoom = Math.max(1, Math.ceil(s - .05)); if (low.width !== VW || low.height !== VH || cv.width !== VW * zoom) { low.width = VW; low.height = VH; cv.width = VW * zoom; cv.height = VH * zoom; }
  const portrait = VH > 300; let deep = Math.max(20, Math.min(70, VH * .17)); if (mode === 'demo') deep = portrait ? VH * .5 : deep; ox = Math.round((VW - 320) / 2); oy = Math.round(VH - Math.min(deep, 118)); if (mode === 'demo' && portrait) oy = Math.round(VH * .465);
  document.documentElement.style.setProperty('--p', s / dpr + 'px'); document.body.classList.toggle('tiny', mode !== 'demo' && s / dpr > 2); }
const ro = new ResizeObserver(size); ro.observe($('stage'));
const big = new WeakMap(); // pictures drawn larger than they are get redrawn with smooth edges at double size first, so their pixels don't grow
function double(P) { let k = big.get(P); if (k) return k; const w = P.im.width, h = P.im.height; k = document.createElement('canvas'); k.width = w; k.height = h; let x = k.getContext('2d'); x.drawImage(P.im, 0, 0); const a = new Uint32Array(x.getImageData(0, 0, w, h).data.buffer), fw = w / P.n; k.width = w * 2; k.height = h * 2; const d = x.createImageData(w * 2, h * 2), o = new Uint32Array(d.data.buffer);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = a[j * w + i], u = j ? a[(j - 1) * w + i] : 0, n = j < h - 1 ? a[(j + 1) * w + i] : 0, l = i % fw ? a[j * w + i - 1] : 0, r = (i + 1) % fw ? a[j * w + i + 1] : 0, q = (j * 4 * w) + i * 2, ok = u !== n && l !== r; o[q] = ok && l === u ? l : e; o[q + 1] = ok && u === r ? r : e; o[q + w * 2] = ok && l === n ? l : e; o[q + w * 2 + 1] = ok && n === r ? r : e; }
  x.putImageData(d, 0, 0); big.set(P, k); return k; }
function put(x, P, f, dx, dy, dw = P.w, dh = P.h) { const im = dh > P.im.height ? double(P) : P.im, fw = im.width / P.n; x.imageSmoothingEnabled = false; x.drawImage(im, fw * f, 0, fw, im.height, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh)); }
// Round shapes in whole pixels, because the canvas would blur their edges.
function hoop(x, y, r, w, a0 = 0, a1 = 7) { x = Math.round(x); y = Math.round(y); const R = Math.ceil(r), T = Math.PI * 2, span = a1 - a0; a0 = (a0 % T + T) % T; for (let j = -R; j < R; j++) { let n = 0; for (let i = -R; i <= R; i++) { const d = Math.hypot(i + .5, j + .5), on = i < R && d <= r && d > r - w && (span >= T || ((Math.atan2(j + .5, i + .5) - a0) % T + T) % T <= span); if (on) n++; else if (n) { c.fillRect(x + i - n, y + j, n, 1); n = 0; } } } }
const disc = (x, y, r) => hoop(x, y, r, r + 1);
function oval(x, y, rx, ry) { x = Math.round(x); y = Math.round(y); for (let j = -Math.round(ry); j < Math.round(ry); j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - ((j + .5) / ry) ** 2))); c.fillRect(x - w, y + j, w * 2, 1); } }
function ballImg(b) { const P = pic[b.art]; if (!P || !b.tint) return P; let t = tints.get(b.id); if (!t) { const k = document.createElement('canvas'); k.width = P.im.width; k.height = P.im.height; const x = k.getContext('2d'); x.drawImage(P.im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .45; x.fillStyle = b.tint; x.beginPath(); x.moveTo(0, 0); x.lineTo(k.width, 0); x.lineTo(0, k.height); x.fill(); t = Object.assign({}, P, { im: k }); tints.set(b.id, t); } return t; }
const UP = ['ball_redlight', 'ball_ghost', 'ball_shadow']; // faces and words stay the right way up
const PAINT = { superb: '#e07cc0', redlight: '#d81616', triplets: '#e8dc1e', snow: '#5a78e6', bee: '#6cc030' }; // the colors on Color Palette
// Shadow's black spiral: two arms turning around the ball, and a corkscrew behind it. Drawn in square pixels like everything else.
let specks = [], speckT = -1; // bits that fly off Shadow, or off any ball you swap, and fade
function burst(x, y, cols) { for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28, v = 1.2 + Math.random() * 2; specks.push({ x: x + Math.cos(a) * 9, y: y + Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, n: 14 + Math.random() * 14, s: i % 3 + 1, a: 1, c: cols[i % cols.length] }); } }
function shed() { if (speckT === G.t) return; const on = G.t > speckT - 30; speckT = G.t; if (!on) specks = []; for (const p of specks) { p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy = p.vy * .93 + .02; p.n--; } specks = specks.filter(p => p.n > 0);
  for (const b of G.balls) if (b.live >= 0 && C.has(b, 'shadow') && specks.length < 160) for (let i = 0; i < (b.t < 3 ? 9 : 3); i++) { const a = Math.random() * 6.28, v = (b.t < 3 ? 1.5 : .7) * (.4 + Math.random()); specks.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a + 1.3) * v + b.vx * .15, vy: Math.sin(a + 1.3) * v, n: 16 + Math.random() * 18, s: Math.random() < .3 ? 3 : Math.random() < .6 ? 2 : 1, a: b.fake ? .55 : 1 }); } }
function drawSpecks() { for (const p of specks) { c.fillStyle = p.c || '#000'; c.globalAlpha = p.a * Math.min(1, p.n / 14); c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } c.globalAlpha = 1; }
function spiral(b, t) {
  const dot = (x, y, s) => c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s), turn = G.t * .32 * (b.vx < 0 ? -1 : 1); c.fillStyle = '#000'; const a = b.fake ? .55 : 1;
  for (let k = 0; k < 2; k++) for (let i = 0; i < 30; i++) { const w = i / 29, an = turn - w * 4.2 + k * Math.PI, d = b.r + 1 + w * 10; c.globalAlpha = a * (1 - w * .6); dot(b.x + Math.cos(an) * d, b.y + Math.sin(an) * d, w < .35 ? 3 : w < .75 ? 2 : 1); }
  for (let i = 1; i < t.length; i++) { const [x0, y0] = t[i - 1], [x1, y1] = t[i], m = Math.hypot(x1 - x0, y1 - y0) || 1; if (m > 30) continue; for (let j = 0; j < 4; j++) { const f = i + j / 4, w = f / t.length, x = x0 + (x1 - x0) * j / 4, y = y0 + (y1 - y0) * j / 4, o = Math.sin(f * 1.1 - G.t * .3) * (3 + b.r * .8 * w); c.globalAlpha = a * w * .9; for (const q of [o, -o]) dot(x - (y1 - y0) / m * q, y + (x1 - x0) / m * q, w > .6 ? 3 : 2); } }
  c.globalAlpha = 1;
}
const ring = (b, x, y, r) => { if (!b.mix) return; c.fillStyle = PAINT[b.mix]; hoop(x, y, r + 3, 2); };
// A spinning ball: the drawing turns inside its own outline, so the edge stays clean. Balls that aren't round turn a quarter at a time.
const spins = new WeakMap();
function spun(P, k) { let l = spins.get(P); if (!l) spins.set(P, l = []); if (l[k]) return l[k]; const w = P.im.width, h = P.im.height, m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d'); x.drawImage(P.im, 0, 0); const d = x.getImageData(0, 0, w, h), a = new Uint32Array(d.data.buffer), o = a.slice(), has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && a[j * w + i] >>> 24 > 99, edge = (i, j) => !has(i - 1, j) || !has(i + 1, j) || !has(i, j - 1) || !has(i, j + 1);
  let off = 0, all = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (has(i, j)) { all++; if (!has(h - 1 - j, i)) off++; } const round = w === h && off < all * .03, t = (round ? k : Math.round(k / 4) * 4) * Math.PI / 8, u = Math.cos(t), v = Math.sin(t), c1 = (w - 1) / 2, c2 = (h - 1) / 2;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let X = (i - c1) * u + (j - c2) * v, Y = (j - c2) * u - (i - c1) * v, q = [Math.round(X + c1), Math.round(Y + c2)]; if (round) { if (!has(i, j) || edge(i, j)) continue; for (let n = 0; n < 5 && (!has(...q) || edge(...q)); n++) { X *= .92; Y *= .92; q = [Math.round(X + c1), Math.round(Y + c2)]; } } o[j * w + i] = has(...q) ? a[q[1] * w + q[0]] : 0; }
  a.set(o); x.putImageData(d, 0, 0); return l[k] = Object.assign({}, P, { im: m }); }
function drawBall(x, b, bx, by, r, spin) { let P = ballImg(b); if (!P) return; const k = UP.includes(b.art) ? 0 : (Math.round(spin / Math.PI * 8) % 16 + 16) % 16; if (k) P = spun(P, k); const d = Math.round(r * 12 / 11) * 2; put(x, P, 0, Math.round(bx) - d / 2, Math.round(by) - d / 2, d, d); }
function look(p) { // which animation and frame
  if (p.hp <= 0) return ['out', Math.min(.99, G.overT / 26)]; if (G.over === p.i) return ['win', G.overT / 16 % 1]; if (p.hurt > 5) return ['hurt', 0]; if (p.dash) return ['dodge', 1 - p.dash / (C.T.dashT + 1)]; if (p.wind) return ['windup', G.t / 12 % 1]; if (p.thrown) return ['throw', 1 - p.thrown / 15]; if (p.grab) return ['catch', 0];
  if (p.y < 0) return ['jump', p.vy < 0 ? 0 : .99]; if (Math.abs(p.vx) > .5) return ['run', p.run / 54 % 1]; return ['idle', G.t / 48 % 1]; }
function glow(b, x, y, r) { if (!b.heat) return; const f = G.t % 6 < 3 ? 1.5 : 0; for (const [e, k] of [[3 + b.heat * 1.6 + f, '#ff6b2c'], [1.5 + b.heat * .8 + f, '#ffd23d']]) { c.fillStyle = k; disc(x, y, r + e + 1); } }
function figure(x, P, n, f, hat) { if (!P) return; put(x, P, Math.min(P.n - 1, Math.floor(f * P.n)), -P.w / 2, -P.h); const H = pic['hat_' + hat], at = HEADS[n]; if (!H || !at) return; const [hx, hy, turn] = at[Math.min(at.length - 1, Math.floor(f * at.length))]; x.save(); x.translate(hx - P.w / 2, hy - P.h); x.rotate(turn * Math.PI / 180); put(x, H, 0, -H.w / 2, -H.h); x.restore(); }
function man(p) {
  const [n, f] = look(p), d = wear[p.i], P = p.i && mode !== 'online' && pic['rival_' + n] || heroPic(n, d.col || 'red'); if (!P) return; let face = p.face; if (n === 'run' && !p.hold && p.vx * face < 0) face = -face; if (n === 'dodge' && p.dashDir) face = p.dashDir;
  if (p.inv && !p.dash && p.hp > 0 && G.over < 0 && G.t % 8 < 3) c.globalAlpha = .35; c.save(); c.translate(Math.round(p.x), Math.round(p.y) + 2); c.scale(face, 1); figure(c, P, n, f, d.hat); c.restore(); c.globalAlpha = 1;
  if (p.hold && p.hp > 0) { const b = p.hold, w = n === 'windup', bx = p.x + p.face * (w ? -19 : 19), by = p.y - (w ? 34 : 15); if (!(p.clock < 120 && p.clock % 16 < 6)) glow(b, bx, by, Math.min(b.r, 11)), drawBall(c, b.def, bx, by, Math.min(b.r, 11), 0), ring(b, bx, by, Math.min(b.r, 11)); }
  if (p.wind && p.i) alarm(p.x, p.y - 56, p.spin ? SPIN[p.spin + 1] : '#ffd23d'); else if (p.hold && p.clock < 120 && !p.wind && G.over < 0) label(String(Math.ceil(p.clock / 60)), p.x, p.y - 44, '#fffaee');
}
// The letters are made of blocks 75 / 1400 of the font size wide, so this size makes one block one pixel.
function label(t, x, y, f) { c.font = `${1400 / 75}px "Jersey 10",monospace`; c.textAlign = 'left'; x = Math.round(x - c.measureText(t).width / 2); y = Math.round(y); c.fillStyle = '#000'; for (const [i, j] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) c.fillText(t, x + i, y + j); c.fillStyle = f; c.fillText(t, x, y); }
function alarm(x, y, f) { x = Math.round(x); y = Math.round(y); c.fillStyle = '#000'; c.fillRect(x - 3, y, 6, 11); c.fillRect(x - 3, y + 11, 6, 6); c.fillStyle = f; c.fillRect(x - 2, y + 1, 4, 9); c.fillRect(x - 2, y + 12, 4, 4); }
const SPIN = ['#6fe0ff', '#fffaee', '#ff8a3d']; // backspin, flat, topspin
const trail = new Map(); let last = 0, beat = 1; // beat = how many 60ths of a second this screen refresh covers
const mixNow = f => { const put = [...G.p, ...G.balls].map(o => { const x = o.x, y = o.y; if (o.px !== undefined && Math.abs(o.px - x) < 30) { o.x = o.px + (x - o.px) * f; o.y = o.py + (y - o.py) * f; } return [o, x, y]; }); return () => { for (const [o, x, y] of put) { o.x = x; o.y = y; } }; };
// The floor, with its front planks repeated for tall screens. Tiles to the sides of the court leave out the center line.
const floors = new WeakMap(); function floor(P, side) { let l = floors.get(P); if (!l) floors.set(P, l = []); const n = +side; if (l[n]) return l[n]; const k = l[n] = document.createElement('canvas'); k.width = 480; k.height = 580; const x = k.getContext('2d'); put(x, P, 0, 0, 0, 480, 120); if (side) x.drawImage(k, 90, 0, 30, 120, 225, 0, 30, 120); for (let y = 120; y < 580; y += 46) x.drawImage(k, 0, 74, 480, 46, 0, y, 480, 46); return k; }
function draw() {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1c5560'; c.fillRect(0, 0, VW, VH); let sx = 0, sy = 0; if (shake > 0) { if (!calm) { sx = (Math.random() - .5) * shake * .7; sy = (Math.random() - .5) * shake * .5; } shake -= .6 * beat; }
  c.setTransform(1, 0, 0, 1, Math.round(ox + sx), Math.round(oy + sy));
  for (let x = -80 - 480 * Math.max(0, Math.ceil((ox - 90) / 480)); x < VW - ox + 10; x += 480) { if (pic.court_wall) put(c, pic.court_wall, 0, x, -430, 480, 420); if (pic.court_floor) c.drawImage(floor(pic.court_floor, x !== -80), x, -10); }
  for (const z of G.ice) if (pic.fx_ice) { c.globalAlpha = Math.min(1, z.t / 40); put(c, pic.fx_ice, 0, z.x - 36, -4, 72, 10); c.globalAlpha = 1; }
  c.fillStyle = '#26163055'; const sh = (x, w, h = 3) => oval(x, 2, w, h); for (const p of G.p) { const k = 1 - .7 * Math.min(1, Math.max(0, -p.y) / 46); sh(p.x, 12 * k, 1 + 2 * k); } for (const b of G.balls) if (b.held < 0) sh(b.x, b.r * .8);
  man(G.p[1]); man(G.p[0]);
  if (steady()) { const sp = lean(), pts = C.path(G, G.p[0], aiming.v, sp); pts.forEach(([x, y], i) => { c.globalAlpha = 1 - i / (pts.length + 2); c.fillStyle = '#261630'; x = Math.round(x); y = Math.round(y); c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = SPIN[sp + 1]; c.fillRect(x - 1, y - 1, 3, 3); }); c.globalAlpha = 1; }
  if (!paused && G.stop <= 0) shed(); drawSpecks(); for (const b of G.balls) { if (b.held >= 0) { trail.delete(b.id); continue; } let t = trail.get(b.id); if (!t) trail.set(b.id, t = []); if (b.live >= 0 && !C.hidden(b)) { if (!paused && G.stop <= 0 && t.at !== G.t) { t.at = G.t; t.push([b.x, b.y]); } if (t.length > 9) t.shift(); c.fillStyle = b.mix ? PAINT[b.mix] : b.spun ? SPIN[b.spun + 1] : b.live ? '#c9d8ff' : '#fff0b0'; if (C.has(b, 'shadow')) spiral(b, t); else t.forEach(([x, y], i) => { c.globalAlpha = i / 16; disc(x, y, b.r * (.35 + i * .06)); }); c.globalAlpha = 1; } else t.length = 0;
    if (!C.hidden(b)) { if (b.fuse && b.fuse % 8 < 4) { c.fillStyle = '#fffaee'; disc(b.x, b.y, b.r + 4); } const j = b.stopped ? Math.sin(G.t) * 1.2 : 0; glow(b, b.x + j, b.y, b.r); if (b.pull) hole(b); if (b.chick && pic.fx_chick) { c.save(); c.translate(b.x, 1); c.scale(b.vx < 0 ? -1 : 1, 1); put(c, pic.fx_chick, Math.floor(G.t / 6) % pic.fx_chick.n, -12, -24, 24, 24); c.restore(); } else { if (b.ported && b.stopped) { c.fillStyle = '#a09cf8'; hoop(b.x, b.y, b.r + 6, 3); } if (b.fake) { c.globalAlpha = .6; c.fillStyle = '#000'; disc(b.x, b.y, b.r + 1); c.globalAlpha = 1; } else { drawBall(c, b.def, b.x + j, b.y, b.r, b.spin); ring(b, b.x + j, b.y, b.r); } } if (b.spun && b.live >= 0) { c.fillStyle = SPIN[b.spun + 1]; for (const a of [0, Math.PI]) hoop(b.x, b.y, b.r + 4, 2, b.spin + a, b.spin + a + 1.3); } } }
  if (trail.size > 40) trail.clear();
  shade(); for (const b of G.balls) if (b.pot > 0) label((b.pot / 60).toFixed(1), b.held < 0 ? b.x : G.p[b.held].x, b.held < 0 ? b.y - b.r - 5 : G.p[b.held].y - 44, b.pot < 90 && b.pot % 12 < 6 ? '#ff6a4f' : '#ffd23d');
  for (const p of G.p) if (p.dizzy > 0 && p.hp > 0) for (let i = 0; i < 3; i++) { const a = G.t * .13 + i * 2.1, x = Math.round(p.x + Math.cos(a) * 13), y = Math.round(p.y - 40 + Math.sin(a) * 4); c.fillStyle = '#261630'; c.fillRect(x - 3, y - 3, 6, 6); c.fillStyle = '#ffd23d'; c.fillRect(x - 2, y - 2, 4, 4); }
  for (const f of fx) { const P = pic[f.k]; if (P && f.rise) { put(c, P, 0, f.x - 8, f.y - 8 - f.t * .5, 16, 16); if (f.t > f.rise) f.dead = true; } else if (P) { const n = Math.floor(f.t / 4); if (n < P.n) { const w = P.w * f.s; put(c, P, n, f.x - w / 2, f.y - w / 2, w, w); } else f.dead = true; } else f.dead = true; if (!paused) f.t += beat; } fx = fx.filter(f => !f.dead);
  out.imageSmoothingEnabled = false; out.drawImage(low, 0, 0, cv.width, cv.height);
}
let dark = 0, dk = null; // Lights Out, and the cool tint of low gravity
function hole(b) { for (let i = 0; i < 3; i++) { const k = 1 - (G.t * .03 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = i ? '#b06bff' : '#ff9a4a'; hoop(b.x, b.y, b.r + k * 38, 2); } c.globalAlpha = 1; }
function shade() {
  if (G.moon > 0) { c.globalAlpha = Math.min(.26, G.moon / 90); c.fillStyle = '#2b2a7a'; c.fillRect(-ox - 20, -oy - 20, VW + 40, VH + 40); c.globalAlpha = 1; }
  const on = G.balls.some(b => b.live >= 0 && C.has(b, 'lights')); dark = Math.max(0, Math.min(1, dark + (on ? .12 : -.08) * beat)); if (!dark) return;
  const w = VW, h = VH; if (!dk) dk = document.createElement('canvas'); if (dk.width !== w || dk.height !== h) { dk.width = w; dk.height = h; } const x = dk.getContext('2d'), X = ox, Y = oy; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.fillStyle = `rgba(12,6,24,${.93 * dark})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
  const lamp = (a, b, r) => { const g = x.createRadialGradient(a + X, b + Y, r * .3, a + X, b + Y, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(a + X - r, b + Y - r, r * 2, r * 2); }; lamp(G.p[0].x, G.p[0].y - 20, 46); lamp(G.p[1].x, G.p[1].y - 20, 30); for (const b of G.balls) if (b.live >= 0 && !C.hidden(b)) lamp(b.x, b.y, 30);
  c.drawImage(dk, -X, -Y);
}
const colOf = id => (B.byId(id) || {}).col || '#e23b2e'; let nextShown = null;
function nextBall() { const n = mode === 'demo' ? -1 : C.upNext(G.p[0]), d = n < 0 ? null : G.p[0].kit[n], k = d ? d.id : ''; if (k !== nextShown) { nextShown = k; document.body.classList.toggle('kit', !!d); if (d) { mini($('npic'), d); ballPic($('spic'), d); } } const off = !C.canSwap(G.p[0]); $('next').classList.toggle('off', off); $('N').classList.toggle('off', off); }
function hud() { nextBall(); const p = G.p, k = p.map(q => q.hp + '/' + q.max).join() + mode + (info.n || 0) + (online ? online.name() : '') + document.body.classList.contains('tiny'); if (k !== hpShown && mode !== 'demo') { hpShown = k; p.forEach((q, i) => $('h' + i).replaceChildren(...Array.from({ length: q.max }, (_, j) => { const id = (i ? q.max - 1 - j : j) < q.hp ? 'ui_heart' : 'ui_heart_empty'; return Object.assign(new Image(), { src: document.body.classList.contains('tiny') ? `assets/${id}_small.png` : url[id] || '', alt: '' }); }))); $('n1').textContent = mode === 'endless' ? `Rival ${info.n + 1}` : online ? online.name() : 'Rival'; }
  const a = p[0].hold ? 'throw' : 'catch', w = a === 'catch' ? 'time it' : steady() ? ['Backspin', 'lean for spin', 'Topspin'][lean() + 1] : 'drag to aim'; if ($('as').textContent !== w) $('as').textContent = w; if (a !== actIcon) { actIcon = a; $('ia').src = url['ui_' + a] || ''; $('al').textContent = a === 'throw' ? 'Throw' : 'Catch'; A.classList.toggle('grab', a === 'catch'); } }
function loop(t) { requestAnimationFrame(loop); const d = Math.min(100, t - last); last = t; beat = d / (1000 / 60); if (!paused) { clock += online ? d * online.rate() : d; while (clock >= 1000 / 60) { clock -= 1000 / 60; tick(); } if (online) online.flush(); } const undo = paused ? null : mixNow(clock / (1000 / 60)); draw(); undo && undo(); hud(); }
let ff = 0; const flip = setInterval(() => { if ($('work').hidden) return; ff++; for (const k of document.querySelectorAll('#alist canvas')) { const P = pic[k.dataset.id]; if (!P || P.n < 2) continue; const x = k.getContext('2d'); x.clearRect(0, 0, k.width, k.height); x.imageSmoothingEnabled = false; const w = P.im.width / P.n; x.drawImage(P.im, w * (calm ? 0 : ff % P.n), 0, w, P.im.height, 0, 0, k.width, k.height); } }, 160);
// On the public site the Workshop (day skipping, test fights, art loading) is hidden. Add #workshop to the address to open it.
const wantWork = () => location.hash === '#workshop'; $('bwork').hidden = /github\.io$/.test(location.hostname) && !wantWork(); addEventListener('hashchange', () => { if (wantWork()) { $('bwork').hidden = false; if (mode === 'demo') openWork(); } });
markDone(); demo(); home(); loadAll().then(() => { size(); if (!$('title').hidden) home(); }); requestAnimationFrame(loop);
window.Game = { kit, names, figure, heroPic, $, C, B, S, show, say, snd, show1, demo, home, size, sheet, owns, openLocker, pause, music, clear() { fx = []; specks = []; shake = 0; trail.clear(); },
  look: () => mine2(), begin(o, g) { online = o; start('online', { foe: o.foe, a: B.RED, b: B.RED, seed: 1, skill: 0, say: o.say }); G = g; hpShown = ''; }, end() { online = null; }, set G(g) { G = g; },
  presses() { return { l: K.l, r: K.r, jump: K.jump, jumpP, dashP, grabP, swapP, thr, aim: steady() }; }, used() { jumpP = dashP = grabP = swapP = false; thr = null; }, get mode() { return mode; } };
window.DD = { get G() { return G; }, get S() { return S; }, tick, pic, brain: C.brain, think: C.think, pilot(k) { ai0 = k === null ? null : C.brain(k, Math.random); }, get mode() { return mode; } }; // for testing
}
