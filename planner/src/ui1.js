/* ============================================================
   GHS PLANNER: UI PART 1 (utils, icons, store, shell, quick-add,
   Today, Week, Month, drawers, task modal)
   ============================================================ */
const C = Core;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const _t0 = Date.now();
const NOW = () => (window.__fakeNow ? new Date(window.__fakeNow + (Date.now() - _t0)) : new Date());
const TODAY = () => C.ymd(NOW());

// ---------- icons (stroke icons, 24px grid)
const ICONS = {
  today: 'c:12,12,4|M12 2v2|M12 20v2|M4.9 4.9l1.4 1.4|M17.7 17.7l1.4 1.4|M2 12h2|M20 12h2|M6.3 17.7l-1.4 1.4|M19.1 4.9l-1.4 1.4',
  week: 'r:3,4,18,17,2|M3 9h18|M9 9v12|M15 9v12|M8 2v4|M16 2v4',
  month: 'r:3,4,18,18,2|M16 2v4|M8 2v4|M3 10h18|M8 14h.01|M12 14h.01|M16 14h.01|M8 18h.01|M12 18h.01|M16 18h.01',
  tasks: 'M9 11l3 3L22 4|M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  tests: 'c:12,12,10|c:12,12,6|c:12,12,2',
  focus: 'M10 2h4|M12 14l3-3|c:12,14,8',
  stats: 'M3 3v18h18|M18 17V9|M13 17V5|M8 17v-3',
  prefs: 'M4 21v-7|M4 10V3|M12 21v-9|M12 8V3|M20 21v-5|M20 12V3|M1 14h6|M9 8h6|M17 16h6',
  plus: 'M12 5v14|M5 12h14',
  spark: 'M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z|M19 17l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z',
  x: 'M18 6L6 18|M6 6l12 12',
  left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6',
  trash: 'M3 6h18|M8 6V4h8v2|M19 6l-1 14H6L5 6',
  alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z|M12 9v4|M12 17h.01',
  clock: 'c:12,12,10|M12 6v6l4 2',
  pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z|c:12,10,3',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
  play: 'M6 4l14 8-14 8z', pause: 'M6 4h4v16H6z|M14 4h4v16h-4z', reset: 'M3 12a9 9 0 1 0 3-6.7L3 8|M3 3v5h5',
  more: 'c:5,12,1|c:12,12,1|c:19,12,1',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20|M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z|M4 22v-7',
  edit: 'M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  copy: 'r:9,9,13,13,2|M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  laptop: 'M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9|M2 20h20|M4 16h16',
  bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9|M13.7 21a2 2 0 0 1-3.4 0',
  lunch: 'M17 8h1a4 4 0 1 1 0 8h-1|M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z|M6 2v2|M10 2v2|M14 2v2',
  check: 'M20 6L9 17l-5-5',
  help: 'c:12,12,10|M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3|M12 17h.01',
  up: 'M18 15l-6-6-6 6',
  image: 'r:3,3,18,18,2|c:9,9,2|M21 15l-5-5L5 21',
};
const I = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${(ICONS[n] || '').split('|').map(p => {
  if (p.startsWith('c:')) { const [x, y, r] = p.slice(2).split(','); return `<circle cx="${x}" cy="${y}" r="${r}"/>`; }
  if (p.startsWith('r:')) { const [x, y, w, hh, rx] = p.slice(2).split(','); return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}"/>`; }
  return `<path d="${p}"/>`;
}).join('')}</svg>`;

// ---------- store (Claude db per-user private subtree, local cache fallback)
const LS_KEY = 'ghs-planner-v1';
const defaultPrefs = () => ({ theme: 'system', study: {}, classes: {}, quarters: null, hideLunchS2: true, kickoff: true, notify: { blocks: true, digest: true, testEve: true, digestAt: '20:00' }, pomo: { work: 25, brk: 5 } });
const Store = {
  state: { tasks: {}, events: {}, prefs: defaultPrefs(), focus: {} },
  mode: 'local', refs: null, q: new Map(), loaded: false,
  load() { try { const raw = localStorage.getItem(LS_KEY); if (raw) { const d = JSON.parse(raw); Object.assign(this.state, d); this.state.prefs = Object.assign(defaultPrefs(), d.prefs || {}); } } catch (e) {} applyPrefs(); },
  cache() { try { localStorage.setItem(LS_KEY, JSON.stringify(this.state)); } catch (e) {} },
  write(ref, data) {
    if (!ref) return;
    const k = ref.path, prev = this.q.get(k) || Promise.resolve();
    const p = prev.then(() => data === null ? ref.delete() : ref.set(data)).catch(e => {
      if (e && e.code === 'quota_exceeded') toast('Storage full: delete old tasks to keep syncing');
      else if (e && e.code === 'unavailable') setTimeout(() => this.write(ref, data), 1500 + Math.random() * 1000);
      else setSync('warn', 'Sync error');
    });
    this.q.set(k, p);
  },
  putTask(t) { t.updatedAt = Date.now(); this.state.tasks[t.id] = t; this.cache(); if (this.refs) this.write(this.refs.tasks.doc(t.id), JSON.parse(JSON.stringify(t))); render(); },
  delTask(id) { delete this.state.tasks[id]; this.cache(); if (this.refs) this.write(this.refs.tasks.doc(id), null); render(); },
  putEvent(e) { this.state.events[e.id] = e; this.cache(); if (this.refs) this.write(this.refs.events.doc(e.id), JSON.parse(JSON.stringify(e))); render(); },
  delEvent(id) { delete this.state.events[id]; this.cache(); if (this.refs) this.write(this.refs.events.doc(id), null); render(); },
  _pt: null,
  setPrefs(patch, now, quiet) { Object.assign(this.state.prefs, patch); applyPrefs(); this.cache(); clearTimeout(this._pt); const go = () => this.refs && this.write(this.refs.root, JSON.parse(JSON.stringify(this.state.prefs))); now ? go() : (this._pt = setTimeout(go, 600)); if (!quiet) render(); },
  logFocus(taskId, classId, minutes) {
    const month = TODAY().slice(0, 7), f = this.state.focus[month] || (this.state.focus[month] = { byDay: {}, byClass: {}, byTask: {}, sessions: 0 });
    f.byDay[TODAY()] = (f.byDay[TODAY()] || 0) + minutes; if (classId) f.byClass[classId] = (f.byClass[classId] || 0) + minutes; if (taskId) f.byTask[taskId] = (f.byTask[taskId] || 0) + minutes; f.sessions++;
    this.cache(); if (this.refs) this.write(this.refs.focus.doc(month), JSON.parse(JSON.stringify(f)));
  },
};
const st = () => Store.state;
const tasks = () => Object.values(st().tasks);
const events = () => Object.values(st().events);
function applyPrefs() { const p = st().prefs; C.setConfig({ classes: p.classes, quarters: p.quarters, hideLunchS2: p.hideLunchS2, kickoff: p.kickoff }); const th = p.theme; if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme; if (typeof applyAppearance === 'function' && document.body && $('#wpm')) applyAppearance(); }

async function initSync() {
  if (typeof window.claude === 'undefined' || !window.claude.use) { setSync('local', 'Saved on this device'); return; }
  setSync('warn', 'Connecting');
  let db = null, user = null;
  try { [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); } catch (e) {}
  const id = user ? await user.id().catch(() => null) : null;
  if (!db || !id) { setSync('local', 'Saved on this device'); return; }
  const root = db.doc(`data/users/${id}/planner`);
  Store.refs = { root, tasks: root.collection('tasks'), events: root.collection('events'), focus: root.collection('focus') };
  Store.mode = 'cloud';
  const timer = setTimeout(() => setSync('warn', 'Offline: showing saved copy'), 10000);
  let firstTasks = true, firstEvents = true, firstPrefs = true;
  const migrate = (col, local, snap, first) => { if (first && snap.empty && !snap.metadata.fromCache) Object.values(local).forEach(x => Store.write(col.doc(x.id), JSON.parse(JSON.stringify(x)))); };
  Store.refs.tasks.onSnapshot(snap => {
    migrate(Store.refs.tasks, st().tasks, snap, firstTasks);
    if (!(firstTasks && snap.empty && Object.keys(st().tasks).length)) { const o = {}; snap.docs.forEach(d => o[d.id] = Object.assign({}, d.data(), { id: d.id })); st().tasks = o; }
    firstTasks = false; if (!snap.metadata.fromCache) { clearTimeout(timer); setSync('on', 'Synced to your Claude account'); }
    Store.cache(); softRender();
  }, e => setSync('warn', 'Sync stopped: reload to retry'));
  Store.refs.events.onSnapshot(snap => {
    migrate(Store.refs.events, st().events, snap, firstEvents);
    if (!(firstEvents && snap.empty && Object.keys(st().events).length)) { const o = {}; snap.docs.forEach(d => o[d.id] = Object.assign({}, d.data(), { id: d.id })); st().events = o; }
    firstEvents = false; Store.cache(); softRender();
  }, () => {});
  Store.refs.focus.onSnapshot(snap => { const o = {}; snap.docs.forEach(d => o[d.id] = d.data()); if (!snap.empty || snap.metadata.fromCache === false) { if (snap.empty && Object.keys(st().focus).length && firstPrefs) Object.entries(st().focus).forEach(([k, v]) => Store.write(Store.refs.focus.doc(k), v)); else st().focus = JSON.parse(JSON.stringify(o)); } Store.cache(); }, () => {});
  root.onSnapshot(snap => {
    if (snap.exists) { st().prefs = Object.assign(defaultPrefs(), JSON.parse(JSON.stringify(snap.data()))); applyPrefs(); if (!document.activeElement || !document.activeElement.matches('[data-ap]')) refreshAppearanceUI(); }
    else if (firstPrefs && !snap.metadata.fromCache) Store.write(root, JSON.parse(JSON.stringify(st().prefs)));
    firstPrefs = false; Store.cache(); softRender();
  }, () => {});
}
function setSync(kind, text) { const el = $('#sync'); if (!el) return; el.className = 'sync ' + (kind === 'on' ? 'on' : kind === 'warn' ? 'warn' : ''); el.lastChild.textContent = text; Store.syncText = text; }

// ---------- formatting helpers
const clsColor = id => (C.cls(id) || {}).color || '#868e96';
const clsChip = id => id ? `<span class="cl" style="--c:${h(clsColor(id))}"><i></i>${h(C.cls(id).short)}</span>` : '';
const letterOf = d => SCHOOL.LETTER[d] || null;
function dueLabel(t) {
  if (!t.due) return 'No date';
  const td = TODAY(), n = C.diffDays(td, t.due), L = letterOf(t.due);
  let s = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? `${-n}d late` : n < 7 ? C.DOWL[C.dow(t.due)] : C.fmtDate(t.due);
  if (L) s += ` · ${L}`;
  if (t.dueTime) s += ` · ${C.fmtTime(C.toMin(t.dueTime))}`;
  return s;
}
const isOver = t => !t.done && t.due && t.due < TODAY();
const openTasks = () => tasks().filter(t => !t.done);
const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (b.priority || 1) - (a.priority || 1) || (a.createdAt || 0) - (b.createdAt || 0);
const SCHOOL_DAYS = (() => { const out = []; let d = SCHOOL.FIRST_DAY; while (d <= SCHOOL.LAST_DAY) { if (C.isSchool(d)) out.push(d); d = C.addDays(d, 1); } return out; })();
const schoolDayNum = d => SCHOOL_DAYS.indexOf(d) + 1;
const schoolDaysUntil = d => SCHOOL_DAYS.filter(x => x > TODAY() && x <= d).length;
function classMeetsHint(classId, due) {
  if (!classId || !due) return null;
  const info = C.dayInfo(due), c = C.cls(classId);
  if (info.type === 'exam') return { warn: false, text: `${info.labels[0]} day: no regular classes` };
  if (info.type !== 'school') return { warn: true, text: `No school ${C.fmtDate(due)} (${info.labels[0] || 'weekend'})` };
  const m = C.meetingsOn(due, classId);
  if (!m.length) { const nx = C.nextMeetings(classId, C.addDays(due, -1), 1)[0]; return { warn: true, text: `${c.short} doesn't meet on Day ${info.letter}${nx ? `. Next: ${C.fmtDate(nx.date)} (${nx.letter})` : ''}`, fix: nx && nx.date }; }
  return { warn: false, text: `${c.short} meets ${C.fmtTime(m[0].segs[0][0])} · Rm ${c.room} · Day ${info.letter}` };
}

