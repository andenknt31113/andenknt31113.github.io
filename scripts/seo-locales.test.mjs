import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const origin = 'https://ofcoptimizer.com';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)].map(([, k, v]) => [k, v]));
const links = markup => [...markup.matchAll(/<(?:link|xhtml:link)\b[^>]*>/g)].map(([tag]) => attrs(tag));
function alternates(tags, message) {
  const rows = tags.filter(tag => tag.rel === 'alternate' && tag.hreflang);
  assert.deepEqual(rows.map(row => row.hreflang).sort(), ['en', 'ja', 'ru', 'x-default'], message);
  const result = Object.fromEntries(rows.map(row => [row.hreflang, row.href]));
  assert.equal(result['x-default'], result.en, message);
  assert.equal(new Set([result.ja, result.en, result.ru]).size, 3, message);
  return result;
}

test('indexed pages have reciprocal locale alternates matching the sitemap and correct language targets', () => {
  const entries = new Map();
  for (const [, block] of read('sitemap.xml').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const [url] = [...block.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
    assert.ok(url);
    assert.ok(!entries.has(url), 'duplicate sitemap URL: ' + url);
    const parsed = new URL(url);
    assert.equal(parsed.origin, origin);
    assert.equal(parsed.pathname.endsWith('/'), true, url);
    assert.equal(parsed.search + parsed.hash, '', url);
    const doc = read(parsed.pathname.slice(1) + 'index.html');
    const lang = attrs(doc.match(/<html\b[^>]*>/)?.[0] ?? '').lang;
    const tags = links(doc);
    const canonical = tags.filter(link => link.rel === 'canonical');
    assert.deepEqual(canonical.map(link => link.href), [url], url);
    const cluster = alternates(tags, url);
    assert.equal(cluster[lang], url, 'self reference: ' + url);
    assert.deepEqual(alternates(links(block), url), cluster, 'XML/HTML parity: ' + url);
    assert.equal([...doc.matchAll(/<h1\b/gi)].length, 1, 'H1: ' + url);
    entries.set(url, { lang, cluster });
  }
  assert.ok(entries.size > 0);
  for (const [url, { cluster }] of entries) {
    for (const lang of ['ja', 'en', 'ru']) {
      const target = entries.get(cluster[lang]);
      assert.ok(target, 'missing alternate target: ' + url + ' -> ' + cluster[lang]);
      assert.equal(target.lang, lang, cluster[lang]);
      assert.deepEqual(target.cluster, cluster, 'reciprocal cluster: ' + url);
    }
  }
});
