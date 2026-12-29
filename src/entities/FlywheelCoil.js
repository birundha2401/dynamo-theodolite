export class FlywheelCoil {
  constructor(x, y, radius = 34, speed = 2.4) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.speed = speed;
    this.angle = 0;
    this.energized = true;
    this.fieldRadius = radius + 24;
  }

  update(dt, player) {
    const activeSpeed = this.energized ? this.speed : this.speed * 0.25;
    this.angle += activeSpeed * dt;

    if (!player || !this.energized) return;

    // Functional interaction: electromagnetic updraft/boost when player enters field
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < this.fieldRadius + player.radius) {
      player.vy = Math.min(player.vy, -360);
      player.vx += Math.sign(this.speed) * 140 * dt;
    }
  }

  render(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Electromagnetic field ring
    const pulse = 1 + Math.sin(time * 5) * 0.06;
    ctx.beginPath();
    ctx.arc(0, 0, this.fieldRadius * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = this.energized
      ? "rgba(245, 158, 11, 0.28)"
      : "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating flywheel rim & spokes
    ctx.save();
    ctx.rotate(this.angle);

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * this.radius, Math.sin(a) * this.radius);
      ctx.stroke();
    }
    ctx.restore();

    // Inner copper/amber coil core
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = this.energized ? "#f59e0b" : "#334155";
    if (this.energized) {
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 12;
    }
    ctx.fill();

    ctx.restore();
  }
}
