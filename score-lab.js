function ofcScoreLabState(search) {
  if (ofcScoreLabHasInvalidParams(search)) return { players: 2, variants: [0, 0, 0] };
  const q = new URLSearchParams(search);
  return {
    players: q.get('seats') === '3' ? 3 : 2,
    variants: ['a', 'b', 'c'].map(key => q.get(key) === '1' ? 1 : 0)
  };
}

function ofcScoreLabHasInvalidParams(search) {
  const q = new URLSearchParams(search);
  return Object.entries({ seats: ['2', '3'], a: ['0', '1'], b: ['0', '1'], c: ['0', '1'] })
    .some(([key, allowed]) => {
      const values = q.getAll(key);
      return values.length > 1 || (values.length === 1 && !allowed.includes(values[0]));
    });
}

function ofcScoreLabUrl(base, { players, variants }) {
  const url = new URL(base);
  url.search = new URLSearchParams({ seats: String(players), a: variants[0], b: variants[1], ...(players === 3 ? { c: variants[2] } : {}) }).toString();
  url.hash = 'score-lab';
  return url.href;
}

function ofcScoreLabResult({ players, variants }, data) {
  const net = Array(players).fill(0);
  const pairs = (players === 3 ? [[0, 1, 'AB'], [0, 2, 'AC'], [1, 2, 'BC']] : [[0, 1, 'AB']])
    .map(([a, b, key]) => {
      const score = data.pairs[key]['' + variants[a] + variants[b]];
      net[a] += score.total;
      net[b] -= score.total;
      return { key, ...score };
    });
  return { net, pairs };
}

