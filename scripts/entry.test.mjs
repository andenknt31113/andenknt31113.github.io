import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const script = new vm.Script(readFileSync(new URL('../entry.js', import.meta.url), 'utf8'));
const origin = 'https://app.ofcoptimizer.com';
function render({ lang = 'en', search = '', referrer = '', navigator = {}, section, href = origin + '/' } = {}) {
  const link = { href, closest: (selector) => selector === section };
  const quiz = { querySelectorAll: () => [link] };
  let redraw;
  script.runInNewContext({
    URL, URLSearchParams, navigator, location: { search },
    document: {
      documentElement: { lang }, referrer,
      getElementById: id => id === 'quiz-root' ? quiz : null,
      querySelectorAll: () => [link]
    },
    MutationObserver: class {
      constructor(callback) { redraw = callback; }
      observe() {}
    }
  });
  return { link, redraw };
}

test('only recognized referral buckets are forwarded, never raw query or referrer data', () => {
  const href = origin + '/?mode=flat&lang=en#solver';
  const referrer = 'https://www.google.co.jp/search?q=private';
  assert.equal(render({ href, referrer, search: '?utm_source=unknown-user' }).link.href,
    origin + '/via-en-google-solver?mode=flat&lang=en#solver');
  assert.equal(render({ search: '?utm_source=Reddit', referrer }).link.href, origin + '/via-en-reddit-web');
  for (const regionalGoogle of ['https://www.google.com.ua/', 'https://www.google.ru/', 'https://www.google.de/', 'https://www.google.dk/', 'https://www.google.cz/']) {
    assert.equal(render({ lang: 'ru', referrer: regionalGoogle }).link.href, origin + '/via-ru-google-web');
  }
  assert.equal(render({ referrer: 'https://google.com.invalid/' }).link.href, origin + '/via-en-other-web');
  assert.equal(render({ referrer: 'broken' }).link.href, origin + '/via-en-unknown-web');
});

test('distinguishes Pro, practice, scoring, guides and quiz links on rerender', () => {
  const pro = render({ lang: 'ru', section: '#pricing', href: origin + '/?open=pro&lang=ru',
    referrer: 'https://forum.gipsyteam.ru/' });
  assert.equal(pro.link.href, origin + '/via-ru-gipsyteam-pro?open=pro&lang=ru');
  for (const mode of ['daily', 'score']) {
    const href = origin + '/?mode=' + mode;
    assert.equal(render({ lang: 'ja', href }).link.href, origin + '/via-ja-unknown-' + mode + '?mode=' + mode);
  }
  assert.equal(render({ section: '.article-body' }).link.href, origin + '/via-en-unknown-guide');
  const { link, redraw } = render({ section: '#quiz', referrer: 'https://note.com/' });
  link.href = origin + '/?lang=en';
  redraw();
  redraw();
  assert.equal(link.href, origin + '/via-en-note-quiz?lang=en');
});

test('does not modify other sites, non-root paths, or visits with privacy signals', () => {
  for (const href of ['https://apps.apple.com/app/id6757732173', origin + '/help', origin + '.invalid/']) {
    assert.equal(render({ href }).link.href, href);
  }
  for (const navigator of [{ globalPrivacyControl: true }, { doNotTrack: '1' }]) {
    assert.equal(render({ navigator }).link.href, origin + '/');
  }
});

test('score-lab link initialization and seat changes retain only existing buckets, except on privacy opt-out', () => {
  for (const lang of ['ja', 'en', 'ru']) {
    for (const navigator of [{}, { doNotTrack: '1' }, { globalPrivacyControl: true }]) {
      const optedOut = navigator.doNotTrack === '1' || navigator.globalPrivacyControl;
      const scoreLinks = [];
      const root = { querySelectorAll: () => scoreLinks };
      const observers = [];
      let value;
      let writes = 0;
      const link = {
        get href() { return value; },
        set href(href) { writes++; value = href; },
        closest: () => false
      };
      script.runInNewContext({
        URL, URLSearchParams, navigator,
        location: { search: '?utm_source=google' },
        document: {
          documentElement: { lang },
          referrer: 'https://www.google.co.jp/search?q=private',
          getElementById: id => id === 'score-lab' ? root : null,
          querySelectorAll: () => []
        },
        MutationObserver: class {
          constructor(callback) { this.callback = callback; }
          observe(target, options) { observers.push({ target, options, callback: this.callback }); }
        }
      });
      assert.equal(observers.length, optedOut ? 0 : 1);
      if (!optedOut) {
        assert.equal(observers[0].target, root);
        assert.equal(observers[0].options.childList, true);
        assert.equal(observers[0].options.subtree, true);
        assert.deepEqual(Array.from(observers[0].options.attributeFilter), ['href']);
      }
      for (const seats of [2, 3, 2]) {
        value = origin + '/?mode=score&lang=' + lang + '&pl=' + seats;
        if (scoreLinks.length === 0) scoreLinks.push(link);
        const before = writes;
        for (const observer of observers) observer.callback();
        const path = optedOut ? '/' : '/via-' + lang + '-google-score';
        assert.equal(value, origin + path + '?mode=score&lang=' + lang + '&pl=' + seats);
        assert.equal(writes, before + (optedOut ? 0 : 1));
        // A mutation from our own href write must not generate another write.
        for (const observer of observers) observer.callback();
        assert.equal(writes, before + (optedOut ? 0 : 1));
      }
    }
  }
});
