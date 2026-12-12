import { allianceChance } from './sim.ts';
import { talk } from './talks.ts';
import { COUNTRIES } from '../data/countries.ts';
import { declareWar, upgrade } from './sim.ts';
import { MINISTRIES } from '../data/government.ts';
import { runProgramme } from './gov.ts';
import { rankOf } from './rankings.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { becomeCitizen, conquestOdds, electionChance, holdElection, newGame, sabotage, simulateMonth } from './sim.ts';
import { judgeByKeywords } from './speech.ts';
import { apply } from './sim.ts';
import { extraMemos, startProject } from './gov.ts';
import { holdPress, judgePress, newAchievements, pressQuestion } from './extras.ts';

test('morale 0 removes you about 80% of the time', () => {
  let removed = 0;
  for (let seed = 0; seed < 600; seed++) removed += simulateMonth(newGame(seed * 101), [{ label: '', effects: { morale: -200 } }]).status === 'out' ? 1 : 0;
  assert.ok(removed > 420 && removed < 540, String(removed));
});
test('score 0 always fires you', () => {
  for (let seed = 0; seed < 100; seed++) assert.equal(simulateMonth(newGame(seed), [{ label: '', effects: { score: -200 } }]).status, 'out');
});
test('election odds stay within 5..95', () => {
  const g = newGame(1);
  Object.assign(g.stats, { morale: 100, score: 100 });
  assert.equal(electionChance(g, 999), 95);
  Object.assign(g.stats, { morale: 0, score: 0 });
  assert.ok(electionChance(g, -999) >= 5);
  assert.equal(electionChance(newGame(2), 0), 62); // 60% base, plus a little for starting morale
});
test('conquest is never better than 35% and needs an army', () => {
  const g = newGame(3);
  assert.ok(conquestOdds(g, 1).missing.length);
  Object.assign(g.stats, { military: 200, treasury: 2000, morale: 100 });
  for (let id = 1; id <= 174; id++) assert.ok(conquestOdds(g, id).chance <= 0.35);
  assert.equal(declareWar(g, 25).game.war?.enemy, 25);
});
test('a full 30 years runs through elections and citizen mode', () => {
  let g = newGame(4), elections = 0, guard = 0;
  while (g.status !== 'ended' && guard++ < 1000) {
    if (g.status === 'election') { elections++; g = holdElection(g, 10).game; }
    else if (g.status === 'out') g = becomeCitizen(g);
    else if (g.role === 'citizen') g = sabotage(g, { label: '', risk: 'Bold', damage: 5, bonus: 4, catch: 0.2, win: 'w', caught: 'c' }).game;
    else g = simulateMonth(g, []);
  }
  assert.equal(g.status, 'ended');
  assert.equal(g.month, 360);
  assert.ok(elections >= 5 && elections <= 9, String(elections));
});
test('offline speech judge rewards substance', () => {
  const good = judgeByKeywords('Together we will build jobs, fix our hospitals and schools, keep every home safe and make peace with our neighbours. I promise a fair plan.', 'Zed');
  assert.ok(good.score > 10);
  assert.ok(judgeByKeywords('vote me', 'Zed').score < -15);
});

test('old saves are upgraded without losing progress', () => {
  const old = JSON.parse(JSON.stringify(newGame(5)));
  for (const k of ['sectors', 'tax', 'birth', 'population', 'used', 'seats', 'cabinet', 'loyalty', 'plot', 'war', 'alliances', 'log', 'yearStart', 'report']) delete old[k];
  old.month = 14;
  const g = upgrade(old);
  assert.equal(g.month, 14);
  assert.equal(g.tax.income, 15);
  assert.equal(simulateMonth(g, []).month, 15);
});

test('a programme costs money, works, and can only be funded once a year', () => {
  const g = newGame(6);
  g.stats.treasury = 500;
  const health = MINISTRIES.find((m) => m.id === 'health')!;
  const first = runProgramme(g, health, health.programmes[0]);
  assert.ok(first.ok);
  assert.ok(first.game.sectors.health > g.sectors.health);
  assert.equal(first.game.stats.treasury, 500 - health.programmes[0].cost);
  assert.equal(runProgramme(first.game, health, health.programmes[0]).ok, false);
});

test('a war runs over months and always ends', () => {
  const g0 = newGame(8);
  Object.assign(g0.stats, { military: 200, treasury: 2000, morale: 100, score: 100 });
  const small = COUNTRIES.reduce((a, b) => (b.area < a.area ? b : a));
  let g = declareWar(g0, small.id).game;
  assert.ok(g.war);
  for (let i = 0; i < 30 && g.war; i++) { g.stats.morale = 90; g.stats.score = 90; g.plot = 0; g.status = 'playing'; g = simulateMonth(g, []); }
  assert.equal(g.war, null);
});

test('a new player ranks near the bottom and rises with investment', () => {
  const g = newGame(9);
  const before = rankOf(g, 'military');
  g.stats.military = 200;
  assert.ok(before > 120);
  assert.equal(rankOf(g, 'military'), 1);
});

test('talks reward matching what the other president cares about', () => {
  const g = newGame(11);
  Object.assign(g.stats, { military: 80, economy: 80, treasury: 500 });
  const { rounds } = talk(g, 25, 'Testland');
  const best = rounds.reduce((s, r) => s + Math.max(...r.answers.map((a) => a.points)), 0);
  const worst = rounds.reduce((s, r) => s + Math.min(...r.answers.map((a) => a.points)), 0);
  assert.ok(allianceChance(g, 25, best) > allianceChance(g, 25, worst) + 30);
});

test('difficulty scales setbacks only', () => {
  const hit = (d: 'easy' | 'normal' | 'brutal') => { const g = newGame(1, d); apply(g, { morale: -10, score: 10 }); return [g.stats.morale, g.stats.score]; };
  assert.deepEqual([hit('easy'), hit('normal'), hit('brutal')], [[54, 60], [50, 60], [45, 60]]);
});

test('a national project is paid monthly, opens once and earns achievements', () => {
  let g = startProject(newGame(2), 'stadium').game;
  g.stats.treasury = 1000;
  for (let i = 0; i < 18; i++) g = simulateMonth({ ...g, status: 'playing' }, []);
  assert.equal(g.projects.stadium, 18);
  assert.equal(g.log.concat(g.news).some((l) => l.includes('Grand stadium')), true);
  assert.ok(newAchievements(g).some((a) => a.id === 'builder'));
});

test('press conferences reward a real answer and allow one a month', () => {
  const g = newGame(3);
  const q = pressQuestion(g);
  const good = judgePress(`We will build and fund a plan for this: ${q.topic}. It starts this year and every family across our nation will see it.`, q.topic).score;
  assert.ok(good > 0 && judgePress('no comment', q.topic).score === -5);
  const after = holdPress(g, good);
  assert.ok(after.stats.score > g.stats.score);
  assert.equal(holdPress(after, 5), after);
});

test('the planet gets an event twice a year', () => {
  assert.ok(extraMemos({ ...newGame(4), month: 4 }).some((m) => m.id === 'world-4'));
});
