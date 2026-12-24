/* MAT1010 Module 1: live graphs (Venn diagram, reliability, Bayes tree, pmf/cdf, pdf/cdf, moments, joint density, covariance) */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f } = S;

  /* S1 · Venn diagram: circle areas in proportion to P(E), P(F), P(EF) */
  const lens = (r, R, d) => {
    if (d >= r + R) return 0;
    if (d <= Math.abs(r - R)) return Math.PI * Math.min(r, R) ** 2;
    const a = Math.acos((d * d + r * r - R * R) / (2 * d * r)), b = Math.acos((d * d + R * R - r * r) / (2 * d * R));
    return r * r * (a - Math.sin(2 * a) / 2) + R * R * (b - Math.sin(2 * b) / 2);
  };
  S.w("w-venn", (g) => {
    const { ctx, w, h, s } = g;
    const lo = Math.max(0, s.a + s.b - 1), hi = Math.min(s.a, s.b);
    if (s.ab < lo - 1e-9 || s.ab > hi + 1e-9) { g.set("ab", Math.min(hi, Math.max(lo, s.ab)).toFixed(2)); s.ab = Math.min(hi, Math.max(lo, s.ab)); g.root.querySelector('[data-v="ab"]').textContent = f(s.ab, 2); }
    const ra = Math.sqrt(s.a / Math.PI), rb = Math.sqrt(s.b / Math.PI);
    let l = Math.abs(ra - rb), u = ra + rb;
    for (let i = 0; i < 50; i++) { const m = (l + u) / 2; lens(ra, rb, m) > s.ab ? (l = m) : (u = m); }
    const d = s.ab < 1e-6 ? ra + rb + 0.02 : (l + u) / 2;
    const bx = 14, by = 34, bw = w - 28, bh = h - 50;
    const sc = Math.min((bh * 0.9) / (2 * Math.sqrt(0.9 / Math.PI)), (bw * 0.92) / 1.65);
    const L = -ra, Rr = Math.max(ra, d + rb), cx = w / 2 - ((L + Rr) / 2) * sc, cy = by + bh / 2;
    const A = [cx, cy, ra * sc], B = [cx + d * sc, cy, rb * sc];
    const circ = (c) => { ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, 2 * Math.PI); };
    const clipOut = (c) => { ctx.beginPath(); ctx.rect(bx, by, bw, bh); circ(c); ctx.clip("evenodd"); };
    ctx.save(); ctx.fillStyle = COL.goldFill.replace("0.32", "0.5");
    if (s.ev === "or") { ctx.beginPath(); circ(A); circ(B); ctx.fill(); }
    if (s.ev === "and") { ctx.beginPath(); circ(A); ctx.clip(); ctx.beginPath(); circ(B); ctx.fill(); }
    if (s.ev === "not") { clipOut(A); ctx.fillRect(bx, by, bw, bh); }
    if (s.ev === "only") { clipOut(B); ctx.beginPath(); circ(A); ctx.fill(); }
    if (s.ev === "none") { clipOut(A); clipOut(B); ctx.fillRect(bx, by, bw, bh); }
    ctx.restore();
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 1.4; ctx.strokeRect(bx, by, bw, bh);
    ctx.lineWidth = 2; [[A, COL.gold], [B, COL.blue]].forEach(([c, col]) => { ctx.strokeStyle = col; ctx.beginPath(); circ(c); ctx.stroke(); });
    const it = "italic 17px Fraunces, Georgia, serif";
    S.text(ctx, "S", bx + 16, by + 16, COL.cream, "center", it);
    S.text(ctx, "E", A[0] - A[2] * 0.6, cy - A[2] * 0.45, COL.gold, "center", it); S.text(ctx, "F", B[0] + B[2] * 0.6, cy - B[2] * 0.45, COL.blue, "center", it);
    const val = { or: s.a + s.b - s.ab, and: s.ab, not: 1 - s.a, only: s.a - s.ab, none: 1 - s.a - s.b + s.ab }[s.ev];
    g.out("p", f(val, 2)); g.out("cond", f(s.ab / s.b)); const ind = Math.abs(s.ab - s.a * s.b) < 0.0051;
    g.out("ind", ind ? "yes" : "no");
    g.note(s.ab < 1e-6 ? "The events are mutually exclusive: if one occurs, the other cannot. They are therefore <em>dependent</em>." :
      `Union rule: ${f(s.a, 2)} + ${f(s.b, 2)} − ${f(s.ab, 2)} = ${f(s.a + s.b - s.ab, 2)}. Independence needs P(EF) = ${f(s.a * s.b)}.`);
  });

  /* S2 · Reliability block diagram */
  S.w("w-rel", (g) => {
    const { ctx, w, h, s } = g, m = h / 2 + 6, bw = Math.min(92, w * 0.17), bh = 46;
    const box = (x, y, n, p) => {
      ctx.fillStyle = `rgba(159,214,160,${0.1 + 0.45 * p})`; ctx.strokeStyle = p > 0.5 ? COL.green : COL.red; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 8) : ctx.rect(x - bw / 2, y - bh / 2, bw, bh); ctx.fill(); ctx.stroke();
      S.text(ctx, n, x, y - 9, COL.cream, "center", "italic 17px Fraunces, Georgia, serif"); S.text(ctx, f(p, 2), x, y + 11, COL.cream, "center", "11.5px 'JetBrains Mono', monospace");
    };
    const ln = (...p) => { for (let i = 0; i + 3 < p.length; i += 2) S.seg(ctx, p[i], p[i + 1], p[i + 2], p[i + 3], COL.gold, 2); };
    const { a, b, c } = s; let R, x0 = 18, x1 = w - 18;
    if (s.cfg === "series") { R = a * b * c; ln(x0, m, x1, m); [["A", a], ["B", b], ["C", c]].forEach(([n, p], i) => box(w * (0.22 + 0.28 * i), m, n, p)); }
    if (s.cfg === "parallel") {
      R = 1 - (1 - a) * (1 - b) * (1 - c); const L = w * 0.26, Q = w * 0.74, dy = Math.min(82, h * 0.26);
      ln(x0, m, L, m); ln(Q, m, x1, m); [["A", a], ["B", b], ["C", c]].forEach(([n, p], i) => { const y = m + (i - 1) * dy; ln(L, m, L, y, Q, y, Q, m); box(w / 2, y, n, p); });
    }
    if (s.cfg === "mixed") {
      R = a * (1 - (1 - b) * (1 - c)); const L = w * 0.47, Q = w * 0.85, dy = Math.min(58, h * 0.18);
      ln(x0, m, L, m); ln(Q, m, x1, m); [["B", b], ["C", c]].forEach(([n, p], i) => { const y = m + (i ? dy : -dy); ln(L, m, L, y, Q, y, Q, m); box((L + Q) / 2, y, n, p); }); box(w * 0.25, m, "A", a);
    }
    K.dot(ctx, x0, m, 4); K.dot(ctx, x1, m, 4);
    const failA = s.cfg === "series" ? a * (1 - b * c) : s.cfg === "parallel" ? 0 : a * (1 - b) * (1 - c);
    g.out("r", f(R, 4)); g.out("f", f(1 - R, 4)); g.out("ga", R > 0.99999 ? "—" : f(failA / (1 - R), 3));
    g.note({ series: "Series: every component must work, so the system is <em>weaker</em> than its weakest part.", parallel: "Parallel: it fails only if all fail, so the system is <em>stronger</em> than its best part.", mixed: "Reduce B and C to one block first, R<sub>BC</sub> = 1 − (1 − p<sub>B</sub>)(1 − p<sub>C</sub>), then multiply by p<sub>A</sub>." }[s.cfg]);
  });

  /* S3 · Tree and Bayes */
  const CASES = {
    ins: { v: [0.3, 0.4, 0.2], t: "F = accident prone, E = accident within a year (Example 3.1)." },
    med: { v: [0.005, 0.95, 0.01], t: "F = has the disease, E = positive test. The disease is rare, so most positives come from healthy people." },
    spam: { v: [0.4, 0.25, 0.02], t: "F = spam, E = the word “free” appears." },
  };
  S.w("w-bayes", (g) => {
    const { ctx, w, h, s } = g, top = 34, bot = h - 76, mid = (top + bot) / 2, X = [26, w * 0.33, w * 0.62];
    const y1 = [top + (bot - top) * 0.22, top + (bot - top) * 0.78], dy = (bot - top) * 0.16;
    const br = (x0, y0, x, y, p, col) => { S.seg(ctx, x0, y0, x, y, col, 1 + 5 * p); const mx = (x0 + x) / 2, my = (y0 + y) / 2; K.label(ctx, f(p, 3).replace(/0+$/, "").replace(/\.$/, ""), mx, my, { align: "center", font: "11px 'JetBrains Mono', monospace" }); };
    const it = "italic 16px Fraunces, Georgia, serif";
    const leaf = [[s.p * s.s, COL.gold, "E"], [s.p * (1 - s.s), COL.faint, "Eᶜ"], [(1 - s.p) * s.q, COL.blue, "E"], [(1 - s.p) * (1 - s.q), COL.faint, "Eᶜ"]];
    [[s.p, "F"], [1 - s.p, "Fᶜ"]].forEach(([p, n], i) => {
      br(X[0], mid, X[1], y1[i], p, i ? COL.blue : COL.gold); S.text(ctx, n, X[1] + 16, y1[i], COL.cream, "center", it);
      [0, 1].forEach((j) => {
        const q = i ? s.q : s.s, y = y1[i] + (j ? dy : -dy), k = leaf[2 * i + j];
        br(X[1] + 32, y1[i], X[2], y, j ? 1 - q : q, k[1]); S.text(ctx, k[2], X[2] + 16, y, COL.cream, "center", it);
        S.text(ctx, "= " + f(k[0], 4), X[2] + 34, y, j ? "rgba(169,163,148,.8)" : k[1], "left", "12.5px 'JetBrains Mono', monospace");
      });
    });
    K.dot(ctx, X[0], mid, 4);
    const pe = leaf[0][0] + leaf[2][0], post = pe > 0 ? leaf[0][0] / pe : 0;
    S.text(ctx, "All cases with E, split by origin", 26, h - 56, "rgba(231,225,211,.8)", "left");
    if (pe > 0) S.stack(ctx, 26, h - 44, w - 52, 26, [[leaf[0][0], COL.gold, "from F  " + f(post * 100, 1) + "%"], [leaf[2][0], COL.blue, "from Fᶜ  " + f(100 - post * 100, 1) + "%"]]);
    g.out("post", f(post, 4)); g.out("pe", f(pe, 4)); g.out("two", f((post * s.s) / (post * s.s + (1 - post) * s.q), 4));
    g.note(CASES[s.case].t);
  }, { seg(k, v, g) { const c = CASES[v].v; g.set("p", c[0]); g.set("s", c[1]); g.set("q", c[2]); } });

  /* S4 · pmf and cdf */
  const PMF = {
    coins: { x: [0, 1, 2, 3], p: [1, 3, 3, 1].map((a) => a / 8) },
    die: { x: [1, 2, 3, 4, 5, 6], p: Array(6).fill(1 / 6) },
    dice: { x: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], p: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((a) => a / 36) },
  };
  S.w("w-cdf", (g) => {
    const { ctx, w, h, s } = g, D = PMF[s.d], a = D.x[0] - 1, b = D.x[D.x.length - 1] + 1, near = Math.round(a + s.t * (b - a));
    let x = a + s.t * (b - a); if (Math.abs(x - near) < 0.06) x = near;
    const v1 = K.view(w, h, [a, b], [0, Math.max(...D.p) * 1.2], { pad: { t: 34, b: h * 0.56, l: 46 } }), v2 = K.view(w, h, [a, b], [0, 1.08], { pad: { t: h * 0.53, b: 30, l: 46 } });
    S.ax(ctx, v1, { y: true, title: "pmf p(x)", xs: D.x }); S.ax(ctx, v2, { y: true, title: "cdf F(x)", xs: D.x });
    let F = 0, jump = 0;
    D.x.forEach((xi, i) => { const on = xi <= x + 1e-9; if (on) F += D.p[i]; if (Math.abs(xi - x) < 1e-9) jump = D.p[i]; S.bar(ctx, v1, xi, D.p[i], 0.34, on ? COL.gold : "rgba(244,236,219,.22)"); });
    let c = 0; ctx.lineWidth = 2;
    S.seg(ctx, v2.X(a), v2.Y(0), v2.X(D.x[0]), v2.Y(0), COL.blue, 2.2);
    D.x.forEach((xi, i) => {
      const y0 = c; c += D.p[i]; const nx = i + 1 < D.x.length ? D.x[i + 1] : b;
      S.seg(ctx, v2.X(xi), v2.Y(y0), v2.X(xi), v2.Y(c), COL.faint, 1, [3, 3]); S.seg(ctx, v2.X(xi), v2.Y(c), v2.X(nx), v2.Y(c), COL.blue, 2.2);
      ctx.beginPath(); ctx.arc(v2.X(xi), v2.Y(y0), 3.4, 0, 7); ctx.fillStyle = "#0b0f1c"; ctx.fill(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(v2.X(xi), v2.Y(c), 3.6, 0, 7); ctx.fillStyle = COL.blue; ctx.fill();
    });
    S.vline(ctx, v1, x, COL.gold, [4, 4]); S.vline(ctx, v2, x, COL.gold, [4, 4]); K.dot(ctx, v2.X(x), v2.Y(F), 5);
    g.out("F", f(F, 4)); g.out("x", f(x, 2)); g.out("jump", f(jump, 4));
    g.note("Filled dots belong to the graph: F is continuous from the right, and each jump of F equals the pmf at that point.");
  });

  /* S5 · pdf and cdf */
  const PDF = {
    lin: { r: [0, 2], x: [0, 2.2], f: (x) => (x >= 0 && x <= 2 ? x / 2 : 0), F: (x) => (x < 0 ? 0 : x > 2 ? 1 : (x * x) / 4), m: Math.SQRT2, top: 1.15, note: "f(x) = x/2 on (0, 2). The median is √2, where F reaches ½." },
    exp: { r: [0, 5], x: [0, 5.4], f: (x) => (x < 0 ? 0 : Math.exp(-x)), F: (x) => (x < 0 ? 0 : 1 - Math.exp(-x)), m: Math.LN2, top: 1.15, note: "f(x) = e⁻ˣ: a density may be close to 1, or larger, because only its <em>area</em> is a probability." },
    par: { r: [-1, 1], x: [-1.1, 1.1], f: (x) => (Math.abs(x) <= 1 ? 0.75 * (1 - x * x) : 0), F: (x) => (x < -1 ? 0 : x > 1 ? 1 : 0.5 + 0.75 * (x - (x * x * x) / 3)), m: 0, top: 0.9, note: "f(x) = ¾(1 − x²) on (−1, 1) is symmetric, so mean and median are both 0." },
  };
  S.w("w-pdf", (g) => {
    const { ctx, w, h, s } = g, D = PDF[s.d], q = (t) => D.r[0] + t * (D.r[1] - D.r[0]), a = q(Math.min(s.a, s.b)), b = q(Math.max(s.a, s.b));
    const v1 = K.view(w, h, D.x, [0, D.top], { pad: { t: 34, b: h * 0.54, l: 46 } }), v2 = K.view(w, h, D.x, [0, 1.08], { pad: { t: h * 0.55, b: 30, l: 46 } });
    S.ax(ctx, v1, { y: true, title: "pdf f(x)" }); S.ax(ctx, v2, { y: true, title: "cdf F(x)" });
    S.shade(ctx, v1, D.f, a, b, COL.goldFill); K.curve(ctx, v1, D.f, { color: COL.gold }); K.curve(ctx, v2, D.F, { color: COL.blue });
    [a, b].forEach((x) => { S.vline(ctx, v1, x, COL.faint, [3, 4]); S.seg(ctx, v2.X(x), v2.Y(0), v2.X(x), v2.Y(D.F(x)), COL.faint, 1.3, [3, 4]); S.seg(ctx, v2.l, v2.Y(D.F(x)), v2.X(x), v2.Y(D.F(x)), COL.faint, 1.3, [3, 4]); });
    S.seg(ctx, v2.l, v2.Y(D.F(a)), v2.l, v2.Y(D.F(b)), COL.gold, 5);
    S.seg(ctx, v2.X(D.m), v2.Y(0), v2.X(D.m), v2.Y(0.5), COL.red, 1.4, [2, 4]); K.dot(ctx, v2.X(D.m), v2.Y(0.5), 3.5, COL.red, false);
    g.out("p", f(D.F(b) - D.F(a), 4)); g.out("ab", `${f(a, 2)} to ${f(b, 2)}`); g.out("m", f(D.m, 3)); g.note(D.note + " The gold strip on the F-axis has length P(a &lt; X &lt; b).");
  }, { seg(k, v, g) { g.set("a", 0.25); g.set("b", 0.75); } });

  /* S6 · Moments: draggable bars */
  const SH = { sym: [1, 3, 6, 8, 6, 3, 1], right: [8, 7, 5, 3, 2, 1, 0.6], left: [0.6, 1, 2, 3, 5, 7, 8], flat: [4, 4, 4, 4, 4, 4, 4] };
  let mv;
  S.w("w-moments", (g) => {
    const { ctx, w, h, s } = g, T = S.sum(s.wt), p = s.wt.map((a) => a / T), v = (mv = K.view(w, h, [-0.7, 6.7], [0, 10.5], { pad: { t: 34, b: 58, l: 20 } }));
    S.ax(ctx, v, { xs: [0, 1, 2, 3, 4, 5, 6], xLabel: "x" });
    s.wt.forEach((a, i) => { S.bar(ctx, v, i, a, 0.62, COL.goldFill, COL.gold); S.text(ctx, f(p[i], 2), v.X(i), v.Y(a) - 12, COL.cream, "center", "11px 'JetBrains Mono', monospace"); S.seg(ctx, v.X(i) - 10, v.Y(a), v.X(i) + 10, v.Y(a), COL.gold, 4); });
    const mu = S.sum(p.map((q, i) => q * i)), m = (r) => S.sum(p.map((q, i) => q * (i - mu) ** r)), sd = Math.sqrt(m(2)), g1 = m(3) / sd ** 3, b2 = m(4) / m(2) ** 2;
    const X = v.X(mu), Y = v.t + v.h + 24; ctx.fillStyle = COL.red; ctx.beginPath(); ctx.moveTo(X, Y - 2); ctx.lineTo(X - 10, Y + 16); ctx.lineTo(X + 10, Y + 16); ctx.fill();
    S.seg(ctx, v.X(mu - sd), Y - 2, v.X(mu + sd), Y - 2, COL.red, 2); S.text(ctx, "μ ± σ", v.X(mu + sd) + 24, Y - 2, COL.red);
    g.out("mu", f(mu)); g.out("var", f(m(2))); g.out("g1", f(g1)); g.out("b2", f(b2));
    g.note(`${Math.abs(g1) < 0.05 ? "Symmetric (γ₁ ≈ 0)" : g1 > 0 ? "Skewed to the right (γ₁ > 0): the long tail is on the right" : "Skewed to the left (γ₁ < 0): the long tail is on the left"}. ${Math.abs(b2 - 3) < 0.1 ? "β₂ is close to 3, like a normal curve." : b2 < 3 ? "Platykurtic: β₂ &lt; 3." : "Leptokurtic: β₂ &gt; 3."} The mean is the balance point of the bars.`);
  }, {
    state: { wt: SH.sym.slice() }, seg(k, v, g) { g.s.wt = SH[v].slice(); },
    handles: (g) => (mv ? g.s.wt.map((a, i) => ({ x: mv.X(i), y: mv.Y(a), r: 26, id: i })) : []),
    drag(g, i, px, py) { g.s.wt[i] = Math.max(0.05, Math.min(10, mv.iy(py))); },
  });

  /* S7 · Joint density */
  const J = {
    sq: { f: (x, y) => x + y, top: () => 1, fx: (x) => x + 0.5, ey: (x) => (x / 2 + 1 / 3) / (x + 0.5), tri: 1 / 3, max: 2, note: "f = x + y on the unit square. The slice changes shape as x moves, so X and Y are <em>dependent</em>." },
    tri: { f: (x, y) => (y < x ? 8 * x * y : 0), top: (x) => x, fx: (x) => 4 * x ** 3, ey: (x) => (2 * x) / 3, tri: 1 / 6, max: 8, note: "f = 8xy only on the triangle 0 &lt; y &lt; x &lt; 1. The support is not a rectangle, so X and Y are <em>dependent</em> although 8xy looks like a product." },
    ind: { f: (x, y) => 4 * x * y, top: () => 1, fx: (x) => 2 * x, ey: () => 2 / 3, tri: 1 / 6, max: 4, note: "f = 4xy = (2x)(2y) on the unit square. The conditional pdf is 2y for every x: X and Y are <em>independent</em>." },
  };
  S.w("w-joint", (g) => {
    const { ctx, w, h, s } = g, D = J[s.d], nar = w < 480, side = Math.min(nar ? w * 0.52 : w * 0.5, h - 74);
    const v = K.view(w, h, [0, 1], [0, 1], { pad: { l: 40, t: 34, r: w - 40 - side, b: h - 34 - side } });
    const N = 48; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const z = D.f((i + 0.5) / N, (j + 0.5) / N); if (z > 0) { const c = K.cmap(0.12 + 0.8 * (z / D.max)); ctx.fillStyle = `rgb(${c.map(Math.round).join()})`; ctx.fillRect(v.X(i / N), v.Y((j + 1) / N), v.w / N + 0.6, v.h / N + 0.6); } }
    S.ax(ctx, v, { y: true, title: "joint pdf f(x, y)", xs: [0, 0.5, 1] });
    S.seg(ctx, v.X(0), v.Y(1), v.X(1), v.Y(0), COL.cream, 1.2, [4, 4]); S.text(ctx, "x + y = 1", v.X(0.2), v.Y(0.93), COL.cream, "left", "11px Inter, sans-serif");
    S.seg(ctx, v.X(s.x), v.Y(0), v.X(s.x), v.Y(D.top(s.x)), COL.green, 3);
    const t = D.top(s.x), cy = (y) => (y >= 0 && y <= t ? D.f(s.x, y) / D.fx(s.x) : 0), hi = Math.max(2.2, cy(t * 0.9999) * 1.15);
    const v2 = K.view(w, h, [0, 1], [0, hi], { pad: { l: 40 + side + 48, r: 14, t: 34, b: h - 34 - side } });
    if (v2.w > 30) { S.ax(ctx, v2, { y: true, title: nar ? "f(y | x)" : "conditional pdf f(y | x)", xs: [0, 0.5, 1], xLabel: "y" }); S.shade(ctx, v2, cy, 0, 1, COL.greenFill); K.curve(ctx, v2, cy, { color: COL.green }); const e = D.ey(s.x); S.vline(ctx, v2, e, COL.red, [4, 4]); }
    g.out("fx", f(D.fx(s.x))); g.out("ey", f(D.ey(s.x))); g.out("tri", f(D.tri, 4)); g.note(D.note + " The red line marks the conditional mean.");
  });

  /* S8 · Covariance */
  const Z1 = S.normals(600, 11), Z2 = S.normals(600, 29);
  S.w("w-cov", (g) => {
    const { ctx, w, h, s } = g, lin = s.kind === "lin"; g.show("r", lin); g.show("sx", lin); g.show("sy", lin);
    const v = lin ? K.view(w, h, [-6, 6], [-6, 6], { equal: true, pad: { t: 34 } }) : K.view(w, h, [-3.5, 3.5], [-1, 9], { pad: { t: 34 } });
    K.axes(ctx, v, { xLabel: "x", yLabel: "y" }); ctx.save(); K.clipTo(ctx, v);
    const X = [], Y = []; Z1.forEach((z, i) => { X.push(lin ? s.sx * z : z); Y.push(lin ? s.sy * (s.r * z + Math.sqrt(1 - s.r * s.r) * Z2[i]) : z * z); });
    ctx.fillStyle = "rgba(243,215,145,.55)"; X.forEach((x, i) => { ctx.beginPath(); ctx.arc(v.X(x), v.Y(Y[i]), 2, 0, 7); ctx.fill(); }); ctx.restore();
    if (lin) {
      const c = s.r * s.sx * s.sy, vs = s.sx ** 2 + s.sy ** 2; g.out("cov", f(c)); g.out("vs", f(vs + 2 * c)); g.out("vd", f(vs - 2 * c));
      g.note(`Var(X) + Var(Y) = ${f(vs)}. Positive covariance adds to the variance of the sum and takes the same amount from the variance of the difference.`);
    } else { g.out("cov", "0"); g.out("vs", "1 + 2 = 3"); g.out("vd", "1 + 2 = 3"); g.note("X is standard normal and Y = X². Y is completely determined by X, yet E[XY] = E[X³] = 0, so Cov(X, Y) = 0. Zero covariance does <em>not</em> mean independence."); }
  });
})();
