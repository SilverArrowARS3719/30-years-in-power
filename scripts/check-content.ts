import { existsSync, readFileSync } from 'node:fs';
import { COUNTRIES } from '../src/data/countries.ts';
import { REAL_FLAGS, REAL_NAMES } from '../src/data/realCountries.ts';
import { REAL_LEADERS } from '../src/data/realLeaders.ts';
import { similarFlag, similarName } from '../src/lib/originality.ts';

const problems: string[] = [];
for (const c of COUNTRIES) {
  const n = similarName(c.name, REAL_NAMES, 0.85);
  if (n) problems.push(`country name ${c.name} ~ ${n.name}`);
  const f = similarFlag(c.flag, REAL_FLAGS);
  if (f) problems.push(`flag of ${c.name} ~ ${f}`);
  const l = similarName(c.leader.name, REAL_LEADERS, 0.8);
  if (l) problems.push(`leader ${c.leader.name} ~ ${l.name}`);
}
if (COUNTRIES.length !== 174) problems.push(`expected 174 nations, got ${COUNTRIES.length}`);

const PLACEHOLDERS = ['ally', 'rival', 'neighbor', 'superpower', 'country', 'capital', 'pet'];
if (existsSync('content/decisions/year-01.json')) {
  for (let y = 1; y <= 30; y++) {
    const path = `content/decisions/year-${String(y).padStart(2, '0')}.json`;
    if (!existsSync(path)) { problems.push(`missing ${path}`); continue; }
    const list = JSON.parse(readFileSync(path, 'utf8'));
    if (list.length !== 36) problems.push(`${path}: ${list.length} decisions, want 36`);
    for (let m = 1; m <= 12; m++) {
      const month = list.filter((d: any) => d.month === m);
      if (month.filter((d: any) => d.kind === 'crisis').length !== 1 || month.length !== 3) problems.push(`${path} month ${m}: want 2 policy + 1 crisis`);
    }
    for (const d of list) {
      if (d.options.length < 2 || d.options.some((o: any) => !o.effects || typeof o.effects.score !== 'number')) problems.push(`${d.id}: bad options`);
      for (const [, key] of JSON.stringify(d).matchAll(/\{(\w+)\}/g)) if (!PLACEHOLDERS.includes(key)) problems.push(`${d.id}: unknown placeholder {${key}}`);
    }
    const titles = new Set(list.map((d: any) => d.title));
    if (titles.size !== list.length) problems.push(`${path}: duplicate titles within the year`);
  }
}

console.log(problems.length ? problems.join('\n') : 'content check: all clean');
process.exit(problems.length ? 1 : 0);
