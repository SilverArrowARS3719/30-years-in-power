import { createNoise2D, createNoise3D } from 'simplex-noise';
import { countryById } from '@/data/countries';
import { rng } from '@/data/avatarParts';
import { hex } from '@/data/flagCatalog';
import { PLAYER_ID } from './constants';
import { stance } from './sim';

export interface World { w: number; h: number; ids: Uint8Array; nations: { id: number; x: number; y: number; px: number; nb?: number[] }[] }
export type MapMode = 'earth' | 'political' | 'alliances';
export interface MapState { conquered: number[]; relations: number[] | null; playerColor: string }

let cache: Promise<World> | null = null;
export const loadWorld = () =>
  (cache ??= Promise.all([
    fetch('/world.bin').then((r) => r.arrayBuffer()),
    fetch('/world.json').then((r) => r.json()),
  ]).then(([buf, meta]) => ({ ...meta, ids: new Uint8Array(buf) }) as World).catch((e) => { cache = null; throw e; }));

export const nationName = (id: number, playerName: string) => (id === PLAYER_ID ? playerName || 'Your country' : countryById(id).name);
export const ownerOf = (id: number, conquered: number[]) => (conquered.includes(id) ? PLAYER_ID : id);

function hsl(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}
type RGB = [number, number, number];
const YOU: RGB = [255, 204, 51];
const mix = (a: RGB, b: RGB, t: number): RGB => { const k = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

/** How far each sea pixel is from land, up to `max`. */
function shoreDistance({ w, h, ids }: World, max: number) {
  const dist = new Uint8Array(w * h).fill(max);
  let edge: number[] = [];
  for (let i = 0; i < ids.length; i++) if (ids[i]) { dist[i] = 0; edge.push(i); }
  for (let d = 1; d < max; d++) {
    const next: number[] = [];
    for (const i of edge) for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < ids.length && dist[j] > d) { dist[j] = d; next.push(j); }
    edge = next;
  }
  return dist;
}

/** A satellite-style picture of the planet. Noise is sampled on the sphere, so the globe has no seam. */
let earth: HTMLCanvasElement | null = null;
function paintEarth(world: World) {
  if (earth) return earth;
  const { w, h, ids } = world;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const noise = createNoise3D(rng(12));
  const shore = shoreDistance(world, 14);
  for (let y = 0; y < h; y++) {
    const theta = (y / h) * Math.PI, lat = Math.abs(0.5 - y / h) * 2, sin = Math.sin(theta), cz = Math.cos(theta);
    for (let x = 0; x < w; x++) {
      const i = y * w + x, phi = (x / w) * Math.PI * 2;
      const px = Math.cos(phi) * sin, pz = Math.sin(phi) * sin;
      const n = (f: number) => noise(px * f, cz * f, pz * f);
      const rough = n(9) * 0.55 + n(23) * 0.3 + n(61) * 0.15;
      let c: RGB;
      if (!ids[i]) {
        const d = shore[i] / 14;
        c = mix([52, 140, 168], [16, 66, 122], d * 2.2);
        c = mix(c, [6, 24, 62], d * 1.3 - 0.45 + n(4) * 0.25);
        if (lat + n(14) * 0.05 > 0.86) c = mix(c, [214, 230, 240], (lat - 0.84) * 12);
      } else {
        const wet = n(3.1) + n(11) * 0.4;
        const high = n(5) * 0.7 + rough * 0.6;
        c = mix([96, 148, 66], [38, 98, 52], wet + 0.2); // grass to forest
        c = mix(c, [205, 176, 112], (-wet - 0.05) * 2.6 * (1 - lat)); // deserts in dry warm belts
        c = mix(c, [128, 134, 104], (lat - 0.55) * 5); // tundra
        c = mix(c, [131, 108, 86], (high - 0.3) * 3); // highlands
        c = mix(c, [240, 244, 248], (high - 0.62) * 5 + (lat - 0.76) * 9); // snow and ice
        if (shore[i - 2] || shore[i + 2] || shore[i - 2 * w] || shore[i + 2 * w]) c = mix(c, [212, 196, 148], 0.55);
        const k = 1 + rough * 0.22;
        c = [c[0] * k, c[1] * k, c[2] * k];
      }
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return (earth = canvas);
}

/** White sea, black land: makes only the oceans shine on the globe. */
export function oceanMask(world: World) {
  const canvas = document.createElement('canvas');
  canvas.width = world.w / 2;
  canvas.height = world.h / 2;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const i = (y * canvas.width + x) * 4, v = world.ids[y * 2 * world.w + x * 2] ? 0 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const toRgb = (c: string): RGB => { const n = parseInt(hex(c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export function paintMap(world: World, mode: MapMode, state: MapState): HTMLCanvasElement {
  const { w, h, ids } = world;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (mode === 'earth') ctx.drawImage(paintEarth(world), 0, 0);
  const img = mode === 'earth' ? ctx.getImageData(0, 0, w, h) : ctx.createImageData(w, h);
  const d = img.data;
  const noise = createNoise2D(rng(7));
  const colors: RGB[] = [[0, 0, 0]];
  for (let id = 1; id <= PLAYER_ID; id++) {
    const rel = state.relations?.[id - 1] ?? 0;
    const side = stance(rel);
    colors[id] = id === PLAYER_ID ? YOU
      : mode === 'alliances' ? (side === 'friend' ? mix([46, 160, 80], [0, 235, 100], (rel - 10) / 60) : side === 'foe' ? mix([180, 60, 55], [255, 30, 30], (-rel - 10) / 60) : [128, 136, 156])
      : hsl((id * 137.508) % 360, 0.42, 0.46 + (id % 3) * 0.06);
  }
  const owner = new Uint8Array(ids.length);
  for (let i = 0; i < ids.length; i++) owner[i] = ids[i] && ownerOf(ids[i], state.conquered);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, id = owner[i];
      // your land is always bright gold with a white edge, never mistaken for water
      const mine = id === PLAYER_ID && [-1, 1, -w, w].some((o) => owner[i + o] !== PLAYER_ID);
      const border = id !== 0 && ((owner[i + 1] !== 0 && owner[i + 1] !== id) || (owner[i + w] !== 0 && owner[i + w] !== id));
      let c: RGB | null = null;
      if (mine) c = [255, 255, 255];
      else if (mode === 'earth') {
        if (id === PLAYER_ID) c = YOU;
        else if (border) c = mix([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], [255, 255, 255], 0.38);
      } else if (!id) {
        const coast = [-2, 2, -2 * w, 2 * w, -w - 1, -w + 1, w - 1, w + 1].some((o) => ids[i + o]);
        c = coast ? [38, 92, 142] : [14, 36 + noise(x / 40, y / 40) * 6, 74 + noise(x / 11, y / 11) * 8];
      } else if (border) c = [20, 22, 34];
      else {
        const k = 1 + (noise(x / 40, y / 40) * 0.6 + noise(x / 11, y / 11) * 0.4) * 0.1;
        c = [colors[id][0] * k, colors[id][1] * k, colors[id][2] * k];
      }
      if (!c) continue;
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
