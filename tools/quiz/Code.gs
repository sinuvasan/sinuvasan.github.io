/* =============================================================================
   sinuvasan.com · online quiz back end (Google Apps Script)
   -----------------------------------------------------------------------------
   Paste this whole file into Extensions → Apps Script of YOUR PRIVATE Google
   Sheet (see tools/quiz/SETUP.md). The sheet holds the quizzes, the questions
   with their answer key, the students' attempts and the marks. Nothing of it is
   ever sent to the browser except the questions (without answers) while a quiz
   is open, and a student's own score after you release results.

   Script properties (Project Settings → Script properties):
     CLIENT_ID    required  the OAuth client ID from Google Cloud Console
     TEST_EMAILS  optional  comma-separated Google accounts that may take quizzes
                            even though they are not university accounts (use it
                            to test with your own account; remove it afterwards)

   Marking: all or nothing. A question scores its marks only if the student
   picks exactly the set of correct options.
   ========================================================================== */

const CONFIG = {
  ALLOWED_DOMAINS: ['vitapstudent.ac.in'], // student accounts allowed to sign in
  GRACE_SECONDS: 90,                       // network allowance after the deadline
};

const SHEETS = {
  Quizzes: ['quiz_id', 'title', 'course', 'opens', 'closes', 'duration_min', 'active', 'release_results', 'notes'],
  Questions: ['quiz_id', 'qno', 'question', 'A', 'B', 'C', 'D', 'E', 'answer', 'marks'],
  Sessions: ['email', 'quiz_id', 'name', 'reg_no', 'started_at', 'deadline', 'submitted'],
  Responses: ['submitted_at', 'email', 'name', 'reg_no', 'quiz_id', 'score', 'total', 'answers', 'started_at', 'deadline', 'late', 'tab_switches'],
};

/* ------------------------------------------------------------------ menu -- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Quiz')
    .addItem('Set up sheets (first time)', 'setup')
    .addItem('Rebuild marks table', 'rebuildMarks')
    .addItem('Check settings', 'checkSettings')
    .addToUi();
}

/** Creates the four tabs with headers and one sample quiz. Safe to run again. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(SHEETS[name]);
      sh.getRange(1, 1, 1, SHEETS[name].length).setFontWeight('bold').setBackground('#f3e7c6');
      sh.setFrozenRows(1);
    }
  });
  const quizzes = ss.getSheetByName('Quizzes');
  if (quizzes.getLastRow() === 1) {
    const opens = new Date(); opens.setMinutes(0, 0, 0);
    const closes = new Date(opens.getTime() + 7 * 24 * 3600 * 1000);
    quizzes.appendRow(['DEMO1', 'Sample quiz (delete me)', 'MAT1002', opens, closes, 10, false, false, 'Tick "active" to show it to students']);
    const qs = ss.getSheetByName('Questions');
    qs.appendRow(['DEMO1', 1, 'The order of the differential equation \\(y\'\' + 3y\' + 2y = e^{x}\\) is', '1', '2', '3', '0', '', 'B', 1]);
    qs.appendRow(['DEMO1', 2, 'Which of the following are eigenvalues of \\(\\begin{pmatrix}2&0\\\\0&5\\end{pmatrix}\\)? (one or more)', '\\(2\\)', '\\(3\\)', '\\(5\\)', '\\(7\\)', '', 'A,C', 2]);
    qs.appendRow(['DEMO1', 3, '\\(\\mathcal{L}\\{1\\} =\\)', '\\(1\\)', '\\(s\\)', '\\(1/s\\)', '\\(1/s^2\\)', '', 'C', 1]);
  }
  quizzes.getRange('D2:E').setNumberFormat('dd mmm yyyy, hh:mm');
  quizzes.getRange('G2:H').insertCheckboxes();
  ss.getSheetByName('Sessions').getRange('G2:G').insertCheckboxes();
  SpreadsheetApp.getUi().alert('Sheets are ready. Next: set CLIENT_ID in Project Settings → Script properties, then deploy as a web app (see SETUP.md).');
}

function checkSettings() {
  const ss = SpreadsheetApp.getActive();
  const p = PropertiesService.getScriptProperties();
  const lines = [
    'Spreadsheet time zone: ' + ss.getSpreadsheetTimeZone() + ' (should be Asia/Kolkata)',
    'CLIENT_ID: ' + (p.getProperty('CLIENT_ID') ? 'set' : 'MISSING'),
    'TEST_EMAILS: ' + (p.getProperty('TEST_EMAILS') || '(none)'),
    'Allowed student domain(s): ' + CONFIG.ALLOWED_DOMAINS.join(', '),
    'Quizzes: ' + rows_('Quizzes').length + ', questions: ' + rows_('Questions').length + ', submissions: ' + rows_('Responses').length,
  ];
  SpreadsheetApp.getUi().alert(lines.join('\n'));
}

/* ------------------------------------------------------------- web app -- */

