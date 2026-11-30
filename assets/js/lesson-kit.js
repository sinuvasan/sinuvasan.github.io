/* ==========================================================================
   Lesson kit: shared behaviour + plotting helpers for every lesson page
   --------------------------------------------------------------------------
   • Site nav, table of contents with scroll-spy, mobile "On this page"
   • KaTeX rendering of \( … \) and \[ … \] in the page
   • Step-by-step reveal for worked examples and exercises  ([data-steps])
   • Plot helpers: views, axes, heatmaps, contour lines, arrows, dragging
   • Lazy widget start-up: widgets boot when scrolled into view
   ========================================================================== */

(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Canvas & views ---------------- */

  function setup(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  /** A world→pixel mapping. With equal=true the shorter axis range is widened
   *  so that one unit has the same length in x and y. */
  function view(w, h, xr, yr, opt = {}) {
    const pad = Object.assign({ l: 40, r: 16, t: 28, b: 30 }, opt.pad || {});
    let [x0, x1] = xr, [y0, y1] = yr;
    const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    if (opt.equal) {
      const sx = pw / (x1 - x0), sy = ph / (y1 - y0);
      if (sx > sy) { const c = (x0 + x1) / 2, half = pw / sy / 2; x0 = c - half; x1 = c + half; }
      else { const c = (y0 + y1) / 2, half = ph / sx / 2; y0 = c - half; y1 = c + half; }
    }
    return {
      x0, x1, y0, y1, l: pad.l, t: pad.t, w: pw, h: ph,
      X: (x) => pad.l + ((x - x0) / (x1 - x0)) * pw,
      Y: (y) => pad.t + ph - ((y - y0) / (y1 - y0)) * ph,
      ix: (px) => x0 + ((px - pad.l) / pw) * (x1 - x0),
      iy: (py) => y0 + ((pad.t + ph - py) / ph) * (y1 - y0),
      inside: (px, py) => px >= pad.l && px <= pad.l + pw && py >= pad.t && py <= pad.t + ph,
    };
  }

  function niceStep(range, target = 6) {
    const raw = range / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  function fmt(v, d = 2) {
    if (!isFinite(v)) return "—";
    if (Math.abs(v) < 1e-10) return "0";
    const s = Math.abs(v) >= 1000 || Math.abs(v) < 0.001 ? v.toExponential(2) : v.toFixed(d);
    return s.replace("-", "−");
  }

  function axes(ctx, v, opt = {}) {
    const sx = opt.stepX || niceStep(v.x1 - v.x0, Math.max(3, Math.min(8, v.w / 64)));
    const sy = opt.stepY || niceStep(v.y1 - v.y0, Math.max(3, Math.min(8, v.h / 44)));
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(227,194,122,0.07)";
    ctx.beginPath();
    for (let x = Math.ceil(v.x0 / sx) * sx; x <= v.x1 + 1e-9; x += sx) { ctx.moveTo(v.X(x), v.t); ctx.lineTo(v.X(x), v.t + v.h); }
    for (let y = Math.ceil(v.y0 / sy) * sy; y <= v.y1 + 1e-9; y += sy) { ctx.moveTo(v.l, v.Y(y)); ctx.lineTo(v.l + v.w, v.Y(y)); }
    ctx.stroke();

    ctx.strokeStyle = "rgba(227,194,122,0.28)";
    ctx.beginPath();
    if (v.y0 <= 0 && v.y1 >= 0) { ctx.moveTo(v.l, v.Y(0)); ctx.lineTo(v.l + v.w, v.Y(0)); }
    if (v.x0 <= 0 && v.x1 >= 0) { ctx.moveTo(v.X(0), v.t); ctx.lineTo(v.X(0), v.t + v.h); }
    ctx.stroke();

    ctx.fillStyle = "rgba(169,163,148,0.75)";
    ctx.font = "10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const piLab = (x) => {
      const k = Math.round(x / (Math.PI / 2));
      return ["0", "π/2", "π", "3π/2", "2π"][k] ?? `${k / 2}π`;
    };
    for (let x = Math.ceil(v.x0 / sx - 1e-9) * sx; x <= v.x1 + 1e-9; x += sx) ctx.fillText(opt.piX ? piLab(x) : fmt(x, sx < 1 ? 1 : 0), v.X(x), v.t + v.h + 8);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(v.y0 / sy) * sy; y <= v.y1 + 1e-9; y += sy) ctx.fillText(fmt(y, sy < 1 ? 1 : 0), v.l - 8, v.Y(y));

    if (opt.xLabel || opt.yLabel) {
      ctx.font = "italic 13px Fraunces, Georgia, serif";
      ctx.fillStyle = "rgba(231,225,211,0.8)";
      if (opt.xLabel) { ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(opt.xLabel, v.l + v.w - 4, v.Y(Math.max(v.y0, Math.min(0, v.y1))) - 4); }
      if (opt.yLabel) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(opt.yLabel, v.X(Math.max(v.x0, Math.min(0, v.x1))) + 6, v.t + 2); }
    }
    ctx.restore();
  }

  /* ---------------- Sampling, heatmap, contours ---------------- */

  function sample(f, v, n = 120) {
    const nx = n, ny = Math.max(8, Math.round((n * v.h) / v.w));
    const vals = new Float64Array((nx + 1) * (ny + 1));
    let min = Infinity, max = -Infinity;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = v.x0 + (i / nx) * (v.x1 - v.x0);
      const y = v.y0 + (j / ny) * (v.y1 - v.y0);
      let z = f(x, y);
      if (!isFinite(z)) z = NaN;
      vals[j * (nx + 1) + i] = z;
      if (z < min) min = z;
      if (z > max) max = z;
    }
    return { vals, nx, ny, min, max };
  }

  const STOPS = [[7, 10, 20], [20, 28, 52], [60, 56, 58], [143, 115, 64], [227, 194, 122], [246, 231, 196]];
  function cmap(t) {
    t = Math.max(0, Math.min(1, t)) * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(t)), u = t - i;
    const a = STOPS[i], b = STOPS[i + 1];
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  }

  function heat(ctx, v, g, opt = {}) {
    const { vals, nx, ny } = g;
    const lo = opt.min ?? g.min, hi = opt.max ?? g.max;
    const off = document.createElement("canvas");
    off.width = nx + 1; off.height = ny + 1;
    const octx = off.getContext("2d");
    const img = octx.createImageData(nx + 1, ny + 1);
    const alpha = opt.alpha ?? 0.85;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const z = vals[j * (nx + 1) + i];
      const k = ((ny - j) * (nx + 1) + i) * 4;
      if (isNaN(z)) { img.data[k + 3] = 0; continue; }
      const t = opt.transform ? opt.transform((z - lo) / (hi - lo || 1)) : (z - lo) / (hi - lo || 1);
      const c = cmap(t);
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255 * alpha;
    }
    octx.putImageData(img, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, v.l, v.t, v.w, v.h);
    ctx.restore();
  }

  function levels(g, n = 12) {
    const out = [];
    for (let k = 1; k < n; k++) out.push(g.min + ((g.max - g.min) * k) / n);
    return out;
  }

  /** Marching squares. style(level, index) → {color, width, dash} */
  function contours(ctx, v, g, lv, style) {
    const { vals, nx, ny } = g;
    const px = (i) => v.l + (i / nx) * v.w;
    const py = (j) => v.t + v.h - (j / ny) * v.h;
    lv.forEach((L, li) => {
      const st = style ? style(L, li) : {};
      ctx.save();
      ctx.strokeStyle = st.color || "rgba(227,194,122,0.5)";
      ctx.lineWidth = st.width || 1;
      if (st.dash) ctx.setLineDash(st.dash);
      ctx.beginPath();
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = vals[j * (nx + 1) + i], b = vals[j * (nx + 1) + i + 1];
        const c = vals[(j + 1) * (nx + 1) + i + 1], d = vals[(j + 1) * (nx + 1) + i];
        if (isNaN(a) || isNaN(b) || isNaN(c) || isNaN(d)) continue;
        const idx = (a > L ? 1 : 0) | (b > L ? 2 : 0) | (c > L ? 4 : 0) | (d > L ? 8 : 0);
        if (idx === 0 || idx === 15) continue;
        const lerp = (p, q) => (L - p) / (q - p);
        const e = {
          bot: () => [px(i + lerp(a, b)), py(j)],
          rig: () => [px(i + 1), py(j + lerp(b, c))],
          top: () => [px(i + lerp(d, c)), py(j + 1)],
          lef: () => [px(i), py(j + lerp(a, d))],
        };
        const seg = (p, q) => { const P = e[p](), Q = e[q](); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); };
        switch (idx) {
          case 1: case 14: seg("lef", "bot"); break;
          case 2: case 13: seg("bot", "rig"); break;
          case 3: case 12: seg("lef", "rig"); break;
          case 4: case 11: seg("rig", "top"); break;
          case 5: seg("lef", "top"); seg("bot", "rig"); break;
          case 6: case 9: seg("bot", "top"); break;
          case 7: case 8: seg("lef", "top"); break;
          case 10: seg("lef", "bot"); seg("rig", "top"); break;
        }
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  /* ---------------- Drawing primitives ---------------- */

  function arrow(ctx, x0, y0, x1, y1, color = "#f3d791", width = 2, head = 9) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const hd = Math.min(head, len * 0.5);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * hd * 0.7, y1 - Math.sin(a) * hd * 0.7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(a - 0.42), y1 - hd * Math.sin(a - 0.42));
    ctx.lineTo(x1 - hd * Math.cos(a + 0.42), y1 - hd * Math.sin(a + 0.42));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function dot(ctx, x, y, r = 5, fill = "#f3d791", ring = true) {
    ctx.save();
    if (ring) { ctx.fillStyle = "rgba(243,215,145,0.18)"; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = fill; ctx.strokeStyle = "#070a14"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function label(ctx, text, x, y, opt = {}) {
    ctx.save();
    ctx.font = opt.font || "12px Inter, sans-serif";
    ctx.textAlign = opt.align || "left";
    ctx.textBaseline = opt.base || "middle";
    if (opt.bg !== false) {
      const m = ctx.measureText(text);
      const w = m.width + 10, h = 20;
      const bx = opt.align === "center" ? x - w / 2 : opt.align === "right" ? x - w + 5 : x - 5;
      ctx.fillStyle = "rgba(7,10,20,0.82)";
      ctx.strokeStyle = "rgba(227,194,122,0.25)";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, y - h / 2, w, h, 6) : ctx.rect(bx, y - h / 2, w, h);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = opt.color || "#e7e1d3";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function curve(ctx, v, f, opt = {}) {
    ctx.save();
    ctx.strokeStyle = opt.color || "#f3d791";
    ctx.lineWidth = opt.width || 2;
    if (opt.dash) ctx.setLineDash(opt.dash);
    if (opt.glow) { ctx.shadowColor = "rgba(243,215,145,0.5)"; ctx.shadowBlur = 10; }
    ctx.beginPath();
    let pen = false;
    const a = opt.from ?? v.x0, b = opt.to ?? v.x1;
    const N = Math.max(60, Math.round(v.w));
    for (let k = 0; k <= N; k++) {
      const x = a + ((b - a) * k) / N;
      const y = f(x);
      if (!isFinite(y) || y < v.y0 - (v.y1 - v.y0) * 2 || y > v.y1 + (v.y1 - v.y0) * 2) { pen = false; continue; }
      pen ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y));
      pen = true;
    }
    ctx.stroke();
    ctx.restore();
  }

  function clipTo(ctx, v) {
    ctx.beginPath();
    ctx.rect(v.l, v.t, v.w, v.h);
    ctx.clip();
  }

  /* ---------------- Interaction ---------------- */

  /** Pointer dragging. handles() → [{x,y,r,id}] in px; onDrag(id, px, py, e). */
  function drag(canvas, handles, onDrag, onEnd) {
    let active = null;
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", (e) => {
      const [x, y] = pos(e);
      const hs = handles();
      let best = null, bd = Infinity;
      hs.forEach((h) => { const d = Math.hypot(h.x - x, h.y - y); if (d < (h.r || 22) && d < bd) { bd = d; best = h; } });
      if (!best) { const any = hs.find((h) => h.any); if (any) best = any; }
      if (!best) return;
      active = best.id;
      canvas.setPointerCapture(e.pointerId);
      onDrag(active, x, y, e);
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", (e) => {
      const [x, y] = pos(e);
      if (active !== null) { onDrag(active, x, y, e); return; }
      const near = handles().some((h) => Math.hypot(h.x - x, h.y - y) < (h.r || 22));
      canvas.style.cursor = near ? "grab" : "";
    });
    const end = () => { if (active !== null && onEnd) onEnd(active); active = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
  }

  /* ---------------- 3D camera ---------------- */

  /** Orthographic camera. yaw spins about the vertical axis, pitch tilts
   *  (0 = side view, π/2 = top view). Returns P(X,Y,Z) → [sx, sy, depth];
   *  larger depth is nearer the viewer (draw small depth first). */
  function camera(cx, cy, scale, yaw, pitch) {
    const ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return (X, Y, Z) => {
      const x1 = X * ca - Y * sa, y1 = X * sa + Y * ca;
      return [cx + x1 * scale, cy - (y1 * sp + Z * cp) * scale, -y1 * cp + Z * sp];
    };
  }

  /** Drag-to-rotate. state = {yaw, pitch, auto}; onChange() redraws. */
  function orbit(canvas, state, onChange) {
    let last = null;
    canvas.classList.add("grab");
    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      last = [e.clientX - r.left, e.clientY - r.top];
      state.auto = false;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!last) return;
      const r = canvas.getBoundingClientRect();
      const p = [e.clientX - r.left, e.clientY - r.top];
      state.yaw -= (p[0] - last[0]) * 0.01;
      state.pitch = Math.max(0.05, Math.min(1.52, state.pitch + (p[1] - last[1]) * 0.008));
      last = p;
      onChange();
    });
    const end = () => (last = null);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
  }

  /** Fill/stroke polygons sorted back-to-front. polys: [{pts:[[sx,sy,d],…], fill, stroke, width}] */
  function paint(ctx, polys) {
    polys.forEach((p) => (p.d = p.pts.reduce((a, q) => a + q[2], 0) / p.pts.length));
    polys.sort((a, b) => a.d - b.d);
    polys.forEach((p) => {
      ctx.beginPath();
      p.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.closePath();
      if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); }
      if (p.stroke) { ctx.strokeStyle = p.stroke; ctx.lineWidth = p.width || 0.6; ctx.stroke(); }
    });
  }

  /** Run fn every frame while el is on screen and state.auto is true. */
  function autoSpin(el, state, fn) {
    let raf = null, visible = false;
    const loop = () => {
      if (!state.auto || !visible || reduceMotion) { raf = null; return; }
      fn();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && state.auto && visible && !reduceMotion) raf = requestAnimationFrame(loop); };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(el);
    return kick;
  }

  function fillSlider(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", p + "%");
  }

  function segmented(container, onChange) {
    const btns = $$("button", container);
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      onChange(b.dataset.value, b);
    }));
  }

  /** Boot a widget only when it scrolls near the viewport; redraw on resize. */
  const widgets = [];
  const pending = [];
  /** Start every widget now (tests, printing), regardless of visibility. */
  function startAll() { pending.splice(0).forEach((f) => f()); }
  function widget(el, init) {
    if (!el) return;
    const start = () => {
      if (el.__started) return;
      el.__started = true;
      const api = init(el) || {};
      widgets.push(api);
    };
    pending.push(start);
    if (!("IntersectionObserver" in window)) return start();
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { start(); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
  }
  let rT;
  window.addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => widgets.forEach((w) => w.redraw && w.redraw()), 120);
  });

  /* ---------------- Page chrome ---------------- */

  function initNav() {
    const nav = $("#siteNav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const btn = $("#navToggle"), links = $("#navLinks");
    btn && btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("is-open", open);
    });
  }

  function initToc() {
    const sections = $$(".lesson[data-toc]");
    const list = $("#tocList"), sel = $("#tocSelect"), bar = $("#tocBar");
    if (!list) return;
    list.innerHTML = sections.map((s) => `<li><a href="#${s.id}"><span>${s.dataset.num || ""}</span>${s.dataset.toc}</a></li>`).join("");
    if (sel) {
      sel.innerHTML = `<option value="">On this page…</option>` + sections.map((s) => `<option value="${s.id}">${s.dataset.num ? s.dataset.num + "  " : ""}${s.dataset.toc}</option>`).join("");
      sel.addEventListener("change", () => { if (sel.value) document.getElementById(sel.value).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); });
    }
    const links = $$("a", list);
    const update = () => {
      const y = window.scrollY + window.innerHeight * 0.25;
      let idx = 0;
      sections.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
      links.forEach((a, i) => a.classList.toggle("is-active", i === idx));
      if (sel && sel.value !== sections[idx].id) sel.value = sections[idx].id;
      const first = sections[0].offsetTop, last = document.body.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = Math.max(0, Math.min(100, ((window.scrollY - first + 200) / (last - first + 200)) * 100)) + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initMath() {
    if (!window.renderMathInElement) return;
    renderMathInElement(document.body, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
      ignoredClasses: ["no-math"],
    });
  }

  function initSteps() {
    $$("[data-steps]").forEach((box, k) => {
      const steps = $$(":scope > .steps > li", box);
      if (!steps.length) return;
      const isEx = box.classList.contains("exercise");
      let shown = 0;
      const ctrl = document.createElement("div");
      ctrl.className = "step-ctrl";
      ctrl.innerHTML = `
        <button class="step-btn primary" data-next>${isEx ? "Show solution, step 1" : "Show step 1"}</button>
        <button class="step-btn" data-all>Show all</button>
        <button class="step-btn" data-reset hidden>Hide</button>
        <span class="step-count" aria-live="polite"></span>`;
      box.appendChild(ctrl);
      const next = $("[data-next]", ctrl), all = $("[data-all]", ctrl), reset = $("[data-reset]", ctrl), count = $(".step-count", ctrl);
      const render = () => {
        steps.forEach((li, i) => (li.hidden = i >= shown));
        next.disabled = shown >= steps.length;
        all.hidden = shown >= steps.length;
        reset.hidden = shown === 0;
        next.textContent = shown >= steps.length ? "All steps shown" : `${isEx && shown === 0 ? "Show solution, step" : "Show step"} ${shown + 1}`;
        count.textContent = `${shown} / ${steps.length}`;
      };
      next.addEventListener("click", () => { shown = Math.min(steps.length, shown + 1); render(); steps[shown - 1].scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" }); });
      all.addEventListener("click", () => { shown = steps.length; render(); });
      reset.addEventListener("click", () => { shown = 0; render(); });
      render();
    });
  }

  function initHero() {
    const c = $("#heroFlow");
    if (c && window.SymmetryFlow) SymmetryFlow.mount(c, { centre: [0.8, 0.45], density: 1 / 900 });
  }

  function boot() {
    initNav();
    initMath();
    initSteps();
    initToc();
    initHero();
    $$('input[type="range"]').forEach((i) => { fillSlider(i); i.addEventListener("input", () => fillSlider(i)); });
  }

  window.Kit = {
    $, $$, reduceMotion, setup, view, axes, sample, heat, levels, contours, cmap,
    arrow, dot, label, curve, clipTo, drag, fmt, niceStep, segmented, widget, fillSlider,
    camera, orbit, paint, autoSpin, startAll,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
