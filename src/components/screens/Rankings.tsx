'use client';
import { useState } from 'react';
import Flag from '../Flag';
import { Heading } from '../ui';
import { countryById } from '@/data/countries';
import { PLAYER_ID } from '@/lib/constants';
import { BOARDS, ranking, rankOf, type Board } from '@/lib/rankings';
import { useSlot } from '@/store/game';

const show = (board: Board, v: number) => (board === 'land' ? `${v.toLocaleString('en')} km²` : board === 'birth' ? v.toFixed(2) : v.toFixed(1));
const MEDAL = ['🥇', '🥈', '🥉'];

export default function Rankings() {
  const slot = useSlot()!;
  const game = slot.game!;
  const p = slot.profile;
  const [board, setBoard] = useState<Board>('overall');
  const rows = ranking(game, board);
  const mine = rows.findIndex((r) => r.id === PLAYER_ID);
  // the top 10, then you and your closest rivals
  const shown = [...new Set([...Array(10).keys(), mine - 2, mine - 1, mine, mine + 1, mine + 2])].filter((i) => i >= 0 && i < rows.length).sort((a, b) => a - b);
  const top = rows[0].value;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-3 p-3 pb-10">
      <Heading>World Rankings</Heading>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {BOARDS.map(([id, label, icon]) => (
          <button key={id} className="chip flex flex-col items-center" aria-pressed={board === id} onClick={() => setBoard(id)}>
            <span className="text-2xl">{icon}</span><span>{label}</span><span className="text-xs text-gold">you #{rankOf(game, id)}</span>
          </button>
        ))}
      </div>
      <ol className="card flex flex-col gap-1 p-3">
        {shown.map((i, k) => {
          const r = rows[i];
          const me = r.id === PLAYER_ID;
          return [
            k > 0 && shown[k - 1] !== i - 1 ? <li key={`gap${i}`} className="text-center text-muted" aria-hidden>⋮</li> : null,
            <li key={r.id} className={`flex items-center gap-3 rounded-xl p-2 ${me ? 'border-2 border-gold bg-gold/15' : 'bg-white/5'}`}>
              <b className="w-12 text-center text-lg">{MEDAL[i] ?? `#${i + 1}`}</b>
              <Flag spec={me ? p.flag : countryById(r.id).flag} width={46} />
              <div className="flex-1">
                <div className="font-bold">{me ? `${p.country} (you)` : countryById(r.id).name}</div>
                <div className="h-2 rounded-full bg-white/10"><div className={`h-full rounded-full ${me ? 'bg-gold' : 'bg-sky-400'}`} style={{ width: `${Math.max(1, (r.value / top) * 100)}%` }} /></div>
              </div>
              <b className="text-right">{show(board, r.value)}</b>
            </li>,
          ];
        })}
      </ol>
    </div>
  );
}
