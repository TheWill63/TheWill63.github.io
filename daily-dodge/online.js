// Playing a friend. The two phones talk straight to each other (PeerJS finds the other phone, then steps out of the way).
{
const { $, C, B, S } = Game, VERSION = 7, PRE = 'dailydodge-v1-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ', HOME = 'https://thewill63.github.io/daily-dodge/';
const canPlay = /github\.io$|^localhost$/.test(location.hostname) || !!window.PEER_OPTS; // claude.ai doesn't let a page talk to another phone
let friend = { hat: '', col: 'blue' }; const meet = l => { friend = { hat: l && HATS.some(h => h.id === l.hat) ? l.hat : '', col: l && COLORS.some(c => c.id === l.col) ? l.col : 'blue' }; };
let fast = null, ping = 0, way = '';
let peer = null, conn = null, host = false, code = '', turn = 0, sess = null, round = 0, wins = [0, 0], theirs = null, again = [false, false], heard = 0, seen = [], told = false, playing = false, wait = 0;
const myKit = () => Game.kit().map(b => b.id), clean = k => { const l = Array.isArray(k) ? [...new Set(k)].filter(id => typeof id === 'string' && B.byId(id)).slice(0, 3) : []; return l.length ? l : ['rubber']; }, link = () => `${canPlay ? location.origin + location.pathname : HOME}#vs-${code}`;
const later = (f, ms) => { const t = turn; setTimeout(() => { if (t === turn) f(); }, ms); };
const send = m => { if (conn && conn.open) try { conn.send(m); } catch (e) { console.warn('send', e.message); } };
const quick = m => { if (m.k !== 'i' || !fast || fast.readyState !== 'open') return send(m); if (fast.bufferedAmount < 3000) try { fast.send(JSON.stringify(m)); } catch (e) {} };
async function route(pc) { try { const s = await pc.getStats(); let p = null; s.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.nominated || r.selected)) p = r; }); if (p) way = [p.localCandidateId, p.remoteCandidateId].some(i => s.get(i)?.candidateType === 'relay') ? 'through a relay' : 'direct'; } catch (e) {} }
function close() { turn++; fast = null; if (conn) { send({ k: 'bye' }); const c = conn; setTimeout(() => c.close(), 200); } const p = peer; if (p) setTimeout(() => p.destroy(), 300); peer = conn = sess = theirs = null; playing = false; Game.end(); if (/^#vs-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
function card(title, text, o = {}) { $('vtitle').textContent = title; $('vtext').textContent = text; $('vcode').hidden = !o.code; $('vcode').textContent = o.code || ''; $('vjoin').hidden = !o.join; $('vball').textContent = o.ball ? `You bring ${Game.names()}. Change ${S.kit.length > 1 ? 'them' : 'it'} in the locker.` : '';
  $('vbtns').replaceChildren(...(o.btns || []).map(([t, k, f]) => { const e = document.createElement('button'); e.textContent = t; e.className = k; e.onclick = () => f(e); return e; })); Game.show('vs'); }
const back = ['Back', '', () => { close(); Game.home(); }], fail = (t, x) => { close(); if (Game.mode !== 'demo') Game.demo(); card(t, x, { btns: [['Try again', 'go', menu], ['Home', '', Game.home]] }); };
function menu() {
  if (!canPlay) return card('Play a friend', 'Online only works on the website. Open this address in your browser:', { btns: [['Open the website', 'go', () => window.open(HOME, '_blank', 'noopener')], ['Copy the address', '', e => copy(HOME, e)], ['Back', '', Game.home]] });
  card('Play a friend', 'Start a match and send your friend the link, or type in their code.', { join: true, ball: true, btns: [['Start a match', 'go', create], back] }); }
const copy = (t, e) => navigator.clipboard.writeText(t).then(() => { e.textContent = 'Copied'; }, () => { e.textContent = 'Couldn\'t copy'; });
let lib = null; const load = () => lib || (lib = new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(Error('load')); }; document.head.append(s); }));
const opts = () => Object.assign({ debug: 0 }, window.PEER_OPTS);

// ---------- the player who starts it ----------
async function create() { close(); host = true; wins = [0, 0]; const t = turn; card('One second', 'Setting up your match.', { btns: [back] }); try { await load(); } catch (e) { return fail('No connection', 'Check your internet and try again.'); } if (t === turn) open(Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('')); }
function open(c, tries = 0) { const t = turn; code = c; peer = new Peer(PRE + c, opts());
  peer.on('open', () => { if (t === turn && !conn) invite(); });
  peer.on('connection', x => { if (t !== turn) return x.close(); if (conn) { x.on('open', () => { x.send({ k: 'full' }); setTimeout(() => x.close(), 500); }); return; } attach(x); });
  peer.on('disconnected', () => { if (t === turn && !document.hidden) later(relink, 1500); });
  peer.on('error', e => { if (t !== turn || conn && conn.open) return; if (e.type === 'unavailable-id') { peer.destroy(); if (tries < 6) later(() => open(c, tries + 1), 2000); else create(); } else setTimeout(() => { if (t === turn && !conn && peer && peer.destroyed) fail('Can\'t reach the match finder', 'It may be your internet, or it may be down for a bit.'); }, 50); }); }
