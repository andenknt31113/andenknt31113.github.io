import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('strict checker rejects a split stylesheet cache key across public pages', () => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'ofc-site-css-version-'));
  try {
    fs.cpSync(root, fixture, {
      recursive: true,
      filter: source => !['.git', 'node_modules'].includes(path.basename(source))
    });
    const run = () => spawnSync(process.execPath, ['scripts/check-site.mjs', '--strict'], {
      cwd: fixture, encoding: 'utf8'
    });
    const home = fs.readFileSync(path.join(fixture, 'index.html'), 'utf8');
    const current = home.match(/styles\.css\?v=([a-z0-9-]+)/i)?.[1];
    assert.ok(current);
    const targets = ['beginner-guide/index.html', 'en/beginner-guide/index.html', 'ru/beginner-guide/index.html', '404.html'];
    const versions = targets.map(name => {
      const file = path.join(fixture, name);
      return { name, file, original: fs.readFileSync(file, 'utf8') };
    });
    for (const { file, original } of versions) {
      assert.match(original, new RegExp('styles\\.css\\?v=' + current));
      fs.writeFileSync(file, original.replace('styles.css?v=' + current, 'styles.css?v=fixture-version'));
      const result = run();
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stdout + result.stderr, /\[WARN:cache-buster\]/);
      fs.writeFileSync(file, original);
    }
    const baseline = run();
    assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
