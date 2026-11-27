// Gobble Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Distance in metres the turkey must cover to escape into the woods. */
export const ESCAPE_DISTANCE = 1000;

/** The turkey always runs at this x; the world scrolls past it. */
export const TURKEY_X = 260;

export const TURKEY = {
  width: 76,
  height: 58,
  duckHeight: 34,
  jumpVelocity: 1080,
  gravity: 2900,
  /** A second jump in mid-air, smaller than the first. */
  doubleJumpVelocity: 880,
};

export const FARMER = {
  /** Gap in pixels between the farmer's hands and the turkey when the run starts. */
  startGap: 210,
  /** How much closer the farmer gets on every stumble. */
  stumbleCloses: 78,
  /** How far the farmer is pushed back by a golden feather. */
  featherPushBack: 55,
  /** The gap slowly grows back while the turkey runs clean. */
  recoverPerSecond: 9,
  width: 84,
  height: 128,
};

export const LIVES = 3;

/** World scroll speed in pixels per second, growing with distance. */
export const SPEED = {
  start: 330,
  perMetre: 0.22,
  max: 640,
};

/** Seconds between obstacle spawns, shrinking as the run goes on. */
export const SPAWN = {
  intervalStart: 1.15,
  intervalEnd: 0.55,
  intervalJitter: 0.35,
};

/** Seconds between pickups. */
export const PICKUP = { interval: 1.9, intervalJitter: 0.9 };

/** The three legs of the escape: farmyard, barn and cornfield, then the kitchen. */
export const STAGES = [
  { name: 'THE FARMYARD', until: 300, skyTop: '#f7b733', skyBottom: '#fc4a1a', ground: '#8a5a2b', grass: '#c98a2e' },
  { name: 'BARN & CORNFIELD', until: 650, skyTop: '#e8933c', skyBottom: '#b8452a', ground: '#7a4a22', grass: '#a86f1f' },
  { name: 'THE KITCHEN', until: ESCAPE_DISTANCE, skyTop: '#5a3a52', skyBottom: '#2e1f2e', ground: '#4a2f28', grass: '#6b4a3a' },
];

export const SCORES = { corn: 10, pie: 25, feather: 50, metre: 1 };

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';

export const PALETTE = {
  text: '#fff7e6',
  darkText: '#3a2410',
  muted: '#ffd9a0',
  panel: 'rgba(58, 28, 8, 0.82)',
  panelBorder: '#ffb347',
  danger: '#e5382e',
  gold: '#ffc93c',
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
};
