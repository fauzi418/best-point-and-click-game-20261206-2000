// Hand-painted canvas art: five dusk scenes, characters and item icons.
// Palette: deep teal night, amber lamplight, coral accents, Pippa's yellow coat.

export const W = 960, H = 540;
const INK = '#12222e';

function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
let frameTime = 0; // waktu frame dari engine, bukan performance.now sendiri
function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
  r = Math.min(r || 0, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); }
function line(c, x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w || 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function glow(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a == null ? 0.55 : a; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
function stars(c, seed, n, ymax) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * (ymax || 240), s = r() * 1.8 + 0.5; circ(c, x, y, s, 'rgba(255,244,214,' + (0.35 + r() * 0.6) + ')'); }
}
function sky(c, seed) {
  c.fillStyle = grad(c, 0, 0, 0, 380, [[0, '#0d2233'], [0.45, '#173d52'], [0.75, '#2a5a6b'], [1, '#c96f4a']]);
  c.fillRect(0, 0, W, H);
  stars(c, seed, 110, 230);
  glow(c, 815, 86, 90, 'rgba(255,230,180,0.8)', 0.5);
  circ(c, 815, 86, 30, '#f7e3b0'); circ(c, 803, 78, 26, '#173d52');
  // drifting dusk clouds
  c.fillStyle = 'rgba(24,48,66,0.75)';
  [[120, 70, 150], [420, 46, 190], [650, 110, 130], [250, 128, 110]].forEach(([x, y, w]) => {
    c.beginPath(); c.ellipse(x, y, w / 2, 17, 0, 0, 7); c.ellipse(x + w / 4, y - 12, w / 3, 15, 0, 0, 7); c.fill();
  });
  c.fillStyle = 'rgba(240,150,100,0.35)';
  c.beginPath(); c.ellipse(480, 300, 520, 42, 0, 0, 7); c.fill();
  // painterly cloud bellies catching the last light + distant gulls
  c.fillStyle = 'rgba(255,170,120,0.16)';
  [[120, 86, 150], [420, 62, 190], [650, 126, 130]].forEach(([x, y, w]) => {
    c.beginPath(); c.ellipse(x, y, w / 2.4, 9, 0, 0, 7); c.fill();
  });
  c.strokeStyle = 'rgba(14,30,42,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
  [[210, 150, 13], [262, 132, 10], [700, 196, 12], [748, 178, 9]].forEach(([x, y, s]) => {
    c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - s * 0.55, x, y);
    c.quadraticCurveTo(x + s / 2, y - s * 0.55, x + s, y); c.stroke();
  });
}
function litWindow(c, x, y, w, h, warm) {
  glow(c, x + w / 2, y + h / 2, w * 1.7, 'rgba(255,180,80,0.55)', 0.38);
  // arched frame, warm gradient glass, curtain silhouettes, sill with flowers
  const arch = Math.min(12, w * 0.42);
  c.fillStyle = '#1a2c38';
  c.beginPath(); c.moveTo(x - 3, y + h + 2); c.lineTo(x - 3, y + arch);
  c.quadraticCurveTo(x + w / 2, y - arch - 4, x + w + 3, y + arch); c.lineTo(x + w + 3, y + h + 2); c.closePath(); c.fill();
  c.save();
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + arch);
  c.quadraticCurveTo(x + w / 2, y - arch, x + w, y + arch); c.lineTo(x + w, y + h); c.closePath(); c.clip();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#ffe3a8'], [0.55, warm || '#ffca7a'], [1, '#e8873a']]);
  c.fillRect(x, y - arch, w, h + arch);
  c.fillStyle = 'rgba(122,58,44,0.55)'; // curtains
  c.beginPath(); c.moveTo(x, y - arch); c.quadraticCurveTo(x + w * 0.34, y + h * 0.3, x + w * 0.16, y + h * 0.62);
  c.quadraticCurveTo(x + w * 0.05, y + h * 0.4, x, y + h); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w, y - arch); c.quadraticCurveTo(x + w * 0.66, y + h * 0.3, x + w * 0.84, y + h * 0.62);
  c.quadraticCurveTo(x + w * 0.95, y + h * 0.4, x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath(); c.ellipse(x + w * 0.38, y + h * 0.3, w * 0.13, h * 0.2, -0.5, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.4;
  line(c, x + w / 2, y - arch * 0.6, x + w / 2, y + h, INK, 2.4);
  line(c, x, y + h * 0.52, x + w, y + h * 0.52, INK, 2);
  // sill + flower box
  c.fillStyle = '#3a2a1e'; rr(c, x - 5, y + h + 1, w + 10, 7, 3); c.fill();
  const fr = rng(x * 3 + y);
  for (let i = 0; i < 5; i++) {
    const fx = x + 4 + fr() * (w - 8);
    circ(c, fx, y + h - 1, 3.4, '#4a7a4e');
    circ(c, fx + 2, y + h - 5, 2.6, ['#e86a5a', '#f2b04e', '#e8a0b4'][i % 3]);
  }
}
function smoke(c, x, y, t, seed) {
  for (let i = 0; i < 5; i++) {
    const u = ((t * 0.14 + i / 5 + (seed || 0)) % 1);
    const sx = x + Math.sin(u * 7 + i) * 9 + u * 26, sy = y - u * 74;
    c.fillStyle = 'rgba(220,228,235,' + (0.30 * (1 - u)) + ')';
    c.beginPath(); c.ellipse(sx, sy, 7 + u * 17, 5 + u * 11, 0.3, 0, 7); c.fill();
  }
}
function vine(c, x, y, len, seed) {
  const r = rng(seed || 3);
  c.strokeStyle = 'rgba(52,96,62,0.9)'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y);
  c.quadraticCurveTo(x + 14, y + len * 0.4, x - 4, y + len); c.stroke();
  for (let i = 0; i < 9; i++) {
    const u = i / 9, lx = x + Math.sin(u * 5) * 11 + (r() - 0.5) * 8, ly = y + u * len;
    c.fillStyle = i % 2 ? '#3f7a4e' : '#54945e';
    c.beginPath(); c.ellipse(lx, ly, 7, 4.4, r() * 2 - 1, 0, 7); c.fill();
    if (i % 3 === 0) circ(c, lx + 5, ly - 3, 2.6, '#e8a0b4');
  }
}
function hangingLantern(c, x, y, t) {
  const sway = Math.sin(t * 1.7 + x * 0.05) * 3;
  line(c, x, y, x + sway, y + 16, '#141e28', 2.4);
  glow(c, x + sway, y + 27, 34, 'rgba(255,190,90,0.85)', 0.55);
  c.fillStyle = '#22303c'; rr(c, x + sway - 8, y + 16, 16, 22, 5); c.fill();
  circ(c, x + sway, y + 27, 5.5, '#ffd98f'); circ(c, x + sway, y + 27, 2.8, '#fff6da');
  poly(c, [[x + sway - 11, y + 18], [x + sway + 11, y + 18], [x + sway, y + 9]], '#141e28');
}
// Organic harbour house: leaning curved walls, sagging shingled roof with
// overhang, chimney smoke, timber/stone texture — no flat boxes.
function house(c, x, y, w, h, wall, roof) {
  const lean = ((x * 7) % 9) - 4;                 // slight crooked charm
  const base = y + h, peakX = x + w / 2 + lean * 1.6, peakY = y - h * 0.46;
  // walls: gently bulging sides, gradient light from the left
  c.fillStyle = grad(c, x, y, x + w, y, [[0, wall], [0.72, wall], [1, 'rgba(10,20,28,0.55)']]);
  c.beginPath();
  c.moveTo(x + 2, base);
  c.quadraticCurveTo(x - 5, y + h * 0.55, x + lean, y + 6);
  c.quadraticCurveTo(x + w / 2, y - 7, x + w - lean, y + 6);
  c.quadraticCurveTo(x + w + 5, y + h * 0.55, x + w - 2, base);
  c.closePath(); c.fill();
  // plaster patches + timber beams
  const r = rng(x + 40);
  c.save(); c.clip();
  for (let i = 0; i < 7; i++) {
    c.fillStyle = 'rgba(255,225,190,' + (0.04 + r() * 0.05) + ')';
    c.beginPath(); c.ellipse(x + r() * w, y + r() * h, 16 + r() * 30, 10 + r() * 20, r(), 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(16,28,36,0.35)'; c.lineWidth = 5;
  [0.06, 0.5, 0.94].forEach(u => { c.beginPath(); c.moveTo(x + w * u + lean * (1 - u), y); c.quadraticCurveTo(x + w * u + (u < 0.5 ? -4 : 4), y + h * 0.5, x + w * u, base); c.stroke(); });
  line(c, x, y + h * 0.52, x + w, y + h * 0.5, 'rgba(16,28,36,0.28)', 5);
  // stone footing
  c.fillStyle = 'rgba(20,34,44,0.5)'; c.fillRect(x - 4, base - 20, w + 8, 20);
  c.strokeStyle = 'rgba(200,220,225,0.14)'; c.lineWidth = 2;
  for (let sx = x + 8; sx < x + w; sx += 26) { c.beginPath(); c.arc(sx, base - 10, 11, Math.PI, 0); c.stroke(); }
  c.restore();
  // chimney + smoke (behind roofline)
  const chX = x + w * (lean > 0 ? 0.24 : 0.68);
  c.fillStyle = '#5a4038';
  c.beginPath(); c.moveTo(chX, y - h * 0.16); c.lineTo(chX + 3, peakY + 16); c.lineTo(chX + 21, peakY + 12); c.lineTo(chX + 22, y - h * 0.1); c.closePath(); c.fill();
  c.fillStyle = '#3d2a24'; rr(c, chX - 1, peakY + 6, 27, 9, 3); c.fill();
  smoke(c, chX + 12, peakY + 2, frameTime, x * 0.01);
  // sagging roof: curved slopes, deep overhang, shingle arcs, ridge cap
  c.fillStyle = grad(c, x, peakY, x, y + 14, [[0, roof], [1, 'rgba(8,16,24,0.65)']]);
  c.beginPath();
  c.moveTo(x - 20, y + 16);
  c.quadraticCurveTo(x + w * 0.22, y - h * 0.2, peakX - 8, peakY + 4);
  c.quadraticCurveTo(peakX, peakY - 6, peakX + 10, peakY + 4);
  c.quadraticCurveTo(x + w * 0.8, y - h * 0.18, x + w + 20, y + 16);
  c.quadraticCurveTo(x + w / 2, y + 2, x - 20, y + 16);
  c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(255,205,160,0.16)'; c.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) {
    const ry = peakY + 16 + row * ((y - peakY) / 3.4);
    for (let sx = x - 14 + (row % 2) * 13; sx < x + w + 16; sx += 27) {
      c.beginPath(); c.arc(sx, ry, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
  }
  c.fillStyle = 'rgba(255,180,110,0.13)';
  c.beginPath(); c.ellipse(peakX - w * 0.18, peakY + 20, w * 0.34, 15, -0.5, 0, 7); c.fill();
  c.restore();
  line(c, peakX - 13, peakY + 3, peakX + 15, peakY + 3, 'rgba(255,215,170,0.4)', 5);
  // dormer peeking from the roof
  if (w > 100) {
    const dx = x + w * 0.62, dy = y - h * 0.2;
    c.fillStyle = wall; rr(c, dx, dy, 30, 34, 4); c.fill();
    poly(c, [[dx - 5, dy + 3], [dx + 15, dy - 15], [dx + 35, dy + 3]], roof);
    litWindow(c, dx + 7, dy + 8, 16, 22);
  }
  vine(c, x + w - 6, y + 26, Math.min(120, h * 0.55), x);
}
function water(c, y, t, seed, colA, colB) {
  c.fillStyle = grad(c, 0, y, 0, H, [[0, colA || '#1d4e5e'], [1, colB || '#0c2a3a']]);
  c.fillRect(0, y, W, H - y);
  const r = rng(seed);
  for (let i = 0; i < 70; i++) {
    const yy = y + 8 + r() * (H - y - 16), xx = r() * W, len = 14 + r() * 46;
    const shimmer = 0.10 + 0.16 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    c.strokeStyle = i % 5 === 0 ? 'rgba(255,190,110,' + shimmer * 1.7 + ')' : 'rgba(170,225,225,' + shimmer + ')';
    c.lineWidth = 2; c.beginPath();
    c.moveTo(xx + Math.sin(t + i) * 4, yy); c.lineTo(xx + len, yy); c.stroke();
  }
  // moon path
  for (let i = 0; i < 16; i++) {
    const yy = y + 10 + i * ((H - y - 18) / 16), len = 20 + i * 4;
    c.strokeStyle = 'rgba(255,225,170,' + (0.30 - i * 0.013) + ')'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(815 - len / 2 + Math.sin(t * 2 + i * 2.1) * 7, yy); c.lineTo(815 + len / 2, yy); c.stroke();
  }
}
function lampPost(c, x, y, t) {
  line(c, x, y, x, y - 118, '#0e1c26', 7);
  glow(c, x, y - 128, 62 + Math.sin(t * 7 + x) * 4, 'rgba(255,190,90,0.85)', 0.65);
  circ(c, x, y - 128, 11, '#ffd98f'); circ(c, x, y - 128, 6, '#fff3d0');
  poly(c, [[x - 16, y - 140], [x + 16, y - 140], [x, y - 156]], '#0e1c26');
}
function planks(c, y) {
  c.fillStyle = grad(c, 0, y, 0, H, [[0, '#4a3a30'], [1, '#241a16']]); c.fillRect(0, y, W, H - y);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let x = -40; x < W + 40; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 26, H); c.stroke(); }
  line(c, 0, y + 3, W, y + 3, 'rgba(255,190,120,0.35)', 3);
  const r = rng(77);
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,200,140,' + (0.03 + r() * 0.05) + ')'; c.fillRect(r() * W, y + r() * (H - y), 30 + r() * 70, 3); }
}
function bunting(c, x1, y1, x2, y2, t) {
  const cols = ['#e86a5a', '#f2b04e', '#3fa7a0', '#f4e3c1', '#7a6fc0'];
  c.strokeStyle = 'rgba(10,20,28,0.8)'; c.lineWidth = 2; c.beginPath();
  c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 44, x2, y2); c.stroke();
  for (let i = 1; i < 12; i++) {
    const u = i / 12, x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + 44) + u * u * y2;
    const sway = Math.sin(t * 2.2 + i) * 3;
    poly(c, [[x - 9, y], [x + 9, y], [x + sway, y + 20]], cols[i % cols.length]);
  }
}
function fireflies(c, t, seed, n) {
  const r = rng(seed);
  for (let i = 0; i < (n || 14); i++) {
    const bx = r() * W, by = 300 + r() * 170;
    const x = bx + Math.sin(t * 0.7 + i * 2.4) * 22, y = by + Math.cos(t * 0.9 + i * 1.8) * 12;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.9));
    glow(c, x, y, 13, 'rgba(255,220,130,0.9)', a * 0.6); circ(c, x, y, 2.2, 'rgba(255,240,190,' + a + ')');
  }
}

