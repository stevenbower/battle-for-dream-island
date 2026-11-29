// Shared constants and drawing helpers. All games draw in a 720x500 (landscape) logical space.
export const W = 720, H = 500;
export const FONT = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function skyFill(ctx, top, bottom, h = H) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, h);
}

export function label(ctx, str, x, y, o = {}) {
  const { size = 22, color = '#fff', align = 'center', stroke = '#1d2b53', base = 'middle' } = o;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (stroke) {
    ctx.lineWidth = Math.max(3, size / 5);
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function clouds(ctx, t, speed = 12, alpha = 0.9) {
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  const list = [[40, 80, 1], [230, 55, 0.8], [330, 130, 1.1], [130, 165, 0.7], [520, 70, 0.9], [640, 140, 0.75]];
  for (const [x0, y, s] of list) {
    const x = ((x0 + t * speed * s) % (W + 160)) - 80;
    ctx.beginPath();
    ctx.arc(x, y, 22 * s, 0, 7);
    ctx.arc(x + 24 * s, y - 10 * s, 26 * s, 0, 7);
    ctx.arc(x + 52 * s, y, 20 * s, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

export function sea(ctx, y, t, h = H - y) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#3fb6e0');
  g.addColorStop(1, '#1d6fa5');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  const rows = Math.max(2, Math.floor(h / 45));
  for (let row = 0; row < rows; row++) {
    const yy = y + 14 + row * (h / rows);
    const off = (t * 20 * (row % 2 ? 1 : -1)) % 40;
    ctx.beginPath();
    for (let x = -40; x <= W + 40; x += 40) {
      const xx = x + off;
      ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + 10, yy - 5, xx + 20, yy);
    }
    ctx.stroke();
  }
}

export function palm(ctx, x, y, s = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(12, -50, -5, -100);
  ctx.stroke();
  const sway = Math.sin(t * 1.5) * 0.06;
  ctx.fillStyle = '#2e9e44';
  ctx.strokeStyle = '#1e6b2e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.62 + sway;
    ctx.save();
    ctx.translate(-5, -100);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(30, 6, 32, 9, 0.35 * Math.sign(i - 2.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#6b3d1c';
  ctx.beginPath(); ctx.arc(-10, -94, 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(1, -92, 6, 0, 7); ctx.fill();
  ctx.restore();
}

export function islandShape(ctx, x, y, rx, ry) {
  ctx.fillStyle = '#f3d79b';
  ctx.strokeStyle = '#c9a35d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function timeBar(ctx, frac, color = '#ffd93d') {
  frac = clamp(frac, 0, 1);
  rrect(ctx, 20, 14, W - 40, 16, 8);
  ctx.fillStyle = 'rgba(29,43,83,0.6)';
  ctx.fill();
  if (frac > 0) {
    rrect(ctx, 22, 16, (W - 44) * frac, 12, 6);
    ctx.fillStyle = frac < 0.2 ? '#ff6b6b' : color;
    ctx.fill();
  }
}

export function starPath(ctx, x, y, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// Floating "+1" style pop-up text
export function updatePops(pops, dt) {
  for (const p of pops) { p.life -= dt; p.y -= 40 * dt; }
  return pops.filter((p) => p.life > 0);
}
export function drawPops(ctx, pops) {
  for (const p of pops) {
    ctx.globalAlpha = clamp(p.life * 2, 0, 1);
    label(ctx, p.text, p.x, p.y, { size: p.size || 20, color: p.color || '#fff' });
  }
  ctx.globalAlpha = 1;
}
