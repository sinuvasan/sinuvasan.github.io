/* ==========================================================================
   MAT1010 study pages: personalised assignment, completion checklist,
   "show all answers" for practice lists, copy buttons for R code.
   Everything stays in this browser (localStorage); nothing is sent anywhere.
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem("mat1010:" + k); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem("mat1010:" + k) : localStorage.setItem("mat1010:" + k, v); } catch (e) { /* private mode */ } },
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const renderMath = (el) => {
    if (window.renderMathInElement) {
      renderMathInElement(el, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
    }
  };

  /* ---------------- Personalised assignment (last register digit d) ---------------- */
  function initCalc(box) {
    const cfg = (window.MAT1010_PARAMS || {})[box.dataset.calc];
    if (!cfg) return;
    const input = $("input", box), msg = $(".calc-msg", box);
    const qs = $$("[data-template]", box.closest("section"));
    const generic = qs.map((el) => el.innerHTML);
    const outs = $$("[data-param]", box);

    function apply(digit) {
      if (!/^\d$/.test(digit)) {
        qs.forEach((el, i) => { el.innerHTML = generic[i]; renderMath(el); });
        outs.forEach((o) => { o.textContent = "?"; });
        msg.textContent = "Your digit stays in this browser; nothing is sent anywhere.";
        return;
      }
      const d = +digit, v = {};
      Object.keys(cfg).forEach((k) => { v[k] = cfg[k](d); });
      outs.forEach((o) => { o.textContent = digit; });
      qs.forEach((el) => {
        el.innerHTML = esc(el.dataset.template.replace(/\{(v[A-Z])\}/g, (m, k) => (k in v ? String(v[k]) : m)));
        renderMath(el);
      });
      msg.textContent = `d = ${d}. Copy this value onto the first page of your answer script.`;
      store.set("digit", digit);
    }
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(-1);
      apply(input.value);
    });
    const saved = store.get("digit");
    if (saved && /^\d$/.test(saved)) { input.value = saved; apply(saved); }
  }

  /* ---------------- Completion checklist ---------------- */
  function initChecklist() {
    const boxes = $$("input[data-key]");
    if (!boxes.length) return;
    function progress() {
      $$("[data-progress]").forEach((p) => {
        const cbs = $$("input[data-key]", p.closest("section"));
        const done = cbs.filter((c) => c.checked).length;
        const pct = cbs.length ? Math.round((100 * done) / cbs.length) : 0;
        $(".bar i", p).style.width = pct + "%";
        $(".pct", p).textContent = `${pct}% · ${done} of ${cbs.length} ticked`;
      });
    }
    boxes.forEach((b) => {
      b.checked = store.get(b.dataset.key) === "1";
      b.addEventListener("change", () => { store.set(b.dataset.key, b.checked ? "1" : null); progress(); });
    });
    $$("[data-clear]").forEach((btn) => btn.addEventListener("click", () => {
      $$("input[data-key]", btn.closest("section")).forEach((b) => { b.checked = false; store.set(b.dataset.key, null); });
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
      const sync = () => { open.hidden = answers.every((d) => d.open); close.hidden = !answers.some((d) => d.open); };
      open.addEventListener("click", () => { answers.forEach((d) => { d.open = true; }); sync(); });
      close.addEventListener("click", () => { answers.forEach((d) => { d.open = false; }); sync(); });
      answers.forEach((d) => d.addEventListener("toggle", sync));
    });
  }

  /* ---------------- R lab: copy buttons ---------------- */
  function initCopy() {
    $$(".r-block button").forEach((b) => b.addEventListener("click", () => {
      navigator.clipboard.writeText($("code", b.parentElement).textContent).then(() => {
        b.textContent = "Copied";
        setTimeout(() => { b.textContent = "Copy"; }, 1500);
      });
    }));
  }

  function boot() {
    $$("[data-calc]").forEach(initCalc);
    initChecklist();
    initPractice();
    initCopy();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
