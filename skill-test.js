// 5-Spot OFC Skill Test — Pure Scoring, Grade Calculation, Canvas Score Card & Interactive UI.
// Reuses verified WASM solver outputs from quiz-expansion-data.js / quiz-expansion.js
// plus exact S2/S3 solver spots published on OFC Optimizer.

const OFC_SKILL_TEST_URLS = {
  ja: 'https://ofcoptimizer.com/ofc-skill-test/',
  en: 'https://ofcoptimizer.com/en/ofc-skill-test/',
  ru: 'https://ofcoptimizer.com/ru/ofc-skill-test/'
};

const OFC_SKILL_EXTRA_SPOTS = {
  'pro-d3-s2-11': {
    id: 'pro-d3-s2-11',
    pillarKey: 'joker-slots',
    article: 'joker-on-top',
    streetNumber: 2,
    position: 'ip',
    flRule: 'ultimate',
    players: 2,
    useJokers: true,
    discards: ['Qh'],
    draw: ['Qc', '6d', '2h'],
    myBoard: { top: ['JK'], mid: ['6c', '3s'], bot: ['9d', '9s', '7c', '7s'] },
    oppBoard: { top: ['Ah', 'Qd'], mid: ['4c', '4s', '3h', '2s'], bot: ['Td', 'Tc', '8d'] },
    oppBoard2: null,
    bestIdx: 1,
    options: [
      { label: 'A', ev: 13.05, fl: 66.7, foul: 4.5 },
      { label: 'B', ev: 15.25, fl: 58.7, foul: 2.8 },
      { label: 'C', ev: 10.84, fl: 45.3, foul: 8.6 }
    ],
    copy: {
      ja: {
        deck: '54枚・ジョーカー2枚',
        stack: 'スタック無制限',
        street: 'ストリート2 · HU · IP · Ultimate',
        title: 'トップにジョーカー、引き札に Q♣。トップに置く？ 捨てる？',
        sub: 'ボトムは 9 と 7 のツーペア。ジョーカーの横に Q♣ を置いて FL 率を上げるか、Q♣ を捨ててトップの 2 枠を残すか？',
        names: [
          'Q♣ をトップへ置く（FL 66.7%）',
          'あえて Q♣ を捨てる（トップ 2 枠空き維持）',
          'Q♣ をミドルへ置く'
        ],
        moves: [
          '6♦ → ミドル · Q♣ → トップ · 捨て札 2♥',
          '6♦ → ミドル · 2♥ → ミドル · 捨て札 Q♣',
          '6♦ → ミドル · Q♣ → ミドル · 捨て札 2♥'
        ],
        explain: '6♦ と 2♥ をミドルに置き、Q♣ を捨てるのが最善（EV +15.25、次点 +13.05 と 2.20 pt 差）。トップに 2 枠を残すことで KK・AA の上位ファンタジーを狙え、ファウル率も 2.8% に下がります。',
        method: '終盤厳密計算 (Exact S2) · 54枚 · 1対1実戦 FL テーブル'
      },
      en: {
        deck: '54 cards · two jokers',
        stack: 'No stack cap',
        street: 'Street 2 · HU · IP · Ultimate',
        title: 'A Joker on Top and Q♣ in your draw: place Q♣ or discard it?',
        sub: 'Bottom already holds two pair (9s and 7s). Do you put Q♣ next to the Joker for higher FL frequency, or discard it to keep two open Top slots?',
        names: [
          'Place Q♣ on Top (66.7% FL)',
          'Discard Q♣ and keep two Top slots open',
          'Place Q♣ in the Middle'
        ],
        moves: [
          '6♦ → Middle · Q♣ → Top · Discard 2♥',
          '6♦ → Middle · 2♥ → Middle · Discard Q♣',
          '6♦ → Middle · Q♣ → Middle · Discard 2♥'
        ],
        explain: 'Placing 6♦ and 2♥ in the Middle while discarding Q♣ leads at +15.25 EV (+2.20 pts over placing Q♣ on Top). Leaving two Top slots open preserves KK and AA Fantasyland equity and lowers foul risk to 2.8%.',
        method: 'Exact S2 Solver · 54-Card · True 1-on-1 FL Table'
      },
      ru: {
        deck: '54 карты · два джокера',
        stack: 'Стек без ограничения',
        street: 'Улица 2 · HU · IP · Ultimate',
        title: 'Наверху джокер, пришла Q♣: положить её наверх или сбросить?',
        sub: 'Внизу уже две пары (девятки и семёрки). Поставить Q♣ рядом с джокером ради частоты Фантазии или сбросить даму и оставить два свободных места наверху?',
        names: [
          'Положить Q♣ наверх (66.7% ФЛ)',
          'Сбросить Q♣ и оставить 2 слота наверху',
          'Положить Q♣ в середину'
        ],
        moves: [
          '6♦ → Середина · Q♣ → Верх · Сброс 2♥',
          '6♦ → Середина · 2♥ → Середина · Сброс Q♣',
          '6♦ → Середина · Q♣ → Середина · Сброс 2♥'
        ],
        explain: 'Лучшая линия — 6♦ и 2♥ в середину, а Q♣ в сброс (EV +15.25, на 2.20 pt выше Q♣ наверху). Два пустых слота наверху сохраняют шанс на Фантазию с KK/AA и снижают риск фола до 2.8%.',
        method: 'Точный расчёт S2 · 54 карты · Честная 1-на-1 таблица ФЛ'
      }
    }
  },
  'pro-d3-s3-02': {
    id: 'pro-d3-s3-02',
    pillarKey: 'foul-kicker',
    article: 'joker-on-top',
    streetNumber: 3,
    position: 'oop',
    flRule: 'ultimate',
    players: 2,
    useJokers: true,
    discards: ['5h', '4s'],
    draw: ['4d', '3h', '2s'],
    myBoard: { top: ['JK', '9d'], mid: ['Qd', '3s', 'Jd'], bot: ['6c', '2c', '5c', '9c'] },
    oppBoard: { top: ['Ah', 'Ks'], mid: ['6d', '6s', '2d'], bot: ['Th', '8h', '8d', '8c'] },
    oppBoard2: null,
    bestIdx: 1,
    options: [
      { label: 'A', ev: -19.52, fl: 0, foul: 16.3 },
      { label: 'B', ev: -18.90, fl: 0, foul: 16.3 },
      { label: 'C', ev: -20.21, fl: 0, foul: 7.2 }
    ],
    copy: {
      ja: {
        deck: '54枚・ジョーカー2枚',
        stack: 'スタック無制限',
        street: 'ストリート3 · HU · OOP · Ultimate',
        title: 'トップ「JK・9♦」の残り 1 枠。大きい 4♦ と小さい 2♠、どちらを置く？',
        sub: 'ボトムはクラブ 4 枚のフラッシュ待ち。3♥ でミドルに 33 を作るなら、トップに残すべきは 4♦ と 2♠ のどちら？',
        names: [
          '大きい 4♦ をトップへ（33 ミドル）',
          'あえて小さい 2♠ をトップへ（33 ミドル）',
          'ファウル半減（7.2%）の安全ライン（4♦ ミドル）'
        ],
        moves: [
          '4♦ → トップ · 3♥ → ミドル · 捨て札 2♠',
          '2♠ → トップ · 3♥ → ミドル · 捨て札 4♦',
          '2♠ → トップ · 4♦ → ミドル · 捨て札 3♥'
        ],
        explain: '2♠ をトップ、3♥ をミドルに置くのが最善（EV −18.90、4♦ の −19.52 より 0.62 pt 有利）。ファウル率はどちらも 16.3% ですが、ミドルが 33 で止まったときに 2♠ ならジョーカーで 22 を作って相手の A ハイに勝てます（44 は 33 を超えて使えません）。',
        method: '終盤厳密計算 (Exact S3) · 54枚 · 上級実戦スポット'
      },
      en: {
        deck: '54 cards · two jokers',
        stack: 'No stack cap',
        street: 'Street 3 · HU · OOP · Ultimate',
        title: 'Top holds JK + 9♦: place the higher 4♦ or the smaller 2♠?',
        sub: 'Bottom has a 4-card club flush draw. If you place 3♥ in the Middle to pair your 3s, should 4♦ or 2♠ take the last Top slot?',
        names: [
          'Place higher 4♦ on Top (33 Middle)',
          'Place smaller 2♠ on Top (33 Middle)',
          'Ultra-safe 7.2% foul line (4♦ Middle)'
        ],
        moves: [
          '4♦ → Top · 3♥ → Middle · Discard 2♠',
          '2♠ → Top · 3♥ → Middle · Discard 4♦',
          '2♠ → Top · 4♦ → Middle · Discard 3♥'
        ],
        explain: 'Putting 2♠ on Top and 3♥ in the Middle leads at −18.90 EV (+0.62 pts over 4♦). Both foul 16.3% of the time, but when Middle stays at 33, 2♠ lets the Joker become a pair of 2s to beat an Ace-high Top—whereas 44 would outrank 33.',
        method: 'Exact S3 Solver · 54-Card · Master Spot'
      },
      ru: {
        deck: '54 карты · два джокера',
        stack: 'Стек без ограничения',
        street: 'Улица 3 · HU · OOP · Ultimate',
        title: 'Наверху JK + 9♦: положить старшую 4♦ или младшую 2♠?',
        sub: 'Внизу 4 трефы (флеш-дро). Если положить 3♥ в середину ради пары троек, какую карту поставить в последний слот верха — 4♦ или 2♠?',
        names: [
          'Положить старшую 4♦ наверх (33 в середине)',
          'Положить младшую 2♠ наверх (33 в середине)',
          'Осторожная линия с 7.2% фола (4♦ в середину)'
        ],
        moves: [
          '4♦ → Верх · 3♥ → Середина · Сброс 2♠',
          '2♠ → Верх · 3♥ → Середина · Сброс 4♦',
          '2♠ → Верх · 4♦ → Середина · Сброс 3♥'
        ],
        explain: 'Лучшее решение — 2♠ наверх и 3♥ в середину (EV −18.90, на 0.62 pt выгоднее 4♦). Риск фола одинаковый (16.3%), но если середина останется парой 33, двойка позволяет джокеру собрать 22 и побить туз-хай соперника (44 старше 33 и нелегальны).',
        method: 'Точный расчёт S3 · 54 карты · Продвинутый спот'
      }
    }
  }
};