// ---------------- characters ----------------
// Organic, tapered silhouettes: narrow shoulders, pinched waist, flared hems,
// two-segment arms, oval heads with jaws — no circles-and-boxes figures.
function limb(c, x1, y1, x2, y2, w1, w2, col) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  c.fillStyle = col; c.beginPath();
  c.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  c.quadraticCurveTo(x1 + dx * 0.5 + nx * (w1 + w2) / 4, y1 + dy * 0.5 + ny * (w1 + w2) / 4, x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  c.quadraticCurveTo(x2 + dx * 0.12, y2 + dy * 0.12, x2 - nx * w2 / 2, y2 - ny * w2 / 2);
  c.quadraticCurveTo(x1 + dx * 0.5 - nx * (w1 + w2) / 4, y1 + dy * 0.5 - ny * (w1 + w2) / 4, x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  c.closePath(); c.fill();
}
function boot(c, x, y, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x - 6, y - 16); c.quadraticCurveTo(x - 7, y - 4, x - 6, y);
  c.lineTo(x + 13, y); c.quadraticCurveTo(x + 19, y - 1, x + 17, y - 6);
  c.quadraticCurveTo(x + 8, y - 9, x + 5, y - 16); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(x + 9, y - 5, 6, 2, -0.2, 0, 7); c.fill();
}
function headProfile(c, x, y, skin, hairCol, opts) {
  const o = opts || {};
  // neck + jaw-tapered oval head, facing +x
  c.fillStyle = skin; c.beginPath();
  c.moveTo(x - 5, y + 12); c.lineTo(x + 4, y + 12); c.lineTo(x + 5, y + 22); c.lineTo(x - 4, y + 22); c.closePath(); c.fill();
  c.fillStyle = 'rgba(120,60,30,0.25)'; c.beginPath(); c.ellipse(x, y + 15, 5, 4, 0, 0, 7); c.fill();
  const g = grad(c, x - 14, y, x + 16, y, [[0, o.shade || '#d99e72'], [0.45, skin], [1, o.light || '#f7d3ac']]);
  c.fillStyle = g; c.beginPath();
  c.moveTo(x - 12, y - 8);
  c.bezierCurveTo(x - 13, y - 20, x - 4, y - 27, x + 4, y - 26);
  c.bezierCurveTo(x + 13, y - 25, x + 16, y - 16, x + 15, y - 7);
  c.bezierCurveTo(x + 17, y - 3, x + 15, y + 1, x + 13, y + 3);   // nose bridge bump
  c.bezierCurveTo(x + 13, y + 9, x + 9, y + 15, x + 3, y + 17);   // chin / jaw
  c.bezierCurveTo(x - 5, y + 18, x - 11, y + 12, x - 12, y + 2);
  c.closePath(); c.fill();
  // hair mass sweeping back from the forehead, wavy lower edge
  c.fillStyle = hairCol; c.beginPath();
  c.moveTo(x + 13, y - 14);
  c.bezierCurveTo(x + 10, y - 26, x - 2, y - 30, x - 10, y - 25);
  c.bezierCurveTo(x - 18, y - 20, x - 18, y - 6, x - 15, y + 4);
  c.bezierCurveTo(x - 17, y + 14, x - 13, y + 22, x - 9, y + 26);
  c.bezierCurveTo(x - 8, y + 14, x - 10, y + 2, x - 9, y - 8);
  c.bezierCurveTo(x - 4, y - 16, x + 6, y - 17, x + 13, y - 14);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 1.6; c.beginPath();
  c.moveTo(x + 8, y - 20); c.bezierCurveTo(x, y - 26, x - 9, y - 24, x - 13, y - 16); c.stroke();
  // eye, brow, smile, cheek, ear
  c.strokeStyle = 'rgba(60,35,20,0.8)'; c.lineWidth = 1.8; c.beginPath();
  c.moveTo(x + 5, y - 11); c.quadraticCurveTo(x + 9, y - 13, x + 12, y - 11); c.stroke();
  circ(c, x + 9, y - 6, 2.1, INK); circ(c, x + 9.8, y - 6.8, 0.8, '#fff');
  c.strokeStyle = 'rgba(120,55,35,0.85)'; c.lineWidth = 1.9; c.beginPath();
  c.arc(x + 8, y + 6, 4.6, 0.35, 1.65); c.stroke();
  c.fillStyle = 'rgba(240,130,110,0.4)'; c.beginPath(); c.ellipse(x + 10, y + 2, 4.6, 3, 0, 0, 7); c.fill();
  c.fillStyle = skin; c.beginPath(); c.ellipse(x - 4, y - 2, 3.2, 4.4, 0, 0, 7); c.fill();
}

export function drawPippa(c, x, feetY, t, facing, walking) {
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 4.5 : Math.sin(t * 2) * 1.4;
  const y = feetY - bob;
  c.save(); c.translate(x, y); c.scale(facing, 1);
  c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(0, bob + 3, 27, 6.5, 0, 0, 7); c.fill();
  const swing = walking ? Math.sin(t * 11) * 14 : 0;
  const armSwing = walking ? Math.sin(t * 11) * 9 : Math.sin(t * 2) * 2;
  // far arm (behind coat)
  limb(c, -11, -98, -19 - armSwing * 0.6, -74, 12, 9, '#c47f1e');
  limb(c, -19 - armSwing * 0.6, -74, -17 - armSwing, -54, 9, 7, '#d9962a');
  circ(c, -16 - armSwing, -51, 4.6, '#eebd8f');
  // legs: tapered trousers, knees bent by stride
  limb(c, -5, -46, -7 + swing * 0.55, -24, 13, 10, '#22485e');
  limb(c, -7 + swing * 0.55, -24, -6 + swing, -13, 10, 8, '#274b5c');
  limb(c, 6, -46, 8 - swing * 0.55, -24, 13, 10, '#1b3a4c');
  limb(c, 8 - swing * 0.55, -24, 8 - swing, -13, 10, 8, '#1d4256');
  boot(c, -7 + swing, -1, '#a83e28'); boot(c, 7 - swing, -1, '#b5452f');
  // raincoat: narrow shoulders, waist pinch, flared curved hem
  const coat = grad(c, -24, 0, 26, 0, [[0, '#d98a24'], [0.42, '#f6c445'], [0.78, '#f9d976'], [1, '#e8a832']]);
  c.fillStyle = coat; c.beginPath();
  c.moveTo(-13, -104);
  c.bezierCurveTo(-17, -92, -15, -78, -13, -66);          // left side into waist
  c.bezierCurveTo(-16, -54, -21, -44, -24, -35);          // flare to hem
  c.bezierCurveTo(-12, -30, 12, -30, 25, -35);            // curved hem
  c.bezierCurveTo(21, -46, 16, -56, 14, -68);
  c.bezierCurveTo(16, -82, 15, -95, 12, -104);            // right side
  c.bezierCurveTo(4, -109, -6, -109, -13, -104);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,70,10,0.5)'; c.lineWidth = 2; c.stroke();
  // shading fold + rim light
  c.fillStyle = 'rgba(150,85,15,0.35)'; c.beginPath();
  c.moveTo(-13, -100); c.bezierCurveTo(-15, -76, -13, -58, -20, -37);
  c.bezierCurveTo(-14, -34, -9, -33, -6, -33);
  c.bezierCurveTo(-9, -58, -9, -80, -7, -102); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,240,190,0.75)'; c.lineWidth = 2.2; c.beginPath();
  c.moveTo(13, -100); c.bezierCurveTo(15, -80, 15, -58, 22, -38); c.stroke();
  // placket, buttons, belt, pocket
  c.strokeStyle = 'rgba(120,70,10,0.65)'; c.lineWidth = 2; c.beginPath();
  c.moveTo(3, -103); c.bezierCurveTo(4, -80, 4, -56, 6, -36); c.stroke();
  circ(c, 9, -90, 2.6, '#7a4a12'); circ(c, 9.5, -76, 2.6, '#7a4a12'); circ(c, 10, -62, 2.6, '#7a4a12');
  c.fillStyle = '#b5721c'; c.beginPath();
  c.moveTo(-14, -64); c.quadraticCurveTo(0, -60, 15, -64); c.lineTo(15, -57); c.quadraticCurveTo(0, -53, -14, -57); c.closePath(); c.fill();
  rr(c, 1, -63, 8, 7, 2); c.strokeStyle = '#7a4a12'; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = 'rgba(185,110,25,0.9)'; c.beginPath();
  c.moveTo(-19, -50); c.lineTo(-7, -50); c.lineTo(-8, -39); c.quadraticCurveTo(-13, -37, -18, -39); c.closePath(); c.fill();
  // collar
  c.fillStyle = '#e8a832'; c.beginPath();
  c.moveTo(-11, -106); c.quadraticCurveTo(0, -99, 12, -106); c.lineTo(9, -97); c.quadraticCurveTo(0, -92, -8, -97); c.closePath(); c.fill();
  // satchel on a diagonal strap, soft trapezoid with flap + clasp
  line(c, -11, -102, 15, -62, '#6b4630', 4.5);
  c.fillStyle = '#8a5a38'; c.beginPath();
  c.moveTo(6, -64); c.lineTo(29, -64); c.quadraticCurveTo(31, -50, 28, -43);
  c.quadraticCurveTo(17, -40, 7, -43); c.quadraticCurveTo(4, -53, 6, -64); c.closePath(); c.fill();
  c.fillStyle = '#6b4630'; c.beginPath();
  c.moveTo(6, -64); c.lineTo(29, -64); c.quadraticCurveTo(30, -57, 28, -54);
  c.quadraticCurveTo(17, -51, 7, -54); c.quadraticCurveTo(5, -59, 6, -64); c.closePath(); c.fill();
  circ(c, 17, -55, 2.6, '#e8c87a');
  // near arm, bent at the elbow
  limb(c, 11, -99, 21 + armSwing * 0.6, -76, 12.5, 9.5, '#f0b23a');
  limb(c, 21 + armSwing * 0.6, -76, 19 + armSwing, -55, 9.5, 7.5, '#f6c445');
  circ(c, 19 + armSwing, -52, 4.8, '#f2c49b');
  // scarf: wrapped band + fluttering tail
  const fl = Math.sin(t * 3.4) * 4;
  c.fillStyle = '#2e8f8a'; c.beginPath();
  c.moveTo(-12, -108); c.bezierCurveTo(-24 - fl, -102, -30 - fl, -92 + fl, -27 - fl, -84 + fl);
  c.bezierCurveTo(-20, -88, -15, -94, -12, -99); c.closePath(); c.fill();
  c.fillStyle = '#35a39c'; c.beginPath();
  c.moveTo(-12, -112); c.quadraticCurveTo(0, -106, 13, -112);
  c.quadraticCurveTo(14, -103, 8, -100); c.quadraticCurveTo(0, -97, -9, -100);
  c.quadraticCurveTo(-14, -105, -12, -112); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,90,85,0.6)'; c.lineWidth = 1.6; c.beginPath();
  c.moveTo(-10, -106); c.quadraticCurveTo(0, -101, 11, -106); c.stroke();
  // head + bun with ribbon
  headProfile(c, 1, -124, '#f2c49b', '#5a3620');
  circ(c, -13, -146, 8, '#5a3620');
  c.strokeStyle = 'rgba(255,220,170,0.4)'; c.lineWidth = 1.6; c.beginPath(); c.arc(-13, -146, 5.5, 3.4, 5.6); c.stroke();
  poly(c, [[-13, -148], [-21, -154], [-20, -144]], '#e86a5a');
  poly(c, [[-13, -148], [-6, -155], [-5, -145]], '#e86a5a');
  circ(c, -13, -148, 2.6, '#c94f3f');
  c.restore();
}

