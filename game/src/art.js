// Hand-painted canvas art: five dusk scenes, characters and item icons.
// Palette: deep teal night, amber lamplight, coral accents, Pippa's yellow coat.

export const W = 960, H = 540;
const INK = '#12222e';

function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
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
}
function litWindow(c, x, y, w, h, warm) {
  glow(c, x + w / 2, y + h / 2, w * 1.5, 'rgba(255,180,80,0.55)', 0.35);
  c.fillStyle = warm || '#ffca7a'; rr(c, x, y, w, h, 3); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  line(c, x + w / 2, y, x + w / 2, y + h, INK, 2.5); line(c, x, y + h / 2, x + w, y + h / 2, INK, 2.5);
}
function house(c, x, y, w, h, wall, roof) {
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  poly(c, [[x - 12, y + 4], [x + w / 2, y - h * 0.42], [x + w + 12, y + 4]], roof);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x + w - 14, y, 14, h);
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
export function drawPippa(c, x, feetY, t, facing, walking) {
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2) * 1.6;
  const y = feetY - bob;
  c.save(); c.translate(x, y); c.scale(facing, 1);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, bob + 3, 30, 7, 0, 0, 7); c.fill();
  const swing = walking ? Math.sin(t * 11) * 15 : 0;
  // legs + boots
  line(c, -4, -42, -6 + swing, -6, '#274b5c', 11); line(c, 6, -42, 8 - swing, -6, '#1d3d4c', 11);
  c.fillStyle = '#b5452f';
  rr(c, -15 + swing, -11, 21, 10, 4); c.fill(); rr(c, -1 - swing, -11, 21, 10, 4); c.fill();
  // yellow raincoat
  const coat = grad(c, 0, -104, 0, -34, [[0, '#f6c445'], [1, '#e09a2b']]);
  c.fillStyle = coat; c.beginPath();
  c.moveTo(-17, -102); c.quadraticCurveTo(-24, -62, -21, -36); c.quadraticCurveTo(0, -29, 22, -36);
  c.quadraticCurveTo(24, -64, 16, -102); c.quadraticCurveTo(0, -110, -17, -102); c.fill();
  c.strokeStyle = 'rgba(120,70,10,0.55)'; c.lineWidth = 2.5; c.stroke();
  line(c, 2, -100, 2, -38, 'rgba(120,70,10,0.6)', 2.5);
  circ(c, 8, -88, 3, '#7a4a12'); circ(c, 8, -72, 3, '#7a4a12'); circ(c, 8, -56, 3, '#7a4a12');
  c.fillStyle = '#d98a24'; rr(c, -19, -52, 14, 11, 3); c.fill(); // pocket
  // satchel
  line(c, -14, -100, 16, -58, '#6b4630', 5);
  c.fillStyle = '#8a5a38'; rr(c, 8, -62, 24, 20, 4); c.fill(); c.fillStyle = '#6b4630'; rr(c, 8, -62, 24, 8, 4); c.fill();
  // arms
  const armSwing = walking ? Math.sin(t * 11) * 10 : Math.sin(t * 2) * 2;
  line(c, 14, -96, 24 + armSwing * 0.5, -58, '#e8a832', 11);
  circ(c, 25 + armSwing * 0.5, -55, 6, '#f2c49b');
  line(c, -15, -96, -23 - armSwing * 0.5, -60, '#d9962a', 11);
  circ(c, -24 - armSwing * 0.5, -57, 6, '#f2c49b');
  // teal scarf, fluttering
  const fl = Math.sin(t * 3.4) * 4;
  poly(c, [[-13, -104], [-30 - fl, -92 + fl], [-16, -82]], '#2e8f8a');
  c.fillStyle = '#35a39c'; rr(c, -14, -110, 30, 13, 6); c.fill();
  // head, hair bun, face
  circ(c, 1, -124, 19, '#f2c49b');
  c.fillStyle = '#5a3620'; c.beginPath(); c.arc(-2, -130, 19, Math.PI * 0.85, Math.PI * 2.05); c.fill();
  circ(c, -16, -142, 9, '#5a3620'); circ(c, -16, -142, 4, '#e86a5a'); // bun + ribbon
  c.fillStyle = '#5a3620'; c.beginPath(); c.ellipse(-13, -116, 7, 13, 0.25, 0, 7); c.fill(); // side hair
  circ(c, 10, -124, 2.6, INK);
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(11, -115, 5, 0.25, 1.7); c.stroke();
  circ(c, 15, -117, 4.5, 'rgba(240,130,110,0.55)');
  c.restore();
}

