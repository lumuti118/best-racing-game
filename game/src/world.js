// Sunset Oval GP — race state and physics. One fixed step is 1/60 s.
// The world never reads the clock or Math.random: the caller advances it with
// step(), so a scripted run of N steps always lands on the same frame.
import { CAR, RACE, TRACK, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_COUNTDOWN = 'countdown';
export const SCREEN_PLAY = 'play';
export const SCREEN_FINISH = 'finish';

export const EVENT_LAP = 1;
export const EVENT_FINISH = 2;

const STEP = 1 / 60;
const COUNTDOWN_STEP = 0.75; // seconds per count: 3, 2, 1, GO

function wrapAngle(d) {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}

// True when a point sits on the asphalt ring.
export function onTrack(px, py) {
  const dx = px - TRACK.cx;
  const dy = py - TRACK.cy;
  const outer = (dx / TRACK.outerRx) ** 2 + (dy / TRACK.outerRy) ** 2;
  const inner = (dx / TRACK.innerRx) ** 2 + (dy / TRACK.innerRy) ** 2;
  return outer < 1 && inner > 1;
}

// The car's angle around the circuit, 0 at the start line, decreasing as the
// car runs the lap (y grows downward on screen).
export function circuitAngle(px, py) {
  return Math.atan2((py - TRACK.cy) / TRACK.outerRy, (px - TRACK.cx) / TRACK.outerRx);
}

export function createWorld() {
  return {
    x: RACE.startX,
    y: RACE.startY,
    heading: RACE.startHeading,
    speed: 0,
    laps: 0,
    totalAngle: 0,
    prevAngle: 0,
    done: false,
    finishTime: 0,
    simTime: 0,
    lapStartTime: 0,
    lapTimes: [],
    bestLap: 0,
    screen: SCREEN_TITLE,
    countdown: 0,
    countdownT: 0,
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.prevAngle = circuitAngle(world.x, world.y);
}

// Begin the 3-2-1 countdown: from the title, the finish screen, or mid-race
// (R restarts at any time).
export function startRace(world) {
  resetWorld(world);
  world.screen = SCREEN_COUNTDOWN;
  world.countdown = 3;
  world.countdownT = COUNTDOWN_STEP;
}

// One fixed step. `input` is {up, down, left, right}. Returns an event mask.
export function stepWorld(world, input) {
  world.simTime += STEP;

  if (world.screen === SCREEN_COUNTDOWN) {
    world.countdownT -= STEP;
    if (world.countdownT <= 0) {
      if (world.countdown > 1) {
        world.countdown -= 1;
        world.countdownT = COUNTDOWN_STEP;
      } else {
        world.countdown = 0;
        world.screen = SCREEN_PLAY;
        world.lapStartTime = world.simTime;
      }
    }
    return 0;
  }
  if (world.screen !== SCREEN_PLAY || world.done) return 0;

  if (input.up) world.speed += CAR.accel;
  if (input.down) world.speed -= CAR.brake;
  const on = onTrack(world.x, world.y);
  const max = on ? CAR.maxSpeedOn : CAR.maxSpeedOff;
  world.speed *= CAR.drag;
  if (world.speed > max) world.speed = max;
  if (world.speed < CAR.maxReverse) world.speed = CAR.maxReverse;

  if (Math.abs(world.speed) > 0.1) {
    // Steering bites harder the faster you go, but keeps a minimum bite at
    // low speed so the car can always turn away from a wall.
    const bite = Math.max(0.35, Math.min(1, Math.abs(world.speed) / 4));
    const turn = CAR.turnRate * bite * Math.sign(world.speed);
    if (input.left) world.heading -= turn;
    if (input.right) world.heading += turn;
  }
  world.x += Math.cos(world.heading) * world.speed;
  world.y += Math.sin(world.heading) * world.speed;

  // Screen edges: clamp the car onto the visible grass and let it slide
  // along them. No speed penalty — a car that slows to a crawl against a
  // wall cannot steer away, and getting stuck is worse than sliding.
  world.x = Math.min(Math.max(world.x, 12), VIEW.width - 12);
  world.y = Math.min(Math.max(world.y, 12), VIEW.height - 12);

  const angle = circuitAngle(world.x, world.y);
  world.totalAngle += wrapAngle(angle - world.prevAngle);
  world.prevAngle = angle;
  const newLaps = Math.floor(Math.abs(world.totalAngle) / (2 * Math.PI));
  if (newLaps > world.laps) {
    world.laps = newLaps;
    const lapTime = world.simTime - world.lapStartTime;
    world.lapTimes.push(lapTime);
    if (world.bestLap === 0 || lapTime < world.bestLap) world.bestLap = lapTime;
    world.lapStartTime = world.simTime;
    if (world.laps >= RACE.laps) {
      world.done = true;
      world.finishTime = world.lapTimes.reduce((a, b) => a + b, 0);
      world.screen = SCREEN_FINISH;
      return EVENT_LAP | EVENT_FINISH;
    }
    return EVENT_LAP;
  }
  return 0;
}
