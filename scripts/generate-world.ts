import { writeFileSync } from 'node:fs';
import { createNoise2D } from 'simplex-noise';
import { COUNTRIES } from '../src/data/countries.ts';
import { rng } from '../src/data/avatarParts.ts';

const W = 2048, H = 1024, PLAYER = 175;
const rand = rng(20261212);
const noise = createNoise2D(rand);
const fbm = (x: number, y: number) => noise(x / 130, y / 130) + noise(x / 55, y / 55) * 0.5 + noise(x / 22, y / 22) * 0.25 + noise(x / 9, y / 9) * 0.12;

// centre x, y, horizontal stretch
const CONTINENTS = [[330, 310, 1.35], [1500, 290, 1.7], [560, 720, 0.8], [900, 135, 3.2], [1040, 475, 1.45], [1180, 760, 1.3], [1745, 735, 1.45]];
const SEA = { x: 1040, y: 475, rx: 62, ry: 42 };
const areaTotal = COUNTRIES.reduce((s, c) => s + c.area, 0);
const quota = COUNTRIES.map((c) => Math.max(14, Math.round((c.area / areaTotal) * 560_000)));

const map = new Uint8Array(W * H);
const reserved = new Uint8Array(W * H); // sea + coastline gaps
const inSea = (x: number, y: number) => ((x - SEA.x) / SEA.rx) ** 2 + ((y - SEA.y) / SEA.ry) ** 2 < 1 + noise(x / 25, y / 25) * 0.25;

const neighbours = (i: number) => {
  const x = i % W, y = (i / W) | 0;
  const out = [y * W + ((x + 1) % W), y * W + ((x + W - 1) % W)];
  if (y > 0) out.push(i - W);
  if (y < H - 1) out.push(i + W);
  return out;
};

CONTINENTS.forEach(([cx, cy, stretch], ci) => {
  const members = COUNTRIES.filter((c) => c.continent === ci);
  const total = members.reduce((s, c) => s + quota[c.id - 1], 0);
  // the N best-scoring free cells become this continent's land
  const cells: [number, number][] = [];
  for (let y = 4; y < H - 4; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (map[i] || reserved[i] || (ci === 4 && inSea(x, y))) continue;
    const d = Math.hypot((x - cx) / stretch, y - cy);
    if (d > 420) continue;
    const r = Math.sqrt(total / Math.PI / stretch);
    cells.push([d / r - fbm(x, y) * 0.42, i]);
  }
  cells.sort((a, b) => a[0] - b[0]);
  const land = new Set(cells.slice(0, total).map((c) => c[1]));
  const list = [...land];

  // grow every nation from a seed, always advancing the one furthest behind its quota
  const size = new Map<number, number>(), frontier = new Map<number, number[]>();
  const seeds: number[] = [];
  const freeSeed = () => {
    let best = -1, bestD = -1;
    for (let t = 0; t < 60; t++) {
      const i = list[(rand() * list.length) | 0];
      if (map[i]) continue;
      const d = Math.min(1e9, ...seeds.map((s) => Math.hypot((s % W) - (i % W), ((s / W) | 0) - ((i / W) | 0))));
      if (d > bestD) { best = i; bestD = d; }
    }
    return best >= 0 ? best : list.find((i) => !map[i]) ?? -1;
  };
  const claim = (id: number, i: number) => {
    map[i] = id;
    size.set(id, (size.get(id) ?? 0) + 1);
    for (const n of neighbours(i)) if (land.has(n) && !map[n]) frontier.get(id)!.push(n);
  };
  for (const c of [...members].sort((a, b) => quota[b.id - 1] - quota[a.id - 1])) {
    frontier.set(c.id, []);
    const s = freeSeed();
    if (s >= 0) { seeds.push(s); claim(c.id, s); }
  }
  const active = new Set(members.map((c) => c.id));
  while (active.size) {
    let id = 0, low = Infinity;
    for (const k of active) { const ratio = (size.get(k) ?? 0) / quota[k - 1]; if (ratio < low) { low = ratio; id = k; } }
    if (low >= 1) break;
    const f = frontier.get(id)!;
    let next = -1;
    while (f.length) {
      // bias to older frontier cells keeps shapes compact but ragged
      const j = (rand() ** 2 * f.length) | 0;
      const i = f.splice(j, 1)[0];
      if (!map[i]) { next = i; break; }
    }
    if (next < 0) { next = freeSeed(); if (next < 0) { active.delete(id); continue; } }
    claim(id, next);
  }
  // leftovers join a neighbour, then keep a strip of water round the continent
  for (let pass = 0; pass < 6; pass++) for (const i of list) if (!map[i]) { const n = neighbours(i).find((j) => map[j]); if (n !== undefined) map[i] = map[n]; }
  for (const i of list) { const x = i % W, y = (i / W) | 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = (y + dy) * W + ((x + dx + W) % W); if (j >= 0 && j < W * H && !map[j]) reserved[j] = 1; } }
});

