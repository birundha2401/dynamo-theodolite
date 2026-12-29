import { InputHandler } from "./InputHandler.js";
import { Player } from "../entities/Player.js";
import { Level1 } from "../levels/Level1.js";
import { Level2 } from "../levels/Level2.js";
import { Theodolite } from "../systems/Theodolite.js";
import { AlignmentSystem } from "../systems/AlignmentSystem.js";
import { SoundManager } from "../systems/SoundManager.js";

export const GameState = {
  MENU: "MENU",
  INSTRUCTIONS: "INSTRUCTIONS",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
};

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.input = new InputHandler();
    this.state = GameState.MENU;
    this.score = 0;
    this.maxTime = 90;
    this.timeRemaining = this.maxTime;

    this.logicalWidth = 1280;
    this.logicalHeight = 720;
    this.currentLevel = 1;

    this.level = new Level1(this.logicalWidth, this.logicalHeight);
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.theodolite = new Theodolite();
    this.alignment = new AlignmentSystem();
    this.sound = new SoundManager();
    this._prevBridgeCount = 0;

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
    this.ui.startBtn.addEventListener("click", () => {
      this.resetLevel(1);
      this.setState(GameState.PLAYING);
    });
    this.ui.instructionsBtn.addEventListener("click", () => this.setState(GameState.INSTRUCTIONS));
    this.ui.backBtn.addEventListener("click", () => this.setState(GameState.MENU));
    this.ui.resumeBtn.addEventListener("click", () => this.setState(GameState.PLAYING));
    this.ui.restartBtn.addEventListener("click", () => {
      this.resetLevel();
      this.setState(GameState.PLAYING);
    });
    this.ui.quitBtn.addEventListener("click", () => this.setState(GameState.MENU));
    this.ui.retryBtn.addEventListener("click", () => {
      this.resetLevel();
      this.setState(GameState.PLAYING);
    });
    this.ui.gameoverHomeBtn.addEventListener("click", () => this.setState(GameState.MENU));
    this.ui.nextLevelBtn.addEventListener("click", () => {
      this.resetLevel(2);
      this.setState(GameState.PLAYING);
    });
    this.ui.playAgainBtn.addEventListener("click", () => {
      this.resetLevel(this.currentLevel);
      this.setState(GameState.PLAYING);
    });
    this.ui.victoryHomeBtn.addEventListener("click", () => this.setState(GameState.MENU));
  }

  resetLevel(levelNum = this.currentLevel) {
    this.currentLevel = levelNum;
    this.score = 0;
    this.timeRemaining = this.maxTime;
    this._elapsed = 0;
    this._prevBridgeCount = 0;
    this.level =
      levelNum === 2
        ? new Level2(this.logicalWidth, this.logicalHeight)
        : new Level1(this.logicalWidth, this.logicalHeight);
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    if (this.ui.nextLevelBtn) {
      this.ui.nextLevelBtn.classList.toggle("hidden", levelNum >= 2);
    }
    this._updateHUD();
  }

  setState(nextState) {
    this.state = nextState;

    this.ui.menuScreen.classList.toggle("hidden", nextState !== GameState.MENU);
    this.ui.instructionsScreen.classList.toggle("hidden", nextState !== GameState.INSTRUCTIONS);
    this.ui.pauseScreen.classList.toggle("hidden", nextState !== GameState.PAUSED);
    this.ui.gameoverScreen.classList.toggle("hidden", nextState !== GameState.GAME_OVER);
    this.ui.victoryScreen.classList.toggle("hidden", nextState !== GameState.VICTORY);
    this.ui.hud.classList.toggle("hidden", nextState !== GameState.PLAYING);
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
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this._triggerGameOver("Survey time expired.");
      return;
    }

    const platforms = this.level.getCollisionPlatforms();
    const bounds = { width: this.logicalWidth, height: this.logicalHeight };

    this._handleBlockInteraction(dt, bounds, platforms);
    this.alignment.update(this.level.blocks);

    const bridgeCount = this.alignment.getLaserBridges().length;
    if (bridgeCount > this._prevBridgeCount) {
      this.sound.playBridgeActivate();
    }
    this._prevBridgeCount = bridgeCount;

    for (const fw of this.level.flywheels || []) {
      fw.update(dt, this.player, this.level.blocks);
    }

    const wasOnGround = this.player.onGround;
    this.player.update(dt, this.input, bounds, [
      ...platforms,
      ...this.level.blocks,
      ...this.alignment.getLaserBridges(),
    ]);
    if (wasOnGround && !this.player.onGround && this.player.vy < 0) {
      this.sound.playJump();
    }

    if (this.level.isInChasm(this.player.x, this.player.y, this.player.radius)) {
      this._triggerGameOver("Unit lost in hydroelectric chasm.");
      return;
    }

    // Check turbine steam/arc hazards
    for (const h of this.level.hazards || []) {
      const phase = (this._elapsed % h.period) / h.period;
      if (phase < h.activeRatio) {
        const dist = Math.hypot(this.player.x - h.x, this.player.y - h.y);
        if (dist < h.radius + this.player.radius) {
          const knockX = this.player.x < h.x ? -220 : 220;
          if (this.player.takeDamage(1, knockX, -300)) {
            this.sound.playDamage();
            if (this.player.health <= 0) {
              this._triggerGameOver("Unit integrity depleted by turbine hazard.");
              return;
            }
          }
        }
      }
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
      this.sound.playSurvey();
    }

    this._updateHUD();

    const surveyedCount = this.level.targets.filter((t) => t.surveyed).length;
    if (surveyedCount === this.level.targets.length) {
      const timeBonus = Math.ceil(this.timeRemaining) * 10;
      this.score += timeBonus;
      this._updateHUD();
      this.sound.playVictory();
      if (this.ui.victoryBadge) {
        this.ui.victoryBadge.textContent =
          this.currentLevel >= 2 ? "SYS // FINAL SURVEY COMPLETE" : "SYS // SURVEY COMPLETE";
      }
      if (this.ui.victoryTitle) {
        this.ui.victoryTitle.textContent =
          this.currentLevel >= 2 ? "ALL SECTORS CLEARED" : "SECTOR CLEARED";
      }
      if (this.ui.victorySummary) {
        this.ui.victorySummary.textContent = `Final Score: ${this.score} (Time Bonus: +${timeBonus})`;
      }
      this.setState(GameState.VICTORY);
    }
  }

  _triggerGameOver(reason) {
    this.sound.playGameOver();
    if (this.ui.gameoverReason) {
      this.ui.gameoverReason.textContent = reason;
    }
    this.setState(GameState.GAME_OVER);
  }

  _updateHUD() {
    if (this.ui.hudScore) {
      this.ui.hudScore.textContent = `SCORE: ${this.score}`;
    }
    if (this.ui.hudHealth) {
      this.ui.hudHealth.textContent = `INTEGRITY: ${this.player.health}/${this.player.maxHealth}`;
    }
    if (this.ui.hudObjectives) {
      const done = this.level.targets.filter((t) => t.surveyed).length;
      this.ui.hudObjectives.textContent = `TARGETS: ${done}/${this.level.targets.length}`;
    }
    if (this.ui.hudTorque) {
      const fws = this.level.flywheels || [];
      const hasUnstable = fws.some((f) => f.unstable);
      const anyActive = fws.some((f) => f.torqueAffectedBlocks.length > 0);
      this.ui.hudTorque.textContent = hasUnstable
        ? "TORQUE: UNSTABLE"
        : anyActive
        ? "TORQUE: ACTIVE"
        : "TORQUE: NOMINAL";
    }
    if (this.ui.hudPolarity) {
      this.ui.hudPolarity.textContent = `POLARITY: ${this.alignment.alignedPairs} ALIGNED`;
    }
    if (this.ui.hudBridges) {
      const count = this.alignment.getLaserBridges().length;
      this.ui.hudBridges.textContent = count > 0 ? `BRIDGES: STABLE (${count})` : "BRIDGES: OFFLINE";
    }
    if (this.ui.hudTimer) {
      this.ui.hudTimer.textContent = `TIME: ${Math.ceil(this.timeRemaining)}s`;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);

    this.level.render(ctx, this._elapsed);
    for (const fw of this.level.flywheels || []) {
      fw.render(ctx, this._elapsed);
    }
    for (const block of this.level.blocks) {
      block.render(ctx);
    }
    this.alignment.render(ctx, this._elapsed);
    this.theodolite.render(ctx, this.player);
    this.player.render(ctx);
  }

  _handleBlockInteraction(dt, bounds, platforms) {
    const grabbing = this.input.isDown("ShiftLeft") || this.input.isDown("ShiftRight");

    for (const block of this.level.blocks) {
      block.isGrabbed = false;

      const dx = this.player.x - (block.x + block.width / 2);
      const dy = this.player.y - (block.y + block.height / 2);
      const nearX = Math.abs(dx) < block.width / 2 + this.player.radius + 10;
      const nearY = Math.abs(dy) < block.height / 2 + this.player.radius + 6;

      if (nearX && nearY) {
        if (grabbing) {
          block.isGrabbed = true;
          block.vx = this.player.vx;
        } else if (Math.abs(this.player.vx) > 10 && Math.abs(dy) < block.height / 2) {
          // Push block when walking into it
          block.vx = this.player.vx * 0.85;
        }
      }

      block.update(dt, bounds, platforms);
    }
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
