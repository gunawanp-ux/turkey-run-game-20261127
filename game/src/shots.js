// Staged scenes for screenshots: ?shot=start|play|caught|escaped (with &seed=N)
// arranges that scene instead of running the loop, paints it twice and sets
// window.__shotReady, so a screenshot is a real render of the game's own code.

import { FIELD } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function stageStart(world) {
  world.state.screen = SCREEN_TITLE;
  world.state.best = 1240;
  world.state.time = 1.2;
  world.turkey.state.runPhase = 3.5;
  return { screen: SCREEN_TITLE, best: 1240 };
}

function stagePlay(world) {
  world.start();
  world.state.distance = 412;
  world.state.score = 486;
  world.state.lives = 2;
  world.state.farmerGap = 96;
  world.state.time = 14.5;
  world.state.stageIndex = 1;
  // A busy mid-run moment: fence ahead, corn to grab, a knife about to fall.
  world.obstacles.list = [
    { kind: 'fence', x: 820, y: FIELD.groundY - 84, w: 46, h: 84, passed: false, hit: false },
    { kind: 'hay', x: 1000, y: FIELD.groundY - 58, w: 78, h: 58, passed: false, hit: false },
    {
      kind: 'knifeDrop', x: 620, y: FIELD.groundY - 86, w: 26, h: 86, vy: 0, landed: true,
      passed: false, hit: false, warn: 0,
    },
    {
      kind: 'knifeSwing', x: 1150, y: 0, w: 30, h: 94, passed: false, hit: false,
      pivotY: 96, length: 425, angle: -0.7, angularSpeed: 1.8,
    },
  ];
  world.obstacles.pickups = [
    { kind: 'corn', x: 560, y: FIELD.groundY - 70, w: 34, h: 34, taken: false, bob: 0.6 },
    { kind: 'corn', x: 610, y: FIELD.groundY - 70, w: 34, h: 34, taken: false, bob: 1.8 },
    { kind: 'feather', x: 700, y: FIELD.groundY - 190, w: 34, h: 34, taken: false, bob: 0.2 },
  ];
  world.turkey.state.runPhase = 2.2;
  world.farmer.runPhase = 4.1;
  return { screen: SCREEN_PLAY, best: 1240 };
}

function stageCaught(world) {
  world.start();
  world.state.distance = 588;
  world.state.score = 731;
  world.state.lives = 0;
  world.state.farmerGap = 0;
  world.state.time = 22.4;
  world.state.stageIndex = 2;
  world.state.screen = SCREEN_OVER;
  world.state.ending = 'caught';
  world.obstacles.list = [
    { kind: 'oven', x: 1060, y: FIELD.groundY - 118, w: 112, h: 118, passed: false, hit: false, flame: 1.1 },
  ];
  world.turkey.state.runPhase = 0;
  return { screen: SCREEN_OVER, best: 1240 };
}

function stageEscaped(world) {
  world.start();
  world.state.distance = 1000;
  world.state.score = 1486;
  world.state.lives = 2;
  world.state.farmerGap = 210;
  world.state.time = 48.2;
  world.state.stageIndex = 2;
  world.state.screen = SCREEN_OVER;
  world.state.ending = 'escaped';
  world.turkey.state.runPhase = 5.0;
  return { screen: SCREEN_OVER, best: 1240 };
}

/** Stage a scene on the given world and say which screen to paint it on. */
export function stageShot(name, world) {
  if (name === 'start') return stageStart(world);
  if (name === 'play') return stagePlay(world);
  if (name === 'caught') return stageCaught(world);
  if (name === 'escaped') return stageEscaped(world);
  return stageStart(world);
}