function drawMara(c, x, feetY, t) {
  c.save(); c.translate(x, feetY);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, 3, 30, 7, 0, 0, 7); c.fill();
  poly(c, [[-20, 0], [-14, -78], [16, -78], [24, 0]], '#33566b'); // long coat skirt
  c.fillStyle = '#3f6b84'; rr(c, -17, -112, 36, 42, 10); c.fill();
  c.fillStyle = '#e8e0cc'; poly(c, [[-8, -112], [10, -112], [1, -88]], '#e8e0cc'); // shirt
  line(c, -14, -104, -30, -66 + Math.sin(t * 1.8) * 3, '#3f6b84', 11); circ(c, -31, -63 + Math.sin(t * 1.8) * 3, 6, '#c98d64');
  line(c, 16, -104, 30, -74, '#33566b', 11); circ(c, 31, -71, 6, '#c98d64');
  // net over arm
  c.strokeStyle = 'rgba(230,220,190,0.6)'; c.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { line(c, 22 + i * 5, -72, 16 + i * 7, -30, 'rgba(230,220,190,0.55)', 1.3); line(c, 14, -66 + i * 9, 48, -60 + i * 8, 'rgba(230,220,190,0.45)', 1.2); }
  circ(c, 0, -128, 18, '#c98d64');
  c.fillStyle = '#d8d3c8'; c.beginPath(); c.arc(-2, -134, 18, Math.PI * 0.8, Math.PI * 2.1); c.fill();
  circ(c, -15, -146, 8, '#d8d3c8');
  poly(c, [[-24, -140], [24, -140], [14, -152], [-14, -152]], '#274b5c'); // sou'wester
  circ(c, -7, -127, 2.4, INK); circ(c, 8, -127, 2.4, INK);
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, -118, 6, 0.3, 2.6); c.stroke();
  c.restore();
}

function drawTam(c, x, feetY, t) {
  c.save(); c.translate(x, feetY);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, 3, 32, 7, 0, 0, 7); c.fill();
  line(c, -8, -46, -10, -4, '#4a3a5c', 13); line(c, 10, -46, 13, -4, '#3d2f4d', 13);
  c.fillStyle = '#2c2118'; rr(c, -20, -9, 22, 9, 4); c.fill(); rr(c, 3, -9, 22, 9, 4); c.fill();
  c.fillStyle = '#7a4a7e'; c.beginPath(); c.ellipse(0, -78, 27, 38, 0, 0, 7); c.fill(); // round jumper
  c.fillStyle = '#e8e0cc'; rr(c, -16, -96, 32, 52, 6); c.fill(); // apron
  line(c, -16, -84, 16, -84, '#c9b896', 3);
  const wave = Math.sin(t * 2.6) * 6;
  line(c, 22, -100, 40, -122 + wave, '#7a4a7e', 12); circ(c, 41, -124 + wave, 6.5, '#8a5a3c');
  line(c, -22, -100, -34, -64, '#6b3f70', 12); circ(c, -35, -61, 6.5, '#8a5a3c');
  circ(c, 0, -130, 19, '#8a5a3c');
  c.fillStyle = '#241a20'; c.beginPath(); c.arc(0, -138, 19, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  circ(c, 0, -152, 7, '#241a20');
  c.fillStyle = '#241a20'; c.beginPath(); c.ellipse(0, -114, 11, 8, 0, 0, Math.PI); c.fill(); // beard
  circ(c, -7, -130, 2.5, INK); circ(c, 8, -130, 2.5, INK);
  c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -120, 7, 0.35, 2.7); c.stroke();
  c.restore();
}

