'use client';
import { motion } from 'framer-motion';
import { useMemo, useState, type ReactNode } from 'react';
import Avatar from '../Avatar';
import Pet from '../Pet';
import Flag, { ICONS } from '../Flag';
import FlagStudio from '../FlagStudio';
import { ADVISORS, advisorById } from '@/data/advisors';
import WorldMap from '../WorldMap';
import { Advisor, advisorSpec, Particles } from '../ui';
import * as P from '@/data/avatarParts';
import type { AvatarSpec } from '@/data/avatarParts';
import { PETS, petById } from '@/data/pets';
import { COLORS, EMBLEMS, PATTERNS, hex, type Emblem, type FlagSpec } from '@/data/flagCatalog';
import { COUNTRIES } from '@/data/countries';
import { similarFlag, similarName } from '@/lib/originality';
import { newGame } from '@/lib/sim';
import { DIFFICULTIES, type Difficulty } from '@/data/extras';
import { sfx } from '@/lib/sound';
import { useSlot, useStore, type SetupStep } from '@/store/game';

const STEPS: [SetupStep, string][] = [['president', 'President'], ['staff', 'Staff'], ['pet', 'Pet'], ['country', 'Country'], ['flag', 'Flag'], ['symbols', 'Symbols'], ['ceremony', 'Ceremony']];

function Frame({ title, hint, back, next, nextLabel = 'Continue', canNext = true, children }: { title: string; hint: ReactNode; back?: () => void; next: () => void; nextLabel?: string; canNext?: boolean; children: ReactNode }) {
  const step = useSlot()!.step;
  const quit = useStore((s) => s.quit);
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-4 p-4">
      <ol className="flex flex-wrap items-center justify-center gap-1 text-xs">
        {STEPS.map(([id, label], i) => <li key={id} className={`rounded-full px-3 py-1 ${id === step ? 'bg-gold font-bold text-ink' : 'bg-white/10'}`}>{i + 1}. {label}</li>)}
      </ol>
      <h1 className="text-center text-3xl font-bold sm:text-4xl">{title}</h1>
      <Advisor>{hint}</Advisor>
      <div className="flex-1">{children}</div>
      <div className="sticky bottom-0 flex justify-between gap-3 bg-gradient-to-t from-ink to-transparent py-3">
        <button className="btn-ghost" onClick={back ?? quit}>← {back ? 'Back' : 'Menu'}</button>
        <button className="btn" onClick={next} disabled={!canNext}>{nextLabel} →</button>
      </div>
    </div>
  );
}

const useGo = () => { const update = useStore((s) => s.update); return (step: SetupStep) => update({ step }); };

function Chips({ label, options, value, onPick }: { label: string; options: string[]; value: number; onPick: (i: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-gold">{label}</legend>
      <div className="flex flex-wrap gap-2">{options.map((o, i) => <button key={o} className="chip" aria-pressed={value === i} onClick={() => onPick(i)}>{o}</button>)}</div>
    </fieldset>
  );
}
function Swatches({ label, colors, value, onPick }: { label: string; colors: (string | null)[]; value: string | null; onPick: (c: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-gold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => <button key={c ?? 'none'} aria-label={c ?? 'natural'} aria-pressed={value === c} onClick={() => onPick(c as string)} className="h-9 w-9 rounded-full border-2 border-white/25 aria-pressed:scale-110 aria-pressed:border-gold aria-pressed:ring-2 aria-pressed:ring-gold" style={{ background: c ? hex(c) : 'linear-gradient(135deg,#777 45%,#fff 50%,#777 55%)' }} />)}
      </div>
    </fieldset>
  );
}

const TABS = ['Body', 'Face', 'Hair', 'Extras', 'Clothes', 'Feet'];

