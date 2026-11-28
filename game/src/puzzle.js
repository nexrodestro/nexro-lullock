// The puzzle itself: one ring, seven hollows, one dream piece at a time.
// The player turns the piece slowly (never faster than TURN_SPEED) and settles it when its
// angle matches its hollow. A settle that misses only nudges the piece back toward where it
// was — there is no fail state, no lost life, no penalty of any kind.
import { PIECES, TURN_SPEED, SETTLE_TOLERANCE, NUDGE_STRENGTH, PIECE_KINDS } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_MISSED = 2;

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Deal a fresh night: seven hollows spread around the ring, each with its own piece. */
export function createPuzzle(rand) {
  const hollows = [];
  const base = rand() * Math.PI * 2;
  for (let i = 0; i < PIECES; i += 1) {
    // Hollows sit roughly evenly around the ring, with a gentle seeded wobble so no two
    // nights share the same layout.
    const angle = base + (i / PIECES) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    hollows.push({ angle, kind: PIECE_KINDS[i].kind, filled: false, settleFlash: 0 });
  }
  return {
    hollows,
    current: 0,
    // The piece starts a little way off its hollow, so the first turn is a real one.
    angle: hollows[0].angle + 1.1,
    targetAngle: hollows[0].angle,
    turning: 0,
    nudge: 0,
    settledCount: 0,
    done: false,
  };
}

/**
 * Advance the puzzle one step. `turn` is -1, 0 or 1 (the direction the player is turning).
 * Returns EVENT_SETTLED when a piece finds its hollow.
 */
export function stepPuzzle(puzzle, dt, turn) {
  puzzle.turning = turn;
  const target = puzzle.hollows[puzzle.current];
  if (!target) return 0;
  // The piece turns at a gentle pace and no faster, however hard the key is held.
  puzzle.angle += turn * TURN_SPEED * dt;
  // A missed settle leaves a soft nudge back toward the angle it had, then fades.
  if (puzzle.nudge !== 0) {
    puzzle.angle += puzzle.nudge * dt;
    puzzle.nudge *= Math.pow(0.02, dt);
    if (Math.abs(puzzle.nudge) < 0.01) puzzle.nudge = 0;
  }
  for (const hollow of puzzle.hollows) {
    if (hollow.settleFlash > 0) hollow.settleFlash = Math.max(0, hollow.settleFlash - dt / 2.5);
  }
  return 0;
}

/** How close the piece is to its hollow, 0 (aligned) to 1 (opposite). */
export function alignment(puzzle) {
  const target = puzzle.hollows[puzzle.current];
  if (!target) return 1;
  return Math.abs(angleDiff(puzzle.angle, target.angle)) / Math.PI;
}

/**
 * Try to settle the piece. Aligned within tolerance: the hollow fills, a soft flash marks
 * it, and the next piece arrives. Otherwise the piece is nudged gently back — a quiet
 * "not yet", never a failure.
 */
export function trySettle(puzzle) {
  const target = puzzle.hollows[puzzle.current];
  if (!target) return 0;
  const diff = Math.abs(angleDiff(puzzle.angle, target.angle));
  if (diff <= SETTLE_TOLERANCE) {
    target.filled = true;
    target.settleFlash = 1;
    puzzle.settledCount += 1;
    puzzle.current += 1;
    if (puzzle.current < PIECES) {
      const next = puzzle.hollows[puzzle.current];
      puzzle.targetAngle = next.angle;
      puzzle.angle = next.angle + 1.1;
    } else {
      puzzle.done = true;
    }
    return EVENT_SETTLED;
  }
  // Missed: a slow drift back toward the hollow, so the player feels where "right" is.
  puzzle.nudge = -Math.sign(angleDiff(puzzle.angle, target.angle)) * NUDGE_STRENGTH * 0.35;
  return EVENT_MISSED;
}

/** The piece the player is turning now, with its kind and its settling note. */
export function currentPiece(puzzle) {
  if (puzzle.current >= PIECES) return null;
  return PIECE_KINDS[puzzle.current];
}
