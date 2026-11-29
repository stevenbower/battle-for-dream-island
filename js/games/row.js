import { W, H, clamp, rand, shuffle, sea, palm, label, rrect, islandShape } from '../engine.js';
import { drawCharacter, CHARACTERS } from '../characters.js';

const LANES = [128, 203, 278, 353];
const X_START = 60, X_END = 590;

export default class Row {
  static info = {
    id: 'row', name: 'Raft Rally', icon: '🛶',
    desc: 'Race your raft across the lagoon to the finish island. Alternate left and right paddle strokes to build speed. Hitting the same side twice makes you splash!',
    sides: true,
    controls: 'Alternate ← and →, or tap the left and right halves of the screen.',
  };

  constructor(player, rivals = []) {
    this.p = player;
    let others = rivals.filter((c) => c.id !== player.id).slice(0, 3);
    if (others.length < 3) {
      const pool = shuffle(CHARACTERS.filter((c) => c.id !== player.id && !others.includes(c)));
      others = [...others, ...pool.slice(0, 3 - others.length)];
    }
    const racers = [player, ...others].map((ch, i) => ({
      ch, isPlayer: i === 0, d: 0, v: 0, base: rand(5.2, 7.8), phase: rand(0, 6), fin: null, paddle: 0,
    }));
    this.racers = shuffle(racers);
    this.me = this.racers.find((r) => r.isPlayer);
    this.t = 0; this.dur = 30; this.last = null; this.splash = 0; this.endT = 0;
    this.done = false; this.score = 0;
  }

  stroke(side) {
    const me = this.me;
    if (me.fin != null) return;
    if (side !== this.last) {
      me.v = Math.min(me.v + 1.5, 14);
      me.paddle = side === 'L' ? -1 : 1;
      this.last = side;
    } else {
      me.v *= 0.8;
      this.splash = 0.3;
    }
  }
  onKey(code, down) {
    if (!down) return;
    if (code === 'ArrowLeft' || code === 'KeyA') this.stroke('L');
    if (code === 'ArrowRight' || code === 'KeyD') this.stroke('R');
  }
  onPointer(type, x) { if (type === 'down') this.stroke(x < W / 2 ? 'L' : 'R'); }

  update(dt) {
    if (this.done) return;
    this.t += dt;
    if (this.splash > 0) this.splash -= dt;
    for (const r of this.racers) {
      if (r.fin != null) continue;
      if (r.isPlayer) r.v *= Math.exp(-1.1 * dt);
      else { r.v = r.base + Math.sin(this.t * 2 + r.phase) * 1.2; r.paddle = Math.sin(this.t * 7 + r.phase); }
      r.d += r.v * dt;
      r.paddle *= Math.exp(-4 * dt);
      if (r.d >= 100) { r.d = 100; r.fin = this.t; }
    }
    const me = this.me;
    if (me.fin != null) {
      this.score = clamp(Math.round(((30 - me.fin) / 22) * 100), 0, 100);
      this.endT += dt;
      if (this.endT > 1) this.done = true;
    } else {
      this.score = Math.round((me.d / 100) * 25);
      if (this.t >= this.dur) this.done = true;
    }
  }

  place() {
    return 1 + this.racers.filter((r) => r !== this.me && (r.fin != null ? (this.me.fin == null || r.fin < this.me.fin) : r.d > this.me.d)).length;
  }

  draw(ctx) {
    const t = this.t;
    ctx.fillStyle = '#9fe3ff'; ctx.fillRect(0, 0, W, 80);
    sea(ctx, 80, t, H - 80);
    // dock & finish island
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 85, 26, 320);
    ctx.save(); ctx.translate(700, 240); ctx.rotate(-Math.PI / 2); islandShape(ctx, 0, 0, 175, 70); ctx.restore();
    palm(ctx, 680, 175, 0.6, t);
    palm(ctx, 680, 345, 0.6, t);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(X_END + 22, 85); ctx.lineTo(X_END + 22, 400); ctx.stroke(); ctx.setLineDash([]);

    this.racers.forEach((r, i) => {
      const y = LANES[i];
      const x = X_START + (r.d / 100) * (X_END - X_START);
      const bob = Math.sin(t * 3 + i) * 2;
      rrect(ctx, x - 34, y + 14 + bob, 68, 16, 5);
      ctx.fillStyle = '#c08446'; ctx.fill(); ctx.strokeStyle = '#5c3713'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); for (let k = -20; k <= 20; k += 13) { ctx.moveTo(x + k, y + 15 + bob); ctx.lineTo(x + k, y + 29 + bob); } ctx.lineWidth = 2; ctx.stroke();
      drawCharacter(ctx, r.ch, x, y - 14 + bob, 40, { t, arms: 'out', mood: r.fin != null ? 'grin' : r.isPlayer ? 'determined' : 'happy', look: 1 });
      // paddle
      ctx.strokeStyle = '#5c3713'; ctx.lineWidth = 4;
      const pa = r.paddle * 0.8;
      ctx.beginPath(); ctx.moveTo(x + 18, y - 8 + bob); ctx.lineTo(x + 18 + Math.sin(pa) * 30, y + 30 + bob); ctx.stroke();
      if (r.isPlayer) label(ctx, 'YOU', x, y - 50 + bob, { size: 16, color: '#ffe14d' });
      else label(ctx, r.ch.name, x, y - 50 + bob, { size: 13 });
    });

    if (this.splash > 0) label(ctx, 'SPLASH! Alternate!', W / 2, 402, { size: 22, color: '#bff4ff' });
    label(ctx, `${Math.max(0, this.dur - this.t).toFixed(1)}s`, W - 20, 36, { size: 24, color: '#1d2b53', stroke: '#fff', align: 'right' });
    const p = this.place();
    label(ctx, `Place: ${p}${['st', 'nd', 'rd', 'th'][p - 1]}`, 20, 36, { size: 26, align: 'left' });
    const next = this.last === 'L' ? 'R' : 'L';
    for (const [side, bx] of [['L', 20], ['R', W / 2 + 20]]) {
      rrect(ctx, bx, 424, W / 2 - 40, 54, 14);
      ctx.fillStyle = side === next ? '#ffd93d' : 'rgba(255,255,255,0.35)'; ctx.fill();
      ctx.strokeStyle = '#1d2b53'; ctx.lineWidth = 3; ctx.stroke();
      label(ctx, side === 'L' ? '◀ LEFT' : 'RIGHT ▶', bx + (W / 2 - 40) / 2, 451, { size: 24, color: '#1d2b53', stroke: null });
    }
  }
}
