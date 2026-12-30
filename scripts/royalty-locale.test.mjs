import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('royalty locale links round-trip only existing selected rows and reject partial or ambiguous state', () => {
  const {parse, build} = vm.runInNewContext(read('royalty-locale.js') + '\n({parse:ofcRoyaltyLocaleState,build:ofcRoyaltyLocaleUrl})', { URL, URLSearchParams });
  const values = ['8|fl15', '8', '6|'];
  const allowed = values.map((value, index) => new Set([value, ['7|fl14','4','4|'][index]]));
  for (const prefix of ['', 'en/', 'ru/']) {
    const base = 'https://example.test/' + prefix + 'rules-and-royalties/';
    const url = new URL(build(base + '?utm_source=private#old', values));
    assert.equal(url.href, base + '?top=8%7Cfl15&mid=8&bottom=6%7C#mini-royalty-calc');
    assert.deepEqual(Array.from(parse(url.search, allowed)), values);
    assert.equal(parse('?top=8%7Cfl15&mid=8&bottom=6%7C&mid=4', allowed), null);
    assert.equal(parse('?top=8%7Cfl15&mid=99&bottom=6%7C', allowed), null);
    assert.equal(parse('?top=8%7Cfl15&mid=8', allowed), null);
    assert.match(read(prefix+'rules-and-royalties/index.html'), /royalty-locale\.js\?[^"]+" defer/);
  }
});

test('an unedited calculator stays anchored across locales and clears the anchor when leaving', () => {
  const options = ['7|fl14','8','6|'];
  const controls = Object.fromEntries(['top','mid','bot'].map((id, i) => ['#rc-'+id, {
    options: [{ value: options[i] }, { value: '0' }], value: options[i],
    dispatchEvent(e) { this[e.type]?.(); },
    addEventListener(type, listener) { this[type] = listener; }
  }]));
  controls['#rc-live'] = { hidden: false };
  const target = 'https://example.test/en/rules-and-royalties/';
  const link = { href: target, getAttribute: () => target };
  const document = { querySelector: () => ({ querySelector: selector => controls[selector] }), querySelectorAll: () => [link] };
  const callbacks = {};
  const location = { href: 'https://example.test/rules-and-royalties/?utm_source=unrelated', search: '?utm_source=unrelated', hash: '' };
  const window = { addEventListener(type, callback) { callbacks[type] = callback; } };
  vm.runInNewContext(read('royalty-locale.js'), { URL, URLSearchParams, document, location, window, Event });
  assert.equal(link.href, target);
  location.hash = '#mini-royalty-calc';
  callbacks.hashchange();
  assert.equal(link.href, target + '#mini-royalty-calc');
  location.hash = '';
  callbacks.hashchange();
  assert.equal(link.href, target);
  controls['#rc-top'].value = '0';
  controls['#rc-top'].change();
  const edited = target + '?top=0&mid=8&bottom=6%7C#mini-royalty-calc';
  assert.equal(link.href, edited);
  callbacks.hashchange();
  assert.equal(link.href, edited);
});
