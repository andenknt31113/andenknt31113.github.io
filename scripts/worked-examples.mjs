// The solver numbers printed in the guides' worked-example tables, checked against (or rewritten from) worked-examples.json.
//   node scripts/worked-examples.mjs            list every cell that differs from the solved values
//   node scripts/worked-examples.mjs --write    rewrite those cells (prose around the tables is not touched)
// worked-examples.json holds the app's own answers: openings averaged over several random seeds, later streets as shown.
// After an engine or Fantasyland-value release, solve the same queries again and replace the file (docs in its "about").
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
export const PAGES = ['', 'en/', 'ru/'].flatMap(l => ['joker-opening-hands', 'mid-game-and-endgame', 'opening-strategy'].map(p => l + p + '/index.html'));
export const loadExamples = () => JSON.parse(readFileSync(new URL('scripts/worked-examples.json', ROOT), 'utf8')).examples;

const SUIT = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };
const ROW = { top: 0, mid: 1, bot: 2, В: 0, С: 1, Н: 2 };
const text = html => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const cards = s => [...s.matchAll(/JK\d?|(10|[2-9TJQKA])([♠♥♦♣shdc])/g)].map(m => m[1] ? m[1] + (SUIT[m[2]] ?? m[2]) : 'JK').sort().join(' ');

/** Same placement, same key: "Top[A♠JK] Mid[4♣] Bot[9♦JK]" and the solver's "As JK / 4c / 9d JK". */
export function moveKey(raw) {
  const s = raw.trim();
  if (s.includes(' / ')) return s.split(' / ').map(cards).join('|');
  if (s.includes('>')) return s.split(' ').map(x => x[0] === 'x' ? 'x' + x.slice(1) : x.replace(/>(\w)\w*/, (_, r) => '>' + 'tmb'.indexOf(r))).sort().join(' ');
  const box = [...s.matchAll(/(Top|Mid|Bot|[ВСН])\[([^\]]*)\]/g)];
  if (box.length) { const out = ['', '', '']; for (const [, r, c] of box) out[ROW[r.toLowerCase()] ?? ROW[r]] = cards(c); return out.join('|'); }
  const put = [...s.matchAll(/(\S[♠♥♦♣])→(Top|Mid|Bot|[ВСН])/g)].map(([, c, r]) => cards(c) + '>' + (ROW[r.toLowerCase()] ?? ROW[r]));
  const drop = s.match(/(?:捨|disc|сбр)[^♠♥♦♣]*?(\S[♠♥♦♣])/i);
  return put.length && drop ? [...put, 'x' + cards(drop[1])].sort().join(' ') : null;
}

/** Rows of one solved example, best first. Openings that only swap suits count once; equal shown values share a rank. */
function ranked(rows) {
  const seen = new Set(), out = [];
  for (const r of rows) {
    const id = r.move.replace(/([2-9TJQKA])[shdc]/g, '$1') + r.ev, twin = !r.move.includes('>') && seen.has(id);
    seen.add(id); out.push({ ...r, twin });
  }
  return out.map(r => ({ ...r, rank: 1 + out.filter(o => !o.twin && Number(o.ev.toFixed(2)) > Number(r.ev.toFixed(2))).length }));
}

