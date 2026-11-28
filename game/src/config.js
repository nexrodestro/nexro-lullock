// Lullock tuning: every number that sets the pace, the palette and the dimming curve.
// Nothing here rushes: the piece turns slowly, the light falls slowly, the breaths are slow.
export const VIEW = { width: 1280, height: 480 };

// The puzzle: seven dream pieces, one per turn. Each piece is a soft shape with a notch;
// the ring holds seven matching hollows. The player turns the piece until it fits, then
// settles it. No score, no timer, no fail state.
export const PIECES = 7;
// Gentle turning speed: a full turn takes about 12 seconds of holding a key.
export const TURN_SPEED = Math.PI * 2 / 12;
// How close (radians) the piece must be to its hollow to settle.
export const SETTLE_TOLERANCE = 0.16;
// A settle that misses only nudges the piece back; nothing punishes.
export const NUDGE_STRENGTH = 0.9;

// The dimming curve: brightness and volume fall smoothly toward their night values as pieces
// settle. The light never jumps: it eases toward its target with a long time constant.
export const DIM = {
  startBrightness: 1.0,
  endBrightness: 0.34,
  startVolume: 1.0,
  endVolume: 0.22,
  // Seconds for the light to cover ~63% of the way to its new target after each settle.
  easeSeconds: 3.0,
  // The faintest the settled pieces ever glow, so the finished ring stays readable in the dark.
  settledGlow: 0.55,
};

// The closing breathing cue: three slow breaths, in for 4 seconds, out for 6.
export const BREATH = {
  breaths: 3,
  inSeconds: 4,
  outSeconds: 6,
};

// The palette, from the brighter dusk opening to the deep-night end. Every colour is a
// low-contrast dusk tone; the scene stays readable as it darkens because the pieces and the
// text brighten against the sky instead of fading with it.
export const PALETTE = {
  dusk: {
    skyTop: '#2e3a63', skyBottom: '#8d7ba8',
    hillFar: '#4a4a72', hillNear: '#3a3a5e',
    moon: '#f4e9c8', moonGlow: '#e8d9a8',
    star: '#e8e4f4', text: '#f2ecdf', textSoft: '#cfc6dd',
    ring: '#b9aed4', piece: '#f6e7b8', accent: '#a8c8d8',
  },
  night: {
    skyTop: '#0b0e22', skyBottom: '#232448',
    hillFar: '#161a33', hillNear: '#10132a',
    moon: '#e9dcb4', moonGlow: '#c9b98a',
    star: '#d8d4ea', text: '#e6dfc8', textSoft: '#a9a2c2',
    ring: '#6f6794', piece: '#e8d9a0', accent: '#7fa8b8',
  },
};

// The seven dream pieces, in the order they arrive. Each has its own soft shape, its own
// settling chime note, and its own quiet line for the caption under the ring.
export const PIECE_KINDS = [
  { kind: 'crescent', note: 523.25, line: 'the room grows softer' },
  { kind: 'star', note: 587.33, line: 'the day lets go, a little' },
  { kind: 'drop', note: 659.25, line: 'your shoulders drop, a little' },
  { kind: 'leaf', note: 698.46, line: 'the light thins, gently' },
  { kind: 'wave', note: 783.99, line: 'the house goes quiet' },
  { kind: 'feather', note: 880.00, line: 'almost there — eyes heavy' },
  { kind: 'moon', note: 1046.50, line: 'the last piece finds its place' },
];

// Soft captions that drift across the play screen, one per settled piece.
export const CAPTIONS = [
  'one slow puzzle, before sleep',
  'turn the piece. nothing hurries you.',
  'settle it when it feels right.',
  'the night deepens, a little at a time.',
  'no score. no timer. no fail.',
  'breathe with the room as it dims.',
  'the last turn. then rest.',
];
