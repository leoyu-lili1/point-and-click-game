// Lantern Night Market — bootstrap: canvas, game loop, wiring.
// The world holds the rules, render.js paints it, input.js feeds it clicks.

import { VIEW_H, VIEW_W } from "./config.js";
import { createWorld } from "./world.js";
import { drawScene } from "./render.js";
import { bindInput } from "./input.js";
import { createSounds } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Crisp on high-density screens without changing the game's coordinates.
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = VIEW_W * dpr;
canvas.height = VIEW_H * dpr;
ctx.scale(dpr, dpr);

const world = createWorld();
const sounds = createSounds();
bindInput(canvas, world, sounds);

// A staged screenshot (?shot=start|play|end) sets the world before the
// first frame; plain play starts on the title screen.
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) applyShot(world, shot);

// Expose the world for play-testing and for the maker's screenshot runs.
window.__lanternWorld = world;

const started = performance.now();
function frame(now) {
  const t = now - started;
  drawScene(ctx, world, t, null);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
