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

function drawBackgroundGrid(time) {
  const { width, height } = canvas;

  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;

  const gridSize = 48;
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Subtle quadrupole-inspired center motif
  const cx = width / 2;
  const cy = height / 2;
  const pulse = 1 + Math.sin(time * 0.002) * 0.04;
  const radius = 140 * pulse;

  ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawReadyState() {
  const { width, height } = canvas;

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(GAME_TITLE, width / 2, height / 2 - 16);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    "Canvas initialized. Gameplay phases will be implemented next.",
    width / 2,
    height / 2 + 18
  );
}

function render(timestamp) {
  const delta = lastTimestamp ? timestamp - lastTimestamp : 0;
  lastTimestamp = timestamp;
  animationTime += delta;

  drawBackgroundGrid(animationTime);

  if (currentState === GAME_STATE.READY) {
    drawReadyState();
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
