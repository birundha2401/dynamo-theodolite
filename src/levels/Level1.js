import { PolarityBlock } from "../entities/PolarityBlock.js";
import { FlywheelCoil } from "../entities/FlywheelCoil.js";

export class Level1 {
  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.spawn = { x: 110, y: 500 };

    // Collision-ready AABB platform areas
    this.platforms = [
      { x: 0, y: 560, width: 280, height: 160, type: "concrete" },
      { x: 350, y: 490, width: 190, height: 28, type: "grate" },
      { x: 610, y: 420, width: 210, height: 28, type: "grate" },
      { x: 890, y: 510, width: 160, height: 28, type: "steel" },
      { x: 1090, y: 440, width: 190, height: 280, type: "concrete" },
      { x: 430, y: 310, width: 150, height: 24, type: "grate" },
      { x: 740, y: 260, width: 170, height: 24, type: "grate" },
    ];

    // Deep chasm hazard zones between platforms
    this.chasms = [
      { x: 280, y: 690, width: 810, height: 30 },
    ];

    // Rotating hydroelectric turbines in the background
    this.turbines = [
      { x: 445, y: 610, radius: 78, speed: 1.4, blades: 8 },
      { x: 715, y: 590, radius: 92, speed: -1.1, blades: 10 },
      { x: 970, y: 625, radius: 70, speed: 1.7, blades: 8 },
    ];

    // Survey target beacons for the theodolite
    this.targets = [
      { id: "T-01", x: 445, y: 270, radius: 13, surveyed: false },
      { id: "T-02", x: 715, y: 380, radius: 13, surveyed: false },
      { id: "T-03", x: 825, y: 220, radius: 13, surveyed: false },
      { id: "T-04", x: 970, y: 470, radius: 13, surveyed: false },
      { id: "T-05", x: 1185, y: 400, radius: 13, surveyed: false },
    ];

    // Interactive positive (+) and negative (-) polarity blocks for multiple bridges
    this.blocks = [
      new PolarityBlock(200, 524, "+"),
      new PolarityBlock(370, 454, "-", 36, { minX: 355, maxX: 495, speed: 65 }),
      new PolarityBlock(650, 384, "+"),
      new PolarityBlock(775, 384, "-"),
      new PolarityBlock(930, 474, "+"),
      new PolarityBlock(1120, 404, "-"),
    ];

    // Rotating flywheel-coil assemblies
    this.flywheels = [
      new FlywheelCoil(590, 360, 30, 2.5),
      new FlywheelCoil(960, 380, 32, -2.5),
    ];

    // Fair, telegraphed turbine steam/arc hazards
    this.hazards = [
      { x: 465, y: 472, radius: 18, period: 3.6, activeRatio: 0.4 },
      { x: 760, y: 402, radius: 18, period: 4.0, activeRatio: 0.4 },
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

  _renderBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#0b111a");
    grad.addColorStop(0.65, "#111a26");
    grad.addColorStop(1, "#070b11");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle structural grid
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
    // Vertical penstock pipes
    const pipeXs = [190, 560, 860, 1170];
    for (const px of pipeXs) {
      ctx.fillStyle = "#182232";
      ctx.fillRect(px, 0, 26, this.height);
      ctx.fillStyle = "#233146";
      ctx.fillRect(px + 4, 0, 6, this.height);
      // Pipe flanges
      ctx.fillStyle = "#2d3b52";
      for (let y = 80; y < this.height; y += 140) {
        ctx.fillRect(px - 4, y, 34, 10);
      }
    }

    // Overhead steel beam
    ctx.fillStyle = "#1b2432";
    ctx.fillRect(0, 36, this.width, 22);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 58, this.width, 3);
    ctx.restore();
  }

  _renderTurbines(ctx, time) {
    for (const t of this.turbines) {
      ctx.save();
      ctx.translate(t.x, t.y);

      // Outer housing ring
      ctx.beginPath();
      ctx.arc(0, 0, t.radius + 10, 0, Math.PI * 2);
      ctx.fillStyle = "#0e1520";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#334155";
      ctx.stroke();

      // Rotating blades
      ctx.rotate(time * t.speed);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6;
      for (let i = 0; i < t.blades; i++) {
        const angle = (i * Math.PI * 2) / t.blades;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * t.radius, Math.sin(angle) * t.radius);
        ctx.stroke();
      }

      // Center hub
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#f59e0b";
      ctx.fill();
      ctx.restore();
    }
  }

  _renderChasmWater(ctx, time) {
    ctx.save();
    for (const c of this.chasms) {
      const grad = ctx.createLinearGradient(0, c.y - 40, 0, this.height);
      grad.addColorStop(0, "rgba(14, 165, 233, 0)");
      grad.addColorStop(0.5, "rgba(14, 165, 233, 0.18)");
      grad.addColorStop(1, "rgba(2, 132, 199, 0.45)");
      ctx.fillStyle = grad;
      ctx.fillRect(c.x, c.y - 40, c.width, 70);

      // Animated water surface line
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = c.x; x <= c.x + c.width; x += 18) {
        const wave = Math.sin(x * 0.04 + time * 3) * 3;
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
        // Industrial grate catwalk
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
}
