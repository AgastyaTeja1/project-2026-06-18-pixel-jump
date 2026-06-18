import type { PlayerState, Platform, PowerUp, Enemy, Particle, Bullet } from "./types.js";
import type { InputState } from "./types.js";
import {
  CANVAS_W,
  GRAVITY,
  JUMP_VY,
  SPRING_JUMP_VY,
  PLAYER_SPEED,
  PLAYER_W,
  PLAYER_H,
  MAX_FALL_SPEED,
  JETPACK_DURATION,
  SHIELD_DURATION,
  ROCKET_DURATION,
  SPRING_SHOES_DURATION,
} from "./constants.js";
import { clamp, rectOverlap } from "./utils.js";
import { isPlatformSolid } from "./platform.js";
import {
  spawnJumpParticles,
  spawnSpringParticles,
  spawnPlatformCrumble,
} from "./particles.js";

export function createPlayer(): PlayerState {
  return {
    x: CANVAS_W / 2 - PLAYER_W / 2,
    y: 480,
    vx: 0,
    vy: 0,
    width: PLAYER_W,
    height: PLAYER_H,
    onGround: false,
    facing: 1,
    animFrame: 0,
    animTimer: 0,
    shieldActive: false,
    shieldTimer: 0,
    jetpackActive: false,
    jetpackTimer: 0,
    jetpackFuel: 0,
    rocketActive: false,
    rocketTimer: 0,
    springShoes: false,
    springTimer: 0,
    invincibleTimer: 0,
    squishY: 1,
    squishTimer: 0,
  };
}

export function updatePlayer(
  player: PlayerState,
  input: InputState,
  platforms: Platform[],
  particles: Particle[],
  _enemies: Enemy[],
  dt: number
): boolean {
  let jumpedThisFrame = false;

  // Horizontal movement
  let moveX = 0;
  if (input.left) moveX -= 1;
  if (input.right) moveX += 1;
  if (input.isMobile && Math.abs(input.tiltX) > 0.1) {
    moveX = clamp(input.tiltX * 1.5, -1, 1);
  }

  if (moveX !== 0) {
    player.facing = moveX > 0 ? 1 : -1;
  }
  player.vx = moveX * PLAYER_SPEED;

  // Power-up physics overrides
  if (player.jetpackActive) {
    player.vy = clamp(player.vy - 0.9 * dt, -12, MAX_FALL_SPEED);
    player.jetpackTimer += dt;
    if (player.jetpackTimer >= JETPACK_DURATION) {
      player.jetpackActive = false;
      player.jetpackFuel = 0;
    }
  } else if (player.rocketActive) {
    player.vy = -16;
    player.rocketTimer += dt;
    if (player.rocketTimer >= ROCKET_DURATION) {
      player.rocketActive = false;
    }
  } else {
    player.vy = clamp(player.vy + GRAVITY * dt, -30, MAX_FALL_SPEED);
  }

  // Move
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Wrap around screen edges
  if (player.x + player.width < 0) player.x = CANVAS_W;
  if (player.x > CANVAS_W) player.x = -player.width;

  // Platform collisions (only when falling)
  if (player.vy > 0) {
    for (const p of platforms) {
      if (!isPlatformSolid(p)) continue;
      const prevBottom = player.y + player.height - player.vy * dt;
      const currBottom = player.y + player.height;
      const landOnTop =
        prevBottom <= p.y + 2 &&
        currBottom >= p.y &&
        player.x + player.width > p.x + 4 &&
        player.x < p.x + p.width - 4;

      if (landOnTop) {
        player.y = p.y - player.height;
        player.onGround = true;
        jumpedThisFrame = true;

        if (p.type === "spring" || player.springShoes) {
          player.vy = SPRING_JUMP_VY;
          p.springActive = true;
          p.springTimer = 0;
          spawnSpringParticles(particles, player.x + player.width / 2, player.y + player.height);
        } else {
          player.vy = JUMP_VY;
          spawnJumpParticles(particles, player.x + player.width / 2, player.y + player.height);
        }

        // Squish effect
        player.squishY = 0.6;
        player.squishTimer = 0;

        if (p.type === "disappearing" && !p.triggered) p.triggered = true;
        if (p.type === "crumbling" && !p.triggered) {
          p.triggered = true;
          spawnPlatformCrumble(particles, p.x, p.y, p.width);
        }
        break;
      }
    }
  }

  // Squish animation
  if (player.squishTimer < 15) {
    player.squishTimer += dt;
    const t = player.squishTimer / 15;
    player.squishY = 0.6 + 0.4 * t;
  } else {
    player.squishY = 1;
  }

  // Power-up timers
  if (player.shieldActive) {
    player.shieldTimer += dt;
    if (player.shieldTimer >= SHIELD_DURATION) player.shieldActive = false;
  }
  if (player.springShoes) {
    player.springTimer += dt;
    if (player.springTimer >= SPRING_SHOES_DURATION) player.springShoes = false;
  }
  if (player.invincibleTimer > 0) player.invincibleTimer -= dt;

  // Anim
  player.animTimer += dt;
  if (player.animTimer >= 8) {
    player.animFrame = (player.animFrame + 1) % 4;
    player.animTimer = 0;
  }

  return jumpedThisFrame;
}

export function applyPowerUp(player: PlayerState, type: string): void {
  switch (type) {
    case "jetpack":
      player.jetpackActive = true;
      player.jetpackTimer = 0;
      player.jetpackFuel = JETPACK_DURATION;
      break;
    case "shield":
      player.shieldActive = true;
      player.shieldTimer = 0;
      player.invincibleTimer = SHIELD_DURATION;
      break;
    case "rocket":
      player.rocketActive = true;
      player.rocketTimer = 0;
      player.vy = -16;
      break;
    case "spring_shoes":
      player.springShoes = true;
      player.springTimer = 0;
      break;
  }
}

export function checkBulletCollision(
  player: PlayerState,
  bullets: Bullet[]
): boolean {
  if (player.invincibleTimer > 0) return false;
  for (const b of bullets) {
    if (
      rectOverlap(
        player.x + 4, player.y + 4, player.width - 8, player.height - 8,
        b.x - 4, b.y - 4, 8, 8
      )
    ) {
      return true;
    }
  }
  return false;
}

export function checkEnemyCollision(player: PlayerState, enemies: Enemy[]): boolean {
  if (player.invincibleTimer > 0) return false;
  for (const e of enemies) {
    if (
      rectOverlap(
        player.x + 4, player.y + 4, player.width - 8, player.height - 8,
        e.x, e.y, 30, 30
      )
    ) {
      return true;
    }
  }
  return false;
}

export function checkPowerUpCollision(
  player: PlayerState,
  powerUps: PowerUp[]
): PowerUp | null {
  for (const pu of powerUps) {
    if (pu.collected) continue;
    if (
      rectOverlap(player.x, player.y, player.width, player.height, pu.x, pu.y, 26, 26)
    ) {
      return pu;
    }
  }
  return null;
}
