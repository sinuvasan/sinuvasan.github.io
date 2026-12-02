/* ==========================================================================
   MAT1023 course hub
   --------------------------------------------------------------------------
   EDIT THE DATA BELOW to publish materials. Everything on the page is
   rendered from COURSE, so you never touch the HTML.

   Module status:  "published" | "in-progress" | "planned"
   Interactive lesson: set  page: "module-N/"  and list its sections, as in
   Module 1. Modules without a page show "Interactive lesson coming soon".
   ========================================================================== */

const COURSE = {
  outcomes: [
    { code: "CO1", module: 1, text: "Evaluate partial derivatives and solve optimisation problems in several variables, with or without constraints." },
    { code: "CO2", module: 2, text: "Evaluate multiple integrals in Cartesian, polar, cylindrical and spherical coordinates." },
    { code: "CO3", module: 3, text: "Understand gradient, directional derivative, divergence and curl, and the theorems of Green, Stokes and Gauss." },
    { code: "CO4", module: 4, text: "Use several solution methods to solve second-order ordinary differential equations." },
    { code: "CO5", module: 5, text: "Apply Laplace transforms and their properties to solve differential equations and analyse engineering systems." },
    { code: "CO6", module: 6, text: "Understand the basic concepts of Fourier series and their applications." },
  ],

  modules: [
    {
      n: 1,
      title: "Functions of Several Variables",
      hours: 8,
      status: "in-progress",
      thumb: "contour",
      page: "module-1/",
      sections: [
        ["1.1", "Functions of two variables", "s1"], ["1.2", "Partial derivatives", "s2"],
        ["1.3", "Total differential", "s3"], ["1.4", "Jacobian", "s4"],
        ["1.5", "Taylor's expansion", "s5"], ["1.6", "Maxima & minima", "s6"],
        ["1.7", "Lagrange multipliers", "s7"], ["1.8", "Simple PDEs", "s8"],
        ["A1", "Assignment 1", "assignment"],
      ],
      counts: { graphs: 8, examples: 16, exercises: 17 },
      topics: [
        "Functions of two variables", "Partial derivatives", "Total differential",
        "Jacobian & its properties", "Taylor's expansion in two variables",
        "Maxima & minima", "Constrained extrema", "Lagrange multipliers",
        "Simple PDEs & their solutions",
      ],
      keys: [
        { name: "Lagrange multiplier condition", tex: String.raw`\nabla f = \lambda\,\nabla g, \qquad g(x,y) = 0` },
        { name: "Jacobian", tex: String.raw`J = \frac{\partial(u,v)}{\partial(x,y)} = \begin{vmatrix} u_x & u_y \\ v_x & v_y \end{vmatrix}` },
      ],
      lab: [1, 2, 3, 4],
    },
    {
      n: 2,
      title: "Multiple Integrals",
      hours: 8,
      status: "in-progress",
      page: "module-2/",
      sections: [
        ["2.1", "Over rectangles", "s1"], ["2.2", "General regions", "s2"],
        ["2.3", "Change of order", "s3"], ["2.4", "Polar coordinates", "s4"],
        ["2.5", "Triple integrals", "s5"], ["2.6", "Cylindrical & spherical", "s6"],
        ["2.7", "Area, mass, volume", "s7"], ["A2", "Assignment 2", "assignment"],
      ],
      counts: { graphs: 6, examples: 14, exercises: 14 },
      thumb: "polar",
      topics: [
        "Double integrals", "Change of order of integration",
        "Cartesian ↔ polar", "Triple integrals",
        "Cylindrical & spherical coordinates", "Mass, area & volume",
      ],
      keys: [
        { name: "Polar area element", tex: String.raw`dx\,dy = r\,dr\,d\theta` },
        { name: "Spherical volume element", tex: String.raw`dV = \rho^{2}\sin\phi\;d\rho\,d\phi\,d\theta` },
      ],
      lab: [5, 6],
    },
    {
      n: 3,
      title: "Vector Calculus",
      hours: 8,
      status: "in-progress",
      page: "module-3/",
      sections: [
        ["3.1", "Scalar & vector fields", "s1"], ["3.2", "Gradient", "s2"],
        ["3.3", "Divergence & curl", "s3"], ["3.4", "Line integrals", "s4"],
        ["3.5", "Conservative fields", "s5"], ["3.6", "Green's theorem", "s6"],
        ["3.7", "Surface integrals", "s7"], ["3.8", "Gauss divergence", "s8"],
        ["3.9", "Stokes' theorem", "s9"], ["A3", "Assignment 3", "assignment"],
      ],
      counts: { graphs: 7, examples: 18, exercises: 18 },
      thumb: "field",
      topics: [
        "Scalar & vector fields", "Gradient", "Directional derivative",
        "Divergence & curl", "Conservative fields & potentials",
        "Line, surface & volume integrals", "Green's theorem",
        "Stokes' theorem", "Gauss divergence theorem",
      ],
      keys: [
        { name: "Gauss divergence theorem", tex: String.raw`\iiint_V \nabla\!\cdot\mathbf{F}\,dV = \iint_{S} \mathbf{F}\cdot\mathbf{n}\,dS` },
        { name: "Stokes' theorem", tex: String.raw`\oint_C \mathbf{F}\cdot d\mathbf{r} = \iint_S (\nabla\times\mathbf{F})\cdot\mathbf{n}\,dS` },
      ],
      lab: [7, 8],
    },
    {
      n: 4,
      title: "Second-Order Ordinary Differential Equations",
      hours: 8,
      status: "in-progress",
      page: "module-4/",
      sections: [
        ["4.1", "Structure of solutions", "s1"], ["4.2", "Constant coefficients", "s2"],
        ["4.3", "Undetermined coefficients", "s3"], ["4.4", "Variation of parameters", "s4"],
        ["4.5", "Cauchy–Euler", "s5"], ["4.6", "Mass–spring systems", "s6"],
        ["4.7", "LCR circuits", "s7"], ["A4", "Assignment 4", "assignment"],
      ],
      counts: { graphs: 5, examples: 14, exercises: 14 },
      thumb: "oscillation",
      topics: [
        "Linear ODEs with constant coefficients", "Homogeneous & non-homogeneous",
        "Undetermined coefficients", "Variation of parameters",
        "Cauchy–Euler equations", "Mass–spring systems", "LCR circuits",
      ],
      keys: [
        { name: "Variation of parameters", tex: String.raw`y_p = -y_1\!\int\!\frac{y_2\,r}{W}\,dx + y_2\!\int\!\frac{y_1\,r}{W}\,dx` },
        { name: "Cauchy–Euler equation", tex: String.raw`x^{2}y'' + a\,x\,y' + b\,y = 0 \;\Rightarrow\; y = x^{m}` },
      ],
      lab: [9],
      demo: "spring",
    },
    {
      n: 5,
      title: "Laplace Transforms",
      hours: 8,
      status: "in-progress",
      page: "module-5/",
      sections: [
        ["5.1", "Definition & simple functions", "s1"], ["5.2", "Properties", "s2"],
        ["5.3", "Inverse & partial fractions", "s3"], ["5.4", "Convolution theorem", "s4"],
        ["5.5", "Initial & final value", "s5"], ["5.6", "Solving ODEs", "s6"],
        ["5.7", "Transfer functions", "s7"], ["A5", "Assignment 5", "assignment"],
      ],
      counts: { graphs: 5, examples: 14, exercises: 14 },
      thumb: "splane",
      topics: [
        "Definition & simple functions", "Properties", "Inverse transforms",
        "Partial fractions", "Convolution theorem",
        "Initial & final value theorems", "Solving ODEs", "Transfer functions",
      ],
      keys: [
        { name: "Definition", tex: String.raw`\mathcal{L}\{f\}(s) = \int_0^\infty e^{-st} f(t)\,dt` },
        { name: "Convolution theorem", tex: String.raw`\mathcal{L}\{f * g\} = F(s)\,G(s)` },
      ],
      lab: [10],
    },
    {
      n: 6,
      title: "Introduction to Fourier Series",
      hours: 5,
      status: "in-progress",
      page: "module-6/",
      sections: [
        ["6.1", "Fourier series & Euler formulas", "s1"], ["6.2", "Even & odd functions", "s2"],
        ["6.3", "Any period 2L", "s3"], ["6.4", "Half-range series", "s4"],
        ["6.5", "Parseval & energy", "s5"], ["A6", "Assignment 6", "assignment"],
      ],
      counts: { graphs: 4, examples: 7, exercises: 10 },
      thumb: "fourier",
      topics: [
        "Periodic functions", "Fourier series expansion", "Euler's formulas",
        "Even & odd functions", "Half-range series", "Parseval's identity",
        "Energy of a signal",
      ],
      keys: [
        { name: "Fourier series (Kreyszig's form)", tex: String.raw`f(x) = a_0 + \sum_{n=1}^{\infty}\big(a_n\cos nx + b_n \sin nx\big)` },
        { name: "Parseval's identity", tex: String.raw`2a_0^{2} + \sum_{n=1}^{\infty}\big(a_n^{2} + b_n^{2}\big) = \frac{1}{\pi}\int_{-\pi}^{\pi} f^{2}\,dx` },
      ],
      lab: [],
      demo: "fourier",
    },
  ],

  lab: [
    { n: 1, title: "Introduction to calculus through MATLAB: symbolic computation", hours: 4, module: 1 },
    { n: 2, title: "Plotting and visualising curves and surfaces", hours: 2, module: 1 },
    { n: 3, title: "Maxima and minima of functions of several variables", hours: 4, module: 1 },
    { n: 4, title: "Lagrange multiplier optimisation", hours: 2, module: 1 },
    { n: 5, title: "Volume under a surface by double integrals", hours: 3, module: 2 },
    { n: 6, title: "Evaluating triple integrals", hours: 3, module: 2 },
    { n: 7, title: "Demonstrating gradient, divergence and curl", hours: 4, module: 3 },
    { n: 8, title: "Evaluating line integrals of vector fields", hours: 2, module: 3 },
    { n: 9, title: "Solving linear ordinary differential equations", hours: 3, module: 4 },
    { n: 10, title: "Solving linear ODEs with the Laplace transform", hours: 3, module: 5 },
  ],

  assessment: {
    theory: [
      { label: "Assignments / Quizzes", value: 30 },
      { label: "CAT – 1", value: 15 },
      { label: "CAT – 2", value: 15 },
      { label: "Final Assessment Test", value: 40 },
    ],
    lab: [
      { label: "Internal evaluation", value: 60 },
      { label: "Final Assessment Test", value: 40 },
    ],
  },

  // CO → PO1..PO5 articulation (from the syllabus)
  coPo: {
    cols: ["PO1", "PO2", "PO3", "PO4", "PO5"],
    rows: {
      CO1: [3, 3, 2, 2, 1],
      CO2: [3, 2, 2, 1, 1],
      CO3: [3, 3, 2, 3, 2],
      CO4: [3, 3, 2, 2, 1],
      CO5: [3, 3, 3, 2, 2],
      CO6: [3, 3, 2, 2, 1],
    },
  },

  // Textbook reading per module. Section numbers: Kreyszig 10th ed., Thomas 14th ed.
  reading: {
    1: [["Thomas", "§14.1–14.9", "functions, limits, partials, differentials, extrema, Lagrange, Taylor"],
        ["Thomas", "§15.8", "Jacobians"],
        ["Kreyszig", "§9.6, §12.1", "calculus review; basic concepts of PDEs"]],
    2: [["Thomas", "§15.1–15.8", "double and triple integrals, polar, cylindrical, spherical"],
        ["Kreyszig", "§10.3, §10.7", "double integrals review; triple integrals"]],
    3: [["Kreyszig", "§9.4, §9.7–9.9", "vector fields, gradient, divergence, curl"],
        ["Kreyszig", "§10.1–10.9", "line and surface integrals; Green, Gauss, Stokes"],
        ["Thomas", "§14.5, §16.1–16.8", "the same topics, with more worked practice"]],
    4: [["Kreyszig", "§2.1–2.10", "second-order linear ODEs, mass–spring, Euler–Cauchy, circuits, variation of parameters"]],
    5: [["Kreyszig", "§6.1–6.6", "transforms, shifting, partial fractions, convolution, transfer function"],
        ["Kreyszig", "§6.9", "table of Laplace transforms"],
        ["Grewal", "Laplace chapter", "initial and final value theorems (not in Kreyszig ch. 6)"]],
    6: [["Kreyszig", "§11.1–11.2", "Fourier series, even/odd functions, half-range expansions"],
        ["Kreyszig", "§11.4", "Parseval's identity"]],
  },

  books: [
    { kind: "Textbook", title: "Advanced Engineering Mathematics", author: "Erwin Kreyszig", pub: "Wiley India · 11th ed. (Indian adaptation), 2025", spine: "#e3c27a" },
    { kind: "Textbook", title: "Higher Engineering Mathematics", author: "B. S. Grewal", pub: "Khanna Publishers · 44th ed., 2020", spine: "#c9a45c" },
    { kind: "Reference", title: "Thomas' Calculus", author: "G. B. Thomas, M. D. Weir, J. Hass", pub: "Pearson · 15th ed., 2023", spine: "#8f7340" },
    { kind: "Reference", title: "Advanced Engineering Mathematics", author: "Dennis G. Zill", pub: "Jones & Bartlett · 6th ed., 2018", spine: "#6b5a3a" },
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
        <a href="#module-${o.module}" data-open-module="${o.module}">Module ${o.module} →</a>
      </li>`).join("");
  }

  function renderBudget() {
    const lec = $("#budgetLectures");
    lec.setAttribute("aria-label", COURSE.modules.map((m) => `Module ${m.n}: ${m.hours} hours`).join(", "));
    lec.innerHTML = COURSE.modules.map((m, i) => `
      <div class="budget-seg${i >= 3 ? " is-dark" : ""}" style="flex:${m.hours};--seg:${GOLDS[i]}" title="Module ${m.n} · ${m.title} · ${m.hours} h">
        <span>M${m.n} · ${m.hours}h</span>
      </div>`).join("");

    const byMod = {};
    COURSE.lab.forEach((e) => { byMod[e.module] = (byMod[e.module] || 0) + e.hours; });
    const lab = $("#budgetLab");
    lab.setAttribute("aria-label", Object.entries(byMod).map(([m, h]) => `Module ${m} experiments: ${h} hours`).join(", "));
    lab.innerHTML = Object.entries(byMod).map(([m, h]) => `
      <div class="budget-seg${m - 1 >= 3 ? " is-dark" : ""}" style="flex:${h};--seg:${GOLDS[m - 1]}" title="Experiments for Module ${m} · ${h} h">
        <span>M${m} · ${h}h</span>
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
        <span><b>Interactive lesson</b><small>Coming soon: methods, live graphs, worked examples, exercises and an assignment</small></span>
      </div>`;
    }
    const c = m.counts || {};
    return `<a class="lesson-cta" href="${m.page}">
        <span class="res-icon">${ICONS.arrow}</span>
        <span><b>Open the interactive lesson</b>
          <small>${c.graphs || 0} live graphs · ${c.examples || 0} worked examples · ${c.exercises || 0} exercises · assignment</small></span>
      </a>
      <ul class="lesson-jump">
        ${m.sections.map(([n, t, id]) => `<li><a href="${m.page}#${id}"><span>${n}</span>${t}</a></li>`).join("")}
      </ul>`;
  }

  function renderModules() {
    const list = $("#moduleList");
    list.innerHTML = COURSE.modules.map((m) => {
      const co = COURSE.outcomes.find((o) => o.module === m.n);
      const labs = m.lab.map((n) => COURSE.lab.find((e) => e.n === n));
      return `
      <article class="module reveal" id="module-${m.n}" data-module="${m.n}">
        <button class="module-head" aria-expanded="false" aria-controls="module-body-${m.n}">
          <span class="module-num">${String(m.n).padStart(2, "0")}</span>
          <span>
            <span class="module-title">${m.title}</span>
            <span class="module-meta">
              <span>${m.hours} lecture hours</span><span class="dot"></span>
              <span>${m.topics.length} topics</span><span class="dot"></span>
              <span>${co ? co.code : ""}</span>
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

                ${labs.length || m.demo ? `<p class="block-label" style="margin-top:26px">Practice</p>
                <div class="lab-links">
                  ${labs.map((e) => `<a href="#lab-${e.n}" data-flash="lab-${e.n}">Lab ${e.n} · ${e.hours}h</a>`).join("")}
                  ${m.demo ? `<a href="#explore" data-demo="${m.demo}">Interactive demo ↗</a>` : ""}
                </div>` : ""}

                ${co ? `<p class="module-co"><span class="outcome-code">${co.code}</span><span>${co.text}</span></p>` : ""}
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

    if (kind === "contour") {
      const cx = w * 0.45, cy = h * 0.5;
      for (let i = 1; i <= 6; i++) {
        ctx.strokeStyle = gold(0.15 + i * 0.07);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, i * 10, i * 5.4, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      // constraint line g(x,y)=0 sweeping slightly
      const off = Math.sin(t * 1.2) * 6;
      ctx.strokeStyle = cream(0.85);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.62 + off, 4);
      ctx.lineTo(w * 0.98 + off, h - 4);
      ctx.stroke();
      ctx.fillStyle = "#f3d791";
      ctx.beginPath();
      ctx.arc(w * 0.74 + off * 0.8, h * 0.34, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (kind === "polar") {
      const ox = w * 0.18, oy = h * 0.88, R = h * 0.78;
      ctx.strokeStyle = gold(0.18);
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(ox, oy, (R * i) / 4, -Math.PI / 2, 0); ctx.stroke(); }
      for (let k = 0; k <= 6; k++) {
        const a = -(k / 6) * (Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + R * Math.cos(a), oy + R * Math.sin(a)); ctx.stroke();
      }
      const a0 = -Math.PI / 2 + 0.25 + Math.sin(t) * 0.15;
      ctx.fillStyle = gold(0.45);
      ctx.beginPath();
      ctx.arc(ox, oy, R * 0.75, a0, a0 + 0.55);
      ctx.arc(ox, oy, R * 0.5, a0 + 0.55, a0, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.2; ctx.stroke();
    }

    if (kind === "field") {
      const cx = w / 2, cy = h / 2;
      for (let x = 10; x < w; x += 15) for (let y = 9; y < h; y += 14) {
        let u = -(y - cy), v = x - cx;
        const m = Math.hypot(u, v) || 1;
        const L = 5.5;
        u = (u / m) * L; v = (v / m) * L;
        const a = 0.25 + 0.6 * Math.min(1, m / 50);
        const ph = (Math.sin(t * 3 - m / 12) + 1) / 2;
        ctx.strokeStyle = gold(a * (0.6 + 0.4 * ph));
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x - u, y - v); ctx.lineTo(x + u, y + v); ctx.stroke();
        ctx.fillStyle = gold(a);
        ctx.beginPath(); ctx.arc(x + u, y + v, 1.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (kind === "oscillation") {
      const y0 = h / 2;
      ctx.strokeStyle = gold(0.25);
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x++) { const s = x / w * 10; const e = Math.exp(-0.25 * s) * (h * 0.38); x ? ctx.lineTo(x, y0 - e) : ctx.moveTo(x, y0 - e); }
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= w; x++) { const s = x / w * 10; const e = Math.exp(-0.25 * s) * (h * 0.38); x ? ctx.lineTo(x, y0 + e) : ctx.moveTo(x, y0 + e); }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#f3d791";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const s = x / w * 10;
        const y = y0 - Math.exp(-0.25 * s) * Math.cos(2.2 * s - t * 3) * (h * 0.38);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }

    if (kind === "splane") {
      const ox = w * 0.62, oy = h / 2;
      ctx.strokeStyle = gold(0.3); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(6, oy); ctx.lineTo(w - 6, oy); ctx.moveTo(ox, 4); ctx.lineTo(ox, h - 4); ctx.stroke();
      ctx.fillStyle = gold(0.07);
      ctx.fillRect(6, 4, ox - 6, h - 8);
      const k = 1 + 0.12 * Math.sin(t * 2);
      [[-30, -20], [-30, 20], [-12, 0]].forEach(([dx, dy], i) => {
        const x = ox + dx * k, y = oy + dy * (i < 2 ? k : 1);
        ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke();
      });
      ctx.fillStyle = cream(0.5);
      ctx.font = "italic 10px Fraunces, Georgia, serif";
      ctx.fillText("Re s < 0", 10, h - 10);
    }

    if (kind === "fourier") {
      const y0 = h / 2, A = h * 0.3;
      ctx.strokeStyle = gold(0.3); ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const s = (x / w) * 4 * Math.PI;
        const y = y0 - Math.sign(Math.sin(s)) * A;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      const N = 1 + 2 * Math.floor(((Math.sin(t * 1.4 - Math.PI / 2) + 1) / 2) * 6);
      ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const s = (x / w) * 4 * Math.PI;
        let v = 0;
        for (let n = 1; n <= (t ? N : 7); n += 2) v += (4 / (n * Math.PI)) * Math.sin(n * s);
        const y = y0 - v * A;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }

  /* ---------------- Lab ---------------- */
  function renderLab() {
    $("#labList").innerHTML = COURSE.lab.map((e) => `
      <li class="lab-item reveal" id="lab-${e.n}">
        <span class="lab-n">${String(e.n).padStart(2, "0")}</span>
        <div>
          <div class="lab-title">${e.title}</div>
          <div class="lab-mod">Module ${e.module} · ${COURSE.modules[e.module - 1].title}</div>
        </div>
        <div class="lab-hours" aria-label="${e.hours} hours">
          ${"<i></i>".repeat(e.hours)}<b>${e.hours}h</b>
        </div>
      </li>`).join("");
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

  function renderMatrix() {
    const { cols, rows } = COURSE.coPo;
    $("#coPoMatrix").innerHTML = `
      <caption class="sr-only" style="position:absolute;left:-9999px">Course outcome to programme outcome articulation</caption>
      <thead><tr><th></th>${cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(rows).map(([co, vals]) => `
        <tr><th scope="row">${co}</th>${vals.map((v, i) => `<td class="v${v}" title="${co} → ${cols[i]}: ${v}">${v}</td>`).join("")}</tr>`).join("")}
      </tbody>`;
  }

  function renderReadingGuide() {
    const el = $("#readingGuide");
    if (!el) return;
    el.innerHTML = `<thead><tr><th>Module</th><th>Kreyszig (10th ed.)</th><th>Thomas (14th ed.)</th></tr></thead><tbody>` +
      COURSE.modules.map((m) => {
        const r = COURSE.reading[m.n] || [];
        const cell = (book) => r.filter(([b]) => b === book).map(([, sec]) => sec).join(", ") || "<span class=\"muted\">—</span>";
        return `<tr><th scope="row"><span class="mono">M${m.n}</span> ${m.title}</th><td>${cell("Kreyszig")}</td><td>${cell("Thomas")}</td></tr>`;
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

  /* ---------------- Demo tabs ---------------- */
  const demos = {};
  function initDemoTabs() {
    const tabs = $$(".demo-tabs [role=tab]");
    function select(tab) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !on;
      });
      const key = tab.id.replace("tab-", "");
      Object.entries(demos).forEach(([k, d]) => (k === key ? d.show() : d.hide()));
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          n.focus(); select(n);
        }
      });
    });
    return (key) => select($("#tab-" + key));
  }

  function fillSlider(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", p + "%");
  }

  /* ---------------- Fourier demo ---------------- */
  function initFourier() {
    const canvas = $("#fourierCanvas");
    const slider = $("#nSlider");
    const nOut = $("#nOut");
    const playBtn = $("#fourierPlay");
    let wave = "square";
    let N = +slider.value;
    let shownN = N;
    let raf = null, playTimer = null;

    const FORMULAS = {
      square: String.raw`f(x)=\operatorname{sgn}(\sin x) \;\approx\; \sum_{n\ \mathrm{odd}}^{N} \frac{4}{n\pi}\,\sin nx`,
      saw: String.raw`f(x)=x \;\approx\; \sum_{n=1}^{N} \frac{2(-1)^{n+1}}{n}\,\sin nx`,
      tri: String.raw`f(x)=|x| \;\approx\; \frac{\pi}{2} - \sum_{n\ \mathrm{odd}}^{N} \frac{4}{\pi n^{2}}\,\cos nx`,
    };

    const red = (x) => ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const target = {
      square: (x) => (red(x) >= 0 ? 1 : -1),
      saw: (x) => red(x),
      tri: (x) => Math.abs(red(x)),
    };
    function partial(x, n, kind) {
      let v = 0;
      if (kind === "square") for (let k = 1; k <= n; k += 2) v += (4 / (k * Math.PI)) * Math.sin(k * x);
      if (kind === "saw") for (let k = 1; k <= n; k++) v += ((2 * (k % 2 ? 1 : -1)) / k) * Math.sin(k * x);
      if (kind === "tri") { v = Math.PI / 2; for (let k = 1; k <= n; k += 2) v -= (4 / (Math.PI * k * k)) * Math.cos(k * x); }
      return v;
    }
    function lastTerm(x, n, kind) {
      if (kind === "square") return n % 2 ? (4 / (n * Math.PI)) * Math.sin(n * x) : 0;
      if (kind === "saw") return ((2 * (n % 2 ? 1 : -1)) / n) * Math.sin(n * x);
      if (kind === "tri") return n % 2 ? -(4 / (Math.PI * n * n)) * Math.cos(n * x) : 0;
    }
    function energy(n, kind) {
      let cap = 0, tot = 0;
      if (kind === "square") { tot = 2; for (let k = 1; k <= n; k += 2) cap += (4 / (k * Math.PI)) ** 2; }
      if (kind === "saw") { tot = (2 * Math.PI * Math.PI) / 3; for (let k = 1; k <= n; k++) cap += 4 / (k * k); }
      if (kind === "tri") { tot = (2 * Math.PI * Math.PI) / 3; cap = (Math.PI * Math.PI) / 2; for (let k = 1; k <= n; k += 2) cap += 16 / (Math.PI ** 2 * k ** 4); }
      return cap / tot;
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const pad = 28;
      const xmin = -2 * Math.PI, xmax = 2 * Math.PI;
      const range = wave === "square" ? [-1.5, 1.5] : wave === "saw" ? [-4.2, 4.2] : [-0.6, 3.8];
      const X = (x) => pad + ((x - xmin) / (xmax - xmin)) * (w - 2 * pad);
      const Y = (y) => h - pad - ((y - range[0]) / (range[1] - range[0])) * (h - 2 * pad);

      ctx.clearRect(0, 0, w, h);

      // grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(227,194,122,0.08)";
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(X(k * Math.PI), pad / 2); ctx.lineTo(X(k * Math.PI), h - pad / 2); ctx.stroke(); }
      ctx.strokeStyle = "rgba(227,194,122,0.22)";
      ctx.beginPath(); ctx.moveTo(pad / 2, Y(0)); ctx.lineTo(w - pad / 2, Y(0)); ctx.stroke();

      ctx.fillStyle = "rgba(169,163,148,0.8)";
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ["−2π", "−π", "0", "π", "2π"].forEach((lab, i) => ctx.fillText(lab, X((i - 2) * Math.PI), h - 8));

      // target
      ctx.strokeStyle = "rgba(244,236,219,0.28)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      let prev = null;
      for (let px = 0; px <= w - 2 * pad; px++) {
        const x = xmin + (px / (w - 2 * pad)) * (xmax - xmin);
        const y = target[wave](x);
        if (prev !== null && Math.abs(y - prev) > 1) ctx.moveTo(X(x), Y(y)); else if (prev === null) ctx.moveTo(X(x), Y(y)); else ctx.lineTo(X(x), Y(y));
        prev = y;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      const n = Math.max(1, Math.round(shownN));

      // last harmonic added
      ctx.strokeStyle = "rgba(201,164,92,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let px = 0; px <= w - 2 * pad; px++) {
        const x = xmin + (px / (w - 2 * pad)) * (xmax - xmin);
        const y = lastTerm(x, n, wave) + (wave === "tri" ? Math.PI / 2 : 0);
        px ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
      }
      ctx.stroke();

      // partial sum with glow
      ctx.save();
      ctx.shadowColor = "rgba(243,215,145,0.55)";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#f3d791";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 0; px <= w - 2 * pad; px++) {
        const x = xmin + (px / (w - 2 * pad)) * (xmax - xmin);
        const y = partial(x, n, wave);
        px ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
      }
      ctx.stroke();
      ctx.restore();

      // legend
      ctx.textAlign = "left";
      ctx.font = "12px Inter, sans-serif";
      ctx.fillStyle = "#f3d791"; ctx.fillRect(pad, 14, 14, 2.4);
      ctx.fillStyle = "rgba(231,225,211,0.85)"; ctx.fillText(`S_N, N = ${n}`, pad + 20, 19);
      ctx.fillStyle = "rgba(244,236,219,0.4)"; ctx.fillRect(pad + 120, 14, 14, 2);
      ctx.fillStyle = "rgba(169,163,148,0.9)"; ctx.fillText("f(x)", pad + 140, 19);
      ctx.fillStyle = "rgba(201,164,92,0.6)"; ctx.fillRect(pad + 186, 14, 14, 2);
      ctx.fillStyle = "rgba(169,163,148,0.9)"; ctx.fillText("newest harmonic", pad + 206, 19);
    }

    function animateTo() {
      cancelAnimationFrame(raf);
      if (reduceMotion) { shownN = N; draw(); return; }
      const step = () => {
        shownN += (N - shownN) * 0.25;
        if (Math.abs(N - shownN) < 0.5) shownN = N;
        draw();
        if (shownN !== N) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    function update() {
      N = +slider.value;
      nOut.textContent = N;
      fillSlider(slider);
      const e = energy(N, wave);
      $("#energyOut").textContent = (e * 100).toFixed(2) + "%";
      $("#energyMeter").style.width = (e * 100).toFixed(2) + "%";
      animateTo();
    }

    function setFormula() {
      const el = $("#fourierFormula");
      el.setAttribute("data-tex", FORMULAS[wave]);
      el.setAttribute("data-display", "");
      tex(el);
    }

    $$("#waveSeg button").forEach((b) => b.addEventListener("click", () => {
      $$("#waveSeg button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      wave = b.dataset.wave;
      setFormula();
      update();
    }));
    slider.addEventListener("input", update);

    function stopPlay() {
      clearInterval(playTimer); playTimer = null;
      playBtn.setAttribute("aria-pressed", "false");
      $("span", playBtn).textContent = "Build it up";
    }
    playBtn.addEventListener("click", () => {
      if (playTimer) return stopPlay();
      slider.value = 1; update();
      playBtn.setAttribute("aria-pressed", "true");
      $("span", playBtn).textContent = "Stop";
      playTimer = setInterval(() => {
        if (+slider.value >= 40) return stopPlay();
        slider.value = +slider.value + 1; update();
      }, reduceMotion ? 60 : 160);
    });

    let resizeT;
    window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(draw, 120); });

    setFormula();
    update();
    return { show() { draw(); }, hide() { stopPlay(); } };
  }

  /* ---------------- Mass–spring–damper demo ---------------- */
  function initSpring() {
    const canvas = $("#springCanvas");
    const sm = $("#mSlider"), sc = $("#cSlider"), sk = $("#kSlider");
    let m, c, k, sol;
    let raf = null, t0 = null, visible = false;
    const T = 20;

    function solve() {
      m = +sm.value; c = +sc.value; k = +sk.value;
      $("#mOut").textContent = m.toFixed(1);
      $("#cOut").textContent = c.toFixed(2);
      $("#kOut").textContent = k.toFixed(1);
      [sm, sc, sk].forEach(fillSlider);

      const disc = c * c - 4 * m * k;
      const zeta = c / (2 * Math.sqrt(m * k));
      let label, roots, f;
      if (Math.abs(disc) < 1e-3 * 4 * m * k) {
        const r = -c / (2 * m);
        label = "Critically damped";
        roots = String.raw`r = ${r.toFixed(2)}\ \text{(double)}`;
        f = (t) => (1 - r * t) * Math.exp(r * t);
      } else if (disc > 0) {
        const r1 = (-c + Math.sqrt(disc)) / (2 * m), r2 = (-c - Math.sqrt(disc)) / (2 * m);
        const A = -r2 / (r1 - r2), B = r1 / (r1 - r2);
        label = "Overdamped";
        roots = String.raw`r_{1,2} = ${r1.toFixed(2)},\ ${r2.toFixed(2)}`;
        f = (t) => A * Math.exp(r1 * t) + B * Math.exp(r2 * t);
      } else {
        const a = -c / (2 * m), b = Math.sqrt(-disc) / (2 * m);
        label = c === 0 ? "Undamped" : "Underdamped";
        roots = String.raw`r = ${a.toFixed(2)} \pm ${b.toFixed(2)}\,i`;
        f = (t) => Math.exp(a * t) * (Math.cos(b * t) - (a / b) * Math.sin(b * t));
      }
      sol = f;
      $("#regimeOut").textContent = label;
      const rootsEl = $("#rootsOut");
      rootsEl.setAttribute("data-tex", roots + String.raw`,\quad \zeta = ${zeta.toFixed(2)}`);
      tex(rootsEl);
    }

    function draw(time) {
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 520;
      const springW = narrow ? 90 : 140;
      const gx0 = springW + 20, gx1 = w - 20;
      const gy = h / 2, A = h * 0.34;
      const tx = (t) => gx0 + (t / T) * (gx1 - gx0);

      // ---- graph ----
      ctx.strokeStyle = "rgba(227,194,122,0.08)"; ctx.lineWidth = 1;
      for (let t = 0; t <= T; t += 5) { ctx.beginPath(); ctx.moveTo(tx(t), 20); ctx.lineTo(tx(t), h - 26); ctx.stroke(); }
      ctx.strokeStyle = "rgba(227,194,122,0.25)";
      ctx.beginPath(); ctx.moveTo(gx0, gy); ctx.lineTo(gx1, gy); ctx.stroke();
      ctx.fillStyle = "rgba(169,163,148,0.8)";
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      for (let t = 0; t <= T; t += 5) ctx.fillText(`t=${t}`, tx(t), h - 8);

      ctx.strokeStyle = "rgba(244,236,219,0.2)";
      ctx.setLineDash([3, 4]);
      [1, -1].forEach((s) => { ctx.beginPath(); ctx.moveTo(gx0, gy - s * A); ctx.lineTo(gx1, gy - s * A); ctx.stroke(); });
      ctx.setLineDash([]);

      ctx.save();
      ctx.shadowColor = "rgba(243,215,145,0.5)"; ctx.shadowBlur = 10;
      ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 2;
      ctx.beginPath();
      const tEnd = time === null ? T : time;
      for (let px = 0; px <= gx1 - gx0; px++) {
        const t = (px / (gx1 - gx0)) * T;
        if (t > tEnd) break;
        const y = gy - sol(t) * A;
        px ? ctx.lineTo(gx0 + px, y) : ctx.moveTo(gx0 + px, y);
      }
      ctx.stroke();
      ctx.restore();

      // faint full curve ahead
      if (time !== null) {
        ctx.strokeStyle = "rgba(243,215,145,0.15)"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let px = 0; px <= gx1 - gx0; px++) {
          const t = (px / (gx1 - gx0)) * T;
          const y = gy - sol(t) * A;
          px ? ctx.lineTo(gx0 + px, y) : ctx.moveTo(gx0 + px, y);
        }
        ctx.stroke();
      }

      // ---- spring + mass ----
      const tNow = time === null ? 0 : time;
      const disp = sol(tNow);
      const cx = springW / 2 + 10;
      const top = 22;
      const rest = gy;
      const massH = 22 + Math.sqrt(m) * 10, massW = 34 + Math.sqrt(m) * 12;
      const my = rest - disp * A;          // mass centre follows the graph scale
      const springEnd = my - massH / 2;

      ctx.strokeStyle = "rgba(227,194,122,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 34, top); ctx.lineTo(cx + 34, top); ctx.stroke();
      for (let i = -30; i < 34; i += 8) { ctx.beginPath(); ctx.moveTo(cx + i, top); ctx.lineTo(cx + i - 6, top - 7); ctx.stroke(); }

      const coils = 9, sx = cx, amp = 9 + k * 0.6;
      ctx.strokeStyle = "rgba(244,236,219,0.85)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx, top);
      const L = springEnd - top;
      ctx.lineTo(sx, top + L * 0.08);
      for (let i = 0; i <= coils * 2; i++) {
        const y = top + L * 0.08 + (L * 0.84 * i) / (coils * 2);
        ctx.lineTo(sx + (i === 0 || i === coils * 2 ? 0 : (i % 2 ? amp : -amp)), y);
      }
      ctx.lineTo(sx, springEnd);
      ctx.stroke();

      // damper (dashpot) indicator strength
      if (c > 0) {
        ctx.strokeStyle = `rgba(201,164,92,${Math.min(0.9, 0.25 + c / 8)})`;
        ctx.lineWidth = 1.5;
        const dx = cx + amp + 16;
        ctx.beginPath(); ctx.moveTo(dx, top); ctx.lineTo(dx, top + L * 0.45); ctx.stroke();
        ctx.strokeRect(dx - 6, top + L * 0.45, 12, L * 0.3);
        ctx.beginPath(); ctx.moveTo(dx, top + L * 0.62); ctx.lineTo(dx, springEnd); ctx.stroke();
      }

      // mass
      const g = ctx.createLinearGradient(0, my - massH / 2, 0, my + massH / 2);
      g.addColorStop(0, "#f3d791"); g.addColorStop(1, "#b8954f");
      ctx.fillStyle = g;
      roundRect(ctx, cx - massW / 2, my - massH / 2, massW, massH, 6);
      ctx.fill();
      ctx.fillStyle = "#070a14";
      ctx.font = "italic 15px Fraunces, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("m", cx, my + 5);

      // link mass → graph cursor
      if (time !== null) {
        const px = tx(tNow), py = gy - disp * A;
        ctx.strokeStyle = "rgba(243,215,145,0.25)"; ctx.setLineDash([2, 4]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx + massW / 2 + 4, my); ctx.lineTo(px, py); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f3d791";
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      }
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    function loop(now) {
      if (t0 === null) t0 = now;
      const t = (((now - t0) / 1000) * 2.5) % (T + 2);
      draw(Math.min(t, T));
      raf = requestAnimationFrame(loop);
    }
    function start() {
      cancelAnimationFrame(raf);
      if (reduceMotion) { draw(null); return; }
      t0 = null; raf = requestAnimationFrame(loop);
    }

    [sm, sc, sk].forEach((s) => s.addEventListener("input", () => { solve(); if (visible) start(); }));
    let resizeT;
    window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => visible && (reduceMotion ? draw(null) : null), 120); });

    solve();
    return {
      show() { visible = true; start(); },
      hide() { visible = false; cancelAnimationFrame(raf); },
    };
  }

  /* ---------------- Cross-links ---------------- */
  function initLinks(selectDemo) {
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
      const demo = e.target.closest("[data-demo]");
      if (demo) selectDemo(demo.dataset.demo);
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
    renderLab();
    donut($("#donutTheory"), COURSE.assessment.theory, "THEORY");
    donut($("#donutLab"), COURSE.assessment.lab, "LAB");
    renderMatrix();
    renderBooks();
    renderReadingGuide();
    initReveal();
    initTabs();

    $$("[data-tex]").forEach((el) => { if (!el.closest(".module")) tex(el); });

    demos.fourier = initFourier();
    demos.spring = initSpring();
    const selectDemo = initDemoTabs();
    demos.fourier.show();
    initLinks(selectDemo);

    if (window.SymmetryFlow) SymmetryFlow.mount($("#flow"), { centre: [0.74, 0.5] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