export function PresidentScreen() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const go = useGo();
  const [tab, setTab] = useState(0);
  const { profile } = slot;
  const a = profile.avatar;
  const set = (patch: Partial<AvatarSpec>) => setProfile({ avatar: { ...a, ...patch } });
  const randomise = () => {
    const r = P.randomAvatar((Math.random() * 1e9) | 0, a.gender);
    const keys: (keyof AvatarSpec)[][] = [['skin', 'face'], ['eyes', 'eyeColor', 'brows', 'nose', 'mouth', 'lipColor'], ['hair', 'hairColor', 'facialHair'], ['glasses', 'hat', 'hatColor'], ['shirt', 'shirtColor', 'neckwear', 'neckColor', 'bottom', 'bottomColor', 'coat', 'coatColor'], ['shoes', 'shoeColor', 'sockColor']];
    set(Object.fromEntries(keys[tab].map((k) => [k, r[k]])));
  };
  return (
    <Frame title="Who will lead the nation?" hint="Design your look. You were born in the country you are about to found, so your nationality is already sorted." next={() => go('staff')} canNext={!!profile.name.trim()} nextLabel={profile.name.trim() ? 'Continue' : 'Enter your name'}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="card flex flex-col gap-3 p-3 md:sticky md:top-3 md:self-start">
          <div className="rounded-xl bg-[radial-gradient(circle_at_50%_35%,#3a539a,#101a38)]">
            <Avatar spec={a} crop={tab === 1 || tab === 2 ? 'bust' : 'full'} className="mx-auto h-[38vh] w-full md:h-[52vh]" />
          </div>
          <label className="text-sm font-bold text-gold">Name<input className="field mt-1 text-ivory" value={profile.name} maxLength={30} placeholder="President's name" onChange={(e) => setProfile({ name: e.target.value })} /></label>
          <label className="text-sm font-bold text-gold">Age: {a.age}<input type="range" min={35} max={80} value={a.age} onChange={(e) => set({ age: Number(e.target.value) })} className="w-full accent-gold" /></label>
        </div>
        <div className="card flex flex-col gap-4 p-4">
          <div role="tablist" className="flex flex-wrap gap-2">
            {TABS.map((t, i) => <button key={t} role="tab" className="chip" aria-selected={tab === i} aria-pressed={tab === i} onClick={() => setTab(i)}>{t}</button>)}
            <button className="btn-ghost ml-auto" onClick={randomise}>🎲 Randomise</button>
          </div>
          {tab === 0 && <>
            <Chips label="Gender" options={['Male', 'Female']} value={a.gender === 'M' ? 0 : 1} onPick={(i) => set(i ? { gender: 'F', hair: 13, facialHair: 0, shirt: 3, neckwear: 4, lipColor: P.LIPS[1], shoes: 3 } : { gender: 'M', hair: 2, shirt: 0, neckwear: 1, lipColor: null, shoes: 0 })} />
            <Swatches label="Skin tone" colors={P.SKINS} value={a.skin} onPick={(skin) => set({ skin })} />
            <Chips label="Face shape" options={P.FACES} value={a.face} onPick={(face) => set({ face })} />
          </>}
          {tab === 1 && <>
            <Chips label="Eyes" options={P.EYES} value={a.eyes} onPick={(eyes) => set({ eyes })} />
            <Swatches label="Eye colour" colors={P.EYE_COLORS} value={a.eyeColor} onPick={(eyeColor) => set({ eyeColor })} />
            <Chips label="Eyebrows" options={P.BROWS} value={a.brows} onPick={(brows) => set({ brows })} />
            <Chips label="Nose" options={P.NOSES} value={a.nose} onPick={(nose) => set({ nose })} />
            <Chips label="Mouth" options={P.MOUTHS} value={a.mouth} onPick={(mouth) => set({ mouth })} />
            <Swatches label="Lip colour" colors={P.LIPS} value={a.lipColor} onPick={(lipColor) => set({ lipColor })} />
          </>}
          {tab === 2 && <>
            <Chips label="Hair style" options={P.HAIR} value={a.hair} onPick={(hair) => set({ hair })} />
            <Swatches label="Hair colour" colors={P.HAIR_COLORS} value={a.hairColor} onPick={(hairColor) => set({ hairColor })} />
            <Chips label="Facial hair" options={P.FACIAL_HAIR} value={a.facialHair} onPick={(facialHair) => set({ facialHair })} />
          </>}
          {tab === 3 && <>
            <Chips label="Glasses" options={P.GLASSES} value={a.glasses} onPick={(glasses) => set({ glasses })} />
            <Chips label="Hat" options={P.HATS} value={a.hat} onPick={(hat) => set({ hat })} />
            <Swatches label="Hat colour" colors={P.CLOTH} value={a.hatColor} onPick={(hatColor) => set({ hatColor })} />
          </>}
          {tab === 4 && <>
            <Chips label="Shirt" options={P.SHIRTS} value={a.shirt} onPick={(shirt) => set({ shirt })} />
            <Swatches label="Shirt colour" colors={P.CLOTH} value={a.shirtColor} onPick={(shirtColor) => set({ shirtColor })} />
            <Chips label="Coat" options={P.COATS} value={a.coat} onPick={(coat) => set({ coat })} />
            <Swatches label="Coat colour" colors={P.CLOTH} value={a.coatColor} onPick={(coatColor) => set({ coatColor })} />
            <Chips label="Neckwear" options={P.NECKWEAR} value={a.neckwear} onPick={(neckwear) => set({ neckwear })} />
            <Swatches label="Neckwear colour" colors={P.CLOTH} value={a.neckColor} onPick={(neckColor) => set({ neckColor })} />
            <Chips label="Trousers or skirt" options={P.BOTTOMS} value={a.bottom} onPick={(bottom) => set({ bottom })} />
            <Swatches label="Trousers / skirt colour" colors={P.CLOTH} value={a.bottomColor} onPick={(bottomColor) => set({ bottomColor })} />
          </>}
          {tab === 5 && <>
            <Chips label="Shoes" options={P.SHOES} value={a.shoes} onPick={(shoes) => set({ shoes })} />
            <Swatches label="Shoe colour" colors={P.CLOTH} value={a.shoeColor} onPick={(shoeColor) => set({ shoeColor })} />
            <Swatches label="Sock colour" colors={P.CLOTH} value={a.sockColor} onPick={(sockColor) => set({ sockColor })} />
          </>}
        </div>
      </div>
    </Frame>
  );
}

