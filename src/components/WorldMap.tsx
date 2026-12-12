'use client';
import { useEffect, useRef, useState } from 'react';
import { loadWorld, nationName, ownerOf, paintMap, type MapMode, type World } from '@/lib/mapImage';
import { PLAYER_ID } from '@/lib/constants';

interface Props {
  conquered?: number[];
  relations?: number[] | null;
  playerName: string;
  playerColor: string;
  focusPlayer?: number; // fly in to your country at this many times the whole-world zoom
  mode?: MapMode;
  selected?: number | null;
  onSelect?: (id: number) => void;
  className?: string;
}

const NONE: number[] = [];

export default function WorldMap({ conquered = NONE, relations = null, playerName, playerColor, focusPlayer, mode, selected, onSelect, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const view = useRef({ scale: 0, x: 0, y: 0, target: 0 });
  const [world, setWorld] = useState<World | null>(null);
  const [error, setError] = useState(false);
  const [hover, setHover] = useState('');
  const [tapped, setTapped] = useState(0);
  const base = useRef<HTMLCanvasElement | null>(null);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const live = useRef({ conquered, playerName, selected });
  live.current = { conquered, playerName, selected: selected ?? tapped };

  useEffect(() => { loadWorld().then(setWorld, () => setError(true)); }, []);
  useEffect(() => {
    if (world) base.current = paintMap(world, mode ?? (relations ? 'alliances' : 'political'), { conquered, relations, playerColor });
  }, [world, conquered, relations, playerColor, mode]);

  useEffect(() => {
    const canvas = ref.current;
    if (!world || !canvas) return;
    const ctx = canvas.getContext('2d')!;
    const me = world.nations[PLAYER_ID - 1];
    const v = view.current;
    let raf = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (t: number) => {
      const W = (canvas.width = canvas.clientWidth * devicePixelRatio);
      const H = (canvas.height = canvas.clientHeight * devicePixelRatio);
      const fit = Math.min(W / world.w, H / world.h); // the whole world, flat
      if (!v.scale) Object.assign(v, { scale: fit, x: world.w / 2, y: world.h / 2, target: focusPlayer ? fit * focusPlayer : 0 });
      if (v.target) {
        // fly in to the player's island
        const k = still ? 1 : 0.035;
        v.scale += (v.target - v.scale) * k;
        v.x += (me.x - v.x) * k * 2;
        v.y += (me.y - v.y) * k * 2;
        if (Math.abs(v.target - v.scale) < 0.05) v.target = 0;
      }
      v.scale = Math.max(fit, Math.min(fit * 40, v.scale));
      const keep = (at: number, size: number, shown: number) => (shown >= size ? size / 2 : Math.max(shown / 2, Math.min(size - shown / 2, at)));
      v.x = keep(v.x, world.w, W / v.scale);
      v.y = keep(v.y, world.h, H / v.scale);
      const sx = (x: number) => (x - v.x) * v.scale + W / 2;
      const sy = (y: number) => (y - v.y) * v.scale + H / 2;
      ctx.fillStyle = '#0e244a';
      ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = v.scale < 3;
      if (base.current) ctx.drawImage(base.current, sx(0), sy(0), world.w * v.scale, world.h * v.scale);
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      // sample the screen, so a big country is named where you are looking, not only at its centre
      const seen = new Map<number, [number, number][]>();
      const step = 28 * devicePixelRatio;
      for (let py = step / 2; py < H; py += step) for (let px = step / 2; px < W; px += step) {
        const wx = Math.floor(v.x + (px - W / 2) / v.scale), wy = Math.floor(v.y + (py - H / 2) / v.scale);
        const id = wx >= 0 && wx < world.w && wy >= 0 && wy < world.h ? world.ids[wy * world.w + wx] : 0;
        if (id) (seen.get(id) ?? seen.set(id, []).get(id)!).push([px, py]);
      }
      // every country gets its name; where two would collide, zooming in makes room for both
      const taken: [number, number, number, number][] = [];
      const picked = live.current.selected;
      const room = (id: number) => seen.get(id)?.length ?? 0;
      const first = (n: { id: number; px: number }) => (n.id === PLAYER_ID ? 3e9 : n.id === picked ? 2e9 : room(n.id) * 1e6 + n.px);
      for (const n of [...world.nations].sort((a, b) => first(b) - first(a))) {
        const isMe = n.id === PLAYER_ID;
        const chosen = picked === n.id;
        if (!isMe && ownerOf(n.id, live.current.conquered) === PLAYER_ID) continue;
        let x = sx(n.x), cy = sy(n.y);
        const spots = seen.get(n.id);
        if (!isMe && spots && spots.length >= 3) {
          const mx = spots.reduce((t, p) => t + p[0], 0) / spots.length, my = spots.reduce((t, p) => t + p[1], 0) / spots.length;
          [x, cy] = spots.reduce((best, p) => (Math.hypot(p[0] - mx, p[1] - my) < Math.hypot(best[0] - mx, best[1] - my) ? p : best));
        }
        if (x < -80 || x > W + 80 || cy < -20 || cy > H + 20) continue;
        const big = room(n.id);
        const size = (big >= 40 ? 19 : isMe || chosen || big >= 12 ? 15 : v.scale / devicePixelRatio > 3 ? 13 : 11) * devicePixelRatio;
        ctx.font = `700 ${size}px system-ui`;
        const name = nationName(n.id, live.current.playerName);
        const y = cy - (isMe ? 16 * devicePixelRatio : 0);
        const half = ctx.measureText(name).width / 2 + 2;
        const box: [number, number, number, number] = [x - half, y - size, x + half, y + 3];
        if (!isMe && !chosen && taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
        taken.push(box);
        ctx.lineWidth = 3.5 * devicePixelRatio;
        ctx.strokeStyle = 'rgba(5,10,25,.9)';
        ctx.fillStyle = isMe ? '#ffd76a' : '#fff';
        ctx.strokeText(name, x, y);
        ctx.fillText(name, x, y);
        if (isMe || chosen) {
          ctx.beginPath();
          ctx.arc(isMe ? sx(n.x + 0.5) : x, isMe ? sy(n.y + 0.5) : cy + 10 * devicePixelRatio, (9 + (still ? 0 : Math.sin(t / 300) * 3)) * devicePixelRatio, 0, Math.PI * 2);
          ctx.strokeStyle = isMe ? '#ffd76a' : '#fff';
          ctx.lineWidth = 2 * devicePixelRatio;
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      v.target = 0;
      v.scale *= Math.exp(-e.deltaY * 0.0015);
    };
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener('wheel', wheel); };
  }, [world, focusPlayer]);

  const pick = (e: React.PointerEvent) => {
    if (!world) return 0;
    const r = ref.current!.getBoundingClientRect();
    const v = view.current;
    const x = Math.floor(v.x + ((e.clientX - r.left - r.width / 2) * devicePixelRatio) / v.scale);
    const y = Math.floor(v.y + ((e.clientY - r.top - r.height / 2) * devicePixelRatio) / v.scale);
    for (let rad = 0; rad <= 3; rad++)
      for (let dy = -rad; dy <= rad; dy++)
        for (let dx = -rad; dx <= rad; dx++) {
          const id = world.ids[(y + dy) * world.w + x + dx];
          if (id) return id;
        }
    return 0;
  };
  const zoom = (k: number) => { view.current.target = 0; view.current.scale *= k; };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={ref}
        className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
        aria-label="World map"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          const g = drag.current;
          if (g) {
            const dx = e.clientX - g.x, dy = e.clientY - g.y;
            g.moved += Math.abs(dx) + Math.abs(dy);
            view.current.target = 0;
            view.current.x -= (dx * devicePixelRatio) / view.current.scale;
            view.current.y -= (dy * devicePixelRatio) / view.current.scale;
            g.x = e.clientX;
            g.y = e.clientY;
          } else {
            const id = pick(e);
            setHover(id ? nationName(ownerOf(id, conquered), playerName) : '');
          }
        }}
        onPointerUp={(e) => {
          if (drag.current && drag.current.moved < 8) {
            const id = pick(e);
            if (id) { const who = ownerOf(id, conquered); setTapped(who); setHover(nationName(who, playerName)); onSelect?.(who); }
          }
          drag.current = null;
        }}
      />
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-sm">
        {error ? 'Map failed to load. Reload the page.' : !world ? 'Drawing the world…' : hover || (tapped ? nationName(tapped, playerName) : 'Press any land to see its name')}
      </div>
      <div className="absolute bottom-3 right-3 flex flex-col gap-1">
        <button className="btn-ghost h-9 w-9 !p-0" onClick={() => zoom(1.5)} aria-label="Zoom in">+</button>
        <button className="btn-ghost h-9 w-9 !p-0" onClick={() => zoom(1 / 1.5)} aria-label="Zoom out">−</button>
        <button className="btn-ghost h-9 w-9 !p-0" onClick={() => zoom(0.001)} aria-label="Show the whole world" title="Whole world">⤢</button>
      </div>
    </div>
  );
}
