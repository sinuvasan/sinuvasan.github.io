/* MAT1010 statistical tables: calculator */
(function () {
  "use strict";
  const K = window.Kit, S = window.Stat, { COL, f } = S;
  S.w("w-calc", (g) => {
    const { ctx, w, h, s } = g, d = s.d, a = Math.max(1, Math.round(s.a) || 1), b = Math.max(1, Math.round(s.b) || 1), sym = d === "z" || d === "t";
    g.show("a", d !== "z"); g.show("b", d === "F"); g.show("x", s.m === "val"); g.show("p", s.m === "crit");
    const D = { z: [(x) => S.npdf(x), (x) => S.ncdf(x), (p) => S.ninv(p)], t: [(x) => S.tpdf(x, a), (x) => S.tcdf(x, a), (p) => S.tinv(p, a)], chi: [(x) => S.cpdf(x, a), (x) => S.ccdf(x, a), (p) => S.cinv(p, a)], F: [(x) => S.fpdf(x, a, b), (x) => S.fcdf(x, a, b), (p) => S.finv(p, a, b)] }[d];
    const al = Math.min(0.9999, Math.max(0.0001, s.p || 0.05)), x = s.m === "val" ? s.x || 0 : D[2](1 - al), up = 1 - D[1](x);
    const hi = sym ? Math.max(4, Math.min(12, Math.abs(x) * 1.2)) : Math.max(D[2](0.995), Math.min(x * 1.2, 200)), lo = sym ? -hi : 0;
    let top = 0; for (let i = 1; i < 300; i++) top = Math.max(top, D[0](lo + ((hi - lo) * i) / 300)); top = Math.min(top, 1.3) * 1.15;
    const v = K.view(w, h, [lo, hi], [0, top], { pad: { t: 34, l: 16 } });
    S.ax(ctx, v, { title: { z: "standard normal", t: `t, ν = ${a}`, chi: `χ², ν = ${a}`, F: `F(${a}, ${b})` }[d] });
    S.shade(ctx, v, D[0], x, hi, COL.redFill); S.shade(ctx, v, D[0], lo, x, "rgba(143,179,255,.12)"); K.curve(ctx, v, D[0], { color: COL.gold });
    if (x > lo && x < hi) { S.vline(ctx, v, x, COL.red, [4, 4], 0, top * 0.6); K.label(ctx, f(x, 3), v.X(x), v.Y(top * 0.65), { align: "center", color: COL.red }); }
    g.out("up", f(up, 5)); g.out("lo", f(1 - up, 5)); g.out("two", sym ? f(2 * Math.min(up, 1 - up), 5) : "—"); g.out("c", f(x, 4));
    g.note(sym ? "“Both tails” is the p-value of a two-tailed test when the value is the observed statistic." : d === "F" ? "Lower points come from f₁₋α(ν₁, ν₂) = 1/fα(ν₂, ν₁)." : "The upper-tail area is the p-value of an upper-tailed χ² test.");
  });
})();