export function StaffPicker() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const { advisorId, advisorName } = slot.profile;
  const specs = useMemo(() => ADVISORS.map(advisorSpec), []);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {ADVISORS.map((a, i) => (
          <button key={a.id} className="chip flex flex-col items-center gap-1 text-center" aria-pressed={advisorId === a.id} onClick={() => setProfile({ advisorId: a.id, advisorName: a.name })}>
            <Avatar spec={specs[i]} crop="bust" className="h-32 w-full rounded-lg bg-[#26386b]" />
            <span className="text-base font-bold">{a.name}</span>
            <span className="text-xs font-normal text-muted">{a.style}</span>
          </button>
        ))}
      </div>
      <label className="text-sm font-bold text-gold">Their name (change it if you like)<input className="field mt-1 text-ivory" value={advisorName} maxLength={30} placeholder={advisorById(advisorId).name} onChange={(e) => setProfile({ advisorName: e.target.value })} /></label>
    </div>
  );
}

export function StaffScreen() {
  const go = useGo();
  return (
    <Frame title="Choose your Chief of Staff" hint="I brief you every month. Pick whoever you want beside you, and you can swap later in the Cabinet tab." back={() => go('president')} next={() => go('pet')}>
      <StaffPicker />
    </Frame>
  );
}

export function PetScreen() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const go = useGo();
  const { petId, petName } = slot.profile;
  return (
    <Frame title="The President's Pet" hint={`Every great leader needs a loyal friend. Yours ${petById(petId).sound} when the country does well.`} back={() => go('staff')} next={() => go('country')} canNext={!!petName.trim()} nextLabel={petName.trim() ? 'Continue' : 'Name your pet'}>
      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <div className="card flex flex-col items-center gap-3 p-4">
          <motion.div key={petId} initial={{ scale: 0.4, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }} className="w-full max-w-64"><Pet id={petId} className="w-full" /></motion.div>
          <input aria-label="Pet name" className="field text-center" value={petName} maxLength={20} placeholder="Name your pet" onChange={(e) => setProfile({ petName: e.target.value })} />
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {PETS.map((p) => <button key={p.id} className="chip flex flex-col items-center" aria-pressed={petId === p.id} onClick={() => setProfile({ petId: p.id })}><Pet id={p.id} className="w-full max-w-24" />{p.label}</button>)}
        </div>
      </div>
    </Frame>
  );
}

const names = COUNTRIES.map((c) => c.name);

function Warning({ text, fix, onFix, onKeep }: { text: ReactNode; fix: string; onFix: () => void; onKeep: () => void }) {
  return (
    <motion.div role="alert" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card flex flex-wrap items-center gap-3 !border-gold p-3 text-sm">
      <p className="flex-1">💡 {text}</p>
      <button className="btn-ghost" onClick={onFix}>{fix}</button>
      <button className="btn-ghost" onClick={onKeep}>Keep mine anyway</button>
    </motion.div>
  );
}