function drawMara(c, x, feetY, t) {
  c.save(); c.translate(x, feetY);
  c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(0, 3, 27, 6.5, 0, 0, 7); c.fill();
  const sway = Math.sin(t * 1.8) * 3;
  // long coat: fitted bodice flowing into a wide curved skirt
  const coat = grad(c, -26, 0, 28, 0, [[0, '#274b5c'], [0.45, '#3f6b84'], [1, '#4d7f9c']]);
  c.fillStyle = coat; c.beginPath();
  c.moveTo(-12, -112);
  c.bezierCurveTo(-15, -94, -13, -80, -11, -70);
  c.bezierCurveTo(-17, -46, -23, -22, -26, -2);
  c.bezierCurveTo(-12, 2, 14, 2, 27, -2);
  c.bezierCurveTo(23, -26, 17, -48, 13, -70);
  c.bezierCurveTo(15, -88, 14, -101, 11, -112);
  c.bezierCurveTo(3, -116, -5, -116, -12, -112);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(15,35,48,0.6)'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(190,225,240,0.5)'; c.lineWidth = 2; c.beginPath();
  c.moveTo(12, -108); c.bezierCurveTo(15, -82, 18, -44, 24, -6); c.stroke();
  // shirt V + buttons + waist sash
  poly(c, [[-7, -112], [8, -112], [1, -90]], '#e8e0cc');
  circ(c, 1, -96, 2, '#8a7a5c'); circ(c, 1, -86, 2, '#8a7a5c');
  c.fillStyle = '#c9553e'; c.beginPath();
  c.moveTo(-12, -72); c.quadraticCurveTo(0, -68, 13, -72); c.lineTo(13, -65); c.quadraticCurveTo(0, -61, -12, -65); c.closePath(); c.fill();
  // arms: one gesturing, one holding the net
  limb(c, -11, -106, -24, -84 + sway, 11.5, 9, '#33566b');
  limb(c, -24, -84 + sway, -29, -63 + sway, 9, 7, '#3f6b84');
  circ(c, -29, -60 + sway, 4.6, '#c98d64');
  limb(c, 11, -106, 23, -86, 11.5, 9, '#3f6b84');
  limb(c, 23, -86, 29, -68, 9, 7, '#4d7f9c');
  circ(c, 30, -65, 4.6, '#c98d64');
  // fishing net draped from her hand, curved strands
  c.strokeStyle = 'rgba(230,220,190,0.55)'; c.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30, -64); c.quadraticCurveTo(26 + i * 6, -46, 18 + i * 8, -26 - Math.abs(i - 2) * 3); c.stroke(); }
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(17 + i * 2, -56 + i * 9); c.quadraticCurveTo(32, -50 + i * 9, 49 - i * 2, -54 + i * 8); c.stroke(); }
  // head (front-ish), grey hair, sou'wester with curved brim
  headProfile(c, 0, -128, '#c98d64', '#d8d3c8', { shade: '#b57a52', light: '#dda87e' });
  circ(c, -12, -148, 7.5, '#d8d3c8');
  c.fillStyle = '#274b5c'; c.beginPath();
  c.moveTo(-15, -146); c.bezierCurveTo(-12, -158, 12, -158, 15, -146);
  c.bezierCurveTo(24, -144, 27, -139, 24, -136);
  c.bezierCurveTo(10, -141, -12, -141, -25, -135);
  c.bezierCurveTo(-28, -140, -23, -145, -15, -146); c.closePath(); c.fill();
  c.fillStyle = '#f2c445'; c.beginPath(); c.ellipse(0, -147, 13, 2.6, 0, 0, 7); c.fill();
  c.restore();
}

function drawTam(c, x, feetY, t) {
  c.save(); c.translate(x, feetY);
  c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(0, 3, 29, 6.5, 0, 0, 7); c.fill();
  // tapered trousers + shoes
  limb(c, -8, -48, -10, -14, 14, 10, '#42335a');
  limb(c, 9, -48, 12, -14, 14, 10, '#3d2f4d');
  boot(c, -11, -1, '#2c2118'); boot(c, 11, -1, '#332619');
  // jumper: broad shoulders tapering to the waist (not an ellipse)
  const jump = grad(c, -28, 0, 30, 0, [[0, '#5f3763'], [0.45, '#7a4a7e'], [1, '#8f5a94']]);
  c.fillStyle = jump; c.beginPath();
  c.moveTo(-19, -108);
  c.bezierCurveTo(-26, -92, -25, -66, -19, -48);
  c.bezierCurveTo(-8, -43, 10, -43, 20, -48);
  c.bezierCurveTo(26, -68, 25, -94, 18, -108);
  c.bezierCurveTo(6, -114, -8, -114, -19, -108);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,20,48,0.55)'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(235,200,245,0.45)'; c.lineWidth = 2; c.beginPath();
  c.moveTo(18, -104); c.bezierCurveTo(24, -84, 23, -62, 19, -50); c.stroke();
  // apron with curved bib, pocket, waist ties
  c.fillStyle = '#e8e0cc'; c.beginPath();
  c.moveTo(-11, -104); c.quadraticCurveTo(0, -99, 11, -104);
  c.bezierCurveTo(14, -84, 15, -64, 14, -48);
  c.quadraticCurveTo(0, -44, -14, -48);
  c.bezierCurveTo(-15, -66, -14, -86, -11, -104); c.closePath(); c.fill();
  c.strokeStyle = '#c9b896'; c.lineWidth = 2; c.beginPath();
  c.moveTo(-13, -76); c.quadraticCurveTo(0, -72, 13, -76); c.stroke();
  rr(c, -8, -66, 16, 12, 3); c.stroke();
  line(c, -14, -76, -24, -66, '#c9b896', 3); line(c, 14, -76, 24, -68, '#c9b896', 3);
  // arms: one waving (bent), one at his side
  const wave = Math.sin(t * 2.6) * 6;
  limb(c, -18, -102, -29, -78, 13, 10, '#6b3f70');
  limb(c, -29, -78, -32, -56, 10, 8, '#7a4a7e');
  circ(c, -32, -53, 5, '#8a5a3c');
  limb(c, 18, -102, 33, -112 + wave * 0.4, 13, 10, '#7a4a7e');
  limb(c, 33, -112 + wave * 0.4, 38, -132 + wave, 10, 8, '#8f5a94');
  circ(c, 39, -135 + wave, 5.2, '#8a5a3c');
  // head + hair + shaped beard
  headProfile(c, 0, -128, '#8a5a3c', '#241a20', { shade: '#74482c', light: '#a06c46' });
  circ(c, -6, -150, 6.5, '#241a20');
  c.fillStyle = '#241a20'; c.beginPath();
  c.moveTo(-9, -118); c.bezierCurveTo(-8, -106, -2, -100, 4, -101);
  c.bezierCurveTo(11, -102, 14, -110, 12, -118);
  c.bezierCurveTo(6, -113, -3, -113, -9, -118); c.closePath(); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.arc(6, -117, 4.6, 0.4, 1.9); c.stroke();
  c.restore();
}

function drawCat(c, x, y, t, fed) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(0, 4, 32, 6.5, 0, 0, 7); c.fill();
  const tail = Math.sin(t * 2.4) * 8;
  // tail: tapered curve, lighter tip
  c.strokeStyle = '#3a3f4a'; c.lineCap = 'round';
  c.lineWidth = 8; c.beginPath(); c.moveTo(24, -10); c.quadraticCurveTo(46, -14, 47 + tail, -34); c.stroke();
  c.lineWidth = 5.5; c.beginPath(); c.moveTo(47 + tail, -34); c.quadraticCurveTo(47 + tail, -42, 43 + tail, -47); c.stroke();
  circ(c, 43 + tail, -47, 3.4, '#6a7282');
  // body: loaf with chest, haunch and back curve (not a plain ellipse)
  const fur = grad(c, 0, -42, 0, 0, [[0, '#596273'], [0.6, '#454b58'], [1, '#363c47']]);
  c.fillStyle = fur; c.beginPath();
  c.moveTo(-30, -6);
  c.bezierCurveTo(-38, -18, -34, -32, -22, -38);
  c.bezierCurveTo(-6, -45, 16, -44, 27, -34);
  c.bezierCurveTo(36, -26, 36, -12, 28, -5);
  c.bezierCurveTo(10, 0, -16, 0, -30, -6);
  c.closePath(); c.fill();
  // haunch shading + stripes following the back
  c.fillStyle = 'rgba(20,24,32,0.35)'; c.beginPath(); c.ellipse(19, -17, 13, 15, 0.3, 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,24,32,0.65)'; c.lineWidth = 3.6; c.lineCap = 'round';
  [[-14, -40], [-2, -43], [10, -41]].forEach(([dx, dy]) => {
    c.beginPath(); c.moveTo(dx, dy); c.quadraticCurveTo(dx + 2, dy + 8, dx + 4, dy + 15); c.stroke();
  });
  c.strokeStyle = 'rgba(200,215,235,0.4)'; c.lineWidth = 2; c.beginPath();
  c.moveTo(-24, -37); c.bezierCurveTo(-6, -44, 14, -43, 26, -34); c.stroke();
  // front paws tucked forward
  c.fillStyle = '#4d5462';
  c.beginPath(); c.ellipse(-24, -4, 11, 5, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(-4, -3, 11, 5, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,24,32,0.6)'; c.lineWidth = 1.6;
  line(c, -29, -7, -29, -2, 'rgba(20,24,32,0.6)', 1.6); line(c, -9, -6, -9, -1, 'rgba(20,24,32,0.6)', 1.6);
  // head: cheeked shape, ears with inner pink, muzzle
  c.fillStyle = '#4d5462'; c.beginPath();
  c.moveTo(-46, -34);
  c.bezierCurveTo(-47, -46, -38, -53, -29, -52);
  c.bezierCurveTo(-19, -51, -13, -44, -14, -35);
  c.bezierCurveTo(-15, -26, -22, -20, -30, -20);
  c.bezierCurveTo(-39, -20, -45, -26, -46, -34);
  c.closePath(); c.fill();
  poly(c, [[-44, -46], [-42, -60], [-33, -50]], '#4d5462');
  poly(c, [[-27, -51], [-19, -61], [-16, -48]], '#4d5462');
  poly(c, [[-41, -48], [-40, -55], [-35, -49]], '#e89a9a');
  poly(c, [[-24, -51], [-20, -56], [-19, -49]], '#e89a9a');
  c.fillStyle = '#596273'; c.beginPath(); c.ellipse(-31, -27, 8, 6, 0, 0, 7); c.fill();
  if (fed) {
    c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.arc(-38, -37, 4, 0.2, 2.6); c.stroke();
    c.beginPath(); c.arc(-24, -37, 4, 0.2, 2.6); c.stroke();
  } else {
    c.fillStyle = '#f2c445';
    c.beginPath(); c.ellipse(-38, -38, 3.4, 4.2, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-24, -38, 3.4, 4.2, 0, 0, 7); c.fill();
    c.fillStyle = INK;
    c.beginPath(); c.ellipse(-38, -38, 1.3, 3, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-24, -38, 1.3, 3, 0, 0, 7); c.fill();
    circ(c, -39, -40, 0.9, '#fff'); circ(c, -25, -40, 0.9, '#fff');
  }
  poly(c, [[-33, -30], [-28, -30], [-30.5, -26.5]], '#e89a9a');
  c.strokeStyle = 'rgba(20,24,32,0.7)'; c.lineWidth = 1.6; c.beginPath();
  c.moveTo(-30.5, -26.5); c.quadraticCurveTo(-30.5, -23.5, -34, -23); c.stroke();
  c.beginPath(); c.moveTo(-30.5, -26.5); c.quadraticCurveTo(-30.5, -23.5, -27, -23); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.3;
  line(c, -42, -29, -56, -32, 'rgba(255,255,255,0.65)', 1.3);
  line(c, -42, -26, -55, -23, 'rgba(255,255,255,0.65)', 1.3);
  line(c, -19, -29, -7, -32, 'rgba(255,255,255,0.5)', 1.3);
  c.restore();
}


// Penanda Biscuit (arahan user): HANYA outline badan rapi, tanpa glow, tanpa kotak.
// Outline siluet Biscuit di posisi gambarnya drawCat(c, 378, 458).
// Jalurnya mengikuti bentuk persis drawCat: telinga runcing, kepala,
// punggung melengkung, haunch, perut/kaki depan, dada, pipi; ekor
// digambar ulang di atas garis emas yang lebih lebar supaya tepinya
// ber-outline mengikuti lengkung ekor yang berayun (tail sama persis).
export function drawCatOutline(c, t) {
  const tail = Math.sin(t * 2.4) * 8;
  c.save();
  c.translate(378, 458);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.shadowColor = 'rgba(255,205,110,0.85)'; c.shadowBlur = 7;
  // ekor: garis emas lebar, lalu bulu ekor digambar ulang di tengahnya
  c.strokeStyle = 'rgba(255,220,140,0.95)'; c.lineWidth = 11.5;
  c.beginPath(); c.moveTo(30, -11);
  c.quadraticCurveTo(46, -14, 47 + tail, -34);
  c.quadraticCurveTo(47 + tail, -42, 43 + tail, -47); c.stroke();
  c.shadowBlur = 0;
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(24, -10);
  c.quadraticCurveTo(46, -14, 47 + tail, -34); c.stroke();
  c.lineWidth = 5.5;
  c.beginPath(); c.moveTo(47 + tail, -34);
  c.quadraticCurveTo(47 + tail, -42, 43 + tail, -47); c.stroke();
  circ(c, 43 + tail, -47, 3.4, '#6a7282');
  // siluet kepala + badan
  c.strokeStyle = 'rgba(255,220,140,0.95)'; c.lineWidth = 2.2;
  c.shadowColor = 'rgba(255,205,110,0.85)'; c.shadowBlur = 7;
  c.beginPath();
  c.moveTo(-47, -33);                                   // moncong kiri
  c.bezierCurveTo(-48, -40, -46, -45, -44, -48);        // pipi kiri naik
  c.lineTo(-42, -61);                                   // telinga kiri
  c.lineTo(-33, -51);
  c.quadraticCurveTo(-30, -53, -27, -52);               // dahi
  c.lineTo(-19, -62);                                   // telinga kanan
  c.lineTo(-15, -48);
  c.bezierCurveTo(-12, -46, -11, -44, -9, -43);         // leher ke punggung
  c.bezierCurveTo(4, -47, 18, -45, 28, -35);            // punggung
  c.bezierCurveTo(37, -27, 38, -13, 29, -4);            // haunch kanan
  c.bezierCurveTo(12, 2, -16, 2, -31, -4);              // perut + kaki depan
  c.bezierCurveTo(-38, -5, -40, -12, -38, -18);         // dada kiri
  c.bezierCurveTo(-43, -21, -46, -26, -47, -33);        // rahang ke moncong
  c.closePath(); c.stroke();
  c.restore();
}

