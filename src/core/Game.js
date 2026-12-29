import { InputHandler } from "./InputHandler.js";
import { Player } from "../entities/Player.js";
import { Level1 } from "../levels/Level1.js";
import { Theodolite } from "../systems/Theodolite.js";

export const GameState = {
  MENU: "MENU",
  INSTRUCTIONS: "INSTRUCTIONS",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
};

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.input = new InputHandler();
    this.state = GameState.MENU;
    this.score = 0;

    this.logicalWidth = 1280;
    this.logicalHeight = 720;

    this.level = new Level1(this.logicalWidth, this.logicalHeight);
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.theodolite = new Theodolite();

    this._elapsed = 0;
    this._lastTime = 0;
    this._rafId = null;
    this._loop = this._loop.bind(this);
  }

  start() {
    this.resize();
    this._bindUI();
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));

    this.ctx.setTransform(
      this.canvas.width / this.logicalWidth,
      0,
      0,
      this.canvas.height / this.logicalHeight,
      0,
      0
    );
  }

  _bindUI() {
    this.ui.startBtn.addEventListener("click", () => this.setState(GameState.PLAYING));
    this.ui.instructionsBtn.addEventListener("click", () => this.setState(GameState.INSTRUCTIONS));
    this.ui.backBtn.addEventListener("click", () => this.setState(GameState.MENU));
    this.ui.resumeBtn.addEventListener("click", () => this.setState(GameState.PLAYING));
    this.ui.quitBtn.addEventListener("click", () => this.setState(GameState.MENU));
  }

  setState(nextState) {
    this.state = nextState;

    this.ui.menuScreen.classList.toggle("hidden", nextState !== GameState.MENU);
    this.ui.instructionsScreen.classList.toggle("hidden", nextState !== GameState.INSTRUCTIONS);
    this.ui.pauseScreen.classList.toggle("hidden", nextState !== GameState.PAUSED);
    this.ui.hud.classList.toggle(
      "hidden",
      nextState === GameState.MENU || nextState === GameState.INSTRUCTIONS
    );
  }

  _loop(now) {
    const dt = Math.min((now - this._lastTime) / 1000, 0.1);
    this._lastTime = now;

    this.update(dt);
    this.render();
    this.input.endFrame();

    this._rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    if (this.input.wasPressed("Space")) {
      if (this.state === GameState.PLAYING) {
        this.setState(GameState.PAUSED);
      } else if (this.state === GameState.PAUSED) {
        this.setState(GameState.PLAYING);
      }
    }

    if (this.state !== GameState.PLAYING) return;

    this._elapsed += dt;
    this.player.update(
      dt,
      this.input,
      { width: this.logicalWidth, height: this.logicalHeight },
      this.level.getCollisionPlatforms()
    );

    if (this.level.isInChasm(this.player.x, this.player.y, this.player.radius)) {
      this.player.reset(this.level.spawn.x, this.level.spawn.y);
    }

    const surveyed = this.theodolite.update(
      dt,
      this.input,
      this.player,
      this.level.getCollisionPlatforms(),
      this.level.targets
    );
    if (surveyed) {
      this.score += 100;
      if (this.ui.hudScore) {
        this.ui.hudScore.textContent = `SCORE: ${this.score}`;
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);

    this.level.render(ctx, this._elapsed);
    this.theodolite.render(ctx, this.player);
    this.player.render(ctx);
  }

  _renderGrid(ctx) {
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;

    const step = 64;
    for (let x = step; x < this.logicalWidth; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.logicalHeight);
      ctx.stroke();
    }
    for (let y = step; y < this.logicalHeight; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.logicalWidth, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  destroy() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
    }
    this.input.destroy();
  }
}
