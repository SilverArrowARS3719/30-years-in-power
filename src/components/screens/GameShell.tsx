'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useLayoutEffect, useState } from 'react';
import Hud from '../Hud';
import GlobeView from '../GlobeView';
import Office from './Office';
import RunCountry from './RunCountry';
import Politics from './Politics';
import WorldAffairs from './WorldAffairs';
import Rankings from './Rankings';
import Capital from './Capital';
import Legacy from './Legacy';
import { Toast, type Note } from '../ui';
import { newAchievements } from '@/lib/extras';
import { sfx } from '@/lib/sound';
import YearReport from '../YearReport';
import WorldMap from '../WorldMap';
import MapScreen from './MapScreen';
import Election from './Election';
import Citizen from './Citizen';
import { Ending, SackedScreen } from './Outcomes';
import { Advisor } from '../ui';
import { useSlot, useStore } from '@/store/game';
import { hex } from '@/data/flagCatalog';
import type { MapMode } from '@/lib/mapImage';
import type { Game } from '@/lib/sim';

type Tab = 'office' | 'capital' | 'legacy' | 'run' | 'politics' | 'affairs' | 'rankings' | 'map';
const TABS: [Tab, string, string][] = [['office', '🏛️', 'Office'], ['run', '🏗️', 'Run Country'], ['capital', '🌆', 'Capital'], ['politics', '🤝', 'Politics'], ['affairs', '⚔️', 'War & Alliances'], ['rankings', '🏆', 'Rankings'], ['map', '🗺️', 'World Map'], ['legacy', '🏅', 'Legacy']];

const TOUR = [
  ['meters', 'These two decide your fate. If Morale hits 0 you will almost certainly be removed. If your President Score hits 0, you are fired instantly.'],
  ['date', 'One month at a time. Twelve months a year, thirty years in total. Elections come every three years.'],
  ['decisions', 'Every month I bring you two decisions and one worrying problem, one paper at a time. These are compulsory. Then simulate the month.'],
  ['nav', 'These are your other offices: spend the treasury in Run Country, watch your Capital grow, manage ministers in Politics, make alliances or war, check the rankings and your Legacy.'],
  ['globe', 'And this shows the whole planet from space. Good luck, President.'],
];

function Tour({ done }: { done: () => void }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState<DOMRect | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = document.querySelector(`[data-tour="${TOUR[i][0]}"]`);
      el?.scrollIntoView({ block: 'nearest' });
      setBox(el?.getBoundingClientRect() ?? null);
    };
    const t = setTimeout(measure, 350);
    window.addEventListener('resize', measure);
    return () => { clearTimeout(t); window.removeEventListener('resize', measure); };
  }, [i]);
  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Tips">
      {box ? <div className="absolute rounded-xl border-2 border-gold transition-all duration-300" style={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: Math.min(box.height + 12, innerHeight * 0.55), boxShadow: '0 0 0 9999px rgb(3 7 18 / .72)' }} /> : <div className="absolute inset-0 bg-ink/70" />}
      <div className="absolute inset-x-3 bottom-3 mx-auto max-w-xl">
        <Advisor>
          <p>{TOUR[i][1]}</p>
          <div className="mt-2 flex justify-end gap-2">
            <button className="btn-ghost" onClick={done}>Skip</button>
            <button className="btn !py-1.5" autoFocus onClick={() => (i + 1 < TOUR.length ? setI(i + 1) : done())}>{i + 1 < TOUR.length ? 'Next' : 'Start ruling'}</button>
          </div>
        </Advisor>
      </div>
    </div>
  );
}

function GlobeOverlay({ game, country, color, close }: { game: Game; country: string; color: string; close: () => void }) {
  const [mode, setMode] = useState<MapMode>('earth');
  const [flat, setFlat] = useState(false);
  const [state, setState] = useState({ conquered: game.conquered, relations: game.relations, playerColor: color });
  useEffect(() => { setState({ conquered: game.conquered, relations: game.relations, playerColor: color }); }, [game, color]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [close]);
  return (
    <motion.div initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex flex-col bg-[#03060f]" role="dialog" aria-modal="true" aria-label="Earth">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <h2 className="mr-auto text-2xl font-bold">🌍 Planet Earth</h2>
        <button className="chip" aria-pressed={!flat} onClick={() => setFlat(false)}>⚪ Globe</button>
        <button className="chip" aria-pressed={flat} onClick={() => setFlat(true)}>▭ Flat map</button>
        <span className="mx-1 text-ivory/30" aria-hidden>|</span>
        {(['earth', 'political', 'alliances'] as MapMode[]).map((m) => <button key={m} className="chip capitalize" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'alliances' ? 'friend / foe' : m}</button>)}
        <button className="btn !py-2" onClick={close} autoFocus>Close</button>
      </div>
      {flat
        ? <WorldMap className="min-h-0 flex-1" mode={mode} conquered={state.conquered} relations={mode === 'alliances' ? state.relations : null} playerName={country} playerColor={state.playerColor} />
        : <GlobeView state={state} mode={mode} playerName={country} className="min-h-0 flex-1" />}
      <p className="p-2 text-center text-sm text-muted">{flat ? 'Drag to move · scroll to zoom · press a country for its name' : `Drag to spin · scroll to zoom · the gold ring is ${country}`}{mode === 'alliances' && <> · <b className="text-[#00e676]">green = friend</b> · <b className="text-[#ff3d3d]">red = foe</b> · grey = neutral</>}</p>
    </motion.div>
  );
}

