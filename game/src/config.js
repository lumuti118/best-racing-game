// Sunset Oval GP — track and tuning constants.
// The game draws at 1280x720. The circuit is an oval: two concentric ellipses
// (outer asphalt edge, inner grass island) with the racing line between them.
export const VIEW = { width: 1280, height: 720 };

export const TRACK = {
  cx: 640,
  cy: 360,
  outerRx: 560,
  outerRy: 290,
  innerRx: 410,
  innerRy: 180,
  // Centreline of the road, the line the autopilot follows.
  midRx: 485,
  midRy: 235,
};

export const RACE = {
  laps: 3,
  // Start on the right-hand straight, nose pointing up the straight.
  startX: TRACK.cx + TRACK.midRx,
  startY: TRACK.cy,
  startHeading: -Math.PI / 2,
};

// Car physics, per fixed step (1/60 s).
export const CAR = {
  accel: 0.2,
  brake: 0.3,
  drag: 0.985,
  maxSpeedOn: 8.5,
  maxSpeedOff: 4.5,
  maxReverse: -3,
  turnRate: 0.04,
  length: 34,
  width: 18,
};

// Speed shown in the HUD: game units to km/h.
export const SPEED_KMH = 22;

export const COLORS = {
  grass: '#3f8f3a',
  grassDark: '#357a31',
  grassLight: '#4da344',
  asphalt: '#3c3f46',
  asphaltEdge: '#f5f5f5',
  centreDash: '#ffd60a',
  checkerDark: '#111111',
  checkerLight: '#ffffff',
  carBody: '#ff6d00',
  carStripe: '#fff3e0',
  carGlass: '#12324a',
  carTyre: '#16181d',
  hudPanel: 'rgba(10, 14, 20, 0.72)',
  hudText: '#ffffff',
  hudAccent: '#ffd60a',
  title: '#ffffff',
  subtitle: '#ffd60a',
};
