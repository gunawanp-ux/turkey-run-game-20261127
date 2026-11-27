// Farmer Bram, the chaser: straw hat, checked shirt, blue overalls and a
// pitchfork, always a few steps behind the turkey and gaining on every stumble.
// He is drawn from the gap the world keeps, so this file owns only his look.

import { FIELD, FARMER } from './config.js';

export function createFarmer() {
  return { runPhase: 0 };
}

export function stepFarmer(farmer, dt, speed) {
  farmer.runPhase += dt * (speed / 28);
}

/** Draw the farmer at a gap (pixels) behind the turkey's x. */
export function drawFarmer(ctx, farmer, gap, turkeyX, palette) {
  const x = turkeyX - gap - FARMER.width / 2;
  const groundY = FIELD.groundY;
  const legSwing = Math.sin(farmer.runPhase) * 12;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * -3;

  ctx.save();
  ctx.translate(x, groundY + bob);

  // Legs in overalls.
  ctx.strokeStyle = palette.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -58);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Overalls body.
  ctx.fillStyle = palette.farmerOveralls;
  ctx.fillRect(-18, -104, 36, 50);
  // Checked shirt sleeves and chest.
  ctx.fillStyle = palette.farmerShirt;
  ctx.fillRect(-22, -104, 44, 22);
  // Arms pumping.
  ctx.strokeStyle = palette.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -96);
  ctx.lineTo(-30, -70 - legSwing * 0.5);
  ctx.moveTo(18, -96);
  ctx.lineTo(30, -70 + legSwing * 0.5);
  ctx.stroke();

  // Head.
  ctx.fillStyle = palette.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -118, 14, 0, Math.PI * 2);
  ctx.fill();
  // Angry moustache.
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(-10, -112, 20, 4);
  // Eyes, fixed on the turkey.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(5, -121, 2, 0, Math.PI * 2);
  ctx.arc(11, -121, 2, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = palette.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -130, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -134, 13, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Pitchfork, carried high behind him.
  ctx.strokeStyle = '#7a5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -60);
  ctx.lineTo(-38, -150);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-38 + i * 5, -150);
    ctx.lineTo(-38 + i * 5, -164);
    ctx.stroke();
  }

  ctx.restore();
}
