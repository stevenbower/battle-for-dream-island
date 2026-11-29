import { W, H, rand, pick, skyFill, clouds, sea, palm, label, timeBar, rrect } from '../engine.js';
import { drawCharacter, FEET } from '../characters.js';

export default class Hurdle {
  static info = {
    id: 'hurdle', name: 'Log Leap', icon: '🪵',
    desc: 'Sprint down the beach and jump over the logs and boulders. You have 3 hearts, and it speeds up the longer you last.',
    controls: 'Tap, Space or ↑ to jump.',
  };

  constructor(player) {
    this.p = player;
    this.t = 0; this.dur = 40;
    this.ground = 400;
    this.px = 130; this.py = 0; this.vy = 0;
    this.obs = []; this.dist = 0; this.nextGap = 300; this.scroll = 0;
    this.hearts = 3; this.inv = 0;
    this.done = false; this.score = 0;
  }

  get onGround() { return this.py >= 0; }
  jump() { if (this.onGround) this.vy = -680; }
  onKey(code, down) { if (down && (code === 'Space' || code === 'ArrowUp' || code === 'KeyW')) this.jump(); }
  onPointer(type) { if (type === 'down') this.jump(); }

  calc() { return Math.round((Math.min(this.t, this.dur) / this.dur) * 70 + this.hearts * 10); }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    const speed = 260 + this.t * 6;
    this.scroll += speed * dt;
    this.vy += 2000 * dt;
    this.py = Math.min(0, this.py + this.vy * dt);
    if (this.py >= 0) this.vy = 0;
    if (this.inv > 0) this.inv -= dt;

    this.dist += speed * dt;
    if (this.dist >= this.nextGap) {
      this.dist = 0;
      this.nextGap = speed * rand(0.95, 1.9);
      const kind = pick(['log', 'log', 'rock', 'double']);
      const dims = { log: [50, 32], rock: [40, 46], double: [88, 30] }[kind];
      this.obs.push({ x: W + 20, w: dims[0], h: dims[1], kind });
    }
    for (const o of this.obs) o.x -= speed * dt;
    this.obs = this.obs.filter((o) => o.x + o.w > -20);

    if (this.inv <= 0) {
      const footY = this.ground + this.py;
      for (const o of this.obs) {
        const overlapX = this.px + 16 > o.x + 4 && this.px - 16 < o.x + o.w - 4;
        const overlapY = footY > this.ground - o.h + 6;
        if (overlapX && overlapY) {
          this.hearts--;
          this.inv = 1.2;
          if (this.hearts <= 0) { this.score = this.calc(); this.done = true; return; }
          break;
        }
      }
    }
    this.score = this.calc();
    if (this.t >= this.dur) this.done = true;
  }

  draw(ctx) {
    const t = this.t;
    skyFill(ctx, '#6ec6f5', '#d8f3ff', 300);
    clouds(ctx, t, 18);
    sea(ctx, 260, t, 100);
    for (let i = 0; i < 5; i++) {
      const x = ((i * 190 - this.scroll * 0.3) % 950 + 950) % 950 - 80;
      palm(ctx, x, 370, 0.8, t);
    }
    ctx.fillStyle = '#f3d79b';
    ctx.fillRect(0, 350, W, H - 350);
    ctx.fillStyle = '#e4c27f';
    for (let i = 0; i < 20; i++) {
      const x = ((i * 76 - this.scroll) % 1520 + 1520) % 1520 - 20;
      ctx.beginPath(); ctx.ellipse(x, 425 + (i % 3) * 25, 10, 3, 0, 0, 7); ctx.fill();
    }

    for (const o of this.obs) {
      const y = this.ground - o.h;
      if (o.kind === 'rock') {
        ctx.beginPath(); ctx.moveTo(o.x, this.ground); ctx.lineTo(o.x + 4, y + 12); ctx.lineTo(o.x + 18, y); ctx.lineTo(o.x + o.w - 4, y + 10); ctx.lineTo(o.x + o.w, this.ground); ctx.closePath();
        ctx.fillStyle = '#8c8c96'; ctx.fill(); ctx.strokeStyle = '#2f2f38'; ctx.lineWidth = 3; ctx.stroke();
      } else {
        const n = o.kind === 'double' ? 2 : 1;
        const lw = o.w / n;
        for (let k = 0; k < n; k++) {
          rrect(ctx, o.x + k * lw, y, lw, o.h, o.h / 2);
          ctx.fillStyle = '#9b6232'; ctx.fill(); ctx.strokeStyle = '#4d2c10'; ctx.lineWidth = 3; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(o.x + k * lw + lw - o.h / 2, y + o.h / 2, o.h / 4, o.h / 2.4, 0, 0, 7);
          ctx.fillStyle = '#d8a46b'; ctx.fill(); ctx.stroke();
        }
      }
    }

    const s = 54;
    if (!(this.inv > 0 && Math.floor(this.inv * 12) % 2)) {
      drawCharacter(ctx, this.p, this.px, this.ground + this.py - FEET * s, s, {
        t, walk: this.onGround, arms: this.onGround ? 'down' : 'out',
        mood: this.inv > 0 ? 'wow' : 'determined', look: 1,
      });
    }

    timeBar(ctx, 1 - this.t / this.dur);
    label(ctx, '♥'.repeat(this.hearts) + '♡'.repeat(3 - this.hearts), 20, 55, { size: 28, color: '#ff5d73', align: 'left' });
    label(ctx, `${Math.max(0, this.dur - this.t).toFixed(0)}s`, W - 20, 55, { size: 22, align: 'right' });
  }
}
