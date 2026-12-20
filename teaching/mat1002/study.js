/* ==========================================================================
   MAT1002 study pages: personalised assignment, completion checklist,
   "show all answers" for practice lists. Everything stays in this browser
   (localStorage); nothing is sent anywhere.
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem("mat1002:" + k); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem("mat1002:" + k) : localStorage.setItem("mat1002:" + k, v); } catch (e) { /* private mode */ } },
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const renderMath = (el) => {
    if (window.renderMathInElement) {
      renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
    }
  };

  /* ---------------- Personalised assignment ---------------- */
  function initCalc(box) {
    const mod = box.dataset.calc;
    const cfg = (window.MAT1002_PARAMS || {})[mod];
    if (!cfg) return;
    const input = $("input", box), msg = $(".calc-msg", box);
    const section = box.closest("section");
    const qs = $$("[data-template]", section);
    const generic = qs.map((el) => el.innerHTML);
    const outs = $$("[data-param]", box);

    function apply(digits) {
      if (!/^\d{4}$/.test(digits)) {
        qs.forEach((el, i) => { el.innerHTML = generic[i]; });
        outs.forEach((o) => { o.textContent = "?"; });
        if (digits.length) { msg.textContent = "Enter exactly four digits (0–9)."; msg.classList.add("err"); }
        else { msg.textContent = "Your digits stay in this browser; nothing is sent anywhere."; msg.classList.remove("err"); }
        return;
      }
      const [P, Q, R, S] = digits.split("").map(Number);
      const v = {};
      cfg.params.forEach((p) => { v[p.id] = p.f(P, Q, R, S); });
      outs.forEach((o) => { o.textContent = v[o.dataset.param]; });
      cfg.derived(v);
      qs.forEach((el) => {
        const t = el.dataset.template.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
        el.innerHTML = esc(t);
        renderMath(el);
      });
      msg.classList.remove("err");
      msg.textContent = `P = ${P}, Q = ${Q}, R = ${R}, S = ${S}. Copy these values onto the first page of your answer script.`;
      store.set("digits", digits);
    }
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 4);
      apply(input.value);
    });
    const saved = store.get("digits");
    if (saved && /^\d{4}$/.test(saved)) { input.value = saved; apply(saved); }
  }

  /* ---------------- Completion checklist ---------------- */
  function initChecklist() {
    const boxes = $$("input[data-key]");
    if (!boxes.length) return;
    boxes.forEach((b) => {
      const v = store.get(b.dataset.key);
      if (b.type === "checkbox") b.checked = v === "1";
      else b.checked = v === b.value;
      b.addEventListener("change", () => {
        if (b.type === "checkbox") store.set(b.dataset.key, b.checked ? "1" : null);
        else store.set(b.dataset.key, b.value);
        progress();
      });
    });
    function progress() {
      $$("[data-progress]").forEach((p) => {
        const sec = p.closest("section");
        const cbs = $$('input[type="checkbox"][data-key]', sec);
        const done = cbs.filter((c) => c.checked).length;
        const pct = cbs.length ? Math.round((100 * done) / cbs.length) : 0;
        $(".bar i", p).style.width = pct + "%";
        $(".pct", p).textContent = `${pct}% · ${done} of ${cbs.length} ticked`;
      });
    }
    $$("[data-clear]").forEach((btn) => btn.addEventListener("click", () => {
      const sec = btn.closest("section");
      $$("input[data-key]", sec).forEach((b) => { b.checked = false; store.set(b.dataset.key, null); });
      progress();
    }));
    progress();
  }

  /* ---------------- Practice lists: open / close all answers ---------------- */
  function initPractice() {
    $$(".practice").forEach((box) => {
      const answers = $$("details.ans", box);
      if (answers.length < 2) return;
      const bar = document.createElement("div");
      bar.className = "practice-tools";
      bar.innerHTML = '<button class="step-btn" data-open>Show all answers</button><button class="step-btn" data-close hidden>Hide answers</button>';
      box.appendChild(bar);
      const open = $("[data-open]", bar), close = $("[data-close]", bar);
      const sync = () => { const all = answers.every((d) => d.open); open.hidden = all; close.hidden = !answers.some((d) => d.open); };
      open.addEventListener("click", () => { answers.forEach((d) => { d.open = true; }); sync(); });
      close.addEventListener("click", () => { answers.forEach((d) => { d.open = false; }); sync(); });
      answers.forEach((d) => d.addEventListener("toggle", sync));
    });
  }

  /* Model papers: a countdown for a full-length attempt (nothing is stored or sent). */
  function initTimer(box) {
    const start = $("[data-act=start]", box), reset = $("[data-act=reset]", box), clock = $(".clock", box);
    const total = +box.dataset.timer * 60;
    let end = 0, tick = 0;
    const show = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
      clock.textContent = (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0") + (left ? " left" : " · time is up, pens down");
      box.classList.toggle("warn", left > 0 && left <= 600);
      box.classList.toggle("done", left === 0);
      if (!left) clearInterval(tick);
    };
    start.addEventListener("click", () => {
      end = Date.now() + total * 1000; clearInterval(tick); tick = setInterval(show, 1000); show();
      start.hidden = true; reset.hidden = false;
    });
    reset.addEventListener("click", () => {
      clearInterval(tick); clock.textContent = ""; box.classList.remove("warn", "done");
      start.hidden = false; reset.hidden = true;
    });
  }

  /* Mini-projects: open or close all project cards; open the one named in the address. */
  function initProjects() {
    const cards = $$("details.proj");
    $$("[data-proj]").forEach((b) => b.addEventListener("click", () => cards.forEach((d) => { d.open = b.dataset.proj === "open"; })));
    if (/^#p\d+$/.test(location.hash)) { const d = document.getElementById(location.hash.slice(1)); if (d) d.open = true; }
  }

  function boot() {
    $$("[data-calc]").forEach(initCalc);
    $$("[data-timer]").forEach(initTimer);
    initChecklist();
    initPractice();
    initProjects();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
