'use client';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { holdPress, judgePress, pressQuestion } from '@/lib/extras';
import type { Game } from '@/lib/sim';
import { sfx } from '@/lib/sound';
import { useStore } from '@/store/game';

/** Optional, once a month: a reporter asks, the president types an answer. */
export default function PressConference({ game, country }: { game: Game; country: string }) {
  const update = useStore((s) => s.update);
  const [ask, setAsk] = useState<ReturnType<typeof pressQuestion> | null>(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ score: number; verdict: string } | null>(null);
  const done = game.used.press === game.month;
  const close = () => { setAsk(null); setAnswer(''); setResult(null); };

  const deliver = async () => {
    setBusy(true);
    const record = `morale ${Math.round(game.stats.morale)}, rating ${Math.round(game.stats.score)}`;
    const v = await fetch('/api/judge-speech', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ speech: answer, country, record, question: ask!.question, topic: ask!.topic }), signal: AbortSignal.timeout(20000) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .catch(() => judgePress(answer, ask!.topic));
    setBusy(false);
    setResult(v);
    update({ game: holdPress(game, v.score) });
    (v.score >= 0 ? sfx.cheer : sfx.boo)();
  };

  return (
    <>
      <button className="btn-ghost self-center" disabled={done} onClick={() => setAsk(pressQuestion(game))}>{done ? '🎙️ Press conference held this month' : '🎙️ Hold a press conference (optional)'}</button>
      {ask && (
        <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/80 p-3" role="dialog" aria-modal="true" aria-label="Press conference">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card flex w-full max-w-xl flex-col gap-3 p-5">
            <p className="text-xs font-bold tracking-widest text-gold">🎙️ PRESS CONFERENCE · {ask.reporter}</p>
            <h3 className="text-2xl font-bold">“{ask.question}”</h3>
            {result ? (
              <>
                <p role="status" className="text-lg">{result.verdict}</p>
                <p>Effect: <b className={result.score >= 0 ? 'text-emerald-300' : 'text-red-300'}>{result.score >= 0 ? '+' : ''}{result.score}</b> with the public</p>
                <button className="btn" autoFocus onClick={close}>Leave the podium</button>
              </>
            ) : (
              <>
                <label htmlFor="press" className="sr-only">Your answer</label>
                <textarea id="press" autoFocus className="field h-28 resize-none" maxLength={1000} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Say what you will actually do…" />
                <div className="flex justify-end gap-2">
                  <button className="btn-ghost" onClick={close}>Cancel</button>
                  <button className="btn" disabled={busy || !answer.trim()} onClick={deliver}>{busy ? 'They are listening…' : 'Answer'}</button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}
