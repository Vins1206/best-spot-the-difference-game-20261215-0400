// Procedural vector scenes. Each painter draws one 608x512 picture; the right
// panel calls it with changed(id) true, so every listed difference is drawn
// differently there. All art is original canvas shapes — no images, no network.

import { PANEL_W as W, PANEL_H as H } from './levels.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [p, col] of stops) g.addColorStop(p, col);
  return g;
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 15 * s, col); ell(c, x + 26 * s, y + 3 * s, 26 * s, 12 * s, col);
  ell(c, x - 27 * s, y + 4 * s, 24 * s, 11 * s, col); ell(c, x + 4 * s, y - 9 * s, 24 * s, 14 * s, col);
}
function bird(c, x, y, s, col) {
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function tree(c, x, y, s, leaf, trunk = '#6b4632') {
  c.fillStyle = trunk; rr(c, x - 6 * s, y - 52 * s, 12 * s, 54 * s, 5 * s); c.fill();
  circ(c, x, y - 92 * s, 42 * s, leaf); circ(c, x - 34 * s, y - 66 * s, 30 * s, leaf);
  circ(c, x + 34 * s, y - 66 * s, 30 * s, leaf); circ(c, x, y - 58 * s, 34 * s, leaf);
}
function pine(c, x, y, s, col, snow = false) {
  c.fillStyle = '#5a3d2b'; rr(c, x - 5 * s, y - 18 * s, 10 * s, 20 * s, 3); c.fill();
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 13) * s, top = y - (118 - i * 34) * s;
    poly(c, [[x - w / 2, top + 52 * s], [x + w / 2, top + 52 * s], [x, top]], col);
    if (snow) poly(c, [[x - w / 4, top + 30 * s], [x + w / 4, top + 30 * s], [x, top]], 'rgba(255,255,255,.85)');
  }
}
function cat(c, x, y, s, fur, stripe) {
  ell(c, x, y, 30 * s, 17 * s, fur); // body
  circ(c, x + 26 * s, y - 14 * s, 15 * s, fur); // head
  poly(c, [[x + 15 * s, y - 24 * s], [x + 19 * s, y - 38 * s], [x + 26 * s, y - 26 * s]], fur);
  poly(c, [[x + 29 * s, y - 27 * s], [x + 37 * s, y - 38 * s], [x + 39 * s, y - 23 * s]], fur);
  c.beginPath(); c.arc(x - 30 * s, y - 8 * s, 17 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = fur; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  for (let i = 0; i < 3; i++) line(c, x - 12 * s + i * 11 * s, y - 15 * s, x - 15 * s + i * 11 * s, y - 3 * s, stripe, 3 * s);
  circ(c, x + 31 * s, y - 15 * s, 2.2 * s, '#26202e');
  line(c, x + 38 * s, y - 9 * s, x + 48 * s, y - 11 * s, 'rgba(38,32,46,.6)', 1.4 * s);
  line(c, x + 38 * s, y - 7 * s, x + 48 * s, y - 4 * s, 'rgba(38,32,46,.6)', 1.4 * s);
}
function windowLit(c, x, y, w, h, lit, frame = '#4a3428') {
  c.fillStyle = frame; rr(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
  c.fillStyle = lit ? '#ffd968' : '#9fc6d8'; rr(c, x, y, w, h, 2); c.fill();
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (lit) { const g = c.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, 46);
    g.addColorStop(0, 'rgba(255,205,90,.45)'); g.addColorStop(1, 'rgba(255,205,90,0)');
    c.fillStyle = g; c.fillRect(x - 44, y - 44, w + 88, h + 88); }
}

// ---------------------------------------------------------------- harbor
function drawHarbor(c, ch, t) {
  c.fillStyle = grad(c, 0, 0, 0, 330, [[0, '#3b2a63'], [0.45, '#9c4a72'], [0.78, '#e87a5d'], [1, '#f7b267']]);
  c.fillRect(0, 0, W, 336);
  // sun (diff: pale + smaller)
  const sunR = ch('sun') ? 30 : 42;
  const glow = c.createRadialGradient(452, 96, 6, 452, 96, 110);
  glow.addColorStop(0, ch('sun') ? 'rgba(255,240,200,.55)' : 'rgba(255,190,90,.75)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = glow; c.fillRect(330, 0, 244, 220);
  circ(c, 452, 96, sunR, ch('sun') ? '#ffe9c4' : '#ffb84d');
  circ(c, 452, 96, sunR * 0.78, ch('sun') ? '#fff6dd' : '#ffd23f');
  cloud(c, 110, 66, 1, 'rgba(255,190,170,.75)'); cloud(c, 300, 44, 0.8, 'rgba(255,170,160,.6)');
  cloud(c, 540, 180, 0.7, 'rgba(255,200,175,.55)');
  bird(c, 250, 96, 1, '#33244d'); bird(c, 292, 118, 0.8, '#33244d');
  if (!ch('gull')) bird(c, 204, 138, 1.7, '#241839');
  // distant headland + harbour houses
  poly(c, [[0, 300], [90, 238], [190, 272], [260, 300], [260, 336], [0, 336]], '#5d3a5e');
  const houses = [[26, 238, '#8a4b5e'], [70, 222, '#a85d68'], [118, 244, '#7c4460']];
  houses.forEach(([x, y, col], i) => {
    c.fillStyle = col; c.fillRect(x, y, 42, 62);
    poly(c, [[x - 5, y], [x + 47, y], [x + 21, y - 24]], '#46304f');
    windowLit(c, x + 7, y + 12, 12, 16, i !== 1);
    if (i === 1) windowLit(c, 84 - 6, 252 - 8, 12, 16, ch('window'));
    else windowLit(c, x + 24, y + 34, 12, 16, i === 0);
  });
  // sea
  c.fillStyle = grad(c, 0, 330, 0, H, [[0, '#e8875f'], [0.25, '#7e5a8c'], [1, '#2e3a6e']]);
  c.fillRect(0, 330, W, H - 330);
  const r = rng(7);
  for (let i = 0; i < 46; i++) {
    const y = 342 + r() * 150, x = r() * W, len = 14 + r() * 42;
    const nearSun = Math.abs(x - 452) < 70;
    line(c, x, y, x + len, y, nearSun ? 'rgba(255,205,110,.75)' : 'rgba(190,200,255,.35)', 2.4);
  }
  // lighthouse (diff: lamp dark)
  const lx = 548;
  poly(c, [[lx - 34, 336], [lx + 34, 336], [lx + 20, 300], [lx - 20, 300]], '#4a3a5e');
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? '#e8e3da' : '#d64550';
    const y0 = 300 - i * 34, w0 = 30 - i * 3;
    poly(c, [[lx - w0, y0], [lx + w0, y0], [lx + w0 - 3, y0 - 34], [lx - w0 + 3, y0 - 34]], c.fillStyle);
  }
  c.fillStyle = '#33304a'; rr(c, lx - 17, 140, 34, 26, 4); c.fill();
  if (!ch('lamp')) {
    const beam = grad(c, lx, 150, lx - 220, 196, [[0, 'rgba(255,230,140,.5)'], [1, 'rgba(255,230,140,0)']]);
    poly(c, [[lx - 8, 146], [lx - 230, 178], [lx - 230, 222], [lx - 8, 160]], beam);
    circ(c, lx, 153, 9, '#ffe873');
  } else circ(c, lx, 153, 9, '#5a5f7a');
  poly(c, [[lx - 20, 142], [lx + 20, 142], [lx, 116]], '#33304a');
  // main sailboat (diffs: sail stripe, flag)
  const bx = 210, by = 392 + Math.sin(t * 1.4) * 3;
  line(c, bx, by - 196, bx, by - 6, '#4a3428', 5);
  poly(c, [[bx + 6, by - 190], [bx + 6, by - 24], [bx + 88, by - 24]], '#f4ead8');
  c.save();
  c.beginPath();
  c.moveTo(bx + 6, by - 190); c.lineTo(bx + 6, by - 24); c.lineTo(bx + 88, by - 24);
  c.closePath(); c.clip();
  c.fillStyle = ch('sail') ? '#2a9d8f' : '#e63946';
  c.fillRect(bx + 6, by - 124, 92, 46);
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.fillRect(bx + 6, by - 92, 92, 10);
  c.restore();
  poly(c, [[bx - 6, by - 178], [bx - 6, by - 24], [bx - 66, by - 24]], '#e9dcc3');
  poly(c, [[bx, by - 210], [bx + 40, by - 200], [bx, by - 190]], ch('flag') ? '#2a9d8f' : '#ffd23f');
  poly(c, [[bx - 84, by], [bx + 96, by], [bx + 70, by + 34], [bx - 56, by + 34]], '#7c4a2d');
  c.fillStyle = '#96603a'; c.fillRect(bx - 84, by - 6, 180, 9);
  circ(c, bx - 30, by + 16, 7, '#f4ead8'); circ(c, bx + 8, by + 16, 7, '#f4ead8'); circ(c, bx + 46, by + 16, 7, '#f4ead8');
  ell(c, bx + 4, by + 44, 96, 9, 'rgba(20,16,50,.35)');
  // small boat
  const sx = 392, sy = 442 + Math.cos(t * 1.1) * 2.5;
  line(c, sx, sy - 92, sx, sy - 4, '#4a3428', 4);
  poly(c, [[sx + 5, sy - 88], [sx + 5, sy - 14], [sx + 52, sy - 14]], '#f7f0dd');
  poly(c, [[sx - 52, sy], [sx + 62, sy], [sx + 44, sy + 22], [sx - 36, sy + 22]], '#4361a8');
  // buoy (diff: colour)
  const buoyCol = ch('buoy') ? '#2a9d8f' : '#e63946';
  poly(c, [[486, 378], [504, 414], [468, 414]], buoyCol);
  c.fillStyle = '#f4ead8'; c.fillRect(474, 398, 24, 7);
  circ(c, 486, 376, 6, '#ffd23f');
  ell(c, 486, 420, 30, 6, 'rgba(20,16,50,.3)');
  // dock + crates + barrels (diff: extra barrel)
  c.fillStyle = '#5d4030'; c.fillRect(0, 452, 250, 60);
  for (let i = 0; i < 7; i++) line(c, i * 38, 452, i * 38, 512, 'rgba(0,0,0,.25)', 3);
  c.fillStyle = '#7a5638'; c.fillRect(0, 446, 250, 10);
  const barrel = (x, y, col) => {
    c.fillStyle = col; rr(c, x - 17, y - 40, 34, 42, 9); c.fill();
    line(c, x - 17, y - 30, x + 17, y - 30, 'rgba(0,0,0,.3)', 4);
    line(c, x - 17, y - 12, x + 17, y - 12, 'rgba(0,0,0,.3)', 4);
    ell(c, x, y - 40, 17, 6, '#a67c52');
  };
  barrel(48, 450, '#8a5a34'); barrel(140, 452, '#96603a');
  if (ch('barrel')) barrel(96, 452, '#7c4a2d');
  c.fillStyle = '#a67c52'; rr(c, 176, 408, 44, 40, 3); c.fill();
  line(c, 176, 408, 220, 448, 'rgba(90,55,25,.7)', 4); line(c, 220, 408, 176, 448, 'rgba(90,55,25,.7)', 4);
  // lamp post on dock
  line(c, 236, 446, 236, 372, '#33304a', 5);
  circ(c, 236, 364, 10, '#ffe873');
  const lg = c.createRadialGradient(236, 364, 4, 236, 364, 52);
  lg.addColorStop(0, 'rgba(255,220,120,.5)'); lg.addColorStop(1, 'rgba(255,220,120,0)');
  c.fillStyle = lg; c.fillRect(184, 312, 104, 104);
}

// ---------------------------------------------------------------- kitchen
function drawKitchen(c, ch) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#f7e3c3'], [1, '#eecfa8']]);
  c.fillRect(0, 0, W, H);
  // wall tiles
  c.strokeStyle = 'rgba(190,150,105,.35)'; c.lineWidth = 2;
  for (let x = 0; x <= W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 330); c.stroke(); }
  for (let y = 0; y <= 330; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // floor
  c.fillStyle = '#b07a4f'; c.fillRect(0, 400, W, 112);
  for (let i = 0; i < 9; i++) line(c, i * 76 - 30, 512, i * 76 + 26, 400, 'rgba(90,50,20,.35)', 3);
  ell(c, 310, 472, 190, 34, '#c94f4f'); ell(c, 310, 472, 160, 26, '#e07a5f'); ell(c, 310, 472, 120, 18, '#f2cc8f');
  // window + curtains (diff: curtain colour)
  const curt = ch('curtain') ? '#2a9d8f' : '#e07a5f';
  c.fillStyle = '#7c5a3a'; rr(c, 66, 46, 176, 176, 8); c.fill();
  c.fillStyle = grad(c, 0, 54, 0, 214, [[0, '#aee3f5'], [1, '#e8f7d8']]);
  c.fillRect(76, 56, 156, 156);
  circ(c, 196, 92, 20, '#ffd23f'); cloud(c, 118, 96, 0.62, 'rgba(255,255,255,.9)');
  poly(c, [[76, 212], [130, 160], [186, 212]], '#7fb069');
  poly(c, [[150, 212], [206, 168], [232, 212]], '#5d9153');
  line(c, 154, 56, 154, 212, '#7c5a3a', 6);
  for (const sgn of [-1, 1]) {
    const x = sgn < 0 ? 62 : 246;
    c.fillStyle = curt;
    c.beginPath(); c.moveTo(x, 40);
    c.quadraticCurveTo(x + sgn * -34, 128, x + (sgn < 0 ? 6 : -6), 228);
    c.lineTo(x + (sgn < 0 ? 40 : -40), 228);
    c.quadraticCurveTo(x + (sgn < 0 ? 26 : -26), 128, x + (sgn < 0 ? 40 : -40), 40);
    c.closePath(); c.fill();
    for (let i = 0; i < 3; i++)
      line(c, x + (sgn < 0 ? 10 + i * 11 : -10 - i * 11), 52, x + (sgn < 0 ? 14 + i * 9 : -14 - i * 9), 218, 'rgba(0,0,0,.16)', 4);
  }
  line(c, 52, 38, 256, 38, '#7c5a3a', 6);
  circ(c, 52, 38, 7, '#a67c52'); circ(c, 256, 38, 7, '#a67c52');
  // clock (diff: hands)
  circ(c, 500, 92, 42, '#7c5a3a'); circ(c, 500, 92, 36, '#fff8ea');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, 500 + Math.cos(a) * 29, 92 + Math.sin(a) * 29, 500 + Math.cos(a) * 33, 92 + Math.sin(a) * 33, '#7c5a3a', 3);
  }
  const ha = ch('clock') ? -0.5 : -2.2, ma = ch('clock') ? 2.4 : 0.6;
  line(c, 500, 92, 500 + Math.cos(ha) * 19, 92 + Math.sin(ha) * 19, '#33304a', 5);
  line(c, 500, 92, 500 + Math.cos(ma) * 28, 92 + Math.sin(ma) * 28, '#33304a', 4);
  circ(c, 500, 92, 4, '#e07a5f');
  // picture (diff: flower -> sun)
  c.fillStyle = '#7c5a3a'; rr(c, 330, 66, 84, 88, 5); c.fill();
  c.fillStyle = '#fdf3d8'; c.fillRect(338, 74, 68, 72);
  if (ch('picture')) {
    circ(c, 372, 104, 17, '#ffb84d');
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4;
      line(c, 372 + Math.cos(a) * 21, 104 + Math.sin(a) * 21, 372 + Math.cos(a) * 29, 104 + Math.sin(a) * 29, '#e8875f', 4); }
    poly(c, [[338, 146], [366, 122], [392, 146]], '#7fb069');
  } else {
    line(c, 372, 146, 372, 112, '#5d9153', 5);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3;
      ell(c, 372 + Math.cos(a) * 15, 100 + Math.sin(a) * 15, 11, 7, '#e07a9f', a); }
    circ(c, 372, 100, 9, '#ffd23f');
    ell(c, 356, 130, 12, 6, '#7fb069', -0.6);
  }
  // shelf with jars
  c.fillStyle = '#96603a'; rr(c, 286, 196, 150, 10, 4); c.fill();
  const jars = [[306, '#e63946'], [340, '#f4a261'], [374, '#2a9d8f'], [408, '#e9c46a']];
  jars.forEach(([x, col]) => {
    c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, x - 13, 160, 26, 36, 6); c.fill();
    c.fillStyle = col; rr(c, x - 11, 176, 22, 18, 5); c.fill();
    c.fillStyle = '#7c5a3a'; rr(c, x - 14, 154, 28, 8, 3); c.fill();
  });
  // cabinets + counter
  c.fillStyle = '#5d8a7a'; c.fillRect(24, 336, 380, 76);
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3;
    c.strokeRect(36 + i * 94, 348, 80, 52);
    circ(c, 104 + i * 94, 374, 5, '#e9c46a');
  }
  c.fillStyle = '#8a5a34'; rr(c, 16, 322, 396, 16, 5); c.fill();
  // stove + kettle (diff: kettle colour)
  c.fillStyle = '#3d405b'; rr(c, 76, 292, 92, 32, 6); c.fill();
  circ(c, 98, 306, 13, '#26283d'); circ(c, 142, 306, 16, '#26283d');
  const ket = ch('kettle') ? '#4361a8' : '#e63946';
  ell(c, 118, 282, 30, 24, ket);
  poly(c, [[92, 276], [74, 262], [88, 290]], ket);
  c.beginPath(); c.arc(118, 264, 17, Math.PI, 0); c.strokeStyle = '#33304a'; c.lineWidth = 5; c.stroke();
  circ(c, 118, 256, 6, '#33304a');
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.arc(80 + i * 4, 244 - i * 13, 6 + i * 2, 0, 7);
    c.strokeStyle = 'rgba(160,170,190,.65)'; c.lineWidth = 3; c.stroke();
  }
  // fruit bowl (diff: an apple gone)
  ell(c, 252, 330, 52, 15, '#4361a8');
  circ(c, 224, 316, 15, '#f4a261'); circ(c, 252, 310, 16, '#e63946'); circ(c, 280, 316, 15, '#f4a261');
  if (!ch('apple')) { circ(c, 238, 300, 14, '#e63946'); line(c, 238, 288, 242, 280, '#5d4030', 3); ell(c, 248, 282, 8, 4, '#7fb069', -0.5); }
  line(c, 252, 296, 256, 288, '#5d4030', 3); ell(c, 262, 290, 8, 4, '#7fb069', -0.5);
  // fridge with magnets
  c.fillStyle = '#dfe7ea'; rr(c, 440, 196, 92, 216, 10); c.fill();
  line(c, 440, 262, 532, 262, '#b9c6cc', 4);
  line(c, 520, 214, 520, 248, '#9fb2ba', 6); line(c, 520, 276, 520, 322, '#9fb2ba', 6);
  [['#e63946', 466, 222], ['#ffd23f', 492, 238], ['#2a9d8f', 470, 286], ['#4361a8', 500, 306]]
    .forEach(([col, x, y]) => circ(c, x, y, 7, col));
  c.fillStyle = '#fff8ea'; rr(c, 458, 318, 44, 54, 3); c.fill();
  for (let i = 0; i < 4; i++) line(c, 466, 332 + i * 10, 494 - (i % 2) * 10, 332 + i * 10, '#9aa5b1', 3);
  // plant on fridge-side stool (diff: pot colour)
  c.fillStyle = '#96603a'; rr(c, 540, 356, 52, 10, 4); c.fill();
  line(c, 548, 366, 544, 412, '#7c4a2d', 6); line(c, 584, 366, 588, 412, '#7c4a2d', 6);
  poly(c, [[532, 322], [580, 322], [572, 356], [540, 356]], ch('plant') ? '#4361a8' : '#c94f4f');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38;
    ell(c, 556 + Math.cos(a) * 26, 312 + Math.sin(a) * 26, 17, 7, i % 2 ? '#5d9153' : '#7fb069', a);
  }
  // table, chairs, mug (diff: mug colour), teapot, croissant plate
  c.fillStyle = '#a67c52'; ell(c, 320, 404, 128, 26, '#a67c52');
  c.fillStyle = '#8a5a34'; rr(c, 308, 404, 24, 66, 6); c.fill();
  ell(c, 320, 478, 62, 11, '#7c4a2d');
  for (const cx of [196, 444]) {
    c.fillStyle = '#7c5a3a'; rr(c, cx - 26, 356, 52, 12, 5); c.fill();
    rr(c, cx - 26, 300, 10, 60, 4); c.fill(); rr(c, cx + 16, 300, 10, 60, 4); c.fill();
    rr(c, cx - 26, 318, 52, 9, 4); c.fill();
    line(c, cx - 20, 368, cx - 24, 428, '#6b4632', 7); line(c, cx + 20, 368, cx + 24, 428, '#6b4632', 7);
  }
  const mug = ch('mug') ? '#e9c46a' : '#2a9d8f';
  c.fillStyle = mug; rr(c, 306, 362, 32, 26, 5); c.fill();
  c.beginPath(); c.arc(344, 375, 10, -1.2, 1.2); c.strokeStyle = mug; c.lineWidth = 6; c.stroke();
  ell(c, 322, 363, 15, 4, '#6b4632');
  ell(c, 392, 396, 34, 9, '#f4ead8');
  ell(c, 380, 388, 17, 10, '#e0a458', -0.4); ell(c, 404, 388, 17, 10, '#e0a458', 0.4);
  ell(c, 392, 384, 16, 11, '#eda95c');
  // cat on cushion (diff: gone)
  ell(c, 512, 462, 58, 18, '#4361a8'); ell(c, 512, 456, 50, 15, '#5a7fc4');
  if (!ch('cat')) cat(c, 500, 440, 1.05, '#f4a261', '#c97b3d');
  // pendant lamp
  line(c, 320, 0, 320, 54, '#33304a', 4);
  poly(c, [[288, 86], [352, 86], [334, 52], [306, 52]], '#3d8a7a');
  circ(c, 320, 90, 9, '#ffe873');
}

