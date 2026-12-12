import test from 'node:test';
import assert from 'node:assert/strict';
import { similarFlag, similarName, parseFlag } from './originality.ts';
import { COUNTRIES } from '../data/countries.ts';

const names = COUNTRIES.map((c) => c.name);

test('near copy of an in-game name is suggested, exact one is flagged exact', () => {
  assert.deepEqual(similarName('Valdorria', names), { name: 'Valdoria', exact: false });
  assert.equal(similarName('valdoria', names)?.exact, true);
  assert.equal(similarName('Republic of Valdoria', names)?.exact, true);
});
test('real-world and original names pass', () => {
  assert.equal(similarName('Singapore', names), null);
  assert.equal(similarName('Zyxonia', names), null);
});
test('copying an in-game flag is suggested, original flag is silent', () => {
  assert.equal(similarFlag(COUNTRIES[0].flag, COUNTRIES), 'Valdoria');
  assert.equal(similarFlag(parseFlag('pall:magenta,lime,navy|rabbit:white'), COUNTRIES), null);
});
test('no two in-game flags or names are alike', () => {
  for (const c of COUNTRIES) {
    const others = COUNTRIES.filter((o) => o.id !== c.id);
    assert.equal(similarFlag(c.flag, others), null, `flag of ${c.name}`);
    assert.equal(similarName(c.name, others.map((o) => o.name), 0.9), null, `name ${c.name}`);
  }
});