function drawCat(c, x, y, t, fed) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, 4, 34, 7, 0, 0, 7); c.fill();
  const tail = Math.sin(t * 2.4) * 9;
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
  c.moveTo(26, -8); c.quadraticCurveTo(52, -16, 48 + tail, -44); c.stroke();
  c.fillStyle = '#454b58'; c.beginPath(); c.ellipse(0, -18, 34, 20, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,24,32,0.7)'; c.lineWidth = 4;
  [-16, -4, 8].forEach(dx => { c.beginPath(); c.moveTo(dx, -36); c.lineTo(dx + 3, -20); c.stroke(); });
  circ(c, -30, -30, 17, '#4d5462');
  poly(c, [[-44, -42], [-40, -58], [-30, -46]], '#4d5462');
  poly(c, [[-24, -46], [-16, -58], [-13, -42]], '#4d5462');
  poly(c, [[-41, -45], [-39, -53], [-33, -46]], '#e89a9a');
  if (fed) { // content closed eyes
    c.strokeStyle = INK; c.lineWidth = 2.4;
    c.beginPath(); c.arc(-37, -31, 4, 0.2, 2.6); c.stroke();
    c.beginPath(); c.arc(-23, -31, 4, 0.2, 2.6); c.stroke();
  } else { circ(c, -37, -31, 3, '#f2c445'); circ(c, -23, -31, 3, '#f2c445'); circ(c, -37, -31, 1.4, INK); circ(c, -23, -31, 1.4, INK); }
  circ(c, -30, -24, 2.4, '#e89a9a');
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.4;
  line(c, -44, -24, -58, -27, 'rgba(255,255,255,0.7)', 1.4); line(c, -44, -21, -57, -18, 'rgba(255,255,255,0.7)', 1.4);
  c.fillStyle = '#454b58'; rr(c, -26, -8, 13, 8, 4); c.fill(); rr(c, 8, -8, 13, 8, 4); c.fill();
  c.restore();
}

