'use client';
import { animate, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import Avatar from '../Avatar';
import Flag from '../Flag';
import Pet from '../Pet';
import { Particles } from '../ui';
import { randomAvatar, rng } from '@/data/avatarParts';
import { hex, type FlagSpec } from '@/data/flagCatalog';
import { judgeByKeywords, type Verdict } from '@/lib/speech';
import { electionChance, holdElection, landArea, yearOf, type Game } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useSlot, useStore } from '@/store/game';

const SIGNS = ['VOTE!', 'JOBS NOW', 'WE ❤️ US', '3 MORE', 'CHANGE?', 'HI MUM', 'HOPE'];

/** The view from the podium: rows of citizens looking up at you. */
function Crowd({ mood, flag, seed }: { mood: 'wait' | 'cheer' | 'boo'; flag: FlagSpec; seed: number }) {
  const rows = useMemo(() => {
    const r = rng(seed);
    return [0, 1, 2].map((row) => Array.from({ length: 9 + (2 - row) * 3 }, (_, i) => ({ spec: randomAvatar(seed + row * 100 + i), sign: r() < 0.22 ? SIGNS[(r() * SIGNS.length) | 0] : null, flag: r() < 0.14, delay: r() * 0.5 })));
  }, [seed]);
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(#0d1b45_0%,#3f5fa8_28%,#f0a86a_40%,#26304f_41%,#171d33_100%)]" />
      <div className="absolute inset-x-0 top-[24%] flex justify-center gap-3 opacity-80">{Array.from({ length: 14 }, (_, i) => <div key={i} className="w-8 bg-[#131a33]" style={{ height: 24 + ((i * 37) % 50), marginTop: 74 - ((i * 37) % 50) }} />)}</div>
      {rows.map((people, row) => (
        <div key={row} className="absolute inset-x-[-6%] flex justify-center" style={{ top: `${34 + row * 15}%`, filter: `brightness(${0.62 + row * 0.19})` }}>
          {people.map((p, i) => (
            <div key={i} className={`relative shrink-0 ${mood === 'cheer' ? 'cheering' : ''}`} style={{ width: `${8 + row * 2.6}%` }}>
              <div style={{ animationDelay: `${p.delay}s` }}>
                {p.sign && <div className="mx-auto mb-[-14%] w-fit -rotate-3 rounded-sm bg-ivory px-1 text-[clamp(7px,1.3vw,13px)] font-black text-ink">{mood === 'boo' ? 'NO!' : p.sign}</div>}
                {p.flag && <div className="ml-[55%] mb-[-12%] w-[55%]"><Flag spec={flag} width="100%" /></div>}
                <Avatar spec={p.spec} crop="bust" className="w-full" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Count({ to, onDone }: { to: number; onDone: () => void }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, { duration: 3, onUpdate: (x) => setV(x), onComplete: onDone });
    return () => controls.stop();
  }, [to]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{Math.round(v)}%</>;
}

export default function Election() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  const [speech, setSpeech] = useState('');
  const [phase, setPhase] = useState<'write' | 'judging' | 'reaction' | 'count' | 'result'>('write');
  const [verdict, setVerdict] = useState<(Verdict & { source?: string }) | null>(null);
  const [result, setResult] = useState<{ game: Game; won: boolean; share: number } | null>(null);
  const words = speech.trim().split(/\s+/).filter(Boolean).length;
  const rival = game.role === 'citizen' ? game.rivalName : 'the Opposition';

  const deliver = async () => {
    setPhase('judging');
    const record = `Year ${yearOf(game)}, ${game.role === 'citizen' ? 'candidate returning as a citizen' : 'sitting president'}, morale ${Math.round(game.stats.morale)}, score ${Math.round(game.stats.score)}, treasury ${Math.round(game.stats.treasury)}, land ${landArea(game)} km2`;
    const v = await fetch('/api/judge-speech', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ speech, country: p.country, record }), signal: AbortSignal.timeout(20000) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .catch(() => ({ ...judgeByKeywords(speech, p.country), source: 'offline' }));
    setVerdict(v);
    setPhase('reaction');
    (v.score > -5 ? sfx.cheer : sfx.boo)();
  };
  const count = () => { setResult(holdElection(game, verdict!.score)); setPhase('count'); };
  const mood = phase === 'result' ? (result!.won ? 'cheer' : 'boo') : verdict ? (verdict.score > -5 ? 'cheer' : 'boo') : 'wait';

  return (
    <div className="relative h-[calc(100dvh-4rem)] min-h-[600px] overflow-hidden">
      <Crowd mood={mood} flag={p.flag} seed={game.seed + game.month} />
      {phase === 'result' && <Particles kind={result!.won ? 'confetti' : 'rain'} />}
      {phase === 'result' && result!.won && <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_20%_18%,#ffd76a88,transparent_14%),radial-gradient(circle_at_75%_12%,#f4735f88,transparent_12%),radial-gradient(circle_at_50%_22%,#6bb6e888,transparent_10%)]" />}

      <div className="absolute inset-x-0 top-2 text-center">
        <h1 className="text-2xl font-bold drop-shadow-lg sm:text-4xl">Election Day · Year {yearOf(game)}</h1>
        <p className="text-sm">{p.name} vs {rival} · chance before your speech: <b>{electionChance(game, 0)}%</b></p>
      </div>

      {/* podium, microphone and what you hold */}
      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-3">
        <div className="relative mx-auto mb-[-6px] flex justify-center" aria-hidden>
          <div className="h-10 w-1.5 rotate-[18deg] bg-[#222]" /><div className="mx-1 h-6 w-4 self-start rounded-full bg-[#333] ring-2 ring-[#666]" /><div className="mx-1 h-6 w-4 self-start rounded-full bg-[#333] ring-2 ring-[#666]" /><div className="h-10 w-1.5 -rotate-[18deg] bg-[#222]" />
        </div>
        <Pet id={p.petId} className="absolute -top-8 left-2 h-24" />
        <div className="rounded-t-3xl border-x-4 border-t-4 border-[#a87a45] bg-[linear-gradient(#5c3a20,#2b190d)] p-3 shadow-2xl">
          {phase === 'write' && (
            <div className="rounded-xl bg-ivory p-3 text-ink">
              <label htmlFor="speech" className="font-display font-bold">Your speech: how will you take {p.country} from trouble to greatness?</label>
              <textarea id="speech" className="mt-1 h-32 w-full resize-none rounded-lg border-2 border-ink/20 bg-white p-2 text-sm focus:border-ink focus:outline-none" maxLength={3000} value={speech} onChange={(e) => setSpeech(e.target.value)} placeholder="Citizens, this is my plan for jobs, schools, safety…" />
              <div className="flex items-center justify-between gap-2"><span className="text-xs">{words} words · say what you’ll actually do</span><button className="btn !py-2" disabled={words < 5} onClick={deliver}>🎤 Deliver speech</button></div>
            </div>
          )}
          {phase === 'judging' && <p role="status" className="animate-pulse py-10 text-center text-lg">The crowd is listening…</p>}
          {phase === 'reaction' && verdict && (
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center gap-2 py-2 text-center">
              <h2 className="text-2xl font-bold">{verdict.verdict}</h2>
              {verdict.reactions.map((r, i) => <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.5 }} className="rounded-full bg-black/40 px-3 py-1 text-sm">{r}</motion.p>)}
              <p>Speech effect: <b className={verdict.score >= 0 ? 'text-emerald-300' : 'text-red-300'}>{verdict.score >= 0 ? '+' : ''}{verdict.score}</b>{verdict.source === 'offline' && <span className="text-xs opacity-60"> (offline judge)</span>}</p>
              <button className="btn" autoFocus onClick={count}>🗳️ Count the votes</button>
            </motion.div>
          )}
          {(phase === 'count' || phase === 'result') && result && (
            <div className="flex flex-col items-center gap-3 py-3 text-center">
              <div className="flex w-full justify-around font-display text-4xl font-black">
                <div style={{ color: '#ffd76a' }}><Count to={result.share} onDone={() => { setPhase('result'); (result.won ? sfx.anthem : sfx.bad)(); }} /><div className="font-sans text-xs font-bold">{p.name}</div></div>
                <div><Count to={100 - result.share} onDone={() => {}} /><div className="font-sans text-xs font-bold">{rival}</div></div>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-white/30"><motion.div className="h-full" style={{ background: hex(p.flag.colors[0]) === '#ffffff' ? '#ffd76a' : '#e9bd4f' }} initial={{ width: 0 }} animate={{ width: `${result.share}%` }} transition={{ duration: 3 }} /></div>
              {phase === 'result' && <motion.div initial={{ scale: 0.3 }} animate={{ scale: 1 }}>
                <h2 className="text-3xl font-black">{result.won ? 'YOU WIN! 🎉' : 'You lost.'}</h2>
                <button className="btn mt-2" autoFocus onClick={() => update({ game: result.game })}>{result.won ? 'Back to the office' : 'Face the music'}</button>
              </motion.div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
