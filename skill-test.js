// 5-Spot Interactive OFC Skill Test — App-Like Card Placement, Exact WASM Legal-Move Lookup,
// Total EV / Total ΔEV S–D Ranking & 1200x630 PNG Score Card Generator.

const OFC_SKILL_TEST_URLS = {
  ja: 'https://ofcoptimizer.com/ofc-skill-test/',
  en: 'https://ofcoptimizer.com/en/ofc-skill-test/',
  ru: 'https://ofcoptimizer.com/ru/ofc-skill-test/'
};

const OFC_SKILL_ROW_CAPS = { top: 3, middle: 5, bottom: 5 };
const OFC_SKILL_ROWS = ['top', 'middle', 'bottom'];

// Total ΔEV Loss cutoffs (across all 5 spots) for Rank S / A / B / C / D.
const OFC_SKILL_GRADE_THRESHOLDS = {
  S: 1.0,
  A: 3.5,
  B: 8.0,
  C: 18.0
};

const OFC_SKILL_SPOT_COPY = {
  'pro-d1-s1-01': {
    ja: {
      title: 'S1（基礎）：トップ A♣・ミドル 2♠ 4♥・ボトム JK 9♣。K♠・A♠・2♥ をどう置く？',
      sub: '2人卓・54枚 Ultimate・200pt・先手（OOP）・基礎ウォームアップ。3 枚から 2 枚を盤面へ配置しよう。',
      explain: '最善は A♠→トップ（AA ファンタジー確定）＋ 2♥→ミドル（22 完成、捨て K♠）で EV +31.39（FL 率 85.9%、ファウル率 14.1%）。ボトムに JK があるため、ミドルを確実にペアにしておけばファウルを大幅に抑えられます（K♠→ミドルにするとファウル率 39.7%・−14.57 pt 損）。',
      method: 'WASM ソルバー全 27 合法手（deep）・54枚 Ultimate · 200pt'
    },
    en: {
      title: 'S1 (Warm-Up): Top A♣ · Mid 2♠ 4♥ · Bot JK 9♣, dealt K♠ A♠ 2♥ — set your cards',
      sub: 'Heads-Up · 54-Card Ultimate · 200pt · OOP · Fundamentals warm-up. Place 2 cards and discard 1.',
      explain: 'Best move puts A♠ on Top (locking AA Fantasyland) and pairs 2♥ in the Middle (discard K♠): EV +31.39, 85.9% FL, 14.1% foul. With a Joker on Bottom, making a clean 22 in the Middle keeps foul risk low—putting K♠ in the Middle instead spikes fouls to 39.7% (−14.57 pt loss).',
      method: 'Web WASM Solver (all 27 legal moves, deep) · 54-Card Ultimate · 200pt'
    },
    ru: {
      title: 'S1 (разминка): Верх A♣ · Мид 2♠ 4♥ · Низ JK 9♣, пришли K♠ A♠ 2♥ — куда положить?',
      sub: '1-на-1 · 54 карты Ultimate · 200pt · OOP · базовая разминка. Положите 2 карты и сбросьте 1.',
      explain: 'Лучший ход — A♠ наверх (AA Фантазия) и 2♥ в середину под пару 22 (сброс K♠): EV +31.39, ФЛ 85.9%, фол 14.1%. С джокером внизу пара двоек в середине резко снижает риск фола (K♠ в середину поднимает фол до 39.7% и теряет −14.57 pt).',
      method: 'Веб-солвер WASM (все 27 легальных ходов, deep) · 54 карты Ultimate · 200pt'
    }
  },
  's1-kk-trap': {
    ja: {
      title: 'S1：トップに K♠、引き札に K♥・6♠・3♠。どこに置く？',
      sub: '2人卓・54枚 Ultimate・200pt・先手（OOP）。3 枚から 2 枚を盤面へ置き、残り 1 枚を捨てよう。',
      explain: '最善は 3♠・6♠ をボトムへ置いて K♥ を捨てる手（EV +3.18、ファウル率 19.5%）。ミドル・ボトムの土台がないまま K♥→トップで KK を早置きするとファウル率が 58.1% へ跳ね上がり −1.42 pt の損になります。',
      method: 'WASM ソルバー全 27 合法手（deep）・54枚 Ultimate · 200pt'
    },
    en: {
      title: 'S1: K♠ on Top, dealt K♥ 6♠ 3♠ — how do you place them?',
      sub: 'Heads-Up · 54-Card Ultimate · 200pt · OOP. Place 2 of the 3 cards on your board and discard 1.',
      explain: 'Best move is 3♠ & 6♠ to Bottom, discarding K♥ (EV +3.18, 19.5% foul). Making KK early on Top without Middle/Bottom foundation spikes foul risk to 58.1% and costs −1.42 pt EV.',
      method: 'Web WASM Solver (all 27 legal moves, deep) · 54-Card Ultimate · 200pt'
    },
    ru: {
      title: 'S1: K♠ наверху, пришли K♥ 6♠ 3♠ — куда положить карты?',
      sub: '1-на-1 · 54 карты Ultimate · 200pt · OOP. Положите 2 карты на доску и сбросьте 1.',
      explain: 'Лучший ход — 3♠ и 6♠ вниз со сбросом K♥ (EV +3.18, фол 19.5%). Ранняя пара KK наверху без опоры в середине и низу поднимает риск фола до 58.1% и теряет −1.42 pt EV.',
      method: 'Веб-солвер WASM (все 27 легальных ходов, deep) · 54 карты Ultimate · 200pt'
    }
  },
  'pro-d3-s2-11': {
    ja: {
      title: 'S2：トップに JK、引き札に Q♣・6♦・2♥。Q♣ は置く？ 捨てる？',
      sub: '2人卓・54枚 Ultimate・200pt・後手（IP）。ボトムは 9・7 のツーペア。2 枚を盤面へ配置しよう。',
      explain: '最善は 6♦ と 2♥ をミドルへ置き、Q♣ を捨てる手（EV +14.98、ファウル率 2.7%）。トップの 2 枠を空けておくことで KK・AA の上位ファンタジーを残せます（Q♣→トップは +12.95 で −2.03 pt 差）。',
      method: '終盤厳密計算（全 24 合法手）・54枚 Ultimate · 200pt'
    },
    en: {
      title: 'S2: Joker on Top, dealt Q♣ 6♦ 2♥ — place Q♣ or discard it?',
      sub: 'Heads-Up · 54-Card Ultimate · 200pt · IP. Bottom holds 9s & 7s two pair. Place 2 cards on your board.',
      explain: 'Best move puts 6♦ and 2♥ in the Middle and discards Q♣ (EV +14.98, 2.7% foul). Leaving two open Top slots preserves KK/AA Fantasyland equity (+2.03 pt over placing Q♣ on Top).',
      method: 'Exact S2 Solver (all 24 legal moves) · 54-Card Ultimate · 200pt'
    },
    ru: {
      title: 'S2: Джокер наверху, пришли Q♣ 6♦ 2♥ — ставить Q♣ или сбросить?',
      sub: '1-на-1 · 54 карты Ultimate · 200pt · IP. Внизу две пары 9 и 7. Разложите 2 карты на доску.',
      explain: 'Лучший ход — 6♦ и 2♥ в середину, а Q♣ в сброс (EV +14.98, фол 2.7%). Два пустых слота наверху сохраняют шансы на KK/AA Фантазию (+2.03 pt к постановке Q♣ наверх).',
      method: 'Точный расчёт S2 (все 24 легальных хода) · 54 карты Ultimate · 200pt'
    }
  },
  'pro-d2-s3-08': {
    ja: {
      title: 'S3：トップ Q♣・中段 3-4-5-6・下段 JJJ。K♥・7♥・JK はどう置く？',
      sub: '2人卓・54枚 Ultimate・200pt・先手（OOP）。JK はトップで QQ か、ボトムでフォーカードか？',
      explain: '最善は 7♥→ミドル（ストレート完成）＋ JK→ボトム（JJJJ フォーカード +10pt、捨て K♥）で EV +5.73（ファウル率 0.0%、FL 率 38.0%）。JK→トップで QQ を急ぐと、下段 JJJ が中段ストレートに負けてファウル率 58.1%・EV −0.54（−6.27 pt 損）へ転落します。',
      method: '終盤厳密計算（全 21 合法手）・54枚 Ultimate · 200pt'
    },
    en: {
      title: 'S3: Top Q♣ · Mid 3-4-5-6 · Bot JJJ, dealt K♥ 7♥ JK — where does the Joker go?',
      sub: 'Heads-Up · 54-Card Ultimate · 200pt · OOP. Put JK on Top for QQ or on Bottom for Quads?',
      explain: 'Best move completes the Middle straight (7♥) and puts JK on Bottom for JJJJ Quads (+10 royalty, discard K♥): EV +5.73, 0.0% foul, 38.0% FL. Slamming JK on Top leaves Bottom trips behind the Middle straight—58.1% foul and EV −0.54 (−6.27 pt loss).',
      method: 'Exact S3 Solver (all 21 legal moves) · 54-Card Ultimate · 200pt'
    },
    ru: {
      title: 'S3: Верх Q♣ · Мид 3-4-5-6 · Низ JJJ, пришли K♥ 7♥ JK — куда джокера?',
      sub: '1-на-1 · 54 карты Ultimate · 200pt · OOP. Поставить JK наверх под QQ или вниз в каре?',
      explain: 'Лучший ход — 7♥ в середину (стрит) и JK вниз в каре валетов (+10, сброс K♥): EV +5.73, фол 0.0%, FL 38.0%. Если поставить JK наверх, сет внизу проигрывает стриту в середине — фол взлетает до 58.1%, EV −0.54 (−6.27 pt).',
      method: 'Точный расчёт S3 (все 21 легальный ход) · 54 карты Ultimate · 200pt'
    }
  },
  's4-ultimate-quads-scoop': {
    ja: {
      title: 'S4（最終手）：トップ Q♦・6♠、下段 TTT。JK・A♦・3♣ でどう締める？',
      sub: '2人卓・54枚 Ultimate・200pt・後手（IP）・最終ストリート。相手は配置完了済み。QQ FL か、フォーカード＋スクープか？',
      explain: '最善は A♦→トップ＋JK→ボトム（捨て 3♣）で EV +12.00（TTTT フォーカード +10pt＋3段全勝スクープ +6pt）。54枚 Ultimate（200pt）では QQ の FL 価値が +2.71 pt と軽いため、JK→トップで QQ FL を確定する手は +6.71（−5.29 pt 損）にとどまります。',
      method: '最終ストリート全 6 合法手厳密評価・54枚 Ultimate · 200pt'
    },
    en: {
      title: 'S4 (Final Draw): Top Q♦ 6♠ · Bot TTT, dealt JK A♦ 3♣ — finish the hand',
      sub: 'Heads-Up · 54-Card Ultimate · 200pt · IP · Final street. Opponent is done. Lock QQ FL or take Quads + Scoop?',
      explain: 'Best move puts A♦ on Top and JK on Bottom (discard 3♣) for EV +12.00 (TTTT Quads +10 royalty & 3-row scoop). In 54-card Ultimate at 200pt, QQ FL is only worth +2.71 pt, so putting JK on Top for QQ FL drops to +6.71 (−5.29 pt loss).',
      method: 'Exact Final-Street Evaluation (all 6 legal moves) · 54-Card Ultimate · 200pt'
    },
    ru: {
      title: 'S4 (финал): Верх Q♦ 6♠ · Низ TTT, пришли JK A♦ 3♣ — закройте доску',
      sub: '1-на-1 · 54 карты Ultimate · 200pt · IP · последняя улица. Соперник закрыл доску. Фантазия QQ или каре со скупом?',
      explain: 'Лучший ход — A♦ наверх и JK вниз (сброс 3♣) с EV +12.00 (каре десяток +10 и скуп по всем линиям). В 54-карточном Ultimate на 200pt Фантазия QQ стоит лишь +2.71 pt, поэтому JK наверх даёт только +6.71 (−5.29 pt потери).',
      method: 'Точный перебор всех 6 легальных ходов · 54 карты Ultimate · 200pt'
    }
  }
};

