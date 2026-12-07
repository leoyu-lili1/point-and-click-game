// Lantern Night Market — everything the player sees, painted on one canvas.
// The scene is drawn from the world state only, so a staged screenshot is the
// same code path as live play. All art is code-drawn; nothing is loaded.

import {
  BRIDGE_LANTERNS,
  HOTSPOTS,
  LANTERN_LABEL,
  PALETTE,
  STREET_LANTERNS,
  VIEW_H,
  VIEW_W,
} from "./config.js";
import { litOrderText, objectiveText } from "./world.js";

// Deterministic star/firefly positions: fixed seeds, so screenshots are stable.
function seededSpots(n, seed, w, h) {
  const spots = [];
  let s = seed;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < n; i++) spots.push({ x: next() * w, y: next() * h, r: 0.8 + next() * 1.8, p: next() * 6.28 });
  return spots;
}
const STARS = seededSpots(70, 12345, VIEW_W, 300);
const FLIES = seededSpots(14, 777, VIEW_W, 420);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lantern(ctx, x, y, r, color, lit, t, glowColor) {
  // Hanging string.
  ctx.strokeStyle = "#3a2c22";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 26);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  // Glow halo when lit.
  if (lit) {
    const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.6);
    halo.addColorStop(0, glowColor || "rgba(245, 185, 66, 0.5)");
    halo.addColorStop(1, "rgba(245, 185, 66, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body: a round paper lantern with ribs.
  const sway = lit ? Math.sin(t / 900 + x) * 1.5 : 0;
  ctx.save();
  ctx.translate(sway, 0);
  ctx.fillStyle = lit ? color : "#5a6478";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? "rgba(0,0,0,0.25)" : "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r * 0.32, r * 1.08, 0, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
  }
  // Caps and tassel.
  ctx.fillStyle = "#8a6d2f";
  ctx.fillRect(x - r * 0.28, y - r * 1.08 - 4, r * 0.56, 8);
  ctx.fillStyle = lit ? "#e8a83e" : "#4a5468";
  ctx.fillRect(x - 2, y + r * 1.08, 4, 16);
  ctx.restore();
}

function person(ctx, x, y, h, robe, skin, hair, opts) {
  // A small standing figure: robe, head, hair, arms. opts: { armOut, holding }
  const s = h / 150;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Robe.
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-26, -70, -14, -88);
  ctx.lineTo(14, -88);
  ctx.quadraticCurveTo(26, -70, 22, 0);
  ctx.closePath();
  ctx.fill();
  // Belt.
  ctx.fillStyle = "#f5b942";
  ctx.fillRect(-22, -34, 44, 6);
  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -108, 20, 0, Math.PI * 2);
  ctx.fill();
  // Hair bun / cap.
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(0, -112, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -132, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = "#26221f";
  ctx.beginPath();
  ctx.arc(-7, -108, 2.2, 0, Math.PI * 2);
  ctx.arc(7, -108, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding a little lantern out to the side.
  if (opts && opts.holding) {
    ctx.strokeStyle = robe;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(16, -72);
    ctx.lineTo(44, -58);
    ctx.stroke();
    lantern(ctx, 52, -44, 13, "#f5b942", true, 0, "rgba(245, 185, 66, 0.5)");
  }
  ctx.restore();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 480);
  // Stars, gently twinkling.
  for (const st of STARS) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t / 700 + st.p);
    ctx.fillStyle = "#ffeecf";
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon, kept clear of the HUD panels (top-left and top-right corners).
  ctx.fillStyle = "#f7ead7";
  ctx.beginPath();
  ctx.arc(1050, 185, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(214, 200, 170, 0.5)";
  ctx.beginPath();
  ctx.arc(1036, 175, 9, 0, Math.PI * 2);
  ctx.arc(1062, 195, 6, 0, Math.PI * 2);
  ctx.fill();
  // Rooftop silhouettes.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 380);
  ctx.lineTo(90, 340);
  ctx.lineTo(180, 380);
  ctx.lineTo(300, 330);
  ctx.lineTo(420, 385);
  ctx.lineTo(560, 345);
  ctx.lineTo(700, 390);
  ctx.lineTo(830, 340);
  ctx.lineTo(960, 385);
  ctx.lineTo(1080, 350);
  ctx.lineTo(1200, 390);
  ctx.lineTo(1280, 360);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  // A few lit windows in the rooftops.
  ctx.fillStyle = "rgba(245, 185, 66, 0.75)";
  for (const [wx, wy] of [[140, 400], [350, 395], [620, 400], [900, 398], [1150, 400]]) {
    ctx.fillRect(wx, wy, 14, 18);
  }
  // Ground.
  const gg = ctx.createLinearGradient(0, 470, 0, VIEW_H);
  gg.addColorStop(0, PALETTE.ground);
  gg.addColorStop(1, PALETTE.groundFront);
  ctx.fillStyle = gg;
  ctx.fillRect(0, 470, VIEW_W, VIEW_H - 470);
}

