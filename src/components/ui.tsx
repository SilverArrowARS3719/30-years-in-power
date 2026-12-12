'use client';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Avatar from './Avatar';
import { avatarFromLook } from '@/data/avatarParts';
import { advisorById, type AdvisorOption } from '@/data/advisors';
import { useSlot } from '@/store/game';
import { describe } from '@/lib/gov';
import type { Effects, Game } from '@/lib/sim';

export const advisorSpec = (a: AdvisorOption) => avatarFromLook(a.look, a.gender, a.age, 12);

export function Advisor({ children, className = '' }: { children: ReactNode; className?: string }) {
  const profile = useSlot()?.profile;
  const who = advisorById(profile?.advisorId);
  const name = profile?.advisorName?.trim() || who.name;
  const spec = useMemo(() => advisorSpec(who), [who]);
  return (
    <div className={`card flex items-center gap-3 p-3 ${className}`}>
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-gold bg-[#26386b]">
        <Avatar spec={spec} crop="head" className="h-full w-full" label={`${name}, your chief of staff`} />
      </div>
      <div className="min-w-0 text-sm leading-relaxed">
        <div className="font-bold text-gold">{name} · Chief of Staff</div>
        {children}
      </div>
    </div>
  );
}

export function Particles({ kind }: { kind: 'confetti' | 'rain' }) {
  const bits = useMemo(() => Array.from({ length: kind === 'rain' ? 90 : 140 }, () => ({ x: Math.random() * 100, d: Math.random() * 2, t: (kind === 'rain' ? 0.7 : 2.6) + Math.random(), c: ['#e9bd4f', '#f4735f', '#6bb6e8', '#8cc63f', '#f6f0de'][(Math.random() * 5) | 0] })), [kind]);
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} className="absolute -top-8" style={{
          left: `${b.x}%`, animation: `${kind === 'rain' ? 'rain' : 'fall'} ${b.t}s linear ${b.d}s ${kind === 'rain' ? 'infinite' : '2 both'}`,
          width: kind === 'rain' ? 1.5 : 9, height: kind === 'rain' ? 22 : 14, background: kind === 'rain' ? 'rgb(150 180 255 / .45)' : b.c,
        }} />
      ))}
    </div>
  );
}

/** The exact consequences of a choice. */
export function FxList({ game, effects }: { game: Game; effects: Effects }) {
  return (
    <span className="flex flex-wrap gap-1">
      {describe(game, effects).map(([text, good]) => <span key={text} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${good ? 'bg-[#0e6b41] text-white' : 'bg-[#98243a] text-white'}`}>{text}</span>)}
    </span>
  );
}

export function Meter({ label, value, max = 100, unit = '%', bad, small }: { label: string; value: number; max?: number; unit?: string; bad?: boolean; small?: boolean }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const good = bad ? 100 - pct : pct;
  return (
    <div role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
      <div className={`flex justify-between font-bold ${small ? 'text-[11px]' : 'text-sm'}`}><span>{label}</span><span>{Math.round(value)}{unit}</span></div>
      <div className={`overflow-hidden rounded-full bg-black/60 ${small ? 'h-1.5' : 'h-3'}`}><div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: good < 25 ? '#ff3d3d' : good < 50 ? '#ffab00' : '#00e676' }} /></div>
    </div>
  );
}

export interface Note { text: string; ok: boolean; key: number }
export function Toast({ note }: { note: Note | null }) {
  const [gone, setGone] = useState(0);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setGone(note.key), 4000);
    return () => clearTimeout(t);
  }, [note]);
  if (!note || gone === note.key) return null;
  return <p role="status" className={`fixed inset-x-3 bottom-3 z-30 mx-auto max-w-xl rounded-2xl border-2 p-3 text-center font-bold shadow-2xl ${note.ok ? 'border-emerald-400 bg-emerald-950' : 'border-red-400 bg-red-950'}`}>{note.text}</p>;
}

/** Centred page or section heading with gold rules either side. */
export function Heading({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  const rule = <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/70 to-transparent" />;
  return (
    <header className="text-center">
      <div className="flex items-center gap-3">{rule}<h2 className="text-2xl font-bold uppercase tracking-[0.12em] text-[#f5dfa4] sm:text-3xl">{children}</h2>{rule}</div>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </header>
  );
}
