import { W, H, FONT, clamp, rand, shuffle, pick, skyFill, clouds, sea, palm, label, islandShape } from './engine.js';
import { CHARACTERS, drawCharacter, FEET } from './characters.js';
import Balance from './games/balance.js';
import Catch from './games/catch.js';
import Hurdle from './games/hurdle.js';
import Stack from './games/stack.js';
import Memory from './games/memory.js';
import Row from './games/row.js';

const GAMES = [Balance, Catch, Hurdle, Stack, Memory, Row];
const TEAMS = [
  { name: 'Team Sunburst', color: '#ff8c42' },
  { name: 'Team Riptide', color: '#3a86ff' },
];
const MERGE_AT = 4;
const HOST = 'Captain Clipboard';
const QUIPS = [
  'Try not to embarrass yourselves. Too much.',
  'Whoever loses this one gets a free ride on the Launch-o-Matic!',
  'I have a good feeling about this. Mostly for me.',
  "Remember: it's not about winning. It's about not losing.",
  'Our lawyers say this challenge is "probably safe".',
  'Give it everything you\'ve got. The ratings depend on it!',
];

// ---------- canvas & loop ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
let scale = 1;
function resize() {
  const r = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  scale = canvas.width / W;
}
window.addEventListener('resize', resize);
resize();

