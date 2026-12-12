import { COUNTRIES, countryById } from '../data/countries.ts';
import { rng } from '../data/avatarParts.ts';
import { SECTORS, type Sector } from '../data/government.ts';
import { DIFFICULTIES, PROJECTS, type Difficulty } from '../data/extras.ts';
import borders from '../data/borders.json' with { type: 'json' };
import { MONTH_NAMES, MONTHS_TOTAL, PLAYER_AREA, TERM } from './constants.ts';

/** Nations that share a land border with the player. */
export const BORDERS: number[] = borders;

export interface Effects { morale?: number; score?: number; treasury?: number; economy?: number; military?: number; stability?: number; relations?: Record<string, number>
  health?: number; education?: number; family?: number; housing?: number; transport?: number; safety?: number; environment?: number; tech?: number;
  birth?: number; plot?: number; seats?: number; friends?: number; war?: number; income?: number }
export interface Option { label: string; effects: Effects }
export interface Decision { id: string; year: number; month: number; kind: 'policy' | 'crisis'; title: string; text: string; options: Option[] }
export interface SabotageOption { label: string; risk: 'Safe' | 'Bold' | 'Reckless'; damage: number; bonus: number; catch: number; win: string; caught: string }
export interface Sabotage { title: string; text: string; options: SabotageOption[] }

