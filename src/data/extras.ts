import type { Effects } from '../lib/sim.ts';

export type Difficulty = 'easy' | 'normal' | 'brutal';
export const DIFFICULTIES: Record<Difficulty, { name: string; icon: string; about: string; treasury: number; harsh: number; election: number; war: number }> = {
  easy: { name: 'Gentle', icon: '🕊️', about: 'Setbacks hurt less, a fuller treasury, friendlier voters.', treasury: 160, harsh: 0.6, election: 12, war: 1.4 },
  normal: { name: 'Statesman', icon: '🏛️', about: 'The intended challenge.', treasury: 100, harsh: 1, election: 0, war: 1 },
  brutal: { name: 'Iron Rule', icon: '⚔️', about: 'Every mistake bites, money is thin, voters are unforgiving.', treasury: 60, harsh: 1.5, election: -12, war: 0.7 },
};

export interface Project { id: string; name: string; icon: string; text: string; months: number; monthly: number; reward: Effects }
export const PROJECTS: Project[] = [
  { id: 'rail', name: 'High-speed rail', icon: '🚄', text: 'Capital to the border in eleven minutes.', months: 24, monthly: 4, reward: { transport: 30, economy: 8, morale: 5, score: 5 } },
  { id: 'wall', name: 'The great sea wall', icon: '🌊', text: 'Hold back the ocean for a century.', months: 30, monthly: 3, reward: { environment: 28, stability: 10, score: 6 } },
  { id: 'medcity', name: 'Medical city', icon: '🏥', text: 'The finest hospital on the continent.', months: 24, monthly: 4, reward: { health: 32, morale: 8, score: 5 } },
  { id: 'university', name: 'National university', icon: '🎓', text: 'Stop your brightest leaving home.', months: 36, monthly: 3, reward: { education: 32, tech: 10, economy: 6, score: 5 } },
  { id: 'stadium', name: 'Grand stadium', icon: '🏟️', text: 'Host the world games.', months: 18, monthly: 4, reward: { morale: 15, family: 8, economy: 3, score: 4 } },
  { id: 'harbour', name: 'Free-trade harbour', icon: '⚓', text: 'Every ship on the Meridian stops here.', months: 30, monthly: 5, reward: { economy: 18, score: 6, stability: 4 } },
  { id: 'space', name: 'Space programme', icon: '🚀', text: 'A tiny nation puts its flag in orbit.', months: 48, monthly: 6, reward: { tech: 40, morale: 12, score: 12, military: 10 } },
  { id: 'fusion', name: 'Fusion power plant', icon: '⚛️', text: 'Clean power for ever.', months: 42, monthly: 6, reward: { environment: 25, tech: 20, economy: 14, score: 8 } },
];

export const WORLD_EVENTS: { title: string; text: string; options: { label: string; effects: Effects }[] }[] = [
  { title: 'A pandemic reaches your shores', text: 'A new fever is spreading from port to port. Hospitals are filling.', options: [
    { label: 'Lock down and pay wages', effects: { treasury: -25, health: 6, morale: -3, score: 5 } },
    { label: 'Masks, tests and stay open', effects: { treasury: -8, health: -5, economy: -2, morale: -2 } },
    { label: 'Call it a passing cold', effects: { health: -14, morale: -12, score: -8 } },
  ] },
  { title: 'Oil shock', text: 'Supplies are cut and fuel prices have doubled overnight.', options: [
    { label: 'Subsidise fuel', effects: { treasury: -20, morale: 3 } },
    { label: 'Rush into renewables', effects: { treasury: -15, environment: 8, morale: -3, score: 3 } },
    { label: 'Let prices rise', effects: { economy: -5, morale: -8 } },
  ] },
  { title: 'World Summit', text: 'Every leader on the planet is meeting. Will your tiny nation be noticed?', options: [
    { label: 'Make a bold climate pledge', effects: { score: 6, environment: 4, treasury: -10 } },
    { label: 'Work the dinner tables', effects: { friends: 12, score: 2, treasury: -5 } },
    { label: 'Stay home and work', effects: { morale: 2, score: -3, economy: 1 } },
  ] },
  { title: 'Global recession', text: 'Orders have dried up everywhere. Factories are sending workers home.', options: [
    { label: 'Spend your way out', effects: { treasury: -30, economy: 3, morale: 4 } },
    { label: 'Tighten the belt', effects: { economy: -4, morale: -6, treasury: 10 } },
    { label: 'Retrain the workforce', effects: { treasury: -15, education: 6, economy: -1, score: 3 } },
  ] },
  { title: 'Super typhoon', text: 'The biggest storm in a century is two days away.', options: [
    { label: 'Evacuate the whole coast', effects: { treasury: -14, morale: 2, score: 4, safety: 3 } },
    { label: 'Sandbags and hope', effects: { treasury: -4, housing: -6, morale: -5 } },
  ] },
  { title: 'World Expo invitation', text: 'The planet’s biggest fair wants a pavilion from you.', options: [
    { label: 'Build a dazzling one', effects: { treasury: -18, economy: 6, score: 4, morale: 4 } },
    { label: 'A modest stand', effects: { treasury: -5, economy: 2 } },
    { label: 'Decline', effects: { score: -2 } },
  ] },
  { title: 'Worldwide cyber attack', text: 'Banks and power grids across the world are going dark.', options: [
    { label: 'Fund a national cyber shield', effects: { treasury: -16, tech: 6, safety: 4, score: 3 } },
    { label: 'Unplug and wait it out', effects: { economy: -4, morale: -4 } },
  ] },
];
