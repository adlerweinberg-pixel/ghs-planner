/* ============================================================
   GHS PLANNER: CORE LOGIC (pure functions, no DOM)
   ============================================================ */
const Core = (() => {
  const S = SCHOOL;
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const dow = s => parse(s).getDay();
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const mins = d => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  const fmtTime = m => { m = Math.round(m); let h = Math.floor(m / 60), mm = m % 60; if (cfg.h24) return `${h}:${pad(mm)}`; const ap = h >= 12 ? 'p' : 'a'; h = h % 12 || 12; return `${h}:${pad(mm)}${ap}`; };
  const fmtTime24 = m => `${pad(Math.floor(m / 60))}:${pad(Math.round(m % 60))}`;
  const toMin = hhmm => { if (!hhmm) return null; const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const DOWL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const fmtDate = (s, long) => { const d = parse(s); return long ? `${DOWL[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}` : `${DOW[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()}`; };
  const fmtDur = m => { m = Math.max(0, Math.round(m)); if (m < 60) return `${m}m`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h ${r}m` : `${h}h`; };

  // ---------- config overlay (user edits from Settings)
  let cfg = { classes: {}, quarters: null, hideLunchS2: true, kickoff: true };
  const setConfig = c => { cfg = Object.assign(cfg, c || {}); _cache.clear(); };
  const cls = id => id ? Object.assign({ id }, S.CLASSES[id] || { name: id, short: id, color: '#868e96', keys: [] }, (cfg.classes || {})[id] || {}) : null;
  const allClasses = () => Object.keys(S.CLASSES).map(cls);
  const quarters = () => cfg.quarters || S.QUARTERS;

  const inRecess = s => S.RECESSES.find(r => s >= r.start && s <= r.end);
  const quarterOf = s => { const q = quarters().find(q => s >= q.start && s <= q.end); if (q) return q.q; if (s > quarters()[3].end && s <= S.LAST_SNOW_DAY) return 4; return null; };

  // ---------- day info
  const _cache = new Map();
  function dayInfo(s) {
    if (_cache.has(s)) return _cache.get(s);
    const wd = dow(s);
    const info = { date: s, type: 'school', letter: S.LETTER[s] || null, quarter: quarterOf(s), labels: [], er: !!S.EARLY_RELEASE[s] };
    if (s < S.FIRST_DAY || s > S.LAST_SNOW_DAY) info.type = 'summer';
    else if (wd === 0 || wd === 6) info.type = 'weekend';
    else if (S.CLOSED[s]) { info.type = 'closed'; info.labels.push(S.CLOSED[s]); }
    else if (inRecess(s)) { info.type = 'closed'; info.labels.push(inRecess(s).name); }
    else if (S.EXAMS[s]) { info.type = 'exam'; info.labels.push(S.EXAMS[s]); }
    else if (S.SNOW_DAYS.includes(s)) { info.type = 'snow'; info.labels.push('Snow day reserve'); }
    else if (!info.letter) { info.type = 'closed'; info.labels.push('No school'); }
    if (info.er) info.labels.push('Early release 12:25');
    if (S.OBSERVANCES[s]) info.labels.push(S.OBSERVANCES[s]);
    if (S.OPEN_HOLIDAYS[s]) info.labels.push(S.OPEN_HOLIDAYS[s]);
    const qe = quarters().find(q => q.end === s); if (qe) info.labels.push(`Q${qe.q} ends`);
    const qs = quarters().find(q => q.start === s && q.q > 1); if (qs) info.labels.push(`Q${qs.q} starts`);
    if (s === S.SEM2_START) info.labels.push('Semester 2');
    const ms = S.MILESTONES.filter(m => m.date === s && m.kind === 'ap'); ms.forEach(m => info.labels.push(m.title));
    _cache.set(s, info);
    return info;
  }
  const isSchool = s => { const t = dayInfo(s).type; return t === 'school' || t === 'exam'; };
  const isRotation = s => dayInfo(s).type === 'school' && !!dayInfo(s).letter;
  const nextSchoolDay = (s, inclusive) => { let d = inclusive ? s : addDays(s, 1); for (let i = 0; i < 400; i++) { if (isSchool(d)) return d; if (d > S.LAST_DAY) return null; d = addDays(d, 1); } return null; };
  const prevSchoolDay = s => { let d = addDays(s, -1); for (let i = 0; i < 400; i++) { if (isSchool(d)) return d; if (d < S.FIRST_DAY) return null; d = addDays(d, -1); } return null; };
  const nextLetterDay = (s, letter, inclusive) => { let d = inclusive ? s : addDays(s, 1); for (let i = 0; i < 400 && d <= S.LAST_DAY; i++) { if (S.LETTER[d] === letter) return d; d = addDays(d, 1); } return null; };

  // ---------- blocks for a day
  function blocksFor(s) {
    const info = dayInfo(s);
    if (info.type !== 'school' || !info.letter) return [];
    const L = info.letter, q = info.quarter || 2, early = info.er;
    const times = early ? S.EARLY : S.REGULAR;
    const lunchRow = early ? S.LUNCH_ROW.early : S.LUNCH_ROW.regular;
    const sem = s >= S.SEM2_START ? 2 : 1;
    const grid = S.GRID[q][L];
    return times.map(([start, end], i) => {
      const row = i + 1, period = S.ROT[L][i], classId = grid[i];
      const b = { row, period, classId, start, end, isLunchRow: row === lunchRow, lunch: null, segs: [[start, end]], wave: null, lunchNote: null };
      if (row === lunchRow) {
        if (sem === 2 && cfg.hideLunchS2) b.lunchNote = 'S2 lunch wave not posted';
        else if (classId) {
          const c = cls(classId); const w = S.WAVES[early ? 'early' : 'regular'][c.wave];
          if (w) { b.wave = c.wave; b.lunch = w.lunch; b.segs = w.cls; }
        } else b.lunchNote = 'Free block: lunch on your own';
      }
      return b;
    });
  }
  // flattened timeline: class/free/lunch/passing segments
  function segmentsFor(s) {
    const out = [];
    const info = dayInfo(s);
    if (info.er && cfg.kickoff) out.push({ kind: 'event', title: 'Cardinal Kick-Off', start: 7 * 60 + 30, end: 7 * 60 + 50 });
    for (const b of blocksFor(s)) {
      b.segs.forEach(([a, z]) => out.push({ kind: b.classId ? 'class' : 'free', classId: b.classId, period: b.period, row: b.row, start: a, end: z, block: b }));
      if (b.lunch) out.push({ kind: 'lunch', start: b.lunch[0], end: b.lunch[1], wave: b.wave, row: b.row, block: b });
    }
    out.sort((a, b) => a.start - b.start || a.end - b.end);
    return out;
  }
  // now/next for a Date
  function nowNext(date) {
    const s = ymd(date), m = mins(date);
    const segs = segmentsFor(s);
    if (!segs.length) return { state: 'off', date: s };
    const first = segs[0], last = segs[segs.length - 1];
    if (m < first.start) return { state: 'before', next: first, startsIn: first.start - m, date: s };
    if (m >= last.end) return { state: 'after', date: s };
    const cur = segs.filter(g => m >= g.start && m < g.end).sort((a, b) => (a.kind === 'lunch' ? -1 : 1))[0];
    const next = segs.find(g => g.start > m && (!cur || g.start >= cur.end));
    if (cur) return { state: 'in', cur, next, left: cur.end - m, progress: (m - cur.start) / (cur.end - cur.start), date: s };
    return { state: 'passing', next, startsIn: next ? next.start - m : 0, date: s };
  }

  // ---------- class meetings
  function meetingsOn(s, classId) { return blocksFor(s).filter(b => b.classId === classId); }
  function nextMeetings(classId, from, count = 5, inclusive = false) {
    const out = []; let d = inclusive ? from : addDays(from, 1);
    for (let i = 0; i < 400 && out.length < count && d <= S.LAST_DAY; i++) {
      const bs = meetingsOn(d, classId);
      if (bs.length) out.push({ date: d, letter: S.LETTER[d], start: bs[0].segs[0][0], rows: bs.map(b => b.row) });
      d = addDays(d, 1);
    }
    return out;
  }
  const nextClass = (classId, from) => (nextMeetings(classId, from, 1)[0] || {}).date || null;

  // ---------- district homework policy (no homework the evening before/on recognized holidays or over recesses)
  function policyFlag(due) {
    if (!due || !isSchool(due)) return null;
    const prev = prevSchoolDay(due) || addDays(due, -1);
    for (let n = prev; n < due; n = addDays(n, 1)) {
      const r = inRecess(n); if (r) return `${r.name}: no assignments over recess`;
      for (const [h, name] of Object.entries(S.OBSERVANCES)) if (n === h || n === addDays(h, -1)) return `${name}: no homework the evening before or on it`;
    }
    return null;
  }

  // ---------- recurring events
  // ev: {id,title,cat,rule:{type:'weekly',days:[..]}|{type:'letter',letters:[..]}|{type:'once',date}, start,end, from, until, schoolOnly}
  function eventsOn(s, events) {
    const info = dayInfo(s), wd = dow(s);
    return (events || []).filter(e => {
      if (e.from && s < e.from) return false; if (e.until && s > e.until) return false;
      if (e.schoolOnly && !isSchool(s)) return false;
      const r = e.rule || {};
      if (r.type === 'once') return r.date === s;
      if (r.type === 'weekly') return (r.days || []).includes(wd);
      if (r.type === 'letter') return info.type === 'school' && (r.letters || []).includes(info.letter);
      return false;
    }).map(e => Object.assign({}, e, { s: toMin(e.start), e: toMin(e.end) })).sort((a, b) => (a.s ?? 0) - (b.s ?? 0));
  }

  // ---------- task helpers
  const TYPES = { homework: { label: 'Homework', est: 30 }, reading: { label: 'Reading', est: 30 }, quiz: { label: 'Quiz', est: 45 }, test: { label: 'Test', est: 90 }, project: { label: 'Project', est: 120 }, lab: { label: 'Lab', est: 45 }, essay: { label: 'Essay', est: 120 }, other: { label: 'Other', est: 30 } };
  const isAssessment = t => t.type === 'test' || t.type === 'quiz';
  const remaining = t => Math.max(0, (t.est || TYPES[t.type]?.est || 30) - (t.spent || 0));

  // ---------- smart quick-add parser
  const MONTHS = { jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11 };
  const WD = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, weds: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function parseQuick(text, today) {
    let s = ' ' + text.trim() + ' ';
    const hit = [];
    const take = (re) => { const m = s.match(re); if (m) s = s.replace(m[0], ' '); return m; };
    const out = { classId: null, due: null, dueTime: null, type: null, est: null, priority: 1, title: '' };
    // class
    const keys = allClasses().flatMap(c => (c.keys || []).concat([c.short.toLowerCase(), c.id]).map(k => ({ k: k.toLowerCase(), id: c.id }))).sort((a, b) => b.k.length - a.k.length);
    const lower = () => s.toLowerCase();
    let nextClassPhrase = false;
    const ncm = lower().match(/\b(?:due\s+)?(?:next|nxt)\s+(?:class|period|meeting)\b/);
    if (ncm) { nextClassPhrase = true; s = s.replace(new RegExp(esc(ncm[0]), 'i'), ' '); }
    for (const { k, id } of keys) {
      const re = new RegExp(`(^|[^a-z])(?:next\\s+)?${esc(k)}(?=[^a-z]|$)`, 'i');
      const m = s.match(re);
      if (m) { out.classId = id; if (/next\s+/i.test(m[0])) nextClassPhrase = true; s = s.replace(m[0], m[1] + ' '); hit.push('class'); break; }
    }
    // type
    const typeMap = [[/\b(unit test|test|exam)\b/i, 'test'], [/\bquiz(zes)?\b/i, 'quiz'], [/\bproject\b/i, 'project'], [/\blab( report)?\b/i, 'lab'], [/\b(essay|paper|dbq|leq|frq)\b/i, 'essay'], [/\b(read|reading|chapter|ch\.?\s?\d+)\b/i, 'reading'], [/\b(hw|homework|worksheet|ws|problem set|pset|notes)\b/i, 'homework']];
    for (const [re, ty] of typeMap) if (re.test(s)) { out.type = ty; break; }
    // estimate
    let m = take(/\b(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minutes)\b/i);
    if (m) { const v = parseFloat(m[1]); out.est = /^h/i.test(m[2]) ? Math.round(v * 60) : Math.round(v); hit.push('est'); }
    // priority
    m = take(/(!{1,3})/); if (m) out.priority = Math.min(3, m[1].length + 1);
    if (take(/\b(urgent|important|asap)\b/i)) out.priority = 3;
    // time
    m = take(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    if (m) { let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; out.dueTime = `${pad(h)}:${m[2] || '00'}`; }
    // due date
    const lo = () => s.toLowerCase();
    const strip = re => { const mm = s.match(re); if (mm) s = s.replace(mm[0], ' '); return mm; };
    let mm;
    if ((mm = strip(/\b(?:due\s+)?(?:today|tonight)\b/i))) out.due = today;
    else if ((mm = strip(/\b(?:due\s+)?(?:tomorrow|tmrw|tmr|tmrow)\b/i))) out.due = addDays(today, 1);
    else if ((mm = strip(/\b(?:due\s+)?(?:next\s+|on\s+)?([a-h])[\s-]*day\b/i))) out.due = nextLetterDay(today, mm[1].toUpperCase());
    else if ((mm = strip(/\b(?:due\s+)?in\s+(\d+)\s+(school\s+days?|days?|weeks?|class(?:es)?)\b/i))) {
      const n = +mm[1], u = mm[2].toLowerCase();
      if (u.startsWith('school')) { let d = today; for (let i = 0; i < n; i++) d = nextSchoolDay(d); out.due = d; }
      else if (u.startsWith('class') && out.classId) out.due = (nextMeetings(out.classId, today, n)[n - 1] || {}).date || null;
      else out.due = addDays(today, u.startsWith('week') ? n * 7 : n);
    }
    else if ((mm = strip(/\b(?:due\s+)?(?:on\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) out.due = mdToYmd(+mm[1] - 1, +mm[2], today);
    else if ((mm = strip(/\b(?:due\s+)?(?:on\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/i))) out.due = mdToYmd(MONTHS[mm[1].toLowerCase()], +mm[2], today);
    else if ((mm = strip(/\b(?:due\s+)?(?:on\s+)?(?:next\s+|this\s+)?(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/i))) {
      const target = WD[mm[1].toLowerCase()]; let d = addDays(today, 1); while (dow(d) !== target) d = addDays(d, 1); out.due = d;
    }
    else if ((mm = strip(/\b(?:due\s+)?(?:end of (?:the )?quarter|eoq)\b/i))) { const q = quarters().find(q => today <= q.end); out.due = q ? q.end : null; }
    else if (/\bmidterms?\b/i.test(s) && today < '2027-01-14') out.due = '2027-01-14';
    else if (/\bfinals?\b/i.test(s) && today < '2027-06-09') out.due = '2027-06-09';
    if (out.due) hit.push('due');
    if (!out.due && out.classId) { out.due = nextClass(out.classId, today); out.dueFromClass = true; }
    if (nextClassPhrase && out.classId) { out.due = nextClass(out.classId, today); out.dueFromClass = true; }
    if (!out.due) { out.due = nextSchoolDay(today) || addDays(today, 1); out.dueDefault = true; }
    if (!out.type) out.type = 'homework';
    if (!out.est) out.est = TYPES[out.type].est;
    // title cleanup
    let title = s.replace(/\b(due|by|on|for|is)\b\s*$/i, '').replace(/\s+/g, ' ').replace(/^\s*[-:,]\s*|\s*[-:,]\s*$/g, '').trim();
    title = title.replace(/^(due|by|for)\s+/i, '').replace(/\s+(due|by|for|on)$/i, '').trim();
    if (!title) title = `${TYPES[out.type].label}${out.classId ? '' : ''}`;
    out.title = title.charAt(0).toUpperCase() + title.slice(1);
    return out;
  }
  function mdToYmd(mo, day, today) {
    const ty = parse(today).getFullYear();
    let d = new Date(ty, mo, day); if (ymd(d) < addDays(today, -30)) d = new Date(ty + 1, mo, day);
    return ymd(d);
  }

  // ---------- planning: free intervals inside a window, minus busy intervals
  function freeIntervals(win, busy) {
    let free = [[win[0], win[1]]];
    for (const [a, b] of busy) {
      const nf = [];
      for (const [x, y] of free) { if (b <= x || a >= y) nf.push([x, y]); else { if (a > x) nf.push([x, a]); if (b < y) nf.push([b, y]); } }
      free = nf;
    }
    return free.filter(([x, y]) => y - x >= 10);
  }
  // greedy auto-plan: returns [{taskId,start,end}]
  function autoPlan(tasks, win, busy, opts = {}) {
    const chunk = opts.chunk || 45, gap = opts.gap || 5;
    const free = freeIntervals(win, busy).map(x => x.slice());
    const plan = [];
    for (const t of tasks) {
      let need = t.need;
      for (const iv of free) {
        while (need > 0 && iv[1] - iv[0] >= 10) {
          const len = Math.min(chunk, need, iv[1] - iv[0]);
          plan.push({ taskId: t.id, start: iv[0], end: iv[0] + len });
          need -= len; iv[0] += len + gap;
        }
        if (need <= 0) break;
      }
    }
    return plan;
  }

  return { pad, ymd, parse, addDays, dow, diffDays, mins, fmtTime, fmtTime24, toMin, fmtDate, fmtDur, MON, DOW, DOWL, setConfig, cls, allClasses, quarters, quarterOf, inRecess, dayInfo, isSchool, isRotation, nextSchoolDay, prevSchoolDay, nextLetterDay, blocksFor, segmentsFor, nowNext, meetingsOn, nextMeetings, nextClass, policyFlag, eventsOn, TYPES, isAssessment, remaining, parseQuick, freeIntervals, autoPlan };
})();
if (typeof module !== 'undefined') module.exports = { Core, SCHOOL };
