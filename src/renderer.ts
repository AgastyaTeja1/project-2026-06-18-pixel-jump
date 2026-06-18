import type { GameData, Platform, Enemy, Bullet, PowerUp } from "./types.js";
import {
  CANVAS_W,
  CANVAS_H,
  NEON_CYAN,
  NEON_PURPLE,
  NEON_PINK,
  NEON_GREEN,
  NEON_ORANGE,
  NEON_YELLOW,
  PLATFORM_COLORS,
  POWERUP_COLORS,
} from "./constants.js";
import { colorWithAlpha, formatScore } from "./utils.js";
import { getPowerUpScreenY } from "./powerup.js";

export function render(ctx: CanvasRenderingContext2D, game: GameData, time: number): void {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawBackground(ctx, game, time);

  if (game.state === "menu") {
    drawMenu(ctx, game, time);
    return;
  }

  const camY = game.cameraY;

  // Platforms
  for (const p of game.platforms) {
    drawPlatform(ctx, p, camY, time);
  }

  // Power-ups
  for (const pu of game.powerUps) {
    if (pu.collected) continue;
    drawPowerUp(ctx, pu, camY, time);
  }

  // Enemies
  for (const e of game.enemies) {
    drawEnemy(ctx, e, camY, time);
    for (const b of e.bullets) {
      drawBullet(ctx, b, camY);
    }
  }

  // Player
  if (game.state !== "dead" || game.deathAnimTimer < 30) {
    drawPlayer(ctx, game, camY, time);
  }

  // Particles
  for (const p of game.particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    const screenY = p.y - camY;
    ctx.fillRect(p.x - p.size / 2, screenY - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // HUD overlays (power-up indicators)
  drawPowerUpHUD(ctx, game, time);

  if (game.state === "dead") {
    drawGameOver(ctx, game, time);
  } else if (game.state === "paused") {
    drawPaused(ctx);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, game: GameData, time: number): void {
  // Deep space gradient
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, "#050510");
  grad.addColorStop(1, "#080820");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Stars
  for (const star of game.bgStars) {
    const screenY = ((star.y - game.cameraY * star.speed) % CANVAS_H + CANVAS_H) % CANVAS_H;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.02 + star.x));
    ctx.globalAlpha = star.brightness * twinkle;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(star.x, screenY, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  camY: number,
  time: number
): void {
  const screenY = p.y - camY;
  if (screenY > CANVAS_H + 20 || screenY < -30) return;

  ctx.globalAlpha = p.opacity;
  const color = PLATFORM_COLORS[p.type] ?? NEON_CYAN;

  // Glow
  const glowPulse = p.type === "spring" ? 0.5 + 0.5 * Math.sin(time * 0.15) : 0.3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10 * glowPulse;

  // Main bar
  ctx.fillStyle = colorWithAlpha(color, 0.15);
  ctx.fillRect(p.x, screenY, p.width, p.height);

  // Top edge bright line
  ctx.fillStyle = color;
  ctx.fillRect(p.x, screenY, p.width, 2);

  // Bottom dim
  ctx.fillStyle = colorWithAlpha(color, 0.5);
  ctx.fillRect(p.x, screenY + 2, p.width, p.height - 2);

  // Side caps
  ctx.fillStyle = color;
  ctx.fillRect(p.x, screenY, 3, p.height);
  ctx.fillRect(p.x + p.width - 3, screenY, 3, p.height);

  // Spring animation
  if (p.type === "spring" && p.springActive) {
    const bounceT = Math.min(p.springTimer / 20, 1);
    const stretchH = 20 * Math.sin(bounceT * Math.PI);
    ctx.fillStyle = NEON_YELLOW;
    ctx.fillRect(p.x + p.width / 2 - 4, screenY - stretchH, 8, stretchH + 2);
  }

  // Moving platform arrows
  if (p.type === "moving") {
    const arrowX = p.x + p.width / 2;
    ctx.fillStyle = color;
    if (p.vx > 0) {
      drawArrow(ctx, arrowX + 8, screenY + 6, 1);
    } else {
      drawArrow(ctx, arrowX - 8, screenY + 6, -1);
    }
  }

  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1
): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dir * 6, y - 3);
  ctx.lineTo(x + dir * 6, y + 3);
  ctx.closePath();
  ctx.fill();
}

function drawPowerUp(
  ctx: CanvasRenderingContext2D,
  pu: PowerUp,
  camY: number,
  time: number
): void {
  const screenY = getPowerUpScreenY(pu) - camY;
  if (screenY > CANVAS_H + 30 || screenY < -40) return;

  const color = POWERUP_COLORS[pu.type] ?? NEON_GREEN;
  const pulse = 0.6 + 0.4 * Math.sin(time * 0.1 + pu.bobOffset);

  ctx.shadowColor = color;
  ctx.shadowBlur = 12 * pulse;

  drawPowerUpIcon(ctx, pu.x, screenY, pu.type, color, pulse);

  ctx.shadowBlur = 0;
}

function drawPowerUpIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: string,
  color: string,
  _pulse: number
): void {
  const s = 26;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.2 + 0.3 * _pulse;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, s, s);
  ctx.globalAlpha = 1;

  ctx.strokeRect(x, y, s, s);

  ctx.fillStyle = color;
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const icon = { jetpack: "🚀", shield: "🛡", rocket: "⚡", spring_shoes: "🥾" }[type] ?? "★";
  ctx.fillText(icon, x + s / 2, y + s / 2);
  ctx.textAlign = "left";
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  camY: number,
  time: number
): void {
  const screenY = e.y - camY;
  if (screenY > CANVAS_H + 40 || screenY < -50) return;

  const pulse = 0.6 + 0.4 * Math.sin(time * 0.08 + e.phase);
  const color = e.type === "shooter" ? NEON_PINK : e.type === "drifter" ? NEON_PURPLE : NEON_ORANGE;

  ctx.shadowColor = color;
  ctx.shadowBlur = 15 * pulse;

  // Body
  ctx.fillStyle = colorWithAlpha(color, 0.2);
  ctx.fillRect(e.x, screenY, 30, 30);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(e.x, screenY, 30, 30);

  // Eyes
  const eyeY = screenY + 8;
  ctx.fillStyle = color;
  ctx.fillRect(e.x + 6, eyeY, 5, 5);
  ctx.fillRect(e.x + 19, eyeY, 5, 5);

  // Shooter has antenna
  if (e.type === "shooter") {
    ctx.beginPath();
    ctx.moveTo(e.x + 15, screenY);
    ctx.lineTo(e.x + 15, screenY - 8);
    ctx.strokeStyle = NEON_PINK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = NEON_PINK;
    ctx.beginPath();
    ctx.arc(e.x + 15, screenY - 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}

function drawBullet(ctx: CanvasRenderingContext2D, b: Bullet, camY: number): void {
  const screenY = b.y - camY;
  ctx.shadowColor = NEON_PINK;
  ctx.shadowBlur = 8;
  ctx.fillStyle = NEON_PINK;
  ctx.beginPath();
  ctx.arc(b.x, screenY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  game: GameData,
  camY: number,
  time: number
): void {
  const p = game.player;
  const screenY = p.y - camY;

  const pw = p.width;
  const ph = p.height * p.squishY;
  const extraH = (p.height - ph) / 2;

  const blink = p.invincibleTimer > 0 && Math.floor(time * 0.2) % 2 === 0;
  if (blink) {
    ctx.globalAlpha = 0.4;
  }

  // Shield aura
  if (p.shieldActive) {
    const shieldPulse = 0.5 + 0.5 * Math.sin(time * 0.15);
    ctx.shadowColor = NEON_CYAN;
    ctx.shadowBlur = 20 * shieldPulse;
    ctx.strokeStyle = colorWithAlpha(NEON_CYAN, 0.6 + 0.4 * shieldPulse);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x + pw / 2, screenY + p.height / 2 + extraH, pw * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Jetpack flames
  if (p.jetpackActive) {
    const flameH = 8 + Math.random() * 10;
    const flameGrad = ctx.createLinearGradient(
      p.x + pw / 2, screenY + ph + extraH,
      p.x + pw / 2, screenY + ph + extraH + flameH
    );
    flameGrad.addColorStop(0, "#ffee00");
    flameGrad.addColorStop(0.5, "#ff8c00");
    flameGrad.addColorStop(1, "transparent");
    ctx.fillStyle = flameGrad;
    ctx.fillRect(p.x + 4, screenY + ph + extraH, pw - 8, flameH);
  }

  // Rocket trail
  if (p.rocketActive) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = colorWithAlpha(NEON_ORANGE, 0.6 - i * 0.15);
      ctx.fillRect(p.x + 4 + i, screenY + ph + extraH + i * 8, pw - 8 - i * 2, 8);
    }
  }

  // Body
  const bodyColor = p.rocketActive ? NEON_PINK : p.jetpackActive ? NEON_ORANGE : NEON_CYAN;
  ctx.shadowColor = bodyColor;
  ctx.shadowBlur = 8;

  ctx.fillStyle = colorWithAlpha(bodyColor, 0.9);
  ctx.fillRect(p.x, screenY + extraH, pw, ph);

  // Face direction indicator
  const eyeX = p.facing === 1 ? p.x + pw - 9 : p.x + 4;
  ctx.fillStyle = "#000014";
  ctx.fillRect(eyeX, screenY + extraH + 6, 6, 6);

  // Visor glow
  ctx.fillStyle = bodyColor;
  ctx.fillRect(eyeX + 1, screenY + extraH + 7, 4, 4);

  // Spring shoes indicator
  if (p.springShoes) {
    ctx.fillStyle = NEON_YELLOW;
    ctx.fillRect(p.x, screenY + extraH + ph - 4, pw, 4);
  }

  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

function drawPowerUpHUD(ctx: CanvasRenderingContext2D, game: GameData, time: number): void {
  const p = game.player;
  let iconX = 8;
  const iconY = 8;

  const drawHudIcon = (label: string, color: string, progress: number) => {
    ctx.fillStyle = colorWithAlpha(color, 0.2);
    ctx.fillRect(iconX, iconY, 36, 36);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(iconX, iconY, 36, 36);

    // Progress bar
    ctx.fillStyle = color;
    ctx.fillRect(iconX, iconY + 34, 36 * progress, 3);

    ctx.fillStyle = color;
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, iconX + 18, iconY + 22);
    ctx.textAlign = "left";

    iconX += 42;
  };

  if (p.jetpackActive) {
    const prog = 1 - p.jetpackTimer / 180;
    const pulse = 0.7 + 0.3 * Math.sin(time * 0.2);
    ctx.globalAlpha = pulse;
    drawHudIcon("JET", NEON_ORANGE, prog);
    ctx.globalAlpha = 1;
  }
  if (p.shieldActive) {
    const prog = 1 - p.shieldTimer / 360;
    drawHudIcon("SHLD", NEON_CYAN, prog);
  }
  if (p.rocketActive) {
    const prog = 1 - p.rocketTimer / 120;
    drawHudIcon("RCKT", NEON_PINK, prog);
  }
  if (p.springShoes) {
    const prog = 1 - p.springTimer / 300;
    drawHudIcon("BOOT", NEON_YELLOW, prog);
  }
}

function drawMenu(ctx: CanvasRenderingContext2D, game: GameData, time: number): void {
  // Floating title text
  const titleY = 200 + Math.sin(time * 0.04) * 6;

  ctx.shadowColor = NEON_CYAN;
  ctx.shadowBlur = 30;
  ctx.fillStyle = NEON_CYAN;
  ctx.font = "bold 48px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("PIXEL", CANVAS_W / 2, titleY);

  ctx.shadowColor = NEON_PURPLE;
  ctx.fillStyle = NEON_PURPLE;
  ctx.fillText("JUMP", CANVAS_W / 2, titleY + 55);
  ctx.shadowBlur = 0;

  ctx.fillStyle = colorWithAlpha(NEON_PINK, 0.7 + 0.3 * Math.sin(time * 0.1));
  ctx.font = "14px 'Courier New', monospace";
  ctx.fillText("◈ PRESS ANY KEY / CLICK ◈", CANVAS_W / 2, titleY + 100);

  if (game.highScore > 0) {
    ctx.fillStyle = NEON_YELLOW;
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText(`BEST: ${formatScore(game.highScore)}`, CANVAS_W / 2, titleY + 130);
  }

  // Controls
  ctx.fillStyle = colorWithAlpha("#ffffff", 0.4);
  ctx.font = "11px 'Courier New', monospace";
  ctx.fillText("← → KEYS or A/D to move", CANVAS_W / 2, CANVAS_H - 60);
  ctx.fillText("Mobile: tilt or swipe", CANVAS_W / 2, CANVAS_H - 40);

  ctx.textAlign = "left";
  ctx.shadowBlur = 0;
}

function drawGameOver(ctx: CanvasRenderingContext2D, game: GameData, time: number): void {
  const t = Math.min(game.deathAnimTimer / 60, 1);

  ctx.fillStyle = colorWithAlpha("#000000", 0.7 * t);
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (t < 0.3) return;

  const fadeT = (t - 0.3) / 0.7;

  ctx.globalAlpha = fadeT;
  ctx.shadowColor = NEON_PINK;
  ctx.shadowBlur = 20;
  ctx.fillStyle = NEON_PINK;
  ctx.font = "bold 36px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", CANVAS_W / 2, 220);
  ctx.shadowBlur = 0;

  ctx.fillStyle = NEON_CYAN;
  ctx.font = "16px 'Courier New', monospace";
  ctx.fillText(`SCORE: ${formatScore(game.score)}`, CANVAS_W / 2, 270);

  ctx.fillStyle = NEON_YELLOW;
  ctx.font = "14px 'Courier New', monospace";
  ctx.fillText(`BEST: ${formatScore(game.highScore)}`, CANVAS_W / 2, 298);

  if (game.score >= game.highScore && game.score > 0) {
    const pulse = 0.8 + 0.2 * Math.sin(time * 0.15);
    ctx.fillStyle = colorWithAlpha(NEON_GREEN, pulse);
    ctx.fillText("✦ NEW HIGH SCORE! ✦", CANVAS_W / 2, 330);
  }

  ctx.fillStyle = colorWithAlpha("#ffffff", 0.6 + 0.4 * Math.sin(time * 0.1));
  ctx.font = "13px 'Courier New', monospace";
  ctx.fillText("CLICK or PRESS KEY to retry", CANVAS_W / 2, 380);

  ctx.textAlign = "left";
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function drawPaused(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.shadowColor = NEON_CYAN;
  ctx.shadowBlur = 20;
  ctx.fillStyle = NEON_CYAN;
  ctx.font = "bold 32px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("PAUSED", CANVAS_W / 2, CANVAS_H / 2);
  ctx.shadowBlur = 0;
  ctx.textAlign = "left";
}