// ---------------------------------------------------------------- garden
function drawGarden(c, ch, t) {
  c.fillStyle = grad(c, 0, 0, 0, 330, [[0, '#7ec8e3'], [1, '#dff3e4']]);
  c.fillRect(0, 0, W, H);
  circ(c, 84, 72, 34, '#ffd23f'); circ(c, 84, 72, 27, '#ffe873');
  cloud(c, 240, 64, 1, 'rgba(255,255,255,.95)'); cloud(c, 520, 120, 0.8, 'rgba(255,255,255,.9)');
  bird(c, 356, 96, 0.9, '#3d5a73'); bird(c, 396, 122, 0.7, '#3d5a73');
  // kite (diff: gone)
  if (!ch('kite')) {
    const kx = 470 + Math.sin(t * 1.3) * 5, ky = 84 + Math.cos(t * 1.7) * 4;
    poly(c, [[kx, ky - 34], [kx + 26, ky], [kx, ky + 40], [kx - 26, ky]], '#e63946');
    poly(c, [[kx, ky - 34], [kx + 26, ky], [kx, ky]], '#ffd23f');
    poly(c, [[kx, ky], [kx - 26, ky], [kx, ky + 40]], '#2a9d8f');
    c.beginPath(); c.moveTo(kx, ky + 40);
    c.quadraticCurveTo(kx - 26, ky + 84, kx + 8, ky + 124);
    c.strokeStyle = '#3d5a73'; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 3; i++) poly(c, [[kx - 12 + i * 8, ky + 66 + i * 22], [kx + 2 + i * 8, ky + 72 + i * 22], [kx - 12 + i * 8, ky + 80 + i * 22]], '#e07a9f');
  }
  // hills + lawn
  ell(c, 110, 356, 300, 96, '#8fce7a'); ell(c, 520, 366, 300, 104, '#7cc46a');
  c.fillStyle = grad(c, 0, 330, 0, H, [[0, '#79bd63'], [1, '#4e9a4e']]);
  c.fillRect(0, 348, W, H - 348);
  const r = rng(21);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 356 + r() * 148;
    line(c, x, y, x + 3, y - 9, 'rgba(35,110,45,.55)', 2.4);
  }
  // fence
  for (let x = 330; x < 608; x += 34) {
    c.fillStyle = '#f4ead8'; rr(c, x, 288, 15, 62, 4); c.fill();
    poly(c, [[x, 292], [x + 15, 292], [x + 7.5, 278]], '#f4ead8');
  }
  c.fillStyle = '#e9dcc3'; c.fillRect(326, 304, 282, 9); c.fillRect(326, 330, 282, 9);
  // big apple tree (diff: apples gone)
  tree(c, 118, 356, 1.55, '#4e9a4e');
  tree(c, 118, 356, 1.3, '#5cab57');
  if (!ch('apples')) {
    const rr2 = rng(5);
    for (let i = 0; i < 11; i++) {
      const a = rr2() * 6.28, rad = 26 + rr2() * 52;
      circ(c, 118 + Math.cos(a) * rad, 218 + Math.sin(a) * rad * 0.82, 8, '#e63946');
      circ(c, 115 + Math.cos(a) * rad, 215 + Math.sin(a) * rad * 0.82, 2.6, 'rgba(255,255,255,.8)');
    }
  }
  // swing from branch
  line(c, 196, 252, 196, 330, '#7c5a3a', 3); line(c, 232, 262, 232, 330, '#7c5a3a', 3);
  c.fillStyle = '#96603a'; rr(c, 188, 330, 52, 9, 4); c.fill();
  // birdhouse on post (diff: colour)
  line(c, 528, 348, 528, 246, '#7c5a3a', 8);
  const bh = ch('birdhouse') ? '#e07a9f' : '#4361a8';
  c.fillStyle = bh; rr(c, 502, 196, 52, 52, 5); c.fill();
  poly(c, [[496, 200], [560, 200], [528, 172]], '#7c4a2d');
  circ(c, 528, 220, 11, '#26283d'); line(c, 516, 240, 540, 240, '#7c4a2d', 5);
  bird(c, 528, 158, 0.8, '#3d5a73');
  // pond + ducks (diff: extra duckling)
  ell(c, 132, 458, 118, 42, '#5aa9c9'); ell(c, 132, 452, 104, 34, '#7ec8e3');
  const duck = (x, y, s) => {
    ell(c, x, y, 24 * s, 14 * s, '#fff8ea');
    circ(c, x + 20 * s, y - 13 * s, 11 * s, '#fff8ea');
    poly(c, [[x + 29 * s, y - 14 * s], [x + 42 * s, y - 10 * s], [x + 29 * s, y - 7 * s]], '#f4a261');
    circ(c, x + 23 * s, y - 15 * s, 2.2 * s, '#26202e');
    ell(c, x - 4 * s, y - 3 * s, 13 * s, 7 * s, '#e9dcc3', -0.25);
  };
  duck(104, 448, 1); duck(186, 466, 0.8);
  if (ch('duck')) duck(150, 452, 0.52);
  for (const [x, y] of [[52, 470], [216, 440]]) {
    ell(c, x, y, 17, 7, '#5cab57'); circ(c, x + 4, y - 6, 6, '#e07a9f');
  }
  // flower beds (diff: bed colour) + scattered flowers
  const bedCol = ch('flowers') ? '#9b5de5' : '#e07a9f';
  const flower = (x, y, col, s = 1) => {
    line(c, x, y + 12 * s, x, y, '#3e7d3e', 3);
    for (let i = 0; i < 5; i++) { const a = (i * 6.28) / 5;
      circ(c, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, col); }
    circ(c, x, y, 4 * s, '#ffd23f');
  };
  ell(c, 420, 348, 74, 22, '#6b4a2f');
  [[372, 336], [404, 326], [436, 334], [464, 324], [420, 344]].forEach(([x, y]) => flower(x, y, bedCol, 1.15));
  [[286, 372, '#ffd23f'], [540, 392, '#e07a9f'], [566, 428, '#f4f1de'], [36, 392, '#e07a9f'],
   [262, 486, '#f4f1de'], [580, 486, '#ffd23f']].forEach(([x, y, col]) => flower(x, y, col));
  // picnic blanket (diff: checks) + food + hat (diff: gone)
  const chkA = ch('blanket') ? '#2a9d8f' : '#e63946';
  c.save();
  c.translate(320, 438); c.transform(1, 0, -0.32, 0.52, 0, 0);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    c.fillStyle = (i + j) % 2 ? '#fff8ea' : chkA;
    c.fillRect(-108 + i * 36, -72 + j * 36, 36, 36);
  }
  c.restore();
  ell(c, 282, 420, 30, 11, '#f4ead8');
  poly(c, [[264, 418], [300, 418], [282, 402]], '#f2cc8f');
  poly(c, [[268, 416], [296, 416], [282, 406]], '#7fb069');
  ell(c, 356, 436, 26, 10, '#f4ead8');
  circ(c, 346, 430, 10, '#e63946'); circ(c, 364, 430, 10, '#f4a261');
  c.fillStyle = '#a67c52'; rr(c, 384, 398, 46, 34, 6); c.fill();
  c.beginPath(); c.arc(407, 400, 20, Math.PI, 0); c.strokeStyle = '#8a5a34'; c.lineWidth = 6; c.stroke();
  line(c, 384, 414, 430, 414, '#8a5a34', 5);
  if (!ch('hat')) {
    ell(c, 250, 376, 34, 10, '#f2cc8f');
    c.beginPath(); c.arc(250, 374, 19, Math.PI, 0); c.fillStyle = '#e9c46a'; c.fill();
    c.fillStyle = '#e07a9f'; c.fillRect(231, 366, 38, 7);
  }
  // butterfly (diff: wing colour)
  const bf = ch('butterfly') ? '#9b5de5' : '#f4842c';
  const bx = 128 + Math.sin(t * 2.1) * 6, by = 190 + Math.cos(t * 2.7) * 5;
  ell(c, bx - 15, by - 9, 16, 10, bf, -0.6); ell(c, bx + 15, by - 9, 16, 10, bf, 0.6);
  ell(c, bx - 12, by + 9, 12, 8, bf, 0.5); ell(c, bx + 12, by + 9, 12, 8, bf, -0.5);
  circ(c, bx - 16, by - 10, 4, '#fff8ea'); circ(c, bx + 16, by - 10, 4, '#fff8ea');
  ell(c, bx, by, 4.5, 15, '#33304a');
  line(c, bx, by - 14, bx - 9, by - 26, '#33304a', 2); line(c, bx, by - 14, bx + 9, by - 26, '#33304a', 2);
  // watering can (diff: colour)
  const can = ch('can') ? '#e9c46a' : '#2a9d8f';
  c.fillStyle = can; rr(c, 458, 424, 42, 34, 8); c.fill();
  poly(c, [[458, 434], [432, 418], [438, 408], [460, 422]], can);
  circ(c, 435, 412, 8, can);
  c.beginPath(); c.arc(479, 424, 17, Math.PI, 0); c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  // bench + book
  c.fillStyle = '#8a5a34';
  rr(c, 24, 330, 96, 10, 4); c.fill(); rr(c, 24, 308, 96, 9, 4); c.fill();
  line(c, 36, 340, 36, 372, '#6b4632', 7); line(c, 108, 340, 108, 372, '#6b4632', 7);
  c.fillStyle = '#4361a8'; rr(c, 72, 318, 30, 10, 2); c.fill();
  c.fillStyle = '#fff8ea'; rr(c, 75, 320, 24, 6, 2); c.fill();
}

