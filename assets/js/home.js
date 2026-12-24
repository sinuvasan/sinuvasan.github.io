/* Home page behaviour: nav, reveal-on-scroll, KaTeX, hero flow field and
   the small animated picture on the teaching card. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function nav() {
    const n = $("#siteNav");
    const on = () => n.classList.toggle("is-scrolled", window.scrollY > 20);
    on(); window.addEventListener("scroll", on, { passive: true });
    const b = $("#navToggle"), l = $("#navLinks");
    b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      l.classList.toggle("is-open", open);
    });
    $$("a", l).forEach((a) => a.addEventListener("click", () => { l.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); }));
  }

  function reveal() {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  function math() {
    if (!window.katex) return;
    $$("[data-tex]").forEach((el) => {
      try { katex.render(el.dataset.tex, el, { throwOnError: false, displayMode: el.classList.contains("eq") }); } catch (e) { el.textContent = el.dataset.tex; }
    });
  }

  // Teaching card 2: a damped response, continuous and sampled
  function teachArt2() {
    const c = $("#teachArt2");
    if (!c) return;
    let t = 0, raf = null, visible = false;
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, h = r.height, y0 = h * 0.5, A = h * 0.34, L = 26, R = w - 20;
      ctx.clearRect(0, 0, w, h);
      const f = (x) => Math.exp(-2.2 * x) * Math.cos(14 * x - t);
      ctx.strokeStyle = "rgba(227,194,122,.25)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(R, y0); ctx.stroke();
      ctx.setLineDash([3, 5]);
      [1, -1].forEach((sg) => { ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200, X = L + x * (R - L), Y = y0 - sg * A * Math.exp(-2.2 * x); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); });
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(244,236,219,.75)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); for (let i = 0; i <= 400; i++) { const x = i / 400, X = L + x * (R - L), Y = y0 - A * f(x); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      for (let n = 0; n <= 28; n++) {
        const x = n / 28, X = L + x * (R - L), Y = y0 - A * f(x);
        ctx.strokeStyle = "rgba(227,194,122,.6)"; ctx.beginPath(); ctx.moveTo(X, y0); ctx.lineTo(X, Y); ctx.stroke();
        ctx.fillStyle = "#f3d791"; ctx.beginPath(); ctx.arc(X, Y, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = "italic 15px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.75)";
      ctx.fillText("y(t) and its samples yₙ", 18, h - 18);
    }
    const loop = () => { if (!visible) { raf = null; return; } t += 0.02; draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting && !reduceMotion; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(c);
    draw();
    window.addEventListener("resize", draw);
  }

  // Teaching card 3: a histogram settling on the normal curve
  function teachArt3() {
    const c = $("#teachArt3");
    if (!c) return;
    const N = 25;
    let t = 0, raf = null, visible = false;
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, h = r.height, base = h - 46, H = base - 40, L = 26, W = w - 52, b = W / N;
      const f = (u) => Math.exp(-0.5 * (6 * (u - 0.5)) ** 2);
      ctx.clearRect(0, 0, w, h);
      const amp = 0.16 * (0.55 + 0.45 * Math.cos(t * 0.6));
      for (let i = 0; i < N; i++) {
        const y = H * f((i + 0.5) / N) * (1 + amp * Math.sin(i * 2.4 + t));
        ctx.fillStyle = "rgba(227,194,122,.28)"; ctx.fillRect(L + b * i + 1, base - y, b - 2, y);
        ctx.strokeStyle = "rgba(227,194,122,.45)"; ctx.lineWidth = 1; ctx.strokeRect(L + b * i + 1, base - y, b - 2, y);
      }
      ctx.strokeStyle = "rgba(244,236,219,.8)"; ctx.lineWidth = 1.8; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const X = L + (W * i) / 200, Y = base - H * f(i / 200); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      ctx.strokeStyle = "rgba(227,194,122,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, base); ctx.lineTo(L + W, base); ctx.stroke();
      ctx.font = "italic 15px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.75)";
      ctx.fillText("sample means and their normal limit", 18, h - 18);
    }
    const loop = () => { if (!visible) { raf = null; return; } t += 0.02; draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting && !reduceMotion; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(c);
    draw();
    window.addEventListener("resize", draw);
  }

  // Teaching card: level curves of a saddle drifting slowly
  function teachArt() {
    const c = $("#teachArt");
    if (!c) return;
    let t = 0, raf = null, visible = false;
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, h = r.height, cx = w / 2, cy = h / 2, s = Math.min(w, h) / 5;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.2;
      for (let k = -6; k <= 6; k++) {
        if (k === 0) continue;
        const c0 = k * 0.35 + 0.15 * Math.sin(t);
        ctx.strokeStyle = `rgba(227,194,122,${0.18 + 0.05 * Math.abs(k)})`;
        // x^2 - y^2 = c  →  hyperbolas
        [1, -1].forEach((sg) => {
          ctx.beginPath();
          for (let i = -60; i <= 60; i++) {
            const u = i / 20;
            let x, y;
            if (c0 > 0) { x = sg * Math.sqrt(c0) * Math.cosh(u); y = Math.sqrt(c0) * Math.sinh(u); }
            else { y = sg * Math.sqrt(-c0) * Math.cosh(u); x = Math.sqrt(-c0) * Math.sinh(u); }
            const X = cx + x * s, Y = cy - y * s;
            i === -60 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
          }
          ctx.stroke();
        });
      }
      ctx.strokeStyle = "rgba(244,236,219,.5)";
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(cx - 3 * s, cy - 3 * s); ctx.lineTo(cx + 3 * s, cy + 3 * s); ctx.moveTo(cx - 3 * s, cy + 3 * s); ctx.lineTo(cx + 3 * s, cy - 3 * s); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#f3d791"; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = "italic 15px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.75)";
      ctx.fillText("f = x² − y²   ·   saddle point", 18, h - 18);
    }
    const loop = () => { if (!visible) { raf = null; return; } t += 0.01; draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting && !reduceMotion; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(c);
    draw();
    window.addEventListener("resize", draw);
  }

  function boot() {
    nav(); reveal(); math(); teachArt(); teachArt2(); teachArt3();
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    const hero = $("#heroFlow");
    if (hero && window.SymmetryFlow) SymmetryFlow.mount(hero, { centre: [0.72, 0.5] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
