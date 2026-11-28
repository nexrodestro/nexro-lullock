// Keyboard and mouse for Lullock: turning, settling, beginning, and nothing else.
// Left / A turns one way, Right / D the other; Space, Enter or a click settles the piece;
// M mutes, P pauses, R starts a new night. Dragging around the ring turns the piece too,
// at the same gentle pace — dragging fast never turns it fast.
export function createInput() {
  return {
    left: false,
    right: false,
    settlePressed: false,
    beginPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    dragAngle: null,
    dragActive: false,
  };
}

/** The turn direction the player is asking for right now: -1, 0 or 1. */
export function turnDirection(input) {
  if (input.left && !input.right) return -1;
  if (input.right && !input.left) return 1;
  return 0;
}

export function attachInput(input, canvas, callbacks) {
  const keyDown = (event) => {
    if (event.repeat) return;
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') input.left = true;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') input.right = true;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      input.settlePressed = true;
      if (callbacks.onAction) callbacks.onAction();
    }
    if (event.key === 'm' || event.key === 'M') {
      input.mutePressed = true;
      if (callbacks.onMute) callbacks.onMute();
    }
    if (event.key === 'p' || event.key === 'P') {
      input.pausePressed = true;
      if (callbacks.onPause) callbacks.onPause();
    }
    if (event.key === 'r' || event.key === 'R') {
      input.restartPressed = true;
      if (callbacks.onRestart) callbacks.onRestart();
    }
  };
  const keyUp = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') input.left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') input.right = false;
  };
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);

  // Dragging around the ring: the piece follows the pointer's angle, but never faster
  // than the gentle turning speed — the cap lives in the puzzle step, not here.
  const angleOf = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    return { x, y };
  };
  canvas.addEventListener('pointerdown', (event) => {
    input.dragActive = true;
    const p = angleOf(event);
    input.dragAngle = p;
    if (callbacks.onPointerDown) callbacks.onPointerDown(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragActive) return;
    input.dragAngle = angleOf(event);
  });
  canvas.addEventListener('pointerup', () => {
    input.dragActive = false;
    input.dragAngle = null;
  });
}
