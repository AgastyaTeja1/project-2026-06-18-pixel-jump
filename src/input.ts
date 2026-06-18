import type { InputState } from "./types.js";

export function createInputState(): InputState {
  return { left: false, right: false, tiltX: 0, isMobile: false };
}

export function attachInputHandlers(
  canvas: HTMLCanvasElement,
  input: InputState,
  onStart: () => void
): () => void {
  const keydown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") input.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") input.right = true;
    if (e.key === " " || e.key === "Enter") onStart();
    e.preventDefault();
  };

  const keyup = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") input.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") input.right = false;
  };

  const deviceorientation = (e: DeviceOrientationEvent) => {
    if (e.gamma !== null) {
      input.tiltX = e.gamma / 45;
      input.isMobile = true;
    }
  };

  let touchStartX = 0;
  let activeTouchId: number | null = null;

  const touchstart = (e: TouchEvent) => {
    e.preventDefault();
    onStart();
    if (e.changedTouches.length > 0) {
      touchStartX = e.changedTouches[0].clientX;
      activeTouchId = e.changedTouches[0].identifier;
    }
  };

  const touchmove = (e: TouchEvent) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === activeTouchId) {
        const dx = t.clientX - touchStartX;
        input.left = dx < -15;
        input.right = dx > 15;
        break;
      }
    }
  };

  const touchend = (e: TouchEvent) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === activeTouchId) {
        input.left = false;
        input.right = false;
        activeTouchId = null;
        break;
      }
    }
  };

  const click = () => onStart();

  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("deviceorientation", deviceorientation);
  canvas.addEventListener("touchstart", touchstart, { passive: false });
  canvas.addEventListener("touchmove", touchmove, { passive: false });
  canvas.addEventListener("touchend", touchend, { passive: false });
  canvas.addEventListener("click", click);

  return () => {
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
    window.removeEventListener("deviceorientation", deviceorientation);
    canvas.removeEventListener("touchstart", touchstart);
    canvas.removeEventListener("touchmove", touchmove);
    canvas.removeEventListener("touchend", touchend);
    canvas.removeEventListener("click", click);
  };
}