if (typeof document !== 'undefined') (() => {
  'use strict';
  const root = document.querySelector('#score-lab');
  if (!root || typeof OFC_SCORE_LAB === 'undefined') return;
  const lang = root.dataset.lang;
  const copy = {
    ja: {
      players: '卓の人数', seats: ['2人', '3人'], valid: '有効な盤面', foul: 'ファウル', top: '上段', middle: '中段', bottom: '下段',
      seat: 'プレイヤー', table: 'プレイヤー間の清算（左側から見た点数）', pair: '対戦', rows: '行の点数', scoop: 'スクープ加点', royalties: 'ロイヤリティ差', total: '清算', nets: '収支', point: '点',
      invalid: 'リンクの設定を読み込めなかったため、既定の2人卓の例を表示しています。下から設定を選び直せます。',
      jump: '清算結果へ', back: '人数と盤面の設定へ戻る', copy: 'この例のリンクをコピー', copied: 'コピーしました', manual: 'このリンクを手動でコピーしてください', app: '自分の手をアプリで計算 ↗'
    },
    en: {
      players: 'Players', seats: ['2 players', '3 players'], valid: 'Valid board', foul: 'Foul', top: 'Top', middle: 'Middle', bottom: 'Bottom',
      seat: 'Player', table: 'Pairwise settlement (from the left player’s perspective)', pair: 'Pair', rows: 'Row points', scoop: 'Scoop bonus', royalties: 'Royalty difference', total: 'Settlement', nets: 'Net points', point: 'pts',
      invalid: 'This link contains invalid settings. The default two-player example is shown. You can change the settings below.',
      jump: 'Jump to settlement', back: 'Back to table settings', copy: 'Copy this example link', copied: 'Link copied', manual: 'Copy this link manually', app: 'Score your own hand in the app ↗'
    },
    ru: {
      players: 'Игроки за столом', seats: ['2 игрока', '3 игрока'], valid: 'Доска без фола', foul: 'Фол', top: 'Верх', middle: 'Середина', bottom: 'Низ',
      seat: 'Игрок', table: 'Расчёт по парам (очки первого игрока в паре)', pair: 'Пара', rows: 'Очки за линии', scoop: 'Бонус за скуп', royalties: 'Разница роялти', total: 'Расчёт', nets: 'Итог', point: 'очк.',
      invalid: 'В ссылке неверные настройки. Показан стандартный пример для двух игроков. Настройки можно изменить ниже.',
      jump: 'Перейти к итогам расчёта', back: 'Вернуться к настройкам стола', copy: 'Скопировать ссылку на пример', copied: 'Ссылка скопирована', manual: 'Скопируйте ссылку вручную', app: 'Посчитать свою раздачу в приложении ↗'
    }
  }[lang];
  const state = ofcScoreLabState(location.search);
  const languageLinks = [...document.querySelectorAll('.lang-toggle a.lang-btn')].map(link => ({
    link, base: new URL(link.getAttribute('href'), location.href).href
  }));
  const incoming = new URLSearchParams(location.search);
  const hasSharedExample = location.hash === '#score-lab' || incoming.has('seats');
  function updateLanguageLinks() {
    for (const { link, base } of languageLinks) link.href = ofcScoreLabUrl(base, state);
  }
  const body = root.querySelector('.score-lab-body');
  const create = (tag, value, attrs = {}) => {
    const el = document.createElement(tag);
    if (value !== undefined) el.textContent = value;
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    return el;
  };
  const signed = n => n === 0 ? '0' : n > 0 ? '+' + n : '−' + (-n);
  const seatName = i => 'ABC'[i];
  const suit = { c: '♣', d: '♦', h: '♥', s: '♠' };
  const formatCard = value => value[0] + suit[value[1]];
  const select = (name, labelText, choices, value, onChange) => {
    const label = create('label', labelText, { for: name });
    const input = create('select', undefined, { id: name });
    choices.forEach(([key, text]) => input.append(create('option', text, { value: key })));
    input.value = String(value);
    input.addEventListener('change', () => onChange(Number(input.value)));
    label.append(input);
    return label;
  };
  const playersControl = select('score-lab-players', copy.players, [[2, copy.seats[0]], [3, copy.seats[1]]], state.players, n => {
    state.players = n;
    warning.hidden = true;
    updateLanguageLinks();
    render();
  });
  const grid = create('div', undefined, { class: 'score-lab-boards' });
  const seats = [];
  for (let i = 0; i < 3; i++) {
    const field = create('fieldset');
    field.append(create('legend', copy.seat + ' ' + seatName(i)));
    const controls = select('score-lab-seat-' + seatName(i), copy.seat + ' ' + seatName(i), [[0, copy.valid], [1, copy.foul]], state.variants[i], n => {
      state.variants[i] = n;
      warning.hidden = true;
      updateLanguageLinks();
      render();
    });
    const board = create('dl');
    field.append(controls, board);
    grid.append(field);
    seats.push({ field, board });
  }

  const wrap = create('div', undefined, { class: 'data-table-wrap' });
  const table = create('table', undefined, { class: 'data-table' });
  table.append(create('caption', copy.table));
  const head = table.createTHead().insertRow();
  for (const title of [copy.pair, copy.rows, copy.scoop, copy.royalties, copy.total]) {
    head.append(create('th', title, { scope: 'col' }));
  }
  const rows = table.createTBody();
  wrap.append(table);
  const summary = create('div', undefined, { id: 'score-lab-settlement', tabindex: '-1', class: 'score-lab-jump-target' });
  const net = create('p', undefined, { role: 'status' });
  summary.append(net);
  const warning = create('p', copy.invalid, { id: 'score-lab-invalid', role: 'status' });
  warning.hidden = !ofcScoreLabHasInvalidParams(location.search);
  const setup = create('div', undefined, { class: 'score-lab-setup' });
  const jump = create('a', copy.jump + ' ↓', { href: '#score-lab-settlement', class: 'btn btn-ghost btn-sm' });
  jump.addEventListener('click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    summary.focus();
  });
  setup.append(playersControl, jump);
  const copyButton = create('button', copy.copy, { class: 'btn btn-ghost btn-sm', type: 'button' });
  const copyStatus = create('p', undefined, { role: 'status' });
  const fallback = create('input', undefined, { type: 'url', readonly: '', 'aria-label': copy.manual });
  const app = create('a', copy.app, { class: 'btn btn-gold btn-sm', target: '_blank', rel: 'noopener' });
  const actions = create('div', undefined, { class: 'calc-btn-group' });
  actions.append(copyButton, app);
  const back = create('a', copy.back + ' ↑', { href: '#score-lab-players', class: 'btn btn-ghost btn-sm' });
  back.addEventListener('click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    playersControl.querySelector('select').focus();
  });
  body.append(warning, setup, grid, summary, wrap, back, actions, copyStatus, fallback);
  let copyAttempt = 0;
  copyButton.addEventListener('click', async () => {
    const attempt = ++copyAttempt;
    const url = ofcScoreLabUrl(location.origin + location.pathname, state);
    copyStatus.textContent = '';
    fallback.hidden = true;
    try {
      await navigator.clipboard.writeText(url);
      if (attempt === copyAttempt) copyStatus.textContent = copy.copied;
    } catch {
      if (attempt !== copyAttempt) return;
      fallback.value = url;
      fallback.hidden = false;
      copyStatus.textContent = copy.manual;
      // Do not interrupt keyboard navigation while clipboard access is pending.
      if (document.activeElement === copyButton) {
        fallback.focus();
        fallback.select();
      }
    }
  });

  function render() {
    copyAttempt++;
    fallback.hidden = true;
    copyStatus.textContent = '';
    seats.forEach(({ field, board }, i) => {
      field.hidden = i >= state.players;
      board.replaceChildren();
      if (field.hidden) return;
      OFC_SCORE_LAB.seats[i][state.variants[i]].forEach((cards, j) => {
        board.append(create('dt', [copy.top, copy.middle, copy.bottom][j]), create('dd', cards.map(formatCard).join(' ')));
      });
    });
    const result = ofcScoreLabResult(state, OFC_SCORE_LAB);
    net.textContent = copy.nets + ': ' + result.net.map((value, i) => seatName(i) + ' ' + signed(value)).join(' · ') + ' ' + copy.point;
    rows.replaceChildren();
    for (const score of result.pairs) {
      const row = rows.insertRow();
      row.append(create('th', [...score.key].join('–'), { scope: 'row' }));
      for (const value of [score.rows, score.scoop, score.leftRoyalty - score.rightRoyalty, score.total]) {
        row.insertCell().textContent = signed(value);
      }
    }
    app.href = 'https://app.ofcoptimizer.com/?mode=score&lang=' + lang + '&pl=' + state.players;
  }
  render();
  if (hasSharedExample) updateLanguageLinks();
  body.hidden = false;
  const unavailable = root.querySelector('#score-lab-unavailable');
  if (unavailable) unavailable.hidden = true;
})();
