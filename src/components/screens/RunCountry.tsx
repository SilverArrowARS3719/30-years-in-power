'use client';
import { useState } from 'react';
import Avatar from '../Avatar';
import { FxList, Heading, Meter, Toast, type Note } from '../ui';
import { MINISTRIES, type Ministry } from '@/data/government';
import { cooling, decideProposal, format, indicators, ministerOf, money, proposalOf, runProgramme, scaled, setTax } from '@/lib/gov';
import { rankOf, type Board } from '@/lib/rankings';
import { budget, type Game } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

type Result = { game: Game; message: string; ok: boolean };
const BOARD: Record<string, Board> = { finance: 'economy', trade: 'economy', defence: 'military', health: 'health', education: 'education', family: 'birth', home: 'safety', environment: 'environment', tech: 'tech' };
const GROUPS: [string, string[]][] = [
  ['Money & jobs', ['finance', 'trade']],
  ['Security & the world', ['defence', 'home', 'foreign']],
  ['People', ['health', 'education', 'family', 'housing']],
  ['The future', ['transport', 'environment', 'tech']],
];
const PANELS: [string, string[]][] = [
  ['Economy', ['GDP', 'GDP growth', 'Unemployment', 'Inflation']],
  ['People', ['Population', 'Births per woman', 'Life expectancy', 'Public support']],
  ['Society', ['Literacy', 'Home ownership', 'Crimes per 1,000', 'Clean energy']],
];
const TAXES = [['income', 'Income tax', 0, 45], ['gst', 'Goods & services tax', 0, 25], ['corp', 'Corporate tax', 5, 40]] as const;
const byId = (id: string) => MINISTRIES.find((m) => m.id === id)!;

/** The one number that says how a ministry is doing. */
function level(game: Game, m: Ministry) {
  if (m.sector) return game.sectors[m.sector];
  if (m.id === 'defence') return game.stats.military / 2;
  if (m.id === 'foreign') return 50 + game.relations.reduce((a, b) => a + b, 0) / game.relations.length / 2;
  return game.stats.economy;
}

