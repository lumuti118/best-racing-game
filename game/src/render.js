// Sunset Oval GP — all drawing. One canvas, no images: every visual is
// drawn from the world state, so the screenshots are the game itself.
import { CAR, COLORS, RACE, SPEED_KMH, TRACK, VIEW } from './config.js';
import { SCREEN_COUNTDOWN, SCREEN_FINISH, SCREEN_PLAY, SCREEN_TITLE, onTrack } from './world.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

// The checkered start/finish band across the road at the start line.
function drawFinishLine(ctx) {
  const x0 = TRACK.cx + TRACK.innerRx;
  const x1 = TRACK.cx + TRACK.outerRx;
  const cols = 12;
  const rows = 2;
  const cw = (x1 - x0) / cols;
  const ch = 9;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? COLORS.checkerLight : COLORS.checkerDark;
      ctx.fillRect(x0 + c * cw, TRACK.cy - ch + r * ch, cw, ch);
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x0, TRACK.cy - ch, x1 - x0, ch * rows);
}

function drawDecor(ctx, decor) {
  for (const d of decor) {
    if (d.kind === 'tuft') {
      ctx.fillStyle = d.shade < 0.5 ? COLORS.grassDark : COLORS.grassLight;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.kind === 'bush') {
      ctx.fillStyle = '#2c6b28';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a8a34';
      ctx.beginPath();
      ctx.arc(d.x - d.size * 0.25, d.y - d.size * 0.25, d.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Tree: dark canopy with a lighter crown and a trunk dot.
      ctx.fillStyle = '#1f5c1c';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f7d29';
      ctx.beginPath();
      ctx.arc(d.x, d.y - d.size * 0.2, d.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTrack(ctx) {
  // Asphalt ring.
  ctx.fillStyle = COLORS.asphalt;
  ellipse(ctx, TRACK.cx, TRACK.cy, TRACK.outerRx, TRACK.outerRy);
  ctx.fill();
  // Infield grass island.
  ctx.fillStyle = COLORS.grass;
  ellipse(ctx, TRACK.cx, TRACK.cy, TRACK.innerRx, TRACK.innerRy);
  ctx.fill();
  // Edge lines.
  ctx.strokeStyle = COLORS.asphaltEdge;
  ctx.lineWidth = 5;
  ellipse(ctx, TRACK.cx, TRACK.cy, TRACK.outerRx - 3, TRACK.outerRy - 3);
  ctx.stroke();
  ellipse(ctx, TRACK.cx, TRACK.cy, TRACK.innerRx + 3, TRACK.innerRy + 3);
  ctx.stroke();
  // Dashed centre line.
  ctx.strokeStyle = COLORS.centreDash;
  ctx.lineWidth = 4;
  ctx.setLineDash([26, 22]);
  ellipse(ctx, TRACK.cx, TRACK.cy, TRACK.midRx, TRACK.midRy);
  ctx.stroke();
  ctx.setLineDash([]);
  drawFinishLine(ctx);
}

function drawCar(ctx, world) {
  const speed = Math.abs(world.speed);
  ctx.save();
  ctx.translate(world.x, world.y);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(3, 4, CAR.length * 0.55, CAR.width * 0.55, world.heading, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(world.heading);
  // Speed streaks behind the car when it is really moving.
  if (speed > 7 && world.screen === SCREEN_PLAY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const y = -10 + i * 10;
      ctx.beginPath();
      ctx.moveTo(-CAR.length * 0.7 - i * 6, y);
      ctx.lineTo(-CAR.length * 0.7 - i * 6 - 26, y);
      ctx.stroke();
    }
  }
  // Wheels.
  ctx.fillStyle = COLORS.carTyre;
  const wx = 10;
  const wy = 10;
  ctx.fillRect(wx - 5, -wy - 3, 10, 6);
  ctx.fillRect(wx - 5, wy - 3, 10, 6);
  ctx.fillRect(-wx - 5, -wy - 3, 10, 6);
  ctx.fillRect(-wx - 5, wy - 3, 10, 6);
  // Body.
  ctx.fillStyle = COLORS.carBody;
  roundedRect(ctx, -CAR.length / 2, -CAR.width / 2, CAR.length, CAR.width, 6);
  ctx.fill();
  // Nose.
  ctx.fillStyle = '#ff8f3d';
  roundedRect(ctx, CAR.length / 2 - 8, -CAR.width / 2 + 3, 8, CAR.width - 6, 3);
  ctx.fill();
  // Racing stripe.
  ctx.fillStyle = COLORS.carStripe;
  ctx.fillRect(-CAR.length / 2 + 4, -2.5, CAR.length - 8, 5);
  // Windshield.
  ctx.fillStyle = COLORS.carGlass;
  roundedRect(ctx, 2, -CAR.width / 2 + 3, 9, CAR.width - 6, 3);
  ctx.fill();
  ctx.restore();
}

function formatTime(t) {
  const minutes = Math.floor(t / 60);
  const seconds = t - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, '0')}`;
}

function drawHud(ctx, world) {
  const raceTime = world.done
    ? world.finishTime
    : world.screen === SCREEN_PLAY
      ? world.simTime - world.lapStartTime + world.lapTimes.reduce((a, b) => a + b, 0)
      : 0;
  const lap = Math.min(world.laps + 1, RACE.laps);
  ctx.fillStyle = COLORS.hudPanel;
  roundedRect(ctx, 18, 16, 340, 172, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 30px Arial, sans-serif';
  ctx.fillText(`LAP ${lap}/${RACE.laps}`, 36, 56);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = '700 30px Arial, sans-serif';
  ctx.fillText(`${Math.round(Math.abs(world.speed) * SPEED_KMH)} km/h`, 36, 96);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '400 22px Arial, sans-serif';
  ctx.fillText(`TIME ${formatTime(raceTime)}`, 36, 128);
  if (world.bestLap > 0) {
    ctx.fillStyle = '#bfe3ff';
    ctx.fillText(`BEST ${formatTime(world.bestLap)}`, 36, 160);
  }
  // Off-track warning.
  if (world.screen === SCREEN_PLAY && !onTrack(world.x, world.y)) {
    ctx.fillStyle = '#ff5252';
    ctx.font = '700 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFF TRACK — SLOW!', VIEW.width / 2, 120);
  }
}

function dimOverlay(ctx, alpha) {
  ctx.fillStyle = `rgba(8, 10, 16, ${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawTitle(ctx) {
  dimOverlay(ctx, 0.55);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.title;
  ctx.font = '900 96px Arial, sans-serif';
  ctx.fillText('SUNSET OVAL GP', VIEW.width / 2, 280);
  ctx.fillStyle = COLORS.subtitle;
  ctx.font = '700 36px Arial, sans-serif';
  ctx.fillText('MATAHARI CIRCUIT  •  3 LAPS', VIEW.width / 2, 340);
  ctx.fillStyle = COLORS.title;
  ctx.font = '400 30px Arial, sans-serif';
  ctx.fillText('Press ↑ or click to race', VIEW.width / 2, 430);
  ctx.font = '400 24px Arial, sans-serif';
  ctx.fillStyle = '#d7dee8';
  ctx.fillText('↑ accelerate   ← → steer   ↓ brake   •   R restart', VIEW.width / 2, 480);
}

function drawCountdown(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = '900 180px Arial, sans-serif';
  ctx.fillText(world.countdown > 0 ? String(world.countdown) : 'GO!', VIEW.width / 2, 400);
}

function drawFinish(ctx, world) {
  dimOverlay(ctx, 0.6);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = '900 88px Arial, sans-serif';
  ctx.fillText('FINISH!', VIEW.width / 2, 270);
  ctx.fillStyle = COLORS.title;
  ctx.font = '700 44px Arial, sans-serif';
  ctx.fillText(`TOTAL  ${formatTime(world.finishTime)}`, VIEW.width / 2, 350);
  ctx.font = '400 32px Arial, sans-serif';
  ctx.fillText(`BEST LAP  ${formatTime(world.bestLap)}`, VIEW.width / 2, 410);
  ctx.fillStyle = '#d7dee8';
  ctx.font = '400 28px Arial, sans-serif';
  ctx.fillText('Press R or click to race again', VIEW.width / 2, 480);
}

// Draw one frame of the game.
export function drawScene(ctx, world, decor) {
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawDecor(ctx, decor);
  drawTrack(ctx);
  drawCar(ctx, world);
  drawHud(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx);
  else if (world.screen === SCREEN_COUNTDOWN) drawCountdown(ctx, world);
  else if (world.screen === SCREEN_FINISH) drawFinish(ctx, world);
}
