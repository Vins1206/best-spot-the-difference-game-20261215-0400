// Double Take — a spot-the-difference game. Two near-identical procedural
// pictures sit side by side; click a difference in either one to ring it on
// both. Six scenes, timer, streaks, hints, stars, keyboard crosshair, and
// self-generated WebAudio sounds. Static files only, no network.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { paintScene } from './scenes.js';
import { createRun, applyClick, useHint, tick, remaining, starsFor, formatClock, HINT_COOLDOWN } from './logic.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_Y = 104;
const PANEL_X = [24, 648];

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const frozenT = 2.4;

const game = {
  screen: 'menu', // menu | play
  overlay: null, // null | pause | win | lost
  levelIndex: 0,
  run: null,
  buttons: [],
  hover: null,
  mouse: { x: -99, y: -99 },
  cross: { x: 304, y: 256, shown: false },
  particles: [],
  floaters: [],
  wrongMarks: [],
  hintMark: null, // {diff, until}
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  stars: loadStars(),
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function loadStars() {
  try { return JSON.parse(localStorage.getItem('double-take-stars') || '{}'); }
  catch { return {}; }
}
function saveStars() {
  try { localStorage.setItem('double-take-stars', JSON.stringify(game.stars)); } catch { /* file:// */ }
}
function announce(text) { statusEl.textContent = text; }
function level() { return LEVELS[game.levelIndex]; }
function nowSec() { return shotMode ? frozenT : (performance.now() - game.startedAt) / 1000; }

function startLevel(index) {
  game.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  game.run = createRun(level());
  game.screen = 'play';
  game.overlay = null;
  game.particles = []; game.floaters = []; game.wrongMarks = [];
  game.hintMark = null;
  game.cross = { x: 304, y: 256, shown: false };
  setMessage(`${level().name} — find ${level().diffs.length} differences!`);
  announce(`${level().name}. Find ${level().diffs.length} differences.`);
}

function setMessage(text, seconds = 3.2) {
  game.message = text;
  game.messageUntil = nowSec() + seconds;
}

function burst(x, y, colours, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 150;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
      life: 0.85, born: nowSec(), colour: colours[i % colours.length],
      size: 3 + Math.random() * 5,
    });
  }
}

function panelPoint(px, py) {
  // Screen point -> {side, x, y} in panel coordinates, or null outside.
  for (let side = 0; side < 2; side++) {
    const x = px - PANEL_X[side];
    const y = py - PANEL_Y;
    if (x >= 0 && x < PANEL_W && y >= 0 && y < PANEL_H) return { side, x, y };
  }
  return null;
}

function markAt(x, y, side = 0) {
  if (game.screen !== 'play' || game.overlay || !game.run) return;
  sound.unlock();
  const ev = applyClick(level(), game.run, x, y);
  if (ev.type === 'found' || ev.type === 'won') {
    sound.found(game.run.streak);
    for (let s = 0; s < 2; s++) {
      burst(PANEL_X[s] + ev.diff.x, PANEL_Y + ev.diff.y, ['#a7e08b', '#ffd23f', '#ffffff']);
    }
    game.floaters.push({
      x: PANEL_X[side] + ev.diff.x, y: PANEL_Y + ev.diff.y - 34,
      text: `+${ev.gained}`, born: nowSec(), colour: '#a7e08b',
    });
    if (game.hintMark && game.hintMark.diff.id === ev.diff.id) game.hintMark = null;
    setMessage(`Found: ${ev.diff.label}. ${remaining(game.run)} to go.`);
    announce(`Found one. ${remaining(game.run)} differences remain.`);
    if (ev.type === 'won') finishWin();
  } else if (ev.type === 'wrong') {
    sound.wrong();
    game.shakeUntil = nowSec() + 0.38;
    game.wrongMarks.push({ side, x, y, born: nowSec() });
    game.floaters.push({
      x: PANEL_X[side] + x, y: PANEL_Y + y - 26,
      text: '-5s', born: nowSec(), colour: '#ff8fa3',
    });
    setMessage('Not a difference — 5 seconds gone!');
    announce('Wrong spot. Five seconds lost.');
    if (game.run.status === 'lost') finishLose();
  }
}

