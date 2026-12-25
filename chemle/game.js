{
const $ = id => document.getElementById(id);
const MAX = 6, KEY = 'chemle-v1', DAY1 = new Date(2026, 11, 24);
const el = s => ELEMENTS.find(e => e.s === s);
// Chemistry shorthand to HTML: _4 subscript, ^2- superscript, 3d5 superscript count.
const fmt = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/_(\d+|[a-z]+)/g, '<sub>$1</sub>').replace(/\^(\d*[+-]|\d+)/g, (m, x) => `<sup>${x.replace('-', '−')}</sup>`)
  .replace(/\b(\d[spdf])(\d{1,2})\b/g, '$1<sup>$2</sup>').replace(/(^|\s)-(?=\d)/g, '$1−');
const ionText = e => e.ions[0] === 'none' ? 'none' : e.ions.join(', ').replace(/-/g, '−');

/* ---------- dates and the daily pick ---------- */
const dayNum = (d = new Date()) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - DAY1) / 864e5) + 1;
function shuffled(list, seed) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function answerFor(n) {
  const i = ((n - 1) % ELEMENTS.length + ELEMENTS.length) % ELEMENTS.length;
  return shuffled(ELEMENTS, 7301 + Math.floor((n - 1) / ELEMENTS.length))[i];
}

/* ---------- saved progress ---------- */
// days[n] = {g: guesses, h: fits shown, c: clue shown, r: five card ids, a: answers}. cards[id] = [box, due day, last day seen].
let S = { days: {}, cards: {}, off: [], offAt: 0 };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
let cloud = null, timer = 0;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (cloud) { clearTimeout(timer); timer = setTimeout(() => cloud.set({ json: JSON.stringify(S) }).catch(() => {}), 800); }
}
function merge(o) {
  for (const n in o.days || {}) {
    const a = S.days[n], b = o.days[n];
    if (!a) { S.days[n] = b; continue; }
    if (b.g.length > a.g.length) { a.g = b.g; a.h = b.h; a.c = b.c; }
    if (b.a.length > a.a.length) { a.a = b.a; a.r = b.r; }
  }
  for (const id in o.cards || {}) if (!S.cards[id] || o.cards[id][2] > S.cards[id][2]) S.cards[id] = o.cards[id];
  if ((o.offAt || 0) > S.offAt) { S.off = o.off; S.offAt = o.offAt; }
}
async function connect() {
  try {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = user && await user.id();
    if (!db || !id) return;
    const doc = db.doc('data/users/' + id + '/chemle'), snap = await doc.get();
    if (snap.exists) merge(JSON.parse(snap.data().json));
    cloud = doc; save(); drawAll();
  } catch (e) {}
}

/* ---------- mystery element ---------- */
let today = dayNum(), practice = null, selected = null, animate = false, shade = '';
function day() { return S.days[today] = S.days[today] || { g: [], h: false, r: [], a: [] }; }
const round = () => practice || { ...day(), ans: answerFor(today) };
const num = (g, a, close) => g === a ? 'hit' : g === null || a === null ? 'miss' : (Math.abs(g - a) <= close + 1e-9 ? 'near' : 'miss') + (a > g ? ' up' : ' down');
function clues(g, a) {
  const same = g.ions.join() === a.ions.join();
  return [num(g.r, a.r, 15), num(g.en, a.en, .3), same ? 'hit' : g.ions.some(i => a.ions.includes(i)) ? 'near' : 'miss', g.type === a.type ? 'hit' : 'miss', g.state === a.state ? 'hit' : 'miss'];
}
const fits = (r, upto = r.g.length) => ELEMENTS.filter(e => r.g.slice(0, upto).every(s => e.s !== s && clues(el(s), e).join() === clues(el(s), r.ans).join()));
const over = r => r.g.includes(r.ans.s) || r.g.length >= MAX;

