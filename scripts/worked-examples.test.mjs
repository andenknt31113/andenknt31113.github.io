import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { PAGES, checkPage, loadExamples, moveKey } from './worked-examples.mjs';

const examples = loadExamples();
const read = page => readFileSync(new URL('../' + page, import.meta.url), 'utf8');

for (const page of PAGES) {
  test(page + ': every worked-example table shows the solved values', () => {
    const { diffs, cells } = checkPage(read(page), examples, page.slice(0, 2));
    assert.deepEqual(diffs, []);
    assert.ok(cells >= 4, 'the tables were found and read');
  });
}

test('a stale number, a wrong rank and an unsolved placement are all reported', () => {
  const page = 'mid-game-and-endgame/index.html', html = read(page);
  const row = html.match(/<td class="hi">([+-]\d+\.\d\d)&nbsp;pt<\/td>/);
  assert.equal(checkPage(html.replace(row[0], row[0].replace(row[1], '+99.99')), examples, '').diffs.length, 1);
  assert.equal(checkPage(html.replace(/#2（-/, '#4（-'), examples, '').diffs.length, 1);
  assert.equal(checkPage(html.replace('<strong>3♠→Bot, 6♠→Bot</strong>', '<strong>3♠→Top, 6♠→Top</strong>'), examples, '').diffs.length, 1);
});

test('placements are matched in every notation used by the guides', () => {
  assert.equal(moveKey('Top[A♠JK] Mid[4♣] Bot[9♦JK]'), moveKey('As JK / 4c / 9d JK'));
  assert.equal(moveKey('В[K♥K♠] С[JK] Н[5♦6♦]'), moveKey('Kh Ks / JK / 5d 6d'));
  assert.equal(moveKey('3♠→Bot, 6♠→Bot（捨 K♥）'), moveKey('3s>bottom 6s>bottom xKh'));
  assert.equal(moveKey('T♦→С, K♠→Н (сбр 4♠)'), moveKey('Td>middle Ks>bottom x4s'));
});
