"use strict";

const GAME_TITLE = "G1464: Loom Quadrupole";

const GAME_STATE = {
  START: "START",
  READY: "READY",
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

let currentState = GAME_STATE.START;
let animationTime = 0;
let lastTimestamp = 0;

const PALETTE = {
  // Layered background (low contrast, desaturated)
  wallTop: "#0a0f1c",
  wallBottom: "#141c30",
  windowGlow: "rgba(125, 211, 252, 0.08)",
  windowFrame: "#1b253b",
  rafter: "#171f33",
  rafterEdge: "#232e47",
  floor: "#111624",
  floorPlank: "#182033",

  // Loom structure (midground)
  woodDark: "#2d1e17",
  woodMid: "#442d22",
  woodHighlight: "#6b4735",
  brassMuted: "#8a6d3b",
  warpThread: "rgba(226, 232, 240, 0.28)",
  weftTeal: "rgba(45, 212, 191, 0.45)",
  weftAmber: "rgba(245, 158, 11, 0.45)",
  weftRose: "rgba(244, 63, 94, 0.4)",

  // Interactive apparatus (high contrast, crisp)
  metalDark: "#1e293b",
  metalLight: "#475569",
  brassBright: "#eab308",
  cyanPole: "#38bdf8",
  cyanGlow: "rgba(56, 189, 248, 0.25)",
  amberPole: "#f59e0b",
  amberGlow: "rgba(245, 158, 11, 0.25)",
  glassTube: "rgba(186, 230, 253, 0.18)",
  glassEdge: "rgba(186, 230, 253, 0.55)",
};

function drawLoftBackground() {
  const { width, height } = canvas;

  // Wall gradient
  const wallGrad = ctx.createLinearGradient(0, 0, 0, height);
  wallGrad.addColorStop(0, PALETTE.wallTop);
  wallGrad.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, height);

  // Tall loft windows in far background
  const windowPositions = [110, 480, 850];
  windowPositions.forEach((wx) => {
    const ww = 120;
    const wh = 220;
    const wy = 55;

    ctx.fillStyle = PALETTE.windowGlow;
    ctx.beginPath();
    ctx.roundRect(wx - ww / 2, wy, ww, wh, [60, 60, 4, 4]);
    ctx.fill();

    ctx.strokeStyle = PALETTE.windowFrame;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Window muntins
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx, wy + wh);
    ctx.moveTo(wx - ww / 2, wy + 110);
    ctx.lineTo(wx + ww / 2, wy + 110);
    ctx.stroke();
  });

  // Ceiling rafters
  ctx.fillStyle = PALETTE.rafter;
  ctx.fillRect(0, 0, width, 28);
  ctx.strokeStyle = PALETTE.rafterEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.lineTo(width, 28);
  ctx.stroke();

  for (let x = 80; x < width; x += 200) {
    ctx.fillStyle = PALETTE.rafter;
    ctx.fillRect(x - 10, 28, 20, height - 98);
  }

  // Loft floorboards
  const floorY = height - 70;
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, floorY, width, 70);
  ctx.strokeStyle = PALETTE.floorPlank;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(width, floorY);
  for (let y = floorY + 22; y < height; y += 22) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
}

function drawLoomStructure() {
  const { width, height } = canvas;
  const loomLeft = 210;
  const loomRight = width - 210;
  const loomTop = 48;
  const loomBottom = height - 70;

  // Vertical warp threads
  ctx.strokeStyle = PALETTE.warpThread;
  ctx.lineWidth = 1;
  for (let x = loomLeft + 36; x <= loomRight - 36; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, loomTop + 26);
    ctx.lineTo(x, loomBottom - 18);
    ctx.stroke();
  }

  // Woven weft bands near the top of the loom
  const weftBands = [
    { y: 84, h: 10, color: PALETTE.weftTeal },
    { y: 98, h: 8, color: PALETTE.weftAmber },
    { y: 110, h: 12, color: PALETTE.weftRose },
    { y: 126, h: 8, color: PALETTE.weftTeal },
  ];
  weftBands.forEach((band) => {
    ctx.fillStyle = band.color;
    ctx.fillRect(loomLeft + 32, band.y, loomRight - loomLeft - 64, band.h);
  });

  // Loom wooden uprights
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(loomLeft, loomTop, 22, loomBottom - loomTop);
  ctx.fillRect(loomRight - 22, loomTop, 22, loomBottom - loomTop);

  // Upper & lower crossbeams
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(loomLeft - 14, loomTop, loomRight - loomLeft + 28, 22);
  ctx.fillRect(loomLeft - 10, loomBottom - 20, loomRight - loomLeft + 20, 20);

  // Subtle wood highlight
  ctx.strokeStyle = PALETTE.woodHighlight;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(loomLeft - 14, loomTop, loomRight - loomLeft + 28, 22);
}

