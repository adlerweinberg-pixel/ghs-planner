/* ============================================================
   GHS PLANNER: BUDDY (original pixel cardinal)
   - Procedural pixel rig on a 48x48 grid: tail, body, wing, head,
     crest, mask, beak, eyes, cheeks, feet, accessories, then a
     1px outline pass. Every pose is the rig with different params.
   - Clip-based animation at 12fps for the pixels, plus 60fps spring
     physics on the wrapper (jumps, squash/stretch, spins, drag).
   - Mood engine from your real data: overdue -> sad, test tomorrow
     -> worried, late night/weekend -> sleepy, focus timer -> focus,
     lots done -> happy.
   ============================================================ */
const BD_DEF = { on: true, user: ME.NAME, name: 'Red', size: 3, greet: true, talk: 'normal', sound: false, corner: 'br' };
const bd = () => Object.assign({}, BD_DEF, st().prefs.buddy || {});
const PAL = { R: '#d7263d', r: '#a3162a', L: '#f2625a', K: '#1a1416', W: '#ffffff', O: '#f6a03c', o: '#d9772b', B: '#8e2b22', b: '#5c1a14', T: '#7d241c', t: '#561811', F: '#4a3428', Y: '#f5c542', y: '#c99a1b', C: '#74c0fc', G: '#c6ccd4', g: '#8a929c', P: '#ff7aa2', N: '#2b2d42', n: '#4a4e69', S: '#fff3b0', V: '#9775fa', X: '#3a0d10', H: '#8d96a2', h: '#5c6470' };
const BG = 48, OX = 8, OY = 14;   // grid size, bird origin inside the grid

// ---------- pixel buffer helpers
function newBuf() { return new Array(BG * BG).fill(null); }
const put = (buf, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < BG && y < BG && c) buf[y * BG + x] = c; };
const ell = (cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) fn(x, y); };
const sprite = (buf, x0, y0, rows, map) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') put(buf, x0 + i, y0 + j, map ? map[ch] || ch : ch); }));

