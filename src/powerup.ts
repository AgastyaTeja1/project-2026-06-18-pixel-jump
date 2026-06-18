import type { PowerUp, PowerUpType } from "./types.js";
import { POWERUP_CHANCE } from "./constants.js";
import { rand } from "./utils.js";

let _puId = 0;

export function resetPowerUpIdCounter(): void {
  _puId = 0;
}

function pickPowerUpType(): PowerUpType {
  const r = Math.random();
  if (r < 0.3) return "spring_shoes";
  if (r < 0.55) return "shield";
  if (r < 0.75) return "jetpack";
  return "rocket";
}

export function maybeSpawnPowerUp(
  platformX: number,
  platformY: number,
  platformWidth: number,
  idStart: number
): PowerUp | null {
  if (Math.random() > POWERUP_CHANCE) return null;
  _puId = idStart;
  return {
    id: _puId++,
    x: platformX + platformWidth / 2 - 13,
    y: platformY - 32,
    type: pickPowerUpType(),
    collected: false,
    bobOffset: rand(0, Math.PI * 2),
  };
}

export function updatePowerUp(pu: PowerUp, time: number): void {
  pu.bobOffset = time * 0.05;
}

export function getPowerUpScreenY(pu: PowerUp): number {
  return pu.y + Math.sin(pu.bobOffset) * 4;
}

export { _puId };
