/* ==========================================================================
   Module 4: live graphs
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
      grow: { a: 2, b: -8, t: "y'' + 2y' - 8y = 0", basis: "e^{2x},\\ e^{-4x}" },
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