export interface Stats { morale: number; score: number; treasury: number; economy: number; military: number; stability: number }
export interface Game {
  seed: number;
  month: number; // 0..359
  role: 'president' | 'citizen';
  status: 'playing' | 'election' | 'out' | 'ended';
  outReason: string;
  stats: Stats;
  relations: number[]; // index = nation id - 1
  conquered: number[];
  boughtLand: number;
  leaders: Record<number, string>; // replaced AI leaders
  nextElection: number;
  termsWon: number;
  campaign: number; // election bonus built as a citizen
  rivalSupport: number;
  rivalName: string;
  citizenTurn: number;
  diplomacyUsed: boolean;
  history: { month: number; morale: number; score: number }[];
  news: string[];
  // government
  sectors: Record<Sector, number>;
  tax: { income: number; gst: number; corp: number };
  birth: number; // children per woman
  population: number; // millions
  used: Record<string, number>; // programme/proposal/bill id -> month it was last used
  seats: number; // government seats out of 100
  cabinet: Record<string, number>; // ministry id -> minister id
  loyalty: Record<number, number>; // changes to a minister's loyalty
  plot: number; // 0..100 how close your enemies are to moving against you
  war: { enemy: number; front: number; months: number } | null;
  alliances: number[];
  log: string[]; // what you did this year
  yearStart: Stats & { birth: number; population: number; land: number; sectors: Record<Sector, number> };
  report: number | null; // year whose report is waiting to be read
  difficulty: Difficulty;
  projects: Record<string, number>; // project id -> months paid for
  achievements: Record<string, number>; // achievement id -> month earned
  pressWins: number;
  plotsSurvived: number;
  comeback: boolean;
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const roll = (g: Game, salt: number) => rng(g.seed + g.month * 997 + salt)();

const FIRST = ['Ada', 'Bram', 'Cass', 'Dorian', 'Elin', 'Faro', 'Gaia', 'Hollis', 'Ilsa', 'Joren', 'Kaia', 'Lior', 'Mira', 'Nils', 'Orla', 'Pax', 'Runa', 'Soren', 'Tavi', 'Vera'];
const LAST_A = ['Ash', 'Bel', 'Cor', 'Dun', 'Elm', 'Fen', 'Gal', 'Hart', 'Ivo', 'Kell', 'Lum', 'Mar', 'Nor', 'Oak', 'Quin', 'Rav', 'Sil', 'Thorn', 'Val', 'Wren'];
const LAST_B = ['berg', 'croft', 'dale', 'ev', 'ford', 'gard', 'holm', 'ika', 'mont', 'quist', 'ray', 'sen', 'stead', 'vik', 'worth'];
export function inventName(seed: number) {
  const r = rng(seed);
  const pick = (l: string[]) => l[(r() * l.length) | 0];
  return `${pick(FIRST)} ${pick(LAST_A)}${pick(LAST_B)}`;
}

const START_SECTORS = () => ({ health: 40, education: 42, family: 35, housing: 38, transport: 36, safety: 45, environment: 40, tech: 30 }) as Record<Sector, number>;

const snapshot = (g: Game) => ({ ...g.stats, birth: g.birth, population: g.population, land: landArea(g), sectors: { ...g.sectors } });

/** Friend, foe or neither: used by the map colours and the labels. */
export const stance = (rel: number) => (rel >= 10 ? 'friend' : rel <= -10 ? 'foe' : 'neutral');

/** Adds fields that did not exist in older saves. */
export function upgrade(g: Game): Game {
  const next = {
    sectors: START_SECTORS(), tax: { income: 15, gst: 9, corp: 17 }, birth: 1.1, population: 5.6, used: {}, seats: 58,
    cabinet: {}, loyalty: {}, plot: 0, war: null, alliances: [], log: [], report: null,
    difficulty: 'normal', projects: {}, achievements: {}, pressWins: 0, plotsSurvived: 0, comeback: false, ...(g as Partial<Game>),
  } as Game;
  next.yearStart ??= snapshot(next);
  return next;
}

export function newGame(seed: number, difficulty: Difficulty = 'normal'): Game {
  const r = rng(seed);
  return upgrade({
    seed, month: 0, role: 'president', status: 'playing', outReason: '',
    difficulty,
    stats: { morale: 60, score: 50, treasury: DIFFICULTIES[difficulty].treasury, economy: 45, military: 15, stability: 60 },
    relations: COUNTRIES.map(() => Math.round(r() * 90 - 40)),
    conquered: [], boughtLand: 0, leaders: {}, nextElection: TERM, termsWon: 0, campaign: 0,
    rivalSupport: 60, rivalName: '', citizenTurn: 0, diplomacyUsed: false,
    history: [{ month: 0, morale: 60, score: 50 }], news: [],
  } as unknown as Game);
}

export const yearOf = (g: Game) => Math.min(30, Math.floor(g.month / 12) + 1);
export const landArea = (g: Game) => PLAYER_AREA + g.boughtLand + g.conquered.reduce((s, id) => s + countryById(id).area, 0);
export const leaderName = (g: Game, id: number) => g.leaders[id] ?? countryById(id).leader.name;

/** Which nations {ally}, {rival}… stand for this month. */
export function cast(g: Game): Record<'ally' | 'rival' | 'neighbor' | 'superpower', number> {
  const free = COUNTRIES.filter((c) => !g.conquered.includes(c.id));
  const byRel = [...free].sort((a, b) => g.relations[b.id - 1] - g.relations[a.id - 1]);
  const near = free.filter((c) => BORDERS.includes(c.id));
  const big = [...free].sort((a, b) => b.area - a.area).slice(0, 6);
  const pick = <T,>(l: T[], salt: number) => l[(roll(g, salt) * l.length) | 0];
  const ally = pick(byRel.slice(0, 5), 1);
  const rival = pick(byRel.slice(-5), 2);
  return { ally: ally.id, rival: rival.id, neighbor: pick(near.length ? near : free, 3).id, superpower: pick(big, 4).id };
}

export function fill(text: string, g: Game, names: { country: string; capital: string; pet: string }) {
  const c = cast(g);
  return text.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in c ? countryById(c[key as keyof typeof c]).name : key in names ? names[key as keyof typeof names] : m);
}

export function apply(g: Game, fx: Effects, who = cast(g)) {
  const s = g.stats;
  const { harsh } = DIFFICULTIES[g.difficulty];
  const d = (v = 0) => (v < 0 ? v * harsh : v); // difficulty scales the setbacks only
  s.morale = clamp(s.morale + d(fx.morale));
  s.score = clamp(s.score + d(fx.score));
  s.treasury = clamp(s.treasury + (fx.treasury ?? 0), -200, 2000);
  s.economy = clamp(s.economy + d(fx.economy));
  s.military = clamp(s.military + (fx.military ?? 0), 0, 200);
  s.stability = clamp(s.stability + d(fx.stability));
  for (const k of SECTORS) g.sectors[k] = clamp(g.sectors[k] + (fx[k] ?? 0));
  g.birth = clamp(g.birth + (fx.birth ?? 0), 0.6, 3);
  g.plot = clamp(g.plot + ((fx.plot ?? 0) > 0 ? fx.plot! * harsh : fx.plot ?? 0));
  g.seats = clamp(g.seats + (fx.seats ?? 0), 0, 100);
  if (fx.friends) g.relations = g.relations.map((v) => clamp(v + fx.friends! / 4, -100, 100));
  if (fx.war && g.war) g.war.front = clamp(g.war.front + fx.war);
  if (fx.income !== undefined) g.tax.income = fx.income;
  for (const [key, n] of Object.entries(fx.relations ?? {})) {
    const id = who[key.replace(/[{}]/g, '') as keyof typeof who] ?? (Number(key) || 0);
    if (id) g.relations[id - 1] = clamp(g.relations[id - 1] + n, -100, 100);
  }
}

