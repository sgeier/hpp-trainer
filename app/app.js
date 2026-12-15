/* HPP Trainer – vanilla JS, no build step. All question content comes from data.enc (built by pipeline/build_data.py). */
'use strict';
const DATA_V = '3a30eb91fb';
const LS_STATE = 'hpp.state.v1', LS_KEY = 'hpp.key.v1';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => Math.floor(Date.now() / 86400000);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtDate = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const POOL_NAMES = { official: 'Original-Prüfungen', husum: 'Husum', likamundi: 'Likamundi' };
const TYPE_NAMES = { einfach: 'Einfachauswahl', mehrfach: 'Mehrfachauswahl', kombination: 'Aussagenkombination' };
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
// inline stroke icons (no emoji)
const _svg = (d, extra = '') => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ICON = {
  settings: _svg('<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"></path>'),
  bolt: _svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"></path>', ' width="26" height="26" stroke-width="2.4"'),
  cap: _svg('<path d="M22 10 12 5 2 10l10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>'),
  layers: _svg('<path d="m12 2 9 5-9 5-9-5z"></path><path d="m3 12 9 5 9-5"></path><path d="m3 17 9 5 9-5"></path>', ' width="24" height="24"'),
  book: _svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>', ' width="24" height="24"'),
  wave: _svg('<path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"></path><path d="M2 18c2-3 4-3 6 0s4 3 6 0 4-3 6 0"></path>', ' width="24" height="24"'),
  bookOpen: _svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>', ' width="24" height="24"'),
  clock: _svg('<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>', ' width="24" height="24"'),
  chart: _svg('<path d="M4 20V10"></path><path d="M10 20V4"></path><path d="M16 20v-8"></path><path d="M22 20H2"></path>', ' width="24" height="24"'),
  star: _svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"></path>'),
  starFill: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="color:var(--warn)"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"></path></svg>`,
  x: _svg('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>', ' width="20" height="20" stroke-width="2.2"'),
  back: _svg('<path d="m15 6-6 6 6 6"></path>', ' stroke-width="2.2"'),
  chevron: _svg('<path d="m9 6 6 6-6 6"></path>', ' width="20" height="20" style="color:var(--muted)"'),
  arrow: _svg('<path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path>', ' width="18" height="18" stroke-width="2.4"'),
  check: _svg('<path d="m5 12 4 4L19 6"></path>', ' width="16" height="16" stroke-width="2.6"'),
  xs: _svg('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>', ' width="16" height="16" stroke-width="2.6"'),
  download: _svg('<path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 21h16"></path>'),
  upload: _svg('<path d="M12 21V9"></path><path d="m7 14 5-5 5 5"></path><path d="M4 3h16"></path>'),
  trend: _svg('<path d="M3 17l6-6 4 4 8-8"></path><path d="M14 7h7v7"></path>', ' width="24" height="24"'),
  swipe: _svg('<path d="M8 12H3"></path><path d="m6 9-3 3 3 3"></path><path d="M16 12h5"></path><path d="m18 9 3 3-3 3"></path><rect x="10" y="7" width="4" height="10" rx="1"></rect>'),
  trash: _svg('<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M6 6l1 14h10l1-14"></path>'),
  info: _svg('<circle cx="12" cy="12" r="9"></circle><path d="M12 11v5"></path><path d="M12 8h.01"></path>'),
  lock: _svg('<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>'),
  search: _svg('<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>'),
  chat: _svg('<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z"></path><path d="M8 11h.01"></path><path d="M12 11h.01"></path><path d="M16 11h.01"></path>', ' width="24" height="24"'),
  list: _svg('<path d="M9 6h12"></path><path d="M9 12h12"></path><path d="M9 18h12"></path><path d="M4 6h.01"></path><path d="M4 12h.01"></path><path d="M4 18h.01"></path>', ' width="24" height="24"'),
  bulb: _svg('<path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"></path>', ' width="16" height="16" stroke-width="2.2"'),
};


let DATA = null, Q = [], QBY = {}, VOCAB = [];
let S = loadState();
let cur = null; // running session
let timerHandle = null;

// ---------- state ----------
function loadState() {
  try { const s = JSON.parse(localStorage.getItem(LS_STATE)); if (s && s.answers) return withDefaults(s); } catch (e) { /* ignore */ }
  return withDefaults({});
}
function withDefaults(s) {
  s.answers ||= []; s.vanswers ||= []; s.recent ||= []; s.tf ||= {}; s.tfanswers ||= []; s.srs ||= {}; s.sessions ||= []; s.flags ||= {}; s.vocab ||= {}; s.icd ||= {}; s.ianswers ||= []; s.imnemo ||= {}; s.iflag ||= {};
  s.settings = Object.assign({ len: 20, pools: { official: true, husum: false, likamundi: true }, theme: 'auto', haptic: true, examTimer: 0, vocabMode: 'quiz', icdMode: 'self' }, s.settings || {});
  return s;
}
function save() { try { localStorage.setItem(LS_STATE, JSON.stringify(S)); } catch (e) { toast('Speichern fehlgeschlagen (Speicher voll?)'); } }
function applyTheme() { const t = S.settings.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }

// ---------- crypto / data ----------
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function deriveKey(pass, salt) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(salt), iterations: 200000, hash: 'SHA-256' }, km, 256));
}
async function decrypt(enc, raw) {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
// second copy of the cached key in IndexedDB (localStorage alone can be cleared by the browser)
// IndexedDB can stall on iOS (open never answers): every call has a time limit and nothing waits for it before rendering
const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise((res) => setTimeout(() => res(fallback), ms))]);
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('hpp', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); }); }
function idbGet(k) { return withTimeout((async () => { try { const db = await idb(); return await new Promise((res) => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch (e) { return null; } })(), 1500, null); }
function idbSet(k, v) { return withTimeout((async () => { try { const db = await idb(); db.transaction('kv', 'readwrite').objectStore('kv').put(v, k); } catch (e) { /* ignore */ } })(), 1500); }
function storeKey(raw) {  // fire and forget: localStorage now, IndexedDB and persist() in the background
  const b = btoa(String.fromCharCode(...raw)); let same = false;
  try { same = localStorage.getItem(LS_KEY) === b; localStorage.setItem(LS_KEY, b); } catch (e) { /* ignore */ }
  if (same) return;
  idbSet('key', b);
  try { navigator.storage?.persist?.().catch(() => {}); } catch (e) { /* ignore */ }
}
async function fetchEnc() { const r = await fetch('data.enc?v=' + DATA_V, { cache: 'force-cache' }); if (!r.ok) throw new Error('data.enc fehlt'); return r.json(); }
function setData(d) {
  DATA = d; Q = d.questions; QBY = {}; Q.forEach((q) => { QBY[q.id] = q; }); VOCAB = d.vocab || []; buildVocab(); buildTF(); buildIcd(); SIDX = null; SUGG = null;
}
// Updates: look for a new version on start and whenever the app comes back to the foreground (iOS rarely relaunches PWAs).
// A new version takes over right away; the page reloads at once, or after a running round has ended.
const BUSY = new Set(['quiz', 'iself', 'ipruef', 'tf', 'vsession']);
let swReload = false;
const routeName = () => location.hash.replace(/^#\/?/, '').split('/')[0];
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || swReload) return;  // first install: nothing to replace
    swReload = true;
    if (!BUSY.has(routeName())) location.reload(); else toast('Neue Version geladen – sie startet nach dieser Runde.');
  });
}
async function boot() {
  applyTheme();
  registerSW();
  let enc; try { enc = await fetchEnc(); } catch (e) { app.innerHTML = `<div class="view"><div class="center"><p>Daten konnten nicht geladen werden.</p><button class="btn primary" onclick="location.reload()">Neu laden</button></div></div>`; return; }
  // a link can carry the code once (?k=code); it is removed from the address right away
  const url = new URL(location.href);
  const kParam = url.searchParams.get('k') || (location.hash.match(/[#&?]k=([^&]+)/) || [])[1];
  if (kParam) {
    try { const raw = await deriveKey(decodeURIComponent(kParam).trim(), enc.salt); setData(await decrypt(enc, raw)); storeKey(raw);
      url.searchParams.delete('k'); history.replaceState(null, '', url.pathname + url.search + '#/home'); route(); return; } catch (e) { /* fall through to unlock */ }
  }
  const saved = localStorage.getItem(LS_KEY) || await idbGet('key');
  if (saved) { try { setData(await decrypt(enc, b64(saved))); storeKey(b64(saved)); route(); return; } catch (e) { localStorage.removeItem(LS_KEY); idbSet('key', null); } }
  renderUnlock(enc);
}
function renderUnlock(enc, err) {
  app.innerHTML = `<div class="view"><div class="center">
    <img src="icon.svg" width="88" height="88" alt="">
    <h1>HPP Trainer</h1><p class="muted">Gib den Zugangscode ein, den du bekommen hast. Danach musst du ihn nicht mehr eingeben.</p>
    <form id="unlock" style="width:100%;max-width:360px" class="stack">
      <input type="password" id="pass" placeholder="Zugangscode" autocomplete="off" autocapitalize="none">
      ${err ? `<p class="muted" style="color:var(--bad)">${esc(err)}</p>` : ''}
      <button class="btn primary big" type="submit">Los geht's</button>
    </form></div></div>`;
  $('#unlock').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#unlock button'); btn.disabled = true; btn.textContent = 'Prüfe…';
    try { const raw = await deriveKey($('#pass').value.trim(), enc.salt); setData(await decrypt(enc, raw)); storeKey(raw); go('#/home'); }
    catch (er) { renderUnlock(enc, 'Code stimmt nicht.'); }
  };
  setTimeout(() => $('#pass')?.focus(), 50);
}

// ---------- router ----------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
window.addEventListener('hashchange', route);
function route() {
  if (!DATA) return;
  if (swReload && !BUSY.has(routeName())) { location.reload(); return; }
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  const views = { '': renderHome, home: renderHome, quiz: renderQuiz, result: renderResult, history: renderHistory, session: () => renderSession(arg), stats: renderStats, topics: renderTopics, vocab: renderVocab, vsession: renderVSession, search: renderSearch, trends: renderTrends, tf: renderTF, icd: renderIcd, icdb: () => renderIcdBlock(arg), icdmap: renderIcdMap, iself: renderISelf, ipruef: renderIPruef, settings: renderSettings, about: renderAbout, review: () => renderReview(arg), flagged: renderFlagged };
  (views[name] || renderHome)();
}
// every back arrow has an explicit target; 'history' uses the browser history with a fallback to home
function topbar(title, right = '', back = '#/home') { return `<div class="topbar"><button class="iconbtn" data-back="${back}" aria-label="Zurück">${ICON.back}</button><div class="title">${esc(title)}</div><div class="tb-right">${right}</div></div>`; }
app.addEventListener('click', (e) => { const b = e.target.closest('[data-back]'); if (!b) return; e.preventDefault(); const t = b.dataset.back || '#/home'; if (t === 'history') { if (history.length > 1) history.back(); else go('#/home'); } else go(t); });
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }
function haptic(ok) { if (S.settings.haptic && navigator.vibrate) navigator.vibrate(ok ? 12 : [25, 35, 25]); }

// ---------- selection helpers ----------
function poolQuestions(pools) { return Q.filter((q) => pools[q.pool]); }
function pickLearning(pools, topic, n, filter) {
  const t = today();
  const qs = poolQuestions(pools).filter((q) => (!topic || q.topic === topic) && (!filter || filter(q)));
  const wrong = [], due = [], fresh = [], rest = [];
  qs.forEach((q) => { const r = S.srs[q.id]; if (!r) fresh.push(q); else if (r.box === 0) wrong.push(q); else if (r.due <= t) due.push(q); else rest.push(q); });
  shuffle(wrong); shuffle(due); shuffle(fresh); rest.sort((a, b) => S.srs[a.id].due - S.srs[b.id].due);
  return [...wrong, ...due, ...fresh, ...rest].slice(0, n).map((q) => q.id);
}
function pickExam() {
  const qs = Q.filter((q) => q.pool === 'official');
  const unseen = shuffle(qs.filter((q) => !S.srs[q.id])), seen = shuffle(qs.filter((q) => S.srs[q.id]));
  return [...unseen, ...seen].slice(0, DATA.meta.exam_size || 28).map((q) => q.id);
}
function isCorrect(q, sel) { const a = [...q.answer].sort().join(''), s = [...sel].sort().join(''); return a === s; }
function srsUpdate(qid, ok) {
  const r = S.srs[qid] || { box: 0, due: 0, seen: 0, wrong: 0 };
  r.seen++; if (ok) r.box = Math.min(r.box + 1, 5); else { r.box = 0; r.wrong++; }
  r.due = today() + BOX_DAYS[r.box]; r.last = Date.now(); S.srs[qid] = r;
}

// ---------- home ----------
function renderHome() {
  const t = today();
  const all = poolQuestions(S.settings.pools);
  const due = all.filter((q) => { const r = S.srs[q.id]; return r && (r.box === 0 || r.due <= t); }).length;
  const fresh = all.filter((q) => !S.srs[q.id]).length;
  const todayAns = S.answers.concat(S.vanswers, S.tfanswers, S.ianswers).filter((a) => Math.floor(a.t / 86400000) === t);
  const todayOk = todayAns.filter((a) => a.ok).length;
  const streak = calcStreak();
  const mastered = Object.values(S.srs).filter((r) => r.box >= 3).length;
  const c = DATA.meta.counts;
  const ist = iStats(iCardsOf(ICD.topics));
  const tile = (go, icon, label) => `<button class="tile" ${go.startsWith('#') ? `onclick="location.hash='${go}'"` : `data-go="${go}"`}>${icon}<span>${label}</span></button>`;
  app.innerHTML = `<div class="view home">
    <div class="home-head"><div><div class="muted strong">Hallo Phine</div><h1>Heute dran.</h1></div><div style="display:flex;gap:8px"><button class="iconbtn card-btn" onclick="location.hash='#/search'" aria-label="Suche">${ICON.search}</button><button class="iconbtn card-btn" onclick="location.hash='#/settings'" aria-label="Einstellungen">${ICON.settings}</button></div></div>
    <div class="statcard"><div><b class="num accent">${streak}</b><span>Tage in Folge</span></div><div><b class="num">${todayOk}<small>/${todayAns.length}</small></b><span>heute richtig</span></div><div><b class="num">${mastered}</b><span>sicher</span></div></div>
    ${ICD.topics.length ? `<button class="cta" onclick="location.hash='#/icd'"><span class="grow"><b class="display">ICD-10 abfragen</b><small>Kapitel F · ${ist.n} Karten · ${ist.due} fällig · ${ist.fresh} neu</small></span><span class="ring">${ICON.chat}</span></button>
    <button class="cta2" data-go="learn"><span class="ico-box">${ICON.bolt}</span><span class="grow"><b>Fragen lernen</b><small>${due} fällig · ${fresh} neu · ${S.settings.len} pro Runde</small></span>${ICON.chevron}</button>`
    : `<button class="cta" data-go="learn"><span class="grow"><b class="display">Lernen</b><small>${due} fällig · ${fresh} neu · ${S.settings.len} pro Runde</small></span><span class="ring">${ICON.bolt}</span></button>`}
    <button class="cta2" data-go="exam"><span class="ico-box">${ICON.cap}</span><span class="grow"><b>Prüfung simulieren</b><small>28 Originalfragen · 21 zum Bestehen</small></span>${ICON.chevron}</button>
    <button class="cta2" data-go="tf"><span class="ico-box">${ICON.swipe}</span><span class="grow"><b>Richtig oder falsch?</b><small>${(DATA.statements || []).length} Aussagen aus Originalfragen · wischen</small></span>${ICON.chevron}</button>
    <div class="tiles four">${tile('#/topics', ICON.layers, 'Themen')}${tile('#/vocab', ICON.book, 'Begriffe')}${tile('husum', ICON.wave, 'Husum')}${tile('lika', ICON.bookOpen, 'Likamundi')}${tile('#/history', ICON.clock, 'Verlauf')}${tile('#/stats', ICON.chart, 'Statistik')}${tile('#/trends', ICON.trend, 'Trends')}${tile('#/search', ICON.search, 'Suche')}</div>
    ${Object.keys(S.flags).length ? `<button class="cta2" onclick="location.hash='#/flagged'"><span class="ico-box">${ICON.starFill}</span><span class="grow"><b>Markierte Fragen</b><small>${Object.keys(S.flags).length} markiert</small></span>${ICON.chevron}</button>` : ''}
    <p class="hint foot">${c.official} Originalfragen 2018–2026 · ${c.husum} Husum · ${c.likamundi} Likamundi · ${c.vocab + (c.cards || 0)} Begriffe${c.icd_cards ? ` · ${c.icd_cards} ICD-Karten` : ''}</p>
  </div>`;
  app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => {
    const k = b.dataset.go;
    if (k === 'learn') startSession({ mode: 'lernen', ids: pickLearning(S.settings.pools, null, S.settings.len), feedback: true, label: 'Lernen' });
    if (k === 'exam') startSession({ mode: 'pruefung', ids: pickExam(), feedback: false, label: 'Prüfungssimulation' });
    if (k === 'husum') startSession({ mode: 'husum', ids: pickLearning({ husum: true }, null, S.settings.len), feedback: true, label: 'Husum' });
    if (k === 'tf') startTF();
    if (k === 'lika') startSession({ mode: 'likamundi', ids: pickLearning({ likamundi: true }, null, S.settings.len), feedback: true, label: 'Likamundi' });
  });
}
function calcStreak() {
  const days = new Set(S.answers.concat(S.vanswers, S.tfanswers, S.ianswers).map((a) => Math.floor(a.t / 86400000)));
  let d = today(), n = 0; if (!days.has(d)) d--;
  while (days.has(d)) { n++; d--; }
  return n;
}

