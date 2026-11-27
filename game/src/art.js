// All of the game's art is drawn in code: no image files, nothing to download.
// Every creature and prop is a small canvas drawing routine, so the screenshots
// are renders of this file and nothing else.

export function drawSky(ctx, width, height, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  sky.addColorStop(0, '#ff9e57');
  sky.addColorStop(0.45, '#f7b267');
  sky.addColorStop(0.8, '#f4845f');
  sky.addColorStop(1, '#e3646e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height * 0.72);
  // Low autumn sun with a soft halo.
  const sunX = width * 0.78;
  const sunY = 118;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  halo.addColorStop(0.35, 'rgba(255, 205, 110, 0.45)');
  halo.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds, drifting with time.
  ctx.fillStyle = 'rgba(255, 244, 224, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 12) % (width + 320)) - 160;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42, cy + 6, 44, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 44, cy + 7, 38, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawDistantFarm(ctx, width, groundY, scrollX) {
  const horizon = groundY - 96;
  // Rolling hills.
  ctx.fillStyle = '#c97e46';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 30);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, horizon + 18 + Math.sin((x + scrollX * 0.2) * 0.006) * 16);
  }
  ctx.lineTo(width, groundY);
  ctx.lineTo(0, groundY);
  ctx.fill();
  // Red barn, far away, parallax 0.25.
  const barnX = 180 - ((scrollX * 0.25) % 900);
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(barnX, horizon - 52, 130, 62);
  ctx.fillStyle = '#7d2a20';
  ctx.beginPath();
  ctx.moveTo(barnX - 10, horizon - 50);
  ctx.lineTo(barnX + 65, horizon - 96);
  ctx.lineTo(barnX + 140, horizon - 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e3c2';
  ctx.fillRect(barnX + 52, horizon - 22, 26, 32);
  ctx.strokeStyle = '#f6e3c2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 52, horizon - 6);
  ctx.lineTo(barnX + 78, horizon - 6);
  ctx.moveTo(barnX + 65, horizon - 22);
  ctx.lineTo(barnX + 65, horizon + 10);
  ctx.stroke();
  // Windmill silhouette.
  const millX = 1080 - ((scrollX * 0.25) % 900);
  ctx.fillStyle = '#6d3b22';
  ctx.fillRect(millX, horizon - 108, 16, 118);
  ctx.save();
  ctx.translate(millX + 8, horizon - 108);
  ctx.rotate(0.5);
  ctx.fillRect(-4, -52, 8, 104);
  ctx.rotate(Math.PI / 2);
  ctx.fillRect(-4, -52, 8, 104);
  ctx.restore();
  // Tree line.
  for (let i = 0; i < 14; i++) {
    const tx = ((i * 173 + 60 - scrollX * 0.4) % (width + 200) + width + 200) % (width + 200) - 100;
    const th = 52 + (i % 3) * 14;
    ctx.fillStyle = i % 2 ? '#8a5a2b' : '#a8642f';
    ctx.fillRect(tx - 4, horizon - th * 0.45, 8, th * 0.45 + 10);
    ctx.fillStyle = i % 3 === 0 ? '#d97b2f' : i % 3 === 1 ? '#c25e1e' : '#e09a3e';
    ctx.beginPath();
    ctx.arc(tx, horizon - th * 0.55, th * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGround(ctx, width, groundY, height, scrollX, time) {
  ctx.fillStyle = '#7d9b4a';
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = '#6b8a3e';
  ctx.fillRect(0, groundY, width, 10);
  // Dirt path the turkey runs on.
  ctx.fillStyle = '#c89a5e';
  ctx.beginPath();
  ctx.moveTo(0, groundY + 34);
  ctx.lineTo(width, groundY + 26);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  // Fence posts scrolling past, parallax 1.
  ctx.fillStyle = '#8a5a2b';
  for (let x = -((scrollX % 140) + 140) % 140; x < width + 140; x += 140) {
    ctx.fillRect(x, groundY - 34, 10, 44);
    ctx.beginPath();
    ctx.moveTo(x - 2, groundY - 34);
    ctx.lineTo(x + 5, groundY - 44);
    ctx.lineTo(x + 12, groundY - 34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#a9743c';
  ctx.fillRect(0, groundY - 26, width, 6);
  ctx.fillRect(0, groundY - 12, width, 6);
  // Grass tufts and drifting leaves.
  ctx.strokeStyle = '#5d7a33';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const gx = ((i * 97 + 30 - scrollX) % (width + 80) + width + 80) % (width + 80) - 40;
    const gy = groundY + 52 + (i % 5) * 12;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 9);
    ctx.moveTo(gx + 3, gy);
    ctx.lineTo(gx + 6, gy - 11);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const lx = ((i * 211 + time * (30 + i * 4)) % (width + 60)) - 30;
    const ly = 120 + ((i * 67 + time * 22) % 380);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 2 + i) * 0.6);
    ctx.fillStyle = i % 3 === 0 ? '#e07b39' : i % 3 === 1 ? '#d9a441' : '#c25e1e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// The hero: a plump brown turkey, tail fanned, mid-stride.
export function drawTurkey(ctx, x, groundY, opts) {
  const { phase = 0, ducking = false, airborne = false, blink = false, facing = 1 } = opts || {};
  if (blink && Math.floor(phase * 14) % 2 === 0) return;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(facing, 1);
  const run = Math.sin(phase * 10);
  const bodyY = airborne ? -34 : ducking ? -26 : -40 + Math.abs(run) * -2;
  // Fanned tail feathers.
  const tailColors = ['#b5651d', '#d97b2f', '#8a5a2b', '#e09a3e', '#a8642f'];
  for (let i = 0; i < 5; i++) {
    const angle = -1.15 + i * 0.5;
    ctx.save();
    ctx.translate(-26, bodyY - 6);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6e3c2';
    ctx.beginPath();
    ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = airborne ? 0.5 : run * 0.55;
  ctx.beginPath();
  ctx.moveTo(-4, bodyY + 22);
  ctx.lineTo(-10 + legSwing * 14, 0);
  ctx.moveTo(6, bodyY + 22);
  ctx.lineTo(12 - legSwing * 14, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(-4, bodyY + 6, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.ellipse(-8, bodyY - 2 + run * 3, 16, 11, -0.4 + run * 0.08, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  const headY = ducking ? bodyY - 26 : bodyY - 44;
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(18, headY, 10, 26);
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(24, headY - 2, 13, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(30, headY + 8, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(34, headY - 4);
  ctx.lineTo(48, headY + 1);
  ctx.lineTo(34, headY + 5);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.arc(27, headY - 5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(28, headY - 6, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The farmer: overalls, straw hat, beard, pitchfork, always gaining.
export function drawFarmer(ctx, x, groundY, phase, angry) {
  ctx.save();
  ctx.translate(x, groundY);
  const run = Math.sin(phase * 11);
  // Legs.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-12 + run * 16, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(14 - run * 16, 0);
  ctx.stroke();
  // Body: blue overalls over a red shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-18, -72, 38, 40);
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(-16, -52, 34, 22);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-16, -52, 6, 22);
  ctx.fillRect(12, -52, 6, 22);
  // Arm reaching forward with a pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -66);
  ctx.lineTo(38, -52 + run * 4);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -78);
  ctx.lineTo(48, -30);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(48 + i * 5, -30);
    ctx.lineTo(52 + i * 6, -46);
    ctx.stroke();
  }
  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(2, -84, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.arc(4, -72, 11, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e0b93c';
  ctx.beginPath();
  ctx.ellipse(2, -96, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -100, 14, 9, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes.
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.arc(8, -88, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (angry) {
    ctx.strokeStyle = '#1d1208';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(3, -94);
    ctx.lineTo(13, -90);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOven(ctx, x, groundY, time) {
  ctx.save();
  ctx.translate(x, groundY);
  // Iron body.
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(-42, -96, 84, 96);
  ctx.fillStyle = '#45403c';
  ctx.fillRect(-42, -96, 84, 10);
  // Chimney with smoke.
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(18, -128, 18, 34);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
  for (let i = 0; i < 3; i++) {
    const sy = -140 - ((time * 30 + i * 22) % 66);
    ctx.beginPath();
    ctx.arc(27 + Math.sin(time + i * 2) * 6, sy, 7 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Glowing door.
  const glow = 0.55 + Math.sin(time * 5) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 60)}, 40, ${glow})`;
  ctx.beginPath();
  ctx.arc(0, -48, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#171412';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -48, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-18, -48);
  ctx.lineTo(18, -48);
  ctx.moveTo(0, -66);
  ctx.lineTo(0, -30);
  ctx.stroke();
  // Danger sign.
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(-52, -118, 22, 22);
  ctx.fillStyle = '#1d1208';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', -41, -101);
  ctx.restore();
}

export function drawKnife(ctx, x, y, angle, stuck) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  // Blade.
  const blade = ctx.createLinearGradient(-6, 0, 6, 0);
  blade.addColorStop(0, '#e8edf2');
  blade.addColorStop(0.5, '#ffffff');
  blade.addColorStop(1, '#9aa5b1');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.lineTo(0, -52);
  ctx.lineTo(7, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d8894';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, -8);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(-8, -6, 16, 16);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-8, -8, 16, 3);
  ctx.restore();
  if (stuck) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 16, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawHayBale(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, -26, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87c1f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -26, 22, 0, Math.PI * 2);
  ctx.arc(0, -26, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -26);
  ctx.lineTo(30, -26);
  ctx.moveTo(0, -56);
  ctx.lineTo(0, 4);
  ctx.stroke();
  ctx.restore();
}

export function drawFenceObstacle(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-26, -46, 10, 46);
  ctx.fillRect(16, -46, 10, 46);
  ctx.fillStyle = '#a9743c';
  ctx.fillRect(-30, -44, 60, 8);
  ctx.fillRect(-30, -26, 60, 8);
  ctx.restore();
}

export function drawPuddle(ctx, x, groundY, time) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = 'rgba(90, 140, 190, 0.75)';
  ctx.beginPath();
  ctx.ellipse(0, -4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(Math.sin(time * 2) * 10, -5, 12, 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3 + x) * 3);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(c * 5, r * 7, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#5d8a3a';
  ctx.beginPath();
  ctx.ellipse(-9, 4, 5, 12, 0.5, 0, Math.PI * 2);
  ctx.ellipse(9, 4, 5, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 2.4) * 5);
  ctx.rotate(Math.sin(time * 1.8) * 0.25);
  const g = ctx.createLinearGradient(0, -22, 0, 14);
  g.addColorStop(0, '#f2c230');
  g.addColorStop(1, '#e07b39');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -4, 11, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5651d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();
}

export function drawPumpkin(ctx, x, groundY, time) {
  ctx.save();
  ctx.translate(x, groundY);
  const bob = Math.sin(time * 3 + x) * 2;
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.ellipse(0, -16 + bob, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -16 + bob, 12, 17, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5d8a3a';
  ctx.fillRect(-2, -36 + bob, 4, 8);
  ctx.beginPath();
  ctx.moveTo(2, -34 + bob);
  ctx.quadraticCurveTo(14, -42 + bob, 18, -32 + bob);
  ctx.quadraticCurveTo(10, -30 + bob, 2, -30 + bob);
  ctx.fill();
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.moveTo(-12, -20 + bob);
  ctx.lineTo(-7, -14 + bob);
  ctx.lineTo(-2, -20 + bob);
  ctx.closePath();
  ctx.moveTo(3, -20 + bob);
  ctx.lineTo(8, -14 + bob);
  ctx.lineTo(13, -20 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -8 + bob);
  ctx.quadraticCurveTo(0, -2 + bob, 11, -8 + bob);
  ctx.quadraticCurveTo(0, -4 + bob, -10, -8 + bob);
  ctx.fill();
  ctx.restore();
}
