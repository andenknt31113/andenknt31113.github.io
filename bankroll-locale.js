// Carry table configuration alone between translations, never a monetary input.
const OFC_BANKROLL_TABLE_OPTIONS = [
  ['deck', 'deck', ['52', '54']],
  ['cap', 'cap', ['50', '100', '200', 'inf']],
  ['seats', 'players', ['2', '3']]
];

function ofcBankrollLocaleState(search) {
  const params = new URLSearchParams(search);
  const values = OFC_BANKROLL_TABLE_OPTIONS.map(([key]) => params.getAll(key));
  if (!values.every((entries, i) => entries.length === 1 && OFC_BANKROLL_TABLE_OPTIONS[i][2].includes(entries[0]))) return null;
  return values.map(entries => entries[0]);
}

function ofcBankrollLocaleUrl(base, values) {
  const url = new URL(base);
  url.search = new URLSearchParams(OFC_BANKROLL_TABLE_OPTIONS.map(([key], i) => [key, values[i]]));
  url.hash = 'bankroll-calc';
  return url.href;
}

if (typeof document !== 'undefined') (() => {
  const root = document.querySelector('#bankroll-calc');
  if (root?.querySelector('#bk-live')?.hidden !== false) return;
  const controls = OFC_BANKROLL_TABLE_OPTIONS.map(([, id]) => root.querySelector('#bk-' + id));
  const links = [...document.querySelectorAll('.lang-toggle a.lang-btn:not([aria-current])')]
    .map(link => ({ link, base: new URL(link.getAttribute('href'), location.href) }));
  const atCalculator = () => location.hash === '#bankroll-calc';
  const incoming = atCalculator() ? ofcBankrollLocaleState(location.search) : null;
  let carryValues = Boolean(incoming);

  function refreshLinks() {
    const values = carryValues ? controls.map(control => control.value) : null;
    if (values && !values.every((value, i) => OFC_BANKROLL_TABLE_OPTIONS[i][2].includes(value))) return;
    for (const { link, base } of links) {
      if (values) {
        link.href = ofcBankrollLocaleUrl(base, values);
      } else if (atCalculator()) {
        const target = new URL(base);
        target.search = '';
        target.hash = 'bankroll-calc';
        link.href = target.href;
      } else {
        link.href = base.href;
      }
    }
  }
  if (incoming) {
    controls.forEach((control, i) => { control.value = incoming[i]; });
    controls[0].dispatchEvent(new Event('change'));
  }
  function update() {
    carryValues = true;
    refreshLinks();
  }
  controls.forEach(control => control.addEventListener('change', update));
  root.querySelector('#bk-unit').addEventListener('input', update);
  window.addEventListener('hashchange', refreshLinks);
  refreshLinks();
})();
