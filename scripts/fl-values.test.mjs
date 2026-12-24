import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

// llms.txt carries the Fantasyland value tables in plain text. Every localized page must print the same numbers,
// so a re-measurement cannot update one language or one table and leave the others behind.
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const llms = read('llms.txt');
const STACKS = 4;
const TIERS = ['QQ', 'KK', 'AA', 'Trips'];
const section = (from, to) => llms.slice(llms.indexOf(from), llms.indexOf(to));
const numbers = text => [...text.matchAll(/(?<![\d.])\d+\.\d+(?!\d)/g)].map(m => Number(m[0]));
const cells = html => [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(row =>
  [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(cell => cell[1].replace(/<[^>]*>|&nbsp;/g, ' ').trim()));
const rowsOf = html => cells(html).map(row => row.slice(1).map(cell => Number.parseFloat(cell.replace(/[~+]/g, ''))));
const hasRow = (rows, expected) => rows.some(row => expected.every((value, i) => row[i] === value));

/** `- QQ (14 cards): ∞ 2.6pt (SE 0.2) | 200pt 2.7pt | …` → [∞, 200, 100, 50] */
const headsUp = block => TIERS.map(tier => {
  const line = block.split('\n').find(l => l.startsWith(`- ${tier} (`));
  return line.replace(/\([^)]*\)/g, '').split('|').map(part => Number(part.match(/(\d+\.\d+)pt/)[1]));
});
const u54 = headsUp(section('### 54-Card', '### 52-Card'));
const u52 = headsUp(section('### 52-Card', '### Progressive'));
/** `QQ a / b / c / d | KK …` → one [QQ, KK, AA, Trips] row per stack */
const byStack = label => {
  const values = numbers(llms.split('\n').find(l => l.startsWith(`- ${label}`)).split(':').slice(1).join(':'));
  assert.equal(values.length, STACKS * TIERS.length, label);
  return Array.from({ length: STACKS }, (_, stack) => TIERS.map((_, tier) => values[tier * STACKS + stack]));
};
const flat = label => numbers(llms.split('\n').find(l => l.startsWith(`- ${label}`)));

for (const prefix of ['', 'en/', 'ru/']) {
  test(`${prefix || 'ja/'} Fantasyland tables print the same values as llms.txt`, () => {
    const value = rowsOf(read(prefix + 'fantasyland-ev-guide/index.html'));
    TIERS.forEach((tier, i) => {
      assert.ok(hasRow(value, u54[i]), `54-card ${tier}`);
      assert.ok(hasRow(value, [u54[i][0], u52[i][0], u52[i][2], u52[i][3]]), `54 vs 52 ${tier}`);
    });
    for (const label of ['54c Progressive', '52c Progressive', '3-Way 54c Ultimate', '3-Way 52c Ultimate', '3-Way 54c Progressive', '3-Way 52c Progressive'])
      byStack(label).forEach((row, stack) => assert.ok(hasRow(value, row), `${label} #${stack}`));
    for (const label of ['54c Classic', '52c Classic', '3-Way 54c Classic', '3-Way 52c Classic'])
      assert.ok(hasRow(value, flat(label)), label);

    const repeat = rowsOf(read(prefix + 'refantasy-guide/index.html'));
    const deck = rowsOf(read(prefix + 'joker-vs-52card/index.html'));
    const strategy = rowsOf(read(prefix + 'fantasyland-strategy/index.html'));
    TIERS.forEach((tier, i) => {
      assert.ok(hasRow(repeat, [u54[i][0], u54[i][2], u54[i][3], u52[i][0]]), `repeat ${tier}`);
      assert.ok(hasRow(deck, [u54[i][0], u52[i][0]]), `deck ${tier}`);
      assert.ok(hasRow(strategy, [u54[i][0], u54[i][3], u52[i][0]]), `strategy ${tier}`);
    });
    const stack = rowsOf(read(prefix + 'stack-size-strategy/index.html'));
    const turned = Array.from({ length: STACKS }, (_, s) => u54.map(row => row[s]));
    for (const row of prefix === 'ru/' ? turned : u54) assert.ok(hasRow(stack, row), `stack ${row}`);
  });
}
