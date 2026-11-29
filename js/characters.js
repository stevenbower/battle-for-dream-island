// Original object contestants, drawn procedurally on canvas.
// drawCharacter(ctx, ch, x, y, size, opts) draws with the body centred at (x, y).
// The body spans roughly -0.5..0.5 * size; feet reach FEET * size below centre.
const OUT = '#1b1b1b';
export const FEET = 0.78;

export const CHARACTERS = [
  { id: 'mugsy', name: 'Mugsy', body: 'mug', color: '#4a90d9', accent: '#6b3e1f', bio: 'Always full of hot takes.' },
  { id: 'socko', name: 'Socko', body: 'sock', color: '#f4f4f4', accent: '#e05555', bio: 'Lost a partner in the laundry. Still searching.' },
  { id: 'buttons', name: 'Buttons', body: 'button', color: '#e86fa8', accent: '#a8466f', bio: 'Holds everything together.' },
  { id: 'skye', name: 'Skye', body: 'kite', color: '#ffb627', accent: '#e2711d', bio: 'Head in the clouds. Literally.' },
  { id: 'toasty', name: 'Toasty', body: 'toast', color: '#f2cf8d', accent: '#b2763a', bio: 'Gets warm under pressure.' },
  { id: 'spike', name: 'Spike', body: 'cactus', color: '#52b04a', accent: '#2f7a2a', bio: 'Prickly outside, sweet inside.' },
  { id: 'lucky', name: 'Lucky', body: 'dice', color: '#ffffff', accent: '#d93636', bio: 'Leaves everything to chance.' },
  { id: 'nutmeg', name: 'Nutmeg', body: 'acorn', color: '#c98a4b', accent: '#6e4421', bio: 'Small, but dreams of being a mighty oak.' },
  { id: 'zap', name: 'Zap', body: 'battery', color: '#3d4450', accent: '#f4d03f', mouth: '#ffffff', bio: 'Fully charged. Always.' },
  { id: 'scoop', name: 'Scoop', body: 'icecream', color: '#ffc4dd', accent: '#d9a066', bio: 'Melts down when it gets hot.' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fs(ctx, fill) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

const BODIES = {
  mug: {
    arm: 0.36, face: [-0.03, -0.1],
    draw(ctx, c) {
      ctx.beginPath();
      ctx.arc(0.38, 0.02, 0.16, -Math.PI / 2, Math.PI / 2);
      ctx.lineWidth = 0.11; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.lineWidth = 0.05; ctx.strokeStyle = c.color; ctx.stroke();
      ctx.lineWidth = 0.035; ctx.strokeStyle = OUT;
      ctx.beginPath();
      ctx.moveTo(-0.36, -0.42); ctx.lineTo(-0.36, 0.38);
      ctx.quadraticCurveTo(-0.36, 0.5, -0.24, 0.5); ctx.lineTo(0.24, 0.5);
      ctx.quadraticCurveTo(0.36, 0.5, 0.36, 0.38); ctx.lineTo(0.36, -0.42);
      ctx.closePath(); fs(ctx, c.color);
      ctx.beginPath(); ctx.ellipse(0, -0.42, 0.36, 0.09, 0, 0, Math.PI * 2); fs(ctx, '#e8e8e8');
      ctx.beginPath(); ctx.ellipse(0, -0.41, 0.29, 0.06, 0, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
    },
  },
  sock: {
    arm: 0.22, face: [0, -0.08],
    draw(ctx, c) {
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(-0.22, -0.5); ctx.lineTo(0.22, -0.5); ctx.lineTo(0.22, 0.38);
        ctx.quadraticCurveTo(0.22, 0.5, 0.08, 0.5); ctx.lineTo(-0.36, 0.5);
        ctx.quadraticCurveTo(-0.5, 0.5, -0.5, 0.38); ctx.quadraticCurveTo(-0.5, 0.24, -0.22, 0.22);
        ctx.closePath();
      };
      path(); ctx.fillStyle = c.color; ctx.fill();
      ctx.save(); path(); ctx.clip();
      ctx.fillStyle = c.accent;
      ctx.fillRect(-0.6, -0.44, 1.2, 0.06);
      ctx.fillRect(-0.6, -0.32, 1.2, 0.06);
      ctx.beginPath(); ctx.arc(-0.5, 0.42, 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      path(); ctx.stroke();
    },
  },
  button: {
    arm: 0.44, face: [0, -0.12],
    draw(ctx, c) {
      ctx.beginPath(); ctx.arc(0, 0.02, 0.48, 0, Math.PI * 2); fs(ctx, c.color);
      ctx.beginPath(); ctx.arc(0, 0.02, 0.38, 0, Math.PI * 2);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 0.03; ctx.stroke();
      ctx.fillStyle = c.accent;
      for (const [hx, hy] of [[-0.08, 0.2], [0.08, 0.2], [-0.08, 0.32], [0.08, 0.32]]) {
        ctx.beginPath(); ctx.arc(hx, hy, 0.035, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = OUT; ctx.lineWidth = 0.035;
    },
  },
  kite: {
    arm: 0.28, legX: 0.05, face: [0, -0.1],
    draw(ctx, c, t) {
      ctx.save();
      ctx.strokeStyle = OUT; ctx.lineWidth = 0.02;
      ctx.beginPath(); ctx.moveTo(0, 0.48);
      const w = Math.sin(t * 4) * 0.08;
      ctx.bezierCurveTo(-0.3, 0.55 + w, -0.45, 0.25 - w, -0.62, 0.35 + w);
      ctx.stroke();
      ctx.fillStyle = c.accent;
      for (const [bx, by] of [[-0.25, 0.47], [-0.48, 0.33]]) {
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 0.06, by - 0.05); ctx.lineTo(bx - 0.06, by + 0.05);
        ctx.moveTo(bx, by); ctx.lineTo(bx + 0.06, by - 0.05); ctx.lineTo(bx + 0.06, by + 0.05); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(0, -0.6); ctx.lineTo(0.42, -0.1); ctx.lineTo(0, 0.5); ctx.lineTo(-0.42, -0.1); ctx.closePath();
      fs(ctx, c.color);
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.moveTo(0, -0.6); ctx.lineTo(0.42, -0.1); ctx.lineTo(0, -0.1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0.5); ctx.lineTo(-0.42, -0.1); ctx.lineTo(0, -0.1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -0.6); ctx.lineTo(0.42, -0.1); ctx.lineTo(0, 0.5); ctx.lineTo(-0.42, -0.1); ctx.closePath(); ctx.stroke();
    },
  },
  toast: {
    arm: 0.38, face: [0, 0.02],
    draw(ctx, c) {
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(-0.38, 0.42); ctx.lineTo(-0.38, -0.18);
        ctx.bezierCurveTo(-0.58, -0.6, 0.58, -0.6, 0.38, -0.18);
        ctx.lineTo(0.38, 0.42); ctx.quadraticCurveTo(0.38, 0.5, 0.3, 0.5);
        ctx.lineTo(-0.3, 0.5); ctx.quadraticCurveTo(-0.38, 0.5, -0.38, 0.42); ctx.closePath();
      };
      path(); fs(ctx, c.accent);
      ctx.save(); ctx.translate(0, 0.04); ctx.scale(0.82, 0.84); path(); ctx.fillStyle = c.color; ctx.fill(); ctx.restore();
    },
  },
  cactus: {
    arm: 0.26, face: [0, -0.12],
    draw(ctx, c) {
      rr(ctx, -0.26, -0.5, 0.52, 1, 0.25); fs(ctx, c.color);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.moveTo(0, -0.42); ctx.lineTo(0, -0.3); ctx.moveTo(-0.12, 0.25); ctx.lineTo(-0.12, 0.42); ctx.moveTo(0.12, 0.25); ctx.lineTo(0.12, 0.42); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 0.02;
      ctx.beginPath();
      for (const [sx, sy, dx] of [[-0.26, -0.25, -1], [0.26, -0.3, 1], [-0.26, 0.2, -1], [0.26, 0.28, 1]]) {
        ctx.moveTo(sx, sy); ctx.lineTo(sx + dx * 0.07, sy - 0.03);
      }
      ctx.stroke();
      ctx.lineWidth = 0.035;
      ctx.fillStyle = '#ff6fa5';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 0.06, -0.52 + Math.sin(a) * 0.06, 0.05, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(0, -0.52, 0.035, 0, Math.PI * 2); ctx.fill();
    },
  },
  dice: {
    arm: 0.42, face: [0, -0.02],
    draw(ctx, c) {
      rr(ctx, -0.42, -0.42, 0.84, 0.92, 0.12); fs(ctx, c.color);
      ctx.fillStyle = c.accent;
      for (const [px, py] of [[-0.27, -0.28], [0.27, -0.28], [-0.27, 0.36], [0.27, 0.36]]) {
        ctx.beginPath(); ctx.arc(px, py, 0.055, 0, Math.PI * 2); ctx.fill();
      }
    },
  },
  acorn: {
    arm: 0.36, face: [0, 0.12],
    draw(ctx, c) {
      ctx.beginPath(); ctx.ellipse(0, 0.12, 0.36, 0.38, 0, 0, Math.PI * 2); fs(ctx, c.color);
      ctx.save(); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(0, -0.48); ctx.lineTo(0.06, -0.62); ctx.strokeStyle = c.accent; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-0.42, -0.1); ctx.quadraticCurveTo(-0.42, -0.5, 0, -0.5); ctx.quadraticCurveTo(0.42, -0.5, 0.42, -0.1); ctx.closePath();
      fs(ctx, c.accent);
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.02; ctx.beginPath();
      for (let i = -5; i <= 5; i++) { ctx.moveTo(i * 0.1 - 0.3, -0.5); ctx.lineTo(i * 0.1 + 0.1, -0.1); ctx.moveTo(i * 0.1 + 0.3, -0.5); ctx.lineTo(i * 0.1 - 0.1, -0.1); }
      ctx.stroke(); ctx.restore();
    },
  },
  battery: {
    arm: 0.3, face: [0, 0.12],
    draw(ctx, c) {
      rr(ctx, -0.1, -0.58, 0.2, 0.12, 0.03); fs(ctx, '#b8bcc4');
      rr(ctx, -0.3, -0.5, 0.6, 1, 0.08); ctx.fillStyle = c.color; ctx.fill();
      ctx.save(); rr(ctx, -0.3, -0.5, 0.6, 1, 0.08); ctx.clip(); ctx.fillStyle = c.accent; ctx.fillRect(-0.3, -0.5, 0.6, 0.3); ctx.restore();
      rr(ctx, -0.3, -0.5, 0.6, 1, 0.08); ctx.stroke();
      ctx.save(); ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.08, -0.35); ctx.lineTo(0.08, -0.35); ctx.moveTo(0, -0.43); ctx.lineTo(0, -0.27); ctx.stroke(); ctx.restore();
    },
  },
  icecream: {
    arm: 0.3, legX: 0.07, face: [0, -0.2],
    draw(ctx, c) {
      ctx.beginPath(); ctx.moveTo(-0.3, -0.02); ctx.lineTo(0.3, -0.02); ctx.lineTo(0.03, 0.5); ctx.lineTo(-0.03, 0.5); ctx.closePath(); fs(ctx, c.accent);
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.02; ctx.beginPath();
      for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 0.12 - 0.3, -0.02); ctx.lineTo(i * 0.12 + 0.2, 0.5); ctx.moveTo(i * 0.12 + 0.3, -0.02); ctx.lineTo(i * 0.12 - 0.2, 0.5); }
      ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-0.38, 0.0);
      ctx.bezierCurveTo(-0.48, -0.7, 0.48, -0.7, 0.38, 0.0);
      ctx.quadraticCurveTo(0.3, 0.08, 0.2, 0.02); ctx.quadraticCurveTo(0.1, 0.1, 0, 0.03);
      ctx.quadraticCurveTo(-0.1, 0.1, -0.2, 0.02); ctx.quadraticCurveTo(-0.3, 0.08, -0.38, 0.0); ctx.closePath();
      fs(ctx, c.color);
      ctx.fillStyle = '#d0312d'; ctx.beginPath(); ctx.arc(0.05, -0.55, 0.07, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    },
  },
};

