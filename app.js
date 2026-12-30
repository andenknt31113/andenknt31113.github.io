(() => {
  'use strict';

  const APP_STORE_URL = 'https://apps.apple.com/app/id6757732173';
  const WEB_APP_URL = 'https://app.ofcoptimizer.com/';
  const ASSET_BASE = document.documentElement.dataset.assetBase || '';
  const PAGE_DEFAULT_LANG = document.documentElement.dataset.defaultLang || '';

  /* ---------------- i18n Static Copy ---------------- */
  const COPY = {
    ja: {
      page_title: 'OFC Optimizer — 無料チャイポ（OFC パイナップル）AI ソルバー＆練習アプリ',
      nav_webapp: 'Web版アプリ ↗',
      nav_appstore: 'App Store ↗',
      nav_quiz: '無料クイズ',
      nav_features: '機能',
      nav_data: 'FLデータ',
      nav_pricing: '料金',
      cta_store_short: 'Web版を開く ↗',
      hero_eyebrow: 'チャイポの練習・復習に｜Web・iPhone 対応',
      hero_title: 'OFC Pineapple を、<br />勘から<span class="gold">「期待値」</span>へ。',
      hero_sub:
        '迷った手札を入力して、置き方ごとの期待値（EV）を比較できます。平場の解析とAIによる1局レビューは、登録なしで毎日各1回無料です。',
      cta_download: 'iPhone アプリ',
      cta_open_webapp: 'ソルバーを試す',
      cta_open_daily: '今日の 1 問をブラウザで体験',
      pill_offline: 'iPhone でオフライン動作',
      pill_decks: '54枚・52枚 両対応',
      pill_stacks: '2人卓・3人卓（3-Way）',
      pill_webapp: 'FL 3 ルール・50pt〜∞',
      quiz_kicker: '実戦 OFC クイズ',
      quiz_heading: 'この手札、どう置く？',
      quiz_desc:
        '初手・2人卓・3人卓の例題で、置き方ごとの期待値とファウル率を比較。デッキとルールは問題ごとに表示します。初手の期待値は探索による推定です。',
      feat_kicker: '主要機能',
      feat_heading: '強くなるために必要な道具を、スマホにも PC にも。',
      feat_desc:
        '画像をタップすると拡大できます。Web版はブラウザで、iPhoneアプリはオフラインでも解析できます。',
      data_kicker: 'ソルバー実測データ',
      data_heading: 'スタック深さとジョーカー有無で、FL 価値は別物になる。',
      data_desc:
        '「スタック無限・54枚」の感覚のまま 50pt 卓や 52 枚（ジョーカーなし）卓を打つと、Trips 特攻で大きく期待値を落とします。アプリ内では 1 タップで卓条件を切替可能。',
      chart1_cap:
        '54枚（JK2枚）1対1実戦 FL 価値：Trips（17枚）は ∞ 76.4pt → 50pt 21.5pt（-72%）。KK（15枚）も 13.0pt → 10.0pt へ下がり、QQ（14枚）は 3pt 前後のまま。',
      chart2_cap:
        '54枚 vs 52枚（JKなし）：ジョーカーが抜けると Trips は 76.4pt → 45.9pt（-40%）へ急落。一方、相手の反撃FLも減るため QQ は 52枚（7.8pt）の方が高くなります。',
      methodology_note:
        '計測条件（1対1実戦モデル）：厳密 FL ソルバー＋1対1対局シミュレーション（同枚数リファンタジー：トップ Trips / ボトム Quads+ のみ継続）。自分の FL 中に相手が通常ハンドから FL に入り返す「反撃 FL」と実効スタック上限まで正確に差し引いた実戦純期待値です。誤差の目安（∞・54枚）：QQ 0.2 / KK 0.3 / AA 0.9 / Trips 1.7 pt ほど。',
      price_kicker: '料金プラン',
      price_heading: 'まずは無料で体験。本格研究には Pro。',
      price_desc:
        '無料お試しは登録不要。Pro プランは Web ブラウザ（PC・Android・iPhone）からも iPhone アプリからも同じ 4 プラン（買い切り / 年額 / 月額 / 週間）を契約でき、1 つの契約をアカウント連携で Web ⇔ iPhone 間でそのまま共有できます。',
      pricing_footnote:
        '※ 表示価格は日本（JPY）／米国（USD）の基準目安です。Web Pro プラン（買い切り / 年額 / 月額 / 週間）はブラウザ版アプリ内から Google ログインで直接契約でき、iOS アプリ版は App Store（各地域通貨・為替レート準拠）で契約できます。サブスクリプションは Web 設定の請求管理画面または iOS「設定」からいつでも解約できます。買い切りプランは自動更新されません。',
      faq_heading: 'よくある質問',
      final_title: '今日の 1 問から、期待値ベースの OFC へ。',
      final_desc:
        'Web版は登録なしで試せます。オフラインで練習したい方は、iPhoneアプリをご利用ください。',
      footer_privacy: 'プライバシーポリシー',
      footer_terms: '利用規約（Apple EULA）',
      footer_terms_web: '利用規約（Web 版）',
      footer_tokushoho: '特定商取引法に基づく表記',
      footer_support: 'お問い合わせ',
      // Quiz UI labels
      quiz_solved_fmt: (ok, total) => `${ok} / ${total} 問正解`,
      quiz_my_board: 'あなたの盤面',
      quiz_opp_board: '相手の公開盤面',
      quiz_draw_label: '今回の 3 枚ドロー（2 枚配置・1 枚捨て）',
      quiz_row_top: 'トップ',
      quiz_row_mid: 'ミドル',
      quiz_row_bot: 'ボトム',
      quiz_ok_badge: '✓ 正解！ AI 最善 #1 と完全一致',
      quiz_miss_badge: (loss) => `惜しい！ 最善と -${loss} pt 差`,
      quiz_best_tag: '#1 最善',
      quiz_next_btn: '次の問題へ',
      quiz_retry_btn: 'もう一度選ぶ',
      quiz_web_cta: 'この盤面をソルバーで開く ↗',
      quiz_app_cta: 'iOS アプリで「今日の 1 問」を解く ↗',
      quiz_share_x: '結果を X でシェア',
      lightbox_close: '画像の拡大表示を閉じる'
    },
    en: {
      page_title: 'OFC Solver & Free Pineapple Poker Trainer | OFC Optimizer',
      nav_webapp: 'Web App ↗',
      nav_appstore: 'App Store ↗',
      nav_quiz: 'Free Quiz',
      nav_features: 'Features',
      nav_data: 'FL Data',
      nav_pricing: 'Pricing',
      cta_store_short: 'Open Web App ↗',
      hero_eyebrow: 'Open Face Chinese Poker · Pineapple',
      hero_title: 'Find the best placement with the <span class="gold">OFC solver.</span>',
      hero_sub:
        'Enter a hand you played to see how many points each move was worth. Get one free solve and one hand review per day. No signup required.',
      cta_download: 'iPhone app',
      cta_open_webapp: 'Try the solver',
      cta_open_daily: 'Play Free Daily Spot',
      pill_offline: 'Offline on iPhone',
      pill_decks: '52 or 54 cards',
      pill_stacks: '2 or 3 players',
      pill_webapp: '3 Fantasyland rules',
      quiz_kicker: 'Free OFC puzzles',
      quiz_heading: 'How would you play this hand?',
      quiz_desc:
        'Try free opening, heads-up, and 3-way puzzles. Compare expected points and foul risk; each puzzle shows its deck and rules. Opening-hand EV is a search estimate.',
      feat_kicker: 'How to practice',
      feat_heading: 'Replay the decision that cost you the most',
      feat_desc:
        'Play a hand against the computer, review all five streets and try a different placement. Tap a screenshot to see the details.',
      data_kicker: 'Solver EV Benchmarks',
      data_heading: 'What is Fantasyland worth in your game?',
      data_desc:
        'In our heads-up simulations with two jokers, the value of a 17-card Fantasyland hand fell from 76.4 to 21.5 points when we capped the stack at 50 points. Compare the rules you play below.',
      chart1_cap:
        '54-Card (2 Jokers) 1-on-1 FL EV by effective stack: 17-card Trips drops from 76.4pt (∞) to 21.5pt (50pt, -72%) and 15-card KK from 13.0pt to 10.0pt, while 14-card QQ stays near 3pt.',
      chart2_cap:
        '54-Card vs 52-Card (No Jokers): Removing 2 Jokers cuts 17-card Trips from 76.4pt to 45.9pt (-40%)—yet boosts 14-card QQ from 2.6pt to 7.8pt because opponents rarely counter-FL without Jokers.',
      methodology_note:
        'Methodology (True 1-on-1 Model): Exact FL solver + heads-up match model with same-card Re-Fantasy (Top Trips / Bottom Quads+). Accounts for both stack caps and opponent counter-FL from regular play. Standard error at ∞ (54c): QQ 0.2 / KK 0.3 / AA 0.9 / Trips 1.7 pt.',
      price_kicker: 'Pricing',
      price_heading: 'What do you want to practice?',
      price_desc:
        'Start free. Standard gives you unlimited Fantasyland practice on iPhone. Choose Pro for unlimited hand analysis and reviews, then link your account to use it on the web and iPhone.',
      pricing_footnote:
        'Displayed USD / JPY prices are reference tiers. Web Pro (Lifetime / Annual / Monthly / Weekly) bills directly in the browser after Google Sign-In; iOS plans bill via App Store (local currency & tax rules). Cancel subscriptions anytime in the Web Billing Portal or iOS Settings. Lifetime plans never auto-renew.',
      faq_heading: 'Frequently Asked Questions',
      final_title: 'Have a hand in mind?',
      final_desc:
        'Enter your cards and compare placements for free. You can also practice with the daily puzzle.',
      footer_privacy: 'Privacy Policy',
      footer_terms: 'Terms of Use (Apple EULA)',
      footer_terms_web: 'Terms of Use (Web)',
      footer_tokushoho: 'Specified Commercial Transactions Notice',
      footer_support: 'Contact Support',
      // Quiz UI labels
      quiz_solved_fmt: (ok, total) => `${ok} / ${total} Correct`,
      quiz_my_board: 'Your Board',
      quiz_opp_board: 'Opponent Visible Board',
      quiz_draw_label: 'Your 3-Card Draw (Place 2 · Discard 1)',
      quiz_row_top: 'Top',
      quiz_row_mid: 'Middle',
      quiz_row_bot: 'Bottom',
      quiz_ok_badge: '✓ Spot On! Matches Exact #1 Best',
      quiz_miss_badge: (loss) => `Close! -${loss} pt EV vs Best`,
      quiz_best_tag: '#1 BEST',
      quiz_next_btn: 'Next Spot',
      quiz_retry_btn: 'Try Again',
      quiz_web_cta: 'Open this hand in the solver ↗',
      quiz_app_cta: 'Play Daily Spots on iOS ↗',
      quiz_share_x: 'Share on X',
      lightbox_close: 'Close image preview'
    }
  };

  /* ---------------- Verified Quiz Data (True 1-on-1 FL Table) ---------------- */
  const QUIZZES = [
    {
      id: 'pro-d1-s3-08',
      streetNumber: 3, position: 'ip', discards: ['6d', '4h'],
      tabJa: 'Q1 · S3（QQ 確定 vs FH）',
      tabEn: 'Q1 · S3 (QQ Lock vs FH)',
      deckJa: '54枚（JK2枚）',
      deckEn: '54-Card (2 Jokers)',
      stackJa: '実効スタック：無限（∞）',
      stackEn: 'Effective Stack: ∞',
      streetJa: 'ストリート 3（残り 1 ストリート）',
      streetEn: 'Street 3 (1 Street Left)',
      titleJa: '残り 1 ストリート！「100% QQ FL 確定」を蹴って Q♦ を捨てるべきか？',
      titleEn: 'One Street Left! Should You Reject 100% QQ FL and Discard Q♦?',
      subJa: '【実効スタック：無限の卓】ミドル 8 トリップス完成済み。Q♦ でトップ QQ を確定させるか、Q♦ を捨ててボトム 9 フルハウスを完成させるか。',
      subEn: '[∞ Stack Table] Middle 8-trips is locked. Take guaranteed QQ Fantasyland on Top, or discard Q♦ to complete a Bottom Full House?',
      myBoard: {
        top: ['Ac', 'Qh'],
        mid: ['8s', '8d', '8c', '4d'],
        bot: ['9h', '9c', 'Jd']
      },
      oppBoard: {
        top: ['Ks', '6h', '2d'],
        mid: ['7d', '7c', '5s', '5c', '2h'],
        bot: ['Js', 'Th', '8h']
      },
      oppCount: '11/13',
      draw: ['9s', 'Qd', 'Jh'],
      bestIdx: 1,
      options: [
        {
          label: 'A',
          nameJa: 'QQ FL 100% 確定ライン',
          nameEn: 'Lock 100% QQ Fantasyland',
          moveJa: 'Q♦→TOP, 9♠→BOT（捨て J♥）',
          moveEn: 'Q♦→TOP, 9♠→BOT (disc J♥)',
          ev: 21.44,
          fl: 100,
          foul: 0,
          rank: 5,
          noteJa: 'QQ 100%',
          noteEn: 'QQ 100%'
        },
        {
          label: 'B',
          nameJa: 'Q♦ を捨ててボトム 9 フルハウス完成！',
          nameEn: 'Discard Q♦ & Complete 9s Full of Jacks!',
          moveJa: '9♠→BOT, J♥→BOT（捨て Q♦）',
          moveEn: '9♠→BOT, J♥→BOT (disc Q♦)',
          ev: 37.59,
          fl: 60.6,
          foul: 0,
          rank: 1,
          noteJa: 'AA 47.0% · FH +6',
          noteEn: 'AA 47.0% · FH +6'
        },
        {
          label: 'C',
          nameJa: '9♠ ボトム＋J♥ ミドル（Q♦ 捨て）',
          nameEn: 'Keep 9-Trips Bottom, J♥ Middle (disc Q♦)',
          moveJa: '9♠→BOT, J♥→MID（捨て Q♦）',
          moveEn: '9♠→BOT, J♥→MID (disc Q♦)',
          ev: 30.73,
          fl: 60.6,
          foul: 0,
          rank: 3,
          noteJa: 'AA 47.0%',
          noteEn: 'AA 47.0%'
        }
      ],
      flipNoteJa: '50点上限でもBが優位。Aは+22.14点、Bは+30.82点で、差は16.15点から8.68点に縮まる。',
      flipNoteEn: 'A 50-point cap narrows the gap from 16.15 to 8.68 points. B still leads at +30.82 versus +22.14 for A.',
      explainJa: 'Q♦を捨てて9♠とJ♥をボトムへ。今すぐフルハウスが完成し、トップの最後の1枠でAAやQQも狙える。Aはファンタジー確定でも、ボトムの得点とAAの可能性を失う。',
      explainEn: 'Discard Q♦ and put 9♠ and J♥ on the bottom. That locks in a full house and leaves a top slot for an ace or queen. A guarantees Fantasyland but gives up the full house and the chance to make aces.',
      methodJa: '終盤厳密計算 (Exact S3) · 54枚 · 1対1実戦 FL テーブル',
      methodEn: 'Exact S3 Solver · 54-Card · True 1-on-1 FL Table'
    },
    {
      id: 'pro-d3-s3-02',
      streetNumber: 3, position: 'oop', discards: ['5h', '4s'],
      tabJa: 'Q2 · S3（JK の横に 2♠ vs 4♦）',
      tabEn: 'Q2 · S3 (JK + 2♠ vs 4♦)',
      deckJa: '54枚（JK2枚）',
      deckEn: '54-Card (2 Jokers)',
      stackJa: '実効スタック：無限（∞）',
      stackEn: 'Effective Stack: ∞',
      streetJa: 'ストリート 3（残り 1 ストリート）',
      streetEn: 'Street 3 (1 Street Left)',
      titleJa: 'トップ「JK・9♦」に置くべきは 4♦？ それとも小さい 2♠？',
      titleEn: 'Top Has "JK + 9♦": Place 4♦ or the Smaller 2♠?',
      subJa: '【実効スタック：無限の卓】ボトムはクラブ 4 枚でフラッシュ待ち。今回の 3♥ でミドルに 33 ワンペアを作ったあと、トップの「JK・9♦」には大きい 4♦ と小さい 2♠ のどちらを置くべきか？',
      subEn: '[∞ Stack Table] Bottom holds a 4-card club flush draw. After placing 3♥ in Middle for Pair of 3s, should you put the higher 4♦ or the smaller 2♠ next to JK 9♦ on Top?',
      myBoard: {
        top: ['JK', '9d'],
        mid: ['Qd', '3s', 'Jd'],
        bot: ['6c', '2c', '5c', '9c']
      },
      oppBoard: {
        top: ['Ah', 'Ks'],
        mid: ['6d', '6s', '2d'],
        bot: ['Th', '8h', '8d', '8c']
      },
      oppCount: '9/13',
      draw: ['4d', '3h', '2s'],
      bestIdx: 1,
      options: [
        {
          label: 'A',
          nameJa: 'キッカー重視で 4♦ をトップへ',
          nameEn: 'Put Higher 4♦ on Top + 33 in Middle',
          moveJa: '4♦→TOP, 3♥→MID（捨て 2♠）',
          moveEn: '4♦→TOP, 3♥→MID (disc 2♠)',
          ev: -19.52,
          fl: 0,
          foul: 16.3,
          rank: 2,
          noteJa: '4♦ · 3♥',
          noteEn: '4♦ · 3♥'
        },
        {
          label: 'B',
          nameJa: 'あえて小さい 2♠ をトップへ！（33 ミドル）',
          nameEn: 'Put the Smaller 2♠ on Top + 33 in Middle!',
          moveJa: '2♠→TOP, 3♥→MID（捨て 4♦）',
          moveEn: '2♠→TOP, 3♥→MID (disc 4♦)',
          ev: -18.90,
          fl: 0,
          foul: 16.3,
          rank: 1,
          noteJa: '22 < 33',
          noteEn: '22 < 33'
        },
        {
          label: 'C',
          nameJa: 'ファウル半減（7.2%）の超安全ライン',
          nameEn: 'Cut Foul Risk in Half (7.2% Ultra-Safe)',
          moveJa: '2♠→TOP, 4♦→MID（捨て 3♥）',
          moveEn: '2♠→TOP, 4♦→MID (disc 3♥)',
          ev: -20.21,
          fl: 0,
          foul: 7.2,
          rank: 4,
          noteJa: '−1.31 pt',
          noteEn: '−1.31 pt'
        }
      ],
      flipNoteJa: 'ミドルが33で止まったら、トップの22は成立する。44はミドルより強くなるので使えない。',
      flipNoteEn: 'If the middle finishes with threes, a pair of twos fits on top. Fours would outrank the middle.',
      explainJa: 'Bは3♥をミドル、2♠をトップに置く。Aとファウル率は同じ16.3%でも、Bならジョーカーで22を作って相手のAハイに勝てる場面があり、期待値が0.61点高い。',
      explainEn: 'Place 3♥ in the middle and 2♠ on top. Both A and B foul 16.3% of the time. B gains 0.61 points because the joker can pair the two and beat an ace-high top when the middle stays at threes.',
      methodJa: '終盤厳密計算 (Exact S3) · 54枚 · 上級実戦スポット',
      methodEn: 'Exact S3 Solver · 54-Card · Master Spot'
    },
    {
      id: 'pro-d3-s2-11',
      streetNumber: 2, position: 'ip', discards: ['Qh'],
      tabJa: 'Q3 · S2（トップ JK ＋ Q♣）',
      tabEn: 'Q3 · S2 (Top JK + Q♣)',
      deckJa: '54枚（JK2枚）',
      deckEn: '54-Card (2 Jokers)',
      stackJa: '実効スタック：無限（∞）',
      stackEn: 'Effective Stack: ∞',
      streetJa: 'ストリート 2（残り 2 ストリート）',
      streetEn: 'Street 2 (2 Streets Left)',
      titleJa: 'トップにジョーカー、引き札に Q♣。トップに置く？ 捨てる？',
      titleEn: 'A joker on top. Place Q♣ or discard it?',
      subJa: '【実効スタック：無制限】ボトムは9と7のツーペア。ジョーカーの横に Q♣ を置くか、捨ててトップの2枠を残すか？',
      subEn: 'With no stack cap, you have nines and sevens on the bottom. Do you place Q♣ next to the joker or discard it and leave two slots open on top?',
      myBoard: {
        top: ['JK'],
        mid: ['6c', '3s'],
        bot: ['9d', '9s', '7c', '7s']
      },
      oppBoard: {
        top: ['Ah', 'Qd'],
        mid: ['4c', '4s', '3h', '2s'],
        bot: ['Td', 'Tc', '8d']
      },
      oppCount: '9/13',
      draw: ['Qc', '6d', '2h'],
      bestIdx: 1,
      options: [
        {
          label: 'A',
          nameJa: 'Q♣ をトップへ（FL 66.7%）',
          nameEn: 'Place Q♣ on Top (66.7% FL)',
          moveJa: '6♦→MID, Q♣→TOP（捨て 2♥）',
          moveEn: '6♦→MID, Q♣→TOP (disc 2♥)',
          ev: 13.05,
          fl: 66.7,
          foul: 4.5,
          rank: 3,
          noteJa: '50pt · +11.73',
          noteEn: '50pt · +11.73'
        },
        {
          label: 'B',
          nameJa: 'あえて Q♣ を捨てる！（トップ 2 枠空き維持）',
          nameEn: 'Discard Q♣! Keep 2 Top Slots Open for KK/AA',
          moveJa: '6♦→MID, 2♥→MID（捨て Q♣）',
          moveEn: '6♦→MID, 2♥→MID (disc Q♣)',
          ev: 15.25,
          fl: 58.7,
          foul: 2.8,
          rank: 1,
          noteJa: 'AA 33.9% · KK 20.6%',
          noteEn: 'AA 33.9% · KK 20.6%'
        },
        {
          label: 'C',
          nameJa: 'Q♣ をミドルへ',
          nameEn: 'Place Q♣ in the middle',
          moveJa: '6♦→MID, Q♣→MID（捨て 2♥）',
          moveEn: '6♦→MID, Q♣→MID (disc 2♥)',
          ev: 10.84,
          fl: 45.3,
          foul: 8.6,
          rank: 4,
          noteJa: '−4.40 pt',
          noteEn: '−4.40 pt'
        }
      ],
      flipNoteJa: '50点上限ではBが+12.53点、Aが+11.73点。差は2.19点から0.80点に縮まる。',
      flipNoteEn: 'With a 50-point cap, B scores +12.53 and A scores +11.73. The gap drops from 2.19 to 0.80 points.',
      explainJa: '6♦と2♥をミドルに置き、Q♣を捨てる。トップに2枠を残してKKやAAを狙える。Aはファンタジーに入る確率が高く、Bは入ったときの価値も含めた期待値で勝る。',
      explainEn: 'Place 6♦ and 2♥ in the middle and discard Q♣. Two open slots on top keep kings and aces in play. A reaches Fantasyland more often. B has higher expected points because the stronger entries are worth more.',
      methodJa: 'S2–S4 厳密計算 (Exact S2) · スタック無限 vs 実効 50pt',
      methodEn: 'Exact S2–S4 Solver · ∞ Stack vs 50pt Stack'
    }
  ];
  if (typeof ofcExpandedQuizzes === 'function') {
    const ja = ofcExpandedQuizzes('ja');
    const en = ofcExpandedQuizzes('en');
    const keys = ['tab','deck','stack','street','title','sub','explain','method','flipNote'];
    QUIZZES.push(...ja.map((q,j) => {
      const localized = Object.fromEntries(keys.flatMap(k => [[k+'Ja',q[k]],[k+'En',en[j][k]]]));
      return {...q,...localized,options:q.options.map((option,i)=>({
        ...option,nameJa:option.name,nameEn:en[j].options[i].name,
        moveJa:option.move,moveEn:en[j].options[i].move,noteJa:'',noteEn:''
      }))};
    }));
  }


  /* ---------------- Features, Pricing & FAQ Data ---------------- */
  const FEATURES = [
    {
      shot: '01-game-review',
      tagJa: 'AI GAME REVIEW',
      tagEn: 'AI GAME REVIEW',
      titleJa: '1 局まるごと AI レビュー',
      titleEn: 'Review a complete hand',
      descJa: '対局直後に S0〜S4 の全ストリートを自動採点。精度スコア・総 EV 損失・悪手ハイライトを 1 画面で確認し、弱点をそのまま再挑戦できます。',
      descEn: 'See which street cost you the most expected points. Replay that decision with the same cards.'
    },
    {
      shot: '02-flat-solver-pro',
      tagJa: 'HAND SOLVER PRO',
      tagEn: 'HAND SOLVER PRO',
      titleJa: '全ストリート通常ハンドソルバー（HU / 3-Way・FL 3 ルール）',
      titleEn: 'Compare placements on any street',
      descJa: '54枚/52枚・Ultimate / Progressive / Classic・HU / 3-Way（相手 2 人盤面・UTG/MP/BTN）・実効スタック（50pt〜∞＋任意入力）を 1 タップ切替。Web 版は、最初の 5 枚からいつも精密に計算します。',
      descEn: 'Set the deck, stack and Fantasyland rules to match your game. Enter the cards you can see and compare the expected points for each play.'
    },
    {
      shot: '03-daily-spot-drills',
      tagJa: 'DAILY SPOT & PRO DRILLS',
      tagEn: 'DAILY SPOT & PRO DRILLS',
      titleJa: '今日の 1 問＆実戦プロドリル',
      titleEn: 'Free Daily Spot & Pro Drills',
      descJa: 'AI 同士の対局から抽出した勝負所だけを収録。初級・中級・上級と実戦ミスの自動復習デッキで短時間トレーニング。',
      descEn: 'Solve a new puzzle every day. Pro drills let you revisit missed decisions and practice by difficulty.'
    },
    {
      shot: '04-compact-keyboard',
      tagJa: 'FANTASY SOLVER + 4×13 KEYBOARD',
      tagEn: 'FANTASY SOLVER + 4×13 KEYBOARD',
      titleJa: '厳密ファンタジー解析＆片手 4×13 入力',
      titleEn: 'Exact Fantasy Solver & 4×13 Keyboard',
      descJa: '14〜17 枚のファンタジーランドを全パターンから厳密最適化。4×13 スート配列キーボードで実卓のハンドも爆速入力。',
      descEn: 'Instant exact solver for 14–17 card Fantasyland hands, paired with a fast one-handed 4×13 suited card keyboard.'
    },
    {
      shot: '05-battle-home',
      tagJa: 'OFFLINE PRO CPU BATTLE',
      tagEn: 'OFFLINE PRO CPU BATTLE',
      titleJa: 'オフライン最強 AI 対戦（HU・3-Way / 入門〜Pro AI）',
      titleEn: 'Offline AI Battles (HU & 3-Way · Beginner to Pro AI)',
      descJa: '通信ゼロでサクサク打てる実戦卓。HU・3-Way、54枚・52枚対応、対局履歴やブックマークからいつでも AI 1 局レビューへ直行。',
      descEn: 'Play fast offline matches across HU & 3-Way, 54-card & 52-card rules, bookmark tough hands, and launch full AI reviews with one tap.'
    },
    {
      shot: '06-quick-score-calc',
      tagJa: '5-SECOND LIVE SETTLEMENT',
      tagEn: '5-SECOND LIVE SETTLEMENT',
      titleJa: '実卓 5 秒簡易役入力＆ HU / 3-Way 点数計算',
      titleEn: '5-Second Quick Calc & HU / 3-Way Scorer',
      descJa: 'リアル卓・ホームゲームでの点数計算ミスをゼロに。役を選ぶだけの 5 秒モードと 26 枚（HU）／ 39 枚（3-Way）直接入力モードの両方を搭載。',
      descEn: 'Eliminate home-game scoring errors with both 5-second quick rank entry and full 26-card (HU) / 39-card (3-Way) board verification.'
    }
  ];

  const PRICING = {
    ja: [
      {
        name: 'Free',
        badge: '',
        price: '¥0',
        unit: '',
        sub: '登録不要で今すぐ体験',
        featured: false,
        skus: null,
        items: [
          '通常ハンドソルバー 1 日 1 回（広告なし）',
          'AI 1 局レビュー 1 日 1 局',
          '今日の 1 問（毎日無料）＋ ドリル 1 日 3 問',
          'ファンタジーソルバー＆練習 1 日 3 回',
          'CPU 対戦（入門〜標準 AI）無制限',
          '5 秒点数計算＆ HU / 3-Way フル盤面計算無制限'
        ],
        primaryCta: { label: 'Web 版をブラウザで今すぐ試す', href: WEB_APP_URL, style: 'btn-webapp-soft' },
        secondaryCta: { label: 'iPhone アプリ（App Store）', href: APP_STORE_URL, style: 'btn-ghost' }
      },
      {
        name: 'Standard',
        badge: 'iOS アプリ限定',
        price: '¥980',
        unit: '/ 月',
        sub: '週間 ¥480 · 買い切り ¥14,800',
        featured: false,
        skus: null,
        items: [
          'ファンタジーソルバー無制限（14〜17 枚）',
          'ファンタジートレーニング無制限',
          '対戦のファンタジー局「最適解」無制限',
          '広告完全非表示'
        ],
        primaryCta: { label: 'App Store で確認', href: APP_STORE_URL, style: 'btn-ghost' }
      },
      {
        name: 'Pro',
        badge: 'おすすめ · Web / iOS 共通',
        price: '¥5,980',
        unit: '/ 月',
        sub: 'Web ブラウザから直接契約 OK · 1 つの Pro を全端末で共有',
        featured: true,
        skus: [
          { label: 'Pro 買い切り', val: '¥88,000' },
          { label: 'Pro 年額（約19% OFF）', val: '¥58,000 / 年' },
          { label: 'Pro 月額', val: '¥5,980 / 月' },
          { label: 'Pro 週間', val: '¥1,980 / 週' }
        ],
        items: [
          '通常ハンドソルバー（S0〜S4・54枚/52枚・FL 3 ルール・HU/3-Way・全スタック）回数無制限＆待ち時間ゼロ',
          'AI 1 局レビュー＆実戦ミス自動復習無制限',
          'Pro 限定「Pro AI」最上位 AI 対戦＆実戦プロドリル無制限',
          'Web ⇔ iPhone アプリで 1 つの Pro 契約をアカウント共有',
          'Standard の全機能（ファンタジー無制限・広告なし）込み'
        ],
        primaryCta: { label: 'Web 版で Pro を始める', href: `${WEB_APP_URL}?open=pro`, style: 'btn-gold' },
        secondaryCta: { label: 'App Store（iPhone アプリ）で見る', href: APP_STORE_URL, style: 'btn-ghost' }
      }
    ],
    en: [
      {
        name: 'Free',
        badge: '',
        price: '$0',
        unit: '',
        sub: 'No sign-up required',
        featured: false,
        skus: null,
        items: [
          'Hand Solver: 1 free solve/day (no ad gate)',
          'AI Full-Hand Review: 1 full hand/day',
          'Free Daily Spot + 3 Spot Drills/day',
          'Fantasy Solver & Training: 3/day',
          'Unlimited offline CPU battles (Beginner–Standard AI)',
          'Unlimited 5-second & HU / 3-Way Score Calculator'
        ],
        primaryCta: { label: 'Try the hand solver', href: `${WEB_APP_URL}?mode=flat&lang=en`, style: 'btn-webapp-soft' },
        secondaryCta: { label: 'iPhone App (App Store)', href: APP_STORE_URL, style: 'btn-ghost' }
      },
      {
        name: 'Standard',
        badge: 'iOS APP ONLY',
        price: '$6.99',
        unit: '/ mo',
        sub: 'Weekly $2.98 · Lifetime $99.99 (approx.)',
        featured: false,
        skus: null,
        items: [
          'Unlimited Exact Fantasy Solver (14–17 cards)',
          'Unlimited Fantasy Training AI compare',
          'Unlimited "Optimal" in CPU Battle Fantasyland',
          '100% Ad-free experience'
        ],
        primaryCta: { label: 'View on App Store', href: APP_STORE_URL, style: 'btn-ghost' }
      },
      {
        name: 'Pro',
        badge: 'POPULAR · WEB & iOS',
        price: '$39.99',
        unit: '/ mo',
        sub: 'One plan for web and iPhone',
        featured: true,
        skus: [
          { label: 'Pro Lifetime', val: '$599.99 once' },
          { label: 'Pro Annual (~19% off)', val: '$389.99 / yr' },
          { label: 'Pro Monthly', val: '$39.99 / mo' },
          { label: 'Pro Weekly', val: '$14.99 / wk' }
        ],
        items: [
          'Unlimited Hand Solver (S0–S4, 54c/52c, 3 FL rules, HU/3-Way, 50pt–∞) with zero server queue',
          'Unlimited AI Full-Hand Reviews & mistake replay',
          'Pro-exclusive "Pro AI" opponent & unlimited Pro Spot Drills',
          'Share 1 Pro plan across Web & iPhone app via Account Sync',
          'Includes all Standard features & zero ads'
        ],
        primaryCta: { label: 'View Pro plans on the web', href: `${WEB_APP_URL}?open=pro&lang=en`, style: 'btn-gold' },
        secondaryCta: { label: 'View on App Store (iPhone)', href: APP_STORE_URL, style: 'btn-ghost' }
      }
    ]
  };

  const FAQS = {
    ja: [
      {
        q: 'PC や Android でも使えますか？',
        a: 'はい。PC や Android スマホのブラウザからそのまま操作できる Web 版アプリを公開しています。無料お試しは登録不要ですぐ開始でき、スマホは「ホーム画面に追加」でアプリ感覚で使えます。Google ログインするとスマホ⇔PC の対局履歴・保存局面の自動同期に加え、ブラウザからそのまま Web Pro プラン（買い切り ¥88,000 / 年額 ¥58,000 / 月額 ¥5,980 / 週間 ¥1,980・回数無制限＆待ち時間ゼロ）を契約して利用できます（iOS アプリ版との Pro 共有にも対応）。'
      },
      {
        q: '52 枚（ジョーカーなし）や Progressive / Classic・3 人卓（3-Way）にも対応していますか？',
        a: 'はい。54 枚（ジョーカー 2 枚）と 52 枚（ジョーカーなし）の両デッキに加え、Ultimate（継続維持）・Progressive（継続 14 枚リセット）・Classic（一律 14 枚）の 3 つの FL ルール、さらに HU（2 人卓）と 3-Way（3 人卓：相手 2 人盤面入力・UTG/MP/BTN・専用 3-Way FL 価値表）を 1 タップで切り替えられます。'
      },
      {
        q: 'オフライン環境でもソルバーは動きますか？',
        a: 'iPhoneアプリはオフラインで解析できます。Web版も計算は端末内で行いますが、無料枠や契約の確認にインターネット接続が必要です。'
      },
      {
        q: 'Pro 買い切りプラン（¥88,000）は何が含まれますか？',
        a: '全 Pro 機能（通常ハンドソルバー・AI 1局レビュー・Pro AI 対戦・実戦プロドリル・ファンタジー無制限・広告なし）を追加課金や自動更新なく利用できます。Web ブラウザ版（Google ログイン）でも iPhone アプリ（App Store）でも契約でき、「設定 → アカウント連携」で Web ⇔ iPhone 間で共有できます。'
      },
      {
        q: 'まず無料でどこまで試せますか？',
        a: '通常ハンドソルバー 1 日 1 回、AI 1 局レビュー 1 日 1 局、今日の 1 問（毎日無料）、CPU 対戦（入門〜標準 AI）、ファンタジーソルバー（1 日 3 回）をすべて無料で体験してから Pro を検討できます。'
      }
    ],
    en: [
      {
        q: 'What can I practice for free?',
        a: 'Each day you get one hand analysis, one full hand review and a new puzzle. You can also play unlimited hands against the free computer opponents.'
      },
      {
        q: 'Can I use OFC Optimizer on PC or Android?',
        a: 'Yes. Open the web app in your browser. You can practice without an account or sign in with Google to sync your saved hands.'
      },
      {
        q: 'Can I practice without jokers?',
        a: 'Yes. Choose a 52-card deck or add two jokers. You can play heads-up or three-handed with Classic, Progressive or Ultimate Fantasyland rules.'
      },
      {
        q: 'Can I review a hand offline?',
        a: 'Yes. The iPhone app runs the solver on your device. The web version needs a connection to check free usage or your subscription.'
      },
      {
        q: 'Can I use Pro on both web and iPhone?',
        a: 'Yes. Link your accounts in Settings to use the same Pro plan on both. You only need one purchase.'
      }
    ]
  };

  /* ---------------- State ---------------- */
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'ja' || qLang === 'en') return qLang;
    if (PAGE_DEFAULT_LANG === 'ja' || PAGE_DEFAULT_LANG === 'en') return PAGE_DEFAULT_LANG;
    return navigator.language && navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }

  let lang = detectInitialLang();
  let activeQuizIdx = ofcQuizStart(QUIZZES, window.location.search);
  window.addEventListener('hashchange', () => ofcQuizLanguageLinks(QUIZZES[activeQuizIdx].id));
  const quizAnswers = {}; // { [quizId]: optionIndex }

  /* ---------------- Helpers ---------------- */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children) {
      for (const c of Array.isArray(children) ? children : [children]) {
        if (c === null || c === undefined) continue;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function renderCard(code, large = false) {
    if (code === 'JK') {
      return el('span', { className: `pcard suit-jk${large ? ' pcard-lg' : ''}`, text: 'JK' });
    }
    const rank = code.slice(0, -1);
    const s = code.slice(-1);
    const suitMap = { s: '♠', h: '♥', d: '♦', c: '♣' };
    return el('span', {
      className: `pcard suit-${s}${large ? ' pcard-lg' : ''}`,
      text: `${rank}${suitMap[s] || s}`
    });
  }

  function renderBoardRow(label, cards, capacity) {
    const strip = el('div', { className: 'card-strip' });
    for (const c of cards) strip.appendChild(renderCard(c));
    for (let i = cards.length; i < capacity; i++) {
      strip.appendChild(el('span', { className: 'pcard-slot', text: '·' }));
    }
    return el('div', { className: 'board-row' }, [
      el('span', { className: 'row-lbl', text: label }),
      strip
    ]);
  }

  function fmtEv(v) {
    return `${v >= 0 ? '+' : ''}${v.toFixed(2)}pt`;
  }

  /* ---------------- Render: Quiz ---------------- */
  function renderQuiz(focusTarget) {
    const root = document.getElementById('quiz-root');
    if (!root) return;
    const t = COPY[lang];
    const isJa = lang === 'ja';
    const q = QUIZZES[activeQuizIdx];
    const picked = quizAnswers[q.id];
    const isAnswered = picked !== undefined;

    const solvedCorrect = QUIZZES.filter((item) => quizAnswers[item.id] === item.bestIdx).length;

    const tabList = el('div', { className: 'quiz-tab-list', role: 'tablist', 'aria-label': t.quiz_kicker });
    QUIZZES.forEach((item, idx) => {
      const ans = quizAnswers[item.id];
      const cls = [
        'quiz-tab',
        idx === activeQuizIdx ? 'active' : '',
        ans !== undefined ? (ans === item.bestIdx ? 'solved-ok' : 'solved-miss') : ''
      ]
        .filter(Boolean)
        .join(' ');
      tabList.appendChild(
        el(
          'button',
          {
            type: 'button',
            role: 'tab',
            tabindex: idx === activeQuizIdx ? '0' : '-1',
            'aria-selected': idx === activeQuizIdx ? 'true' : 'false',
            id: `quiz-tab-${item.id}`,
            'aria-controls': 'quiz-panel',
            'data-quiz-tab': item.id,
            className: cls,
            onClick: () => {
              activeQuizIdx = idx;
              ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
              renderQuiz('tab');
            },
            onKeydown: (e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                activeQuizIdx = (idx + 1) % QUIZZES.length;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz('tab');
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                activeQuizIdx = (idx - 1 + QUIZZES.length) % QUIZZES.length;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz('tab');
              } else if (e.key === 'Home') {
                e.preventDefault();
                activeQuizIdx = 0;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz('tab');
              } else if (e.key === 'End') {
                e.preventDefault();
                activeQuizIdx = QUIZZES.length - 1;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz('tab');
              }
            }
          },
          [
            ans !== undefined
              ? el('span', {
                  className: 'tab-state',
                  'aria-hidden': 'true',
                  text: ans === item.bestIdx ? '✓' : '△'
                })
              : null,
            el('span', { text: isJa ? item.tabJa : item.tabEn })
          ]
        )
      );
    });

    const headerBar = el('div', { className: 'quiz-tabs' }, [
      tabList,
      el('span', { className: 'quiz-score-pill', text: t.quiz_solved_fmt(solvedCorrect, QUIZZES.length) }),
      ofcQuizCopyControl(q.id, lang)
    ]);

    const myCount = q.myBoard.top.length + q.myBoard.mid.length + q.myBoard.bot.length;
    const myBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: t.quiz_my_board }),
        el('span', { text: `${myCount}/13` })
      ]),
      renderBoardRow(t.quiz_row_top, q.myBoard.top, 3),
      renderBoardRow(t.quiz_row_mid, q.myBoard.mid, 5),
      renderBoardRow(t.quiz_row_bot, q.myBoard.bot, 5),
      renderBoardRow(isJa ? '捨て札' : 'Discards', q.discards, q.discards.length)
    ]);

    const oppBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: t.quiz_opp_board + (q.oppBoard2 ? ' A' : '') }),
        el('span', { text: q.oppCount })
      ]),
      renderBoardRow(t.quiz_row_top, q.oppBoard.top, 3),
      renderBoardRow(t.quiz_row_mid, q.oppBoard.mid, 5),
      renderBoardRow(t.quiz_row_bot, q.oppBoard.bot, 5)
    ]);

    const oppBox2 = q.oppBoard2 ? el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: t.quiz_opp_board + ' B' }),
        el('span', { text: (q.oppBoard2.top.length + q.oppBoard2.mid.length + q.oppBoard2.bot.length) + '/13' })
      ]),
      renderBoardRow(t.quiz_row_top, q.oppBoard2.top, 3),
      renderBoardRow(t.quiz_row_mid, q.oppBoard2.mid, 5),
      renderBoardRow(t.quiz_row_bot, q.oppBoard2.bot, 5)
    ]) : null;

    const drawBar = el('div', { className: 'draw-bar' }, [
      el('span', { className: 'draw-label', text: q.streetNumber === 0 ? (isJa ? '初手の5枚（すべて置く）' : 'Opening hand (place all 5)') : t.quiz_draw_label }),
      el(
        'div',
        { className: 'card-strip' },
        q.draw.map((c) => renderCard(c, true))
      )
    ]);

    const optsWrap = el('div', { className: 'quiz-options' });
    q.options.forEach((opt, idx) => {
      const cls = ['quiz-opt-btn'];
      if (isAnswered) {
        if (idx === q.bestIdx) cls.push('is-best');
        else if (idx === picked) cls.push('is-picked-wrong');
      }
      optsWrap.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: cls.join(' '),
            disabled: isAnswered,
            'data-quiz-opt': opt.label,
            onClick: () => {
              quizAnswers[q.id] = idx;
              renderQuiz('result');
            }
          },
          [
            el('span', { className: 'opt-letter', text: opt.label }),
            el('div', { className: 'opt-body' }, [
              el('div', { className: 'opt-name', text: isJa ? opt.nameJa : opt.nameEn }),
              el('div', { className: 'opt-move', text: isJa ? opt.moveJa : opt.moveEn })
            ])
          ]
        )
      );
    });

    const nodes = [
      headerBar,
      el('div', { className: 'quiz-meta-row' }, [
        el('span', { className: 'pill-tag pill-tag-gold', text: isJa ? q.stackJa : q.stackEn }),
        el('span', { className: 'pill-tag', text: isJa ? q.deckJa : q.deckEn }),
        el('span', { className: 'pill-tag', text: isJa ? q.streetJa : q.streetEn }),
        !q.flRule ? el('span', { className: 'pill-tag', text: 'HU · Ultimate' }) : null
      ]),
      el('h3', { className: 'quiz-q-title', text: isJa ? q.titleJa : q.titleEn }),
      el('p', { className: 'quiz-q-sub', text: isJa ? q.subJa : q.subEn }),
      el('div', { className: 'boards-grid' }, [q.streetNumber === 0 ? null : myBox, q.streetNumber === 0 ? null : oppBox, oppBox2]),
      drawBar,
      el('div', { style: 'height:14px;' }),
      optsWrap
    ];

    if (isAnswered) {
      const isRight = picked === q.bestIdx;
      const loss = (q.options[q.bestIdx].ev - q.options[picked].ev).toFixed(2);
      const evRows = q.options.map((opt, idx) =>
        el('div', { className: `ev-row${idx === q.bestIdx ? ' ev-row-best' : ''}` }, [
          el('div', { className: 'ev-row-left' }, [
            el('span', { text: `[${opt.label}] ${isJa ? opt.nameJa : opt.nameEn}` }),
            idx === q.bestIdx ? el('span', { className: 'pill-tag pill-tag-gold', text: t.quiz_best_tag }) : null
          ]),
          el('div', { className: 'ev-row-metrics' }, [
            el('span', { className: 'ev-val', text: `EV ${fmtEv(opt.ev)}` }),
            el('span', { text: `${isJa ? 'ファンタジー突入率' : 'Fantasyland'} ${opt.fl.toFixed(1)}%` }),
            el('span', { text: `${isJa ? 'ファウル率' : 'Foul'} ${opt.foul.toFixed(1)}%` }),
            el('span', { text: isJa ? opt.noteJa : opt.noteEn })
          ])
        ])
      );

      const nextIdx = (activeQuizIdx + 1) % QUIZZES.length;
      const resultBox = el(
        'div',
        { className: 'quiz-result', 'data-testid': 'quiz-result', tabindex: '-1', 'aria-live': 'polite' },
        [
        el('div', { className: 'result-verdict' }, [
          el('span', {
            className: `verdict-badge ${isRight ? 'ok' : 'miss'}`,
            text: isRight ? (q.article ? (isJa ? '正解。この中では最も高評価' : 'Correct. Best of these choices.') : t.quiz_ok_badge) : t.quiz_miss_badge(loss)
          }),
          el('div', { className: 'calc-btn-group' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              text: t.quiz_retry_btn,
              onClick: () => {
                delete quizAnswers[q.id];
                renderQuiz('first-opt');
              }
            }),
            el('button', {
              type: 'button',
              className: 'btn btn-gold btn-sm',
              text: t.quiz_next_btn,
              onClick: () => {
                activeQuizIdx = nextIdx;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz(quizAnswers[QUIZZES[nextIdx].id] === undefined ? 'first-opt' : 'tab');
              }
            })
          ])
        ]),
        el('div', { className: 'ev-table' }, evRows),
        (isJa ? q.flipNoteJa : q.flipNoteEn) ? el('div', { className: 'stack-flip-box', text: isJa ? q.flipNoteJa : q.flipNoteEn }) : null,
        el('p', { className: 'quiz-explain', text: isJa ? q.explainJa : q.explainEn }),
        q.article ? el('p', {}, [el('a', { href: './' + q.article + '/', text: isJa ? '関連ガイドを読む →' : 'Read the related guide →' })]) : null,
        el('div', { className: 'result-footer' }, [
          el('span', { className: 'method-note', text: isJa ? q.methodJa : q.methodEn }),
          el('div', { className: 'calc-btn-group' }, [
            el('a', {
              className: 'btn btn-share btn-sm',
              href: ofcQuizResultShareUrl(q.id, lang, solvedCorrect, QUIZZES.length, isJa ? q.tabJa : q.tabEn),
              target: '_blank',
              rel: 'noopener noreferrer',
              text: t.quiz_share_x
            }),
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: ofcQuizLink(WEB_APP_URL, q, lang),
              target: '_blank',
              rel: 'noopener',
              text: t.quiz_web_cta
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: APP_STORE_URL,
              target: '_blank',
              rel: 'noopener',
              text: t.quiz_app_cta
            })
          ])
        ])
      ]);
      nodes.push(resultBox);
    }

    const panel = el('div', {
      id: 'quiz-panel',
      role: 'tabpanel',
      'aria-labelledby': `quiz-tab-${q.id}`
    }, nodes.slice(1));
    root.replaceChildren(headerBar, panel);
    ofcQuizLanguageLinks(q.id);

    if (focusTarget === 'tab') {
      const activeTab = root.querySelector(`[data-quiz-tab="${q.id}"]`);
      if (activeTab) activeTab.focus();
    } else if (focusTarget === 'result') {
      const resultEl = root.querySelector('[data-testid="quiz-result"]');
      if (resultEl) ofcQuizRevealResult(resultEl);
    } else if (focusTarget === 'first-opt') {
      const firstOpt = root.querySelector('[data-quiz-opt]');
      if (firstOpt) firstOpt.focus();
    }
  }

  /* ---------------- Render: Features, Pricing, FAQ ---------------- */
  function renderFeatures() {
    const grid = document.getElementById('features-grid');
    if (!grid) return;
    const isJa = lang === 'ja';
    grid.replaceChildren(
      ...FEATURES.map((f) =>
        el('article', { className: 'feature-card' }, [
          el('div', { className: 'feature-img-wrap' }, [
            el('img', {
              className: 'feature-img',
              src: `${ASSET_BASE}assets/${f.shot}-${lang}.webp?v=20261226`,
              alt: isJa ? f.titleJa : f.titleEn,
              width: 660,
              height: 1434,
              loading: 'lazy',
              tabindex: '0',
              role: 'button',
              'aria-haspopup': 'dialog',
              onClick: (e) => openLightbox(e.currentTarget.src, e.currentTarget.alt, e.currentTarget),
              onKeydown: (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightbox(e.currentTarget.src, e.currentTarget.alt, e.currentTarget);
                }
              }
            })
          ]),
          el('div', { className: 'feature-body' }, [
            el('div', { className: 'feature-tag', text: isJa ? f.tagJa : f.tagEn }),
            el('h3', { className: 'feature-title', text: isJa ? f.titleJa : f.titleEn }),
            el('p', { className: 'feature-desc', text: isJa ? f.descJa : f.descEn })
          ])
        ])
      )
    );
  }

  function renderPricing() {
    const grid = document.getElementById('pricing-grid');
    if (!grid) return;
    grid.replaceChildren(
      ...PRICING[lang].map((p) => {
        const skuBlock = p.skus
          ? el(
              'div',
              { className: 'pro-sku-list' },
              p.skus.map((s) =>
                el('div', { className: 'pro-sku-row' }, [
                  el('span', { text: s.label }),
                  el('strong', { text: s.val })
                ])
              )
            )
          : null;
        return el('div', { className: `price-card${p.featured ? ' featured' : ''}` }, [
          el('div', { className: 'price-tier' }, [
            el('h3', { text: p.name }),
            p.badge ? el('span', { className: p.featured ? 'badge-pro' : 'pill-tag', text: p.badge }) : null
          ]),
          el('div', { className: 'price-main' }, [
            p.price,
            p.unit ? el('small', { text: ` ${p.unit}` }) : null
          ]),
          el('div', { className: 'price-sub', text: p.sub }),
          skuBlock,
          el(
            'ul',
            { className: 'price-list' },
            p.items.map((txt) => el('li', null, [el('span', { className: 'chk', 'aria-hidden': 'true', text: '✓' }), el('span', { text: txt })]))
          ),
          el('div', { className: 'price-ctas' }, [
            el('a', {
              className: `btn ${p.primaryCta.style}`,
              href: p.primaryCta.href,
              target: '_blank',
              rel: 'noopener',
              text: p.primaryCta.label
            }),
            p.secondaryCta
              ? el('a', {
                  className: `btn ${p.secondaryCta.style}`,
                  href: p.secondaryCta.href,
                  target: '_blank',
                  rel: 'noopener',
                  text: p.secondaryCta.label
                })
              : null
          ])
        ]);
      })
    );
  }

  function renderFaqs() {
    const grid = document.getElementById('faq-grid');
    if (!grid) return;
    grid.replaceChildren(
      ...FAQS[lang].map((item) =>
        el('div', { className: 'faq-item' }, [el('h3', { text: item.q }), el('p', { text: item.a })])
      )
    );
  }

  /* ---------------- Lightbox ---------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  let lightboxTrigger = null;
  let lightboxCloseBtn = null;

  const background = document.querySelectorAll('body > .skip-link, body > header, body > main, body > footer');
  const previousInert = Array.from(background, node => node.inert);
  const restoreBackground = () => background.forEach((node, i) => { node.inert = previousInert[i]; });

  function ensureLightboxCloseBtn() {
    if (!lightbox) return null;
    if (!lightboxCloseBtn) {
      lightboxCloseBtn = lightbox.querySelector('.lightbox-close');
    }
    if (!lightboxCloseBtn) {
      lightboxCloseBtn = el('button', {
        type: 'button',
        className: 'lightbox-close',
        text: '×'
      });
      lightbox.appendChild(lightboxCloseBtn);
    }
    lightboxCloseBtn.setAttribute('aria-label', COPY[lang].lightbox_close);
    return lightboxCloseBtn;
  }

  function openLightbox(src, alt, trigger) {
    if (!lightbox || !lightboxImg) return;
    lightboxTrigger = trigger || document.activeElement;
    const closeBtn = ensureLightboxCloseBtn();
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.inert = false;
    lightbox.classList.add('open');
    for (const node of background) node.inert = true;
    lightbox.setAttribute('aria-hidden', 'false');
    if (closeBtn) {
      requestAnimationFrame(() => {
        if (lightbox.classList.contains('open')) closeBtn.focus();
      });
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    restoreBackground();
    const trigger = lightboxTrigger;
    lightboxTrigger = null;
    if (trigger && typeof trigger.focus === 'function' && trigger.isConnected) {
      trigger.focus();
    } else if (document.activeElement && lightbox.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.inert = true;
  }

  if (lightbox) {
    lightbox.inert = true;
    const closeBtn = ensureLightboxCloseBtn();
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLightbox();
      });
    }
    lightbox.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const btn = ensureLightboxCloseBtn();
        if (btn) btn.focus();
      }
    });
  }

  /* ---------------- Language Application ---------------- */
  function applyLang(nextLang) {
    lang = nextLang === 'en' ? 'en' : 'ja';
    document.documentElement.lang = lang;
    const t = COPY[lang];
    document.title = t.page_title;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (t[key] !== undefined) node.textContent = t[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((node) => {
      const key = node.getAttribute('data-i18n-html');
      if (t[key] !== undefined) node.innerHTML = t[key];
    });

    document.querySelectorAll('[data-shot]').forEach((img) => {
      const name = img.getAttribute('data-shot');
      const url = `${ASSET_BASE}assets/${name}-${lang}.webp?v=20261226`;
      if (img.tagName === 'SOURCE') img.srcset = url;
      else img.src = url;
    });
    document.querySelectorAll('[data-chart]').forEach((img) => {
      const name = img.getAttribute('data-chart');
      img.src = `${ASSET_BASE}assets/${name}-${lang}.webp?v=20261201-2`;
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    renderQuiz();
    renderFeatures();
    renderPricing();
    renderFaqs();
    ensureLightboxCloseBtn();
  }

  /* ---------------- Init ---------------- */
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetLang = btn.getAttribute('data-lang');
      if (btn.tagName === 'A') {
        if (targetLang === lang) {
          e.preventDefault();
          return;
        }
        return;
      }
      applyLang(targetLang);
    });
  });

  document.querySelectorAll('.hero-shot, .hero-shot-secondary, .chart-img').forEach((img) => {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-haspopup', 'dialog');
    img.addEventListener('click', () => openLightbox(img.currentSrc || img.src, img.alt, img));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(img.currentSrc || img.src, img.alt, img);
      }
    });
  });

  applyLang(lang);
})();
