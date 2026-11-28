// A small deterministic random source (mulberry32), so a seed always deals the same night:
// the same seven hollows, the same piece order, the same sky of stars.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A value-noise helper for the hills: smooth, seeded, and cheap.
export function makeNoise(rand) {
  const peaks = [];
  for (let i = 0; i < 16; i += 1) peaks.push(rand());
  const smooth = (t) => t * t * (3 - 2 * t);
  return function noise(x) {
    const scaled = x * 15;
    const i = Math.floor(scaled);
    const f = smooth(scaled - i);
    const a = peaks[i % 16];
    const b = peaks[(i + 1) % 16];
    return a + (b - a) * f;
  };
}