/** Add ?debug=1 to the address to jump around while testing. */
function Debug({ game }: { game: Game }) {
  const update = useStore((s) => s.update);
  const patch = (p: Partial<Game>, stats: Partial<Game['stats']> = {}) => update({ game: { ...game, ...p, stats: { ...game.stats, ...stats } } });
  const jump = (month: number) => patch({ month, nextElection: Math.ceil((month + 1) / 36) * 36 });
  return (
    <div className="fixed bottom-2 left-2 z-50 flex max-w-xs flex-wrap gap-1 rounded-lg bg-black/90 p-2 text-xs">
      <button className="btn-ghost" onClick={() => patch({}, { morale: 2 })}>morale 2</button>
      <button className="btn-ghost" onClick={() => patch({}, { score: 1 })}>score 1</button>
      <button className="btn-ghost" onClick={() => patch({}, { military: 200, treasury: 2000, morale: 90 })}>strong</button>
      <button className="btn-ghost" onClick={() => patch({ status: 'election' })}>election</button>
      <button className="btn-ghost" onClick={() => patch({ status: 'out', outReason: 'Debug sacking.' })}>sack</button>
      <button className="btn-ghost" onClick={() => jump(Math.min(359, game.month + 12))}>+1 year</button>
      <button className="btn-ghost" onClick={() => jump(359)}>last month</button>
    </div>
  );
}

export default function GameShell() {
  const slot = useSlot()!;
  const { update, quit } = useStore();
  const [tab, setTab] = useState<Tab>('office');
  const [globe, setGlobe] = useState(false);
  const game = slot.game!;
  const color = hex(slot.profile.flag.colors[0]);
  const playing = game.status === 'playing';
  const [award, setAward] = useState<Note | null>(null);
  // checked after every change, whichever screen caused it
  useEffect(() => {
    const won = newAchievements(game);
    if (!won.length) return;
    update({ game: { ...game, achievements: { ...game.achievements, ...Object.fromEntries(won.map((a) => [a.id, game.month])) } } });
    setAward({ text: `🏅 Achievement: ${won.map((a) => `${a.icon} ${a.name}`).join(', ')}`, ok: true, key: Date.now() });
    sfx.anthem();
  }, [game, update]);
  const debug = process.env.NODE_ENV !== 'production' && new URLSearchParams(location.search).has('debug');

  return (
    <div className="min-h-screen">
      <Hud game={game} onGlobe={() => setGlobe(true)} onMenu={quit} />
      {playing && (
        <nav className="flex gap-1 overflow-x-auto border-b border-gold/30 bg-black/25 p-2 sm:flex-wrap sm:justify-center" data-tour="nav">
          {TABS.map(([id, icon, label]) => (
            <button key={id} className="chip shrink-0" aria-pressed={tab === id} onClick={() => setTab(id)}>
              {id === 'office' && game.role === 'citizen' ? '🏠 Your flat' : `${icon} ${label}`}{id === 'affairs' && game.war ? ' 🔴' : ''}
            </button>
          ))}
        </nav>
      )}
      {game.status === 'election' ? <Election />
        : game.status === 'out' ? <SackedScreen />
        : game.status === 'ended' ? <Ending />
        : tab === 'map' ? <MapScreen />
        : tab === 'run' ? <RunCountry />
        : tab === 'politics' ? <Politics />
        : tab === 'affairs' ? <WorldAffairs />
        : tab === 'rankings' ? <Rankings />
        : tab === 'capital' ? <Capital />
        : tab === 'legacy' ? <Legacy />
        : game.role === 'citizen' ? <Citizen /> : <Office />}
      <AnimatePresence>{globe && <GlobeOverlay game={game} country={slot.profile.country} color={color} close={() => setGlobe(false)} />}</AnimatePresence>
      {game.report !== null && slot.step === 'game' && <YearReport game={game} />}
      {slot.step === 'tips' && <Tour done={() => update({ step: 'game' })} />}
      <Toast note={award} />
      {debug && <Debug game={game} />}
    </div>
  );
}
