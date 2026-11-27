// Turkey Run — Thanksgiving Escape: all the art, drawn in code on canvas.
// One job: the turkey, the farmer, the oven, the knives, the hay and the
// farm-to-kitchen scenery. Original drawings only — no borrowed images.

export function drawTurkey(ctx, x, y, scale, opts) {
  const o = opts || {};
  const runPhase = o.runPhase || 0;
  const ducking = Boolean(o.ducking);
  const hidden = Boolean(o.hidden);
  const blink = Boolean(o.blink);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (hidden) ctx.globalAlpha = 0.25;
  const legSwing = Math.sin(runPhase) * 10;
  const bodySquash = ducking ? 0.72 : 1;

  // Legs, mid-stride.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-8 + legSwing, 30);
  ctx.moveTo(8, 8);
  ctx.lineTo(8 - legSwing, 30);
  ctx.stroke();

  // Tail fan: autumn feathers.
  const featherColors = ['#c0392b', '#e67e22', '#f1c40f', '#8e44ad', '#c0392b'];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI * (0.72 + i * 0.14);
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(-38, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 26 * bodySquash, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(4, -4, 26, 18 * bodySquash, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#54331c';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 18, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head, facing right.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(26, -26, 8, 16, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.arc(30, -42, 12, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(36, -34, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(40, -44);
  ctx.lineTo(52, -40);
  ctx.lineTo(40, -36);
  ctx.closePath();
  ctx.fill();
  // Eye — wide with panic, or a blink.
  if (blink) {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, -44);
    ctx.lineTo(36, -44);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32, -44, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(34, -44, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, scale, opts) {
  const o = opts || {};
  const runPhase = o.runPhase || 0;
  const searching = Boolean(o.searching);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(runPhase) * 12;

  // Legs in overalls, mid-chase.
  ctx.strokeStyle = '#2c4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(-8 + legSwing, 46);
  ctx.moveTo(8, 10);
  ctx.lineTo(8 - legSwing, 46);
  ctx.stroke();

  // Body: red plaid shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.roundRect(-22, -18, 44, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#7b241c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(22, -6);
  ctx.moveTo(-22, 4);
  ctx.lineTo(22, 4);
  ctx.stroke();
  // Overall straps.
  ctx.fillStyle = '#2c4a7a';
  ctx.fillRect(-14, -18, 6, 16);
  ctx.fillRect(8, -18, 6, 16);

  // Arms: pumping when chasing, scratching his head when searching.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (searching) {
    ctx.moveTo(20, -10);
    ctx.lineTo(30, -34);
    ctx.moveTo(-20, -10);
    ctx.lineTo(-28, 6);
  } else {
    ctx.moveTo(20, -10);
    ctx.lineTo(30 + Math.sin(runPhase) * 6, 8);
    ctx.moveTo(-20, -10);
    ctx.lineTo(-30 - Math.sin(runPhase) * 6, 8);
  }
  ctx.stroke();

  // Head with a straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -32, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, -42, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -46, 14, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Angry moustache and eyes.
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(0, -26, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-6, -34, 2, 0, Math.PI * 2);
  ctx.arc(6, -34, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // A big farmhouse oven, door glowing with heat.
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.roundRect(-52, -96, 104, 96, 8);
  ctx.fill();
  ctx.fillStyle = '#5d5d5d';
  ctx.fillRect(-52, -96, 104, 12);
  // Glowing door.
  const glow = ctx.createLinearGradient(0, -80, 0, -20);
  glow.addColorStop(0, '#ffdd55');
  glow.addColorStop(1, '#ff5e1f');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.roundRect(-36, -80, 72, 56, 6);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-36, -52);
  ctx.lineTo(36, -52);
  ctx.stroke();
  // Heat waves.
  ctx.strokeStyle = 'rgba(255, 120, 40, 0.8)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const wx = -28 + i * 28;
    ctx.beginPath();
    ctx.moveTo(wx, -104);
    ctx.quadraticCurveTo(wx + 8, -116, wx, -128);
    ctx.stroke();
  }
  // Chimney with smoke puffs.
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(26, -124, 18, 30);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.75)';
  ctx.beginPath();
  ctx.arc(38, -134, 8, 0, Math.PI * 2);
  ctx.arc(46, -148, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawKnife(ctx, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // A carving knife, blade first, glinting as it falls.
  ctx.fillStyle = '#d7dee8';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(10, -10, 6, 8);
  ctx.lineTo(-6, 8);
  ctx.quadraticCurveTo(-10, -10, 0, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a97a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.roundRect(-7, 8, 14, 20, 4);
  ctx.fill();
  ctx.restore();
}

export function drawHaystack(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-46, -58, 0, -64);
  ctx.quadraticCurveTo(46, -58, 52, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b57e1e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -56 + Math.abs(i) * 6);
    ctx.quadraticCurveTo(i * 18, -28, i * 20, -4);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, scale, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a91c';
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      ctx.beginPath();
      ctx.arc(col * 6, row * 10, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#4e9b47';
  ctx.beginPath();
  ctx.ellipse(-12, 4, 6, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d35400';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 8, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(12, 0, 8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e9b47';
  ctx.fillRect(-2, -26, 5, 10);
  ctx.restore();
}

export function drawScenery(ctx, width, height, groundY, stage, distance, time) {
  // Sky gradient for the current stage.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(1, '#fdf0c0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, groundY);

  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(width - 140, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + 180 - distance * 0.12 - time * 6) % (width + 260) + width + 260) % (width + 260) - 130;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills, barn silhouette and trees, parallaxed by distance.
  const hillOffset = (distance * 0.35) % 640;
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(-hillOffset, groundY);
  ctx.quadraticCurveTo(160 - hillOffset, groundY - 120, 320 - hillOffset, groundY);
  ctx.quadraticCurveTo(480 - hillOffset, groundY - 90, 640 - hillOffset, groundY);
  ctx.lineTo(640 - hillOffset, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.moveTo(640 - hillOffset, groundY);
  ctx.quadraticCurveTo(800 - hillOffset, groundY - 130, 960 - hillOffset, groundY);
  ctx.quadraticCurveTo(1120 - hillOffset, groundY - 80, 1280 - hillOffset, groundY);
  ctx.lineTo(1280 - hillOffset, groundY);
  ctx.closePath();
  ctx.fill();
  // A red barn on the horizon in the farmyard, a kitchen chimney later.
  if (stage.name === 'THE KITCHEN') {
    ctx.fillStyle = '#6b3a1e';
    ctx.fillRect(1020, groundY - 150, 150, 150);
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(1140, groundY - 190, 16, 60);
  } else {
    ctx.fillStyle = '#a93226';
    ctx.beginPath();
    ctx.moveTo(1010, groundY - 60);
    ctx.lineTo(1090, groundY - 130);
    ctx.lineTo(1170, groundY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(1010, groundY - 60, 160, 60);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, groundY, width, 8);
  // Fence posts scrolling past.
  ctx.fillStyle = '#6e4423';
  const fenceOffset = (distance * 14) % 160;
  for (let x = -fenceOffset; x < width; x += 160) {
    ctx.fillRect(x, groundY - 52, 10, 52);
    ctx.fillRect(x + 70, groundY - 52, 10, 52);
    ctx.fillRect(x - 10, groundY - 44, 200, 8);
  }
  // Fallen leaves drifting in the wind.
  ctx.fillStyle = '#d35400';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 173 + 60 - distance * 2.2 - time * 30) % (width + 40) + width + 40) % (width + 40) - 20;
    const ly = 120 + ((i * 97) % 380) + Math.sin(time * 2 + i) * 14;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
