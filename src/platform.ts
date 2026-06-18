import type { Platform, PlatformType } from "./types.js";
import {
  CANVAS_W,
  PLATFORM_H,
  PLATFORM_MIN_W,
  PLATFORM_MAX_W,
  PLATFORM_GAP_MIN,
  PLATFORM_GAP_MAX,
} from "./constants.js";
import { rand, clamp } from "./utils.js";

let _idCounter = 0;

export function resetPlatformIdCounter(): void {
  _idCounter = 0;
}

function pickType(difficulty: number): PlatformType {
  const r = Math.random();
  if (difficulty < 1) return "normal";

  const moving = clamp(0.08 + difficulty * 0.03, 0, 0.25);
  const disappearing = clamp(0.04 + difficulty * 0.025, 0, 0.18);
  const spring = clamp(0.04 + difficulty * 0.01, 0, 0.12);
  const crumbling = clamp(0.02 + difficulty * 0.02, 0, 0.15);

  if (r < crumbling) return "crumbling";
  if (r < crumbling + spring) return "spring";
  if (r < crumbling + spring + disappearing) return "disappearing";
  if (r < crumbling + spring + disappearing + moving) return "moving";
  return "normal";
}

export function createPlatform(
  x: number,
  y: number,
  width: number,
  type: PlatformType,
  difficulty: number
): Platform {
  const maxX = CANVAS_W - width;
  const moveSpeed = type === "moving" ? rand(0.8, 1.8) * (Math.random() < 0.5 ? 1 : -1) : 0;
  return {
    id: _idCounter++,
    x: clamp(x, 0, maxX),
    y,
    width,
    height: PLATFORM_H,
    type,
    vx: moveSpeed * (0.5 + difficulty * 0.1),
    minX: 0,
    maxX,
    triggered: false,
    opacity: 1,
    crumbleTimer: 0,
    springActive: false,
    springTimer: 0,
  };
}

export function generateStartPlatforms(count: number): Platform[] {
  const platforms: Platform[] = [];
  _idCounter = 0;

  // Starting platform — wide, always normal
  platforms.push(
    createPlatform(CANVAS_W / 2 - 50, 520, 100, "normal", 0)
  );

  let lastY = 520;
  for (let i = 1; i < count; i++) {
    const width = rand(PLATFORM_MIN_W, PLATFORM_MAX_W);
    const x = rand(0, CANVAS_W - width);
    const gap = rand(PLATFORM_GAP_MIN, PLATFORM_GAP_MAX * 0.8);
    const y = lastY - gap;
    platforms.push(createPlatform(x, y, width, "normal", 0));
    lastY = y;
  }
  return platforms;
}

export function generateNextPlatform(
  topY: number,
  difficulty: number,
  idStart: number
): Platform {
  _idCounter = idStart;
  const width = rand(
    clamp(PLATFORM_MIN_W, 30, PLATFORM_MAX_W),
    clamp(PLATFORM_MAX_W - difficulty * 4, PLATFORM_MIN_W + 10, PLATFORM_MAX_W)
  );
  const x = rand(0, CANVAS_W - width);
  const gapMin = PLATFORM_GAP_MIN + difficulty * 2;
  const gapMax = PLATFORM_GAP_MAX + difficulty * 3;
  const gap = rand(clamp(gapMin, 50, 140), clamp(gapMax, 70, 180));
  const y = topY - gap;
  const type = pickType(difficulty);
  return createPlatform(x, y, width, type, difficulty);
}

export function updatePlatform(p: Platform, dt: number): void {
  if (p.type === "moving") {
    p.x += p.vx * dt;
    if (p.x <= p.minX || p.x + p.width >= p.maxX + p.width) {
      p.vx *= -1;
      p.x = clamp(p.x, p.minX, p.maxX);
    }
  }
  if (p.type === "disappearing" && p.triggered) {
    p.opacity = Math.max(0, p.opacity - 0.025 * dt);
  }
  if (p.type === "crumbling" && p.triggered) {
    p.crumbleTimer += dt;
    if (p.crumbleTimer > 30) {
      p.opacity = Math.max(0, p.opacity - 0.04 * dt);
    }
  }
  if (p.springActive) {
    p.springTimer += dt;
    if (p.springTimer > 20) p.springActive = false;
  }
}

export function isPlatformSolid(p: Platform): boolean {
  if (p.type === "disappearing") return p.opacity > 0.3;
  if (p.type === "crumbling") return p.opacity > 0.05;
  return true;
}

export function randomPlatformWidth(difficulty: number): number {
  const max = clamp(PLATFORM_MAX_W - difficulty * 4, PLATFORM_MIN_W + 10, PLATFORM_MAX_W);
  return rand(PLATFORM_MIN_W, max);
}

export function getTopPlatformY(platforms: Platform[]): number {
  return platforms.reduce((min, p) => Math.min(min, p.y), Infinity);
}

export { _idCounter };
