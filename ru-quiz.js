(() => {
  'use strict';

  const APP_STORE_URL = 'https://apps.apple.com/app/id6757732173';
  const WEB_APP_URL = 'https://app.ofcoptimizer.com/';

  const COPY = {
    solved_fmt: (ok, total) => `${ok} / ${total} верно`,
    my_board: 'Ваша доска',
    opp_board: 'Открытая доска оппонента',
    draw_label: 'Пришли 3 карты (положите 2 · сбросьте 1)',
    row_top: 'Верх',
    row_mid: 'Мид',
    row_bot: 'Низ',
    ok_badge: '✓ Точно в цель! Совпадает с #1 солвера',
    miss_badge: (loss) => `Близко! Потеря −${loss} pt EV к лучшей линии`,
    best_tag: '#1 ЛУЧШАЯ',
    next_btn: 'Следующий спот',
    retry_btn: 'Выбрать заново',
    web_cta: 'Открыть раздачу в солвере ↗',
    app_cta: 'iOS-приложение (App Store) ↗',
    share_x: 'Поделиться в X',
    tablist_aria: 'Задачи по OFC'
  };

  /* ---------------- Verified Quiz Data (True 1-on-1 FL Table) ---------------- */
  const QUIZZES = [
    {
      id: 'pro-d1-s3-08',
      streetNumber: 3, position: 'ip', discards: ['6d', '4h'],
      tab: 'Q1 · S3 (QQ ФЛ vs Фулл-хаус)',
      deck: '54 карты (2 джокера)',
      stack: 'Эффективный стек: ∞',
      street: 'Улица 3 (осталась 1 улица)',
      title: 'Осталась 1 улица! Отказаться от 100% QQ Фантазии и сбросить Q♦?',
      sub: '[Стол ∞ стек] В середине уже собран сет 888. Закрепить гарантированную Фантазию с QQ наверху или сбросить Q♦ ради фулл-хауса на 9-ках внизу?',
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
          name: '100% Фантазия с QQ наверху',
          move: 'Q♦→Верх, 9♠→Низ (сброс J♥)',
          ev: 21.44,
          fl: 100,
          foul: 0,
          rank: 5,
          note: 'QQ 100%'
        },
        {
          label: 'B',
          name: 'Сбросить Q♦ и собрать фулл-хаус на 9-ках внизу!',
          move: '9♠→Низ, J♥→Низ (сброс Q♦)',
          ev: 37.59,
          fl: 60.6,
          foul: 0,
          rank: 1,
          note: 'AA 47.0% · FH +6'
        },
        {
          label: 'C',
          name: '9♠ вниз + J♥ в середину (сброс Q♦)',
          move: '9♠→Низ, J♥→Мид (сброс Q♦)',
          ev: 30.73,
          fl: 60.6,
          foul: 0,
          rank: 3,
          note: 'AA 47.0%'
        }
      ],
      flipNote: 'При лимите 50 очков разрыв сокращается с 16,15 до 8,68 очка. У B остаётся +30,82 против +22,14 у A.',
      explain: 'Сбросьте Q♦ и положите 9♠ и J♥ вниз. Фулл-хаус уже готов, а наверху осталось место для туза или дамы. Вариант A гарантирует Фантазию, но лишает вас фулл-хауса и шанса собрать пару тузов.',
      method: 'Точный расчёт S3 (Exact S3) · 54 карты · Честная 1-на-1 таблица ФЛ'
    },
    {
      id: 'pro-d3-s3-02',
      streetNumber: 3, position: 'oop', discards: ['5h', '4s'],
      tab: 'Q2 · S3 (JK + 2♠ vs 4♦)',
      deck: '54 карты (2 джокера)',
      stack: 'Эффективный стек: ∞',
      street: 'Улица 3 (осталась 1 улица)',
      title: 'Наверху «JK + 9♦»: положить 4♦ или меньшую 2♠?',
      sub: '[Стол ∞ стек] Внизу 4 трефы — дро на флеш. Поставив 3♥ в середину (пара 33), что лучше положить к «JK + 9♦» наверху: старшую 4♦ или младшую 2♠?',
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
          name: 'Старшую 4♦ наверх ради кикера + 33 в середину',
          move: '4♦→Верх, 3♥→Мид (сброс 2♠)',
          ev: -19.52,
          fl: 0,
          foul: 16.3,
          rank: 2,
          note: '4♦ · 3♥'
        },
        {
          label: 'B',
          name: 'Осознанно положить меньшую 2♠ наверх! (+ 33 в середину)',
          move: '2♠→Верх, 3♥→Мид (сброс 4♦)',
          ev: -18.90,
          fl: 0,
          foul: 16.3,
          rank: 1,
          note: '22 < 33'
        },
        {
          label: 'C',
          name: 'Сверхбезопасная линия (риск фола вдвое ниже — 7.2%)',
          move: '2♠→Верх, 4♦→Мид (сброс 3♥)',
          ev: -20.21,
          fl: 0,
          foul: 7.2,
          rank: 4,
          note: '−1.31 pt'
        }
      ],
      flipNote: 'Если в середине останется пара троек, наверху можно собрать пару двоек. Пара четвёрок окажется слишком сильной.',
      explain: 'Положите 3♥ в середину, а 2♠ наверх. У A и B риск фола одинаковый, 16,3%. Вариант B выигрывает 0,61 очка по ожиданию. Джокер может дать пару двоек против старшего туза соперника.',
      method: 'Точный расчёт S3 (Exact S3) · 54 карты · Продвинутый спот'
    },
    {
      id: 'pro-d3-s2-11',
      streetNumber: 2, position: 'ip', discards: ['Qh'],
      tab: 'Q3 · S2 (JK наверху + Q♣)',
      deck: '54 карты (2 джокера)',
      stack: 'Эффективный стек: ∞',
      street: 'Улица 2 (осталось 2 улицы)',
      title: 'Наверху джокер. Положить туда Q♣ или сбросить?',
      sub: 'Стек без ограничения. Внизу две пары: девятки и семёрки. Положить Q♣ рядом с джокером или сбросить её и оставить наверху два свободных места?',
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
          name: 'Положить Q♣ наверх (66.7% ФЛ на QQ+)',
          move: '6♦→Мид, Q♣→Верх (сброс 2♥)',
          ev: 13.05,
          fl: 66.7,
          foul: 4.5,
          rank: 3,
          note: '50pt · +11.73'
        },
        {
          label: 'B',
          name: 'Сбросить Q♣! Оставить 2 слота наверху под KK/AA',
          move: '6♦→Мид, 2♥→Мид (сброс Q♣)',
          ev: 15.25,
          fl: 58.7,
          foul: 2.8,
          rank: 1,
          note: 'AA 33.9% · KK 20.6%'
        },
        {
          label: 'C',
          name: 'Положить Q♣ в середину',
          move: '6♦→Мид, Q♣→Мид (сброс 2♥)',
          ev: 10.84,
          fl: 45.3,
          foul: 8.6,
          rank: 4,
          note: '−4.40 pt'
        }
      ],
      flipNote: 'При лимите 50 очков у B получается +12,53, у A +11,73. Разница уменьшается с 2,19 до 0,80 очка.',
      explain: 'Положите 6♦ и 2♥ в середину, а Q♣ сбросьте. Два свободных места наверху сохраняют шанс собрать королей или тузов. С вариантом A вы чаще попадёте в Фантазию, а с B получите больше очков в среднем.',
      method: 'Точный расчёт S2–S4 (Exact S2) · Стек ∞ vs 50pt'
    }
  ];
  if (typeof ofcExpandedQuizzes === 'function') QUIZZES.push(...ofcExpandedQuizzes('ru'));


  let activeQuizIdx = ofcQuizStart(QUIZZES, window.location.search);
  window.addEventListener('hashchange', () => ofcQuizLanguageLinks(QUIZZES[activeQuizIdx].id));
  const quizAnswers = {};

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v !== false && v !== null && v !== undefined) {
          node.setAttribute(k, v === true ? '' : String(v));
        }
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

  function renderQuiz(focusTarget) {
    const root = document.getElementById('quiz-root');
    if (!root) return;
    const q = QUIZZES[activeQuizIdx];
    const picked = quizAnswers[q.id];
    const isAnswered = picked !== undefined;
    const solvedCorrect = QUIZZES.filter((item) => quizAnswers[item.id] === item.bestIdx).length;

    const tabList = el('div', { className: 'quiz-tab-list', role: 'tablist', 'aria-label': COPY.tablist_aria });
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
            el('span', { text: item.tab })
          ]
        )
      );
    });

    const headerBar = el('div', { className: 'quiz-tabs' }, [
      tabList,
      el('span', { className: 'quiz-score-pill', text: COPY.solved_fmt(solvedCorrect, QUIZZES.length) }),
      ofcQuizCopyControl(q.id, 'ru')
    ]);

    const myCount = q.myBoard.top.length + q.myBoard.mid.length + q.myBoard.bot.length;
    const myBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: COPY.my_board }),
        el('span', { text: `${myCount}/13` })
      ]),
      renderBoardRow(COPY.row_top, q.myBoard.top, 3),
      renderBoardRow(COPY.row_mid, q.myBoard.mid, 5),
      renderBoardRow(COPY.row_bot, q.myBoard.bot, 5),
      renderBoardRow('Сброс', q.discards, q.discards.length)
    ]);

    const oppBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: COPY.opp_board + (q.oppBoard2 ? ' A' : '') }),
        el('span', { text: q.oppCount })
      ]),
      renderBoardRow(COPY.row_top, q.oppBoard.top, 3),
      renderBoardRow(COPY.row_mid, q.oppBoard.mid, 5),
      renderBoardRow(COPY.row_bot, q.oppBoard.bot, 5)
    ]);

    const oppBox2 = q.oppBoard2 ? el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: COPY.opp_board + ' B' }),
        el('span', { text: (q.oppBoard2.top.length + q.oppBoard2.mid.length + q.oppBoard2.bot.length) + '/13' })
      ]),
      renderBoardRow(COPY.row_top, q.oppBoard2.top, 3),
      renderBoardRow(COPY.row_mid, q.oppBoard2.mid, 5),
      renderBoardRow(COPY.row_bot, q.oppBoard2.bot, 5)
    ]) : null;

    const drawBar = el('div', { className: 'draw-bar' }, [
      el('span', { className: 'draw-label', text: q.streetNumber === 0 ? 'Первые 5 карт (разложите все)' : COPY.draw_label }),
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
              el('div', { className: 'opt-name', text: opt.name }),
              el('div', { className: 'opt-move', text: opt.move })
            ])
          ]
        )
      );
    });

    const nodes = [
      headerBar,
      el('div', { className: 'quiz-meta-row' }, [
        el('span', { className: 'pill-tag pill-tag-gold', text: q.stack }),
        el('span', { className: 'pill-tag', text: q.deck }),
        el('span', { className: 'pill-tag', text: q.street }),
        !q.flRule ? el('span', { className: 'pill-tag', text: 'HU · Ultimate' }) : null
      ]),
      el('h3', { className: 'quiz-q-title', text: q.title }),
      el('p', { className: 'quiz-q-sub', text: q.sub }),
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
            el('span', { text: `[${opt.label}] ${opt.name}` }),
            idx === q.bestIdx ? el('span', { className: 'pill-tag pill-tag-gold', text: COPY.best_tag }) : null
          ]),
          el('div', { className: 'ev-row-metrics' }, [
            el('span', { className: 'ev-val', text: `EV ${fmtEv(opt.ev)}` }),
            el('span', { text: `ФЛ ${opt.fl.toFixed(1)}%` }),
            el('span', { text: `Фол ${opt.foul.toFixed(1)}%` }),
            el('span', { text: opt.note })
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
            text: isRight ? (q.article ? 'Верно. Лучший из этих вариантов.' : COPY.ok_badge) : COPY.miss_badge(loss)
          }),
          el('div', { className: 'calc-btn-group' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              text: COPY.retry_btn,
              onClick: () => {
                delete quizAnswers[q.id];
                renderQuiz('first-opt');
              }
            }),
            el('button', {
              type: 'button',
              className: 'btn btn-gold btn-sm',
              text: COPY.next_btn,
              onClick: () => {
                activeQuizIdx = nextIdx;
                ofcQuizRememberSpot(QUIZZES[activeQuizIdx].id);
                renderQuiz(quizAnswers[QUIZZES[nextIdx].id] === undefined ? 'first-opt' : 'tab');
              }
            })
          ])
        ]),
        el('div', { className: 'ev-table' }, evRows),
        q.flipNote ? el('div', { className: 'stack-flip-box', text: q.flipNote }) : null,
        el('p', { className: 'quiz-explain', text: q.explain }),
        q.article ? el('p', {}, [el('a', { href: './' + q.article + '/', text: 'Читать разбор →' })]) : null,
        el('div', { className: 'result-footer' }, [
          el('span', { className: 'method-note', text: q.method }),
          el('div', { className: 'calc-btn-group' }, [
            el('a', {
              className: 'btn btn-share btn-sm',
              href: ofcQuizResultShareUrl(q.id, 'ru', solvedCorrect, QUIZZES.length, q.tab),
              target: '_blank',
              rel: 'noopener noreferrer',
              text: COPY.share_x
            }),
            el('a', {
              className: 'btn btn-gold btn-sm',
              href: ofcQuizLink(WEB_APP_URL, q, 'ru'),
              target: '_blank',
              rel: 'noopener',
              text: COPY.web_cta
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: APP_STORE_URL,
              target: '_blank',
              rel: 'noopener',
              text: COPY.app_cta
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderQuiz);
  } else {
    renderQuiz();
  }
})();
