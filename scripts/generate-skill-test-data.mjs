// Execute locally with Node 22.15+ and a calculator-app-react checkout. Omit --write-openings for a read-only run:
// nice -n 18 node scripts/generate-skill-test-data.mjs ../calculator-app-react --write-openings > skill-test-data.js
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2]) throw new Error('Pass the calculator-app-react checkout path');
const checkout = resolve(process.argv[2]);
const reactSrc = pathToFileURL(checkout + '/src/').href;

registerHooks({
  load(url, context, next) {
    if (/\.(ts|js)$/.test(url) && url.startsWith(reactSrc)) {
      const source = readFileSync(new URL(url), 'utf8');
      if (source.includes('import.meta.env')) {
        return {
          format: url.endsWith('.ts') ? 'module-typescript' : 'module',
          source: 'import.meta.env={DEV:false,PROD:true};\n' + source,
          shortCircuit: true
        };
      }
    }
    if (url.endsWith('.json') && !context.importAttributes?.type) {
      return next(url, { ...context, importAttributes: { type: 'json' } });
    }
    return next(url, context);
  },
  resolve(specifier, context, next) {
    if (specifier.endsWith('?url') && context.parentURL?.startsWith(reactSrc)) {
      return { url: 'data:text/javascript,export default null', shortCircuit: true };
    }
    try {
      return next(specifier, context);
    } catch (error) {
      if (!specifier.startsWith('.')) throw error;
      if (error.code === 'ERR_UNSUPPORTED_DIR_IMPORT') return next(specifier + '/index.ts', context);
      if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
      try {
        return next(specifier + '.ts', context);
      } catch {
        return next(specifier + '.js', context);
      }
    }
  }
});

const from = (file) => import(pathToFileURL(resolve(checkout, file)).href);
const { Solver3WasmEngine } = await from('src/app/worker/solver3Wasm.ts');
const { buildSolver3RequestFromFlatInput, resolveFlPresetValues } = await from('src/app/battle/gameReview.ts');
const { parseAppDeepLink } = await from('src/app/deepLink.ts');
const { cardToString } = await from('src/engine/core/bitmask.ts');

const wasmName = 'src/app/worker/wasm/solver3_wasm.wasm';
const files = {
  model5: 'mobile_s0_v2.ofcq',
  model7: 'mobile_s1_v2.ofcq',
  model9: 'mobile_s2_v6.ofcq',
  model5_52: 'mobile_s0_52_v2.ofcq',
  model7_52: 'mobile_s1_52_v3.ofcq',
  model9_52: 'mobile_s2_52_v3.ofcq',
  neutralPool54: 'opp_pool_54.ofcp',
  neutralPool52: 'opp_pool_52.ofcp'
};
const read = (file) => readFileSync(resolve(checkout, file));
const buffers = Object.fromEntries(
  Object.entries(files).map(([key, file]) => [key, read('src/engine/solver3/mobileModels/' + file)])
);
const engine = await Solver3WasmEngine.fromBuffers(buffers);

