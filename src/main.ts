/// <reference types="vite/client" />
import { createGameData, update, handleAction } from "./game.js";
import { render } from "./renderer.js";
import { createInputState, attachInputHandlers } from "./input.js";
import { formatScore } from "./utils.js";

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

const hudScore = document.getElementById("hud-score")!;
const hudHeight = document.getElementById("hud-height")!;
const hudBest = document.getElementById("hud-best")!;

const game = createGameData();
const input = createInputState();
let time = 0;
let lastTime = 0;

const onStart = () => handleAction(game);
const detach = attachInputHandlers(canvas, input, onStart);

function updateHUD(): void {
  hudScore.textContent = formatScore(game.score);
  hudHeight.textContent = `${game.heightMeters}m`;
  hudBest.textContent = formatScore(game.highScore);
}

function loop(ts: number): void {
  const rawDt = Math.min((ts - lastTime) / 16.67, 3);
  lastTime = ts;
  time++;

  update(game, input, rawDt, time);
  render(ctx, game, time);
  updateHUD();

  requestAnimationFrame(loop);
}

// Handle mobile orientation permission (iOS 13+)
if (
  typeof DeviceOrientationEvent !== "undefined" &&
  typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })
    .requestPermission === "function"
) {
  canvas.addEventListener(
    "click",
    async () => {
      try {
        const perm = await (
          DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }
        ).requestPermission();
        if (perm !== "granted") return;
      } catch {
        // ignore
      }
    },
    { once: true }
  );
}

requestAnimationFrame((ts) => {
  lastTime = ts;
  requestAnimationFrame(loop);
});

// Cleanup on HMR
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    detach();
  });
}
