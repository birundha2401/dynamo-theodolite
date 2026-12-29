export class AlignmentSystem {
  constructor() {
    this.connections = [];
    this.alignedPairs = 0;
  }

  update(blocks = []) {
    this.connections = [];
    this.alignedPairs = 0;

    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i];
        const b = blocks[j];

        const dy = Math.abs(a.y - b.y);
        const dx = Math.abs(a.x + a.width / 2 - (b.x + b.width / 2));

        // Check if blocks are on the same horizontal level and within range
        if (dy <= 10 && dx <= 180) {
          const isValid = a.polarity !== b.polarity;
          if (isValid) {
            this.alignedPairs += 1;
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

      // Connection beam
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = color;
      ctx.lineWidth = isValid ? 3 : 2 + Math.sin(time * 10) * 1;
      ctx.setLineDash(isValid ? [] : [6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Status pill
      ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = color;
      ctx.fillText(label, midX, midY - 8);
    }
    ctx.restore();
  }
}
