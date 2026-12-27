// Juicy 60fps canvas particle bursts, row-clear flash sweeps, & floating "+250" score popups
export class ParticleSystem {
  constructor() {
    this.items = [];
    this.popups = [];
    this.sweeps = [];
  }

  burst(x, y, color, count = 12, speed = 135) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const spd = speed * (0.4 + Math.random() * 0.85);
      this.items.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 42,
        size: 2.5 + Math.random() * 3.8,
        color,
        life: 0.35 + Math.random() * 0.32,
        maxLife: 0.67
      });
    }
  }

  rowSweep(y, width, color = '#ffffff') {
    this.sweeps.push({ y, width, color, life: 0.24, maxLife: 0.24 });
    for (let x = 8; x < width; x += 14) {
      this.burst(x, y, color, 4, 95);
    }
  }

  floatText(x, y, text, color = '#fde047') {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9
    });
  }

  update(dt) {
    const s = dt / 1000;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= s;
      if (p.life <= 0) { this.items.splice(i, 1); continue; }
      p.vy += 340 * s;
      p.x += p.vx * s;
      p.y += p.vy * s;
    }
    for (let i = this.sweeps.length - 1; i >= 0; i--) {
      this.sweeps[i].life -= s;
      if (this.sweeps[i].life <= 0) this.sweeps.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= s;
      pop.y -= 38 * s;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  draw(ctx) {
    ctx.save();
    for (const sw of this.sweeps) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.globalAlpha = a * 0.75;
      ctx.fillStyle = sw.color;
      const h = 10 + (1 - a) * 14;
      ctx.fillRect(0, sw.y - h / 2, sw.width, h);
    }
    for (const p of this.items) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    for (const pop of this.popups) {
      const a = Math.min(1, (pop.life / pop.maxLife) * 1.4);
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = '900 14px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }
}
