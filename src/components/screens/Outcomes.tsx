'use client';
import { motion } from 'framer-motion';
import Avatar from '../Avatar';
import Flag from '../Flag';
import Pet from '../Pet';
import { Particles } from '../ui';
import { becomeCitizen, landArea, legacy, type Game } from '@/lib/sim';
import { newProfile, useSlot, useStore } from '@/store/game';
import { LegacyCard } from './Legacy';

export function SackedScreen() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  return (
    <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4 p-5 text-center">
      <Particles kind="rain" />
      <motion.h1 initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }} className="text-5xl font-black text-red-300">OUT OF OFFICE</motion.h1>
      <p>{game.outReason}</p>
      <div className="flex items-end grayscale"><Avatar spec={{ ...p.avatar, mouth: 2 }} className="h-64" /><Pet id={p.petId} className="h-24" /></div>
      <p className="text-muted">{p.petName} still believes in you.</p>
      <div className="grid w-full gap-3 sm:grid-cols-2">
        <div className="card flex flex-col gap-2 p-4">
          <h2 className="text-xl font-bold">Live as a citizen</h2>
          <p className="flex-1 text-sm">Spend 3 years undermining the new president (12 moves), then run again.</p>
          <button className="btn" onClick={() => update({ game: becomeCitizen(game) })}>Plot the comeback</button>
        </div>
        <div className="card flex flex-col gap-2 p-4">
          <h2 className="text-xl font-bold">Start over</h2>
          <p className="flex-1 text-sm">A new president, a new pet, a new nation. This save will be replaced.</p>
          <button className="btn-ghost" onClick={() => update({ step: 'president', game: null, profile: newProfile() })}>Start again</button>
        </div>
      </div>
    </div>
  );
}

function Chart({ history }: { history: Game['history'] }) {
  const path = (k: 'morale' | 'score') => history.map((h, i) => `${i ? 'L' : 'M'}${(i / Math.max(1, history.length - 1)) * 300} ${100 - h[k]}`).join('');
  return (
    <figure className="card w-full p-3">
      <svg viewBox="0 0 300 100" className="w-full" role="img" aria-label="Morale and President Score over your career">
        <path d={path('morale')} fill="none" stroke="#f4735f" strokeWidth="2" />
        <path d={path('score')} fill="none" stroke="#e9bd4f" strokeWidth="2" />
      </svg>
      <figcaption className="text-xs"><span className="text-[#f4735f]">■ Morale</span> · <span className="text-gold">■ President Score</span></figcaption>
    </figure>
  );
}

export function Ending() {
  const slot = useSlot()!;
  const quit = useStore((s) => s.quit);
  const game = slot.game!;
  const p = slot.profile;
  const l = legacy(game);
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 p-5 text-center">
      {l.rank <= 50 && <Particles kind="confetti" />}
      <p className="tracking-[0.3em] text-gold">30 YEARS LATER</p>
      <h1 className="text-5xl font-black">{l.title}</h1>
      <Flag spec={p.flag} width={200} />
      <div className="flex items-end"><Avatar spec={{ ...p.avatar, age: p.avatar.age + 30, hairColor: '#c9ccd1' }} className="h-64" /><Pet id={p.petId} className="h-24" /></div>
      <p className="text-xl">{p.name} of {p.country}: ranked <b className="text-gold">#{l.rank}</b> of {l.total} world leaders.</p>
      <p>{landArea(game).toLocaleString('en')} km² · {game.conquered.length} nations conquered · {game.termsWon} elections won</p>
      <Chart history={game.history} />
      <LegacyCard game={game} p={p} />
      <button className="btn" onClick={quit}>Back to the menu</button>
    </div>
  );
}
