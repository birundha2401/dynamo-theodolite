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
    instructionsScreen: document.getElementById("instructions-screen"),
    pauseScreen: document.getElementById("pause-screen"),
    startBtn: document.getElementById("start-btn"),
    instructionsBtn: document.getElementById("instructions-btn"),
    backBtn: document.getElementById("back-btn"),
    resumeBtn: document.getElementById("resume-btn"),
    quitBtn: document.getElementById("quit-btn"),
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
