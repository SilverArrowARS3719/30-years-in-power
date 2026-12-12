'use client';
import { useState, type ReactNode } from 'react';
import { hex, type FlagSpec } from '@/data/flagCatalog';
import { PROJECTS } from '@/data/extras';
import { activeProjects, money, startProject } from '@/lib/gov';
import { describe } from '@/lib/gov';
import { sfx } from '@/lib/sound';
import type { Game } from '@/lib/sim';
import { useSlot, useStore } from '@/store/game';
import Flag from '../Flag';
import { Heading, Toast, type Note } from '../ui';

const W = 1200, H = 520, GROUND = 380;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Block({ x, y = GROUND, w, h, fill, roof, lit = 2 }: { x: number; y?: number; w: number; h: number; fill: string; roof?: string; lit?: number }) {
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={fill} />
      {roof && <path d={`M${x - 3} ${y - h}l${w / 2 + 3} -16l${w / 2 + 3} 16z`} fill={roof} />}
      {range(Math.floor((h - 8) / 16)).map((r) => range(Math.floor((w - 6) / 12)).map((c) => (
        <rect key={`${r}-${c}`} x={x + 5 + c * 12} y={y - h + 8 + r * 16} width="6" height="8" fill={(r * 3 + c * 5) % lit ? '#22305c' : '#ffd97a'} />
      )))}
    </g>
  );
}
const Tag = ({ x, y = GROUND + 18, children }: { x: number; y?: number; children: ReactNode }) => <text x={x} y={y} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fdfaf2">{children}</text>;

const LANDMARK: Record<string, ReactNode> = {
  rail: <g><path d="M0 -26h1200" stroke="#cfd6ee" strokeWidth="5" />{range(14).map((i) => <rect key={i} x={30 + i * 86} y="-26" width="7" height="26" fill="#8f99bd" />)}<rect x="150" y="-46" width="150" height="18" rx="9" fill="#f4735f" />{range(8).map((i) => <rect key={i} x={162 + i * 16} y="-42" width="9" height="7" fill="#fff" />)}</g>,
  wall: <g><rect x="0" y="92" width="1200" height="16" fill="#8d95ad" />{range(30).map((i) => <path key={i} d={`M${i * 40} 92v16`} stroke="#666e88" />)}</g>,
  medcity: <g transform="translate(250 -40)"><Block x={0} y={0} w={64} h={120} fill="#e8eefc" lit={2} /><rect x="24" y="-142" width="16" height="44" fill="#e0344a" transform="translate(0 0)" /><rect x="10" y="-128" width="44" height="16" fill="#e0344a" /></g>,
  university: <g transform="translate(880 -40)"><rect x="0" y="-70" width="100" height="70" fill="#e9d9b0" /><path d="M-8 -70L50 -106L108 -70z" fill="#b99a57" />{range(5).map((i) => <rect key={i} x={10 + i * 19} y="-62" width="8" height="62" fill="#fff6da" />)}</g>,
  stadium: <g transform="translate(185 -4)"><ellipse cx="0" cy="-26" rx="86" ry="34" fill="#c9d2ee" /><ellipse cx="0" cy="-34" rx="66" ry="22" fill="#3d9c5a" />{[-78, 78].map((x) => <g key={x}><rect x={x - 2} y="-108" width="4" height="78" fill="#dfe4f5" /><circle cx={x} cy="-110" r="9" fill="#ffe9a0" /></g>)}</g>,
  harbour: <g transform="translate(120 132)"><path d="M0 0h110l-16 22h-78z" fill="#c0475f" /><rect x="22" y="-18" width="26" height="18" fill="#ffd066" /><rect x="52" y="-18" width="26" height="18" fill="#5fb0e8" /><path d="M150 0v-80h60" stroke="#ffd066" strokeWidth="6" fill="none" /><path d="M200 -80v30" stroke="#ffd066" strokeWidth="2" /></g>,
  space: <g transform="translate(70 -10)"><rect x="-40" y="-8" width="80" height="8" fill="#888fa8" /><rect x="14" y="-130" width="8" height="122" fill="#b5482f" /><path d="M-10 -8v-90q10 -34 20 0v90z" fill="#f4f6ff" /><path d="M-10 -34l-14 26h14zM10 -34l14 26h-14z" fill="#e0344a" /><circle cx="0" cy="-76" r="6" fill="#5fb0e8" /></g>,
  fusion: <g transform="translate(1150 -90)"><rect x="-30" y="-20" width="70" height="30" fill="#aeb8d8" /><circle cx="5" cy="-36" r="26" fill="#7de3f0" opacity=".85" /><ellipse cx="5" cy="-36" rx="38" ry="11" fill="none" stroke="#fff" strokeWidth="3" /></g>,
};