export const note = (g: Game, what: string) => { g.log.push(`${MONTH_NAMES[g.month % 12]}: ${what}`); };
const out = (g: Game, reason: string) => { g.status = 'out'; g.outReason = reason; };

export function checkRemoval(g: Game) {
  if (g.plot >= 100) {
    if (g.seats < 50) return out(g, 'Your own ministers moved against you, and you did not have the votes in parliament.');
    g.plot = 55;
    g.plotsSurvived++;
    g.news.unshift(`Your enemies tried to remove you. Your ${g.seats} seats saved you.`);
  }
  if (g.stats.score <= 0) return out(g, 'Your President Score hit zero. Parliament fired you on the spot.');
  if (g.stats.morale <= 0) {
    if (roll(g, 50) < 0.8) return out(g, 'The people lost all hope. A no-confidence vote removed you.');
    g.stats.morale = 10;
    g.news.unshift('You survived a no-confidence vote by a single seat!');
  }
}

function worldDrift(g: Game) {
  const r = rng(g.seed + g.month * 31);
  for (let k = 0; k < 14; k++) {
    const i = (r() * 174) | 0;
    g.relations[i] = clamp(g.relations[i] + Math.round(r() * 10 - 5), -100, 100);
  }
  const a = countryById(1 + ((r() * 174) | 0)), b = countryById(1 + ((r() * 174) | 0));
  const roll01 = r();
  if (a.id !== b.id && roll01 < 0.09) g.news.push(`War drums: ${a.name} and ${b.name} clash at the border.`);
  else if (a.id !== b.id && roll01 < 0.2) g.news.push(`${a.name} and ${b.name} sign a friendship pact.`);
  else if (roll01 < 0.27) {
    g.leaders[a.id] = inventName(g.seed + g.month);
    g.news.push(`${a.name} has a new leader: ${g.leaders[a.id]}.`);
  }
}

function advance(g: Game, months: number) {
  for (let i = 0; i < months && g.month < MONTHS_TOTAL; i++) {
    worldDrift(g);
    g.population = Math.max(1, g.population * (1 + (g.birth - 1.4) * 0.0009 + (g.stats.economy - 50) * 0.00002));
    g.month++;
    if (g.month % 12 === 0) g.report = g.month / 12;
  }
  g.diplomacyUsed = false;
}

/** Call once the player has read the yearly report. */
export function closeReport(prev: Game): Game {
  const g: Game = structuredClone(prev);
  g.report = null;
  g.log = [];
  g.yearStart = snapshot(g);
  return g;
}

/** Monthly tax take and running costs, in treasury units ($100M). */
export function budget(g: Game) {
  const size = g.stats.economy / 45;
  const income = size * g.tax.income * 0.25, gst = size * g.tax.gst * 0.3, corp = size * g.tax.corp * 0.2;
  const running = 5, army = g.stats.military / 40, empire = g.conquered.length * 2, war = g.war ? nationPower(g.war.enemy) * 0.3 : 0;
  return { income, gst, corp, running, army, empire, war, net: income + gst + corp + empire - running - army - war };
}

