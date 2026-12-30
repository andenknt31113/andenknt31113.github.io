// Width is content-dependent. Keep non-scrolling tables out of the tab order.
(() => {
  const wrappers = document.querySelectorAll('[data-odds-scroll]');
  const sync = wrapper => {
    if (wrapper.scrollWidth > wrapper.clientWidth) wrapper.tabIndex = 0;
    else wrapper.removeAttribute('tabindex');
  };
  if (typeof ResizeObserver === 'undefined') return;
  const owners = new Map();
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) sync(owners.get(target));
  });
  for (const wrapper of wrappers) {
    owners.set(wrapper, wrapper);
    observer.observe(wrapper);
    const table = wrapper.querySelector('table');
    if (table) {
      owners.set(table, wrapper);
      observer.observe(table);
    }
    sync(wrapper);
  }
})();
