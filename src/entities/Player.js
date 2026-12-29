export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.speed = 290;
    this.jumpForce = -560;
    this.gravity = 1350;
    this.onGround = false;
    this.color = "#f59e0b";
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
  }

  update(dt, input, bounds, platforms = []) {
    let moveX = 0;
    if (input.isDown("KeyA") || input.isDown("ArrowLeft")) moveX -= 1;
    if (input.isDown("KeyD") || input.isDown("ArrowRight")) moveX += 1;

    this.vx = moveX * this.speed;

    if ((input.wasPressed("KeyW") || input.wasPressed("ArrowUp")) && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
    }

    this.vy += this.gravity * dt;

    // Horizontal move & collision
    this.x += this.vx * dt;
    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vx > 0) this.x = p.x - this.radius;
        else if (this.vx < 0) this.x = p.x + p.width + this.radius;
      }
    }

    // Vertical move & collision
    const prevBottom = this.y + this.radius;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vy >= 0 && prevBottom <= p.y + 12) {
          this.y = p.y - this.radius;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.height + this.radius;
          this.vy = 0;
        }
      }
    }

    if (this.y - this.radius < 0) {
      this.y = this.radius;
      this.vy = 0;
    }
  }

  _overlaps(p) {
    return (
      this.x + this.radius > p.x &&
      this.x - this.radius < p.x + p.width &&
      this.y + this.radius > p.y &&
      this.y - this.radius < p.y + p.height
    );
  }

  render(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.restore();
  }
}
