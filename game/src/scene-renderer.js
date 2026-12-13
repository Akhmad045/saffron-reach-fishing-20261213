// The estuary as a woodblock poster: layered indigo hills, a saffron
// sun (or moon) disc, seigaiha wave arcs on teal water, shore props
// that change with the spot, and the fisher on her stilt pier with a
// rod that bends under load. Cutaway water, so shadows show below.

export const VIEW_W = 868;
export const VIEW_H = 582;
export const SURFACE_Y = 368;
export const PIER_DECK_Y = 452;
export const FISHER_X = 218;

const PALETTES = {
  dawn:    { sky: ['#f9dcb2', '#f6c98f'], disc: '#e8734a', hills: ['#7d8fa8', '#54677f', '#33465c'],
             water: ['#4b8a7d', '#20504c'], deep: '#143936' },
  morning: { sky: ['#f3e5c3', '#eeddab'], disc: '#e8a13c', hills: ['#8aa3a0', '#5d7d78', '#39534f'],
             water: ['#3e7d74', '#1f4d4a'], deep: '#123330' },
  midday:  { sky: ['#eef0d8', '#e6e3ba'], disc: '#eebd4a', hills: ['#93a894', '#67806c', '#40594a'],
             water: ['#35807a', '#1a4f4e'], deep: '#0f3538' },
  dusk:    { sky: ['#f7c489', '#ee9a5f'], disc: '#d95d39', hills: ['#7a6a8a', '#52486e', '#2f2c4c'],
             water: ['#33706e', '#173f47'], deep: '#0d2a33' },
  night:   { sky: ['#2c3556', '#1b2138'], disc: '#f0e6c8', hills: ['#3c4666', '#2a3350', '#1a2138'],
             water: ['#24505e', '#102c3a'], deep: '#081c28' },
};

export function paletteFor(phaseId) {
  return PALETTES[phaseId] || PALETTES.morning;
}

