/* ============================================================
   GHS PLANNER: UI PART 2 (Tasks, Tests, Focus + time blocking,
   Stats, Settings, events, Mac app, input handling, boot)
   ============================================================ */

// ---------- TASKS
function vTasks() {
  const f = ui.tf;
  return `<div class="wkhd"><h1>Tasks</h1><span class="sp"></span><button class="btn pri" data-act="new">New task</button></div>
  <div class="tbar"><label class="sr" for="tq">Search tasks</label><input class="input" id="tq" type="search" placeholder="Search tasks" value="${h(f.q)}">
    <div class="seg" role="group" aria-label="Status">${[['open', 'Open'], ['done', 'Done'], ['all', 'All']].map(([k, l]) => `<button data-act="tf-status" data-v="${k}" aria-pressed="${f.status === k}">${l}</button>`).join('')}</div>
    <select class="input" id="ttype" aria-label="Type" style="max-width:150px"><option value="">All types</option>${Object.entries(C.TYPES).map(([k, v]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
    <span class="sp"></span>${f.status !== 'open' ? `<button class="btn sm ghost danger" data-act="clear-done">Clear completed</button>` : ''}</div>
  <div class="filters"><button class="fchip" data-act="tf-cls" data-v="" aria-pressed="${!f.cls}">All classes</button>${C.allClasses().filter(c => tasks().some(t => t.classId === c.id) || Object.values(SCHOOL.GRID[C.quarterOf(TODAY()) || 2]).flat().includes(c.id)).map(c => `<button class="fchip" style="--c:${h(c.color)}" data-act="tf-cls" data-v="${h(c.id)}" aria-pressed="${f.cls === c.id}"><i></i>${h(c.short)} <span class="muted">${openTasks().filter(t => t.classId === c.id).length || ''}</span></button>`).join('')}</div>
  <div id="tlist">${tasksList()}</div>`;
}
function tasksList() {
  const f = ui.tf, q = f.q.toLowerCase(), td = TODAY();
  let l = tasks().filter(t => (f.status === 'all' || (f.status === 'done') === !!t.done) && (!f.cls || t.classId === f.cls) && (!f.type || t.type === f.type) && (!q || (t.title + ' ' + (t.notes || '') + ' ' + (C.cls(t.classId)?.name || '')).toLowerCase().includes(q)));
  if (!l.length) return tasks().length ? `<div class="empty"><b>No matches</b>Try another filter.</div>` : `<div class="card empty"><b>No tasks yet</b>Type into the bar at the top, for example <kbd>gov reading ch 4 next class</kbd>, and press Enter. The planner figures out the class, the due date from the letter-day rotation, and a time estimate.</div>`;
  if (f.status === 'done') { l.sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)); return `<div class="card list">${l.map(t => taskRow(t)).join('')}</div>`; }
  l.sort(byDue);
  const nsd = C.nextSchoolDay(td), wkEnd = C.addDays(td, 7);
  const groups = [['Overdue', t => !t.done && t.due && t.due < td, 'over'], ['Due today', t => t.due === td], [`Next school day${nsd ? ' · ' + C.fmtDate(nsd) + (letterOf(nsd) ? ' (' + letterOf(nsd) + ')' : '') : ''}`, t => t.due === nsd && nsd !== td], ['This week', t => t.due > (nsd || td) && t.due <= wkEnd], ['Later', t => t.due > wkEnd], ['No date', t => !t.due], ['Done', t => t.done && t.due && t.due < td]];
  const used = new Set();
  return groups.map(([name, fn, cls]) => { const g = l.filter(t => !used.has(t.id) && fn(t)); g.forEach(t => used.add(t.id)); if (!g.length) return ''; const mins = g.filter(t => !t.done).reduce((a, t) => a + C.remaining(t), 0); return `<section class="group ${cls || ''}"><h3>${h(name)}<span class="chip">${g.length}</span>${mins ? `<span class="muted" style="font-weight:600">${C.fmtDur(mins)}</span>` : ''}</h3><div class="card list" style="padding:4px 12px">${g.map(t => taskRow(t)).join('')}</div></section>`; }).join('') + (l.filter(t => !used.has(t.id)).length ? `<section class="group"><h3>Other</h3><div class="card list">${l.filter(t => !used.has(t.id)).map(t => taskRow(t)).join('')}</div></section>` : '');
}
after.tasks = () => {
  const q = $('#tq'); let tm; q && q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { ui.tf.q = q.value; $('#tlist').innerHTML = tasksList(); }, 120); });
  const ty = $('#ttype'); ty && ty.addEventListener('change', () => { ui.tf.type = ty.value || null; render(); });
};

// ---------- TESTS
function studyPlan(t) {
  const td = TODAY(), n = t.type === 'test' ? 3 : 1, per = Math.max(15, Math.round(C.remaining(t) / n / 5) * 5);
  const days = []; let d = t.due;
  for (let i = 0; i < 20 && days.length < n; i++) { d = C.addDays(d, -1); if (d < td) break; days.unshift(d); }
  return days.map(dd => ({ date: dd, mins: per }));
}
function vTests() {
  const td = TODAY();
  const ms = SCHOOL.MILESTONES.filter(m => m.date >= td).sort((a, b) => a.date.localeCompare(b.date));
  const mine = openTasks().filter(t => C.isAssessment(t) && t.due >= td).sort(byDue);
  const past = tasks().filter(t => C.isAssessment(t) && (t.done || t.due < td)).sort((a, b) => b.due.localeCompare(a.due)).slice(0, 8);
  return `<div class="wkhd"><h1>Tests and exams</h1><span class="sp"></span><button class="btn pri" data-act="new-test">Add test or quiz</button></div>
  <section class="card" style="margin-bottom:16px"><h3>Big dates<span class="sp"></span><span class="muted" style="font-weight:500">AP dates from College Board, exam days from GHS</span></h3>
    <div class="cdl two">${ms.map(m => cdCard(m.title, m.date, m.classId ? clsColor(m.classId) : 'var(--info)', `${C.fmtTime(C.toMin(m.time))} · ${schoolDaysUntil(m.date)} school days`)).join('')}</div></section>
  <section class="card"><h3>Your tests and quizzes</h3>
  ${mine.length ? mine.map(t => { const plan = studyPlan(t), kids = tasks().filter(k => k.parentId === t.id); const n = C.diffDays(td, t.due);
    return `<div class="task" style="align-items:center"><span class="tn"><b>${n}</b><small>${n === 1 ? 'day' : 'days'}</small></span><div class="bd" data-act="edit" data-id="${h(t.id)}" role="button" tabindex="0"><div class="tt">${h(t.title)}</div><div class="mt">${clsChip(t.classId)}<span>${h(dueLabel(t))}</span><span>· ${h(C.TYPES[t.type].label)}</span><span>· ${C.fmtDur(C.remaining(t))} study</span></div>
      <div class="mt">${kids.length ? `<span class="chip ok">${kids.filter(k => k.done).length}/${kids.length} study sessions done</span>` : plan.length ? `<span>Suggested:</span>${plan.map(p => `<span class="chip">${h(C.fmtDate(p.date))} · ${p.mins}m</span>`).join('')}` : '<span class="chip warn">No time left to spread study</span>'}</div></div>
      ${!kids.length && plan.length ? `<button class="btn sm" data-act="add-study" data-id="${h(t.id)}">Add sessions</button>` : ''}</div>`; }).join('') : `<div class="empty"><b>No upcoming tests</b>Add one with the button above or type <kbd>physics test fri</kbd> in the quick-add bar. Each test gets a suggested study plan spread across the nights before it.</div>`}
  </section>
  ${past.length ? `<section class="card" style="margin-top:16px"><h3>Recent</h3><div class="list">${past.map(t => taskRow(t)).join('')}</div></section>` : ''}`;
}

