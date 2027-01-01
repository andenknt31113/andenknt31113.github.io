import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

function loadSkillTestContext() {
  const ctx = { URL, URLSearchParams, Map, Set, Math, Number, Object, Array, encodeURIComponent };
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
    'pro-d1-s1-01': 27,
    's1-kk-trap': 27,
    'pro-d3-s2-11': 24,
    'pro-d2-s3-08': 21,
    's4-ultimate-quads-scoop': 6,
    'opening-flush': 232,
    'opening-full-house': 232,
    'opening-two-pair': 232
  };

  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    assert.equal(spots.length, 8, lang);
    assert.deepEqual(
      Array.from(spots, (s) => s.id),
      Object.keys(expectedCounts)
    );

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
  const q5 = spots[4]; // s4-ultimate-quads-scoop: Top 2/3, Mid 5/5 (FULL!), Bot 4/5
  let draft = ctx.ofcSkillCreateEmptyDraft();

  // Middle is full (5/5), placing there must be rejected
  assert.equal(ctx.ofcSkillCanPlaceInRow(q5, draft, 'middle'), false);
  draft = ctx.ofcSkillPlaceCard(q5, draft, 'Ad', 'middle');
  assert.equal(ctx.ofcSkillDraftSummary(q5, draft).placedCount, 0);

  // Place Ad->top and JK->bottom => 3c auto-discards and lookup returns #1 (+12.00)
  draft = ctx.ofcSkillPlaceCard(q5, draft, 'Ad', 'top');
  draft = ctx.ofcSkillPlaceCard(q5, draft, 'JK', 'bottom');
  let summary = ctx.ofcSkillDraftSummary(q5, draft);
  assert.equal(summary.ready, true);
  assert.equal(summary.resolvedDiscard, '3c');
  assert.equal(ctx.ofcSkillLookupMove(q5, draft).rank, 1);
  assert.equal(ctx.ofcSkillLookupMove(q5, draft).ev, 12);

  // Pull back Ad => auto-discard 3c also returns to hand
  draft = ctx.ofcSkillRemoveCard(draft, 'Ad');
  summary = ctx.ofcSkillDraftSummary(q5, draft);
  assert.equal(summary.ready, false);
  assert.deepEqual(Array.from(summary.visibleDraw).sort(), ['3c', 'Ad']);

  // Explicit discard Ad => place 3c->top => #2 (+7.00, missed scoop)
  draft = ctx.ofcSkillSetDiscard(q5, draft, 'Ad');
  draft = ctx.ofcSkillPlaceCard(q5, draft, '3c', 'top');
  assert.equal(ctx.ofcSkillLookupMove(q5, draft).rank, 2);
  assert.equal(ctx.ofcSkillLookupMove(q5, draft).ev, 7);
});

test('Total EV and Total ΔEV grading assigns S, A, B, C, D strictly by cumulative EV loss', () => {
  const ctx = loadSkillTestContext();
  const spots = ctx.ofcSkillBuildSpots('en');
  const bestMoves = spots.map((s) => s.bestMove);

  // S: 0.00 pt loss (+86.01 / +86.01)
  const resS = ctx.ofcSkillEvaluateAll(spots, bestMoves);
  assert.equal(resS.grade, 'S');
  assert.equal(resS.userTotalEv, 86.01);
  assert.equal(resS.optimalTotalEv, 86.01);
  assert.equal(resS.totalLoss, 0);
  assert.equal(resS.biggestLeak, null);

  // A: Total ΔEV <= 10.40 pt (Q2 s1-kk-trap #2 -1.42 + Q3 pro-d3-s2-11 #3 -2.03 = 3.45 pt)
  const movesA = [...bestMoves];
  movesA[1] = spots[1].moves[1]; // -1.42
  movesA[2] = spots[2].moves[2]; // -2.03
  const resA = ctx.ofcSkillEvaluateAll(spots, movesA);
  assert.equal(resA.grade, 'A');
  assert.equal(resA.totalLoss, 3.45);
  assert.equal(resA.userTotalEv, 82.56);
  assert.equal(resA.biggestLeak.spot.id, 'pro-d3-s2-11');

  // A: Total ΔEV <= 10.40 pt (Q5 QQ FL trap -5.29 + Q2 #2 -1.42 = 6.71 pt)
  const movesB = [...bestMoves];
  movesB[1] = spots[1].moves[1]; // -1.42
  movesB[4] = spots[4].moves[2]; // -5.29
  const resB = ctx.ofcSkillEvaluateAll(spots, movesB);
  assert.equal(resB.grade, 'A');
  assert.equal(resB.totalLoss, 6.71);
  assert.equal(resB.userTotalEv, 79.30);

  // B: Total ΔEV <= 22.40 pt (Q4 JK-top trap -6.27 + Q5 QQ FL trap -5.29 = 11.56 pt)
  const twoMisses = [...bestMoves];
  twoMisses[3] = spots[3].moves[1]; // -6.27
  twoMisses[4] = spots[4].moves[2]; // -5.29
  const twoResult = ctx.ofcSkillEvaluateAll(spots, twoMisses);
  assert.equal(twoResult.grade, 'B');
  assert.equal(twoResult.totalLoss, 11.56);

  // C: Total ΔEV <= 40.00 pt (Q4 trap -6.27 + Q5 discarding JK -17.00 = 23.27 pt)
  const movesC = [...bestMoves];
  movesC[3] = spots[3].moves[1]; // -6.27
  movesC[4] = spots[4].moves[5]; // -17.00
  const resC = ctx.ofcSkillEvaluateAll(spots, movesC);
  assert.equal(resC.grade, 'C');
  assert.equal(resC.totalLoss, 23.27);
  assert.equal(resC.biggestLeak.spot.id, 's4-ultimate-quads-scoop');
});