// ---------------- scenes ----------------
function scenePier(c, t, s) {
  sky(c, 11);
  // distant headland + dark lighthouse
  poly(c, [[640, 330], [780, 262], [960, 300], [960, 360], [640, 360]], '#14303f');
  c.fillStyle = '#1d4256'; c.fillRect(868, 168, 30, 104);
  c.fillStyle = '#e8e0cc'; c.fillRect(868, 196, 30, 16); c.fillRect(868, 232, 30, 16);
  poly(c, [[862, 170], [904, 170], [883, 146]], '#0e2230');
  circ(c, 883, 160, 7, s.flags.lensInstalled ? '#ffe9a8' : '#33475a');
  if (s.flags.lensInstalled || s.ending) glow(c, 883, 160, 70, 'rgba(255,220,140,0.9)', 0.7);
  water(c, 344, t, 21);
  // harbour houses, left
  house(c, 18, 252, 128, 196, '#2a4a5e', '#17303f'); litWindow(c, 44, 292, 30, 42); litWindow(c, 92, 292, 30, 42, '#ffb066'); litWindow(c, 64, 362, 34, 46);
  house(c, 140, 286, 110, 162, '#37586b', '#1d3a4a'); litWindow(c, 168, 322, 28, 38); litWindow(c, 204, 380, 26, 34, '#ffb066');
  // clockmaker workshop building, centre
  c.fillStyle = '#4a3f56'; c.fillRect(392, 196, 216, 254);
  poly(c, [[378, 200], [500, 118], [622, 200]], '#2c2438');
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(574, 196, 34, 254);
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
  const bob = Math.sin(t * 1.3) * 4;
  poly(c, [[712, 404 + bob], [846, 404 + bob], [822, 436 + bob], [734, 436 + bob]], '#7a3b2e');
  line(c, 778, 404 + bob, 778, 322 + bob, '#4a3020', 5);
  poly(c, [[782, 330 + bob], [782, 398 + bob], [826, 398 + bob]], 'rgba(244,227,193,0.92)');
  poly(c, [[774, 340 + bob], [774, 398 + bob], [740, 398 + bob]], 'rgba(232,106,90,0.9)');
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
  c.fillStyle = '#22404f'; c.fillRect(806, 252, 154, 150);
  c.fillStyle = '#2e5a6b'; c.beginPath(); c.arc(883, 254, 74, Math.PI, 0); c.fill();
  c.fillStyle = '#0d2233'; c.fillRect(872, 178, 22, 80);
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
  // Tam's stall: striped awning, crates, soup pot, lanterns
  c.fillStyle = '#5a3f2a'; c.fillRect(66, 300, 14, 158); c.fillRect(282, 300, 14, 158);
  for (let i = 0; i < 7; i++) poly(c, [[52 + i * 38, 300], [90 + i * 38, 300], [104 + i * 38, 238], [72 + i * 38, 238]], i % 2 ? '#f4e3c1' : '#c9503f');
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
  // grand telescope, right
  c.save(); c.translate(742, 330); c.rotate(-0.62);
  const tube = grad(c, 0, -26, 0, 26, [[0, '#c9a13c'], [0.5, '#e8c86a'], [1, '#8a6a2a']]);
  c.fillStyle = tube; rr(c, -30, -25, 218, 50, 22); c.fill();
  c.fillStyle = '#6b4a1a'; rr(c, 150, -29, 26, 58, 8); c.fill(); rr(c, 52, -29, 16, 58, 6); c.fill();
  circ(c, 188, 0, 17, '#8fc3d8'); c.strokeStyle = '#6b4a1a'; c.lineWidth = 5; c.beginPath(); c.arc(188, 0, 17, 0, 7); c.stroke(); circ(c, 182, -6, 6, 'rgba(255,255,255,0.85)');
  c.fillStyle = '#4a3420'; rr(c, -52, -11, 26, 22, 6); c.fill();
  c.restore();
  line(c, 742, 344, 706, 458, '#3d2c20', 11); line(c, 742, 344, 786, 458, '#3d2c20', 11); line(c, 742, 344, 744, 458, '#2c1f14', 9);
  circ(c, 742, 340, 14, '#5a4232');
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
  // lamp housing centre (hotspot 400..570, 120..360)
  c.fillStyle = '#22404f'; rr(c, 432, 356, 116, 96, 6); c.fill();
  c.fillStyle = '#2e5a6b'; c.fillRect(432, 356, 116, 16);
  c.fillStyle = '#182f3e'; rr(c, 466, 388, 48, 64, 20); c.fill(); circ(c, 504, 424, 4, '#f2c445');
  [442, 538].forEach(x => [380, 410, 440].forEach(y => circ(c, x, y, 3, '#c9a13c')));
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
  poly(c, [[408, 172], [572, 172], [522, 104], [458, 104]], '#8a3b2e');
  circ(c, 490, 96, 10, '#c9a13c'); line(c, 490, 104, 490, 86, '#101e28', 5);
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
  if (scene === 'pier') scenePier(c, t, s);
  else if (scene === 'workshop') sceneWorkshop(c, t, s);
  else if (scene === 'market') sceneMarket(c, t, s);
  else if (scene === 'observatory') sceneObservatory(c, t, s);
  else sceneLighthouse(c, t, s);
  // soft vignette for a painted feel
  const v = c.createRadialGradient(480, 258, 330, 480, 270, 640);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,12,20,0.42)');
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
