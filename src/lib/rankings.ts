import { COUNTRIES } from '../data/countries.ts';
import { rng } from '../data/avatarParts.ts';
import { PLAYER_ID } from './constants.ts';
import { landArea, nationPower, type Game } from './sim.ts';

export const BOARDS = [
  ['overall', 'Overall', '🏆'], ['military', 'Military', '🛡️'], ['economy', 'Economy', '💹'], ['health', 'Health', '🏥'], ['education', 'Education', '🎓'],
  ['happiness', 'Happiness', '😊'], ['tech', 'Technology', '🛰️'], ['safety', 'Safety', '🚓'], ['environment', 'Environment', '🌱'], ['birth', 'Birth rate', '👶'], ['land', 'Land size', '🗺️'],
] as const;
export type Board = (typeof BOARDS)[number][0];
export interface Row { id: number; value: number }

const SCORED = ['military', 'economy', 'health', 'education', 'happiness', 'tech', 'safety', 'environment'] as const;

/** An invented nation's standing: a fixed talent per field plus a slow wander over the years. */
function aiScore(id: number, board: string, year: number) {
  const salt = board.length * 131 + board.charCodeAt(0);
  const talent = rng(id * 977 + salt)();
  const drift = rng(id * 977 + salt + year * 7)() - 0.5;
  const size = (nationPower(id) - 12) / 73; // 0..1, bigger nations have more muscle
  const v = board === 'military' ? 12 + size * 110 + talent * 45
    : board === 'economy' ? 30 + size * 30 + talent * 38
    : 30 + talent * 62;
  return Math.max(5, v + drift * 6);
}

function mine(g: Game, board: (typeof SCORED)[number]) {
  const s = g.stats, x = g.sectors;
  return { military: s.military, economy: s.economy, health: x.health, education: x.education, happiness: s.morale, tech: x.tech, safety: x.safety, environment: x.environment }[board];
}

export function ranking(g: Game, board: Board): Row[] {
  const year = Math.floor(g.month / 12);
  const rows: Row[] = COUNTRIES.filter((c) => !g.conquered.includes(c.id)).map((c) => ({
    id: c.id,
    value: board === 'land' ? c.area
      : board === 'birth' ? 0.8 + rng(c.id * 53)() * 3.2 + (rng(c.id + year * 3)() - 0.5) * 0.1
      : board === 'overall' ? SCORED.reduce((a, b) => a + aiScore(c.id, b, year), 0) / SCORED.length
      : aiScore(c.id, board, year),
  }));
  rows.push({
    id: PLAYER_ID,
    value: board === 'land' ? landArea(g) : board === 'birth' ? g.birth
      : board === 'overall' ? SCORED.reduce((a, b) => a + mine(g, b), 0) / SCORED.length
      : mine(g, board),
  });
  return rows.sort((a, b) => b.value - a.value);
}
export const rankOf = (g: Game, board: Board) => ranking(g, board).findIndex((r) => r.id === PLAYER_ID) + 1;
