// The art of Lullock: everything drawn by hand on the canvas — the dusk sky, the stars that
// fade in as the night deepens, the sleepy moon, the rolling hills, the ring of hollows and
// the seven soft dream pieces. One flat, calm, low-contrast style throughout; nothing has
// hard edges or bright flashes.
import { VIEW } from './config.js';

export const RING = { x: 430, y: 250, radius: 132, hollowRadius: 34 };

/** A soft radial glow that never has a hard edge. */
export function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** The sky: a vertical dusk gradient, deepening with the palette. */
export function drawSky(ctx, palette) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, palette.skyTop);
  g.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** Stars: they fade in as the night deepens, and twinkle slowly, never blink. */
export function drawStars(ctx, stars, night, time) {
  for (const star of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.35 + star.phase);
    ctx.globalAlpha = night * twinkle * star.brightness;
    ctx.fillStyle = '#e8e4f4';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The sleepy moon: a soft disc with closed, dreaming eyes and a faint halo. */
export function drawMoon(ctx, palette, x, y, radius, brightness) {
  glow(ctx, x, y, radius * 2.4, palette.moonGlow, 0.25 * brightness);
  ctx.fillStyle = palette.moon;
  ctx.globalAlpha = 0.92 * brightness + 0.08;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Closed eyes: two gentle downward curves. The moon is asleep already.
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const dx of [-radius * 0.34, radius * 0.34]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - radius * 0.08, radius * 0.16, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // A small, contented smile.
  ctx.beginPath();
  ctx.arc(x, y + radius * 0.28, radius * 0.18, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
}

/** Two rolling hills across the bottom of the scene, darker as the night deepens. */
export function drawHills(ctx, palette, noise) {
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 16) {
    ctx.lineTo(x, 396 + noise(x / VIEW.width) * 26);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 16) {
    ctx.lineTo(x, 436 + noise(x / VIEW.width + 0.6) * 20);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

/** One dream piece, drawn at the centre of the ring, turned to `angle`. */
export function drawPiece(ctx, kind, x, y, size, angle, colour, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  const s = size;
  ctx.beginPath();
  if (kind === 'crescent') {
    ctx.arc(0, 0, s, Math.PI * 0.25, Math.PI * 1.75);
    ctx.arc(s * 0.35, -s * 0.12, s * 0.82, Math.PI * 1.7, Math.PI * 0.3, true);
    ctx.closePath();
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  } else if (kind === 'drop') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.1, s * 0.7, s * 0.75, 0, s * 0.75);
    ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.85, -s * 0.1, 0, -s);
    ctx.closePath();
  } else if (kind === 'leaf') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.3, s * 0.9, s * 0.6, 0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.6, -s * 0.9, -s * 0.3, 0, -s);
    ctx.closePath();
    ctx.moveTo(0, -s * 0.8);
    ctx.lineTo(0, s * 0.8);
  } else if (kind === 'wave') {
    ctx.moveTo(-s, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.9, s * 0.1, -s * 0.9, s * 0.5, -s * 0.2);
    ctx.bezierCurveTo(s * 0.8, s * 0.3, s * 0.4, s * 0.9, 0, s * 0.5);
    ctx.bezierCurveTo(-s * 0.4, s * 0.1, -s * 0.7, s * 0.5, -s, 0);
    ctx.closePath();
  } else if (kind === 'feather') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.5, s * 0.75, s * 0.5, 0, s);
    ctx.bezierCurveTo(-s * 0.75, s * 0.5, -s * 0.8, -s * 0.5, 0, -s);
    ctx.closePath();
    ctx.moveTo(0, -s * 0.9);
    ctx.lineTo(0, s * 0.95);
  } else {
    // moon: a small crescent moon, the last piece of the night.
    ctx.arc(0, 0, s * 0.9, Math.PI * 0.3, Math.PI * 1.7);
    ctx.arc(s * 0.35, -s * 0.1, s * 0.72, Math.PI * 1.65, Math.PI * 0.35, true);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** The ring of hollows: a soft circle, seven hollows, settled ones glowing gently. */
export function drawRing(ctx, palette, puzzle, brightness) {
  const { x, y, radius } = RING;
  glow(ctx, x, y, radius + 70, palette.ring, 0.10 * brightness);
  ctx.strokeStyle = palette.ring;
  ctx.globalAlpha = 0.55 * brightness + 0.15;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (const hollow of puzzle.hollows) {
    const hx = x + Math.cos(hollow.angle) * radius;
    const hy = y + Math.sin(hollow.angle) * radius;
    if (hollow.filled) {
      // A settled piece glows softly forever, so the finished ring stays readable.
      glow(ctx, hx, hy, RING.hollowRadius + 16, palette.piece, 0.35 * brightness + 0.2 * hollow.settleFlash);
      drawPiece(ctx, hollow.kind, hx, hy, RING.hollowRadius * 0.62, hollow.angle + Math.PI / 2, palette.piece, 0.95);
    } else {
      ctx.strokeStyle = palette.ring;
      ctx.globalAlpha = 0.5 * brightness + 0.2;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.arc(hx, hy, RING.hollowRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      // A faint ghost of the shape that belongs here, so the player can see what fits.
      drawPiece(ctx, hollow.kind, hx, hy, RING.hollowRadius * 0.5, hollow.angle + Math.PI / 2, palette.ring, 0.28);
    }
  }
}