export function CountryScreen() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const go = useGo();
  const { country, capital, flag } = slot.profile;
  const [kept, setKept] = useState('');
  const close = country.trim() ? similarName(country, names) : null;
  const warn = close && !close.exact && kept !== country;
  return (
    <Frame title="Found your country" hint="This slice of coast on the Meridian Sea is yours: 730 km², the smallest nation on the planet. You share land borders with Hanvara and Siamvarre, so expect trouble." back={() => go('pet')} next={() => go('flag')} canNext={!!country.trim() && !!capital.trim() && !close?.exact && !warn}>
      <div className="flex flex-col gap-3">
        <WorldMap focusPlayer={11} playerName={country} playerColor={hex(flag.colors[0])} className="card h-[42vh]" />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-bold text-gold">Country name<input className="field mt-1 text-ivory" value={country} maxLength={28} placeholder="e.g. Aurora Isle" onChange={(e) => setProfile({ country: e.target.value })} /></label>
          <label className="text-sm font-bold text-gold">Capital city<input className="field mt-1 text-ivory" value={capital} maxLength={28} placeholder="e.g. Port Dawn" onChange={(e) => setProfile({ capital: e.target.value })} /></label>
        </div>
        {close?.exact && <p role="alert" className="card !border-red-400 p-3 text-sm">There is already a country called <b>{close.name}</b> on this planet. Pick a different name so the map doesn’t get confused.</p>}
        {warn && <Warning text={<>Heads up, that’s very close to <b>{close.name}</b>. Want to tweak it?</>} fix="Suggest a name" onFix={() => setProfile({ country: `New ${capital || 'Haven'} Isle` })} onKeep={() => setKept(country)} />}
      </div>
    </Frame>
  );
}

const POSITIONS: [FlagSpec['pos'], string][] = [['c', 'Centre'], ['hoist', 'Left'], ['fly', 'Right'], ['canton', 'Top left'], ['top', 'Top'], ['bottom', 'Bottom']];
const PATTERN_COLORS: Record<string, number> = { solid: 1, h3: 3, v3: 3, quartered: 4, hstripes: 5 };
const PALETTES = [['navy', 'gold', 'ivory'], ['crimson', 'white', 'black'], ['forest', 'gold', 'white'], ['sky', 'white', 'navy'], ['purple', 'silver', 'white'], ['turquoise', 'sand', 'coral'], ['black', 'red', 'gold'], ['magenta', 'lime', 'navy']];

