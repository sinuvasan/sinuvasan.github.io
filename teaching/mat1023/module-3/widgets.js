/* ==========================================================================
   Module 3: live graphs
   W1 vector fields & flow · W2 gradient & directional derivative ·
   W3 divergence & curl probe · W4 work & path independence ·
   W5 Green's theorem · W6 divergence theorem (3D flux) ·
   W7 Stokes' theorem (any surface, same boundary)
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)";
  const PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tex = (el, s) => {
    if (!el) return;
    if (window.katex) katex.render(s, el, { throwOnError: false });
    else el.textContent = s;
  };
  const pos = (c, e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  /* ---------- 2D fields shared by several graphs ---------- */
  const FIELDS = {
    rotation: { F: (x, y) => [-y, x], div: () => 0, curl: () => 2, t: "\\mathbf F = (-y,\\ x)" },
    source: { F: (x, y) => [x, y], div: () => 2, curl: () => 0, t: "\\mathbf F = (x,\\ y)" },
    shear: { F: (x, y) => [y, 0], div: () => 0, curl: () => -1, t: "\\mathbf F = (y,\\ 0)" },
    saddle: { F: (x, y) => [x, -y], div: () => 0, curl: () => 0, t: "\\mathbf F = (x,\\ -y)" },
    drain: { F: (x, y) => [-0.5 * x - y, x - 0.5 * y], div: () => -1, curl: () => 2, t: "\\mathbf F = (-\\tfrac x2 - y,\\ x - \\tfrac y2)" },
    vortex: { F: (x, y) => { const r2 = x * x + y * y + 1e-9; return [-y / r2, x / r2]; }, div: () => 0, curl: () => 0, t: "\\mathbf F = \\dfrac{(-y,\\ x)}{x^2 + y^2}" },
  };

  function drawField(ctx, v, F, opt = {}) {
    const step = opt.step || 0.5;
    const cell = Math.abs(v.X(step) - v.X(0));
    let maxM = 1e-9;
    const pts = [];
    for (let x = Math.ceil(v.x0 / step) * step; x <= v.x1; x += step)
      for (let y = Math.ceil(v.y0 / step) * step; y <= v.y1; y += step) {
        const f = F(x, y), m = Math.hypot(f[0], f[1]);
        if (!isFinite(m)) continue;
        pts.push([x, y, f, m]); maxM = Math.max(maxM, m);
      }
    const ref = opt.ref || maxM * 0.6;
    pts.forEach(([x, y, f, m]) => {
      if (m < 1e-9) { K.dot(ctx, v.X(x), v.Y(y), 1.5, "rgba(227,194,122,.5)", false); return; }
      const L = cell * 0.82 * Math.tanh(m / ref);
      const ux = f[0] / m, uy = f[1] / m;
      const a = 0.35 + 0.6 * Math.tanh(m / ref);
      const X0 = v.X(x) - (ux * L) / 2, Y0 = v.Y(y) + (uy * L) / 2;
      K.arrow(ctx, X0, Y0, X0 + ux * L, Y0 - uy * L, `rgba(227,194,122,${a.toFixed(2)})`, 1.3, 5.5);
    });
  }

  /* ======================================================================
     W1 · Vector fields and their flow
     ====================================================================== */
  K.widget($("#w-field"), (root) => {
    const ca = $("#fieldCanvas", root), cp = $("#fieldParticles", root);
    let key = "rotation", flowing = !K.reduceMotion, v, hover = null, parts = [], raf = null, visible = false;

    function drawStatic() {
      const { ctx, w, h } = K.setup(ca);
      v = K.view(w, h, [-3, 3], [-3, 3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      drawField(ctx, v, FIELDS[key].F, { step: 0.5 });
      if (hover && v.inside(hover[0], hover[1])) {
        const x = v.ix(hover[0]), y = v.iy(hover[1]), f = FIELDS[key].F(x, y);
        K.dot(ctx, hover[0], hover[1], 4);
        K.label(ctx, `F(${fmt(x, 1)}, ${fmt(y, 1)}) = (${fmt(f[0])}, ${fmt(f[1])})`, Math.min(hover[0] + 12, w - 190), hover[1] - 16, { font: "11.5px JetBrains Mono" });
      }
      tex($("#fdTex", root), FIELDS[key].t);
    }
    function seed(p) { p.x = v.x0 + Math.random() * (v.x1 - v.x0); p.y = v.y0 + Math.random() * (v.y1 - v.y0); p.age = 0; p.max = 60 + Math.random() * 120; return p; }
    function resetParticles() {
      const { ctx, w, h } = K.setup(cp);
      ctx.clearRect(0, 0, w, h);
      parts = Array.from({ length: 420 }, () => seed({}));
    }
    function loop() {
      if (!flowing || !visible) { raf = null; return; }
      const ctx = cp.getContext("2d");
      const w = cp.clientWidth, h = cp.clientHeight;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.08)"; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(244,236,219,0.75)"; ctx.lineWidth = 1.2;
      const F = FIELDS[key].F;
      ctx.beginPath();
      parts.forEach((p) => {
        const f = F(p.x, p.y), m = Math.hypot(f[0], f[1]) || 1;
        const dt = 0.012 * Math.min(1, 2.5 / m) * 2.2;
        const nx = p.x + f[0] * dt, ny = p.y + f[1] * dt;
        ctx.moveTo(v.X(p.x), v.Y(p.y)); ctx.lineTo(v.X(nx), v.Y(ny));
        p.x = nx; p.y = ny; p.age++;
        if (p.age > p.max || nx < v.x0 || nx > v.x1 || ny < v.y0 || ny > v.y1 || !isFinite(nx)) seed(p);
      });
      ctx.stroke();
      raf = requestAnimationFrame(loop);
    }
    const kick = () => { if (flowing && visible && !raf) raf = requestAnimationFrame(loop); };
    const btn = $("#fdFlow", root);
    const setBtn = () => { btn.textContent = flowing ? "Pause flow" : "Show flow"; btn.setAttribute("aria-pressed", String(flowing)); };
    btn.addEventListener("click", () => { flowing = !flowing; setBtn(); if (!flowing) resetParticles(); kick(); });
    ca.parentElement.addEventListener("pointermove", (e) => { hover = pos(ca, e); drawStatic(); });
    ca.parentElement.addEventListener("pointerleave", () => { hover = null; drawStatic(); });
    K.segmented($("#fdPreset", root), (val) => { key = val; drawStatic(); resetParticles(); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(root);
    const redraw = () => { drawStatic(); resetParticles(); };
    setBtn(); redraw(); kick();
    return { redraw };
  });

  /* ======================================================================
     W2 · Gradient and directional derivative
     ====================================================================== */
  K.widget($("#w-grad"), (root) => {
    const c = $("#gradCanvas", root), cpol = $("#gradPolar", root);
    const F = {
      bowl: { f: (x, y) => x * x + 2 * y * y, g: (x, y) => [2 * x, 4 * y], t: "f = x^2 + 2y^2" },
      hills: {
        f: (x, y) => 3 * Math.exp(-(x * x + y * y) / 3) + 1.5 * Math.exp(-((x - 1.5) ** 2 + (y + 1) ** 2)),
        g: (x, y) => {
          const a = 3 * Math.exp(-(x * x + y * y) / 3), b = 1.5 * Math.exp(-((x - 1.5) ** 2 + (y + 1) ** 2));
          return [(-2 * x / 3) * a - 2 * (x - 1.5) * b, (-2 * y / 3) * a - 2 * (y + 1) * b];
        },
        t: "f = 3e^{-(x^2+y^2)/3} + \\tfrac32 e^{-(x-1.5)^2-(y+1)^2}",
      },
      waves: { f: (x, y) => Math.sin(x) + Math.cos(y), g: (x, y) => [Math.cos(x), -Math.sin(y)], t: "f = \\sin x + \\cos y" },
    };
    let key = "bowl", P = [1, 0.8], ang = 0.9, v;
    const R = 62;

    function redraw() {
      const { f, g } = F[key];
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-3, 3], [-3, 3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const s = K.sample(f, v, 110);
      K.heat(ctx, v, s, { alpha: 0.55 });
      K.contours(ctx, v, s, K.levels(s, 14), () => ({ color: "rgba(7,10,20,.5)" }));
      K.contours(ctx, v, s, [f(P[0], P[1])], () => ({ color: "rgba(244,236,219,.85)", width: 1.6, dash: [5, 4] }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      const X = v.X(P[0]), Y = v.Y(P[1]);
      const gr = g(P[0], P[1]), gm = Math.hypot(gr[0], gr[1]);
      const u = [Math.cos(ang), Math.sin(ang)];
      const Du = gr[0] * u[0] + gr[1] * u[1];
      if (gm > 1e-6) K.arrow(ctx, X, Y, X + (gr[0] / gm) * R * 1.25, Y - (gr[1] / gm) * R * 1.25, GOLD, 2.6, 10);
      K.arrow(ctx, X, Y, X + u[0] * R, Y - u[1] * R, "rgba(244,236,219,.95)", 2, 9);
      K.dot(ctx, X + u[0] * R, Y - u[1] * R, 5, "#f4ecdb", true);
      K.dot(ctx, X, Y, 6);
      if (gm > 1e-6) K.label(ctx, "∇f", X + (gr[0] / gm) * R * 1.45, Y - (gr[1] / gm) * R * 1.45, { color: GOLD, align: "center" });
      K.label(ctx, "u", X + u[0] * R * 1.3, Y - u[1] * R * 1.3, { color: "#f4ecdb", align: "center" });

      // polar inset: D_u f as a function of the direction angle
      {
        const { ctx: q, w: pw, h: ph } = K.setup(cpol);
        const pv = K.view(pw, ph, [0, 2 * PI], [-Math.max(gm, 0.5) * 1.15, Math.max(gm, 0.5) * 1.15], { pad: { l: 34, r: 10, t: 22, b: 24 } });
        K.axes(q, pv, { xLabel: "angle of u", stepX: PI / 2, piX: true });
        K.curve(q, pv, (t) => gr[0] * Math.cos(t) + gr[1] * Math.sin(t), { color: GOLD, width: 2 });
        const a = ((ang % (2 * PI)) + 2 * PI) % (2 * PI);
        K.dot(q, pv.X(a), pv.Y(Du), 5);
        K.label(q, "D_u f = |∇f| cos(angle between)", pv.l + 4, 10, { font: "11px Inter", color: "#a9a394", bg: false });
      }
      $("#grP", root).textContent = `(${fmt(P[0])}, ${fmt(P[1])})`;
      $("#grG", root).textContent = `(${fmt(gr[0])}, ${fmt(gr[1])})`;
      $("#grDu", root).textContent = fmt(Du, 3);
      $("#grMax", root).textContent = fmt(gm, 3);
      tex($("#grTex", root), F[key].t);
    }
    K.drag(c, () => {
      const X = v.X(P[0]), Y = v.Y(P[1]);
      return [{ id: "u", x: X + Math.cos(ang) * R, y: Y - Math.sin(ang) * R, r: 18 }, { id: "P", x: X, y: Y, r: 24 }, { id: "P", any: true, x: -1e4, y: -1e4 }];
    }, (id, px, py) => {
      if (id === "u") ang = Math.atan2(-(py - v.Y(P[1])), px - v.X(P[0]));
      else P = [clamp(v.ix(px), -3, 3), clamp(v.iy(py), -3, 3)];
      redraw();
    });
    $("#grAlign", root).addEventListener("click", () => { const gr = F[key].g(P[0], P[1]); ang = Math.atan2(gr[1], gr[0]); redraw(); });
    $("#grLevel", root).addEventListener("click", () => { const gr = F[key].g(P[0], P[1]); ang = Math.atan2(gr[1], gr[0]) + PI / 2; redraw(); });
    K.segmented($("#grFunc", root), (val) => { key = val; redraw(); });
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W3 · Divergence and curl at a point (flux and circulation per area)
     ====================================================================== */
  K.widget($("#w-divcurl"), (root) => {
    const c = $("#dcCanvas", root);
    let key = "drain", P = [0.8, 0.6], v, spin = 0, raf = null, last = null, visible = false;
    const sR = $("#dcR", root);

    function estimates(F, x0, y0, r) {
      const N = 360;
      let flux = 0, circ = 0;
      for (let k = 0; k < N; k++) {
        const t = ((k + 0.5) / N) * 2 * PI, nx = Math.cos(t), ny = Math.sin(t);
        const f = F(x0 + r * nx, y0 + r * ny), ds = (2 * PI * r) / N;
        flux += (f[0] * nx + f[1] * ny) * ds;
        circ += (-f[0] * ny + f[1] * nx) * ds;
      }
      const A = PI * r * r;
      return [flux / A, circ / A];
    }
    function draw() {
      const Fd = FIELDS[key], r = +sR.value;
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-3, 3], [-3, 3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      drawField(ctx, v, Fd.F, { step: 0.5 });
      const X = v.X(P[0]), Y = v.Y(P[1]), rp = v.X(r) - v.X(0);
      // flux arrows on the circle
      for (let k = 0; k < 16; k++) {
        const t = (k / 16) * 2 * PI, nx = Math.cos(t), ny = Math.sin(t);
        const f = Fd.F(P[0] + r * nx, P[1] + r * ny), fn = f[0] * nx + f[1] * ny;
        const L = 16 * Math.tanh(Math.abs(fn) / 1.5) * Math.sign(fn);
        const bx = X + nx * rp, by = Y - ny * rp;
        if (Math.abs(L) > 1) K.arrow(ctx, bx, by, bx + nx * L, by - ny * L, fn > 0 ? GOLD : "rgba(150,190,255,.9)", 1.8, 6);
      }
      ctx.save(); ctx.strokeStyle = "rgba(244,236,219,.8)"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.arc(X, Y, rp, 0, 2 * PI); ctx.stroke(); ctx.restore();
      // paddle wheel
      ctx.save(); ctx.translate(X, Y); ctx.rotate(-spin);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4;
      for (let k = 0; k < 4; k++) { ctx.rotate(PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.min(rp * 0.8, 26), 0); ctx.stroke(); }
      ctx.restore();
      K.dot(ctx, X, Y, 4.5);
      const [dEst, cEst] = estimates(Fd.F, P[0], P[1], r);
      $("#dcP", root).textContent = `(${fmt(P[0])}, ${fmt(P[1])})`;
      $("#dcDiv", root).textContent = fmt(Fd.div(P[0], P[1]), 3);
      $("#dcDivEst", root).textContent = fmt(dEst, 3);
      $("#dcCurl", root).textContent = fmt(Fd.curl(P[0], P[1]), 3);
      $("#dcCurlEst", root).textContent = fmt(cEst, 3);
      $("#dcROut", root).textContent = fmt(r, 2);
      tex($("#dcTex", root), Fd.t);
      return Fd.curl(P[0], P[1]);
    }
    function loop(now) {
      if (!visible) { raf = null; last = null; return; }
      const cz = draw();
      if (last !== null && !K.reduceMotion) spin += (cz / 2) * ((now - last) / 1000) * 1.2;
      last = now;
      raf = requestAnimationFrame(loop);
    }
    const kick = () => { if (visible && !raf) raf = requestAnimationFrame(loop); };
    K.drag(c, () => [{ id: "P", any: true, x: v.X(P[0]), y: v.Y(P[1]), r: 30 }], (id, px, py) => {
      P = [clamp(v.ix(px), -2.6, 2.6), clamp(v.iy(py), -2.6, 2.6)];
      draw();
    });
    K.segmented($("#dcPreset", root), (val) => { key = val; draw(); });
    sR.addEventListener("input", draw);
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(root);
    draw(); kick();
    return { redraw: draw };
  });

  /* ======================================================================
     W4 · Work along three paths with the same endpoints
     ====================================================================== */
  K.widget($("#w-work"), (root) => {
    const c = $("#workCanvas", root);
    const FW = {
      grad: { F: (x, y) => [y, x], curl: 0, t: "\\mathbf F = (y,\\ x) = \\nabla(xy)" },
      rot: { F: (x, y) => [-y / 2, x / 2], curl: 1, t: "\\mathbf F = \\tfrac12(-y,\\ x)" },
      mix: { F: (x, y) => [y - y / 2, x + x / 2], curl: 1, t: "\\mathbf F = (\\tfrac y2,\\ \\tfrac{3x}{2})" },
    };
    const A = [-2, -1], B = [2, 1.2];
    const PATHS = [
      { name: "straight", col: GOLD, r: (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] },
      { name: "arc", col: "#f4ecdb", r: (t) => { const C = [-1.4, 3]; const s = 1 - t; return [s * s * A[0] + 2 * s * t * C[0] + t * t * B[0], s * s * A[1] + 2 * s * t * C[1] + t * t * B[1]]; } },
      { name: "corner", col: "#c9a45c", r: (t) => (t < 0.5 ? [A[0] + (B[0] - A[0]) * 2 * t, A[1]] : [B[0], A[1] + (B[1] - A[1]) * (2 * t - 1)]) },
    ];
    let key = "grad", t = 1, raf = null, playing = false;

    function work(F, path, upto) {
      const N = 800;
      let W = 0;
      for (let k = 0; k < N; k++) {
        const t0 = (k / N) * upto, t1 = ((k + 1) / N) * upto;
        const p0 = path.r(t0), p1 = path.r(t1), m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        const f = F(m[0], m[1]);
        W += f[0] * (p1[0] - p0[0]) + f[1] * (p1[1] - p0[1]);
      }
      return W;
    }
    function draw() {
      const Fw = FW[key];
      const { ctx, w, h } = K.setup(c);
      const v = K.view(w, h, [-3, 3], [-2.2, 3.4], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      drawField(ctx, v, Fw.F, { step: 0.5 });
      PATHS.forEach((p, i) => {
        ctx.save(); ctx.strokeStyle = p.col; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.9;
        ctx.beginPath();
        for (let k = 0; k <= 200; k++) { const q = p.r(k / 200); k ? ctx.lineTo(v.X(q[0]), v.Y(q[1])) : ctx.moveTo(v.X(q[0]), v.Y(q[1])); }
        ctx.stroke(); ctx.restore();
        const b = p.r(t);
        K.dot(ctx, v.X(b[0]), v.Y(b[1]), 5.5, p.col);
        const W = work(Fw.F, p, t);
        $(`#wk${i}`, root).textContent = fmt(W, 4);
      });
      K.dot(ctx, v.X(A[0]), v.Y(A[1]), 5, "#f4ecdb", false); K.label(ctx, "A", v.X(A[0]) - 14, v.Y(A[1]) + 14, { align: "center" });
      K.dot(ctx, v.X(B[0]), v.Y(B[1]), 5, "#f4ecdb", false); K.label(ctx, "B", v.X(B[0]) + 14, v.Y(B[1]) - 12, { align: "center" });
      $("#wkCurl", root).textContent = fmt(Fw.curl, 2);
      $("#wkVerdict", root).textContent = Fw.curl === 0
        ? "curl F = 0: the three works agree. Work depends only on A and B (F is conservative)."
        : "curl F ≠ 0: the works differ, so F is not conservative and the path matters.";
      $("#wkT", root).textContent = t.toFixed(2);
      tex($("#wkTex", root), Fw.t);
    }
    function play() {
      cancelAnimationFrame(raf);
      if (K.reduceMotion) { t = 1; draw(); return; }
      const t0 = performance.now();
      const step = (now) => { t = Math.min(1, (now - t0) / 3200); draw(); if (t < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    $("#wkPlay", root).addEventListener("click", play);
    K.segmented($("#wkField", root), (val) => { key = val; t = 1; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W5 · Green's theorem: circulation = ∬ (Q_x − P_y) dA
     ====================================================================== */
  K.widget($("#w-green"), (root) => {
    const c = $("#greenCanvas", root);
    const FG = {
      spiral: { F: (x, y) => [x - y, x + y], k: () => 2, t: "\\mathbf F = (x - y,\\ x + y)" },
      cubic: { F: (x, y) => [-(y ** 3), x ** 3], k: (x, y) => 3 * x * x + 3 * y * y, t: "\\mathbf F = (-y^3,\\ x^3)" },
      wave: { F: (x, y) => [Math.sin(y), x * Math.cos(y) + x * x], k: (x) => 2 * x, t: "\\mathbf F = (\\sin y,\\ x\\cos y + x^2)" },
      grad: { F: (x, y) => [y, x], k: () => 0, t: "\\mathbf F = (y,\\ x) = \\nabla(xy)" },
    };
    const SH = {
      circle: (th) => 1,
      blob: (th) => 1 + 0.28 * Math.cos(3 * th),
      square: (th) => 1 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))),
    };
    let fk = "spiral", sk = "blob", C = [0.4, 0.2], v;
    const sS = $("#gnSize", root);

    function compute(Fd, rf, s) {
      // line integral along r(θ) = C + s·rf(θ)(cosθ, sinθ), counterclockwise
      const N = 1200;
      let circ = 0;
      const pt = (th) => [C[0] + s * rf(th) * Math.cos(th), C[1] + s * rf(th) * Math.sin(th)];
      for (let k = 0; k < N; k++) {
        const a = pt((k / N) * 2 * PI), b = pt(((k + 1) / N) * 2 * PI), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const f = Fd.F(m[0], m[1]);
        circ += f[0] * (b[0] - a[0]) + f[1] * (b[1] - a[1]);
      }
      // double integral of the k-component of curl, in polar coordinates
      // about the centre (the region is star-shaped): follows the boundary exactly
      const NT = 720, NR = 80;
      let dbl = 0;
      for (let i = 0; i < NT; i++) {
        const th = ((i + 0.5) / NT) * 2 * PI, Rb = s * rf(th), dr = Rb / NR;
        for (let j = 0; j < NR; j++) {
          const r = (j + 0.5) * dr;
          dbl += Fd.k(C[0] + r * Math.cos(th), C[1] + r * Math.sin(th)) * r * dr * ((2 * PI) / NT);
        }
      }
      return [circ, dbl];
    }
    function draw() {
      const Fd = FG[fk], rf = SH[sk], s = +sS.value;
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-3, 3], [-3, 3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      // curl heat inside the region
      const g = K.sample((x, y) => {
        const dx = x - C[0], dy = y - C[1];
        return Math.hypot(dx, dy) <= s * rf(Math.atan2(dy, dx)) ? Fd.k(x, y) : NaN;
      }, v, 140);
      const M = Math.max(Math.abs(g.min), Math.abs(g.max), 1e-6);
      K.heat(ctx, v, g, { min: -M, max: M, alpha: 0.75, transform: (t) => 0.15 + 0.85 * t });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      drawField(ctx, v, Fd.F, { step: 0.6 });
      // boundary with orientation arrows
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let k = 0; k <= 360; k++) { const th = (k / 360) * 2 * PI, r = s * rf(th); const X = v.X(C[0] + r * Math.cos(th)), Y = v.Y(C[1] + r * Math.sin(th)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke(); ctx.restore();
      for (let k = 0; k < 6; k++) {
        const th = (k / 6) * 2 * PI + 0.3, th2 = th + 0.05;
        const p = (q) => [v.X(C[0] + s * rf(q) * Math.cos(q)), v.Y(C[1] + s * rf(q) * Math.sin(q))];
        const a = p(th), b = p(th2);
        K.arrow(ctx, a[0], a[1], a[0] + (b[0] - a[0]) * 4, a[1] + (b[1] - a[1]) * 4, GOLD, 2.4, 10);
      }
      K.dot(ctx, v.X(C[0]), v.Y(C[1]), 4, "#f4ecdb", false);
      const [circ, dbl] = compute(Fd, rf, s);
      $("#gnCirc", root).textContent = fmt(circ, 4);
      $("#gnDbl", root).textContent = fmt(dbl, 4);
      $("#gnDiff", root).textContent = fmt(Math.abs(circ - dbl), 4);
      $("#gnSizeOut", root).textContent = fmt(s, 2);
      tex($("#gnTex", root), Fd.t + ",\\quad \\tfrac{\\partial Q}{\\partial x} - \\tfrac{\\partial P}{\\partial y} = " + { spiral: "2", cubic: "3x^2 + 3y^2", wave: "2x", grad: "0" }[fk]);
    }
    K.drag(c, () => [{ id: "C", any: true, x: v.X(C[0]), y: v.Y(C[1]), r: 40 }], (id, px, py) => {
      C = [clamp(v.ix(px), -1.8, 1.8), clamp(v.iy(py), -1.8, 1.8)];
      draw();
    });
    K.segmented($("#gnField", root), (val) => { fk = val; draw(); });
    K.segmented($("#gnShape", root), (val) => { sk = val; draw(); });
    sS.addEventListener("input", draw);
    draw();
    return { redraw: draw };
  });

  /* ======================================================================
     W6 · Divergence theorem: outward flux = ∭ div F dV
     ====================================================================== */
  K.widget($("#w-gauss"), (root) => {
    const c = $("#gaussCanvas", root);
    const FD = {
      radial: { F: (x, y, z) => [x, y, z], div: () => 3, t: "\\mathbf F = (x,\\ y,\\ z),\\ \\nabla\\!\\cdot\\!\\mathbf F = 3" },
      squares: { F: (x, y, z) => [x * x, y * y, z * z], div: (x, y, z) => 2 * (x + y + z), t: "\\mathbf F = (x^2,\\ y^2,\\ z^2),\\ \\nabla\\!\\cdot\\!\\mathbf F = 2(x+y+z)" },
      swirl: { F: (x, y, z) => [-y, x, 0], div: () => 0, t: "\\mathbf F = (-y,\\ x,\\ 0),\\ \\nabla\\!\\cdot\\!\\mathbf F = 0" },
      up: { F: (x, y, z) => [0, 0, z + 1], div: () => 1, t: "\\mathbf F = (0,\\ 0,\\ z+1),\\ \\nabla\\!\\cdot\\!\\mathbf F = 1" },
    };
    // surfaces as lists of patches {p: centre, n: unit normal, dS, corners}
    function cubePatches(n) {
      const out = [], h = 1 / n;
      const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
      faces.forEach(([ax, sg]) => {
        const [i, j] = [0, 1, 2].filter((k) => k !== ax);
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
          const mk = (u, w) => { const q = [0, 0, 0]; q[ax] = sg > 0 ? 1 : 0; q[i] = u; q[j] = w; return q; };
          const nrm = [0, 0, 0]; nrm[ax] = sg;
          out.push({ p: mk((a + 0.5) * h, (b + 0.5) * h), n: nrm, dS: h * h, corners: [mk(a * h, b * h), mk((a + 1) * h, b * h), mk((a + 1) * h, (b + 1) * h), mk(a * h, (b + 1) * h)] });
        }
      });
      return out;
    }
    function spherePatches(nt, np) {
      const out = [];
      const S = (ph, th) => [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)];
      for (let a = 0; a < np; a++) for (let b = 0; b < nt; b++) {
        const p0 = (a / np) * PI, p1 = ((a + 1) / np) * PI, t0 = (b / nt) * 2 * PI, t1 = ((b + 1) / nt) * 2 * PI;
        const pm = (p0 + p1) / 2, tm = (t0 + t1) / 2, c0 = S(pm, tm);
        out.push({ p: c0, n: c0, dS: (Math.cos(p0) - Math.cos(p1)) * (t1 - t0), corners: [S(p0, t0), S(p1, t0), S(p1, t1), S(p0, t1)] });
      }
      return out;
    }
    const SHAPES = {
      cube: { draw: cubePatches(7), fine: cubePatches(60), centre: [0.5, 0.5, 0.5], scale: 1.1, label: "unit cube [0,1]³",
              vol: (div) => { let s = 0; const n = 30, h = 1 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) s += div((i + 0.5) * h, (j + 0.5) * h, (k + 0.5) * h); return s * h * h * h; } },
      sphere: { draw: spherePatches(28, 14), fine: spherePatches(240, 120), centre: [0, 0, 0], scale: 0.62, label: "unit sphere",
                vol: (div) => { let s = 0; const n = 60; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < 2 * n; k++) { const r = (i + 0.5) / n, ph = ((j + 0.5) / n) * PI, th = ((k + 0.5) / (2 * n)) * 2 * PI; s += div(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)) * r * r * Math.sin(ph) * (1 / n) * (PI / n) * (PI / n); } return s; } },
    };
    let fk = "squares", sk = "cube";
    const st = { yaw: -0.7, pitch: 0.5, auto: true };

    function draw() {
      const Fd = FD[fk], Sh = SHAPES[sk];
      const { ctx, w, h } = K.setup(c);
      const P = K.camera(w / 2, h * 0.5, Math.min(w, h) * 0.5 * Sh.scale, st.yaw, st.pitch);
      const v = (q) => P(q[0] - Sh.centre[0], q[1] - Sh.centre[1], q[2] - Sh.centre[2]);
      let maxFn = 1e-6;
      Sh.draw.forEach((pt) => { const f = Fd.F(...pt.p); pt.fn = f[0] * pt.n[0] + f[1] * pt.n[1] + f[2] * pt.n[2]; maxFn = Math.max(maxFn, Math.abs(pt.fn)); });
      const polys = Sh.draw.map((pt) => {
        const t = pt.fn / maxFn;
        const col = t >= 0 ? K.cmap(0.35 + 0.6 * t) : [70 + 60 * -t, 110 + 60 * -t, 190 + 50 * -t];
        return { pts: pt.corners.map(v), fill: rgba(col, 0.82), stroke: "rgba(7,10,20,.35)", width: 0.6, pt };
      });
      K.paint(ctx, polys);
      // arrows of F on front-facing patches
      const centre = P(0, 0, 0)[2];
      polys.forEach(({ pt, d }) => {
        if (d < centre) return;
        if (Math.random() > (sk === "cube" ? 0.5 : 0.35)) return;
        const f = Fd.F(...pt.p), m = Math.hypot(...f);
        if (m < 1e-6) return;
        const L = 0.18 * Math.tanh(m);
        const a = v(pt.p), b = v([pt.p[0] + (f[0] / m) * L, pt.p[1] + (f[1] / m) * L, pt.p[2] + (f[2] / m) * L]);
        K.arrow(ctx, a[0], a[1], b[0], b[1], "rgba(244,236,219,.85)", 1.2, 5);
      });
      let flux = 0;
      Sh.fine.forEach((pt) => { const f = Fd.F(...pt.p); flux += (f[0] * pt.n[0] + f[1] * pt.n[1] + f[2] * pt.n[2]) * pt.dS; });
      const vol = Sh.vol(Fd.div);
      $("#gsFlux", root).textContent = fmt(flux, 4);
      $("#gsVol", root).textContent = fmt(vol, 4);
      $("#gsDiff", root).textContent = fmt(Math.abs(flux - vol), 4);
      tex($("#gsTex", root), Fd.t);
      $("#gsShapeLabel", root).textContent = Sh.label;
    }
    const drawStable = () => { const r = Math.random; let s = 7; Math.random = () => ((s = (s * 9301 + 49297) % 233280) / 233280); draw(); Math.random = r; };
    K.orbit(c, st, drawStable);
    const kick = K.autoSpin(root, st, () => { st.yaw += 0.003; drawStable(); });
    K.segmented($("#gsField", root), (val) => { fk = val; drawStable(); });
    K.segmented($("#gsShape", root), (val) => { sk = val; drawStable(); });
    drawStable(); kick();
    return { redraw: drawStable };
  });

  /* ======================================================================
     W7 · Stokes' theorem: every cap with the same boundary
     ====================================================================== */
  K.widget($("#w-stokes"), (root) => {
    const c = $("#stokesCanvas", root);
    const FS = {
      swirl: { F: (x, y, z) => [-y, x, 0], curl: () => [0, 0, 2], t: "\\mathbf F = (-y,\\ x,\\ 0)" },
      mixed: { F: (x, y, z) => [z - y, x + z, x * y], curl: (x, y) => [x - 1, 1 - y, 2], t: "\\mathbf F = (z - y,\\ x + z,\\ xy)" },
      cubic: { F: (x, y, z) => [-(y ** 3), x ** 3, z], curl: (x, y) => [0, 0, 3 * x * x + 3 * y * y], t: "\\mathbf F = (-y^3,\\ x^3,\\ z)" },
    };
    let fk = "mixed";
    const st = { yaw: -0.6, pitch: 0.42, auto: true };
    const sH = $("#skH", root);

    // surface z = h(1 - x^2 - y^2) over the unit disc; N = (2hx, 2hy, 1) points up
    function fluxOfCurl(Fd, hgt) {
      const NR = 120, NT = 240;
      let s = 0;
      for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
        const r = (i + 0.5) / NR, th = ((j + 0.5) / NT) * 2 * PI;
        const x = r * Math.cos(th), y = r * Math.sin(th), z = hgt * (1 - r * r);
        const cu = Fd.curl(x, y, z);
        s += (cu[0] * 2 * hgt * x + cu[1] * 2 * hgt * y + cu[2]) * r * (1 / NR) * ((2 * PI) / NT);
      }
      return s;
    }
    function circulation(Fd) {
      const N = 2000;
      let s = 0;
      for (let k = 0; k < N; k++) {
        const t = ((k + 0.5) / N) * 2 * PI;
        const f = Fd.F(Math.cos(t), Math.sin(t), 0);
        s += (-f[0] * Math.sin(t) + f[1] * Math.cos(t)) * ((2 * PI) / N);
      }
      return s;
    }
    function draw() {
      const Fd = FS[fk], hgt = +sH.value;
      const { ctx, w, h } = K.setup(c);
      const P = K.camera(w / 2, h * 0.55, Math.min(w, h) * 0.36, st.yaw, st.pitch);
      const v = (x, y, z) => P(x, y, z * 0.8);
      const NR = 10, NT = 36, polys = [];
      let maxD = 1e-6;
      const cells = [];
      for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
        const r0 = i / NR, r1 = (i + 1) / NR, t0 = (j / NT) * 2 * PI, t1 = ((j + 1) / NT) * 2 * PI;
        const rm = (r0 + r1) / 2, tm = (t0 + t1) / 2, x = rm * Math.cos(tm), y = rm * Math.sin(tm);
        const cu = Fd.curl(x, y, hgt * (1 - rm * rm));
        const dens = cu[0] * 2 * hgt * x + cu[1] * 2 * hgt * y + cu[2];
        maxD = Math.max(maxD, Math.abs(dens));
        cells.push({ r0, r1, t0, t1, dens });
      }
      const Z = (r) => hgt * (1 - r * r);
      cells.forEach(({ r0, r1, t0, t1, dens }) => {
        const q = (r, t) => v(r * Math.cos(t), r * Math.sin(t), Z(r));
        const tt = dens / maxD;
        const col = tt >= 0 ? K.cmap(0.3 + 0.6 * tt) : [70, 110, 200];
        polys.push({ pts: [q(r0, t0), q(r1, t0), q(r1, t1), q(r0, t1)], fill: rgba(col, 0.72), stroke: "rgba(7,10,20,.3)", width: 0.5 });
      });
      K.paint(ctx, polys);
      // boundary circle with orientation
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.shadowColor = "rgba(243,215,145,.7)"; ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let k = 0; k <= 120; k++) { const t = (k / 120) * 2 * PI, q = v(Math.cos(t), Math.sin(t), 0); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.stroke(); ctx.restore();
      for (let k = 0; k < 4; k++) {
        const t = (k / 4) * 2 * PI + 0.4, a = v(Math.cos(t), Math.sin(t), 0), b = v(Math.cos(t + 0.18), Math.sin(t + 0.18), 0);
        K.arrow(ctx, a[0], a[1], b[0], b[1], GOLD, 2.6, 11);
      }
      // a few normals
      [[0, 0], [0.6, 0.3], [0.6, 2.4], [0.6, 4.4]].forEach(([r, t]) => {
        const x = r * Math.cos(t), y = r * Math.sin(t), z = Z(r);
        const N = [2 * hgt * x, 2 * hgt * y, 1], m = Math.hypot(...N);
        const a = v(x, y, z), b = v(x + (N[0] / m) * 0.35, y + (N[1] / m) * 0.35, z + (N[2] / m) * 0.35);
        K.arrow(ctx, a[0], a[1], b[0], b[1], "rgba(244,236,219,.9)", 1.5, 6);
      });
      const circ = circulation(Fd), flux = fluxOfCurl(Fd, hgt);
      $("#skCirc", root).textContent = fmt(circ, 4);
      $("#skFlux", root).textContent = fmt(flux, 4);
      $("#skDiff", root).textContent = fmt(Math.abs(circ - flux), 4);
      $("#skHOut", root).textContent = fmt(hgt, 2);
      tex($("#skTex", root), Fd.t);
    }
    K.orbit(c, st, draw);
    const kick = K.autoSpin(root, st, () => { st.yaw += 0.003; draw(); });
    K.segmented($("#skField", root), (val) => { fk = val; draw(); });
    sH.addEventListener("input", draw);
    draw(); kick();
    return { redraw: draw };
  });
})();
