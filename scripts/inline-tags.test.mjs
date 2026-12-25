import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));

/** Tags closed out of order, closed twice or never closed: a lost </strong> shows the rest of the paragraph in bold. */
export function brokenTags(html) {
  const open = [], bad = [];
  const src = html.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' ')).replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/g, (_, a, __, body, z) => a + body.replace(/[^\n]/g, ' ') + z);
  for (const m of src.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g)) {
    const [, end, raw, , self] = m, tag = raw.toLowerCase(), line = src.slice(0, m.index).split('\n').length;
    if (VOID.has(tag) || self) continue;
    if (!end) { if (tag === 'strong' && open.some(o => o.tag === tag)) bad.push(`${line}: <strong> inside <strong>`); open.push({ tag, line }); continue; }
    if (open.at(-1)?.tag === tag) { open.pop(); continue; }
    bad.push(`${line}: </${tag}> while <${open.at(-1)?.tag}> is open`);
    const i = open.findLastIndex(o => o.tag === tag); if (i >= 0) open.length = i;
  }
  return bad.concat(open.map(o => `${o.line}: <${o.tag}> never closed`));
}

const pages = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.name === '.git' || e.name === 'node_modules' || e.name === 'docs' ? [] : e.isDirectory() ? pages(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []);

test('every page closes its tags in order', () => {
  const bad = pages(ROOT).flatMap(f => brokenTags(readFileSync(f, 'utf8')).map(b => path.relative(ROOT, f) + ':' + b));
  assert.deepEqual(bad, []);
});

test('lost, doubled and nested bold tags are caught', () => {
  assert.equal(brokenTags('<p><strong>a</p>').length, 1);
  assert.equal(brokenTags('<p><strong>a</strong></strong></p>').length, 1);
  assert.equal(brokenTags('<p><strong>a <strong>b</strong></strong></p>').length, 1);
  assert.deepEqual(brokenTags('<p>a<br /><img src="x>y" alt=""><strong>b</strong></p><script>if (a<b) "</p>"</script>'), []);
});