// ---------- quiz ----------
function startSession(o) {
  if (!o.ids.length) { toast('Keine Fragen in dieser Auswahl'); return; }
  cur = { sid: Date.now().toString(36), mode: o.mode, label: o.label, ids: o.ids, i: 0, res: {}, start: Date.now(), feedback: o.feedback, sel: [] };
  go('#/quiz');
}
function renderQuiz() {
  if (!cur) { go('#/home'); return; }
  if (cur.i >= cur.ids.length) { finishSession(); return; }
  const q = QBY[cur.ids[cur.i]];
  const done = cur.res[q.id];
  const n = cur.ids.length, answered = Object.keys(cur.res).length;
  const elapsed = Math.floor((Date.now() - cur.start) / 1000);
  const sid = cur.sid;
  app.innerHTML = `<div class="view quiz${done && cur.feedback ? ' has-sheet' : ''}">
    <div class="topbar compact">
      <button class="iconbtn" id="qclose" aria-label="Beenden">${ICON.x}</button>
      <div class="progress"><i style="width:${(answered / n) * 100}%"></i></div>
      <div class="tb-right" style="min-width:56px;justify-content:flex-end"><span id="qcount">${cur.i + 1}<span class="muted">/${n}</span></span>${cur.mode === 'pruefung' ? `<span class="muted small" id="timer">${fmtTime(elapsed)}</span>` : ''}</div>
      <button class="iconbtn" id="qflag" aria-label="Merken">${S.flags[q.id] ? ICON.starFill : ICON.star}</button>
    </div>
    <div class="qcard entering" id="qcard">${questionHTML(q)}</div>
    <div class="options${compactLabels(q) ? ' compact' : ''}" id="opts">${optionsHTML(q, done ? done.sel : cur.sel, done && cur.feedback ? q : null)}</div>
    ${done ? '' : `<p class="hint">${q.type === 'mehrfach' ? 'Zwei Antworten antippen' : 'Antwort antippen'}</p>`}
    ${done && cur.feedback ? sheetHTML(q, done.sel) : ''}
  </div>`;
  $('#qclose').onclick = () => { if (answered === 0) { cur = null; go('#/home'); } else if (confirm('Runde beenden und auswerten?')) finishSession(); };
  $('#qflag').onclick = () => { if (S.flags[q.id]) delete S.flags[q.id]; else S.flags[q.id] = 1; save(); $('#qflag').innerHTML = S.flags[q.id] ? ICON.starFill : ICON.star; };
  app.querySelectorAll('.opt').forEach((b) => b.onclick = () => choose(q, b.dataset.k));
  if (done) bindSheet(q);
  bindSwipe($('#qcard'), q);
  if (cur.mode === 'pruefung') { clearInterval(timerHandle); timerHandle = setInterval(() => { const el = $('#timer'); if (!el || !cur || cur.sid !== sid) { clearInterval(timerHandle); return; } el.textContent = fmtTime(Math.floor((Date.now() - cur.start) / 1000)); }, 1000); }
}
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
// Short labels for the standard "Nur die Aussagen 1, 3 und 4 sind richtig" options (derived by fixed patterns only).
function shortLabel(text) {
  const t = text.trim().replace(/\.$/, '');
  let m = t.match(/^Nur die Aussagen? (.+?) (?:ist|sind) richtig$/i); if (m) return m[1];
  if (/^Alle Aussagen? (?:ist|sind) richtig$/i.test(t)) return 'Alle';
  if (/^Keine der Aussagen ist richtig$/i.test(t)) return 'Keine';
  return null;
}
function compactLabels(q) { const ls = Object.values(q.options).map(shortLabel); return ls.length === 5 && ls.every(Boolean) ? ls : null; }
// Sentences that end with "?" are the actual question and get emphasis; case vignettes stay regular weight.
function stemHTML(stem) {
  const parts = stem.match(/[^.!?]+[.!?]+["“”]?\s*|[^.!?]+$/g) || [stem];
  return parts.map((t) => /\?["“”]?\s*$/.test(t) ? `<b>${esc(t)}</b>` : esc(t)).join('');
}
function questionHTML(q) {
  const meta = `${esc(q.exam)}${q.pool === 'official' ? ' · Nr. ' + q.nr : ''} · ${esc(q.topic)}`;
  const stmts = q.statements && q.statements.length ? `<ol class="statements">${q.statements.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s)}</span></li>`).join('')}</ol>` : '';
  const instr = q.instruction ? `<div class="instr">${esc(q.instruction)}</div>` : (q.type === 'mehrfach' ? '<div class="instr">Wählen Sie zwei Antworten!</div>' : '');
  const numbered = q.numbered_options ? '<div class="muted small" style="margin-top:6px">Im Original waren die Antworten 1–5 nummeriert.</div>' : '';
  const long = (q.stem.length + q.statements.join('').length) > 500;
  return `<div class="qmeta">${meta}</div><div class="stem${long ? ' small' : ''}">${stemHTML(q.stem)}</div>${stmts}${instr}${numbered}`;
}
function optionsHTML(q, sel, reveal) {
  const labels = compactLabels(q);
  return Object.entries(q.options).map(([k, v], i) => {
    let cls = 'opt'; const chosen = sel.includes(k);
    if (reveal) { const right = q.answer.includes(k); if (right) cls += ' correct'; else if (chosen) cls += ' wrong'; else cls += ' dim'; }
    else if (chosen) cls += ' selected';
    const text = labels ? labels[i] : v;
    return `<button class="${cls}" data-k="${k}" ${reveal ? 'disabled' : ''} title="${esc(v)}"><span class="letter">${k}</span><span>${esc(text)}</span></button>`;
  }).join('');
}
function choose(q, k) {
  if (cur.res[q.id]) return;
  if (q.type === 'mehrfach') {
    if (cur.sel.includes(k)) cur.sel = cur.sel.filter((x) => x !== k); else cur.sel.push(k);
    if (cur.sel.length < 2) { $('#opts').innerHTML = optionsHTML(q, cur.sel, null); app.querySelectorAll('.opt').forEach((b) => b.onclick = () => choose(q, b.dataset.k)); return; }
  } else cur.sel = [k];
  const sel = cur.sel.slice(); cur.sel = [];
  const ok = isCorrect(q, sel);
  cur.res[q.id] = { sel, ok };
  S.answers.push({ t: Date.now(), q: q.id, a: sel, ok, m: cur.mode, s: cur.sid });
  srsUpdate(q.id, ok); save();
  if (!cur.feedback) { setTimeout(next, 120); return; }
  haptic(ok);
  $('#opts').innerHTML = optionsHTML(q, sel, q);
  const hint = $('.quiz .hint'); if (hint) hint.remove();
  $('.quiz').classList.add('has-sheet');
  $('.quiz').insertAdjacentHTML('beforeend', sheetHTML(q, sel));
  bindSheet(q);
  if (ok) { const streak = recentStreak(); if (streak && streak % 5 === 0) { confetti(60); toast(`${streak} in Folge!`); } }
}
function recentStreak() { let n = 0; for (let i = S.answers.length - 1; i >= 0 && S.answers[i].ok; i--) n++; return n; }
function sheetHTML(q, sel) {
  const ok = isCorrect(q, sel);
  const heads = ok ? ['Richtig!', 'Sauber!', 'Genau so.', 'Sitzt.', 'Stark!'] : ['Leider nein.', 'Knapp daneben.', 'Merken!', 'Nochmal anschauen.'];
  const head = heads[Math.floor(Math.random() * heads.length)];
  const hasExpl = Object.keys(q.expl || {}).length || q.general;
  const labels = compactLabels(q);
  const ansLabel = labels ? q.answer.map((k) => labels['ABCDE'.indexOf(k)]).join(' / ') : '';
  return `<div class="sheet ${ok ? 'ok' : 'bad'}" id="sheet">
    <div class="sheet-head"><div><div class="head display">${head}</div><div class="sol">Lösung <b>${q.answer.join(' + ')}</b>${ansLabel ? ` · ${esc(ansLabel)}` : ''}</div></div>
      <button class="btn primary next" id="next">${cur.i + 1 < cur.ids.length ? 'Weiter' : 'Auswertung'} ${ICON.arrow}</button></div>
    ${q.disputed ? `<div class="warnbox">Schulen uneins: ${esc(Object.entries(q.keys).map(([s, a]) => `${s}: ${a}`).join(' · '))}</div>` : ''}
    ${hasExpl ? `<details class="sheet-expl"><summary>Erklärung anzeigen</summary>${explHTML(q)}</details>` : `<div class="srcline">Lösung laut ${esc(Object.entries(q.keys).map(([s, a]) => `${s} (${a})`).join(', '))} – ohne Gewähr</div>`}
  </div>`;
}
function bindSheet(q) {
  const nx = $('#next'); if (nx) nx.onclick = next;
  const sh = $('#sheet'); if (!sh) return;
  let x0 = null;
  sh.addEventListener('pointerdown', (e) => { x0 = e.clientX; }, { passive: true });
  sh.addEventListener('pointerup', (e) => { if (x0 !== null && e.clientX - x0 < -70) next(); x0 = null; });
}
function explHTML(q) {
  let h = '';
  const ex = q.expl || {}; const keys = Object.keys(ex);
  if (keys.length || q.general) {
    h += `<div class="expl">${keys.map((k) => `<div class="o"><b>${k})</b> ${esc(ex[k])}</div>`).join('')}${q.general ? `<div class="o">${esc(q.general)}</div>` : ''}</div>`;
  }
  const src = Object.entries(q.keys).map(([s, a]) => `${s} (${a})`).join(', ');
  h += `<div class="srcline">Lösung laut ${esc(src)} – ohne Gewähr${q.expl_source ? ` · Erklärung: ${esc(q.expl_source)}` : ''}</div>`;
  return h;
}
function next() {
  if (!cur) return;
  const card = $('#qcard'); if (card) card.classList.add('leaving');
  setTimeout(() => { if (!cur) return; cur.i++; cur.sel = []; renderQuiz(); }, 160);
}
function bindSwipe(card, q) {
  let x0 = null, dx = 0;
  card.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; card.style.transition = 'none'; }, { passive: true });
  card.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) card.style.transform = `translateX(${dx * 0.6}px) rotate(${dx / 40}deg)`; }, { passive: true });
  const end = () => { if (x0 === null) return; card.style.transition = ''; card.style.transform = ''; const d = dx; x0 = null;
    if (d < -70 && cur.res[q.id]) next(); else if (d > 70 && cur.i > 0) { cur.i--; cur.sel = []; renderQuiz(); } };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
function finishSession() {
  clearInterval(timerHandle);
  const ids = cur.ids.filter((id) => cur.res[id]);
  const ok = ids.filter((id) => cur.res[id].ok).length;
  const sess = { sid: cur.sid, mode: cur.mode, label: cur.label, t: cur.start, dur: Date.now() - cur.start, n: ids.length, ok, items: ids.map((id) => ({ q: id, a: cur.res[id].sel, ok: cur.res[id].ok })) };
  S.sessions.unshift(sess); save();
  cur = null;
  go('#/result');
}
function renderResult() {
  const s = S.sessions[0]; if (!s) { go('#/home'); return; }
  renderSession(s.sid, true);
}
function renderSession(sid, fresh = false) {
  const s = S.sessions.find((x) => x.sid === sid); if (!s) { go('#/history'); return; }
  if (s.mode === 'begriffe') { renderVocabSession(s, fresh); return; }
  if (s.mode === 'aussagen') { renderTFSession(s, fresh); return; }
  if (s.mode === 'abfrage') { renderIcdSession(s, fresh); return; }
  const pct = s.n ? Math.round((s.ok / s.n) * 100) : 0;
  const exam = s.mode === 'pruefung';
  const full = s.n === (DATA.meta.exam_size || 28);
  const passed = exam && full && s.ok >= (DATA.meta.pass_mark || 21);
  const byTopic = {};
  s.items.forEach((it) => { const q = QBY[it.q]; if (!q) return; const b = byTopic[q.topic] ||= { n: 0, ok: 0 }; b.n++; if (it.ok) b.ok++; });
  const verdict = exam ? (full ? (passed ? `<span class="pill ok">${ICON.check} Bestanden</span>` : `<span class="pill bad">${ICON.xs} Nicht bestanden</span>`) : '<span class="pill gray">Abgebrochen</span>') : `<span class="pill ${pct >= 75 ? 'ok' : 'warn'}">${pct} %</span>`;
  const wrong = s.items.filter((i) => !i.ok).length;
  app.innerHTML = `<div class="view">${topbar(s.label || 'Runde', '', fresh ? '#/home' : '#/history')}
    <div class="card scorecard">
      <div class="score">${s.ok}<small>/${s.n}</small></div>
      ${verdict}
      <div class="muted strong small">${fmtDate(s.t)} · ${fmtTime(Math.round(s.dur / 1000))}${exam ? ' · 21 nötig' : ''}</div>
    </div>
    <div class="stack" style="margin-top:12px">
      ${wrong ? `<button class="btn primary big" id="redo">Fehler nochmal üben (${wrong})</button>` : ''}
      <button class="btn" onclick="location.hash='#/home'"><span class="grow" style="text-align:center">Zurück zur Übersicht</span></button>
    </div>
    <h2>Nach Thema</h2>
    <div class="stack">${Object.entries(byTopic).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([t, b]) => `<div><div class="barrow"><span>${esc(t)}</span><span>${b.ok}/${b.n}</span></div><div class="bar"><i style="width:${(b.ok / b.n) * 100}%;background:${b.ok / b.n >= 0.75 ? 'var(--ok)' : 'var(--warn)'}"></i></div></div>`).join('')}</div>
    <h2>Fragen</h2>
    <div class="list">${s.items.map((it, i) => { const q = QBY[it.q]; if (!q) return ''; return `<div class="row" onclick="location.hash='#/review/${q.id}'"><span class="badge ${it.ok ? 'ok' : 'bad'}">${it.ok ? ICON.check : ICON.xs}</span><div class="grow"><div class="t">${i + 1}. ${esc(q.stem)}</div><div class="s">Deine Antwort ${it.a.join('+')} · Lösung ${q.answer.join('+')}</div></div></div>`; }).join('')}</div>
  </div>`;
  if ($('#redo')) $('#redo').onclick = () => startSession({ mode: 'lernen', ids: shuffle(s.items.filter((i) => !i.ok).map((i) => i.q)), feedback: true, label: 'Fehler wiederholen' });
  if (fresh && passed) confetti(160);
}
function renderReview(id) {
  const q = QBY[id]; if (!q) { go('#/home'); return; }
  const hist = S.answers.filter((a) => a.q === id).slice(-5).reverse();
  const last = hist[0];
  app.innerHTML = `<div class="view quiz">${topbar('Frage ansehen', `<button class="iconbtn" id="qflag">${S.flags[q.id] ? ICON.starFill : ICON.star}</button>`, 'history')}
    <div class="qcard">${questionHTML(q)}</div>
    <div class="options">${optionsHTML(q, last ? last.a : [], q)}</div>
    <div class="feedback neutral"><div class="head">Lösung ${q.answer.join(' + ')}</div>${q.disputed ? `<div class="warnbox">Schulen uneins: ${esc(Object.entries(q.keys).map(([s, a]) => `${s}: ${a}`).join(' · '))}</div>` : ''}${explHTML(q)}</div>
    ${hist.length ? `<div class="card"><b>Deine Versuche</b>${hist.map((a) => `<div class="small muted" style="display:flex;align-items:center;gap:6px;margin-top:4px"><span class="badge ${a.ok ? 'ok' : 'bad'}" style="width:20px;height:20px;flex-basis:20px">${a.ok ? ICON.check : ICON.xs}</span>${fmtDate(a.t)} · ${a.a.join('+')}</div>`).join('')}</div>` : ''}
    <div class="bottombar"><button class="btn primary" data-back="history">Zurück</button></div>
  </div>`;
  $('#qflag').onclick = () => { if (S.flags[q.id]) delete S.flags[q.id]; else S.flags[q.id] = 1; save(); $('#qflag').innerHTML = S.flags[q.id] ? ICON.starFill : ICON.star; };
}

// ---------- history / stats ----------
function renderHistory() {
  app.innerHTML = `<div class="view">${topbar('Verlauf')}
    ${S.sessions.length ? `<div class="list">${S.sessions.map((s) => `<div class="row" onclick="location.hash='#/session/${s.sid}'"><div class="grow"><div class="t">${esc(s.label || s.mode)} · ${s.ok}/${s.n}</div><div class="s">${fmtDate(s.t)} · ${fmtTime(Math.round(s.dur / 1000))}</div></div><span class="pill ${s.n && s.ok / s.n >= 0.75 ? 'ok' : 'warn'}">${s.n ? Math.round((s.ok / s.n) * 100) : 0} %</span></div>`).join('')}</div>` : '<p class="muted">Noch keine Runden. Leg los!</p>'}
  </div>`;
}
function renderStats() {
  const n = S.answers.length, ok = S.answers.filter((a) => a.ok).length;
  const week = S.answers.filter((a) => a.t > Date.now() - 7 * 86400000).length;
  const topics = {};
  S.answers.forEach((a) => { const q = QBY[a.q]; if (!q) return; const b = topics[q.topic] ||= { n: 0, ok: 0 }; b.n++; if (a.ok) b.ok++; });
  const boxes = [0, 0, 0, 0, 0, 0]; Object.values(S.srs).forEach((r) => boxes[r.box]++);
  const exams = {};
  Q.filter((q) => q.pool === 'official').forEach((q) => { const e = exams[q.exam] ||= { n: 0, seen: 0, ok: 0 }; e.n++; const r = S.srs[q.id]; if (r) { e.seen++; if (r.box > 0) e.ok++; } });
  app.innerHTML = `<div class="view">${topbar('Statistik')}
    <div class="statcard"><div><b class="num">${n}</b><span>Antworten</span></div><div><b class="num">${n ? Math.round((ok / n) * 100) : 0}<small>%</small></b><span>richtig gesamt</span></div><div><b class="num">${week}</b><span>letzte 7 Tage</span></div></div>
    <h2>Nach Thema</h2>
    <div class="stack">${Object.entries(topics).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([t, b]) => `<div onclick="startTopic('${esc(t).replace(/'/g, '&#39;')}')"><div class="barrow"><span>${esc(t)}</span><span>${Math.round((b.ok / b.n) * 100)} % · ${b.n}</span></div><div class="bar"><i style="width:${(b.ok / b.n) * 100}%;background:${b.ok / b.n >= 0.75 ? 'var(--ok)' : 'var(--warn)'}"></i></div></div>`).join('') || '<p class="muted">Noch keine Daten.</p>'}</div>
    <h2>Lernstufen</h2>
    <div class="card small">${['neu/falsch', '1× richtig', '2× richtig', '3× richtig', '4× richtig', 'sicher'].map((l, i) => `<div class="barrow" style="margin:3px 0"><span style="font-weight:600">${l}</span><span style="color:var(--text)">${boxes[i]}</span></div>`).join('')}<div class="muted" style="margin-top:6px">Falsche Fragen kommen sofort wieder, richtige nach 1, 3, 7, 14 und 30 Tagen.</div></div>
    <h2>Begriffe</h2>
    <div class="stack">${DECKS.map((d) => { const v = deckStats(d); if (!v.n) return ''; return `<div><div class="barrow"><span>${d}</span><span>${v.seen}/${v.n} gesehen · ${v.mastered} sicher</span></div><div class="bar"><i style="width:${(v.mastered / v.n) * 100}%"></i></div></div>`; }).join('')}</div>
    <h2>Richtig oder falsch</h2>
    <div class="card small">${(() => { const v = tfStats(); return `<div class="barrow"><span>Aussagen gesehen</span><span>${v.seen}/${v.n}</span></div><div class="bar" style="margin:6px 0"><i style="width:${(v.mastered / v.n) * 100}%"></i></div><div class="muted">${v.mastered} sicher · ${v.due} fällig</div>`; })()}</div>
    ${ICD.topics.length ? `<h2>ICD-10 Abfragen</h2>
    <div class="stack">${[I_CHAPTER, ...ICD.blocks].map((b) => { const cs = iCardsOf(iTopicsOf(b.id)); if (!cs.length) return ''; const v = iStats(cs); return `<div onclick="location.hash='#/icdb/${b.id}'"><div class="barrow"><span>${b.id} · ${esc(b.short)}</span><span>${v.seen}/${v.n} gesehen · ${v.sure} sicher</span></div><div class="bar"><i style="width:${(v.sure / v.n) * 100}%"></i></div></div>`; }).join('')}</div>` : ''}
    <h2>Prüfungen abgedeckt</h2>
    <div class="stack">${Object.entries(exams).map(([e, v]) => `<div><div class="barrow"><span>${esc(e)}</span><span>${v.seen}/${v.n} gesehen · ${v.ok} richtig</span></div><div class="bar"><i style="width:${(v.seen / v.n) * 100}%"></i></div></div>`).join('')}</div>
  </div>`;
}
window.startTopic = (t) => startSession({ mode: 'lernen', ids: pickLearning({ official: true, husum: true, likamundi: true }, t, S.settings.len), feedback: true, label: t });
function renderTopics() {
  const pools = { official: true, husum: true, likamundi: true };
  const topics = {};
  poolQuestions(pools).forEach((q) => { const b = topics[q.topic] ||= { n: 0, ok: 0, seen: 0 }; b.n++; const r = S.srs[q.id]; if (r) { b.seen++; if (r.box > 0) b.ok++; } });
  app.innerHTML = `<div class="view">${topbar('Themen')}
    <p class="muted small">Themen sind automatisch per Stichwort zugeordnet. Antippen startet eine Runde mit ${S.settings.len} Fragen aus allen Pools.</p>
    <div class="list">${Object.entries(topics).sort((a, b) => b[1].n - a[1].n).map(([t, b]) => `<div class="row" onclick="startTopic('${esc(t).replace(/'/g, '&#39;')}')"><div class="grow"><div class="t">${esc(t)}</div><div class="s">${b.n} Fragen · ${b.seen} gesehen · ${b.ok} gerade richtig</div><div class="bar" style="margin-top:6px"><i style="width:${(b.ok / b.n) * 100}%"></i></div></div></div>`).join('')}</div>
  </div>`;
}
function renderFlagged() {
  const ids = Object.keys(S.flags).filter((id) => QBY[id]);
  app.innerHTML = `<div class="view">${topbar('Markierte Fragen')}
    ${ids.length ? `<button class="btn primary" id="go">Markierte üben (${ids.length})</button><div class="list" style="margin-top:10px">${ids.map((id) => `<div class="row" onclick="location.hash='#/review/${id}'"><div class="grow"><div class="t">${esc(QBY[id].stem)}</div><div class="s">${esc(QBY[id].exam)}</div></div></div>`).join('')}</div>` : '<p class="muted">Noch nichts markiert. Tippe den Stern bei einer Frage.</p>'}</div>`;
  if ($('#go')) $('#go').onclick = () => startSession({ mode: 'lernen', ids: shuffle(ids), feedback: true, label: 'Markierte' });
}

// ---------- vocab (Begriffe) ----------
const DECKS = ['Fachbegriffe', 'Abwehrmechanismen', 'Abkürzungen', 'Wortbausteine', 'Allgemein', 'Medizinisch', 'Fremdwörter'];
const DECK_INFO = { Fachbegriffe: 'aus der Fachbegriffe-Liste, mit Quiz', Abwehrmechanismen: 'Freud & Co.', Abkürzungen: 'ICD, DSM, AMDP …', Wortbausteine: 'Vor- und Nachsilben aus dem Latein', Allgemein: 'allgemeine Vokabeln', Medizinisch: 'medizinische Vokabeln', Fremdwörter: 'Liste von Donatella' };
let VC = [], VCBY = {};
// The vocabulary comes from Excel lists in the course folder and has no checked source; every place that shows an entry says so.
const NO_SRC = '<span class="pill warn nosrc">ohne Quelle</span>';
function buildVocab() {
  VC = VOCAB.map((v) => ({ deck: 'Fachbegriffe', term: v.term, text: v.explanation, note: v.mnemonic, category: v.category, quiz: v }))
    .concat((DATA.cards || []).map((c) => ({ deck: c.deck, term: c.term, text: c.text, note: c.note || '', category: c.category || '' })));
  VCBY = {}; VC.forEach((c) => { c.k = c.deck + '|' + c.term; VCBY[c.k] = c; });
}
function vUpdate(k, ok) {
  const r = (S.vocab[k] && typeof S.vocab[k].box === 'number') ? S.vocab[k] : { box: 0, due: 0, seen: 0, wrong: 0 };
  r.seen++; if (ok) r.box = Math.min(r.box + 1, 5); else { r.box = 0; r.wrong++; }
  r.due = today() + BOX_DAYS[r.box]; r.last = Date.now(); S.vocab[k] = r;
  S.vanswers.push({ t: Date.now(), k, ok });
}
function vState(k) { const r = S.vocab[k]; return r && typeof r.box === 'number' ? r : null; }
function pickVocab(deck, n) {
  const t = today();
  const cs = VC.filter((c) => !deck || c.deck === deck);
  const wrong = [], due = [], fresh = [], rest = [];
  cs.forEach((c) => { const r = vState(c.k); if (!r) fresh.push(c); else if (r.box === 0) wrong.push(c); else if (r.due <= t) due.push(c); else rest.push(c); });
  shuffle(wrong); shuffle(due); shuffle(fresh); rest.sort((a, b) => vState(a.k).due - vState(b.k).due);
  return [...wrong, ...due, ...fresh, ...rest].slice(0, n).map((c) => c.k);
}
const _words = (t) => new Set(normS(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
function pickDistractors(c, n, exclude = []) {
  const T = (x) => x.quiz ? x.quiz.correct : x.text;  // same style as the correct answer of that deck
  const base = T(c), cw = _words(base), ex = exclude.map(normS);
  const ok = (x) => { const t = T(x); if (x.k === c.k || x.deck !== c.deck || !t || normS(t) === normS(base) || ex.includes(normS(t)) || normS(x.term) === normS(c.term)) return false; const xw = _words(t); let shared = 0; xw.forEach((w) => { if (cw.has(w)) shared++; }); return shared / Math.max(1, Math.min(cw.size, xw.size)) < 0.34; };
  const same = shuffle(VC.filter((x) => ok(x) && x.category && x.category === c.category));
  const other = shuffle(VC.filter((x) => ok(x) && !(x.category && x.category === c.category)));
  const seen = new Set(); const out = [];
  for (const x of [...same, ...other]) { const t = T(x); if (seen.has(normS(t))) continue; seen.add(normS(t)); out.push(t); if (out.length === n) break; }
  return out;
}
function deckStats(deck) {
  const t = today(); let n = 0, seen = 0, mastered = 0, due = 0;
  VC.forEach((c) => { if (c.deck !== deck) return; n++; const r = vState(c.k); if (r) { seen++; if (r.box >= 3) mastered++; if (r.box === 0 || r.due <= t) due++; } });
  return { n, seen, mastered, due };
}
function renderVocab() {
  const q = deckStats('Fachbegriffe');
  app.innerHTML = `<div class="view">${topbar('Begriffe')}
    <button class="cta" id="vquiz"><span class="grow"><b class="display">Begriffe-Quiz</b><small>${q.n} Fachbegriffe · 4 Antworten · ${q.due} fällig · ${q.n - q.seen} neu</small></span><span class="ring">${ICON.bolt}</span></button>
    <div class="warnbox" style="margin-top:12px"><b>Ohne Quelle:</b> Diese ${VC.length} Begriffe stammen aus den Excel-Listen im Kursordner. Sie sind nicht gegen Fachbuch, ICD-10 oder Prüfungen geprüft. Im Zweifel nachschlagen.</div>
    <div class="seg" id="vmode" style="margin-top:12px"><button class="${S.settings.vocabMode !== 'cards' ? 'on' : ''}" data-m="quiz">Auswahl (4 Antworten)</button><button class="${S.settings.vocabMode === 'cards' ? 'on' : ''}" data-m="cards">Karteikarten</button></div>
    <p class="muted small" style="margin:8px 2px 2px">${S.settings.vocabMode === 'cards' ? 'Begriff sehen, antippen zum Aufdecken, dann „Wusste ich“ oder „Nochmal“.' : 'Begriff oben, vier Antworten zur Auswahl. Die falschen sind echte Erklärungen anderer Begriffe aus derselben Liste.'} Falsche kommen sofort wieder, richtige nach 1, 3, 7, 14 und 30 Tagen.</p>
    <div class="list">${DECKS.map((d) => { const s = deckStats(d); if (!s.n) return ''; return `<div class="row" data-deck="${d}"><div class="grow"><div class="t">${d}</div><div class="s">${s.n} Karten · ${s.due} fällig · ${s.mastered} sicher · ${esc(DECK_INFO[d] || '')}</div><div class="bar" style="margin-top:6px"><i style="width:${(s.mastered / s.n) * 100}%"></i></div></div>${ICON.chevron}</div>`; }).join('')}</div>
  </div>`;
  $('#vquiz').onclick = () => startVocab('quiz', 'Fachbegriffe');
  app.querySelectorAll('[data-deck]').forEach((r) => r.onclick = () => startVocab(S.settings.vocabMode === 'cards' ? 'cards' : 'quiz', r.dataset.deck));
  $('#vmode').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.vocabMode = b.dataset.m; save(); renderVocab(); };
}
let vs = null;
function startVocab(kind, deck, keys) {
  const items = keys || pickVocab(deck, S.settings.len);
  if (!items.length) { toast('Keine Karten in diesem Stapel'); return; }
  vs = { sid: Date.now().toString(36), kind, deck, items, i: 0, res: {}, start: Date.now(), revealed: false, flip: items.map(() => false) };
  go('#/vsession');
}
function renderVSession() {
  if (!vs) { go('#/vocab'); return; }
  if (vs.i >= vs.items.length) { finishVocab(); return; }
  const c = VCBY[vs.items[vs.i]]; if (!c) { vs.i++; renderVSession(); return; }
  const n = vs.items.length, answered = Object.keys(vs.res).length;
  const head = `<div class="topbar compact"><button class="iconbtn" id="qclose" aria-label="Beenden">${ICON.x}</button><div class="progress"><i style="width:${(answered / n) * 100}%"></i></div><div class="tb-right" style="min-width:56px;justify-content:flex-end"><span>${vs.i + 1}<span class="muted">/${n}</span></span></div><div style="width:44px"></div></div>`;
  if (vs.kind === 'quiz') {
    const v = c.quiz;
    const opts = vs.opts || (vs.opts = shuffle(v ? [{ t: v.correct, ok: true }, { t: v.distractor, ok: false }, ...pickDistractors(c, 2, [v.distractor]).map((t) => ({ t, ok: false }))] : [{ t: c.text, ok: true }, ...pickDistractors(c, 3).map((t) => ({ t, ok: false }))]));
    app.innerHTML = `<div class="view quiz">${head}
      <div class="vocab-card"><div class="cat">${esc(c.category || 'Begriff')}</div><div class="term">${esc(c.term)}</div>${NO_SRC}${c.note ? `<div class="mnemo">${ICON.bulb}<span>${esc(c.note)}</span></div>` : ''}</div>
      <div class="options">${opts.map((o, i) => `<button class="opt tall" data-ok="${o.ok}"><span class="letter">${'ABCD'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
      <div id="fb"></div>
      <p class="hint">Antippen – geht automatisch weiter</p>
    </div>`;
    app.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
      if (vs.res[c.k]) return;
      const ok = b.dataset.ok === 'true';
      app.querySelectorAll('.opt').forEach((x) => { x.disabled = true; x.classList.add(x.dataset.ok === 'true' ? 'correct' : (x === b ? 'wrong' : 'dim')); });
      vs.res[c.k] = { ok }; vUpdate(c.k, ok); save(); haptic(ok);
      if (v && c.text) $('#fb').innerHTML = `<div class="feedback neutral"><div class="small" style="font-weight:600">${esc(c.text)}</div></div>`;
      else if (c.note) $('#fb').innerHTML = `<div class="feedback neutral"><div class="small" style="font-weight:600">${esc(c.note)}</div></div>`;
      setTimeout(() => { if (!vs) return; vs.i++; vs.opts = null; renderVSession(); }, ok ? 700 : 1600);
    });
  } else {
    const flipped = vs.flip[vs.i] && c.deck !== 'Wortbausteine';
    const front = flipped ? c.text : c.term, back = flipped ? c.term : c.text;
    app.innerHTML = `<div class="view quiz">${head}
      <button class="flash${vs.revealed ? ' open' : ''}" id="flash">
        <span class="cat">${esc(c.deck)}${c.category ? ' · ' + esc(c.category) : ''}</span>
        ${NO_SRC}
        <span class="${flipped ? 'text' : 'term'}">${esc(front)}</span>
        ${vs.revealed ? `<span class="divider"></span><span class="${flipped ? 'term' : 'text'}">${esc(back)}</span>${c.note ? `<span class="mnemo">${ICON.bulb}<span>${esc(c.note)}</span></span>` : ''}` : `<span class="muted small">Antippen zum Aufdecken</span>`}
      </button>
      ${vs.revealed ? `<div class="rate"><button class="btn bad" id="no">${ICON.xs} Nochmal</button><button class="btn ok" id="yes">${ICON.check} Wusste ich</button></div>` : '<p class="hint">Erst überlegen, dann aufdecken</p>'}
    </div>`;
    const flash = $('#flash');
    flash.onclick = () => { if (!vs.revealed) { vs.revealed = true; renderVSession(); } };
    const rate = (ok) => { if (vs.res[c.k]) return; vs.res[c.k] = { ok }; vUpdate(c.k, ok); save(); haptic(ok); flash.classList.add(ok ? 'swipe-r' : 'swipe-l'); setTimeout(() => { if (!vs) return; vs.i++; vs.revealed = false; renderVSession(); }, 180); };
    if (vs.revealed) { $('#no').onclick = () => rate(false); $('#yes').onclick = () => rate(true); }
    let x0 = null, dx = 0;
    flash.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; }, { passive: true });
    flash.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) flash.style.transform = `translateX(${dx * 0.6}px) rotate(${dx / 40}deg)`; }, { passive: true });
    const end = () => { if (x0 === null) return; flash.style.transform = ''; const d = dx; x0 = null; if (vs.revealed && d < -70) rate(false); else if (vs.revealed && d > 70) rate(true); };
    flash.addEventListener('pointerup', end); flash.addEventListener('pointercancel', end);
  }
  $('#qclose').onclick = () => { if (answered === 0) { vs = null; go('#/vocab'); } else if (confirm('Runde beenden und auswerten?')) finishVocab(); };
}
function finishVocab() {
  const items = vs.items.filter((k) => vs.res[k]);
  const ok = items.filter((k) => vs.res[k].ok).length;
  S.sessions.unshift({ sid: vs.sid, mode: 'begriffe', kind: vs.kind, deck: vs.deck, label: `${vs.deck} · ${vs.kind === 'quiz' ? 'Quiz' : 'Karten'}`, t: vs.start, dur: Date.now() - vs.start, n: items.length, ok, items: items.map((k) => ({ k, ok: vs.res[k].ok })) });
  save(); vs = null; go('#/result');
}
function renderVocabSession(s, fresh = false) {
  const pct = s.n ? Math.round((s.ok / s.n) * 100) : 0;
  const wrong = s.items.filter((i) => !i.ok);
  app.innerHTML = `<div class="view">${topbar(s.label, '', fresh ? '#/vocab' : '#/history')}
    <div class="card scorecard"><div class="score">${s.ok}<small>/${s.n}</small></div><span class="pill ${pct >= 75 ? 'ok' : 'warn'}">${pct} %</span><div class="muted strong small">${fmtDate(s.t)} · ${fmtTime(Math.round(s.dur / 1000))}</div></div>
    <div class="stack" style="margin-top:12px">
      ${wrong.length ? `<button class="btn primary big" id="redo">Nochmal üben (${wrong.length})</button>` : ''}
      <button class="btn" onclick="location.hash='#/vocab'"><span class="grow" style="text-align:center">Zurück zu den Begriffen</span></button>
    </div>
    <h2>Karten ${NO_SRC}</h2>
    <div class="list">${s.items.map((it) => { const c = VCBY[it.k]; if (!c) return ''; return `<div class="row"><span class="badge ${it.ok ? 'ok' : 'bad'}">${it.ok ? ICON.check : ICON.xs}</span><div class="grow"><div class="t">${esc(c.term)}</div><div class="s" style="white-space:normal">${esc(c.text)}</div></div></div>`; }).join('')}</div>
  </div>`;
  if ($('#redo')) $('#redo').onclick = () => startVocab(s.kind, s.deck, shuffle(wrong.map((i) => i.k)));
}