// ---------------- scenes ----------------
function scenePier(c, t, s) {
  sky(c, 11);
  // distant headland: rolling layered hills + tapered lighthouse
  c.fillStyle = '#1a3a4c';
  c.beginPath(); c.moveTo(600, 352); c.quadraticCurveTo(700, 276, 796, 292);
  c.quadraticCurveTo(892, 268, 960, 300); c.lineTo(960, 360); c.lineTo(600, 360); c.closePath(); c.fill();
  c.fillStyle = '#14303f';
  c.beginPath(); c.moveTo(660, 356); c.quadraticCurveTo(790, 300, 960, 330); c.lineTo(960, 362); c.lineTo(660, 362); c.closePath(); c.fill();
  // pine silhouettes on the headland
  [[706, 302], [736, 294], [920, 306], [946, 316]].forEach(([x, y]) => {
    line(c, x, y + 16, x, y, '#0d2432', 4);
    poly(c, [[x - 11, y + 4], [x + 11, y + 4], [x, y - 20]], '#0d2432');
    poly(c, [[x - 8, y - 6], [x + 8, y - 6], [x, y - 26]], '#0d2432');
  });
  // lighthouse: curved tapered tower, gallery, domed cap
  c.fillStyle = grad(c, 866, 0, 902, 0, [[0, '#2a5468'], [0.6, '#1d4256'], [1, '#122a3a']]);
  c.beginPath(); c.moveTo(866, 274); c.quadraticCurveTo(870, 220, 874, 176);
  c.lineTo(894, 176); c.quadraticCurveTo(898, 220, 902, 274); c.closePath(); c.fill();
  c.save(); c.clip();
  c.fillStyle = '#e8e0cc';
  c.beginPath(); c.moveTo(864, 198); c.quadraticCurveTo(884, 206, 904, 198); c.lineTo(904, 214); c.quadraticCurveTo(884, 222, 864, 214); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(864, 234); c.quadraticCurveTo(884, 242, 904, 234); c.lineTo(904, 250); c.quadraticCurveTo(884, 258, 864, 250); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#0e2230'; rr(c, 866, 164, 36, 10, 4); c.fill();
  c.strokeStyle = '#0e2230'; c.lineWidth = 2.4;
  for (let gx = 870; gx <= 898; gx += 7) line(c, gx, 164, gx, 152, '#0e2230', 2.4);
  c.fillStyle = '#22404f'; rr(c, 874, 138, 20, 16, 3); c.fill();
  c.fillStyle = '#0e2230';
  c.beginPath(); c.moveTo(868, 140); c.quadraticCurveTo(884, 116, 900, 140); c.closePath(); c.fill();
  circ(c, 884, 114, 3.4, '#c9a13c');
  circ(c, 884, 146, 6, s.flags.lensInstalled ? '#ffe9a8' : '#33475a');
  if (s.flags.lensInstalled || s.ending) glow(c, 884, 146, 70, 'rgba(255,220,140,0.9)', 0.7);
  water(c, 344, t, 21);
  // harbour houses, left
  house(c, 18, 252, 128, 196, '#2a4a5e', '#17303f'); litWindow(c, 44, 292, 30, 42); litWindow(c, 92, 292, 30, 42, '#ffb066'); litWindow(c, 64, 362, 34, 46);
  house(c, 140, 286, 110, 162, '#37586b', '#1d3a4a'); litWindow(c, 168, 322, 28, 38); litWindow(c, 204, 380, 26, 34, '#ffb066');
  // clockmaker workshop building, centre: crooked organic tower-house
  c.fillStyle = grad(c, 392, 196, 608, 196, [[0, '#55466a'], [0.7, '#4a3f56'], [1, '#2e2638']]);
  c.beginPath();
  c.moveTo(396, 450);
  c.quadraticCurveTo(386, 330, 394, 210);
  c.quadraticCurveTo(500, 192, 606, 210);
  c.quadraticCurveTo(614, 330, 604, 450);
  c.closePath(); c.fill();
  c.save(); c.clip();
  const wr = rng(31);
  for (let i = 0; i < 9; i++) { // plaster wash
    c.fillStyle = 'rgba(255,220,190,' + (0.03 + wr() * 0.05) + ')';
    c.beginPath(); c.ellipse(410 + wr() * 190, 220 + wr() * 220, 26 + wr() * 40, 14 + wr() * 26, wr(), 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(20,14,28,0.4)'; c.lineWidth = 6; // timber frame
  [412, 500, 588].forEach(x => { c.beginPath(); c.moveTo(x, 200); c.quadraticCurveTo(x + (x < 500 ? -6 : 6), 330, x, 450); c.stroke(); });
  line(c, 390, 300, 610, 296, 'rgba(20,14,28,0.32)', 6);
  c.fillStyle = 'rgba(16,24,34,0.45)'; c.fillRect(388, 424, 224, 26); // stone footing
  c.strokeStyle = 'rgba(210,225,230,0.15)'; c.lineWidth = 2;
  for (let sx = 404; sx < 606; sx += 30) { c.beginPath(); c.arc(sx, 437, 13, Math.PI, 0); c.stroke(); }
  c.restore();
  // chimney with curling smoke
  c.fillStyle = '#5a4038';
  c.beginPath(); c.moveTo(548, 168); c.lineTo(552, 116); c.lineTo(574, 112); c.lineTo(576, 160); c.closePath(); c.fill();
  c.fillStyle = '#3d2a24'; rr(c, 548, 104, 31, 10, 3); c.fill();
  smoke(c, 563, 100, t, 0.37);
  // sagging shingled roof, deep overhang
  c.fillStyle = grad(c, 380, 112, 380, 214, [[0, '#3a2f4a'], [1, '#1e1828']]);
  c.beginPath();
  c.moveTo(372, 216);
  c.quadraticCurveTo(428, 152, 492, 120);
  c.quadraticCurveTo(500, 112, 510, 120);
  c.quadraticCurveTo(574, 152, 628, 216);
  c.quadraticCurveTo(500, 196, 372, 216);
  c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(255,205,160,0.15)'; c.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) {
    const ry = 138 + row * 22;
    for (let sx = 384 + (row % 2) * 14; sx < 624; sx += 29) { c.beginPath(); c.arc(sx, ry, 14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  }
  c.fillStyle = 'rgba(255,180,110,0.12)';
  c.beginPath(); c.ellipse(452, 148, 84, 17, -0.55, 0, 7); c.fill();
  c.restore();
  line(c, 486, 118, 516, 118, 'rgba(255,215,170,0.45)', 6);
  // weathervane: little brass heron
  line(c, 501, 118, 501, 88, '#141e28', 3.4);
  c.strokeStyle = '#c9a13c'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(484, 92); c.quadraticCurveTo(500, 80, 518, 90); c.stroke();
  poly(c, [[518, 90], [528, 86], [520, 96]], '#c9a13c'); circ(c, 501, 86, 3.4, '#c9a13c');
  vine(c, 602, 230, 150, 77);
  hangingLantern(c, 416, 226, t);
  // round clock window
  glow(c, 500, 196, 66, 'rgba(255,190,90,0.7)', 0.5);
  circ(c, 500, 196, 40, '#ffca7a'); c.strokeStyle = '#241a2e'; c.lineWidth = 7; c.beginPath(); c.arc(500, 196, 40, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, 500 + Math.cos(a) * 31, 196 + Math.sin(a) * 31, 500 + Math.cos(a) * 36, 196 + Math.sin(a) * 36, '#5a3a1a', 3); }
  line(c, 500, 196, 500 + Math.cos(t * 0.1 - 1.2) * 24, 196 + Math.sin(t * 0.1 - 1.2) * 24, '#3a2410', 4);
  line(c, 500, 196, 500 + Math.cos(-2.4) * 17, 196 + Math.sin(-2.4) * 17, '#3a2410', 5);
  litWindow(c, 414, 276, 34, 48); litWindow(c, 552, 276, 34, 48, '#ffb066');
  // door (hotspot 452..544, 238..450 -> draw within building)
  c.fillStyle = '#5a3a26'; rr(c, 464, 300, 72, 150, 30); c.fill();
  c.strokeStyle = '#33200f'; c.lineWidth = 4; c.stroke();
  line(c, 488, 306, 488, 448, 'rgba(0,0,0,0.35)', 3); line(c, 512, 306, 512, 448, 'rgba(0,0,0,0.35)', 3);
  circ(c, 524, 382, 6, '#f2c445');
  if (!s.flags.workshopOpen) { c.fillStyle = '#c9a13c'; rr(c, 492, 392, 16, 18, 3); c.fill(); c.strokeStyle = '#c9a13c'; c.lineWidth = 4; c.beginPath(); c.arc(500, 392, 8, Math.PI, 0); c.stroke(); }
  c.fillStyle = '#f4e3c1'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('CLOCKS · REPAIRS · TIME', 500, 268);
  // pier deck
  planks(c, 448);
  // moored boats right, empty mooring
  const bob = Math.sin(t * 1.3) * 4, tilt = Math.sin(t * 1.3 + 0.6) * 0.02;
  c.save(); c.translate(778, 420 + bob); c.rotate(tilt); c.translate(-778, -420);
  // curved wooden hull with plank lines and painted stripe
  c.fillStyle = grad(c, 712, 396, 712, 442, [[0, '#96503c'], [0.55, '#7a3b2e'], [1, '#4a241c']]);
  c.beginPath();
  c.moveTo(706, 398);
  c.quadraticCurveTo(700, 424, 736, 438);
  c.quadraticCurveTo(790, 448, 826, 434);
  c.quadraticCurveTo(852, 422, 850, 396);
  c.quadraticCurveTo(778, 410, 706, 398);
  c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(30,16,12,0.45)'; c.lineWidth = 2.4;
  [414, 426, 437].forEach(yy => { c.beginPath(); c.moveTo(700, yy); c.quadraticCurveTo(778, yy + 10, 856, yy - 2); c.stroke(); });
  c.fillStyle = 'rgba(244,227,193,0.85)'; c.fillRect(700, 402, 156, 6);
  c.restore();
  line(c, 706, 398, 850, 396, '#3d2018', 5);
  // mast, rigging, billowing sails
  line(c, 778, 404, 778, 318, '#4a3020', 5);
  c.strokeStyle = 'rgba(240,225,195,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(778, 320); c.lineTo(712, 398); c.moveTo(778, 320); c.lineTo(846, 396); c.stroke();
  c.fillStyle = 'rgba(244,227,193,0.95)';
  c.beginPath(); c.moveTo(784, 326); c.quadraticCurveTo(820, 356, 830, 398); c.lineTo(784, 398); c.closePath(); c.fill();
  c.fillStyle = 'rgba(200,170,130,0.5)';
  c.beginPath(); c.moveTo(784, 326); c.quadraticCurveTo(806, 358, 812, 398); c.lineTo(784, 398); c.closePath(); c.fill();
  c.fillStyle = 'rgba(232,106,90,0.92)';
  c.beginPath(); c.moveTo(772, 336); c.quadraticCurveTo(742, 364, 738, 398); c.lineTo(772, 398); c.closePath(); c.fill();
  // pennant + stern lantern
  poly(c, [[778, 318], [800 + Math.sin(t * 6) * 3, 324], [778, 332]], '#e86a5a');
  hangingLantern(c, 846, 388, t);
  c.restore();
  // reflection shimmer under the hull
  c.strokeStyle = 'rgba(255,200,140,0.3)'; c.lineWidth = 3;
  [446, 456].forEach((yy, i) => { c.beginPath(); c.moveTo(726 + Math.sin(t * 2 + i) * 6, yy); c.lineTo(832, yy); c.stroke(); });
  c.strokeStyle = 'rgba(240,220,180,0.6)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(700, 452); c.quadraticCurveTo(760, 428, 820, 450); c.stroke(); // mooring rope
  circ(c, 700, 452, 9, '#2c2118'); c.fillStyle = '#4a3a30'; c.fillRect(692, 430, 16, 24);
  // fish crate + sardine glint
  c.fillStyle = '#8a6238'; rr(c, 176, 404, 104, 52, 4); c.fill();
  c.strokeStyle = '#5a3f22'; c.lineWidth = 3; c.stroke();
  line(c, 176, 422, 280, 422, '#5a3f22', 3); line(c, 176, 440, 280, 440, '#5a3f22', 3);
  if (!s.flags.sardinesTaken) { glow(c, 228, 404, 34, 'rgba(255,220,150,0.8)', 0.45); c.fillStyle = '#d8dde2'; rr(c, 208, 392, 40, 16, 6); c.fill(); c.fillStyle = '#b5452f'; c.fillRect(208, 398, 40, 5); }
  // barrels, bollards, bottle
  c.fillStyle = '#6b4a30'; rr(c, 300, 410, 40, 48, 8); c.fill(); line(c, 300, 424, 340, 424, '#3f2a1a', 4); line(c, 300, 444, 340, 444, '#3f2a1a', 4);
  c.save(); c.translate(88, 470); c.rotate(-0.5); c.fillStyle = 'rgba(120,200,170,0.85)'; rr(c, -8, -26, 16, 30, 6); c.fill(); c.fillRect(-4, -36, 8, 12); c.fillStyle = '#f4e3c1'; rr(c, -5, -20, 10, 16, 2); c.fill(); c.restore();
  lampPost(c, 650, 452, t); lampPost(c, 120, 452, t + 2);
  bunting(c, 146, 262, 392, 232, t);
  drawMara(c, 645, 464, t);
  drawCat(c, 378, 458, t, s.flags.catFed);
  if (s.flags.catFed && !s.flags.keyTaken) { glow(c, 378, 452, 30, 'rgba(255,210,110,0.9)', 0.7); circ(c, 378, 452, 5, '#f2c445'); }
  fireflies(c, t, 31, 10);
}

function sceneWorkshop(c, t, s) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#3a2c33'], [0.7, '#4a3540'], [1, '#2c1f26']]); c.fillRect(0, 0, W, H);
  // curved ceiling beams + wainscot panelling
  c.strokeStyle = 'rgba(24,14,18,0.85)'; c.lineWidth = 17; c.lineCap = 'round';
  [150, 480, 810].forEach(x => { c.beginPath(); c.moveTo(x - 130, -8); c.quadraticCurveTo(x, 44, x + 130, -8); c.stroke(); });
  c.fillStyle = 'rgba(30,19,24,0.55)'; c.fillRect(0, 392, W, 56);
  c.strokeStyle = 'rgba(255,205,160,0.13)'; c.lineWidth = 3;
  for (let x = 36; x < W; x += 118) { rr(c, x, 402, 92, 38, 9); c.stroke(); }
  line(c, 0, 392, W, 392, 'rgba(255,205,160,0.22)', 4);
  const r = rng(5);
  c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 92) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 448); c.stroke(); }
  for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,200,150,' + (0.02 + r() * 0.03) + ')'; c.fillRect(r() * W, r() * 440, 50, 8); }
  // round window with dusk + rain specks
  glow(c, 500, 128, 110, 'rgba(255,170,100,0.55)', 0.4);
  circ(c, 500, 128, 66, '#2a5a6b'); c.save(); c.beginPath(); c.arc(500, 128, 66, 0, 7); c.clip();
  c.fillStyle = grad(c, 0, 60, 0, 200, [[0, '#173d52'], [1, '#c96f4a']]); c.fillRect(430, 60, 140, 140);
  stars(c, 41, 26, 150); circ(c, 536, 104, 13, '#f7e3b0');
  poly(c, [[430, 196], [500, 156], [570, 196]], '#14303f'); c.restore();
  c.strokeStyle = '#241a20'; c.lineWidth = 9; c.beginPath(); c.arc(500, 128, 66, 0, 7); c.stroke();
  line(c, 500, 62, 500, 194, '#241a20', 5); line(c, 434, 128, 566, 128, '#241a20', 5);
  // wall of clocks
  const clocks = [[140, 150, 44], [238, 128, 34], [322, 162, 50], [168, 252, 36], [268, 248, 42], [356, 262, 30]];
  clocks.forEach(([x, y, rad], i) => {
    circ(c, x, y, rad + 5, '#5a3a26'); circ(c, x, y, rad, i % 2 ? '#f4e3c1' : '#e8dcc0');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(c, x + Math.cos(a) * (rad - 7), y + Math.sin(a) * (rad - 7), 2, '#5a3a1a'); }
    const sp = [0.5, 1.3, 0.22, 2.1, 0.8, 1.7][i];
    line(c, x, y, x + Math.cos(t * sp + i * 2) * (rad - 12), y + Math.sin(t * sp + i * 2) * (rad - 12), '#3a2410', 3.5);
    line(c, x, y, x + Math.cos(i * 1.9) * (rad - 20), y + Math.sin(i * 1.9) * (rad - 20), '#3a2410', 5);
    circ(c, x, y, 4, '#b5452f');
    if (i % 2 === 0) { const px = x + Math.sin(t * 2.2 + i) * 13; line(c, x, y + rad, px, y + rad + 34, '#c9a13c', 3); circ(c, px, y + rad + 38, 8, '#c9a13c'); }
  });
  // gears on wall right
  [[862, 140, 40], [796, 196, 27], [884, 224, 22]].forEach(([x, y, rad], i) => {
    c.save(); c.translate(x, y); c.rotate(t * (i % 2 ? -0.25 : 0.35) + i);
    c.fillStyle = '#a87c34';
    for (let k = 0; k < 9; k++) { c.save(); c.rotate(k * Math.PI * 2 / 9); c.fillRect(-5, -rad - 8, 10, 14); c.restore(); }
    circ(c, 0, 0, rad, '#c9a13c'); circ(c, 0, 0, rad * 0.45, '#4a3540'); c.restore();
  });
  // workbench + note
  c.fillStyle = '#6b4630'; rr(c, 368, 356, 300, 22, 4); c.fill();
  c.fillStyle = '#4f3220'; c.fillRect(384, 378, 18, 82); c.fillRect(634, 378, 18, 82);
  c.fillStyle = '#f4e3c1'; c.save(); c.translate(455, 338); c.rotate(-0.06); rr(c, -52, -34, 104, 68, 3); c.fill();
  c.strokeStyle = 'rgba(90,60,40,0.75)'; c.lineWidth = 2.4;
  [-18, -4, 10, 24].forEach((dy, i) => { c.beginPath(); c.moveTo(-40, dy); c.lineTo(40 - i * 9, dy); c.stroke(); });
  circ(c, 34, -22, 8, 'rgba(181,69,47,0.85)'); c.restore();
  glow(c, 455, 338, 60, 'rgba(255,210,140,0.7)', 0.35);
  // bench clutter: teapot, tiny orrery model, tools
  circ(c, 580, 340, 17, '#3fa7a0'); poly(c, [[594, 334], [612, 326], [596, 344]], '#3fa7a0'); line(c, 566, 330, 556, 318, '#3fa7a0', 5);
  circ(c, 402, 330, 10, '#f2b04e'); c.strokeStyle = '#c9a13c'; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(402, 330, 26, 9, -0.4, 0, 7); c.stroke(); circ(c, 424, 320, 5, '#e86a5a');
  // shelf with oil can + jars; rag hook
  c.fillStyle = '#5a3f2a'; rr(c, 606, 336, 250, 14, 3); c.fill();
  line(c, 630, 350, 630, 372, '#3f2a1a', 6); line(c, 832, 350, 832, 372, '#3f2a1a', 6);
  [[700, '#7a6fc0'], [742, '#3fa7a0'], [820, '#e86a5a']].forEach(([x, col]) => {
    c.fillStyle = col; rr(c, x, 296, 34, 40, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, x + 5, 302, 8, 26, 4); c.fill();
    c.fillStyle = '#33200f'; rr(c, x + 4, 288, 26, 9, 3); c.fill();
  });
  if (!s.flags.oilTaken) drawItemIcon(c, 'oilCan', 677, 300, 62);
  line(c, 776, 262, 776, 282, '#c9a13c', 5);
  if (!s.flags.ragTaken) { c.fillStyle = '#e8e0cc'; c.beginPath(); c.moveTo(752, 282); c.quadraticCurveTo(776, 268, 800, 282); c.quadraticCurveTo(806, 330, 792, 352); c.quadraticCurveTo(776, 340, 760, 352); c.quadraticCurveTo(746, 322, 752, 282); c.fill();
    c.strokeStyle = 'rgba(140,120,90,0.6)'; c.lineWidth = 2; c.stroke(); line(c, 764, 292, 766, 340, 'rgba(140,120,90,0.5)', 2); line(c, 788, 292, 786, 340, 'rgba(140,120,90,0.5)', 2); }
  // toolbox
  c.fillStyle = '#b5452f'; rr(c, 258, 398, 116, 56, 7); c.fill();
  c.strokeStyle = '#6e281a'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#6e281a'; c.lineWidth = 6; c.beginPath(); c.arc(316, 398, 30, Math.PI, 0); c.stroke();
  c.fillStyle = '#f2c445'; rr(c, 304, 420, 24, 16, 3); c.fill();
  if (!s.flags.toolTaken) drawItemIcon(c, 'screwdriver', 316, 378, 54);
  // door left (exit), rug, floor, hanging lamp
  c.fillStyle = '#4a3020'; rr(c, 22, 252, 76, 208, 34); c.fill(); c.strokeStyle = '#2c1a0e'; c.lineWidth = 4; c.stroke();
  circ(c, 84, 362, 6, '#f2c445'); litWindow(c, 40, 282, 40, 52);
  c.fillStyle = grad(c, 0, 448, 0, H, [[0, '#5a4232'], [1, '#33241c']]); c.fillRect(0, 448, W, H - 448);
  c.fillStyle = '#7a3b4a'; c.beginPath(); c.ellipse(500, 492, 270, 34, 0, 0, 7); c.fill();
  c.strokeStyle = '#c9a13c'; c.lineWidth = 3; c.beginPath(); c.ellipse(500, 492, 238, 26, 0, 0, 7); c.stroke();
  line(c, 700, 0, 700, 74, '#1c1216', 4);
  glow(c, 700, 104, 130 + Math.sin(t * 6) * 6, 'rgba(255,190,90,0.8)', 0.55);
  poly(c, [[664, 104], [736, 104], [716, 72], [684, 72]], '#274b5c'); circ(c, 700, 106, 12, '#ffd98f');
  fireflies(c, t, 53, 6);
}

