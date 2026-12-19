import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const origin = 'https://ofcoptimizer.com/';
const app = 'https://app.ofcoptimizer.com/';

for (const lang of ['ja', 'en', 'ru']) {
  const prefix = lang === 'ja' ? '' : lang + '/';
  const page = read(prefix + 'index.html');

  test(lang + ' offers both an empty solver and the same five-card example', () => {
    const hero = page.match(/<section class="hero">([\s\S]*?)<\/section>/)[1];
    const links = [...hero.matchAll(/href="([^"]+)"/g)]
      .map(([, href]) => new URL(href.replaceAll('&amp;', '&'), origin))
      .filter(url => url.origin + '/' === app && url.searchParams.get('mode') === 'flat');
    const normal = { mode: 'flat', lang };
    assert.deepEqual(links.map(url => Object.fromEntries(url.searchParams)), [
      normal,
      { ...normal, s: '0', h: 'As,Ah,Ad,Ks,Kc', pos: 'oop', pl: '2', j: '1', p: '50', fl: 'ultimate' }
    ]);
    assert.match(hero, /AAAKK/);
    assert.match(hero, /https:\/\/apps\.apple\.com\/app\/id6757732173/);
    assert.match(page, /href="#quiz"/);
  });

  test(lang + ' describes the web usage check in both the FAQ and its schema', () => {
    const blocks = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, json]) => JSON.parse(json));
    const faq = blocks.find(block => block['@type'] === 'FAQPage');
    const answer = faq.mainEntity.find(q => /offline|オフライン|без интернета/i.test(q.name)).acceptedAnswer.text;
    assert.match(answer, /インターネット接続|needs a connection|нужен интернет/i);
    assert.ok((lang === 'ru' ? page : read('app.js')).includes(answer));
    assert.doesNotMatch(page.split('</head>')[0], /100%\s*(?:オフライン|offline|офлайн)/i);
  });
}

test('retired comparison URLs lead to the matching homepage and stay out of discovery files', () => {
  for (const prefix of ['', 'en/']) {
    const page = read(prefix + 'ofc-solver-comparison/index.html');
    const dest = origin + prefix;
    assert.ok(page.includes('<meta http-equiv="refresh" content="0; url=' + dest + '"'));
    assert.ok(page.includes('<link rel="canonical" href="' + dest + '"'));
    assert.ok(page.includes('<a href="' + dest + '"'));
  }
  for (const file of ['sitemap.xml', 'llms.txt']) assert.doesNotMatch(read(file), /ofc-solver-comparison/);
});