// ---------- the rig: draws the cardinal from parameters
// rig = { by, hx, hy, crest, eyes, lx, ly, beak, wing, feet, cheeks, acc }
function drawBird(rig) {
  const buf = newBuf(), X = (x) => OX + x, Y = (y) => OY + y + (rig.by || 0);
  // tail (behind body), angled down-right
  for (let y = 23; y <= 31; y++) { const a = 21 + (y - 23) * 0.9, b = 24 + (y - 23) * 1.15; for (let x = Math.floor(a); x <= Math.ceil(b); x++) put(buf, X(x), Y(y), (x <= a + .6 || y === 31) ? 't' : 'T'); }
  // body
  ell(16, 20, 9, 8 - (rig.puff ? -1 : 0), (x, y) => { const s = (x - 16) * .6 + (y - 20); put(buf, X(x), Y(y), s > 4.5 ? 'r' : (x - 16) + (y - 20) < -9 ? 'L' : 'R'); });
  // wing (near side)
  const w = rig.wing || 'fold';
  if (w === 'fold') ell(19.5, 20, 5, 5, (x, y) => put(buf, X(x), Y(y), y >= 23 && (x + y) % 2 === 0 ? 'b' : y <= 16 ? 'r' : 'B'));
  else if (w === 'mid') ell(21, 15.5, 5.5, 3.5, (x, y) => put(buf, X(x), Y(y), y >= 17 && (x % 2 === 0) ? 'b' : 'B'));
  else ell(22, 10, 3.2, 6, (x, y) => put(buf, X(x), Y(y), y <= 6 && (x + y) % 2 === 0 ? 'b' : 'B'));
  // head
  const hcx = 13 + (rig.hx || 0), hcy = 11 + (rig.hy || 0), H = (dx, dy, c) => put(buf, X(hcx + dx), Y(hcy + dy), c);
  ell(hcx, hcy, 6, 6, (x, y) => put(buf, X(x), Y(y), (x - hcx) + (y - hcy) < -6 ? 'L' : (x - hcx) * .5 + (y - hcy) > 4 ? 'r' : 'R'));
  // crest
  const crest = { up: [[-7, -1, 2], [-8, 0, 2], [-9, 1, 3], [-10, 2, 3], [-11, 3, 3]], perk: [[-7, -1, 2], [-8, 0, 2], [-9, 0, 3], [-10, 1, 3], [-11, 2, 4], [-12, 3, 4]], droop: [[-7, -1, 3], [-8, 1, 4], [-7, 4, 6], [-6, 6, 7], [-5, 7, 7]] }[rig.crest || 'up'];
  crest.forEach(([dy, a, b]) => { for (let dx = a; dx <= b; dx++) H(dx, dy, dy <= -10 || dx === b ? 'r' : 'R'); });
  // black face mask around the beak and chin
  [[0, -6, -3], [1, -6, -2], [2, -6, -2], [3, -5, -2], [4, -4, -3]].forEach(([dy, a, b]) => { for (let dx = a; dx <= b; dx++) H(dx, dy, 'K'); });
  // beak
  if (rig.beak === 'open') { [[-9, 0], [-8, 0], [-7, 0], [-6, 0]].forEach(([a, b]) => H(a, b, 'O')); [[-8, 2], [-7, 2], [-6, 2]].forEach(([a, b]) => H(a, b, 'o')); H(-8, 1, 'K'); H(-7, 1, 'K'); }
  else { [[-8, 1], [-7, 0], [-7, 1], [-6, 0], [-6, 1], [-9, 1]].forEach(([a, b]) => H(a, b, 'O')); [[-8, 2], [-7, 2], [-6, 2]].forEach(([a, b]) => H(a, b, 'o')); }
  // eyes: 4x4 so expressions read at small sizes
  const ex = -3, ey = -2, e = rig.eyes || 'open', lx = rig.lx ?? 0, ly = rig.ly ?? 0;
  const box = (h0, h1) => { for (let dy = h0; dy <= h1; dy++) for (let dx = -2; dx <= 1; dx++) H(ex + dx, ey + dy, 'W'); };
  const pup = (px, py) => { H(px, py, 'K'); H(px + 1, py, 'K'); H(px, py + 1, 'K'); H(px + 1, py + 1, 'K'); };
  if (e === 'open' || e === 'focus' || e === 'worried') { box(-2, 1); pup(ex - 2 + lx * 2, ey - 1 + ly);
    if (e === 'focus') { H(ex - 2, ey - 3, 'K'); H(ex - 1, ey - 3, 'K'); H(ex, ey - 4, 'K'); H(ex + 1, ey - 4, 'K'); }
    if (e === 'worried') { H(ex - 2, ey - 4, 'K'); H(ex - 1, ey - 4, 'K'); H(ex, ey - 3, 'K'); H(ex + 1, ey - 3, 'K'); } }
  else if (e === 'blink') { for (let dx = -2; dx <= 1; dx++) H(ex + dx, ey, 'K'); }
  else if (e === 'happy') { H(ex - 2, ey, 'K'); H(ex - 1, ey - 1, 'K'); H(ex, ey - 1, 'K'); H(ex + 1, ey, 'K'); }
  else if (e === 'sleepy') { H(ex - 2, ey - 1, 'K'); H(ex - 1, ey, 'K'); H(ex, ey, 'K'); H(ex + 1, ey - 1, 'K'); }
  else if (e === 'sad') { box(-1, 1); pup(ex - 2, ey); H(ex - 2, ey - 3, 'K'); H(ex - 1, ey - 3, 'K'); H(ex, ey - 2, 'K'); H(ex + 1, ey - 2, 'K'); }
  else if (e === 'surprised') { box(-2, 1); H(ex - 1, ey - 1, 'K'); H(ex, ey - 1, 'K'); H(ex - 1, ey, 'K'); H(ex, ey, 'K'); H(ex - 2, ey - 3, 'K'); H(ex + 1, ey - 3, 'K'); }
  if (rig.cheeks) { H(-1, 1, 'P'); H(0, 1, 'P'); H(-1, 2, 'P'); }
  // feet
  if (rig.feet === 'tuck') { put(buf, X(13), Y(29), 'F'); put(buf, X(18), Y(29), 'F'); }
  else [[13, 29], [13, 30], [12, 30], [14, 30], [18, 29], [18, 30], [17, 30], [19, 30]].forEach(([x, y]) => put(buf, X(x), Y(y), 'F'));
  // accessories
  const acc = rig.acc || [];
  if (acc.includes('book')) sprite(buf, X(4), Y(20), ['NNNNNN', 'NSSSSN', 'NSSnSN', 'NSSSSN', 'NNNNNN']);
  if (acc.includes('phones')) { [[-4, -6], [-3, -7], [-2, -7], [-1, -7], [0, -7], [1, -7], [2, -7], [3, -7], [4, -6], [5, -5], [5, -4], [6, -3]].forEach(([a, b]) => H(a, b, 'N')); for (let dy = -2; dy <= 1; dy++) for (let dx = 5; dx <= 6; dx++) H(dx, dy, dy === -2 ? 'n' : 'N'); }
  if (acc.includes('crown')) { for (let dx = -5; dx <= -1; dx++) H(dx, -7, 'Y'); [-5, -3, -1].forEach(dx => H(dx, -8, 'Y')); H(-3, -7, 'P'); H(-5, -6, 'y'); H(-1, -6, 'y'); }
  if (acc.includes('hat')) { [[-6, -5, -1, 'V'], [-7, -4, -2, 'Y'], [-8, -4, -2, 'V'], [-9, -3, -3, 'Y']].forEach(([dy, a, b, c]) => { for (let dx = a; dx <= b; dx++) H(dx, dy, c); }); H(-3, -10, 'P'); }
  // outline pass: dark edge around the bird silhouette
  const out = buf.slice();
  for (let y = 0; y < BG; y++) for (let x = 0; x < BG; x++) if (!buf[y * BG + x]) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const xx = x + a, yy = y + b; return xx >= 0 && yy >= 0 && xx < BG && yy < BG && buf[yy * BG + xx]; }); if (n) out[y * BG + x] = 'X'; }
  return out;
}

