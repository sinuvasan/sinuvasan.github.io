/* ==========================================================================
   MAT1002 · Module 4 · Differential equations with variable coefficients
   W1 Sturm–Liouville eigenfunctions (Session 1) ·
   W2 eigenfunction expansions (Session 3) ·
   W3 heat flow by eigenfunction expansion (Session 4) ·
   W4 Legendre polynomials and Fourier–Legendre series (Session 7) ·
   W5 Bessel functions J_ν (Session 10) ·
   W6 the circular membrane (Session 12)
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  if (!K) return;
  const { $ } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.2)";
  const BLUE = "rgba(150,190,255,0.9)";
  const PI = Math.PI;
  const katexIn = (el, s) => { if (!el) return; if (window.katex) katex.render(s, el, { throwOnError: false }); else el.textContent = s; };
  const n2 = (v, d = 3) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d).replace("-", "−"); };
  function simpson(g, a, b, n = 1200) {
    const h = (b - a) / n; let s = g(a) + g(b);
    for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  }
  function bisect(g, a, b, it = 60) {
    let fa = g(a);
    for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = g(m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; }
    return (a + b) / 2;
  }
  /* Γ by the Lanczos approximation, with reflection for x < 1/2 */
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x < 0.5) return PI / (Math.sin(PI * x) * gamma(1 - x));
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
    return Math.sqrt(2 * PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  }
  /* J_ν(x) by its power series (accurate to ~1e-8 for x ≤ 22) */
  function J(nu, x) {
    if (x === 0) return nu === 0 ? 1 : nu > 0 ? 0 : NaN;
    const h = x / 2; let sum = 0;
    // 1/Γ(m+ν+1) is 0 when m+ν+1 is a non-positive integer
    for (let m = 0; m < 80; m++) {
      const g = m + nu + 1;
      if (g <= 0 && Math.abs(g - Math.round(g)) < 1e-12) continue;
      let term = Math.pow(h, 2 * m + nu) / (gamma(m + 1) * gamma(g));
      if (m % 2) term = -term;
      sum += term;
      if (m > 4 && Math.abs(term) < 1e-17 * Math.max(1, Math.abs(sum))) break;
    }
    return sum;
  }
  function segSet(container, value) {
    [...container.querySelectorAll("button")].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
  }

  /* ---------------- W1 · Sturm–Liouville eigenfunctions ---------------- */
  K.widget($("#w-sl", document), (root) => {
    const cv = $("canvas", root), sn = $("#slN", root), sm = $("#slM", root);
    const robinK = [];
    for (let n = 1; n <= 7; n++) robinK.push(bisect((k) => Math.sin(k) + k * Math.cos(k), (n - 0.5) * PI + 1e-9, n * PI - 1e-9));
    const P = {
      D: { L: PI, bc: "y(0)=0,\\quad y(\\pi)=0", k: (n) => n, y: (n, x) => Math.sin(n * x), ys: (n) => `sin ${n === 1 ? "" : n}x`, lam: (n) => `${n * n}`, ends: ["0", "0"],
           note: "Ex. 1.1: λₙ = n², yₙ = sin nx (n = 1, 2, …). The nth eigenfunction has n − 1 zeros inside the interval." },
      N: { L: PI, bc: "y'(0)=0,\\quad y'(\\pi)=0", k: (n) => n - 1, y: (n, x) => Math.cos((n - 1) * x), ys: (n) => (n === 1 ? "1" : `cos ${n === 2 ? "" : n - 1}x`), lam: (n) => `${(n - 1) ** 2}`, ends: ["d", "d"],
           note: "Ex. 1.2: λ = 0 is now an eigenvalue (y = 1), then λ = n², y = cos nx. Here the slider counts from n = 0." },
      M: { L: PI, bc: "y(0)=0,\\quad y'(\\pi)=0", k: (n) => n - 0.5, y: (n, x) => Math.sin((n - 0.5) * x), ys: (n) => `sin (${2 * n - 1}x/2)`, lam: (n) => `(${2 * n - 1}/2)² = ${n2(((2 * n - 1) / 2) ** 2)}`, ends: ["0", "d"],
           note: "Ex. 1.3 with L = π: λₙ = ((2n − 1)/2)², yₙ = sin((2n − 1)x/2). Each curve starts at zero and arrives flat at x = π." },
      R: { L: 1, bc: "y(0)=0,\\quad y(1)+y'(1)=0", k: (n) => robinK[n - 1], y: (n, x) => Math.sin(robinK[n - 1] * x), ys: (n) => `sin (${n2(robinK[n - 1])}x)`, lam: (n) => `${n2(robinK[n - 1] ** 2)}`, ends: ["0", "r"],
           note: "Ex. 1.5: y = sin kx with tan k = −k. The roots k ≈ 2.029, 4.913, 7.979, … are found numerically; λ = k² approaches ((2n − 1)π/2)² for large n." },
    };
    let key = "D";
    function draw() {
      const C = P[key], n = +sn.value, m = +sm.value;
      $("#slNOut", root).textContent = key === "N" ? `${n} (λ = ${(n - 1) ** 2})` : n; $("#slMOut", root).textContent = m;
      K.fillSlider(sn); K.fillSlider(sm);
      katexIn($("#slBC", root), `y''+\\lambda y=0,\\quad ${C.bc}`);
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, C.L], [-1.35, 1.35], { pad: { l: 36, r: 16, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", piX: C.L === PI });
      ctx.save(); K.clipTo(ctx, v);
      for (let j = 1; j <= 6; j++) if (j !== n && j !== m) K.curve(ctx, v, (x) => C.y(j, x), { color: FAINT, width: 1 });
      if (m !== n) K.curve(ctx, v, (x) => C.y(m, x), { color: BLUE, width: 1.8, dash: [6, 4] });
      K.curve(ctx, v, (x) => C.y(n, x), { color: GOLD, width: 2.8 });
      ctx.restore();
      // boundary markers
      C.ends.forEach((e, i) => {
        const x = i ? C.L : 0, px = v.X(x), py = v.Y(C.y(n, x));
        if (e === "0") K.dot(ctx, px, py, 5, GOLD, false);
        else { ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 12, py); ctx.lineTo(px + 12, py); ctx.stroke(); ctx.restore(); }
        K.label(ctx, e === "0" ? "y = 0" : e === "d" ? "y′ = 0" : "y + y′ = 0", px + (i ? -10 : 10), v.t + 12, { align: i ? "right" : "left", color: "#e3c27a" });
      });
      $("#slLam", root).textContent = C.lam(n);
      $("#slY", root).textContent = C.ys(n);
      let z = 0; const N = 2000;
      for (let i = 1; i < N; i++) { const a = C.y(n, (C.L * i) / N), b = C.y(n, (C.L * (i + 1)) / N); if (a !== 0 && a * b < 0 && i < N - 1) z++; }
      $("#slZ", root).textContent = z;
      const I = simpson((x) => C.y(n, x) * C.y(m, x), 0, C.L);
      $("#slO", root).textContent = n2(I) + (m === n ? "  (the norm²)" : "  (orthogonal)");
      $("#slNote", root).textContent = C.note;
    }
    [sn, sm].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#slPreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W2 · eigenfunction expansions ---------------- */
  K.widget($("#w-expand"), (root) => {
    const cv = $("canvas", root), sN = $("#exN", root);
    const P = {
      xsin: { f: (x) => x, phi: (n, x) => Math.sin(n * x), tex: "x=\\sum_{n\\ge1}\\frac{2(-1)^{n+1}}{n}\\sin nx", yr: [-0.6, 3.9],
              note: "Ex. 3.1: the sine series of x on (0, π). At x = π every sine is 0 but f(π) = π, so the partial sums overshoot near the end (Gibbs) while converging inside." },
      mixed: { f: () => 1, phi: (n, x) => Math.sin(((2 * n - 1) * x) / 2), tex: "1=\\sum_{n\\ge1}\\frac{4}{(2n-1)\\pi}\\sin\\frac{(2n-1)x}{2}", yr: [-0.3, 1.5],
              note: "Ex. 3.2: the eigenfunctions of y(0) = 0, y′(π) = 0. The series must vanish at 0, so convergence near x = 0 is slow; at x = π it converges to 1." },
      xcos: { f: (x) => x, phi: (n, x) => Math.cos((n - 1) * x), tex: "x=\\frac{\\pi}{2}-\\frac{4}{\\pi}\\sum_{n\\ \\text{odd}}\\frac{\\cos nx}{n^2}", yr: [-0.6, 3.9],
              note: "Ex. 3.3: the cosine eigenfunctions 1, cos x, cos 2x, … The even extension of x has no jump, so the coefficients fall like 1/n² and three terms are already close." },
      para: { f: (x) => x * (PI - x), phi: (n, x) => Math.sin(n * x), tex: "x(\\pi-x)=\\frac{8}{\\pi}\\sum_{n\\ \\text{odd}}\\frac{\\sin nx}{n^3}", yr: [-0.3, 2.9],
              note: "Ex. 3.4: coefficients 8/(πn³) for odd n. With 1/n³ decay the first term alone, (8/π) sin x, is within 0.04 of f." },
    };
    let key = "xsin";
    const cache = {};
    function coeffs(k) {
      if (cache[k]) return cache[k];
      const C = P[k], out = [];
      for (let n = 1; n <= 40; n++) {
        const num = simpson((x) => C.f(x) * C.phi(n, x), 0, PI, 1600), den = simpson((x) => C.phi(n, x) ** 2, 0, PI, 1600);
        out.push(num / den);
      }
      return (cache[k] = out);
    }
    function draw() {
      const C = P[key], N = +sN.value, c = coeffs(key);
      $("#exNOut", root).textContent = N; K.fillSlider(sN);
      katexIn($("#exF", root), C.tex);
      const S = (x) => { let s = 0; for (let n = 1; n <= N; n++) s += c[n - 1] * C.phi(n, x); return s; };
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, PI], C.yr, { pad: { l: 36, r: 16, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", piX: true });
      ctx.save(); K.clipTo(ctx, v);
      K.curve(ctx, v, C.f, { color: CREAM, width: 2, dash: [6, 4] });
      K.curve(ctx, v, S, { color: GOLD, width: 2.6 });
      ctx.restore();
      $("#exC", root).textContent = c.slice(0, 4).map((t) => n2(t)).join(", ") + ", …";
      const mse = simpson((x) => (C.f(x) - S(x)) ** 2, 0, PI, 1600) / PI;
      $("#exE", root).textContent = n2(mse, 5);
      $("#exNote", root).textContent = C.note + " Dashed: f; gold: the sum of the first N terms.";
    }
    sN.addEventListener("input", draw);
    K.segmented($("#exPreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W3 · heat equation ---------------- */
  K.widget($("#w-heat"), (root) => {
    const cv = $("canvas", root), sT = $("#htT", root), play = $("#htPlay", root);
    const P = {
      para: { u: (x, t) => { let s = 0; for (let n = 1; n <= 39; n += 2) s += (8 / (PI * n ** 3)) * Math.sin(n * x) * Math.exp(-n * n * t); return s; },
              tex: "u=\\frac{8}{\\pi}\\sum_{n\\ \\text{odd}}\\frac{\\sin nx}{n^3}e^{-n^2t}", ss: "0 (both ends held at 0)", yr: [-0.2, 2.8],
              note: "Ex. 4.3: ends held at 0. After a short time only the first term (8/π) e^{−t} sin x is visible: the profile keeps its shape and shrinks." },
      ins: { u: (x, t) => { let s = PI / 2; for (let n = 1; n <= 59; n += 2) s -= (4 / (PI * n * n)) * Math.cos(n * x) * Math.exp(-n * n * t); return s; },
              tex: "u=\\frac{\\pi}{2}-\\frac{4}{\\pi}\\sum_{n\\ \\text{odd}}\\frac{\\cos nx}{n^2}e^{-n^2t}", ss: "π/2 ≈ 1.571 (the average of x)", yr: [-0.2, 3.5],
              note: "Ex. 4.4: insulated ends (u_x = 0). No heat escapes, so the temperature evens out to the mean value π/2 of the initial profile." },
      two: { u: (x, t) => Math.exp(-t) * Math.sin(x) + 3 * Math.exp(-4 * t) * Math.sin(2 * x),
              tex: "u=e^{-t}\\sin x+3e^{-4t}\\sin 2x", ss: "0", yr: [-3.2, 3.2],
              note: "Ex. 4.5: the initial profile is already a sum of two eigenfunctions. The sin 2x mode decays four times as fast, so by t ≈ 1 the shape is almost sin x." },
    };
    let key = "para", raf = null, t0 = 0;
    function draw() {
      const C = P[key], t = +sT.value;
      $("#htTOut", root).textContent = n2(t, 2); K.fillSlider(sT);
      katexIn($("#htEq", root), C.tex);
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, PI], C.yr, { pad: { l: 36, r: 16, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", piX: true });
      ctx.save(); K.clipTo(ctx, v);
      [0, 0.1, 0.3, 0.6, 1, 2].forEach((s) => K.curve(ctx, v, (x) => C.u(x, s), { color: FAINT, width: 1 }));
      K.curve(ctx, v, (x) => C.u(x, t), { color: GOLD, width: 2.8 });
      ctx.restore();
      K.label(ctx, `t = ${n2(t, 2)}`, v.l + v.w - 8, v.t + 12, { align: "right", color: GOLD });
      $("#htMid", root).textContent = n2(C.u(PI / 2, t), 4);
      $("#htSS", root).textContent = C.ss;
      $("#htNote", root).textContent = C.note + " Faint curves: t = 0, 0.1, 0.3, 0.6, 1, 2.";
    }
    function loop(ts) { if (!t0) t0 = ts; const t = ((ts - t0) / 1000) * 0.4; sT.value = Math.min(3, t); draw(); if (t < 3) raf = requestAnimationFrame(loop); else stop(); }
    function stop() { cancelAnimationFrame(raf); raf = null; play.setAttribute("aria-pressed", "false"); play.textContent = "Play"; }
    play.addEventListener("click", () => {
      if (raf) return stop();
      play.setAttribute("aria-pressed", "true"); play.textContent = "Pause"; t0 = 0; raf = requestAnimationFrame(loop);
    });
    sT.addEventListener("input", draw);
    K.segmented($("#htPreset", root), (val) => { key = val; sT.value = 0; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W4 · Legendre ---------------- */
  K.widget($("#w-legendre"), (root) => {
    const cv = $("canvas", root), sN = $("#lgN", root);
    const Pn = (n, x) => { if (n === 0) return 1; let p0 = 1, p1 = x; for (let k = 1; k < n; k++) { const p2 = ((2 * k + 1) * x * p1 - k * p0) / (k + 1); p0 = p1; p1 = p2; } return p1; };
    const POLY = ["1", "x", "(3x² − 1)/2", "(5x³ − 3x)/2", "(35x⁴ − 30x² + 3)/8", "(63x⁵ − 70x³ + 15x)/8", "(231x⁶ − 315x⁴ + 105x² − 5)/16"];
    const F = {
      abs: { f: (x) => Math.abs(x), name: "|x|", yr: [-0.3, 1.3], note: "Ex. 7.3: |x| is even, so only even P_n appear: a₀ = 1/2, a₂ = 5/8, a₄ = −3/16, … The corner at x = 0 slows convergence there." },
      step: { f: (x) => (x > 0 ? 1 : 0), name: "step", yr: [-0.35, 1.35], note: "Ex. 7.4: a₀ = 1/2 and then only odd P_n. At the jump x = 0 every partial sum passes through the mean value 1/2." },
      exp: { f: (x) => Math.exp(x), name: "eˣ", yr: [-0.2, 2.9], note: "Ex. 7.5: a₀ = sinh 1, a₁ = 3/e, a₂ = 5(e − 7/e)/2. A smooth function: three terms are already within about 0.01." },
    };
    let key = "poly";
    const cache = {};
    function coeffs(k) {
      if (cache[k]) return cache[k];
      const f = F[k].f, out = [];
      for (let n = 0; n <= 16; n++) out.push(((2 * n + 1) / 2) * (simpson((x) => f(x) * Pn(n, x), -1, -1e-12, 1000) + simpson((x) => f(x) * Pn(n, x), 1e-12, 1, 1000)));
      return (cache[k] = out);
    }
    function draw() {
      const N = +sN.value; K.fillSlider(sN);
      const { ctx, w, h } = K.setup(cv);
      if (key === "poly") {
        sN.max = 6; $("#lgNOut", root).textContent = N;
        katexIn($("#lgNLab", root), "\\text{degree } n");
        const v = K.view(w, h, [-1.05, 1.05], [-1.15, 1.15], { pad: { l: 36, r: 16, t: 16, b: 28 } });
        K.axes(ctx, v, { xLabel: "x" });
        ctx.save(); K.clipTo(ctx, v);
        for (let n = 0; n <= 6; n++) if (n !== N) K.curve(ctx, v, (x) => Pn(n, x), { color: FAINT, width: 1, from: -1, to: 1 });
        K.curve(ctx, v, (x) => Pn(N, x), { color: GOLD, width: 2.8, from: -1, to: 1 });
        ctx.restore();
        katexIn($("#lgR1", root), "P_n(x)"); $("#lgV1", root).textContent = POLY[N];
        katexIn($("#lgR2", root), "P_n(1),\\ \\text{zeros in }(-1,1)");
        let z = 0; for (let i = 0; i < 4000; i++) { const a = Pn(N, -1 + i / 2000), b = Pn(N, -1 + (i + 1) / 2000); if (a * b < 0 || (b === 0 && i < 3999)) z++; }
        $("#lgV2", root).textContent = `${Pn(N, 1)}, ${z} zeros`;
        $("#lgNote", root).textContent = "Pₙ has degree n, Pₙ(1) = 1 and n real zeros in (−1, 1). Bonnet's recurrence (n + 1)Pₙ₊₁ = (2n + 1)xPₙ − nPₙ₋₁ builds each one from the two before it.";
        return;
      }
      sN.max = 16; $("#lgNOut", root).textContent = N;
      katexIn($("#lgNLab", root), "\\text{terms up to } P_N");
      const c = coeffs(key), f = F[key].f;
      const S = (x) => { let s = 0; for (let n = 0; n <= N; n++) s += c[n] * Pn(n, x); return s; };
      const v = K.view(w, h, [-1.05, 1.05], F[key].yr, { pad: { l: 36, r: 16, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "x" });
      ctx.save(); K.clipTo(ctx, v);
      K.curve(ctx, v, f, { color: CREAM, width: 2, dash: [6, 4], from: -1, to: 1 });
      K.curve(ctx, v, S, { color: GOLD, width: 2.6, from: -1, to: 1 });
      ctx.restore();
      katexIn($("#lgR1", root), "a_0, a_1, a_2, a_3, a_4");
      $("#lgV1", root).textContent = c.slice(0, 5).map((t) => n2(t)).join(", ");
      katexIn($("#lgR2", root), "\\max|f-S_N|\\ \\text{on }[-0.9,0.9]");
      let e = 0; for (let i = 0; i <= 360; i++) { const x = -0.9 + (1.8 * i) / 360; if (key === "step" && Math.abs(x) < 0.2) continue; e = Math.max(e, Math.abs(f(x) - S(x))); }
      $("#lgV2", root).textContent = n2(e, 4) + (key === "step" ? " (for |x| ≥ 0.2)" : "");
      $("#lgNote", root).textContent = F[key].note + " Dashed: f; gold: the partial sum.";
    }
    sN.addEventListener("input", draw);
    K.segmented($("#lgPreset", root), (val) => { key = val; sN.value = val === "poly" ? 3 : 4; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W5 · Bessel functions ---------------- */
  K.widget($("#w-bessel"), (root) => {
    const cv = $("canvas", root), sNu = $("#bsNu", root);
    function zeros(nu, count) {
      const out = []; let x = nu < 0 ? 0.05 : 0.2, prev = J(nu, x);
      while (out.length < count && x < 21) { const x2 = x + 0.05, cur = J(nu, x2); if (prev * cur < 0) out.push(bisect((t) => J(nu, t), x, x2)); x = x2; prev = cur; }
      return out;
    }
    function draw() {
      const nu = +sNu.value;
      $("#bsNuOut", root).textContent = n2(nu, 1); K.fillSlider(sNu);
      segSet($("#bsPreset", root), String(nu));
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, 20], [-0.7, 1.15], { pad: { l: 40, r: 16, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "x" });
      ctx.save(); K.clipTo(ctx, v);
      [0, 1, 2].forEach((m) => { if (m !== nu) K.curve(ctx, v, (x) => J(m, x), { color: FAINT, width: 1, from: 0.001 }); });
      if (nu === 0.5) K.curve(ctx, v, (x) => Math.sqrt(2 / (PI * x)) * Math.sin(x), { color: BLUE, width: 1.6, dash: [6, 4], from: 0.02 });
      if (nu === -0.5) K.curve(ctx, v, (x) => Math.sqrt(2 / (PI * x)) * Math.cos(x), { color: BLUE, width: 1.6, dash: [6, 4], from: 0.02 });
      K.curve(ctx, v, (x) => Math.sqrt(2 / (PI * x)), { color: "rgba(244,236,219,0.12)", width: 1, dash: [3, 4], from: 0.5 });
      K.curve(ctx, v, (x) => J(nu, x), { color: GOLD, width: 2.8, from: nu < 0 ? 0.03 : 0.001 });
      ctx.restore();
      const z = zeros(nu, 3);
      z.forEach((t) => K.dot(ctx, v.X(t), v.Y(0), 3.5, GOLD, false));
      $("#bsZ", root).textContent = z.map((t) => n2(t)).join(", ");
      $("#bsV", root).textContent = n2(J(nu, 1), 5);
      $("#bsG", root).textContent = n2(gamma(nu + 1), 5);
      const g = Number.isInteger(nu) ? `${nu}!` : `\\Gamma(${n2(nu + 1, 1)})`;
      katexIn($("#bsSer", root), `J_{${nu}}(x)=\\sum_{m\\ge0}\\frac{(-1)^m\\,(x/2)^{2m${nu === 0 ? "" : (nu > 0 ? "+" : "") + nu}}}{m!\\,\\Gamma(m+${n2(nu + 1, 1)})}`);
      void g;
      const notes = {
        0: "J₀(0) = 1 and its zeros 2.405, 5.520, 8.654 are the αₘ used for the circular membrane (Session 12).",
        1: "J₁(0) = 0 and J₀′ = −J₁ (formula (21b) with ν = 0), so J₁ vanishes exactly where J₀ has its maxima and minima.",
        0.5: "Ex. 10.3: J₁/₂(x) = √(2/(πx)) sin x (dashed blue, on top of the gold curve). Its zeros are π, 2π, 3π.",
        "-0.5": "J₋₁/₂(x) = √(2/(πx)) cos x: unbounded at 0, so for half-integer ν, J_ν and J₋ν are independent and give the general solution.",
      };
      $("#bsNote", root).textContent = (notes[String(nu)] || "For large x every J_ν behaves like √(2/(πx)) cos(x − νπ/2 − π/4): the faint dashed curve is the envelope √(2/(πx)).");
    }
    sNu.addEventListener("input", draw);
    K.segmented($("#bsPreset", root), (val) => { sNu.value = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W6 · circular membrane ---------------- */
  K.widget($("#w-drum"), (root) => {
    const cv = $("canvas", root), sT = $("#drT", root), play = $("#drPlay", root);
    const alpha = [];
    for (let m = 1; m <= 12; m++) { const g = (m - 0.25) * PI; alpha.push(bisect((x) => J(0, x), g - 0.4, g + 0.4)); }
    const J1 = alpha.map((a) => J(1, a));
    // Ex. 12.3: Aₘ = 2/J₁(αₘ)² ∫₀¹ r(1 − r²)J₀(αₘr) dr
    const Aex = alpha.map((a, i) => (2 / J1[i] ** 2) * simpson((r) => r * (1 - r * r) * J(0, a * r), 0, 1, 800));
    let key = "ex", raf = null, t0 = 0;
    const coef = () => (key === "ex" ? Aex : alpha.map((_, i) => (i + 1 === +key ? 1 : 0)));
    const u = (r, t, A) => { let s = 0; for (let i = 0; i < A.length; i++) if (A[i]) s += A[i] * J(0, alpha[i] * r) * Math.cos(alpha[i] * t); return s; };
    function draw() {
      const t = +sT.value, A = coef();
      $("#drTOut", root).textContent = n2(t, 2); K.fillSlider(sT);
      const { ctx, w, h } = K.setup(cv);
      // radial profile table for speed
      const NR = 120, prof = new Float64Array(NR + 1);
      for (let i = 0; i <= NR; i++) prof[i] = u(i / NR, t, A);
      const at = (r) => { const s = Math.min(NR, r * NR), i = Math.floor(s); return i >= NR ? prof[NR] : prof[i] + (prof[i + 1] - prof[i]) * (s - i); };
      // left: top view
      const side = Math.min(h - 20, w * 0.42);
      const v1 = K.view(side + 20, h, [-1.05, 1.05], [-1.05, 1.05], { equal: true, pad: { l: 10, r: 10, t: 10, b: 10 } });
      const g = K.sample((x, y) => { const r = Math.hypot(x, y); return r <= 1 ? at(r) : NaN; }, v1, 110);
      K.heat(ctx, v1, g, { min: -1, max: 1, alpha: 0.95 });
      ctx.save(); ctx.strokeStyle = "rgba(227,194,122,0.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(v1.X(0), v1.Y(0), v1.X(1) - v1.X(0), 0, 2 * PI); ctx.stroke();
      // nodal circles of the single modes
      if (key !== "ex") { ctx.setLineDash([3, 3]); ctx.strokeStyle = "rgba(150,190,255,0.8)"; for (let j = 0; j < +key - 1; j++) { const rr = alpha[j] / alpha[+key - 1]; ctx.beginPath(); ctx.arc(v1.X(0), v1.Y(0), (v1.X(1) - v1.X(0)) * rr, 0, 2 * PI); ctx.stroke(); } }
      ctx.restore();
      // right: cross-section
      const ox = side + 30;
      const v2 = K.view(w, h, [-1.05, 1.05], [-1.2, 1.2], { pad: { l: ox + 30, r: 14, t: 16, b: 28 } });
      K.axes(ctx, v2, { xLabel: "r" });
      ctx.save(); K.clipTo(ctx, v2);
      K.curve(ctx, v2, (x) => (Math.abs(x) <= 1 ? u(Math.abs(x), 0, A) : NaN), { color: FAINT, width: 1, dash: [5, 4] });
      K.curve(ctx, v2, (x) => (Math.abs(x) <= 1 ? at(Math.abs(x)) : NaN), { color: GOLD, width: 2.8 });
      ctx.restore();
      $("#drA", root).textContent = alpha.slice(0, 3).map((a) => n2(a)).join(", ");
      $("#drC", root).textContent = A.slice(0, 3).map((a) => n2(a, 4)).join(", ");
      $("#drU", root).textContent = n2(prof[0], 4);
      $("#drNote", root).textContent = key === "ex"
        ? "Ex. 12.3 (R = 1, c = 1, released from rest): u = Σ Aₘ J₀(αₘr) cos αₘt with Aₘ = 4J₂(αₘ)/(αₘ²J₁²(αₘ)). A₁ ≈ 1.108 dominates, but the higher modes have unrelated frequencies, so the shape never exactly repeats."
        : `Mode ${key}: J₀(α${["₁", "₂", "₃"][+key - 1]}r) cos α${["₁", "₂", "₃"][+key - 1]}t. It has ${+key - 1} nodal circle${+key === 2 ? "" : "s"} (dashed blue) at r = αⱼ/α${["₁", "₂", "₃"][+key - 1]}, where the membrane never moves.`;
    }
    function loop(ts) { if (!t0) t0 = ts - (+sT.value / 0.8) * 1000; const t = (((ts - t0) / 1000) * 0.8) % 10; sT.value = t; draw(); raf = requestAnimationFrame(loop); }
    play.addEventListener("click", () => {
      if (raf) { cancelAnimationFrame(raf); raf = null; play.setAttribute("aria-pressed", "false"); play.textContent = "Play"; return; }
      play.setAttribute("aria-pressed", "true"); play.textContent = "Pause"; t0 = 0; raf = requestAnimationFrame(loop);
    });
    sT.addEventListener("input", draw);
    K.segmented($("#drPreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });
})();
