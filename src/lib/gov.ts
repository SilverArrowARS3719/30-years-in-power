import { BILLS, MINISTRIES, type Ministry, type Programme } from '../data/government.ts';
import { countryById } from '../data/countries.ts';
import { avatarFromLook, randomAvatar, rng, type AvatarSpec } from '../data/avatarParts.ts';
import { apply, cast, checkRemoval, inventName, nationPower, note, BORDERS, type Decision, type Effects, type Game } from './sim.ts';
import { TERM } from './constants.ts';
import { PROJECTS, WORLD_EVENTS } from '../data/extras.ts';

export const money = (units: number) => `${units < 0 ? '−' : ''}$${(Math.abs(units) / 10).toFixed(1)}B`;

export interface Minister { id: number; name: string; age: number; skill: number; loyalty: number; ambition: number; avatar: AvatarSpec }
const TRAITS = ['Workaholic', 'Smooth talker', 'Numbers wizard', 'Street fighter', 'Quiet operator', 'Idealist', 'Old hand', 'Rising star'];
export const trait = (m: Minister) => TRAITS[m.id % TRAITS.length];

/** 24 possible ministers, the same every time for one save. */
export function candidates(g: Game): Minister[] {
  return Array.from({ length: 24 }, (_, id) => {
    const r = rng(g.seed + id * 7919);
    const gender = r() < 0.5 ? 'M' : 'F';
    const age = 32 + Math.floor(r() * 36);
    return {
      id, age, name: inventName(g.seed + id * 131),
      skill: 35 + Math.floor(r() * 60),
      loyalty: Math.max(0, Math.min(100, 35 + Math.floor(r() * 60) + (g.loyalty[id] ?? 0))),
      ambition: 20 + Math.floor(r() * 75),
      avatar: { ...randomAvatar(g.seed + id * 17, gender), age },
    };
  });
}
export const ministerOf = (g: Game, ministry: string) => candidates(g)[g.cabinet[ministry] ?? MINISTRIES.findIndex((m) => m.id === ministry)];

/** The minister most likely to be plotting: ambitious and not loyal. */
export function plotter(g: Game) {
  return MINISTRIES.map((m) => ({ ministry: m, who: ministerOf(g, m.id) })).sort((a, b) => (b.who.ambition - b.who.loyalty) - (a.who.ambition - a.who.loyalty))[0];
}

type Result = { game: Game; message: string; ok: boolean };
const no = (game: Game, message: string): Result => ({ game, message, ok: false });
const active = (g: Game) => g.role === 'president' && g.status === 'playing';

/** Good ministers get more out of the same money. */
export function scaled(g: Game, ministry: string, fx: Effects): Effects {
  const k = 0.6 + ministerOf(g, ministry).skill / 125;
  return Object.fromEntries(Object.entries(fx).map(([key, v]) => [key, typeof v === 'number' && v > 0 && key !== 'plot' ? Math.round(v * k * 100) / 100 : v]));
}

export const cooling = (g: Game, id: string, months: number) => (g.used[id] === undefined ? 0 : Math.max(0, g.used[id] + months - g.month));

function spend(prev: Game, key: string, wait: number, cost: number, effects: Effects, done: string): Result {
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (cooling(prev, key, wait)) return no(prev, `Available again in ${cooling(prev, key, wait)} months.`);
  if (cost > 0 && prev.stats.treasury < cost) return no(prev, `Not enough money: you need ${money(cost)} and have ${money(prev.stats.treasury)}.`);
  const g: Game = structuredClone(prev);
  g.used[key] = g.month;
  apply(g, { treasury: -cost });
  apply(g, effects);
  note(g, done);
  checkRemoval(g);
  return { game: g, message: done, ok: true };
}

/** Each programme can be funded once a year. */
export const runProgramme = (g: Game, ministry: Ministry, p: Programme) =>
  spend(g, p.id, 12, p.cost, scaled(g, ministry.id, p.effects), `Funded “${p.title}” (${money(p.cost)}).`);

