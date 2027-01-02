import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

function loadSkillTestContext(environment = {}) {
  const ctx = { URL, URLSearchParams, Map, Set, Math, Number, Object, Array, encodeURIComponent, ...environment };
  vm.createContext(ctx);
  for (const file of ['quiz-link.js', 'skill-test-data.js', 'skill-test-share.js', 'skill-test.js']) {
    vm.runInContext(read(file), ctx, { filename: file });
  }
  ctx.OFC_SKILL_SPOTS_DATA = vm.runInContext('OFC_SKILL_SPOTS_DATA', ctx);
  ctx.OFC_SKILL_PROVENANCE = vm.runInContext('OFC_SKILL_PROVENANCE', ctx);
  return ctx;
}

test('all 8 spots cover 100% of legal placements (801 moves) across JA, EN, RU with valid solver links', () => {
  const ctx = loadSkillTestContext();
  assert.ok(ctx.OFC_SKILL_PROVENANCE.wasmSha256);

  const expectedCounts = {
    'opening-flush': 232,
    'opening-full-house': 232,
    'opening-two-pair': 232,
    'pro-d1-s1-01': 27,
    's1-kk-trap': 27,
    'pro-d3-s2-11': 24,
    'pro-d2-s3-08': 21,
    's4-ultimate-quads-scoop': 6
  };

  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    assert.equal(spots.length, 8, lang);
    assert.deepEqual(
      Array.from(spots, (s) => s.id),
      Object.keys(expectedCounts)
    );

    assert.deepEqual(Array.from(spots, s => s.street), [0, 0, 0, 1, 1, 2, 3, 4]);
    assert.deepEqual(Array.from(spots, s => s.draw.length), [5, 5, 5, 3, 3, 3, 3, 3]);
    let totalLegalSum = 0;
    for (const spot of spots) {
      assert.equal(spot.rule, 'ultimate', `${lang}:${spot.id} ultimate rule`);
      assert.equal(spot.preset, 'stack200', `${lang}:${spot.id} 200pt preset`);
      assert.equal(spot.useJokers, true, `${lang}:${spot.id} 54-card jokers`);
      assert.equal(spot.players, 2, `${lang}:${spot.id} HU`);
      assert.equal(spot.totalLegal, expectedCounts[spot.id], `${lang}:${spot.id} legal count`);
      assert.equal(spot.moves.length, expectedCounts[spot.id]);
      totalLegalSum += spot.totalLegal;

      // Every legal move must be reachable via draft placement + lookup
      for (const m of spot.moves) {
        let draft = ctx.ofcSkillCreateEmptyDraft();
        for (const p of m.placements) {
          draft = ctx.ofcSkillPlaceCard(spot, draft, p.card, p.row);
        }
        const summary = ctx.ofcSkillDraftSummary(spot, draft);
        assert.equal(summary.ready, true, `${spot.id}:${m.key} ready`);
        assert.equal(summary.resolvedDiscard, m.discard, `${spot.id}:${m.key} auto-discard`);
        const found = ctx.ofcSkillLookupMove(spot, draft);
        assert.ok(found, `${spot.id}:${m.key} lookup`);
        assert.equal(found.ev, m.ev);
        assert.equal(found.rank, m.rank);
      }

      const solverUrl = new URL(ctx.ofcQuizLink('https://app.ofcoptimizer.com/', spot, lang));
      assert.equal(solverUrl.searchParams.get('mode'), 'flat');
      assert.equal(solverUrl.searchParams.get('lang'), lang);
      assert.equal(solverUrl.searchParams.get('fl'), 'ultimate');
      assert.equal(solverUrl.searchParams.get('p'), '200');
      assert.equal(solverUrl.searchParams.get('j'), '1');
      assert.equal(solverUrl.searchParams.get('pl'), '2');
      if (spot.street === 0) {
        assert.equal(solverUrl.searchParams.get('s'), '0');
        assert.equal(solverUrl.searchParams.get('h'), spot.draw.join(','));
        assert.equal(solverUrl.searchParams.has('d'), false);
        const empty = ctx.ofcSkillCreateEmptyDraft();
        assert.equal(ctx.ofcSkillSetDiscard(spot, empty, spot.draw[0]), empty);
        assert.equal(ctx.ofcSkillLookupMove(spot, empty), null);
        assert.equal(spot.bestMove.discard, null);
        assert.doesNotMatch(ctx.ofcSkillFormatMove(spot.bestMove, lang), /null|undefined/);
      }
    }
    assert.equal(totalLegalSum, 801);
  }
});

