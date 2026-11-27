// Everything the turkey must dodge or collect: hay bales and fences in the
// farmyard, mud puddles, the oven and the carving knives in the kitchen, plus
// corn, pumpkin pie and golden feathers worth points. Each obstacle carries its
// own box; the world asks this file to spawn, move, draw and collide them.

import { FIELD, SCORES } from './config.js';

// Which obstacles each stage throws at the turkey.
const STAGE_TABLES = [
  ['hay', 'hay', 'fence', 'mud'],
  ['hay', 'fence', 'mud', 'knifeDrop', 'hay'],
  ['oven', 'knifeSwing', 'knifeDrop', 'fence', 'oven'],
];

function makeObstacle(kind, x, random) {
  const groundY = FIELD.groundY;
  switch (kind) {
    case 'hay':
      return { kind, x, y: groundY - 58, w: 78, h: 58, passed: false, hit: false };
    case 'fence':
      return { kind, x, y: groundY - 84, w: 46, h: 84, passed: false, hit: false };
    case 'mud':
      return { kind, x, y: groundY - 14, w: 130, h: 14, passed: false, hit: false, slows: true };
    case 'oven':
      return { kind, x, y: groundY - 118, w: 112, h: 118, passed: false, hit: false, flame: random.next() * Math.PI * 2 };
    case 'knifeDrop':
      return { kind, x, y: -90, w: 26, h: 86, vy: 0, landed: false, passed: false, hit: false, warn: 0.55 };
    case 'knifeSwing':
      return {
        kind, x, y: 0, w: 30, h: 94, passed: false, hit: false,
        // Long enough that the blade's lowest sweep catches a standing turkey
        // (top 560) but clears a ducking one (top 584): the dodge is to duck.
        pivotY: 96, length: 425, angle: random.range(-0.9, 0.9),
        angularSpeed: random.range(1.5, 2.1) * (random.next() < 0.5 ? 1 : -1),
      };
    default:
      return { kind: 'hay', x, y: groundY - 58, w: 78, h: 58, passed: false, hit: false };
  }
}

function makePickup(kind, x, random) {
  const groundY = FIELD.groundY;
  const high = random.next() < 0.4;
  const y = kind === 'feather' ? groundY - 190 : high ? groundY - 170 : groundY - 70;
  return { kind, x, y, w: 34, h: 34, taken: false, bob: random.next() * Math.PI * 2 };
}

export function createObstacles(random) {
  return { list: [], pickups: [], random };
}

export function resetObstacles(obstacles) {
  obstacles.list = [];
  obstacles.pickups = [];
}

export function spawnObstacle(obstacles, stageIndex, x) {
  const table = STAGE_TABLES[Math.min(stageIndex, STAGE_TABLES.length - 1)];
  const kind = obstacles.random.pick(table);
  obstacles.list.push(makeObstacle(kind, x, obstacles.random));
}

