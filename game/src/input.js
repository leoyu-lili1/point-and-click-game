// Lantern Night Market — pointer and keyboard input, translated into
// canvas coordinates and handed to the world. Nothing here knows the rules.

import { clickAt, hotspotAt } from "./world.js";
import { VIEW_H, VIEW_W } from "./config.js";

// Turn a browser pointer event into canvas coordinates (the canvas is
// letterboxed to VIEW_W x VIEW_H by CSS, so scale by its on-screen box).
export function eventPoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * VIEW_W,
    y: ((event.clientY - box.top) / box.height) * VIEW_H,
  };
}

// Wire a canvas up to a world: hover tracking, clicks, and keys.
// Returns a small handle the caller uses for the hover state.
export function bindInput(canvas, world, sounds, onAction) {
  const hover = { x: -1, y: -1 };

  canvas.addEventListener("pointermove", (event) => {
    const p = eventPoint(canvas, event);
    hover.x = p.x;
    hover.y = p.y;
    world.hover = hotspotAt(world, p.x, p.y);
    canvas.style.cursor = world.hover ? "pointer" : "default";
  });

  canvas.addEventListener("pointerleave", () => {
    world.hover = null;
    canvas.style.cursor = "default";
  });

  canvas.addEventListener("pointerdown", (event) => {
    const p = eventPoint(canvas, event);
    const cues = clickAt(world, p.x, p.y, Date.now());
    for (const cue of cues) sounds.play(cue);
    if (onAction) onAction();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "1" && !world.used.umbrella) {
      world.selected = world.selected === "umbrella" ? null : "umbrella";
      sounds.play("click");
    } else if (event.key === "2" && !world.used.painting) {
      world.selected = world.selected === "painting" ? null : "painting";
      sounds.play("click");
    } else if ((event.key === " " || event.key === "Enter") && world.phase === "title") {
      const cues = clickAt(world, 640, 600, Date.now());
      for (const cue of cues) sounds.play(cue);
    } else if ((event.key === "r" || event.key === "R") && world.phase === "won") {
      const cues = clickAt(world, 640, 615, Date.now());
      for (const cue of cues) sounds.play(cue);
    }
  });

  return hover;
}