function sceneMarket(c, t, s) {
  sky(c, 23);
  // rooftops + observatory dome far right
  house(c, 330, 238, 120, 150, '#2a4a5e', '#17303f'); litWindow(c, 362, 282, 26, 36); litWindow(c, 402, 282, 26, 36, '#ffb066');
  house(c, 452, 262, 104, 126, '#37586b', '#1d3a4a'); litWindow(c, 486, 300, 26, 36);
  // observatory: stone drum, ribbed verdigris dome, slit with telescope
  c.fillStyle = grad(c, 806, 252, 960, 252, [[0, '#2a4a5a'], [0.7, '#22404f'], [1, '#142a38']]);
  c.beginPath();
  c.moveTo(810, 402); c.quadraticCurveTo(802, 330, 810, 262);
  c.quadraticCurveTo(883, 248, 956, 262);
  c.quadraticCurveTo(962, 330, 958, 402); c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(210,230,235,0.10)'; c.lineWidth = 2;
  for (let yy = 286; yy < 402; yy += 28) { c.beginPath(); c.moveTo(800, yy); c.quadraticCurveTo(883, yy + 8, 966, yy); c.stroke(); }
  for (let sx = 828; sx < 956; sx += 32) { c.beginPath(); c.moveTo(sx, 254); c.quadraticCurveTo(sx - 4, 330, sx, 402); c.stroke(); }
  c.restore();
  vine(c, 816, 280, 104, 55);
  // dome: smooth curve, panel ribs, brass rim
  c.fillStyle = grad(c, 806, 176, 960, 262, [[0, '#3d7a84'], [0.55, '#2e5a6b'], [1, '#1a3644']]);
  c.beginPath();
  c.moveTo(804, 262);
  c.bezierCurveTo(812, 196, 846, 172, 883, 170);
  c.bezierCurveTo(920, 172, 954, 196, 962, 262);
  c.quadraticCurveTo(883, 248, 804, 262);
  c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(12,30,40,0.45)'; c.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(883 + i * 9, 172);
    c.quadraticCurveTo(883 + i * 26, 214, 883 + i * 27, 262); c.stroke();
  }
  c.strokeStyle = 'rgba(190,235,230,0.20)'; c.lineWidth = 2.4;
  [206, 232].forEach(yy => { c.beginPath(); c.moveTo(804, yy + 14); c.quadraticCurveTo(883, yy - 12, 962, yy + 14); c.stroke(); });
  c.fillStyle = 'rgba(255,190,120,0.16)';
  c.beginPath(); c.ellipse(848, 206, 44, 20, -0.6, 0, 7); c.fill();
  c.restore();
  // open slit + telescope silhouette reaching for the sky
  c.fillStyle = '#0a1a28';
  c.beginPath(); c.moveTo(872, 262); c.quadraticCurveTo(876, 206, 883, 168);
  c.quadraticCurveTo(892, 206, 896, 262); c.closePath(); c.fill();
  c.save(); c.translate(884, 238); c.rotate(-0.72);
  c.fillStyle = grad(c, 0, -11, 0, 11, [[0, '#e8c86a'], [0.55, '#c9a13c'], [1, '#7a5a22']]);
  c.beginPath(); c.moveTo(-34, -8); c.lineTo(58, -13); c.quadraticCurveTo(66, 0, 58, 13); c.lineTo(-34, 8);
  c.quadraticCurveTo(-40, 0, -34, -8); c.closePath(); c.fill();
  circ(c, 60, 0, 9, '#a8d4e8'); circ(c, 57, -3, 3.4, 'rgba(255,255,255,0.9)');
  c.fillStyle = '#6b4a1a'; rr(c, 34, -14, 10, 28, 3); c.fill(); rr(c, -6, -12, 8, 24, 3); c.fill();
  c.restore();
  glow(c, 884, 196, 40, 'rgba(255,225,170,0.8)', 0.35);
  line(c, 800, 262, 966, 262, '#c9a13c', 5);
  circ(c, 883, 164, 5, '#c9a13c'); line(c, 883, 170, 883, 158, '#c9a13c', 3);
  litWindow(c, 846, 300, 30, 44); litWindow(c, 902, 300, 30, 44, '#ffb066');
  // canal water right-centre, stone quay left
  water(c, 392, t, 37);
  c.fillStyle = grad(c, 0, 428, 0, H, [[0, '#4d5a5e'], [1, '#26343a']]); c.fillRect(0, 428, 560, H - 428);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let x = 0; x < 560; x += 78) { c.beginPath(); c.moveTo(x, 428); c.lineTo(x - 18, H); c.stroke(); }
  line(c, 0, 430, 560, 430, 'rgba(255,200,140,0.3)', 3);
  // drained mud + gear
  if (s.flags.gateRaised) {
    c.fillStyle = '#4a3a2c'; c.beginPath(); c.ellipse(720, 472, 190, 52, 0, 0, 7); c.fill();
    c.fillStyle = '#5c4834'; c.beginPath(); c.ellipse(680, 458, 120, 34, 0, 0, 7); c.fill();
    if (!s.flags.gearTaken) { glow(c, 720, 456, 56, 'rgba(255,210,110,0.85)', 0.55); drawItemIcon(c, 'brassGear', 720, 448, 74); }
    circ(c, 828, 470, 9, '#5a8a4a'); circ(c, 822, 462, 4, '#5a8a4a'); circ(c, 834, 462, 4, '#5a8a4a'); // frog
    circ(c, 822, 461, 1.8, INK); circ(c, 834, 461, 1.8, INK);
  }
  // sluice gate + crank structure
  c.fillStyle = '#5a4632'; c.fillRect(556, 286, 20, 170); c.fillRect(636, 286, 20, 170);
  const gateY = s.flags.gateRaised ? 252 : 348;
  c.fillStyle = '#7a5a38'; rr(c, 566, gateY, 80, 108, 4); c.fill();
  c.strokeStyle = '#4a3420'; c.lineWidth = 3; c.stroke();
  [0.25, 0.5, 0.75].forEach(u => line(c, 566, gateY + 108 * u, 646, gateY + 108 * u, '#4a3420', 3));
  c.fillStyle = '#3d2c1c'; rr(c, 540, 268, 132, 22, 5); c.fill();
  // crank wheel (hotspot 520..630)
  const cx = 575, cy = 368, rot = s.flags.gateRaised ? 2.2 : 0.5;
  c.save(); c.translate(cx, cy); c.rotate(rot);
  c.strokeStyle = s.flags.crankClean || s.flags.gateRaised ? '#8a97a3' : '#7a4a30'; c.lineWidth = 10;
  c.beginPath(); c.arc(0, 0, 42, 0, 7); c.stroke();
  c.lineWidth = 8;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; line(c, 0, 0, Math.cos(a) * 42, Math.sin(a) * 42, s.flags.crankClean ? '#8a97a3' : '#7a4a30', 8); }
  c.restore();
  circ(c, cx, cy, 11, '#4a3420'); circ(c, cx + 42, cy, 8, '#b5452f');
  if (!s.flags.crankClean && !s.flags.gateRaised) { const r = rng(9); for (let i = 0; i < 12; i++) circ(c, cx - 44 + r() * 88, cy - 44 + r() * 88, 3 + r() * 5, 'rgba(160,90,50,0.8)'); }
  // Tam's stall: curved striped awning with scalloped edge, crates, soup pot
  c.fillStyle = '#5a3f2a'; c.fillRect(66, 300, 14, 158); c.fillRect(282, 300, 14, 158);
  line(c, 73, 330, 40, 300, '#4a3420', 6); line(c, 289, 330, 322, 300, '#4a3420', 6);
  for (let i = 0; i < 7; i++) {
    const ax = 48 + i * 38;
    c.fillStyle = i % 2 ? '#f4e3c1' : '#c9503f';
    c.beginPath();
    c.moveTo(ax, 302);
    c.quadraticCurveTo(ax + 14, 268, ax + 24, 240);
    c.lineTo(ax + 58, 240);
    c.quadraticCurveTo(ax + 44, 272, ax + 40, 302);
    c.quadraticCurveTo(ax + 20, 314 + Math.sin(t * 3 + i) * 2, ax, 302);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(90,40,30,0.18)';
    c.beginPath(); c.moveTo(ax + 30, 240); c.lineTo(ax + 58, 240);
    c.quadraticCurveTo(ax + 44, 272, ax + 40, 302); c.quadraticCurveTo(ax + 34, 306, ax + 30, 302);
    c.closePath(); c.fill();
  }
  line(c, 66, 240, 330, 240, '#7a4a30', 6);
  c.fillStyle = '#6b4630'; rr(c, 58, 392, 252, 20, 4); c.fill(); c.fillRect(74, 412, 16, 48); c.fillRect(272, 412, 16, 48);
  circ(c, 118, 376, 24, '#3d4a52'); c.fillStyle = '#e8873a'; c.beginPath(); c.ellipse(118, 362, 22, 8, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
  [106, 122].forEach((x, i) => { c.beginPath(); c.moveTo(x, 348); c.quadraticCurveTo(x + Math.sin(t * 3 + i * 2) * 7, 326, x, 306); c.stroke(); });
  [[196, '#e86a5a'], [232, '#f2b04e'], [268, '#3fa7a0']].forEach(([x, col]) => { c.fillStyle = col; rr(c, x, 356, 30, 36, 5); c.fill(); circ(c, x + 15, 366, 7, 'rgba(255,255,255,0.4)'); });
  [90, 180, 270].forEach((x, i) => { line(c, x, 300, x, 322, '#2c2118', 2.5); glow(c, x, 336, 36, 'rgba(255,190,90,0.8)', 0.5); circ(c, x, 336, 10, ['#ffb066', '#ffd98f', '#ff9a7a'][i]); });
  // music box on a crate
  c.fillStyle = '#8a6238'; rr(c, 330, 402, 66, 52, 4); c.fill(); c.strokeStyle = '#5a3f22'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#7a4a7e'; rr(c, 340, 366, 48, 38, 5); c.fill(); c.fillStyle = '#c9a13c'; rr(c, 340, 366, 48, 9, 4); c.fill();
  circ(c, 364, 388, 8, '#f2c445');
  if (s.flags.musicFixed) [0, 1, 2].forEach(i => { const yy = 352 - ((t * 26 + i * 22) % 56); c.fillStyle = 'rgba(255,230,170,' + (0.9 - (352 - yy) / 70) + ')'; c.font = 'bold 19px Georgia, serif'; c.fillText('\u266a', 352 + i * 16 + Math.sin(t * 3 + i) * 4, yy); });
  // steps to observatory, right
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#3d4f58' : '#465c66'; c.fillRect(862 + i * 4, 448 - i * 26, 98 - i * 4, 26); }
  lampPost(c, 470, 452, t + 1); lampPost(c, 846, 452, t + 3);
  bunting(c, 296, 252, 556, 282, t);
  drawTam(c, 196, 466, t);
  fireflies(c, t, 61, 12);
}

