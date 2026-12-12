'use client';
import { motion } from 'framer-motion';
import { useState } from 'react';
import Avatar from '../Avatar';
import Pet from '../Pet';
import { Particles } from '../ui';
import data from '../../../content/sabotage.json';
import { sabotage, type Sabotage, type SabotageOption } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

const PROMPTS = data as Sabotage[];
const RISK = { Safe: 'text-emerald-300', Bold: 'text-amber-300', Reckless: 'text-red-300' };

export default function Citizen() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  const [news, setNews] = useState<{ lines: string[]; caught: boolean } | null>(null);
  const prompt = PROMPTS[Math.min(game.citizenTurn, PROMPTS.length - 1)];
  const text = (s: string) => s.replaceAll('{president}', game.rivalName).replaceAll('{country}', p.country).replaceAll('{capital}', p.capital).replaceAll('{pet}', p.petName);

  const act = (o: SabotageOption) => {
    const r = sabotage(game, o);
    (r.caught ? sfx.bad : sfx.stamp)();
    setNews({ lines: r.game.news.map(text), caught: r.caught });
    update({ game: r.game });
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-3">
      {news?.caught && <Particles kind="rain" />}
      <div className="card flex items-end justify-between gap-2 bg-[linear-gradient(#232b45,#171b2b)] p-4">
        <Avatar spec={{ ...p.avatar, coat: 0, neckwear: 0, shirt: 4 }} className="h-44" />
        <div className="flex-1 self-center text-center">
          <h1 className="text-2xl font-bold">Life as a citizen</h1>
          <p className="text-sm">Turn {game.citizenTurn + 1} of 12 · President <b>{game.rivalName}</b> is in your old chair.</p>
          <div className="mx-auto mt-3 max-w-xs text-xs">
            <div className="flex justify-between"><span>Their support</span><b>{Math.round(game.rivalSupport)}</b></div>
            <div className="h-2 rounded-full bg-white/15"><motion.div className="h-full rounded-full bg-red-400" animate={{ width: `${game.rivalSupport}%` }} /></div>
            <div className="mt-2">Your comeback bonus: <b className="text-gold">{game.campaign >= 0 ? '+' : ''}{game.campaign}</b></div>
          </div>
        </div>
        <Pet id={p.petId} className="h-24" />
      </div>

      {news ? (
        <motion.div initial={{ rotate: -360, scale: 0.2 }} animate={{ rotate: 0, scale: 1 }} className="rounded-sm bg-[#f3ecd8] p-5 text-center text-[#1d1a14]">
          <h2 className="text-2xl font-black">{news.caught ? 'CAUGHT!' : 'IT WORKED'}</h2>
          {news.lines.map((l, i) => <p key={i} className="mt-1">{l}</p>)}
          <button className="btn mt-3" autoFocus onClick={() => setNews(null)}>Next quarter</button>
        </motion.div>
      ) : (
        <div className="card p-4">
          <h2 className="text-2xl font-bold text-gold">{prompt.title}</h2>
          <p className="mb-3 text-sm">{text(prompt.text)}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {prompt.options.map((o) => (
              <button key={o.risk} className="chip flex flex-col gap-2 !p-3 text-left" onClick={() => act(o)}>
                <span className={`text-xs font-black uppercase ${RISK[o.risk]}`}>{o.risk} · {Math.round(o.catch * 100)}% chance caught</span>
                <span>{text(o.label)}</span>
                <span className="text-xs text-muted">Hurts them {o.damage} · helps you {o.bonus}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
