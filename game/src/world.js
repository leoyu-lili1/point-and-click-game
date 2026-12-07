// Lantern Night Market — the game's rules as pure data and functions.
// No canvas, no DOM here: this file can be driven headlessly in Node, and
// the browser only renders whatever state it holds and calls clickAt().

import {
  BRIDGE_LANTERNS,
  HOTSPOTS,
  LINES,
  STREET_LANTERNS,
} from "./config.js";

export const STAGES = ["sparks", "light", "bridge"];

// A fresh game. Everything the player can change lives in this one object.
export function createWorld() {
  return {
    phase: "title", // title | play | won
    stage: "sparks", // sparks | light | bridge
    sparks: 0,
    found: { stall: false, child: false, bridge: false },
    selected: null, // null | 'umbrella' | 'painting'
    used: { umbrella: false, painting: false },
    lit: [], // lantern ids in the order the player lit them
    bridgeStep: 0, // how many bridge lanterns are correctly lit in a row
    bridgeDone: [false, false, false],
    dialogue: { who: "摊主", text: "灯笼灭了三盏，帮我找找火种。" },
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    hover: null, // hotspot id under the pointer, or null
  };
}

export function startGame(world, now) {
  world.phase = "play";
  world.stage = "sparks";
  world.startedAt = now;
  world.dialogue = { ...LINES.opening };
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.phase = "play";
  world.stage = "sparks";
  world.startedAt = Date.now();
  world.dialogue = { ...LINES.opening };
}