// ---------- UI state + routing
const VIEWS = [['today', 'Today', 'today'], ['week', 'Week', 'week'], ['month', 'Month', 'month'], ['tasks', 'Tasks', 'tasks'], ['tests', 'Tests', 'tests'], ['focus', 'Focus', 'focus'], ['stats', 'Stats', 'stats'], ['prefs', 'Settings', 'prefs']];
const ui = { view: 'today', week: null, month: null, tf: { cls: null, status: 'open', type: null, q: '' }, planDate: null, pick: null, sel: null };
function route() { const v = (location.hash || '').slice(1); if (/^class-/.test(v) && SCHOOL.CLASSES[v.slice(6)]) { ui.view = 'cls'; ui.clsId = v.slice(6); render(); window.scrollTo(0, 0); return; } ui.view = VIEWS.some(x => x[0] === v) ? v : (uiP().startView || 'today'); render(); }
function go(v) { if (location.hash.slice(1) === v) render(); else location.hash = v; }

// ---------- shell
function shell() {
  document.body.innerHTML = `
  <div id="wp" aria-hidden="true"><div id="wpm"><canvas id="wpc" width="192" height="120"></canvas><img id="wpi" alt="" hidden><video id="wpv" muted loop playsinline autoplay hidden></video></div><div id="wpdim"></div></div>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"><feImage id="lensmap" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="0.09" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
  <div class="app">
    <nav class="rail" aria-label="Main">
      <div class="brand"><div><b>Planner</b><small>2026-27 · Cardinals</small></div></div>
      <div class="nav"><span class="pill" id="railpill"></span>${VIEWS.map(([k, l, ic], i) => `<button data-go="${k}" title="${l}">${I(ic)}<span>${l}</span></button>`).join('')}</div>
      <div class="clsnav" id="clsnav"></div>
      <div class="foot">
        <div class="sync" id="sync"><i></i><span>Loading</span></div>
      </div>
    </nav>
    <div class="main">
      <header class="top">
        <div class="qa" id="qa">
          ${I('plus')}
          <label for="qai" class="sr">Quick add homework</label>
          <input id="qai" autocomplete="off" placeholder="Add homework: calc ws 3.4 due next B day 40m" enterkeyhint="done">
          <span class="hint"><kbd>/</kbd></span>
          <button class="btn sm ghost" id="qaclaude" data-act="qa-claude" hidden>Ask Claude</button>
          <div class="qprev" id="qprev" role="status" aria-live="polite"></div>
        </div>
        <button class="iconbtn" data-act="appearance" aria-label="Appearance and wallpaper" title="Appearance">${I('image')}</button>
        <button class="iconbtn" data-act="theme" aria-label="Toggle theme" title="Theme">${I('moon')}</button>
      </header>
      <main class="content" id="view" tabindex="-1"></main>
    </div>
  </div>
  <nav class="bottom" aria-label="Main"><span class="pill" id="tabpill"></span>${[['today', 'Today', 'today'], ['week', 'Week', 'week'], ['month', 'Month', 'month'], ['tasks', 'Tasks', 'tasks'], ['more', 'More', 'more']].map(([k, l, ic]) => `<button data-go="${k}">${I(ic)}<span>${l}</span></button>`).join('')}</nav>
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-t"></aside>
  <div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-t"></div>
  <div class="toast" id="toast" role="status" aria-live="polite"><span></span></div>`;
}
function render() {
  if (!$('#view')) return;
  $$('[data-go]').forEach(b => { const on = b.dataset.go === ui.view || (b.dataset.go === 'more' && ['tests', 'focus', 'stats', 'prefs'].includes(ui.view)); b.toggleAttribute('aria-current', false); if (on) b.setAttribute('aria-current', 'page'); });
  const fn = { today: vToday, week: vWeekTT, month: vMonth, tasks: vTasks, tests: vTests, focus: vFocus, stats: vStats, prefs: vPrefs, cls: vClass }[ui.view];
  const v = $('#view'), vk = ui.view + (ui.view === 'cls' ? ui.clsId : ''), entering = ui._lastView !== vk; ui._lastView = vk;
  $$('[data-gocls]').forEach(b => b.toggleAttribute('aria-current', ui.view === 'cls' && b.dataset.gocls === ui.clsId));
  v.innerHTML = fn();
  if (entering && !stillMode()) { v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); $$('.hero,.card,.wd,.group,.kpi,.mon,.wkhd', v).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 12))); clearTimeout(ui._et); ui._et = setTimeout(() => v.classList.remove('enter'), 1100); }
  after[ui.view] && after[ui.view]();
  movePills(); fluidCollect(); railClasses();
  document.title = 'GHS Planner';
}
const after = {};
// re-render without stomping on someone typing
function softRender() { const a = document.activeElement; if (a && $('#view').contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; if ($('#modal').classList.contains('show')) return; render(); if ($('#drawer').classList.contains('show') && ui.drawer) ui.drawer(); }

// ---------- toast
let _tt;
function toast(msg, undo) { const t = $('#toast'); t.innerHTML = `<span>${h(msg)}</span>${undo ? '<button data-act="undo">Undo</button>' : ''}`; ui.undo = undo || null; t.classList.add('show'); clearTimeout(_tt); _tt = setTimeout(() => t.classList.remove('show'), undo ? 6000 : 3500); }

// ---------- quick add
let _qp = null;
function qaPreview() {
  const v = $('#qai').value.trim(), box = $('#qprev');
  if (v.length < 2) { box.classList.remove('show'); _qp = v ? _qp : null; if (!v) _qp = null; return; }
  const p = C.parseQuick(v, TODAY()); _qp = p;
  const hint = classMeetsHint(p.classId, p.due), pol = C.policyFlag(p.due), c = p.classId && C.cls(p.classId);
  const why = p.dueFromClass ? `next ${c.short} class` : p.dueDefault ? 'no date typed, so the next school day' : '';
  const row = (k, val, sub, cls = '') => `<div class="qr ${cls}"><span class="qk">${k}</span><span class="qv">${val}${sub ? `<small>${sub}</small>` : ''}</span></div>`;
  box.innerHTML = `<div class="qt">${h(p.title)}${p.priority > 1 ? ` <span class="pr">${'!'.repeat(p.priority - 1)}</span>` : ''}</div>
  ${row('Class', c ? `<span class="cl" style="--c:${h(c.color)}"><i></i>${h(c.name)}</span>` : '<span class="muted">None</span>', c ? `Rm ${h(c.room)}` : 'Start with a class, like "calc" or "gov"')}
  ${row('Due', h(C.fmtDate(p.due, true)) + (letterOf(p.due) ? ` · Day ${letterOf(p.due)}` : '') + (p.dueTime ? ` · ${C.fmtTime(C.toMin(p.dueTime))}` : ''), why ? h(why) : '')}
  ${row('Type', `${h(C.TYPES[p.type].label)} · ${C.fmtDur(p.est)}`, '')}
  ${hint && hint.warn ? `<div class="qwarn">${h(hint.text)}${hint.fix ? ` <button class="btn sm" data-act="qa-fix" data-d="${hint.fix}">Use ${h(C.fmtDate(hint.fix))}</button>` : ''}</div>` : ''}
  ${pol ? `<div class="qwarn">${h(pol)}</div>` : ''}
  <div class="qfoot"><span><kbd>Enter</kbd> add · <kbd>Esc</kbd> clear${ui.sample ? ' · <kbd>Shift</kbd>+<kbd>Enter</kbd> ask Claude' : ''}</span><button class="btn sm pri" data-act="qa-go">Add</button></div>`;
  box.classList.add('show');
}
function qaAdd(p) {
  p = p || _qp; if (!p) return;
  if (p.classId && /^(quiz|test|exam|unit test|essay|lab|lab report|project|reading|homework|hw|worksheet)$/i.test(p.title.trim())) p.title = `${C.cls(p.classId).short} ${p.title.toLowerCase()}`;
  const t = { id: uid(), title: p.title, classId: p.classId, type: p.type, due: p.due, dueTime: p.dueTime || null, est: p.est, spent: 0, priority: p.priority || 1, notes: '', subtasks: [], done: false, createdAt: Date.now() };
  Store.putTask(t); $('#qai').value = ''; qaPreview(); Buddy.on('added', t);
  toast(`Added "${t.title}" · due ${dueLabel(t)}`, () => Store.delTask(t.id));
}
async function qaClaude() {
  const v = $('#qai').value.trim(); if (!v || !ui.sample) return;
  const box = $('#qprev'); box.classList.add('show'); box.innerHTML = '<div class="why">Claude is reading that…</div>';
  const td = TODAY(); const days = []; let d = td; for (let i = 0; i < 25 && d; i++) { d = C.nextSchoolDay(d, true); if (!d) break; days.push(`${d} ${C.DOW[C.dow(d)]} ${letterOf(d) ? 'Day ' + letterOf(d) + ': ' + C.blocksFor(d).filter(b => b.classId).map(b => b.classId).join(',') : C.dayInfo(d).labels[0]}`); d = C.addDays(d, 1); }
  const prompt = `You turn a high school student's quick note into one homework item. Today is ${td} (${C.DOWL[C.dow(td)]}). Class ids: ${C.allClasses().map(c => `${c.id}=${c.name}`).join('; ')}. Upcoming school days with letter day and which classes meet:\n${days.join('\n')}\nRules: if the note names a class but no date, due = that class's next meeting after today. "next X day" = next date with that letter. Types: homework, reading, quiz, test, project, lab, essay, other. est = minutes of work. priority 1 normal, 2 high, 3 urgent.\nReply with only JSON: {"title":string,"classId":string|null,"due":"YYYY-MM-DD","dueTime":"HH:MM"|null,"type":string,"est":number,"priority":number}\nNote: ${v}`;
  try {
    const r = await ui.sample(prompt, { modelTier: 'quick' });
    const j = JSON.parse((r.text.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    const p = { title: String(j.title || v).slice(0, 140), classId: C.cls(j.classId) && SCHOOL.CLASSES[j.classId] ? j.classId : null, due: /^\d{4}-\d{2}-\d{2}$/.test(j.due) ? j.due : C.nextSchoolDay(td), dueTime: /^\d{2}:\d{2}$/.test(j.dueTime || '') ? j.dueTime : null, type: C.TYPES[j.type] ? j.type : 'homework', est: Math.max(5, Math.min(600, +j.est || 30)), priority: Math.max(1, Math.min(3, +j.priority || 1)) };
    qaAdd(p);
  } catch (e) { box.innerHTML = `<div class="why warn">Claude couldn't parse that (${h(e.code || 'error')}). Press Enter to use the built-in parser.</div>`; }
}

// ---------- shared task row
function taskRow(t, opts = {}) {
  const pol = !t.done && C.policyFlag(t.due);
  const sub = (t.subtasks || []).length ? `<span>${t.subtasks.filter(s => s.done).length}/${t.subtasks.length} steps</span>` : '';
  return `<div class="task ${t.done ? 'done' : ''}" ${opts.drag ? `draggable="true" data-drag="${h(t.id)}"` : ''}>
    <button class="ck${ui.justDone === t.id && t.done ? ' pop' : ''}" data-act="toggle" data-id="${h(t.id)}" aria-label="${t.done ? 'Mark not done' : 'Mark done'}: ${h(t.title)}">${t.done ? I('check') : ''}</button>
    <div class="bd" ${opts.noEdit ? '' : `data-act="edit" data-id="${h(t.id)}" role="button" tabindex="0"`}>
      <div class="tt">${t.priority > 1 ? `<span class="pr" aria-label="priority">${'!'.repeat(t.priority - 1)}</span> ` : ''}${h(t.title)}</div>
      <div class="mt">${clsChip(t.classId)}<span class="${isOver(t) ? 'chip bad' : ''}">${h(dueLabel(t))}</span><span>· ${h(C.TYPES[t.type]?.label || 'Task')}</span><span>· ${C.fmtDur(C.remaining(t))}${t.spent ? ' left' : ''}</span>${sub}${pol ? `<span class="chip warn" title="${h(pol)}">Policy</span>` : ''}</div>
    </div></div>`;
}

// ---------- TODAY
function nowCard(td) {
  const nn = C.nowNext(NOW()), info = C.dayInfo(td);
  const nextSD = C.nextSchoolDay(td);
  const nextTxt = nextSD ? `${C.fmtDate(nextSD, true)}${letterOf(nextSD) ? ` · Day ${letterOf(nextSD)}` : ` · ${C.dayInfo(nextSD).labels[0] || ''}`}` : 'Summer';
  const segName = g => g.kind === 'class' ? C.cls(g.classId).name : g.kind === 'lunch' ? `Lunch · Wave ${g.wave}` : g.kind === 'event' ? g.title : `Free block · P${g.period}`;
  const segSub = g => g.kind === 'class' ? `<span>Rm ${h(C.cls(g.classId).room)}</span><span>${h(C.cls(g.classId).teacher)}</span><span>P${g.period} · Block ${g.row}</span>` : g.kind === 'lunch' ? `<span>${h(SCHOOL.WAVE_NAMES[g.wave])}</span>` : g.kind === 'free' ? `<span>Study slot</span>` : '';
  const nxt = g => g ? `Next: <b>${h(segName(g))}</b>${g.kind === 'class' ? ` · Rm ${h(C.cls(g.classId).room)}` : ''} at ${C.fmtTime(g.start)}` : 'Last block of the day';
  if (nn.state === 'in') {
    const g = nn.cur, c = g.kind === 'class' ? clsColor(g.classId) : g.kind === 'lunch' ? 'var(--ok)' : 'var(--line2)';
    let extra = '';
    if (g.kind === 'free') { const s = suggestFor(td, nn.left); if (s) extra = `<div class="sugg">Use it: <b>${h(s.title)}</b> ${clsChip(s.classId)} <button class="btn sm" data-act="focus-task" data-id="${h(s.id)}">Focus</button></div>`; }
    return `<section class="card now ${g.kind === 'class' ? 'tap' : ''}" style="--c:${c}" aria-label="Current block" ${g.kind === 'class' ? `data-act="class" data-id="${h(g.classId)}" role="button" tabindex="0" title="Open ${h(C.cls(g.classId).short)}"` : ''}><div class="top2"><div><div class="lbl">Now</div><div class="nm">${h(segName(g))}</div><div class="sub">${segSub(g)}</div></div><div class="big" data-live="left">${Math.ceil(nn.left)}<small>min left</small></div></div>
      <div class="bar" aria-hidden="true"><i data-live="bar" style="width:${(nn.progress * 100).toFixed(1)}%"></i></div><div class="nx">${nxt(nn.next)} · ends ${C.fmtTime(g.end)}</div>${extra}</section>`;
  }
  if (nn.state === 'passing' || nn.state === 'before') {
    const g = nn.next; const c = g.kind === 'class' ? clsColor(g.classId) : 'var(--brand)';
    return `<section class="card now ${g.kind === 'class' ? 'tap' : ''}" style="--c:${c}" ${g.kind === 'class' ? `data-act="class" data-id="${h(g.classId)}" role="button" tabindex="0" title="Open ${h(C.cls(g.classId).short)}"` : ''}><div class="top2"><div><div class="lbl">${nn.state === 'before' ? 'School starts' : 'Passing time'}</div><div class="nm">${h(segName(g))}</div><div class="sub">${segSub(g)}</div></div><div class="big">${Math.ceil(nn.startsIn)}<small>min</small></div></div><div class="nx">Starts ${C.fmtTime(g.start)}${info.er ? ' · Early release day, out at 12:25' : ''}</div></section>`;
  }
  const tonight = tonightTasks(td), mins = tonight.reduce((a, t) => a + C.remaining(t), 0);
  if (nn.state === 'after') return `<section class="card now" style="--c:var(--ok)"><div class="top2"><div><div class="lbl">School's out</div><div class="nm">${tonight.length ? `${tonight.length} due ${nextSD ? (C.diffDays(td, nextSD) === 1 ? 'tomorrow' : C.DOWL[C.dow(nextSD)]) : ''}` : 'Nothing due next class day'}</div><div class="sub"><span>Next school day: ${h(nextTxt)}</span></div></div><div class="big">${C.fmtDur(mins)}<small>of work</small></div></div><div class="rowx" style="margin-top:12px"><button class="btn pri" data-go="focus">Plan tonight</button></div></section>`;
  if (info.type === 'exam') { const ex = openTasks().filter(t => C.isAssessment(t) && t.due === td); return `<section class="card now" style="--c:var(--info)"><div class="top2"><div><div class="lbl">${h(info.labels[0])}</div><div class="nm">Exam day · no rotation</div><div class="sub"><span>Follow the posted exam schedule</span><span>Next: ${h(nextTxt)}</span></div></div><div class="big">${ex.length}<small>exam${ex.length === 1 ? '' : 's'} logged</small></div></div>${ex.length ? `<div class="nx">${ex.map(t => h((C.cls(t.classId)?.short || '') + ' ' + t.title)).join(' · ')}</div>` : '<div class="nx">Add each exam as a test due today so it shows here, or add exam times as events.</div>'}</section>`; }
  const lab = info.labels[0] || (info.type === 'weekend' ? 'Weekend' : 'No school');
  const days = nextSD ? C.diffDays(td, nextSD) : 0;
  return `<section class="card now" style="--c:var(--line2)"><div class="top2"><div><div class="lbl">${h(lab)}</div><div class="nm">No school today</div><div class="sub"><span>Back ${h(nextTxt)}</span></div></div><div class="big">${days}<small>day${days === 1 ? '' : 's'}</small></div></div>${tonight.length ? `<div class="nx">${tonight.length} due when you're back · ${C.fmtDur(mins)} of work</div>` : ''}</section>`;
}
function tonightTasks(td) { const n = C.nextSchoolDay(td); return openTasks().filter(t => t.due && t.due > td && (!n || t.due <= n)).sort(byDue); }
function suggestFor(td, minutes) { const c = openTasks().filter(t => t.due && t.due >= td && !C.isAssessment(t)).sort(byDue); return c.find(t => C.remaining(t) <= minutes + 10) || c[0] || null; }
function timeline(d, live) {
  const segs = C.segmentsFor(d), nn = live ? C.nowNext(NOW()) : null, m = live ? C.mins(NOW()) : -1;
  const dueToday = openTasks().filter(t => t.due === d);
  const seen = {};
  const rows = segs.map(g => {
    const past = live && g.end <= m, cur = live && nn.state === 'in' && nn.cur === g;
    const tm = `<div class="tm">${C.fmtTime(g.start)}<small>${C.fmtTime(g.end)}</small></div>`;
    if (g.kind === 'lunch') return `<div class="it">${tm}<div class="blk lunch ${past ? 'past' : ''} ${cur ? 'cur' : ''}"><div><div class="t">Lunch</div><div class="s">Wave ${g.wave} · ${h(SCHOOL.WAVE_NAMES[g.wave])}</div></div></div></div>`;
    if (g.kind === 'event') return `<div class="it">${tm}<div class="blk ev ${past ? 'past' : ''}"><div><div class="t">${h(g.title)}</div><div class="s">Before Block 1</div></div></div></div>`;
    const cont = seen[g.row] ? ' (cont.)' : ''; seen[g.row] = 1;
    if (g.kind === 'free') {
      const note = g.block.lunchNote ? ` · ${h(g.block.lunchNote)}` : '';
      const sg = live && !past ? suggestFor(d, g.end - g.start) : null;
      return `<div class="it">${tm}<div class="blk free ${past ? 'past' : ''} ${cur ? 'cur' : ''}"><div><div class="t">Free${cont}</div><div class="s">P${g.period} · Block ${g.row}${note}</div>${sg ? `<div class="sugg">Study slot: ${h(sg.title)} · ${C.fmtDur(C.remaining(sg))}</div>` : ''}</div>${sg ? `<span class="r"><button class="btn sm" data-act="focus-task" data-id="${h(sg.id)}" aria-label="Focus on ${h(sg.title)}">${I('play')}</button></span>` : ''}</div></div>`;
    }
    const c = C.cls(g.classId), due = dueToday.filter(t => t.classId === g.classId).length;
    const note = g.block.lunchNote && g.block.isLunchRow ? ` · ${h(g.block.lunchNote)}` : '';
    return `<div class="it">${tm}<button class="blk ${past ? 'past' : ''} ${cur ? 'cur' : ''}" style="--c:${h(c.color)}" data-act="class" data-id="${h(c.id)}"><div><div class="t">${h(c.name)}${cont}</div><div class="s">Rm ${h(c.room)} · ${h(c.teacher)} · P${g.period}${note}</div></div><span class="r">${due ? `<span class="chip brand">${due} due</span>` : ''}</span></button></div>`;
  });
  const evs = C.eventsOn(d, events()).map(e => `<div class="it"><div class="tm">${e.s != null ? C.fmtTime(e.s) : ''}<small>${e.e != null ? C.fmtTime(e.e) : ''}</small></div><div class="blk ev" ${e.taskId ? '' : `data-act="event" data-id="${h(e.id)}" role="button" tabindex="0"`} style="${e.taskId ? `--c:${h(clsColor((st().tasks[e.taskId] || {}).classId))};background:var(--panel)` : ''}"><div><div class="t">${h(e.title)}</div><div class="s">${h(e.taskId ? 'Planned study block' : (e.cat || 'Event'))}</div></div></div></div>`);
  return `<div class="tl">${rows.join('')}${evs.length ? `<div class="muted" style="font-size:12px;font-weight:700;margin:10px 0 2px 74px">After school</div>${evs.join('')}` : ''}</div>`;
}
function alertsFor(td) {
  const out = [], within = (d, n) => d >= td && C.diffDays(td, d) <= n;
  for (const [d, why] of Object.entries(SCHOOL.EARLY_RELEASE)) if (within(d, 10) && d !== td) out.push(['warn', 'clock', `Early release ${C.fmtDate(d)} (Day ${letterOf(d)}): out at 12:25, lunch moves to Block 6`]);
  for (const [d, why] of Object.entries(SCHOOL.CLOSED)) if (within(d, 10) && d > td) out.push(['info', 'month', `No school ${C.fmtDate(d)}: ${why}`]);
  for (const r of SCHOOL.RECESSES) if (within(r.start, 14) && r.start > td) out.push(['info', 'month', `${r.name} starts ${C.fmtDate(r.start)}, back ${C.fmtDate(r.back)}`]);
  for (const q of C.quarters()) if (within(q.end, 21)) out.push(['bad', 'flag', `Q${q.q} ends ${C.fmtDate(q.end)} (${schoolDaysUntil(q.end)} school days)`]);
  for (const m of SCHOOL.MILESTONES) if (m.kind === 'exam' && within(m.date, 30)) out.push(['bad', 'tests', `${m.title} ${C.fmtDate(m.date)} (${schoolDaysUntil(m.date)} school days)`]);
  const pol = openTasks().filter(t => t.due >= td && C.policyFlag(t.due));
  if (pol.length) out.push(['warn', 'alert', `${pol.length} task${pol.length > 1 ? 's' : ''} due right after a holiday or recess: district policy says no homework then`]);
  if (C.dayInfo(td).quarter === 2 && td >= '2027-01-10' && td < SCHOOL.SEM2_START) out.push(['info', 'lunch', 'Semester 2 starts Jan 22: Self-Defense replaces Stand By Me + BLS']);
  return out;
}
function vToday() {
  if (ui.viewDate && ui.viewDate !== TODAY()) return vDay(ui.viewDate);
  const td = TODAY(), info = C.dayInfo(td), L = info.letter;
  const over = openTasks().filter(isOver).sort(byDue), dueT = tasks().filter(t => t.due === td).sort((a, b) => a.done - b.done || byDue(a, b));
  const tonight = tonightTasks(td), nsd = C.nextSchoolDay(td);
  const load = tonight.reduce((a, t) => a + C.remaining(t), 0);
  const win = studyWindow(td), cap = win ? win[1] - win[0] : 180;
  const showDay = info.type === 'school' ? td : nsd;
  const al = alertsFor(td);
  const tests = openTasks().filter(t => C.isAssessment(t) && t.due >= td).sort(byDue).slice(0, 4);
  const ms = SCHOOL.MILESTONES.filter(m => m.date >= td).slice(0, 99).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  return `
  <div class="hero"><div class="herorow"><h1>${h(C.fmtDate(td, true))}</h1>${dayNav(td)}</div>
    <p class="heroline">${[L ? `<b>Day ${L}</b>` : '', info.quarter ? `Q${info.quarter}` : '', C.isSchool(td) ? `<span data-sec="daycount">Day ${schoolDayNum(td)} of 180</span>` : '', ...info.labels.map(l => `<span class="${/Early/.test(l) ? 'warnt' : ''}">${h(l)}</span>`)].filter(Boolean).join('<span class="dotsep">·</span>')}</p></div>
  <div class="tdy">
    <div class="stackv">
      <div id="nowcard">${nowCard(td)}</div>
      <section class="card" data-sec="schedule"><h3>${showDay === td ? `Today's schedule${L ? ' · Day ' + L : ''}` : showDay ? `Next school day · ${h(C.fmtDate(showDay))}${letterOf(showDay) ? ' · Day ' + letterOf(showDay) : ''}` : 'Schedule'}${info.er ? ' · Early release' : ''}</h3>
        ${showDay ? (C.dayInfo(showDay).type === 'exam' ? `<div class="empty"><b>${h(C.dayInfo(showDay).labels[0])}</b>Exam day: no rotation. Add your exam times as events in Settings.</div>` + timeline(showDay, false) : timeline(showDay, showDay === td)) : '<div class="empty">School year is over.</div>'}
      </section>
    </div>
    <div class="stackv">
      ${al.length ? `<section class="card" data-sec="alerts"><h3>Heads up</h3><div class="alerts">${al.map(([k, ic, t]) => `<div class="alert ${k}"><i></i><span>${h(t)}</span></div>`).join('')}</div></section>` : ''}
      ${over.length ? `<section class="card"><h3 style="color:var(--bad)">Overdue <span class="chip bad">${over.length}</span></h3><div class="list">${over.map(t => taskRow(t)).join('')}</div></section>` : ''}
      <section class="card" data-sec="due"><h3>Due today <span class="sp"></span><button class="btn sm ghost" data-act="new" data-due="${td}">Add</button></h3>
        ${dueT.length ? `<div class="list">${dueT.map(t => taskRow(t)).join('')}</div>` : `<div class="empty"><b>Nothing to turn in today</b>Type in the bar above to add homework.</div>`}</section>
      <section class="card" data-sec="tonight"><h3>Tonight${nsd ? ` · due ${h(C.fmtDate(nsd))}${letterOf(nsd) ? ' (' + letterOf(nsd) + ')' : ''}` : ''}<span class="sp"></span><button class="btn sm" data-go="focus">Plan</button></h3>
        <div class="load"><span>${C.fmtDur(load)}</span><div class="bar"><i style="width:${Math.min(100, load / Math.max(cap, 1) * 100)}%;background:${load > cap ? 'var(--bad)' : load > cap * .7 ? 'var(--warn)' : 'var(--ok)'}"></i></div><span class="muted">${win ? `of ${C.fmtDur(cap)} free` : 'set study hours'}</span></div>
        ${tonight.length ? `<div class="list" style="margin-top:6px">${tonight.map(t => taskRow(t)).join('')}</div>` : `<div class="empty"><b>Clear for ${nsd ? C.DOWL[C.dow(nsd)] : 'now'}</b>${nsd && letterOf(nsd) ? `Day ${letterOf(nsd)}: ${h(C.blocksFor(nsd).filter(b => b.classId).map(b => C.cls(b.classId).short).filter((v, i, a) => a.indexOf(v) === i).join(', '))}` : ''}</div>`}</section>
      <section class="card" data-sec="coming"><h3>Coming up<span class="sp"></span><button class="btn sm ghost" data-go="tests">All</button></h3>
        <div class="cdl">${tests.map(t => cdCard(t.title, t.due, clsColor(t.classId), C.cls(t.classId)?.short || C.TYPES[t.type].label)).join('')}${ms.map(m => cdCard(m.title, m.date, m.classId ? clsColor(m.classId) : 'var(--info)', m.time ? C.fmtTime(C.toMin(m.time)) : '')).join('')}</div></section>
    </div>
  </div>`;
}
function cdCard(title, date, color, sub) { const n = C.diffDays(TODAY(), date); return `<div class="cr"><i style="--c:${h(color)}"></i><div class="cm"><b>${h(title)}</b><span>${h(C.fmtDate(date))}${letterOf(date) ? ' · Day ' + letterOf(date) : ''}${sub ? ' · ' + h(sub) : ''}</span></div><em>${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n + ' days'}</em></div>`; }
after.today = () => {};
function liveTick() {
  if (ui.view === 'today' && $('#nowcard') && !$('#modal').classList.contains('show')) {
    const nn = C.nowNext(NOW());
    const key = nn.state + (nn.cur ? nn.cur.start : '') + (nn.next ? nn.next.start : '') + TODAY();
    if (key !== ui._nowKey) { ui._nowKey = key; softRender(); return; }
    if (nn.state === 'in') { const l = $('[data-live=left]'), b = $('[data-live=bar]'); if (l) l.firstChild.nodeValue = Math.ceil(nn.left); if (b) b.style.width = (nn.progress * 100).toFixed(1) + '%'; }
  }
}

// ---------- WEEK
function mondayOf(d) { const w = C.dow(d); return C.addDays(d, w === 0 ? 1 : w === 6 ? 2 : 1 - w); }
function vWeek() {
  const td = TODAY(); if (!ui.week) ui.week = mondayOf(td);
  const days = [0, 1, 2, 3, 4].map(i => C.addDays(ui.week, i));
  const wkend = [C.addDays(ui.week, 5), C.addDays(ui.week, 6)];
  const tk = d => tasks().filter(t => t.due === d).sort((a, b) => a.done - b.done || byDue(a, b));
  const taskList = d => { const l = tk(d); const ev = C.eventsOn(d, events()).filter(e => !e.taskId); return (l.length || ev.length) ? `<div class="due"><h4>Due</h4>${l.map(t => `<button class="wtask ${t.done ? 'done' : ''}" style="--c:${h(clsColor(t.classId))}" data-act="edit" data-id="${h(t.id)}"><i></i><span>${h(t.title)}</span></button>`).join('') || '<span class="muted" style="font-size:12px">Nothing</span>'}${ev.map(e => `<button class="wtask" style="--c:var(--info)" data-act="event" data-id="${h(e.id)}"><i></i><span>${e.s != null ? C.fmtTime(e.s) + ' ' : ''}${h(e.title)}</span></button>`).join('')}</div>` : ''; };
  const col = d => {
    const info = C.dayInfo(d), L = info.letter;
    const hd = `<div class="hd"><span class="stamp ${info.type === 'exam' ? 'exam' : L ? '' : 'off'}">${L || '·'}</span><div><b>${C.DOW[C.dow(d)]} ${C.parse(d).getDate()}</b><small>${h(info.labels[0] || (info.quarter ? 'Q' + info.quarter : ''))}</small></div><span class="sp"></span><button class="btn sm ghost" data-act="new" data-due="${d}" aria-label="Add task due ${h(C.fmtDate(d))}">${I('plus')}</button></div>`;
    if (info.type !== 'school') return `<div class="wd off ${d === td ? 'today' : ''}">${hd}<div class="bd">${h(info.type === 'exam' ? info.labels[0] + ': no rotation' : info.labels[0] || 'No school')}</div>${taskList(d)}</div>`;
    const dueCls = new Set(tk(d).filter(t => !t.done).map(t => t.classId));
    const blocks = C.blocksFor(d).map(b => b.classId ? `<button class="mini" style="--c:${h(clsColor(b.classId))}" data-act="class" data-id="${h(b.classId)}"><span class="tm">${C.fmtTime(b.start)}</span><b>${h(C.cls(b.classId).short)}</b><span class="muted">${h(C.cls(b.classId).room)}</span>${dueCls.has(b.classId) ? '<span class="dot" aria-label="due">due</span>' : ''}</button>` : `<div class="mini free"><span class="tm">${C.fmtTime(b.start)}</span>Free · P${b.period}</div>`).join('');
    return `<div class="wd ${d === td ? 'today' : ''}">${hd}<div class="bd">${blocks}</div>${taskList(d)}</div>`;
  };
  const end = days[4];
  return `<div class="wkhd"><h1>Week of ${h(C.fmtDate(ui.week))}</h1><span class="sp"></span>
    <button class="iconbtn" data-act="wk" data-n="-7" aria-label="Previous week">${I('left')}</button><button class="btn" data-act="wk" data-n="0">This week</button><button class="iconbtn" data-act="wk" data-n="7" aria-label="Next week">${I('right')}</button></div>
    <p class="muted" style="margin:-6px 0 14px">${days.filter(d => letterOf(d)).map(d => letterOf(d)).join(' · ') || 'No rotation days'} · ${tasks().filter(t => t.due >= ui.week && t.due <= end && !t.done).length} open tasks this week</p>
    <div class="week">${days.map(col).join('')}</div>
    <div class="wkend" ${uiP().weekends ? '' : 'hidden'}>${wkend.map(d => `<div class="wd off"><div class="hd"><div><b>${C.DOW[C.dow(d)]} ${C.parse(d).getDate()}</b><small>Weekend</small></div><span class="sp"></span><button class="btn sm ghost" data-act="new" data-due="${d}" aria-label="Add task">${I('plus')}</button></div>${taskList(d) || '<div class="bd">Free</div>'}</div>`).join('')}</div>`;
}

// ---------- MONTH
function vMonth() {
  const td = TODAY(); if (!ui.month) ui.month = td.slice(0, 7);
  const [y, m] = ui.month.split('-').map(Number);
  const first = `${ui.month}-01`, start = C.addDays(first, -C.dow(first));
  const cells = []; for (let i = 0; i < 42; i++) cells.push(C.addDays(start, i));
  const rows = cells[35].slice(0, 7) !== ui.month ? 35 : 42;
  const load = {}; openTasks().forEach(t => { if (t.due) load[t.due] = (load[t.due] || 0) + C.remaining(t); });
  const heat = v => v > 180 ? 'var(--bad)' : v > 90 ? 'var(--warn)' : v > 0 ? 'var(--ok)' : 'transparent';
  const cell = d => {
    const info = C.dayInfo(d), L = info.letter, out = d.slice(0, 7) !== ui.month, wk = info.type === 'weekend';
    const tl = tasks().filter(t => t.due === d);
    const lbs = info.labels.filter(l => !/^Q\d starts/.test(l)).slice(0, 2).map(l => `<span class="lb ${/Early/.test(l) ? 'er' : /exam|Midterm|Final/i.test(l) ? 'ex' : /^AP|CSP/.test(l) ? 'ap' : ''}">${h(l)}</span>`).join('');
    return `<button class="mc ${out ? 'out' : ''} ${wk ? 'we' : ''} ${info.type === 'closed' ? 'closed' : ''} ${d === td ? 'today' : ''}" data-act="day" data-d="${d}" aria-label="${h(C.fmtDate(d, true))}${L ? ', Day ' + L : ''}${tl.length ? ', ' + tl.length + ' due' : ''}">
      <span class="tp"><span class="dn">${C.parse(d).getDate()}</span>${L ? `<span class="stamp sm">${L}</span>` : info.type === 'exam' ? '<span class="stamp sm exam">X</span>' : ''}</span>${lbs}
      ${load[d] ? `<span class="heat" style="background:${heat(load[d])}" title="${C.fmtDur(load[d])} due"></span>` : ''}
      <span class="dots">${tl.slice(0, 8).map(t => `<i style="--c:${h(clsColor(t.classId))};${t.done ? 'opacity:.35' : ''}"></i>`).join('')}</span></button>`;
  };
  const canPrev = ui.month > '2026-08', canNext = ui.month < '2027-06';
  return `<div class="wkhd"><h1>${['January','February','March','April','May','June','July','August','September','October','November','December'][m - 1]} ${y}</h1><span class="sp"></span>
    <button class="iconbtn" data-act="mo" data-n="-1" aria-label="Previous month" ${canPrev ? '' : 'disabled'}>${I('left')}</button><button class="btn" data-act="mo" data-n="0">Today</button><button class="iconbtn" data-act="mo" data-n="1" aria-label="Next month" ${canNext ? '' : 'disabled'}>${I('right')}</button></div>
    <div class="mon">${C.DOW.map(d => `<div class="dh">${d}</div>`).join('')}${cells.slice(0, rows).map(cell).join('')}</div>
    <div class="legend"><span><span class="stamp sm">A</span> Letter day</span><span><span class="stamp sm exam">X</span> Exam day</span><span><i style="width:12px;height:12px;background:repeating-linear-gradient(135deg,transparent 0 3px,var(--line2) 3px 4px);border-radius:3px;display:inline-block"></i> No school</span><span><i style="width:8px;height:8px;border-radius:2px;background:var(--ok);display:inline-block"></i><i style="width:8px;height:8px;border-radius:2px;background:var(--warn);display:inline-block"></i><i style="width:8px;height:8px;border-radius:2px;background:var(--bad);display:inline-block"></i> Work due (light, 1.5h+, 3h+)</span></div>`;
}

// ---------- drawers
function openDrawer(fn) { ui.drawer = fn; if (!$('#drawer').classList.contains('show')) ui._ret = document.activeElement; fn(); $('#drawer').classList.add('show'); $('#scrim').classList.add('show'); setTimeout(() => { const b = $('#drawer .dh button'); b && b.focus(); }, 50); }
function closeOverlays() { $('#drawer').classList.remove('show'); $('#modal').classList.remove('show'); $('#scrim').classList.remove('show'); ui.drawer = null; if (ui._ret && ui._ret.focus && document.contains(ui._ret)) ui._ret.focus(); ui._ret = null; }
function dayDrawer(d) {
  const info = C.dayInfo(d), L = info.letter, tl = tasks().filter(t => t.due === d).sort((a, b) => a.done - b.done || byDue(a, b));
  $('#drawer').innerHTML = `<div class="dh"><span class="stamp ${info.type === 'exam' ? 'exam' : L ? '' : 'off'}">${L || '·'}</span><h2 id="drawer-t">${h(C.fmtDate(d, true))}</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div>
  <div class="db"><div class="rowx">${info.quarter ? `<span class="chip">Q${info.quarter}</span>` : ''}${L ? `<span class="chip brand">Day ${L}</span>` : ''}${info.labels.map(l => `<span class="chip">${h(l)}</span>`).join('')}${C.isSchool(d) ? `<span class="chip">School day ${schoolDayNum(d)}</span>` : ''}</div>
  ${info.type === 'school' ? `<section class="sec"><h3>Schedule</h3>${timeline(d, d === TODAY())}</section>` : ''}
  <section class="sec"><h3>Due <span class="sp"></span><button class="btn sm" data-act="new" data-due="${d}">Add task</button></h3>${tl.length ? `<div class="list">${tl.map(t => taskRow(t)).join('')}</div>` : '<div class="empty">Nothing due</div>'}</section>
  <section class="sec"><h3>Events <span class="sp"></span><button class="btn sm" data-act="new-event" data-d="${d}">Add event</button></h3>${C.eventsOn(d, events()).map(e => `<div class="evrow"><b>${e.s != null ? C.fmtTime(e.s) : ''}</b><span>${h(e.title)}</span><span class="sp"></span>${e.taskId ? '' : `<button class="btn sm ghost" data-act="event" data-id="${h(e.id)}">Edit</button>`}</div>`).join('') || '<div class="empty">No events</div>'}</section></div>`;
}
function classDrawer(id) {
  const c = C.cls(id), td = TODAY(), nx = C.nextMeetings(id, td, 8, true), tl = tasks().filter(t => t.classId === id && !t.done).sort(byDue);
  const doneN = tasks().filter(t => t.classId === id && t.done).length;
  $('#drawer').innerHTML = `<div class="dh"><span class="stamp" style="background:${h(c.color)};color:#fff">P${c.period}</span><h2 id="drawer-t">${h(c.name)}</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div>
  <div class="db"><dl class="kv"><dt>Teacher</dt><dd>${h(c.teacher)}</dd><dt>Room</dt><dd>${h(c.room)}</dd><dt>Period</dt><dd>P${c.period}</dd><dt>Section</dt><dd>${h(c.code)}</dd><dt>S1 lunch</dt><dd>Wave ${c.wave} when it's your 12:00 class</dd><dt>Completed</dt><dd>${doneN} tasks</dd></dl>
  <section class="sec"><h3>Next meetings</h3><div class="list">${nx.map(m => `<div class="evrow"><span class="stamp sm">${m.letter}</span><b>${h(C.fmtDate(m.date))}</b><span class="muted">${C.fmtTime(m.start)}${m.rows.length > 1 ? ' · double' : ''}</span><span class="sp"></span>${tasks().filter(t => t.classId === id && t.due === m.date && !t.done).length ? '<span class="chip brand">due</span>' : ''}</div>`).join('') || '<div class="empty">No more meetings this year</div>'}</div></section>
  <section class="sec"><h3>Open tasks <span class="sp"></span><button class="btn sm pri" data-act="new" data-cls="${h(id)}">Due next class</button></h3>${tl.length ? `<div class="list">${tl.map(t => taskRow(t)).join('')}</div>` : '<div class="empty">All caught up</div>'}</section></div>`;
}

// ---------- task modal
function openModal(html) { if (!$('#modal').classList.contains('show') && !$('#drawer').classList.contains('show')) ui._ret = document.activeElement; $('#modal').innerHTML = html; $('#modal').classList.add('show'); $('#scrim').classList.add('show'); setTimeout(() => { const f = $('#modal input, #modal select'); f && f.focus(); }, 60); }
function taskModal(t) {
  const isNew = !t || !st().tasks[t.id]; const td = TODAY();
  t = t ? JSON.parse(JSON.stringify(t)) : { id: uid(), title: '', classId: null, type: 'homework', due: C.nextSchoolDay(td), dueTime: null, est: 30, spent: 0, priority: 1, notes: '', subtasks: [], done: false, createdAt: Date.now() };
  ui.edit = t;
  const opts = C.allClasses().map(c => `<option value="${h(c.id)}" ${t.classId === c.id ? 'selected' : ''}>${h(c.name)}</option>`).join('');
  openModal(`<div class="dh"><h2 id="modal-t">${isNew ? 'New task' : 'Edit task'}</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div>
  <form class="mb" id="tform">
    <label class="field"><span>Title</span><input class="input" name="title" required value="${h(t.title)}" placeholder="Worksheet 3.4"></label>
    <div class="grid2"><label class="field"><span>Class</span><select class="input" name="classId"><option value="">No class</option>${opts}</select></label>
    <label class="field"><span>Type</span><select class="input" name="type">${Object.entries(C.TYPES).map(([k, v]) => `<option value="${k}" ${t.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="field"><span>Due date</span><input class="input" type="date" name="due" value="${h(t.due || '')}" min="2026-08-01" max="2027-07-31"></label>
    <label class="field"><span>Due time (optional)</span><input class="input" type="time" name="dueTime" value="${h(t.dueTime || '')}"></label></div>
    <div class="rowx"><button type="button" class="btn sm" data-act="due-next">Next class</button><button type="button" class="btn sm" data-act="due-sd">Next school day</button><span class="muted" style="font-size:12px">Next letter day:</span><div class="letters">${'ABCDEFGH'.split('').map(L => `<button type="button" data-act="due-letter" data-l="${L}" aria-label="Next Day ${L}">${L}</button>`).join('')}</div></div>
    <div class="hintline" id="thint"></div>
    <div class="grid3"><label class="field"><span>Estimate (min)</span><input class="input" type="number" min="5" step="5" name="est" value="${h(t.est)}"></label>
    <label class="field"><span>Spent (min)</span><input class="input" type="number" min="0" step="5" name="spent" value="${h(t.spent || 0)}"></label>
    <div class="field"><span>Priority</span><div class="seg" role="group" aria-label="Priority">${[1, 2, 3].map(p => `<button type="button" data-act="prio" data-p="${p}" aria-pressed="${t.priority === p}">${['Normal', 'High', 'Urgent'][p - 1]}</button>`).join('')}</div></div></div>
    <div class="field"><span>Steps</span><div class="subs" id="subs">${(t.subtasks || []).map((s, i) => `<label><input type="checkbox" data-sub="${i}" ${s.done ? 'checked' : ''}> <span>${h(s.t)}</span> <button type="button" class="btn sm ghost" data-act="sub-del" data-i="${i}" aria-label="Remove step">${I('x')}</button></label>`).join('')}</div>
      <div class="rowx"><input class="input" id="subin" placeholder="Add a step, press Enter" style="flex:1"><button type="button" class="btn sm" data-act="sub-add">Add</button></div></div>
    <label class="field"><span>Notes</span><textarea class="input" name="notes" placeholder="Pages, links, rubric details">${h(t.notes || '')}</textarea></label>
  </form>
  <div class="mf">${isNew ? '' : `<button class="btn danger ghost" data-act="del-task" data-id="${h(t.id)}">Delete</button>`}<span class="sp"></span><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="save-task">${isNew ? 'Add task' : 'Save'}</button></div>`);
  modalHint();
}
function readTaskForm() { const f = $('#tform'), t = ui.edit; t.title = f.title.value.trim(); t.classId = f.classId.value || null; t.type = f.type.value; t.due = f.due.value || null; t.dueTime = f.dueTime.value || null; t.est = Math.max(5, +f.est.value || 30); t.spent = Math.max(0, +f.spent.value || 0); t.notes = f.notes.value; return t; }
function modalHint() {
  const el = $('#thint'); if (!el) return; const t = readTaskForm();
  const hn = classMeetsHint(t.classId, t.due), pol = C.policyFlag(t.due);
  el.className = 'hintline' + ((hn && hn.warn) || pol ? ' warn' : '');
  el.innerHTML = `${t.due ? `<span>${h(C.fmtDate(t.due, true))}${letterOf(t.due) ? ' · Day ' + letterOf(t.due) : ''}</span>` : ''}${hn ? `<span>· ${h(hn.text)}</span>${hn.fix ? ` <button type="button" class="btn sm" data-act="due-set" data-d="${hn.fix}">Use ${h(C.fmtDate(hn.fix))}</button>` : ''}` : ''}${pol ? `<span>· ${h(pol)}</span>` : ''}`;
}