/** One optional proposal per ministry per quarter. */
export const proposalOf = (g: Game, m: Ministry) => m.proposals[(Math.floor(g.month / 3) + m.id.length) % m.proposals.length];
export function decideProposal(prev: Game, ministry: Ministry, approve: boolean): Result {
  const p = proposalOf(prev, ministry);
  const key = `q-${ministry.id}`, quarter = Math.floor(prev.month / 3);
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (prev.used[key] === quarter) return no(prev, 'Already decided this quarter.');
  if (approve && p.cost > prev.stats.treasury) return no(prev, `Not enough money: you need ${money(p.cost)}.`);
  const g: Game = structuredClone(prev);
  g.used[key] = quarter;
  if (approve) {
    apply(g, { treasury: -p.cost });
    apply(g, scaled(g, ministry.id, p.effects));
    note(g, `Approved “${p.title}”.`);
  }
  checkRemoval(g);
  return { game: g, message: approve ? `Approved: ${p.title}.` : `Rejected: ${p.title}.`, ok: true };
}

export function setTax(prev: Game, tax: Game['tax']): Result {
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (cooling(prev, 'tax', 6)) return no(prev, `Taxes were changed recently. Wait ${cooling(prev, 'tax', 6)} months.`);
  const g: Game = structuredClone(prev);
  const rise = tax.income - g.tax.income + (tax.gst - g.tax.gst) * 1.5;
  g.tax = tax;
  g.used.tax = g.month;
  apply(g, { morale: -rise * 0.5, score: rise > 8 ? -3 : rise < -8 ? -1 : 0 });
  note(g, `Set taxes: income ${tax.income}%, GST ${tax.gst}%, corporate ${tax.corp}%.`);
  checkRemoval(g);
  return { game: g, message: 'New tax rates are in force.', ok: true };
}

export function appoint(prev: Game, ministry: string, id: number): Result {
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (MINISTRIES.some((m) => ministerOf(prev, m.id).id === id)) return no(prev, 'That person already holds a ministry.');
  const g: Game = structuredClone(prev);
  const old = ministerOf(g, ministry);
  g.cabinet[ministry] = id;
  g.loyalty[old.id] = (g.loyalty[old.id] ?? 0) - 25;
  g.loyalty[id] = (g.loyalty[id] ?? 0) + 8;
  apply(g, { plot: old.ambition > 60 ? 6 : -2, stability: -1 });
  const who = ministerOf(g, ministry);
  note(g, `Made ${who.name} minister for ${MINISTRIES.find((m) => m.id === ministry)!.name}, replacing ${old.name}.`);
  return { game: g, message: `${who.name} takes over from ${old.name}.`, ok: true };
}

export type Handle = 'dinner' | 'promise' | 'investigate' | 'warn';
export function handleMinister(prev: Game, ministry: string, how: Handle): Result {
  const who = ministerOf(prev, ministry);
  const loyal = (g: Game, n: number) => { g.loyalty[who.id] = (g.loyalty[who.id] ?? 0) + n; };
  const g: Game = structuredClone(prev);
  const [cost, fx, loyalty, text]: [number, Effects, number, string] =
    how === 'dinner' ? [3, { plot: -10 }, 12, `Private dinner with ${who.name}. They seem warmer.`]
    : how === 'promise' ? [0, { plot: -18, score: -3 }, 20, `You hinted ${who.name} could succeed you.`]
    : how === 'investigate' ? (who.loyalty < 50 ? [5, { plot: -30, morale: 2 }, -10, `Investigators found ${who.name} plotting. The network is broken.`] : [5, { plot: 5, morale: -3, score: -3 }, -20, `${who.name} was clean, and is now furious.`])
    : [0, { plot: -6, stability: -1 }, -6, `You warned ${who.name} to stay in line.`];
  const res = spend(g, `${how}-${who.id}`, 6, cost, fx, text);
  if (!res.ok) return no(prev, res.message);
  loyal(res.game, loyalty);
  return res;
}