export function spawnPickup(obstacles, x) {
  const roll = obstacles.random.next();
  const kind = roll < 0.62 ? 'corn' : roll < 0.88 ? 'pie' : 'feather';
  obstacles.pickups.push(makePickup(kind, x, obstacles.random));
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** The blade of a swinging knife, where it is right now. */
export function knifeSwingBox(obstacle) {
  const tipX = obstacle.x + Math.sin(obstacle.angle) * obstacle.length;
  const tipY = obstacle.pivotY + Math.cos(obstacle.angle) * obstacle.length;
  return { x: tipX - 15, y: tipY - 40, w: 30, h: 94 };
}

/**
 * Move everything left at the world speed and report what happened:
 * { stumbled, slowed, points, feather, landedKnife }.
 */
export function stepObstacles(obstacles, dt, speed, turkeyBox) {
  const events = { stumbled: false, slowed: false, points: 0, feather: false };
  const groundY = FIELD.groundY;

  for (const obstacle of obstacles.list) {
    if (obstacle.kind === 'knifeSwing') {
      obstacle.angle += obstacle.angularSpeed * dt;
      if (obstacle.angle > 1.0 || obstacle.angle < -1.0) obstacle.angularSpeed *= -1;
      obstacle.x -= speed * dt;
      if (!obstacle.hit && boxesOverlap(turkeyBox, knifeSwingBox(obstacle))) {
        obstacle.hit = true;
        events.stumbled = true;
      }
    } else if (obstacle.kind === 'knifeDrop') {
      if (!obstacle.landed) {
        obstacle.warn -= dt;
        if (obstacle.warn <= 0) {
          obstacle.vy += 4200 * dt;
          obstacle.y += obstacle.vy * dt;
          if (obstacle.y + obstacle.h >= groundY) {
            obstacle.y = groundY - obstacle.h;
            obstacle.landed = true;
          }
        }
      } else {
        obstacle.x -= speed * dt;
      }
      const box = { x: obstacle.x, y: obstacle.y, w: obstacle.w, h: obstacle.h };
      if (obstacle.landed && !obstacle.hit && boxesOverlap(turkeyBox, box)) {
        obstacle.hit = true;
        events.stumbled = true;
      }
    } else {
      obstacle.x -= speed * dt;
      if (!obstacle.hit && boxesOverlap(turkeyBox, obstacle)) {
        obstacle.hit = true;
        if (obstacle.slows) events.slowed = true;
        else events.stumbled = true;
      }
    }
    if (!obstacle.passed && obstacle.x + obstacle.w < turkeyBox.x) {
      obstacle.passed = true;
    }
  }
  obstacles.list = obstacles.list.filter((o) => o.x + o.w > -80);

  for (const pickup of obstacles.pickups) {
    pickup.x -= speed * dt;
    pickup.bob += dt * 4;
    if (!pickup.taken && boxesOverlap(turkeyBox, pickup)) {
      pickup.taken = true;
      events.points += SCORES[pickup.kind];
      if (pickup.kind === 'feather') events.feather = true;
    }
  }
  obstacles.pickups = obstacles.pickups.filter((p) => !p.taken && p.x + p.w > -40);

  return events;
}

/** Draw one obstacle. All art is drawn, never loaded. */
export function drawObstacle(ctx, obstacle, palette, time) {
  ctx.save();
  switch (obstacle.kind) {
    case 'hay': {
      ctx.fillStyle = palette.hay;
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, obstacle.w / 2, obstacle.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8892e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, obstacle.w / 2 - 10, obstacle.h / 2 - 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'fence': {
      ctx.fillStyle = palette.fence;
      ctx.fillRect(obstacle.x + 4, obstacle.y, 8, obstacle.h);
      ctx.fillRect(obstacle.x + obstacle.w - 12, obstacle.y, 8, obstacle.h);
      ctx.fillRect(obstacle.x, obstacle.y + 16, obstacle.w, 10);
      ctx.fillRect(obstacle.x, obstacle.y + 48, obstacle.w, 10);
      break;
    }
    case 'mud': {
      ctx.fillStyle = '#5a3a22';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2, obstacle.y + 7, obstacle.w / 2, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.w / 2 - 18, obstacle.y + 5, 20, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'oven': {
      // A squat kitchen oven, door glowing, flames licking from the top.
      ctx.fillStyle = palette.ovenBody;
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = '#2a2a32';
      ctx.fillRect(obstacle.x + 14, obstacle.y + 34, obstacle.w - 28, 56);
      const flicker = 0.7 + Math.sin(time * 9 + obstacle.flame) * 0.3;
      ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker + 60)}, 28, 0.9)`;
      ctx.fillRect(obstacle.x + 20, obstacle.y + 40, obstacle.w - 40, 44);
      ctx.fillStyle = palette.ovenFire;
      for (let i = 0; i < 3; i++) {
        const fx = obstacle.x + 22 + i * 32;
        const fh = 18 + Math.sin(time * 11 + obstacle.flame + i * 2) * 7;
        ctx.beginPath();
        ctx.moveTo(fx, obstacle.y);
        ctx.quadraticCurveTo(fx + 8, obstacle.y - fh, fx + 16, obstacle.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(obstacle.x + 10, obstacle.y + 8, obstacle.w - 20, 8);
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath();
      ctx.arc(obstacle.x + obstacle.w - 22, obstacle.y + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'knifeDrop': {
      if (!obstacle.landed && obstacle.warn > 0) {
        // Warning shadow where the knife is about to fall.
        ctx.fillStyle = 'rgba(229, 56, 46, 0.35)';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + 13, FIELD.groundY - 4, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.danger;
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', obstacle.x + 13, FIELD.groundY - 90);
      }
      const bladeY = obstacle.y;
      ctx.fillStyle = palette.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(obstacle.x + 2, bladeY + 52);
      ctx.lineTo(obstacle.x + 13, bladeY);
      ctx.lineTo(obstacle.x + 24, bladeY + 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = palette.knifeHandle;
      ctx.fillRect(obstacle.x + 6, bladeY + 52, 14, 30);
      break;
    }
    case 'knifeSwing': {
      const tipX = obstacle.x + Math.sin(obstacle.angle) * obstacle.length;
      const tipY = obstacle.pivotY + Math.cos(obstacle.angle) * obstacle.length;
      // Rope from the ceiling hook.
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(obstacle.x, obstacle.pivotY - 40);
      ctx.lineTo(tipX, tipY - 40);
      ctx.stroke();
      // Hook.
      ctx.fillStyle = '#6a6a72';
      ctx.beginPath();
      ctx.arc(obstacle.x, obstacle.pivotY - 40, 8, 0, Math.PI * 2);
      ctx.fill();
      // The carving knife itself: a long blade hanging point-down.
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(obstacle.angle * 0.6);
      ctx.fillStyle = palette.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-13, -40);
      ctx.lineTo(0, 54);
      ctx.lineTo(13, -40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = palette.knifeHandle;
      ctx.fillRect(-7, -40, 14, 20);
      ctx.restore();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/** Draw one pickup: corn cob, pumpkin pie slice or golden feather. */
export function drawPickup(ctx, pickup, palette) {
  const bobY = Math.sin(pickup.bob) * 4;
  ctx.save();
  ctx.translate(pickup.x + pickup.w / 2, pickup.y + pickup.h / 2 + bobY);
  if (pickup.kind === 'corn') {
    ctx.fillStyle = palette.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6, -14);
      ctx.lineTo(i * 6, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a8a2e';
    ctx.beginPath();
    ctx.ellipse(-8, 12, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(8, 12, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pickup.kind === 'pie') {
    ctx.fillStyle = palette.pie;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(16, 12);
    ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d9a8';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(12, 8);
    ctx.lineTo(14, 12);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -6, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather: a glowing plume.
    ctx.fillStyle = 'rgba(255, 201, 60, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.gold;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8892e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
  }
  ctx.restore();
}
