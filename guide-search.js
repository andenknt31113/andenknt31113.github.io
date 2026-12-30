function ofcGuideSearchKey(text) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[‐‑–—−]/g, '-')
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}
