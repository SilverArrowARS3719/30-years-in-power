'use client';
import { useRef, useState } from 'react';
import { ACHIEVEMENTS, highlights } from '@/lib/extras';
import { landArea, legacy, yearOf, type Game } from '@/lib/sim';
import { DIFFICULTIES } from '@/data/extras';
import { GAME_NAME } from '@/lib/constants';
import { useSlot, type Profile } from '@/store/game';
import Avatar from '../Avatar';
import Flag from '../Flag';
import { Heading } from '../ui';

const W = 1080, H = 1350;

/** A poster of the reign so far, saved as a picture. Everything is drawn with SVG attributes so it exports as seen. */
export function LegacyCard({ game, p }: { game: Game; p: Profile }) {
  const ref = useRef<SVGSVGElement>(null);
  const [error, setError] = useState(false);
  const l = legacy(game), h = highlights(game);
  const years = game.status === 'ended' ? 30 : yearOf(game);
  const facts: [string, string][] = [
    ['World rank', `#${l.rank} of ${l.total}`], ['Land', `${landArea(game).toLocaleString('en')} km²`], ['Elections won', `${game.termsWon}`],
    ['Nations conquered', `${game.conquered.length}`], ['Alliances', `${game.alliances.length}`], ['Projects built', `${h.projects}`],
  ];
  const text = (x: number, y: number, size: number, fill: string, value: string, bold = true) => (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fill={fill} fontWeight={bold ? 700 : 400} fontFamily="Georgia, serif">{value}</text>
  );

  const picture = () => new Promise<Blob>((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(ref.current!)], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
      canvas.getContext('2d')!.drawImage(img, 0, 0, W, H);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no picture'))), 'image/png');
    };
    img.onerror = reject;
    img.src = url;
  });
  const save = async (share: boolean) => {
    setError(false);
    try {
      const file = new File([await picture()], 'my-legacy.png', { type: 'image/png' });
      if (share && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: GAME_NAME });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError(true); // closing the share sheet is not a failure
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ width: '100%', maxWidth: 420, height: 'auto' }} role="img" aria-label={`Legacy card for ${p.name}`}>
        <rect width={W} height={H} fill="#070916" />
        <rect x="24" y="24" width={W - 48} height={H - 48} fill="#1a2152" stroke="#ffd066" strokeWidth="6" />
        <rect x="44" y="44" width={W - 88} height={H - 88} fill="none" stroke="#ffd066" strokeWidth="2" opacity=".5" />
        {text(540, 118, 40, '#ffd066', GAME_NAME.toUpperCase())}
        {text(540, 196, 60, '#fdfaf2', p.country.slice(0, 26))}
        {text(540, 244, 32, '#cbd3f2', game.status === 'ended' ? l.title : `Year ${years} of 30 · ${DIFFICULTIES[game.difficulty].name}`, false)}
        <svg x="120" y="290" width="420" height="280"><Flag spec={p.flag} width="100%" /></svg>
        <svg x="590" y="270" width="340" height="340"><Avatar spec={p.avatar} crop="bust" /></svg>
        {text(540, 670, 46, '#fdfaf2', `President ${p.name}`.slice(0, 36))}
        {facts.map(([label, value], i) => {
          const x = 215 + (i % 3) * 325, y = 750 + Math.floor(i / 3) * 140;
          return <g key={label}><rect x={x - 145} y={y - 30} width="290" height="112" rx="10" fill="#2a3474" />{text(x, y + 26, 40, '#ffd066', value)}{text(x, y + 66, 24, '#cbd3f2', label, false)}</g>;
        })}
        {text(540, 1090, 28, '#ffd066', 'BEST MONTH')}
        {text(540, 1126, 28, '#fdfaf2', h.best, false)}
        {text(540, 1184, 28, '#ffd066', 'WORST MONTH')}
        {text(540, 1220, 28, '#fdfaf2', h.worst, false)}
        {text(540, 1284, 28, '#cbd3f2', `${h.achievements} of ${ACHIEVEMENTS.length} achievements`, false)}
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn" onClick={() => save(false)}>⬇ Save picture</button>
        <button className="btn-ghost" onClick={() => save(true)}>📤 Share</button>
      </div>
      {error && <p role="alert" className="text-red-300">The picture could not be made on this browser.</p>}
    </div>
  );
}

export default function Legacy() {
  const slot = useSlot()!;
  const game = slot.game!;
  const earned = ACHIEVEMENTS.filter((a) => game.achievements[a.id] !== undefined).length;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 p-3 pb-16">
      <Heading sub={`${earned} of ${ACHIEVEMENTS.length} achievements · ${DIFFICULTIES[game.difficulty].name} difficulty`}>Your legacy</Heading>
      <section className="card grid gap-2 p-4 sm:grid-cols-2">
        {ACHIEVEMENTS.map((a) => {
          const got = game.achievements[a.id] !== undefined;
          return (
            <div key={a.id} className={`flex items-center gap-3 rounded-md border p-3 ${got ? 'border-gold bg-raised' : 'border-line'}`}>
              <span aria-hidden className={`text-3xl ${got ? '' : 'opacity-35 grayscale'}`}>{a.icon}</span>
              <span><b className={got ? 'text-gold' : ''}>{a.name}</b>{got && ' ✓'}<span className="block text-xs text-muted">{a.how}</span></span>
            </div>
          );
        })}
      </section>
      <section className="card flex flex-col items-center gap-3 p-5">
        <h3 className="text-xl font-bold">Your legacy card</h3>
        <LegacyCard game={game} p={slot.profile} />
      </section>
    </div>
  );
}
