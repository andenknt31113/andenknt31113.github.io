// Public puzzle copy. Numeric outputs come from the adjacent reproducible WASM snapshot.
const OFC_EXPANSION_COPY = {
  ja: {
    common: ['52枚・ジョーカーなし', '54枚・ジョーカー2枚', 'スタック無制限', 'トップ', 'ミドル', 'ボトム', '捨て札'],
    'classic-queens': ['QQ：Classic', 'Classicなら、QQとフルハウスのどちら？', '最後から2回目の配牌。9♠を下段に置き、残り1枚を決めよう。', ['上段をQQにする', '下段をフルハウスにする'], 'Classicでは成立するファンタジーはどれも14枚。ここでは、QQを作って確実に入る方が有利。'],
    'progressive-queens': ['QQ：Progressive', '同じ手札で、Progressiveならどちら？', 'Classicとカードは同じ。違うのはファンタジーのルールだけ。9♠を下段に置き、残り1枚を選ぼう。', ['上段をQQにする', '下段をフルハウスにする'], '下段のフルハウスを作り、上段を1枠空けると、最後の配牌でAAの16枚ファンタジーを狙える。'],
    'three-way-final': ['3人卓：最終手', '3人卓の最終手。どの2枚でファウルを防ぐ？', '両方の相手は配置済み。上段と下段に1枠ずつ残っている。Classicで、手札をどう振り分ける？', ['4♥を下段に置く', '4♥を上段に置く', '4♥を捨てる'], '4♥を下段に置けばフルハウスになり、中段のスリーカードを上回る。上段はK♣でもT♣でもこの局面の点数・期待値は同じ。ファウルすると両方の相手に支払う。'],
    'opening-aaakk': ['初手：AAAKK', 'AAAKKの初手。どこに置く？', '2人卓・Ultimate。5枚すべてを置く初手では、上段のファンタジー狙いと下段の土台作りをどう天秤にかける？', ['AAを上段、Aを中段、KKを下段', 'KKを中段、AAAを下段', 'KKを上段、AAAを下段'], 'この条件・計測ではAAを上段に置く形が提示候補の中で最上位。どのAを中段に残すかの差は小さく、スートの優劣まではこの結果から断定できない。'],
    method: ['現行Webエンジンのストリート3評価', '最終手の全合法手評価。清算点と将来のファンタジー価値は別。', 'Webソルバーの「とことん計算」による推定値。'], settlements: 'この局の清算'
  },
  en: {
    common: ['52 cards · no jokers', '54 cards · two jokers', 'No stack cap', 'Top', 'Middle', 'Bottom', 'Discard'],
    'classic-queens': ['QQ: Classic', 'Classic: take queens or the full house?', 'One draw remains after this one. Put 9♠ on the bottom and choose where to place your other card.', ['Make queens on top', 'Make a full house on the bottom'], 'In Classic, every Fantasyland entry gets 14 cards. Here, locking up entry with queens is the better play.'],
    'progressive-queens': ['QQ: Progressive', 'Same cards, different rules. What now?', 'Switch from Classic to Progressive without changing the cards. Put 9♠ on the bottom, then pick your second card.', ['Make queens on top', 'Make a full house on the bottom'], 'Make the full house and keep one slot open on top. Pairing the ace on the last draw can earn a 16-card Fantasyland.'],
    'three-way-final': ['3-way: Last draw', 'Last draw in 3-way OFC: how do you avoid a foul?', 'Both opponents have finished. You have one slot open on top and one on the bottom. Place two cards under Classic rules.', ['Place 4♥ on the bottom', 'Place 4♥ on top', 'Discard 4♥'], 'The 4♥ completes a full house on the bottom, which beats the trips in the middle. K♣ and T♣ on top tie for score and EV here. Fouling means paying both opponents.'],
    'opening-aaakk': ['Opening: AAAKK', 'How would you set AAAKK?', 'Heads-up Ultimate. Set all five opening cards. Is chasing Fantasyland worth giving up the stronger bottom?', ['AA top, A middle, KK bottom', 'KK middle, AAA bottom', 'KK top, AAA bottom'], 'Two aces on top led among the choices in this run. Swapping which ace goes in the middle made very little difference; this result does not establish a suit preference.'],
    method: ['Current Web engine, street 3 evaluation', 'All legal last-draw moves evaluated. Hand settlement is separate from future Fantasyland value.', 'Web solver estimates from Refine EV.'], settlements: 'Hand settlement'
  },
  ru: {
    common: ['52 карты · без джокеров', '54 карты · два джокера', 'Стек без ограничения', 'Верх', 'Середина', 'Низ', 'Сброс'],
    'classic-queens': ['QQ: Classic', 'Classic: пара дам или фулл-хаус?', 'После этой сдачи останется ещё одна. Положите 9♠ вниз и выберите, куда поставить вторую карту.', ['Собрать пару дам наверху', 'Собрать фулл-хаус внизу'], 'В Classic в Фантазии всегда 14 карт. Здесь выгоднее гарантировать вход парой дам.'],
    'progressive-queens': ['QQ: Progressive', 'Те же карты, но правила Progressive. Что выбрать?', 'Карты те же, что и в Classic. Положите 9♠ вниз и выберите вторую карту.', ['Собрать пару дам наверху', 'Собрать фулл-хаус внизу'], 'Соберите фулл-хаус и оставьте место наверху. Если на последней улице придёт туз, пара тузов даст Фантазию на 16 карт.'],
    'three-way-final': ['На троих: финал', 'Последняя улица на троих: как не сфолить?', 'Оба соперника уже закончили раскладку. У вас осталось по одному месту наверху и внизу. Правила Фантазии — Classic.', ['Положить 4♥ вниз', 'Положить 4♥ наверх', 'Сбросить 4♥'], '4♥ внизу даёт фулл-хаус, который бьёт сет в середине. K♣ и T♣ наверху дают одинаковые очки и EV. При фоле платить нужно обоим соперникам.'],
    'opening-aaakk': ['Старт: AAAKK', 'Как разложить AAAKK на старте?', 'Один на один, Ultimate. Нужно разложить все пять карт. Стоит ли ослабить низ ради Фантазии?', ['AA наверх, A в середину, KK вниз', 'KK в середину, AAA вниз', 'KK наверх, AAA вниз'], 'В этом расчёте пара тузов наверху выиграла среди предложенных вариантов. Какой именно туз оставить в середине, почти не повлияло на EV; считать одну масть лучше другой по этому результату нельзя.'],
    method: ['Расчёт третьей улицы в текущем веб-солвере', 'Проверены все легальные раскладки. Очки раздачи и будущая ценность Фантазии считаются отдельно.', 'Оценка веб-солвера (кнопка «Точнее»).'], settlements: 'Расчёт раздачи'
  }
};