/** The capital city, drawn from the state of the country. */
export function City({ game, flag, name }: { game: Game; flag: FlagSpec; name: string }) {
  const s = game.sectors, e = game.stats.economy;
  const houses = 3 + Math.floor(s.housing / 8);
  const main = hex(flag.colors[0]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`The city of ${name}. It grows as you fund your services.`}>
      <rect width={W} height={H} fill="#7cc0ee" />
      <rect y="180" width={W} height="200" fill="#a9d8f4" />
      <circle cx="1080" cy="70" r="34" fill="#ffe27a" />
      <path d={`M0 ${GROUND}Q150 200 330 ${GROUND}Q520 230 720 ${GROUND}Q930 190 1200 ${GROUND}`} fill="#6ea86f" />
      <rect y={GROUND} width={W} height="110" fill="#57905a" />
      <rect y={GROUND + 110} width={W} height={H - GROUND - 110} fill="#2a72ab" />

      {/* offices rise with the economy, labs with technology */}
      {range(Math.floor(e / 14)).map((i) => <Block key={i} x={360 + i * 74} y={GROUND - 40} w={44} h={70 + ((i * 47) % 60) + e} fill={i % 2 ? '#3d558c' : '#4d69a6'} />)}
      {range(Math.floor(s.tech / 18)).map((i) => <g key={i}><Block x={20 + i * 52} y={GROUND - 70} w={34} h={60 + s.tech} fill="#2f8f9d" /><path d={`M${37 + i * 52} ${GROUND - 130 - s.tech}v-22`} stroke="#fff" strokeWidth="2" /></g>)}

      {/* the palace */}
      <g>
        <rect x="520" y={GROUND - 90} width="160" height="90" fill="#f3e6c0" />
        <path d={`M520 ${GROUND - 90}h160l-18-20h-124z`} fill="#c9a34f" />
        <path d={`M565 ${GROUND - 110}q35-56 70 0z`} fill={main} />
        {range(6).map((i) => <rect key={i} x={530 + i * 27} y={GROUND - 78} width="9" height="78" fill="#fffaea" />)}
        <path d={`M600 ${GROUND - 148}v-34`} stroke="#fff" strokeWidth="3" />
        <svg x="601" y={GROUND - 184} width="48" height="32"><Flag spec={flag} width="100%" /></svg>
        <Tag x={600}>Palace</Tag>
      </g>

      {/* hospital, school, police */}
      <Block x={290} w={78} h={30 + s.health} fill="#eef2fd" lit={3} />
      <path d={`M322 ${GROUND - 56 - s.health}h14v12h12v14h-12v12h-14v-12h-12v-14h12z`} fill="#e0344a" /><Tag x={329}>Hospital</Tag>
      <Block x={720} w={82} h={30 + s.education * 0.7} fill="#e2a45c" roof="#9c5b2e" lit={3} /><Tag x={761}>School</Tag>
      <Block x={826} w={56} h={24 + s.safety * 0.6} fill="#5a7bd0" roof="#2c4385" lit={3} /><Tag x={854}>Police</Tag>

      {/* homes */}
      {range(houses).map((i) => <Block key={i} x={900 + (i % 6) * 48} y={GROUND + Math.floor(i / 6) * 34} w={30} h={24} fill={['#f6b7a0', '#f7dc8b', '#c8e2a2'][i % 3]} roof="#a54a3a" lit={3} />)}
      {/* parks */}
      {range(Math.floor(s.environment / 6)).map((i) => <g key={i} transform={`translate(${30 + (i % 9) * 30 + (i > 8 ? 15 : 0)} ${GROUND + 30 + (i > 8 ? 30 : 0)})`}><rect x="-3" y="-4" width="6" height="14" fill="#6d4a2f" /><circle cy="-13" r="13" fill="#2f7d45" /></g>)}
      {/* families out in the streets */}
      {range(Math.floor(s.family / 9)).map((i) => <g key={i} transform={`translate(${330 + i * 34} ${GROUND + 56})`}><circle cy="-12" r="4" fill="#f0c9a0" /><path d="M-5 4l5-13 5 13z" fill={['#e0344a', '#ffd066', '#5fb0e8'][i % 3]} /></g>)}
      {/* road traffic */}
      <rect y={GROUND + 66} width={W} height="20" fill="#3a3f55" />
      {range(Math.floor(s.transport / 9)).map((i) => <rect key={i} x={40 + i * 108} y={GROUND + 69} width="34" height="13" rx="5" fill={['#e0344a', '#ffd066', '#5fb0e8', '#f4f6ff'][i % 4]} />)}

      {PROJECTS.map((p) => {
        const done = game.projects[p.id];
        if (done === undefined) return null;
        if (done >= p.months) return <g key={p.id} transform={`translate(0 ${GROUND})`}>{LANDMARK[p.id]}</g>;
        const i = activeProjects(game).findIndex((x) => x.id === p.id);
        return (
          <g key={p.id} transform={`translate(${430 + i * 300} ${GROUND + 8})`}>
            <path d="M0 0V-190H90M0 -190L-30 -190M0 -170L40 -190M70 -190v50" stroke="#ffb627" strokeWidth="6" fill="none" />
            <rect x="56" y="-140" width="28" height="18" fill="#c97b3a" />
            <rect x="-4" y="-216" width="68" height="22" rx="6" fill="#070916" />
            <Tag x={30} y={-200}>{p.icon} {Math.round((done / p.months) * 100)}%</Tag>
          </g>
        );
      })}
    </svg>
  );
}

