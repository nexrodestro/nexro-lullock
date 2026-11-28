// The dimming curve: the heart of Lullock. As pieces settle, the scene's target brightness
// and volume fall from their dusk values to their night values — but the values the player
// actually sees and hears ease toward those targets with a long time constant, so the light
// and the sound never jump. A step change in target becomes a slow glide in reality.
import { DIM, PALETTE } from './config.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const mixed = ca.map((v, i) => Math.round(lerp(v, cb[i], t)));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

export function createDim() {
  return {
    // The eased values — what the scene actually renders at right now.
    brightness: DIM.startBrightness,
    volume: DIM.startVolume,
    // The targets — set by how many pieces have settled, chased slowly.
    targetBrightness: DIM.startBrightness,
    targetVolume: DIM.startVolume,
    // 0 at dusk, 1 at full night: drives the palette blend and the stars fading in.
    night: 0,
  };
}

/** Point the targets at a progress (0 = first turn, 1 = all seven settled). */
export function setDimProgress(dim, progress) {
  const p = Math.max(0, Math.min(1, progress));
  dim.targetBrightness = lerp(DIM.startBrightness, DIM.endBrightness, p);
  dim.targetVolume = lerp(DIM.startVolume, DIM.endVolume, p);
}

/** Ease the real values toward their targets. Called every frame; never a jump. */
export function stepDim(dim, dt) {
  const k = 1 - Math.exp(-dt / DIM.easeSeconds);
  dim.brightness += (dim.targetBrightness - dim.brightness) * k;
  dim.volume += (dim.targetVolume - dim.volume) * k;
  // Night is the same progress, eased the same way, for the palette blend.
  const nightTarget = 1 - (dim.targetBrightness - DIM.endBrightness) / (DIM.startBrightness - DIM.endBrightness);
  dim.night += (nightTarget - dim.night) * k;
}

/** The palette at the current moment of the night, blended dusk-to-night. */
export function currentPalette(dim) {
  const t = Math.max(0, Math.min(1, dim.night));
  const out = {};
  for (const key of Object.keys(PALETTE.dusk)) {
    out[key] = mixHex(PALETTE.dusk[key], PALETTE.night[key], t);
  }
  return out;
}

/** The overall light level to multiply the scene by (0.34 at full night, never black). */
export function lightLevel(dim) {
  return dim.brightness;
}
