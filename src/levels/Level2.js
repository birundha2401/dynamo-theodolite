import { PolarityBlock } from "../entities/PolarityBlock.js";
import { FlywheelCoil } from "../entities/FlywheelCoil.js";

export class Level2 {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.spawn = { x: 80, y: 500 };

    // More challenging multi-tier platform layout
    this.platforms = [
      { x: 0, y: 570, width: 190, height: 150, type: "concrete" },
      { x: 260, y: 500, width: 140, height: 26, type: "grate" },
      { x: 480, y: 430, width: 140, height: 26, type: "steel" },
      { x: 700, y: 520, width: 150, height: 26, type: "grate" },
      { x: 930, y: 440, width: 140, height: 26, type: "steel" },
      { x: 1120, y: 360, width: 160, height: 360, type: "concrete" },
      // Upper catwalks
      { x: 210, y: 310, width: 150, height: 24, type: "grate" },
      { x: 520, y: 240, width: 160, height: 24, type: "grate" },
      { x: 820, y: 270, width: 160, height: 24, type: "steel" },
    ];

    // Deeper, wider chasm hazard zone
    this.chasms = [{ x: 190, y: 695, width: 930, height: 25 }];

    // Larger hydroelectric turbine machinery
    this.turbines = [
      { x: 340, y: 600, radius: 110, speed: 1.6, blades: 10 },
      { x: 650, y: 585, radius: 125, speed: -1.3, blades: 12 },
      { x: 960, y: 605, radius: 105, speed: 1.8, blades: 10 },
    ];

    // 6 survey target beacons
    this.targets = [
      { id: "T-01", x: 285, y: 270, radius: 13, surveyed: false },
      { id: "T-02", x: 600, y: 200, radius: 13, surveyed: false },
      { id: "T-03", x: 550, y: 390, radius: 13, surveyed: false },
      { id: "T-04", x: 775, y: 480, radius: 13, surveyed: false },
      { id: "T-05", x: 900, y: 230, radius: 13, surveyed: false },
      { id: "T-06", x: 1190, y: 320, radius: 13, surveyed: false },
    ];

    // 6 polarity blocks for multiple laser bridges across chasms
    this.blocks = [
      new PolarityBlock(120, 534, "+"),
      new PolarityBlock(270, 464, "-", 36, { minX: 265, maxX: 360, speed: 75 }),
      new PolarityBlock(510, 394, "+"),
      new PolarityBlock(600, 394, "-"),
      new PolarityBlock(710, 484, "-", 36, { minX: 705, maxX: 810, speed: 85 }),
      new PolarityBlock(960, 404, "+"),
    ];

    // Rotating flywheel-coil assemblies (unstable timing-based torque in Level 2)
    this.flywheels = [
      new FlywheelCoil(410, 380, 34, 2.8, true),
      new FlywheelCoil(700, 360, 36, -2.8, true),
      new FlywheelCoil(1040, 340, 32, 3.0, true),
    ];