function askHint() {
  if (game.screen !== 'play' || game.overlay || !game.run) return;
  const target = useHint(level(), game.run, nowSec());
  if (!target) {
    setMessage(game.run.hintsLeft <= 0 ? 'No hints left this level.' : 'Hint is recharging…');
    return;
  }
  sound.hint();
  game.hintMark = { diff: target, until: nowSec() + 2.6 };
  setMessage('Hint: watch the pulsing ring!');
  announce('Hint shown as a pulsing ring.');
}

function finishWin() {
  sound.win();
  game.overlay = 'win';
  const stars = starsFor(game.run);
  const prev = game.stars[level().id] || 0;
  if (stars > prev) { game.stars[level().id] = stars; saveStars(); }
  for (let i = 0; i < 5; i++) {
    burst(240 + i * 200, 240 + (i % 2) * 90, ['#ffd23f', '#e07a9f', '#7ec8e3', '#a7e08b'], 34);
  }
  announce(`Level complete with ${stars} stars. Score ${game.run.score}.`);
}
function finishLose() {
  sound.lose();
  game.overlay = 'lost';
  announce('Time up.');
}

// ---------------------------------------------------------------- drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, colour, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
function starShape(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b1d4e'); g.addColorStop(0.6, '#1d1438'); g.addColorStop(1, '#140e28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint twin circles motif
  ctx.strokeStyle = 'rgba(167,224,139,.07)'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.arc(1180, 60, 130, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(90, 690, 150, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(224,122,159,.06)';
  ctx.beginPath(); ctx.arc(640, 730, 190, 0, 7); ctx.stroke();
}

function button(x, y, w, h, label, action, opts = {}) {
  const hovered = game.hover && game.hover.action === action && game.hover.label === label;
  const disabled = !!opts.disabled;
  ctx.save();
  if (opts.primary) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, hovered ? '#ffd95e' : '#ffd23f');
    g.addColorStop(1, hovered ? '#f4a261' : '#f08c3c');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = hovered && !disabled ? '#46356e' : '#33265a';
  }
  if (disabled) ctx.globalAlpha = 0.45;
  rr(x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = opts.primary ? 'rgba(255,255,255,.5)' : 'rgba(190,170,255,.35)';
  ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19,
    opts.primary ? '#4a2c14' : '#f2ecff', 'center');
  ctx.restore();
  game.buttons.push({ x, y, w, h, label, action, disabled });
}

function drawHeader() {
  const run = game.run;
  // logo
  ctx.strokeStyle = '#a7e08b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(52, 44, 21, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#e07a9f';
  ctx.beginPath(); ctx.arc(82, 44, 21, 0, 7); ctx.stroke();
  text('DOUBLE TAKE', 116, 36, 30, '#ffffff');
  text('spot the difference', 118, 64, 16, '#c9bdf2', 'left', 600);
  // remaining counter — the star of the HUD
  const left = remaining(run);
  const pillW = 398;
  const px = (VIEW_W - pillW) / 2;
  const g = ctx.createLinearGradient(px, 14, px, 82);
  g.addColorStop(0, '#3d2a6e'); g.addColorStop(1, '#2c1e54');
  ctx.fillStyle = g; rr(px, 12, pillW, 72, 36); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  text(String(left), px + 56, 50, 54, '#ffd23f', 'center');
  text(left === 1 ? 'LEFT' : 'LEFT', px + 104, 38, 21, '#ffffff');
  text('TO FIND', px + 104, 63, 16, '#c9bdf2', 'left', 700);
  // found pips
  const total = run.total;
  const pipGap = 21;
  const startX = px + 306 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const found = i < run.found.size;
    ctx.beginPath(); ctx.arc(startX + i * pipGap, 50, 8, 0, 7);
    ctx.fillStyle = found ? '#a7e08b' : 'rgba(255,255,255,.16)';
    ctx.fill();
    if (found) {
      ctx.strokeStyle = '#2c5a2c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX + i * pipGap - 4, 50);
      ctx.lineTo(startX + i * pipGap - 1, 54);
      ctx.lineTo(startX + i * pipGap + 5, 45);
      ctx.stroke();
    }
  }
  // timer + score + streak
  const urgent = run.timeLeft <= 30 && run.status === 'playing';
  text(formatClock(run.timeLeft), 1010, 38, 34, urgent ? '#ff8fa3' : '#ffffff', 'center');
  text('TIME LEFT', 1010, 66, 13, '#c9bdf2', 'center', 700);
  text(String(run.score), 1136, 38, 34, '#ffd23f', 'center');
  text('SCORE', 1136, 66, 13, '#c9bdf2', 'center', 700);
  if (run.streak >= 2) {
    text(`STREAK x${run.streak}`, 896, 50, 19, '#f4842c', 'center');
  }
}

