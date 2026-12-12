import { COUNTRIES } from '../data/countries.ts';
import { PROJECTS } from '../data/extras.ts';
import { SECTORS } from '../data/government.ts';
import { rankOf } from './rankings.ts';
import { apply, checkRemoval, inventName, note, type Game } from './sim.ts';
import { MONTH_NAMES } from './constants.ts';

const built = (g: Game) => PROJECTS.filter((p) => (g.projects[p.id] ?? 0) >= p.months);

export const ACHIEVEMENTS: { id: string; icon: string; name: string; how: string; test: (g: Game) => boolean }[] = [
  { id: 'ally', icon: '🤝', name: 'First friend', how: 'Sign your first alliance.', test: (g) => g.alliances.length >= 1 },
  { id: 'bloc', icon: '🌐', name: 'Power bloc', how: 'Hold three alliances at once.', test: (g) => g.alliances.length >= 3 },
  { id: 'conquest', icon: '⚔️', name: 'Bigger map', how: 'Win a war.', test: (g) => g.conquered.length >= 1 },
  { id: 'plot', icon: '🗡️', name: 'Not today', how: 'Survive a plot to remove you.', test: (g) => g.plotsSurvived >= 1 },
  { id: 'law', icon: '📜', name: 'Lawmaker', how: 'Pass a bill in parliament.', test: (g) => Object.entries(g.used).some(([k, v]) => v < 0 && k !== 'bill') },
  { id: 'win', icon: '🗳️', name: 'The people chose', how: 'Win an election.', test: (g) => g.termsWon >= 1 },
  { id: 'dynasty', icon: '👑', name: 'Dynasty', how: 'Win three elections.', test: (g) => g.termsWon >= 3 },
  { id: 'comeback', icon: '🔥', name: 'The comeback', how: 'Lose power, then win it back.', test: (g) => g.comeback },
  { id: 'decade', icon: '📅', name: 'Ten years', how: 'Reach year 11.', test: (g) => g.month >= 120 },
  { id: 'thirty', icon: '🏆', name: '30 years in power', how: 'Finish all thirty years.', test: (g) => g.status === 'ended' && g.role === 'president' },
  { id: 'vault', icon: '💰', name: 'Full vaults', how: 'Hold $50B in the treasury.', test: (g) => g.stats.treasury >= 500 },
  { id: 'loved', icon: '❤️', name: 'Beloved', how: 'Reach 90% morale.', test: (g) => g.stats.morale >= 90 },
  { id: 'economy', icon: '📈', name: 'Economic tiger', how: 'Enter the top 50 economies.', test: (g) => rankOf(g, 'economy') <= 50 },
  { id: 'top10', icon: '🥇', name: 'Great power', how: 'Enter the top 10 overall.', test: (g) => rankOf(g, 'overall') <= 10 },
  { id: 'balanced', icon: '⚖️', name: 'Nobody left out', how: 'Raise every service to 60%.', test: (g) => SECTORS.every((k) => g.sectors[k] >= 60) },
  { id: 'babies', icon: '👶', name: 'Baby boom', how: 'Lift births to 2.1 per woman.', test: (g) => g.birth >= 2.1 },
  { id: 'builder', icon: '🏗️', name: 'Builder', how: 'Finish a national project.', test: (g) => built(g).length >= 1 },
  { id: 'wonders', icon: '🌆', name: 'City of wonders', how: 'Finish five national projects.', test: (g) => built(g).length >= 5 },
  { id: 'press', icon: '🎙️', name: 'Silver tongue', how: 'Win five press conferences.', test: (g) => g.pressWins >= 5 },
  { id: 'iron', icon: '🛡️', name: 'Iron ruler', how: 'Win an election on Iron Rule.', test: (g) => g.difficulty === 'brutal' && g.termsWon >= 1 },
];

export const newAchievements = (g: Game) => ACHIEVEMENTS.filter((a) => g.achievements[a.id] === undefined && a.test(g));