function relink() { if (peer && !peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) relink(); }); // sending the link means leaving the page, which drops the line on a phone
function invite() { const share = navigator.share && matchMedia('(pointer:coarse)').matches; card('Send this to your friend', 'Then come back here and keep this page open. The match starts when they join.', { code, ball: false, btns: [[share ? 'Send the link' : 'Copy the link', 'go', e => { if (share) navigator.share({ title: 'Daily Dodge', text: 'Play me in Daily Dodge', url: link() }).catch(() => {}); else copy(link(), e); }], ...(share ? [['Copy the link', '', e => copy(link(), e)]] : []), back] }); }

// ---------- the player who joins ----------
async function join(c) { c = c.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) return card('Play a friend', 'A code is five letters.', { join: true, ball: true, btns: [['Start a match', 'go', create], back] });
  close(); host = false; code = c; wins = [0, 0]; const t = turn, t0 = Date.now(); card('Joining', `Looking for match ${c}.`, { btns: [back] }); try { await load(); } catch (e) { return fail('No connection', 'Check your internet and try again.'); } if (t !== turn) return;
  peer = new Peer(opts()); let n = 0; const dial = () => { const my = ++n, x = peer.connect(PRE + c, { reliable: false, serialization: 'json' }); if (!x) return again1(); x.on('open', () => { if (t === turn && !conn) attach(x); }); later(() => { if (!conn && my === n) { x.close(); if (Date.now() - t0 > 40000) fail('Couldn\'t connect', 'Your two networks won\'t talk to each other. School and dorm wifi often blocks this. Try phone data on one side.'); else dial(); } }, 14000); };
  const again1 = () => { n++; if (Date.now() - t0 > 120000) fail('Nobody there', 'That match isn\'t open. Ask your friend for a new link.'); else { card('Joining', 'Your friend isn\'t on the game page right now. This keeps trying, so tell them to go back to it.', { btns: [back] }); later(dial, 2500); } };
  peer.on('open', () => { if (t === turn && !conn) dial(); }); peer.on('disconnected', () => { if (t === turn && !conn) later(relink, 1500); });
  peer.on('error', e => { if (t !== turn || conn) return; if (e.type === 'peer-unavailable') again1(); else setTimeout(() => { if (t === turn && !conn && peer && peer.destroyed) fail('Can\'t reach the match finder', 'It may be your internet, or it may be down for a bit.'); }, 50); }); }

// ---------- once the two are connected ----------
function attach(x) { conn = x; const t = turn; heard = performance.now(); theirs = null; x.on('data', m => { if (t === turn && m && typeof m === 'object') { heard = performance.now(); got(m); } }); // presses go on their own channel that never waits to resend a lost one, because the next message repeats it anyway
  const line = () => { fast = null; way = ''; try { const pc = x.peerConnection, ch = pc.createDataChannel('fast', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }); ch.onopen = () => { if (t === turn) fast = ch; }; ch.onclose = () => { if (fast === ch) fast = null; }; ch.onmessage = e => { if (t !== turn) return; let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (m && m.k === 'i') { heard = performance.now(); got(m); } }; later(() => route(pc), 4000); } catch (e) { console.warn('fast', e.message); } }; x.on('close', () => { if (t === turn) gone(); }); x.on('error', () => {}); const hi = () => { line(); send({ k: 'hi', v: VERSION, kit: myKit(), look: Game.look() }); }; if (x.open) hi(); else x.on('open', hi); later(() => { if (!theirs) gone(); }, 20000); }
