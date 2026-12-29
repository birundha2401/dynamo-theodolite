export class AlignmentSystem {
  constructor() {
    this.connections = [];
    this.laserBridges = [];
    this.alignedPairs = 0;
  }

  getLaserBridges() {
    return this.laserBridges;
  }

  update(blocks = []) {
    this.connections = [];
    this.laserBridges = [];
    this.alignedPairs = 0;

    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i];
        const b = blocks[j];

        const dy = Math.abs(a.y - b.y);
        const dx = Math.abs(a.x + a.width / 2 - (b.x + b.width / 2));

        // Check if blocks are on the same horizontal level and within bridge range
        if (dy <= 24 && dx <= 420) {
          const isValid = a.polarity !== b.polarity;
          if (isValid) {
            this.alignedPairs += 1;
            const left = a.x < b.x ? a : b;
            const right = a.x < b.x ? b : a;
            const bridgeX = left.x + left.width;
            const bridgeW = Math.max(0, right.x - bridgeX);
            if (bridgeW > 0) {
              this.laserBridges.push({
                x: bridgeX,
                y: Math.min(left.y, right.y) + 12,
                width: bridgeW,
                height: 12,
                type: "laser",
              });
            }
          }
          this.connections.push({ a, b, isValid });
        }
      }
    }
  }

  render(ctx, time) {
    if (this.connections.length === 0) return;

    ctx.save();
    for (const { a, b, isValid } of this.connections) {
      const ax = a.x + a.width / 2;
      const ay = a.y + a.height / 2;
      const bx = b.x + b.width / 2;
      const by = b.y + b.height / 2;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2;

      const color = isValid ? "#34d399" : "#ef4444";
      const label = isValid ? "ALIGNED" : "MISALIGNED";

      // Connection beam / laser bridge pathway
      if (isValid) {
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(52, 211, 153, 0.28)";
        const leftX = Math.min(ax, bx);
        const spanW = Math.abs(bx - ax);
        ctx.fillRect(leftX, Math.min(a.y, b.y) + 12, spanW, 12);
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = color;
      ctx.lineWidth = isValid ? 3.5 : 2 + Math.sin(time * 10) * 1;
      ctx.setLineDash(isValid ? [] : [6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Status pill
      ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = color;
      ctx.fillText(isValid ? "LASER BRIDGE ACTIVE" : label, midX, midY - 10);
    }
    ctx.restore();
  }
}