/** The war grinds on by one month. */
function fightMonth(g: Game) {
  const w = g.war;
  if (!w) return;
  const foe = countryById(w.enemy), power = nationPower(w.enemy);
  const allies = g.alliances.length * 1.5 + (DIFFICULTIES[g.difficulty].war - 1) * 6;
  w.months++;
  w.front = clamp(w.front + Math.max(-9, Math.min(6, (g.stats.military - power * 1.6) / 14)) + roll(g, 60) * 16 - 9 + allies);
  apply(g, { morale: -2, score: -0.5, stability: -1.5, economy: -1, military: -1, plot: 2 });
  if (w.front >= 100) {
    g.conquered.push(w.enemy);
    g.war = null;
    apply(g, { morale: 14, score: 12, economy: 6 });
    g.relations = g.relations.map((r) => clamp(r - 8, -100, 100));
    g.news.unshift(`VICTORY! ${foe.name} is now part of your country.`);
    note(g, `Won the war and took ${foe.name}.`);
  } else if (w.front <= 0 || g.stats.military <= 5) {
    g.war = null;
    apply(g, { morale: -18, score: -12, stability: -10, economy: -5, plot: 15 });
    g.relations[foe.id - 1] = -100;
    g.news.unshift(`Defeat. ${foe.name} drove your army back.`);
    note(g, `Lost the war against ${foe.name}.`);
  } else if (w.months >= 24) {
    g.war = null;
    apply(g, { morale: -4, score: -3 });
    g.news.unshift(`After two years of stalemate, a ceasefire is signed with ${foe.name}.`);
    note(g, `Ceasefire with ${foe.name}.`);
  } else g.news.push(`War with ${foe.name}: your front is at ${Math.round(w.front)}%.`);
}


/** National projects are paid for monthly and stall when the money runs out. */
function buildMonth(g: Game) {
  for (const p of PROJECTS) {
    const done = g.projects[p.id];
    if (done === undefined || done >= p.months) continue;
    if (g.stats.treasury < p.monthly) { g.news.push(`Work on the ${p.name} has stopped: the money ran out.`); continue; }
    g.stats.treasury -= p.monthly;
    g.projects[p.id] = done + 1;
    if (done + 1 === p.months) {
      apply(g, p.reward);
      g.news.unshift(`GRAND OPENING: the ${p.name} is finished!`);
      note(g, `Opened the ${p.name}.`);
    }
  }
}

/** President signs this month's choices and time moves on. Returns a new state. */
export function simulateMonth(prev: Game, chosen: Option[]): Game {
  const g: Game = structuredClone(prev);
  if (g.status !== 'playing' || g.role !== 'president') return g;
  g.news = [];
  const who = cast(g);
  const s = g.stats;
  // moods settle back towards the middle, so neither glory nor gloom lasts without effort
  s.morale -= Math.round((s.morale - 50) * 0.06);
  s.score -= Math.round((s.score - 50) * 0.03);
  for (const o of chosen) apply(g, o.effects, who);

  const avgRel = g.relations.reduce((a, b) => a + b, 0) / g.relations.length;
  const x = g.sectors;
  const living = (x.health + x.housing + x.safety + x.environment + x.family) / 5;
  const growth = (x.education + x.tech + x.transport) / 3;
  apply(g, {
    treasury: Math.round(budget(g).net),
    economy: (growth - 36) / 60 - (g.tax.corp - 17) * 0.03 - (g.tax.income - 15) * 0.015,
    morale: (s.economy > 65 ? 1 : s.economy < 30 ? -2 : 0) + (s.treasury < 0 ? -2 : 0) + (s.stability < 30 ? -1 : 0)
      + (living - 40) / 25 - (g.tax.income - 15) * 0.07 - (g.tax.gst - 9) * 0.12,
    score: (s.treasury < 0 ? -1 : 0) + (s.morale < 20 ? -2 : 0) + (s.military < 10 ? -1 : 0) + (s.economy > 60 ? 1 : 0) + (avgRel > 15 ? 1 : 0),
    // nothing stays fixed without money: sectors wear down, plots build when you look weak
    health: -0.3, education: -0.3, family: -0.3, housing: -0.3, transport: -0.3, safety: -0.3, environment: -0.3, tech: -0.3,
    birth: (x.family - 40) / 8000 - 0.001,
    plot: (s.morale < 45 ? 3 : -2) + (s.score < 45 ? 3 : -1) + (g.seats < 50 ? 2 : 0),
  }, who);
  fightMonth(g);
  buildMonth(g);
  for (const line of chosen) note(g, line.label);

  checkRemoval(g);
  advance(g, 1);
  g.history.push({ month: g.month, morale: s.morale, score: s.score });
  if (g.status === 'playing') {
    if (g.month >= MONTHS_TOTAL) g.status = 'ended';
    else if (g.month >= g.nextElection) g.status = 'election';
  }
  return g;
}

export function electionChance(g: Game, speechScore: number) {
  const s = g.stats;
  const base = g.role === 'president'
    ? 60 + (s.morale - 50) * 0.2 + (s.score - 50) * 0.3
    : 30 + g.campaign * 0.6 + (60 - g.rivalSupport) * 0.35;
  return Math.round(clamp(base + DIFFICULTIES[g.difficulty].election + clamp(speechScore, -25, 25), 5, 95));
}

