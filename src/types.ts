export interface Vec2 {
  x: number;
  y: number;
}

export type PlatformType = "normal" | "moving" | "disappearing" | "spring" | "crumbling";

export interface Platform {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  /** Moving platform direction/speed */
  vx: number;
  /** Moving platform bounds */
  minX: number;
  maxX: number;
  /** For disappearing / crumbling platforms */
  triggered: boolean;
  opacity: number;
  crumbleTimer: number;
  /** Spring bounce multiplier */
  springActive: boolean;
  springTimer: number;
}

export type PowerUpType = "jetpack" | "shield" | "rocket" | "spring_shoes";

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  type: PowerUpType;
  collected: boolean;
  bobOffset: number;
}

export type EnemyType = "floater" | "shooter" | "drifter";

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: EnemyType;
  health: number;
  shootTimer: number;
  bullets: Bullet[];
  amplitude: number;
  baseY: number;
  phase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: boolean;
}

export type GameState = "menu" | "playing" | "dead" | "paused";

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  onGround: boolean;
  facing: 1 | -1;
  animFrame: number;
  animTimer: number;
  shieldActive: boolean;
  shieldTimer: number;
  jetpackActive: boolean;
  jetpackTimer: number;
  jetpackFuel: number;
  rocketActive: boolean;
  rocketTimer: number;
  springShoes: boolean;
  springTimer: number;
  invincibleTimer: number;
  squishY: number;
  squishTimer: number;
}

export interface GameData {
  state: GameState;
  score: number;
  highScore: number;
  heightMeters: number;
  cameraY: number;
  scrollSpeed: number;
  nextPlatformId: number;
  nextPowerUpId: number;
  nextEnemyId: number;
  platforms: Platform[];
  powerUps: PowerUp[];
  enemies: Enemy[];
  particles: Particle[];
  player: PlayerState;
  deathAnimTimer: number;
  menuAnimTimer: number;
  bgStars: Array<{ x: number; y: number; size: number; brightness: number; speed: number }>;
  difficulty: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  tiltX: number;
  isMobile: boolean;
}
