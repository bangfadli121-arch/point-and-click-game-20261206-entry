// The painted study: every pixel is drawn procedurally on canvas.
// No images, no external assets — warm wood, brass and moonlight only.
import { mulberry32 } from './random.js';
import { HOTSPOTS } from './state.js';

const W = 1280;
const H = 720;

export function buildLayout(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 42; i++) {
    stars.push({
      x: 772 + rng() * 176,
      y: 122 + rng() * 186,
      r: 0.8 + rng() * 1.6,
      tw: rng() * Math.PI * 2,
    });
  }
  const shelfColors = ['#8a2f2f', '#2f5d3a', '#2f4a6b', '#7a5a28', '#5d3a6b', '#a85a2a', '#3a6b5d', '#94442e'];
  const shelves = [];
  for (let s = 0; s < 4; s++) {
    const books = [];
    let x = 1032;
    while (x < 1224) {
      const bw = 12 + rng() * 14;
      books.push({
        x,
        w: bw,
        h: 52 + rng() * 26,
        color: shelfColors[Math.floor(rng() * shelfColors.length)],
        lean: rng() < 0.12 ? (rng() - 0.5) * 0.24 : 0,
      });
      x += bw + 2;
    }
    shelves.push(books);
  }
  const motes = [];
  for (let i = 0; i < 26; i++) {
    motes.push({ x: 60 + rng() * 1160, y: 80 + rng() * 500, r: 1 + rng() * 2.2, p: rng() * Math.PI * 2 });
  }
  const deskGears = [];
  for (let i = 0; i < 4; i++) {
    deskGears.push({ x: 96 + rng() * 200, y: 440 + rng() * 12, r: 7 + rng() * 5, rot: rng() * Math.PI });
  }
  return { stars, shelves, motes, deskGears };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gearPath(ctx, x, y, r, teeth) {
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
    ctx.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
    ctx.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
    ctx.lineTo(x + Math.cos(a1) * (r * 1.28), y + Math.sin(a1) * (r * 1.28));
    ctx.lineTo(x + Math.cos(a2) * (r * 1.28), y + Math.sin(a2) * (r * 1.28));
    ctx.lineTo(x + Math.cos(a3) * r, y + Math.sin(a3) * r);
  }
  ctx.closePath();
}

