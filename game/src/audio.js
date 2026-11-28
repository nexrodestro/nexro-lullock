// The sound of Lullock: a slow synth pad, soft settling chimes, and a breath tone for the
// closing cue. Everything is synthesized with WebAudio — no audio files, no network — and
// everything fades rather than stops. The volume follows the dimming curve, so the room
// quiets exactly as gradually as it darkens.
import { BREATH } from './config.js';

export function createAudio() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    padOscillators: [],
    muted: false,
    // The volume the dimming curve asks for right now (0..1); applied smoothly.
    level: 1,
    targetLevel: 1,
    started: false,
  };
}

/** Start the audio graph. Called on the first user gesture, as browsers require. */
export function startAudio(audio) {
  if (audio.started) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  audio.ctx = ctx;
  audio.master = ctx.createGain();
  audio.master.gain.value = 0;
  audio.master.connect(ctx.destination);
  // The pad: three slow detuned triangle waves a fifth apart, through a low-pass filter,
  // breathing almost inaudibly. It never changes chord — change would startle.
  audio.padGain = ctx.createGain();
  audio.padGain.gain.value = 0.05;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  audio.padGain.connect(filter);
  filter.connect(audio.master);
  const notes = [130.81, 196.0, 261.63];
  for (const freq of notes) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * 6;
    osc.connect(audio.padGain);
    osc.start();
    audio.padOscillators.push(osc);
  }
  // The pad swells in over eight slow seconds, never all at once.
  audio.master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 8);
  audio.started = true;
}

/** Ease the master level toward what the dimming curve asks for. */
export function stepAudio(audio, dt) {
  if (!audio.ctx || !audio.master) return;
  const k = 1 - Math.exp(-dt / 3.0);
  audio.level += (audio.targetLevel - audio.level) * k;
  const value = audio.muted ? 0 : audio.level * 0.5;
  audio.master.gain.setTargetAtTime(value, audio.ctx.currentTime, 0.4);
}

/** Set the volume the dimming curve asks for (0.22 at full night, never silent mid-session). */
export function setAudioLevel(audio, level) {
  audio.targetLevel = Math.max(0, Math.min(1, level));
}

/** A soft settling chime: the piece's note and its fifth, decaying slowly. */
export function playSettleChime(audio, note) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  for (const [freq, gain] of [[note, 0.16], [note * 1.5, 0.08]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(now);
    osc.stop(now + 3.4);
  }
}

/** A missed settle: one low, warm hum that fades — a "not yet", not a buzz. */
export function playSoftMiss(audio) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 98;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.07, now + 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  osc.connect(g);
  g.connect(audio.master);
  osc.start(now);
  osc.stop(now + 1.5);
}

/** The breath tone: a single soft sine that rises as you breathe in and falls as you breathe out. */
export function playBreathTone(audio, phase) {
  // phase: 0..1 across one full breath (in, then out).
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const inShare = BREATH.inSeconds / (BREATH.inSeconds + BREATH.outSeconds);
  const total = BREATH.inSeconds + BREATH.outSeconds;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  if (phase < inShare) {
    osc.frequency.linearRampToValueAtTime(330, now + total * inShare);
    osc.frequency.linearRampToValueAtTime(220, now + total);
  } else {
    osc.frequency.linearRampToValueAtTime(220, now + total * (1 - inShare));
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.06, now + 0.8);
  g.gain.setValueAtTime(0.06, now + total - 0.8);
  g.gain.linearRampToValueAtTime(0, now + total);
  osc.connect(g);
  g.connect(audio.master);
  osc.start(now);
  osc.stop(now + total + 0.1);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
