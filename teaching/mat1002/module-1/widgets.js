/* ==========================================================================
   MAT1002 Module 1: live graphs (W1–W5 shared with MAT1023 Module 4)
   W1 initial values fix the solution · W2 characteristic roots ·
   W3 undetermined coefficients · W4 Cauchy–Euler and x = e^t ·
   W5 forced oscillations and resonance (mass–spring / LCR)
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.28)";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // tidy generated formulas: 1x -> x, x^{1} -> x, drop x^{0}, "+ -" -> "-"
  const tidy = (s) => s
    .replace(/(?:x\^\{0\}|e\^\{0x\})\\big\(/g, "\\big(")   // x^0(…) or e^{0x}(…) → (…)
    .replace(/(?:\\,|\s)?(?:x\^\{0\}|e\^\{0x\})/g, "")       // drop remaining x^0, e^{0x}
    .replace(/x\^\{1\}/g, "x")
    .replace(/(^|[^0-9.])1x/g, "$1x")
    .replace(/(^|[^0-9.])1\\ln/g, "$1\\ln")
    .replace(/\+ -/g, "-");
  const tex = (el, s) => {
    if (!el) return;
    s = tidy(s);
    if (window.katex) katex.render(s, el, { throwOnError: false });
    else el.textContent = s;
  };
  const num = (v, d = 2) => {
    if (Math.abs(v) < 5e-10) return "0";
    const r = Math.round(v * 10 ** d) / 10 ** d;
    return String(r);
  };
  // "+ 3" / "- 3" pieces for KaTeX strings
  const sg = (v, d = 2) => (v < 0 ? "-" : "+") + " " + num(Math.abs(v), d);

  /** Solution of y'' + a y' + b y = 0 with y(0) = y0, y'(0) = v0. */
  function homSolution(a, b, y0, v0) {
    const disc = a * a - 4 * b;
    if (Math.abs(disc) < 1e-9) {
      const r = -a / 2;
      return { kind: "double", r, f: (t) => (y0 + (v0 - r * y0) * t) * Math.exp(r * t), c: [y0, v0 - r * y0] };
    }
    if (disc > 0) {
      const s = Math.sqrt(disc), r1 = (-a + s) / 2, r2 = (-a - s) / 2;
      const c1 = (v0 - r2 * y0) / (r1 - r2), c2 = y0 - c1;
      return { kind: "real", r1, r2, f: (t) => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t), c: [c1, c2] };
    }
    const al = -a / 2, be = Math.sqrt(-disc) / 2;
    const A = y0, B = (v0 - al * y0) / be;
    return { kind: "complex", al, be, f: (t) => Math.exp(al * t) * (A * Math.cos(be * t) + B * Math.sin(be * t)), c: [A, B] };
  }

  /** RK4 for y'' = g(t, y, y') from t0 to t1; returns sampled [t, y]. */
  function rk4(g, y0, v0, t0, t1, n = 600) {
    const h = (t1 - t0) / n, out = [[t0, y0]];
    let t = t0, y = y0, v = v0;
    for (let i = 0; i < n; i++) {
      const k1y = v, k1v = g(t, y, v);
      const k2y = v + (h / 2) * k1v, k2v = g(t + h / 2, y + (h / 2) * k1y, v + (h / 2) * k1v);
      const k3y = v + (h / 2) * k2v, k3v = g(t + h / 2, y + (h / 2) * k2y, v + (h / 2) * k2v);
      const k4y = v + h * k3v, k4v = g(t + h, y + h * k3y, v + h * k3v);
      y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      t += h;
      out.push([t, y]);
    }
    return out;
  }
  function polyline(ctx, v, pts, opt = {}) {
    ctx.save();
    ctx.strokeStyle = opt.color || GOLD; ctx.lineWidth = opt.width || 2;
    if (opt.dash) ctx.setLineDash(opt.dash);
    if (opt.glow) { ctx.shadowColor = "rgba(243,215,145,.5)"; ctx.shadowBlur = 8; }
    ctx.beginPath();
    let pen = false;
    pts.forEach(([x, y]) => {
      if (!isFinite(y) || Math.abs(y) > 1e6) { pen = false; return; }
      const Y = clamp(v.Y(y), v.t - 40, v.t + v.h + 40);
      pen ? ctx.lineTo(v.X(x), Y) : ctx.moveTo(v.X(x), Y);
      pen = true;
    });
    ctx.stroke(); ctx.restore();
  }
  function clip(ctx, v) { ctx.save(); ctx.beginPath(); ctx.rect(v.l, v.t, v.w, v.h); ctx.clip(); }

  /* ======================================================================
     W1 · Two initial conditions pick one solution
     ====================================================================== */
  K.widget($("#w-ivp"), (root) => {
    const c = $("#ivpCanvas", root);
    const EQ = {
      grow: { a: 0, b: -4, t: "y'' - 4y = 0", basis: "e^{2x},\\ e^{-2x}" },
      osc: { a: 0, b: 4, t: "y'' + 4y = 0", basis: "\\cos 2x,\\ \\sin 2x" },
      damp: { a: 1, b: 4, t: "y'' + y' + 4y = 0", basis: "e^{-x/2}\\cos\\tfrac{\\sqrt{15}}{2}x,\\ e^{-x/2}\\sin\\tfrac{\\sqrt{15}}{2}x" },
      crit: { a: 2, b: 1, t: "y'' + 2y' + y = 0", basis: "e^{-x},\\ x\\,e^{-x}" },
    };
    let key = "osc", y0 = 1, v0 = 1.5, v;
    const T = 6;

    function draw() {
      const E = EQ[key];
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-0.3, T], [-3, 3], { pad: { l: 36, r: 14, t: 30, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      clip(ctx, v);
      // the two-parameter family: other initial conditions, faint
      for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        const s = homSolution(E.a, E.b, i * 0.8, j * 1.6);
        polyline(ctx, v, Array.from({ length: 241 }, (_, k) => { const t = (T * k) / 240; return [t, s.f(t)]; }), { color: FAINT, width: 1 });
      }
      const S = homSolution(E.a, E.b, y0, v0);
      polyline(ctx, v, Array.from({ length: 481 }, (_, k) => { const t = (T * k) / 480; return [t, S.f(t)]; }), { color: GOLD, width: 2.6, glow: true });
      ctx.restore();
      // initial point and slope handle
      const X0 = v.X(0), Y0 = v.Y(y0), L = 56, ang = Math.atan(v0 * (v.h / 6) / (v.w / (T + 0.3)));
      const hx = X0 + L * Math.cos(ang), hy = Y0 - L * Math.sin(ang);
      ctx.save(); ctx.strokeStyle = "rgba(244,236,219,.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X0 - L * Math.cos(ang) * 0.5, Y0 + L * Math.sin(ang) * 0.5); ctx.lineTo(hx, hy); ctx.stroke(); ctx.restore();
      K.dot(ctx, hx, hy, 5, "#f4ecdb");
      K.dot(ctx, X0, Y0, 6.5);
      K.label(ctx, "drag: value", X0 + 10, Y0 + 18, { font: "11px Inter", color: "#a9a394" });
      K.label(ctx, "drag: slope", hx + 10, hy - 10, { font: "11px Inter", color: "#a9a394" });

      $("#ivY0", root).textContent = fmt(y0, 2);
      $("#ivV0", root).textContent = fmt(v0, 2);
      $("#ivC", root).textContent = `${fmt(S.c[0], 3)}, ${fmt(S.c[1], 3)}`;
      tex($("#ivEq", root), E.t);
      tex($("#ivBasis", root), "\\text{basis: } " + E.basis);
    }
    K.drag(c, () => {
      const X0 = v.X(0), Y0 = v.Y(y0), L = 56, ang = Math.atan(v0 * (v.h / 6) / (v.w / (T + 0.3)));
      return [{ id: "s", x: X0 + L * Math.cos(ang), y: Y0 - L * Math.sin(ang), r: 18 }, { id: "p", x: X0, y: Y0, r: 22 }];
    }, (id, px, py) => {
      if (id === "p") y0 = clamp(v.iy(py), -2.8, 2.8);
      else {
        const dx = Math.max(8, px - v.X(0)), dy = v.Y(y0) - py;
        v0 = clamp((dy / dx) * ((v.w / (T + 0.3)) / (v.h / 6)), -6, 6);
      }
      draw();
    });
    K.segmented($("#ivPreset", root), (val) => { key = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W2 · Characteristic roots decide the shape
     ====================================================================== */
  K.widget($("#w-roots"), (root) => {
    const cr = $("#rootsPlane", root), cy = $("#rootsSol", root);
    const sa = $("#rtA", root), sb = $("#rtB", root);

    function draw() {
      const a = +sa.value, b = +sb.value;
      $("#rtAOut", root).textContent = fmt(a, 2);
      $("#rtBOut", root).textContent = fmt(b, 2);
      const disc = a * a - 4 * b;
      const S = homSolution(a, b, 1, 0);
      // roots in the complex plane
      {
        const { ctx, w, h } = K.setup(cr);
        const v = K.view(w, h, [-5, 5], [-5, 5], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
        ctx.fillStyle = "rgba(227,194,122,.06)"; ctx.fillRect(v.l, v.t, v.X(0) - v.l, v.h);
        K.axes(ctx, v, { xLabel: "Re λ", yLabel: "Im λ" });
        K.label(ctx, "decaying", v.l + 6, v.t + 14, { font: "11px Inter", color: "#a9a394", bg: false });
        K.label(ctx, "growing", v.l + v.w - 6, v.t + 14, { font: "11px Inter", color: "#a9a394", bg: false, align: "right" });
        const roots = S.kind === "real" ? [[S.r1, 0], [S.r2, 0]] : S.kind === "double" ? [[S.r, 0]] : [[S.al, S.be], [S.al, -S.be]];
        roots.forEach(([re, im]) => {
          const X = v.X(clamp(re, -4.9, 4.9)), Y = v.Y(clamp(im, -4.9, 4.9));
          ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(X - 7, Y - 7); ctx.lineTo(X + 7, Y + 7); ctx.moveTo(X + 7, Y - 7); ctx.lineTo(X - 7, Y + 7); ctx.stroke(); ctx.restore();
        });
        if (S.kind === "double") K.label(ctx, "double root", v.X(clamp(S.r, -4.9, 4.9)), v.Y(0) - 18, { align: "center", font: "11px Inter" });
      }
      // y(t) with y(0) = 1, y'(0) = 0
      {
        const { ctx, w, h } = K.setup(cy);
        const v = K.view(w, h, [0, 8], [-2.2, 2.2], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
        clip(ctx, v);
        if (S.kind === "complex") {
          polyline(ctx, v, Array.from({ length: 241 }, (_, k) => { const t = (8 * k) / 240; return [t, Math.hypot(S.c[0], S.c[1]) * Math.exp(S.al * t)]; }), { color: FAINT, width: 1, dash: [4, 4] });
          polyline(ctx, v, Array.from({ length: 241 }, (_, k) => { const t = (8 * k) / 240; return [t, -Math.hypot(S.c[0], S.c[1]) * Math.exp(S.al * t)]; }), { color: FAINT, width: 1, dash: [4, 4] });
        }
        polyline(ctx, v, Array.from({ length: 481 }, (_, k) => { const t = (8 * k) / 480; return [t, S.f(t)]; }), { color: GOLD, width: 2.6, glow: true });
        ctx.restore();
        K.label(ctx, "y(0) = 1, y'(0) = 0", v.l + 6, v.t - 12, { font: "11.5px Inter", color: "#a9a394", bg: false });
      }
      let kind, gen;
      if (S.kind === "real") { kind = "Two distinct real roots"; gen = `y = c_1 e^{${num(S.r1)}x} + c_2 e^{${num(S.r2)}x}`; }
      else if (S.kind === "double") { kind = "Real double root"; gen = `y = (c_1 + c_2 x)\\,e^{${num(S.r)}x}`; }
      else { kind = "Complex conjugate roots"; gen = `y = e^{${num(S.al)}x}\\big(A\\cos ${num(S.be)}x + B\\sin ${num(S.be)}x\\big)`; }
      $("#rtKind", root).textContent = kind;
      $("#rtDisc", root).textContent = fmt(disc, 2);
      tex($("#rtChar", root), `\\lambda^2 ${sg(a)}\\lambda ${sg(b)} = 0`);
      tex($("#rtGen", root), gen);
    }
    [sa, sb].forEach((s) => s.addEventListener("input", draw));
    root.querySelectorAll("[data-ab]").forEach((btn) => btn.addEventListener("click", () => {
      const [a, b] = btn.dataset.ab.split(",").map(Number);
      sa.value = a; sb.value = b; K.fillSlider(sa); K.fillSlider(sb); draw();
    }));
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W3 · Undetermined coefficients: trial form, modification rule,
          and every solution settling onto y_p
     ====================================================================== */
  K.widget($("#w-undet"), (root) => {
    const c = $("#udCanvas", root);
    const LHS = {
      stable: { a: 5, b: 6, t: "y'' + 5y' + 6y", roots: "\\lambda = -2,\\ -3" },
      spring: { a: 0, b: 4, t: "y'' + 4y", roots: "\\lambda = \\pm 2i" },
      mixed: { a: -1, b: -2, t: "y'' - y' - 2y", roots: "\\lambda = 2,\\ -1" },
    };
    let lk = "stable", rk = "exp";
    const sk = $("#udK", root), sw = $("#udW", root);

    function particular(a, b) {
      const k = +sk.value, w = +sw.value;
      if (rk === "exp") {
        const P = k * k + a * k + b, P1 = 2 * k + a;
        if (Math.abs(P) > 1e-6) return { f: (x) => Math.exp(k * x) / P, trial: `A\\,e^{${num(k)}x}`, mod: 0, yp: `\\dfrac{e^{${num(k)}x}}{${num(P, 3)}}`, r: `e^{${num(k)}x}` };
        if (Math.abs(P1) > 1e-6) return { f: (x) => (x * Math.exp(k * x)) / P1, trial: `A\\,x\\,e^{${num(k)}x}`, mod: 1, yp: `\\dfrac{x\\,e^{${num(k)}x}}{${num(P1, 3)}}`, r: `e^{${num(k)}x}` };
        return { f: (x) => (x * x * Math.exp(k * x)) / 2, trial: `A\\,x^2 e^{${num(k)}x}`, mod: 2, yp: `\\tfrac12 x^2 e^{${num(k)}x}`, r: `e^{${num(k)}x}` };
      }
      if (rk === "cos") {
        const re = b - w * w, im = a * w, D = re * re + im * im;
        if (D > 1e-8) {
          const A = re / D, B = im / D;
          return { f: (x) => A * Math.cos(w * x) + B * Math.sin(w * x), trial: `A\\cos ${num(w)}x + B\\sin ${num(w)}x`, mod: 0, yp: `${num(A, 3)}\\cos ${num(w)}x ${sg(B, 3)}\\sin ${num(w)}x`, r: `\\cos ${num(w)}x` };
        }
        return { f: (x) => (x * Math.sin(w * x)) / (2 * w), trial: `x\\,(A\\cos ${num(w)}x + B\\sin ${num(w)}x)`, mod: 1, yp: `\\dfrac{x\\sin ${num(w)}x}{${num(2 * w, 3)}}`, r: `\\cos ${num(w)}x` };
      }
      // r = x^2
      const A = 1 / b, B = (-2 * a) / (b * b), C = (-2 * A - a * B) / b;
      return { f: (x) => A * x * x + B * x + C, trial: "A x^2 + B x + C", mod: 0, yp: `${num(A, 3)}x^2 ${sg(B, 3)}x ${sg(C, 3)}`, r: "x^2" };
    }

    function draw() {
      const L = LHS[lk];
      $("#udKOut", root).textContent = fmt(+sk.value, 2);
      $("#udWOut", root).textContent = fmt(+sw.value, 2);
      $("#udKRow", root).hidden = rk !== "exp";
      $("#udWRow", root).hidden = rk !== "cos";
      const P = particular(L.a, L.b);
      const k = +sk.value, w = +sw.value;
      const rhs = rk === "exp" ? (x) => Math.exp(k * x) : rk === "cos" ? (x) => Math.cos(w * x) : (x) => x * x;
      const { ctx, w: W, h } = K.setup(c);
      const X1 = L.a > 0 && L.b > 0 ? 8 : 3;   // unstable equations: shorter window so growth stays visible
      const v = K.view(W, h, [0, X1], [-3, 3], { pad: { l: 36, r: 14, t: 30, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      clip(ctx, v);
      // several full solutions y = y_p + y_h from different starts
      [[-1.5, 0], [1.5, 0], [0, 2], [0, -2], [0.8, 1]].forEach(([y0, v0]) => {
        const pts = rk4((t, y, yp) => rhs(t) - L.a * yp - L.b * y, y0, v0, 0, X1, 800);
        polyline(ctx, v, pts, { color: "rgba(244,236,219,.42)", width: 1.2 });
      });
      polyline(ctx, v, Array.from({ length: 481 }, (_, i) => { const x = (X1 * i) / 480; return [x, P.f(x)]; }), { color: GOLD, width: 2.8, glow: true });
      ctx.restore();
      K.label(ctx, "gold: the particular solution y_p   ·   white: y_p + y_h from other starts", v.l + 6, v.t - 12, { font: "11.5px Inter", color: "#a9a394", bg: false });

      tex($("#udEq", root), `${L.t} = ${P.r}`);
      tex($("#udRoots", root), L.roots);
      tex($("#udTrial", root), "y_p = " + P.trial);
      tex($("#udYp", root), "y_p = " + P.yp);
      const note = $("#udNote", root);
      note.textContent = P.mod === 0
        ? "Basic rule: the trial form is not a solution of the homogeneous equation, so it works as it is."
        : P.mod === 1
          ? "Modification rule: the basic trial form solves the homogeneous equation, so multiply it by x."
          : "Modification rule (double root): multiply the basic trial form by x².";
      note.classList.toggle("is-warn", P.mod > 0);
      const stable = L.a > 0 && L.b > 0;
      $("#udSettle", root).textContent = stable
        ? "All roots have negative real part: every white curve settles onto the gold one (the transient y_h dies out)."
        : "Some root has non-negative real part: y_h does not die out, so solutions do not settle onto y_p.";
    }
    K.segmented($("#udLhs", root), (val) => { lk = val; draw(); });
    K.segmented($("#udRhs", root), (val) => { rk = val; draw(); });
    [sk, sw].forEach((s) => s.addEventListener("input", draw));
    root.querySelectorAll("[data-res]").forEach((btn) => btn.addEventListener("click", () => {
      const [l, r, val] = btn.dataset.res.split(",");
      lk = l; rk = r;
      root.querySelectorAll("#udLhs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === l)));
      root.querySelectorAll("#udRhs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === r)));
      (r === "exp" ? sk : sw).value = val; K.fillSlider(sk); K.fillSlider(sw);
      draw();
    }));
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W4 · Cauchy–Euler equation, and x = e^t
     ====================================================================== */
  K.widget($("#w-euler"), (root) => {
    const cx = $("#euX", root), ct = $("#euT", root);
    const sa = $("#euA", root), sb = $("#euB", root);

    function basis(a, b) {
      const p = a - 1, disc = p * p - 4 * b;
      if (Math.abs(disc) < 1e-9) { const m = -p / 2; return { kind: "double", m, f: [(x) => x ** m, (x) => x ** m * Math.log(x)], g: [(t) => Math.exp(m * t), (t) => t * Math.exp(m * t)] }; }
      if (disc > 0) { const s = Math.sqrt(disc), m1 = (-p + s) / 2, m2 = (-p - s) / 2; return { kind: "real", m1, m2, f: [(x) => x ** m1, (x) => x ** m2], g: [(t) => Math.exp(m1 * t), (t) => Math.exp(m2 * t)] }; }
      const al = -p / 2, be = Math.sqrt(-disc) / 2;
      return { kind: "complex", al, be, f: [(x) => x ** al * Math.cos(be * Math.log(x)), (x) => x ** al * Math.sin(be * Math.log(x))], g: [(t) => Math.exp(al * t) * Math.cos(be * t), (t) => Math.exp(al * t) * Math.sin(be * t)] };
    }
    function draw() {
      const a = +sa.value, b = +sb.value;
      $("#euAOut", root).textContent = fmt(a, 2);
      $("#euBOut", root).textContent = fmt(b, 2);
      const B = basis(a, b);
      const cols = [GOLD, "rgba(244,236,219,.9)"];
      {
        const { ctx, w, h } = K.setup(cx);
        const v = K.view(w, h, [0, 4], [-3, 3], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
        clip(ctx, v);
        B.f.forEach((f, i) => polyline(ctx, v, Array.from({ length: 601 }, (_, k) => { const x = 0.004 + (4 * k) / 600; return [x, f(x)]; }), { color: cols[i], width: 2.2 }));
        ctx.restore();
        K.label(ctx, "in x: powers and logs", v.l + 6, v.t - 12, { font: "11.5px Inter", color: "#a9a394", bg: false });
      }
      {
        const { ctx, w, h } = K.setup(ct);
        const v = K.view(w, h, [-3, 1.5], [-3, 3], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "t = ln x", yLabel: "y" });
        clip(ctx, v);
        B.g.forEach((g, i) => polyline(ctx, v, Array.from({ length: 601 }, (_, k) => { const t = -3 + (4.5 * k) / 600; return [t, g(t)]; }), { color: cols[i], width: 2.2 }));
        ctx.restore();
        K.label(ctx, "in t = ln x: constant-coefficient solutions", v.l + 6, v.t - 12, { font: "11.5px Inter", color: "#a9a394", bg: false });
      }
      let gen;
      if (B.kind === "real") gen = `y = c_1 x^{${num(B.m1)}} + c_2 x^{${num(B.m2)}}`;
      else if (B.kind === "double") gen = `y = (c_1 + c_2 \\ln x)\\,x^{${num(B.m)}}`;
      else gen = `y = x^{${num(B.al)}}\\big(A\\cos(${num(B.be)}\\ln x) + B\\sin(${num(B.be)}\\ln x)\\big)`;
      tex($("#euEq", root), `x^2y'' ${sg(a)}\\,xy' ${sg(b)}\\,y = 0`);
      tex($("#euInd", root), `m^2 ${sg(a - 1)}\\,m ${sg(b)} = 0`);
      tex($("#euGen", root), gen);
    }
    [sa, sb].forEach((s) => s.addEventListener("input", draw));
    root.querySelectorAll("[data-ab]").forEach((btn) => btn.addEventListener("click", () => {
      const [a, b] = btn.dataset.ab.split(",").map(Number);
      sa.value = a; sb.value = b; K.fillSlider(sa); K.fillSlider(sb); draw();
    }));
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W5 · Forced oscillations and resonance (mass–spring or LCR)
     ====================================================================== */
  K.widget($("#w-forced"), (root) => {
    const ca = $("#fcAmp", root), cy = $("#fcTime", root);
    const sc = $("#fcC", root), sw = $("#fcW", root);
    let mode = "mech";
    const m = 1, k = 4, F0 = 1, w0 = 2, T = 40;
    const amp = (c, w) => F0 / Math.hypot(k - m * w * w, c * w);

    function draw() {
      const c = +sc.value, w = +sw.value;
      $("#fcCOut", root).textContent = fmt(c, 2);
      $("#fcWOut", root).textContent = fmt(w, 2);
      const lab = mode === "mech"
        ? { c: "damping c", y: "displacement y", eq: "y'' + c\\,y' + 4y = \\cos\\omega t", w0: "\\omega_0 = \\sqrt{k/m} = 2" }
        : { c: "resistance R", y: "charge q", eq: "q'' + R\\,q' + \\tfrac{1}{0.25}\\,q = \\cos\\omega t", w0: "\\omega_0 = 1/\\sqrt{LC} = 2" };
      $("#fcCLab", root).textContent = lab.c;
      // amplitude response
      {
        const { ctx, w: W, h } = K.setup(ca);
        const peak = c > 0.02 ? amp(c, Math.sqrt(Math.max(0.01, w0 * w0 - (c * c) / 2))) : 50;
        const ymax = clamp(peak * 1.15, 0.6, 4);
        const v = K.view(W, h, [0, 4], [0, ymax], { pad: { l: 40, r: 12, t: 30, b: 28 } });
        K.axes(ctx, v, { xLabel: "ω", yLabel: "amplitude" });
        clip(ctx, v);
        [0.25, 0.5, 1, 2].forEach((cc) => K.curve(ctx, v, (x) => amp(cc, x), { color: "rgba(244,236,219,.22)", width: 1 }));
        K.curve(ctx, v, (x) => (c < 1e-3 ? Math.min(amp(1e-3, x), ymax * 5) : amp(c, x)), { color: GOLD, width: 2.4, glow: true });
        ctx.restore();
        ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.35)"; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(v.X(w0), v.t); ctx.lineTo(v.X(w0), v.t + v.h); ctx.stroke(); ctx.restore();
        K.label(ctx, "ω₀", v.X(w0), v.t + 10, { align: "center", font: "11px Inter" });
        const A = amp(c, w);
        K.dot(ctx, v.X(w), v.Y(Math.min(A, ymax)), 5.5);
        K.label(ctx, "faint: other damping values", v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      // time response from rest
      const pts = rk4((t, y, yp) => F0 * Math.cos(w * t) - c * yp - k * y, 0, 0, 0, T, 2400);
      {
        const { ctx, w: W, h } = K.setup(cy);
        let ym = 0.3; pts.forEach(([, y]) => (ym = Math.max(ym, Math.abs(y))));
        const v = K.view(W, h, [0, T], [-ym * 1.15, ym * 1.15], { pad: { l: 40, r: 12, t: 30, b: 28 } });
        K.axes(ctx, v, { xLabel: "t", yLabel: mode === "mech" ? "y" : "q" });
        clip(ctx, v);
        const A = amp(c, w);
        if (isFinite(A) && A < ym * 2) {
          [A, -A].forEach((a) => { ctx.save(); ctx.strokeStyle = "rgba(244,236,219,.3)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(v.l, v.Y(a)); ctx.lineTo(v.l + v.w, v.Y(a)); ctx.stroke(); ctx.restore(); });
        }
        polyline(ctx, v, pts, { color: GOLD, width: 1.8, glow: true });
        ctx.restore();
        K.label(ctx, `starting from rest · dashed: steady-state amplitude`, v.l + 6, v.t - 12, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      const A = amp(c, w);
      const resonant = c < 1e-3 && Math.abs(w - w0) < 0.02;
      $("#fcA", root).textContent = resonant ? "∞ (grows without bound)" : fmt(A, 3);
      $("#fcRatio", root).textContent = resonant ? "—" : fmt(A / (F0 / k), 2) + " ×";
      $("#fcVerdict", root).textContent = resonant
        ? "Pure resonance: no damping and ω = ω₀. The response grows like t·sin(2t)/4, without bound."
        : Math.abs(w - w0) < 0.25 && c < 0.6
          ? "Near resonance: forcing close to the natural frequency with little damping gives a large response."
          : w < w0 ? "Below resonance: the response follows the force." : "Above resonance: the system cannot keep up, so the response is small.";
      tex($("#fcEq", root), lab.eq);
      tex($("#fcW0", root), lab.w0);
    }
    K.segmented($("#fcMode", root), (val) => { mode = val; draw(); });
    [sc, sw].forEach((s) => s.addEventListener("input", draw));
    $("#fcRes", root).addEventListener("click", () => { sc.value = 0; sw.value = 2; K.fillSlider(sc); K.fillSlider(sw); draw(); });
    draw();
    return { redraw: draw };
  });
})();

/* ==========================================================================
   MAT1002 Module 1: new live graphs
   W6 solution families of y' + p y = r (Session 1) ·
   W7 first-order models y' = −λ(y − y∞) (Session 3) ·
   W8 free oscillations and damping (Session 11)
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.22)", BLUE = "rgba(150,190,255,0.9)";
  const katexIn = (el, s) => { if (!el) return; if (window.katex) katex.render(s, el, { throwOnError: false, displayMode: false }); else el.textContent = s; };
  const n2 = (v, d = 2) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d); };

  /* ---------------- W6 · solution families ---------------- */
  K.widget($("#w-family"), (root) => {
    const cv = $("canvas", root);
    const P = {
      ex1: { eq: "y' + y = x", gen: "y = x - 1 + c\\,e^{-x}", p: () => 1, r: (x) => x,
             y: (x, c) => x - 1 + c * Math.exp(-x), c: (x, y) => (y - x + 1) * Math.exp(x),
             xr: [-1, 4], yr: [-3, 4], start: [0, 0], note: "Every curve approaches the line y = x − 1, because c·e^(−x) → 0.", asym: (x) => x - 1 },
      ex2: { eq: "y' - \\tfrac{2}{x}\\,y = x^2e^{x}", gen: "y = x^2\\big(e^{x} + c\\big)", p: (x) => -2 / x, r: (x) => x * x * Math.exp(x),
             y: (x, c) => x * x * (Math.exp(x) + c), c: (x, y) => y / (x * x) - Math.exp(x),
             xr: [0.05, 2.2], yr: [-6, 14], start: [1, 2], note: "Only x > 0: the coefficient −2/x is not defined at x = 0." },
      ex4: { eq: "y' + 2xy = x", gen: "y = \\tfrac12 + c\\,e^{-x^2}", p: (x) => 2 * x, r: (x) => x,
             y: (x, c) => 0.5 + c * Math.exp(-x * x), c: (x, y) => (y - 0.5) * Math.exp(x * x),
             xr: [-2.5, 2.5], yr: [-1.5, 2.5], start: [0, 1.5], note: "All solutions settle on y = 1/2 as |x| grows.", asym: () => 0.5 },
    };
    let key = "ex1", pt = P.ex1.start.slice(), v = null;
    const out = { c: $("#fmC", root), eq: $("#fmEq", root), sol: $("#fmSol", root), note: $("#fmNote", root) };

    function draw() {
      const C = P[key];
      const { ctx, w, h } = K.setup(cv);
      v = K.view(w, h, C.xr, C.yr, { pad: { l: 40, r: 14, t: 18, b: 28 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      ctx.save(); K.clipTo(ctx, v);
      // slope field y' = r − p y
      ctx.strokeStyle = "rgba(227,194,122,0.18)"; ctx.lineWidth = 1;
      const nx = 22, ny = 14;
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
        const x = C.xr[0] + ((i + 0.5) / (nx + 1)) * (C.xr[1] - C.xr[0]);
        const y = C.yr[0] + ((j + 0.5) / (ny + 1)) * (C.yr[1] - C.yr[0]);
        const m = C.r(x) - C.p(x) * y;
        const dx = 1, dy = m, px = v.X(x), py = v.Y(y);
        const sx = v.X(x + dx) - px, sy = v.Y(y + dy) - py, L = Math.hypot(sx, sy) || 1;
        ctx.beginPath(); ctx.moveTo(px - (sx / L) * 7, py - (sy / L) * 7); ctx.lineTo(px + (sx / L) * 7, py + (sy / L) * 7); ctx.stroke();
      }
      const c0 = C.c(pt[0], pt[1]);
      [-4, -2, -1, -0.5, 0.5, 1, 2, 4].forEach((d) => K.curve(ctx, v, (x) => C.y(x, c0 + d * (key === "ex2" ? 1.5 : 1)), { color: FAINT, width: 1.2 }));
      if (C.asym) K.curve(ctx, v, C.asym, { color: "rgba(150,190,255,0.7)", width: 1.4, dash: [5, 5] });
      K.curve(ctx, v, (x) => C.y(x, c0), { color: GOLD, width: 2.6, glow: true });
      ctx.restore();
      K.dot(ctx, v.X(pt[0]), v.Y(pt[1]), 6);
      K.label(ctx, `(${fmt(pt[0], 2)}, ${fmt(pt[1], 2)})`, v.X(pt[0]) + 12, v.Y(pt[1]) - 16, { font: "11px 'JetBrains Mono'" });
      out.c.textContent = fmt(c0, 3);
      katexIn(out.eq, C.eq);
      katexIn(out.sol, C.gen.replace("c", "c"));
      out.note.textContent = C.note;
    }
    K.drag(cv, () => (v ? [{ x: v.X(pt[0]), y: v.Y(pt[1]), id: "p", r: 28 }, { any: true, id: "p" }] : []), (id, px, py) => {
      const C = P[key];
      pt = [Math.min(C.xr[1], Math.max(C.xr[0] + 0.02, v.ix(px))), Math.min(C.yr[1], Math.max(C.yr[0], v.iy(py)))];
      draw();
    });
    K.segmented($("#fmPreset", root), (val) => { key = val; pt = P[key].start.slice(); draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W7 · first-order models ---------------- */
  K.widget($("#w-models"), (root) => {
    const cv = $("canvas", root);
    const M = {
      cool: { tex: "T' = -k\\,(T - T_s)", sol: (l, y0, yi) => `T = ${n2(yi)} ${y0 - yi < 0 ? "-" : "+"} ${n2(Math.abs(y0 - yi))}\\,e^{-${n2(l, 4)}t}`,
              lam: [0.05, 1.5, 0.6286], y0: [0, 100, 5], yinf: [0, 100, 20], T: 10, unit: "°C", tu: "min",
              lamLab: "k (per min)", y0Lab: "T₀ (°C)", yiLab: "room Tₛ (°C)", read: "Ex. 3.1: a thermometer at 5 °C reads 12 °C after 1 min in a 20 °C room, so k = ln(15/8) ≈ 0.629 per min." },
      decay: { tex: "A' = -kA", sol: (l, y0) => `A = ${n2(y0)}\\,e^{-${n2(l, 6)}t}`,
              lam: [0.0001, 0.005, 0.0010259], y0: [1, 100, 100], yinf: [0, 0, 0], T: 3000, unit: "%", tu: "yr",
              lamLab: "k (per yr)", y0Lab: "A₀ (%)", yiLab: "", read: "Ex. 3.2: 5% decays in 50 years, so k = −ln 0.95 / 50 ≈ 0.001026 per year and the half-life is about 676 years." },
      fall: { tex: "m v' = mg - kv", sol: (l, y0, yi) => `v = ${n2(yi)}\\big(1 - e^{-${n2(l, 3)}t}\\big)` + (Math.abs(y0) > 1e-9 ? ` + ${n2(y0)}e^{-${n2(l, 3)}t}` : ""),
              lam: [0.05, 2, 0.4], y0: [0, 40, 0], yinf: [5, 60, 24.5], T: 20, unit: "m/s", tu: "s",
              lamLab: "k/m (per s)", y0Lab: "v₀ (m/s)", yiLab: "terminal mg/k (m/s)", read: "Ex. 3.3: m = 5 kg, resistance 2v: k/m = 0.4 per s and the terminal velocity is 24.5 m/s." },
      mix: { tex: "y' = 2 - \\tfrac{10}{1000}\\,y", sol: (l, y0, yi) => `y = ${n2(yi)} ${y0 - yi < 0 ? "-" : "+"} ${n2(Math.abs(y0 - yi))}\\,e^{-${n2(l, 4)}t}`,
              lam: [0.002, 0.05, 0.01], y0: [0, 300, 50], yinf: [0, 300, 200], T: 400, unit: "kg", tu: "min",
              lamLab: "outflow rate / volume (per min)", y0Lab: "salt at t = 0 (kg)", yiLab: "long-run salt (kg)", read: "Ex. 3.4: 1000 L tank, 10 L/min of 0.2 kg/L brine: the salt rises from 50 kg towards 200 kg and passes 100 kg at t = 100 ln 1.5 ≈ 40.5 min." },
      rl: { tex: "L I' + R I = E", sol: (l, y0, yi) => `I = ${n2(yi)}\\big(1 - e^{-${n2(l, 3)}t}\\big)` + (Math.abs(y0) > 1e-9 ? ` + ${n2(y0)}e^{-${n2(l, 3)}t}` : ""),
              lam: [1, 60, 20], y0: [0, 5, 0], yinf: [0.5, 10, 3], T: 0.3, unit: "A", tu: "s",
              lamLab: "R/L (per s)", y0Lab: "I(0) (A)", yiLab: "final current E/R (A)", read: "Ex. 3.5: L = 0.4 H, R = 8 Ω, E = 24 V: I → 3 A with time constant L/R = 0.05 s; 95% is reached at t = ln 20 / 20 ≈ 0.150 s." },
    };
    let key = "cool";
    const s = { lam: $("#mdLam", root), y0: $("#mdY0", root), yi: $("#mdYi", root), t: $("#mdT", root) };
    function setRanges() {
      const C = M[key];
      const set = (el, [a, b, val], step) => { el.min = a; el.max = b; el.step = step; el.value = val; K.fillSlider(el); };
      set(s.lam, C.lam, (C.lam[1] - C.lam[0]) / 400);
      set(s.y0, C.y0, (C.y0[1] - C.y0[0]) / 200 || 1);
      set(s.yi, C.yinf, (C.yinf[1] - C.yinf[0]) / 200 || 1);
      s.t.value = 30; K.fillSlider(s.t);
      $("#mdLamLab", root).textContent = C.lamLab;
      $("#mdY0Lab", root).textContent = C.y0Lab;
      $("#mdYiLab", root).textContent = C.yiLab;
      $("#mdYiRow", root).hidden = key === "decay";
      katexIn($("#mdEq", root), C.tex);
      $("#mdRead", root).textContent = C.read;
    }
    function draw() {
      const C = M[key];
      const l = +s.lam.value, y0 = +s.y0.value, yi = key === "decay" ? 0 : +s.yi.value;
      const T = C.T, tt = (+s.t.value / 100) * T;
      const f = (t) => yi + (y0 - yi) * Math.exp(-l * t);
      const lo = Math.min(0, y0, yi), hi = Math.max(y0, yi, 1) * 1.12;
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, T], [lo, hi], { pad: { l: 46, r: 14, t: 18, b: 28 } });
      K.axes(ctx, v, { xLabel: "t (" + C.tu + ")" });
      ctx.save(); K.clipTo(ctx, v);
      if (key !== "decay") K.curve(ctx, v, () => yi, { color: "rgba(150,190,255,0.7)", width: 1.4, dash: [5, 5] });
      const tau = 1 / l;
      if (tau < T) {
        ctx.strokeStyle = "rgba(227,194,122,0.35)"; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(v.X(tau), v.t); ctx.lineTo(v.X(tau), v.t + v.h); ctx.stroke(); ctx.setLineDash([]);
      }
      K.curve(ctx, v, f, { color: GOLD, width: 2.6, glow: true });
      ctx.restore();
      if (tau < T) K.label(ctx, "time constant 1/λ", v.X(tau) + 6, v.t + 12, { font: "11px Inter", bg: false, color: "#a9a394" });
      K.dot(ctx, v.X(tt), v.Y(f(tt)), 5);
      $("#mdTOut", root).textContent = fmt(tt, tt < 10 ? 2 : 0) + " " + C.tu;
      $("#mdLamOut", root).textContent = fmt(l, l < 0.01 ? 6 : 3);
      $("#mdY0Out", root).textContent = fmt(y0, 1);
      $("#mdYiOut", root).textContent = fmt(yi, 1);
      $("#mdVal", root).textContent = fmt(f(tt), 2) + " " + C.unit;
      $("#mdTau", root).textContent = fmt(tau, tau < 10 ? 3 : 0) + " " + C.tu;
      $("#mdHalf", root).textContent = fmt(Math.LN2 / l, Math.LN2 / l < 10 ? 3 : 0) + " " + C.tu;
      katexIn($("#mdSol", root), C.sol(l, y0, yi));
    }
    Object.values(s).forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#mdPreset", root), (val) => { key = val; setRanges(); draw(); });
    setRanges(); draw();
    return { redraw: draw };
  });

  /* ---------------- W8 · free oscillations and damping ---------------- */
  K.widget($("#w-damp"), (root) => {
    const cv = $("canvas", root);
    const s = { m: $("#dpM", root), c: $("#dpC", root), k: $("#dpK", root) };
    let raf = null, t0 = null, playing = false, tcur = 0;
    const T = 8;
    function sol(m, c, k, y0, v0) {
      const a = c / m, b = k / m, disc = a * a - 4 * b;
      if (Math.abs(disc) < 1e-6) { const r = -a / 2; return { kind: "Critically damped", roots: `λ = ${fmt(r, 3)} (double)`, f: (t) => (y0 + (v0 - r * y0) * t) * Math.exp(r * t) }; }
      if (disc > 0) {
        const r1 = (-a + Math.sqrt(disc)) / 2, r2 = (-a - Math.sqrt(disc)) / 2;
        const c2 = (v0 - r1 * y0) / (r2 - r1), c1 = y0 - c2;
        return { kind: c === 0 ? "Undamped" : "Overdamped", roots: `λ = ${fmt(r1, 3)}, ${fmt(r2, 3)}`, f: (t) => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t) };
      }
      const al = -a / 2, om = Math.sqrt(-disc) / 2, B = (v0 - al * y0) / om;
      return { kind: c === 0 ? "Undamped (harmonic)" : "Underdamped", roots: `λ = ${fmt(al, 3)} ± ${fmt(om, 3)}i`, om, al,
               f: (t) => Math.exp(al * t) * (y0 * Math.cos(om * t) + B * Math.sin(om * t)), env: Math.hypot(y0, B) };
    }
    function draw() {
      const m = +s.m.value, c = +s.c.value, k = +s.k.value, y0 = 1, v0 = 0;
      const S = sol(m, c, k, y0, v0);
      $("#dpMOut", root).textContent = fmt(m, 1); $("#dpCOut", root).textContent = fmt(c, 2); $("#dpKOut", root).textContent = fmt(k, 1);
      const { ctx, w, h } = K.setup(cv);
      const left = Math.min(110, w * 0.22);
      const v = K.view(w, h, [0, T], [-1.25, 1.25], { pad: { l: left + 40, r: 14, t: 18, b: 28 } });
      K.axes(ctx, v, { xLabel: "t", yLabel: "y" });
      ctx.save(); K.clipTo(ctx, v);
      // reference regimes for the same m, k
      const cc = 2 * Math.sqrt(m * k);
      [[0.25 * cc, "under"], [cc, "critical"], [2.2 * cc, "over"]].forEach(([cr]) => K.curve(ctx, v, sol(m, cr, k, y0, v0).f, { color: FAINT, width: 1.1 }));
      if (S.env !== undefined && S.al < 0) {
        K.curve(ctx, v, (t) => S.env * Math.exp(S.al * t), { color: "rgba(150,190,255,0.6)", width: 1.2, dash: [4, 4] });
        K.curve(ctx, v, (t) => -S.env * Math.exp(S.al * t), { color: "rgba(150,190,255,0.6)", width: 1.2, dash: [4, 4] });
      }
      K.curve(ctx, v, S.f, { color: GOLD, width: 2.6, glow: true });
      ctx.strokeStyle = "rgba(227,194,122,0.5)"; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(v.X(tcur), v.t); ctx.lineTo(v.X(tcur), v.t + v.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      // spring and mass at the left
      const yv = S.f(tcur), cx = left * 0.5 + 8, top = v.t, eq = v.Y(0), my = eq + (v.Y(yv) - eq) * -1 * -1;
      const massY = v.Y(-yv) ; // downward positive: draw y > 0 below equilibrium
      ctx.save();
      ctx.strokeStyle = "rgba(227,194,122,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 30, top); ctx.lineTo(cx + 30, top); ctx.stroke();
      const coils = 12, sy0 = top, sy1 = massY - 18;
      ctx.strokeStyle = CREAM; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, sy0);
      for (let i = 1; i <= coils; i++) ctx.lineTo(cx + (i % 2 ? 11 : -11), sy0 + ((sy1 - sy0) * i) / (coils + 1));
      ctx.lineTo(cx, sy1); ctx.stroke();
      ctx.fillStyle = "rgba(227,194,122,0.85)"; ctx.fillRect(cx - 20, sy1, 40, 36);
      ctx.fillStyle = "#070a14"; ctx.font = "italic 14px Fraunces, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("m", cx, sy1 + 18);
      ctx.strokeStyle = "rgba(150,190,255,0.5)"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx - 34, eq); ctx.lineTo(cx + 34, eq); ctx.stroke();
      ctx.restore();
      K.label(ctx, "equilibrium", cx, eq + 12, { font: "10px Inter", bg: false, color: "#a9a394", align: "center" });
      $("#dpKind", root).textContent = S.kind;
      $("#dpRoots", root).textContent = S.roots;
      $("#dpCrit", root).textContent = fmt(cc, 3);
      $("#dpOm0", root).textContent = fmt(Math.sqrt(k / m), 3) + " rad/s";
      $("#dpPer", root).textContent = S.om ? fmt((2 * Math.PI) / S.om, 3) + " s" : "no oscillation";
    }
    function loop(now) {
      if (t0 === null) t0 = now;
      tcur = ((now - t0) / 1000) % T;
      draw();
      if (playing) raf = requestAnimationFrame(loop);
    }
    const btn = $("#dpPlay", root);
    btn.addEventListener("click", () => {
      playing = !playing; btn.setAttribute("aria-pressed", String(playing)); btn.textContent = playing ? "Pause" : "Play motion";
      if (playing) { t0 = null; raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf);
    });
    Object.values(s).forEach((el) => el.addEventListener("input", () => { if (!playing) draw(); }));
    root.querySelectorAll("[data-mck]").forEach((b) => b.addEventListener("click", () => {
      const [m, c, k] = b.dataset.mck.split(",").map(Number);
      s.m.value = m; s.c.value = c; s.k.value = k; Object.values(s).forEach(K.fillSlider); draw();
    }));
    draw();
    return { redraw: draw };
  });
})();
