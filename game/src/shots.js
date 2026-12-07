// Lantern Night Market — staged scenes for the entry's screenshots.
// ?shot=start shows the title screen, ?shot=play a mid-game moment with the
// keeper's opening line, the three hotspots and both inventory items, and
// ?shot=end the win screen. Each scene is a real world state, rendered by
// the same code as live play — nothing here is a mock or a composite.

import { LINES } from "./config.js";
import { clickAt, createWorld, startGame } from "./world.js";

export function applyShot(world, name) {
  const now = Date.now();
  if (name === "play") {
    // Mid-game: one spark found, the keeper's line on screen, both items in
    // the inventory, the three hotspots labelled and waiting.
    startGame(world, now - 45000);
    clickAt(world, 210, 480, now - 40000); // find the stall spark
    world.dialogue = { ...LINES.opening };
    world.clicks = 6;
    return;
  }
  if (name === "end") {
    // A finished game: all three lanterns lit (gold, red, green, in that
    // order), the bridge riddle solved, the win screen up.
    startGame(world, now - 180000);
    world.found = { stall: true, child: true, bridge: true };
    world.sparks = 3;
    world.used = { umbrella: true, painting: true };
    world.stage = "light";
    world.lit = ["gold", "red", "green"];
    world.stage = "bridge";
    world.bridgeStep = 3;
    world.bridgeDone = [true, true, true];
    world.phase = "won";
    world.wonAt = now;
    world.startedAt = now - 172000;
    world.clicks = 21;
    world.dialogue = { ...LINES.win };
    return;
  }
  // Default: the title screen over the painted scene.
  const fresh = createWorld();
  Object.assign(world, fresh);
}
