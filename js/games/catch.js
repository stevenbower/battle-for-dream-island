import { W, H, clamp, rand, skyFill, label, timeBar, starPath, updatePops, drawPops } from '../engine.js';
import { drawCharacter, FEET } from '../characters.js';

export default class Catch {
  static info = {
    id: 'catch', name: 'Starfall Snatch', icon: '⭐',
    desc: 'Stars are raining down on the island. Catch as many as you can in 30 seconds, and dodge the falling rocks!',
    sides: true,
    controls: 'Drag or move the pointer, or use ← / →, to run.',
  };

  constructor(player) {
    this.p = player;
    this.t = 0; this.dur = 30;
    this.x = W / 2; this.targetX = null;
    this.kL = this.kR = false;
    this.items = []; this.spawn = 0.5;
    this.points = 0; this.stun = 0; this.moving = false;
    this.pops = [];
    this.done = false; this.score = 0;
    this.groundY = 450;
  }

  onKey(code, down) {
    if (code === 'ArrowLeft' || code === 'KeyA') this.kL = down;
    if (code === 'ArrowRight' || code === 'KeyD') this.kR = down;
    if (down) this.targetX = null;
  }
  onPointer(type, x) { if (type !== 'up') this.targetX = x; }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    if (this.t >= this.dur) { this.done = true; return; }
    const speed = 460;
    const before = this.x;
    if (this.stun > 0) this.stun -= dt;
    else {
      const dir = (this.kR ? 1 : 0) - (this.kL ? 1 : 0);
      if (dir) this.x += dir * speed * dt;
      else if (this.targetX != null) this.x += clamp(this.targetX - this.x, -speed * 1.4 * dt, speed * 1.4 * dt);
    }
    this.x = clamp(this.x, 30, W - 30);
    this.moving = Math.abs(this.x - before) > 0.5;

    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = Math.max(0.18, 0.5 - this.t * 0.011);
      const r = Math.random();
      const type = r < 0.07 ? 'gold' : r < 0.29 + this.t * 0.005 ? 'rock' : 'star';
      this.items.push({ x: rand(20, W - 20), y: -20, vy: rand(160, 240) + this.t * 5, type, rot: rand(0, 6) });
    }
    const catchY = this.groundY - FEET * 56 - 20;
    for (const it of this.items) {
      it.y += it.vy * dt;
      it.rot += dt * 2;
      if (!it.gone && Math.abs(it.x - this.x) < 38 && it.y > catchY - 25 && it.y < catchY + 40) {
        it.gone = true;
        if (it.type === 'rock') {
          this.points = Math.max(0, this.points - 2);
          this.stun = 0.7;
          this.pops.push({ text: '-2 OUCH!', x: it.x, y: it.y, life: 0.9, color: '#ff8080' });
        } else {
          const v = it.type === 'gold' ? 3 : 1;
          this.points += v;
          this.pops.push({ text: `+${v}`, x: it.x, y: it.y, life: 0.7, color: v > 1 ? '#ffe14d' : '#fff' });
        }
      }
    }
    this.items = this.items.filter((i) => !i.gone && i.y < H + 30);
    this.pops = updatePops(this.pops, dt);
    this.score = Math.min(100, Math.round((this.points * 100) / 40));
  }

  draw(ctx) {
    const t = this.t;
    skyFill(ctx, '#1f2a6b', '#7a5fc0');
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % W, (i * 53) % 400, 2, 2);
    ctx.fillStyle = '#3f9b4a';
    ctx.fillRect(0, this.groundY, W, H - this.groundY);
    ctx.fillStyle = '#56c45f';
    ctx.fillRect(0, this.groundY, W, 8);

    for (const it of this.items) {
      if (it.type === 'rock') {
        ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
        ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-6, -16); ctx.lineTo(12, -12); ctx.lineTo(17, 4); ctx.lineTo(6, 15); ctx.lineTo(-12, 12); ctx.closePath();
        ctx.fillStyle = '#7d7d86'; ctx.fill(); ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      } else {
        const r = it.type === 'gold' ? 20 : 15;
        starPath(ctx, it.x, it.y, r, it.rot);
        ctx.fillStyle = it.type === 'gold' ? '#ffb800' : '#fff36b';
        ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.stroke();
      }
    }
    const s = 56;
    const stunned = this.stun > 0;
    drawCharacter(ctx, this.p, this.x, this.groundY - FEET * s, s, {
      t, walk: this.moving, arms: stunned ? 'down' : 'up', mood: stunned ? 'sad' : 'grin',
      rot: stunned ? Math.sin(t * 30) * 0.1 : 0,
    });
    drawPops(ctx, this.pops);

    timeBar(ctx, 1 - this.t / this.dur);
    label(ctx, `★ ${this.points}`, W / 2, 55, { size: 28, color: '#fff36b' });
  }
}
