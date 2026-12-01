// gen-schedule.js
// Precomputes every day of the school year from the planner's own data and logic
// (planner/src/personal.js + school.js + core.js) into Widget/schedule.json, so the
// Mac widget always shows exactly what the planner shows.
//   node gen-schedule.js
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'planner', 'src');
const personal = fs.existsSync(path.join(SRC, 'personal.js')) ? 'personal.js' : 'personal.example.js';
if (personal === 'personal.example.js') console.warn('NOTE: planner/src/personal.js not found, using the EXAMPLE schedule.');

const code = [personal, 'school.js', 'core.js']
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\nreturn { SCHOOL, Core };';
const { SCHOOL: S, Core: C } = new Function(code)();
C.setConfig({ hideLunchS2: true, kickoff: true });

// Walk every calendar day from the first day of school to the last possible snow make-up day.
const days = {};
for (let d = S.FIRST_DAY; d <= S.LAST_SNOW_DAY; d = C.addDays(d, 1)) {
  const i = C.dayInfo(d);
  if (i.type === 'school') {
    days[d] = {
      t: 's', L: i.letter, q: i.quarter, lb: i.labels, er: i.er ? 1 : 0,
      // segments: [kind, classId, period, start, end, wave, title] (minutes after midnight)
      g: C.segmentsFor(d).map(g => [g.kind, g.classId || '', g.period || 0, g.start, g.end, g.wave || 0, g.title || '']),
      // blocks: [period, classId, start, end, lunchStart, lunchEnd, wave, lunchNote]
      b: C.blocksFor(d).map(b => [b.period, b.classId || '', b.start, b.end, b.lunch ? b.lunch[0] : -1, b.lunch ? b.lunch[1] : -1, b.wave || 0, b.lunchNote || '']),
    };
  } else if (i.type !== 'weekend' && i.type !== 'summer') {
    days[d] = { t: i.type, lb: i.labels, q: i.quarter };   // holidays, closures, exam days
  }
}

const classes = {};
Object.entries(S.CLASSES).forEach(([id, c]) => { classes[id] = { n: c.name, s: c.short, r: c.room, t: c.teacher, c: c.color }; });

const out = { first: S.FIRST_DAY, last: S.LAST_DAY, classes, days };
fs.writeFileSync(path.join(__dirname, 'Widget', 'schedule.json'), JSON.stringify(out));
console.log(`Widget/schedule.json: ${Object.keys(days).length} days, ${Object.keys(classes).length} classes (from ${personal})`);