const { averageOpeningRuns, createOpeningKey } = await from('src/app/solver/openingPrecision.ts');
const OPENING_SEEDS = Array.from({ length: 12 }, (_, i) => 100 + i);
const SPOTS = [
  [
    'pro-d1-s1-01',
    'mid-game-and-endgame',
    's1-warmup',
    '?mode=flat&s=1&pos=oop&j=1&pl=2&p=200&fl=ultimate&t=Ac&m=2s,4h&b=JK2,9c&ot=&om=3d,3c&ob=Jd,Td,9s&d=Ks,As,2h'
  ],
  [
    's1-kk-trap',
    'mid-game-and-endgame',
    's1-foundation',
    '?mode=flat&s=1&pos=oop&j=1&pl=2&p=200&fl=ultimate&t=Ks&m=8d,7c&b=As,9s&ot=Qs&om=Jh,Td&ob=Ac,Ad&d=Kh,6s,3s'
  ],
  [
    'pro-d3-s2-11',
    'joker-on-top',
    'joker-slots',
    '?mode=flat&s=2&pos=ip&j=1&pl=2&p=200&fl=ultimate&t=JK2&m=6c,3s&b=9d,9s,7c,7s&ot=Ah,Qd&om=4c,4s,3h,2s&ob=Td,Tc,8d&d=Qc,6d,2h&x=Qh'
  ],
  [
    'pro-d2-s3-08',
    'joker-on-top',
    'quads-vs-foul',
    '?mode=flat&s=3&pos=oop&j=1&pl=2&p=200&fl=ultimate&t=Qc&m=3s,6d,4c,5c&b=Jc,Js,Th,Jd&ot=As&om=6s,3c,6h,5s&ob=8d,8c,2c,2d&d=Kh,7h,JK2&x=8h,2h'
  ],
  [
    's4-ultimate-quads-scoop',
    'fantasyland-strategy',
    'ultimate-endgame',
    '?mode=flat&s=4&pos=ip&j=1&pl=2&p=200&fl=ultimate&t=Qd,6s&m=Ks,Kd,5c,5s,2d&b=Th,Td,Ts,4c&ot=Kh,9c,3d&om=Qs,Qh,4s,4d,2c&ob=Ah,9h,7h,6h,2h&d=JK2,Ad,3c&x=7d,8c,2s'
  ],
  ['opening-flush', 'opening-strategy', 'opening-flush', '?mode=flat&s=0&pos=oop&j=1&pl=2&p=200&fl=ultimate&h=As,Ts,9s,8s,7s'],
  ['opening-full-house', 'opening-strategy', 'opening-full-house', '?mode=flat&s=0&pos=oop&j=1&pl=2&p=200&fl=ultimate&h=Qh,Qs,6c,6h,6s'],
  ['opening-two-pair', 'opening-strategy', 'opening-two-pair', '?mode=flat&s=0&pos=oop&j=1&pl=2&p=200&fl=ultimate&h=Qh,9c,9d,4c,4s']
];

const ROW_CAPS = { top: 3, middle: 5, bottom: 5 };
const normCard = (c) => (c === 'JK1' || c === 'JK2' ? 'JK' : c);
const asBoard = (board) =>
  Object.fromEntries(Object.entries(board).map(([row, cards]) => [row, cards.map((c) => normCard(cardToString(c)))]));
const round = (x, digits) => Number(x.toFixed(digits));

function canonicalMoveKey(placements, discard) {
  const rows = { top: [], middle: [], bottom: [] };
  for (const p of placements) rows[p.row].push(p.card);
  for (const r of ['top', 'middle', 'bottom']) rows[r].sort();
  return `t:${rows.top.join(',')}|m:${rows.middle.join(',')}|b:${rows.bottom.join(',')}|d:${discard ?? ''}`;
}

function enumerateLegalKeys(board, draw) {
  const keys = new Set();
  function place(cards, placements, discard) {
    if (!cards.length) {
      keys.add(canonicalMoveKey(placements, discard));
      return;
    }
    for (const [row, capacity] of Object.entries(ROW_CAPS)) {
      if (board[row].length + placements.filter(p => p.row === row).length < capacity) {
        place(cards.slice(1), [...placements, { card: cards[0], row }], discard);
      }
    }
  }
  if (draw.length === 5) place(draw, [], null);
  else for (const discard of draw) place(draw.filter(c => c !== discard), [], discard);
  return keys;
}

