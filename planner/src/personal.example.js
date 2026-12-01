/* ============================================================
   PERSONAL SCHEDULE (EXAMPLE: made-up classes)
   Everything here is specific to one student. School-wide data
   (letter days, bell times, closures, exams) is in school.js.

   How to fill this in (or ask Claude to, see SETUP.md):
   - CLASSES: one entry per class. The id (left side) is any short
     lowercase word. wave = your Semester 1 lunch wave, set by the
     ROOM of the class you have in the 12:00 block:
       1 = 700s (Art) + 900s (Science)   2 = 100s (Bella) + 200s (Clark)
       3 = 300s (Folsom) + 400s (Sheldon) 4 = 500s (Cantor), 600s, PE/Health
     keys = words that quick-add recognises ("calc hw due fri").
     period = the period number Aspen lists for the class.
   - CORE: which class is in each of the 6 blocks on each letter
     day (A-H), top to bottom, as Aspen's schedule grid shows it.
     Use _ for a free block.
   - ELECTIVES: quarter-only classes (like Health) that drop into a
     block for one quarter. { B: [[3, 'health']] } means "on B days,
     block 3 is health" for that quarter.
   - EXAMS: AP exam dates for your AP classes (College Board 2027).
   ============================================================ */
const ME = (() => {
  const _ = null;
  const NAME = 'Friend';   // what Red the buddy calls you

  const CLASSES = {
    bio:     { name: 'AP Biology', short: 'Bio', teacher: 'Example Teacher', room: '930', period: 1, code: '', wave: 1, color: '#2b8a3e', ap: true, keys: ['bio','biology'] },
    lang:    { name: 'AP English Language', short: 'Lang', teacher: 'Example Teacher', room: '412', period: 2, code: '', wave: 3, color: '#c2255c', ap: true, keys: ['lang','english','ela'] },
    precalc: { name: 'Honors Precalculus', short: 'Precalc', teacher: 'Example Teacher', room: '520', period: 3, code: '', wave: 4, color: '#3b5bdb', keys: ['precalc','math'] },
    apush:   { name: 'AP US History', short: 'APUSH', teacher: 'Example Teacher', room: '233', period: 4, code: '', wave: 2, color: '#a0522d', ap: true, keys: ['apush','history','ush'] },
    spanish: { name: 'Spanish 4 Honors', short: 'Spanish', teacher: 'Example Teacher', room: '125', period: 5, code: '', wave: 2, color: '#e8590c', keys: ['spanish','span'] },
    chem:    { name: 'Honors Chemistry', short: 'Chem', teacher: 'Example Teacher', room: '912', period: 6, code: '', wave: 1, color: '#0c8599', keys: ['chem','chemistry','lab'] },
    health:  { name: 'Health & Safety Ed 11', short: 'Health', teacher: 'Example Teacher', room: '639', period: 7, code: '', wave: 4, color: '#e67700', keys: ['health'] },
  };

  // CORE[letter] = class in blocks 1..6 (top to bottom on that letter day)
  const CORE = {
    A: ['bio','lang','precalc','apush','spanish',_],
    B: ['lang','bio',_,'chem','apush','precalc'],
    C: ['precalc','apush','bio',_,'chem','lang'],
    D: ['bio','lang','precalc','apush','spanish','chem'],
    E: ['apush','precalc',_,'spanish','lang','bio'],
    F: ['spanish','chem','apush','lang',_,'precalc'],
    G: ['bio','lang','precalc','apush','chem',_],
    H: ['chem','spanish','lang',_,'bio','apush'],
  };

  // quarter-only classes dropped into the grid
  const ELECTIVES = {
    1: {},
    2: {},
    3: { B: [[3,'health']], E: [[3,'health']] },
    4: {},
  };

  const EXAMS = [
    { id: 'ap-bio', date: '2027-05-03', time: '08:00', title: 'AP Biology exam', classId: 'bio', kind: 'ap' },
    { id: 'ap-lang', date: '2027-05-12', time: '08:00', title: 'AP English Language exam', classId: 'lang', kind: 'ap' },
    { id: 'ap-apush', date: '2027-05-07', time: '08:00', title: 'AP US History exam', classId: 'apush', kind: 'ap' },
  ];

  return { NAME, CLASSES, CORE, ELECTIVES, EXAMS };
})();
