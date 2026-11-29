import { W, H, shuffle, skyFill, label, timeBar, rrect } from '../engine.js';
import { drawCharacter, CHARACTERS } from '../characters.js';

const COLS = 8, CW = 76, CH = 104, GAP = 10, X0 = (W - (CW * COLS + GAP * (COLS - 1))) / 2, Y0 = 150;

export default class Memory {
  static info = {
    id: 'memory', name: 'Mirror Match', icon: '🃏',
    desc: 'Flip the cards to find every matching pair of contestants before the 60 seconds run out. Finishing faster scores more.',
    controls: 'Tap or click a card to flip it.',
  };

  constructor(player) {
    this.p = player;
    this.t = 0; this.dur = 60;
    const chars = shuffle(CHARACTERS).slice(0, 8);
    this.cards = shuffle([...chars, ...chars]).map((ch, i) => ({
      ch, x: X0 + (i % COLS) * (CW + GAP), y: Y0 + Math.floor(i / COLS) * (CH + GAP), up: false, matched: false, f: 0,
    }));
    this.sel = []; this.lock = 0; this.pairs = 0;
    this.done = false; this.score = 0; this.ending = 0;
  }

  onPointer(type, x, y) {
    if (type !== 'down' || this.lock > 0 || this.ending) return;
    const c = this.cards.find((c) => x >= c.x && x <= c.x + CW && y >= c.y && y <= c.y + CH);
    if (!c || c.up || c.matched) return;
    c.up = true;
    this.sel.push(c);
    if (this.sel.length === 2) {
      const [a, b] = this.sel;
      if (a.ch.id === b.ch.id) {
        a.matched = b.matched = true;
        this.pairs++;
        this.sel = [];
        if (this.pairs === 8) {
          this.score = 64 + Math.round((36 * (this.dur - this.t)) / this.dur);
          this.ending = 1;
        }
      } else this.lock = 0.75;
    }
  }

  update(dt) {
    if (this.done) return;
    for (const c of this.cards) {
      const target = c.up ? 1 : 0;
      c.f += Math.sign(target - c.f) * Math.min(Math.abs(target - c.f), dt * 6);
    }
    if (this.ending) { this.ending -= dt; if (this.ending <= 0) this.done = true; return; }
    this.t += dt;
    if (this.lock > 0) {
      this.lock -= dt;
      if (this.lock <= 0) { for (const c of this.sel) c.up = false; this.sel = []; }
    }
    if (!this.ending) this.score = this.pairs * 8;
    if (this.t >= this.dur) this.done = true;
  }

  draw(ctx) {
    const t = this.t;
    skyFill(ctx, '#4fd1c5', '#c3f7ef');
    for (const c of this.cards) {
      const sx = Math.abs(Math.cos(c.f * Math.PI));
      const face = c.f > 0.5;
      ctx.save();
      ctx.translate(c.x + CW / 2, c.y + CH / 2);
      ctx.scale(Math.max(0.02, sx), 1);
      rrect(ctx, -CW / 2, -CH / 2, CW, CH, 10);
      ctx.fillStyle = face ? (c.matched ? '#fff6c9' : '#ffffff') : '#ff7a59';
      ctx.fill();
      ctx.lineWidth = c.matched ? 5 : 3;
      ctx.strokeStyle = c.matched ? '#f0b400' : '#1d2b53';
      ctx.stroke();
      if (face) {
        drawCharacter(ctx, c.ch, 0, -10, 40, { t, mood: c.matched ? 'grin' : 'happy', noBlink: true });
      } else {
        label(ctx, '?', 0, 4, { size: 44, color: '#ffe3d6' });
      }
      ctx.restore();
    }
    timeBar(ctx, 1 - this.t / this.dur);
    label(ctx, `Pairs ${this.pairs} / 8`, W / 2, 60, { size: 26 });
    label(ctx, `${Math.max(0, this.dur - this.t).toFixed(0)}s left`, W / 2, 92, { size: 18, color: '#1d2b53', stroke: null });
  }
}
