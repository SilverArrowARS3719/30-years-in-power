'use client';
import { motion } from 'framer-motion';
import { format, indicators, money } from '@/lib/gov';
import { rankOf } from '@/lib/rankings';
import { closeReport, landArea, type Game } from '@/lib/sim';
import { Particles } from './ui';
import { useSlot, useStore } from '@/store/game';

export default function YearReport({ game }: { game: Game }) {
  const p = useSlot()!.profile;
  const update = useStore((s) => s.update);
  const y = game.yearStart;
  const before = indicators({ ...game, stats: y, sectors: y.sectors, birth: y.birth, population: y.population });
  const now = indicators(game);
  const s = game.stats;
  const points = (s.score - y.score) + (s.morale - y.morale) + (s.economy - y.economy) + (s.score - 50) + (s.morale - 50);
  const grade = points > 45 ? 'A' : points > 10 ? 'B' : points > -20 ? 'C' : 'D';
  return (
    <div className="fixed inset-0 z-[35] overflow-y-auto bg-black/85 p-3" role="dialog" aria-modal="true" aria-label="Yearly report">
      {grade === 'A' && <Particles kind="confetti" />}
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card mx-auto flex max-w-3xl flex-col gap-4 !border-gold p-5">
        <div className="text-center">
          <p className="tracking-[0.3em] text-gold">ANNUAL REPORT</p>
          <h2 className="text-3xl font-bold">{p.country} · Year {game.report}</h2>
          <p className="mx-auto mt-2 grid h-24 w-24 place-items-center rounded-full border-4 border-gold font-display text-6xl font-black">{grade}</p>
          <p className="mt-1 text-sm">World rank {rankOf(game, 'overall')} of 175 · Land {landArea(game).toLocaleString('en')} km² · Treasury {money(s.treasury)} ({s.treasury >= y.treasury ? '+' : ''}{money(s.treasury - y.treasury)})</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {now.map((i, k) => {
            const d = i.value - before[k].value;
            return (
              <div key={i.label} className="rounded-xl bg-black/30 p-2 text-center">
                <div className="text-[11px] uppercase text-gold">{i.label}</div>
                <div className="font-display text-xl font-bold">{format(i)}</div>
                <div className={`text-xs ${Math.abs(d) < 0.05 ? 'text-muted' : d * i.good > 0 ? 'text-emerald-300' : 'text-red-300'}`}>was {format(i, before[k].value)}</div>
              </div>
            );
          })}
        </div>
        <section>
          <h3 className="text-lg font-bold">What you actually did ({game.log.length})</h3>
          <ul className="mt-1 max-h-72 space-y-1 overflow-y-auto rounded-xl bg-black/30 p-3 text-sm">{game.log.length ? game.log.map((l, i) => <li key={i}>• {l}</li>) : <li>Nothing from the president’s desk this year.</li>}</ul>
        </section>
        <button className="btn" autoFocus onClick={() => update({ game: closeReport(game) })}>Start the next year</button>
      </motion.div>
    </div>
  );
}