    // Fair, telegraphed turbine steam/arc hazards
    this.hazards = [
      { x: 330, y: 482, radius: 18, period: 3.4, activeRatio: 0.42 },
      { x: 550, y: 412, radius: 18, period: 3.8, activeRatio: 0.42 },
      { x: 990, y: 422, radius: 18, period: 3.6, activeRatio: 0.42 },
    ];
  }

  getCollisionPlatforms() {
    return this.platforms;
  }

  isInChasm(x, y, radius) {
    return this.chasms.some(
      (c) => x + radius > c.x && x - radius < c.x + c.width && y + radius >= c.y
    );
  }

  render(ctx, time) {
    this._renderBackground(ctx);
    this._renderPipesAndGirders(ctx);
    this._renderTurbines(ctx, time);
    this._renderChasmWater(ctx, time);
    this._renderPlatforms(ctx);
    this._renderHazards(ctx, time);
    this._renderTargets(ctx, time);
  }

  _renderHazards(ctx, time) {
    ctx.save();
    for (const h of this.hazards) {
      const phase = (time % h.period) / h.period;
      const active = phase < h.activeRatio;
      const warning = !active && phase > 1 - 0.2;

      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      if (active) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
        ctx.strokeStyle = "#ef4444";
      } else if (warning) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
        ctx.strokeStyle = "#f59e0b";
      } else {
        ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
      }
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#090d15");
    grad.addColorStop(0.65, "#0f1724");
    grad.addColorStop(1, "#05080d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 64; x < this.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 64; y < this.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderPipesAndGirders(ctx) {
    ctx.save();
    const pipeXs = [150, 420, 680, 990, 1210];
    for (const px of pipeXs) {
      ctx.fillStyle = "#16202e";
      ctx.fillRect(px, 0, 30, this.height);
      ctx.fillStyle = "#223044";
      ctx.fillRect(px + 5, 0, 7, this.height);
      ctx.fillStyle = "#2d3b52";
      for (let y = 70; y < this.height; y += 130) {
        ctx.fillRect(px - 4, y, 38, 10);
      }
    }

    ctx.fillStyle = "#1b2432";
    ctx.fillRect(0, 32, this.width, 26);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 58, this.width, 3);
    ctx.restore();
  }

  _renderTurbines(ctx, time) {
    for (const t of this.turbines) {
      ctx.save();
      ctx.translate(t.x, t.y);

      ctx.beginPath();
      ctx.arc(0, 0, t.radius + 12, 0, Math.PI * 2);
      ctx.fillStyle = "#0c121c";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#334155";
      ctx.stroke();

      ctx.rotate(time * t.speed);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 7;
      for (let i = 0; i < t.blades; i++) {
        const angle = (i * Math.PI * 2) / t.blades;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * t.radius, Math.sin(angle) * t.radius);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#f59e0b";
      ctx.fill();
      ctx.restore();
    }
  }

  _renderChasmWater(ctx, time) {
    ctx.save();
    for (const c of this.chasms) {
      const grad = ctx.createLinearGradient(0, c.y - 45, 0, this.height);
      grad.addColorStop(0, "rgba(14, 165, 233, 0)");
      grad.addColorStop(0.5, "rgba(14, 165, 233, 0.2)");
      grad.addColorStop(1, "rgba(2, 132, 199, 0.5)");
      ctx.fillStyle = grad;
      ctx.fillRect(c.x, c.y - 45, c.width, 75);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = c.x; x <= c.x + c.width; x += 18) {
        const wave = Math.sin(x * 0.04 + time * 3.5) * 3;
        if (x === c.x) ctx.moveTo(x, c.y + wave);
        else ctx.lineTo(x, c.y + wave);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderPlatforms(ctx) {
    ctx.save();
    for (const p of this.platforms) {
      if (p.type === "concrete") {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = "#334155";
        ctx.fillRect(p.x, p.y, p.width, 8);
      } else if (p.type === "steel") {
        ctx.fillStyle = "#273449";
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(p.x, p.y, p.width, 4);
      } else {
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = "#475569";
        ctx.fillRect(p.x, p.y, p.width, 5);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = 1;
        for (let gx = p.x + 12; gx < p.x + p.width; gx += 16) {
          ctx.beginPath();
          ctx.moveTo(gx, p.y + 5);
          ctx.lineTo(gx, p.y + p.height);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.width, p.height);
    }
    ctx.restore();
  }

  _renderTargets(ctx, time) {
    ctx.save();
    for (const t of this.targets) {
      const pulse = 1 + Math.sin(time * 4) * 0.12;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius * (t.surveyed ? 1 : pulse), 0, Math.PI * 2);
      ctx.fillStyle = t.surveyed ? "rgba(52, 211, 153, 0.2)" : "rgba(56, 189, 248, 0.2)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = t.surveyed ? "#34d399" : "#38bdf8";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = t.surveyed ? "#34d399" : "#38bdf8";
      ctx.fill();
    }
    ctx.restore();
  }
}
