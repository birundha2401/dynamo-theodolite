export class PolarityBlock {
  constructor(x, y, polarity = "+", size = 36, patrol = null) {
    this.x = x;
    this.y = y;
    this.width = size;
    this.height = size;
    this.polarity = polarity === "-" ? "-" : "+";
    this.vx = 0;
    this.vy = 0;
    this.gravity = 1350;
    this.onGround = false;
    this.isGrabbed = false;
    this.patrol = patrol ? { ...patrol, dir: 1 } : null;
  }

  update(dt, bounds, platforms = []) {
    if (this.patrol && !this.isGrabbed) {
      this.x += this.patrol.dir * this.patrol.speed * dt;
      if (this.x <= this.patrol.minX) {
        this.x = this.patrol.minX;
        this.patrol.dir = 1;
      } else if (this.x >= this.patrol.maxX) {
        this.x = this.patrol.maxX;
        this.patrol.dir = -1;
      }
    }

    this.vy += this.gravity * dt;

    // Horizontal move
    this.x += this.vx * dt;
    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));

    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vx > 0) this.x = p.x - this.width;
        else if (this.vx < 0) this.x = p.x + p.width;
        this.vx = 0;
      }
    }

    // Dampen horizontal velocity when not pushed
    this.vx *= 0.8;
    if (Math.abs(this.vx) < 2) this.vx = 0;

    // Vertical move
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vy >= 0 && prevBottom <= p.y + 18) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.height;
          this.vy = 0;
        }
      }
    }
  }

  _overlaps(p) {
    return (
      this.x + this.width > p.x &&
      this.x < p.x + p.width &&
      this.y + this.height > p.y &&
      this.y < p.y + p.height
    );
  }

  render(ctx) {
    const isPos = this.polarity === "+";
    const accent = isPos ? "#f97316" : "#38bdf8";
    const fill = isPos ? "rgba(249, 115, 22, 0.22)" : "rgba(56, 189, 248, 0.22)";

    ctx.save();

    // Patrol track indicator for moving blocks
    if (this.patrol) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(this.patrol.minX, this.y + this.height + 3);
      ctx.lineTo(this.patrol.maxX + this.width, this.y + this.height + 3);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Block body
    ctx.fillStyle = "#161e2b";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = fill;
    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

    // Border (highlighted when grabbed)
    ctx.strokeStyle = this.isGrabbed ? "#facc15" : accent;
    ctx.lineWidth = this.isGrabbed ? 3 : 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Polarity symbol (+ or -)
    ctx.fillStyle = accent;
    ctx.font = "800 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.polarity, this.x + this.width / 2, this.y + this.height / 2 + 1);

    ctx.restore();
  }
}
