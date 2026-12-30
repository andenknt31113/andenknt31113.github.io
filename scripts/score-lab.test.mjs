import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = filename => readFileSync(new URL('../' + filename, import.meta.url), 'utf8');
const { data, state, result, url } = vm.runInNewContext(read('score-lab-data.js') + '\n' + read('score-lab.js') + '\n({data: OFC_SCORE_LAB,state:ofcScoreLabState,result:ofcScoreLabResult,url:ofcScoreLabUrl})', { URL, URLSearchParams });
const plain = object => JSON.parse(JSON.stringify(object));

test('all supported settlement presets use distinct real cards and predictable foul outcomes', () => {
  assert.equal(new Set(data.seats.flatMap(variants => variants[0].flat())).size, 39);
  data.seats.forEach(([a, b]) => assert.deepEqual(a.flat().sort(), b.flat().sort()));
  for (const pair of Object.values(data.pairs)) {
    assert.equal(pair['11'].total, 0);
    assert.equal(pair['01'].scoop, 3);
    assert.equal(pair['10'].scoop, -3);
    assert.equal(pair['01'].rightRoyalty, 0);
    assert.equal(pair['10'].leftRoyalty, 0);
    for (const p of Object.values(pair)) {
      assert.equal(p.total, p.rows + p.scoop + p.leftRoyalty - p.rightRoyalty);
      assert.equal(p.rows, p.lines.reduce((s, n) => s + n, 0));
    }
  }
  assert.equal(data.pairs.AB['00'].rows, 3);
  assert.equal(data.pairs.AB['00'].scoop, 3);
});

test('every local example round trips without referrals and remains zero sum', () => {
  for (const players of [2, 3]) for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
    const choices = { players, variants: [a, b, players === 3 ? c : 0] };
    const link = new URL(url('https://ofcoptimizer.com/en/scoring-examples/?utm_source=example#old', choices));
    assert.equal(link.hash, '#score-lab');
    assert.equal(link.searchParams.has('utm_source'), false);
    const incoming = plain(state(link.search));
    assert.deepEqual(incoming, choices);
    const settlement = plain(result(incoming, data));
    assert.equal(settlement.net.reduce((s, v) => s + v, 0), 0);
    assert.equal(settlement.pairs.length, players === 3 ? 3 : 1);
    assert.equal(settlement.net[0], data.pairs.AB['' + a + b].total + (players === 3 ? data.pairs.AC['' + a + c].total : 0));
  }
  assert.deepEqual(plain(state('?seats=4&a=10&b=true&c=constructor')), { players: 2, variants: [0, 0, 0] });
});

for (const [lang, directory] of [['ja', ''], ['en', 'en/'], ['ru', 'ru/']]) {
  test(lang + ' score lab includes both interactive and article fallback', () => {
    const html = read(directory + 'scoring-examples/index.html');
    assert.match(html, new RegExp(`id="score-lab"[^>]+data-lang="${lang}"[^>]+aria-labelledby="score-lab-title"`));
    assert.match(html, /<div class="score-lab-body" hidden><\/div>\s*<p id="score-lab-unavailable">[^<]+<\/p>/);
    const dataIndex = html.indexOf('score-lab-data.js');
    const labIndex = html.indexOf('score-lab.js');
    assert.ok(dataIndex > 0 && labIndex > dataIndex);
    assert.match(html, /score-lab\.css/);
  });
}

test('invalid or duplicated shared settings fall back as one case, not a silent mixture', () => {
  for (const query of ['?seats=3&seats=2&a=1', '?seats=3&a=2&b=1', '?seats=3&b=&a=1', '?a=0&a=0&b=1']) {
    assert.deepEqual(plain(state(query)), { players: 2, variants: [0, 0, 0] });
  }
  assert.deepEqual(plain(state('?seats=3&a=1&utm_source=guide')), { players: 3, variants: [1, 0, 0] });
  assert.deepEqual(plain(state('?utm_source=guide')), { players: 2, variants: [0, 0, 0] });
});
