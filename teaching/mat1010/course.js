/* ==========================================================================
   MAT1010 course hub
   --------------------------------------------------------------------------
   EDIT THE DATA BELOW. Everything on the page is rendered from COURSE.

   Module status:  "published" | "in-progress" | "planned"
   ========================================================================== */

const COURSE = {
  // where: modules that build the outcome ("lab" links to the R page)
  outcomes: [
    { code: "CO1", where: [1], text: "Apply probability concepts (axioms, conditional probability, Bayes' theorem) to real-world problems." },
    { code: "CO2", where: [2], text: "Model engineering phenomena using discrete and continuous probability distributions." },
    { code: "CO3", where: [1, 2], text: "Implement probability distributions to model random variables and analyse their statistical properties." },
    { code: "CO4", where: [3], text: "Use hypothesis-testing methods to evaluate statistical significance in experiments." },
    { code: "CO5", where: [4], text: "Use correlation and regression techniques for data analysis and predictive modelling." },
    { code: "CO6", where: [5], text: "Conduct analysis of variance and interpret experimental data." },
    { code: "CO7", where: ["lab"], text: "Use statistical software for data analysis and engineering applications." },
  ],

  modules: [
    {
      n: 1,
      title: "Fundamentals of Probability and Random Variables",
      hours: 9,
      status: "published",
      thumb: "venn",
      page: "module-1/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Sample space, axioms, counting", "s1"], ["S2", "Conditional probability; reliability", "s2"],
        ["S3", "Total probability; Bayes", "s3"], ["S4", "Discrete random variables", "s4"], ["S5", "Continuous random variables", "s5"],
        ["S6", "Expectation, variance, moments", "s6"], ["S7", "Joint distributions", "s7"], ["S8", "Covariance and correlation", "s8"],
        ["S9", "Problem-solving session", "pss"], ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"],
        ["A1", "Personal assignment", "assignment"], ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 8, examples: 103 },
      topics: ["Sample space, events and the axioms of probability", "Counting; equally likely outcomes", "Conditional probability, independence, reliability", "Total probability and Bayes' theorem", "Discrete and continuous random variables; pmf, pdf, cdf", "Functions of a random variable", "Expectation, variance, moments, MGF", "Joint, marginal and conditional distributions", "Covariance and correlation"],
      keys: [
        { name: "Bayes' theorem", tex: String.raw`P(F_j\,|\,E)=\frac{P(E\,|\,F_j)\,P(F_j)}{\sum_i P(E\,|\,F_i)\,P(F_i)}` },
        { name: "Variance of a sum", tex: String.raw`\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)` },
      ],
    },
    {
      n: 2,
      title: "Probability Distributions and Sampling Distributions",
      hours: 9,
      status: "published",
      thumb: "bell",
      page: "module-2/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Bernoulli and binomial", "s1"], ["S2", "Binomial: mode and fitting", "s2"],
        ["S3", "Poisson distribution", "s3"], ["S4", "Geometric; memoryless property", "s4"], ["S5", "Uniform and exponential", "s5"],
        ["S6", "Normal distribution", "s6"], ["S7", "Normal approximations", "s7"], ["S8", "CLT; chi-square, t, F", "s8"],
        ["S9", "Problem-solving session", "pss"], ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"],
        ["A2", "Personal assignment", "assignment"], ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 9, examples: 89 },
      topics: ["Bernoulli and binomial distributions; fitting", "Poisson distribution and Poisson process", "Geometric distribution; memoryless property", "Uniform and exponential distributions", "Normal distribution and its table", "Normal approximation; continuity correction", "Central limit theorem", "Chi-square, t and F distributions"],
      keys: [
        { name: "Binomial distribution", tex: String.raw`P(X=k)=\binom nk p^k(1-p)^{n-k}` },
        { name: "Central limit theorem", tex: String.raw`\frac{\bar X-\mu}{\sigma/\sqrt n}\;\to\;N(0,1)\quad\text{as } n\to\infty` },
      ],
    },
    {
      n: 3,
      title: "Testing of Hypothesis",
      hours: 11,
      status: "published",
      thumb: "tail",
      page: "module-3/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Hypotheses; seven steps", "s1"], ["S2", "Type I, II errors; power", "s2"],
        ["S3", "p-values; Z test", "s3"], ["S4", "Two means; proportions", "s4"], ["S5", "One-sample and paired t", "s5"],
        ["S6", "Two-sample t", "s6"], ["S7", "χ² and F tests on variances", "s7"], ["S8", "Goodness of fit; independence", "s8"],
        ["S9", "Sign and signed-rank tests", "s9"], ["S10", "Mann–Whitney; K–S", "s10"], ["S11", "Problem-solving session", "pss"],
        ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"], ["A3", "Personal assignment", "assignment"],
        ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 11, examples: 96 },
      topics: ["Null and alternative hypotheses; seven-step procedure", "Type I and II errors, power, p-value", "Z tests for means and proportions", "One-sample, paired and two-sample t tests", "Chi-square and F tests for variances", "Goodness of fit and independence", "Sign and Wilcoxon signed-rank tests", "Mann–Whitney and Kolmogorov–Smirnov tests"],
      keys: [
        { name: "One-sample t test", tex: String.raw`t=\frac{\bar x-\mu_0}{s/\sqrt n},\qquad \nu=n-1` },
        { name: "Chi-square goodness of fit", tex: String.raw`\chi^2=\sum_i\frac{(o_i-e_i)^2}{e_i}` },
      ],
    },
    {
      n: 4,
      title: "Correlation and Regression",
      hours: 8,
      status: "published",
      thumb: "scatter",
      page: "module-4/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Pearson's correlation", "s1"], ["S2", "Spearman's rank correlation", "s2"],
        ["S3", "Partial and multiple correlation", "s3"], ["S4", "Least-squares line", "s4"], ["S5", "Inference in regression", "s5"],
        ["S6", "Multiple regression", "s6"], ["S7", "Diagnostics and validation", "s7"], ["S8", "Problem-solving session", "pss"],
        ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"], ["A4", "Personal assignment", "assignment"],
        ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 7, examples: 70 },
      topics: ["Scatter diagrams and Pearson's correlation", "Spearman's rank correlation", "Partial and multiple correlation", "Least-squares line; two regression lines", "Tests and intervals in regression", "Multiple linear regression", "Residuals, leverage, multicollinearity, validation"],
      keys: [
        { name: "Pearson's correlation", tex: String.raw`r=\frac{S_{xy}}{\sqrt{S_{xx}\,S_{yy}}}` },
        { name: "Least-squares line", tex: String.raw`b_1=\frac{S_{xy}}{S_{xx}},\qquad b_0=\bar y-b_1\bar x` },
      ],
    },
    {
      n: 5,
      title: "Analysis of Variance",
      hours: 8,
      status: "published",
      thumb: "groups",
      page: "module-5/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Design principles; idea of ANOVA", "s1"], ["S2", "One-way ANOVA", "s2"],
        ["S3", "CRD; comparing means", "s3"], ["S4", "Two-way ANOVA", "s4"], ["S5", "Randomised block design", "s5"],
        ["S6", "Latin square: layout", "s6"], ["S7", "Latin square: analysis; designs", "s7"], ["S8", "Problem-solving session", "pss"],
        ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"], ["A5", "Personal assignment", "assignment"],
        ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 7, examples: 74 },
      topics: ["Principles of experimental design", "One-way ANOVA", "Completely randomised design; critical difference; Tukey", "Two-way ANOVA", "Randomised block design; efficiency", "Latin square design", "Choosing a design"],
      keys: [
        { name: "Partition of variation", tex: String.raw`\text{SST}=\text{SSTr}+\text{SSE}` },
        { name: "F ratio", tex: String.raw`f=\frac{\text{MSTr}}{\text{MSE}}\sim F(k-1,\,N-k)\ \text{under } H_0` },
      ],
    },
  ],

  assessment: {
    theory: [
      { label: "Final Assessment Test", value: 40 },
      { label: "Assignments / mini project / quizzes", value: 30 },
      { label: "CAT – 1", value: 15 },
      { label: "CAT – 2", value: 15 },
    ],
  },

  // First entry of each module = main source of its notes
  reading: {
    1: [["Ross (First Course)", "Ch. 2–7", "probability, random variables, joint distributions, expectation"], ["Walpole", "§2.1–2.7, 3.1–3.4, 4.1–4.3, 7.2–7.3", "engineering examples"], ["Mendenhall", "Ch. 4", "everyday examples"]],
    2: [["Ross (First Course)", "§4.6–4.8, 5.3–5.5, 8.3", "distributions, central limit theorem"], ["Walpole", "§5.2, 5.4–5.5, 6.1–6.6, 8.1–8.7", "sampling distributions; t, χ² and F"]],
    3: [["Walpole", "Ch. 10, 16", "tests of hypotheses, nonparametric tests"], ["Mendenhall", "Ch. 9–10, 14–15", "further examples"]],
    4: [["Walpole", "Ch. 11–12, §16.7", "regression, rank correlation"], ["Mendenhall", "Ch. 12–13, 15", "further examples"], ["Gupta & Kapoor", "partial and multiple correlation", "used in Session 3"]],
    5: [["Walpole", "Ch. 13", "one-factor and block designs"], ["Mendenhall", "Ch. 11", "further examples"], ["Gupta & Kapoor", "Latin square design", "used in Sessions 6 and 7"]],
  },

  books: [
    { kind: "Textbook", title: "Introduction to Probability and Statistics for Engineers and Scientists", author: "Sheldon M. Ross", pub: "Academic Press · 6th ed., 2021", spine: "#e3c27a" },
    { kind: "Textbook", title: "Fundamentals of Mathematical Statistics", author: "S. C. Gupta, V. K. Kapoor", pub: "Sultan Chand · 12th ed., 2020", spine: "#d3b068" },
    { kind: "Used in the notes", title: "A First Course in Probability", author: "Sheldon Ross", pub: "Pearson · 8th ed., 2010", spine: "#c9a45c" },
    { kind: "Reference", title: "Probability and Statistics for Engineers and Scientists", author: "Walpole, Myers, Myers, Ye", pub: "Pearson · 9th ed., 2012", spine: "#a8884c" },
    { kind: "Used in the notes", title: "Introduction to Probability and Statistics", author: "Mendenhall, Beaver, Beaver", pub: "Brooks/Cole · 13th ed.", spine: "#8f7340" },
    { kind: "Reference", title: "Probability and Statistics for Engineers", author: "Johnson, Miller, Freund", pub: "Pearson · 9th ed., 2018", spine: "#6f5b35" },
    { kind: "Lab textbook", title: "Probability and Statistics with R", author: "Ugarte, Militino, Arnholt", pub: "CRC Press · 2nd ed., 2016", spine: "#6b5a3a" },
    { kind: "Lab reference", title: "The Book of R", author: "Tilman M. Davies", pub: "No Starch Press · 2016", spine: "#57492f" },
  ],
};