// ---------- FOCUS + TIME BLOCKING
const TKEY = 'ghs-timer';
function timer() { if (!ui.timer) { try { ui.timer = JSON.parse(localStorage.getItem(TKEY)); } catch (e) {} if (!ui.timer) ui.timer = { mode: 'work', running: false, left: st().prefs.pomo.work * 60000, total: st().prefs.pomo.work * 60000, taskId: null, endAt: 0, count: 0 }; } return ui.timer; }
function saveTimer() { try { localStorage.setItem(TKEY, JSON.stringify(ui.timer)); } catch (e) {} }
function timerLeft() { const T = timer(); return T.running ? Math.max(0, T.endAt - Date.now()) : T.left; }
function studyWindow(d) { const w = (st().prefs.study || {})[C.dow(d)]; if (!w || !w.start || !w.end) return null; const a = C.toMin(w.start), b = C.toMin(w.end); return b > a ? [a, b] : null; }
function planBlocks(d) { return events().filter(e => e.taskId && e.rule && e.rule.type === 'once' && e.rule.date === d).map(e => Object.assign({}, e, { s: C.toMin(e.start), e: C.toMin(e.end) })).sort((a, b) => a.s - b.s); }
function busyFor(d) {
  const b = C.eventsOn(d, events()).filter(e => !e.taskId && e.s != null).map(e => [e.s, e.e ?? e.s + 60, e.title]);
  if (C.dayInfo(d).type === 'school' || C.dayInfo(d).type === 'exam') { const segs = C.segmentsFor(d); b.push([segs.length ? segs[0].start : 475, segs.length ? segs[segs.length - 1].end : 865, 'School']); }
  return b;
}
function vFocus() {
  const T = timer(), td = TODAY(); if (!ui.planDate) { const w = studyWindow(td); ui.planDate = (!w || C.mins(NOW()) < w[1]) ? td : C.addDays(td, 1); }
  const d = ui.planDate, left = timerLeft(), task = T.taskId && st().tasks[T.taskId];
  const R = 120, circ = 2 * Math.PI * R, frac = T.total ? left / T.total : 0;
  const today = Object.values(st().focus).reduce((a, f) => a + ((f.byDay || {})[td] || 0), 0);
  const choices = openTasks().sort(byDue).slice(0, 40);
  const win = studyWindow(d), range = win ? [Math.min(win[0], 15 * 60), Math.max(win[1], win[0] + 120)] : [15 * 60, 23 * 60];
  const PX = 1.15, H = (range[1] - range[0]) * PX;
  const busy = busyFor(d).filter(([a, b]) => b > range[0] && a < range[1]);
  const blocks = planBlocks(d);
  const planned = {}; events().filter(e => e.taskId && e.rule?.date >= td).forEach(e => planned[e.taskId] = (planned[e.taskId] || 0) + (C.toMin(e.end) - C.toMin(e.start)));
  const uns = openTasks().filter(t => t.due && t.due >= d && C.diffDays(d, t.due) <= 7 || isOver(t)).filter(t => C.remaining(t) - (planned[t.id] || 0) > 5).sort(byDue);
  const y = m => ((m - range[0]) * PX).toFixed(1);
  const hours = []; for (let m = Math.ceil(range[0] / 60) * 60; m < range[1]; m += 60) hours.push(m);
  const nowLine = d === td ? C.mins(NOW()) : null;
  return `<div class="wkhd"><h1>Focus</h1></div>
  <div class="focus">
    <section class="card"><h3>Timer <span class="sp"></span><span class="muted" style="font-weight:600">${C.fmtDur(today)} focused today</span></h3>
      <div class="rowx" style="justify-content:center"><div class="seg" role="group" aria-label="Preset">${[[25, 5], [50, 10], [15, 3]].map(([w, b]) => `<button data-act="preset" data-w="${w}" data-b="${b}" aria-pressed="${st().prefs.pomo.work === w}">${w}/${b}</button>`).join('')}</div></div>
      <div class="ring" role="timer" aria-live="off"><svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="${R}" stroke="var(--panel2)" stroke-width="12" fill="none"/><circle id="ringfg" cx="130" cy="130" r="${R}" stroke="${T.mode === 'work' ? (task ? h(clsColor(task.classId)) : 'var(--brand)') : 'var(--ok)'}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - frac)).toFixed(1)}"/></svg>
        <div class="ctr"><div><div class="tmr" id="tmr">${fmtClock(left)}</div><div class="md">${T.mode === 'work' ? 'Focus' : 'Break'} · session ${T.count + 1}</div></div></div></div>
      <label class="field"><span>Working on</span><select class="input" id="tsel"><option value="">No specific task</option>${choices.map(t => `<option value="${h(t.id)}" ${T.taskId === t.id ? 'selected' : ''}>${h((C.cls(t.classId)?.short ? C.cls(t.classId).short + ': ' : '') + t.title)} (${C.fmtDur(C.remaining(t))})</option>`).join('')}</select></label>
      <div class="rowx" style="justify-content:center;margin-top:12px">${T.running ? `<button class="btn pri" data-act="t-pause">Pause</button>` : `<button class="btn pri" data-act="t-start">${left < T.total ? 'Resume' : 'Start'}</button>`}<button class="btn" data-act="t-reset">Reset</button>${T.mode === 'work' ? `<button class="btn ghost" data-act="t-skip">Skip to break</button>` : `<button class="btn ghost" data-act="t-skip">Skip break</button>`}${task ? `<button class="btn ghost" data-act="toggle" data-id="${h(task.id)}">Done</button>` : ''}</div>
    </section>
    <section class="card"><h3>Plan · ${h(C.fmtDate(d, true))}<span class="sp"></span><button class="iconbtn" data-act="plan-d" data-n="-1" aria-label="Previous day" style="min-height:36px;min-width:36px">${I('left')}</button><button class="iconbtn" data-act="plan-d" data-n="1" aria-label="Next day" style="min-height:36px;min-width:36px">${I('right')}</button></h3>
      ${win ? '' : `<div class="alert warn" style="margin-bottom:10px"><i></i><span>Set your ${C.DOWL[C.dow(d)]} study hours so auto-plan knows when you're free.</span></div><div class="rowx" style="margin-bottom:12px"><input class="input" type="time" id="sw-s" value="15:30" style="max-width:130px" aria-label="Start"><span>to</span><input class="input" type="time" id="sw-e" value="22:00" style="max-width:130px" aria-label="End"><button class="btn sm" data-act="sw-one">Save for ${C.DOW[C.dow(d)]}</button><button class="btn sm" data-act="sw-all">Save for all weekdays</button></div>`}
      <div class="rowx" style="margin-bottom:10px"><button class="btn sm pri" data-act="plan-auto" ${win ? '' : 'disabled'}>Auto-plan</button><button class="btn sm" data-act="plan-clear" ${blocks.length ? '' : 'disabled'}>Clear plan</button><span class="muted" style="font-size:12.5px">${ui.pick ? 'Now click a time on the plan to place it' : 'Drag a task onto the plan, or tap it then tap a time'}</span></div>
      <div class="grid2" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)">
        <div class="plan ${ui.pick ? 'armed' : ''}" id="plan" style="height:${H.toFixed(0)}px" data-r0="${range[0]}" data-px="${PX}">
          ${hours.map(m => `<div class="hr" style="top:${y(m)}px">${C.fmtTime(m)}</div>`).join('')}
          ${win ? `<div style="position:absolute;left:44px;right:0;top:${y(win[0])}px;height:${((win[1] - win[0]) * PX).toFixed(1)}px;background:var(--ok-soft);opacity:.5"></div>` : ''}
          ${busy.map(([a, b, t]) => `<div class="slot busy" style="top:${y(Math.max(a, range[0]))}px;height:${((Math.min(b, range[1]) - Math.max(a, range[0])) * PX - 2).toFixed(1)}px"><b>${h(t)}</b></div>`).join('')}
          ${blocks.map(e => { const t = st().tasks[e.taskId]; return `<div class="slot" style="--c:${h(clsColor(t?.classId))};top:${y(e.s)}px;height:${Math.max(18, (e.e - e.s) * PX - 2).toFixed(1)}px"><span><b>${h(t ? t.title : e.title)}</b> <span class="muted">${C.fmtTime(e.s)}-${C.fmtTime(e.e)}</span></span>${t ? `<button data-act="focus-task" data-id="${h(t.id)}" aria-label="Focus on ${h(t.title)}">${I('play')}</button>` : ''}<button data-act="plan-del" data-id="${h(e.id)}" aria-label="Remove block">${I('x')}</button></div>`; }).join('')}
          ${nowLine && nowLine > range[0] && nowLine < range[1] ? `<div style="position:absolute;left:44px;right:0;top:${y(nowLine)}px;border-top:2px solid var(--brand)"></div>` : ''}
          <div class="drop" id="drop"></div>
        </div>
        <div class="uns"><div class="muted" style="font-size:12px;font-weight:700;margin-bottom:4px">Unscheduled · due within a week</div>${uns.length ? `<div class="list">${uns.map(t => `<div class="${ui.pick === t.id ? 'pick' : ''}" data-act="pick" data-id="${h(t.id)}">${taskRow(Object.assign({}, t, { est: C.remaining(t) - (planned[t.id] || 0) + (t.spent || 0) }), { drag: true, noEdit: true })}</div>`).join('')}</div>` : '<div class="empty"><b>All planned</b>Nothing due this week is left unscheduled.</div>'}</div>
      </div>
    </section>
  </div>`;
}
const fmtClock = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${C.pad(s % 60)}`; };
after.focus = () => {
  const sel = $('#tsel'); sel && sel.addEventListener('change', () => { timer().taskId = sel.value || null; saveTimer(); render(); });
  const plan = $('#plan'); if (!plan) return;
  const minAt = ev => { const r = plan.getBoundingClientRect(); const m = +plan.dataset.r0 + (ev.clientY - r.top) / (ui.zoom || 1) / +plan.dataset.px; return Math.round(m / 5) * 5; };
  plan.addEventListener('dragover', ev => { ev.preventDefault(); const dp = $('#drop'); const m = minAt(ev); dp.style.display = 'block'; dp.style.top = ((m - plan.dataset.r0) * plan.dataset.px) + 'px'; dp.style.height = (30 * plan.dataset.px) + 'px'; });
  plan.addEventListener('dragleave', () => { $('#drop').style.display = 'none'; });
  plan.addEventListener('drop', ev => { ev.preventDefault(); $('#drop').style.display = 'none'; const id = ev.dataTransfer.getData('text/plain'); if (id) placeBlock(id, minAt(ev)); });
  plan.addEventListener('click', ev => { if (!ui.pick || ev.target.closest('button')) return; placeBlock(ui.pick, minAt(ev)); ui.pick = null; render(); });
  $$('[data-drag]').forEach(el => el.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/plain', el.dataset.drag); ev.dataTransfer.effectAllowed = 'copy'; }));
};
function placeBlock(taskId, start) {
  const t = st().tasks[taskId]; if (!t) return; const d = ui.planDate;
  const planned = events().filter(e => e.taskId === taskId && e.rule?.date >= TODAY()).reduce((a, e) => a + C.toMin(e.end) - C.toMin(e.start), 0);
  const len = Math.max(15, Math.min(60, C.remaining(t) - planned || 30));
  Store.putEvent({ id: uid(), title: t.title, taskId, cat: 'Study', rule: { type: 'once', date: d }, start: C.fmtTime24(start), end: C.fmtTime24(start + len) });
  toast(`Planned ${t.title} at ${C.fmtTime(start)}`);
}
function autoPlan() {
  const d = ui.planDate, win = studyWindow(d); if (!win) return;
  const td = TODAY(); let w0 = win[0]; if (d === td) w0 = Math.max(w0, Math.ceil((C.mins(NOW()) + 5) / 5) * 5);
  const busy = busyFor(d).map(([a, b]) => [a, b]).concat(planBlocks(d).map(e => [e.s, e.e]));
  const planned = {}; events().filter(e => e.taskId && e.rule?.date >= td).forEach(e => planned[e.taskId] = (planned[e.taskId] || 0) + (C.toMin(e.end) - C.toMin(e.start)));
  const list = openTasks().filter(t => t.due && (t.due > d || t.due < td) && C.diffDays(d, t.due) <= 7).sort(byDue).map(t => ({ id: t.id, need: C.remaining(t) - (planned[t.id] || 0) })).filter(x => x.need > 5);
  const plan = C.autoPlan(list, [w0, win[1]], busy);
  plan.forEach(p => { const t = st().tasks[p.taskId]; Store.putEvent({ id: uid(), title: t.title, taskId: p.taskId, cat: 'Study', rule: { type: 'once', date: d }, start: C.fmtTime24(p.start), end: C.fmtTime24(p.end) }); });
  toast(plan.length ? `Planned ${plan.length} block${plan.length > 1 ? 's' : ''} · ${C.fmtDur(plan.reduce((a, p) => a + p.end - p.start, 0))}` : 'No room left in your study window');
}
function timerTick() {
  const T = timer(); if (!T.running) return;
  const left = timerLeft();
  const el = $('#tmr'); if (el) { el.textContent = fmtClock(left); const fg = $('#ringfg'); if (fg) { const circ = 2 * Math.PI * 120; fg.setAttribute('stroke-dashoffset', (circ * (1 - left / T.total)).toFixed(1)); } }
  if (left <= 0) timerDone();
}
function timerDone() {
  const T = timer(), p = st().prefs.pomo;
  if (T.mode === 'work') {
    const mins = Math.round(T.total / 60000); const t = T.taskId && st().tasks[T.taskId];
    if (t) { t.spent = (t.spent || 0) + mins; Store.putTask(t); }
    Store.logFocus(T.taskId, t ? t.classId : null, mins);
    T.count++; T.mode = 'break'; T.total = T.left = p.brk * 60000; T.running = false;
    notify(`Focus session done (${mins}m)${t ? ': ' + t.title : ''}. Take ${p.brk} minutes.`); Buddy.on('focusDone', mins); toast(`Logged ${mins}m${t ? ' to ' + t.title : ''}`);
  } else { T.mode = 'work'; T.total = T.left = p.work * 60000; T.running = false; notify('Break over. Ready for the next session.'); }
  saveTimer(); render();
}

// ---------- STATS
function vStats() {
  const td = TODAY(), all = tasks(), open = openTasks();
  const wk0 = C.addDays(td, -C.dow(td));
  const doneWeek = all.filter(t => t.done && t.doneAt && C.ymd(new Date(t.doneAt)) >= wk0).length;
  const doneDays = new Set(all.filter(t => t.done && t.doneAt).map(t => C.ymd(new Date(t.doneAt))));
  let streak = 0, d = doneDays.has(td) ? td : C.addDays(td, -1); while (doneDays.has(d)) { streak++; d = C.addDays(d, -1); }
  const graded = all.filter(t => t.done && t.doneAt && t.due); const onTime = graded.length ? Math.round(graded.filter(t => C.ymd(new Date(t.doneAt)) <= t.due).length / graded.length * 100) : null;
  const next7 = open.filter(t => t.due && t.due >= td && C.diffDays(td, t.due) <= 7);
  const focusWeek = Object.values(st().focus).reduce((a, f) => a + Object.entries(f.byDay || {}).filter(([k]) => k >= wk0).reduce((x, [, v]) => x + v, 0), 0);
  // forecast
  const fc = []; let x = td; for (let i = 0; i < 14 && x; i++) { x = C.nextSchoolDay(x, true); if (!x) break; fc.push(x); x = C.addDays(x, 1); }
  const fv = fc.map(dd => open.filter(t => t.due === dd).reduce((a, t) => a + C.remaining(t), 0)); const fmax = Math.max(60, ...fv);
  // heatmap
  const load = {}; all.forEach(t => { if (t.due) load[t.due] = (load[t.due] || 0) + (t.est || 30); });
  const hv = v => !v ? '' : v > 180 ? 'var(--bad)' : v > 90 ? 'var(--warn)' : v > 45 ? 'color-mix(in srgb,var(--ok) 80%,var(--panel))' : 'color-mix(in srgb,var(--ok) 45%,var(--panel))';
  const cols = []; let wk = C.addDays(SCHOOL.FIRST_DAY, -C.dow(SCHOOL.FIRST_DAY) + 1);
  while (wk <= SCHOOL.LAST_DAY) { const days = [0, 1, 2, 3, 4].map(i => C.addDays(wk, i)); const ml = C.parse(days[0]).getDate() <= 7 ? C.MON[C.parse(days[0]).getMonth()] : ''; cols.push(`<div class="col"><div class="ml">${ml}</div>${days.map(dd => { const inf = C.dayInfo(dd); const sch = C.isSchool(dd); const v = load[dd] || 0; return `<div class="cell ${dd < SCHOOL.FIRST_DAY || dd > SCHOOL.LAST_DAY ? 'x' : sch ? '' : 'cl'}" style="${hv(v) ? 'background:' + hv(v) + ';' : ''}${dd === td ? 'outline:2px solid var(--brand);' : ''}" title="${h(C.fmtDate(dd))}${inf.letter ? ' · ' + inf.letter : ''}${v ? ' · ' + C.fmtDur(v) : ''}"></div>`; }).join('')}</div>`); wk = C.addDays(wk, 7); }
  // per class
  const byClsFocus = {}; Object.values(st().focus).forEach(f => Object.entries(f.byClass || {}).forEach(([k, v]) => byClsFocus[k] = (byClsFocus[k] || 0) + v));
  const spent = {}; all.forEach(t => { if (t.classId) spent[t.classId] = (spent[t.classId] || 0) + (t.spent || 0); });
  const doneBy = {}; all.filter(t => t.done).forEach(t => { if (t.classId) doneBy[t.classId] = (doneBy[t.classId] || 0) + 1; });
  const cl = C.allClasses().filter(c => spent[c.id] || doneBy[c.id] || open.some(t => t.classId === c.id));
  const smax = Math.max(30, ...cl.map(c => spent[c.id] || 0)), dmax = Math.max(1, ...cl.map(c => doneBy[c.id] || 0));
  return `<div class="wkhd"><h1>Stats</h1></div>
  <div class="kpis">
    <div class="card kpi"><div class="n">${open.length}</div><div class="l">Open tasks · ${C.fmtDur(open.reduce((a, t) => a + C.remaining(t), 0))}</div></div>
    <div class="card kpi"><div class="n">${next7.length}</div><div class="l">Due next 7 days · ${C.fmtDur(next7.reduce((a, t) => a + C.remaining(t), 0))}</div></div>
    <div class="card kpi"><div class="n">${doneWeek}</div><div class="l">Completed this week</div></div>
    <div class="card kpi"><div class="n">${streak}<small class="muted" style="font-size:14px"> day${streak === 1 ? '' : 's'}</small></div><div class="l">Completion streak</div></div>
    <div class="card kpi"><div class="n">${onTime == null ? '–' : onTime + '%'}</div><div class="l">On time</div></div>
    <div class="card kpi"><div class="n">${C.fmtDur(focusWeek)}</div><div class="l">Focused this week</div></div>
  </div>
  <div class="setgrid">
    <section class="card"><h3>Next 14 school days · work due</h3><div class="hbars">${fc.map((dd, i) => `<div class="hb fc" style="--c:${fv[i] > 180 ? 'var(--bad)' : fv[i] > 90 ? 'var(--warn)' : 'var(--ok)'}"><span class="fd"><b>${h(C.DOW[C.dow(dd)] + ' ' + C.MON[C.parse(dd).getMonth()] + ' ' + C.parse(dd).getDate())}</b><small>${letterOf(dd) ? 'Day ' + letterOf(dd) : h(C.dayInfo(dd).labels[0] || '')}</small></span><div class="bar"><i style="width:${(fv[i] / fmax * 100).toFixed(1)}%"></i></div><span class="v">${fv[i] ? C.fmtDur(fv[i]) : '–'}</span></div>`).join('')}</div></section>
    <section class="card"><h3>Time spent by class</h3>${cl.length ? `<div class="hbars">${cl.map(c => `<div class="hb" style="--c:${h(c.color)}"><span>${h(c.short)}</span><div class="bar"><i style="width:${((spent[c.id] || 0) / smax * 100).toFixed(1)}%"></i></div><span class="v">${C.fmtDur(spent[c.id] || 0)}</span></div>`).join('')}</div><h3 style="margin-top:16px">Completed by class</h3><div class="hbars">${cl.map(c => `<div class="hb" style="--c:${h(c.color)}"><span>${h(c.short)}</span><div class="bar"><i style="width:${((doneBy[c.id] || 0) / dmax * 100).toFixed(1)}%"></i></div><span class="v">${doneBy[c.id] || 0}</span></div>`).join('')}</div>` : '<div class="empty"><b>No data yet</b>Complete tasks and run focus sessions to fill this in.</div>'}</section>
  </div>
  <section class="card" style="margin-top:16px"><h3>School-year workload · each square is a school day, colored by work due</h3><div class="heat">${cols.join('')}</div>
  <div class="legend"><span>Less</span>${['color-mix(in srgb,var(--ok) 45%,var(--panel))', 'color-mix(in srgb,var(--ok) 80%,var(--panel))', 'var(--warn)', 'var(--bad)'].map(c => `<i style="width:12px;height:12px;border-radius:3px;background:${c};display:inline-block"></i>`).join('')}<span>More (3h+)</span></div></section>`;
}

const showHelp = () => openModal(`<div class="dh"><h2 id="modal-t">Keyboard shortcuts</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div><div class="mb">${helpHtml()}</div>`);
const helpHtml = () => `<div class="help">${[['/ or N', 'Quick add'], ['1-8', 'Switch view'], ['T', 'Jump to today'], ['← →', 'Previous / next day, week or month'], ['Shift+Enter', 'Quick add with Claude'], ['Esc', 'Close or clear'], ['⌘/Ctrl+Enter', 'Save task'], ['?', 'This list']].map(([k, v]) => `<div><span>${v}</span><kbd>${k}</kbd></div>`).join('')}</div>`;
after.prefs = () => {
  refreshAppearanceUI();
  $$('[data-sw]').forEach(i => i.addEventListener('change', () => { const s = JSON.parse(JSON.stringify(st().prefs.study || {})); const d = i.dataset.sw; s[d] = Object.assign(s[d] || {}, { [i.dataset.k]: i.value }); Store.setPrefs({ study: s }, false, true); }));
  $$('[data-cls]').forEach(i => i.addEventListener('change', () => { const c = JSON.parse(JSON.stringify(st().prefs.classes || {})); c[i.dataset.cls] = Object.assign(c[i.dataset.cls] || {}, { [i.dataset.k]: i.value }); Store.setPrefs({ classes: c }, false, true); }));
  $$('[data-q]').forEach(i => i.addEventListener('change', () => { const q = JSON.parse(JSON.stringify(C.quarters())); q[+i.dataset.q - 1][i.dataset.k] = i.value; Store.setPrefs({ quarters: q }, false, true); }));
  $$('[data-pref]').forEach(i => i.addEventListener('change', () => Store.setPrefs({ [i.dataset.pref]: i.checked }, false, true)));
  $$('[data-notify]').forEach(i => i.addEventListener('change', () => Store.setPrefs({ notify: Object.assign({}, st().prefs.notify, { [i.dataset.notify]: i.type === 'checkbox' ? i.checked : i.value }) }, false, true)));
};

// ---------- events modal
function eventModal(e, date) {
  const isNew = !e || !st().events[e.id]; e = e ? JSON.parse(JSON.stringify(e)) : { id: uid(), title: '', cat: 'Activity', rule: date ? { type: 'once', date } : { type: 'weekly', days: [] }, start: '18:00', end: '19:00', from: '', until: '', schoolOnly: false };
  ui.ev = e; const r = e.rule;
  openModal(`<div class="dh"><h2 id="modal-t">${isNew ? 'New event' : 'Edit event'}</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div>
  <form class="mb" id="eform">
    <label class="field"><span>Title</span><input class="input" name="title" required value="${h(e.title)}" placeholder="Club meeting"></label>
    <label class="field"><span>Category</span><input class="input" name="cat" list="cats" value="${h(e.cat || '')}"><datalist id="cats">${['Club', 'Sports', 'Tutoring', 'Lessons', 'Exam', 'Work', 'Appointment', 'Activity'].map(c => `<option value="${h(c)}">`).join('')}</datalist></label>
    <div class="field"><span>Repeats</span><div class="seg" role="group" aria-label="Repeats">${[['once', 'Once'], ['weekly', 'Weekly'], ['letter', 'Letter days']].map(([k, l]) => `<button type="button" data-act="ev-type" data-v="${k}" aria-pressed="${r.type === k}">${l}</button>`).join('')}</div></div>
    <div id="evrule">${evRuleHtml(e)}</div>
    <div class="grid2"><label class="field"><span>Start</span><input class="input" type="time" name="start" value="${h(e.start || '')}"></label><label class="field"><span>End</span><input class="input" type="time" name="end" value="${h(e.end || '')}"></label></div>
    ${r.type !== 'once' ? `<div class="grid2"><label class="field"><span>From (optional)</span><input class="input" type="date" name="from" value="${h(e.from || '')}"></label><label class="field"><span>Until (optional)</span><input class="input" type="date" name="until" value="${h(e.until || '')}"></label></div><label class="rowx"><input type="checkbox" name="schoolOnly" ${e.schoolOnly ? 'checked' : ''}> Only on school days</label>` : ''}
  </form>
  <div class="mf">${isNew ? '' : `<button class="btn danger ghost" data-act="del-event" data-id="${h(e.id)}">Delete</button>`}<span class="sp"></span><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="save-event">Save</button></div>`);
}
function evRuleHtml(e) {
  const r = e.rule;
  if (r.type === 'once') return `<label class="field"><span>Date</span><input class="input" type="date" name="date" value="${h(r.date || TODAY())}"></label>`;
  if (r.type === 'weekly') return `<div class="field"><span>Days</span><div class="letters">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="chip" style="min-height:36px;padding:0 10px"><input type="checkbox" name="days" value="${d}" ${(r.days || []).includes(d) ? 'checked' : ''}> ${C.DOW[d]}</label>`).join('')}</div></div>`;
  return `<div class="field"><span>Letter days</span><div class="letters">${'ABCDEFGH'.split('').map(L => `<label class="chip" style="min-height:36px;padding:0 10px"><input type="checkbox" name="letters" value="${L}" ${(r.letters || []).includes(L) ? 'checked' : ''}> ${L}</label>`).join('')}</div></div>`;
}
function readEventForm() {
  const f = $('#eform'), e = ui.ev; e.title = f.title.value.trim(); e.cat = f.cat.value.trim(); e.start = f.start.value; e.end = f.end.value;
  if (e.rule.type === 'once') e.rule = { type: 'once', date: f.date ? f.date.value : (e.rule.date || TODAY()) };
  else if (e.rule.type === 'weekly') e.rule = { type: 'weekly', days: $$('input[name=days]:checked', f).map(i => +i.value) };
  else e.rule = { type: 'letter', letters: $$('input[name=letters]:checked', f).map(i => i.value) };
  if (f.from) { e.from = f.from.value; e.until = f.until.value; e.schoolOnly = f.schoolOnly.checked; }
  return e;
}

// ---------- More sheet (phones)
function moreDrawer() { $('#drawer').innerHTML = `<div class="dh"><h2 id="drawer-t">More</h2><span class="sp"></span><button class="iconbtn" data-act="close" aria-label="Close">${I('x')}</button></div><div class="db"><div class="nav">${VIEWS.slice(4).map(([k, l, ic]) => `<button data-go="${k}">${I(ic)}<span>${l}</span></button>`).join('')}</div><h4 class="sh">Classes</h4><div class="nav">${classesNow().map(id => `<button data-go="class-${id}"><i class="cdot" style="--c:${h(clsColor(id))}"></i><span>${h(C.cls(id).name)}</span></button>`).join('')}</div></div>`; }

// ---------- Mac app (desktop capability)
function drawIcon(size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), s = size / 256;
  x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(8 * s, 8 * s, 240 * s, 240 * s, 56 * s); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(56 * s, 60 * s, 144 * s, 144 * s, 22 * s); x.fill();
  x.fillStyle = '#c8102e'; x.fillRect(56 * s, 60 * s, 144 * s, 30 * s); x.beginPath(); x.roundRect(56 * s, 60 * s, 144 * s, 34 * s, [22 * s, 22 * s, 0, 0]); x.fill();
  x.fillStyle = '#15171c'; x.font = `800 ${92 * s}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letterOf(TODAY()) || 'G', 128 * s, 154 * s);
  return c.toDataURL('image/png');
}
function trayIcon() { const c = document.createElement('canvas'); c.width = c.height = 36; const x = c.getContext('2d'); x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineWidth = 3; x.beginPath(); x.roundRect(5, 7, 26, 24, 5); x.stroke(); x.fillRect(5, 7, 26, 7); x.fillRect(11, 3, 3, 7); x.fillRect(22, 3, 3, 7); return c.toDataURL('image/png'); }
async function initDesktop() {
  let D = null; try { D = await claude.use('desktop'); } catch (e) {}
  ui.desktop = D; if (!D) return;
  if (!D.tray) { try { ui.installState = await D.install.state(); } catch (e) { ui.installState = 'unavailable'; } if (ui.view === 'prefs') softRender(); return; }
  document.body.classList.add('desk');
  D.app.dock.setIcon(drawIcon()).catch(() => {});
  applyAppearance(); await applyWindowOptions();
  try { D.Menu.setApplicationMenu([{ role: 'editMenu' }, { label: 'Go', submenu: VIEWS.map(([k, l], i) => ({ label: l, accelerator: `CmdOrCtrl+${i + 1}`, click: () => go(k) })) }, { label: 'Task', submenu: [{ label: 'Quick add', accelerator: 'CmdOrCtrl+N', click: () => { $('#qai').focus(); } }] }]).catch(() => {}); } catch (e) {}
  await refreshPerms(); setupDesktopFeatures();
}
async function refreshPerms() { try { ui.perms = await ui.desktop.permissions.state(); } catch (e) { ui.perms = {}; } }
let _trayTitle = '', _shortcutOn = false;
async function setupDesktopFeatures() {
  const D = ui.desktop; if (!D || !D.tray) return;
  if (ui.perms['menu-bar'] === 'granted') updateTray(true);
  if (ui.perms.shortcuts === 'granted' && !_shortcutOn) { try { _shortcutOn = await D.globalShortcut.register('Alt+Shift+N', () => { D.window.show().catch(() => {}); setTimeout(() => $('#qai').focus(), 120); }); } catch (e) {} }
}
function trayText() {
  const nn = C.nowNext(NOW()), L = letterOf(TODAY());
  if (nn.state === 'in') { const g = nn.cur; const nm = g.kind === 'class' ? C.cls(g.classId).short + ' ' + C.cls(g.classId).room : g.kind === 'lunch' ? 'Lunch' : g.kind === 'free' ? 'Free' : g.title; return `${L ? L + ' · ' : ''}${nm} · ${Math.ceil(nn.left)}m`.slice(0, 30); }
  if (nn.state === 'passing' || nn.state === 'before') { const g = nn.next; const nm = g.kind === 'class' ? C.cls(g.classId).short + ' ' + C.cls(g.classId).room : 'Next'; return `${L ? L + ' · ' : ''}${nm} in ${Math.ceil(nn.startsIn)}m`.slice(0, 30); }
  const n = tonightTasks(TODAY()).length; const nsd = C.nextSchoolDay(TODAY());
  return `${nsd && letterOf(nsd) ? 'Next ' + letterOf(nsd) : 'GHS'}${n ? ' · ' + n + ' due' : ''}`;
}
async function updateTray(force) {
  const D = ui.desktop; if (!D || !D.tray || ui.perms?.['menu-bar'] !== 'granted') return;
  const title = trayText(); if (!force && title === _trayTitle) return; _trayTitle = title;
  const tn = tonightTasks(TODAY());
  try { await D.tray.set({ icon: trayIcon(), title, toolTip: 'GHS Planner', menu: [{ label: 'Open planner', click: () => D.window.show().catch(() => {}) }, { label: 'Quick add…', click: () => { D.window.show().catch(() => {}); setTimeout(() => $('#qai').focus(), 120); } }, { type: 'separator' }, { label: `Today: ${letterOf(TODAY()) ? 'Day ' + letterOf(TODAY()) : C.dayInfo(TODAY()).labels[0] || 'No school'}`, enabled: false }, ...tn.slice(0, 6).map(t => ({ label: `${t.done ? '✓ ' : ''}${(C.cls(t.classId)?.short || '')} ${t.title}`.trim().slice(0, 60), enabled: false }))] }); } catch (e) {}
  try { await D.app.dock.setBadge(tn.length ? String(tn.length) : ''); } catch (e) {}
}
const NKEY = 'ghs-notified';
function notify(body) { const D = ui.desktop; if (D && D.notification && ui.perms?.notifications === 'granted') D.notification.show({ body: body.slice(0, 300) }).catch(() => {}); }
function notifyTick() {
  const D = ui.desktop; if (!D || !D.notification || ui.perms?.notifications !== 'granted') return;
  const n = st().prefs.notify, td = TODAY(), m = C.mins(NOW());
  let sent; try { sent = JSON.parse(localStorage.getItem(NKEY)) || {}; } catch (e) { sent = {}; }
  const once = (k, body) => { if (sent[k]) return; sent[k] = 1; notify(body); };
  if (n.blocks) C.segmentsFor(td).forEach(g => { const dt = g.start - m; if (dt > 0 && dt <= 2 && (g.kind === 'class' || g.kind === 'lunch')) once(`${td}-${g.start}-${g.kind}`, g.kind === 'class' ? `${C.cls(g.classId).name} in ${Math.ceil(dt)} min · Rm ${C.cls(g.classId).room}` : `Lunch in ${Math.ceil(dt)} min`); });
  const nsd = C.nextSchoolDay(td);
  if (n.digest && m >= C.toMin(n.digestAt || '20:00') && m < C.toMin(n.digestAt || '20:00') + 60) { const tn = tonightTasks(td).filter(t => !t.done); if (tn.length) once(`${td}-digest`, `${tn.length} due ${nsd ? C.DOW[C.dow(nsd)] + (letterOf(nsd) ? ' (Day ' + letterOf(nsd) + ')' : '') : ''}: ${tn.map(t => t.title).join(', ')}`); }
  if (n.testEve && m >= 19 * 60 && m < 20 * 60) { const te = openTasks().filter(t => C.isAssessment(t) && t.due === nsd); if (te.length) once(`${td}-testeve`, `Tomorrow: ${te.map(t => (C.cls(t.classId)?.short || '') + ' ' + C.TYPES[t.type].label).join(', ')}. Good luck.`); }
  try { const keep = {}; Object.keys(sent).filter(k => k >= C.addDays(td, -2)).forEach(k => keep[k] = 1); localStorage.setItem(NKEY, JSON.stringify(keep)); } catch (e) {}
}

