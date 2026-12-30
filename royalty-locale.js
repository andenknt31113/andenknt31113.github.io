// Locale links transfer only the selected calculator options, not the page query.
const OFC_ROYALTY_OPTION_KEYS = ['top', 'mid', 'bottom'];

function ofcRoyaltyLocaleState(search, allowed) {
  const params = new URLSearchParams(search);
  const values = OFC_ROYALTY_OPTION_KEYS.map(key => params.getAll(key));
  if (!values.every((entries, i) => entries.length === 1 && allowed[i].has(entries[0]))) return null;
  return values.map(entries => entries[0]);
}

function ofcRoyaltyLocaleUrl(base, values) {
  const url = new URL(base);
  url.search = new URLSearchParams(OFC_ROYALTY_OPTION_KEYS.map((key, i) => [key, values[i]]));
  url.hash = 'mini-royalty-calc';
  return url.href;
}

if (typeof document !== 'undefined') (() => {
  const root = document.querySelector('#mini-royalty-calc');
  if (root?.querySelector('#rc-live')?.hidden !== false) return;
  const controls = ['top', 'mid', 'bot'].map(id => root.querySelector('#rc-' + id));
  const allowed = controls.map(control => new Set(Array.from(control.options, option => option.value)));
  const links = [...document.querySelectorAll('.lang-toggle a.lang-btn:not([aria-current])')]
    .map(link => ({ link, base: new URL(link.getAttribute('href'), location.href) }));
  const atCalculator = () => location.hash === '#mini-royalty-calc';
  const incoming = atCalculator() ? ofcRoyaltyLocaleState(location.search, allowed) : null;
  let carryValues = Boolean(incoming);
  function refreshLinks() {
    const values = carryValues ? controls.map(control => control.value) : null;
    if (values && !values.every((value, i) => allowed[i].has(value))) return;
    for (const { link, base } of links) {
      if (values) {
        link.href = ofcRoyaltyLocaleUrl(base, values);
      } else if (atCalculator()) {
        const url = new URL(base);
        url.search = '';
        url.hash = 'mini-royalty-calc';
        link.href = url.href;
      } else {
        link.href = base.href;
      }
    }
  }
  if (incoming) {
    controls.forEach((control, i) => { control.value = incoming[i]; });
    controls[0].dispatchEvent(new Event('change'));
  }
  controls.forEach(control => control.addEventListener('change', () => {
    carryValues = true;
    refreshLinks();
  }));
  window.addEventListener('hashchange', refreshLinks);
  refreshLinks();
})();
