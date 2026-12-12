'use client';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Avatar from '../Avatar';
import Flag from '../Flag';
import { Heading, Meter, Particles, Toast, type Note } from '../ui';
import { avatarFromLook, randomAvatar } from '@/data/avatarParts';
import { COUNTRIES, countryById } from '@/data/countries';
import { makePeace, money } from '@/lib/gov';
import { allianceChance, BORDERS, conquestOdds, declareWar, leaderName, proposeAlliance, stance, type Game } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { statement, talk, type Answer } from '@/lib/talks';
import { useSlot, useStore } from '@/store/game';

const face = (game: Game, id: number) => {
  const c = countryById(id);
  return game.leaders[id] ? randomAvatar(id * 31 + game.leaders[id].length) : avatarFromLook(c.leader.look, c.leader.gender, c.leader.age, id);
};
const TONE = { friend: 'text-[#00e676]', foe: 'text-[#ff3d3d]', neutral: 'text-muted' };

function Picker({ game, mode, choose }: { game: Game; mode: 'ally' | 'war'; choose: (id: number) => void }) {
  const [q, setQ] = useState('');
  const list = useMemo(() => COUNTRIES
    .filter((c) => !game.conquered.includes(c.id) && c.name.toLowerCase().includes(q.trim().toLowerCase()) && (mode === 'war' ? !game.alliances.includes(c.id) : !game.alliances.includes(c.id)))
    .sort((a, b) => Number(BORDERS.includes(b.id)) - Number(BORDERS.includes(a.id)) || (mode === 'ally' ? game.relations[b.id - 1] - game.relations[a.id - 1] : a.area - b.area))
    .slice(0, 24), [game, q, mode]);
  return (
    <div className="flex flex-col gap-3">
      <input className="field" aria-label="Search countries" placeholder="Search any of the 174 countries…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const rel = game.relations[c.id - 1];
          const odds = conquestOdds(game, c.id);
          return (
            <button key={c.id} className="chip flex items-center gap-3 !p-3 text-left" onClick={() => choose(c.id)}>
              <Flag spec={c.flag} width={54} />
              <span className="flex-1">
                <b>{c.name}</b> {BORDERS.includes(c.id) && <span className="rounded bg-gold/25 px-1 text-[10px] text-gold">NEIGHBOUR</span>}
                <span className={`block text-xs ${TONE[stance(rel)]}`}>{mode === 'ally' ? `Relations ${rel} · ${stance(rel)}` : <span className="text-muted">Strength {odds.power} · needs military {odds.need}</span>}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Talks({ game, id, done }: { game: Game; id: number; done: (r: { game: Game; message: string; ok: boolean }) => void }) {
  const p = useSlot()!.profile;
  const c = countryById(id);
  const { opening, rounds } = useMemo(() => talk(game, id, p.country), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [picks, setPicks] = useState<Answer[]>([]);
  const [words, setWords] = useState('');
  const points = picks.reduce((s, a) => s + a.points, 0) + statement(id, words);
  const cost = picks.reduce((s, a) => s + a.cost, 0);
  const round = rounds[picks.length];
  const chance = allianceChance(game, id, points);
  const them = leaderName(game, id);
  const bubble = (who: 'them' | 'me', text: string, key: string) => (
    <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`max-w-[85%] rounded-2xl p-3 ${who === 'them' ? 'self-start rounded-tl-sm bg-white/10' : 'self-end rounded-tr-sm bg-gold text-ink'}`}>{text}</motion.div>
  );

  return (
    <div className="card flex flex-col gap-3 p-4">
      <div className="flex items-center gap-4">
        <Avatar spec={face(game, id)} crop="bust" className="h-36 rounded-xl bg-[#26386b]" />
        <div className="flex-1">
          <Flag spec={c.flag} width={90} />
          <h3 className="text-2xl font-bold">{c.leader.title} {them}</h3>
          <p className="text-sm text-muted">Summit with {c.name}</p>
          <Meter label="Chance they sign" value={chance} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {bubble('them', `Welcome, President ${p.name}. ${opening}`, 'open')}
        {picks.map((a, i) => [bubble('them', rounds[i].ask, `q${i}`), bubble('me', a.label, `a${i}`), bubble('them', a.reply, `r${i}`)])}
        {round && bubble('them', round.ask, `q${picks.length}`)}
      </div>
      {round ? (
        <div className="flex flex-col gap-2">{round.answers.map((a) => <button key={a.label} className="chip !p-3 text-left" onClick={() => { sfx.paper(); setPicks([...picks, a]); }}>{a.label}</button>)}</div>
      ) : (
        <>
          <label className="text-sm font-bold text-gold">Your closing words to {them} (optional, speak to what they care about)
            <textarea className="field mt-1 h-24 text-ivory" maxLength={600} value={words} onChange={(e) => setWords(e.target.value)} placeholder="Our two nations…" />
          </label>
          <button className="btn" onClick={() => {
            const r = proposeAlliance(game, id, points, cost);
            done({ game: r.game, ok: r.ok, message: r.ok ? `${them} signs! ${c.name} is now your ally.` : `${them} declines for now (${r.chance}% chance). Build trust and try again.` });
          }}>✍️ Put the treaty on the table{cost ? ` (${money(cost)} if signed)` : ''}</button>
        </>
      )}
    </div>
  );
}

export default function WorldAffairs() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const [mode, setMode] = useState<'ally' | 'war' | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [party, setParty] = useState(false);
  const citizen = game.role !== 'president';
  const finish = (r: { game: Game; message: string; ok: boolean }) => {
    update({ game: r.game });
    setNote({ text: r.message, ok: r.ok, key: Date.now() });
    setParty(r.ok && mode === 'ally');
    (r.ok ? sfx.cheer : sfx.bad)();
    setTarget(null);
    setMode(null);
  };
  const war = game.war;
  const odds = target ? conquestOdds(game, target) : null;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-3 p-3 pb-16">
      {party && <Particles kind="confetti" />}
      <Heading sub="Make friends at the summit table, or take the field.">War &amp; Alliances</Heading>
      {war && (
        <div className="card flex flex-col gap-3 !border-red-400 p-4">
          <h2 className="text-2xl font-bold">⚔️ War with {countryById(war.enemy).name} · month {war.months + 1}</h2>
          <Meter label="Your front (100% wins, 0% loses)" value={war.front} />
          <p className="text-sm">The war runs alongside your normal work: orders and wartime problems arrive in your Office each month, and morale falls while it lasts.</p>
          <div className="flex items-center gap-3"><Flag spec={countryById(war.enemy).flag} width={80} /><button className="btn-ghost" disabled={citizen} onClick={() => finish(makePeace(game))}>🕊️ Seek peace {war.front >= 55 ? '(on your terms)' : '(you will have to pay)'}</button></div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <button className="card cursor-pointer p-5 text-left hover:!border-[#00e676] disabled:opacity-60 aria-pressed:!border-[#00e676]" aria-pressed={mode === 'ally'} disabled={citizen || game.diplomacyUsed} onClick={() => { setMode('ally'); setTarget(null); setParty(false); }}>
          <span className="text-4xl">🕊️</span><h2 className="text-2xl font-bold">Declare an alliance</h2>
          <p className="text-sm">{game.diplomacyUsed ? 'You have used this month’s diplomatic move.' : 'Choose a country, then sit down with its president and make your case.'}</p>
        </button>
        <button className="card cursor-pointer p-5 text-left hover:!border-[#ff3d3d] disabled:opacity-60 aria-pressed:!border-[#ff3d3d]" aria-pressed={mode === 'war'} disabled={citizen || !!war} onClick={() => { setMode('war'); setTarget(null); setParty(false); }}>
          <span className="text-4xl">⚔️</span><h2 className="text-2xl font-bold">Declare war</h2>
          <p className="text-sm">{war ? 'One war at a time.' : 'Conquer a country. Damn hard, slow, and it drains everything.'}</p>
        </button>
      </div>

      {game.alliances.length > 0 && (
        <div className="card flex flex-wrap items-center gap-3 p-3">
          <b className="text-[#00e676]">Your allies</b>
          {game.alliances.map((id) => <span key={id} className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm"><Flag spec={countryById(id).flag} width={28} />{countryById(id).name}</span>)}
        </div>
      )}

      {mode && !target && <Picker game={game} mode={mode} choose={setTarget} />}
      {mode === 'ally' && target && <Talks key={target} game={game} id={target} done={finish} />}
      {mode === 'war' && target && odds && (
        <div className="card flex flex-col gap-3 !border-red-400 p-4">
          <div className="flex items-center gap-4">
            <Avatar spec={face(game, target)} crop="bust" className="h-32 rounded-xl bg-[#26386b]" />
            <div><Flag spec={countryById(target).flag} width={110} /><h3 className="text-2xl font-bold">{countryById(target).name}</h3><p className="text-sm">{countryById(target).area.toLocaleString('en')} km² · strength {odds.power}</p></div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {([['Military', game.stats.military, odds.need, ''], ['Treasury', game.stats.treasury, odds.cost, '$'], ['Morale', game.stats.morale, 50, '%']] as const).map(([label, have, need, unit]) => (
              <div key={label} className={`rounded-xl border-2 p-3 text-center ${have >= need ? 'border-emerald-400' : 'border-red-400'}`}>
                <div className="text-sm">{label}</div>
                <b className="text-xl">{unit === '$' ? money(have) : `${Math.round(have)}${unit}`}</b>
                <div className="text-xs">need {unit === '$' ? money(need) : `${need}${unit}`}</div>
              </div>
            ))}
          </div>
          <p className="text-sm">{odds.missing.length ? 'You are not ready. Build the army and treasury in Run Country first.' : `Mobilising costs ${money(odds.cost)}. Morale drops 8% at once and about 2% every month of fighting. Allies help your front.`}</p>
          <button className="btn" disabled={!!odds.missing.length} onClick={() => finish(declareWar(game, target))}>⚔️ Declare war on {countryById(target).name}</button>
          <button className="btn-ghost" onClick={() => setTarget(null)}>Choose another</button>
        </div>
      )}
      <Toast note={note} />
    </div>
  );
}