function drawWindingTube(time) {
  // Interactive feed tube on the left feeding toward the quadrupole
  const startX = 110;
  const startY = 210;
  const endX = 335;
  const endY = 295;

  // Outer brass mounting collar
  ctx.fillStyle = PALETTE.metalDark;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(startX - 28, startY - 26, 44, 52, 8);
  ctx.fill();
  ctx.stroke();

  // Glass tube body
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = PALETTE.glassEdge;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(startX + 12, startY);
  ctx.quadraticCurveTo(220, 215, endX, endY);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.glassTube;
  ctx.lineWidth = 20;
  ctx.stroke();

  // Animated thread pulse inside tube
  const pulseOffset = (time * 0.04) % 1;
  const px = startX + 12 + (endX - (startX + 12)) * pulseOffset;
  const py = startY + (endY - startY) * (pulseOffset * pulseOffset);
  ctx.fillStyle = PALETTE.cyanPole;
  ctx.beginPath();
  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawQuadrupoleApparatus(time) {
  const cx = 480;
  const cy = 325;
  const poleOffset = 74;
  const pulse = 1 + Math.sin(time * 0.003) * 0.03;

  // Subtle field ring
  ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, 108 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central housing ring
  ctx.fillStyle = PALETTE.metalDark;
  ctx.strokeStyle = PALETTE.metalLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four quadrupole poles (diagonal cross: 2 cyan, 2 amber)
  const poles = [
    { dx: -poleOffset, dy: -poleOffset, color: PALETTE.cyanPole, glow: PALETTE.cyanGlow },
    { dx: poleOffset, dy: poleOffset, color: PALETTE.cyanPole, glow: PALETTE.cyanGlow },
    { dx: poleOffset, dy: -poleOffset, color: PALETTE.amberPole, glow: PALETTE.amberGlow },
    { dx: -poleOffset, dy: poleOffset, color: PALETTE.amberPole, glow: PALETTE.amberGlow },
  ];

  poles.forEach((pole) => {
    const px = cx + pole.dx;
    const py = cy + pole.dy;

    // Strut to center
    ctx.strokeStyle = PALETTE.metalLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Outer glow
    ctx.fillStyle = pole.glow;
    ctx.beginPath();
    ctx.arc(px, py, 26, 0, Math.PI * 2);
    ctx.fill();

    // Pole body
    ctx.fillStyle = PALETTE.metalDark;
    ctx.strokeStyle = pole.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pole core
    ctx.fillStyle = pole.color;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawOutputChutes() {
  const chutes = [
    { x: 760, y: 270, accent: PALETTE.cyanPole, label: "CHUTE A" },
    { x: 760, y: 405, accent: PALETTE.amberPole, label: "CHUTE B" },
  ];

  chutes.forEach((chute) => {
    // Chute funnel body
    ctx.fillStyle = PALETTE.metalDark;
    ctx.strokeStyle = chute.accent;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(chute.x - 24, chute.y - 28);
    ctx.lineTo(chute.x + 86, chute.y - 18);
    ctx.lineTo(chute.x + 86, chute.y + 18);
    ctx.lineTo(chute.x - 24, chute.y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chute label
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(chute.label, chute.x + 34, chute.y);
  });
}

function drawReadyOverlay() {
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(18, 16, 230, 34, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 13px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(GAME_TITLE, 30, 33);
}

function render(timestamp) {
  const delta = lastTimestamp ? timestamp - lastTimestamp : 0;
  lastTimestamp = timestamp;
  animationTime += delta;

  drawLoftBackground();
  drawLoomStructure();
  drawWindingTube(animationTime);
  drawQuadrupoleApparatus(animationTime);
  drawOutputChutes();

  if (currentState === GAME_STATE.READY) {
    drawReadyOverlay();
  }

  window.requestAnimationFrame(render);
}

function startGame() {
  if (currentState !== GAME_STATE.START) {
    return;
  }
  currentState = GAME_STATE.READY;
  startScreen.classList.add("is-hidden");
}

function init() {
  startButton.addEventListener("click", startGame);

  window.addEventListener("keydown", (event) => {
    if (
      currentState === GAME_STATE.START &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      startGame();
    }
  });

  window.requestAnimationFrame(render);
}

init();
