/* ==========================================================================
   Symmetry flow field
   Particles drift along the orbits of a one-parameter Lie group acting on
   the plane. The base generator is a rotation combined with a slow dilation:

       X = (-y ∂x + x ∂y) + ε (x ∂x + y ∂y)

   so orbits are logarithmic spirals around a centre. Moving the mouse adds
   a second, local rotation generator weighted by a Gaussian, so the visitor
   bends the orbits around the pointer.

   Usage:  SymmetryFlow.mount(canvasElement, { centre: [0.72, 0.5] })
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mount(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const cfg = Object.assign(
      {
        centre: [0.72, 0.52],   // centre of the base generator, as fractions of the canvas
        epsilon: 0.09,          // dilation strength
        speed: 0.9,             // pixels per frame (normalised)
        fade: 0.075,            // trail fade per frame
        density: 1 / 650,       // particles per CSS pixel²
        maxParticles: 2400,
      },
      opts
    );

    let w = 0, h = 0, dpr = 1;
    let particles = [];
    let mouse = { x: -9999, y: -9999, active: 0, target: 0 };
    let raf = null;
    let running = false;

    const palette = [
      "rgba(243, 215, 145, A)",
      "rgba(227, 194, 122, A)",
      "rgba(201, 164, 92, A)",
      "rgba(244, 236, 219, A)",
    ];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#070a14";
      ctx.fillRect(0, 0, w, h);

      const n = Math.min(cfg.maxParticles, Math.round(w * h * cfg.density));
      particles = Array.from({ length: n }, () => spawn({}));
    }

    function spawn(p) {
      p.x = Math.random() * w;
      p.y = Math.random() * h;
      p.life = 0;
      p.maxLife = 120 + Math.random() * 360;
      const c = palette[(Math.random() * palette.length) | 0];
      p.alpha = 0.25 + Math.random() * 0.55;
      p.color = c;
      p.width = Math.random() < 0.08 ? 1.6 : 0.8;
      return p;
    }

    // The vector field: base generator + mouse-local rotation
    function field(x, y) {
      const cx = cfg.centre[0] * w;
      const cy = cfg.centre[1] * h;
      const s = Math.min(w, h) * 0.5;
      const X = (x - cx) / s;
      const Y = (y - cy) / s;

      // rotation + dilation
      let u = -Y + cfg.epsilon * X;
      let v = X + cfg.epsilon * Y;

      // gentle second centre to break perfect symmetry (opposite rotation)
      const X2 = (x - w * 0.12) / s;
      const Y2 = (y - h * 0.85) / s;
      const g2 = 0.55 * Math.exp(-(X2 * X2 + Y2 * Y2) * 1.4);
      u += g2 * Y2 * 1.6;
      v += -g2 * X2 * 1.6;

      // mouse: local rotation generator with Gaussian weight
      if (mouse.active > 0.01) {
        const mx = (x - mouse.x) / s;
        const my = (y - mouse.y) / s;
        const g = mouse.active * 2.4 * Math.exp(-(mx * mx + my * my) * 9);
        u += -my * g * 3;
        v += mx * g * 3;
      }

      const m = Math.hypot(u, v) || 1;
      return [u / m, v / m, m];
    }

    function step() {
      // fade trails
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(7, 10, 20, ${cfg.fade})`;
      ctx.fillRect(0, 0, w, h);

      mouse.active += (mouse.target - mouse.active) * 0.06;

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const [u, v, m] = field(p.x, p.y);
        const sp = cfg.speed * (0.6 + Math.min(m, 2) * 0.5);
        const nx = p.x + u * sp;
        const ny = p.y + v * sp;

        // fade in / out over the particle's life
        const t = p.life / p.maxLife;
        const a = p.alpha * Math.sin(Math.PI * Math.min(1, t));

        ctx.strokeStyle = p.color.replace("A", a.toFixed(3));
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        p.x = nx;
        p.y = ny;
        p.life++;
        if (p.life > p.maxLife || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) spawn(p);
      }
    }

    function loop() {
      step();
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    // Static rendering for reduced motion: pre-run the simulation, no animation
    function renderStatic() {
      for (let k = 0; k < 220; k++) step();
    }

    // Events
    const host = canvas.parentElement;
    host.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.target = 1;
    });
    host.addEventListener("pointerleave", () => { mouse.target = 0; });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduceMotion) renderStatic();
      }, 150);
    });

    // Pause when off-screen or tab hidden
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? start() : stop()));
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", () => {
      document.hidden ? stop() : start();
    });

    resize();
    if (reduceMotion) renderStatic();
    else start();
  }

  window.SymmetryFlow = { mount };
})();
