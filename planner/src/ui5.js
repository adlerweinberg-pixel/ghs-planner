/* ============================================================
   GHS PLANNER: UI PART 5
   Day-by-day navigation on Today (see tomorrow and beyond),
   the Week timetable (classes for the next 5 school days at a
   glance), and the snapshot the separate widget app reads.
   ============================================================ */

// ---------- Today: step through school days
const relDay = d => { const n = C.diffDays(TODAY(), d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 1 ? `In ${n} days` : `${-n} days ago`; };
function stepSchoolDay(d, dir) { let x = d; for (let i = 0; i < 60; i++) { x = C.addDays(x, dir); if (x < SCHOOL.FIRST_DAY || x > SCHOOL.LAST_DAY) return null; if (C.isSchool(x)) return x; } return null; }
function dayNav(d) {
  const td = TODAY(), prev = stepSchoolDay(d, -1), next = stepSchoolDay(d, 1);
  return `<div class="daynav"><button class="iconbtn" data-act="day-go" data-d="${prev || ''}" ${prev ? '' : 'disabled'} aria-label="Previous school day${prev ? ', ' + h(C.fmtDate(prev)) : ''}" title="${prev ? h(relDay(prev) + ' · ' + C.fmtDate(prev)) : ''}">${I('left')}</button>${d !== td ? `<button class="btn sm" data-act="day-go" data-d="${td}">Today</button>` : ''}<button class="iconbtn" data-act="day-go" data-d="${next || ''}" ${next ? '' : 'disabled'} aria-label="Next school day${next ? ', ' + h(C.fmtDate(next)) : ''}" title="${next ? h(relDay(next) + ' · ' + C.fmtDate(next)) : ''}">${I('right')}</button></div>`;
}
function vDay(d) {
  const info = C.dayInfo(d), L = info.letter, rel = relDay(d);
  const due = tasks().filter(t => t.due === d).sort((a, b) => a.done - b.done || byDue(a, b));
  const nsd = C.nextSchoolDay(d), night = openTasks().filter(t => t.due > d && (!nsd || t.due <= nsd)).sort(byDue);
  const evs = C.eventsOn(d, events()).filter(e => !e.taskId);
  const meets = info.type === 'school' ? [...new Set(C.blocksFor(d).filter(b => b.classId).map(b => b.classId))] : [];
  return `<div class="hero"><div class="herorow"><h1>${h(C.fmtDate(d, true))}</h1>${dayNav(d)}</div>
    <p class="heroline">${[`<b>${h(rel)}</b>`, L ? `Day ${L}` : '', info.quarter ? `Q${info.quarter}` : '', ...info.labels.map(l => `<span class="${/Early/.test(l) ? 'warnt' : ''}">${h(l)}</span>`)].filter(Boolean).join('<span class="dotsep">·</span>')}</p></div>
  <div class="tdy">
    <div class="stackv">
      <section class="card"><h3>${info.type === 'school' ? `Schedule · Day ${L}${info.er ? ' · Early release' : ''}` : h(info.labels[0] || 'No school')}</h3>
        ${info.type === 'school' ? timeline(d, false) : info.type === 'exam' ? `<div class="empty"><b>${h(info.labels[0])}</b>No rotation. Follow the posted exam schedule.</div>` : `<div class="empty"><b>No school</b>${nsd ? `Back ${h(C.fmtDate(nsd, true))}${letterOf(nsd) ? ' · Day ' + letterOf(nsd) : ''}` : ''}</div>`}</section>
    </div>
    <div class="stackv">
      ${meets.length ? `<section class="card"><h3>Classes that day</h3><div class="meetrow">${meets.map(id => `<button class="meet" data-act="class" data-id="${h(id)}"><i class="cdot" style="--c:${h(clsColor(id))}"></i>${h(C.cls(id).short)}<small>Rm ${h(C.cls(id).room)}</small></button>`).join('')}</div></section>` : ''}
      <section class="card"><h3>Due ${h(rel.toLowerCase() === 'tomorrow' ? 'tomorrow' : C.fmtDate(d))}<span class="sp"></span><button class="btn sm ghost" data-act="new" data-due="${d}">Add</button></h3>
        ${due.length ? `<div class="list">${due.map(t => taskRow(t)).join('')}</div>` : '<div class="empty">Nothing due that day.</div>'}</section>
      ${nsd ? `<section class="card"><h3>That night · due ${h(C.fmtDate(nsd))}${letterOf(nsd) ? ' (' + letterOf(nsd) + ')' : ''}</h3>${night.length ? `<div class="list">${night.map(t => taskRow(t)).join('')}</div>` : '<div class="empty">Nothing due the next school day yet.</div>'}</section>` : ''}
      ${evs.length ? `<section class="card"><h3>Commitments</h3>${evs.map(e => `<div class="evrow"><b>${e.s != null ? C.fmtTime(e.s) : ''}</b><span>${h(e.title)}</span></div>`).join('')}</section>` : ''}
    </div>
  </div>`;
}

// ---------- Week: a timetable of classes for the next 5 school days (or a calendar week)
function weekDays() {
  if (ui.weekMode === 'cal') { if (!ui.week) ui.week = mondayOf(TODAY()); return [0, 1, 2, 3, 4].map(i => C.addDays(ui.week, i)); }
  let d = ui.rollStart || TODAY(); if (!C.isSchool(d)) d = C.nextSchoolDay(d) || d;
  const out = []; for (let i = 0; i < 5 && d; i++) { out.push(d); d = stepSchoolDay(d, 1); } return out;
}
function vWeekTT() {
  const td = TODAY(), days = weekDays(), mode = ui.weekMode === 'cal' ? 'cal' : 'roll';
  const nn = C.nowNext(NOW()), m = C.mins(NOW());
  const head = d => { const info = C.dayInfo(d), L = info.letter, n = C.diffDays(td, d); const top = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : C.DOWL[C.dow(d)];
    return `<button class="tth ${d === td ? 'is-today' : ''}" data-act="day-open" data-d="${d}" title="Open ${h(C.fmtDate(d, true))}"><span class="stamp ${info.type === 'exam' ? 'exam' : L ? '' : 'off'}">${L || (info.type === 'exam' ? 'X' : '·')}</span><span class="tthl"><b>${h(top)}</b><small>${h(C.MON[C.parse(d).getMonth()] + ' ' + C.parse(d).getDate())}${info.er ? ' · out 12:25' : ''}</small></span></button>`; };
  const cells = [];
  cells.push(`<div class="ttc corner" style="grid-column:1;grid-row:1"></div>`);
  SCHOOL.REGULAR.forEach(([a, z], r) => cells.push(`<div class="ttc tlab" style="grid-column:1;grid-row:${r + 2}"><b>${C.fmtTime(a)}</b><small>Block ${r + 1}</small></div>`));
  cells.push(`<div class="ttc tlab" style="grid-column:1;grid-row:8"><b>Due</b></div>`);
  days.forEach((d, ci) => {
    const col = ci + 2, info = C.dayInfo(d);
    cells.push(`<div style="grid-column:${col};grid-row:1">${head(d)}</div>`);
    if (info.type !== 'school') cells.push(`<div class="ttc off" style="grid-column:${col};grid-row:2 / span 6"><b>${h(info.labels[0] || 'No school')}</b>${info.type === 'exam' ? '<small>No rotation</small>' : ''}</div>`);
    else C.blocksFor(d).forEach((b, r) => {
      const cur = d === td && nn.state === 'in' && nn.cur.block === b, past = d === td && m >= b.end;
      const lunch = b.lunch ? `<small class="ln">Lunch ${C.fmtTime(b.lunch[0])}</small>` : '';
      const tm = info.er ? `<small>${C.fmtTime(b.start)}</small>` : '';
      if (!b.classId) cells.push(`<div class="ttc free ${past ? 'past' : ''} ${cur ? 'cur' : ''}" style="grid-column:${col};grid-row:${r + 2}"><span>Free · P${b.period}</span>${tm}${lunch}</div>`);
      else { const c = C.cls(b.classId), dueN = openTasks().filter(t => t.classId === b.classId && t.due === d).length;
        cells.push(`<button class="ttc cls ${past ? 'past' : ''} ${cur ? 'cur' : ''}" style="grid-column:${col};grid-row:${r + 2};--c:${h(c.color)}" data-act="class" data-id="${h(c.id)}"><span class="cn"><i class="cdot"></i>${h(c.short)}${dueN ? `<em>${dueN} due</em>` : ''}</span><small>Rm ${h(c.room)} · P${b.period}</small>${tm}${lunch}</button>`); }
    });
    const due = tasks().filter(t => t.due === d).sort((a, b) => a.done - b.done || byDue(a, b));
    cells.push(`<div class="ttc dues" style="grid-column:${col};grid-row:8">${due.slice(0, 4).map(t => `<button class="wtask ${t.done ? 'done' : ''}" style="--c:${h(clsColor(t.classId))}" data-act="edit" data-id="${h(t.id)}"><i></i><span>${h(t.title)}</span></button>`).join('')}${due.length > 4 ? `<button class="more" data-act="day-open" data-d="${d}">+${due.length - 4} more</button>` : ''}${!due.length ? '<span class="muted">Nothing</span>' : ''}<button class="addq" data-act="new" data-due="${d}" aria-label="Add task due ${h(C.fmtDate(d))}">${I('plus')}</button></div>`);
  });
  const first = days[0], last = days[days.length - 1];
  const wkendTasks = mode === 'cal' ? tasks().filter(t => !t.done && (t.due === C.addDays(ui.week, 5) || t.due === C.addDays(ui.week, 6))) : [];
  return `<div class="wkhd"><h1>${mode === 'roll' ? (first === td ? 'This week ahead' : `From ${h(C.fmtDate(first))}`) : `Week of ${h(C.fmtDate(ui.week))}`}</h1><span class="sp"></span>
    <div class="seg" role="group" aria-label="Week view"><button data-act="wk-mode" data-v="roll" aria-pressed="${mode === 'roll'}">Next 5 school days</button><button data-act="wk-mode" data-v="cal" aria-pressed="${mode === 'cal'}">Mon to Fri</button></div>
    <div class="daynav"><button class="iconbtn" data-act="wk2" data-n="-1" aria-label="Earlier">${I('left')}</button><button class="btn sm" data-act="wk2" data-n="0">Today</button><button class="iconbtn" data-act="wk2" data-n="1" aria-label="Later">${I('right')}</button></div></div>
  <p class="wksub muted">${h(C.fmtDate(first))} to ${h(C.fmtDate(last))} · ${days.map(d => letterOf(d) || '').filter(Boolean).join(' ') || 'no rotation days'} · ${tasks().filter(t => !t.done && t.due >= first && t.due <= last).length} due</p>
  <div class="ttwrap"><div class="tt" style="--n:${days.length}">${cells.join('')}</div></div>
  ${wkendTasks.length ? `<p class="muted" style="margin-top:10px">Weekend: ${wkendTasks.map(t => h(t.title)).join(', ')}</p>` : ''}`;
}

// ---------- snapshot for the separate widget app (Mac app only, needs full access)
const SNAP_DIR = '~/.ghs-planner', SNAP_FILE = SNAP_DIR + '/widget.json';
let _snapT = 0;
function scheduleSnapshot() { clearTimeout(_snapT); _snapT = setTimeout(writeSnapshot, 1500); }
async function writeSnapshot() {
  const D = ui.desktop; if (!D || !D.fs || !st().prefs.widgetShare || ui.perms?.['full-access'] !== 'granted') return;
  const u = uiP(), from = C.addDays(TODAY(), -14);
  const data = { v: 1, updatedAt: Date.now(), tasks: openTasks().filter(t => t.due && t.due >= from).map(t => ({ title: t.title, classId: t.classId, due: t.due, dueTime: t.dueTime || null, type: t.type, est: C.remaining(t), priority: t.priority || 1 })),
    done: tasks().filter(t => t.done && t.doneAt && t.doneAt > Date.now() - 864e5 * 2).map(t => ({ title: t.title, classId: t.classId, due: t.due })),
    classes: st().prefs.classes || {}, quarters: st().prefs.quarters || null, hideLunchS2: st().prefs.hideLunchS2, kickoff: st().prefs.kickoff,
    events: events().filter(e => !e.taskId).map(e => ({ title: e.title, rule: e.rule, start: e.start, end: e.end, from: e.from, until: e.until, schoolOnly: e.schoolOnly })),
    look: { accent: u.accent, h24: u.h24, theme: st().prefs.theme, font: u.font } };
  try { await D.fs.mkdir(SNAP_DIR, { recursive: true }); await D.fs.writeFile(SNAP_FILE, JSON.stringify(data), 'utf8'); ui.snapAt = Date.now(); } catch (e) { ui.snapErr = (e.message || '').split(':')[0]; }
}
async function enableWidgetShare(on) {
  const D = ui.desktop; if (!D || !D.permissions) { toast('Open the installed Mac app to share with the widget'); return; }
  if (on) { try { ui.perms = await D.permissions.request(['full-access']); } catch (e) {} if (ui.perms?.['full-access'] !== 'granted') { toast('Full access is needed to share homework with the widget'); render(); return; } }
  Store.setPrefs({ widgetShare: on }, true, true); if (on) await writeSnapshot(); else try { await D.fs.rm(SNAP_FILE, { force: true }); } catch (e) {}
  render(); toast(on ? 'Sharing homework with the widget' : 'Stopped sharing with the widget');
}
(() => { const _c = Store.cache.bind(Store); Store.cache = function () { _c(); scheduleSnapshot(); }; setInterval(writeSnapshot, 5 * 60000); })();