test('shared results invite friends to the same challenge, without giving away the answers', () => {
  const ctx = loadSkillTestContext();
  for (const lang of ['ja', 'en', 'ru']) {
    const expectedUrl = `https://app.ofcoptimizer.com/skill-test?lang=${lang}&vs=8-A-2.03`;
    const spots = ctx.ofcSkillBuildSpots(lang);
    const chosen = spots.map((s, idx) => (idx === 2 ? s.moves[2] : s.bestMove)); // -2.03 => Rank A
    const result = ctx.ofcSkillEvaluateAll(spots, chosen);
    const text = ctx.ofcSkillShareText(lang, result);
    assert.ok(text.endsWith(expectedUrl), lang);
    assert.match(text, /OFC Optimizer/);
    assert.doesNotMatch(text, /[♥♦♠♣]|JK|AA|QQ|KK|Q[1-8]/);
    assert.match(text, /8問中7問|7\/8|7 из 8/);
    assert.ok(text.includes('83.98'), lang);
    assert.ok(text.includes('2.03'), lang);

    const intent = new URL(ctx.ofcSkillShareXUrl(lang, result));
    assert.equal(intent.origin + intent.pathname, 'https://x.com/intent/tweet');
    assert.equal(intent.searchParams.get('url'), expectedUrl);
    assert.equal(text, intent.searchParams.get('text') + '\n' + expectedUrl);
    assert.equal(intent.searchParams.getAll('url').length, 1);
    const best = ctx.ofcSkillEvaluateAll(spots, spots.map(s => s.bestMove));
    const worst = ctx.ofcSkillEvaluateAll(spots, spots.map(s => s.moves.at(-1)));
    assert.match(ctx.ofcSkillShareText(lang, best), /vs=8-S-0\.00$/);
    assert.match(ctx.ofcSkillShareText(lang, worst), /vs=8-D-194\.35$/);
  }
});

test('JA/EN/RU skill test pages wire exhaustive solver data, playable board scripts, and entry links', () => {
  for (const [prefix, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(prefix + 'ofc-skill-test/index.html');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<meta name="apple-itunes-app" content="app-id=6757732173" \/>/);
    assert.match(html, /skill-test\.css\?v=4/);
    assert.match(html, /quiz-link\.js\?v=2/);
    assert.match(html, /skill-test-data\.js\?v=4/);
    assert.match(html, /skill-test-share\.js\?v=5[\s\S]+skill-test\.js\?v=9/);
    for (const kind of ['og', 'twitter']) {
      const title = html.match(new RegExp(kind + ':title" content="([^"]+)'))[1];
      assert.match(title, /実力診断|Skill Test|Тест/);
      assert.match(title, /8/);
      assert.match(html, new RegExp('og-skill-test-8-' + lang + '[.]jpg'));
      const desc = html.match(new RegExp(kind + ':description"\\s+content="([^"]+)'))[1];
      assert.match(desc, /S.*D/);
    }
    assert.doesNotMatch(html, /[♥♦♣]|QQ|KK|AA |JK→|31\.39/);
    assert.match(html, /entry\.js\?v=20261224-1/);
    assert.match(html, new RegExp(`id="quiz-root" data-skill-test="1" data-lang="${lang}"`));
    assert.match(html, /S ≤ 1.60 \/ A ≤ 10.40 \/ B ≤ 22.40 \/ C ≤ 40.00 \/ D > 40.00 pt/);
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
  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    const result = ctx.ofcSkillEvaluateAll(spots, spots.map((s, i) => i === 3 ? s.moves[1] : s.bestMove));
    let payload;
    let copies = 0;
    const fallback = () => { copies++; };
    await ctx.ofcSkillInvite(lang, result, { share: async data => { payload = data; } }, fallback);
    assert.equal(payload.url, `https://app.ofcoptimizer.com/skill-test?lang=${lang}&vs=8-A-6.27`);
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
  ctx.window.navigator.doNotTrack = '1';
  record();
  ctx.window.navigator.doNotTrack = '0';
  ctx.window.location.origin = 'https://example.com';
  record();
  assert.deepEqual(calls, ['8:ja:x:complete:first', '8:ja:x:complete:repeat']);
});
