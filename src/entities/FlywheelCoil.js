export class FlywheelCoil {
  constructor(x, y, radius = 34, speed = 2.4, unstable = false) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.baseSpeed = speed;
    this.speed = speed;
    this.angle = 0;
    this.energized = true;
    this.unstable = unstable;
    this._phase = 0;
    this.fieldRadius = radius + 24;
    this.torqueRadius = radius + 110;
    this.torqueStrength = 190;
    this.torqueAffectedBlocks = [];
  }

  update(dt, player, blocks = []) {
    if (this.unstable) {
      this._phase += dt * 1.4;
      // Oscillate speed & reverse direction periodically
      this.speed = this.baseSpeed * Math.cos(this._phase);
    }

    const activeSpeed = this.energized ? this.speed : this.speed * 0.25;
    this.angle += activeSpeed * dt;
    this.torqueAffectedBlocks = [];

    if (!this.energized) return;

    // Backspin torque affects nearby polarity blocks' positioning & alignment
    for (const block of blocks) {
      if (block.isGrabbed) continue;
      const bx = block.x + block.width / 2;
      const by = block.y + block.height / 2;
      const dist = Math.hypot(bx - this.x, by - this.y);
      if (dist <= this.torqueRadius) {
        block.vx += Math.sign(this.speed) * this.torqueStrength * dt;
        this.torqueAffectedBlocks.push(block);
      }
    }

    if (!player) return;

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
    const reversing = this.unstable && Math.abs(this.speed) < Math.abs(this.baseSpeed) * 0.35;
    ctx.fillStyle = !this.energized ? "#334155" : reversing ? "#ef4444" : "#f59e0b";
    if (this.energized) {
      ctx.shadowColor = reversing ? "#ef4444" : "#f59e0b";
      ctx.shadowBlur = 12;
    }
    ctx.fill();

    if (this.unstable) {
      ctx.shadowBlur = 0;
      ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillStyle = reversing ? "#ef4444" : "#f59e0b";
      ctx.textAlign = "center";
      ctx.fillText(reversing ? "REVERSING" : "UNSTABLE", 0, -this.radius - 10);
    }

    ctx.restore();

    // Visual feedback for backspin torque affecting blocks
    if (this.torqueAffectedBlocks.length > 0) {
      ctx.save();
      for (const block of this.torqueAffectedBlocks) {
        const bx = block.x + block.width / 2;
        const by = block.y + block.height / 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = "rgba(251, 146, 60, 0.7)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.fillStyle = "#fb923c";
        ctx.textAlign = "center";
        ctx.fillText("BACKSPIN TORQUE", bx, block.y - 8);
      }
      ctx.restore();
    }
  }
}
