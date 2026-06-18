import type { Particle } from "./types.js";
import { rand, randInt } from "./utils.js";

export function spawnJumpParticles(particles: Particle[], x: number, y: number): void {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: x + rand(-8, 8),
      y,
      vx: rand(-2.5, 2.5),
      vy: rand(-1.5, 0.5),
      life: rand(18, 30),
      maxLife: 30,
      color: i % 2 === 0 ? "#00f5ff" : "#b400ff",
      size: rand(2, 4),
      gravity: false,
    });
  }
}

export function spawnSpringParticles(particles: Particle[], x: number, y: number): void {
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * rand(2, 5),
      vy: Math.sin(angle) * rand(2, 5) - 3,
      life: rand(20, 35),
      maxLife: 35,
      color: "#ffee00",
      size: rand(2, 5),
      gravity: true,
    });
  }
}

export function spawnDeathParticles(particles: Particle[], x: number, y: number): void {
  const colors = ["#ff006e", "#ff8c00", "#ffee00", "#b400ff", "#00f5ff"];
  for (let i = 0; i < 30; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(2, 8);
    particles.push({
      x: x + rand(-10, 10),
      y: y + rand(-10, 10),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - rand(0, 3),
      life: rand(30, 60),
      maxLife: 60,
      color: colors[randInt(0, colors.length - 1)],
      size: rand(3, 7),
      gravity: true,
    });
  }
}

export function spawnPowerUpParticles(
  particles: Particle[],
  x: number,
  y: number,
  color: string
): void {
  for (let i = 0; i < 16; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(1.5, 4.5);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(25, 45),
      maxLife: 45,
      color,
      size: rand(2, 5),
      gravity: false,
    });
  }
}

export function spawnEnemyDeathParticles(particles: Particle[], x: number, y: number): void {
  const colors = ["#ff006e", "#ff4400", "#ffaa00"];
  for (let i = 0; i < 18; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(2, 6);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(20, 40),
      maxLife: 40,
      color: colors[randInt(0, 2)],
      size: rand(3, 6),
      gravity: true,
    });
  }
}

export function spawnPlatformCrumble(
  particles: Particle[],
  x: number,
  y: number,
  width: number
): void {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x: rand(x, x + width),
      y: y + 6,
      vx: rand(-2, 2),
      vy: rand(0, 3),
      life: rand(20, 35),
      maxLife: 35,
      color: "#ff006e",
      size: rand(2, 5),
      gravity: true,
    });
  }
}

export function updateParticles(particles: Particle[]): Particle[] {
  return particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.gravity) p.vy += 0.2;
    p.vx *= 0.97;
    p.life--;
    return p.life > 0;
  });
}
