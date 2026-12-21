/* ==========================================================================
   sinuvasan.com · online quizzes (student side)
   Sign in with Google → list of quizzes → timed attempt → submit.
   The browser never receives the answer key; marking happens in the Google
   Apps Script back end (tools/quiz/Code.gs) that writes to a private Sheet.
   Answers in progress are kept in this browser (localStorage) so a refresh
   or a dropped connection loses nothing.
   ?demo=1 runs the whole flow against a local mock, recording nothing.
   ========================================================================== */
(function () {
  "use strict";
  const C = window.QUIZ_CONFIG || {};
  const DEMO = /[?&]demo=1\b/.test(location.search);
  const app = document.getElementById("quizApp");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const math = (el) => window.renderMathInElement && renderMathInElement(el, {
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false,
  });
  const fmtTime = (ms) => new Date(ms).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const clockTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  let token = null, user = null, skew = 0;
  let attempt = null; // { quiz, questions, answers, switches }
  let timer = 0, pendingRetry = null;

  /* ------------------------------------------------------------ backend -- */

  // retries busy/network failures a few times (a whole class may submit in the same second)
  async function call(action, data) {
    for (let i = 0; ; i++) {
      try { return await call1(action, data); } catch (e) {
        const busy = e.code === "NET" || /too many|try again|service|timed out|lock/i.test(e.message);
        if (e.code === "AUTH" || !busy || i >= 3) throw e;
        await new Promise((r) => setTimeout(r, 1500 + Math.random() * 3500 * (i + 1)));
      }
    }
  }

  async function call1(action, data) {
    if (DEMO) return mock(action, data || {});
    let res;
    try {
      res = await fetch(C.scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // simple request: no CORS preflight
        body: JSON.stringify(Object.assign({ action, idToken: token }, data || {})),
      });
    } catch (e) {
      throw Object.assign(new Error("No connection to the quiz service. Check your internet and try again."), { code: "NET" });
    }
    let out;
    try { out = await res.json(); } catch (e) { throw Object.assign(new Error("The quiz service did not answer properly. Try again."), { code: "NET" }); }
    if (!out.ok) throw Object.assign(new Error(out.error || "Something went wrong."), { code: out.code });
    return out;
  }

  /* ------------------------------------------------------------- sign-in -- */

  function tokenExpiry(t) {
    try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000; } catch (e) { return 0; }
  }
  function tokenValid() { return !!token && tokenExpiry(token) - Date.now() > 60000; }

  function initGoogle() {
    google.accounts.id.initialize({
      client_id: C.clientId,
      callback: (r) => {
        token = r.credential;
        try { sessionStorage.setItem("quiz:token", token); } catch (e) { /* private mode */ }
        if (pendingRetry) { const f = pendingRetry; pendingRetry = null; hideOverlay(); f(); } else loadList();
      },
      hd: C.domain, auto_select: false, cancel_on_tap_outside: true, use_fedcm_for_prompt: true,
    });
  }
  function renderGoogleButton(el) {
    if (DEMO) {
      el.innerHTML = `<button class="btn btn-primary" type="button">Continue as demo student</button>`;
      el.firstChild.addEventListener("click", () => { token = "demo"; loadList(); });
      return;
    }
    google.accounts.id.renderButton(el, { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", logo_alignment: "left" });
  }

  function showSignIn(message) {
    app.innerHTML = `
      <div class="q-card q-signin">
        <h2>Sign in to take a quiz</h2>
        <p>Use your <b>university Google account</b> (@${esc(C.domain)}). Personal Gmail accounts are not accepted.</p>
        ${message ? `<p class="q-error" role="alert">${esc(message)}</p>` : ""}
        <div class="q-gbtn" id="gBtn"></div>
        <p class="q-small">What is recorded: your name, university email, register number, your answers and the times you start and submit.
        Only your instructor can see it. Leaving the quiz page during an attempt is also counted.</p>
      </div>`;
    renderGoogleButton(document.getElementById("gBtn"));
  }

  function signOut() {
    token = null; user = null;
    try { sessionStorage.removeItem("quiz:token"); } catch (e) { /* */ }
    if (!DEMO && window.google) google.accounts.id.disableAutoSelect();
    showSignIn();
  }

  // re-sign-in in the middle of an attempt, without losing the page
  function askSignInAgain(retry, message) {
    pendingRetry = retry;
    let ov = document.getElementById("qOverlay");
    if (!ov) { ov = document.createElement("div"); ov.id = "qOverlay"; ov.className = "q-overlay"; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="q-card"><h2>Please sign in again</h2><p>${esc(message || "Your sign-in has expired.")} Your answers are safe; they will be sent as soon as you sign in.</p><div class="q-gbtn" id="gBtn2"></div></div>`;
    renderGoogleButton(document.getElementById("gBtn2"));
  }
  function hideOverlay() { const ov = document.getElementById("qOverlay"); if (ov) ov.remove(); }

  /* ---------------------------------------------------------- dashboard -- */

  function loading(text) { app.innerHTML = `<div class="q-card q-loading"><span class="q-spin" aria-hidden="true"></span>${esc(text)}</div>`; }

  async function loadList() {
    loading("Loading your quizzes…");
    try {
      const out = await call("list");
      user = out.user; skew = out.now - Date.now();
      showList(out.quizzes);
    } catch (e) {
      if (e.code === "AUTH") { token = null; showSignIn(e.message); } else showError(e.message, loadList);
    }
  }

  function showError(msg, retry) {
    app.innerHTML = `<div class="q-card"><p class="q-error" role="alert">${esc(msg)}</p><button class="btn" type="button" id="qRetry">Try again</button></div>`;
    document.getElementById("qRetry").addEventListener("click", retry);
  }

  function quizRow(q) {
    const when = `${fmtTime(q.opens)} – ${fmtTime(q.closes)} · ${q.duration} min`;
    let action;
    if (q.attempt === "submitted") {
      action = q.score !== undefined
        ? `<span class="q-score"><b>${q.score}</b> / ${q.total}</span>`
        : `<span class="q-tag q-tag--done">Submitted ✓</span><small>Score shown after results are released</small>`;
    } else if (q.state === "upcoming") action = `<span class="q-tag">Opens ${esc(fmtTime(q.opens))}</span>`;
    else if (q.state === "closed" && q.attempt === "started") action = `<button class="btn" type="button" data-start="${esc(q.id)}">Submit saved answers</button><small>Will be marked late</small>`;
    else if (q.state === "closed") action = `<span class="q-tag q-tag--closed">Closed</span>`;
    else action = `<button class="btn btn-primary" type="button" data-start="${esc(q.id)}">${q.attempt === "started" ? "Resume" : "Start"}</button>`;
    return `<li class="q-item"><div><span class="q-course">${esc(q.course)}</span><b>${esc(q.title)}</b><small>${esc(when)}</small></div><div class="q-act">${action}</div></li>`;
  }

  function showList(quizzes) {
    app.innerHTML = `
      ${DEMO ? `<p class="q-demo">Demo mode: nothing is recorded and no account is needed.</p>` : ""}
      <div class="q-user"><span>Signed in as <b>${esc(user.name)}</b>${user.regNo ? ` · ${esc(user.regNo)}` : ""}<small>${esc(user.email)}</small></span>
        <button class="btn btn-small" type="button" id="qOut">Sign out</button></div>
      ${quizzes.length ? `<ul class="q-list">${quizzes.map(quizRow).join("")}</ul>`
        : `<div class="q-card"><p>No quizzes are open right now. Your instructor will announce the next one.</p></div>`}
      <p class="q-small"><button class="linkish" type="button" id="qRefresh">Refresh</button></p>`;
    document.getElementById("qOut").addEventListener("click", signOut);
    document.getElementById("qRefresh").addEventListener("click", loadList);
    app.querySelectorAll("[data-start]").forEach((b) => b.addEventListener("click", () => {
      const q = quizzes.find((x) => x.id === b.dataset.start);
      q.attempt === "started" ? begin(q, "") : confirmStart(q);
    }));
  }

  function confirmStart(q) {
    app.innerHTML = `
      <div class="q-card q-confirm">
        <span class="q-course">${esc(q.course)}</span>
        <h2>${esc(q.title)}</h2>
        <ul class="q-rules">
          <li>You have <b>${q.duration} minutes</b> from the moment you press Start (the quiz closes at ${esc(fmtTime(q.closes))} in any case).</li>
          <li><b>One attempt.</b> The quiz is submitted automatically when the time runs out.</li>
          <li>Questions marked <b>one or more correct</b> score only if you pick exactly all the correct options.</li>
          <li>If your browser closes or the page reloads, come back and press Resume: your answers are kept and the timer keeps running.</li>
          <li>Leaving this page during the quiz is recorded.</li>
        </ul>
        <label class="q-field"><span>Register number</span>
          <input id="qReg" value="${esc(user.regNo || "")}" autocomplete="off" spellcheck="false" placeholder="e.g. 24BCE7123" maxlength="14"></label>
        <div class="q-buttons"><button class="btn" type="button" id="qBack">Back</button>
        <button class="btn btn-primary" type="button" id="qGo">Start the quiz</button></div>
        <p class="q-error" id="qErr" role="alert" hidden></p>
      </div>`;
    document.getElementById("qBack").addEventListener("click", loadList);
    document.getElementById("qGo").addEventListener("click", () => {
      const reg = document.getElementById("qReg").value.toUpperCase().replace(/\s+/g, "");
      if (!/^[0-9A-Z]{6,14}$/.test(reg)) { const e = document.getElementById("qErr"); e.hidden = false; e.textContent = "Please enter your register number."; return; }
      begin(q, reg);
    });
  }

  /* ------------------------------------------------------------ attempt -- */

  const storeKey = () => `quiz:${user.email}:${attempt.quiz.id}`;
  function save() { try { localStorage.setItem(storeKey(), JSON.stringify({ answers: attempt.answers, switches: attempt.switches })); } catch (e) { /* */ } }
  function restore() {
    try { const s = JSON.parse(localStorage.getItem(storeKey()) || "null"); if (s) { attempt.answers = s.answers || {}; attempt.switches = s.switches || 0; } } catch (e) { /* */ }
  }

  async function begin(q, reg) {
    loading("Opening the quiz…");
    try {
      const out = await call("start", { quizId: q.id, regNo: reg });
      skew = out.now - Date.now();
      attempt = { quiz: out.quiz, questions: out.questions, answers: {}, switches: 0, done: false };
      restore();
      if (out.quiz.deadline <= now()) { submit(true); return; } // time already over: send what was saved
      showAttempt();
    } catch (e) {
      if (e.code === "AUTH") { token = null; showSignIn(e.message); } else showError(e.message, loadList);
    }
  }

  const now = () => Date.now() + skew;

  function showAttempt() {
    const A = attempt;
    app.innerHTML = `
      <div class="q-bar" id="qBar">
        <div><span class="q-course">${esc(A.quiz.course)}</span><b>${esc(A.quiz.title)}</b></div>
        <div class="q-progress"><span id="qCount">0</span> / ${A.questions.length} answered</div>
        <div class="q-timer" id="qTimer" aria-live="off">--:--</div>
      </div>
      <nav class="q-palette" aria-label="Questions">${A.questions.map((x, i) => `<a href="#q${i + 1}" data-pal="${esc(x.id)}">${i + 1}</a>`).join("")}</nav>
      <ol class="q-questions">
        ${A.questions.map((x, i) => `
          <li class="q-q" id="q${i + 1}">
            <div class="q-qhead"><span>Question ${i + 1}</span><span>${x.marks} mark${x.marks === 1 ? "" : "s"}${x.multi ? " · <b>one or more correct</b>" : ""}</span></div>
            <div class="q-text">${esc(x.text)}</div>
            <div class="q-options" role="${x.multi ? "group" : "radiogroup"}">
              ${x.options.map((o, j) => `
                <label class="q-opt"><input type="${x.multi ? "checkbox" : "radio"}" name="q_${esc(x.id)}" value="${esc(o.k)}"
                  ${(A.answers[x.id] || []).indexOf(o.k) >= 0 ? "checked" : ""}><span class="q-letter">${"ABCDE"[j]}</span><span class="q-otext">${esc(o.t)}</span></label>`).join("")}
            </div>
            ${x.multi ? "" : `<button class="linkish q-clear" type="button" data-clear="${esc(x.id)}">Clear answer</button>`}
          </li>`).join("")}
      </ol>
      <div class="q-submitbar"><button class="btn btn-primary" type="button" id="qSubmit">Submit the quiz</button>
        <small>Answers are saved in this browser as you go.</small></div>`;
    math(app);
    app.querySelectorAll(".q-q").forEach((li, i) => {
      const x = A.questions[i];
      li.addEventListener("change", () => {
        A.answers[x.id] = [...li.querySelectorAll("input:checked")].map((inp) => inp.value);
        save(); counts();
      });
    });
    app.querySelectorAll("[data-clear]").forEach((b) => b.addEventListener("click", () => {
      b.closest(".q-q").querySelectorAll("input").forEach((i) => { i.checked = false; });
      A.answers[b.dataset.clear] = []; save(); counts();
    }));
    document.getElementById("qSubmit").addEventListener("click", confirmSubmit);
    counts();
    clearInterval(timer);
    timer = setInterval(tick, 500);
    tick();
    window.scrollTo(0, 0);
  }

  function counts() {
    const n = attempt.questions.filter((x) => (attempt.answers[x.id] || []).length).length;
    const el = document.getElementById("qCount"); if (el) el.textContent = n;
    app.querySelectorAll("[data-pal]").forEach((a) => a.classList.toggle("is-done", (attempt.answers[a.dataset.pal] || []).length > 0));
    return n;
  }

  function tick() {
    if (!attempt || attempt.done) return;
    const left = Math.max(0, attempt.quiz.deadline - now());
    const el = document.getElementById("qTimer");
    if (!el) return;
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    el.classList.toggle("warn", left <= 5 * 60000 && left > 60000);
    el.classList.toggle("crit", left <= 60000);
    if (left <= 0) { clearInterval(timer); submit(true); }
  }

  function confirmSubmit() {
    const blank = attempt.questions.length - counts();
    let ov = document.getElementById("qOverlay");
    if (!ov) { ov = document.createElement("div"); ov.id = "qOverlay"; ov.className = "q-overlay"; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="q-card" role="dialog" aria-modal="true" aria-labelledby="qSubT"><h2 id="qSubT">Submit the quiz?</h2>
      <p>${blank ? `<b>${blank} question${blank === 1 ? " is" : "s are"} not answered.</b> ` : "All questions are answered. "}You cannot change your answers after submitting.</p>
      <div class="q-buttons"><button class="btn" type="button" id="qNo">Keep working</button><button class="btn btn-primary" type="button" id="qYes">Submit</button></div></div>`;
    document.getElementById("qNo").addEventListener("click", hideOverlay);
    document.getElementById("qYes").addEventListener("click", () => { hideOverlay(); submit(false); });
    document.getElementById("qYes").focus();
  }

  async function submit(auto) {
    if (attempt.done) return;
    attempt.done = true;
    clearInterval(timer);
    if (auto && !DEMO) { loading("Time is up. Submitting your answers…"); await new Promise((r) => setTimeout(r, Math.random() * 15000)); }
    const send = async () => {
      loading(auto ? "Time is up. Submitting your answers…" : "Submitting your answers…");
      if (!DEMO && !tokenValid()) { askSignInAgain(send, "Your sign-in has expired."); return; }
      try {
        const out = await call("submit", { quizId: attempt.quiz.id, answers: attempt.answers, tabSwitches: attempt.switches });
        try { localStorage.removeItem(storeKey()); } catch (e) { /* */ }
        showDone(out, auto);
      } catch (e) {
        if (e.code === "AUTH") { askSignInAgain(send, e.message); return; }
        app.innerHTML = `<div class="q-card"><p class="q-error" role="alert">${esc(e.message)}</p>
          <p>Your answers are still saved in this browser. Do not close this page.</p>
          <button class="btn btn-primary" type="button" id="qRe">Try submitting again</button></div>`;
        document.getElementById("qRe").addEventListener("click", send);
      }
    };
    send();
  }

  function showDone(out, auto) {
    const q = attempt.quiz;
    attempt = null;
    app.innerHTML = `<div class="q-card q-done">
      <div class="q-check" aria-hidden="true">✓</div>
      <h2>Submitted</h2>
      <p>${esc(q.title)} was ${auto ? "submitted automatically when the time ran out" : "submitted"} at <b>${esc(clockTime(out.at))}</b>.</p>
      ${out.late ? `<p class="q-error">It reached the server after the deadline and is marked late.</p>` : ""}
      <p>Your score will appear on the quiz list when your instructor releases the results.</p>
      <button class="btn" type="button" id="qHome">Back to my quizzes</button></div>`;
    document.getElementById("qHome").addEventListener("click", loadList);
  }

  // count leaving the page during an attempt
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && attempt && !attempt.done) { attempt.switches++; save(); }
  });
  window.addEventListener("beforeunload", (e) => { if (attempt && !attempt.done) { e.preventDefault(); e.returnValue = ""; } });

  /* --------------------------------------------------------------- demo -- */

  const demo = { started: null, submitted: false };
  function mock(action, data) {
    const t = Date.now();
    const wait = (x) => new Promise((r) => setTimeout(() => r(Object.assign({ ok: true, now: Date.now() }, x)), 350));
    const quiz = { id: "DEMO", title: "Sample quiz", course: "MAT1002", opens: t - 3600e3, closes: t + 3600e3, duration: 10 };
    if (action === "list") {
      return wait({
        user: { name: "Demo Student", email: "demo.24bce7123@" + C.domain, regNo: "24BCE7123" },
        quizzes: [Object.assign({ state: "open", attempt: demo.submitted ? "submitted" : demo.started ? "started" : "none" }, quiz),
          { id: "NEXT", title: "Module 3 quiz", course: "MAT1002", opens: t + 86400e3, closes: t + 90000e3, duration: 20, state: "upcoming", attempt: "none" }],
      });
    }
    if (action === "start") {
      demo.started = demo.started || t;
      return wait({
        quiz: { id: quiz.id, title: quiz.title, course: quiz.course, deadline: demo.started + quiz.duration * 60000 },
        questions: [
          { id: "2", text: "Which of the following are eigenvalues of \\(\\begin{pmatrix}2&0\\\\0&5\\end{pmatrix}\\)?", multi: true, marks: 2,
            options: [{ k: "C", t: "\\(5\\)" }, { k: "A", t: "\\(2\\)" }, { k: "D", t: "\\(7\\)" }, { k: "B", t: "\\(3\\)" }] },
          { id: "1", text: "The order of the differential equation \\(y'' + 3y' + 2y = e^{x}\\) is", multi: false, marks: 1,
            options: [{ k: "B", t: "2" }, { k: "D", t: "0" }, { k: "A", t: "1" }, { k: "C", t: "3" }] },
          { id: "3", text: "\\(\\mathcal{L}\\{1\\} =\\)", multi: false, marks: 1,
            options: [{ k: "A", t: "\\(1\\)" }, { k: "C", t: "\\(1/s\\)" }, { k: "B", t: "\\(s\\)" }, { k: "D", t: "\\(1/s^2\\)" }] },
        ],
      });
    }
    if (action === "submit") { demo.submitted = true; demo.last = data; return wait({ submitted: true, at: Date.now(), late: false }); }
    return wait({});
  }

  /* --------------------------------------------------------------- boot -- */

  function boot() {
    if (!DEMO && (!C.clientId || !C.scriptUrl)) {
      app.innerHTML = `<div class="q-card"><h2>Quizzes are not open yet</h2><p>Online quizzes will appear here. Your instructor will announce the date and time in class.</p></div>`;
      return;
    }
    if (DEMO) { showSignIn(); return; }
    const start = () => {
      initGoogle();
      try { const t = sessionStorage.getItem("quiz:token"); if (t) token = t; } catch (e) { /* */ }
      if (tokenValid()) loadList(); else { token = null; showSignIn(); }
    };
    if (window.google && google.accounts) start();
    else {
      loading("Loading Google sign-in…");
      let n = 0;
      const wait = setInterval(() => {
        if (window.google && google.accounts) { clearInterval(wait); start(); }
        else if (++n > 50) { clearInterval(wait); showError("Google sign-in could not load. Check your connection, or turn off blockers for this page.", () => location.reload()); }
      }, 200);
    }
  }
  window.QuizDemo = DEMO ? demo : undefined;
  boot();
})();