export function holdElection(prev: Game, speechScore: number) {
  const g: Game = structuredClone(prev);
  const chance = electionChance(g, speechScore);
  const won = roll(g, 77) * 100 < chance;
  const share = Math.round(won ? 50.5 + (chance / 100) * 18 * (0.4 + roll(g, 78)) : 49.4 - ((100 - chance) / 100) * 18 * (0.4 + roll(g, 78)));
  if (won) {
    if (g.role === 'citizen') Object.assign(g.stats, { morale: Math.max(55, g.stats.morale), score: 50 });
    else g.stats.morale = clamp(g.stats.morale + 8);
    g.comeback ||= g.role === 'citizen';
    g.role = 'president';
    g.status = 'playing';
    g.seats = Math.max(51, Math.min(92, share + 4));
    g.plot = 0;
    note(g, `Won the election with ${share}% of the vote.`);
    g.termsWon++;
    g.nextElection = g.month + TERM;
    g.campaign = 0;
  } else out(g, g.role === 'citizen' ? 'The voters chose your rival again.' : 'You lost the election.');
  return { game: g, won, share, chance };
}

export function becomeCitizen(prev: Game): Game {
  const g: Game = structuredClone(prev);
  if (g.month >= MONTHS_TOTAL) { g.status = 'ended'; return g; }
  Object.assign(g, { role: 'citizen', status: 'playing', war: null, plot: 0, citizenTurn: 0, campaign: 0, rivalSupport: 60, rivalName: inventName(g.seed + g.month + 5), news: [] });
  return g;
}

/** One quarterly citizen action. 12 turns, then an election. */
export function sabotage(prev: Game, option: SabotageOption) {
  const g: Game = structuredClone(prev);
  const caught = roll(g, 90) < option.catch;
  if (caught) {
    g.campaign -= 8;
    g.rivalSupport = clamp(g.rivalSupport + 4);
  } else {
    g.campaign = clamp(g.campaign + option.bonus, -40, 40);
    g.rivalSupport = clamp(g.rivalSupport - option.damage);
    g.stats.stability = clamp(g.stats.stability - (option.risk === 'Reckless' ? 3 : 0));
  }
  const jailed = caught && option.risk === 'Reckless';
  const turns = jailed ? 2 : 1;
  g.news = [caught ? option.caught : option.win];
  if (jailed) g.news.push('You spend three months in a cell. A quarter is lost.');
  g.citizenTurn = Math.min(12, g.citizenTurn + turns);
  advance(g, 3 * turns);
  if (g.citizenTurn >= 12) g.status = 'election';
  if (g.month >= MONTHS_TOTAL) g.status = 'ended';
  return { game: g, caught };
}

export const nationPower = (id: number) => Math.round(12 + (Math.log10(countryById(id).area / 1000) / Math.log10(17000)) * 73);

export function conquestOdds(g: Game, id: number) {
  const power = nationPower(id);
  const need = Math.round(power * 1.5);
  const cost = power * 3;
  const missing = [
    g.stats.military < need && `military ${need} (you have ${g.stats.military})`,
    g.stats.treasury < cost && `treasury ${cost}`,
    g.stats.morale < 50 && 'morale 50',
  ].filter(Boolean) as string[];
  const cap = 0.35 - power / 400;
  const chance = missing.length ? 0 : clamp((0.08 + (g.stats.military - need) / 250) * DIFFICULTIES[g.difficulty].war, 0.02, cap);
  return { power, need, cost, chance, missing };
}

export type Move = 'visit' | 'resources' | 'trade' | 'sanction' | 'buy';

