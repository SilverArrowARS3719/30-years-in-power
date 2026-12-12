'use client';
import { useMemo, useState } from 'react';
import WorldMap from '../WorldMap';
import Flag from '../Flag';
import Avatar from '../Avatar';
import { COUNTRIES, CONTINENTS, countryById } from '@/data/countries';
import { avatarFromLook, randomAvatar } from '@/data/avatarParts';
import { hex } from '@/data/flagCatalog';
import { PLAYER_ID } from '@/lib/constants';
import { BORDERS, diplomacy, landArea, leaderName, nationPower, stance, type Move } from '@/lib/sim';
import GlobeView from '../GlobeView';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

export default function MapScreen() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  const [selected, setSelected] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [alliances, setAlliances] = useState(false);
  const [curved, setCurved] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const c = selected && selected !== PLAYER_ID ? countryById(selected) : null;
  const leader = useMemo(() => c && (game.leaders[c.id] ? randomAvatar(c.id * 31 + game.leaders[c.id].length) : avatarFromLook(c.leader.look, c.leader.gender, c.leader.age, c.id)), [c, game.leaders]);
  const results = query.trim() ? COUNTRIES.filter((x) => x.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];
  const select = (id: number) => { setSelected(id); setMessage(null); setQuery(''); };
  const act = (move: Move) => {
    const r = diplomacy(game, c!.id, move);
    update({ game: r.game });
    setMessage({ text: r.message, ok: r.ok });
    (r.ok ? sfx.stamp : sfx.bad)();
  };
  const canAct = game.role === 'president' && !game.diplomacyUsed && !!c && !game.conquered.includes(c.id);
  const rel = c ? game.relations[c.id - 1] : 0;
  const state = useMemo(() => ({ conquered: game.conquered, relations: game.relations, playerColor: hex(p.flag.colors[0]) }), [game, p.flag]);

  return (
    <div className="mx-auto grid max-w-6xl gap-3 p-3 lg:grid-cols-[2fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-52 flex-1">
            <input className="field !py-2" placeholder="Search 174 countries…" aria-label="Search countries" value={query} onChange={(e) => setQuery(e.target.value)} />
            {results.length > 0 && <div className="card absolute z-10 mt-1 w-full p-1">{results.map((r) => <button key={r.id} className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-white/10" onClick={() => select(r.id)}><Flag spec={r.flag} width={30} />{r.name}</button>)}</div>}
          </div>
          <button className="chip" aria-pressed={!curved} onClick={() => setCurved(false)}>🗺️ Flat</button>
          <button className="chip" aria-pressed={curved} onClick={() => setCurved(true)}>🌍 Globe</button>
          <button className="chip" aria-pressed={alliances} onClick={() => setAlliances(!alliances)}>Friend / foe colours</button>
        </div>
        {curved
          ? <GlobeView className="card h-[55vh] overflow-hidden bg-[#03060f] lg:h-[70vh]" state={state} mode={alliances ? 'alliances' : 'political'} playerName={p.country} onSelect={select} />
          : <WorldMap className="card h-[55vh] lg:h-[70vh]" focusPlayer={9} conquered={game.conquered} relations={alliances ? game.relations : null} playerName={p.country} playerColor={hex(p.flag.colors[0])} selected={selected} onSelect={select} />}
        {alliances && <p className="flex flex-wrap justify-center gap-4 text-sm font-bold"><span className="text-[#00e676]">■ Friend</span><span className="text-[#ff3d3d]">■ Foe</span><span className="text-[#8b93a7]">■ Neutral</span><span className="text-gold">■ You</span></p>}
      </div>
      <aside className="card flex flex-col gap-3 p-4">
        {selected === PLAYER_ID ? (
          <>
            <Flag spec={p.flag} width="100%" />
            <h2 className="text-2xl font-bold">{p.country}</h2>
            <p>President {p.name} · Capital {p.capital}</p>
            <p>{landArea(game).toLocaleString('en')} km² · {game.conquered.length} conquered</p>
          </>
        ) : c && leader ? (
          <>
            <div className="flex gap-3">
              <div className="flex-1">
                <Flag spec={c.flag} width={130} />
                <h2 className="mt-2 text-2xl font-bold">{c.name}</h2>
                <p className="text-xs text-muted">{CONTINENTS[c.continent]} · {c.area.toLocaleString('en')} km²</p>
              </div>
              <Avatar spec={leader} crop="bust" className="h-32 rounded-xl bg-[#26386b]" />
            </div>
            <p className="text-sm">{c.leader.title} <b>{leaderName(game, c.id)}</b></p>
            {game.conquered.includes(c.id) ? <p className="text-gold">Now part of {p.country}. 🏴</p> : (
              <>
                <p className="text-sm">Relations: <b className={stance(rel) === 'friend' ? 'text-[#00e676]' : stance(rel) === 'foe' ? 'text-[#ff3d3d]' : ''}>{rel} ({game.alliances.includes(c.id) ? 'Ally' : stance(rel)})</b> · Strength {nationPower(c.id)}{BORDERS.includes(c.id) ? ' · shares your border' : ''}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button className="btn-ghost" disabled={!canAct} onClick={() => act('visit')}>🤝 State visit</button>
                  <button className="btn-ghost" disabled={!canAct} onClick={() => act('resources')}>📦 Ask resources</button>
                  <button className="btn-ghost" disabled={!canAct} onClick={() => act('trade')}>🚢 Trade deal</button>
                  <button className="btn-ghost" disabled={!canAct} onClick={() => act('sanction')}>⛔ Sanctions</button>
                  <button className="btn-ghost" disabled={!canAct} onClick={() => act('buy')}>💰 Buy land</button>
                </div>
                <p className="text-xs text-muted">Alliances and wars are in the War &amp; Alliances tab.</p>
              </>
            )}
            {game.role === 'citizen' ? <p className="text-xs">Citizens can look, but not negotiate.</p> : game.diplomacyUsed && <p className="text-xs">One diplomatic move per month. Simulate to make another.</p>}
          </>
        ) : <p className="text-muted">Tap any country on the map, or search for it, to see its flag, leader and options.</p>}
        {message && <p role="status" className={`rounded-lg p-2 text-sm ${message.ok ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>{message.text}</p>}
      </aside>
    </div>
  );
}
