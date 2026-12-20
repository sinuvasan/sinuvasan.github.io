/* ==========================================================================
   MAT1002 · Module 5 · Difference equations and Z-transforms · live graphs
   W1 first-order equations y_{n+1} = a y_n + b (Session 2) ·
   W2 second-order equations and characteristic roots (Session 3) ·
   W3 sequences and the poles of X(z) (Session 5) ·
   W4 convolution step by step (Session 8) ·
   W5 stability of second-order discrete systems (Session 11)
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  if (!K) return;
  const { $ } = K;
  const GOLD = "#f3d791", CREAM = "rgba(244,236,219,0.9)", FAINT = "rgba(244,236,219,0.2)";
  const BLUE = "rgba(150,190,255,0.9)", RED = "rgba(255,160,140,0.9)", GREEN = "rgba(150,220,170,0.14)";
  const katexIn = (el, s) => { if (!el) return; if (window.katex) katex.render(s, el, { throwOnError: false }); else el.textContent = s; };
  const n2 = (v, d = 3) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d).replace("-", "−"); };
  const tx = (v, d = 3) => { if (Math.abs(v) < 5e-10) return "0"; return String(Math.round(v * 10 ** d) / 10 ** d); };
  const sgn = (v, d = 3) => (v < 0 ? `- ${tx(-v, d)}` : `+ ${tx(v, d)}`);
  // signed term with a variable: +z, -z, +2.5z (coefficient 1 not written)
  const sgnv = (v, s, d = 3) => (Math.abs(Math.abs(v) - 1) < 1e-9 ? (v < 0 ? "-" : "+") + s : sgn(v, d) + s);
  function segSet(container, value) {
    [...container.querySelectorAll("button")].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
  }
  /** Stem plot of values vals[0..] at n = 0, 1, … */
  function stems(ctx, v, vals, color, opt = {}) {
    ctx.save();
    vals.forEach((y, n) => {
      if (!isFinite(y)) return;
      const yc = Math.max(v.y0, Math.min(v.y1, y));
      const hl = opt.hl === n;
      ctx.strokeStyle = hl ? GOLD : color; ctx.lineWidth = hl ? 2.4 : 1.6;
      ctx.beginPath(); ctx.moveTo(v.X(n), v.Y(Math.max(v.y0, Math.min(v.y1, 0)))); ctx.lineTo(v.X(n), v.Y(yc)); ctx.stroke();
      ctx.fillStyle = hl ? GOLD : color; ctx.beginPath(); ctx.arc(v.X(n), v.Y(yc), hl ? 4.5 : 3.4, 0, 2 * Math.PI); ctx.fill();
      if (y !== yc) { ctx.fillStyle = RED; ctx.fillText("↕", v.X(n) + 4, v.Y(yc)); }
    });
    ctx.restore();
  }
  /** A small z-plane with the unit circle. */
  function zplane(ctx, v, poles, zeros, opt = {}) {
    K.axes(ctx, v, { xLabel: "Re", yLabel: "Im" });
    const R = v.X(1) - v.X(0);
    ctx.save();
    if (opt.roc !== undefined) {
      // shade |z| > roc
      ctx.fillStyle = "rgba(150,190,255,0.08)"; ctx.beginPath(); ctx.rect(v.l, v.t, v.w, v.h); ctx.arc(v.X(0), v.Y(0), Math.abs(opt.roc) * R, 0, 2 * Math.PI, true); ctx.fill("evenodd");
      ctx.strokeStyle = "rgba(150,190,255,0.5)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(v.X(0), v.Y(0), Math.abs(opt.roc) * R, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    } else {
      ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(v.X(0), v.Y(0), R, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.strokeStyle = "rgba(227,194,122,0.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(v.X(0), v.Y(0), R, 0, 2 * Math.PI); ctx.stroke();
    (zeros || []).forEach(([x, y]) => { ctx.strokeStyle = CREAM; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), 5, 0, 2 * Math.PI); ctx.stroke(); });
    poles.forEach(([x, y]) => {
      const out = Math.hypot(x, y) > 1 + 1e-9;
      const px = Math.max(v.l + 4, Math.min(v.l + v.w - 4, v.X(x))), py = Math.max(v.t + 4, Math.min(v.t + v.h - 4, v.Y(y)));
      ctx.strokeStyle = out ? RED : GOLD; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
    });
    ctx.restore();
  }
  function range(vals, minSpan = 1) {
    let lo = Math.min(0, ...vals.filter(isFinite)), hi = Math.max(0, ...vals.filter(isFinite));
    if (hi - lo < minSpan) hi = lo + minSpan;
    const pad = (hi - lo) * 0.12;
    return [lo - (lo < 0 ? pad : 0), hi + pad];
  }

  /* ---------------- W1 · first-order equations ---------------- */
  K.widget($("#w-recur"), (root) => {
    const cv = $("canvas", root), sa = $("#rcA", root), sb = $("#rcB", root), sy = $("#rcY", root);
    const P = {
      hanoi: { a: 2, b: 1, y0: 0, N: 10, note: "Ex. 2.1: Tower of Hanoi, Tₙ₊₁ = 2Tₙ + 1. Here y* = −1 and a = 2 > 1, so Tₙ = 2ⁿ − 1 doubles: 64 discs need 2⁶⁴ − 1 moves.",
               extra: ["T₁₀", (y) => n2(y[10], 0)] },
      tea: { a: 0.8, b: 5, y0: 95, N: 15, note: "Ex. 2.2: tea cooling, Tₙ = 25 + 70(0.8)ⁿ. With 0 < a < 1 the terms approach the room temperature 25 °C from above without overshooting.",
             extra: ["first n with Tₙ < 30", (y) => { const i = y.findIndex((t) => t < 30); return i < 0 ? "beyond 15" : `${i} (T = ${n2(y[i], 2)})`; }] },
      fish: { a: 1.1, b: -50, y0: 400, N: 20, note: "Ex. 2.4: harvesting, Pₙ = 500 − 100(1.1)ⁿ. The equilibrium 500 is unstable (a > 1); starting below it, the stock falls and is exhausted.",
              extra: ["stock exhausted after", (y) => { const i = y.findIndex((t) => t <= 0); return i < 0 ? "more than 20 years" : `${i} years`; }] },
      osc: { a: -0.6, b: 8, y0: 0, N: 15, note: "With −1 < a < 0 the geometric term changes sign every step: the terms overshoot the equilibrium alternately from above and below, and still converge.",
             extra: ["y₁₅", (y) => n2(y[15], 4)] },
    };
    let key = "tea";
    function draw() {
      const C = P[key], a = +sa.value, b = +sb.value, y0 = +sy.value, N = C.N;
      [["A", sa], ["B", sb], ["Y", sy]].forEach(([k, el]) => { $(`#rc${k}Out`, root).textContent = n2(+el.value, 2); K.fillSlider(el); });
      const y = [y0]; for (let n = 0; n < N; n++) y.push(a * y[n] + b);
      const ys = Math.abs(1 - a) > 1e-9 ? b / (1 - a) : NaN;
      const { ctx, w, h } = K.setup(cv);
      const yr = range(y.concat(isFinite(ys) && Math.abs(ys) < 1e4 ? [ys] : []).map((t) => Math.max(-2e3, Math.min(2e3, t))));
      const v = K.view(w, h, [-0.6, N + 0.6], yr, { pad: { l: 48, r: 14, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "n", stepX: N > 12 ? 2 : 1 });
      ctx.save(); K.clipTo(ctx, v);
      if (isFinite(ys)) { ctx.strokeStyle = BLUE; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(v.l, v.Y(ys)); ctx.lineTo(v.l + v.w, v.Y(ys)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = FAINT; ctx.beginPath(); y.forEach((t, n) => (n ? ctx.lineTo(v.X(n), v.Y(t)) : ctx.moveTo(v.X(n), v.Y(t)))); ctx.stroke();
      stems(ctx, v, y, GOLD);
      ctx.restore();
      if (isFinite(ys) && ys > v.y0 && ys < v.y1) K.label(ctx, `y* = ${n2(ys, 2)}`, v.l + v.w - 6, v.Y(ys) - 12, { align: "right", color: "#9cbcf0" });
      $("#rcEq", root).textContent = isFinite(ys) ? n2(ys, 3) : "none (a = 1)";
      $("#rcSol", root).textContent = isFinite(ys) ? `${n2(ys, 3)} ${y0 - ys >= 0 ? "+" : "−"} ${n2(Math.abs(y0 - ys), 3)}·(${n2(a, 2)})ⁿ` : `${n2(y0, 2)} + ${n2(b, 2)}n`;
      const A = Math.abs(a);
      $("#rcKind", root).textContent = Math.abs(y0 - ys) < 1e-9 ? "stays at equilibrium"
        : A < 1 - 1e-9 ? (a < 0 ? "converges, oscillating" : a === 0 ? "reaches y* in one step" : "converges monotonically")
        : Math.abs(A - 1) < 1e-9 ? (a > 0 ? "grows linearly (a = 1)" : "oscillates for ever (a = −1)")
        : a < 0 ? "diverges, oscillating" : "diverges monotonically";
      $("#rcExtraL", root).textContent = C.extra[0]; $("#rcExtra", root).textContent = C.extra[1](y);
      const changed = a !== C.a || b !== C.b || y0 !== C.y0;
      $("#rcNote", root).textContent = changed ? "Your own values. |a| < 1: converge to y*; |a| > 1: move away from it; a < 0: alternate sides." : C.note;
    }
    [sa, sb, sy].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#rcPreset", root), (val) => { key = val; sa.value = P[val].a; sb.value = P[val].b; sy.value = P[val].y0; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W2 · second-order equations ---------------- */
  K.widget($("#w-roots2"), (root) => {
    const cv = $("canvas", root), sp = $("#r2P", root), sq = $("#r2Q", root);
    let y0 = 0, y1 = 1, preset = "-5,6,0,1";
    const NOTES = {
      "-5,6,0,1": "Ex. 3.1: roots 2 and 3, yₙ = 3ⁿ − 2ⁿ. Both roots lie outside the unit circle, so the terms grow, at the rate of the larger root.",
      "-4,4,1,4": "Ex. 3.2: a double root 2, so the general solution is (c₁ + c₂n)2ⁿ; here yₙ = (1 + n)2ⁿ.",
      "-2,2,1,2": "Ex. 3.3: complex roots 1 ± i = √2 e^{±iπ/4}, so yₙ = (√2)ⁿ(c₁ cos(nπ/4) + c₂ sin(nπ/4)); here yₙ = (√2)ⁿ(cos(nπ/4) + sin(nπ/4)). Modulus √2 > 1: growing oscillation.",
      "-1,-1,0,1": "Fibonacci: roots φ = (1 + √5)/2 and −1/φ. Binet: Fₙ = (φⁿ − (−1/φ)ⁿ)/√5. The second root is inside the unit circle, so Fₙ₊₁/Fₙ → φ ≈ 1.618.",
    };
    function draw() {
      const p = +sp.value, q = +sq.value;
      $("#r2POut", root).textContent = n2(p, 2); $("#r2QOut", root).textContent = n2(q, 2); K.fillSlider(sp); K.fillSlider(sq);
      katexIn($("#r2Eq", root), `y_{n+2}${p === 0 ? "" : sgnv(p, "y_{n+1}", 2)}${q === 0 ? "" : sgnv(q, "y_n", 2)}=0,\\quad y_0=${y0},\\ y_1=${y1}`);
      const N = 12, y = [y0, y1];
      for (let n = 0; n < N - 1; n++) y.push(-p * y[n + 1] - q * y[n]);
      const disc = p * p - 4 * q;
      let roots, gen;
      if (disc > 1e-9) { const s = Math.sqrt(disc); roots = [[(-p + s) / 2, 0], [(-p - s) / 2, 0]]; gen = `c₁(${n2(roots[0][0])})ⁿ + c₂(${n2(roots[1][0])})ⁿ`; }
      else if (disc < -1e-9) { const re = -p / 2, im = Math.sqrt(-disc) / 2, r = Math.hypot(re, im), th = Math.atan2(im, re); roots = [[re, im], [re, -im]]; gen = `(${n2(r)})ⁿ(c₁ cos ${n2(th)}n + c₂ sin ${n2(th)}n)`; }
      else { roots = [[-p / 2, 0], [-p / 2, 0]]; gen = `(c₁ + c₂n)(${n2(-p / 2)})ⁿ`; }
      const { ctx, w, h } = K.setup(cv);
      const side = Math.min(h * 0.62, w * 0.36);
      const zr = Math.max(1.4, ...roots.map(([a, b]) => Math.hypot(a, b) * 1.15));
      const vz = K.view(side, side, [-zr, zr], [-zr, zr], { equal: true, pad: { l: 26, r: 8, t: 14, b: 22 } });
      zplane(ctx, vz, roots, []);
      const v = K.view(w, h, [-0.5, N + 0.5], range(y.map((t) => Math.max(-5e3, Math.min(5e3, t)))), { pad: { l: side + 50, r: 14, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "n", stepX: 2 });
      ctx.save(); K.clipTo(ctx, v); stems(ctx, v, y, GOLD); ctx.restore();
      $("#r2Roots", root).textContent = roots[0][1] ? `${n2(roots[0][0])} ± ${n2(roots[0][1])}i  (|m| = ${n2(Math.hypot(...roots[0]))})` : disc > 1e-9 ? `${n2(roots[0][0])}, ${n2(roots[1][0])}` : `${n2(roots[0][0])} (double)`;
      $("#r2Gen", root).textContent = gen;
      $("#r2Vals", root).textContent = y.slice(2, 7).map((t) => n2(t, 2)).join(", ");
      const cur = [p, q, y0, y1].join(",");
      $("#r2Note", root).textContent = NOTES[cur] || "Roots inside the unit circle give decaying terms; outside, growing terms; complex roots give oscillation with modulus |m| per step.";
      segSet($("#r2Preset", root), NOTES[cur] ? cur : "");
      void preset;
    }
    [sp, sq].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#r2Preset", root), (val) => { const a = val.split(",").map(Number); sp.value = a[0]; sq.value = a[1]; y0 = a[2]; y1 = a[3]; preset = val; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W3 · sequences and poles ---------------- */
  K.widget($("#w-zseq"), (root) => {
    const cv = $("canvas", root), sr = $("#zsR", root), sth = $("#zsTh", root), sT = $("#zsT", root);
    const P = {
      fig: { r: 0.75, th: 0, A: 3, note: "The figure in the notes: xₙ = 3(0.75)ⁿ ↔ X(z) = 3z/(z − 0.75). One pole at z = 0.75, inside the unit circle: the sequence decays." },
      alt: { r: -1, th: 0, A: 1, note: "(−1)ⁿ ↔ z/(z + 1): a pole on the unit circle at z = −1. The terms neither grow nor decay; they alternate." },
      cos: { r: 1, th: Math.PI / 2, A: 1, note: "Ex. 5.3: cos(nπ/2) = 1, 0, −1, 0, … ↔ z²/(z² + 1). Poles ±i on the unit circle: a sustained oscillation with period 4." },
      samp: { r: null, th: 0, A: 1, note: "Ex. 5.2: sampling e^{−2t} every T seconds gives xₙ = (e^{−2T})ⁿ with the pole z = e^{−2T} = e^{sT} at s = −2. A shorter period moves the pole towards z = 1." },
    };
    let key = "fig";
    function draw() {
      const C = P[key];
      $("#zsTRow", root).hidden = key !== "samp"; $("#zsRRow", root).hidden = key === "samp"; $("#zsThRow", root).hidden = key === "samp";
      let r = +sr.value, th = +sth.value;
      const T = +sT.value;
      if (key === "samp") { r = Math.exp(-2 * T); th = 0; }
      const A = C.A;
      $("#zsROut", root).textContent = n2(r, 2); $("#zsThOut", root).textContent = Math.abs(th - Math.PI / 2) < 0.01 ? "π/2" : n2(th, 3); $("#zsTOut", root).textContent = n2(T, 2);
      [sr, sth, sT].forEach((el) => K.fillSlider(el));
      const N = 16, x = [];
      for (let n = 0; n <= N; n++) x.push(A * Math.pow(r, n) * Math.cos(n * th));
      const { ctx, w, h } = K.setup(cv);
      const side = Math.min(h * 0.62, w * 0.36);
      const vz = K.view(side, side, [-1.5, 1.5], [-1.5, 1.5], { equal: true, pad: { l: 26, r: 8, t: 14, b: 22 } });
      const real = th < 1e-6 || Math.abs(th - Math.PI) < 1e-6;
      const poles = real ? [[r * Math.cos(th), 0]] : [[r * Math.cos(th), r * Math.sin(th)], [r * Math.cos(th), -r * Math.sin(th)]];
      const zeros = real ? [[0, 0]] : [[0, 0], [r * Math.cos(th), 0]];
      zplane(ctx, vz, poles, zeros, { roc: r });
      const v = K.view(w, h, [-0.5, N + 0.5], range(x.map((t) => Math.max(-12, Math.min(12, t))), 1.2), { pad: { l: side + 50, r: 14, t: 16, b: 28 } });
      K.axes(ctx, v, { xLabel: "n", stepX: 2 });
      ctx.save(); K.clipTo(ctx, v); stems(ctx, v, x, GOLD); ctx.restore();
      let c = r * Math.cos(th); if (Math.abs(c) < 5e-4) c = 0;
      const t = (k, s) => (Math.abs(k) < 5e-4 ? "" : s ? sgnv(k, s) : sgn(k, 3));
      const Xt = real ? `X(z)=\\dfrac{${A === 1 ? "" : A}z}{z${t(-c, "")}}` : (c === 0 ? `X(z)=\\dfrac{z^2}{z^2${t(r * r, "")}}` : `X(z)=\\dfrac{z(z${t(-c, "")})}{z^2${t(-2 * c, "z")}${t(r * r, "")}}`);
      katexIn($("#zsX", root), (key === "samp" ? `x_n=e^{-2nT}=(${tx(r, 3)})^n,\\quad ` : "") + Xt);
      $("#zsPoles", root).textContent = real ? `z = ${n2(poles[0][0])}` : `${c === 0 ? "" : n2(c) + " "}± ${n2(Math.abs(poles[0][1]))}i  (|z| = ${n2(Math.abs(r))})`;
      $("#zsRoc", root).textContent = `|z| > ${n2(Math.abs(r))}`;
      $("#zsKind", root).textContent = Math.abs(r) < 1 - 1e-9 ? "decays to 0" : Math.abs(Math.abs(r) - 1) < 1e-9 ? "bounded, does not decay" : "grows without bound";
      $("#zsNote", root).textContent = C.note;
    }
    [sr, sth, sT].forEach((el) => el.addEventListener("input", draw));
    K.segmented($("#zsPreset", root), (val) => { key = val; if (P[val].r !== null) { sr.value = P[val].r; sth.value = P[val].th; } draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W4 · convolution ---------------- */
  K.widget($("#w-dconv"), (root) => {
    const cv = $("canvas", root), sN = $("#dcN", root);
    const M = 7;
    const P = {
      fin: { x: [1, 2, 3], y: [1, 1], seq: "x = {1, 2, 3}, y = {1, 1}", form: () => "x * y = {1, 3, 5, 3}", note: "Ex. 8.1: finite sequences. The result has length 3 + 2 − 1 = 4; the same numbers are the coefficients of (1 + 2t + 3t²)(1 + t)." },
      geo: { x: (k) => 2 ** k, y: (k) => 3 ** k, seq: "xₙ = 2ⁿ, yₙ = 3ⁿ", form: (n) => `3ⁿ⁺¹ − 2ⁿ⁺¹ = ${3 ** (n + 1) - 2 ** (n + 1)}`, note: "Ex. 8.2(a): z²/((z − 2)(z − 3)) = (z/(z − 2))(z/(z − 3)), so its inverse is 2ⁿ * 3ⁿ = 3ⁿ⁺¹ − 2ⁿ⁺¹." },
      ramp: { x: () => 1, y: () => 1, seq: "xₙ = yₙ = 1 (unit step)", form: (n) => `n + 1 = ${n + 1}`, note: "Ex. 8.2(b): z²/(z − 1)² is the transform of the step convolved with itself, which counts the n + 1 terms." },
      sum: { x: (k) => 2 ** k, y: () => 1, seq: "xₙ = 2ⁿ, yₙ = 1", form: (n) => `2ⁿ⁺¹ − 1 = ${2 ** (n + 1) - 1}`, note: "Ex. 8.3: convolving with the unit step adds up the terms: Σₖ₌₀ⁿ 2ᵏ = 2ⁿ⁺¹ − 1 (the summation property)." },
    };
    let key = "fin";
    const val = (s, k) => (k < 0 ? 0 : Array.isArray(s) ? (s[k] ?? 0) : s(k));
    function draw() {
      const C = P[key], n = +sN.value;
      $("#dcNOut", root).textContent = n; K.fillSlider(sN);
      const xs = [], ys = [], prod = [], out = [];
      for (let k = 0; k < M; k++) { xs.push(val(C.x, k)); ys.push(val(C.y, n - k)); prod.push(k <= n ? val(C.x, k) * val(C.y, n - k) : 0); }
      for (let m = 0; m < M; m++) { let s = 0; for (let k = 0; k <= m; k++) s += val(C.x, k) * val(C.y, m - k); out.push(s); }
      const { ctx, w, h } = K.setup(cv);
      const rows = [["xₖ", xs, CREAM], ["yₙ₋ₖ", ys, BLUE], ["xₖ yₙ₋ₖ", prod, GOLD], ["(x * y)ₙ", out, "rgba(243,215,145,0.6)"]];
      const top = 6, bottom = 22, rh = (h - top - bottom) / 4;
      rows.forEach(([lab, vals, col], i) => {
        const mx = Math.max(1, ...vals.map(Math.abs));
        // row i occupies [top + i·rh, top + (i+1)·rh] with a little air above (for value labels)
        const v = K.view(w, h, [-0.6, M - 0.4], [0, mx * 1.3], { pad: { l: 78, r: 14, t: top + i * rh + 14, b: h - (top + (i + 1) * rh) + 6 } });
        ctx.save(); ctx.strokeStyle = "rgba(227,194,122,0.25)"; ctx.beginPath(); ctx.moveTo(v.l, v.Y(0)); ctx.lineTo(v.l + v.w, v.Y(0)); ctx.stroke();
        ctx.fillStyle = "rgba(231,225,211,0.85)"; ctx.font = "italic 13px Fraunces, Georgia, serif"; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(lab, v.l - 10, v.Y(mx * 0.5));
        ctx.font = "10.5px 'JetBrains Mono', monospace"; ctx.fillStyle = "rgba(169,163,148,0.8)"; ctx.textAlign = "center";
        vals.forEach((t, k) => { if (t) ctx.fillText(Number.isInteger(t) ? String(t) : n2(t, 2), v.X(k), v.Y(t) - 10); });
        if (i === 3) for (let k = 0; k < M; k++) ctx.fillText(String(k), v.X(k), v.Y(0) + 10);
        ctx.restore();
        stems(ctx, v, vals, col, { hl: i === 3 ? n : undefined });
      });
      const terms = []; for (let k = 0; k <= n; k++) if (val(C.x, k) * val(C.y, n - k) !== 0) terms.push(`${val(C.x, k)}·${val(C.y, n - k)}`);
      $("#dcSeq", root).textContent = C.seq;
      $("#dcSum", root).textContent = `${terms.join(" + ") || "0"} = ${out[n]}`;
      $("#dcForm", root).textContent = C.form(n);
      $("#dcNote", root).textContent = C.note;
    }
    sN.addEventListener("input", draw);
    K.segmented($("#dcPreset", root), (v) => { key = v; draw(); });
    draw();
    return { redraw: draw };
  });

  /* ---------------- W5 · stability ---------------- */
  K.widget($("#w-zstab"), (root) => {
    const cv = $("canvas", root);
    let a1 = -1, a0 = 0.5, vt = null;
    const NOTES = {
      "-1,0.5": "Ex. 11.1(d): z² − z + 0.5 has poles 0.5 ± 0.5i with |z| ≈ 0.707 < 1: stable, and the impulse response is a decaying oscillation.",
      "-1,0.9": "Ex. 11.2: z² − z + K is stable exactly for 0 < K < 1 (the horizontal segment a₁ = −1 inside the triangle). K = 0.9 is stable but close to the edge: slow decay.",
      "-1,1": "K = 1: the poles e^{±iπ/3} lie on the unit circle. The response neither decays nor grows: marginally stable.",
      "-2.5,1": "z² − 2.5z + 1 = (z − 2)(z − 0.5): one pole outside the unit circle, so h grows like 2ⁿ. The point lies outside the triangle (|a₁| > 1 + a₀).",
    };
    function draw() {
      const { ctx, w, h } = K.setup(cv);
      const third = w / 3;
      // 1. the (a1, a0) plane with the stability triangle
      vt = K.view(third, h, [-2.8, 2.8], [-1.6, 1.6], { pad: { l: 30, r: 10, t: 16, b: 26 } });
      K.axes(ctx, vt, { xLabel: "a₁", yLabel: "a₀" });
      ctx.save(); K.clipTo(ctx, vt);
      ctx.fillStyle = "rgba(150,220,170,0.16)"; ctx.strokeStyle = "rgba(150,220,170,0.7)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(vt.X(0), vt.Y(-1)); ctx.lineTo(vt.X(2), vt.Y(1)); ctx.lineTo(vt.X(-2), vt.Y(1)); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(244,236,219,0.18)"; ctx.setLineDash([3, 4]); ctx.beginPath();
      for (let k = 0; k <= 80; k++) { const s = -2 + (4 * k) / 80, y = (s * s) / 4; k ? ctx.lineTo(vt.X(s), vt.Y(y)) : ctx.moveTo(vt.X(s), vt.Y(y)); } ctx.stroke();
      ctx.restore();
      K.dot(ctx, vt.X(a1), vt.Y(a0), 5.5);
      K.label(ctx, "stable", vt.X(0), vt.Y(0.55), { align: "center", color: "#9be0b0", bg: false });
      // 2. poles
      const disc = a1 * a1 - 4 * a0;
      const poles = disc >= 0 ? [[(-a1 + Math.sqrt(disc)) / 2, 0], [(-a1 - Math.sqrt(disc)) / 2, 0]] : [[-a1 / 2, Math.sqrt(-disc) / 2], [-a1 / 2, -Math.sqrt(-disc) / 2]];
      const vz = K.view(2 * third, h, [-2.2, 2.2], [-2.2, 2.2], { equal: true, pad: { l: third + 26, r: 10, t: 16, b: 26 } });
      zplane(ctx, vz, poles, [[0, 0]].slice(0, 0));
      // 3. impulse response h_n: y_{n+2} = x_n − a1 y_{n+1} − a0 y_n with x = δ
      const N = 20, hh = [0, 0];
      for (let n = 0; n < N - 1; n++) hh.push((n === 0 ? 1 : 0) - a1 * hh[n + 1] - a0 * hh[n]);
      const vh = K.view(w, h, [-0.5, N + 0.5], range(hh.map((t) => Math.max(-6, Math.min(6, t))), 1.2), { pad: { l: 2 * third + 34, r: 12, t: 16, b: 26 } });
      K.axes(ctx, vh, { xLabel: "n", yLabel: "hₙ", stepX: 5 });
      ctx.save(); K.clipTo(ctx, vh); stems(ctx, vh, hh, GOLD); ctx.restore();
      // readouts
      katexIn($("#zbH", root), `\\dfrac{1}{z^2${a1 === 0 ? "" : sgnv(a1, "z", 2)}${a0 === 0 ? "" : sgn(a0, 2)}}`);
      const mods = poles.map((p) => Math.hypot(...p));
      $("#zbPoles", root).textContent = disc >= 0 ? `${n2(poles[0][0])}, ${n2(poles[1][0])}  (|z| = ${n2(Math.abs(poles[0][0]))}, ${n2(Math.abs(poles[1][0]))})` : `${n2(poles[0][0])} ± ${n2(poles[0][1])}i  (|z| = ${n2(mods[0])})`;
      const t1 = Math.abs(a0) < 1, t2 = Math.abs(a1) < 1 + a0;
      $("#zbTest", root).textContent = `${t1 ? "✓" : "✗"} |a₀| = ${n2(Math.abs(a0), 2)},  ${t2 ? "✓" : "✗"} |a₁| = ${n2(Math.abs(a1), 2)} vs ${n2(1 + a0, 2)}`;
      const mx = Math.max(...mods);
      $("#zbKind", root).textContent = mx < 1 - 1e-6 ? "stable" : mx <= 1 + 1e-6 ? "marginally stable" : "unstable";
      const keyS = `${a1},${a0}`;
      $("#zbNote", root).textContent = (NOTES[keyS] || "Inside the triangle both poles are inside the unit circle. Below the dashed parabola a₀ = a₁²/4 the poles are complex and the response oscillates.") + " The map z = e^{sT} sends the left half of the s-plane into this unit disc.";
      segSet($("#zbPreset", root), NOTES[keyS] ? keyS : "");
    }
    // the point itself, or anywhere in the triangle panel (not the other two panels)
    K.drag(cv, () => (vt ? [{ x: vt.X(a1), y: vt.Y(a0), id: "p", r: 26 }, { x: vt.l + vt.w / 2, y: vt.t + vt.h / 2, r: Math.min(vt.w, vt.h) / 2 + 8, id: "p" }] : []), (id, px, py) => {
      if (!vt) return;
      a1 = Math.round(Math.max(-2.8, Math.min(2.8, vt.ix(px))) * 20) / 20;
      a0 = Math.round(Math.max(-1.6, Math.min(1.6, vt.iy(py))) * 20) / 20;
      draw();
    });
    K.segmented($("#zbPreset", root), (val) => { [a1, a0] = val.split(",").map(Number); draw(); });
    draw();
    return { redraw: draw };
  });
})();
