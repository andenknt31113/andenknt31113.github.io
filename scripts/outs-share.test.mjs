import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const js = readFileSync(new URL('../outs-share.js', import.meta.url), 'utf8');
const { read, url } = vm.runInNewContext(js + '\n({read: ofcOutsRead, url: ofcOutsUrl})', { URL, URLSearchParams });

test('only complete legal share states are applied; unrelated data is not forwarded', () => {
  const base = 'https://ofcoptimizer.com/en/probabilities-and-odds/';
  const query = '?s=2&deck=54&outs=8&dead=6';
  assert.equal(read(query).street, '9|15');
  assert.equal(url(base + '?ref=private#old', read(query + '&utm_source=private')), base+query+'#outs-calc');
  assert.equal(
    url(base, read('?s=1&deck=52&outs=0&dead=20')),
    base+'?s=1&deck=52&outs=0&dead=20#outs-calc'
  );
  for (const value of [
    '', '?s=2&deck=54&outs=8', query+'&s=2', '?s=12%7C10&deck=52&outs=2&dead=1',
    '?s=4&deck=51&outs=2&dead=0', '?s=1&deck=54&outs=2&dead=21',
    '?s=4&deck=52&outs=8&dead=20', '?s=1&deck=54&outs=21&dead=0',
    '?s=1&deck=54&outs=-1&dead=0', '?s=1&deck=54&outs=1.5&dead=0',
    '?s=1&deck=54&outs=&dead=0', '?s=1&deck=54&outs=02&dead=0'
  ]) assert.equal(read(value),null,value);
});

