// Sunset Oval GP — the deterministic screenshot scenes behind
// ?shot=start|play|end. Each one plays the real rules forward from a fresh
// world for a fixed number of steps, steered by an autopilot that chases a
// lookahead point on the centreline, so the frame is what a real race looks
// like and the same seed always gives the same frame.
import { TRACK } from './config.js';
import { EVENT_FINISH, circuitAngle, resetWorld, stepWorld } from './world.js';

const STEP = 1 / 60;
const MAX_PLAY_STEPS = 2000;
const MAX_END_STEPS = 4000;
const LOOKAHEAD = 0.22; // radians ahead on the centreline

function wrapAngle(d) {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}

// Steer toward a point ahead on the racing line; ease off the throttle while
// the car is pointed well away from it.
function autopilot(world) {
  const a = circuitAngle(world.x, world.y);
  const look = a - LOOKAHEAD;
  const tx = TRACK.cx + TRACK.midRx * Math.cos(look);
  const ty = TRACK.cy + TRACK.midRy * Math.sin(look);
  const want = Math.atan2(ty - world.y, tx - world.x);
  const diff = wrapAngle(want - world.heading);
  return {
    up: Math.abs(diff) < 0.6,
    down: false,
    left: diff < -0.05,
    right: diff > 0.05,
  };
}

// Set `world` to the named scene (start, play or end; any other name is
// start) and return the screen to draw over it.
export function stageShot(name, world) {
  resetWorld(world);
  if (name !== 'play' && name !== 'end') {
    return { screen: 'title', best: 0 };
  }
  // Skip the title and countdown: the race starts at GO.
  world.screen = 'play';
  world.lapStartTime = world.simTime;
  if (name === 'play') {
    // Mid-race: halfway through lap 2.
    for (let i = 0; i < MAX_PLAY_STEPS; i += 1) {
      stepWorld(world, autopilot(world));
      if (world.laps >= 1 && Math.abs(world.totalAngle) > 2 * Math.PI + Math.PI) break;
    }
    return { screen: 'play', best: world.bestLap };
  }
  for (let i = 0; i < MAX_END_STEPS; i += 1) {
    if (stepWorld(world, autopilot(world)) & EVENT_FINISH) break;
  }
  return { screen: 'finish', best: world.bestLap };
}
