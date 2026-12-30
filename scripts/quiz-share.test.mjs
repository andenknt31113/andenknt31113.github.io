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

const shareResult = vm.runInNewContext(
  read('quiz-link.js') + '\nofcQuizResultShareUrl',
  { URL, URLSearchParams }
);
for (const [lang, prefix, estimate, noExact] of [
  ['ja', '', '初手の期待値は探索による推定', /厳密/],
  ['en', 'en/', 'Opening-hand EV is a search estimate', /exact/i],
  ['ru', 'ru/', 'EV стартовой руки — оценка солвера', /точн/i]
]) {
  test(lang + ' quiz landing and share distinguish search estimates from exact results', () => {
    const html = read(prefix + 'index.html').match(/<section\b[^>]*id="quiz"[\s\S]*?<\/section>/)[0];
    assert.ok(html.includes(estimate));
    assert.doesNotMatch(html, noExact);
    for (const id of ['opening-aaakk', 'pro-d1-s3-08']) {
      const url = new URL(shareResult(id, lang, 1, 7, 'A & Б'));
      const text = url.searchParams.get('text');
      assert.equal(url.origin, 'https://x.com');
      assert.equal(url.pathname, '/intent/tweet');
      assert.match(text, /1\/7/);
      assert.ok(text.includes('A & Б'));
      assert.doesNotMatch(text, noExact);
      assert.equal(url.searchParams.get('url'), helpers.url(id, lang));
    }
  });
}

test('recording the selected quiz replaces only the active puzzle', () => {
  const source = readFileSync(new URL('../quiz-link.js', import.meta.url), 'utf8');
  for (const path of ['/', '/en/', '/ru/']) {
    let next;
    const state = { fixture: true };
    const history = {
      state,
      replaceState(value, title, url) {
        assert.equal(value, state);
        assert.equal(title, '');
        next = url.href;
      }
    };
    const location = new URL('https://example.test' + path + '?utm_source=note&spot=joker-nine#features');
    const setSpot = vm.runInNewContext(source + '\nofcQuizRememberSpot', { URL, URLSearchParams, history, location });
    setSpot('missing');
    assert.equal(next, undefined);
    setSpot('opening-aaakk');
    assert.equal(next, 'https://example.test' + path + '?utm_source=note&spot=opening-aaakk#features');
  }
});

test('language links retain a selected question on a fragmentless homepage without leaking query data', () => {
  const anchor = {
    dataset: { lang: 'ru' },
    href: '/ru/',
    getAttribute() { return this.href; },
    setAttribute(_, value) { this.href = value; }
  };
  const location = new URL('https://ofcoptimizer.com/en/?spot=opening-aaakk&utm_source=fixture&answer=A');
  const update = vm.runInNewContext(read('quiz-link.js') + '\nofcQuizLanguageLinks', {
    URL, URLSearchParams, location,
    document: { querySelectorAll: () => [anchor] }
  });
  update('opening-aaakk');
  assert.equal(anchor.href, 'https://ofcoptimizer.com/ru/?spot=opening-aaakk#quiz');
  location.hash = 'features';
  update('opening-aaakk');
  assert.equal(anchor.href, 'https://ofcoptimizer.com/ru/#features');
  location.hash = '';
  location.search = '?spot=unknown';
  update('pro-d1-s3-08');
  assert.equal(anchor.href, '/ru/');
  location.hash = '#quiz';
  update('pro-d1-s3-08');
  assert.equal(anchor.href, 'https://ofcoptimizer.com/ru/?spot=queens#quiz');
});

test('homepage language links preserve only known shared sections or a known puzzle', () => {
  for (const lang of ['ja', 'en', 'ru']) {
    const anchor = {
      dataset: { lang }, href: new URL('/' + (lang === 'ja' ? '' : lang + '/'), 'https://ofcoptimizer.com').href,
      getAttribute() { return this.href; },
      setAttribute(_, value) { this.href = value; }
    };
    const base = anchor.href;
    const location = new URL('https://ofcoptimizer.com/ru/?spot=opening-aaakk&utm_source=fixture#pricing');
    const update = vm.runInNewContext(read('quiz-link.js') + '\nofcQuizLanguageLinks', {
      URL, URLSearchParams, location, document: { querySelectorAll: () => [anchor] }
    });
    for (const hash of ['#pricing', '#features', '#data', '#faq']) {
      location.hash = hash;
      update('opening-aaakk');
      assert.equal(anchor.href, base + hash);
    }
    location.hash = '#unrelated';
    update('opening-aaakk');
    assert.equal(anchor.href, base);
    location.hash = '#quiz';
    update('opening-aaakk');
    assert.equal(anchor.href, base + '?spot=opening-aaakk#quiz');
  }
});
