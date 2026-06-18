import type { GameData, Platform } from "./types.js";
import {
  CANVAS_W,
  CANVAS_H,
  SCROLL_THRESHOLD,
  BASE_SCROLL_SPEED,
  SCORE_PER_METER,
  STORAGE_KEY,
  ENEMY_START_HEIGHT,
} from "./constants.js";
import { loadHighScore, saveHighScore, rand } from "./utils.js";
import { createPlayer, updatePlayer, applyPowerUp, checkPowerUpCollision, checkBulletCollision, checkEnemyCollision } from "./player.js";
import {
  generateStartPlatforms,
  generateNextPlatform,
  updatePlatform,
  getTopPlatformY,
  resetPlatformIdCounter,
} from "./platform.js";
import { maybeSpawnPowerUp, updatePowerUp } from "./powerup.js";
import {
  generateEnemy,
  updateEnemy,
  killEnemy,
  shouldSpawnEnemy,
  getAllBullets,
  resetEnemyIdCounter,
} from "./enemy.js";
import {
  updateParticles,
  spawnDeathParticles,
  spawnPowerUpParticles,
} from "./particles.js";
import { POWERUP_COLORS } from "./constants.js";

const INITIAL_PLATFORM_COUNT = 14;

function createBgStars(): GameData["bgStars"] {
  return Array.from({ length: 80 }, () => ({
    x: rand(0, CANVAS_W),
    y: rand(0, CANVAS_H * 3),
    size: rand(1, 2.5),
    brightness: rand(0.3, 1),
    speed: rand(0.05, 0.2),
  }));
}

export function createGameData(): GameData {
  resetPlatformIdCounter();
  resetEnemyIdCounter();
  const platforms = generateStartPlatforms(INITIAL_PLATFORM_COUNT);
  return {
    state: "menu",
    score: 0,
    highScore: loadHighScore(STORAGE_KEY),
    heightMeters: 0,
    cameraY: 0,
    scrollSpeed: BASE_SCROLL_SPEED,
    nextPlatformId: INITIAL_PLATFORM_COUNT + 10,
    nextPowerUpId: 1000,
    nextEnemyId: 2000,
    platforms,
    powerUps: [],
    enemies: [],
    particles: [],
    player: createPlayer(),
    deathAnimTimer: 0,
    menuAnimTimer: 0,
    bgStars: createBgStars(),
    difficulty: 0,
  };
}

export function startGame(game: GameData): void {
  resetPlatformIdCounter();
  resetEnemyIdCounter();
  game.state = "playing";
  game.score = 0;
  game.heightMeters = 0;
  game.cameraY = 0;
  game.scrollSpeed = BASE_SCROLL_SPEED;
  game.difficulty = 0;
  game.platforms = generateStartPlatforms(INITIAL_PLATFORM_COUNT);
  game.powerUps = [];
  game.enemies = [];
  game.particles = [];
  game.player = createPlayer();
  game.deathAnimTimer = 0;
  game.nextPlatformId = INITIAL_PLATFORM_COUNT + 10;
  game.nextPowerUpId = 1000;
  game.nextEnemyId = 2000;
}

