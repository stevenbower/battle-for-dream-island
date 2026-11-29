import { W, H, clamp, label, rrect, updatePops, drawPops } from '../engine.js';
import { drawCharacter, FEET } from '../characters.js';

const GOAL = 20;

export default class Stack {
  static info = {
    id: 'stack', name: 'Sky Stack', icon: '📦',
    desc: `Build a tower of crates ${GOAL} high. Drop each crate right on top of the last one. Any overhang gets chopped off!`,
    controls: 'Tap, click or press Space to drop the crate.',
  };

  constructor(player) {
    this.p = player;
    this.t = 0;
    this.bh = 22; this.base = 470;
    this.blocks = [{ x: (W - 220) / 2, w: 220, hue: 30 }];
    this.level = 0; this.cam = 0;
    this.debris = []; this.pops = [];
    this.failed = 0; this.ending = 0; this.cheer = 0;
    this.done = false; this.score = 0;
    this.newMover();
  }

  newMover() {
    const top = this.blocks[this.blocks.length - 1];
    const fromLeft = this.blocks.length % 2 === 0;
    this.m = {
      w: top.w, x: fromLeft ? 0 : W - top.w, dir: fromLeft ? 1 : -1,
      speed: 230 + this.level * 14, hue: (30 + this.blocks.length * 27) % 360,
    };
  }
  yOf(i) { return this.base - (i + 1) * this.bh; }

  drop() {
    if (!this.m || this.done) return;
    const top = this.blocks[this.blocks.length - 1], m = this.m;
    const y = this.yOf(this.blocks.length);
    const L = Math.max(m.x, top.x), R = Math.min(m.x + m.w, top.x + top.w);
    const ov = R - L;
    this.m = null;
    if (ov <= 0) {
      this.debris.push({ x: m.x, w: m.w, y, vy: 0, hue: m.hue, rot: 0, vr: m.dir * 1.5 });
      this.failed = 0.001;
      return;
    }
    if (Math.abs(m.x - top.x) < 6) {
      this.blocks.push({ x: top.x, w: top.w, hue: m.hue });
      this.pops.push({ text: 'PERFECT!', x: W / 2, y: y - 10 + this.cam, life: 0.9, color: '#ffe14d' });
    } else {
      this.blocks.push({ x: L, w: ov, hue: m.hue });
      const left = m.x < top.x;
      this.debris.push({ x: left ? m.x : R, w: m.w - ov, y, vy: 0, hue: m.hue, rot: 0, vr: left ? -2 : 2 });
    }
    this.level++;
    this.cheer = 0.5;
    this.score = Math.min(100, this.level * 5);
    if (this.level >= GOAL) this.ending = 1.2;
    else this.newMover();
  }

  onKey(code, down) { if (down && (code === 'Space' || code === 'Enter' || code === 'ArrowDown')) this.drop(); }
  onPointer(type) { if (type === 'down') this.drop(); }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    if (this.cheer > 0) this.cheer -= dt;
    const m = this.m;
    if (m) {
      m.x += m.dir * m.speed * dt;
      if (m.x < 0) { m.x = 0; m.dir = 1; }
      if (m.x + m.w > W) { m.x = W - m.w; m.dir = -1; }
    }
    for (const d of this.debris) { d.vy += 900 * dt; d.y += d.vy * dt; d.rot += d.vr * dt; }
    const camT = Math.max(0, (this.blocks.length - 12) * this.bh);
    this.cam += (camT - this.cam) * Math.min(1, dt * 5);
    this.pops = updatePops(this.pops, dt);
    if (this.failed) { this.failed += dt; if (this.failed > 1.2) this.done = true; }
    if (this.ending) { this.ending -= dt; if (this.ending <= 0) { this.score = 100; this.done = true; } }
  }

  crate(ctx, x, y, w, h, hue) {
    rrect(ctx, x, y, w, h, 4);
    ctx.fillStyle = `hsl(${hue} 70% 62%)`; ctx.fill();
    ctx.strokeStyle = `hsl(${hue} 60% 28%)`; ctx.lineWidth = 3; ctx.stroke();
    if (w > 16) {
      ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + w - 6, y + h - 6); ctx.moveTo(x + w - 6, y + 6); ctx.lineTo(x + 6, y + h - 6);
      ctx.lineWidth = 2; ctx.stroke();
    }
  }

  draw(ctx) {
    const h = clamp(this.level / GOAL, 0, 1);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `hsl(${215 - h * 20} 70% ${62 - h * 45}%)`);
    g.addColorStop(1, `hsl(200 80% ${85 - h * 40}%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (h > 0.4) {
      ctx.fillStyle = `rgba(255,255,255,${(h - 0.4) * 1.5})`;
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 89) % W, (i * 41) % 380, 2, 2);
    }
    ctx.save();
    ctx.translate(0, this.cam);
    ctx.fillStyle = '#4fae57'; ctx.fillRect(0, this.base, W, 200);
    this.blocks.forEach((b, i) => this.crate(ctx, b.x, this.yOf(i - 1) - this.bh, b.w, this.bh, b.hue));
    if (this.m) this.crate(ctx, this.m.x, this.yOf(this.blocks.length), this.m.w, this.bh, this.m.hue);
    for (const d of this.debris) {
      ctx.save(); ctx.translate(d.x + d.w / 2, d.y + this.bh / 2); ctx.rotate(d.rot);
      this.crate(ctx, -d.w / 2, -this.bh / 2, d.w, this.bh, d.hue); ctx.restore();
    }
    ctx.restore();
    drawPops(ctx, this.pops);

    // cheering contestant on a cloud, top-left
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(80, 140, 46, 15, 0, 0, 7); ctx.fill();
    const s = 40;
    const hop = this.cheer > 0 ? Math.sin((this.cheer / 0.5) * Math.PI) * 14 : 0;
    drawCharacter(ctx, this.p, 80, 135 - FEET * s - hop, s, {
      t: this.t, arms: this.cheer > 0 || this.ending ? 'up' : 'down',
      mood: this.failed ? 'sad' : this.cheer > 0 ? 'grin' : 'happy', look: 1,
    });

    label(ctx, `Height ${this.level} / ${GOAL}`, W / 2, 40, { size: 26 });
  }
}
