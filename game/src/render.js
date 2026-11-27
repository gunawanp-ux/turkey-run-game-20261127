// Every pixel the player sees: the scrolling farmyard, barn and kitchen, the
// turkey and the farmer, the HUD and the title, pause and end screens.
// All art is drawn with canvas paths, never loaded from a file.

import { ESCAPE_DISTANCE, FARMER, FIELD, STAGES } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawObstacle, drawPickup } from './obstacles.js';
import { currentStage } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = window.devicePixelRatio || 1;
  canvas.width = FIELD.width * scale;
  canvas.height = FIELD.height * scale;
  ctx.scale(scale, scale);
  let scroll = 0;

  function drawSky(stage) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.skyTop);
    gradient.addColorStop(0.7, stage.skyBottom);
    gradient.addColorStop(1, stage.ground);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawSun(stageIndex, time) {
    if (stageIndex === 2) return; // The kitchen is indoors: no sun.
    const x = 1080;
    const y = 110 + Math.sin(time * 0.2) * 4;
    ctx.fillStyle = 'rgba(255, 236, 170, 0.9)';
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawClouds(time) {
    ctx.fillStyle = 'rgba(255, 247, 230, 0.75)';
    const clouds = [
      { x: 180, y: 90, s: 1 },
      { x: 520, y: 60, s: 0.7 },
      { x: 880, y: 120, s: 0.85 },
    ];
    for (const cloud of clouds) {
      const cx = ((cloud.x - time * 12) % (FIELD.width + 240) + FIELD.width + 240) % (FIELD.width + 240) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, cloud.y, 52 * cloud.s, 18 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34 * cloud.s, cloud.y + 6, 36 * cloud.s, 14 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 36 * cloud.s, cloud.y + 8, 30 * cloud.s, 12 * cloud.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(stage) {
    ctx.fillStyle = stage.grass;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, FIELD.groundY - 90 - Math.sin((x + scroll * 0.3) * 0.006) * 40);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawBarn(x, stage) {
    ctx.save();
    ctx.translate(x, FIELD.groundY);
    ctx.fillStyle = '#a83226';
    ctx.fillRect(-90, -150, 180, 150);
    ctx.fillStyle = '#7e241a';
    ctx.beginPath();
    ctx.moveTo(-100, -150);
    ctx.lineTo(0, -215);
    ctx.lineTo(100, -150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e6c8';
    ctx.fillRect(-34, -96, 68, 96);
    ctx.strokeStyle = '#7e241a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-34, -96);
    ctx.lineTo(34, 0);
    ctx.moveTo(34, -96);
    ctx.lineTo(-34, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(0, -168, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCornRow(x, height) {
    ctx.strokeStyle = '#4a8a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x, FIELD.groundY - height);
    ctx.stroke();
    ctx.fillStyle = '#6aa83e';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + side * 12, FIELD.groundY - height * 0.6, 14, 6, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.ellipse(x + 8, FIELD.groundY - height * 0.45, 6, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPumpkin(x, size) {
    ctx.fillStyle = '#e8762a';
    ctx.beginPath();
    ctx.ellipse(x, FIELD.groundY - size / 2, size / 2, size / 2 * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c95f1a';
    ctx.lineWidth = 2;
    for (const offset of [-size / 5, 0, size / 5]) {
      ctx.beginPath();
      ctx.ellipse(x + offset, FIELD.groundY - size / 2, size / 6, size / 2 * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4a8a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY - size);
    ctx.quadraticCurveTo(x + 6, FIELD.groundY - size - 10, x + 12, FIELD.groundY - size - 8);
    ctx.stroke();
  }

  function drawKitchenWall(stage, time) {
    // Tiled kitchen wall, a window on the night, and a counter.
    ctx.fillStyle = '#8a6a72';
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.lineWidth = 2;
    for (let y = 0; y < FIELD.groundY; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < FIELD.width; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FIELD.groundY);
      ctx.stroke();
    }
    // Window: the moonlit woods the turkey is running to.
    ctx.fillStyle = '#2a1a3a';
    ctx.fillRect(950, 90, 220, 170);
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.arc(1100, 150, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a2a1a';
    ctx.beginPath();
    ctx.moveTo(950, 260);
    ctx.lineTo(1000, 190);
    ctx.lineTo(1050, 260);
    ctx.lineTo(1100, 200);
    ctx.lineTo(1150, 260);
    ctx.lineTo(1170, 260);
    ctx.lineTo(1170, 200);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a52';
    ctx.lineWidth = 8;
    ctx.strokeRect(950, 90, 220, 170);
    ctx.beginPath();
    ctx.moveTo(1060, 90);
    ctx.lineTo(1060, 260);
    ctx.moveTo(950, 175);
    ctx.lineTo(1170, 175);
    ctx.stroke();
    // Hanging pots.
    ctx.strokeStyle = '#3a3a42';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const px = 180 + i * 90;
      ctx.beginPath();
      ctx.moveTo(px, 60);
      ctx.lineTo(px, 110);
      ctx.stroke();
      ctx.fillStyle = '#4a4a52';
      ctx.beginPath();
      ctx.arc(px, 132, 26, 0, Math.PI);
      ctx.fill();
    }
    // Counter along the bottom.
    ctx.fillStyle = '#6b4a3a';
    ctx.fillRect(0, FIELD.groundY - 60, FIELD.width, 60);
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(0, FIELD.groundY - 60, FIELD.width, 10);
  }

  function drawGround(stage, time) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    // Scuffed ground texture scrolling with the world.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    const spacing = 90;
    const offset = scroll % spacing;
    for (let x = -offset; x < FIELD.width; x += spacing) {
      ctx.beginPath();
      ctx.ellipse(x + 30, FIELD.groundY + 52, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let x = -offset + 45; x < FIELD.width; x += spacing) {
      ctx.beginPath();
      ctx.ellipse(x, FIELD.groundY + 82, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawScenery(stageIndex, stage, time) {
    if (stageIndex === 2) {
      drawKitchenWall(stage, time);
      return;
    }
    drawHills(stage);
    // Barn and pumpkins drift past slowly (far layer).
    const barnX = ((900 - scroll * 0.25) % 2200 + 2200) % 2200 - 400;
    drawBarn(barnX, stage);
    const pumpkinSpacing = 420;
    const pumpkinOffset = scroll * 0.6 % pumpkinSpacing;
    for (let x = -pumpkinOffset; x < FIELD.width; x += pumpkinSpacing) {
      drawPumpkin(x + 120, 44);
    }
    // Corn stalks in the barn stage (near layer).
    if (stageIndex === 1) {
      const cornSpacing = 150;
      const cornOffset = scroll % cornSpacing;
      for (let x = -cornOffset; x < FIELD.width; x += cornSpacing) {
        drawCornRow(x + 60, 120 + ((x * 7) % 40));
      }
    }
  }

  function drawHearts(lives) {
    for (let i = 0; i < 3; i++) {
      const x = FIELD.width - 40 - i * 44;
      const y = 42;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = i < lives ? '#e5382e' : 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
      ctx.bezierCurveTo(8, -14, 14, -4, 0, 10);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHud(world, best) {
    const { distance, score, lives, farmerGap } = world.state;
    const stage = currentStage(world);

    ctx.fillStyle = 'rgba(58, 28, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 76);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`SCORE ${Math.floor(score)}`, 20, 34);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(`BEST ${Math.floor(best)}`, 20, 60);

    // Escape progress: a bar from the farm to the woods.
    const barX = 330;
    const barW = 620;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`${stage.name}  ·  ${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m`, barX + barW / 2, 30);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(barX, 44, barW, 12);
    ctx.fillStyle = '#ffc93c';
    ctx.fillRect(barX, 44, (barW * distance) / ESCAPE_DISTANCE, 12);
    ctx.fillStyle = '#fff7e6';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('FARM', barX + 22, 66);
    ctx.fillText('WOODS', barX + barW - 28, 66);

    drawHearts(lives);

    // Farmer proximity: how close Bram is to grabbing the turkey.
    const closeness = 1 - farmerGap / FARMER.startGap;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('FARMER', 20, 104);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(96, 92, 180, 12);
    ctx.fillStyle = closeness > 0.66 ? '#e5382e' : closeness > 0.33 ? '#ff9a1c' : '#ffc93c';
    ctx.fillRect(96, 92, 180 * closeness, 12);
    if (closeness > 0.66) {
      ctx.fillStyle = '#ffb0a8';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText('HE IS RIGHT BEHIND YOU!', 286, 104);
    }
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(58, 28, 8, 0.82)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
  }

  function drawTitle(world, best) {
    const { time } = world.state;
    panel(240, 96, 800, 528);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc93c';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText('GOBBLE RUN', 640, 200);
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', 640, 246);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Farmer Bram is sharpening the carving knife. Run, Giblet, run!', 640, 284);

    // The turkey, mid-stride, on the title card.
    ctx.save();
    ctx.translate(640, 420);
    ctx.scale(1.6, 1.6);
    drawTurkey(ctx, { state: { ...world.turkey.state, x: 0, y: 0, runPhase: time * 6, hurtTimer: 0, ducking: false, onGround: true }, height: () => 58 }, {
      turkeyBody: '#8a5a2e', turkeyBelly: '#c98a4b', turkeyHead: '#d97b4f', wattle: '#e5382e',
      tailFeathers: ['#b34724', '#d2691e', '#e8a33c', '#8a5a2e', '#c96a2e'],
    });
    ctx.restore();

    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 24px system-ui, sans-serif';
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 520);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('SPACE / CLICK — jump (press again mid-air for a double jump)  ·  DOWN — duck', 640, 556);
    ctx.fillText('Grab corn, pie & golden feathers  ·  Dodge the oven, the knives & the mud', 640, 582);
    ctx.fillText('P — pause   ·   R — restart   ·   M — mute', 640, 608);
    if (best > 0) {
      ctx.fillStyle = '#ffc93c';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`Best: ${Math.floor(best)}`, 1020, 130);
      ctx.textAlign = 'center';
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 10, 4, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(440, 260, 400, 200);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('PAUSED', 640, 330);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Press P or Space to keep running', 640, 380);
    ctx.fillText('The farmer waits for no turkey.', 640, 410);
  }

  function drawOver(world, best) {
    const { ending, score } = world.state;
    const escaped = ending === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(40, 8, 4, 0.65)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(290, 130, 700, 460);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#8ae88a' : '#ff7a6e';
    ctx.font = 'bold 76px system-ui, sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 240);
    ctx.fillStyle = '#fff7e6';
    ctx.font = '24px system-ui, sans-serif';
    if (escaped) {
      ctx.fillText('Giblet burst through the back door and vanished', 640, 292);
      ctx.fillText('into the woods. No Thanksgiving dinner today!', 640, 324);
    } else {
      ctx.fillText('Farmer Bram caught Giblet by the tail feathers.', 640, 292);
      ctx.fillText('The oven was already warm…', 640, 324);
    }
    ctx.fillStyle = '#ffc93c';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`Score ${Math.floor(score)}   ·   ${Math.floor(world.state.distance)} m`, 640, 392);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '19px system-ui, sans-serif';
    const isBest = score >= best && score > 0;
    ctx.fillText(isBest ? 'A new best score!' : `Best score: ${Math.floor(best)}`, 640, 428);
    const blink = Math.floor(world.state.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#fff7e6';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 500);
    }
  }

  function draw(world, screen, best) {
    const stage = currentStage(world);
    const { time } = world.state;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      scroll += world.state.speed * (1 / 60);
    }
    drawSky(stage);
    drawSun(world.state.stageIndex, time);
    drawClouds(time);
    drawScenery(world.state.stageIndex, stage, time);
    drawGround(stage, time);

    for (const pickup of world.obstacles.pickups) drawPickup(ctx, pickup, stagePalette(stage));
    for (const obstacle of world.obstacles.list) drawObstacle(ctx, obstacle, stagePalette(stage), time);

    if (screen !== SCREEN_TITLE) {
      drawFarmer(ctx, world.farmer, world.state.farmerGap, world.turkey.state.x, stagePalette(stage));
    }
    drawTurkey(ctx, world.turkey, stagePalette(stage));

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(world, best);
    if (screen === SCREEN_TITLE) drawTitle(world, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawOver(world, best);
  }

  function stagePalette(stage) {
    return {
      text: '#fff7e6',
      turkeyBody: '#8a5a2e',
      turkeyBelly: '#c98a4b',
      turkeyHead: '#d97b4f',
      wattle: '#e5382e',
      tailFeathers: ['#b34724', '#d2691e', '#e8a33c', '#8a5a2e', '#c96a2e'],
      farmerShirt: '#4a7ab8',
      farmerOveralls: '#3a5a8a',
      farmerSkin: '#e8b88a',
      farmerHat: '#d9a441',
      knifeBlade: '#dfe6ee',
      knifeHandle: '#5a3a1e',
      ovenBody: '#3c3c46',
      ovenFire: '#ff7b1c',
      hay: '#e8b64c',
      fence: '#7a4a22',
      corn: '#f2c94c',
      pie: '#e88a4b',
      gold: '#ffc93c',
      danger: '#e5382e',
    };
  }

  return { draw };
}