// ---------------------------------------------------------------- night market
function lantern(c, x, y, s, col) {
  const g = c.createRadialGradient(x, y, 4, x, y, 54 * s);
  g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = g; c.fillRect(x - 54 * s, y - 54 * s, 108 * s, 108 * s);
  ell(c, x, y, 21 * s, 26 * s, col);
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(k) * 21 * s + 3, 26 * s, 0, 0, 7);
    c.strokeStyle = 'rgba(120,40,20,.45)'; c.lineWidth = 1.6; c.stroke();
  }
  c.fillStyle = '#8a5a34'; rr(c, x - 9 * s, y - 31 * s, 18 * s, 7 * s, 2); c.fill();
  rr(c, x - 9 * s, y + 24 * s, 18 * s, 7 * s, 2); c.fill();
  line(c, x, y + 31 * s, x, y + 48 * s, '#e9c46a', 3);
  circ(c, x, y, 5 * s, 'rgba(255,240,190,.9)');
}
function stall(c, x, y, w, awnA, awnB, goods) {
  // counter
  c.fillStyle = '#6b4632'; rr(c, x, y + 92, w, 74, 5); c.fill();
  c.fillStyle = '#8a5a34'; rr(c, x - 6, y + 84, w + 12, 13, 5); c.fill();
  for (let i = 0; i < 4; i++) line(c, x + 14 + i * (w / 4), y + 104, x + 14 + i * (w / 4), y + 158, 'rgba(0,0,0,.25)', 4);
  // posts + awning stripes
  line(c, x + 8, y + 92, x + 8, y, '#5a3d2b', 7);
  line(c, x + w - 8, y + 92, x + w - 8, y, '#5a3d2b', 7);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? awnB : awnA;
    const sx = x - 12 + (i * (w + 24)) / 6;
    poly(c, [[sx, y + 26], [sx + (w + 24) / 6, y + 26], [sx + (w + 24) / 6 - 8, y - 18], [sx + 8, y - 18]], c.fillStyle);
    circ(c, sx + (w + 24) / 12, y + 27, (w + 24) / 12, c.fillStyle);
  }
  goods(c, x, y, w);
}
function drawMarket(c, ch, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#191238'], [0.55, '#37255e'], [1, '#4a2c5e']]);
  c.fillRect(0, 0, W, H);
  const r = rng(31);
  for (let i = 0; i < 70; i++) circ(c, r() * W, r() * 220, r() * 1.8 + 0.6, 'rgba(255,246,220,.85)');
  // moon (diff: crescent)
  if (ch('moon')) {
    circ(c, 536, 70, 30, '#f7ead0');
    circ(c, 552, 60, 26, '#1e1745');
  } else { circ(c, 536, 70, 30, '#f7ead0'); circ(c, 526, 62, 6, '#e3d3ae'); circ(c, 546, 82, 5, '#e3d3ae'); }
  // rooftops silhouette
  poly(c, [[0, 250], [0, 196], [70, 168], [140, 196], [140, 250]], '#241a45');
  poly(c, [[430, 250], [430, 186], [510, 156], [590, 186], [608, 200], [608, 250]], '#241a45');
  windowLit(c, 40, 210, 16, 20, true, '#171233'); windowLit(c, 490, 202, 16, 20, true, '#171233');
  // banner (diff: star -> heart-ish diamond)
  line(c, 196, 62, 404, 62, '#e9c46a', 3);
  c.fillStyle = '#c94f4f'; rr(c, 238, 66, 124, 58, 8); c.fill();
  c.strokeStyle = '#e9c46a'; c.lineWidth = 3; rr(c, 246, 74, 108, 42, 6); c.stroke();
  if (ch('banner')) {
    poly(c, [[300, 78], [318, 96], [300, 116], [282, 96]], '#ffd23f');
    circ(c, 300, 96, 6, '#c94f4f');
  } else star(c, 300, 96, 19, '#ffd23f');
  for (let i = 0; i < 5; i++) {
    const x = 206 + i * 48;
    poly(c, [[x, 62], [x + 22, 62], [x + 11, 86]], ['#e07a9f', '#2a9d8f', '#e9c46a', '#4361a8', '#e07a5f'][i]);
  }
  // string lights (diff: one bulb out at 404,128)
  const stringLights = (x0, y0, x1, y1, sag, outIdx = -1) => {
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    c.strokeStyle = 'rgba(20,14,40,.8)'; c.lineWidth = 2.4; c.stroke();
    const cols = ['#ffd23f', '#e07a9f', '#7ec8e3', '#f4842c', '#a7e08b'];
    for (let i = 1; i < 10; i++) {
      const u = i / 10;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (Math.max(y0, y1) + sag) + u * u * y1;
      line(c, x, y, x, y + 7, '#171233', 2.4);
      if (i === outIdx) { circ(c, x, y + 13, 6, '#4a4468'); }
      else {
        const g = c.createRadialGradient(x, y + 13, 2, x, y + 13, 20);
        g.addColorStop(0, 'rgba(255,220,140,.55)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        c.fillStyle = g; c.fillRect(x - 20, y - 7, 40, 40);
        circ(c, x, y + 13, 6, cols[i % 5]);
      }
    }
  };
  stringLights(6, 96, 300, 84, 52);
  stringLights(300, 84, 602, 104, 58, ch('bulb') ? 4 : -1);
  // ground
  c.fillStyle = grad(c, 0, 400, 0, H, [[0, '#3c2a52'], [1, '#2a1d40']]);
  c.fillRect(0, 408, W, 104);
  const r2 = rng(9);
  for (let i = 0; i < 26; i++) ell(c, r2() * W, 420 + r2() * 82, 22 + r2() * 20, 6, 'rgba(255,220,170,.07)');
  // left stall: fruit (diffs: fruit colour, sign colour)
  stall(c, 34, 238, 168, '#e07a5f', '#f4ead8', (c2, x, y) => {
    const fruit = ch('oranges') ? '#a7c957' : '#f4842c';
    for (const [cx, cy] of [[70, 318], [150, 318]]) {
      c2.fillStyle = '#8a5a34'; rr(c2, cx - 34, cy + 16, 68, 30, 4); c2.fill();
      for (let i = 0; i < 6; i++) circ(c2, cx - 24 + (i % 3) * 24, cy + 8 - Math.floor(i / 3) * 17, 13, fruit);
      circ(c2, cx, cy - 16, 13, fruit);
      ell(c2, cx + 6, cy - 28, 8, 4, '#5cab57', -0.5);
    }
  });
  c.fillStyle = ch('sign') ? '#2a9d8f' : '#e9c46a';
  rr(c, 58, 284, 52, 34, 6); c.fill();
  star(c, 84, 301, 11, '#7c3a2d');
  // middle stall (diff: awning colours)
  stall(c, 222, 222, 172, ch('awning') ? '#2a9d8f' : '#c94f4f', '#f4ead8', (c2, x, y) => {
    // dumpling steamers
    for (const cx of [268, 348]) {
      for (let i = 0; i < 3; i++) {
        c2.fillStyle = i % 2 ? '#c9a06a' : '#deb887';
        rr(c2, cx - 32, y + 62 - i * 17, 64, 16, 7); c2.fill();
      }
      ell(c2, cx, y + 12, 26, 8, '#c9a06a');
      for (let i = 0; i < 3; i++) {
        c2.beginPath(); c2.arc(cx - 12 + i * 12, y - 6 - i * 4, 6, 0, 7);
        c2.strokeStyle = 'rgba(230,235,255,.6)'; c2.lineWidth = 3; c2.stroke();
      }
    }
  });
  // right stall: toys / jars
  stall(c, 414, 238, 164, '#4361a8', '#f4ead8', (c2, x, y) => {
    const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#e07a9f'];
    for (let i = 0; i < 4; i++) {
      const jx = x + 28 + i * 38;
      c2.fillStyle = 'rgba(255,255,255,.35)'; rr(c2, jx - 14, y + 44, 28, 40, 7); c2.fill();
      circ(c2, jx - 6, y + 70, 7, cols[i]); circ(c2, jx + 6, y + 62, 7, cols[(i + 1) % 4]);
      circ(c2, jx, y + 54, 7, cols[(i + 2) % 4]);
      c2.fillStyle = '#7c4a2d'; rr(c2, jx - 15, y + 38, 30, 8, 3); c2.fill();
    }
  });
  // lanterns (diff: one colour) on poles
  line(c, 110, 408, 110, 176, '#241a45', 6);
  lantern(c, 110, 150, 1.05, ch('lantern') ? '#2a9d8f' : '#e63946');
  line(c, 498, 408, 498, 196, '#241a45', 6);
  lantern(c, 498, 170, 0.9, '#f4842c');
  lantern(c, 308, 158, 0.72, '#e9c46a');
  // balloons (diff: gone)
  if (!ch('balloons')) {
    line(c, 512, 340, 500, 278, 'rgba(240,240,255,.7)', 2);
    line(c, 512, 340, 528, 272, 'rgba(240,240,255,.7)', 2);
    line(c, 512, 340, 512, 262, 'rgba(240,240,255,.7)', 2);
    ell(c, 498, 254, 21, 26, '#e07a9f'); ell(c, 530, 248, 21, 26, '#7ec8e3');
    ell(c, 514, 232, 22, 27, '#ffd23f');
    circ(c, 506, 222, 6, 'rgba(255,255,255,.75)');
  }
  // shoppers silhouettes
  const person = (x, y, s, col, hat) => {
    circ(c, x, y - 58 * s, 13 * s, '#e8b48c');
    if (hat) { ell(c, x, y - 68 * s, 20 * s, 6 * s, hat); c.fillStyle = hat; rr(c, x - 11 * s, y - 82 * s, 22 * s, 15 * s, 6 * s); c.fill(); }
    c.fillStyle = col; rr(c, x - 16 * s, y - 46 * s, 32 * s, 52 * s, 13 * s); c.fill();
    line(c, x - 8 * s, y + 4 * s, x - 10 * s, y + 38 * s, '#2c2440', 9 * s);
    line(c, x + 8 * s, y + 4 * s, x + 12 * s, y + 38 * s, '#2c2440', 9 * s);
  };
  person(196, 428, 1, '#2a9d8f', '#e9c46a');
  person(404, 434, 0.92, '#c94f4f', null);
  // market cat (diff: added)
  if (ch('cat')) cat(c, 422, 458, 0.95, '#3d405b', '#26283d');
  ell(c, 196, 472, 30, 7, 'rgba(0,0,0,.3)'); ell(c, 404, 474, 28, 7, 'rgba(0,0,0,.3)');
}

// ---------------------------------------------------------------- space station
function drawStation(c, ch, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#2b3350'], [1, '#1b2138']]);
  c.fillRect(0, 0, W, H);
  // wall panels + rivets
  c.strokeStyle = 'rgba(140,160,210,.22)'; c.lineWidth = 2;
  for (let x = 0; x <= W; x += 102) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y <= H; y += 86) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const r = rng(4);
  for (let i = 0; i < 40; i++) circ(c, r() * W, r() * H, 2.4, 'rgba(170,190,230,.4)');
  // floor deck
  c.fillStyle = '#232a45'; c.fillRect(0, 452, W, 60);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e9c46a' : '#33304a'; c.fillRect(i * 76, 452, 38, 8); }
  // big window with planet (diff: ring gone, comet added)
  c.fillStyle = '#454f74'; rr(c, 36, 36, 300, 240, 26); c.fill();
  c.save(); rr(c, 48, 48, 276, 216, 20); c.clip();
  c.fillStyle = grad(c, 0, 48, 0, 264, [[0, '#060a24'], [1, '#14204d']]);
  c.fillRect(48, 48, 276, 216);
  const rs = rng(12);
  for (let i = 0; i < 80; i++) circ(c, 52 + rs() * 268, 52 + rs() * 208, rs() * 1.7 + 0.5, 'rgba(255,255,255,.9)');
  if (ch('comet')) {
    const g = grad(c, 228, 56, 292, 92, [[0, 'rgba(160,230,255,0)'], [1, 'rgba(190,240,255,.95)']]);
    poly(c, [[228, 50], [292, 84], [286, 98], [234, 68]], g);
    circ(c, 290, 90, 9, '#dff6ff');
  }
  // ringed planet
  if (!ch('ring')) {
    c.save(); c.translate(170, 156); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, 96, 26, 0, 0, 7);
    c.strokeStyle = 'rgba(233,196,106,.85)'; c.lineWidth = 13; c.stroke();
    c.beginPath(); c.ellipse(0, 0, 96, 26, 0, 0, 7);
    c.strokeStyle = 'rgba(244,162,97,.7)'; c.lineWidth = 5; c.stroke();
    c.restore();
  }
  const pg = c.createRadialGradient(146, 126, 8, 170, 156, 66);
  pg.addColorStop(0, '#a8e0d8'); pg.addColorStop(0.55, '#4aa3a2'); pg.addColorStop(1, '#22667a');
  circ(c, 170, 156, 58, pg);
  c.save(); circ(c, 170, 156, 58, 'rgba(0,0,0,0)'); c.clip();
  ell(c, 146, 138, 44, 12, 'rgba(255,255,255,.35)', -0.2);
  ell(c, 190, 176, 50, 13, 'rgba(20,80,100,.4)', -0.15);
  ell(c, 160, 196, 36, 10, 'rgba(255,255,255,.25)');
  c.restore();
  circ(c, 272, 214, 17, '#c9ced6'); circ(c, 266, 208, 4, '#a8aeb8'); circ(c, 279, 220, 3.4, '#a8aeb8');
  c.restore();
  c.strokeStyle = '#5a6790'; c.lineWidth = 5; rr(c, 36, 36, 300, 240, 26); c.stroke();
  // floating wrench (diff: gone)
  if (!ch('wrench')) {
    c.save(); c.translate(262, 132 + Math.sin(t * 1.6) * 4); c.rotate(0.7);
    c.fillStyle = '#d7dde8'; rr(c, -6, -6, 12, 50, 6); c.fill();
    c.strokeStyle = '#8a94a8'; c.lineWidth = 2; rr(c, -6, -6, 12, 50, 6); c.stroke();
    circ(c, 0, -15, 15, '#d7dde8');
    c.beginPath(); c.arc(0, -15, 15, 0, 7); c.strokeStyle = '#8a94a8'; c.stroke();
    poly(c, [[2, -32], [18, -24], [4, -13]], '#101736');
    circ(c, 0, 36, 6, '#8a94a8');
    c.restore();
  }
  // pipes + vents
  c.strokeStyle = '#55638c'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(360, 30); c.lineTo(580, 30); c.stroke();
  c.strokeStyle = '#46537c'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(360, 56); c.lineTo(580, 56); c.stroke();
  for (const x of [392, 472, 552]) { c.fillStyle = '#6b7aa8'; rr(c, x - 8, 18, 16, 26, 4); c.fill(); }
  c.fillStyle = '#39466e'; rr(c, 366, 84, 66, 44, 8); c.fill();
  for (let i = 0; i < 4; i++) line(c, 374, 94 + i * 9, 424, 94 + i * 9, '#232a45', 5);
  // plant dome (diff: flower gone)
  ell(c, 536, 252, 52, 12, '#39466e');
  c.beginPath(); c.arc(536, 252, 50, Math.PI, 0);
  c.fillStyle = 'rgba(170,225,245,.22)'; c.fill();
  c.strokeStyle = 'rgba(190,235,250,.75)'; c.lineWidth = 3; c.stroke();
  poly(c, [[514, 252], [558, 252], [550, 226], [522, 226]], '#c94f4f');
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ell(c, 536 + Math.cos(a) * 24, 222 + Math.sin(a) * 24, 16, 7, i % 2 ? '#5cab57' : '#7cc46a', a);
  }
  if (!ch('flower')) {
    for (let i = 0; i < 5; i++) { const a = (i * 6.28) / 5;
      circ(c, 536 + Math.cos(a) * 9, 196 + Math.sin(a) * 9, 7, '#e07a9f'); }
    circ(c, 536, 196, 6, '#ffd23f');
  }
  // astronaut (diff: patch colour)
  const ax = 330, ay = 336 + Math.sin(t * 1.2) * 4;
  line(c, ax - 26, ay + 52, ax - 44, ay + 104, '#e8ecf4', 21);
  line(c, ax + 26, ay + 52, ax + 40, ay + 102, '#dfe5f0', 21);
  ell(c, ax - 48, ay + 110, 17, 10, '#c94f4f'); ell(c, ax + 44, ay + 108, 17, 10, '#c94f4f');
  c.fillStyle = '#f2f5fa'; rr(c, ax - 42, ay - 34, 84, 96, 26); c.fill();
  c.fillStyle = '#d5dcea'; rr(c, ax - 42, ay + 34, 84, 12, 6); c.fill();
  line(c, ax - 40, ay - 16, ax - 78, ay + 34, '#e8ecf4', 20);
  line(c, ax + 40, ay - 16, ax + 76, ay - 44, '#e8ecf4', 20);
  circ(c, ax - 80, ay + 38, 13, '#c94f4f'); circ(c, ax + 78, ay - 48, 13, '#c94f4f');
  circ(c, ax, ay - 66, 40, '#f2f5fa');
  const vg = c.createRadialGradient(ax - 12, ay - 80, 6, ax, ay - 66, 34);
  vg.addColorStop(0, '#bfe6f5'); vg.addColorStop(1, '#2c4a73');
  circ(c, ax, ay - 66, 31, vg);
  ell(c, ax - 8, ay - 64, 15, 17, '#e8b48c');
  circ(c, ax - 13, ay - 68, 2.6, '#26202e'); circ(c, ax - 2, ay - 68, 2.6, '#26202e');
  c.beginPath(); c.arc(ax - 8, ay - 58, 7, 0.15, Math.PI - 0.4);
  c.strokeStyle = '#26202e'; c.lineWidth = 2.4; c.stroke();
  ell(c, ax + 14, ay - 84, 12, 6, 'rgba(255,255,255,.75)', -0.6);
  // chest controls + patch (diff)
  c.fillStyle = '#39466e'; rr(c, ax - 24, ay - 16, 48, 40, 8); c.fill();
  circ(c, ax - 12, ay - 4, 6, '#e63946'); circ(c, ax + 4, ay - 4, 6, '#2a9d8f'); circ(c, ax + 18, ay - 4, 6, '#ffd23f');
  c.fillStyle = '#7ec8e3'; rr(c, ax - 18, ay + 8, 36, 9, 3); c.fill();
  // mission patch on the left shoulder (diff: colour)
  circ(c, ax - 29, ay - 22, 15, '#39466e');
  star(c, ax - 29, ay - 22, 10, ch('patch') ? '#2a9d8f' : '#e63946');
  c.beginPath(); c.arc(ax - 29, ay - 22, 15, 0, 7);
  c.strokeStyle = ch('patch') ? '#2a9d8f' : '#e63946'; c.lineWidth = 3; c.stroke();
  // console (diff: light colour)
  c.fillStyle = '#39466e'; rr(c, 44, 330, 168, 122, 12); c.fill();
  c.fillStyle = '#101736'; rr(c, 58, 344, 140, 62, 8); c.fill();
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const x = 66 + i * 5.4, y = 376 + Math.sin(i * 0.9 + t * 3) * 15;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.strokeStyle = '#5ee0a0'; c.lineWidth = 3; c.stroke();
  const lightCol = ch('panel') ? '#e63946' : '#5ee0a0';
  circ(c, 118, 392 + 34, 11, lightCol);
  circ(c, 78, 426, 9, '#ffd23f'); circ(c, 158, 426, 9, '#7ec8e3');
  c.fillStyle = '#55638c'; rr(c, 62, 412, 34, 8, 4); c.fill(); rr(c, 164, 412, 34, 8, 4); c.fill();
  // dish on stand (diff: turns)
  line(c, 448, 452, 448, 344, '#55638c', 10);
  line(c, 448, 452, 418, 452, '#55638c', 9); line(c, 448, 452, 478, 452, '#55638c', 9);
  c.save(); c.translate(448, 316); c.rotate(ch('dish') ? 0.85 : -0.5);
  c.beginPath(); c.arc(0, 0, 42, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = '#d5dcea'; c.lineWidth = 12; c.stroke();
  line(c, 0, 6, 0, 34, '#d5dcea', 5); circ(c, 0, 38, 7, '#e63946');
  c.restore();
  // robot buddy (diff: eye colour)
  const rx = 500, ry = 392 + Math.cos(t * 1.8) * 4;
  ell(c, rx, ry + 62, 44, 10, 'rgba(0,0,0,.35)');
  c.fillStyle = '#d5dcea'; rr(c, rx - 34, ry - 6, 68, 58, 18); c.fill();
  c.fillStyle = '#aeb9d4'; rr(c, rx - 34, ry + 34, 68, 18, 9); c.fill();
  circ(c, rx, ry - 34, 32, '#eef2f9');
  ell(c, rx, ry - 34, 24, 19, '#101736');
  circ(c, rx - 9, ry - 36, 6, ch('robot') ? '#e63946' : '#5ee0e0');
  circ(c, rx + 10, ry - 36, 6, ch('robot') ? '#e63946' : '#5ee0e0');
  c.beginPath(); c.arc(rx, ry - 28, 9, 0.2, Math.PI - 0.2);
  c.strokeStyle = ch('robot') ? '#e63946' : '#5ee0e0'; c.lineWidth = 3; c.stroke();
  line(c, rx, ry - 66, rx, ry - 84, '#aeb9d4', 5);
  circ(c, rx, ry - 90, 8, '#ffd23f');
  line(c, rx - 34, ry + 14, rx - 58, ry + 34, '#aeb9d4', 13);
  line(c, rx + 34, ry + 14, rx + 56, ry - 8, '#aeb9d4', 13);
  circ(c, rx, ry + 16, 10, '#e9c46a'); star(c, rx, ry + 16, 6, '#c94f4f');
  // floating snack + stars decals
  ell(c, 238, 330 + Math.sin(t * 2) * 3, 20, 13, '#e0a458', -0.3);
  star(c, 586, 120, 9, '#e9c46a'); star(c, 380, 150, 7, '#7ec8e3');
}

