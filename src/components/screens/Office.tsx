'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import Avatar from '../Avatar';
import Flag from '../Flag';
import Pet from '../Pet';
import { Advisor, FxList } from '../ui';
import PressConference from '../PressConference';
import { petById } from '@/data/pets';
import { MONTH_NAMES } from '@/lib/constants';
import { extraMemos, format, indicators, money } from '@/lib/gov';
import { fill, simulateMonth, yearOf, type Decision, type Game, type Option } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

const loadYear = (year: number): Promise<Decision[]> => import(`../../../content/decisions/year-${String(year).padStart(2, '0')}.json`).then((m) => m.default);

interface Report { month: string; headline: string; mood: 'great' | 'ok' | 'bad'; decisions: { title: string; choice: string }[]; world: string[]; before: Game; after: Game }

const HEADLINES = {
  great: ['PRESIDENT ON A ROLL', 'CAPITAL CELEBRATES', 'IS THIS THE GOLDEN AGE?'],
  ok: ['ANOTHER MONTH, ANOTHER MEMO', 'NATION CARRIES ON', 'GOVERNMENT DOES THINGS'],
  bad: ['VOTERS GRUMBLE', 'WHAT WAS THE PRESIDENT THINKING?', 'TROUBLE AT THE TOP'],
};

const BARS = [['morale', 'Morale', '❤️'], ['score', 'President rating', '⭐'], ['economy', 'Economy', '📈'], ['military', 'Military', '🛡️'], ['stability', 'Stability', '⚖️']] as const;

