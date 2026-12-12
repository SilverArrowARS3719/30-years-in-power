import { countryById } from '../data/countries.ts';
import { rng } from '../data/avatarParts.ts';
import { BORDERS, type Game } from './sim.ts';

export const PRIORITIES = ['trade', 'security', 'climate', 'knowledge', 'respect'] as const;
export type Priority = (typeof PRIORITIES)[number];
export const priorityOf = (id: number): Priority => PRIORITIES[(rng(id * 389)() * PRIORITIES.length) | 0];

const OPENING: Record<Priority, string> = {
  trade: 'My people care about one thing this year: jobs, and the goods that keep our factories running.',
  security: 'I will be frank. There are armies near my borders and I do not sleep well.',
  climate: 'Last summer the floods took three of our towns. I think about that every day.',
  knowledge: 'We have young people with talent and nowhere to train them.',
  respect: 'Bigger nations have signed papers with us before and then treated us like a province.',
};
const KEYWORDS: Record<Priority, RegExp> = {
  trade: /\b(trade|jobs?|export|market|invest|port|business|tariff)/i,
  security: /\b(defen[cs]e|security|army|protect|border|peace|military)/i,
  climate: /\b(climate|flood|green|energy|environment|water|sea)/i,
  knowledge: /\b(school|universit|research|student|technology|train|education)/i,
  respect: /\b(equal|respect|sovereign|partner|trust|together|friend)/i,
};

export interface Answer { label: string; points: number; reply: string; cost: number }
export interface Round { ask: string; answers: Answer[] }

/** Three questions from the other president. Good answers match what they care about and what you can really deliver. */
export function talk(g: Game, id: number, country: string): { opening: string; rounds: Round[] } {
  const want = priorityOf(id);
  const them = countryById(id).name;
  const vision = (p: Priority, label: string): Answer => ({
    label, cost: 0, points: p === want ? 18 : p === 'respect' ? 6 : 0,
    reply: p === want ? 'That is exactly what I needed to hear. Go on.' : p === 'respect' ? 'Fine words. Let us see what is behind them.' : 'Interesting, but it is not what keeps me awake.',
  });
  const offer = (label: string, have: number, need: number, p: Priority, yes: string, no: string): Answer => ({
    label, cost: 0, points: have >= need ? (p === want ? 18 : 9) : -10,
    reply: have >= need ? `${yes} (You have ${Math.round(have)}%, they wanted ${need}%.)` : `${no} (You have ${Math.round(have)}%, they wanted ${need}%.)`,
  });
  const neighbour = BORDERS.includes(id);
  return {
    opening: `${OPENING[want]}${neighbour ? ' And we share a border, so whatever we sign, we live with it.' : ''}`,
    rounds: [
      { ask: `Tell me your vision. What is an alliance between ${them} and ${country} for?`, answers: [
        vision('trade', 'Open markets, so both our people get richer'),
        vision('security', 'If one of us is attacked, the other stands with them'),
        vision('climate', 'Fight floods and build clean energy together'),
        vision('knowledge', 'Share universities, research and technology'),
        vision('respect', 'Two equals, neither one giving orders'),
      ] },
      { ask: `Words are cheap. What can ${country} actually bring to the table?`, answers: [
        offer('Our soldiers will help defend you', g.stats.military, 30, 'security', 'Your forces are real. Good.', 'With that army? You would need us to defend you.'),
        offer('Our economy will open doors for you', g.stats.economy, 50, 'trade', 'Your numbers are solid.', 'Your economy is not strong enough to promise that.'),
        offer('Our engineers will protect your coasts', g.sectors.environment, 45, 'climate', 'Your record on this is good.', 'You have barely done this at home.'),
        offer('Our universities will take your students', g.sectors.education, 48, 'knowledge', 'Your schools have a fine name.', 'Your schools are not ready for that.'),
        { label: 'Nothing grand: honesty and a phone that always gets answered', cost: 0, points: want === 'respect' ? 16 : 3, reply: want === 'respect' ? 'Modest and honest. I like that.' : 'Honest, at least.' },
      ] },
      { ask: 'Last point. What are your terms?', answers: [
        { label: 'We fund a joint project worth $3B', cost: 30, points: g.stats.treasury >= 30 ? (want === 'trade' || want === 'climate' ? 18 : 12) : -15, reply: g.stats.treasury >= 30 ? 'Money where your mouth is. I respect that.' : 'My ministers checked your accounts. You do not have it.' },
        { label: 'Equal costs, equal votes, either side may leave', cost: 0, points: want === 'respect' ? 18 : 9, reply: 'A fair paper.' },
        { label: 'You pay, since you gain more than we do', cost: 0, points: -18, reply: 'I beg your pardon?' },
      ] },
    ],
  };
}

/** Your own words to them: up to 12 points for speaking to what they care about. */
export function statement(id: number, text: string) {
  const want = priorityOf(id);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 6) return 0;
  return (KEYWORDS[want].test(text) ? 8 : 0) + (KEYWORDS.respect.test(text) ? 2 : 0) + Math.min(2, Math.floor(words / 25));
}