for (const [prefix, scope] of [
  ['', 'ファウル率ではありません。'],
  ['en/', 'not the chance of fouling.'],
  ['ru/', 'а не вероятность фола.']
]) {
  test(prefix+' article preserves static permalink and distinguishes outs miss from foul risk', () => {
    const html = readFileSync(new URL('../'+prefix+'probabilities-and-odds/index.html', import.meta.url),'utf8');
    const calc = html.split('id="outs-calc"')[1].split('<script>')[0];
    assert.ok(calc.includes(scope));
    assert.match(calc, /<p id="oc-unavailable">[^<]*JavaScript[^<]*<\/p>/);
    assert.match(calc, /id="oc-live" hidden>[\s\S]*id="oc-outs"[\s\S]*id="oc-hit1"/);
    const script = html.split('id="outs-calc"')[1].match(/<script>([\s\S]*?)<\/script>/)[1];
    const fields = Object.fromEntries([
      'live', 'unavailable', 'street', 'deck', 'outs', 'extra', 'hit1', 'hit2', 'miss', 'meta', 'error'
    ].map(key => [key, {
      hidden: key === 'live',
      min: '0', max: '20', textContent: '',
      addEventListener(event, fn) { this[event] = fn; },
      setAttribute() {}
    }]));
    fields.street.value = '9|15';
    fields.deck.value = '54';
    fields.outs.value = '4';
    fields.extra.value = '0';
    const document = { getElementById: id => fields[id.slice(3)] };
    const originalSetAttribute = fields.outs.setAttribute;
    fields.outs.setAttribute = () => { throw Error('initial calculation failed'); };
    assert.throws(() => vm.runInNewContext(script, { document }), /initial calculation failed/);
    assert.equal(fields.live.hidden, true);
    assert.equal(fields.unavailable.hidden, false);
    fields.outs.setAttribute = originalSetAttribute;
    vm.runInNewContext(script, { document });
    assert.equal(fields.live.hidden, false);
    assert.equal(fields.unavailable.hidden, true);
    assert.equal(fields.hit1.textContent, '66.7%');
    fields.outs.value = '0';
    fields.outs.input();
    assert.equal(fields.hit1.textContent, '0.0%');
    assert.match(calc,/href="#outs-calc"/);
    assert.match(calc,/id="oc-copy"[^>]*type="button"/);
    assert.match(calc,/id="oc-copy-status" role="status"/);
    assert.match(calc,/id="oc-copy-fallback"[^>]*readonly[^>]*aria-label="/);
    assert.match(html, /<script src="(?:\.\.\/){1,2}outs-share\.js\?v=\S+" defer>/);
  });
}

test('clipboard responses cannot publish a stale calculation; rejection exposes labeled fallback', async () => {
  const element = (value = '') => ({
    value, hidden: true, textContent: '', handlers: {},
    style: { removeProperty() {} }, attrs: { 'aria-label': 'Copy manually' },
    addEventListener(event, fn) { this.handlers[event] = fn; },
    getAttribute(key) { return this.attrs[key]; }
  });
  const fields = {
    live: { hidden: false },
    street: element('9|15'), deck: element('54'), outs: element('4'), extra: element('0'),
    copy: element(), 'copy-status': element(), 'copy-fallback': element()
  };
  fields.copy.dataset = { copied: 'Copied' };
  const href = 'https://ofcoptimizer.com/en/probabilities-and-odds/';
  const link = { href, getAttribute() { return href; }, setAttribute(key, value) { this[key] = value; } };
  const handlers = {};
  const document = {
    getElementById: () => ({querySelector: selector => fields[selector.slice(4)]}),
    querySelectorAll: () => [link]
  };
  document.activeElement = fields.copy;
  fields['copy-fallback'].focus = function () { document.activeElement = this; };
  fields['copy-fallback'].select = function () { this.selected = true; };
  const queue = [];
  const navigator = { clipboard: { writeText: value => new Promise((resolve, reject) => queue.push({value, resolve, reject})) } };
  const location = new URL('https://ofcoptimizer.com/probabilities-and-odds/?utm_source=private');
  vm.runInNewContext(js, { document, navigator, location, URL, URLSearchParams,
    window: { addEventListener(event, listener) { handlers[event] = listener; } } });
  assert.equal(link.href, href);
  location.hash = '#outs-calc';
  handlers.hashchange();
  assert.equal(link.href, href + '?s=2&deck=54&outs=4&dead=0#outs-calc');
  location.hash = '#refantasy-odds';
  handlers.hashchange();
  assert.equal(link.href, href);
  const click = () => fields.copy.handlers.click();
  const [status, fallback] = [fields['copy-status'], fields['copy-fallback']];
  const stale = click();
  fields.outs.value = '7';
  fields.outs.handlers.input();
  location.hash = '';
  handlers.hashchange();
  assert.equal(link.href, href + '?s=2&deck=54&outs=7&dead=0#outs-calc');
  queue.shift().resolve();
  await stale;
  assert.equal(status.textContent, '');
  assert.equal(fallback.hidden, true);
  const failure = click();
  const pending = queue.shift();
  pending.reject(Error('clipboard denied'));
  await failure;
  assert.equal(status.textContent, 'Copy manually');
  assert.equal(fallback.hidden, false);
  assert.equal(fallback.value, 'https://ofcoptimizer.com/probabilities-and-odds/?s=2&deck=54&outs=7&dead=0#outs-calc');
  assert.equal(fallback.selected, true);
  fields.extra.value = '';
  fields.extra.handlers.input();
  assert.equal(fallback.hidden, true);
  assert.equal(fields.copy.disabled, true);
  await click();
  assert.equal(queue.length, 0);
});

test('a malformed shared calculation is distinguished from no shared calculation', () => {
  const readIncoming = vm.runInNewContext(js + '\nofcOutsIncoming', { URLSearchParams });
  for (const search of ['', '?utm_source=private']) {
    assert.equal(readIncoming(search).invalid, false, search);
    assert.equal(readIncoming(search).values, null, search);
  }
  for (const search of ['?s=2', '?s=4&deck=52&outs=8&dead=20', '?s=1&deck=52&outs=3&dead=20&dead=0']) {
    assert.equal(readIncoming(search).invalid, true, search);
    assert.equal(readIncoming(search).values, null, search);
  }
  const valid = readIncoming('?s=2&deck=54&outs=8&dead=6&utm_source=private');
  assert.equal(valid.invalid, false);
  assert.equal(valid.values.outs, '8');
});

test('sharing does not initialize while the calculator is unavailable', () => {
  const document = {
    getElementById: () => ({
      querySelector(selector) {
        assert.equal(selector, '#oc-live');
        return { hidden: true };
      }
    })
  };
  vm.runInNewContext(js, { document });
});