function sceneObservatory(c, t, s) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#16283a'], [0.7, '#1e3a4a'], [1, '#12222e']]); c.fillRect(0, 0, W, H);
  // great arched window: night sky, Heron constellation
  c.save(); c.beginPath(); c.moveTo(300, 330); c.lineTo(300, 170); c.quadraticCurveTo(480, 6, 660, 170); c.lineTo(660, 330); c.closePath(); c.clip();
  c.fillStyle = grad(c, 0, 0, 0, 340, [[0, '#0a1a2c'], [0.7, '#1d4256'], [1, '#7a4a4a']]); c.fillRect(290, 0, 380, 340);
  stars(c, 71, 130, 320);
  circ(c, 590, 92, 22, '#f7e3b0'); glow(c, 590, 92, 66, 'rgba(255,230,180,0.8)', 0.5);
  const heron = [[392, 150], [452, 112], [522, 140], [470, 196], [410, 232], [540, 222]];
  c.strokeStyle = 'rgba(255,220,150,0.75)'; c.lineWidth = 2.4; c.beginPath();
  [0, 1, 2, 3, 0].forEach((i, k) => k ? c.lineTo(heron[i][0], heron[i][1]) : c.moveTo(heron[i][0], heron[i][1])); c.stroke();
  heron.forEach(([x, y], i) => { const tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); glow(c, x, y, 22, 'rgba(255,225,160,0.9)', 0.55 * tw); circ(c, x, y, 4.2, '#fff3d0'); });
  poly(c, [[290, 330], [420, 282], [560, 316], [670, 290], [670, 340], [290, 340]], '#0e2230');
  c.restore();
  c.strokeStyle = '#0a1824'; c.lineWidth = 12; c.beginPath();
  c.moveTo(300, 330); c.lineTo(300, 170); c.quadraticCurveTo(480, 6, 660, 170); c.lineTo(660, 330); c.stroke();
  line(c, 480, 44, 480, 330, '#0a1824', 7); line(c, 300, 220, 660, 220, '#0a1824', 6);
  // dome ribs sweeping over the window + hanging star lanterns
  c.strokeStyle = 'rgba(201,161,60,0.28)'; c.lineWidth = 3.4;
  [0.55, 0.8, 1.08].forEach(k => {
    c.beginPath(); c.moveTo(480 - 190 * k, 330);
    c.quadraticCurveTo(480, 330 - 330 * k, 480 + 190 * k, 330); c.stroke();
  });
  hangingLantern(c, 352, 96, t); hangingLantern(c, 612, 84, t + 2);
  // ivy creeping in around the arch stones
  vine(c, 306, 180, 130, 91); vine(c, 654, 168, 110, 97);
  // stone wall texture, side windows
  const r = rng(13); c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 2;
  for (let y = 40; y < 448; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(296, y); c.moveTo(664, y); c.lineTo(W, y); c.stroke(); }
  for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(120,200,190,' + (0.03 + r() * 0.04) + ')'; c.fillRect(r() * W, 340 + r() * 100, 60, 10); }
  // star chart, left
  c.fillStyle = '#e8dcc0'; rr(c, 108, 128, 158, 132, 4); c.fill(); c.strokeStyle = '#8a6a3c'; c.lineWidth = 5; c.stroke();
  const chart = [[140, 210], [176, 168], [222, 186], [190, 226]];
  c.strokeStyle = '#b5893c'; c.lineWidth = 2.6; c.beginPath();
  chart.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke();
  chart.forEach(([x, y]) => circ(c, x, y, 5, '#b5452f'));
  c.fillStyle = '#5a4632'; c.font = 'bold 16px Georgia, serif'; c.textAlign = 'center'; c.fillText('THE HERON', 187, 152);
  c.font = '12px Georgia, serif'; c.fillText('beak · wing · tail · eye', 187, 248);
  // lens drawer cabinet
  c.fillStyle = '#4f3a2a'; rr(c, 158, 368, 138, 90, 6); c.fill(); c.strokeStyle = '#2c1f14'; c.lineWidth = 4; c.stroke();
  const open = s.flags.orreryAligned;
  c.fillStyle = open ? '#6b4a30' : '#5a4232'; rr(c, 172, 384, 110, 34, 4); c.fill();
  if (open && !s.flags.lensTaken) { glow(c, 227, 396, 52, 'rgba(190,230,255,0.9)', 0.65); drawItemIcon(c, 'greatLens', 227, 392, 52); }
  circ(c, 227, 401, 6, '#f2c445');
  line(c, 172, 432, 282, 432, '#2c1f14', 3);
  // orrery: pedestal, rings, planets, gear socket
  c.fillStyle = '#3d2c20'; poly(c, [[446, 458], [462, 382], [518, 382], [534, 458]], '#3d2c20');
  c.fillStyle = '#5a4232'; rr(c, 438, 368, 104, 18, 5); c.fill();
  const ox = 490, oy = 292, spin = s.flags.gearInstalled ? t * 0.35 : 0.6;
  glow(c, ox, oy, 130, 'rgba(255,200,110,0.65)', 0.4);
  [104, 76, 48].forEach((rad, i) => {
    c.strokeStyle = ['#c9a13c', '#a87c34', '#e0b85a'][i]; c.lineWidth = 4;
    c.beginPath(); c.ellipse(ox, oy, rad, rad * 0.42, -0.18 + i * 0.14, 0, 7); c.stroke();
    const a = spin * (1.6 - i * 0.4) + i * 2.2;
    const px = ox + Math.cos(a) * rad, py = oy + Math.sin(a) * rad * 0.42;
    circ(c, px, py, [11, 9, 7][i], ['#e86a5a', '#3fa7a0', '#7a6fc0'][i]);
    circ(c, px - 3, py - 3, 3, 'rgba(255,255,255,0.65)');
  });
  circ(c, ox, oy, 21, '#f6c445'); glow(c, ox, oy, 48, 'rgba(255,210,110,0.9)', 0.6); circ(c, ox - 6, oy - 6, 7, '#ffe9a8');
  line(c, ox, oy + 20, ox, 372, '#8a6a3c', 7);
  if (!s.flags.gearInstalled) { c.strokeStyle = 'rgba(255,220,150,0.8)'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.arc(ox, 398, 17, 0, 7); c.stroke(); c.setLineDash([]); }
  else drawItemIcon(c, 'brassGear', ox, 398, 40);
  // six brass stars around orrery (puzzle hint in-world)
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.4, x = ox + Math.cos(a) * 128, y = oy + Math.sin(a) * 78;
    const lit = s.flags.orreryAligned || (s.puzzle.open && i < s.puzzle.progress.length);
    glow(c, x, y, 20, 'rgba(255,220,140,0.9)', lit ? 0.8 : 0.3);
    c.fillStyle = lit ? '#ffe9a8' : '#c9a13c';
    c.beginPath();
    for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5 - Math.PI / 2, rad = k % 2 ? 5 : 12; const px = x + Math.cos(aa) * rad, py = y + Math.sin(aa) * rad; k ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fill();
  }
  // grand telescope, right: tapered brass tube, finder scope, equatorial
  // fork mount, splayed tripod — drawn to feel heavy, old and loved.
  // soft shadow pool + rug under the mount
  c.fillStyle = 'rgba(6,14,20,0.45)';
  c.beginPath(); c.ellipse(752, 462, 118, 15, 0, 0, 7); c.fill();
  c.fillStyle = '#5a3444';
  c.beginPath(); c.ellipse(752, 458, 104, 13, 0, 0, 7); c.fill();
  c.strokeStyle = '#c9a13c'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(752, 458, 88, 10, 0, 0, 7); c.stroke();
  // tripod: curved splayed legs with brass feet + spreader chains
  const mountX = 742, mountY = 336;
  [[668, 458], [752, 462], [830, 456]].forEach(([fx, fy], i) => {
    c.strokeStyle = '#2e2015'; c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(mountX, mountY + 8);
    c.quadraticCurveTo((mountX + fx) / 2 + (i - 1) * 10, (mountY + fy) / 2, fx, fy - 6); c.stroke();
    c.strokeStyle = '#5a4232'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(mountX, mountY + 8);
    c.quadraticCurveTo((mountX + fx) / 2 + (i - 1) * 10 - 3, (mountY + fy) / 2, fx - 2, fy - 8); c.stroke();
    c.fillStyle = '#c9a13c'; c.beginPath(); c.ellipse(fx, fy, 13, 6, 0, 0, 7); c.fill();
  });
  c.strokeStyle = 'rgba(201,161,60,0.65)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(692, 420); c.quadraticCurveTo(752, 438, 806, 418); c.stroke();
  // equatorial head: curved fork arms cradling the tube, counterweight shaft
  c.fillStyle = grad(c, 706, 300, 778, 372, [[0, '#4a5a66'], [1, '#22303c']]);
  c.beginPath();
  c.moveTo(714, 372); c.quadraticCurveTo(706, 322, 728, 300);
  c.lineTo(756, 300); c.quadraticCurveTo(778, 322, 770, 372);
  c.quadraticCurveTo(742, 384, 714, 372); c.closePath(); c.fill();
  circ(c, mountX, mountY, 17, '#33424e');
  c.strokeStyle = '#c9a13c'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(mountX, mountY, 17, 0, 7); c.stroke();
  circ(c, mountX, mountY, 6, '#c9a13c');
  // setting circles with tick marks
  c.strokeStyle = 'rgba(232,200,106,0.8)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, mountX + Math.cos(a) * 20, mountY + Math.sin(a) * 20,
         mountX + Math.cos(a) * 25, mountY + Math.sin(a) * 25, 'rgba(232,200,106,0.8)', 2);
  }
  // slow-motion knobs + hanging chain
  circ(c, 712, 366, 9, '#8a6a2a'); circ(c, 712, 366, 4, '#e8c86a');
  c.strokeStyle = 'rgba(201,161,60,0.7)'; c.lineWidth = 2.2; c.setLineDash([4, 4]);
  c.beginPath(); c.moveTo(712, 374); c.quadraticCurveTo(700, 410, 716, 438); c.stroke(); c.setLineDash([]);
  // tube assembly, angled up toward the Heron
  c.save(); c.translate(mountX, mountY - 6); c.rotate(-0.60);
  // counterweight shaft + weights (below pivot)
  line(c, -6, 10, -58, 66, '#33424e', 7);
  c.fillStyle = '#22303c';
  c.beginPath(); c.ellipse(-52, 58, 15, 11, 0.7, 0, 7); c.fill();
  c.beginPath(); c.ellipse(-62, 72, 12, 9, 0.7, 0, 7); c.fill();
  c.strokeStyle = '#c9a13c'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(-52, 58, 15, 11, 0.7, 0, 7); c.stroke();
  // main tube: gently tapered, curved silhouette, brass gradient
  const tubeG = grad(c, 0, -30, 0, 30, [[0, '#f0d488'], [0.32, '#e0b85a'], [0.62, '#c9a13c'], [1, '#7a5a22']]);
  c.fillStyle = tubeG;
  c.beginPath();
  c.moveTo(-64, -17);
  c.quadraticCurveTo(60, -27, 196, -31);
  c.quadraticCurveTo(214, -30, 214, 0);
  c.quadraticCurveTo(214, 30, 196, 31);
  c.quadraticCurveTo(60, 27, -64, 17);
  c.quadraticCurveTo(-76, 0, -64, -17);
  c.closePath(); c.fill();
  // polished highlight band + engraved star chart line along the tube
  c.save(); c.clip();
  c.fillStyle = 'rgba(255,246,214,0.5)';
  c.beginPath(); c.ellipse(70, -17, 128, 8, -0.02, 0, 7); c.fill();
  c.fillStyle = 'rgba(90,58,20,0.35)';
  c.beginPath(); c.ellipse(70, 22, 130, 9, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,58,20,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-40, 8); c.quadraticCurveTo(70, 2, 180, 8); c.stroke();
  [[-16, 6], [38, 2], [92, 5], [146, 3]].forEach(([x, y]) => circ(c, x, y, 2.6, 'rgba(90,58,20,0.7)'));
  c.restore();
  // reinforcing rings with rivets
  [[-44, 19], [38, 26], [118, 29], [176, 32]].forEach(([rx, rh]) => {
    c.fillStyle = grad(c, rx, -rh, rx, rh, [[0, '#8a6a2a'], [0.5, '#c9a13c'], [1, '#5e451a']]);
    rr(c, rx - 8, -rh, 16, rh * 2, 6); c.fill();
    circ(c, rx, -rh + 8, 2.6, '#f0d488'); circ(c, rx, rh - 8, 2.6, '#5e451a');
  });
  // objective cell + glass lens with star glint
  c.fillStyle = grad(c, 196, -34, 196, 34, [[0, '#8a6a2a'], [0.5, '#6b4a1a'], [1, '#3d2a10']]);
  rr(c, 196, -34, 26, 68, 10); c.fill();
  const lensG = c.createRadialGradient(214, -8, 2, 216, 0, 26);
  lensG.addColorStop(0, '#eaf7ff'); lensG.addColorStop(0.45, '#8fc3d8'); lensG.addColorStop(1, '#2a5a7a');
  c.fillStyle = lensG;
  c.beginPath(); c.ellipse(218, 0, 11, 27, 0, 0, 7); c.fill();
  c.strokeStyle = '#f0d488'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(218, 0, 11, 27, 0, 0, 7); c.stroke();
  circ(c, 214, -12, 4.4, 'rgba(255,255,255,0.95)');
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2;
  line(c, 214, -20, 214, -4, 'rgba(255,255,255,0.8)', 2);
  line(c, 207, -12, 221, -12, 'rgba(255,255,255,0.8)', 2);
  // dew shield lip
  c.fillStyle = '#4a3420';
  c.beginPath(); c.moveTo(222, -36); c.quadraticCurveTo(238, -30, 238, 0);
  c.quadraticCurveTo(238, 30, 222, 36); c.lineTo(222, 28);
  c.quadraticCurveTo(231, 20, 231, 0); c.quadraticCurveTo(231, -20, 222, -28);
  c.closePath(); c.fill();
  // finder scope riding on top
  c.fillStyle = grad(c, 30, -52, 30, -34, [[0, '#e8c86a'], [1, '#8a6a2a']]);
  c.beginPath(); c.moveTo(28, -40); c.lineTo(128, -46); c.quadraticCurveTo(136, -43, 128, -36);
  c.lineTo(28, -33); c.quadraticCurveTo(22, -37, 28, -40); c.closePath(); c.fill();
  circ(c, 131, -41, 5, '#a8d4e8');
  line(c, 48, -34, 48, -24, '#6b4a1a', 5); line(c, 108, -36, 108, -27, '#6b4a1a', 5);
  // eyepiece diagonal + focuser knobs
  c.fillStyle = '#33424e'; rr(c, -84, -10, 22, 20, 6); c.fill();
  c.fillStyle = '#1c2a34'; rr(c, -98, -7, 16, 14, 5); c.fill();
  circ(c, -90, 0, 4, '#8fc3d8');
  circ(c, -52, 24, 8, '#8a6a2a'); circ(c, -52, 24, 3.4, '#e8c86a');
  circ(c, -30, 26, 7, '#8a6a2a'); circ(c, -30, 26, 3, '#e8c86a');
  c.restore();
  // observer's stool + rolled star charts + lantern at its feet
  c.fillStyle = '#5a4232'; c.beginPath(); c.ellipse(648, 428, 30, 10, 0, 0, 7); c.fill();
  line(c, 630, 432, 622, 458, '#3d2c20', 7); line(c, 666, 432, 674, 458, '#3d2c20', 7);
  line(c, 648, 434, 648, 458, '#2c1f14', 6);
  c.save(); c.translate(862, 446); c.rotate(0.5);
  c.fillStyle = '#e8dcc0'; rr(c, -7, -34, 14, 52, 6); c.fill();
  c.strokeStyle = '#b5893c'; c.lineWidth = 2.4; c.stroke();
  line(c, -7, -12, 7, -12, '#b5452f', 4); c.restore();
  c.save(); c.translate(880, 450); c.rotate(0.9);
  c.fillStyle = '#dcc9a4'; rr(c, -6, -28, 12, 44, 6); c.fill(); c.restore();
  hangingLantern(c, 700, 402, t);
  // floor with puddles reflecting stars
  c.fillStyle = grad(c, 0, 448, 0, H, [[0, '#2c4450'], [1, '#16262f']]); c.fillRect(0, 448, W, H - 448);
  line(c, 0, 450, W, 450, 'rgba(255,210,140,0.25)', 3);
  [[200, 492, 120], [560, 504, 150], [800, 488, 100]].forEach(([x, y, w]) => {
    c.fillStyle = 'rgba(90,160,180,0.35)'; c.beginPath(); c.ellipse(x, y, w / 2, 11, 0, 0, 7); c.fill();
    for (let i = 0; i < 6; i++) circ(c, x - w / 3 + i * w / 6 + Math.sin(t * 2 + i) * 3, y + Math.sin(i * 3) * 4, 1.8, 'rgba(255,240,200,0.8)');
  });
  // bridge exit right, arch left
  poly(c, [[884, 448], [960, 410], [960, 470], [884, 492]], '#22404f');
  c.strokeStyle = '#c9a13c'; c.lineWidth = 4; c.beginPath(); c.moveTo(884, 420); c.lineTo(960, 384); c.stroke();
  lampPost(c, 906, 448, t);
  fireflies(c, t, 83, 8);
}