// Touch devices held in portrait get a "turn sideways" prompt (see #rotate in style.css)
const rotateNeeded = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
const S = { mode: 'menu', game: null, cd: 0, post: 0, onEnd: null, t: 0, crowd: shuffle(CHARACTERS).slice(0, 6), confetti: [] };

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.t += dt;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (rotateNeeded.matches && S.mode !== 'menu') {
    // iPad held upright: freeze the challenge until it's turned sideways
    S.game.draw(ctx);
  } else if (S.mode === 'countdown') {
    S.game.draw(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
    S.cd -= dt;
    const n = Math.ceil(S.cd);
    label(ctx, n > 0 ? String(n) : 'GO!', W / 2, H / 2, { size: 96, color: '#ffe14d' });
    if (S.cd <= -0.4) S.mode = 'play';
  } else if (S.mode === 'play') {
    S.game.update(dt);
    S.game.draw(ctx);
    if (S.game.done) { S.mode = 'post'; S.post = 1.3; }
  } else if (S.mode === 'post') {
    S.game.draw(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, H);
    label(ctx, 'FINISH!', W / 2, H / 2 - 35, { size: 64, color: '#ffe14d' });
    label(ctx, `Score: ${S.game.score}`, W / 2, H / 2 + 35, { size: 36 });
    S.post -= dt;
    if (S.post <= 0) {
      S.mode = 'menu';
      setPlaying(false);
      const score = S.game.score;
      S.game = null;
      S.onEnd(score);
    }
  } else drawBackdrop(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function drawBackdrop(dt) {
  const t = S.t;
  skyFill(ctx, '#6ec6f5', '#e3f6ff', 320);
  clouds(ctx, t, 10);
  sea(ctx, 300, t);
  islandShape(ctx, W / 2, 440, 320, 95);
  palm(ctx, 590, 410, 1, t);
  const n = S.crowd.length;
  S.crowd.forEach((ch, i) => {
    const x = n === 1 ? W / 2 : 130 + (i * (W - 260)) / (n - 1);
    const hop = Math.abs(Math.sin(t * 3 + i * 1.3)) * 12;
    const s = 44;
    drawCharacter(ctx, ch, x, 405 + (i % 2) * 14 - FEET * s - hop, s, { t, arms: S.confetti.length ? 'up' : 'down', mood: S.crowdMood?.[i] || 'happy' });
  });
  for (const c of S.confetti) {
    c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
    if (c.y > H + 10) { c.y = -10; c.x = rand(0, W); c.vy = rand(40, 120); }
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.color; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
}
function startConfetti() {
  const cols = ['#ff5d73', '#ffd93d', '#3a86ff', '#56c45f', '#ff8c42', '#b06cff'];
  S.confetti = Array.from({ length: 140 }, () => ({ x: rand(0, W), y: rand(-H, 0), vx: rand(-30, 30), vy: rand(40, 120), r: rand(0, 6), vr: rand(-6, 6), color: pick(cols) }));
}
function setCrowd(chars, moods) { S.crowd = chars; S.crowdMood = moods || null; S.confetti = []; }

// ---------- input ----------
// Pointer input is taken from the whole stage, not just the canvas, so on wide screens
// (iPad landscape) touches in the side margins count too. They are clamped to the canvas
// edge: the left margin acts as "left", the right margin as "right".
const stage = document.getElementById('stage');
const sideL = stage.querySelector('.side.left');
const sideR = stage.querySelector('.side.right');
const held = new Map(); // pointerId -> 'L' | 'R'
function refreshHeld() {
  const v = [...held.values()];
  sideL.classList.toggle('held', v.includes('L'));
  sideR.classList.toggle('held', v.includes('R'));
}
function fwdPointer(type, e) {
  if (S.mode !== 'play') return;
  const r = canvas.getBoundingClientRect();
  const x = clamp(((e.clientX - r.left) * W) / r.width, 0, W);
  const y = clamp(((e.clientY - r.top) * H) / r.height, 0, H);
  if (type === 'up') held.delete(e.pointerId);
  else if (type === 'down' || held.has(e.pointerId)) held.set(e.pointerId, x < W / 2 ? 'L' : 'R');
  refreshHeld();
  S.game?.onPointer?.(type, x, y, e.pointerId);
  e.preventDefault();
}
stage.addEventListener('pointerdown', (e) => {
  if (S.mode !== 'play') return;
  try { stage.setPointerCapture(e.pointerId); } catch {}
  fwdPointer('down', e);
});
stage.addEventListener('pointermove', (e) => fwdPointer('move', e));
stage.addEventListener('pointerup', (e) => fwdPointer('up', e));
stage.addEventListener('pointercancel', (e) => fwdPointer('up', e));
// iOS: stop long-press selection/magnifier, scrolling and pinch-zoom while a challenge is running
const blockTouch = (e) => { if (S.mode !== 'menu') e.preventDefault(); };
stage.addEventListener('touchstart', blockTouch, { passive: false });
stage.addEventListener('touchmove', blockTouch, { passive: false });
for (const ev of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, (e) => e.preventDefault());
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault());
if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);

function setPlaying(on, sides = false) {
  stage.classList.toggle('playing', on);
  stage.classList.toggle('sides', on && sides);
  if (!on) { held.clear(); refreshHeld(); }
}
const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
window.addEventListener('keydown', (e) => {
  if (S.mode === 'menu') return;
  if (GAME_KEYS.includes(e.code)) e.preventDefault();
  if (S.mode === 'play' && !e.repeat) S.game.onKey?.(e.code, true);
});
window.addEventListener('keyup', (e) => { if (S.mode === 'play') S.game.onKey?.(e.code, false); });

function play(GameClass, player, rivals, onEnd) {
  overlay.hidden = true;
  overlay.innerHTML = '';
  S.game = new GameClass(player, rivals);
  setPlaying(true, !!GameClass.info.sides);
  S.mode = 'countdown';
  S.cd = 3;
  S.onEnd = onEnd;
}

// ---------- DOM helpers ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pcache = new Map();
function portrait(ch, mood = 'happy') {
  const key = ch.id + mood;
  if (!pcache.has(key)) {
    const c = document.createElement('canvas');
    c.width = c.height = 120;
    drawCharacter(c.getContext('2d'), ch, 60, 54, 66, { t: 1, mood, noBlink: true });
    pcache.set(key, c.toDataURL());
  }
  return pcache.get(key);
}
const img = (ch, mood, cls = '') => `<img class="pic ${cls}" src="${portrait(ch, mood)}" alt="${esc(ch.name)}">`;

function screen(html, handlers = {}, cls = '') {
  overlay.innerHTML = `<div class="panel ${cls}">${html}</div>`;
  overlay.hidden = false;
  overlay.scrollTop = 0;
  overlay.querySelectorAll('[data-act]').forEach((el) => el.addEventListener('click', () => handlers[el.dataset.act]?.(el)));
}

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('lucky-isle:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lucky-isle:' + k, JSON.stringify(v)); } catch {} },
};

