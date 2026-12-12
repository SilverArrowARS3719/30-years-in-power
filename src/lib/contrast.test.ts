import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
const colour = (name: string) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6})`))![1];
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

test('text colours stay readable on every surface (WCAG AA 4.5:1)', () => {
  for (const bg of ['ink', 'panel', 'raised'])
    for (const fg of ['ivory', 'muted', 'gold']) assert.ok(ratio(colour(fg), colour(bg)) >= 4.5, `${fg} on ${bg}`);
  assert.ok(ratio(colour('ivory'), colour('royal')) >= 4.5, 'ivory on royal');
});
