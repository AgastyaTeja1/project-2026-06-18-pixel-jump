import { describe, it, expect } from "vitest";
import type { Particle } from "../src/types.js";
import {
  spawnJumpParticles,
  spawnDeathParticles,
  spawnSpringParticles,
  spawnPowerUpParticles,
  updateParticles,
} from "../src/particles.js";

describe("spawnJumpParticles", () => {
  it("adds particles to the array", () => {
    const particles: Particle[] = [];
    spawnJumpParticles(particles, 100, 200);
    expect(particles.length).toBeGreaterThan(0);
  });

  it("particles have positive max life", () => {
    const particles: Particle[] = [];
    spawnJumpParticles(particles, 100, 200);
    particles.forEach((p) => expect(p.maxLife).toBeGreaterThan(0));
  });
});

describe("spawnDeathParticles", () => {
  it("spawns many particles", () => {
    const particles: Particle[] = [];
    spawnDeathParticles(particles, 200, 300);
    expect(particles.length).toBeGreaterThanOrEqual(20);
  });
});

describe("spawnSpringParticles", () => {
  it("spawns particles at the given position", () => {
    const particles: Particle[] = [];
    spawnSpringParticles(particles, 150, 250);
    expect(particles.length).toBeGreaterThan(0);
    particles.forEach((p) => {
      expect(typeof p.x).toBe("number");
      expect(typeof p.y).toBe("number");
    });
  });
});

describe("spawnPowerUpParticles", () => {
  it("uses the provided color", () => {
    const particles: Particle[] = [];
    spawnPowerUpParticles(particles, 100, 200, "#ff006e");
    expect(particles.every((p) => p.color === "#ff006e")).toBe(true);
  });
});

describe("updateParticles", () => {
  it("reduces life of particles", () => {
    const particles: Particle[] = [
      { x: 100, y: 200, vx: 1, vy: 0, life: 10, maxLife: 10, color: "#fff", size: 3, gravity: false },
    ];
    const updated = updateParticles(particles);
    expect(updated[0].life).toBe(9);
  });

  it("removes dead particles (life <= 0)", () => {
    const particles: Particle[] = [
      { x: 0, y: 0, vx: 0, vy: 0, life: 1, maxLife: 1, color: "#fff", size: 2, gravity: false },
    ];
    const result = updateParticles(particles);
    expect(result.length).toBe(0);
  });

  it("applies gravity when flag is set", () => {
    const particles: Particle[] = [
      { x: 0, y: 0, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#fff", size: 2, gravity: true },
    ];
    updateParticles(particles);
    expect(particles[0].vy).toBeGreaterThan(0);
  });

  it("does not apply gravity when flag is false", () => {
    const particles: Particle[] = [
      { x: 0, y: 0, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#fff", size: 2, gravity: false },
    ];
    updateParticles(particles);
    expect(particles[0].vy).toBe(0);
  });
});