// ---------- screens ----------
function title() {
  setCrowd(shuffle(CHARACTERS).slice(0, 6));
  screen(`
    <div class="logo"><span>Battle for</span><strong>Lucky Isle</strong></div>
    <p class="tag">Two teams. Eight contestants. Every challenge, someone gets launched off the island. Only one can win it.</p>
    <button class="btn big" data-act="season">▶ Start a Season</button>
    <button class="btn" data-act="free">🎯 Free Play</button>
    <button class="btn ghost" data-act="how">How to play</button>
  `, { season: () => choose(startSeason), free: () => choose(freePlay), how }, 'narrow');
}

function how() {
  screen(`
    <h2>How to play</h2>
    <ol class="rules">
      <li>Pick your contestant. You're put on a team of 4 against another team of 4.</li>
      <li>Every round is a challenge. Your team's score is the <b>average</b> of everyone on it.</li>
      <li>The team with the lower average loses, and its <b>lowest scorer gets eliminated</b>. Make sure that isn't you!</li>
      <li>When only ${MERGE_AT} are left, the teams <b>merge</b>. After that, the lowest score each round goes home.</li>
      <li>The last two face off in the finale for Lucky Isle.</li>
    </ol>
    <div class="gamelist">${GAMES.map((G) => `<div class="g"><span>${G.info.icon}</span><b>${G.info.name}</b><small>${esc(G.info.controls)}</small></div>`).join('')}</div>
    <button class="btn big" data-act="back">Got it!</button>
  `, { back: title });
}

function choose(next) {
  screen(`
    <h2>Choose your contestant</h2>
    <div class="grid">${CHARACTERS.map((c) => `
      <button class="pick" data-act="pick" data-id="${c.id}">${img(c)}<b>${esc(c.name)}</b><small>${esc(c.bio)}</small></button>`).join('')}
    </div>
    <button class="btn ghost" data-act="back">Back</button>
  `, { pick: (el) => next(CHARACTERS.find((c) => c.id === el.dataset.id)), back: title });
}

// ---------- season ----------
let season = null;

function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 2; }

function startSeason(player) {
  const others = shuffle(CHARACTERS.filter((c) => c !== player)).slice(0, 7);
  const roster = [player, ...others].map((ch, i) => ({
    ch, isPlayer: i === 0, team: i < 4 ? 0 : 1, alive: true, out: null,
    skill: Object.fromEntries(GAMES.map((G) => [G.info.id, rand(-8, 8)])),
  }));
  season = { player, roster, round: 0, queue: [], merged: false, log: [] };
  roundIntro();
}

const alive = () => season.roster.filter((c) => c.alive);
function nextGame() {
  if (!season.queue.length) {
    let q = shuffle(GAMES);
    if (q[0] === season.lastGame) q.push(q.shift());
    season.queue = q;
  }
  season.lastGame = season.queue.shift();
  return season.lastGame;
}

function teamBlock(members, team, extra = '') {
  const T = TEAMS[team];
  return `<div class="team" style="--tc:${T.color}"><div class="tname">${T.name}</div><div class="roster">${members
    .map((m) => `<div class="mem ${m.isPlayer ? 'me' : ''}">${img(m.ch)}<span>${m.isPlayer ? 'You' : esc(m.ch.name)}</span></div>`).join('') || '<em>No one left!</em>'}</div>${extra}</div>`;
}

function roundIntro() {
  const a = alive();
  const G = season.current = nextGame();
  season.round++;
  const final = a.length === 2;
  if (!season.merged && a.length <= MERGE_AT) season.merged = true;
  setCrowd(a.map((m) => m.ch));
  const rule = final
    ? '🏆 THE FINALE: highest score wins Lucky Isle!'
    : season.merged
      ? '⚠️ Individual round: the lowest score is eliminated.'
      : '⚠️ The losing team eliminates its lowest scorer.';
  const teams = season.merged
    ? `<div class="team merged"><div class="tname">${final ? 'Finalists' : 'Merged: every object for themselves'}</div><div class="roster">${a
        .map((m) => `<div class="mem ${m.isPlayer ? 'me' : ''}">${img(m.ch)}<span>${m.isPlayer ? 'You' : esc(m.ch.name)}</span></div>`).join('')}</div></div>`
    : `<div class="teams">${[0, 1].map((t) => teamBlock(a.filter((m) => m.team === t), t)).join('')}</div>`;
  screen(`
    <div class="kicker">Round ${season.round}${season.justMerged ? ' · 🔀 THE TEAMS HAVE MERGED!' : ''}</div>
    <div class="cols">
      <div>
        <div class="gicon">${G.info.icon}</div>
        <h2>${G.info.name}</h2>
        <p>${esc(G.info.desc)}</p>
        <div class="controls">🎮 ${esc(G.info.controls)}</div>
        <div class="host">📋 <b>${HOST}:</b> “${esc(pick(QUIPS))}”</div>
      </div>
      <div>
        <div class="rule">${rule}</div>
        ${teams}
      </div>
    </div>
    <div class="btn-row">
      <button class="btn ghost" data-act="quit">Quit season</button>
      <button class="btn big" data-act="go">Let's go!</button>
    </div>
  `, {
    go: () => {
      const rivals = shuffle(a.filter((m) => !m.isPlayer).map((m) => m.ch));
      play(G, season.player, rivals, roundResults);
    },
    quit: title,
  });
  season.justMerged = false;
}

