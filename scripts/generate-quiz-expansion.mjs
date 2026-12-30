// Execute locally with Node 22.15+ and the unchanged React checkout:
// nice -n 18 node scripts/generate-quiz-expansion.mjs ../calculator-app-react > quiz-expansion-data.js
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2]) throw new Error('Pass the calculator-app-react checkout path');
const checkout = resolve(process.argv[2]);
const reactSrc = pathToFileURL(checkout + '/src/').href;
// Node does not run Vite. Resolve its extensionless imports and supply its compile-time env.
// No solver inputs, methods or model numbers are mocked.
registerHooks({
  load(url, context, next) {
    if (/\.(ts|js)$/.test(url) && url.startsWith(reactSrc)) {
      const source = readFileSync(new URL(url), 'utf8');
      if (source.includes('import.meta.env')) {
        return { format: url.endsWith('.ts') ? 'module-typescript' : 'module', source: 'import.meta.env={DEV:false,PROD:true};\n' + source, shortCircuit: true };
      }
    }
    if (url.endsWith('.json') && !context.importAttributes?.type) {
      return next(url, { ...context, importAttributes: { type: 'json' } });
    }
    return next(url, context);
  },
  resolve(specifier, context, next) {
    if (specifier.endsWith('?url') && context.parentURL?.startsWith(reactSrc)) return {url:'data:text/javascript,export default null',shortCircuit:true};
    try { return next(specifier, context); }
    catch (error) {
      if (!specifier.startsWith('.')) throw error;
      if (error.code === 'ERR_UNSUPPORTED_DIR_IMPORT') return next(specifier + '/index.ts', context);
      if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
      try { return next(specifier + '.ts', context); }
      catch { return next(specifier + '.js', context); }
    }
  }
});
const from = file => import(pathToFileURL(resolve(checkout, file)).href);
const { Solver3WasmEngine } = await from('src/app/worker/solver3Wasm.ts');
const { buildSolver3RequestFromFlatInput, resolveFlPresetValues } = await from('src/app/battle/gameReview.ts');
const { parseAppDeepLink } = await from('src/app/deepLink.ts');
const { cardToString } = await from('src/engine/core/bitmask.ts');
const wasmName = 'src/app/worker/wasm/solver3_wasm.wasm';
const files = {
  model5:'mobile_s0_v2.ofcq', model7:'mobile_s1_v2.ofcq', model9:'mobile_s2_v6.ofcq',
  model5_52:'mobile_s0_52_v2.ofcq', model7_52:'mobile_s1_52_v3.ofcq',model9_52:'mobile_s2_52_v3.ofcq',
  neutralPool54:'opp_pool_54.ofcp',neutralPool52:'opp_pool_52.ofcp'
};
const read = file => readFileSync(resolve(checkout,file));
const buffers = Object.fromEntries(Object.entries(files).map(([key,file]) => [key,read('src/engine/solver3/mobileModels/'+file)]));
const engine = await Solver3WasmEngine.fromBuffers(buffers);
const queens = '?mode=flat&s=3&pos=ip&j=0&pl=2&p=inf&t=Ac,Qh&m=8s,8d,8c,4d&b=9h,9c,Jd&ot=Ks,6h,2d&om=7d,7c,5s,5c,2h&ob=Js,Th,8h&d=9s,Qd,Jh&x=6d,4h';
const inputs = [
  ['classic-queens', queens+'&fl=classic','fantasyland-strategy', [[31,'bottom',41,'top',38],[31,'bottom',38,'bottom',41]]],
  ['progressive-queens', queens+'&fl=progressive','fantasyland-strategy', [[31,'bottom',41,'top',38],[31,'bottom',38,'bottom',41]]],
  ['three-way-final','?mode=flat&s=4&pos=btn&j=0&pl=3&p=inf&fl=classic&t=Ah,Ad&m=Qh,Qc,Qs,8d,2h&b=9h,9c,9s,4d&ot=5h,5c,2c&om=Jh,Jc,7d,7h,3c&ob=Ts,8s,6s,3s,2s&ot2=3d,5d,6d&om2=7c,7s,Td,Th,Kd&ob2=Ac,As,8c,8h,Jd&d=Kc,4h,Tc&x=Kh,3h,4c','three-player-ofc', [[10,'bottom',44,'top',32],[10,'top',32,'bottom',44],[32,'top',44,'bottom',10]]],
  ['opening-aaakk','?mode=flat&s=0&pos=oop&j=1&pl=2&p=inf&fl=ultimate&h=Ac,Ah,Kd,Kc,As','opening-strategy', [[[48,50],[51],[44,45]],[[],[44,45],[48,50,51]],[[44,45],[],[48,50,51]]]]
];
const asBoard = board => Object.fromEntries(Object.entries(board).map(([row, cards]) => [row, cards.map(cardToString)]));
const round = (x, digits) => Number(x.toFixed(digits));
const same = (a,b) => [...a].sort((x,y)=>x-y).join() === [...b].sort((x,y)=>x-y).join();
// An opening solved once moves with its random seed, so repeat it the way the app's "Refine EV" does.
const OPENING_SEEDS = Array.from({length:16}, (_, i) => 100 + i);
const { averageOpeningRuns, createOpeningKey } = await from('src/app/solver/openingPrecision.ts');
const result = inputs.map(([id,query,article,choices]) => {
  const seed = parseAppDeepLink(query).flatSeed;
  if (!seed) throw new Error('Invalid app seed: ' + id);
  const players = seed.players ?? 2;
  const request = buildSolver3RequestFromFlatInput({
    ...seed,
    opponentBoard:seed.opponent ?? null,
    opponentBoard2:seed.opponent2 ?? null,
    useJokers:seed.useJokers
  });
  const fantasyValues = resolveFlPresetValues('rulesS6',seed.useJokers,seed.flRuleMode,players);
  const solve = extra => engine.solveRequest(request,{fantasyValues,flRuleMode:seed.flRuleMode,detailed:true,...extra});
  const solveOpening = () => averageOpeningRuns(createOpeningKey(seed.hand,request.deadCards), OPENING_SEEDS.flatMap(s =>
    [null,...choices.map(([top,middle,bottom]) => ({top,middle,bottom}))].map(pinned =>
      ({seed:s,pinned,result:solve({deep:true,seed:s,...(pinned ? {pinnedOpening:pinned} : {})})}))), 'precomputed');
  const run = seed.street === 0 ? solveOpening() : solve({});
  const options = choices.map(choice => {
    const candidate = run.candidates.find(c => seed.street === 0
      ? c.opening && ['top','middle','bottom'].every((key,i) => same(c.opening[key],choice[i]))
      : c.move?.discard === choice[4] && [0,2].every(i => c.move.placements.some(p => p.card === choice[i] && p.row === choice[i+1])));
    if (!candidate) throw new Error('Choice not found in solver: ' + id);
    return {
      ev:round(candidate.value,2),foul:round(100*candidate.foulRate,1),
      fl:round(100*(candidate.qqRate+candidate.kkRate+candidate.aaRate+candidate.tripsRate),1),
      settlement:round(candidate.settlement,2),
      ...(candidate.opening ? {opening:asBoard(candidate.opening)} : {move:{placements:candidate.move.placements.map(p=>({card:cardToString(p.card),row:p.row})),discard:cardToString(candidate.move.discard)}})
    };
  });
  const bestIdx = options.reduce((best,o,i) => o.ev > options[best].ev ? i : best,0);
  return {
    id,article,street:seed.street,position:seed.heroPosition,rule:seed.flRuleMode,useJokers:seed.useJokers,players,
    board:asBoard(seed.board),opp:asBoard(seed.opponent),...(seed.opponent2 ? {opp2:asBoard(seed.opponent2)} : {}),
    draw:(seed.street === 0 ? seed.hand : seed.draw).map(cardToString),discards:seed.discards.map(cardToString),bestIdx,options
  };
});
const sha = data => createHash('sha256').update(data).digest('hex');
const provenance = {
  engine:engine.version, wasmSha256:sha(read(wasmName)),
  modelSha256:Object.fromEntries(Object.entries(buffers).map(([key,data])=>[files[key],sha(data)])),
  openingSeeds:OPENING_SEEDS
};
console.log('// Generated by scripts/generate-quiz-expansion.mjs from the existing Web WASM solver and its shipped models.');
console.log('const OFC_QUIZ_PROVENANCE = ' + JSON.stringify(provenance) + ';');
console.log('const OFC_QUIZ_ENGINE = [\n  ' + result.map(x=>JSON.stringify(x)).join(',\n  ') + '\n];');