// ---------------------------------------------------------------- snow village
function drawSnow(c, ch, t) {
  c.fillStyle = grad(c, 0, 0, 0, 360, [[0, '#101736'], [0.6, '#27355e'], [1, '#4a5a8c']]);
  c.fillRect(0, 0, W, H);
  const r = rng(17);
  for (let i = 0; i < 90; i++) circ(c, r() * W, r() * 300, r() * 1.9 + 0.6, 'rgba(255,255,255,.9)');
  // aurora (diff: colour shift)
  const aur = ch('aurora') ? ['rgba(224,122,159,.5)', 'rgba(155,93,229,.4)'] : ['rgba(94,224,160,.5)', 'rgba(94,200,224,.38)'];
  for (let band = 0; band < 2; band++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = 44 + band * 30 + Math.sin(x / 90 + band * 1.6) * 20;
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    for (let x = W; x >= 0; x -= 16) {
      const y = 96 + band * 30 + Math.sin(x / 90 + band * 1.6) * 20;
      c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = aur[band]; c.fill();
  }
  circ(c, 548, 74, 26, '#f7ead0'); circ(c, 538, 66, 5, '#e3d3ae');
  // far pines + hills
  for (const [x, s] of [[30, 1.1], [70, 0.85], [470, 0.95], [580, 1.2]]) pine(c, x, 356, s, '#2c4a5e', true);
  ell(c, 130, 410, 320, 110, '#dbe9f7'); ell(c, 500, 424, 320, 118, '#e8f2fc');
  c.fillStyle = grad(c, 0, 380, 0, H, [[0, '#eef6fd'], [1, '#cfe2f5']]);
  c.fillRect(0, 402, W, 110);
  // path
  poly(c, [[262, 512], [330, 512], [306, 410], [284, 410]], '#f7fbff');
  for (let i = 0; i < 5; i++) ell(c, 292 + (i % 2) * 14, 492 - i * 19, 9, 5, 'rgba(150,180,215,.6)');
  // cottage left (diff: window lights)
  const cottage = (x, y, w, h, wall, roof) => {
    c.fillStyle = wall; rr(c, x, y, w, h, 6); c.fill();
    poly(c, [[x - 14, y + 6], [x + w + 14, y + 6], [x + w / 2, y - 58]], roof);
    poly(c, [[x - 14, y + 6], [x + w + 14, y + 6], [x + w / 2, y - 58]], 'rgba(255,255,255,.0)');
    c.beginPath(); c.moveTo(x - 14, y + 6); c.lineTo(x + w / 2, y - 58); c.lineTo(x + w + 14, y + 6);
    c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke();
  };
  cottage(150, 292, 150, 116, '#a85d4f', '#6b3a4a');
  windowLit(c, 196, 286, 28, 34, ch('window'));
  windowLit(c, 158, 340, 24, 28, true);
  // door + wreath (diff: wreath colour)
  c.fillStyle = '#5d4030'; rr(c, 262, 336, 40, 72, 16); c.fill();
  circ(c, 282, 356, 15, ch('wreath') ? '#e9c46a' : '#3e7d3e');
  circ(c, 282, 356, 9, '#5d4030');
  for (let i = 0; i < 6; i++) { const a = (i * 6.28) / 6;
    circ(c, 282 + Math.cos(a) * 12, 356 + Math.sin(a) * 12, 3.4, '#e63946'); }
  circ(c, 294, 376, 4, '#e9c46a');
  // chimney + smoke (diff: smoke gone)
  c.fillStyle = '#7c4a3a'; c.fillRect(318, 216, 24, 44);
  c.fillStyle = '#ffffff'; rr(c, 314, 208, 32, 12, 5); c.fill();
  if (!ch('smoke')) {
    for (let i = 0; i < 4; i++)
      circ(c, 330 + i * 9 + Math.sin(t + i) * 3, 196 - i * 20, 10 + i * 4, `rgba(240,246,255,${0.75 - i * 0.14})`);
  }
  // cottage right
  cottage(376, 318, 116, 92, '#5a7fc4', '#3a4a73');
  windowLit(c, 398, 344, 24, 28, true);
  windowLit(c, 448, 344, 24, 28, false);
  c.fillStyle = '#46304f'; rr(c, 424, 366, 30, 44, 12); c.fill();
  // decorated pine (diff: star gone)
  pine(c, 96, 428, 2.1, '#2e6b4f', true);
  const baubles = ['#e63946', '#ffd23f', '#7ec8e3', '#e07a9f'];
  const rb = rng(8);
  for (let i = 0; i < 16; i++) {
    const y = 216 + rb() * 180, spread = (y - 190) * 0.24;
    circ(c, 96 + (rb() * 2 - 1) * spread, y, 6, baubles[i % 4]);
  }
  if (!ch('star')) star(c, 96, 150, 17, '#ffd23f');
  pine(c, 566, 446, 1.5, '#2e6b4f', true);
  pine(c, 356, 452, 1.05, '#35755a', true);
  // street lamp (diff: out)
  line(c, 512, 440, 512, 322, '#33304a', 7);
  line(c, 512, 322, 512, 306, '#33304a', 5);
  c.fillStyle = '#33304a'; rr(c, 496, 282, 32, 36, 7); c.fill();
  if (!ch('lamp')) {
    const g = c.createRadialGradient(512, 300, 4, 512, 300, 66);
    g.addColorStop(0, 'rgba(255,220,130,.65)'); g.addColorStop(1, 'rgba(255,220,130,0)');
    c.fillStyle = g; c.fillRect(446, 234, 132, 132);
    circ(c, 512, 300, 12, '#ffe873');
  } else circ(c, 512, 300, 12, '#5a5f7a');
  poly(c, [[492, 284], [532, 284], [512, 264]], '#33304a');
  ell(c, 512, 264, 14, 5, '#ffffff');
  // snowman (diff: scarf colour)
  ell(c, 430, 466, 52, 13, 'rgba(150,180,215,.5)');
  circ(c, 430, 430, 40, '#ffffff'); circ(c, 430, 372, 29, '#ffffff'); circ(c, 430, 328, 21, '#ffffff');
  circ(c, 430, 404, 4.4, '#33304a'); circ(c, 430, 424, 4.4, '#33304a'); circ(c, 430, 444, 4.4, '#33304a');
  circ(c, 422, 324, 3.4, '#33304a'); circ(c, 438, 324, 3.4, '#33304a');
  poly(c, [[430, 330], [458, 336], [430, 340]], '#f4842c');
  c.beginPath(); c.arc(430, 336, 10, 0.3, Math.PI - 0.6);
  c.strokeStyle = '#33304a'; c.lineWidth = 2.6; c.stroke();
  circ(c, 414, 336, 5.5, 'rgba(240,140,150,.8)'); circ(c, 446, 336, 5.5, 'rgba(240,140,150,.8)');
  const scarf = ch('scarf') ? '#2a9d8f' : '#e63946';
  c.fillStyle = scarf; rr(c, 404, 344, 52, 15, 7); c.fill();
  rr(c, 442, 354, 15, 40, 6); c.fill();
  line(c, 442, 386, 457, 386, 'rgba(255,255,255,.7)', 4);
  line(c, 404, 366, 366, 336, '#6b4632', 6); line(c, 456, 366, 492, 344, '#6b4632', 6);
  c.fillStyle = '#33304a'; rr(c, 406, 292, 48, 9, 4); c.fill(); rr(c, 414, 262, 32, 32, 5); c.fill();
  c.fillStyle = scarf; c.fillRect(414, 284, 32, 8);
  // sled + gifts (diff: sled colour)
  const sled = ch('sled') ? '#4361a8' : '#c94f4f';
  c.strokeStyle = '#8a5a34'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(84, 472); c.lineTo(196, 472);
  c.quadraticCurveTo(216, 472, 212, 452); c.stroke();
  c.fillStyle = sled; rr(c, 92, 446, 104, 13, 6); c.fill();
  for (let i = 0; i < 4; i++) line(c, 104 + i * 26, 459, 104 + i * 26, 470, '#8a5a34', 6);
  c.fillStyle = '#2a9d8f'; rr(c, 112, 414, 36, 32, 4); c.fill();
  line(c, 130, 414, 130, 446, '#ffd23f', 6); line(c, 112, 430, 148, 430, '#ffd23f', 6);
  c.fillStyle = '#e07a9f'; rr(c, 154, 424, 30, 22, 4); c.fill();
  line(c, 169, 424, 169, 446, '#fff8ea', 5);
  // rabbit (diff: added)
  if (ch('rabbit')) {
    ell(c, 530, 462, 26, 17, '#f2f5fa');
    circ(c, 552, 448, 14, '#f2f5fa');
    ell(c, 546, 420, 6, 19, '#f2f5fa', -0.25); ell(c, 560, 420, 6, 19, '#f2f5fa', 0.2);
    ell(c, 546, 422, 3, 12, '#e07a9f', -0.25); ell(c, 560, 422, 3, 12, '#e07a9f', 0.2);
    circ(c, 557, 446, 2.6, '#26202e'); circ(c, 565, 452, 2.8, '#e07a9f');
    circ(c, 505, 456, 9, '#ffffff');
  }
  // falling snow
  const rf = rng(23);
  for (let i = 0; i < 60; i++) {
    const x = (rf() * W + t * 14 * (0.4 + rf())) % W;
    const y = (rf() * H + t * 26) % H;
    circ(c, x, y, 1.6 + rf() * 2.2, 'rgba(255,255,255,.85)');
  }
}

export const PAINTERS = {
  harbor: drawHarbor,
  kitchen: drawKitchen,
  garden: drawGarden,
  market: drawMarket,
  station: drawStation,
  snow: drawSnow,
};

export function paintScene(c, level, variant, t) {
  c.save();
  c.beginPath(); c.rect(0, 0, W, H); c.clip();
  PAINTERS[level.id](c, (id) => variant === 1, t);
  c.restore();
}
