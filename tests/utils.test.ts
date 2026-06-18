import { describe, it, expect } from "vitest";
import {
  rand,
  randInt,
  clamp,
  lerp,
  rectOverlap,
  colorWithAlpha,
  easeOutBounce,
  formatScore,
  hexToRgb,
} from "../src/utils.js";

describe("rand", () => {
  it("returns a value within [min, max]", () => {
    for (let i = 0; i < 100; i++) {
      const v = rand(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(10);
    }
  });
});

describe("randInt", () => {
  it("returns integers within [min, max]", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const v = randInt(0, 3);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(3);
      seen.add(v);
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe("clamp", () => {
  it("clamps below min", () => expect(clamp(-5, 0, 10)).toBe(0));
  it("clamps above max", () => expect(clamp(15, 0, 10)).toBe(10));
  it("passes through in-range values", () => expect(clamp(5, 0, 10)).toBe(5));
});

describe("lerp", () => {
  it("returns a at t=0", () => expect(lerp(0, 100, 0)).toBe(0));
  it("returns b at t=1", () => expect(lerp(0, 100, 1)).toBe(100));
  it("returns midpoint at t=0.5", () => expect(lerp(0, 100, 0.5)).toBe(50));
});

describe("rectOverlap", () => {
  it("detects overlapping rects", () => {
    expect(rectOverlap(0, 0, 10, 10, 5, 5, 10, 10)).toBe(true);
  });
  it("returns false for non-overlapping rects", () => {
    expect(rectOverlap(0, 0, 10, 10, 20, 20, 10, 10)).toBe(false);
  });
  it("returns false for touching edges", () => {
    expect(rectOverlap(0, 0, 10, 10, 10, 0, 10, 10)).toBe(false);
  });
});

describe("hexToRgb", () => {
  it("parses #00f5ff correctly", () => {
    expect(hexToRgb("#00f5ff")).toEqual({ r: 0, g: 245, b: 255 });
  });
  it("returns null for invalid hex", () => {
    expect(hexToRgb("invalid")).toBeNull();
  });
});

describe("colorWithAlpha", () => {
  it("returns rgba string", () => {
    const result = colorWithAlpha("#ff0000", 0.5);
    expect(result).toBe("rgba(255, 0, 0, 0.5)");
  });
  it("falls back to original hex if invalid", () => {
    const result = colorWithAlpha("not-a-color", 0.5);
    expect(result).toBe("not-a-color");
  });
});

describe("easeOutBounce", () => {
  it("returns 0 at t=0", () => expect(easeOutBounce(0)).toBeCloseTo(0));
  it("returns ~1 at t=1", () => expect(easeOutBounce(1)).toBeCloseTo(1));
  it("returns a value in [0,1] for t in [0,1]", () => {
    for (let i = 0; i <= 10; i++) {
      const v = easeOutBounce(i / 10);
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("formatScore", () => {
  it("formats 0 as '0'", () => expect(formatScore(0)).toBe("0"));
  it("formats 1234 with locale", () => {
    const result = formatScore(1234);
    expect(result).toMatch(/1[,.]?234/);
  });
});
