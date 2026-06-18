import { describe, it, expect, beforeEach } from "vitest";
import { createGameData, startGame, update, handleAction } from "../src/game.js";
import type { GameData } from "../src/types.js";

const dummyInput = { left: false, right: false, tiltX: 0, isMobile: false };

describe("createGameData", () => {
  it("starts in menu state", () => {
    const game = createGameData();
    expect(game.state).toBe("menu");
  });

  it("has platforms on init", () => {
    const game = createGameData();
    expect(game.platforms.length).toBeGreaterThan(0);
  });

  it("score starts at 0", () => {
    const game = createGameData();
    expect(game.score).toBe(0);
  });

  it("has background stars", () => {
    const game = createGameData();
    expect(game.bgStars.length).toBeGreaterThan(0);
  });
});

describe("startGame", () => {
  it("sets state to playing", () => {
    const game = createGameData();
    startGame(game);
    expect(game.state).toBe("playing");
  });

  it("resets score to 0", () => {
    const game = createGameData();
    game.score = 9999;
    startGame(game);
    expect(game.score).toBe(0);
  });

  it("resets platforms", () => {
    const game = createGameData();
    startGame(game);
    expect(game.platforms.length).toBeGreaterThan(0);
  });
});

describe("handleAction", () => {
  it("transitions from menu to playing", () => {
    const game = createGameData();
    expect(game.state).toBe("menu");
    handleAction(game);
    expect(game.state).toBe("playing");
  });

  it("restarts from dead state after anim timer", () => {
    const game = createGameData();
    startGame(game);
    game.state = "dead";
    game.deathAnimTimer = 50;
    handleAction(game);
    expect(game.state).toBe("playing");
  });

  it("does not restart from dead state too early", () => {
    const game = createGameData();
    startGame(game);
    game.state = "dead";
    game.deathAnimTimer = 10;
    handleAction(game);
    expect(game.state).toBe("dead");
  });
});

describe("update", () => {
  let game: GameData;
  beforeEach(() => {
    game = createGameData();
    startGame(game);
  });

  it("does nothing when menu", () => {
    game.state = "menu";
    const prevTimer = game.menuAnimTimer;
    update(game, dummyInput, 1, 0);
    expect(game.menuAnimTimer).toBeGreaterThan(prevTimer);
  });

  it("does nothing when paused", () => {
    game.state = "paused";
    const prevScore = game.score;
    update(game, dummyInput, 1, 0);
    expect(game.score).toBe(prevScore);
  });

  it("running update increments deathAnimTimer in dead state", () => {
    game.state = "dead";
    update(game, dummyInput, 1, 0);
    expect(game.deathAnimTimer).toBeGreaterThan(0);
  });

  it("update generates new platforms as needed and does not throw", () => {
    // Just verify update runs without error and maintains at least some platforms
    for (let i = 0; i < 5; i++) {
      update(game, dummyInput, 1, i);
    }
    expect(game.platforms.length).toBeGreaterThan(0);
  });
});
