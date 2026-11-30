/* ==========================================================================
   Module 1: live graphs
   W1 surface & level curves · W2 partial-derivative slices · W3 total
   differential · W4 Jacobian of polar map · W5 Taylor error map ·
   W6 critical points & gradient paths · W7 Lagrange multipliers ·
   W8 travelling-wave PDE
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, $$, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)";

  const tex = (el, s) => {
    if (!el) return;
    if (window.katex) katex.render(s, el, { throwOnError: false });
    else el.textContent = s;
  };
  const D = {
    fx: (f, x, y, h = 1e-4) => (f(x + h, y) - f(x - h, y)) / (2 * h),
    fy: (f, x, y, h = 1e-4) => (f(x, y + h) - f(x, y - h)) / (2 * h),
    fxx: (f, x, y, h = 1e-3) => (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h * h),
    fyy: (f, x, y, h = 1e-3) => (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h),
    fxy: (f, x, y, h = 1e-3) => (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h),
  };
  const pos = (canvas, e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sgnTerm = (c, s, first) => {
    const a = Math.abs(c);
    if (a < 5e-4) return "";
    const sign = c < 0 ? "-" : first ? "" : "+";
    return `${sign}${a.toFixed(2)}${s}`;
  };

  /* ======================================================================
     W1 · Surface and level curves
     ====================================================================== */
  K.widget($("#w-surface"), (root) => {
    const c3 = $("#surf3d", root), c2 = $("#surfContour", root);
    const F = {
      bowl: { f: (x, y) => x * x + y * y, r: [-2, 2], t: "f(x,y)=x^2+y^2" },
      saddle: { f: (x, y) => x * x - y * y, r: [-2, 2], t: "f(x,y)=x^2-y^2" },
      waves: { f: (x, y) => Math.sin(x) * Math.cos(y), r: [-3.2, 3.2], t: "f(x,y)=\\sin x\\,\\cos y" },
      plate: {
        f: (x, y) => 20 + 80 * Math.exp(-((x - 0.7) ** 2 + (y + 0.4) ** 2) / 1.4) + 45 * Math.exp(-((x + 1.3) ** 2 + (y - 1.1) ** 2) / 0.7),
        r: [-3, 3], t: "T(x,y)\\ \\text{(°C on a plate)}",
      },
    };
    let key = "bowl", yaw = -0.75, pitch = 0.6, auto = !K.reduceMotion, cFrac = 0.3, mesh, hover = null, raf = null, visible = true;
    const slider = $("#surfLevel", root), out = $("#surfLevelOut", root);

    function build() {
      const { f, r } = F[key], N = 38;
      const z = new Float64Array((N + 1) * (N + 1));
      let zmin = Infinity, zmax = -Infinity;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const x = r[0] + ((r[1] - r[0]) * i) / N, y = r[0] + ((r[1] - r[0]) * j) / N;
        const v = f(x, y); z[j * (N + 1) + i] = v; zmin = Math.min(zmin, v); zmax = Math.max(zmax, v);
      }
      mesh = { N, z, zmin, zmax, r };
      tex($("#surfTex", root), F[key].t);
    }
    const L = () => mesh.zmin + (mesh.zmax - mesh.zmin) * cFrac;

    function draw3d() {
      const { ctx, w, h } = K.setup(c3);
      const S = Math.min(w, h) * 0.37, cx = w / 2, cy = h * 0.55;
      const ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const P = (X, Y, Z) => { const x1 = X * ca - Y * sa, y1 = X * sa + Y * ca; return [cx + x1 * S, cy - (y1 * sp + Z * cp) * S, -y1 * cp + Z * sp]; };
      const { N, z, zmin, zmax } = mesh;
      const zn = (v) => (v - zmin) / (zmax - zmin || 1);
      const Zw = (v) => (zn(v) - 0.5) * 1.15;
      const W = (i) => (i / N) * 2 - 1;
      const floor = -0.75;

      // floor box
      ctx.strokeStyle = "rgba(227,194,122,0.2)"; ctx.lineWidth = 1;
      ctx.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([X, Y], k) => { const p = P(X, Y, floor); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
      ctx.stroke();

      // level curve, marching squares on the mesh
      const lev = L();
      const segs = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const a = z[j * (N + 1) + i], b = z[j * (N + 1) + i + 1], c = z[(j + 1) * (N + 1) + i + 1], d = z[(j + 1) * (N + 1) + i];
        const pts = [];
        const edge = (p, q, x0, y0, x1, y1) => { if ((p > lev) !== (q > lev)) { const t = (lev - p) / (q - p); pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } };
        edge(a, b, W(i), W(j), W(i + 1), W(j));
        edge(b, c, W(i + 1), W(j), W(i + 1), W(j + 1));
        edge(d, c, W(i), W(j + 1), W(i + 1), W(j + 1));
        edge(a, d, W(i), W(j), W(i), W(j + 1));
        if (pts.length >= 2) segs.push([pts[0], pts[1]]);
        if (pts.length === 4) segs.push([pts[2], pts[3]]);
      }
      // projection of level curve on the floor
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(243,215,145,0.55)"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      segs.forEach(([p, q]) => { const A = P(p[0], p[1], floor), B = P(q[0], q[1], floor); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); });
      ctx.stroke(); ctx.restore();

      // surface quads, painter's algorithm
      const V = new Array((N + 1) * (N + 1));
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) V[j * (N + 1) + i] = P(W(i), W(j), Zw(z[j * (N + 1) + i]));
      const quads = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = [j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i];
        quads.push({ k, d: (V[k[0]][2] + V[k[1]][2] + V[k[2]][2] + V[k[3]][2]) / 4, t: (zn(z[k[0]]) + zn(z[k[2]])) / 2 });
      }
      quads.sort((a, b) => a.d - b.d);
      ctx.lineWidth = 0.6;
      quads.forEach(({ k, t }) => {
        const c = K.cmap(0.18 + t * 0.8);
        ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0.94)`;
        ctx.strokeStyle = "rgba(7,10,20,0.35)";
        ctx.beginPath();
        k.forEach((q, n) => (n ? ctx.lineTo(V[q][0], V[q][1]) : ctx.moveTo(V[q][0], V[q][1])));
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });

      // level curve on the surface
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.shadowColor = "rgba(243,215,145,.7)"; ctx.shadowBlur = 8;
      ctx.beginPath();
      const Zl = Zw(lev);
      segs.forEach(([p, q]) => { const A = P(p[0], p[1], Zl), B = P(q[0], q[1], Zl); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); });
      ctx.stroke(); ctx.restore();

      // axis labels
      ctx.font = "italic 14px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.8)"; ctx.textAlign = "center";
      let p = P(1.18, -1, floor); ctx.fillText("x", p[0], p[1]);
      p = P(-1, 1.18, floor); ctx.fillText("y", p[0], p[1]);
      p = P(-1, -1, 0.75); ctx.fillText("z", p[0], p[1]);
    }

    function draw2d() {
      const { ctx, w, h } = K.setup(c2);
      const r = mesh.r;
      const v = K.view(w, h, r, r, { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const g = K.sample(F[key].f, v, 110);
      K.heat(ctx, v, g, { alpha: 0.75 });
      K.contours(ctx, v, g, K.levels(g, 12), () => ({ color: "rgba(7,10,20,0.45)", width: 1 }));
      K.contours(ctx, v, g, [L()], () => ({ color: GOLD, width: 2.6 }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      if (hover && v.inside(hover[0], hover[1])) {
        const x = v.ix(hover[0]), y = v.iy(hover[1]);
        K.dot(ctx, hover[0], hover[1], 4);
        K.label(ctx, `f(${fmt(x, 2)}, ${fmt(y, 2)}) = ${fmt(F[key].f(x, y), 2)}`, Math.min(hover[0] + 12, w - 170), hover[1] - 16);
      }
    }

    function redraw() { draw3d(); draw2d(); out.textContent = fmt(L(), 2); }

    function loop() {
      if (!auto || !visible) { raf = null; return; }
      yaw += 0.0035; draw3d();
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (auto && visible && !raf) raf = requestAnimationFrame(loop); }

    let dragging = null;
    c3.addEventListener("pointerdown", (e) => { dragging = pos(c3, e); auto = false; c3.setPointerCapture(e.pointerId); });
    c3.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const p = pos(c3, e);
      yaw -= (p[0] - dragging[0]) * 0.01;
      pitch = clamp(pitch + (p[1] - dragging[1]) * 0.008, 0.08, 1.5);
      dragging = p; draw3d();
    });
    c3.addEventListener("pointerup", () => (dragging = null));
    c2.addEventListener("pointermove", (e) => { hover = pos(c2, e); draw2d(); });
    c2.addEventListener("pointerleave", () => { hover = null; draw2d(); });

    K.segmented($("#surfSeg", root), (val) => { key = val; build(); redraw(); });
    slider.addEventListener("input", () => { cFrac = slider.value / 100; redraw(); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(root);

    build(); redraw(); kick();
    return { redraw };
  });

  /* ======================================================================
     W2 · Partial derivatives as slopes of slices
     ====================================================================== */
  K.widget($("#w-partial"), (root) => {
    const cm = $("#partialMap", root), cs = $("#partialSlices", root);
    const f = (x, y) => Math.sin(x) * Math.cos(y);
    const fx = (x, y) => Math.cos(x) * Math.cos(y);
    const fy = (x, y) => -Math.sin(x) * Math.sin(y);
    let P = [0.8, 0.6], vmap;

    function drawMap() {
      const { ctx, w, h } = K.setup(cm);
      vmap = K.view(w, h, [-3.2, 3.2], [-3.2, 3.2], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const v = vmap, g = K.sample(f, v, 100);
      K.heat(ctx, v, g, { alpha: 0.7 });
      K.contours(ctx, v, g, K.levels(g, 10), () => ({ color: "rgba(7,10,20,0.5)" }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      const [x0, y0] = P;
      ctx.save(); ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]);
      ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.moveTo(v.l, v.Y(y0)); ctx.lineTo(v.l + v.w, v.Y(y0)); ctx.stroke();
      ctx.strokeStyle = CREAM; ctx.beginPath(); ctx.moveTo(v.X(x0), v.t); ctx.lineTo(v.X(x0), v.t + v.h); ctx.stroke();
      ctx.restore();
      K.dot(ctx, v.X(x0), v.Y(y0), 6);
      K.label(ctx, "drag me", v.X(x0) + 14, v.Y(y0) - 16, { color: "#a9a394", font: "11px Inter" });
    }

    function drawSlices() {
      const { ctx, w, h } = K.setup(cs);
      const [x0, y0] = P;
      const half = h / 2;
      const top = K.view(w, half, [-3.2, 3.2], [-1.25, 1.25], { pad: { l: 34, r: 12, t: 30, b: 24 } });
      const bot = K.view(w, half, [-3.2, 3.2], [-1.25, 1.25], { pad: { l: 34, r: 12, t: 30, b: 24 } });
      // top: z = f(x, y0)
      K.axes(ctx, top, { xLabel: "x", yLabel: "z" });
      K.curve(ctx, top, (x) => f(x, y0), { color: GOLD, width: 2.2, glow: true });
      const s1 = fx(x0, y0);
      K.curve(ctx, top, (x) => f(x0, y0) + s1 * (x - x0), { color: "rgba(244,236,219,.75)", width: 1.4, dash: [5, 4], from: x0 - 1.2, to: x0 + 1.2 });
      K.dot(ctx, top.X(x0), top.Y(f(x0, y0)), 5);
      K.label(ctx, `slice y = ${fmt(y0)} · slope = fx = ${fmt(s1, 3)}`, 40, 14, { color: GOLD, font: "11.5px Inter" });
      // bottom: z = f(x0, y)
      ctx.save(); ctx.translate(0, half);
      ctx.strokeStyle = "rgba(227,194,122,.14)"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.stroke();
      K.axes(ctx, bot, { xLabel: "y", yLabel: "z" });
      K.curve(ctx, bot, (y) => f(x0, y), { color: CREAM, width: 2.2 });
      const s2 = fy(x0, y0);
      K.curve(ctx, bot, (y) => f(x0, y0) + s2 * (y - y0), { color: "rgba(243,215,145,.85)", width: 1.4, dash: [5, 4], from: y0 - 1.2, to: y0 + 1.2 });
      K.dot(ctx, bot.X(y0), bot.Y(f(x0, y0)), 5, "#f4ecdb");
      K.label(ctx, `slice x = ${fmt(x0)} · slope = fy = ${fmt(s2, 3)}`, 40, 14, { color: "#f4ecdb", font: "11.5px Inter" });
      ctx.restore();

      $("#pP", root).textContent = `(${fmt(x0)}, ${fmt(y0)})`;
      $("#pF", root).textContent = fmt(f(x0, y0), 3);
      $("#pFx", root).textContent = fmt(s1, 3);
      $("#pFy", root).textContent = fmt(s2, 3);
    }

    const redraw = () => { drawMap(); drawSlices(); };
    K.drag(cm, () => [{ id: "P", x: vmap.X(P[0]), y: vmap.Y(P[1]), r: 30 }, { id: "P", any: true, x: -1e4, y: -1e4 }], (id, px, py) => {
      P = [clamp(vmap.ix(px), -3.2, 3.2), clamp(vmap.iy(py), -3.2, 3.2)];
      redraw();
    });
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W3 · Total differential vs exact change
     ====================================================================== */
  K.widget($("#w-diff"), (root) => {
    const c = $("#diffCanvas", root);
    const F = {
      diag: { f: (x, y) => Math.hypot(x, y), p: [3, 4], name: "diagonal √(x²+y²) at (3, 4)" },
      area: { f: (x, y) => x * y, p: [2, 3], name: "area xy at (2, 3)" },
    };
    let key = "diag";
    const sx = $("#dxSlider", root), sy = $("#dySlider", root);

    function redraw() {
      const { f, p } = F[key];
      const dx = +sx.value, dy = +sy.value;
      $("#dxOut", root).textContent = fmt(dx, 2);
      $("#dyOut", root).textContent = fmt(dy, 2);
      const f0 = f(p[0], p[1]);
      const df = D.fx(f, p[0], p[1]) * dx + D.fy(f, p[0], p[1]) * dy;
      const g = (t) => f(p[0] + t * dx, p[1] + t * dy);
      const Lt = (t) => f0 + t * df;
      const Df = g(1) - f0;

      const { ctx, w, h } = K.setup(c);
      let lo = Infinity, hi = -Infinity;
      for (let t = -0.4; t <= 1.4; t += 0.02) { lo = Math.min(lo, g(t), Lt(t)); hi = Math.max(hi, g(t), Lt(t)); }
      if (hi - lo < 0.5) { const m = (hi + lo) / 2; lo = m - 0.25; hi = m + 0.25; }
      const pad = (hi - lo) * 0.15;
      const v = K.view(w, h, [-0.4, 1.4], [lo - pad, hi + pad], { pad: { l: 48, r: 18, t: 30, b: 30 } });
      K.axes(ctx, v, { xLabel: "t", stepX: 0.5 });
      K.curve(ctx, v, Lt, { color: "rgba(244,236,219,.7)", width: 1.6, dash: [6, 5] });
      K.curve(ctx, v, g, { color: GOLD, width: 2.4, glow: true });
      // markers
      ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.25)"; ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(v.X(1), v.t); ctx.lineTo(v.X(1), v.t + v.h); ctx.moveTo(v.X(0), v.t); ctx.lineTo(v.X(0), v.t + v.h); ctx.stroke(); ctx.restore();
      K.dot(ctx, v.X(0), v.Y(f0), 5);
      K.dot(ctx, v.X(1), v.Y(g(1)), 5);
      K.dot(ctx, v.X(1), v.Y(Lt(1)), 4.5, "#f4ecdb", false);
      ctx.save(); ctx.strokeStyle = "#e3c27a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(v.X(1) + 10, v.Y(g(1))); ctx.lineTo(v.X(1) + 10, v.Y(Lt(1))); ctx.stroke(); ctx.restore();
      K.label(ctx, "exact f along the step", v.l + 8, v.t - 12, { color: GOLD, font: "11.5px Inter", bg: false });
      K.label(ctx, "- - linear (tangent) model", v.l + 170, v.t - 12, { color: "#a9a394", font: "11.5px Inter", bg: false });
      K.label(ctx, "t = 0 : start", v.X(0) - 8, v.t + v.h - 12, { font: "11px Inter", color: "#a9a394", align: "right" });
      K.label(ctx, "t = 1 : after (dx, dy)", v.X(1) + 8, v.t + v.h - 12, { font: "11px Inter", color: "#a9a394" });

      $("#dExact", root).textContent = fmt(Df, 4);
      $("#dLin", root).textContent = fmt(df, 4);
      $("#dErr", root).textContent = fmt(Math.abs(Df - df), 4);
      $("#dRel", root).textContent = Df !== 0 ? fmt((Math.abs(Df - df) / Math.abs(f0)) * 100, 3) + " %" : "—";
      $("#dNote", root).textContent = key === "area"
        ? `For f = xy the error is exactly dx·dy = ${fmt(dx * dy, 4)}: the small corner rectangle the differential leaves out.`
        : "Halve both dx and dy: the error drops to about a quarter. The error is second-order small.";
    }
    K.segmented($("#diffSeg", root), (val) => { key = val; redraw(); });
    [sx, sy].forEach((s) => s.addEventListener("input", redraw));
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W4 · Jacobian of the polar map
     ====================================================================== */
  K.widget($("#w-jacobian"), (root) => {
    const cl = $("#jacRT", root), cr = $("#jacXY", root);
    let r0 = 1.6, th0 = 0.7, vl;
    const size = $("#jacSize", root);
    const cell = () => { const s = +size.value; return [0.7 * s, 0.9 * s]; };

    function redraw() {
      const [dr, dth] = cell();
      // left: (θ, r) plane
      {
        const { ctx, w, h } = K.setup(cl);
        vl = K.view(w, h, [0, 2 * Math.PI], [0, 3.2], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        const v = vl;
        K.axes(ctx, v, { xLabel: "θ", yLabel: "r", stepX: Math.PI / 2, piX: true });
        ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.16)"; ctx.beginPath();
        for (let r = 0.5; r <= 3; r += 0.5) { ctx.moveTo(v.X(0), v.Y(r)); ctx.lineTo(v.X(2 * Math.PI), v.Y(r)); }
        for (let t = 0; t <= 2 * Math.PI + 1e-6; t += Math.PI / 6) { ctx.moveTo(v.X(t), v.Y(0)); ctx.lineTo(v.X(t), v.Y(3)); }
        ctx.stroke(); ctx.restore();
        ctx.fillStyle = "rgba(227,194,122,.45)"; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.rect(v.X(th0), v.Y(r0 + dr), v.X(th0 + dth) - v.X(th0), v.Y(r0) - v.Y(r0 + dr)); ctx.fill(); ctx.stroke();
        K.dot(ctx, v.X(th0), v.Y(r0), 5);
        K.label(ctx, "Δr·Δθ", v.X(th0 + dth / 2), v.Y(r0 + dr / 2), { align: "center", font: "11px JetBrains Mono" });
      }
      // right: image in (x, y)
      {
        const { ctx, w, h } = K.setup(cr);
        const v = K.view(w, h, [-3.3, 3.3], [-3.3, 3.3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
        ctx.save(); ctx.strokeStyle = "rgba(227,194,122,.16)"; ctx.beginPath();
        for (let r = 0.5; r <= 3; r += 0.5) { ctx.moveTo(v.X(r), v.Y(0)); ctx.arc(v.X(0), v.Y(0), v.X(r) - v.X(0), 0, Math.PI * 2); }
        for (let t = 0; t < 2 * Math.PI; t += Math.PI / 6) { ctx.moveTo(v.X(0), v.Y(0)); ctx.lineTo(v.X(3 * Math.cos(t)), v.Y(3 * Math.sin(t))); }
        ctx.stroke(); ctx.restore();
        ctx.fillStyle = "rgba(227,194,122,.45)"; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
        ctx.beginPath();
        const n = 30;
        for (let k = 0; k <= n; k++) { const t = th0 + (dth * k) / n; const X = v.X(r0 * Math.cos(t)), Y = v.Y(r0 * Math.sin(t)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
        for (let k = n; k >= 0; k--) { const t = th0 + (dth * k) / n; ctx.lineTo(v.X((r0 + dr) * Math.cos(t)), v.Y((r0 + dr) * Math.sin(t))); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        K.dot(ctx, v.X(r0 * Math.cos(th0)), v.Y(r0 * Math.sin(th0)), 5);
      }
      const A1 = dr * dth;
      const A2 = 0.5 * dth * ((r0 + dr) ** 2 - r0 ** 2);
      $("#jR", root).textContent = fmt(r0, 2);
      $("#jA1", root).textContent = fmt(A1, 4);
      $("#jA2", root).textContent = fmt(A2, 4);
      $("#jRatio", root).textContent = fmt(A2 / A1, 3);
      $("#jJ", root).textContent = fmt(r0, 3);
      $("#jSizeOut", root).textContent = `Δr = ${fmt(dr, 2)}, Δθ = ${fmt(dth, 2)}`;
    }
    K.drag(cl, () => [{ id: "c", any: true, x: vl.X(th0), y: vl.Y(r0), r: 40 }], (id, px, py) => {
      const [dr, dth] = cell();
      th0 = clamp(vl.ix(px), 0, 2 * Math.PI - dth);
      r0 = clamp(vl.iy(py), 0.05, 3.2 - dr);
      redraw();
    });
    size.addEventListener("input", redraw);
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W5 · Taylor approximation error map
     ====================================================================== */
  K.widget($("#w-taylor"), (root) => {
    const c = $("#taylorCanvas", root);
    const F = {
      expsin: { f: (x, y) => Math.exp(x) * Math.sin(y), r: [-2, 2], t: "f = e^{x}\\sin y" },
      bump: { f: (x, y) => 1 / (1 + x * x + y * y), r: [-2.5, 2.5], t: "f = \\dfrac{1}{1+x^2+y^2}" },
    };
    let key = "expsin", order = 2, A = [0, 0], hover = null, v;

    function coeffs() {
      const { f } = F[key], [a, b] = A;
      return { f0: f(a, b), fx: D.fx(f, a, b), fy: D.fy(f, a, b), fxx: D.fxx(f, a, b), fxy: D.fxy(f, a, b), fyy: D.fyy(f, a, b) };
    }
    function T(C, x, y) {
      const h = x - A[0], k = y - A[1];
      let t = C.f0 + C.fx * h + C.fy * k;
      if (order === 2) t += 0.5 * (C.fxx * h * h + 2 * C.fxy * h * k + C.fyy * k * k);
      return t;
    }

    function redraw() {
      const { ctx, w, h } = K.setup(c);
      const { f, r } = F[key];
      v = K.view(w, h, r, r, { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const C = coeffs();
      const errLog = (x, y) => Math.log10(Math.abs(f(x, y) - T(C, x, y)) + 1e-6);
      const g = K.sample(errLog, v, 120);
      K.heat(ctx, v, g, { min: -4, max: 0.5, transform: (t) => 1 - t, alpha: 0.9 });
      K.contours(ctx, v, g, [-2], () => ({ color: GOLD, width: 2 }));
      K.contours(ctx, v, g, [-1], () => ({ color: "rgba(244,236,219,.75)", width: 1.4, dash: [5, 4] }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      K.dot(ctx, v.X(A[0]), v.Y(A[1]), 6);
      K.label(ctx, "expansion point (a, b), drag me", v.X(A[0]) + 14, v.Y(A[1]) - 18, { font: "11px Inter", color: "#a9a394" });
      if (hover && v.inside(hover[0], hover[1])) {
        const x = v.ix(hover[0]), y = v.iy(hover[1]);
        const e = Math.abs(f(x, y) - T(C, x, y));
        K.label(ctx, `error ${e < 1e-4 ? "< 0.0001" : fmt(e, 4)}`, Math.min(hover[0] + 12, w - 120), hover[1] + 18, { font: "11.5px JetBrains Mono" });
      }
      $("#tA", root).textContent = `(${fmt(A[0])}, ${fmt(A[1])})`;
      let s = `T_${order} = ` + (sgnTerm(C.f0, "", true) || "0") + sgnTerm(C.fx, "\\,h", false) + sgnTerm(C.fy, "\\,k", false);
      if (order === 2) s += sgnTerm(C.fxx / 2, "\\,h^2", false) + sgnTerm(C.fxy, "\\,hk", false) + sgnTerm(C.fyy / 2, "\\,k^2", false);
      tex($("#tPoly", root), s);
      tex($("#tFunc", root), F[key].t);
    }
    K.drag(c, () => [{ id: "A", x: v.X(A[0]), y: v.Y(A[1]), r: 30 }], (id, px, py) => {
      const r = F[key].r;
      A = [clamp(v.ix(px), r[0], r[1]), clamp(v.iy(py), r[0], r[1])];
      redraw();
    });
    c.addEventListener("pointermove", (e) => { hover = pos(c, e); redraw(); });
    c.addEventListener("pointerleave", () => { hover = null; redraw(); });
    K.segmented($("#taylorOrder", root), (val) => { order = +val; redraw(); });
    K.segmented($("#taylorFunc", root), (val) => { key = val; A = [0, 0]; redraw(); });
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W6 · Critical points, second-derivative test, gradient paths
     ====================================================================== */
  K.widget($("#w-crit"), (root) => {
    const c = $("#critCanvas", root);
    const f = (x, y) => x ** 3 + y ** 3 - 3 * x - 12 * y + 20;
    const g = (x, y) => [3 * x * x - 3, 3 * y * y - 12];
    const CP = [
      { p: [1, 2], kind: "min", lab: "min · f = 2" },
      { p: [-1, -2], kind: "max", lab: "max · f = 38" },
      { p: [1, -2], kind: "saddle", lab: "saddle · f = 34" },
      { p: [-1, 2], kind: "saddle", lab: "saddle · f = 6" },
    ];
    let P = [0.2, 0.6], path = [], anim = null, v;

    function redraw() {
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-2.6, 2.6], [-3.6, 3.6], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const s = K.sample(f, v, 110);
      K.heat(ctx, v, s, { alpha: 0.7 });
      const lv = []; for (let k = -40; k <= 80; k += 4) lv.push(k);
      K.contours(ctx, v, s, lv, () => ({ color: "rgba(7,10,20,0.5)" }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      CP.forEach(({ p, kind, lab }) => {
        const X = v.X(p[0]), Y = v.Y(p[1]);
        ctx.save();
        ctx.strokeStyle = kind === "saddle" ? CREAM : GOLD; ctx.lineWidth = 2;
        if (kind === "saddle") { ctx.beginPath(); ctx.moveTo(X - 6, Y - 6); ctx.lineTo(X + 6, Y + 6); ctx.moveTo(X + 6, Y - 6); ctx.lineTo(X - 6, Y + 6); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(X, Y, 6, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
        K.label(ctx, lab, X + 12, Y, { font: "11px Inter" });
      });
      if (path.length > 1) {
        ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.shadowColor = "rgba(243,215,145,.6)"; ctx.shadowBlur = 8;
        ctx.beginPath(); path.forEach(([x, y], k) => (k ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y)))); ctx.stroke(); ctx.restore();
      }
      // probe with gradient arrow
      const [x, y] = P, gr = g(x, y), gm = Math.hypot(gr[0], gr[1]);
      if (gm > 1e-6) {
        const L = Math.min(50, 10 + gm * 4);
        K.arrow(ctx, v.X(x), v.Y(y), v.X(x) + (gr[0] / gm) * L, v.Y(y) - (gr[1] / gm) * L, "rgba(244,236,219,.85)", 1.6);
      }
      K.dot(ctx, v.X(x), v.Y(y), 6);

      const r = 6 * x, s2 = 0, t = 6 * y, Dd = r * t - s2 * s2;
      $("#cP", root).textContent = `(${fmt(x)}, ${fmt(y)})`;
      $("#cF", root).textContent = fmt(f(x, y), 3);
      $("#cG", root).textContent = `(${fmt(gr[0], 2)}, ${fmt(gr[1], 2)})`;
      $("#cRST", root).textContent = `${fmt(r, 2)}, ${fmt(s2, 0)}, ${fmt(t, 2)}`;
      $("#cD", root).textContent = fmt(Dd, 2);
      const near = CP.find(({ p }) => Math.hypot(p[0] - x, p[1] - y) < 0.06);
      $("#cVerdict", root).textContent = near
        ? `Stationary point (${near.p[0]}, ${near.p[1]}): D = ${fmt(36 * near.p[0] * near.p[1], 0)} → ${near.kind === "min" ? "minimum (D > 0, fxx > 0)" : near.kind === "max" ? "maximum (D > 0, fxx < 0)" : "saddle point (D < 0)"}`
        : gm < 0.15 ? "Almost stationary: gradient ≈ 0" : "Not stationary: the gradient (white arrow) is not zero here.";
    }

    function run(dir) {
      cancelAnimationFrame(anim);
      let [x, y] = P; path = [[x, y]];
      let it = 0;
      const step = () => {
        for (let k = 0; k < 6; k++) {
          const gr = g(x, y), m = Math.hypot(gr[0], gr[1]);
          if (m < 1e-3 || it++ > 4000) { finish(); return; }
          const h = Math.min(0.02, 0.02 * m);
          x += dir * (gr[0] / m) * h; y += dir * (gr[1] / m) * h;
          if (Math.abs(x) > 2.6 || Math.abs(y) > 3.6) { finish(); return; }
          path.push([x, y]);
        }
        P = [x, y]; redraw();
        anim = requestAnimationFrame(step);
      };
      const finish = () => { P = [x, y]; redraw(); };
      if (K.reduceMotion) { while (it < 4000) { const gr = g(x, y), m = Math.hypot(gr[0], gr[1]); if (m < 1e-3 || Math.abs(x) > 2.6 || Math.abs(y) > 3.6) break; const h = Math.min(0.02, 0.02 * m); x += dir * (gr[0] / m) * h; y += dir * (gr[1] / m) * h; path.push([x, y]); it++; } finish(); }
      else anim = requestAnimationFrame(step);
    }

    K.drag(c, () => [{ id: "P", any: true, x: v.X(P[0]), y: v.Y(P[1]), r: 30 }], (id, px, py) => {
      cancelAnimationFrame(anim); path = [];
      P = [clamp(v.ix(px), -2.6, 2.6), clamp(v.iy(py), -3.6, 3.6)];
      redraw();
    });
    $("#critDown", root).addEventListener("click", () => run(-1));
    $("#critUp", root).addEventListener("click", () => run(1));
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W7 · Lagrange multipliers: maximise xy on an ellipse
     ====================================================================== */
  K.widget($("#w-lagrange"), (root) => {
    const c = $("#lagCanvas", root);
    const sa = $("#lagA", root), sb = $("#lagB", root);
    let th = 0.35, v;
    const f = (x, y) => x * y;

    function redraw() {
      const a = +sa.value, b = +sb.value;
      $("#lagAOut", root).textContent = fmt(a, 2);
      $("#lagBOut", root).textContent = fmt(b, 2);
      const { ctx, w, h } = K.setup(c);
      v = K.view(w, h, [-3.4, 3.4], [-3.4, 3.4], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const s = K.sample(f, v, 100);
      K.heat(ctx, v, s, { min: -6, max: 6, alpha: 0.55 });
      const lv = []; for (let k = -6; k <= 6; k += 0.75) if (Math.abs(k) > 1e-9) lv.push(k);
      K.contours(ctx, v, s, lv, () => ({ color: "rgba(7,10,20,.45)" }));
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });

      const x = a * Math.cos(th), y = b * Math.sin(th), fP = f(x, y);
      // level curve through P (tangency picture)
      K.contours(ctx, v, s, [fP], () => ({ color: "rgba(244,236,219,.8)", width: 1.6, dash: [6, 4] }));
      // constraint
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.shadowColor = "rgba(243,215,145,.6)"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.ellipse(v.X(0), v.Y(0), v.X(a) - v.X(0), v.Y(0) - v.Y(b), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      // optimum markers
      [[1, 1, "max"], [-1, -1, "max"], [1, -1, "min"], [-1, 1, "min"]].forEach(([sx, sy, k]) => {
        const X = v.X((sx * a) / Math.SQRT2), Y = v.Y((sy * b) / Math.SQRT2);
        ctx.save(); ctx.strokeStyle = k === "max" ? GOLD : CREAM; ctx.lineWidth = 1.5; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.arc(X, Y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });
      // gradients
      const gf = [y, x], gg = [(2 * x) / (a * a), (2 * y) / (b * b)];
      const nf = Math.hypot(...gf), ng = Math.hypot(...gg);
      const X0 = v.X(x), Y0 = v.Y(y);
      if (nf > 1e-6) K.arrow(ctx, X0, Y0, X0 + (gf[0] / nf) * 58, Y0 - (gf[1] / nf) * 58, GOLD, 2.4);
      K.arrow(ctx, X0, Y0, X0 + (gg[0] / ng) * 44, Y0 - (gg[1] / ng) * 44, "rgba(244,236,219,.9)", 2);
      K.dot(ctx, X0, Y0, 6.5);
      K.label(ctx, "∇f", X0 + (gf[0] / (nf || 1)) * 66, Y0 - (gf[1] / (nf || 1)) * 66, { color: GOLD, font: "12px Inter", align: "center" });
      K.label(ctx, "∇g", X0 + (gg[0] / ng) * 54, Y0 - (gg[1] / ng) * 54, { color: "#f4ecdb", font: "12px Inter", align: "center" });

      const cross = (gf[0] * gg[1] - gf[1] * gg[0]) / ((nf || 1) * ng);
      const ang = (Math.asin(clamp(Math.abs(cross), 0, 1)) * 180) / Math.PI;
      $("#lP", root).textContent = `(${fmt(x)}, ${fmt(y)})`;
      $("#lF", root).textContent = fmt(fP, 3);
      $("#lAng", root).textContent = fmt(ang, 1) + "°";
      $("#lMax", root).textContent = fmt((a * b) / 2, 3);
      const verdict = $("#lVerdict", root);
      if (ang < 1.5) {
        const lam = nf / ng * Math.sign(gf[0] * gg[0] + gf[1] * gg[1]);
        verdict.textContent = `∇f ∥ ∇g with λ ≈ ${fmt(lam, 3)}. The level curve touches the constraint: this is a ${fP > 0 ? "maximum" : "minimum"}.`;
        verdict.style.opacity = 1;
      } else {
        verdict.textContent = "Gradients not parallel. Slide P along the ellipse in the direction that increases f.";
        verdict.style.opacity = 0.75;
      }
    }
    K.drag(c, () => {
      const a = +sa.value, b = +sb.value;
      return [{ id: "P", any: true, x: v.X(a * Math.cos(th)), y: v.Y(b * Math.sin(th)), r: 30 }];
    }, (id, px, py) => {
      const a = +sa.value, b = +sb.value;
      th = Math.atan2(v.iy(py) / b, v.ix(px) / a);
      redraw();
    });
    [sa, sb].forEach((s) => s.addEventListener("input", redraw));
    $("#lagSnap", root).addEventListener("click", () => { th = Math.PI / 4; redraw(); });
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W8 · Travelling wave u = F(x − ct) solves u_t + c u_x = 0
     ====================================================================== */
  K.widget($("#w-wave"), (root) => {
    const cu = $("#waveU", root), cxt = $("#waveXT", root);
    const sc = $("#waveC", root);
    const P = {
      pulse: { F: (s) => Math.exp(-s * s), t: "F(s)=e^{-s^2}" },
      front: { F: (s) => 0.5 * (1 - Math.tanh(1.5 * s)), t: "F(s)=\\tfrac12\\,(1-\\tanh 1.5s)" },
      packet: { F: (s) => Math.exp(-s * s / 2) * Math.cos(4 * s), t: "F(s)=e^{-s^2/2}\\cos 4s" },
    };
    let key = "pulse", t = 0, playing = !K.reduceMotion, raf = null, last = null, visible = false;
    const TMAX = 4;
    const btn = $("#wavePlay", root);

    function redraw() {
      const c = +sc.value, F = P[key].F;
      $("#waveCOut", root).textContent = fmt(c, 2);
      const u = (x, tt) => F(x - c * tt);
      // profile
      {
        const { ctx, w, h } = K.setup(cu);
        const v = K.view(w, h, [-8, 8], [-1.2, 1.3], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        K.axes(ctx, v, { xLabel: "x", yLabel: "u", stepX: 2 });
        K.curve(ctx, v, (x) => u(x, 0), { color: "rgba(244,236,219,.35)", width: 1.4, dash: [4, 4] });
        K.curve(ctx, v, (x) => u(x, t), { color: GOLD, width: 2.6, glow: true });
        K.label(ctx, `t = ${t.toFixed(2)}`, v.l + 8, v.t - 12, { color: GOLD, font: "12px JetBrains Mono", bg: false });
        K.label(ctx, "- - t = 0", v.l + 90, v.t - 12, { color: "#a9a394", font: "11.5px Inter", bg: false });
      }
      // space-time picture
      {
        const { ctx, w, h } = K.setup(cxt);
        const v = K.view(w, h, [-8, 8], [0, TMAX], { pad: { l: 34, r: 12, t: 30, b: 26 } });
        const g = K.sample((x, tt) => u(x, tt), v, 90);
        K.heat(ctx, v, g, { min: -1, max: 1, alpha: 0.85 });
        K.axes(ctx, v, { xLabel: "x", yLabel: "t", stepX: 2 });
        ctx.save(); K.clipTo(ctx, v);
        ctx.strokeStyle = "rgba(244,236,219,.35)"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x0 = -16; x0 <= 16; x0 += 1.5) { ctx.moveTo(v.X(x0), v.Y(0)); ctx.lineTo(v.X(x0 + c * TMAX), v.Y(TMAX)); }
        ctx.stroke();
        ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.l, v.Y(t)); ctx.lineTo(v.l + v.w, v.Y(t)); ctx.stroke();
        ctx.restore();
        K.label(ctx, "characteristics x − ct = const", v.l + 8, v.t - 12, { color: "#a9a394", font: "11.5px Inter", bg: false });
      }
      // numerical check at a sample point
      const x0 = 0.7, h = 1e-4;
      const ut = (u(x0, t + h) - u(x0, t - h)) / (2 * h), ux = (u(x0 + h, t) - u(x0 - h, t)) / (2 * h);
      $("#wUt", root).textContent = fmt(ut, 4);
      $("#wUx", root).textContent = fmt(ux, 4);
      $("#wRes", root).textContent = fmt(ut + c * ux, 6);
      tex($("#waveTex", root), P[key].t);
    }

    function loop(now) {
      if (!playing || !visible) { raf = null; last = null; return; }
      if (last !== null) t = (t + ((now - last) / 1000) * 0.8) % TMAX;
      last = now; redraw();
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (playing && visible && !raf) raf = requestAnimationFrame(loop); }
    const setBtn = () => { btn.setAttribute("aria-pressed", String(playing)); btn.textContent = playing ? "Pause" : "Play"; };
    btn.addEventListener("click", () => { playing = !playing; setBtn(); kick(); });
    sc.addEventListener("input", redraw);
    K.segmented($("#waveSeg", root), (val) => { key = val; redraw(); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(root);
    setBtn(); redraw();
    return { redraw };
  });
})();
