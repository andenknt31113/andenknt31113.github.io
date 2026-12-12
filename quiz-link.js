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