export function drawGear(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot || 0);
  gearPath(ctx, 0, 0, r, 8);
  ctx.fillStyle = '#c9a227';
  ctx.fill();
  ctx.strokeStyle = '#7a5a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a1a';
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size, t) {
  const s = size * (0.75 + 0.25 * Math.sin(t * 3 + x));
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffe27a';
  ctx.shadowColor = '#ffd94d';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 56, 0, 430);
  wall.addColorStop(0, '#e3c491');
  wall.addColorStop(1, '#c9a86f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, W, 374);
  // wainscot rail
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(0, 424, W, 8);
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(0, 430, W, 4);
  // floor planks
  const floor = ctx.createLinearGradient(0, 434, 0, H);
  floor.addColorStop(0, '#7a5230');
  floor.addColorStop(1, '#5d3c1e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 434, W, H - 434);
  ctx.strokeStyle = 'rgba(40,22,8,0.55)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 118) {
    ctx.beginPath();
    ctx.moveTo(x, 434);
    ctx.lineTo(x - 26, H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(W, 520);
  ctx.stroke();
  // rug
  ctx.fillStyle = '#7a2a2a';
  roundRect(ctx, 470, 540, 340, 150, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  roundRect(ctx, 484, 552, 312, 126, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,39,0.6)';
  ctx.lineWidth = 2;
  roundRect(ctx, 500, 566, 280, 98, 8);
  ctx.stroke();
}

function drawWindow(ctx, layout, state, t) {
  // curtains
  ctx.fillStyle = '#6b1f1f';
  ctx.beginPath();
  ctx.moveTo(742, 100);
  ctx.lineTo(792, 100);
  ctx.lineTo(786, 340);
  ctx.lineTo(748, 340);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(978, 100);
  ctx.lineTo(928, 100);
  ctx.lineTo(934, 340);
  ctx.lineTo(972, 340);
  ctx.closePath();
  ctx.fill();
  // frame
  ctx.fillStyle = '#4a2f14';
  ctx.fillRect(756, 106, 208, 220);
  // night sky
  const sky = ctx.createLinearGradient(0, 118, 0, 314);
  sky.addColorStop(0, '#0d1b3a');
  sky.addColorStop(1, '#274b7a');
  ctx.fillStyle = sky;
  ctx.fillRect(768, 118, 184, 196);
  // stars
  for (const s of layout.stars) {
    const a = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.8 + s.tw));
    ctx.fillStyle = 'rgba(255,255,220,' + a.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(898, 168, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,160,120,0.5)';
  ctx.beginPath();
  ctx.arc(890, 160, 6, 0, Math.PI * 2);
  ctx.arc(906, 176, 4, 0, Math.PI * 2);
  ctx.fill();
  // moonbeam on the sill when the last gear waits there
  if (!state.flags.gear3Found) {
    const beam = ctx.createLinearGradient(860, 170, 940, 320);
    beam.addColorStop(0, 'rgba(255,240,180,0.28)');
    beam.addColorStop(1, 'rgba(255,240,180,0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(884, 176);
    ctx.lineTo(916, 176);
    ctx.lineTo(952, 318);
    ctx.lineTo(872, 318);
    ctx.closePath();
    ctx.fill();
    drawGear(ctx, 928, 306, 11, 0.4);
    drawSparkle(ctx, 928, 292, 7, t);
  }
  // mullions
  ctx.fillStyle = '#4a2f14';
  ctx.fillRect(854, 118, 8, 196);
  ctx.fillRect(768, 210, 184, 8);
  // sill
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(750, 322, 220, 14);
}

function drawPainting(ctx, state, t) {
  if (!state.flags.paintingOpen) {
    ctx.fillStyle = '#8a6a1a';
    ctx.fillRect(76, 106, 208, 168);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(82, 112, 196, 156);
    // landscape inside
    const sky = ctx.createLinearGradient(0, 118, 0, 262);
    sky.addColorStop(0, '#f6d878');
    sky.addColorStop(1, '#e8a85a');
    ctx.fillStyle = sky;
    ctx.fillRect(88, 118, 184, 144);
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(232, 148, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d7a3a';
    ctx.beginPath();
    ctx.moveTo(88, 262);
    ctx.quadraticCurveTo(160, 190, 272, 262);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a5d2a';
    ctx.beginPath();
    ctx.moveTo(88, 262);
    ctx.quadraticCurveTo(200, 214, 272, 262);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b3f1a';
    ctx.fillRect(168, 226, 26, 36);
    ctx.fillStyle = '#8a2f2f';
    ctx.beginPath();
    ctx.moveTo(164, 228);
    ctx.lineTo(181, 210);
    ctx.lineTo(198, 228);
    ctx.closePath();
    ctx.fill();
    drawSparkle(ctx, 268, 122, 7, t);
  } else {
    // dark cavity where the key was hidden
    ctx.fillStyle = '#1d1208';
    ctx.fillRect(92, 122, 172, 140);
    ctx.strokeStyle = '#5d3c1e';
    ctx.lineWidth = 4;
    ctx.strokeRect(92, 122, 172, 140);
    // painting swung open to the left
    ctx.save();
    ctx.translate(88, 190);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-96, -72, 192, 144);
    ctx.fillStyle = '#e8a85a';
    ctx.fillRect(-90, -66, 180, 132);
    ctx.fillStyle = '#5d7a3a';
    ctx.beginPath();
    ctx.moveTo(-90, 66);
    ctx.quadraticCurveTo(0, 0, 90, 66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // note left in the cavity, drawn last so it stays readable
    ctx.fillStyle = '#c9a227';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('the key was here', 138, 254);
  }
}

function drawBookshelf(ctx, layout, state, t) {
  ctx.fillStyle = '#4a2f14';
  ctx.fillRect(1016, 106, 228, 468);
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(1024, 114, 212, 452);
  const shelfYs = [196, 296, 396, 496];
  layout.shelves.forEach((books, si) => {
    const topY = shelfYs[si] - 78;
    for (const b of books) {
      // the second gear hides on shelf 2 (index 1): leave a gap once taken
      if (si === 1 && state.flags.gear2Found && b.x > 1090 && b.x < 1140) continue;
      ctx.save();
      ctx.translate(b.x + b.w / 2, topY + 78);
      ctx.rotate(b.lean);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h, b.w, b.h);
      ctx.fillStyle = 'rgba(244,234,208,0.85)';
      ctx.fillRect(-b.w / 2 + 2, -b.h + 10, b.w - 4, 3);
      ctx.restore();
    }
    if (si === 1 && !state.flags.gear2Found) {
      drawGear(ctx, 1116, topY + 62, 12, 0.3);
      drawSparkle(ctx, 1116, topY + 44, 7, t);
    }
    ctx.fillStyle = '#4a2f14';
    ctx.fillRect(1024, shelfYs[si], 212, 10);
  });
  ctx.fillStyle = '#4a2f14';
  ctx.fillRect(1024, 556, 212, 10);
}

function drawClock(ctx, state, t) {
  // case
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, 478, 118, 144, 482, 10);
  ctx.fill();
  ctx.fillStyle = '#5d3c1e';
  roundRect(ctx, 486, 126, 128, 466, 8);
  ctx.fill();
  // arched top
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.arc(550, 132, 56, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(550, 132, 14, 0, Math.PI * 2);
  ctx.fill();
  // face
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(550, 232, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a1a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#2c1a0c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, 550 + Math.cos(a) * 46, 232 + Math.sin(a) * 46);
  });
  // hands: 11:47 at rest; spinning when won
  let hourA;
  let minA;
  if (state.won) {
    const spin = t * 2.4;
    hourA = spin * 0.4;
    minA = spin;
  } else {
    hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  }
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(550, 232);
  ctx.lineTo(550 + Math.cos(hourA) * 30, 232 + Math.sin(hourA) * 30);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(550, 232);
  ctx.lineTo(550 + Math.cos(minA) * 46, 232 + Math.sin(minA) * 46);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(550, 232, 5, 0, Math.PI * 2);
  ctx.fill();
  // pendulum window
  ctx.fillStyle = '#241407';
  roundRect(ctx, 516, 316, 68, 200, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a1a';
  ctx.lineWidth = 2;
  roundRect(ctx, 516, 316, 68, 200, 8);
  ctx.stroke();
  const swing = state.won ? Math.sin(t * 5) * 0.5 : Math.sin(t * 1.6) * 0.22;
  ctx.save();
  ctx.translate(550, 326);
  ctx.rotate(swing);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 150);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(0, 158, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  // fitted gears indicator on the case
  for (let i = 0; i < 3; i++) {
    const gx = 514 + i * 36;
    const gy = 548;
    if (i < state.gearsFound) drawGear(ctx, gx, gy, 11, t * 0.4 + i);
    else {
      ctx.strokeStyle = 'rgba(201,162,39,0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(gx, gy, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawDesk(ctx, layout, state, t) {
  // desk top and body
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(56, 452, 388, 16);
  ctx.fillStyle = '#4a2f14';
  ctx.fillRect(64, 468, 372, 132);
  ctx.fillStyle = '#5d3c1e';
  ctx.fillRect(64, 468, 372, 10);
  // legs
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(72, 600, 18, 24);
  ctx.fillRect(410, 600, 18, 24);
  // drawer
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(128, 478, 172, 78);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(128, 470, 172, 10);
    ctx.fillStyle = '#5d3c1e';
    ctx.fillRect(128, 470, 172, 78);
    ctx.strokeStyle = '#8a6a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(128, 470, 172, 78);
    ctx.fillStyle = '#8a6a3a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('empty now', 168, 514);
  } else {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(128, 478, 172, 78);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.strokeRect(128, 478, 172, 78);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(214, 517, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1a0c';
    ctx.beginPath();
    ctx.arc(214, 517, 3, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.paintingOpen) drawSparkle(ctx, 300, 486, 6, t);
    else drawSparkle(ctx, 214, 486, 7, t);
  }
  // papers, inkwell, quill
  ctx.save();
  ctx.translate(330, 446);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(0, 0, 66, 40);
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(6, 10 + i * 9);
    ctx.lineTo(58, 10 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.arc(268, 448, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4a6b';
  ctx.beginPath();
  ctx.arc(268, 444, 6, 0, Math.PI * 2);
  ctx.fill();
  // candle with flickering flame
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(96, 420, 12, 34);
  const fl = 1 + 0.18 * Math.sin(t * 9) + 0.1 * Math.sin(t * 23);
  ctx.fillStyle = '#ff9a2a';
  ctx.beginPath();
  ctx.ellipse(102, 408, 6 * fl, 11 * fl, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.ellipse(102, 410, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // scattered spare gears on the desk
  for (const g of layout.deskGears) drawGear(ctx, g.x, g.y, g.r, g.rot);
}

function drawCat(ctx, state, t) {
  const tailSway = Math.sin(t * 1.4) * 8;
  ctx.save();
  // tail
  ctx.strokeStyle = '#d88a2a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(424, 452);
  ctx.quadraticCurveTo(452, 430 + tailSway * 0.4, 446, 396 + tailSway);
  ctx.stroke();
  // body
  ctx.fillStyle = '#e89a35';
  ctx.beginPath();
  ctx.ellipse(388, 434, 40, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#b06a12';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(366 + i * 14, 408);
    ctx.lineTo(362 + i * 14, 428);
    ctx.stroke();
  }
  // head
  ctx.fillStyle = '#e89a35';
  ctx.beginPath();
  ctx.arc(388, 390, 26, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.fillStyle = '#e89a35';
  ctx.beginPath();
  ctx.moveTo(368, 374);
  ctx.lineTo(364, 352);
  ctx.lineTo(382, 366);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(408, 374);
  ctx.lineTo(412, 352);
  ctx.lineTo(394, 366);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4c0c0';
  ctx.beginPath();
  ctx.moveTo(370, 370);
  ctx.lineTo(368, 358);
  ctx.lineTo(378, 366);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(406, 370);
  ctx.lineTo(408, 358);
  ctx.lineTo(398, 366);
  ctx.closePath();
  ctx.fill();
  // eyes
  const blink = Math.sin(t * 0.7) > 0.985 ? 0.2 : 1;
  ctx.fillStyle = '#1d3a1d';
  ctx.beginPath();
  ctx.ellipse(379, 388, 4, 5 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(397, 388, 4, 5 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  // nose + whiskers
  ctx.fillStyle = '#c05a6b';
  ctx.beginPath();
  ctx.moveTo(384, 398);
  ctx.lineTo(392, 398);
  ctx.lineTo(388, 403);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,10,0.7)';
  ctx.lineWidth = 1;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(388 + s * 12, 398);
    ctx.lineTo(388 + s * 30, 394);
    ctx.moveTo(388 + s * 12, 402);
    ctx.lineTo(388 + s * 30, 406);
    ctx.stroke();
  }
  ctx.restore();
  drawSparkle(ctx, 440, 380, 6, t + 2);
}

function drawHotspotHints(ctx, state, t) {
  // a soft golden shimmer marks every usable spot
  const marks = {
    painting: [180, 128],
    clock: [550, 140],
    window: [860, 128],
    bookshelf: [1128, 128],
    drawer: [214, 486],
    cat: [440, 380],
  };
  for (const h of HOTSPOTS) {
    const m = marks[h.id];
    if (!m) continue;
    const done =
      (h.id === 'painting' && state.flags.paintingOpen) ||
      (h.id === 'drawer' && state.flags.drawerOpen) ||
      (h.id === 'bookshelf' && state.flags.gear2Found) ||
      (h.id === 'window' && state.flags.gear3Found);
    if (done) continue;
    drawSparkle(ctx, m[0], m[1], 6, t);
  }
  // hover glow + label
  if (state.hovered) {
    const h = state.hovered;
    const [hx, hy, hw, hh] = h.rect;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,77,0.95)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd94d';
    ctx.shadowBlur = 16;
    roundRect(ctx, hx - 4, hy - 4, hw + 8, hh + 8, 12);
    ctx.stroke();
    ctx.restore();
    const label = h.label + (h.id === 'clock' ? '  (' + state.gearsFound + '/3 gears)' : '');
    ctx.font = 'bold 16px Georgia, serif';
    const tw = ctx.measureText(label).width + 20;
    const lx = Math.min(Math.max(hx + hw / 2 - tw / 2, 8), W - tw - 8);
    const ly = Math.max(hy - 34, 62);
    ctx.fillStyle = 'rgba(20,12,4,0.92)';
    roundRect(ctx, lx, ly, tw, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1;
    roundRect(ctx, lx, ly, tw, 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + tw / 2, ly + 14);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

export function render(ctx, state, layout, t) {
  ctx.clearRect(0, 0, W, H);
  drawWallAndFloor(ctx);
  drawWindow(ctx, layout, state, t);
  drawPainting(ctx, state, t);
  drawBookshelf(ctx, layout, state, t);
  drawClock(ctx, state, t);
  drawDesk(ctx, layout, state, t);
  drawCat(ctx, state, t);
  // dust motes drifting in the lamplight
  for (const m of layout.motes) {
    const mx = m.x + Math.sin(t * 0.25 + m.p) * 8;
    const my = m.y + Math.cos(t * 0.18 + m.p) * 6;
    ctx.fillStyle = 'rgba(255,240,200,0.16)';
    ctx.beginPath();
    ctx.arc(mx, my, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHotspotHints(ctx, state, t);
}