const gone = () => fail('They left', wins[0] + wins[1] ? `You won ${wins[0]}, they won ${wins[1]}.` : 'The connection to your friend ended.');
function got(m) {
  if (m.k === 'i' || m.k === 's') { if (sess) sess.get(m); }
  else if (m.k === 'hi') { if (m.v !== VERSION) return fail('Different versions', 'One of you has an older copy of the game. Both refresh the page and try again.'); theirs = clean(m.kit); meet(m.look); if (host) begin(); }
  else if (m.k === 'go' && !host && Number.isInteger(m.n) && m.n > round - (sess ? 0 : 1e9)) { play(m.n, clean(m.a), clean(m.b), m.seed >>> 0); }
  else if (m.k === 'again') { theirs = clean(m.kit); again[1] = true; if (again[0]) { if (host) begin(); } else if ($('over').hidden === false) $('onext').textContent = 'Your friend wants a rematch.'; }
  else if (m.k === 'full') fail('Match is full', 'Two people are already playing that one.'); else if (m.k === 'bye') gone();
}
function begin() { const n = round + 1, seed = Math.floor(Math.random() * 1e9), a = myKit(); send({ k: 'go', n, a, b: theirs, seed }); play(n, a, theirs, seed); }
function play(n, a, b, seed) { a = a.map(B.byId); b = b.map(B.byId); round = n; again = [false, false]; seen = []; told = false; playing = true; wait = 0; const me = host ? 0 : 1; sess = new Net.Session({ core: C, me, byId: B.byId, round: n, send: quick, g: C.create({ ballA: a[0], ballB: b[0], kit0: a, kit1: b, seed, wind0: 9, wind1: 9, late: 5 }) }); heard = performance.now(); Game.clear(); Game.begin({ foe: friend, tick, leave, rate: () => sess ? sess.rate() : 1, flush: () => sess && sess.push(), name: () => { if (sess && sess.f % 60 === 0) ping = Math.round(sess.rtt); return ping ? `Friend, ${ping} ms` : 'Friend'; }, say: 'Dodge!' }, view()); }
const view = () => host ? sess.shown() : C.mirror(sess.shown());
const BIG = ['hit', 'catch', 'throw', 'boom', 'clash', 'steal', 'slip', 'hatch', 'pull'];
function fresh(e) { const key = e.k + (e.i === undefined ? '' : e.i); if (seen.some(o => o.key === key && Math.abs(o.at - e.at) < 11 && (e.old || BIG.includes(e.k)))) return false; seen.push({ key, at: e.at }); if (seen.length > 60) seen.shift(); return true; } // a replayed moment is only shown once
function tick() {
  if (!sess) return; const k = Game.presses(); if (!host) { [k.l, k.r] = [k.r, k.l]; if (k.thr && k.thr.x !== undefined) k.thr = Object.assign({}, k.thr, { x: -k.thr.x }); }
  const r = sess.tick(k), quiet = performance.now() - heard; if (quiet > 10000) return gone(); wait = r.waited ? wait + 1 : 0; if (wait > 40 && wait % 60 === 41) Game.say('Waiting for them', 1100); if (r.used) Game.used();
  Game.G = view(); for (const e of r.ev) if (fresh(e)) { if (!host) { if (e.x !== undefined) e.x = C.W - e.x; if (e.i !== undefined) e.i = 1 - e.i; } Game.show1(e, true, Game.snd); }
  const w = sess.result(); if (w >= 0 && !told) { told = true; Game.say(w === sess.me ? 'You got them!' : 'You\'re out!', 1500); } if (w >= 0 && sess.g.overT > 100 && playing) done(w === sess.me);
}
function done(won) { playing = false; wins[won ? 0 : 1]++; Game.snd(won ? 'win' : 'lose'); const s = sess, t = turn, n = round; // keep sending for a moment so the other phone sees the ending too
  let left = 40; const iv = setInterval(() => { if (t !== turn || round !== n || !left--) return clearInterval(iv); s.push(); }, 50); Game.end(); Game.demo(); result(won); }
function result(won) { Game.sheet(B.byId((won ? myKit() : theirs)[0]), won ? 'You win' : 'You lose', `You ${wins[0]}, them ${wins[1]}.`, again[1] ? 'Your friend wants a rematch.' : ping ? `Connection: ${ping} ms${way ? ', ' + way : ''}.` : '', [['Rematch', 'go', e => { if (again[0]) return; again[0] = true; e.textContent = 'Waiting for them'; e.disabled = true; send({ k: 'again', kit: myKit() }); if (again[1] && host) begin(); }], ['Leave', '', leave]]); }
function leave() { close(); Game.demo(); Game.home(); }
addEventListener('pagehide', () => send({ k: 'bye' }));
$('bvs').onclick = menu; $('vjoin').onsubmit = e => { e.preventDefault(); $('vin').blur(); join($('vin').value); };
const fromLink = () => { const m = /^#vs-([a-z]{5})$/i.exec(location.hash); if (m && canPlay && Game.mode === 'demo') join(m[1]); }; addEventListener('hashchange', fromLink); fromLink();
$('better').hidden = canPlay || !matchMedia('(pointer:coarse)').matches;
if (canPlay) document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.json' }));
window.Online = { get sess() { return sess; }, get code() { return code; }, get wins() { return wins; }, get fast() { return !!fast; }, get way() { return way; } }; // for testing
}
