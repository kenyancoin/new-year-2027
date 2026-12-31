import { useEffect, useRef } from "react";

export default function StarfieldBackground({ accentHex = "#fde68a" }) {
  const canvasRef = useRef(null);
  const accentRef = useRef(accentHex);

  useEffect(() => {
    accentRef.current = accentHex;
  }, [accentHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let rafId;
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.35;

    let stars = [];
    const meteors = [];
    let nextMeteor = performance.now() + 2600;

    const seedStars = () => {
      const count = Math.min(180, Math.max(80, Math.floor((width * height) / 11000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        baseAlpha: Math.random() * 0.65 + 0.2,
        speed: Math.random() * 0.002 + 0.0008,
        phase: Math.random() * Math.PI * 2,
        depth: Math.random() * 0.8 + 0.2,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };

    const onMove = (e) => {
      pointerX = e.clientX / Math.max(1, width);
      pointerY = e.clientY / Math.max(1, height);
    };

    const spawnMeteor = () => {
      const startX = Math.random() * width * 0.75 + width * 0.15;
      const startY = Math.random() * height * 0.32;
      const angle = Math.PI * 0.72 + (Math.random() - 0.5) * 0.18;
      const speed = 10 + Math.random() * 6;
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 95 + Math.random() * 65,
        alpha: 1,
      });
    };

    const drawMoon = (ox, oy) => {
      const mx = width * 0.84 + ox * 0.5;
      const my = height * 0.16 + oy * 0.5;
      const radius = Math.min(34, Math.max(20, width * 0.025));

      const halo = ctx.createRadialGradient(mx, my, radius * 0.4, mx, my, radius * 4.4);
      halo.addColorStop(0, "rgba(255, 248, 220, 0.26)");
      halo.addColorStop(0.5, "rgba(255, 248, 220, 0.06)");
      halo.addColorStop(1, "rgba(255, 248, 220, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, radius * 4.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = "#fff8e1";
      ctx.beginPath();
      ctx.arc(mx, my, radius, 0, Math.PI * 2);
      ctx.fill();

      // Soft crescent cutout using destination-out
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(mx + radius * 0.42, my - radius * 0.18, radius * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (ts) => {
      ctx.clearRect(0, 0, width, height);

      const offsetX = (pointerX - 0.5) * -22;
      const offsetY = (pointerY - 0.5) * -14;

      // Twinkling parallax stars
      for (const s of stars) {
        const pulse = Math.sin(ts * s.speed + s.phase) * 0.35 + 0.65;
        const px = (s.x + offsetX * s.depth + width) % width;
        const py = (s.y + offsetY * s.depth + height) % height;

        ctx.globalAlpha = s.baseAlpha * pulse;
        ctx.fillStyle = s.r > 1.5 ? accentRef.current : "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawMoon(offsetX, offsetY);

      // Periodic shooting meteors
      if (ts >= nextMeteor) {
        spawnMeteor();
        nextMeteor = ts + 4500 + Math.random() * 5500;
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const mag = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / mag) * m.len;
        const ty = m.y - (m.vy / mag) * m.len;

        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.018;

        if (m.alpha <= 0 || m.x < -200 || m.y > height + 200) {
          meteors.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}