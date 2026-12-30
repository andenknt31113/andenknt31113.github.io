import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('strict checker rejects empty referenced assets without touching the real site', () => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'ofc-site-assets-'));
  try {
    fs.cpSync(root, fixture, {
      recursive: true,
      filter: source => !['.git', 'node_modules'].includes(path.basename(source)),
    });
    const run = () => spawnSync(process.execPath, ['scripts/check-site.mjs', '--strict'], {
      cwd: fixture, encoding: 'utf8',
    });
    const baseline = run();
    assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
    // Social share preview, local stylesheet, and local script.
    for (const name of ['assets/og-v3-ru.jpg', 'styles.css', 'app.js']) {
      const target = path.join(fixture, name);
      const original = fs.readFileSync(target);
      fs.writeFileSync(target, '');
      const result = run();
      assert.equal(result.status, 1, name + ': ' + result.stdout + result.stderr);
      assert.match(result.stdout + result.stderr, new RegExp('(?:empty|invalid).*' + name.replaceAll('.', '\\.')));
      fs.writeFileSync(target, original);
    }
    // A directory can exist at a URL, but cannot fulfill an image request.
    const image = path.join(fixture, 'assets/og-v3-ru.jpg');
    fs.unlinkSync(image);
    fs.mkdirSync(image);
    const result = run();
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout + result.stderr, /og:image local file missing or empty\/invalid/);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