test('interactive draft enforces row capacities, auto-discard, explicit discard, and card removal', () => {
  const ctx = loadSkillTestContext();
  const spots = ctx.ofcSkillBuildSpots('en');
  const finalSpot = spots.at(-1); // s4-ultimate-quads-scoop: Top 2/3, Mid 5/5 (FULL!), Bot 4/5
  let draft = ctx.ofcSkillCreateEmptyDraft();

  // Middle is full (5/5), placing there must be rejected
  assert.equal(ctx.ofcSkillCanPlaceInRow(finalSpot, draft, 'middle'), false);
  draft = ctx.ofcSkillPlaceCard(finalSpot, draft, 'Ad', 'middle');
  assert.equal(ctx.ofcSkillDraftSummary(finalSpot, draft).placedCount, 0);

  // Place Ad->top and JK->bottom => 3c auto-discards and lookup returns #1 (+12.00)
  draft = ctx.ofcSkillPlaceCard(finalSpot, draft, 'Ad', 'top');
  draft = ctx.ofcSkillPlaceCard(finalSpot, draft, 'JK', 'bottom');
  let summary = ctx.ofcSkillDraftSummary(finalSpot, draft);
  assert.equal(summary.ready, true);
  assert.equal(summary.resolvedDiscard, '3c');
  assert.equal(ctx.ofcSkillLookupMove(finalSpot, draft).rank, 1);
  assert.equal(ctx.ofcSkillLookupMove(finalSpot, draft).ev, 12);

  // Pull back Ad => auto-discard 3c also returns to hand
  draft = ctx.ofcSkillRemoveCard(draft, 'Ad');
  summary = ctx.ofcSkillDraftSummary(finalSpot, draft);
  assert.equal(summary.ready, false);
  assert.deepEqual(Array.from(summary.visibleDraw).sort(), ['3c', 'Ad']);

  // Explicit discard Ad => place 3c->top => #2 (+7.00, missed scoop)
  draft = ctx.ofcSkillSetDiscard(finalSpot, draft, 'Ad');
  draft = ctx.ofcSkillPlaceCard(finalSpot, draft, '3c', 'top');
  assert.equal(ctx.ofcSkillLookupMove(finalSpot, draft).rank, 2);
  assert.equal(ctx.ofcSkillLookupMove(finalSpot, draft).ev, 7);
});