function ofcExpandedQuizzes(lang) {
  const copy = OFC_EXPANSION_COPY[lang];
  const [deck52, deck54, stack, top, mid, bot, disc] = copy.common;
  const toBoard = obj => ({top: obj?.top ?? [], mid: obj?.middle ?? [], bot: obj?.bottom ?? []});
  const cards = arr => arr.map(code => code[0] + ({c:'♣',d:'♦',h:'♥',s:'♠'}[code[1]] || '')).join(' ');
  const moves = opt => opt.opening ? [
    [top,opt.opening.top],[mid,opt.opening.middle],[bot,opt.opening.bottom]
  ].filter(([, arr]) => arr.length).map(([row, arr]) => cards(arr) + ' → ' + row).join(' · ')
  : opt.move.placements.map(p => cards([p.card]) + ' → ' + ({top, middle: mid, bottom: bot}[p.row])).join(' · ') + ' · ' + disc + ' ' + cards([opt.move.discard]);
  return OFC_QUIZ_ENGINE.map(spot => {
    const [tab,title,sub,names,explain] = copy[spot.id];
    const street = (lang === 'ja' ? 'ストリート' : lang === 'ru' ? 'Улица ' : 'Street ') + spot.street + ' · ' + (spot.players === 3 ? '3-Way' : 'HU') + ' · ' + spot.position.toUpperCase() + ' · ' + spot.rule[0].toUpperCase() + spot.rule.slice(1);
    return {
      id: spot.id, streetNumber: spot.street, position: spot.position, flRule: spot.rule,
      players: spot.players, useJokers: spot.useJokers, discards: spot.discards, draw: spot.draw,
      myBoard: toBoard(spot.board), oppBoard: toBoard(spot.opp), oppBoard2: spot.opp2 ? toBoard(spot.opp2) : null,
      oppCount: (spot.opp ? Object.values(spot.opp).flat().length : 0) + '/13',
      tab, deck: spot.useJokers ? deck54 : deck52, stack, street, title, sub, explain,
      method: copy.method[spot.street === 0 ? 2 : spot.street === 4 ? 1 : 0],
      flipNote: spot.street === 4 ? copy.settlements + ': ' + spot.options.map((o,i) => 'ABC'[i] + ' ' + (o.settlement > 0 ? '+' : '') + o.settlement).join(' · ') : '',
      article: spot.article,
      bestIdx: spot.bestIdx,
      options: spot.options.map((opt, idx) => ({
        label: 'ABC'[idx], name: names[idx], move: moves(opt), ev: opt.ev, fl: opt.fl, foul: opt.foul,
        rank: 1 + spot.options.filter(other => other.ev > opt.ev).length, note: ''
      }))
    };
  });
}
