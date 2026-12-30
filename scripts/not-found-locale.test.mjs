import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../404.html', import.meta.url), 'utf8');
test('unknown localized paths offer recovery in the requested language', () => {
  const localize = source.match(/<script id="not-found-locale">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(localize);
  for (const [pathname, expected, guide] of [
    ['/en/missing/', 'en', '/en/guides/'],
    ['/RU/missing/', 'ru', '/ru/guides/'],
    ['/english/missing/', 'ja', '/guides/'],
    ['/missing/', 'ja', '/guides/']
  ]) {
    const elements = new Map();
    const document = {
      documentElement: { lang: 'ja' },
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, { textContent: '', href: '/guides/' });
        return elements.get(id);
      }
    };
    vm.runInNewContext(localize, { document, location: { pathname } });
    assert.equal(document.documentElement.lang, expected);
    if (expected !== 'ja') {
      assert.equal(elements.get('not-found-guides').href, guide);
      const app = new URL(elements.get('not-found-app').href);
      assert.equal(app.origin, 'https://app.ofcoptimizer.com');
      assert.equal(app.search, '?lang=' + expected);
    } else assert.equal(elements.size, 0);
  }
});

test('localized error does not change legacy shortcuts', () => {
  const legacy = source.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const [pathname, target] of [
    ['/en/quiz/', 'https://app.ofcoptimizer.com/?mode=daily&lang=en'],
    ['/ru/odds', 'https://ofcoptimizer.com/ru/probabilities-and-odds/'],
    ['/missing/', undefined]
  ]) {
    let actual;
    vm.runInNewContext(legacy, {window: {location: {pathname, replace: href => { actual = href; }}}});
    assert.equal(actual, target);
  }
});