const OFC_SKILL_UI = {
  ja: {
    pillars: {
      's1-warmup': 'S1 基本：AA FL＋ミドル22',
      's1-foundation': 'S1 土台構築',
      'joker-slots': 'S2 JK・上段枠管理',
      'quads-vs-foul': 'S3 フォーカード vs ファウル罠',
      'ultimate-endgame': 'S4 最終手：QQ FL vs スクープ'
    },
    pillarShort: {
      's1-warmup': 'S1基本',
      's1-foundation': 'S1土台',
      'joker-slots': 'S2 JK',
      'quads-vs-foul': 'S3罠',
      'ultimate-endgame': 'S4終盤'
    },
    grades: {
      S: { title: 'ソルバー級（ランク S）', summary: '全 5 問のトータル ΔEV ロスが 1.00 pt 以内。54枚 Ultimate（200pt）の序盤から最終手まで実戦最強レベルの判断力です。' },
      A: { title: '上級レギュラー（ランク A）', summary: 'トータル EV の取りこぼしが非常に少なく、高い精度で最適手に迫っています。最大のリークを 1 つ潰せば S ランクです。' },
      B: { title: '実戦中級（ランク B）', summary: '大きなファウル事故は避けられていますが、ジョーカー枠や終盤の FL vs ロイヤリティ判断で合計数点分の期待値を取りこぼしています。' },
      C: { title: '改善余地あり（ランク C）', summary: '中終盤の数スポットで大きめの期待値ロスが発生しています。下の弱点スポットをソルバーで復習すると一気に伸びます。' },
      D: { title: '基礎固めフェーズ（ランク D）', summary: 'ファウル回避や土台作りの見直しで大幅に EV が改善する段階です。まずは最大の失点局面から確認しましょう。' }
    },
    deck52: '52枚・ジョーカーなし',
    deck54: '54枚・ジョーカー2枚',
    stack200: '200pt スタック',
    stackInf: 'スタック無制限',
    streetTag: (s) => `ストリート${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `問題 ${i} / ${n}`,
    runningEv: (loss) => `累計 ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: '相手の公開盤面',
    oppBoard1: '相手 1 の盤面',
    oppBoard2: '相手 2 の盤面',
    yourBoard: 'あなたの盤面（タップまたはドラッグで配置）',
    boardLocked: '確定済みの盤面',
    hintSelect: (card) => `${card} を選択中 → 置きたい段をタップ`,
    hintReady: '2 枚配置完了！ 確定してソルバー採点しよう',
    hintPickCard: '下の引き札を選んで配置しよう',
    rowTop: 'トップ',
    rowMid: 'ミドル',
    rowBot: 'ボトム',
    drawLabel: (left) => (left > 0 ? `今回の引き札（残り ${left} 枚配置）` : '今回の引き札（配置済み）'),
    drawDone: '2 枚配置完了（置いたカードをタップで戻せます）',
    discardTitle: '捨て札',
    discardEmpty: '自動 / タップ',
    knownDiscards: '既知の捨て札',
    confirmBtn: 'この配置で確定する',
    resetBtn: '配置をリセット',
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
    resultKicker: '5 問 OFC 実力診断 · トータル EV レポート',
    totalEvPill: (u, opt) => `合計 EV ${u} / 最適 ${opt}`,
    totalLossPill: (loss) => `トータル ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    optimalCountPill: (ok, n) => `#1 一致 ${ok} / ${n}`,
    rubricLabels: ['S ≤1.0pt', 'A ≤3.5pt', 'B ≤8.0pt', 'C ≤18pt', 'D >18pt'],
    axesHeading: '5 問トータル EV 内訳',
    leakHeading: (pillar, loss) => `最大のリーク：${pillar}（ΔEV −${loss.toFixed(2)} pt）`,
    cleanHeading: 'リークなし：全 5 問でソルバー #1 最善手',
    cleanBody: '全 5 問のトータル ΔEV ロス 0.00 pt！ 次は毎日更新の「今日の 1 問」や、自分の実戦ハンド解析に挑戦してみよう。',
    fixSolverBtn: 'この弱点スポットをソルバーで開く ↗',
    dailySolverBtn: '今日の 1 問（毎日無料）に挑戦 ↗',
    guideBtn: '対応する攻略ガイドを読む →',
    cardHeading: '共有用スコアカード（PNG 1200×630）',
    cardHint: '画像を保存して X・Discord・LINE にそのまま添付できます。',
    downloadPng: 'スコアカードを PNG 保存',
    shareX: 'X で結果をシェア',
    copyResult: '結果テキストをコピー',
    copied: '結果テキストをコピーしました',
    copyManual: '下のテキストを手動でコピーしてください',
    retryBtn: '最初からやり直す',
    reviewHeading: '全 5 問の配置振り返り',
    openInSolver: 'ソルバーで開く ↗',
    pickPrefix: 'あなたの配置：',
    bestPrefix: '最善手：',
    discShort: '捨',
    disclaimer: '※ ランク（S〜D）は、54枚 Ultimate（200pt・2人卓）5 局面における合計 ΔEV ロス（S ≤ 1.00 / A ≤ 3.50 / B ≤ 8.00 / C ≤ 18.00 / D > 18.00 pt）に基づく目安であり、実戦の長期勝率を保証するものではありません。各局面の全合法手（計 105 通り）を Web 版と同一の WASM ソルバーで事前計算しています。',
    appBoxTitle: '自分の実戦ハンドも同じ操作感で毎日無料解析',
    appBoxDesc: '登録不要の Web 版・オフライン動作の iPhone アプリで、通常ハンド解析（1 日 1 回無料）・AI 1 局レビュー（1 日 1 局無料）・今日の 1 問が使えます。',
    appWebBtn: 'Web ソルバーを開く ↗',
    appIosBtn: 'iPhone アプリ（App Store）↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasTotalEv: (u, opt) => `Total EV ${u} / ${opt}`,
    canvasTotalDelta: (loss) => `Total ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    canvasLeakLabel: '最大のリーク',
    canvasCleanLabel: '全問 #1 最善手 · 0.00 PT LOSS',
    canvasFootNote: '54枚 Ultimate · 200pt · 全 105 合法手 WASM ソルバー採点（トータル ΔEV 判定）',
    canvasShortUrl: 'ofcoptimizer.com/ofc-skill-test/'
  },
  en: {
    pillars: {
      's1-warmup': 'S1 Basics: AA FL + Mid 22',
      's1-foundation': 'S1 Foundation',
      'joker-slots': 'S2 Joker & Top Slots',
      'quads-vs-foul': 'S3 Quads vs Foul Trap',
      'ultimate-endgame': 'S4 Endgame: QQ FL vs Scoop'
    },
    pillarShort: {
      's1-warmup': 'S1 Basic',
      's1-foundation': 'S1 Base',
      'joker-slots': 'S2 JK',
      'quads-vs-foul': 'S3 Trap',
      'ultimate-endgame': 'S4 End'
    },
    grades: {
      S: { title: 'Solver-Level (Rank S)', summary: 'Under 1.00 pt total EV loss across all five 54-card Ultimate (200pt) streets. Sharp, disciplined placement from Street 1 to the final draw.' },
      A: { title: 'Sharp Regular (Rank A)', summary: 'Very low total EV loss across the 5 spots. Plugging your single biggest leak brings you right to Rank S.' },
      B: { title: 'Solid Grinder (Rank B)', summary: 'Clean foul discipline overall, with a few points of EV left on the table in Joker slots, FL vs royalty tradeoffs, or early structure.' },
      C: { title: 'Developing Player (Rank C)', summary: 'Noticeable EV leaks surfaced across key mid/late streets. Review your biggest leak in the solver below for the fastest gain.' },
      D: { title: 'Foundation Stage (Rank D)', summary: 'Huge upside ahead—tightening foul prevention and row structure will lift your total EV right away.' }
    },
    deck52: '52 cards · no jokers',
    deck54: '54 cards · two jokers',
    stack200: '200pt stack',
    stackInf: 'No stack cap',
    streetTag: (s) => `Street ${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `Spot ${i} / ${n}`,
    runningEv: (loss) => `Running ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: 'Opponent Board',
    oppBoard1: 'Opponent 1 Board',
    oppBoard2: 'Opponent 2 Board',
    yourBoard: 'Your Board (tap or drag cards to place)',
    boardLocked: 'Locked Board',
    hintSelect: (card) => `${card} selected → tap a row to place`,
    hintReady: '2 cards placed! Confirm to grade with the solver',
    hintPickCard: 'Select a dealt card below to place',
    rowTop: 'Top',
    rowMid: 'Mid',
    rowBot: 'Bot',
    drawLabel: (left) => (left > 0 ? `Dealt Cards (place ${left} more)` : 'Dealt Cards (all placed)'),
    drawDone: '2 placed (tap any gold-bordered card to pull back)',
    discardTitle: 'Discard',
    discardEmpty: 'Auto / Tap',
    knownDiscards: 'Known Discards',
    confirmBtn: 'Confirm Placement',
    resetBtn: 'Reset Cards',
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
    resultKicker: '5-Spot OFC Skill Test · Total EV Report',
    totalEvPill: (u, opt) => `Total EV ${u} / Opt ${opt}`,
    totalLossPill: (loss) => `Total ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    optimalCountPill: (ok, n) => `#1 Optimal ${ok} / ${n}`,
    rubricLabels: ['S ≤1.0pt', 'A ≤3.5pt', 'B ≤8.0pt', 'C ≤18pt', 'D >18pt'],
    axesHeading: '5-Spot Total EV Breakdown',
    leakHeading: (pillar, loss) => `Biggest Leak: ${pillar} (ΔEV −${loss.toFixed(2)} pt)`,
    cleanHeading: 'Zero Leaks: #1 Solver Move on All 5 Spots',
    cleanBody: '0.00 pt total EV loss across all five streets. Keep your streak going on Today’s Daily Spot or test your own hands in the solver.',
    fixSolverBtn: 'Open Weakest Spot in Solver ↗',
    dailySolverBtn: 'Play Today’s Daily Spot (Free) ↗',
    guideBtn: 'Read Matching Strategy Guide →',
    cardHeading: 'Shareable Score Card (PNG 1200×630)',
    cardHint: 'Download the PNG to attach directly to X, Discord, Telegram, or poker forums.',
    downloadPng: 'Save Score Card PNG',
    shareX: 'Share Result on X',
    copyResult: 'Copy Result Text',
    copied: 'Result text copied',
    copyManual: 'Copy the text below manually',
    retryBtn: 'Retake Test',
    reviewHeading: 'All 5 Placements Reviewed',
    openInSolver: 'Open in Solver ↗',
    pickPrefix: 'Your play: ',
    bestPrefix: 'Best: ',
    discShort: 'disc',
    disclaimer: 'Note: Rank (S–D) is determined by total ΔEV loss across these 5 54-card Ultimate (200pt, HU) spots (S ≤ 1.00 / A ≤ 3.50 / B ≤ 8.00 / C ≤ 18.00 / D > 18.00 pt), not measured live winrate. Every legal placement (105 moves total) is precomputed by the same Web WASM solver.',
    appBoxTitle: 'Analyze your own hands free every day',
    appBoxDesc: 'Same board workflow on Web (no signup) and offline iPhone app: 1 free hand solve, 1 AI full-hand review, and a new Daily Spot daily.',
    appWebBtn: 'Open Web Solver ↗',
    appIosBtn: 'iPhone App (App Store) ↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasTotalEv: (u, opt) => `Total EV ${u} / ${opt}`,
    canvasTotalDelta: (loss) => `Total ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    canvasLeakLabel: 'BIGGEST LEAK',
    canvasCleanLabel: 'ALL 5 OPTIMAL · 0.00 PT LOSS',
    canvasFootNote: '54-Card Ultimate · 200pt · All 105 legal placements graded via WASM solver',
    canvasShortUrl: 'ofcoptimizer.com/en/ofc-skill-test/'
  },
  ru: {
    pillars: {
      's1-warmup': 'S1 База: AA ФЛ + 22 в мид',
      's1-foundation': 'S1 Опора',
      'joker-slots': 'S2 Джокер и верх',
      'quads-vs-foul': 'S3 Каре против фола',
      'ultimate-endgame': 'S4 Финал: QQ FL vs скуп'
    },
    pillarShort: {
      's1-warmup': 'S1 Разм',
      's1-foundation': 'S1 Опора',
      'joker-slots': 'S2 JK',
      'quads-vs-foul': 'S3 Каре',
      'ultimate-endgame': 'S4 Фин'
    },
    grades: {
      S: { title: 'Уровень солвера (Ранг S)', summary: 'Суммарная потеря EV не выше 1.00 pt за все 5 спотов 54-карточного Ultimate (200pt). Точная игра от улицы 1 до финала.' },
      A: { title: 'Сильный регуляр (Ранг A)', summary: 'Минимальная потеря EV на дистанции 5 задач. Устраните главный лик — и вы в ранге S.' },
      B: { title: 'Уверенный игрок (Ранг B)', summary: 'Хороший контроль фолов, но в слотах под джокера или выборе между QQ FL и бонусами уходит несколько очков EV.' },
      C: { title: 'Есть над чем работать (Ранг C)', summary: 'На средних и поздних улицах заметны потери EV. Разберите самый дорогой спот в солвере ниже.' },
      D: { title: 'Базовый уровень (Ранг D)', summary: 'Большой запас роста: защита от фола и порядок сборки линий быстро поднимут итоговый EV.' }
    },
    deck52: '52 карты · без джокеров',
    deck54: '54 карты · два джокера',
    stack200: 'Стек 200pt',
    stackInf: 'Стек без ограничения',
    streetTag: (s) => `Улица ${s.street} · ${s.players === 3 ? '3-Way' : 'HU'} · ${s.position.toUpperCase()} · ${s.preset === 'stack200' ? '200pt ' : ''}${s.rule[0].toUpperCase() + s.rule.slice(1)}`,
    stepFmt: (i, n) => `Спот ${i} / ${n}`,
    runningEv: (loss) => `Итого ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    oppBoard: 'Доска соперника',
    oppBoard1: 'Доска соперника 1',
    oppBoard2: 'Доска соперника 2',
    yourBoard: 'Ваша доска (нажмите на ряд или перетащите карту)',
    boardLocked: 'Доска зафиксирована',
    hintSelect: (card) => `Выбрана ${card} → нажмите на бокс`,
    hintReady: '2 карты на доске! Подтвердите ход для оценки солвера',
    hintPickCard: 'Выберите карту из раздачи ниже',
    rowTop: 'Верх',
    rowMid: 'Мид',
    rowBot: 'Низ',
    drawLabel: (left) => (left > 0 ? `Пришли карты (положите ещё ${left})` : 'Пришли карты (разложены)'),
    drawDone: '2 карты на доске (нажмите на золотую карту, чтобы вернуть)',
    discardTitle: 'Сброс',
    discardEmpty: 'Авто / тап',
    knownDiscards: 'Известные сбросы',
    confirmBtn: 'Подтвердить раскладку',
    resetBtn: 'Сбросить карты',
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
    resultKicker: 'Тест уровня OFC из 5 задач · Итоговый EV',
    totalEvPill: (u, opt) => `Итого EV ${u} / Опт ${opt}`,
    totalLossPill: (loss) => `Общий ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    optimalCountPill: (ok, n) => `#1 ходов ${ok} / ${n}`,
    rubricLabels: ['S ≤1.0pt', 'A ≤3.5pt', 'B ≤8.0pt', 'C ≤18pt', 'D >18pt'],
    axesHeading: 'Профиль EV по 5 спотам',
    leakHeading: (pillar, loss) => `Главный лик: ${pillar} (ΔEV −${loss.toFixed(2)} pt)`,
    cleanHeading: 'Без ликов: #1 ход солвера во всех 5 спотах',
    cleanBody: 'Суммарная потеря EV равна 0.00 pt! Продолжайте в ежедневной «Задаче дня» или разберите свою раздачу.',
    fixSolverBtn: 'Открыть слабый спот в солвере ↗',
    dailySolverBtn: 'Решить Задачу дня (бесплатно) ↗',
    guideBtn: 'Открыть гайд по этой теме →',
    cardHeading: 'Карточка результата (PNG 1200×630)',
    cardHint: 'Сохраните PNG и отправьте в Telegram, Discord, X или на GipsyTeam.',
    downloadPng: 'Скачать карточку PNG',
    shareX: 'Поделиться в X',
    copyResult: 'Скопировать результат',
    copied: 'Текст результата скопирован',
    copyManual: 'Скопируйте текст ниже вручную',
    retryBtn: 'Пройти заново',
    reviewHeading: 'Разбор всех 5 раскладок',
    openInSolver: 'Открыть в солвере ↗',
    pickPrefix: 'Ваш ход: ',
    bestPrefix: 'Лучший: ',
    discShort: 'сброс',
    disclaimer: 'Примечание: ранг (S–D) рассчитывается по суммарной потере ΔEV на 5 спотах 54-карточного Ultimate (200pt, HU: S ≤ 1.00 / A ≤ 3.50 / B ≤ 8.00 / C ≤ 18.00 / D > 18.00 pt) и не измеряет дистанционный винрейт. Все 105 легальных ходов предварительно просчитаны тем же веб-солвером WASM.',
    appBoxTitle: 'Разбирайте свои раздачи бесплатно каждый день',
    appBoxDesc: 'Та же удобная раскладка в браузере без регистрации и офлайн на iPhone: 1 расчёт улицы, 1 ИИ-разбор раздачи и Задача дня каждый день.',
    appWebBtn: 'Открыть веб-солвер ↗',
    appIosBtn: 'Приложение для iPhone ↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasTotalEv: (u, opt) => `Total EV ${u} / ${opt}`,
    canvasTotalDelta: (loss) => `Total ΔEV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    canvasLeakLabel: 'ГЛАВНЫЙ ЛИК',
    canvasCleanLabel: '5/5 ОПТИМАЛЬНО · 0.00 PT LOSS',
    canvasFootNote: '54 карты Ultimate · 200pt · оценка всех 105 ходов WASM-солвера (по ΔEV)',
    canvasShortUrl: 'ofcoptimizer.com/ru/ofc-skill-test/'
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
  return `t:${top.join(',')}|m:${middle.join(',')}|b:${bottom.join(',')}|d:${discard}`;
}

function ofcSkillCreateEmptyDraft() {
  return { placed: { top: [], middle: [], bottom: [] }, explicitDiscard: null };
}

function ofcSkillDraftSummary(spot, draft) {
  const placedSet = new Set([...draft.placed.top, ...draft.placed.middle, ...draft.placed.bottom]);
  const placedCount = placedSet.size;
  const remaining = spot.draw.filter((c) => !placedSet.has(c) && c !== draft.explicitDiscard);
  const autoDiscard = !draft.explicitDiscard && placedCount === 2 && remaining.length === 1 ? remaining[0] : null;
  const resolvedDiscard = draft.explicitDiscard || autoDiscard;
  const visibleDraw = autoDiscard ? [] : remaining;
  const ready = placedCount === 2 && resolvedDiscard !== null;
  return { placedCount, remaining, autoDiscard, resolvedDiscard, visibleDraw, ready };
}

function ofcSkillCanPlaceInRow(spot, draft, row) {
  const summary = ofcSkillDraftSummary(spot, draft);
  if (summary.placedCount >= 2) return false;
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
  if (nextCount >= 2) return draft;
  if (spot.board[row].length + next.placed[row].length >= OFC_SKILL_ROW_CAPS[row]) return draft;
  next.placed[row].push(card);
  return next;
}

function ofcSkillSetDiscard(spot, draft, card) {
  if (!spot.draw.includes(card)) return draft;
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
  return OFC_SKILL_SPOTS_DATA.map((raw) => {
    const sc = OFC_SKILL_SPOT_COPY[raw.id][safeLang];
    const movesByKey = new Map(raw.moves.map((m) => [m.key, m]));
    return {
      ...raw,
      streetNumber: raw.street,
      flRule: raw.rule,
      stackParam: raw.preset === 'stack200' ? '200' : raw.preset === 'stack100' ? '100' : raw.preset === 'stack50' ? '50' : 'inf',
      myBoard: { top: raw.board.top, mid: raw.board.middle, bot: raw.board.bottom },
      oppBoard: { top: raw.opp.top, mid: raw.opp.middle, bot: raw.opp.bottom },
      oppBoard2: raw.opp2 ? { top: raw.opp2.top, mid: raw.opp2.middle, bot: raw.opp2.bottom } : null,
      pillarName: ui.pillars[raw.pillarKey],
      pillarShort: ui.pillarShort[raw.pillarKey],
      deck: raw.useJokers ? ui.deck54 : ui.deck52,
      stack: raw.preset === 'stack200' ? ui.stack200 : ui.stackInf,
      streetLabel: ui.streetTag(raw),
      title: sc.title,
      sub: sc.sub,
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
  return `${parts.join(', ')} (${ui.discShort} ${ofcSkillFormatCard(move.discard)})`;
}

function ofcSkillGradeFromTotalLoss(totalLoss) {
  if (totalLoss <= OFC_SKILL_GRADE_THRESHOLDS.S) return 'S';
  if (totalLoss <= OFC_SKILL_GRADE_THRESHOLDS.A) return 'A';
  if (totalLoss <= OFC_SKILL_GRADE_THRESHOLDS.B) return 'B';
  if (totalLoss <= OFC_SKILL_GRADE_THRESHOLDS.C) return 'C';
  return 'D';
}

function ofcSkillEvaluateAll(spots, chosenMoves) {
  let userTotalEv = 0;
  let optimalTotalEv = 0;
  let totalLoss = 0;
  let optimalCount = 0;

  const breakdown = spots.map((spot, idx) => {
    const move = chosenMoves[idx] || spot.bestMove;
    const bestMove = spot.bestMove;
    const isBest = move.rank === 1;
    const evLoss = Math.max(0, Number((bestMove.ev - move.ev).toFixed(2)));
    const avoidableFoul = !isBest && move.foul === 100 && bestMove.foul < 100;

    userTotalEv = Number((userTotalEv + move.ev).toFixed(2));
    optimalTotalEv = Number((optimalTotalEv + bestMove.ev).toFixed(2));
    totalLoss = Number((totalLoss + evLoss).toFixed(2));
    if (isBest) optimalCount += 1;

    const score = isBest
      ? 100
      : avoidableFoul
        ? 10
        : Math.max(15, Math.round(100 - Math.min(85, evLoss * 11)));

    return {
      spot,
      move,
      bestMove,
      isBest,
      evLoss,
      avoidableFoul,
      score
    };
  });

  const grade = ofcSkillGradeFromTotalLoss(totalLoss);

  let biggestLeak = null;
  for (const row of breakdown) {
    if (row.evLoss > 0 && (!biggestLeak || row.evLoss > biggestLeak.evLoss)) {
      biggestLeak = row;
    }
  }

  return {
    grade,
    userTotalEv,
    optimalTotalEv,
    totalLoss,
    optimalCount,
    total: spots.length,
    biggestLeak,
    breakdown
  };
}

function ofcSkillFmtSigned(v) {
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}pt`;
}

function ofcSkillShareText(lang, result) {
  const safeLang = OFC_SKILL_UI[lang] ? lang : 'en';
  const url = OFC_SKILL_TEST_URLS[safeLang];
  const lossStr = result.totalLoss === 0 ? '0.00' : '-' + result.totalLoss.toFixed(2);
  const marks = result.breakdown.map((r) => `#${r.move.rank}`).join(' / ');
  if (safeLang === 'ja') {
    const leak = result.biggestLeak
      ? `最大のリーク：${result.biggestLeak.spot.pillarName}（-${result.biggestLeak.evLoss.toFixed(2)}pt）`
      : '全 5 問 #1 最善手（リークなし）';
    return [
      `5問 OFC 実力診断：ランク ${result.grade}｜合計 EV ${ofcSkillFmtSigned(result.userTotalEv)} / 最適 ${ofcSkillFmtSigned(result.optimalTotalEv)}（トータル ΔEV ${lossStr}pt）`,
      `各問順位：[${marks}]`,
      leak,
      url
    ].join('\n');
  }
  if (safeLang === 'ru') {
    const leak = result.biggestLeak
      ? `Главный лик: ${result.biggestLeak.spot.pillarName} (-${result.biggestLeak.evLoss.toFixed(2)} pt)`
      : 'Все 5 спотов — #1 ход солвера (без ликов)';
    return [
      `Тест уровня OFC (5 спотов): Ранг ${result.grade} | Итого EV ${ofcSkillFmtSigned(result.userTotalEv)} / ${ofcSkillFmtSigned(result.optimalTotalEv)} (ΔEV ${lossStr} pt)`,
      `Места: [${marks}]`,
      leak,
      url
    ].join('\n');
  }
  const leak = result.biggestLeak
    ? `Biggest leak: ${result.biggestLeak.spot.pillarName} (-${result.biggestLeak.evLoss.toFixed(2)} pt)`
    : 'All 5 spots #1 optimal (Zero leaks)';
  return [
    `5-Spot OFC Skill Test: Rank ${result.grade} | Total EV ${ofcSkillFmtSigned(result.userTotalEv)} / ${ofcSkillFmtSigned(result.optimalTotalEv)} (Total ΔEV ${lossStr} pt)`,
    `Ranks: [${marks}]`,
    leak,
    url
  ].join('\n');
}

function ofcSkillShareXUrl(lang, result) {
  const safeLang = OFC_SKILL_UI[lang] ? lang : 'en';
  const url = OFC_SKILL_TEST_URLS[safeLang];
  const lossStr = result.totalLoss === 0 ? '0.00' : '-' + result.totalLoss.toFixed(2);
  const textByLang = {
    ja: `実際にカードを置いて挑む「5問 OFC 実力診断」の結果は【ランク ${result.grade}】合計 EV ${ofcSkillFmtSigned(result.userTotalEv)}（トータル ΔEV ${lossStr}pt）でした！あなたは何ランク？`,
    en: `I scored Rank ${result.grade} (Total EV ${ofcSkillFmtSigned(result.userTotalEv)}, Total ΔEV ${lossStr} pt) on the playable 5-Spot OFC Skill Test. What rank do you get?`,
    ru: `Мой результат в интерактивном тесте OFC (5 спотов): Ранг ${result.grade}, Итого EV ${ofcSkillFmtSigned(result.userTotalEv)} (ΔEV ${lossStr} pt). Какой ранг у вас?`
  };
  return `https://x.com/intent/tweet?text=${encodeURIComponent(textByLang[safeLang])}&url=${encodeURIComponent(url)}`;
}

function ofcSkillRenderCardCanvas(canvas, lang, result) {
  const safeLang = OFC_SKILL_UI[lang] ? lang : 'en';
  const ui = OFC_SKILL_UI[safeLang];
  const gradeInfo = ui.grades[result.grade];
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gradePalette = {
    S: { main: '#f5d061', glow: 'rgba(234, 179, 8, 0.28)', bg: 'rgba(234, 179, 8, 0.14)' },
    A: { main: '#34d399', glow: 'rgba(52, 211, 153, 0.24)', bg: 'rgba(52, 211, 153, 0.14)' },
    B: { main: '#60a5fa', glow: 'rgba(96, 165, 250, 0.24)', bg: 'rgba(96, 165, 250, 0.14)' },
    C: { main: '#fbbf24', glow: 'rgba(251, 191, 36, 0.22)', bg: 'rgba(251, 191, 36, 0.13)' },
    D: { main: '#f87171', glow: 'rgba(248, 113, 113, 0.22)', bg: 'rgba(248, 113, 113, 0.13)' }
  }[result.grade];

  const fontSans = '-apple-system, BlinkMacSystemFont, "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Inter", "Segoe UI", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace';

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, W, H);

  const rad = ctx.createRadialGradient(260, 220, 20, 260, 220, 440);
  rad.addColorStop(0, gradePalette.glow);
  rad.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#eab308');
  topGrad.addColorStop(0.5, gradePalette.main);
  topGrad.addColorStop(1, '#eab308');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 6);

  roundRect(28, 28, W - 56, H - 56, 24);
  ctx.fillStyle = '#111115';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2b2b36';
  ctx.stroke();

  // Header
  ctx.fillStyle = '#eab308';
  ctx.font = `800 22px ${fontSans}`;
  ctx.fillText('OFC OPTIMIZER', 64, 82);

  ctx.fillStyle = '#9b9ba8';
  ctx.font = `700 17px ${fontMono}`;
  ctx.textAlign = 'right';
  ctx.fillText(ui.canvasHeader, W - 64, 82);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#262630';
  ctx.fillRect(64, 104, W - 128, 1);

  // Left Column — Rank Emblem + Total EV + Total ΔEV
  roundRect(64, 134, 376, 392, 20);
  ctx.fillStyle = '#16161c';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2e2e3b';
  ctx.stroke();

  roundRect(162, 162, 180, 170, 28);
  ctx.fillStyle = gradePalette.bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = gradePalette.main;
  ctx.stroke();

  ctx.fillStyle = gradePalette.main;
  ctx.textAlign = 'center';
  ctx.font = `900 104px ${fontSans}`;
  ctx.fillText(result.grade, 252, 266);

  ctx.font = `700 16px ${fontMono}`;
  ctx.fillText(ui.canvasRankLabel, 252, 308);

  ctx.fillStyle = '#f5f5f7';
  ctx.font = `800 22px ${fontSans}`;
  ctx.fillText(gradeInfo.title, 252, 376, 344);

  ctx.fillStyle = '#e4e4ec';
  ctx.font = `700 18px ${fontMono}`;
  ctx.fillText(
    ui.canvasTotalEv(ofcSkillFmtSigned(result.userTotalEv), ofcSkillFmtSigned(result.optimalTotalEv)),
    252,
    426,
    344
  );

  ctx.fillStyle = result.totalLoss <= 1.0 ? '#34d399' : result.totalLoss <= 8.0 ? '#f5d061' : '#f87171';
  ctx.font = `800 20px ${fontMono}`;
  ctx.fillText(ui.canvasTotalDelta(result.totalLoss), 252, 466, 344);

  ctx.fillStyle = '#9b9ba8';
  ctx.font = `700 15px ${fontMono}`;
  ctx.fillText(ui.optimalCountPill(result.optimalCount, result.total), 252, 502, 344);
  ctx.textAlign = 'left';

  // Right Column — 5-Spot Breakdown Bars
  const rightX = 474;
  const rightW = W - rightX - 64;

  ctx.fillStyle = '#f5d061';
  ctx.font = `800 19px ${fontSans}`;
  ctx.fillText(ui.axesHeading, rightX, 162);

  result.breakdown.forEach((row, idx) => {
    const y = 192 + idx * 54;
    ctx.fillStyle = '#f5f5f7';
    ctx.font = `700 16.5px ${fontSans}`;
    const prefix = row.isBest ? '✓ ' : '△ ';
    ctx.fillText(prefix + row.spot.pillarName, rightX, y, rightW - 190);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.isBest ? '#34d399' : row.evLoss <= 2.5 ? '#f5d061' : '#f87171';
    ctx.font = `700 16px ${fontMono}`;
    const deltaLabel = row.isBest
      ? `#1/${row.spot.totalLegal} · 0.00 pt`
      : `#${row.move.rank}/${row.spot.totalLegal} · −${row.evLoss.toFixed(2)} pt`;
    ctx.fillText(deltaLabel, rightX + rightW, y);
    ctx.textAlign = 'left';

    roundRect(rightX, y + 12, rightW, 12, 6);
    ctx.fillStyle = '#1d1d26';
    ctx.fill();

    const fillW = Math.max(18, Math.round((rightW * row.score) / 100));
    roundRect(rightX, y + 12, fillW, 12, 6);
    ctx.fillStyle = row.isBest ? '#34d399' : row.evLoss <= 2.5 ? '#eab308' : '#f87171';
    ctx.fill();
  });

  // Leak / Zero-Leak Callout
  const leakY = 462;
  roundRect(rightX, leakY, rightW, 64, 14);
  ctx.fillStyle = result.biggestLeak ? 'rgba(234, 179, 8, 0.10)' : 'rgba(52, 211, 153, 0.10)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = result.biggestLeak ? 'rgba(234, 179, 8, 0.45)' : 'rgba(52, 211, 153, 0.45)';
  ctx.stroke();

  if (result.biggestLeak) {
    ctx.fillStyle = '#f5d061';
    ctx.font = `800 13px ${fontMono}`;
    ctx.fillText(ui.canvasLeakLabel, rightX + 18, leakY + 24);
    ctx.fillStyle = '#f5f5f7';
    ctx.font = `700 18px ${fontSans}`;
    ctx.fillText(
      `${result.biggestLeak.spot.pillarName}  (−${result.biggestLeak.evLoss.toFixed(2)} pt EV)`,
      rightX + 18,
      leakY + 49,
      rightW - 36
    );
  } else {
    ctx.fillStyle = '#34d399';
    ctx.font = `800 18px ${fontSans}`;
    ctx.fillText(ui.canvasCleanLabel, rightX + 18, leakY + 39, rightW - 36);
  }

  // Footer
  ctx.fillStyle = '#8e8ea0';
  ctx.font = `600 14.5px ${fontSans}`;
  ctx.fillText(ui.canvasFootNote, 64, 574);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5d061';
  ctx.font = `700 16px ${fontMono}`;
  ctx.fillText(ui.canvasShortUrl, W - 64, 574);
  ctx.textAlign = 'left';
}

