// Procedural fish: each species drawn from its catalog colours and
// pattern, so a saffron koi never looks like a channel catfish.
// Used for the hooked fish, underwater shadows, and catch cards.

export function drawFish(ctx, species, x, y, size, dir = 1, flop = 0, alpha = 1) {
  const eel = species.pattern === 'eel';
  const L = size * (eel ? 1.7 : 1); // body length
  const H = size * (eel ? 0.15 : 0.36); // body height
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(flop) * 0.14);
  ctx.globalAlpha = alpha;

  // Tail fin, wagging with the flop phase.
  const wag = Math.sin(flop * 2.2) * H * 0.35;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.72, -H * 0.75 + wag, -L * 0.78, -H * 0.15 + wag);
  ctx.quadraticCurveTo(-L * 0.66, wag * 0.6, -L * 0.78, H * 0.55 + wag);
  ctx.quadraticCurveTo(-L * 0.68, H * 0.5 + wag, -L * 0.42, H * 0.18);
  ctx.closePath(); ctx.fill();

  // Body: a plump teardrop, nose at +x.
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.72, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.28, -H * 0.62, -L * 0.12, -H * 0.5);
  ctx.quadraticCurveTo(-L * 0.45, -H * 0.34, -L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.45, H * 0.36, -L * 0.1, H * 0.5);
  ctx.quadraticCurveTo(L * 0.3, H * 0.6, L * 0.5, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(38,44,40,0.55)';
  ctx.lineWidth = Math.max(1.2, size * 0.016);
  ctx.stroke();

  // Clip patterns to the body.
  ctx.save(); ctx.clip();
  drawPattern(ctx, species, L, H);
  ctx.restore();

  // Dorsal + pectoral fins.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.48);
  ctx.quadraticCurveTo(L * 0.12, -H * 0.95, L * 0.3, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.1, -H * 0.34, -L * 0.05, -H * 0.48);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.14, H * 0.18);
  ctx.quadraticCurveTo(L * 0.02, H * 0.72, -L * 0.16, H * 0.62);
  ctx.quadraticCurveTo(L * 0.02, H * 0.3, L * 0.14, H * 0.18);
  ctx.fill();

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(38,44,40,0.5)';
  ctx.lineWidth = Math.max(1.2, size * 0.015);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#20241f';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, Math.max(2, size * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath(); ctx.arc(L * 0.375, -H * 0.17, Math.max(0.8, size * 0.016), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(38,44,40,0.65)';
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.1, size * 0.05, 0.4, 2.4); ctx.stroke();

  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(1.4, size * 0.02);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, H * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.68, H * 0.3 * s, L * 0.82, H * 0.18 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPattern(ctx, species, L, H) {
  ctx.fillStyle = species.fin;
  if (species.pattern === 'stripes') {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 5; i++) {
      const x = L * (0.28 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.6);
      ctx.quadraticCurveTo(x - L * 0.06, 0, x, H * 0.6);
      ctx.lineTo(x - L * 0.07, H * 0.6);
      ctx.quadraticCurveTo(x - L * 0.13, 0, x - L * 0.07, -H * 0.6);
      ctx.fill();
    }
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha *= 0.6;
    const spots = [[0.2, -0.2], [0.02, 0.12], [-0.18, -0.24], [-0.3, 0.1], [0.32, 0.16], [-0.05, -0.34]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.ellipse(L * fx, H * fy, L * 0.055, H * 0.14, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'koi') {
    ctx.fillStyle = '#c94f2e';
    ctx.globalAlpha *= 0.85;
    const patches = [[0.26, -0.18, 0.16], [-0.02, 0.05, 0.2], [-0.3, -0.12, 0.13]];
    for (const [fx, fy, r] of patches) {
      ctx.beginPath();
      ctx.ellipse(L * fx, H * fy, L * r, H * r * 1.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales' || species.pattern === 'plates') {
    ctx.strokeStyle = species.fin;
    ctx.globalAlpha *= 0.65;
    ctx.lineWidth = Math.max(1, L * 0.012);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) {
        const x = L * (0.34 - i * 0.12) + (row % 2) * L * 0.05;
        const y = H * (-0.28 + row * 0.28);
        ctx.beginPath();
        ctx.arc(x, y, L * 0.065, 0.15 * Math.PI, 0.95 * Math.PI);
        ctx.stroke();
      }
    }
  }
}
