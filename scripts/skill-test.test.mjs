import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

function loadSkillTestContext() {
  const ctx = { URL, URLSearchParams, Map, Set, Math, Number, Object, Array, encodeURIComponent };
  vm.createContext(ctx);
  for (const file of ['quiz-link.js', 'skill-test-data.js', 'skill-test.js']) {
    vm.runInContext(read(file), ctx, { filename: file });
  }
  ctx.OFC_SKILL_SPOTS_DATA = vm.runInContext('OFC_SKILL_SPOTS_DATA', ctx);
  ctx.OFC_SKILL_PROVENANCE = vm.runInContext('OFC_SKILL_PROVENANCE', ctx);
  return ctx;
}

test('all 5 spots cover 100% of legal placements (99 moves) across JA, EN, RU with valid solver links', () => {
  const ctx = loadSkillTestContext();
  assert.ok(ctx.OFC_SKILL_PROVENANCE.wasmSha256);

  const expectedCounts = {
    's1-kk-trap': 27,
    'pro-d3-s2-11': 24,
    'pro-d3-s3-02': 21,
    'pro-d2-s3-08': 21,
    's4-ultimate-quads-scoop': 6
  };

  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    assert.equal(spots.length, 5, lang);
    assert.deepEqual(
      Array.from(spots, (s) => s.id),
      ['s1-kk-trap', 'pro-d3-s2-11', 'pro-d3-s3-02', 'pro-d2-s3-08', 's4-ultimate-quads-scoop']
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
    }
    assert.equal(totalLegalSum, 99);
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

  // S: 0.00 pt loss (+17.35 / +17.35)
  const resS = ctx.ofcSkillEvaluateAll(spots, bestMoves);
  assert.equal(resS.grade, 'S');
  assert.equal(resS.userTotalEv, 17.35);
  assert.equal(resS.optimalTotalEv, 17.35);
  assert.equal(resS.totalLoss, 0);
  assert.equal(resS.biggestLeak, null);

  // Still S when Total ΔEV <= 1.00 pt (e.g. only Q3 #2 -0.62pt)
  const nearS = [...bestMoves];
  nearS[2] = spots[2].moves[1]; // -0.62
  const resNearS = ctx.ofcSkillEvaluateAll(spots, nearS);
  assert.equal(resNearS.grade, 'S');
  assert.equal(resNearS.totalLoss, 0.62);
  assert.equal(resNearS.biggestLeak.spot.id, 'pro-d3-s3-02');

  // A: Total ΔEV <= 3.50 pt (Q2 #3 -2.03 + Q3 #2 -0.62 = 2.65 pt)
  const movesA = [...bestMoves];
  movesA[1] = spots[1].moves[2]; // -2.03
  movesA[2] = spots[2].moves[1]; // -0.62
  const resA = ctx.ofcSkillEvaluateAll(spots, movesA);
  assert.equal(resA.grade, 'A');
  assert.equal(resA.totalLoss, 2.65);
  assert.equal(resA.userTotalEv, 14.7);
  assert.equal(resA.biggestLeak.spot.id, 'pro-d3-s2-11');

  // B: Total ΔEV <= 8.00 pt (Q5 QQ FL trap -5.29 + Q3 #2 -0.62 = 5.91 pt)
  const movesB = [...bestMoves];
  movesB[2] = spots[2].moves[1]; // -0.62
  movesB[4] = spots[4].moves[2]; // -5.29
  const resB = ctx.ofcSkillEvaluateAll(spots, movesB);
  assert.equal(resB.grade, 'B');
  assert.equal(resB.totalLoss, 5.91);
  assert.equal(resB.userTotalEv, 11.44);

  // C: Total ΔEV <= 18.00 pt (Q4 JK-top trap -6.27 + Q5 QQ FL trap -5.29 = 11.56 pt)
  const movesC = [...bestMoves];
  movesC[3] = spots[3].moves[1]; // -6.27
  movesC[4] = spots[4].moves[2]; // -5.29
  const resC = ctx.ofcSkillEvaluateAll(spots, movesC);
  assert.equal(resC.grade, 'C');
  assert.equal(resC.totalLoss, 11.56);

  // D: Total ΔEV > 18.00 pt (Q4 trap -6.27 + Q5 discarding JK -17.00 = 23.27 pt)
  const movesD = [...bestMoves];
  movesD[3] = spots[3].moves[1]; // -6.27
  movesD[4] = spots[4].moves[5]; // -17.00
  const resD = ctx.ofcSkillEvaluateAll(spots, movesD);
  assert.equal(resD.grade, 'D');
  assert.equal(resD.totalLoss, 23.27);
  assert.equal(resD.biggestLeak.spot.id, 's4-ultimate-quads-scoop');
});

test('share text and X intent include Total EV, Total ΔEV, Rank, and canonical URL across locales', () => {
  const ctx = loadSkillTestContext();
  for (const [lang, expectedUrl] of [
    ['ja', 'https://ofcoptimizer.com/ofc-skill-test/'],
    ['en', 'https://ofcoptimizer.com/en/ofc-skill-test/'],
    ['ru', 'https://ofcoptimizer.com/ru/ofc-skill-test/']
  ]) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    const chosen = spots.map((s, idx) => (idx === 1 ? s.moves[2] : s.bestMove)); // -2.03 => Rank A
    const result = ctx.ofcSkillEvaluateAll(spots, chosen);
    const text = ctx.ofcSkillShareText(lang, result);
    assert.ok(text.includes(expectedUrl), lang);
    assert.ok(text.includes('15.32'), lang);
    assert.ok(text.includes('2.03'), lang);

    const intent = new URL(ctx.ofcSkillShareXUrl(lang, result));
    assert.equal(intent.origin + intent.pathname, 'https://x.com/intent/tweet');
    assert.equal(intent.searchParams.get('url'), expectedUrl);
    assert.ok(intent.searchParams.get('text').includes('A'), lang);
  }
});

test('JA/EN/RU skill test pages wire exhaustive solver data, playable board scripts, and entry links', () => {
  for (const [prefix, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(prefix + 'ofc-skill-test/index.html');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<meta name="apple-itunes-app" content="app-id=6757732173" \/>/);
    assert.match(html, /skill-test\.css\?v=2/);
    assert.match(html, /quiz-link\.js\?v=2/);
    assert.match(html, /skill-test-data\.js\?v=2/);
    assert.match(html, /skill-test\.js\?v=3/);
    assert.match(html, /entry\.js\?v=20261224-1/);
    assert.match(html, new RegExp(`id="quiz-root" data-skill-test="1" data-lang="${lang}"`));
    assert.doesNotMatch(html, /\u8857/u);

    assert.ok(read(prefix + 'index.html').includes('href="ofc-skill-test/"'), prefix + 'index.html');
    assert.ok(read(prefix + 'guides/index.html').includes('href="../ofc-skill-test/"'), prefix + 'guides/index.html');
  }
});
