/* ============================================================
   GHS PLANNER: SCHOOL-WIDE DATA (2026-2027)
   Same for every GHS student. Your own classes live in personal.js.
   Sources: GHS block schedule, Aspen schedule (Q2/Q3/Q4), lunch
   waves (S1), early release bell schedule, GHS letter-day calendar,
   GPS district calendar (rev 9/25/2025), marking period + exam
   dates, College Board 2027 AP schedule.
   ============================================================ */
const SCHOOL = (() => {
  // ---------- Letter-day calendar (verified: 171 days, no weekend hits, no rotation breaks)
  const LETTER_DATES = {
    A: ['2026-08-28','2026-09-10','2026-09-23','2026-10-05','2026-10-15','2026-10-27','2026-11-09','2026-11-19','2026-12-03','2026-12-16','2027-01-07','2027-01-26','2027-02-05','2027-02-25','2027-03-09','2027-03-19','2027-04-01','2027-04-20','2027-04-30','2027-05-12','2027-05-24','2027-06-04'],
    B: ['2026-08-31','2026-09-11','2026-09-24','2026-10-06','2026-10-16','2026-10-28','2026-11-10','2026-11-20','2026-12-04','2026-12-17','2027-01-08','2027-01-27','2027-02-16','2027-02-26','2027-03-10','2027-03-22','2027-04-02','2027-04-21','2027-05-03','2027-05-13','2027-05-25','2027-06-07'],
    C: ['2026-09-01','2026-09-14','2026-09-25','2026-10-07','2026-10-19','2026-10-29','2026-11-11','2026-11-23','2026-12-08','2026-12-18','2027-01-11','2027-01-28','2027-02-17','2027-03-01','2027-03-11','2027-03-23','2027-04-05','2027-04-22','2027-05-04','2027-05-14','2027-05-26','2027-06-08'],
    D: ['2026-09-02','2026-09-15','2026-09-28','2026-10-08','2026-10-20','2026-10-30','2026-11-12','2026-11-24','2026-12-09','2026-12-21','2027-01-12','2027-01-29','2027-02-18','2027-03-02','2027-03-12','2027-03-24','2027-04-06','2027-04-23','2027-05-05','2027-05-17','2027-05-27'],
    E: ['2026-09-03','2026-09-16','2026-09-29','2026-10-09','2026-10-21','2026-11-02','2026-11-13','2026-11-25','2026-12-10','2026-12-22','2027-01-13','2027-02-01','2027-02-19','2027-03-03','2027-03-15','2027-03-25','2027-04-07','2027-04-26','2027-05-06','2027-05-18','2027-05-28'],
    F: ['2026-09-04','2026-09-17','2026-09-30','2026-10-12','2026-10-22','2026-11-04','2026-11-16','2026-11-30','2026-12-11','2027-01-04','2027-01-21','2027-02-02','2027-02-22','2027-03-04','2027-03-16','2027-03-29','2027-04-08','2027-04-27','2027-05-07','2027-05-19','2027-06-01'],
    G: ['2026-09-08','2026-09-18','2026-10-01','2026-10-13','2026-10-23','2026-11-05','2026-11-17','2026-12-01','2026-12-14','2027-01-05','2027-01-22','2027-02-03','2027-02-23','2027-03-05','2027-03-17','2027-03-30','2027-04-09','2027-04-28','2027-05-10','2027-05-20','2027-06-02'],
    H: ['2026-09-09','2026-09-22','2026-10-02','2026-10-14','2026-10-26','2026-11-06','2026-11-18','2026-12-02','2026-12-15','2027-01-06','2027-01-25','2027-02-04','2027-02-24','2027-03-08','2027-03-18','2027-03-31','2027-04-19','2027-04-29','2027-05-11','2027-05-21','2027-06-03'],
  };
  const LETTER = {};
  for (const [k, list] of Object.entries(LETTER_DATES)) for (const d of list) LETTER[d] = k;

  // ---------- Block rotation: which period sits in each of the 6 rows per letter day
  const ROT = {
    A: [1,2,3,4,5,6], B: [4,3,6,5,7,8], C: [2,1,5,6,8,7], D: [1,2,3,4,7,8],
    E: [2,1,4,3,5,6], F: [3,4,5,6,8,7], G: [1,2,6,5,7,8], H: [2,1,4,3,8,7],
  };

  // ---------- Bell schedules (minutes after midnight)
  const t = s => { const [h, m] = s.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m; };
  const REGULAR = [['7:55','8:55'],['9:00','9:55'],['10:00','10:55'],['11:00','11:55'],['12:00','1:25'],['1:30','2:25']].map(([a,b]) => [t(a), t(b)]);
  const EARLY = [['7:55','8:31'],['8:36','9:07'],['9:12','9:43'],['9:48','10:19'],['10:24','10:55'],['11:00','12:25']].map(([a,b]) => [t(a), t(b)]);
  const LUNCH_ROW = { regular: 5, early: 6 };
  // Lunch waves: lunch window + class segments
  const WAVES = {
    regular: {
      1: { lunch: [t('11:55'), t('12:25')], cls: [[t('12:30'), t('1:25')]] },
      2: { lunch: [t('12:15'), t('12:45')], cls: [[t('12:00'), t('12:15')], [t('12:45'), t('1:25')]] },
      3: { lunch: [t('12:35'), t('1:05')], cls: [[t('12:00'), t('12:35')], [t('1:05'), t('1:25')]] },
      4: { lunch: [t('12:55'), t('1:25')], cls: [[t('12:00'), t('12:55')]] },
    },
    early: {
      1: { lunch: [t('10:55'), t('11:25')], cls: [[t('11:30'), t('12:25')]] },
      2: { lunch: [t('11:15'), t('11:45')], cls: [[t('11:00'), t('11:15')], [t('11:45'), t('12:25')]] },
      3: { lunch: [t('11:35'), t('12:05')], cls: [[t('11:00'), t('11:35')], [t('12:05'), t('12:25')]] },
      4: { lunch: [t('11:55'), t('12:25')], cls: [[t('11:00'), t('11:55')]] },
    },
  };
  const WAVE_NAMES = { 1: 'Art (700s) + Science (900s)', 2: 'Bella (100s) + Clark (200s)', 3: 'Folsom (300s) + Sheldon (400s)', 4: 'Cantor (500s), 600s, PE/Health' };

  // ---------- Your classes + block grid come from personal.js (ME)
  const CLASSES = ME.CLASSES;
  const _ = null;
  const withSlots = (patch) => { const g = {}; for (const L in ME.CORE) { g[L] = ME.CORE[L].slice(); (patch[L] || []).forEach(([row, id]) => g[L][row - 1] = id); } return g; };
  const GRID = { 1: withSlots(ME.ELECTIVES[1] || {}), 2: withSlots(ME.ELECTIVES[2] || {}), 3: withSlots(ME.ELECTIVES[3] || {}), 4: withSlots(ME.ELECTIVES[4] || {}) };

  // ---------- Terms
  const QUARTERS = [
    { q: 1, start: '2026-08-28', end: '2026-10-29' },
    { q: 2, start: '2026-10-30', end: '2027-01-21' },
    { q: 3, start: '2027-01-22', end: '2027-04-01' },
    { q: 4, start: '2027-04-02', end: '2027-06-08' },
  ];
  const SEM2_START = '2027-01-22';
  const FIRST_DAY = '2026-08-28', LAST_DAY = '2027-06-15', LAST_SNOW_DAY = '2027-06-22';

  // ---------- Non-rotation school days
  const EXAMS = {
    '2027-01-14': 'Midterm exams', '2027-01-15': 'Midterm exams', '2027-01-19': 'Midterm exams', '2027-01-20': 'Midterm exams',
    '2027-06-09': 'Final exams', '2027-06-10': 'Final exams', '2027-06-11': 'Final exams', '2027-06-14': 'Final exams', '2027-06-15': 'Final exams',
  };
  const SNOW_DAYS = ['2027-06-16','2027-06-17','2027-06-18','2027-06-21','2027-06-22'];

  // ---------- District calendar
  const CLOSED = {
    '2026-09-07': 'Labor Day', '2026-09-21': 'Yom Kippur', '2026-11-03': 'Election Day',
    '2026-11-26': 'Thanksgiving recess', '2026-11-27': 'Thanksgiving recess', '2026-12-07': 'Teacher PLD',
    '2027-01-01': "New Year's Day", '2027-01-18': 'Dr. MLK Jr. Day', '2027-02-15': "Presidents' Day",
    '2027-03-26': 'Good Friday', '2027-05-31': 'Memorial Day',
  };
  const RECESSES = [
    { name: 'Thanksgiving recess', start: '2026-11-26', end: '2026-11-29', back: '2026-11-30' },
    { name: 'Holiday recess', start: '2026-12-23', end: '2027-01-03', back: '2027-01-04' },
    { name: 'Winter recess', start: '2027-02-08', end: '2027-02-15', back: '2027-02-16' },
    { name: 'Spring recess', start: '2027-04-12', end: '2027-04-18', back: '2027-04-19' },
  ];
  const EARLY_RELEASE = {
    '2026-10-20': 'Teacher collab', '2026-11-25': 'Early release', '2026-12-22': 'Early release',
    '2027-01-26': 'Teacher collab', '2027-03-23': 'Teacher collab', '2027-05-28': 'Early release',
  };
  // Recognized religious/cultural days (district: no homework or major assignments the evening before or on these)
  const OBSERVANCES = {
    '2026-09-11': 'Rosh Hashanah (sundown)', '2026-09-21': 'Yom Kippur', '2026-11-08': 'Diwali',
    '2027-02-06': 'Lunar New Year', '2027-03-10': 'Eid al-Fitr', '2027-03-26': 'Good Friday', '2027-05-17': 'Eid al-Adha',
  };
  const OPEN_HOLIDAYS = { '2026-10-12': 'Columbus Day (open)', '2026-11-11': 'Veterans Day (open)' };

  // ---------- Milestones
  const MILESTONES = [
    ...ME.EXAMS,
    { id: 'midterms', date: '2027-01-14', time: '07:55', title: 'Midterms begin', kind: 'exam' },
    { id: 'finals', date: '2027-06-09', time: '07:55', title: 'Finals begin', kind: 'exam' },
  ];

  return { LETTER, ROT, REGULAR, EARLY, LUNCH_ROW, WAVES, WAVE_NAMES, CLASSES, GRID, QUARTERS, SEM2_START, FIRST_DAY, LAST_DAY, LAST_SNOW_DAY, EXAMS, SNOW_DAYS, CLOSED, RECESSES, EARLY_RELEASE, OBSERVANCES, OPEN_HOLIDAYS, MILESTONES };
})();