const OFC_SKILL_COPY = {
  ja: {
    pillars: {
      opening: '初手構成（54枚）',
      'joker-slots': 'ジョーカー・上段枠',
      'foul-kicker': 'キッカー・ファウル精度',
      'classic-fl': '52枚・FLルール適応',
      'three-way': '3人卓・終盤清算'
    },
    pillarShort: {
      opening: '初手',
      'joker-slots': 'JK枠',
      'foul-kicker': 'キッカー',
      'classic-fl': '52枚FL',
      'three-way': '3人卓'
    },
    grades: {
      S: { title: 'ソルバー級（S ランク）', summary: '全 5 問でソルバー最善手と完全一致。初手・ジョーカー・ルール切替・3人卓すべてで期待値ロス 0.00 pt です。' },
      A: { title: '上級レギュラー（A ランク）', summary: '実戦の重要判断を高い精度で捉えています。残る 1 問のリークを潰せばソルバー級に届きます。' },
      B: { title: '実戦中級（B ランク）', summary: '基礎は安定していますが、ジョーカーやルール差・終盤の細部で数点単位の期待値を取りこぼしています。' },
      C: { title: '改善余地あり（C ランク）', summary: 'よく起きる実戦パターンに明確な伸びしろがあります。最大のリークから 1 つずつ見直すとすぐ点数に跳ね返ります。' },
      D: { title: '基礎固めフェーズ（D ランク）', summary: '上段枠・ファウル回避・FL ルール差を整理するだけで一気に成績が伸びる段階です。まずは最大の失点局面から確認しましょう。' }
    },
    stepFmt: (i, n) => `問題 ${i} / ${n}`,
    myBoard: '自分の盤面',
    oppBoard: '相手の公開盤面',
    oppBoard1: '相手 1 の公開盤面',
    oppBoard2: '相手 2 の公開盤面',
    rowTop: 'トップ',
    rowMid: 'ミドル',
    rowBot: 'ボトム',
    draw3: '今回の引き札（2 枚配置 · 1 枚捨て）',
    draw5: '初手 5 枚（すべて配置）',
    discardsLabel: '既知の捨て札',
    bestTag: '#1 最善手',
    verdictOk: '✓ 正解！ ソルバー #1 最善手と一致',
    verdictMiss: (loss) => `惜しい！ 最善手との差 −${loss.toFixed(2)} pt EV`,
    nextBtn: '次の問題へ →',
    finishBtn: '診断結果＆スコアカードを見る →',
    resultKicker: '5 問 OFC 実力診断 · 結果レポート',
    scorePill: (ok, n) => `正解数 ${ok} / ${n}`,
    lossPill: (loss) => `合計 EV ロス ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: '5 分野スキル内訳',
    leakHeading: (pillar, loss) => `最大のリーク：${pillar}（−${loss.toFixed(2)} pt）`,
    cleanHeading: 'リークなし：全 5 分野で最善手を達成',
    cleanBody: 'ベンチマーク 5 問すべてでソルバー最善手を選択しました。次は日替わりの「今日の 1 問」や、自分の実戦ハンド解析でさらに実力を磨けます。',
    fixSolverBtn: 'この弱点スポットをソルバーで開く ↗',
    dailySolverBtn: '今日の 1 問（毎日無料）に挑戦 ↗',
    guideBtn: '対応する攻略ガイドを読む →',
    cardHeading: '共有用スコアカード（PNG 1200×630）',
    cardHint: '画像を保存して X・Discord・LINE などにそのまま添付できます。',
    downloadPng: 'スコアカードを PNG 保存',
    shareX: 'X で結果をシェア',
    copyResult: '結果テキストをコピー',
    copied: '結果テキストをコピーしました',
    copyManual: '下のテキストを手動でコピーしてください',
    retryBtn: '最初からやり直す',
    reviewHeading: '全 5 問の振り返り',
    openInSolver: 'ソルバーで開く ↗',
    pickPrefix: 'あなたの選択：',
    bestPrefix: '最善手：',
    disclaimer: '※ ランク（S〜D）と EV ロスは、この診断に収録された 5 つのソルバー検証済みベンチマーク局面における期待値差に基づく目安であり、実戦での長期勝率や収支を保証するものではありません。初手局面は Web ソルバー「とことん計算」の探索推定値、S2〜S4 は終盤厳密・全合法手評価です。',
    appBoxTitle: '自分の実戦ハンドも毎日無料でチェック',
    appBoxDesc: '登録不要の Web 版・オフライン動作の iPhone アプリで、通常ハンド解析（1 日 1 回無料）・AI 1 局レビュー（1 日 1 局無料）・今日の 1 問が使えます。',
    appWebBtn: 'Web ソルバーを開く ↗',
    appIosBtn: 'iPhone アプリ（App Store）↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasLeakLabel: '最大のリーク',
    canvasCleanLabel: '全問最善手 · ZERO LEAKS',
    canvasFootNote: '5 局面のソルバー検証済みベンチマーク結果',
    canvasShortUrl: 'ofcoptimizer.com/ofc-skill-test/'
  },
  en: {
    pillars: {
      opening: 'Opening Balance (54c)',
      'joker-slots': 'Joker & Top Slots',
      'foul-kicker': 'Kicker & Foul Math',
      'classic-fl': '52-Card Classic FL',
      'three-way': '3-Way Endgame'
    },
    pillarShort: {
      opening: 'Opening',
      'joker-slots': 'Joker',
      'foul-kicker': 'Kicker',
      'classic-fl': '52c FL',
      'three-way': '3-Way'
    },
    grades: {
      S: { title: 'Solver-Level (Rank S)', summary: '5 for 5 with 0.00 pt EV loss. Clean reads across opening structure, Joker slots, rule shifts, and 3-way endgame math.' },
      A: { title: 'Sharp Regular (Rank A)', summary: 'Strong instincts across almost every pillar. Patching your single remaining leak puts you right at solver precision.' },
      B: { title: 'Solid Grinder (Rank B)', summary: 'Sound fundamentals, with a few points of EV left on the table in Joker slot discipline, rule shifts, or endgame spots.' },
      C: { title: 'Developing Player (Rank C)', summary: 'Clear, fixable leaks surfaced in high-leverage spots. Fixing your biggest leak first pays back the fastest.' },
      D: { title: 'Foundation Stage (Rank D)', summary: 'Big upside ahead—tightening Top-slot discipline, foul prevention, and FL rule adjustments will lift your results quickly.' }
    },
    stepFmt: (i, n) => `Spot ${i} / ${n}`,
    myBoard: 'Your Board',
    oppBoard: 'Opponent Exposed Board',
    oppBoard1: 'Opponent 1 Exposed Board',
    oppBoard2: 'Opponent 2 Exposed Board',
    rowTop: 'Top',
    rowMid: 'Mid',
    rowBot: 'Bot',
    draw3: 'Dealt 3 Cards (Place 2 · Discard 1)',
    draw5: 'Opening 5 Cards (Place All 5)',
    discardsLabel: 'Known Discards',
    bestTag: '#1 BEST',
    verdictOk: '✓ Spot on! Matches the #1 solver play',
    verdictMiss: (loss) => `Not quite — −${loss.toFixed(2)} pt EV vs #1`,
    nextBtn: 'Next Spot →',
    finishBtn: 'See My Rank & Score Card →',
    resultKicker: '5-Spot OFC Skill Test · Diagnostic Report',
    scorePill: (ok, n) => `Score ${ok} / ${n}`,
    lossPill: (loss) => `Total EV Loss ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: '5-Pillar Skill Breakdown',
    leakHeading: (pillar, loss) => `Biggest Leak: ${pillar} (−${loss.toFixed(2)} pt)`,
    cleanHeading: 'Zero Leaks: #1 Play on All 5 Pillars',
    cleanBody: 'You matched the solver’s #1 move across all five benchmark spots. Test your streak on today’s Daily Spot or run your own hands in the solver.',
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
    reviewHeading: 'All 5 Spots Reviewed',
    openInSolver: 'Open in Solver ↗',
    pickPrefix: 'Your pick: ',
    bestPrefix: 'Best: ',
    disclaimer: 'Note: Rank (S–D) and EV loss reflect solver-verified EV differences on these five benchmark spots only, not measured live winrate. Opening-hand EV is a Refine EV search estimate; Streets 2–4 use exact solver / full legal-move evaluation.',
    appBoxTitle: 'Check your own hands free every day',
    appBoxDesc: 'No signup needed on Web, or solve offline on iPhone: 1 free hand solve, 1 full-hand AI review, and a new Daily Spot every day.',
    appWebBtn: 'Open Web Solver ↗',
    appIosBtn: 'iPhone App (App Store) ↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasLeakLabel: 'BIGGEST LEAK',
    canvasCleanLabel: 'ALL 5 OPTIMAL · ZERO LEAKS',
    canvasFootNote: 'Measured across 5 solver-verified benchmark spots',
    canvasShortUrl: 'ofcoptimizer.com/en/ofc-skill-test/'
  },
  ru: {
    pillars: {
      opening: 'Стартовая раскладка (54к)',
      'joker-slots': 'Джокер и верхний бокс',
      'foul-kicker': 'Кикер и расчёт фола',
      'classic-fl': '52 карты и правила FL',
      'three-way': 'Эндшпиль на троих'
    },
    pillarShort: {
      opening: 'Старт',
      'joker-slots': 'Джокер',
      'foul-kicker': 'Кикер',
      'classic-fl': '52к FL',
      'three-way': '3-Way'
    },
    grades: {
      S: { title: 'Уровень солвера (Ранг S)', summary: '5 из 5 и потеря 0.00 pt EV. Точные решения на старте, с джокером, в правилах Classic и в финале на троих.' },
      A: { title: 'Сильный регуляр (Ранг A)', summary: 'Высокая точность почти по всем направлениям. Устраните один оставшийся лик — и вы на уровне солвера.' },
      B: { title: 'Уверенный игрок (Ранг B)', summary: 'Крепкая база, но в слотах под джокера, смене правил или эндшпиле уходит несколько очков EV.' },
      C: { title: 'Есть над чем работать (Ранг C)', summary: 'В частых игровых спотах видны конкретные лики. Начните с разбора самой дорогой ошибки ниже.' },
      D: { title: 'Базовый уровень (Ранг D)', summary: 'Большой запас роста: дисциплина верхнего бокса, защита от фола и учёт правил Фантазии быстро поднимут EV.' }
    },
    stepFmt: (i, n) => `Спот ${i} / ${n}`,
    myBoard: 'Ваша доска',
    oppBoard: 'Открытая доска соперника',
    oppBoard1: 'Доска соперника 1',
    oppBoard2: 'Доска соперника 2',
    rowTop: 'Верх',
    rowMid: 'Мид',
    rowBot: 'Низ',
    draw3: 'Пришли 3 карты (положите 2 · сбросьте 1)',
    draw5: 'Стартовые 5 карт (разложите все 5)',
    discardsLabel: 'Известные сбросы',
    bestTag: '#1 ЛУЧШАЯ',
    verdictOk: '✓ Точно! Совпадает с #1 линией солвера',
    verdictMiss: (loss) => `Неточность: −${loss.toFixed(2)} pt EV к лучшей линии`,
    nextBtn: 'Следующий спот →',
    finishBtn: 'Показать ранг и карточку →',
    resultKicker: 'Тест уровня OFC из 5 задач · Отчёт',
    scorePill: (ok, n) => `Верно ${ok} / ${n}`,
    lossPill: (loss) => `Потеря EV ${loss === 0 ? '0.00' : '−' + loss.toFixed(2)} pt`,
    axesHeading: 'Профиль по 5 навыкам',
    leakHeading: (pillar, loss) => `Главный лик: ${pillar} (−${loss.toFixed(2)} pt)`,
    cleanHeading: 'Без ликов: #1 линия во всех 5 спотах',
    cleanBody: 'Во всех пяти контрольных спотах выбран лучший ход солвера. Проверьте серию в ежедневной «Задаче дня» или разберите свою раздачу.',
    fixSolverBtn: 'Открыть слабый спот в солвере ↗',
    dailySolverBtn: 'Решить Задачу дня (бесплатно) ↗',
    guideBtn: 'Открыть гайд по этой теме →',
    cardHeading: 'Карточка результата (PNG 1200×630)',
    cardHint: 'Сохраните PNG и прикрепите в Telegram, Discord, X или на GipsyTeam.',
    downloadPng: 'Скачать карточку PNG',
    shareX: 'Поделиться в X',
    copyResult: 'Скопировать результат',
    copied: 'Текст результата скопирован',
    copyManual: 'Скопируйте текст ниже вручную',
    retryBtn: 'Пройти заново',
    reviewHeading: 'Разбор всех 5 спотов',
    openInSolver: 'Открыть в солвере ↗',
    pickPrefix: 'Ваш выбор: ',
    bestPrefix: 'Лучшая: ',
    disclaimer: 'Примечание: ранг (S–D) и потеря EV рассчитаны только по этим пяти проверенным спотам солвера и не измеряют дистанционный винрейт. Стартовая рука оценена поиском веб-солвера («Точнее»), улицы S2–S4 — точным расчётом и полным перебором легальных ходов.',
    appBoxTitle: 'Разбирайте свои раздачи бесплатно каждый день',
    appBoxDesc: 'Веб-версия без регистрации и iPhone-приложение офлайн: 1 расчёт улицы, 1 ИИ-разбор всей раздачи и Задача дня бесплатно каждый день.',
    appWebBtn: 'Открыть веб-солвер ↗',
    appIosBtn: 'Приложение для iPhone ↗',
    canvasHeader: '5-SPOT OFC SKILL TEST',
    canvasRankLabel: 'RANK',
    canvasLeakLabel: 'ГЛАВНЫЙ ЛИК',
    canvasCleanLabel: '5/5 ОПТИМАЛЬНО · ZERO LEAKS',
    canvasFootNote: 'Оценка по 5 проверенным спотам солвера',
    canvasShortUrl: 'ofcoptimizer.com/ru/ofc-skill-test/'
  }
};

function ofcSkillBuildSpots(lang) {
  const safeLang = OFC_SKILL_COPY[lang] ? lang : 'en';
  const expanded = typeof ofcExpandedQuizzes === 'function' ? ofcExpandedQuizzes(safeLang) : [];
  const byId = new Map(expanded.map(item => [item.id, item]));

  function fromExpanded(id, pillarKey) {
    const src = byId.get(id);
    if (!src) throw new Error('Missing expanded spot: ' + id);
    return {
      ...src,
      pillarKey,
      pillarName: OFC_SKILL_COPY[safeLang].pillars[pillarKey],
      pillarShort: OFC_SKILL_COPY[safeLang].pillarShort[pillarKey]
    };
  }

  function fromExtra(id) {
    const base = OFC_SKILL_EXTRA_SPOTS[id];
    const c = base.copy[safeLang];
    return {
      id: base.id,
      pillarKey: base.pillarKey,
      pillarName: OFC_SKILL_COPY[safeLang].pillars[base.pillarKey],
      pillarShort: OFC_SKILL_COPY[safeLang].pillarShort[base.pillarKey],
      article: base.article,
      streetNumber: base.streetNumber,
      position: base.position,
      flRule: base.flRule,
      players: base.players,
      useJokers: base.useJokers,
      discards: base.discards,
      draw: base.draw,
      myBoard: base.myBoard,
      oppBoard: base.oppBoard,
      oppBoard2: base.oppBoard2,
      deck: c.deck,
      stack: c.stack,
      street: c.street,
      title: c.title,
      sub: c.sub,
      explain: c.explain,
      method: c.method,
      flipNote: '',
      bestIdx: base.bestIdx,
      options: base.options.map((opt, idx) => ({
        ...opt,
        name: c.names[idx],
        move: c.moves[idx]
      }))
    };
  }

  return [
    fromExpanded('opening-aaakk', 'opening'),
    fromExtra('pro-d3-s2-11'),
    fromExtra('pro-d3-s3-02'),
    fromExpanded('classic-queens', 'classic-fl'),
    fromExpanded('three-way-final', 'three-way')
  ];
}

function ofcSkillEvaluate(spots, answers) {
  let correct = 0;
  let totalLoss = 0;
  let hasAvoidableFoul = false;
  const breakdown = spots.map((spot, idx) => {
    const pickedIdx = answers[idx];
    const bestOpt = spot.options[spot.bestIdx];
    const pickedOpt = spot.options[pickedIdx] || bestOpt;
    const isBest = pickedIdx === spot.bestIdx;
    const evLoss = isBest ? 0 : Math.max(0, Number((bestOpt.ev - pickedOpt.ev).toFixed(2)));
    const avoidableFoul = !isBest && pickedOpt.foul === 100 && bestOpt.foul < 100;
    if (isBest) correct += 1;
    if (avoidableFoul) hasAvoidableFoul = true;
    totalLoss = Number((totalLoss + evLoss).toFixed(2));
    const score = isBest
      ? 100
      : avoidableFoul
        ? 10
        : Math.max(20, Math.round(100 - Math.min(80, evLoss * 14)));
    return {
      spot,
      pickedIdx,
      pickedOpt,
      bestOpt,
      isBest,
      evLoss,
      avoidableFoul,
      score
    };
  });

  let grade = 'D';
  if (correct === spots.length && totalLoss === 0) {
    grade = 'S';
  } else if (correct === spots.length - 1 && !hasAvoidableFoul) {
    grade = 'A';
  } else if ((correct === spots.length - 2 && !hasAvoidableFoul) || (correct === spots.length - 1 && hasAvoidableFoul)) {
    grade = 'B';
  } else if (correct >= 2) {
    grade = 'C';
  }

  let biggestLeak = null;
  for (const row of breakdown) {
    if (row.evLoss > 0 && (!biggestLeak || row.evLoss > biggestLeak.evLoss)) {
      biggestLeak = row;
    }
  }

  return {
    grade,
    correct,
    total: spots.length,
    totalLoss,
    hasAvoidableFoul,
    biggestLeak,
    breakdown
  };
}

function ofcSkillShareText(lang, result) {
  const safeLang = OFC_SKILL_COPY[lang] ? lang : 'en';
  const url = OFC_SKILL_TEST_URLS[safeLang];
  const marks = result.breakdown.map(row => (row.isBest ? '✓' : '×')).join(' ');
  const lossStr = result.totalLoss === 0 ? '0.00' : '-' + result.totalLoss.toFixed(2);
  if (safeLang === 'ja') {
    const leak = result.biggestLeak
      ? `最大のリーク：${result.biggestLeak.spot.pillarName}（-${result.biggestLeak.evLoss.toFixed(2)}pt）`
      : '全 5 問ソルバー最善手（リークなし）';
    return [
      `OFC 実力診断（5 問）：ランク ${result.grade}｜${result.correct}/${result.total} 正解（合計 EV ロス ${lossStr}pt）`,
      `結果：[${marks}]`,
      leak,
      url
    ].join('\n');
  }
  if (safeLang === 'ru') {
    const leak = result.biggestLeak
      ? `Главный лик: ${result.biggestLeak.spot.pillarName} (-${result.biggestLeak.evLoss.toFixed(2)} pt)`
      : 'Все 5 спотов — #1 линия солвера (без ликов)';
    return [
      `Тест уровня OFC (5 задач): Ранг ${result.grade} | ${result.correct}/${result.total} верно (потеря EV ${lossStr} pt)`,
      `Споты: [${marks}]`,
      leak,
      url
    ].join('\n');
  }
  const leak = result.biggestLeak
    ? `Biggest leak: ${result.biggestLeak.spot.pillarName} (-${result.biggestLeak.evLoss.toFixed(2)} pt)`
    : 'All 5 spots matched the #1 solver play (Zero leaks)';
  return [
    `OFC Skill Test (5 Spots): Rank ${result.grade} | ${result.correct}/${result.total} (${lossStr} pt EV loss)`,
    `Spots: [${marks}]`,
    leak,
    url
  ].join('\n');
}

function ofcSkillShareXUrl(lang, result) {
  const safeLang = OFC_SKILL_COPY[lang] ? lang : 'en';
  const url = OFC_SKILL_TEST_URLS[safeLang];
  const lossStr = result.totalLoss === 0 ? '0.00' : '-' + result.totalLoss.toFixed(2);
  const textByLang = {
    ja: `5問でわかる OFC 実力診断の結果は【ランク ${result.grade}】（${result.correct}/${result.total} 正解・合計 EV ロス ${lossStr}pt）でした！あなたは何ランク？`,
    en: `I scored Rank ${result.grade} (${result.correct}/${result.total}, ${lossStr} pt EV loss) on the 5-Spot OFC Skill Test. What rank do you get?`,
    ru: `Мой результат в тесте уровня OFC (5 задач): Ранг ${result.grade} (${result.correct}/${result.total}, потеря EV ${lossStr} pt). Какой ранг у вас?`
  };
  return `https://x.com/intent/tweet?text=${encodeURIComponent(textByLang[safeLang])}&url=${encodeURIComponent(url)}`;
}

function ofcSkillRenderCardCanvas(canvas, lang, result) {
  const safeLang = OFC_SKILL_COPY[lang] ? lang : 'en';
  const copy = OFC_SKILL_COPY[safeLang];
  const gradeInfo = copy.grades[result.grade];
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

  // Background
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, W, H);

  const rad = ctx.createRadialGradient(260, 220, 20, 260, 220, 440);
  rad.addColorStop(0, gradePalette.glow);
  rad.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent border
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#eab308');
  topGrad.addColorStop(0.5, gradePalette.main);
  topGrad.addColorStop(1, '#eab308');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 6);

  // Outer card frame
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
  ctx.fillText(copy.canvasHeader, W - 64, 82);
  ctx.textAlign = 'left';

  // Divider
  ctx.fillStyle = '#262630';
  ctx.fillRect(64, 104, W - 128, 1);

  // Left Column — Grade Emblem & Headline Stats
  roundRect(64, 134, 370, 392, 20);
  ctx.fillStyle = '#16161c';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2e2e3b';
  ctx.stroke();

  // Grade Box
  roundRect(159, 166, 180, 174, 28);
  ctx.fillStyle = gradePalette.bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = gradePalette.main;
  ctx.stroke();

  ctx.fillStyle = gradePalette.main;
  ctx.textAlign = 'center';
  ctx.font = `900 104px ${fontSans}`;
  ctx.fillText(result.grade, 249, 272);

  ctx.font = `700 16px ${fontMono}`;
  ctx.fillText(copy.canvasRankLabel, 249, 314);

  // Grade Title
  ctx.fillStyle = '#f5f5f7';
  ctx.font = `800 23px ${fontSans}`;
  ctx.fillText(gradeInfo.title, 249, 386, 336);

  // Score & EV Loss pills
  ctx.fillStyle = '#d4d4dc';
  ctx.font = `700 21px ${fontMono}`;
  ctx.fillText(copy.scorePill(result.correct, result.total), 249, 438, 336);

  ctx.fillStyle = result.totalLoss === 0 ? '#34d399' : '#f87171';
  ctx.font = `700 20px ${fontMono}`;
  ctx.fillText(copy.lossPill(result.totalLoss), 249, 480, 336);
  ctx.textAlign = 'left';

  // Right Column — 5-Pillar Bars
  const rightX = 468;
  const rightW = W - rightX - 64;

  ctx.fillStyle = '#f5d061';
  ctx.font = `800 19px ${fontSans}`;
  ctx.fillText(copy.axesHeading, rightX, 162);

  result.breakdown.forEach((row, idx) => {
    const y = 192 + idx * 54;
    ctx.fillStyle = '#f5f5f7';
    ctx.font = `700 17px ${fontSans}`;
    const prefix = row.isBest ? '✓ ' : '△ ';
    ctx.fillText(prefix + row.spot.pillarName, rightX, y, rightW - 140);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.isBest ? '#34d399' : '#f87171';
    ctx.font = `700 17px ${fontMono}`;
    const deltaLabel = row.isBest ? '0.00 pt' : `−${row.evLoss.toFixed(2)} pt`;
    ctx.fillText(deltaLabel, rightX + rightW, y);
    ctx.textAlign = 'left';

    // Bar track
    roundRect(rightX, y + 12, rightW, 12, 6);
    ctx.fillStyle = '#1d1d26';
    ctx.fill();

    // Bar fill
    const fillW = Math.max(18, Math.round((rightW * row.score) / 100));
    roundRect(rightX, y + 12, fillW, 12, 6);
    ctx.fillStyle = row.isBest ? '#34d399' : row.score >= 55 ? '#eab308' : '#f87171';
    ctx.fill();
  });

  // Leak / Zero-Leak Callout Box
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
    ctx.fillText(copy.canvasLeakLabel, rightX + 18, leakY + 24);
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
    ctx.fillText(copy.canvasCleanLabel, rightX + 18, leakY + 39, rightW - 36);
  }

  // Footer
  ctx.fillStyle = '#8e8ea0';
  ctx.font = `600 15px ${fontSans}`;
  ctx.fillText(copy.canvasFootNote, 64, 574);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5d061';
  ctx.font = `700 16px ${fontMono}`;
  ctx.fillText(copy.canvasShortUrl, W - 64, 574);
  ctx.textAlign = 'left';
}

