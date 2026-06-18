import type { Enemy, EnemyType, Bullet, Particle } from "./types.js";
import { CANVAS_W, ENEMY_START_HEIGHT } from "./constants.js";
import { rand, randInt } from "./utils.js";
import { spawnEnemyDeathParticles } from "./particles.js";

let _enemyId = 0;

export function resetEnemyIdCounter(): void {
  _enemyId = 0;
}

function pickEnemyType(difficulty: number): EnemyType {
  if (difficulty < 3) return "floater";
  const r = Math.random();
  if (r < 0.4) return "floater";
  if (r < 0.7) return "drifter";
  return "shooter";
}

export function generateEnemy(topY: number, difficulty: number, idStart: number): Enemy {
  _enemyId = idStart;
  const type = pickEnemyType(difficulty);
  const x = rand(20, CANVAS_W - 50);
  const y = topY - rand(100, 300);
  return {
    id: _enemyId++,
    x,
    y,
    vx: (Math.random() < 0.5 ? 1 : -1) * rand(0.8, 2.2),
    vy: 0,
    type,
    health: type === "shooter" ? 2 : 1,
    shootTimer: rand(60, 120),
    bullets: [],
    amplitude: rand(20, 60),
    baseY: y,
    phase: rand(0, Math.PI * 2),
  };
}

export function updateEnemy(e: Enemy, dt: number, time: number): void {
  if (e.type === "floater") {
    e.x += e.vx * dt;
    e.y = e.baseY + Math.sin(time * 0.04 + e.phase) * e.amplitude * 0.3;
    if (e.x < 0 || e.x > CANVAS_W - 30) e.vx *= -1;
  } else if (e.type === "drifter") {
    e.x += e.vx * dt;
    e.y = e.baseY + Math.sin(time * 0.06 + e.phase) * e.amplitude;
    if (e.x < 0 || e.x > CANVAS_W - 30) e.vx *= -1;
  } else if (e.type === "shooter") {
    e.x += e.vx * dt;
    if (e.x < 0 || e.x > CANVAS_W - 30) e.vx *= -1;
    e.shootTimer -= dt;
    if (e.shootTimer <= 0) {
      e.bullets.push({
        x: e.x + 15,
        y: e.y + 15,
        vx: rand(-1.5, 1.5),
        vy: rand(1.5, 3),
      });
      e.shootTimer = rand(90, 150);
    }
  }
  e.bullets = e.bullets.filter((b) => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    return b.y < 9999 && b.y > -500;
  });
}

export function killEnemy(e: Enemy, particles: Particle[]): void {
  spawnEnemyDeathParticles(particles, e.x + 15, e.y + 15);
}

export function shouldSpawnEnemy(
  _topY: number,
  worldHeight: number,
  difficulty: number
): boolean {
  if (worldHeight < ENEMY_START_HEIGHT) return false;
  const chance = 0.003 + difficulty * 0.001;
  return Math.random() < chance;
}

export function getAllBullets(enemies: Enemy[]): Bullet[] {
  return enemies.flatMap((e) => e.bullets);
}

export { _enemyId };
export { randInt };