export const billChance = (g: Game, id: string) => Math.round(Math.max(3, Math.min(97, 50 + (g.seats - 50) * 2.4 + BILLS.find((b) => b.id === id)!.support * 3 + (g.stats.score - 50) * 0.3)));

export function tableBill(prev: Game, id: string): Result & { votes?: number } {
  const bill = BILLS.find((b) => b.id === id)!;
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (prev.used[id] !== undefined && prev.used[id] < 0) return no(prev, 'This is already law.');
  if (cooling(prev, id, 12) || cooling(prev, 'bill', 2)) return no(prev, 'Parliament needs time before the next vote.');
  const g: Game = structuredClone(prev);
  const roll = rng(g.seed + g.month * 13 + bill.title.length)();
  const passed = roll * 100 < billChance(g, id);
  const votes = Math.round(passed ? 51 + roll * 14 : 49 - roll * 14);
  g.used.bill = g.month;
  g.used[id] = passed ? -1 : g.month;
  if (passed) apply(g, bill.effects);
  else apply(g, { score: -3, plot: 6 });
  note(g, passed ? `Passed the ${bill.title} (${votes}–${100 - votes}).` : `The ${bill.title} was voted down.`);
  checkRemoval(g);
  return { game: g, ok: passed, votes, message: passed ? `Passed ${votes} votes to ${100 - votes}. It is now law.` : `Defeated, ${votes} votes to ${100 - votes}.` };
}

export type House = 'negotiate' | 'whip' | 'coalition' | 'election';
export function houseAction(prev: Game, how: House): Result {
  if (how === 'election') {
    if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
    const g: Game = structuredClone(prev);
    g.status = 'election';
    g.nextElection = g.month;
    note(g, 'Dissolved parliament and called an early election.');
    return { game: g, message: 'Parliament is dissolved.', ok: true };
  }
  if (how === 'negotiate') return spend(prev, 'negotiate', 6, 6, { seats: 3, plot: -4 }, 'Struck a deal with opposition members. +3 votes.');
  if (how === 'whip') return spend(prev, 'whip', 4, 0, { seats: 2, plot: 4, stability: -1 }, 'Whipped your MPs into line. +2 votes, some grumbling.');
  return spend(prev, 'coalition', TERM, 0, { seats: 14, score: -5, morale: -2 }, 'Formed a coalition with a rival party. +14 votes.');
}

