'use client';
import { useRef, useState } from 'react';
import Flag from './Flag';
import { COLORS, hex, type FlagSpec, type Stroke } from '@/data/flagCatalog';

const PENS = ['white', 'black', 'red', 'orange', 'gold', 'green', 'sky', 'navy', 'purple', 'pink', 'brown', 'silver'].filter((c) => c in COLORS);

/** Flag preview the player can draw on, or drag the emblem around. */
export default function FlagStudio({ spec, onChange }: { spec: FlagSpec; onChange: (patch: Partial<FlagSpec>) => void }) {
  const [tool, setTool] = useState<'move' | 'draw' | 'fill'>('move');
  const [pen, setPen] = useState('white');
  const [width, setWidth] = useState(6);
  const [live, setLive] = useState<Stroke | null>(null);
  const down = useRef(false);
  const strokes = spec.strokes ?? [];

  const point = (e: React.PointerEvent): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number, hi: number) => Math.round(Math.max(0, Math.min(hi, v)));
    return [clamp(((e.clientX - r.left) / r.width) * 300, 300), clamp(((e.clientY - r.top) / r.height) * 200, 200)];
  };
  const finish = () => {
    down.current = false;
    if (live) onChange({ strokes: [...strokes, live].slice(-80) });
    setLive(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`touch-none select-none ${tool === 'move' ? 'cursor-grab' : 'cursor-crosshair'}`}
        aria-label="Flag canvas"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = true;
          const [x, y] = point(e);
          if (tool === 'move') onChange({ at: [x, y] });
          else setLive({ d: `M${x} ${y}l0.1 0`, c: pen, w: width, fill: tool === 'fill' });
        }}
        onPointerMove={(e) => {
          if (!down.current) return;
          const [x, y] = point(e);
          if (tool === 'move') onChange({ at: [x, y] });
          else setLive((s) => s && { ...s, d: `${s.d}L${x} ${y}` });
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <Flag spec={live ? { ...spec, strokes: [...strokes, live] } : spec} width="100%" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button className="chip" aria-pressed={tool === 'move'} onClick={() => setTool('move')}>✋ Drag emblem</button>
        <button className="chip" aria-pressed={tool === 'draw'} onClick={() => setTool('draw')}>✏️ Draw</button>
        <button className="chip" aria-pressed={tool === 'fill'} onClick={() => setTool('fill')}>🖌️ Draw shape</button>
      </div>
      {tool !== 'move' && (
        <div className="card flex flex-col gap-2 p-3">
          <div className="flex flex-wrap gap-2">
            {PENS.map((c) => <button key={c} aria-label={`${c} pen`} aria-pressed={pen === c} onClick={() => setPen(c)} className="h-8 w-8 rounded-full border-2 border-white/25 aria-pressed:scale-110 aria-pressed:border-gold aria-pressed:ring-2 aria-pressed:ring-gold" style={{ background: hex(c) }} />)}
            <input type="color" aria-label="Custom pen colour" value={hex(pen)} onChange={(e) => setPen(e.target.value)} />
          </div>
          <label className="text-sm font-bold text-gold">Pen size<input type="range" min={2} max={30} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full accent-gold" /></label>
        </div>
      )}
      <div className="flex gap-2">
        <button className="btn-ghost flex-1" disabled={!strokes.length} onClick={() => onChange({ strokes: strokes.slice(0, -1) })}>↶ Undo drawing</button>
        <button className="btn-ghost flex-1" disabled={!strokes.length} onClick={() => onChange({ strokes: [] })}>🧽 Clear</button>
        <button className="btn-ghost flex-1" disabled={!spec.at} onClick={() => onChange({ at: undefined })}>Re-centre</button>
      </div>
    </div>
  );
}
