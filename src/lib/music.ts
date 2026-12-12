// A small generated score (no audio files): slow chords with a harp-like line on top.
import { useStore } from '@/store/game';

// D - Bm - G - A, two octaves of each chord
const CHORDS = [[146.83, 185, 220], [123.47, 146.83, 185], [98, 123.47, 146.83], [110, 138.59, 164.81]];
const BAR = 4;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bar = 0;

const wanted = () => { const s = useStore.getState(); return !s.muted && !s.musicOff && !document.hidden; };

function note(freq: number, at: number, len: number, peak: number, type: OscillatorType) {
  const o = ctx!.createOscillator(), g = ctx!.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + Math.min(1.2, len / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(master!);
  o.start(at);
  o.stop(at + len + 0.05);
}

function tick() {
  if (!wanted()) return;
  const t = ctx!.currentTime + 0.05, chord = CHORDS[bar % CHORDS.length];
  for (const f of chord) { note(f, t, BAR + 0.6, 0.035, 'triangle'); note(f * 2, t, BAR + 0.6, 0.012, 'sine'); }
  [0, 1, 2, 1].forEach((n, i) => note(chord[(n + (bar % 3)) % 3] * 4, t + i * (BAR / 4), 1.1, 0.018, 'sine'));
  bar++;
}

/** Browsers only allow sound after a click, so call this from one. Safe to call again. */
export function startMusic() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.connect(ctx.destination);
  const follow = () => master!.gain.setTargetAtTime(wanted() ? 1 : 0, ctx!.currentTime, 0.15);
  useStore.subscribe(follow);
  document.addEventListener('visibilitychange', follow);
  follow();
  tick();
  setInterval(tick, BAR * 1000);
}
