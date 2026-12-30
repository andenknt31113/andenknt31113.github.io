import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

function loadSkillTestContext() {
  const ctx = { URL, URLSearchParams, Map, Set, Math, Number, Object, Array, encodeURIComponent };
  vm.createContext(ctx);
  for (const file of ['quiz-link.js', 'quiz-expansion-data.js', 'quiz-expansion.js', 'skill-test.js']) {
    vm.runInContext(read(file), ctx, { filename: file });
  }
  ctx.OFC_QUIZ_ENGINE = vm.runInContext('OFC_QUIZ_ENGINE', ctx);
  return ctx;
}

test('skill test builds all 5 solver-verified pillars across JA, EN, and RU with provenance parity', () => {
  const ctx = loadSkillTestContext();
  const engineById = new Map(ctx.OFC_QUIZ_ENGINE.map((s) => [s.id, s]));

  for (const lang of ['ja', 'en', 'ru']) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    assert.equal(spots.length, 5, lang);
    assert.deepEqual(
      Array.from(spots, (s) => s.id),
      ['opening-aaakk', 'pro-d3-s2-11', 'pro-d3-s3-02', 'classic-queens', 'three-way-final']
    );

    for (const spot of spots) {
      assert.ok(spot.pillarName && spot.pillarShort && spot.title && spot.explain, `${lang}:${spot.id}`);
      const best = spot.options[spot.bestIdx];
      assert.ok(best, `${lang}:${spot.id} best option`);
      for (const opt of spot.options) {
        assert.ok(opt.ev <= best.ev, `${lang}:${spot.id} option ev <= best`);
      }

      if (engineById.has(spot.id)) {
        const ref = engineById.get(spot.id);
        assert.equal(spot.bestIdx, ref.bestIdx, `${lang}:${spot.id} bestIdx`);
        assert.deepEqual(
          Array.from(spot.options, (o) => [o.ev, o.foul, o.fl]),
          Array.from(ref.options, (o) => [o.ev, o.foul, o.fl]),
          `${lang}:${spot.id} numeric parity`
        );
      }

      const solverUrl = new URL(ctx.ofcQuizLink('https://app.ofcoptimizer.com/', spot, lang));
      assert.equal(solverUrl.searchParams.get('mode'), 'flat');
      assert.equal(solverUrl.searchParams.get('lang'), lang);
      assert.ok(['ultimate', 'progressive', 'classic'].includes(solverUrl.searchParams.get('fl')));
    }
  }
});

test('grading rubric distinguishes S, A, B (including avoidable 3-way foul), C, D and detects biggest leak', () => {
  const ctx = loadSkillTestContext();
  const spots = ctx.ofcSkillBuildSpots('en');
  const best = spots.map((s) => s.bestIdx);

  // S: 5/5 perfect
  const resS = ctx.ofcSkillEvaluate(spots, best);
  assert.equal(resS.grade, 'S');
  assert.equal(resS.correct, 5);
  assert.equal(resS.totalLoss, 0);
  assert.equal(resS.biggestLeak, null);

  // A: 4/5 with small miss on Q3 (-0.62pt), no avoidable foul
  const ansA = [...best];
  ansA[2] = 0; // pro-d3-s3-02 A (-19.52 vs -18.90 => 0.62)
  const resA = ctx.ofcSkillEvaluate(spots, ansA);
  assert.equal(resA.grade, 'A');
  assert.equal(resA.correct, 4);
  assert.equal(resA.totalLoss, 0.62);
  assert.equal(resA.biggestLeak.spot.id, 'pro-d3-s3-02');

  // B: 4/5 BUT avoidable 100% foul on Q5 three-way-final (-77.38pt) caps grade at B
  const ansFoul = [...best];
  ansFoul[4] = 1; // three-way-final B (-16 vs +61.38 => 77.38, 100% foul)
  const resFoul = ctx.ofcSkillEvaluate(spots, ansFoul);
  assert.equal(resFoul.grade, 'B');
  assert.equal(resFoul.hasAvoidableFoul, true);
  assert.equal(resFoul.totalLoss, 77.38);
  assert.equal(resFoul.biggestLeak.spot.id, 'three-way-final');
  assert.equal(resFoul.breakdown[4].score, 10);

  // B: 3/5 without avoidable foul (miss Q1 C -3.92 and Q4 B -1.64 => 5.56)
  const ansB = [...best];
  ansB[0] = 2;
  ansB[3] = 1;
  const resB = ctx.ofcSkillEvaluate(spots, ansB);
  assert.equal(resB.grade, 'B');
  assert.equal(resB.correct, 3);
  assert.equal(resB.totalLoss, 5.56);
  assert.equal(resB.biggestLeak.spot.id, 'opening-aaakk');

  // C: 2/5
  const ansC = [1, 0, 0, best[3], best[4]];
  const resC = ctx.ofcSkillEvaluate(spots, ansC);
  assert.equal(resC.grade, 'C');
  assert.equal(resC.correct, 2);

  // D: 1/5
  const ansD = [2, 2, 2, 1, best[4]];
  const resD = ctx.ofcSkillEvaluate(spots, ansD);
  assert.equal(resD.grade, 'D');
  assert.equal(resD.correct, 1);
});

test('share text and X intent URL stay localized and point to the canonical skill test page', () => {
  const ctx = loadSkillTestContext();
  for (const [lang, expectedUrl] of [
    ['ja', 'https://ofcoptimizer.com/ofc-skill-test/'],
    ['en', 'https://ofcoptimizer.com/en/ofc-skill-test/'],
    ['ru', 'https://ofcoptimizer.com/ru/ofc-skill-test/']
  ]) {
    const spots = ctx.ofcSkillBuildSpots(lang);
    const ans = spots.map((s, idx) => (idx === 1 ? 0 : s.bestIdx));
    const result = ctx.ofcSkillEvaluate(spots, ans);
    const text = ctx.ofcSkillShareText(lang, result);
    assert.ok(text.includes(expectedUrl), lang);
    assert.ok(text.includes('4/5'), lang);
    assert.ok(text.includes('2.20'), lang);

    const intent = new URL(ctx.ofcSkillShareXUrl(lang, result));
    assert.equal(intent.origin + intent.pathname, 'https://x.com/intent/tweet');
    assert.equal(intent.searchParams.get('url'), expectedUrl);
    assert.ok(intent.searchParams.get('text').includes('A'), lang);
  }
});

test('JA/EN/RU skill test pages wire scripts, mount root, and home/guides entry links', () => {
  for (const [prefix, lang] of [['', 'ja'], ['en/', 'en'], ['ru/', 'ru']]) {
    const html = read(prefix + 'ofc-skill-test/index.html');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<meta name="apple-itunes-app" content="app-id=6757732173" \/>/);
    assert.match(html, /skill-test\.css\?v=1/);
    assert.match(html, /quiz-link\.js\?v=1/);
    assert.match(html, /quiz-expansion-data\.js\?v=1/);
    assert.match(html, /quiz-expansion\.js\?v=1/);
    assert.match(html, /skill-test\.js\?v=1/);
    assert.match(html, /entry\.js\?v=20261224-1/);
    assert.match(html, new RegExp(`id="quiz-root" data-skill-test="1" data-lang="${lang}"`));
    assert.doesNotMatch(html, /\u8857/u);

    // Home and guides hub both link to localized skill test
    assert.ok(read(prefix + 'index.html').includes('href="ofc-skill-test/"'), prefix + 'index.html');
    assert.ok(read(prefix + 'guides/index.html').includes('href="../ofc-skill-test/"'), prefix + 'guides/index.html');
  }
});
