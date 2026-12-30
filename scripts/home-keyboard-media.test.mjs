import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('every public page has a localized first keyboard stop and a focusable main target', () => {
  const locations = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)];
  assert.ok(locations.length >= 69);
  const labels = { ja: '本文へ移動', en: 'Skip to main content', ru: 'Перейти к основному содержанию' };
  for (const [, url] of locations) {
    const pathname = new URL(url).pathname;
    const lang = pathname.split('/')[1];
    const html = read(pathname.slice(1) + 'index.html');
    const link = `<a class="skip-link" href="#main-content">${labels[lang] ?? labels.ja}</a>`;
    const body = html.split('<body>')[1];
    assert.ok(body.trimStart().startsWith(link), pathname);
    assert.equal([...body.matchAll(/\bid="main-content"/g)].length, 1, pathname);
    assert.match(body, /<main id="main-content" tabindex="-1"(\s|>)/, pathname);
  }
});

test('home secondary screenshot comes only from the desktop picture source', () => {
  for (const [path, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(path + 'index.html');
    const picture = html.match(/<picture class="hero-secondary-picture">([\s\S]*?)<\/picture>/)?.[1];
    assert.ok(picture, lang);
    assert.ok(picture.includes(`<source media="(min-width: 960px)" srcset="${path ? '../' : ''}assets/02-flat-solver-pro-${lang}.webp?`), lang);
    const fallback = picture.match(/<img\s+class="hero-shot-secondary"[\s\S]*?\/>/)?.[0];
    assert.ok(fallback, lang);
    assert.doesNotMatch(fallback, /\s(?:src|srcset|data-shot)=/, lang);
    assert.match(html, /class="hero-shot"\s+data-shot="01-game-review"\s+src=|class="hero-shot"\s+src=/, lang);
  }
  assert.match(read('app.js'), /if \(img\.tagName === 'SOURCE'\) img\.srcset = url;/);
  assert.match(read('app.js'), /openLightbox\(img\.currentSrc \|\| img\.src,/);
  assert.match(read('ru/index.html'), /lightboxImg\.src = img\.currentSrc \|\| img\.src;/);
});

test('all home screenshot dialogs lock and restore their background before returning focus', async () => {
  const { runInNewContext } = await import('node:vm');
  for (const file of ['app.js', 'ru/index.html']) {
    const prefix = file === 'app.js' ? 'lightbox' : 'last';
    const source = read(file);
    const lock = source.match(/const background = [^;]+;[\s\S]+?(?=(?:  function ensureLightboxCloseBtn|        const open =))/)?.[0];
    assert.ok(lock, file);
    const background = [{ inert: false }, { inert: true }, { inert: false }];
    runInNewContext(lock + '\nfor (const node of background) node.inert = true;\nrestoreBackground();', {
      document: { querySelectorAll: () => background }
    });
    assert.deepEqual(background.map(node => node.inert), [false, true, false]);
    assert.match(source, /for \(const node of background\) node\.inert = true;/);
    assert.match(source, new RegExp(prefix === 'lightbox'
      ? 'function closeLightbox[\\s\\S]+?restoreBackground\\(\\);[\\s\\S]+?trigger\\.focus'
      : 'const close = [\\s\\S]+?restoreBackground\\(\\);[\\s\\S]+?trigger\\.focus'));
  }
});