function drawBridge(ctx, world, t) {
  // River under the bridge.
  ctx.fillStyle = PALETTE.river;
  ctx.beginPath();
  ctx.ellipse(1115, 620, 190, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(247, 234, 215, 0.25)";
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.ellipse(1060 + k * 55, 612 + k * 8, 34, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Stone arch.
  ctx.fillStyle = PALETTE.bridgeStone;
  ctx.beginPath();
  ctx.moveTo(950, 590);
  ctx.quadraticCurveTo(1115, 380, 1280, 590);
  ctx.lineTo(1280, 640);
  ctx.quadraticCurveTo(1115, 470, 950, 640);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.bridgeStoneDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(950, 590);
  ctx.quadraticCurveTo(1115, 380, 1280, 590);
  ctx.stroke();
  // Steps on the arch.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (let k = 1; k <= 6; k++) {
    const px = 950 + (k / 7) * 330;
    const py = 590 - Math.sin((k / 7) * Math.PI) * 130;
    ctx.beginPath();
    ctx.moveTo(px - 14, py + 26);
    ctx.lineTo(px + 14, py + 26);
    ctx.stroke();
  }
  // The riddle lanterns on the bridge.
  BRIDGE_LANTERNS.forEach((lamp, i) => {
    const done = world.bridgeDone[i];
    lantern(ctx, lamp.x, lamp.y, lamp.r, lamp.color, done, t, `rgba(245,185,66,0.4)`);
    if (world.stage === "bridge" && !done) {
      ctx.fillStyle = "rgba(247, 234, 215, 0.9)";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lamp.label, lamp.x, lamp.y + lamp.r + 26);
    }
  });
  // A wisp of wind at the bridge while the spark is still there.
  if (world.stage === "sparks" && !world.found.bridge) {
    ctx.strokeStyle = "rgba(247, 234, 215, 0.55)";
    ctx.lineWidth = 2.5;
    const wob = Math.sin(t / 300) * 8;
    ctx.beginPath();
    ctx.moveTo(990 + wob, 500);
    ctx.quadraticCurveTo(1060, 480 + wob, 1130, 500);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1000 - wob, 520);
    ctx.quadraticCurveTo(1070, 540 - wob, 1140, 520);
    ctx.stroke();
    // The spark itself, flickering behind the wind.
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.arc(1115, 470 + Math.sin(t / 240) * 3, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternStall(ctx, world, t) {
  const { stallWood, stallWoodDark, awningRed, awningStripe } = PALETTE;
  // Posts and awning.
  ctx.fillStyle = stallWoodDark;
  ctx.fillRect(76, 330, 14, 230);
  ctx.fillRect(330, 330, 14, 230);
  ctx.fillStyle = awningRed;
  ctx.beginPath();
  ctx.moveTo(56, 330);
  ctx.lineTo(364, 330);
  ctx.lineTo(348, 296);
  ctx.lineTo(72, 296);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = awningStripe;
  for (let k = 0; k < 5; k++) ctx.fillRect(84 + k * 56, 296, 22, 34);
  // Counter.
  ctx.fillStyle = stallWood;
  ctx.fillRect(66, 500, 288, 60);
  ctx.fillStyle = stallWoodDark;
  ctx.fillRect(66, 500, 288, 10);
  // Goods on the counter: little lanterns and a spark behind one.
  for (let k = 0; k < 3; k++) {
    lantern(ctx, 120 + k * 80, 486, 16, k === 0 ? "#d8402f" : "#f5b942", true, t);
  }
  if (world.stage === "sparks" && !world.found.stall) {
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.arc(300, 470 + Math.sin(t / 260) * 3, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // The keeper behind the counter.
  person(ctx, 210, 505, 120, "#8e3b2f", PALETTE.skin, PALETTE.hair, {});
  // Stall sign.
  ctx.fillStyle = "#f7ead7";
  roundRect(ctx, 150, 348, 120, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#8e3b2f";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("灯笼", 210, 372);
}

function drawSugarStall(ctx, world, t) {
  const { stallWood, stallWoodDark } = PALETTE;
  // Cart.
  ctx.fillStyle = stallWoodDark;
  ctx.fillRect(660, 520, 220, 16);
  ctx.fillStyle = stallWood;
  ctx.fillRect(668, 536, 204, 60);
  ctx.fillStyle = "#3a2c22";
  ctx.beginPath();
  ctx.arc(700, 606, 18, 0, Math.PI * 2);
  ctx.arc(840, 606, 18, 0, Math.PI * 2);
  ctx.fill();
  // Sugar-painting board on the cart: a golden dragon-ish swirl.
  ctx.fillStyle = "#f7ead7";
  roundRect(ctx, 690, 440, 160, 76, 8);
  ctx.fill();
  ctx.strokeStyle = "#d8902a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(770, 478, 22, 0.5, Math.PI * 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(770, 478);
  ctx.quadraticCurveTo(800, 460, 812, 478);
  ctx.stroke();
  // Jars of sugar.
  ctx.fillStyle = "#c96f2e";
  ctx.fillRect(676, 492, 18, 28);
  ctx.fillStyle = "#e8a83e";
  ctx.fillRect(850, 492, 18, 28);
  // The child 阿棠 beside the cart.
  person(ctx, 920, 640, 108, "#b8573f", PALETTE.skin, PALETTE.hair, {});
  // A thought bubble when she wants the painting.
  if (world.stage === "sparks" && !world.found.child) {
    ctx.fillStyle = "rgba(247, 234, 215, 0.95)";
    roundRect(ctx, 880, 470, 120, 44, 10);
    ctx.fill();
    ctx.fillStyle = "#8e3b2f";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("想要糖画！", 940, 498);
  }
}

function drawBoy(ctx, t) {
  // 小满, the player character, standing with his little lantern.
  person(ctx, 452, 640, 150, PALETTE.robe, PALETTE.skin, PALETTE.hair, { holding: true });
  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(452, 644, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawStreetLanterns(ctx, world, t) {
  // The wire.
  ctx.strokeStyle = "#3a2c22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(380, 96);
  ctx.quadraticCurveTo(640, 76, 900, 96);
  ctx.stroke();
  for (const lamp of STREET_LANTERNS) {
    const lit = world.lit.includes(lamp.id);
    lantern(ctx, lamp.x, lamp.y, lamp.r, lamp.color, lit, t, lamp.glow);
    // A small "dark" marker while unlit.
    if (!lit && world.stage === "light") {
      ctx.fillStyle = "rgba(247, 234, 215, 0.8)";
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("点我", lamp.x, lamp.y + lamp.r + 22);
    }
  }
}

function drawFireflies(ctx, t) {
  for (const f of FLIES) {
    const x = f.x + Math.sin(t / 1600 + f.p) * 22;
    const y = 480 + f.y * 0.4 + Math.cos(t / 1300 + f.p) * 14;
    ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t / 800 + f.p));
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHotspotLabels(ctx, world) {
  const positions = { stall: [210, 588], sugar: [770, 620], bridge: [1115, 372] };
  for (const spot of HOTSPOTS) {
    const [cx, cy] = positions[spot.id];
    const isHover = world.hover === spot.id;
    // Label chip.
    ctx.font = "bold 20px sans-serif";
    const w = ctx.measureText(spot.label).width + 28;
    ctx.fillStyle = isHover ? "rgba(245, 185, 66, 0.95)" : "rgba(16, 18, 38, 0.85)";
    roundRect(ctx, cx - w / 2, cy - 17, w, 34, 17);
    ctx.fill();
    ctx.strokeStyle = "#f5b942";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = isHover ? "#1b2340" : "#f7ead7";
    ctx.textAlign = "center";
    ctx.fillText(spot.label, cx, cy + 7);
    // Hover outline.
    if (isHover) {
      ctx.strokeStyle = "#f5b942";
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
      ctx.setLineDash([]);
    }
  }
}

function drawHud(ctx, world) {
  // Top-left: title + objective.
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, 16, 14, 470, 74, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("灯笼夜市", 32, 46);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = "18px sans-serif";
  const obj = world.phase === "won" ? "夜市重放光明！" : objectiveText(world);
  ctx.fillText(obj, 32, 74);
  // Top-right: sparks + lit order.
  ctx.fillStyle = PALETTE.hudBg;
  roundRect(ctx, VIEW_W - 330, 14, 314, 74, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = "18px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`火种 ${world.sparks}/3   灯笼 ${world.lit.length}/3`, VIEW_W - 32, 46);
  const order = litOrderText(world);
  if (order) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(order, VIEW_W - 32, 74);
  }
}

function drawDialogue(ctx, world) {
  const box = { x: 40, y: 640, w: 1200, h: 76 };
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(world.dialogue.who, box.x + 22, box.y + 32);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = "20px sans-serif";
  ctx.fillText(world.dialogue.text, box.x + 110, box.y + 32);
  // Small hint under the line.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = "15px sans-serif";
  ctx.fillText("点场景里的东西来行动 · 点物品栏里的东西来选用它", box.x + 22, box.y + 60);
}

function drawInventory(ctx, world) {
  ctx.fillStyle = "rgba(12, 14, 30, 0.95)";
  ctx.fillRect(0, 726, VIEW_W, 74);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("物品栏", 24, 768);
  const slots = [
    { id: "umbrella", x: 470 },
    { id: "painting", x: 570 },
  ];
  for (const slot of slots) {
    const used = world.used[slot.id];
    const selected = world.selected === slot.id;
    ctx.fillStyle = used ? "rgba(90, 100, 120, 0.35)" : "rgba(247, 234, 215, 0.12)";
    roundRect(ctx, slot.x, 732, 80, 54, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? "#f5b942" : "rgba(247, 234, 215, 0.4)";
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    // Icon.
    if (slot.id === "umbrella") drawUmbrellaIcon(ctx, slot.x + 40, 752, used);
    else drawPaintingIcon(ctx, slot.x + 40, 752, used);
    // Label under the icon.
    ctx.fillStyle = used ? PALETTE.textDim : PALETTE.textLight;
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    const label = slot.id === "umbrella" ? "油纸伞" : "糖画";
    ctx.fillText(label, slot.x + 40, 780);
    if (used) {
      ctx.fillStyle = "#7ee2a8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("已用", slot.x + 40, 746);
    }
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = "15px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("按 1 / 2 选用物品", VIEW_W - 24, 768);
}

function drawUmbrellaIcon(ctx, x, y, dim) {
  ctx.save();
  ctx.globalAlpha = dim ? 0.45 : 1;
  ctx.fillStyle = "#d8402f";
  ctx.beginPath();
  ctx.arc(x, y, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f7ead7";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 15);
  ctx.lineTo(x, y + 8);
  ctx.stroke();
  ctx.restore();
}

function drawPaintingIcon(ctx, x, y, dim) {
  ctx.save();
  ctx.globalAlpha = dim ? 0.45 : 1;
  ctx.strokeStyle = "#d8902a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0.5, Math.PI * 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 12, y - 8, x + 16, y + 2);
  ctx.stroke();
  ctx.restore();
}

function drawTitle(ctx, t) {
  ctx.fillStyle = "rgba(10, 12, 28, 0.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 84px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("灯笼夜市", VIEW_W / 2, 250);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = "26px sans-serif";
  ctx.fillText("点按解谜 · 找回三枚火种，点亮夜市的灯", VIEW_W / 2, 310);
  ctx.font = "20px sans-serif";
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText("点灯笼摊、糖画摊、石桥找火种；用油纸伞挡风，用糖画换火种", VIEW_W / 2, 360);
  ctx.fillText("点亮三盏灯笼，再按亮起的顺序点石桥的三盏灯", VIEW_W / 2, 394);
  // Start button.
  const pulse = 1 + 0.04 * Math.sin(t / 300);
  ctx.save();
  ctx.translate(VIEW_W / 2, 600);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#d8402f";
  roundRect(ctx, -150, -40, 300, 80, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f7ead7";
  ctx.font = "bold 30px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("▶ 开始夜市", 0, 11);
  ctx.restore();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = "16px sans-serif";
  ctx.fillText("鼠标点按 · 数字键 1 / 2 选用物品", VIEW_W / 2, 690);
}

function drawWin(ctx, world) {
  ctx.fillStyle = "rgba(10, 12, 28, 0.66)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "rgba(16, 18, 38, 0.95)";
  roundRect(ctx, 340, 180, 600, 470, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 52px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("夜市重放光明！", VIEW_W / 2, 280);
  ctx.fillStyle = PALETTE.textLight;
  ctx.font = "22px sans-serif";
  ctx.fillText("三盏灯笼亮了，石桥的谜题也解开了。", VIEW_W / 2, 340);
  ctx.fillText("摊主、阿棠和小满，在灯火里说好了明年再见。", VIEW_W / 2, 376);
  const seconds = Math.max(1, Math.round((world.wonAt - world.startedAt) / 1000));
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = "20px sans-serif";
  ctx.fillText(`用时 ${Math.floor(seconds / 60)}分${seconds % 60}秒 · 点了 ${world.clicks} 下`, VIEW_W / 2, 440);
  ctx.fillText(`点亮顺序：${world.lit.map((id) => LANTERN_LABEL[id]).join(" → ")}`, VIEW_W / 2, 474);
  ctx.fillStyle = "#2a9d8f";
  roundRect(ctx, 490, 580, 300, 70, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f7ead7";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("再玩一次", VIEW_W / 2, 624);
}

// The one entry point the browser calls every frame.
export function drawScene(ctx, world, t, mouse) {
  drawSky(ctx, t);
  drawBridge(ctx, world, t);
  drawLanternStall(ctx, world, t);
  drawSugarStall(ctx, world, t);
  drawStreetLanterns(ctx, world, t);
  drawBoy(ctx, t);
  drawFireflies(ctx, t);
  if (world.phase === "play") {
    drawHotspotLabels(ctx, world);
    drawHud(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  }
  if (world.phase === "title") drawTitle(ctx, t);
  if (world.phase === "won") {
    drawHud(ctx, world);
    drawInventory(ctx, world);
    drawWin(ctx, world);
  }
}
