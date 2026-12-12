'use client';
import type { IconType } from 'react-icons';
import { useId, type ReactNode } from 'react';
import * as G from 'react-icons/gi';
import { hex, type Emblem, type FlagSpec } from '@/data/flagCatalog';

// Silhouettes from game-icons.net (CC BY 3.0), credited on the title screen.
export const ICONS: Record<Exclude<Emblem, 'none'>, IconType> = {
  star: G.GiStarFormation, sun: G.GiSun, moon: G.GiMoon, griffin: G.GiGriffinSymbol, eagle: G.GiEagleEmblem, lion: G.GiLion,
  wolf: G.GiWolfHead, stag: G.GiStagHead, horse: G.GiHorseHead, elephant: G.GiElephant, bear: G.GiBearFace, tiger: G.GiSaberToothedCatHead,
  panda: G.GiPanda, turtle: G.GiSeaTurtle, camel: G.GiCamel, ram: G.GiRam, dragon: G.GiDragonHead, serpent: G.GiSeaSerpent,
  swan: G.GiSwan, crane: G.GiCrane, heron: G.GiHeron, bird: G.GiBirdTwitter, hummingbird: G.GiHummingbird, toucan: G.GiToucan,
  falcon: G.GiFalconMoon, condor: G.GiCondorEmblem, penguin: G.GiPenguin, crab: G.GiCrab, jellyfish: G.GiJellyfish,
  whale: G.GiWhaleTail, dolphin: G.GiDolphin, shell: G.GiNautilusShell, pearl: G.GiOysterPearl, coral: G.GiCoral,
  rabbit: G.GiRabbit, cat: G.GiCat, fox: G.GiFox, koala: G.GiKoala, oak: G.GiOak, pine: G.GiPineTree, palm: G.GiPalmTree,
  baobab: G.GiBaobab, fern: G.GiFern, wheat: G.GiWheat, grapes: G.GiGrapes, coffee: G.GiCoffeeBeans, lotus: G.GiLotusFlower,
  flower: G.GiButterflyFlower, rose: G.GiRose, sunflower: G.GiSunflower, shamrock: G.GiShamrock, maple: G.GiMapleLeaf,
  tree: G.GiFruitTree, mountain: G.GiMountains, volcano: G.GiVolcano, river: G.GiRiver, snowflake: G.GiSnowflake1,
  flame: G.GiFlame, drop: G.GiDrop, anchor: G.GiAnchor, sail: G.GiSailboat, galleon: G.GiGalleon, canoe: G.GiCanoe,
  lighthouse: G.GiLighthouse, compass: G.GiCompass, bridge: G.GiStoneBridge, tower: G.GiWhiteTower, temple: G.GiTempleGate,
  castle: G.GiCastle, crown: G.GiCrown, key: G.GiKey, bell: G.GiRingingBell, candle: G.GiCandleLight, harp: G.GiHarp,
  gear: G.GiGears, hammer: G.GiHammerNails, daggers: G.GiDaggers, arrow: G.GiArrowhead, shield: G.GiRoundShield,
  helmet: G.GiCenturionHelmet, feather: G.GiFeather, gem: G.GiCutDiamond, umbrella: G.GiUmbrella, scarab: G.GiScarabBeetle,
  boomerang: G.GiBoomerang, statue: G.GiStoneBust, cairn: G.GiStoneStack, mask: G.GiTribalMask, throne: G.GiStoneThrone,
  knot: G.GiKnot, starfish: G.GiSeaStar, owl: G.GiOwl,
};

const W = 300, H = 200;
const R = (x: number, y: number, w: number, h: number, c: string, k: string) => <rect key={k} x={x} y={y} width={w} height={h} fill={hex(c)} />;
const P = (d: string, c: string, k: string) => <path key={k} d={d} fill={hex(c)} />;

