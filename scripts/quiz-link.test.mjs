import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const build = vm.runInNewContext(read('quiz-link.js') + '\nofcQuizLink', { URL, URLSearchParams });
// Original public examples, including dead cards from the matching archived deals.
// Drill identifiers alone are unstable across catalogue updates.
const hands = [
  ['3','ip','Ac,Qh','8s,8d,8c,4d','9h,9c,Jd','Ks,6h,2d','7d,7c,5s,5c,2h','Js,Th,8h','9s,Qd,Jh','6d,4h'],
  ['3','oop','JK2,9d','Qd,3s,Jd','6c,2c,5c,9c','Ah,Ks','6d,6s,2d','Th,8h,8d,8c','4d,3h,2s','5h,4s'],
  ['2','ip','JK2','6c,3s','9d,9s,7c,7s','Ah,Qd','4c,4s,3h,2s','Td,Tc,8d','Qc,6d,2h','Qh']
];

for (const lang of ['ja','en','ru']) {
  test(lang + ' reopens all three hands with the correct rules, position and discards', () => {
    const file = lang === 'ru' ? 'ru-quiz.js' : 'app.js';
    const html = read((lang === 'ja' ? '' : lang + '/') + 'index.html');
    assert.ok(html.includes('quiz-link.js?') && html.indexOf('quiz-link.js?') < html.indexOf(file + '?'));
    const quizzes = vm.runInNewContext(read(file).match(/const QUIZZES = (\[[\s\S]*?\n  \]);/)[1]);
    assert.equal(quizzes.length, hands.length);
    quizzes.forEach((quiz, i) => {
      const url = new URL(build('https://app.ofcoptimizer.com/', quiz, lang));
      const [s,pos,t,m,b,ot,om,ob,d,x] = hands[i];
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        s,pos,t,m,b,ot,om,ob,d,x,lang,mode:'flat',j:'1',pl:'2',p:'inf',fl:'ultimate'
      });
      const cards = [t,m,b,ot,om,ob,d,x].join(',').split(',');
      assert.equal(new Set(cards).size, cards.length);
    });
  });
}

test('LP answers match the displayed plays from the 54-card Ultimate solver (2026-12-25)', () => {
  const expected = [
    [[21.44,100,0,5], [37.59,60.6,0,1], [30.73,60.6,0,3]],
    [[-19.14,0,16.3,2], [-18.48,0,16.3,1], [-19.83,0,7.2,4]],
    [[13.29,66.7,4.5,3], [15.49,58.8,3.7,1], [11.07,45.9,8.6,4]]
  ];
  for (const file of ['app.js','ru-quiz.js']) {
    const quizzes = vm.runInNewContext(read(file).match(/const QUIZZES = (\[[\s\S]*?\n  \]);/)[1]);
    quizzes.forEach((quiz, i) => {
      assert.equal(quiz.options[quiz.bestIdx].rank, 1);
      quiz.options.forEach(({ev,fl,foul,rank}, j) => assert.deepEqual([ev,fl,foul,rank], expected[i][j]));
    });
  }
});

test('all prefilled flat/quiz deep links across HTML and llms.txt specify an explicit fl mode', () => {
  const files = [];
  const walk = (dir) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.html') || ent.name === 'llms.txt') files.push(full);
    }
  };
  walk(ROOT_DIR);
  const missing = [];
  const validFl = new Set(['ultimate', 'progressive', 'classic']);
  for (const file of files) {
    const rel = path.relative(ROOT_DIR, file);
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/https:\/\/app\.ofcoptimizer\.com\/\?[^"'\s<>`)]+/g)) {
      const u = new URL(m[0].replace(/&amp;/g, '&'));
      const mode = (u.searchParams.get('mode') || '').toLowerCase();
      if (mode !== 'flat' && mode !== 'quiz' && mode !== 'spot-quiz') continue;
      const hasSpot = ['s', 'h', 't', 'm', 'b', 'd'].some((k) => u.searchParams.has(k));
      if (!hasSpot) continue;
      const fl = u.searchParams.get('fl');
      if (!fl || !validFl.has(fl)) missing.push(`${rel}: ${u.href}`);
    }
  }
  assert.deepEqual(missing, []);
});
