/* ==========================================================================
   Module 2: live graphs
   W1 Riemann sums → double integral (3D boxes) · W2 slicing a region and
   changing the order · W3 polar cells r dr dθ · W4 volume by slicing a
   solid · W5 cylindrical/spherical volume element · W6 mass and centre of
   mass of a lamina
   ========================================================================== */

(function () {
  "use strict";
  const K = window.Kit;
  const { $, $$, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)";
  const PI = Math.PI;

  const tex = (el, s, display) => {
    if (!el) return;
    if (window.katex) katex.render(s, el, { throwOnError: false, displayMode: !!display });
    else el.textContent = s;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const simpson = (g, a, b, n = 400) => {
    const h = (b - a) / n;
    let s = g(a) + g(b);
    for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2);
    return (s * h) / 3;
  };

  /* ======================================================================
     W1 · Riemann sums over a rectangle, drawn as 3D boxes
     ====================================================================== */
  K.widget($("#w-riemann"), (root) => {
    const c = $("#riemann3d", root);
    const F = {
      dome: { f: (x, y) => 3 - (x - 1) ** 2 - 0.5 * (y - 1) ** 2, exact: 10, t: "f = 3-(x-1)^2-\\tfrac12(y-1)^2" },
      tilt: { f: (x, y) => 1 + x * y, exact: 8, t: "f = 1 + xy" },
      wave: { f: (x, y) => 2 + Math.sin(PI * x) * Math.cos((PI * y) / 2), exact: 8, t: "f = 2 + \\sin(\\pi x)\\cos(\\pi y/2)" },
    };
    let key = "dome", rule = "mid";
    const st = { yaw: -0.8, pitch: 0.55, auto: true };
    const sN = $("#rmN", root);

    function redraw() {
      const { f, exact } = F[key];
      const n = +sN.value;
      $("#rmNOut", root).textContent = `${n} × ${n}`;
      const { ctx, w, h } = K.setup(c);
      const P = K.camera(w / 2, h * 0.5, Math.min(w, h) * 0.34, st.yaw, st.pitch);
      const W = (x) => x - 1;                          // [0,2] → [-1,1]
      const Z = (z) => -0.55 + (z / 3.2) * 1.25;
      const d = 2 / n;
      const off = rule === "mid" ? 0.5 : rule === "low" ? 0 : 1;
      const polys = [];
      let sum = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x0 = i * d, x1 = x0 + d, y0 = j * d, y1 = y0 + d;
        const hgt = f(x0 + off * d, y0 + off * d);
        sum += hgt * d * d;
        const zt = Z(hgt), zb = Z(0);
        const col = K.cmap(0.3 + 0.65 * (hgt / 3.2));
        const v = (x, y, z) => P(W(x), W(y), z);
        const top = [v(x0, y0, zt), v(x1, y0, zt), v(x1, y1, zt), v(x0, y1, zt)];
        polys.push({ pts: top, fill: rgba(col, 0.96), stroke: "rgba(7,10,20,.5)" });
        const side = (a, b) => ({ pts: [v(a[0], a[1], zb), v(b[0], b[1], zb), v(b[0], b[1], zt), v(a[0], a[1], zt)], fill: rgba(col.map((q) => q * 0.62), 0.96), stroke: "rgba(7,10,20,.45)" });
        polys.push(side([x0, y0], [x1, y0]), side([x1, y0], [x1, y1]), side([x1, y1], [x0, y1]), side([x0, y1], [x0, y0]));
      }
      // floor
      ctx.strokeStyle = "rgba(227,194,122,.25)"; ctx.lineWidth = 1; ctx.beginPath();
      [[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]].forEach(([x, y], k) => { const q = P(W(x), W(y), Z(0)); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.stroke();
      K.paint(ctx, polys);
      // ghost surface
      ctx.strokeStyle = "rgba(244,236,219,.35)"; ctx.lineWidth = 0.8;
      const M = 16;
      for (let k = 0; k <= M; k++) {
        ctx.beginPath();
        for (let t = 0; t <= 40; t++) { const x = (2 * k) / M, y = (2 * t) / 40, q = P(W(x), W(y), Z(f(x, y))); t ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.stroke();
        ctx.beginPath();
        for (let t = 0; t <= 40; t++) { const y = (2 * k) / M, x = (2 * t) / 40, q = P(W(x), W(y), Z(f(x, y))); t ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.stroke();
      }
      ctx.font = "italic 14px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.8)"; ctx.textAlign = "center";
      let q = P(1.2, -1, Z(0)); ctx.fillText("x", q[0], q[1]);
      q = P(-1, 1.2, Z(0)); ctx.fillText("y", q[0], q[1]);

      $("#rmSum", root).textContent = fmt(sum, 4);
      $("#rmExact", root).textContent = fmt(exact, 4);
      $("#rmErr", root).textContent = fmt(Math.abs(sum - exact), 4);
      tex($("#rmTex", root), F[key].t + "\\ \\text{ on } [0,2]\\times[0,2]");
    }
    K.orbit(c, st, redraw);
    const kick = K.autoSpin(root, st, () => { st.yaw += 0.003; redraw(); });
    K.segmented($("#rmFunc", root), (v) => { key = v; redraw(); });
    K.segmented($("#rmRule", root), (v) => { rule = v; redraw(); });
    sN.addEventListener("input", redraw);
    redraw(); kick();
    return { redraw };
  });

  /* ======================================================================
     W2 · Slicing a region: vertical vs horizontal strips
     ====================================================================== */
  K.widget($("#w-region"), (root) => {
    const c = $("#regionCanvas", root);
    const R = {
      A: { xr: [0, 2], lo: (x) => x * x, hi: (x) => 2 * x, yr: [0, 4], left: (y) => y / 2, right: (y) => Math.sqrt(y),
           I: "\\int_0^2\\!\\int_{x^2}^{2x} f\\,dy\\,dx", II: "\\int_0^4\\!\\int_{y/2}^{\\sqrt y} f\\,dx\\,dy", v: [[-0.4, 2.6], [-0.4, 4.4]], area: 4 / 3 },
      B: { xr: [0, 4], lo: (x) => -Math.sqrt(x), hi: (x) => (x < 1 ? Math.sqrt(x) : 2 - x), yr: [-2, 1], left: (y) => y * y, right: (y) => 2 - y,
           I: "\\int_0^1\\!\\int_{-\\sqrt x}^{\\sqrt x} f\\,dy\\,dx + \\int_1^4\\!\\int_{-\\sqrt x}^{2-x} f\\,dy\\,dx", II: "\\int_{-2}^{1}\\!\\int_{y^2}^{2-y} f\\,dx\\,dy", v: [[-0.4, 4.4], [-2.4, 1.6]], area: 4.5 },
      C: { xr: [0, 4], lo: (x) => Math.sqrt(x), hi: () => 2, yr: [0, 2], left: () => 0, right: (y) => y * y,
           I: "\\int_0^4\\!\\int_{\\sqrt x}^{2} f\\,dy\\,dx", II: "\\int_0^2\\!\\int_0^{y^2} f\\,dx\\,dy", v: [[-0.4, 4.4], [-0.4, 2.5]], area: 8 / 3 },
      D: { xr: [0, 2], lo: () => 0, hi: (x) => Math.min(x, 2 - x), yr: [0, 1], left: (y) => y, right: (y) => 2 - y,
           I: "\\int_0^1\\!\\int_0^{x} f\\,dy\\,dx + \\int_1^2\\!\\int_0^{2-x} f\\,dy\\,dx", II: "\\int_0^1\\!\\int_{y}^{2-y} f\\,dx\\,dy", v: [[-0.3, 2.3], [-0.35, 1.35]], area: 1 },
    };
    let key = "A", order = "I", raf = null;
    const pos = $("#regPos", root);

    function redraw() {
      const P = R[key];
      const { ctx, w, h } = K.setup(c);
      const v = K.view(w, h, P.v[0], P.v[1], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      // region
      ctx.beginPath();
      const N = 240;
      for (let k = 0; k <= N; k++) { const x = P.xr[0] + ((P.xr[1] - P.xr[0]) * k) / N; const X = v.X(x), Y = v.Y(P.lo(x)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      for (let k = N; k >= 0; k--) { const x = P.xr[0] + ((P.xr[1] - P.xr[0]) * k) / N; ctx.lineTo(v.X(x), v.Y(P.hi(x))); }
      ctx.closePath();
      ctx.fillStyle = "rgba(227,194,122,.16)"; ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();

      const t = +pos.value / 100;
      let txt;
      if (order === "I") {
        const x = P.xr[0] + t * (P.xr[1] - P.xr[0]), dx = (P.xr[1] - P.xr[0]) / 40;
        const a = P.lo(x), b = P.hi(x);
        ctx.fillStyle = "rgba(243,215,145,.55)";
        ctx.fillRect(v.X(x - dx / 2), v.Y(b), v.X(x + dx / 2) - v.X(x - dx / 2), v.Y(a) - v.Y(b));
        K.arrow(ctx, v.X(x), v.Y(a) + 18, v.X(x), v.Y(a) + 2, CREAM, 1.5, 7);
        K.dot(ctx, v.X(x), v.Y(a), 4, "#f4ecdb", false);
        K.dot(ctx, v.X(x), v.Y(b), 4, "#f4ecdb", false);
        K.label(ctx, `enters y = ${fmt(a)}`, v.X(x) + 10, v.Y(a) + 4, { font: "11px Inter" });
        K.label(ctx, `leaves y = ${fmt(b)}`, v.X(x) + 10, v.Y(b) - 4, { font: "11px Inter" });
        txt = `Vertical strip at x = ${fmt(x)}: y runs from ${fmt(a)} to ${fmt(b)}.`;
      } else {
        const y = P.yr[0] + t * (P.yr[1] - P.yr[0]), dy = (P.yr[1] - P.yr[0]) / 40;
        const a = P.left(y), b = P.right(y);
        ctx.fillStyle = "rgba(243,215,145,.55)";
        ctx.fillRect(v.X(a), v.Y(y + dy / 2), v.X(b) - v.X(a), v.Y(y - dy / 2) - v.Y(y + dy / 2));
        K.dot(ctx, v.X(a), v.Y(y), 4, "#f4ecdb", false);
        K.dot(ctx, v.X(b), v.Y(y), 4, "#f4ecdb", false);
        K.label(ctx, `x = ${fmt(a)}`, v.X(a) - 8, v.Y(y) - 14, { font: "11px Inter", align: "right" });
        K.label(ctx, `x = ${fmt(b)}`, v.X(b) + 8, v.Y(y) - 14, { font: "11px Inter" });
        txt = `Horizontal strip at y = ${fmt(y)}: x runs from ${fmt(a)} to ${fmt(b)}.`;
      }
      $("#regStrip", root).textContent = txt;
      $("#regArea1", root).textContent = fmt(simpson((x) => P.hi(x) - P.lo(x), P.xr[0], P.xr[1], 2000), 4);
      $("#regArea2", root).textContent = fmt(simpson((y) => P.right(y) - P.left(y), P.yr[0], P.yr[1], 2000), 4);
      tex($("#regTexI", root), P.I);
      tex($("#regTexII", root), P.II);
      $("#regBoxI", root).classList.toggle("is-on", order === "I");
      $("#regBoxII", root).classList.toggle("is-on", order === "II");
    }
    function sweep() {
      cancelAnimationFrame(raf);
      if (K.reduceMotion) { pos.value = 50; K.fillSlider(pos); redraw(); return; }
      const t0 = performance.now();
      const step = (now) => {
        const u = Math.min(1, (now - t0) / 2600);
        pos.value = Math.round(u * 100); K.fillSlider(pos); redraw();
        if (u < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    K.segmented($("#regPreset", root), (v) => { key = v; redraw(); });
    K.segmented($("#regOrder", root), (v) => { order = v; redraw(); });
    pos.addEventListener("input", () => { cancelAnimationFrame(raf); redraw(); });
    $("#regSweep", root).addEventListener("click", sweep);
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W3 · Polar cells: area element r dr dθ
     ====================================================================== */
  K.widget($("#w-polar"), (root) => {
    const c = $("#polarCanvas", root);
    const R = {
      annulus: { th: [0, 2 * PI], r1: () => 1, r2: () => 2, exact: 3 * PI, t: "1 \\le r \\le 2,\\quad 0 \\le \\theta \\le 2\\pi" },
      cardioid: { th: [0, 2 * PI], r1: () => 0, r2: (t) => 1 + Math.cos(t), exact: 1.5 * PI, t: "0 \\le r \\le 1 + \\cos\\theta" },
      quarter: { th: [0, PI / 2], r1: () => 0, r2: () => 2, exact: PI, t: "0 \\le r \\le 2,\\quad 0 \\le \\theta \\le \\tfrac{\\pi}{2}" },
      rose: { th: [0, 2 * PI], r1: () => 0, r2: (t) => Math.abs(Math.cos(2 * t)), exact: PI / 2, t: "0 \\le r \\le |\\cos 2\\theta|" },
    };
    let key = "cardioid";
    const sR = $("#polNr", root), sT = $("#polNt", root);

    function redraw() {
      const P = R[key];
      const nr = +sR.value, nt = +sT.value;
      $("#polNrOut", root).textContent = nr;
      $("#polNtOut", root).textContent = nt;
      const { ctx, w, h } = K.setup(c);
      const v = K.view(w, h, [-2.3, 2.3], [-2.3, 2.3], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      const Rmax = 2, dr = Rmax / nr, dt = (P.th[1] - P.th[0]) / nt;
      let sum = 0, count = 0;
      const X = (r, t) => v.X(r * Math.cos(t)), Y = (r, t) => v.Y(r * Math.sin(t));
      for (let i = 0; i < nt; i++) {
        const t0 = P.th[0] + i * dt, tm = t0 + dt / 2;
        for (let k = 0; k < nr; k++) {
          const r0 = k * dr, rm = r0 + dr / 2;
          if (rm < P.r1(tm) || rm > P.r2(tm)) continue;
          const a = rm * dr * dt;
          sum += a; count++;
          const col = K.cmap(0.25 + 0.7 * (rm / Rmax));
          ctx.beginPath();
          const m = 6;
          for (let s = 0; s <= m; s++) { const t = t0 + (dt * s) / m; s ? ctx.lineTo(X(r0, t), Y(r0, t)) : ctx.moveTo(X(r0, t), Y(r0, t)); }
          for (let s = m; s >= 0; s--) { const t = t0 + (dt * s) / m; ctx.lineTo(X(r0 + dr, t), Y(r0 + dr, t)); }
          ctx.closePath();
          ctx.fillStyle = rgba(col, 0.85); ctx.fill();
          ctx.strokeStyle = "rgba(7,10,20,.6)"; ctx.lineWidth = 0.7; ctx.stroke();
        }
      }
      // exact boundary
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.shadowColor = "rgba(243,215,145,.6)"; ctx.shadowBlur = 6;
      [P.r1, P.r2].forEach((rf) => {
        ctx.beginPath();
        for (let s = 0; s <= 360; s++) { const t = P.th[0] + ((P.th[1] - P.th[0]) * s) / 360, r = rf(t); s ? ctx.lineTo(X(r, t), Y(r, t)) : ctx.moveTo(X(r, t), Y(r, t)); }
        ctx.stroke();
      });
      ctx.restore();
      $("#polCount", root).textContent = count;
      $("#polSum", root).textContent = fmt(sum, 4);
      $("#polExact", root).textContent = fmt(P.exact, 4);
      $("#polErr", root).textContent = fmt(Math.abs(sum - P.exact), 4);
      tex($("#polTex", root), P.t);
    }
    K.segmented($("#polPreset", root), (v) => { key = v; redraw(); });
    [sR, sT].forEach((s) => s.addEventListener("input", redraw));
    redraw();
    return { redraw };
  });

  /* ======================================================================
     W4 · Volume by slicing a solid of revolution
     ====================================================================== */
  K.widget($("#w-slice"), (root) => {
    const c3 = $("#slice3d", root), c2 = $("#sliceArea", root);
    const S = {
      para: { top: (r) => 4 - r * r, zmax: 4, rOf: (z) => Math.sqrt(Math.max(0, 4 - z)), V: (z) => PI * (4 * z - (z * z) / 2), Vt: 8 * PI,
              t: "z = 4 - x^2 - y^2", a: "A(z) = \\pi(4 - z)" },
      cone: { top: (r) => 2 - r, zmax: 2, rOf: (z) => Math.max(0, 2 - z), V: (z) => (PI * (8 - (2 - z) ** 3)) / 3, Vt: (8 * PI) / 3,
              t: "z = 2 - \\sqrt{x^2 + y^2}", a: "A(z) = \\pi(2 - z)^2" },
      hemi: { top: (r) => Math.sqrt(Math.max(0, 4 - r * r)), zmax: 2, rOf: (z) => Math.sqrt(Math.max(0, 4 - z * z)), V: (z) => PI * (4 * z - (z ** 3) / 3), Vt: (16 * PI) / 3,
              t: "z = \\sqrt{4 - x^2 - y^2}", a: "A(z) = \\pi(4 - z^2)" },
    };
    let key = "para";
    const st = { yaw: -0.7, pitch: 0.45, auto: true };
    const sz = $("#slZ", root);

    function draw3d() {
      const Q = S[key], zc = (+sz.value / 100) * Q.zmax;
      const { ctx, w, h } = K.setup(c3);
      const P = K.camera(w / 2, h * 0.62, Math.min(w, h) * 0.38, st.yaw, st.pitch);
      const Z = (z) => -0.5 + z / Q.zmax;
      const v = (x, y, z) => P(x / 2, y / 2, Z(z));
      const NR = 12, NT = 40, polys = [];
      for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
        const r0 = (2 * i) / NR, r1 = (2 * (i + 1)) / NR, t0 = (2 * PI * j) / NT, t1 = (2 * PI * (j + 1)) / NT;
        const pt = (r, t) => v(r * Math.cos(t), r * Math.sin(t), Q.top(r));
        const col = K.cmap(0.3 + 0.6 * (Q.top((r0 + r1) / 2) / Q.zmax));
        polys.push({ pts: [pt(r0, t0), pt(r1, t0), pt(r1, t1), pt(r0, t1)], fill: rgba(col, 0.5), stroke: "rgba(7,10,20,.25)", width: 0.5 });
      }
      const rc = Q.rOf(zc), disk = [];
      for (let k = 0; k < 72; k++) { const t = (2 * PI * k) / 72; disk.push(v(rc * Math.cos(t), rc * Math.sin(t), zc)); }
      if (rc > 0.01) polys.push({ pts: disk, fill: "rgba(243,215,145,.55)", stroke: GOLD, width: 2 });
      // base circle
      ctx.strokeStyle = "rgba(227,194,122,.35)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k <= 72; k++) { const t = (2 * PI * k) / 72, q = v(2 * Math.cos(t), 2 * Math.sin(t), 0); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.stroke();
      K.paint(ctx, polys);
      const lab = v(rc, 0, zc);
      K.label(ctx, `z = ${fmt(zc)}`, lab[0] + 10, lab[1], { font: "11.5px JetBrains Mono", color: GOLD });
    }

    function draw2d() {
      const Q = S[key], zc = (+sz.value / 100) * Q.zmax;
      const { ctx, w, h } = K.setup(c2);
      const A = (z) => PI * Q.rOf(z) ** 2;
      const v = K.view(w, h, [0, Q.zmax], [0, 4 * PI * 1.08], { pad: { l: 40, r: 14, t: 30, b: 28 } });
      K.axes(ctx, v, { xLabel: "z", yLabel: "A(z)" });
      ctx.beginPath(); ctx.moveTo(v.X(0), v.Y(0));
      for (let k = 0; k <= 120; k++) { const z = (zc * k) / 120; ctx.lineTo(v.X(z), v.Y(A(z))); }
      ctx.lineTo(v.X(zc), v.Y(0)); ctx.closePath();
      ctx.fillStyle = "rgba(227,194,122,.3)"; ctx.fill();
      K.curve(ctx, v, A, { color: GOLD, width: 2.2, from: 0, to: Q.zmax });
      K.dot(ctx, v.X(zc), v.Y(A(zc)), 5);
      K.label(ctx, "shaded area = volume below the slice", v.l + 6, v.t - 12, { font: "11.5px Inter", color: "#a9a394", bg: false });
      $("#slA", root).textContent = fmt(A(zc), 4);
      $("#slV", root).textContent = fmt(Q.V(zc), 4);
      $("#slVt", root).textContent = fmt(Q.Vt, 4);
      tex($("#slTex", root), Q.t);
      tex($("#slATex", root), Q.a);
    }
    const redraw = () => { draw3d(); draw2d(); };
    K.orbit(c3, st, draw3d);
    const kick = K.autoSpin(root, st, () => { st.yaw += 0.003; draw3d(); });
    K.segmented($("#slPreset", root), (v) => { key = v; redraw(); });
    sz.addEventListener("input", redraw);
    redraw(); kick();
    return { redraw };
  });

  /* ======================================================================
     W5 · Volume element in cylindrical / spherical coordinates
     ====================================================================== */
  K.widget($("#w-element"), (root) => {
    const c = $("#elem3d", root);
    const sA = $("#elA", root), sB = $("#elB", root), sC = $("#elC", root), sD = $("#elD", root);
    let mode = "cyl";
    const st = { yaw: -0.9, pitch: 0.5, auto: false };
    const cfg = {
      cyl: { la: "r", lb: "θ", lc: "z", rc: [-1, 1.4], F: (a, b, c) => [a * Math.cos(b), a * Math.sin(b), c],
             tex: "dV = dz \\cdot dr \\cdot r\\,d\\theta = r\\,dz\\,dr\\,d\\theta" },
      sph: { la: "ρ", lb: "φ", lc: "θ", rc: [0.2, 2.6], F: (a, b, c) => [a * Math.sin(b) * Math.cos(c), a * Math.sin(b) * Math.sin(c), a * Math.cos(b)],
             tex: "dV = d\\rho \\cdot \\rho\\,d\\phi \\cdot \\rho\\sin\\phi\\,d\\theta = \\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta" },
    };
    function params() {
      const a = +sA.value, b = +sB.value, cc = +sC.value, d = +sD.value;
      // cyl: a = r, b = θ, c = z ;  sph: a = ρ, b = φ, c = θ (sliders sB/sC reinterpreted)
      return mode === "cyl" ? { a, b, c: cc, d } : { a, b: clamp(cc, 0.15, PI - 0.15 - d), c: b, d };
    }

    function redraw() {
      const C = cfg[mode], p = params();
      const { ctx, w, h } = K.setup(c);
      const P = K.camera(w / 2, h * 0.5, Math.min(w, h) * 0.52, st.yaw, st.pitch);
      const s = 1 / 2.4;
      const v = ([x, y, z]) => P(x * s, y * s, z * s);
      // axes
      [[[0, 0, 0], [2.6, 0, 0], "x"], [[0, 0, 0], [0, 2.6, 0], "y"], [[0, 0, -1.2], [0, 0, 2.4], "z"]].forEach(([a, b, l]) => {
        const A = v(a), B = v(b);
        K.arrow(ctx, A[0], A[1], B[0], B[1], "rgba(227,194,122,.45)", 1.2, 7);
        ctx.font = "italic 13px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,.8)"; ctx.fillText(l, B[0] + 6, B[1]);
      });
      const F = (a, b, cc) => C.F(a, b, cc);
      // guide curves through the base corner
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(244,236,219,.4)"; ctx.lineWidth = 1;
      const line = (pts) => { ctx.beginPath(); pts.forEach((q, k) => { const Q = v(q); k ? ctx.lineTo(Q[0], Q[1]) : ctx.moveTo(Q[0], Q[1]); }); ctx.stroke(); };
      const arc = (fn, n = 60) => line(Array.from({ length: n + 1 }, (_, k) => fn(k / n)));
      if (mode === "cyl") {
        arc((u) => F(p.a, 2 * PI * u, p.c));                         // circle r at height z
        line([[0, 0, p.c], F(p.a, p.b, p.c)]);                        // radius at height z
        line([F(p.a, p.b, 0), F(p.a, p.b, p.c)]);                     // vertical drop
        arc((u) => F(p.a, 2 * PI * u, 0));
      } else {
        arc((u) => F(p.a, PI * u, p.c));                              // meridian
        arc((u) => F(p.a, p.b, 2 * PI * u));                          // circle of latitude
        line([[0, 0, 0], F(p.a, p.b, p.c)]);                          // ρ
      }
      ctx.restore();
      // the element: six faces of the curved box
      const lo = [p.a, p.b, p.c], hi = [p.a + p.d, p.b + p.d, p.c + p.d];
      const faces = [];
      const m = 8;
      const face = (fix, val) => {
        const [i, j] = [0, 1, 2].filter((k) => k !== fix);
        const pts = [];
        const at = (u, t) => { const q = [0, 0, 0]; q[fix] = val; q[i] = lo[i] + (hi[i] - lo[i]) * u; q[j] = lo[j] + (hi[j] - lo[j]) * t; return v(F(q[0], q[1], q[2])); };
        for (let k = 0; k <= m; k++) pts.push(at(k / m, 0));
        for (let k = 0; k <= m; k++) pts.push(at(1, k / m));
        for (let k = m; k >= 0; k--) pts.push(at(k / m, 1));
        for (let k = m; k >= 0; k--) pts.push(at(0, k / m));
        faces.push({ pts, fill: "rgba(227,194,122,.62)", stroke: GOLD, width: 1.2 });
      };
      [0, 1, 2].forEach((k) => { face(k, lo[k]); face(k, hi[k]); });
      K.paint(ctx, faces);
      K.dot(ctx, ...v(F(...lo)).slice(0, 2), 4);

      // edge lengths
      let e1, e2, e3, exact, names;
      if (mode === "cyl") {
        e1 = p.d; e2 = p.a * p.d; e3 = p.d;
        exact = 0.5 * ((p.a + p.d) ** 2 - p.a ** 2) * p.d * p.d;
        names = ["dr", "r dθ", "dz"];
      } else {
        e1 = p.d; e2 = p.a * p.d; e3 = p.a * Math.sin(p.b) * p.d;
        exact = (((p.a + p.d) ** 3 - p.a ** 3) / 3) * (Math.cos(p.b) - Math.cos(p.b + p.d)) * p.d;
        names = ["dρ", "ρ dφ", "ρ sin φ dθ"];
      }
      $("#elE1L", root).textContent = names[0]; $("#elE1", root).textContent = fmt(e1, 4);
      $("#elE2L", root).textContent = names[1]; $("#elE2", root).textContent = fmt(e2, 4);
      $("#elE3L", root).textContent = names[2]; $("#elE3", root).textContent = fmt(e3, 4);
      $("#elProd", root).textContent = fmt(e1 * e2 * e3, 5);
      $("#elExact", root).textContent = fmt(exact, 5);
      $("#elRatio", root).textContent = fmt((e1 * e2 * e3) / exact, 4);
      $("#elALab", root).textContent = C.la; $("#elAOut", root).textContent = fmt(p.a, 2);
      $("#elBLab", root).textContent = mode === "cyl" ? "θ" : "θ";
      $("#elBOut", root).textContent = fmt(mode === "cyl" ? p.b : p.c, 2);
      $("#elCLab", root).textContent = mode === "cyl" ? "z" : "φ";
      $("#elCOut", root).textContent = fmt(mode === "cyl" ? p.c : p.b, 2);
      $("#elDOut", root).textContent = fmt(p.d, 2);
      tex($("#elTex", root), C.tex);
    }
    function setMode(m) {
      mode = m;
      if (m === "cyl") { sC.min = -1; sC.max = 1.4; sC.step = 0.01; sC.value = 0.6; sA.min = 0.3; sA.max = 2; }
      else { sC.min = 0.2; sC.max = 2.6; sC.step = 0.01; sC.value = 0.9; sA.min = 0.6; sA.max = 2; }
      [sA, sB, sC, sD].forEach(K.fillSlider);
      redraw();
    }
    K.orbit(c, st, redraw);
    K.segmented($("#elMode", root), setMode);
    [sA, sB, sC, sD].forEach((s) => s.addEventListener("input", redraw));
    setMode("cyl");
    return { redraw };
  });

  /* ======================================================================
     W6 · Mass and centre of mass of a lamina
     ====================================================================== */
  K.widget($("#w-lamina"), (root) => {
    const c = $("#laminaCanvas", root);
    const REG = {
      tri: { inside: (x, y) => y >= 0 && y <= x && x <= 1, box: [[0, 1], [0, 1]], t: "0 \\le y \\le x \\le 1",
             path: (ctx, v) => { ctx.moveTo(v.X(0), v.Y(0)); ctx.lineTo(v.X(1), v.Y(0)); ctx.lineTo(v.X(1), v.Y(1)); ctx.closePath(); } },
      half: { inside: (x, y) => y >= 0 && x * x + y * y <= 1, box: [[-1, 1], [0, 1]], t: "x^2 + y^2 \\le 1,\\ y \\ge 0",
              path: (ctx, v) => { ctx.moveTo(v.X(1), v.Y(0)); for (let k = 0; k <= 90; k++) { const t = (PI * k) / 90; ctx.lineTo(v.X(Math.cos(t)), v.Y(Math.sin(t))); } ctx.closePath(); } },
      rect: { inside: (x, y) => x >= 0 && x <= 2 && y >= 0 && y <= 1, box: [[0, 2], [0, 1]], t: "0 \\le x \\le 2,\\ 0 \\le y \\le 1",
              path: (ctx, v) => { ctx.rect(v.X(0), v.Y(1), v.X(2) - v.X(0), v.Y(0) - v.Y(1)); } },
    };
    const DEN = {
      uni: { d: () => 1, t: "\\delta = 1" },
      x1: { d: (x) => 1 + x, t: "\\delta = 1 + x" },
      y1: { d: (x, y) => 1 + y, t: "\\delta = 1 + y" },
      xy: { d: (x, y) => x + y, t: "\\delta = x + y" },
    };
    let rk = "tri", dk = "xy";

    function integrate(reg, d) {
      // Midpoint rule; a sample lying exactly on the boundary gets half
      // weight (tested just above and just below it), which removes the
      // bias from boundaries that pass through cell centres.
      const [[x0, x1], [y0, y1]] = reg.box, N = 500, e = 1e-9;
      const hx = (x1 - x0) / N, hy = (y1 - y0) / N;
      let A = 0, M = 0, My = 0, Mx = 0, Ax = 0, Ay = 0, neg = false;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = x0 + (i + 0.5) * hx, y = y0 + (j + 0.5) * hy;
        const wt = ((reg.inside(x, y + e) ? 1 : 0) + (reg.inside(x, y - e) ? 1 : 0)) / 2;
        if (!wt) continue;
        const dd = d(x, y), dA = hx * hy * wt;
        if (dd < 0) neg = true;
        A += dA; Ax += x * dA; Ay += y * dA;
        M += dd * dA; My += x * dd * dA; Mx += y * dd * dA;
      }
      return { A, M, My, Mx, cx: Ax / A, cy: Ay / A, neg };
    }

    function redraw() {
      const reg = REG[rk], den = DEN[dk];
      const { ctx, w, h } = K.setup(c);
      const [[x0, x1], [y0, y1]] = reg.box;
      const v = K.view(w, h, [x0 - 0.25, x1 + 0.25], [y0 - 0.25, y1 + 0.25], { equal: true, pad: { l: 34, r: 12, t: 30, b: 26 } });
      const g = K.sample((x, y) => (reg.inside(x, y) ? den.d(x, y) : NaN), v, 160);
      K.heat(ctx, v, g, { alpha: 0.9, min: Math.min(0, g.min), max: Math.max(g.max, 1e-6) });
      ctx.beginPath(); reg.path(ctx, v); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
      K.axes(ctx, v, { xLabel: "x", yLabel: "y" });
      const r = integrate(reg, den.d);
      // geometric centroid
      ctx.save(); ctx.strokeStyle = CREAM; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(v.X(r.cx), v.Y(r.cy), 8, 0, 2 * PI); ctx.stroke(); ctx.restore();
      K.label(ctx, "centroid (δ = 1)", v.X(r.cx) - 12, v.Y(r.cy) + 18, { font: "11px Inter", align: "right" });
      const warn = $("#lamWarn", root);
      if (r.neg) {
        warn.hidden = false;
        ["#lamM", "#lamMy", "#lamMx", "#lamCM"].forEach((id) => ($(id, root).textContent = "—"));
      } else {
        warn.hidden = true;
        const X = r.My / r.M, Y = r.Mx / r.M;
        ctx.save(); ctx.strokeStyle = "rgba(243,215,145,.6)"; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(v.X(X), v.t); ctx.lineTo(v.X(X), v.t + v.h); ctx.moveTo(v.l, v.Y(Y)); ctx.lineTo(v.l + v.w, v.Y(Y)); ctx.stroke(); ctx.restore();
        K.dot(ctx, v.X(X), v.Y(Y), 7);
        K.label(ctx, "centre of mass", v.X(X) + 14, v.Y(Y) - 14, { font: "11px Inter", color: GOLD });
        $("#lamM", root).textContent = fmt(r.M, 4);
        $("#lamMy", root).textContent = fmt(r.My, 4);
        $("#lamMx", root).textContent = fmt(r.Mx, 4);
        $("#lamCM", root).textContent = `(${fmt(X, 3)}, ${fmt(Y, 3)})`;
      }
      $("#lamArea", root).textContent = fmt(r.A, 4);
      $("#lamCent", root).textContent = `(${fmt(r.cx, 3)}, ${fmt(r.cy, 3)})`;
      tex($("#lamTex", root), reg.t + ",\\quad " + den.t);
    }
    K.segmented($("#lamRegion", root), (v) => { rk = v; redraw(); });
    K.segmented($("#lamDens", root), (v) => { dk = v; redraw(); });
    redraw();
    return { redraw };
  });
})();