export function FlagScreen() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const go = useGo();
  const f = slot.profile.flag;
  const [slotIx, setSlotIx] = useState(0);
  const [kept, setKept] = useState('');
  const set = (patch: Partial<FlagSpec>) => setProfile({ flag: { ...f, ...patch } });
  const nColors = PATTERN_COLORS[f.pattern] ?? 2;
  const colors = Array.from({ length: nColors }, (_, i) => f.colors[i] ?? PALETTES[0][i % 3]);
  const paint = (c: string) => set(slotIx < nColors ? { colors: colors.map((x, i) => (i === slotIx ? c : x)) } : { emblemColor: c });
  const code = JSON.stringify(f);
  const close = useMemo(() => similarFlag(f, COUNTRIES), [f]);
  const warn = close && kept !== code;
  const shuffle = () => {
    // keeps drawings; only the ready-made parts change
    const p = [...PALETTES[(Math.random() * PALETTES.length) | 0]].sort(() => Math.random() - 0.5);
    set({ colors: Array.from({ length: nColors }, (_, i) => p[i % 3]), emblemColor: p[2], emblem: EMBLEMS[1 + ((Math.random() * (EMBLEMS.length - 1)) | 0)] });
  };
  return (
    <Frame title="Design your flag" hint="Pick a layout, then drag the emblem anywhere, or draw your own logo right on the flag." back={() => go('country')} next={() => go('symbols')} canNext={!warn}>
      <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-3 md:sticky md:top-3 md:self-start">
          <div className="card p-3"><FlagStudio spec={{ ...f, colors }} onChange={set} /></div>
          <button className="btn-ghost" onClick={shuffle}>🎲 Surprise me</button>
          {warn && <Warning text={<>That’s very close to <b>{close}</b>’s flag. Want to tweak it?</>} fix="Shuffle colours" onFix={shuffle} onKeep={() => setKept(code)} />}
        </div>
        <div className="card flex flex-col gap-4 p-4">
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-gold">Layout</legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {PATTERNS.map((p) => <button key={p} aria-label={p} aria-pressed={f.pattern === p} className="chip !p-1" onClick={() => { const n = PATTERN_COLORS[p] ?? 2; set({ pattern: p, colors: Array.from({ length: n }, (_, i) => f.colors[i] ?? PALETTES[0][i % 3]) }); setSlotIx(0); }}><Flag spec={{ ...f, pattern: p, colors: Array.from({ length: PATTERN_COLORS[p] ?? 2 }, (_, i) => colors[i] ?? PALETTES[0][i % 3]), emblem: 'none', strokes: undefined }} width="100%" /></button>)}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            {colors.map((c, i) => <button key={i} className="chip flex items-center gap-2" aria-pressed={slotIx === i} onClick={() => setSlotIx(i)}><span className="h-4 w-4 rounded-full" style={{ background: hex(c) }} />Colour {i + 1}</button>)}
            <button className="chip flex items-center gap-2" aria-pressed={slotIx >= nColors} onClick={() => setSlotIx(9)}><span className="h-4 w-4 rounded-full" style={{ background: hex(f.emblemColor) }} />Emblem</button>
          </div>
          <Swatches label="Palette" colors={Object.keys(COLORS)} value={slotIx < nColors ? colors[slotIx] : f.emblemColor} onPick={paint} />
          <label className="text-sm font-bold text-gold">Custom colour <input type="color" className="ml-2 align-middle" value={hex(slotIx < nColors ? colors[slotIx] : f.emblemColor)} onChange={(e) => paint(e.target.value)} /></label>
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-gold">Emblem</legend>
            <div className="grid max-h-56 grid-cols-6 gap-2 overflow-y-auto pr-1 sm:grid-cols-9">
              {EMBLEMS.map((e) => { const I = e === 'none' ? null : ICONS[e as Exclude<Emblem, 'none'>]; return <button key={e} aria-label={e} title={e} aria-pressed={f.emblem === e} className="chip grid aspect-square place-items-center !p-1" onClick={() => set({ emblem: e })}>{I ? <I size={26} /> : '✕'}</button>; })}
            </div>
          </fieldset>
          <Chips label="Quick positions (or drag it on the flag)" options={POSITIONS.map((p) => p[1])} value={f.at ? -1 : POSITIONS.findIndex((p) => p[0] === f.pos)} onPick={(i) => set({ pos: POSITIONS[i][0], at: undefined })} />
          <label className="text-sm font-bold text-gold">Emblem size<input type="range" min={0.3} max={2.4} step={0.05} value={f.size} onChange={(e) => set({ size: Number(e.target.value) })} className="w-full accent-gold" /></label>
          <label className="text-sm font-bold text-gold">How many: {f.count}<input type="range" min={1} max={12} value={f.count} onChange={(e) => set({ count: Number(e.target.value) })} className="w-full accent-gold" /></label>
        </div>
      </div>
    </Frame>
  );
}

const ANIMALS: Emblem[] = ['eagle', 'lion', 'wolf', 'tiger', 'elephant', 'bear', 'horse', 'stag', 'turtle', 'dolphin', 'whale', 'owl', 'crane', 'panda', 'fox', 'koala', 'penguin', 'dragon', 'griffin', 'hummingbird'];
const FLOWERS: Emblem[] = ['lotus', 'rose', 'sunflower', 'flower', 'shamrock', 'coral', 'maple', 'oak', 'palm', 'fern', 'pine', 'wheat'];
const NAT_COLORS = ['navy', 'sky', 'red', 'crimson', 'orange', 'gold', 'yellow', 'green', 'emerald', 'turquoise', 'purple', 'pink', 'white', 'black', 'silver', 'brown'];

const SYMBOL_STEPS = ['Animal', 'Flower', 'Colours'];

