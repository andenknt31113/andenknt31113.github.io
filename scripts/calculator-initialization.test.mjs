import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const tools = [
  { slug: 'bankroll-and-variance', script: 'bankroll-locale.js', anchor: 'bankroll-calc', prefix: 'bk',
    values: { unit: '50', deck: '54', cap: '100', players: '2' }, output: 'buyin',
    edit: ['cap', '50'], numbers: ['100 pt', '50 pt'] },
  { slug: 'rules-and-royalties', script: 'royalty-locale.js', anchor: 'mini-royalty-calc', prefix: 'rc',
    values: { top: '7|fl14', mid: '8', bot: '6|' }, output: 'total',
    edit: ['mid', '4'], numbers: ['+21 pt', '+17 pt'] },
];

for (const { slug, script, anchor, prefix, values, output, edit, numbers } of tools) {
  test(slug + ' keeps static navigation but does not reveal controls or stale values before initialization', () => {
    for (const locale of ['', 'en/', 'ru/']) {
      const article = read(locale + slug + '/index.html');
      const calc = article.split('id="' + anchor + '"')[1];
      const [markup, code] = calc.split(/<script>|<\/script>/);
      assert.match(markup, new RegExp('id="' + prefix + '-unavailable">[^<]*JavaScript'));
      assert.match(markup, new RegExp('id="' + prefix + '-live" hidden>[\\s\\S]*class="guide-calculator-fields"'));
      assert.ok(markup.includes('href="#' + anchor + '"'));
      assert.ok(markup.includes('href="https://app.ofcoptimizer.com/'));
      assert.match(markup, prefix === 'bk' ? /id="bk-live" hidden>[\s\S]*id="bk-buyin"/ : /id="rc-result"[^>]+hidden>[\s\S]*id="rc-total"/);
      const fields = new Map();
      const get = id => {
        if (!fields.has(id)) fields.set(id, {
          value: values[id] ?? '', min: '0', max: '10000000', style: {}, textContent: '',
          hidden: id === 'live' || id === 'result',
          addEventListener(event, fn) { this[event] = fn; },
          setAttribute() {},
          getAttribute(key) { return this[key]; },
        });
        return fields.get(id);
      };
      const document = { getElementById: id => get(id.slice(3)) };
      const firstControl = get(Object.keys(values)[0]);
      firstControl.addEventListener = () => { throw Error('initialization failure'); };
      assert.throws(() => vm.runInNewContext(code, { document }), /initialization failure/);
      assert.equal(get('live').hidden, true);
      if (prefix === 'rc') assert.equal(get('result').hidden, true);
      assert.equal(get('unavailable').hidden, false);
      firstControl.addEventListener = (event, fn) => { firstControl[event] = fn; };
      vm.runInNewContext(code, { document });
      assert.equal(get('live').hidden, false);
      if (prefix === 'rc') assert.equal(get('result').hidden, false);
      assert.equal(get('unavailable').hidden, true);
      assert.equal(get(output).textContent, numbers[0]);
      get(edit[0]).value = edit[1];
      get(edit[0]).change();
      assert.equal(get(output).textContent, numbers[1]);
    }
  });
  test(slug + ' skips optional language-state restoration before the calculator is ready', () => {
    const document = { querySelector(selector) {
      assert.equal(selector, '#' + anchor);
      return { querySelector(child) {
        assert.equal(child, '#' + prefix + '-live');
        return { hidden: true };
      } };
    } };
    vm.runInNewContext(read(script), { document });
  });
}
