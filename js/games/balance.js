import { W, H, rand, skyFill, clouds, label, timeBar, rrect } from '../engine.js';
import { drawCharacter, FEET } from '../characters.js';

export default class Balance {
  static info = {
    id: 'balance', name: 'Teeter Peak', icon: '⚖️',
    desc: 'Stand on a wobbly plank high above the canyon. Gusts of wind will try to knock you off. Last 30 seconds!',
    sides: true,
    controls: 'Hold ← / → or press and hold the left / right half of the screen to lean.',
  };

  constructor(player) {
    this.p = player;
    this.t = 0; this.dur = 30;
    this.a = 0.03; this.av = 0;
    this.wind = 0; this.windTarget = 0; this.windT = 0; this.windNext = 1.5;
    this.kL = this.kR = this.pL = this.pR = false;
    this.pdown = false;
    this.fall = null;
    this.done = false; this.score = 0;
    this.streaks = Array.from({ length: 22 }, () => ({ x: rand(0, W), y: rand(60, 320), l: rand(15, 40) }));
  }

  onKey(code, down) {
    if (code === 'ArrowLeft' || code === 'KeyA') this.kL = down;
    if (code === 'ArrowRight' || code === 'KeyD') this.kR = down;
  }
  onPointer(type, x, y, id = 0) {
    this.ptrs ??= new Map();
    if (type === 'up') this.ptrs.delete(id);
    else if (type === 'down' || this.ptrs.has(id)) this.ptrs.set(id, x < W / 2 ? 'L' : 'R');
    const v = [...this.ptrs.values()];
    this.pL = v.includes('L');
    this.pR = v.includes('R');
  }
  get dir() { return (this.kL || this.pL ? -1 : 0) + (this.kR || this.pR ? 1 : 0); }

  finish(s) { this.score = s; this.done = true; }

  update(dt) {
    if (this.done) return;
    for (const s of this.streaks) {
      s.x += this.wind * 320 * dt;
      if (s.x > W + 50) s.x = -50; if (s.x < -50) s.x = W + 50;
    }
    if (this.fall) {
      const f = this.fall;
      f.t += dt; f.vy += 1100 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
      if (f.t > 1.3) this.finish(this.score);
      return;
    }
    this.t += dt;
    this.windT += dt;
    if (this.windT > this.windNext) {
      this.windT = 0;
      this.windNext = rand(0.9, 2.4);
      const strength = 0.5 + this.t * 0.05;
      this.windTarget = rand(-1, 1) * strength;
    }
    this.wind += (this.windTarget - this.wind) * Math.min(1, dt * 2);
    this.av += (Math.sin(this.a) * 2.5 + this.wind * 1.2 + this.dir * 3.0) * dt;
    this.av *= Math.exp(-1.2 * dt);
    this.a += this.av * dt;
    this.score = Math.round((Math.min(this.t, this.dur) / this.dur) * 100);
    if (Math.abs(this.a) > 0.65) {
      const side = Math.sign(this.a);
      this.fall = { t: 0, x: 360 + side * 40, y: 340 - 70, vx: side * 140, vy: -250, rot: this.a, vr: side * 6 };
    } else if (this.t >= this.dur) this.finish(100);
  }

  draw(ctx) {
    const t = this.t;
    skyFill(ctx, '#ffb88c', '#ffe7c2');
    clouds(ctx, t, 10, 0.75);
    // canyon
    ctx.fillStyle = '#5a2e1b';
    ctx.fillRect(0, 320, W, H - 320);
    ctx.fillStyle = '#c4672f';
    ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(170, 320); ctx.lineTo(140, H); ctx.lineTo(0, H); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 320); ctx.lineTo(550, 320); ctx.lineTo(580, H); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = '#d98a4e';
    ctx.fillRect(0, 316, 170, 8); ctx.fillRect(550, 316, 170, 8);
    // pillar
    ctx.fillStyle = '#a0522d';
    ctx.beginPath(); ctx.moveTo(360, 340); ctx.lineTo(332, H); ctx.lineTo(388, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a3c1e';
    ctx.beginPath(); ctx.moveTo(360, 338); ctx.lineTo(344, 365); ctx.lineTo(376, 365); ctx.closePath(); ctx.fill();

    // wind streaks
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.8, Math.abs(this.wind) * 0.6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const s of this.streaks) { ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - Math.sign(this.wind || 1) * s.l, s.y); }
    ctx.stroke();

    // plank + character
    ctx.save();
    ctx.translate(360, 340);
    ctx.rotate(this.a);
    rrect(ctx, -170, -14, 340, 14, 4);
    ctx.fillStyle = '#d9a35b'; ctx.fill();
    ctx.strokeStyle = '#7a4b1c'; ctx.lineWidth = 3; ctx.stroke();
    if (!this.fall) {
      const s = 64;
      const mood = Math.abs(this.a) > 0.4 ? 'wow' : this.dir ? 'determined' : 'happy';
      drawCharacter(ctx, this.p, 0, -14 - FEET * s, s, { t, mood, arms: 'out', rot: this.dir * 0.15 - this.a * 0.3, look: this.dir });
    }
    ctx.restore();
    if (this.fall) drawCharacter(ctx, this.p, this.fall.x, this.fall.y, 64, { t, mood: 'wow', arms: 'up', rot: this.fall.rot });

    // HUD
    timeBar(ctx, 1 - this.t / this.dur);
    label(ctx, `${Math.max(0, this.dur - this.t).toFixed(1)}s`, W / 2, 52, { size: 22 });
    const wdir = this.wind > 0.15 ? 'WIND →' : this.wind < -0.15 ? '← WIND' : 'calm';
    label(ctx, wdir, W / 2, 82, { size: 18, color: '#fff3c4' });
    ctx.globalAlpha = 0.35;
    label(ctx, '◀ LEAN', 80, H - 40, { size: 26 });
    label(ctx, 'LEAN ▶', W - 80, H - 40, { size: 26 });
    ctx.globalAlpha = 1;
  }
}