/** The best and worst month of a career, for the legacy card. */
export function highlights(g: Game) {
  const when = (m: number) => `${MONTH_NAMES[m % 12]}, Year ${Math.floor(m / 12) + 1}`;
  const sorted = [...g.history].sort((a, b) => a.morale + a.score - b.morale - b.score);
  const say = (h: Game['history'][number]) => `${when(h.month)} · morale ${Math.round(h.morale)}%, rating ${Math.round(h.score)}%`;
  return { best: say(sorted[sorted.length - 1]), worst: say(sorted[0]), projects: built(g).length, achievements: Object.keys(g.achievements).length };
}

const PAPERS = ['The Meridian Post', 'Channel 7', 'The Harbour Gazette', 'World Wire', 'Radio Coralline'];
export interface Question { reporter: string; question: string; topic: string }

/** The reporter asks about whatever is hurting most. */
export function pressQuestion(g: Game): Question {
  const weakest = [...SECTORS].sort((a, b) => g.sectors[a] - g.sectors[b])[0];
  const about: Record<(typeof SECTORS)[number], [string, string]> = {
    health: ['People are waiting months to see a doctor. What will you do?', 'health hospital doctor clinic nurse'],
    education: ['Parents say our schools are falling behind. Your answer?', 'school education teacher student university'],
    family: ['Young couples say they cannot afford children. Why should they believe you?', 'family child baby parent birth'],
    housing: ['Home prices are out of reach. Where will young people live?', 'home house housing rent flat'],
    transport: ['The trains are late and the roads are jammed. When will it be fixed?', 'train road bus transport rail metro'],
    safety: ['Residents say they do not feel safe at night. What now?', 'police safe crime street security'],
    environment: ['The coast is eroding and the air is dirty. Is this government asleep?', 'environment clean climate green energy water'],
    tech: ['Our best engineers are leaving. How will you keep them?', 'tech science digital research engineer job'],
  };
  const list: [boolean, string, string][] = [
    [!!g.war, 'Mothers want their children home. How does this war end?', 'peace war soldier family win end'],
    [g.plot >= 45, 'Are your own ministers trying to remove you?', 'cabinet minister team trust together'],
    [g.stats.treasury < 0, 'The country is in debt. Who is going to pay for it?', 'budget debt tax spend save economy'],
    [g.stats.morale < 40, 'People have lost faith in you. Why should they stay hopeful?', 'we together plan people hope'],
  ];
  const [, question, topic] = list.find(([on]) => on) ?? [true, ...about[weakest]];
  return { reporter: `${inventName(g.seed + g.month * 7 + 3)}, ${PAPERS[g.month % PAPERS.length]}`, question, topic };
}

/** Offline judge for a press answer, -5..5. */
export function judgePress(answer: string, topic: string) {
  const words = answer.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let score = -2;
  if (topic.split(' ').some((t) => answer.toLowerCase().includes(t))) score += 3;
  if (/\b(will|plan|build|fund|fix|hire|invest)\b/i.test(answer)) score += 2;
  if (words.length >= 20) score += 2;
  if (words.length < 6 || /no comment|fake news|not my (fault|problem)/i.test(answer)) score = -5;
  if (words.length > 10 && new Set(words).size / words.length < 0.45) score = -4;
  score = Math.max(-5, Math.min(5, score));
  const verdict = score >= 3 ? 'The room nods. That leads the evening news.' : score >= 0 ? 'A safe answer. The reporters move on.' : 'Groans in the room. The clip is everywhere by nightfall.';
  return { score, verdict };
}

/** One press conference a month; the answer moves the public. */
export function holdPress(prev: Game, score: number): Game {
  if (prev.role !== 'president' || prev.status !== 'playing' || prev.used.press === prev.month) return prev;
  const g: Game = structuredClone(prev);
  g.used.press = g.month;
  apply(g, { score: score * 0.8, morale: score * 0.6 });
  if (score >= 3) g.pressWins++;
  note(g, score >= 0 ? 'Handled a press conference well.' : 'Stumbled at a press conference.');
  checkRemoval(g);
  return g;
}

export const worldSize = COUNTRIES.length + 1;
