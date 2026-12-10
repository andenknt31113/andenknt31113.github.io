(() => {
  'use strict';

  const APP_STORE_URL = 'https://apps.apple.com/app/id6757732173';
  const WEB_APP_URL = 'https://app.ofcoptimizer.com/?mode=daily&lang=ru';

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
    web_cta: 'Открыть Задачу дня (Web) ↗',
    app_cta: 'iOS-приложение (App Store) ↗',
    share_x: 'Поделиться в X',
    tablist_aria: 'Точный квиз по OFC'
  };

  /* ---------------- Verified Quiz Data (True 1-on-1 FL Table) ---------------- */
  const QUIZZES = [
    {
      id: 'pro-d1-s3-08',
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
          ev: 22.03,
          fl: 100.0,
          foul: 0.0,
          rank: 5,
          note: 'QQ 100%'
        },
        {
          label: 'B',
          name: 'Сбросить Q♦ и собрать фулл-хаус на 9-ках внизу!',
          move: '9♠→Низ, J♥→Низ (сброс Q♦)',
          ev: 36.94,
          fl: 55.0,
          foul: 0.0,
          rank: 1,
          note: 'AA 42.2% · Фулл +6pt'
        },
        {
          label: 'C',
          name: '9♠ вниз + J♥ в середину (сброс Q♦)',
          move: '9♠→Низ, J♥→Мид (сброс Q♦)',
          ev: 29.3,
          fl: 55.0,
          foul: 0.0,
          rank: 2,
          note: 'AA 42.2% · Без фулл-хауса'
        }
      ],
      flipNote:
        'А на столе 50pt? Ценность ФЛ на AA падает с 35.2pt до 23.2pt, а на QQ растёт с 3.3pt до 6.0pt — поэтому [A] взлетает с 5-го места на 2-е (+24.73pt), сокращая отрыв [B] (+32.27pt) почти вдвое: с +14.91pt до +7.54pt!',
      explain:
        'В честной 1-на-1 оценке Фантазия на AA (35.2pt) стоит более чем в 10 раз дороже Фантазии на QQ (3.3pt). Линия [A] фиксирует QQ, но одновременно теряет эквити на AA и +6pt за фулл-хаус внизу. Линия [B] с 0.0% риска фола сразу закрывает фулл-хаус и сохраняет 42.2% аутов на AA и 12.8% на QQ на S4 — выигрывая у [A] +14.91pt!',
      method: 'Точный расчёт S3 (Exact S3) · 54 карты · Честная 1-на-1 таблица ФЛ'
    },
    {
      id: 'pro-d3-s3-02',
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
          ev: -15.67,
          fl: 0.0,
          foul: 16.1,
          rank: 2,
          note: 'Фол 16.1%'
        },
        {
          label: 'B',
          name: 'Осознанно положить меньшую 2♠ наверх! (+ 33 в середину)',
          move: '2♠→Верх, 3♥→Мид (сброс 4♦)',
          ev: -14.69,
          fl: 0.0,
          foul: 16.1,
          rank: 1,
          note: 'JK делает 22 < 33!'
        },
        {
          label: 'C',
          name: 'Сверхбезопасная линия (риск фола вдвое ниже — 8.1%)',
          move: '2♠→Верх, 4♦→Мид (сброс 3♥)',
          ev: -16.12,
          fl: 0.0,
          foul: 8.1,
          rank: 3,
          note: 'Фол 8.1% · EV −1.43pt'
        }
      ],
      flipNote:
        'Почему 2♠ лучше 4♦? Если середина остаётся с парой 33, рука JK 9♦ 4♦ НЕ может собрать 44 (иначе фол!) и понижается до A-хай, проигрывая A♥K♠ оппонента. А с 2♠ джокер превращается в двойку — пара 22 (22 < 33) без фола бьёт A♥K♠ соперника!',
      explain:
        'Риск фола у [A] и [B] абсолютно одинаковый (16.1%), но [B] даёт +0.98pt точного преимущества за счёт понижения джокера до пары 22 под серединой 33 — так вы забираете верхний бокс у A♥K♠. Снижение фола вдвое в [C] (8.1%) обходится слишком дорого: отказ от пары 33 в середине теряет −1.43pt EV.',
      method: 'Точный расчёт S3 (Exact S3) · 54 карты · Продвинутый спот'
    },
    {
      id: 'pro-d3-s2-11',
      tab: 'Q3 · S2 (JK наверху + Q♣)',
      deck: '54 карты (2 джокера)',
      stack: 'Эффективный стек: ∞',
      street: 'Улица 2 (осталось 2 улицы)',
      title: 'Наверху «JK» и приходит Q♣! Сразу фиксировать QQ ФЛ или сбросить Q♣?',
      sub: '[Стол ∞ стек] Внизу уже надёжные две пары 9-7. Поставить Q♣ наверх к джокеру, закрепив QQ+, или осознанно сбросить Q♣ в ожидании K / A?',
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
          name: 'Положить Q♣ наверх (64.7% ФЛ на QQ+)',
          move: '6♦→Мид, Q♣→Верх (сброс 2♥)',
          ev: 14.18,
          fl: 64.7,
          foul: 4.9,
          rank: 3,
          note: 'На 50pt → #2 (+13.91pt)'
        },
        {
          label: 'B',
          name: 'Сбросить Q♣! Оставить 2 слота наверху под KK/AA',
          move: '6♦→Мид, 2♥→Мид (сброс Q♣)',
          ev: 16.08,
          fl: 57.5,
          foul: 4.0,
          rank: 1,
          note: 'AA 30.5% · KK 20.6%'
        },
        {
          label: 'C',
          name: 'Усилить середину картой Q♣',
          move: '6♦→Мид, Q♣→Мид (сброс 2♥)',
          ev: 12.54,
          fl: 45.9,
          foul: 11.2,
          rank: 4,
          note: '−3.54pt ошибка (Фол 11.2%)'
        }
      ],
      flipNote:
        'Сравнение по стекам: при стеке ∞ сброс Q♣ [B] (+16.08pt) опережает [A] (+14.18pt, 3-е место) на +1.90pt. Но на столе 50pt ценность AA сжимается (35.2→23.2pt), а QQ растёт (3.3→6.0pt) — [A] поднимается на 2-е место (+13.91pt), и разрыв с [B] (+14.53pt) падает до +0.62pt!',
      explain:
        'В честной 1-на-1 оценке разрыв между Фантазией на AA (35.2pt) и QQ (3.3pt) составляет 31.9pt, поэтому сброс Q♣ в [B] ради 2 свободных слотов под туза/короля на S3–S4 (AA 30.5%, KK 20.6%) приносит +1.90pt над [A]. Вариант [C] с Q♣ в середине рискует перебить две пары 9-7 внизу — фол вырастает до 11.2% и стоит −3.54pt.',
      method: 'Точный расчёт S2–S4 (Exact S2) · Стек ∞ vs 50pt'
    }
  ];

  let activeQuizIdx = 0;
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

  function buildShareUrl(solvedCorrect, total, q) {
    const pageUrl = 'https://ofcoptimizer.com/ru/#quiz';
    const text = `Набрал ${solvedCorrect}/${total} в точном OFC Ананас квизе от OFC Optimizer (${q.tab})! Обыграете солвер?`;
    return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`;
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
            'data-quiz-tab': item.id,
            className: cls,
            onClick: () => {
              activeQuizIdx = idx;
              renderQuiz('tab');
            },
            onKeydown: (e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                activeQuizIdx = (idx + 1) % QUIZZES.length;
                renderQuiz('tab');
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                activeQuizIdx = (idx - 1 + QUIZZES.length) % QUIZZES.length;
                renderQuiz('tab');
              } else if (e.key === 'Home') {
                e.preventDefault();
                activeQuizIdx = 0;
                renderQuiz('tab');
              } else if (e.key === 'End') {
                e.preventDefault();
                activeQuizIdx = QUIZZES.length - 1;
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
      el('span', { className: 'quiz-score-pill', text: COPY.solved_fmt(solvedCorrect, QUIZZES.length) })
    ]);

    const myCount = q.myBoard.top.length + q.myBoard.mid.length + q.myBoard.bot.length;
    const myBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: COPY.my_board }),
        el('span', { text: `${myCount}/13` })
      ]),
      renderBoardRow(COPY.row_top, q.myBoard.top, 3),
      renderBoardRow(COPY.row_mid, q.myBoard.mid, 5),
      renderBoardRow(COPY.row_bot, q.myBoard.bot, 5)
    ]);

    const oppBox = el('div', { className: 'board-box' }, [
      el('div', { className: 'board-box-title' }, [
        el('span', { text: COPY.opp_board }),
        el('span', { text: q.oppCount })
      ]),
      renderBoardRow(COPY.row_top, q.oppBoard.top, 3),
      renderBoardRow(COPY.row_mid, q.oppBoard.mid, 5),
      renderBoardRow(COPY.row_bot, q.oppBoard.bot, 5)
    ]);

    const drawBar = el('div', { className: 'draw-bar' }, [
      el('span', { className: 'draw-label', text: COPY.draw_label }),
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
        el('span', { className: 'pill-tag', text: q.street })
      ]),
      el('h3', { className: 'quiz-q-title', text: q.title }),
      el('p', { className: 'quiz-q-sub', text: q.sub }),
      el('div', { className: 'boards-grid' }, [myBox, oppBox]),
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
            text: isRight ? COPY.ok_badge : COPY.miss_badge(loss)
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
                renderQuiz(quizAnswers[QUIZZES[nextIdx].id] === undefined ? 'first-opt' : 'tab');
              }
            })
          ])
        ]),
        el('div', { className: 'ev-table' }, evRows),
        el('div', { className: 'stack-flip-box', text: q.flipNote }),
        el('p', { className: 'quiz-explain', text: q.explain }),
        el('div', { className: 'result-footer' }, [
          el('span', { className: 'method-note', text: q.method }),
          el('div', { className: 'calc-btn-group' }, [
            el('a', {
              className: 'btn btn-share btn-sm',
              href: buildShareUrl(solvedCorrect, QUIZZES.length, q),
              target: '_blank',
              rel: 'noopener noreferrer',
              text: COPY.share_x
            }),
            el('a', {
              className: 'btn btn-ghost btn-sm',
              href: WEB_APP_URL,
              target: '_blank',
              rel: 'noopener',
              text: COPY.web_cta
            }),
            el('a', {
              className: 'btn btn-gold btn-sm',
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

    root.replaceChildren(...nodes);

    if (focusTarget === 'tab') {
      const activeTab = root.querySelector(`[data-quiz-tab="${q.id}"]`);
      if (activeTab) activeTab.focus();
    } else if (focusTarget === 'result') {
      const resultEl = root.querySelector('[data-testid="quiz-result"]');
      if (resultEl) resultEl.focus({ preventScroll: true });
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