// ---------- search ----------
let SIDX = null, searchTerm = '', SUGG = null;
function buildSuggest() {
  const freq = new Map(), disp = new Map();
  const add = (w, n) => { const k = normS(w); if (!k) return; freq.set(k, (freq.get(k) || 0) + n); if (!disp.has(k)) disp.set(k, w); };
  Q.forEach((q) => { [q.stem, ...(q.statements || []), ...Object.values(q.options)].join(' ').split(/[^A-Za-zÄÖÜäöüß-]+/).forEach((w) => { if (w.length >= 6 && /^[A-ZÄÖÜ]/.test(w)) add(w, 1); }); });
  VC.forEach((c) => add(c.term, 4));
  [...new Set(Q.map((q) => q.topic))].forEach((t) => add(t, 50));
  SUGG = [...freq.entries()].filter(([k, n]) => n >= 2).map(([k, n]) => ({ k, n, w: disp.get(k) })).sort((a, b) => b.n - a.n);
}
function suggest(term) {
  if (!SUGG) buildSuggest();
  const t = normS(term.trim()); if (t.length < 2) return [];
  const pre = SUGG.filter((e) => e.k.startsWith(t)), mid = SUGG.filter((e) => !e.k.startsWith(t) && e.k.includes(t));
  return [...pre, ...mid].filter((e) => e.k !== t).slice(0, 8).map((e) => e.w);
}
function addRecent(term) {
  const t = term.trim(); if (t.length < 2) return;
  S.recent = [t, ...S.recent.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 8); save();
}
window.sOpen = (id) => { addRecent(searchTerm); location.hash = '#/review/' + id; };
window.sPick = (t) => { searchTerm = t; addRecent(t); renderSearch(); };
const normS = (x) => String(x || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
function buildSearch() {
  SIDX = { q: Q.map((q) => ({ q, s: normS([q.stem, ...(q.statements || []), ...Object.values(q.options), q.exam, q.topic, q.general, ...Object.values(q.expl || {})].join(' ')) })),
           c: VC.map((c) => ({ c, s: normS([c.term, c.text, c.note, c.category, c.deck].join(' ')) })),
           i: ICD.topics.map((t) => ({ t, s: normS([t.code, t.name, t.ask, t.short, ...(t.codes || []), ...t.cards.flatMap((c) => [c.q, c.mnemo.text, c.more, ...c.points.map((p) => p.t + ' ' + (p.d || ''))])].join(' ')) })) };
}
function runSearch(term) {
  if (!SIDX) buildSearch();
  const words = normS(term).split(/\s+/).filter((w) => w.length >= 2);
  if (!words.length) return null;
  const hit = (e) => words.every((w) => e.s.includes(w));
  return { qs: SIDX.q.filter(hit).map((e) => e.q), cs: SIDX.c.filter(hit).map((e) => e.c), is: SIDX.i.filter(hit).map((e) => e.t) };
}
function renderSearch() {
  app.innerHTML = `<div class="view">${topbar('Suche')}
    <input type="search" id="sq" placeholder="z. B. Suizid, Schweigepflicht, Lithium" value="${esc(searchTerm)}" autocomplete="off" autocapitalize="none" enterkeyhint="search">
    <div id="ssugg" style="margin-top:10px"></div>
    <div id="sres" style="margin-top:12px"></div></div>`;
  const inp = $('#sq');
  let timer = null;
  const run = () => {
    searchTerm = inp.value; const r = runSearch(searchTerm); const box = $('#sres'); const sg = $('#ssugg');
    const chip = (t, cls = '') => `<button class="chip ${cls}" onclick="sPick('${esc(t).replace(/'/g, '&#39;')}')">${esc(t)}</button>`;
    if (!r) {
      sg.innerHTML = S.recent.length ? `<div class="muted small" style="margin-bottom:6px">Zuletzt gesucht</div><div class="chips">${S.recent.map((t) => chip(t)).join('')}<button class="chip" id="sclear" style="color:var(--muted)">löschen</button></div>` : '';
      const sc = $('#sclear'); if (sc) sc.onclick = () => { S.recent = []; save(); run(); };
      box.innerHTML = `<p class="muted">Suche in ${Q.length} Fragen, ${VC.length} Begriffen und ${ICD.topics.length} ICD-Themen. Mehrere Wörter müssen alle vorkommen.</p>`; return;
    }
    const sug = suggest(searchTerm);
    sg.innerHTML = sug.length ? `<div class="chips">${sug.map((t) => chip(t, 'on')).join('')}</div>` : '';
    const qs = r.qs, cs = r.cs, ist = r.is;
    const pool = (q) => q.pool === 'official' ? q.exam + ' · Nr. ' + q.nr : (q.pool === 'husum' ? q.exam : 'Likamundi');
    box.innerHTML = `<div class="barrow" style="margin-bottom:8px"><span>${qs.length} Fragen · ${cs.length} Begriffe${ist.length ? ` · ${ist.length} ICD-Themen` : ''}</span></div>
      ${ist.length ? `<div class="list" style="margin-bottom:12px">${ist.map((t) => `<div class="row" onclick="addRecent(searchTerm);iOpen('${t.id}')"><span class="codebadge${t.overview ? ' ov' : ''}">${esc(t.overview ? 'Ü' : t.code)}</span><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">ICD-10 · ${nKarten(t.cards.length)} · ${S.settings.icdMode === 'pruefer' ? 'Prüfer' : 'Selbsttest'}</div></div>${ICON.chevron}</div>`).join('')}</div>` : ''}
      ${qs.length ? `<button class="btn primary" id="sgo" style="margin-bottom:10px">Diese Fragen üben (${Math.min(qs.length, 60)})</button>` : ''}
      <div class="list">${qs.slice(0, 120).map((q) => `<div class="row" onclick="sOpen('${q.id}')"><div class="grow"><div class="t" style="white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(q.stem)}</div><div class="s">${esc(pool(q))} · ${esc(q.topic)}${S.srs[q.id] ? (S.srs[q.id].box > 0 ? ' · zuletzt richtig' : ' · zuletzt falsch') : ''}</div></div>${ICON.chevron}</div>`).join('')}
      ${qs.length > 120 ? `<p class="muted small">… und ${qs.length - 120} weitere. Suche verfeinern.</p>` : ''}</div>
      ${cs.length ? `<h2>Begriffe ${NO_SRC}</h2><div class="list">${cs.slice(0, 60).map((c) => `<div class="row" style="cursor:default"><div class="grow"><div class="t">${esc(c.term)} <span class="pill gray">${esc(c.deck)}</span></div><div class="s" style="white-space:normal">${esc(c.text)}${c.note ? ' · ' + esc(c.note) : ''}</div></div></div>`).join('')}</div>` : ''}`;
    const g = $('#sgo'); if (g) g.onclick = () => { addRecent(searchTerm); startSession({ mode: 'lernen', ids: shuffle(qs.map((q) => q.id)).slice(0, 60), feedback: true, label: 'Suche: ' + searchTerm.trim() }); };
  };
  inp.oninput = () => { clearTimeout(timer); timer = setTimeout(run, 120); };
  inp.onkeydown = (e) => { if (e.key === 'Enter') { inp.blur(); addRecent(inp.value); run(); } };
  run();
  if (!searchTerm) setTimeout(() => inp.focus(), 60);
}

// ---------- trends ----------
const PERIODS = [['2018–19', 2018, 2019], ['2020–22', 2020, 2022], ['2023–24', 2023, 2024], ['2025–26', 2025, 2026]];
function renderTrends() {
  const off = Q.filter((q) => q.pool === 'official');
  const exams = [...new Map(off.map((q) => [q.date, q.exam])).entries()].sort();
  const byExam = (d) => off.filter((q) => q.date === d);
  const shortLabel = (l) => l.replace('Oktober', 'Okt').replace('März', 'Mär');
  const typeRows = exams.map(([d, l]) => { const ex = byExam(d); const c = { einfach: 0, mehrfach: 0, kombination: 0 }; ex.forEach((q) => c[q.type]++); const v = ex.filter((q) => q.vignette).length;
    return `<div class="trow"><span class="tl">${esc(shortLabel(l))}</span><span class="stack"><i style="flex:${c.einfach};background:var(--muted)" title="Einfachauswahl ${c.einfach}"></i><i style="flex:${c.mehrfach};background:var(--primary)" title="Mehrfachauswahl ${c.mehrfach}"></i><i style="flex:${c.kombination};background:var(--bar3)" title="Aussagenkombination ${c.kombination}"></i></span><span class="tn">${c.einfach} · <b>${c.mehrfach}</b> · ${c.kombination}</span><span class="tv"><i style="width:${(v / 28) * 100}%"></i></span><span class="tn">${v}</span></div>`; }).join('');
  const per = PERIODS.map(([name, a, b]) => { const qs = off.filter((q) => { const y = +q.date.slice(0, 4); return y >= a && y <= b; }); const n = new Set(qs.map((q) => q.date)).size; const c = {}; qs.forEach((q) => { c[q.topic] = (c[q.topic] || 0) + 1; }); return { name, n, c }; });
  const topics = [...new Set(off.map((q) => q.topic))].sort((x, y) => (per[3].c[y] || 0) / per[3].n - (per[3].c[x] || 0) / per[3].n);
  const topicRows = topics.map((t) => { const vals = per.map((p) => (p.c[t] || 0) / p.n); const d = vals[3] - vals[0]; const tr = d >= 1 ? '<span class="pill ok">steigt</span>' : d <= -1 ? '<span class="pill warn">sinkt</span>' : '<span class="pill gray">stabil</span>';
    return `<div class="trow topic" onclick="startTopic('${esc(t).replace(/'/g, '&#39;')}')"><span class="tl">${esc(t)}</span><span class="tt">${tr}</span><span class="nums">${vals.map((v) => `<span>${v.toFixed(1).replace('.', ',')}</span>`).join('')}</span></div>`; }).join('');
  const nM = off.filter((q) => q.type === 'mehrfach').length, nV = off.filter((q) => q.vignette).length;
  app.innerHTML = `<div class="view">${topbar('Trends')}
    <p class="muted small">Ausgewertet über ${exams.length} Prüfungen mit ${off.length} Originalfragen. Fragetyp und Datum stehen wörtlich in jeder Frage. Themen sind automatisch per Stichwort zugeordnet und auf Zeiträume gemittelt, einzelne Fragen können daneben liegen.</p>
    <h2>Gezielt üben</h2>
    <div class="stack">
      <button class="btn" id="tM"><span class="ico">${ICON.layers}</span><span class="grow">Nur Mehrfachauswahl<span class="sub">${nM} Fragen · zwei Antworten müssen stimmen</span></span></button>
      <button class="btn" id="tV"><span class="ico">${ICON.bookOpen}</span><span class="grow">Nur Fallvignetten<span class="sub">${nV} Fragen mit Fallbeschreibung</span></span></button>
    </div>
    <h2>Fragetypen je Prüfung</h2>
    <div class="legend"><span><i style="background:var(--muted)"></i>Einfach</span><span><i style="background:var(--primary)"></i>Mehrfach</span><span><i style="background:var(--bar3)"></i>Kombination</span><span style="margin-left:auto">Vignetten</span></div>
    <div class="ttable">${typeRows}</div>
    <p class="muted small">Seit 2025 weniger Aussagenkombinationen, dafür mehr Mehrfachauswahl und mehr Fallvignetten.</p>
    <h2>Themen im Zeitverlauf</h2>
    <p class="muted small">Durchschnittliche Fragen pro Prüfung mit 28 Fragen. Antippen startet eine Runde zum Thema.</p>
    <div class="ttable"><div class="trow head"><span class="nums">${per.map((p) => `<span>${p.name}</span>`).join('')}</span></div>${topicRows}</div>
  </div>`;
  $('#tM').onclick = () => startSession({ mode: 'lernen', ids: pickLearning({ official: true }, null, S.settings.len, (q) => q.type === 'mehrfach'), feedback: true, label: 'Mehrfachauswahl' });
  $('#tV').onclick = () => startSession({ mode: 'lernen', ids: pickLearning({ official: true }, null, S.settings.len, (q) => q.vignette), feedback: true, label: 'Fallvignetten' });
}


// ---------- true/false statements (derived from Aussagenkombinationen, truth = official key) ----------
let TF = [], TFBY = {}, ts = null;
function buildTF() { TF = DATA.statements || []; TFBY = {}; TF.forEach((x) => { TFBY[x.id] = x; }); }
function tfState(id) { const r = S.tf[id]; return r && typeof r.box === 'number' ? r : null; }
function tfUpdate(id, ok) {
  const r = tfState(id) || { box: 0, due: 0, seen: 0, wrong: 0 };
  r.seen++; if (ok) r.box = Math.min(r.box + 1, 5); else { r.box = 0; r.wrong++; }
  r.due = today() + BOX_DAYS[r.box]; r.last = Date.now(); S.tf[id] = r; S.tfanswers.push({ t: Date.now(), k: id, ok });
}
function pickTF(n, topic) {
  const t = today(); const xs = TF.filter((x) => !topic || x.topic === topic);
  const wrong = [], due = [], fresh = [], rest = [];
  xs.forEach((x) => { const r = tfState(x.id); if (!r) fresh.push(x); else if (r.box === 0) wrong.push(x); else if (r.due <= t) due.push(x); else rest.push(x); });
  shuffle(wrong); shuffle(due); shuffle(fresh); rest.sort((a, b) => tfState(a.id).due - tfState(b.id).due);
  // spread statements of the same question apart
  const out = [], seenQ = new Set(), later = [];
  for (const x of [...wrong, ...due, ...fresh, ...rest]) { if (out.length >= n) break; if (seenQ.has(x.qid)) { later.push(x); continue; } seenQ.add(x.qid); out.push(x); }
  for (const x of later) { if (out.length >= n) break; out.push(x); }
  return out.map((x) => x.id);
}
function tfStats() { const t = today(); let seen = 0, mastered = 0, due = 0; TF.forEach((x) => { const r = tfState(x.id); if (r) { seen++; if (r.box >= 3) mastered++; if (r.box === 0 || r.due <= t) due++; } }); return { n: TF.length, seen, mastered, due }; }
function startTF(ids, label) {
  const items = ids || pickTF(Math.max(20, S.settings.len));
  if (!items.length) { toast('Keine Aussagen'); return; }
  ts = { sid: Date.now().toString(36), items, i: 0, res: {}, start: Date.now(), label: label || 'Richtig oder falsch' };
  go('#/tf');
}
function renderTF() {
  if (!ts) { go('#/home'); return; }
  if (ts.i >= ts.items.length) { finishTF(); return; }
  const x = TFBY[ts.items[ts.i]]; if (!x) { ts.i++; renderTF(); return; }
  const n = ts.items.length, answered = Object.keys(ts.res).length;
  app.innerHTML = `<div class="view quiz">
    <div class="topbar compact"><button class="iconbtn" id="qclose" aria-label="Beenden">${ICON.x}</button><div class="progress"><i style="width:${(answered / n) * 100}%"></i></div><div class="tb-right" style="min-width:56px;justify-content:flex-end"><span>${ts.i + 1}<span class="muted">/${n}</span></span></div><div style="width:44px"></div></div>
    <div class="tfcard" id="tfcard">
      <div class="qmeta">${esc(x.exam)} · ${esc(x.topic)}</div>
      <div class="tfstem">${stemHTML(x.stem)}</div>
      <div class="tfstmt"><b class="accent">${x.n}</b> ${esc(x.text)}</div>
      <div class="tfverdict" id="tfv"></div>
    </div>
    <div class="rate"><button class="btn bad" id="no">${ICON.xs} Falsch</button><button class="btn ok" id="yes">${ICON.check} Richtig</button></div>
    <p class="hint">Nach links wischen = falsch · nach rechts = richtig</p>
  </div>`;
  const card = $('#tfcard');
  const answer = (saidTrue) => {
    if (ts.res[x.id]) return;
    const ok = saidTrue === x.truth; ts.res[x.id] = { a: saidTrue, ok }; tfUpdate(x.id, ok); save(); haptic(ok);
    card.classList.add(ok ? 'right' : 'wrong');
    $('#tfv').innerHTML = `<span class="pill ${ok ? 'ok' : 'bad'}">${ok ? 'Richtig erkannt' : 'Daneben'}</span> <span class="small strong">Die Aussage ist ${x.truth ? 'richtig' : 'falsch'}.</span> <a href="#/review/${x.qid}" class="small">Frage ansehen</a>`;
    $('#no').disabled = $('#yes').disabled = true;
    setTimeout(() => { if (!ts) return; card.classList.add(saidTrue ? 'swipe-r' : 'swipe-l'); setTimeout(() => { if (!ts) return; ts.i++; renderTF(); }, 160); }, ok ? 650 : 1500);
  };
  $('#no').onclick = () => answer(false); $('#yes').onclick = () => answer(true);
  let x0 = null, dx = 0;
  card.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; }, { passive: true });
  card.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) card.style.transform = `translateX(${dx * 0.6}px) rotate(${dx / 40}deg)`; }, { passive: true });
  const end = () => { if (x0 === null) return; card.style.transform = ''; const d = dx; x0 = null; if (d < -70) answer(false); else if (d > 70) answer(true); };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  $('#qclose').onclick = () => { if (answered === 0) { ts = null; go('#/home'); } else if (confirm('Runde beenden und auswerten?')) finishTF(); };
}
function finishTF() {
  const items = ts.items.filter((id) => ts.res[id]);
  const ok = items.filter((id) => ts.res[id].ok).length;
  S.sessions.unshift({ sid: ts.sid, mode: 'aussagen', label: ts.label, t: ts.start, dur: Date.now() - ts.start, n: items.length, ok, items: items.map((id) => ({ k: id, a: ts.res[id].a, ok: ts.res[id].ok })) });
  save(); ts = null; go('#/result');
}
function renderTFSession(s, fresh = false) {
  const pct = s.n ? Math.round((s.ok / s.n) * 100) : 0;
  const wrong = s.items.filter((i) => !i.ok);
  app.innerHTML = `<div class="view">${topbar(s.label, '', fresh ? '#/home' : '#/history')}
    <div class="card scorecard"><div class="score">${s.ok}<small>/${s.n}</small></div><span class="pill ${pct >= 75 ? 'ok' : 'warn'}">${pct} %</span><div class="muted strong small">${fmtDate(s.t)} · ${fmtTime(Math.round(s.dur / 1000))}</div></div>
    <div class="stack" style="margin-top:12px">
      ${wrong.length ? `<button class="btn primary big" id="redo">Falsche nochmal (${wrong.length})</button>` : ''}
      <button class="btn" onclick="location.hash='#/home'"><span class="grow" style="text-align:center">Zurück zur Übersicht</span></button>
    </div>
    <h2>Aussagen</h2>
    <div class="list">${s.items.map((it) => { const x = TFBY[it.k]; if (!x) return ''; return `<div class="row" onclick="location.hash='#/review/${x.qid}'"><span class="badge ${it.ok ? 'ok' : 'bad'}">${it.ok ? ICON.check : ICON.xs}</span><div class="grow"><div class="t" style="white-space:normal">${esc(x.text)}</div><div class="s">Aussage ist ${x.truth ? 'richtig' : 'falsch'} · ${esc(x.exam)}</div></div>${ICON.chevron}</div>`; }).join('')}</div>
  </div>`;
  if ($('#redo')) $('#redo').onclick = () => startTF(shuffle(wrong.map((i) => i.k)), 'Aussagen wiederholen');
}

// ---------- ICD-10 Kapitel F: Abfragen (Selbsttest + Prüfer) ----------
const W_NAMES = { was: 'Was ist das?', woran: 'Woran erkenne ich es?', dauer: 'Wie lange?', formen: 'Welche Formen?', dd: 'Womit verwechseln?', wen: 'Wen trifft es?', hilft: 'Was hilft?', gliederung: 'Gliederung', extra: 'Gut zu wissen' };
const I_CHAPTER = { id: 'F', range: 'F00–F99', title: 'Kapitel F im Überblick', short: 'Kapitel F' };
// shown while the blocks are rebuilt one by one from the official ICD-10-GM text and the original exams
function iDraft() {
  const done = ICD.blocks.filter((b) => ICD.topics.some((t) => t.block === b.id && !t.overview)).map((b) => b.id);
  const open = ICD.blocks.map((b) => b.id).filter((id) => !done.includes(id));
  if (!open.length) return '';
  return `<div class="warnbox" style="margin:10px 0 0"><b>Im Neuaufbau:</b> Jede Karte ist wörtlich mit der amtlichen ICD-10-GM 2026 oder einer Originalprüfung belegt (Knopf „§ Quellen“). Fertig: ${done.join(', ') || '–'}. Noch in Arbeit: ${open.join(', ')}.</div>`;
}
const I_MODE_INFO = {
  self: 'Frage lesen, laut antworten, bei Bedarf die Eselsbrücke holen. Dann aufdecken und antippen, was du wusstest.',
  pruefer: 'Für die Person, die abfragt: Einstiegsfrage, alle Stichpunkte und Eselsbrücken sind sofort offen. Antippen, was genannt wurde.',
};
let ICD = { blocks: [], topics: [] }, ITOP = {}, ICARD = {}, ICODE = {}, ICOBJ = {}, is = null, ip = null, iMapFilter = '';
const iOpenCodes = new Set();
function buildIcd() {
  ICD = DATA.icd || { blocks: [], topics: [] }; ITOP = {}; ICARD = {}; ICODE = {}; ICOBJ = {};
  ICD.blocks.forEach((b) => b.codes.forEach((c) => { ICOBJ[c.c] = c; }));
  ICD.topics.forEach((t) => { ITOP[t.id] = t; t.cards.forEach((c) => { c.tid = t.id; ICARD[c.id] = c; }); if (!t.overview) (t.codes || []).forEach((code) => { if (!ICODE[code]) ICODE[code] = t.id; }); });
}
const iBlock = (id) => (id === 'F' ? I_CHAPTER : ICD.blocks.find((b) => b.id === id));
const iTopicsOf = (bid) => ICD.topics.filter((t) => t.block === bid);
const iCardsOf = (ts) => ts.flatMap((t) => t.cards);
const nKarten = (n) => `${n} ${n === 1 ? 'Karte' : 'Karten'}`;
const iNeed = (c) => Math.min(c.need || c.points.length, c.points.length);
function iState(id) { const r = S.icd[id]; return r && typeof r.box === 'number' ? r : null; }
// 2 = sicher (genug Punkte ohne Tipp), 1 = teilweise (genug mit Tipp oder mind. die Hälfte), 0 = nicht gewusst
function iGrade(c, hits, tip) { if (hits >= iNeed(c)) return tip ? 1 : 2; return hits * 2 >= c.points.length ? 1 : 0; }
function iUpdate(id, lvl, hits, miss, keepFlag) {
  const r = iState(id) || { box: 0, due: 0, seen: 0, wrong: 0 };
  r.seen++;
  if (lvl === 2) r.box = Math.min(r.box + 1, 5); else if (lvl === 1) r.box = 1; else { r.box = 0; r.wrong++; }
  r.due = today() + BOX_DAYS[r.box]; r.last = Date.now(); r.lvl = lvl; r.miss = miss || []; S.icd[id] = r;
  if (lvl === 2 && !keepFlag) delete S.iflag[id];
  S.ianswers.push({ t: Date.now(), k: id, ok: lvl === 2, h: hits });
}
function iStats(cards) { const t = today(); let seen = 0, sure = 0, due = 0; cards.forEach((c) => { const r = iState(c.id); if (r) { seen++; if (r.box >= 3) sure++; if (r.box === 0 || r.due <= t) due++; } }); return { n: cards.length, seen, sure, due, fresh: cards.length - seen }; }
function iPick(cards, n) {  // new cards keep their authored order (Hauptsymptome before Zusatzsymptome)
  const t = today(), wrong = [], due = [], fresh = [], rest = [];
  cards.forEach((c) => { const r = iState(c.id); if (!r) fresh.push(c); else if (r.box === 0) wrong.push(c); else if (r.due <= t) due.push(c); else rest.push(c); });
  shuffle(wrong); shuffle(due); rest.sort((a, b) => iState(a.id).due - iState(b.id).due);
  return [...wrong, ...due, ...fresh, ...rest].slice(0, n).map((c) => c.id);
}
function iWeakTopics(ts) { const sc = (t) => t.cards.reduce((a, c) => a + (iState(c.id) ? iState(c.id).box : 0), 0) / t.cards.length; return shuffle([...ts]).sort((a, b) => sc(a) - sc(b)).map((t) => t.id); }
// "Wiederholen": cards marked by hand (or "Nicht gewusst" in Prüfer mode); cleared once answered sicher in a later round
const iFlagged = () => Object.keys(S.iflag).filter((id) => ICARD[id]).sort((a, b) => S.iflag[a] - S.iflag[b]);
function iToggleFlag(id, on, x) { if (on ?? !S.iflag[id]) { S.iflag[id] = Date.now(); if (x) x.flagged.add(id); } else delete S.iflag[id]; save(); }
function iStartFlagged() {
  const ids = iFlagged(); if (!ids.length) return;
  if (S.settings.icdMode === 'pruefer') startPruefer([...new Set(ids.map((id) => ICARD[id].tid))], 'Prüfer · markiert');
  else startSelf(ids, 'Markiert · wiederholen');
}
window.iOpen = (tid) => {
  const t = ITOP[tid]; if (!t) return;
  if (S.settings.icdMode === 'pruefer') { const ids = iTopicsOf(t.block).map((x) => x.id); startPruefer(ids.slice(ids.indexOf(tid)), 'Prüfer · ' + t.block); }
  else startSelf(t.cards.map((c) => c.id), t.name);
};
function iModeSeg() { const p = S.settings.icdMode === 'pruefer'; return `<div class="seg" id="imode"><button class="${p ? '' : 'on'}" data-m="self">Selbsttest</button><button class="${p ? 'on' : ''}" data-m="pruefer">Prüfer</button></div>`; }
function bindModeSeg(rerender) { const el = $('#imode'); if (el) el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.icdMode = b.dataset.m; save(); rerender(); }; }
function iTopicRow(t) {
  const s = iStats(t.cards);
  return `<div class="row" onclick="iOpen('${t.id}')"><span class="codebadge${t.overview ? ' ov' : ''}">${esc(t.overview ? 'Ü' : t.code)}</span><div class="grow"><div class="t" style="white-space:normal">${esc(t.name)}</div><div class="s">${nKarten(t.cards.length)} · ${s.sure} sicher${s.due ? ` · ${s.due} fällig` : ''}</div><div class="bar" style="margin-top:6px"><i style="width:${(s.sure / t.cards.length) * 100}%"></i></div></div>${ICON.chevron}</div>`;
}
const iSubsHTML = (subs, open) => (open
  ? `<div class="csubx">${subs.map(([k, n, d]) => `<div class="csubrow"><b>${k ? esc(k) : '·'}</b><span><span class="csn">${esc(n)}</span>${d ? `<small>${esc(d)}</small>` : ''}</span></div>`).join('')}</div>`
  : `<div class="csub">${subs.map(([k, n]) => `<span>${k ? `<b>${k}</b> ` : ''}${esc(n)}</span>`).join('')}</div>`);
function iCodeRow(c) {
  const tid = ICODE[c.c], subs = c.sub || [], hasX = !!c.d || !!c.i || subs.some((x) => x[2]), open = hasX && iOpenCodes.has(c.c);
  const body = open ? `<div class="cbody">${c.d ? `<div class="cdesc">${esc(c.d)}</div>` : ''}${c.i ? `<div class="cdesc muted small"><b>Inkl.:</b> ${esc(c.i)}</div>` : ''}${subs.length ? iSubsHTML(subs, true) : ''}<div class="cmore">weniger</div></div>` : '';
  return `<div class="coderow${open ? ' open' : ''}" data-code="${c.c}"><span class="cc">${c.c}</span><div class="grow"><div class="cn">${esc(c.n)}</div>${!open && subs.length ? iSubsHTML(subs, false) : ''}${hasX && !open ? '<div class="cmore">ICD-Text</div>' : ''}</div>${tid ? `<button class="pill gocards" data-tid="${tid}">Karten ${ICON.chevron}</button>` : ''}${body}</div>`;
}
function iSchemeHTML(b) {
  const key = 'scheme-' + b.id, hasX = b.scheme.some((x) => x[2]), open = hasX && iOpenCodes.has(key);
  return `<div class="coderow scheme${open ? ' open' : ''}" data-code="${key}"><div class="grow"><div class="cn">${esc(b.schemeLabel || '4. Stelle')}</div>${iSubsHTML(b.scheme, open)}${hasX ? `<div class="cmore">${open ? 'weniger' : 'ICD-Text'}</div>` : ''}</div></div>`;
}
const iSrcLine = () => (ICD.source ? `<p class="muted small" style="margin:6px 2px 8px">Text: ${esc(ICD.source)}</p>` : '');
function iCodesHTML(b, f) {
  const rows = b.codes.filter((c) => !f || f(c)).map(iCodeRow).join('');
  if (!rows) return '';
  return `<div class="codes">${rows}${b.scheme && !f ? iSchemeHTML(b) : ''}</div>`;
}
// one delegated handler: "Karten" starts the cards, a tap anywhere else on a row unfolds or folds its explanations
function bindCodes(el) {
  if (!el) return;
  el.addEventListener('click', (e) => {
    const g = e.target.closest('[data-tid]'); if (g) { iOpen(g.dataset.tid); return; }
    const r = e.target.closest('.coderow'); if (!r) return;
    const k = r.dataset.code; if (iOpenCodes.has(k)) iOpenCodes.delete(k); else iOpenCodes.add(k);
    r.outerHTML = k.startsWith('scheme-') ? iSchemeHTML(ICD.blocks.find((b) => 'scheme-' + b.id === k)) : iCodeRow(ICOBJ[k]);
  });
}
function renderIcd() {
  const all = iCardsOf(ICD.topics), st = iStats(all), pr = S.settings.icdMode === 'pruefer';
  const nSteck = ICD.topics.filter((t) => !t.overview).length;
  app.innerHTML = `<div class="view">${topbar('ICD-10 · Kapitel F')}
    ${iDraft()}
    <div style="margin-top:12px">${iModeSeg()}</div>
    <p class="muted small" style="margin:8px 2px 12px">${I_MODE_INFO[pr ? 'pruefer' : 'self']}</p>
    ${pr ? `<button class="cta" id="igo"><span class="grow"><b class="display">Zufällig abfragen</b><small>${ICD.topics.length} Themen · ${nSteck} Steckbriefe · Schwächstes zuerst</small></span><span class="ring">${ICON.bolt}</span></button>`
      : `<button class="cta" id="igo"><span class="grow"><b class="display">Fällige Karten</b><small>${st.due} fällig · ${st.fresh} neu · ${st.sure} sicher · ${S.settings.len} pro Runde</small></span><span class="ring">${ICON.bolt}</span></button>`}
    ${iFlagged().length ? `<button class="cta2" id="iflagged" style="margin-top:12px"><span class="ico-box">${ICON.starFill}</span><span class="grow"><b>Markiert zum Wiederholen</b><small>${nKarten(iFlagged().length)} · ${pr ? 'im Prüfer-Modus' : 'im Selbsttest'}</small></span>${ICON.chevron}</button>` : ''}
    <button class="cta2" style="margin-top:12px" onclick="location.hash='#/icdmap'"><span class="ico-box">${ICON.list}</span><span class="grow"><b>Gesamtübersicht F00–F99</b><small>alle Kategorien mit Unterformen und Erklärungen · zum Nachschlagen</small></span>${ICON.chevron}</button>
    <h2>Blöcke</h2>
    <div class="list">${[I_CHAPTER, ...ICD.blocks].map((b) => { const ts = iTopicsOf(b.id), cs = iCardsOf(ts), s = iStats(cs), ns = ts.filter((t) => !t.overview).length; return `<div class="row" onclick="location.hash='#/icdb/${b.id}'"><span class="codebadge">${b.id}</span><div class="grow"><div class="t">${esc(b.short)}</div><div class="s">${esc(b.range)} · ${ns ? `${ns} Steckbriefe · ` : ''}${nKarten(cs.length)} · ${s.sure} sicher</div><div class="bar" style="margin-top:6px"><i style="width:${cs.length ? (s.sure / cs.length) * 100 : 0}%"></i></div></div>${ICON.chevron}</div>`; }).join('')}</div>
  </div>`;
  bindModeSeg(renderIcd);
  $('#igo').onclick = () => (pr ? startPruefer(iWeakTopics(ICD.topics), 'Prüfer · zufällig') : startSelf(iPick(all, S.settings.len), 'ICD-10 · fällig'));
  if ($('#iflagged')) $('#iflagged').onclick = iStartFlagged;
}
function renderIcdBlock(id) {
  const b = iBlock(id); if (!b) { go('#/icd'); return; }
  const ts = iTopicsOf(id), cs = iCardsOf(ts), s = iStats(cs), pr = S.settings.icdMode === 'pruefer';
  const steck = ts.filter((t) => !t.overview).length;
  app.innerHTML = `<div class="view">${topbar(b.id + ' · ' + b.short, '', '#/icd')}
    ${iDraft()}<div style="margin-top:12px">${iModeSeg()}</div>
    <div class="card" style="margin-top:12px"><div class="qmeta">${esc(b.range)}</div><div class="iblock-title">${esc(b.title)}</div></div>
    ${cs.length ? `<button class="btn primary big" id="bgo" style="margin-top:12px">${pr ? `Block der Reihe nach abfragen (${ts.length})` : `Block lernen · ${s.due} fällig · ${s.fresh} neu`}</button>` : ''}
    <h2>${id === 'F' ? 'Karten' : 'Themen'}</h2>
    <div class="list">${ts.map(iTopicRow).join('')}</div>
    ${id !== 'F' && !steck ? `<p class="muted small" style="margin:8px 2px">Die Steckbriefe zu den einzelnen Störungen in ${esc(b.id)} kommen noch. Die Gliederung kannst du schon üben.</p>` : ''}
    ${b.codes ? `<h2>Alle Kategorien</h2>${iSrcLine()}<div id="bcodes">${iCodesHTML(b)}</div>` : ''}
  </div>`;
  bindModeSeg(() => renderIcdBlock(id)); bindCodes($('#bcodes'));
  if ($('#bgo')) $('#bgo').onclick = () => (pr ? startPruefer(ts.map((t) => t.id), 'Prüfer · ' + b.id) : startSelf(iPick(cs, S.settings.len), b.id + ' · ' + b.short));
}
function renderIcdMap() {
  app.innerHTML = `<div class="view">${topbar('Gesamtübersicht F00–F99', '', '#/icd')}
    ${iDraft()}<div style="margin-top:12px"></div>
    <input type="search" id="mq" placeholder="Filtern, z. B. Pica, Tourette, F43" value="${esc(iMapFilter)}" autocomplete="off" autocapitalize="none">
    <p class="muted small" style="margin:8px 2px 0">Eine Kategorie antippen zeigt den amtlichen ICD-Text zu ihr und allen Unterformen. „Karten“ startet die Abfrage (${S.settings.icdMode === 'pruefer' ? 'Prüfer' : 'Selbsttest'}).</p>${iSrcLine()}
    <div id="mres"></div></div>`;
  const run = () => {
    iMapFilter = $('#mq').value; const w = normS(iMapFilter.trim());
    const f = w ? (c) => normS([c.c, c.n, c.d || '', c.i || '', ...(c.sub || []).flat()].join(' ')).includes(w) : null;
    $('#mres').innerHTML = ICD.blocks.map((b) => { const body = iCodesHTML(b, f); if (!body) return ''; return `<div class="mapblock"><button class="maphead" onclick="location.hash='#/icdb/${b.id}'"><span class="codebadge">${b.id}</span><span class="grow"><b>${esc(b.title)}</b><small>${esc(b.range)}${b.triad ? ' · ' + esc(b.triad) : ''}</small></span>${ICON.chevron}</button>${body}</div>`; }).join('') || '<p class="muted">Nichts gefunden.</p>';
  };
  $('#mq').oninput = run; run(); bindCodes($('#mres'));
}
function iMnemoHTML(c) {
  const own = S.imnemo[c.id];
  return `<div class="imnemo"><div class="imnemo-head">${ICON.bulb}<span>Eselsbrücke · ${esc(c.mnemo.kind || '')}</span></div><div class="imnemo-text">${esc(c.mnemo.text)}</div>
    ${own ? `<div class="imnemo-own"><b>Deine Eselsbrücke:</b> ${esc(own)}</div>` : ''}<button class="linkbtn" data-own="${c.id}">${own ? 'Eigene Eselsbrücke ändern' : '+ Eigene Eselsbrücke'}</button></div>`;
}
function iOwnEdit(btn, rerender) {
  const id = btn.dataset.own, box = document.createElement('div'); box.className = 'ownedit';
  box.innerHTML = `<textarea rows="3" placeholder="Deine eigene Merkhilfe …">${esc(S.imnemo[id] || '')}</textarea><div class="ownbtns"><button class="chip" data-x="1">Abbrechen</button><button class="chip on" data-s="1">Speichern</button></div>`;
  btn.replaceWith(box); const ta = box.querySelector('textarea'); ta.focus();
  box.querySelector('[data-x]').onclick = (e) => { e.stopPropagation(); rerender(); };
  box.querySelector('[data-s]').onclick = (e) => { e.stopPropagation(); const v = ta.value.trim(); if (v) S.imnemo[id] = v; else delete S.imnemo[id]; save(); rerender(); };
}
function iPointsHTML(c, ticks) {
  const last = new Set((iState(c.id) || {}).miss || []);
  return `<div class="ipts">${c.points.map((p, i) => `<button class="ipt${ticks.has(i) ? ' on' : ''}${last.has(i) ? ' lastmiss' : ''}" data-c="${c.id}" data-i="${i}"><span class="ik">${esc(p.k || i + 1)}</span><span class="grow"><b>${esc(p.t)}</b>${p.d ? `<small>${esc(p.d)}</small>` : ''}${last.has(i) ? '<em>zuletzt gefehlt</em>' : ''}</span><span class="itick">${ICON.check}</span></button>`).join('')}</div>`;
}
// Belege: each point cites the official ICD-10-GM text, the WHO or German guidelines (page of the PDF) or an original exam question (checked word for word at build time)
const iSrcOn = new Set();
const iSrcItem = (x) => `<div class="isrc"><b>${esc(x.ref)}</b>${x.wertung ? ` <span class="muted">(laut Lösungsschlüssel ${esc(x.wertung)})</span>` : ''}<div>„${esc(x.zitat)}“</div></div>`;
function iSrcHTML(c) {
  if (!iSrcOn.has(c.id)) return '';
  const pts = c.points.map((p, i) => `<div class="isrcpt"><span class="ik">${esc(p.k || i + 1)}</span><div class="grow">${(p.src || []).map(iSrcItem).join('') || '<span class="muted">ohne Beleg</span>'}</div></div>`).join('');
  const more = c.more && c.more_src ? `<div class="isrcpt"><span class="ik">+</span><div class="grow">${c.more_src.map(iSrcItem).join('')}</div></div>` : '';
  return `<div class="isrcs"><div class="imnemo-head">Belege</div>${pts}${more}</div>`;
}
const iSrcBtn = (id) => `<button class="chip${iSrcOn.has(id) ? ' on' : ''}" data-srcbtn="${id}">§ Quellen</button>`;
const iFlagBtn = (id) => `<button class="chip flag${S.iflag[id] ? ' on' : ''}" data-flag="${id}">${S.iflag[id] ? ICON.starFill : ICON.star} ${S.iflag[id] ? 'Markiert' : 'Wiederholen'}</button>`;
const iTopbar = (x, i, n, right = '<div style="width:44px"></div>') => `<div class="topbar compact"><button class="iconbtn" id="qclose" aria-label="Beenden">${ICON.x}</button><div class="progress"><i style="width:${(x / n) * 100}%"></i></div><div class="tb-right" style="min-width:56px;justify-content:flex-end"><span>${i + 1}<span class="muted">/${n}</span></span></div>${right}</div>`;

// --- Selbsttest: one card at a time, hint on demand, then reveal and tick
function startSelf(ids, label) {
  if (!ids.length) { toast('Keine Karten in dieser Auswahl'); return; }
  is = { sid: Date.now().toString(36), kind: 'self', label: label || 'Selbsttest', items: ids, i: 0, res: {}, start: Date.now(), stage: 0, tip: false, ticks: new Set(), flagged: new Set() };
  go('#/iself');
}
function renderISelf() {
  if (!is) { go('#/icd'); return; }
  if (is.i >= is.items.length) { finishIcd(is); return; }
  const c = ICARD[is.items[is.i]]; if (!c) { is.i++; renderISelf(); return; }
  const t = ITOP[c.tid], n = is.items.length, open = is.stage === 2, need = iNeed(c);
  app.innerHTML = `<div class="view quiz">${iTopbar(Object.keys(is.res).length, is.i, n)}
    <div class="icard">
      <div class="icard-head"><div class="qmeta">${esc(t.code)} · ${esc(t.name)}</div>${iFlagBtn(c.id)}</div>
      <div class="wtag">${esc(W_NAMES[c.w] || '')}</div>
      <div class="iq">${esc(c.q)}</div>
      <div><span class="pill gray">${c.points.length} Punkte${need < c.points.length ? ` · ${need} reichen` : ''}</span></div>
      ${is.stage >= 1 ? iMnemoHTML(c) : ''}
    </div>
    ${open ? `<p class="muted small" style="margin:0 4px">Antippen, was du gewusst hast:</p>${iPointsHTML(c, is.ticks)}${c.more ? `<div class="imore"><b>Gut zu wissen:</b> ${esc(c.more)}</div>` : ''}<div class="psec-foot">${iSrcBtn(c.id)}</div><div id="srcbox">${iSrcHTML(c)}</div>` : ''}
    <div class="bottombar">${open
      ? `<button class="btn" id="iall" style="flex:1;justify-content:center">Alle gewusst</button><button class="btn primary" id="inext" style="flex:1.4"><span id="icount">Weiter · ${is.ticks.size}/${c.points.length}</span></button>`
      : `${is.stage === 0 ? `<button class="btn" id="itip" style="flex:1;justify-content:center">${ICON.bulb} Eselsbrücke</button>` : ''}<button class="btn primary" id="iopen" style="flex:1.4">Aufdecken</button>`}</div>
  </div>`;
  const commit = () => {
    const hits = is.ticks.size, lvl = iGrade(c, hits, is.tip), miss = c.points.map((_, i) => i).filter((i) => !is.ticks.has(i));
    iUpdate(c.id, lvl, hits, miss, is.flagged.has(c.id)); save(); haptic(lvl === 2);
    is.res[c.id] = { h: hits, n: c.points.length, lvl, tip: is.tip, miss };
    is.i++; is.stage = 0; is.tip = false; is.ticks = new Set(); window.scrollTo(0, 0); renderISelf();
  };
  if ($('#itip')) $('#itip').onclick = () => { is.stage = 1; is.tip = true; renderISelf(); };
  if ($('#iopen')) $('#iopen').onclick = () => { is.stage = 2; renderISelf(); };
  if ($('#inext')) $('#inext').onclick = commit;
  if ($('#iall')) $('#iall').onclick = () => { c.points.forEach((_, i) => is.ticks.add(i)); commit(); };
  app.querySelectorAll('.ipt').forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (is.ticks.has(i)) is.ticks.delete(i); else is.ticks.add(i); b.classList.toggle('on', is.ticks.has(i)); $('#icount').textContent = `Weiter · ${is.ticks.size}/${c.points.length}`; });
  app.querySelectorAll('[data-own]').forEach((b) => b.onclick = () => iOwnEdit(b, renderISelf));
  app.querySelectorAll('[data-flag]').forEach((b) => b.onclick = () => { iToggleFlag(c.id, undefined, is); b.outerHTML = iFlagBtn(c.id); renderISelf(); });
  app.querySelectorAll('[data-srcbtn]').forEach((b) => b.onclick = () => { if (iSrcOn.has(c.id)) iSrcOn.delete(c.id); else iSrcOn.add(c.id); b.outerHTML = iSrcBtn(c.id); $('#srcbox').innerHTML = iSrcHTML(c); app.querySelectorAll('[data-srcbtn]').forEach((x) => x.onclick = b.onclick); });
  $('#qclose').onclick = () => { if (!Object.keys(is.res).length) { is = null; go('#/icd'); } else if (confirm('Runde beenden und auswerten?')) finishIcd(is); };
}

// --- Prüfer: one disorder per page, everything open, examiner ticks what was named
function startPruefer(tids, label) {
  if (!tids.length) { toast('Keine Themen'); return; }
  ip = { sid: Date.now().toString(36), kind: 'pruefer', label: label || 'Prüfer', topics: tids, ti: 0, res: {}, start: Date.now(), marks: {}, flagged: new Set() };
  go('#/ipruef');
}
const pMark = (cid) => (ip.marks[cid] ||= { ticks: new Set(), tip: false, none: false });
const pAsked = (m) => !!m && (m.ticks.size > 0 || m.none || m.tip);
function iSecHTML(c) {
  const m = ip.marks[c.id], asked = pAsked(m);
  return `<section class="psec${asked ? ' asked' : ''}${m && m.none ? ' none' : ''}" id="sec-${c.id}">
    <div class="psec-head"><span class="wtag">${esc(W_NAMES[c.w] || '')}</span><span class="pscore">${asked ? `${m.ticks.size}/${c.points.length}` : `${c.points.length} Punkte`}${iNeed(c) < c.points.length ? ` · ${iNeed(c)} reichen` : ''}</span></div>
    <div class="psec-q">${esc(c.q)}</div>
    ${iMnemoHTML(c)}
    ${iPointsHTML(c, m ? m.ticks : new Set())}
    ${c.more ? `<div class="imore"><b>Gut zu wissen:</b> ${esc(c.more)}</div>` : ''}
    <div class="psec-foot"><button class="chip${m && m.tip ? ' on' : ''}" data-tip="${c.id}">${ICON.bulb} Tipp gegeben</button><button class="chip${m && m.none ? ' on bad' : ''}" data-none="${c.id}">Nicht gewusst</button>${iFlagBtn(c.id)}${iSrcBtn(c.id)}</div>
    ${iSrcHTML(c)}
  </section>`;
}
function pCommit() {
  const t = ITOP[ip.topics[ip.ti]]; if (!t) return;
  t.cards.forEach((c) => {
    const m = ip.marks[c.id]; if (!pAsked(m)) return;
    const hits = m.ticks.size, lvl = iGrade(c, hits, m.tip), miss = c.points.map((_, i) => i).filter((i) => !m.ticks.has(i));
    iUpdate(c.id, lvl, hits, miss, ip.flagged.has(c.id));
    ip.res[c.id] = { h: hits, n: c.points.length, lvl, tip: m.tip, miss };
  });
  save();
}
function renderIPruef() {
  if (!ip) { go('#/icd'); return; }
  if (ip.ti >= ip.topics.length) { finishIcd(ip); return; }
  const t = ITOP[ip.topics[ip.ti]]; if (!t) { ip.ti++; renderIPruef(); return; }
  const n = ip.topics.length, nxt = ITOP[ip.topics[ip.ti + 1]];
  app.innerHTML = `<div class="view quiz pruef">${iTopbar(ip.ti, ip.ti, n, `<button class="iconbtn" id="pskip" aria-label="Nächstes Thema">${ICON.arrow}</button>`)}
    <div class="phead">
      <div class="qmeta">${esc(t.code)} · ${esc(iBlock(t.block).short)}</div>
      <div class="pname">${esc(t.name)}</div>
      <div class="pask"><span class="plabel">Einstiegsfrage</span>„${esc(t.ask)}“</div>
      <div class="pshort">${esc(t.short)}</div>
    </div>
    ${t.cards.map(iSecHTML).join('')}
    <p class="muted small" style="text-align:center">Gewertet werden nur Abschnitte, in denen etwas angetippt ist.</p>
    <div class="bottombar"><button class="btn primary big" id="pnext">${nxt ? `Weiter: ${esc(nxt.name)}` : 'Fertig · auswerten'}</button></div>
  </div>`;
  const next = () => { pCommit(); ip.ti++; window.scrollTo(0, 0); renderIPruef(); };
  $('#pnext').onclick = next; $('#pskip').onclick = next;
  const refresh = (cid) => { const sec = $('#sec-' + cid); if (sec) sec.outerHTML = iSecHTML(ICARD[cid]); };
  app.querySelector('.pruef').onclick = (e) => {
    const own = e.target.closest('[data-own]'); if (own) { iOwnEdit(own, () => refresh(own.dataset.own)); return; }
    const pt = e.target.closest('.ipt'); if (pt) { const m = pMark(pt.dataset.c), i = +pt.dataset.i; if (m.ticks.has(i)) m.ticks.delete(i); else m.ticks.add(i); m.none = false; refresh(pt.dataset.c); return; }
    const tip = e.target.closest('[data-tip]'); if (tip) { const m = pMark(tip.dataset.tip); m.tip = !m.tip; refresh(tip.dataset.tip); return; }
    const no = e.target.closest('[data-none]'); if (no) { const m = pMark(no.dataset.none); m.none = !m.none; if (m.none) { m.ticks.clear(); iToggleFlag(no.dataset.none, true, ip); } refresh(no.dataset.none); return; }
    const fl = e.target.closest('[data-flag]'); if (fl) { iToggleFlag(fl.dataset.flag, undefined, ip); refresh(fl.dataset.flag); return; }
    const sb = e.target.closest('[data-srcbtn]'); if (sb) { const id = sb.dataset.srcbtn; if (iSrcOn.has(id)) iSrcOn.delete(id); else iSrcOn.add(id); refresh(id); }
  };
  $('#qclose').onclick = () => {
    const pending = t.cards.some((c) => pAsked(ip.marks[c.id]));
    if (!pending && !Object.keys(ip.res).length) { ip = null; go('#/icd'); return; }
    if (confirm('Abfrage beenden und auswerten?')) { pCommit(); finishIcd(ip); }
  };
}
function finishIcd(x) {
  const items = Object.entries(x.res).map(([k, r]) => ({ k, ...r }));
  is = null; ip = null;
  if (!items.length) { go('#/icd'); return; }
  S.sessions.unshift({ sid: x.sid, mode: 'abfrage', kind: x.kind, label: x.label, t: x.start, dur: Date.now() - x.start, n: items.length, ok: items.filter((i) => i.lvl === 2).length, items });
  save(); go('#/result');
}
function renderIcdSession(s, fresh = false) {
  const part = s.items.filter((i) => i.lvl === 1).length, bad = s.items.filter((i) => i.lvl === 0).length;
  const redo = s.items.filter((i) => i.lvl < 2 && ICARD[i.k]).map((i) => i.k);
  app.innerHTML = `<div class="view">${topbar(s.label, '', fresh ? '#/icd' : '#/history')}
    <div class="card scorecard"><div class="score">${s.ok}<small>/${s.n}</small></div>
      <div class="chips" style="justify-content:center"><span class="pill ok">${s.ok} sicher</span><span class="pill warn">${part} teilweise</span><span class="pill bad">${bad} nicht gewusst</span></div>
      <div class="muted strong small">${s.kind === 'pruefer' ? 'Prüfer-Modus' : 'Selbsttest'} · ${fmtDate(s.t)} · ${fmtTime(Math.round(s.dur / 1000))}</div></div>
    <div class="stack" style="margin-top:12px">
      ${redo.length ? `<button class="btn primary big" id="redo">Lücken im Selbsttest üben (${redo.length})</button>` : ''}
      <button class="btn" onclick="location.hash='#/icd'"><span class="grow" style="text-align:center">Zurück zu ICD-10</span></button>
    </div>
    <h2>Karten</h2>
    <div class="list">${s.items.map((it) => {
      const c = ICARD[it.k]; if (!c) return ''; const t = ITOP[c.tid]; const miss = (it.miss || []).map((i) => c.points[i]).filter(Boolean);
      return `<div class="row" style="align-items:flex-start;cursor:default"><span class="badge ${['bad', 'warn', 'ok'][it.lvl]}">${it.lvl === 2 ? ICON.check : it.lvl === 1 ? '½' : ICON.xs}</span><div class="grow"><div class="t" style="white-space:normal">${esc(t.code)} · ${esc(W_NAMES[c.w] || '')} <span class="muted">${it.h}/${it.n}${it.tip ? ' · mit Tipp' : ''}</span>${S.iflag[it.k] ? ' <span class="pill warn">markiert</span>' : ''}</div><div class="s" style="white-space:normal">${esc(c.q)}</div>${miss.length ? `<div class="missing">Fehlte: ${miss.map((p) => esc(p.t)).join(' · ')}</div>` : ''}</div></div>`;
    }).join('')}</div>
  </div>`;
  if ($('#redo')) $('#redo').onclick = () => startSelf(redo, 'Lücken wiederholen');
}

// ---------- settings ----------
function renderSettings() {
  const s = S.settings;
  app.innerHTML = `<div class="view">${topbar('Einstellungen')}
    <h2>Fragen pro Runde</h2>
    <div class="seg" id="len">${[10, 20, 28, 50].map((n) => `<button class="${s.len === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
    <h2>Pools für „Lernen“</h2>
    <div class="chips" id="pools">${Object.entries(POOL_NAMES).map(([k, n]) => `<button class="chip ${s.pools[k] ? 'on' : ''}" data-p="${k}">${n} (${DATA.meta.counts[k]})</button>`).join('')}</div>
    <h2>Darstellung</h2>
    <div class="seg" id="theme">${[['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, n]) => `<button class="${s.theme === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
    <div class="chips" style="margin-top:10px"><button class="chip ${s.haptic ? 'on' : ''}" id="haptic">Vibration bei Antwort</button></div>
    <h2>Fortschritt</h2>
    <div class="stack">
      <button class="btn" id="export"><span class="ico">${ICON.download}</span><span class="grow">Sicherung exportieren<span class="sub">${S.answers.length} Antworten, ${S.sessions.length} Runden</span></span></button>
      <button class="btn" id="import"><span class="ico">${ICON.upload}</span><span class="grow">Sicherung importieren</span></button>
      <input type="file" id="file" accept="application/json" style="display:none">
      <button class="btn" id="reset"><span class="ico">${ICON.trash}</span><span class="grow">Fortschritt löschen</span></button>
      <button class="btn" onclick="location.hash='#/about'"><span class="ico">${ICON.info}</span><span class="grow">Quellen & Hinweise</span></button>
      <button class="btn" id="lock"><span class="ico">${ICON.lock}</span><span class="grow">Abmelden (Code erneut nötig)</span></button>
    </div>
    <p class="hint" style="margin-top:16px">iPhone: Teilen ▸ „Zum Home-Bildschirm“ – dann läuft die App wie eine echte App, auch offline.</p>
  </div>`;
  $('#len').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; s.len = +b.dataset.n; save(); renderSettings(); };
  $('#pools').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; s.pools[b.dataset.p] = !s.pools[b.dataset.p]; if (!Object.values(s.pools).some(Boolean)) s.pools.official = true; save(); renderSettings(); };
  $('#theme').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; s.theme = b.dataset.t; save(); applyTheme(); renderSettings(); };
  $('#haptic').onclick = () => { s.haptic = !s.haptic; save(); renderSettings(); };
  $('#export').onclick = () => { const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hpp-fortschritt-${new Date().toISOString().slice(0, 10)}.json`; a.click(); };
  $('#import').onclick = () => $('#file').click();
  $('#file').onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { const d = JSON.parse(t); if (!d.answers) throw 0; S = withDefaults(d); save(); toast('Importiert'); renderSettings(); }).catch(() => toast('Datei ungültig')); };
  $('#reset').onclick = () => { if (confirm('Wirklich allen Fortschritt löschen?')) { S = withDefaults({}); save(); toast('Gelöscht'); go('#/home'); } };
  $('#lock').onclick = async () => { localStorage.removeItem(LS_KEY); await idbSet('key', null); location.hash = ''; location.reload(); };
}
function renderAbout() {
  app.innerHTML = `<div class="view">${topbar('Quellen & Hinweise', '', '#/settings')}
    <div class="card small" style="user-select:text;-webkit-user-select:text">
      <p><b>Fragen</b> sind wortgleich aus den PDFs der schriftlichen Heilpraktikerprüfungen (Psychotherapie) März 2018 bis März 2026 übernommen, dazu die Prüfungen des Gesundheitsamts Nordfriesland (Husum) 2018–2025 und kommentierte Übungsfragen der Heilpraktikerschule Likamundi.</p>
      <p><b>Lösungen</b> stammen nicht von den Behörden, sondern von Schulen (Institut Ehlert, heilpraktiker-akademie.de, ON, Margit Allmeroth, Likamundi) und sind „ohne Gewähr“. Wo sich die Schlüssel widersprechen, zeigt die App eine Warnung mit allen Lesarten.</p>
      <p><b>Erklärungen</b> zu den Prüfungsfragen gibt es nur, wo eine Quelle vorliegt (Likamundi-Kommentare). Dort wurde nichts frei formuliert.</p>
      <p><b>ICD-10 abfragen</b>: Die Gesamtübersicht zeigt den amtlichen Text der ICD-10-GM Version 2026 (BfArM, Kapitel V, F00–F99) unverändert. Jeder Stichpunkt der Karten ist mit einem wörtlichen Zitat belegt – aus der ICD-10-GM, aus den Diagnose-Leitlinien der WHO zur ICD-10 (1992), aus deutschen Leitlinien (Nationale VersorgungsLeitlinie Depression, S3-Leitlinie Schizophrenie) oder aus einer Originalprüfungsfrage (dann laut Lösungsschlüssel der Schulen). Die Zeitkriterien (z. B. „mindestens 2 Wochen“) stehen nicht in der ICD-10-GM, sondern nur in den Leitlinien. Die WHO-Leitlinien gibt es nur auf Englisch frei, deshalb sind diese Zitate englisch; die deutsche Ausgabe (Dilling) ist nur gedruckt erhältlich. Die Zitate werden beim Datenaufbau Wort für Wort gegen die Quelle geprüft; antippen auf „§ Quellen“ zeigt sie. Die Eselsbrücken sind Merkhilfen und keine Quelle. Gewertet wird pro Karte: „sicher“ = genug Punkte ohne Tipp, „teilweise“ = mit Tipp oder mindestens die Hälfte.</p>
      <p><b>Begriffe</b>: Alle Begriffe und Erklärungen stammen aus den Excel-Listen im Kursordner. Eine Fachquelle ist dort nicht angegeben, und sie sind noch nicht geprüft. Deshalb steht in der App überall „ohne Quelle“ dabei. Bei den Fachbegriffen stammen die falschen Antworten aus der Excel-Liste. Bei den anderen Stapeln sind die falschen Antworten echte Erklärungen anderer Begriffe derselben Liste, zufällig gewählt und gegen zu ähnliche Texte gefiltert.</p>
      <p><b>Richtig oder falsch</b>: Die Aussagen sind wörtlich die nummerierten Aussagen der Aussagenkombinationen; ob eine Aussage richtig ist, folgt exakt aus der Lösung der jeweiligen Prüfungsfrage. Fragen mit uneinheitlichen Schlüsseln oder verneinter Fragestellung sind ausgelassen.</p>
      <p><b>Themen</b> sind automatisch per Stichwort zugeordnet und können daneben liegen.</p>
      <p><b>Wertung</b>: 1 Punkt pro vollständig richtig beantworteter Frage, 21 von 28 zum Bestehen.</p>
      <p><b>Speicherung</b>: Dein Fortschritt liegt nur auf diesem Gerät (Browser-Speicher). Sicherung über Einstellungen ▸ Exportieren.</p>
      <p class="muted">Datenstand: ${esc(DATA.meta.built)}</p>
    </div></div>`;
}

// ---------- confetti ----------
function confetti(n) {
  const c = $('#confetti'), ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#5b5bd6', '#1f9d63', '#f2b04a', '#e0474c', '#3ccf8a'];
  const ps = Array.from({ length: n }, () => ({ x: c.width / 2 + (Math.random() - .5) * 120, y: c.height * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 3, col: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * Math.PI }));
  let t = 0;
  (function frame() { ctx.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .45; p.a += .1; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }); if (++t < 90) requestAnimationFrame(frame); else ctx.clearRect(0, 0, c.width, c.height); })();
}

boot();