const signed = (v, like) => { const s = Math.abs(v).toFixed(2); return (Number(v.toFixed(2)) < 0 ? (like.includes('−') || like === 'ru' ? '−' : '-') : '+') + s; };
const LINK = /\?mode=(?:quiz|flat)&amp;(s=\d&amp;[^"]*)"/;
const spotOf = query => {
  const q = new URLSearchParams(query.replaceAll('&amp;', '&'));
  return { spot: ['s', 'h', 't', 'm', 'b', 'd', 'x', 'ot', 'om', 'ob', 'j', 'fl'].filter(k => q.has(k)).map(k => k + '=' + q.get(k)).join('&'), stack: q.get('p') ?? 'inf' };
};
const percent = v => v.toFixed(1) + '%';

/** Every table cell of a page with the value it should show. */
export function checkPage(html, examples, lang) {
  const diffs = []; let cells = 0;
  // a table of hands, each row linking its own hand: the last cell is the lead of the best placement over the next one
  const checkGaps = table => table.replace(/<tr>[\s\S]*?<\/tr>/g, tr => {
    const link = tr.match(LINK); if (!link) return tr;
    const { spot, stack } = spotOf(link[1]), rows = examples[spot]?.[stack]?.rows;
    if (!rows) { diffs.push({ spot, stack, cell: text(tr), want: 'a solved hand' }); return tr; }
    const second = ranked(rows).find(r => r.rank === 2);
    return tr.replace(/\+\d+\.\d\d(?=&nbsp;pt)/, v => { cells++; const want = signed(rows[0].ev - second.ev, v); if (want !== v) diffs.push({ spot, stack, cell: v, want }); return want; });
  });
  const parts = html.split(/(?=<h2)/);
  const next = parts.map(part => {
    const link = part.match(LINK);
    if (!link) return part;
    const { spot } = spotOf(link[1]);
    if (!examples[spot]) return part;
    return part.replace(/<table[\s\S]*?<\/table>/g, table => {
      const head = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => text(m[1]));
      if (/差$|Gap$|Разрыв$/.test(head.at(-1))) return checkGaps(table);
      const col = { ev: head.findIndex(h => /EV/.test(h)), fl: head.findIndex(h => /^(FL|ФЛ)/.test(h)), foul: head.findIndex(h => /ファウル|Foul|Фол/i.test(h)) };
      return table.replace(/<tr>[\s\S]*?<\/tr>/g, tr => {
        const td = [...tr.matchAll(/<td[^>]*>[\s\S]*?<\/td>/g)].map(m => m[0]);
        if (!td.length) return tr;
        const plain = td.map(text), stack = /∞/.test(plain[0]) ? 'inf' : /50/.test(plain[0]) ? '50' : null, moveCell = plain.find(c => moveKey(c));
        const rows = stack && examples[spot][stack]?.rows; if (!rows || !moveCell) { diffs.push({ spot, cell: plain.join(' | '), want: 'a stack and a placement' }); return tr; }
        const hit = ranked(rows).find(r => moveKey(r.move) === moveKey(moveCell));
        if (!hit) { diffs.push({ spot, cell: moveCell, want: 'a solved placement' }); return tr; }
        const gap = hit.ev - rows[0].ev;
        const fix = td.map((cell, i) => {
          let c = cell;
          if (i === col.ev) c = c.replace(/[+−-]\d+\.\d\d/, v => signed(hit.ev, lang === 'ru' ? 'ru' : v));
          if (i === col.fl) c = c.replace(/\d+\.\d%/, percent(hit.fl)).replace(/(QQ|KK|AA|Trips) \d+\.\d%/g, (_, k) => k + ' ' + percent(hit[{ QQ: 'qq', KK: 'kk', AA: 'aa', Trips: 'tr' }[k]]));
          if (i === col.foul) c = c.replace(/\d+\.\d%/, percent(hit.foul));
          c = c.replace(/#\d+(\s?[（(])-\d+\.\d\d/, (_, a) => '#' + hit.rank + a + '-' + Math.abs(gap).toFixed(2)).replace(/\(#\d+\)/, '(#' + hit.rank + ')');
          if (/^#1(?!\d)/.test(plain[i]) && hit.rank !== 1) diffs.push({ spot, stack, cell: plain[i] + ' ' + moveCell, want: '#' + hit.rank });
          cells++;
          if (c !== cell) diffs.push({ spot, stack, move: moveCell, cell: plain[i], want: text(c) });
          return c;
        });
        let k = 0; return tr.replace(/<td[^>]*>[\s\S]*?<\/td>/g, () => fix[k++]);
      });
    });
  });
  return { html: next.join(''), diffs, cells };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const examples = loadExamples(); let n = 0;
  for (const page of PAGES) {
    const file = new URL(page, ROOT), before = readFileSync(file, 'utf8'), r = checkPage(before, examples, page.slice(0, 2));
    for (const d of r.diffs) console.log(page, d.stack ?? '', d.move ?? '', '|', d.cell, '→', d.want);
    n += r.diffs.length; console.log(page, r.cells, 'cells', r.diffs.length, 'differ');
    if (process.argv.includes('--write') && r.html !== before) writeFileSync(file, r.html);
  }
  if (n && !process.argv.includes('--write')) process.exitCode = 1;
}