function roundResults(playerScore) {
  const G = season.current;
  const a = alive();
  const rows = a.map((m) => ({
    m,
    score: m.isPlayer ? playerScore : clamp(Math.round(50 + m.skill[G.info.id] + gauss() * 17), 3, 99),
  }));
  rows.sort((x, y) => y.score - x.score || (x.m.isPlayer ? -1 : 1));
  const final = a.length === 2;

  // pick who goes home
  let pool, verdict = '', losingTeam = null;
  if (final) {
    const winner = rows[0].m;
    return finale(rows, winner);
  }
  if (!season.merged) {
    const avg = [0, 1].map((t) => {
      const r = rows.filter((x) => x.m.team === t);
      return r.length ? r.reduce((s, x) => s + x.score, 0) / r.length : -1;
    });
    // ties go against the team without the player
    const playerTeam = season.player && a.find((m) => m.isPlayer).team;
    losingTeam = avg[0] < avg[1] ? 0 : avg[1] < avg[0] ? 1 : 1 - playerTeam;
    pool = rows.filter((x) => x.m.team === losingTeam);
    season.avg = avg;
    verdict = `<div class="vs">${[0, 1].map((t) => `<div class="tscore ${t === losingTeam ? 'lost' : 'won'}" style="--tc:${TEAMS[t].color}"><b>${TEAMS[t].name}</b><span>${avg[t].toFixed(1)}</span><small>${t === losingTeam ? 'LOST' : 'WIN! Safe'}</small></div>`).join('')}</div>`;
  } else pool = rows;

  const low = Math.min(...pool.map((x) => x.score));
  const lows = pool.filter((x) => x.score === low);
  const outRow = lows.find((x) => !x.m.isPlayer) || lows[0];
  const out = outRow.m;
  out.alive = false;
  out.out = a.length;

  const remaining = alive();
  if (!season.merged && remaining.length <= MERGE_AT) season.justMerged = true;

  const list = rows.map((x, i) => {
    const isOut = x.m === out;
    const T = TEAMS[x.m.team];
    const dot = season.merged ? '' : `<i class="dot" style="background:${T.color}"></i>`;
    return `<div class="row ${x.m.isPlayer ? 'me' : ''} ${isOut ? 'out' : ''}">
      <span class="rank">${i + 1}</span>${img(x.m.ch, isOut ? 'sad' : 'happy', 'sm')}
      <span class="nm">${dot}${x.m.isPlayer ? 'You' : esc(x.m.ch.name)}</span>
      <span class="bar"><i style="width:${x.score}%"></i></span><span class="sc">${x.score}</span>
      ${isOut ? '<span class="tag-out">OUT</span>' : ''}</div>`;
  }).join('');

  const playerOut = out.isPlayer;
  setCrowd(remaining.map((m) => m.ch));
  const msg = playerOut
    ? `<div class="elim">🚀 <b>You've been eliminated!</b><br>The Launch-o-Matic sends you flying off Lucky Isle. You placed <b>#${out.out}</b> of 8.</div>`
    : `<div class="elim">🚀 <b>${esc(out.ch.name)}</b> ${season.merged ? 'had the lowest score' : `had the lowest score on ${TEAMS[losingTeam].name}`} and gets launched off the island!</div>`;

  screen(`
    <div class="kicker">Round ${season.round} results · ${G.info.icon} ${G.info.name}</div>
    <div class="cols">
      <div>
        ${verdict}
        <div class="list">${list}</div>
      </div>
      <div>
        <div class="elimpic">${img(out.ch, 'wow', 'lg flying')}</div>
        ${msg}
        ${playerOut
          ? `<button class="btn big" data-act="retry">Try again as ${esc(season.player.name)}</button><button class="btn" data-act="menu">Main menu</button>`
          : `<button class="btn big" data-act="next">${season.justMerged ? '🔀 Merge time! Next challenge' : 'Next challenge'}</button>`}
      </div>
    </div>
  `, { next: roundIntro, retry: () => startSeason(season.player), menu: title });
}

