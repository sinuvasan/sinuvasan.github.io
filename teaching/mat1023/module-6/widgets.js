/* ==========================================================================
   Module 6: live graphs
   W1 Fourier series builder (partial sums + coefficient bars) ·
   W2 even and odd parts · W3 half-range expansions ·
   W4 Parseval: where the energy of a signal lives
   Convention (Grewal, as in the study material): f(x) = a0/2 + Σ (an cos nx + bn sin nx),
   a0 = (1/π)∫f,  (internally c.a[0] holds the mean value a0/2), an = (1/π)∫f cos nx, bn = (1/π)∫f sin nx over (−π, π).
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.32)", BLUE = "rgba(150,190,255,.85)";
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tex = (el, s) => {
    if (!el) return;
    if (window.katex) katex.render(s, el, { throwOnError: false, displayMode: false });
    else el.textContent = s;
  };
  const wrap = (x) => ((((x + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;   // to [−π, π)
  const simpson = (g, a, b, n = 2000) => {
    const h = (b - a) / n;
    let s = g(a) + g(b);
    for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  };
  /** Kreyszig-form coefficients of f on (−π, π), up to n = N. Integrates
   *  piecewise when breakpoints are given so jumps don't spoil accuracy. */
  function coeffs(f, N, breaks = [0]) {
    const pts = [-PI, ...breaks.filter((b) => b > -PI && b < PI), PI];
    const I = (g) => pts.slice(1).reduce((s, b, i) => s + simpson(g, pts[i] + 1e-12, b - 1e-12, 1200), 0);
    const a = [I(f) / (2 * PI)], b = [0];
    for (let n = 1; n <= N; n++) {
      a.push(I((x) => f(x) * Math.cos(n * x)) / PI);
      b.push(I((x) => f(x) * Math.sin(n * x)) / PI);
    }
    const ms = I((x) => f(x) * f(x)) / (2 * PI);      // mean square (1/2π)∫f²
    return { a, b, ms };
  }
  const partial = (c, N) => (x) => { let s = c.a[0]; for (let n = 1; n <= N; n++) s += c.a[n] * Math.cos(n * x) + c.b[n] * Math.sin(n * x); return s; };
  function plotFn(ctx, v, g, opt = {}) {
    ctx.save();
    ctx.strokeStyle = opt.color || GOLD; ctx.lineWidth = opt.width || 2;
    if (opt.dash) ctx.setLineDash(opt.dash);
    if (opt.glow) { ctx.shadowColor = "rgba(243,215,145,.5)"; ctx.shadowBlur = 8; }
    ctx.beginPath();
    let prev = null, pen = false;
    const n = Math.max(400, Math.round(v.w * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = v.x0 + ((v.x1 - v.x0) * i) / n, y = g(x);
      if (!isFinite(y)) { pen = false; continue; }
      if (opt.jumps && prev !== null && Math.abs(y - prev) > opt.jumps) pen = false;
      pen ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y));
      pen = true; prev = y;
    }
    ctx.stroke(); ctx.restore();
  }
  function piAxes(ctx, v, ylab) {
    K.axes(ctx, v, { stepX: PI, piX: false, yLabel: ylab });
    // relabel x ticks as multiples of π
    ctx.save(); ctx.fillStyle = "#070a14"; ctx.fillRect(v.l - 2, v.t + v.h + 4, v.w + 4, 16); ctx.restore();
    ctx.save(); ctx.fillStyle = "rgba(169,163,148,.8)"; ctx.font = "10.5px 'JetBrains Mono'"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (let k = Math.ceil(v.x0 / PI); k <= Math.floor(v.x1 / PI); k++) ctx.fillText(k === 0 ? "0" : k === 1 ? "π" : k === -1 ? "−π" : `${k}π`.replace("-", "−"), v.X(k * PI), v.t + v.h + 8);
    ctx.restore();
  }
  function bars(ctx, v, c, N, opt = {}) {
    const n = Math.min(N, opt.max || 20), bw = (v.w / (n + 1)) * 0.36;
    for (let k = 0; k <= n; k++) {
      const X = v.X(k);
      const av = k === 0 ? c.a[0] : c.a[k], bv = c.b[k] || 0;
      ctx.fillStyle = GOLD; ctx.fillRect(X - bw, Math.min(v.Y(0), v.Y(av)), bw * 0.95, Math.abs(v.Y(av) - v.Y(0)));
      ctx.fillStyle = BLUE; ctx.fillRect(X + 0.05 * bw, Math.min(v.Y(0), v.Y(bv)), bw * 0.95, Math.abs(v.Y(bv) - v.Y(0)));
    }
  }

  /* ======================================================================
     W1 · Fourier series builder
     ====================================================================== */
  K.widget($("#w-fs"), (root) => {
    const cf = $("#fsPlot", root), cb = $("#fsBars", root), sN = $("#fsN", root);
    const P = {
      halfsaw: { f: (x) => (x > 0 ? x : 0), breaks: [0], y: [-1, 4], t: "a_0 = \\tfrac{\\pi}{2},\\ a_n = \\tfrac{(-1)^n - 1}{\\pi n^2},\\ b_n = \\tfrac{(-1)^{n+1}}{n}" },
      cosh: { f: (x) => Math.cos(x / 2), breaks: [], y: [-0.4, 1.3], t: "a_0 = \\tfrac{4}{\\pi},\\ a_n = \\tfrac{4(-1)^{n+1}}{\\pi(4n^2-1)},\\ b_n = 0" },
      cube: { f: (x) => x ** 3, breaks: [], y: [-36, 36], t: "a_n = 0,\\ b_n = 2(-1)^{n+1}\\big(\\tfrac{\\pi^2}{n} - \\tfrac{6}{n^3}\\big)" },
      square: { f: (x) => (x > 0 ? 1 : -1), breaks: [0], y: [-1.6, 1.6], t: "a_n = 0,\\ b_n = \\tfrac{4}{n\\pi}\\ (n \\text{ odd}),\\ 0\\ (n \\text{ even})" },
      saw: { f: (x) => x, breaks: [], y: [-4.2, 4.2], t: "a_n = 0,\\ b_n = \\tfrac{2(-1)^{n+1}}{n}" },
    };
    let key = "halfsaw", cache = {};
    const get = (k) => cache[k] || (cache[k] = coeffs(P[k].f, 60, P[k].breaks));
    function draw() {
      const C = P[key], N = +sN.value, c = get(key);
      $("#fsNOut", root).textContent = N;
      {
        const { ctx, w, h } = K.setup(cf);
        const v = K.view(w, h, [-3 * PI, 3 * PI], C.y, { pad: { l: 36, r: 12, t: 30, b: 28 } });
        piAxes(ctx, v);
        plotFn(ctx, v, (x) => C.f(wrap(x)), { color: FAINT, width: 1.6, dash: [5, 4], jumps: (C.y[1] - C.y[0]) * 0.3 });
        plotFn(ctx, v, partial(c, N), { color: GOLD, width: 2.4, glow: true });
        K.label(ctx, `dashed: f, extended with period 2π · gold: partial sum with N = ${N}`, v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      {
        const { ctx, w, h } = K.setup(cb);
        const shown = Math.min(N, 20);
        let m = 1e-9; for (let k = 0; k <= shown; k++) m = Math.max(m, Math.abs(c.a[k]), Math.abs(c.b[k] || 0));
        const v = K.view(w, h, [-0.6, shown + 0.6], [-m * 1.15, m * 1.15], { pad: { l: 40, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "n", stepX: shown > 10 ? 2 : 1 });
        bars(ctx, v, c, shown);
        K.label(ctx, "gold: aₙ (a₀/2 at n = 0) · blue: bₙ", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      $("#fsA0", root).textContent = fmt(2 * c.a[0], 4);
      $("#fsA1", root).textContent = fmt(c.a[1], 4);
      $("#fsB1", root).textContent = fmt(c.b[1], 4);
      $("#fsA2", root).textContent = fmt(c.a[2], 4);
      $("#fsB2", root).textContent = fmt(c.b[2], 4);
      tex($("#fsTex", root), C.t);
    }
    K.segmented($("#fsPreset", root), (v) => { key = v; draw(); });
    sN.addEventListener("input", draw);
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W2 · Even and odd parts
     ====================================================================== */
  K.widget($("#w-evenodd"), (root) => {
    const c = $("#eoPlot", root);
    const P = {
      exp: { f: (x) => Math.exp(x / 2), t: "f(x) = e^{x/2}", e: "\\cosh\\tfrac x2", o: "\\sinh\\tfrac x2", y: [-3, 5.2] },
      poly: { f: (x) => (x + 1) ** 2 / 3, t: "f(x) = \\tfrac13(x+1)^2", e: "\\tfrac13(x^2 + 1)", o: "\\tfrac23x", y: [-3, 6] },
      mix: { f: (x) => x ** 3 / 10 + Math.cos(x), t: "f(x) = \\tfrac{x^3}{10} + \\cos x", e: "\\cos x", o: "\\tfrac{x^3}{10}", y: [-4, 4] },
    };
    let key = "exp";
    function draw() {
      const C = P[key];
      const fe = (x) => (C.f(x) + C.f(-x)) / 2, fo = (x) => (C.f(x) - C.f(-x)) / 2;
      const { ctx, w, h } = K.setup(c);
      const v = K.view(w, h, [-PI, PI], C.y, { pad: { l: 36, r: 12, t: 30, b: 28 } });
      piAxes(ctx, v);
      plotFn(ctx, v, C.f, { color: CREAM, width: 2.4 });
      plotFn(ctx, v, fe, { color: GOLD, width: 2.2, dash: [7, 4] });
      plotFn(ctx, v, fo, { color: BLUE, width: 2.2, dash: [2, 4] });
      K.label(ctx, "white: f · gold dashed: even part (cosine terms) · blue dotted: odd part (sine terms)", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      tex($("#eoF", root), C.t);
      tex($("#eoE", root), `f_e(x) = \\tfrac12\\big(f(x) + f(-x)\\big) = ${C.e}`);
      tex($("#eoO", root), `f_o(x) = \\tfrac12\\big(f(x) - f(-x)\\big) = ${C.o}`);
    }
    K.segmented($("#eoPreset", root), (v) => { key = v; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W3 · Half-range expansions: even or odd extension
     ====================================================================== */
  K.widget($("#w-half", document), (root) => {
    const c = $("#hrPlot", root), sN = $("#hrN", root);
    const P = {
      para: { f: (x) => x * (PI - x), t: "f(x) = x(\\pi - x)", y: [-3.2, 3.2] },
      ramp: { f: (x) => x, t: "f(x) = x", y: [-3.8, 3.8] },
      one: { f: () => 1, t: "f(x) = 1", y: [-1.6, 1.6] },
    };
    let key = "para", ext = "odd", cache = {};
    function extension(f, kind) {
      return (x) => { const u = wrap(x); return kind === "even" ? f(Math.abs(u)) : Math.sign(u) * f(Math.abs(u)); };
    }
    function draw() {
      const C = P[key], N = +sN.value;
      const ck = key + ext;
      const g = extension(C.f, ext);
      const cf = cache[ck] || (cache[ck] = coeffs(g, 40, [0]));
      $("#hrNOut", root).textContent = N;
      const { ctx, w, h } = K.setup(c);
      const v = K.view(w, h, [-2 * PI, 2 * PI], C.y, { pad: { l: 36, r: 12, t: 30, b: 28 } });
      ctx.fillStyle = "rgba(227,194,122,.08)"; ctx.fillRect(v.X(0), v.t, v.X(PI) - v.X(0), v.h);
      piAxes(ctx, v);
      plotFn(ctx, v, g, { color: FAINT, width: 1.6, dash: [5, 4], jumps: 0.6 });
      plotFn(ctx, v, (x) => (x > 0 && x < PI ? C.f(x) : NaN), { color: CREAM, width: 2.6 });
      plotFn(ctx, v, partial(cf, N), { color: GOLD, width: 2.2, glow: true });
      K.label(ctx, `shaded: the given interval (0, π) · dashed: ${ext} extension · gold: ${ext === "even" ? "cosine" : "sine"} series, N = ${N}`, v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      const list = [];
      for (let n = ext === "even" ? 0 : 1; list.length < 4; n++) {
        const val = ext === "even" ? cf.a[n] : cf.b[n];
        list.push(`${ext === "even" ? "a" : "b"}<sub>${n}</sub> = ${fmt(val, 4)}`);
      }
      $("#hrCoefs", root).innerHTML = list.join("<br>");
      tex($("#hrTex", root), C.t + ",\\ 0 < x < \\pi");
    }
    K.segmented($("#hrPreset", root), (v) => { key = v; draw(); });
    K.segmented($("#hrExt", root), (v) => { ext = v; draw(); });
    sN.addEventListener("input", draw);
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W4 · Parseval: energy per harmonic
     ====================================================================== */
  K.widget($("#w-energy"), (root) => {
    const c = $("#enPlot", root), sN = $("#enN", root);
    const P = {
      square: { f: (x) => (x > 0 ? 1 : -1), breaks: [0], t: "\\text{square wave } \\pm1", exact: "1" },
      saw: { f: (x) => x, breaks: [], t: "f(x) = x", exact: "\\tfrac{\\pi^2}{3}" },
      halfsaw: { f: (x) => (x > 0 ? x : 0), breaks: [0], t: "\\text{half sawtooth (Ex. 6.1)}", exact: "\\tfrac{\\pi^2}{6}" },
      cosh: { f: (x) => Math.cos(x / 2), breaks: [], t: "f(x) = \\cos\\tfrac x2", exact: "\\tfrac12" },
    };
    let key = "square", cache = {};
    const get = (k) => cache[k] || (cache[k] = coeffs(P[k].f, 200, P[k].breaks));
    function draw() {
      const C = P[key], N = +sN.value, cf = get(key);
      $("#enNOut", root).textContent = N;
      const total = cf.ms;
      const e = [cf.a[0] ** 2];                       // energy (mean-square) of each harmonic
      for (let n = 1; n <= 200; n++) e.push(0.5 * (cf.a[n] ** 2 + cf.b[n] ** 2));
      let cum = 0; const cumul = e.map((x) => (cum += x));
      const { ctx, w, h } = K.setup(c);
      const shown = 20;
      const v = K.view(w, h, [-0.6, shown + 0.6], [0, 1.08], { pad: { l: 44, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "n", stepX: 2, stepY: 0.25 });
      const bw = (v.w / (shown + 1)) * 0.6;
      for (let k = 0; k <= shown; k++) {
        const frac = e[k] / total;
        ctx.fillStyle = k <= N ? GOLD : "rgba(227,194,122,.22)";
        ctx.fillRect(v.X(k) - bw / 2, v.Y(frac), bw, v.Y(0) - v.Y(frac));
      }
      ctx.save(); ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 0; k <= shown; k++) { const X = v.X(k), Y = v.Y(cumul[k] / total); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.35)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(v.l, v.Y(1)); ctx.lineTo(v.l + v.w, v.Y(1)); ctx.stroke(); ctx.restore();
      K.label(ctx, "bars: share of the energy in each harmonic · line: running total", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      const captured = cumul[Math.min(N, 200)] / total;
      let need = 0; while (need < 200 && cumul[need] / total < 0.99) need++;
      $("#enTotal", root).textContent = fmt(total, 4);
      $("#enCap", root).textContent = fmt(captured * 100, 2) + " %";
      $("#enNeed", root).textContent = need >= 200 ? "> 200" : String(need);
      $("#enSum", root).textContent = fmt(cumul[200], 4);
      tex($("#enTex", root), C.t + ",\\quad \\tfrac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f^2\\,dx = " + C.exact);
    }
    K.segmented($("#enPreset", root), (v) => { key = v; draw(); });
    sN.addEventListener("input", draw);
    draw();
    return { redraw: draw };
  });
})();