if (typeof document !== 'undefined') (() => {
  'use strict';
  const root = document.getElementById('skill-test-root') || document.querySelector('[data-skill-test="1"]');
  if (!root || typeof OFC_SKILL_SPOTS_DATA === 'undefined') return;

  const lang = OFC_SKILL_UI[root.dataset.lang] ? root.dataset.lang : 'en';
  const ui = OFC_SKILL_UI[lang];
  const spots = ofcSkillBuildSpots(lang);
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

  function renderQuestion(focusFeedback) {
    syncSelectedCard();
    const spot = spots[state.step];
    const draft = state.drafts[state.step];
    const summary = ofcSkillDraftSummary(spot, draft);
    const confirmed = state.confirmedMoves[state.step];
    const isLocked = confirmed !== null;
    const confirmedCount = state.confirmedMoves.filter(Boolean).length;
    const runLoss = currentRunningLoss();
    const progressPct = Math.round(((isLocked ? state.step + 1 : state.step) / spots.length) * 100);

    const card = el('div', { className: 'st-card' });

    // Top HUD
    const runCls = runLoss === 0 ? 'is-clean' : runLoss <= 3.5 ? 'is-warn' : 'is-loss';
    card.appendChild(
      el('div', { className: 'st-hud' }, [
        el('div', { className: 'st-hud-left' }, [
          el('span', { className: 'st-step-label', text: ui.stepFmt(state.step + 1, spots.length) }),
          el('span', { className: 'st-pillar-badge', text: spot.pillarName })
        ]),
        el('span', { className: `st-running-ev ${runCls}`, text: ui.runningEv(runLoss) })
      ])
    );

    const track = el('div', {
      className: 'st-progress-track',
      role: 'progressbar',
      'aria-valuemin': '0',
      'aria-valuemax': String(spots.length),
      'aria-valuenow': String(confirmedCount)
    });
    track.appendChild(el('div', { className: 'st-progress-fill', style: `width:${progressPct}%` }));
    card.appendChild(track);

    // 5 Step Dots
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
      const prefix = m ? (m.rank === 1 ? '✓ ' : '△ ') : '';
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
          [
            el('span', { text: `${prefix}Q${idx + 1}` }),
            el('span', { className: 'st-step-dot-sub', text: item.pillarShort })
          ]
        )
      );
    });
    card.appendChild(dots);

    // Meta pills + Title
    card.appendChild(
      el('div', { className: 'st-meta-pills' }, [
        el('span', { className: 'st-meta-pill', text: spot.deck }),
        el('span', { className: 'st-meta-pill', text: spot.stack }),
        el('span', { className: 'st-meta-pill', text: spot.streetLabel })
      ])
    );
    card.appendChild(el('h2', { className: 'st-spot-title', text: spot.title }));
    card.appendChild(el('p', { className: 'st-spot-sub', text: spot.sub }));

    // Opponent board(s)
    const oppGrid = el('div', { className: spot.opp2 ? 'st-opp-grid has-two' : 'st-opp-grid' }, [
      renderOppCard(spot.opp2 ? ui.oppBoard1 : ui.oppBoard, spot.opp),
      spot.opp2 ? renderOppCard(ui.oppBoard2, spot.opp2) : null
    ]);
    card.appendChild(oppGrid);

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
    const drawLeft = Math.max(0, 2 - summary.placedCount);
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

    card.appendChild(el('div', { className: 'st-dock' }, [drawTray, discardDock]));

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
              const found = ofcSkillLookupMove(spot, state.drafts[state.step]);
              if (!found) return;
              state.confirmedMoves[state.step] = found;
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
          el('p', { className: 'st-explain', text: spot.explain }),
          el('div', { className: 'st-dock-label', style: 'margin-bottom:6px;', text: ui.topMovesHeading }),
          topMovesWrap,
          el('p', { className: 'st-method-line', text: spot.method }),
          el('div', { className: 'st-feedback-actions' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-gold',
              'data-next-btn': '1',
              text: isLast || allDone ? ui.finishBtn : ui.nextBtn,
              onClick: () => {
                if (isLast || allDone) {
                  state.finished = true;
                  renderResults();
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
          ])
        ]
      );
      card.appendChild(feedbackEl);
    }

    root.replaceChildren(card);
    if (focusFeedback && feedbackEl) {
      feedbackEl.focus({ preventScroll: true });
    }
  }

  function renderResults() {
    const result = ofcSkillEvaluateAll(spots, state.confirmedMoves);
    const gradeInfo = ui.grades[result.grade];
    const card = el('div', { className: 'st-card', id: 'skill-test-results' });

    const badge = el('div', { className: `st-grade-badge st-grade-${result.grade}` }, [
      el('span', { className: 'st-grade-letter', text: result.grade }),
      el('span', { className: 'st-grade-caption', text: ui.canvasRankLabel })
    ]);

    const rubricChips = ['S', 'A', 'B', 'C', 'D'].map((g, i) =>
      el('span', {
        className: `st-rubric-chip ${g === result.grade ? 'is-current' : ''}`,
        text: ui.rubricLabels[i]
      })
    );

    card.appendChild(
      el('div', { className: 'st-result-hero' }, [
        badge,
        el('div', null, [
          el('div', { className: 'st-result-kicker', text: ui.resultKicker }),
          el('h2', { className: 'st-result-title', text: gradeInfo.title }),
          el('p', { className: 'st-spot-sub', text: gradeInfo.summary, style: 'margin-bottom:12px;' }),
          el('div', { className: 'st-result-stats' }, [
            el('span', {
              className: 'st-stat-pill',
              text: ui.totalEvPill(ofcSkillFmtSigned(result.userTotalEv), ofcSkillFmtSigned(result.optimalTotalEv))
            }),
            el('span', { className: 'st-stat-pill', text: ui.totalLossPill(result.totalLoss) }),
            el('span', { className: 'st-stat-pill', text: ui.optimalCountPill(result.optimalCount, result.total) })
          ]),
          el('div', { className: 'st-rubric-bar' }, rubricChips)
        ])
      ])
    );

    // 5-Spot Breakdown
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

    // Score Card Canvas + Download / Share / Copy
    const canvas = el('canvas', {
      id: 'skill-score-canvas',
      width: '1200',
      height: '630',
      'aria-label': `${gradeInfo.title} — ${ui.totalLossPill(result.totalLoss)}`
    });
    ofcSkillRenderCardCanvas(canvas, lang, result);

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
      className: 'btn btn-gold',
      text: ui.downloadPng,
      onClick: () => {
        const filename = `ofc-skill-test-rank-${result.grade}.png`;
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            if (!blob) return;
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
    const copyBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      text: ui.copyResult,
      onClick: async () => {
        const attempt = ++copyAttempt;
        const text = ofcSkillShareText(lang, result);
        copyStatus.textContent = '';
        copyFallback.hidden = true;
        try {
          await navigator.clipboard.writeText(text);
          if (attempt !== copyAttempt || !copyBtn.isConnected) return;
          copyStatus.textContent = ui.copied;
        } catch {
          if (attempt !== copyAttempt || !copyBtn.isConnected) return;
          copyStatus.textContent = ui.copyManual;
          copyFallback.value = text;
          copyFallback.hidden = false;
          copyFallback.focus();
          copyFallback.select();
        }
      }
    });

    const retryBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      text: ui.retryBtn,
      onClick: () => {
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

    card.appendChild(
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: ui.cardHeading }),
        el('p', { className: 'st-spot-sub', text: ui.cardHint, style: 'margin-bottom:12px;' }),
        el('div', { className: 'st-canvas-wrap' }, [canvas]),
        el('div', { className: 'st-share-actions' }, [
          downloadBtn,
          el('a', {
            className: 'btn btn-share',
            href: ofcSkillShareXUrl(lang, result),
            target: '_blank',
            rel: 'noopener',
            text: ui.shareX
          }),
          copyBtn,
          retryBtn
        ]),
        copyStatus,
        copyFallback
      ])
    );

    // All 5 Placements Review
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
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: ui.reviewHeading }),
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
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  renderQuestion(false);
})();
