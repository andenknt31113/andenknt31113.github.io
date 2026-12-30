import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('foul and royalty reference sections distinguish legal Joker demotion from unavoidable foul', () => {
  for (const [page, title, conditional, unavoidable] of [
    ['foul-guide/index.html', '3. 知らないと損する「ジョーカー自動降格」ルール', /合法な解釈があれば/, /どの解釈でも段の順序を満たせない場合はファウル/],
    ['en/foul-guide/index.html', '3. Joker Auto-Demotion Edge Case (54-Card Games)', /if a legal interpretation exists/i, /If no interpretation preserves that order, the board fouls/],
    ['rules-and-royalties/index.html', 'ジョーカー（ワイルドカード）の扱い', /合法な解釈があれば/, /どの解釈でも段の順序を満たせない場合はファウル/],
    ['en/rules-and-royalties/index.html', 'How jokers work in a 54-card deck', /if a legal interpretation exists/i, /If no interpretation preserves that order, the board fouls/]
  ]) {
    const section = read(page).split('<h2>' + title + '</h2>')[1]?.split('</div>')[0] ?? '';
    assert.ok(section, page);
    assert.match(section, conditional, page);
    assert.match(section, unavoidable, page);
  }
});