// the player's country: a small slice of the mainland on the inner shore of Continent 5, where nations meet
const PLAYER_PX = 90;
{
  const sizes = new Map<number, number>();
  for (const id of map) if (id) sizes.set(id, (sizes.get(id) ?? 0) + 1);
  const near = (i: number, r: number) => {
    const ids = new Set<number>(), x = i % W, y = (i / W) | 0;
    let water = 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const v = map[(y + dy) * W + x + dx]; if (v) ids.add(v); else water++; }
    return { ids: ids.size, water };
  };
  // coastal pixel of the inner sea with the most different nations around it
  let start = -1, best = -Infinity;
  for (let y = SEA.y - 110; y <= SEA.y + 110; y++) for (let x = SEA.x - 150; x <= SEA.x + 150; x++) {
    const i = y * W + x;
    if (!map[i] || !neighbours(i).some((n) => !map[n])) continue;
    const q = near(i, 8);
    const score = Math.min(q.ids, 3) * 1000 - Math.abs(q.water - 80) - Math.hypot(x - SEA.x, y - SEA.y);
    if (score > best) { best = score; start = i; }
  }
  const queue = [start], seen = new Set(queue);
  let n = 0;
  while (queue.length && n < PLAYER_PX) {
    const i = queue.shift()!;
    const id = map[i];
    if (id && sizes.get(id)! > 14) { sizes.set(id, sizes.get(id)! - 1); map[i] = PLAYER; n++; }
    for (const j of neighbours(i)) if (map[j] && !seen.has(j)) { seen.add(j); queue.push(j); }
  }
}

const acc = Array.from({ length: PLAYER + 1 }, () => ({ n: 0, x: 0, y: 0, pts: [] as number[] }));
map.forEach((id, i) => { if (id) { const a = acc[id]; a.n++; a.x += i % W; a.y += (i / W) | 0; a.pts.push(i); } });
const nations = acc.slice(1).map((a, k) => {
  if (!a.n) throw new Error(`nation ${k + 1} got no land`);
  const mx = a.x / a.n, my = a.y / a.n;
  // label point: the owned pixel nearest the average, so it always sits on land
  const p = a.pts.reduce((best, i) => (Math.hypot((i % W) - mx, ((i / W) | 0) - my) < Math.hypot((best % W) - mx, ((best / W) | 0) - my) ? i : best), a.pts[0]);
  const nb = new Set<number>();
  for (const i of a.pts) for (const j of neighbours(i)) if (map[j] && map[j] !== k + 1) nb.add(map[j]);
  return { id: k + 1, x: p % W, y: (p / W) | 0, px: a.n, nb: [...nb] };
});
writeFileSync('public/world.bin', map);
writeFileSync('public/world.json', JSON.stringify({ w: W, h: H, nations }));
writeFileSync('src/data/borders.json', JSON.stringify(nations[PLAYER - 1].nb));
const smallest = Math.min(...nations.slice(0, 174).map((n) => n.px));
console.log(`land ${nations.reduce((s, n) => s + n.px, 0)} px, smallest AI ${smallest} px, player ${nations[174].px} px, borders ${nations[174].nb.join(',')}, smaller nations ${nations.filter((n) => n.px < nations[174].px).length}`);
