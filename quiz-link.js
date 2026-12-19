// Rebuild the published hand, independent of the current Pro drill catalogue.
// Only cards from the public examples belong here. Opening a link does not solve it.
function ofcQuizLink(base, quiz, lang) {
  const url = new URL(base);
  const { myBoard, oppBoard, draw, discards, streetNumber, position } = quiz;
  const params = new URLSearchParams({
    mode: 'flat', lang, s: String(streetNumber), pos: position, j: '1', pl: '2', p: 'inf', fl: 'ultimate'
  });
  const rows = {
    t: myBoard.top, m: myBoard.mid, b: myBoard.bot,
    ot: oppBoard.top, om: oppBoard.mid, ob: oppBoard.bot, d: draw, x: discards
  };
  for (const [key, cards] of Object.entries(rows)) {
    params.set(key, cards.map(card => card === 'JK' ? 'JK2' : card).join(','));
  }
  url.search = params.toString();
  return url.href;
}

// Public names stay stable when the order of questions changes.
const OFC_SPOTS = new Map([
  ['pro-d1-s3-08', 'queens'],
  ['pro-d3-s3-02', 'joker-nine'],
  ['pro-d3-s2-11', 'joker-queen']
]);

function ofcQuizStart(quizzes, search) {
  const spot = new URLSearchParams(search).get('spot');
  return Math.max(0, quizzes.findIndex(q => OFC_SPOTS.get(q.id) === spot));
}

function ofcQuizPageUrl(id, lang) {
  // Never pass along a visitor's query, answer, or referrer.
  const base = lang === 'en' || lang === 'ru' ? '/' + lang + '/' : '/';
  const link = new URL(base, 'https://ofcoptimizer.com');
  if (OFC_SPOTS.has(id)) link.searchParams.set('spot', OFC_SPOTS.get(id));
  link.hash = 'quiz';
  return link.href;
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
  group.append(button);
  let reset;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = copied;
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = label; }, 2200);
    } catch {
      // Some embedded browsers disable clipboard access.
      if (!button.isConnected) return;
      const field = document.createElement('input');
      field.type = 'text';
      field.readOnly = true;
      field.value = url;
      field.setAttribute('aria-label', manual);
      field.style.cssText = 'max-width:100%;min-width:0;font-size:16px;padding:8px';
      group.replaceChildren(manual, field);
      field.focus();
      field.select();
    }
  });
  return group;
}

// Keep language switching local to the same question without changing other sections.
function ofcQuizLanguageLinks(id) {
  for (const anchor of document.querySelectorAll('a.lang-btn[data-lang]')) {
    if (!anchor.dataset.home) anchor.dataset.home = anchor.getAttribute('href');
    anchor.setAttribute('href', location.hash === '#quiz'
      ? ofcQuizPageUrl(id, anchor.dataset.lang)
      : anchor.dataset.home);
  }
}
