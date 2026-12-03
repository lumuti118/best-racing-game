// Sunset Oval GP — boot and frame loop. Live play runs on requestAnimationFrame
// with the real clock; ?shot=start|play|end&seed=N renders one deterministic
// frame from the scripted scenes, for reproducible screenshots.
import { VIEW } from './config.js';
import { makeRng, scatterDecor } from './random.js';
import { countBeep, engineOff, engineSound, ensureAudio, finishFanfare, lapBeep } from './audio.js';
import { createInput, drivingInput } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import {
  EVENT_FINISH,
  EVENT_LAP,
  SCREEN_COUNTDOWN,
  SCREEN_FINISH,
  SCREEN_PLAY,
  SCREEN_TITLE,
  createWorld,
  resetWorld,
  startRace,
  stepWorld,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1) || 1;
const decor = scatterDecor(makeRng(seed), 90);
const world = createWorld();
const input = createInput(canvas);

// Exposed for play-testing: window.__game = { world, input }.
window.__game = { world, input };

const shot = params.get('shot');
if (shot) {
  // Deterministic screenshot state: no loop, no audio, one frame.
  const staged = stageShot(shot, world);
  world.screen = staged.screen;
  drawScene(ctx, world, decor);
} else {
  let last = performance.now();
  let lastCount = 3;
  let prevScreen = SCREEN_TITLE;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (input.pressedStart) {
      input.pressedStart = false;
      ensureAudio();
      if (world.screen === SCREEN_TITLE || world.screen === SCREEN_FINISH) startRace(world);
    }
    if (input.pressedRestart) {
      input.pressedRestart = false;
      ensureAudio();
      startRace(world);
    }
    if (world.screen === SCREEN_COUNTDOWN && world.countdown !== lastCount) {
      lastCount = world.countdown;
      countBeep(false);
    }
    const drive = drivingInput(input, world);
    // Fixed-step physics, at most 3 steps a frame so a slow frame cannot tunnel.
    let steps = Math.min(3, Math.max(1, Math.round(dt / (1 / 60))));
    let events = 0;
    while (steps > 0) {
      events |= stepWorld(world, drive);
      steps -= 1;
    }
    if (prevScreen === SCREEN_COUNTDOWN && world.screen === SCREEN_PLAY) {
      countBeep(true); // GO!
      lastCount = 3;
    }
    prevScreen = world.screen;
    if (events & EVENT_LAP) lapBeep();
    if (events & EVENT_FINISH) {
      finishFanfare();
      engineOff();
    }
    if (world.screen === SCREEN_PLAY) engineSound(world.speed, drive.up);
    else if (world.screen !== SCREEN_COUNTDOWN) engineOff();
    drawScene(ctx, world, decor);
    requestAnimationFrame(frame);
  }
  resetWorld(world);
  requestAnimationFrame(frame);
}
