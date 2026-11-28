// Lullock's loop: one slow session, from title to puzzle to breathing cue to goodnight.
// The state machine is small on purpose — title, play, breathe, goodnight, paused — and the
// dimming curve runs through all of them, so the light only ever falls, never jumps.
import { VIEW, PIECES, BREATH, PIECE_KINDS } from './config.js';
import { mulberry32, makeNoise } from './random.js';
import { createPuzzle, stepPuzzle, trySettle, EVENT_SETTLED, EVENT_MISSED } from './puzzle.js';
import { createDim, setDimProgress, stepDim, currentPalette, lightLevel } from './dim.js';
import { createAudio, startAudio, stepAudio, setAudioLevel, playSettleChime, playSoftMiss, playBreathTone, toggleMute } from './audio.js';
import { createInput, attachInput, turnDirection } from './input.js';
import { drawTitle, drawPlay, drawBreathe, drawGoodnight, drawPaused, SCREEN_TITLE, SCREEN_PLAY, SCREEN_BREATHE, SCREEN_GOODNIGHT, SCREEN_PAUSED } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function seedFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : 7;
}

function createWorld(seed) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: rand() * VIEW.width,
      y: rand() * 330,
      size: 0.6 + rand() * 1.4,
      brightness: 0.4 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
    });
  }
  return {
    seed,
    time: 0,
    screen: SCREEN_TITLE,
    puzzle: createPuzzle(rand),
    dim: createDim(),
    noise: makeNoise(mulberry32(seed + 101)),
    stars,
    audio: createAudio(),
    missFlash: 0,
    breath: { elapsed: 0, tonePlayed: -1 },
    pausedFrom: null,
  };
}

let world = createWorld(seedFromQuery());
const input = createInput();

function setScreen(screen) {
  world.screen = screen;
  const lines = {
    [SCREEN_TITLE]: 'Lullock. One slow puzzle before sleep. Press Space to begin.',
    [SCREEN_PLAY]: 'Turn the dream piece slowly. Settle it when it feels right.',
    [SCREEN_BREATHE]: 'Breathe in slowly. Breathe out slowly. Three breaths.',
    [SCREEN_GOODNIGHT]: 'Goodnight. The room is dim. Sleep well.',
    [SCREEN_PAUSED]: 'Paused. The night waits for you.',
  };
  status.textContent = lines[screen] || '';
}

/** The dimming follows the pieces: each settled piece deepens the night a seventh. */
function syncDim() {
  const progress = world.puzzle.settledCount / PIECES;
  setDimProgress(world.dim, progress);
  setAudioLevel(world.audio, world.dim.targetVolume);
}

function beginSession() {
  startAudio(world.audio);
  setScreen(SCREEN_PLAY);
}

function settle() {
  const result = trySettle(world.puzzle);
  if (result === EVENT_SETTLED) {
    // The settled piece's own note, from its kind in the config.
    const settledIndex = world.puzzle.settledCount - 1;
    playSettleChime(world.audio, PIECE_KINDS[settledIndex].note);
    syncDim();
    if (world.puzzle.done) {
      // The last piece settles, the room holds its dim for a slow moment, then breathes.
      setTimeout(() => {
        if (world.screen === SCREEN_PLAY) {
          world.breath = { elapsed: 0, tonePlayed: -1 };
          setScreen(SCREEN_BREATHE);
        }
      }, 1800);
    }
  } else if (result === EVENT_MISSED) {
    playSoftMiss(world.audio);
    world.missFlash = 1;
  }
}

function restart() {
  const seed = world.seed;
  world = createWorld(seed);
  syncDim();
  setScreen(SCREEN_TITLE);
}

attachInput(input, canvas, {
  onAction: () => {
    if (world.screen === SCREEN_TITLE) beginSession();
    else if (world.screen === SCREEN_PLAY) settle();
    else if (world.screen === SCREEN_GOODNIGHT) restart();
  },
  onMute: () => {
    startAudio(world.audio);
    toggleMute(world.audio);
  },
  onPause: () => {
    if (world.screen === SCREEN_PLAY) {
      world.pausedFrom = SCREEN_PLAY;
      setScreen(SCREEN_PAUSED);
    } else if (world.screen === SCREEN_PAUSED) {
      setScreen(world.pausedFrom || SCREEN_PLAY);
    }
  },
  onRestart: () => restart(),
  onPointerDown: (x, y) => {
    startAudio(world.audio);
    if (world.screen === SCREEN_TITLE) beginSession();
  },
});

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
}
window.addEventListener('resize', resize);
resize();

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  world.time += dt;
  if (world.missFlash > 0) world.missFlash = Math.max(0, world.missFlash - dt / 2);

  if (world.screen === SCREEN_PLAY) {
    // Dragging around the ring turns the piece toward the pointer, at the same gentle pace.
    let turn = turnDirection(input);
    if (input.dragActive && input.dragAngle) {
      const dx = input.dragAngle.x - 430;
      const dy = input.dragAngle.y - 250;
      const pointerAngle = Math.atan2(dy, dx);
      const diff = Math.atan2(Math.sin(pointerAngle - world.puzzle.angle), Math.cos(pointerAngle - world.puzzle.angle));
      turn = diff > 0.08 ? 1 : diff < -0.08 ? -1 : 0;
    }
    stepPuzzle(world.puzzle, dt, turn);
    stepDim(world.dim, dt);
    stepAudio(world.audio, dt);
  } else if (world.screen === SCREEN_BREATHE) {
    stepDim(world.dim, dt);
    stepAudio(world.audio, dt);
    world.breath.elapsed += dt;
    const total = BREATH.inSeconds + BREATH.outSeconds;
    const breathIndex = Math.floor(world.breath.elapsed / total);
    if (breathIndex !== world.breath.tonePlayed && breathIndex < BREATH.breaths) {
      world.breath.tonePlayed = breathIndex;
      playBreathTone(world.audio, 0);
    }
    if (world.breath.elapsed >= BREATH.breaths * total) {
      setScreen(SCREEN_GOODNIGHT);
    }
  } else {
    stepDim(world.dim, dt);
    stepAudio(world.audio, dt);
  }

  const palette = currentPalette(world.dim);
  const brightness = lightLevel(world.dim);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world, palette, brightness);
  else if (world.screen === SCREEN_PLAY) drawPlay(ctx, world, palette, brightness);
  else if (world.screen === SCREEN_BREATHE) drawBreathe(ctx, world, palette, brightness, world.breath);
  else if (world.screen === SCREEN_GOODNIGHT) drawGoodnight(ctx, world, palette, brightness);
  else if (world.screen === SCREEN_PAUSED) drawPaused(ctx, world, palette, brightness);
  requestAnimationFrame(frame);
}

// ?shot= staging for screenshots: each scene plays the real rules forward from a fresh
// world, so the frame is what a real session looks like at that moment of the night.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  world.screen = staged.screen;
  syncDim();
  // Let the dimming ease most of the way to its target before the shot is taken.
  for (let i = 0; i < 240; i += 1) stepDim(world.dim, 1 / 30);
  if (staged.screen === SCREEN_BREATHE) {
    // Mid-way through the first slow breath, the circle half-grown.
    world.breath.elapsed = 2.2;
  }
}
setScreen(world.screen);
requestAnimationFrame(frame);