function drawPanels(t) {
  const shake = nowSec() < game.shakeUntil
    ? Math.sin((game.shakeUntil - nowSec()) * 70) * 6 : 0;
  for (let side = 0; side < 2; side++) {
    const x = PANEL_X[side] + shake;
    // frame
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#f7f2e7'; rr(x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 16); ctx.fill();
    ctx.restore();
    ctx.save();
    rr(x, PANEL_Y, PANEL_W, PANEL_H, 10); ctx.clip();
    ctx.translate(x, PANEL_Y);
    paintScene(ctx, level(), side, t);
    ctx.restore();
    ctx.fillStyle = 'rgba(24,16,48,.62)';
    rr(x + 12, PANEL_Y + 12, side === 0 ? 104 : 96, 26, 13); ctx.fill();
    text(side === 0 ? 'ORIGINAL' : 'CHANGED', x + 24, PANEL_Y + 26, 15,
      'rgba(255,255,255,.95)', 'left', 800);
  }
  drawMarkers(t, shake);
}

function ring(x, y, r, colour, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
}

function drawMarkers(t, shake) {
  const run = game.run;
  for (const diff of level().diffs) {
    if (!run.found.has(diff.id)) continue;
    const r = Math.max(27, diff.r * 0.78);
    for (let side = 0; side < 2; side++) {
      const x = PANEL_X[side] + shake + diff.x;
      const y = PANEL_Y + diff.y;
      ring(x, y, r + 3, 'rgba(20,40,20,.55)', 7);
      ring(x, y, r, '#a7e08b', 4.5);
      ring(x, y, r - 5, 'rgba(255,255,255,.9)', 2);
      // check badge
      ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 13, 0, 7);
      ctx.fillStyle = '#57a64b'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + r * 0.72 - 6, y - r * 0.72);
      ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 5);
      ctx.lineTo(x + r * 0.72 + 7, y - r * 0.72 - 5);
      ctx.stroke();
    }
  }
  // hint pulse on both panels
  if (game.hintMark && nowSec() < game.hintMark.until) {
    const d = game.hintMark.diff;
    const phase = (t * 1.6) % 1;
    for (let side = 0; side < 2; side++) {
      const x = PANEL_X[side] + shake + d.x;
      const y = PANEL_Y + d.y;
      ring(x, y, 30 + phase * 46, `rgba(255,210,63,${0.95 - phase * 0.8})`, 5);
      ring(x, y, 34, '#ffd23f', 3.5);
    }
  }
  // wrong-click X marks
  game.wrongMarks = game.wrongMarks.filter((m) => nowSec() - m.born < 0.8);
  for (const m of game.wrongMarks) {
    const fade = 1 - (nowSec() - m.born) / 0.8;
    const x = PANEL_X[m.side] + shake + m.x;
    const y = PANEL_Y + m.y;
    ctx.strokeStyle = `rgba(255,90,110,${fade})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
    ring(x, y, 24, `rgba(255,90,110,${fade * 0.8})`, 3);
  }
  // keyboard crosshair (mirrored faintly)
  if (game.cross.shown && !game.overlay) {
    for (let side = 0; side < 2; side++) {
      const x = PANEL_X[side] + shake + game.cross.x;
      const y = PANEL_Y + game.cross.y;
      ctx.globalAlpha = side === 0 ? 1 : 0.45;
      ring(x, y, 26, '#ffffff', 3);
      ring(x, y, 26, 'rgba(60,40,120,.6)', 6);
      ring(x, y, 26, '#ffd23f', 3);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y);
      ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
      ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14);
      ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  // mouse hover ring
  const hp = panelPoint(game.mouse.x, game.mouse.y);
  if (hp && !game.overlay && game.screen === 'play') {
    ring(game.mouse.x, game.mouse.y, 24, 'rgba(255,255,255,.75)', 2.5);
    ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, 2.6, 0, 7);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
  }
}

function drawFooter() {
  const run = game.run;
  text(`${game.levelIndex + 1}. ${level().name}`, 26, 652, 22, '#ffffff');
  text(level().blurb, 26, 682, 16, '#c9bdf2', 'left', 600);
  const hintCooling = nowSec() < run.hintReadyAt;
  const hintLabel = run.hintsLeft <= 0 ? 'Hint · none left'
    : hintCooling ? `Hint · ${Math.ceil(run.hintReadyAt - nowSec())}s`
      : `Hint (${run.hintsLeft})  [H]`;
  button(470, 636, 168, 50, hintLabel, 'hint',
    { disabled: run.hintsLeft <= 0 || hintCooling || !!game.overlay, size: 18 });
  button(652, 636, 128, 50, 'Pause  [P]', 'pause', { size: 18 });
  button(794, 636, 140, 50, 'Restart  [R]', 'restart', { size: 18 });
  button(948, 636, 140, 50, 'Levels', 'menu', { size: 18 });
  button(1102, 636, 152, 50, sound.muted ? 'Sound: off' : 'Sound: on', 'mute', { size: 18 });
  if (game.message && nowSec() < game.messageUntil) {
    text(game.message, 640, 706, 17, '#ffe9a8', 'center', 700);
  } else {
    text('Click a difference in either picture · arrows + Enter work too',
      640, 706, 15, 'rgba(201,189,242,.75)', 'center', 600);
  }
}

function drawParticles() {
  const t = nowSec();
  game.particles = game.particles.filter((p) => t - p.born < p.life);
  for (const p of game.particles) {
    const age = t - p.born;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 190 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.beginPath(); ctx.arc(x, y, p.size, 0, 7);
    ctx.fillStyle = p.colour; ctx.fill();
  }
  ctx.globalAlpha = 1;
  game.floaters = game.floaters.filter((f) => t - f.born < 1.15);
  for (const f of game.floaters) {
    const age = t - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    text(f.text, f.x, f.y - age * 46, 27, f.colour, 'center');
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- menu
function drawMenu(t) {
  backdrop();
  ctx.strokeStyle = '#a7e08b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(368, 74, 30, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#e07a9f';
  ctx.beginPath(); ctx.arc(414, 74, 30, 0, 7); ctx.stroke();
  text('DOUBLE TAKE', 640, 74, 58, '#ffffff', 'center');
  text('Two pictures. A handful of sneaky changes. How fast can you ring them all?',
    640, 122, 20, '#c9bdf2', 'center', 600);
  const totalStars = LEVELS.reduce((sum, l) => sum + (game.stars[l.id] || 0), 0);
  text(`★ ${totalStars} / ${LEVELS.length * 3} stars collected`, 640, 152, 18, '#ffd23f', 'center');
  const cardW = 392, cardH = 224, gapX = 22, gapY = 20;
  const originX = (VIEW_W - (cardW * 3 + gapX * 2)) / 2;
  const originY = 178;
  LEVELS.forEach((lv, i) => {
    const x = originX + (i % 3) * (cardW + gapX);
    const y = originY + Math.floor(i / 3) * (cardH + gapY);
    const hovered = game.hover && game.hover.action === `level:${i}`;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = hovered ? '#3d2a6e' : '#2c1e54';
    rr(x, y, cardW, cardH, 18); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = hovered ? '#ffd23f' : 'rgba(190,170,255,.3)';
    ctx.lineWidth = hovered ? 3 : 2; rr(x, y, cardW, cardH, 18); ctx.stroke();
    // live thumbnail: the real scene, scaled
    ctx.save();
    rr(x + 12, y + 12, cardW - 24, 140, 12); ctx.clip();
    // uniform scale, cropped to the scene's middle band (no squashing)
    const thumbScale = (cardW - 24) / PANEL_W;
    ctx.translate(x + 12, y + 12 - 86);
    ctx.scale(thumbScale, thumbScale);
    paintScene(ctx, lv, 0, t);
    ctx.restore();
    text(`${i + 1}. ${lv.name}`, x + 18, y + 176, 23, '#ffffff');
    text(`${lv.diffs.length} differences · ${lv.place.split('·')[1].trim()}`,
      x + 18, y + 204, 16, '#c9bdf2', 'left', 600);
    const earned = game.stars[lv.id] || 0;
    for (let s = 0; s < 3; s++) {
      starShape(x + cardW - 96 + s * 34, y + 186, 14, s < earned ? '#ffd23f' : 'rgba(255,255,255,.18)');
    }
    game.buttons.push({ x, y, w: cardW, h: cardH, label: lv.name, action: `level:${i}`, disabled: false });
  });
  text('Click a scene to play · mouse or arrows + Enter · H for a hint · P to pause',
    640, 692, 17, 'rgba(201,189,242,.85)', 'center', 600);
}

// ---------------------------------------------------------------- overlays
function overlayCard(title, titleColour) {
  ctx.fillStyle = 'rgba(16,10,34,.68)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560, h = 420, x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a2768'); g.addColorStop(1, '#271a4c');
  ctx.fillStyle = g; rr(x, y, w, h, 26); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,210,63,.55)'; ctx.lineWidth = 2.5;
  rr(x, y, w, h, 26); ctx.stroke();
  text(title, VIEW_W / 2, y + 62, 46, titleColour, 'center');
  return { x, y, w, h };
}

function statRow(y, label, value) {
  text(label, VIEW_W / 2 - 170, y, 20, '#c9bdf2', 'left', 600);
  text(value, VIEW_W / 2 + 170, y, 22, '#ffffff', 'right');
}

function drawOverlay() {
  const run = game.run;
  if (game.overlay === 'pause') {
    const { y } = overlayCard('Paused', '#ffffff');
    text(`${level().name} — ${remaining(run)} differences still hiding.`,
      VIEW_W / 2, y + 118, 19, '#c9bdf2', 'center', 600);
    button(VIEW_W / 2 - 150, y + 168, 300, 56, 'Keep looking  [P]', 'resume', { primary: true });
    button(VIEW_W / 2 - 150, y + 240, 300, 52, 'Restart level  [R]', 'restart');
    button(VIEW_W / 2 - 150, y + 308, 300, 52, 'All levels', 'menu');
  } else if (game.overlay === 'win') {
    const { y } = overlayCard('Every difference found!', '#a7e08b');
    const stars = starsFor(run);
    for (let s = 0; s < 3; s++) {
      starShape(VIEW_W / 2 - 74 + s * 74, y + 132, s === 1 ? 40 : 32,
        s < stars ? '#ffd23f' : 'rgba(255,255,255,.16)');
    }
    statRow(y + 196, 'Score (with time bonus)', String(run.score));
    statRow(y + 232, 'Time taken', formatClock(run.elapsed));
    statRow(y + 268, 'Best streak', `x${run.bestStreak}`);
    statRow(y + 304, 'Wrong clicks', String(run.mistakes));
    const last = game.levelIndex === LEVELS.length - 1;
    button(VIEW_W / 2 - 262, y + 336, 252, 56, last ? 'Back to levels' : 'Next scene  →',
      last ? 'menu' : 'next', { primary: true });
    button(VIEW_W / 2 + 10, y + 336, 252, 56, 'Play again  [R]', 'restart');
  } else if (game.overlay === 'lost') {
    const { y } = overlayCard('Out of time!', '#ff8fa3');
    text(`${remaining(run)} difference${remaining(run) === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      VIEW_W / 2, y + 122, 20, '#c9bdf2', 'center', 600);
    statRow(y + 180, 'Found', `${run.found.size} / ${run.total}`);
    statRow(y + 218, 'Score', String(run.score));
    button(VIEW_W / 2 - 262, y + 286, 252, 56, 'Try again  [R]', 'restart', { primary: true });
    button(VIEW_W / 2 + 10, y + 286, 252, 56, 'All levels', 'menu');
  }
}

