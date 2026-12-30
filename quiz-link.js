// Rebuild the published hand, independent of the current Pro drill catalogue.
// Only cards from the public examples belong here. Opening a link does not solve it.
function ofcQuizLink(base, quiz, lang) {
  const url = new URL(base);
  const { myBoard, oppBoard, draw, discards, streetNumber, position } = quiz;
  const params = new URLSearchParams({
    mode: 'flat', lang, s: String(streetNumber), pos: position, j: quiz.useJokers === false ? '0' : '1', pl: String(quiz.players ?? 2), p: quiz.stackParam ?? 'inf', fl: quiz.flRule ?? 'ultimate'
  });
  if (streetNumber === 0) params.set('h', draw.join(','));
  const rows = {
    t: myBoard.top, m: myBoard.mid, b: myBoard.bot,
    ot: oppBoard.top, om: oppBoard.mid, ob: oppBoard.bot, ...(streetNumber !== 0 ? { d: draw } : {}), x: discards
  };
  for (const [key, cards] of Object.entries(rows)) {
    params.set(key, cards.map(card => card === 'JK' ? 'JK2' : card).join(','));
  }
  if (quiz.oppBoard2) {
    params.set('ot2', quiz.oppBoard2.top.join(','));
    params.set('om2', quiz.oppBoard2.mid.join(','));
    params.set('ob2', quiz.oppBoard2.bot.join(','));
  }
  url.search = params.toString();
  return url.href;
}

// Public names stay stable when the order of questions changes.
const OFC_SPOTS = new Map([
  ['pro-d1-s3-08', 'queens'],
  ['pro-d3-s3-02', 'joker-nine'],
  ['pro-d3-s2-11', 'joker-queen'],
  ...['classic-queens', 'progressive-queens', 'three-way-final', 'opening-aaakk'].map(id => [id, id])
]);

function ofcQuizStart(quizzes, search) {
  const spot = new URLSearchParams(search).get('spot');
  return Math.max(0, quizzes.findIndex(q => OFC_SPOTS.get(q.id) === spot));
}

// Keep reload and the address bar on the chosen puzzle without storing the answer.
function ofcQuizRememberSpot(id) {
  const spot = OFC_SPOTS.get(id);
  if (!spot) return;
  const current = new URL(location.href);
  if (current.searchParams.get('spot') === spot) return;
  current.searchParams.set('spot', spot);
  history.replaceState(history.state, '', current);
}

function ofcQuizPageUrl(id, lang) {
  // Never pass along a visitor's query, answer, or referrer.
  const base = lang === 'en' || lang === 'ru' ? '/' + lang + '/' : '/';
  const link = new URL(base, 'https://ofcoptimizer.com');
  if (OFC_SPOTS.has(id)) link.searchParams.set('spot', OFC_SPOTS.get(id));
  link.hash = 'quiz';
  return link.href;
}

// The set includes both exact evaluations and fixed-seed search estimates.
function ofcQuizResultShareUrl(id, lang, correct, total, title) {
  const messages = {
    ja: () => `OFC Optimizer の実戦クイズで ${correct}/${total} 問正解（${title}）。あなたならどう置く？`,
    en: () => `I got ${correct}/${total} right in the OFC Optimizer Pineapple quiz (${title}). How would you play it?`,
    ru: () => `Мой результат в задачах OFC Optimizer: ${correct}/${total} (${title}). Как бы вы разложили карты?`
  };
  const text = messages[lang]();
  const url = ofcQuizPageUrl(id, lang);
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

function ofcQuizCopyControl(id, lang) {
  const labels = {
    ja: ['問題のリンクをコピー', 'コピーしました', 'このリンクをコピーしてください'],
    en: ['Copy puzzle link', 'Link copied', 'Copy this link manually'],
    ru: ['Ссылка на задачу', 'Ссылка скопирована', 'Скопируйте ссылку вручную']
  };
  const [label, copied, manual] = labels[lang];
  const url = ofcQuizPageUrl(id, lang);
  const group = document.createElement('div');
  group.className = 'calc-btn-group';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-ghost btn-sm';
  button.style.minHeight = '44px';
  button.textContent = label;
  button.setAttribute('aria-live', 'polite');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const field = document.createElement('input');
  field.type = 'text';
  field.readOnly = true;
  field.value = url;
  field.hidden = true;
  field.setAttribute('aria-label', manual);
  field.style.cssText = 'max-width:100%;min-width:0;font-size:16px;padding:8px';
  group.append(button, status, field);
  let reset;
  let copyAttempt = 0;
  button.addEventListener('click', async () => {
    const attempt = ++copyAttempt;
    field.hidden = true;
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(url);
      if (attempt !== copyAttempt || !button.isConnected) return;
      button.textContent = copied;
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = label; }, 2200);
    } catch {
      // Some embedded browsers disable clipboard access.
      if (attempt !== copyAttempt || !button.isConnected) return;
      status.textContent = manual;
      field.hidden = false;
      if (document.activeElement === button) {
        field.focus();
        field.select();
      }
    }
  });
  return group;
}

// The focused feedback can be below the fold after the choices are disabled.
function ofcQuizRevealResult(result) {
  result.focus({ preventScroll: true });
  const verdict = result.querySelector('.result-verdict');
  if (!verdict) return;
  const { top, bottom } = verdict.getBoundingClientRect();
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
  const clearTop = Math.max(0, headerBottom) + 12;
  const clearBottom = window.innerHeight - 12;
  if (top < clearTop || bottom > clearBottom) {
    window.scrollBy({ top: top - clearTop, behavior: 'instant' });
  }
}

// Keep language switching local to the same question without changing other sections.
function ofcQuizLanguageLinks(id) {
  const section = ['#features', '#data', '#pricing', '#faq'].includes(location.hash) ? location.hash : '';
  const spot = OFC_SPOTS.get(id);
  const selectedWithoutAnchor = !location.hash && spot &&
    new URLSearchParams(location.search).get('spot') === spot;
  for (const anchor of document.querySelectorAll('a.lang-btn[data-lang]')) {
    if (!anchor.dataset.home) anchor.dataset.home = anchor.getAttribute('href');
    anchor.setAttribute('href', (location.hash === '#quiz' || selectedWithoutAnchor)
      ? ofcQuizPageUrl(id, anchor.dataset.lang)
      : section
        ? new URL(section, new URL(anchor.dataset.home, location.href)).href
        : anchor.dataset.home);
  }
}
