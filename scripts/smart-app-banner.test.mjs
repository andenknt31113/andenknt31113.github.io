import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://ofcoptimizer.com/';
const EXPECTED_APP_ID = '6757732173';

test('every public page in sitemap.xml declares a single Apple Smart App Banner tag for OFC Optimizer', () => {
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  assert.ok(locs.length >= 69, `expected >= 69 sitemap URLs, got ${locs.length}`);

  for (const loc of locs) {
    const rel = loc.replace(ORIGIN, '');
    const filePath = path.join(ROOT, rel === '' || rel.endsWith('/') ? `${rel}index.html` : rel);
    const html = fs.readFileSync(filePath, 'utf8');
    const matches = [...html.matchAll(/<meta\s+name="apple-itunes-app"\s+content="([^"]+)"\s*\/?>/gi)];
    assert.equal(matches.length, 1, `${rel || '/'} must contain exactly 1 apple-itunes-app meta tag`);
    assert.equal(
      matches[0][1],
      `app-id=${EXPECTED_APP_ID}`,
      `${rel || '/'} apple-itunes-app must target app-id=${EXPECTED_APP_ID}`,
    );
  }
});