function known(r) {
  // Everything the guesses have already proved, so nobody has to hold it in their head.
  let k = { r: [null, null], en: [null, null] }, ions = null, share = [], notIons = [], type = null, notType = [], state = null, notState = [], noEn = null;
  r.g.map(el).forEach(g => {
    const c = clues(g, r.ans);
    [['r', c[0], g.r], ['en', c[1], g.en]].forEach(([f, v, x]) => {
      if (v === 'hit') { if (x === null) noEn = true; else k[f] = [x, x]; }
      else if (v.includes('up')) k[f][0] = Math.max(k[f][0] ?? -1, x);
      else if (v.includes('down')) k[f][1] = Math.min(k[f][1] ?? 1e9, x);
      else if (f === 'en') noEn = g.en !== null;
    });
    if (c[2] === 'hit') ions = ionText(g); else if (c[2] === 'near') share.push(ionText(g)); else notIons.push(ionText(g));
    if (c[3] === 'hit') type = g.type; else notType.push(g.type.toLowerCase());
    if (c[4] === 'hit') state = g.state; else notState.push(g.state.toLowerCase());
  });
  const range = ([lo, hi], d) => lo === hi && lo !== null ? lo.toFixed(d) : lo === null && hi === null ? '?' : lo === null ? 'under ' + hi.toFixed(d) : hi === null ? 'over ' + lo.toFixed(d) : lo.toFixed(d) + ' to ' + hi.toFixed(d);
  const uniq = a => [...new Set(a)];
  return [['Radius', range(k.r, 0)], ['Electronegativity', noEn === true ? 'none' : range(k.en, 2) === '?' && noEn === false ? 'has one' : range(k.en, 2)],
    ['Ions', ions || (share.length ? 'has ' + uniq(share)[0].replace(', ', ' or ') : notIons.length ? 'not ' + uniq(notIons).slice(0, 2).join(' or ') : '?')],
    ['Type', type || (notType.length ? 'not ' + uniq(notType).join(' or ') : '?')], ['At 25 °C', state || (notState.length ? 'not ' + uniq(notState).join(' or ') : '?')]];
}
function drawLabel(r) {
  const dl = list => '<dl>' + list.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') + '</dl>';
  if (!over(r)) {
    const n = fits(r).length;
    $('label').className = '';
    $('label').innerHTML = `<div class="top"><span>?</span><span>${r.g.length ? n + (n === 1 ? ' element fits' : ' elements fit') : ELEMENTS.length + ' possible'}</span></div><div class="sym">?</div><div class="name">Mystery element</div>${dl(known(r))}`;
    return;
  }
  const a = r.ans;
  $('label').className = animate ? 'reveal' : '';
  $('label').innerHTML = `<div class="top"><span>${a.z}</span><span>${a.mass}</span></div><div class="sym">${a.s}</div><div class="name">${a.name}</div>${dl([['Radius', a.r + ' pm'], ['Electronegativity', a.enText], ['Ions', ionText(a)], ['Electrons', fmt(a.config)]])}<p class="fact">${fmt(a.fact)}</p>`;
}
function drawRows(r) {
  let h = '';
  for (let i = 0; i < MAX; i++) {
    const g = r.g[i] && el(r.g[i]);
    if (!g) { h += `<div class="row${i > r.g.length || over(r) ? ' later' : ''}">` + '<div></div><div></div><div></div><div></div><div></div><div></div></div>'; continue; }
    const c = clues(g, r.ans), v = [g.r, g.enText, ionText(g), g.type, g.state], arrow = x => x.includes('up') ? ' ↑' : x.includes('down') ? ' ↓' : '';
    const say = x => (x.includes('hit') ? 'match' : x.includes('near') ? 'close' : 'no match') + (x.includes('up') ? ', mystery is higher' : x.includes('down') ? ', mystery is lower' : '');
    h += `<div class="row${animate && i === r.g.length - 1 ? ' new' : ''}"><div class="el" title="${g.name}"><b>${g.s}</b></div>` + c.map((x, j) => `<div class="${x}" aria-label="${v[j]}, ${say(x)}">${v[j]}${arrow(x)}</div>`).join('') + '</div>';
  }
  $('rows').innerHTML = h; animate = false;
}
function drawTable(r) {
  const possible = fits(r), done = over(r);
  $('table').innerHTML = [...ELEMENTS, ...EXTRAS].map(e => {
    const at = `style="grid-column:${e.g};grid-row:${e.p}"`;
    if (!e.name) return `<i ${at} aria-hidden="true">${e.s}</i>`;
    const used = r.g.includes(e.s), cls = done && e === r.ans ? 'won' : used ? 'used' : selected === e.s ? 'sel' : r.h && !possible.includes(e) ? 'no' : '';
    const v = shade && e[shade], [lo, hi] = shade === 'r' ? [31, 298] : [.79, 3.98];
    const tint = shade && !cls ? v === null ? 'background:#cdb7c6' : `background:color-mix(in srgb,#cf4fa6 ${Math.round((v - lo) / (hi - lo) * 100)}%,#fff)` : '';
    return `<button type="button" data-s="${e.s}" ${at.slice(0, -1)};${tint}" class="${cls}" aria-label="${e.name}" title="${e.name}" ${used || done ? 'disabled' : ''}><b>${e.s}</b></button>`;
  }).join('');
}
function drawPlay() {
  const r = round(), done = over(r), won = r.g.includes(r.ans.s);
  if (done && !practice) {
    // Lets the daily games home page show "Done today".
    const d = new Date(DAY1); d.setDate(d.getDate() + today - 1);
    try { localStorage.setItem('daily-done-chemle', [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-')); } catch (e) {}
  }
  drawLabel(r); drawRows(r); drawTable(r);
  $('dayline').textContent = practice ? 'Practice, doesn\'t count' : `Day ${today}${streak() > 1 ? ', ' + streak() + ' in a row' : ''}`;
  $('mode').textContent = practice ? 'Back to today' : 'Practice round';
  $('go').textContent = done ? (practice ? 'New round' : 'Copy result') : selected ? 'Guess ' + el(selected).name : 'Guess';
  $('go').disabled = !done && !selected;
  $('find').hidden = done; $('hint').hidden = done; $('hint').disabled = r.h || !r.g.length;
  $('clue').hidden = done; $('clue').disabled = r.c || r.g.length < 2;
  $('clue').textContent = r.g.length < 2 ? 'Clue after 2 guesses' : 'Give me a clue';
  $('cluetext').hidden = !r.c || done; $('cluetext').textContent = r.c ? CLUES[r.ans.s] : '';
  document.querySelectorAll('#shade button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === shade));
  if (done) {
    const left = r.g.slice(0, -1).map((_, i) => fits(r, i + 1).length);
    $('msg').textContent = (won ? `Got it in ${r.g.length}${r.h || r.c ? ', with help' : ''}.` : `Out of guesses. It was ${r.ans.name}.`) + (left.length ? ` Elements still possible after each guess: ${left.join(', ')}.` : '');
  } else $('msg').textContent = !r.g.length ? 'Guess anything to start. Something near the middle, like iron, tells you the most.' : r.h ? 'White tiles still fit every clue.' : '';
}
function streak() {
  const ok = n => { const d = S.days[n]; return d && (d.g.includes(answerFor(n).s) || d.g.length >= MAX); };
  let n = ok(today) ? today : today - 1, c = 0;
  while (ok(n)) { c++; n--; }
  return c;
}
function pick(s) { selected = s; drawPlay(); }
function guess() {
  const r = practice || day();
  if (!selected || r.g.includes(selected)) return;
  r.g.push(selected); selected = null; $('find').value = ''; animate = true;
  if (!practice) save();
  drawPlay(); drawGames();
}
function newPractice() { practice = { g: [], h: false, c: false, ans: ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)] }; selected = null; drawPlay(); }
function copyResult() {
  const r = round(), sq = x => x.includes('hit') ? '🟩' : x.includes('near') ? '🟨' : '⬛';
  const t = `Chemle ${today} ${r.g.includes(r.ans.s) ? r.g.length : 'X'}/${MAX}${r.h || r.c ? ' (help)' : ''}\n` + r.g.map(s => clues(el(s), r.ans).map(sq).join('')).join('\n');
  navigator.clipboard.writeText(t).then(() => $('go').textContent = 'Copied', () => $('msg').textContent = 'Your browser blocked copying.');
}
$('table').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const s = b.dataset.s; $('find').value = el(s).name; pick(s);
  document.querySelector(`#table [data-s=${s}]`).focus({ preventScroll: true });
};
$('find').oninput = () => {
  const v = $('find').value.trim().toLowerCase(), used = round().g;
  const open = ELEMENTS.filter(e => !used.includes(e.s)), start = v ? open.filter(e => e.name.toLowerCase().startsWith(v)) : [];
  const m = v && (open.find(e => e.s.toLowerCase() === v) || open.find(e => e.name.toLowerCase() === v) || (start.length === 1 && start[0]));
  pick(m ? m.s : null);
};
$('bar').onsubmit = e => {
  e.preventDefault();
  if (!over(round())) return guess();
  practice ? newPractice() : copyResult();
};
$('hint').onclick = () => { (practice || day()).h = true; if (!practice) save(); drawPlay(); };
$('clue').onclick = () => { (practice || day()).c = true; if (!practice) save(); drawPlay(); };
$('shade').onclick = e => { const b = e.target.closest('button'); if (b) { shade = shade === b.dataset.k ? '' : b.dataset.k; drawPlay(); } };
$('mode').onclick = () => { if (practice) { practice = null; selected = null; $('find').value = ''; drawPlay(); } else newPractice(); };

/* ---------- today's five: spaced repetition ---------- */
const GAPS = [1, 2, 4, 8, 16, 32];   // days until a card returns, by box
const card = id => CARDS.find(c => c.id === id);
let extra = null, shown = null;      // extra = a bonus set, shown = the option just picked
function deal(skip = []) {
  const on = CARDS.filter(c => !S.off.includes(c.t) && !skip.includes(c.id));
  const due = on.filter(c => S.cards[c.id] && S.cards[c.id][1] <= today).sort((a, b) => S.cards[a.id][1] - S.cards[b.id][1]);
  const fresh = [], left = {};
  on.filter(c => !S.cards[c.id]).forEach(c => (left[c.t] = left[c.t] || []).push(c));
  // Take new cards one topic at a time, starting from a different topic each day.
  // Ions get two turns because that pile is the biggest.
  const ts = ['ions', 'naming', 'atoms', 'bonding', 'ions', 'gases', 'thermo'].filter(t => left[t]);
  for (let i = 0; fresh.length < 5 && ts.some(t => left[t].length); i++) { const q = left[ts[(today + i) % ts.length]]; if (q.length) fresh.push(q.shift()); }
  let set = [...due.slice(0, fresh.length ? 4 : 5), ...fresh].slice(0, 5);
  if (set.length < 5) set = [...set, ...due.filter(c => !set.includes(c)), ...on.filter(c => !set.includes(c) && !due.includes(c)).sort((a, b) => (S.cards[a.id] || [0, 0])[1] - (S.cards[b.id] || [0, 0])[1])].slice(0, 5);
  return shuffled(set, today * 97 + skip.length + 5).map(c => c.id);
}
function reps() {
  if (extra) return extra;
  const d = day();
  if (!d.r.length || (!d.a.length && d.r.some(id => !card(id) || S.off.includes(card(id).t)))) d.r = deal();
  return d;
}
// Once you've gotten an ion right, you build it instead of picking it: how many of the last atom, and what charge.
function blanks(c) {
  if (c.t !== 'ions' || !c.q.startsWith('Formula') || !(S.cards[c.id] || [0])[0] || /CH_3COO|OH|CN/.test(c.a)) return null;
  const m = c.a.match(/^(.*?)(?:_(\d))?\^(\d?[+-])$/);
  return { stem: m[1], n: m[2] || '1', q: m[3] };
}
let built = {};
function drawBuilder(c, b) {
  const chips = (k, list, show) => list.map(x => `<button data-k="${k}" data-v="${x}" aria-pressed="${built[k] === x}">${show(x)}</button>`).join('');
  $('opts').className = 'build';
  $('opts').innerHTML = `<p class="made">${fmt(b.stem)}<sub>${built.n ? (built.n === '1' ? '' : built.n) : '?'}</sub><sup>${built.q ? built.q.replace('-', '−') : '?'}</sup></p>
    <p>How many ${b.stem.match(/[A-Z][a-z]?$/)[0]}?</p><div class="chips">${chips('n', ['1', '2', '3', '4', '5', '6', '7'], x => x)}</div>
    <p>Charge?</p><div class="chips">${chips('q', ['+', '-', '2-', '3-', '4-'], x => x === '+' ? '1+' : x === '-' ? '1−' : x.replace('-', '−'))}</div>
    <button id="check" class="next" ${built.n && built.q ? '' : 'disabled'}>Check</button>`;
}
function drawReps() {
  const R = reps(), i = shown ? R.a.length - 1 : R.a.length;
  document.querySelector('#reps h2').textContent = extra ? 'Five more' : 'Today\'s five';
  $('dots').innerHTML = R.r.map((_, j) => `<i class="${j < R.a.length ? (R.a[j] ? 'y' : 'n') : j === i ? 'now' : ''}"></i>`).join('');
  $('dots').setAttribute('aria-label', `${R.a.filter(Boolean).length} right, ${R.a.length} of ${R.r.length} answered`);
  if (i >= R.r.length) {
    const missed = R.r.filter((_, j) => !R.a[j]).map(card).filter(Boolean);
    $('card').innerHTML = `<div><p class="q">${R.a.filter(Boolean).length} of ${R.r.length}</p><p class="why">${missed.length ? 'The ones you missed come back tomorrow.' : 'All right. You\'ll see these again after a longer gap.'}</p><div class="btns"><button class="next" id="more">Do five more</button></div></div><div>${missed.map(c => `<p class="topic">${fmt(c.q)}</p><p class="why" style="margin-top:0"><b>${fmt(c.a)}</b>. ${fmt(c.why)}</p>`).join('')}</div>`;
    $('more').onclick = () => { const seen = [...day().r, ...(extra ? extra.r : [])]; extra = { r: deal(seen), a: [] }; drawReps(); };
    return;
  }
  const c = card(R.r[i]);
  if (!c) { R.r[i] = CARDS.find(x => !R.r.includes(x.id)).id; return drawReps(); }
  const seed = [...c.id].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, today), opts = shuffled([c.a, ...c.w], seed);
  $('card').innerHTML = `<div><p class="topic">${TOPICS[c.t]}</p><p class="q">${fmt(c.q)}</p>${shown ? `<p class="why"><b>${shown === c.a ? 'Right.' : 'It\'s ' + fmt(c.a) + '.'}</b> ${fmt(c.why)}</p><button class="next" id="next">${i + 1 < R.r.length ? 'Next' : 'Finish'}</button>` : ''}</div>
    <div id="opts">${opts.map((o, j) => `<button data-j="${j}" ${shown ? 'disabled' : ''} class="${shown ? (o === c.a ? 'yes' : o === shown ? 'bad' : '') : ''}">${fmt(o)}</button>`).join('')}</div>`;
  const b = !shown && blanks(c);
  const answer = pick => {
    shown = pick;
    const right = shown === c.a, old = S.cards[c.id];
    R.a.push(right);
    const box = right ? (old ? Math.min(old[0] + 1, GAPS.length - 1) : 1) : 0;
    // Right again before it was due proves nothing, so the schedule stays put.
    if (!right || !old || old[1] <= today) S.cards[c.id] = [box, today + GAPS[box], today];
    built = {}; save(); drawReps(); drawProgress();
  };
  if (shown && !opts.includes(shown)) $('opts').innerHTML = `<button disabled class="yes">${fmt(c.a)}</button><button disabled class="bad">You built ${fmt(shown)}</button>`;
  if (b) {
    drawBuilder(c, b);
    $('opts').onclick = e => {
      const x = e.target.closest('button'); if (!x) return;
      if (x.id === 'check') return answer(b.stem + (built.n === '1' ? '' : '_' + built.n) + '^' + built.q);
      built[x.dataset.k] = x.dataset.v; drawBuilder(c, b);
      document.querySelector(`#opts [data-k="${x.dataset.k}"][data-v="${x.dataset.v}"]`).focus({ preventScroll: true });
    };
  } else if (shown) { $('next').onclick = () => { shown = null; drawReps(); }; $('next').focus({ preventScroll: true }); }
  else $('opts').onclick = e => {
    const b = e.target.closest('button'); if (!b || shown) return;
    answer(opts[+b.dataset.j]);
  };
}
function drawProgress() {
  // "Solid" = answered right enough times in a row to reach a gap of 8 days.
  const solid = c => S.cards[c.id] && S.cards[c.id][0] >= 3, n = CARDS.filter(solid).length;
  $('sub').textContent = `${n} of ${CARDS.length} are solid, meaning you've gotten them right several times with days in between. Uncheck anything your class hasn't reached.`;
  $('topics').innerHTML = Object.keys(TOPICS).map(t => {
    const all = CARDS.filter(c => c.t === t), k = all.filter(solid).length, seen = all.filter(c => S.cards[c.id]).length, on = !S.off.includes(t);
    return `<button data-t="${t}" aria-pressed="${on}"><span class="box">${on ? '✓' : ''}</span><span>${TOPICS[t]}</span><span>${k} solid, ${seen} of ${all.length} seen</span><span class="barx"><s style="width:${k / all.length * 100}%"></s></span></button>`;
  }).join('');
}
$('topics').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const t = b.dataset.t, off = S.off.includes(t) ? S.off.filter(x => x !== t) : [...S.off, t];
  if (off.length === Object.keys(TOPICS).length) return;
  S.off = off; S.offAt = Date.now(); save(); drawProgress(); if (!shown) drawReps();
  document.querySelector(`#topics [data-t=${t}]`).focus();
};

function drawGames() {
  const count = Array(MAX + 1).fill(0);
  for (const n in S.days) { const d = S.days[n], i = d.g.indexOf(answerFor(+n).s); if (i >= 0) count[i]++; else if (d.g.length >= MAX) count[MAX]++; }
  const total = count.reduce((a, b) => a + b), top = Math.max(1, ...count);
  $('games').hidden = !total;
  $('games').innerHTML = `<p>${total} ${total === 1 ? 'element' : 'elements'} played, ${total - count[MAX]} found, ${streak()}-day streak</p>` + count.map((c, i) => `<div><span>${i < MAX ? i + 1 : 'Missed'}</span><s style="width:${c / top * 80}%"></s><b>${c}</b></div>`).join('');
}
function drawAll() { drawGames(); drawPlay(); drawReps(); drawProgress(); }
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && dayNum() !== today) { today = dayNum(); practice = extra = shown = selected = null; drawAll(); }
});
drawAll(); connect();
}
