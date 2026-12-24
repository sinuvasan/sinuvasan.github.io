/* MAT1010 Module 4: live graphs for correlation and regression */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f, pv } = S;
  const HX = [2, 3, 5, 6, 8, 9, 10, 12], HY = [45, 52, 55, 65, 68, 72, 78, 86];

  /* S1 · Draggable scatter */
  const SET = { hours: [HX, HY], none: [[1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12], [62, 80, 55, 74, 50, 78, 66, 60]], curve: [[1, 2.5, 4, 5.5, 7.5, 9, 10.5, 12], [45, 63, 76, 83, 83, 76, 63, 45]], out: [[2, 2.6, 3.1, 3.5, 2.3, 3.4, 2.8, 12], [50, 47, 52, 49, 53, 54, 50, 88]] };
  const pts = (k) => SET[k][0].map((x, i) => [x, SET[k][1][i]]);
  let sv;
  S.w("w-scatter", (g) => {
    const { ctx, w, h, s } = g, P = s.P, c = S.corr(P.map((p) => p[0]), P.map((p) => p[1])), v = (sv = K.view(w, h, [0, 14], [35, 95], { pad: { t: 34, l: 40 } })); S.ax(ctx, v, { y: true, title: s.d === "hours" ? "marks" : "y", xLabel: s.d === "hours" ? "hours of study" : "x" });
    S.seg(ctx, v.X(c.mx), v.t, v.X(c.mx), v.t + v.h, COL.faint, 1, [3, 5]); S.seg(ctx, v.l, v.Y(c.my), v.l + v.w, v.Y(c.my), COL.faint, 1, [3, 5]);
    ctx.save(); K.clipTo(ctx, v); if (c.sxx > 0) K.curve(ctx, v, (x) => c.b0 + c.b1 * x, { color: COL.gold }); ctx.restore();
    P.forEach((p) => K.dot(ctx, v.X(p[0]), v.Y(p[1]), 6, (p[0] - c.mx) * (p[1] - c.my) >= 0 ? COL.green : COL.red));
    const t = c.r * Math.sqrt(6 / Math.max(1e-12, 1 - c.r * c.r)); g.out("r", f(c.r, 4)); g.out("r2", f(c.r * c.r, 4)); g.out("t", f(t, 2)); g.out("p", pv(2 * (1 - S.tcdf(Math.abs(t), 6))));
    g.note({ hours: "Green points add to S<sub>xy</sub>, red points subtract from it. The dashed lines are the two means.", none: "Positive and negative products nearly cancel, so r is close to 0.", curve: "y depends strongly on x, but not linearly: r is close to 0. Always look at the diagram.", out: "One distant point produces almost all of r. Drag it back to the cluster and watch r change." }[s.d]);
  }, { state: { P: pts("hours") }, seg(k, val, g) { g.s.P = pts(val); }, handles: (g) => (sv ? g.s.P.map((p, i) => ({ x: sv.X(p[0]), y: sv.Y(p[1]), id: i })) : []), drag(g, i, px, py) { g.s.P[i] = [Math.max(0, Math.min(14, sv.ix(px))), Math.max(35, Math.min(95, sv.iy(py)))]; } });

  /* S2 · Spearman */
  S.w("w-spear", (g) => {
    const { ctx, w, h, s } = g, x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], y = x.map((a) => (a / 10) ** s.k); y[9] = 1 - s.o; const rx = S.ranks(x), ry = S.ranks(y), half = w / 2;
    const v1 = K.view(w, h, [0, 10.8], [0, 1.08], { pad: { t: 34, l: 34, r: half + 10 } }), v2 = K.view(w, h, [0, 10.8], [0, 10.8], { pad: { t: 34, l: half + 34, r: 12 } });
    S.ax(ctx, v1, { y: true, title: "values" }); S.ax(ctx, v2, { y: true, title: "ranks" });
    x.forEach((a, i) => { K.dot(ctx, v1.X(a), v1.Y(y[i]), 5, i === 9 && s.o ? COL.red : COL.gold); K.dot(ctx, v2.X(rx[i]), v2.Y(ry[i]), 5, i === 9 && s.o ? COL.red : COL.blue); });
    g.out("rs", f(S.corr(rx, ry).r, 4)); g.out("r", f(S.corr(x, y).r, 4)); g.out("d2", String(S.sum(rx.map((a, i) => (a - ry[i]) ** 2))));
    g.note(s.o < 0.001 ? "y increases with x for every k, so the ranks agree perfectly and r<sub>s</sub> = 1. Pearson's r is below 1 unless the points lie on a line." : "Lowering one value changes r<sub>s</sub> only when it passes another point and the order changes.");
  });

  /* S3 · Partial and multiple correlation */
  S.w("w-partial", (g) => {
    const { ctx, w, h, s } = g, { a, b, c } = s, det = 1 + 2 * a * b * c - a * a - b * b - c * c, ok = det >= -1e-9, R2 = (a * a + b * b - 2 * a * b * c) / (1 - c * c), p = (a - b * c) / Math.sqrt((1 - b * b) * (1 - c * c)), q = (b - a * c) / Math.sqrt((1 - a * a) * (1 - c * c));
    const x = 20, W = w - 40, H = Math.min(44, h * 0.13), y = [h * 0.24, h * 0.56], pc = (t) => f(100 * t, 1) + "%";
    if (ok) [["x₂ enters first, then x₃", a * a, R2 - a * a, "x₂ alone", "x₃ adds"], ["x₃ enters first, then x₂", b * b, R2 - b * b, "x₃ alone", "x₂ adds"]].forEach(([t, u, z, l1, l2], i) => {
      S.text(ctx, t, x, y[i] - 14, COL.cream, "left"); S.stack(ctx, x, y[i], W, H, [[u, i ? COL.blue : COL.gold, pc(u)], [Math.max(0, z), i ? COL.gold : COL.blue, pc(z)], [Math.max(0, 1 - R2), "rgba(169,163,148,.45)", "unexplained"]], 1);
      S.text(ctx, `${l1} ${pc(u)},  ${l2} ${pc(z)}`, x, y[i] + H + 15, "rgba(231,225,211,.75)", "left", "11.5px Inter, sans-serif");
    }); else S.text(ctx, "No three variables can have these correlations.", w / 2, h / 2, COL.red);
    g.out("R", ok ? f(Math.sqrt(Math.max(0, R2)), 4) : "—"); g.out("p", ok ? f(p, 4) : "—"); g.out("q", ok ? f(q, 4) : "—"); g.out("ok", ok ? "yes" : "no");
    g.note(ok ? "The bar is the variation of x₁. r²<sub>13.2</sub> is the part that x₃ adds, as a fraction of what x₂ left unexplained. When x₂ and x₃ are strongly correlated, their contributions overlap." : "The three values must satisfy 1 + 2r₁₂r₁₃r₂₃ − r₁₂² − r₁₃² − r₂₃² ≥ 0.");
  });

  /* S4 · Least squares */
  const CX = [0, 2, 4, 6, 8, 10], CY = [0.9, 5.0, 9.4, 13.1, 17.6, 21.4], CF = S.corr(CX, CY), sse = (b0, b1) => S.sum(CX.map((x, i) => (CY[i] - b0 - b1 * x) ** 2));
  S.w("w-ols", (g) => {
    const { ctx, w, h, s } = g; if (s.exact) { s.b0 = CF.b0; s.b1 = CF.b1; } const L = (x) => s.b0 + s.b1 * x, v = K.view(w, h, [-1, 12], [-3, 25], { pad: { t: 34, l: 40 } }); S.ax(ctx, v, { y: true, title: "voltage (mV)", xLabel: "concentration (mg/L)" });
    ctx.save(); K.clipTo(ctx, v); CX.forEach((x, i) => { const X = v.X(x), Y = v.Y(CY[i]), d = v.Y(L(x)) - Y; ctx.fillStyle = COL.redFill.replace("0.42", "0.22"); ctx.strokeStyle = COL.red; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(X, Math.min(Y, Y + d), Math.abs(d), Math.abs(d)); ctx.fill(); ctx.stroke(); });
    K.curve(ctx, v, L, { color: COL.gold }); const xr = (s.y - s.b0) / s.b1; if (s.b1 > 0.02) { S.seg(ctx, v.l, v.Y(s.y), v.X(xr), v.Y(s.y), COL.blue, 1.5, [4, 4]); S.seg(ctx, v.X(xr), v.Y(s.y), v.X(xr), v.t + v.h, COL.blue, 1.5, [4, 4]); } ctx.restore();
    CX.forEach((x, i) => K.dot(ctx, v.X(x), v.Y(CY[i]), 5));
    g.out("sse", f(sse(s.b0, s.b1), 3)); g.out("min", f(sse(CF.b0, CF.b1), 3)); g.out("x", s.b1 > 0.02 ? f(xr, 2) + " mg/L" : "—");
    g.note(s.exact ? `ŷ = ${f(CF.b0)} + ${f(CF.b1)}x: no other line has a smaller sum of squares. It passes through the point of means (5, 11.23).` : "The total area of the red squares measures the SSE. Lower it by hand, then compare with the least-squares line.");
    s.exact = false;
  }, { act: { fit(g) { g.set("b0", CF.b0.toFixed(2)); g.set("b1", CF.b1.toFixed(2)); g.s.exact = true; } } });

  /* S5 · Bands */
  const H = S.corr(HX, HY), HS = Math.sqrt((H.syy - H.b1 * H.sxy) / 6);
  S.w("w-band", (g) => {
    const { ctx, w, h, s } = g, t = S.tinv(0.5 + +s.cl / 2, 6), L = (x) => H.b0 + H.b1 * x, ci = (x) => t * HS * Math.sqrt(1 / 8 + (x - H.mx) ** 2 / H.sxx), pi = (x) => t * HS * Math.sqrt(1 + 1 / 8 + (x - H.mx) ** 2 / H.sxx), v = K.view(w, h, [0, 16], [25, 115], { pad: { t: 34, l: 40 } });
    S.ax(ctx, v, { y: true, title: "marks", xLabel: "hours of study" }); ctx.save(); K.clipTo(ctx, v);
    const band = (e, c) => { ctx.beginPath(); for (let i = 0; i <= 80; i++) ctx.lineTo(v.X(i / 5), v.Y(L(i / 5) + e(i / 5))); for (let i = 80; i >= 0; i--) ctx.lineTo(v.X(i / 5), v.Y(L(i / 5) - e(i / 5))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
    band(pi, "rgba(143,179,255,.18)"); band(ci, "rgba(243,215,145,.35)"); K.curve(ctx, v, L, { color: COL.gold }); ctx.restore(); HX.forEach((x, i) => K.dot(ctx, v.X(x), v.Y(HY[i]), 4.5));
    const y = L(s.x), a = ci(s.x), b = pi(s.x), X = v.X(s.x); S.seg(ctx, X, v.Y(y - b), X, v.Y(y + b), COL.blue, 2.4); S.seg(ctx, X, v.Y(y - a), X, v.Y(y + a), COL.gold, 6); g.out("y", f(y, 2)); g.out("ci", `${f(y - a, 1)} to ${f(y + a, 1)}`); g.out("pi", `${f(y - b, 1)} to ${f(y + b, 1)}`);
    g.note(s.x < 2 || s.x > 12 ? "The data cover 2 to 12 hours. Here the formula is an <em>extrapolation</em>: the bands widen, and the straight line itself may fail." : `Both bands are narrowest at x̄ = ${f(H.mx, 3)}. The band for one student is wider because one student also varies about the mean.`);
  });

  /* S6 · Regression plane */
  const AD = [2, 3, 5, 4, 6, 7, 8, 9], PR = [50, 44, 48, 42, 46, 40, 45, 41], SA = [30, 37, 42, 43, 49, 57, 60, 64];
  const m1 = 5.5, m2 = 44.5, my = 47.75, B1 = (201 * 84 - 191 * 33) / 2439, B2 = (-191 * 42 + 201 * 33) / 2439, Q = (a, b) => my + B1 * (a - m1) + B2 * (b - m2), SST = S.sum(SA.map((y) => (y - my) ** 2)), SSR = B1 * 201 - B2 * 191;
  const cam = { yaw: -0.6, pitch: 0.42 };
  S.w("w-plane", (g) => {
    const { ctx, w, h, s } = g, C = K.camera(w / 2, h * 0.42, Math.min(w * 0.26, h * 0.28), cam.yaw, cam.pitch), P = (a, b, y) => C((a - 5.5) / 4.5, (b - 45) / 7, (y - 48) / 24), polys = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) polys.push({ pts: [[1 + i, 38 + 2 * j], [2 + i, 38 + 2 * j], [2 + i, 40 + 2 * j], [1 + i, 40 + 2 * j]].map(([a, b]) => P(a, b, Q(a, b))), fill: "rgba(143,179,255,.2)", stroke: "rgba(143,179,255,.45)" });
    const ln = (a, b, c, wd = 1.2, d) => S.seg(ctx, a[0], a[1], b[0], b[1], c, wd, d), F = 24, o = P(1, 38, F); ln(o, P(10, 38, F), COL.faint); ln(P(10, 38, F), P(10, 52, F), COL.faint); ln(P(10, 52, F), P(1, 52, F), COL.faint); ln(P(1, 52, F), o, COL.faint); ln(o, P(1, 38, 72), COL.faint);
    const T = (p, t) => S.text(ctx, t, p[0], p[1], COL.cream, "center", "italic 13px Fraunces, Georgia, serif"); T(P(5.5, 36.4, F - 3), "advertising x₁"); T(P(11, 45, F - 3), "price x₂"); T(P(1, 38, 75), "sales y");
    K.paint(ctx, polys); AD.forEach((a, i) => { const p = P(a, PR[i], SA[i]), q = P(a, PR[i], Q(a, PR[i])); ln(p, q, COL.red, 2); K.dot(ctx, p[0], p[1], 5); });
    const q = P(s.a, s.b, Q(s.a, s.b)); ln(P(s.a, s.b, F), q, COL.green, 1.6, [4, 4]); K.dot(ctx, q[0], q[1], 6, COL.green);
    const R2 = SSR / SST; g.out("y", f(Q(s.a, s.b), 2) + " lakh"); g.out("eq", f(R2, 4)); g.out("f", f(SSR / 2 / ((SST - SSR) / 5), 1));
    g.note(`ŷ = 49.23 + 4.338x₁ − 0.570x₂. Move x₁ with x₂ fixed: sales change by 4.338 per lakh of advertising, whatever the price. Red lines are residuals.`);
  }, { init(g) { K.orbit(g.canvas, cam, () => g.redraw()); } });

  /* S7 · Residual plots */
  const R8 = [1, 2, 3, 4, 5, 6, 7, 8], RD = {
    curve: [R8, [2.1, 3.9, 7.2, 11.8, 18.1, 25.9, 35.2, 46.1], "A U-shape: the straight line misses curvature although R² is high. Add an x² term."],
    good: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [7.1, 8.4, 11.6, 13.2, 14.3, 17.6, 18.8, 21.9, 22.6, 25.4, 26.3, 29.4], "No pattern and a constant spread about zero: the model is adequate."],
    fun: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [5.1, 7.2, 8.7, 11.7, 12.2, 16.4, 15.2, 21.9, 18.5, 27.6, 21.4, 33.2], "The spread grows with x: the variance is not constant. Try a transformation such as log y, or weighted least squares."],
    out: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [6.9, 9.2, 10.8, 13.1, 24.5, 17.2, 18.9, 20.8, 23.1, 25.0], "One residual is far from the rest. Check how that value was recorded before deciding what to do with it."],
    lev: [[1, 1.5, 2, 2.5, 3, 3.5, 4, 14], [7.2, 6.1, 8.0, 6.6, 7.9, 6.9, 7.6, 20], "The point far out in x has leverage near 1. It pulls the line towards itself, so its own residual is small although it decides the slope."] };
  S.w("w-resid", (g) => {
    const { ctx, w, h, s } = g, [x, y, note] = RD[s.d], c = S.corr(x, y), n = x.length, e = x.map((a, i) => y[i] - c.b0 - c.b1 * a), SSE = S.sum(e.map((a) => a * a)), sd = Math.sqrt(SSE / (n - 2)), hi = x.map((a) => 1 / n + (a - c.mx) ** 2 / c.sxx), E = Math.max(...e.map(Math.abs)) * 1.3, X = [0, Math.max(...x) + 1];
    const v1 = K.view(w, h, X, [Math.min(0, ...y), Math.max(...y) * 1.1], { pad: { t: 34, l: 44, b: h * 0.5 } }), v2 = K.view(w, h, X, [-E, E], { pad: { t: h * 0.6, l: 44 } }); S.ax(ctx, v1, { y: true, title: "data and fitted line" }); S.ax(ctx, v2, { y: true, title: "residuals", xLabel: "x" });
    ctx.save(); K.clipTo(ctx, v1); K.curve(ctx, v1, (a) => c.b0 + c.b1 * a, { color: COL.gold }); ctx.restore(); S.seg(ctx, v2.l, v2.Y(0), v2.l + v2.w, v2.Y(0), COL.gold, 1.4, [5, 5]);
    x.forEach((a, i) => { S.seg(ctx, v2.X(a), v2.Y(0), v2.X(a), v2.Y(e[i]), COL.faint, 1); K.dot(ctx, v1.X(a), v1.Y(y[i]), 4.5, COL.cream); K.dot(ctx, v2.X(a), v2.Y(e[i]), 4.5, e[i] >= 0 ? COL.green : COL.red); });
    g.out("r2", f(1 - SSE / c.syy, 3)); g.out("e", f(Math.max(...e.map(Math.abs)) / sd, 2)); g.out("h", f(Math.max(...hi), 3)); g.note(note);
  });
})();