if (typeof document !== 'undefined') (() => {
  'use strict';
  const root = document.getElementById('skill-test-root') || document.querySelector('[data-skill-test="1"]');
  if (!root) return;

  const lang = OFC_SKILL_COPY[root.dataset.lang] ? root.dataset.lang : 'en';
  const copy = OFC_SKILL_COPY[lang];
  const spots = ofcSkillBuildSpots(lang);
  const WEB_APP_URL = 'https://app.ofcoptimizer.com/';
  const APP_STORE_URL = 'https://apps.apple.com/app/id6757732173';

  const state = {
    step: 0,
    answers: Array(spots.length).fill(null),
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

  function renderCard(code, large) {
    if (code === 'JK') {
      return el('span', { className: `pcard suit-jk${large ? ' pcard-lg' : ''}`, text: 'JK' });
    }
    const rank = code.slice(0, -1);
    const suit = code.slice(-1);
    const map = { s: '♠', h: '♥', d: '♦', c: '♣' };
    return el('span', {
      className: `pcard suit-${suit}${large ? ' pcard-lg' : ''}`,
      text: `${rank}${map[suit] || suit}`
    });
  }

  function renderBoardRow(label, cards, cap) {
    const strip = el('div', { className: 'card-strip' });
    for (const c of cards) strip.appendChild(renderCard(c, false));
    for (let i = cards.length; i < cap; i++) {
      strip.appendChild(el('span', { className: 'pcard-slot', text: '·' }));
    }
    return el('div', { className: 'board-row' }, [
      el('span', { className: 'row-lbl', text: label }),
      strip
    ]);
  }

  function renderBoardBox(title, board) {
    const count = board.top.length + board.mid.length + board.bot.length;
    return el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: title }),
        el('span', { text: `${count}/13` })
      ]),
      renderBoardRow(copy.rowTop, board.top, 3),
      renderBoardRow(copy.rowMid, board.mid, 5),
      renderBoardRow(copy.rowBot, board.bot, 5)
    ]);
  }

  function fmtEv(v) {
    return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)} pt`;
  }

  function solverHref(spot) {
    return typeof ofcQuizLink === 'function'
      ? ofcQuizLink(WEB_APP_URL, spot, lang)
      : `${WEB_APP_URL}?mode=flat&lang=${lang}`;
  }

  function renderQuestion(focusFeedback) {
    const spot = spots[state.step];
    const picked = state.answers[state.step];
    const isAnswered = picked !== null;
    const answeredCount = state.answers.filter(v => v !== null).length;
    const progressPct = Math.round(((isAnswered ? state.step + 1 : state.step) / spots.length) * 100);

    const card = el('div', { className: 'st-card' });

    // Progress header
    card.appendChild(
      el('div', { className: 'st-progress-head' }, [
        el('span', { className: 'st-step-label', text: copy.stepFmt(state.step + 1, spots.length) }),
        el('span', { className: 'st-pillar-badge', text: spot.pillarName })
      ])
    );

    const track = el('div', { className: 'st-progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(spots.length), 'aria-valuenow': String(answeredCount) });
    track.appendChild(el('div', { className: 'st-progress-fill', style: `width:${progressPct}%` }));
    card.appendChild(track);

    // Step dots
    const dots = el('div', { className: 'st-step-dots' });
    spots.forEach((item, idx) => {
      const ans = state.answers[idx];
      const unlocked = ans !== null || idx === state.step || (idx > 0 && state.answers[idx - 1] !== null);
      const cls = [
        'st-step-dot',
        idx === state.step ? 'is-current' : '',
        ans !== null ? (ans === item.bestIdx ? 'is-ok' : 'is-miss') : ''
      ].filter(Boolean).join(' ');
      const prefix = ans !== null ? (ans === item.bestIdx ? '✓ ' : '× ') : '';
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

    // Meta pills
    card.appendChild(
      el('div', { className: 'st-meta-pills' }, [
        el('span', { className: 'st-meta-pill', text: spot.deck }),
        el('span', { className: 'st-meta-pill', text: spot.stack }),
        el('span', { className: 'st-meta-pill', text: spot.street })
      ])
    );

    card.appendChild(el('h2', { className: 'st-spot-title', text: spot.title }));
    card.appendChild(el('p', { className: 'st-spot-sub', text: spot.sub }));

    // Boards (skip empty boards on Street 0 to keep focus on the 5 opening cards)
    const hasBoards = spot.streetNumber > 0;
    if (hasBoards) {
      const gridCls = spot.oppBoard2 ? 'st-boards-grid has-three' : 'st-boards-grid has-two';
      const grid = el('div', { className: gridCls }, [
        renderBoardBox(copy.myBoard, spot.myBoard),
        renderBoardBox(spot.oppBoard2 ? copy.oppBoard1 : copy.oppBoard, spot.oppBoard)
      ]);
      if (spot.oppBoard2) {
        grid.appendChild(renderBoardBox(copy.oppBoard2, spot.oppBoard2));
      }
      card.appendChild(grid);
    }

    // Dealt cards bar
    const drawStrip = el('div', { className: 'card-strip' });
    for (const c of spot.draw) drawStrip.appendChild(renderCard(c, true));
    card.appendChild(
      el('div', { className: 'draw-bar' }, [
        el('span', { className: 'draw-label', text: spot.streetNumber === 0 ? copy.draw5 : copy.draw3 }),
        drawStrip
      ])
    );

    // Discards bar (if known)
    if (spot.discards && spot.discards.length > 0) {
      const discStrip = el('div', { className: 'card-strip' });
      for (const c of spot.discards) discStrip.appendChild(renderCard(c, false));
      card.appendChild(
        el('div', { className: 'st-discards-bar' }, [
          el('span', { text: copy.discardsLabel + ':' }),
          discStrip
        ])
      );
    }

    // Options
    const bestOpt = spot.options[spot.bestIdx];
    const optionsWrap = el('div', { className: 'st-options' });
    spot.options.forEach((opt, idx) => {
      const isBest = idx === spot.bestIdx;
      const isPicked = idx === picked;
      const cls = [
        'st-opt-btn',
        isAnswered && isBest ? 'is-best' : '',
        isAnswered && isPicked && !isBest ? 'is-picked-wrong' : ''
      ].filter(Boolean).join(' ');

      const body = el('div', { className: 'st-opt-body' }, [
        el('div', { className: 'st-opt-name', text: opt.name }),
        el('div', { className: 'st-opt-move', text: opt.move })
      ]);

      if (isAnswered) {
        const loss = Math.max(0, Number((bestOpt.ev - opt.ev).toFixed(2)));
        const metrics = el('div', { className: 'st-opt-metrics' }, [
          isBest
            ? el('span', { className: 'st-metric-chip is-best-tag', text: copy.bestTag })
            : el('span', { className: 'st-metric-chip is-loss-tag', text: `ΔEV −${loss.toFixed(2)} pt` }),
          el('span', { className: 'st-metric-chip', text: `EV ${fmtEv(opt.ev)}` }),
          el('span', { className: 'st-metric-chip', text: `FL ${opt.fl}%` }),
          el('span', { className: 'st-metric-chip', text: `Foul ${opt.foul}%` })
        ]);
        body.appendChild(metrics);
      }

      optionsWrap.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: cls,
            disabled: isAnswered,
            'data-option-idx': String(idx),
            onClick: () => {
              state.answers[state.step] = idx;
              renderQuestion(true);
            }
          },
          [
            el('span', { className: 'opt-letter', text: opt.label }),
            body
          ]
        )
      );
    });
    card.appendChild(optionsWrap);

    // Feedback box
    let feedbackEl = null;
    if (isAnswered) {
      const pickedOpt = spot.options[picked];
      const ok = picked === spot.bestIdx;
      const loss = ok ? 0 : Math.max(0, Number((bestOpt.ev - pickedOpt.ev).toFixed(2)));
      const allAnswered = state.answers.every(v => v !== null);
      const isLast = state.step === spots.length - 1;

      const nextBtn = el('button', {
        type: 'button',
        className: 'btn btn-gold',
        text: isLast || allAnswered ? copy.finishBtn : copy.nextBtn,
        onClick: () => {
          if (isLast || allAnswered) {
            state.finished = true;
            renderResults();
          } else {
            state.step += 1;
            renderQuestion(false);
            root.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });

      feedbackEl = el(
        'div',
        { className: `st-feedback ${ok ? 'is-ok' : 'is-miss'}`, tabindex: '-1', role: 'status' },
        [
          el('p', { className: 'st-verdict', text: ok ? copy.verdictOk : copy.verdictMiss(loss) }),
          el('p', { className: 'st-explain', text: spot.explain }),
          spot.flipNote ? el('p', { className: 'st-method-line', text: spot.flipNote }) : null,
          el('p', { className: 'st-method-line', text: spot.method }),
          el('div', { className: 'st-feedback-actions' }, [
            nextBtn,
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: solverHref(spot),
              target: '_blank',
              rel: 'noopener',
              text: copy.openInSolver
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
    const result = ofcSkillEvaluate(spots, state.answers);
    const gradeInfo = copy.grades[result.grade];
    const card = el('div', { className: 'st-card', id: 'skill-test-results' });

    // Hero Grade Banner
    const badge = el('div', { className: `st-grade-badge st-grade-${result.grade}` }, [
      el('span', { className: 'st-grade-letter', text: result.grade }),
      el('span', { className: 'st-grade-caption', text: copy.canvasRankLabel })
    ]);

    const hero = el('div', { className: 'st-result-hero' }, [
      badge,
      el('div', null, [
        el('div', { className: 'st-result-kicker', text: copy.resultKicker }),
        el('h2', { className: 'st-result-title', text: gradeInfo.title }),
        el('p', { className: 'st-spot-sub', text: gradeInfo.summary, style: 'margin-bottom:12px;' }),
        el('div', { className: 'st-result-stats' }, [
          el('span', { className: 'st-stat-pill', text: copy.scorePill(result.correct, result.total) }),
          el('span', { className: 'st-stat-pill', text: copy.lossPill(result.totalLoss) })
        ])
      ])
    ]);
    card.appendChild(hero);

    // 5-Pillar Skill Breakdown
    const axesList = el('div', { className: 'st-axes-list' });
    result.breakdown.forEach((row) => {
      const tier = row.isBest ? 'tier-high' : row.score >= 55 ? 'tier-mid' : 'tier-low';
      const deltaLabel = row.isBest ? '✓ 0.00 pt' : `× −${row.evLoss.toFixed(2)} pt`;
      axesList.appendChild(
        el('div', { className: 'st-axis-row' }, [
          el('div', { className: 'st-axis-head' }, [
            el('span', { className: 'st-axis-name', text: row.spot.pillarName }),
            el('span', { className: `st-axis-delta ${row.isBest ? 'is-ok' : 'is-miss'}`, text: deltaLabel })
          ]),
          el('div', { className: 'st-axis-bar' }, [
            el('div', { className: `st-axis-fill ${tier}`, style: `width:${row.score}%` })
          ])
        ])
      );
    });
    card.appendChild(
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: copy.axesHeading }),
        axesList
      ])
    );

    // Biggest Leak / Zero Leak Card
    if (result.biggestLeak) {
      const leakSpot = result.biggestLeak.spot;
      card.appendChild(
        el('div', { className: 'st-leak-box' }, [
          el('h3', { text: copy.leakHeading(leakSpot.pillarName, result.biggestLeak.evLoss) }),
          el('p', { text: leakSpot.explain }),
          el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: solverHref(leakSpot),
              target: '_blank',
              rel: 'noopener',
              text: copy.fixSolverBtn
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: `../${leakSpot.article}/`,
              text: copy.guideBtn
            })
          ])
        ])
      );
    } else {
      card.appendChild(
        el('div', { className: 'st-leak-box is-clean' }, [
          el('h3', { text: copy.cleanHeading }),
          el('p', { text: copy.cleanBody }),
          el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: `${WEB_APP_URL}?mode=daily&lang=${lang}`,
              target: '_blank',
              rel: 'noopener',
              text: copy.dailySolverBtn
            })
          ])
        ])
      );
    }

    // Shareable Score Card Canvas + Download / Share / Copy
    const canvas = el('canvas', {
      id: 'skill-score-canvas',
      width: '1200',
      height: '630',
      'aria-label': `${gradeInfo.title} — ${copy.scorePill(result.correct, result.total)}`
    });
    ofcSkillRenderCardCanvas(canvas, lang, result);

    const copyStatus = el('p', { className: 'st-copy-status', role: 'status' });
    const copyFallback = el('textarea', {
      className: 'st-copy-fallback',
      rows: '4',
      readonly: true,
      hidden: true,
      'aria-label': copy.copyManual
    });

    const downloadBtn = el('button', {
      type: 'button',
      className: 'btn btn-gold',
      text: copy.downloadPng,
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

    const shareXLink = el('a', {
      className: 'btn btn-share',
      href: ofcSkillShareXUrl(lang, result),
      target: '_blank',
      rel: 'noopener',
      text: copy.shareX
    });

    let copyAttempt = 0;
    const copyBtn = el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      text: copy.copyResult,
      onClick: async () => {
        const attempt = ++copyAttempt;
        const text = ofcSkillShareText(lang, result);
        copyStatus.textContent = '';
        copyFallback.hidden = true;
        try {
          await navigator.clipboard.writeText(text);
          if (attempt !== copyAttempt || !copyBtn.isConnected) return;
          copyStatus.textContent = copy.copied;
        } catch {
          if (attempt !== copyAttempt || !copyBtn.isConnected) return;
          copyStatus.textContent = copy.copyManual;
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
      text: copy.retryBtn,
      onClick: () => {
        state.step = 0;
        state.answers = Array(spots.length).fill(null);
        state.finished = false;
        renderQuestion(false);
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    card.appendChild(
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: copy.cardHeading }),
        el('p', { className: 'st-spot-sub', text: copy.cardHint, style: 'margin-bottom:12px;' }),
        el('div', { className: 'st-canvas-wrap' }, [canvas]),
        el('div', { className: 'st-share-actions' }, [downloadBtn, shareXLink, copyBtn, retryBtn]),
        copyStatus,
        copyFallback
      ])
    );

    // All 5 Spots Review List
    const reviewList = el('div', { className: 'st-review-list' });
    result.breakdown.forEach((row, idx) => {
      reviewList.appendChild(
        el('div', { className: 'st-review-item' }, [
          el('div', { className: 'st-review-meta' }, [
            el('strong', { text: `Q${idx + 1} · ${row.spot.pillarName} (${row.isBest ? '✓ 0.00 pt' : `−${row.evLoss.toFixed(2)} pt`})` }),
            el('span', { text: `${copy.pickPrefix}${row.pickedOpt.name}` }),
            !row.isBest ? el('span', { text: `${copy.bestPrefix}${row.bestOpt.name}` }) : null
          ]),
          el('a', {
            className: 'btn btn-ghost btn-sm',
            href: solverHref(row.spot),
            target: '_blank',
            rel: 'noopener',
            text: copy.openInSolver
          })
        ])
      );
    });
    card.appendChild(
      el('div', { className: 'st-section-box' }, [
        el('h3', { text: copy.reviewHeading }),
        reviewList
      ])
    );

    // App Conversion Box
    card.appendChild(
      el('div', { className: 'st-section-box', style: 'margin-bottom:0;' }, [
        el('h3', { text: copy.appBoxTitle }),
        el('p', { className: 'st-spot-sub', text: copy.appBoxDesc, style: 'margin-bottom:12px;' }),
        el('div', { className: 'st-share-actions', style: 'margin-bottom:0;' }, [
          el('a', {
            className: 'btn btn-gold btn-sm',
            href: `${WEB_APP_URL}?mode=flat&lang=${lang}`,
            target: '_blank',
            rel: 'noopener',
            text: copy.appWebBtn
          }),
          el('a', {
            className: 'btn btn-ghost btn-sm',
            href: APP_STORE_URL,
            target: '_blank',
            rel: 'noopener',
            text: copy.appIosBtn
          })
        ])
      ])
    );

    card.appendChild(el('p', { className: 'st-disclaimer', text: copy.disclaimer }));

    root.replaceChildren(card);
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  renderQuestion(false);
})();