/** One diplomatic move a month. */
export function diplomacy(prev: Game, id: number, move: Move) {
  const g: Game = structuredClone(prev);
  const c = countryById(id);
  const rel = g.relations[id - 1];
  const bump = (n: number) => { g.relations[id - 1] = clamp(g.relations[id - 1] + n, -100, 100); };
  const done = (message: string, ok = true) => { g.diplomacyUsed = true; note(g, message); checkRemoval(g); return { game: g, message, ok }; };
  if (g.role !== 'president' || g.status !== 'playing' || g.diplomacyUsed || g.conquered.includes(id) || g.war?.enemy === id) return { game: prev, message: 'No move available this month.', ok: false };

  switch (move) {
    case 'visit': apply(g, { treasury: -5 }); bump(12); return done(`A warm state visit to ${c.name}.`);
    case 'resources':
      if (rel < 10) { bump(-3); return done(`${c.name} politely refuses to send resources.`, false); }
      apply(g, { treasury: 18, economy: 1 }); bump(-8); return done(`${c.name} ships you fuel and grain.`);
    case 'trade':
      if (rel < 0) { bump(-3); return done(`${c.name} will not trade with you yet.`, false); }
      apply(g, { economy: 3, score: 1 }); bump(10); return done(`Trade deal signed with ${c.name}.`);
    case 'sanction': apply(g, { morale: rel < -20 ? 3 : -3, economy: -1, score: rel < -20 ? 1 : -2 }); bump(-30); return done(`Sanctions imposed on ${c.name}.`);
    case 'buy': {
      const price = nationPower(id) * 6;
      if (rel < 40 || g.stats.treasury < price) return { game: prev, message: `${c.name} needs friendship 40+ and you need ${price} treasury.`, ok: false };
      const km = Math.max(50, Math.round(c.area * 0.02));
      apply(g, { treasury: -price, score: 4, morale: 4 }); g.boughtLand += km; return done(`You bought ${km.toLocaleString('en')} km² from ${c.name}!`);
    }
  }
}

/** Start a war that runs month by month alongside everything else. */
export function declareWar(prev: Game, id: number) {
  const fail = (message: string) => ({ game: prev, message, ok: false });
  if (prev.war) return fail('You are already at war.');
  if (prev.role !== 'president' || prev.status !== 'playing' || prev.conquered.includes(id)) return fail('No war can be declared now.');
  if (prev.alliances.includes(id)) return fail('You cannot attack your own ally.');
  const odds = conquestOdds(prev, id);
  if (odds.missing.length) return fail(`You are not ready: need ${odds.missing.join(', ')}.`);
  const g: Game = structuredClone(prev);
  g.war = { enemy: id, front: 35, months: 0 };
  apply(g, { treasury: -odds.cost, morale: -8, stability: -5, plot: 10 });
  g.relations = g.relations.map((r) => clamp(r - 5, -100, 100));
  g.relations[id - 1] = -100;
  note(g, `Declared war on ${countryById(id).name}.`);
  checkRemoval(g);
  return { game: g, message: `War declared on ${countryById(id).name}. Command it from your monthly memos.`, ok: true };
}

/** How likely a president is to agree to an alliance, 0..100. */
export const allianceChance = (g: Game, id: number, pitch: number) =>
  Math.round(clamp(28 + g.relations[id - 1] * 0.6 + (g.stats.score - 50) * 0.4 + pitch - nationPower(id) * 0.2, 3, 95));

export function proposeAlliance(prev: Game, id: number, pitch: number, cost: number) {
  const g: Game = structuredClone(prev);
  const name = countryById(id).name;
  const chance = allianceChance(g, id, pitch);
  const ok = roll(g, id + 300) * 100 < chance;
  g.diplomacyUsed = true;
  if (ok) {
    g.alliances = [...new Set([...g.alliances, id])];
    apply(g, { treasury: -cost, military: 6, stability: 4, score: 4, morale: 2 });
    g.relations[id - 1] = 90;
    note(g, `Signed an alliance with ${name}.`);
  } else {
    g.relations[id - 1] = clamp(g.relations[id - 1] - 4, -100, 100);
    note(g, `Alliance talks with ${name} failed.`);
  }
  return { game: g, ok, chance };
}

export function legacy(g: Game) {
  const s = g.stats;
  const mine = s.score * 2 + s.morale + s.economy + s.military / 2 + s.stability + Math.log10(landArea(g) / 700) * 40 + g.termsWon * 8;
  const ais = COUNTRIES.filter((c) => !g.conquered.includes(c.id)).map((c) => 150 + rng(c.id * 13)() * 230 + nationPower(c.id));
  const rank = 1 + ais.filter((a) => a > mine).length;
  const title = rank === 1 ? 'Best President in the World' : rank <= 10 ? 'A New Era of Dominance' : rank <= 50 ? 'Respected World Leader' : rank <= 120 ? 'A Steady Pair of Hands' : 'The Great Downfall';
  return { rank, total: ais.length + 1, title, power: Math.round(mine) };
}