// ---------- sample (Claude parsing)
async function initSample() { try { const s = await claude.use('sample'); if (s) { ui.sample = s; const b = $('#qaclaude'); if (b) b.hidden = false; } } catch (e) {} }

// ---------- input handling
document.addEventListener('click', async ev => {
  const g = ev.target.closest('[data-go]');
  if (g) { if (g.dataset.go === 'more') { openDrawer(moreDrawer); return; } if (g.dataset.go === 'today') ui.viewDate = null; closeOverlays(); go(g.dataset.go); return; }
  const gc = ev.target.closest('[data-gocls]'); if (gc) { go('class-' + gc.dataset.gocls); return; }
  if (ev.target.id === 'scrim') { closeOverlays(); return; }
  const a = ev.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, id = a.dataset.id, T = st().tasks;
  switch (act) {
    case 'toggle': { ev.stopPropagation(); const t = T[id]; if (!t) return; const was = JSON.parse(JSON.stringify(t)); t.done = !t.done; t.doneAt = t.done ? Date.now() : null; ui.justDone = t.done ? t.id : null; Store.putTask(t); Buddy.on(t.done ? 'done' : 'undone', t); setTimeout(() => { ui.justDone = null; }, 400); if (t.done) toast(`Done: ${t.title}`, () => Store.putTask(was)); break; }
    case 'edit': if (ev.target.closest('.ck')) return; if (T[id]) { closeOverlays(); taskModal(T[id]); } break;
    case 'new': { closeOverlays(); taskModal(null); const f = $('#tform'); if (a.dataset.due) f.due.value = a.dataset.due; if (a.dataset.cls) { f.classId.value = a.dataset.cls; f.due.value = C.nextClass(a.dataset.cls, TODAY()) || ''; } modalHint(); break; }
    case 'new-test': { taskModal(null); const f = $('#tform'); f.type.value = 'test'; f.est.value = 90; modalHint(); break; }
    case 'class': if (ev.target.closest('.now button')) return; closeOverlays(); go('class-' + id); break;
    case 'cqa-add': cqaAdd(); break;
    case 'cqa-due': { _cqaDue = a.dataset.d; $$('[data-act=cqa-due]').forEach(b => b.classList.toggle('ghost', b !== a)); cqaHint(); $('#cqa').focus(); break; }
    case 'day': openDrawer(() => dayDrawer(a.dataset.d)); break;
    case 'event': { const e = st().events[id]; if (e) { closeOverlays(); eventModal(e); } break; }
    case 'new-event': closeOverlays(); eventModal(null, a.dataset.d); break;
    case 'close': closeOverlays(); break;
    case 'save-task': { const t = readTaskForm(); if (!t.title) { $('#tform').title.focus(); $('#tform').title.setAttribute('aria-invalid', 'true'); return; } Store.putTask(t); closeOverlays(); toast(`Saved "${t.title}"`); break; }
    case 'del-task': { const t = JSON.parse(JSON.stringify(T[id])); Store.delTask(id); Buddy.on('deleted', t); events().filter(e => e.taskId === id).forEach(e => Store.delEvent(e.id)); closeOverlays(); toast(`Deleted "${t.title}"`, () => Store.putTask(t)); break; }
    case 'due-next': { const f = $('#tform'); if (!f.classId.value) { toast('Pick a class first'); return; } f.due.value = C.nextClass(f.classId.value, TODAY()) || ''; modalHint(); break; }
    case 'due-sd': $('#tform').due.value = C.nextSchoolDay(TODAY()) || ''; modalHint(); break;
    case 'due-letter': $('#tform').due.value = C.nextLetterDay(TODAY(), a.dataset.l) || ''; modalHint(); break;
    case 'due-set': $('#tform').due.value = a.dataset.d; modalHint(); break;
    case 'prio': ui.edit.priority = +a.dataset.p; $$('[data-act=prio]').forEach(b => b.setAttribute('aria-pressed', b === a)); break;
    case 'sub-add': addSub(); break;
    case 'sub-del': { readTaskForm(); ui.edit.subtasks.splice(+a.dataset.i, 1); taskModal(JSON.parse(JSON.stringify(ui.edit))); break; }
    case 'wk': ui.week = +a.dataset.n === 0 ? mondayOf(TODAY()) : C.addDays(ui.week, +a.dataset.n); render(); break;
    case 'mo': { if (+a.dataset.n === 0) ui.month = TODAY().slice(0, 7); else { const [y, m] = ui.month.split('-').map(Number); const d = new Date(y, m - 1 + +a.dataset.n, 1); ui.month = C.ymd(d).slice(0, 7); } render(); break; }
    case 'theme': { const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; Store.setPrefs({ theme: dark ? 'light' : 'dark' }); break; }
    case 'pref-theme': Store.setPrefs({ theme: a.dataset.v }, false, true); refreshAppearanceUI(); break;
    case 'help': showHelp(); break;
    case 'undo': if (ui.undo) { ui.undo(); ui.undo = null; $('#toast').classList.remove('show'); } break;
    case 'qa-claude': qaClaude(); break;
    case 'appearance': openDrawer(appearanceDrawer); break;
    case 'set-jump': { const el = $('#s-' + a.dataset.k); el && el.scrollIntoView({ behavior: stillMode() ? 'auto' : 'smooth', block: 'start' }); break; }
    case 'ui-style': pickStyle(a.dataset.v); break;
    case 'day-go': if (!a.dataset.d) return; ui.viewDate = a.dataset.d === TODAY() ? null : a.dataset.d; if (ui.view !== 'today') go('today'); else { render(); window.scrollTo(0, 0); } break;
    case 'day-open': ui.viewDate = a.dataset.d === TODAY() ? null : a.dataset.d; closeOverlays(); if (ui.view === 'today') render(); else go('today'); break;
    case 'wk-mode': ui.weekMode = a.dataset.v; render(); break;
    case 'wk2': { const n = +a.dataset.n; if (ui.weekMode === 'cal') ui.week = n === 0 ? mondayOf(TODAY()) : C.addDays(ui.week || mondayOf(TODAY()), 7 * n); else { if (n === 0) ui.rollStart = null; else { let d = weekDays()[0]; for (let i = 0; i < 5 && d; i++) d = stepSchoolDay(d, n) || d; ui.rollStart = d; } } render(); break; }
    case 'widget-share': enableWidgetShare(a.checked); break;
    case 'my-style': applyLook(a.dataset.id); break;
    case 'my-update': updateLook(a.dataset.id); break;
    case 'my-del': ev.stopPropagation(); deleteLook(a.dataset.id); break;
    case 'style-save': { const box = a.closest('.srow, .db, #apdrawer, .sset')?.querySelector('#stylesave') || $('#stylesave'); if (box) { box.hidden = false; const i = box.querySelector('input'); i.value = ''; i.focus(); } break; }
    case 'style-save-go': { const box = a.closest('#stylesave'); saveLook(box.querySelector('input').value); break; }
    case 'style-save-cancel': a.closest('#stylesave').hidden = true; break;
    case 'ui-accent': setUI({ accent: a.dataset.v }, true); refreshAppearanceUI(); break;
    case 'ui-density': setUI({ density: a.dataset.v }, true); refreshAppearanceUI(); render(); break;
    case 'ui-sidebar': setUI({ sidebar: a.dataset.v }, true); refreshAppearanceUI(); break;
    case 'ui-h24': setUI({ h24: a.dataset.v === '24' }, true); refreshAppearanceUI(); render(); break;
    case 'wp-set': { const w = JSON.parse(a.dataset.w); setAppearance({ wp: w }, true); refreshAppearanceUI(); break; }
    case 'wp-del': ev.stopPropagation(); deleteWallpaper(a.dataset.k); break;
    case 'qa-go': qaPreview(); qaAdd(); break;
    case 'qa-fix': if (_qp) { _qp.due = a.dataset.d; qaAdd(); } break;
    case 'focus-task': { const t = timer(); t.taskId = id; if (t.mode !== 'work') { t.mode = 'work'; t.total = t.left = st().prefs.pomo.work * 60000; } saveTimer(); closeOverlays(); go('focus'); break; }
    case 't-start': { const t = timer(); t.endAt = Date.now() + t.left; t.running = true; saveTimer(); render(); if (t.mode === 'work') Buddy.on('focusStart'); break; }
    case 't-pause': { const t = timer(); t.left = timerLeft(); t.running = false; saveTimer(); render(); Buddy.on('focusStop'); break; }
    case 'bd-play': Buddy.play(a.dataset.v); if (a.dataset.v === 'celebrate') Buddy.say('Like this!', { force: true }); break;
    case 'bd-talk': setBuddy({ talk: a.dataset.v }); refreshAppearanceUI(); break;
    case 't-reset': { Buddy.on('focusStop'); const t = timer(); t.running = false; t.left = t.total = (t.mode === 'work' ? st().prefs.pomo.work : st().prefs.pomo.brk) * 60000; saveTimer(); render(); break; }
    case 't-skip': { const t = timer(); const p = st().prefs.pomo; t.mode = t.mode === 'work' ? 'break' : 'work'; t.running = false; t.total = t.left = (t.mode === 'work' ? p.work : p.brk) * 60000; saveTimer(); render(); break; }
    case 'preset': { Store.setPrefs({ pomo: { work: +a.dataset.w, brk: +a.dataset.b } }); const t = timer(); if (!t.running) { t.total = t.left = (t.mode === 'work' ? +a.dataset.w : +a.dataset.b) * 60000; saveTimer(); } render(); break; }
    case 'plan-d': ui.planDate = C.addDays(ui.planDate, +a.dataset.n); render(); break;
    case 'plan-auto': autoPlan(); break;
    case 'plan-clear': { const bl = planBlocks(ui.planDate).map(e => st().events[e.id]); bl.forEach(e => Store.delEvent(e.id)); toast(`Cleared ${bl.length} block${bl.length === 1 ? '' : 's'}`, () => bl.forEach(e => Store.putEvent(e))); break; }
    case 'plan-del': Store.delEvent(id); break;
    case 'pick': if (ev.target.closest('.ck')) return; ev.stopPropagation(); ui.pick = ui.pick === id ? null : id; render(); break;
    case 'sw-one': case 'sw-all': { const s = JSON.parse(JSON.stringify(st().prefs.study || {})); const w = { start: $('#sw-s').value, end: $('#sw-e').value }; (act === 'sw-all' ? [1, 2, 3, 4, 5] : [C.dow(ui.planDate)]).forEach(d => s[d] = Object.assign({}, w)); Store.setPrefs({ study: s }, true); break; }
    case 'sw-clear': { const s = JSON.parse(JSON.stringify(st().prefs.study || {})); delete s[a.dataset.d]; Store.setPrefs({ study: s }); break; }
    case 'tf-status': ui.tf.status = a.dataset.v; render(); break;
    case 'tf-cls': ui.tf.cls = a.dataset.v || null; render(); break;
    case 'clear-done': { const dn = tasks().filter(t => t.done).map(t => JSON.parse(JSON.stringify(t))); dn.forEach(t => Store.delTask(t.id)); toast(`Cleared ${dn.length} completed`, () => dn.forEach(t => Store.putTask(t))); break; }
    case 'add-study': { const t = T[id]; const plan = studyPlan(t); plan.forEach((p, i) => Store.putTask({ id: uid(), title: `Study: ${t.title} (${i + 1}/${plan.length})`, classId: t.classId, type: 'other', due: p.date, est: p.mins, spent: 0, priority: 2, notes: '', subtasks: [], done: false, parentId: t.id, createdAt: Date.now() })); toast(`Added ${plan.length} study session${plan.length > 1 ? 's' : ''}`); break; }
    case 'ev-type': { readEventForm(); const keep = JSON.parse(JSON.stringify(ui.ev)); const r = keep.rule; keep.rule = { type: a.dataset.v, date: r.date || TODAY(), days: r.days || [], letters: r.letters || [] }; eventModal(keep); break; }
    case 'save-event': { const e = readEventForm(); if (!e.title) { $('#eform').title.focus(); return; } Store.putEvent(e); closeOverlays(); toast(`Saved ${e.title}`); break; }
    case 'del-event': { const e = JSON.parse(JSON.stringify(st().events[id])); Store.delEvent(id); closeOverlays(); toast(`Deleted ${e.title}`, () => Store.putEvent(e)); break; }
    case 'install': try { const r = await ui.desktop.install.request(); if (r === 'installed') ui.installState = 'installed'; render(); } catch (e) { toast('Install isn\'t available here'); } break;
    case 'perm-req': try { ui.perms = await ui.desktop.permissions.request(['menu-bar', 'notifications', 'shortcuts']); await setupDesktopFeatures(); render(); } catch (e) { toast('Could not ask for permissions: ' + (e.message || '').split(':')[0]); } break;
    case 'perm-manage': try { await ui.desktop.permissions.manage(); await refreshPerms(); await setupDesktopFeatures(); render(); } catch (e) {} break;
    case 'export': try { await navigator.clipboard.writeText(JSON.stringify({ v: 1, tasks: st().tasks, events: st().events, prefs: st().prefs, focus: st().focus })); toast('Backup copied to clipboard'); } catch (e) { toast('Clipboard blocked here'); } break;
    case 'import-open': $('#importbox').hidden = false; $('#importtxt').focus(); break;
    case 'import': try { const d = JSON.parse($('#importtxt').value); let n = 0; Object.values(d.tasks || {}).forEach(t => { if (t && t.id && t.title) { Store.putTask(t); n++; } }); Object.values(d.events || {}).forEach(e => { if (e && e.id && e.title) Store.putEvent(e); }); if (d.prefs) Store.setPrefs(d.prefs, true); toast(`Imported ${n} tasks`); } catch (e) { toast('That isn\'t valid backup JSON'); } break;
  }
});
function addSub() { const i = $('#subin'); const v = i.value.trim(); if (!v) return; readTaskForm(); ui.edit.subtasks = ui.edit.subtasks || []; ui.edit.subtasks.push({ id: uid(), t: v, done: false }); taskModal(JSON.parse(JSON.stringify(ui.edit))); setTimeout(() => $('#subin').focus(), 70); }
document.addEventListener('change', ev => {
  if (ev.target.matches('#tform [name=classId], #tform [name=due]')) modalHint();
  if (ev.target.matches('[data-sub]')) ui.edit.subtasks[+ev.target.dataset.sub].done = ev.target.checked;
});
document.addEventListener('input', ev => { if (ev.target.id === 'qai') qaPreview(); });
document.addEventListener('focusin', ev => { if (ev.target.id === 'qai') qaPreview(); });
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('#qa')) $('#qprev')?.classList.remove('show'); });
document.addEventListener('keydown', ev => {
  const tag = ev.target.tagName, typing = /INPUT|TEXTAREA|SELECT/.test(tag) || ev.target.isContentEditable;
  if (ev.target.id === 'qai') {
    if (ev.key === 'Enter') { ev.preventDefault(); if (ev.shiftKey && ui.sample) qaClaude(); else { qaPreview(); qaAdd(); } }
    if (ev.key === 'Escape') { ev.target.value = ''; qaPreview(); ev.target.blur(); }
    return;
  }
  if (ev.target.id === 'subin' && ev.key === 'Enter') { ev.preventDefault(); addSub(); return; }
  if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter' && $('#modal').classList.contains('show')) { ev.preventDefault(); const b = $('#modal [data-act=save-task], #modal [data-act=save-event]'); b && b.click(); return; }
  if (ev.key === 'Escape') { if ($('#modal').classList.contains('show') || $('#drawer').classList.contains('show')) { closeOverlays(); ev.preventDefault(); } else if (ui.pick) { ui.pick = null; render(); } return; }
  if (ev.key === 'Enter' && ev.target.matches('[role=button][data-act]')) { ev.target.click(); return; }
  if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if ($('#modal').classList.contains('show')) return;
  if (ev.key === '/' || ev.key === 'n') { ev.preventDefault(); $('#qai').focus(); return; }
  if (/^[1-8]$/.test(ev.key)) { closeOverlays(); go(VIEWS[+ev.key - 1][0]); return; }
  if (ev.key === 't') { ui.week = null; ui.month = null; ui.planDate = null; ui.viewDate = null; ui.rollStart = null; render(); return; }
  if (ev.key === '?') { showHelp(); return; }
  if (ev.key === '[' || ev.key === ']' || ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { const d = ev.key === '[' || ev.key === 'ArrowLeft' ? -1 : 1; if (ui.view === 'today') { const nx = stepSchoolDay(ui.viewDate || TODAY(), d); if (nx) { ui.viewDate = nx === TODAY() ? null : nx; render(); } } else if (ui.view === 'week') $(`[data-act=wk2][data-n="${d}"]`)?.click(); else if (ui.view === 'month') $(`[data-act=mo][data-n="${d}"]`)?.click(); else if (ui.view === 'focus') { ui.planDate = C.addDays(ui.planDate, d); render(); } }
});

// ---------- boot
function boot() {
  shell(); Store.load(); applyUI(); applyAppearance(); buildLens(); setSync('local', 'Saved on this device');
  window.addEventListener('scroll', onScrollFluid, { passive: true });
  Buddy.init(); if (timer().running && timer().mode === 'work') { Buddy.focus = true; Buddy.updateMood(true); }
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', movePills);
  for (const q of ['(prefers-reduced-motion: reduce)', '(prefers-reduced-transparency: reduce)']) try { matchMedia(q).addEventListener('change', applyAppearance); } catch (e) {}
  document.addEventListener('visibilitychange', () => { const v = $('#wpv'); if (v && !v.hidden) document.hidden ? v.pause() : (!stillMode() && v.play().catch(() => {})); });
  window.addEventListener('hashchange', route); route();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => st().prefs.theme === 'system' && render());
  setInterval(() => { liveTick(); timerTick(); }, 1000);
  setInterval(() => { updateTray(); notifyTick(); }, 20000);
  if (typeof window.claude !== 'undefined' && window.claude.use) { initSync(); initSample(); initDesktop(); initAssets(); }
  else setSync('local', 'Saved on this device');
}
boot();