/** Compulsory memos that arrive because of the state of the country, on top of the usual three. */
export function extraMemos(g: Game): Decision[] {
  const out: Decision[] = [];
  const base = { year: 0, month: 0, kind: 'crisis' as const };
  const r = rng(g.seed + g.month * 577);
  if (g.war) {
    const foe = countryById(g.war.enemy).name;
    out.push({ ...base, id: `war-${g.month}`, title: `War with ${foe}: orders`, text: `Your front stands at ${Math.round(g.war.front)}%. At 100% you win, at 0% you lose. What are the generals to do this month?`, options: [
      { label: 'All-out offensive', effects: { war: 10, military: -5, treasury: -12, morale: -3 } },
      { label: 'Hold the line and resupply', effects: { war: 1, military: 2, treasury: -5 } },
      { label: 'Air and cyber strikes', effects: { war: 5, treasury: -18, score: -2 } },
    ] });
    const troubles = [
      { title: 'Refugees at the border', text: `Families are fleeing the fighting with ${foe}.`, options: [{ label: 'Open shelters for them', effects: { treasury: -8, score: 4, morale: -1 } }, { label: 'Close the border', effects: { score: -5, stability: 2 } }] },
      { title: 'Prices are soaring', text: 'War has choked shipping. Food costs are up 18%.', options: [{ label: 'Subsidise essentials', effects: { treasury: -15, morale: 4 } }, { label: 'Ration fairly', effects: { morale: -5, economy: -1 } }, { label: 'Tell people to endure', effects: { morale: -9, score: -3 } }] },
      { title: 'Mothers march against the war', text: 'Thousands want their children home.', options: [{ label: 'Meet them and explain', effects: { morale: 3, score: 2 } }, { label: 'Offer peace talks', effects: { war: -8, morale: 6 } }, { label: 'Ban the march', effects: { morale: -10, score: -6, plot: 8 } }] },
    ];
    out.push({ ...base, id: `wart-${g.month}`, ...troubles[(r() * troubles.length) | 0] });
  }
  if (g.month % 4 === 3 && !g.war) {
    const n = BORDERS.filter((b) => !g.conquered.includes(b) && !g.alliances.includes(b));
    if (n.length) {
      const id = n[(r() * n.length) | 0];
      const name = countryById(id).name;
      const rel = (d: number) => ({ relations: { [id]: d } });
      const disputes = [
        { title: `${name} moves the border posts`, text: `Surveyors from ${name} have shifted markers 400 metres into your land.` },
        { title: `River rights with ${name}`, text: `${name} is damming the river you both depend on.` },
        { title: `Smugglers from ${name}`, text: 'Gangs are crossing the land border at night.' },
        { title: `Farmers clash at the frontier`, text: `Both your farmers and farmers from ${name} claim the same 30 hectares.` },
      ];
      out.push({ ...base, id: `border-${g.month}`, ...disputes[(r() * disputes.length) | 0], options: [
        { label: 'Negotiate a fair line', effects: { score: 3, treasury: -4, stability: 1, ...rel(8) } },
        { label: 'Send troops to the border', effects: { morale: 3, military: -1, treasury: -6, ...rel(-14) } },
        { label: 'Take it to international court', effects: { score: 4, treasury: -3, morale: -1, ...rel(-3) } },
        { label: 'Let it go', effects: { morale: -6, plot: 6, ...rel(5) } },
      ] });
    }
  }
  // something happens to the whole planet twice a year
  if (g.month % 6 === 4) out.push({ ...base, id: `world-${g.month}`, ...WORLD_EVENTS[(r() * WORLD_EVENTS.length) | 0] });
  if (g.plot >= 60) {
    const { who, ministry } = plotter(g);
    out.push({ ...base, id: `plot-${g.month}`, title: `${who.name} wants you out`, text: `Your ${ministry.name} minister is quietly counting votes to replace you. The plot stands at ${Math.round(g.plot)}%.`, options: [
      { label: 'Confront them in cabinet', effects: { plot: -14, stability: -2 } },
      { label: 'Buy off their allies', effects: { plot: -24, treasury: -15, score: -4 } },
      { label: 'Win back the public', effects: { plot: -12, morale: 5, treasury: -10 } },
      { label: 'Ignore the rumours', effects: { plot: 10 } },
    ] });
  }
  return out;
}

export const activeProjects = (g: Game) => PROJECTS.filter((p) => g.projects[p.id] !== undefined && g.projects[p.id] < p.months);
export function startProject(prev: Game, id: string): Result {
  const p = PROJECTS.find((x) => x.id === id)!;
  if (!active(prev)) return no(prev, 'Only a sitting president can do that.');
  if (prev.projects[id] !== undefined) return no(prev, 'That project is already under way.');
  if (activeProjects(prev).length >= 2) return no(prev, 'Your builders can only handle two projects at once.');
  if (prev.stats.treasury < p.monthly * 3) return no(prev, `You need ${money(p.monthly * 3)} to break ground.`);
  const g: Game = structuredClone(prev);
  g.projects[id] = 0;
  note(g, `Broke ground on the ${p.name}.`);
  return { game: g, message: `Ground is broken on the ${p.name}.`, ok: true };
}

export interface Look { gender: 'M' | 'F'; age: number; look: string }
export const faceOf = (p: Look, seed: number) => avatarFromLook(p.look, p.gender, p.age, seed);