export function SymbolsScreen() {
  const slot = useSlot()!;
  const setProfile = useStore((s) => s.setProfile);
  const go = useGo();
  const p = slot.profile;
  const [part, setPart] = useState(0);
  const grid = (label: string, list: Emblem[], value: string, pick: (e: string) => void) => (
    <fieldset className="card p-4">
      <legend className="sr-only">{label}</legend>
      <h2 className="mb-3 text-center text-2xl font-bold text-gold">{label}: <span className="capitalize text-ivory">{value}</span></h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {list.map((e) => { const I = ICONS[e as Exclude<Emblem, 'none'>]; return <button key={e} aria-pressed={value === e} className="chip flex flex-col items-center gap-2 !py-4" onClick={() => pick(e)}><I size={56} /><span className="capitalize">{e}</span></button>; })}
      </div>
    </fieldset>
  );
  return (
    <Frame title="National symbols" hint={['What animal stands for your people?', 'Now a flower or plant for the nation.', 'Last: up to three national colours.'][part]} back={() => (part ? setPart(part - 1) : go('flag'))} next={() => (part < 2 ? setPart(part + 1) : go('ceremony'))} canNext={part < 2 || p.colors.length > 0}>
      <div className="flex flex-col gap-4">
        <ol className="flex justify-center gap-2 text-sm">{SYMBOL_STEPS.map((s, i) => <li key={s} className={`rounded-full px-4 py-1 ${i === part ? 'bg-gold font-bold text-ink' : 'bg-white/10'}`}>{i + 1}. {s}</li>)}</ol>
        {part === 0 && grid('National animal', ANIMALS, p.animal, (animal) => setProfile({ animal }))}
        {part === 1 && grid('National flower or plant', FLOWERS, p.flower, (flower) => setProfile({ flower }))}
        {part === 2 && (
          <div className="card flex flex-col items-center gap-5 p-6">
            <Swatches label={`National colours (${p.colors.length}/3)`} colors={NAT_COLORS} value={null} onPick={(c) => setProfile({ colors: p.colors.includes(c) ? p.colors.filter((x) => x !== c) : [...p.colors, c].slice(-3) })} />
            <div className="flex flex-wrap justify-center gap-3">{p.colors.map((c) => <span key={c} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-lg capitalize"><span className="h-6 w-6 rounded-full border border-white/40" style={{ background: hex(c) }} />{c}</span>)}</div>
          </div>
        )}
        <div className="card flex items-center justify-center gap-4 !border-gold p-5">
          <span className="text-4xl" aria-hidden>🗣️</span>
          <p className="text-xl">National language: <b className="font-display text-3xl text-gold">English</b> <span className="text-base text-muted">🔒 locked</span></p>
        </div>
      </div>
    </Frame>
  );
}

export function CeremonyScreen() {
  const slot = useSlot()!;
  const update = useStore((s) => s.update);
  const go = useGo();
  const p = slot.profile;
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const Animal = ICONS[p.animal as Exclude<Emblem, 'none'>], Flower = ICONS[p.flower as Exclude<Emblem, 'none'>];
  return (
    <Frame title="The swearing-in ceremony" hint={`Raise your right hand, President ${p.name}. The whole island is watching.`} back={() => go('symbols')} next={() => { sfx.anthem(); update({ step: 'tips', game: newGame((Math.random() * 1e9) | 0, difficulty) }); }} nextLabel="Take office">
      <Particles kind="confetti" />
      <div className="card mx-auto flex max-w-2xl flex-col items-center gap-4 bg-[radial-gradient(circle_at_50%_20%,#3a539a,#101a38)] p-6 text-center">
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}><Flag spec={p.flag} width={240} /></motion.div>
        <div className="flex items-end justify-center">
          <Avatar spec={p.avatar} className="h-72" />
          <Pet id={p.petId} className="h-28" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">President {p.name}</h2>
          <p className="text-gold">of {p.country} · Capital: {p.capital}</p>
          <p className="mt-2 flex items-center justify-center gap-3 text-sm"><Animal size={28} /><Flower size={28} /> with {p.petName}, the {petById(p.petId).label.toLowerCase()}</p>
        </div>
      </div>
      <fieldset className="card mx-auto mt-4 grid w-full max-w-2xl gap-2 p-4 sm:grid-cols-3">
        <legend className="sr-only">Difficulty</legend>
        {(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => (
          <button key={id} type="button" className="chip flex flex-col gap-1 !p-3" aria-pressed={difficulty === id} onClick={() => setDifficulty(id)}>
            <span className="text-base">{DIFFICULTIES[id].icon} {DIFFICULTIES[id].name}</span>
            <span className="text-xs font-normal">{DIFFICULTIES[id].about}</span>
          </button>
        ))}
      </fieldset>
    </Frame>
  );
}
