// Multi-shell physics firework engine (peony, willow, ring, heart, star)

const SHELL_SHAPES = ["peony", "willow", "ring", "heart", "star"];

export class FireworksEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.palette = options.palette || ["#fde68a", "#fbbf24", "#ffffff", "#fb923c"];
    this.shapeMode = options.shapeMode || "mixed";
    this.density = options.density ?? 1;
    this.onBurst = options.onBurst || null;
    this.onLaunch = options.onLaunch || null;

    this.cw = 0;
    this.ch = 0;
    this.rafId = null;
    this.running = false;
    this.lastAutoTime = 0;
    this.autoInterval = options.autoInterval || 1150;

    this.rockets = [];
    this.particles = [];
    this.shockwaves = [];
    this.sparks = [];

    this.handleResize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    window.addEventListener("resize", this.handleResize);
    this.lastAutoTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener("resize", this.handleResize);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cw = window.innerWidth;
    this.ch = window.innerHeight;
    this.canvas.width = this.cw * dpr;
    this.canvas.height = this.ch * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setPalette(palette) {
    if (Array.isArray(palette) && palette.length > 0) {
      this.palette = palette;
    }
  }

  setShapeMode(mode) {
    this.shapeMode = mode || "mixed";
  }

  setAutoInterval(ms) {
    this.autoInterval = Math.max(350, Number(ms) || 1150);
  }

  pickShape() {
    if (this.shapeMode !== "mixed" && SHELL_SHAPES.includes(this.shapeMode)) {
      return this.shapeMode;
    }
    const roll = Math.random();
    if (roll < 0.34) return "peony";
    if (roll < 0.56) return "willow";
    if (roll < 0.72) return "ring";
    if (roll < 0.86) return "heart";
    return "star";
  }

  pickColor(palette = this.palette) {
    return palette[Math.floor(Math.random() * palette.length)];
  }

  launch(targetX, targetY, forcedShape) {
    if (this.cw === 0 || this.ch === 0) return;

    const x =
      typeof targetX === "number"
        ? targetX
        : Math.random() * this.cw * 0.8 + this.cw * 0.1;
    const ty =
      typeof targetY === "number"
        ? Math.max(this.ch * 0.08, Math.min(targetY, this.ch * 0.68))
        : Math.random() * this.ch * 0.38 + this.ch * 0.1;

    const startX = x + (Math.random() - 0.5) * 90;
    const startY = this.ch + 12;
    const dx = x - startX;
    const dy = ty - startY;
    const frames = 44 + Math.random() * 14;
    const gravity = 0.11;

    const vx = dx / frames;
    const vy = (dy - 0.5 * gravity * frames * frames) / frames;

    const shellPalette = [...this.palette];
    const shape = forcedShape || this.pickShape();

    this.rockets.push({
      x: startX,
      y: startY,
      vx,
      vy,
      gravity,
      targetY: ty,
      color: this.pickColor(shellPalette),
      palette: shellPalette,
      shape,
      trail: [],
      age: 0,
      maxAge: Math.floor(frames),
    });

    if (this.onLaunch) this.onLaunch(shape);
  }

  launchVolley(count = 6, forcedShape) {
    const safeCount = Math.min(18, Math.max(1, count));
    for (let i = 0; i < safeCount; i++) {
      setTimeout(() => {
        if (!this.running) return;
        const spreadX =
          this.cw * (0.14 + (i / Math.max(1, safeCount - 1)) * 0.72) +
          (Math.random() - 0.5) * 50;
        this.launch(spreadX, this.ch * (0.16 + Math.random() * 0.28), forcedShape);
      }, i * 165);
    }
  }

  createParticle(x, y, vx, vy, color, opts = {}) {
    this.particles.push({
      x,
      y,
      vx,
      vy,
      color,
      size: opts.size ?? (Math.random() * 2.2 + 1.1),
      alpha: 1,
      decay: opts.decay ?? (Math.random() * 0.012 + 0.011),
      gravity: opts.gravity ?? 0.055,
      drag: opts.drag ?? 0.982,
      flicker: Boolean(opts.flicker),
      trail: [],
      maxTrail: opts.maxTrail ?? 5,
    });
  }

  explode(x, y, palette, shape) {
    const baseScale = Math.min(1.25, Math.max(0.75, this.cw / 1280));
    const primary = this.pickColor(palette);
    const secondary = this.pickColor(palette);

    // Expanding shockwave ring
    this.shockwaves.push({
      x,
      y,
      radius: 4,
      maxRadius: 72 * baseScale,
      alpha: 0.55,
      color: primary,
    });

    // Core flash spark
    this.sparks.push({
      x,
      y,
      radius: 26 * baseScale,
      alpha: 0.85,
      color: "#ffffff",
    });

    if (shape === "peony") {
      const count = Math.floor(64 * this.density);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = (Math.random() * 4.8 + 1.4) * baseScale;
        this.createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 3 === 0 ? secondary : this.pickColor(palette),
          { flicker: Math.random() > 0.55 }
        );
      }
    } else if (shape === "willow") {
      const count = Math.floor(58 * this.density);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = (Math.random() * 3.2 + 0.9) * baseScale;
        this.createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 2 === 0 ? "#fde68a" : primary,
          {
            gravity: 0.085,
            drag: 0.968,
            decay: Math.random() * 0.006 + 0.006,
            size: Math.random() * 1.9 + 0.9,
            maxTrail: 9,
            flicker: true,
          }
        );
      }
    } else if (shape === "ring") {
      const count = Math.floor(42 * this.density);
      const speed = 4.5 * baseScale;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        this.createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 2 === 0 ? primary : secondary,
          {
            gravity: 0.032,
            drag: 0.985,
            decay: 0.013,
            size: 2.3,
            maxTrail: 6,
          }
        );
      }
      // Small inner core burst
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16;
        const innerSpeed = 1.9 * baseScale;
        this.createParticle(
          x,
          y,
          Math.cos(angle) * innerSpeed,
          Math.sin(angle) * innerSpeed,
          "#ffffff",
          { gravity: 0.035, decay: 0.02, size: 1.5, maxTrail: 4 }
        );
      }
    } else if (shape === "heart") {
      const count = Math.floor(54 * this.density);
      const scale = 0.28 * baseScale;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy =
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t);
        this.createParticle(x, y, hx * scale, -hy * scale, i % 4 === 0 ? "#ffffff" : primary, {
          gravity: 0.026,
          drag: 0.975,
          decay: 0.011,
          size: 2.2,
          maxTrail: 6,
          flicker: true,
        });
      }
    } else if (shape === "star") {
      const points = 5;
      const samples = Math.floor(60 * this.density);
      const outer = 5.4 * baseScale;
      const inner = 2.3 * baseScale;
      for (let i = 0; i < samples; i++) {
        const frac = i / samples;
        const sector = frac * points * 2;
        const idx = Math.floor(sector);
        const local = sector - idx;

        const a0 = (Math.PI * idx) / points - Math.PI / 2;
        const a1 = (Math.PI * (idx + 1)) / points - Math.PI / 2;
        const r0 = idx % 2 === 0 ? outer : inner;
        const r1 = (idx + 1) % 2 === 0 ? outer : inner;

        const vx = Math.cos(a0) * r0 + (Math.cos(a1) * r1 - Math.cos(a0) * r0) * local;
        const vy = Math.sin(a0) * r0 + (Math.sin(a1) * r1 - Math.sin(a0) * r0) * local;

        this.createParticle(x, y, vx, vy, idx % 2 === 0 ? primary : "#ffffff", {
          gravity: 0.028,
          drag: 0.976,
          decay: 0.0115,
          size: 2.2,
          maxTrail: 5,
        });
      }
    }

    if (this.onBurst) {
      this.onBurst(shape === "willow" ? 1.15 : 0.95);
    }
  }

  updateRockets() {
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += r.gravity;
      r.age += 1;

      if (r.age >= r.maxAge || r.vy >= -0.35 || r.y <= r.targetY) {
        this.explode(r.x, r.y, r.palette, r.shape);
        this.rockets.splice(i, 1);
      }
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > p.maxTrail) p.trail.shift();

      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += (s.maxRadius - s.radius) * 0.14;
      s.alpha -= 0.028;
      if (s.alpha <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const f = this.sparks[i];
      f.radius *= 1.07;
      f.alpha -= 0.085;
      if (f.alpha <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(0, 0, this.cw, this.ch);

    ctx.globalCompositeOperation = "lighter";

    // Flash cores
    for (const f of this.sparks) {
      const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.radius);
      grad.addColorStop(0, `rgba(255,255,255,${f.alpha})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shockwave rings
    for (const s of this.shockwaves) {
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rockets
    for (const r of this.rockets) {
      if (r.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let t = 1; t < r.trail.length; t++) {
          ctx.lineTo(r.trail[t].x, r.trail[t].y);
        }
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      const flickerFactor = p.flicker && Math.random() > 0.72 ? 0.35 : 1;
      const alpha = Math.max(0, p.alpha * flickerFactor);

      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) {
          ctx.lineTo(p.trail[t].x, p.trail[t].y);
        }
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.85;
        ctx.globalAlpha = alpha * 0.45;
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  loop(ts) {
    if (!this.running) return;
    if (ts - this.lastAutoTime >= this.autoInterval) {
      this.lastAutoTime = ts;
      this.launch();
    }
    this.updateRockets();
    this.updateParticles();
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  }
}

export { SHELL_SHAPES };
export default FireworksEngine;