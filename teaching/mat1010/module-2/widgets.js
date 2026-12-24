/* MAT1010 Module 2: live graphs (binomial, fitting, Poisson, geometric, exponential/uniform, normal, approximation, CLT, t/chi-square/F) */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f } = S;
  const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const every = (a, b, n) => { const st = Math.max(1, Math.ceil((b - a) / n)); return range(a, b).filter((i) => (i - a) % st === 0); };

  /* S1 · Binomial */
  S.w("w-binom", (g) => {
    const { ctx, w, h, s } = g, ks = range(0, s.n), k = Math.min(s.k, s.n), P = ks.map((i) => S.bpmf(i, s.n, s.p)), v = K.view(w, h, [-0.7, s.n + 0.7], [0, Math.max(...P) * 1.15], { pad: { t: 34, l: 48 } });
    S.ax(ctx, v, { y: true, title: `B(${s.n}, ${f(s.p, 2)})`, xs: every(0, s.n, w / 42), xLabel: "k" });
    const on = (i) => (s.m === "eq" ? i === k : s.m === "le" ? i <= k : i >= k);
    ks.forEach((i) => S.bar(ctx, v, i, P[i], 0.8, on(i) ? COL.gold : "rgba(244,236,219,.2)"));
    const m = s.n * s.p; S.vline(ctx, v, m, COL.red, [4, 4]); S.text(ctx, "np", v.X(m), v.t - 8, COL.red);
    const md = (s.n + 1) * s.p, two = Math.abs(md - Math.round(md)) < 1e-9 && md >= 1 && md <= s.n;
    g.out("P", f(S.sum(P.filter((_, i) => on(i))), 4)); g.out("mean", f(m, 2)); g.out("sd", f(Math.sqrt(m * (1 - s.p)), 3)); g.out("mode", two ? `${Math.round(md) - 1} and ${Math.round(md)}` : String(Math.floor(md)));
    g.note(`k = ${k}. ${Math.abs(s.p - 0.5) < 1e-9 ? "p = ½: the distribution is symmetric." : s.p < 0.5 ? "p &lt; ½: skewed to the right." : "p &gt; ½: skewed to the left."} As n grows the skew fades.`);
  });

  /* S2 · Fitting */
  const FIT = { defect: { o: [38, 40, 16, 5, 1, 0], n: 5, l: "defectives in a sample" }, boys: { o: [32, 178, 290, 236, 64], n: 4, l: "boys in a family" } };
  const phat = (D) => S.sum(D.o.map((a, i) => a * i)) / S.sum(D.o) / D.n;
  S.w("w-fit", (g) => {
    const { ctx, w, h, s } = g, D = FIT[s.d], N = S.sum(D.o), e = D.o.map((_, i) => N * S.bpmf(i, D.n, s.p)), v = K.view(w, h, [-0.6, D.n + 0.6], [0, Math.max(...D.o, ...e) * 1.12], { pad: { t: 34, l: 44 } });
    S.ax(ctx, v, { y: true, title: "frequency", xs: range(0, D.n), xLabel: D.l });
    D.o.forEach((o, i) => { S.bar(ctx, v, i - 0.19, o, 0.34, COL.gold); S.bar(ctx, v, i + 0.19, e[i], 0.34, COL.blueFill, COL.blue); });
    const gap = S.sum(D.o.map((o, i) => (e[i] > 1e-12 ? (o - e[i]) ** 2 / e[i] : 0)));
    g.out("gap", gap > 9999 ? "very large" : f(gap, 2)); g.out("hat", f(phat(D), 4)); g.out("mx", `${f(phat(D) * D.n, 3)} / ${f(s.p * D.n, 3)}`);
    g.note("Expected frequencies: " + e.map((x) => f(x, 1)).join(", ") + `. Matching the mean, np = x̄, gives p̂ = ${f(phat(D), 4)}.`);
  }, { act: { hat(g) { g.set("p", phat(FIT[g.s.d]).toFixed(3)); } }, seg(k, v, g) { g.set("p", v === "boys" ? 0.35 : 0.3); } });

  /* S3 · Poisson limit */
  S.w("w-pois", (g) => {
    const { ctx, w, h, s } = g, hi = Math.ceil(s.l + 4 * Math.sqrt(s.l) + 2), ks = range(0, hi), P = ks.map((k) => S.ppmf(k, s.l)), B = ks.map((k) => S.bpmf(k, s.n, s.l / s.n)), v = K.view(w, h, [-0.7, hi + 0.7], [0, Math.max(...P, ...B) * 1.15], { pad: { t: 34, l: 48 } });
    S.ax(ctx, v, { y: true, title: `Poisson(${f(s.l, 1)}) bars, B(${s.n}, ${f(s.l / s.n, 3)}) dots`, xs: every(0, hi, w / 42), xLabel: "k" });
    ks.forEach((k) => { S.bar(ctx, v, k, P[k], 0.8, COL.goldFill, COL.gold); });
    ks.forEach((k) => { ctx.fillStyle = COL.blue; ctx.beginPath(); ctx.arc(v.X(k), v.Y(B[k]), 4.2, 0, 7); ctx.fill(); });
    const d = Math.max(...P.map((p, k) => Math.abs(p - B[k]))), int = Math.abs(s.l - Math.round(s.l)) < 1e-9;
    g.out("p0", f(P[0], 4)); g.out("mode", int ? `${Math.round(s.l) - 1} and ${Math.round(s.l)}` : String(Math.floor(s.l))); g.out("d", f(d, 4));
    g.note("The dots settle on the bars as n grows with np fixed. Mean and variance of the Poisson are both λ; the binomial variance np(1 − p) approaches it.");
  });

  /* S4 · Geometric */
  S.w("w-geom", (g) => {
    const { ctx, w, h, s } = g, q = 1 - s.p, hi = 20, ks = range(1, hi), P = (k) => (k >= 1 ? s.p * q ** (k - 1) : 0);
    const v1 = K.view(w, h, [0.3, hi + 0.7], [0, s.p * 1.15], { pad: { t: 34, b: h * 0.55, l: 48 } }), v2 = K.view(w, h, [0.3, hi + 0.7], [0, s.p * 1.15], { pad: { t: h * 0.56, b: 30, l: 48 } });
    const xs = every(1, hi, w / 40);
    S.ax(ctx, v1, { y: true, title: "P(X = k)", xs }); S.ax(ctx, v2, { y: true, title: s.s ? `P(X = k), given no success in the first ${s.s}` : "no failures yet: the same graph", xs, xLabel: "k" });
    ks.forEach((k) => { S.bar(ctx, v1, k, P(k), 0.72, k > s.s ? COL.gold : "rgba(244,236,219,.2)"); if (k > s.s) S.bar(ctx, v2, k, P(k) / q ** s.s, 0.72, COL.blue); });
    g.out("tail", f(q ** s.s, 4)); g.out("mean", f(1 / s.p, 3)); g.out("cond", f(q * q, 4));
    g.note(`The blue graph is the gold one shifted by s: the number of <em>further</em> trials has the same distribution, whatever has happened. P(X &gt; 2) = q² = ${f(q * q, 4)} too.`);
  });

  /* S5 · Exponential and uniform */
  S.w("w-expo", (g) => {
    const { ctx, w, h, s } = g, ex = s.d === "exp", L = 2 / s.l, a = Math.min(s.a, s.b), b = Math.max(s.a, s.b);
    const pd = ex ? (x) => (x < 0 ? 0 : s.l * Math.exp(-s.l * x)) : (x) => (x >= 0 && x <= L ? 1 / L : 0), F = ex ? (x) => 1 - Math.exp(-s.l * x) : (x) => Math.min(1, x / L);
    const v = K.view(w, h, [0, 6.2], [0, Math.max(1, s.l) * 1.12], { pad: { t: 34, l: 46 } });
    S.ax(ctx, v, { y: true, title: "f(x)", xLabel: "x" }); S.shade(ctx, v, pd, a, b, COL.goldFill); K.curve(ctx, v, pd, { color: COL.gold }); S.vline(ctx, v, 1 / s.l, COL.red, [4, 4]); S.text(ctx, "mean", v.X(Math.min(5.8, 1 / s.l)), v.t - 8, COL.red);
    g.out("P", f(F(b) - F(a), 4)); g.out("mean", f(1 / s.l)); g.out("med", f(ex ? Math.LN2 / s.l : 1 / s.l)); const den = 1 - F(a); g.out("mem", den < 1e-9 ? "—" : f((1 - F(a + 1)) / den, 4));
    g.note(ex ? `P(X &gt; 1) = ${f(Math.exp(-s.l), 4)}, the same as P(X &gt; a + 1 | X &gt; a) for every a: the exponential has no memory.` : `P(X &gt; 1) = ${f(1 - F(1), 4)}, but the conditional probability falls as a grows: a uniform waiting time <em>does</em> remember.`);
  });

  /* S6 · Normal */
  S.w("w-norm", (g) => {
    const { ctx, w, h, s } = g; if (s.r !== "free") { g.set("a", s.m - s.r * s.s); g.set("b", s.m + s.r * s.s); g.root.querySelector('[data-v="a"]').textContent = f(s.a, 1); g.root.querySelector('[data-v="b"]').textContent = f(s.b, 1); }
    const a = s.r === "free" ? Math.min(s.a, s.b) : s.m - s.r * s.s, b = s.r === "free" ? Math.max(s.a, s.b) : s.m + s.r * s.s, pd = (x) => S.npdf(x, s.m, s.s);
    const top = Math.max(pd(s.m) * 1.12, 0.05), v2 = K.view(w, h, [0, 100], [0, top], { pad: { t: 34, b: 66, l: 20 } });
    S.ax(ctx, v2, { title: `N(${f(s.m, 1)}, ${f(s.s, 1)}²)`, xLabel: "x" }); S.shade(ctx, v2, pd, a, b, COL.goldFill); K.curve(ctx, v2, pd, { color: COL.gold });
    S.vline(ctx, v2, s.m, COL.faint, [3, 4], 0, pd(s.m));
    const zy = h - 22; S.seg(ctx, v2.l, zy, v2.l + v2.w, zy, "rgba(143,179,255,.5)", 1);
    for (let z = -4; z <= 4; z++) { const x = s.m + z * s.s; if (x >= 0 && x <= 100) { S.seg(ctx, v2.X(x), zy - 3, v2.X(x), zy + 3, COL.blue, 1); S.text(ctx, f(z, 0), v2.X(x), zy + 13, COL.blue, "center", "10.5px 'JetBrains Mono', monospace"); } }
    S.text(ctx, "z", v2.l + 4, zy - 10, COL.blue, "left", "italic 13px Fraunces, Georgia, serif");
    [a, b].forEach((x) => { if (x >= 0 && x <= 100) S.seg(ctx, v2.X(x), v2.Y(pd(x)), v2.X(x), zy, COL.faint, 1.2, [3, 4]); });
    const z = (x) => (x - s.m) / s.s; g.out("P", f(S.ncdf(z(b)) - S.ncdf(z(a)), 4)); g.out("z", `${f(z(a), 2)} to ${f(z(b), 2)}`); g.out("top", f(1 - S.ncdf(z(b)), 4));
    g.note(`Φ(${f(z(b), 2)}) − Φ(${f(z(a), 2)}) = ${f(S.ncdf(z(b)), 4)} − ${f(S.ncdf(z(a)), 4)}. Within 1, 2 and 3 standard deviations: 68.3%, 95.4%, 99.7%.`);
  });

  /* S7 · Continuity correction */
  S.w("w-approx", (g) => {
    const { ctx, w, h, s } = g, m = s.n * s.p, sd = Math.sqrt(m * (1 - s.p)), k = Math.min(s.k, s.n), lo = Math.max(-1, Math.floor(m - 4.2 * sd - 1)), hi = Math.min(s.n + 1, Math.ceil(m + 4.2 * sd + 1));
    const pd = (x) => S.npdf(x, m, sd), v = K.view(w, h, [lo - 0.6, hi + 0.6], [0, Math.max(pd(m), S.bpmf(Math.floor((s.n + 1) * s.p), s.n, s.p)) * 1.15], { pad: { t: 34, l: 48 } });
    S.ax(ctx, v, { y: true, title: `B(${s.n}, ${f(s.p, 2)}) and N(${f(m, 1)}, ${f(sd * sd, 1)})`, xs: every(Math.max(0, lo), Math.min(s.n, hi), w / 42), xLabel: "k" });
    range(Math.max(0, lo), Math.min(s.n, hi)).forEach((i) => S.bar(ctx, v, i, S.bpmf(i, s.n, s.p), 1, (s.m === "eq" ? i === k : i <= k) ? "rgba(143,179,255,.45)" : "rgba(244,236,219,.1)", "rgba(244,236,219,.25)"));
    S.shade(ctx, v, pd, s.m === "eq" ? k - 0.5 : v.x0, k + 0.5, COL.goldFill); K.curve(ctx, v, pd, { color: COL.gold });
    let ex = 0; for (let i = s.m === "eq" ? k : 0; i <= k; i++) ex += S.bpmf(i, s.n, s.p);
    const c = (x) => S.ncdf((x - m) / sd); g.out("ex", f(ex, 4)); g.out("cc", f(s.m === "eq" ? c(k + 0.5) - c(k - 0.5) : c(k + 0.5), 4)); g.out("no", s.m === "eq" ? "0" : f(c(k), 4)); g.out("npq", f(sd * sd, 2));
    g.note(sd * sd >= 10 ? "npq ≥ 10: the approximation is good." : "npq &lt; 10: expect visible errors, especially in the tails and for p far from ½.");
  });

  /* S8 · Central limit theorem */
  const POP = { exp: { m: 1, s: 1, r: (u) => -Math.log(1 - u()), x: [0, 4] }, uni: { m: 0.5, s: Math.sqrt(1 / 12), r: (u) => u(), x: [0, 1] }, two: { m: 0.1, s: 0.3, r: (u) => +(u() < 0.1), x: [-0.05, 1.05] } };
  S.w("w-clt", (g) => {
    const { ctx, w, h, s } = g, D = POP[s.pop], key = [s.pop, s.n, s.seed].join();
    if (s.key !== key) { const u = S.rng(s.seed * 977 + s.n * 13 + s.pop.length), M = []; for (let i = 0; i < 3000; i++) { let t = 0; for (let j = 0; j < s.n; j++) t += D.r(u); M.push(t / s.n); } s.M = M; s.key = key; }
    const se = D.s / Math.sqrt(s.n), a = Math.max(D.x[0], D.m - 5 * se), b = Math.min(D.x[1], D.m + 5 * se), disc = s.pop === "two", bw = disc ? Math.max(1 / s.n, (b - a) / 60) : (b - a) / 44, o = disc ? -bw / 2 : a, H = {};
    s.M.forEach((x) => { const i = Math.floor((x - o) / bw + 1e-9); H[i] = (H[i] || 0) + 1; });
    const dens = Object.entries(H).map(([i, c]) => [o + (+i + 0.5) * bw, c / 3000 / bw]), pd = (x) => S.npdf(x, D.m, se), top = Math.max(pd(D.m), ...dens.map((d) => d[1])) * 1.1, v = K.view(w, h, [a - bw / 2, b + bw / 2], [0, Math.min(top, pd(D.m) * 2.4)], { pad: { t: 34, l: 20 } });
    ctx.save(); K.clipTo(ctx, v); dens.forEach(([x, d]) => S.bar(ctx, v, x, d, bw * 0.96, COL.goldFill, "rgba(243,215,145,.55)")); ctx.restore();
    S.ax(ctx, v, { title: `means of samples of size ${s.n}` }); K.curve(ctx, v, pd, { color: COL.blue });
    g.out("sd", f(Math.sqrt(S.variance(s.M)), 4)); g.out("th", f(se, 4)); g.out("m", f(S.mean(s.M), 4));
    g.note(s.n === 1 ? "With n = 1 the histogram shows the population itself, which is far from normal." : `Blue: N(μ, σ²/n). ${s.pop === "two" && s.n < 40 ? "A lopsided 0–1 population needs a large n." : s.n >= 30 ? "At n ≥ 30 the fit is close even for a skewed population." : "Increase n and the histogram moves towards the curve."}`);
  }, { state: { seed: 1 }, act: { again(g) { g.s.seed++; } } });

  S.w("w-samp", (g) => {
    const { ctx, w, h, s } = g, F = s.d === "F"; g.show("w", F); let pd, c, xr, mean, cmp, note;
    if (s.d === "t") { pd = (x) => S.tpdf(x, s.v); c = S.tinv(1 - s.al, s.v); xr = [-5, 5]; mean = s.v > 1 ? "0" : "none"; cmp = `z = ${f(S.ninv(1 - s.al))}`; note = "Dashed: standard normal. The t curve has heavier tails, so its critical values are larger; they approach the normal values as ν grows."; }
    if (s.d === "chi") { pd = (x) => S.cpdf(x, s.v); c = S.cinv(1 - s.al, s.v); xr = [0, Math.max(10, s.v + 5 * Math.sqrt(2 * s.v))]; mean = String(s.v); cmp = `variance ${2 * s.v}`; note = "χ² with ν degrees of freedom: a sum of ν squared standard normals, so it is never negative; mean ν, variance 2ν."; }
    if (F) { pd = (x) => S.fpdf(x, s.v, s.w); c = S.finv(1 - s.al, s.v, s.w); xr = [0, Math.max(5, Math.min(12, c * 1.35))]; mean = s.w > 2 ? f(s.w / (s.w - 2)) : "none"; cmp = `lower point ${f(1 / S.finv(1 - s.al, s.w, s.v))}`; note = "F is the ratio of two independent χ² variables, each divided by its degrees of freedom. The lower point comes from f₁₋α(ν₁, ν₂) = 1/fα(ν₂, ν₁)."; }
    let top = 0; for (let i = 1; i <= 300; i++) top = Math.max(top, pd(xr[0] + ((xr[1] - xr[0]) * i) / 300)); top = Math.min(top, 1.1) * 1.15; if (s.d === "t") top = 0.45;
    const v = K.view(w, h, xr, [0, top], { pad: { t: 34, l: 20 } }); S.ax(ctx, v, { title: s.d === "t" ? `t, ν = ${s.v}` : s.d === "chi" ? `χ², ν = ${s.v}` : `F(${s.v}, ${s.w})` });
    S.shade(ctx, v, pd, c, xr[1], COL.redFill); if (s.d === "t") K.curve(ctx, v, (x) => S.npdf(x), { color: COL.blue, dash: [5, 5], width: 1.4 }); K.curve(ctx, v, pd, { color: COL.gold });
    if (c <= xr[1]) { S.vline(ctx, v, c, COL.red, [4, 4], 0, top * 0.55); K.label(ctx, f(c, 3), v.X(c), v.Y(top * 0.6), { align: "center", color: COL.red }); }
    g.out("c", f(c, 3)); g.out("mean", mean); g.out("cmp", cmp); g.note(note);
  });
})();