// ---------- particles (drawn after the bird, no outline)
const PSPR = {
  heart: ['.P.P.', 'PPPPP', '.PPP.', '..P..'], spark: ['..Y..', '.YSY.', 'YSSSY', '.YSY.', '..Y..'], spark2: ['.Y.', 'YSY', '.Y.'],
  z: ['NNN', '..N', '.N.', 'NNN'], drop: ['C', 'C'], bang: ['YY', 'YY', 'YY', '..', 'YY'], note: ['.KK', '.K.', 'KK.'],
  cloud: ['..HHHH...', '.HHHHHHH.', 'HHhHHHHhH', '.hhhhhhhh'], sweat: ['.C', 'CC', 'CC'], q: ['YYY', '..Y', '.Y.', '...', '.Y.'],
};
const CONF = ['R', 'Y', 'C', 'P', 'V', 'O'];

// ---------- buddy controller
const Buddy = {
  el: null, cv: null, ctx: null, bub: null, clip: null, t0: 0, lastDraw: 0, frame: null,
  phys: { y: 0, vy: 0, sx: 1, sy: 1, vsx: 0, vsy: 0, rot: 0, x: null, yPos: null, tx: 0, ty: 0, vx: 0, vyp: 0 },
  parts: [], mood: 'neutral', blinkAt: 0, fidgetAt: 0, look: [0, 0], lastOverdue: null, lastCheck: 0, talking: 0, drag: null, said: {}, focus: false, hover: false,

  init() {
    if (this.el) return;
    const el = document.createElement('div'); el.id = 'buddy'; el.className = 'buddy';
    el.innerHTML = `<div class="bwrap" role="button" tabindex="0" aria-label="${h(bd().name)}, your planner buddy. Click for a summary."><div class="bshadow"></div><canvas width="${BG}" height="${BG}"></canvas></div><div class="bubble" role="status" aria-live="polite" hidden></div>`;
    document.body.appendChild(el);
    this.el = el; this.wrap = el.querySelector('.bwrap'); this.cv = el.querySelector('canvas'); this.ctx = this.cv.getContext('2d'); this.bub = el.querySelector('.bubble');
    this.wrap.addEventListener('pointerdown', e => this.down(e));
    this.wrap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.poke(); } });
    this.wrap.addEventListener('pointerenter', () => { this.hover = true; }); this.wrap.addEventListener('pointerleave', () => { this.hover = false; });
    this.bub.addEventListener('click', e => { const b = e.target.closest('[data-bact]'); if (!b) return; const a = b.dataset.bact; this.hideBubble(); if (a === 'plan') go('focus'); else if (a === 'today') go('today'); else if (a === 'tasks') { ui.tf.status = 'open'; go('tasks'); } });
    this.bub.addEventListener('pointerenter', () => { this.bubHover = true; }); this.bub.addEventListener('pointerleave', () => { this.bubHover = false; });
    this.apply(); this.updateMood(true);
    window.addEventListener('resize', () => { this.el.style.setProperty('--bs', this.scale()); this.placeTarget(false); });
    this.fidgetAt = performance.now() + 6000; this.blinkAt = performance.now() + 2500;
    if (bd().greet) setTimeout(() => { this.play('wave'); this.say(this.greeting(), { actions: true, ms: 14000, force: true }); }, 900);
  },
  apply() {
    const b = bd(); if (!this.el) return;
    this.el.hidden = !b.on; this.el.style.setProperty('--bs', this.scale());
    this.el.dataset.corner = b.corner; this.placeTarget(true);
  },
  scale() { return innerWidth <= 600 ? Math.min(2, bd().size) : bd().size; },
  size() { return BG * this.scale(); },
  placeTarget(snap) {
    const s = this.size(), m = 14, mob = innerWidth <= 860, bot = mob ? 92 : 14, c = bd().corner;
    const z = this.scale(), zz = ui.zoom || 1, rail = $('.rail'), railW = rail && rail.offsetParent ? rail.offsetWidth * zz : 0, topH = ($('.top') ? $('.top').offsetHeight * zz : 60);
    const tx = c[1] === 'l' ? railW + m - 7 * z : innerWidth - s - m + 6 * z, ty = c[0] === 't' ? topH + 6 - 12 * z : innerHeight - s - bot + 2 * z;
    this.phys.tx = tx; this.phys.ty = ty; if (snap || this.phys.x == null) { this.phys.x = tx; this.phys.yPos = ty; }
  },

  // ---------- clips: (t seconds) -> rig params; dur in seconds
  clips: {
    wave: { dur: 1.7, f(t, B) { const up = Math.floor(t / .16) % 2; return { wing: up ? 'up' : 'mid', eyes: 'happy', crest: 'perk', beak: t < .5 ? 'open' : 'closed', cheeks: true }; }, start(B) { B.jump(4); } },
    hop: { dur: 1.0, f(t) { return { wing: t > .1 && t < .7 ? (Math.floor(t / .08) % 2 ? 'up' : 'mid') : 'fold', eyes: 'happy', crest: 'perk', feet: t > .12 && t < .7 ? 'tuck' : 'stand', cheeks: true }; }, start(B) { B.squash(1.2, .8); setTimeout(() => B.jump(9), 110); B.burst('heart', 2); } },
    celebrate: { dur: 2.6, f(t) { return { wing: Math.floor(t / .07) % 2 ? 'up' : 'mid', eyes: 'happy', crest: 'perk', beak: Math.floor(t / .25) % 2 ? 'open' : 'closed', feet: 'tuck', cheeks: true }; },
      start(B) { B.squash(1.25, .75); setTimeout(() => B.jump(10), 100); setTimeout(() => { B.jump(12); B.spin(); }, 900); setTimeout(() => B.jump(7), 1800); B.confetti(26); B.burst('spark', 4); setTimeout(() => B.burst('spark', 3), 900); B.chirp(3); } },
    sad: { dur: 2.8, f(t) { return { eyes: 'sad', crest: 'droop', wing: 'fold', by: t > .3 ? 1 : 0, hy: t > .3 ? 1 : 0 }; }, start(B) { B.squash(1.1, .88); B.tear(); setTimeout(() => B.tear(), 900); } },
    nod: { dur: .9, f(t) { const n = Math.floor(t / .15) % 2; return { hy: n, eyes: 'happy', beak: n ? 'open' : 'closed', crest: 'up' }; } },
    peck: { dur: 1.3, f(t) { const n = Math.floor(t / .2) % 2; return { hx: n ? -1 : 0, hy: n ? 2 : 0, eyes: n ? 'blink' : 'open', beak: n ? 'open' : 'closed' }; } },
    surprised: { dur: .9, f(t) { return { eyes: 'surprised', crest: 'perk', wing: t < .4 ? 'up' : 'mid', beak: 'open' }; }, start(B) { B.jump(5); B.add('bang', 30, 8, 0, -.2, 900); } },
    spin: { dur: 1.1, f() { return { eyes: 'happy', wing: 'up', crest: 'perk', feet: 'tuck' }; }, start(B) { B.jump(10); B.spin(); B.chirp(1); } },
    preen: { dur: 1.2, f(t) { const n = Math.floor(t / .12) % 2; return { wing: 'mid', hx: 3, hy: 2, eyes: 'blink', beak: n ? 'open' : 'closed' }; } },
    look: { dur: 1.6, f(t) { return { lx: t < .8 ? 0 : 1, ly: 0, hx: t < .8 ? -1 : 1 }; } },
    shake: { dur: .7, f(t) { return { hx: Math.floor(t / .07) % 2 ? -1 : 1, eyes: 'blink', crest: 'up' }; } },
  },
  play(name) { if (stillMode() && ['spin', 'celebrate'].includes(name)) name = 'nod'; const c = this.clips[name]; if (!c) return; this.clip = { c, name, t0: performance.now() }; if (c.start && !stillMode()) c.start(this); else if (c.start && name === 'sad') this.tear(); },

  // ---------- physics helpers
  jump(v) { if (stillMode()) return; this.phys.vy = -v * .75 * Math.sqrt(bd().size / 3); this.phys.vsy += .08; },
  squash(sx, sy) { if (stillMode()) return; this.phys.sx = sx; this.phys.sy = sy; },
  spin() { if (stillMode()) return; this.phys.rot = 360; },

  // ---------- particles
  add(type, x, y, vx, vy, life, col) { this.parts.push({ type, x, y, vx, vy, life, t0: performance.now(), col }); },
  burst(type, n) { for (let i = 0; i < n; i++) this.add(type, 14 + Math.random() * 20, 12 + Math.random() * 8, (Math.random() - .5) * .5, -.35 - Math.random() * .3, 1100 + Math.random() * 500); },
  confetti(n) { for (let i = 0; i < n; i++) this.add('px', 24, 20, (Math.random() - .5) * 1.6, -1 - Math.random() * 1.2, 1500 + Math.random() * 600, CONF[i % CONF.length]); },
  tear() { this.add('drop', OX + 9, OY + 11, -.05, .25, 1300); },

  // ---------- mood from real data
  updateMood(silent) {
    const td = TODAY(), now = NOW(), hr = now.getHours() + now.getMinutes() / 60, info = C.dayInfo(td);
    const over = openTasks().filter(isOver), nsd = C.nextSchoolDay(td);
    const testSoon = openTasks().some(t => C.isAssessment(t) && t.due === nsd);
    const doneToday = tasks().filter(t => t.done && t.doneAt && C.ymd(new Date(t.doneAt)) === td).length;
    const tn = tonightTasks(td);
    let m = 'neutral';
    if (this.focus) m = 'focus';
    else if (over.length) m = 'sad';
    else if (hr >= 22.5 || hr < 6) m = 'sleepy';
    else if (testSoon) m = 'worried';
    else if (doneToday >= 2 || (doneToday && !tn.length)) m = 'happy';
    else if ((info.type === 'weekend' || info.type === 'closed') && hr < 10) m = 'sleepy';
    this.mood = m;
    // accessories
    const doneDays = new Set(tasks().filter(t => t.done && t.doneAt).map(t => C.ymd(new Date(t.doneAt))));
    let streak = 0, d = doneDays.has(td) ? td : C.addDays(td, -1); while (doneDays.has(d)) { streak++; d = C.addDays(d, -1); }
    this.acc = [];
    if (this.focus) this.acc.push('phones', 'book');
    if (streak >= 5) this.acc.push('crown');
    if (!this.focus && (info.er || SCHOOL.MILESTONES.some(x => x.date === td) || td === SCHOOL.LAST_DAY)) this.acc.push('hat');
    // newly overdue -> sad reaction
    if (this.lastOverdue != null && over.length > this.lastOverdue && !silent) { const t = over.sort(byDue)[over.length - 1]; this.play('sad'); this.say(pick([`${t.title} slipped past its due date.`, `Oh no. ${t.title} is overdue.`, `We missed ${t.title}. Want to knock it out now?`]), { level: 1 }); }
    this.lastOverdue = over.length;
  },

  // ---------- speech
  say(text, o = {}) {
    const talk = bd().talk, lvl = o.level ?? 2;
    if (!o.force && (talk === 'quiet' && lvl > 1 || talk === 'normal' && lvl > 2)) return;
    if (!bd().on) return;
    const b = this.bub; clearTimeout(this._bt); clearInterval(this._ti);
    b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    b.innerHTML = `<div class="btxt"></div>${o.actions ? `<div class="bact"><button class="btn sm pri" data-bact="today">Show me</button><button class="btn sm" data-bact="plan">Plan tonight</button><button class="btn sm ghost" data-bact="close">Thanks</button></div>` : ''}`;
    const tx = b.querySelector('.btxt'); let i = 0; this.talking = performance.now() + Math.min(2500, text.length * 28);
    if (stillMode()) tx.textContent = text; else this._ti = setInterval(() => { i += 2; tx.textContent = text.slice(0, i); if (i >= text.length) clearInterval(this._ti); }, 28);
    const hide = () => { if (this.bubHover) { this._bt = setTimeout(hide, 1500); return; } this.hideBubble(); };
    this._bt = setTimeout(hide, o.ms || Math.max(4200, text.length * 70));
    this.chirp(1);
  },
  hideBubble() { this.bub.classList.remove('show'); setTimeout(() => { if (!this.bub.classList.contains('show')) this.bub.hidden = true; }, 250); },
  greeting() {
    const td = TODAY(), now = NOW(), hr = now.getHours(), info = C.dayInfo(td), u = bd().user || 'there';
    const hi = hr < 12 ? `Morning, ${u}!` : hr < 17 ? `Hey ${u}!` : `Evening, ${u}.`;
    const parts = [hi];
    if (info.letter) parts.push(`Day ${info.letter}${info.er ? ', early release' : ''}.`); else if (info.type === 'exam') parts.push(`${info.labels[0]} today. You've got this.`); else if (info.labels[0]) parts.push(`${info.labels[0]}, no school.`);
    const dueT = openTasks().filter(t => t.due === td), tn = tonightTasks(td), over = openTasks().filter(isOver), nsd = C.nextSchoolDay(td);
    const mins = tn.reduce((a, t) => a + C.remaining(t), 0);
    if (over.length) parts.push(`${over.length} overdue (${over.slice(0, 2).map(t => t.title).join(', ')}).`);
    if (dueT.length) parts.push(`${dueT.length} to turn in today.`);
    if (tn.length) parts.push(`You've got ${tn.length} thing${tn.length > 1 ? 's' : ''} due ${nsd && C.diffDays(td, nsd) === 1 ? 'tomorrow' : C.DOWL[C.dow(nsd)]} (${C.fmtDur(mins)}).`);
    else if (!dueT.length && !over.length) parts.push(`Nothing due ${nsd && C.diffDays(td, nsd) === 1 ? 'tomorrow' : 'next class day'}. Nice.`);
    const test = openTasks().filter(t => C.isAssessment(t) && t.due >= td).sort(byDue)[0];
    if (test && C.diffDays(td, test.due) <= 3) parts.push(`${C.cls(test.classId)?.short || ''} ${C.TYPES[test.type].label.toLowerCase()} ${C.diffDays(td, test.due) === 0 ? 'today' : C.diffDays(td, test.due) === 1 ? 'tomorrow' : 'on ' + C.DOWL[C.dow(test.due)]}.`.trim());
    const nn = C.nowNext(now); if (nn.state === 'before' && nn.next.kind === 'class') parts.push(`${C.cls(nn.next.classId).short} starts in ${Math.ceil(nn.startsIn)} min, Rm ${C.cls(nn.next.classId).room}.`);
    return parts.join(' ');
  },

  // ---------- events from the app
  on(ev, t) {
    if (!this.el || !bd().on) return;
    const td = TODAY();
    if (ev === 'done') {
      const left = tonightTasks(td).length, dueLeft = openTasks().filter(x => x.due === td).length;
      if (!left && !dueLeft && !openTasks().some(isOver)) { this.play('celebrate'); this.say(pick(['That\'s everything for tomorrow!', 'Clean slate. Go do something fun.', 'All done. Proud of you.']), { level: 1 }); }
      else { this.play(Math.random() < .25 ? 'spin' : 'hop'); this.say(pick([`Nice. ${left} left for tomorrow.`, `One down, ${left} to go.`, `Checked off. ${left ? left + ' left.' : ''}`.trim(), 'Crushed it.']), { level: 2 }); }
      this.chirp(2);
    } else if (ev === 'undone') { this.play('surprised'); }
    else if (ev === 'added') { this.play('nod'); this.say(pick([`Got it, due ${dueLabel(t)}.`, `Noted: ${t.title}, ${dueLabel(t)}.`]), { level: 2 }); }
    else if (ev === 'deleted') { this.play('shake'); }
    else if (ev === 'focusStart') { this.focus = true; this.updateMood(true); this.play('nod'); this.say('Headphones on. Let\'s lock in.', { level: 2 }); }
    else if (ev === 'focusStop') { this.focus = false; this.updateMood(true); }
    else if (ev === 'focusDone') { this.focus = false; this.updateMood(true); this.play('celebrate'); this.say(`${t} focused minutes logged. Take a breather.`, { level: 1 }); }
    setTimeout(() => this.updateMood(), 50);
  },
  poke() {
    const r = Math.random(); this.play(r < .3 ? 'spin' : r < .6 ? 'hop' : r < .8 ? 'surprised' : 'preen');
    this.say(this.greeting(), { actions: true, ms: 12000, force: true }); this.chirp(2);
  },

  // ---------- drag to any corner
  down(e) {
    e.preventDefault(); this.wrap.setPointerCapture(e.pointerId);
    const s = { x: e.clientX, y: e.clientY, px: this.phys.x, py: this.phys.yPos, moved: false, lx: e.clientX };
    // picked up: holding him (or starting to drag) makes him flap and squirm
    const pickUp = () => { if (this.picked) return; this.picked = performance.now(); this.el.classList.add('picked'); this.hideBubble(); this.clip = null; this.chirp(2); };
    s.hold = setTimeout(pickUp, 220);
    const mv = ev => { const dx = ev.clientX - s.x, dy = ev.clientY - s.y; this.dragVX = (this.dragVX || 0) * .6 + (ev.clientX - s.lx) * .4; s.lx = ev.clientX;
      if (!s.moved && Math.hypot(dx, dy) > 6) { s.moved = true; this.el.classList.add('dragging'); pickUp(); }
      if (s.moved) { this.phys.x = s.px + dx; this.phys.yPos = s.py + dy; this.phys.tx = this.phys.x; this.phys.ty = this.phys.yPos; } };
    const upf = ev => { clearTimeout(s.hold); this.wrap.removeEventListener('pointermove', mv); this.wrap.removeEventListener('pointerup', upf); this.wrap.removeEventListener('pointercancel', upf);
      const wasPicked = !!this.picked; this.picked = 0; this.dragVX = 0; this.el.classList.remove('dragging', 'picked');
      if (s.moved) { const cx = this.phys.x + this.size() / 2, cy = this.phys.yPos + this.size() / 2; const corner = (cy < innerHeight / 2 ? 't' : 'b') + (cx < innerWidth / 2 ? 'l' : 'r'); Store.setPrefs({ buddy: Object.assign({}, bd(), { corner }) }, false, true); this.el.dataset.corner = corner; this.placeTarget(false); this.squash(1.3, .72); this.play('shake'); this.say(pick(['Whoa!', 'Wheee!', 'Put me down gently next time.', 'New spot. I like it.', 'That was fun.']), { level: 3 }); }
      else if (wasPicked) { this.squash(1.25, .78); this.play('shake'); }
      else this.poke(); };
    this.wrap.addEventListener('pointermove', mv); this.wrap.addEventListener('pointerup', upf); this.wrap.addEventListener('pointercancel', upf);
  },

  // ---------- sound (tiny synthesized chirps, off by default)
  chirp(n = 1) {
    if (!bd().sound) return; try {
      const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)());
      for (let i = 0; i < n; i++) { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .11; o.type = 'triangle'; o.frequency.setValueAtTime(1900 + Math.random() * 400, t); o.frequency.exponentialRampToValueAtTime(3200, t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .1); }
    } catch (e) {}
  },

  // ---------- per-frame: called from the main animation loop
  step(ts) {
    if (!this.el || this.el.hidden) return;
    const P = this.phys, still = stillMode();
    // spring the position toward its corner (unless being dragged)
    if (!this.el.classList.contains('dragging')) { P.vx = (P.vx || 0) * .72 + (P.tx - P.x) * .09; P.vyp = (P.vyp || 0) * .72 + (P.ty - P.yPos) * .09; P.x += still ? P.tx - P.x : P.vx; P.yPos += still ? P.ty - P.yPos : P.vyp; }
    // jump physics + squash/stretch springs
    P.vy += .55 * bd().size / 3; P.y += P.vy; if (P.y > 0) { if (P.vy > 2.5) { P.sx = 1 + Math.min(.3, P.vy * .03); P.sy = 1 - Math.min(.28, P.vy * .028); } P.y = 0; P.vy = 0; }
    const air = P.y < -1, ts2 = air ? 1 + Math.min(.18, Math.abs(P.vy) * .02) : 1;
    P.vsx = P.vsx * .7 + ((air ? 1 / ts2 : 1) - P.sx) * .2; P.sx += P.vsx; P.vsy = P.vsy * .7 + (ts2 - P.sy) * .2; P.sy += P.vsy;
    if (P.rot > 0) P.rot = Math.max(0, P.rot - 18);
    this.el.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.yPos.toFixed(1)}px,0)`;
    this.wrap.style.transform = `translateY(${P.y.toFixed(1)}px) rotate(${(360 - P.rot) % 360}deg) scale(${P.sx.toFixed(3)},${P.sy.toFixed(3)})`;
    this.el.style.setProperty('--sh', Math.max(.35, 1 + P.y / 120).toFixed(2));
    // pixel frames at ~12fps
    if (this.picked) { this.wig = Math.sin(ts / 55) * 9 + Math.max(-16, Math.min(16, (this.dragVX || 0) * 1.4)); P.sy += (1.1 - P.sy) * .3; P.sx += (.93 - P.sx) * .3; this.wrap.style.transform = `translateY(-10px) rotate(${this.wig.toFixed(1)}deg) scale(${P.sx.toFixed(3)},${P.sy.toFixed(3)})`; this.el.style.setProperty('--sh', '.45'); }
    if (ts - this.lastDraw < (this.picked ? 50 : 83)) return; this.lastDraw = ts;
    if (ts - this.lastCheck > 10000) { this.lastCheck = ts; this.updateMood(); this.classSoon(); }
    const now = ts, rig = { crest: 'up', eyes: 'open', wing: 'fold', beak: 'closed', feet: 'stand', acc: this.acc || [] };
    // idle layer by mood
    const m = this.mood, bob = Math.floor(now / (m === 'sleepy' || m === 'sad' ? 1100 : 750)) % 2;
    rig.by = bob;
    if (m === 'sad') { rig.crest = 'droop'; rig.eyes = 'sad'; if (Math.random() < .015) this.tear(); if (this.lastOverdue >= 3 && !this.parts.some(p => p.type === 'cloud')) this.add('cloud', 12, 0, 0, 0, 60000); }
    else if (m === 'sleepy') { rig.eyes = 'sleepy'; rig.crest = 'droop'; rig.puff = true; if (Math.random() < .03) this.add('z', 30, 14, .15, -.25, 1600); }
    else if (m === 'worried') { rig.eyes = 'worried'; if (Math.random() < .02) this.add('sweat', OX + 20, OY + 6, 0, .15, 900); }
    else if (m === 'focus') { rig.eyes = 'focus'; }
    else if (m === 'happy') { rig.cheeks = true; if (Math.random() < .01) rig.crest = 'perk'; }
    if (m !== 'sad') this.parts = this.parts.filter(p => p.type !== 'cloud');
    // look toward the pointer (pupil follows)
    const r = this.wrap.getBoundingClientRect(), cx = r.left + r.width * .4, cy = r.top + r.height * .4;
    rig.lx = (F.tmx * (ui.zoom || 1)) > cx + 40 ? 1 : 0; rig.ly = (F.tmy * (ui.zoom || 1)) > cy + 40 ? 1 : 0;
    if (this.hover) { rig.crest = m === 'sad' ? 'droop' : 'perk'; if (m !== 'sleepy' && m !== 'sad') rig.eyes = 'open'; }
    // blink
    if (now > this.blinkAt) { if (now > this.blinkAt + 140) this.blinkAt = now + 2200 + Math.random() * 3800; else if (['open', 'focus', 'worried'].includes(rig.eyes)) rig.eyes = 'blink'; }
    // random fidgets
    if (!this.clip && now > this.fidgetAt && !still) { this.fidgetAt = now + 7000 + Math.random() * 9000; if (m !== 'sleepy') this.play(pick(m === 'sad' ? ['shake', 'look'] : ['peck', 'preen', 'look', 'hop', 'look'])); }
    // talking moves the beak
    if (now < this.talking) rig.beak = Math.floor(now / 120) % 2 ? 'open' : 'closed';
    // active clip overrides
    if (this.clip) { const t = (now - this.clip.t0) / 1000; if (t > this.clip.c.dur) this.clip = null; else Object.assign(rig, this.clip.c.f(t, this)); }
    // picked up: frantic flapping, dangling feet, squirmy face
    if (this.picked) { const k = Math.floor(now / 60); Object.assign(rig, { wing: k % 2 ? 'up' : 'mid', feet: 'tuck', crest: 'perk', beak: Math.floor(now / 140) % 2 ? 'open' : 'closed', eyes: Math.floor(now / 380) % 3 === 2 ? 'blink' : (Math.floor(now / 900) % 2 ? 'surprised' : 'worried'), by: k % 2, hx: Math.floor(now / 160) % 2 ? -1 : 1 });
      if (Math.random() < .25 && !stillMode()) this.add('px', 18 + Math.random() * 16, 22 + Math.random() * 8, (Math.random() - .5) * .9, -.3 - Math.random() * .4, 900, Math.random() < .5 ? 'R' : 'r');
      if (now - this.picked > 1200 && Math.random() < .02) this.add('sweat', OX + 20, OY + 6, 0, .15, 700); }
    this.render(rig, now);
  },
  render(rig, now) {
    const buf = drawBird(rig);
    // particles
    this.parts = this.parts.filter(p => now - p.t0 < p.life);
    for (const p of this.parts) {
      const k = (now - p.t0) / 16.7; const x = p.x + p.vx * k, y = p.y + p.vy * k + (p.type === 'px' ? .012 * k * k : 0);
      if (p.type === 'px') put(buf, x, y, p.col);
      else if (p.type === 'cloud') { sprite(buf, 14 + Math.round(Math.sin(now / 900)), 2, PSPR.cloud); for (let i = 0; i < 3; i++) { const k = (now / 70 + i * 7) % 10; put(buf, 15 + i * 3 + Math.round(Math.sin(now / 900)), 6 + k, 'C'); } }
      else sprite(buf, x, y, PSPR[p.type]);
    }
    const ctx = this.ctx; ctx.clearRect(0, 0, BG, BG);
    for (let i = 0; i < buf.length; i++) if (buf[i]) { ctx.fillStyle = PAL[buf[i]]; ctx.fillRect(i % BG, (i / BG) | 0, 1, 1); }
  },
  classSoon() {
    const nn = C.nowNext(NOW()); if (!nn.next || nn.next.kind !== 'class') return;
    const mins = nn.state === 'in' ? nn.next.start - C.mins(NOW()) : nn.startsIn; const k = TODAY() + nn.next.start;
    if (mins > 0 && mins <= 3 && !this.said[k]) { this.said[k] = 1; const c = C.cls(nn.next.classId); this.play('surprised'); this.say(`${c.short} in ${Math.ceil(mins)} min. Room ${c.room}.`, { level: 3 }); }
  },
};
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- settings section
function buddySection() {
  const b = bd();
  return `${sToggle('bd', 'on', 'Show buddy', `${h(b.name)} lives in the corner, reacts to what you do, and gets sad when assignments slip.`, b.on)}
  ${sRow('Buddy name', 'What your cardinal is called.', `<input class="input" data-bdt="name" value="${h(b.name)}" maxlength="16" style="max-width:180px" aria-label="Buddy name">`)}
  ${sRow('Your name', 'What he calls you in greetings.', `<input class="input" data-bdt="user" value="${h(b.user)}" maxlength="24" style="max-width:180px" aria-label="Your name">`)}
  ${sSlider('bds', 'size', 'Size', 'How big he is on screen.', 2, 5, 'x', b.size)}
  ${sSeg('bd-talk', 'Talkativeness', 'Quiet: greetings and big moments. Normal: reacts to tasks. Chatty: also class reminders.', [['quiet', 'Quiet'], ['normal', 'Normal'], ['chatty', 'Chatty']], b.talk)}
  ${sToggle('bd', 'greet', 'Greeting when you open the app', 'A quick rundown of today: letter day, what\'s due, tests coming up.', b.greet)}
  ${sToggle('bd', 'sound', 'Chirps', 'Tiny synthesized chirps when he talks or celebrates.', b.sound)}
  ${sRow('Try him out', 'Preview his moves.', `<div class="rowx">${[['celebrate', 'Celebrate'], ['hop', 'Hop'], ['sad', 'Sad'], ['spin', 'Spin'], ['wave', 'Wave']].map(([k, l]) => `<button class="btn sm" data-act="bd-play" data-v="${k}">${l}</button>`).join('')}</div>`, true)}`;
}
function bindBuddy(root) {
  $$('[data-bdc]', root).forEach(i => i.addEventListener('change', () => { setBuddy({ [i.dataset.bdc]: i.checked }); }));
  $$('[data-bdt]', root).forEach(i => i.addEventListener('change', () => setBuddy({ [i.dataset.bdt]: i.value.trim() || BD_DEF[i.dataset.bdt] })));
  $$('[data-bds]', root).forEach(i => { i.addEventListener('input', () => { $('#v-' + i.dataset.bds, root).textContent = i.value + 'x'; setBuddy({ size: +i.value }, true); }); i.addEventListener('change', () => setBuddy({ size: +i.value })); });
}
function setBuddy(patch, quiet) { st().prefs.buddy = Object.assign({}, bd(), patch); Buddy.apply(); if (!quiet) Store.setPrefs({ buddy: st().prefs.buddy }, false, true); }
window.__ghs = { drawBird, PAL, BG, Buddy, setUI, setAppearance, setBuddy };