function doGet() {
  return ContentService.createTextOutput('The quiz service is running.');
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    const user = verify_(req.idToken);
    if (req.action === 'list') out = list_(user);
    else if (req.action === 'start') out = start_(user, req);
    else if (req.action === 'submit') out = submit_(user, req);
    else throw new Error('Unknown request.');
    out.ok = true;
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err), code: err && err.code || '' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* -------------------------------------------------------------- sign-in -- */

function authError_(msg) { const e = new Error(msg); e.code = 'AUTH'; return e; }

/** Checks a Google ID token and returns the signed-in student. */
function verify_(token) {
  if (!token) throw authError_('Please sign in.');
  const cache = CacheService.getScriptCache();
  const key = 't' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  let info = cache.get(key);
  if (info) {
    info = JSON.parse(info);
  } else {
    const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw authError_('Your sign-in has expired. Please sign in again.');
    info = JSON.parse(res.getContentText());
    cache.put(key, JSON.stringify(info), 600);
  }
  const p = PropertiesService.getScriptProperties();
  const clientId = p.getProperty('CLIENT_ID');
  if (!clientId || info.aud !== clientId) throw authError_('Sign-in is not set up for this quiz service yet.');
  if (Number(info.exp) * 1000 < Date.now()) throw authError_('Your sign-in has expired. Please sign in again.');
  if (String(info.email_verified) !== 'true') throw authError_('This Google account is not verified.');
  const email = String(info.email).toLowerCase();
  const tests = (p.getProperty('TEST_EMAILS') || '').toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(String);
  if (CONFIG.ALLOWED_DOMAINS.indexOf(email.split('@')[1]) < 0 && tests.indexOf(email) < 0) {
    throw authError_('Please sign in with your university account (@' + CONFIG.ALLOWED_DOMAINS.join(', @') + ').');
  }
  return { email: email, name: info.name || email };
}

/** VIT-AP student emails contain the register number, e.g. name.22bce7123@… */
function regFromEmail_(email) {
  const m = email.split('@')[0].match(/(\d{2}[a-z]{3}\d{4,5})/i);
  return m ? m[1].toUpperCase() : '';
}

/* ---------------------------------------------------------------- actions -- */

function list_(user) {
  const now = Date.now();
  const sessions = rows_('Sessions').filter(function (s) { return s.email === user.email; });
  const responses = rows_('Responses').filter(function (r) { return r.email === user.email; });
  const quizzes = rows_('Quizzes').filter(function (q) { return q.active === true && q.quiz_id; }).map(function (q) {
    const id = String(q.quiz_id);
    const s = sessions.filter(function (x) { return String(x.quiz_id) === id; })[0];
    const r = responses.filter(function (x) { return String(x.quiz_id) === id; })[0];
    const item = {
      id: id, title: String(q.title), course: String(q.course),
      opens: time_(q.opens), closes: time_(q.closes), duration: Number(q.duration_min) || 0,
      state: now < time_(q.opens) ? 'upcoming' : now > time_(q.closes) ? 'closed' : 'open',
      attempt: r ? 'submitted' : s ? 'started' : 'none',
      submittedAt: r ? time_(r.submitted_at) : null,
    };
    if (r && q.release_results === true) { item.score = Number(r.score); item.total = Number(r.total); }
    return item;
  });
  const reg = sessions.length ? String(sessions[sessions.length - 1].reg_no) : regFromEmail_(user.email);
  return { user: { email: user.email, name: user.name, regNo: reg }, quizzes: quizzes, now: now };
}

function start_(user, req) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const now = Date.now();
    const q = quiz_(req.quizId);
    const sh = SpreadsheetApp.getActive().getSheetByName('Sessions');
    const sessions = rows_('Sessions');
    const s = sessions.filter(function (x) { return x.email === user.email && String(x.quiz_id) === q.id; })[0];
    let deadline;
    if (s) {
      if (s.submitted === true) throw new Error('You have already submitted this quiz.');
      deadline = time_(s.deadline); // time may be over: the page then submits the saved answers at once (marked late)
    } else {
      if (now < q.opens) throw new Error('This quiz has not opened yet.');
      if (now > q.closes) throw new Error('This quiz has closed.');
      const reg = String(req.regNo || '').toUpperCase().replace(/\s+/g, '');
      if (!/^[0-9A-Z]{6,14}$/.test(reg)) throw new Error('Please enter your register number.');
      deadline = Math.min(now + q.duration * 60000, q.closes);
      sh.appendRow([user.email, q.id, user.name, reg, new Date(now), new Date(deadline), false]);
    }
    return { quiz: { id: q.id, title: q.title, course: q.course, deadline: deadline }, questions: questionsFor_(q.id, user.email), now: now };
  } finally {
    lock.releaseLock();
  }
}