function field({ pattern, colors }: FlagSpec): ReactNode[] {
  const [a, b = 'white', c = a] = colors;
  const bg = R(0, 0, W, H, a, 'bg');
  switch (pattern) {
    case 'solid': return [bg];
    case 'h2': return [bg, R(0, H / 2, W, H / 2, b, '1')];
    case 'h3': return [bg, R(0, H / 3, W, H / 3, b, '1'), R(0, (2 * H) / 3, W, H / 3, c, '2')];
    case 'v2': return [bg, R(W / 2, 0, W / 2, H, b, '1')];
    case 'v3': return [bg, R(W / 3, 0, W / 3, H, b, '1'), R((2 * W) / 3, 0, W / 3, H, c, '2')];
    case 'hstripes': return colors.map((col, i) => R(0, (i * H) / colors.length, W, H / colors.length + 0.5, col, String(i)));
    case 'nordic': return [bg, R(80, 0, 36, H, b, '1'), R(0, 82, W, 36, b, '2')];
    case 'cross': return [bg, R(130, 36, 40, 128, b, '1'), R(86, 80, 128, 40, b, '2')];
    case 'saltire': return [bg, <path key="1" d={`M0 0L${W} ${H}M${W} 0L0 ${H}`} stroke={hex(b)} strokeWidth="30" />];
    case 'diagonal': return [bg, P(`M0 ${H}L${W} 0V${H}Z`, b, '1')];
    case 'chevron': return [bg, P(`M0 0L140 100L0 ${H}Z`, b, '1')];
    case 'canton': return [bg, R(0, 0, 130, 100, b, '1')];
    case 'quartered': return [bg, R(150, 0, 150, 100, b, '1'), R(0, 100, 150, 100, colors[2] ?? b, '2'), R(150, 100, 150, 100, colors[3] ?? a, '3')];
    case 'border': return [R(0, 0, W, H, b, 'b'), R(16, 16, W - 32, H - 32, a, '1')];
    case 'disc': return [bg, <circle key="1" cx={W / 2} cy={H / 2} r="62" fill={hex(b)} />];
    case 'waves': return [bg, P(`M0 110q37.5-26 75 0t75 0t75 0t75 0V${H}H0Z`, b, '1')];
    case 'hoist': return [bg, R(0, 0, 66, H, b, '1')];
    case 'base': return [bg, R(0, H - 56, W, 56, b, '1')];
    case 'pall': return [bg, P(`M0 0H50L170 80H300V120H170L50 ${H}H0V170L105 100L0 30Z`, b, '1')];
    case 'sunrays': return [bg, ...Array.from({ length: 8 }, (_, i) => P(`M0 ${H}L${W} ${i * 50 - 100}L${W} ${i * 50 - 75}Z`, b, String(i)))];
  }
}

const ANCHORS = { c: [150, 100], hoist: [56, 100], canton: [62, 50], fly: [224, 100], top: [150, 50], bottom: [150, 150] } as const;

export default function Flag({ spec, width = 120, className = '', title }: { spec: FlagSpec; width?: number | string; className?: string; title?: string }) {
  const id = useId();
  const Icon = spec.emblem === 'none' ? null : ICONS[spec.emblem];
  const [cx, cy] = spec.at ?? ANCHORS[spec.pos];
  const n = spec.count;
  const size = 84 * spec.size;
  // many emblems sit on a ring
  const spots = n === 1 ? [[cx, cy]] : Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = Math.min(58, size * (0.55 + n * 0.11));
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} className={`rounded-[3px] shadow-md ${className}`} role="img" aria-label={title ?? 'flag'}>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>
      {field(spec)}
      {Icon && spots.map(([x, y], i) => <Icon key={i} x={x - size / 2} y={y - size / 2} size={size} color={hex(spec.emblemColor)} />)}
      {spec.strokes?.map((k, i) => <path key={i} d={k.d} fill={k.fill ? hex(k.c) : 'none'} stroke={hex(k.c)} strokeWidth={k.w} strokeLinecap="round" strokeLinejoin="round" />)}
      <rect width={W} height={H} fill={`url(#${id})`} />
    </svg>
  );
}
