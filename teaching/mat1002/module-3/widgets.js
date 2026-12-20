/* ==========================================================================
   MAT1002 · Module 3 · Matrix methods for systems of ODEs · live graphs
   W1 eigenvectors of a 2×2 matrix (Session 3) ·
   W2 powers by diagonalization (Session 6) ·
   W3 principal axes of a quadratic form (Session 7) ·
   W4 the eigenvalue method for y' = Ay (Session 9) ·
   W5 normal modes of two masses (Session 10)
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  if (!K) return;
  const { $, fmt } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.22)";
  const BLUE = "rgba(150,190,255,0.9)", RED = "rgba(255,160,140,0.9)";
  const katexIn = (el, s) => { if (!el) return; if (window.katex) katex.render(s, el, { throwOnError: false }); else el.textContent = s; };
  const n2 = (v, d = 2) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d).replace("-", "−"); };
  const tex = (v, d = 2) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d); };
  const vec = (x, y) => `(${n2(x)}, ${n2(y)})`;

  /** Eigen-data of [[a,b],[c,d]]. */
  function eig2(a, b, c, d) {
    const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
    const out = { tr, det, disc };
    if (disc < -1e-9) { out.complex = { re: tr / 2, im: Math.sqrt(-disc) / 2 }; return out; }
    const s = Math.sqrt(Math.max(0, disc));
    const l1 = (tr + s) / 2, l2 = (tr - s) / 2;
    const ev = (l) => {
      // a null vector of A − λI
      const r1 = [a - l, b], r2 = [c, d - l];
      const r = Math.hypot(r1[0], r1[1]) >= Math.hypot(r2[0], r2[1]) ? r1 : r2;
      if (Math.hypot(r[0], r[1]) < 1e-9) return null;   // A = λI: every vector
      const v = [-r[1], r[0]], m = Math.hypot(v[0], v[1]);
      return [v[0] / m, v[1] / m];
    };
    out.l = [l1, l2];
    out.v = [ev(l1), ev(l2)];
    out.repeated = Math.abs(disc) < 1e-9;
    out.scalar = out.repeated && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9;
    return out;
  }
  // a unit vector as small integers, e.g. (0.894, −0.447) → [2, −1]; null if none fits
  function niceArr(v) {
    if (!v) return null;
    let [x, y] = v;
    if (Math.abs(x) < 1e-9) return [0, 1];
    if (Math.abs(y) < 1e-9) return [1, 0];
    const s = Math.min(Math.abs(x), Math.abs(y));
    for (let k = 1; k <= 12; k++) {
      const P = (x / s) * k, Q = (y / s) * k;
      if (Math.abs(P - Math.round(P)) < 1e-6 && Math.abs(Q - Math.round(Q)) < 1e-6) {
        let r = [Math.round(P), Math.round(Q)];
        if (r[0] < 0) r = [-r[0], -r[1]];
        return r;
      }
    }
    return null;
  }
  function niceVec(v) {
    if (!v) return "any";
    const r = niceArr(v);
    return r ? `(${r[0]}, ${r[1]})`.replace(/-/g, "−") : vec(v[0], v[1]);
  }
  const matStr = (M) => `[${n2(M[0])}, ${n2(M[1])}; ${n2(M[2])}, ${n2(M[3])}]`;
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  function segSet(container, value) {
    [...container.querySelectorAll("button")].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
  }
  function line(ctx, v, dx, dy, color, dash) {
    const L = 100;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.4; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(v.X(-L * dx), v.Y(-L * dy)); ctx.lineTo(v.X(L * dx), v.Y(L * dy)); ctx.stroke(); ctx.restore();
  }

  /* ---------------- W1 · eigenvectors ---------------- */
  K.widget($("#w-eig"), (root) => {
    const cv = $("canvas", root);
    const ins = [...root.querySelectorAll("#egMat input")];
    let A = [1, 4, 2, 3], x = [2.2, 0.8], v = null;
    const NOTES = {
      "1,4,2,3": "Ex. 3.1: λ = 5 with x = (1, 1) and λ = −1 with x = (2, −1). Along (1, 1) the vector is stretched 5 times; along (2, −1) it is reversed.",
      "2,1,1,2": "A symmetric matrix: real eigenvalues 3 and 1, and perpendicular eigenvectors (1, 1) and (1, −1).",
      "2,1,0,2": "λ = 2 is a double root but has only one independent eigenvector (1, 0): the matrix is defective (geometric multiplicity 1 < algebraic multiplicity 2).",
      "0,1,-1,0": "Ex. 3.5: a rotation by 90°. No real direction is kept, so the eigenvalues ±i are complex.",
    };
    function setInputs() { ins.forEach((el, i) => { el.value = A[i]; }); }
    function draw() {
      const { ctx, w, h } = K.setup(cv);
      v = K.view(w, h, [-6, 6], [-6, 6], { equal: true, pad: { l: 30, r: 12, t: 14, b: 24 } });
      K.axes(ctx, v);
      const E = eig2(...A);
      ctx.save(); K.clipTo(ctx, v);
      // unit circle and its image (scaled by 2 for visibility)
      ctx.strokeStyle = FAINT; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k <= 120; k++) { const t = (k / 120) * 2 * Math.PI, px = 2 * Math.cos(t), py = 2 * Math.sin(t); k ? ctx.lineTo(v.X(px), v.Y(py)) : ctx.moveTo(v.X(px), v.Y(py)); }
      ctx.stroke();
      ctx.strokeStyle = "rgba(243,215,145,0.35)"; ctx.beginPath();
      for (let k = 0; k <= 120; k++) { const t = (k / 120) * 2 * Math.PI, px = 2 * Math.cos(t), py = 2 * Math.sin(t); const X = A[0] * px + A[1] * py, Y = A[2] * px + A[3] * py; k ? ctx.lineTo(v.X(X), v.Y(Y)) : ctx.moveTo(v.X(X), v.Y(Y)); }
      ctx.stroke();
      if (E.v) E.v.forEach((e, i) => { if (e) line(ctx, v, e[0], e[1], i ? RED : BLUE, [6, 5]); });
      ctx.restore();
      const Ax = [A[0] * x[0] + A[1] * x[1], A[2] * x[0] + A[3] * x[1]];
      K.arrow(ctx, v.X(0), v.Y(0), v.X(Ax[0]), v.Y(Ax[1]), "rgba(150,190,255,0.95)", 2.4);
      K.arrow(ctx, v.X(0), v.Y(0), v.X(x[0]), v.Y(x[1]), GOLD, 2.6);
      K.dot(ctx, v.X(x[0]), v.Y(x[1]), 5);
      K.label(ctx, "x", v.X(x[0]) + 10, v.Y(x[1]) - 12, { color: GOLD });
      K.label(ctx, "Ax", v.X(Ax[0]) + 10, v.Y(Ax[1]) - 12, { color: "#9cbcf0" });
      // readouts
      $("#egChar", root).textContent = `λ² ${E.tr >= 0 ? "−" : "+"} ${n2(Math.abs(E.tr))}λ ${E.det >= 0 ? "+" : "−"} ${n2(Math.abs(E.det))} = 0`;
      if (E.complex) {
        $("#egLam", root).textContent = `${n2(E.complex.re)} ± ${n2(E.complex.im)}i`;
        $("#egVec", root).textContent = "complex (no real direction)";
      } else {
        $("#egLam", root).textContent = E.repeated ? `${n2(E.l[0])} (double)` : `${n2(E.l[0])}, ${n2(E.l[1])}`;
        $("#egVec", root).textContent = E.scalar ? "every vector" : E.repeated ? `${niceVec(E.v[0])} only` : `${niceVec(E.v[0])}, ${niceVec(E.v[1])}`;
      }
      const cr = x[0] * Ax[1] - x[1] * Ax[0], dt = x[0] * Ax[0] + x[1] * Ax[1];
      const ang = Math.abs(Math.atan2(cr, dt)) * 180 / Math.PI;
      const par = Math.hypot(...Ax) < 1e-9 || ang < 1.5 || ang > 178.5;
      $("#egAng", root).textContent = `${n2(ang, 1)}°` + (par ? (Math.hypot(...Ax) < 1e-9 ? "  (Ax = 0)" : `  eigenvector, λ ≈ ${n2(dt / (x[0] ** 2 + x[1] ** 2))}`) : "");
      $("#egAng", root).parentElement.classList.toggle("hl", par);
      $("#egNote", root).textContent = NOTES[A.join(",")] || "Type any entries. Real eigenvectors appear as dashed lines; when the eigenvalues are complex there is none.";
    }
    K.drag(cv, () => (v ? [{ x: v.X(x[0]), y: v.Y(x[1]), id: "x", r: 26 }, { any: true, id: "x" }] : []), (id, px, py) => {
      x = [v.ix(px), v.iy(py)];
      // snap to an eigenvector direction when close
      const E = eig2(...A);
      if (E.v) E.v.forEach((e) => { if (!e) return; const r = x[0] * e[0] + x[1] * e[1]; if (Math.hypot(x[0] - r * e[0], x[1] - r * e[1]) < 0.12) x = [r * e[0], r * e[1]]; });
      draw();
    });
    ins.forEach((el, i) => el.addEventListener("input", () => { const t = parseFloat(el.value); if (isFinite(t)) { A[i] = t; segSet($("#egPreset", root), A.join(",")); draw(); } }));
    K.segmented($("#egPreset", root), (val) => { A = val.split(",").map(Number); setInputs(); draw(); });
    setInputs(); draw();
    return { redraw: draw };
  });

  /* ---------------- W2 · powers ---------------- */
  K.widget($("#w-power"), (root) => {
    const cv = $("canvas", root), sn = $("#pwN", root);
    let A = [4, 1, 2, 3], x = [-1.5, 1], v = null;
    function draw() {
      const n = +sn.value;
      $("#pwNOut", root).textContent = n; K.fillSlider(sn);
      const { ctx, w, h } = K.setup(cv);
      v = K.view(w, h, [-3, 3], [-3, 3], { equal: true, pad: { l: 30, r: 12, t: 14, b: 24 } });
      K.axes(ctx, v);
      const E = eig2(...A);
      ctx.save(); K.clipTo(ctx, v);
      if (E.v) E.v.forEach((e, i) => { if (e) line(ctx, v, e[0], e[1], i ? RED : BLUE, [6, 5]); });
      ctx.restore();
      // iterates
      let p = x.slice(), prevLen = Math.hypot(...p), ratio = NaN;
      for (let k = 0; k <= n; k++) {
        const m = Math.hypot(...p) || 1, u = [2.4 * p[0] / m, 2.4 * p[1] / m];
        const last = k === n;
        K.arrow(ctx, v.X(0), v.Y(0), v.X(u[0]), v.Y(u[1]), last ? GOLD : `rgba(243,215,145,${0.12 + 0.5 * (k / Math.max(1, n))})`, last ? 2.6 : 1.4);
        if (last && k > 0) ratio = Math.hypot(...p) / prevLen;
        if (k < n) { prevLen = Math.hypot(...p); p = [A[0] * p[0] + A[1] * p[1], A[2] * p[0] + A[3] * p[1]]; }
      }
      const xs = [2.4 * x[0] / Math.hypot(...x), 2.4 * x[1] / Math.hypot(...x)];
      K.dot(ctx, v.X(xs[0]), v.Y(xs[1]), 5);
      K.label(ctx, "x", v.X(xs[0]) + 10, v.Y(xs[1]) - 12, { color: GOLD });
      if (n > 0) { const m = Math.hypot(...p), u = [2.4 * p[0] / m, 2.4 * p[1] / m]; K.label(ctx, `Aⁿx (n=${n})`, v.X(u[0]) + 8, v.Y(u[1]) + 14, { color: GOLD }); }
      // A^n both ways
      let M = [1, 0, 0, 1];
      for (let k = 0; k < n; k++) M = mul(M, A);
      $("#pwMul", root).textContent = matStr(M);
      if (E.v && !E.repeated && E.v[0] && E.v[1]) {
        const X = [E.v[0][0], E.v[1][0], E.v[0][1], E.v[1][1]], dX = X[0] * X[3] - X[1] * X[2];
        const Xi = [X[3] / dX, -X[1] / dX, -X[2] / dX, X[0] / dX];
        const D = [E.l[0] ** n, 0, 0, E.l[1] ** n];
        $("#pwDiag", root).textContent = matStr(mul(mul(X, D), Xi));
        const nv = (e) => niceArr(e) || e.map((t) => tex(t, 3));
        const a = nv(E.v[0]), b = nv(E.v[1]);
        katexIn($("#pwD", root), `X=\\begin{bmatrix}${a[0]}&${b[0]}\\\\${a[1]}&${b[1]}\\end{bmatrix},\\ D^{${n}}=\\begin{bmatrix}${tex(E.l[0])}^{${n}}&0\\\\0&${tex(E.l[1])}^{${n}}\\end{bmatrix}`);
      } else { $("#pwDiag", root).textContent = "not diagonalizable"; $("#pwD", root).textContent = ""; }
      $("#pwRatio", root).textContent = n > 0 ? n2(ratio, 3) : "—";
    }
    K.drag(cv, () => (v ? [{ any: true, id: "x" }] : []), (id, px, py) => { const t = [v.ix(px), v.iy(py)]; if (Math.hypot(...t) > 0.05) x = t; draw(); });
    sn.addEventListener("input", draw);
    K.segmented($("#pwPreset", root), (val) => { A = val.split(",").map(Number); draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W3 · quadratic forms ---------------- */
  K.widget($("#w-qform"), (root) => {
    const cv = $("canvas", root);
    const S = { a: $("#qfA", root), b: $("#qfB", root), c: $("#qfC", root), k: $("#qfK", root) };
    function draw() {
      const a = +S.a.value, b = +S.b.value, c = +S.c.value, k = +S.k.value;
      ["a", "b", "c", "k"].forEach((key) => { $(`#qf${key.toUpperCase()}Out`, root).textContent = n2(+S[key].value); K.fillSlider(S[key]); });
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [-4, 4], [-4, 4], { equal: true, pad: { l: 30, r: 12, t: 14, b: 24 } });
      const Q = (x, y) => a * x * x + 2 * b * x * y + c * y * y;
      const g = K.sample(Q, v, 160);
      const lim = Math.max(Math.abs(g.min), Math.abs(g.max)) || 1;
      K.heat(ctx, v, g, { min: -lim, max: lim, alpha: 0.35 });
      K.axes(ctx, v);
      const lv = [];
      for (let t = -24; t <= 24; t += 3) if (t !== 0) lv.push(t);
      K.contours(ctx, v, g, lv, () => ({ color: "rgba(244,236,219,0.16)", width: 1 }));
      if (k !== 0) K.contours(ctx, v, g, [k], () => ({ color: GOLD, width: 2.6 }));
      else K.contours(ctx, v, g, [1e-9], () => ({ color: GOLD, width: 2.6 }));
      const E = eig2(a, b, b, c);
      ctx.save(); K.clipTo(ctx, v);
      const vs = E.v && E.v[0] && E.v[1] ? E.v : [[1, 0], [0, 1]];
      vs.forEach((e, i) => line(ctx, v, e[0], e[1], i ? RED : BLUE));
      ctx.restore();
      vs.forEach((e, i) => K.label(ctx, `x${i + 1}`, v.X(3.3 * e[0]), v.Y(3.3 * e[1]), { color: i ? "#f0a08c" : "#9cbcf0" }));
      const l = E.l || [NaN, NaN];
      $("#qfLam", root).textContent = `λ₁ = ${n2(l[0])}, λ₂ = ${n2(l[1])}`;
      const term = (lam, i) => (Math.abs(lam) < 1e-9 ? "" : `${lam < 0 ? "− " : i ? "+ " : ""}${n2(Math.abs(lam)) === "1" ? "" : n2(Math.abs(lam))}y${i ? "₂" : "₁"}²`);
      $("#qfCan", root).textContent = (term(l[0], 0) + " " + term(l[1], l[0] === 0 ? 0 : 1)).trim() || "0";
      const pos = l.filter((t) => t > 1e-9).length, neg = l.filter((t) => t < -1e-9).length, r = pos + neg;
      const nat = r === 0 ? "zero form" : pos === 2 ? "positive definite" : neg === 2 ? "negative definite" : pos && neg ? "indefinite" : pos ? "positive semidefinite" : "negative semidefinite";
      $("#qfNat", root).textContent = nat;
      $("#qfRIS", root).textContent = `${r} · ${pos} · ${pos - neg}`;
    }
    Object.values(S).forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#qfPreset", root), (val) => { const [a, b, c, k] = val.split(",").map(Number); S.a.value = a; S.b.value = b; S.c.value = c; S.k.value = k; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W4 · eigenvalue method ---------------- */
  K.widget($("#w-phase"), (root) => {
    const cv = $("canvas", root), s1 = $("#phY1", root), s2 = $("#phY2", root);
    const P = {
      ex1: { A: [1, 4, 2, 3], y0: [3, 0], T: 1.2, r: 5, note: "Ex. 9.1: λ = 5, −1. The e^{5t} part dominates, so both components grow unless c₁ = 0 (start on the line y₂ = −y₁/2)." },
      tank: { A: [-0.2, 0.2, 0.2, -0.2], y0: [3, 0], T: 25, r: 1, note: "Ex. 9.2 (scaled: 30 lb of salt shown as 3): λ = 0, −0.4. The salt evens out between the tanks; both amounts tend to the average of the initial amounts." },
      cplx: { A: [1, -1, 1, 1], y0: [1, 0], T: 4, r: 1, note: "Ex. 9.4: λ = 1 ± i. The solution is e^{t}(cos t, sin t): it oscillates with a growing amplitude (dashed envelope ±|y(0)|e^{t})." },
      defect: { A: [3, 1, -1, 1], y0: [1, 0], T: 1.2, r: 1, note: "Ex. 9.5: λ = 2 is a double root with only one eigenvector, so the second solution is te^{2t}x + e^{2t}u with (A − 2I)u = x." },
    };
    let key = "ex1";
    // exact solution by the matrix exponential of a 2×2 matrix
    function expAt(A, t) {
      const [a, b, c, d] = A, m = (a + d) / 2, q = (a - m) * (d - m) - b * c; // N = A − mI, N² = −q I
      const N = [a - m, b, c, d - m];
      let f, g; // e^{At} = e^{mt}(f I + g N)
      if (q > 1e-12) { const w = Math.sqrt(q); f = Math.cos(w * t); g = Math.sin(w * t) / w; }
      else if (q < -1e-12) { const w = Math.sqrt(-q); f = Math.cosh(w * t); g = Math.sinh(w * t) / w; }
      else { f = 1; g = t; }
      const e = Math.exp(m * t);
      return [e * (f + g * N[0]), e * g * N[1], e * g * N[2], e * (f + g * N[3])];
    }
    function draw() {
      const C = P[key], A = C.A, y0 = [+s1.value, +s2.value];
      $("#phY1Out", root).textContent = n2(y0[0]); $("#phY2Out", root).textContent = n2(y0[1]); K.fillSlider(s1); K.fillSlider(s2);
      katexIn($("#phEq", root), `\\mathbf y'=\\begin{bmatrix}${tex(A[0])}&${tex(A[1])}\\\\${tex(A[2])}&${tex(A[3])}\\end{bmatrix}\\mathbf y`);
      const sol = (t) => { const M = expAt(A, t); return [M[0] * y0[0] + M[1] * y0[1], M[2] * y0[0] + M[3] * y0[1]]; };
      let ymax = 1;
      for (let k = 0; k <= 100; k++) { const y = sol((C.T * k) / 100); ymax = Math.max(ymax, Math.abs(y[0]), Math.abs(y[1])); }
      ymax = Math.min(ymax, 60) * 1.1;
      const { ctx, w, h } = K.setup(cv);
      const v = K.view(w, h, [0, C.T], [-ymax, ymax], { pad: { l: 44, r: 14, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "t" });
      const E = eig2(...A);
      ctx.save(); K.clipTo(ctx, v);
      let consts = "—";
      if (!E.complex && !E.repeated && E.v[0] && E.v[1]) {
        const [x1, x2] = E.v, det = x1[0] * x2[1] - x2[0] * x1[1];
        const c1 = (y0[0] * x2[1] - x2[0] * y0[1]) / det, c2 = (x1[0] * y0[1] - y0[0] * x1[1]) / det;
        // constants for the integer eigenvectors shown in the notes: c·x = c'·r with r = nice(x)
        const cn = (cc, x) => { const r = niceArr(x); return r ? (cc * (x[0] * r[0] + x[1] * r[1])) / (r[0] ** 2 + r[1] ** 2) : cc; };
        consts = `c₁ = ${n2(cn(c1, x1), 3)} for ${niceVec(x1)}, c₂ = ${n2(cn(c2, x2), 3)} for ${niceVec(x2)}`;
        [[c1, x1, E.l[0], BLUE], [c2, x2, E.l[1], RED]].forEach(([cc, x, l, col]) => {
          K.curve(ctx, v, (t) => cc * Math.exp(l * t) * x[0], { color: col, width: 1.2, dash: [5, 4] });
          K.curve(ctx, v, (t) => cc * Math.exp(l * t) * x[1], { color: col, width: 1.2, dash: [2, 3] });
        });
      } else if (E.complex) {
        const r0 = Math.hypot(...y0), al = E.complex.re;
        K.curve(ctx, v, (t) => r0 * Math.exp(al * t), { color: FAINT, width: 1.2, dash: [5, 4] });
        K.curve(ctx, v, (t) => -r0 * Math.exp(al * t), { color: FAINT, width: 1.2, dash: [5, 4] });
        consts = "y = e^{αt}(c₁ cos βt + c₂ sin βt) form";
      } else consts = "y = (c₁ + c₂t)e^{λt} form";
      K.curve(ctx, v, (t) => sol(t)[0], { color: GOLD, width: 2.6 });
      K.curve(ctx, v, (t) => sol(t)[1], { color: CREAM, width: 2.2 });
      ctx.restore();
      K.label(ctx, "y₁", v.X(C.T) - 8, v.Y(Math.max(-ymax * 0.9, Math.min(ymax * 0.9, sol(C.T)[0]))), { align: "right", color: GOLD });
      K.label(ctx, "y₂", v.X(C.T * 0.78), v.Y(Math.max(-ymax * 0.9, Math.min(ymax * 0.9, sol(C.T * 0.78)[1]))) + 14, { align: "right", color: CREAM });
      $("#phLam", root).textContent = E.complex ? `${n2(E.complex.re)} ± ${n2(E.complex.im)}i` : E.repeated ? `${n2(E.l[0])} (double)` : `${n2(E.l[0])}, ${n2(E.l[1])}`;
      $("#phC", root).textContent = consts;
      const yT = sol(60), big = Math.max(Math.abs(yT[0]), Math.abs(yT[1]));
      $("#phLong", root).textContent = big > 1e3 ? "grows without bound" : big < 1e-3 ? "decays to 0" : `tends to ${vec(yT[0], yT[1])}`;
      $("#phNote", root).textContent = C.note + " Dashed blue and red: the two eigen-solutions (long dashes y₁-parts, short dashes y₂-parts); gold and cream are their sums.";
    }
    [s1, s2].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#phPreset", root), (val) => { key = val; s1.value = P[key].y0[0]; s2.value = P[key].y0[1]; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W5 · normal modes ---------------- */
  K.widget($("#w-modes"), (root) => {
    const cv = $("canvas", root), sk = $("#mdK", root), play = $("#mdPlay", root);
    const P = {
      ex3: { A: () => [-5, 2, 2, -2], tex: () => "\\mathbf y''=\\begin{bmatrix}-5&2\\\\2&-2\\end{bmatrix}\\mathbf y", note: "Ex. 10.3: λ = −1, −6, so ω = 1 and √6. Mode 1 (1, 2): the masses move together; mode 2 (2, −1): they move against each other." },
      ex4: { A: () => [-2, 1, 1, -2], tex: () => "\\mathbf y''=\\begin{bmatrix}-2&1\\\\1&-2\\end{bmatrix}\\mathbf y", note: "Ex. 10.4: three equal springs. Mode 1 (1, 1) with ω = 1 leaves the middle spring unstretched; mode 2 (1, −1) with ω = √3 stretches it." },
      kc: { A: (k) => [-(1 + k), k, k, -(1 + k)], tex: (k) => `\\mathbf y''=\\begin{bmatrix}-${tex(1 + k)}&${tex(k)}\\\\${tex(k)}&-${tex(1 + k)}\\end{bmatrix}\\mathbf y`, note: "Two unit masses, wall springs of stiffness 1 and a coupling spring k (as in the assignment). ω₁ = 1 for every k; ω₂ = √(1 + 2k). A weak coupling and y(0) = (1, 0) give beats: the energy passes back and forth." },
    };
    let key = "ex3", start = "given", t0 = 0, raf = null, tNow = 0;
    const T = 20;
    function modes() {
      const A = P[key].A(+sk.value), E = eig2(...A);
      // symmetric, negative definite: λ₁ ≥ λ₂ (λ₁ is the slower mode)
      return { A, l: E.l, v: E.v, om: E.l.map((l) => Math.sqrt(Math.max(0, -l))) };
    }
    function draw() {
      const M = modes();
      $("#mdKRow", root).hidden = key !== "kc";
      $("#mdKOut", root).textContent = n2(+sk.value); K.fillSlider(sk);
      katexIn($("#mdEq", root), P[key].tex(+sk.value));
      const y0 = start === "m1" ? M.v[0] : start === "m2" ? M.v[1] : [1, 0];
      const c = M.v.map((e) => e[0] * y0[0] + e[1] * y0[1]);
      const y = (t) => [0, 1].map((i) => c[0] * Math.cos(M.om[0] * t) * M.v[0][i] + c[1] * Math.cos(M.om[1] * t) * M.v[1][i]);
      const { ctx, w, h } = K.setup(cv);
      const top = 92;
      // masses between walls
      const L = 40, R = w - 40, mid = (L + R) / 2, gap = (R - L) / 3, amp = Math.min(gap * 0.35, 46), yy = 46;
      const yt = y(tNow), p1 = L + gap + amp * yt[0], p2 = L + 2 * gap + amp * yt[1];
      ctx.save();
      ctx.fillStyle = "rgba(227,194,122,0.25)"; ctx.fillRect(L - 10, yy - 26, 10, 52); ctx.fillRect(R, yy - 26, 10, 52);
      const spring = (x0, x1) => { ctx.strokeStyle = CREAM; ctx.lineWidth = 1.6; ctx.beginPath(); const n = 10; ctx.moveTo(x0, yy); for (let i = 1; i < n; i++) ctx.lineTo(x0 + ((x1 - x0) * i) / n, yy + (i % 2 ? -8 : 8)); ctx.lineTo(x1, yy); ctx.stroke(); };
      spring(L, p1 - 16); spring(p1 + 16, p2 - 16); spring(p2 + 16, R);
      [[p1, GOLD, "m₁"], [p2, "rgba(150,190,255,0.95)", "m₂"]].forEach(([p, col, lab]) => { ctx.fillStyle = col; ctx.fillRect(p - 16, yy - 16, 32, 32); ctx.fillStyle = "#070a14"; ctx.font = "italic 13px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(lab, p, yy); });
      ctx.strokeStyle = FAINT; ctx.setLineDash([3, 4]); [L + gap, L + 2 * gap].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, yy + 22); ctx.lineTo(x, yy + 34); ctx.stroke(); });
      ctx.restore();
      void mid;
      const v = K.view(w, h, [0, T], [-1.6, 1.6], { pad: { l: 40, r: 14, t: top, b: 28 } });
      K.axes(ctx, v, { xLabel: "t" });
      ctx.save(); K.clipTo(ctx, v);
      K.curve(ctx, v, (t) => y(t)[0], { color: GOLD, width: 2.4 });
      K.curve(ctx, v, (t) => y(t)[1], { color: "rgba(150,190,255,0.95)", width: 2.2 });
      ctx.strokeStyle = FAINT; ctx.beginPath(); ctx.moveTo(v.X(tNow), v.t); ctx.lineTo(v.X(tNow), v.t + v.h); ctx.stroke();
      ctx.restore();
      K.label(ctx, "y₁", v.l + 8, v.t + 12, { color: GOLD }); K.label(ctx, "y₂", v.l + 40, v.t + 12, { color: "#9cbcf0" });
      $("#mdLam", root).textContent = `${n2(M.l[0])}, ${n2(M.l[1])}`;
      $("#mdOm", root).textContent = `${n2(M.om[0], 3)}, ${n2(M.om[1], 3)}`;
      $("#mdVec", root).textContent = `${niceVec(M.v[0])}, ${niceVec(M.v[1])}`;
      $("#mdNote", root).textContent = P[key].note;
    }
    function loop(ts) { if (!t0) t0 = ts; tNow = ((ts - t0) / 1000 * 1.6) % T; draw(); raf = requestAnimationFrame(loop); }
    play.addEventListener("click", () => {
      const on = play.getAttribute("aria-pressed") !== "true";
      play.setAttribute("aria-pressed", String(on)); play.textContent = on ? "Pause" : "Play motion";
      if (on) { t0 = 0; raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); raf = null; }
    });
    sk.addEventListener("input", draw);
    K.segmented($("#mdPreset", root), (val) => { key = val; draw(); });
    K.segmented($("#mdStart", root), (val) => { start = val; draw(); });
    draw();
    return { redraw: draw };
  });
})();
