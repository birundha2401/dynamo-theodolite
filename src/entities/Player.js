export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;

    // Movement tuning
    this.maxSpeed = 300;
    this.accel = 2400;
    this.friction = 2200;
    this.jumpForce = -570;
    this.gravity = 1400;
    this.maxFallSpeed = 820;

    // Feel helpers
    this.onGround = false;
    this.coyoteTimer = 0;
    this.coyoteDuration = 0.09;
    this.jumpBufferTimer = 0;
    this.jumpBufferDuration = 0.1;

    this.facing = 1;
    this.color = "#f59e0b";

    // Health & recovery
    this.maxHealth = 3;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
    this.invulnDuration = 1.5;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
  }

  takeDamage(amount = 1, knockbackX = 0, knockbackY = -280) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = this.invulnDuration;
    this.vx = knockbackX;
    this.vy = knockbackY;
    return true;
  }

  update(dt, input, bounds, platforms = []) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    // Horizontal input
    let moveDir = 0;
    if (input.isDown("KeyA") || input.isDown("ArrowLeft")) moveDir -= 1;
    if (input.isDown("KeyD") || input.isDown("ArrowRight")) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * this.accel * dt;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = moveDir * this.maxSpeed;
      }
    } else {
      const drop = this.friction * dt;
      if (Math.abs(this.vx) <= drop) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * drop;
      }
    }

    // Jump buffering & coyote time
    if (input.wasPressed("KeyW") || input.wasPressed("ArrowUp")) {
      this.jumpBufferTimer = this.jumpBufferDuration;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.onGround) {
      this.coyoteTimer = this.coyoteDuration;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Gravity
    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    // Horizontal movement & platform collision
    this.x += this.vx * dt;
    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vx > 0) {
          this.x = p.x - this.radius;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = p.x + p.width + this.radius;
          this.vx = 0;
        }
      }
    }

    // Clamp to horizontal game boundaries
    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.vx = 0;
    } else if (this.x + this.radius > bounds.width) {
      this.x = bounds.width - this.radius;
      this.vx = 0;
    }

    // Vertical movement & platform collision
    const prevBottom = this.y + this.radius;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vy >= 0 && prevBottom <= p.y + 14) {
          this.y = p.y - this.radius;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.height + this.radius;
          this.vy = 0;
        }
      }
    }

    // Clamp to top game boundary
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
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      return; // Blink during recovery invulnerability
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Body
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 12;
    ctx.fill();

    // Inner core & directional visor
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(this.facing * 5, -2, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#0b0e13";
    ctx.fill();

    ctx.restore();
  }
}
