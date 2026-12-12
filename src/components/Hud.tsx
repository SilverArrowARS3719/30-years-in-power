'use client';
import { motion } from 'framer-motion';
import { useStore } from '@/store/game';
import { MONTH_NAMES, MONTHS_TOTAL } from '@/lib/constants';
import { landArea, yearOf, type Game } from '@/lib/sim';
import { money } from '@/lib/gov';

function Meter({ label, icon, value }: { label: string; icon: string; value: number }) {
  return (
    <div className={`w-28 rounded-xl bg-black/45 px-2 py-1 sm:w-40 ${value < 20 ? 'danger' : ''}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="flex justify-between text-[11px] font-bold">
        <span>{icon} {label}</span>
        <motion.span key={Math.round(value)} initial={{ scale: 1.8, color: '#ffd76a' }} animate={{ scale: 1, color: '#f6f0de' }}>{Math.round(value)}%</motion.span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-black/60">
        <motion.div className="h-full rounded-full" animate={{ width: `${value}%`, backgroundColor: value < 20 ? '#ef4444' : value < 45 ? '#f59e0b' : '#34d399' }} transition={{ duration: 0.7 }} />
      </div>
    </div>
  );
}

export default function Hud({ game, onGlobe, onMenu }: { game: Game; onGlobe: () => void; onMenu: () => void }) {
  const { muted, toggleMute, musicOff, toggleMusic } = useStore();
  const s = game.stats;
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ink/90 p-2 backdrop-blur">
      <div className="flex items-center gap-2">
        <button className="btn-ghost !px-3" onClick={onMenu} aria-label="Save and go to menu">☰</button>
        <div data-tour="date">
          <div className="font-display text-lg font-bold leading-tight">{MONTH_NAMES[Math.min(game.month, MONTHS_TOTAL - 1) % 12]} · Year {yearOf(game)}</div>
          <div className="text-[11px] text-muted">💰 {money(s.treasury)} · 📈 Economy {Math.round(s.economy)}% · 🛡️ Army {Math.round(s.military)} · ⚖️ Stability {Math.round(s.stability)}% · 🗺️ {landArea(game).toLocaleString('en')} km²</div>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button className="btn-ghost !px-3" onClick={onGlobe} data-tour="globe">🌍<span className="hidden sm:inline">View Earth</span></button>
        <button className={`btn-ghost !px-3 ${musicOff ? 'line-through opacity-60' : ''}`} onClick={toggleMusic} aria-label={musicOff ? 'Turn music on' : 'Turn music off'} aria-pressed={!musicOff}>🎵</button>
        <button className="btn-ghost !px-3" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
        <div className="flex gap-2" data-tour="meters">
          <Meter label="Morale" icon="❤️" value={s.morale} />
          <Meter label="President" icon="⭐" value={s.score} />
        </div>
      </div>
    </header>
  );
}
