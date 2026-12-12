'use client';
import { useState } from 'react';
import Avatar from '../Avatar';
import { StaffPicker } from './Setup';
import { FxList, Heading, Meter, Toast, type Note } from '../ui';
import { BILLS, MINISTRIES } from '@/data/government';
import { appoint, billChance, candidates, cooling, handleMinister, houseAction, ministerOf, money, plotter, tableBill, trait, type Handle } from '@/lib/gov';
import { type Game } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

/** 100 seats in a half circle. */
function Hemicycle({ seats }: { seats: number }) {
  const rows = [18, 22, 27, 33];
  const dots: { x: number; y: number; a: number }[] = [];
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / (n - 1)); const R = 80 + r * 26; dots.push({ x: 180 + Math.cos(a) * R, y: 170 - Math.sin(a) * R, a }); } });
  dots.sort((p, q) => q.a - p.a);
  return (
    <svg viewBox="0 0 360 185" className="w-full max-w-lg" role="img" aria-label={`Government holds ${seats} of 100 seats`}>
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="7.5" fill={i < seats ? '#e9bd4f' : '#56628a'} />)}
      <text x="180" y="165" textAnchor="middle" fontSize="34" fontWeight="800" fill="#f6f0de">{Math.round(seats)}</text>
      <text x="180" y="182" textAnchor="middle" fontSize="11" fill="#f6f0de">your seats of 100 · 51 to pass a law</text>
    </svg>
  );
}

const ACTIONS: [Handle, string, string][] = [['dinner', '🍽️ Private dinner', 'Costs $300M. Loyalty up, plot down.'], ['promise', '🤝 Promise succession', 'Big loyalty boost, costs 3% rating.'], ['investigate', '🔎 Investigate', 'Costs $500M. Breaks a real plot, backfires on the loyal.'], ['warn', '⚠️ Warn them', 'Free. Calms the plot a little.']];
const HOUSE = [
  ['negotiate', 'Deal with the opposition', '$600M · +3 seats', 6],
  ['whip', 'Whip your MPs', '+2 seats · more plotting', 4],
  ['coalition', 'Form a coalition', '+14 seats · −5% rating', 36],
] as const;

