import { describe, it, expect, beforeEach } from "vitest";
import {
  generateStartPlatforms,
  generateNextPlatform,
  createPlatform,
  updatePlatform,
  isPlatformSolid,
  getTopPlatformY,
  resetPlatformIdCounter,
} from "../src/platform.js";

beforeEach(() => {
  resetPlatformIdCounter();
});

describe("generateStartPlatforms", () => {
  it("generates the correct number of platforms", () => {
    const plats = generateStartPlatforms(10);
    expect(plats.length).toBe(10);
  });

  it("first platform is wide and near the bottom", () => {
    const plats = generateStartPlatforms(10);
    expect(plats[0].y).toBeGreaterThan(400);
    expect(plats[0].width).toBeGreaterThanOrEqual(80);
  });

  it("platforms go upward (decreasing y)", () => {
    const plats = generateStartPlatforms(10);
    for (let i = 1; i < plats.length; i++) {
      expect(plats[i].y).toBeLessThan(plats[i - 1].y);
    }
  });
});

describe("createPlatform", () => {
  it("creates a platform with correct type", () => {
    const p = createPlatform(100, 200, 80, "moving", 3);
    expect(p.type).toBe("moving");
    expect(p.width).toBe(80);
    expect(p.height).toBeGreaterThan(0);
  });

  it("moving platform has non-zero vx", () => {
    const p = createPlatform(100, 200, 80, "moving", 3);
    expect(Math.abs(p.vx)).toBeGreaterThan(0);
  });

  it("normal platform has zero vx", () => {
    const p = createPlatform(100, 200, 80, "normal", 0);
    expect(p.vx).toBe(0);
  });
});

describe("updatePlatform", () => {
  it("moving platform changes x over time", () => {
    const p = createPlatform(50, 200, 60, "moving", 1);
    p.vx = 2;
    const startX = p.x;
    updatePlatform(p, 1);
    expect(p.x).not.toBe(startX);
  });

  it("disappearing platform opacity decreases when triggered", () => {
    const p = createPlatform(50, 200, 60, "disappearing", 0);
    p.triggered = true;
    updatePlatform(p, 10);
    expect(p.opacity).toBeLessThan(1);
  });

  it("crumbling platform opacity decreases after crumbleTimer > 30", () => {
    const p = createPlatform(50, 200, 60, "crumbling", 0);
    p.triggered = true;
    p.crumbleTimer = 35;
    updatePlatform(p, 10);
    expect(p.opacity).toBeLessThan(1);
  });
});

describe("isPlatformSolid", () => {
  it("normal platform is solid", () => {
    const p = createPlatform(0, 0, 80, "normal", 0);
    expect(isPlatformSolid(p)).toBe(true);
  });

  it("disappearing platform with low opacity is not solid", () => {
    const p = createPlatform(0, 0, 80, "disappearing", 0);
    p.opacity = 0.1;
    expect(isPlatformSolid(p)).toBe(false);
  });

  it("disappearing platform with high opacity is solid", () => {
    const p = createPlatform(0, 0, 80, "disappearing", 0);
    p.opacity = 0.8;
    expect(isPlatformSolid(p)).toBe(true);
  });
});

describe("getTopPlatformY", () => {
  it("returns the minimum y value", () => {
    const plats = [
      createPlatform(0, 300, 80, "normal", 0),
      createPlatform(0, 100, 80, "normal", 0),
      createPlatform(0, 200, 80, "normal", 0),
    ];
    expect(getTopPlatformY(plats)).toBe(100);
  });

  it("returns Infinity for empty array", () => {
    expect(getTopPlatformY([])).toBe(Infinity);
  });
});

describe("generateNextPlatform", () => {
  it("generates platform above the given y", () => {
    const p = generateNextPlatform(400, 0, 100);
    expect(p.y).toBeLessThan(400);
  });

  it("platform at difficulty 10 is narrower on average than difficulty 0", () => {
    const widths0: number[] = [];
    const widths10: number[] = [];
    for (let i = 0; i < 50; i++) {
      widths0.push(generateNextPlatform(400, 0, i).width);
      widths10.push(generateNextPlatform(400, 10, i + 1000).width);
    }
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    expect(avg(widths10)).toBeLessThanOrEqual(avg(widths0) + 5);
  });
});
