import assert from 'node:assert/strict';
import { test } from 'node:test';
import { later, visibleText } from './content-dates.mjs';

test('only the words a reader sees count as a content change', () => {
    const page = (cls, img, text) => `<style>.${cls}{}</style><p class="${cls}">${text}</p>\n<img src="${img}"><script>var v="${cls}"</script>`;
    assert.equal(visibleText(page('a', '1.png', 'KK is 2.64')), visibleText(page('b', '2.png', 'KK is 2.64')));
    assert.notEqual(visibleText(page('a', '1.png', 'KK is 2.64')), visibleText(page('a', '1.png', 'KK is 2.10')));
});

test('a date never moves backwards', () => {
    assert.equal(later('2026-12-19', '2026-12-04'), '2026-12-19');
    assert.equal(later('2026-12-19', '2026-12-26'), '2026-12-26');
});
