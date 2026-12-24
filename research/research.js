/* Research page: four live demos, publication filters, BibTeX. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GOLD = "#f3d791", BLUE = "#8fb3ff", DIM = "rgba(231,225,211,.45)";

  /* ---------- drawing ---------- */
  function plot(c, x0, x1, y0, y1) {
    const d = Math.min(window.devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
    if (r.width < 60) return null;
    c.width = r.width * d; c.height = r.height * d;
    const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
    const L = 34, R = r.width - 14, T = 18, B = r.height - 30;
    const p = { g, w: r.width, h: r.height, L, R, T, B, X: (x) => L + ((x - x0) / (x1 - x0)) * (R - L), Y: (y) => B - ((y - y0) / (y1 - y0)) * (B - T) };
    const tick = (a, b, n) => { const q = (b - a) / n, e = 10 ** Math.floor(Math.log10(q)), m = q / e, s = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e, o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) o.push([v, Math.max(0, -Math.floor(Math.log10(s) + 1e-9))]); return o; };
    g.font = "10.5px 'JetBrains Mono', monospace"; g.fillStyle = "rgba(169,163,148,.9)"; g.lineWidth = 1;
    g.textAlign = "center"; tick(x0, x1, r.width < 420 ? 4 : 8).forEach(([v, k]) => g.fillText(Math.abs(v) < 1e-9 ? "0" : v.toFixed(k), p.X(v), B + 17));
    g.textAlign = "right"; tick(y0, y1, 5).forEach(([v, k]) => { g.fillText(Math.abs(v) < 1e-9 ? "0" : v.toFixed(k), L - 6, p.Y(v) + 3); g.strokeStyle = Math.abs(v) < 1e-9 ? "rgba(227,194,122,.45)" : "rgba(227,194,122,.09)"; g.beginPath(); g.moveTo(L, p.Y(v)); g.lineTo(R, p.Y(v)); g.stroke(); });
    g.textAlign = "left";
    p.line = (f, col, w = 2, dash = []) => { g.save(); g.beginPath(); g.rect(L, T - 8, R - L, B - T + 8); g.clip(); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); const n = Math.round(R - L); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; i ? g.lineTo(p.X(x), p.Y(f(x))) : g.moveTo(p.X(x), p.Y(f(x))); } g.stroke(); g.restore(); };
    p.text = (s, x, y, col = DIM, al = "left") => { g.font = "italic 14px Fraunces, Georgia, serif"; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); g.textAlign = "left"; };
    return p;
  }

  /* A lab: sliders [data-k], buttons [data-set="k:v"], read-outs [data-o]. */
  function lab(id, state, draw, step, reset) {
    const root = $("#" + id), c = $("canvas", root), s = state;
    s.play = !still; let on = false, raf = 0, last = 0;
    const out = (k, t, cls) => { const e = $(`[data-o="${k}"]`, root); e.textContent = t; if (cls !== undefined) e.parentElement.className = cls; };
    const sync = () => { $$("[data-k]", root).forEach((i) => { const k = i.dataset.k, b = $(`[data-v="${k}"]`, root); i.value = s[k]; b.textContent = (+s[k]).toFixed((i.step.split(".")[1] || "").length).replace("-", "−"); }); $$("[data-set]", root).forEach((b) => { const [k, v] = b.dataset.set.split(":"); b.setAttribute("aria-pressed", String(String(s[k]) === v)); }); const p = $("[data-play]", root); if (p) p.textContent = s.play ? "Pause" : "Play"; };
    const render = () => { sync(); draw(c, s, out); };
    const loop = (t) => { raf = 0; if (!on || !s.play || !step) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; step(s, dt); render(); raf = requestAnimationFrame(loop); };
    const go = () => { last = 0; if (!raf && on && s.play && step) raf = requestAnimationFrame(loop); };
    $$("[data-k]", root).forEach((i) => i.addEventListener("input", () => { s[i.dataset.k] = +i.value; if (reset) reset(s, i.dataset.k); render(); }));
    $$("[data-set]", root).forEach((b) => b.addEventListener("click", () => { const [k, v] = b.dataset.set.split(":"); s[k] = v; if (reset) reset(s, k); render(); }));
    const p = $("[data-play]", root); if (p) p.addEventListener("click", () => { s.play = !s.play; render(); go(); });
    const q = $("[data-reset]", root); if (q) q.addEventListener("click", () => { reset(s, "again"); render(); go(); });
    if (reset) reset(s, "start");
    render();
    window.addEventListener("resize", render);
    new IntersectionObserver((en) => { on = en[0].isIntersecting; go(); }).observe(c);
    return { s, render };
  }

  /* ---------- 1. Symmetries of KdV: u_t + 6 u u_x + u_xxx = 0 ---------- */
  const sech2 = (z) => 1 / Math.cosh(z) ** 2;
  const sol = (x, t) => 0.5 * sech2(0.5 * (x + 4 - t)); // speed 1
  const MOVE = {
    shift: (e) => (x, t) => sol(x - 4 * e, t),
    scale: (e) => { const a = Math.exp(e / 2); return (x, t) => a * a * sol(a * x, a ** 3 * t); },
    galilean: (e) => (x, t) => sol(x - 6 * 0.4 * e * t, t) + 0.4 * e,
    stretch: (e) => (x, t) => (1 + 0.6 * e) * sol(x, t),
  };
  function defect(f, t) { // largest |u_t + 6 u u_x + u_xxx|, by fourth-order differences
    const h = 0.02, D = (g) => (g(-2) - 8 * g(-1) + 8 * g(1) - g(2)) / (12 * h);
    let m = 0;
    for (let x = -14; x <= 18; x += 0.1) {
      const g = (i) => f(x + i * h, t);
      const xxx = (g(-3) - 8 * g(-2) + 13 * g(-1) - 13 * g(1) + 8 * g(2) - g(3)) / (8 * h ** 3);
      m = Math.max(m, Math.abs(D((i) => f(x, t + i * h)) + 6 * f(x, t) * D(g) + xxx));
    }
    return m;
  }
  function symmetry() {
    return lab("lab-symmetry", { move: "scale", e: 0.6, t: 0 }, (c, s, out) => {
      const p = plot(c, -14, 18, -0.6, 1.6); if (!p) return;
      const f = MOVE[s.move](s.e), m = defect(f, s.t);
      p.line((x) => sol(x, s.t), DIM, 1.6, [5, 5]); p.line((x) => f(x, s.t), GOLD, 2.4);
      p.text("dashed: original wave", p.L + 8, p.T + 8); p.text("gold: transformed wave", p.L + 8, p.T + 28, GOLD);
      out("defect", m < 0.0005 ? "0.000" : m.toFixed(3));
      out("verdict", m < 0.0005 ? "still a solution" : "not a solution", m < 0.0005 ? "good" : "bad");
    });
  }

  /* ---------- 2. Conservation laws: KdV solved numerically (Zabusky–Kruskal) ---------- */
  function conservation() {
    const N = 200, Lx = 40, dx = Lx / N, dt = 0.0025;
    let u, v, w, I0, t;
    const q = (a) => { let m = 0, p = 0, e = 0, s = 0, top = 0; for (let i = 0; i < N; i++) { const d = (a[(i + 1) % N] - a[i]) / dx; m += a[i]; p += a[i] ** 2; e += a[i] ** 3 - d * d / 2; s += d * d; top = Math.max(top, a[i]); } return [m * dx, p * dx, e * dx, top]; };
    const rhs = (a, i) => { const l = a[(i + N - 1) % N], r = a[(i + 1) % N], ll = a[(i + N - 2) % N], rr = a[(i + 2) % N]; return -((r + a[i] + l) * (r - l)) / dx - (rr - 2 * r + 2 * l - ll) / (2 * dx ** 3); };
    const reset = (s) => { u = new Float64Array(N); for (let i = 0; i < N; i++) { const x = i * dx - 10; u[i] = s.a * Math.exp(-((x / 2.2) ** 2)); } v = u.map((a, i) => a + dt * rhs(u, i)); w = new Float64Array(N); I0 = q(u); t = 0; };
    const step = (s, d) => { const n = Math.min(40, Math.round((d * 2) / dt)); for (let k = 0; k < n; k++) { for (let i = 0; i < N; i++) w[i] = u[i] + 2 * dt * rhs(v, i); [u, v, w] = [v, w, u]; t += dt; } if (t > 24) reset(s); };
    const api = lab("lab-conservation", { a: 1 }, (c, s, out) => {
      const p = plot(c, 0, Lx, -0.5, 2.2); if (!p) return;
      const f = (arr) => (x) => { const z = (x / dx) % N, i = Math.floor(z), r = z - i; return arr[i % N] * (1 - r) + arr[(i + 1) % N] * r; };
      p.line((x) => s.a * Math.exp(-(((x - 10) / 2.2) ** 2)), DIM, 1.4, [5, 5]); p.line(f(u), GOLD, 2.4);
      p.text("dashed: the start", p.R - 6, p.T + 8, DIM, "right"); p.text(`t = ${t.toFixed(1)}`, p.R - 6, p.T + 28, GOLD, "right");
      const I = q(u), pc = (k) => { const d = 100 * (I[k] / I0[k] - 1); return `${I[k].toFixed(3)}  (${Math.abs(d) < 0.05 ? "" : d > 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}%)`; };
      ["mass", "mom", "energy", "top"].forEach((k, i) => out(k, pc(i)));
    }, step, reset);
    api.advance = (T) => { for (let k = 0; k < T / 0.05; k++) step(api.s, 0.025); return q(u).map((a, i) => a / I0[i] - 1); };
    return api;
  }

  /* ---------- 3. Self-similar solution of Burgers: u_t + u u_x = u_xx ---------- */
  function erfc(x) { const z = Math.abs(x), t = 1 / (1 + z / 2); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
  const burgers = (R) => { const K = 2 / (Math.exp(R) - 1); return (z) => (2 * Math.exp((-z * z) / 4)) / (Math.sqrt(Math.PI) * (K + erfc(z / 2))); };
  const TIMES = [[1, "#f3d791"], [2, "#e0a86a"], [4, "#c58aa0"], [8, "#9f95d8"], [16, "#8fb3ff"]];
  function similarity() {
    return lab("lab-similarity", { m: 0, R: 1.5, dir: 1 }, (c, s, out) => {
      const F = burgers(s.R); let top = 0, area = 0; for (let z = -12; z <= 20; z += 0.02) { top = Math.max(top, F(z)); area += F(z) * 0.02; }
      const p = plot(c, -10 + 4 * s.m, 24 - 14 * s.m, 0, top * 1.12); if (!p) return;
      TIMES.forEach(([t, col], i) => { const a = Math.sqrt(t) ** (1 - s.m); p.line((x) => F(x / a) / a, col, 2.2); p.text(`t = ${t}`, p.R - 6, p.T + 8 + 19 * i, col, "right"); });
      p.text(s.m < 0.02 ? "u against x" : s.m > 0.98 ? "√t u against x/√t" : "rescaling", p.L + 8, p.T + 8, "rgba(244,236,219,.85)");
      out("area", area.toFixed(3)); out("curves", s.m > 0.98 ? "one curve" : "five curves", s.m > 0.98 ? "good" : "");
    });
  }

  /* ---------- 4. Two solitons of KdV ---------- */
  const pair = (k1, k2) => { const A = ((k1 - k2) / (k1 + k2)) ** 2, d = -0.5 * Math.log(A); return (x, t) => {
    const a = k1 * x - k1 ** 3 * t + d, b = k2 * x - k2 ** 3 * t + d, m = Math.max(0, a, b, a + b + Math.log(A));
    const E = [Math.exp(-m), Math.exp(a - m), Math.exp(b - m), A * Math.exp(a + b - m)], K = [0, k1, k2, k1 + k2];
    let f = 0, f1 = 0, f2 = 0; E.forEach((e, i) => { f += e; f1 += K[i] * e; f2 += K[i] ** 2 * e; }); return 2 * (f2 / f - (f1 / f) ** 2); }; };
  function solitons() {
    let map = null, key = "";
    return lab("lab-solitons", { k1: 1.4, k2: 0.8, t: -9 }, (c, s, out) => {
      const p = plot(c, -20, 20, 0, 1.5), u = pair(s.k1, s.k2); if (!p) return;
      const g = p.g, H = Math.round((p.B - p.T) * 0.42), y0 = p.T; p.Y = (y) => p.B - (y / 1.5) * (p.B - p.T - H - 16);
      g.clearRect(0, 0, p.L, p.B + 4); g.fillStyle = "#0a0e1b"; g.fillRect(p.L, 0, p.R - p.L, p.B);
      if (key !== s.k1 + "/" + s.k2) { key = s.k1 + "/" + s.k2; map = document.createElement("canvas"); map.width = 240; map.height = 90; const m = map.getContext("2d"), im = m.createImageData(240, 90); for (let j = 0; j < 90; j++) for (let i = 0; i < 240; i++) { const v = Math.min(1, u(-20 + (40 * (i + 0.5)) / 240, -10 + (20 * (j + 0.5)) / 90) / 1.15) ** 0.7, o = 4 * (j * 240 + i); im.data[o] = 12 + 231 * v; im.data[o + 1] = 16 + 199 * v; im.data[o + 2] = 32 + 113 * v; im.data[o + 3] = 255; } m.putImageData(im, 0, 0); }
      g.imageSmoothingEnabled = true; g.drawImage(map, p.L, y0, p.R - p.L, H); g.strokeStyle = "rgba(227,194,122,.25)"; g.lineWidth = 1; g.strokeRect(p.L, y0, p.R - p.L, H);
      const ty = y0 + ((s.t + 10) / 20) * H; g.strokeStyle = BLUE; g.beginPath(); g.moveTo(p.L, ty); g.lineTo(p.R, ty); g.stroke();
      p.line((x) => u(x, s.t), GOLD, 2.4); g.strokeStyle = "rgba(227,194,122,.45)"; g.beginPath(); g.moveTo(p.L, p.B); g.lineTo(p.R, p.B); g.stroke();
      p.text("from above: time runs down", p.R - 8, y0 + 18, "rgba(244,236,219,.8)", "right"); p.text("the wave now", p.L + 8, y0 + H + 32, GOLD);
      const l = Math.log((s.k1 + s.k2) / (s.k1 - s.k2)) * 2;
      out("h", `${(s.k1 ** 2 / 2).toFixed(2)} and ${(s.k2 ** 2 / 2).toFixed(2)}`); out("fast", `+${(l / s.k1).toFixed(2)}`); out("slow", `−${(l / s.k2).toFixed(2)}`);
    }, (s, d) => { s.t += 2 * d; if (s.t > 10) s.t = -10; });
  }

  /* ---------- Publications ---------- */
  function pubs() {
    const items = $$(".pub"), box = $("#pubSearch"), n = $("#pubCount"), btn = $$("[data-topic]");
    const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[–—]/g, "-");
    const text = items.map((i) => plain($("h3", i).textContent + " " + $$("p", i).map((p) => p.textContent).join(" ") + " " + $(".pub-year", i).textContent));
    let topic = "all";
    const run = () => { const q = plain(box.value).split(/\s+/).filter(Boolean); let k = 0; items.forEach((i, j) => { const ok = (topic === "all" || i.dataset.topics.split(" ").includes(topic)) && q.every((w) => text[j].includes(w)); i.hidden = !ok; k += ok; }); btn.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.topic === topic))); n.textContent = k ? `Showing ${k} of ${items.length}` : "No paper matches. Try another word or choose All."; };
    btn.forEach((b) => b.addEventListener("click", () => { topic = b.dataset.topic; run(); }));
    box.addEventListener("input", run);
    $$("[data-goto]").forEach((b) => b.addEventListener("click", () => { topic = b.dataset.goto; box.value = ""; run(); $("#publications").scrollIntoView(); }));
    $$(".pub-bib").forEach((b) => b.addEventListener("click", () => { const e = b.closest(".pub-main").querySelector(".bib"); e.hidden = !e.hidden; b.setAttribute("aria-expanded", String(!e.hidden)); }));
    $$(".bib-copy").forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText($("pre", b.parentElement).textContent); b.textContent = "Copied"; } catch (e) { const r = document.createRange(); r.selectNodeContents($("pre", b.parentElement)); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected"; } setTimeout(() => (b.textContent = "Copy"), 1600); }));
    run();
  }

  function boot() {
    pubs();
    window.Research = { symmetry: symmetry(), conservation: conservation(), similarity: similarity(), solitons: solitons(), test: { defect, MOVE, pair, burgers } };
    const h = $("#rFlow"); if (h && window.SymmetryFlow) SymmetryFlow.mount(h, { centre: [0.8, 0.45] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