function finale(rows, winner) {
  const won = winner.isPlayer;
  const loser = rows[1].m;
  loser.alive = false; loser.out = 2;
  const wins = store.get('wins', 0) + (won ? 1 : 0);
  if (won) store.set('wins', wins);
  setCrowd([winner.ch], ['grin']);
  if (won) startConfetti();
  screen(`
    <div class="kicker">The Finale · ${season.current.info.icon} ${season.current.info.name}</div>
    <div class="cols"><div>
    <div class="list">${rows.map((x, i) => `<div class="row ${x.m.isPlayer ? 'me' : ''}"><span class="rank">${i + 1}</span>${img(x.m.ch, i ? 'sad' : 'grin', 'sm')}<span class="nm">${x.m.isPlayer ? 'You' : esc(x.m.ch.name)}</span><span class="bar"><i style="width:${x.score}%"></i></span><span class="sc">${x.score}</span></div>`).join('')}</div>
    <div class="elimpic">${img(winner.ch, 'grin', 'lg')}</div>
    </div><div>
    <h2>${won ? '🏆 YOU WIN LUCKY ISLE! 🏆' : `${esc(winner.ch.name)} wins Lucky Isle!`}</h2>
    <p>${won ? `${esc(season.player.name)} outlasted all seven rivals. The island is yours!` : 'So close! You finished in 2nd place out of 8.'}</p>
    ${wins ? `<p class="small">Islands won so far: <b>${wins}</b></p>` : ''}
    <button class="btn big" data-act="again">Play another season</button>
    <button class="btn" data-act="menu">Main menu</button>
    </div></div>
  `, { again: () => choose(startSeason), menu: title });
}

// ---------- free play ----------
function freePlay(player) {
  setCrowd([player]);
  const best = store.get('best', {});
  screen(`
    <h2>Free Play</h2>
    <p>Practise any challenge as ${img(player, 'happy', 'xs')} <b>${esc(player.name)}</b></p>
    <div class="gamelist">${GAMES.map((G) => `
      <button class="g" data-act="g" data-id="${G.info.id}"><span>${G.info.icon}</span><b>${G.info.name}</b><small>Best: ${best[G.info.id] ?? '-'}</small></button>`).join('')}
    </div>
    <button class="btn ghost" data-act="back">Back</button>
  `, {
    g: (el) => freeIntro(player, GAMES.find((G) => G.info.id === el.dataset.id)),
    back: title,
  });
}
function freeIntro(player, G) {
  screen(`
    <div class="gicon">${G.info.icon}</div><h2>${G.info.name}</h2>
    <p>${esc(G.info.desc)}</p><div class="controls">🎮 ${esc(G.info.controls)}</div>
    <button class="btn big" data-act="go">Start</button><button class="btn ghost" data-act="back">Back</button>
  `, {
    go: () => play(G, player, [], (score) => {
      const best = store.get('best', {});
      const nb = score > (best[G.info.id] ?? -1);
      if (nb) { best[G.info.id] = score; store.set('best', best); }
      screen(`
        <div class="gicon">${G.info.icon}</div><h2>${G.info.name}</h2>
        <div class="bigscore">${score}</div>
        <p>${nb ? '🎉 New personal best!' : `Best: ${best[G.info.id]}`}</p>
        <button class="btn big" data-act="again">Play again</button><button class="btn" data-act="list">Challenges</button>
      `, { again: () => freeIntro(player, G), list: () => freePlay(player) }, 'narrow');
    }),
    back: () => freePlay(player),
  }, 'narrow');
}

(document.fonts?.load ? document.fonts.load(`800 20px ${FONT}`) : Promise.resolve()).catch(() => {}).finally(title);