/** End a war early. Costs face, saves the army. */
export function makePeace(prev: Game): Result {
  if (!prev.war || !active(prev)) return no(prev, 'There is no war to end.');
  const g: Game = structuredClone(prev);
  const name = countryById(g.war!.enemy).name;
  const winning = g.war!.front >= 55;
  apply(g, winning ? { score: 3, morale: 5, treasury: 20 } : { score: -8, morale: -4, treasury: -15, plot: 8 });
  g.relations[g.war!.enemy - 1] = -40;
  g.war = null;
  note(g, `Signed a peace treaty with ${name}.`);
  checkRemoval(g);
  return { game: g, ok: winning, message: winning ? `${name} pays to end the war on your terms.` : `You paid ${name} to stop fighting. The public is unhappy.` };
}

export interface Indicator { label: string; value: number; unit: string; digits: number; good: 1 | -1 }
/** Real-world style figures derived from the hidden stats. */
export function indicators(g: Pick<Game, 'stats' | 'sectors' | 'birth' | 'population' | 'tax' | 'war'>): Indicator[] {
  const s = g.stats, x = g.sectors;
  const n = (label: string, value: number, unit = '', digits = 1, good: 1 | -1 = 1) => ({ label, value, unit, digits, good });
  return [
    n('GDP', g.population * (12 + s.economy * 1.1), '$B', 0),
    n('GDP growth', 2 + (s.economy - 50) / 10 + (x.tech + x.transport - 66) / 50 - (g.war ? 1.5 : 0), '%'),
    n('Unemployment', Math.max(1.5, 9 - s.economy * 0.09 - x.education * 0.02), '%', 1, -1),
    n('Inflation', Math.max(0.2, 2 + (g.tax.gst - 9) * 0.25 + (g.war ? 4 : 0) + (s.treasury < 0 ? 2 : 0)), '%', 1, -1),
    n('Population', g.population, 'M', 2),
    n('Births per woman', g.birth, '', 2),
    n('Life expectancy', 72 + x.health * 0.14, ' yrs'),
    n('Literacy', 85 + x.education * 0.15, '%'),
    n('Home ownership', 45 + x.housing * 0.5, '%'),
    n('Crimes per 1,000', Math.max(0.5, 12 - x.safety * 0.1), '', 1, -1),
    n('Clean energy', x.environment * 0.8, '%'),
    n('Public support', s.morale, '%', 0),
  ];
}
export const format = (i: Indicator, v = i.value) => (i.unit === '$B' ? `$${Math.round(v)}B` : `${v.toFixed(i.digits)}${i.unit}`);

const FX_NAMES: Partial<Record<keyof Effects, string>> = {
  morale: 'Morale', score: 'President rating', economy: 'Economy', military: 'Military', stability: 'Stability', health: 'Health', education: 'Education',
  family: 'Family support', housing: 'Housing', transport: 'Transport', safety: 'Safety', environment: 'Environment', tech: 'Technology',
  plot: 'Plot against you', seats: 'Parliament seats', friends: 'World goodwill', war: 'War front', birth: 'Births per woman',
};
/** Exact consequences of a choice, as [text, isGoodNews]. */
export function describe(g: Game, fx: Effects): [string, boolean][] {
  const sign = (v: number) => (v > 0 ? '+' : '−');
  const out: [string, boolean][] = [];
  for (const [k, v] of Object.entries(fx)) {
    if (k === 'relations' || k === 'income' || !v) continue;
    const n = Math.abs(v as number);
    const pct = !['birth', 'seats', 'friends', 'military'].includes(k);
    const text = k === 'treasury' ? `Treasury ${sign(v as number)}${money(n)}` : `${FX_NAMES[k as keyof Effects]} ${sign(v as number)}${+n.toFixed(2)}${pct ? '%' : ''}`;
    out.push([text, k === 'plot' ? (v as number) < 0 : (v as number) > 0]);
  }
  const who = cast(g);
  for (const [key, v] of Object.entries(fx.relations ?? {})) {
    const id = who[key.replace(/[{}]/g, '') as keyof typeof who] ?? Number(key);
    if (id && v) out.push([`Ties with ${countryById(id).name} ${sign(v)}${Math.abs(v)}`, v > 0]);
  }
  return out;
}
