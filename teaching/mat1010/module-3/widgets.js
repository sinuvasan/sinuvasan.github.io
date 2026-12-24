/* MAT1010 Module 3: live graphs for hypothesis tests */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f, pv } = S;

  /* S1 · Critical region */
  S.w("w-region", (g) => {
    const { ctx, w, h, s } = g, two = s.tail === "two", c = S.ninv(1 - s.al / (two ? 2 : 1)), v = K.view(w, h, [-4.2, 4.2], [0, 0.46], { pad: { t: 34, l: 16 } }), pd = (x) => S.npdf(x);
    S.ax(ctx, v, { title: "standard normal, when H₀ is true", xLabel: "z" });
    if (s.tail !== "right") S.shade(ctx, v, pd, -5, -c, COL.redFill); if (s.tail !== "left") S.shade(ctx, v, pd, c, 5, COL.redFill);
    K.curve(ctx, v, pd, { color: COL.gold });
    const mark = (x) => { S.vline(ctx, v, x, COL.red, [4, 4], 0, 0.2); K.label(ctx, f(x, 3), v.X(x), v.Y(0.22), { align: "center", color: COL.red }); };
    if (s.tail !== "right") mark(-c); if (s.tail !== "left") mark(c);
    const rej = two ? Math.abs(s.z) > c : s.tail === "right" ? s.z > c : s.z < -c, p = two ? 2 * (1 - S.ncdf(Math.abs(s.z))) : s.tail === "right" ? 1 - S.ncdf(s.z) : S.ncdf(s.z);
    S.vline(ctx, v, s.z, rej ? COL.red : COL.green, null, 0, 0.36); K.dot(ctx, v.X(s.z), v.Y(0), 5, rej ? COL.red : COL.green); S.text(ctx, "observed z", v.X(s.z), v.Y(0.38), rej ? COL.red : COL.green);
    g.out("dec", rej ? "reject H₀" : "do not reject H₀"); g.out("crit", two ? `±${f(c, 3)}` : f(s.tail === "left" ? -c : c, 3)); g.out("p", pv(p));
    g.note(`The red area is α = ${f(s.al, 3)}. ${rej ? "z lies in the critical region, and equivalently p &lt; α." : "z lies outside the critical region, and equivalently p ≥ α. This does not prove that H₀ is true."}`);
  });

  /* S2 · Errors and power */
  S.w("w-power", (g) => {
    const { ctx, w, h, s } = g, se = 10 / Math.sqrt(s.n), z = S.ninv(1 - s.al), c = 500 - z * se, v = K.view(w, h, [484, 508], [0, (1.2 * 0.39894) / se], { pad: { t: 34, l: 16 } });
    const p0 = (x) => S.npdf(x, 500, se), p1 = (x) => S.npdf(x, s.mu, se);
    S.ax(ctx, v, { title: "distributions of the sample mean" });
    S.shade(ctx, v, p1, c, 520, COL.blueFill); S.shade(ctx, v, p0, 470, c, COL.redFill);
    K.curve(ctx, v, p1, { color: COL.blue }); K.curve(ctx, v, p0, { color: COL.gold }); S.vline(ctx, v, c, COL.cream, [4, 4]);
    const top = 0.39894 / se; S.text(ctx, "H₀ true", v.X(500) + 6, v.Y(top) - 9, COL.gold, "left"); S.text(ctx, "true mean", v.X(s.mu) - 6, v.Y(top) - 9, COL.blue, "right");
    const pow = S.ncdf((c - s.mu) / se), d = 500 - s.mu; g.out("pow", f(pow, 4)); g.out("beta", f(1 - pow, 4)); g.out("c", f(c, 2)); g.out("need", d > 0 ? String(Math.ceil(((z + S.ninv(0.9)) * 10 / d) ** 2 - 1e-9)) : "—");
    g.note(d > 0 ? "Red: α, rejecting a true H₀. Blue: β, keeping a false H₀. For fixed n, a smaller α gives a larger β; only a larger n reduces both." : "The true mean equals 500, so H₀ is true: the power is just α, and there is no Type II error to make.");
  });

  /* S3 · p-value and interval */
  S.w("w-pval", (g) => {
    const { ctx, w, h, s } = g, se = 8.9 / Math.sqrt(s.n), z = (s.x - 70) / se, pd = (x) => S.npdf(x, 70, se), top = 0.39894 / se, v = K.view(w, h, [65, 75], [-0.28 * top, 1.18 * top], { pad: { t: 34, l: 16 } });
    S.ax(ctx, v, { title: "sample mean when μ = 70" });
    S.seg(ctx, v.l, v.Y(0), v.l + v.w, v.Y(0), COL.faint, 1); const d = Math.abs(s.x - 70);
    if (s.tail === "right") S.shade(ctx, v, pd, s.x, 80, COL.redFill); if (s.tail === "left") S.shade(ctx, v, pd, 60, s.x, COL.redFill);
    if (s.tail === "two") { S.shade(ctx, v, pd, 70 + d, 80, COL.redFill); S.shade(ctx, v, pd, 60, 70 - d, COL.redFill); }
    K.curve(ctx, v, pd, { color: COL.gold }); S.vline(ctx, v, s.x, COL.blue, [4, 4], -0.14 * top, 1.05 * top);
    const lo = s.x - 1.959964 * se, hi = s.x + 1.959964 * se, y = v.Y(-0.14 * top), cl = (x) => Math.max(v.x0, Math.min(v.x1, x));
    S.seg(ctx, v.X(cl(lo)), y, v.X(cl(hi)), y, COL.blue, 3); [lo, hi].forEach((x) => { if (x > v.x0 && x < v.x1) S.seg(ctx, v.X(x), y - 6, v.X(x), y + 6, COL.blue, 2); }); K.dot(ctx, v.X(s.x), y, 4.5, COL.blue); S.seg(ctx, v.X(70), v.Y(0) - 5, v.X(70), y + 9, COL.gold, 1.6);
    const p = s.tail === "two" ? 2 * (1 - S.ncdf(Math.abs(z))) : s.tail === "right" ? 1 - S.ncdf(z) : S.ncdf(z);
    g.out("p", pv(p)); g.out("z", f(z, 2)); g.out("ci", `${f(lo, 2)} to ${f(hi, 2)}`);
    const out = 70 < lo || 70 > hi; g.note(`Red area: the p-value. The blue interval ${out ? "misses" : "contains"} 70, so the two-sided 5% test ${out ? "rejects" : "does not reject"} H₀.`);
  });

  /* S4 · Two proportions */
  S.w("w-prop", (g) => {
    const { ctx, w, h, s } = g, v = K.view(w, h, [0, 1], [0, 3], { pad: { t: 34, l: 20 } }); S.ax(ctx, v, { title: "sample proportions" });
    [[s.p1, s.n1, 2.1, COL.gold, "sample 1"], [s.p2, s.n2, 1, COL.blue, "sample 2"]].forEach(([p, n, y, c, t]) => { const e = 1.96 * Math.sqrt((p * (1 - p)) / n), Y = v.Y(y); S.seg(ctx, v.X(Math.max(0, p - e)), Y, v.X(Math.min(1, p + e)), Y, c, 3); K.dot(ctx, v.X(p), Y, 6, c); S.text(ctx, `${t}: ${f(p, 2)}`, v.X(p), Y - 18, c); });
    const p = (s.p1 * s.n1 + s.p2 * s.n2) / (s.n1 + s.n2), z = (s.p1 - s.p2) / Math.sqrt(p * (1 - p) * (1 / s.n1 + 1 / s.n2)); S.vline(ctx, v, p, COL.faint, [3, 5]); S.text(ctx, "pooled", v.X(p), v.t + v.h - 12, COL.cream);
    const P = 2 * (1 - S.ncdf(Math.abs(z))); g.out("p", pv(P)); g.out("z", f(z, 2)); g.out("pool", f(p, 4));
    g.note(`Under H₀: p₁ = p₂ both samples estimate the same p, so the test uses the pooled value. ${P < 0.05 ? "The difference is significant at 5%." : "The difference is not significant at 5%."}`);
  });

  /* S5 · Paired data */
  const BE = [62, 55, 70, 48, 66, 58], AF = [68, 59, 72, 55, 67, 64];
  S.w("w-paired", (g) => {
    const { ctx, w, h, s } = g, m = S.mean(BE), b = BE.map((x) => m + s.sp * (x - m)), a = b.map((x, i) => x + AF[i] - BE[i] + s.g), v = K.view(w, h, [0, 3], [20, 100], { pad: { t: 34, l: 44 } });
    S.ax(ctx, v, { y: true, title: "score", xs: [0.8, 2.2], tickText: (x) => (x < 1 ? "before" : "after") });
    b.forEach((y, i) => { const c = a[i] >= y ? COL.green : COL.red; S.seg(ctx, v.X(0.8), v.Y(y), v.X(2.2), v.Y(a[i]), c, 1.8); K.dot(ctx, v.X(0.8), v.Y(y), 4, COL.gold, false); K.dot(ctx, v.X(2.2), v.Y(a[i]), 4, COL.blue, false); });
    [[0.45, b, COL.gold], [2.55, a, COL.blue]].forEach(([x, d, c]) => { S.seg(ctx, v.X(x) - 14, v.Y(S.mean(d)), v.X(x) + 14, v.Y(S.mean(d)), c, 3); S.text(ctx, "mean", v.X(x), v.Y(S.mean(d)) - 11, c, "center", "11px Inter, sans-serif"); });
    const d = a.map((y, i) => y - b[i]), tp = S.mean(d) / Math.sqrt(S.variance(d) / 6), ti = S.mean(d) / Math.sqrt((S.variance(a) + S.variance(b)) / 6);
    g.out("tp", f(tp, 2)); g.out("pp", pv(1 - S.tcdf(tp, 5))); g.out("ti", f(ti, 2)); g.out("pi", pv(1 - S.tcdf(ti, 10)));
    g.note("The paired test uses only the six differences, so differences <em>between</em> students cancel. The two-sample test, wrong here, lets them hide the gain.");
  });

  /* S6 · Two-sample t */
  S.w("w-twot", (g) => {
    const { ctx, w, h, s } = g, a = s.s1 ** 2 / s.n1, b = s.s2 ** 2 / s.n2; let se, df;
    if (s.m === "pool") { df = s.n1 + s.n2 - 2; se = Math.sqrt((((s.n1 - 1) * s.s1 ** 2 + (s.n2 - 1) * s.s2 ** 2) / df) * (1 / s.n1 + 1 / s.n2)); } else { se = Math.sqrt(a + b); df = Math.max(1, Math.floor((a + b) ** 2 / (a * a / (s.n1 - 1) + b * b / (s.n2 - 1)) + 1e-9)); }
    const t = (s.x1 - 81 - 2) / se, c = S.tinv(0.95, df), pd = (x) => S.tpdf(x, df), v = K.view(w, h, [-5, 7], [0, 0.46], { pad: { t: 34, l: 16 } });
    S.ax(ctx, v, { title: `t with ${df} degrees of freedom`, xLabel: "t" }); S.shade(ctx, v, pd, c, 8, COL.redFill); K.curve(ctx, v, pd, { color: COL.gold }); S.vline(ctx, v, c, COL.red, [4, 4], 0, 0.2);
    const T = Math.max(-4.9, Math.min(6.9, t)), rej = t > c, col = rej ? COL.red : COL.green; S.vline(ctx, v, T, col, null, 0, 0.32); K.dot(ctx, v.X(T), v.Y(0), 5, col); S.text(ctx, T === t ? "observed t" : "t is off the scale", v.X(T), v.Y(0.345), col, T > 5 ? "right" : T < -3 ? "left" : "center");
    g.out("t", f(t, 3)); g.out("df", String(df)); g.out("c", f(c, 3)); g.out("p", pv(1 - S.tcdf(t, df)));
    g.note(`Material 2 has mean 81. ${s.m === "pool" ? "Pooling assumes equal population variances." : "Welch keeps the variances separate; its degrees of freedom are rounded down."} ${rej ? "Reject H₀ at 5%." : "Do not reject H₀ at 5%."}`);
  });

  /* S7 · Variances */
  S.w("w-var", (g) => {
    const { ctx, w, h, s } = g, F = s.m === "F"; g.show("n2", F); const a = s.n1 - 1, b = s.n2 - 1;
    const st = F ? s.q : a * s.q, c = F ? S.finv(0.95, a, b) : S.cinv(0.95, a), pd = F ? (x) => S.fpdf(x, a, b) : (x) => S.cpdf(x, a), p = 1 - (F ? S.fcdf(st, a, b) : S.ccdf(st, a)), X = F ? Math.max(5.2, Math.min(9, c * 1.3)) : Math.max(c, Math.min(st, c * 1.6)) * 1.15;
    let top = 0; for (let i = 1; i < 300; i++) top = Math.max(top, pd((X * i) / 300)); top = Math.min(1.2, top) * 1.15;
    const v = K.view(w, h, [0, X], [0, top], { pad: { t: 34, l: 16 } }); S.ax(ctx, v, { title: F ? `F(${a}, ${b})` : `chi-square, ${a} df` }); S.shade(ctx, v, pd, c, X, COL.redFill); K.curve(ctx, v, pd, { color: COL.gold }); if (c < X) S.vline(ctx, v, c, COL.red, [4, 4], 0, top * 0.5);
    const rej = st > c, col = rej ? COL.red : COL.green, q = Math.min(st, X * 0.99); S.vline(ctx, v, q, col, null, 0, top * 0.7); K.dot(ctx, v.X(q), v.Y(0), 5, col); S.text(ctx, st > X ? "off the scale →" : "observed", v.X(q), v.Y(top * 0.76), col, q > X * 0.8 ? "right" : "center");
    g.out("s", f(st, 3)); g.out("c", f(c, 3)); g.out("p", pv(p)); g.note((F ? "H₁: σ₁² &gt; σ₂², statistic f = s₁²/s₂². " : "H₁: σ² &gt; σ₀², statistic χ² = (n − 1)s²/σ₀². The starting values are close to the car-battery example. ") + (rej ? "Reject H₀ at 5%." : "Do not reject H₀ at 5%.") + " Both tests need normal populations.");
  });

  /* S8 · Goodness of fit */
  let gv; const DIE = [20, 22, 17, 18, 19, 24];
  const toss = (g, p) => { const u = S.rng(++g.s.seed * 7919), c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 120; i++) { let x = u(), k = 0; while (k < 5 && x > p[k]) x -= p[k++]; c[k]++; } g.s.o = c; };
  S.w("w-gof", (g) => {
    const { ctx, w, h, s } = g, n = S.sum(s.o), e = n / 6, v = (gv = K.view(w, h, [0.4, 6.6], [0, 50], { pad: { t: 34, l: 40 } })); S.ax(ctx, v, { y: true, title: "frequency", xs: [1, 2, 3, 4, 5, 6], xLabel: "face" });
    s.o.forEach((o, i) => { S.bar(ctx, v, i + 1, o, 0.62, COL.goldFill, COL.gold); S.seg(ctx, v.X(i + 1) - 10, v.Y(o), v.X(i + 1) + 10, v.Y(o), COL.gold, 4); S.text(ctx, String(o), v.X(i + 1), v.Y(o) - 12, COL.cream); });
    S.seg(ctx, v.l, v.Y(e), v.l + v.w, v.Y(e), COL.blue, 1.8, [6, 5]); S.text(ctx, `expected ${f(e, 1)}`, v.l + v.w - 4, v.t + 4, COL.blue, "right");
    const c = n ? S.sum(s.o.map((o) => (o - e) ** 2 / e)) : 0, p = 1 - S.ccdf(c, 5); g.out("chi", f(c, 3)); g.out("p", pv(p)); g.out("n", String(n)); g.out("dec", c > 11.0705 ? "reject: not balanced" : "no evidence of bias");
    g.note(`Critical value χ²₀.₀₅(5) = 11.070.${e < 5 ? " Expected counts are below 5, so the χ² approximation is unreliable." : " A fair die still gives a χ² above 11.070 in about 5% of experiments."}`);
  }, { state: { o: DIE.slice(), seed: 1 }, act: { reset(g) { g.s.o = DIE.slice(); }, fair(g) { toss(g, Array(6).fill(1 / 6)); }, load(g) { toss(g, [0.12, 0.14, 0.14, 0.14, 0.16, 0.3]); } },
    handles: (g) => (gv ? g.s.o.map((o, i) => ({ x: gv.X(i + 1), y: gv.Y(o), r: 26, id: i })) : []), drag(g, i, px, py) { g.s.o[i] = Math.max(0, Math.min(50, Math.round(gv.iy(py)))); } });

  /* S9 · Sign and signed-rank */
  const TR = [1.5, 2.2, 0.9, 1.3, 2.0, 1.6, 1.8, 1.5, 2.0, 1.2, 1.7], CR = { 6: 0, 7: 2, 8: 3, 9: 5, 10: 8, 11: 10 };
  S.w("w-wilcox", (g) => {
    const { ctx, w, h, s } = g, d = TR.map((x) => +(x - s.m).toFixed(6)).filter((x) => Math.abs(x) > 1e-6).sort((a, b) => Math.abs(a) - Math.abs(b)), r = S.ranks(d.map(Math.abs)), n = d.length;
    const v = K.view(w, h, [0.3, n + 0.7], [-13, 13], { pad: { t: 34, l: 40, b: 34 } }); S.ax(ctx, v, { y: true, title: "signed ranks", xs: d.map((_, i) => i + 1), tickText: (i) => f(d[i - 1], 2).replace("0.", ".") });
    S.seg(ctx, v.l, v.Y(0), v.l + v.w, v.Y(0), COL.faint, 1.2);
    d.forEach((x, i) => { const y = Math.sign(x) * r[i], X = v.X(i + 1), W = (v.w / n) * 0.6; ctx.fillStyle = x > 0 ? COL.green : COL.red; ctx.fillRect(X - W / 2, Math.min(v.Y(0), v.Y(y)), W, Math.abs(v.Y(y) - v.Y(0))); S.text(ctx, String(r[i]), X, v.Y(y) + (x > 0 ? -10 : 11), COL.cream, "center", "11px 'JetBrains Mono', monospace"); });
    const wp = S.sum(r.filter((_, i) => d[i] > 0)), wm = S.sum(r) - wp, k = d.filter((x) => x > 0).length, m = Math.min(k, n - k), W = Math.min(wp, wm); let ps = 0; for (let i = 0; i <= m; i++) ps += 2 * S.bpmf(i, n, 0.5);
    g.out("w", f(W, 1).replace(".0", "")); g.out("c", `${CR[n]}, n=${n}`); g.out("sg", `${k} / ${n - k}`); g.out("ps", f(Math.min(1, ps), 4));
    g.note(`w₊ = ${wp}, w₋ = ${wm}. ${W <= CR[n] ? "w is at or below the critical value: the signed-rank test rejects this median." : "w is above the critical value: do not reject this median."} The labels below the bars are the differences.`);
  });

  /* S10 · Mann–Whitney */
  const NA = [2.1, 4.0, 6.3, 5.4, 4.8, 3.7, 6.1, 3.3], NB = [4.1, 0.6, 3.1, 2.5, 4.0, 6.2, 1.6, 2.2, 1.9, 5.4];
  S.w("w-mw", (g) => {
    const { ctx, w, h, s } = g, B = NB.map((x) => +(x + s.d).toFixed(6)), r = S.ranks([...NA, ...B]), v = K.view(w, h, [-3, 10], [0, 3], { pad: { t: 34, l: 20 } }); S.ax(ctx, v, { title: "nicotine (mg), with combined ranks" });
    [[NA, 2, COL.gold, "A", 0], [B, 1, COL.blue, "B", 8]].forEach(([d, y, c, t, o]) => { S.seg(ctx, v.l, v.Y(y), v.l + v.w, v.Y(y), "rgba(244,236,219,.12)", 1); S.text(ctx, t, v.l + 8, v.Y(y) - 12, c, "center", "italic 17px Fraunces, Georgia, serif"); d.map((x, i) => [x, r[o + i]]).sort((a, b) => a[0] - b[0]).forEach(([x, k], i) => { K.dot(ctx, v.X(x), v.Y(y), 5, c, false); S.text(ctx, String(k), v.X(x), v.Y(y) + (i % 2 ? 18 : -18), COL.cream, "center", "10.5px 'JetBrains Mono', monospace"); }); });
    const w1 = S.sum(r.slice(0, 8)), u1 = w1 - 36, u2 = 80 - u1, u = Math.min(u1, u2); g.out("u", String(u)); g.out("w1", String(w1)); g.out("uu", `${u1}, ${u2}`); g.out("dec", u <= 17 ? "reject H₀" : "do not reject H₀");
    g.note("u₁ counts the pairs (A, B) in which A is larger, ties as ½. If the brands are alike, both u's are near 40, half of the 8 × 10 pairs.");
  });

  /* S10 · Kolmogorov–Smirnov */
  const KS = [0.3, 0.8, 1.1, 1.5, 1.9, 2.4, 2.9, 3.6, 4.8, 6.5];
  S.w("w-ks", (g) => {
    const { ctx, w, h, s } = g, F = (x) => (x < 0 ? 0 : 1 - Math.exp(-x / s.m)), v = K.view(w, h, [0, 8], [0, 1.05], { pad: { t: 34, l: 44 } }); S.ax(ctx, v, { y: true, title: "distribution functions", xLabel: "minutes" });
    let D = -1, at, lv; KS.forEach((x, i) => [i / 10, (i + 1) / 10].forEach((e) => { const d = Math.abs(F(x) - e); if (d > D + 1e-12) { D = d; at = x; lv = e; } }));
    let px = 0; [...KS, 8].forEach((x, i) => { S.seg(ctx, v.X(px), v.Y(i / 10), v.X(x), v.Y(i / 10), COL.blue, 2); if (i < 10) S.seg(ctx, v.X(x), v.Y(i / 10), v.X(x), v.Y((i + 1) / 10), COL.blue, 2); px = x; });
    K.curve(ctx, v, F, { color: COL.gold }); S.seg(ctx, v.X(at), v.Y(F(at)), v.X(at), v.Y(lv), COL.red, 5); K.label(ctx, "D", v.X(at) + 14, (v.Y(F(at)) + v.Y(lv)) / 2, { color: COL.red });
    g.out("d", f(D, 3)); g.out("at", f(at, 1)); g.out("dec", D > 0.409 ? "reject the model" : "do not reject"); g.note("Blue: proportion of the data at or below x. Gold: the model F₀. Check the gap on <em>both</em> sides of every step.");
  });
})();
