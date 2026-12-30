import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

test('authored Japanese prefilled hand examples explicitly open in Japanese', () => {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || ['en', 'ru', 'assets', 'docs', 'scripts'].includes(entry.name)) continue;
    const page = entry.name + '/index.html';
    let html;
    try { html = read(page); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(https:\/\/app\.ofcoptimizer\.com\/\?[^"]+)"/g)) {
      const params = new URL(href.replaceAll('&amp;', '&')).searchParams;
      if (!['h', 'cards', 't', 'm', 'b', 'd'].some(key => params.has(key))) continue;
      assert.deepEqual(params.getAll('lang'), ['ja'], page + ': ' + href);
    }
  }
});