/* ==========================================================================
   Rendering & behaviour (no need to edit below)
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const GOLDS = ["#f3d791", "#e3c27a", "#c9a45c", "#a8884c", "#8f7340", "#6f5b35"];

  function tex(el) {
    if (!window.katex) return;
    const src = el.getAttribute("data-tex");
    try {
      katex.render(src, el, { displayMode: el.hasAttribute("data-display"), throwOnError: false });
    } catch (e) { el.textContent = src; }
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  /* ---------------- Site nav ---------------- */
  function initNav() {
    const nav = $("#siteNav");
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const btn = $("#navToggle");
    const links = $("#navLinks");
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("is-open", open);
    });
  }

  /* ---------------- Course tabs scroll-spy ---------------- */
  function initTabs() {
    const links = $$("#courseTabs a");
    const sections = links.map((a) => $(a.getAttribute("href")));
    const bar = $("#tabsProgressBar");

    function update() {
      const y = window.scrollY + window.innerHeight * 0.3;
      let idx = -1;
      sections.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
      links.forEach((a, i) => a.classList.toggle("is-active", i === idx));

      const first = sections[0].offsetTop - window.innerHeight * 0.3;
      const last = document.body.scrollHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.scrollY - first) / (last - first)));
      bar.style.width = (p * 100).toFixed(1) + "%";

      const active = links[idx];
      if (active) {
        const ul = active.parentElement.parentElement;
        const l = active.offsetLeft, r = l + active.offsetWidth;
        if (l < ul.scrollLeft || r > ul.scrollLeft + ul.clientWidth) ul.scrollLeft = l - 16;
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Overview ---------------- */
  function renderOutcomes() {
    $("#outcomes").innerHTML = COURSE.outcomes.map((o) => `
      <li class="outcome">
        <span class="outcome-code">${o.code}</span>
        <p>${o.text}</p>
        <span style="display:grid;gap:4px">${o.where.map((w) => (w === "lab" ? '<a href="r-lab/">R lab →</a>' : `<a href="#module-${w}" data-open-module="${w}">Module ${w} →</a>`)).join(" ")}</span>
      </li>`).join("");
  }

  function renderBudget() {
    const lec = $("#budgetLectures");
    lec.setAttribute("aria-label", COURSE.modules.map((m) => `Module ${m.n}: ${m.hours} hours`).join(", "));
    lec.innerHTML = COURSE.modules.map((m, i) => `
      <div class="budget-seg${i >= 3 ? " is-dark" : ""}" style="flex:${m.hours};--seg:${GOLDS[i]}" title="Module ${m.n} · ${m.title} · ${m.hours} h">
        <span>M${m.n} · ${m.hours}h</span>
      </div>`).join("");
  }

  /* ---------------- Modules ---------------- */
  const STATUS_LABEL = { published: "Published", "in-progress": "In progress", planned: "Coming soon" };

  const ICONS = {
    notes: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M9.5 1.5v3h3M5.5 8h5M5.5 10.5h5"/></svg>',
    problems: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 6a2 2 0 1 1 2.8 1.8C8.3 8 8 8.4 8 9v.5"/><circle cx="8" cy="12" r=".6" fill="currentColor"/><circle cx="8" cy="8" r="6.5"/></svg>',
    slides: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="2.5" width="13" height="9" rx="1"/><path d="M8 11.5v3M5.5 14.5h5"/></svg>',
    solutions: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="7" width="10" height="7.5" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
    arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  };
  const RES_NAME = { notes: "Lecture notes", problems: "Problem set", slides: "Slides", solutions: "Solutions" };

  function lessonBlock(m) {
    if (!m.page) {
      return `<div class="lesson-cta is-soon">
        <span class="res-icon">${ICONS.notes}</span>
        <span><b>Interactive lesson</b><small>Coming soon: session notes, live graphs, worked examples, practice, quiz and assignment</small></span>
      </div>`;
    }
    const c = m.counts || {};
    return `<a class="lesson-cta" href="${m.page}">
        <span class="res-icon">${ICONS.arrow}</span>
        <span><b>Open the interactive lesson</b>
          <small>${c.graphs || 0} live graphs · ${c.examples || 0} worked examples · practice with answers · quiz · personal assignment</small></span>
      </a>
      <ul class="lesson-jump">
        ${m.sections.map(([n, t, id]) => `<li><a href="${m.page}#${id}"><span>${n}</span>${t}</a></li>`).join("")}
      </ul>`;
  }

  function renderModules() {
    const list = $("#moduleList");
    list.innerHTML = COURSE.modules.map((m) => {
      const cos = COURSE.outcomes.filter((o) => o.where.includes(m.n));
      return `
      <article class="module reveal" id="module-${m.n}" data-module="${m.n}">
        <button class="module-head" aria-expanded="false" aria-controls="module-body-${m.n}">
          <span class="module-num">${String(m.n).padStart(2, "0")}</span>
          <span>
            <span class="module-title">${m.title}</span>
            <span class="module-meta">
              <span>${m.hours} lecture hours</span><span class="dot"></span>
              <span>${m.topics.length} topics</span><span class="dot"></span>
              <span>${cos.map((o) => o.code).join(", ")}</span>
              <span class="status status--${m.status} module-mobile-status">${STATUS_LABEL[m.status]}</span>
            </span>
          </span>
          <span class="status status--${m.status}">${STATUS_LABEL[m.status]}</span>
          <canvas class="module-thumb" data-thumb="${m.thumb}" aria-hidden="true"></canvas>
          <span class="module-chevron" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 6 8 10.5 12.5 6"/></svg></span>
        </button>
        <div class="module-body" id="module-body-${m.n}" role="region" aria-label="Module ${m.n} details">
          <div class="module-body-inner">
            <div class="module-content">
              <div>
                <p class="block-label">Topics</p>
                <ul class="topics">${m.topics.map((t) => `<li>${t}</li>`).join("")}</ul>

                <p class="block-label" style="margin-top:26px">Key results</p>
                <div class="key-results">
                  ${m.keys.map((k) => `<div class="key"><div class="key-name">${k.name}</div><div data-tex="${k.tex.replace(/"/g, "&quot;")}" data-display></div></div>`).join("")}
                </div>

                <p class="block-label" style="margin-top:26px">Textbook reading</p>
                <ul class="reading-list">
                  ${(COURSE.reading[m.n] || []).map(([b, sec, what]) => `<li><b>${b}</b><span>${sec}</span><em>${what}</em></li>`).join("")}
                </ul>
              </div>
              <div>
                <p class="block-label">Lesson</p>
                ${lessonBlock(m)}

                ${cos.map((o) => `<p class="module-co"><span class="outcome-code">${o.code}</span><span>${o.text}</span></p>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </article>`;
    }).join("");

    // Accordion behaviour
    $$(".module-head", list).forEach((btn) => {
      btn.addEventListener("click", () => toggleModule(btn.closest(".module")));
    });

    // Render math lazily on first open, thumbnails right away
    $$(".module-thumb", list).forEach((c) => drawThumb(c, c.dataset.thumb, 0));
    $$(".module", list).forEach((mod) => {
      const c = $(".module-thumb", mod);
      let raf, t0;
      mod.addEventListener("pointerenter", () => {
        if (reduceMotion) return;
        t0 = performance.now();
        const loop = (now) => { drawThumb(c, c.dataset.thumb, (now - t0) / 1000); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
      });
      mod.addEventListener("pointerleave", () => cancelAnimationFrame(raf));
    });
  }

  function toggleModule(mod, force) {
    const open = force !== undefined ? force : !mod.classList.contains("is-open");
    mod.classList.toggle("is-open", open);
    $(".module-head", mod).setAttribute("aria-expanded", String(open));
    if (open) $$("[data-tex]", mod).forEach((el) => { if (!el.dataset.done) { tex(el); el.dataset.done = 1; } });
  }

  function renderProgress() {
    const total = COURSE.modules.length;
    const pub = COURSE.modules.filter((m) => m.status === "published").length;
    const prog = COURSE.modules.filter((m) => m.status === "in-progress").length;
    const C = 2 * Math.PI * 24;
    const frac = (pub + prog * 0.5) / total;
    $("#progressCard").innerHTML = `
      <svg class="progress-ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle class="track" cx="28" cy="28" r="24"/>
        <circle class="val" cx="28" cy="28" r="24" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
      </svg>
      <div class="progress-text">
        <b>${pub} of ${total} published</b>
        <div class="progress-legend">
          <span class="status status--published">${pub} published</span>
          <span class="status status--in-progress">${prog} in progress</span>
          <span class="status status--planned">${total - pub - prog} coming</span>
        </div>
      </div>`;
    requestAnimationFrame(() => {
      $(".progress-ring .val").style.strokeDashoffset = String(C * (1 - frac));
    });
  }

  /* ---------------- Module thumbnails ---------------- */
  function drawThumb(canvas, kind, t) {
    const { ctx, w, h } = setupCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    const gold = (a) => `rgba(227,194,122,${a})`;
    const cream = (a) => `rgba(244,236,219,${a})`;
    ctx.lineCap = "round";

    const base = h - 10;
    const axis = () => { ctx.strokeStyle = gold(0.3); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, base); ctx.lineTo(w - 6, base); ctx.stroke(); };
    const bell = (x, c, s) => Math.exp(-0.5 * ((x - c) / s) ** 2) * (h - 26);
    const line = (f, a, b) => { ctx.beginPath(); for (let x = a; x <= b; x++) x === a ? ctx.moveTo(x, base - f(x)) : ctx.lineTo(x, base - f(x)); };

    if (kind === "venn") {
      const r = h * 0.33, d = r * (0.62 + 0.18 * Math.sin(t * 1.6)), cx = w / 2, cy = h / 2;
      ctx.save(); ctx.beginPath(); ctx.arc(cx - d, cy, r, 0, 7); ctx.clip();
      ctx.fillStyle = gold(0.5); ctx.beginPath(); ctx.arc(cx + d, cy, r, 0, 7); ctx.fill(); ctx.restore();
      ctx.lineWidth = 1.5; [[-d, "#f3d791"], [d, cream(0.75)]].forEach(([x, c]) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx + x, cy, r, 0, 7); ctx.stroke(); });
      ctx.strokeStyle = gold(0.25); ctx.strokeRect(8, 6, w - 16, h - 12);
    }

    if (kind === "bell") {
      axis(); const c = w / 2, s = w * 0.15, n = 15, b = (w - 24) / n;
      for (let i = 0; i < n; i++) { const x = 12 + b * (i + 0.5), y = bell(x, c, s) * (1 + 0.12 * Math.sin(i * 2.4 + t * 2.5)); ctx.fillStyle = gold(0.35); ctx.fillRect(x - b * 0.42, base - y, b * 0.84, y); }
      line((x) => bell(x, c, s), 8, Math.floor(w - 8)); ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.6; ctx.stroke();
    }

    if (kind === "tail") {
      axis(); const c = w * 0.44, s = w * 0.15, k = Math.round(c + s * (1.5 + 0.25 * Math.sin(t * 1.5))), f = (x) => bell(x, c, s);
      line(f, k, Math.floor(w - 8)); ctx.lineTo(w - 8, base); ctx.lineTo(k, base); ctx.fillStyle = "rgba(240,160,140,.6)"; ctx.fill();
      line(f, 8, Math.floor(w - 8)); ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = cream(0.6); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(k, base); ctx.lineTo(k, base - h * 0.55); ctx.stroke(); ctx.setLineDash([]);
    }

    if (kind === "scatter") {
      const tilt = 0.55 + 0.06 * Math.sin(t * 1.5), Y = (x) => h * 0.5 - (x - w / 2) * tilt * (h / w) * 1.1;
      ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(8, Y(8)); ctx.lineTo(w - 8, Y(w - 8)); ctx.stroke();
      for (let i = 0; i < 17; i++) { const x = 14 + (i * (w - 28)) / 16, y = Y(x) + Math.sin(i * 12.99) * h * 0.13; ctx.fillStyle = cream(0.8); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
    }

    if (kind === "groups") {
      [0.62, 0.3, 0.5].forEach((m, i) => {
        const x = w * (0.22 + 0.28 * i), y = h * (0.5 + (m - 0.47) * (1 + 0.25 * Math.sin(t * 1.6)));
        ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.stroke();
        for (let j = 0; j < 5; j++) { ctx.fillStyle = cream(0.7); ctx.beginPath(); ctx.arc(x + (j - 2) * 6, y + Math.sin(j * 7.3 + i) * h * 0.13, 2, 0, 7); ctx.fill(); }
      });
      ctx.strokeStyle = gold(0.35); ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, h / 2); ctx.lineTo(w - 8, h / 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  /* ---------------- Assessment ---------------- */
  function donut(container, items, centreLabel) {
    const R = 70, C = 2 * Math.PI * R, gap = 3;
    let acc = 0;
    const segs = items.map((it, i) => {
      const len = (it.value / 100) * C;
      const s = `<circle cx="90" cy="90" r="${R}" stroke="${GOLDS[i * (items.length > 2 ? 1 : 2)]}" stroke-width="18"
        stroke-dasharray="0 ${C}" data-len="${Math.max(0, len - gap)}" data-off="${-acc}"
        stroke-dashoffset="${-acc}" data-i="${i}"><title>${it.label}: ${it.value}%</title></circle>`;
      acc += len;
      return s;
    }).join("");

    container.innerHTML = `
      <svg class="donut" viewBox="0 0 180 180" role="img" aria-label="${items.map((i) => `${i.label} ${i.value}%`).join(", ")}">
        <g transform="rotate(-90 90 90)">${segs}</g>
        <text x="90" y="92" text-anchor="middle" class="donut-center-big">100</text>
        <text x="90" y="112" text-anchor="middle" class="donut-center-small">${centreLabel}</text>
      </svg>
      <ul class="donut-legend">
        ${items.map((it, i) => `<li data-i="${i}"><i style="background:${GOLDS[i * (items.length > 2 ? 1 : 2)]}"></i><span>${it.label}</span><b>${it.value}%</b></li>`).join("")}
      </ul>`;

    const circles = $$("circle", container);
    const grow = () => circles.forEach((c) => c.setAttribute("stroke-dasharray", `${c.dataset.len} ${C}`));
    if (reduceMotion || !("IntersectionObserver" in window)) grow();
    else {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { grow(); io.disconnect(); } }, { threshold: 0.4 });
      io.observe(container);
    }

    // Linked hover between legend and arcs
    const lis = $$("li", container);
    const hot = (i) => {
      circles.forEach((c) => (c.style.opacity = i === null || +c.dataset.i === i ? 1 : 0.25));
      lis.forEach((l) => l.classList.toggle("is-hot", +l.dataset.i === i));
    };
    [...circles, ...lis].forEach((el) => {
      el.addEventListener("pointerenter", () => hot(+el.dataset.i));
      el.addEventListener("pointerleave", () => hot(null));
    });
  }

  function renderReadingGuide() {
    const el = $("#readingGuide");
    if (!el) return;
    el.innerHTML = `<thead><tr><th>Module</th><th>Main source of the notes</th><th>Also used</th></tr></thead><tbody>` +
      COURSE.modules.map((m) => {
        const [k, ...o] = (COURSE.reading[m.n] || []).map(([b, sec]) => `<b>${b}</b>: ${sec}`);
        return `<tr><th scope="row"><span class="mono">M${m.n}</span> ${m.title}</th><td>${k}</td><td>${o.join("<br>")}</td></tr>`;
      }).join("") + `</tbody>`;
  }

  function renderBooks() {
    $("#shelf").innerHTML = COURSE.books.map((b, i) => `
      <article class="book reveal" style="--spine:${b.spine};--d:${i * 0.06}s">
        <span class="book-kind">${b.kind}</span>
        <h3 class="book-title">${b.title}</h3>
        <div class="book-author">${b.author}</div>
        <div class="book-pub">${b.pub}</div>
      </article>`).join("");
  }

  function fillSlider(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", p + "%");
  }

  /* ---------------- Galton board ---------------- */
  function initGalton() {
    const canvas = $("#galtonCanvas"), sn = $("#gRows"), sp = $("#gP"), btn = $("#gReset");
    let bins = [], balls = [], total = 0, n = 10, p = 0.5, visible = false, raf = null, frame = 0;
    const pmf = (k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c * p ** k * (1 - p) ** (n - k); };

    function reset() {
      n = +sn.value; p = +sp.value; bins = Array(n + 1).fill(0); balls = []; total = 0;
      [sn, sp].forEach(fillSlider);
      $("#gRowsOut").textContent = n; $("#gPOut").textContent = p.toFixed(2);
      if (reduceMotion) { for (let i = 0; i < 2000; i++) { let k = 0; for (let r = 0; r < n; r++) k += Math.random() < p; bins[k]++; total++; } }
      draw();
    }
    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const split = h * 0.5, dx = Math.min(34, (w - 40) / (n + 1)), dy = (split - 36) / n, X = (r, k) => w / 2 + (k - r / 2) * dx, base = h - 26, H = base - split - 14;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(227,194,122,.45)";
      for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) { ctx.beginPath(); ctx.arc(X(r, k), 24 + r * dy, 2, 0, 7); ctx.fill(); }
      const P = bins.map((_, k) => pmf(k)), top = Math.max(...P, ...bins.map((b) => (total ? b / total : 0))) * 1.05;
      ctx.font = "10.5px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      bins.forEach((b, k) => {
        const y = total ? (b / total / top) * H : 0;
        ctx.fillStyle = "rgba(243,215,145,.55)"; ctx.fillRect(X(n, k) - dx * 0.42, base - y, dx * 0.84, y);
        ctx.fillStyle = "rgba(169,163,148,.85)"; if (dx > 17 || k % 2 === 0) ctx.fillText(k, X(n, k), base + 15);
      });
      ctx.strokeStyle = "#8fb3ff"; ctx.lineWidth = 1.8; ctx.beginPath();
      P.forEach((v, k) => { const y = base - (v / top) * H; k ? ctx.lineTo(X(n, k), y) : ctx.moveTo(X(n, k), y); }); ctx.stroke();
      ctx.fillStyle = "#8fb3ff"; P.forEach((v, k) => { ctx.beginPath(); ctx.arc(X(n, k), base - (v / top) * H, 3, 0, 7); ctx.fill(); });
      ctx.fillStyle = "#f3d791";
      balls.forEach((b) => { const u = b.t - Math.floor(b.t), r = Math.floor(b.t), x0 = X(r, b.path[r]), x1 = X(r + 1, b.path[r + 1]); ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * u, 18 + (r + u * u) * dy, 3.6, 0, 7); ctx.fill(); });
      const m = total ? bins.reduce((s, b, k) => s + b * k, 0) / total : 0;
      $("#gCount").textContent = total.toLocaleString("en-IN");
      $("#gMean").textContent = total ? `mean ${m.toFixed(2)}, expected np = ${(n * p).toFixed(2)}` : "";
    }
    function loop() {
      if (!visible) { raf = null; return; }
      if (frame++ % 3 === 0 && total + balls.length < 5000) { const path = [0]; for (let r = 0; r < n; r++) path.push(path[r] + (Math.random() < p ? 1 : 0)); balls.push({ t: 0, path }); }
      balls.forEach((b) => { b.t += 0.11; });
      balls = balls.filter((b) => { if (b.t < n) return true; bins[b.path[n]]++; total++; return false; });
      draw(); raf = requestAnimationFrame(loop);
    }
    [sn, sp].forEach((s) => s.addEventListener("input", reset));
    btn.addEventListener("click", reset);
    reset();
    window.addEventListener("resize", draw);
    if (!reduceMotion) new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
  }

  /* ---------------- Cross-links ---------------- */
  function initLinks() {
    document.addEventListener("click", (e) => {
      const openMod = e.target.closest("[data-open-module]");
      if (openMod) {
        const mod = $("#module-" + openMod.dataset.openModule);
        if (mod) toggleModule(mod, true);
      }
      const flash = e.target.closest("[data-flash]");
      if (flash) {
        const el = $("#" + flash.dataset.flash);
        if (el) { el.classList.add("is-flash"); setTimeout(() => el.classList.remove("is-flash"), 1600); }
      }
    });

    // Deep link: #module-3 opens that module
    const m = location.hash.match(/^#module-(\d)$/);
    if (m) { const mod = $("#module-" + m[1]); if (mod) toggleModule(mod, true); }
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    initNav();
    renderOutcomes();
    renderBudget();
    renderModules();
    renderProgress();
    donut($("#donutTheory"), COURSE.assessment.theory, "THEORY");
    renderBooks();
    renderReadingGuide();
    initReveal();
    initTabs();

    $$("[data-tex]").forEach((el) => { if (!el.closest(".module")) tex(el); });

    initGalton();
    initLinks();

    if (window.SymmetryFlow) SymmetryFlow.mount($("#flow"), { centre: [0.74, 0.5] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
