import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('localized Fantasyland strategy articles link to the benchmark and worked repeat guide', () => {
  for (const prefix of ['', 'en/', 'ru/']) {
    const html = read(prefix + 'fantasyland-strategy/index.html');
    const body = html.match(/<main\b[\s\S]*?<\/main>/)[0];
    for (const slug of ['refantasy-guide', 'fantasyland-ev-guide']) {
      assert.match(body, new RegExp('href="\\.\\./' + slug + '/"'), prefix + slug);
      assert.match(read(prefix + slug + '/index.html'), /<h1\b/);
    }
  }
});

test('worked Fantasyland sample links open the article language without changing the hand', () => {
  for (const [slug, cardCounts] of [
    ['fantasyland-strategy', [14, 15]],
    ['refantasy-guide', [14]]
  ]) {
    const sampleHands = new Set();
    for (const [prefix, locale] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
      const html = read(prefix + slug + '/index.html');
      const sampleLinks = [...html.matchAll(/href="(https:\/\/app\.ofcoptimizer\.com\/\?[^"]+)"/g)]
        .map(([, href]) => new URL(href.replaceAll('&amp;', '&')).searchParams)
        .filter(params => params.get('mode') === 'solver' && params.has('cards'));
      assert.ok(sampleLinks.length > 0, prefix + slug);
      const concreteHands = [...new Set(sampleLinks.map(params => params.get('cards')))];
      assert.deepEqual(concreteHands.map(cards => cards.split(',').length).sort((a, b) => a - b),
        cardCounts, prefix + slug);
      for (const params of sampleLinks) {
        assert.deepEqual(params.getAll('lang'), [locale], prefix + slug);
      }
      if (locale === 'ja') concreteHands.forEach(hand => sampleHands.add(hand));
      else assert.deepEqual(new Set(concreteHands), sampleHands, prefix + slug);
    }
  }
});
