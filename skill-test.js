// 8-Spot Interactive OFC Skill Test — App-Like Card Placement, Exact WASM Legal-Move Lookup,
// Total EV / Total ΔEV S–D Ranking & 1200x630 PNG Score Card Generator.

// Built from the app so a shared result always opens the same challenge, in the right language.
const OFC_SKILL_GRADE_THRESHOLDS = OFC_SKILL_SHARE.SKILL_TEST_GRADE_THRESHOLDS;
const OFC_SKILL_ROW_CAPS = { top: 3, middle: 5, bottom: 5 };
const OFC_SKILL_ROWS = ['top', 'middle', 'bottom'];

const OFC_SKILL_UI = {
  ja: {
    invite: '友達に共有する',
    deck52: '52枚・ジョーカーなし',
    deck54: '54枚・ジョーカー2枚',
    stack200: '200pt スタック',
    stackInf: 'スタック無制限',
    streetTag: (s) => `ストリート${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `第${i}問 / 全${n}問`,
    progress: '回答済みの問題',
    runningEv: (loss) => `累計 ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: '相手の公開盤面',
    oppBoard1: '相手 1 の盤面',
    oppBoard2: '相手 2 の盤面',
    yourBoard: 'あなたの盤面',
    boardLocked: '確定済みの盤面',
    hintSelect: (card) => `${card} → 置く段をタップ`,
    hintReady: '配置を確認して確定',
    hintPickCard: '下の引き札を選んで配置しよう',
    rowTop: 'トップ',
    rowMid: 'ミドル',
    rowBot: 'ボトム',
    drawLabel: (left) => (left > 0 ? `引き札（あと${left}枚）` : '配置済み'),
    drawDone: '置いたカードをタップで戻せます',
    discardTitle: '捨て札',
    discardEmpty: '自動',
    knownDiscards: '既知の捨て札',
    confirmBtn: 'この配置で確定',
    resetBtn: 'リセット',
    viewUser: 'あなたの配置',
    viewBest: '#1 AI 最善手',
    verdictBest: (rank, total) => `✓ ソルバー #${rank} 最善手！（全 ${total} 合法手 · ΔEV 0.00 pt）`,
    verdictClose: (rank, total, loss) => `惜しい！ #${rank} / ${total} 合法手（ΔEV −${loss.toFixed(2)} pt）`,
    verdictMiss: (rank, total, loss) => `改善ポイント：#${rank} / ${total} 合法手（ΔEV −${loss.toFixed(2)} pt）`,
    yourEvChip: (v) => `あなたの EV ${v}`,
    bestEvChip: (v) => `最善 EV ${v}`,
    topMovesHeading: 'ソルバー上位手との比較',
    yoursTag: 'あなた',
    bestTag: '#1 最善',
    nextBtn: '次の問題へ →',
    finishBtn: 'トータル EV 結果＆スコアカードを見る →',
    totalEvPill: (u, opt) => `合計 EV ${u} / 最適 ${opt}`,
    totalLossPill: (loss) => `トータル ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: '8 問トータル EV 内訳',
    leakHeading: (pillar, loss) => `振り返り · ${pillar}（ΔEV −${loss.toFixed(2)} pt）`,
    cleanHeading: 'リークなし：全 8 問でソルバー #1 最善手',
    cleanBody: '全 8 問のトータル ΔEV ロス 0.00 pt！ 次は毎日更新の「今日の 1 問」や、自分の実戦ハンド解析に挑戦してみよう。',
    fixSolverBtn: 'この局面をソルバーで開く ↗',
    dailySolverBtn: '今日の 1 問（毎日無料）に挑戦 ↗',
    guideBtn: '対応する攻略ガイドを読む →',
    downloadPng: 'スコアカードを PNG 保存',
    challenge: '挑戦リンクをコピー',
    challengeCopied: '同じ8問に挑戦できるリンクをコピーしました',
    howScored: 'EVランクの決まり方',
    shareX: 'Xでシェア',
    copyResult: '結果テキストをコピー',
    copied: '結果テキストをコピーしました',
    copyManual: '下のテキストを手動でコピーしてください',
    retryBtn: '最初からやり直す',
    reviewHeading: '全 8 問の配置振り返り',
    openInSolver: 'ソルバーで開く ↗',
    pickPrefix: 'あなたの配置：',
    bestPrefix: '最善手：',
    discShort: '捨',
    disclaimer: 'このランクは全8問の期待値差で判定します。全801通りの配置を事前に計算しています。',
    appBoxTitle: '自分の実戦ハンドも同じ操作感で毎日無料解析',
    appBoxDesc: '登録不要の Web 版・オフライン動作の iPhone アプリで、通常ハンド解析（1 日 1 回無料）・AI 1 局レビュー（1 日 1 局無料）・今日の 1 問が使えます。',
    appWebBtn: 'Web ソルバーを開く ↗',
    appIosBtn: 'iPhone アプリ（App Store）↗',
  },
  en: {
    invite: 'Challenge a friend',
    deck52: '52 cards · no jokers',
    deck54: '54 cards · two jokers',
    stack200: '200pt stack',
    stackInf: 'No stack cap',
    streetTag: (s) => `Street ${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `Spot ${i} / ${n}`,
    progress: 'Spots answered',
    runningEv: (loss) => `Running ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: 'Opponent Board',
    oppBoard1: 'Opponent 1 Board',
    oppBoard2: 'Opponent 2 Board',
    yourBoard: 'Your board',
    boardLocked: 'Locked Board',
    hintSelect: (card) => `${card} → tap a row`,
    hintReady: 'Check your placement',
    hintPickCard: 'Select a dealt card below to place',
    rowTop: 'Top',
    rowMid: 'Mid',
    rowBot: 'Bot',
    drawLabel: (left) => (left > 0 ? `Place ${left} more` : 'Cards placed'),
    drawDone: 'Tap a gold card to undo',
    discardTitle: 'Discard',
    discardEmpty: 'Auto',
    knownDiscards: 'Known Discards',
    confirmBtn: 'Confirm move',
    resetBtn: 'Reset',
    viewUser: 'Your Play',
    viewBest: '#1 Solver Best',
    verdictBest: (rank, total) => `✓ #${rank} Solver Optimal! (of ${total} legal moves · ΔEV 0.00 pt)`,
    verdictClose: (rank, total, loss) => `Close! #${rank} / ${total} legal moves (ΔEV −${loss.toFixed(2)} pt)`,
    verdictMiss: (rank, total, loss) => `Leak spotted: #${rank} / ${total} legal moves (ΔEV −${loss.toFixed(2)} pt)`,
    yourEvChip: (v) => `Your EV ${v}`,
    bestEvChip: (v) => `Best EV ${v}`,
    topMovesHeading: 'Solver Top Moves Comparison',
    yoursTag: 'YOU',
    bestTag: '#1 BEST',
    nextBtn: 'Next Spot →',
    finishBtn: 'See Total EV Rank & Score Card →',
    totalEvPill: (u, opt) => `Total EV ${u} / Opt ${opt}`,
    totalLossPill: (loss) => `Total ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: '8-Spot Total EV Breakdown',
    leakHeading: (pillar, loss) => `Review · ${pillar} (ΔEV −${loss.toFixed(2)} pt)`,
    cleanHeading: 'Zero Leaks: #1 Solver Move on All 8 Spots',
    cleanBody: '0.00 pt total EV loss across all eight spots. Keep your streak going on Today’s Daily Spot or test your own hands in the solver.',
    fixSolverBtn: 'Open Weakest Spot in Solver ↗',
    dailySolverBtn: 'Play Today’s Daily Spot (Free) ↗',
    guideBtn: 'Read Matching Strategy Guide →',
    downloadPng: 'Save Score Card PNG',
    challenge: 'Copy challenge link',
    challengeCopied: 'Challenge link copied',
    howScored: 'How EV rank works',
    shareX: 'Share on X',
    copyResult: 'Copy Result Text',
    copied: 'Result text copied',
    copyManual: 'Copy the text below manually',
    retryBtn: 'Retake Test',
    reviewHeading: 'All 8 Placements Reviewed',
    openInSolver: 'Open in Solver ↗',
    pickPrefix: 'Your play: ',
    bestPrefix: 'Best: ',
    discShort: 'disc',
    disclaimer: 'Your rank measures the total EV gap across these 8 hands. All 801 legal moves were evaluated in advance.',
    appBoxTitle: 'Analyze your own hands free every day',
    appBoxDesc: 'Same board workflow on Web (no signup) and offline iPhone app: 1 free hand solve, 1 AI full-hand review, and a new Daily Spot daily.',
    appWebBtn: 'Open Web Solver ↗',
    appIosBtn: 'iPhone App (App Store) ↗',
  },
  ru: {
    invite: 'Вызвать друга',
    deck52: '52 карты · без джокеров',
    deck54: '54 карты · два джокера',
    stack200: 'Стек 200pt',
    stackInf: 'Стек без ограничения',
    streetTag: (s) => `Улица ${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `Спот ${i} / ${n}`,
    progress: 'Решённые задачи',
    runningEv: (loss) => `Итого ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: 'Доска соперника',
    oppBoard1: 'Доска соперника 1',
    oppBoard2: 'Доска соперника 2',
    yourBoard: 'Ваша доска',
    boardLocked: 'Доска зафиксирована',
    hintSelect: (card) => `${card} → выберите ряд`,
    hintReady: 'Проверьте ход',
    hintPickCard: 'Выберите карту из раздачи ниже',
    rowTop: 'Верх',
    rowMid: 'Мид',
    rowBot: 'Низ',
    drawLabel: (left) => (left > 0 ? `Положите ещё ${left}` : 'Карты разложены'),
    drawDone: 'Нажмите на карту, чтобы убрать её',
    discardTitle: 'Сброс',
    discardEmpty: 'Авто',
    knownDiscards: 'Известные сбросы',
    confirmBtn: 'Подтвердить ход',
    resetBtn: 'Сначала',
    viewUser: 'Ваш ход',
    viewBest: '#1 Солвер',
    verdictBest: (rank, total) => `✓ Лучший ход #${rank} солвера! (из ${total} легальных · ΔEV 0.00 pt)`,
    verdictClose: (rank, total, loss) => `Близко! #${rank} / ${total} легальных (ΔEV −${loss.toFixed(2)} pt)`,
    verdictMiss: (rank, total, loss) => `Потеря EV: #${rank} / ${total} легальных (ΔEV −${loss.toFixed(2)} pt)`,
    yourEvChip: (v) => `Ваш EV ${v}`,
    bestEvChip: (v) => `Лучший EV ${v}`,
    topMovesHeading: 'Сравнение с лучшими ходами солвера',
    yoursTag: 'ВЫ',
    bestTag: '#1 ЛУЧШИЙ',
    nextBtn: 'Следующий спот →',
    finishBtn: 'Итоговый EV, ранг и карточка →',
    totalEvPill: (u, opt) => `Итого EV ${u} / Опт ${opt}`,
    totalLossPill: (loss) => `Общий ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: 'Профиль EV по 8 спотам',
    leakHeading: (pillar, loss) => `Разбор · ${pillar} (ΔEV −${loss.toFixed(2)} pt)`,
    cleanHeading: 'Без ликов: #1 ход солвера во всех 8 спотах',
    cleanBody: 'Суммарная потеря EV равна 0.00 pt! Продолжайте в ежедневной «Задаче дня» или разберите свою раздачу.',
    fixSolverBtn: 'Открыть слабый спот в солвере ↗',
    dailySolverBtn: 'Решить Задачу дня (бесплатно) ↗',
    guideBtn: 'Открыть гайд по этой теме →',
    downloadPng: 'Скачать карточку PNG',
    challenge: 'Скопировать вызов',
    challengeCopied: 'Ссылка на вызов скопирована',
    howScored: 'Как считается ранг EV',
    shareX: 'Поделиться в X',
    copyResult: 'Скопировать результат',
    copied: 'Текст результата скопирован',
    copyManual: 'Скопируйте текст ниже вручную',
    retryBtn: 'Пройти заново',
    reviewHeading: 'Разбор всех 8 раскладок',
    openInSolver: 'Открыть в солвере ↗',
    pickPrefix: 'Ваш ход: ',
    bestPrefix: 'Лучший: ',
    discShort: 'сброс',
    disclaimer: 'Ранг зависит от суммарной потери EV в этих 8 задачах. Все 801 вариант хода рассчитаны заранее.',
    appBoxTitle: 'Разбирайте свои раздачи бесплатно каждый день',
    appBoxDesc: 'Та же удобная раскладка в браузере без регистрации и офлайн на iPhone: 1 расчёт улицы, 1 ИИ-разбор раздачи и Задача дня каждый день.',
    appWebBtn: 'Открыть веб-солвер ↗',
    appIosBtn: 'Приложение для iPhone ↗',
  }
};

function ofcSkillFormatCard(code) {
  if (code === 'JK') return 'JK';
  const suitMap = { s: '♠', h: '♥', d: '♦', c: '♣' };
  return code.slice(0, -1) + (suitMap[code.slice(-1)] || code.slice(-1));
}

function ofcSkillCanonicalKey(placed, discard) {
  const top = [...(placed.top || [])].sort();
  const middle = [...(placed.middle || [])].sort();
  const bottom = [...(placed.bottom || [])].sort();
  return `t:${top.join(',')}|m:${middle.join(',')}|b:${bottom.join(',')}|d:${discard ?? ''}`;
}

function ofcSkillCreateEmptyDraft() {
  return { placed: { top: [], middle: [], bottom: [] }, explicitDiscard: null };
}

function ofcSkillPlacementsRequired(spot) {
  return spot.street === 0 ? 5 : 2;
}

function ofcSkillDraftSummary(spot, draft) {
  const placedSet = new Set([...draft.placed.top, ...draft.placed.middle, ...draft.placed.bottom]);
  const placedCount = placedSet.size;
  const remaining = spot.draw.filter((c) => !placedSet.has(c) && c !== draft.explicitDiscard);
  const autoDiscard = spot.street !== 0 && !draft.explicitDiscard && placedCount === 2 && remaining.length === 1 ? remaining[0] : null;
  const resolvedDiscard = draft.explicitDiscard || autoDiscard;
  const visibleDraw = autoDiscard ? [] : remaining;
  const ready = placedCount === ofcSkillPlacementsRequired(spot) && (spot.street === 0 ? resolvedDiscard === null : resolvedDiscard !== null);
  return { placedCount, remaining, autoDiscard, resolvedDiscard, visibleDraw, ready };
}

function ofcSkillCanPlaceInRow(spot, draft, row) {
  const summary = ofcSkillDraftSummary(spot, draft);
  if (summary.placedCount >= ofcSkillPlacementsRequired(spot)) return false;
  return spot.board[row].length + draft.placed[row].length < OFC_SKILL_ROW_CAPS[row];
}

function ofcSkillPlaceCard(spot, draft, card, row) {
  if (!spot.draw.includes(card)) return draft;
  const next = {
    placed: {
      top: draft.placed.top.filter((c) => c !== card),
      middle: draft.placed.middle.filter((c) => c !== card),
      bottom: draft.placed.bottom.filter((c) => c !== card)
    },
    explicitDiscard: draft.explicitDiscard === card ? null : draft.explicitDiscard
  };
  const nextCount = next.placed.top.length + next.placed.middle.length + next.placed.bottom.length;
  if (nextCount >= ofcSkillPlacementsRequired(spot)) return draft;
  if (spot.board[row].length + next.placed[row].length >= OFC_SKILL_ROW_CAPS[row]) return draft;
  next.placed[row].push(card);
  return next;
}

function ofcSkillSetDiscard(spot, draft, card) {
  if (spot.street === 0 || !spot.draw.includes(card)) return draft;
  return {
    placed: {
      top: draft.placed.top.filter((c) => c !== card),
      middle: draft.placed.middle.filter((c) => c !== card),
      bottom: draft.placed.bottom.filter((c) => c !== card)
    },
    explicitDiscard: card
  };
}

function ofcSkillRemoveCard(draft, card) {
  return {
    placed: {
      top: draft.placed.top.filter((c) => c !== card),
      middle: draft.placed.middle.filter((c) => c !== card),
      bottom: draft.placed.bottom.filter((c) => c !== card)
    },
    explicitDiscard: draft.explicitDiscard === card ? null : draft.explicitDiscard
  };
}

function ofcSkillBuildSpots(lang) {
  const safeLang = OFC_SKILL_UI[lang] ? lang : 'en';
  const ui = OFC_SKILL_UI[safeLang];
  if (typeof OFC_SKILL_SPOTS_DATA === 'undefined') {
    throw new Error('OFC_SKILL_SPOTS_DATA is not loaded');
  }
  return OFC_SKILL_SHARE.orderSkillTestSpots(OFC_SKILL_SPOTS_DATA).map((raw) => {
    const sc = OFC_SKILL_SHARE.SKILL_TEST_SPOT_COPY[raw.id][safeLang];
    const movesByKey = new Map(raw.moves.map((m) => [m.key, m]));
    return {
      ...raw,
      streetNumber: raw.street,
      flRule: raw.rule,
      stackParam: raw.preset === 'stack200' ? '200' : raw.preset === 'stack100' ? '100' : raw.preset === 'stack50' ? '50' : 'inf',
      myBoard: { top: raw.board.top, mid: raw.board.middle, bot: raw.board.bottom },
      oppBoard: { top: raw.opp.top, mid: raw.opp.middle, bot: raw.opp.bottom },
      oppBoard2: raw.opp2 ? { top: raw.opp2.top, mid: raw.opp2.middle, bot: raw.opp2.bottom } : null,
      pillarName: OFC_SKILL_SHARE.SKILL_TEST_PILLAR_LABELS[safeLang][raw.pillarKey].full,
      deck: raw.useJokers ? ui.deck54 : ui.deck52,
      stack: raw.preset === 'stack200' ? ui.stack200 : ui.stackInf,
      streetLabel: raw.street === 0 ? sc.sub : ui.streetTag(raw),
      explain: sc.explain,
      method: sc.method,
      bestMove: raw.moves[0],
      movesByKey
    };
  });
}

function ofcSkillLookupMove(spot, draft) {
  const summary = ofcSkillDraftSummary(spot, draft);
  if (!summary.ready) return null;
  const key = ofcSkillCanonicalKey(draft.placed, summary.resolvedDiscard);
  return spot.movesByKey.get(key) || null;
}

function ofcSkillFormatMove(move, lang) {
  const ui = OFC_SKILL_UI[lang] || OFC_SKILL_UI.en;
  const rowName = { top: ui.rowTop, middle: ui.rowMid, bottom: ui.rowBot };
  const parts = move.placements.map((p) => `${ofcSkillFormatCard(p.card)}→${rowName[p.row]}`);
  if (move.discard === null) return parts.join(', ');
  return `${parts.join(', ')} (${ui.discShort} ${ofcSkillFormatCard(move.discard)})`;
}

function ofcSkillGradeFromTotalLoss(totalLoss) {
  return OFC_SKILL_SHARE.gradeFromTotalEvLoss(totalLoss);
}

function ofcSkillEvaluateAll(spots, chosenMoves) {
  return OFC_SKILL_SHARE.evaluateSkillTestSession(spots, chosenMoves);
}

function ofcSkillShareText(lang, result, hand = 1) {
  return OFC_SKILL_SHARE.formatSkillTestShareText(lang, result, hand);
}

function ofcSkillShareXUrl(lang, result, hand = 1) {
  return OFC_SKILL_SHARE.buildSkillTestXShareUrl(lang, result, hand);
}

function ofcSkillRenderCardCanvas(canvas, lang, result, hand = 1) {
  OFC_SKILL_SHARE.renderSkillTestCardCanvas(canvas, lang, result, '', hand);
}

async function ofcSkillInvite(lang, result, browser, fallback, hand = 1) {
  if (typeof browser.share === 'function') {
    try {
      await browser.share({
        title: 'OFC Optimizer',
        text: OFC_SKILL_SHARE.formatSkillTestPost(lang, result, hand),
        url: OFC_SKILL_SHARE.buildSkillTestShareUrl(lang, result, hand)
      });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  fallback();
}

function ofcSkillFmtSigned(v) {
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}pt`;
}

if (typeof document !== 'undefined') (() => {
  'use strict';
  const root = document.getElementById('skill-test-root') || document.querySelector('[data-skill-test="1"]');
  if (!root || typeof OFC_SKILL_SPOTS_DATA === 'undefined') return;

  const lang = OFC_SKILL_UI[root.dataset.lang] ? root.dataset.lang : 'en';
  const ui = OFC_SKILL_UI[lang];
  const intro = document.querySelector('[data-skill-intro]');
  const start = document.querySelector('[data-skill-start]');
  if (!intro || !start) return;
  const spots = ofcSkillBuildSpots(lang);
  let source = OFC_SKILL_SHARE.skillTestSource();
  let flow = OFC_SKILL_SHARE.createSkillTestFlow();
  let stopWaiting = OFC_SKILL_SHARE.whenSkillTestVisible(() => flow.show(lang, source));
  const WEB_APP_URL = 'https://app.ofcoptimizer.com/';
  const APP_STORE_URL = 'https://apps.apple.com/app/id6757732173';

  const state = {
    step: 0,
    drafts: spots.map(() => ofcSkillCreateEmptyDraft()),
    selectedCard: spots[0].draw[0],
    confirmedMoves: Array(spots.length).fill(null),
    boardPreview: 'user',
    finished: false
  };

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children) {
      for (const c of Array.isArray(children) ? children : [children]) {
        if (c !== null && c !== undefined) {
          node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
        }
      }
    }
    return node;
  }

  function suitClass(code) {
    return code === 'JK' ? 'suit-jk' : `suit-${code.slice(-1)}`;
  }

  function renderSmallCard(code) {
    return el('span', {
      className: `pcard st-pcard-sm ${suitClass(code)}`,
      text: ofcSkillFormatCard(code)
    });
  }

  function renderOppCard(title, board) {
    const count = board.top.length + board.middle.length + board.bottom.length;
    const rows = [
      [ui.rowTop, board.top, 3],
      [ui.rowMid, board.middle, 5],
      [ui.rowBot, board.bottom, 5]
    ].map(([label, cards, cap]) => {
      const strip = el('div', { className: 'card-strip' });
      for (const c of cards) strip.appendChild(renderSmallCard(c));
      for (let i = cards.length; i < cap; i++) {
        strip.appendChild(el('span', { className: 'pcard-slot st-slot-sm', text: '·' }));
      }
      return el('div', { className: 'st-opp-row' }, [
        el('span', { className: 'st-opp-lbl', text: label }),
        strip
      ]);
    });
    return el('div', { className: 'st-opp-card' }, [
      el('div', { className: 'st-opp-head' }, [
        el('span', { text: title }),
        el('span', { text: `${count}/13` })
      ]),
      ...rows
    ]);
  }

  function solverHref(spot) {
    return typeof ofcQuizLink === 'function'
      ? ofcQuizLink(WEB_APP_URL, spot, lang)
      : `${WEB_APP_URL}?mode=flat&lang=${lang}`;
  }

  function syncSelectedCard() {
    const spot = spots[state.step];
    const draft = state.drafts[state.step];
    const summary = ofcSkillDraftSummary(spot, draft);
    if (summary.visibleDraw.length === 0) {
      state.selectedCard = null;
    } else if (!summary.visibleDraw.includes(state.selectedCard)) {
      state.selectedCard = summary.visibleDraw[0];
    }
  }

  function currentRunningLoss() {
    let loss = 0;
    state.confirmedMoves.forEach((move, idx) => {
      if (!move) return;
      loss = Number((loss + Math.max(0, Number((spots[idx].bestMove.ev - move.ev).toFixed(2)))).toFixed(2));
    });
    return loss;
  }

  function moveToBoardObj(move) {
    const res = { top: [], middle: [], bottom: [] };
    for (const p of move.placements) res[p.row].push(p.card);
    return res;
  }

  function movePanel(spot, confirmed) {
    const api = OFC_SKILL_SHARE;
    const copy = api.MOVE_COPY[lang];
    const index = state.step;
    const panel = el('details', { className: 'st-move-share', 'data-testid': 'move-share' },
      [el('summary', { text: copy.open })]);
    let prepared = false;
    panel.addEventListener('toggle', () => {
      if (!panel.open || !panel.isConnected) return;
      api.recordSkillTestFlow('open', lang, source);
      if (prepared) return;
      prepared = true;
      const data = api.buildMoveShare(lang, index, spot.board, confirmed, ofcSkillFormatCard);
      const canvas = el('canvas', { role: 'img', 'aria-label': data.post });
      const status = el('p', { className: 'st-copy-status', role: 'status' });
      const manual = el('textarea', {
        className: 'st-copy-fallback', readonly: true, rows: '6', hidden: true, 'aria-label': copy.manual
      });
      const button = (action, handler) => el('button', {
        type: 'button',
        className: action === 'share' ? 'btn btn-gold' : 'btn btn-ghost',
        'data-move-action': action,
        text: action === 'text' ? copy.copy : action === 'image' ? copy.save : copy.share,
        onClick: () => {
          api.recordSkillTestFlow(action, lang, source);
          void handler();
        }
      });
      const actions = el('div', { className: 'st-share-actions' }, [
        button('text', async () => {
          manual.hidden = true;
          try {
            await navigator.clipboard.writeText(data.text);
            status.textContent = copy.copied;
          } catch {
            if (!panel.isConnected || !panel.open) return;
            status.textContent = copy.manual;
            manual.value = data.text;
            manual.hidden = false;
            manual.focus();
            manual.select();
          }
        })
      ]);
      panel.append(el('p', { text: copy.hint }), canvas, actions, status, manual);
      api.prepareMoveImage(canvas, data, file => {
        if (!panel.isConnected) return;
        if (!file) {
          canvas.hidden = true;
          status.textContent = copy.error;
          return;
        }
        actions.prepend(button('image', () => api.downloadMoveImage(file)));
        if (api.canShareMoveImage(file)) {
          const share = button('share', async () => {
            if (!await api.shareMoveImage(file, data)) {
              share.remove();
              status.textContent = copy.failed;
            }
          });
          actions.prepend(share);
        }
      });
    });
    return panel;
  }

  function renderQuestion(focusFeedback) {
    syncSelectedCard();
    const spot = spots[state.step];
    const draft = state.drafts[state.step];
    const summary = ofcSkillDraftSummary(spot, draft);
    const confirmed = state.confirmedMoves[state.step];
    const isLocked = confirmed !== null;
    const confirmedCount = state.confirmedMoves.filter(Boolean).length;
    const runLoss = currentRunningLoss();
    const progressPct = Math.round((confirmedCount / spots.length) * 100);

    const card = el('div', { className: 'st-card' });

    // Top HUD
    const runCls = runLoss === 0 ? 'is-clean' : runLoss <= OFC_SKILL_GRADE_THRESHOLDS.A ? 'is-warn' : 'is-loss';
    card.appendChild(
      el('div', { className: 'st-hud' }, [
        el('div', { className: 'st-hud-left' }, [
          el('h1', { className: 'st-step-label', tabindex: '-1', text: ui.stepFmt(state.step + 1, spots.length) }),
          el('span', { className: 'st-pillar-badge', text: spot.streetLabel })
        ]),
        el('span', { className: `st-running-ev ${runCls}`, text: ui.runningEv(runLoss) })
      ])
    );

    const track = el('div', {
      className: 'st-progress-track',
      role: 'progressbar',
      'aria-label': ui.progress,
      'aria-valuemin': '0',
      'aria-valuemax': String(spots.length),
      'aria-valuenow': String(confirmedCount)
    });
    track.appendChild(el('div', { className: 'st-progress-fill', style: `width:${progressPct}%` }));
    card.appendChild(track);

    // 8 Step Dots
    const dots = el('div', { className: 'st-step-dots' });
    spots.forEach((item, idx) => {
      const m = state.confirmedMoves[idx];
      const unlocked = m !== null || idx === state.step || (idx > 0 && state.confirmedMoves[idx - 1] !== null);
      const loss = m ? Math.max(0, Number((item.bestMove.ev - m.ev).toFixed(2))) : null;
      const cls = [
        'st-step-dot',
        idx === state.step ? 'is-current' : '',
        m ? (m.rank === 1 ? 'is-ok' : loss <= 2.5 ? 'is-close' : 'is-miss') : ''
      ].filter(Boolean).join(' ');
      const prefix = m ? (m.rank === 1 ? '✓' : '△') : '';
      dots.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: cls,
            disabled: !unlocked,
            'aria-current': idx === state.step ? 'step' : null,
            onClick: () => {
              state.step = idx;
              state.boardPreview = 'user';
              renderQuestion(false);
            }
          },
          [el('span', { text: `${prefix}Q${idx + 1}` })]
        )
      );
    });
    card.appendChild(dots);

    // Opponent board(s)
    const oppGrid = el('div', { className: spot.opp2 ? 'st-opp-grid has-two' : 'st-opp-grid' }, [
      renderOppCard(spot.opp2 ? ui.oppBoard1 : ui.oppBoard, spot.opp),
      spot.opp2 ? renderOppCard(ui.oppBoard2, spot.opp2) : null
    ]);
    if (spot.street !== 0) card.appendChild(oppGrid);

    // Known discards (from prior streets)
    if (spot.discards && spot.discards.length > 0) {
      const strip = el('div', { className: 'card-strip' });
      for (const c of spot.discards) strip.appendChild(renderSmallCard(c));
      card.appendChild(
        el('div', { className: 'st-known-discards' }, [
          el('span', { text: ui.knownDiscards + ':' }),
          strip
        ])
      );
    }

    // Player Interactive Board
    const previewBest = isLocked && confirmed.rank > 1 && state.boardPreview === 'best';
    const displayedPlaced = previewBest ? moveToBoardObj(spot.bestMove) : draft.placed;
    const displayedDiscard = previewBest ? spot.bestMove.discard : summary.resolvedDiscard;

    const boardHeadChildren = [
      el('span', { className: 'st-board-head-title', text: isLocked ? ui.boardLocked : ui.yourBoard })
    ];

    if (isLocked && confirmed.rank > 1) {
      boardHeadChildren.push(
        el('div', { className: 'st-view-toggle', role: 'group' }, [
          el('button', {
            type: 'button',
            className: `st-view-btn ${!previewBest ? 'is-active' : ''}`,
            'aria-pressed': String(!previewBest),
            'data-view': 'user',
            text: ui.viewUser,
            onClick: () => {
              state.boardPreview = 'user';
              renderQuestion(false);
            }
          }),
          el('button', {
            type: 'button',
            className: `st-view-btn ${previewBest ? 'is-best-active' : ''}`,
            'aria-pressed': String(previewBest),
            'data-view': 'best',
            text: ui.viewBest,
            onClick: () => {
              state.boardPreview = 'best';
              renderQuestion(false);
            }
          })
        ])
      );
    } else if (!isLocked) {
      const hintText = summary.ready
        ? ui.hintReady
        : state.selectedCard
          ? ui.hintSelect(ofcSkillFormatCard(state.selectedCard))
          : ui.hintPickCard;
      boardHeadChildren.push(el('span', { className: 'st-board-hint', text: hintText }));
    }

    const rowLabels = { top: ui.rowTop, middle: ui.rowMid, bottom: ui.rowBot };
    const playRows = el('div', { className: 'st-play-rows' });

    for (const row of OFC_SKILL_ROWS) {
      const cap = OFC_SKILL_ROW_CAPS[row];
      const fixedCards = spot.board[row];
      const placedCards = displayedPlaced[row];
      const placeable = !isLocked && state.selectedCard !== null && ofcSkillCanPlaceInRow(spot, draft, row);

      const handlePlaceHere = () => {
        if (!placeable || !state.selectedCard) return;
        state.drafts[state.step] = ofcSkillPlaceCard(spot, state.drafts[state.step], state.selectedCard, row);
        renderQuestion(false);
      };

      const rowEl = el('div', {
        className: `st-play-row ${placeable ? 'is-placeable' : ''}`,
        'data-row': row,
        onClick: (e) => {
          if (placeable && !e.target.closest('button')) handlePlaceHere();
        },
        onDragover: (e) => {
          if (isLocked) return;
          e.preventDefault();
          rowEl.classList.add('is-drag-over');
        },
        onDragleave: () => rowEl.classList.remove('is-drag-over'),
        onDrop: (e) => {
          rowEl.classList.remove('is-drag-over');
          if (isLocked) return;
          e.preventDefault();
          const dragged = e.dataTransfer?.getData('text/plain');
          if (!dragged) return;
          state.drafts[state.step] = ofcSkillPlaceCard(spot, state.drafts[state.step], dragged, row);
          renderQuestion(false);
        }
      });

      rowEl.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: 'st-row-trigger',
            disabled: !placeable,
            'data-place-row': row,
            onClick: handlePlaceHere
          },
          [
            el('span', { className: 'st-row-name', text: rowLabels[row] }),
            el('span', { className: 'st-row-count', text: `${fixedCards.length + placedCards.length}/${cap}` })
          ]
        )
      );

      const slotsWrap = el('div', { className: 'st-row-slots' });
      for (const c of fixedCards) {
        slotsWrap.appendChild(
          el('span', {
            className: `st-card-chip is-fixed ${suitClass(c)}`,
            text: ofcSkillFormatCard(c)
          })
        );
      }
      for (const c of placedCards) {
        const chipCls = [
          'st-card-chip',
          previewBest ? 'is-best-preview' : 'is-placed',
          suitClass(c)
        ].join(' ');
        slotsWrap.appendChild(
          el('button', {
            type: 'button',
            className: chipCls,
            disabled: isLocked,
            draggable: !isLocked,
            'data-placed-card': c,
            'aria-label': `${ofcSkillFormatCard(c)} (${rowLabels[row]})`,
            text: ofcSkillFormatCard(c),
            onClick: (e) => {
              e.stopPropagation();
              if (isLocked) return;
              state.drafts[state.step] = ofcSkillRemoveCard(state.drafts[state.step], c);
              state.selectedCard = c;
              renderQuestion(false);
            },
            onDragstart: (e) => {
              if (isLocked) return;
              e.dataTransfer?.setData('text/plain', c);
            }
          })
        );
      }
      const emptyCount = cap - fixedCards.length - placedCards.length;
      for (let i = 0; i < emptyCount; i++) {
        slotsWrap.appendChild(el('span', { className: 'st-empty-slot', text: placeable ? '+' : '·' }));
      }

      rowEl.appendChild(slotsWrap);
      playRows.appendChild(rowEl);
    }

    card.appendChild(
      el('div', { className: 'st-board-card', 'data-preview': previewBest ? 'best' : 'user' }, [
        el('div', { className: 'st-board-head' }, boardHeadChildren),
        playRows
      ])
    );

    // Draw Tray + Discard Dock
    const drawLeft = Math.max(0, ofcSkillPlacementsRequired(spot) - summary.placedCount);
    const drawCardsWrap = el('div', { className: 'st-draw-cards' });
    if (!isLocked && summary.visibleDraw.length > 0) {
      for (const c of summary.visibleDraw) {
        const selected = c === state.selectedCard;
        drawCardsWrap.appendChild(
          el('button', {
            type: 'button',
            className: `st-draw-card-btn ${suitClass(c)} ${selected ? 'is-selected' : ''}`,
            draggable: true,
            'aria-pressed': String(selected),
            'data-draw-card': c,
            text: ofcSkillFormatCard(c),
            onClick: () => {
              state.selectedCard = c;
              renderQuestion(false);
            },
            onDragstart: (e) => {
              state.selectedCard = c;
              e.dataTransfer?.setData('text/plain', c);
            }
          })
        );
      }
    } else if (!isLocked) {
      drawCardsWrap.appendChild(el('span', { className: 'st-draw-done-note', text: ui.drawDone }));
    } else {
      drawCardsWrap.appendChild(
        el('span', { className: 'st-draw-done-note', text: ofcSkillFormatMove(previewBest ? spot.bestMove : confirmed, lang) })
      );
    }

    const drawTray = el(
      'div',
      {
        className: 'st-draw-tray',
        onDragover: (e) => {
          if (!isLocked) e.preventDefault();
        },
        onDrop: (e) => {
          if (isLocked) return;
          e.preventDefault();
          const dragged = e.dataTransfer?.getData('text/plain');
          if (!dragged) return;
          state.drafts[state.step] = ofcSkillRemoveCard(state.drafts[state.step], dragged);
          state.selectedCard = dragged;
          renderQuestion(false);
        }
      },
      [
        el('div', { className: 'st-dock-label' }, [
          el('span', { text: ui.drawLabel(isLocked ? 0 : drawLeft) })
        ]),
        drawCardsWrap
      ]
    );

    const canDropDiscard = !isLocked && state.selectedCard !== null && !displayedDiscard;
    const discardDock = el(
      'div',
      {
        className: `st-discard-dock ${displayedDiscard ? 'is-filled' : canDropDiscard ? 'is-target' : ''}`,
        role: isLocked ? null : 'button',
        tabindex: isLocked ? null : '0',
        'data-discard-dock': '1',
        onClick: () => {
          if (isLocked) return;
          if (draft.explicitDiscard) {
            const pulled = draft.explicitDiscard;
            state.drafts[state.step] = ofcSkillRemoveCard(draft, pulled);
            state.selectedCard = pulled;
            renderQuestion(false);
          } else if (state.selectedCard && !displayedDiscard) {
            state.drafts[state.step] = ofcSkillSetDiscard(spot, draft, state.selectedCard);
            renderQuestion(false);
          }
        },
        onKeydown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            discardDock.click();
          }
        },
        onDragover: (e) => {
          if (isLocked) return;
          e.preventDefault();
          discardDock.classList.add('is-drag-over');
        },
        onDragleave: () => discardDock.classList.remove('is-drag-over'),
        onDrop: (e) => {
          discardDock.classList.remove('is-drag-over');
          if (isLocked) return;
          e.preventDefault();
          const dragged = e.dataTransfer?.getData('text/plain');
          if (!dragged) return;
          state.drafts[state.step] = ofcSkillSetDiscard(spot, draft, dragged);
          renderQuestion(false);
        }
      },
      [
        el('span', { className: 'st-discard-title', text: ui.discardTitle }),
        displayedDiscard
          ? el('span', {
              className: `st-card-chip ${previewBest ? 'is-best-preview' : 'is-placed'} ${suitClass(displayedDiscard)}`,
              text: ofcSkillFormatCard(displayedDiscard)
            })
          : el('span', { className: 'st-step-dot-sub', text: ui.discardEmpty })
      ]
    );

    const opening = spot.street === 0;
    card.appendChild(el('div', { className: opening ? 'st-dock st-opening' : 'st-dock' },
      opening ? [drawTray] : [drawTray, discardDock]));

    // Action Bar (Confirm / Reset) while unlocked
    if (!isLocked) {
      const hasDraft = summary.placedCount > 0 || draft.explicitDiscard !== null;
      card.appendChild(
        el('div', { className: 'st-action-bar' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-gold st-confirm-btn',
            disabled: !summary.ready,
            'data-confirm-btn': '1',
            text: ui.confirmBtn,
            onClick: () => {
              if (state.confirmedMoves[state.step]) return;
              const found = ofcSkillLookupMove(spot, state.drafts[state.step]);
              if (!found) return;
              state.confirmedMoves[state.step] = found;
              const answered = state.confirmedMoves.filter(Boolean).length;
              OFC_SKILL_SHARE.recordSkillTestFlow('answer', lang, source, answered, state.step + 1);
              if (answered === 1) OFC_SKILL_SHARE.recordSkillTestMilestone('start', lang, source);
              if (answered === spots.length) OFC_SKILL_SHARE.recordSkillTestMilestone('complete', lang, source);
              state.boardPreview = 'user';
              renderQuestion(true);
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-ghost',
            disabled: !hasDraft,
            'data-reset-btn': '1',
            text: ui.resetBtn,
            onClick: () => {
              state.drafts[state.step] = ofcSkillCreateEmptyDraft();
              state.selectedCard = spot.draw[0];
              renderQuestion(false);
            }
          })
        ])
      );
    }

    // Post-Confirm Solver Verdict Panel
    let feedbackEl = null;
    if (isLocked) {
      const loss = Math.max(0, Number((spot.bestMove.ev - confirmed.ev).toFixed(2)));
      const tone = confirmed.rank === 1 ? 'is-ok' : loss <= 2.5 ? 'is-close' : 'is-miss';
      const verdictText =
        confirmed.rank === 1
          ? ui.verdictBest(confirmed.rank, spot.totalLegal)
          : loss <= 2.5
            ? ui.verdictClose(confirmed.rank, spot.totalLegal, loss)
            : ui.verdictMiss(confirmed.rank, spot.totalLegal, loss);

      // Show Top 3 moves + user's move if outside Top 3
      const shownMoves = spot.moves.slice(0, 3);
      if (!shownMoves.some((m) => m.key === confirmed.key)) {
        shownMoves.push(confirmed);
      }
      const topMovesWrap = el('div', { className: 'st-top-moves' });
      shownMoves.forEach((m) => {
        const isYours = m.key === confirmed.key;
        const isOpt = m.rank === 1;
        const mLoss = Math.max(0, Number((spot.bestMove.ev - m.ev).toFixed(2)));
        const tag = isYours ? ` [${ui.yoursTag}]` : isOpt ? ` [${ui.bestTag}]` : '';
        topMovesWrap.appendChild(
          el('div', { className: `st-top-move-row ${isYours ? 'is-yours' : ''} ${isOpt ? 'is-optimal' : ''}` }, [
            el('span', { className: 'st-top-move-desc', text: `#${m.rank} ${ofcSkillFormatMove(m, lang)}${tag}` }),
            el('span', {
              className: 'st-top-move-ev',
              style: `color:${isOpt ? 'var(--emerald)' : mLoss <= 2.5 ? 'var(--gold-soft)' : 'var(--red)'}`,
              text: `${ofcSkillFmtSigned(m.ev)} (${isOpt ? '0.00' : '−' + mLoss.toFixed(2)})`
            })
          ])
        );
      });

      const allDone = state.confirmedMoves.every(Boolean);
      const isLast = state.step === spots.length - 1;

      feedbackEl = el(
        'div',
        { className: `st-feedback ${tone}`, tabindex: '-1', role: 'status' },
        [
          el('p', { className: 'st-verdict', text: verdictText }),
          el('div', { className: 'st-eval-stats' }, [
            el('span', { className: 'st-metric-chip', text: ui.yourEvChip(ofcSkillFmtSigned(confirmed.ev)) }),
            el('span', { className: 'st-metric-chip is-best-tag', text: ui.bestEvChip(ofcSkillFmtSigned(spot.bestMove.ev)) }),
            el('span', {
              className: `st-metric-chip ${loss === 0 ? 'is-best-tag' : 'is-loss-tag'}`,
              text: `ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`
            }),
            el('span', { className: 'st-metric-chip', text: `FL ${confirmed.fl}%` }),
            el('span', { className: 'st-metric-chip', text: `Foul ${confirmed.foul}%` })
          ]),
          el('div', { className: 'st-feedback-actions' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-gold',
              'data-next-btn': '1',
              text: isLast || allDone ? ui.finishBtn : ui.nextBtn,
              onClick: () => {
                if (state.finished) return;
                if (allDone) {
                  state.finished = true;
                  renderResults();
                  OFC_SKILL_SHARE.recordSkillTestFlow('result', lang, source);
                  OFC_SKILL_SHARE.recordSkillTestMilestone('result', lang, source);
                } else {
                  state.step += 1;
                  state.boardPreview = 'user';
                  renderQuestion(false);
                  root.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: solverHref(spot),
              target: '_blank',
              rel: 'noopener',
              text: ui.openInSolver
            })
          ]),
          movePanel(spot, confirmed),
          el('p', { className: 'st-explain', text: spot.explain }),
          el('div', { className: 'st-dock-label', style: 'margin-bottom:6px;', text: ui.topMovesHeading }),
          topMovesWrap,
          el('p', { className: 'st-method-line', text: spot.method })
        ]
      );
      card.appendChild(feedbackEl);
    }

    root.replaceChildren(card);
    stopWaiting();
    if (!isLocked) {
      stopWaiting = OFC_SKILL_SHARE.whenSkillTestVisible(() => flow.show(lang, source, confirmedCount + 1, state.step + 1));
    }
    if (focusFeedback && feedbackEl) {
      feedbackEl.focus({ preventScroll: true });
      feedbackEl.scrollIntoView({ block: 'nearest' });
    }
  }

  // Rebuild only the share controls. A plain invitation has no access to the player's score.
  function buildShareControls(result, hand) {
    const track = action => OFC_SKILL_SHARE.recordSkillTestShare(action, lang, result ? 'score' : 'invite');
    const copy = OFC_SKILL_SHARE.SKILL_TEST_SHARE_COPY[lang];
    const canvas = el('canvas', {
      id: 'skill-score-canvas',
      width: '1200',
      height: '630',
      'aria-label': result ? `${OFC_SKILL_SHARE.describeSkillTestResult(lang, result).headline} — ${ui.totalLossPill(result.totalLoss)}` : OFC_SKILL_SHARE.formatSkillTestPost(lang, null, hand)
    });
    ofcSkillRenderCardCanvas(canvas, lang, result, hand);

    const copyStatus = el('p', { className: 'st-copy-status', role: 'status' });
    const copyFallback = el('textarea', {
      className: 'st-copy-fallback',
      rows: '4',
      readonly: true,
      hidden: true,
      'aria-label': ui.copyManual
    });

    const downloadBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      text: result ? ui.downloadPng : copy.save,
      onClick: () => {
        track('image');
        const filename = OFC_SKILL_SHARE.skillTestCardFilename(result);
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            if (!blob || !canvas.isConnected) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }, 'image/png');
        } else {
          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      }
    });

    let copyAttempt = 0;
    // A failed native share falls back to copying without another tap.
    let copyLinkFallback;
    function copyButton(label, text, success, challenge = false) {
      const copyNow = async () => {
        const attempt = ++copyAttempt;
        copyStatus.textContent = '';
        copyFallback.hidden = true;
        try {
          await navigator.clipboard.writeText(text);
          if (attempt !== copyAttempt || !button.isConnected) return;
          copyStatus.textContent = success;
        } catch {
          if (attempt !== copyAttempt || !button.isConnected) return;
          copyStatus.textContent = ui.copyManual;
          copyFallback.value = text;
          copyFallback.hidden = false;
          copyFallback.focus();
          copyFallback.select();
        }
      };
      if (challenge) copyLinkFallback = copyNow;
      const button = el('button', {
        type: 'button',
        className: challenge ? 'btn btn-gold' : 'btn btn-ghost',
        'data-challenge': challenge,
        text: label,
        onClick: () => {
          track(challenge ? 'link' : 'text');
          void copyNow();
        }
      });
      return button;
    }

    const retryBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      text: ui.retryBtn,
      onClick: () => {
        if (source !== 'x') source = 'other';
        flow = OFC_SKILL_SHARE.createSkillTestFlow();
        state.step = 0;
        state.drafts = spots.map(() => ofcSkillCreateEmptyDraft());
        state.selectedCard = spots[0].draw[0];
        state.confirmedMoves = Array(spots.length).fill(null);
        state.boardPreview = 'user';
        state.finished = false;
        renderQuestion(false);
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    const copyLink = copyButton(result ? ui.challenge : copy.copyLink,
      OFC_SKILL_SHARE.buildSkillTestShareUrl(lang, result, hand), result ? ui.challengeCopied : copy.linkCopied, true);
    const nativeShare = typeof navigator.share === 'function';
    const invite = nativeShare ? el('button', {
      type: 'button',
      className: 'btn btn-gold',
      'data-invite': true,
      text: result ? ui.invite : copy.share,
      onClick: () => {
        track('share');
        void ofcSkillInvite(lang, result, navigator, () => {
          if (copyLink.isConnected) void copyLinkFallback();
        }, hand);
      }
    }) : copyLink;
    if (nativeShare) copyLink.className = 'btn btn-ghost';

    return el('div', { className: 'st-share-preview' }, [
      el('div', { className: 'st-canvas-wrap' }, [canvas]),
      el('div', null, [
        el('div', { className: 'st-share-actions' }, [
          invite,
          el('a', {
            className: 'btn btn-share',
            href: ofcSkillShareXUrl(lang, result, hand),
            onClick: () => track('x'),
            target: '_blank',
            rel: 'noopener noreferrer',
            text: ui.shareX
          })
        ]),
        copyStatus,
        copyFallback,
        el('div', { className: 'st-share-actions' }, [
          downloadBtn,
          nativeShare ? copyLink : null,
          copyButton(result ? ui.copyResult : copy.copy, ofcSkillShareText(lang, result, hand), result ? ui.copied : copy.copied),
          retryBtn
        ])
      ])
    ]);
  }

  function renderResults() {
    const result = ofcSkillEvaluateAll(spots, state.confirmedMoves);
    const { headline, detail } = OFC_SKILL_SHARE.describeSkillTestResult(lang, result);
    const rank = OFC_SKILL_SHARE.SKILL_TEST_GRADE_COPY[lang][result.grade];
    const card = el('div', { className: 'st-card', id: 'skill-test-results' });

    const badge = el('div', { className: `st-grade-badge st-grade-${result.grade}` }, [
      el('span', { className: 'st-grade-letter', text: result.grade }),
      el('span', { className: 'st-grade-caption', text: 'EV RANK' })
    ]);

    const rubricChips = OFC_SKILL_SHARE.skillTestRubric(spots.length).map(([g, label]) =>
      el('span', {
        className: `st-rubric-chip ${g === result.grade ? 'is-current' : ''}`,
        text: label
      })
    );

    card.appendChild(
      el('div', { className: 'st-result-hero' }, [
        badge,
        el('div', null, [
          el('h1', { className: 'st-result-title', tabindex: '-1', text: headline }),
          el('p', { className: 'st-spot-sub', text: detail, style: 'margin-bottom:12px;' }),
          el('div', { className: 'st-result-stats' }, [
            el('span', { className: 'st-stat-pill', text: ui.totalLossPill(result.totalLoss) })
          ]),
          el('details', { className: 'st-rank-help' }, [
            el('summary', { text: ui.howScored }),
            el('p', { text: `${rank.title} · ${rank.summary}` }),
            el('p', { text: ui.totalEvPill(ofcSkillFmtSigned(result.userTotalEv), ofcSkillFmtSigned(result.optimalTotalEv)) }),
            result.grade === 'SS' ? null : el('div', { className: 'st-rubric-bar' }, rubricChips)
          ])
        ])
      ])
    );

    const shareCopy = OFC_SKILL_SHARE.SKILL_TEST_SHARE_COPY[lang];
    const controls = el('div');
    let hand = 1;
    const hands = el('div', { className: 'st-hands', role: 'group', 'aria-label': shareCopy.choose });
    const options = OFC_SKILL_SHARE.OPENING_NUMBERS.map(n => el('button', {
      type: 'button', text: shareCopy.names[n - 1], 'data-hand': n,
      onClick: () => { hand = n; selectMode(true); }
    }));
    hands.append(...options);
    const explanation = el('div', { className: 'st-share-hint' }, [
      el('div', { className: 'st-squares', 'aria-hidden': 'true', text: OFC_SKILL_SHARE.skillTestSquares(result) }),
      shareCopy.explanation
    ]);
    function selectMode(inviteOnly) {
      scoreMode.setAttribute('aria-pressed', String(!inviteOnly));
      inviteMode.setAttribute('aria-pressed', String(inviteOnly));
      hands.hidden = !inviteOnly;
      explanation.hidden = inviteOnly;
      options.forEach((button, i) => button.setAttribute('aria-pressed', String(hand === i + 1)));
      controls.replaceChildren(buildShareControls(inviteOnly ? null : result, hand));
    }
    const scoreMode = el('button', {
      type: 'button', text: shareCopy.score, 'data-share-mode': 'score', onClick: () => selectMode(false)
    });
    const inviteMode = el('button', {
      type: 'button', text: shareCopy.invite, 'data-share-mode': 'invite', onClick: () => selectMode(true)
    });
    selectMode(true);
    card.appendChild(el('div', { className: 'st-section-box' }, [
      el('div', { className: 'st-share-mode', role: 'group', 'aria-label': shareCopy.group }, [inviteMode, scoreMode]),
      hands, explanation, controls,
      el('p', { className: 'st-share-hint', text: shareCopy.counts })
    ]));

    // 8-Spot Breakdown
    const axesList = el('div', { className: 'st-axes-list' });
    result.breakdown.forEach((row) => {
      const tier = row.isBest ? 'tier-high' : row.evLoss <= 2.5 ? 'tier-mid' : 'tier-low';
      const deltaCls = row.isBest ? 'is-ok' : row.evLoss <= 2.5 ? 'is-close' : 'is-miss';
      const deltaLabel = row.isBest
        ? `✓ #1/${row.spot.totalLegal} · 0.00 pt`
        : `#${row.move.rank}/${row.spot.totalLegal} · −${row.evLoss.toFixed(2)} pt`;
      axesList.appendChild(
        el('div', { className: 'st-axis-row' }, [
          el('div', { className: 'st-axis-head' }, [
            el('span', { className: 'st-axis-name', text: row.spot.pillarName }),
            el('span', { className: `st-axis-delta ${deltaCls}`, text: deltaLabel })
          ]),
          el('div', { className: 'st-axis-bar' }, [
            el('div', { className: `st-axis-fill ${tier}`, style: `width:${row.score}%` })
          ])
        ])
      );
    });
    card.appendChild(
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: ui.axesHeading }),
        axesList
      ])
    );

    // Biggest Leak / Zero Leak Card
    if (result.biggestLeak) {
      const leakSpot = result.biggestLeak.spot;
      card.appendChild(
        el('div', { className: 'st-leak-box' }, [
          el('h3', { text: ui.leakHeading(leakSpot.pillarName, result.biggestLeak.evLoss) }),
          el('p', { text: leakSpot.explain }),
          el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: solverHref(leakSpot),
              target: '_blank',
              rel: 'noopener',
              text: ui.fixSolverBtn
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: `../${leakSpot.article}/`,
              text: ui.guideBtn
            })
          ])
        ])
      );
    } else {
      card.appendChild(
        el('div', { className: 'st-leak-box is-clean' }, [
          el('h3', { text: ui.cleanHeading }),
          el('p', { text: ui.cleanBody }),
          el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: `${WEB_APP_URL}?mode=daily&lang=${lang}`,
              target: '_blank',
              rel: 'noopener',
              text: ui.dailySolverBtn
            })
          ])
        ])
      );
    }

    // All 8 Placements Review
    const reviewList = el('div', { className: 'st-review-list' });
    result.breakdown.forEach((row, idx) => {
      reviewList.appendChild(
        el('div', { className: 'st-review-item' }, [
          el('div', { className: 'st-review-meta' }, [
            el('strong', {
              text: `Q${idx + 1} · ${row.spot.pillarName} (#${row.move.rank}/${row.spot.totalLegal} · EV ${ofcSkillFmtSigned(row.move.ev)} · ${row.isBest ? '0.00 pt' : '−' + row.evLoss.toFixed(2) + ' pt'})`
            }),
            el('span', { text: `${ui.pickPrefix}${ofcSkillFormatMove(row.move, lang)}` }),
            !row.isBest ? el('span', { text: `${ui.bestPrefix}${ofcSkillFormatMove(row.bestMove, lang)}` }) : null
          ]),
          el('a', {
            className: 'btn btn-ghost btn-sm',
            href: solverHref(row.spot),
            target: '_blank',
            rel: 'noopener',
            text: ui.openInSolver
          })
        ])
      );
    });
    card.appendChild(
      el('details', { className: 'st-section-box st-review-details' }, [
        el('summary', { text: ui.reviewHeading }),
        reviewList
      ])
    );

    // App Conversion Box
    card.appendChild(
      el('div', { className: 'st-section-box', style: 'margin-bottom:0;' }, [
        el('h3', { text: ui.appBoxTitle }),
        el('p', { className: 'st-spot-sub', text: ui.appBoxDesc, style: 'margin-bottom:12px;' }),
        el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
          el('a', {
            className: 'btn btn-gold btn-sm',
            href: `${WEB_APP_URL}?mode=flat&lang=${lang}`,
            target: '_blank',
            rel: 'noopener',
            text: ui.appWebBtn
          }),
          el('a', {
            className: 'btn btn-ghost btn-sm',
            href: APP_STORE_URL,
            target: '_blank',
            rel: 'noopener',
            text: ui.appIosBtn
          })
        ])
      ])
    );

    card.appendChild(el('p', { className: 'st-disclaimer', text: ui.disclaimer }));

    root.replaceChildren(card);
    root.querySelector('.st-result-title').focus({ preventScroll: true });
    root.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  // Keep the app link as a fallback until this page can start the test in place.
  const button = el('button', {
    type: 'button',
    className: start.className,
    'data-skill-start': true,
    onClick: () => {
      if (intro.hidden) return;
      intro.hidden = true;
      root.hidden = false;
      renderQuestion(false);
      root.querySelector('.st-step-label').focus({ preventScroll: true });
      root.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, [...start.childNodes]);
  start.replaceWith(button);
})();
