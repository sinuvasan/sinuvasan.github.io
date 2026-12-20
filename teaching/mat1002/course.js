/* ==========================================================================
   MAT1002 course hub
   --------------------------------------------------------------------------
   EDIT THE DATA BELOW to publish materials. Everything on the page is
   rendered from COURSE, so you never touch the HTML.

   Module status:  "published" | "in-progress" | "planned"
   Interactive lesson: set  page: "module-N/"  and list its sections.
   ========================================================================== */

const COURSE = {
  outcomes: [
    { code: "CO1", module: 1, text: "Solve ordinary differential equations that arise in engineering and physics." },
    { code: "CO2", module: 2, text: "Solve ordinary differential equations with discontinuous inputs by the Laplace transform technique." },
    { code: "CO3", module: 3, text: "Apply matrix methods to solve systems of differential equations." },
    { code: "CO4", module: 5, text: "Apply Z-transform techniques to solve discrete-time systems." },
    { code: "CO5", module: 4, text: "Model real-world problems with differential and difference equations, and solve them with analytical and computational tools." },
  ],

  modules: [
    {
      n: 1,
      title: "Ordinary Differential Equations",
      hours: 13,
      status: "in-progress",
      thumb: "oscillation",
      page: "module-1/",
      demo: "spring",
      sections: [
        ["Plan", "Session plan & materials", "plan"],
        ["S1", "First-order linear ODEs", "s1"], ["S2", "Linear in x; Bernoulli", "s2"],
        ["S3", "Applications of first order", "s3"], ["S4", "Homogeneous; Wronskian", "s4"],
        ["S5", "Constant coefficients", "s5"], ["S6", "Undetermined coefficients", "s6"],
        ["S7", "Modification rule", "s7"], ["S8", "Variation of parameters", "s8"],
        ["S9", "Cauchy–Euler equations", "s9"], ["S10", "Cauchy–Euler with input; Legendre", "s10"],
        ["S11", "Free oscillations", "s11"], ["S12", "Forced oscillations; LCR", "s12"],
        ["S13", "Problem-solving session", "pss"], ["F", "Formula sheet", "formulas"],
        ["Q", "Objective quiz", "quiz"], ["A1", "Personal assignment", "assignment"], ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 8, examples: 50, practice: true },
      topics: [
        "First-order linear ODEs", "Equations linear in x; Bernoulli equation", "Cooling, decay, falling bodies, mixing, RL circuits",
        "Higher-order linear ODEs with constant coefficients", "Wronskian and reduction of order",
        "Undetermined coefficients", "Variation of parameters", "Cauchy–Euler and Legendre equations",
        "Mass–spring systems, resonance, LCR circuits",
      ],
      keys: [
        { name: "Integrating factor", tex: String.raw`y' + p\,y = r:\quad y\,e^{\int p\,dx} = \int r\,e^{\int p\,dx}\,dx + c` },
        { name: "Variation of parameters", tex: String.raw`y_p = -y_1\!\int\!\frac{y_2 r}{W}\,dx + y_2\!\int\!\frac{y_1 r}{W}\,dx` },
      ],
    },
    {
      n: 2,
      title: "Laplace Transforms",
      hours: 10,
      status: "in-progress",
      thumb: "splane",
      page: "module-2/",
      demo: "poles",
      sections: [
        ["Plan", "Session plan & materials", "plan"],
        ["S1", "Definition, basic transforms", "s1"], ["S2", "Properties", "s2"],
        ["S3", "Derivatives, integrals; unit step", "s3"], ["S4", "Dirac delta; periodic functions", "s4"],
        ["S5", "Inverse transforms; partial fractions", "s5"], ["S6", "Convolution; initial/final value", "s6"],
        ["S7", "Solving linear ODEs", "s7"], ["S8", "Step and impulse inputs", "s8"],
        ["S9", "Transfer function; stability", "s9"], ["S10", "Problem-solving session", "pss"],
        ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"], ["A2", "Personal assignment", "assignment"], ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 8, examples: 38, practice: true },
      topics: [
        "Definition and basic transforms", "Shifting, scaling, multiplication and division by t",
        "Transforms of derivatives and integrals", "Unit step, Dirac delta and periodic functions",
        "Inverse transforms by partial fractions", "Convolution theorem", "Initial and final value theorems",
        "Solving linear ODEs", "Transfer function and stability",
      ],
      keys: [
        { name: "Derivative rule", tex: String.raw`\mathcal{L}\{y''\} = s^2Y - s\,y(0) - y'(0)` },
        { name: "Second shifting", tex: String.raw`\mathcal{L}\{f(t-a)\,u(t-a)\} = e^{-as}F(s)` },
      ],
    },
    {
      n: 3,
      title: "Systems of Linear ODEs: Matrix Methods",
      hours: 12,
      status: "in-progress",
      thumb: "field",
      page: "module-3/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Linear independence; rank", "s1"],
        ["S2", "Gauss elimination; consistency", "s2"], ["S3", "Eigenvalues and eigenvectors", "s3"],
        ["S4", "Cayley–Hamilton theorem", "s4"], ["S5", "Symmetric, orthogonal, similar", "s5"],
        ["S6", "Diagonalization; powers", "s6"], ["S7", "Quadratic forms", "s7"],
        ["S8", "Systems of ODEs; state space", "s8"], ["S9", "Eigenvalue method", "s9"],
        ["S10", "Diagonalization; normal modes", "s10"], ["S11", "Laplace method for systems", "s11"],
        ["S12", "Problem-solving session", "pss"], ["F", "Formula sheet", "formulas"],
        ["Q", "Objective quiz", "quiz"], ["A3", "Personal assignment", "assignment"],
        ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 5, examples: 57, practice: true },
      topics: [
        "Rank, linear dependence, systems of linear equations", "Eigenvalues and eigenvectors and their properties",
        "Cayley–Hamilton theorem", "Symmetric and similar matrices, diagonalisation", "Quadratic forms",
        "Matrix differential equations: direct, diagonalisation and Laplace methods",
        "Reducing an nth-order ODE to a first-order system",
      ],
      keys: [
        { name: "Eigenvalue problem", tex: String.raw`A\mathbf{x} = \lambda\mathbf{x},\qquad \det(A - \lambda I) = 0` },
        { name: "Diagonal system", tex: String.raw`\mathbf{y}' = A\mathbf{y},\ A = PDP^{-1}\ \Rightarrow\ \mathbf{y} = P\,e^{Dt}P^{-1}\mathbf{y}(0)` },
      ],
    },
    {
      n: 4,
      title: "Differential Equations with Variable Coefficients",
      hours: 13,
      status: "in-progress",
      thumb: "fourier",
      page: "module-4/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Sturm–Liouville problems", "s1"],
        ["S2", "S–L form; orthogonality", "s2"], ["S3", "Eigenfunction expansions", "s3"],
        ["S4", "Buckling, rotating string, heat", "s4"], ["S5", "Power series solutions", "s5"],
        ["S6", "Legendre polynomials", "s6"], ["S7", "Generating function; Fourier–Legendre", "s7"],
        ["S8", "Frobenius method", "s8"], ["S9", "Frobenius: Cases 2 and 3", "s9"],
        ["S10", "Gamma function; Bessel J", "s10"], ["S11", "Bessel identities; Y and reducible equations", "s11"],
        ["S12", "Fourier–Bessel series; membrane", "s12"], ["S13", "Problem-solving session", "pss"],
        ["F", "Formula sheet", "formulas"], ["Q", "Objective quiz", "quiz"],
        ["A4", "Personal assignment", "assignment"], ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 6, examples: 58, practice: true },
      topics: [
        "Sturm–Liouville problems", "Eigenvalues, eigenfunctions and orthogonality", "Eigenfunction expansions",
        "Power series solutions about an ordinary point", "Regular singular points; method of Frobenius",
        "Legendre and Bessel equations", "Fourier–Legendre and Fourier–Bessel series",
      ],
      keys: [
        { name: "Sturm–Liouville form", tex: String.raw`\big(p(x)\,y'\big)' + \big(q(x) + \lambda\,r(x)\big)\,y = 0` },
        { name: "Legendre's equation", tex: String.raw`(1 - x^2)\,y'' - 2x\,y' + n(n+1)\,y = 0` },
      ],
    },
    {
      n: 5,
      title: "Difference Equations and Z-Transforms",
      hours: 12,
      status: "in-progress",
      thumb: "stems",
      page: "module-5/",
      sections: [
        ["Plan", "Session plan & materials", "plan"], ["S1", "Operators, order, models", "s1"],
        ["S2", "First-order equations", "s2"], ["S3", "Constant coefficients", "s3"],
        ["S4", "Particular integrals", "s4"], ["S5", "Z-transform: definition", "s5"],
        ["S6", "Z-transform properties", "s6"], ["S7", "Inverse Z-transform", "s7"],
        ["S8", "Convolution", "s8"], ["S9", "Solving by Z-transform", "s9"],
        ["S10", "Transfer function; responses", "s10"], ["S11", "Stability of discrete systems", "s11"],
        ["S12", "Problem-solving session", "pss"], ["F", "Formula sheet", "formulas"],
        ["Q", "Objective quiz", "quiz"], ["A5", "Personal assignment", "assignment"],
        ["X", "Exam preparation", "exam"],
      ],
      counts: { graphs: 5, examples: 47, practice: true },
      topics: [
        "First and second order difference equations", "Fibonacci sequence", "Complementary functions and particular integrals",
        "Z-transforms of standard functions and their properties", "Relation to the Laplace transform",
        "Inverse Z-transforms by partial fractions; convolution", "Solving difference equations; transfer function and stability",
      ],
      keys: [
        { name: "Z-transform", tex: String.raw`Z\{x_n\} = X(z) = \sum_{n=0}^{\infty} x_n\,z^{-n}` },
        { name: "Shift rule", tex: String.raw`Z\{x_{n+1}\} = z\,X(z) - z\,x_0` },
      ],
    },
  ],

  assessment: {
    theory: [
      { label: "Assignment / Mini project", value: 40 },
      { label: "CAT – 1", value: 20 },
      { label: "CAT – 2", value: 20 },
      { label: "Final Assessment Test", value: 20 },
    ],
  },

  // CO → PO mapping from the syllabus (1 = mapped)
  coPo: {
    cols: ["PO1", "PO2", "PO3", "PO5", "PO6", "PO12"],
    rows: {
      CO1: [1, 1, 1, 1, 1, 1],
      CO2: [1, 1, 1, 1, 1, 1],
      CO3: [1, 1, 0, 0, 0, 0],
      CO4: [1, 1, 0, 0, 0, 0],
      CO5: [1, 1, 0, 1, 0, 0],
    },
  },

  // Textbook reading per module (Kreyszig 10th ed.)
  reading: {
    1: [["Kreyszig", "§1.1, §1.3, §1.5, §2.1–2.10, §3.1–3.3", "first-order linear ODEs, second and higher order linear ODEs, oscillations, circuits"],
        ["Grewal", "Legendre's linear equation", "used in Session 10"]],
    2: [["Kreyszig", "§6.1–6.5, §6.9", "transforms, shifting, steps, delta, convolution, ODEs, table"],
        ["Grewal", "initial and final value theorems; change of scale", "used in Sessions 2 and 6"],
        ["Glyn James", "transfer functions and stability", "used in Session 9"]],
    3: [["Kreyszig", "§4.1–4.3, §4.6, §6.7, §7.3–7.5, §8.1–8.4", "rank, eigenvalues, diagonalisation, quadratic forms, systems of ODEs"],
        ["Grewal", "Cayley–Hamilton theorem; index and signature", "used in Sessions 4 and 7"],
        ["Glyn James", "state-space form", "used in Session 8"]],
    4: [["Kreyszig", "§5.1–5.5, §11.5–11.6, §12.6, §12.10", "power series, Frobenius, Legendre, Bessel; Sturm–Liouville, orthogonal expansions; heat equation, membrane"]],
    5: [["Glyn James", "Z-transforms", "difference equations, Z-transforms, discrete-time systems"],
        ["Grewal", "difference equations and Z-transforms", "worked practice"]],
  },

  books: [
    { kind: "Textbook", title: "Advanced Engineering Mathematics", author: "Erwin Kreyszig", pub: "John Wiley · 10th ed., 2017", spine: "#e3c27a" },
    { kind: "Reference", title: "Advanced Modern Engineering Mathematics", author: "Glyn James", pub: "Pearson · 4th ed., 2016", spine: "#c9a45c" },
    { kind: "Reference", title: "Higher Engineering Mathematics", author: "B. S. Grewal", pub: "Khanna Publishers · 44th ed., 2017", spine: "#a8884c" },
    { kind: "Reference", title: "Advanced Engineering Mathematics with MATLAB", author: "Dean G. Duffy", pub: "CRC Press · 3rd ed., 2013", spine: "#8f7340" },
    { kind: "Reference", title: "Advanced Engineering Mathematics", author: "Michael D. Greenberg", pub: "Pearson · 2nd ed., 2018", spine: "#6f5b35" },
    { kind: "Reference", title: "Linear Algebra and Differential Equations", author: "Gary L. Peterson", pub: "Addison-Wesley · 2016", spine: "#6b5a3a" },
    { kind: "Reference", title: "Differential Equations: A System Approach", author: "J. Goldberg, M. C. Potter", pub: "Prentice-Hall · 1998", spine: "#57492f" },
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
          <small>${c.graphs || 0} live graphs · ${c.examples || 0} worked examples · practice problems · quiz · personal assignment</small></span>
      </a>
      <ul class="lesson-jump">
        ${m.sections.map(([n, t, id]) => `<li><a href="${m.page}#${id}"><span>${n}</span>${t}</a></li>`).join("")}
      </ul>`;
  }

  function renderModules() {
    const list = $("#moduleList");
    list.innerHTML = COURSE.modules.map((m) => {
      const co = COURSE.outcomes.find((o) => o.module === m.n);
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

                ${m.demo ? `<p class="block-label" style="margin-top:26px">Practice</p>
                <div class="practice-links">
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

    if (kind === "stems") {
      const y0 = h * 0.72, n = 11;
      ctx.strokeStyle = gold(0.3); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(6, y0); ctx.lineTo(w - 6, y0); ctx.stroke();
      for (let i = 0; i < n; i++) {
        const x = 10 + (i * (w - 20)) / (n - 1);
        const v = Math.pow(0.82, i) * Math.cos(0.9 * i - t * 2) * h * 0.5;
        ctx.strokeStyle = gold(0.7); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - v); ctx.stroke();
        ctx.fillStyle = "#f3d791"; ctx.beginPath(); ctx.arc(x, y0 - v, 2.4, 0, Math.PI * 2); ctx.fill();
      }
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
      <caption class="sr-only" style="position:absolute;left:-9999px">Course outcome to programme outcome mapping</caption>
      <thead><tr><th></th>${cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(rows).map(([co, vals]) => `
        <tr><th scope="row">${co}</th>${vals.map((v, i) => `<td class="${v ? "v3" : ""}" title="${co} → ${cols[i]}: ${v ? "mapped" : "not mapped"}">${v ? "●" : ""}</td>`).join("")}</tr>`).join("")}
      </tbody>`;
  }

  function renderReadingGuide() {
    const el = $("#readingGuide");
    if (!el) return;
    el.innerHTML = `<thead><tr><th>Module</th><th>Kreyszig (10th ed.)</th><th>Also used</th></tr></thead><tbody>` +
      COURSE.modules.map((m) => {
        const r = COURSE.reading[m.n] || [];
        const k = r.filter(([b]) => b === "Kreyszig").map(([, sec]) => sec).join(", ") || "<span class=\"muted\">—</span>";
        const o = r.filter(([b]) => b !== "Kreyszig").map(([b, sec]) => `<b>${b}</b>: ${sec}`).join("<br>") || "<span class=\"muted\">—</span>";
        return `<tr><th scope="row"><span class="mono">M${m.n}</span> ${m.title}</th><td>${k}</td><td>${o}</td></tr>`;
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

  /* ---------------- Poles & stability demo ---------------- */
  function initPoles() {
    const canvas = $("#polesCanvas");
    const ss = $("#sigSlider"), sw = $("#omSlider");
    let raf = null, visible = false, drag = false, geom = null;
    function read() {
      const sg = +ss.value, om = +sw.value;
      $("#sigOut").textContent = sg.toFixed(2);
      $("#omOut").textContent = om.toFixed(2);
      [ss, sw].forEach(fillSlider);
      return { sg, om };
    }
    function h(t, sg, om) { return om < 1e-3 ? t * Math.exp(sg * t) : Math.exp(sg * t) * Math.sin(om * t) / om; }
    function draw() {
      const { sg, om } = read();
      const { ctx, w, h: H } = setupCanvas(canvas);
      ctx.clearRect(0, 0, w, H);
      const narrow = w < 560;
      const pw = narrow ? w : Math.min(w * 0.38, 300), ph = narrow ? H * 0.45 : H;
      // s-plane
      const ox = pw * 0.62, oy = ph / 2, sc = Math.min(pw / 5.2, ph / 7.5);
      geom = { ox, oy, sc, pw, ph };
      ctx.fillStyle = "rgba(160,220,170,0.06)"; ctx.fillRect(8, 8, ox - 8, ph - 16);
      ctx.fillStyle = "rgba(240,160,140,0.06)"; ctx.fillRect(ox, 8, pw - ox - 8, ph - 16);
      ctx.strokeStyle = "rgba(227,194,122,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(8, oy); ctx.lineTo(pw - 8, oy); ctx.moveTo(ox, 8); ctx.lineTo(ox, ph - 8); ctx.stroke();
      ctx.font = "11px Inter, sans-serif"; ctx.fillStyle = "rgba(169,163,148,0.85)";
      ctx.fillText("stable", 14, 24); ctx.fillText("unstable", ox + 6, 24);
      ctx.fillText("Re s", pw - 40, oy - 6); ctx.fillText("Im s", ox + 6, ph - 12);
      const px = ox + sg * sc;
      [om, -om].forEach((o) => {
        const py = oy - o * sc;
        ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
      });
      // impulse response
      const x0 = narrow ? 36 : pw + 46, x1 = w - 14, y0 = narrow ? ph + 20 : 20, y1 = H - 28;
      const T = 12;
      let M = 0.2;
      for (let i = 0; i <= 300; i++) M = Math.max(M, Math.abs(h((T * i) / 300, sg, om)));
      M = Math.min(M, 50);
      const X = (t) => x0 + ((x1 - x0) * t) / T, Y = (v) => (y0 + y1) / 2 - (v / M) * (y1 - y0) * 0.45;
      ctx.strokeStyle = "rgba(227,194,122,0.3)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x1, Y(0)); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      ctx.strokeStyle = "#f3d791"; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i <= 600; i++) { const t = (T * i) / 600, v = Math.max(-1e3, Math.min(1e3, h(t, sg, om))); i ? ctx.lineTo(X(t), Y(v)) : ctx.moveTo(X(t), Y(v)); }
      ctx.stroke(); ctx.restore();
      ctx.fillStyle = "rgba(169,163,148,0.85)"; ctx.fillText("impulse response h(t)", x0 + 8, y0 + 12); ctx.fillText("t", x1 - 10, Y(0) - 6);
      const verdict = sg < -0.02 ? "Stable" : sg > 0.02 ? "Unstable" : (om > 1e-3 ? "Marginally stable" : "Unstable");
      $("#stabOut").textContent = verdict;
      const tr = om > 1e-3 ? String.raw`H(s) = \frac{1}{(s - ${sg.toFixed(2)})^2 + ${(om * om).toFixed(2)}}` : String.raw`H(s) = \frac{1}{(s - ${sg.toFixed(2)})^2}`;
      const el = $("#polesTex"); el.setAttribute("data-tex", tr.replace("- -", "+ ")); tex(el);
    }
    function pick(e) {
      if (!geom) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x > geom.pw || y > geom.ph) return false;
      ss.value = Math.max(+ss.min, Math.min(+ss.max, (x - geom.ox) / geom.sc));
      sw.value = Math.max(+sw.min, Math.min(+sw.max, Math.abs(geom.oy - y) / geom.sc));
      draw(); return true;
    }
    canvas.addEventListener("pointerdown", (e) => { if (pick(e)) { drag = true; canvas.setPointerCapture(e.pointerId); } });
    canvas.addEventListener("pointermove", (e) => { if (drag) pick(e); });
    canvas.addEventListener("pointerup", () => { drag = false; });
    [ss, sw].forEach((s) => s.addEventListener("input", draw));
    let resizeT;
    window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => visible && draw(), 120); });
    return { show() { visible = true; draw(); }, hide() { visible = false; cancelAnimationFrame(raf); } };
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
    donut($("#donutTheory"), COURSE.assessment.theory, "THEORY");
    renderMatrix();
    renderBooks();
    renderReadingGuide();
    initReveal();
    initTabs();

    $$("[data-tex]").forEach((el) => { if (!el.closest(".module")) tex(el); });

    demos.spring = initSpring();
    demos.poles = initPoles();
    const selectDemo = initDemoTabs();
    demos.spring.show();
    initLinks(selectDemo);

    if (window.SymmetryFlow) SymmetryFlow.mount($("#flow"), { centre: [0.74, 0.5] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