test('all eight best moves unlock SS, with public S–D thresholds and close moves still earning S', () => {
  const ctx = loadSkillTestContext();
  const spots = ctx.ofcSkillBuildSpots('en');
  const pick = choices => ctx.ofcSkillEvaluateAll(spots, spots.map((s, i) => s.moves[(choices[i + 1] || 1) - 1]));
  const perfect = pick({});
  assert.equal(perfect.grade, 'SS');
  assert.equal(perfect.userTotalEv, 86.01);
  assert.equal(perfect.optimalTotalEv, 86.01);
  assert.equal(perfect.totalLoss, 0);
  assert.equal(perfect.biggestLeak, null);
  assert.deepEqual(Object.keys(ctx.OFC_SKILL_SHARE.SKILL_TEST_GRADE_THRESHOLDS), ['S', 'A', 'B', 'C']);
  assert.deepEqual([0.01, 3.5, 3.51, 15, 15.01, 25, 25.01, 40, 40.01].map(ctx.ofcSkillGradeFromTotalLoss),
    ['S','S','A','A','B','B','C','C','D']);
  const close = pick({ 5: 2, 6: 3 });
  assert.equal(close.grade, 'S');
  assert.equal(close.totalLoss, 3.45);
  assert.equal(close.userTotalEv, 82.56);
  assert.equal(close.biggestLeak.spot.id, 'pro-d3-s2-11');
  const near = pick({ 5: 2, 8: 3 });
  assert.equal(near.grade, 'A');
  assert.equal(near.totalLoss, 6.71);
  assert.equal(near.userTotalEv, 79.30);
  for (const [choices, loss, grade] of [
    [{ 7: 2, 8: 3 }, 11.56, 'A'], [{ 4: 2 }, 14.57, 'A'],
    [{ 7: 2, 8: 6 }, 23.27, 'B'], [{ 4: 2, 1: 5 }, 24.32, 'B']
  ]) {
    const result = pick(choices);
    assert.equal(result.totalLoss, loss);
    assert.equal(result.grade, grade);
  }
  assert.equal(pick({ 7: 2, 8: 6 }).biggestLeak.spot.id, 's4-ultimate-quads-scoop');
});