export default function Capital() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const game = slot.game!;
  const p = slot.profile;
  const [note, setNote] = useState<Note | null>(null);
  const running = activeProjects(game).length;
  const start = (id: string) => {
    const r = startProject(game, id);
    update({ game: r.game });
    setNote({ text: r.message, ok: r.ok, key: Date.now() });
    (r.ok ? sfx.stamp : sfx.bad)();
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 p-3 pb-16">
      <Heading sub="It grows as you fund your services and finish national projects.">{p.capital}</Heading>
      <div className="card overflow-x-auto p-2"><div className="min-w-[640px]"><City game={game} flag={p.flag} name={p.capital} /></div></div>
      <section className="card p-5">
        <h3 className="border-b border-gold/40 pb-2 text-lg font-bold">National projects <span className="text-sm font-normal text-muted">· {running} of 2 building · paid monthly</span></h3>
        <div className="grid gap-x-6 md:grid-cols-2">
          {PROJECTS.map((x) => {
            const done = game.projects[x.id];
            const finished = done !== undefined && done >= x.months;
            return (
              <article key={x.id} className="flex flex-col gap-2 border-b border-line/70 py-4">
                <h4 className="text-base font-bold">{x.icon} {x.name}</h4>
                <p className="text-sm text-muted">{x.text} <b>{money(x.monthly)} a month for {x.months} months.</b></p>
                <p className="flex flex-wrap gap-1">{describe(game, x.reward).map(([t]) => <span key={t} className="rounded-full bg-[#0e6b41] px-2 py-0.5 text-xs font-semibold text-white">{t}</span>)}</p>
                {finished ? <p className="font-bold text-emerald-300">✓ Open to the public</p>
                  : done !== undefined ? (
                    <div role="progressbar" aria-label={`${x.name} progress`} aria-valuenow={done} aria-valuemin={0} aria-valuemax={x.months} className="h-4 overflow-hidden rounded-full bg-black/60"><div className="h-full bg-gold" style={{ width: `${(done / x.months) * 100}%` }} /></div>
                  ) : <button className="btn self-start !py-2" disabled={game.role !== 'president' || running >= 2} onClick={() => start(x.id)}>Break ground</button>}
              </article>
            );
          })}
        </div>
      </section>
      <Toast note={note} />
    </div>
  );
}
