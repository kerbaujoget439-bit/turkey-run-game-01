// Turkey Run — Thanksgiving Escape: tuning constants and stage plan.
// One job: every number the game balances on lives here, nowhere else.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 620;

export const ESCAPE_DISTANCE = 1200; // metres to the forest: reach it and the turkey escapes.
export const START_LIVES = 3;
export const TURKEY_X = 320; // the turkey's home column on screen; the world scrolls past it.

// The farmer's chase: he trails the turkey and closes in when the turkey
// dawdles or stumbles. Catch distance 0 means caught.
export const FARMER_CATCH_GAP = 46;
export const FARMER_BASE_SPEED = 118; // px per second of closing speed
export const FARMER_SEARCH_SPEED = 42; // slower while he is searching a haystack

// The three legs of the escape, each harder than the last.
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 400, sky: '#f6c453', ground: '#a4713b', knifeEvery: 2.6, ovenEvery: 9.5, speed: 240 },
  { name: 'THE BARN', from: 400, to: 800, sky: '#e8973a', ground: '#7d4f27', knifeEvery: 2.0, ovenEvery: 7.0, speed: 285 },
  { name: 'THE KITCHEN', from: 800, to: 1200, sky: '#d96b2b', ground: '#5e3a1e', knifeEvery: 1.5, ovenEvery: 5.0, speed: 330 },
];

export const CORN_SCORE = 25;
export const METRE_SCORE = 2;
export const HIDE_BONUS = 50;
export const KNIFE_DAMAGE_LIVES = 1;
export const OVEN_DAMAGE_LIVES = 1;
export const INVINCIBLE_SECONDS = 1.6;
export const HIDE_RADIUS = 90; // how close a haystack must be to hide in it
export const GRAVITY = 2600;
export const JUMP_SPEED = 980;
export const TURKEY_RUN_SPEED = 240;

// Deterministic staging for screenshots (?shot=start|play|end&seed=N).
export const SHOT_STAGES = ['start', 'play', 'end'];
