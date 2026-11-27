// The world: the run's state, the stages, the farmer's gap, the score and the
// end of the run. It owns no drawing and no input; the loop drives it one
// fixed step at a time and reads its events.

import {
  ESCAPE_DISTANCE, FARMER, FIELD, LIVES, PICKUP, SCORES, SPAWN, SPEED, STAGES,
} from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer, stepFarmer } from './farmer.js';
import {
  createObstacles, resetObstacles, spawnObstacle, spawnPickup, stepObstacles,
} from './obstacles.js';

export const EVENT_NONE = 0;
export const EVENT_STUMBLE = 1;
export const EVENT_PICKUP = 2;
export const EVENT_FEATHER = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_JUMP = 32;
export const EVENT_LAND = 64;
export const EVENT_SLOWED = 128;

export function createWorld(random) {
  const turkey = createTurkey();
  const farmer = createFarmer();
  const obstacles = createObstacles(random);
  const state = {
    screen: 'title',
    distance: 0,
    score: 0,
    lives: LIVES,
    farmerGap: FARMER.startGap,
    stageIndex: 0,
    speed: SPEED.start,
    time: 0,
    /** 'caught', 'escaped' or null, once the run ends. */
    ending: null,
    /** The run's best score so far (set by the loop). */
    best: 0,
    spawnTimer: 1.0,
    pickupTimer: 1.4,
    /** Seconds the turkey is invulnerable after a stumble. */
    invulnerable: 0,
  };

  function stageFor(distance) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i++) {
      if (distance < STAGES[i].until) {
        index = i;
        break;
      }
      index = STAGES.length - 1;
    }
    return index;
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.farmerGap = FARMER.startGap;
    state.stageIndex = 0;
    state.speed = SPEED.start;
    state.time = 0;
    state.ending = null;
    state.spawnTimer = 0.9;
    state.pickupTimer = 1.2;
    state.invulnerable = 0;
    turkey.reset();
    resetObstacles(obstacles);
  }

  function start() {
    reset();
    state.screen = 'play';
  }

  /**
   * One fixed step of play. `ducking` is whether a duck key is held; `jumped`
   * is true when the player pressed jump this step. Returns an event mask.
   */
  function step(dt, ducking, jumped) {
    if (state.screen !== 'play') return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;

    if (jumped) {
      const result = turkey.jump();
      if (result === 'jump') events |= EVENT_JUMP;
      else if (result === 'double') events |= EVENT_JUMP;
    }
    const landed = turkey.step(dt, ducking);
    if (landed === 'land') events |= EVENT_LAND;
    if (state.invulnerable > 0) state.invulnerable -= dt;

    // The world scrolls faster the further the turkey gets.
    state.speed = Math.min(SPEED.max, SPEED.start + state.distance * SPEED.perMetre);
    const metresThisStep = (state.speed * dt) / 28;
    state.distance += metresThisStep;
    state.score += metresThisStep * SCORES.metre;
    state.stageIndex = stageFor(state.distance);

    // The farmer recovers ground slowly while the turkey runs clean.
    state.farmerGap = Math.min(FARMER.startGap, state.farmerGap + FARMER.recoverPerSecond * dt);
    stepFarmer(farmer, dt, state.speed);

    // Spawn obstacles and pickups ahead of the screen.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
      const interval = SPAWN.intervalStart + (SPAWN.intervalEnd - SPAWN.intervalStart) * progress;
      spawnObstacle(obstacles, state.stageIndex, FIELD.width + 60);
      state.spawnTimer = interval + random.range(0, SPAWN.intervalJitter);
    }
    state.pickupTimer -= dt;
    if (state.pickupTimer <= 0) {
      spawnPickup(obstacles, FIELD.width + 40);
      state.pickupTimer = PICKUP.interval + random.range(0, PICKUP.intervalJitter);
    }

    // Collisions, unless the turkey is still flashing from the last hit.
    const obstacleEvents = stepObstacles(obstacles, dt, state.speed, turkey.box());
    if (obstacleEvents.points > 0) {
      state.score += obstacleEvents.points;
      events |= EVENT_PICKUP;
    }
    if (obstacleEvents.feather) {
      state.farmerGap = Math.min(FARMER.startGap, state.farmerGap + FARMER.featherPushBack);
      events |= EVENT_FEATHER;
    }
    if (obstacleEvents.slowed) {
      state.farmerGap = Math.max(0, state.farmerGap - 26);
      events |= EVENT_SLOWED;
    }
    if (obstacleEvents.stumbled && state.invulnerable <= 0) {
      state.lives -= 1;
      state.farmerGap = Math.max(0, state.farmerGap - FARMER.stumbleCloses);
      state.invulnerable = 1.4;
      turkey.stumble();
      events |= EVENT_STUMBLE;
      if (state.lives <= 0 || state.farmerGap <= 0) {
        state.screen = 'over';
        state.ending = 'caught';
        return events | EVENT_CAUGHT;
      }
    }

    if (state.distance >= ESCAPE_DISTANCE) {
      state.distance = ESCAPE_DISTANCE;
      state.screen = 'over';
      state.ending = 'escaped';
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  /** A title-screen amble: the turkey runs in place, no obstacles, no farmer. */
  function stepTitle(dt) {
    state.time += dt;
    turkey.step(dt, false);
    stepFarmer(farmer, dt, SPEED.start * 0.6);
  }

  return {
    state, turkey, farmer, obstacles,
    reset, start, step, stepTitle, stageFor,
  };
}

/** The stage the turkey is in right now, for the HUD and the backdrop. */
export function currentStage(world) {
  return STAGES[world.state.stageIndex];
}