function countSparks(world) {
  world.sparks = (world.found.stall ? 1 : 0) + (world.found.child ? 1 : 0) + (world.found.bridge ? 1 : 0);
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function nearLantern(x, y, lantern) {
  const dx = x - lantern.x;
  const dy = y - lantern.y;
  return dx * dx + dy * dy <= (lantern.r + 14) * (lantern.r + 14);
}

// What the objective line should say right now.
export function objectiveText(world) {
  if (world.phase === "won") return "夜市重放光明！";
  if (world.stage === "sparks") return `找回火种 ${world.sparks}/3`;
  if (world.stage === "light") return `点亮灯笼 ${world.lit.length}/3`;
  return "解开石桥谜题";
}

// The lit order, as words, for the objective panel and the riddle hint.
export function litOrderText(world) {
  if (world.lit.length === 0) return "";
  const names = { red: "红", gold: "金", green: "青" };
  return `点亮顺序：${world.lit.map((id) => names[id]).join(" → ")}`;
}

// One click at canvas coordinates. Returns a list of sound cues for the
// caller to play ('click' | 'chime' | 'light' | 'wrong' | 'win').
export function clickAt(world, x, y, now) {
  const sounds = [];
  world.clicks += 1;

  // Title screen: the big start button.
  if (world.phase === "title") {
    if (x >= 490 && x <= 790 && y >= 560 && y <= 640) {
      startGame(world, now);
      sounds.push("click");
    }
    return sounds;
  }

  // Win screen: the play-again button.
  if (world.phase === "won") {
    if (x >= 490 && x <= 790 && y >= 580 && y <= 650) {
      resetWorld(world);
      sounds.push("click");
    }
    return sounds;
  }

  // Inventory strip: two slots at the bottom of the screen.
  if (y >= 726 && y <= 786) {
    if (x >= 470 && x <= 550) {
      if (!world.used.umbrella) {
        world.selected = world.selected === "umbrella" ? null : "umbrella";
        sounds.push("click");
      }
      return sounds;
    }
    if (x >= 570 && x <= 650) {
      if (!world.used.painting) {
        world.selected = world.selected === "painting" ? null : "painting";
        sounds.push("click");
      }
      return sounds;
    }
  }

  // The three street lanterns (only clickable while lighting them).
  if (world.stage === "light") {
    for (const lamp of STREET_LANTERNS) {
      if (nearLantern(x, y, lamp)) {
        if (!world.lit.includes(lamp.id)) {
          world.lit.push(lamp.id);
          world.dialogue = {
            who: "小满",
            text: `${lamp.label}亮了！（${world.lit.length}/3）`,
          };
          sounds.push("light");
          if (world.lit.length === 3) {
            world.stage = "bridge";
            world.dialogue = { ...LINES.bridgeRiddle };
          }
        }
        return sounds;
      }
    }
  } else if (world.stage === "sparks") {
    for (const lamp of STREET_LANTERNS) {
      if (nearLantern(x, y, lamp)) {
        world.dialogue = { ...LINES.lanternHint };
        sounds.push("click");
        return sounds;
      }
    }
  }

  // The stone bridge lanterns (only during the riddle).
  if (world.stage === "bridge") {
    for (let i = 0; i < BRIDGE_LANTERNS.length; i++) {
      const lamp = BRIDGE_LANTERNS[i];
      if (nearLantern(x, y, lamp)) {
        const wanted = world.lit[world.bridgeStep];
        if (lamp.id === wanted) {
          world.bridgeDone[i] = true;
          world.bridgeStep += 1;
          sounds.push("light");
          if (world.bridgeStep === 3) {
            world.phase = "won";
            world.wonAt = now;
            world.dialogue = { ...LINES.win };
            sounds.push("win");
          } else {
            world.dialogue = { ...LINES.bridgeRight };
          }
        } else {
          world.bridgeStep = 0;
          world.bridgeDone = [false, false, false];
          world.dialogue = { ...LINES.bridgeWrong };
          sounds.push("wrong");
        }
        return sounds;
      }
    }
  }

  // Hotspots.
  for (const spot of HOTSPOTS) {
    if (!inRect(x, y, spot)) continue;
    sounds.push("click");
    if (spot.id === "stall") return clickStall(world, sounds);
    if (spot.id === "sugar") return clickSugar(world, sounds);
    if (spot.id === "bridge") return clickBridge(world, sounds);
  }

  // Empty space: a hint for the current stage.
  if (world.stage === "sparks") world.dialogue = { ...LINES.hintSparks };
  else if (world.stage === "light") world.dialogue = { ...LINES.hintLight };
  else world.dialogue = { ...LINES.hintBridge };
  return sounds;
}

function clickStall(world, sounds) {
  if (world.stage !== "sparks") {
    world.dialogue = { ...LINES.allSparks };
    return sounds;
  }
  if (world.found.stall) {
    world.dialogue = { ...LINES.stallAgain };
    return sounds;
  }
  world.found.stall = true;
  countSparks(world);
  world.dialogue = { ...LINES.stallSpark };
  sounds.push("chime");
  if (world.sparks === 3) {
    world.stage = "light";
    world.dialogue = { ...LINES.allSparks };
  }
  return sounds;
}

function clickSugar(world, sounds) {
  if (world.stage !== "sparks") {
    world.dialogue = { ...LINES.allSparks };
    return sounds;
  }
  if (world.found.child) {
    world.dialogue = { ...LINES.childAfter };
    return sounds;
  }
  if (world.selected === "painting") {
    world.used.painting = true;
    world.selected = null;
    world.found.child = true;
    countSparks(world);
    world.dialogue = { ...LINES.childGive };
    sounds.push("chime");
    if (world.sparks === 3) {
      world.stage = "light";
      world.dialogue = { ...LINES.allSparks };
    }
    return sounds;
  }
  world.dialogue = { ...LINES.childWant };
  return sounds;
}

function clickBridge(world, sounds) {
  if (world.stage !== "sparks") {
    if (world.stage === "light") world.dialogue = { ...LINES.hintLight };
    else world.dialogue = { ...LINES.hintBridge };
    return sounds;
  }
  if (world.found.bridge) {
    world.dialogue = { ...LINES.bridgeAgain };
    return sounds;
  }
  if (world.selected === "umbrella") {
    world.used.umbrella = true;
    world.selected = null;
    world.found.bridge = true;
    countSparks(world);
    world.dialogue = { ...LINES.bridgeShield };
    sounds.push("chime");
    if (world.sparks === 3) {
      world.stage = "light";
      world.dialogue = { ...LINES.allSparks };
    }
    return sounds;
  }
  world.dialogue = { ...LINES.bridgeWind };
  return sounds;
}

// Which hotspot, if any, is under the pointer (for hover glow + cursor).
export function hotspotAt(world, x, y) {
  if (world.phase !== "play") return null;
  for (const spot of HOTSPOTS) {
    if (inRect(x, y, spot)) return spot.id;
  }
  return null;
}