export function drawBackdrop(ctx, phaseId, spot, weatherId, t) {
  const p = paletteFor(phaseId);
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, p.sky[0]); sky.addColorStop(1, p.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SURFACE_Y);

  // Sun / moon disc with a printed ring.
  const discX = phaseId === 'dawn' ? 660 : phaseId === 'dusk' ? 610 : phaseId === 'night' ? 700 : 640;
  const discY = phaseId === 'midday' ? 96 : phaseId === 'night' ? 104 : 238;
  ctx.fillStyle = p.disc;
  ctx.beginPath(); ctx.arc(discX, discY, phaseId === 'night' ? 44 : 66, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = p.disc; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(discX, discY, (phaseId === 'night' ? 44 : 66) + 14, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  if (phaseId === 'night') {
    ctx.fillStyle = '#fff6da';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 137.5) % VIEW_W, sy = (i * 89.3) % 300;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // Birds: two-stroke gulls.
  ctx.strokeStyle = phaseId === 'night' ? '#aebad6' : '#4a4238';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 120 + i * 150 + Math.sin(t * 0.25 + i * 2) * 18;
    const by = 84 + (i % 3) * 34 + Math.cos(t * 0.6 + i) * 5;
    const flap = Math.sin(t * 5 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  drawHills(ctx, p);
  drawShoreProps(ctx, spot, phaseId, t);
  drawWater(ctx, p, phaseId, weatherId, t);
}

function drawHills(ctx, p) {
  const layers = [
    { y: 300, amp: 52, col: p.hills[0], seed: 1.3 },
    { y: 332, amp: 40, col: p.hills[1], seed: 4.1 },
    { y: 360, amp: 28, col: p.hills[2], seed: 7.7 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.col;
    ctx.beginPath();
    ctx.moveTo(0, SURFACE_Y);
    for (let x = 0; x <= VIEW_W; x += 16) {
      const y = layer.y - Math.abs(Math.sin(x * 0.006 + layer.seed)) * layer.amp
        - Math.sin(x * 0.017 + layer.seed * 2) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW_W, SURFACE_Y);
    ctx.closePath(); ctx.fill();
  }
}

function drawShoreProps(ctx, spot, phaseId, t) {
  const dark = phaseId === 'night' ? '#141d2e' : '#2e4038';
  if (spot.shore === 'reeds' || spot.shore === 'mangrove') {
    // Reed / mangrove fringe along the far bank and near corners.
    ctx.strokeStyle = dark; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const x = 330 + i * 12 + Math.sin(i * 7.3) * 5;
      const h = 44 + ((i * 37) % 40);
      const sway = Math.sin(t * 1.1 + i) * 4;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, SURFACE_Y + 4);
      ctx.quadraticCurveTo(x + sway * 0.4, SURFACE_Y - h * 0.6, x + sway, SURFACE_Y - h);
      ctx.stroke();
      if (spot.shore === 'reeds' && i % 4 === 0) {
        ctx.fillStyle = phaseId === 'night' ? '#26324a' : '#8a5a34';
        ctx.beginPath();
        ctx.ellipse(x + sway, SURFACE_Y - h - 7, 4, 11, sway * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (spot.shore === 'mangrove') {
      // Arched prop roots marching into the water at right.
      ctx.strokeStyle = dark; ctx.lineWidth = 7;
      for (let i = 0; i < 5; i++) {
        const x = 700 + i * 38;
        ctx.beginPath();
        ctx.moveTo(x, SURFACE_Y - 96 - (i % 2) * 22);
        ctx.quadraticCurveTo(x - 26, SURFACE_Y - 30, x - 34, SURFACE_Y + 44);
        ctx.moveTo(x, SURFACE_Y - 96 - (i % 2) * 22);
        ctx.quadraticCurveTo(x + 24, SURFACE_Y - 26, x + 30, SURFACE_Y + 48);
        ctx.stroke();
        ctx.fillStyle = phaseId === 'night' ? '#1c2a3a' : '#33513f';
        for (const [dx, dy, rx, ry] of [[0, 0, 54, 28], [-34, 12, 36, 20], [36, 10, 38, 21], [-8, -18, 38, 20]]) {
          ctx.beginPath();
          ctx.ellipse(x + dx, SURFACE_Y - 118 - (i % 2) * 22 + dy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (spot.shore === 'oyster') {
    ctx.fillStyle = phaseId === 'night' ? '#1d2739' : '#5d6257';
    for (let i = 0; i < 9; i++) {
      const x = 470 + i * 46, w = 54 - (i % 3) * 9, h = 20 + (i % 4) * 7;
      ctx.beginPath();
      ctx.ellipse(x, SURFACE_Y + 6, w / 2, h / 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = phaseId === 'night' ? '#2a3752' : '#8b9182';
      ctx.beginPath();
      ctx.ellipse(x - 6, SURFACE_Y - h / 2 + 4, w / 4, h / 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = phaseId === 'night' ? '#1d2739' : '#5d6257';
    }
  } else {
    // Deep channel: a striped marker buoy and distant sail.
    const bob = Math.sin(t * 1.6) * 4;
    ctx.fillStyle = '#c94f2e';
    ctx.beginPath();
    ctx.moveTo(742, SURFACE_Y - 34 + bob); ctx.lineTo(766, SURFACE_Y + 8 + bob); ctx.lineTo(718, SURFACE_Y + 8 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e5c3';
    ctx.fillRect(730, SURFACE_Y - 16 + bob, 24, 8);
    ctx.strokeStyle = dark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(742, SURFACE_Y - 34 + bob); ctx.lineTo(742, SURFACE_Y - 52 + bob); ctx.stroke();
    ctx.fillStyle = phaseId === 'night' ? '#e8dfc0' : '#f7efdb';
    ctx.beginPath();
    ctx.moveTo(452, SURFACE_Y - 64); ctx.lineTo(452, SURFACE_Y - 6); ctx.lineTo(492, SURFACE_Y - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(438, SURFACE_Y - 8, 66, 8);
  }
}

function drawWater(ctx, p, phaseId, weatherId, t) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW_H);
  grad.addColorStop(0, p.water[0]); grad.addColorStop(0.55, p.water[1]); grad.addColorStop(1, p.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, VIEW_W, VIEW_H - SURFACE_Y);

  // Disc reflection: a shimmering road on the surface.
  const roadX = phaseId === 'night' ? 700 : 630;
  ctx.fillStyle = p.disc;
  for (let i = 0; i < 26; i++) {
    const y = SURFACE_Y + 8 + i * 9;
    const w = 26 + i * 4.6 + Math.sin(t * 2.4 + i * 1.7) * 16;
    ctx.globalAlpha = Math.max(0.04, 0.34 - i * 0.012);
    ctx.fillRect(roadX - w / 2 + Math.sin(t * 1.8 + i) * 9, y, w, 3.4);
  }
  ctx.globalAlpha = 1;

  // Seigaiha arcs, drifting slowly.
  ctx.strokeStyle = 'rgba(243,229,195,0.20)';
  ctx.lineWidth = 2;
  const R = 34;
  for (let row = 0; row < 5; row++) {
    const y = SURFACE_Y + 34 + row * 52;
    const off = (row % 2) * R + Math.sin(t * 0.35 + row) * 7;
    for (let x = -R; x < VIEW_W + R; x += R * 2) {
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(x + off, y, R - k * 9, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
    }
  }
  // Surface sparkle line.
  ctx.strokeStyle = 'rgba(255,248,225,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.05 + t * 2.6) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (weatherId === 'squall') {
    ctx.strokeStyle = 'rgba(230,240,245,0.5)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const x = ((i * 97.3 + t * 420) % (VIEW_W + 60)) - 30;
      const y = (i * 61.7 + t * 640) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17); ctx.stroke();
    }
  } else if (weatherId === 'mist') {
    ctx.fillStyle = 'rgba(240,238,224,0.20)';
    for (let i = 0; i < 4; i++) {
      const y = SURFACE_Y - 46 + i * 42;
      const x = Math.sin(t * 0.14 + i * 2.2) * 60;
      ctx.beginPath(); ctx.ellipse(VIEW_W / 2 + x, y, 520, 26, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// The pier, the fisher, her hat and bending rod. Returns rod tip.
export function drawPierAndFisher(ctx, phaseId, bend, lean, t) {
  const wood = phaseId === 'night' ? '#3a2f28' : '#6d4a30';
  const woodDark = phaseId === 'night' ? '#2a211c' : '#4e3421';
  // Posts into the water.
  ctx.fillStyle = woodDark;
  for (const x of [52, 140, 228, 300]) ctx.fillRect(x, PIER_DECK_Y, 13, VIEW_H - PIER_DECK_Y);
  // Deck planks.
  ctx.fillStyle = wood;
  ctx.fillRect(28, PIER_DECK_Y - 12, 306, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.6;
  for (let x = 44; x < 334; x += 26) {
    ctx.beginPath(); ctx.moveTo(x, PIER_DECK_Y - 12); ctx.lineTo(x, PIER_DECK_Y + 2); ctx.stroke();
  }
  // Creel basket + bait bucket on the deck.
  ctx.fillStyle = '#a97b3f';
  ctx.beginPath();
  ctx.moveTo(66, PIER_DECK_Y - 12); ctx.lineTo(76, PIER_DECK_Y - 46); ctx.lineTo(122, PIER_DECK_Y - 46); ctx.lineTo(132, PIER_DECK_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,20,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(70 + i * 3, PIER_DECK_Y - 22 - i * 9); ctx.lineTo(128 - i * 3, PIER_DECK_Y - 22 - i * 9); ctx.stroke();
  }
  ctx.fillStyle = '#b5502f';
  ctx.fillRect(140, PIER_DECK_Y - 38, 34, 26);
  ctx.fillStyle = '#8a3b22'; ctx.fillRect(140, PIER_DECK_Y - 38, 34, 6);

  // Fisher: indigo coat, saffron scarf, wide straw hat.
  const fx = FISHER_X, fy = PIER_DECK_Y - 12;
  const sway = Math.sin(t * 1.3) * 1.6 + lean * 14;
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 4, fy - 62); ctx.lineTo(fx - 13, fy - 2); ctx.stroke(); // back leg
  ctx.beginPath(); ctx.moveTo(fx + 5, fy - 62); ctx.lineTo(fx + 17, fy - 2); ctx.stroke(); // front leg
  ctx.fillStyle = '#33406b';
  ctx.beginPath();
  ctx.moveTo(fx - 17, fy - 58);
  ctx.quadraticCurveTo(fx - 20 + sway, fy - 116, fx + sway, fy - 124);
  ctx.quadraticCurveTo(fx + 22 + sway, fy - 112, fx + 18, fy - 58);
  ctx.quadraticCurveTo(fx, fy - 48, fx - 17, fy - 58);
  ctx.fill();
  ctx.fillStyle = '#e8a13c'; // sash
  ctx.fillRect(fx - 17, fy - 76, 36, 8);
  // Head + hat.
  ctx.fillStyle = '#d9a066';
  ctx.beginPath(); ctx.arc(fx + 3 + sway, fy - 136, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3c078';
  ctx.beginPath(); ctx.ellipse(fx + 3 + sway, fy - 146, 31, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 3 + sway, fy - 152, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f2e';
  ctx.fillRect(fx - 13 + sway, fy - 149, 32, 5);
  // Scarf tail in the breeze.
  ctx.strokeStyle = '#d95d39'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fx - 8 + sway, fy - 122);
  ctx.quadraticCurveTo(fx - 34 + sway, fy - 112 + Math.sin(t * 3) * 5, fx - 48 + sway, fy - 96 + Math.sin(t * 3.4) * 7);
  ctx.stroke();

  // Arms to the rod grip; rod bends with tension (bend 0..1).
  const gripX = fx + 30 + sway, gripY = fy - 96;
  ctx.strokeStyle = '#33406b'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(fx + 12 + sway, fy - 112); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 8 + sway, fy - 104); ctx.lineTo(gripX - 12, gripY + 9); ctx.stroke();
  ctx.fillStyle = '#d9a066';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6.5, 0, Math.PI * 2); ctx.fill();

  const rodLen = 252;
  const baseAngle = -0.72 + lean * 0.22;
  const tipX = gripX + Math.cos(baseAngle) * rodLen - bend * 58;
  const tipY = gripY + Math.sin(baseAngle) * rodLen + bend * 74;
  const ctrlX = gripX + Math.cos(baseAngle) * rodLen * 0.55;
  const ctrlY = gripY + Math.sin(baseAngle) * rodLen * 0.55 + bend * 16;
  ctx.strokeStyle = '#4e3421'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 15); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(gripX, gripY); ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); ctx.stroke();
  // Reel.
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5c22'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 5.5, 0, Math.PI * 2); ctx.stroke();
  return { tipX, tipY, gripX, gripY };
}

// Fishing line with a sag that straightens as tension rises.
export function drawLine(ctx, tip, target, tension) {
  const sag = (1 - Math.min(1, tension)) * 46;
  const midX = (tip.tipX + target.x) / 2;
  const midY = Math.max(tip.tipY, target.y) + sag;
  ctx.strokeStyle = 'rgba(255,250,235,0.92)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y + Math.sin(t * 2.6) * 2.4 + dip * 13;
  ctx.strokeStyle = 'rgba(255,248,225,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 3, 17 + dip * 9, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, SURFACE_Y + 3, 30 + dip * 14, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.arc(x, bobY, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f2e';
  ctx.beginPath(); ctx.arc(x, bobY, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4e3421'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, bobY - 8); ctx.lineTo(x, bobY - 19); ctx.stroke();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.arc(x, bobY - 21, 3.6, 0, Math.PI * 2); ctx.fill();
  return bobY - 21;
}

export function drawSplash(ctx, x, y, strength, t) {
  ctx.fillStyle = 'rgba(240,248,246,0.9)';
  for (let i = 0; i < 22 * strength; i++) {
    const a = (i / 22) * Math.PI;
    const r = 14 + ((i * 29) % 38) * strength;
    const px = x + Math.cos(a) * r * 1.25;
    const py = y - Math.sin(a) * r * (0.8 + 0.3 * Math.sin(t * 9 + i));
    ctx.beginPath(); ctx.arc(px, py, 2.2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,248,225,0.7)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(x, y + 4, 46 * strength, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y + 4, 76 * strength, 14, 0, 0, Math.PI * 2); ctx.stroke();
}
