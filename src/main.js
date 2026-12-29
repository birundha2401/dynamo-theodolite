import { Game } from "./core/Game.js";

function init() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Could not find #game-canvas element.");
  }

  const ui = {
    hud: document.getElementById("hud"),
    hudScore: document.getElementById("hud-score"),
    menuScreen: document.getElementById("menu-screen"),
    pauseScreen: document.getElementById("pause-screen"),
    startBtn: document.getElementById("start-btn"),
    resumeBtn: document.getElementById("resume-btn"),
  };

  const game = new Game(canvas, ui);
  window.addEventListener("resize", () => game.resize());

  game.start();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