export function update(game: GameData, input: { left: boolean; right: boolean; tiltX: number; isMobile: boolean }, dt: number, time: number): void {
  if (game.state === "menu") {
    game.menuAnimTimer += dt;
    return;
  }
  if (game.state === "dead") {
    game.deathAnimTimer += dt;
    updateParticles(game.particles);
    game.particles = updateParticles(game.particles);
    return;
  }
  if (game.state === "paused") return;

  // Difficulty ramp
  game.difficulty = Math.min(game.heightMeters / 500, 15);
  game.scrollSpeed = BASE_SCROLL_SPEED + game.difficulty * 0.05;

  // Player
  updatePlayer(game.player, input, game.platforms, game.particles, game.enemies, dt);

  // Camera follows player upward
  const targetCamY = game.player.y - SCROLL_THRESHOLD;
  if (targetCamY < game.cameraY) {
    const dy = game.cameraY - targetCamY;
    game.cameraY -= Math.min(dy, 8) * dt;
  }

  // Auto-scroll for challenge
  game.cameraY += game.scrollSpeed * dt * 0.3;

  // Track height
  const worldY = game.cameraY + SCROLL_THRESHOLD;
  game.heightMeters = Math.max(game.heightMeters, Math.floor(-worldY / 40));
  game.score = game.heightMeters * SCORE_PER_METER;

  // Generate new platforms
  while (getTopPlatformY(game.platforms) > game.cameraY - 200) {
    const topY = getTopPlatformY(game.platforms);
    const newPlat = generateNextPlatform(topY, game.difficulty, game.nextPlatformId);
    game.nextPlatformId++;
    game.platforms.push(newPlat);

    // Maybe spawn power-up above platform
    const pu = maybeSpawnPowerUp(newPlat.x, newPlat.y, newPlat.width, game.nextPowerUpId);
    if (pu) {
      game.nextPowerUpId++;
      game.powerUps.push(pu);
    }

    // Maybe spawn enemy
    if (game.heightMeters >= ENEMY_START_HEIGHT / 40) {
      if (shouldSpawnEnemy(newPlat.y, game.heightMeters * 40, game.difficulty)) {
        const enemy = generateEnemy(newPlat.y, game.difficulty, game.nextEnemyId);
        game.nextEnemyId++;
        game.enemies.push(enemy);
      }
    }
  }

  // Remove off-screen platforms
  game.platforms = game.platforms.filter(
    (p: Platform) => p.y - game.cameraY < CANVAS_H + 100
  );

  // Update platforms
  for (const p of game.platforms) {
    updatePlatform(p, dt);
  }

  // Remove fully transparent platforms
  game.platforms = game.platforms.filter(
    (p: Platform) => p.opacity > 0.01
  );

  // Update power-ups
  for (const pu of game.powerUps) {
    updatePowerUp(pu, time);
  }
  game.powerUps = game.powerUps.filter(
    (pu) => !pu.collected && pu.y - game.cameraY < CANVAS_H + 60
  );

  // Check power-up collection
  const collected = checkPowerUpCollision(game.player, game.powerUps);
  if (collected) {
    collected.collected = true;
    applyPowerUp(game.player, collected.type);
    spawnPowerUpParticles(
      game.particles,
      collected.x + 13,
      collected.y + 13,
      POWERUP_COLORS[collected.type] ?? "#ffffff"
    );
  }

  // Update enemies
  for (const e of game.enemies) {
    updateEnemy(e, dt, time);
  }
  game.enemies = game.enemies.filter(
    (e) => e.y - game.cameraY < CANVAS_H + 80 && e.y > game.cameraY - 300
  );

  // Check bullet collision
  const allBullets = getAllBullets(game.enemies);
  if (checkBulletCollision(game.player, allBullets)) {
    killPlayerIfNoShield(game);
    return;
  }

  // Check enemy body collision
  if (checkEnemyCollision(game.player, game.enemies)) {
    killPlayerIfNoShield(game);
    return;
  }

  // Kill enemy if player rockets through it
  if (game.player.rocketActive) {
    game.enemies = game.enemies.filter((e) => {
      const hit =
        game.player.x < e.x + 30 &&
        game.player.x + game.player.width > e.x &&
        game.player.y < e.y + 30 &&
        game.player.y + game.player.height > e.y;
      if (hit) {
        killEnemy(e, game.particles);
        game.score += 500;
      }
      return !hit;
    });
  }

  // Particles
  game.particles = updateParticles(game.particles);

  // Death by falling off bottom
  if (game.player.y > game.cameraY + CANVAS_H + 200) {
    triggerDeath(game);
  }
}

function killPlayerIfNoShield(game: GameData): void {
  if (game.player.shieldActive) {
    game.player.shieldActive = false;
    game.player.invincibleTimer = 120;
    return;
  }
  if (game.player.invincibleTimer > 0) return;
  triggerDeath(game);
}

function triggerDeath(game: GameData): void {
  game.state = "dead";
  game.deathAnimTimer = 0;
  spawnDeathParticles(
    game.particles,
    game.player.x + game.player.width / 2,
    game.player.y + game.player.height / 2
  );
  if (game.score > game.highScore) {
    game.highScore = game.score;
    saveHighScore(STORAGE_KEY, game.highScore);
  }
}

export function handleAction(game: GameData): void {
  if (game.state === "menu") {
    startGame(game);
  } else if (game.state === "dead" && game.deathAnimTimer > 40) {
    startGame(game);
  }
}