const spotsOut = SPOTS.map(([id, article, pillarKey, query]) => {
  const seed = parseAppDeepLink(query).flatSeed;
  if (!seed) throw new Error('Invalid app seed: ' + id);
  const players = seed.players ?? 2;
  const request = buildSolver3RequestFromFlatInput({
    ...seed,
    opponentBoard: seed.opponent ?? null,
    opponentBoard2: seed.opponent2 ?? null,
    useJokers: seed.useJokers
  });
  const preset = seed.preset ?? 'stack200';
  const fantasyValues = resolveFlPresetValues(preset, seed.useJokers, seed.flRuleMode, players);
  const opening = seed.street === 0;
  const options = { fantasyValues, flRuleMode: seed.flRuleMode, detailed: true, deep: true };
  const run = opening
    ? averageOpeningRuns(createOpeningKey(seed.hand, request.deadCards), OPENING_SEEDS.map(s => ({
        seed: s, result: engine.solveRequest(request, { ...options, seed: s })
      })), 'precomputed')
    : engine.solveRequest(request, options);
  if (opening && run.candidates[0].evGapError === undefined) throw new Error('Unstable top opening: ' + id);

  const board = asBoard(seed.board);
  const draw = (opening ? seed.hand : seed.draw).map((c) => normCard(cardToString(c)));
  const expectedKeys = enumerateLegalKeys(board, draw);

  const movesByKey = {};
  const sorted = [...run.candidates].sort((a, b) => b.value - a.value);
  const bestEv = round(sorted[0].value, 2);

  for (const cand of sorted) {
    const placed = opening
      ? Object.entries(cand.opening).flatMap(([row, cards]) => cards.map(card => ({ row, card })))
      : cand.move.placements;
    const placements = placed.map((p) => ({
      card: normCard(cardToString(p.card)),
      row: p.row
    }));
    const discard = opening ? null : normCard(cardToString(cand.move.discard));
    const key = canonicalMoveKey(placements, discard);
    const ev = round(cand.value, 2);
    const foul = round(100 * cand.foulRate, 1);
    const fl = round(100 * (cand.qqRate + cand.kkRate + cand.aaRate + cand.tripsRate), 1);
    if (!movesByKey[key] || ev > movesByKey[key].ev) {
      movesByKey[key] = { key, placements, discard, ev, foul, fl };
    }
  }

  const missing = [...expectedKeys].filter((k) => !movesByKey[k]);
  if (missing.length > 0 || Object.keys(movesByKey).length !== expectedKeys.size) {
    throw new Error(`${id}: missing ${missing.length}/${expectedKeys.size} legal moves (got ${Object.keys(movesByKey).length}): ${missing.slice(0, 3).join(' ; ')}`);
  }

  const moves = Object.values(movesByKey).sort((a, b) => b.ev - a.ev);
  // Assign competition ranks (ties share the same rank, e.g. both 61.38 in 3-way are #1)
  moves.forEach((m) => {
    m.rank = 1 + moves.filter((other) => other.ev > m.ev).length;
    m.delta = round(m.ev - bestEv, 2);
  });

  process.stderr.write(
    `[OK] ${id}: ${moves.length}/${expectedKeys.size} legal moves solved | best=${bestEv} | worst=${moves[moves.length - 1].ev}\n`
  );

  return {
    id,
    article,
    pillarKey,
    street: seed.street,
    position: seed.heroPosition,
    rule: seed.flRuleMode,
    preset,
    useJokers: seed.useJokers,
    players,
    board,
    opp: asBoard(seed.opponent ?? { top: [], middle: [], bottom: [] }),
    ...(seed.opponent2 ? { opp2: asBoard(seed.opponent2) } : {}),
    draw,
    discards: seed.discards.map((c) => normCard(cardToString(c))),
    bestEv,
    totalLegal: moves.length,
    moves
  };
});

const sha = (data) => createHash('sha256').update(data).digest('hex');
const provenance = {
  engine: engine.version,
  openingSeeds: OPENING_SEEDS,
  wasmSha256: sha(read(wasmName)),
  modelSha256: Object.fromEntries(Object.entries(buffers).map(([key, data]) => [files[key], sha(data)]))
};

console.log('// Generated by scripts/generate-skill-test-data.mjs from the real Web WASM solver (100% legal moves per spot).');
console.log('const OFC_SKILL_PROVENANCE = ' + JSON.stringify(provenance) + ';');
console.log('const OFC_SKILL_SPOTS_DATA = [\n  ' + spotsOut.map((x) => JSON.stringify(x)).join(',\n  ') + '\n];');

if (process.argv.includes('--write-openings')) {
  const openings = spotsOut.filter(s => s.street === 0);
  const lines = openings.map(({ moves, ...spot }) =>
    '  { ...' + JSON.stringify(spot) + ', moves: [\n' +
      moves.map(move => '    ' + JSON.stringify(move)).join(',\n') + '\n  ] }');
  writeFileSync(resolve(checkout, 'src/app/training/skillTestOpenings.ts'), [
    '// Generated by app-ads-site/scripts/generate-skill-test-data.mjs --write-openings. EV estimates, not exact equities.',
    "import type { SkillTestRawSpot } from './skillTestData';",
    'export const OPENING_SEEDS = ' + JSON.stringify(OPENING_SEEDS) + ' as const;',
    'export const SKILL_TEST_OPENINGS: readonly SkillTestRawSpot[] = [', lines.join(',\n'), '];', ''
  ].join('\n'));
}