// ---------------------------------------------------------------- input
function doAction(action) {
  sound.unlock();
  if (action.startsWith('level:')) { sound.click(); startLevel(Number(action.slice(6))); return; }
  switch (action) {
    case 'hint': askHint(); break;
    case 'pause':
      if (game.screen === 'play' && !game.overlay) { game.overlay = 'pause'; sound.click(); }
      break;
    case 'resume': game.overlay = null; sound.click(); break;
    case 'restart': sound.click(); startLevel(game.levelIndex); break;
    case 'next': sound.click(); startLevel(game.levelIndex + 1); break;
    case 'menu': sound.click(); game.screen = 'menu'; game.overlay = null; break;
    case 'mute': sound.toggleMute(); break;
    default: break;
  }
}

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
canvas.addEventListener('pointermove', (ev) => { game.mouse = toCanvas(ev); });
canvas.addEventListener('pointerdown', (ev) => {
  canvas.focus();
  const p = toCanvas(ev);
  game.mouse = p;
  const hit = [...game.buttons].reverse().find((b) =>
    !b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { doAction(hit.action); return; }
  const panel = panelPoint(p.x, p.y);
  if (panel) markAt(panel.x, panel.y, panel.side);
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  if (game.screen === 'menu') {
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1);
    return;
  }
  const step = ev.shiftKey ? 42 : 16;
  switch (key) {
    case 'arrowleft': game.cross.x = Math.max(8, game.cross.x - step); game.cross.shown = true; break;
    case 'arrowright': game.cross.x = Math.min(PANEL_W - 8, game.cross.x + step); game.cross.shown = true; break;
    case 'arrowup': game.cross.y = Math.max(8, game.cross.y - step); game.cross.shown = true; break;
    case 'arrowdown': game.cross.y = Math.min(PANEL_H - 8, game.cross.y + step); game.cross.shown = true; break;
    case 'enter': case ' ':
      game.cross.shown = true;
      if (game.overlay === 'win') doAction(game.levelIndex === LEVELS.length - 1 ? 'menu' : 'next');
      else if (game.overlay === 'lost') doAction('restart');
      else if (game.overlay === 'pause') doAction('resume');
      else markAt(game.cross.x, game.cross.y, 0);
      break;
    case 'h': askHint(); break;
    case 'p': doAction(game.overlay === 'pause' ? 'resume' : 'pause'); break;
    case 'r': doAction('restart'); break;
    case 'm': doAction('mute'); break;
    case 'escape': doAction('menu'); break;
    default: break;
  }
});

