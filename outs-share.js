const OFC_OUTS_STREETS = ['12|10', '9|15', '6|20', '3|25'];
const OFC_OUTS_PARAMS = ['s', 'deck', 'outs', 'dead'];

function ofcOutsValues(s, deck, outs, dead) {
  if (!/^[1-4]$/.test(s) || !/^(52|54)$/.test(deck)) return null;
  if (![outs, dead].every(n => /^(?:[0-9]|1[0-9]|20)$/.test(n))) return null;
  const street = OFC_OUTS_STREETS[Number(s) - 1];
  const [draws, seen] = street.split('|').map(Number);
  const unseen = Number(deck) - seen - Number(dead);
  return unseen >= draws && Number(outs) <= unseen ? { s, deck, outs, dead, street } : null;
}

function ofcOutsRead(search) {
  const params = new URLSearchParams(search);
  const values = OFC_OUTS_PARAMS.map(key => params.getAll(key));
  return values.every(entries => entries.length === 1) ? ofcOutsValues(...values.map(entries => entries[0])) : null;
}

function ofcOutsIncoming(search) {
  const values = ofcOutsRead(search);
  const params = new URLSearchParams(search);
  return { values, invalid: !values && OFC_OUTS_PARAMS.some(key => params.has(key)) };
}

function ofcOutsUrl(base, { s, deck, outs, dead }) {
  const url = new URL(base);
  url.search = new URLSearchParams({ s, deck, outs, dead });
  url.hash = 'outs-calc';
  return url.href;
}

if (typeof document !== 'undefined') (() => {
  const root = document.getElementById('outs-calc');
  if (!root) return;
  const byId = id => root.querySelector('#oc-' + id);
  if (byId('live')?.hidden !== false) return;
  const [street, deck, outs, extra] = ['street', 'deck', 'outs', 'extra'].map(byId);
  const [button, status, fallback] = ['copy', 'copy-status', 'copy-fallback'].map(byId);
  const state = () => {
    if (!outs.value.trim() || !extra.value.trim()) return null;
    return ofcOutsValues(String(OFC_OUTS_STREETS.indexOf(street.value) + 1), deck.value,
      String(Number(outs.value)), String(Number(extra.value)));
  };
  const { values: incoming, invalid } = ofcOutsIncoming(location.search);
  const warning = byId('invalid-share');
  if (warning) warning.hidden = !invalid;
  const languageLinks = [...document.querySelectorAll('.lang-toggle a.lang-btn')].map(link => ({
    link, href: link.getAttribute('href')
  }));
  let shareState = Boolean(incoming);
  if (incoming) {
    [street.value, deck.value, outs.value, extra.value] = [incoming.street, incoming.deck, incoming.outs, incoming.dead];
    street.dispatchEvent(new Event('change'));
  }
  let attempt = 0;
  function refreshLinks() {
    const current = state();
    for (const { link, href } of languageLinks) {
      const shouldCarry = shareState || location.hash === '#outs-calc';
      link.setAttribute('href', shouldCarry && current ? ofcOutsUrl(new URL(href, location.href), current) : href);
    }
  }
  function refresh() {
    attempt++;
    status.textContent = '';
    fallback.hidden = true;
    fallback.value = '';
    button.disabled = !state();
    refreshLinks();
  }
  window.addEventListener('hashchange', refreshLinks);
  [street, deck, outs, extra].forEach((input, i) => input.addEventListener(i < 2 ? 'change' : 'input', () => {
    shareState = true;
    if (warning) warning.hidden = true;
    refresh();
  }));
  button.addEventListener('click', async () => {
    const current = state();
    if (!current) return;
    refresh();
    const nonce = attempt;
    const url = ofcOutsUrl(location.href, current);
    try {
      await navigator.clipboard.writeText(url);
      if (nonce === attempt) status.textContent = button.dataset.copied;
    } catch {
      if (nonce !== attempt) return;
      fallback.value = url;
      fallback.hidden = false;
      status.textContent = fallback.getAttribute('aria-label');
      if (document.activeElement === button) {
        fallback.focus();
        fallback.select();
      }
    }
  });
  button.hidden = false;
  button.style.removeProperty("display");

  refresh();
})();
