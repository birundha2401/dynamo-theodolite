import { Game } from "./core/Game.js";

function init() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Could not find #game-canvas element.");
  }

  const ui = {
    hud: document.getElementById("hud"),
    hudScore: document.getElementById("hud-score"),
    hudHealth: document.getElementById("hud-health"),
    hudObjectives: document.getElementById("hud-objectives"),
    hudTorque: document.getElementById("hud-torque"),
    hudPolarity: document.getElementById("hud-polarity"),
    hudBridges: document.getElementById("hud-bridges"),
    hudTimer: document.getElementById("hud-timer"),
    menuScreen: document.getElementById("menu-screen"),
    instructionsScreen: document.getElementById("instructions-screen"),
    pauseScreen: document.getElementById("pause-screen"),
    gameoverScreen: document.getElementById("gameover-screen"),
    gameoverReason: document.getElementById("gameover-reason"),
    victoryScreen: document.getElementById("victory-screen"),
    victoryBadge: document.getElementById("victory-badge"),
    victoryTitle: document.getElementById("victory-title"),
    victorySummary: document.getElementById("victory-summary"),
    startBtn: document.getElementById("start-btn"),
    instructionsBtn: document.getElementById("instructions-btn"),
    backBtn: document.getElementById("back-btn"),
    resumeBtn: document.getElementById("resume-btn"),
    restartBtn: document.getElementById("restart-btn"),
    quitBtn: document.getElementById("quit-btn"),
    retryBtn: document.getElementById("retry-btn"),
    gameoverHomeBtn: document.getElementById("gameover-home-btn"),
    nextLevelBtn: document.getElementById("next-level-btn"),
    playAgainBtn: document.getElementById("play-again-btn"),
    victoryHomeBtn: document.getElementById("victory-home-btn"),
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
