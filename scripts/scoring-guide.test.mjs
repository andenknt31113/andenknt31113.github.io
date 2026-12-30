import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function guide(lang) {
  const prefix = lang === 'ja' ? '' : lang + '/';
  return readFileSync(new URL('../' + prefix + 'rules-and-royalties/index.html', import.meta.url), 'utf8');
}

function calculator(html) {
  const fields = {};
  for (const id of ['rc-top', 'rc-mid', 'rc-bot']) {
    const options = html.split('id="' + id + '"')[1].split('</select>')[0];
    const values = [...options.matchAll(/<option value="([^"]+)"( selected)?>([^<]+)/g)];
    fields[id] = {
      values: values.map(m => m[1]),
      labels: values.map(m => m[3]),
      value: values.find(m => m[2])[1],
      addEventListener(event, handler) {
        assert.equal(event, 'change');
        this.change = handler;
      }
    };
  }
  fields['rc-total'] = { style: {} };
  fields['rc-fl'] = { style: {} };
  for (const id of ['rc-live', 'rc-result', 'rc-unavailable']) fields[id] = {};
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('rc-top'));
  vm.runInNewContext(script[1], { document: { getElementById: id => fields[id] } });
  return fields;
}

for (const lang of ['ja', 'en', 'ru']) {
  test(lang + ' royalty selector covers every paying pair and every trip rank', () => {
    const top = calculator(guide(lang))['rc-top'];
    const ranks = '23456789TJQKA';
    assert.equal(top.values.length, 1 + 9 + 13);
    for (const [i, rank] of [...ranks].entries()) {
      const trips = top.values.indexOf((10 + i) + '|fl17');
      assert.ok(top.labels[trips]?.startsWith(rank.repeat(3)), rank.repeat(3));
      if (i < 4) continue;
      const pair = top.values.indexOf((i - 3) + '|' + (i >= 10 ? 'fl' + (i + 4) : ''));
      assert.ok(top.labels[pair]?.startsWith(rank.repeat(2)), rank.repeat(2));
    }
  });

  test(lang + ' computes all 1,288 royalty combinations including definite fouls', () => {
    const fields = calculator(guide(lang));
    const { 'rc-top': top, 'rc-mid': mid, 'rc-bot': bot, 'rc-total': total, 'rc-fl': fl } = fields;
    assert.equal(total.textContent, '+21 pt');
    const middle = [0, 2, 4, 8, 12, 20, 30, 50];
    const bottom = [0, 2, 4, 6, 10, 15, 25];
    assert.deepEqual(mid.values.map(Number), middle);
    assert.deepEqual(bot.values.map(v => Number(v.split('|')[0])), bottom);
    assert.equal(top.values.length, 23);
    for (const t of top.values) for (const [i, m] of middle.entries()) for (const [j, b] of bottom.entries()) {
      top.value = t;
      mid.value = mid.values[i];
      bot.value = bot.values[j];
      bot.change();
      const points = Number(t.split('|')[0]);
      // Grouped choices cannot detect kickers or rank order within one category.
      const foul = (points >= 10 && i === 0) || i > j + 1;
      assert.equal(total.textContent, foul ? '0 pt' : '+' + (points + m + b) + ' pt');
      assert.equal(/FOUL|ファウル|ФОЛ/.test(fl.textContent), foul);
      if (!foul && points >= 10) assert.match(fl.textContent, /17/);
    }
  });
}

test('English chart is first, and its example preserves every card across rule changes', () => {
  const html = guide('en');
  for (const target of ['top-points', 'lower-points', 'mini-royalty-calc', 'settlement']) {
    assert.equal(html.split('id="' + target + '"').length, 2);
  }
  assert.ok(html.indexOf('id="lower-points"') < html.indexOf('id="mini-royalty-calc"'));
  const links = [...html.matchAll(/href="(https:\/\/app\.ofcoptimizer\.com\/\?mode=flat[^"]*)"/g)]
    .map(m => Object.fromEntries(new URL(m[1].replaceAll('&amp;', '&')).searchParams));
  const deal = { mode: 'flat', lang: 'en', s: '3', pos: 'ip', j: '0', pl: '2', p: 'inf',
    t: 'Ac,Qh', m: '8s,8d,8c,4d', b: '9h,9c,Jd', ot: 'Ks,6h,2d', om: '7d,7c,5s,5c,2h',
    ob: 'Js,Th,8h', d: '9s,Qd,Jh', x: '6d,4h' };
  assert.deepEqual(links, ['progressive', 'classic'].map(fl => ({ ...deal, fl })));
});

test('English point chart matches the calculator for all 13 ranks and 8 lower hands', () => {
  const html = guide('en');
  const rows = id => {
    const table = html.split('aria-labelledby="' + id + '"')[1].split('<tbody>')[1].split('</tbody>')[0];
    return [...table.matchAll(/<tr>(.*?)<\/tr>/g)].map(([, row]) => {
      const rank = row.match(/<th scope="row">([^<]+)<\/th>/)[1];
      const points = [...row.matchAll(/(\d+)&nbsp;pt/g)].map(([, value]) => Number(value));
      return [rank, ...points];
    });
  };
  const top = rows('top-points');
  assert.equal(top.length, 13);
  for (const [i, rank] of [...'AKQJT98765432'].entries()) {
    assert.deepEqual(top[i], [rank, Math.max(0, 9 - i), 22 - i]);
  }
  assert.deepEqual(rows('lower-points'), [
    ['Two pair or lower', 0, 0], ['Three of a Kind', 2, 0], ['Straight', 4, 2],
    ['Flush', 8, 4], ['Full House', 12, 6], ['Four of a Kind', 20, 10],
    ['Straight Flush', 30, 15], ['Royal Flush', 50, 25]
  ]);
});

test('Progressive entry card count is not presented as the repeat card count', () => {
  for (const [lang, option, initial, qualifies, scope] of [
    ['ja', /初回FL 17枚/, /初回突入：17 枚/, /トップで継続条件達成/, /継続条件を満たした次局は14枚/],
    ['en', /17-card FL entry/, /Initial Fantasyland entry: 17 cards/, /top row also qualifies for a repeat/, /qualify to stay, you get 14 cards/],
    ['ru', /Вход в ФЛ: 17 карт/, /Вход в Фантазию: 17 карт/, /верхний бокс также даёт право на повтор/, /выполнили условие повтора, в следующей раздаче получите 14 карт/]
  ]) {
    const html = guide(lang);
    assert.match(html.match(/<p id="rc-scope">([^<]+)<\/p>/)[1], scope, lang);
    const fields = calculator(html);
    const { 'rc-top': top, 'rc-total': total, 'rc-fl': fantasy } = fields;
    for (const [index, value] of top.values.entries()) {
      if (!value.endsWith('|fl17')) continue;
      assert.match(top.labels[index], option, lang);
      top.value = value;
      top.change();
      assert.match(fantasy.textContent, initial, lang);
      assert.match(fantasy.textContent, qualifies, lang);
      assert.equal(total.textContent, '+' + (Number(value.split('|')[0]) + 14) + ' pt', lang);
    }
  }
});
