import { describe, it, expect } from "vitest";
import { createPlayer, applyPowerUp } from "../src/player.js";
import { JETPACK_DURATION, SHIELD_DURATION, ROCKET_DURATION, SPRING_SHOES_DURATION } from "../src/constants.js";

describe("createPlayer", () => {
  it("creates player at canvas center-ish", () => {
    const p = createPlayer();
    expect(p.x).toBeGreaterThan(0);
    expect(p.width).toBeGreaterThan(0);
    expect(p.height).toBeGreaterThan(0);
  });

  it("player starts with no active power-ups", () => {
    const p = createPlayer();
    expect(p.jetpackActive).toBe(false);
    expect(p.shieldActive).toBe(false);
    expect(p.rocketActive).toBe(false);
    expect(p.springShoes).toBe(false);
  });

  it("player starts with vy = 0", () => {
    const p = createPlayer();
    expect(p.vy).toBe(0);
  });
});

describe("applyPowerUp", () => {
  it("activates jetpack", () => {
    const p = createPlayer();
    applyPowerUp(p, "jetpack");
    expect(p.jetpackActive).toBe(true);
    expect(p.jetpackTimer).toBe(0);
    expect(p.jetpackFuel).toBe(JETPACK_DURATION);
  });

  it("activates shield", () => {
    const p = createPlayer();
    applyPowerUp(p, "shield");
    expect(p.shieldActive).toBe(true);
    expect(p.shieldTimer).toBe(0);
    expect(p.invincibleTimer).toBe(SHIELD_DURATION);
  });

  it("activates rocket and sets upward velocity", () => {
    const p = createPlayer();
    applyPowerUp(p, "rocket");
    expect(p.rocketActive).toBe(true);
    expect(p.vy).toBeLessThan(0);
  });

  it("activates spring shoes", () => {
    const p = createPlayer();
    applyPowerUp(p, "spring_shoes");
    expect(p.springShoes).toBe(true);
    expect(p.springTimer).toBe(0);
  });

  it("ignores unknown power-up type gracefully", () => {
    const p = createPlayer();
    expect(() => applyPowerUp(p, "unknown")).not.toThrow();
    expect(p.jetpackActive).toBe(false);
    expect(p.shieldActive).toBe(false);
  });
});
