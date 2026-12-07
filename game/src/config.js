// Lantern Night Market — shared constants: canvas, palette, layout, dialogue.
// Every number here is a design choice, not data copied from anywhere else.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Night-market palette: deep indigo night, warm reds and golds, teal for 小满.
export const PALETTE = {
  skyTop: "#141a33",
  skyBottom: "#2c3358",
  roof: "#171c31",
  roofEdge: "#232a47",
  ground: "#3a2c22",
  groundFront: "#2c211a",
  stallWood: "#7a4a28",
  stallWoodDark: "#5d3619",
  awningRed: "#b8322a",
  awningStripe: "#e8d9b0",
  paper: "#f7ead7",
  gold: "#f5b942",
  goldSoft: "#e8a83e",
  red: "#d8402f",
  redSoft: "#e8604a",
  teal: "#2a9d8f",
  tealDark: "#1f7a6e",
  robe: "#2e6f8e",
  robeDark: "#1f4e66",
  skin: "#f2c89b",
  hair: "#26221f",
  darkLantern: "#5a6478",
  river: "#2b3d5c",
  bridgeStone: "#8d8578",
  bridgeStoneDark: "#6e675c",
  dialogueBg: "rgba(16, 18, 38, 0.92)",
  dialogueBorder: "#f5b942",
  hudBg: "rgba(16, 18, 38, 0.78)",
  textLight: "#f7ead7",
  textDim: "#b9b3a4",
};

// The three big lanterns strung across the street. Each has a fixed colour;
// the player lights them in whatever order they choose, and the stone bridge
// riddle asks for that same order back.
export const STREET_LANTERNS = [
  { id: "red", label: "红灯笼", x: 470, y: 150, r: 52, color: "#d8402f", glow: "rgba(216, 64, 47, 0.55)" },
  { id: "gold", label: "金灯笼", x: 640, y: 132, r: 56, color: "#f5b942", glow: "rgba(245, 185, 66, 0.55)" },
  { id: "green", label: "青灯笼", x: 810, y: 150, r: 52, color: "#2a9d8f", glow: "rgba(42, 157, 143, 0.55)" },
];

// The three bridge lanterns the riddle is solved on (same colours, new spots).
export const BRIDGE_LANTERNS = [
  { id: "red", label: "红", x: 1010, y: 430, r: 26, color: "#d8402f" },
  { id: "gold", label: "金", x: 1090, y: 408, r: 26, color: "#f5b942" },
  { id: "green", label: "青", x: 1170, y: 430, r: 26, color: "#2a9d8f" },
];

// Hotspots: rectangles the player can click, with a label chip drawn under each.
export const HOTSPOTS = [
  { id: "stall", label: "灯笼摊", x: 60, y: 300, w: 300, h: 270 },
  { id: "sugar", label: "糖画摊", x: 640, y: 420, w: 260, h: 180 },
  { id: "bridge", label: "石桥", x: 950, y: 380, w: 300, h: 180 },
];

// The two inventory objects. Both must be used to finish the game.
export const ITEMS = [
  { id: "umbrella", label: "油纸伞", hint: "挡风护火" },
  { id: "painting", label: "糖画", hint: "送给阿棠" },
];

// Every line of dialogue in the game, keyed by moment.
export const LINES = {
  opening: { who: "摊主", text: "灯笼灭了三盏，帮我找找火种。" },
  stallSpark: { who: "小满", text: "灯笼后面藏着一枚火种！（火种 1/3）" },
  stallAgain: { who: "摊主", text: "灯笼摊的火种你已经找到了，去别处看看吧。" },
  childWant: { who: "阿棠", text: "我想要那个糖画！你能给我吗？（先点物品栏里的糖画，再点糖画摊）" },
  childGive: { who: "阿棠", text: "谢谢你的糖画！这枚火种送给你。（火种 2/3）" },
  childAfter: { who: "阿棠", text: "糖画真甜！谢谢你，小满哥哥。" },
  bridgeWind: { who: "小满", text: "风太大了，火种刚亮就被吹灭了……要用伞挡住风才行。（先点物品栏里的油纸伞，再点石桥）" },
  bridgeShield: { who: "小满", text: "油纸伞挡住了风，火种保住了！（火种 3/3）" },
  bridgeAgain: { who: "小满", text: "石桥的火种已经到手了。" },
  allSparks: { who: "摊主", text: "火种齐了！点亮三盏灯笼吧。（点街上的三盏暗灯笼）" },
  lanternHint: { who: "小满", text: "先找齐三枚火种再点灯。" },
  lanternLit: { who: "小满", text: "灯笼亮了！" },
  bridgeRiddle: { who: "摊主", text: "桥灯亮了。按灯笼亮起的顺序，点石桥的三盏灯。" },
  bridgeWrong: { who: "小满", text: "顺序不对……再想想灯笼是按什么顺序亮的。" },
  bridgeRight: { who: "小满", text: "对了，就是这个顺序！" },
  win: { who: "摊主", text: "夜市重放光明！小满，谢谢你。" },
  hintSparks: { who: "小满", text: "三枚火种藏在夜市里：灯笼摊、糖画摊、石桥，各有一枚。" },
  hintLight: { who: "小满", text: "点街上的三盏暗灯笼，把它们点亮。" },
  hintBridge: { who: "小满", text: "按灯笼亮起的顺序点石桥的三盏灯，顺序写在左上方。" },
};

export const LANTERN_LABEL = { red: "红灯笼", gold: "金灯笼", green: "青灯笼" };
