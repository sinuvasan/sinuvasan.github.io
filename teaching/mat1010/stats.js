/* ==========================================================================
   MAT1010 graph helpers: distribution functions, small plotting tools and
   a compact way to define a widget. Used by every module's widgets.js.
   Needs lesson-kit.js (window.Kit).
   ========================================================================== */
(function () {
  "use strict";
  const K = window.Kit;
  const COL = {
    gold: "#f3d791", cream: "rgba(244,236,219,0.9)", faint: "rgba(244,236,219,0.3)", blue: "#8fb3ff", green: "#9fd6a0",
    red: "#f0a08c", violet: "#cdb8ff", goldFill: "rgba(243,215,145,0.32)", blueFill: "rgba(143,179,255,0.32)",
    greenFill: "rgba(159,214,160,0.32)", redFill: "rgba(240,160,140,0.42)",
  };

  /* ---------------- Special functions ---------------- */
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1;
    let a = 0.99999999999980993;
    const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  /** Regularised lower incomplete gamma P(a, x). */
  function gammp(a, x) {
    if (x <= 0) return 0;
    const pre = Math.exp(-x + a * Math.log(x) - lgamma(a));
    if (x < a + 1) {
      let ap = a, sum = 1 / a, del = sum;
      for (let i = 0; i < 500; i++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-13) break; }
      return sum * pre;
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a);
      b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-13) break;
    }
    return 1 - pre * h;
  }
  /** Regularised incomplete beta I_x(a, b). */
  function betai(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    const cf = (a, b, x) => {
      let c = 1, d = 1 - ((a + b) * x) / (a + 1);
      if (Math.abs(d) < 1e-300) d = 1e-300;
      d = 1 / d; let h = d;
      for (let m = 1; m < 400; m++) {
        const m2 = 2 * m;
        let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2));
        d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
        aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2));
        d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d;
        const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-13) break;
      }
      return h;
    };
    return x < (a + 1) / (a + b + 2) ? (bt * cf(a, b, x)) / a : 1 - (bt * cf(b, a, 1 - x)) / b;
  }
  /** Solve cdf(x) = p for an increasing cdf. */
  function solve(cdf, p, lo, hi) {
    while (cdf(hi) < p) hi *= 2;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; cdf(m) < p ? (lo = m) : (hi = m); }
    return (lo + hi) / 2;
  }

  /* ---------------- Distributions ---------------- */
  const npdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  const ncdf = (x, m = 0, s = 1) => { const z = (x - m) / s; const g = 0.5 * gammp(0.5, (z * z) / 2); return z >= 0 ? 0.5 + g : 0.5 - g; };
  const ninv = (p) => (p < 0.5 ? -ninv(1 - p) : solve((x) => ncdf(x), p, 0, 6));
  const tpdf = (x, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - ((v + 1) / 2) * Math.log(1 + (x * x) / v)) / Math.sqrt(v * Math.PI);
  const tcdf = (x, v) => { const p = 0.5 * betai(v / 2, 0.5, v / (v + x * x)); return x >= 0 ? 1 - p : p; };
  const tinv = (p, v) => (p < 0.5 ? -tinv(1 - p, v) : solve((x) => tcdf(x, v), p, 0, 10));
  const cpdf = (x, v) => (x <= 0 ? (v === 2 && x === 0 ? 0.5 : 0) : Math.exp((v / 2 - 1) * Math.log(x) - x / 2 - (v / 2) * Math.LN2 - lgamma(v / 2)));
  const ccdf = (x, v) => gammp(v / 2, x / 2);
  const cinv = (p, v) => solve((x) => ccdf(x, v), p, 0, 10 + 2 * v);
  const fpdf = (x, a, b) => (x <= 0 ? 0 : Math.exp(lgamma((a + b) / 2) - lgamma(a / 2) - lgamma(b / 2) + (a / 2) * Math.log(a / b) + (a / 2 - 1) * Math.log(x) - ((a + b) / 2) * Math.log(1 + (a * x) / b)));
  const fcdf = (x, a, b) => (x <= 0 ? 0 : betai(a / 2, b / 2, (a * x) / (a * x + b)));
  const finv = (p, a, b) => solve((x) => fcdf(x, a, b), p, 0, 10);
  const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
  const bpmf = (k, n, p) => (k < 0 || k > n ? 0 : p === 0 ? +(k === 0) : p === 1 ? +(k === n) : Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  const ppmf = (k, l) => (k < 0 ? 0 : Math.exp(-l + k * Math.log(l) - lgamma(k + 1)));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => sum(a) / a.length;
  const variance = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)) / (a.length - 1); };
  /** Upper point of the studentised range (Tukey), by numerical integration. */
  const qCache = {};
  function qtukey(alpha, k, v) {
    const key = [alpha, k, v].join();
    if (qCache[key]) return qCache[key];
    const Z = []; for (let i = 0; i <= 80; i++) Z.push(-6 + i * 0.15);
    const phi = Z.map((z) => npdf(z) * 0.15);
    const T = new Float64Array(2801); for (let i = 0; i <= 2800; i++) T[i] = ncdf(-14 + i * 0.01);
    const N = (x) => (x < -14 ? 0 : x > 14 ? 1 : T[Math.round((x + 14) * 100)]);
    const W = (w) => { let s = 0; for (let i = 0; i <= 80; i++) s += phi[i] * (N(Z[i]) - N(Z[i] - w)) ** (k - 1); return k * s; };
    const S = [], sd = 1 / Math.sqrt(2 * v), a = Math.max(0.02, 1 - 6 * sd), b = 1 + 7 * sd, h = (b - a) / 80;
    for (let i = 0; i <= 80; i++) { const s = a + i * h; S.push([s, h * 2 * v * s * cpdf(v * s * s, v)]); }
    const tot = sum(S.map((x) => x[1]));
    return (qCache[key] = solve((q) => sum(S.map(([s, p]) => p * W(q * s))) / tot, 1 - alpha, 0, 10));
  }
  /** Average ranks (ties share the mean rank). */
  function ranks(a) {
    const idx = a.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = [];
    for (let i = 0; i < idx.length;) {
      let j = i; while (j < idx.length && Math.abs(idx[j][0] - idx[i][0]) < 1e-9) j++;
      for (let k = i; k < j; k++) r[idx[k][1]] = (i + 1 + j) / 2;
      i = j;
    }
    return r;
  }
  function corr(x, y) {
    const mx = mean(x), my = mean(y);
    const sxy = sum(x.map((a, i) => (a - mx) * (y[i] - my))), sxx = sum(x.map((a) => (a - mx) ** 2)), syy = sum(y.map((a) => (a - my) ** 2));
    return { r: sxx * syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0, sxx, syy, sxy, mx, my, b1: sxy / sxx, b0: my - (sxy / sxx) * mx };
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const normals = (n, seed) => { const u = rng(seed), o = []; while (o.length < n) o.push(Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())); return o; };

  /* ---------------- Text ---------------- */
  const f = (v, d = 3) => (isFinite(v) ? v.toFixed(d).replace(/^-(0(\.0*)?)$/, "$1").replace("-", "−") : "—");
  const pv = (p) => (p < 0.0001 ? "< 0.0001" : f(p, 4));

  /* ---------------- Plotting ---------------- */
  /** Axis line with ticks. opt: xLabel, xs (tick values), grid, y (draw y ticks), yLabel, title, tickText(x) */
  function ax(ctx, v, opt = {}) {
    ctx.save();
    const stepX = K.niceStep(v.x1 - v.x0, Math.max(3, Math.min(9, v.w / 58))), dx = Math.max(0, -Math.floor(Math.log10(stepX) + 1e-9));
    const xs = opt.xs || (() => { const o = []; for (let x = Math.ceil(v.x0 / stepX - 1e-9) * stepX; x <= v.x1 + 1e-9; x += stepX) o.push(x); return o; })();
    const base = v.t + v.h;
    ctx.font = "10.5px 'JetBrains Mono', monospace";
    if (opt.y) {
      const sy = K.niceStep(v.y1 - v.y0, Math.max(2, Math.min(6, v.h / 40))), dy = Math.max(0, -Math.floor(Math.log10(sy) + 1e-9));
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let y = Math.ceil(v.y0 / sy - 1e-9) * sy; y <= v.y1 + 1e-9; y += sy) {
        ctx.strokeStyle = "rgba(227,194,122,0.09)"; ctx.beginPath(); ctx.moveTo(v.l, v.Y(y)); ctx.lineTo(v.l + v.w, v.Y(y)); ctx.stroke();
        ctx.fillStyle = "rgba(169,163,148,0.8)"; ctx.fillText(f(y, dy), v.l - 6, v.Y(y));
      }
    }
    ctx.strokeStyle = "rgba(227,194,122,0.4)"; ctx.beginPath(); ctx.moveTo(v.l, base); ctx.lineTo(v.l + v.w, base); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    xs.forEach((x) => {
      ctx.strokeStyle = "rgba(227,194,122,0.4)"; ctx.beginPath(); ctx.moveTo(v.X(x), base); ctx.lineTo(v.X(x), base + 4); ctx.stroke();
      ctx.fillStyle = "rgba(169,163,148,0.85)"; ctx.fillText(opt.tickText ? opt.tickText(x) : f(x, dx), v.X(x), base + 7);
    });
    ctx.font = "italic 13px Fraunces, Georgia, serif"; ctx.fillStyle = "rgba(231,225,211,0.8)";
    if (opt.xLabel) {
      // a single letter sits on the axis; a longer name goes above the plot, clear of the bars
      const long = opt.xLabel.length > 2;
      ctx.textAlign = "right"; ctx.textBaseline = long ? "top" : "bottom";
      ctx.fillText(long ? "horizontal: " + opt.xLabel : opt.xLabel, v.l + v.w, long ? v.t - 20 : base - 4);
    }
    if (opt.title) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(opt.title, v.l + 2, v.t - 20); }
    ctx.restore();
  }
  function shade(ctx, v, fn, a, b, color) {
    a = Math.max(a, v.x0); b = Math.min(b, v.x1);
    if (b <= a) return;
    ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(v.X(a), v.Y(0));
    const N = Math.max(2, Math.round(v.X(b) - v.X(a)));
    for (let i = 0; i <= N; i++) { const x = a + ((b - a) * i) / N; ctx.lineTo(v.X(x), v.Y(Math.min(fn(x), v.y1 * 1.02))); }
    ctx.lineTo(v.X(b), v.Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function bar(ctx, v, x, y, width, color, stroke) {
    const X0 = v.X(x - width / 2), X1 = v.X(x + width / 2), Y = v.Y(y), b = v.Y(Math.max(0, v.y0));
    ctx.fillStyle = color; ctx.fillRect(X0, Math.min(Y, b), Math.max(1, X1 - X0), Math.abs(b - Y));
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.strokeRect(X0, Math.min(Y, b), Math.max(1, X1 - X0), Math.abs(b - Y)); }
  }
  function vline(ctx, v, x, color, dash, y0, y1) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.6; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(v.X(x), y1 === undefined ? v.t : v.Y(y1)); ctx.lineTo(v.X(x), y0 === undefined ? v.t + v.h : v.Y(y0)); ctx.stroke(); ctx.restore();
  }
  function seg(ctx, x0, y0, x1, y1, color, width = 1.5, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
  }
  const text = (ctx, s, x, y, color = COL.cream, align = "center", font = "12px Inter, sans-serif") => { ctx.save(); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.font = font; ctx.fillText(s, x, y); ctx.restore(); };
  /** Horizontal stacked bar: parts [[value, color, label]] */
  function stack(ctx, x, y, w, h, parts, total) {
    const T = total || sum(parts.map((p) => p[0]));
    let X = x;
    parts.forEach(([val, color, lab]) => {
      const W = T > 0 ? (w * val) / T : 0;
      ctx.fillStyle = color; ctx.fillRect(X, y, Math.max(0, W - 1), h);
      ctx.font = "11.5px Inter, sans-serif";
      if (lab && ctx.measureText(lab).width + 8 < W) text(ctx, lab, X + W / 2, y + h / 2, "#0b0f1c", "center", "600 11.5px Inter, sans-serif");
      X += W;
    });
  }

  /* ---------------- Widgets ----------------
     Controls carry data-k (state key), values data-v, read-outs data-o, buttons data-act.
     w(id, draw, {state, seg(key, value, g), act: {name(g)}, handles(g), drag(g, id, px, py)}) */
  function w(id, draw, opt = {}) {
    K.widget(document.getElementById(id), (root) => {
      const canvas = root.querySelector("canvas"), s = Object.assign({}, opt.state);
      const inputs = [...root.querySelectorAll("input[data-k]")];
      const g = {
        s, root, canvas,
        out(k, t) { const e = root.querySelector(`[data-o="${k}"]`); if (e) e.textContent = t; },
        note(h) { const e = root.querySelector(".side-note"); if (e && e.innerHTML !== h) e.innerHTML = h; },
        set(k, val) { const i = inputs.find((x) => x.dataset.k === k); if (i) { i.value = val; K.fillSlider(i); } s[k] = val; },
        show(k, on) { const i = inputs.find((x) => x.dataset.k === k); if (i) i.closest("label").hidden = !on; },
        redraw,
      };
      function read() {
        inputs.forEach((i) => {
          s[i.dataset.k] = +i.value;
          const b = root.querySelector(`[data-v="${i.dataset.k}"]`), d = (i.step.split(".")[1] || "").length;
          if (b) b.textContent = f(+i.value, d);
        });
      }
      function redraw() { read(); const c = K.setup(canvas); g.ctx = c.ctx; g.w = c.w; g.h = c.h; if (c.w > 60 && c.h > 60) draw(g); }
      root.querySelectorAll(".seg[data-k]").forEach((sg) => {
        const k = sg.dataset.k, on = sg.querySelector('[aria-pressed="true"]');
        s[k] = on && on.dataset.value;
        K.segmented(sg, (val) => { s[k] = val; if (opt.seg) opt.seg(k, val, g); redraw(); });
      });
      inputs.forEach((i) => i.addEventListener("input", redraw));
      root.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => { opt.act[b.dataset.act](g); redraw(); }));
      read();
      if (opt.init) opt.init(g);
      redraw();
      if (opt.handles) K.drag(canvas, () => opt.handles(g), (hid, px, py) => { opt.drag(g, hid, px, py); redraw(); });
      return { redraw };
    });
  }

  window.Stat = {
    COL, lgamma, gammp, betai, npdf, ncdf, ninv, tpdf, tcdf, tinv, cpdf, ccdf, cinv, fpdf, fcdf, finv, bpmf, ppmf, qtukey,
    sum, mean, variance, ranks, corr, rng, normals, f, pv, ax, shade, bar, vline, seg, text, stack, w,
  };
})();