function Newspaper({ report, capital, close }: { report: Report; capital: string; close: () => void }) {
  const slot = useSlot()!;
  const p = slot.profile;
  const { before, after } = report;
  const now = indicators(after), was = indicators(before);
  const moved = now.map((i, k) => ({ i, d: i.value - was[k].value })).filter((x) => Math.abs(x.d) >= 0.05).slice(0, 6);
  const treasury = after.stats.treasury - before.stats.treasury;
  const face = report.mood === 'great' ? 0 : report.mood === 'bad' ? 2 : p.avatar.mouth;
  return (
    <motion.div className="fixed inset-0 z-40 overflow-y-auto bg-black/80 p-3" role="dialog" aria-modal="true" aria-label="Monthly report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div initial={{ rotate: -200, scale: 0.2 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', damping: 20 }} className="mx-auto w-full max-w-3xl rounded-md bg-[#f6efdc] p-4 text-[#1d1a14] shadow-2xl sm:p-6">
        <p className="border-y-4 border-double border-black py-1 text-center font-display text-2xl font-black sm:text-4xl">The {capital} Times</p>
        <p className="border-b border-black py-1 text-center text-xs uppercase tracking-widest">{report.month} · price $2</p>
        <h2 className={`py-3 text-center text-3xl font-black leading-none sm:text-5xl ${report.mood === 'bad' ? 'text-red-800' : report.mood === 'great' ? 'text-emerald-800' : ''}`}>{report.headline}</h2>

        <div className="grid gap-4 sm:grid-cols-[2fr_3fr]">
          <figure className="self-start border-2 border-black">
            <div className="relative bg-[linear-gradient(#cfdaf0,#8fa3cc)]">
              <div className="absolute left-2 top-2"><Flag spec={p.flag} width={70} /></div>
              <Avatar spec={{ ...p.avatar, mouth: face }} crop="bust" className="mx-auto h-52 w-full" />
            </div>
            <figcaption className="border-t border-black px-2 py-1 text-xs italic">President {p.name} {report.mood === 'bad' ? 'faces reporters.' : report.mood === 'great' ? 'greets the crowd.' : 'at the morning briefing.'}</figcaption>
          </figure>
          <div className="space-y-2">
            {BARS.map(([k, label, icon]) => {
              const v = after.stats[k], d = Math.round(v - before.stats[k]);
              return (
                <div key={k}>
                  <div className="flex justify-between text-sm font-bold"><span>{icon} {label}</span><span>{Math.round(v)}{k === 'military' ? '' : '%'} <em className={`not-italic ${d > 0 ? 'text-emerald-700' : d < 0 ? 'text-red-700' : 'text-black/40'}`}>{d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : '—'}</em></span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-black/15"><motion.div className={`h-full rounded-full ${d < 0 ? 'bg-red-700' : 'bg-emerald-700'}`} initial={{ width: `${Math.min(100, before.stats[k])}%` }} animate={{ width: `${Math.min(100, v)}%` }} transition={{ delay: 0.5, duration: 0.8 }} /></div>
                </div>
              );
            })}
            <p className="pt-1 text-sm font-bold">💰 Treasury {money(after.stats.treasury)} <span className={treasury >= 0 ? 'text-emerald-700' : 'text-red-700'}>({treasury >= 0 ? '+' : ''}{money(treasury)})</span></p>
          </div>
        </div>

        {moved.length > 0 && (
          <div className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {moved.map(({ i, d }) => (
              <div key={i.label} className="border border-black/50 p-2 text-center">
                <div className="text-[11px] uppercase tracking-wide">{i.label}</div>
                <div className="font-display text-xl font-bold">{format(i)}</div>
                <div className={`text-xs font-bold ${d * i.good > 0 ? 'text-emerald-700' : 'text-red-700'}`}>{d > 0 ? '▲' : '▼'} {format(i, Math.abs(d))}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 grid gap-4 border-t-2 border-black pt-3 sm:grid-cols-2">
          <section>
            <h3 className="font-black uppercase">What you decided</h3>
            <ul className="mt-1 space-y-2 text-sm">{report.decisions.map((d, i) => <li key={i} className="border-l-4 border-black pl-2"><b>{d.title}</b><br />{d.choice}</li>)}</ul>
          </section>
          <section>
            <h3 className="font-black uppercase">Around the world</h3>
            <ul className="mt-1 space-y-2 text-sm">{report.world.length ? report.world.map((l, i) => <li key={i}>🌐 {l}</li>) : <li>A quiet month abroad.</li>}</ul>
          </section>
        </div>
        <button className="btn mt-4 w-full" autoFocus onClick={close}>Continue</button>
      </motion.div>
    </motion.div>
  );
}

export default function Office() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  const [deck, setDeck] = useState<{ year: number; list: Decision[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [signed, setSigned] = useState<Record<string, number>>({});
  const [at, setAt] = useState(0);
  const [report, setReport] = useState<Report | null>(null);
  const year = yearOf(game);

  useEffect(() => { loadYear(year).then((list) => setDeck({ year, list }), () => setFailed(true)); }, [year]);

  const month = (game.month % 12) + 1;
  const cards = deck?.year === year ? [...deck.list.filter((d) => d.month === month), ...extraMemos(game)] : [];
  const text = (s: string) => fill(s, game, { country: p.country, capital: p.capital, pet: p.petName });
  const count = cards.filter((c) => signed[c.id] !== undefined).length;
  const ready = cards.length > 0 && count === cards.length;
  const card = cards[Math.min(at, cards.length - 1)];
  const mood = game.stats.morale > 55 ? `${p.petName} ${petById(p.petId).sound}.` : game.stats.morale < 30 ? `${p.petName} is hiding under the desk.` : `${p.petName} is watching you work.`;

  const sign = (k: number) => {
    sfx.stamp();
    setSigned((s) => ({ ...s, [card.id]: k }));
    // hold on the stamp for a moment, then slide the next paper in
    if (at < cards.length - 1) setTimeout(() => setAt((i) => i + 1), 650);
  };

  const simulate = () => {
    const chosen: Option[] = cards.map((c) => ({ effects: c.options[signed[c.id]].effects, label: `${text(c.title)}: ${text(c.options[signed[c.id]].label)}` }));
    const next = simulateMonth(game, chosen);
    sfx.paper();
    const swing = next.stats.morale + next.stats.score - game.stats.morale - game.stats.score;
    if (swing < -8) sfx.bad();
    const tone = swing > 3 ? 'great' : swing < -3 ? 'bad' : 'ok';
    setSigned({});
    setAt(0);
    if (next.status === 'playing') setReport({
      month: `${MONTH_NAMES[game.month % 12]}, Year ${yearOf(game)}`, mood: tone, headline: HEADLINES[tone][game.month % 3],
      decisions: cards.map((c) => ({ title: text(c.title), choice: text(c.options[signed[c.id]].label) })),
      world: next.news, before: game, after: next,
    });
    update({ game: next });
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-3 pb-10">
      {/* the office */}
      <div className="card relative h-64 overflow-hidden sm:h-80" aria-hidden>
        <div className="absolute inset-0 bg-[linear-gradient(#3a2a22,#241913_70%,#4a3222_70%)]" />
        <div className="absolute left-1/2 top-4 h-36 w-56 -translate-x-1/2 overflow-hidden rounded-t-full border-4 border-[#caa15a] bg-[linear-gradient(#7fc4f0,#cdeaf9_60%,#2f7fb8_60%,#1d5c8f)] sm:h-48 sm:w-80">
          <div className="absolute left-1/4 top-6 h-4 w-12 animate-[drift_26s_linear_infinite] rounded-full bg-white/90 blur-[1px]" />
          <div className="absolute bottom-10 left-6 h-8 w-5 bg-[#31507a] shadow-[28px_-10px_0_#3d5f8d,56px_6px_0_#2a466c,150px_-4px_0_#31507a]" />
        </div>
        <div className="absolute left-4 top-6"><Flag spec={p.flag} width={104} /></div>
        <div className="absolute right-4 top-6"><Flag spec={p.flag} width={104} /></div>
        <Avatar spec={p.avatar} crop="bust" idle className="absolute bottom-14 left-1/2 h-48 -translate-x-1/2 sm:h-60" />
        <div className="absolute inset-x-[12%] bottom-0 h-16 rounded-t-lg border-t-4 border-[#a87a45] bg-[linear-gradient(#6e4526,#3d2413)] sm:h-20">
          <div className="mx-auto mt-3 w-fit rounded border border-gold bg-ink/80 px-3 py-0.5 font-display text-sm">{p.name}</div>
        </div>
        <Pet id={p.petId} className="absolute bottom-0 right-2 h-24 sm:h-32" />
      </div>

      <Advisor>
        {MONTH_NAMES[month - 1]} briefing, President. {mood} {ready ? 'All signed. Say the word.' : `Paper ${Math.min(at + 1, cards.length)} of ${cards.length || 3}.`}
      </Advisor>

      {failed && <p role="alert" className="card p-4">This month’s papers failed to load. Reload the page to try again.</p>}
      <div data-tour="decisions" className="flex flex-col gap-3">
        <div className="flex justify-center gap-2">
          {cards.map((c, i) => (
            <button key={c.id} aria-label={`Paper ${i + 1}`} aria-current={i === at} disabled={i > count} onClick={() => setAt(i)}
              className={`h-9 w-9 rounded-full border-2 font-bold disabled:opacity-60 ${i === at ? 'border-gold bg-gold text-ink' : signed[c.id] !== undefined ? 'border-emerald-400 text-emerald-300' : 'border-line'}`}>
              {signed[c.id] !== undefined && i !== at ? '✓' : i + 1}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {card && (
            <motion.article key={card.id} initial={{ opacity: 0, x: 80, rotate: 2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -80, rotate: -2 }} transition={{ duration: 0.25 }}
              className={`card relative flex flex-col gap-3 p-5 ${card.kind === 'crisis' ? '!border-red-400' : '!border-gold/60'}`}>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${card.kind === 'crisis' ? 'bg-[#98243a] text-white' : 'bg-gold/20 text-gold'}`}>{card.kind === 'crisis' ? '⚠ WORRYING PROBLEM' : '📜 POLICY'}</span>
              <h3 className="text-2xl font-bold sm:text-3xl">{text(card.title)}</h3>
              <p className="text-base text-muted sm:text-lg">{text(card.text)}</p>
              {card.options.map((o, k) => (
                <button key={k} className="chip flex flex-col gap-2 !p-4 text-left" aria-pressed={signed[card.id] === k} onClick={() => sign(k)}>
                  <span className="text-base font-bold">{text(o.label)}</span>
                  <FxList game={game} effects={o.effects} />
                </button>
              ))}
              <AnimatePresence>
                {signed[card.id] !== undefined && <motion.span initial={{ scale: 3, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 0.9, rotate: -12 }} exit={{ opacity: 0 }} className="pointer-events-none absolute right-4 top-3 rounded border-4 border-emerald-400 px-3 font-display text-2xl font-bold text-emerald-300">SIGNED</motion.span>}
              </AnimatePresence>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
      <PressConference game={game} country={p.country} />
      <button className="btn self-center text-lg" disabled={!ready} onClick={simulate}>▶ Simulate {MONTH_NAMES[month - 1]}</button>

      <AnimatePresence>{report && <Newspaper report={report} capital={p.capital} close={() => setReport(null)} />}</AnimatePresence>
    </div>
  );
}
