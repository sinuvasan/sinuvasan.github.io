/* MAT1010 Module 5: live graphs for analysis of variance and experimental designs */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f, pv } = S, GREY = "rgba(169,163,148,.45)", CC = [COL.gold, COL.blue, COL.green, COL.red, COL.violet, "#f7b7d0"];
  const row = (g, y, name, parts, total) => { S.text(g.ctx, name, 20, y - 13, COL.cream, "left"); S.stack(g.ctx, 20, y, g.w - 40, 30, parts, total); };

  /* S1 · Between and within */
  const FE = [[20, 22, 24], [26, 28, 27], [21, 23, 22]];
  S.w("w-split", (g) => {
    const { ctx, w, h, s } = g, gm = 71 / 3, M = FE.map((a) => gm + s.bt * (S.mean(a) - gm)), v = K.view(w, h, [0.4, 3.6], [12, 36], { pad: { t: 34, l: 40, b: 110 } }); S.ax(ctx, v, { y: true, title: "yield", xs: [1, 2, 3], tickText: (i) => "ABC"[i - 1] });
    S.seg(ctx, v.l, v.Y(gm), v.l + v.w, v.Y(gm), COL.faint, 1.4, [5, 5]); S.text(ctx, "grand mean", v.l + v.w - 2, v.Y(gm) - 9, "rgba(231,225,211,.7)", "right", "11px Inter, sans-serif");
    FE.forEach((a, i) => { const m = S.mean(a), X = v.X(i + 1); S.seg(ctx, X, v.Y(gm), X, v.Y(M[i]), COL.gold, 3); S.seg(ctx, X - 30, v.Y(M[i]), X + 30, v.Y(M[i]), COL.gold, 3); a.forEach((y, j) => { const Y = M[i] + s.wi * (y - m), x = X + (j - 1) * 17; S.seg(ctx, x, v.Y(M[i]), x, v.Y(Y), COL.blue, 1.4); K.dot(ctx, x, v.Y(Y), 4.5, COL.blue, false); }); });
    const A = 50 * s.bt ** 2, E = 12 * s.wi ** 2, F = A / 2 / (E / 6), c = S.finv(0.95, 2, 6); row(g, h - 46, "SST = SSTr + SSE", [[A, COL.gold, "between"], [E, COL.blue, "within"]]);
    g.out("f", f(F, 2)); g.out("c", f(c, 2)); g.out("s", `${f(A, 1)}, ${f(E, 1)}`); g.note(F > c ? "The means differ by more than the variation inside the groups can explain: reject equal means." : "The differences between the means are no larger than the scatter inside groups can produce: do not reject.");
  });

  /* S2 · F test */
  S.w("w-fdist", (g) => {
    const { ctx, w, h, s } = g, a = s.k - 1, b = Math.max(1, s.N - s.k), c = S.finv(0.95, a, b), pd = (x) => S.fpdf(x, a, b), X = 8.4, v0 = [0.02, 0.2, 0.5, 0.8, 1].map(pd), v = K.view(w, h, [0, X], [0, Math.min(1.1, Math.max(...v0)) * 1.15], { pad: { t: 34, l: 16 } }), y = v.y1; S.ax(ctx, v, { title: `F(${a}, ${b}), when all means are equal`, xLabel: "f" });
    S.shade(ctx, v, pd, c, X, COL.redFill); ctx.save(); K.clipTo(ctx, v); K.curve(ctx, v, pd, { color: COL.gold, from: 0.01 }); ctx.restore(); S.vline(ctx, v, c, COL.red, [4, 4], 0, y * 0.5); K.label(ctx, f(c, 2), v.X(c), v.Y(y * 0.55), { align: "center", color: COL.red });
    const rej = s.f > c, col = rej ? COL.red : COL.green; S.vline(ctx, v, s.f, col, null, 0, y * 0.3); K.dot(ctx, v.X(s.f), v.Y(0), 5, col); S.text(ctx, "observed", v.X(s.f), v.Y(y * 0.34), col, s.f > 7.2 ? "right" : "center");
    g.out("p", pv(1 - S.fcdf(s.f, a, b))); g.out("c", f(c, 2)); g.out("df", `${a}, ${b}`); g.note(rej ? "Reject H₀: at least two means differ. The F test does not say <em>which</em> ones." : "Do not reject H₀. Both mean squares estimate the same σ², so f is expected near 1.");
  });

  /* S3 · Multiple comparisons */
  let cv; const PM = [62.8, 70.25, 59.5, 67];
  S.w("w-cd", (g) => {
    const { ctx, w, h, s } = g, df = 4 * (s.n - 1), se = Math.sqrt(s.mse / s.n), d = s.m === "cd" ? S.tinv(0.975, df) * Math.SQRT2 * se : S.qtukey(0.05, 4, df) * se, o = s.M.map((m, i) => [m, "ABCD"[i], i]).sort((p, q) => p[0] - q[0]), v = (cv = K.view(w, h, [54, 76], [0, 6], { pad: { t: 34, l: 16 } })); S.ax(ctx, v, { title: "treatment means: drying time (min)" });
    o.forEach(([m, n, i]) => { S.seg(ctx, v.X(m), v.Y(0), v.X(m), v.Y(4.4), "rgba(244,236,219,.15)", 1); K.dot(ctx, v.X(m), v.Y(4.4), 8, CC[i]); S.text(ctx, n, v.X(m), v.Y(4.4) - 20, CC[i], "center", "italic 17px Fraunces, Georgia, serif"); });
    let last = -1, lv = 0, cnt = 0; for (let i = 0; i < 4; i++) { let j = i; for (let k = i + 1; k < 4; k++) if (o[k][0] - o[i][0] <= d) j = k; else cnt++; if (j > i && j > last) { const y = v.Y(3.4 - 0.7 * lv++); S.seg(ctx, v.X(o[i][0]) - 6, y, v.X(o[j][0]) + 6, y, COL.cream, 4); last = j; } }
    S.seg(ctx, v.X(55), v.Y(0.6), v.X(55 + Math.min(d, 20)), v.Y(0.6), COL.red, 4); S.text(ctx, "least significant gap", v.X(55), v.Y(0.6) - 12, COL.red, "left", "11.5px Inter, sans-serif");
    const F = (s.n * S.variance(s.M)) / s.mse, fc = S.finv(0.95, 3, df); g.out("d", f(d, 2)); g.out("f", f(F, 2)); g.out("fc", f(fc, 2)); g.out("cnt", `${cnt} of 6`);
    g.note(F <= fc ? "The overall F test is not significant, so stop: do not compare pairs." : s.m === "cd" ? "The critical difference controls the error rate of each comparison at 5%, not of all six together." : "Tukey's HSD keeps the chance of any false difference among all six pairs at 5%, so it needs a larger gap.");
  }, { state: { M: PM.slice() }, handles: (g) => (cv ? g.s.M.map((m, i) => ({ x: cv.X(m), y: cv.Y(4.4), id: i })) : []), drag(g, i, px) { g.s.M[i] = Math.max(54.5, Math.min(75.5, cv.ix(px))); } });

  /* S4 · Profiles */
  const MO = [[10, 12, 14, 12], [14, 15, 17, 16], [12, 12, 15, 13]], PT = [[1, 1, -1, -1], [-1, -1, 1, 1], [0, 0, 0, 0]];
  S.w("w-profile", (g) => {
    const { ctx, w, h, s } = g, D = MO.map((r, i) => r.map((y, j) => y + s.g * PT[i][j])), v = K.view(w, h, [0.6, 4.7], [6, 23], { pad: { t: 34, l: 40 } }); S.ax(ctx, v, { y: true, title: "output per hour", xs: [1, 2, 3, 4], tickText: (i) => "Op " + i });
    D.forEach((r, i) => { r.forEach((y, j) => { if (j) S.seg(ctx, v.X(j), v.Y(r[j - 1]), v.X(j + 1), v.Y(y), CC[i], 2.2); }); r.forEach((y, j) => K.dot(ctx, v.X(j + 1), v.Y(y), 4.5, CC[i])); S.text(ctx, "M" + (i + 1), v.X(4) + 20, v.Y(r[3]), CC[i]); });
    const G = 13.5, R = D.map(S.mean), C = [0, 1, 2, 3].map((j) => S.mean(D.map((r) => r[j]))), a = 4 * S.sum(R.map((x) => (x - G) ** 2)), b = 3 * S.sum(C.map((x) => (x - G) ** 2)), t = S.sum(D.flat().map((x) => (x - G) ** 2)), e = t - a - b;
    g.out("fr", f(a / 2 / (e / 6), 2)); g.out("fc", f(b / 3 / (e / 6), 2)); g.out("sse", f(e, 2)); g.note(s.g < 0.3 ? "Nearly parallel profiles: machines and operators act additively, as the model assumes. Critical values: f₀.₀₅(2, 6) = 5.14 and f₀.₀₅(3, 6) = 4.76." : "The profiles are no longer parallel. With one observation per cell the interaction goes into the error, so both f values fall although the row and column means have not changed.");
  });

  /* S5 · Blocking */
  S.w("w-rbd", (g) => {
    const { h, s } = g, T = 79.35, B = 81.2 * s.b ** 2, E = 10.4, tot = T + 81.2 * 4 + E, ms = E / 12, crd = (B + E) / 16;
    row(g, h * 0.3, "Randomised blocks: varieties | blocks | error (12 df)", [[T, COL.gold, "varieties"], [B, COL.green, "blocks"], [E, COL.red, "error"]], tot); row(g, h * 0.58, "Blocks ignored: varieties | error (16 df)", [[T, COL.gold, "varieties"], [B + E, COL.red, "error"]], tot);
    S.text(g.ctx, `MSE with blocks ${f(ms, 3)},  without blocks ${f(crd, 3)}`, 20, h * 0.84, COL.cream, "left", "12.5px 'JetBrains Mono', monospace");
    const re = (B + 15 * ms) / 19 / ms; g.out("re", f(re, 2)); g.out("fr", f(T / 3 / ms, 1)); g.out("fc", f(T / 3 / crd, 2)); g.note(re > 1 ? `Blocks remove field-to-field differences from the error. A CRD would need about ${f(re, 1)} times as many replicates for the same precision.` : "When the blocks are alike, blocking gains nothing: it only uses up 4 error degrees of freedom.");
  });

  /* S6 · Latin squares */
  const cyc = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i + j) % n)), shuf = (n, u) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  S.w("w-latin", (g) => {
    const { ctx, w, h, s } = g, n = s.sq.length, c = Math.min((w - 90) / n, (h - 80) / n), x0 = (w - c * n) / 2 + 14, y0 = (h - c * n) / 2 + 14;
    s.sq.forEach((r, i) => { S.text(ctx, "row " + (i + 1), x0 - 28, y0 + c * (i + 0.5), "rgba(231,225,211,.7)", "center", "11px Inter, sans-serif"); r.forEach((k, j) => { ctx.globalAlpha = 0.85; ctx.fillStyle = CC[k]; ctx.fillRect(x0 + c * j + 1.5, y0 + c * i + 1.5, c - 3, c - 3); ctx.globalAlpha = 1; S.text(ctx, "ABCDEF"[k], x0 + c * (j + 0.5), y0 + c * (i + 0.5), "#0b0f1c", "center", `600 ${Math.round(c * 0.36)}px Fraunces, Georgia, serif`); if (!i) S.text(ctx, "col " + (j + 1), x0 + c * (j + 0.5), y0 - 11, "rgba(231,225,211,.7)", "center", "11px Inter, sans-serif"); }); });
    g.out("n", String(n * n)); g.out("full", String(n ** 3)); g.out("e", String((n - 1) * (n - 2))); g.note(n === 3 ? "A 3 × 3 square leaves only 2 error degrees of freedom: too few for a useful test unless the square is repeated." : "Randomise permutes the rows, the columns and the letters of the cyclic square; the Latin property survives every permutation.");
  }, { state: { sq: cyc(4), seed: 3 }, seg(k, val, g) { g.s.sq = cyc(+val); }, act: { rand(g) { const n = g.s.sq.length, u = S.rng(++g.s.seed * 104729), a = shuf(n, u), b = shuf(n, u), c = shuf(n, u), q = cyc(n); g.s.sq = a.map((i) => b.map((j) => c[q[i][j]])); }, cyc(g) { g.s.sq = cyc(g.s.sq.length); } } });

  /* S7 · Three designs */
  S.w("w-designs", (g) => {
    const { h, s } = g, T = 586.8, R = 204 * s.r ** 2, C = 186 * s.c ** 2, E0 = 29.2, q = { lsd: [E0, 12], rbd: [E0 + C, 16], crd: [E0 + C + R, 20] }, tot = T + R + C + E0, names = { lsd: "Latin square: settings | operators | days | error", rbd: "RBD: settings | operators | error", crd: "CRD: settings | error" };
    ["lsd", "rbd", "crd"].forEach((k, i) => { g.ctx.globalAlpha = k === s.d ? 1 : 0.35; const p = [[T, COL.gold, "settings"]]; if (k !== "crd") p.push([R, COL.green, "operators"]); if (k === "lsd") p.push([C, COL.blue, "days"]); p.push([q[k][0], COL.red, "error"]); row(g, h * (0.22 + 0.26 * i), names[k], p, tot); g.ctx.globalAlpha = 1; });
    const [E, df] = q[s.d], F = T / 4 / (E / df), c = S.finv(0.95, 4, df); g.out("f", f(F, 2)); g.out("c", f(c, 2)); g.out("mse", f(E / df, 2)); g.out("df", String(df));
    g.note({ lsd: "Both nuisance factors are removed from the error.", rbd: "Only operators are removed; differences between days stay in the error.", crd: "Nothing is removed: operator and day differences inflate the error." }[s.d] + (F > c ? " The settings differ significantly at 5%." : " The effect of the settings is now hidden: not significant at 5%."));
  });
})();
