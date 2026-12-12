'use client';
import { useState } from 'react';
import GlobeView from '../GlobeView';
import Flag from '../Flag';
import Avatar from '../Avatar';
import { useStore } from '@/store/game';
import { GAME_NAME } from '@/lib/constants';
import { yearOf } from '@/lib/sim';
import { sfx } from '@/lib/sound';

export default function Title() {
  const { slots, open, start, remove } = useStore();
  const [confirm, setConfirm] = useState<number | null>(null);
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden p-5">
      <GlobeView interactive={false} className="pointer-events-none !absolute inset-0 opacity-60" />
      <div className="relative text-center drop-shadow-[0_4px_18px_rgba(0,0,0,.8)]">
        <p className="text-sm font-bold tracking-[0.35em] text-gold">175 NATIONS · ONE PRESIDENT</p>
        <h1 className="text-5xl font-bold sm:text-7xl">{GAME_NAME}</h1>
        <p className="mt-2 text-muted">Found a country the size of a dot. Make it the greatest on the planet.</p>
      </div>
      <div className="relative grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {slots.map((slot, i) => (
          <div key={i} className="card flex min-h-52 flex-col items-center justify-between gap-2 p-4 text-center">
            {slot ? (
              <>
                <div className="flex items-end gap-2">
                  <Avatar spec={slot.profile.avatar} crop="head" className="h-16 w-16" />
                  <Flag spec={slot.profile.flag} width={60} />
                </div>
                <div>
                  <div className="font-bold">{slot.profile.country || 'New nation'}</div>
                  <div className="text-xs text-muted">
                    {slot.profile.name || 'Unnamed'}{slot.game ? ` · Year ${yearOf(slot.game)} · ${slot.game.status === 'ended' ? 'Finished' : slot.game.role === 'citizen' ? 'Citizen' : 'President'}` : ' · Setting up'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn !py-2" onClick={() => { sfx.anthem(); open(i); }}>Continue</button>
                  <button className="btn-ghost" onClick={() => { if (confirm === i) { remove(i); setConfirm(null); } else setConfirm(i); }}>{confirm === i ? 'Sure?' : 'Delete'}</button>
                </div>
              </>
            ) : (
              <>
                <div className="pt-4 text-4xl" aria-hidden>🏛️</div>
                <div className="text-sm text-muted">Save slot {i + 1} is empty</div>
                <button className="btn !py-2" onClick={() => { sfx.anthem(); start(i); }}>New game</button>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="relative text-xs text-muted">Saves stay on this device. Flag icons: game-icons.net (CC BY 3.0). All nations and people are invented.</p>
    </div>
  );
}
