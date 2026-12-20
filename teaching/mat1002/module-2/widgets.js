/* ==========================================================================
   MAT1002 Module 2: live graphs
   W1 what the Laplace integral computes · W2 poles ↔ time functions ·
   W3 convolution, flip and slide · W4 initial and final value theorems ·
   W5 transfer function and step response
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.3)";
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tex = (el, s) => {
    if (!el) return;
    if (window.katex) katex.render(s, el, { throwOnError: false });
    else el.textContent = s;
  };
  const num = (v, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d);
  const simpson = (g, a, b, n = 4000) => {
    if (n % 2) n++;
    const h = (b - a) / n;
    let s = g(a) + g(b);
    for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  };
  function polyline(ctx, v, pts, opt = {}) {
    ctx.save();
    ctx.strokeStyle = opt.color || GOLD; ctx.lineWidth = opt.width || 2;
    if (opt.dash) ctx.setLineDash(opt.dash);
    if (opt.glow) { ctx.shadowColor = "rgba(243,215,145,.5)"; ctx.shadowBlur = 8; }
    ctx.beginPath();
    let pen = false;
    pts.forEach(([x, y]) => {
      if (!isFinite(y)) { pen = false; return; }
      const Y = clamp(v.Y(y), v.t - 60, v.t + v.h + 60);
      pen ? ctx.lineTo(v.X(x), Y) : ctx.moveTo(v.X(x), Y);
      pen = true;
    });
    ctx.stroke(); ctx.restore();
  }
  const sample = (f, a, b, n = 400) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });
  function clip(ctx, v) { ctx.save(); ctx.beginPath(); ctx.rect(v.l, v.t, v.w, v.h); ctx.clip(); }
  function rk4(g, y0, v0, T, n) {
    const h = T / n, out = [[0, y0]];
    let t = 0, y = y0, v = v0;
    for (let i = 0; i < n; i++) {
      const a1 = v, b1 = g(t, y, v);
      const a2 = v + (h / 2) * b1, b2 = g(t + h / 2, y + (h / 2) * a1, v + (h / 2) * b1);
      const a3 = v + (h / 2) * b2, b3 = g(t + h / 2, y + (h / 2) * a2, v + (h / 2) * b2);
      const a4 = v + h * b3, b4 = g(t + h, y + h * a3, v + h * b3);
      y += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); v += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4); t += h;
      out.push([t, y]);
    }
    return out;
  }

  /* ======================================================================
     W1 · What the Laplace integral computes
     ====================================================================== */
  K.widget($("#w-lt"), (root) => {
    const cf = $("#ltTime", root), cs = $("#ltS", root);
    const F = {
      one: { f: () => 1, F: (s) => 1 / s, sMin: 0, t: "f(t) = 1", T: "F(s) = \\dfrac1s" },
      t: { f: (t) => t, F: (s) => 1 / (s * s), sMin: 0, t: "f(t) = t", T: "F(s) = \\dfrac{1}{s^2}" },
      exp: { f: (t) => Math.exp(t), F: (s) => 1 / (s - 1), sMin: 1, t: "f(t) = e^{t}", T: "F(s) = \\dfrac{1}{s-1},\\ s &gt; 1" },
      sin: { f: (t) => Math.sin(2 * t), F: (s) => 2 / (s * s + 4), sMin: 0, t: "f(t) = \\sin 2t", T: "F(s) = \\dfrac{2}{s^2+4}" },
      cos: { f: (t) => Math.cos(2 * t), F: (s) => s / (s * s + 4), sMin: 0, t: "f(t) = \\cos 2t", T: "F(s) = \\dfrac{s}{s^2+4}" },
    };
    let key = "sin";
    const sl = $("#ltSv", root);

    function draw() {
      const P = F[key], s = +sl.value;
      $("#ltSOut", root).textContent = fmt(s, 2);
      const ok = s > P.sMin + 1e-9;
      // top: f and e^{-st} f with the area shaded
      {
        const { ctx, w, h } = K.setup(cf);
        const Tm = 8, ymax = key === "exp" ? 6 : key === "t" ? 4 : 1.4;
        const v = K.view(w, h, [0, Tm], [key === "sin" || key === "cos" ? -1.2 : -0.3, ymax], { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t" });
        clip(ctx, v);
        const g = (t) => Math.exp(-s * t) * P.f(t);
        ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0));
        for (let i = 0; i <= 400; i++) { const t = (Tm * i) / 400; ctx.lineTo(v.X(t), v.Y(clamp(g(t), -50, 50))); }
        ctx.lineTo(v.X(Tm), v.Y(0)); ctx.closePath();
        ctx.fillStyle = "rgba(227,194,122,.28)"; ctx.fill();
        polyline(ctx, v, sample(P.f, 0, Tm), { color: FAINT, width: 1.6, dash: [5, 4] });
        polyline(ctx, v, sample((t) => Math.exp(-s * t), 0, Tm), { color: "rgba(150,190,255,.55)", width: 1.2 });
        polyline(ctx, v, sample(g, 0, Tm), { color: GOLD, width: 2.4, glow: true });
        ctx.restore();
        K.label(ctx, "dashed: f(t) · blue: e^(−st) · gold: e^(−st) f(t) · shaded area = F(s)", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      // bottom: F(s) as a function of s
      {
        const { ctx, w, h } = K.setup(cs);
        const lo = P.sMin + 0.05;
        const v = K.view(w, h, [0, 4], [-0.2, key === "cos" ? 0.6 : 2.2], { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "s", yLabel: "F(s)" });
        clip(ctx, v);
        if (P.sMin > 0) { ctx.fillStyle = "rgba(150,190,255,.08)"; ctx.fillRect(v.l, v.t, v.X(P.sMin) - v.l, v.h); }
        polyline(ctx, v, sample(P.F, lo, 4), { color: GOLD, width: 2.2 });
        ctx.restore();
        if (ok) K.dot(ctx, v.X(s), v.Y(clamp(P.F(s), -0.2, 2.2)), 5.5);
        if (P.sMin > 0) K.label(ctx, "integral diverges here", v.X(P.sMin / 2), v.t + 14, { align: "center", font: "11px Inter", color: "#a9a394", bg: false });
      }
      if (ok) {
        const Tcut = Math.min(400, 40 / s);
        const val = simpson((t) => Math.exp(-s * t) * P.f(t), 0, Tcut, 8000);
        $("#ltNum", root).textContent = fmt(val, 4);
        $("#ltExact", root).textContent = fmt(P.F(s), 4);
      } else {
        $("#ltNum", root).textContent = "diverges";
        $("#ltExact", root).textContent = "undefined (need s > 1)";
      }
      tex($("#ltTex", root), P.t + "\\quad\\Longrightarrow\\quad " + P.T.replace("&gt;", ">"));
    }
    K.segmented($("#ltF", root), (v) => { key = v; draw(); });
    sl.addEventListener("input", draw);
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W2 · Poles in the s-plane ↔ the time function
     ====================================================================== */
  K.widget($("#w-poles"), (root) => {
    const cp = $("#poPlane", root), ct = $("#poTime", root);
    let al = -0.5, be = 2, vp;

    function draw() {
      const real = be < 0.06;
      const f = real ? (t) => t * Math.exp(al * t) : (t) => (Math.exp(al * t) * Math.sin(be * t)) / be;
      {
        const { ctx, w, h } = K.setup(cp);
        vp = K.view(w, h, [-3, 1.5], [-4, 4], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
        ctx.fillStyle = "rgba(227,194,122,.06)"; ctx.fillRect(vp.l, vp.t, vp.X(0) - vp.l, vp.h);
        K.axes(ctx, vp, { xLabel: "Re s", yLabel: "Im s" });
        const mark = (x, y, col) => { const X = vp.X(x), Y = vp.Y(y); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 7, Y - 7); ctx.lineTo(X + 7, Y + 7); ctx.moveTo(X + 7, Y - 7); ctx.lineTo(X - 7, Y + 7); ctx.stroke(); ctx.restore(); };
        mark(al, real ? 0 : be, GOLD);
        if (!real) mark(al, -be, "rgba(244,236,219,.7)");
        K.label(ctx, real ? "double pole (drag up to split)" : "drag the gold pole", vp.X(al) + 12, vp.Y(real ? 0 : be) - 16, { font: "11px Inter", color: "#a9a394" });
        K.label(ctx, "stable side", vp.l + 6, vp.t + 14, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      {
        const { ctx, w, h } = K.setup(ct);
        const T = 10;
        let ym = 0.4; for (let i = 0; i <= 300; i++) ym = Math.max(ym, Math.abs(f((T * i) / 300)));
        ym = Math.min(ym, 6);
        const v = K.view(w, h, [0, T], [-ym * 1.1, ym * 1.1], { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t", yLabel: "f(t)" });
        clip(ctx, v);
        if (!real) {
          polyline(ctx, v, sample((t) => Math.exp(al * t) / be, 0, T), { color: FAINT, width: 1, dash: [4, 4] });
          polyline(ctx, v, sample((t) => -Math.exp(al * t) / be, 0, T), { color: FAINT, width: 1, dash: [4, 4] });
        }
        polyline(ctx, v, sample(f, 0, T, 600), { color: GOLD, width: 2.4, glow: true });
        ctx.restore();
      }
      const a = num(-al), sgn = al > 0 ? "-" : "+";
      const shift = Math.abs(al) < 0.005 ? "s" : `(s ${sgn} ${num(Math.abs(al))})`;
      tex($("#poF", root), real ? `F(s) = \\dfrac{1}{${shift}^2}` : `F(s) = \\dfrac{1}{${shift}^2 + ${num(be * be)}}`);
      tex($("#poFt", root), real ? `f(t) = t\\,e^{${num(al)}t}` : `f(t) = \\tfrac{1}{${num(be)}}\\,e^{${num(al)}t}\\sin ${num(be)}t`);
      $("#poVerdict", root).textContent = al < -0.01
        ? (real ? "Real pole left of the axis: decays without oscillating." : "Poles left of the axis: decaying oscillation. Im s sets the frequency, Re s the decay rate.")
        : al > 0.01 ? "A pole right of the axis: the signal grows (unstable)." : (real ? "Double pole at the origin: f = t grows without bound." : "Poles on the imaginary axis: a pure, undamped oscillation.");
    }
    K.drag(cp, () => [{ id: "p", any: true, x: vp.X(al), y: vp.Y(be), r: 30 }], (id, px, py) => {
      al = clamp(vp.ix(px), -3, 1.2);
      be = clamp(Math.abs(vp.iy(py)), 0, 3.8);
      if (be < 0.06) be = 0;
      draw();
    });
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W3 · Convolution: flip, slide, multiply, integrate
     ====================================================================== */
  K.widget($("#w-conv"), (root) => {
    const ca = $("#cvSlide", root), cb = $("#cvResult", root);
    const P = {
      oneSin: { f: () => 1, g: (t) => Math.sin(t), h: (t) => 1 - Math.cos(t), T: 10, tf: "1", tg: "\\sin t", th: "1 - \\cos t", y: [-1.3, 2.3] },
      exps: { f: (t) => Math.exp(-t), g: (t) => Math.exp(-2 * t), h: (t) => Math.exp(-t) - Math.exp(-2 * t), T: 6, tf: "e^{-t}", tg: "e^{-2t}", th: "e^{-t} - e^{-2t}", y: [-0.1, 1.15] },
      ramp: { f: (t) => t, g: (t) => Math.exp(-t), h: (t) => t - 1 + Math.exp(-t), T: 5, tf: "t", tg: "e^{-t}", th: "t - 1 + e^{-t}", y: [-0.2, 5.2] },
    };
    let key = "exps", raf = null;
    const st = $("#cvT", root);

    function draw() {
      const C = P[key], t = (+st.value / 100) * C.T;
      $("#cvTOut", root).textContent = fmt(t, 2);
      {
        const { ctx, w, h } = K.setup(ca);
        const yr = key === "ramp" ? [-0.2, Math.max(1.2, C.T * 1.05)] : [-1.2, 1.3];
        const v = K.view(w, h, [-1, C.T], yr, { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "τ" });
        clip(ctx, v);
        const prod = (u) => C.f(u) * C.g(t - u);
        ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0));
        for (let i = 0; i <= 300; i++) { const u = (t * i) / 300; ctx.lineTo(v.X(u), v.Y(prod(u))); }
        ctx.lineTo(v.X(t), v.Y(0)); ctx.closePath();
        ctx.fillStyle = "rgba(227,194,122,.35)"; ctx.fill();
        polyline(ctx, v, sample(C.f, 0, C.T), { color: CREAM, width: 1.8 });
        polyline(ctx, v, sample((u) => (u <= t ? C.g(t - u) : NaN), -1, t, 400), { color: "rgba(150,190,255,.9)", width: 1.8 });
        polyline(ctx, v, sample((u) => (u <= t ? prod(u) : NaN), 0, t, 400), { color: GOLD, width: 2.2 });
        ctx.restore();
        ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.5)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(v.X(t), v.t); ctx.lineTo(v.X(t), v.t + v.h); ctx.stroke(); ctx.restore();
        K.label(ctx, "white: f(τ) · blue: g(t − τ), flipped and slid to t · gold: product · shaded area = (f∗g)(t)", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      const area = t > 0 ? simpson((u) => C.f(u) * C.g(t - u), 0, t, 600) : 0;
      {
        const { ctx, w, h } = K.setup(cb);
        const v = K.view(w, h, [0, C.T], C.y, { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t" });
        clip(ctx, v);
        polyline(ctx, v, sample(C.h, 0, C.T), { color: FAINT, width: 1.4, dash: [4, 4] });
        polyline(ctx, v, sample(C.h, 0, t, 300), { color: GOLD, width: 2.6, glow: true });
        ctx.restore();
        K.dot(ctx, v.X(t), v.Y(area), 5.5);
        K.label(ctx, "(f∗g)(t), built up as t increases", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      $("#cvArea", root).textContent = fmt(area, 4);
      $("#cvExact", root).textContent = fmt(C.h(t), 4);
      tex($("#cvTex", root), `${C.tf} * ${C.tg} = ${C.th}`);
    }
    function play() {
      cancelAnimationFrame(raf);
      if (K.reduceMotion) { st.value = 100; K.fillSlider(st); draw(); return; }
      const t0 = performance.now();
      const step = (now) => { const u = Math.min(1, (now - t0) / 4000); st.value = Math.round(u * 100); K.fillSlider(st); draw(); if (u < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    K.segmented($("#cvPreset", root), (v) => { key = v; draw(); });
    st.addEventListener("input", () => { cancelAnimationFrame(raf); draw(); });
    $("#cvPlay", root).addEventListener("click", play);
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W4 · Initial and final value theorems
     ====================================================================== */
  K.widget($("#w-ivt"), (root) => {
    const ct = $("#ivtTime", root), cs = $("#ivtS", root);
    const P = {
      a: { F: (s) => (2 * s + 3) / (s * (s + 1) * (s + 3)), f: (t) => 1 - 0.5 * Math.exp(-t) - 0.5 * Math.exp(-3 * t), ok: true,
           tF: "F(s) = \\dfrac{2s+3}{s(s+1)(s+3)}", y: [-0.2, 1.3] },
      b: { F: (s) => 10 / (s * (s * s + 3 * s + 2)), f: (t) => 5 - 10 * Math.exp(-t) + 5 * Math.exp(-2 * t), ok: true,
           tF: "F(s) = \\dfrac{10}{s(s^2+3s+2)}", y: [-0.5, 6] },
      c: { F: (s) => (3 * s * s + 2) / (s * (s * s + 1)), f: (t) => 2 + Math.cos(t), ok: false,
           tF: "F(s) = \\dfrac{3s^2+2}{s(s^2+1)}", y: [-0.3, 3.5], why: "sF(s) has poles at ±i on the imaginary axis, so f(t) keeps oscillating and has no limit." },
      d: { F: (s) => 1 / (s - 0.5), f: (t) => Math.exp(0.5 * t), ok: false,
           tF: "F(s) = \\dfrac{1}{s - 0.5}", y: [-0.3, 6], why: "sF(s) has a pole at s = 0.5 in the right half-plane, so f(t) grows without bound." },
    };
    let key = "a";
    function draw() {
      const C = P[key];
      const sF = (s) => s * C.F(s);
      {
        const { ctx, w, h } = K.setup(ct);
        const v = K.view(w, h, [0, 10], C.y, { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t", yLabel: "f(t)" });
        clip(ctx, v);
        polyline(ctx, v, sample(C.f, 0, 10, 600), { color: GOLD, width: 2.4, glow: true });
        ctx.restore();
        K.dot(ctx, v.X(0), v.Y(C.f(0)), 5.5);
        K.label(ctx, `f(0⁺) = ${fmt(C.f(0), 3)}`, v.X(0) + 12, v.Y(C.f(0)) - 14, { font: "11px Inter" });
      }
      {
        const { ctx, w, h } = K.setup(cs);
        // log10(s) on the horizontal axis
        const v = K.view(w, h, [-2, 2], C.y, { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { yLabel: "sF(s)", stepX: 1 });
        ctx.save(); ctx.fillStyle = "rgba(169,163,148,.75)"; ctx.font = "10.5px 'JetBrains Mono'"; ctx.textAlign = "center";
        ctx.fillText("s → 0", v.X(-1.75), v.t + v.h + 18); ctx.fillText("s → ∞", v.X(1.75), v.t + v.h + 18); ctx.restore();
        clip(ctx, v);
        polyline(ctx, v, sample((x) => sF(10 ** x), -2, 2, 600), { color: CREAM, width: 2.2 });
        ctx.restore();
        K.label(ctx, "horizontal axis: log₁₀ s", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      const inf = sF(1e7), zero = sF(1e-7);
      $("#ivtInf", root).textContent = fmt(inf, 4);
      $("#ivtZero", root).textContent = C.ok ? fmt(zero, 4) : fmt(zero, 4) + " (meaningless)";
      $("#ivtF0", root).textContent = fmt(C.f(0), 4);
      $("#ivtFinf", root).textContent = C.ok ? fmt(C.f(60), 4) : "no limit";
      const vd = $("#ivtVerdict", root);
      vd.textContent = C.ok ? "Both theorems apply: all poles of sF(s) lie in the left half-plane, so the limits agree." : "Final value theorem does NOT apply: " + C.why;
      vd.classList.toggle("is-warn", !C.ok);
      tex($("#ivtTex", root), C.tF);
    }
    K.segmented($("#ivtPreset", root), (v) => { key = v; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W5 · Transfer function, poles and step response
     ====================================================================== */
  K.widget($("#w-tf"), (root) => {
    const cp = $("#tfPlane", root), ct = $("#tfTime", root);
    const sz = $("#tfZ", root), sw = $("#tfW", root);
    let input = "step";
    function draw() {
      const z = +sz.value, w = +sw.value;
      $("#tfZOut", root).textContent = fmt(z, 2);
      $("#tfWOut", root).textContent = fmt(w, 2);
      const disc = z * z - 1;
      const poles = disc >= 0 ? [[-z * w + w * Math.sqrt(disc), 0], [-z * w - w * Math.sqrt(disc), 0]] : [[-z * w, w * Math.sqrt(-disc)], [-z * w, -w * Math.sqrt(-disc)]];
      {
        const { ctx, w: W, h } = K.setup(cp);
        const v = K.view(W, h, [-8, 2], [-5, 5], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
        ctx.fillStyle = "rgba(227,194,122,.06)"; ctx.fillRect(v.l, v.t, v.X(0) - v.l, v.h);
        K.axes(ctx, v, { xLabel: "Re s", yLabel: "Im s" });
        poles.forEach(([x, y]) => { const X = v.X(clamp(x, -7.9, 1.9)), Y = v.Y(clamp(y, -4.9, 4.9)); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 7, Y - 7); ctx.lineTo(X + 7, Y + 7); ctx.moveTo(X + 7, Y - 7); ctx.lineTo(X - 7, Y + 7); ctx.stroke(); ctx.restore(); });
        K.label(ctx, "poles of G(s)", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      const T = 12;
      const u = input === "step" ? () => 1 : input === "sine" ? (t) => Math.sin(t) : () => 0;
      const y0v = input === "impulse" ? w * w : 0;   // impulse response = solution with y'(0⁺) = ω²
      const pts = rk4((t, y, yp) => w * w * u(t) - 2 * z * w * yp - w * w * y, 0, y0v, T, 2400);
      {
        const { ctx, w: W, h } = K.setup(ct);
        let ym = 1.2; pts.forEach(([, y]) => (ym = Math.max(ym, Math.abs(y))));
        ym = Math.min(ym, 6);
        const v = K.view(W, h, [0, T], [input === "step" ? -0.2 : -ym * 1.1, ym * 1.1], { pad: { l: 36, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t", yLabel: "y(t)" });
        clip(ctx, v);
        if (input === "step") { ctx.save(); ctx.strokeStyle = FAINT; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(v.l, v.Y(1)); ctx.lineTo(v.l + v.w, v.Y(1)); ctx.stroke(); ctx.restore(); }
        if (input === "sine") polyline(ctx, v, sample((t) => Math.sin(t), 0, T), { color: "rgba(150,190,255,.6)", width: 1.2 });
        polyline(ctx, v, pts, { color: GOLD, width: 2.4, glow: true });
        ctx.restore();
        K.label(ctx, input === "step" ? "response to a unit step (dashed: final value G(0) = 1)" : input === "impulse" ? "impulse response g(t) = L⁻¹{G(s)}" : "response to sin t (blue: the input)", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      // overshoot for the step response
      let peak = 0; pts.forEach(([, y]) => (peak = Math.max(peak, y)));
      $("#tfPoles", root).textContent = poles.map(([x, y]) => (Math.abs(y) < 1e-9 ? fmt(x, 2) : `${fmt(x, 2)} ${y > 0 ? "+" : "−"} ${fmt(Math.abs(y), 2)}i`)).join(",  ");
      $("#tfOver", root).textContent = input === "step" ? (peak > 1.001 ? fmt((peak - 1) * 100, 1) + " %" : "none") : "—";
      $("#tfKind", root).textContent = z === 0 ? "Undamped: poles on the imaginary axis" : z < 1 ? "Underdamped: complex poles, oscillatory response" : Math.abs(z - 1) < 0.005 ? "Critically damped: double real pole" : "Overdamped: two real poles, no oscillation";
      tex($("#tfTex", root), `G(s) = \\dfrac{${num(w * w)}}{s^2 + ${num(2 * z * w)}s + ${num(w * w)}}`);
    }
    K.segmented($("#tfInput", root), (v) => { input = v; draw(); });
    [sz, sw].forEach((s) => s.addEventListener("input", draw));
    draw();
    return { redraw: draw };
  });
})();

/* ==========================================================================
   MAT1002 Module 2: new live graphs
   W6 building functions from unit steps (Session 3) ·
   W7 transforms of periodic functions (Session 4) ·
   W8 switched and impulsive inputs (Session 8)
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.25)", BLUE = "rgba(150,190,255,0.85)";
  const katexIn = (el, s) => { if (!el) return; if (window.katex) katex.render(s, el, { throwOnError: false }); else el.textContent = s; };
  const n2 = (v, d = 2) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d); };
  const u = (t) => (t >= 0 ? 1 : 0);
  // plot a function that may jump: break the line where it changes by more than "gap"
  function jumpy(ctx, v, f, color, width, gap) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    const N = Math.max(200, Math.round(v.w * 2)); let prev = null;
    for (let k = 0; k <= N; k++) {
      const t = v.x0 + ((v.x1 - v.x0) * k) / N, y = f(t);
      if (!isFinite(y)) { prev = null; continue; }
      if (prev === null || Math.abs(y - prev) > gap) ctx.moveTo(v.X(t), v.Y(y)); else ctx.lineTo(v.X(t), v.Y(y));
      prev = y;
    }
    ctx.stroke(); ctx.restore();
  }
  // ∫_a^b g by Simpson's rule
  function simpson(g, a, b, n = 800) {
    if (b <= a) return 0;
    const h = (b - a) / n; let sum = g(a) + g(b);
    for (let i = 1; i < n; i++) sum += g(a + i * h) * (i % 2 ? 4 : 2);
    return (sum * h) / 3;
  }

  /* ---------------- W6 · unit steps ---------------- */
  K.widget($("#w-step"), (root) => {
    const cv = $("canvas", root);
    const sa = $("#stA", root), sb = $("#stB", root);
    const P = {
      pulse: { parts: (a, b) => [[(t) => u(t - a), "u(t-" + n2(a) + ")"], [(t) => -u(t - b), "-\\,u(t-" + n2(b) + ")"]],
               F: (a, b) => `F(s) = \\dfrac{e^{-${n2(a)}s} - e^{-${n2(b)}s}}{s}`, two: true, yr: [-1.3, 1.6],
               note: "A pulse of height 1 from t = a to t = b: switch on at a, switch off at b." },
      ramp:  { parts: (a) => [[(t) => (t - a) * u(t - a), "(t-" + n2(a) + ")\\,u(t-" + n2(a) + ")"]],
               F: (a) => `F(s) = \\dfrac{e^{-${n2(a)}s}}{s^2}`, two: false, yr: [-0.5, 3.5],
               note: "Second shifting: delaying t by a multiplies the transform 1/s² by e^{−as}." },
      three: { parts: () => [[() => 1, "1"], [(t) => (t - 1) * u(t - 1), "(t-1)\\,u(t-1)"], [(t) => -t * u(t - 2), "-\\,t\\,u(t-2)"]],
               F: () => "F(s) = \\dfrac1s + \\dfrac{e^{-s}}{s^2} - e^{-2s}\\Big(\\dfrac1{s^2} + \\dfrac2s\\Big)", two: false, fixed: true, yr: [-2.5, 2.6],
               note: "Ex. 3.3: f = 1 on (0, 1), t on (1, 2), 0 after 2. Each step term switches a piece on or off; for the last one write t = (t − 2) + 2." },
      sinStep: { parts: (a) => [[(t) => Math.sin(t) * u(t - a), "\\sin t\\;u(t-" + n2(a) + ")"]],
               F: (a) => `F(s) = e^{-${n2(a)}s}\\,\\mathcal{L}\\{\\sin(t+${n2(a)})\\}`, two: false, yr: [-1.4, 1.6],
               note: "Ex. 3.4: when the function is not already shifted, use e^{−as} L{g(t + a)}. For a = π/2 this gives e^{−πs/2} s/(s² + 1)." },
    };
    let key = "three";
    const COLORS = ["rgba(150,190,255,0.75)", "rgba(255,170,150,0.75)", "rgba(180,230,170,0.75)"];
    function draw() {
      const C = P[key];
      let a = +sa.value, b = Math.max(a + 0.1, +sb.value);
      $("#stAOut", root).textContent = fmt(a, 2); $("#stBOut", root).textContent = fmt(b, 2);
      $("#stARow", root).hidden = !!C.fixed; $("#stBRow", root).hidden = !C.two;
      const parts = C.parts(a, b);
      const f = (t) => parts.reduce((acc, [g]) => acc + g(t), 0);
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [-0.3, 5], C.yr, { pad: { l: 36, r: 12, t: 18, b: 28 } });
      K.axes(ctx, v, { xLabel: "t" });
      ctx.save(); K.clipTo(ctx, v);
      if (parts.length > 1) parts.forEach(([g], i) => jumpy(ctx, v, (t) => (t < 0 ? NaN : g(t)), COLORS[i % 3], 1.4, 0.3));
      jumpy(ctx, v, (t) => (t < 0 ? 0 : f(t)), GOLD, 2.8, 0.3);
      ctx.restore();
      katexIn($("#stF", root), "f(t) = " + parts.map(([, s], i) => (i && !s.startsWith("-") ? "+ " : "") + s).join(" "));
      katexIn($("#stL", root), C.F(a, b));
      $("#stNote", root).textContent = C.note;
      $("#stLegend", root).hidden = parts.length < 2;
    }
    [sa, sb].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#stPreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W7 · periodic functions ---------------- */
  K.widget($("#w-periodic"), (root) => {
    const cv = $("canvas", root);
    const ss = $("#peS", root);
    const P = {
      tri: { p: 2, g: (t) => (t < 1 ? t : 2 - t), F: (s) => Math.tanh(s / 2) / (s * s), tex: "F(s) = \\dfrac{1}{s^2}\\tanh\\dfrac s2", lab: "Ex. 4.2: f = t on (0, 1), 2 − t on (1, 2), period 2", yr: [-0.3, 1.4] },
      sq:  { p: 4, g: (t) => (t < 2 ? 3 : 0), F: (s) => 3 / (s * (1 + Math.exp(-2 * s))), tex: "F(s) = \\dfrac{3}{s\\,(1 + e^{-2s})}", lab: "Practice 4.3: f = 3 on (0, 2), 0 on (2, 4), period 4", yr: [-0.5, 3.8] },
      saw: { p: 1, g: (t) => t, F: (s) => 1 / (s * s) - Math.exp(-s) / (s * (1 - Math.exp(-s))), tex: "F(s) = \\dfrac{1}{s^2} - \\dfrac{e^{-s}}{s\\,(1 - e^{-s})}", lab: "Practice 4.4: f = t on (0, 1), period 1", yr: [-0.3, 1.4] },
      rect: { p: Math.PI / 2, g: (t) => Math.abs(Math.sin(2 * t)), F: (s) => (2 / (s * s + 4)) / Math.tanh((Math.PI * s) / 4), tex: "F(s) = \\dfrac{2}{s^2+4}\\coth\\dfrac{\\pi s}{4}", lab: "Practice 4.5: f = |sin 2t|, period π/2", yr: [-0.3, 1.4] },
    };
    let key = "tri";
    function draw() {
      const C = P[key], s = +ss.value;
      $("#peSOut", root).textContent = fmt(s, 2);
      const f = (t) => C.g(((t % C.p) + C.p) % C.p);
      const { ctx, w, h } = K.setup(cv);
      const T = Math.max(6, 3 * C.p);
      const v = K.view(w, h, [-0.2, T], C.yr, { pad: { l: 36, r: 12, t: 18, b: 28 } });
      K.axes(ctx, v, { xLabel: "t" });
      ctx.save(); K.clipTo(ctx, v);
      // shade the first period
      ctx.fillStyle = "rgba(227,194,122,0.14)"; ctx.fillRect(v.X(0), v.t, v.X(C.p) - v.X(0), v.h);
      // f(t) e^{-st}
      ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0));
      for (let i = 0; i <= 400; i++) { const t = (T * i) / 400; ctx.lineTo(v.X(t), v.Y(f(t) * Math.exp(-s * t))); }
      ctx.lineTo(v.X(T), v.Y(0)); ctx.closePath(); ctx.fillStyle = "rgba(150,190,255,0.18)"; ctx.fill();
      jumpy(ctx, v, (t) => (t < 0 ? NaN : f(t) * Math.exp(-s * t)), BLUE, 1.6, 0.5);
      jumpy(ctx, v, (t) => (t < 0 ? NaN : f(t)), GOLD, 2.6, 0.5);
      ctx.restore();
      K.label(ctx, "one period", v.X(C.p / 2), v.t + 12, { font: "11px Inter", bg: false, color: "#a9a394", align: "center" });
      const one = simpson((t) => C.g(t) * Math.exp(-s * t), 0, C.p, 1000);
      const viaFormula = one / (1 - Math.exp(-s * C.p));
      const numeric = simpson((t) => f(t) * Math.exp(-s * t), 0, C.p * Math.ceil(40 / (s * C.p) + 1), 20000);
      $("#peOne", root).textContent = fmt(one, 5);
      $("#peFormula", root).textContent = fmt(viaFormula, 5);
      $("#peClosed", root).textContent = fmt(C.F(s), 5);
      $("#peNum", root).textContent = fmt(numeric, 5);
      $("#peLab", root).textContent = C.lab;
      katexIn($("#peTex", root), C.tex);
    }
    ss.addEventListener("input", draw);
    K.segmented($("#pePreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W8 · switched and impulsive inputs ---------------- */
  K.widget($("#w-switch"), (root) => {
    const cy = $("#swY", root), ci = $("#swIn", root);
    const sa = $("#swA", root), sc = $("#swC", root);
    const P = {
      blow:  { k: 1, c: 0, y0: 1, v0: 0, kind: "impulse", F: 1, a: 2 * Math.PI, T: 20, eq: (c, a) => `y'' ${c ? "+ " + n2(c) + "y' " : ""}+ y = \\delta(t - ${n2(a)}),\\quad y(0)=1,\\ y'(0)=0`,
               note: "Ex. 8.2: the blow at t = 2π makes the velocity jump by 1 while y stays continuous; the amplitude grows from 1 to √2. Move the time of the blow and watch the amplitude change." },
      off:   { k: 4, c: 0, y0: 0, v0: 0, kind: "pulse", F: 8, a: 0, b: Math.PI, T: 10, eq: (c, a, b) => `y'' ${c ? "+ " + n2(c) + "y' " : ""}+ 4y = 8\\,[\\,${a ? "u(t-" + n2(a) + ")" : "1"} - u(t-${n2(b)})\\,]`,
               note: "Ex. 8.4: a force 8 acting for 0 < t < π. Switched off exactly at π, the mass is at rest at equilibrium and stays there. Try another switch-off time." },
      step:  { k: 2, c: 3, y0: 0, v0: 0, kind: "step", F: 1, a: 1, T: 10, eq: (c, a) => `y'' + ${n2(c)}y' + 2y = u(t-${n2(a)})`,
               note: "A unit step switched on at t = a (Assignment Q3 type): nothing happens before a; afterwards y rises to the new equilibrium 1/2." },
      hammer: { k: 2, c: 3, y0: 0, v0: 0, kind: "impulse", F: 1, a: 0, T: 10, eq: (c, a) => `y'' + ${n2(c)}y' + 2y = \\delta(t-${n2(a)})`,
               note: "Practice 8.2: an impulse at t = 0 gives the impulse response y = e^{−t} − e^{−2t} (with c = 3)." },
    };
    let key = "blow";
    function setPreset() {
      const C = P[key];
      sa.max = key === "blow" ? 12 : 6; sa.value = key === "off" ? C.b : C.a; sc.value = C.c;
      $("#swALab", root).textContent = key === "off" ? "switch-off time b" : key === "step" ? "switch-on time a" : "time of the blow a";
      [sa, sc].forEach(K.fillSlider);
    }
    function input(C, a, t) {
      if (C.kind === "step") return C.F * u(t - a);
      if (C.kind === "pulse") return C.F * (u(t - C.a) - u(t - a));
      return 0;
    }
    function simulate(C, a, c) {
      const dt = C.T / 4000, ys = [], vs = [];
      let y = C.y0, vv = C.v0, kicked = false;
      const acc = (t, y, vv) => input(C, a, t) - c * vv - C.k * y;
      for (let i = 0; i <= 4000; i++) {
        const t = i * dt;
        if (C.kind === "impulse" && !kicked && t >= a - 1e-12) { vv += C.F; kicked = true; }
        ys.push(y); vs.push(vv);
        const k1y = vv, k1v = acc(t, y, vv);
        const k2y = vv + 0.5 * dt * k1v, k2v = acc(t + dt / 2, y + 0.5 * dt * k1y, vv + 0.5 * dt * k1v);
        const k3y = vv + 0.5 * dt * k2v, k3v = acc(t + dt / 2, y + 0.5 * dt * k2y, vv + 0.5 * dt * k2v);
        const k4y = vv + dt * k3v, k4v = acc(t + dt, y + dt * k3y, vv + dt * k3v);
        y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y); vv += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      }
      return { ys, vs, dt };
    }
    function draw() {
      const C = P[key], a = +sa.value, c = +sc.value;
      $("#swAOut", root).textContent = fmt(a, 2); $("#swCOut", root).textContent = fmt(c, 2);
      const S = simulate(C, a, c);
      const ymax = Math.max(0.6, ...S.ys.map(Math.abs)) * 1.15;
      {
        const { ctx, w, h } = K.setup(cy);
        const v = K.view(w, h, [0, C.T], [-ymax, ymax], { pad: { l: 40, r: 12, t: 16, b: 24 } });
        K.axes(ctx, v, { xLabel: "t", yLabel: "y" });
        ctx.save(); K.clipTo(ctx, v);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.shadowColor = "rgba(243,215,145,0.5)"; ctx.shadowBlur = 8; ctx.beginPath();
        S.ys.forEach((y, i) => { const X = v.X(i * S.dt), Y = v.Y(y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.stroke(); ctx.restore();
      }
      {
        const { ctx, w, h } = K.setup(ci);
        const top = C.kind === "impulse" ? 1.3 : Math.max(1.2, C.F * 1.25);
        const v = K.view(w, h, [0, C.T], [-0.15 * top, top], { pad: { l: 40, r: 12, t: 12, b: 22 } });
        K.axes(ctx, v, { xLabel: "t", stepY: top > 4 ? 4 : 1 });
        if (C.kind === "impulse") K.arrow(ctx, v.X(a), v.Y(0), v.X(a), v.Y(1.15), BLUE, 2.4, 9);
        else jumpy(ctx, v, (t) => input(C, a, t), BLUE, 2.2, 0.3);
        K.label(ctx, C.kind === "impulse" ? "input: impulse δ(t − a)" : "input r(t)", v.l + 6, v.t + 8, { font: "11px Inter", bg: false, color: "#a9a394" });
      }
      // amplitude after the input has acted (undamped presets)
      const iA = Math.min(S.ys.length - 1, Math.round(((C.kind === "pulse" ? a : a) + 0.01) / S.dt));
      const after = S.ys.slice(iA);
      const amp = after.length ? Math.max(...after.map(Math.abs)) : NaN;
      $("#swAmp", root).textContent = fmt(amp, 3);
      $("#swEnd", root).textContent = fmt(S.ys[S.ys.length - 1], 3);
      katexIn($("#swEq", root), C.eq(c, C.kind === "pulse" ? C.a : a, a));
      $("#swNote", root).textContent = C.note;
    }
    [sa, sc].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#swPreset", root), (val) => { key = val; setPreset(); draw(); });
    setPreset(); draw();
    return { redraw: draw };
  });
})();