function submit_(user, req) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const now = Date.now();
    const q = quiz_(req.quizId, true);
    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName('Sessions');
    const values = sh.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]).toLowerCase() === user.email && String(values[i][1]) === q.id) { row = i; break; }
    }
    if (row < 0) throw new Error('No attempt found. Start the quiz first.');
    if (values[row][6] === true) throw new Error('You have already submitted this quiz.');
    const deadline = new Date(values[row][5]).getTime();
    const late = now > deadline + CONFIG.GRACE_SECONDS * 1000;

    // all-or-nothing marking against the key in the Questions tab
    const answers = req.answers || {};
    let score = 0, total = 0;
    const record = {};
    rows_('Questions').filter(function (x) { return String(x.quiz_id) === q.id; }).forEach(function (x) {
      const id = String(x.qno), marks = Number(x.marks) || 1;
      const key = String(x.answer).toUpperCase().split(/[\s,;]+/).filter(String).sort().join(',');
      const given = (Array.isArray(answers[id]) ? answers[id] : []).map(function (a) { return String(a).toUpperCase(); })
        .filter(function (a) { return /^[A-E]$/.test(a); }).sort();
      const uniq = given.filter(function (a, i) { return given.indexOf(a) === i; }).join(',');
      record[id] = uniq;
      total += marks;
      if (uniq && uniq === key) score += marks;
    });

    ss.getSheetByName('Responses').appendRow([
      new Date(now), user.email, values[row][2], values[row][3], q.id, score, total,
      JSON.stringify(record), values[row][4], values[row][5], late, Number(req.tabSwitches) || 0,
    ]);
    sh.getRange(row + 1, 7).setValue(true);
    return { submitted: true, at: now, late: late };
  } finally {
    lock.releaseLock();
  }
}

/* ---------------------------------------------------------------- helpers -- */

function rows_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues();
  const head = v[0].map(String);
  return v.slice(1).map(function (r) {
    const o = {};
    head.forEach(function (h, i) { o[h] = r[i]; });
    if (o.email) o.email = String(o.email).toLowerCase();
    return o;
  });
}

function time_(d) { return d instanceof Date ? d.getTime() : new Date(d).getTime(); }

function quiz_(id, allowClosed) {
  const q = rows_('Quizzes').filter(function (x) { return String(x.quiz_id) === String(id) && x.active === true; })[0];
  if (!q) throw new Error('This quiz is not available.');
  return { id: String(q.quiz_id), title: String(q.title), course: String(q.course), opens: time_(q.opens), closes: time_(q.closes), duration: Number(q.duration_min) || 10, allowClosed: !!allowClosed };
}

/** The student's questions: answer key removed, order of questions and options shuffled per student. */
function questionsFor_(quizId, email) {
  const rand = rng_(email + '|' + quizId);
  const list = rows_('Questions').filter(function (x) { return String(x.quiz_id) === quizId; }).map(function (x) {
    const options = ['A', 'B', 'C', 'D', 'E'].filter(function (k) { return String(x[k]).trim() !== ''; })
      .map(function (k) { return { k: k, t: String(x[k]) }; });
    const nKey = String(x.answer).split(/[\s,;]+/).filter(String).length;
    return { id: String(x.qno), text: String(x.question), options: shuffle_(options, rand), multi: nKey > 1, marks: Number(x.marks) || 1 };
  });
  return shuffle_(list, rand);
}

function shuffle_(a, rand) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/** Seeded random numbers, so a student sees the same order after a refresh. */
function rng_(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Marks tab: one row per student, one column per quiz (late submissions shaded orange). */
function rebuildMarks() {
  const ss = SpreadsheetApp.getActive();
  const quizzes = rows_('Quizzes').filter(function (q) { return q.quiz_id; });
  const totals = {};
  rows_('Questions').forEach(function (x) { const id = String(x.quiz_id); totals[id] = (totals[id] || 0) + (Number(x.marks) || 1); });
  const ids = quizzes.map(function (q) { return String(q.quiz_id); });
  const students = {};
  rows_('Responses').forEach(function (r) {
    const s = students[r.email] || (students[r.email] = { reg: String(r.reg_no), name: String(r.name), score: {}, late: {} });
    s.score[String(r.quiz_id)] = Number(r.score);
    s.late[String(r.quiz_id)] = r.late === true;
  });
  const emails = Object.keys(students).sort(function (a, b) { return students[a].reg < students[b].reg ? -1 : 1; });
  const head = ['reg_no', 'name', 'email'].concat(ids.map(function (id) { return id + ' (/' + (totals[id] || 0) + ')'; }), ['total']);
  const body = emails.map(function (e) {
    const s = students[e];
    const marks = ids.map(function (id) { return id in s.score ? s.score[id] : ''; });
    return [s.reg, s.name, e].concat(marks, [marks.reduce(function (t, m) { return t + (m === '' ? 0 : m); }, 0)]);
  });
  let sh = ss.getSheetByName('Marks');
  if (!sh) sh = ss.insertSheet('Marks');
  sh.clear();
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f3e7c6');
  sh.setFrozenRows(1);
  if (body.length) {
    sh.getRange(2, 1, body.length, head.length).setValues(body);
    emails.forEach(function (e, r) {
      ids.forEach(function (id, c) { if (students[e].late[id]) sh.getRange(r + 2, c + 4).setBackground('#ffd9b3'); });
    });
  }
  sh.getRange(body.length + 3, 1).setValue('Rebuilt ' + new Date().toLocaleString() + '. Orange = submitted after the deadline.');
  SpreadsheetApp.getActive().toast('Marks table rebuilt: ' + body.length + ' students.');
}
