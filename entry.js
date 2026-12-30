// Use the path for Cloudflare Web Analytics. The app accepts only these fixed
// buckets for checkout. Never copy a referrer URL or arbitrary campaign text.
(() => {
  'use strict';

  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const lang = document.documentElement.lang;
  if (!['ja', 'en', 'ru'].includes(lang)) return;
  const sources = {
    google: [
      'google.com', 'google.co.jp', 'google.co.uk', 'google.ca', 'google.com.au',
      'google.com.ua', 'google.ru', 'google.de', 'google.fr', 'google.dk',
      'google.cz', 'google.nl', 'google.se', 'google.es', 'google.com.sg',
      'google.com.hk', 'google.com.tw'
    ],
    search: ['bing.com', 'duckduckgo.com', 'yahoo.co.jp', 'yahoo.com', 'yandex.ru', 'yandex.com'],
    note: ['note.com'],
    reddit: ['reddit.com'],
    twoplustwo: ['twoplustwo.com'],
    gipsyteam: ['gipsyteam.ru', 'gipsyteam.com'],
    telegram: ['t.me', 'telegram.org'],
    social: ['t.co', 'x.com', 'facebook.com', 'instagram.com', 'youtube.com'],
    internal: ['ofcoptimizer.com']
  };

  function sourceBucket() {
    const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (Object.hasOwn(sources, tag)) return tag;
    if (!document.referrer) return 'unknown';
    try {
      const host = new URL(document.referrer).hostname;
      for (const [source, domains] of Object.entries(sources)) {
        if (domains.some((domain) => host === domain || host.endsWith('.' + domain))) return source;
      }
      return 'other';
    } catch {
      return 'unknown';
    }
  }

  function placement(link, params) {
    if (params.get('open') === 'pro') return 'pro';
    if (link.closest('#quiz')) return 'quiz';
    if (link.closest('#pricing')) return 'free';
    if (link.closest('header')) return 'header';
    if (link.closest('footer')) return 'footer';
    const mode = params.get('mode');
    if (mode === 'daily' || mode === 'score') return mode;
    if (mode === 'flat') return 'solver';
    return link.closest('.article-body') ? 'guide' : 'web';
  }

  const source = sourceBucket();
  function labelLinks(root) {
    for (const link of root.querySelectorAll('a[href^="https://app.ofcoptimizer.com/"]')) {
      const url = new URL(link.href);
      if (url.origin !== 'https://app.ofcoptimizer.com' || url.pathname !== '/') continue;
      url.pathname = '/via-' + lang + '-' + source + '-' + placement(link, url.searchParams);
      link.href = url.href;
    }
  }

  labelLinks(document);
  // The quiz replaces its result links every time an answer is selected.
  const quiz = document.getElementById('quiz-root');
  if (quiz) new MutationObserver(() => labelLinks(quiz)).observe(quiz, { childList: true });
  // Scoring examples mount a link late and update its href on table changes.
  // labelLinks ignores already-labeled paths, so our own href write settles.
  const scoreLab = document.getElementById('score-lab');
  if (scoreLab) new MutationObserver(() => labelLinks(scoreLab)).observe(scoreLab, {
    childList: true,
    subtree: true,
    attributeFilter: ['href']
  });
})();