test('a score-free invite omits results from native share, X and manual copy in every locale', async () => {
  const ctx = loadSkillTestContext();
  for (const lang of ['ja','en','ru']) {
    const url = 'https://app.ofcoptimizer.com/skill-test?lang=' + lang + '&hand=1&utm_source=skill_share';
    let payload;
    await ctx.ofcSkillInvite(lang, null, { share: async data => { payload = data; } }, () => assert.fail('unexpected copy'));
    assert.equal(payload.url, url);
    assert.doesNotMatch(payload.text, /EV|SS|vs=|#|[0-9]+[.][0-9]+/);
    assert.equal(payload.text + '\n' + url, ctx.ofcSkillShareText(lang, null));
    const intent = new URL(ctx.ofcSkillShareXUrl(lang, null));
    assert.equal(intent.searchParams.get('url'), url);
    assert.equal(intent.searchParams.get('text'), payload.text);
    assert.equal(ctx.OFC_SKILL_SHARE.skillTestCardFilename(null), 'ofc-skill-test-invite.png');
    assert.equal(read((lang === 'ja' ? '' : lang + '/') + 'ofc-skill-test/index.html')
      .includes(ctx.OFC_SKILL_SHARE.SKILL_TEST_SHARE_COPY[lang].invite), true);
  }
});

test('every confirmed move shares only its own cards and the matching public spot', () => {
  const ctx = loadSkillTestContext();
  const face = c => ctx.ofcSkillFormatCard(c).replace(/^T/, '10');
  for (const lang of ['ja', 'en', 'ru']) {
    let count = 0;
    for (const [i, spot] of ctx.ofcSkillBuildSpots(lang).entries()) {
      for (const move of spot.moves) {
        const share = ctx.OFC_SKILL_SHARE.buildMoveShare(lang, i, spot.board, move, ctx.ofcSkillFormatCard);
        assert.equal(share.url, 'https://app.ofcoptimizer.com/skill-test?lang=' + lang + '&spot=' + (i+1) + '&utm_source=skill_share');
        assert.equal(share.text, share.post + '\n' + share.url);
        assert.doesNotMatch(share.text, /vs=|rank|ランク|ранг|EV|SS|🟨|🟩|[0-9]+[.][0-9]+/iu);
        const placed = [];
        for (const [r, name] of ['top', 'middle', 'bottom'].entries()) {
          assert.deepEqual(Array.from(share.rows[r].before), Array.from(spot.board[name], face));
          assert.deepEqual(Array.from(share.rows[r].added), Array.from(move.placements.filter(p => p.row === name), p => face(p.card)));
          placed.push(...share.rows[r].added);
        }
        if (share.discard) placed.push(share.discard);
        assert.deepEqual(placed.sort(), Array.from(spot.draw, face).sort());
        count++;
      }
    }
    assert.equal(count, 801);
  }
});

test('three distinct hands reach the same localized challenge via the text, native sheet and X', async () => {
  const ctx = loadSkillTestContext();
  for (const lang of ['ja', 'en', 'ru']) {
    for (const [i, spot] of ctx.ofcSkillBuildSpots(lang).slice(0, 3).entries()) {
      const hand = i + 1;
      const link = `https://app.ofcoptimizer.com/skill-test?lang=${lang}&hand=${hand}&utm_source=skill_share`;
      const intent = new URL(ctx.ofcSkillShareXUrl(lang, null, hand));
      assert.equal(intent.searchParams.get('url'), link);
      const text = intent.searchParams.get('text');
      assert.doesNotMatch(text, /vs=|EV|SS|🟩|🟨|#|[0-9]+[.][0-9]+/);
      assert.ok(text.includes(spot.draw.map(c => ctx.ofcSkillFormatCard(c).replace(/^T/, '10')).join(' ')));
      assert.equal(ctx.ofcSkillShareText(lang, null, hand), text + '\n' + link);
      let payload;
      await ctx.ofcSkillInvite(lang, null, { share: async data => { payload = data; } }, () => assert.fail('copy'), hand);
      assert.equal(payload.text, text);
      assert.equal(payload.url, link);
    }
  }
});

test('shared results invite friends to the same challenge, without giving away the answers', () => {
  const ctx = loadSkillTestContext();
  for (const lang of ['ja', 'en', 'ru']) {
    const expectedUrl = `https://app.ofcoptimizer.com/skill-test?lang=${lang}&vs=8-S-2.03&utm_source=skill_share`;
    const spots = ctx.ofcSkillBuildSpots(lang);
    const chosen = spots.map((s) => (s.id === 'pro-d3-s2-11' ? s.moves[2] : s.bestMove)); // -2.03 => Rank S
    const result = ctx.ofcSkillEvaluateAll(spots, chosen);
    const text = ctx.ofcSkillShareText(lang, result);
    assert.ok(text.endsWith(expectedUrl), lang);
    assert.match(text, /🟩🟩🟩🟩🟩🟨🟩🟩/);
    assert.doesNotMatch(text, /[♥♦♠♣]|JK|AA|QQ|KK|Q[1-8]/);
    assert.match(text, /8問中7問|7\/8|7 из 8/);
    assert.doesNotMatch(text, /83[.]98|ΔEV/);
    assert.ok(text.includes('2.03'), lang);

    const intent = new URL(ctx.ofcSkillShareXUrl(lang, result));
    assert.equal(intent.origin + intent.pathname, 'https://x.com/intent/tweet');
    assert.equal(intent.searchParams.get('url'), expectedUrl);
    assert.equal(text, intent.searchParams.get('text') + '\n' + expectedUrl);
    assert.equal(intent.searchParams.getAll('url').length, 1);
    const best = ctx.ofcSkillEvaluateAll(spots, spots.map(s => s.bestMove));
    const worst = ctx.ofcSkillEvaluateAll(spots, spots.map(s => s.moves.at(-1)));
    assert.doesNotMatch(ctx.ofcSkillShareText(lang, best), /SS/);
    assert.match(ctx.ofcSkillShareText(lang, best), /vs=8-S-0\.00&utm_source=skill_share$/);
    assert.match(ctx.ofcSkillShareText(lang, worst), /vs=8-D-194\.35&utm_source=skill_share$/);
  }
});

test('only starting the test mounts and focuses Q1, with no answer recorded yet', () => {
  for (const [lang, first] of [['ja', '第1問 / 全8問'], ['en', 'Spot 1 / 8'], ['ru', 'Спот 1 / 8']]) {
    const intro = { hidden: false };
    const hand = [];
    let button, heading, focused, rendered = 0;
    const start = { childNodes: [], replaceWith(node) { button = node; } };
    const root = {
      dataset: { lang }, hidden: true,
      replaceChildren() { rendered++; },
      querySelector: () => heading,
      scrollIntoView() {}
    };
    const document = {
      getElementById: () => null,
      querySelector: selector => ({
        '[data-skill-test="1"]': root, '[data-skill-start]': start, '[data-skill-intro]': intro
      })[selector],
      createTextNode: text => text,
      createElement(tag) {
        const node = {
          tag, appendChild() {}, setAttribute(name, value) {
            if (name === 'data-draw-card') hand.push(value);
          },
          addEventListener(name, handler) { this[name] = handler; },
          focus() { focused = this; }
        };
        if (tag === 'h1') heading = node;
        return node;
      }
    };
    const requests = [];
    loadSkillTestContext({
      document,
      window: {
        location: { origin: 'https://ofcoptimizer.com', search: '?utm_source=x' },
        navigator: {},
        localStorage: { getItem() { return null; }, setItem() {} }
      },
      fetch: async (url, init) => { requests.push(init.headers['X-OFC-Skill']); return { ok: true }; }
    });
    assert.equal(button.tag, 'button');
    assert.equal(rendered, 0);
    assert.deepEqual(hand, []);
    assert.equal(heading, undefined);
    assert.equal(intro.hidden, false);
    assert.deepEqual(requests, ['8:' + lang + ':x:flow:intro:0:0']);
    button.click();
    assert.equal(rendered, 1);
    assert.deepEqual(hand, ['As', 'Ts', '9s', '8s', '7s']);
    assert.equal(intro.hidden, true);
    assert.equal(root.hidden, false);
    assert.equal(heading.textContent, first);
    assert.equal(focused, heading);
    assert.deepEqual(requests, ['8:' + lang + ':x:flow:intro:0:0', '8:' + lang + ':x:flow:view:1:1']);
  }
});

test('JA/EN/RU skill test pages wire exhaustive solver data, playable board scripts, and entry links', () => {
  for (const [prefix, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(prefix + 'ofc-skill-test/index.html');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<meta name="apple-itunes-app" content="app-id=6757732173" \/>/);
    assert.match(html, /skill-test\.css\?v=8/);
    assert.match(html, /quiz-link\.js\?v=2/);
    assert.match(html, /skill-test-data\.js\?v=4/);
    assert.match(html, /skill-test-share\.js\?v=9[\s\S]+skill-test\.js\?v=15/);
    for (const kind of ['og', 'twitter']) {
      const title = html.match(new RegExp(kind + ':title" content="([^"]+)'))[1];
      assert.match(title, /実力診断|Skill Test|Тест/);
      assert.match(title, /8/);
      assert.ok(html.includes(kind + ':image" content="https://ofcoptimizer.com/assets/og-skill-test-8-' + lang + '.jpg?v=3"'));
      const desc = html.match(new RegExp(kind + ':description"\\s+content="([^"]+)'))[1];
      assert.match(desc, /S.*D/);
    }
    assert.doesNotMatch(html, /[♥♦♣]|QQ|KK|AA |JK→|31\.39/);
    assert.match(html, /data-skill-intro>[\s\S]*data-skill-start[\s\S]*data-lang="\w+" hidden><\/div>/);
    assert.match(html, /(?:第|Q|задачах )1[〜–]3.*(?:第|Q|задачах )4[〜–]8/);
    assert.match(html, /診断を始める|Start the test|Начать тест/);
    assert.doesNotMatch(html, /\bSS\b|Loading the board|盤面を読み込んでいます|Загружаем доску/);
    assert.match(html, /entry\.js\?v=20261224-1/);
    assert.match(html, new RegExp(`id="quiz-root" data-skill-test="1" data-lang="${lang}"`));
    assert.match(html, /S ≤ 3.50 \/ A ≤ 15.00 \/ B ≤ 25.00 \/ C ≤ 40.00 \/ D > 40.00 pt/);
    assert.doesNotMatch(html, /\u8857/u);

    assert.ok(html.includes(`data-skill-start href="https://app.ofcoptimizer.com/skill-test?lang=${lang}"`));
    for (const guide of ['beginner-guide', 'mid-game-and-endgame', 'how-to-use-ofc-solver']) {
      assert.equal(read(prefix + guide + '/index.html').split('href="../ofc-skill-test/"').length, 2);
    }
    assert.ok(read(prefix + 'index.html').includes('href="ofc-skill-test/"'), prefix + 'index.html');
    assert.ok(read(prefix + 'guides/index.html').includes('href="../ofc-skill-test/"'), prefix + 'guides/index.html');
  }
});

test('native share includes a single localized challenge and respects cancellation', async () => {
  const ctx = loadSkillTestContext();
  assert.equal(vm.runInContext('OFC_SKILL_UI.ja.invite', ctx), '友達に共有する');
  assert.equal(ctx.OFC_SKILL_SHARE.SKILL_TEST_SHARE_COPY.ja.share, '友達に聞く');
  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    const result = ctx.ofcSkillEvaluateAll(spots, spots.map(s => s.id === 'pro-d2-s3-08' ? s.moves[1] : s.bestMove));
    let payload;
    let copies = 0;
    const fallback = () => { copies++; };
    await ctx.ofcSkillInvite(lang, result, { share: async data => { payload = data; } }, fallback);
    assert.equal(payload.url, `https://app.ofcoptimizer.com/skill-test?lang=${lang}&vs=8-A-6.27&utm_source=skill_share`);
    assert.equal(payload.text + '\n' + payload.url, ctx.ofcSkillShareText(lang, result));
    assert.doesNotMatch(payload.text, /https?:|[♠♥♦♣]/);
    await ctx.ofcSkillInvite(lang, result, { share: () => Promise.reject({ name: 'AbortError' }) }, fallback);
    assert.equal(copies, 0);
    await ctx.ofcSkillInvite(lang, result, { share: () => Promise.reject(new Error()) }, fallback);
    await ctx.ofcSkillInvite(lang, result, {}, fallback);
    assert.equal(copies, 2);
  }
});

test('the browser bundle reports anonymous first completions and retakes only on the live site', () => {
  const ctx = loadSkillTestContext();
  const flags = new Map();
  const calls = [];
  ctx.window = {
    location: { origin: 'https://ofcoptimizer.com', search: '?utm_source=x&name=example' },
    navigator: {},
    localStorage: { getItem: key => flags.get(key), setItem: (key, value) => flags.set(key, value) }
  };
  ctx.fetch = async (url, init) => {
    assert.equal(url, 'https://app.ofcoptimizer.com/api/telemetry/skill-test');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.referrerPolicy, 'no-referrer');
    assert.equal(init.body, undefined);
    calls.push(init.headers['X-OFC-Skill']);
    return { ok: true };
  };
  const record = () => ctx.OFC_SKILL_SHARE.recordSkillTestMilestone('complete', 'ja', ctx.OFC_SKILL_SHARE.skillTestSource());
  record();
  record();
  ctx.OFC_SKILL_SHARE.recordSkillTestShare('link', 'ru', 'score');
  ctx.window.navigator.doNotTrack = '1';
  ctx.OFC_SKILL_SHARE.recordSkillTestShare('x', 'en', 'invite');
  record();
  ctx.window.navigator.doNotTrack = '0';
  ctx.window.location.origin = 'https://example.com';
  record();
  assert.deepEqual(calls, ['8:ja:x:complete:first', '8:ja:x:complete:repeat', '8:ru:score:tap:link']);
});