// ---------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = shotMode ? frozenT : now / 1000;
  // hover from mouse position
  game.hover = [...game.buttons].reverse().find((b) =>
    game.mouse.x >= b.x && game.mouse.x <= b.x + b.w &&
    game.mouse.y >= b.y && game.mouse.y <= b.y + b.h) || null;
  game.buttons = [];

  if (game.screen === 'menu') {
    drawMenu(t);
  } else {
    if (!shotMode && !game.overlay && game.run && game.run.status === 'playing') {
      const before = Math.ceil(game.run.timeLeft);
      if (tick(game.run, dt)) finishLose();
      const after = Math.ceil(game.run.timeLeft);
      if (after !== before && after <= 10 && after > 0 && after !== game.lastTickSecond) {
        game.lastTickSecond = after;
        sound.tick();
      }
    }
    backdrop();
    drawHeader();
    drawPanels(t);
    drawFooter();
    drawParticles();
    if (game.overlay) drawOverlay();
  }
  if (!shotMode) requestAnimationFrame(frame);
}

// Screenshot / demo states: ?shot=play&level=0&found=3, ?shot=menu,
// ?shot=win&level=3, ?shot=hint&level=4&found=2. Frozen clock, real render.
function applyShot() {
  if (!shotMode) { requestAnimationFrame(frame); return; }
  const lv = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 0)));
  if (shotMode === 'menu') {
    game.stars = { harbor: 3, kitchen: 2, garden: 3, market: 1 };
    game.screen = 'menu';
  } else {
    startLevel(lv);
    const foundCount = shotMode === 'win'
      ? level().diffs.length
      : Math.min(level().diffs.length - 1, Number(params.get('found') || 3));
    game.run.elapsed = 74;
    game.run.timeLeft -= 74;
    for (let i = 0; i < foundCount; i++) {
      const d = level().diffs[i];
      applyClick(level(), game.run, d.x, d.y);
    }
    game.run.streak = Math.min(4, foundCount);
    game.cross = { x: 330, y: 148, shown: shotMode === 'play' };
    game.message = '';
    game.messageUntil = 0;
    if (shotMode === 'hint') {
      game.hintMark = { diff: level().diffs[foundCount], until: frozenT + 99 };
      game.run.hintsLeft = 2;
    }
    if (shotMode === 'win') {
      game.overlay = 'win';
      game.stars[level().id] = starsFor(game.run);
    }
  }
  frame(performance.now());
}

applyShot();

// Exposed for local tests and curious players in the console.
window.__doubleTake = { game, startLevel, markAt, askHint, LEVELS };
