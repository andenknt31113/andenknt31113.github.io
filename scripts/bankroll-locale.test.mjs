import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('only known bankroll table settings cross locales; money and referrals never do', () => {
  const {parse, build} = vm.runInNewContext(read('bankroll-locale.js') + '\n({parse:ofcBankrollLocaleState,build:ofcBankrollLocaleUrl})', { URL, URLSearchParams });
  const values = ['52', '200', '3'];
  for (const prefix of ['', 'en/', 'ru/']) {
    const base = 'https://example.test/' + prefix + 'bankroll-and-variance/';
    const url = new URL(build(base + '?unit=425&utm_source=private#old', values));
    assert.equal(url.href, base + '?deck=52&cap=200&seats=3#bankroll-calc');
    assert.deepEqual(Array.from(parse(url.search)), values);
    assert.equal(parse('?deck=52&deck=54&cap=200&seats=3'), null);
    assert.equal(parse('?deck=52&cap=52&seats=3'), null);
    assert.equal(parse('?deck=52&cap=200'), null);
    const html = read(prefix + 'bankroll-and-variance/index.html');
    assert.match(html, /bankroll-locale\.js\?[^"]+" defer/);
    assert.match(html, /id="bk-unit" aria-describedby="bk-error bk-locale-note"/);
    assert.match(html, /id="bk-locale-note">[^<]+<\/p>/);
  }
});

test('a bare calculator anchor remains in the calculator across locales before any edits', () => {
  const code = read('bankroll-locale.js');
  for (const hash of ['#bankroll-calc', '#variance']) {
    const handlers = new Map();
    const controls = new Map(Object.entries({ deck: '54', cap: '100', players: '2', unit: '50' }).map(([id, value]) => [
      '#bk-' + id, { value, addEventListener(event, listener) { handlers.set(id + event, listener); } }
    ]));
    const url = 'https://example.test/en/bankroll-and-variance/';
    const link = { href: url, getAttribute: () => url };
    controls.set('#bk-live', { hidden: false });
    const root = { querySelector: selector => controls.get(selector) };
    const document = { querySelector: () => root, querySelectorAll: () => [link] };
    const location = new URL('https://example.test/bankroll-and-variance/?utm_source=private' + hash);
    vm.runInNewContext(code, { URL, URLSearchParams, document, location,
      window: { addEventListener(event, listener) { handlers.set(event, listener); } } });
    assert.equal(link.href, url + (hash === '#bankroll-calc' ? hash : ''));
    location.hash = '#bankroll-calc';
    handlers.get('hashchange')();
    assert.equal(link.href, url + '#bankroll-calc');
    location.hash = '#variance';
    handlers.get('hashchange')();
    assert.equal(link.href, url);
    controls.get('#bk-unit').value = '600';
    handlers.get('unitinput')();
    assert.equal(link.href, url + '?deck=54&cap=100&seats=2#bankroll-calc');
    location.hash = '';
    handlers.get('hashchange')();
    assert.equal(link.href, url + '?deck=54&cap=100&seats=2#bankroll-calc');
  }
});
