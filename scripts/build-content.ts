// Turns the compact text files in content/source into content/decisions/year-XX.json.
// Line: P|C ; title ; question ; answer ; effects ; answer ; effects [; answer ; effects]
// Effects: m morale, s score, t treasury, e economy, d defence, b stability, a ally, r rival, n neighbour, p superpower
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const KEYS: Record<string, string> = { m: 'morale', s: 'score', t: 'treasury', e: 'economy', d: 'military', b: 'stability' };
const REL: Record<string, string> = { a: 'ally', r: 'rival', n: 'neighbor', p: 'superpower' };

function effects(code: string, where: string) {
  const out: Record<string, any> = { score: 0 };
  for (const token of code.trim().split(/\s+/)) {
    const m = /^([msteb dranp])([+-]\d+)$/.exec(token);
    if (!m) throw new Error(`${where}: bad effect "${token}"`);
    if (KEYS[m[1]]) out[KEYS[m[1]]] = Number(m[2]);
    else (out.relations ??= {})[`{${REL[m[1]]}}`] = Number(m[2]);
  }
  return out;
}

const years = new Map<number, any[]>();
for (const file of readdirSync('content/source').sort()) {
  let year = 0;
  readFileSync(`content/source/${file}`, 'utf8').split('\n').forEach((line, n) => {
    if (!line.trim()) return;
    if (line.startsWith('## ')) { year = Number(line.slice(3)); if (!years.has(year)) years.set(year, []); return; }
    const where = `${file}:${n + 1}`;
    const [kind, title, text, ...rest] = line.split(';').map((x) => x.trim());
    if (!['P', 'C'].includes(kind) || rest.length < 4 || rest.length % 2) throw new Error(`${where}: bad line`);
    const list = years.get(year)!;
    const i = list.length;
    const options = [];
    for (let k = 0; k < rest.length; k += 2) options.push({ label: rest[k], effects: effects(rest[k + 1], where) });
    list.push({ id: `y${year}-${i + 1}`, year, month: Math.floor(i / 3) + 1, kind: kind === 'C' ? 'crisis' : 'policy', title, text, options });
  });
}

mkdirSync('content/decisions', { recursive: true });
for (const [year, list] of years) writeFileSync(`content/decisions/year-${String(year).padStart(2, '0')}.json`, JSON.stringify(list));
console.log(`${years.size} years, ${[...years.values()].reduce((s, l) => s + l.length, 0)} decisions`);
