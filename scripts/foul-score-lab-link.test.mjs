import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { data, state, result, url } = vm.runInNewContext(read('score-lab-data.js') + '\n' + read('score-lab.js') + '\n({data: OFC_SCORE_LAB,state:ofcScoreLabState,result:ofcScoreLabResult,url:ofcScoreLabUrl})', { URL, URLSearchParams });

test('each foul guide directly opens a localized three-player example with only A fouling', () => {
  for (const [prefix, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(prefix + 'foul-guide/index.html');
    const body = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
    const link = body.match(/href="(\.\.\/scoring-examples\/\?[^"]+#score-lab)"/)?.[1];
    assert.ok(link, lang);
    const target = new URL(link.replaceAll('&amp;', '&'), 'https://ofcoptimizer.com/' + prefix + 'foul-guide/');
    assert.equal(target.pathname, '/' + prefix + 'scoring-examples/');
    assert.equal(target.hash, '#score-lab');
    assert.deepEqual(Object.fromEntries(target.searchParams), { seats: '3', a: '1', b: '0', c: '0' });
    const parsed = state(target.search);
    assert.deepEqual(JSON.parse(JSON.stringify(parsed)), { players: 3, variants: [1, 0, 0] });
    assert.equal(url(target.href, parsed), target.href);
    const settlement = result(parsed, data);
    assert.deepEqual(Array.from(settlement.pairs, pair => pair.key), ['AB', 'AC', 'BC']);
    for (const pair of settlement.pairs.slice(0, 2)) {
      assert.equal(pair.leftRoyalty, 0);
      assert.equal(pair.total, -6 - pair.rightRoyalty);
    }
    assert.equal(settlement.net.reduce((a, b) => a + b, 0), 0);
    assert.match(read(prefix + 'scoring-examples/index.html'), new RegExp('id="score-lab"[^>]+data-lang="' + lang + '"'));
  }
});