export default function Politics() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const [view, setView] = useState<'cabinet' | 'parliament' | 'staff'>('cabinet');
  const [picked, setPicked] = useState<{ id: string; replacing: boolean } | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [confirm, setConfirm] = useState(false);
  const act = (r: { game: Game; message: string; ok: boolean }) => { update({ game: r.game }); setNote({ text: r.message, ok: r.ok, key: Date.now() }); (r.ok ? sfx.stamp : sfx.bad)(); };
  const citizen = game.role !== 'president';
  const danger = plotter(game);
  const holding = MINISTRIES.map((m) => ministerOf(game, m.id).id);

  const loyalty = Math.round(MINISTRIES.reduce((t, m) => t + ministerOf(game, m.id).loyalty, 0) / MINISTRIES.length);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 p-3 pb-16">
      <Heading sub="Your cabinet, your parliament and your closest aide.">Politics</Heading>
      <div className="grid gap-3 md:grid-cols-3">
        <section className="card p-4">
          <Meter label="Plot against you" value={game.plot} bad />
          <p className="mt-2 text-xs text-muted">{game.plot >= 60 ? `Serious. ${danger.who.name} is leading it.` : game.plot >= 25 ? `There is talk. Watch ${danger.who.name}.` : 'The cabinet is calm for now.'} At 100% they move against you.</p>
        </section>
        <section className="card p-4">
          <Meter label="Seats in parliament" value={game.seats} />
          <p className="mt-2 text-xs text-muted">{game.seats >= 50 ? 'You have a majority. It can save you from a plot.' : 'No majority: bills struggle and a plot can topple you.'}</p>
        </section>
        <section className="card p-4">
          <Meter label="Cabinet loyalty" value={loyalty} />
          <p className="mt-2 text-xs text-muted">The average across your {MINISTRIES.length} ministers.</p>
        </section>
      </div>
      <nav className="grid grid-cols-3 gap-2">
        {([['cabinet', '🪑 Cabinet'], ['parliament', '🏛️ Parliament'], ['staff', '🗂️ Chief of Staff']] as const).map(([id, label]) => <button key={id} className="chip !py-3 !text-base" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
      </nav>

      {view === 'cabinet' && (
        <section className="card p-3 sm:p-5">
          {MINISTRIES.map((m) => {
            const who = ministerOf(game, m.id);
            const suspect = who.id === danger.who.id && game.plot >= 25;
            const open = picked?.id === m.id;
            return (
              <article key={m.id} className="border-b border-line/70 py-3 last:border-0">
                <div className="grid grid-cols-[4rem_1fr] items-center gap-3 md:grid-cols-[4rem_14rem_1fr_7rem]">
                  <Avatar spec={who.avatar} crop="head" className={`h-16 w-16 rounded-full border-2 bg-[#26386b] ${suspect ? 'border-red-400' : 'border-gold/60'}`} />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-gold">{m.icon} {m.name}</p>
                    <h3 className="text-lg font-bold leading-tight">{who.name}</h3>
                    <p className="text-xs text-muted">Age {who.age} · {trait(who)}{suspect && <b className="text-red-300"> · plotting?</b>}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 max-md:col-span-2">
                    <Meter label="Skill" value={who.skill} small />
                    <Meter label="Loyalty" value={who.loyalty} small />
                    <Meter label="Ambition" value={who.ambition} small bad />
                  </div>
                  <button className="btn-ghost max-md:col-span-2" aria-expanded={open} onClick={() => setPicked(open ? null : { id: m.id, replacing: false })}>{open ? 'Close' : 'Manage'}</button>
                </div>
                {open && (
                  <div className="mt-3 rounded-md border border-gold/30 bg-black/30 p-3">
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                      {ACTIONS.map(([how, label, about]) => (
                        <button key={how} className="chip flex flex-col gap-1 !text-left disabled:opacity-60" disabled={citizen || !!cooling(game, `${how}-${who.id}`, 6)} onClick={() => act(handleMinister(game, m.id, how))}>
                          <span>{label}</span><span className="text-[11px] font-normal text-muted">{about}</span>
                        </button>
                      ))}
                      <button className="chip flex flex-col gap-1 !text-left disabled:opacity-60" disabled={citizen} aria-pressed={picked.replacing} onClick={() => setPicked({ id: m.id, replacing: !picked.replacing })}>
                        <span>🔁 Sack and replace</span><span className="text-[11px] font-normal text-muted">Pick someone new. They will remember.</span>
                      </button>
                    </div>
                    {picked.replacing && (
                      <div className="mt-2 grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
                        {candidates(game).filter((c) => !holding.includes(c.id)).map((c) => (
                          <button key={c.id} className="chip flex items-center gap-3 !p-2 text-left" onClick={() => { act(appoint(game, m.id, c.id)); setPicked(null); }}>
                            <Avatar spec={c.avatar} crop="head" className="h-12 w-12 shrink-0 rounded-full bg-[#26386b]" />
                            <span><b>{c.name}</b><span className="block text-xs font-normal text-muted">Skill {c.skill}% · Loyalty {c.loyalty}% · Ambition {c.ambition}%</span></span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {view === 'parliament' && (
        <>
          <section className="card grid items-center gap-5 p-5 md:grid-cols-2">
            <div className="flex justify-center"><Hemicycle seats={Math.round(game.seats)} /></div>
            <div className="flex flex-col gap-2">
              {HOUSE.map(([how, title, about, wait]) => {
                const left = cooling(game, how, wait);
                return (
                  <button key={how} className="chip flex items-center justify-between gap-3 !text-left disabled:opacity-60" disabled={citizen || !!left} onClick={() => act(houseAction(game, how))}>
                    <span>{title}</span><span className="text-xs font-normal text-gold">{left ? `wait ${left} mo` : about}</span>
                  </button>
                );
              })}
              <button className="btn-ghost !border-red-400" disabled={citizen} onClick={() => (confirm ? act(houseAction(game, 'election')) : setConfirm(true))}>{confirm ? 'Sure? You could lose' : 'Dissolve parliament, call election'}</button>
            </div>
          </section>
          <section className="card p-5">
            <h3 className="border-b border-gold/40 pb-2 text-lg font-bold">Bills before the house</h3>
            {BILLS.map((b) => {
              const law = (game.used[b.id] ?? 0) < 0;
              const wait = cooling(game, b.id, 12) || cooling(game, 'bill', 2);
              return (
                <div key={b.id} className="grid items-center gap-2 border-b border-line/70 py-4 last:border-0 last:pb-0 sm:grid-cols-[1fr_13rem] sm:gap-6">
                  <div>
                    <h4 className="text-base font-bold">{b.title}</h4>
                    <p className="mb-2 text-sm text-muted">{b.text}</p>
                    <FxList game={game} effects={b.effects} />
                  </div>
                  {law ? <p className="text-center font-bold text-emerald-300">✓ Law of the land</p> : (
                    <div>
                      <button className="btn w-full" disabled={citizen || !!wait} onClick={() => act(tableBill(game, b.id))}>{wait ? `Wait ${wait} mo` : 'Put to vote'}</button>
                      <p className="mt-1 text-center text-xs text-gold">{billChance(game, b.id)}% chance to pass</p>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

      {view === 'staff' && <StaffPicker />}
      <Toast note={note} />
    </div>
  );
}
