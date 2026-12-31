// High-resolution 1080x1350 greeting card PNG generator using HTML5 Canvas

const CARD_PALETTES = {
  gold: {
    bgTop: "#0a1128",
    bgMid: "#131c3d",
    bgBot: "#050712",
    accent: "#f5d076",
    accentSoft: "#fff3c4",
    glow: "rgba(245, 208, 118, 0.25)",
    text: "#ffffff",
    muted: "rgba(255, 248, 231, 0.78)",
  },
  neon: {
    bgTop: "#0d0424",
    bgMid: "#1e0c47",
    bgBot: "#060212",
    accent: "#22d3ee",
    accentSoft: "#f0abfc",
    glow: "rgba(232, 121, 249, 0.28)",
    text: "#ffffff",
    muted: "rgba(224, 242, 254, 0.82)",
  },
  rose: {
    bgTop: "#240a1e",
    bgMid: "#38122f",
    bgBot: "#0f040c",
    accent: "#fda4af",
    accentSoft: "#fde68a",
    glow: "rgba(253, 164, 175, 0.25)",
    text: "#ffffff",
    muted: "rgba(255, 228, 230, 0.84)",
  },
  emerald: {
    bgTop: "#05201e",
    bgMid: "#0a3635",
    bgBot: "#020c0c",
    accent: "#5eead4",
    accentSoft: "#bbf7d0",
    glow: "rgba(94, 234, 212, 0.25)",
    text: "#ffffff",
    muted: "rgba(209, 250, 229, 0.82)",
  },
};

function drawStarburst(ctx, cx, cy, outerR, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const rays = 18;
  for (let i = 0; i < rays; i++) {
    const angle = (Math.PI * 2 * i) / rays;
    const len = i % 2 === 0 ? outerR : outerR * 0.56;
    ctx.strokeStyle = color;
    ctx.lineWidth = i % 2 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 14, cy + Math.sin(angle) * 14);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderGreetingCardCanvas({
  to = "",
  from = "",
  message = "May 2027 bring you bold adventures, quiet peace, good health, and joyful moments!",
  themeKey = "gold",
  subtitle = "HAPPY NEW YEAR",
  year = "2027",
}) {
  const W = 1080;
  const H = 1350;
  const palette = CARD_PALETTES[themeKey] || CARD_PALETTES.gold;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Sky gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, palette.bgTop);
  bg.addColorStop(0.5, palette.bgMid);
  bg.addColorStop(1, palette.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft center ambient glow
  const centerGlow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 520);
  centerGlow.addColorStop(0, palette.glow);
  centerGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, W, H);

  // Decorative background stars
  for (let i = 0; i < 110; i++) {
    const sx = (Math.sin(i * 19.7) * 0.5 + 0.5) * W;
    const sy = (Math.cos(i * 43.1) * 0.5 + 0.5) * H;
    const sr = (i % 3) + 1;
    ctx.globalAlpha = 0.25 + (i % 5) * 0.14;
    ctx.fillStyle = i % 4 === 0 ? palette.accentSoft : "#ffffff";
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Decorative vector fireworks
  drawStarburst(ctx, 185, 220, 125, palette.accent, 0.52);
  drawStarburst(ctx, 905, 270, 145, palette.accentSoft, 0.46);
  drawStarburst(ctx, 220, 1110, 95, palette.accentSoft, 0.35);
  drawStarburst(ctx, 880, 1070, 115, palette.accent, 0.42);

  // Outer & inner luxury border frames
  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 42);
  ctx.stroke();

  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 76, 76, W - 152, H - 152, 32);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Text alignment
  ctx.textAlign = "center";

  // Top badge
  ctx.fillStyle = palette.accent;
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("✨ CELEBRATION EDITION ✨", W / 2, 220);

  // Decorative divider line
  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, 250);
  ctx.lineTo(W / 2 + 140, 250);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Recipient
  let cursorY = 335;
  if (to.trim()) {
    ctx.fillStyle = palette.accentSoft;
    ctx.font = '500 42px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Dear ${to.trim()},`, W / 2, cursorY);
    cursorY += 95;
  } else {
    cursorY += 40;
  }

  // Headline
  const headGrad = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
  headGrad.addColorStop(0, palette.accentSoft);
  headGrad.addColorStop(0.5, palette.accent);
  headGrad.addColorStop(1, palette.accentSoft);

  ctx.fillStyle = headGrad;
  ctx.font = '800 68px "Cinzel", Georgia, serif';
  ctx.fillText(subtitle.toUpperCase(), W / 2, cursorY);
  cursorY += 165;

  // Giant Year
  ctx.save();
  ctx.shadowColor = palette.accent;
  ctx.shadowBlur = 45;
  ctx.fillStyle = palette.text;
  ctx.font = '900 188px "Cinzel", Georgia, serif';
  ctx.fillText(year, W / 2, cursorY);
  ctx.restore();
  cursorY += 95;

  // Divider diamond
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(W / 2, cursorY - 12);
  ctx.lineTo(W / 2 + 12, cursorY);
  ctx.lineTo(W / 2, cursorY + 12);
  ctx.lineTo(W / 2 - 12, cursorY);
  ctx.closePath();
  ctx.fill();
  cursorY += 72;

  // Wrapped message
  ctx.fillStyle = palette.muted;
  ctx.font = '400 36px "Plus Jakarta Sans", system-ui, sans-serif';
  const lines = wrapText(ctx, message.trim(), W - 260).slice(0, 6);
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cursorY + idx * 54);
  });

  // Sender line
  if (from.trim()) {
    ctx.fillStyle = palette.accent;
    ctx.font = 'italic 500 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`- Warm wishes from ${from.trim()}`, W / 2, H - 195);
  }

  // Footer
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("🎆 New Year 2027 Interactive Experience 🥂", W / 2, H - 115);

  return canvas;
}

export function downloadGreetingCard(options) {
  const canvas = renderGreetingCardCanvas(options);
  const safeName = (options.to || "2027").replace(/[^a-z0-9-_]/gi, "_").toLowerCase();
  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.download = `happy-new-year-2027-${safeName}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}