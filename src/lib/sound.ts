// Tiny synthesized sound kit: no audio files, so nothing to license.
import { useStore } from '@/store/game';

let ctx: AudioContext | null = null;
const audio = () => {
  if (typeof window === 'undefined' || useStore.getState().muted) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

function tone(freq: number, at: number, len: number, gain = 0.08, type: OscillatorType = 'sine', slide = 0) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

function noise(len: number, gain: number, freq: number, at = 0) {
  const c = audio();
  if (!c) return;
  const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'bandpass';
  f.frequency.value = freq;
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(f).connect(g).connect(c.destination);
  src.start(c.currentTime + at);
}

export const sfx = {
  click: () => tone(520, 0, 0.07, 0.05, 'triangle'),
  stamp: () => { tone(110, 0, 0.16, 0.25, 'square', 0.5); noise(0.09, 0.3, 900); },
  paper: () => noise(0.35, 0.18, 3200),
  cheer: () => { noise(2.2, 0.35, 1200); noise(1.8, 0.2, 2400, 0.2); [523, 659, 784].forEach((f, i) => tone(f, 0.1 + i * 0.12, 0.4, 0.05)); },
  boo: () => { noise(1.6, 0.25, 320); tone(180, 0, 1.2, 0.08, 'sawtooth', 0.6); },
  anthem: () => [[392, 0], [523, 0.22], [659, 0.44], [784, 0.66], [659, 1.0], [784, 1.2]].forEach(([f, t]) => { tone(f, t, 0.5, 0.07, 'triangle'); tone(f / 2, t, 0.5, 0.05); }),
  bad: () => [330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.35, 0.08, 'triangle')),
};
