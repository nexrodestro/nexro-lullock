// The screens of Lullock: title, play, the breathing cue, and goodnight. Every screen is
// calm and unhurried — soft text, no flashing, no countdowns, nothing that startles. The
// HUD carries no score and no timer: only seven small moons that fill in as pieces settle,
// and one quiet line of text.
import { VIEW, PIECES, BREATH, CAPTIONS } from './config.js';
import { drawSky, drawStars, drawMoon, drawHills, drawRing, drawPiece, glow, RING } from './art.js';
import { alignment } from './puzzle.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_GOODNIGHT = 'goodnight';
export const SCREEN_PAUSED = 'paused';

/** Soft centred text, the only typeface the game needs. */
export function softText(ctx, text, x, y, size, colour, alpha, weight) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.font = `${weight || 300} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
}

/** The shared night scene behind every screen: sky, stars, moon, hills, ring. */
export function drawScene(ctx, world, palette, brightness) {
  drawSky(ctx, palette);
  drawStars(ctx, world.stars, world.dim.night, world.time);
  drawMoon(ctx, palette, 180, 80, 40, brightness);
  drawHills(ctx, palette, world.noise);
  drawRing(ctx, palette, world.puzzle, brightness);
}

/** The seven small moons that mark progress — filled as pieces settle. */
export function drawProgressMoons(ctx, palette, settled, x, y) {
  for (let i = 0; i < PIECES; i += 1) {
    const mx = x + i * 26 - (PIECES - 1) * 13;
    ctx.globalAlpha = i < settled ? 0.95 : 0.3;
    ctx.fillStyle = palette.piece;
    ctx.beginPath();
    ctx.arc(mx, y, 7, 0, Math.PI * 2);
    ctx.fill();
    if (i >= settled) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = palette.skyTop;
      ctx.beginPath();
      ctx.arc(mx + 3, y - 1, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, world, palette, brightness) {
  drawScene(ctx, world, palette, brightness);
  // A soft panel behind the title, clear of the ring, so it reads at a glance.
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = palette.skyTop;
  roundRect(ctx, 820, 150, 460, 190, 26);
  ctx.fill();
  ctx.globalAlpha = 1;
  softText(ctx, 'Lullock', 820, 118, 64, palette.text, 0.96, 300);
  softText(ctx, 'the bedtime puzzle that dims you to sleep', 820, 168, 21, palette.textSoft, 0.9);
  softText(ctx, 'Turn the dream piece slowly until it settles.', 820, 214, 18, palette.textSoft, 0.85);
  softText(ctx, 'Seven pieces. Then three slow breaths. Then sleep.', 820, 242, 18, palette.textSoft, 0.85);
  softText(ctx, '← → turn    ·    Space to settle    ·    click Begin', 820, 296, 17, palette.accent, 0.9);
  softText(ctx, 'Begin — click or press Space', 820, 330, 19, palette.piece, 0.95);
  // The piece waiting at the ring's centre, turning almost imperceptibly on its own.
  const piece = world.puzzle.hollows[0];
  drawPiece(ctx, piece.kind, RING.x, RING.y, 30, world.time * 0.05, palette.piece, 0.9 * brightness);
  softText(ctx, 'no score · no timer · no fail state', 1080, 452, 15, palette.textSoft, 0.7);
}

export function drawPlay(ctx, world, palette, brightness) {
  drawScene(ctx, world, palette, brightness);
  const puzzle = world.puzzle;
  const piece = puzzle.hollows[puzzle.current];
  // The piece the player is turning, at the ring's centre, glowing softly.
  if (piece) {
    glow(ctx, RING.x, RING.y, 74, palette.piece, 0.22 * brightness);
    drawPiece(ctx, piece.kind, RING.x, RING.y, 34, puzzle.angle + Math.PI / 2, palette.piece, 0.97);
    // A faint guide arc from the piece toward its hollow, so "where it fits" is visible.
    const diff = puzzle.targetAngle - puzzle.angle;
    const wrapped = Math.atan2(Math.sin(diff), Math.cos(diff));
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(RING.x, RING.y, 92, puzzle.angle + Math.PI / 2, puzzle.angle + Math.PI / 2 + wrapped);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Right-hand panel: progress moons, the quiet caption, and how close the piece is.
  // Everything sits inside the panel, so it stays readable as the night deepens.
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = palette.skyTop;
  roundRect(ctx, 1010, 200, 420, 230, 24);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawProgressMoons(ctx, palette, puzzle.settledCount, 1010, 140);
  const line = CAPTIONS[Math.min(puzzle.settledCount, CAPTIONS.length - 1)];
  softText(ctx, line, 1010, 180, 19, palette.text, 0.92);
  const close = 1 - alignment(puzzle);
  const warmth = close > 0.92 ? 'it feels right — settle it' : close > 0.7 ? 'getting warmer…' : 'turn slowly…';
  softText(ctx, warmth, 1010, 216, 17, palette.textSoft, 0.85);
  softText(ctx, `Turn ${Math.min(puzzle.settledCount + 1, PIECES)} of ${PIECES}`, 1010, 250, 16, palette.textSoft, 0.7);
  softText(ctx, 'the room dims as you settle · M sound · P pause', 1010, 284, 14, palette.textSoft, 0.6);
  if (world.missFlash > 0) {
    softText(ctx, 'not yet — turn a little more', 640, 440, 18, palette.textSoft, world.missFlash * 0.85);
  }
}

/** The breathing cue: one circle that grows as you breathe in and shrinks as you breathe out. */
export function drawBreathe(ctx, world, palette, brightness, breath) {
  drawScene(ctx, world, palette, brightness);
  // The finished ring glows softly behind the breath circle.
  const total = BREATH.inSeconds + BREATH.outSeconds;
  const phase = (breath.elapsed % total) / total;
  const inShare = BREATH.inSeconds / total;
  let radius;
  let label;
  if (phase < inShare) {
    const t = phase / inShare;
    radius = 46 + (150 - 46) * easeInOut(t);
    label = 'breathe in…';
  } else {
    const t = (phase - inShare) / (1 - inShare);
    radius = 150 - (150 - 46) * easeInOut(t);
    label = 'breathe out…';
  }
  const cx = 770;
  const cy = 215;
  glow(ctx, cx, cy, radius + 60, palette.accent, 0.16 * brightness);
  ctx.strokeStyle = palette.piece;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  softText(ctx, label, cx, cy, 30, palette.text, 0.95);
  const breathNumber = Math.min(Math.floor(breath.elapsed / total) + 1, BREATH.breaths);
  softText(ctx, `breath ${breathNumber} of ${BREATH.breaths}`, cx, cy + 178, 18, palette.textSoft, 0.85);
  softText(ctx, 'slow breaths in and out — the night is done', 640, 428, 17, palette.textSoft, 0.7);
  drawProgressMoons(ctx, palette, PIECES, 640, 456);
}

export function drawGoodnight(ctx, world, palette, brightness) {
  drawScene(ctx, world, palette, brightness);
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = palette.skyTop;
  roundRect(ctx, 800, 210, 520, 170, 26);
  ctx.fill();
  ctx.globalAlpha = 1;
  softText(ctx, 'Goodnight.', 800, 168, 52, palette.text, 0.97, 300);
  softText(ctx, 'The room is dim. The puzzle is done.', 800, 222, 20, palette.textSoft, 0.9);
  softText(ctx, 'Sleep well.', 800, 256, 20, palette.textSoft, 0.9);
  softText(ctx, 'Press R for another slow night', 800, 306, 17, palette.accent, 0.85);
  drawProgressMoons(ctx, palette, PIECES, 800, 348);
}

export function drawPaused(ctx, world, palette, brightness) {
  drawPlay(ctx, world, palette, brightness);
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = palette.skyTop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.globalAlpha = 1;
  softText(ctx, 'Paused — the night waits for you', 640, 220, 30, palette.text, 0.95);
  softText(ctx, 'Press P to go on, whenever you like', 640, 262, 18, palette.textSoft, 0.85);
}

function easeInOut(t) {
  return t * t * (3 - 2 * t);
}

function roundRect(ctx, cx, cy, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + r, cy - h / 2);
  ctx.arcTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2, r);
  ctx.arcTo(cx + w / 2, cy + h / 2, cx - w / 2, cy + h / 2, r);
  ctx.arcTo(cx - w / 2, cy + h / 2, cx - w / 2, cy - h / 2, r);
  ctx.arcTo(cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, r);
  ctx.closePath();
}
