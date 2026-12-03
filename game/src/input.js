// Sunset Oval GP — keyboard and pointer input. Arrows or WASD drive the car;
// a click (or tap) starts the race and restarts it after the finish. While
// the pointer is held down the car steers toward it and accelerates.
export function createInput(canvas) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    pointerDown: false,
    pointerX: 0,
    pointerY: 0,
    pressedStart: false,
    pressedRestart: false,
  };

  const keyMap = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  window.addEventListener('keydown', (event) => {
    const field = keyMap[event.code];
    if (field) {
      input[field] = true;
      event.preventDefault();
    }
    if (event.code === 'Enter' || event.code === 'Space') input.pressedStart = true;
    if (field === 'up') input.pressedStart = true; // ↑ both starts the race and accelerates
    if (event.code === 'KeyR') input.pressedRestart = true;
  });
  window.addEventListener('keyup', (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = false;
  });

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
  canvas.addEventListener('pointerdown', (event) => {
    const pos = pointerPosition(event);
    input.pointerDown = true;
    input.pointerX = pos.x;
    input.pointerY = pos.y;
    input.pressedStart = true;
  });
  window.addEventListener('pointermove', (event) => {
    if (!input.pointerDown) return;
    const pos = pointerPosition(event);
    input.pointerX = pos.x;
    input.pointerY = pos.y;
  });
  window.addEventListener('pointerup', () => {
    input.pointerDown = false;
  });
  return input;
}

// Fold the pointer into the driving input: while held, the car accelerates
// and steers toward the pointer's position relative to the car.
export function drivingInput(input, world) {
  const drive = { up: input.up, down: input.down, left: input.left, right: input.right };
  if (input.pointerDown) {
    drive.up = true;
    const dx = input.pointerX - world.x;
    const dy = input.pointerY - world.y;
    const want = Math.atan2(dy, dx);
    let diff = want - world.heading;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    if (diff < -0.08) drive.left = true;
    else if (diff > 0.08) drive.right = true;
  }
  return drive;
}