function sceneLighthouse(c, t, s) {
  sky(c, 97);
  // storm sea below, reef foam, distant sail
  water(c, 330, t, 101, '#173f52', '#081e2c');
  const r = rng(7);
  for (let i = 0; i < 22; i++) {
    const x = r() * W, y = 352 + r() * 90;
    c.strokeStyle = 'rgba(240,250,250,' + (0.25 + 0.3 * Math.abs(Math.sin(t * 1.8 + i))) + ')'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 12 + r() * 20, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
  }
  const sailBob = Math.sin(t * 1.6) * 3;
  poly(c, [[96, 366 + sailBob], [152, 366 + sailBob], [140, 382 + sailBob], [106, 382 + sailBob]], '#4a2c20');
  line(c, 124, 366 + sailBob, 124, 316 + sailBob, '#2c1a10', 4);
  poly(c, [[128, 320 + sailBob], [128, 362 + sailBob], [150, 362 + sailBob]], '#f4e3c1');
  glow(c, 124, 352 + sailBob, 26, 'rgba(255,210,130,0.9)', 0.65); circ(c, 124, 352 + sailBob, 4, '#ffe9a8');
  // rain streaks, light
  c.strokeStyle = 'rgba(190,225,235,0.28)'; c.lineWidth = 1.6;
  const rr2 = rng(19);
  for (let i = 0; i < 42; i++) {
    const x = (rr2() * W + t * 130) % W, y = (rr2() * 430 + t * 320) % 460;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 15); c.stroke();
  }
  // gallery platform + railing
  c.fillStyle = grad(c, 0, 448, 0, H, [[0, '#3d4f58'], [1, '#1c2a32']]); c.fillRect(0, 448, W, H - 448);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let x = 0; x < W; x += 84) { c.beginPath(); c.moveTo(x, 448); c.lineTo(x - 16, H); c.stroke(); }
  line(c, 0, 392, 360, 392, '#101e28', 6); line(c, 620, 392, W, 392, '#101e28', 6);
  for (let x = 18; x < 360; x += 44) line(c, x, 392, x, 448, '#101e28', 5);
  for (let x = 638; x < W; x += 44) line(c, x, 392, x, 448, '#101e28', 5);
  // lamp housing centre (hotspot 400..570, 120..360): curved stone drum
  c.fillStyle = grad(c, 432, 356, 548, 356, [[0, '#2c5064'], [0.65, '#22404f'], [1, '#142a38']]);
  c.beginPath();
  c.moveTo(436, 452); c.quadraticCurveTo(428, 402, 434, 362);
  c.quadraticCurveTo(490, 348, 546, 362);
  c.quadraticCurveTo(552, 402, 544, 452); c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(210,230,235,0.12)'; c.lineWidth = 2;
  [384, 410, 434].forEach(yy => { c.beginPath(); c.moveTo(428, yy); c.quadraticCurveTo(490, yy + 7, 552, yy); c.stroke(); });
  c.restore();
  c.fillStyle = '#2e5a6b';
  c.beginPath(); c.moveTo(428, 366); c.quadraticCurveTo(490, 348, 552, 366);
  c.quadraticCurveTo(490, 376, 428, 366); c.closePath(); c.fill();
  c.fillStyle = '#182f3e';
  c.beginPath(); c.moveTo(466, 452); c.lineTo(466, 404);
  c.quadraticCurveTo(490, 382, 514, 404); c.lineTo(514, 452); c.closePath(); c.fill();
  c.strokeStyle = '#0e2230'; c.lineWidth = 3.4; c.stroke();
  circ(c, 504, 424, 4, '#f2c445');
  [442, 538].forEach(x => [380, 410, 440].forEach(y => circ(c, x, y, 3, '#c9a13c')));
  vine(c, 540, 366, 76, 103);
  const lit = s.ending, hasLens = s.flags.lensInstalled;
  if (lit) {
    const sweep = s.endingChoice === 'flash' ? (Math.sin(t * 2.4) > 0.25 ? 1 : 0.12) : 1;
    c.save(); c.globalAlpha = 0.5 * sweep;
    const beam = grad(c, 490, 232, 60, 330, [[0, 'rgba(255,235,180,0.95)'], [1, 'rgba(255,235,180,0)']]);
    c.fillStyle = beam; poly(c, [[490, 214], [30, 300], [30, 392], [490, 252]], beam);
    const beam2 = grad(c, 490, 232, 940, 150, [[0, 'rgba(255,235,180,0.9)'], [1, 'rgba(255,235,180,0)']]);
    poly(c, [[490, 214], [950, 104], [950, 196], [490, 252]], beam2);
    c.restore();
    glow(c, 490, 233, 150, 'rgba(255,225,160,0.95)', 0.75 * sweep);
  }
  // glass chamber
  c.fillStyle = hasLens ? 'rgba(255,214,140,0.30)' : 'rgba(140,190,210,0.20)';
  rr(c, 428, 168, 124, 190, 10); c.fill();
  if (hasLens) {
    glow(c, 490, 262, 84, 'rgba(255,205,120,0.85)', lit ? 0.85 : 0.45);
    c.fillStyle = 'rgba(255,233,168,0.9)'; c.beginPath(); c.ellipse(490, 262, 34, 66, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(478, 240, 11, 34, -0.25, 0, 7); c.fill();
    c.strokeStyle = '#c9a13c'; c.lineWidth = 5; c.beginPath(); c.ellipse(490, 262, 38, 72, 0, 0, 7); c.stroke();
    if (lit) { circ(c, 490, 262, 17, '#fff6da'); }
  } else {
    c.strokeStyle = 'rgba(200,230,240,0.5)'; c.lineWidth = 3; c.setLineDash([8, 8]);
    c.beginPath(); c.ellipse(490, 262, 36, 68, 0, 0, 7); c.stroke(); c.setLineDash([]);
  }
  c.strokeStyle = '#101e28'; c.lineWidth = 8; rr(c, 428, 168, 124, 190, 10); c.stroke();
  line(c, 490, 168, 490, 358, '#101e28', 6);
  // domed copper roof with ribs, finial and weathervane
  c.fillStyle = grad(c, 408, 96, 408, 176, [[0, '#b55a44'], [0.6, '#8a3b2e'], [1, '#5e281e']]);
  c.beginPath();
  c.moveTo(402, 176);
  c.bezierCurveTo(414, 124, 448, 100, 490, 98);
  c.bezierCurveTo(532, 100, 566, 124, 578, 176);
  c.quadraticCurveTo(490, 162, 402, 176);
  c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(40,16,12,0.45)'; c.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(490 + i * 8, 100);
    c.quadraticCurveTo(490 + i * 24, 138, 490 + i * 27, 176); c.stroke();
  }
  c.fillStyle = 'rgba(255,200,150,0.18)';
  c.beginPath(); c.ellipse(452, 128, 42, 15, -0.55, 0, 7); c.fill();
  c.restore();
  line(c, 400, 176, 580, 176, '#c9a13c', 5);
  circ(c, 490, 92, 9, '#c9a13c'); line(c, 490, 100, 490, 78, '#101e28', 5);
  c.strokeStyle = '#c9a13c'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(472, 76); c.quadraticCurveTo(490, 66, 508, 74); c.stroke();
  poly(c, [[508, 74], [518, 70], [510, 80]], '#c9a13c');
  // match tin on crate, right
  c.fillStyle = '#8a6238'; rr(c, 652, 404, 96, 52, 4); c.fill(); c.strokeStyle = '#5a3f22'; c.lineWidth = 3; c.stroke();
  line(c, 652, 430, 748, 430, '#5a3f22', 3);
  if (!s.flags.matchesTaken) { glow(c, 700, 392, 42, 'rgba(255,210,130,0.8)', 0.5); drawItemIcon(c, 'matches', 700, 388, 56); }
  // coiled rope, oil drum, gull
  c.strokeStyle = '#c9a86a'; c.lineWidth = 6;
  [26, 18, 10].forEach(rad => { c.beginPath(); c.ellipse(806, 452, rad, rad * 0.42, 0, 0, 7); c.stroke(); });
  const gx = 128 + Math.sin(t * 0.8) * 16, gy = 150 + Math.cos(t * 1.1) * 9, flap = Math.sin(t * 9) * 9;
  c.strokeStyle = '#e8eef2'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(gx - 24, gy - flap); c.quadraticCurveTo(gx - 8, gy + 3, gx, gy); c.quadraticCurveTo(gx + 10, gy + 3, gx + 26, gy - flap); c.stroke();
  circ(c, gx, gy, 5, '#e8eef2');
  lampPost(c, 872, 452, t + 4);
  fireflies(c, t, 113, 6);
}