function Budget({ game, act }: { game: Game; act: (r: Result) => void }) {
  const [tax, setRates] = useState(game.tax);
  const b = budget({ ...game, tax });
  const rows: [string, number][] = [['Income tax', b.income], ['Goods & services tax', b.gst], ['Corporate tax', b.corp], ['Conquered lands', b.empire], ['Running the state', -b.running], ['Army upkeep', -b.army], ['War effort', -b.war]];
  const wait = cooling(game, 'tax', 6);
  return (
    <section className="card grid gap-6 p-5 md:grid-cols-2">
      <div>
        <h3 className="mb-2 text-lg font-bold">Monthly budget</h3>
        <table className="w-full text-sm">
          <tbody>
            {rows.filter(([, v]) => v).map(([label, v]) => (
              <tr key={label} className="border-b border-line/70"><th className="py-2 text-left font-normal">{label}</th><td className={`py-2 text-right font-bold tabular-nums ${v > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{v > 0 ? '+' : ''}{money(v)}</td></tr>
            ))}
            <tr><th className="pt-3 text-left text-base">{b.net >= 0 ? 'Surplus' : 'Deficit'} each month</th><td className={`pt-3 text-right text-xl font-bold tabular-nums ${b.net >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>{money(b.net)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-bold">Tax rates</h3>
        {TAXES.map(([key, label, min, max]) => (
          <label key={key} className="text-sm">
            <span className="flex justify-between"><span>{label}</span><b className="text-gold">{tax[key]}%</b></span>
            <input type="range" min={min} max={max} value={tax[key]} onChange={(e) => setRates({ ...tax, [key]: Number(e.target.value) })} className="w-full accent-gold" />
          </label>
        ))}
        <p className="text-xs text-muted">Higher taxes fill the treasury but sour the public.</p>
        <button className="btn" disabled={game.role !== 'president' || !!wait || JSON.stringify(tax) === JSON.stringify(game.tax)} onClick={() => act(setTax(game, tax))}>{wait ? `Locked for ${wait} months` : 'Pass the budget'}</button>
      </div>
    </section>
  );
}

function Overview({ game, act, open }: { game: Game; act: (r: Result) => void; open: (id: string) => void }) {
  const figures = indicators(game);
  return (
    <>
      <div className="grid gap-3 md:grid-cols-3">
        {PANELS.map(([title, labels]) => (
          <section key={title} className="card p-4">
            <h3 className="mb-1 border-b border-gold/40 pb-1 text-center text-lg font-bold">{title}</h3>
            <dl>
              {labels.map((label) => {
                const i = figures.find((f) => f.label === label)!;
                return <div key={label} className="flex items-baseline justify-between gap-2 border-b border-line/70 py-2 last:border-0"><dt className="text-sm text-muted">{label}</dt><dd className="font-display text-xl font-bold tabular-nums">{format(i)}</dd></div>;
              })}
            </dl>
          </section>
        ))}
      </div>
      <section className="card p-4">
        <h3 className="mb-2 text-lg font-bold">Ministries at a glance</h3>
        {MINISTRIES.map((m) => (
          <button key={m.id} onClick={() => open(m.id)} className="grid w-full grid-cols-[10rem_1fr_3rem_4rem] items-center gap-3 border-b border-line/70 py-2 text-left text-sm last:border-0 hover:bg-gold/10 max-sm:grid-cols-[1fr_5rem_3rem]">
            <span className="font-bold">{m.icon} {m.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-black/60"><span className="block h-full rounded-full bg-gradient-to-r from-[#a9822f] to-[#f5dfa4]" style={{ width: `${Math.max(2, Math.min(100, level(game, m)))}%` }} /></span>
            <b className="text-right tabular-nums">{Math.round(level(game, m))}%</b>
            <span className="text-right text-gold max-sm:hidden">{BOARD[m.id] ? `#${rankOf(game, BOARD[m.id])}` : ''}</span>
          </button>
        ))}
      </section>
      <Budget game={game} act={act} />
    </>
  );
}

function Department({ game, m, act }: { game: Game; m: Ministry; act: (r: Result) => void }) {
  const citizen = game.role !== 'president';
  const who = ministerOf(game, m.id);
  const pr = proposalOf(game, m);
  const done = game.used[`q-${m.id}`] === Math.floor(game.month / 3);
  return (
    <>
      <section className="card flex flex-wrap items-center gap-4 p-5">
        <Avatar spec={who.avatar} crop="head" className="h-24 w-24 rounded-full border-2 border-gold bg-[#26386b]" />
        <div className="min-w-52 flex-1">
          <h3 className="text-2xl font-bold">{m.icon} {m.name}</h3>
          <p className="text-sm text-muted">{m.about}</p>
          <p className="mt-1 text-sm">Minister <b>{who.name}</b> · skill {who.skill}%</p>
        </div>
        <div className="w-full sm:w-60">
          <Meter label="Current level" value={level(game, m)} />
          {m.id === 'family' && <p className="mt-1 text-sm">Births per woman: <b>{game.birth.toFixed(2)}</b></p>}
          {BOARD[m.id] && <p className="mt-1 text-sm">World rank: <b className="text-gold">#{rankOf(game, BOARD[m.id])}</b> of 175</p>}
        </div>
      </section>

      <section className="card !border-gold p-5">
        <p className="text-xs font-bold tracking-widest text-gold">ON YOUR DESK THIS QUARTER · OPTIONAL</p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <div className="min-w-60 flex-1">
            <h3 className="text-xl font-bold">{pr.title}</h3>
            <p className="mb-2 text-sm text-muted">{pr.text} {pr.cost > 0 && <b>Costs {money(pr.cost)}.</b>}</p>
            <FxList game={game} effects={scaled(game, m.id, pr.effects)} />
          </div>
          {done ? <p className="text-sm text-muted">Decided. A new paper arrives next quarter.</p> : (
            <div className="flex gap-2">
              <button className="btn" disabled={citizen} onClick={() => act(decideProposal(game, m, true))}>Approve</button>
              <button className="btn-ghost" disabled={citizen} onClick={() => act(decideProposal(game, m, false))}>Reject</button>
            </div>
          )}
        </div>
      </section>

      <section className="card p-5">
        <h3 className="border-b border-gold/40 pb-2 text-lg font-bold">Programmes you can fund</h3>
        {m.programmes.map((pg) => {
          const wait = cooling(game, pg.id, 12);
          const poor = pg.cost > game.stats.treasury && pg.cost > 0;
          return (
            <div key={pg.id} className="grid items-center gap-2 border-b border-line/70 py-4 last:border-0 last:pb-0 sm:grid-cols-[1fr_12rem] sm:gap-6">
              <div>
                <h4 className="text-base font-bold">{pg.title}</h4>
                <p className="mb-2 text-sm text-muted">{pg.text}</p>
                <FxList game={game} effects={scaled(game, m.id, pg.effects)} />
              </div>
              <button className="btn w-full" disabled={citizen || !!wait || poor} onClick={() => act(runProgramme(game, m, pg))}>
                {wait ? `Running · ${wait} mo` : poor ? `Need ${money(pg.cost)}` : pg.cost ? `Fund ${money(pg.cost)}` : 'Do it'}
              </button>
            </div>
          );
        })}
      </section>
    </>
  );
}

export default function RunCountry() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const [open, setOpen] = useState('overview');
  const [note, setNote] = useState<Note | null>(null);
  const act = (r: Result) => { update({ game: r.game }); setNote({ text: r.message, ok: r.ok, key: Date.now() }); (r.ok ? sfx.stamp : sfx.bad)(); };
  // on a phone the menu sits above the page, so jump past it
  const go = (id: string) => { setOpen(id); if (window.innerWidth < 768) document.getElementById('ministry')?.scrollIntoView({ behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const item = (id: string, label: string) => <button key={id} className="chip w-full !text-left max-md:!text-center" aria-pressed={open === id} onClick={() => go(id)}>{label}</button>;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 p-3 pb-16">
      <Heading sub={<>Treasury <b className={game.stats.treasury < 0 ? 'text-red-300' : 'text-gold'}>{money(game.stats.treasury)}</b> · {money(budget(game).net)} a month</>}>Run the country</Heading>
      {game.role !== 'president' && <p className="card p-3 text-center">You are a citizen. You can look, but only the president can spend.</p>}
      <div className="grid items-start gap-4 md:grid-cols-[14rem_1fr]">
        <nav className="card flex flex-col gap-2 p-3" aria-label="Ministries">
          {item('overview', '📊 National overview')}
          {GROUPS.map(([title, ids]) => (
            <div key={title}>
              <p className="mb-1 mt-2 text-center text-[11px] font-bold uppercase tracking-widest text-gold/80 md:text-left">{title}</p>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 md:grid-cols-1">{ids.map((id) => item(id, `${byId(id).icon} ${byId(id).name}`))}</div>
            </div>
          ))}
        </nav>
        <div id="ministry" className="flex min-w-0 scroll-mt-44 flex-col gap-4">
          {open === 'overview' ? <Overview game={game} act={act} open={go} /> : <Department key={open} game={game} m={byId(open)} act={act} />}
        </div>
      </div>
      <Toast note={note} />
    </div>
  );
}
