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
      getElementById: () => quiz,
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