export function drawScene(c, scene, t, s) {
  frameTime = t;
  if (scene === 'pier') scenePier(c, t, s);
  else if (scene === 'workshop') sceneWorkshop(c, t, s);
  else if (scene === 'market') sceneMarket(c, t, s);
  else if (scene === 'observatory') sceneObservatory(c, t, s);
  else sceneLighthouse(c, t, s);
  // soft vignette for a painted feel
  const v = c.createRadialGradient(480, 258, 330, 480, 270, 640);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,12,20,0.30)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}

// Pulsing diamond marker so usable things read as usable at a glance.
export function drawMarker(c, x, y, t, active) {
  const bob = Math.sin(t * 3 + x * 0.05) * 3;
  glow(c, x, y + bob, active ? 26 : 16, 'rgba(255,205,110,0.9)', active ? 0.75 : 0.4);
  c.save(); c.translate(x, y + bob); c.rotate(Math.PI / 4);
  c.fillStyle = active ? '#ffe9a8' : '#f2c445';
  const s = active ? 7 : 5.5; c.fillRect(-s / 2, -s / 2, s, s);
  c.strokeStyle = 'rgba(90,58,16,0.8)'; c.lineWidth = 1.4; c.strokeRect(-s / 2, -s / 2, s, s);
  c.restore();
}

// ---------------- item icons (drawn, centred at x,y, size px) ----------------
export function drawItemIcon(c, id, x, y, size) {
  const u = size / 56;
  c.save(); c.translate(x, y); c.scale(u, u);
  switch (id) {
    case 'notebook':
      c.fillStyle = '#7a3b4a'; rr(c, -16, -21, 32, 42, 4); c.fill();
      c.fillStyle = '#f4e3c1'; rr(c, -11, -16, 22, 32, 2); c.fill();
      c.strokeStyle = 'rgba(90,60,40,0.8)'; c.lineWidth = 2;
      [-8, -1, 6].forEach(dy => { c.beginPath(); c.moveTo(-7, dy); c.lineTo(7, dy); c.stroke(); });
      circ(c, 0, -12, 3.4, '#b5452f'); break;
    case 'sardines':
      c.fillStyle = '#d8dde2'; rr(c, -21, -12, 42, 24, 8); c.fill();
      c.strokeStyle = '#8a97a3'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#b5452f'; c.fillRect(-21, -3, 42, 7);
      c.fillStyle = '#5a7a8c'; c.beginPath(); c.ellipse(0, -12, 15, 5, 0, 0, 7); c.fill();
      circ(c, 14, -13, 3, '#f2c445'); break;
    case 'brassKey':
      c.strokeStyle = '#e0b85a'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.arc(-12, -8, 10, 0, 7); c.stroke();
      line(c, -5, -1, 18, 17, '#e0b85a', 6);
      line(c, 11, 10, 18, 5, '#e0b85a', 5); line(c, 17, 16, 24, 11, '#e0b85a', 5);
      circ(c, -12, -8, 3.4, '#8a6a2a'); break;
    case 'oilCan':
      c.fillStyle = '#3fa7a0'; c.beginPath(); c.moveTo(-14, 20); c.lineTo(-11, -6); c.lineTo(9, -6); c.lineTo(13, 20); c.closePath(); c.fill();
      line(c, 4, -6, 20, -24, '#2e7f7a', 6); circ(c, 21, -25, 4, '#f2c445');
      c.strokeStyle = '#2e7f7a'; c.lineWidth = 5; c.beginPath(); c.arc(-15, 4, 9, Math.PI * 0.5, Math.PI * 1.6); c.stroke();
      c.fillStyle = '#f4e3c1'; rr(c, -8, 2, 16, 12, 2); c.fill(); circ(c, 0, 8, 3.6, '#e8873a'); break;
    case 'rag':
      c.fillStyle = '#e8e0cc'; c.beginPath(); c.moveTo(-18, -16); c.quadraticCurveTo(0, -24, 18, -14);
      c.quadraticCurveTo(22, 8, 12, 20); c.quadraticCurveTo(0, 12, -12, 20); c.quadraticCurveTo(-22, 4, -18, -16); c.fill();
      c.strokeStyle = 'rgba(140,120,90,0.7)'; c.lineWidth = 2.4; c.stroke();
      line(c, -8, -14, -6, 12, 'rgba(140,120,90,0.55)', 2.2); line(c, 8, -14, 7, 12, 'rgba(140,120,90,0.55)', 2.2); break;
    case 'oiledRag':
      c.fillStyle = '#cbb98f'; c.beginPath(); c.moveTo(-18, -16); c.quadraticCurveTo(0, -24, 18, -14);
      c.quadraticCurveTo(22, 8, 12, 20); c.quadraticCurveTo(0, 12, -12, 20); c.quadraticCurveTo(-22, 4, -18, -16); c.fill();
      c.strokeStyle = 'rgba(110,85,45,0.8)'; c.lineWidth = 2.4; c.stroke();
      circ(c, -5, 2, 7, 'rgba(180,130,50,0.65)'); circ(c, 9, -6, 5, 'rgba(180,130,50,0.55)');
      circ(c, 14, 14, 3.4, '#e0a83a'); break;
    case 'screwdriver':
      c.save(); c.rotate(0.7);
      c.fillStyle = '#b5452f'; rr(c, -7, -24, 14, 26, 6); c.fill();
      c.fillStyle = '#8a97a3'; c.fillRect(-3, 2, 6, 20);
      poly(c, [[-4, 22], [4, 22], [1.6, 28], [-1.6, 28]], '#6b7a86'); c.restore(); break;
    case 'brassGear': {
      c.fillStyle = '#c9a13c';
      for (let k = 0; k < 9; k++) { c.save(); c.rotate(k * Math.PI * 2 / 9); c.fillRect(-4.5, -26, 9, 11); c.restore(); }
      circ(c, 0, 0, 19, '#e0b85a'); circ(c, 0, 0, 8.5, '#5a4632');
      c.strokeStyle = 'rgba(120,85,25,0.7)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.stroke(); break; }
    case 'greatLens':
      glow(c, 0, 0, 30, 'rgba(190,230,255,0.9)', 0.55);
      c.fillStyle = 'rgba(205,238,250,0.95)'; c.beginPath(); c.ellipse(0, 0, 15, 25, 0, 0, 7); c.fill();
      c.strokeStyle = '#c9a13c'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 17, 27, 0, 0, 7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-5, -9, 4.5, 13, -0.3, 0, 7); c.fill(); break;
    case 'matches':
      c.fillStyle = '#8a3b2e'; rr(c, -20, -13, 40, 27, 4); c.fill();
      c.fillStyle = '#f4e3c1'; rr(c, -15, -8, 30, 17, 2); c.fill();
      line(c, -8, 6, 4, -6, '#c9a86a', 3.4); circ(c, 5, -7, 3.6, '#e86a3a');
      c.fillStyle = '#b5452f'; c.font = 'bold 9px Georgia, serif'; c.textAlign = 'center'; c.fillText('STORM', 0, 12); break;
    default:
      circ(c, 0, 0, 14, '#f2c445');
  }
  c.restore();
}
