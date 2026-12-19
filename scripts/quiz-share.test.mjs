import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const helpers = vm.runInNewContext(
  read('quiz-link.js') + '\n({ start: ofcQuizStart, url: ofcQuizPageUrl })',
  { URL, URLSearchParams }
);
const hands = [
  ['queens', '9s,Qd,Jh', 'fantasyland-strategy'],
  ['joker-nine', '4d,3h,2s', 'joker-on-top'],
  ['joker-queen', 'Qc,6d,2h', 'joker-on-top']
];

for (const lang of ['ja', 'en', 'ru']) {
  const prefix = lang === 'ja' ? '' : lang + '/';
  const script = lang === 'ru' ? 'ru-quiz.js' : 'app.js';
  const quizzes = vm.runInNewContext(read(script).match(/const QUIZZES = (\[[\s\S]*?\n  \]);/)[1]);
  const base = 'https://ofcoptimizer.com/' + prefix;
  test(lang + ' links open the correct hand without answers, even after reordering', () => {
    assert.equal(quizzes.length, hands.length);
    for (const [spot, draw, article] of hands) {
      const quiz = quizzes.find(q => q.draw.join(',') === draw);
      const url = new URL(helpers.url(quiz.id, lang));
      assert.equal(url.href, base + '?spot=' + spot + '#quiz');
      for (const order of [quizzes, [...quizzes].reverse()]) {
        assert.equal(order[helpers.start(order, url.search + '&answer=A&utm_source=note')].id, quiz.id);
      }
      const html = read(prefix + article + '/index.html');
      const links = [...html.matchAll(/href="([^"]+\?spot=[^"]+)"/g)];
      assert.ok(links.some(m => new URL(m[1], base + article + '/').href === url.href));
    }
  });
  test(lang + ' falls back to the first question for unknown or missing names', () => {
    for (const query of ['', '?spot=', '?spot=missing', '?spot=constructor', '?spot=https://example.com']) {
      assert.equal(helpers.start(quizzes, query), 0);
    }
    assert.equal(helpers.url('not-a-question', lang), base + '#quiz');
  });
}
