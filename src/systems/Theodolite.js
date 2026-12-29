export class Theodolite {
  constructor() {
    this.angle = -Math.PI / 6; // Initial upward-right angle
    this.rotateSpeed = 2.2; // radians per second
    this.maxRange = 520;
    this.hitPoint = null;
    this.lockedTarget = null;
  }

  update(dt, input, player, platforms = [], targets = []) {
    if (input.isDown("KeyQ")) {
      this.angle -= this.rotateSpeed * dt;
    }
    if (input.isDown("KeyE")) {
      this.angle += this.rotateSpeed * dt;
    }

    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);

    let closestDist = this.maxRange;
    this.lockedTarget = null;

    // Check ray against platforms
    for (const p of platforms) {
      const dist = this._rayRect(player.x, player.y, dx, dy, p);
      if (dist !== null && dist < closestDist) {
        closestDist = dist;
      }
    }

    // Check ray against survey targets
    for (const t of targets) {
      if (t.surveyed) continue;
      const dist = this._rayCircle(player.x, player.y, dx, dy, t.x, t.y, t.radius + 4);
      if (dist !== null && dist < closestDist) {
        closestDist = dist;
        this.lockedTarget = t;
      }
    }

    this.hitPoint = {
      x: player.x + dx * closestDist,
      y: player.y + dy * closestDist,
      dist: closestDist,
    };

    // Survey / lock target
    if (this.lockedTarget && (input.wasPressed("KeyF") || input.wasPressed("Enter"))) {
      this.lockedTarget.surveyed = true;
      return this.lockedTarget;
    }

    return null;
  }

  _rayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    if (t1 >= 0) return t1;
    if (t2 >= 0) return t2;
    return null;
  }

  _rayRect(ox, oy, dx, dy, rect) {
    const invX = dx !== 0 ? 1 / dx : Infinity;
    const invY = dy !== 0 ? 1 / dy : Infinity;

    const t1 = (rect.x - ox) * invX;
    const t2 = (rect.x + rect.width - ox) * invX;
    const t3 = (rect.y - oy) * invY;
    const t4 = (rect.y + rect.height - oy) * invY;

    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

    if (tmax < 0 || tmin > tmax) return null;
    return tmin >= 0 ? tmin : null;
  }

  render(ctx, player) {
    if (!this.hitPoint) return;

    ctx.save();

    // Sightline laser
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(this.hitPoint.x, this.hitPoint.y);
    ctx.strokeStyle = this.lockedTarget
      ? "rgba(52, 211, 153, 0.85)"
      : "rgba(56, 189, 248, 0.65)";
    ctx.lineWidth = this.lockedTarget ? 2.5 : 1.5;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Scope ring around player
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 9, this.angle - 0.35, this.angle + 0.35);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // End reticle
    ctx.beginPath();
    ctx.arc(this.hitPoint.x, this.hitPoint.y, this.lockedTarget ? 10 : 5, 0, Math.PI * 2);
    ctx.strokeStyle = this.lockedTarget ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Degree readout near player
    const deg = (((this.angle * 180) / Math.PI) % 360 + 360) % 360;
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`${Math.round(deg).toString().padStart(3, "0")}°`, player.x + 22, player.y - 20);

    ctx.restore();
  }
}
