// The screenshot scenes behind ?shot=start|play|dim|breathe. Each one plays the real rules
// forward from a fresh world, steered by a slow autopilot that turns the piece toward its
// hollow and settles it when it is aligned, so the frame is what a real session looks like
// at that moment of the night — and the same seed always gives the same frame.
import { PIECES } from './config.js';
import { trySettle, EVENT_SETTLED } from './puzzle.js';
import { setDimProgress, stepDim } from './dim.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_BREATHE } from './render.js';

const SAMPLE = 1 / 30;
// The autopilot turns for a fixed number of steps, then settles; it plays the way a calm
// player would — slowly, and only when the piece is aligned.
const STEPS_PER_PIECE = 260;

function settleOnePiece(world) {
  for (let step = 0; step < STEPS_PER_PIECE; step += 1) {
    const puzzle = world.puzzle;
    const target = puzzle.hollows[puzzle.current];
    if (!target) break;
    const diff = Math.atan2(Math.sin(target.angle - puzzle.angle), Math.cos(target.angle - puzzle.angle));
    const turn = diff > 0.05 ? 1 : diff < -0.05 ? -1 : 0;
    puzzle.angle += turn * (Math.PI * 2 / 12) * SAMPLE;
    if (Math.abs(diff) < 0.1) {
      if (trySettle(world.puzzle) === EVENT_SETTLED) {
        setDimProgress(world.dim, world.puzzle.settledCount / PIECES);
        return true;
      }
    }
    stepDim(world.dim, SAMPLE);
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title, bright dusk. play: three pieces settled, mid-dim. dim: six pieces
 * settled, deep night. breathe: all seven settled, the breathing cue.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    for (let i = 0; i < 3; i += 1) settleOnePiece(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'dim') {
    for (let i = 0; i < 6; i += 1) settleOnePiece(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breathe') {
    for (let i = 0; i < PIECES; i += 1) settleOnePiece(world);
    return { screen: SCREEN_BREATHE };
  }
  return { screen: SCREEN_TITLE };
}
