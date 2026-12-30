import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('all languages can open the same two Fantasyland practice hands without entering cards manually', () => {
  const sample = [
    'Ah,Ad,Kc,Qh,Qc,Qs,8d,2h,9h,9c,9s,4d,4h,3h',
    'JK1,As,Ks,Qs,Js,9s,Kh,Kd,8h,8d,8c,5c,5d,2s,3c'
  ];
  for (const [lang, root] of [['ja', ''], ['en', 'en/'], ['ru', 'ru/']]) {
    const html = readFileSync(new URL('../' + root + 'fantasyland-strategy/index.html', import.meta.url), 'utf8');
    const links = [...html.matchAll(/<a\b[^>]*href="(https:\/\/app\.ofcoptimizer\.com\/\?[^"]+)"/g)]
      .map(([, raw]) => new URL(raw.replaceAll('&amp;', '&')))
      .filter(url => url.searchParams.get('mode') === 'solver' && url.searchParams.has('cards'));
    assert.deepEqual(links.map(url => url.searchParams.get('cards')), sample, lang);
    if (lang !== 'ja') assert.ok(links.every(url => url.searchParams.get('lang') === lang), lang);
    assert.ok(links.every(url => !url.searchParams.has('open')), lang);
  }
});
