import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';

for (const [prefix, limitation] of [
  ['', /実戦の収支改善を測った結果ではありません/],
  ['en/', /do not measure a change in player win rate/],
  ['ru/', /не измеряют изменение винрейта игроков/]
]) {
  test((prefix || 'ja') + ' guide distinguishes benchmark gaps from player outcomes', () => {
    const html = readFileSync(new URL('../' + prefix + 'how-to-use-ofc-solver/index.html', import.meta.url), 'utf8');
    assert.match(html, /66/);
    assert.match(html, /\+1\.69 pt/);
    assert.match(html, /\+4\.87 pt/);
    assert.match(html, limitation);
    assert.doesNotMatch(html, /win-rate immediately|すぐに収支が激変|сразу повышают винрейт/i);
  });
}

test('setup guides distinguish App Store from home-screen web quota checks', () => {
  for (const [prefix, quota, device, promise] of [
    ['', /ホーム画面に追加してもWeb版のままで、解析時の利用枠やプランの確認には通信が必要/, /App Store版はソルバーを端末内で実行/, /100% オフライン|待ち時間ゼロ/],
    ['en/', /still uses the web version, which needs a connection to check usage or subscription access before a solve/, /App Store app runs the solver on your device/, /100% offline|zero lag|instant local solves|Zero-Queue/i],
    ['ru/', /останется веб-версией: перед расчётом нужен интернет для проверки лимита или подписки/, /Приложение из App Store выполняет расчёты на устройстве/, /100% офлайн|без задержек|мгновенные локальные расчёты/]
  ]) {
    const html = readFileSync(new URL('../' + prefix + 'how-to-use-ofc-solver/index.html', import.meta.url), 'utf8');
    const iphone = html.match(/<tr>\s*<td><strong>iPhone \/ iPad<\/strong>[\s\S]*?<\/tr>/)[0];
    assert.match(iphone, /href="https:\/\/apps\.apple\.com\/app\/id6757732173"/);
    assert.match(iphone, /Safari/);
    assert.match(iphone, quota, prefix);
    assert.match(iphone, device, prefix);
    assert.doesNotMatch(html, promise, prefix);
  }
});
