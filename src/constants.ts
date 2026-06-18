export const CANVAS_W = 400;
export const CANVAS_H = 600;

export const GRAVITY = 0.45;
export const JUMP_VY = -13.5;
export const SPRING_JUMP_VY = -22;
export const PLAYER_SPEED = 5.5;
export const PLAYER_W = 28;
export const PLAYER_H = 32;

export const PLATFORM_H = 12;
export const PLATFORM_MIN_W = 50;
export const PLATFORM_MAX_W = 100;
export const PLATFORM_GAP_MIN = 60;
export const PLATFORM_GAP_MAX = 110;
export const INITIAL_PLATFORMS = 14;

export const SCROLL_THRESHOLD = CANVAS_H * 0.38;
export const BASE_SCROLL_SPEED = 0.7;

export const POWERUP_W = 26;
export const POWERUP_H = 26;
export const POWERUP_CHANCE = 0.12;

export const ENEMY_W = 30;
export const ENEMY_H = 30;
export const ENEMY_START_HEIGHT = 2000;

export const JETPACK_DURATION = 180;
export const SHIELD_DURATION = 360;
export const ROCKET_DURATION = 120;
export const SPRING_SHOES_DURATION = 300;

export const SCORE_PER_METER = 10;
export const MAX_FALL_SPEED = 15;

export const NEON_CYAN = "#00f5ff";
export const NEON_PURPLE = "#b400ff";
export const NEON_PINK = "#ff006e";
export const NEON_GREEN = "#00ff88";
export const NEON_ORANGE = "#ff8c00";
export const NEON_YELLOW = "#ffee00";
export const NEON_WHITE = "#ffffff";

export const PLATFORM_COLORS: Record<string, string> = {
  normal: "#00f5ff",
  moving: "#00ff88",
  disappearing: "#ff8c00",
  spring: "#ffee00",
  crumbling: "#ff006e",
};

export const POWERUP_COLORS: Record<string, string> = {
  jetpack: "#ff8c00",
  shield: "#00f5ff",
  rocket: "#ff006e",
  spring_shoes: "#ffee00",
};

export const STORAGE_KEY = "pixelJumpHighScore";