function seedOf(id) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return h / 97;
}

function drawFace(ctx, [fx, fy], mood, t, look, seed, mouthCol, noBlink) {
  const blink = !noBlink && mood !== 'wow' && ((t + seed) % 3.3) < 0.12;
  ctx.lineWidth = 0.03;
  ctx.strokeStyle = OUT;
  for (const s of [-1, 1]) {
    const ex = fx + s * 0.12;
    if (blink) {
      ctx.beginPath(); ctx.moveTo(ex - 0.07, fy); ctx.lineTo(ex + 0.07, fy); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(ex, fy, 0.085, mood === 'wow' ? 0.115 : 0.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + look * 0.035, fy + 0.012, mood === 'wow' ? 0.032 : 0.045, 0, Math.PI * 2);
      ctx.fillStyle = OUT; ctx.fill();
    }
    if (mood === 'sad' || mood === 'determined') {
      const inner = ex - s * 0.07, outer = ex + s * 0.07;
      ctx.beginPath();
      if (mood === 'sad') { ctx.moveTo(inner, fy - 0.19); ctx.lineTo(outer, fy - 0.14); }
      else { ctx.moveTo(inner, fy - 0.12); ctx.lineTo(outer, fy - 0.18); }
      ctx.strokeStyle = mouthCol; ctx.stroke(); ctx.strokeStyle = OUT;
    }
  }
  const my = fy + 0.2;
  ctx.strokeStyle = mouthCol;
  ctx.fillStyle = mouthCol;
  ctx.lineWidth = 0.035;
  ctx.beginPath();
  switch (mood) {
    case 'sad': ctx.arc(fx, my + 0.07, 0.08, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); break;
    case 'wow': ctx.ellipse(fx, my, 0.045, 0.06, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'neutral':
    case 'determined': ctx.moveTo(fx - 0.07, my); ctx.lineTo(fx + 0.07, my); ctx.stroke(); break;
    case 'grin':
      ctx.arc(fx, my - 0.05, 0.11, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); break;
    default: ctx.arc(fx, my - 0.05, 0.1, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
}

export function drawCharacter(ctx, ch, x, y, s, o = {}) {
  const t = o.t ?? performance.now() / 1000;
  const b = BODIES[ch.body];
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 0.04;

  // legs
  const swing = o.walk ? Math.sin(t * 14) * 0.13 : 0;
  const lx = b.legX ?? 0.13;
  ctx.beginPath();
  ctx.moveTo(-lx, 0.45); ctx.lineTo(-lx + swing, FEET);
  ctx.moveTo(lx, 0.45); ctx.lineTo(lx - swing, FEET);
  ctx.stroke();

  // arms
  const ax = b.arm, ay = b.armY ?? 0.08;
  const pose = o.arms || 'down';
  const wave = Math.sin(t * 10) * 0.08;
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(side * (ax - 0.04), ay);
    let ex, ey;
    if (pose === 'up') { ex = side * (ax + 0.2); ey = ay - 0.4 + (side > 0 ? wave : -wave); }
    else if (pose === 'out') { ex = side * (ax + 0.32); ey = ay - 0.06; }
    else { ex = side * (ax + 0.14); ey = ay + 0.3 + (o.walk ? side * swing * 0.6 : 0); }
    ctx.lineTo(ex, ey);
  }
  ctx.stroke();

  b.draw(ctx, ch, t);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = OUT;
  drawFace(ctx, b.face, o.mood || 'happy', t, o.look || 0, seedOf(ch.id), ch.mouth || OUT, o.noBlink);
  ctx.restore();
}

export const byId = (id) => CHARACTERS.find((c) => c.id === id);
