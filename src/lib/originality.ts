import { hex, parseFlag, type FlagSpec } from '../data/flagCatalog.ts';

const FILLER = /\b(the|of|republic|kingdom|united|states?|commonwealth|federation|union|free|democratic|islands?|isles?|coast)\b/g;

export function normalizeName(s: string) {
  const base = s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const stripped = base.replace(FILLER, ' ').replace(/[^a-z0-9]/g, '');
  return stripped || base.replace(/[^a-z0-9]/g, '');
}

function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

export const similarity = (a: string, b: string) => {
  const x = normalizeName(a), y = normalizeName(b);
  if (!x || !y) return 0;
  return 1 - distance(x, y) / Math.max(x.length, y.length);
};

/** Closest name in the list if >= threshold similar. `exact` means identical after normalising. */
export function similarName(name: string, list: string[], threshold = 0.8) {
  let best: { name: string; score: number } | null = null;
  for (const n of list) {
    const score = similarity(name, n);
    if (score >= threshold && (!best || score > best.score)) best = { name: n, score };
  }
  return best && { name: best.name, exact: best.score === 1 };
}

function lab(c: string) {
  const n = parseInt(hex(c).slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s > 0.04045 ? ((s + 0.055) / 1.055) ** 2.4 : s / 12.92;
  });
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const near = (a: string, b: string) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i])) < 28;

/** True if two flags would look like the same flag. */
export function flagsAlike(a: FlagSpec, b: FlagSpec) {
  if (a.pattern !== b.pattern || a.strokes?.length || a.at) return false; // drawn or rearranged flags are the player's own
  if (a.colors.length !== b.colors.length || !a.colors.every((c, i) => near(c, b.colors[i]))) return false;
  if (a.emblem === 'none' && b.emblem === 'none') return true;
  return a.emblem === b.emblem && near(a.emblemColor, b.emblemColor) && a.pos === b.pos && a.count === b.count;
}

export const similarFlag = <T extends { name: string; flag: FlagSpec }>(spec: FlagSpec, list: T[]) =>
  list.find((c) => flagsAlike(spec, c.flag))?.name ?? null;

export { parseFlag };
