// The turkey: Giblet, a plump brown bird with a fanned tail, running for its life.
// Physics is a simple jump with gravity and one mid-air double jump; ducking
// slides low under the swinging knives.

import { FIELD, TURKEY, TURKEY_X } from './config.js';

export function createTurkey() {
  const state = {
    x: TURKEY_X,
    y: FIELD.groundY,
    vy: 0,
    jumps: 0,
    ducking: false,
    onGround: true,
    /** Run-cycle phase, for the legs and the bob. */
    runPhase: 0,
    /** Seconds since the last stumble; the turkey flashes while this is small. */
    hurtTimer: 0,
    /** Facing: the turkey always runs right. */
    facing: 1,
  };

  function height() {
    return state.ducking && state.onGround ? TURKEY.duckHeight : TURKEY.height;
  }

  /** The collision box, in world coordinates. */
  function box() {
    const h = height();
    return { x: state.x - TURKEY.width / 2 + 6, y: state.y - h, w: TURKEY.width - 12, h };
  }

  function jump() {
    if (state.onGround) {
      state.vy = -TURKEY.jumpVelocity;
      state.jumps = 1;
      state.onGround = false;
      state.ducking = false;
      return 'jump';
    }
    if (state.jumps < 2) {
      state.vy = -TURKEY.doubleJumpVelocity;
      state.jumps = 2;
      return 'double';
    }
    return null;
  }

  function step(dt, ducking) {
    state.runPhase += dt * (state.onGround ? 14 : 6);
    if (state.hurtTimer > 0) state.hurtTimer -= dt;
    state.ducking = ducking && state.onGround;
    if (!state.onGround) {
      state.vy += TURKEY.gravity * dt;
      state.y += state.vy * dt;
      if (state.y >= FIELD.groundY) {
        state.y = FIELD.groundY;
        state.vy = 0;
        state.onGround = true;
        state.jumps = 0;
        return 'land';
      }
    }
    return null;
  }

  function stumble() {
    state.hurtTimer = 1.2;
  }

  function reset() {
    state.y = FIELD.groundY;
    state.vy = 0;
    state.jumps = 0;
    state.ducking = false;
    state.onGround = true;
    state.hurtTimer = 0;
  }

  return { state, box, height, jump, step, stumble, reset };
}

/** Draw the turkey at its current position. All art is drawn, never loaded. */
export function drawTurkey(ctx, turkey, palette) {
  const { x, y, runPhase, hurtTimer, ducking, onGround } = turkey.state;
  const h = turkey.height();
  const bob = onGround ? Math.sin(runPhase * 2) * 2 : 0;
  const legSwing = onGround ? Math.sin(runPhase) * 10 : 8;

  ctx.save();
  ctx.translate(x, y + bob);
  if (hurtTimer > 0 && Math.floor(hurtTimer * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  // Fanned tail feathers, behind the body.
  const tailColors = palette.tailFeathers;
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-26, -h + 16);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -20, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -38, 3, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body: a plump oval, lighter belly.
  ctx.fillStyle = palette.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -h / 2, 34, h / 2 - 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(6, -h / 2 + 8, 20, h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping a little as it runs.
  const wingFlap = onGround ? Math.sin(runPhase * 2) * 3 : -8;
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-4, -h / 2 + wingFlap, 16, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Legs, scissoring while running, tucked while airborne.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const footY = onGround ? 0 : 6;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, footY);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, footY);
  ctx.stroke();

  // Neck and head, held high; lower when ducking.
  const headY = ducking ? -h + 6 : -h - 6;
  const headX = 26;
  ctx.strokeStyle = palette.turkeyBody;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(20, -h + 10);
  ctx.quadraticCurveTo(28, -h - 2, headX, headY + 6);
  ctx.stroke();

  // Head.
  ctx.fillStyle = palette.turkeyHead;
  ctx.beginPath();
  ctx.arc(headX, headY, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 20, headY + 2);
  ctx.lineTo(headX + 8, headY + 6);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = palette.wattle;
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 12, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye, wide with panic.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 3, headY - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
