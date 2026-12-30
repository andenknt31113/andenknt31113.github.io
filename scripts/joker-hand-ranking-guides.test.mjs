import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('all hand-ranking guides limit Joker auto-demotion to a legal board interpretation', () => {
  for (const [locale, title, conditional, unavoidable] of [
    ['', 'ジョーカーの重複カード＆自動降格', /合法な解釈があれば/, /どの解釈でも段の順序を満たせない場合はファウル/],
    ['en/', 'Joker Wildcards &amp; Legal Auto-Demotion', /if a legal interpretation exists/i, /If no interpretation preserves that order, the board fouls/],
    ['ru/', 'Джокер и авто-понижение без фола', /если существует допустимая трактовка/, /Если ни одна трактовка не сохраняет этот порядок, доска считается сфолившей/]
  ]) {
    const html = read(locale + 'hand-rankings/index.html');
    const card = html.split('<h3>' + title + '</h3>')[1]?.split('</div>')[0] ?? '';
    assert.match(card, conditional, locale);
    assert.match(card, unavoidable, locale);
  }
});

test('glossary definitions do not promise unconditional Joker auto-demotion', () => {
  for (const [locale, term, conditional, unavoidable] of [
    ['', 'ジョーカー自動降格', /合法な解釈があれば/, /どの解釈でも段の順序を満たせない場合はファウル/],
    ['en/', 'Joker Auto-Demotion', /if a legal interpretation exists/i, /If no interpretation preserves that order, the board fouls/]
  ]) {
    const row = read(locale + 'glossary/index.html').split('<strong>' + term + '</strong>')[1]?.split('</tr>')[0] ?? '';
    assert.match(row, conditional, locale);
    assert.match(row, unavoidable, locale);
  }
});
