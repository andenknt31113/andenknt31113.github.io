import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('every article chart modal inerts its background and restores existing inert state before focus', () => {
  for (const page of ['fantasyland-ev-guide', 'en/fantasyland-ev-guide',
    'ru/fantasyland-ev-guide', 'ru/joker-vs-52card', 'ru/stack-size-strategy']) {
    const source = readFileSync(new URL('../' + page + '/index.html', import.meta.url), 'utf8');
    const script = source.match(/<script>\s*(\(function \(\) \{\s*var lb = [\s\S]*?)<\/script>/)?.[1];
    assert.ok(script, page);
    const makeEvents = () => ({
      handlers: {},
      addEventListener(type, fn) { this.handlers[type] = fn; },
      setAttribute() {}
    });
    const backgrounds = [{ inert: false }, { inert: true }, { inert: false }];
    const classes = new Set();
    let focus = '';
    const chart = {
      ...makeEvents(), src: 'local.webp', alt: 'Chart', isConnected: true,
      focus() {
        assert.deepEqual(backgrounds.map(node => node.inert), [false, true, false], page);
        focus = 'chart';
      }
    };
    const close = { ...makeEvents(), focus() { focus = 'close'; } };
    const lb = {
      ...makeEvents(), inert: true, removeAttribute() {}, querySelector: () => close,
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name) }
    };
    const document = {
      ...makeEvents(),
      getElementById: id => id === 'lightbox' ? lb : {},
      querySelectorAll: selector => selector === '.chart-img' ? [chart] : backgrounds
    };
    vm.runInNewContext(script, { document, requestAnimationFrame: fn => fn() });
    chart.handlers.click();
    assert.deepEqual(backgrounds.map(node => node.inert), [true, true, true], page);
    assert.equal(focus, 'close', page);
    document.handlers.keydown({ key: 'Escape', preventDefault() {} });
    assert.equal(focus, 'chart', page);
    assert.equal(lb.inert, true, page);
    assert.deepEqual(backgrounds.map(node => node.inert), [false, true, false], page);
  }
});
